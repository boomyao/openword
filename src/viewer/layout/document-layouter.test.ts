import { expect, test } from "bun:test";

import { createDocumentIR } from "../../ooxml/import/doc-factory";
import { importDocxFromZip } from "../../ooxml/import/document-importer";
import { createNodeZipReader } from "../../ooxml/opc/node-zip-reader";
import { convertDocumentIRToWps } from "../../ooxml/wps/convert";
import { createXmldomXmlParser } from "../../ooxml/xml/xmldom-parser";
import { DocumentLayouter, type NestedPositionedHostPageEntry } from "./document-layouter";

import { createLayoutDocument } from "../document/layout-document";
import { collectRequestedFontNames } from "../font/collect-requested-font-names";
import { createNodeWpsFontMeasurer } from "../font/node-wps-font-measurer";
import { preloadWpsWebFontMetricsForRequestedNames } from "../font/wps-web-font-metrics-measurer";
import { computeRenderGlyphGeometry } from "../line-md";
import type { ResolvedPapx } from "../document/property-resolver";
import { renderPageToString } from "../render/svg-page-renderer";
import type { LayoutFloatingShape, LayoutLine, FontMeasurer, ResolvedFont } from "../types";
import { EstimationFontMeasurer } from "../measurement/canvas-measurer";
import { twipsToPixels } from "../types";

const GOV_004_SAMPLE_DOCX = "raw/docx/phase1/corpus-gov-004-medical-dual-channel-application.docx";
const GOV_005_SAMPLE_DOCX = "raw/docx/phase1/corpus-gov-005-mortgage-registration-form.docx";
const GOV_001_SAMPLE_DOCX = "raw/docx/phase1/corpus-gov-001-admin-inspection-format.docx";
const EDU_001_SAMPLE_DOCX = "raw/docx/phase1/corpus-edu-001-general-document-format.docx";
const EDU_003_SAMPLE_DOCX = "raw/docx/phase1/corpus-edu-003-sysu-document-processing-form.docx";
const EDU_004_SAMPLE_DOCX = "raw/docx/phase1/corpus-edu-004-safety-board-template.docx";
const BID_001_SAMPLE_DOCX = "raw/docx/phase1/corpus-bid-001-procurement-needs-survey-template.docx";
const BID_002_SAMPLE_DOCX = "raw/docx/phase1/corpus-bid-002-tax-bureau-canteen-procurement.docx";
const CONSULATE_002_SAMPLE_DOCX = "raw/docx/phase1/corpus-consulate-002-power-of-attorney-single.docx";
const COURT_001_SAMPLE_DOCX = "raw/docx/phase1/corpus-court-001-guarantee-insurance-complaint.docx";

function createLayouter(): DocumentLayouter {
  return Object.create(DocumentLayouter.prototype) as DocumentLayouter;
}

const BASE_PAPX: ResolvedPapx = {
  alignMode: 0,
  paraMarginBefore: 0,
  paraMarginAfter: 0,
  paraMarginBeforeAuto: false,
  paraMarginAfterAuto: false,
  lineSpacing: undefined,
  snapToGrid: true,
  leftIndent: 0,
  rightIndent: 0,
  firstLineIndent: 0,
  keepNext: false,
  keepLines: false,
  pageBreakBefore: false,
  widowControl: true,
  contextualSpacing: false,
  baseStyleId: undefined,
  borderTop: null,
  borderBottom: null,
  borderLeft: null,
  borderRight: null,
  borderBetween: null,
  shadingFillColor: undefined,
  shadingTexture: undefined,
  shadingBackColor: undefined,
  topLinePunct: false,
  dropCap: null,
  autoSpaceDE: false,
  autoSpaceDn: false,
  kinsoku: true,
  overflowPunct: true,
  wordWrap: false,
  textAlign: 0,
  paraLineUnitMarginBefore: 0,
  paraLineUnitMarginAfter: 0,
  bidi: false,
};

function makePapx(overrides: Partial<ResolvedPapx> = {}): ResolvedPapx {
  return { ...BASE_PAPX, ...overrides };
}

const TEST_FONT: ResolvedFont = {
  family: "Test",
  sizePx: 16,
  bold: false,
  italic: false,
};

function makeLine(char: string, position: number, top = 0, left = 0): LayoutLine {
  return {
    range: { begin: position, end: position + 1 },
    rect: { left, top, width: 100, height: 20 },
    baseline: 10,
    ascent: 8,
    descent: 2,
    glyphs: [
      { position, char, x: 0, width: 10, font: TEST_FONT, color: "#000" },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };
}

function createPaginationTestSectionGeometry() {
  return {
    pageWidth: 1800,
    pageHeight: 2200,
    marginLeft: 600,
    marginRight: 600,
    marginTop: 600,
    marginBottom: 700,
    contentWidth: 600,
    contentHeight: 900,
    gridHeightTw: 0,
    gridSnapMode: 0,
    gridCharWidthTw: 0,
    columnCount: 1,
    columnSpaceTw: 0,
    columnSeparator: false,
    breakType: 0,
  };
}

function makePaginationStubLine(
  begin: number,
  end: number,
  char: string,
  isParaFirst: boolean,
  isParaLast: boolean,
): LayoutLine {
  return {
    ...structuredClone(makeLine(char, begin)),
    range: { begin, end },
    rect: { left: 40, top: 0, width: 120, height: 20 },
    baseline: 14,
    ascent: 12,
    descent: 4,
    measureAscent: 12,
    measureDescent: 4,
    glyphs: [{ position: begin, char, x: 0, width: 10, font: TEST_FONT, color: "#000" }],
    isParaFirst,
    isParaLast,
  };
}

function stubPaginationLayouter(
  layouter: any,
  options: { preserveManualBreak?: boolean } = {},
): void {
  layouter.preResolveWrapFloats = () => [];
  layouter.calcWrapPlacement = (_wraps: unknown, _top: number, _bottom: number, left: number, right: number) => ({
    left,
    right,
    skipToY: 0,
  });
  layouter.computeLineVerticalBands = (_lineTopAbs: number, line: LayoutLine) => ({
    naturalHeight: line.rect.height,
    targetHeight: line.rect.height,
    baseline: line.baseline,
    textTop: 0,
    textBottom: line.rect.height,
  });
  layouter.calcSpaceBefore = () => 0;
  layouter.calcRawSpaceAfter = () => 0;
  layouter.calcSpaceAfter = () => 0;
  layouter.applyBorders = () => {};
  if (!options.preserveManualBreak) {
    layouter.shouldSkipManualBreakLine = () => false;
  }
  layouter.getNoteReserveAddition = () => ({ noteIndices: [], height: 0 });
  layouter.layoutFootnotes = () => {};
  layouter.layoutEndnotes = () => {};
  layouter.layoutHeadersFooters = () => {};
  layouter.layoutLineNumbers = () => {};
  layouter.resolveFloatingImages = () => {};
  layouter.layoutPageBorders = () => {};
  layouter.layoutColumnSeparators = () => {};
  layouter.numState = {};
}

test("applyBorders uses borderBetween on the following paragraph and suppresses duplicated bottoms", () => {
  const layouter = createLayouter() as any;
  const sharedBorder = { style: 1, width: 8, color: "#336699", space: 0 };
  const groupedPapx = makePapx({
    borderTop: sharedBorder,
    borderBottom: sharedBorder,
    borderLeft: sharedBorder,
    borderRight: sharedBorder,
    borderBetween: sharedBorder,
  });

  const firstLine = {
    ...makeLine("甲", 0),
    isParaFirst: false,
    isParaLast: true,
  };
  layouter.applyBorders(firstLine, groupedPapx, null, groupedPapx);

  expect(firstLine.borderBottom).toBeUndefined();

  const secondLine = {
    ...makeLine("乙", 1),
    isParaFirst: true,
    isParaLast: false,
  };
  layouter.applyBorders(secondLine, groupedPapx, groupedPapx, null);

  expect(secondLine.borderTop).toEqual({
    style: 1,
    widthPx: twipsToPixels(8 * 2.5),
    color: "#336699",
    spacePx: 0,
  });
});

test("applyBorders keeps a paragraph bottom border when the next paragraph is not in the same border group", () => {
  const layouter = createLayouter() as any;
  const sharedBorder = { style: 1, width: 8, color: "#336699", space: 0 };
  const papx = makePapx({
    borderBottom: sharedBorder,
    borderBetween: sharedBorder,
  });
  const unrelatedNextPapx = makePapx({
    borderBetween: { style: 1, width: 4, color: "#ff0000", space: 0 },
  });
  const line = {
    ...makeLine("丙", 2),
    isParaFirst: false,
    isParaLast: true,
  };

  layouter.applyBorders(line, papx, null, unrelatedNextPapx);

  expect(line.borderBottom).toEqual({
    style: 1,
    widthPx: twipsToPixels(8 * 2.5),
    color: "#336699",
    spacePx: 0,
  });
});

test("applyBorders skips space-only paragraph borders that only affect decorative bounds", () => {
  const layouter = createLayouter() as any;
  const line = makeLine("丁", 3);

  layouter.applyBorders(line, makePapx({
    borderTop: { style: 0, width: 0, color: "#000000", space: 1 },
    borderBottom: { style: 0, width: 0, color: "#000000", space: 1 },
  }), null, null);

  expect(line.borderTop).toBeUndefined();
  expect(line.borderBottom).toBeUndefined();
});

test("layoutSubdocFlow includes space-only paragraph borders in decorative flow height", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { text: "A" };
  layouter.lineBreaker = {
    breakLine() {
      return {
        line: {
          ...makeLine("A", 0),
          rect: { left: 0, top: 0, width: 100, height: 20 },
          ascent: 16,
          descent: 4,
        },
        nextPos: 1,
        isParaEnd: true,
        isPageBreak: false,
      };
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return makePapx({
        borderTop: { style: 0, width: 0, color: "#000000", space: 1 },
        borderBottom: { style: 0, width: 0, color: "#000000", space: 1 },
      });
    },
  };

  const flow = layouter.layoutSubdocFlow(0, 1, 100, 0, 0);

  expect(flow.lines).toHaveLength(1);
  expect(flow.lines[0]!.borderTop).toBeUndefined();
  expect(flow.lines[0]!.borderBottom).toBeUndefined();
  expect(flow.flowHeight).toBeCloseTo(23.34, 2);
});

test("layoutSubdocFlow snaps decorative textbox lines to the section grid when requested", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { text: "A", settings: {} };
  layouter.lineBreaker = {
    breakLine() {
      return {
        line: {
          ...makeLine("A", 0),
          rect: { left: 0, top: 0, width: 100, height: 64 },
          ascent: 50,
          descent: 14,
        },
        nextPos: 1,
        isParaEnd: true,
        isPageBreak: false,
      };
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return makePapx({
        lineSpacing: { rule: "auto", value: 240 },
        snapToGrid: true,
      });
    },
  };

  const flow = layouter.layoutSubdocFlow(0, 1, 100, 0, 0, undefined, 0, {
    pageWidth: 800,
    pageHeight: 1000,
    marginLeft: 50,
    marginRight: 50,
    marginTop: 60,
    marginBottom: 70,
    contentWidth: 700,
    contentHeight: 870,
    gridHeightTw: 312,
    gridSnapMode: 1,
    gridCharWidthTw: 0,
    columnCount: 1,
    columnSpaceTw: 0,
    columnSeparator: false,
    breakType: 0,
  });

  expect(flow.lines[0]!.rect.height).toBeCloseTo(83.2, 1);
  expect(flow.flowHeight).toBeCloseTo(83.2, 1);
});

test("layoutSubdocFlow prefers natural-height grid snapping for decorative auto240 lines when measured bands are too short", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { text: "A", settings: {} };
  layouter.lineBreaker = {
    breakLine() {
      return {
        line: {
          ...makeLine("A", 0),
          rect: { left: 0, top: 0, width: 100, height: 62.4 },
          ascent: 46.958912,
          descent: 17.105088,
          measureAscent: 39.566912,
          measureDescent: 9.713088,
        },
        nextPos: 1,
        isParaEnd: true,
        isPageBreak: false,
      };
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return makePapx({
        lineSpacing: { rule: "auto", value: 240 },
        snapToGrid: true,
      });
    },
  };

  const flow = layouter.layoutSubdocFlow(0, 1, 100, 0, 0, undefined, 0, {
    pageWidth: 800,
    pageHeight: 1000,
    marginLeft: 50,
    marginRight: 50,
    marginTop: 60,
    marginBottom: 70,
    contentWidth: 700,
    contentHeight: 870,
    gridHeightTw: 312,
    gridSnapMode: 2,
    gridCharWidthTw: 0,
    columnCount: 1,
    columnSpaceTw: 0,
    columnSeparator: false,
    breakType: 0,
  });

  expect(flow.lines[0]!.rect.height).toBeCloseTo(83.2, 1);
  expect(flow.lines[0]!.baseline).toBeCloseTo(56.53, 1);
});

test("layoutSubdocFlow uses renderable header flow metrics for visible text followed by an empty spacer paragraph", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { text: "A\r\r", settings: {} };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        return {
          line: {
            ...makeLine("A", 0),
            range: { begin: 0, end: 2 },
            rect: { left: 0, top: 0, width: 100, height: 34.944 },
            ascent: 27.186432,
            descent: 7.757568,
            measureAscent: 23.154432,
            measureDescent: 3.725568,
          },
          nextPos: 2,
          isParaEnd: true,
          isPageBreak: false,
        };
      }
      return {
        line: {
          ...makeLine("", 2),
          range: { begin: 2, end: 3 },
          rect: { left: 0, top: 0, width: 100, height: 34.944 },
          glyphs: [],
          ascent: 27.186432,
          descent: 7.757568,
          measureAscent: 23.154432,
          measureDescent: 3.725568,
        },
        nextPos: 3,
        isParaEnd: true,
        isPageBreak: false,
      };
    },
  };
  layouter.resolver = {
    resolvePapx(pos: number) {
      if (pos >= 2) {
        return makePapx({
          lineSpacing: { rule: "auto", value: 240 },
          snapToGrid: true,
          borderTop: { style: 0, width: 0, color: "#000000", space: 1 },
          borderBottom: { style: 0, width: 0, color: "#000000", space: 1 },
        });
      }
      return makePapx({
        lineSpacing: { rule: "auto", value: 240 },
        snapToGrid: true,
      });
    },
    resolveChpx(pos: number) {
      if (pos >= 2) {
        return {
          font: { family: "Arial", sizePx: 12, bold: false, italic: false },
          color: "#000000",
        };
      }
      return {
        font: { family: "华文宋体", sizePx: 24, bold: true, italic: false },
        color: "#000000",
      };
    },
  };
  layouter.measurer = {
    measureChar() {
      return 10;
    },
    getFontMetrics(font: ResolvedFont) {
      if (font.family === "Arial") {
        return { ascent: 9.6, descent: 2.4 };
      }
      return { ascent: 27.186432, descent: 7.757568 };
    },
    getDetailedFontMetrics(font: ResolvedFont) {
      if (font.family === "华文宋体") {
        return {
          ascent: 27.186432,
          descent: 7.757568,
          height: 34.944,
          measureAscent: 23.154432,
          measureDescent: 3.725568,
        };
      }
      return undefined;
    },
  };
  layouter.applyBorders = () => {};

  const flow = layouter.layoutSubdocFlow(
    0,
    3,
    100,
    56.73333333333333,
    0,
    undefined,
    0,
    {
      pageWidth: 800,
      pageHeight: 1000,
      marginLeft: 50,
      marginRight: 50,
      marginTop: 60,
      marginBottom: 70,
      contentWidth: 700,
      contentHeight: 870,
      gridHeightTw: 312,
      gridSnapMode: 1,
      gridCharWidthTw: 0,
      columnCount: 1,
      columnSpaceTw: 0,
      columnSeparator: false,
      breakType: 0,
    },
    { renderableHeaderFlow: true },
  );

  expect(flow.lines[0]!.rect.height).toBeCloseTo(30.91, 2);
  expect(flow.lines[0]!.baseline).toBeCloseTo(24.73, 2);
  expect(flow.lines[1]!.rect.top).toBeCloseTo(89.31, 2);
  expect(flow.lines[1]!.rect.height).toBeCloseTo(13.8, 2);
  expect(flow.lines[1]!.baseline).toBeCloseTo(11.04, 2);
});

test("layoutSubdocFlow uses regular Song detailed metrics when synthetic bold header fallback is too short", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { text: "A\r\r", settings: {} };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        return {
          line: {
            ...makeLine("A", 0),
            glyphs: [
              {
                position: 0,
                char: "委",
                x: 0,
                width: 24,
                font: { family: "华文宋体", sizePx: 24, bold: true, italic: false },
                color: "#000000",
              },
            ],
            range: { begin: 0, end: 2 },
            rect: { left: 0, top: 0, width: 100, height: 27.6 },
            ascent: 20.64,
            descent: 3.36,
            measureAscent: 20.64,
            measureDescent: 3.36,
          },
          nextPos: 2,
          isParaEnd: true,
          isPageBreak: false,
        };
      }
      return {
        line: {
          ...makeLine("", 2),
          range: { begin: 2, end: 3 },
          rect: { left: 0, top: 0, width: 100, height: 34.944 },
          glyphs: [],
          ascent: 10.86,
          descent: 2.54,
          measureAscent: 10.86,
          measureDescent: 2.54,
        },
        nextPos: 3,
        isParaEnd: true,
        isPageBreak: false,
      };
    },
  };
  layouter.resolver = {
    resolvePapx(pos: number) {
      if (pos >= 2) {
        return makePapx({
          lineSpacing: { rule: "auto", value: 240 },
          snapToGrid: true,
        });
      }
      return makePapx({
        lineSpacing: { rule: "auto", value: 240 },
        snapToGrid: true,
      });
    },
    resolveChpx(pos: number) {
      if (pos >= 2) {
        return {
          font: { family: "Arial", sizePx: 12, bold: false, italic: false },
          color: "#000000",
        };
      }
      return {
        font: { family: "华文宋体", sizePx: 24, bold: true, italic: false },
        color: "#000000",
      };
    },
  };
  layouter.measurer = {
    measureChar() {
      return 10;
    },
    getFontMetrics(font: ResolvedFont) {
      if (font.family === "Arial") {
        return { ascent: 9.6, descent: 2.4 };
      }
      return { ascent: 20.64, descent: 3.36 };
    },
    getDetailedFontMetrics(font: ResolvedFont) {
      if (font.family === "华文宋体" && !font.bold) {
        return {
          ascent: 26.0996736,
          descent: 8.8443264,
          height: 34.944,
          measureAscent: 22.0676736,
          measureDescent: 4.8123264,
        };
      }
      return undefined;
    },
  };
  layouter.applyBorders = () => {};

  const flow = layouter.layoutSubdocFlow(
    0,
    3,
    100,
    56.73333333333333,
    0,
    undefined,
    0,
    {
      pageWidth: 800,
      pageHeight: 1000,
      marginLeft: 50,
      marginRight: 50,
      marginTop: 60,
      marginBottom: 70,
      contentWidth: 700,
      contentHeight: 870,
      gridHeightTw: 312,
      gridSnapMode: 1,
      gridCharWidthTw: 0,
      columnCount: 1,
      columnSpaceTw: 0,
      columnSeparator: false,
      breakType: 0,
    },
    { renderableHeaderFlow: true },
  );

  expect(flow.lines[0]!.rect.height).toBeCloseTo(30.91, 2);
  expect(flow.lines[0]!.baseline).toBeCloseTo(24.73, 2);
  expect(flow.lines[1]!.rect.top).toBeCloseTo(87.64, 1);
});

test("layoutLineNumbers skips paragraphs with suppressLineNumbers", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    getPapxAt(pos: number) {
      return pos === 1 ? { supLineNum: true } : {};
    },
  };
  layouter.getPageGeo = () => ({
    lineNumbering: {
      step: 1,
      start: 0,
      restart: 2,
      distanceTw: 0,
      blankNoLineNumber: false,
    },
    marginLeft: 100,
  });

  const pages = [{
    sectionIndex: 0,
    pageIndex: 0,
    lines: [
      makeLine("甲", 0, 10),
      makeLine("乙", 1, 40),
    ],
  }] as any;

  layouter.layoutLineNumbers(pages);

  expect(pages[0].lineNumbers).toEqual([{
    number: 1,
    x: 72,
    y: 20,
  }]);
});

test("layoutLineNumbers resolves numbering from the line's section after a continuous section change", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    getPapxAt() {
      return {};
    },
    getSectionIndex(pos: number) {
      return pos >= 2 ? 1 : 0;
    },
  };
  layouter.getPageGeo = (sectionIndex: number) => {
    if (sectionIndex === 0) {
      return {
        lineNumbering: undefined,
        marginLeft: 100,
        columnCount: 1,
      };
    }
    return {
      lineNumbering: {
        step: 1,
        start: 4,
        restart: 0,
        distanceTw: 0,
        blankNoLineNumber: false,
      },
      marginLeft: 100,
      columnCount: 1,
    };
  };

  const pages = [{
    sectionIndex: 0,
    pageIndex: 0,
    lines: [
      makeLine("A", 0, 10),
      makeLine("B", 2, 40),
    ],
  }] as any;

  layouter.layoutLineNumbers(pages);

  expect(pages[0].lineNumbers).toEqual([{
    number: 5,
    x: 72,
    y: 50,
  }]);
});

test("layoutLineNumbers uses the WPS multi-column default distance", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    getPapxAt() {
      return {};
    },
    getSectionIndex() {
      return 0;
    },
  };
  layouter.getPageGeo = () => ({
    lineNumbering: {
      step: 1,
      start: 0,
      restart: 2,
      distanceTw: 0,
      blankNoLineNumber: false,
    },
    marginLeft: 100,
    columnCount: 2,
  });

  const pages = [{
    sectionIndex: 0,
    pageIndex: 0,
    lines: [makeLine("甲", 0, 10)],
  }] as any;

  layouter.layoutLineNumbers(pages);

  expect(pages[0].lineNumbers).toEqual([{
    number: 1,
    x: 81,
    y: 20,
  }]);
});

test("calcWrapPlacement keeps the first surviving interval for both-side square wrap", () => {
  const layouter = createLayouter() as any;

  const placement = layouter.calcWrapPlacement(
    [{
      anchorPos: 0,
      x: 40,
      y: 20,
      width: 30,
      height: 30,
      distLeft: 0,
      distRight: 0,
      distTop: 0,
      distBottom: 0,
      wrapMode: 0,
      wrapSide: 0,
      horzRel: 0,
      vertRel: 0,
      vertOffsetPx: 0,
      sectionIndex: 0,
      effectLeft: 0,
      effectRight: 0,
      effectTop: 0,
      effectBottom: 0,
      wrapCoordWidth: 21600,
      wrapCoordHeight: 21600,
    }],
    25,
    35,
    0,
    120,
  );

  expect(placement).toEqual({ left: 0, right: 40, skipToY: 0 });
});

test("calcWrapPlacement expands square-wrap exclusions by distLeft and distRight", () => {
  const layouter = createLayouter() as any;

  const placement = layouter.calcWrapPlacement(
    [{
      anchorPos: 0,
      x: 40,
      y: 20,
      width: 30,
      height: 30,
      distLeft: 5,
      distRight: 10,
      distTop: 0,
      distBottom: 0,
      wrapMode: 0,
      wrapSide: 0,
      horzRel: 0,
      vertRel: 0,
      vertOffsetPx: 0,
      sectionIndex: 0,
      effectLeft: 0,
      effectRight: 0,
      effectTop: 0,
      effectBottom: 0,
      wrapCoordWidth: 21600,
      wrapCoordHeight: 21600,
    }],
    25,
    35,
    0,
    120,
  );

  expect(placement).toEqual({ left: 0, right: 35, skipToY: 0 });
});

test("calcWrapPlacement skips below top-and-bottom cards", () => {
  const layouter = createLayouter() as any;

  const placement = layouter.calcWrapPlacement(
    [{
      anchorPos: 0,
      x: 20,
      y: 15,
      width: 40,
      height: 25,
      distLeft: 0,
      distRight: 0,
      distTop: 0,
      distBottom: 0,
      wrapMode: 4,
      wrapSide: 0,
      horzRel: 0,
      vertRel: 0,
      vertOffsetPx: 0,
      sectionIndex: 0,
      effectLeft: 0,
      effectRight: 0,
      effectTop: 0,
      effectBottom: 0,
      wrapCoordWidth: 21600,
      wrapCoordHeight: 21600,
    }],
    20,
    30,
    0,
    120,
  );

  expect(placement.skipToY).toBe(40);
});

test("calcWrapPlacement applies distTop and distBottom to top-and-bottom cards", () => {
  const layouter = createLayouter() as any;

  const placement = layouter.calcWrapPlacement(
    [{
      anchorPos: 0,
      x: 20,
      y: 15,
      width: 40,
      height: 25,
      distLeft: 0,
      distRight: 0,
      distTop: 5,
      distBottom: 7,
      wrapMode: 4,
      wrapSide: 0,
      horzRel: 0,
      vertRel: 0,
      vertOffsetPx: 0,
      sectionIndex: 0,
      effectLeft: 0,
      effectRight: 0,
      effectTop: 0,
      effectBottom: 0,
      wrapCoordWidth: 21600,
      wrapCoordHeight: 21600,
    }],
    20,
    30,
    0,
    120,
  );

  expect(placement.skipToY).toBe(47);
});

test("getAbsoluteWrapPoints rotates wrap polygon around the shape center", () => {
  const layouter = createLayouter() as any;

  const points = layouter.getAbsoluteWrapPoints({
    x: 100,
    y: 50,
    width: 80,
    height: 40,
    wrapPoints: [
      { x: 0, y: 0 },
      { x: 21600, y: 0 },
    ],
    wrapCoordWidth: 21600,
    wrapCoordHeight: 21600,
    rotationDeg: 90,
    flipH: false,
    flipV: false,
  });

  expect(points?.[0]).toEqual({ x: 160, y: 30 });
  expect(points?.[1]).toEqual({ x: 160, y: 110 });
});

test("getAbsoluteWrapPoints applies flips before rotation", () => {
  const layouter = createLayouter() as any;

  const points = layouter.getAbsoluteWrapPoints({
    x: 100,
    y: 50,
    width: 80,
    height: 40,
    wrapPoints: [
      { x: 0, y: 0 },
      { x: 21600, y: 21600 },
    ],
    wrapCoordWidth: 21600,
    wrapCoordHeight: 21600,
    rotationDeg: 90,
    flipH: true,
    flipV: false,
  });

  expect(points?.[0]).toEqual({ x: 160, y: 110 });
  expect(points?.[1]).toEqual({ x: 120, y: 30 });
});

test("calcWrapPlacement only uses the text band for tight wrap overlap", () => {
  const layouter = createLayouter() as any;

  const placement = layouter.calcWrapPlacement(
    [{
      anchorPos: 0,
      x: 30,
      y: 5,
      width: 20,
      height: 10,
      distLeft: 0,
      distRight: 0,
      distTop: 0,
      distBottom: 0,
      wrapMode: 1,
      wrapSide: 0,
      horzRel: 0,
      vertRel: 0,
      vertOffsetPx: 0,
      sectionIndex: 0,
      effectLeft: 0,
      effectRight: 0,
      effectTop: 0,
      effectBottom: 0,
      wrapCoordWidth: 21600,
      wrapCoordHeight: 21600,
    }],
    0,
    40,
    0,
    120,
    20,
    30,
  );

  expect(placement).toEqual({ left: 0, right: 120, skipToY: 0 });
});

test("calcSpaceBefore keeps previous raw after-space from reappearing after contextual zeroing", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({ paraMarginBefore: 240 });
  const prevPapx = makePapx({ paraMarginAfter: 360 });

  const beforeSpace = layouter.calcSpaceBefore(papx, prevPapx, 0, 24, true, false, 0);

  expect(beforeSpace).toBe(0);
});

test("calcSpaceBefore subtracts only the previous effective after-space once raw after-space no longer dominates", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({ paraMarginBefore: 480 });
  const prevPapx = makePapx({ paraMarginAfter: 360 });

  const beforeSpace = layouter.calcSpaceBefore(papx, prevPapx, 12, 24, true, false, 0);

  expect(beforeSpace).toBe(20);
});

test("calcSpaceBefore and calcSpaceAfter zero contextual spacing for adjacent paragraphs with the same base style", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({
    contextualSpacing: true,
    baseStyleId: 7,
    paraMarginBefore: 240,
    paraMarginAfter: 240,
  });
  const adjacentPapx = makePapx({
    baseStyleId: 7,
    paraMarginAfter: 240,
  });

  const beforeSpace = layouter.calcSpaceBefore(papx, adjacentPapx, 0, 0, true, false, 0, 0);
  const afterSpace = layouter.calcSpaceAfter(papx, adjacentPapx, 0, 0);

  expect(beforeSpace).toBe(0);
  expect(afterSpace).toBe(0);
});

test("calcSpaceBefore keeps page-top spacing in WPS web mode", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({
    paraMarginBefore: 120,
    paraMarginBeforeAuto: false,
  });

  const beforeSpace = layouter.calcSpaceBefore(papx, null, 0, 0, true, true, 0, 0);

  expect(beforeSpace).toBe(8);
});

test("calcSpaceBefore suppresses natural page-top spacing for keep-next grid headings", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({
    keepNext: true,
    keepLines: true,
    lineSpacing: {
      rule: "auto",
      value: 413,
    },
    paraMarginBefore: 260,
    paraMarginAfter: 260,
  });

  const beforeSpace = layouter.calcSpaceBefore(papx, null, 0, 0, true, true, 312, 2);

  expect(beforeSpace).toBe(0);
});

test("calcSpaceBefore keeps explicit page-top spacing after a manual page break", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { text: "\f" };
  const papx = makePapx({
    keepNext: true,
    keepLines: true,
    lineSpacing: {
      rule: "auto",
      value: 413,
    },
    paraMarginBefore: 260,
    paraMarginAfter: 260,
  });

  const beforeSpace = layouter.calcSpaceBefore(papx, null, 0, 0, true, true, 312, 2, 1);

  expect(beforeSpace).toBeCloseTo(twipsToPixels(260), 5);
});

test("calcSpaceBefore keeps page-top spacing for large keep-next chapter headings", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({
    keepNext: true,
    keepLines: true,
    lineSpacing: {
      rule: "auto",
      value: 576,
    },
    paraMarginBefore: 340,
    paraMarginAfter: 330,
  });

  const beforeSpace = layouter.calcSpaceBefore(papx, null, 0, 0, true, true, 312, 2);

  expect(beforeSpace).toBeCloseTo(twipsToPixels(340), 5);
});

test("calcRawSpaceBefore and calcRawSpaceAfter use the WPS 280tw auto-spacing default when merge is enabled", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({
    paraMarginBefore: 120,
    paraMarginAfter: 160,
    paraMarginBeforeAuto: true,
    paraMarginAfterAuto: true,
  });

  expect(layouter.calcRawSpaceBefore(papx)).toBe(twipsToPixels(280));
  expect(layouter.calcRawSpaceAfter(papx)).toBe(twipsToPixels(280));
});

test("substitutePageFieldsInLines updates PAGE field results for header/footer text", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "\x13PAGE\x14X\x15",
    getFieldAt(pos: number) {
      return pos === 0 ? { fieldType: "PAGE", separatorOffset: 5 } : undefined;
    },
  };
  layouter.measurer = {
    measureChar(char: string) {
      return char === "7" ? 7 : 10;
    },
    getFontMetrics() {
      return { ascent: 8, descent: 2 };
    },
  } satisfies FontMeasurer;

  const line = makeLine("X", 6);
  layouter.substitutePageFieldsInLines([line], 0, layouter.doc.text.length, { PAGE: 7 });

  expect(line.glyphs.map((glyph: LayoutLine["glyphs"][number]) => glyph.char)).toEqual(["7"]);
  expect(line.glyphs[0]!.width).toBe(7);
});

test("substitutePageFieldsInLines updates NUMPAGES and SECTIONPAGES field results", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "\x13NUMPAGES\x14X\x15/\x13SECTIONPAGES\x14Y\x15",
    getFieldAt(pos: number) {
      if (pos === 0) return { fieldType: "NUMPAGES", separatorOffset: 9 };
      if (pos === 13) return { fieldType: "SECTIONPAGES", separatorOffset: 13 };
      return undefined;
    },
  };
  layouter.measurer = {
    measureChar(char: string) {
      if (char === "1") return 7;
      if (char === "2") return 8;
      return 9;
    },
    getFontMetrics() {
      return { ascent: 8, descent: 2 };
    },
  } satisfies FontMeasurer;

  const line: LayoutLine = {
    range: { begin: 0, end: layouter.doc.text.length },
    rect: { left: 0, top: 0, width: 200, height: 20 },
    baseline: 10,
    ascent: 8,
    descent: 2,
    glyphs: [
      { position: 10, char: "X", x: 0, width: 9, font: TEST_FONT, color: "#000" },
      { position: 11, char: "/", x: 9, width: 5, font: TEST_FONT, color: "#000" },
      { position: 27, char: "Y", x: 14, width: 9, font: TEST_FONT, color: "#000" },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };

  layouter.substitutePageFieldsInLines([line], 0, layouter.doc.text.length, {
    NUMPAGES: 12,
    SECTIONPAGES: 2,
  });

  expect(line.glyphs.map((glyph: LayoutLine["glyphs"][number]) => glyph.char)).toEqual(["1", "2", "/", "2"]);
});

