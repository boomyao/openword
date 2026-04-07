/**
 * Horizontal alignment for laid-out text lines.
 *
 * Adjusts glyph X positions based on alignment mode:
 *   0 = Left (default, no adjustment needed)
 *   1 = Center
 *   2 = Right
 *   3 = Justify (distribute extra space between words)
 *   4 = Distribute (distribute extra space between all characters)
 */

import type { LayoutLine } from "../types";

export function applyAlignment(line: LayoutLine): void {
  if (line.glyphs.length === 0) return;

  const lastGlyph = line.glyphs[line.glyphs.length - 1]!;
  const contentWidth = lastGlyph.x + lastGlyph.width;
  const availableWidth = line.rect.width;
  const extraSpace = availableWidth - contentWidth;

  if (extraSpace <= 0) return;

  switch (line.alignment) {
    case 1: // Center
      shiftGlyphs(line, extraSpace / 2);
      break;

    case 2: // Right
      shiftGlyphs(line, extraSpace);
      break;

    case 3: // Justify
      if (!line.isParaLast) {
        justifyLine(line, extraSpace);
      }
      break;

    case 4: // Distribute
      if (!line.isParaLast) {
        distributeLine(line, extraSpace);
      }
      break;
  }
}

function shiftGlyphs(line: LayoutLine, offset: number): void {
  for (const g of line.glyphs) {
    g.x += offset;
  }
}

function justifyLine(line: LayoutLine, extraSpace: number): void {
  // Count word gaps (spaces between words)
  let gapCount = 0;
  for (const g of line.glyphs) {
    if (g.char === " " || g.char === "\t") gapCount++;
  }

  if (gapCount === 0) return;

  const addPerGap = extraSpace / gapCount;
  let accumulatedAdd = 0;

  for (const g of line.glyphs) {
    g.x += accumulatedAdd;
    if (g.char === " " || g.char === "\t") {
      accumulatedAdd += addPerGap;
      g.width += addPerGap;
    }
  }
}

function distributeLine(line: LayoutLine, extraSpace: number): void {
  if (line.glyphs.length <= 1) return;

  const addPerChar = extraSpace / (line.glyphs.length - 1);
  for (let i = 0; i < line.glyphs.length; i++) {
    line.glyphs[i]!.x += addPerChar * i;
  }
}
