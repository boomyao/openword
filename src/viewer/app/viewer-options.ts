export interface ViewerRuntimeOptions {
  docUrl?: string;
}

export function parseViewerSearchParams(search: string): ViewerRuntimeOptions {
  const params = new URLSearchParams(search);
  return {
    docUrl: params.get("doc") ?? undefined,
  };
}
