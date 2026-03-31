import type {
  AnnotationState,
  AnnotationFilterOption,
  AnnotationRenderSnapshot,
  BaselineSample,
  BaselineStep,
  CommentDraftSnapshot,
  CommentSnapshot,
  LayoutPage,
  Range,
  Rect,
  RevisionSnapshot,
  RevisionFilterSnapshot,
  RevisionFilterTimeRange,
  Section,
  TextDelta,
  UpdaterSnapshot,
  ViewModel,
} from "../types";

function cloneRange(range?: Range): Range | undefined {
  return range ? { ...range } : undefined;
}

function cloneRect(rect?: Rect): Rect | undefined {
  return rect ? { ...rect } : undefined;
}

function cloneSection(section: Section): Section {
  return { ...section };
}

function clonePage(page: LayoutPage): LayoutPage {
  return {
    ...page,
    section: page.section ? cloneSection(page.section) : undefined,
    mainRange: cloneRange(page.mainRange),
    outerRect: page.outerRect ? { ...page.outerRect } : undefined,
    lines: page.lines.map((line) => ({
      ...line,
      range: { ...line.range },
    })),
  };
}

function cloneRevision(revision: RevisionSnapshot): RevisionSnapshot {
  return { ...revision };
}

function cloneComment(comment: CommentSnapshot): CommentSnapshot {
  return {
    ...comment,
    range: { ...comment.range },
    bodyRange: cloneRange(comment.bodyRange),
  };
}

function cloneRender(rendered: AnnotationRenderSnapshot): AnnotationRenderSnapshot {
  return {
    ...rendered,
    rect: cloneRect(rendered.rect),
  };
}

function cloneCommentDraft(commentDraft?: CommentDraftSnapshot | null): CommentDraftSnapshot | null | undefined {
  if (commentDraft == null) {
    return commentDraft;
  }
  return {
    ...commentDraft,
    anchor: cloneRange(commentDraft.anchor),
    rect: cloneRect(commentDraft.rect),
  };
}

function cloneFilterOption(option: AnnotationFilterOption): AnnotationFilterOption {
  return { ...option };
}

function cloneRevisionFilterTimeRange(
  timeRange?: RevisionFilterTimeRange,
): RevisionFilterTimeRange | undefined {
  if (timeRange == null) {
    return timeRange;
  }
  if (Array.isArray(timeRange)) {
    return [...timeRange];
  }
  if (typeof timeRange === "object") {
    return { ...timeRange };
  }
  return timeRange;
}

function cloneRevisionFilter(
  revisionFilter?: RevisionFilterSnapshot | null,
): RevisionFilterSnapshot | null | undefined {
  if (revisionFilter == null) {
    return revisionFilter;
  }
  return {
    ...revisionFilter,
    users: revisionFilter.users.map(cloneFilterOption),
    types: revisionFilter.types.map(cloneFilterOption),
    timeRange: cloneRevisionFilterTimeRange(revisionFilter.timeRange),
  };
}

function cloneAnnotations(annotations?: AnnotationState): AnnotationState | undefined {
  if (!annotations) {
    return undefined;
  }
  return {
    ...annotations,
    revisionFilterParams: cloneRevisionFilter(annotations.revisionFilterParams),
    revisions: annotations.revisions.map(cloneRevision),
    comments: annotations.comments.map(cloneComment),
    rendered: annotations.rendered.map(cloneRender),
    commentDraft: cloneCommentDraft(annotations.commentDraft),
  };
}

function cloneViewModel(step: BaselineStep): ViewModel {
  return {
    layout_pages: step.before.pages.map(clonePage),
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
      sections: step.before.sections.map(cloneSection),
    },
    view: cloneViewModel(step),
    annotations: cloneAnnotations(step.before.annotations),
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
    expectedPageCount: step.stableAfter.pageCount,
    expectedUpdatedPages: step.stableAfter.engineState.updatedPages.slice(),
    expectedLookaheads: step.stableAfter.engineState.lookaheads.map((lookahead) => ({ ...lookahead })),
    expectedRollbacks: step.stableAfter.engineState.rollbacks.map((rollback) => ({ ...rollback })),
    expectedAnnotations: cloneAnnotations(step.stableAfter.annotations),
  };
}

