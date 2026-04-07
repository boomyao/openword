/**
 * Flattens the parsed OOXML document into a WPS-style flat text stream
 * with chpx/papx property runs and full range position tracking.
 *
 * The WPS text stream layout:
 *   [mainText] [footnote] [headerFooter] [macro] [comment] [endnote] [textBox] [headerTextBox]
 *
 * Paragraph separator is \r (char 13).
 * Drawing anchors use placeholder chars (\x08 for anchor, \x01 for inline).
 * Field chars use \x13 (begin), \x14 (separate), \x15 (end).
 */

import type {
  BlockIR,
  CommentIR,
  DocumentIR,
  NoteIR,
  ParagraphIR,
  PartDocumentIR,
  RunIR,
  TableIR,
} from "../ir/document";
import {
  convertTableProperties,
  convertTableRowProperties,
  convertTableCellProperties,
} from "./table-mapper";
import { convertRunRevision, convertPropertyChangeRevision } from "./revision-mapper";
import type {
  WpsAnchorRange,
  WpsBookmarkRange,
  WpsChpxPropBag,
  WpsCommentBody,
  WpsCommentRange,
  WpsFieldRange,
  WpsHdrFtrRange,
  WpsPapxPropBag,
  WpsPropertyRun,
  WpsSubdocMap,
  WpsSubdocRange,
  WpsTextContent,
} from "./types";
import type { FontTableLookup } from "./font-table-builder";

// ---------------------------------------------------------------------------
// Range collector — accumulates range data during text stream assembly
// ---------------------------------------------------------------------------

/** A deferred textbox whose blocks need to be emitted in a subdoc region. */
interface PendingTextbox {
  anchorRange: WpsAnchorRange;
  blocks: import("../ir/document").BlockIR[];
  /** "main" = textBox region; "hf" = headerTextBox region */
  region: "main" | "hf";
}

export interface CollectedRanges {
  bookmarks: WpsBookmarkRange[];
  comments: WpsCommentRange[];
  commentBodies: WpsCommentBody[];
  anchors: WpsAnchorRange[];
  inlineAnchors: WpsAnchorRange[];
  footnotes: WpsSubdocRange[];
  footnoteBodies: WpsSubdocRange[];
  endnotes: WpsSubdocRange[];
  endnoteBodies: WpsSubdocRange[];
  fields: WpsFieldRange[];
  headersFooters: WpsHdrFtrRange[];
  textboxBodies: WpsSubdocRange[];
}

function createCollectedRanges(): CollectedRanges {
  return {
    bookmarks: [],
    comments: [],
    commentBodies: [],
    anchors: [],
    inlineAnchors: [],
    footnotes: [],
    footnoteBodies: [],
    endnotes: [],
    endnoteBodies: [],
    fields: [],
    headersFooters: [],
    textboxBodies: [],
  };
}

// ---------------------------------------------------------------------------
// TextStreamBuilder — accumulates text + chpx/papx + ranges
// ---------------------------------------------------------------------------

class TextStreamBuilder {
  private parts: string[] = [];
  private length = 0;
  private chpxRuns: WpsPropertyRun<WpsChpxPropBag>[] = [];
  private papxRuns: WpsPropertyRun<WpsPapxPropBag>[] = [];
  private currentParaStart = 0;

  // Bookmark tracking: start positions indexed by bookmark id
  private bookmarkStarts = new Map<string, number>();

  // Comment tracking: start positions indexed by comment id
  private commentStarts = new Map<string, number>();

  // Field tracking
  private fieldBeginPos: number | undefined;
  private fieldSepPos: number | undefined;
  private fieldInstrText = "";

  get pos(): number {
    return this.length;
  }

  appendText(text: string, chpx?: WpsChpxPropBag): void {
    if (text.length === 0) return;
    const startPos = this.length;
    this.parts.push(text);
    this.length += text.length;
    if (chpx) this.addChpxRun(startPos, text.length, chpx);
  }

  appendParaMark(chpx?: WpsChpxPropBag, papx?: WpsPapxPropBag): void {
    const paraStart = this.currentParaStart;
    const markPos = this.length;

    const markChpx: WpsChpxPropBag = { ...chpx, special: true };
    this.parts.push("\r");
    this.length += 1;
    this.addChpxRun(markPos, 1, markChpx);

    if (papx) {
      this.addPapxRun(paraStart, this.length - paraStart, papx);
    }

    this.currentParaStart = this.length;
  }

  /** Replace the last \r with \f (section break). Must be called right after processBlocks. */
  replacePreviousParaMarkWithSectionBreak(): void {
    // Walk parts backwards to find and replace the trailing \r
    for (let i = this.parts.length - 1; i >= 0; i--) {
      if (this.parts[i] === "\r") {
        this.parts[i] = "\f";
        return;
      }
    }
  }

  /** Insert a drawing anchor placeholder and return its position. */
  appendDrawingAnchor(chpx?: WpsChpxPropBag): number {
    const p = this.length;
    this.parts.push("\x08");
    this.length += 1;
    if (chpx) this.addChpxRun(p, 1, chpx);
    return p;
  }

