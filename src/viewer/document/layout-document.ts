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
  }

  /** Get section geometry for the given section index. */
  getSectionGeometry(sectionIndex: number): SectionGeometry {
    const sec = this.sections[sectionIndex] ?? this.sections[0]!;
    const page = sec.props.page;
    return {
      pageWidth: page.width,
      pageHeight: page.height,
      marginLeft: page.margin.left,
      marginRight: page.margin.right,
      marginTop: page.margin.top,
      marginBottom: page.margin.bottom,
      headerDistance: page.header2Top ?? 720,
      footerDistance: page.footer2Bottom ?? 720,
      contentWidth: page.width - page.margin.left - page.margin.right,
      contentHeight: page.height - page.margin.top - page.margin.bottom,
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

  /** Get font name by index in the font table. */
  getFontName(index: number | undefined): string | undefined {
    if (index === undefined || index < 0) return undefined;
    return this.fontTable.fonts[index]?.name;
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
}

export function createLayoutDocument(output: WpsDocumentOutput): LayoutDocument {
  return new LayoutDocument(output);
}
