import { expect, test } from "bun:test";

import { createXmldomXmlParser } from "../../xml/xmldom-parser";
import { readThemePart } from "./theme-reader";

test("readThemePart falls back to Hans script fonts for East Asia theme slots", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="WPS">
      <a:themeElements>
        <a:fontScheme name="WPS">
          <a:majorFont>
            <a:latin typeface="Calibri Light"/>
            <a:ea typeface=""/>
            <a:cs typeface=""/>
            <a:font script="Hans" typeface="宋体"/>
            <a:font script="Hant" typeface="新細明體"/>
          </a:majorFont>
          <a:minorFont>
            <a:latin typeface="Calibri"/>
            <a:ea typeface=""/>
            <a:cs typeface=""/>
            <a:font script="Hans" typeface="宋体"/>
          </a:minorFont>
        </a:fontScheme>
      </a:themeElements>
    </a:theme>`;

  const xmlParser = await createXmldomXmlParser();
  const theme = readThemePart(xml, { xmlParser });

  expect(theme.majorLatinFont).toBe("Calibri Light");
  expect(theme.majorEaFont).toBe("宋体");
  expect(theme.minorLatinFont).toBe("Calibri");
  expect(theme.minorEaFont).toBe("宋体");
});
