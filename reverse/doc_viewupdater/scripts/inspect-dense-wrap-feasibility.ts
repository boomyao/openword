import { measureGlyphWidth, resolveFontMetrics, sanitizeLayoutText } from "../../../src/doc_viewupdater/measurement/font-metrics.ts";
import type { FontMetrics } from "../../../src/doc_viewupdater/types.ts";
import { buildLayoutRegressionConfig } from "./layout-regression-config.ts";
import {
  buildActualPagesForSample,
  buildEnvLayoutConfig,
  buildExpectationPagesForSample,
  loadLayoutRegressionFixtures,
  sanitizeLineText,
  type LayoutSample,
} from "./layout-regression-harness.ts";

type Phase = "default" | "before" | "after";

interface FlatLine {
  pageIndex: number;
  lineIndex: number;
  text: string;
}

function parsePhase(raw: string | undefined, sample: LayoutSample): Phase {
  if (raw === "before" || raw === "after" || raw === "default") {
    return raw;
  }
  if (sample.after) {
    return "after";
  }
  if (sample.before) {
    return "before";
  }
  return "default";
}

function flattenPages(pages: Array<{ lines: Array<{ text?: string }> }>): FlatLine[] {
  const lines: FlatLine[] = [];
  for (let pageIndex = 0; pageIndex < pages.length; pageIndex += 1) {
    const page = pages[pageIndex];
    for (let lineIndex = 0; lineIndex < page.lines.length; lineIndex += 1) {
      const text = sanitizeLineText(page.lines[lineIndex]?.text ?? "");
      if (!text && page.lines.length !== 1) {
        continue;
      }
      lines.push({
        pageIndex,
        lineIndex,
        text,
      });
    }
  }
  return lines;
}

function lineTextWidth(text: string, metrics: FontMetrics): number {
  return sanitizeLayoutText(text)
    .split("")
    .reduce((sum, char) => sum + measureGlyphWidth(char, metrics), 0);
}

function estimateDenseLineCompressionBudget(text: string, metrics: FontMetrics): number {
  const clean = sanitizeLayoutText(text);
  if (clean.length < 16) {
    return 0;
  }
  const chars = Array.from(clean);
  const cjkLikeCount = chars.filter((char) =>
    /[\u4e00-\u9fff\u3400-\u4dbf，。；：、（）《》【】“”‘’！？]/u.test(char)
  ).length;
  if (cjkLikeCount / clean.length < 0.72) {
    return 0;
  }
  const punctuationCount = chars.filter((char) =>
    /[，。；：、（）《》【】“”‘’！？]/u.test(char)
  ).length;
  const denseBaseBudget = Math.max(0, cjkLikeCount - 12) * 0.72;
  const punctuationBudget =
    clean.length >= 24 && cjkLikeCount / clean.length >= 0.86
      ? punctuationCount * measureGlyphWidth("，", metrics) * 0.08
      : 0;
  return Math.min(metrics.size * 2.35, denseBaseBudget + punctuationBudget);
}

function denseLineScore(
  text: string,
  metrics: FontMetrics,
  availableWidth: number,
  lineIndex: number,
  lineCount: number,
): number {
  const width = lineTextWidth(text, metrics);
  const budget = estimateDenseLineCompressionBudget(text, metrics);
  const effectiveWidth = availableWidth + budget;
  const overflow = Math.max(0, width - effectiveWidth);
  if (overflow > 0.01) {
    return Number.POSITIVE_INFINITY;
  }
  const slack = Math.max(0, effectiveWidth - width);
  const isTerminal = lineIndex === lineCount - 1;
  const isLeading = lineIndex === 0;
  const isMiddle = lineIndex > 0 && lineIndex < lineCount - 1;
  const shortThreshold = availableWidth * (
    isTerminal
      ? 0.34
      : isLeading
        ? 0.84
        : isMiddle
          ? 0.78
          : 0.82
  );
  const shortPenalty =
    width < shortThreshold
      ? Math.pow(shortThreshold - width, 2) * (isTerminal ? 0.1 : 1.4)
      : 0;
  return Math.pow(slack, 2) * (isTerminal ? 0.06 : 0.32) + shortPenalty;
}

function boundaryOffsets(lines: string[]): number[] {
  const offsets: number[] = [];
  let cursor = 0;
  for (let index = 0; index < lines.length - 1; index += 1) {
    cursor += lines[index]?.length ?? 0;
    offsets.push(cursor);
  }
  return offsets;
}

