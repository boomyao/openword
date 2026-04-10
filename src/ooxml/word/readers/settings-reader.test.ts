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

test("readSettingsPart extracts compat boolean flags", async () => {
  const xmlParser = await createXmldomXmlParser();
  const settings = readSettingsPart(`
    <w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:compat>
        <w:splitPgBreakAndParaMark/>
        <w:useWord97LineBreakRules/>
        <w:doNotExpandShiftReturn/>
        <w:wrapTrailSpaces/>
        <w:doNotSnapToGridInCell/>
        <w:compatSetting w:name="compatibilityMode" w:val="15"/>
      </w:compat>
    </w:settings>
  `, { xmlParser });

  expect(settings.raw["splitPgBreakAndParaMark"]).toBe(true);
  expect(settings.raw["useWord97LineBreakRules"]).toBe(true);
  expect(settings.raw["doNotExpandShiftReturn"]).toBe(true);
  expect(settings.raw["wrapTrailSpaces"]).toBe(true);
  expect(settings.raw["doNotSnapToGridInCell"]).toBe(true);
  expect(settings.raw["compatibilityMode"]).toBe(15);
});
