/**
 * Line breaking algorithm.
 *
 * Given a text range and available width, produces a single LayoutLine
 * by consuming characters until the line is full.
 *
 * Inspired by the WPS PackUpdater state machine but simplified for read-only rendering:
 *   - Word wrap at word boundaries and CJK character boundaries
 *   - Basic CJK punctuation rules (no break before closing, no break after opening)
 *   - No incremental relayout, no lookaheads, no compression (Phase 2)
 */

import type { LayoutDocument } from "../document/layout-document";
import type { PropertyResolver } from "../document/property-resolver";
import type { FontMeasurer, LayoutGlyph, LayoutLine, ResolvedFont } from "../types";

// Characters that should not start a line (CJK closing punctuation)
const NO_START_CHARS = new Set("!),.:;?]}、。〉》」』】〕〗〙〛！），．：；？｝）".split(""));
// Characters that should not end a line (CJK opening punctuation)
const NO_END_CHARS = new Set("([{〈《「『【〔〖〘〚（｛（".split(""));

const PARA_MARK = "\r";
const TAB = "\t";
const SPACE = " ";
const FIELD_BEGIN = "\x13";
const FIELD_SEP = "\x14";
const FIELD_END = "\x15";
const OBJECT_CHAR = "\x01";

/**
 * Check if a character is a word separator (space, punctuation, etc.)
 */
function isWordSeparator(code: number): boolean {
  if (code === 0x20 || code === 0x09 || code === 0x0D || code === 0x0A) return true;
  // Common punctuation
  if (code >= 0x21 && code <= 0x2F) return true;  // !"#$%&'()*+,-./
  if (code >= 0x3A && code <= 0x40) return true;  // :;<=>?@
  if (code >= 0x5B && code <= 0x60) return true;  // [\]^_`
  if (code >= 0x7B && code <= 0x7E) return true;  // {|}~
  return false;
}

/**
 * Check if character is CJK (can break after)
 */
function isCJKChar(code: number): boolean {
  return (
    (code >= 0x2E80 && code <= 0x9FFF) ||
    (code >= 0xF900 && code <= 0xFAFF) ||
    (code >= 0x3040 && code <= 0x30FF) ||
    (code >= 0xAC00 && code <= 0xD7AF) ||
    (code >= 0xFF00 && code <= 0xFFEF) ||
    (code >= 0x3000 && code <= 0x303F)
  );
}

export interface LineBreakResult {
  line: LayoutLine;
  nextPos: number;        // position to start next line
  isParaEnd: boolean;     // true if line ends at paragraph mark
  isPageBreak: boolean;   // true if paragraph has pageBreakBefore
}

export class LineBreaker {
  constructor(
    private doc: LayoutDocument,
    private resolver: PropertyResolver,
    private measurer: FontMeasurer,
  ) {}

