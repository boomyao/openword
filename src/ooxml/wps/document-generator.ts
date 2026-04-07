/**
 * Generates WPS document output from a parsed OOXML DocumentIR.
 *
 * Orchestrates: font table, styles, numbering, text stream assembly
 * (with range tracking), sections, settings, theme → WpsDocumentOutput.
 */

import type { DocumentIR, HeaderFooterReferenceIR, NumberingDefinitionIR, StyleDefinitionIR, ThemeDefinitionIR } from "../ir/document";
import { FontTableBuilder } from "./font-table-builder";
import { assembleTextStream } from "./text-stream-assembler";
import type {
  WpsAnchorRange,
  WpsAutoNumEntry,
  WpsChpxPropBag,
  WpsDocumentData,
  WpsDocumentOutput,
  WpsHdrFtrRange,
  WpsHeaderFootersDef,
  WpsNumLevel,
  WpsPapxPropBag,
  WpsRangeClasses,
  WpsSectionProps,
  WpsSectionRange,
  WpsSettings,
  WpsStyleDef,
  WpsStyleProps,
  WpsTheme,
  WpsThemeColorScheme,
  WpsThemeFontScheme,
} from "./types";

// ---------------------------------------------------------------------------
// Style conversion
// ---------------------------------------------------------------------------

const STYLE_FAMILY_MAP: Record<string, number> = {
  paragraph: 1,
  character: 2,
  table: 3,
  numbering: 4,
};

function convertStyle(style: StyleDefinitionIR, fontBuilder: FontTableBuilder): WpsStyleDef {
  const props: WpsStyleProps = {};

  if (style.resolvedParagraphProperties || style.paragraphProperties) {
    const raw = style.resolvedParagraphProperties ?? style.paragraphProperties ?? {};
    props.papx = convertStylePapx(raw);
  }
  if (style.resolvedRunProperties || style.runProperties) {
    const raw = style.resolvedRunProperties ?? style.runProperties ?? {};
    props.chpx = convertStyleChpx(raw, fontBuilder);
  }

  // WPS SDK's getNormalStyle() calls findStyle(0) — the default paragraph
  // style must have id=0.  Other styles keep their parsed numeric IDs.
  const family = style.type ? (STYLE_FAMILY_MAP[style.type] ?? 1) : 1;
  const isNormalDefault = style.isDefault && family === 1;
  const numericId = isNormalDefault ? 0 : (parseInt(style.id, 10) || 0);

  return {
    id: numericId,
    family,
    name: style.name ?? style.id,
    flags: style.isDefault ? 260 : 0,
    priority: 0,
    apply: true,
    hide: false,
    visible: !style.isDefault,
    nextStyle: style.next ? { id: parseInt(style.next, 10) || 0, name: style.next } : undefined,
    props,
  };
}

