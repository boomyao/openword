import { expect, test } from "bun:test";

import { getCorpusSampleId } from "./sample-id";

test("getCorpusSampleId keeps the stable corpus prefix for docx samples", () => {
  expect(getCorpusSampleId("corpus-gov-001-admin-inspection-format.docx")).toBe("corpus-gov-001");
  expect(getCorpusSampleId("/tmp/corpus-openxmlsdk-041-picture-srcrect-crop.docx")).toBe("corpus-openxmlsdk-041");
  expect(getCorpusSampleId("/tmp/corpus-python-docx-014-nested-tables.docx")).toBe("corpus-python-docx-014");
});