  /**
   * Break one line of text starting at `startPos` within `availableWidth` (twips).
   * Returns the line and the position where the next line should start.
   */
  breakLine(
    startPos: number,
    endPos: number,
    availableWidth: number,
    lineTop: number,
    contentLeft: number,
    isFirstLineInPara: boolean,
    papx: import("../document/property-resolver").ResolvedPapx,
  ): LineBreakResult {
    const text = this.doc.text;
    const glyphs: LayoutGlyph[] = [];

    // Calculate indentation
    let leftIndent = papx.leftIndent;
    let rightIndent = papx.rightIndent;
    let firstLineIndent = isFirstLineInPara ? papx.firstLineIndent : 0;

    const lineLeft = contentLeft + leftIndent + (firstLineIndent > 0 ? firstLineIndent : 0);
    const hangingIndent = firstLineIndent < 0 ? -firstLineIndent : 0;
    const effectiveLeft = contentLeft + leftIndent - hangingIndent;
    const effectiveWidth = availableWidth - leftIndent - rightIndent -
      (firstLineIndent > 0 ? firstLineIndent : 0) + hangingIndent;

    let currentX = 0;
    let pos = startPos;
    let lastBreakPos = -1;       // last valid break position
    let lastBreakX = 0;          // X at last break position
    let lastBreakGlyphCount = 0; // glyph count at last break
    let maxAscent = 0;
    let maxDescent = 0;
    let isParaEnd = false;
    let inFieldCode = false;     // inside field instruction (between \x13 and \x14 or \x15)

    while (pos < endPos) {
      const char = text[pos]!;
      const code = char.charCodeAt(0);

      // Paragraph mark — end of line
      if (char === PARA_MARK) {
        isParaEnd = true;
        pos++;
        break;
      }

      // Field characters — skip field codes, show field results
      if (char === FIELD_BEGIN) {
        inFieldCode = true;
        pos++;
        continue;
      }
      if (char === FIELD_SEP) {
        inFieldCode = false;
        pos++;
        continue;
      }
      if (char === FIELD_END) {
        inFieldCode = false;
        pos++;
        continue;
      }
      if (inFieldCode) {
        pos++;
        continue;
      }

      // Object placeholder (inline images, etc.) — treat as fixed-width
      if (char === OBJECT_CHAR) {
        // Check for inline anchor at this position
        const anchors = this.doc.getInlineAnchorsInRange(pos, pos + 1);
        if (anchors.length > 0) {
          const anchor = anchors[0]!;
          const t2d = anchor.shapeData?.transform2D;
          if (t2d) {
            const widthTwips = Math.round((t2d.extentCx ?? 0) / 635);
            const heightTwips = Math.round((t2d.extentCy ?? 0) / 635);
            if (currentX + widthTwips > effectiveWidth && glyphs.length > 0) {
              // Doesn't fit — break before image
              break;
            }
            // We record the glyph but rendering will handle it as an image
            glyphs.push({
              position: pos,
              char: OBJECT_CHAR,
              x: currentX,
              width: widthTwips,
              font: { family: "sans-serif", sizePt: 12, bold: false, italic: false },
              color: "#000000",
            });
            if (heightTwips * 0.8 > maxAscent) maxAscent = heightTwips * 0.8;
            if (heightTwips * 0.2 > maxDescent) maxDescent = heightTwips * 0.2;
            currentX += widthTwips;
            pos++;
            continue;
          }
        }
        pos++;
        continue;
      }

      // Resolve character properties
      const resolved = this.resolver.resolveChpx(pos);

      // Skip hidden text
      if (resolved.vanish) {
        pos++;
        continue;
      }

      const font = resolved.font;

      // Measure character
      let charWidth: number;
      if (char === TAB) {
        // Tab: advance to next default tab stop (every 420 twips ≈ 0.29in)
        const tabWidth = this.doc.settings.defaultTabWidth ?? 420;
        const tabPos = Math.ceil((currentX + 1) / tabWidth) * tabWidth;
        charWidth = tabPos - currentX;
      } else {
        charWidth = this.measurer.measureChar(char, font);
        // Apply character spacing
        if (resolved.spacing) {
          charWidth += resolved.spacing;
        }
      }

      // Update font metrics
      const metrics = this.measurer.getFontMetrics(font);
      if (metrics.ascent > maxAscent) maxAscent = metrics.ascent;
      if (metrics.descent > maxDescent) maxDescent = metrics.descent;

      // Check if character fits
      if (currentX + charWidth > effectiveWidth && glyphs.length > 0) {
        // Line is full — try to break at last valid break position
        if (lastBreakPos > startPos) {
          // Trim glyphs back to break point
          glyphs.length = lastBreakGlyphCount;
          pos = lastBreakPos;
          break;
        }
        // No valid break point — break here (emergency break)
        break;
      }

      // Record glyph
      glyphs.push({
        position: pos,
        char,
        x: currentX,
        width: charWidth,
        font,
        color: resolved.color,
        underline: resolved.underline,
        strike: resolved.strike || resolved.doubleStrike,
        bold: resolved.font.bold,
        italic: resolved.font.italic,
      });
      currentX += charWidth;
      pos++;

      // Update break opportunities
      if (char === SPACE || char === TAB) {
        lastBreakPos = pos;
        lastBreakX = currentX;
        lastBreakGlyphCount = glyphs.length;
      } else if (isCJKChar(code)) {
        // Can break after CJK characters (unless next char is no-start)
        const nextChar = pos < endPos ? text[pos]! : "";
        if (!NO_START_CHARS.has(nextChar)) {
          lastBreakPos = pos;
          lastBreakX = currentX;
          lastBreakGlyphCount = glyphs.length;
        }
      } else if (isWordSeparator(code) && !NO_START_CHARS.has(char)) {
        lastBreakPos = pos;
        lastBreakX = currentX;
        lastBreakGlyphCount = glyphs.length;
      }
      // Check if previous char was CJK and current is not a no-start char
      if (pos >= startPos + 2) {
        const prevCode = text.charCodeAt(pos - 2);
        if (isCJKChar(prevCode) && !NO_END_CHARS.has(char)) {
          // Already handled above
        }
      }
    }

    // If no characters were consumed and we're not at paragraph end,
    // force at least one character
    if (glyphs.length === 0 && !isParaEnd && pos < endPos) {
      const char = text[pos]!;
      const resolved = this.resolver.resolveChpx(pos);
      const font = resolved.font;
      const w = this.measurer.measureChar(char, font);
      const metrics = this.measurer.getFontMetrics(font);
      glyphs.push({
        position: pos,
        char,
        x: 0,
        width: w,
        font,
        color: resolved.color,
      });
      maxAscent = metrics.ascent;
      maxDescent = metrics.descent;
      pos++;
    }

    // Ensure minimum line height
    if (maxAscent === 0 && maxDescent === 0) {
      // Empty line — use default font metrics
      const defaultFont: ResolvedFont = { family: "Calibri, sans-serif", sizePt: 10, bold: false, italic: false };
      const metrics = this.measurer.getFontMetrics(defaultFont);
      maxAscent = metrics.ascent;
      maxDescent = metrics.descent;
    }

    const lineHeight = maxAscent + maxDescent;

    const line: LayoutLine = {
      range: { begin: startPos, end: pos },
      rect: {
        left: effectiveLeft,
        top: lineTop,
        width: effectiveWidth,
        height: lineHeight,
      },
      baseline: maxAscent,
      ascent: maxAscent,
      descent: maxDescent,
      glyphs,
      isParaFirst: isFirstLineInPara,
      isParaLast: isParaEnd,
      alignment: papx.alignMode,
      beforeSpace: 0,
      afterSpace: 0,
    };

    return {
      line,
      nextPos: pos,
      isParaEnd,
      isPageBreak: false,
    };
  }
}
