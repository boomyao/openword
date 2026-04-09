import { expect, test } from "bun:test";

import { parseViewerSearchParams } from "./viewer-options";

test("parseViewerSearchParams keeps WPS web fonts by default", () => {
  expect(parseViewerSearchParams("?doc=/document.docx")).toEqual({
    docUrl: "/document.docx",
  });
});

test("parseViewerSearchParams ignores obsolete font-source flags", () => {
  expect(parseViewerSearchParams("?doc=/document.docx&embeddedFonts=1")).toEqual({
    docUrl: "/document.docx",
  });

  expect(parseViewerSearchParams("?fontSource=embedded")).toEqual({
    docUrl: undefined,
  });
});
