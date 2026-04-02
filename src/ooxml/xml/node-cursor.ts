import type { XmlNode } from "./xml-reader";

export function getLocalName(name: string): string {
  const separatorIndex = name.indexOf(":");
  return separatorIndex >= 0 ? name.slice(separatorIndex + 1) : name;
}

export function hasLocalName(node: XmlNode | null | undefined, localName: string): boolean {
  return !!node && node.localName === localName;
}

export function getAttribute(node: XmlNode | null | undefined, name: string): string | undefined {
  if (!node) {
    return undefined;
  }
  return node.attributes[name] ?? node.attributes[getLocalName(name)];
}

export function findChild(node: XmlNode | null | undefined, localName: string): XmlNode | undefined {
  return node?.children.find((child) => child.localName === localName);
}

export function findChildren(node: XmlNode | null | undefined, localName: string): XmlNode[] {
  return node?.children.filter((child) => child.localName === localName) ?? [];
}

export function childElements(node: XmlNode | null | undefined): XmlNode[] {
  return node?.children ?? [];
}

export function findDescendants(node: XmlNode | null | undefined, localName: string): XmlNode[] {
  if (!node) {
    return [];
  }

  const matches: XmlNode[] = [];
  const stack = [...node.children];
  while (stack.length > 0) {
    const current = stack.shift()!;
    if (current.localName === localName) {
      matches.push(current);
    }
    stack.unshift(...current.children);
  }
  return matches;
}

export function descendantText(node: XmlNode | null | undefined): string {
  return node?.text ?? "";
}
