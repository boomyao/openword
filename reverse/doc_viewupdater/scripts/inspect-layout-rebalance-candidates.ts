import { measureGlyphWidth, resolveFontMetrics, sanitizeLayoutText } from "../../../src/doc_viewupdater/measurement/font-metrics.ts";
import type { FontMetrics, StaticLayoutConfig } from "../../../src/doc_viewupdater/types.ts";
import { buildLayoutRegressionConfig } from "./layout-regression-config.ts";
import {
  buildActualPagesForSample,
  buildExpectationPagesForSample,
  loadLayoutRegressionFixtures,
  resolveLayoutSamplesRoot,
  type LayoutSample,
  type LayoutSampleFixture,
} from "./layout-regression-harness.ts";

type Phase = "default" | "before" | "after";

interface FlatLine {
  globalIndex: number;
  pageIndex: number;
  lineIndex: number;
  indentX: number;
  text: string;
}

interface CandidateReport {
  shift: number;
  score: number;
  left: string;
  right: string;
  expected: boolean;
  leftWidth: number;
  rightWidth: number;
  leftOverspan: number;
  rightOverspan: number;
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

function decodeSampleMarkers(text: string): string {
  return text.replaceAll("\\b", "").replaceAll("\\f", "").replaceAll("\\v", "");
}

function flattenPages(pages: Array<{ lines: Array<{ text?: string; indentX?: number }> }>): FlatLine[] {
  const lines: FlatLine[] = [];
  let globalIndex = 0;
  for (let pageIndex = 0; pageIndex < pages.length; pageIndex += 1) {
    const page = pages[pageIndex];
    for (let lineIndex = 0; lineIndex < page.lines.length; lineIndex += 1) {
      const line = page.lines[lineIndex];
      lines.push({
        globalIndex,
        pageIndex,
        lineIndex,
        indentX: line.indentX ?? 0,
        text: sanitizeLineText(line.text ?? ""),
      });
      globalIndex += 1;
    }
  }
  return lines;
}

function sanitizeLineText(text: string): string {
  return decodeSampleMarkers(text).replace(/[\u0000-\u001f]/g, "");
}

function isCjkChar(char: string): boolean {
  return /[\u4e00-\u9fff\u3400-\u4dbf]/u.test(char);
}

function isProtectedOpeningPunct(char: string): boolean {
  return /[《【“‘]/.test(char);
}

function isBreakOpportunity(text: string, index: number): boolean {
  const char = text[index];
  const next = text[index + 1] ?? "";
  if (!char) {
    return false;
  }
  if (/\s/.test(char)) {
    return true;
  }
  if (/[\u4e00-\u9fff\u3400-\u4dbf]/u.test(char)) {
    return true;
  }
  if (/[，。；：、）》】”’！？,.!?;:)\]}\/-]/.test(char)) {
    return true;
  }
  if (isProtectedOpeningPunct(next)) {
    return true;
  }
  if (/[0-9A-Za-z]/.test(char) && (isCjkChar(next) || isProtectedOpeningPunct(next))) {
    return true;
  }
  return false;
}

function lineTextWidth(text: string, metrics: FontMetrics): number {
  return sanitizeLayoutText(text)
    .split("")
    .reduce((sum, char) => sum + measureGlyphWidth(char, metrics), 0);
}

function leadingDenseFillToken(text: string): string | null {
  return text.match(/^[\u4e00-\u9fff\u3400-\u4dbf]{2,4}/u)?.[0] ?? null;
}

function collectLeadingPunctuatedTransferAmounts(text: string): number[] {
  const punctuatedPrefix = text.match(/^[\u4e00-\u9fff\u3400-\u4dbf][，。；：、]/u)?.[0];
  return punctuatedPrefix ? [punctuatedPrefix.length] : [];
}

function collectTerminalNumericFillAmounts(text: string): number[] {
  if (!/^\d/.test(text)) {
    return [];
  }
  const amounts = new Set<number>();
  for (let end = 1; end < text.length && end <= 16 && amounts.size < 8; end += 1) {
    if (!isBreakOpportunity(text, end - 1)) {
      continue;
    }
    const prefix = text.slice(0, end);
    if (!/\d/.test(prefix) || /[，、。：；,.!?]$/.test(prefix)) {
      continue;
    }
    const prevChar = text[end - 1] ?? "";
    const nextChar = text[end] ?? "";
    if (/[0-9A-Za-z.]/.test(prevChar) && /[0-9A-Za-z.]/.test(nextChar)) {
      continue;
    }
    amounts.add(end);
  }
  return Array.from(amounts).sort((left, right) => left - right);
}

