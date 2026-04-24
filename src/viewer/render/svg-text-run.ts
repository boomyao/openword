/**
 * Text run batching — matches WPS TextBuffContext.
 *
 * Groups consecutive glyphs with the same font/color/decoration into text runs
 * for efficient SVG rendering.
 */

import type { LayoutLine } from "../types";
import type { RenderGlyphGeometry } from "../line-md";
import { computeRenderGlyphGeometry } from "../line-md";
import { resolveWpsHostedBoldRenderMode } from "../font/wps-web-font-common";
import { isCJKChar } from "./svg-utils";

export interface TextRun {
  fontFamily: string;
  fontSizePx: number;
  fontWeight: string;
  fontStyle: string;
  fill: string;
  scriptPos: number;
  measureAscent: number;
  measureDescent: number;
  chars: string[];
  xPositions: number[];
  yPositions: number[];
  widths: number[];       // per-character widths (CSS px)
  underline: boolean;
  underlineType: number;      // UnderlineType enum
  underlineColor: string;     // CSS color (defaults to fill)
  strike: boolean;
  doubleStrike: boolean;
  isCJKBold: boolean;
  highlightColor: string | undefined;
  characterScale: number | undefined; // horizontal scale (100 = normal)
  emphasisType: number;               // 0=none, 1=dot, 2=circle, 3=underDot, 4=underDotAlt
  eastAsiaLanguage: string | undefined;
  shadow: boolean;
  outLine: boolean;
  emboss: boolean;
  imprint: boolean;
  revisionType: "insert" | "delete" | "format" | null;
  revisionAuthor: string | null;
  /** FangSong bold: multi-pass offset rendering instead of font-weight bold. */
  isFangSongBold: boolean;
  /** Character border/enclosure (WPS renderEnclosure). */
  charBorderType: number;    // 0=none, 1=single, etc.
  charBorderColor: string | null;
  charBorderSize: number;    // eighths of a point
  /** Character shading background (rPr w:shd), distinct from highlight. */
  shadingColor: string | undefined;
  /** Character shading pattern data (for non-solid texture fills). */
  shadingPattern?: { texture: number; back: string; fill: string };
  /** Whether this run contains RTL-directed text (odd bidi level). */
  isRTL: boolean;
  /** Line geometry for accurate highlight/shading Y range (WPS _doRenderColorBlock). */
  lineTop: number;
  lineBottom: number;
  lineBaseline: number;
  lineDescent: number;
  isFixedSpacing: boolean;
}

/**
 * WPS FangSong bold detection (doc_canvas_manager line 1394).
 * FangSong fonts use multi-pass offset rendering instead of font-weight="bold".
 */
const FANGSONG_FONTS = ["\u4EFF\u5B8B_GB2312", "FangSong_GB2312", "\u4EFF\u5B8B", "FangSong"];
function isFangSongFont(family: string): boolean {
  return FANGSONG_FONTS.some(f => family.includes(f));
}

function isWhitespaceChar(char: string): boolean {
  return char === " " || char === "\u00a0" || char === "\u3000";
}

function sameShadingPattern(
  left: TextRun["shadingPattern"] | LayoutLine["glyphs"][number]["shadingPattern"],
  right: TextRun["shadingPattern"] | LayoutLine["glyphs"][number]["shadingPattern"],
): boolean {
  if (!left && !right) return true;
  if (!left || !right) return false;
  return left.texture === right.texture &&
    left.back === right.back &&
    left.fill === right.fill;
}

function isIgnorableLeadingSpaceGlyph(
  glyph: LayoutLine["glyphs"][number],
): boolean {
  if (glyph.char !== " ") {
    return false;
  }
  if (glyph.underline || (glyph.underlineType ?? 0) !== 0) {
    return false;
  }
  if (glyph.strike || glyph.doubleStrike) {
    return false;
  }
  if (glyph.highlightColor || glyph.shadingColor || glyph.shadingPattern) {
    return false;
  }
  if ((glyph.charBorderType ?? 0) !== 0) {
    return false;
  }
  if (glyph.revisionType) {
    return false;
  }
  return true;
}

