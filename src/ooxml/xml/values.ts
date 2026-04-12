import type { XmlNode } from "./xml-reader";
import { getAttribute } from "./node-cursor";

const TRUTHY_VALUES = new Set(["1", "true", "on"]);
const FALSY_VALUES = new Set(["0", "false", "off"]);
const TWIPS_PER_PT = 20;
const TWIPS_PER_IN = 1440;
const TWIPS_PER_CM = TWIPS_PER_IN / 2.54;
const TWIPS_PER_MM = TWIPS_PER_IN / 25.4;
const TWIPS_PER_PICA = TWIPS_PER_PT * 12;
const TWIPS_MEASURE_RE = /^([+-]?(?:\d+(?:\.\d+)?|\.\d+))(mm|cm|in|pt|pc|pi)$/i;

export function readOnOffAttribute(
  node: XmlNode | null | undefined,
  name = "val",
  fallback = true,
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

export function parseTwipsMeasureValue(
  value: string | null | undefined,
): number | undefined {
  if (value === null || value === undefined) {
    return undefined;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return undefined;
  }
  if (/^[+-]?\d+$/.test(trimmed)) {
    const parsed = Number.parseInt(trimmed, 10);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  if (/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(trimmed)) {
    const parsed = Number.parseFloat(trimmed);
    return Number.isFinite(parsed) ? Math.round(parsed) : undefined;
  }

  const match = trimmed.match(TWIPS_MEASURE_RE);
  if (!match) {
    return undefined;
  }

  const magnitude = Number.parseFloat(match[1] ?? "");
  const unit = (match[2] ?? "").toLowerCase();
  if (!Number.isFinite(magnitude)) {
    return undefined;
  }

  switch (unit) {
    case "pt":
      return Math.round(magnitude * TWIPS_PER_PT);
    case "in":
      return Math.round(magnitude * TWIPS_PER_IN);
    case "cm":
      return Math.round(magnitude * TWIPS_PER_CM);
    case "mm":
      return Math.round(magnitude * TWIPS_PER_MM);
    case "pc":
    case "pi":
      return Math.round(magnitude * TWIPS_PER_PICA);
    default:
      return undefined;
  }
}

export function readTwipsMeasureAttribute(
  node: XmlNode | null | undefined,
  name: string,
): number | undefined {
  return parseTwipsMeasureValue(getAttribute(node, name));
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
