import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { layoutTextDocument, paginateParagraphs } from "../../../src/doc_viewupdater/layout/page-updater.ts";
import { CanvasRenderer } from "../../../src/doc_viewupdater/render/canvas-renderer.ts";
import type { LayoutPage, StaticLayoutConfig, StaticParagraph, StaticStyleSpan } from "../../../src/doc_viewupdater/types.ts";
import { buildLayoutRegressionConfig } from "./layout-regression-config.ts";

export interface LayoutSample {
  sampleId: string;
  captureKind?: string;
  textRange?: {
    begin: number;
    end: number;
    len: number;
    text: string;
  };
  layout?: {
    pageCount?: number;
    touchedPages?: LayoutPage[];
  };
  paragraphs?: Array<{
    index: number;
    begin: number;
    end: number;
    len: number;
    text: string;
  }>;
  selectionRange?: {
    pos: number;
    len: number;
  };
  before?: {
    pageCount: number;
    pages: LayoutPage[];
  };
  after?: {
    pageCount: number;
    pages: LayoutPage[];
  };
}

export interface LayoutSampleFixture {
  entry: string;
  sample: LayoutSample;
}

export interface LayoutPhaseReport {
  phase: "default" | "before" | "after";
  ok: boolean;
  actualPageCount: number;
  expectedPageCount: number;
  mismatches: string[];
}

export interface LayoutSampleReport {
  sampleId: string;
  ok: boolean;
  phaseReports: LayoutPhaseReport[];
}

export interface LayoutRegressionSuiteResult {
  ok: boolean;
  sampleCount: number;
  reports: LayoutSampleReport[];
}

export interface LayoutRegressionFixtures {
  samplesRoot: string;
  sourceDocumentText?: string;
  fixtures: LayoutSampleFixture[];
}

export function resolveLayoutSamplesRoot(): string {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(scriptDir, "../baseline/layout-samples");
}

export function buildEnvLayoutConfig(
  overrides: Partial<StaticLayoutConfig> = {},
): StaticLayoutConfig {
  const widthRaw = process.env.LAYOUT_CONTENT_WIDTH;
  const heightRaw = process.env.LAYOUT_CONTENT_HEIGHT;
  const contentWidth = widthRaw ? Number(widthRaw) : Number.NaN;
  const contentHeight = heightRaw ? Number(heightRaw) : Number.NaN;
  return buildLayoutRegressionConfig({
    ...(Number.isFinite(contentWidth) ? { contentWidth } : {}),
    ...(Number.isFinite(contentHeight) ? { contentHeight } : {}),
    ...overrides,
  });
}

export function decodeSampleMarkers(text: string): string {
  return text
    .replaceAll("\\b", "")
    .replaceAll("\\f", "")
    .replaceAll("\\v", "");
}

export function sanitizeLineText(text: string): string {
  return decodeSampleMarkers(text).replace(/[\u0000-\u001f]/g, "");
}

function sampleLineText(line: LayoutPage["lines"][number]): string {
  return sanitizeLineText(typeof (line as { text?: string }).text === "string" ? (line as { text: string }).text : "");
}

function pageLineTexts(pages: LayoutPage[]): string[][] {
  return pages.map((page) => page.lines.map(sampleLineText).filter((line) => line.length > 0 || page.lines.length === 1));
}

function flattenLineTexts(pages: LayoutPage[]): string[] {
  return pageLineTexts(pages).flat();
}

