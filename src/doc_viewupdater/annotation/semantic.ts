import type { AnnotationPatch, AnnotationSemanticDeltaKind } from "../types";
import { pickAnnotationPatchFields } from "./state";
import { ANNOTATION_SEMANTIC_FIELDS } from "./fields";

function hasOwn<T extends object>(value: T, key: keyof T): boolean {
  return Object.prototype.hasOwnProperty.call(value, key);
}

export function classifyAnnotationSemanticKind(
  stepType: string,
  operation: string,
  annotationPatch: AnnotationPatch,
): AnnotationSemanticDeltaKind {
  if (
    stepType.startsWith("revision-filter-") ||
    operation.startsWith("revision-filter-") ||
    hasOwn(annotationPatch, "revisionFilterOpen") ||
    hasOwn(annotationPatch, "revisionFilterParams")
  ) {
    return "revision-filter-change";
  }

  if (
    stepType.startsWith("track-changes-") ||
    stepType.startsWith("revision-visibility-") ||
    stepType.startsWith("comment-visibility-") ||
    stepType.startsWith("revision-bubbles-") ||
    stepType.startsWith("comment-disable-") ||
    stepType.startsWith("comment-enable-") ||
    stepType.startsWith("comment-panel-") ||
    stepType.startsWith("show-revisions-and-comments-") ||
    hasOwn(annotationPatch, "trackChanges") ||
    hasOwn(annotationPatch, "revisionVisible") ||
    hasOwn(annotationPatch, "commentsVisible")
  ) {
    return "review-visibility-change";
  }

  if (
    stepType.startsWith("comment-") ||
    operation.includes("comment") ||
    hasOwn(annotationPatch, "comments") ||
    hasOwn(annotationPatch, "commentDraft")
  ) {
    return "comment-state-change";
  }

  if (
    stepType.startsWith("revision-") ||
    operation.includes("revision") ||
    hasOwn(annotationPatch, "revisions")
  ) {
    return "revision-state-change";
  }

  if (hasOwn(annotationPatch, "rendered")) {
    return "annotation-render-change";
  }

  return "annotation-change";
}

export function projectAnnotationPatch(
  kind: AnnotationSemanticDeltaKind,
  annotationPatch?: AnnotationPatch,
): AnnotationPatch | undefined {
  return pickAnnotationPatchFields(annotationPatch, ANNOTATION_SEMANTIC_FIELDS[kind]);
}

export function isSemanticAnnotationKind(kind: string): kind is AnnotationSemanticDeltaKind {
  return kind in ANNOTATION_SEMANTIC_FIELDS;
}