function collectDenseClauseFillAmounts(text: string): number[] {
  if (!text.length) {
    return [];
  }
  const amounts = new Set<number>();
  let cjkCount = 0;
  let punctuationCount = 0;
  for (let end = 1; end < text.length && end <= 6; end += 1) {
    const char = text[end - 1] ?? "";
    if (/[0-9A-Za-z]/.test(char)) {
      break;
    }
    if (isCjkChar(char)) {
      cjkCount += 1;
    } else if (/[，。；：、（）《》【】“”‘’！？]/u.test(char)) {
      punctuationCount += 1;
    } else {
      break;
    }
    if (!isBreakOpportunity(text, end - 1) || cjkCount < 2 || punctuationCount > 2) {
      continue;
    }
    if (punctuationCount === 0 && cjkCount <= 4) {
      continue;
    }
    amounts.add(end);
  }
  return Array.from(amounts).sort((left, right) => left - right);
}

function collectDenseFillShiftAmounts(text: string, isTerminal: boolean): number[] {
  const amounts = new Set<number>();
  const transferToken = leadingDenseFillToken(text);
  if (transferToken) {
    for (let amount = 1; amount <= transferToken.length; amount += 1) {
      amounts.add(amount);
    }
  }
  for (const amount of collectLeadingPunctuatedTransferAmounts(text)) {
    amounts.add(amount);
  }
  for (const amount of collectDenseClauseFillAmounts(text)) {
    amounts.add(amount);
  }
  if (isTerminal) {
    for (const amount of collectTerminalNumericFillAmounts(text)) {
      amounts.add(amount);
    }
  }
  return Array.from(amounts).sort((left, right) => left - right);
}

function collectBalancedPrefixFillAmounts(text: string, isTerminal: boolean): number[] {
  const amounts = new Set<number>();
  const maxPrefixLength = Math.min(text.length - 1, isTerminal ? 24 : 14);
  for (let end = 1; end <= maxPrefixLength; end += 1) {
    if (!isBreakOpportunity(text, end - 1)) {
      continue;
    }
    const prefix = text.slice(0, end);
    if (!prefix.trim() || /^[，。；：、）》】”’！？,.!?;:)\]]+$/u.test(prefix)) {
      continue;
    }
    const prevChar = text[end - 1] ?? "";
    const nextChar = text[end] ?? "";
    if (/[0-9A-Za-z.]/.test(prevChar) && /[0-9A-Za-z.]/.test(nextChar)) {
      continue;
    }
    if (/[0-9A-Za-z.]/.test(prevChar) && isCjkChar(nextChar)) {
      continue;
    }
    if (end === 1 && !isCjkChar(prevChar) && !/[（(]/.test(prevChar)) {
      continue;
    }
    amounts.add(end);
  }
  if (isTerminal) {
    for (const amount of collectTerminalNumericFillAmounts(text)) {
      amounts.add(amount);
    }
  }
  return Array.from(amounts).sort((left, right) => left - right);
}

function leadingDenseTransferToken(text: string): string | null {
  const cjkRun = text.match(/^[\u4e00-\u9fff\u3400-\u4dbf]{1,3}/u)?.[0];
  return cjkRun ?? null;
}

