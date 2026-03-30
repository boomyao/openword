import type {
  AnnotationState,
  BaselineStep,
  LayoutPage,
  Lookahead,
  Range,
  Rect,
  Rollback,
  Section,
  TextLine,
  UpdateResult,
  ViewModel,
} from "../types";

export interface ReplayComparison {
  ok: boolean;
  mismatches: string[];
}

const FLOAT_EPSILON = 1e-9;

export function compareReplaySnapshot(
  step: BaselineStep,
  sections: Section[],
  view: ViewModel,
  result: UpdateResult,
  annotations?: AnnotationState,
): ReplayComparison {
  const replayComparison = compareReplayToStep(step, view, result);
  const mismatches = [...replayComparison.mismatches];

  compareObject("sections", step.stableAfter.sections, sections, mismatches);
  compareObject("annotations", step.stableAfter.annotations ?? null, annotations ?? null, mismatches);

  return {
    ok: mismatches.length === 0,
    mismatches,
  };
}

export function compareReplayToStep(
  step: BaselineStep,
  view: ViewModel,
  result: UpdateResult,
): ReplayComparison {
  const mismatches: string[] = [];

  if (view.pageCount !== step.stableAfter.pageCount) {
    mismatches.push(`pageCount mismatch: expected ${step.stableAfter.pageCount}, got ${view.pageCount}`);
  }

  if (view.layout_pages.length !== step.stableAfter.pages.length) {
    mismatches.push(
      `layout_pages length mismatch: expected ${step.stableAfter.pages.length}, got ${view.layout_pages.length}`,
    );
  }

  step.stableAfter.pages.forEach((expectedPage, pageIndex) => {
    comparePage(
      `pages[${pageIndex}]`,
      expectedPage,
      view.layout_pages[pageIndex],
      mismatches,
    );
  });

  compareNumberList(
    "engineState.updatedPages",
    step.stableAfter.engineState.updatedPages,
    result.updated_pages,
    mismatches,
  );

  if (result.stable !== Boolean(step.stableAfter.engineState.settled)) {
    mismatches.push(
      `engineState.settled mismatch: expected ${Boolean(step.stableAfter.engineState.settled)}, got ${result.stable}`,
    );
  }

  compareLookaheads(
    step.stableAfter.engineState.lookaheads,
    result.lookaheads,
    mismatches,
  );
  compareRollbacks(
    step.stableAfter.engineState.rollbacks,
    result.rollbacks,
    mismatches,
  );

  return {
    ok: mismatches.length === 0,
    mismatches,
  };
}

function comparePage(
  label: string,
  expected: LayoutPage | undefined,
  actual: LayoutPage | undefined,
  mismatches: string[],
): void {
  if (!expected || !actual) {
    if (!expected && actual) {
      mismatches.push(`${label} mismatch: expected missing page, got page`);
    } else if (expected && !actual) {
      mismatches.push(`${label} mismatch: expected page, got missing page`);
    }
    return;
  }

  compareScalar(`${label}.layoutIndex`, expected.layoutIndex, actual.layoutIndex, mismatches);
  compareScalar(`${label}.pageNum`, expected.pageNum, actual.pageNum, mismatches);
  compareObject(`${label}.section`, expected.section, actual.section, mismatches);
  compareRange(`${label}.mainRange`, expected.mainRange, actual.mainRange, mismatches);
  compareRect(`${label}.outerRect`, expected.outerRect, actual.outerRect, mismatches);
  compareScalar(`${label}.isBroken`, expected.isBroken, actual.isBroken, mismatches);
  compareScalar(
    `${label}.isSecFirstPage`,
    expected.isSecFirstPage,
    actual.isSecFirstPage,
    mismatches,
  );
  compareScalar(`${label}.hostUpdater`, expected.hostUpdater, actual.hostUpdater, mismatches);

  if (expected.lines.length !== actual.lines.length) {
    mismatches.push(
      `${label}.lines length mismatch: expected ${expected.lines.length}, got ${actual.lines.length}`,
    );
  }

  expected.lines.forEach((expectedLine, lineIndex) => {
    compareLine(
      `${label}.lines[${lineIndex}]`,
      expectedLine,
      actual.lines[lineIndex],
      mismatches,
    );
  });
}

function compareLine(
  label: string,
  expected: TextLine | undefined,
  actual: TextLine | undefined,
  mismatches: string[],
): void {
  if (!expected || !actual) {
    if (!expected && actual) {
      mismatches.push(`${label} mismatch: expected missing line, got line`);
    } else if (expected && !actual) {
      mismatches.push(`${label} mismatch: expected line, got missing line`);
    }
    return;
  }

  compareScalar(`${label}.index`, expected.index, actual.index, mismatches);
  compareRange(`${label}.range`, expected.range, actual.range, mismatches);
  compareScalar(`${label}.top`, expected.top, actual.top, mismatches);
  compareScalar(`${label}.bottom`, expected.bottom, actual.bottom, mismatches);
  compareScalar(`${label}.baseline`, expected.baseline, actual.baseline, mismatches);
  compareScalar(`${label}.policy`, expected.policy, actual.policy, mismatches);
  compareScalar(`${label}.lineUpdater`, expected.lineUpdater, actual.lineUpdater, mismatches);
  compareScalar(`${label}.packStatus`, expected.packStatus, actual.packStatus, mismatches);
}

