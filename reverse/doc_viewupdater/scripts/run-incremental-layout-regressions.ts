import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildStaticDocumentLayout, reflowStaticDocumentIncrementally } from "../../../src/doc_viewupdater/layout/incremental-reflow.ts";
import { DEFAULT_STATIC_LAYOUT_CONFIG } from "../../../src/doc_viewupdater/measurement/font-metrics.ts";
import type { LayoutPage, StaticStyleSpan } from "../../../src/doc_viewupdater/types.ts";

interface IncrementalCase {
  caseId: string;
  createBaseState(text: string): {
    text: string;
    styleSpans: StaticStyleSpan[];
  };
  createNextState(base: { text: string; styleSpans: StaticStyleSpan[] }): {
    text: string;
    styleSpans: StaticStyleSpan[];
  };
}

function decodeSampleMarkers(text: string): string {
  return text
    .replaceAll("\\b", "")
    .replaceAll("\\f", "")
    .replaceAll("\\v", "");
}

function compareLine(left: LayoutPage["lines"][number] | undefined, right: LayoutPage["lines"][number] | undefined): boolean {
  if (!left || !right) {
    return left === right;
  }
  return (
    left.range.pos === right.range.pos &&
    left.range.len === right.range.len &&
    left.top === right.top &&
    left.bottom === right.bottom &&
    left.indentX === right.indentX &&
    left.fontSize === right.fontSize &&
    (left as { text?: string }).text === (right as { text?: string }).text
  );
}

function compareLineVisual(
  left: LayoutPage["lines"][number] | undefined,
  right: LayoutPage["lines"][number] | undefined,
): boolean {
  if (!left || !right) {
    return left === right;
  }
  return (
    left.top === right.top &&
    left.bottom === right.bottom &&
    left.indentX === right.indentX &&
    left.fontSize === right.fontSize &&
    (left as { text?: string }).text === (right as { text?: string }).text
  );
}

function comparePage(left: LayoutPage | undefined, right: LayoutPage | undefined): boolean {
  if (!left || !right) {
    return left === right;
  }
  if (left.lines.length !== right.lines.length) {
    return false;
  }
  for (let index = 0; index < left.lines.length; index += 1) {
    if (!compareLine(left.lines[index], right.lines[index])) {
      return false;
    }
  }
  return true;
}

function comparePageVisual(left: LayoutPage | undefined, right: LayoutPage | undefined): boolean {
  if (!left || !right) {
    return left === right;
  }
  if (left.lines.length !== right.lines.length) {
    return false;
  }
  for (let index = 0; index < left.lines.length; index += 1) {
    if (!compareLineVisual(left.lines[index], right.lines[index])) {
      return false;
    }
  }
  return true;
}

function diffPageIndexes(prevPages: LayoutPage[], nextPages: LayoutPage[]): number[] {
  const updatedPages: number[] = [];
  const pageCount = Math.max(prevPages.length, nextPages.length);
  for (let index = 0; index < pageCount; index += 1) {
    if (!comparePageVisual(prevPages[index], nextPages[index])) {
      updatedPages.push(index);
    }
  }
  return updatedPages;
}

function findFirstMismatch(actual: LayoutPage[], expected: LayoutPage[]): string | null {
  const pageCount = Math.max(actual.length, expected.length);
  for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
    const actualPage = actual[pageIndex];
    const expectedPage = expected[pageIndex];
    if (!actualPage || !expectedPage) {
      return `page-count mismatch: actual=${actual.length} expected=${expected.length}`;
    }
    if (actualPage.lines.length !== expectedPage.lines.length) {
      return `line-count mismatch on page ${pageIndex + 1}: actual=${actualPage.lines.length} expected=${expectedPage.lines.length}`;
    }
    for (let lineIndex = 0; lineIndex < actualPage.lines.length; lineIndex += 1) {
      const actualLine = actualPage.lines[lineIndex];
      const expectedLine = expectedPage.lines[lineIndex];
      if (!compareLine(actualLine, expectedLine)) {
        return `line mismatch on page ${pageIndex + 1}, line ${lineIndex + 1}: actual=${JSON.stringify((actualLine as { text?: string }).text ?? "")} expected=${JSON.stringify((expectedLine as { text?: string }).text ?? "")}`;
      }
    }
  }
  return null;
}

function replaceAt(text: string, pos: number, deleteLen: number, insertText = ""): string {
  return text.slice(0, pos) + insertText + text.slice(pos + deleteLen);
}