test("layoutHeadersFooters picks first-page and even-page variants with section-aware page values", () => {
  const layouter = createLayouter() as any;
  const seenCalls: Array<{ startPos: number; page: number; sectionPages: number }> = [];

  layouter.doc = {
    sections: [
      {
        props: {
          titlePage: true,
          headerFooters: {
            firstHeader: { pos: 10, len: 1 },
            oddHeader: { pos: 20, len: 1 },
            evenHeader: { pos: 30, len: 1 },
            firstFooter: { pos: 40, len: 1 },
            oddFooter: { pos: 50, len: 1 },
            evenFooter: { pos: 60, len: 1 },
          },
          page: {
            header2Top: 720,
            footer2Bottom: 720,
          },
        },
      },
    ],
    settings: {
      evenAndOddHeaders: true,
    },
    getSectionGeometry() {
      return {
        pageWidth: 12240,
        pageHeight: 15840,
        marginLeft: 1440,
        marginRight: 1440,
        marginTop: 1440,
        marginBottom: 1440,
        contentWidth: 9360,
        contentHeight: 12960,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
  };
  layouter.layoutDecorativeSubdocLines = (
    startPos: number,
    _endPos: number,
    _contentWidth: number,
    _startY: number,
    _contentLeft: number,
    pageFieldValues: { PAGE?: number; SECTIONPAGES?: number },
  ) => {
    seenCalls.push({
      startPos,
      page: pageFieldValues.PAGE ?? -1,
      sectionPages: pageFieldValues.SECTIONPAGES ?? -1,
    });
    return [makeLine(String(startPos), startPos)];
  };
  layouter.layoutSubdocFlow = () => ({ lines: [], flowHeight: 0 });

  const pages = [
    {
      pageIndex: 0,
      sectionIndex: 0,
      pageWidth: 816,
      pageHeight: 1056,
      contentRect: { left: 96, top: 96, width: 624, height: 864 },
      lines: [],
    },
    {
      pageIndex: 1,
      sectionIndex: 0,
      pageWidth: 816,
      pageHeight: 1056,
      contentRect: { left: 96, top: 96, width: 624, height: 864 },
      lines: [],
    },
    {
      pageIndex: 2,
      sectionIndex: 0,
      pageWidth: 816,
      pageHeight: 1056,
      contentRect: { left: 96, top: 96, width: 624, height: 864 },
      lines: [],
    },
  ];

  layouter.layoutHeadersFooters(pages);

  expect(seenCalls).toEqual([
    { startPos: 10, page: 1, sectionPages: 3 },
    { startPos: 40, page: 1, sectionPages: 3 },
    { startPos: 30, page: 2, sectionPages: 3 },
    { startPos: 60, page: 2, sectionPages: 3 },
    { startPos: 20, page: 3, sectionPages: 3 },
    { startPos: 50, page: 3, sectionPages: 3 },
  ]);
});

test("layoutHeadersFooters resolves header/footer fields from the page-start section after a continuous section change", () => {
  const layouter = createLayouter() as any;
  const seenCalls: Array<{ startPos: number; page: number; sectionPages: number }> = [];

  layouter.doc = {
    sections: [
      {
        props: {
          headerFooters: {
            oddHeader: { pos: 10, len: 1 },
          },
          page: {
            header2Top: 720,
            footer2Bottom: 720,
          },
        },
      },
      {
        props: {
          headerFooters: {
            oddHeader: { pos: 20, len: 1 },
          },
          page: {
            header2Top: 720,
            footer2Bottom: 720,
          },
          grid: undefined,
        },
      },
    ],
    settings: {},
    getSectionGeometry(sectionIndex: number) {
      return {
        pageWidth: 12240,
        pageHeight: 15840,
        marginLeft: 1440,
        marginRight: 1440,
        marginTop: 1440,
        marginBottom: 1440,
        headerDistance: 720,
        footerDistance: 720,
        contentWidth: 9360,
        contentHeight: 12960,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        pageNumberStart: sectionIndex === 0 ? 1 : 5,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
    getSectionIndex(pos: number) {
      return pos >= 50 ? 1 : 0;
    },
  };
  layouter.layoutDecorativeSubdocLines = (
    startPos: number,
    _endPos: number,
    _contentWidth: number,
    _startY: number,
    _contentLeft: number,
    pageFieldValues: { PAGE?: number; SECTIONPAGES?: number },
  ) => {
    seenCalls.push({
      startPos,
      page: pageFieldValues.PAGE ?? -1,
      sectionPages: pageFieldValues.SECTIONPAGES ?? -1,
    });
    return [makeLine(String(startPos), startPos)];
  };
  layouter.layoutSubdocFlow = () => ({ lines: [], flowHeight: 0 });

  const pages = [
    {
      pageIndex: 0,
      sectionIndex: 1,
      pageWidth: 816,
      pageHeight: 1056,
      contentRect: { left: 96, top: 96, width: 624, height: 864 },
      lines: [{ ...makeLine("A", 0), range: { begin: 0, end: 10 } }],
    },
    {
      pageIndex: 1,
      sectionIndex: 1,
      pageWidth: 816,
      pageHeight: 1056,
      contentRect: { left: 96, top: 96, width: 624, height: 864 },
      lines: [{ ...makeLine("B", 50), range: { begin: 50, end: 60 } }],
    },
  ];

  layouter.layoutHeadersFooters(pages);

  expect(seenCalls).toEqual([
    { startPos: 10, page: 1, sectionPages: 1 },
    { startPos: 20, page: 5, sectionPages: 1 },
  ]);
});

test("layoutHeadersFooters continues page numbering for appendPrevSec sections", () => {
  const layouter = createLayouter() as any;
  const seenCalls: Array<{ startPos: number; page: number; sectionPages: number }> = [];

  layouter.doc = {
    sections: [
      {
        props: {
          headerFooters: { oddFooter: { pos: 10, len: 1 } },
          page: { header2Top: 720, footer2Bottom: 720 },
          pageNumber: { start: 1, appendPrevSec: false },
        },
      },
      {
        props: {
          headerFooters: { oddFooter: { pos: 20, len: 1 } },
          page: { header2Top: 720, footer2Bottom: 720 },
          pageNumber: { start: 1, appendPrevSec: false },
        },
      },
      {
        props: {
          headerFooters: { oddFooter: { pos: 30, len: 1 } },
          page: { header2Top: 720, footer2Bottom: 720 },
          pageNumber: { start: 1, appendPrevSec: false },
        },
      },
      {
        props: {
          headerFooters: { oddFooter: { pos: 40, len: 1 } },
          page: { header2Top: 720, footer2Bottom: 720 },
          pageNumber: { start: 1, appendPrevSec: false },
        },
      },
      {
        props: {
          headerFooters: { oddFooter: { pos: 50, len: 1 } },
          page: { header2Top: 720, footer2Bottom: 720 },
          pageNumber: { start: 0, appendPrevSec: true },
        },
      },
    ],
    settings: {},
    getSectionGeometry(sectionIndex: number) {
      return {
        pageWidth: 12240,
        pageHeight: 15840,
        marginLeft: 1440,
        marginRight: 1440,
        marginTop: 1440,
        marginBottom: 1440,
        headerDistance: 720,
        footerDistance: 720,
        contentWidth: 9360,
        contentHeight: 12960,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        pageNumberStart: sectionIndex < 4 ? 1 : 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
  };
  layouter.layoutDecorativeSubdocLines = (
    startPos: number,
    _endPos: number,
    _contentWidth: number,
    _startY: number,
    _contentLeft: number,
    pageFieldValues: { PAGE?: number; SECTIONPAGES?: number },
  ) => {
    seenCalls.push({
      startPos,
      page: pageFieldValues.PAGE ?? -1,
      sectionPages: pageFieldValues.SECTIONPAGES ?? -1,
    });
    return [makeLine(String(startPos), startPos)];
  };
  layouter.layoutSubdocFlow = () => ({ lines: [], flowHeight: 0 });

  const pages = [
    {
      pageIndex: 0,
      sectionIndex: 0,
      pageWidth: 816,
      pageHeight: 1056,
      contentRect: { left: 96, top: 96, width: 624, height: 864 },
      lines: [{ ...makeLine("A", 0), range: { begin: 0, end: 10 } }],
    },
    {
      pageIndex: 1,
      sectionIndex: 1,
      pageWidth: 816,
      pageHeight: 1056,
      contentRect: { left: 96, top: 96, width: 624, height: 864 },
      lines: [{ ...makeLine("B", 10), range: { begin: 10, end: 20 } }],
    },
    {
      pageIndex: 2,
      sectionIndex: 2,
      pageWidth: 816,
      pageHeight: 1056,
      contentRect: { left: 96, top: 96, width: 624, height: 864 },
      lines: [{ ...makeLine("C", 20), range: { begin: 20, end: 30 } }],
    },
    {
      pageIndex: 3,
      sectionIndex: 2,
      pageWidth: 816,
      pageHeight: 1056,
      contentRect: { left: 96, top: 96, width: 624, height: 864 },
      lines: [{ ...makeLine("D", 30), range: { begin: 30, end: 40 } }],
    },
    {
      pageIndex: 4,
      sectionIndex: 3,
      pageWidth: 816,
      pageHeight: 1056,
      contentRect: { left: 96, top: 96, width: 624, height: 864 },
      lines: [{ ...makeLine("E", 40), range: { begin: 40, end: 50 } }],
    },
    {
      pageIndex: 5,
      sectionIndex: 4,
      pageWidth: 816,
      pageHeight: 1056,
      contentRect: { left: 96, top: 96, width: 624, height: 864 },
      lines: [{ ...makeLine("F", 50), range: { begin: 50, end: 60 } }],
    },
    {
      pageIndex: 6,
      sectionIndex: 4,
      pageWidth: 816,
      pageHeight: 1056,
      contentRect: { left: 96, top: 96, width: 624, height: 864 },
      lines: [{ ...makeLine("G", 60), range: { begin: 60, end: 70 } }],
    },
  ];

  layouter.layoutHeadersFooters(pages);

  expect(seenCalls).toEqual([
    { startPos: 10, page: 1, sectionPages: 1 },
    { startPos: 20, page: 1, sectionPages: 1 },
    { startPos: 30, page: 1, sectionPages: 2 },
    { startPos: 30, page: 2, sectionPages: 2 },
    { startPos: 40, page: 1, sectionPages: 1 },
    { startPos: 50, page: 2, sectionPages: 2 },
    { startPos: 50, page: 3, sectionPages: 2 },
  ]);
});

test("layoutHeadersFooters inherits missing header/footer variants from previous sections", () => {
  const layouter = createLayouter() as any;
  const seenStarts: number[] = [];

  layouter.doc = {
    sections: [
      {
        props: {
          headerFooters: {
            firstFooter: { pos: 10, len: 1 },
            oddFooter: { pos: 20, len: 1 },
          },
          page: { header2Top: 720, footer2Bottom: 720 },
        },
      },
      {
        props: {
          headerFooters: {},
          titlePage: true,
          page: { header2Top: 720, footer2Bottom: 720 },
        },
      },
    ],
    settings: {},
    getSectionGeometry() {
      return {
        pageWidth: 12240,
        pageHeight: 15840,
        marginLeft: 1440,
        marginRight: 1440,
        marginTop: 1440,
        marginBottom: 1440,
        headerDistance: 720,
        footerDistance: 720,
        contentWidth: 9360,
        contentHeight: 12960,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
  };
  layouter.layoutDecorativeSubdocLines = (startPos: number) => {
    seenStarts.push(startPos);
    return [makeLine(String(startPos), startPos)];
  };
  layouter.layoutSubdocFlow = () => ({ lines: [], flowHeight: 0 });

  const pages = [
    {
      pageIndex: 0,
      sectionIndex: 0,
      pageWidth: 816,
      pageHeight: 1056,
      contentRect: { left: 96, top: 96, width: 624, height: 864 },
      lines: [{ ...makeLine("A", 0), range: { begin: 0, end: 10 } }],
    },
    {
      pageIndex: 1,
      sectionIndex: 1,
      pageWidth: 816,
      pageHeight: 1056,
      contentRect: { left: 96, top: 96, width: 624, height: 864 },
      lines: [{ ...makeLine("B", 10), range: { begin: 10, end: 20 } }],
    },
    {
      pageIndex: 2,
      sectionIndex: 1,
      pageWidth: 816,
      pageHeight: 1056,
      contentRect: { left: 96, top: 96, width: 624, height: 864 },
      lines: [{ ...makeLine("C", 20), range: { begin: 20, end: 30 } }],
    },
  ];

  layouter.layoutHeadersFooters(pages);

  expect(seenStarts).toEqual([20, 10, 20]);
});

test("layoutHeadersFooters aligns decorative-only empty header lines to the margin band", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    sections: [
      {
        props: {
          headerFooters: {
            oddHeader: { pos: 48, len: 1 },
          },
          page: {
            header2Top: 851,
            footer2Bottom: 720,
          },
        },
      },
    ],
    settings: {},
    getSectionGeometry() {
      return {
        pageWidth: 11906,
        pageHeight: 16838,
        marginLeft: 720,
        marginRight: 720,
        marginTop: 720,
        marginBottom: 720,
        footerDistance: 992,
        contentWidth: 10466,
        contentHeight: 15398,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return makePapx({
        borderTop: { style: 0, width: 0, space: 1, color: "#000000" },
        borderBottom: { style: 0, width: 0, space: 1, color: "#000000" },
      });
    },
  };
  layouter.layoutSubdocFlow = () => ({ lines: [], flowHeight: 17.985104166666666 });
  layouter.layoutDecorativeSubdocLines = () => [
    {
      range: { begin: 48, end: 49 },
      rect: { left: 48, top: twipsToPixels(851), width: 697.7333333333333, height: 14.6484375 },
      baseline: 11.42578125,
      ascent: 8,
      descent: 2,
      glyphs: [],
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    },
  ];

  const pages = [
    {
      pageIndex: 0,
      sectionIndex: 0,
      pageWidth: 793.7333333333333,
      pageHeight: 1122.5333333333333,
      contentRect: { left: 48, top: 48, width: 697.7333333333333, height: 1026.5333333333333 },
      lines: [],
    },
  ];

  layouter.layoutHeadersFooters(pages);

  expect(pages[0]!.headerLines?.[0]?.rect.top).toBeCloseTo(49.67, 2);
});

test("layoutHeadersFooters anchors decorative-only empty footer lines to the footer band top", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    sections: [
      {
        props: {
          headerFooters: {
            oddFooter: { pos: 64, len: 1 },
          },
          page: {
            header2Top: 851,
            footer2Bottom: 992,
          },
        },
      },
    ],
    settings: {},
    getSectionGeometry() {
      return {
        pageWidth: 11906,
        pageHeight: 16838,
        marginLeft: 720,
        marginRight: 720,
        marginTop: 720,
        marginBottom: 720,
        footerDistance: 992,
        contentWidth: 10466,
        contentHeight: 15398,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
  };
  layouter.layoutSubdocFlow = () => ({ lines: [], flowHeight: 14.6484375 });
  layouter.layoutDecorativeSubdocLines = (
    _startPos: number,
    _endPos: number,
    _contentWidth: number,
    startY: number,
  ) => [
    {
      range: { begin: 64, end: 65 },
      rect: { left: 48, top: startY, width: 697.7333333333333, height: 14.6484375 },
      baseline: 11.42578125,
      ascent: 8,
      descent: 2,
      glyphs: [],
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    },
  ];

  const pages = [
    {
      pageIndex: 0,
      sectionIndex: 0,
      pageWidth: 793.7333333333333,
      pageHeight: 1122.5333333333333,
      contentRect: { left: 48, top: 48, width: 697.7333333333333, height: 1026.5333333333333 },
      lines: [],
    },
  ];

  layouter.layoutHeadersFooters(pages);

  expect(pages[0]!.footerLines?.[0]?.rect.top).toBeCloseTo(1041.75, 2);
});

test("layoutHeadersFooters does not reserve normal text headers for main-flow content", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    sections: [
      {
        props: {
          headerFooters: {
            oddHeader: { pos: 10, len: 3 },
          },
          page: {
            header2Top: 720,
            footer2Bottom: 720,
          },
        },
      },
    ],
    settings: {},
    getSectionGeometry() {
      return {
        pageWidth: 12240,
        pageHeight: 15840,
        marginLeft: 1440,
        marginRight: 1440,
        marginTop: 1440,
        marginBottom: 1440,
        contentWidth: 9360,
        contentHeight: 12960,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
  };
  layouter.layoutSubdocFlow = () => ({
    lines: [
      makeLine("A", 10),
      makeLine("B", 11),
    ],
    flowHeight: 48,
  });
  layouter.layoutDecorativeSubdocLines = () => [
    makeLine("A", 10, 48),
    makeLine("B", 11, 72),
  ];

  const pages = [{
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 816,
    pageHeight: 1056,
    contentRect: { left: 96, top: 96, width: 624, height: 864 },
    lines: [],
  }] as any;

  layouter.layoutHeadersFooters(pages);

  expect(pages[0]!.headerLines).toHaveLength(2);
  expect(pages[0]!.headerRect).toBeUndefined();
});

test("layoutDecorativeSubdocLines keeps normal footer text when a textbox is also present", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "A\b",
    getFloatingAnchorAt(pos: number) {
      if (pos !== 1) {
        return undefined;
      }
      return {
        pos,
        anchorData: {},
        shapeData: {
          hasTextbox: true,
          textRange: { pos: 100, len: 1 },
          transform2D: { extentCx: 914400, extentCy: 914400 },
          leftPadding: 0,
          topPadding: 0,
          rightPadding: 0,
          bottomPadding: 0,
        },
      };
    },
  };
  layouter.resolver = { autoColorContext: {} };
  layouter.layoutSubdocLines = (startPos: number) => {
    return [makeLine(startPos === 100 ? "T" : "N", startPos, startPos === 100 ? 12 : 8)];
  };

  const lines = layouter.layoutDecorativeSubdocLines(
    0,
    2,
    200,
    0,
    40,
    { PAGE: 3 },
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 40,
      marginRight: 40,
      marginTop: 60,
      marginBottom: 60,
      contentWidth: 520,
      contentHeight: 680,
      gridHeightTw: 0,
      gridSnapMode: 0,
      gridCharWidthPx: 0,
      columnCount: 1,
      columnSpacePx: 0,
      columnWidthPx: 520,
      columnSeparator: false,
      columnItemsPx: [],
    },
  );

  expect(lines.map((line: LayoutLine) => line.glyphs[0]!.char).sort()).toEqual(["N", "T"]);
});

test("layoutDecorativeSubdocLines skips invisible blank textbox bodies", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "\b\r\r",
    getFloatingAnchorAt(pos: number) {
      if (pos !== 0) {
        return undefined;
      }
      return {
        pos,
        anchorData: {},
        shapeData: {
          hasTextbox: true,
          textRange: { pos: 2, len: 1 },
          transform2D: { extentCx: 914400, extentCy: 914400 },
          leftPadding: 0,
          topPadding: 0,
          rightPadding: 0,
          bottomPadding: 0,
          fill: { type: 0 },
          outline: { noFill: true },
        },
      };
    },
  };
  layouter.resolver = { autoColorContext: {} };
  layouter.layoutSubdocLines = (startPos: number) => [makeLine(startPos === 2 ? "\r" : "N", startPos)];

  const lines = layouter.layoutDecorativeSubdocLines(
    0,
    2,
    200,
    0,
    40,
    { PAGE: 3 },
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 40,
      marginRight: 40,
      marginTop: 60,
      marginBottom: 60,
      contentWidth: 520,
      contentHeight: 680,
      gridHeightTw: 0,
      gridSnapMode: 0,
      gridCharWidthPx: 0,
      columnCount: 1,
      columnSpacePx: 0,
      columnWidthPx: 520,
      columnSeparator: false,
      columnItemsPx: [],
    },
  );

  expect(lines.map((line: LayoutLine) => line.glyphs[0]!.char)).toEqual(["N"]);
});

test("updatePageContentRectsFromDecorativeBounds shifts main text below header and above footer bounds", () => {
  const layouter = createLayouter() as any;
  layouter.getPageGeo = () => ({
    pageWidth: 800,
    pageHeight: 1000,
    marginLeft: 50,
    marginRight: 50,
    marginTop: 60,
    marginBottom: 70,
    contentWidth: 700,
    contentHeight: 870,
    gridHeightTw: 0,
    gridSnapMode: 0,
    gridCharWidthTw: 0,
    columnCount: 1,
    columnSpaceTw: 0,
    columnSeparator: false,
    breakType: 0,
  });

  const pages = [{
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 800,
    pageHeight: 1000,
    contentRect: { left: 50, top: 60, width: 700, height: 870 },
    headerRect: { top: 60, bottom: 90 },
    footerRect: { top: 860, bottom: 930 },
    lines: [
      { ...makeLine("A", 0, 60, 50), rect: { left: 50, top: 60, width: 100, height: 20 } },
      { ...makeLine("B", 1, 80, 50), rect: { left: 50, top: 80, width: 100, height: 20 } },
    ],
  }] as any;

  layouter.updatePageContentRectsFromDecorativeBounds(pages);

  expect(pages[0]!.contentRect.top).toBe(90);
  expect(pages[0]!.contentRect.height).toBe(770);
  expect(pages[0]!.lines.map((line: LayoutLine) => line.rect.top)).toEqual([90, 110]);
});

test("updatePageContentRectsFromDecorativeBounds offsets negative margins from decorative bands", () => {
  const layouter = createLayouter() as any;
  layouter.shouldUseNegativeMarginDecorativeReserve = () => true;
  layouter.getPageGeo = () => ({
    pageWidth: 800,
    pageHeight: 1000,
    marginLeft: 50,
    marginRight: 50,
    marginTop: -40,
    marginBottom: -60,
    headerDistance: 30,
    footerDistance: 40,
    contentWidth: 700,
    contentHeight: 1100,
    gridHeightTw: 0,
    gridSnapMode: 0,
    gridCharWidthTw: 0,
    columnCount: 1,
    columnSpaceTw: 0,
    columnSeparator: false,
    breakType: 0,
  });

  const pages = [{
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 800,
    pageHeight: 1000,
    contentRect: { left: 50, top: -40, width: 700, height: 1100 },
    headerRect: { top: 30, bottom: 90 },
    footerRect: { top: 820, bottom: 860 },
    lines: [
      { ...makeLine("A", 0, -40, 50), rect: { left: 50, top: -40, width: 100, height: 20 } },
      { ...makeLine("B", 1, -20, 50), rect: { left: 50, top: -20, width: 100, height: 20 } },
    ],
  }] as any;

  layouter.updatePageContentRectsFromDecorativeBounds(pages);

  expect(pages[0]!.contentRect.top).toBe(130);
  expect(pages[0]!.contentRect.height).toBe(630);
  expect(pages[0]!.lines.map((line: LayoutLine) => line.rect.top)).toEqual([130, 150]);
});

test("shouldUseNegativeMarginDecorativeReserve requires actual negative page margins", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    sections: [
      {
        props: {
          titlePage: true,
          headerFooters: {
            firstHeader: { pos: 10, len: 1 },
            oddHeader: { pos: 20, len: 1 },
            evenHeader: { pos: 30, len: 1 },
            firstFooter: { pos: 40, len: 1 },
            oddFooter: { pos: 50, len: 1 },
            evenFooter: { pos: 60, len: 1 },
          },
        },
      },
    ],
    settings: {
      evenAndOddHeaders: true,
    },
    getSectionGeometry() {
      return {
        pageWidth: 12240,
        pageHeight: 15840,
        marginLeft: 1440,
        marginRight: 1440,
        marginTop: 1440,
        marginBottom: 1440,
        contentWidth: 9360,
        contentHeight: 12960,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
  };

  expect(layouter.shouldUseNegativeMarginDecorativeReserve(0)).toBe(false);
});

test("createPage ignores decorative bands unless negative-margin reserve applies", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { backgroundColor: undefined };
  layouter.getPageDecorativeBands = () => ({
    headerRect: { top: 30, bottom: 90 },
    footerRect: { top: 820, bottom: 860 },
  });
  layouter.shouldUseNegativeMarginDecorativeReserve = () => false;

  const page = layouter.createPage(0, 0, {
    pageWidth: 800,
    pageHeight: 1000,
    marginLeft: 50,
    marginRight: 50,
    marginTop: 60,
    marginBottom: 70,
    contentWidth: 700,
    contentHeight: 870,
    gridHeightTw: 0,
    gridSnapMode: 0,
    gridCharWidthTw: 0,
    columnCount: 1,
    columnSpaceTw: 0,
    columnSeparator: false,
    breakType: 0,
  });

  expect(page.contentRect.top).toBe(60);
  expect(page.contentRect.height).toBe(870);
});

