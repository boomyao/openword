import type { LayoutGlyph, LayoutLine, LayoutLineMdInfo } from "./types";

export interface RenderGlyphGeometry {
  x: number;
  width: number;
}

export function ensureLineMdInfo(line: LayoutLine): LayoutLineMdInfo {
  if (!line.lineMdInfo) {
    line.lineMdInfo = {
      dxList: [],
      dOffsetList: [],
    };
  }
  return line.lineMdInfo;
}

export function addLineDx(line: LayoutLine, idx: number, dx: number): void {
  if (idx < 0 || Math.abs(dx) < 1e-6) return;
  ensureLineMdInfo(line).dxList.push({ idx, dx });
}

export function addLineOffset(line: LayoutLine, idx: number, dOffset: number): void {
  if (idx < 0 || Math.abs(dOffset) < 1e-6) return;
  ensureLineMdInfo(line).dOffsetList.push({ idx, dOffset });
}

export function createLineMdInfo(): LayoutLineMdInfo {
  return {
    dxList: [],
    dOffsetList: [],
  };
}

export function addLineDxToInfo(lineMdInfo: LayoutLineMdInfo, idx: number, dx: number): void {
  if (idx < 0 || Math.abs(dx) < 1e-6) return;
  lineMdInfo.dxList.push({ idx, dx });
}

export function addLineOffsetToInfo(lineMdInfo: LayoutLineMdInfo, idx: number, dOffset: number): void {
  if (idx < 0 || Math.abs(dOffset) < 1e-6) return;
  lineMdInfo.dOffsetList.push({ idx, dOffset });
}

export function computeRenderGlyphGeometry(line: LayoutLine): RenderGlyphGeometry[] {
  const dxByIdx = new Map<number, number>();
  const dOffsetByIdx = new Map<number, number>();

  for (const entry of line.lineMdInfo?.dxList ?? []) {
    dxByIdx.set(entry.idx, (dxByIdx.get(entry.idx) ?? 0) + entry.dx);
  }
  for (const entry of line.lineMdInfo?.dOffsetList ?? []) {
    dOffsetByIdx.set(entry.idx, (dOffsetByIdx.get(entry.idx) ?? 0) + entry.dOffset);
  }

  let accumulatedDx = 0;
  return line.glyphs.map((glyph: LayoutGlyph, idx) => {
    const x = line.rect.left + glyph.x + accumulatedDx + (dOffsetByIdx.get(idx) ?? 0);
    const width = glyph.renderWidth ?? glyph.width;
    accumulatedDx += dxByIdx.get(idx) ?? 0;
    return { x, width };
  });
}
