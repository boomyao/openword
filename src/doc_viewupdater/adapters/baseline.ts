import type {
  BaselineSample,
  BaselineStep,
  TextDelta,
  UpdaterSnapshot,
  ViewModel,
} from "../types";

function cloneViewModel(step: BaselineStep): ViewModel {
  return {
    layout_pages: step.before.pages.map((page) => ({
      ...page,
      lines: page.lines.map((line) => ({
        ...line,
        range: { ...line.range },
      })),
    })),
    pageCount: step.before.pageCount,
  };
}

export function toUpdaterSnapshot(sample: BaselineSample, stepIndex = 0): UpdaterSnapshot {
  const step = sample.steps[stepIndex];
  return {
    data: {
      sampleId: sample.sampleId,
      stepId: step.stepId,
    },
    document: {
      sections: step.before.sections.map((section) => ({ ...section })),
    },
    view: cloneViewModel(step),
    lookaheads: step.before.engineState.lookaheads.map((lookahead) => ({ ...lookahead })),
    rollbacks: step.before.engineState.rollbacks.map((rollback) => ({ ...rollback })),
  };
}

export function inferSingleCharDelta(step: BaselineStep): TextDelta | null {
  const beforeLine = step.before.pages[0]?.lines[0];
  const afterLine = step.stableAfter.pages[0]?.lines[0];
  if (!beforeLine || !afterLine) {
    return null;
  }

  const deltaLen = afterLine.range.len - beforeLine.range.len;
  if (afterLine.range.pos !== beforeLine.range.pos || Math.abs(deltaLen) !== 1) {
    return null;
  }

  return {
    kind: deltaLen > 0 ? "insert" : "delete",
    pos: beforeLine.range.pos,
    len: 1,
  };
}

export function inferSingleCharInsertion(step: BaselineStep): TextDelta | null {
  const delta = inferSingleCharDelta(step);
  return delta?.kind === "insert" ? delta : null;
}

export function inferSingleCharDeletion(step: BaselineStep): TextDelta | null {
  const delta = inferSingleCharDelta(step);
  return delta?.kind === "delete" ? delta : null;
}
