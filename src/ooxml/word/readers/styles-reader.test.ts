import { expect, test } from "bun:test";

import { createXmldomXmlParser } from "../../xml/xmldom-parser";
import { readStylesPart } from "./styles-reader";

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
