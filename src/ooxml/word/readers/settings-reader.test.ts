import { expect, test } from "bun:test";

import { readSettingsPart } from "./settings-reader";
import { createXmldomXmlParser } from "../../xml/xmldom-parser";

test("readSettingsPart captures mirrorMargins from settings.xml", async () => {
  const xmlParser = await createXmldomXmlParser();
  const settings = readSettingsPart(`
    <w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:defaultTabStop w:val="420"/>
      <w:mirrorMargins/>
    </w:settings>
  `, { xmlParser });

  expect(settings.defaultTabStopTwip).toBe(420);
  expect(settings.mirrorMargins).toBe(true);
});