test("getMainFlowPaginationHeight uses adjusted page-bottom height for tall single-line auto paragraphs", () => {
  const layouter = createLayouter() as any;
  const line = makeLine("A", 0);
  line.rect.height = 31.2;
  line.ascent = 17.3997824;
  line.descent = 5.8962176;
  line.baseline = 21.3517824;

  expect(layouter.getMainFlowPaginationHeight(line, line.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBeCloseTo(27.248, 3);
});

test("getMainFlowPaginationHeight keeps first-line-indented body paragraphs at full height", () => {
  const layouter = createLayouter() as any;
  layouter.resolver = {
    resolvePapx() {
      return makePapx({
        firstLineIndent: 480,
        lineSpacing: { rule: "auto", value: 360 },
      });
    },
  };

  const line = makeLine("A", 0);
  line.rect.height = 31.2;
  line.ascent = 17.3997824;
  line.descent = 5.8962176;
  line.baseline = 21.3517824;
  line.glyphs = Array.from({ length: 10 }, (_unused, index) => ({
    position: index,
    char: "字",
    x: index * 10,
    width: 10,
    font: TEST_FONT,
    color: "#000",
  }));

  expect(layouter.getMainFlowPaginationHeight(line, line.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBeCloseTo(31.2, 3);
});

test("getMainFlowAdvanceHeight keeps the committed line box for multi-line or fixed-spacing paragraphs", () => {
  const layouter = createLayouter() as any;
  const multiLine = makeLine("A", 0);
  multiLine.rect.height = 31.2;
  multiLine.ascent = 17.3997824;
  multiLine.descent = 5.8962176;
  multiLine.baseline = 21.3517824;
  multiLine.isParaLast = false;

  const fixedLine = makeLine("A", 1);
  fixedLine.rect.height = 31.2;
  fixedLine.ascent = 17.3997824;
  fixedLine.descent = 5.8962176;
  fixedLine.baseline = 21.3517824;
  fixedLine.isFixedSpacing = true;

  const longSingleLine = makeLine("C", 2);
  longSingleLine.rect.height = 31.2;
  longSingleLine.ascent = 17.3997824;
  longSingleLine.descent = 5.8962176;
  longSingleLine.baseline = 21.3517824;
  longSingleLine.glyphs = Array.from({ length: 40 }, (_unused, index) => ({
    position: index,
    char: "字",
    x: index * 10,
    width: 10,
    font: TEST_FONT,
    color: "#000",
  }));

  expect(layouter.getMainFlowAdvanceHeight(multiLine, multiLine.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBe(31.2);
  expect(layouter.getMainFlowAdvanceHeight(fixedLine, fixedLine.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBe(31.2);
  expect(layouter.getMainFlowAdvanceHeight(longSingleLine, longSingleLine.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBe(31.2);
  expect(layouter.getMainFlowAdvanceHeight(makeLine("B", 2), 31.2, {
    gridSnapMode: 1,
    columnCount: 1,
  })).toBe(31.2);
});

test("getMainFlowAdvanceHeight keeps visible paragraph-final auto paragraphs at full height", () => {
  const layouter = createLayouter() as any;
  const line = makeLine("A", 0);
  line.rect.height = 31.2;
  line.ascent = 17.3997824;
  line.descent = 5.8962176;
  line.baseline = 21.3517824;
  line.glyphs = Array.from({ length: 10 }, (_unused, index) => ({
    position: index,
    char: "字",
    x: index * 10,
    width: 10,
    font: TEST_FONT,
    color: "#000",
  }));

  expect(layouter.getMainFlowAdvanceHeight(line, line.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBeCloseTo(31.2, 3);
});

test("getMainFlowAdvanceHeight uses adjusted height for visible auto paragraphs with expanded spacing", () => {
  const layouter = createLayouter() as any;
  layouter.resolver = {
    resolvePapx() {
      return makePapx({
        alignMode: 3,
        lineSpacing: { rule: "auto", value: 360 },
      });
    },
  };

  const line = makeLine("A", 0);
  line.rect.height = 31.2;
  line.ascent = 17.3997824;
  line.descent = 5.8962176;
  line.baseline = 21.3517824;
  line.glyphs = Array.from({ length: 10 }, (_unused, index) => ({
    position: index,
    char: "字",
    x: index * 10,
    width: 10,
    font: TEST_FONT,
    color: "#000",
  }));

  expect(layouter.getMainFlowAdvanceHeight(line, line.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBeCloseTo(27.248, 3);
});

test("getMainFlowAdvanceHeight keeps page-top expanded auto labels at full height", () => {
  const layouter = createLayouter() as any;
  layouter.resolver = {
    resolvePapx() {
      return makePapx({
        alignMode: 0,
        lineSpacing: { rule: "auto", value: 360 },
      });
    },
  };

  const line = makeLine("A", 0);
  line.rect.height = 31.2;
  line.ascent = 17.3997824;
  line.descent = 5.8962176;
  line.baseline = 21.3517824;
  line.alignment = 3;

  expect(layouter.getMainFlowAdvanceHeight(line, line.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  }, true)).toBeCloseTo(31.2, 3);
});

test("getMainFlowAdvanceHeight keeps expanded auto signature fill lines at full height", () => {
  const layouter = createLayouter() as any;
  layouter.resolver = {
    resolvePapx() {
      return makePapx({
        alignMode: 0,
        lineSpacing: { rule: "auto", value: 360 },
      });
    },
  };

  const line = makeLine("A", 0);
  line.rect.height = 31.2;
  line.ascent = 17.3997824;
  line.descent = 5.8962176;
  line.baseline = 21.3517824;
  const text = "投标人：        ";
  line.range = { begin: 0, end: text.length + 1 };
  line.glyphs = Array.from(`${text}\r`, (char, index) => ({
    position: index,
    char,
    x: index * 10,
    width: char === "\r" ? 0 : 10,
    font: TEST_FONT,
    color: "#000",
  }));

  expect(layouter.getMainFlowAdvanceHeight(line, line.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBeCloseTo(31.2, 3);
});

test("getMainFlowAdvanceHeight uses natural height for centered single-line auto-480 cover headings", () => {
  const layouter = createLayouter() as any;
  layouter.resolver = {
    resolvePapx() {
      return makePapx({
        lineSpacing: { rule: "auto", value: 480 },
        keepNext: false,
        keepLines: false,
        pageBreakBefore: false,
      });
    },
  };

  const line = makeLine("A", 0);
  line.rect.height = 83.2;
  line.ascent = 45.6;
  line.descent = 16.8;
  line.baseline = 56;
  line.alignment = 1;
  line.glyphs = Array.from({ length: 7 }, (_unused, index) => ({
    position: index,
    char: "字",
    x: index * 10,
    width: 10,
    font: TEST_FONT,
    color: "#000",
  }));

  expect(layouter.getMainFlowAdvanceHeight(line, line.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBeCloseTo(62.4, 3);
});

test("getMainFlowAdvanceHeight keeps keep-next grid-snapped headings on the committed line box", () => {
  const layouter = createLayouter() as any;
  layouter.resolver = {
    resolvePapx() {
      return makePapx({
        baseStyleId: 4,
        keepNext: true,
        keepLines: true,
        lineSpacing: { rule: "auto", value: 360 },
      });
    },
  };

  const line = makeLine("A", 0);
  line.rect.height = 41.6;
  line.ascent = 23.296;
  line.descent = 7.904;
  line.baseline = 27.51;
  line.alignment = 1;
  line.glyphs = Array.from({ length: 8 }, (_unused, index) => ({
    position: index,
    char: "字",
    x: index * 10,
    width: 10,
    font: TEST_FONT,
    color: "#000",
  }));

  expect(layouter.getMainFlowAdvanceHeight(line, line.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBeCloseTo(41.6, 3);
});

test("getMainFlowAdvanceHeight keeps first-line-indented body paragraphs at full height", () => {
  const layouter = createLayouter() as any;
  layouter.resolver = {
    resolvePapx() {
      return makePapx({
        firstLineIndent: 480,
        lineSpacing: { rule: "auto", value: 360 },
      });
    },
  };

  const line = makeLine("A", 0);
  line.rect.height = 31.2;
  line.ascent = 17.3997824;
  line.descent = 5.8962176;
  line.baseline = 21.3517824;
  line.glyphs = Array.from({ length: 10 }, (_unused, index) => ({
    position: index,
    char: "字",
    x: index * 10,
    width: 10,
    font: TEST_FONT,
    color: "#000",
  }));

  expect(layouter.getMainFlowAdvanceHeight(line, line.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBeCloseTo(31.2, 3);
});

test("getMainFlowAdvanceHeight keeps hanging-indent body paragraphs at full height", () => {
  const layouter = createLayouter() as any;
  layouter.resolver = {
    resolvePapx() {
      return makePapx({
        firstLineIndent: -343.2,
        lineSpacing: { rule: "auto", value: 360 },
      });
    },
  };

  const line = makeLine("A", 0);
  line.rect.height = 31.2;
  line.ascent = 17.3997824;
  line.descent = 5.8962176;
  line.baseline = 21.3517824;
  line.glyphs = Array.from({ length: 10 }, (_unused, index) => ({
    position: index,
    char: "字",
    x: index * 10,
    width: 10,
    font: TEST_FONT,
    color: "#000",
  }));

  expect(layouter.getMainFlowAdvanceHeight(line, line.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBeCloseTo(31.2, 3);
});

test("getMainFlowAdvanceHeight keeps standalone blank grid-snapped separators at full height", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { text: "A\r\rB" };
  const blankLine = makeLine("A", 0);
  blankLine.range = { begin: 2, end: 3 };
  blankLine.rect.height = 41.6;
  blankLine.ascent = 28.45;
  blankLine.descent = 7.88;
  blankLine.baseline = 28.45;
  blankLine.glyphs = [];

  expect(layouter.getMainFlowAdvanceHeight(blankLine, blankLine.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBeCloseTo(41.6, 2);
});

test("getMainFlowAdvanceHeight keeps full height for leading blank separators before visible content", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { text: "\rA" };
  const blankLine = makeLine("A", 0);
  blankLine.range = { begin: 0, end: 1 };
  blankLine.rect.height = 41.6;
  blankLine.ascent = 28.45;
  blankLine.descent = 7.88;
  blankLine.baseline = 28.45;
  blankLine.glyphs = [];

  expect(layouter.getMainFlowAdvanceHeight(blankLine, blankLine.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBeCloseTo(41.6, 2);
});

test("getMainFlowAdvanceHeight compresses blank lines inside extended pure paragraph-break runs", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { text: "A\r\r\r\r\rB" };
  const blankLine = makeLine("A", 0);
  blankLine.range = { begin: 2, end: 3 };
  blankLine.rect.height = 41.6;
  blankLine.ascent = 28.45;
  blankLine.descent = 7.88;
  blankLine.baseline = 28.45;
  blankLine.glyphs = [];

  expect(layouter.getMainFlowAdvanceHeight(blankLine, blankLine.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBeCloseTo(36.33, 2);
});

test("getMainFlowAdvanceHeight keeps full height for blank anchor-only paragraphs", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "\b\r",
    getFloatingAnchorAt(pos: number) {
      return pos === 0 ? { pos: 0, len: 1 } : undefined;
    },
  };
  const blankLine = makeLine("A", 0);
  blankLine.range = { begin: 1, end: 2 };
  blankLine.rect.height = 41.6;
  blankLine.ascent = 28.45;
  blankLine.descent = 7.88;
  blankLine.baseline = 28.45;
  blankLine.glyphs = [];

  expect(layouter.getMainFlowAdvanceHeight(blankLine, blankLine.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBeCloseTo(41.6, 2);
});

test("getMainFlowAdvanceHeight keeps blank separators after anchor-only paragraphs at full height", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "\b\r\rB",
    getFloatingAnchorAt(pos: number) {
      return pos === 0 ? { pos: 0, len: 1 } : undefined;
    },
  };
  const blankLine = makeLine("A", 0);
  blankLine.range = { begin: 2, end: 3 };
  blankLine.rect.height = 41.6;
  blankLine.ascent = 28.45;
  blankLine.descent = 7.88;
  blankLine.baseline = 28.45;
  blankLine.glyphs = [];

  expect(layouter.getMainFlowAdvanceHeight(blankLine, blankLine.rect.height, {
    gridSnapMode: 2,
    columnCount: 1,
  })).toBeCloseTo(41.6, 2);
});

test("createPage reserves decorative-only bands when flagged by band analysis", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { backgroundColor: undefined };
  layouter.getPageDecorativeBands = () => ({
    headerRect: { top: 30, bottom: 90 },
    footerRect: { top: 820, bottom: 860 },
    headerReserve: true,
    footerReserve: false,
  });
  layouter.shouldUseNegativeMarginDecorativeReserve = () => false;

  const page = layouter.createPage(0, 0, {
    pageWidth: 800,
    pageHeight: 1000,
    marginLeft: 50,
    marginRight: 50,
    marginTop: 60,
    marginBottom: 70,
    contentWidth: 700,
    contentHeight: 870,
    gridHeightTw: 0,
    gridSnapMode: 0,
    gridCharWidthTw: 0,
    columnCount: 1,
    columnSpaceTw: 0,
    columnSeparator: false,
    breakType: 0,
  });

  expect(page.contentRect.top).toBe(90);
  expect(page.contentRect.height).toBe(840);
});

test("createPage reserves decorative-only bordered header subdocs", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "\r",
    backgroundColor: undefined,
    sections: [
      {
        props: {
          headerFooters: {
            oddHeader: { pos: 0, len: 1 },
          },
        },
      },
    ],
    settings: {},
    getSectionGeometry() {
      return {
        pageWidth: 800,
        pageHeight: 1000,
        marginLeft: 50,
        marginRight: 50,
        marginTop: 60,
        marginBottom: 70,
        contentWidth: 700,
        contentHeight: 870,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
    getPapxAt() {
      return {};
    },
    getFloatingAnchorAt() {
      return undefined;
    },
  };
  layouter.layoutSubdocFlow = () => ({
    lines: [{
      ...makeLine("A", 0),
      glyphs: [],
      borderTop: { style: 1, widthPx: 1, color: "#000", spacePx: 0 },
      borderBottom: { style: 1, widthPx: 1, color: "#000", spacePx: 0 },
    }],
    flowHeight: 30,
  });
  layouter.shouldUseNegativeMarginDecorativeReserve = () => false;

  const page = layouter.createPage(0, 0, {
    pageWidth: 800,
    pageHeight: 1000,
    marginLeft: 50,
    marginRight: 50,
    marginTop: 60,
    marginBottom: 70,
    contentWidth: 700,
    contentHeight: 870,
    gridHeightTw: 0,
    gridSnapMode: 0,
    gridCharWidthTw: 0,
    columnCount: 1,
    columnSpaceTw: 0,
    columnSeparator: false,
    breakType: 0,
  });

  expect(page.contentRect.top).toBe(78);
  expect(page.contentRect.height).toBe(852);
});

test("createPage does not reserve undecorated empty header subdocs", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "\r",
    backgroundColor: undefined,
    sections: [
      {
        props: {
          headerFooters: {
            oddHeader: { pos: 0, len: 1 },
          },
        },
      },
    ],
    settings: {},
    getSectionGeometry() {
      return {
        pageWidth: 800,
        pageHeight: 1000,
        marginLeft: 50,
        marginRight: 50,
        marginTop: 60,
        marginBottom: 70,
        contentWidth: 700,
        contentHeight: 870,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
    getPapxAt() {
      return {};
    },
    getFloatingAnchorAt() {
      return undefined;
    },
  };
  layouter.layoutSubdocFlow = () => ({
    lines: [{ ...makeLine("A", 0), glyphs: [] }],
    flowHeight: 30,
  });
  layouter.shouldUseNegativeMarginDecorativeReserve = () => false;

  const page = layouter.createPage(0, 0, {
    pageWidth: 800,
    pageHeight: 1000,
    marginLeft: 50,
    marginRight: 50,
    marginTop: 60,
    marginBottom: 70,
    contentWidth: 700,
    contentHeight: 870,
    gridHeightTw: 0,
    gridSnapMode: 0,
    gridCharWidthTw: 0,
    columnCount: 1,
    columnSpaceTw: 0,
    columnSeparator: false,
    breakType: 0,
  });

  expect(page.contentRect.top).toBe(60);
  expect(page.contentRect.height).toBe(870);
});

test("createPage reserves empty header subdocs for leading anchor spacer paragraphs", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "\r\b   \rA",
    subdocMap: {
      mainText: { pos: 1, len: 6 },
    },
    backgroundColor: undefined,
    sections: [
      {
        props: {
          headerFooters: {
            oddHeader: { pos: 0, len: 1 },
          },
        },
      },
    ],
    settings: {},
    getSectionGeometry() {
      return {
        pageWidth: 800,
        pageHeight: 1000,
        marginLeft: 50,
        marginRight: 50,
        marginTop: 60,
        marginBottom: 70,
        contentWidth: 700,
        contentHeight: 870,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
    getPapxAt() {
      return {};
    },
    getFloatingAnchorAt(pos: number) {
      return pos === 1 ? { pos: 1, len: 1 } : undefined;
    },
  };
  layouter.layoutSubdocFlow = () => ({
    lines: [{
      ...makeLine("A", 0),
      glyphs: [],
      baseline: 18,
      rect: { left: 50, top: 0, width: 700, height: 12 },
    }],
    flowHeight: 30,
  });
  layouter.shouldUseNegativeMarginDecorativeReserve = () => false;

  const page = layouter.createPage(0, 0, {
    pageWidth: 800,
    pageHeight: 1000,
    marginLeft: 50,
    marginRight: 50,
    marginTop: 60,
    marginBottom: 70,
    headerDistance: 48,
    contentWidth: 700,
    contentHeight: 870,
    gridHeightTw: 0,
    gridSnapMode: 0,
    gridCharWidthPx: 0,
    columnCount: 1,
    columnSpacePx: 0,
    columnWidthPx: 700,
    columnSeparator: false,
    columnItemsPx: [{ width: 700, space: 0 }],
    pageNumberStart: 0,
  });

  expect(page.contentRect.top).toBe(78);
  expect(page.contentRect.height).toBe(852);
});

test("createPage does not reserve anchor-only header subdocs", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "\b\r",
    backgroundColor: undefined,
    sections: [
      {
        props: {
          headerFooters: {
            oddHeader: { pos: 0, len: 2 },
          },
        },
      },
    ],
    settings: {},
    getSectionGeometry() {
      return {
        pageWidth: 800,
        pageHeight: 1000,
        marginLeft: 50,
        marginRight: 50,
        marginTop: 60,
        marginBottom: 70,
        contentWidth: 700,
        contentHeight: 870,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
    getPapxAt() {
      return {};
    },
    getFloatingAnchorAt() {
      return { pos: 0, len: 1 };
    },
  };
  layouter.layoutSubdocFlow = () => ({
    lines: [{ ...makeLine("A", 0), glyphs: [] }],
    flowHeight: 30,
  });
  layouter.shouldUseNegativeMarginDecorativeReserve = () => false;

  const page = layouter.createPage(0, 0, {
    pageWidth: 800,
    pageHeight: 1000,
    marginLeft: 50,
    marginRight: 50,
    marginTop: 60,
    marginBottom: 70,
    contentWidth: 700,
    contentHeight: 870,
    gridHeightTw: 0,
    gridSnapMode: 0,
    gridCharWidthTw: 0,
    columnCount: 1,
    columnSpaceTw: 0,
    columnSeparator: false,
    breakType: 0,
  });

  expect(page.contentRect.top).toBe(60);
  expect(page.contentRect.height).toBe(870);
});

test("layoutDecorativeTextboxLines forwards textbox fill color into auto-color context", () => {
  const layouter = createLayouter() as any;
  let seenOuterShading: string | undefined;
  layouter.doc = { text: "" };
  layouter.resolver = { autoColorContext: {} };
  layouter.layoutSubdocLines = () => {
    seenOuterShading = layouter.resolver.autoColorContext.outerShadingColor;
    return [makeLine("T", 100)];
  };

  layouter.layoutDecorativeTextboxLines(
    {
      pos: 0,
      anchorData: {},
      shapeData: {
        hasTextbox: true,
        textRange: { pos: 100, len: 1 },
        transform2D: { extentCx: 914400, extentCy: 914400 },
        fill: { type: 1, blipSrc: "#111111" },
        leftPadding: 0,
        topPadding: 0,
        rightPadding: 0,
        bottomPadding: 0,
      },
    },
    [],
    0,
    40,
    { PAGE: 1 },
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 40,
      marginRight: 40,
      marginTop: 60,
      marginBottom: 60,
      contentWidth: 520,
      contentHeight: 680,
      gridHeightTw: 0,
      gridSnapMode: 0,
      gridCharWidthPx: 0,
      columnCount: 1,
      columnSpacePx: 0,
      columnWidthPx: 520,
      columnSeparator: false,
      columnItemsPx: [],
    },
  );

  expect(seenOuterShading).toBe("#111111");
  expect(layouter.resolver.autoColorContext.outerShadingColor).toBeUndefined();
});

test("layoutDecorativeTextboxLines preserves bodyPr wrap=none by disabling width-based wrapping", () => {
  const layouter = createLayouter() as any;
  let seenWidth = 0;
  layouter.doc = { text: "" };
  layouter.resolver = { autoColorContext: {} };
  layouter.layoutSubdocLines = (_start: number, _end: number, width: number) => {
    seenWidth = width;
    return [makeLine("T", 100)];
  };

  layouter.layoutDecorativeTextboxLines(
    {
      pos: 0,
      anchorData: {},
      shapeData: {
        hasTextbox: true,
        textboxWrap: "none",
        textRange: { pos: 100, len: 2 },
        transform2D: { extentCx: 914400, extentCy: 457200 },
        leftPadding: 0,
        topPadding: 0,
        rightPadding: 0,
        bottomPadding: 0,
      },
    },
    [],
    0,
    0,
    { PAGE: 1 },
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 40,
      marginRight: 40,
      marginTop: 60,
      marginBottom: 60,
      contentWidth: 520,
      contentHeight: 680,
      gridHeightTw: 0,
      gridSnapMode: 0,
      gridCharWidthPx: 0,
      columnCount: 1,
      columnSpacePx: 0,
      columnWidthPx: 520,
      columnSeparator: false,
      columnItemsPx: [],
    },
    1,
  );

  expect(seenWidth).toBeGreaterThan(9000);
});

test("layoutDecorativeTextboxLines uses footer paragraph geometry for paragraph-relative anchors", () => {
  const layouter = createLayouter() as any;
  let seenTop = 0;
  let seenLeft = 0;
  layouter.doc = { text: "\bA" };
  layouter.resolver = { autoColorContext: {} };
  layouter.layoutSubdocLines = (_start: number, _end: number, _width: number, startY: number, left: number) => {
    seenTop = startY;
    seenLeft = left;
    return [makeLine("T", 100, startY, left)];
  };

  const anchorLines = [
    {
      ...makeLine("A", 1, 120, 80),
      range: { begin: 1, end: 2 },
      rect: { left: 80, top: 120, width: 200, height: 20 },
    },
  ];

  layouter.layoutDecorativeTextboxLines(
    {
      pos: 0,
      anchorData: {
        horzRel: 2,
        vertRel: 2,
        relHorzPos: 150,
        relVertPos: 300,
        wrapMode: 3,
      },
      shapeData: {
        hasTextbox: true,
        textRange: { pos: 100, len: 1 },
        transform2D: { extentCx: 914400, extentCy: 914400 },
        leftPadding: 0,
        topPadding: 0,
        rightPadding: 0,
        bottomPadding: 0,
      },
    },
    anchorLines,
    0,
    0,
    { PAGE: 1 },
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 40,
      marginRight: 40,
      marginTop: 60,
      marginBottom: 60,
      contentWidth: 520,
      contentHeight: 680,
      gridHeightTw: 0,
      gridSnapMode: 0,
      gridCharWidthPx: 0,
      columnCount: 1,
      columnSpacePx: 0,
      columnWidthPx: 520,
      columnSeparator: false,
      columnItemsPx: [],
    },
    0,
  );

  expect(seenTop).toBe(140);
  expect(seenLeft).toBe(50);
});

test("layoutDecorativeTextboxLines recenters spAutoFit footer textboxes using fitted width", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { text: "\bA" };
  layouter.resolver = { autoColorContext: {} };
  layouter.layoutSubdocLines = (_start: number, _end: number, _width: number, startY: number, left: number) => [{
    range: { begin: 100, end: 105 },
    rect: { left, top: startY, width: 196608, height: 27.17866666666667 },
    baseline: 19.189333333333334,
    ascent: 19.189333333333334,
    descent: 7.989333333333334,
    measureAscent: 16.053333333333335,
    measureDescent: 4.8533333333333335,
    glyphs: [
      {
        position: 100,
        char: "—",
        x: 0,
        width: 18.666666666666668,
        font: { family: "华文楷体", sizePx: 18.666666666666668, bold: false, italic: false },
        color: "#000",
        measureAscent: 16.053333333333335,
        measureDescent: 4.8533333333333335,
      },
      {
        position: 101,
        char: " ",
        x: 18.666666666666668,
        width: 9.333333333333334,
        font: { family: "华文楷体", sizePx: 18.666666666666668, bold: false, italic: false },
        color: "#000",
        measureAscent: 16.053333333333335,
        measureDescent: 4.8533333333333335,
      },
      {
        position: 102,
        char: "1",
        x: 28,
        width: 8.754666666666667,
        font: { family: "华文楷体", sizePx: 18.666666666666668, bold: false, italic: false },
        color: "#000",
        measureAscent: 16.053333333333335,
        measureDescent: 4.8533333333333335,
      },
      {
        position: 103,
        char: " ",
        x: 36.754666666666665,
        width: 9.333333333333334,
        font: { family: "华文楷体", sizePx: 18.666666666666668, bold: false, italic: false },
        color: "#000",
        measureAscent: 16.053333333333335,
        measureDescent: 4.8533333333333335,
      },
      {
        position: 104,
        char: "—",
        x: 46.088,
        width: 18.666666666666668,
        font: { family: "华文楷体", sizePx: 18.666666666666668, bold: false, italic: false },
        color: "#000",
        measureAscent: 16.053333333333335,
        measureDescent: 4.8533333333333335,
      },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  }];

  const lines = layouter.layoutDecorativeTextboxLines(
    {
      pos: 0,
      anchorData: {
        horzRel: 0,
        horzAlign: 2,
        vertRel: 2,
        relVertPos: 0,
        wrapMode: 3,
      },
      shapeData: {
        hasTextbox: true,
        textRange: { pos: 100, len: 5 },
        textboxAutoFit: "spAutoFit",
        transform2D: { extentCx: 1143000, extentCy: 762000 },
        leftPadding: 0,
        topPadding: 0,
        rightPadding: 0,
        bottomPadding: 0,
      },
    },
    [
      {
        ...makeLine("A", 1, 400, 40),
        range: { begin: 1, end: 2 },
        rect: { left: 40, top: 400, width: 200, height: 20 },
      },
    ],
    0,
    0,
    { PAGE: 1 },
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 40,
      marginRight: 40,
      marginTop: 60,
      marginBottom: 60,
      contentWidth: 520,
      contentHeight: 680,
      gridHeightTw: 0,
      gridSnapMode: 0,
      gridCharWidthPx: 0,
      columnCount: 1,
      columnSpacePx: 0,
      columnWidthPx: 520,
      columnSeparator: false,
      columnItemsPx: [],
    },
    0,
  );

  expect(lines[0]!.rect.left).toBeCloseTo(267.62, 2);
  expect(lines[0]!.decorativeTextboxRange).toEqual({ pos: 100, len: 5 });
  expect(lines[0]!.decorativeTextboxAnchorRange).toEqual({ pos: 0, len: 1 });
});

test("layoutDecorativeTextboxLines collapses small footer page-number spaces into WPS glyph positions", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "\b— \x13 PAGE  \\* MERGEFORMAT \x142\x15 —\r",
  };
  layouter.resolver = { autoColorContext: {} };
  layouter.layoutSubdocLines = (_start: number, _end: number, _width: number, startY: number, left: number) => [{
    range: { begin: 1, end: 32 },
    rect: { left, top: startY, width: 196608, height: 17.472 },
    baseline: 13.0498368,
    ascent: 13.0498368,
    descent: 4.4221632,
    measureAscent: 11.0338368,
    measureDescent: 2.4061632,
    glyphs: [
      {
        position: 1,
        char: "—",
        x: 0,
        width: 12,
        measureAscent: 11.0338368,
        measureDescent: 2.4061632,
        lineHeaderWidth: 12,
        lineTailWidth: 12,
        font: { family: "宋体", sizePx: 12, bold: false, italic: false },
        color: "#000",
        underline: false,
        underlineType: 0,
        strike: false,
        doubleStrike: false,
        bold: false,
        italic: false,
      },
      {
        position: 2,
        char: " ",
        x: 12,
        width: 6,
        measureAscent: 11.0338368,
        measureDescent: 2.4061632,
        lineHeaderWidth: 6,
        lineTailWidth: 6,
        font: { family: "宋体", sizePx: 12, bold: false, italic: false },
        color: "#000",
        underline: false,
        underlineType: 0,
        strike: false,
        doubleStrike: false,
        bold: false,
        italic: false,
      },
      {
        position: 27,
        char: "2",
        x: 18,
        width: 5.628,
        measureAscent: 11.0338368,
        measureDescent: 2.4061632,
        lineHeaderWidth: 5.628,
        lineTailWidth: 5.628,
        font: { family: "宋体", sizePx: 12, bold: false, italic: false },
        color: "#000",
        underline: false,
        underlineType: 0,
        strike: false,
        doubleStrike: false,
        bold: false,
        italic: false,
      },
      {
        position: 29,
        char: " ",
        x: 23.628,
        width: 6,
        measureAscent: 11.0338368,
        measureDescent: 2.4061632,
        lineHeaderWidth: 6,
        lineTailWidth: 6,
        font: { family: "宋体", sizePx: 12, bold: false, italic: false },
        color: "#000",
        underline: false,
        underlineType: 0,
        strike: false,
        doubleStrike: false,
        bold: false,
        italic: false,
      },
      {
        position: 30,
        char: "—",
        x: 29.628,
        width: 12,
        measureAscent: 11.0338368,
        measureDescent: 2.4061632,
        lineHeaderWidth: 12,
        lineTailWidth: 12,
        font: { family: "宋体", sizePx: 12, bold: false, italic: false },
        color: "#000",
        underline: false,
        underlineType: 0,
        strike: false,
        doubleStrike: false,
        bold: false,
        italic: false,
      },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  }];
  layouter.measurer = {
    measureChar(char: string, font: { family: string; sizePx: number }) {
      if (font.family !== "Times New Roman" || font.sizePx !== 12) {
        return 0;
      }
      if (char === "—") return 12;
      if (char === " ") return 3;
      return 6;
    },
  };

  const lines = layouter.layoutDecorativeTextboxLines(
    {
      pos: 0,
      anchorData: {
        horzRel: 0,
        horzAlign: 2,
        vertRel: 2,
        relVertPos: 0,
        wrapMode: 3,
      },
      shapeData: {
        hasTextbox: true,
        textRange: { pos: 1, len: 31 },
        textboxAutoFit: "spAutoFit",
        textboxWrap: "none",
        transform2D: { extentCx: 1828800, extentCy: 1828800 },
        leftPadding: 0,
        topPadding: 0,
        rightPadding: 0,
        bottomPadding: 0,
      },
    },
    [
      {
        ...makeLine("A", 1, 400, 40),
        range: { begin: 32, end: 33 },
        rect: { left: 40, top: 400, width: 200, height: 20 },
      },
    ],
    0,
    0,
    { PAGE: 2 },
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 40,
      marginRight: 40,
      marginTop: 60,
      marginBottom: 60,
      contentWidth: 520,
      contentHeight: 680,
      gridHeightTw: 0,
      gridSnapMode: 0,
      gridCharWidthPx: 0,
      columnCount: 1,
      columnSpacePx: 0,
      columnWidthPx: 520,
      columnSeparator: false,
      columnItemsPx: [],
    },
    0,
  );

  expect(lines[0]!.glyphs.map((glyph: any) => glyph.char)).toEqual(["—", "2", "—"]);
  expect(lines[0]!.glyphs.map((glyph: any) => glyph.x)).toEqual([0, 15, 24]);
  expect(lines[0]!.glyphs.every((glyph: any) => glyph.font.family === "Times New Roman")).toBe(true);
  expect(lines[0]!.renderBaselineOverride).toBeCloseTo(lines[0]!.baseline - 1.37, 2);
  expect(lines[0]!.measureAscent).toBeCloseTo(10.5, 2);
  expect(lines[0]!.measureDescent).toBeCloseTo(2.5, 2);
  expect(lines[0]!.glyphs.every((glyph: any) => glyph.measureAscent === 10.5 && glyph.measureDescent === 2.5)).toBe(true);
});

test("applyTextboxAutoFit expands textbox bounds for spAutoFit", () => {
  const layouter = createLayouter() as any;
  const shape: LayoutFloatingShape = {
    x: 10,
    y: 20,
    width: 80,
    height: 40,
    zOrder: 0,
    behindText: false,
  };

  layouter.applyTextboxAutoFit(
    shape,
    [
      {
        ...makeLine("文", 0, 24, 18),
        rect: { left: 18, top: 24, width: 96, height: 40 },
      },
    ],
    { left: 8, top: 4, right: 8, bottom: 4 },
    "spAutoFit",
  );

  expect(shape.width).toBe(112);
  expect(shape.height).toBe(48);
});

test("applyTextboxAutoFit leaves fixed-size textboxes unchanged for noAutofit", () => {
  const layouter = createLayouter() as any;
  const shape: LayoutFloatingShape = {
    x: 10,
    y: 20,
    width: 80,
    height: 40,
    zOrder: 0,
    behindText: false,
  };

  layouter.applyTextboxAutoFit(
    shape,
    [
      {
        ...makeLine("文", 0, 24, 18),
        rect: { left: 18, top: 24, width: 96, height: 40 },
      },
    ],
    { left: 8, top: 4, right: 8, bottom: 4 },
    "noAutofit",
  );

  expect(shape.width).toBe(80);
  expect(shape.height).toBe(40);
});

test("resolveFloatingImages only marks wrap-none layer-1 anchors as behind text", () => {
  const layouter = createLayouter() as any;
  const anchorLine = {
    ...makeLine("锚", 0, 80, 40),
    rect: { left: 40, top: 80, width: 120, height: 20 },
  };

  layouter.doc = {
    rangeClasses: {
      anchor: [
        {
          pos: 0,
          shapeData: {
            transform2D: { extentCx: 914400, extentCy: 914400 },
            imageDataUrl: "data:image/png;base64,WRAP",
          },
          anchorData: { layer: 1, wrapMode: 0, zorder: 1 },
        },
        {
          pos: 0,
          shapeData: {
            transform2D: { extentCx: 914400, extentCy: 914400 },
            imageDataUrl: "data:image/png;base64,BEHIND",
          },
          anchorData: { layer: 1, wrapMode: 3, zorder: 2 },
        },
      ],
    },
  };
  layouter.buildSectionFirstPageMap = () => new Map();
  layouter.getPageGeo = () => ({
    pageWidth: 600,
    pageHeight: 800,
    marginLeft: 40,
    marginRight: 40,
    marginTop: 60,
    marginBottom: 60,
    contentWidth: 520,
    contentHeight: 680,
    gridHeightTw: 0,
    gridSnapMode: 0,
    gridCharWidthPx: 0,
    columnCount: 1,
    columnSpacePx: 0,
    columnWidthPx: 520,
    columnSeparator: false,
    columnItemsPx: [],
  });
  layouter.findAnchorLineOnPage = () => ({
    line: anchorLine,
    lines: [anchorLine],
    lineIndex: 0,
  });
  layouter.getParagraphAnchorRect = () => ({
    left: 40,
    top: 80,
    right: 160,
    bottom: 100,
    width: 120,
    height: 20,
  });
  layouter.getAnchorCharRect = () => ({
    left: 40,
    top: 80,
    right: 50,
    bottom: 100,
    width: 10,
    height: 20,
  });
  layouter.getActualPageNumber = () => 1;

  const page: any = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 600,
    pageHeight: 800,
    contentRect: { left: 40, top: 60, width: 520, height: 680 },
    lines: [anchorLine],
  };

  layouter.resolveFloatingImages([page]);

  expect(page.floatingImages?.map((img: any) => ({
    imageDataUrl: img.imageDataUrl,
    behindText: img.behindText,
  }))).toEqual([
    { imageDataUrl: "data:image/png;base64,WRAP", behindText: false },
    { imageDataUrl: "data:image/png;base64,BEHIND", behindText: true },
  ]);
});

test("resolveFloatingImages attaches paragraph-relative anchors to the next visible line after an anchor marker", () => {
  const layouter = createLayouter() as any;
  const anchorLine = {
    ...makeLine("", 4, 500, 80),
    range: { begin: 4, end: 5 },
    rect: { left: 80, top: 500, width: 120, height: 20 },
  };

  layouter.doc = {
    text: "\bA\r\b\r",
    rangeClasses: {
      anchor: [
        {
          pos: 3,
          len: 1,
          shapeData: {
            transform2D: { extentCx: 914400, extentCy: 914400 },
            geometry2D: { preset: "rect" },
          },
          anchorData: {
            horzRel: 0,
            vertRel: 2,
            horzAlign: 0,
            vertAlign: 0,
            relHorzPos: 0,
            relVertPos: 0,
            wrapMode: 3,
            zorder: 1,
          },
        },
      ],
    },
  };
  layouter.buildSectionFirstPageMap = () => new Map();
  layouter.getPageGeo = () => ({
    pageWidth: 600,
    pageHeight: 800,
    marginLeft: 40,
    marginRight: 40,
    marginTop: 60,
    marginBottom: 60,
    contentWidth: 520,
    contentHeight: 680,
    gridHeightTw: 0,
    gridSnapMode: 0,
    gridCharWidthPx: 0,
    columnCount: 1,
    columnSpacePx: 0,
    columnWidthPx: 520,
    columnSeparator: false,
    columnItemsPx: [],
  });
  layouter.getActualPageNumber = () => 1;

  const page: any = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 600,
    pageHeight: 800,
    contentRect: { left: 40, top: 60, width: 520, height: 680 },
    lines: [anchorLine],
  };

  layouter.resolveFloatingImages([page]);

  expect(page.floatingShapes?.[0]?.y).toBe(500);
});

test("resolveFloatingImages uses the first table-line band's bottom for paragraph-relative anchors", () => {
  const layouter = createLayouter() as any;
  const anchorLine = {
    ...makeLine("", 4, 500, 80),
    isTableLine: true,
    range: { begin: 4, end: 5 },
    rect: { left: 80, top: 500, width: 120, height: 20 },
  };

  layouter.doc = {
    text: "\bA\r\b\r",
    rangeClasses: {
      anchor: [
        {
          pos: 3,
          len: 1,
          shapeData: {
            transform2D: { extentCx: 914400, extentCy: 914400 },
            geometry2D: { preset: "rect" },
          },
          anchorData: {
            horzRel: 0,
            vertRel: 2,
            horzAlign: 0,
            vertAlign: 0,
            relHorzPos: 0,
            relVertPos: 0,
            wrapMode: 3,
            zorder: 1,
          },
        },
      ],
    },
  };
  layouter.buildSectionFirstPageMap = () => new Map();
  layouter.getPageGeo = () => ({
    pageWidth: 600,
    pageHeight: 800,
    marginLeft: 40,
    marginRight: 40,
    marginTop: 60,
    marginBottom: 60,
    contentWidth: 520,
    contentHeight: 680,
    gridHeightTw: 0,
    gridSnapMode: 0,
    gridCharWidthPx: 0,
    columnCount: 1,
    columnSpacePx: 0,
    columnWidthPx: 520,
    columnSeparator: false,
    columnItemsPx: [],
  });
  layouter.getActualPageNumber = () => 1;

  const page: any = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 600,
    pageHeight: 800,
    contentRect: { left: 40, top: 60, width: 520, height: 680 },
    lines: [anchorLine],
  };

  layouter.resolveFloatingImages([page]);

  expect(page.floatingShapes?.[0]?.y).toBe(520);
});

test("resolveFloatingImages keeps decorative footer textbox bodies out of the floating layer and skips other-section footer variants", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "A",
    sections: [
      { props: { headerFooters: { oddFooter: { pos: 50, len: 2 } } } },
      { props: { headerFooters: { oddFooter: { pos: 60, len: 2 } } } },
    ],
    rangeClasses: {
      anchor: [
        {
          pos: 50,
          len: 1,
          shapeData: {
            hasTextbox: true,
            textRange: { pos: 200, len: 1 },
            transform2D: { extentCx: 914400, extentCy: 914400 },
            leftPadding: 0,
            topPadding: 0,
            rightPadding: 0,
            bottomPadding: 0,
            geometry2D: { preset: "rect" },
          },
          anchorData: {
            horzRel: 0,
            vertRel: 2,
            horzAlign: 2,
            vertAlign: 0,
            relHorzPos: 0,
            relVertPos: 0,
            wrapMode: 3,
            zorder: 1,
          },
        },
        {
          pos: 60,
          len: 1,
          shapeData: {
            hasTextbox: true,
            textRange: { pos: 210, len: 1 },
            transform2D: { extentCx: 914400, extentCy: 914400 },
            leftPadding: 0,
            topPadding: 0,
            rightPadding: 0,
            bottomPadding: 0,
            geometry2D: { preset: "rect" },
          },
          anchorData: {
            horzRel: 0,
            vertRel: 2,
            horzAlign: 2,
            vertAlign: 0,
            relHorzPos: 0,
            relVertPos: 0,
            wrapMode: 3,
            zorder: 2,
          },
        },
      ],
    },
    getSectionIndex(pos: number) {
      return pos >= 60 ? 1 : 0;
    },
  };
  layouter.resolver = { autoColorContext: {} };
  layouter.buildSectionFirstPageMap = () => new Map([[0, 0]]);
  layouter.getPageGeo = () => ({
    pageWidth: 600,
    pageHeight: 800,
    marginLeft: 40,
    marginRight: 40,
    marginTop: 60,
    marginBottom: 60,
    contentWidth: 520,
    contentHeight: 680,
    gridHeightTw: 0,
    gridSnapMode: 0,
    gridCharWidthPx: 0,
    columnCount: 1,
    columnSpacePx: 0,
    columnWidthPx: 520,
    columnSeparator: false,
    columnItemsPx: [],
  });
  layouter.layoutSubdocLines = (startPos: number) => [makeLine(startPos === 200 ? "A" : "B", startPos, 700, 300)];

  const page: any = {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 600,
    pageHeight: 800,
    contentRect: { left: 40, top: 60, width: 520, height: 680 },
    lines: [makeLine("X", 0, 100, 80)],
  };

  layouter.resolveFloatingImages([page]);

  expect(page.floatingShapes).toHaveLength(1);
  expect(page.floatingShapes?.[0]?.anchorRange).toEqual({ pos: 50, len: 1 });
  expect(page.floatingShapes?.[0]?.textLines).toBeUndefined();
});

test("resolveFloatingImages materializes decorative footer textbox anchors on every matching page", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "A",
    sections: [
      { props: { headerFooters: { oddFooter: { pos: 50, len: 2 } } } },
    ],
    rangeClasses: {
      anchor: [
        {
          pos: 50,
          len: 1,
          shapeData: {
            hasTextbox: true,
            textRange: { pos: 200, len: 1 },
            transform2D: { extentCx: 914400, extentCy: 914400 },
            leftPadding: 0,
            topPadding: 0,
            rightPadding: 0,
            bottomPadding: 0,
            geometry2D: { preset: "rect" },
          },
          anchorData: {
            horzRel: 0,
            vertRel: 2,
            horzAlign: 2,
            vertAlign: 0,
            relHorzPos: 0,
            relVertPos: 0,
            wrapMode: 3,
            zorder: 1,
          },
        },
      ],
    },
    settings: {},
    getSectionIndex() {
      return 0;
    },
  };
  layouter.resolver = { autoColorContext: {} };
  layouter.buildSectionFirstPageMap = () => new Map([[0, 0]]);
  layouter.getPageGeo = () => ({
    pageWidth: 600,
    pageHeight: 800,
    marginLeft: 40,
    marginRight: 40,
    marginTop: 60,
    marginBottom: 60,
    contentWidth: 520,
    contentHeight: 680,
    gridHeightTw: 0,
    gridSnapMode: 0,
    gridCharWidthPx: 0,
    columnCount: 1,
    columnSpacePx: 0,
    columnWidthPx: 520,
    columnSeparator: false,
    columnItemsPx: [],
  });
  layouter.layoutSubdocLines = () => [makeLine("A", 200, 700, 300)];

  const pages: any[] = [0, 1].map((pageIndex) => ({
    pageIndex,
    sectionIndex: 0,
    pageWidth: 600,
    pageHeight: 800,
    contentRect: { left: 40, top: 60, width: 520, height: 680 },
    lines: [makeLine("X", 0, 100, 80)],
  }));

  layouter.resolveFloatingImages(pages);

  expect(pages[0]?.floatingShapes).toHaveLength(1);
  expect(pages[1]?.floatingShapes).toHaveLength(1);
  expect(pages[0]?.floatingShapes?.[0]?.anchorRange).toEqual({ pos: 50, len: 1 });
  expect(pages[1]?.floatingShapes?.[0]?.anchorRange).toEqual({ pos: 50, len: 1 });
  expect(pages[0]?.floatingShapes?.[0]?.textLines).toBeUndefined();
  expect(pages[1]?.floatingShapes?.[0]?.textLines).toBeUndefined();
});

test("layoutAll routes pure-table textbox bodies through table layout", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = new EstimationFontMeasurer();
  measurer.setFontMetricsLookup((name) => layoutDoc.getFontMetricsByName(name));

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const textboxShape = pages[0]?.floatingShapes?.find((shape) => shape.range?.pos === 918 && shape.range?.len === 271);

  expect(textboxShape).toBeDefined();
  expect(textboxShape?.textLines?.length).toBeGreaterThan(0);
  const nonTableTextboxLines = textboxShape?.textLines?.filter((line) => line.isTableLine !== true) ?? [];
  expect(nonTableTextboxLines.every((line) => layoutDoc.text.slice(line.range.begin, line.range.end) === "\r")).toBe(true);
  expect((textboxShape?.textLines?.filter((line) => line.isTableLine === true).length ?? 0) > 0).toBe(true);
  expect(textboxShape?.tableBorders?.length).toBeGreaterThan(0);
});

test("layoutAll anchors gov-005 floating textboxes from a synthetic anchor-only section-break paragraph band", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  await preloadWpsWebFontMetricsForRequestedNames(collectRequestedFontNames(layoutDoc));
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const layouter = new DocumentLayouter(layoutDoc, measurer) as any;
  const pages = layouter.layoutAll();
  const prevLine = pages[0]?.lines.find((line: any) => line.range.begin === 96 && line.range.end === 127);
  const prevHost = pages[0]?.tableHosts?.find((host: any) => host.id === prevLine?.tableHostId);
  const textboxShape = pages[0]?.floatingShapes?.find((shape) => shape.range?.pos === 918 && shape.range?.len === 271);
  const expectedTop = (prevHost?.rect.top ?? 0) + (prevHost?.rect.height ?? 0);

  expect(pages[0]?.lines.at(-1)?.range).toEqual({ begin: 96, end: 127 });
  expect(pages[1]?.lines[0]?.range).toEqual({ begin: 134, end: 137 });
  expect(prevLine).toBeDefined();
  expect(prevHost).toBeDefined();
  expect(textboxShape?.anchorRange).toEqual({ pos: 127, len: 1 });
  expect(textboxShape?.y).toBeCloseTo(expectedTop + twipsToPixels(208), 2);
});

test("layoutAll keeps the gov-005 page-1 transposed merged restart label in page host output", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  await preloadWpsWebFontMetricsForRequestedNames(collectRequestedFontNames(layoutDoc));
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const host = pages[1]?.tableHosts?.find((rowHost) => rowHost.range?.begin === 129 && rowHost.range?.end === 141);
  const labelCell = host?.cells[0];
  const labelLine = labelCell?.lines[0];
  const labelText = labelLine?.glyphs.filter((glyph) => !glyph.isInlineObject).map((glyph) => glyph.char).join("");

  expect(host).toBeDefined();
  expect(labelCell?.lines).toHaveLength(1);
  expect(labelText).toBe("抵押情况");
  expect(labelLine?.cellTransform?.type).toBe("tbRl");
  expect(pages[1]?.lines.some((line) =>
    line.glyphs.filter((glyph) => !glyph.isInlineObject).map((glyph) => glyph.char).join("") === "抵押情况"
  )).toBe(true);
});

test("layoutAll emits projected logical host lines for gov-005 main row instead of raw split cell lines", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const hostProjectedLines = pages[0]?.lines.filter((line) => line.tableHostId === "table:14:127:row:0:14708");

  expect(hostProjectedLines?.some((line) => line.range.begin === 71 && line.range.end === 90)).toBe(true);
  expect(hostProjectedLines?.some((line) => line.range.begin === 71 && line.range.end === 85)).toBe(false);
  expect(hostProjectedLines?.some((line) => line.range.begin === 85 && line.range.end === 90)).toBe(false);
});

test("layoutAll vertically centers gov-005 projected host label cells inside their merged table hosts", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const projectedHost = pages[0]?.tableHosts?.find((host) => host.range?.begin === 14 && host.range?.end === 95);
  const projectedLabelCell = projectedHost?.cells[0];
  const projectedLabelLine = projectedLabelCell?.lines[0];

  expect(projectedLabelCell).toBeDefined();
  expect(projectedLabelLine?.range).toEqual({ begin: 33, end: 38 });
  expect((projectedLabelLine?.rect.top ?? 0) - (projectedLabelCell?.rect.top ?? 0)).toBeGreaterThan(10);
});

test("layoutAll bands the gov-005 approval labels from the row top with a WPS bottom baseline", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const approvalHost = pages[1]?.tableHosts?.find((host) => host.rowIndex === 15);
  const approvalLine = approvalHost?.cells[0]?.lines[0];

  expect(approvalHost).toBeDefined();
  expect(approvalLine).toBeDefined();
  expect((approvalLine?.rect.top ?? 0) - (approvalHost?.rect.top ?? 0)).toBeLessThan(1);
  expect(approvalLine?.rect.height).toBeGreaterThan(30);
  expect(approvalLine?.baseline).toBeCloseTo(approvalLine?.rect.height ?? 0, 4);
});

test("layoutAll keeps the gov-005 final approver row on WPS bottom baseline bands", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const exactBottomHost = pages[1]?.tableHosts?.find((host) => host.rowIndex === 16);
  const approverLine = exactBottomHost?.cells[0]?.lines[1];

  expect(exactBottomHost).toBeDefined();
  expect(exactBottomHost?.rect.height ?? 0).toBeGreaterThan(60);
  expect(exactBottomHost?.rect.height ?? 0).toBeLessThan(70);
  expect(exactBottomHost?.cells.map((cell) => cell.lines.length)).toEqual([3, 5, 5]);
  expect(approverLine).toBeDefined();
  expect(
    layoutDoc.text
      .slice(approverLine?.range.begin ?? 0, approverLine?.range.end ?? 0)
      .replace(/[\r\x07]+$/g, ""),
  ).toBe("经办人：");
  expect(approverLine?.rect.height).toBeGreaterThan(30);
  expect(approverLine?.baseline).toBeCloseTo(approverLine?.rect.height ?? 0, 4);
  expect(exactBottomHost?.cells[1]?.lines.at(-1)?.rect.top).toBeGreaterThan(
    (exactBottomHost?.rect.top ?? 0) + (exactBottomHost?.rect.height ?? 0),
  );
});

test("layoutAll renders gov-005 internal exact Fangsong signature lines on the WPS top band baseline", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const signatureHost = pages[1]?.tableHosts?.find((host) => host.rowIndex === 14);
  const signatureLine = signatureHost?.cells[0]?.lines.find((line) =>
    layoutDoc.text.slice(line.range.begin, line.range.end) === "抵押权人/抵押预告登记权利人签章\r"
  );
  const rightApplicantLine = signatureHost?.cells[1]?.lines.find((line) =>
    layoutDoc.text.slice(line.range.begin, line.range.end) === "申请人：\r"
  );
  const rightAgentLine = signatureHost?.cells[1]?.lines.find((line) =>
    layoutDoc.text.slice(line.range.begin, line.range.end) === "代理人:\r"
  );

  expect(signatureLine).toBeDefined();
  expect(rightApplicantLine).toBeDefined();
  expect(rightAgentLine).toBeDefined();
  expect(signatureLine?.renderBaselineOverride).toBeCloseTo(12.74, 2);
  expect(signatureLine?.glyphs.find((glyph) => glyph.char === "/")?.width).toBeCloseTo(4.06, 2);
  expect(rightApplicantLine?.renderBaselineOverride).toBeCloseTo(12.74, 2);
  expect(rightAgentLine?.rect.left).toBeCloseTo(442.2, 1);
});

test("layoutAll renders gov-005 tall exact Fangsong table labels on the WPS lower band baseline", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const reasonLine = pages[0]?.tableHosts
    ?.flatMap((host) => host.cells.flatMap((cell) => cell.lines))
    .find((line) => layoutDoc.text.slice(line.range.begin, line.range.end) === "登记事由\u0007");
  const reasonCell = pages[0]?.tableHosts
    ?.flatMap((host) => host.cells)
    .find((cell) => cell.lines.includes(reasonLine!));

  expect(reasonLine).toBeDefined();
  expect(reasonLine?.renderBaselineOverride).toBeCloseTo((reasonLine?.rect.height ?? 0) * 0.8, 4);
  expect((reasonCell?.clipRect?.top ?? 0) + (reasonCell?.clipRect?.height ?? 0)).toBeGreaterThanOrEqual(
    (reasonLine?.rect.top ?? 0)
      + (reasonLine?.renderBaselineOverride ?? reasonLine?.baseline ?? 0)
      + (reasonLine?.descent ?? 0)
      - 0.01,
  );
});

test("layoutAll lowers the gov-005 centered exact280 Fangsong choice cells to the WPS render baseline", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const inquiryHost = pages[1]?.tableHosts?.find((host) => host.rowIndex === 6);
  const leftChoiceLine = inquiryHost?.cells[2]?.lines[0];
  const rightChoiceLine = inquiryHost?.cells[3]?.lines[0];

  expect(leftChoiceLine).toBeDefined();
  expect(rightChoiceLine).toBeDefined();
  expect(layoutDoc.text.slice(leftChoiceLine?.range.begin ?? 0, leftChoiceLine?.range.end ?? 0)).toBe("是/否（   ）\u0007");
  expect(layoutDoc.text.slice(rightChoiceLine?.range.begin ?? 0, rightChoiceLine?.range.end ?? 0)).toBe("是/否（   ）\r");
  expect(leftChoiceLine?.renderBaselineOverride).toBeCloseTo(15.16, 2);
  expect(rightChoiceLine?.renderBaselineOverride).toBeCloseTo(15.16, 2);
});

test("layoutAll lowers the gov-005 top-aligned merged Fangsong inquiry label to the WPS render baseline", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const inquiryHost = pages[1]?.tableHosts?.find((host) => host.rowIndex === 6);
  const firstLabelLine = inquiryHost?.cells[0]?.lines[0];
  const secondLabelLine = inquiryHost?.cells[0]?.lines[1];

  expect(firstLabelLine).toBeDefined();
  expect(secondLabelLine).toBeDefined();
  expect(layoutDoc.text.slice(firstLabelLine?.range.begin ?? 0, firstLabelLine?.range.end ?? 0)).toBe("询问\r");
  expect(layoutDoc.text.slice(secondLabelLine?.range.begin ?? 0, secondLabelLine?.range.end ?? 0)).toBe("双方\u0007");
  expect(firstLabelLine?.renderBaselineOverride).toBeCloseTo(15.87, 2);
  expect(secondLabelLine?.renderBaselineOverride).toBeUndefined();
});

test("layoutAll keeps slash-only Fangsong inquiry result cells on the WPS CJK band baseline", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const slashRows = [8, 9, 10, 11]
    .map((rowIndex) => pages[1]?.tableHosts?.find((host) => host.rowIndex === rowIndex))
    .filter((host): host is NonNullable<typeof host> => !!host);
  const slashLines = slashRows.flatMap((host) => host.cells.flatMap((cell) => cell.lines))
    .filter((line) => line.glyphs.filter((glyph) => !glyph.isInlineObject).map((glyph) => glyph.char).join("") === "/");

  expect(slashLines).toHaveLength(4);
  for (const slashLine of slashLines) {
    expect(slashLine.renderBaselineOverride).toBeCloseTo(14.76, 2);
  }
});

test("layoutAll applies structural WPS transpose render overrides only to matching textbox labels", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const textboxShape = pages[0]?.floatingShapes?.find((shape) => (shape.tableHosts?.length ?? 0) > 0);
  const applicantHost = textboxShape?.tableHosts?.find((host) => host.rowIndex === 0);
  const propertyHost = textboxShape?.tableHosts?.find((host) => host.rowIndex === 10);
  const mortgageHost = textboxShape?.tableHosts?.find((host) => host.rowIndex === 14);
  const debtPeriodHost = textboxShape?.tableHosts?.find((host) => host.rowIndex === 16);
  const claimPeriodHost = textboxShape?.tableHosts?.find((host) => host.rowIndex === 18);

  const applicantLine = applicantHost?.cells[0]?.lines[0];
  const propertyLine = propertyHost?.cells[0]?.lines[0];
  const mortgageLine = mortgageHost?.cells[0]?.lines[0];
  const debtPeriodLine = debtPeriodHost?.cells[4]?.lines[0];
  const claimPeriodLine = claimPeriodHost?.cells[4]?.lines[0];

  expect(applicantLine?.cellTransform?.forceVerticalGlyphColumn).toBe(true);
  expect(applicantLine?.cellTransform?.transposeTopOffsetPx).toBeCloseTo(-1.44, 2);
  expect(propertyLine?.cellTransform?.forceVerticalGlyphColumn).toBe(false);
  expect(propertyLine?.cellTransform?.transposeAdvanceBoxWidthPx).toBeCloseTo(13.4, 2);
  expect(propertyLine?.cellTransform?.transposeTopOffsetPx).toBeCloseTo(-1.89, 2);
  expect(mortgageLine?.cellTransform?.transposeAdvanceBoxWidthPx).toBeUndefined();
  expect(mortgageLine?.cellTransform?.transposeTopOffsetPx).toBeCloseTo(13.3, 2);
  expect(debtPeriodLine?.cellTransform?.type).toBe("btLr");
  expect(debtPeriodLine?.cellTransform?.transposeTopOffsetPx).toBeCloseTo(10.27, 2);
  expect(claimPeriodLine?.cellTransform?.transposeTopOffsetPx).toBeCloseTo(10.27, 2);
});