function convertStylePapx(raw: Record<string, string>): Partial<WpsPapxPropBag> {
  const papx: Partial<WpsPapxPropBag> = {};

  if (raw["jc"]) {
    const map: Record<string, number> = { left: 0, start: 0, center: 1, right: 2, end: 2, both: 3, distribute: 4 };
    if (map[raw["jc"]] !== undefined) papx.alignMode = map[raw["jc"]];
  }
  if (raw["keepNext"]) papx.keepNext = raw["keepNext"] === "1" || raw["keepNext"] === "true";
  if (raw["keepLines"]) papx.keepLines = raw["keepLines"] === "1" || raw["keepLines"] === "true";
  if (raw["widowControl"]) papx.windowControl = raw["widowControl"] === "1" || raw["widowControl"] === "true";
  if (raw["snapToGrid"]) papx.snapToGrid = raw["snapToGrid"] === "1" || raw["snapToGrid"] === "true";
  if (raw["pageBreakBefore"]) papx.pageBreakBefore = raw["pageBreakBefore"] === "1" || raw["pageBreakBefore"] === "true";
  if (raw["contextualSpacing"]) papx.contextualSpacing = raw["contextualSpacing"] === "1" || raw["contextualSpacing"] === "true";
  if (raw["autoSpaceDN"]) papx.autoSpaceDn = raw["autoSpaceDN"] === "1" || raw["autoSpaceDN"] === "true";
  if (raw["autoSpaceDE"]) papx.autoSpaceDE = raw["autoSpaceDE"] === "1" || raw["autoSpaceDE"] === "true";
  if (raw["overflowPunct"]) papx.overflowPunct = raw["overflowPunct"] === "1" || raw["overflowPunct"] === "true";
  if (raw["kinsoku"]) papx.kinsoku = raw["kinsoku"] === "1" || raw["kinsoku"] === "true";
  if (raw["wordWrap"]) papx.wordWrap = raw["wordWrap"] === "1" || raw["wordWrap"] === "true";
  if (raw["adjustRightInd"]) papx.adjustRightIndent = raw["adjustRightInd"] === "1" || raw["adjustRightInd"] === "true";
  if (raw["bidi"]) papx.bidi = raw["bidi"] === "1" || raw["bidi"] === "true";

  if (raw["spacing.before"]) papx.paraMarginBefore = parseInt(raw["spacing.before"], 10);
  if (raw["spacing.after"]) papx.paraMarginAfter = parseInt(raw["spacing.after"], 10);
  if (raw["spacing.beforeAutospacing"]) papx.paraMarginBeforeAuto = raw["spacing.beforeAutospacing"] === "1";
  if (raw["spacing.afterAutospacing"]) papx.paraMarginAfterAuto = raw["spacing.afterAutospacing"] === "1";
  if (raw["spacing.line"]) {
    const value = parseInt(raw["spacing.line"], 10);
    const rule = raw["spacing.lineRule"] ?? "auto";
    papx.lineSpacing = { rule: rule as "exact" | "auto" | "atLeast", value };
  }

  if (raw["outlineLvl"]) papx.outLineLevel = parseInt(raw["outlineLvl"], 10);

  if (raw["ind.left"]) papx.leftIndentAbs = parseInt(raw["ind.left"], 10);
  if (raw["ind.right"]) papx.rightIndentAbs = parseInt(raw["ind.right"], 10);
  if (raw["ind.firstLine"]) papx.firstLineIndentAbs = parseInt(raw["ind.firstLine"], 10);
  if (raw["ind.hanging"]) papx.firstLineIndentAbs = -parseInt(raw["ind.hanging"], 10);
  if (raw["ind.leftChars"]) papx.leftIndentChars = parseInt(raw["ind.leftChars"], 10);
  if (raw["ind.rightChars"]) papx.rightIndentChars = parseInt(raw["ind.rightChars"], 10);
  if (raw["ind.firstLineChars"]) papx.firstLineIndentChars = parseInt(raw["ind.firstLineChars"], 10);

  return papx;
}

function convertStyleChpx(raw: Record<string, string>, fontBuilder: FontTableBuilder): Partial<WpsChpxPropBag> {
  const chpx: Partial<WpsChpxPropBag> = {};

  if (raw["b"]) chpx.bold = raw["b"] === "1" || raw["b"] === "true" ? 1 : 0;
  if (raw["bCs"]) chpx.boldCs = raw["bCs"] === "1" || raw["bCs"] === "true" ? 1 : 0;
  if (raw["i"]) chpx.italic = raw["i"] === "1" || raw["i"] === "true" ? 1 : 0;
  if (raw["iCs"]) chpx.italicCs = raw["iCs"] === "1" || raw["iCs"] === "true" ? 1 : 0;
  if (raw["sz"]) chpx.fontSizeNormal = parseInt(raw["sz"], 10);
  if (raw["szCs"]) chpx.fontSizeCs = parseInt(raw["szCs"], 10);
  if (raw["kern"]) chpx.kerning = parseInt(raw["kern"], 10);
  if (raw["spacing"]) chpx.spacing = parseInt(raw["spacing"], 10);

  if (raw["rFonts.ascii"]) chpx.fontNameAscii = fontBuilder.getIndex(raw["rFonts.ascii"]);
  if (raw["rFonts.eastAsia"]) chpx.fontNameAsiaEast = fontBuilder.getIndex(raw["rFonts.eastAsia"]);
  if (raw["rFonts.hAnsi"]) chpx.fontNameFtcbi = fontBuilder.getIndex(raw["rFonts.hAnsi"]);
  if (raw["rFonts.cs"]) chpx.fontNameComplex = fontBuilder.getIndex(raw["rFonts.cs"]);
  if (raw["rFonts.hint"]) chpx.shareHint = raw["rFonts.hint"] === "eastAsia" ? 1 : 0;

  if (raw["color"] && raw["color"] !== "auto") {
    chpx.fontColor = raw["color"].startsWith("#") ? raw["color"] : `#${raw["color"]}`;
  }

  if (raw["u"] && raw["u"] !== "none") chpx.underline = 1;
  if (raw["strike"]) chpx.strike = raw["strike"] === "1" || raw["strike"] === "true" ? 1 : 0;
  if (raw["dstrike"]) chpx.doubleStrike = raw["dstrike"] === "1" || raw["dstrike"] === "true" ? 1 : 0;
  if (raw["caps"]) chpx.caps = raw["caps"] === "1" || raw["caps"] === "true" ? 1 : 0;
  if (raw["smallCaps"]) chpx.smallCaps = raw["smallCaps"] === "1" || raw["smallCaps"] === "true" ? 1 : 0;
  if (raw["vanish"]) chpx.vanish = raw["vanish"] === "1" || raw["vanish"] === "true" ? 1 : 0;

  if (raw["lang.val"]) chpx.language = raw["lang.val"];
  if (raw["lang.eastAsia"]) chpx.eastAsiaLanguage = raw["lang.eastAsia"];
  if (raw["lang.bidi"]) chpx.complexLanguage = raw["lang.bidi"];

  return chpx;
}

