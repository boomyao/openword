export interface XmlNode {
  name: string;
  localName: string;
  attributes: Record<string, string>;
  children: XmlNode[];
  text: string;
}

export type XmlParser = (xml: string) => XmlNode;

export function normalizeXmlSource(xml: string): string {
  const withoutBom = xml.replace(/^\uFEFF+/, "");
  const firstMarkupIndex = withoutBom.indexOf("<");
  if (firstMarkupIndex > 0 && /^[\s\uFEFF]+$/.test(withoutBom.slice(0, firstMarkupIndex))) {
    return withoutBom.slice(firstMarkupIndex);
  }
  return withoutBom;
}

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

interface DomDocumentLike {
  documentElement?: unknown;
  getElementsByTagName?(name: string): {
    length: number;
  };
}

interface DomParserConstructorLike {
  new (): {
    parseFromString(xml: string, mimeType: string): DomDocumentLike;
  };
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

function convertDomNode(node: unknown): XmlNode {
  const domNode = node as DomNodeLike | undefined;
  const rawName =
    domNode?.localName ??
    domNode?.nodeName ??
    "unknown";
  const name = String(rawName);
  const attributes: Record<string, string> = {};
  const children: XmlNode[] = [];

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

function getDefaultXmlParser(): XmlParser {
  const parserConstructor = (globalThis as { DOMParser?: DomParserConstructorLike }).DOMParser;
  if (!parserConstructor) {
    throw new Error("No XML parser available. Pass an explicit xmlParser.");
  }

  return (xml) => {
    const normalizedXml = normalizeXmlSource(xml);
    const parser = new parserConstructor();
    const documentLike = parser.parseFromString(normalizedXml, "application/xml");
    const parserErrors = documentLike.getElementsByTagName?.("parsererror");
    if (parserErrors && parserErrors.length > 0) {
      throw new Error("Failed to parse XML document.");
    }
    if (!documentLike.documentElement) {
      throw new Error("XML document has no root element.");
    }
    return convertDomNode(documentLike.documentElement);
  };
}

export function parseXmlDocument(xml: string, parser?: XmlParser): XmlNode {
  const resolvedParser = parser ?? getDefaultXmlParser();
  return resolvedParser(xml);
}