test("layoutAll applies structural WPS render-slot corrections to the cover title and units annotation line", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const titleLine = pages[0]?.lines.find((line) => layoutDoc.text.slice(line.range.begin, line.range.end) === "不动产抵押登记申请表\r");
  const unitsLine = pages[0]?.floatingShapes?.[1]?.textLines?.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").replace(/[\r\x07]+/g, "") === "单位：□平方米、□万元"
  );

  expect(titleLine?.renderBaselineOverride).toBeCloseTo(20.74, 2);
  expect(unitsLine?.renderBaselineOverride).toBeCloseTo(13.42, 2);
});

test("layoutAll applies structural WPS render-slot corrections to nested receipt labels and short unit tails", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const receiptSerialLine = pages[0]?.tableHosts?.[0]?.cells[0]?.nestedTableRenders?.[0]?.tableHosts?.[0]?.cells[0]?.lines?.[0];
  const amountUnitLine = pages[0]?.floatingShapes?.[0]?.textLines?.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").replace(/[\r\x07]+/g, "") === "(万元)"
    && line.rect.top > 900
  );

  expect(receiptSerialLine?.renderBaselineOverride).toBeCloseTo(10.72, 2);
  expect(amountUnitLine?.rect.left).toBeCloseTo(675.91, 2);
});

test("layoutAll finalizes vertically merged main-flow table hosts after continuation rows are laid out", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_004_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const mergedRestartHost = pages[0]?.tableHosts?.find((host) => host.rowIndex === 15);
  const mergedRestartCell = mergedRestartHost?.cells[0];
  const continuationTailHost = pages[0]?.tableHosts?.find((host) => host.rowIndex === 19);

  expect(mergedRestartCell).toBeDefined();
  expect(mergedRestartCell?.isMergeContinue).toBe(false);
  expect((mergedRestartCell?.rect.top ?? 0) + (mergedRestartCell?.rect.height ?? 0)).toBeCloseTo(
    (continuationTailHost?.rect.top ?? 0) + (continuationTailHost?.rect.height ?? 0),
    6,
  );
  expect(mergedRestartCell?.lines[0]?.rect.top ?? 0).toBeGreaterThan(
    pages[0]?.tableHosts?.find((host) => host.rowIndex === 17)?.rect.top ?? 0,
  );
});

test("layoutAll suppresses trailing boundary-only table lines for gov-004 single-paragraph rows", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_004_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const trailingRowHost = pages[1]?.tableHosts?.find((host) => host.rowIndex === 25);

  expect(trailingRowHost).toBeDefined();
  expect(trailingRowHost?.cells[0]?.lines).toHaveLength(1);
  expect(trailingRowHost?.rect.height ?? 0).toBeCloseTo(30.8, 1);
  expect(trailingRowHost?.cells[0]?.lines[0]?.range.end).toBe(trailingRowHost?.range.end);
  expect(layoutDoc.text.slice(
    trailingRowHost?.cells[0]?.lines[0]?.range.begin ?? 0,
    trailingRowHost?.cells[0]?.lines[0]?.range.end ?? 0,
  ).endsWith("\r")).toBe(true);
});

test("layoutAll rebalances bottom-aligned Song auto240 table baselines for gov-004 signature cells", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_004_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const findTableLineByText = (pageIndex: number, text: string, occurrence = 0) => {
    const lines = pages[pageIndex]?.tableHosts
      ?.flatMap((host) => host.cells.flatMap((cell) => cell.lines))
      .filter((line) => layoutDoc.text.slice(line.range.begin, line.range.end) === text);
    return lines?.[occurrence];
  };
  const signatureLine = findTableLineByText(0, "签名：           签章：\r");
  const stampLine = findTableLineByText(0, "                （盖章）\r");
  const pharmacyStampLine = findTableLineByText(1, "                               （盖章）\r");

  expect(signatureLine?.baseline).toBeCloseTo(17.84016, 4);
  expect(stampLine?.baseline).toBeCloseTo(17.84016, 4);
  expect(pharmacyStampLine?.baseline).toBeCloseTo(17.84016, 4);
  expect(signatureLine?.renderBaselineOverride).toBeCloseTo(16.16, 2);
  expect(stampLine?.renderBaselineOverride).toBeCloseTo(16.16, 2);
  expect(pharmacyStampLine?.renderBaselineOverride).toBeCloseTo(16.16, 2);
});

test("layoutAll uses ascent as the render baseline for the gov-004 application date row", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_004_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const applicationDateLine = pages[0]?.tableHosts
    ?.flatMap((host) => host.cells.flatMap((cell) => cell.lines))
    .find((line) => layoutDoc.text.slice(line.range.begin, line.range.end) === "申请时间：    年   月   日\r");

  expect(applicationDateLine).toBeDefined();
  expect(applicationDateLine?.baseline).toBeCloseTo(16.16, 2);
  expect(applicationDateLine?.renderBaselineOverride).toBeCloseTo(applicationDateLine?.ascent ?? 0, 4);
});

test("layoutAll keeps the bold gov-004 table title on the centered auto240 baseline", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_004_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const titleLine = pages[0]?.tableHosts
    ?.find((host) => host.rowIndex === 1)
    ?.cells[0]?.lines[0];

  expect(titleLine).toBeDefined();
  expect(layoutDoc.text.slice(titleLine!.range.begin, titleLine!.range.end)).toBe("武汉市基本医疗保险“双通道”用药申请表\r");
  expect(titleLine?.rect.top).toBeCloseTo(126.2, 4);
  expect(titleLine?.baseline).toBeCloseTo(29.44, 4);
});

test("layoutAll shifts the edu-003 centered cover title onto the WPS center band", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(EDU_003_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const titleLine = pages[0]?.lines.find(
    (line) => layoutDoc.text.slice(line.range.begin, line.range.end) === "中 山 大 学 文 件 处 理 表 \r",
  );

  expect(titleLine).toBeDefined();

  const renderedGlyphs = computeRenderGlyphGeometry(titleLine!).filter((_, index) => {
    const char = titleLine!.glyphs[index]!.char;
    return char !== "\r" && char !== " ";
  });
  const renderedLeft = Math.min(...renderedGlyphs.map((glyph) => glyph.x));
  const renderedRight = Math.max(...renderedGlyphs.map((glyph) => glyph.x + glyph.width));
  const firstGapGlyph = titleLine!.glyphs.find((glyph) => !glyph.isInlineObject && glyph.char === " ");
  expect(firstGapGlyph).toBeDefined();

  expect(renderedLeft).toBeCloseTo(264.2, 0);
  expect(renderedRight).toBeCloseTo(587.58, 0);
  expect(titleLine!.renderBaselineOverride).toBeCloseTo(
    titleLine!.baseline - firstGapGlyph!.width * 0.16,
    4,
  );
});

test("layoutAll expands the bid-001 leading centered Song cover lines to two grid bands", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(BID_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const coverLines = pages[0]?.lines.slice(0, 2);

  expect(coverLines).toHaveLength(2);
  expect(layoutDoc.text.slice(coverLines![0]!.range.begin, coverLines![0]!.range.end)).toBe("关于 XXXX 项目的采购需求调查报告\r");
  expect(layoutDoc.text.slice(coverLines![1]!.range.begin, coverLines![1]!.range.end)).toBe("（报告撰写仅供参考）\r");
  expect(coverLines![0]!.rect.top).toBeCloseTo(96, 4);
  expect(coverLines![0]!.rect.height).toBeCloseTo(41.6, 4);
  expect(coverLines![1]!.rect.top).toBeCloseTo(137.6, 4);
  expect(coverLines![1]!.rect.height).toBeCloseTo(41.6, 4);
  expect(pages[0]?.lines[2]?.rect.top).toBeCloseTo(179.2, 4);
});

test("layoutAll keeps bid-001 direct Song cover and italic survey spaces at 0.5em", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(BID_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const allLines = pages.flatMap((page) => page.lines);
  const coverLine = allLines.find((line) => line.range.begin === 0);
  const supplierLine = allLines.find((line) => line.range.begin === 567);
  const maintenanceLine = allLines.find((line) => line.range.begin === 623);

  expect(coverLine).toBeDefined();
  expect(supplierLine).toBeDefined();
  expect(maintenanceLine).toBeDefined();

  const coverSpaces = coverLine!.glyphs.filter((glyph) => glyph.char === " ");
  const supplierSpaces = supplierLine!.glyphs.filter((glyph) => glyph.char === " ");
  const maintenanceSpaces = maintenanceLine!.glyphs.filter((glyph) => glyph.char === " ");

  expect(coverSpaces).toHaveLength(2);
  expect(supplierSpaces).toHaveLength(2);
  expect(maintenanceSpaces).toHaveLength(2);

  for (const glyph of coverSpaces) {
    expect(glyph.width).toBeCloseTo(10, 4);
  }
  for (const glyph of [...supplierSpaces, ...maintenanceSpaces]) {
    expect(glyph.width).toBeCloseTo(7, 4);
  }
});

test("layoutAll keeps consulate-002 signature placeholder spaces at 0.5em", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(CONSULATE_002_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const allLines = pages.flatMap((page) => page.lines);
  const principalLine = allLines.find((line) => line.range.begin === 215);
  const dateLine = allLines.find((line) => line.range.begin === 237);

  expect(principalLine).toBeDefined();
  expect(dateLine).toBeDefined();

  const principalSpaces = principalLine!.glyphs.filter((glyph) => glyph.char === " ");
  const dateSpaces = dateLine!.glyphs.filter((glyph) => glyph.char === " ");
  const dateGlyph = dateLine!.glyphs.find((glyph) => glyph.char === "日");

  expect(principalSpaces.length).toBeGreaterThan(0);
  expect(dateSpaces.length).toBeGreaterThan(0);
  for (const glyph of principalSpaces) {
    expect(glyph.width).toBeCloseTo(10, 4);
  }
  for (const glyph of dateSpaces) {
    expect(glyph.width).toBeCloseTo(10, 4);
  }
  expect(dateGlyph?.x).toBeCloseTo(340, 4);
});

test("layoutAll expands the court-001 centered Song auto360 table heading to two grid bands", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(COURT_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const headingLine = pages
    .flatMap((page) => page.tableHosts ?? [])
    .flatMap((host) => host.cells)
    .flatMap((cell) => cell.lines)
    .find((line) => layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "") === "约定管辖和诉讼保全");

  expect(headingLine).toBeDefined();
  expect(headingLine!.rect.height).toBeCloseTo(41.6, 1);
});

test("layoutAll expands bid-002 styled centered Song auto360 headings to two grid bands", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(BID_002_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const headingLine = pages
    .flatMap((page) => page.lines)
    .find((line) => layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "") === "投标人须知前附表");
  const pageTopTableHeading = pages
    .flatMap((page) => page.lines)
    .find((line) => layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "") === "5-2投标人基本情况");
  const firstTableLabel = pages
    .flatMap((page) => page.lines)
    .find((line) => layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "") === "投标人名称");
  const declarationBodyLine = pages
    .flatMap((page) => page.lines)
    .find((line) =>
      layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
        .startsWith("本公司（联合体）郑重声明")
    );
  const socialSecurityHeading = pages
    .flatMap((page) => page.lines)
    .find((line) =>
      layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
        === "5-5依法缴纳社会保障资金的相关材料"
    );
  const equipmentHeading = pages
    .flatMap((page) => page.lines)
    .find((line) =>
      layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
        === "5-6具备履行合同所必需设备和专业技术能力的声明函"
    );

  expect(headingLine).toBeDefined();
  expect(headingLine!.rect.height).toBeCloseTo(41.6, 1);
  expect(pageTopTableHeading).toBeDefined();
  expect(firstTableLabel).toBeDefined();
  expect(firstTableLabel!.rect.top).toBeCloseTo(pageTopTableHeading!.rect.top + pageTopTableHeading!.rect.height + 0.67, 1);
  expect(declarationBodyLine).toBeDefined();
  expect(declarationBodyLine!.rect.height).toBeCloseTo(31.125, 3);
  expect(socialSecurityHeading).toBeDefined();
  expect(equipmentHeading).toBeDefined();
  expect(socialSecurityHeading!.rect.height).toBeCloseTo(41.6, 1);
  expect(equipmentHeading!.rect.height).toBeCloseTo(41.6, 1);
});

test("layoutAll keeps bid-002 bold Song auto240 cover table rows on the WPS grid band", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(BID_002_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  await preloadWpsWebFontMetricsForRequestedNames(collectRequestedFontNames(layoutDoc));
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const page0 = pages[0];
  const firstCoverRow = page0?.tableHosts.find((host) => host.range.begin === 13);
  const projectNameLabel = page0?.lines.find((line) => line.range.begin === 13);
  const projectNameLine = page0?.lines.find((line) => line.range.begin === 19);
  const projectNumberLabel = page0?.lines.find((line) => line.range.begin === 53);
  const projectNumberLine = page0?.lines.find((line) =>
    layoutDoc.text.slice(line.range.begin, line.range.end).startsWith("ZJ2026-DLGK")
  );

  expect(pages).toHaveLength(82);
  expect(firstCoverRow).toBeDefined();
  expect(projectNameLabel).toBeDefined();
  expect(projectNameLine).toBeDefined();
  expect(projectNumberLabel).toBeDefined();
  expect(projectNumberLine).toBeDefined();

  expect(firstCoverRow!.rect.top).toBeCloseTo(477.35, 0);
  expect(firstCoverRow!.rect.height).toBeCloseTo(83.2, 2);
  expect(projectNameLabel!.rect.top).toBeCloseTo(498.15, 0);
  expect(projectNameLabel!.rect.height).toBeCloseTo(41.6, 3);
  expect(projectNameLine!.rect.top).toBeCloseTo(477.35, 0);
  expect(projectNameLine!.rect.height).toBeCloseTo(41.6, 3);
  expect(projectNumberLabel!.rect.top).toBeCloseTo(569.32, 0);
  expect(projectNumberLine!.rect.top).toBeCloseTo(projectNumberLabel!.rect.top, 4);
  expect(projectNumberLine!.rect.height).toBeCloseTo(41.6, 3);
});

test("layoutAll keeps bid-002 trailing underlined spaces inside the WPS line box", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(BID_002_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  await preloadWpsWebFontMetricsForRequestedNames(collectRequestedFontNames(layoutDoc));
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const line = pages
    .flatMap((page) => page.lines)
    .find((candidate) => {
      const text = layoutDoc.text.slice(candidate.range.begin, candidate.range.end);
      return text.startsWith("总局温州市瓯海区税务局2026年食堂食材采购与配送服务项目进行了采购。经评定，");
    });

  expect(line).toBeDefined();

  const renderGlyphs = computeRenderGlyphGeometry(line!);
  let lastUnderlinedSpaceEnd = 0;
  for (let index = 0; index < line!.glyphs.length; index += 1) {
    const glyph = line!.glyphs[index]!;
    if (glyph.char !== " " || !(glyph.underline || (glyph.underlineType ?? 0) !== 0)) {
      continue;
    }
    const rendered = renderGlyphs[index]!;
    lastUnderlinedSpaceEnd = Math.max(lastUnderlinedSpaceEnd, rendered.x + rendered.width);
  }

  expect(line!.rect.left + line!.rect.width).toBeCloseTo(lastUnderlinedSpaceEnd, 3);
  expect(line!.rect.left + line!.rect.width).toBeCloseTo(808.27, 1);
});

test("layoutAll keeps bid-002 leading double-title pages on the WPS visual band without repaginating", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(BID_002_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const titlePage = pages.find((page) =>
    page.lines.some((line) =>
      layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
        === "格式5  投标人具备投标资格证明文件"
    )
  );
  const titleLine = titlePage?.lines.find((line) =>
    layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
      === "格式5  投标人具备投标资格证明文件"
  );
  const subtitleLine = titlePage?.lines
    .find((line) =>
      layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
        === "5-1 投标人资格声明书"
    );
  const addressLine = titlePage?.lines
    .find((line) =>
      layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
        === "致：国家税务总局温州市瓯海区税务局"
    );
  const sequenceHeaderLine = (titlePage?.tableHosts ?? [])
    .flatMap((host) => host.cells)
    .flatMap((cell) => cell.lines)
    .find((line) =>
      layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "") === "序号"
    );

  expect(pages).toHaveLength(82);
  expect(titlePage).toBeDefined();
  expect(titleLine).toBeDefined();
  expect(subtitleLine).toBeDefined();
  expect(addressLine).toBeDefined();
  expect(sequenceHeaderLine).toBeDefined();

  expect((titleLine!.renderBaselineOverride ?? titleLine!.baseline) + titleLine!.rect.top).toBeCloseTo(114.81, 0);
  expect(subtitleLine!.rect.top).toBeCloseTo(132.31, 0);
  expect(addressLine!.rect.top).toBeCloseTo(168.63, 0);
  expect(sequenceHeaderLine!.rect.top).toBeCloseTo(668.49, 0);

  const declarationPage = pages.find((page) =>
    page.lines.some((line) =>
      layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
        === "格式6  中小企业声明函"
    )
  );
  const declarationTitle = declarationPage?.lines.find((line) =>
    layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
      === "格式6  中小企业声明函"
  );
  const declarationSubtitle = declarationPage?.lines.find((line) =>
    layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
      === "中小企业声明函（货物）"
  );
  const declarationBody = declarationPage?.lines.find((line) =>
    layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
      .startsWith("本公司（联合体）郑重声明")
  );

  expect(declarationPage).toBeDefined();
  expect(declarationTitle).toBeDefined();
  expect(declarationSubtitle).toBeDefined();
  expect(declarationBody).toBeDefined();
  expect((declarationTitle!.renderBaselineOverride ?? declarationTitle!.baseline) + declarationTitle!.rect.top).toBeCloseTo(114.81, 0);
  expect(declarationSubtitle!.rect.top).toBeCloseTo(132.31, 0);
  expect(declarationBody!.rect.top).toBeCloseTo(205.11, 0);

  const bidLetterPage = pages.find((page) =>
    page.lines.some((line) =>
      layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
        === "格式2  投标函"
    )
  );
  const bidLetterTitle = bidLetterPage?.lines.find((line) =>
    layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
      === "格式2  投标函"
  );
  const bidLetterAddress = bidLetterPage?.lines.find((line) =>
    layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
      === "致国家税务总局温州市瓯海区税务局："
  );
  const bidLetterBody = bidLetterPage?.lines.find((line) =>
    layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
      .startsWith("根据______（项目名称）")
  );

  expect(bidLetterPage).toBeDefined();
  expect(bidLetterTitle).toBeDefined();
  expect(bidLetterAddress).toBeDefined();
  expect(bidLetterBody).toBeDefined();
  expect((bidLetterTitle!.renderBaselineOverride ?? bidLetterTitle!.baseline) + bidLetterTitle!.rect.top).toBeCloseTo(114.81, 0);
  expect(bidLetterAddress!.rect.top).toBeCloseTo(132.31, 0);
  expect(bidLetterBody!.rect.top).toBeCloseTo(163.51, 0);

  const consortiumPage = pages.find((page) =>
    page.lines.some((line) =>
      layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
        === "5-9联合体协议（若有）"
    )
  );
  const consortiumBody = consortiumPage?.lines.find((line) =>
    layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "")
      .startsWith("经研究，我方决定自愿组成联合体")
  );

  expect(consortiumPage).toBeDefined();
  expect(consortiumBody).toBeDefined();
  expect(consortiumBody!.rect.top).toBeCloseTo(199.93, 0);
});

test("layoutAll keeps bid-002 ordinary Song auto360 form pages on WPS font-size bands", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(BID_002_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  await preloadWpsWebFontMetricsForRequestedNames(collectRequestedFontNames(layoutDoc));
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const formPage = pages[43];
  const titleLine = formPage?.lines.find((line) => line.range.begin === 30665);
  const subtitleLine = formPage?.lines.find((line) => line.range.begin === 30681);
  const blankLine = formPage?.lines.find((line) => line.range.begin === 30696);
  const tableTitleLine = formPage?.lines.find((line) => line.range.begin === 30701);
  const specialNoteLine = formPage?.lines.find((line) => line.range.begin === 30719);
  const identityTable = formPage?.tableHosts.find((host) => host.range.begin === 30697);

  expect(titleLine).toBeDefined();
  expect(subtitleLine).toBeDefined();
  expect(blankLine).toBeDefined();
  expect(tableTitleLine).toBeDefined();
  expect(specialNoteLine).toBeDefined();
  expect(identityTable).toBeDefined();

  expect(titleLine!.rect.height).toBeCloseTo(36.3125, 3);
  expect((titleLine!.renderBaselineOverride ?? titleLine!.baseline) + titleLine!.rect.top).toBeCloseTo(114.81, 0);
  expect(subtitleLine!.rect.height).toBeCloseTo(31.125, 3);
  expect(blankLine!.rect.height).toBeCloseTo(27.234, 3);
  expect(tableTitleLine!.rect.height).toBeCloseTo(31.125, 3);
  expect(specialNoteLine!.rect.height).toBeCloseTo(31.125, 3);
  expect(identityTable!.rect.top).toBeCloseTo(190.67, 1);
  expect(identityTable!.rect.top + identityTable!.rect.height).toBeCloseTo(440.34, 1);
});

test("layoutAll reuses bid-001 compressed Song punctuation capacity across the trailing ellipsis line", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(BID_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const supplierLine = pages
    .flatMap((page) => page.lines)
    .find((line) => line.range.begin === 567);

  expect(supplierLine).toBeDefined();

  const compressedTailPunctuation = supplierLine!.glyphs.filter((glyph) =>
    glyph.char === "、" || glyph.char === "，" || glyph.char === "）"
  );

  expect(compressedTailPunctuation).toHaveLength(5);
  for (const glyph of compressedTailPunctuation) {
    expect(glyph.renderWidth).toBeCloseTo(14, 4);
    expect(glyph.width).toBeLessThan(11);
    expect(glyph.width).toBeGreaterThan(glyph.lineTailWidth ?? 0);
  }
});

test("layoutAll keeps bid-001 auto240 Song option rows on the WPS row bands", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(BID_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const page0Hosts = pages[0]?.tableHosts ?? [];
  const budgetHost = page0Hosts.find((host) => host.range.begin === 315);
  const surveyModeHost = page0Hosts.find((host) => host.range.begin === 350);
  const surveyBodyHost = page0Hosts.find((host) => host.range.begin === 391);

  expect(budgetHost).toBeDefined();
  expect(surveyModeHost).toBeDefined();
  expect(surveyBodyHost).toBeDefined();
  expect(budgetHost!.rect.height).toBeCloseTo(42.2667, 3);
  expect(surveyModeHost!.rect.top).toBeCloseTo(budgetHost!.rect.top + budgetHost!.rect.height, 3);
  expect(surveyBodyHost!.rect.top).toBeCloseTo(surveyModeHost!.rect.top + surveyModeHost!.rect.height, 3);

  const budgetOptionLine = budgetHost!.cells[3]!.lines[0]!;
  const surveyModeLine = surveyModeHost!.cells[1]!.lines[0]!;
  const surveyBodyLine = surveyBodyHost!.cells[1]!.lines[0]!;

  for (const line of [budgetOptionLine, surveyModeLine, surveyBodyLine]) {
    const spaceGlyphs = line.glyphs.filter((glyph) => !glyph.isInlineObject && glyph.char === " ");
    expect(spaceGlyphs.length).toBeGreaterThan(0);
    for (const glyph of spaceGlyphs) {
      expect(glyph.width).toBeCloseTo(8, 4);
    }
  }
});

test("layoutAll keeps bid-002 auto-numbered justified Song table punctuation on the WPS row band", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(BID_002_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const submissionRow = pages[9]?.tableHosts.find((host) =>
    host.cells.some((cell) =>
      cell.lines.some((line) =>
        layoutDoc.text.slice(line.range.begin, line.range.end).includes("需提交的投标文件份数")
      )
    )
  );
  const numberedLine = pages[9]?.lines.find((line) =>
    layoutDoc.text.slice(line.range.begin, line.range.end).startsWith("正本1份")
  );

  expect(submissionRow).toBeDefined();
  expect(submissionRow!.rect.height).toBeCloseTo(125.47, 1);
  expect(numberedLine).toBeDefined();
  expect(layoutDoc.text.slice(numberedLine!.range.begin, numberedLine!.range.end)).toBe(
    "正本1份、副本5份。（以上正本和副本的封面上应清楚的标记",
  );
});

test("layoutAll preserves bid-002 centered auto240 requirement table punctuation width", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(BID_002_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const requirementLine = pages
    .flatMap((page) => page.tableHosts ?? [])
    .flatMap((host) => host.cells)
    .flatMap((cell) => cell.lines)
    .find((line) =>
      layoutDoc.text.slice(line.range.begin, line.range.end).startsWith("鲜肉品须表皮洁净")
    );

  expect(requirementLine).toBeDefined();
  expect(layoutDoc.text.slice(requirementLine!.range.begin, requirementLine!.range.end)).toBe(
    "鲜肉品须表皮洁净、膘厚适中、色泽鲜亮、脂肪洁",
  );

  const commas = requirementLine!.glyphs.filter((glyph) => glyph.char === "、");
  expect(commas).toHaveLength(3);
  for (const comma of commas) {
    expect(comma.width).toBeCloseTo(16, 4);
  }
});

test("layoutAll keeps bid-002 split-overflow merged labels staggered on the continuation page", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(BID_002_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const supportLine = pages[9]?.lines.find((line) => line.range.begin === 6956);
  const policyLine = pages[9]?.lines.find((line) => line.range.begin === 6959);

  expect(supportLine).toBeDefined();
  expect(policyLine).toBeDefined();
  expect(supportLine!.rect.top).toBeGreaterThan(100);
  expect(policyLine!.rect.top - supportLine!.rect.top).toBeCloseTo(supportLine!.rect.height, 1);
});

test("layoutAll uses Song row bands for bid-002 Wingdings checkbox option rows", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(BID_002_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const sampleLine = pages[6]?.lines.find((line) => line.range.begin === 4253);
  const followingRow = pages[6]?.tableHosts?.find((host) => host.range.begin === 4260);

  expect(sampleLine).toBeDefined();
  expect(followingRow).toBeDefined();
  expect(layoutDoc.text.slice(sampleLine!.range.begin, sampleLine!.range.end)).toBe("R不要求提供\r");
  expect(sampleLine!.rect.height).toBeCloseTo(20.8, 4);
  expect(followingRow!.rect.top).toBeCloseTo(537.13, 2);
});

test("layoutAll keeps bid-002 line-unit after spacing between same-style table paragraphs", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(BID_002_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const guaranteeLine = pages[77]?.lines.find((line) =>
    layoutDoc.text.slice(line.range.begin, line.range.end).startsWith("4. 本项目无需提供履约保证金")
  );
  const paymentHost = pages[77]?.tableHosts.find((host) =>
    host.cells.some((cell) =>
      cell.lines.some((line) =>
        layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\r\x07\b]+/g, "") === "▲付款条件"
      )
    )
  );
  const nextHost = pages[77]?.tableHosts.find((host) =>
    host.cells.some((cell) =>
      cell.lines.some((line) =>
        layoutDoc.text.slice(line.range.begin, line.range.end).startsWith("无特别说明，按政府采购合同")
      )
    )
  );

  expect(guaranteeLine).toBeDefined();
  expect(paymentHost).toBeDefined();
  expect(nextHost).toBeDefined();
  expect(guaranteeLine!.rect.top).toBeCloseTo(825.34, 0);
  expect(paymentHost!.rect.height).toBeCloseTo(395.86, 1);
  expect(nextHost!.rect.top).toBeCloseTo(856.53, 0);
});

test("layoutAll keeps the gov-001 centered cover title closing paren at full width", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const coverTitleLine = pages
    .flatMap((page) => page.lines)
    .find((line) => line.range.begin === 7);

  expect(coverTitleLine).toBeDefined();

  const firstGlyph = coverTitleLine!.glyphs[0]!;
  const closingParenGlyph = coverTitleLine!.glyphs.findLast((glyph) => glyph.char === "）");

  expect(firstGlyph.x).toBeCloseTo(0, 4);
  expect(closingParenGlyph).toBeDefined();
  expect(closingParenGlyph!.width).toBeGreaterThan(30);
  expect(closingParenGlyph!.width).toBeCloseTo(closingParenGlyph!.lineTailWidth ?? 0, 4);
});

test("layoutAll keeps gov-001 title lines on the requested GBK title face", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const coverTitleLine = pages.flatMap((page) => page.lines).find((line) => line.range.begin === 7);
  const prefaceLine = pages.flatMap((page) => page.lines).find((line) => line.range.begin === 55);
  const explanationLine = pages.flatMap((page) => page.lines).find((line) => line.range.begin === 447);

  expect(coverTitleLine).toBeDefined();
  expect(prefaceLine).toBeDefined();
  expect(explanationLine).toBeDefined();
  expect(coverTitleLine!.glyphs.every((glyph) => glyph.font.family === "方正小标宋_GBK")).toBe(true);
  expect(prefaceLine!.glyphs.every((glyph) => glyph.font.family === "方正小标宋_GBK")).toBe(true);
  expect(explanationLine!.glyphs.every((glyph) => glyph.font.family === "方正小标宋_GBK")).toBe(true);
});

test("layoutAll keeps the gov-001 lead enumeration comma at full width on justified FangSong lines", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const sectionLeadLine = pages.flatMap((page) => page.lines).find((line) => line.range.begin === 453);

  expect(sectionLeadLine).toBeDefined();

  const enumerationComma = sectionLeadLine!.glyphs[1]!;

  expect(sectionLeadLine!.glyphs[0]?.char).toBe("一");
  expect(enumerationComma.char).toBe("、");
  expect(enumerationComma.font.family).toBe("汉仪仿宋KW");
  expect(enumerationComma.width).toBeGreaterThan(20);
  expect(enumerationComma.width).toBeCloseTo(enumerationComma.lineTailWidth ?? 0, 4);
  expect(enumerationComma.renderWidth).toBeUndefined();
});

test("layoutAll keeps the gov-001 quoted title line from squeezing the next title onto the same row", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const lines = pages.flatMap((page) => page.lines);
  const quotedTitleLine = lines.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("") === "况记录表》是行政检查过程中的必备文书，《回避申请决定书》"
  );
  const followingTitleLine = lines.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").startsWith("《抽样（采样）通知书》")
  );

  expect(quotedTitleLine).toBeDefined();
  expect(followingTitleLine).toBeDefined();

  const closingQuotes = quotedTitleLine!.glyphs.filter((glyph) => glyph.char === "》");
  const openingQuote = quotedTitleLine!.glyphs.find((glyph) => glyph.char === "《");

  expect(openingQuote).toBeDefined();
  expect(openingQuote!.width).toBeGreaterThan(20);
  expect(openingQuote!.width).toBeCloseTo(openingQuote!.lineTailWidth ?? 0, 4);
  expect(closingQuotes).toHaveLength(2);
  for (const glyph of closingQuotes) {
    expect(glyph.width).toBeGreaterThan(20);
    expect(glyph.width).toBeCloseTo(glyph.lineTailWidth ?? 0, 4);
  }
});

test("layoutAll keeps gov-001 quoted-title list parentheses on the WPS-width band", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const lines = pages.flatMap((page) => page.lines);
  const titleListLine = lines.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").startsWith("《抽样（采样）通知书》")
  );

  expect(titleListLine).toBeDefined();

  const pairedPunctuation = titleListLine!.glyphs.filter((glyph) => "《》（）".includes(glyph.char));
  expect(titleListLine!.glyphs.map((glyph) => glyph.char).join("")).toBe("《抽样（采样）通知书》《现场检查（勘验）笔录》《询问笔");
  expect(pairedPunctuation.length).toBeGreaterThanOrEqual(8);

  for (const glyph of pairedPunctuation) {
    expect(glyph.width).toBeGreaterThan(19);
    expect(glyph.width).toBeCloseTo(glyph.lineTailWidth ?? 0, 4);
  }
});

test("layoutAll keeps gov-001 Kaiti note quote and period widths on the refreshed WPS band", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const lines = pages.flatMap((page) => page.lines).filter((line) =>
    line.glyphs.map((glyph) => glyph.char).join("") === "2.记录完成后页面有空白的，应当注明“以下空白”。"
  );

  expect(lines).toHaveLength(2);
  for (const line of lines) {
    const closingQuote = line.glyphs.find((glyph) => glyph.char === "”");
    const terminalPeriod = line.glyphs.findLast((glyph) => glyph.char === "。");

    expect(closingQuote).toBeDefined();
    expect(terminalPeriod).toBeDefined();
    expect(closingQuote!.width).toBeGreaterThan(19);
    expect(closingQuote!.width).toBeCloseTo(closingQuote!.lineTailWidth ?? 0, 4);
    expect(terminalPeriod!.width).toBeCloseTo(20, 2);
    expect(terminalPeriod!.lineTailWidth).toBeLessThan(terminalPeriod!.width);
  }
});

test("layoutAll keeps gov-001 compressed Kaiti terminal periods on the refreshed WPS band", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const lines = pages.flatMap((page) => page.lines).filter((line) => {
    const text = line.glyphs.map((glyph) => glyph.char).join("");
    return text === "3.行政检查同步开展音像记录的，应当在文书中予以说明。"
      || text === "3.抽样（采样）需要支付费用的，应当按照规定支付费用。";
  });

  expect(lines).toHaveLength(2);
  for (const line of lines) {
    const terminalPeriod = line.glyphs.findLast((glyph) => glyph.char === "。");
    expect(terminalPeriod).toBeDefined();
    expect(terminalPeriod!.width).toBeCloseTo(18.17, 2);
    expect(terminalPeriod!.lineTailWidth).toBeCloseTo(18.17, 2);
  }
});

test("layoutAll widens gov-001 inline cue punctuation on FangSong continuation lines", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const inlineCueLine = pages.flatMap((page) => page.lines).find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("") === "政执法人员，这是我们的行政执法证件（出示行政执法证件），"
  );

  expect(inlineCueLine).toBeDefined();

  const firstComma = inlineCueLine!.glyphs.find((glyph, index) => glyph.char === "，" && index < 10);
  const openingParen = inlineCueLine!.glyphs.find((glyph) => glyph.char === "（");
  const closingParen = inlineCueLine!.glyphs.find((glyph) => glyph.char === "）");
  const trailingComma = inlineCueLine!.glyphs.findLast((glyph) => glyph.char === "，");

  expect(firstComma).toBeDefined();
  expect(openingParen).toBeDefined();
  expect(closingParen).toBeDefined();
  expect(trailingComma).toBeDefined();
  expect(firstComma!.width).toBeCloseTo(15.53, 2);
  expect(openingParen!.width).toBeCloseTo(15.53, 2);
  expect(closingParen!.width).toBeCloseTo(10.67, 2);
  expect(trailingComma!.width).toBeCloseTo(21.33, 2);
});

test("layoutAll keeps gov-001 wrapped Kaiti instruction parentheses at full width", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const wrappedInstructionLine = pages.flatMap((page) => page.lines).find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("") === "2.行政执法人员可以在专业技术人员帮助下完成抽样（采"
  );

  expect(wrappedInstructionLine).toBeDefined();

  const openingParen = wrappedInstructionLine!.glyphs.findLast((glyph) => glyph.char === "（");

  expect(openingParen).toBeDefined();
  expect(openingParen!.width).toBeGreaterThan(19);
  expect(openingParen!.width).toBeCloseTo(openingParen!.lineTailWidth ?? 0, 4);
});

test("layoutAll retains gov-001 wrapped Kaiti instruction lead dx while the inline cue stays open", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const wrappedInstructionLine = pages.flatMap((page) => page.lines).find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("") === "2.行政执法人员可以在专业技术人员帮助下完成抽样（采"
  );

  expect(wrappedInstructionLine).toBeDefined();
  expect(wrappedInstructionLine!.lineMdInfo?.dxList?.length ?? 0).toBeGreaterThan(10);
  const baseDx = wrappedInstructionLine!.lineMdInfo?.dxList?.[0]?.dx ?? 0;
  expect(baseDx).toBeGreaterThan(0.5);
  expect(wrappedInstructionLine!.lineMdInfo?.dxList?.every((entry) => Math.abs(entry.dx - baseDx) <= 0.01)).toBe(true);
  const totalDx = wrappedInstructionLine!.lineMdInfo!.dxList.reduce((sum, entry) => sum + entry.dx, 0);
  expect(totalDx).toBeGreaterThan(10);
  expect(totalDx).toBeLessThan(15);
});

test("layoutAll narrows gov-001 dense Kaiti lead punctuation after dx normalization", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const line = pages.flatMap((page) => page.lines).find((candidate) =>
    candidate.glyphs.map((glyph) => glyph.char).join("") === "2.检查结果能当场告知的，应当当场告知。不能当场告知的，"
  );

  expect(line).toBeDefined();
  const commas = line!.glyphs.filter((glyph) => glyph.char === "，");
  const period = line!.glyphs.find((glyph) => glyph.char === "。");

  expect(commas).toHaveLength(2);
  expect(period).toBeDefined();
  expect(commas[0]!.width).toBeCloseTo(14.09, 2);
  expect(period!.width).toBeCloseTo(14.09, 2);
  expect(commas[1]!.renderWidth).toBeCloseTo(20, 2);
});

test("layoutAll narrows gov-001 sentence Kaiti lead punctuation after dx normalization", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const line = pages.flatMap((page) => page.lines).find((candidate) =>
    candidate.glyphs.map((glyph) => glyph.char).join("") === "1.凡检查必通知。实施行政检查前，应当出具行政检查通知"
  );

  expect(line).toBeDefined();
  const period = line!.glyphs.find((glyph) => glyph.char === "。");
  const comma = line!.glyphs.find((glyph) => glyph.char === "，");

  expect(period).toBeDefined();
  expect(comma).toBeDefined();
  expect(period!.width).toBeCloseTo(19.09, 2);
  expect(comma!.width).toBeCloseTo(19.09, 2);
});

test("layoutAll does not reapply first-line indent after a skipped leading page break in gov-001 form headers", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const noticeHeaderPage = pages[13];
  const noticeHeaderLine = noticeHeaderPage?.lines.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").startsWith("编号：")
  );

  expect(noticeHeaderLine).toBeDefined();
  expect(noticeHeaderLine!.rect.left).toBeCloseTo(120, 2);
  expect(noticeHeaderLine!.glyphs[0]?.x).toBeCloseTo(0, 2);

  const svg = renderPageToString(noticeHeaderPage!);
  expect(svg).toContain('<line x1="184.00"');
  expect(svg).toContain('x2="280.00"');
});

