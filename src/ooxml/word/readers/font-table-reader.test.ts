import { expect, test } from "bun:test";

import { createXmldomXmlParser } from "../../xml/xmldom-parser";
import { readFontTablePart } from "./font-table-reader";

test("readFontTablePart resolves embedded font relationships", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:fonts xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
      xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
      <w:font w:name="仿宋_GB2312">
        <w:family w:val="auto" />
        <w:charset w:val="86" />
        <w:embedRegular r:id="rId4" w:fontKey="{51F02B4C-0558-441C-AB6A-EFF79DB1D50A}" />
      </w:font>
    </w:fonts>`;

  const xmlParser = await createXmldomXmlParser();
  const fonts = readFontTablePart(xml, {
    xmlParser,
    relationshipsById: new Map([["rId4", "word/fonts/font4.odttf"]]),
  });

  expect(fonts).toHaveLength(1);
  expect(fonts[0]).toEqual({
    name: "仿宋_GB2312",
    family: "auto",
    pitch: undefined,
    charset: "86",
    embedRegular: {
      relationshipId: "rId4",
      partName: "word/fonts/font4.odttf",
      fontKey: "{51F02B4C-0558-441C-AB6A-EFF79DB1D50A}",
    },
    embedBold: undefined,
    embedItalic: undefined,
    embedBoldItalic: undefined,
  });
});
