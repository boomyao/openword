/**
 * Adapter from WpsDocumentOutput → LayoutDocument.
 *
 * Provides a clean read-only interface for the layout engine to query
 * text, character/paragraph properties, sections, and fonts.
 */

import type {
  WpsChpxPropBag,
  WpsDocumentOutput,
  WpsFontTable,
  WpsPapxPropBag,
  WpsPropertyRun,
  WpsSectionRange,
  WpsStyleDef,
  WpsAutoNumEntry,
  WpsHeaderFootersDef,
  WpsSettings,
  WpsTheme,
  WpsThemeFontLanguage,
  WpsRangeClasses,
  WpsAnchorRange,
  WpsFieldRange,
  WpsNumLevel,
  WpsSubdocRange,
  WpsSubdocMap,
} from "../../ooxml/wps/types";
import type { SectionGeometry } from "../types";

// ---------------------------------------------------------------------------
// LayoutDocument
// ---------------------------------------------------------------------------

export class LayoutDocument {
  readonly text: string;
  readonly chpxRuns: WpsPropertyRun<WpsChpxPropBag>[];
  readonly papxRuns: WpsPropertyRun<WpsPapxPropBag>[];
  readonly sections: WpsSectionRange[];
  readonly fontTable: WpsFontTable;
  readonly styles: WpsStyleDef[];
  readonly numbering: WpsAutoNumEntry[];
  readonly settings: WpsSettings;
  readonly theme: WpsTheme;
  readonly themeFontLang: WpsThemeFontLanguage;
  readonly rangeClasses: WpsRangeClasses;
  readonly subdocMap: WpsSubdocMap;
  readonly backgroundColor?: string;
  readonly docDefaultChpx: Partial<WpsChpxPropBag>;
  private syntheticPureTextTableRowEnds?: number[];

  constructor(output: WpsDocumentOutput) {
    this.text = output.textContent.text;
    this.chpxRuns = output.textContent.chpxRuns;
    this.papxRuns = output.textContent.papxRuns;
    this.sections = output.document.rangeClasses.section;
    this.fontTable = output.document.fontTable;
    this.styles = output.document.styleSheet;
    this.numbering = output.document.autoNumbers.autoNums;
    this.settings = output.document.docsettings;
    this.theme = output.document.theme;
    this.themeFontLang = output.document.themeFontLanguage;
    this.rangeClasses = output.document.rangeClasses;
    this.subdocMap = output.document.rangeClasses.subdocument;
    this.backgroundColor = output.document.backgroundColor;
    this.docDefaultChpx = output.document.docDefaultChpx ?? {};
  }

  /** Get section geometry for the given section index. */
  getSectionGeometry(sectionIndex: number, pageNumber?: number): SectionGeometry {
    const sec = this.sections[sectionIndex] ?? this.sections[0]!;
    const page = sec.props.page;
    // Gutter margin: added to left margin (or top if gutterPos=1)
    const gutterTw = page.gutterMargin ?? 0;
    const gutterAtTop = (this.settings.gutterPos ?? 0) === 1;
    const mirrorMargins = !!this.settings.mirrorMargins && !gutterAtTop;
    const insideMargin = page.margin.left + gutterTw;
    const outsideMargin = page.margin.right;
    const isEvenPage = !!pageNumber && pageNumber % 2 === 0;
    const effectiveMarginLeft = mirrorMargins
      ? (isEvenPage ? outsideMargin : insideMargin)
      : page.margin.left + (gutterAtTop ? 0 : gutterTw);
    const effectiveMarginRight = mirrorMargins
      ? (isEvenPage ? insideMargin : outsideMargin)
      : page.margin.right;
    const effectiveMarginTop = page.margin.top + (gutterAtTop ? gutterTw : 0);

    return {
      pageWidth: page.width,
      pageHeight: page.height,
      marginLeft: effectiveMarginLeft,
      marginRight: effectiveMarginRight,
      marginTop: effectiveMarginTop,
      marginBottom: page.margin.bottom,
      headerDistance: page.header2Top ?? 720,
      footerDistance: page.footer2Bottom ?? 720,
      contentWidth: page.width - effectiveMarginLeft - effectiveMarginRight,
      contentHeight: page.height - effectiveMarginTop - page.margin.bottom,
      gridHeightTw: sec.props.grid?.height ?? 0,
      gridSnapMode: sec.props.grid?.snapMode ?? 0,
      gridCharWidthTw: sec.props.grid?.width ?? 0,
      lineNumbering: sec.props.lineNumbering ? {
        step: sec.props.lineNumbering.step,
        start: sec.props.lineNumbering.start,
        restart: sec.props.lineNumbering.restart,
        blankNoLineNumber: sec.props.lineNumbering.blankNoLineNumber,
        distanceTw: sec.props.lineNumbering.distanceTw,
      } : undefined,
      pageNumberStart: sec.props.pageNumber?.start,
      columnCount: sec.props.columns?.count ?? 1,
      columnSpaceTw: sec.props.columns?.space ?? 425,
      columnSeparator: sec.props.columns?.hasCompartLine ?? false,
      columnItemsTw: sec.props.columns?.items?.map((item) => ({
        widthTw: item.width ?? 0,
        spaceTw: item.space ?? 0,
      })),
      breakType: sec.props.breakType ?? 0,
    };
  }