function trailingDenseTransferToken(text: string): string | null {
  const parenthesizedAscii = text.match(/[（(][A-Za-z]{1,4}$/)?.[0];
  if (parenthesizedAscii) {
    return parenthesizedAscii;
  }
  const cjkWithPunctuation = text.match(/[\u4e00-\u9fff\u3400-\u4dbf][，。；：、]?$/u)?.[0];
  if (cjkWithPunctuation) {
    return cjkWithPunctuation;
  }
  return null;
}

function shiftBoundary(left: string, right: string, shift: number): { left: string; right: string } | null {
  if (shift === 0) {
    return { left, right };
  }
  if (shift > 0) {
    if (right.length <= shift) {
      return null;
    }
    return { left: `${left}${right.slice(0, shift)}`, right: right.slice(shift) };
  }
  const amount = Math.abs(shift);
  if (left.length <= amount) {
    return null;
  }
  return { left: left.slice(0, -amount), right: `${left.slice(-amount)}${right}` };
}

function estimateDenseLineCompressionBudget(
  text: string,
  metrics: FontMetrics,
): number {
  const clean = sanitizeLayoutText(text);
  if (clean.length < 16) {
    return 0;
  }
  const cjkLikeCount = Array.from(clean).filter((char) =>
    /[\u4e00-\u9fff\u3400-\u4dbf，。；：、（）《》【】“”‘’！？]/u.test(char)
  ).length;
  if (cjkLikeCount / clean.length < 0.72) {
    return 0;
  }
  const punctuationCount = Array.from(clean).filter((char) =>
    /[，。；：、（）《》【】“”‘’！？]/u.test(char)
  ).length;
  const denseBaseBudget = Math.max(0, cjkLikeCount - 12) * 0.72;
  const punctuationBudget =
    clean.length >= 24 && cjkLikeCount / clean.length >= 0.86
      ? punctuationCount * measureGlyphWidth("，", metrics) * 0.08
      : 0;
  return Math.min(metrics.size * 2.35, denseBaseBudget + punctuationBudget);
}

function estimateMixedCarryOverspanBudget(
  left: string,
  right: string,
  metrics: FontMetrics,
): number {
  const span = sanitizeLayoutText(`${left}${right}`);
  if (span.length < 40) {
    return 0;
  }
  const cjkLikeCount = Array.from(span).filter((char) =>
    /[\u4e00-\u9fff\u3400-\u4dbf，。；：、（）《》【】“”‘’！？]/u.test(char)
  ).length;
  const mixedCount = Array.from(span).filter((char) => /[0-9A-Za-z]/.test(char)).length;
  const cjkRatio = cjkLikeCount / span.length;
  const mixedRatio = mixedCount / span.length;
  if (cjkRatio < 0.55 || mixedRatio < 0.14 || mixedRatio > 0.38) {
    return 0;
  }
  return measureGlyphWidth("中", metrics);
}

function densePairScore(
  left: string,
  right: string,
  metrics: FontMetrics,
  leftAvailableWidth: number,
  rightAvailableWidth: number,
): number {
  const leftWidth = lineTextWidth(left, metrics);
  const rightWidth = lineTextWidth(right, metrics);
  const leftBudget = estimateDenseLineCompressionBudget(left, metrics);
  const rightBudget = estimateDenseLineCompressionBudget(right, metrics);
  const leftOverflow = Math.max(0, leftWidth - (leftAvailableWidth + leftBudget));
  const rightOverflow = Math.max(0, rightWidth - (rightAvailableWidth + rightBudget));
  if (leftOverflow > 0 || rightOverflow > 0) {
    return Number.POSITIVE_INFINITY;
  }
  const leftSlack = Math.max(0, leftAvailableWidth + leftBudget - leftWidth);
  const rightSlack = Math.max(0, rightAvailableWidth + rightBudget - rightWidth);
  const balancePenalty = Math.abs(leftSlack - rightSlack);
  const leftOverspan = Math.max(0, leftWidth - leftAvailableWidth);
  const rightOverspan = Math.max(0, rightWidth - rightAvailableWidth);
  const leftWideRightShortPenalty =
    leftOverspan > 0 ? leftOverspan * Math.max(0, rightAvailableWidth - rightWidth) * 0.34 : 0;
  const rightWideLeftShortPenalty =
    rightOverspan > 0 ? rightOverspan * Math.max(0, leftAvailableWidth - leftWidth) * 0.28 : 0;
  const leadingTransfer = leadingDenseTransferToken(right);
  let danglingPenalty = 0;
  if (leadingTransfer && /[\u4e00-\u9fff\u3400-\u4dbf]$/u.test(left)) {
    const mergedLeft = `${left}${right.slice(0, 1)}`;
    if (
      lineTextWidth(mergedLeft, metrics) <= leftAvailableWidth + leftBudget + 1.2 &&
      /[\u4e00-\u9fff\u3400-\u4dbf]/u.test(right[0] ?? "")
    ) {
      danglingPenalty += 64;
    }
  }
  return leftSlack * 0.6 +
    rightSlack * 0.8 +
    balancePenalty * 0.4 +
    leftWideRightShortPenalty +
    rightWideLeftShortPenalty +
    danglingPenalty;
}

function mixedPairScore(
  left: string,
  right: string,
  metrics: FontMetrics,
  leftAvailableWidth: number,
  rightAvailableWidth: number,
  isTerminalRight: boolean,
): number {
  const leftWidth = lineTextWidth(left, metrics);
  const rightWidth = lineTextWidth(right, metrics);
  const leftBudget = estimateMixedCarryOverspanBudget(left, right, metrics);
  if (leftWidth > leftAvailableWidth + leftBudget + 1.2 || rightWidth > rightAvailableWidth + 1.2) {
    return Number.POSITIVE_INFINITY;
  }
  const leftSlack = Math.max(0, leftAvailableWidth + leftBudget - leftWidth);
  const rightSlack = Math.max(0, rightAvailableWidth - rightWidth);
  const rightMinWidth = rightAvailableWidth * (isTerminalRight ? 0.34 : 0.82);
  const shortRightPenalty =
    rightWidth < rightMinWidth
      ? Math.pow(rightMinWidth - rightWidth, 2) * (isTerminalRight ? 0.1 : 0.9)
      : 0;
  const balancePenalty = Math.abs(leftSlack - rightSlack);
  let danglingPenalty = 0;
  if (
    /[\u4e00-\u9fff\u3400-\u4dbf]$/u.test(left) &&
    isCjkChar(right[0] ?? "") &&
    !/[，。；：、）》】”’！？,.!?;:)\]]/u.test(right[1] ?? "")
  ) {
    danglingPenalty += 52;
  }
  if (/[，；：]$/u.test(left) && /^[\u4e00-\u9fff\u3400-\u4dbf]{2,4}/u.test(right)) {
    danglingPenalty += 36;
  }
  if (isTerminalRight && /^[，。；：、]/u.test(right)) {
    danglingPenalty += 48;
  }
  if (isTerminalRight) {
    return (
      Math.pow(leftSlack, 2) * 0.05 +
      Math.pow(rightSlack, 2) * 0.008 +
      shortRightPenalty * 0.18 +
      danglingPenalty
    );
  }
  return leftSlack * 0.42 + rightSlack * 0.72 + balancePenalty * 0.32 + shortRightPenalty + danglingPenalty;
}

