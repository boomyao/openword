import { expect, test } from "bun:test";

import { createXmldomXmlParser } from "../xml/xmldom-parser";
import { parseXmlDocument } from "../xml/xml-reader";
import { readChpxFromRPr } from "./chpx-mapper";

const FONT_LOOKUP = {
  getIndex() {
    return 0;
  },
  findIndex() {
    return 0;
  },
};

test("readChpxFromRPr maps WPS highlight names to the exact reverse-engineered palette", async () => {
  const xmlParser = await createXmldomXmlParser();
  const cases = [
    { name: "darkBlue", hex: "#000080" },
    { name: "darkGreen", hex: "#008000" },
    { name: "darkYellow", hex: "#808000" },
    { name: "darkGray", hex: "#808080" },
    { name: "lightGray", hex: "#c0c0c0" },
  ];

  for (const testCase of cases) {
    const rPr = parseXmlDocument(
      `<w:rPr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
      `<w:highlight w:val="${testCase.name}"/>` +
      `</w:rPr>`,
      xmlParser,
    );
    const chpx = readChpxFromRPr(rPr, FONT_LOOKUP);
    expect(chpx?.highlightColor).toBe(testCase.hex);
  }
});

test("readChpxFromRPr maps compound border names to the WPS enum order", async () => {
  const xmlParser = await createXmldomXmlParser();
  const rPr = parseXmlDocument(
    `<w:rPr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
    `<w:bdr w:val="thinThickSmallGap" w:sz="8" w:color="112233"/>` +
    `</w:rPr>`,
    xmlParser,
  );
  const chpx = readChpxFromRPr(rPr, FONT_LOOKUP);

  expect(chpx?.borderType).toBe(9);
  expect(chpx?.borderSize).toBe(8);
  expect(chpx?.borderColor).toBe("#112233");
});