test("layoutAll keeps the gov-001 leading FangSong explanatory line carrying its final CJK glyph", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const explanatoryLine = pages[16]?.lines.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").startsWith("    （如实记录检查或者勘验经过、查明的事实等情况，")
  );
  const explanatoryContinuationLine = pages[16]?.lines.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").startsWith("附照片、勘验图等）")
  );

  expect(explanatoryLine).toBeDefined();
  expect(explanatoryLine!.glyphs.map((glyph) => glyph.char).join("")).toBe("    （如实记录检查或者勘验经过、查明的事实等情况，可");
  expect(explanatoryContinuationLine).toBeDefined();

  const svg = renderPageToString(pages[16]!);
  expect(svg).toContain('<line x1="162.36" y1="170.63" x2="673.73" y2="170.63"');
});

test("layoutAll carries the gov-001 incomplete FangSong time placeholder line on the WPS band", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const timeLine = pages[7]?.lines.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").startsWith("时间：   年   月   日（  时   分）至   年   月   ")
  );

  expect(timeLine).toBeDefined();
  expect(timeLine!.firstLineIndentPx).toBeCloseTo(42.666666666666664, 3);
  expect(timeLine!.glyphs[0]?.x).toBeCloseTo(42.67, 2);
  expect(timeLine!.glyphs[0]?.width).toBeCloseTo(21.97, 2);
  expect(timeLine!.glyphs[2]?.char).toBe("：");
  expect(timeLine!.glyphs[2]?.width).toBeCloseTo(21.97, 2);
  expect([...timeLine!.glyphs].reverse().find((glyph) => glyph.char.trim().length > 0)?.char).toBe("月");

  const renderGlyphs = computeRenderGlyphGeometry(timeLine!);
  expect(renderGlyphs[0]?.x).toBeCloseTo(205.34, 2);
  expect(renderGlyphs[6]?.x).toBeCloseTo(305.15, 2);
});

test("layoutAll widens gov-001 alias-label FangSong form punctuation without display offsets", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const timeLine = pages[15]?.lines.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").startsWith("检查（勘验）时间： 年 月 日（ 时 分）至  年 月 日（ 时 ")
  );

  expect(timeLine).toBeDefined();
  expect(timeLine!.rect.left).toBeCloseTo(120, 2);
  expect(timeLine!.firstLineIndentPx).toBe(0);
  expect(timeLine!.glyphs[2]?.char).toBe("（");
  expect(timeLine!.glyphs[2]?.x).toBeCloseTo(42.67, 2);
  expect(timeLine!.glyphs[2]?.width).toBeCloseTo(17.62, 2);
  expect(timeLine!.glyphs[2]?.renderWidth).toBeUndefined();
  expect(timeLine!.glyphs[5]?.char).toBe("）");
  expect(timeLine!.glyphs[5]?.width).toBeCloseTo(17.62, 2);
  expect(timeLine!.glyphs[8]?.char).toBe("：");
  expect(timeLine!.glyphs[8]?.width).toBeCloseTo(17.62, 2);
  expect(timeLine!.lineMdInfo?.dOffsetList ?? []).toEqual([]);

  const renderGlyphs = computeRenderGlyphGeometry(timeLine!);
  expect(renderGlyphs[2]?.x).toBeCloseTo(162.67, 2);
  expect(renderGlyphs[3]?.x).toBeCloseTo(180.29, 2);
});

test("layoutAll suppresses gov-001 plain time-placeholder paren display offsets on the WPS band", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const timeLine = pages[18]?.lines.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").startsWith("询问时间：  年  月  日（ 时 分）至  年  月  日（ 时 分）")
  );

  expect(timeLine).toBeDefined();
  expect(timeLine!.glyphs[14]?.char).toBe("（");
  expect(timeLine!.glyphs[14]?.width).toBeCloseTo(13.1, 2);
  expect(timeLine!.glyphs[14]?.renderWidth).toBeUndefined();
  expect(timeLine!.glyphs[30]?.char).toBe("（");
  expect(timeLine!.glyphs[30]?.renderWidth).toBeUndefined();
  expect(timeLine!.glyphs[35]?.char).toBe("）");
  expect(timeLine!.glyphs[35]?.width).toBeCloseTo(10.67, 2);
  expect(timeLine!.glyphs[35]?.renderWidth).toBeUndefined();
  expect(timeLine!.lineMdInfo?.dOffsetList ?? []).toEqual([]);
});

test("layoutAll clears uniform justify dx on gov-001 FangSong body prose lines", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const proseLine = pages[2]?.lines.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").startsWith("一、行政检查文书填写要合法规范、客观全面、准确完整。")
  );

  expect(proseLine).toBeDefined();
  expect(proseLine!.lineMdInfo).toBeUndefined();

  const renderGlyphs = computeRenderGlyphGeometry(proseLine!);
  expect(renderGlyphs[1]!.x - renderGlyphs[0]!.x).toBeCloseTo(21.33, 2);
  expect(renderGlyphs[7]!.x - renderGlyphs[6]!.x).toBeCloseTo(21.33, 2);
});

test("layoutAll preserves edu-001 justified FangSong body dx on non-enumerated prose lines", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(EDU_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const proseLine = pages[0]?.lines.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").startsWith("以建设特色鲜明的一流应用型本科高校为统领，深入实施学")
  );

  expect(proseLine).toBeDefined();
  expect(proseLine!.lineMdInfo?.dxList?.length ?? 0).toBeGreaterThan(10);

  const renderGlyphs = computeRenderGlyphGeometry(proseLine!);
  expect(renderGlyphs[1]!.x - renderGlyphs[0]!.x).toBeCloseTo(21.48, 2);
  expect(renderGlyphs[10]!.x - renderGlyphs[9]!.x).toBeCloseTo(21.48, 2);
});

test("layoutAll raises edu-001 grid-snapped atLeast FangSong prose lines onto the WPS baseline band", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(EDU_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  await preloadWpsWebFontMetricsForRequestedNames(collectRequestedFontNames(layoutDoc));
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const proseLine = pages[0]?.lines.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").startsWith("以建设特色鲜明的一流应用型本科高校为统领，深入实施学")
  );

  expect(proseLine).toBeDefined();
  expect(proseLine!.baseline).toBeCloseTo(28.94, 2);
});

test("layoutAll keeps edu-001 square-bullet body text at the list text indent", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(EDU_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  await preloadWpsWebFontMetricsForRequestedNames(collectRequestedFontNames(layoutDoc));
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const bulletLine = pages[2]?.lines.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").startsWith("方正小标宋简体、二号、居中、行距固定值32磅")
  );
  const firstVisibleGlyph = bulletLine?.glyphs.find((glyph) => glyph.char !== "\r" && glyph.char.trim().length > 0);

  expect(bulletLine?.autoNum?.isBullet).toBe(true);
  expect(bulletLine?.autoNum?.text.startsWith("\uF06E")).toBe(true);
  expect(bulletLine?.autoNum?.xPositions[0]).toBeCloseTo(98.27, 1);
  expect(firstVisibleGlyph?.x).toBeCloseTo(0, 2);
});

test("layoutAll widens gov-001 dense FangSong body punctuation on the WPS band", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const proseLine = pages[3]?.lines.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").startsWith("盖章。经受送达人同意，行政执法主体可以采用传真、电子邮件、")
  );

  expect(proseLine).toBeDefined();
  expect(proseLine!.lineMdInfo).toBeUndefined();
  expect(proseLine!.glyphs[2]?.char).toBe("。");
  expect(proseLine!.glyphs[2]?.width).toBeCloseTo(17.73, 2);
  expect(proseLine!.glyphs[2]?.renderWidth).toBeUndefined();
  expect(proseLine!.glyphs[10]?.char).toBe("，");
  expect(proseLine!.glyphs[10]?.width).toBeCloseTo(17.73, 2);
  expect(proseLine!.glyphs[23]?.char).toBe("、");
  expect(proseLine!.glyphs[23]?.width).toBeCloseTo(17.73, 2);
  expect(proseLine!.glyphs[28]?.char).toBe("、");
  expect(proseLine!.glyphs[28]?.renderWidth).toBeCloseTo(21.333333333333332, 6);
});

test("layoutAll keeps gov-001 numbered Kaiti lead-line indent but clears uniform justify dx", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const leadLine = pages[22]?.lines.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").startsWith("2.检查结果能当场告知的，应当当场告知。不能当场告知的，")
  );

  expect(leadLine).toBeDefined();
  expect(leadLine!.rect.left).toBeCloseTo(160, 2);
  expect(leadLine!.rect.width).toBeCloseTo(513.73, 2);
  expect(leadLine!.firstLineIndentPx).toBeCloseTo(40, 2);
  expect(leadLine!.lineMdInfo?.dxList).toEqual([]);
  expect(leadLine!.lineMdInfo?.dOffsetList).toEqual([]);
});

test("layoutAll keeps gov-001 FangSong lead notice indent but clears uniform justify dx", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const leadLine = pages[15]?.lines.find((line) =>
    line.glyphs.map((glyph) => glyph.char).join("").startsWith("行政执法人员：现依法就（被检查人、具体事由）进行")
  );

  expect(leadLine).toBeDefined();
  expect(leadLine!.firstLineIndentPx).toBeCloseTo(42.67, 2);
  expect(leadLine!.lineMdInfo?.dxList).toEqual([]);
  expect(leadLine!.lineMdInfo?.dOffsetList).toEqual([
    {
      idx: 11,
      dOffset: expect.closeTo(-0.23333333333327744, 6),
    },
  ]);
});

test("layoutAll applies gov-001 decorative footer page-number render bands by footer font family", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_001_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const coverFooterLine = pages[0]?.footerLines?.find((line) =>
    line.decorativeTextboxRange && line.glyphs.some((glyph) => glyph.char === "—")
  );
  const ordinaryFooterLine = pages[1]?.footerLines?.find((line) =>
    line.decorativeTextboxRange && line.glyphs.some((glyph) => glyph.char === "—")
  );
  const songFooterLine = pages[2]?.footerLines?.find((line) =>
    line.decorativeTextboxRange && line.glyphs.some((glyph) => glyph.char === "—")
  );

  expect(coverFooterLine).toBeDefined();
  expect(ordinaryFooterLine).toBeDefined();
  expect(songFooterLine).toBeDefined();
  expect(coverFooterLine!.glyphs.map((glyph) => glyph.char).join("")).toBe("— 1 —");
  expect(ordinaryFooterLine!.glyphs.map((glyph) => glyph.char).join("")).toBe("—1—");
  expect(songFooterLine!.glyphs.map((glyph) => glyph.char).join("")).toBe("— 1 —");
  expect(coverFooterLine!.renderBaselineOverride).toBeCloseTo(coverFooterLine!.baseline + 0.25, 2);
  expect(ordinaryFooterLine!.renderBaselineOverride).toBeCloseTo(ordinaryFooterLine!.baseline - 1.37, 2);
  expect(songFooterLine!.renderBaselineOverride).toBeCloseTo(songFooterLine!.baseline - 1.24, 2);
  expect(coverFooterLine!.measureAscent).toBeCloseTo(16, 2);
  expect(ordinaryFooterLine!.measureAscent).toBeCloseTo(10.5, 2);
  expect(songFooterLine!.measureAscent).toBeCloseTo(16, 2);
  expect(coverFooterLine!.measureDescent).toBeCloseTo(2.5, 2);
  expect(ordinaryFooterLine!.measureDescent).toBeCloseTo(2.5, 2);
  expect(songFooterLine!.measureDescent).toBeCloseTo(2.5, 2);
  expect(coverFooterLine!.decorativeTextboxObjectRect?.height).toBeCloseTo(27.178666666666686, 3);
  expect(ordinaryFooterLine!.decorativeTextboxObjectRect?.height).toBeCloseTo(14.6484375, 3);
  expect(songFooterLine!.decorativeTextboxObjectRect?.height).toBeCloseTo(24.208333333333332, 3);
});

test("layoutAll pushes centered Song auto240 gov-004 table labels down to the visual middle", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_004_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const findNormalizedTableLine = (pageIndex: number, normalizedText: string, occurrence = 0) => {
    const lines = pages[pageIndex]?.tableHosts
      ?.flatMap((host) => host.cells.flatMap((cell) => cell.lines))
      .filter((line) => layoutDoc.text.slice(line.range.begin, line.range.end).replace(/[\s\r\x07]+/g, "") === normalizedText);
    return lines?.[occurrence];
  };

  const nameLine = findNormalizedTableLine(0, "姓名");
  const hospitalOpinionLine = findNormalizedTableLine(0, "定点医院意见");
  const basisLine = findNormalizedTableLine(0, "用药依据");

  expect(nameLine?.baseline).toBeCloseTo(16.64, 4);
  expect(nameLine?.rect.height).toBeCloseTo(20.8, 4);
  expect(nameLine?.rect.top).toBeCloseTo(212.3333333333, 4);

  expect(hospitalOpinionLine?.baseline).toBeCloseTo(16.64, 4);
  expect(hospitalOpinionLine?.rect.height).toBeCloseTo(20.8, 4);
  expect(hospitalOpinionLine?.rect.top).toBeCloseTo(759.0666666667, 4);

  expect(basisLine?.baseline).toBeCloseTo(16.64, 4);
  expect(basisLine?.rect.height).toBeCloseTo(20.8, 4);
  expect(basisLine?.rect.top).toBeCloseTo(645.7333333333, 4);
});

test("layoutAll keeps centered Song auto240 gov-004 label rows on the WPS row grid", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_004_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const page0Hosts = pages[0]?.tableHosts ?? [];
  const rowHeights = new Map(page0Hosts.map((host) => [host.rowIndex, host.rect.height]));
  const rowTops = new Map(page0Hosts.map((host) => [host.rowIndex, host.rect.top]));

  expect(rowHeights.get(6)).toBeCloseTo(42.2666666667, 4);
  expect(rowHeights.get(7)).toBeCloseTo(42.2666666667, 4);
  expect(rowHeights.get(13)).toBeCloseTo(42.2666666667, 4);
  expect(rowHeights.get(14)).toBeCloseTo(42.2666666667, 4);

  expect(rowTops.get(13)).toBeCloseTo(543.2666666667, 4);
  expect(rowTops.get(14)).toBeCloseTo(585.5333333333, 4);
  expect(rowTops.get(15)).toBeCloseTo(627.8, 4);
  expect(rowTops.get(18)).toBeCloseTo(797.8, 4);
});

test("layoutAll keeps the bottom border of the gov-004 vertically merged opinion cell", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_004_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const mergedRestartHost = pages[0]?.tableHosts?.find((host) => host.rowIndex === 15);
  const mergedTailHost = pages[0]?.tableHosts?.find((host) => host.rowIndex === 19);

  expect(mergedRestartHost?.borders).not.toContain(
    '<line x1="112.80" y1="684.47" x2="225.53" y2="684.47" stroke="#000000" stroke-width="0.67"/>',
  );
  expect(mergedTailHost?.borders).toContain(
    '<line x1="112.80" y1="911.13" x2="225.53" y2="911.13" stroke="#000000" stroke-width="0.67"/>',
  );
});

test("layoutAll records paragraph-relative anchor context for gov-005 floating textbox shapes", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = new EstimationFontMeasurer();
  measurer.setFontMetricsLookup((name) => layoutDoc.getFontMetricsByName(name));

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const textboxShape = pages[0]?.floatingShapes?.find((shape) => shape.range?.pos === 918 && shape.range?.len === 271);

  expect(textboxShape?.anchorRange).toEqual({ pos: 127, len: 1 });
  expect(textboxShape?.anchorContext).toEqual(expect.objectContaining({
    vertRel: 2,
    paragraphHasTextContent: false,
    paragraphHasVisibleText: false,
    paragraphEndsWithSectionBreak: true,
    paragraphFollowsTable: true,
    previousParagraphHasVisibleText: true,
  }));
});

test("layoutAll distinguishes paragraph-relative anchor paragraph contexts in edu-004", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(EDU_004_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = new EstimationFontMeasurer();
  measurer.setFontMetricsLookup((name) => layoutDoc.getFontMetricsByName(name));

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const allShapes = pages.flatMap((page) => page.floatingShapes ?? []);
  const spacesTextbox = allShapes.find((shape) => shape.anchorRange?.pos === 0 && shape.textLines?.length);
  const connector = allShapes.find((shape) => shape.anchorRange?.pos === 10 && !shape.textLines?.length);
  const emptyTextbox = allShapes.find((shape) => shape.anchorRange?.pos === 29 && shape.textLines?.length);

  expect(spacesTextbox?.anchorContext).toEqual(expect.objectContaining({
    vertRel: 2,
    paragraphHasTextContent: true,
    paragraphHasVisibleText: false,
    paragraphEndsWithSectionBreak: false,
    paragraphFollowsTable: false,
  }));
  expect(connector?.anchorContext).toEqual(expect.objectContaining({
    vertRel: 2,
    paragraphHasTextContent: true,
    paragraphHasVisibleText: true,
    paragraphEndsWithSectionBreak: false,
    paragraphFollowsTable: false,
  }));
  expect(emptyTextbox?.anchorContext).toEqual(expect.objectContaining({
    vertRel: 2,
    paragraphHasTextContent: false,
    paragraphHasVisibleText: false,
    paragraphEndsWithSectionBreak: false,
    paragraphFollowsTable: false,
    previousParagraphHasVisibleText: false,
    nextParagraphHasVisibleText: false,
  }));
});

test("layoutAll keeps bid-002 inline-object paragraph separators on compact paragraph-mark metrics", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(BID_002_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  await preloadWpsWebFontMetricsForRequestedNames(collectRequestedFontNames(layoutDoc));
  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const lines = pages[0]?.lines.filter((line) => line.range.begin >= 9 && line.range.begin <= 12);

  expect(lines?.map((line) => [line.range.begin, line.range.end])).toEqual([
    [9, 10],
    [10, 12],
    [12, 13],
  ]);
  expect(lines?.[0]?.rect.height).toBeCloseTo(27.73, 1);
  expect(lines?.[1]?.rect.height).toBeCloseTo(206.57, 1);
  expect(lines?.[1]?.baseHeight).toBeCloseTo(45.07, 1);
  expect(lines?.[2]?.rect.height).toBeCloseTo(31.2, 1);
});

test("layoutAll collects nested positioned host entries for gov-005 page 0 without routing them into floating tables", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = new EstimationFontMeasurer();
  measurer.setFontMetricsLookup((name) => layoutDoc.getFontMetricsByName(name));

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const page = pages[0] as typeof pages[0] & { nestedPositionedHosts?: NestedPositionedHostPageEntry[] };

  expect(page.nestedPositionedHosts).toBeDefined();
  expect(page.nestedPositionedHosts?.length).toBeGreaterThanOrEqual(1);
  expect(page.nestedPositionedHosts?.some((entry) =>
    entry.pageIndex === 0
    && entry.tableId === 1
    && entry.rowIndex === 0
    && entry.cellIndex === 0
    && entry.innerTableId === 2
    && entry.sidecar.startPos === 14
    && entry.sidecar.endPos === 19,
  )).toBe(true);
});

test("layoutAll propagates inner positioned table height onto gov-005 nested host page carriers in CSS px", async () => {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(GOV_005_SAMPLE_DOCX);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = new EstimationFontMeasurer();
  measurer.setFontMetricsLookup((name) => layoutDoc.getFontMetricsByName(name));

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const page = pages[0] as typeof pages[0] & { nestedPositionedHosts?: NestedPositionedHostPageEntry[] };
  const entry = page.nestedPositionedHosts?.find((candidate) =>
    candidate.pageIndex === 0
    && candidate.tableId === 1
    && candidate.rowIndex === 0
    && candidate.cellIndex === 0
    && candidate.innerTableId === 2,
  );

  expect(entry).toBeDefined();
  expect(entry?.innerTableHeight).toBeDefined();
  expect(entry?.innerTableHeight).toBeGreaterThan(0);
  expect(entry?.innerTableHeight).toBe(entry?.sidecar.innerTableHeight);
  expect(entry?.hostInnerRowGeometry).toBe(entry?.sidecar.hostInnerRowGeometry);
  expect(entry?.hostInnerRowGeometry?.map((row) => row.docStartPos)).toEqual([14, 19, 20, 22, 24, 29]);
});

test("layoutAll leaves nested positioned host entries empty for a regular table page", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    sections: [
      {
        sectionIndex: 0,
        properties: {
          pageWidthTwip: 9600,
          pageHeightTwip: 14400,
          marginTopTwip: 720,
          marginRightTwip: 720,
          marginBottomTwip: 720,
          marginLeftTwip: 720,
          headerReferences: [],
          footerReferences: [],
        },
        blocks: [
          {
            kind: "table",
            properties: {
              width: 9000,
              widthType: "dxa",
              layout: "fixed",
            },
            rows: [
              {
                properties: {},
                cells: [
                  {
                    properties: {
                      width: 9000,
                      widthType: "dxa",
                    },
                    blocks: [
                      {
                        kind: "paragraph",
                        text: "Regular table",
                        runs: [{ kind: "run", text: "Regular table" }],
                        properties: {},
                        bookmarks: [],
                        bookmarkEndIds: [],
                        commentIds: [],
                        footnoteIds: [],
                        endnoteIds: [],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  });
  const { wpsOutput } = convertDocumentIRToWps(doc);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = new EstimationFontMeasurer();
  measurer.setFontMetricsLookup((name) => layoutDoc.getFontMetricsByName(name));

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const page = pages[0] as typeof pages[0] & { nestedPositionedHosts?: NestedPositionedHostPageEntry[] };

  expect(page.nestedPositionedHosts ?? []).toEqual([]);
});

test("adjustLastExactBottomRowBands redistributes tail exact-bottom table rows with a shared band", () => {
  const layouter = createLayouter() as any;
  layouter.resolver = {
    resolvePapx: () => makePapx({
      textAlign: 2,
      lineSpacing: { rule: "auto", value: 240 },
    }),
  };

  const makeTableLine = (char: string, position: number, top: number, height = 18.2): LayoutLine => ({
    ...makeLine(char, position, top, 0),
    rect: { left: 0, top, width: 200, height },
    baseline: 13.3,
    beforeSpace: 0,
    afterSpace: 0,
    isTableLine: true,
  });

  const blankLine = (position: number, top: number, height = 18.2) => makeTableLine("\r", position, top, height);
  const visibleLine = (position: number, top: number, height = 18.2) => makeTableLine("经", position, top, height);

  const bottomCell = (positions: number[]) => ({
    startPos: positions[0] ?? 0,
    endPos: (positions.at(-1) ?? 0) + 1,
    widthPx: 200,
    contentHeight: positions.length * 18.2,
    lines: [
      blankLine(positions[0] ?? 0, 973.73),
      visibleLine(positions[1] ?? 0, 991.93),
      blankLine(positions[2] ?? 0, 1010.13),
      blankLine(positions[3] ?? 0, 1028.33),
      blankLine(positions[4] ?? 0, 1046.53, 14),
    ],
    colIndex: 0,
    gridSpan: 1,
    rowSpan: 1,
    isMergeContinue: false,
    tcPr: {
      rawVerticalAlign: "bottom",
      vertAlign: 1,
      borderBottom: { type: 1, size: 4, color: "#000000", space: 0 },
    },
  });

  const row: TableRow = {
    cells: [
      bottomCell([887, 888, 893, 894, 895]),
      { ...bottomCell([900, 901, 902, 903, 904]), colIndex: 2 },
      { ...bottomCell([905, 906, 907, 908, 909]), colIndex: 6 },
    ],
    trPr: { height: { val: 918, hRule: "exact" } },
    topPx: 975.05875,
    heightPx: 61.86666666666666,
  };
  const table: Table = {
    tblPr: {
      borderBottom: { type: 1, size: 4, color: "#000000", space: 0 },
    },
    rows: [row],
    startPos: 0,
    endPos: 0,
    totalWidthPx: 600,
    leftOffsetPx: 0,
    columnWidthsPx: [200, 200, 200],
  } as Table;
  const page: LayoutPage = {
    pageIndex: 1,
    pageNum: 2,
    sectionIndex: 0,
    pageWidth: 794,
    pageHeight: 1122.6666666666667,
    contentRect: { left: 119.06666666666666, top: 81.6, width: 555.8666666666667, height: 1041.0666666666666 },
    lines: [],
  };

  layouter.adjustLastExactBottomRowBands(table, row, 0, page);

  const expectedBand = (twipsToPixels(918) - Math.max((4 / 8) * (96 / 72), 0.5) / 2) / 2;
  const expectedFirstTop = row.topPx;

  expect(row.cells[0]!.lines).toHaveLength(2);
  expect(row.cells[1]!.lines).toHaveLength(2);
  expect(row.cells[2]!.lines).toHaveLength(2);
  expect(row.cells[0]!.lines[0]!.rect.top).toBeCloseTo(expectedFirstTop, 6);
  expect(row.cells[1]!.lines[0]!.rect.top).toBeCloseTo(expectedFirstTop, 6);
  expect(row.cells[1]!.lines[1]!.rect.top + row.cells[1]!.lines[1]!.rect.height).toBeCloseTo(
    expectedFirstTop + expectedBand * 2,
    6,
  );
  expect(row.cells[1]!.lines[1]!.baseline).toBeCloseTo(expectedBand, 6);
  expect(row.heightPx).toBeCloseTo(61.86666666666666, 6);
});

test("adjustPreLastAtLeastCenterRowBands upgrades a penultimate atLeast-center row to the tail shared band", () => {
  const layouter = createLayouter() as any;
  layouter.resolver = {
    resolvePapx: () => makePapx({
      textAlign: 2,
      lineSpacing: { rule: "auto", value: 240 },
    }),
  };

  const makeTableLine = (position: number, top: number, height = 18.2): LayoutLine => ({
    ...makeLine("\r", position, top, 0),
    range: { begin: position, end: position + 5 },
    rect: { left: 0, top, width: 200, height },
    baseline: 13.3,
    beforeSpace: 0,
    afterSpace: 0,
    isTableLine: true,
  });

  const centerCell = (position: number, top: number) => ({
    startPos: position,
    endPos: position + 5,
    widthPx: 200,
    contentHeight: 18.86666666666671,
    lines: [makeTableLine(position, top)],
    colIndex: 0,
    gridSpan: 1,
    rowSpan: 1,
    isMergeContinue: false,
    tcPr: {
      rawVerticalAlign: "center",
      vertAlign: 1,
      borderBottom: { type: 1, size: 4, color: "#000000", space: 0 },
    },
  });

  const bottomCell = (positions: number[]) => ({
    startPos: positions[0] ?? 0,
    endPos: (positions.at(-1) ?? 0) + 1,
    widthPx: 200,
    contentHeight: positions.length * 30.433333333333334,
    lines: positions.map((position, index) => ({
      ...makeTableLine(position, 970.1666666666666 + 30.433333333333334 * index, 30.433333333333334),
      baseline: 30.433333333333334,
    })),
    colIndex: 0,
    gridSpan: 1,
    rowSpan: 1,
    isMergeContinue: false,
    tcPr: {
      rawVerticalAlign: "bottom",
      vertAlign: 1,
      borderBottom: { type: 1, size: 4, color: "#000000", space: 0 },
    },
  });

  const prevRow: TableRow = {
    cells: [
      centerCell(854, 939.33),
      { ...centerCell(859, 939.33), colIndex: 2 },
      { ...centerCell(864, 939.33), colIndex: 6 },
    ],
    trPr: { height: { val: 468, hRule: "atLeast" } },
    topPx: 939.9920833333335,
    heightPx: 31.86666666666667,
  };
  const lastRow: TableRow = {
    cells: [
      bottomCell([887, 888, 893]),
      { ...bottomCell([894, 895, 900, 901, 902]), colIndex: 2 },
      { ...bottomCell([905, 906, 911, 912, 913]), colIndex: 6 },
    ],
    trPr: { height: { val: 918, hRule: "exact" } },
    topPx: 971.85875,
    heightPx: 61.86666666666666,
  };
  const table: Table = {
    tblPr: {
      borderBottom: { type: 1, size: 4, color: "#000000", space: 0 },
    },
    rows: [prevRow, lastRow],
    startPos: 0,
    endPos: 0,
    totalWidthPx: 600,
    leftOffsetPx: 0,
    columnWidthsPx: [200, 200, 200],
  } as Table;

  layouter.adjustPreLastAtLeastCenterRowBands(table, prevRow, 0, lastRow);

  const expectedBand = 30.433333333333334;
  const expectedShift = twipsToPixels(468) - expectedBand;

  expect(prevRow.cells[0]!.lines[0]!.rect.top).toBeCloseTo(939.33 - expectedShift, 6);
  expect(prevRow.cells[1]!.lines[0]!.rect.top).toBeCloseTo(939.33 - expectedShift, 6);
  expect(prevRow.cells[2]!.lines[0]!.rect.height).toBeCloseTo(expectedBand, 6);
  expect(prevRow.cells[1]!.lines[0]!.baseline).toBeCloseTo(expectedBand, 6);
  expect(prevRow.heightPx).toBeCloseTo(31.86666666666667, 6);
});

test("layoutAll keeps positioned leading tables in render flow but exports them as floating-table candidates", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    sections: [
      {
        sectionIndex: 0,
        properties: {
          pageWidthTwip: 9600,
          pageHeightTwip: 14400,
          marginTopTwip: 720,
          marginRightTwip: 720,
          marginBottomTwip: 720,
          marginLeftTwip: 720,
          headerReferences: [],
          footerReferences: [],
        },
        blocks: [
          {
            kind: "table",
            properties: {
              width: 9000,
              widthType: "dxa",
              layout: "fixed",
              positioning: {
                tblpYTwip: 600,
                horzAnchor: "margin",
                leftFromTextTwip: 180,
                rightFromTextTwip: 180,
              },
            },
            rows: [
              {
                properties: {},
                cells: [
                  {
                    properties: {
                      width: 9000,
                      widthType: "dxa",
                    },
                    blocks: [
                      {
                        kind: "paragraph",
                        text: "Floating table",
                        runs: [{ kind: "run", text: "Floating table" }],
                        properties: {},
                        bookmarks: [],
                        bookmarkEndIds: [],
                        commentIds: [],
                        footnoteIds: [],
                        endnoteIds: [],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            kind: "paragraph",
            text: "After table",
            runs: [{ kind: "run", text: "After table" }],
            properties: {},
            bookmarks: [],
            bookmarkEndIds: [],
            commentIds: [],
            footnoteIds: [],
            endnoteIds: [],
          },
        ],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const measurer = new EstimationFontMeasurer();
  measurer.setFontMetricsLookup((name) => layoutDoc.getFontMetricsByName(name));

  const pages = new DocumentLayouter(layoutDoc, measurer).layoutAll();
  const page = pages[0]!;
  const floatingTable = page.floatingTables?.[0];

  expect(floatingTable).toBeDefined();
  expect(floatingTable!.y).toBeGreaterThan(page.contentRect.top);
  expect(floatingTable!.x).toBeLessThan(page.contentRect.left);
  expect(page.lines.some((line) => line.floatingTableId === floatingTable?.tableId)).toBe(true);
});

test("applyFloatingAnchorOverlapPolicy shifts disallowed wrap floats to the right of earlier floats", () => {
  const layouter = createLayouter() as any;
  const previous = {
    x: 100,
    y: 120,
    width: 80,
    height: 70,
    effectLeft: 0,
    effectRight: 0,
    effectTop: 0,
    effectBottom: 0,
    wrapCoordWidth: 21600,
    wrapCoordHeight: 21600,
    allowOverlap: true,
  };
  const current = {
    x: 120,
    y: 120,
    width: 90,
    height: 60,
    effectLeft: 0,
    effectRight: 0,
    effectTop: 0,
    effectBottom: 0,
    wrapCoordWidth: 21600,
    wrapCoordHeight: 21600,
    allowOverlap: false,
  };

  layouter.applyFloatingAnchorOverlapPolicy(current, [previous], 400);

  expect(current.x).toBeCloseTo(180.5, 5);
  expect(current.y).toBe(120);
});

test("isAnchorOnlyParagraph only matches control-only anchor paragraphs", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "AB\b\r\b\b\rA\bB\r",
    papxRuns: [
      { pos: 0, len: 4, prop: {} },
      { pos: 4, len: 3, prop: {} },
      { pos: 7, len: 4, prop: {} },
    ],
  };

  expect(layouter.isAnchorOnlyParagraph(2)).toBe(false);
  expect(layouter.isAnchorOnlyParagraph(4)).toBe(true);
  expect(layouter.isAnchorOnlyParagraph(8)).toBe(false);
});

test("findAnchorLine maps doc-start anchor markers to the first visible line", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { text: "\bA\r" };

  const match = layouter.findAnchorLine(
    [{ ...makeLine("A", 1), range: { begin: 1, end: 3 } }],
    0,
  );

  expect(match?.lineIndex).toBe(0);
  expect(match?.line.range).toEqual({ begin: 1, end: 3 });
});

test("skipBoundaryMarkers advances past section and subdocument markers", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { text: "A\x0C\bB" };

  expect(layouter.skipBoundaryMarkers(1, 4)).toBe(3);
});

test("calcRawSpaceBefore falls back to default grid height when section snap mode is disabled", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { settings: {} };
  const papx = makePapx({ paraLineUnitMarginBefore: 100 });

  const beforeSpace = layouter.calcRawSpaceBefore(papx, 312, 0);

  expect(beforeSpace).toBeCloseTo(twipsToPixels(240), 5);
});

test("calcRawSpaceBefore keeps the stored auto-before value when paragraph-spacing merge is disabled", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { settings: { noMegerParaSpacing: true } };
  const papx = makePapx({
    paraMarginBefore: 120,
    paraMarginBeforeAuto: true,
  });

  const beforeSpace = layouter.calcRawSpaceBefore(papx, 0, 0);

  expect(beforeSpace).toBeCloseTo(twipsToPixels(120), 5);
});

test("calcSpaceBefore suppresses auto spacing between paragraphs in the same numbering list", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { settings: {} };
  const current = makePapx({
    paraMarginBeforeAuto: true,
    hasNumbering: true,
    listId: 7,
  });
  const previous = makePapx({
    hasNumbering: true,
    listId: 7,
  });

  const beforeSpace = layouter.calcSpaceBefore(current, previous, 0, 0, true, false, 0, 0);

  expect(beforeSpace).toBe(0);
});

test("calcSpaceBefore suppresses explicit before spacing between paragraphs in the same numbering list", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { settings: {} };
  const current = makePapx({
    paraMarginBefore: 120,
    hasNumbering: true,
    listId: 7,
  });
  const previous = makePapx({
    hasNumbering: true,
    listId: 7,
  });

  const beforeSpace = layouter.calcSpaceBefore(current, previous, 0, 0, true, false, 0, 0);

  expect(beforeSpace).toBe(0);
});

test("calcSpaceBefore suppresses numbered before spacing in grid-snapped sections", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { settings: {} };
  const current = makePapx({
    paraMarginBefore: 120,
    hasNumbering: true,
    listId: 7,
  });
  const previous = makePapx();

  const beforeSpace = layouter.calcSpaceBefore(current, previous, 0, 0, true, false, 360, 2);

  expect(beforeSpace).toBe(0);
});

test("getNoteReserveAddition measures newly introduced notes and only adds the separator once", () => {
  const layouter = createLayouter() as any;
  layouter.measureNoteHeights = (startPos: number) => (
    startPos === 100
      ? { totalHeight: 24, continuationHeight: 24 }
      : { totalHeight: 30, continuationHeight: 30 }
  );

  const first = layouter.getNoteReserveAddition(
    0,
    6,
    [{ pos: 5, len: 1 }, { pos: 30, len: 1 }],
    [{ pos: 100, len: 5 }, { pos: 200, len: 5 }],
    new Set<number>(),
    new Map<number, number>(),
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 40,
      marginRight: 40,
      marginTop: 60,
      marginBottom: 60,
      contentWidth: 520,
      contentHeight: 680,
      gridHeightTw: 0,
      gridSnapMode: 0,
      gridCharWidthPx: 0,
      columnCount: 1,
      columnSpacePx: 0,
      columnWidthPx: 520,
      columnSeparator: false,
    },
  );

  expect(first.noteIndices).toEqual([0]);
  expect(first.height).toBeCloseTo(24 + twipsToPixels(243), 6);
  expect(first.continuationHeight).toBe(24);

  const second = layouter.getNoteReserveAddition(
    20,
    40,
    [{ pos: 5, len: 1 }, { pos: 30, len: 1 }],
    [{ pos: 100, len: 5 }, { pos: 200, len: 5 }],
    new Set<number>([0]),
    new Map<number, number>([[0, 24]]),
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 40,
      marginRight: 40,
      marginTop: 60,
      marginBottom: 60,
      contentWidth: 520,
      contentHeight: 680,
      gridHeightTw: 0,
      gridSnapMode: 0,
      gridCharWidthPx: 0,
      columnCount: 1,
      columnSpacePx: 0,
      columnWidthPx: 520,
      columnSeparator: false,
    },
  );

  expect(second.noteIndices).toEqual([1]);
  expect(second.height).toBe(30);
  expect(second.continuationHeight).toBe(30);
});

test("layoutEndnotes inserts a dedicated page when the section's last page is full", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    rangeClasses: {
      endnote: [{ pos: 5, len: 1 }],
      endnoteBody: [{ pos: 100, len: 5 }],
    },
    getSectionIndex() {
      return 0;
    },
    getSectionGeometry() {
      return {
        pageWidth: 3000,
        pageHeight: 3000,
        marginLeft: 150,
        marginRight: 150,
        marginTop: 150,
        marginBottom: 150,
        contentWidth: 2700,
        contentHeight: 2700,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
  };
  layouter.layoutSubdocLines = () => [
    { ...makeLine("n", 100), rect: { left: 0, top: 0, width: 50, height: 80 } },
  ];

  const pages = [{
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 200,
    contentRect: { left: 10, top: 10, width: 180, height: 180 },
    lines: [
      {
        ...makeLine("x", 0),
        rect: { left: 10, top: 120, width: 120, height: 30 },
        baseline: 20,
        ascent: 20,
        descent: 10,
      },
    ],
  }];

  layouter.layoutEndnotes(pages);

  expect(pages).toHaveLength(2);
  expect(pages[1]!.pageIndex).toBe(1);
  expect(pages[1]!.endnoteLines?.map((line: LayoutLine) => line.glyphs.map((glyph) => glyph.char).join("")))
    .toEqual(["1 n"]);
});

test("getNoteReserveAddition matches note bodies by noteId instead of separator slots", () => {
  const layouter = createLayouter() as any;
  layouter.measureNoteHeights = (begin: number) => (
    begin === 200
      ? { totalHeight: 42, continuationHeight: 18 }
      : { totalHeight: 9, continuationHeight: 9 }
  );

  const reserve = layouter.getNoteReserveAddition(
    0,
    10,
    [{ pos: 5, len: 0, noteId: "7" }],
    [
      { pos: 100, len: 1, noteId: "-1" },
      { pos: 101, len: 1, noteId: "0" },
      { pos: 200, len: 5, noteId: "7" },
    ],
    new Set<number>(),
    new Map<number, number>(),
    {
      pageWidth: 600,
      pageHeight: 800,
      marginLeft: 40,
      marginRight: 40,
      marginTop: 60,
      marginBottom: 60,
      contentWidth: 520,
      contentHeight: 680,
      gridHeightTw: 0,
      gridSnapMode: 0,
      gridCharWidthPx: 0,
      columnCount: 1,
      columnSpacePx: 0,
      columnWidthPx: 520,
      columnSeparator: false,
    },
  );

  expect(reserve.noteIndices).toEqual([0]);
  expect(reserve.height).toBeCloseTo(42 + twipsToPixels(243), 6);
  expect(reserve.continuationHeight).toBe(18);
});

test("resolveEffectiveNoteReserveHeight reserves only the landing line for multi-line notes", () => {
  const layouter = createLayouter() as any;

  expect(layouter.resolveEffectiveNoteReserveHeight(
    { noteIndices: [0], height: 72, continuationHeight: 24 },
    0,
    0,
    0,
    0,
    createPaginationTestSectionGeometry(),
  )).toBe(24);

  expect(layouter.resolveEffectiveNoteReserveHeight(
    { noteIndices: [0], height: 24, continuationHeight: 24 },
    0,
    0,
    0,
    0,
    createPaginationTestSectionGeometry(),
  )).toBe(24);
});

test("layoutFootnotes matches note bodies by noteId and skips separator stubs", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    rangeClasses: {
      footnote: [{ pos: 5, len: 0, noteId: "9" }],
      footnoteBody: [
        { pos: 100, len: 1, noteId: "-1" },
        { pos: 101, len: 1, noteId: "0" },
        { pos: 200, len: 5, noteId: "9" },
      ],
    },
    getSectionGeometry() {
      return {
        pageWidth: 3000,
        pageHeight: 3000,
        marginLeft: 150,
        marginRight: 150,
        marginTop: 150,
        marginBottom: 150,
        contentWidth: 2700,
        contentHeight: 2700,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
  };
  layouter.layoutSubdocLines = (startPos: number) => [
    { ...makeLine(startPos === 200 ? "f" : "x", startPos), rect: { left: 0, top: 0, width: 50, height: 20 } },
  ];

  const pages = [{
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 200,
    contentRect: { left: 10, top: 10, width: 180, height: 180 },
    lines: [
      {
        ...makeLine("x", 0),
        range: { begin: 0, end: 10 },
        rect: { left: 10, top: 40, width: 120, height: 30 },
      },
    ],
  }];

  layouter.layoutFootnotes(pages);

  expect(pages[0]!.footnoteLines?.map((line: LayoutLine) => line.glyphs.map((glyph) => glyph.char).join("")))
    .toEqual(["1 f"]);
});

test("layoutFootnotes carries overflowing note lines onto the next page", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    rangeClasses: {
      footnote: [{ pos: 5, len: 0, noteId: "9" }],
      footnoteBody: [{ pos: 200, len: 5, noteId: "9" }],
    },
    getSectionGeometry() {
      return {
        pageWidth: 3000,
        pageHeight: 3000,
        marginLeft: 150,
        marginRight: 150,
        marginTop: 150,
        marginBottom: 150,
        contentWidth: 2700,
        contentHeight: 2700,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
  };
  layouter.layoutNoteLines = () => [
    { ...makeLine("a", 200), rect: { left: 0, top: 0, width: 50, height: 20 } },
    { ...makeLine("b", 201), rect: { left: 0, top: 0, width: 50, height: 20 } },
    { ...makeLine("c", 202), rect: { left: 0, top: 0, width: 50, height: 20 } },
  ];
  layouter.getPageContentBottom = (page: { pageIndex: number }) => (page.pageIndex === 0 ? 153.8 : 120);

  const pages = [
    {
      pageIndex: 0,
      sectionIndex: 0,
      pageWidth: 200,
      pageHeight: 200,
      contentRect: { left: 10, top: 10, width: 180, height: 180 },
      lines: [{ ...makeLine("x", 0), range: { begin: 0, end: 10 } }],
    },
    {
      pageIndex: 1,
      sectionIndex: 0,
      pageWidth: 200,
      pageHeight: 200,
      contentRect: { left: 10, top: 10, width: 180, height: 180 },
      lines: [{ ...makeLine("y", 10), range: { begin: 10, end: 20 } }],
    },
  ];

  layouter.layoutFootnotes(pages);

  expect(pages[0]!.footnoteLines?.map((line: LayoutLine) => line.glyphs.map((glyph) => glyph.char).join("")))
    .toEqual(["1 a"]);
  expect(pages[1]!.footnoteLines?.map((line: LayoutLine) => line.glyphs.map((glyph) => glyph.char).join("")))
    .toEqual(["b", "c"]);
});

test("layoutEndnotes matches note bodies by noteId and skips separator stubs", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    rangeClasses: {
      endnote: [{ pos: 5, len: 0, noteId: "11" }],
      endnoteBody: [
        { pos: 100, len: 1, noteId: "-1" },
        { pos: 101, len: 1, noteId: "0" },
        { pos: 200, len: 5, noteId: "11" },
      ],
    },
    getSectionIndex() {
      return 0;
    },
    getSectionGeometry() {
      return {
        pageWidth: 3000,
        pageHeight: 3000,
        marginLeft: 150,
        marginRight: 150,
        marginTop: 150,
        marginBottom: 150,
        contentWidth: 2700,
        contentHeight: 2700,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
  };
  layouter.layoutSubdocLines = (startPos: number) => [
    { ...makeLine(startPos === 200 ? "e" : "x", startPos), rect: { left: 0, top: 0, width: 50, height: 20 } },
  ];

  const pages = [{
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 200,
    contentRect: { left: 10, top: 10, width: 180, height: 180 },
    lines: [
      {
        ...makeLine("x", 0),
        rect: { left: 10, top: 40, width: 120, height: 30 },
        baseline: 20,
        ascent: 20,
        descent: 10,
      },
    ],
  }];

  layouter.layoutEndnotes(pages);

  expect(pages[0]!.endnoteLines?.map((line: LayoutLine) => line.glyphs.map((glyph) => glyph.char).join("")))
    .toEqual(["1 e"]);
});

test("calcSpaceBefore keeps auto spacing between numbering paragraphs when merge is disabled", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { settings: { noMegerParaSpacing: true } };
  const current = makePapx({
    paraMarginBefore: 120,
    paraMarginBeforeAuto: true,
    hasNumbering: true,
    listId: 7,
  });
  const previous = makePapx({
    hasNumbering: true,
    listId: 7,
  });

  const beforeSpace = layouter.calcSpaceBefore(current, previous, 0, 0, true, false, 0, 0);

  expect(beforeSpace).toBeCloseTo(twipsToPixels(120), 5);
});

test("calcSpaceAfter suppresses auto spacing between paragraphs in the same numbering list", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { settings: {} };
  const current = makePapx({
    paraMarginAfterAuto: true,
    hasNumbering: true,
    listId: 7,
  });
  const next = makePapx({
    hasNumbering: true,
    listId: 7,
  });

  const afterSpace = layouter.calcSpaceAfter(current, next, 0, 0);

  expect(afterSpace).toBe(0);
});

test("calcSpaceAfter suppresses same-style after spacing when paragraph-spacing merge is enabled", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { settings: {}, rangeClasses: { inlineAnchor: [] } };
  const current = makePapx({
    baseStyleId: 9,
    paraMarginAfter: 120,
  });
  const next = makePapx({
    baseStyleId: 9,
    paraMarginBefore: 120,
  });

  const afterSpace = layouter.calcSpaceAfter(current, next, 0, 2, twipsToPixels(120));

  expect(afterSpace).toBe(0);
});