  /** Insert an inline drawing placeholder and return its position. */
  appendInlineAnchor(chpx?: WpsChpxPropBag): number {
    const p = this.length;
    this.parts.push("\x01");
    this.length += 1;
    if (chpx) this.addChpxRun(p, 1, { ...chpx, special: true });
    return p;
  }

  /** Insert a field begin char (\x13) */
  appendFieldBegin(chpx?: WpsChpxPropBag): void {
    this.fieldBeginPos = this.length;
    this.fieldSepPos = undefined;
    this.fieldInstrText = "";
    this.parts.push("\x13");
    this.length += 1;
    if (chpx) this.addChpxRun(this.length - 1, 1, { ...chpx, special: true });
  }

  /** Append field instruction text (between begin and separate) */
  appendFieldInstrText(text: string): void {
    this.fieldInstrText += text;
  }

  /** Insert a field separate char (\x14) */
  appendFieldSeparate(chpx?: WpsChpxPropBag): void {
    this.fieldSepPos = this.length;
    this.parts.push("\x14");
    this.length += 1;
    if (chpx) this.addChpxRun(this.length - 1, 1, { ...chpx, special: true });
  }

  /** Insert a field end char (\x15) and return the field range */
  appendFieldEnd(chpx?: WpsChpxPropBag): WpsFieldRange | undefined {
    this.parts.push("\x15");
    this.length += 1;
    if (chpx) this.addChpxRun(this.length - 1, 1, { ...chpx, special: true });

    if (this.fieldBeginPos !== undefined) {
      // Extract field type from instruction text (first word after leading space)
      const instr = this.fieldInstrText.trim();
      const fieldType = instr.split(/\s+/)[0] || "";
      const sepOffset = this.fieldSepPos !== undefined
        ? this.fieldSepPos - this.fieldBeginPos
        : -1;
      const range: WpsFieldRange = {
        pos: this.fieldBeginPos,
        len: this.length - this.fieldBeginPos,
        fieldType: fieldType || undefined,
        separatorOffset: sepOffset >= 0 ? sepOffset : undefined,
      };
      this.fieldBeginPos = undefined;
      this.fieldSepPos = undefined;
      this.fieldInstrText = "";
      return range;
    }
    return undefined;
  }

  /** Mark a bookmark start position */
  markBookmarkStart(id: string): void {
    this.bookmarkStarts.set(id, this.length);
  }

  /** Close a bookmark and return the range */
  closeBookmark(id: string, name: string): WpsBookmarkRange | undefined {
    const startPos = this.bookmarkStarts.get(id);
    if (startPos === undefined) return undefined;
    this.bookmarkStarts.delete(id);
    return { pos: startPos, len: this.length - startPos, name };
  }

  /** Mark a comment range start */
  markCommentStart(id: string): void {
    this.commentStarts.set(id, this.length);
  }

  /** Close a comment range */
  closeCommentRange(id: string): { pos: number; len: number } | undefined {
    const startPos = this.commentStarts.get(id);
    if (startPos === undefined) return undefined;
    this.commentStarts.delete(id);
    return { pos: startPos, len: this.length - startPos };
  }

  markPosition(): number {
    return this.length;
  }

  /** Get the current count of papx runs (for table cell boundary tracking). */
  get papxRunCount(): number {
    return this.papxRuns.length;
  }

  /** Patch the papx run at the given index with additional properties. */
  patchPapxRun(index: number, patch: Partial<WpsPapxPropBag>): void {
    const run = this.papxRuns[index];
    if (run) {
      run.prop = { ...run.prop, ...patch };
    }
  }

  build(): WpsTextContent {
    return {
      text: this.parts.join(""),
      chpxRuns: this.chpxRuns,
      papxRuns: this.papxRuns,
    };
  }

  private addChpxRun(pos: number, len: number, prop: WpsChpxPropBag): void {
    const last = this.chpxRuns[this.chpxRuns.length - 1];
    if (last && last.pos + last.len === pos && shallowEqual(last.prop, prop)) {
      last.len += len;
    } else {
      this.chpxRuns.push({ pos, len, prop });
    }
  }

  private addPapxRun(pos: number, len: number, prop: WpsPapxPropBag): void {
    this.papxRuns.push({ pos, len, prop });
  }
}

function shallowEqual(a: object, b: object): boolean {
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;
  const aRec = a as Record<string, unknown>;
  const bRec = b as Record<string, unknown>;
  for (const key of aKeys) {
    if (aRec[key] !== bRec[key]) return false;
  }
  return true;
}

// ---------------------------------------------------------------------------
// Highlight color map
// ---------------------------------------------------------------------------

