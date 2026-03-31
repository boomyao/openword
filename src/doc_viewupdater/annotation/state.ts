import type {
  AnnotationFilterOption,
  AnnotationPatch,
  AnnotationRenderSnapshot,
  AnnotationState,
  CommentDraftSnapshot,
  CommentSnapshot,
  Range,
  Rect,
  RevisionFilterSnapshot,
  RevisionFilterTimeRange,
  RevisionSnapshot,
} from "../types";
import type { AnnotationPatchField } from "./fields";

function cloneRange(range?: Range): Range | undefined {
  return range ? { ...range } : undefined;
}

function cloneRect(rect?: Rect): Rect | undefined {
  return rect ? { ...rect } : undefined;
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

export function cloneRevisionFilterSnapshot(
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

export function cloneAnnotationState(annotations?: AnnotationState | null): AnnotationState | null | undefined {
  if (annotations == null) {
    return annotations;
  }
  return {
    ...annotations,
    revisionFilterParams: cloneRevisionFilterSnapshot(annotations.revisionFilterParams),
    revisions: annotations.revisions.map(cloneRevision),
    comments: annotations.comments.map(cloneComment),
    rendered: annotations.rendered.map(cloneRender),
    commentDraft: cloneCommentDraft(annotations.commentDraft),
  };
}

export function cloneAnnotationPatch(annotationPatch?: AnnotationPatch): AnnotationPatch | undefined {
  if (!annotationPatch) {
    return undefined;
  }

  const patch: AnnotationPatch = {};
  if (Object.prototype.hasOwnProperty.call(annotationPatch, "trackChanges")) {
    patch.trackChanges = annotationPatch.trackChanges;
  }
  if (Object.prototype.hasOwnProperty.call(annotationPatch, "revisionVisible")) {
    patch.revisionVisible = annotationPatch.revisionVisible;
  }
  if (Object.prototype.hasOwnProperty.call(annotationPatch, "commentsVisible")) {
    patch.commentsVisible = annotationPatch.commentsVisible;
  }
  if (Object.prototype.hasOwnProperty.call(annotationPatch, "revisionFilterOpen")) {
    patch.revisionFilterOpen = annotationPatch.revisionFilterOpen;
  }
  if (Object.prototype.hasOwnProperty.call(annotationPatch, "revisionFilterParams")) {
    patch.revisionFilterParams = cloneRevisionFilterSnapshot(annotationPatch.revisionFilterParams);
  }
  if (Object.prototype.hasOwnProperty.call(annotationPatch, "revisions")) {
    patch.revisions = annotationPatch.revisions?.map(cloneRevision);
  }
  if (Object.prototype.hasOwnProperty.call(annotationPatch, "comments")) {
    patch.comments = annotationPatch.comments?.map(cloneComment);
  }
  if (Object.prototype.hasOwnProperty.call(annotationPatch, "rendered")) {
    patch.rendered = annotationPatch.rendered?.map(cloneRender);
  }
  if (Object.prototype.hasOwnProperty.call(annotationPatch, "commentDraft")) {
    patch.commentDraft = cloneCommentDraft(annotationPatch.commentDraft) ?? null;
  }
  return patch;
}

function hasOwn<T extends object>(value: T, key: keyof T): boolean {
  return Object.prototype.hasOwnProperty.call(value, key);
}

export function pickAnnotationPatchFields(
  annotationPatch: AnnotationPatch | undefined,
  fields: AnnotationPatchField[],
): AnnotationPatch | undefined {
  if (!annotationPatch) {
    return undefined;
  }

  const source = cloneAnnotationPatch(annotationPatch);
  if (!source) {
    return undefined;
  }

  const patch: AnnotationPatch = {};
  for (const field of fields) {
    if (hasOwn(source, field)) {
      patch[field] = source[field];
    }
  }

  return Object.keys(patch).length > 0 ? patch : undefined;
}

function stableEqual(left: unknown, right: unknown): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

function createEmptyAnnotationState(): AnnotationState {
  return {
    trackChanges: false,
    revisions: [],
    comments: [],
    rendered: [],
    commentDraft: null,
    revisionFilterParams: null,
  };
}

export function diffAnnotationState(
  before?: AnnotationState | null,
  after?: AnnotationState | null,
): AnnotationPatch | null {
  if (before == null && after == null) {
    return null;
  }

  const patch: AnnotationPatch = {};
  const source = after ?? createEmptyAnnotationState();
  const previous = before ?? createEmptyAnnotationState();

  if (!stableEqual(previous.trackChanges, source.trackChanges)) {
    patch.trackChanges = source.trackChanges;
  }
  if (!stableEqual(previous.revisionVisible, source.revisionVisible)) {
    patch.revisionVisible = source.revisionVisible;
  }
  if (!stableEqual(previous.commentsVisible, source.commentsVisible)) {
    patch.commentsVisible = source.commentsVisible;
  }
  if (!stableEqual(previous.revisionFilterOpen, source.revisionFilterOpen)) {
    patch.revisionFilterOpen = source.revisionFilterOpen;
  }
  if (!stableEqual(previous.revisionFilterParams ?? null, source.revisionFilterParams ?? null)) {
    patch.revisionFilterParams = cloneRevisionFilterSnapshot(source.revisionFilterParams) ?? null;
  }
  if (!stableEqual(previous.revisions, source.revisions)) {
    patch.revisions = source.revisions.map(cloneRevision);
  }
  if (!stableEqual(previous.comments, source.comments)) {
    patch.comments = source.comments.map(cloneComment);
  }
  if (!stableEqual(previous.rendered, source.rendered)) {
    patch.rendered = source.rendered.map(cloneRender);
  }
  if (!stableEqual(previous.commentDraft ?? null, source.commentDraft ?? null)) {
    patch.commentDraft = cloneCommentDraft(source.commentDraft) ?? null;
  }

  return Object.keys(patch).length > 0 ? patch : null;
}

export function applyAnnotationPatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
): AnnotationState | null {
  if (!patch) {
    return cloneAnnotationState(fallback ?? current) ?? null;
  }

  const base = cloneAnnotationState(current ?? fallback) ?? createEmptyAnnotationState();

  if (Object.prototype.hasOwnProperty.call(patch, "trackChanges")) {
    base.trackChanges = patch.trackChanges ?? false;
  }
  if (Object.prototype.hasOwnProperty.call(patch, "revisionVisible")) {
    base.revisionVisible = patch.revisionVisible;
  }
  if (Object.prototype.hasOwnProperty.call(patch, "commentsVisible")) {
    base.commentsVisible = patch.commentsVisible;
  }
  if (Object.prototype.hasOwnProperty.call(patch, "revisionFilterOpen")) {
    base.revisionFilterOpen = patch.revisionFilterOpen;
  }
  if (Object.prototype.hasOwnProperty.call(patch, "revisionFilterParams")) {
    base.revisionFilterParams = cloneRevisionFilterSnapshot(patch.revisionFilterParams) ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(patch, "revisions")) {
    base.revisions = patch.revisions?.map(cloneRevision) ?? [];
  }
  if (Object.prototype.hasOwnProperty.call(patch, "comments")) {
    base.comments = patch.comments?.map(cloneComment) ?? [];
  }
  if (Object.prototype.hasOwnProperty.call(patch, "rendered")) {
    base.rendered = patch.rendered?.map(cloneRender) ?? [];
  }
  if (Object.prototype.hasOwnProperty.call(patch, "commentDraft")) {
    base.commentDraft = cloneCommentDraft(patch.commentDraft) ?? null;
  }

  return base;
}