test("calcSpaceAfter keeps line-unit after spacing between same-style grid paragraphs", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { settings: {}, rangeClasses: { inlineAnchor: [] } };
  const current = makePapx({
    baseStyleId: 9,
    paraMarginAfter: 156,
    paraLineUnitMarginAfter: 50,
  });
  const next = makePapx({
    baseStyleId: 9,
  });

  const afterSpace = layouter.calcSpaceAfter(current, next, 312, 2);

  expect(afterSpace).toBeCloseTo(twipsToPixels(156), 5);
});

test("calcSpaceAfter keeps same-style after spacing when inline anchors are present", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { settings: {}, rangeClasses: { inlineAnchor: [{ pos: 0, len: 1 }] } };
  const current = makePapx({
    baseStyleId: 9,
    paraMarginAfter: 120,
  });
  const next = makePapx({
    baseStyleId: 9,
    paraMarginBefore: 120,
  });

  const afterSpace = layouter.calcSpaceAfter(current, next, 0, 2, twipsToPixels(120));

  expect(afterSpace).toBeCloseTo(twipsToPixels(120), 5);
});

test("calcSpaceAfter keeps same-style after spacing when the section is not grid-snapped", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { settings: {}, rangeClasses: { inlineAnchor: [] } };
  const current = makePapx({
    baseStyleId: 9,
    paraMarginAfter: 120,
  });
  const next = makePapx({
    baseStyleId: 9,
    paraMarginBefore: 120,
  });

  const afterSpace = layouter.calcSpaceAfter(current, next, 0, 0, twipsToPixels(120));

  expect(afterSpace).toBeCloseTo(twipsToPixels(120), 5);
});

test("calcSpaceAfter keeps same-style after spacing when paragraph-spacing merge is disabled", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { settings: { noMegerParaSpacing: true }, rangeClasses: { inlineAnchor: [] } };
  const current = makePapx({
    baseStyleId: 9,
    paraMarginAfter: 120,
  });
  const next = makePapx({
    baseStyleId: 9,
    paraMarginBefore: 120,
  });

  const afterSpace = layouter.calcSpaceAfter(current, next, 0, 2, twipsToPixels(120));

  expect(afterSpace).toBeCloseTo(twipsToPixels(120), 5);
});

test("calcSpaceAfter halves short after spacing for grid-snapped numbered keep-next headings", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { settings: {}, rangeClasses: { inlineAnchor: [] } };
  const current = makePapx({
    keepNext: true,
    hasNumbering: true,
    paraMarginBefore: 240,
    paraMarginAfter: 60,
  });

  const afterSpace = layouter.calcSpaceAfter(current, null, 0, 2, twipsToPixels(60));

  expect(afterSpace).toBeCloseTo(twipsToPixels(30), 5);
});

test("countWidowReflowLines moves a stranded paragraph-first line off the page bottom", () => {
  const layouter = createLayouter() as any;
  const first = makeLine("A", 0);
  first.isParaFirst = true;
  first.isParaLast = false;

  const count = layouter.countWidowReflowLines({ lines: [first] }, false);

  expect(count).toBe(1);
});

test("countWidowReflowLines reflows both committed lines when the rejected line is the paragraph tail", () => {
  const layouter = createLayouter() as any;
  const first = makeLine("A", 0);
  first.isParaFirst = true;
  first.isParaLast = false;

  const second = makeLine("B", 1);
  second.isParaFirst = false;
  second.isParaLast = false;

  const count = layouter.countWidowReflowLines({ lines: [first, second] }, true);

  expect(count).toBe(2);
});

test("countWidowReflowLines ignores wrap-table lines", () => {
  const layouter = createLayouter() as any;
  const line = makeLine("A", 0);
  line.isParaFirst = true;
  line.isParaLast = false;
  line.floatingTableId = "table:0:0:1";

  const count = layouter.countWidowReflowLines({ lines: [line] }, false);

  expect(count).toBe(0);
});

test("findKeepNextReflowStartIndex ignores keep-next headings that already keep lines together with zero after-spacing", () => {
  const layouter = createLayouter() as any;
  layouter.resolver = {
    resolvePapx() {
      return makePapx({
        keepNext: true,
        keepLines: true,
        paraMarginAfter: 0,
      });
    },
  };
  const line = makeLine("A", 0);
  line.isParaLast = true;

  expect(layouter.findKeepNextReflowStartIndex([line], 0)).toBe(-1);
});

test("findKeepNextReflowStartIndex stops at wrap-table lines", () => {
  const layouter = createLayouter() as any;
  layouter.resolver = {
    resolvePapx() {
      return makePapx({
        keepNext: true,
      });
    },
  };
  const line = makeLine("A", 0);
  line.isParaLast = true;
  line.floatingTableId = "table:0:0:1";

  expect(layouter.findKeepNextReflowStartIndex([line], 0)).toBe(-1);
});

test("findKeepLinesReflowStartIndex ignores wrap-table lines", () => {
  const layouter = createLayouter() as any;
  layouter.resolver = {
    resolvePapx() {
      return makePapx({
        keepLines: true,
      });
    },
  };
  const line = makeLine("A", 0);
  line.isParaLast = false;
  line.floatingTableId = "table:0:0:1";

  expect(layouter.findKeepLinesReflowStartIndex([line], 0)).toBe(-1);
});

test("layoutAll reflows both committed paragraph lines when widow control rejects a one-line tail", () => {
  const layouter = createLayouter() as any;
  const normalPapx = makePapx({ widowControl: false });
  const widowPapx = makePapx({ widowControl: true });

  layouter.doc = {
    text: "XABC",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 4;
    },
    getSectionGeometry() {
      return createPaginationTestSectionGeometry();
    },
    getSectionIndex() {
      return 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx(pos: number) {
      return pos === 0 ? normalPapx : widowPapx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        return { line: makePaginationStubLine(0, 1, "X", true, true), nextPos: 1, isParaEnd: true, isPageBreak: false };
      }
      if (pos === 1) {
        return { line: makePaginationStubLine(1, 2, "A", true, false), nextPos: 2, isParaEnd: false, isPageBreak: false };
      }
      if (pos === 2) {
        return { line: makePaginationStubLine(2, 3, "B", false, false), nextPos: 3, isParaEnd: false, isPageBreak: false };
      }
      return { line: makePaginationStubLine(3, 4, "C", false, true), nextPos: 4, isParaEnd: true, isPageBreak: false };
    },
  };
  stubPaginationLayouter(layouter, { preserveManualBreak: true });

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(2);
  expect(pages[0]!.lines.map((line) => line.range.begin)).toEqual([0]);
  expect(pages[1]!.lines.map((line) => line.range.begin)).toEqual([1, 2, 3]);
});

test("computeLineVerticalBands only snaps to section grid when the paragraph opts in", () => {
  const layouter = createLayouter() as any;
  const line = {
    ascent: 10,
    descent: 4,
    baseHeight: 14,
  };
  const geo = {
    gridHeightTw: 312,
    gridSnapMode: 1,
  };

  const noSnapBands = layouter.computeLineVerticalBands(0, line, makePapx({ snapToGrid: false }), geo);
  const snapBands = layouter.computeLineVerticalBands(0, line, makePapx({ snapToGrid: true }), geo);

  expect(noSnapBands.targetHeight).toBe(14);
  expect(snapBands.targetHeight).toBeCloseTo(twipsToPixels(312), 5);
});

test("computeLineVerticalBands keeps exact spacing fixed even when snapToGrid is true", () => {
  const layouter = createLayouter() as any;
  const line = {
    ascent: 10,
    descent: 4,
    baseHeight: 14,
  };
  const geo = {
    gridHeightTw: 312,
    gridSnapMode: 1,
  };

  const exactBands = layouter.computeLineVerticalBands(
    0,
    line,
    makePapx({ snapToGrid: true, lineSpacing: { rule: "exact", value: 400 } }),
    geo,
  );

  expect(exactBands.targetHeight).toBeCloseTo(twipsToPixels(400), 5);
});

test("computeLineVerticalBands keeps non-single exact spacing for empty lines", () => {
  const layouter = createLayouter() as any;
  const line = {
    ascent: 10,
    descent: 4,
    baseHeight: 14,
    glyphs: [],
  };
  const geo = {
    gridHeightTw: 312,
    gridSnapMode: 1,
  };

  const exactBands = layouter.computeLineVerticalBands(
    0,
    line,
    makePapx({ snapToGrid: true, lineSpacing: { rule: "exact", value: 560 } }),
    geo,
  );

  expect(exactBands.targetHeight).toBeCloseTo(twipsToPixels(560), 5);
});

test("computeLineVerticalBands falls back to single-spacing grid height for empty exact single-spacing lines", () => {
  const layouter = createLayouter() as any;
  const line = {
    ascent: 10,
    descent: 4,
    baseHeight: 14,
    glyphs: [],
  };
  const geo = {
    gridHeightTw: 312,
    gridSnapMode: 1,
  };

  const exactBands = layouter.computeLineVerticalBands(
    0,
    line,
    makePapx({ snapToGrid: true, lineSpacing: { rule: "exact", value: 240 } }),
    geo,
  );

  expect(exactBands.targetHeight).toBeCloseTo(twipsToPixels(312), 5);
});

test("computeLineVerticalBands snaps atLeast spacing up to whole grid rows when snapToGrid is enabled", () => {
  const layouter = createLayouter() as any;
  const line = {
    ascent: 10,
    descent: 4,
    baseHeight: 14,
  };
  const geo = {
    gridHeightTw: 312,
    gridSnapMode: 1,
  };

  const bands = layouter.computeLineVerticalBands(
    0,
    line,
    makePapx({ snapToGrid: true, lineSpacing: { rule: "atLeast", value: 420 } }),
    geo,
  );

  expect(bands.targetHeight).toBeCloseTo(twipsToPixels(420), 5);
});

test("computeLineVerticalBands uses the middle baseline band for grid-snapped atLeast lines", () => {
  const layouter = createLayouter() as any;
  const line = {
    ascent: 20.906666666666666,
    descent: 6.826666666666666,
    measureAscent: 17.706666666666667,
    measureDescent: 3.6266666666666665,
  };
  const geo = {
    gridHeightTw: 312,
    gridSnapMode: 1,
  };

  const bands = layouter.computeLineVerticalBands(
    0,
    line,
    makePapx({ snapToGrid: true, lineSpacing: { rule: "atLeast", value: 560 } }),
    geo,
  );

  expect(bands.targetHeight).toBeCloseTo(41.6, 5);
  expect(bands.baseline).toBeCloseTo(
    line.ascent + 0.5 * (bands.targetHeight - (line.ascent + line.descent)),
    5,
  );
});

test("computeLineVerticalBands expands grid-snapped auto lines against whole-grid measured text", () => {
  const layouter = createLayouter() as any;
  const line = {
    ascent: 21,
    descent: 6,
    measureAscent: 20,
    measureDescent: 4,
    baseHeight: 27,
  };
  const geo = {
    gridHeightTw: 312,
    gridSnapMode: 1,
  };

  const bands = layouter.computeLineVerticalBands(
    0,
    line,
    makePapx({ snapToGrid: true, lineSpacing: { rule: "auto", value: 360 } }),
    geo,
  );

  expect(bands.targetHeight).toBeCloseTo(twipsToPixels(312) * 2, 5);
});

test("computeLineVerticalBands keeps centered plain Song auto360 titles on two grid bands", () => {
  const layouter = createLayouter() as any;
  const titleFont = {
    ...TEST_FONT,
    family: "宋体",
    sizePx: 24,
  };
  const line = {
    ...makeLine("技", 0),
    alignment: 1,
    ascent: 37,
    descent: 10,
    measureAscent: 37,
    measureDescent: 9,
    baseHeight: 47,
    glyphs: Array.from("技术资信标").map((char, index) => ({
      position: index,
      char,
      x: index * 24,
      width: 24,
      font: titleFont,
      color: "#000",
    })),
  };
  const boldLine = {
    ...line,
    glyphs: line.glyphs.map((glyph) => ({
      ...glyph,
      font: { ...titleFont, bold: true },
    })),
  };
  const geo = {
    gridHeightTw: 312,
    gridSnapMode: 1,
  };
  const papx = makePapx({ snapToGrid: true, lineSpacing: { rule: "auto", value: 360 } });

  const plainBands = layouter.computeLineVerticalBands(0, line, papx, geo);
  const boldBands = layouter.computeLineVerticalBands(0, boldLine, papx, geo);

  expect(plainBands.targetHeight).toBeCloseTo(twipsToPixels(312) * 2, 5);
  expect(boldBands.targetHeight).toBeCloseTo(twipsToPixels(312) * 3, 5);
});

test("computeLineVerticalBands snaps against the measured text box instead of CJK external leading", () => {
  const layouter = createLayouter() as any;
  const line = {
    ascent: 16.674791466666665,
    descent: 5.65054186666667,
    measureAscent: 14.599609375,
    measureDescent: 4.117838541666667,
  };
  const geo = {
    gridHeightTw: 312,
    gridSnapMode: 1,
  };

  const bands = layouter.computeLineVerticalBands(
    0,
    line,
    makePapx({ snapToGrid: true, lineSpacing: { rule: "atLeast", value: 300 } }),
    geo,
  );

  expect(bands.targetHeight).toBeCloseTo(line.ascent + line.descent, 5);
});

test("computeLineVerticalBands keeps compressed auto line-only bands on the natural text path", () => {
  const layouter = createLayouter() as any;
  const line = {
    ascent: 20.299746133333336,
    descent: 6.878920533333331,
    measureAscent: 17.163746133333337,
    measureDescent: 3.742920533333331,
    baseHeight: 27.178666666666665,
  };
  const geo = {
    gridHeightTw: 312,
    gridSnapMode: 2,
  };

  const bands = layouter.computeLineVerticalBands(
    0,
    line,
    makePapx({ snapToGrid: true, lineSpacing: { rule: "auto", value: 219 } }),
    geo,
  );

  expect(bands.targetHeight).toBeCloseTo(24.8, 1);
  expect(bands.targetHeight).toBeGreaterThan(twipsToPixels(312) * (219 / 240));
  expect(bands.targetHeight).toBeLessThan(twipsToPixels(312) * (219 / 120));
});

test("splitTableRow keeps only fully fitting lines in the head segment", () => {
  const layouter = createLayouter() as any;
  const row = {
    topPx: 100,
    heightPx: 80,
    trPr: {},
    cells: [{
      lines: [
        { rect: { top: 100, height: 20 }, baseline: 10, ascent: 8, descent: 2, cellTransform: undefined },
        { rect: { top: 125, height: 20 }, baseline: 10, ascent: 8, descent: 2, cellTransform: undefined },
        { rect: { top: 160, height: 20 }, baseline: 10, ascent: 8, descent: 2, cellTransform: undefined },
      ],
      contentHeight: 80,
    }],
  } as any;

  const split = layouter.splitTableRow(row, 50);

  expect(split).not.toBeNull();
  expect(split.head.heightPx).toBe(60);
  expect(split.head.cells[0].lines).toHaveLength(2);
  expect(split.tail.heightPx).toBe(20);
  expect(split.tail.cells[0].lines).toHaveLength(1);
});

test("splitTableRow preserves the row top content inset on continuation fragments", () => {
  const layouter = createLayouter() as any;
  const row = {
    topPx: 100,
    heightPx: 68.2,
    trPr: {},
    cells: [{
      lines: [
        { rect: { top: 102.5, height: 20.8 }, baseline: 10, ascent: 8, descent: 2, cellTransform: undefined },
        { rect: { top: 123.3, height: 20.8 }, baseline: 10, ascent: 8, descent: 2, cellTransform: undefined },
        { rect: { top: 144.1, height: 20.8 }, baseline: 10, ascent: 8, descent: 2, cellTransform: undefined },
      ],
      contentHeight: 68.2,
      tcPr: { marginBottom: 22 },
    }],
  } as any;

  const split = layouter.splitTableRow(row, 40);

  expect(split).not.toBeNull();
  expect(split!.head.cells[0].lines).toHaveLength(2);
  expect(split!.tail.cells[0].lines).toHaveLength(1);
  expect(split!.tail.cells[0].lines[0]!.rect.top).toBeCloseTo(146.6, 6);
  expect(split!.tail.heightPx).toBeCloseTo(24.766667, 6);

  layouter.normalizeSplitTableRowTailFragment(split!.tail);

  expect(split!.tail.cells[0].lines[0]!.rect.top).toBeCloseTo(146.6, 6);
  expect(split!.tail.heightPx).toBeCloseTo(24.766667, 6);
});

test("splitTableRow rejects a single-band margin row when no continuation slack remains", () => {
  const layouter = createLayouter() as any;
  const row = {
    topPx: 100,
    heightPx: 68.2,
    trPr: {},
    cells: [{
      lines: [
        {
          rect: { top: 102.5, height: 20.8 },
          baseline: 10,
          ascent: 8,
          descent: 2,
          isParaFirst: true,
          isParaLast: false,
          cellTransform: undefined,
        },
        {
          rect: { top: 123.3, height: 20.8 },
          baseline: 10,
          ascent: 8,
          descent: 2,
          isParaFirst: false,
          isParaLast: false,
          cellTransform: undefined,
        },
        {
          rect: { top: 144.1, height: 20.8 },
          baseline: 10,
          ascent: 8,
          descent: 2,
          isParaFirst: false,
          isParaLast: true,
          cellTransform: undefined,
        },
      ],
      contentHeight: 68.2,
      tcPr: { marginTop: 22, marginBottom: 22 },
    }],
  } as any;

  expect(layouter.splitTableRow(row, 24)).toBeNull();
});

test("splitTableRow keeps a two-line cell paragraph together instead of splitting it 1+1", () => {
  const layouter = createLayouter() as any;
  const row = {
    topPx: 990,
    heightPx: 41.6,
    trPr: {},
    cells: [{
      lines: [
        {
          rect: { top: 990, height: 20.8 },
          baseline: 15.43,
          ascent: 10.7,
          descent: 4.64,
          isParaFirst: true,
          isParaLast: false,
          cellTransform: undefined,
        },
        {
          rect: { top: 1010.8, height: 20.8 },
          baseline: 15.43,
          ascent: 10.7,
          descent: 4.64,
          isParaFirst: false,
          isParaLast: true,
          cellTransform: undefined,
        },
      ],
      contentHeight: 41.6,
    }],
  } as any;

  expect(layouter.splitTableRow(row, 21)).toBeNull();
});

test("splitTableRow keeps centered short label cells whole while splitting long sibling content", () => {
  const layouter = createLayouter() as any;
  const row = {
    topPx: 900,
    heightPx: 180,
    trPr: {},
    cells: [
      {
        tcPr: { rawVerticalAlign: "center" },
        lines: [
          {
            rect: { top: 985, height: 20 },
            baseline: 15,
            ascent: 10,
            descent: 4,
            isParaFirst: true,
            isParaLast: false,
            cellTransform: undefined,
          },
          {
            rect: { top: 1007, height: 20 },
            baseline: 15,
            ascent: 10,
            descent: 4,
            isParaFirst: false,
            isParaLast: true,
            cellTransform: undefined,
          },
        ],
        contentHeight: 40,
      },
      {
        tcPr: {},
        lines: [
          {
            rect: { top: 902, height: 20 },
            baseline: 15,
            ascent: 10,
            descent: 4,
            isParaFirst: true,
            isParaLast: false,
            cellTransform: undefined,
          },
          {
            rect: { top: 923, height: 20 },
            baseline: 15,
            ascent: 10,
            descent: 4,
            isParaFirst: false,
            isParaLast: false,
            cellTransform: undefined,
          },
          {
            rect: { top: 944, height: 20 },
            baseline: 15,
            ascent: 10,
            descent: 4,
            isParaFirst: false,
            isParaLast: false,
            cellTransform: undefined,
          },
          {
            rect: { top: 965, height: 20 },
            baseline: 15,
            ascent: 10,
            descent: 4,
            isParaFirst: false,
            isParaLast: false,
            cellTransform: undefined,
          },
          {
            rect: { top: 986, height: 20 },
            baseline: 15,
            ascent: 10,
            descent: 4,
            isParaFirst: false,
            isParaLast: false,
            cellTransform: undefined,
          },
          {
            rect: { top: 1007, height: 20 },
            baseline: 15,
            ascent: 10,
            descent: 4,
            isParaFirst: false,
            isParaLast: false,
            cellTransform: undefined,
          },
          {
            rect: { top: 1028, height: 20 },
            baseline: 15,
            ascent: 10,
            descent: 4,
            isParaFirst: false,
            isParaLast: false,
            cellTransform: undefined,
          },
          {
            rect: { top: 1049, height: 20 },
            baseline: 15,
            ascent: 10,
            descent: 4,
            isParaFirst: false,
            isParaLast: true,
            cellTransform: undefined,
          },
        ],
        contentHeight: 167,
      },
    ],
  } as any;

  const split = layouter.splitTableRow(row, 106);

  expect(split).not.toBeNull();
  expect(split!.head.heightPx).toBeCloseTo(107, 6);
  expect(split!.head.cells[0]!.lines).toHaveLength(2);
  expect(split!.tail.cells[0]!.lines).toHaveLength(0);
  expect(split!.head.cells[0]!.lines[0]!.rect.top).toBeCloseTo(932.5, 6);
  expect(split!.head.cells[1]!.lines).toHaveLength(5);
  expect(split!.tail.cells[1]!.lines).toHaveLength(3);
});

test("splitTableRow backs up to an earlier band to avoid orphaning the tail paragraph", () => {
  const layouter = createLayouter() as any;
  const row = {
    topPx: 990,
    heightPx: 124.8,
    trPr: {},
    cells: [{
      lines: [
        {
          rect: { top: 990, height: 20.8 },
          baseline: 15.43,
          ascent: 10.7,
          descent: 4.64,
          isParaFirst: true,
          isParaLast: false,
          cellTransform: undefined,
        },
        {
          rect: { top: 1010.8, height: 20.8 },
          baseline: 15.43,
          ascent: 10.7,
          descent: 4.64,
          isParaFirst: false,
          isParaLast: true,
          cellTransform: undefined,
        },
        {
          rect: { top: 1031.6, height: 20.8 },
          baseline: 15.43,
          ascent: 10.7,
          descent: 4.64,
          isParaFirst: true,
          isParaLast: false,
          cellTransform: undefined,
        },
        {
          rect: { top: 1052.4, height: 20.8 },
          baseline: 15.43,
          ascent: 10.7,
          descent: 4.64,
          isParaFirst: false,
          isParaLast: true,
          cellTransform: undefined,
        },
        {
          rect: { top: 1073.2, height: 20.8 },
          baseline: 15.43,
          ascent: 10.7,
          descent: 4.64,
          isParaFirst: true,
          isParaLast: false,
          cellTransform: undefined,
        },
        {
          rect: { top: 1094, height: 20.8 },
          baseline: 15.43,
          ascent: 10.7,
          descent: 4.64,
          isParaFirst: false,
          isParaLast: true,
          cellTransform: undefined,
        },
      ],
      contentHeight: 124.8,
    }],
  } as any;

  const split = layouter.splitTableRow(row, 110);

  expect(split).not.toBeNull();
  expect(split!.head.heightPx).toBeCloseTo(83.2, 6);
  expect(split!.head.cells[0].lines).toHaveLength(4);
  expect(split!.tail.cells[0].lines).toHaveLength(2);
  expect(split!.tail.cells[0].lines[0]!.rect.top).toBeCloseTo(1073.2, 6);
});