const HIGHLIGHT_COLORS: Record<string, string> = {
  yellow: "#ffffff00ff000000",
  green: "#ff00ff00ff000000",
  cyan: "#ff00ffffff000000",
  magenta: "#ffff00ffff000000",
  blue: "#ff0000ffff000000",
  red: "#ffff0000ff000000",
  darkBlue: "#ff00008bff000000",
  darkCyan: "#ff008b8bff000000",
  darkGreen: "#ff006400ff000000",
  darkMagenta: "#ff8b008bff000000",
  darkRed: "#ff8b0000ff000000",
  darkYellow: "#ff8b8b00ff000000",
  darkGray: "#ffa9a9a9ff000000",
  lightGray: "#ffd3d3d3ff000000",
  black: "#ff000000ff000000",
  white: "#ffffffffff000000",
};

// ---------------------------------------------------------------------------
// IR → WPS property conversion
// ---------------------------------------------------------------------------

function irRunToChpx(run: RunIR, fontLookup: FontTableLookup): WpsChpxPropBag {
  const bag: WpsChpxPropBag = {};
  const rp = run.properties;
  if (!rp) return bag;

  // Style reference
  if (rp.styleId) {
    bag.baseStyle = { id: parseInt(rp.styleId, 10) || 0, name: rp.styleId };
  }

  // Boolean formatting (0/1 integer)
  if (rp.bold !== undefined) bag.bold = rp.bold ? 1 : 0;
  if (rp.boldCs !== undefined) bag.boldCs = rp.boldCs ? 1 : 0;
  if (rp.italic !== undefined) bag.italic = rp.italic ? 1 : 0;
  if (rp.italicCs !== undefined) bag.italicCs = rp.italicCs ? 1 : 0;
  if (rp.strike !== undefined) bag.strike = rp.strike ? 1 : 0;
  if (rp.dstrike !== undefined) bag.doubleStrike = rp.dstrike ? 1 : 0;
  if (rp.smallCaps !== undefined) bag.smallCaps = rp.smallCaps ? 1 : 0;
  if (rp.allCaps !== undefined) bag.caps = rp.allCaps ? 1 : 0;
  if (rp.vanish !== undefined) bag.vanish = rp.vanish ? 1 : 0;
  if (rp.outline !== undefined) bag.outLine = rp.outline ? 1 : 0;
  if (rp.shadow !== undefined) bag.shadow = rp.shadow ? 1 : 0;
  if (rp.emboss !== undefined) bag.emboss = rp.emboss ? 1 : 0;
  if (rp.imprint !== undefined) bag.imprint = rp.imprint ? 1 : 0;

  // Boolean flags
  if (rp.rtl !== undefined) bag.rightToLeftText = rp.rtl;
  if (rp.complexScript !== undefined) bag.complexScript = rp.complexScript;
  if (rp.snapToGrid !== undefined) bag.snapToGrid = rp.snapToGrid;

  // Underline
  if (rp.underline && rp.underline !== "none") {
    bag.underline = 1;
    const utMap: Record<string, number> = {
      single: 0, words: 1, double: 3, thick: 6, dotted: 4,
      dash: 7, dashLong: 10, dotDash: 12, dotDotDash: 14,
      wave: 16, wavyDouble: 19, wavyHeavy: 20,
      dashDotHeavy: 15, dashDotDotHeavy: 17, dashHeavy: 11,
      dashLongHeavy: 13, dottedHeavy: 8,
    };
    if (utMap[rp.underline] !== undefined) bag.underlineType = utMap[rp.underline];
    if (rp.underlineColor && rp.underlineColor !== "auto") {
      bag.underlineColor = rp.underlineColor.startsWith("#") ? rp.underlineColor : `#${rp.underlineColor}`;
    }
  }

  // Color
  if (rp.color && rp.color !== "auto") {
    bag.fontColor = rp.color.startsWith("#") ? rp.color : `#${rp.color}`;
  }

  // Highlight
  if (rp.highlight && HIGHLIGHT_COLORS[rp.highlight]) {
    bag.highlightColor = HIGHLIGHT_COLORS[rp.highlight];
  }

  // Font sizes
  if (rp.fontSizeHalfPoint !== undefined) bag.fontSizeNormal = rp.fontSizeHalfPoint;
  if (rp.fontSizeCsHalfPoint !== undefined) bag.fontSizeCs = rp.fontSizeCsHalfPoint;

  // Font names (as indices into font table)
  if (rp.fontAscii) bag.fontNameAscii = fontLookup.getIndex(rp.fontAscii);
  if (rp.fontEastAsia) bag.fontNameAsiaEast = fontLookup.getIndex(rp.fontEastAsia);
  if (rp.fontHAnsi) bag.fontNameFtcbi = fontLookup.getIndex(rp.fontHAnsi);
  if (rp.fontCs) bag.fontNameComplex = fontLookup.getIndex(rp.fontCs);
  if (rp.fontHint) bag.shareHint = rp.fontHint === "eastAsia" ? 1 : 0;

  // Spacing / positioning / scale
  if (rp.spacing !== undefined) bag.spacing = rp.spacing;
  if (rp.position !== undefined) bag.position = rp.position;
  if (rp.characterScale !== undefined) bag.characterScale = rp.characterScale;
  if (rp.kern !== undefined) bag.kerning = rp.kern;

  // Emphasis mark
  if (rp.emphasis) {
    const emMap: Record<string, number> = { dot: 1, comma: 2, circle: 3, underDot: 4 };
    if (emMap[rp.emphasis] !== undefined) bag.emphasisType = emMap[rp.emphasis];
  }

  // Vertical alignment (super/subscript)
  if (rp.vertAlign) {
    const map: Record<string, number> = { superscript: 1, subscript: 2 };
    if (map[rp.vertAlign] !== undefined) bag.scriptPos = map[rp.vertAlign];
  }

  // Language
  if (rp.lang) bag.language = rp.lang;
  if (rp.langEastAsia) bag.eastAsiaLanguage = rp.langEastAsia;
  if (rp.langBidi) bag.complexLanguage = rp.langBidi;

  // Shading
  if (rp.shadingColor && rp.shadingColor !== "auto") {
    bag.shadingFillColor = rp.shadingColor.startsWith("#") ? rp.shadingColor : `#${rp.shadingColor}`;
  }

  // Border
  if (rp.borderType && rp.borderType !== "none") {
    const BT: Record<string, number> = {
      single: 1, thick: 2, double: 3, dotted: 4, dashed: 5,
      dotDash: 6, dotDotDash: 7, triple: 8, wave: 18,
    };
    bag.borderType = BT[rp.borderType] ?? 1;
    if (rp.borderColor && rp.borderColor !== "auto") {
      bag.borderColor = rp.borderColor.startsWith("#") ? rp.borderColor : `#${rp.borderColor}`;
    }
    if (rp.borderSize !== undefined) bag.borderSize = rp.borderSize;
  }

  // Revision tracking
  if (run.revision) {
    bag.revision = convertRunRevision(run.revision);
  }
  if (rp.rPrChange) {
    bag.revision = convertPropertyChangeRevision(rp.rPrChange);
  }

  return bag;
}