  /** Get the section index for a given text position. */
  getSectionIndex(pos: number): number {
    for (let i = 0; i < this.sections.length; i++) {
      if (pos <= this.sections[i]!.pos) return i;
    }
    return Math.max(0, this.sections.length - 1);
  }

  /** Get header/footer definitions for a section. */
  getHeaderFooters(sectionIndex: number): WpsHeaderFootersDef {
    return this.sections[sectionIndex]?.props.headerFooters ?? {};
  }

  /** Get character properties at a document position. */
  getChpxAt(pos: number): WpsChpxPropBag {
    // Binary search for the run containing pos
    let lo = 0, hi = this.chpxRuns.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const run = this.chpxRuns[mid]!;
      if (pos < run.pos) {
        hi = mid - 1;
      } else if (pos >= run.pos + run.len) {
        lo = mid + 1;
      } else {
        return run.prop;
      }
    }
    return {};
  }

  /**
   * Get the index of the chpx run containing `pos`, or -1 if none.
   * Used for glyph-group splitting: WPS glyphGroupInfos never span chpx runs,
   * so two glyphs with different chpx-run indices must land in different groups.
   */
  getChpxRunIndexAt(pos: number): number {
    let lo = 0, hi = this.chpxRuns.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const run = this.chpxRuns[mid]!;
      if (pos < run.pos) {
        hi = mid - 1;
      } else if (pos >= run.pos + run.len) {
        lo = mid + 1;
      } else {
        return mid;
      }
    }
    return -1;
  }

  /** Get paragraph properties at a document position. */
  getPapxAt(pos: number): WpsPapxPropBag {
    let lo = 0, hi = this.papxRuns.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const run = this.papxRuns[mid]!;
      if (pos < run.pos) {
        hi = mid - 1;
      } else if (pos >= run.pos + run.len) {
        lo = mid + 1;
      } else {
        return run.prop;
      }
    }
    return {};
  }

  /**
   * Map a raw flattened-text position into WPS pure-text coordinates.
   *
   * WPS normalizes ordinary inline-table rows so each row contributes one extra
   * hidden slot after the row-end mark. We do not materialize those slots in
   * `textContent.text`, so exported geometry positions must be shifted here.
   *
   * Positioned tables and tables that already carry explicit hidden separators
   * in the raw stream are excluded to avoid double-counting.
   */
  mapTextPositionToPureText(pos: number): number {
    if (pos <= 0) {
      return pos;
    }

    const rowEnds = this.getSyntheticPureTextTableRowEnds();
    let lo = 0;
    let hi = rowEnds.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if ((rowEnds[mid] ?? Number.POSITIVE_INFINITY) < pos) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    return pos + lo;
  }

  private getSyntheticPureTextTableRowEnds(): number[] {
    if (this.syntheticPureTextTableRowEnds) {
      return this.syntheticPureTextTableRowEnds;
    }

    const rowEnds: number[] = [];
    for (let pos = 0; pos < this.text.length; pos += 1) {
      if (!this.shouldSynthesizeTableRowSeparatorAfter(pos)) {
        continue;
      }
      rowEnds.push(pos);
    }

    this.syntheticPureTextTableRowEnds = rowEnds;
    return rowEnds;
  }

  private shouldSynthesizeTableRowSeparatorAfter(pos: number): boolean {
    if (this.text[pos] !== "\r") {
      return false;
    }

    const tableRow = this.getPapxAt(pos).tableRow as {
      tblPr?: { positioning?: unknown };
      isCellEnd?: boolean;
    } | undefined;
    if (!tableRow?.isCellEnd) {
      return false;
    }
    if (tableRow.tblPr?.positioning) {
      return false;
    }
    if (this.isHiddenTrailingTableRangeMarker(pos + 1)) {
      return false;
    }
    return true;
  }

  private isHiddenTrailingTableRangeMarker(pos: number): boolean {
    if (pos < 0 || pos >= this.text.length || this.text[pos] !== "\b") {
      return false;
    }
    if (this.getFloatingAnchorAt(pos)) {
      return false;
    }
    const vanish = this.getChpxAt(pos).vanish;
    return vanish === true || vanish === 1;
  }

  /** Get font name by index in the font table. */
  getFontName(index: number | undefined): string | undefined {
    if (index === undefined || index < 0) return undefined;
    return this.fontTable.fonts[index]?.name;
  }

  getFontAltName(name: string | undefined): string | undefined {
    if (!name) return undefined;
    return this.fontTable.fonts.find((font) => font.name === name)?.altName;
  }

  /** Get font metrics from the font table (WPS WpsFontMeasure data). */
  getFontMetricsByName(fontName: string): { ascent: number; descent: number; emsize: number } | undefined {
    const font = this.fontTable.fonts.find(f => f.name === fontName);
    if (!font?.measure) return undefined;
    return {
      ascent: font.measure.ascent,
      descent: font.measure.descent,
      emsize: font.measure.emsize,
    };
  }

  /** Get the main text end position (excluding subdoc boundaries). */
  getMainTextEnd(): number {
    return this.subdocMap.mainText.pos + this.subdocMap.mainText.len;
  }

  /** Get inline anchors (images) in a given range. */
  getInlineAnchorsInRange(begin: number, end: number): WpsAnchorRange[] {
    return this.rangeClasses.inlineAnchor.filter(
      (a) => a.pos >= begin && a.pos < end
    );
  }

  /** Find the style definition by object ref id. */
  getStyleById(id: number): WpsStyleDef | undefined {
    return this.styles.find((s) => s.id === id);
  }

  /** Find the default (Normal) paragraph style. */
  getNormalStyle(): WpsStyleDef | undefined {
    return this.styles.find((s) => s.id === 0 && s.family === 1);
  }

  /** Get floating anchor at a given position. */
  getFloatingAnchorAt(pos: number): WpsAnchorRange | undefined {
    return this.rangeClasses.anchor.find((a) => a.pos === pos);
  }

  getFieldRangeAt(pos: number): WpsFieldRange | undefined {
    return this.rangeClasses.field.find(
      (f) => pos >= f.pos && pos < f.pos + f.len,
    );
  }

  /** Get field info at a given position. */
  getFieldAt(pos: number): { fieldType: string; instruction?: string; separatorOffset: number; data?: unknown } | undefined {
    const field = this.getFieldRangeAt(pos);
    if (!field) return undefined;
    return {
      fieldType: field.fieldType ?? "",
      instruction: field.instruction,
      separatorOffset: field.separatorOffset ?? 0,
      data: field.data,
    };
  }

  /** Check if a position is in the result portion of a HYPERLINK field. */
  isInHyperlinkResult(pos: number): boolean {
    const field = this.rangeClasses.field.find(
      (f) => f.fieldType?.startsWith("HYPERLINK") &&
        f.separatorOffset !== undefined &&
        pos >= f.pos + f.separatorOffset &&
        pos < f.pos + f.len,
    );
    return !!field;
  }

  /** Get footnote reference ranges in a given text range. */
  getFootnotesInRange(begin: number, end: number): WpsSubdocRange[] {
    return (this.rangeClasses.footnote ?? []).filter(
      (f) => f.pos >= begin && f.pos < end
    );
  }

  /** Get footnote body range by index. */
  getFootnoteBody(index: number): WpsSubdocRange | undefined {
    return (this.rangeClasses.footnoteBody ?? [])[index];
  }

  getNumberingLevel(listId: number | undefined, listLevel: number | undefined): WpsNumLevel | undefined {
    if (listId === undefined || listId < 0) {
      return undefined;
    }
    const entry = this.numbering.find((item) => item.autoNum.listId === listId);
    if (!entry) {
      return undefined;
    }
    return entry.autoNum.levels[listLevel ?? 0];
  }
}

export function createLayoutDocument(output: WpsDocumentOutput): LayoutDocument {
  return new LayoutDocument(output);
}