function compareRange(
  label: string,
  expected: Range | undefined,
  actual: Range | undefined,
  mismatches: string[],
): void {
  if (!expected || !actual) {
    compareObject(label, expected, actual, mismatches);
    return;
  }

  compareScalar(`${label}.pos`, expected.pos, actual.pos, mismatches);
  compareScalar(`${label}.len`, expected.len, actual.len, mismatches);
}

function compareRect(
  label: string,
  expected: Rect | undefined,
  actual: Rect | undefined,
  mismatches: string[],
): void {
  if (!expected || !actual) {
    compareObject(label, expected, actual, mismatches);
    return;
  }

  compareScalar(`${label}.left`, expected.left, actual.left, mismatches);
  compareScalar(`${label}.top`, expected.top, actual.top, mismatches);
  compareScalar(`${label}.right`, expected.right, actual.right, mismatches);
  compareScalar(`${label}.bottom`, expected.bottom, actual.bottom, mismatches);
}

function compareLookaheads(
  expected: Lookahead[],
  actual: Lookahead[],
  mismatches: string[],
): void {
  if (expected.length !== actual.length) {
    mismatches.push(`engineState.lookaheads length mismatch: expected ${expected.length}, got ${actual.length}`);
  }

  expected.forEach((lookahead, index) => {
    const normalizedExpected = normalizeLookahead(lookahead);
    const normalizedActual = normalizeLookahead(actual[index]);
    if (stableStringify(normalizedExpected) !== stableStringify(normalizedActual)) {
      mismatches.push(
        `engineState.lookaheads[${index}] mismatch: expected ${stableStringify(normalizedExpected)}, got ${stableStringify(normalizedActual)}`,
      );
    }
  });
}

function compareRollbacks(
  expected: Rollback[],
  actual: Rollback[],
  mismatches: string[],
): void {
  if (expected.length !== actual.length) {
    mismatches.push(`engineState.rollbacks length mismatch: expected ${expected.length}, got ${actual.length}`);
  }

  expected.forEach((rollback, index) => {
    const normalizedExpected = normalizeRollback(rollback);
    const normalizedActual = normalizeRollback(actual[index]);
    if (stableStringify(normalizedExpected) !== stableStringify(normalizedActual)) {
      mismatches.push(
        `engineState.rollbacks[${index}] mismatch: expected ${stableStringify(normalizedExpected)}, got ${stableStringify(normalizedActual)}`,
      );
    }
  });
}

function normalizeLookahead(lookahead: Lookahead | undefined): Record<string, unknown> | null {
  if (!lookahead) {
    return null;
  }

  return stableNormalize({
    begin: lookahead.begin,
    end: lookahead.end,
    type: lookahead.type,
    breakingLine: lookahead.breakingLine,
    breakingPack: lookahead.breakingPack,
    host: lookahead.host,
    host_path: lookahead.host_path ?? lookahead.hostPath,
  });
}

function normalizeRollback(rollback: Rollback | undefined): Record<string, unknown> | null {
  if (!rollback) {
    return null;
  }

  return stableNormalize({
    begin: rollback.begin,
    end: rollback.end,
    host_path: rollback.host_path ?? rollback.hostPath,
  });
}

function compareNumberList(
  label: string,
  expected: number[],
  actual: number[],
  mismatches: string[],
): void {
  if (expected.length !== actual.length) {
    mismatches.push(`${label} length mismatch: expected ${expected.length}, got ${actual.length}`);
    return;
  }

  expected.forEach((value, index) => {
    if (value !== actual[index]) {
      mismatches.push(`${label}[${index}] mismatch: expected ${value}, got ${actual[index]}`);
    }
  });
}

function compareObject(
  label: string,
  expected: unknown,
  actual: unknown,
  mismatches: string[],
): void {
  if (stableStringify(stableNormalize(expected)) !== stableStringify(stableNormalize(actual))) {
    mismatches.push(
      `${label} mismatch: expected ${stableStringify(stableNormalize(expected))}, got ${stableStringify(stableNormalize(actual))}`,
    );
  }
}

function compareScalar(
  label: string,
  expected: unknown,
  actual: unknown,
  mismatches: string[],
): void {
  if (
    typeof expected === "number" &&
    typeof actual === "number" &&
    Number.isFinite(expected) &&
    Number.isFinite(actual) &&
    Math.abs(expected - actual) <= FLOAT_EPSILON
  ) {
    return;
  }
  if (expected !== actual) {
    mismatches.push(`${label} mismatch: expected ${String(expected)}, got ${String(actual)}`);
  }
}

function stableNormalize(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => stableNormalize(item));
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .filter(([, entryValue]) => entryValue !== undefined)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, entryValue]) => [key, stableNormalize(entryValue)]),
  );
}

function stableStringify(value: unknown): string {
  return JSON.stringify(stableNormalize(value));
}
