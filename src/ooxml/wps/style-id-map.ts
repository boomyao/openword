import type { StyleDefinitionIR } from "../ir/document";
import type { WpsObjRef } from "./types";

export type StyleIdMap = Map<string, number>;

function isParagraphFamily(style: StyleDefinitionIR): boolean {
  return !style.type || style.type === "paragraph";
}

function parseNumericStyleId(styleId: string | undefined): number | undefined {
  if (!styleId || !/^\d+$/.test(styleId)) return undefined;
  return Number.parseInt(styleId, 10);
}

export function buildStyleIdMap(styles: StyleDefinitionIR[]): StyleIdMap {
  const styleIdMap: StyleIdMap = new Map();
  const usedIds = new Set<number>();

  const defaultParagraphStyle = styles.find((style) => style.isDefault && isParagraphFamily(style));
  if (defaultParagraphStyle) {
    styleIdMap.set(defaultParagraphStyle.id, 0);
    usedIds.add(0);
  }

  for (const style of styles) {
    if (styleIdMap.has(style.id)) continue;
    const numericId = parseNumericStyleId(style.id);
    if (numericId === undefined || numericId === 0 || usedIds.has(numericId)) {
      continue;
    }
    styleIdMap.set(style.id, numericId);
    usedIds.add(numericId);
  }

  let nextGeneratedId = 1;
  for (const style of styles) {
    if (styleIdMap.has(style.id)) continue;
    while (usedIds.has(nextGeneratedId)) {
      nextGeneratedId += 1;
    }
    styleIdMap.set(style.id, nextGeneratedId);
    usedIds.add(nextGeneratedId);
  }

  return styleIdMap;
}

export function resolveStyleRef(styleIdMap: StyleIdMap, styleId: string | undefined): WpsObjRef | undefined {
  if (!styleId) return undefined;
  const numericId = styleIdMap.get(styleId);
  if (numericId === undefined) return undefined;
  return { id: numericId, name: styleId };
}