function compareLinePages(actual: string[][], expected: string[][]): string[] {
  const mismatches: string[] = [];
  if (actual.length !== expected.length) {
    mismatches.push(`page-count mismatch: actual=${actual.length} expected=${expected.length}`);
  }
  const pageCount = Math.min(actual.length, expected.length);
  for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
    const actualLines = actual[pageIndex];
    const expectedLines = expected[pageIndex];
    if (actualLines.length !== expectedLines.length) {
      mismatches.push(
        `line-count mismatch on page ${pageIndex + 1}: actual=${actualLines.length} expected=${expectedLines.length}`,
      );
    }
    const lineCount = Math.min(actualLines.length, expectedLines.length);
    for (let lineIndex = 0; lineIndex < lineCount; lineIndex += 1) {
      if (actualLines[lineIndex] !== expectedLines[lineIndex]) {
        mismatches.push(
          `line-text mismatch on page ${pageIndex + 1}, line ${lineIndex + 1}: actual=${JSON.stringify(actualLines[lineIndex])} expected=${JSON.stringify(expectedLines[lineIndex])}`,
        );
      }
    }
  }
  return mismatches;
}

function compareFlatLines(actual: string[], expected: string[]): string[] {
  const mismatches: string[] = [];
  if (actual.length !== expected.length) {
    mismatches.push(`line-count mismatch: actual=${actual.length} expected=${expected.length}`);
  }
  const lineCount = Math.min(actual.length, expected.length);
  for (let lineIndex = 0; lineIndex < lineCount; lineIndex += 1) {
    if (actual[lineIndex] !== expected[lineIndex]) {
      mismatches.push(
        `line-text mismatch on line ${lineIndex + 1}: actual=${JSON.stringify(actual[lineIndex])} expected=${JSON.stringify(expected[lineIndex])}`,
      );
    }
  }
  return mismatches;
}

function styleSpansForSample(sample: LayoutSample): StaticStyleSpan[] {
  if (sample.sampleId !== "layout-l05-geometry-style-font-size" || !sample.selectionRange) {
    return [];
  }
  return [
    {
      begin: sample.selectionRange.pos,
      end: sample.selectionRange.pos + sample.selectionRange.len,
      fontSize: 22,
    },
  ];
}

function reconstructTextFromPages(pages: LayoutPage[]): string {
  return pages
    .flatMap((page) => page.lines)
    .map((line) => typeof (line as { text?: string }).text === "string" ? decodeSampleMarkers((line as { text: string }).text) : "")
    .join("");
}

export function buildExpectationPagesForSample(
  sample: LayoutSample,
  phase: "default" | "before" | "after",
): LayoutPage[] {
  if (phase === "before" && sample.before) {
    return sample.before.pages;
  }
  if (phase === "after" && sample.after) {
    return sample.after.pages;
  }
  return sample.layout?.touchedPages ?? [];
}

export function buildSampleTextForSample(
  sample: LayoutSample,
  phase: "default" | "before" | "after",
  sourceDocumentText?: string,
): string {
  if (sample.sampleId === "layout-l05-geometry-style-font-size" && sourceDocumentText) {
    return decodeSampleMarkers(sourceDocumentText);
  }
  if (sample.sampleId === "layout-l05-geometry-style-font-size" && sample.before) {
    return reconstructTextFromPages(sample.before.pages);
  }
  return decodeSampleMarkers(sample.textRange?.text ?? "");
}

export function buildStaticParagraphsForSample(
  sample: LayoutSample,
  config: StaticLayoutConfig,
): StaticParagraph[] {
  const indent = config.defaultFontSize * 2;
  let offset = 0;
  return (sample.paragraphs ?? []).map((paragraph, paragraphIndex, all) => {
    const text = decodeSampleMarkers(paragraph.text);
    const begin = offset;
    offset += text.length;
    if (paragraphIndex < all.length - 1) {
      offset += 1;
    }
    const firstLineIndent = sample.sampleId === "layout-l02-single-paragraph-chinese" ||
        sample.sampleId === "layout-l03-mixed-script-wrap" ||
        (sample.sampleId === "layout-l04-paragraph-indent-spacing" && paragraphIndex > 0)
      ? indent
      : 0;
    return {
      index: paragraphIndex,
      begin,
      end: begin + text.length,
      text,
      firstLineIndent,
    } satisfies StaticParagraph;
  });
}