function irParagraphToPapx(para: ParagraphIR): WpsPapxPropBag {
  const bag: WpsPapxPropBag = {};
  const pp = para.properties;

  // Style reference
  if (pp.styleId) {
    bag.baseStyle = { id: parseInt(pp.styleId, 10) || 0, name: pp.styleId };
  }

  // Alignment
  if (pp.alignment) {
    const map: Record<string, number> = {
      start: 0, left: 0, center: 1, right: 2, end: 2, both: 3, distribute: 4,
    };
    if (map[pp.alignment] !== undefined) bag.alignMode = map[pp.alignment];
  }

  // Spacing
  if (pp.spacingBeforeTwip !== undefined) bag.paraMarginBefore = pp.spacingBeforeTwip;
  if (pp.spacingAfterTwip !== undefined) bag.paraMarginAfter = pp.spacingAfterTwip;
  if (pp.spacingBeforeAutospacing !== undefined) bag.paraMarginBeforeAuto = pp.spacingBeforeAutospacing;
  if (pp.spacingAfterAutospacing !== undefined) bag.paraMarginAfterAuto = pp.spacingAfterAutospacing;
  if (pp.spacingLineTwip !== undefined) {
    bag.lineSpacing = {
      rule: (pp.spacingLineRule as "exact" | "auto" | "atLeast") ?? "auto",
      value: pp.spacingLineTwip,
    };
  }

  // Indents
  if (pp.indentLeftTwip !== undefined) bag.leftIndentAbs = pp.indentLeftTwip;
  if (pp.indentRightTwip !== undefined) bag.rightIndentAbs = pp.indentRightTwip;
  if (pp.indentFirstLineTwip !== undefined) bag.firstLineIndentAbs = pp.indentFirstLineTwip;
  if (pp.indentLeftChars !== undefined) bag.leftIndentChars = pp.indentLeftChars;
  if (pp.indentRightChars !== undefined) bag.rightIndentChars = pp.indentRightChars;
  if (pp.indentFirstLineChars !== undefined) bag.firstLineIndentChars = pp.indentFirstLineChars;

  // Boolean flags
  if (pp.keepNext !== undefined) bag.keepNext = pp.keepNext;
  if (pp.keepLines !== undefined) bag.keepLines = pp.keepLines;
  if (pp.pageBreakBefore !== undefined) bag.pageBreakBefore = pp.pageBreakBefore;
  if (pp.widowControl !== undefined) bag.windowControl = pp.widowControl;
  if (pp.contextualSpacing !== undefined) bag.contextualSpacing = pp.contextualSpacing;
  if (pp.bidi !== undefined) bag.bidi = pp.bidi;
  if (pp.snapToGrid !== undefined) bag.snapToGrid = pp.snapToGrid;
  if (pp.autoSpaceDN !== undefined) bag.autoSpaceDn = pp.autoSpaceDN;
  if (pp.autoSpaceDE !== undefined) bag.autoSpaceDE = pp.autoSpaceDE;
  if (pp.overflowPunct !== undefined) bag.overflowPunct = pp.overflowPunct;
  if (pp.kinsoku !== undefined) bag.kinsoku = pp.kinsoku;
  if (pp.wordWrap !== undefined) bag.wordWrap = pp.wordWrap;
  if (pp.adjustRightInd !== undefined) bag.adjustRightIndent = pp.adjustRightInd;
  if (pp.topLinePunct !== undefined) bag.topLinePunct = pp.topLinePunct;
  if (pp.suppressAutoHyphens !== undefined) bag.supAutoHyphens = pp.suppressAutoHyphens;
  if (pp.suppressLineNumbers !== undefined) bag.supLineNum = pp.suppressLineNumbers;

  // Outline level
  if (pp.outlineLevel !== undefined) bag.outLineLevel = pp.outlineLevel;

  // Text alignment (vertical)
  if (pp.textAlignment) {
    const vaMap: Record<string, number> = { auto: 0, top: 1, center: 2, baseline: 3, bottom: 4 };
    if (vaMap[pp.textAlignment] !== undefined) bag.textAlign = vaMap[pp.textAlignment];
  }

  // Numbering
  if (pp.numbering) {
    bag.listId = pp.numbering.numId === "0" ? -1 : parseInt(pp.numbering.numId, 10);
    bag.listLevel = pp.numbering.level;
  }

  // Shading
  if (pp.shading && pp.shading !== "auto") {
    bag.shadingFillColor = pp.shading.startsWith("#") ? pp.shading : `#${pp.shading}`;
  }

  // Borders
  const mapBorder = (b: import("../ir/document").BorderDefIR | undefined): import("./types").WpsBorderDef | undefined => {
    if (!b || b.type === "none" || b.type === "nil") return undefined;
    const BT: Record<string, number> = {
      single: 1, thick: 2, double: 3, dotted: 4, dashed: 5,
      dotDash: 6, dotDotDash: 7, triple: 8, wave: 18, doubleWave: 19,
    };
    return {
      type: BT[b.type ?? "single"] ?? 1,
      color: b.color && b.color !== "auto" ? (b.color.startsWith("#") ? b.color : `#${b.color}`) : undefined,
      size: b.size,
      space: b.space,
    };
  };
  if (pp.borderTop) bag.borderTop = mapBorder(pp.borderTop);
  if (pp.borderBottom) bag.borderBottom = mapBorder(pp.borderBottom);
  if (pp.borderLeft) bag.borderLeft = mapBorder(pp.borderLeft);
  if (pp.borderRight) bag.borderRight = mapBorder(pp.borderRight);
  if (pp.borderBetween) bag.borderBetween = mapBorder(pp.borderBetween);

  // Tabs
  if (pp.tabs && pp.tabs.length > 0) {
    const TT: Record<string, number> = { left: 0, center: 1, right: 2, decimal: 3, bar: 4, clear: 5 };
    const TL: Record<string, number> = { none: 0, dot: 1, hyphen: 2, underscore: 3, heavy: 4, middleDot: 5 };
    bag.tabStops = {
      defTabLen: 420,
      stops: pp.tabs.map(t => ({
        pos: t.position,
        type: TT[t.alignment ?? "left"] ?? 0,
        leadType: TL[t.leader ?? "none"] ?? 0,
      })),
    };
  }

  // Revision tracking
  if (pp.pPrChange) {
    bag.revision = convertPropertyChangeRevision(pp.pPrChange);
  }

  bag.paraId = Math.floor(Math.random() * 0x7FFFFFFF);

  return bag;
}

