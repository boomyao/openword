export const CONTENT_TYPES_PART_NAME = "[Content_Types].xml";
export const ROOT_RELATIONSHIPS_PART_NAME = "_rels/.rels";
export const WORD_DOCUMENT_PART_NAME = "word/document.xml";

export function normalizePartName(partName: string): string {
  const segments: string[] = [];
  for (const rawSegment of partName.replace(/\\/g, "/").replace(/^\/+/, "").split("/")) {
    if (!rawSegment || rawSegment === ".") {
      continue;
    }
    if (rawSegment === "..") {
      segments.pop();
      continue;
    }
    segments.push(rawSegment);
  }
  return segments.join("/");
}

export function partDirectory(partName: string): string {
  const normalized = normalizePartName(partName);
  const separatorIndex = normalized.lastIndexOf("/");
  return separatorIndex >= 0 ? normalized.slice(0, separatorIndex) : "";
}

export function resolvePartName(sourcePartName: string, target: string): string {
  if (target.startsWith("/")) {
    return normalizePartName(target);
  }
  const baseDirectory = partDirectory(sourcePartName);
  return normalizePartName(baseDirectory ? `${baseDirectory}/${target}` : target);
}

export function relationshipsPartName(partName: string): string {
  const normalized = normalizePartName(partName);
  const directory = partDirectory(normalized);
  const leafName = directory ? normalized.slice(directory.length + 1) : normalized;
  return directory ? `${directory}/_rels/${leafName}.rels` : `_rels/${leafName}.rels`;
}