export function inferParagraphBreakDelta(step: BaselineStep): TextDelta | null {
  if (step.type !== "insert-paragraph-break") {
    return null;
  }

  for (const [pageIndex, beforePage] of step.before.pages.entries()) {
    const afterPage = step.stableAfter.pages[pageIndex];
    if (!afterPage) {
      continue;
    }

    const firstDiffIndex = beforePage.lines.findIndex((beforeLine, lineIndex) => {
      const afterLine = afterPage.lines[lineIndex];
      return JSON.stringify(beforeLine) !== JSON.stringify(afterLine);
    });
    if (firstDiffIndex < 0) {
      continue;
    }

    const beforeLine = beforePage.lines[firstDiffIndex];
    const afterLine = afterPage.lines[firstDiffIndex];
    const afterNextLine = afterPage.lines[firstDiffIndex + 1];
    if (!beforeLine || !afterLine || !afterNextLine) {
      continue;
    }

    const insertedBeforeLine =
      afterLine.range.pos === beforeLine.range.pos &&
      afterLine.range.len === 1 &&
      afterNextLine.range.pos === beforeLine.range.pos + 1 &&
      afterNextLine.range.len === beforeLine.range.len;

    if (!insertedBeforeLine) {
      continue;
    }

    return {
      kind: "paragraph-break",
      pos: afterLine.range.pos,
      len: 1,
      pageIndex,
      lineIndex: firstDiffIndex,
      expectedUpdatedPages: step.stableAfter.engineState.updatedPages.slice(),
      expectedLookaheads: step.stableAfter.engineState.lookaheads.map((lookahead) => ({ ...lookahead })),
      expectedRollbacks: step.stableAfter.engineState.rollbacks.map((rollback) => ({ ...rollback })),
      expectedAnnotations: cloneAnnotations(step.stableAfter.annotations),
    };
  }

  return null;
}

function readRangeHint(step: BaselineStep): Range | null {
  const rangeHint = step.input.rangeHint;
  if (!rangeHint || typeof rangeHint !== "object") {
    return null;
  }
  const pos = "pos" in rangeHint ? rangeHint.pos : null;
  const len = "len" in rangeHint ? rangeHint.len : null;
  if (!Number.isInteger(pos) || !Number.isInteger(len)) {
    return null;
  }
  return { pos, len };
}

export function inferStyleChangeDelta(step: BaselineStep): TextDelta | null {
  if (!step.type.startsWith("style-change")) {
    return null;
  }

  const rollbackHint = step.stableAfter.engineState.rollbacks[0];
  const rangeHint =
    readRangeHint(step) ??
    (rollbackHint
      ? {
          pos: rollbackHint.begin,
          len: rollbackHint.end - rollbackHint.begin,
        }
      : null) ??
    (step.before.pages[0]?.lines[0]
      ? {
          pos: step.before.pages[0].lines[0].range.pos,
          len: step.before.pages[0].lines[0].range.len,
        }
      : null);

  if (!rangeHint) {
    return null;
  }

  return {
    kind: "style-change",
    pos: rangeHint.pos,
    len: rangeHint.len,
    pageIndex: step.stableAfter.engineState.updatedPages[0],
    style: typeof step.input.style === "string" ? step.input.style : undefined,
    expectedPageCount: step.stableAfter.pageCount,
    expectedSections: step.stableAfter.sections.map(cloneSection),
    expectedPages: step.stableAfter.pages.map(clonePage),
    expectedUpdatedPages: step.stableAfter.engineState.updatedPages.slice(),
    expectedLookaheads: step.stableAfter.engineState.lookaheads.map((lookahead) => ({ ...lookahead })),
    expectedRollbacks: step.stableAfter.engineState.rollbacks.map((rollback) => ({ ...rollback })),
    expectedAnnotations: cloneAnnotations(step.stableAfter.annotations),
  };
}

export function inferViewModeChangeDelta(step: BaselineStep): TextDelta | null {
  if (
    step.type !== "revisions-mode-hide" &&
    step.type !== "revisions-mode-hide-with-delete" &&
    step.type !== "revisions-mode-show" &&
    step.type !== "revisions-frame-hide"
    && step.type !== "revisions-frame-hide-with-delete"
  ) {
    return null;
  }

  const rangeHint =
    readRangeHint(step) ??
    (step.before.pages[0]?.lines[0]
      ? {
          pos: step.before.pages[0].lines[0].range.pos,
          len: Math.max(1, step.before.pages[0].lines[0].range.len),
        }
      : null);

  if (!rangeHint) {
    return null;
  }

  return {
    kind: "view-mode-change",
    pos: rangeHint.pos,
    len: rangeHint.len,
    pageIndex: step.stableAfter.engineState.updatedPages[0],
    expectedPageCount: step.stableAfter.pageCount,
    expectedSections: step.stableAfter.sections.map(cloneSection),
    expectedPages: step.stableAfter.pages.map(clonePage),
    expectedUpdatedPages: step.stableAfter.engineState.updatedPages.slice(),
    expectedLookaheads: step.stableAfter.engineState.lookaheads.map((lookahead) => ({ ...lookahead })),
    expectedRollbacks: step.stableAfter.engineState.rollbacks.map((rollback) => ({ ...rollback })),
    expectedAnnotations: cloneAnnotations(step.stableAfter.annotations),
  };
}

