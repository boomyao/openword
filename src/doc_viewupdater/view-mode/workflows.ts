import type { AnnotationState } from "../types";
import { hasTrackedDeleteRevision } from "../annotation/revisions";

export type ViewModeWorkflowRoute =
  | "revisions-mode-hide"
  | "revisions-mode-show"
  | "revisions-mode-hide-with-delete"
  | "revisions-mode-show-with-delete"
  | "revisions-frame-hide"
  | "revisions-frame-show"
  | "revisions-frame-hide-with-delete"
  | "revisions-frame-show-with-delete"
  | "view-mode-generic";

function includesAny(value: string | undefined, needles: string[]): boolean {
  return needles.some((needle) => value?.includes(needle));
}

function startsWithAny(value: string | undefined, prefixes: string[]): boolean {
  return prefixes.some((prefix) => value?.startsWith(prefix));
}

export function classifyViewModeWorkflow(
  operation?: string,
  current?: AnnotationState | null,
  fallback?: AnnotationState | null,
): ViewModeWorkflowRoute {
  const hasDeleteRevision = hasTrackedDeleteRevision(current, undefined, fallback);

  if (
    includesAny(operation, ["setRevisionsMode(1)"]) ||
    startsWithAny(operation, ["revisions-mode-hide"])
  ) {
    return hasDeleteRevision ? "revisions-mode-hide-with-delete" : "revisions-mode-hide";
  }

  if (
    includesAny(operation, ["setRevisionsMode(0)"]) ||
    startsWithAny(operation, ["revisions-mode-show"])
  ) {
    return hasDeleteRevision ? "revisions-mode-show-with-delete" : "revisions-mode-show";
  }

  if (
    includesAny(operation, ["setShowRevisionsFrame(false)"]) ||
    startsWithAny(operation, ["revisions-frame-hide"])
  ) {
    return hasDeleteRevision ? "revisions-frame-hide-with-delete" : "revisions-frame-hide";
  }

  if (
    includesAny(operation, ["setShowRevisionsFrame(true)"]) ||
    startsWithAny(operation, ["revisions-frame-show"])
  ) {
    return hasDeleteRevision ? "revisions-frame-show-with-delete" : "revisions-frame-show";
  }

  return "view-mode-generic";
}
