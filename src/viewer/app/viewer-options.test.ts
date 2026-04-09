import { expect, test } from "bun:test";

import { parseViewerSearchParams } from "./viewer-options";

test("parseViewerSearchParams keeps WPS web fonts by default", () => {
  expect(parseViewerSearchParams("?doc=/corpus/phase1/corpus-gov-001-admin-inspection-format.docx")).toEqual({
    docUrl: "/corpus/phase1/corpus-gov-001-admin-inspection-format.docx",
  });
});

test("parseViewerSearchParams ignores obsolete font-source flags", () => {
  expect(
    parseViewerSearchParams(
      "?doc=/corpus/phase1/corpus-gov-001-admin-inspection-format.docx&embeddedFonts=1",
    ),
  ).toEqual({
    docUrl: "/corpus/phase1/corpus-gov-001-admin-inspection-format.docx",
  });

  expect(parseViewerSearchParams("?fontSource=embedded")).toEqual({
    docUrl: undefined,
  });
});