export function buildActualPagesForSample(
  sample: LayoutSample,
  phase: "default" | "before" | "after",
  config: StaticLayoutConfig,
  sourceDocumentText?: string,
): LayoutPage[] {
  if (sample.captureKind === "static-range" && sample.paragraphs?.length) {
    return paginateParagraphs(buildStaticParagraphsForSample(sample, config), config).pages;
  }
  const text = buildSampleTextForSample(sample, phase, sourceDocumentText);
  const styleSpans = phase === "after" ? styleSpansForSample(sample) : [];
  return layoutTextDocument(text, config, styleSpans).pages;
}

export async function loadLayoutRegressionFixtures(
  samplesRoot = resolveLayoutSamplesRoot(),
): Promise<LayoutRegressionFixtures> {
  const sourceDocument = JSON.parse(
    await readFile(path.join(samplesRoot, "_source-current-doc.json"), "utf8"),
  ) as { text?: string };
  const fixtures = (await readdir(samplesRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && entry.name.startsWith("layout-l"))
    .map((entry) => entry.name)
    .sort()
    .map(async (entry) => ({
      entry,
      sample: JSON.parse(await readFile(path.join(samplesRoot, entry, "sample.json"), "utf8")) as LayoutSample,
    }));
  return {
    samplesRoot,
    sourceDocumentText: sourceDocument.text,
    fixtures: await Promise.all(fixtures),
  };
}

export function runLayoutRegressionForSample(
  sample: LayoutSample,
  config: StaticLayoutConfig,
  sourceDocumentText?: string,
): LayoutSampleReport | null {
  if (sample.captureKind === "incremental-edit") {
    return null;
  }
  const phases: Array<"default" | "before" | "after"> =
    sample.sampleId === "layout-l05-geometry-style-font-size" ? ["before", "after"] : ["default"];
  const phaseReports = phases.map((phase) => {
    const actualPages = buildActualPagesForSample(sample, phase, config, sourceDocumentText);
    const expectedPages = buildExpectationPagesForSample(sample, phase);
    const mismatches = sample.captureKind === "static-range"
      ? compareFlatLines(flattenLineTexts(actualPages), flattenLineTexts(expectedPages))
      : compareLinePages(pageLineTexts(actualPages), pageLineTexts(expectedPages));
    const renderer = new CanvasRenderer(config);
    const commands = renderer.renderPages(actualPages);
    const textCommandCount = commands.filter((command) => command.kind === "text").length;
    const actualLineCount = actualPages.reduce((sum, page) => sum + page.lines.length, 0);
    if (textCommandCount !== actualLineCount) {
      mismatches.push(
        `render-command mismatch for ${phase}: textCommands=${textCommandCount} lineCount=${actualLineCount}`,
      );
    }
    const uncommittedLines = actualPages.flatMap((page) =>
      page.lines.filter(
        (line) =>
          !(line as { embedCommitted?: boolean }).embedCommitted ||
          !(line as { layerCreated?: boolean }).layerCreated,
      ),
    );
    if (uncommittedLines.length) {
      mismatches.push(
        `commit-side-effect mismatch for ${phase}: uncommittedLines=${uncommittedLines.length}`,
      );
    }
    return {
      phase,
      ok: mismatches.length === 0,
      actualPageCount: actualPages.length,
      expectedPageCount: expectedPages.length,
      mismatches,
    } satisfies LayoutPhaseReport;
  });
  return {
    sampleId: sample.sampleId,
    ok: phaseReports.every((report) => report.ok),
    phaseReports,
  };
}

export async function runLayoutRegressionSuite(
  config = buildEnvLayoutConfig(),
  samplesRoot = resolveLayoutSamplesRoot(),
): Promise<LayoutRegressionSuiteResult> {
  const { fixtures, sourceDocumentText } = await loadLayoutRegressionFixtures(samplesRoot);
  const reports = fixtures
    .map(({ sample }) => runLayoutRegressionForSample(sample, config, sourceDocumentText))
    .filter((report): report is LayoutSampleReport => report !== null);
  return {
    ok: reports.every((report) => report.ok),
    sampleCount: reports.length,
    reports,
  };
}