// ---------------------------------------------------------------------------
// Block processors with range tracking
// ---------------------------------------------------------------------------

interface ProcessContext {
  builder: TextStreamBuilder;
  fontLookup: FontTableLookup;
  ranges: CollectedRanges;
  /** Maps bookmark ID → name, for cross-paragraph bookmark close */
  bookmarkNames: Map<string, string>;
  /** Auto-incrementing shape ID counter for drawings */
  nextShapeId: { value: number };
  /** Auto-incrementing textbox refId counter */
  nextTextboxRefId: { value: number };
  /** Collected textbox drawings whose blocks need subdoc region processing */
  pendingTextboxes: PendingTextbox[];
  /** Current region being processed: "main" or "hf" (header/footer) */
  currentRegion: "main" | "hf";
}

function processBlocks(blocks: BlockIR[], ctx: ProcessContext): void {
  for (const block of blocks) {
    switch (block.kind) {
      case "paragraph":
        processParagraph(block, ctx);
        break;
      case "table":
        processTable(block, ctx);
        break;
      case "sdt":
        processBlocks(block.blocks, ctx);
        break;
      case "unsupported":
        break;
    }
  }
}

function processParagraph(para: ParagraphIR, ctx: ProcessContext): void {
  const { builder, fontLookup, ranges } = ctx;
  const papx = irParagraphToPapx(para);

  // Track bookmark starts (cross-paragraph: start is marked here, end may be in a later paragraph)
  for (const bm of para.bookmarks) {
    builder.markBookmarkStart(bm.id);
    // Store name for later close (the bookmarkEnd element only has an ID, not a name)
    ctx.bookmarkNames.set(bm.id, bm.name);
  }

  // Track comment range starts
  for (const cid of para.commentIds) {
    if (!builder["commentStarts"].has(cid)) {
      builder.markCommentStart(cid);
    }
  }

  // Track active hyperlink to group consecutive runs into a single field
  let activeHyperlink: import("../ir/document").HyperlinkIR | undefined;

  for (const run of para.runs) {
    const chpx = irRunToChpx(run, fontLookup);

    // Close hyperlink field when switching away from current hyperlink
    if (activeHyperlink && run.hyperlink !== activeHyperlink) {
      const fieldRange = builder.appendFieldEnd({ special: true });
      if (fieldRange) ranges.fields.push(fieldRange);
      activeHyperlink = undefined;
    }

    // Comment range markers
    if (run.commentStartIds) {
      for (const cid of run.commentStartIds) {
        builder.markCommentStart(cid);
      }
    }

    // Field characters
    if (run.fieldCharType === "begin") {
      builder.appendFieldBegin(chpx);
    } else if (run.fieldCharType === "separate") {
      builder.appendFieldSeparate(chpx);
    } else if (run.fieldCharType === "end") {
      const fieldRange = builder.appendFieldEnd(chpx);
      if (fieldRange) {
        ranges.fields.push(fieldRange);
      }
    }

    // Track field instruction text (between begin and separate)
    if (run.fieldInstruction) {
      builder.appendFieldInstrText(run.fieldInstruction);
    }

    // Hyperlink: open field on first run, then just emit text for subsequent runs
    if (run.hyperlink && !run.fieldCharType) {
      if (!activeHyperlink) {
        activeHyperlink = run.hyperlink;
        const url = run.hyperlink.anchor
          ? `\\l "${run.hyperlink.anchor}"`
          : run.hyperlink.relationshipId ?? "";
        builder.appendFieldBegin({ special: true });
        builder.appendText(` HYPERLINK ${url} `, {});
        builder.appendFieldInstrText(` HYPERLINK ${url} `);
        builder.appendFieldSeparate({ special: true });
      }
      // Emit the visible text of the hyperlink run
      if (run.text) {
        builder.appendText(run.text, chpx);
      }
    }

    // Drawing/image
    if (run.drawing) {
      const d = run.drawing;
      ctx.nextShapeId.value++;
      const hasTextbox = !!(d.textboxBlocks && d.textboxBlocks.length > 0);
      const shapeData: WpsAnchorRange["shapeData"] = {
        shapeId: ctx.nextShapeId.value,
        name: d.name,
        shapeType: hasTextbox ? 202 : 75,  // 202=msosptTextBox, 75=msosptPictureFrame
        shapeTreeType: ctx.currentRegion === "hf" ? 2 : 0,
        lock: 0,
        flags: 0,
      };
      if (d.extentCx !== undefined || d.extentCy !== undefined) {
        shapeData.transform2D = {
          extentCx: d.extentCx ?? 0,
          extentCy: d.extentCy ?? 0,
        };
      }
      // Store textbox body padding on shapeData for the layout engine
      if (hasTextbox) {
        const tbp = d.textboxBodyProperties;
        const sd = shapeData as Record<string, unknown>;
        // Default OOXML bodyPr insets: left/right=91440 (1"), top/bottom=45720 (0.5")
        sd.leftPadding = tbp?.paddingLeftEmu ?? 91440;
        sd.topPadding = tbp?.paddingTopEmu ?? 45720;
        sd.rightPadding = tbp?.paddingRightEmu ?? 91440;
        sd.bottomPadding = tbp?.paddingBottomEmu ?? 45720;
      }
      // Carry image data URL for the init-data-builder to create the shape object
      if (d.imageDataUrl) {
        shapeData.imageDataUrl = d.imageDataUrl;
        shapeData.fill = {
          type: 2,             // picture fill
          blipSrc: d.imageDataUrl,
        };
      }

      if (d.type === "anchor") {
          const pos = builder.appendDrawingAnchor(chpx);
          const HREL: Record<string, number> = { margin: 0, page: 1, column: 2, character: 3, leftMargin: 4, rightMargin: 5 };
          const VREL: Record<string, number> = { margin: 0, page: 1, paragraph: 2, line: 3, topMargin: 4, bottomMargin: 5 };
          const WRAP: Record<string, number> = { none: 3, square: 0, tight: 1, topAndBottom: 4, behind: 3, inFrontOf: 3 };
          const anchorData: WpsAnchorRange["anchorData"] = {
            horzRel: d.positionH?.relativeFrom ? (HREL[d.positionH.relativeFrom] ?? 2) : 2,
            vertRel: d.positionV?.relativeFrom ? (VREL[d.positionV.relativeFrom] ?? 2) : 2,
            horzAlign: 0,
            vertAlign: 0,
            relHorzPos: d.positionH?.offset ?? 0,
            relVertPos: d.positionV?.offset ?? 0,
            wrapMode: d.wrapType ? (WRAP[d.wrapType] ?? 3) : 3,
          };
          const anchorRange: WpsAnchorRange = { pos, len: 1, shapeData, anchorData };
          ranges.anchors.push(anchorRange);

          // Queue textbox content for later subdoc region processing
          if (hasTextbox) {
            ctx.pendingTextboxes.push({
              anchorRange,
              blocks: d.textboxBlocks!,
              region: ctx.currentRegion,
            });
          }
      } else {
        const pos = builder.appendInlineAnchor(chpx);
        ranges.inlineAnchors.push({ pos, len: 1, shapeData, anchorData: {} });
      }
    }

    // Footnote references
    if (run.footnoteIds) {
      for (let ni = 0; ni < run.footnoteIds.length; ni++) {
        ranges.footnotes.push({ pos: builder.pos, len: 0 });
      }
    }

    // Endnote references
    if (run.endnoteIds) {
      for (let ni = 0; ni < run.endnoteIds.length; ni++) {
        ranges.endnotes.push({ pos: builder.pos, len: 0 });
      }
    }

    // Text content (skip if handled by field chars or hyperlink)
    if (run.text && !run.fieldCharType && !run.hyperlink) {
      builder.appendText(run.text, chpx);
    }

    // Close comment ranges
    if (run.commentEndIds) {
      for (const cid of run.commentEndIds) {
        const range = builder.closeCommentRange(cid);
        if (range) {
          ranges.comments.push({ pos: range.pos, len: range.len });
        }
      }
    }
  }

  // Close any remaining hyperlink field at end of paragraph
  if (activeHyperlink) {
    const fieldRange = builder.appendFieldEnd({ special: true });
    if (fieldRange) ranges.fields.push(fieldRange);
  }

  // Close bookmarks that end in this paragraph (cross-paragraph support)
  for (const endId of para.bookmarkEndIds) {
    const name = ctx.bookmarkNames.get(endId) ?? "";
    const bmRange = builder.closeBookmark(endId, name);
    if (bmRange) {
      ranges.bookmarks.push(bmRange);
      ctx.bookmarkNames.delete(endId);
    }
  }

  builder.appendParaMark(undefined, papx);
}

