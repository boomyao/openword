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
import { addLineDx } from "../line-md";

export function applyAlignment(line: LayoutLine): void {
  if (line.glyphs.length === 0) return;

  expandRightAlignedTrailingSpaces(line);

  const lastGlyph = line.glyphs[line.glyphs.length - 1]!;
  const contentWidth = lastGlyph.x + lastGlyph.width;
  const availableWidth = line.rect.width;
  const extraSpace = availableWidth - contentWidth;

  if (extraSpace <= 0) return;

  // WPS: RTL paragraphs swap left↔right alignment.
  // alignMode 0 (left) → right-aligned for RTL; alignMode 2 (right) → left-aligned for RTL.
  let alignment = line.alignment;
  if (line.isRTL) {
    if (alignment === 0) alignment = 2;       // left → right
    else if (alignment === 2) alignment = 0;  // right → left
  }

  switch (alignment) {
    case 1: { // Center
      // Trailing spaces/tabs are not counted toward the line width used for
      // centering (matches WPS: the 12 underlined trailing spaces on a "编号
      // NO.            " line keep sitting after the visible content but the
      // center offset is computed from "编号NO." alone).
      const visibleEnd = resolveVisibleEnd(line, lastGlyph);
      const visibleExtra = availableWidth - visibleEnd;
      if (visibleExtra > 0) {
        shiftGlyphs(line, visibleExtra / 2);
      }
      break;
    }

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

function expandRightAlignedTrailingSpaces(line: LayoutLine): void {
  if (line.alignment !== 2) {
    return;
  }

  const trailingStart = findTrailingSpaceStart(line.glyphs);
  if (trailingStart < 0) {
    return;
  }
  const trailingCount = line.glyphs.length - trailingStart;
  if (trailingCount < 6) {
    return;
  }

  const visibleGlyphs = line.glyphs
    .slice(0, trailingStart)
    .filter((glyph) => !glyph.isInlineObject && glyph.char !== " " && glyph.char !== "\t");
  if (visibleGlyphs.length === 0) {
    return;
  }

  if (visibleGlyphs.some((glyph) => /[A-Za-z0-9]/.test(glyph.char))) {
    return;
  }

  let cursorX = trailingStart > 0
    ? line.glyphs[trailingStart - 1]!.x + line.glyphs[trailingStart - 1]!.width
    : 0;
  for (let index = trailingStart; index < line.glyphs.length; index += 1) {
    const glyph = line.glyphs[index]!;
    if (glyph.isInlineObject || glyph.char !== " ") {
      return;
    }
    glyph.x = cursorX;
    glyph.width = Math.max(glyph.width, glyph.font.sizePx * 0.5);
    cursorX += glyph.width;
  }
}

function resolveVisibleEnd(
  line: LayoutLine,
  lastGlyph: LayoutLine["glyphs"][number],
): number {
  const lastVisibleIdx = findLastVisibleGlyphIndex(line.glyphs);
  if (lastVisibleIdx < 0) {
    return lastGlyph.x + lastGlyph.width;
  }
  const visible = line.glyphs[lastVisibleIdx]!;
  return visible.x + visible.width;
}

function justifyLine(line: LayoutLine, extraSpace: number): void {
  const glyphs = line.glyphs;
  const lastVisibleIdx = findLastVisibleGlyphIndex(glyphs);
  if (lastVisibleIdx <= 0) return;

  let gapIndices: number[] = [];
  let sawNonLeadingSpace = false;
  for (let i = 0; i <= lastVisibleIdx; i++) {
    const glyph = glyphs[i]!;

    // WPS skips leading space groups during the adjustify survey.
    if (!sawNonLeadingSpace && glyph.char === " ") {
      continue;
    }
    if (glyph.char !== " ") {
      sawNonLeadingSpace = true;
    }

    // WPS adjustify survey resets earlier gap points once a tab group is hit.
    if (glyph.char === "\t") {
      gapIndices = [];
      continue;
    }

    if (glyph.char === " ") {
      gapIndices.push(i);
      continue;
    }

    if (glyph.isInlineObject) {
      if (i < lastVisibleIdx) {
        gapIndices.push(i);
      }
      continue;
    }

    const code = glyph.char.charCodeAt(0);
    if (isCJK(code)) {
      if (i < lastVisibleIdx) {
        gapIndices.push(i);
      }
      continue;
    }

    if (i < lastVisibleIdx) {
      const next = glyphs[i + 1]!;
      if (next.char !== "\t" && isCJK(next.char.charCodeAt(0))) {
        gapIndices.push(i);
      }
    }
  }

  if (gapIndices.length === 0) return;

  const addPerGap = extraSpace / gapIndices.length;
  for (const idx of gapIndices) {
    addLineDx(line, idx, addPerGap);
  }
}

function findLastVisibleGlyphIndex(glyphs: LayoutLine["glyphs"]): number {
  for (let i = glyphs.length - 1; i >= 0; i--) {
    const glyph = glyphs[i]!;
    if (glyph.char !== " " && glyph.char !== "\t") {
      return i;
    }
  }
  return -1;
}

function findTrailingSpaceStart(glyphs: LayoutLine["glyphs"]): number {
  let index = glyphs.length - 1;
  while (index >= 0) {
    const glyph = glyphs[index]!;
    if (glyph.isInlineObject || glyph.char !== " ") {
      break;
    }
    index -= 1;
  }
  return index === glyphs.length - 1 ? -1 : index + 1;
}

function isCJK(code: number): boolean {
  return (
    (code >= 0x2E80 && code <= 0x9FFF) ||
    (code >= 0xF900 && code <= 0xFAFF) ||
    (code >= 0x3040 && code <= 0x30FF) ||
    (code >= 0xAC00 && code <= 0xD7AF) ||
    (code >= 0xFF00 && code <= 0xFFEF) ||
    (code >= 0x3000 && code <= 0x303F)
  );
}

function distributeLine(line: LayoutLine, extraSpace: number): void {
  if (line.glyphs.length <= 1) return;

  const addPerChar = extraSpace / (line.glyphs.length - 1);
  for (let i = 0; i < line.glyphs.length - 1; i++) {
    addLineDx(line, i, addPerChar);
  }
}