function denseShifts(left: string, right: string): number[] {
  const shifts = new Set<number>([0]);
  const transferToken = leadingDenseTransferToken(right);
  if (transferToken) {
    for (let amount = 1; amount <= transferToken.length; amount += 1) {
      shifts.add(amount);
    }
  }
  for (const amount of collectLeadingPunctuatedTransferAmounts(right)) {
    shifts.add(amount);
  }
  const trailingToken = trailingDenseTransferToken(left);
  if (trailingToken && /[\u4e00-\u9fff\u3400-\u4dbf（(]/u.test(right[0] ?? "")) {
    for (let amount = 1; amount <= trailingToken.length; amount += 1) {
      shifts.add(-amount);
    }
  } else if (/[\u4e00-\u9fff\u3400-\u4dbf]$/u.test(left) && /[\u4e00-\u9fff\u3400-\u4dbf]/u.test(right[0] ?? "")) {
    shifts.add(-1);
  }
  for (const amount of collectDenseFillShiftAmounts(right, false)) {
    shifts.add(amount);
  }
  return Array.from(shifts).sort((a, b) => a - b);
}

function mixedCandidates(
  left: string,
  right: string,
  expectedShift: number | null,
  leftAvailableWidth: number,
  rightAvailableWidth: number,
  metrics: FontMetrics,
  isTerminalRight: boolean,
): CandidateReport[] {
  return [0, ...collectBalancedPrefixFillAmounts(right, isTerminalRight)]
    .filter((value, index, all) => all.indexOf(value) === index)
    .map((shift) => {
      const candidate = shiftBoundary(left, right, shift);
      if (!candidate) {
        return null;
      }
      return {
        shift,
        score: mixedPairScore(candidate.left, candidate.right, metrics, leftAvailableWidth, rightAvailableWidth, isTerminalRight),
        left: candidate.left,
        right: candidate.right,
        expected: expectedShift === shift,
        leftWidth: lineTextWidth(candidate.left, metrics),
        rightWidth: lineTextWidth(candidate.right, metrics),
        leftOverspan: Math.max(0, lineTextWidth(candidate.left, metrics) - leftAvailableWidth),
        rightOverspan: Math.max(0, lineTextWidth(candidate.right, metrics) - rightAvailableWidth),
      } satisfies CandidateReport;
    })
    .filter((candidate): candidate is CandidateReport => Boolean(candidate))
    .sort((a, b) => a.score - b.score);
}

function denseCandidates(
  left: string,
  right: string,
  expectedShift: number | null,
  leftAvailableWidth: number,
  rightAvailableWidth: number,
  metrics: FontMetrics,
): CandidateReport[] {
  return denseShifts(left, right)
    .map((shift) => {
      const candidate = shiftBoundary(left, right, shift);
      if (!candidate) {
        return null;
      }
      return {
        shift,
        score: densePairScore(candidate.left, candidate.right, metrics, leftAvailableWidth, rightAvailableWidth),
        left: candidate.left,
        right: candidate.right,
        expected: expectedShift === shift,
        leftWidth: lineTextWidth(candidate.left, metrics),
        rightWidth: lineTextWidth(candidate.right, metrics),
        leftOverspan: Math.max(0, lineTextWidth(candidate.left, metrics) - leftAvailableWidth),
        rightOverspan: Math.max(0, lineTextWidth(candidate.right, metrics) - rightAvailableWidth),
      } satisfies CandidateReport;
    })
    .filter((candidate): candidate is CandidateReport => Boolean(candidate))
    .sort((a, b) => a.score - b.score);
}

function inferExpectedShift(actualLeft: string, actualRight: string, expectedLeft: string | undefined, expectedRight: string | undefined): number | null {
  if (typeof expectedLeft !== "string" || typeof expectedRight !== "string") {
    return null;
  }
  if (`${actualLeft}${actualRight}` !== `${expectedLeft}${expectedRight}`) {
    return null;
  }
  return expectedLeft.length - actualLeft.length;
}

function findSample(fixtures: LayoutSampleFixture[], sampleId: string): LayoutSample {
  const fixture = fixtures.find((entry) => entry.sample.sampleId === sampleId);
  if (!fixture) {
    throw new Error(`Sample not found: ${sampleId}`);
  }
  return fixture.sample;
}

function mismatchIndexes(actual: FlatLine[], expected: FlatLine[]): number[] {
  const indexes: number[] = [];
  const count = Math.min(actual.length, expected.length);
  for (let index = 0; index < count; index += 1) {
    if (actual[index]?.text !== expected[index]?.text) {
      indexes.push(index);
    }
  }
  return indexes;
}

function pairIndexesFromMismatches(indexes: number[], lineCount: number): number[] {
  const pairs = new Set<number>();
  for (const index of indexes) {
    if (index > 0) {
      pairs.add(index - 1);
    }
    if (index < lineCount - 1) {
      pairs.add(index);
    }
  }
  return Array.from(pairs).sort((left, right) => left - right);
}

async function main() {
  const fixtures = await loadLayoutRegressionFixtures(resolveLayoutSamplesRoot());
  const sampleId = process.env.SAMPLE_ID ?? "layout-l06-multi-page-basic-flow";
  const hintIndex = Number(process.env.HINT_INDEX ?? "0");
  const sample = findSample(fixtures.fixtures, sampleId);
  const phase = parsePhase(process.env.PHASE, sample);
  const config = buildLayoutRegressionConfig();
  config.paragraphWrapHints = (config.paragraphWrapHints ?? []).filter((_, index) => index !== hintIndex);

  const actualPages = buildActualPagesForSample(sample, phase, config, fixtures.sourceDocumentText);
  const expectedPages = buildExpectationPagesForSample(sample, phase);
  const actualLines = flattenPages(actualPages);
  const expectedLines = flattenPages(expectedPages);
  const mismatches = mismatchIndexes(actualLines, expectedLines);
  const metrics = resolveFontMetrics(config.defaultFontFamily, config.defaultFontSize);

  const reports = pairIndexesFromMismatches(mismatches, actualLines.length).map((pairIndex) => {
    const left = actualLines[pairIndex];
    const right = actualLines[pairIndex + 1];
    const expectedLeft = expectedLines[pairIndex];
    const expectedRight = expectedLines[pairIndex + 1];
    const expectedShift = inferExpectedShift(left.text, right.text, expectedLeft?.text, expectedRight?.text);
    const leftAvailableWidth = config.contentWidth - left.indentX;
    const rightAvailableWidth = config.contentWidth - right.indentX;
    const isTerminalRight = pairIndex + 1 === actualLines.length - 1;
    return {
      pairIndex,
      actual: {
        left: left.text,
        right: right.text,
      },
      expected: {
        left: expectedLeft?.text ?? null,
        right: expectedRight?.text ?? null,
      },
      expectedShift,
      widths: {
        left: lineTextWidth(left.text, metrics),
        right: lineTextWidth(right.text, metrics),
        leftAvailable: leftAvailableWidth,
        rightAvailable: rightAvailableWidth,
      },
      mixedTopCandidates: mixedCandidates(
        left.text,
        right.text,
        expectedShift,
        leftAvailableWidth,
        rightAvailableWidth,
        metrics,
        isTerminalRight,
      ).slice(0, 8),
      denseTopCandidates: denseCandidates(
        left.text,
        right.text,
        expectedShift,
        leftAvailableWidth,
        rightAvailableWidth,
        metrics,
      ).slice(0, 8),
    };
  });

  console.log(JSON.stringify({
    sampleId,
    phase,
    hintIndex,
    mismatchCount: mismatches.length,
    mismatchIndexes: mismatches,
    reports,
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
