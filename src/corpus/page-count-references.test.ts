import { expect, test } from "bun:test";

import {
  getCorpusPageCountReference,
  getCorpusSampleId,
  WPS_REFERENCE_PAGE_COUNTS,
} from "./page-count-references";

test("getCorpusSampleId keeps the stable corpus prefix for docx samples", () => {
  expect(getCorpusSampleId("corpus-gov-001-admin-inspection-format.docx")).toBe("corpus-gov-001");
  expect(getCorpusSampleId("/tmp/corpus-openxmlsdk-041-picture-srcrect-crop.docx")).toBe("corpus-openxmlsdk-041");
});

test("getCorpusPageCountReference resolves the checked-in WPS phase1 page counts", () => {
  const phase1 = getCorpusPageCountReference("corpus/phase1");

  expect(phase1).toBe(WPS_REFERENCE_PAGE_COUNTS.phase1);
  expect(phase1).toHaveProperty("corpus-bid-002", 85);
  expect(phase1).toHaveProperty("corpus-gov-001", 23);
  expect(Object.keys(phase1 ?? {})).toHaveLength(16);
});
