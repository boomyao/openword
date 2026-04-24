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
  StyleDefinitionIR,
  TableIR,
  TableStylePropertyIR,
} from "../ir/document";
import {
  buildNativeTableWrapPlacement,
  convertTableProperties,
  convertTableRowProperties,
  convertTableCellProperties,
} from "./table-mapper";
import { convertRunRevision, convertPropertyChangeRevision } from "./revision-mapper";
import { resolveStyleRef, type StyleIdMap } from "./style-id-map";
import { OOXML_SHD_VAL_MAP } from "./shading-texture";
import type {
  WpsAnchorRange,
  WpsBookmarkRange,
  WpsChpxPropBag,
  WpsCommentBody,
  WpsCommentRange,
  WpsFieldRange,
  WpsFormFieldData,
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

function isSameHyperlink(
  left: import("../ir/document").HyperlinkIR | undefined,
  right: import("../ir/document").HyperlinkIR | undefined,
): boolean {
  if (!left || !right) {
    return left === right;
  }
  return left.anchor === right.anchor && left.relationshipId === right.relationshipId;
}

const EMU_PER_TWIP = 635;
const HREL: Record<string, number> = {
  margin: 0,
  page: 1,
  column: 2,
  character: 3,
  leftMargin: 4,
  rightMargin: 5,
  insideMargin: 6,
  outsideMargin: 7,
};
const VREL: Record<string, number> = {
  margin: 0,
  page: 1,
  paragraph: 2,
  line: 3,
  topMargin: 4,
  bottomMargin: 5,
  insideMargin: 6,
  outsideMargin: 7,
};
const WRAP_MODE: Record<string, number> = {
  none: 3,
  square: 0,
  tight: 1,
  through: 2,
  topAndBottom: 4,
  behind: 3,
  inFrontOf: 3,
};
const WRAP_SIDE: Record<string, number> = {
  bothSides: 0,
  left: 1,
  right: 2,
  largest: 3,
};
const SDT_BEGIN = "\x03";
const SDT_END = "\x04";
const HORZ_ALIGN: Record<string, number> = {
  left: 1,
  center: 2,
  right: 3,
  inside: 4,
  outside: 5,
};
const VERT_ALIGN: Record<string, number> = {
  top: 1,
  center: 2,
  bottom: 3,
  inside: 4,
  outside: 5,
};

function emuOffsetToTwips(offsetEmu: number | undefined): number {
  if (!offsetEmu) return 0;
  return Math.round(offsetEmu / EMU_PER_TWIP);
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
  private fieldStack: Array<{
    beginPos: number;
    sepPos?: number;
    instrText: string;
    data?: WpsFormFieldData;
  }> = [];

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

  appendHiddenMarker(marker: string): void {
    this.appendText(marker, { special: true, vanish: 1 });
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

  insertHiddenMarkerBeforeTrailingParaMark(marker: string): boolean {
    const lastPartIndex = this.parts.length - 1;
    if (lastPartIndex < 0 || this.parts[lastPartIndex] !== "\r") {
      return false;
    }

    const paraPos = this.length - 1;
    this.parts[lastPartIndex] = `${marker}\r`;
    this.length += marker.length;
    this.currentParaStart += marker.length;

    const lastPapx = this.papxRuns[this.papxRuns.length - 1];
    if (lastPapx && lastPapx.pos + lastPapx.len === paraPos + 1) {
      lastPapx.len += marker.length;
    }

    const lastChpx = this.chpxRuns[this.chpxRuns.length - 1];
    if (lastChpx && lastChpx.pos <= paraPos && paraPos < lastChpx.pos + lastChpx.len) {
      if (lastChpx.pos === paraPos && lastChpx.len === 1) {
        lastChpx.prop = { ...lastChpx.prop, vanish: 1 };
      } else {
        const suffixLen = lastChpx.pos + lastChpx.len - paraPos;
        lastChpx.len -= suffixLen;
        this.chpxRuns.push({
          pos: paraPos,
          len: 1,
          prop: { ...lastChpx.prop, special: true, vanish: 1 },
        });
      }
    } else {
      this.chpxRuns.push({
        pos: paraPos,
        len: 1,
        prop: { special: true, vanish: 1 },
      });
    }

    return true;
  }

  /** Check if a papx run at the given index has a specific property set. */
  hasPapxProp(index: number, key: string): boolean {
    const run = this.papxRuns[index];
    return run ? key in run.prop : false;
  }

  /** Replace the last \r with \x07 (cell-end mark). Used for non-last cells in a table row. */
  replacePreviousParaMarkWithCellMark(): void {
    for (let i = this.parts.length - 1; i >= 0; i--) {
      if (this.parts[i] === "\r") {
        this.parts[i] = "\x07";
        return;
      }
    }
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
  appendFieldBegin(chpx?: WpsChpxPropBag, data?: WpsFormFieldData): void {
    this.fieldBeginPos = this.length;
    this.fieldSepPos = undefined;
    this.fieldInstrText = "";
    this.fieldStack.push({
      beginPos: this.length,
      instrText: "",
      data,
    });
    this.parts.push("\x13");
    this.length += 1;
    if (chpx) this.addChpxRun(this.length - 1, 1, { ...chpx, special: true });
  }

  /** Append field instruction text (between begin and separate) */
  appendFieldInstrText(text: string, chpx?: WpsChpxPropBag): void {
    const current = this.fieldStack[this.fieldStack.length - 1];
    if (current) {
      current.instrText += text;
    }
    this.fieldInstrText += text;
    if (text.length === 0) {
      return;
    }
    const startPos = this.length;
    this.parts.push(text);
    this.length += text.length;
    if (chpx) {
      this.addChpxRun(startPos, text.length, { ...chpx, special: true });
    }
  }

  isInsideFieldInstruction(): boolean {
    const current = this.fieldStack[this.fieldStack.length - 1];
    return !!current && current.sepPos === undefined;
  }

  /** Insert a field separate char (\x14) */
  appendFieldSeparate(chpx?: WpsChpxPropBag): void {
    this.fieldSepPos = this.length;
    const current = this.fieldStack[this.fieldStack.length - 1];
    if (current) {
      current.sepPos = this.length;
    }
    this.parts.push("\x14");
    this.length += 1;
    if (chpx) this.addChpxRun(this.length - 1, 1, { ...chpx, special: true });
  }

  /** Insert a field end char (\x15) and return the field range */
  appendFieldEnd(chpx?: WpsChpxPropBag): WpsFieldRange | undefined {
    this.parts.push("\x15");
    this.length += 1;
    if (chpx) this.addChpxRun(this.length - 1, 1, { ...chpx, special: true });

    const current = this.fieldStack.pop();
    if (current) {
      // Extract field type from instruction text (first word after leading space)
      const instr = current.instrText.trim();
      const fieldType = instr.split(/\s+/)[0] || "";
      const sepOffset = current.sepPos !== undefined
        ? current.sepPos - current.beginPos
        : -1;
      const range: WpsFieldRange = {
        pos: current.beginPos,
        len: this.length - current.beginPos,
        fieldType: fieldType || undefined,
        instruction: instr || undefined,
        separatorOffset: sepOffset >= 0 ? sepOffset : undefined,
        data: current.data,
      };
      const outer = this.fieldStack[this.fieldStack.length - 1];
      this.fieldBeginPos = outer?.beginPos;
      this.fieldSepPos = outer?.sepPos;
      this.fieldInstrText = outer?.instrText ?? "";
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

  /** Get the current count of chpx runs (for table cell text overlay tracking). */
  get chpxRunCount(): number {
    return this.chpxRuns.length;
  }

  getPapxRun(index: number): WpsPropertyRun<WpsPapxPropBag> | undefined {
    return this.papxRuns[index];
  }

  getChpxRun(index: number): WpsPropertyRun<WpsChpxPropBag> | undefined {
    return this.chpxRuns[index];
  }

  /** Patch the papx run at the given index with additional properties. */
  patchPapxRun(index: number, patch: Partial<WpsPapxPropBag>): void {
    const run = this.papxRuns[index];
    if (run) {
      run.prop = { ...run.prop, ...patch };
    }
  }

  /** Patch the chpx run at the given index with additional properties. */
  patchChpxRun(index: number, patch: Partial<WpsChpxPropBag>): void {
    const run = this.chpxRuns[index];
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

// OOXML highlight color names → CSS color values
const HIGHLIGHT_COLORS: Record<string, string> = {
  yellow: "#ffff00",
  green: "#00ff00",
  cyan: "#00ffff",
  magenta: "#ff00ff",
  blue: "#0000ff",
  red: "#ff0000",
  darkBlue: "#000080",
  darkCyan: "#008080",
  darkGreen: "#008000",
  darkMagenta: "#800080",
  darkRed: "#800000",
  darkYellow: "#808000",
  darkGray: "#808080",
  lightGray: "#c0c0c0",
  black: "#000000",
  white: "#ffffff",
};

function parseStyleBoolean(value: string | undefined): boolean | undefined {
  if (value === undefined) return undefined;
  return value === "1" || value === "true" || value === "on" || value === "";
}

function convertStylePropertyMapToPapx(raw: Record<string, string> | undefined): Partial<WpsPapxPropBag> | undefined {
  if (!raw) return undefined;

  const papx: Partial<WpsPapxPropBag> = {};

  if (raw["jc"]) {
    const map: Record<string, number> = { left: 0, start: 0, center: 1, right: 2, end: 2, both: 3, distribute: 4 };
    if (map[raw["jc"]] !== undefined) papx.alignMode = map[raw["jc"]];
  }

  if (parseStyleBoolean(raw["keepNext"]) !== undefined) papx.keepNext = parseStyleBoolean(raw["keepNext"]);
  if (parseStyleBoolean(raw["keepLines"]) !== undefined) papx.keepLines = parseStyleBoolean(raw["keepLines"]);
  if (parseStyleBoolean(raw["widowControl"]) !== undefined) papx.windowControl = parseStyleBoolean(raw["widowControl"]);
  if (parseStyleBoolean(raw["snapToGrid"]) !== undefined) papx.snapToGrid = parseStyleBoolean(raw["snapToGrid"]);
  if (parseStyleBoolean(raw["pageBreakBefore"]) !== undefined) papx.pageBreakBefore = parseStyleBoolean(raw["pageBreakBefore"]);
  if (parseStyleBoolean(raw["contextualSpacing"]) !== undefined) papx.contextualSpacing = parseStyleBoolean(raw["contextualSpacing"]);
  if (parseStyleBoolean(raw["autoSpaceDN"]) !== undefined) papx.autoSpaceDn = parseStyleBoolean(raw["autoSpaceDN"]);
  if (parseStyleBoolean(raw["autoSpaceDE"]) !== undefined) papx.autoSpaceDE = parseStyleBoolean(raw["autoSpaceDE"]);
  if (parseStyleBoolean(raw["overflowPunct"]) !== undefined) papx.overflowPunct = parseStyleBoolean(raw["overflowPunct"]);
  if (parseStyleBoolean(raw["kinsoku"]) !== undefined) papx.kinsoku = parseStyleBoolean(raw["kinsoku"]);
  if (parseStyleBoolean(raw["wordWrap"]) !== undefined) papx.wordWrap = parseStyleBoolean(raw["wordWrap"]);
  if (parseStyleBoolean(raw["adjustRightInd"]) !== undefined) papx.adjustRightIndent = parseStyleBoolean(raw["adjustRightInd"]);
  if (parseStyleBoolean(raw["bidi"]) !== undefined) papx.bidi = parseStyleBoolean(raw["bidi"]);
  if (parseStyleBoolean(raw["topLinePunct"]) !== undefined) papx.topLinePunct = parseStyleBoolean(raw["topLinePunct"]);
  if (parseStyleBoolean(raw["suppressAutoHyphens"]) !== undefined) papx.supAutoHyphens = parseStyleBoolean(raw["suppressAutoHyphens"]);
  if (parseStyleBoolean(raw["suppressLineNumbers"]) !== undefined) papx.supLineNum = parseStyleBoolean(raw["suppressLineNumbers"]);

  if (raw["spacing.before"]) papx.paraMarginBefore = parseInt(raw["spacing.before"], 10);
  if (raw["spacing.after"]) papx.paraMarginAfter = parseInt(raw["spacing.after"], 10);
  if (parseStyleBoolean(raw["spacing.beforeAutospacing"]) !== undefined) papx.paraMarginBeforeAuto = parseStyleBoolean(raw["spacing.beforeAutospacing"]);
  if (parseStyleBoolean(raw["spacing.afterAutospacing"]) !== undefined) papx.paraMarginAfterAuto = parseStyleBoolean(raw["spacing.afterAutospacing"]);
  if (raw["spacing.beforeLines"]) papx.paraLineUnitMarginBefore = parseInt(raw["spacing.beforeLines"], 10);
  if (raw["spacing.afterLines"]) papx.paraLineUnitMarginAfter = parseInt(raw["spacing.afterLines"], 10);
  if (raw["spacing.line"]) {
    papx.lineSpacing = {
      rule: (raw["spacing.lineRule"] as "exact" | "auto" | "atLeast") ?? "auto",
      value: parseInt(raw["spacing.line"], 10),
    };
  }

  if (raw["outlineLvl"]) papx.outLineLevel = parseInt(raw["outlineLvl"], 10);
  if (raw["ind.left"] ?? raw["ind.start"]) papx.leftIndentAbs = parseInt(raw["ind.left"] ?? raw["ind.start"]!, 10);
  if (raw["ind.right"] ?? raw["ind.end"]) papx.rightIndentAbs = parseInt(raw["ind.right"] ?? raw["ind.end"]!, 10);
  if (raw["ind.firstLine"]) papx.firstLineIndentAbs = parseInt(raw["ind.firstLine"], 10);
  if (raw["ind.hanging"]) papx.firstLineIndentAbs = -parseInt(raw["ind.hanging"], 10);
  if (raw["ind.leftChars"]) papx.leftIndentChars = parseInt(raw["ind.leftChars"], 10);
  if (raw["ind.rightChars"]) papx.rightIndentChars = parseInt(raw["ind.rightChars"], 10);
  if (raw["ind.firstLineChars"]) papx.firstLineIndentChars = parseInt(raw["ind.firstLineChars"], 10);
  if (raw["ind.hangingChars"]) papx.firstLineIndentChars = -parseInt(raw["ind.hangingChars"], 10);

  // Tab stops (encoded as JSON array by styles reader)
  if (raw["tabs"] && raw["tabs"].startsWith("[")) {
    try {
      const TT: Record<string, number> = { left: 0, center: 1, right: 2, decimal: 3, bar: 4, clear: 5 };
      const TL: Record<string, number> = { none: 0, dot: 1, hyphen: 2, underscore: 3, heavy: 4, middleDot: 5 };
      const tabEntries = JSON.parse(raw["tabs"]) as Array<{ pos: string; val: string; leader?: string }>;
      papx.tabStops = {
        defTabLen: 420,
        stops: tabEntries.map((t) => ({
          pos: parseInt(t.pos, 10),
          type: TT[t.val] ?? 0,
          leadType: TL[t.leader ?? "none"] ?? 0,
        })),
      };
    } catch {
      // Ignore malformed tabs JSON
    }
  }

  // Text alignment (vertical)
  if (raw["textAlignment"]) {
    const vaMap: Record<string, number> = { top: 0, center: 1, baseline: 2, bottom: 3, auto: 4 };
    if (vaMap[raw["textAlignment"]] !== undefined) papx.textAlign = vaMap[raw["textAlignment"]];
  }

  // Numbering (from numPr child elements)
  if (raw["numPr.numId"]) {
    papx.listId = raw["numPr.numId"] === "0" ? -1 : parseInt(raw["numPr.numId"], 10);
  }
  if (raw["numPr.ilvl"]) {
    papx.listLevel = parseInt(raw["numPr.ilvl"], 10);
  }

  // Paragraph borders (encoded as JSON by styles reader)
  if (raw["pBdr"] && raw["pBdr"].startsWith("{")) {
    try {
      const BT: Record<string, number> = {
        single: 1, thick: 1, dotted: 3, dashed: 4, dotDash: 5,
        dotDotDash: 6, double: 7, triple: 8,
        thinThickSmallGap: 9, thickThinSmallGap: 10,
        thinThickThinSmallGap: 11, thinThickMediumGap: 12,
        thickThinMediumGap: 13, thinThickThinMediumGap: 14,
        thinThickLargeGap: 15, thickThinLargeGap: 16,
        thinThickThinLargeGap: 17, wave: 18, doubleWave: 19,
        dashSmallGap: 20, dashDotStroked: 21,
        threeDEmboss: 22, threeDEngrave: 23, outset: 24, inset: 24,
      };
      const sides = JSON.parse(raw["pBdr"]) as Record<string, Record<string, string>>;
      const decodeBorder = (s: Record<string, string> | undefined): WpsPapxPropBag["borderTop"] => {
        if (!s || s.val === "none" || s.val === "nil") return undefined;
        return {
          type: BT[s.val ?? "single"] ?? 1,
          color: s.color && s.color !== "auto" ? (s.color.startsWith("#") ? s.color : `#${s.color}`) : undefined,
          size: s.sz ? parseInt(s.sz, 10) : undefined,
          space: s.space ? parseInt(s.space, 10) : undefined,
        };
      };
      if (sides.top) papx.borderTop = decodeBorder(sides.top);
      if (sides.bottom) papx.borderBottom = decodeBorder(sides.bottom);
      if (sides.left ?? sides.start) papx.borderLeft = decodeBorder(sides.left ?? sides.start);
      if (sides.right ?? sides.end) papx.borderRight = decodeBorder(sides.right ?? sides.end);
      if (sides.between) papx.borderBetween = decodeBorder(sides.between);
    } catch {
      // Ignore malformed border JSON
    }
  }

  // Paragraph shading
  if (raw["shd.fill"] && raw["shd.fill"] !== "auto") {
    papx.shadingFillColor = raw["shd.fill"].startsWith("#") ? raw["shd.fill"] : `#${raw["shd.fill"]}`;
  }
  if (raw["shd.color"] && raw["shd.color"] !== "auto") {
    papx.shadingBackColor = raw["shd.color"].startsWith("#") ? raw["shd.color"] : `#${raw["shd.color"]}`;
  }
  if (raw["shd.val"] && raw["shd.val"] !== "clear" && OOXML_SHD_VAL_MAP[raw["shd.val"]] !== undefined) {
    papx.shadingTexture = OOXML_SHD_VAL_MAP[raw["shd.val"]];
  }

  return Object.keys(papx).length > 0 ? papx : undefined;
}

function resolveThemeFontName(themeVal: string | undefined, theme: import("../ir/document").ThemeDefinitionIR | null): string | undefined {
  if (!themeVal || !theme) return undefined;
  switch (themeVal) {
    case "majorHAnsi": case "majorAscii": return theme.majorLatinFont;
    case "majorEastAsia": return theme.majorEaFont;
    case "majorBidi": return theme.majorCsFont;
    case "minorHAnsi": case "minorAscii": return theme.minorLatinFont;
    case "minorEastAsia": return theme.minorEaFont;
    case "minorBidi": return theme.minorCsFont;
    default: return undefined;
  }
}

function convertStylePropertyMapToChpx(
  raw: Record<string, string> | undefined,
  fontLookup: FontTableLookup,
  theme?: import("../ir/document").ThemeDefinitionIR | null,
): Partial<WpsChpxPropBag> | undefined {
  if (!raw) return undefined;

  const chpx: Partial<WpsChpxPropBag> = {};

  if (parseStyleBoolean(raw["b"])) chpx.bold = 1;
  if (raw["b"] === "0" || raw["b"] === "false") chpx.bold = 0;
  if (parseStyleBoolean(raw["bCs"])) chpx.boldCs = 1;
  if (raw["bCs"] === "0" || raw["bCs"] === "false") chpx.boldCs = 0;
  if (parseStyleBoolean(raw["i"])) chpx.italic = 1;
  if (raw["i"] === "0" || raw["i"] === "false") chpx.italic = 0;
  if (parseStyleBoolean(raw["iCs"])) chpx.italicCs = 1;
  if (raw["iCs"] === "0" || raw["iCs"] === "false") chpx.italicCs = 0;
  if (raw["sz"]) chpx.fontSizeNormal = parseInt(raw["sz"], 10);
  if (raw["szCs"]) chpx.fontSizeCs = parseInt(raw["szCs"], 10);
  if (raw["kern"]) chpx.kerning = parseInt(raw["kern"], 10);
  if (raw["spacing"]) chpx.spacing = parseInt(raw["spacing"], 10);

  const fontAscii = raw["rFonts.ascii"] || resolveThemeFontName(raw["rFonts.asciiTheme"], theme ?? null);
  const fontEastAsia = raw["rFonts.eastAsia"] || resolveThemeFontName(raw["rFonts.eastAsiaTheme"], theme ?? null);
  const fontHAnsi = raw["rFonts.hAnsi"] || resolveThemeFontName(raw["rFonts.hAnsiTheme"], theme ?? null);
  const fontCs = raw["rFonts.cs"] || resolveThemeFontName(raw["rFonts.cstheme"], theme ?? null);
  if (fontAscii) chpx.fontNameAscii = fontLookup.getIndex(fontAscii);
  if (fontEastAsia) chpx.fontNameAsiaEast = fontLookup.getIndex(fontEastAsia);
  if (fontHAnsi) chpx.fontNameComplex = fontLookup.getIndex(fontHAnsi);
  if (fontCs) chpx.fontNameFtcbi = fontLookup.getIndex(fontCs);
  if (raw["rFonts.hint"]) chpx.shareHint = raw["rFonts.hint"] === "eastAsia" ? 1 : 0;

  if (raw["color"] && raw["color"] !== "auto") {
    chpx.fontColor = raw["color"].startsWith("#") ? raw["color"] : `#${raw["color"]}`;
  }

  if (raw["u"] && raw["u"] !== "none") {
    chpx.underline = 1;
    const uType: Record<string, number> = {
      single: 1, words: 2, double: 3, dotted: 4, thick: 6, dash: 7,
      dotDash: 9, dotDotDash: 10, wave: 11, dottedHeavy: 12, dashedHeavy: 13,
      dashLong: 14, dashLongHeavy: 15, dashDotHeavy: 16, dashDotDotHeavy: 17,
      wavyHeavy: 18, wavyDouble: 19,
    };
    chpx.underlineType = uType[raw["u"]] ?? 1;
    if (raw["u.color"] && raw["u.color"] !== "auto") {
      chpx.underlineColor = raw["u.color"].startsWith("#") ? raw["u.color"] : `#${raw["u.color"]}`;
    }
  }
  if (parseStyleBoolean(raw["strike"])) chpx.strike = 1;
  if (raw["strike"] === "0" || raw["strike"] === "false") chpx.strike = 0;
  if (parseStyleBoolean(raw["dstrike"])) chpx.doubleStrike = 1;
  if (raw["dstrike"] === "0" || raw["dstrike"] === "false") chpx.doubleStrike = 0;
  if (parseStyleBoolean(raw["caps"])) chpx.caps = 1;
  if (raw["caps"] === "0" || raw["caps"] === "false") chpx.caps = 0;
  if (parseStyleBoolean(raw["smallCaps"])) chpx.smallCaps = 1;
  if (raw["smallCaps"] === "0" || raw["smallCaps"] === "false") chpx.smallCaps = 0;
  if (parseStyleBoolean(raw["vanish"])) chpx.vanish = 1;
  if (raw["vanish"] === "0" || raw["vanish"] === "false") chpx.vanish = 0;

  if (raw["lang.val"]) chpx.language = raw["lang.val"];
  if (raw["lang.eastAsia"]) chpx.eastAsiaLanguage = raw["lang.eastAsia"];
  if (raw["lang.bidi"]) chpx.complexLanguage = raw["lang.bidi"];

  // Directionality
  if (parseStyleBoolean(raw["rtl"]) !== undefined) chpx.rightToLeftText = parseStyleBoolean(raw["rtl"]);
  if (parseStyleBoolean(raw["cs"]) !== undefined) chpx.complexScript = parseStyleBoolean(raw["cs"]);
  if (parseStyleBoolean(raw["snapToGrid"]) !== undefined) chpx.snapToGrid = parseStyleBoolean(raw["snapToGrid"]);

  if (parseStyleBoolean(raw["outline"])) chpx.outLine = 1;
  if (raw["outline"] === "0" || raw["outline"] === "false") chpx.outLine = 0;
  if (parseStyleBoolean(raw["shadow"])) chpx.shadow = 1;
  if (raw["shadow"] === "0" || raw["shadow"] === "false") chpx.shadow = 0;
  if (parseStyleBoolean(raw["emboss"])) chpx.emboss = 1;
  if (raw["emboss"] === "0" || raw["emboss"] === "false") chpx.emboss = 0;
  if (parseStyleBoolean(raw["imprint"])) chpx.imprint = 1;
  if (raw["imprint"] === "0" || raw["imprint"] === "false") chpx.imprint = 0;

  if (raw["em"]) {
    const emMap: Record<string, number> = { dot: 1, comma: 2, circle: 3, underDot: 4 };
    if (emMap[raw["em"]] !== undefined) chpx.emphasisType = emMap[raw["em"]];
  }
  if (raw["position"]) chpx.position = parseInt(raw["position"], 10);
  if (raw["w"]) chpx.characterScale = parseInt(raw["w"], 10);
  if (raw["vertAlign"]) {
    chpx.scriptPos = raw["vertAlign"] === "superscript" ? 1 : raw["vertAlign"] === "subscript" ? 2 : 0;
  }

  if (raw["highlight"] && raw["highlight"] !== "none") {
    chpx.highlightColor = HIGHLIGHT_COLORS[raw["highlight"]] ?? raw["highlight"];
  }
  if (raw["shd.fill"] && raw["shd.fill"] !== "auto") {
    chpx.shadingFillColor = raw["shd.fill"].startsWith("#") ? raw["shd.fill"] : `#${raw["shd.fill"]}`;
  }
  if (raw["shd.color"] && raw["shd.color"] !== "auto") {
    chpx.shadingBackColor = raw["shd.color"].startsWith("#") ? raw["shd.color"] : `#${raw["shd.color"]}`;
  }
  if (raw["shd.val"] && raw["shd.val"] !== "clear" && OOXML_SHD_VAL_MAP[raw["shd.val"]] !== undefined) {
    chpx.shadingTexture = OOXML_SHD_VAL_MAP[raw["shd.val"]];
  }

  // Run border
  if (raw["bdr.val"] && raw["bdr.val"] !== "none" && raw["bdr.val"] !== "nil") {
    const BT: Record<string, number> = {
      single: 1, thick: 1, dotted: 3, dashed: 4, dotDash: 5,
      dotDotDash: 6, double: 7, triple: 8, wave: 11,
    };
    chpx.borderType = BT[raw["bdr.val"]] ?? 1;
    if (raw["bdr.color"] && raw["bdr.color"] !== "auto") {
      chpx.borderColor = raw["bdr.color"].startsWith("#") ? raw["bdr.color"] : `#${raw["bdr.color"]}`;
    }
    if (raw["bdr.sz"]) chpx.borderSize = parseInt(raw["bdr.sz"], 10);
  }

  return Object.keys(chpx).length > 0 ? chpx : undefined;
}

function applyStyleOverlay<T extends object>(
  target: T,
  overlay: Partial<T> | undefined,
  protectedKeys: ReadonlySet<string>,
): T {
  if (!overlay) return target;

  const next = { ...target };
  for (const [key, value] of Object.entries(overlay) as Array<[keyof T, T[keyof T]]>) {
    if (value === undefined || protectedKeys.has(String(key))) {
      continue;
    }
    next[key] = value;
  }
  return next;
}

// ---------------------------------------------------------------------------
// IR → WPS property conversion
// ---------------------------------------------------------------------------

function irRunToChpx(run: RunIR, fontLookup: FontTableLookup, styleIdMap: StyleIdMap): WpsChpxPropBag {
  const bag: WpsChpxPropBag = {};
  const rp = run.properties ?? {};

  // Style reference
  if (rp.styleId) {
    bag.baseStyle = resolveStyleRef(styleIdMap, rp.styleId);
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
    // Map OOXML underline string values to UnderlineType enum values (types.ts)
    const utMap: Record<string, number> = {
      single: 1, words: 2, double: 3, dotted: 4, thick: 6,
      dash: 7, dashDot: 9, dashDotDot: 10, wave: 11,
      dottedHeavy: 12, dashedHeavy: 13, dashLong: 14,
      dashLongHeavy: 15, dashDotHeavy: 16, dashDotDotHeavy: 17,
      wavyHeavy: 18, wavyDouble: 19, dotDash: 9, dotDotDash: 10,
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
  if (rp.fontHAnsi) bag.fontNameComplex = fontLookup.getIndex(rp.fontHAnsi);
  if (rp.fontCs) bag.fontNameFtcbi = fontLookup.getIndex(rp.fontCs);
  if (rp.fontHint) bag.shareHint = rp.fontHint === "eastAsia" ? 1 : 0;
  if (rp.symbolFontName) bag.symbolFontName = rp.symbolFontName;
  if (rp.symbolChar) bag.symbolChar = rp.symbolChar;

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
    // WPS 968d module border style IDs
    const BT: Record<string, number> = {
      single: 1, thick: 1, dotted: 3, dashed: 4, dotDash: 5,
      dotDotDash: 6, double: 7, triple: 8,
      thinThickSmallGap: 9, thickThinSmallGap: 10,
      thinThickThinSmallGap: 11, thinThickMediumGap: 12,
      thickThinMediumGap: 13, thinThickThinMediumGap: 14,
      thinThickLargeGap: 15, thickThinLargeGap: 16,
      thinThickThinLargeGap: 17,
      wave: 18, doubleWave: 19,
      dashSmallGap: 20, dashDotStroked: 21,
      threeDEmboss: 22, threeDEngrave: 23, outset: 24, inset: 24,
    };
    bag.borderType = BT[rp.borderType] ?? 1;
    if (rp.borderColor && rp.borderColor !== "auto") {
      bag.borderColor = rp.borderColor.startsWith("#") ? rp.borderColor : `#${rp.borderColor}`;
    }
    if (rp.borderSize !== undefined) bag.borderSize = rp.borderSize;
  }

  // East Asian Layout (Two-Lines-In-One)
  if (rp.eastAsianCombine) {
    const BRACKET_MAP: Record<string, number> = { round: 1, square: 2, angle: 3, curly: 4 };
    bag.aisanLayout = {
      type: 5,  // TwoLinesInOne zone type
      combine: true,
      brackets: rp.eastAsianCombineBrackets ? BRACKET_MAP[rp.eastAsianCombineBrackets] : undefined,
    };
  }

  // Ruby (phonetic guide) annotation
  if (run.ruby) {
    const RUBY_ALIGN_MAP: Record<string, number> = {
      left: 0, center: 1, right: 2,
      distributeLetter: 3, distributeSpace: 3,
    };
    const rubyFontSizePx = run.ruby.rubyFontSizeHps
      ? (run.ruby.rubyFontSizeHps / 2) * (4 / 3)  // WPS: hps/2 * 4/3
      : undefined;
    const raisePx = run.ruby.hpsRaise
      ? (run.ruby.hpsRaise / 2) * (4 / 3)
      : undefined;
    bag.rubyData = {
      rubyText: run.ruby.rubyText,
      rubyFontFamily: run.ruby.rubyFontFamily,
      rubyFontSizePx,
      raisePx,
      alignment: RUBY_ALIGN_MAP[run.ruby.alignment ?? "center"] ?? 1,
      baseTextLen: run.ruby.baseText.length,
    };
  }

  // Revision tracking
  if (run.revision) {
    bag.revision = convertRunRevision(run.revision);
  }
  if (rp.rPrChange) {
    bag.revision = convertPropertyChangeRevision(rp.rPrChange);
  }

  // Absolute position tab (pTab)
  if (run.pTabAlignment !== undefined) bag.pTabAlignment = run.pTabAlignment;
  if (run.pTabLeader !== undefined) bag.pTabLeader = run.pTabLeader;
  if (run.pTabRelativeTo !== undefined) bag.pTabRelativeTo = run.pTabRelativeTo;

  return bag;
}

function irParagraphToPapx(para: ParagraphIR, styleIdMap: StyleIdMap): WpsPapxPropBag {
  const bag: WpsPapxPropBag = {};
  const pp = para.properties;

  // Style reference
  if (pp.styleId) {
    bag.baseStyle = resolveStyleRef(styleIdMap, pp.styleId);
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
  // Line-unit spacing (hundredths of a line → paraLineUnitMarginBefore/After)
  if (pp.spacingBeforeLines !== undefined) bag.paraLineUnitMarginBefore = pp.spacingBeforeLines;
  if (pp.spacingAfterLines !== undefined) bag.paraLineUnitMarginAfter = pp.spacingAfterLines;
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
  if (pp.dropCap) {
    bag.dropCap = {
      position: pp.dropCap.type === "margin" ? 2 : 1,
      lines: pp.dropCap.lines,
    };
  }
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
  if (pp.shadingForeColor && pp.shadingForeColor !== "auto") {
    bag.shadingBackColor = pp.shadingForeColor.startsWith("#") ? pp.shadingForeColor : `#${pp.shadingForeColor}`;
  }
  if (pp.shadingVal && OOXML_SHD_VAL_MAP[pp.shadingVal] !== undefined) {
    bag.shadingTexture = OOXML_SHD_VAL_MAP[pp.shadingVal];
  }

  // Borders
  const mapBorder = (b: import("../ir/document").BorderDefIR | undefined): import("./types").WpsBorderDef | undefined => {
    if (!b) return undefined;
    const isNone = b.type === "none" || b.type === "nil";
    const size = b.size ?? 0;
    const space = b.space ?? 0;
    if (isNone && size === 0 && space === 0) return undefined;
    // WPS 968d module border style IDs
    const BT: Record<string, number> = {
      single: 1, thick: 1, dotted: 3, dashed: 4, dotDash: 5,
      dotDotDash: 6, double: 7, triple: 8,
      thinThickSmallGap: 9, thickThinSmallGap: 10,
      thinThickThinSmallGap: 11, thinThickMediumGap: 12,
      thickThinMediumGap: 13, thinThickThinMediumGap: 14,
      thinThickLargeGap: 15, thickThinLargeGap: 16,
      thinThickThinLargeGap: 17, wave: 18, doubleWave: 19,
      dashSmallGap: 20, dashDotStroked: 21,
      threeDEmboss: 22, threeDEngrave: 23, outset: 24, inset: 24,
    };
    return {
      type: isNone ? 0 : (BT[b.type ?? "single"] ?? 1),
      color: b.color && b.color !== "auto" ? (b.color.startsWith("#") ? b.color : `#${b.color}`) : undefined,
      size,
      space,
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
  styleIdMap: StyleIdMap;
  ranges: CollectedRanges;
  /** Maps bookmark ID → name, for cross-paragraph bookmark close */
  bookmarkNames: Map<string, string>;
  /** Auto-incrementing shape ID counter for drawings */
  nextShapeId: { value: number };
  /** Auto-incrementing textbox refId counter */
  nextTextboxRefId: { value: number };
  /** Auto-incrementing table ID for nested-table detection after cloning. */
  nextTableId: { value: number };
  /** Collected textbox drawings whose blocks need subdoc region processing */
  pendingTextboxes: PendingTextbox[];
  /** Current region being processed: "main" or "hf" (header/footer) */
  currentRegion: "main" | "hf";
  /** Style definitions for conditional table formatting lookup. */
  styles: import("../ir/document").StyleDefinitionIR[];
  /** Theme definition for resolving theme font references in styles. */
  theme: import("../ir/document").ThemeDefinitionIR | null;
}

type MutableShapeData = NonNullable<WpsAnchorRange["shapeData"]>;
type MutableAnchorData = NonNullable<WpsAnchorRange["anchorData"]>;

interface GroupMappingContext {
  originX: number;
  originY: number;
  scaleX: number;
  scaleY: number;
  childSpaceX: number;
  childSpaceY: number;
}

function applyTextboxPropsToShapeData(
  shapeData: MutableShapeData,
  drawing: import("../ir/document").DrawingIR,
): boolean {
  const hasTextbox = !!(drawing.textboxBlocks && drawing.textboxBlocks.length > 0);
  if (!hasTextbox) return false;

  const tbp = drawing.textboxBodyProperties;
  const mutable = shapeData as Record<string, unknown>;
  // Default OOXML bodyPr insets: left/right=91440, top/bottom=45720.
  mutable.leftPadding = tbp?.paddingLeftEmu ?? 91440;
  mutable.topPadding = tbp?.paddingTopEmu ?? 45720;
  mutable.rightPadding = tbp?.paddingRightEmu ?? 91440;
  mutable.bottomPadding = tbp?.paddingBottomEmu ?? 45720;
  if (tbp?.verticalAlign) mutable.textboxVerticalAlign = tbp.verticalAlign;
  if (tbp?.wrap) mutable.textboxWrap = tbp.wrap;
  if (tbp?.autoFit) mutable.textboxAutoFit = tbp.autoFit;
  return true;
}

function applyDrawingAppearanceToShapeData(
  shapeData: MutableShapeData,
  drawing: import("../ir/document").DrawingIR,
): void {
  if (drawing.shapeFill) {
    if (drawing.shapeFill.type === "solid" && drawing.shapeFill.color) {
      shapeData.fill = { type: 1, blipSrc: drawing.shapeFill.color };
    } else if (drawing.shapeFill.type === "gradient") {
      shapeData.fill = {
        type: 3,
        gradientStops: drawing.shapeFill.gradientStops,
        gradientAngle: drawing.shapeFill.gradientAngle,
        gradientPath: drawing.shapeFill.gradientPath,
      } as any;
    } else if (drawing.shapeFill.type === "none") {
      shapeData.fill = { type: 0 };
    }
  }

  if (drawing.shapeOutline) {
    shapeData.outline = {
      widthEmu: drawing.shapeOutline.widthEmu,
      color: drawing.shapeOutline.color,
      dashType: drawing.shapeOutline.dashType,
      noFill: drawing.shapeOutline.noFill,
      headEndType: drawing.shapeOutline.headEndType,
      headEndWidth: drawing.shapeOutline.headEndWidth,
      headEndLength: drawing.shapeOutline.headEndLength,
      tailEndType: drawing.shapeOutline.tailEndType,
      tailEndWidth: drawing.shapeOutline.tailEndWidth,
      tailEndLength: drawing.shapeOutline.tailEndLength,
    };
  }

  if (drawing.shapeShadow) {
    shapeData.shadow = {
      blurRadEmu: drawing.shapeShadow.blurRadEmu,
      distEmu: drawing.shapeShadow.distEmu,
      dir: drawing.shapeShadow.dir,
      color: drawing.shapeShadow.color,
      alpha: drawing.shapeShadow.alpha,
    };
  }

  if (drawing.shapeGlow) {
    shapeData.glow = {
      radiusEmu: drawing.shapeGlow.radiusEmu,
      color: drawing.shapeGlow.color,
      alpha: drawing.shapeGlow.alpha,
    };
  }

  if (drawing.shapeSoftEdge) {
    shapeData.softEdge = {
      radiusEmu: drawing.shapeSoftEdge.radiusEmu,
    };
  }

  if (drawing.shapeReflection) {
    shapeData.reflection = {
      blurRadEmu: drawing.shapeReflection.blurRadEmu,
      distEmu: drawing.shapeReflection.distEmu,
      startAlpha: drawing.shapeReflection.startAlpha,
      endAlpha: drawing.shapeReflection.endAlpha,
      endPos: drawing.shapeReflection.endPos,
      dir: drawing.shapeReflection.dir,
      scaleY: drawing.shapeReflection.scaleY,
    };
  }

  if (drawing.fontRefColor) {
    shapeData.fontRefColor = drawing.fontRefColor;
  }
  if (drawing.fontRefKind) {
    shapeData.fontRefKind = drawing.fontRefKind;
  }

  if (drawing.imageDataUrl) {
    shapeData.imageDataUrl = drawing.imageDataUrl;
    shapeData.fill = {
      type: 2,
      blipSrc: drawing.imageDataUrl,
    };
    if (drawing.cropRect) {
      shapeData.cropRect = { ...drawing.cropRect };
      shapeData.fill.srcRect = { ...drawing.cropRect };
    }
  }

  if (drawing.imageAdjust) {
    shapeData.imageAdjust = { ...drawing.imageAdjust };
  }
}

function createShapeDataFromDrawing(
  drawing: import("../ir/document").DrawingIR,
  ctx: ProcessContext,
): { shapeData: MutableShapeData; hasTextbox: boolean } {
  ctx.nextShapeId.value++;
  const hasTextbox = !!(drawing.textboxBlocks && drawing.textboxBlocks.length > 0);
  const shapeData: MutableShapeData = {
    shapeId: ctx.nextShapeId.value,
    name: drawing.name,
    shapeType: hasTextbox ? 202 : 75,
    shapeTreeType: ctx.currentRegion === "hf" ? 2 : 0,
    lock: 0,
    flags: 0,
  };

  if (drawing.extentCx !== undefined || drawing.extentCy !== undefined) {
    shapeData.transform2D = {
      extentCx: drawing.extentCx ?? 0,
      extentCy: drawing.extentCy ?? 0,
      rotationDeg: drawing.rotationDeg,
      flipH: drawing.flipH,
      flipV: drawing.flipV,
    };
  }

  if (drawing.presetGeometry || drawing.geometryCoordWidth !== undefined || drawing.geometryCoordHeight !== undefined) {
    shapeData.geometry2D = {
      preset: drawing.presetGeometry,
      coordWidth: drawing.geometryCoordWidth ?? 21600,
      coordHeight: drawing.geometryCoordHeight ?? 21600,
    };
  }

  applyTextboxPropsToShapeData(shapeData, drawing);
  applyDrawingAppearanceToShapeData(shapeData, drawing);

  return { shapeData, hasTextbox };
}

function appendGroupedChildAnchors(
  children: import("../ir/document").DrawingIR[],
  groupMapping: GroupMappingContext,
  anchorTemplate: Pick<MutableAnchorData, "horzRel" | "vertRel" | "layer">,
  ctx: ProcessContext,
  chpx: WpsChpxPropBag,
): void {
  const { builder, ranges } = ctx;

  for (const childDraw of children) {
    const childOffX = childDraw.positionH?.offset ?? 0;
    const childOffY = childDraw.positionV?.offset ?? 0;
    const childExtCx = childDraw.extentCx ?? 0;
    const childExtCy = childDraw.extentCy ?? 0;

    const mappedX = groupMapping.originX + (childOffX - groupMapping.childSpaceX) * groupMapping.scaleX;
    const mappedY = groupMapping.originY + (childOffY - groupMapping.childSpaceY) * groupMapping.scaleY;
    const mappedW = childExtCx * groupMapping.scaleX;
    const mappedH = childExtCy * groupMapping.scaleY;

    const { shapeData: childShapeData, hasTextbox: childHasTextbox } = createShapeDataFromDrawing(childDraw, ctx);
    childShapeData.transform2D = {
      extentCx: Math.round(mappedW),
      extentCy: Math.round(mappedH),
      rotationDeg: childDraw.rotationDeg,
      flipH: childDraw.flipH,
      flipV: childDraw.flipV,
    };

    const shouldEmitChild =
      childHasTextbox ||
      !!childDraw.imageDataUrl ||
      !!childDraw.presetGeometry ||
      !!childDraw.shapeFill ||
      !!childDraw.shapeOutline ||
      !!childDraw.shapeShadow ||
      !(childDraw.groupChildren && childDraw.groupChildren.length > 0);

    if (shouldEmitChild) {
      const childPos = builder.appendDrawingAnchor(chpx);
      const childAnchorData: MutableAnchorData = {
        horzRel: anchorTemplate.horzRel,
        vertRel: anchorTemplate.vertRel,
        horzAlign: 0,
        vertAlign: 0,
        relHorzPos: emuOffsetToTwips(mappedX),
        relVertPos: emuOffsetToTwips(mappedY),
        wrapMode: 3,
        layer: anchorTemplate.layer,
        distanceLeft: 0,
        distanceRight: 0,
        distanceTop: 0,
        distanceBottom: 0,
      };
      const childAnchorRange: WpsAnchorRange = {
        pos: childPos,
        len: 1,
        shapeData: childShapeData,
        anchorData: childAnchorData,
      };
      ranges.anchors.push(childAnchorRange);

      if (childHasTextbox) {
        ctx.pendingTextboxes.push({
          anchorRange: childAnchorRange,
          blocks: childDraw.textboxBlocks!,
          region: ctx.currentRegion,
        });
      }
    }

    if (childDraw.groupChildren && childDraw.groupChildren.length > 0) {
      const childSpace = childDraw.groupChildOffset ?? {
        x: 0,
        y: 0,
        cx: childExtCx,
        cy: childExtCy,
      };
      appendGroupedChildAnchors(
        childDraw.groupChildren,
        {
          originX: mappedX,
          originY: mappedY,
          scaleX: childSpace.cx > 0 ? mappedW / childSpace.cx : groupMapping.scaleX,
          scaleY: childSpace.cy > 0 ? mappedH / childSpace.cy : groupMapping.scaleY,
          childSpaceX: childSpace.x,
          childSpaceY: childSpace.y,
        },
        anchorTemplate,
        ctx,
        chpx,
      );
    }
  }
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
        ctx.builder.appendHiddenMarker(SDT_BEGIN);
        processBlocks(block.blocks, ctx);
        if (!ctx.builder.insertHiddenMarkerBeforeTrailingParaMark(SDT_END)) {
          ctx.builder.appendHiddenMarker(SDT_END);
        }
        break;
      case "unsupported":
        break;
    }
  }
}

function processParagraph(para: ParagraphIR, ctx: ProcessContext): void {
  const { builder, fontLookup, ranges } = ctx;
  const papx = irParagraphToPapx(para, ctx.styleIdMap);
  const paraMarkChpx = para.properties.paraMarkRunProperties
    ? irRunToChpx(
        {
          kind: "run",
          text: "",
          properties: para.properties.paraMarkRunProperties,
        },
        fontLookup,
        ctx.styleIdMap,
      )
    : undefined;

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
    const chpx = irRunToChpx(run, fontLookup, ctx.styleIdMap);

    // Close hyperlink field when switching away from current hyperlink
    if (activeHyperlink && !isSameHyperlink(run.hyperlink, activeHyperlink)) {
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
      builder.appendFieldBegin(chpx, run.formFieldData as WpsFormFieldData | undefined);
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
      builder.appendFieldInstrText(run.fieldInstruction, chpx);
    }

    // Hyperlink: open field on first run, then just emit text for subsequent runs
    if (run.hyperlink && !run.fieldCharType) {
      if (!isSameHyperlink(activeHyperlink, run.hyperlink)) {
        activeHyperlink = run.hyperlink;
        const url = run.hyperlink.anchor
          ? `\\l "${run.hyperlink.anchor}"`
          : run.hyperlink.relationshipId ?? "";
        builder.appendFieldBegin({ special: true });
        builder.appendFieldInstrText(` HYPERLINK ${url} `);
        builder.appendFieldSeparate({ special: true });
      }
      // Emit the visible text of the hyperlink run
      const isComplexFieldInstructionText = !!run.fieldInstruction && builder.isInsideFieldInstruction();
      if (run.text && !isComplexFieldInstructionText) {
        builder.appendText(run.text, chpx);
      }
    }

    // Drawing/image
    if (run.drawing) {
      const d = run.drawing;
      const { shapeData, hasTextbox } = createShapeDataFromDrawing(d, ctx);

      if (d.type === "anchor") {
          const pos = builder.appendDrawingAnchor(chpx);
          const anchorData: MutableAnchorData = {
            horzRel: d.positionH?.relativeFrom ? (HREL[d.positionH.relativeFrom] ?? 2) : 2,
            vertRel: d.positionV?.relativeFrom ? (VREL[d.positionV.relativeFrom] ?? 2) : 2,
            horzAlign: d.positionH?.align ? (HORZ_ALIGN[d.positionH.align] ?? 0) : 0,
            vertAlign: d.positionV?.align ? (VERT_ALIGN[d.positionV.align] ?? 0) : 0,
            relHorzPos: emuOffsetToTwips(d.positionH?.offset),
            relVertPos: emuOffsetToTwips(d.positionV?.offset),
            wrapMode: d.wrapType ? (WRAP_MODE[d.wrapType] ?? 3) : 3,
            wrapSide: d.wrapSide ? (WRAP_SIDE[d.wrapSide] ?? 0) : 0,
            layer: d.behindDoc ? 1 : 0,
            allowover: d.allowOverlap,
            distanceLeft: emuOffsetToTwips(d.wrapDistanceLeft),
            distanceRight: emuOffsetToTwips(d.wrapDistanceRight),
            distanceTop: emuOffsetToTwips(d.wrapDistanceTop),
            distanceBottom: emuOffsetToTwips(d.wrapDistanceBottom),
            zorder: d.relativeHeight,
            effectExtents: d.effectExtent
              ? {
                  left: emuOffsetToTwips(d.effectExtent.left),
                  right: emuOffsetToTwips(d.effectExtent.right),
                  top: emuOffsetToTwips(d.effectExtent.top),
                  bottom: emuOffsetToTwips(d.effectExtent.bottom),
                }
              : undefined,
            wrapPoints: d.wrapPolygonPoints ? [...d.wrapPolygonPoints] : undefined,
            layoutInCell: d.layoutInCell,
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

          // Group shape: flatten children into individual anchors with transformed positions
          if (d.groupChildren && d.groupChildren.length > 0) {
            const groupExtCx = d.extentCx ?? 0;
            const groupExtCy = d.extentCy ?? 0;
            const childSpace = d.groupChildOffset ?? { x: 0, y: 0, cx: groupExtCx, cy: groupExtCy };
            appendGroupedChildAnchors(
              d.groupChildren,
              {
                originX: d.positionH?.offset ?? 0,
                originY: d.positionV?.offset ?? 0,
                scaleX: childSpace.cx > 0 ? groupExtCx / childSpace.cx : 1,
                scaleY: childSpace.cy > 0 ? groupExtCy / childSpace.cy : 1,
                childSpaceX: childSpace.x,
                childSpaceY: childSpace.y,
              },
              {
                horzRel: anchorData.horzRel,
                vertRel: anchorData.vertRel,
                layer: anchorData.layer,
              },
              ctx,
              chpx,
            );
          }
      } else {
        const pos = builder.appendInlineAnchor(chpx);
        ranges.inlineAnchors.push({ pos, len: 1, shapeData, anchorData: {} });
      }
    }

    // Footnote references
    if (run.footnoteIds) {
      for (let ni = 0; ni < run.footnoteIds.length; ni++) {
        ranges.footnotes.push({ pos: builder.pos, len: 0, noteId: run.footnoteIds[ni] });
      }
    }

    // Endnote references
    if (run.endnoteIds) {
      for (let ni = 0; ni < run.endnoteIds.length; ni++) {
        ranges.endnotes.push({ pos: builder.pos, len: 0, noteId: run.endnoteIds[ni] });
      }
    }

    // Text content (skip if handled by field chars or hyperlink)
    const isComplexFieldInstructionText = !!run.fieldInstruction && builder.isInsideFieldInstruction();
    if (run.text && !run.fieldCharType && !run.hyperlink && !isComplexFieldInstructionText) {
      // Manual breaks: preserve page and column breaks distinctly in the text stream.
      // \x0B avoids colliding with section break \f, and \x0E is currently unused.
      if (run.breakType === "page") {
        builder.appendText(run.text.replace("\n", "\x0B"), { ...chpx, special: true });
      } else if (run.breakType === "column") {
        builder.appendText(run.text.replace("\n", "\x0E"), { ...chpx, special: true });
      } else {
        builder.appendText(run.text, chpx);
      }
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

  builder.appendParaMark(paraMarkChpx, papx);
}

// ---------------------------------------------------------------------------
// Conditional table formatting (tblStylePr) resolver
// ---------------------------------------------------------------------------

/** tblLook bit flags (OOXML spec) */
const TBLLOOK_FIRST_ROW = 0x0020;
const TBLLOOK_LAST_ROW = 0x0040;
const TBLLOOK_FIRST_COL = 0x0080;
const TBLLOOK_LAST_COL = 0x0100;
const TBLLOOK_NO_H_BAND = 0x0200;
const TBLLOOK_NO_V_BAND = 0x0400;

/**
 * Find the table style definition by name from the styles array.
 */
function findTableStyleByName(styles: StyleDefinitionIR[], styleName: string): StyleDefinitionIR | undefined {
  // Try matching by name first, then by id (OOXML references tblStyle by styleId)
  return styles.find(s => s.type === "table" && (s.id === styleName || s.name === styleName));
}

/**
 * Resolve the ordered tblStylePr overlays for a cell, matching WPS getCellDefaultStyle logic:
 *   1. wholeTable
 *   2. row/column banding
 *   3. firstRow/lastRow
 *   4. firstCol/lastCol
 */
function resolveConditionalStyleOverlays(
  variants: TableStylePropertyIR[],
  look: number,
  rowIndex: number,
  colIndex: number,
  totalRows: number,
  totalCols: number,
): TableStylePropertyIR[] {
  const variantMap = new Map<string, TableStylePropertyIR>();
  for (const v of variants) {
    variantMap.set(v.type, v);
  }

  const overlays: TableStylePropertyIR[] = [];
  const pushVariant = (type: string): void => {
    const variant = variantMap.get(type);
    if (variant) overlays.push(variant);
  };

  pushVariant("wholeTable");

  const useFirstRow = (look & TBLLOOK_FIRST_ROW) !== 0;
  const useLastRow = (look & TBLLOOK_LAST_ROW) !== 0;
  const useFirstCol = (look & TBLLOOK_FIRST_COL) !== 0;
  const useLastCol = (look & TBLLOOK_LAST_COL) !== 0;
  const useBandH = (look & TBLLOOK_NO_H_BAND) === 0;
  const useBandV = (look & TBLLOOK_NO_V_BAND) === 0;

  const bandRowIndex = useFirstRow ? rowIndex - 1 : rowIndex;
  if (useBandH && !(rowIndex === 0 && useFirstRow) && !(rowIndex === totalRows - 1 && useLastRow)) {
    pushVariant(bandRowIndex % 2 === 0 ? "band1Horz" : "band2Horz");
  }

  if (useBandV && !(colIndex === 0 && useFirstCol) && !(colIndex === totalCols - 1 && useLastCol)) {
    pushVariant(colIndex % 2 === 0 ? "band1Vert" : "band2Vert");
  }

  if (rowIndex === 0 && useFirstRow) {
    pushVariant("firstRow");
  }
  if (rowIndex === totalRows - 1 && useLastRow) {
    pushVariant("lastRow");
  }
  if (colIndex === 0 && useFirstCol) {
    pushVariant("firstCol");
  }
  if (colIndex === totalCols - 1 && useLastCol) {
    pushVariant("lastCol");
  }

  return overlays;
}

/**
 * Apply conditional table style formatting to a cell's properties.
 * Explicit cell formatting always wins; later conditional overlays may replace
 * earlier conditional overlays for properties the cell did not set directly.
 */
function applyConditionalFormatting(
  cellProps: import("./table-mapper").WpsTableCellProperties,
  explicitCellProps: import("./table-mapper").WpsTableCellProperties,
  variant: TableStylePropertyIR,
  rowIndex: number,
  colIndex: number,
  totalRows: number,
  totalCols: number,
): void {
  const isFirstRow = rowIndex === 0;
  const isLastRow = rowIndex === totalRows - 1;
  const isFirstCol = colIndex === 0;
  const isLastCol = colIndex === totalCols - 1;
  const isRowRegionVariant = variant.type === "firstRow"
    || variant.type === "lastRow"
    || variant.type === "band1Horz"
    || variant.type === "band2Horz";
  const isColRegionVariant = variant.type === "firstCol"
    || variant.type === "lastCol"
    || variant.type === "band1Vert"
    || variant.type === "band2Vert";

  const setBorder = (
    propName: "borderTop" | "borderBottom" | "borderLeft" | "borderRight",
    border: import("../ir/document").BorderDefIR | undefined,
  ): void => {
    if (explicitCellProps[propName] !== undefined || !border) return;
    cellProps[propName] = convertConditionalBorder(border);
  };

  if (explicitCellProps.shading === undefined && variant.cellShading) {
    cellProps.shading = variant.cellShading;
  }

  if (variant.cellBorderTop && (isFirstRow || isRowRegionVariant)) {
    setBorder("borderTop", variant.cellBorderTop);
  }
  if (variant.cellBorderBottom && (isLastRow || isRowRegionVariant)) {
    setBorder("borderBottom", variant.cellBorderBottom);
  }
  if (variant.cellBorderLeft && (isFirstCol || isColRegionVariant)) {
    setBorder("borderLeft", variant.cellBorderLeft);
  }
  if (variant.cellBorderRight && (isLastCol || isColRegionVariant)) {
    setBorder("borderRight", variant.cellBorderRight);
  }

  if (variant.cellBorderInsideH) {
    if (!isFirstRow) setBorder("borderTop", variant.cellBorderInsideH);
    if (!isLastRow) setBorder("borderBottom", variant.cellBorderInsideH);
  }
  if (variant.cellBorderInsideV) {
    if (!isFirstCol) setBorder("borderLeft", variant.cellBorderInsideV);
    if (!isLastCol) setBorder("borderRight", variant.cellBorderInsideV);
  }
}

// WPS 968d module border style IDs
const COND_BORDER_STYLE_MAP: Record<string, number> = {
  none: 0, nil: 0, single: 1, thick: 1, dotted: 3,
  dashed: 4, dotDash: 5, dotDotDash: 6, double: 7,
  triple: 8, thinThickSmallGap: 9, thickThinSmallGap: 10,
  thinThickThinSmallGap: 11, thinThickMediumGap: 12,
  thickThinMediumGap: 13, thinThickThinMediumGap: 14,
  thinThickLargeGap: 15, thickThinLargeGap: 16,
  thinThickThinLargeGap: 17, wave: 18, doubleWave: 19,
  dashSmallGap: 20, dashDotStroked: 21,
  threeDEmboss: 22, threeDEngrave: 23, outset: 24, inset: 24,
};

function convertConditionalBorder(
  b: import("../ir/document").BorderDefIR,
): import("./table-mapper").WpsCellBorder {
  return {
    type: COND_BORDER_STYLE_MAP[b.type ?? "single"] ?? 1,
    size: b.size ?? 4,
    color: (b.color && b.color !== "auto") ? `#${b.color}` : "#000000",
    space: b.space ?? 0,
  };
}

function hasInlineMergedFormTableRowSeparatorPattern(table: TableIR): boolean {
  const grid = table.gridColumnsTwip ?? [];
  const rowShape = table.rows.map((row) => row.cells.length);
  const fourCellRowCount = rowShape.filter((count) => count === 4).length;
  const twoCellRowCount = rowShape.filter((count) => count === 2).length;
  const narrowSeparatorColumns = grid.filter((width) => width > 0 && width <= 120).length;
  if (grid.length !== 6 || rowShape.length < 10) {
    return false;
  }
  if (narrowSeparatorColumns !== 1) {
    return false;
  }
  if (rowShape.some((count) => count !== 2 && count !== 4)) {
    return false;
  }
  if (fourCellRowCount < 4 || twoCellRowCount < 4) {
    return false;
  }
  return rowShape[0] === 2
    && rowShape[1] === 2
    && rowShape.at(-1) === 2
    && rowShape.at(-2) === 2
    && rowShape.includes(4);
}

function isSameWpsTableIdentity(
  left: import("./table-mapper").WpsTableProperties | undefined,
  right: import("./table-mapper").WpsTableProperties | undefined,
): boolean {
  if (left === right) {
    return true;
  }
  return left?.tableId !== undefined && right?.tableId !== undefined && left.tableId === right.tableId;
}

function processTable(table: TableIR, ctx: ProcessContext): void {
  const tblProps = table.properties ? convertTableProperties(table.properties) : {};
  const isPositionedTable = !!tblProps.positioning;
  const emitInlineRowSeparators = !isPositionedTable && hasInlineMergedFormTableRowSeparatorPattern(table);
  tblProps.tableId = ++ctx.nextTableId.value;
  // Attach tblGrid column widths for accurate cell width resolution
  if (table.gridColumnsTwip && table.gridColumnsTwip.length > 0) {
    tblProps.gridColumnsTwip = table.gridColumnsTwip;
  }

  // Resolve conditional table style formatting (tblStylePr) and table-level defaults
  let tblStyleVariants: TableStylePropertyIR[] | undefined;
  let tableStylePapxOverlay: Partial<WpsPapxPropBag> | undefined;
  let tableStyleChpxOverlay: Partial<WpsChpxPropBag> | undefined;
  const variantPapxOverlays = new Map<string, Partial<WpsPapxPropBag> | undefined>();
  const variantChpxOverlays = new Map<string, Partial<WpsChpxPropBag> | undefined>();
  let tblLook = 0;
  if (table.properties?.style) {
    const styleDef = findTableStyleByName(ctx.styles, table.properties.style);
    if (styleDef) {
      tableStylePapxOverlay = convertStylePropertyMapToPapx(
        styleDef.resolvedParagraphProperties ?? styleDef.paragraphProperties,
      );
      tableStyleChpxOverlay = convertStylePropertyMapToChpx(
        styleDef.resolvedRunProperties ?? styleDef.runProperties,
        ctx.fontLookup, ctx.theme,
      );

      // Apply table-level defaults from the style (borders, cell margins) if not set by table
      if (styleDef.tableDefaults) {
        const d = styleDef.tableDefaults;
        if (!tblProps.borderTop && d.borderTop) tblProps.borderTop = convertConditionalBorder(d.borderTop);
        if (!tblProps.borderBottom && d.borderBottom) tblProps.borderBottom = convertConditionalBorder(d.borderBottom);
        if (!tblProps.borderLeft && d.borderLeft) tblProps.borderLeft = convertConditionalBorder(d.borderLeft);
        if (!tblProps.borderRight && d.borderRight) tblProps.borderRight = convertConditionalBorder(d.borderRight);
        if (!tblProps.borderInsideH && d.borderInsideH) tblProps.borderInsideH = convertConditionalBorder(d.borderInsideH);
        if (!tblProps.borderInsideV && d.borderInsideV) tblProps.borderInsideV = convertConditionalBorder(d.borderInsideV);
        if (tblProps.cellMarginTop === undefined && d.cellMarginTop !== undefined) tblProps.cellMarginTop = d.cellMarginTop;
        if (tblProps.cellMarginBottom === undefined && d.cellMarginBottom !== undefined) tblProps.cellMarginBottom = d.cellMarginBottom;
        if (tblProps.cellMarginLeft === undefined && d.cellMarginLeft !== undefined) tblProps.cellMarginLeft = d.cellMarginLeft;
        if (tblProps.cellMarginRight === undefined && d.cellMarginRight !== undefined) tblProps.cellMarginRight = d.cellMarginRight;
      }
      // Conditional formatting variants
      if (styleDef.tblStyleProperties && styleDef.tblStyleProperties.length > 0 && table.properties?.look) {
        tblStyleVariants = styleDef.tblStyleProperties;
        tblLook = parseInt(table.properties.look, 16) || 0;
        for (const variant of styleDef.tblStyleProperties) {
          variantPapxOverlays.set(
            variant.type,
            convertStylePropertyMapToPapx(variant.paragraphProperties),
          );
          variantChpxOverlays.set(
            variant.type,
            convertStylePropertyMapToChpx(variant.runProperties, ctx.fontLookup, ctx.theme),
          );
        }
      }
    }
  }

  const totalRows = table.rows.length;

  for (let ri = 0; ri < table.rows.length; ri++) {
    const row = table.rows[ri]!;
    const rowProps = row.properties ? convertTableRowProperties(row.properties) : {};
    const lastCellIndex = row.cells.length - 1;
    const totalCols = row.cells.length;

    for (let ci = 0; ci < row.cells.length; ci++) {
      const cell = row.cells[ci]!;
      const cellProps = cell.properties ? convertTableCellProperties(cell.properties) : {};
      const explicitCellProps = { ...cellProps };
      const nativeWrapPlacement = buildNativeTableWrapPlacement(table.properties?.positioning);
      const conditionalVariants = tblStyleVariants
        ? resolveConditionalStyleOverlays(tblStyleVariants, tblLook, ri, ci, totalRows, totalCols)
        : [];

      // Apply conditional formatting from table style
      for (const variant of conditionalVariants) {
        applyConditionalFormatting(cellProps, explicitCellProps, variant, ri, ci, totalRows, totalCols);
      }

      const tableRowData = {
        tblPr: tblProps,
        trPr: rowProps,
        tcPr: cellProps,
        ...nativeWrapPlacement,
      };

      const papxBefore = ctx.builder.papxRunCount;
      const chpxBefore = ctx.builder.chpxRunCount;
      processBlocks(cell.blocks, ctx);
      const papxAfter = ctx.builder.papxRunCount;
      const chpxAfter = ctx.builder.chpxRunCount;

      const papxOverlays = [
        tableStylePapxOverlay,
        ...conditionalVariants.map((variant) => variantPapxOverlays.get(variant.type)),
      ].filter((overlay): overlay is Partial<WpsPapxPropBag> => !!overlay);
      const chpxOverlays = [
        tableStyleChpxOverlay,
        ...conditionalVariants.map((variant) => variantChpxOverlays.get(variant.type)),
      ].filter((overlay): overlay is Partial<WpsChpxPropBag> => !!overlay);

      for (let pi = papxBefore; pi < papxAfter; pi++) {
        const run = ctx.builder.getPapxRun(pi);
        if (!run) continue;
        const protectedKeys = new Set(Object.keys(run.prop));
        for (const overlay of papxOverlays) {
          run.prop = applyStyleOverlay(run.prop, overlay, protectedKeys);
        }
      }

      for (let ciRun = chpxBefore; ciRun < chpxAfter; ciRun++) {
        const run = ctx.builder.getChpxRun(ciRun);
        if (!run) continue;
        const protectedKeys = new Set(Object.keys(run.prop));
        for (const overlay of chpxOverlays) {
          run.prop = applyStyleOverlay(run.prop, overlay, protectedKeys);
        }
      }

      // Patch ALL papx runs with tableRow so getTableRowAt() detects the table
      // from any paragraph position. Mark only the LAST papx with isCellEnd
      // so scanTable() can distinguish cell/row boundaries from intra-cell \r.
      for (let pi = papxBefore; pi < papxAfter; pi++) {
        const isLast = pi === papxAfter - 1;
        const existingTableRow = ctx.builder.getPapxRun(pi)?.prop.tableRow as {
          tblPr?: import("./table-mapper").WpsTableProperties;
          trPr?: import("./table-mapper").WpsTableRowProperties;
          tcPr?: import("./table-mapper").WpsTableCellProperties;
          wrapInfo?: import("./table-mapper").WpsTableWrapInfo;
          tableXPos?: number;
          tableYPos?: number;
          leftFromText?: number;
          rightFromText?: number;
          topFromText?: number;
          bottomFromText?: number;
          overLap?: boolean;
          isCellEnd?: boolean;
        } | undefined;
        const positionedTableRow = (
          existingTableRow?.tblPr?.positioning
          && !isSameWpsTableIdentity(existingTableRow.tblPr, tableRowData.tblPr)
        )
          ? {
              wrapInfo: existingTableRow.wrapInfo ? { ...existingTableRow.wrapInfo } : undefined,
              tableXPos: existingTableRow.tableXPos,
              tableYPos: existingTableRow.tableYPos,
              leftFromText: existingTableRow.leftFromText,
              rightFromText: existingTableRow.rightFromText,
              topFromText: existingTableRow.topFromText,
              bottomFromText: existingTableRow.bottomFromText,
              overLap: existingTableRow.overLap,
              tblPr: existingTableRow.tblPr ? { ...existingTableRow.tblPr } : undefined,
              trPr: existingTableRow.trPr ? { ...existingTableRow.trPr } : undefined,
              tcPr: existingTableRow.tcPr ? { ...existingTableRow.tcPr } : undefined,
              isCellEnd: existingTableRow.isCellEnd,
            }
          : undefined;
        ctx.builder.patchPapxRun(pi, {
          positionedTableRow,
          tableRow: { ...tableRowData, isCellEnd: isLast },
        });
      }

      // Non-last cells in a row: replace final \r with \x07 (cell-end mark)
      // Last cell in the row keeps \r (row-end mark)
      if (ci < lastCellIndex) {
        ctx.builder.replacePreviousParaMarkWithCellMark();
      }
    }

    if (emitInlineRowSeparators) {
      // WPS inserts hidden row separators for certain merged inline form
      // tables with a narrow separator grid column and alternating 2/4-cell
      // row bands. Keep the detection structural so it follows layout shape
      // rather than a single sample's exact widths/text.
      ctx.builder.appendHiddenMarker("\b");
    }
  }

  // WPS extends floating-table ranges with hidden trailing slots after the
  // table body. Keeping them outside the cells avoids perturbing paragraph
  // layout while still shifting downstream ranges.
  if (isPositionedTable) {
    for (let ri = 0; ri < table.rows.length; ri++) {
      ctx.builder.appendHiddenMarker("\b");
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
    bodyRanges.push({ pos: start, len: end - start, noteId: note.id });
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
  styleIdMap: StyleIdMap,
): AssembledTextStream {
  const builder = new TextStreamBuilder();
  const ranges = createCollectedRanges();
  const bookmarkNames = new Map<string, string>();
  const nextShapeId = { value: 0 };
  const nextTextboxRefId = { value: 0 };
  const nextTableId = { value: 0 };
  const pendingTextboxes: PendingTextbox[] = [];
  const ctx: ProcessContext = {
    builder, fontLookup, styleIdMap, ranges, bookmarkNames, nextShapeId,
    nextTextboxRefId, nextTableId, pendingTextboxes, currentRegion: "main",
    styles: doc.styles, theme: doc.theme,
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
    // WPS keeps two empty paragraph separators ahead of the header/footer
    // region when no footnotes are present. This shifts downstream subdoc
    // ranges, especially header/footer and textbox bodies.
    builder.appendParaMark(undefined, {});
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
    if (doc.headers.length > 0 && doc.footers.length === 0) {
      builder.appendParaMark(undefined, {});
    }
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