// ---------------------------------------------------------------------------
// Numbering conversion
// ---------------------------------------------------------------------------

function convertNumbering(numDef: NumberingDefinitionIR, fontBuilder: FontTableBuilder): WpsAutoNumEntry {
  const levels: WpsNumLevel[] = numDef.levels.map((level) => {
    const wpLevel: WpsNumLevel = {
      xst: level.text ?? "",
      startAt: level.start ?? 1,
      nfc: convertNumberFormatCode(level.format),
      jc: 0,
      charFollow: level.suffix === "space" ? 1 : level.suffix === "nothing" ? 2 : 0,
      linkStyle: level.pStyle,
    };
    if (level.paragraphProperties) wpLevel.papx = convertStylePapx(level.paragraphProperties);
    if (level.runProperties) wpLevel.chpx = convertStyleChpx(level.runProperties, fontBuilder);
    return wpLevel;
  });

  return {
    autoNum: {
      listId: parseInt(numDef.numId, 10) || 0,
      levelCount: levels.length,
      levelFrom: 0,
      levels,
    },
    name: "",
    listGalleryType: 1,
    listGalleryIndex: -1,
  };
}

function convertNumberFormatCode(format: string | undefined): number {
  const map: Record<string, number> = {
    decimal: 0, upperRoman: 1, lowerRoman: 2, upperLetter: 3, lowerLetter: 4,
    ordinal: 5, bullet: 23, none: 255, chineseCounting: 37,
    chineseCountingThousand: 38, ideographTraditional: 30, ideographZodiac: 31,
  };
  return format ? (map[format] ?? 0) : 0;
}

// ---------------------------------------------------------------------------
// Section conversion
// ---------------------------------------------------------------------------

function convertSections(doc: DocumentIR): WpsSectionRange[] {
  return doc.sections.map((section) => {
    const sp = section.properties;
    const props: WpsSectionProps = {
      page: {
        width: sp.pageWidthTwip ?? 11906,
        height: sp.pageHeightTwip ?? 16838,
        margin: {
          left: sp.marginLeftTwip ?? 1440,
          top: sp.marginTopTwip ?? 1440,
          right: sp.marginRightTwip ?? 1440,
          bottom: sp.marginBottomTwip ?? 1440,
        },
        gutterMargin: 0,
        header2Top: sp.headerDistanceTwip ?? 720,
        footer2Bottom: sp.footerDistanceTwip ?? 720,
      },
      columns: { count: 1, equalWidth: true, space: 425 },
      headerFooters: {},
      grid: { snapMode: 1, width: 0, height: 312 },
      footnote: {},
      endnote: {},
      pageNumber: { numberFormat: 0, start: 0, appendPrevSec: true, withSecIndex: false },
      genko: {},
      pageBorder: {},
    };

    return { pos: 0, len: 1, props };
  });
}

// ---------------------------------------------------------------------------
// Settings / Theme
// ---------------------------------------------------------------------------

function convertSettings(doc: DocumentIR): WpsSettings {
  const settings: WpsSettings = {
    defaultTabWidth: 420,
    compatibilityMode: 14,
    gutterPos: 0,
    justificationMode: 1,
    kerningPuncType: 1,
    farEastLineBreakLevel: 0,
  };
  if (doc.settings?.defaultTabStopTwip) settings.defaultTabWidth = doc.settings.defaultTabStopTwip;
  if (doc.settings?.evenAndOddHeaders !== undefined) {
    // pass through for section header binding
  }
  return settings;
}

function convertTheme(theme: ThemeDefinitionIR | null): WpsTheme {
  return {
    name: theme?.name ?? "Office",
    baseStyle: {
      colorScheme: convertColorScheme(theme),
      fontScheme: convertFontScheme(theme),
    },
  };
}

