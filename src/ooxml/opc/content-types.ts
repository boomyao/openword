import { findChildren, getAttribute } from "../xml/node-cursor";
import { parseXmlDocument, type XmlParser } from "../xml/xml-reader";
import { normalizePartName } from "./part-names";

export interface ContentTypeDefault {
  extension: string;
  contentType: string;
}

export interface ContentTypeOverride {
  partName: string;
  contentType: string;
}

export interface ContentTypes {
  defaults: ContentTypeDefault[];
  overrides: ContentTypeOverride[];
}

export interface ContentTypeReaderOptions {
  xmlParser?: XmlParser;
}

export function parseContentTypesXml(
  xml: string,
  options: ContentTypeReaderOptions = {},
): ContentTypes {
  const root = parseXmlDocument(xml, options.xmlParser);
  const defaults = findChildren(root, "Default")
    .map((node) => {
      const extension = getAttribute(node, "Extension");
      const contentType = getAttribute(node, "ContentType");
      if (!extension || !contentType) {
        return null;
      }
      return {
        extension,
        contentType,
      };
    })
    .filter((value): value is ContentTypeDefault => value !== null);

  const overrides = findChildren(root, "Override")
    .map((node) => {
      const partName = getAttribute(node, "PartName");
      const contentType = getAttribute(node, "ContentType");
      if (!partName || !contentType) {
        return null;
      }
      return {
        partName: normalizePartName(partName),
        contentType,
      };
    })
    .filter((value): value is ContentTypeOverride => value !== null);

  return {
    defaults,
    overrides,
  };
}

export function getPartContentType(contentTypes: ContentTypes, partName: string): string | undefined {
  const normalizedPartName = normalizePartName(partName);
  const override = contentTypes.overrides.find((entry) => entry.partName === normalizedPartName);
  if (override) {
    return override.contentType;
  }

  const extensionSeparator = normalizedPartName.lastIndexOf(".");
  if (extensionSeparator < 0) {
    return undefined;
  }

  const extension = normalizedPartName.slice(extensionSeparator + 1);
  return contentTypes.defaults.find((entry) => entry.extension === extension)?.contentType;
}
