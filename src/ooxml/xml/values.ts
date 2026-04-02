import type { XmlNode } from "./xml-reader";
import { getAttribute } from "./node-cursor";

const TRUTHY_VALUES = new Set(["1", "true", "on"]);
const FALSY_VALUES = new Set(["0", "false", "off"]);

export function readOnOffAttribute(
  node: XmlNode | null | undefined,
  name = "val",
  fallback = false,
): boolean {
  const value = getAttribute(node, name);
  if (value === undefined) {
    return fallback;
  }
  if (TRUTHY_VALUES.has(value)) {
    return true;
  }
  if (FALSY_VALUES.has(value)) {
    return false;
  }
  return fallback;
}

export function readIntegerAttribute(
  node: XmlNode | null | undefined,
  name: string,
): number | undefined {
  const value = getAttribute(node, name);
  if (value === undefined) {
    return undefined;
  }
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function readStringAttribute(
  node: XmlNode | null | undefined,
  name: string,
): string | undefined {
  return getAttribute(node, name);
}

export function normalizeTextContent(text: string | null | undefined): string {
  return (text ?? "").replace(/\r\n/g, "\n");
}
