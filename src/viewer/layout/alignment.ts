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

  // WPS: RTL paragraphs swap left↔right alignment.
  // alignMode 0 (left) → right-aligned for RTL; alignMode 2 (right) → left-aligned for RTL.
  let alignment = line.alignment;
  if (line.isRTL) {
    if (alignment === 0) alignment = 2;       // left → right
    else if (alignment === 2) alignment = 0;  // right → left
  }

  switch (alignment) {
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

/**
 * WPS justify (Adjustify) mode: isAdjustifyWordSignal
 * (app-ready-common lines 96282-96355)
 *
 * Adjustify points:
 * - Space/tab characters: all positions in group
 * - CJK (FarEast) characters: all inter-character positions
 * - Non-CJK followed by CJK: boundary is adjustify point
 * - CJK followed by non-CJK: boundary is adjustify point
 *
 * Simplified: count spaces + CJK inter-character gaps as adjustify points.
 * If no gaps found, distribute between all characters (fallback).
 */
function justifyLine(line: LayoutLine, extraSpace: number): void {
  // Count adjustify points (WPS: spaces, tabs, and CJK inter-character gaps)
  let gapCount = 0;
  const glyphs = line.glyphs;

  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i]!;
    if (g.char === " " || g.char === "\t") {
      // Space/tab is always an adjustify point
      gapCount++;
    } else if (isCJK(g.char.charCodeAt(0)) && i < glyphs.length - 1) {
      // CJK character (not last) → gap after it is adjustify point
      gapCount++;
    } else if (i < glyphs.length - 1) {
      // Non-CJK followed by CJK → gap is adjustify point
      const next = glyphs[i + 1]!;
      if (isCJK(next.char.charCodeAt(0))) {
        gapCount++;
      }
    }
  }

  if (gapCount === 0) return;

  const addPerGap = extraSpace / gapCount;
  let accumulatedAdd = 0;

  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i]!;
    g.x += accumulatedAdd;

    if (g.char === " " || g.char === "\t") {
      accumulatedAdd += addPerGap;
      g.width += addPerGap;
    } else if (isCJK(g.char.charCodeAt(0)) && i < glyphs.length - 1) {
      accumulatedAdd += addPerGap;
    } else if (i < glyphs.length - 1) {
      const next = glyphs[i + 1]!;
      if (isCJK(next.char.charCodeAt(0))) {
        accumulatedAdd += addPerGap;
      }
    }
  }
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
  for (let i = 0; i < line.glyphs.length; i++) {
    line.glyphs[i]!.x += addPerChar * i;
  }
}
