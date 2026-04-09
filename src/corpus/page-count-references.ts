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
  phase2: {
    "corpus-court-002": 1,
    "corpus-edu-007": 1,
    "corpus-edu-008": 1,
    "corpus-edu-009": 1,
    "corpus-gov-006": 9,
    "corpus-gov-007": 18,
    "corpus-gov-008": 52,
    "corpus-gov-009": 3,
    "corpus-gov-010": 7,
    "corpus-gov-011": 3,
  },
  phase3: {
    "corpus-docx4j-006": 1,
    "corpus-docx4j-008": 1,
    "corpus-openxmlsdk-001": 1,
    "corpus-openxmlsdk-002": 1,
    "corpus-openxmlsdk-003": 1,
    "corpus-openxmlsdk-004": 19,
    "corpus-openxmlsdk-005": 2,
    "corpus-openxmlsdk-007": 6,
  },
  phase4: {
    "corpus-docx4j-009": 1,
    "corpus-docx4j-010": 1,
    "corpus-docx4j-011": 3,
    "corpus-docx4j-012": 4,
    "corpus-docx4j-020": 1,
    "corpus-openxmlsdk-015": 10,
    "corpus-openxmlsdk-016": 1,
    "corpus-openxmlsdk-017": 1,
    "corpus-openxmlsdk-018": 1,
    "corpus-openxmlsdk-019": 1,
    "corpus-python-docx-013": 1,
    "corpus-python-docx-014": 1,
  },
  phase5: {
    "corpus-docx4j-024": 4,
    "corpus-openxmlsdk-021": 1,
    "corpus-openxmlsdk-022": 1,
    "corpus-openxmlsdk-023": 1,
    "corpus-openxmlsdk-025": 1,
    "corpus-openxmlsdk-026": 1,
    "corpus-openxmlsdk-027": 1,
    "corpus-openxmlsdk-028": 1,
    "corpus-openxmlsdk-029": 1,
    "corpus-openxmlsdk-030": 4,
    "corpus-openxmlsdk-031": 1,
  },
  phase6: {
    "corpus-docx4j-034": 2,
    "corpus-docx4j-039": 1,
    "corpus-openxmlsdk-032": 1,
    "corpus-openxmlsdk-033": 1,
    "corpus-openxmlsdk-035": 1,
    "corpus-openxmlsdk-036": 26,
    "corpus-openxmlsdk-037": 3,
    "corpus-openxmlsdk-038": 1,
    "corpus-openxmlsdk-040": 3,
    "corpus-openxmlsdk-041": 1,
    "corpus-openxmlsdk-042": 1,
    "corpus-openxmlsdk-043": 1,
  },
  phase7: {
    "corpus-docx4j-058": 1,
    "corpus-openxmlsdk-044": 1,
    "corpus-openxmlsdk-045": 17,
    "corpus-openxmlsdk-046": 1,
    "corpus-openxmlsdk-047": 1,
    "corpus-openxmlsdk-048": 1,
    "corpus-openxmlsdk-049": 1,
    "corpus-openxmlsdk-050": 1,
    "corpus-openxmlsdk-051": 1,
    "corpus-openxmlsdk-052": 1,
    "corpus-openxmlsdk-053": 3,
    "corpus-openxmlsdk-054": 114,
    "corpus-poi-055": 1,
    "corpus-poi-056": 25,
    "corpus-poi-057": 1,
  },
  phase8: {
    "corpus-docx4j-059": 1,
    "corpus-edu-011": 1,
    "corpus-edu-012": 8,
    "corpus-edu-013": 10,
    "corpus-edu-015": 1,
    "corpus-edu-016": 2,
    "corpus-gov-012": 3,
    "corpus-gov-013": 1,
    "corpus-gov-014": 2,
    "corpus-gov-015": 2,
    "corpus-gov-016": 13,
    "corpus-gov-017": 17,
    "corpus-openxmlsdk-060": 1,
    "corpus-openxmlsdk-061": 1,
    "corpus-openxmlsdk-062": 1,
  },
};

export function getCorpusSampleId(fileName: string): string {
  const baseName = fileName.replace(/^.*[\\/]/, "").replace(/\.docx$/i, "");
  const parts = baseName.split("-");
  const numericPartIndex = parts.findIndex((part, index) => index > 0 && /^\d+$/.test(part));
  if (numericPartIndex >= 0) {
    return parts.slice(0, numericPartIndex + 1).join("-");
  }
  return baseName;
}

export function getCorpusPageCountReference(corpusDir: string): Record<string, number> | undefined {
  const normalized = corpusDir.replace(/\\/g, "/").replace(/\/+$/, "");
  const phaseKey = normalized.split("/").pop() ?? normalized;
  return WPS_REFERENCE_PAGE_COUNTS[phaseKey];
}
