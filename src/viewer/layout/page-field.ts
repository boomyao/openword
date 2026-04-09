import type { FontMeasurer, LayoutGlyph, LayoutLine } from "../types";

function toRoman(value: number): string {
  if (value <= 0) return String(value);
  const numerals: Array<[number, string]> = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
    [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
    [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let remaining = Math.trunc(value);
  let result = "";
  for (const [amount, numeral] of numerals) {
    while (remaining >= amount) {
      result += numeral;
      remaining -= amount;
    }
  }
  return result;
}

export function formatPageFieldValue(value: number, instruction: string | undefined): string {
  if (!instruction) {
    return String(value);
  }

  const switches = [...instruction.matchAll(/\\\*\s+([A-Za-z]+)/g)].map((match) => match[1]!);
  for (const rawSwitch of switches) {
    const normalized = rawSwitch.toLowerCase();
    if (normalized === "mergeformat") {
      continue;
    }
    if (normalized === "roman") {
      return rawSwitch === rawSwitch.toUpperCase()
        ? toRoman(value)
        : toRoman(value).toLowerCase();
    }
    if (normalized === "arabic") {
      return String(value);
    }
  }

  return String(value);
}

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