function processTable(table: TableIR, ctx: ProcessContext): void {
  const tblProps = table.properties ? convertTableProperties(table.properties) : {};

  for (const row of table.rows) {
    const rowProps = row.properties ? convertTableRowProperties(row.properties) : {};

    for (const cell of row.cells) {
      const cellProps = cell.properties ? convertTableCellProperties(cell.properties) : {};

      const tableRowData = {
        tblPr: tblProps,
        trPr: rowProps,
        tcPr: cellProps,
      };

      const papxBefore = ctx.builder.papxRunCount;
      processBlocks(cell.blocks, ctx);
      const papxAfter = ctx.builder.papxRunCount;

      // Patch the last papx run in this cell with tableRow
      if (papxAfter > papxBefore) {
        ctx.builder.patchPapxRun(papxAfter - 1, { tableRow: tableRowData });
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Subdocument region processors
// ---------------------------------------------------------------------------

function processPartDocuments(
  parts: PartDocumentIR[],
  ctx: ProcessContext,
): WpsHdrFtrRange[] {
  const hfRanges: WpsHdrFtrRange[] = [];
  for (const part of parts) {
    const start = ctx.builder.markPosition();
    processBlocks(part.blocks, ctx);
    const end = ctx.builder.markPosition();
    hfRanges.push({ pos: start, len: end - start });
  }
  return hfRanges;
}

function processNotes(
  notes: NoteIR[],
  ctx: ProcessContext,
  bodyRanges: WpsSubdocRange[],
): void {
  for (const note of notes) {
    const start = ctx.builder.markPosition();
    processBlocks(note.blocks, ctx);
    const end = ctx.builder.markPosition();
    bodyRanges.push({ pos: start, len: end - start });
  }
}

function processComments(
  comments: CommentIR[],
  ctx: ProcessContext,
): void {
  for (const comment of comments) {
    const start = ctx.builder.markPosition();
    processBlocks(comment.blocks, ctx);
    const end = ctx.builder.markPosition();
    ctx.ranges.commentBodies.push({ pos: start, len: end - start });
  }
}

// ---------------------------------------------------------------------------
// Textbox region processor
// ---------------------------------------------------------------------------

function processTextboxRegion(
  textboxes: PendingTextbox[],
  ctx: ProcessContext,
): void {
  for (const tb of textboxes) {
    ctx.nextTextboxRefId.value++;
    const refId = ctx.nextTextboxRefId.value;
    const start = ctx.builder.markPosition();
    processBlocks(tb.blocks, ctx);
    const end = ctx.builder.markPosition();
    const bodyRange: WpsSubdocRange = { pos: start, len: end - start, refId };
    ctx.ranges.textboxBodies.push(bodyRange);

    // Tag the anchor's shapeData so the init-data-builder can emit hasTextbox + textRange
    if (tb.anchorRange.shapeData) {
      (tb.anchorRange.shapeData as Record<string, unknown>).hasTextbox = true;
      (tb.anchorRange.shapeData as Record<string, unknown>).textRange = {
        pos: start,
        len: end - start,
        refId,
      };
    }
  }
}

// ---------------------------------------------------------------------------
// Main assembler
// ---------------------------------------------------------------------------

export interface AssembledTextStream {
  textContent: WpsTextContent;
  subdocMap: WpsSubdocMap;
  ranges: CollectedRanges;
}

/**
 * Assemble the complete WPS flat text stream from a parsed DocumentIR.
 * Tracks positions of all range-based features (bookmarks, comments, fields, drawings, notes).
 */
export function assembleTextStream(
  doc: DocumentIR,
  fontLookup: FontTableLookup,
): AssembledTextStream {
  const builder = new TextStreamBuilder();
  const ranges = createCollectedRanges();
  const bookmarkNames = new Map<string, string>();
  const nextShapeId = { value: 0 };
  const nextTextboxRefId = { value: 0 };
  const pendingTextboxes: PendingTextbox[] = [];
  const ctx: ProcessContext = {
    builder, fontLookup, ranges, bookmarkNames, nextShapeId,
    nextTextboxRefId, pendingTextboxes, currentRegion: "main",
  };
  const subdocMap: Partial<WpsSubdocMap> = {};

  // 1. Main text body
  const mainStart = builder.markPosition();
  for (let si = 0; si < doc.sections.length; si++) {
    processBlocks(doc.sections[si]!.blocks, ctx);
    // Replace last \r with \f for section break between sections (not after the last)
    if (si < doc.sections.length - 1) {
      builder.replacePreviousParaMarkWithSectionBreak();
    }
  }
  const mainEnd = builder.markPosition();
  subdocMap.mainText = { pos: mainStart, len: mainEnd - mainStart };

  // 2. Footnotes region
  const fnStart = builder.markPosition();
  if (doc.footnotes.length > 0) {
    processNotes(doc.footnotes, ctx, ranges.footnoteBodies);
  } else {
    builder.appendParaMark(undefined, {});
  }
  subdocMap.footnote = { pos: fnStart, len: builder.markPosition() - fnStart };

  // 3. Headers/footers region
  ctx.currentRegion = "hf";
  const hfStart = builder.markPosition();
  if (doc.headers.length > 0 || doc.footers.length > 0) {
    const headerRanges = processPartDocuments(doc.headers, ctx);
    const footerRanges = processPartDocuments(doc.footers, ctx);
    ranges.headersFooters.push(...headerRanges, ...footerRanges);
  } else {
    builder.appendParaMark(undefined, {});
  }
  subdocMap.headerFooter = { pos: hfStart, len: builder.markPosition() - hfStart };
  ctx.currentRegion = "main";

  // 4. Macro region (always empty separator)
  const macroStart = builder.markPosition();
  builder.appendParaMark(undefined, {});
  subdocMap.macro = { pos: macroStart, len: builder.markPosition() - macroStart };

  // 5. Comments region
  const commentStart = builder.markPosition();
  if (doc.comments.length > 0) {
    processComments(doc.comments, ctx);
  } else {
    builder.appendParaMark(undefined, {});
  }
  subdocMap.comment = { pos: commentStart, len: builder.markPosition() - commentStart };

  // 6. Endnotes region
  const enStart = builder.markPosition();
  if (doc.endnotes.length > 0) {
    processNotes(doc.endnotes, ctx, ranges.endnoteBodies);
  } else {
    builder.appendParaMark(undefined, {});
  }
  subdocMap.endnote = { pos: enStart, len: builder.markPosition() - enStart };

  // 7. Textbox region — process main-body textbox drawings
  const mainTextboxes = pendingTextboxes.filter(t => t.region === "main");
  const tbStart = builder.markPosition();
  if (mainTextboxes.length > 0) {
    processTextboxRegion(mainTextboxes, ctx);
  } else {
    builder.appendParaMark(undefined, {});
  }
  subdocMap.textBox = { pos: tbStart, len: builder.markPosition() - tbStart };

  // 8. Header textbox region — process header/footer textbox drawings
  const hfTextboxes = pendingTextboxes.filter(t => t.region === "hf");
  const htbStart = builder.markPosition();
  if (hfTextboxes.length > 0) {
    processTextboxRegion(hfTextboxes, ctx);
  } else {
    builder.appendParaMark(undefined, {});
  }
  subdocMap.headerTextBox = { pos: htbStart, len: builder.markPosition() - htbStart };

  return {
    textContent: builder.build(),
    subdocMap: subdocMap as WpsSubdocMap,
    ranges,
  };
}
