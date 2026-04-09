import { normalizeXmlSource, type XmlParser } from "./xml-reader";

interface DomNodeLike {
  nodeType?: number;
  nodeName?: string;
  localName?: string;
  textContent?: string | null;
  childNodes?: {
    length: number;
    item(index: number): unknown;
  };
  attributes?: {
    length: number;
    item(index: number): unknown;
  };
}

interface DomAttrLike {
  name?: string;
  localName?: string;
  value?: string | null;
}

function iterateList<T>(listLike: { length: number; item(index: number): T }): T[] {
  const values: T[] = [];
  for (let index = 0; index < listLike.length; index += 1) {
    values.push(listLike.item(index));
  }
  return values;
}

function normalizeLocalName(name: string): string {
  const separatorIndex = name.indexOf(":");
  return separatorIndex >= 0 ? name.slice(separatorIndex + 1) : name;
}

function convertDomNode(node: unknown): ReturnType<XmlParser> {
  const domNode = node as DomNodeLike | undefined;
  const rawName = domNode?.localName ?? domNode?.nodeName ?? "unknown";
  const name = String(rawName);
  const attributes: Record<string, string> = {};
  const children: ReturnType<XmlParser>["children"] = [];

  if (domNode?.attributes) {
    for (const attributeNode of iterateList(domNode.attributes)) {
      const attribute = attributeNode as DomAttrLike | undefined;
      const attributeName = attribute?.localName ?? attribute?.name;
      if (!attributeName) {
        continue;
      }
      attributes[String(attributeName)] = attribute?.value ?? "";
    }
  }

  if (domNode?.childNodes) {
    for (const childNode of iterateList(domNode.childNodes)) {
      const child = childNode as DomNodeLike | undefined;
      if (child?.nodeType === 1) {
        children.push(convertDomNode(childNode));
      }
    }
  }

  return {
    name,
    localName: normalizeLocalName(name),
    attributes,
    children,
    text: typeof domNode?.textContent === "string" ? domNode.textContent : "",
  };
}

export async function createXmldomXmlParser(
  moduleSpecifier = "@xmldom/xmldom",
): Promise<XmlParser> {
  const { DOMParser } = (await import(moduleSpecifier)) as {
    DOMParser: new () => {
      parseFromString(
        xml: string,
        mimeType: string,
      ): {
        documentElement?: unknown;
        getElementsByTagName?(name: string): {
          length: number;
        };
      };
    };
  };
  return (xml) => {
    const normalizedXml = normalizeXmlSource(xml);
    const parser = new DOMParser();
    const documentLike = parser.parseFromString(normalizedXml, "application/xml");
    const parserErrors = documentLike.getElementsByTagName?.("parsererror");
    if (parserErrors && parserErrors.length > 0) {
      throw new Error("Failed to parse XML document via @xmldom/xmldom.");
    }

    const root = documentLike.documentElement;
    if (!root) {
      throw new Error("XML document has no root element.");
    }

    return convertDomNode(root);
  };
}