function splitTrailingWhitespaceSegment(run: TextRun): TextRun[] {
  if (run.chars.length === 0) {
    return [];
  }
  let trailingStart = run.chars.length;
  while (trailingStart > 0 && isWhitespaceChar(run.chars[trailingStart - 1]!)) {
    trailingStart -= 1;
  }
  if (trailingStart === run.chars.length || trailingStart === 0) {
    return [run];
  }
  return [
    {
      ...run,
      chars: run.chars.slice(0, trailingStart),
      xPositions: run.xPositions.slice(0, trailingStart),
      yPositions: run.yPositions.slice(0, trailingStart),
      widths: run.widths.slice(0, trailingStart),
    },
    {
      ...run,
      chars: run.chars.slice(trailingStart),
      xPositions: run.xPositions.slice(trailingStart),
      yPositions: run.yPositions.slice(trailingStart),
      widths: run.widths.slice(trailingStart),
    },
  ];
}

/**
 * Batch consecutive glyphs with the same font/color into text runs.
 * WPS batches when font-family, font-size, font-style, font-weight, fill all match.
 */
export function batchGlyphs(
  line: LayoutLine,
  renderGlyphs: RenderGlyphGeometry[] = computeRenderGlyphGeometry(line),
): TextRun[] {
  const rawRuns: TextRun[] = [];
  let current: TextRun | null = null;

  for (let idx = 0; idx < line.glyphs.length; idx++) {
    const glyph = line.glyphs[idx]!;
    const renderGlyph = renderGlyphs[idx]!;
    if (glyph.char === "\t" || (current === null && rawRuns.length === 0 && isIgnorableLeadingSpaceGlyph(glyph))) continue;
    if (glyph.char === "\r" || glyph.char === "\n" || glyph.char === "\x07" || glyph.char === "\x01") continue;
    // Skip Two-Lines-In-One zone glyphs (rendered separately)
    if (glyph.combineZoneId) continue;

    const fontSizePx = glyph.font.sizePx;
    const hostedBoldRenderMode = resolveWpsHostedBoldRenderMode(glyph.font.family);
    const effectiveBold = glyph.renderBoldOverride ?? (
      glyph.font.bold && hostedBoldRenderMode === "render-regular" ? false : glyph.font.bold
    );
    const fontWeight = effectiveBold ? "bold" : "normal";
    const fontStyle = glyph.font.italic ? "italic" : "normal";
    const fill = glyph.color;
    const fontFamily = glyph.font.family;

    // All positions are already in CSS pixels
    const xPx = renderGlyph.x;
    let yPx = line.rect.top + (line.renderBaselineOverride ?? line.baseline);
    const measureAscent = glyph.measureAscent ?? line.measureAscent ?? line.ascent;
    const measureDescent = glyph.measureDescent ?? line.measureDescent ?? line.descent;
    const scriptScale = glyph.scriptScale ?? 0.6;
    const scriptPos = glyph.scriptPos ?? 0;

    // WPS superscript/subscript Y offset (module 2e59, non-core measure path).
    // The offset uses measureAscent/measureDescent and the script scale ratio.
    if (scriptPos === 1) {
      yPx -= measureAscent * (1 - scriptScale);
    } else if (scriptPos === -1) {
      yPx += measureDescent * (1 - scriptScale);
    }
    // WPS chpx.position: vertical shift in CSS px (negative = upward)
    if (glyph.verticalShift) {
      yPx += glyph.verticalShift;
    }

    // Determine if this is CJK bold (uses stroke rendering)
    const charCode = glyph.char.charCodeAt(0);
    // WPS FangSong bold: multi-pass offset rendering (doc_canvas_manager line 1394)
    const isFangSong = isFangSongFont(fontFamily);
    const isCJKBoldChar = effectiveBold && isCJKChar(charCode) && !isFangSong;
    const isFangSongBoldChar = effectiveBold && isFangSong;

    const underlineType = glyph.underlineType ?? (glyph.underline ? 1 : 0);
    const underlineColor = glyph.underlineColor ?? glyph.color;
    const highlightColor = glyph.highlightColor;
    const characterScale = glyph.characterScale;

    // WPS separates normal and RTL text into different buffers (fillNormal vs fillRTL).
    // We break batches on bidi direction change to match.
    const isRTLGlyph = ((glyph.bidiLevel ?? 0) & 1) === 1;

    if (current &&
        current.fontFamily === fontFamily &&
        current.fontSizePx === fontSizePx &&
        current.fontWeight === fontWeight &&
        current.fontStyle === fontStyle &&
        current.fill === fill &&
        current.scriptPos === scriptPos &&
        Math.abs(current.measureAscent - measureAscent) < 0.01 &&
        Math.abs(current.measureDescent - measureDescent) < 0.01 &&
        Math.abs(current.yPositions[0]! - yPx) < 0.01 &&
        current.underline === !!glyph.underline &&
        current.underlineType === underlineType &&
        current.underlineColor === underlineColor &&
        current.strike === !!glyph.strike &&
        current.doubleStrike === !!glyph.doubleStrike &&
        current.isCJKBold === isCJKBoldChar &&
        current.highlightColor === highlightColor &&
        current.characterScale === characterScale &&
        current.emphasisType === (glyph.emphasisType ?? 0) &&
        current.eastAsiaLanguage === glyph.eastAsiaLanguage &&
        current.shadow === !!glyph.shadow &&
        current.outLine === !!glyph.outLine &&
        current.emboss === !!glyph.emboss &&
        current.imprint === !!glyph.imprint &&
        current.revisionType === (glyph.revisionType ?? null) &&
        current.revisionAuthor === (glyph.revisionAuthor ?? null) &&
        current.isFangSongBold === isFangSongBoldChar &&
        current.charBorderType === (glyph.charBorderType ?? 0) &&
        current.charBorderColor === (glyph.charBorderColor ?? null) &&
        current.charBorderSize === (glyph.charBorderSize ?? 0) &&
        current.shadingColor === glyph.shadingColor &&
        sameShadingPattern(current.shadingPattern, glyph.shadingPattern) &&
        current.isRTL === isRTLGlyph) {
      current.chars.push(glyph.char);
      current.xPositions.push(xPx);
      current.yPositions.push(yPx);
      current.widths.push(renderGlyph.width);
    } else {
      current = {
        fontFamily,
        fontSizePx,
        fontWeight,
        fontStyle,
        fill,
        scriptPos,
        measureAscent,
        measureDescent,
        chars: [glyph.char],
        xPositions: [xPx],
        yPositions: [yPx],
        widths: [renderGlyph.width],
        underline: !!glyph.underline,
        underlineType,
        underlineColor,
        strike: !!glyph.strike,
        doubleStrike: !!glyph.doubleStrike,
        isCJKBold: isCJKBoldChar,
        highlightColor,
        characterScale,
        emphasisType: glyph.emphasisType ?? 0,
        eastAsiaLanguage: glyph.eastAsiaLanguage,
        shadow: !!glyph.shadow,
        outLine: !!glyph.outLine,
        emboss: !!glyph.emboss,
        imprint: !!glyph.imprint,
        revisionType: glyph.revisionType ?? null,
        revisionAuthor: glyph.revisionAuthor ?? null,
        isFangSongBold: isFangSongBoldChar,
        charBorderType: glyph.charBorderType ?? 0,
        charBorderColor: glyph.charBorderColor ?? null,
        charBorderSize: glyph.charBorderSize ?? 0,
        shadingColor: glyph.shadingColor,
        shadingPattern: glyph.shadingPattern,
        isRTL: isRTLGlyph,
        lineTop: line.rect.top,
        lineBottom: line.rect.top + line.rect.height,
        lineBaseline: line.rect.top + (line.renderBaselineOverride ?? line.baseline),
        lineDescent: line.descent,
        isFixedSpacing: !!line.isFixedSpacing,
      };
      rawRuns.push(current);
    }
  }

  const runs: TextRun[] = [];
  for (const run of rawRuns) {
    if (run.underline) {
      runs.push(...splitTrailingWhitespaceSegment(run));
    } else {
      runs.push(run);
    }
  }

  return runs;
}

/** Get run extent: leftmost X and rightmost X + last char width. */
export function getRunExtent(run: TextRun): { x1: number; x2: number } {
  const x1 = run.xPositions[0]!;
  const lastIdx = run.xPositions.length - 1;
  const x2 = run.xPositions[lastIdx]! + run.widths[lastIdx]!;
  return { x1, x2 };
}
