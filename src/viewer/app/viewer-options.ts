export interface ViewerRuntimeOptions {
  docUrl?: string;
  preferEmbeddedFonts: boolean;
}

function isTruthyQueryValue(value: string | null): boolean {
  if (!value) return false;
  return ["1", "true", "yes", "on"].includes(value.trim().toLowerCase());
}

export function parseViewerSearchParams(search: string): ViewerRuntimeOptions {
  const params = new URLSearchParams(search);
  const docUrl = params.get("doc") ?? undefined;
  const preferEmbeddedFonts =
    params.get("fontSource")?.trim().toLowerCase() === "embedded"
    || isTruthyQueryValue(params.get("embeddedFonts"));

  return {
    docUrl,
    preferEmbeddedFonts,
  };
}