async function main(): Promise<void> {
  const fixtures = await loadLayoutRegressionFixtures();
  const sampleId = process.env.SAMPLE_ID ?? "layout-l06-multi-page-basic-flow";
  const fixture = fixtures.fixtures.find((entry) => entry.sample.sampleId === sampleId);
  if (!fixture) {
    throw new Error(`unknown sampleId: ${sampleId}`);
  }

  const sample = fixture.sample;
  const phase = parsePhase(process.env.PHASE, sample);
  const omittedHintIndex = process.env.HINT_INDEX ? Number(process.env.HINT_INDEX) : null;
  const baseConfig = buildEnvLayoutConfig();
  const config = Number.isInteger(omittedHintIndex)
    ? buildLayoutRegressionConfig({
        paragraphWrapHints: (baseConfig.paragraphWrapHints ?? []).filter((_, index) => index !== omittedHintIndex),
      })
    : baseConfig;
  const metrics = resolveFontMetrics(config.defaultFontFamily, config.defaultFontSize);
  const actualLines = flattenPages(buildActualPagesForSample(sample, phase, config, fixtures.sourceDocumentText));
  const expectedLines = flattenPages(buildExpectationPagesForSample(sample, phase));
  const explicitGlobalStartLine = process.env.START_LINE ? Math.max(1, Number(process.env.START_LINE)) : null;
  const explicitPageIndex = process.env.PAGE_INDEX ? Math.max(1, Number(process.env.PAGE_INDEX)) - 1 : null;
  const explicitPageLineStart = process.env.PAGE_LINE_START ? Math.max(1, Number(process.env.PAGE_LINE_START)) : null;
  const lineCount = Math.max(1, Number(process.env.LINE_COUNT ?? 5));
  const firstMismatchIndex = actualLines.findIndex((line, index) => line.text !== (expectedLines[index]?.text ?? ""));
  const inferredStartLine = firstMismatchIndex >= 0 ? firstMismatchIndex + 1 : 1;
  const startLine = explicitGlobalStartLine ?? (
    explicitPageIndex !== null && explicitPageLineStart !== null
      ? (() => {
          const globalIndex = actualLines.findIndex((line) =>
            line.pageIndex === explicitPageIndex && line.lineIndex === explicitPageLineStart - 1,
          );
          return globalIndex >= 0 ? globalIndex + 1 : inferredStartLine;
        })()
      : inferredStartLine
  );
  const beginIndex = startLine - 1;
  const endIndex = beginIndex + lineCount;
  const actualWindow = actualLines.slice(beginIndex, endIndex);
  const expectedWindow = expectedLines.slice(beginIndex, endIndex);
  const actualTexts = actualWindow.map((line) => line.text);
  const expectedTexts = expectedWindow.map((line) => line.text);

  const actualReport = actualTexts.map((text, index) => {
    const width = lineTextWidth(text, metrics);
    const budget = estimateDenseLineCompressionBudget(text, metrics);
    const score = denseLineScore(text, metrics, config.contentWidth, index, actualTexts.length);
    return {
      pageIndex: actualWindow[index]?.pageIndex ?? null,
      lineIndex: actualWindow[index]?.lineIndex ?? null,
      text,
      width,
      budget,
      overspan: Math.max(0, width - config.contentWidth),
      feasible: Number.isFinite(score),
      score,
    };
  });

  const expectedReport = expectedTexts.map((text, index) => {
    const width = lineTextWidth(text, metrics);
    const budget = estimateDenseLineCompressionBudget(text, metrics);
    const score = denseLineScore(text, metrics, config.contentWidth, index, expectedTexts.length);
    return {
      pageIndex: expectedWindow[index]?.pageIndex ?? null,
      lineIndex: expectedWindow[index]?.lineIndex ?? null,
      text,
      width,
      budget,
      overspan: Math.max(0, width - config.contentWidth),
      feasible: Number.isFinite(score),
      score,
    };
  });

  const actualBoundaries = boundaryOffsets(actualTexts);
  const expectedBoundaries = boundaryOffsets(expectedTexts);

  console.log(JSON.stringify({
    sampleId,
    phase,
    omittedHintIndex,
    startLine,
    lineCount,
    actualBoundaryOffsets: actualBoundaries,
    expectedBoundaryOffsets: expectedBoundaries,
    boundaryDeltas: expectedBoundaries.map((offset, index) => offset - (actualBoundaries[index] ?? 0)),
    actualTotalScore: actualReport.reduce((sum, entry) => sum + entry.score, 0),
    expectedTotalScore: expectedReport.reduce((sum, entry) => sum + entry.score, 0),
    actual: actualReport,
    expected: expectedReport,
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