function convertColorScheme(theme: ThemeDefinitionIR | null): WpsThemeColorScheme {
  const defaultColors = [
    "#ff000000", "#ffffffff", "#ff44546a", "#ff4472c4",
    "#ffed7d31", "#ffa5a5a5", "#ffffc000", "#ff5b9bd5",
    "#ff70ad47", "#ff264478", "#ff636363", "#ff323232",
  ];
  if (theme?.colorScheme) {
    const colors = Object.values(theme.colorScheme).map((hex) => ({
      toRGB: hex.startsWith("#") ? `#ff${hex.slice(1)}` : `#ff${hex}`,
      type: 0, isAutoColor: false,
    }));
    return { name: theme.name ?? "Office", colors };
  }
  return { name: "Office", colors: defaultColors.map((c) => ({ toRGB: c, type: 0, isAutoColor: false })) };
}

function convertFontScheme(theme: ThemeDefinitionIR | null): WpsThemeFontScheme {
  return {
    name: theme?.name ?? "Office",
    majorFont: {
      latinFont: { name: theme?.majorLatinFont ?? "Calibri Light" },
      eastAsianFont: { name: theme?.majorEaFont ?? "" },
      complexScriptFont: { name: theme?.majorCsFont ?? "" },
    },
    minorFont: {
      latinFont: { name: theme?.minorLatinFont ?? "Calibri" },
      eastAsianFont: { name: theme?.minorEaFont ?? "" },
      complexScriptFont: { name: theme?.minorCsFont ?? "" },
    },
  };
}

// ---------------------------------------------------------------------------
// Header/footer reference wiring
// ---------------------------------------------------------------------------

function wireHeaderFooterRefs(
  headerRefs: HeaderFooterReferenceIR[],
  footerRefs: HeaderFooterReferenceIR[],
  partIndex: Map<string, number>,
  hfRanges: WpsHdrFtrRange[],
): WpsHeaderFootersDef {
  const def: WpsHeaderFootersDef = {};

  for (const ref of headerRefs) {
    if (!ref.target) continue;
    const idx = partIndex.get(ref.target);
    if (idx === undefined || idx >= hfRanges.length) continue;
    const range = hfRanges[idx]!;
    const hfRef = { pos: range.pos, len: range.len };
    switch (ref.hfType) {
      case "first": def.firstHeader = hfRef; break;
      case "even": def.evenHeader = hfRef; break;
      default: def.oddHeader = hfRef; break;
    }
  }

  for (const ref of footerRefs) {
    if (!ref.target) continue;
    const idx = partIndex.get(ref.target);
    if (idx === undefined || idx >= hfRanges.length) continue;
    const range = hfRanges[idx]!;
    const hfRef = { pos: range.pos, len: range.len };
    switch (ref.hfType) {
      case "first": def.firstFooter = hfRef; break;
      case "even": def.evenFooter = hfRef; break;
      default: def.oddFooter = hfRef; break;
    }
  }

  return def;
}

// ---------------------------------------------------------------------------
// Main generator
// ---------------------------------------------------------------------------

