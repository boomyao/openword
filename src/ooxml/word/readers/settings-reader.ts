import type { SettingsDefinitionIR } from "../../ir/document";
import { childElements, findChild } from "../../xml/node-cursor";
import { parseXmlDocument, type XmlParser } from "../../xml/xml-reader";
import { readIntegerAttribute, readOnOffAttribute, readStringAttribute } from "../../xml/values";

export interface SettingsReaderOptions {
  xmlParser?: XmlParser;
}

export function readSettingsPart(
  xml: string,
  options: SettingsReaderOptions = {},
): SettingsDefinitionIR {
  const root = parseXmlDocument(xml, options.xmlParser);
  const raw: SettingsDefinitionIR["raw"] = {};
  for (const child of childElements(root)) {
    raw[child.localName] =
      readStringAttribute(child, "val") ??
      readStringAttribute(child, "percent") ??
      readOnOffAttribute(child, "val", true);
  }

  // Extract compatibility flags from <w:compat>
  const compat = findChild(root, "compat");
  if (compat) {
    for (const cs of childElements(compat)) {
      if (cs.localName === "compatSetting") {
        if (readStringAttribute(cs, "name") === "compatibilityMode") {
          const val = readStringAttribute(cs, "val");
          if (val) raw["compatibilityMode"] = parseInt(val, 10);
        }
      } else {
        // Boolean compat flags are presence-based (e.g. <w:splitPgBreakAndParaMark/>)
        raw[cs.localName] = readOnOffAttribute(cs, "val", true);
      }
    }
  }

  // Extract theme font language: <w:themeFontLang w:val="en-US" w:eastAsia="zh-CN" w:bidi="ar-SA"/>
  const themeFontLangEl = findChild(root, "themeFontLang");
  const themeFontLang = themeFontLangEl ? {
    ascii: readStringAttribute(themeFontLangEl, "val"),
    eastAsia: readStringAttribute(themeFontLangEl, "eastAsia"),
    bidi: readStringAttribute(themeFontLangEl, "bidi"),
  } : undefined;

  return {
    zoomPercent: readIntegerAttribute(findChild(root, "zoom"), "percent"),
    defaultTabStopTwip: readIntegerAttribute(findChild(root, "defaultTabStop"), "val"),
    evenAndOddHeaders: !!findChild(root, "evenAndOddHeaders"),
    mirrorMargins: !!findChild(root, "mirrorMargins"),
    trackRevisions: !!findChild(root, "trackRevisions"),
    gutterAtTop: !!findChild(root, "gutterAtTop") || undefined,
    themeFontLang,
    raw,
  };
}
