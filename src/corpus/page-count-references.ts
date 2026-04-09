export const WPS_REFERENCE_PAGE_COUNTS: Record<string, Record<string, number>> = {
  phase1: {
    "corpus-bid-001": 2,
    "corpus-bid-002": 85,
    "corpus-consulate-001": 2,
    "corpus-consulate-002": 1,
    "corpus-court-001": 4,
    "corpus-edu-001": 3,
    "corpus-edu-002": 1,
    "corpus-edu-003": 1,
    "corpus-edu-004": 1,
    "corpus-edu-005": 2,
    "corpus-edu-006": 3,
    "corpus-gov-001": 23,
    "corpus-gov-002": 1,
    "corpus-gov-003": 2,
    "corpus-gov-004": 2,
    "corpus-gov-005": 2,
  },
};

export function getCorpusSampleId(fileName: string): string {
  const baseName = fileName.replace(/^.*[\\/]/, "").replace(/\.docx$/i, "");
  const parts = baseName.split("-");
  if (parts.length >= 3) {
    return parts.slice(0, 3).join("-");
  }
  return baseName;
}

export function getCorpusPageCountReference(corpusDir: string): Record<string, number> | undefined {
  const normalized = corpusDir.replace(/\\/g, "/").replace(/\/+$/, "");
  const phaseKey = normalized.split("/").pop() ?? normalized;
  return WPS_REFERENCE_PAGE_COUNTS[phaseKey];
}