export function generateWpsDocument(doc: DocumentIR): WpsDocumentOutput {
  const fontBuilder = new FontTableBuilder();

  // Convert styles and numbering (registers fonts)
  const styles = doc.styles.map((s) => convertStyle(s, fontBuilder));
  const autoNums = doc.numbering.map((n) => convertNumbering(n, fontBuilder));

  // Assemble text stream with full range tracking
  const { textContent, subdocMap, ranges } = assembleTextStream(doc, fontBuilder);

  // Build mapping from header/footer part names to their index in ranges.headersFooters
  // The assembler processes headers first (indices 0..N-1) then footers (N..N+M-1)
  const hfPartIndex = new Map<string, number>();
  for (let i = 0; i < doc.headers.length; i++) {
    hfPartIndex.set(doc.headers[i]!.partName, i);
  }
  for (let i = 0; i < doc.footers.length; i++) {
    hfPartIndex.set(doc.footers[i]!.partName, doc.headers.length + i);
  }

  // Convert and resolve sections
  const sections = convertSections(doc);
  let sectionPos = 0;
  for (let i = 0; i < doc.sections.length && i < sections.length; i++) {
    const docSection = doc.sections[i]!;
    const wpsSection = sections[i]!;
    let sectionLen = 0;
    for (const block of docSection.blocks) {
      sectionLen += countBlockTextLength(block);
    }
    wpsSection.pos = sectionPos + sectionLen - 1;
    wpsSection.len = 1;

    // Wire header/footer references to section
    const hfDef = wireHeaderFooterRefs(
      docSection.properties.headerReferences,
      docSection.properties.footerReferences,
      hfPartIndex,
      ranges.headersFooters,
    );
    wpsSection.props.headerFooters = hfDef;

    sectionPos += sectionLen;
  }

  // Cap inline image dimensions to fit within section content width.
  // The WPS layout engine loops infinitely if an inline image is wider
  // than the page content area (the line range wraps to 0).
  capInlineImageDimensions(sections, ranges.inlineAnchors);

  // Populate comment metadata (author/date/initials) from CommentIR
  for (let ci = 0; ci < ranges.comments.length && ci < doc.comments.length; ci++) {
    const cir = doc.comments[ci]!;
    const commentRange = ranges.comments[ci]!;
    commentRange.author = cir.author;
    commentRange.date = cir.date;
    commentRange.initials = cir.initials;
  }

  const rangeClasses: WpsRangeClasses = {
    subdocument: subdocMap,
    section: sections,
    bookmark: ranges.bookmarks,
    comment: ranges.comments,
    commentBody: ranges.commentBodies,
    anchor: ranges.anchors,
    inlineAnchor: ranges.inlineAnchors,
    footnote: ranges.footnotes,
    footnoteBody: ranges.footnoteBodies,
    endnote: ranges.endnotes,
    endnoteBody: ranges.endnoteBodies,
    field: ranges.fields,
    textboxBody: ranges.textboxBodies,
    headersFooters: ranges.headersFooters,
    contentControl: [],
    math: [],
  };

  const documentData: WpsDocumentData = {
    readonly: false,
    protType: -1,
    fontTable: fontBuilder.build(),
    styleSheet: styles,
    autoNumbers: { autoNums, autoNumOverrides: [] },
    themeFontLanguage: { ascii: "en-US", eastAsia: "zh-CN", bidi: "" },
    themeAgent: {
      phColor: { toRGB: "#ffffffff", type: 0, isAutoColor: false, sRgb: 16777215 },
      schemeColorMapping: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 1, 0, 3, 2, 16],
    },
    theme: convertTheme(doc.theme),
    docsettings: convertSettings(doc),
    textStream: {
      textLength: textContent.text.length,
      trackingChanges: doc.settings?.trackRevisions ? { trackRevisions: true } : undefined,
    },
    rangeClasses,
  };

  return { document: documentData, textContent };
}

// ---------------------------------------------------------------------------
// Inline image dimension capping
// ---------------------------------------------------------------------------

const EMU_PER_TWIP = 635; // 914400 / 1440

/**
 * Cap inline image extents so they fit within their section's content width.
 * Images wider than the content area cause the WPS layout engine to produce
 * an invalid line range (end wraps to 0), triggering an infinite layout loop.
 */
function capInlineImageDimensions(
  sections: WpsSectionRange[],
  inlineAnchors: WpsAnchorRange[],
): void {
  if (inlineAnchors.length === 0 || sections.length === 0) return;

  // Build section break positions for lookup: section i covers [prevBreak+1 .. sections[i].pos]
  // Section 0 covers [0 .. sections[0].pos]
  for (const anchor of inlineAnchors) {
    const t2d = anchor.shapeData?.transform2D;
    if (!t2d || !t2d.extentCx) continue;

    // Find which section this anchor belongs to
    let sec = sections[0]!;
    for (let i = 1; i < sections.length; i++) {
      if (anchor.pos > sections[i - 1]!.pos) {
        sec = sections[i]!;
      }
    }

    const page = sec.props.page;
    const contentWidthTwip = page.width - page.margin.left - page.margin.right;
    const contentWidthEmu = contentWidthTwip * EMU_PER_TWIP;

    if (t2d.extentCx > contentWidthEmu) {
      const scale = contentWidthEmu / t2d.extentCx;
      t2d.extentCx = Math.round(contentWidthEmu);
      t2d.extentCy = Math.round((t2d.extentCy ?? 0) * scale);
    }
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function countBlockTextLength(block: import("../ir/document").BlockIR): number {
  switch (block.kind) {
    case "paragraph": {
      let len = 0;
      for (const run of block.runs) {
        len += run.text.length;
        if (run.fieldCharType) len += 1;
        if (run.drawing) len += 1;
      }
      return len + 1; // +1 for \r
    }
    case "table": {
      let len = 0;
      for (const row of block.rows) {
        for (const cell of row.cells) {
          for (const b of cell.blocks) len += countBlockTextLength(b);
        }
      }
      return len;
    }
    case "sdt": {
      let len = 0;
      for (const b of block.blocks) len += countBlockTextLength(b);
      return len;
    }
    case "unsupported":
      return 0;
  }
}
