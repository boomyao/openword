import type {
  AnnotationPatch,
  AnnotationSemanticDeltaKind,
  AnnotationState,
} from "../types";
import { ANNOTATION_SEMANTIC_FIELDS } from "./fields";
import { applyAnnotationPatch, pickAnnotationPatchFields } from "./state";

function hasOwn<T extends object>(value: T, key: keyof T): boolean {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function startsWithAny(value: string | undefined, prefixes: string[]): boolean {
  return prefixes.some((prefix) => value?.startsWith(prefix));
}

function applyFamilyPatch(
  kind: AnnotationSemanticDeltaKind,
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
): AnnotationState | null {
  const familyPatch = pickAnnotationPatchFields(patch, ANNOTATION_SEMANTIC_FIELDS[kind]);
  return applyAnnotationPatch(current, familyPatch, fallback);
}

function applyRevisionFilterPanelPatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
): AnnotationState | null {
  return applyAnnotationPatch(current, patch, fallback);
}

function applyRevisionFilterParamsPatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
): AnnotationState | null {
  return applyAnnotationPatch(current, patch, fallback);
}

function applyRevisionFilterRenderPatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
): AnnotationState | null {
  return applyAnnotationPatch(current, patch, fallback);
}

export function applyRevisionFilterPatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
  operation?: string,
): AnnotationState | null {
  const familyPatch = pickAnnotationPatchFields(
    patch,
    ANNOTATION_SEMANTIC_FIELDS["revision-filter-change"],
  );
  if (!familyPatch) {
    return applyAnnotationPatch(current, familyPatch, fallback);
  }
  if (
    startsWithAny(operation, [
      "revision-filter-panel-open",
      "revision-filter-panel-close",
    ]) ||
    hasOwn(familyPatch, "revisionFilterOpen")
  ) {
    return applyRevisionFilterPanelPatch(current, familyPatch, fallback);
  }
  if (hasOwn(familyPatch, "revisionFilterParams")) {
    return applyRevisionFilterParamsPatch(current, familyPatch, fallback);
  }
  return applyRevisionFilterRenderPatch(current, familyPatch, fallback);
}

function applyTrackChangesPatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
): AnnotationState | null {
  return applyAnnotationPatch(current, patch, fallback);
}

function applyCommentVisibilityPatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
): AnnotationState | null {
  return applyAnnotationPatch(current, patch, fallback);
}

function applyRevisionVisibilityPatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
): AnnotationState | null {
  return applyAnnotationPatch(current, patch, fallback);
}

function applyReviewRenderPatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
): AnnotationState | null {
  return applyAnnotationPatch(current, patch, fallback);
}

export function applyReviewVisibilityPatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
  operation?: string,
): AnnotationState | null {
  const familyPatch = pickAnnotationPatchFields(
    patch,
    ANNOTATION_SEMANTIC_FIELDS["review-visibility-change"],
  );
  if (!familyPatch) {
    return applyAnnotationPatch(current, familyPatch, fallback);
  }
  if (startsWithAny(operation, ["track-changes-"]) || hasOwn(familyPatch, "trackChanges")) {
    return applyTrackChangesPatch(current, familyPatch, fallback);
  }
  if (
    startsWithAny(operation, [
      "comment-visibility-",
      "comment-disable-",
      "comment-enable-",
    ]) ||
    hasOwn(familyPatch, "commentsVisible")
  ) {
    return applyCommentVisibilityPatch(current, familyPatch, fallback);
  }
  if (
    startsWithAny(operation, [
      "revision-visibility-",
      "revision-bubbles-",
      "show-revisions-and-comments-",
      "comment-panel-",
    ]) ||
    hasOwn(familyPatch, "revisionVisible")
  ) {
    return applyRevisionVisibilityPatch(current, familyPatch, fallback);
  }
  return applyReviewRenderPatch(current, familyPatch, fallback);
}

function applyCommentDraftPatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
): AnnotationState | null {
  return applyAnnotationPatch(current, patch, fallback);
}

function applyCommentRenderPatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
): AnnotationState | null {
  return applyAnnotationPatch(current, patch, fallback);
}

export function applyCommentStatePatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
  operation?: string,
): AnnotationState | null {
  const familyPatch = pickAnnotationPatchFields(
    patch,
    ANNOTATION_SEMANTIC_FIELDS["comment-state-change"],
  );
  if (!familyPatch) {
    return applyAnnotationPatch(current, familyPatch, fallback);
  }
  if (
    startsWithAny(operation, [
      "comment-draft-",
      "comment-reply-editor-",
      "comment-edit-editor-",
      "comment-modal-",
      "comment-activate-",
      "comment-deactivate-",
    ]) ||
    hasOwn(familyPatch, "commentDraft") ||
    hasOwn(familyPatch, "comments")
  ) {
    return applyCommentDraftPatch(current, familyPatch, fallback);
  }
  return applyCommentRenderPatch(current, familyPatch, fallback);
}

function applyRevisionCollectionPatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
): AnnotationState | null {
  return applyAnnotationPatch(current, patch, fallback);
}

function applyRevisionRenderPatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
): AnnotationState | null {
  return applyAnnotationPatch(current, patch, fallback);
}

export function applyRevisionStatePatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
  operation?: string,
): AnnotationState | null {
  const familyPatch = pickAnnotationPatchFields(
    patch,
    ANNOTATION_SEMANTIC_FIELDS["revision-state-change"],
  );
  if (!familyPatch) {
    return applyAnnotationPatch(current, familyPatch, fallback);
  }
  if (
    startsWithAny(operation, [
      "revision-accept-",
      "revision-reject-",
    ]) ||
    hasOwn(familyPatch, "revisions")
  ) {
    return applyRevisionCollectionPatch(current, familyPatch, fallback);
  }
  return applyRevisionRenderPatch(current, familyPatch, fallback);
}

export function applyAnnotationRenderPatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
): AnnotationState | null {
  return applyFamilyPatch("annotation-render-change", current, patch, fallback);
}

export function applySemanticAnnotationPatch(
  kind: AnnotationSemanticDeltaKind,
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
  operation?: string,
): AnnotationState | null {
  switch (kind) {
    case "revision-filter-change":
      return applyRevisionFilterPatch(current, patch, fallback, operation);
    case "review-visibility-change":
      return applyReviewVisibilityPatch(current, patch, fallback, operation);
    case "comment-state-change":
      return applyCommentStatePatch(current, patch, fallback, operation);
    case "revision-state-change":
      return applyRevisionStatePatch(current, patch, fallback, operation);
    case "annotation-render-change":
      return applyAnnotationRenderPatch(current, patch, fallback);
    case "annotation-change":
    default:
      return applyAnnotationPatch(current, patch, fallback);
  }
}
