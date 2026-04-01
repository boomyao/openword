import type { AnnotationPatch, AnnotationState, RevisionSnapshot } from "../types";

function hasDeleteRevisionInList(revisions: RevisionSnapshot[] | undefined): boolean {
  return (revisions ?? []).some((revision) => {
    return revision.revisionType === 1 || revision.revisionType === "delete";
  });
}

export function hasTrackedDeleteRevision(
  current?: AnnotationState | null,
  patch?: AnnotationPatch,
  fallback?: AnnotationState | null,
): boolean {
  if (hasDeleteRevisionInList(patch?.revisions)) {
    return true;
  }
  if (hasDeleteRevisionInList(current?.revisions)) {
    return true;
  }
  return hasDeleteRevisionInList(fallback?.revisions);
}