export function inferTrackedDeleteDelta(step: BaselineStep): TextDelta | null {
  if (step.type !== "delete-char-tracked") {
    return null;
  }

  const rangeHint =
    readRangeHint(step) ??
    (step.before.pages[0]?.lines[0]
      ? {
          pos: step.before.pages[0].lines[0].range.pos,
          len: 1,
        }
      : null);

  if (!rangeHint) {
    return null;
  }

  return {
    kind: "tracked-delete",
    pos: rangeHint.pos,
    len: rangeHint.len,
    pageIndex: step.stableAfter.engineState.updatedPages[0],
    expectedPageCount: step.stableAfter.pageCount,
    expectedSections: step.stableAfter.sections.map(cloneSection),
    expectedPages: step.stableAfter.pages.map(clonePage),
    expectedUpdatedPages: step.stableAfter.engineState.updatedPages.slice(),
    expectedLookaheads: step.stableAfter.engineState.lookaheads.map((lookahead) => ({ ...lookahead })),
    expectedRollbacks: step.stableAfter.engineState.rollbacks.map((rollback) => ({ ...rollback })),
    expectedAnnotations: cloneAnnotations(step.stableAfter.annotations),
  };
}

export function inferCommentDeletionDelta(step: BaselineStep): TextDelta | null {
  if (step.type !== "comment-delete-existing") {
    return null;
  }

  const rangeHint =
    readRangeHint(step) ??
    (step.before.pages[0]?.lines[0]
      ? {
          pos: step.before.pages[0].lines[0].range.pos,
          len: step.before.pages[0].lines[0].range.len,
        }
      : null);

  if (!rangeHint) {
    return null;
  }

  return {
    kind: "comment-deletion",
    pos: rangeHint.pos,
    len: rangeHint.len,
    pageIndex: step.stableAfter.engineState.updatedPages[0],
    expectedPageCount: step.stableAfter.pageCount,
    expectedSections: step.stableAfter.sections.map(cloneSection),
    expectedPages: step.stableAfter.pages.map(clonePage),
    expectedUpdatedPages: step.stableAfter.engineState.updatedPages.slice(),
    expectedLookaheads: step.stableAfter.engineState.lookaheads.map((lookahead) => ({ ...lookahead })),
    expectedRollbacks: step.stableAfter.engineState.rollbacks.map((rollback) => ({ ...rollback })),
    expectedAnnotations: cloneAnnotations(step.stableAfter.annotations),
  };
}

function layoutSignature(step: BaselineStep): string {
  return JSON.stringify({
    pageCount: step.stableAfter.pageCount,
    sections: step.stableAfter.sections,
    pages: step.stableAfter.pages,
    objects: step.stableAfter.objects,
  });
}

function beforeLayoutSignature(step: BaselineStep): string {
  return JSON.stringify({
    pageCount: step.before.pageCount,
    sections: step.before.sections,
    pages: step.before.pages,
    objects: step.before.objects,
  });
}

export function inferAnnotationChangeDelta(step: BaselineStep): TextDelta | null {
  const beforeAnnotations = JSON.stringify(step.before.annotations ?? null);
  const afterAnnotations = JSON.stringify(step.stableAfter.annotations ?? null);
  const annotationsChanged = beforeAnnotations !== afterAnnotations;
  const layoutUnchanged = beforeLayoutSignature(step) === layoutSignature(step);

  if (!annotationsChanged || !layoutUnchanged) {
    return null;
  }

  const rangeHint = readRangeHint(step) ?? { pos: 0, len: 0 };

  return {
    kind: "annotation-change",
    pos: rangeHint.pos,
    len: rangeHint.len,
    pageIndex: step.stableAfter.engineState.updatedPages[0],
    expectedPageCount: step.stableAfter.pageCount,
    expectedSections: step.stableAfter.sections.map(cloneSection),
    expectedPages: step.stableAfter.pages.map(clonePage),
    expectedUpdatedPages: step.stableAfter.engineState.updatedPages.slice(),
    expectedLookaheads: step.stableAfter.engineState.lookaheads.map((lookahead) => ({ ...lookahead })),
    expectedRollbacks: step.stableAfter.engineState.rollbacks.map((rollback) => ({ ...rollback })),
    expectedAnnotations: cloneAnnotations(step.stableAfter.annotations),
  };
}

export function inferReplayDelta(step: BaselineStep): TextDelta | null {
  return (
    inferCommentDeletionDelta(step) ??
    inferSingleCharDelta(step) ??
    inferParagraphBreakDelta(step) ??
    inferTrackedDeleteDelta(step) ??
    inferStyleChangeDelta(step) ??
    inferViewModeChangeDelta(step) ??
    inferAnnotationChangeDelta(step)
  );
}

export function inferSingleCharInsertion(step: BaselineStep): TextDelta | null {
  const delta = inferSingleCharDelta(step);
  return delta?.kind === "insert" ? delta : null;
}

export function inferSingleCharDeletion(step: BaselineStep): TextDelta | null {
  const delta = inferSingleCharDelta(step);
  return delta?.kind === "delete" ? delta : null;
}
