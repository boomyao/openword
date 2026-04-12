import { expect, test } from "bun:test";

import { createXmldomXmlParser } from "../../xml/xmldom-parser";
import { readNumberingPart } from "./numbering-reader";

test("readNumberingPart preserves lvl indents, tabs, and rFonts attributes", async () => {
  const xmlParser = await createXmldomXmlParser();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:abstractNum w:abstractNumId="1">
        <w:lvl w:ilvl="0">
          <w:start w:val="1"/>
          <w:numFmt w:val="decimal"/>
          <w:lvlText w:val="%1."/>
          <w:suff w:val="tab"/>
          <w:lvlJc w:val="right"/>
          <w:pPr>
            <w:ind w:left="720" w:hanging="360"/>
            <w:tabs>
              <w:tab w:val="num" w:pos="720"/>
            </w:tabs>
          </w:pPr>
          <w:rPr>
            <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="SimSun"/>
          </w:rPr>
        </w:lvl>
      </w:abstractNum>
      <w:num w:numId="42">
        <w:abstractNumId w:val="1"/>
      </w:num>
    </w:numbering>`;

  const [definition] = readNumberingPart(xml, { xmlParser });
  const level = definition?.levels[0];

  expect(level?.justification).toBe("right");
  expect(level?.paragraphProperties).toMatchObject({
    "ind.left": "720",
    "ind.hanging": "360",
  });
  expect(level?.tabs).toEqual([
    { position: 720, alignment: "num", leader: undefined },
  ]);
  expect(level?.runProperties).toMatchObject({
    "rFonts.ascii": "Calibri",
    "rFonts.hAnsi": "Calibri",
    "rFonts.eastAsia": "SimSun",
  });
});

test("readNumberingPart preserves legal numbering and custom restart metadata", async () => {
  const xmlParser = await createXmldomXmlParser();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:abstractNum w:abstractNumId="3">
        <w:lvl w:ilvl="2">
          <w:start w:val="1"/>
          <w:numFmt w:val="decimalZero"/>
          <w:lvlText w:val="Section %1.%2.%3"/>
          <w:lvlRestart w:val="1"/>
          <w:isLgl/>
        </w:lvl>
        <w:lvl w:ilvl="3">
          <w:start w:val="1"/>
          <w:numFmt w:val="decimal"/>
          <w:lvlText w:val="%4."/>
          <w:lvlRestart w:val="0"/>
        </w:lvl>
      </w:abstractNum>
      <w:num w:numId="9">
        <w:abstractNumId w:val="3"/>
      </w:num>
    </w:numbering>`;

  const [definition] = readNumberingPart(xml, { xmlParser });

  expect(definition?.levels[0]).toMatchObject({
    level: 2,
    format: "decimalZero",
    isLegalNumberingStyle: true,
    noRestart: true,
    restartAfterLevel: 1,
  });
  expect(definition?.levels[1]).toMatchObject({
    level: 3,
    noRestart: true,
  });
  expect(definition?.levels[1]?.restartAfterLevel).toBeUndefined();
});

test("readNumberingPart normalizes strict indent and tab measurements to twips", async () => {
  const xmlParser = await createXmldomXmlParser();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:numbering xmlns:w="http://purl.oclc.org/ooxml/wordprocessingml/main">
      <w:abstractNum w:abstractNumId="1">
        <w:lvl w:ilvl="0">
          <w:start w:val="1"/>
          <w:numFmt w:val="bullet"/>
          <w:lvlText w:val="•"/>
          <w:pPr>
            <w:ind w:start="170.10pt" w:hanging="56.70pt"/>
            <w:tabs>
              <w:tab w:val="left" w:pos="36pt"/>
            </w:tabs>
          </w:pPr>
        </w:lvl>
      </w:abstractNum>
      <w:num w:numId="42">
        <w:abstractNumId w:val="1"/>
      </w:num>
    </w:numbering>`;

  const [definition] = readNumberingPart(xml, { xmlParser });
  const level = definition?.levels[0];

  expect(level?.paragraphProperties).toMatchObject({
    "ind.start": "3402",
    "ind.hanging": "1134",
  });
  expect(level?.tabs).toEqual([
    { position: 720, alignment: "left", leader: undefined },
  ]);
});
