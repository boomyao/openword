import type { AnnotationPatch, AnnotationSemanticDeltaKind } from "../types";

export type AnnotationPatchField = keyof AnnotationPatch;

export const ANNOTATION_SEMANTIC_FIELDS: Record<
  AnnotationSemanticDeltaKind,
  AnnotationPatchField[]
> = {
  "annotation-change": [
    "trackChanges",
    "revisionVisible",
    "commentsVisible",
    "revisionFilterOpen",
    "revisionFilterParams",
    "revisions",
    "comments",
    "rendered",
    "commentDraft",
  ],
  "revision-filter-change": [
    "revisionFilterOpen",
    "revisionFilterParams",
    "rendered",
  ],
  "review-visibility-change": [
    "trackChanges",
    "revisionVisible",
    "commentsVisible",
    "rendered",
  ],
  "comment-state-change": [
    "comments",
    "commentDraft",
    "rendered",
  ],
  "revision-state-change": [
    "revisions",
    "rendered",
  ],
  "annotation-render-change": [
    "rendered",
  ],
};