test("splitTableRow keeps the row together when only one table band fits before the break", () => {
  const layouter = createLayouter() as any;
  const row = {
    topPx: 990,
    heightPx: 62.4,
    trPr: {},
    cells: [
      {
        lines: [
          {
            rect: { top: 990, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: true,
            isParaLast: true,
            cellTransform: undefined,
          },
          {
            rect: { top: 1010.8, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: true,
            isParaLast: true,
            cellTransform: undefined,
          },
        ],
        contentHeight: 41.6,
      },
      {
        lines: [
          {
            rect: { top: 990, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: true,
            isParaLast: true,
            cellTransform: undefined,
          },
          {
            rect: { top: 1010.8, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: true,
            isParaLast: true,
            cellTransform: undefined,
          },
          {
            rect: { top: 1031.6, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: true,
            isParaLast: true,
            cellTransform: undefined,
          },
        ],
        contentHeight: 62.4,
      },
    ],
  } as any;

  expect(layouter.splitTableRow(row, 21)).toBeNull();
});

test("splitTableRow allows a single-band head when it carries a continued table-cell paragraph", () => {
  const layouter = createLayouter() as any;
  const row = {
    topPx: 990,
    heightPx: 62.4,
    trPr: {},
    cells: [
      {
        lines: [
          {
            rect: { top: 990, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: true,
            isParaLast: false,
            cellTransform: undefined,
          },
        ],
        contentHeight: 20.8,
      },
      {
        lines: [
          {
            rect: { top: 990, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: true,
            isParaLast: true,
            cellTransform: undefined,
          },
          {
            rect: { top: 1010.8, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: false,
            isParaLast: false,
            cellTransform: undefined,
          },
          {
            rect: { top: 1031.6, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: false,
            isParaLast: true,
            cellTransform: undefined,
          },
        ],
        contentHeight: 62.4,
      },
    ],
  } as any;

  const split = layouter.splitTableRow(row, 21);

  expect(split).not.toBeNull();
  expect(split!.head.heightPx).toBeCloseTo(20.8, 6);
  expect(split!.head.cells[0]!.lines).toHaveLength(1);
  expect(split!.head.cells[1]!.lines).toHaveLength(1);
  expect(split!.tail.cells[1]!.lines).toHaveLength(2);
});

test("splitTableRow counts reanchored row-header lines when allowing a single-band head", () => {
  const layouter = createLayouter() as any;
  const row = {
    topPx: 990,
    heightPx: 124.8,
    trPr: {},
    cells: [
      {
        tcPr: {},
        lines: [
          {
            rect: { top: 1031.6, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            cellTransform: undefined,
          },
        ],
        contentHeight: 20.8,
      },
      {
        tcPr: {},
        lines: [
          {
            rect: { top: 990, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: true,
            isParaLast: false,
            cellTransform: undefined,
          },
          {
            rect: { top: 1010.8, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: false,
            isParaLast: false,
            cellTransform: undefined,
          },
          {
            rect: { top: 1031.6, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: false,
            isParaLast: true,
            cellTransform: undefined,
          },
        ],
        contentHeight: 62.4,
      },
    ],
  } as any;

  const split = layouter.splitTableRow(row, 21);

  expect(split).not.toBeNull();
  expect(split!.head.heightPx).toBeCloseTo(20.8, 6);
  expect(split!.head.cells[0]!.lines).toHaveLength(1);
  expect(split!.head.cells[1]!.lines).toHaveLength(1);
  expect(split!.tail.cells[1]!.lines).toHaveLength(2);
});

test("splitTableRow moves centered short cell content into the fitting head fragment", () => {
  const layouter = createLayouter() as any;
  const row = {
    topPx: 990,
    heightPx: 124.8,
    trPr: {},
    cells: [
      {
        tcPr: { rawVerticalAlign: "center" },
        lines: [
          {
            rect: { top: 1031.6, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            cellTransform: undefined,
          },
          {
            rect: { top: 1052.4, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            cellTransform: undefined,
          },
        ],
        contentHeight: 41.6,
      },
      {
        tcPr: {},
        lines: [
          {
            rect: { top: 990, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: true,
            isParaLast: true,
            cellTransform: undefined,
          },
          {
            rect: { top: 1010.8, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: false,
            isParaLast: true,
            cellTransform: undefined,
          },
          {
            rect: { top: 1031.6, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: false,
            isParaLast: true,
            cellTransform: undefined,
          },
        ],
        contentHeight: 62.4,
      },
    ],
  } as any;

  const split = layouter.splitTableRow(row, 45);

  expect(split).not.toBeNull();
  expect(split!.head.cells[0]!.lines).toHaveLength(2);
  expect(split!.head.cells[0]!.lines[0]!.rect.top).toBeCloseTo(990, 6);
  expect(split!.tail.cells[0]!.lines).toHaveLength(0);
});

test("splitTableRow reanchors short split-row header cells into the fitting head fragment", () => {
  const layouter = createLayouter() as any;
  const row = {
    topPx: 990,
    heightPx: 124.8,
    trPr: {},
    cells: [
      {
        tcPr: {},
        lines: [
          {
            rect: { top: 1031.6, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            cellTransform: undefined,
          },
        ],
        contentHeight: 20.8,
      },
      {
        tcPr: {},
        lines: [
          {
            rect: { top: 990, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: true,
            isParaLast: true,
            cellTransform: undefined,
          },
          {
            rect: { top: 1010.8, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: false,
            isParaLast: true,
            cellTransform: undefined,
          },
          {
            rect: { top: 1031.6, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: false,
            isParaLast: true,
            cellTransform: undefined,
          },
        ],
        contentHeight: 62.4,
      },
    ],
  } as any;

  const split = layouter.splitTableRow(row, 45);

  expect(split).not.toBeNull();
  expect(split!.head.cells[0]!.lines).toHaveLength(1);
  expect(split!.head.cells[0]!.lines[0]!.rect.top).toBeCloseTo(990, 6);
  expect(split!.tail.cells[0]!.lines).toHaveLength(0);
});

test("splitTableRow reanchors multi-line split-row header cells before partitioning", () => {
  const layouter = createLayouter() as any;
  const row = {
    topPx: 990,
    heightPx: 124.8,
    trPr: {},
    cells: [
      {
        tcPr: {},
        lines: [
          {
            rect: { top: 1052.4, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            cellTransform: undefined,
          },
          {
            rect: { top: 1073.2, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            cellTransform: undefined,
          },
          {
            rect: { top: 1094, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            cellTransform: undefined,
          },
        ],
        contentHeight: 62.4,
      },
      {
        tcPr: {},
        lines: [
          {
            rect: { top: 990, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: true,
            isParaLast: true,
            cellTransform: undefined,
          },
          {
            rect: { top: 1010.8, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: false,
            isParaLast: true,
            cellTransform: undefined,
          },
          {
            rect: { top: 1031.6, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            isParaFirst: false,
            isParaLast: true,
            cellTransform: undefined,
          },
        ],
        contentHeight: 62.4,
      },
    ],
  } as any;

  const split = layouter.splitTableRow(row, 45);

  expect(split).not.toBeNull();
  expect(split!.head.cells[0]!.lines).toHaveLength(2);
  expect(split!.head.cells[0]!.lines[0]!.rect.top).toBeCloseTo(990, 6);
  expect(split!.head.cells[0]!.lines[1]!.rect.top).toBeCloseTo(1010.8, 6);
  expect(split!.tail.cells[0]!.lines).toHaveLength(1);
  expect(split!.tail.cells[0]!.lines[0]!.rect.top).toBeCloseTo(1031.6, 6);
});

test("splitOverflowingTableRowLines moves vertical overflow into a zero-height tail row", () => {
  const layouter = createLayouter() as any;
  const row = {
    topPx: 930,
    heightPx: 21,
    trPr: {},
    cells: [
      {
        tcPr: {},
        lines: [
          {
            rect: { top: 930, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            cellTransform: undefined,
          },
        ],
        contentHeight: 20.8,
      },
      {
        tcPr: {},
        lines: [
          {
            rect: { top: 930, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            cellTransform: undefined,
          },
          {
            rect: { top: 950.8, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            cellTransform: undefined,
          },
          {
            rect: { top: 971.6, height: 20.8 },
            baseline: 15.43,
            ascent: 10.7,
            descent: 4.64,
            cellTransform: undefined,
          },
        ],
        contentHeight: 62.4,
      },
    ],
  } as any;

  const split = layouter.splitOverflowingTableRowLines(row, 972);

  expect(split).not.toBeNull();
  expect(split!.head.heightPx).toBe(21);
  expect(split!.head.cells[1]!.lines).toHaveLength(2);
  expect(split!.tail.heightPx).toBe(0);
  expect(split!.tail.topPx).toBe(972);
  expect(split!.tail.cells[1]!.lines).toHaveLength(1);
  expect(split!.tail.cells[1]!.lines[0]!.rect.top).toBeCloseTo(972, 6);
});

test("splitTableRow returns null when no line fully fits before the page boundary", () => {
  const layouter = createLayouter() as any;
  const row = {
    topPx: 100,
    heightPx: 60,
    trPr: {},
    cells: [{
      lines: [
        { rect: { top: 100.33, height: 20 }, baseline: 10, ascent: 8, descent: 2, cellTransform: undefined },
        { rect: { top: 125.33, height: 20 }, baseline: 10, ascent: 8, descent: 2, cellTransform: undefined },
      ],
      contentHeight: 60,
    }],
  } as any;

  expect(layouter.splitTableRow(row, 10)).toBeNull();
});

test("normalizeSplitTableRowTailFragment removes consumed top gap from continued cell content", () => {
  const layouter = createLayouter() as any;
  const row = {
    topPx: 200,
    heightPx: 50,
    cells: [
      {
        lines: [
          { rect: { top: 200, height: 20 }, baseline: 10, ascent: 8, descent: 2, cellTransform: undefined },
          { rect: { top: 220, height: 20 }, baseline: 10, ascent: 8, descent: 2, cellTransform: undefined },
        ],
        contentHeight: 40,
      },
      {
        lines: [
          { rect: { top: 210, height: 20 }, baseline: 10, ascent: 8, descent: 2, cellTransform: undefined },
          { rect: { top: 230, height: 20 }, baseline: 10, ascent: 8, descent: 2, cellTransform: undefined },
        ],
        contentHeight: 50,
      },
    ],
  } as any;

  layouter.normalizeSplitTableRowTailFragment(row);

  expect(row.cells[0].lines[0]!.rect.top).toBe(200);
  expect(row.cells[1].lines[0]!.rect.top).toBe(200);
  expect(row.cells[1].lines[1]!.rect.top).toBe(220);
  expect(row.cells[1].contentHeight).toBe(40);
  expect(row.heightPx).toBe(40);
});

test("splitTableRow keeps a single-band tight auto-spaced row together when its WPS fit bottom crosses the split", () => {
  const layouter = createLayouter() as any;
  const row = {
    topPx: 990,
    heightPx: 38.64266666666667,
    trPr: {},
    cells: [{
      lines: [
        {
          rect: { top: 990, height: 16 },
          baseline: 12.8,
          ascent: 13.706666666666667,
          descent: 5.706666666666667,
          cellTransform: undefined,
        },
        {
          rect: { top: 1010.136, height: 16 },
          baseline: 12.8,
          ascent: 13.706666666666667,
          descent: 5.706666666666667,
          cellTransform: undefined,
        },
      ],
      contentHeight: 38.64266666666667,
    }],
  } as any;

  const split = layouter.splitTableRow(row, 21);

  expect(split).toBeNull();
});


test("layoutAll breaks a grid-snapped auto line before its full line box overflows the page", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({
    lineSpacing: { rule: "auto", value: 360 },
    snapToGrid: true,
    widowControl: false,
  });
  const templateLine = {
    rect: { left: 40, top: 0, width: 120, height: 19.413333333333334 },
    baseline: 13.706666666666667,
    ascent: 12.6953125,
    descent: 3.580729166666667,
    measureAscent: 12.6953125,
    measureDescent: 3.580729166666667,
    glyphs: [{ position: 0, char: "A", x: 0, width: 10, font: TEST_FONT, color: "#000" }],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };

  const makeStubLine = (begin: number, end: number, char: string) => ({
    ...structuredClone(templateLine),
    range: { begin, end },
    glyphs: [{ position: begin, char, x: 0, width: 10, font: TEST_FONT, color: "#000" }],
  });

  layouter.doc = {
    text: "A\rB\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 4;
    },
    getSectionGeometry() {
      return {
        pageWidth: 1800,
        pageHeight: 2200,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 600,
        marginBottom: 975,
        contentWidth: 600,
        contentHeight: 825,
        gridHeightTw: 312,
        gridSnapMode: 1,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
    getSectionIndex() {
      return 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return papx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        return { line: makeStubLine(0, 2, "A"), nextPos: 2, isParaEnd: true, isPageBreak: false };
      }
      return { line: makeStubLine(2, 4, "B"), nextPos: 4, isParaEnd: true, isPageBreak: false };
    },
  };
  layouter.preResolveWrapFloats = () => [];
  layouter.calcWrapPlacement = (_wraps: unknown, _top: number, _bottom: number, left: number, right: number) => ({
    left,
    right,
    skipToY: 0,
  });
  layouter.calcSpaceBefore = () => 0;
  layouter.calcRawSpaceAfter = () => 0;
  layouter.calcSpaceAfter = () => 0;
  layouter.applyBorders = () => {};
  layouter.shouldSkipManualBreakLine = () => false;
  layouter.getNoteReserveAddition = () => ({ noteIndices: [], height: 0 });
  layouter.layoutFootnotes = () => {};
  layouter.layoutEndnotes = () => {};
  layouter.layoutHeadersFooters = () => {};
  layouter.layoutLineNumbers = () => {};
  layouter.resolveFloatingImages = () => {};
  layouter.layoutPageBorders = () => {};
  layouter.layoutColumnSeparators = () => {};
  layouter.numState = {};

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(2);
  expect(pages[0]!.lines).toHaveLength(1);
  expect(pages[1]!.lines).toHaveLength(1);
  expect(pages[1]!.lines[0]!.range.begin).toBe(2);
});

test("layoutAll breaks a line when its adjusted bottom exceeds the committed line box", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({ widowControl: false });
  const templateLine = {
    rect: { left: 40, top: 0, width: 120, height: 24 },
    baseline: 26.933333333333334,
    ascent: 29.866666666666667,
    descent: 0,
    glyphs: [{ position: 0, char: "\u0001", x: 0, width: 10, font: TEST_FONT, color: "#000" }],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };

  const makeStubLine = (begin: number, end: number) => ({
    ...structuredClone(templateLine),
    range: { begin, end },
    glyphs: [{ position: begin, char: "\u0001", x: 0, width: 10, font: TEST_FONT, color: "#000" }],
  });

  layouter.doc = {
    text: "\u0001\r\u0001\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 4;
    },
    getSectionGeometry() {
      return {
        pageWidth: 1800,
        pageHeight: 1200,
        marginLeft: 0,
        marginRight: 0,
        marginTop: 0,
        marginBottom: 450,
        contentWidth: 1800,
        contentHeight: 750,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
    getSectionIndex() {
      return 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return papx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        return { line: makeStubLine(0, 2), nextPos: 2, isParaEnd: true, isPageBreak: false };
      }
      return { line: makeStubLine(2, 4), nextPos: 4, isParaEnd: true, isPageBreak: false };
    },
  };
  layouter.computeLineVerticalBands = (_lineTopAbs: number, line: LayoutLine) => ({
    naturalHeight: line.rect.height,
    targetHeight: line.rect.height,
    baseline: line.baseline,
    textTop: 0,
    textBottom: line.rect.height,
  });
  layouter.preResolveWrapFloats = () => [];
  layouter.calcWrapPlacement = (_wraps: unknown, _top: number, _bottom: number, left: number, right: number) => ({
    left,
    right,
    skipToY: 0,
  });
  layouter.calcSpaceBefore = () => 0;
  layouter.calcRawSpaceAfter = () => 0;
  layouter.calcSpaceAfter = () => 0;
  layouter.applyBorders = () => {};
  layouter.shouldSkipManualBreakLine = () => false;
  layouter.getNoteReserveAddition = () => ({ noteIndices: [], height: 0 });
  layouter.layoutFootnotes = () => {};
  layouter.layoutEndnotes = () => {};
  layouter.layoutHeadersFooters = () => {};
  layouter.layoutLineNumbers = () => {};
  layouter.resolveFloatingImages = () => {};
  layouter.layoutPageBorders = () => {};
  layouter.layoutColumnSeparators = () => {};
  layouter.numState = {};

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(2);
  expect(pages[0]!.lines).toHaveLength(1);
  expect(pages[1]!.lines).toHaveLength(1);
  expect(pages[1]!.lines[0]!.range.begin).toBe(2);
});

test("layoutAll re-breaks an overflowing line with the next column's exact width and left edge", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({ widowControl: false });
  const breakCalls: Array<{ pos: number; width: number; left: number }> = [];

  layouter.doc = {
    text: "A\rB\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 4;
    },
    getSectionGeometry() {
      return {
        pageWidth: 3000,
        pageHeight: 2400,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 600,
        marginBottom: 900,
        contentWidth: 1800,
        contentHeight: 900,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 2,
        columnSpaceTw: 300,
        columnSeparator: false,
        columnItemsTw: [
          { widthTw: 900, spaceTw: 300 },
          { widthTw: 600, spaceTw: 0 },
        ],
        breakType: 0,
      };
    },
    getSectionIndex() {
      return 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return papx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number, _end: number, width: number, _top: number, left: number) {
      breakCalls.push({ pos, width, left });
      if (pos === 0) {
        return {
          line: {
            ...makeLine("A", 0, 0, left),
            range: { begin: 0, end: 2 },
            rect: { left, top: 0, width, height: 50 },
          },
          nextPos: 2,
          isParaEnd: true,
          isPageBreak: false,
        };
      }
      return {
        line: {
          ...makeLine("B", 2, 0, left),
          range: { begin: 2, end: 4 },
          rect: { left, top: 0, width, height: 20 },
        },
        nextPos: 4,
        isParaEnd: true,
        isPageBreak: false,
      };
    },
  };
  layouter.preResolveWrapFloats = () => [];
  layouter.calcWrapPlacement = (_wraps: unknown, _top: number, _bottom: number, left: number, right: number) => ({
    left,
    right,
    skipToY: 0,
  });
  layouter.computeLineVerticalBands = (_lineTopAbs: number, line: LayoutLine) => ({
    naturalHeight: line.rect.height,
    targetHeight: line.rect.height,
    baseline: line.baseline,
    textTop: 0,
    textBottom: line.rect.height,
  });
  layouter.calcSpaceBefore = () => 0;
  layouter.calcRawSpaceAfter = () => 0;
  layouter.calcSpaceAfter = () => 0;
  layouter.applyBorders = () => {};
  layouter.shouldSkipManualBreakLine = () => false;
  layouter.getNoteReserveAddition = () => ({ noteIndices: [], height: 0 });
  layouter.layoutFootnotes = () => {};
  layouter.layoutEndnotes = () => {};
  layouter.layoutHeadersFooters = () => {};
  layouter.layoutLineNumbers = () => {};
  layouter.resolveFloatingImages = () => {};
  layouter.layoutPageBorders = () => {};
  layouter.layoutColumnSeparators = () => {};
  layouter.numState = {};

  const pages = layouter.layoutAll();
  const secondLineCalls = breakCalls.filter((call) => call.pos === 2);

  expect(pages).toHaveLength(1);
  expect(pages[0]!.lines).toHaveLength(2);
  expect(secondLineCalls).toEqual([
    { pos: 2, width: twipsToPixels(900), left: twipsToPixels(600) },
    { pos: 2, width: twipsToPixels(600), left: twipsToPixels(1800) },
  ]);
  expect(pages[0]!.lines[1]!.rect.left).toBe(twipsToPixels(1800));
});

test("layoutAll balances a completed multi-column section before a continuous section and resets to the new section's first column", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({ widowControl: false });
  const makeStubLine = (begin: number, end: number, char: string, left: number) => ({
    ...makeLine(char, begin, 0, left),
    range: { begin, end },
    rect: { left, top: 0, width: 50, height: 20 },
  });

  layouter.doc = {
    text: "A\rB\rC\rD\rE\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 10;
    },
    getSectionGeometry(sectionIndex: number) {
      if (sectionIndex === 0) {
        return {
          pageWidth: 3000,
          pageHeight: 2400,
          marginLeft: 600,
          marginRight: 600,
          marginTop: 600,
          marginBottom: 600,
          contentWidth: 1800,
          contentHeight: 900,
          gridHeightTw: 0,
          gridSnapMode: 0,
          gridCharWidthTw: 0,
          columnCount: 2,
          columnSpaceTw: 300,
          columnSeparator: false,
          breakType: 0,
        };
      }
      return {
        pageWidth: 3000,
        pageHeight: 2400,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 600,
        marginBottom: 600,
        contentWidth: 1800,
        contentHeight: 900,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 1,
      };
    },
    getSectionIndex(pos: number) {
      return pos >= 8 ? 1 : 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return papx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number, _end: number, width: number, _top: number, left: number) {
      if (pos === 0) return { line: makeStubLine(0, 2, "A", left), nextPos: 2, isParaEnd: true, isPageBreak: false };
      if (pos === 2) return { line: makeStubLine(2, 4, "B", left), nextPos: 4, isParaEnd: true, isPageBreak: false };
      if (pos === 4) return { line: makeStubLine(4, 6, "C", left), nextPos: 6, isParaEnd: true, isPageBreak: false };
      if (pos === 6) return { line: makeStubLine(6, 8, "D", left), nextPos: 8, isParaEnd: true, isPageBreak: false };
      return { line: makeStubLine(8, 10, "E", left), nextPos: 10, isParaEnd: true, isPageBreak: false };
    },
  };
  layouter.preResolveWrapFloats = () => [];
  layouter.calcWrapPlacement = (_wraps: unknown, _top: number, _bottom: number, left: number, right: number) => ({
    left,
    right,
    skipToY: 0,
  });
  layouter.computeLineVerticalBands = (_lineTopAbs: number, line: LayoutLine) => ({
    naturalHeight: line.rect.height,
    targetHeight: line.rect.height,
    baseline: line.baseline,
    textTop: 0,
    textBottom: line.rect.height,
  });
  layouter.calcSpaceBefore = () => 0;
  layouter.calcRawSpaceAfter = () => 0;
  layouter.calcSpaceAfter = () => 0;
  layouter.applyBorders = () => {};
  layouter.shouldSkipManualBreakLine = () => false;
  layouter.getNoteReserveAddition = () => ({ noteIndices: [], height: 0 });
  layouter.layoutFootnotes = () => {};
  layouter.layoutEndnotes = () => {};
  layouter.layoutHeadersFooters = () => {};
  layouter.layoutLineNumbers = () => {};
  layouter.resolveFloatingImages = () => {};
  layouter.layoutPageBorders = () => {};
  layouter.layoutColumnSeparators = () => {};
  layouter.numState = {};

  const pages = layouter.layoutAll();
  const page = pages[0]!;
  const secondColumnLeft = twipsToPixels(600 + ((1800 - 300) / 2) + 300);

  expect(pages).toHaveLength(1);
  expect(page.sectionIndex).toBe(0);
  expect(page.lines.map((line) => line.glyphs[0]!.char)).toEqual(["A", "B", "C", "D", "E"]);
  expect(page.lines[0]!.rect.left).toBe(twipsToPixels(600));
  expect(page.lines[0]!.rect.top).toBe(twipsToPixels(600));
  expect(page.lines[1]!.rect.left).toBe(twipsToPixels(600));
  expect(page.lines[1]!.rect.top).toBe(twipsToPixels(900));
  expect(page.lines[2]!.rect.left).toBe(secondColumnLeft);
  expect(page.lines[2]!.rect.top).toBe(twipsToPixels(600));
  expect(page.lines[3]!.rect.left).toBe(secondColumnLeft);
  expect(page.lines[3]!.rect.top).toBe(twipsToPixels(900));
  expect(page.lines[4]!.rect.left).toBe(twipsToPixels(600));
  expect(page.lines[4]!.rect.top).toBe(twipsToPixels(1200));
});

test("layoutAll keeps continuous sections on the same page when only margins and header distances change", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({ widowControl: false });

  layouter.doc = {
    text: "A\rB\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 4;
    },
    getSectionGeometry(sectionIndex: number) {
      if (sectionIndex === 0) {
        return {
          pageWidth: 3000,
          pageHeight: 2400,
          marginLeft: 600,
          marginRight: 600,
          marginTop: 600,
          marginBottom: 600,
          headerDistance: 720,
          footerDistance: 720,
          contentWidth: 1800,
          contentHeight: 1200,
          gridHeightTw: 0,
          gridSnapMode: 0,
          gridCharWidthTw: 0,
          columnCount: 1,
          columnSpaceTw: 0,
          columnSeparator: false,
          breakType: 0,
        };
      }
      return {
        pageWidth: 3000,
        pageHeight: 2400,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 720,
        marginBottom: 720,
        headerDistance: 540,
        footerDistance: 540,
        contentWidth: 1800,
        contentHeight: 960,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 1,
      };
    },
    getSectionIndex(pos: number) {
      return pos >= 2 ? 1 : 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return papx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        return { line: makePaginationStubLine(0, 2, "A", true, true), nextPos: 2, isParaEnd: true, isPageBreak: false };
      }
      return { line: makePaginationStubLine(2, 4, "B", true, true), nextPos: 4, isParaEnd: true, isPageBreak: false };
    },
  };
  stubPaginationLayouter(layouter, { preserveManualBreak: true });

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(1);
  expect(pages[0]!.lines.map((line) => line.glyphs[0]!.char)).toEqual(["A", "B"]);
  expect(pages[0]!.lines[1]!.rect.top).toBeGreaterThan(pages[0]!.lines[0]!.rect.top);
});

test("layoutAll starts a continuous section on a new page when the next frame cannot fit the consumed height", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({ widowControl: false });

  layouter.doc = {
    text: "A\rB\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 4;
    },
    getSectionGeometry(sectionIndex: number) {
      if (sectionIndex === 0) {
        return {
          pageWidth: 3000,
          pageHeight: 2400,
          marginLeft: 600,
          marginRight: 600,
          marginTop: 600,
          marginBottom: 600,
          headerDistance: 720,
          footerDistance: 720,
          contentWidth: 1800,
          contentHeight: 1200,
          gridHeightTw: 0,
          gridSnapMode: 0,
          gridCharWidthTw: 0,
          columnCount: 1,
          columnSpaceTw: 0,
          columnSeparator: false,
          breakType: 0,
        };
      }
      return {
        pageWidth: 3000,
        pageHeight: 2400,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 720,
        marginBottom: 720,
        headerDistance: 540,
        footerDistance: 540,
        contentWidth: 1800,
        contentHeight: 600,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 1,
      };
    },
    getSectionIndex(pos: number) {
      return pos >= 2 ? 1 : 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return papx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        const line = makePaginationStubLine(0, 2, "A", true, true);
        line.rect.height = 590;
        line.baseline = 584;
        line.ascent = 582;
        line.measureAscent = 582;
        return { line, nextPos: 2, isParaEnd: true, isPageBreak: false };
      }
      return { line: makePaginationStubLine(2, 4, "B", true, true), nextPos: 4, isParaEnd: true, isPageBreak: false };
    },
  };
  stubPaginationLayouter(layouter);

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(2);
  expect(pages[0]!.lines.map((line) => line.glyphs[0]!.char)).toEqual(["A"]);
  expect(pages[1]!.sectionIndex).toBe(1);
  expect(pages[1]!.lines.map((line) => line.glyphs[0]!.char)).toEqual(["B"]);
});

test("layoutAll starts the next continuous section on a fresh page after a blank pageBreakBefore paragraph", () => {
  const layouter = createLayouter() as any;
  const normalPapx = makePapx({ widowControl: false });
  const pageBreakPapx = makePapx({ widowControl: false, pageBreakBefore: true });

  layouter.doc = {
    text: "A\r\r\f\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 5;
    },
    getSectionGeometry(sectionIndex: number) {
      if (sectionIndex === 0) {
        return {
          pageWidth: 3000,
          pageHeight: 2400,
          marginLeft: 600,
          marginRight: 600,
          marginTop: 600,
          marginBottom: 900,
          contentWidth: 1800,
          contentHeight: 900,
          gridHeightTw: 0,
          gridSnapMode: 0,
          gridCharWidthTw: 0,
          columnCount: 1,
          columnSpaceTw: 0,
          columnSeparator: false,
          breakType: 0,
        };
      }
      return {
        pageWidth: 3000,
        pageHeight: 2400,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 600,
        marginBottom: 900,
        contentWidth: 1800,
        contentHeight: 900,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 1,
      };
    },
    getSectionIndex(pos: number) {
      if (pos <= 1) return 0;
      if (pos <= 3) return 1;
      return 2;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx(pos: number) {
      return pos === 2 ? pageBreakPapx : normalPapx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        return { line: makePaginationStubLine(0, 2, "A", true, true), nextPos: 2, isParaEnd: true, isPageBreak: false };
      }
      if (pos === 2) {
        return {
          line: { ...makePaginationStubLine(2, 3, "\r", true, true), glyphs: [] },
          nextPos: 3,
          isParaEnd: true,
          isPageBreak: false,
        };
      }
      return {
        line: { ...makePaginationStubLine(4, 5, "\r", true, true), glyphs: [] },
        nextPos: 5,
        isParaEnd: true,
        isPageBreak: false,
      };
    },
  };
  stubPaginationLayouter(layouter);

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(3);
  expect(pages[0]!.lines.map((line) => line.range.begin)).toEqual([0]);
  expect(pages[1]!.lines.map((line) => line.range.begin)).toEqual([2]);
  expect(pages[2]!.lines.map((line) => line.range.begin)).toEqual([4]);
});

test("layoutAll starts a new page when a table is followed by boundary markers into the next section", () => {
  const layouter = createLayouter() as any;
  const normalPapx = makePapx({ widowControl: false });
  const tablePapx = {
    tableRow: {
      tblPr: {
        width: { type: 1, width: 2000 },
        layout: 1,
        gridColumnsTwip: [1000, 1000],
      },
      trPr: {},
      tcPr: {
        width: { type: 1, width: 1000 },
      },
    },
  };

  layouter.doc = {
    text: "A\x07B\r\b\fC\x07D\r",
    settings: {},
    sections: [],
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 10;
    },
    getSectionGeometry(sectionIndex: number) {
      return {
        ...createPaginationTestSectionGeometry(),
        breakType: sectionIndex === 0 ? 0 : 0,
        contentHeight: 900,
      };
    },
    getSectionIndex(pos: number) {
      return pos >= 6 ? 1 : 0;
    },
    getPapxAt(pos: number) {
      if (pos === 1 || pos === 7) {
        return tablePapx;
      }
      if (pos === 3 || pos === 9) {
        return {
          tableRow: {
            ...tablePapx.tableRow,
            isCellEnd: true,
          },
        };
      }
      return {};
    },
    getChpxAt() {
      return {};
    },
    getFloatingAnchorAt() {
      return undefined;
    },
  };
  layouter.resolver = {
    autoColorContext: {},
    resolveChpx() {
      return {
        font: TEST_FONT,
        color: "#000000",
        underline: false,
        underlineType: 0,
        underlineColor: undefined,
        strike: false,
        doubleStrike: false,
        vanish: false,
        caps: false,
        smallCaps: false,
        scriptPos: 0,
        spacing: 0,
        characterScale: 100,
        position: 0,
        emphasisType: 0,
        eastAsiaLanguage: "zh-CN",
        highlightColor: undefined,
        shadingColor: undefined,
        shadingTexture: undefined,
        shadingBackColor: undefined,
        shadow: false,
        outLine: false,
        emboss: false,
        imprint: false,
        revisionType: null,
        revisionAuthor: null,
        borderType: 0,
        borderColor: null,
        borderSize: 0,
        combine: false,
        combineBrackets: 0,
      };
    },
    resolvePapx() {
      return normalPapx;
    },
  };
  layouter.measurer = new EstimationFontMeasurer();
  stubPaginationLayouter(layouter);

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(2);
  expect(pages[0]!.lines.map((line) => line.range.begin)).toEqual([0, 2]);
  expect(pages[1]!.lines.map((line) => line.range.begin)).toEqual([6, 8]);
});

test("shouldPreserveShortContinuousSectionHeight only matches short 3-column sections that never reached the last column", () => {
  const layouter = createLayouter() as any;
  const geo = {
    marginLeft: 40,
    contentWidth: 360,
    columnCount: 3,
    columnSpacePx: 20,
    columnWidthPx: 106.6666666667,
    columnItemsPx: [
      { width: 106.6666666667, space: 20 },
      { width: 106.6666666667, space: 20 },
      { width: 106.6666666667, space: 20 },
    ],
  };
  const nextGeo = {
    columnCount: 1,
  };
  const shortPage = {
    lines: Array.from({ length: 8 }, (_unused, index) => ({
      ...makePaginationStubLine(index * 2, index * 2 + 2, "A", true, true),
      rect: { left: 40, top: 96 + index * 20, width: 100, height: 20 },
    })),
  };
  const fullSpanPage = {
    lines: Array.from({ length: 8 }, (_unused, index) => ({
      ...makePaginationStubLine(index * 2, index * 2 + 2, "A", true, true),
      rect: { left: index >= 6 ? 300 : index >= 3 ? 173 : 40, top: 96 + (index % 3) * 20, width: 100, height: 20 },
    })),
  };

  expect(layouter.shouldPreserveShortContinuousSectionHeight(shortPage, geo, 0, nextGeo)).toBe(true);
  expect(layouter.shouldPreserveShortContinuousSectionHeight(fullSpanPage, geo, 0, nextGeo)).toBe(false);
});

test("layoutAll advances a manual column break to the next column instead of a new page", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({ widowControl: false });

  layouter.doc = {
    text: "AB\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 3;
    },
    getSectionGeometry() {
      return {
        pageWidth: 3000,
        pageHeight: 2400,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 600,
        marginBottom: 600,
        contentWidth: 1800,
        contentHeight: 900,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 2,
        columnSpaceTw: 300,
        columnSeparator: false,
        breakType: 0,
      };
    },
    getSectionIndex() {
      return 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return papx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number, _end: number, _width: number, _top: number, left: number) {
      if (pos === 0) {
        return {
          line: {
            ...makePaginationStubLine(0, 2, "A", true, false),
            rect: { left, top: 0, width: 120, height: 20 },
          },
          nextPos: 2,
          isParaEnd: false,
          isPageBreak: false,
          manualBreakType: "column",
        };
      }
      return {
        line: {
          ...makePaginationStubLine(2, 3, "B", false, true),
          rect: { left, top: 0, width: 120, height: 20 },
        },
        nextPos: 3,
        isParaEnd: true,
        isPageBreak: false,
      };
    },
  };
  stubPaginationLayouter(layouter);

  const pages = layouter.layoutAll();
  const secondColumnLeft = twipsToPixels(600 + ((1800 - 300) / 2) + 300);

  expect(pages).toHaveLength(1);
  expect(pages[0]!.lines).toHaveLength(2);
  expect(pages[0]!.lines[0]!.rect.left).toBe(twipsToPixels(600));
  expect(pages[0]!.lines[1]!.rect.left).toBe(secondColumnLeft);
});

test("layoutAll resets a next-column section break to the section segment top", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({ widowControl: false });

  layouter.doc = {
    text: "A\rB\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 4;
    },
    getSectionGeometry(sectionIndex: number) {
      return {
        pageWidth: 3000,
        pageHeight: 2400,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 600,
        marginBottom: 600,
        contentWidth: 1800,
        contentHeight: 900,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 2,
        columnSpaceTw: 300,
        columnSeparator: false,
        breakType: sectionIndex === 0 ? 0 : 4,
      };
    },
    getSectionIndex(pos: number) {
      return pos >= 2 ? 1 : 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return papx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number, _end: number, _width: number, _top: number, left: number) {
      if (pos === 0) {
        return {
          line: {
            ...makePaginationStubLine(0, 2, "A", true, true),
            rect: { left, top: 0, width: 120, height: 20 },
          },
          nextPos: 2,
          isParaEnd: true,
          isPageBreak: false,
        };
      }
      return {
        line: {
          ...makePaginationStubLine(2, 4, "B", true, true),
          rect: { left, top: 0, width: 120, height: 20 },
        },
        nextPos: 4,
        isParaEnd: true,
        isPageBreak: false,
      };
    },
  };
  stubPaginationLayouter(layouter);

  const pages = layouter.layoutAll();
  const secondColumnLeft = twipsToPixels(600 + ((1800 - 300) / 2) + 300);

  expect(pages).toHaveLength(1);
  expect(pages[0]!.lines).toHaveLength(2);
  expect(pages[0]!.lines[0]!.rect.left).toBe(twipsToPixels(600));
  expect(pages[0]!.lines[0]!.rect.top).toBe(twipsToPixels(600));
  expect(pages[0]!.lines[1]!.rect.left).toBe(secondColumnLeft);
  expect(pages[0]!.lines[1]!.rect.top).toBe(twipsToPixels(600));
});

test("layoutAll starts a new page for next-column breaks between different multi-column layouts", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({ widowControl: false });

  layouter.doc = {
    text: "A\rB\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 4;
    },
    getSectionGeometry(sectionIndex: number) {
      return {
        pageWidth: 3000,
        pageHeight: 2400,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 600,
        marginBottom: 600,
        contentWidth: 1800,
        contentHeight: 900,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: sectionIndex === 0 ? 4 : 2,
        columnSpaceTw: 300,
        columnSeparator: false,
        breakType: sectionIndex === 0 ? 0 : 4,
      };
    },
    getSectionIndex(pos: number) {
      return pos >= 2 ? 1 : 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return papx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number, _end: number, _width: number, _top: number, left: number) {
      if (pos === 0) {
        return {
          line: {
            ...makePaginationStubLine(0, 2, "A", true, true),
            rect: { left, top: 0, width: 120, height: 20 },
          },
          nextPos: 2,
          isParaEnd: true,
          isPageBreak: false,
        };
      }
      return {
        line: {
          ...makePaginationStubLine(2, 4, "B", true, true),
          rect: { left, top: 0, width: 120, height: 20 },
        },
        nextPos: 4,
        isParaEnd: true,
        isPageBreak: false,
      };
    },
  };
  stubPaginationLayouter(layouter);

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(2);
  expect(pages[0]!.lines).toHaveLength(1);
  expect(pages[1]!.lines).toHaveLength(1);
  expect(pages[1]!.lines[0]!.rect.left).toBe(twipsToPixels(600));
  expect(pages[1]!.lines[0]!.rect.top).toBe(twipsToPixels(600));
});

test("layoutAll keeps next-column breaks on the current page when entering a multi-column layout from a single column", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({ widowControl: false });

  layouter.doc = {
    text: "A\rB\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 4;
    },
    getSectionGeometry(sectionIndex: number) {
      return {
        pageWidth: 3000,
        pageHeight: 2400,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 600,
        marginBottom: 600,
        contentWidth: 1800,
        contentHeight: 900,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: sectionIndex === 0 ? 1 : 3,
        columnSpaceTw: 300,
        columnSeparator: false,
        breakType: sectionIndex === 0 ? 0 : 4,
      };
    },
    getSectionIndex(pos: number) {
      return pos >= 2 ? 1 : 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return papx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number, _end: number, _width: number, _top: number, left: number) {
      if (pos === 0) {
        return {
          line: {
            ...makePaginationStubLine(0, 2, "A", true, true),
            rect: { left, top: 0, width: 120, height: 20 },
          },
          nextPos: 2,
          isParaEnd: true,
          isPageBreak: false,
        };
      }
      return {
        line: {
          ...makePaginationStubLine(2, 4, "B", true, true),
          rect: { left, top: 0, width: 120, height: 20 },
        },
        nextPos: 4,
        isParaEnd: true,
        isPageBreak: false,
      };
    },
  };
  stubPaginationLayouter(layouter);

  const pages = layouter.layoutAll();
  const secondColumnLeft = twipsToPixels(600 + ((1800 - 600) / 3) + 300);

  expect(pages).toHaveLength(1);
  expect(pages[0]!.lines).toHaveLength(2);
  expect(pages[0]!.lines[1]!.rect.left).toBe(secondColumnLeft);
  expect(pages[0]!.lines[1]!.rect.top).toBe(twipsToPixels(600));
});

test("layoutColumnSeparators follows the section segment after a continuous section break", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    getSectionIndex(pos: number) {
      return pos >= 2 ? 1 : 0;
    },
  };
  layouter.getPageGeo = (sectionIndex: number) => {
    if (sectionIndex === 0) {
      return {
        marginTop: 50,
        contentHeight: 300,
        marginLeft: 100,
        columnCount: 1,
        columnSeparator: false,
      };
    }
    return {
      marginTop: 50,
      contentHeight: 300,
      marginLeft: 100,
      columnCount: 2,
      columnSeparator: true,
      columnWidthPx: 100,
      columnSpacePx: 20,
      columnItemsPx: [
        { width: 100, space: 20 },
        { width: 100, space: 20 },
      ],
    };
  };

  const pages = [{
    pageIndex: 0,
    sectionIndex: 0,
    lines: [
      {
        ...makeLine("A", 0, 80, 100),
        rect: { left: 100, top: 80, width: 100, height: 20 },
      },
      {
        ...makeLine("B", 2, 160, 100),
        rect: { left: 100, top: 160, width: 100, height: 20 },
      },
    ],
  }] as any;

  layouter.layoutColumnSeparators(pages);

  expect(pages[0]!.columnSeparators).toEqual([
    '<line x1="210.00" y1="160.00" x2="210.00" y2="172.00" stroke="#000000" stroke-width="0.67"/>',
  ]);
});

test("layoutAll keeps later columns in a continuous section aligned to that section's start Y", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({ widowControl: false });
  const makeStubLine = (begin: number, end: number, char: string, left: number, height: number) => ({
    ...makeLine(char, begin, 0, left),
    range: { begin, end },
    rect: { left, top: 0, width: 50, height },
  });

  layouter.doc = {
    text: "A\rB\rC\rD\rE\rF\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 12;
    },
    getSectionGeometry(sectionIndex: number) {
      if (sectionIndex === 0) {
        return {
          pageWidth: 3000,
          pageHeight: 2400,
          marginLeft: 600,
          marginRight: 600,
          marginTop: 600,
          marginBottom: 600,
          contentWidth: 1800,
          contentHeight: 1200,
          gridHeightTw: 0,
          gridSnapMode: 0,
          gridCharWidthTw: 0,
          columnCount: 1,
          columnSpaceTw: 0,
          columnSeparator: false,
          breakType: 0,
        };
      }
      return {
        pageWidth: 3000,
        pageHeight: 2400,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 600,
        marginBottom: 600,
        contentWidth: 1800,
        contentHeight: 1200,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 2,
        columnSpaceTw: 300,
        columnSeparator: false,
        breakType: 1,
      };
    },
    getSectionIndex(pos: number) {
      return pos >= 2 ? 1 : 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return papx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number, _end: number, width: number, _top: number, left: number) {
      const height = pos === 0 ? 20 : 20;
      const char = String.fromCharCode("A".charCodeAt(0) + pos / 2);
      return {
        line: makeStubLine(pos, pos + 2, char, left, height),
        nextPos: pos + 2,
        isParaEnd: true,
        isPageBreak: false,
      };
    },
  };
  layouter.preResolveWrapFloats = () => [];
  layouter.calcWrapPlacement = (_wraps: unknown, _top: number, _bottom: number, left: number, right: number) => ({
    left,
    right,
    skipToY: 0,
  });
  layouter.computeLineVerticalBands = (_lineTopAbs: number, line: LayoutLine) => ({
    naturalHeight: line.rect.height,
    targetHeight: line.rect.height,
    baseline: line.baseline,
    textTop: 0,
    textBottom: line.rect.height,
  });
  layouter.calcSpaceBefore = () => 0;
  layouter.calcRawSpaceAfter = () => 0;
  layouter.calcSpaceAfter = () => 0;
  layouter.applyBorders = () => {};
  layouter.shouldSkipManualBreakLine = () => false;
  layouter.getNoteReserveAddition = () => ({ noteIndices: [], height: 0 });
  layouter.layoutFootnotes = () => {};
  layouter.layoutEndnotes = () => {};
  layouter.layoutHeadersFooters = () => {};
  layouter.layoutLineNumbers = () => {};
  layouter.resolveFloatingImages = () => {};
  layouter.layoutPageBorders = () => {};
  layouter.layoutColumnSeparators = () => {};
  layouter.numState = {};

  const pages = layouter.layoutAll();
  const page = pages[0]!;
  const secondColumnLeft = twipsToPixels(600 + ((1800 - 300) / 2) + 300);
  const secondColumnLines = page.lines.filter((line) => line.rect.left === secondColumnLeft);

  expect(pages).toHaveLength(1);
  expect(page.lines.map((line) => line.glyphs[0]!.char)).toEqual(["A", "B", "C", "D", "E", "F"]);
  expect(secondColumnLines).toHaveLength(2);
  expect(secondColumnLines.map((line) => line.rect.top)).toEqual([
    twipsToPixels(900),
    twipsToPixels(1200),
  ]);
});

test("balanceColumnsForContinuousSection preserves consumed height for single-column continuous sections", () => {
  const layouter = createLayouter() as any;
  const geo = {
    marginTop: 100,
    contentHeight: 400,
    columnCount: 1,
  };
  const page = {
    lines: [
      {
        ...makeLine("A", 0),
        rect: { left: 0, top: 130, width: 50, height: 20 },
        afterSpace: 0,
      },
      {
        ...makeLine("B", 1),
        rect: { left: 0, top: 160, width: 50, height: 20 },
        afterSpace: 12,
      },
    ],
  };

  const sectionBottomY = layouter.balanceColumnsForContinuousSection(page, geo, 0, 20);

  expect(sectionBottomY).toBe(92);
});

test("balanceColumnsForContinuousSection keeps balanced columns within the remaining page height", () => {
  const layouter = createLayouter() as any;
  const geo = {
    marginTop: 100,
    contentHeight: 260,
    columnCount: 2,
    columnWidthPx: 100,
    columnSpacePx: 20,
    columnItemsPx: [
      { width: 100, space: 20 },
      { width: 100, space: 20 },
    ],
    marginLeft: 40,
  };
  const page = {
    lines: [
      {
        ...makeLine("A", 0, 0, 40),
        rect: { left: 40, top: 130, width: 50, height: 50 },
      },
      {
        ...makeLine("B", 1, 0, 40),
        rect: { left: 40, top: 210, width: 50, height: 50 },
      },
    ],
  };

  const sectionBottomY = layouter.balanceColumnsForContinuousSection(page, geo, 0, 20);

  expect(page.lines[0]!.rect.left).toBe(40);
  expect(page.lines[0]!.rect.top).toBe(120);
  expect(page.lines[1]!.rect.left).toBe(160);
  expect(page.lines[1]!.rect.top).toBe(120);
  expect(sectionBottomY).toBe(70);
});

test("layoutAll keeps drop caps to the leading glyph and wraps the same paragraph beside them", () => {
  const layouter = createLayouter() as any;
  const breakCalls: Array<{ pos: number; width: number; left: number }> = [];
  const papx = makePapx({
    dropCap: { position: 1, lines: 2 },
    widowControl: false,
  });

  layouter.doc = {
    text: "AB\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 3;
    },
    getSectionGeometry() {
      return {
        pageWidth: 3000,
        pageHeight: 2400,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 600,
        marginBottom: 900,
        contentWidth: 1800,
        contentHeight: 900,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
    getSectionIndex() {
      return 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return papx;
    },
    resolveChpx() {
      return {
        font: TEST_FONT,
        color: "#000000",
      };
    },
  };
  layouter.measurer = {
    measureChar(_char: string, font: ResolvedFont) {
      return font.sizePx * 0.5;
    },
  } satisfies Pick<FontMeasurer, "measureChar">;
  layouter.lineBreaker = {
    breakLine(pos: number, _end: number, width: number, _top: number, left: number) {
      breakCalls.push({ pos, width, left });
      return {
        line: {
          ...makeLine("B", pos, 0, left),
          range: { begin: pos, end: 3 },
          rect: { left, top: 0, width, height: 24 },
        },
        nextPos: 3,
        isParaEnd: true,
        isPageBreak: false,
      };
    },
  };
  layouter.preResolveWrapFloats = () => [];
  layouter.calcWrapPlacement = (_wraps: unknown, _top: number, _bottom: number, left: number, right: number) => ({
    left,
    right,
    skipToY: 0,
  });
  layouter.computeLineVerticalBands = (_lineTopAbs: number, line: LayoutLine) => ({
    naturalHeight: line.rect.height,
    targetHeight: line.rect.height,
    baseline: line.baseline,
    textTop: 0,
    textBottom: line.rect.height,
  });
  layouter.calcSpaceBefore = () => 0;
  layouter.calcRawSpaceAfter = () => 0;
  layouter.calcSpaceAfter = () => 0;
  layouter.applyBorders = () => {};
  layouter.shouldSkipManualBreakLine = () => false;
  layouter.getNoteReserveAddition = () => ({ noteIndices: [], height: 0 });
  layouter.layoutFootnotes = () => {};
  layouter.layoutEndnotes = () => {};
  layouter.layoutHeadersFooters = () => {};
  layouter.layoutLineNumbers = () => {};
  layouter.resolveFloatingImages = () => {};
  layouter.layoutPageBorders = () => {};
  layouter.layoutColumnSeparators = () => {};
  layouter.numState = {};

  const pages = layouter.layoutAll();
  const page = pages[0]!;
  const firstBreakCall = breakCalls[0]!;

  expect(page.lines).toHaveLength(2);
  expect(page.lines[0]!.glyphs.map((glyph) => glyph.char).join("")).toBe("A");
  expect(page.lines[0]!.range).toEqual({ begin: 0, end: 1 });
  expect(page.lines[1]!.glyphs.map((glyph) => glyph.char).join("")).toBe("B");
  expect(firstBreakCall.pos).toBe(1);
  expect(firstBreakCall.left).toBeGreaterThan(twipsToPixels(600));
  expect(firstBreakCall.width).toBeLessThan(twipsToPixels(1800));
});

test("layoutAll sizes the drop-cap glyph from line height times the requested line count", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({
    dropCap: { position: 1, lines: 3 },
    widowControl: false,
  });

  layouter.doc = {
    text: "AB\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 3;
    },
    getSectionGeometry() {
      return {
        pageWidth: 3000,
        pageHeight: 2400,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 600,
        marginBottom: 900,
        contentWidth: 1800,
        contentHeight: 900,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
    getSectionIndex() {
      return 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return papx;
    },
    resolveChpx() {
      return {
        font: TEST_FONT,
        color: "#000000",
      };
    },
  };
  layouter.measurer = {
    measureChar(_char: string, font: ResolvedFont) {
      return font.sizePx * 0.5;
    },
  } satisfies Pick<FontMeasurer, "measureChar">;
  layouter.lineBreaker = {
    breakLine(pos: number, _end: number, width: number, _top: number, left: number) {
      return {
        line: {
          ...makeLine("B", pos, 0, left),
          range: { begin: pos, end: 3 },
          rect: { left, top: 0, width, height: 24 },
        },
        nextPos: 3,
        isParaEnd: true,
        isPageBreak: false,
      };
    },
  };
  layouter.preResolveWrapFloats = () => [];
  layouter.calcWrapPlacement = (_wraps: unknown, _top: number, _bottom: number, left: number, right: number) => ({
    left,
    right,
    skipToY: 0,
  });
  layouter.computeLineVerticalBands = (_lineTopAbs: number, line: LayoutLine) => ({
    naturalHeight: line.rect.height,
    targetHeight: line.rect.height,
    baseline: line.baseline,
    textTop: 0,
    textBottom: line.rect.height,
  });
  layouter.calcSpaceBefore = () => 0;
  layouter.calcRawSpaceAfter = () => 0;
  layouter.calcSpaceAfter = () => 0;
  layouter.applyBorders = () => {};
  layouter.shouldSkipManualBreakLine = () => false;
  layouter.getNoteReserveAddition = () => ({ noteIndices: [], height: 0 });
  layouter.layoutFootnotes = () => {};
  layouter.layoutEndnotes = () => {};
  layouter.layoutHeadersFooters = () => {};
  layouter.layoutLineNumbers = () => {};
  layouter.resolveFloatingImages = () => {};
  layouter.layoutPageBorders = () => {};
  layouter.layoutColumnSeparators = () => {};
  layouter.numState = {};

  const pages = layouter.layoutAll();
  const dropCapGlyph = pages[0]!.lines[0]!.glyphs[0]!;

  expect(dropCapGlyph.font.sizePx).toBeCloseTo(48.96, 5);
});

test("layoutAll reflows the current paragraph to the next page when keepLines rejects a split", () => {
  const layouter = createLayouter() as any;
  const prevPapx = makePapx({ widowControl: false });
  const keepLinesPapx = makePapx({ widowControl: false, keepLines: true });
  const templateLine = {
    rect: { left: 40, top: 0, width: 120, height: 19.413333333333334 },
    baseline: 13.706666666666667,
    ascent: 12.6953125,
    descent: 3.580729166666667,
    measureAscent: 12.6953125,
    measureDescent: 3.580729166666667,
    glyphs: [{ position: 0, char: "A", x: 0, width: 10, font: TEST_FONT, color: "#000" }],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };
  const makeStubLine = (
    begin: number,
    end: number,
    char: string,
    isParaFirst: boolean,
    isParaLast: boolean,
  ) => ({
    ...structuredClone(templateLine),
    range: { begin, end },
    glyphs: [{ position: begin, char, x: 0, width: 10, font: TEST_FONT, color: "#000" }],
    isParaFirst,
    isParaLast,
  });

  layouter.doc = {
    text: "A\rB\rC\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 6;
    },
    getSectionGeometry() {
      return {
        pageWidth: 1800,
        pageHeight: 2200,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 600,
        marginBottom: 900,
        contentWidth: 600,
        contentHeight: 780,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
    getSectionIndex() {
      return 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx(pos: number) {
      if (pos < 2) return prevPapx;
      return keepLinesPapx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        return { line: makeStubLine(0, 2, "A", true, true), nextPos: 2, isParaEnd: true, isPageBreak: false };
      }
      if (pos === 2) {
        return { line: makeStubLine(2, 4, "B", true, false), nextPos: 4, isParaEnd: false, isPageBreak: false };
      }
      return { line: makeStubLine(4, 6, "C", false, true), nextPos: 6, isParaEnd: true, isPageBreak: false };
    },
  };
  layouter.preResolveWrapFloats = () => [];
  layouter.calcWrapPlacement = (_wraps: unknown, _top: number, _bottom: number, left: number, right: number) => ({
    left,
    right,
    skipToY: 0,
  });
  layouter.computeLineVerticalBands = (_lineTopAbs: number, line: LayoutLine) => ({
    naturalHeight: line.rect.height,
    targetHeight: line.rect.height,
    baseline: line.baseline,
    textTop: 0,
    textBottom: line.rect.height,
  });
  layouter.calcSpaceBefore = () => 0;
  layouter.calcRawSpaceAfter = () => 0;
  layouter.calcSpaceAfter = () => 0;
  layouter.applyBorders = () => {};
  layouter.shouldSkipManualBreakLine = () => false;
  layouter.getNoteReserveAddition = () => ({ noteIndices: [], height: 0 });
  layouter.layoutFootnotes = () => {};
  layouter.layoutEndnotes = () => {};
  layouter.layoutHeadersFooters = () => {};
  layouter.layoutLineNumbers = () => {};
  layouter.resolveFloatingImages = () => {};
  layouter.layoutPageBorders = () => {};
  layouter.layoutColumnSeparators = () => {};
  layouter.numState = {};

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(2);
  expect(pages[0]!.lines.map((line) => line.range.begin)).toEqual([0]);
  expect(pages[1]!.lines.map((line) => line.range.begin)).toEqual([2, 4]);
});

test("layoutAll reflows the previous paragraph when keepNext blocks the next paragraph at page bottom", () => {
  const layouter = createLayouter() as any;
  const normalPapx = makePapx({ widowControl: false });
  const keepNextPapx = makePapx({ widowControl: false, keepNext: true });
  const templateLine = {
    rect: { left: 40, top: 0, width: 120, height: 19.413333333333334 },
    baseline: 13.706666666666667,
    ascent: 12.6953125,
    descent: 3.580729166666667,
    measureAscent: 12.6953125,
    measureDescent: 3.580729166666667,
    glyphs: [{ position: 0, char: "A", x: 0, width: 10, font: TEST_FONT, color: "#000" }],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };
  const makeStubLine = (begin: number, end: number, char: string) => ({
    ...structuredClone(templateLine),
    range: { begin, end },
    glyphs: [{ position: begin, char, x: 0, width: 10, font: TEST_FONT, color: "#000" }],
  });

  layouter.doc = {
    text: "A\rB\rC\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 6;
    },
    getSectionGeometry() {
      return {
        pageWidth: 1800,
        pageHeight: 2200,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 600,
        marginBottom: 900,
        contentWidth: 600,
        contentHeight: 780,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
    getSectionIndex() {
      return 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx(pos: number) {
      if (pos < 2) return normalPapx;
      if (pos < 4) return keepNextPapx;
      return normalPapx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        return { line: makeStubLine(0, 2, "A"), nextPos: 2, isParaEnd: true, isPageBreak: false };
      }
      if (pos === 2) {
        return { line: makeStubLine(2, 4, "B"), nextPos: 4, isParaEnd: true, isPageBreak: false };
      }
      return { line: makeStubLine(4, 6, "C"), nextPos: 6, isParaEnd: true, isPageBreak: false };
    },
  };
  layouter.preResolveWrapFloats = () => [];
  layouter.calcWrapPlacement = (_wraps: unknown, _top: number, _bottom: number, left: number, right: number) => ({
    left,
    right,
    skipToY: 0,
  });
  layouter.computeLineVerticalBands = (_lineTopAbs: number, line: LayoutLine) => ({
    naturalHeight: line.rect.height,
    targetHeight: line.rect.height,
    baseline: line.baseline,
    textTop: 0,
    textBottom: line.rect.height,
  });
  layouter.calcSpaceBefore = () => 0;
  layouter.calcRawSpaceAfter = () => 0;
  layouter.calcSpaceAfter = () => 0;
  layouter.applyBorders = () => {};
  layouter.shouldSkipManualBreakLine = () => false;
  layouter.getNoteReserveAddition = () => ({ noteIndices: [], height: 0 });
  layouter.layoutFootnotes = () => {};
  layouter.layoutEndnotes = () => {};
  layouter.layoutHeadersFooters = () => {};
  layouter.layoutLineNumbers = () => {};
  layouter.resolveFloatingImages = () => {};
  layouter.layoutPageBorders = () => {};
  layouter.layoutColumnSeparators = () => {};
  layouter.numState = {};

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(2);
  expect(pages[0]!.lines.map((line) => line.range.begin)).toEqual([0]);
  expect(pages[1]!.lines.map((line) => line.range.begin)).toEqual([2, 4]);
});

test("layoutAll keeps zero-after keepLines headings in the keepNext reflow chain", () => {
  const layouter = createLayouter() as any;
  const normalPapx = makePapx({ widowControl: false });
  const keepHeadingPapx = makePapx({
    widowControl: false,
    keepNext: true,
    keepLines: true,
    paraMarginAfter: 0,
  });
  const templateLine = {
    rect: { left: 40, top: 0, width: 120, height: 19.413333333333334 },
    baseline: 13.706666666666667,
    ascent: 12.6953125,
    descent: 3.580729166666667,
    measureAscent: 12.6953125,
    measureDescent: 3.580729166666667,
    glyphs: [{ position: 0, char: "A", x: 0, width: 10, font: TEST_FONT, color: "#000" }],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };
  const makeStubLine = (begin: number, end: number, char: string) => ({
    ...structuredClone(templateLine),
    range: { begin, end },
    glyphs: [{ position: begin, char, x: 0, width: 10, font: TEST_FONT, color: "#000" }],
  });

  layouter.doc = {
    text: "A\rB\rC\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 6;
    },
    getSectionGeometry() {
      return {
        pageWidth: 1800,
        pageHeight: 2200,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 600,
        marginBottom: 900,
        contentWidth: 600,
        contentHeight: 780,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
    getSectionIndex() {
      return 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx(pos: number) {
      if (pos < 2) return normalPapx;
      if (pos < 4) return keepHeadingPapx;
      return normalPapx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        return { line: makeStubLine(0, 2, "A"), nextPos: 2, isParaEnd: true, isPageBreak: false };
      }
      if (pos === 2) {
        return { line: makeStubLine(2, 4, "B"), nextPos: 4, isParaEnd: true, isPageBreak: false };
      }
      return { line: makeStubLine(4, 6, "C"), nextPos: 6, isParaEnd: true, isPageBreak: false };
    },
  };
  layouter.preResolveWrapFloats = () => [];
  layouter.calcWrapPlacement = (_wraps: unknown, _top: number, _bottom: number, left: number, right: number) => ({
    left,
    right,
    skipToY: 0,
  });
  layouter.computeLineVerticalBands = (_lineTopAbs: number, line: LayoutLine) => ({
    naturalHeight: line.rect.height,
    targetHeight: line.rect.height,
    baseline: line.baseline,
    textTop: 0,
    textBottom: line.rect.height,
  });
  layouter.calcSpaceBefore = () => 0;
  layouter.calcRawSpaceAfter = () => 0;
  layouter.calcSpaceAfter = () => 0;
  layouter.applyBorders = () => {};
  layouter.shouldSkipManualBreakLine = () => false;
  layouter.getNoteReserveAddition = () => ({ noteIndices: [], height: 0 });
  layouter.layoutFootnotes = () => {};
  layouter.layoutEndnotes = () => {};
  layouter.layoutHeadersFooters = () => {};
  layouter.layoutLineNumbers = () => {};
  layouter.resolveFloatingImages = () => {};
  layouter.layoutPageBorders = () => {};
  layouter.layoutColumnSeparators = () => {};
  layouter.numState = {};

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(2);
  expect(pages[0]!.lines.map((line) => line.range.begin)).toEqual([0]);
  expect(pages[1]!.lines.map((line) => line.range.begin)).toEqual([2, 4]);
});

test("layoutAll reserves one follower line for ellipsis-followed ordinal subheadings at page bottom", () => {
  const layouter = createLayouter() as any;
  const papx = makePapx({ widowControl: false });
  const makeStubLine = (
    begin: number,
    end: number,
    char: string,
    height: number,
    baseline: number,
    descent: number,
  ) => ({
    ...makePaginationStubLine(begin, end, char, true, true),
    rect: { left: 40, top: 0, width: 120, height },
    baseline,
    ascent: Math.max(0, baseline - 10),
    descent,
    measureAscent: Math.max(0, baseline - 10),
    measureDescent: descent,
  });

  layouter.doc = {
    text: "……\r（二）标题\r这是一段超过十六个字的说明文字内容\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 27;
    },
    getSectionGeometry() {
      return {
        pageWidth: 1800,
        pageHeight: 2200,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 600,
        marginBottom: 640,
        contentWidth: 600,
        contentHeight: 960,
        gridHeightTw: 240,
        gridSnapMode: 2,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
    getSectionIndex() {
      return 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return papx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        return { line: makeStubLine(0, 3, "A", 20, 14, 4), nextPos: 3, isParaEnd: true, isPageBreak: false };
      }
      if (pos === 3) {
        return { line: makeStubLine(3, 9, "B", 41.6, 24, 4), nextPos: 9, isParaEnd: true, isPageBreak: false };
      }
      return { line: makeStubLine(9, 27, "C", 20.8, 14, 4), nextPos: 27, isParaEnd: true, isPageBreak: false };
    },
  };
  stubPaginationLayouter(layouter);

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(2);
  expect(pages[0]!.lines.map((line) => line.range.begin)).toEqual([0]);
  expect(pages[1]!.lines.map((line) => line.range.begin)).toEqual([3, 9]);
});

test("layoutAll reapplies footnote reserve for keepNext lines reflowed onto the next page", () => {
  const layouter = createLayouter() as any;
  const normalPapx = makePapx({ widowControl: false });
  const keepNextPapx = makePapx({ widowControl: false, keepNext: true });
  const templateLine = {
    rect: { left: 40, top: 0, width: 120, height: 20 },
    baseline: 14,
    ascent: 12,
    descent: 4,
    measureAscent: 12,
    measureDescent: 4,
    glyphs: [{ position: 0, char: "A", x: 0, width: 10, font: TEST_FONT, color: "#000" }],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };
  const makeStubLine = (begin: number, end: number, char: string) => ({
    ...structuredClone(templateLine),
    range: { begin, end },
    glyphs: [{ position: begin, char, x: 0, width: 10, font: TEST_FONT, color: "#000" }],
  });

  layouter.doc = {
    text: "D\rA\rB\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 6;
    },
    getSectionGeometry() {
      return {
        pageWidth: 1800,
        pageHeight: 2200,
        marginLeft: 600,
        marginRight: 600,
        marginTop: 600,
        marginBottom: 700,
        contentWidth: 600,
        contentHeight: 70,
        gridHeightTw: 0,
        gridSnapMode: 0,
        gridCharWidthTw: 0,
        columnCount: 1,
        columnSpaceTw: 0,
        columnSeparator: false,
        breakType: 0,
      };
    },
    getSectionIndex() {
      return 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx(pos: number) {
      if (pos < 2) return normalPapx;
      if (pos < 4) return keepNextPapx;
      return normalPapx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        return { line: makeStubLine(0, 2, "D"), nextPos: 2, isParaEnd: true, isPageBreak: false };
      }
      if (pos === 2) {
        return { line: makeStubLine(2, 4, "A"), nextPos: 4, isParaEnd: true, isPageBreak: false };
      }
      return { line: makeStubLine(4, 6, "B"), nextPos: 6, isParaEnd: true, isPageBreak: false };
    },
  };
  layouter.preResolveWrapFloats = () => [];
  layouter.calcWrapPlacement = (_wraps: unknown, _top: number, _bottom: number, left: number, right: number) => ({
    left,
    right,
    skipToY: 0,
  });
  layouter.computeLineVerticalBands = (_lineTopAbs: number, line: LayoutLine) => ({
    naturalHeight: line.rect.height,
    targetHeight: line.rect.height,
    baseline: line.baseline,
    textTop: 0,
    textBottom: line.rect.height,
  });
  layouter.calcSpaceBefore = () => 0;
  layouter.calcRawSpaceAfter = () => 0;
  layouter.calcSpaceAfter = () => 0;
  layouter.applyBorders = () => {};
  layouter.shouldSkipManualBreakLine = () => false;
  layouter.getNoteReserveAddition = (begin: number) => {
    if (begin === 2) return { noteIndices: [0], height: 20 };
    if (begin === 4) return { noteIndices: [1], height: 20 };
    return { noteIndices: [], height: 0 };
  };
  layouter.layoutFootnotes = () => {};
  layouter.layoutEndnotes = () => {};
  layouter.layoutHeadersFooters = () => {};
  layouter.layoutLineNumbers = () => {};
  layouter.resolveFloatingImages = () => {};
  layouter.layoutPageBorders = () => {};
  layouter.layoutColumnSeparators = () => {};
  layouter.numState = {};

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(3);
  expect(pages[0]!.lines.map((line) => line.range.begin)).toEqual([0]);
  expect(pages[1]!.lines.map((line) => line.range.begin)).toEqual([2]);
  expect(pages[2]!.lines.map((line) => line.range.begin)).toEqual([4]);
});

test("layoutAll chains keepNext across consecutive paragraphs like WPS", () => {
  const layouter = createLayouter() as any;
  const normalPapx = makePapx({ widowControl: false });
  const keepNextPapx = makePapx({ widowControl: false, keepNext: true });
  const makeShortLine = (begin: number, end: number, char: string) => ({
    ...makePaginationStubLine(begin, end, char, true, true),
    rect: { left: 40, top: 0, width: 120, height: 15 },
    baseline: 11,
    ascent: 9,
    descent: 3,
    measureAscent: 9,
    measureDescent: 3,
  });

  layouter.doc = {
    text: "X\rA\rB\rC\rD\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 10;
    },
    getSectionGeometry() {
      return createPaginationTestSectionGeometry();
    },
    getSectionIndex() {
      return 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx(pos: number) {
      if (pos === 0 || pos >= 8) return normalPapx;
      return keepNextPapx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        return { line: makePaginationStubLine(0, 2, "X", true, true), nextPos: 2, isParaEnd: true, isPageBreak: false };
      }
      if (pos === 2) {
        return { line: makeShortLine(2, 4, "A"), nextPos: 4, isParaEnd: true, isPageBreak: false };
      }
      if (pos === 4) {
        return { line: makeShortLine(4, 6, "B"), nextPos: 6, isParaEnd: true, isPageBreak: false };
      }
      if (pos === 6) {
        return { line: makeShortLine(6, 8, "C"), nextPos: 8, isParaEnd: true, isPageBreak: false };
      }
      return { line: makeShortLine(8, 10, "D"), nextPos: 10, isParaEnd: true, isPageBreak: false };
    },
  };
  stubPaginationLayouter(layouter);

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(2);
  expect(pages[0]!.lines.map((line) => line.range.begin)).toEqual([0]);
  expect(pages[1]!.lines.map((line) => line.range.begin)).toEqual([2, 4, 6, 8]);
});

test("layoutAll carries keepNext paragraphs onto a pageBreakBefore page", () => {
  const layouter = createLayouter() as any;
  const normalPapx = makePapx({ widowControl: false });
  const keepNextPapx = makePapx({ widowControl: false, keepNext: true });
  const pageBreakPapx = makePapx({ widowControl: false, pageBreakBefore: true });

  layouter.doc = {
    text: "X\rA\rB\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 6;
    },
    getSectionGeometry() {
      return {
        ...createPaginationTestSectionGeometry(),
        contentHeight: 780,
      };
    },
    getSectionIndex() {
      return 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx(pos: number) {
      if (pos === 0) return normalPapx;
      if (pos === 2) return keepNextPapx;
      return pageBreakPapx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        return { line: makePaginationStubLine(0, 2, "X", true, true), nextPos: 2, isParaEnd: true, isPageBreak: false };
      }
      if (pos === 2) {
        return { line: makePaginationStubLine(2, 4, "A", true, true), nextPos: 4, isParaEnd: true, isPageBreak: false };
      }
      return { line: makePaginationStubLine(4, 6, "B", true, true), nextPos: 6, isParaEnd: true, isPageBreak: false };
    },
  };
  stubPaginationLayouter(layouter);

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(2);
  expect(pages[0]!.lines.map((line) => line.range.begin)).toEqual([0]);
  expect(pages[1]!.lines.map((line) => line.range.begin)).toEqual([2, 4]);
});

test("layoutAll does not reflow keepNext paragraphs across a section boundary", () => {
  const layouter = createLayouter() as any;
  const normalPapx = makePapx({ widowControl: false });
  const keepNextPapx = makePapx({ widowControl: false, keepNext: true });

  layouter.doc = {
    text: "X\rA\rB\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 6;
    },
    getSectionGeometry() {
      return createPaginationTestSectionGeometry();
    },
    getSectionIndex(pos: number) {
      return pos < 4 ? 0 : 1;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx(pos: number) {
      return pos === 2 ? keepNextPapx : normalPapx;
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        return { line: makePaginationStubLine(0, 2, "X", true, true), nextPos: 2, isParaEnd: true, isPageBreak: false };
      }
      if (pos === 2) {
        return { line: makePaginationStubLine(2, 4, "A", true, true), nextPos: 4, isParaEnd: true, isPageBreak: false };
      }
      return { line: makePaginationStubLine(4, 6, "B", true, true), nextPos: 6, isParaEnd: true, isPageBreak: false };
    },
  };
  stubPaginationLayouter(layouter);

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(2);
  expect(pages[0]!.lines.map((line) => line.range.begin)).toEqual([0, 2]);
  expect(pages[1]!.lines.map((line) => line.range.begin)).toEqual([4]);
});

test("shouldSkipManualBreakLine drops a control-only page break only on an empty fresh page", () => {
  const layouter = createLayouter() as any;
  const emptyPage = { lines: [] };
  const line = { glyphs: [] };
  const controlOnlyPage = { lines: [{ glyphs: [] }] };
  const contentPage = { lines: [{ glyphs: [{}] }] };
  layouter.doc = {
    text: "\rA",
    getSectionIndex(pos: number) {
      return pos >= 1 ? 0 : 0;
    },
  };

  expect(layouter.shouldSkipManualBreakLine(emptyPage, line, "page", 0, 0, 2)).toBe(true);
  expect(layouter.shouldSkipManualBreakLine(controlOnlyPage, line, "page", 0, 1, 2)).toBe(false);
  expect(layouter.shouldSkipManualBreakLine(contentPage, line, "page", 0, 1, 2)).toBe(false);
  expect(layouter.shouldSkipManualBreakLine(contentPage, line, "column")).toBe(true);
  expect(layouter.shouldSkipManualBreakLine(emptyPage, { glyphs: [{}] }, "page")).toBe(false);
  expect(layouter.shouldSkipManualBreakLine(emptyPage, line, undefined)).toBe(false);
});

test("shouldSkipManualBreakLine keeps a control-only page break when the next content enters a new section", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "\r\fA",
    getSectionIndex(pos: number) {
      return pos >= 2 ? 1 : 0;
    },
  };

  expect(layouter.shouldSkipManualBreakLine(
    { lines: [{ glyphs: [] }] },
    { glyphs: [] },
    "page",
    0,
    1,
    3,
  )).toBe(false);
});

test("getMainFlowAdvanceHeight keeps the committed line box height", () => {
  const layouter = createLayouter() as any;
  layouter.doc = { text: "A\nBC" };

  const continuedLine = makePaginationStubLine(2, 3, "B", false, false);
  expect(layouter.getMainFlowAdvanceHeight(continuedLine, continuedLine.rect.height)).toBeCloseTo(20, 6);

  const shadowContinuation = makePaginationStubLine(2, 3, "B", false, false);
  shadowContinuation.glyphs[0]!.shadow = true;
  expect(layouter.getMainFlowAdvanceHeight(shadowContinuation, shadowContinuation.rect.height)).toBeCloseTo(20, 6);

  const paraFirstLine = makePaginationStubLine(2, 3, "B", true, false);
  expect(layouter.getMainFlowAdvanceHeight(paraFirstLine, paraFirstLine.rect.height)).toBeCloseTo(20, 6);

  const normalContinuation = makePaginationStubLine(3, 4, "C", false, false);
  expect(layouter.getMainFlowAdvanceHeight(normalContinuation, normalContinuation.rect.height)).toBeCloseTo(20, 6);
});

test("layoutAll keeps consecutive control-only manual page breaks after the initial empty page", () => {
  const layouter = createLayouter() as any;
  const controlLine = {
    ...makePaginationStubLine(0, 1, "\r", true, false),
    glyphs: [],
  };
  const contentLine = makePaginationStubLine(4, 6, "A", true, true);

  layouter.doc = {
    text: "\x0B\r\x0B\rA\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getMainTextEnd() {
      return 6;
    },
    getSectionGeometry() {
      return createPaginationTestSectionGeometry();
    },
    getSectionIndex() {
      return 0;
    },
    getPapxAt() {
      return {};
    },
  };
  layouter.resolver = {
    resolvePapx() {
      return makePapx({ widowControl: false });
    },
  };
  layouter.lineBreaker = {
    breakLine(pos: number) {
      if (pos === 0) {
        return { line: { ...controlLine, range: { begin: 0, end: 1 } }, nextPos: 1, isParaEnd: false, isPageBreak: true, manualBreakType: "page" };
      }
      if (pos === 1) {
        return { line: { ...controlLine, range: { begin: 1, end: 2 }, isParaLast: true }, nextPos: 2, isParaEnd: true, isPageBreak: false };
      }
      if (pos === 2) {
        return { line: { ...controlLine, range: { begin: 2, end: 3 } }, nextPos: 3, isParaEnd: false, isPageBreak: true, manualBreakType: "page" };
      }
      if (pos === 3) {
        return { line: { ...controlLine, range: { begin: 3, end: 4 }, isParaLast: true }, nextPos: 4, isParaEnd: true, isPageBreak: false };
      }
      return { line: contentLine, nextPos: 6, isParaEnd: true, isPageBreak: false };
    },
  };
  stubPaginationLayouter(layouter, { preserveManualBreak: true });

  const pages = layouter.layoutAll();

  expect(pages).toHaveLength(2);
  expect(pages[0]!.lines).toHaveLength(2);
  expect(pages[0]!.lines.every((line) => line.glyphs.length === 0)).toBe(true);
  expect(pages[1]!.lines.at(-1)!.glyphs.map((glyph) => glyph.char).join("")).toBe("A");
});

test("shouldPreserveLeadingControlOnlyPage keeps a first control-only page when no header/footer is selected", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "\r\fA\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getFloatingAnchorAt() {
      return undefined;
    },
  };
  layouter.resolvePageHeaderFooterSelection = () => ({ actualPageNum: 1 });

  const page = {
    pageIndex: 0,
    lines: [{ ...makePaginationStubLine(0, 1, "\r", true, true), glyphs: [] }],
  };

  expect(layouter.shouldPreserveLeadingControlOnlyPage(
    page,
    0,
    0,
    createPaginationTestSectionGeometry(),
  )).toBe(true);
});

