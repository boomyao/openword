export function getCorpusSampleId(fileName: string): string {
  const baseName = fileName.replace(/^.*[\\/]/, "").replace(/\.docx$/i, "");
  const parts = baseName.split("-");
  const numericPartIndex = parts.findIndex((part, index) => index > 0 && /^\d+$/.test(part));
  if (numericPartIndex >= 0) {
    return parts.slice(0, numericPartIndex + 1).join("-");
  }
  return baseName;
}