function normalizeSpans(styleSpans: StaticStyleSpan[]): StaticStyleSpan[] {
  return styleSpans
    .map((span) => ({ ...span }))
    .sort((left, right) => left.begin - right.begin || left.end - right.end);
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const samplesRoot = path.resolve(scriptDir, "../baseline/layout-samples");
  const l06Sample = JSON.parse(
    await readFile(path.join(samplesRoot, "layout-l06-multi-page-basic-flow", "sample.json"), "utf8"),
  ) as {
    textRange: { text: string };
  };

  const baseText = decodeSampleMarkers(l06Sample.textRange.text);
  const baseCases: IncrementalCase[] = [
    {
      caseId: "incremental-mixed-script-insert-char",
      createBaseState(text) {
        return { text, styleSpans: [] };
      },
      createNextState(base) {
        const pos = base.text.indexOf("160400.00元为基") + "160400.00元为".length;
        return { text: replaceAt(base.text, pos, 0, "基"), styleSpans: [] };
      },
    },
    {
      caseId: "incremental-mixed-script-delete-char",
      createBaseState(text) {
        return { text, styleSpans: [] };
      },
      createNextState(base) {
        const pos = base.text.indexOf("贷款市场报价利率（LPR四倍）") + "贷款市场报价利率".length;
        return { text: replaceAt(base.text, pos, 1), styleSpans: [] };
      },
    },
    {
      caseId: "incremental-paragraph-split-before-legal",
      createBaseState(text) {
        return { text, styleSpans: [] };
      },
      createNextState(base) {
        const pos = base.text.indexOf("根据《中华人民共和国民法典》");
        return { text: replaceAt(base.text, pos, 0, "\r"), styleSpans: [] };
      },
    },
    {
      caseId: "incremental-paragraph-merge-before-legal",
      createBaseState(text) {
        return { text, styleSpans: [] };
      },
      createNextState(base) {
        const pos = base.text.indexOf("\r根据《中华人民共和国民法典》");
        return { text: replaceAt(base.text, pos, 1), styleSpans: [] };
      },
    },
    {
      caseId: "incremental-style-title-span",
      createBaseState(text) {
        return { text, styleSpans: [] };
      },
      createNextState(base) {
        return {
          text: base.text,
          styleSpans: normalizeSpans([
            {
              begin: 0,
              end: 40,
              fontSize: 22,
            },
          ]),
        };
      },
    },
  ];

  const reports = [];
  for (const testCase of baseCases) {
    const baseState = testCase.createBaseState(baseText);
    const baseLayout = buildStaticDocumentLayout(baseState.text, DEFAULT_STATIC_LAYOUT_CONFIG, baseState.styleSpans);
    const nextState = testCase.createNextState(baseState);
    const fullLayout = buildStaticDocumentLayout(nextState.text, DEFAULT_STATIC_LAYOUT_CONFIG, nextState.styleSpans);
    const incremental = reflowStaticDocumentIncrementally(baseLayout, nextState.text, nextState.styleSpans);
    const expectedUpdatedPages = diffPageIndexes(baseLayout.pages, fullLayout.pages);
    const firstMismatch = findFirstMismatch(incremental.pages, fullLayout.pages);
    const expectedReusedPages = Array.from(
      { length: Math.max(baseLayout.pages.length, fullLayout.pages.length) },
      (_, index) => index,
    ).filter((pageIndex) => !expectedUpdatedPages.includes(pageIndex));
    const updatedPagesMatch =
      JSON.stringify(incremental.updatedPages) === JSON.stringify(expectedUpdatedPages);
    const reusedPagesMatch =
      JSON.stringify(incremental.reusedPages) === JSON.stringify(expectedReusedPages);
    reports.push({
      caseId: testCase.caseId,
      ok: !firstMismatch && updatedPagesMatch && reusedPagesMatch,
      expectedUpdatedPages,
      actualUpdatedPages: incremental.updatedPages,
      reusedPages: incremental.reusedPages,
      anchorParagraphIndex: incremental.anchorParagraphIndex,
      anchorPageIndex: incremental.anchorPageIndex,
      outdatedRanges: incremental.outdatedRanges,
      lookaheads: incremental.lookaheads,
      rollbacks: incremental.rollbacks,
      mismatch: firstMismatch,
      updatedPagesMatch,
      reusedPagesMatch,
    });
  }

  const ok = reports.every((report) => report.ok);
  console.log(JSON.stringify({ ok, caseCount: reports.length, reports }, null, 2));
  process.exitCode = ok ? 0 : 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
