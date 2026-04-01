import type {
  AnnotationPatch,
  AnnotationState,
} from "../types";
import { ANNOTATION_SEMANTIC_FIELDS } from "./fields";
import { applyAnnotationPatch, pickAnnotationPatchFields } from "./state";
import { classifyAnnotationWorkflow } from "./workflows";

function applyFamilyPatch(
  kind: keyof typeof ANNOTATION_SEMANTIC_FIELDS,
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

function applyRevisionFilterPanelPatchWithDelete(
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

function applyRevisionFilterParamsPatchWithDelete(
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
  switch (classifyAnnotationWorkflow("revision-filter-change", operation, familyPatch, current, fallback)) {
    case "revision-filter-panel":
      return applyRevisionFilterPanelPatch(current, familyPatch, fallback);
    case "revision-filter-panel-with-delete":
      return applyRevisionFilterPanelPatchWithDelete(current, familyPatch, fallback);
    case "revision-filter-params":
      return applyRevisionFilterParamsPatch(current, familyPatch, fallback);
    case "revision-filter-params-with-delete":
      return applyRevisionFilterParamsPatchWithDelete(current, familyPatch, fallback);
    case "revision-filter-render":
    default:
      return applyRevisionFilterRenderPatch(current, familyPatch, fallback);
  }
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

function applyRevisionVisibilityPatchWithDelete(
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
  switch (classifyAnnotationWorkflow("review-visibility-change", operation, familyPatch, current, fallback)) {
    case "review-track-changes":
      return applyTrackChangesPatch(current, familyPatch, fallback);
    case "review-comment-visibility":
      return applyCommentVisibilityPatch(current, familyPatch, fallback);
    case "review-revision-visibility":
      return applyRevisionVisibilityPatch(current, familyPatch, fallback);
    case "review-revision-visibility-with-delete":
      return applyRevisionVisibilityPatchWithDelete(current, familyPatch, fallback);
    case "review-render":
    default:
      return applyReviewRenderPatch(current, familyPatch, fallback);
  }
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
  switch (classifyAnnotationWorkflow("comment-state-change", operation, familyPatch, current, fallback)) {
    case "comment-draft":
      return applyCommentDraftPatch(current, familyPatch, fallback);
    case "comment-render":
    default:
      return applyCommentRenderPatch(current, familyPatch, fallback);
  }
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
  switch (classifyAnnotationWorkflow("revision-state-change", operation, familyPatch, current, fallback)) {
    case "revision-collection":
      return applyRevisionCollectionPatch(current, familyPatch, fallback);
    case "revision-render":
    default:
      return applyRevisionRenderPatch(current, familyPatch, fallback);
  }
}

export function applyAnnotationRenderPatch(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
): AnnotationState | null {
  return applyFamilyPatch("annotation-render-change", current, patch, fallback);
}

export function applySemanticAnnotationPatch(
  kind: keyof typeof ANNOTATION_SEMANTIC_FIELDS,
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
