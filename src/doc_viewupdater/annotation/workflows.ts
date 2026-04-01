import type {
  AnnotationPatch,
  AnnotationSemanticDeltaKind,
  AnnotationState,
} from "../types";
import { hasTrackedDeleteRevision } from "./revisions";

export type AnnotationWorkflowRoute =
  | "annotation-change"
  | "annotation-render-change"
  | "revision-filter-panel"
  | "revision-filter-panel-with-delete"
  | "revision-filter-params"
  | "revision-filter-params-with-delete"
  | "revision-filter-render"
  | "review-track-changes"
  | "review-comment-visibility"
  | "review-revision-visibility"
  | "review-revision-visibility-with-delete"
  | "review-render"
  | "comment-draft"
  | "comment-render"
  | "revision-collection"
  | "revision-render";

function hasOwn<T extends object>(value: T, key: keyof T): boolean {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function includesAny(value: string | undefined, needles: string[]): boolean {
  return needles.some((needle) => value?.includes(needle));
}

function startsWithAny(value: string | undefined, prefixes: string[]): boolean {
  return prefixes.some((prefix) => value?.startsWith(prefix));
}

export function classifyAnnotationWorkflow(
  kind: AnnotationSemanticDeltaKind,
  operation?: string,
  patch?: AnnotationPatch,
  current?: AnnotationState | null,
  fallback?: AnnotationState | null,
): AnnotationWorkflowRoute {
  const hasDeleteRevision = hasTrackedDeleteRevision(current, patch, fallback);

  switch (kind) {
    case "revision-filter-change":
      if (
        startsWithAny(operation, [
          "revision-filter-panel-open",
          "revision-filter-panel-close",
        ]) ||
        includesAny(operation, [
          "toggleRevisionFilterPanel",
          ".revision-filter-panel button",
        ]) ||
        hasOwn(patch ?? {}, "revisionFilterOpen")
      ) {
        return hasDeleteRevision ? "revision-filter-panel-with-delete" : "revision-filter-panel";
      }

      if (
        includesAny(operation, [
          "handleRevisionFilterParamsChange",
          "rangePicker.onChange",
        ]) ||
        startsWithAny(operation, ["revision-filter-"]) ||
        hasOwn(patch ?? {}, "revisionFilterParams")
      ) {
        return hasDeleteRevision ? "revision-filter-params-with-delete" : "revision-filter-params";
      }

      return "revision-filter-render";

    case "review-visibility-change":
      if (
        includesAny(operation, [
          "changeTrackRevisions",
        ]) ||
        startsWithAny(operation, ["track-changes-"]) ||
        hasOwn(patch ?? {}, "trackChanges")
      ) {
        return "review-track-changes";
      }

      if (
        includesAny(operation, [
          "showCommentsHandle",
          "setCommentEnabled",
        ]) ||
        startsWithAny(operation, [
          "comment-visibility-",
          "comment-disable-",
          "comment-enable-",
        ]) ||
        hasOwn(patch ?? {}, "commentsVisible")
      ) {
        return "review-comment-visibility";
      }

      if (
        includesAny(operation, [
          "setRevisionMarkVisibilityByUserInfo",
          "showRevisionBubble",
          "setShowRevisionsAndComments",
          "onCommentShowStatusUpdate",
        ]) ||
        startsWithAny(operation, [
          "revision-visibility-",
          "revision-bubbles-",
          "show-revisions-and-comments-",
          "comment-panel-",
        ]) ||
        hasOwn(patch ?? {}, "revisionVisible")
      ) {
        return hasDeleteRevision
          ? "review-revision-visibility-with-delete"
          : "review-revision-visibility";
      }

      return "review-render";

    case "comment-state-change":
      if (
        includesAny(operation, [
          "openCommentsModal",
          "discardTempComment",
          "onReplyItemEvent",
          "onCancelReplyItemEvent",
          "onEditItemEvent",
          "goToComment",
          "inactiveComment",
          "Escape",
        ]) ||
        startsWithAny(operation, [
          "comment-draft-",
          "comment-reply-editor-",
          "comment-edit-editor-",
          "comment-modal-",
          "comment-activate-",
          "comment-deactivate-",
        ]) ||
        hasOwn(patch ?? {}, "commentDraft") ||
        hasOwn(patch ?? {}, "comments")
      ) {
        return "comment-draft";
      }

      return "comment-render";

    case "revision-state-change":
      if (
        includesAny(operation, [
          ".accept()",
          ".reject()",
        ]) ||
        startsWithAny(operation, [
          "revision-accept-",
          "revision-reject-",
        ]) ||
        hasOwn(patch ?? {}, "revisions")
      ) {
        return "revision-collection";
      }

      return "revision-render";

    case "annotation-render-change":
      return "annotation-render-change";

    case "annotation-change":
    default:
      return "annotation-change";
  }
}
