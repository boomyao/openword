import { expect, test } from "bun:test";

import { createXmldomXmlParser } from "../../xml/xmldom-parser";
import { readDocDefaultsPart, readStylesPart } from "./styles-reader";

test("readStylesPart preserves tblStylePr boolean flags, nested attributes, and nil borders", async () => {
  const xmlParser = await createXmldomXmlParser();
  const styles = readStylesPart(`
    <w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:style w:type="table" w:styleId="AccentTable">
        <w:name w:val="Accent Table"/>
        <w:rPr>
          <w:color w:val="365F91"/>
        </w:rPr>
        <w:tblStylePr w:type="firstRow">
          <w:pPr>
            <w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>
          </w:pPr>
          <w:rPr>
            <w:b/>
            <w:bCs/>
            <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="宋体"/>
          </w:rPr>
          <w:tcPr>
            <w:tcBorders>
              <w:top w:val="single" w:sz="8" w:color="4F81BD"/>
              <w:left w:val="nil"/>
              <w:insideV w:val="nil"/>
            </w:tcBorders>
          </w:tcPr>
        </w:tblStylePr>
      </w:style>
    </w:styles>
  `, { xmlParser });

  const tableStyle = styles.find((style) => style.id === "AccentTable");
  const firstRow = tableStyle?.tblStyleProperties?.find((entry) => entry.type === "firstRow");

  expect(tableStyle?.runProperties?.color).toBe("365F91");
  expect(firstRow?.paragraphProperties).toEqual({
    "spacing.before": "0",
    "spacing.after": "0",
    "spacing.line": "240",
    "spacing.lineRule": "auto",
  });
  expect(firstRow?.runProperties).toEqual({
    b: "1",
    bCs: "1",
    "rFonts.ascii": "Calibri",
    "rFonts.hAnsi": "Calibri",
    "rFonts.eastAsia": "宋体",
  });
  expect(firstRow?.cellBorderTop?.type).toBe("single");
  expect(firstRow?.cellBorderLeft?.type).toBe("nil");
  expect(firstRow?.cellBorderInsideV?.type).toBe("nil");
});

test("readStylesPart encodes paragraph style pBdr and spacing nodes structurally", async () => {
  const xmlParser = await createXmldomXmlParser();
  const styles = readStylesPart(`
    <w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:style w:type="paragraph" w:styleId="Header">
        <w:name w:val="Header"/>
        <w:pPr>
          <w:spacing w:line="240" w:lineRule="auto"/>
          <w:pBdr>
            <w:top w:val="none" w:sz="0" w:space="1"/>
            <w:bottom w:val="none" w:sz="0" w:space="1"/>
          </w:pBdr>
        </w:pPr>
      </w:style>
    </w:styles>
  `, { xmlParser });

  const headerStyle = styles.find((style) => style.id === "Header");

  expect(headerStyle?.paragraphProperties).toEqual({
    "spacing.line": "240",
    "spacing.lineRule": "auto",
    pBdr: JSON.stringify({
      top: { val: "none", sz: "0", space: "1" },
      bottom: { val: "none", sz: "0", space: "1" },
    }),
  });
});

test("readStylesPart preserves paragraph style rPr attribute nodes and empty booleans", async () => {
  const xmlParser = await createXmldomXmlParser();
  const styles = readStylesPart(`
    <w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:style w:type="paragraph" w:styleId="Heading2">
        <w:name w:val="heading 2"/>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="黑体"/>
          <w:b/>
          <w:kern w:val="44"/>
          <w:sz w:val="32"/>
        </w:rPr>
      </w:style>
    </w:styles>
  `, { xmlParser });

  const style = styles.find((entry) => entry.id === "Heading2");

  expect(style?.runProperties).toEqual({
    "rFonts.ascii": "Arial",
    "rFonts.hAnsi": "Arial",
    "rFonts.eastAsia": "黑体",
    b: "1",
    kern: "44",
    sz: "32",
  });
});

test("readDocDefaultsPart preserves rPr attribute nodes", async () => {
  const xmlParser = await createXmldomXmlParser();
  const defaults = readDocDefaultsPart(`
    <w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:docDefaults>
        <w:rPrDefault>
          <w:rPr>
            <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="宋体"/>
            <w:sz w:val="21"/>
          </w:rPr>
        </w:rPrDefault>
      </w:docDefaults>
    </w:styles>
  `, { xmlParser });

  expect(defaults?.runProperties).toEqual({
    "rFonts.ascii": "Calibri",
    "rFonts.hAnsi": "Calibri",
    "rFonts.eastAsia": "宋体",
    sz: "21",
  });
});

test("readStylesPart normalizes strict paragraph and table measurements to twips", async () => {
  const xmlParser = await createXmldomXmlParser();
  const styles = readStylesPart(`
    <w:styles xmlns:w="http://purl.oclc.org/ooxml/wordprocessingml/main">
      <w:style w:type="paragraph" w:styleId="ListParagraph">
        <w:name w:val="List Paragraph"/>
        <w:pPr>
          <w:spacing w:after="8pt" w:line="12.95pt" w:lineRule="auto"/>
          <w:ind w:start="36pt"/>
          <w:tabs>
            <w:tab w:val="left" w:pos="36pt"/>
          </w:tabs>
        </w:pPr>
      </w:style>
      <w:style w:type="table" w:styleId="TableNormal">
        <w:name w:val="Normal Table"/>
        <w:tblPr>
          <w:tblCellMar>
            <w:start w:w="5.40pt" w:type="dxa"/>
            <w:end w:w="5.40pt" w:type="dxa"/>
          </w:tblCellMar>
        </w:tblPr>
      </w:style>
    </w:styles>
  `, { xmlParser });

  const paragraphStyle = styles.find((style) => style.id === "ListParagraph");
  const tableStyle = styles.find((style) => style.id === "TableNormal");

  expect(paragraphStyle?.paragraphProperties).toEqual({
    "spacing.after": "160",
    "spacing.line": "259",
    "spacing.lineRule": "auto",
    "ind.start": "720",
    tabs: JSON.stringify([{ pos: "720", val: "left" }]),
  });
  expect(tableStyle?.tableDefaults).toEqual({
    cellMarginLeft: 108,
    cellMarginRight: 108,
  });
});