test("shouldPreserveLeadingControlOnlyPage treats leading floating anchors as visible content", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "\b\r\fA\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getFloatingAnchorAt(pos: number) {
      return pos === 0 ? { pos: 0, len: 1 } : undefined;
    },
    subdocMap: { mainText: { pos: 0, len: 5 } },
    sections: [{ props: {} }, { props: {} }],
  };
  layouter.resolvePageHeaderFooterSelection = () => ({ actualPageNum: 1 });

  const page = {
    pageIndex: 0,
    lines: [{ ...makePaginationStubLine(1, 2, "\r", true, true), glyphs: [] }],
  };

  expect(layouter.shouldPreserveLeadingControlOnlyPage(
    page,
    0,
    0,
    createPaginationTestSectionGeometry(),
  )).toBe(true);
});

test("shouldPreserveLeadingControlOnlyPage treats visible first-page header/footer as content", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "\r\fA\rH\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getFloatingAnchorAt() {
      return undefined;
    },
    sections: [
      { props: { headerFooters: { oddHeader: { pos: 4, len: 2 } } } },
      { props: {} },
    ],
  };
  layouter.resolvePageHeaderFooterSelection = () => ({
    headerRef: { pos: 4, len: 2 },
    actualPageNum: 1,
  });

  const page = {
    pageIndex: 0,
    lines: [{ ...makePaginationStubLine(0, 1, "\r", true, true), glyphs: [] }],
  };

  expect(layouter.shouldPreserveLeadingControlOnlyPage(
    page,
    0,
    0,
    createPaginationTestSectionGeometry(),
  )).toBe(true);
});

test("shouldPreserveLeadingControlOnlyPage ignores header-only floating anchors", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "\r\fA\r\b\r",
    settings: {},
    rangeClasses: {},
    backgroundColor: undefined,
    getFloatingAnchorAt(pos: number) {
      return pos === 4 ? { pos: 4, len: 1 } : undefined;
    },
    sections: [
      { props: { headerFooters: { oddHeader: { pos: 4, len: 2 } } } },
      { props: {} },
    ],
  };
  layouter.resolvePageHeaderFooterSelection = () => ({
    headerRef: { pos: 4, len: 2 },
    actualPageNum: 1,
  });

  const page = {
    pageIndex: 0,
    lines: [{ ...makePaginationStubLine(0, 1, "\r", true, true), glyphs: [] }],
  };

  expect(layouter.shouldPreserveLeadingControlOnlyPage(
    page,
    0,
    0,
    createPaginationTestSectionGeometry(),
  )).toBe(false);
});

test("trimTrailingControlOnlyPages drops trailing pages that only contain control lines", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "A\r\r\r",
    getPapxAt() {
      return {};
    },
  };
  const pages = [
    {
      pageIndex: 0,
      sectionIndex: 0,
      pageWidth: 100,
      pageHeight: 100,
      contentRect: { left: 0, top: 0, width: 100, height: 100 },
      lines: [makePaginationStubLine(0, 2, "A", true, true)],
      backgroundColor: undefined,
    },
    {
      pageIndex: 1,
      sectionIndex: 0,
      pageWidth: 100,
      pageHeight: 100,
      contentRect: { left: 0, top: 0, width: 100, height: 100 },
      lines: [{ ...makePaginationStubLine(2, 3, "\r", true, true), glyphs: [] }],
      backgroundColor: undefined,
    },
    {
      pageIndex: 2,
      sectionIndex: 0,
      pageWidth: 100,
      pageHeight: 100,
      contentRect: { left: 0, top: 0, width: 100, height: 100 },
      lines: [{ ...makePaginationStubLine(3, 4, "\r", true, true), glyphs: [] }],
      backgroundColor: undefined,
    },
  ];

  layouter.trimTrailingControlOnlyPages(pages);

  expect(pages).toHaveLength(1);
  expect(pages[0]!.lines[0]!.glyphs.map((glyph) => glyph.char).join("")).toBe("A");
});

test("trimTrailingControlOnlyPages preserves pages that start right after an explicit break", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "A\u000B\r\r",
    getPapxAt() {
      return {};
    },
  };
  const pages = [
    {
      pageIndex: 0,
      sectionIndex: 0,
      pageWidth: 100,
      pageHeight: 100,
      contentRect: { left: 0, top: 0, width: 100, height: 100 },
      lines: [makePaginationStubLine(0, 1, "A", true, true)],
      backgroundColor: undefined,
    },
    {
      pageIndex: 1,
      sectionIndex: 0,
      pageWidth: 100,
      pageHeight: 100,
      contentRect: { left: 0, top: 0, width: 100, height: 100 },
      lines: [{ ...makePaginationStubLine(2, 3, "\r", true, true), glyphs: [] }],
      backgroundColor: undefined,
    },
  ];

  layouter.trimTrailingControlOnlyPages(pages);

  expect(pages).toHaveLength(2);
});

test("trimTrailingControlOnlyPages preserves pages that start right after a boundary marker", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "A\b\r\r",
    getPapxAt() {
      return {};
    },
  };
  const pages = [
    {
      pageIndex: 0,
      sectionIndex: 0,
      pageWidth: 100,
      pageHeight: 100,
      contentRect: { left: 0, top: 0, width: 100, height: 100 },
      lines: [makePaginationStubLine(0, 1, "A", true, true)],
      backgroundColor: undefined,
    },
    {
      pageIndex: 1,
      sectionIndex: 1,
      pageWidth: 100,
      pageHeight: 100,
      contentRect: { left: 0, top: 0, width: 100, height: 100 },
      lines: [{ ...makePaginationStubLine(2, 3, "\r", true, true), glyphs: [] }],
      backgroundColor: undefined,
    },
  ];

  layouter.trimTrailingControlOnlyPages(pages);

  expect(pages).toHaveLength(2);
});

test("trimTrailingControlOnlyPages drops a trailing page made only of blank and anchor markers", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "A\r\r\n\b\r",
    getPapxAt() {
      return {};
    },
  };
  const pages = [
    {
      pageIndex: 0,
      sectionIndex: 0,
      pageWidth: 100,
      pageHeight: 100,
      contentRect: { left: 0, top: 0, width: 100, height: 100 },
      lines: [makePaginationStubLine(0, 2, "A", true, true)],
      backgroundColor: undefined,
    },
    {
      pageIndex: 1,
      sectionIndex: 0,
      pageWidth: 100,
      pageHeight: 100,
      contentRect: { left: 0, top: 0, width: 100, height: 100 },
      lines: [
        { ...makePaginationStubLine(2, 3, "\r", true, true), glyphs: [] },
        { ...makePaginationStubLine(3, 5, "\b", true, true), glyphs: [{ position: 4, char: "\b", x: 0, width: 0, font: TEST_FONT, color: "#000" }] },
        { ...makePaginationStubLine(5, 6, "\r", true, true), glyphs: [] },
      ],
      backgroundColor: undefined,
    },
  ];

  layouter.trimTrailingControlOnlyPages(pages);

  expect(pages).toHaveLength(1);
});

test("trimTrailingControlOnlyPages preserves a trailing blank page created by pageBreakBefore", () => {
  const layouter = createLayouter() as any;
  layouter.doc = {
    text: "A\r\r",
    getPapxAt(pos: number) {
      return pos === 2 ? { pageBreakBefore: true } : {};
    },
  };
  const pages = [
    {
      pageIndex: 0,
      sectionIndex: 0,
      pageWidth: 100,
      pageHeight: 100,
      contentRect: { left: 0, top: 0, width: 100, height: 100 },
      lines: [makePaginationStubLine(0, 2, "A", true, true)],
      backgroundColor: undefined,
    },
    {
      pageIndex: 1,
      sectionIndex: 0,
      pageWidth: 100,
      pageHeight: 100,
      contentRect: { left: 0, top: 0, width: 100, height: 100 },
      lines: [{ ...makePaginationStubLine(2, 3, "\r", true, true), glyphs: [] }],
      backgroundColor: undefined,
    },
  ];

  layouter.trimTrailingControlOnlyPages(pages);

  expect(pages).toHaveLength(2);
});
