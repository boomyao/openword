import { expect, test } from "bun:test";

import { parseViewerSearchParams } from "./viewer-options";

test("parseViewerSearchParams keeps WPS web fonts by default", () => {
  expect(parseViewerSearchParams("?doc=/document.docx")).toEqual({
    docUrl: "/document.docx",
    preferEmbeddedFonts: false,
  });
});

test("parseViewerSearchParams enables embedded font mode via explicit flags", () => {
  expect(parseViewerSearchParams("?doc=/document.docx&embeddedFonts=1")).toEqual({
    docUrl: "/document.docx",
    preferEmbeddedFonts: true,
  });

  expect(parseViewerSearchParams("?fontSource=embedded")).toEqual({
    docUrl: undefined,
    preferEmbeddedFonts: true,
  });
});
