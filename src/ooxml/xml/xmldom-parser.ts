import { normalizeXmlSource, type XmlParser } from "./xml-reader";

const OOXML_MATH_NAMESPACE = "http://schemas.openxmlformats.org/officeDocument/2006/math";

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

type XmldomParseErrorLevel = "warning" | "error" | "fatalError";

interface XmldomParseError {
  level: XmldomParseErrorLevel;
  message: string;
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

function formatXmldomParseError(error: unknown, parseErrors: XmldomParseError[]): string {
  const capturedMessage = parseErrors
    .filter((entry) => entry.level !== "warning")
    .map((entry) => entry.message.trim())
    .find((message) => message.length > 0);

  if (capturedMessage) {
    return capturedMessage;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return "Failed to parse XML document via @xmldom/xmldom.";
}

function collectMathNamespacePrefixes(xml: string): string[] {
  const prefixes = new Set<string>();
  const namespacePattern = /xmlns:([A-Za-z_][\w.-]*)="http:\/\/schemas\.openxmlformats\.org\/officeDocument\/2006\/math"/g;
  let match: RegExpExecArray | null = namespacePattern.exec(xml);
  while (match) {
    prefixes.add(match[1]!);
    match = namespacePattern.exec(xml);
  }
  return [...prefixes];
}

function stripPrefixedElementBlocks(xml: string, prefix: string, localName: string): string {
  const startToken = `<${prefix}:${localName}`;
  const endToken = `</${prefix}:${localName}>`;
  let cursor = 0;
  let output = "";

  while (cursor < xml.length) {
    const startIndex = xml.indexOf(startToken, cursor);
    if (startIndex < 0) {
      output += xml.slice(cursor);
      break;
    }

    output += xml.slice(cursor, startIndex);

    const tagEndIndex = xml.indexOf(">", startIndex + startToken.length);
    if (tagEndIndex < 0) {
      output += xml.slice(startIndex);
      break;
    }

    const openTagContent = xml.slice(startIndex, tagEndIndex + 1);
    if (openTagContent.endsWith("/>")) {
      cursor = tagEndIndex + 1;
      continue;
    }

    let depth = 1;
    let scanIndex = tagEndIndex + 1;

    while (depth > 0) {
      const nextStart = xml.indexOf(startToken, scanIndex);
      const nextEnd = xml.indexOf(endToken, scanIndex);

      if (nextEnd < 0) {
        output += xml.slice(startIndex);
        return output;
      }

      if (nextStart >= 0 && nextStart < nextEnd) {
        depth += 1;
        scanIndex = nextStart + startToken.length;
        continue;
      }

      depth -= 1;
      scanIndex = nextEnd + endToken.length;
    }

    cursor = scanIndex;
  }

  return output;
}

function tryRecoverMalformedOoxmlMath(xml: string, reason: string): string | null {
  if (!xml.includes(OOXML_MATH_NAMESPACE)) {
    return null;
  }

  const prefixes = collectMathNamespacePrefixes(xml);
  if (prefixes.length === 0 || !prefixes.some((prefix) => reason.includes(`${prefix}:`))) {
    return null;
  }

  let sanitized = xml;
  for (const prefix of prefixes) {
    sanitized = stripPrefixedElementBlocks(sanitized, prefix, "oMathPara");
    sanitized = stripPrefixedElementBlocks(sanitized, prefix, "oMath");
  }

  return sanitized === xml ? null : sanitized;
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
    DOMParser: new (options?: {
      onError?: (level: XmldomParseErrorLevel, message: string) => void;
    }) => {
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

  const parseXmlDocumentRoot = (xml: string) => {
    const parseErrors: XmldomParseError[] = [];
    try {
      const parser = new DOMParser({
        onError(level, message) {
          parseErrors.push({ level, message });
        },
      });
      const documentLike = parser.parseFromString(xml, "application/xml");
      const parserErrors = documentLike.getElementsByTagName?.("parsererror");
      if (parseErrors.some((entry) => entry.level !== "warning") || (parserErrors && parserErrors.length > 0)) {
        throw new Error(formatXmldomParseError(undefined, parseErrors));
      }

      const root = documentLike.documentElement;
      if (!root) {
        throw new Error("XML document has no root element.");
      }
      return root;
    } catch (error) {
      throw new Error(formatXmldomParseError(error, parseErrors));
    }
  };

  return (xml) => {
    const normalizedXml = normalizeXmlSource(xml);
    try {
      return convertDomNode(parseXmlDocumentRoot(normalizedXml));
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      const recoveredXml = tryRecoverMalformedOoxmlMath(normalizedXml, reason);
      if (!recoveredXml) {
        throw error;
      }

      return convertDomNode(parseXmlDocumentRoot(recoveredXml));
    }
  };
}
