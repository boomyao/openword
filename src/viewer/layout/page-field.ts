import type { FontMeasurer, LayoutGlyph, LayoutLine } from "../types";

export function substitutePageFieldGlyphs(
  lines: LayoutLine[],
  pageFieldResultPos: number,
  pageFieldResultEnd: number,
  pageText: string,
  measurer: FontMeasurer,
): void {
  if (pageFieldResultPos < 0 || pageFieldResultEnd <= pageFieldResultPos) return;

  for (const line of lines) {
    let startIdx = -1;
    let endIdx = -1;
    for (let i = 0; i < line.glyphs.length; i++) {
      const glyph = line.glyphs[i]!;
      if (glyph.position >= pageFieldResultPos && glyph.position < pageFieldResultEnd) {
        if (startIdx < 0) startIdx = i;
        endIdx = i + 1;
      }
    }
    if (startIdx < 0 || endIdx <= startIdx) continue;

    const template = line.glyphs[startIdx]!;
    const before = line.glyphs.slice(0, startIdx);
    const after = line.glyphs.slice(endIdx).map((glyph) => ({ ...glyph }));
    const oldEndX = line.glyphs[endIdx - 1]!.x + line.glyphs[endIdx - 1]!.width;

    const replacement: LayoutGlyph[] = [];
    let currentX = template.x;
    for (let digitIdx = 0; digitIdx < pageText.length; digitIdx++) {
      const char = pageText[digitIdx]!;
      const width = measurer.measureChar(char, template.font);
      replacement.push({
        ...template,
        position: pageFieldResultPos + digitIdx,
        char,
        x: currentX,
        width,
        renderWidth: undefined,
        lineHeaderWidth: width,
        lineTailWidth: width,
      });
      currentX += width;
    }

    const delta = currentX - oldEndX;
    if (Math.abs(delta) > 1e-6) {
      for (const glyph of after) {
        glyph.x += delta;
      }
    }

    line.glyphs = [...before, ...replacement, ...after];
    line.lineMdInfo = undefined;
  }
}
