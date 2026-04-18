/**
 * Line spacing & baseline calculation — matches WPS cd3d module.
 *
 * WPS line spacing system (from doc_viewupdater lines 2143-2254):
 *   - "auto" (proportional): value in 240ths. 240 = single, 480 = double.
 *   - "exact": fixed height = value / 15 (twips → CSS px).
 *   - "atLeast": minimum height = max(naturalHeight, value / 15).
 *
 * WPS baseline alignment (from calcBaseLinePos, 7 modes):
 *   - Top (default): baseline = maxAscent
 *   - Middle: baseline = maxAscent + 0.5 * (lineHeight - charHeight)
 *   - Bottom: baseline = maxAscent + 0.8 * (lineHeight - charHeight)
 *   - FixedTop: baseline = 0.2 * lineHeight
 *   - FixedMiddle: baseline = 0.5 * lineHeight
 *   - FixedBottom: baseline = 0.8 * lineHeight
 *   - MinBottom: baseline = maxAscent + (lineHeight - charHeight)
 *
 * All values in CSS px.
 */

import type { WpsLineSpacing } from "../../ooxml/wps/types";
import { twipsToPixels } from "../types";

const DEFAULT_LINE_SPACING: WpsLineSpacing = {
  rule: "auto",
  value: 240,
};

/** WPS baseline alignment modes (Typo_ca* constants). */
export const enum BaselineAlign {
  Top = 0,
  Middle = 2,
  Bottom = 3,
  FixedTop = 4,
  FixedMiddle = 5,
  FixedBottom = 6,
  MinBottom = 7,
}

/**
 * Calculate the final line height based on spacing settings.
 *
 * @param gridHeightTw - Optional grid height in twips (from section.grid.height).
 *   When provided and > 0, auto line spacing snaps to grid units.
 *   WPS (app-ready-common line 79637): gridHeight > 0 → height = gridHeight * (value/240)
 * @param baseHeight - Optional text-only height (excludes inline images).
 *   WPS formula: height = maxCharHeight + baseHeight * (spacing/240 - 1)
 *   When undefined, falls back to naturalHeight (equivalent for text-only lines).
 */
export function resolveLineHeight(
  spacing: WpsLineSpacing | undefined | null,
  naturalHeight: number,
  gridHeightTw?: number,
  baseHeight?: number,
): number {
  const effectiveSpacing = spacing?.value !== undefined ? spacing : DEFAULT_LINE_SPACING;

  switch (effectiveSpacing.rule) {
    case "auto": {
      const lineSpacingScale = effectiveSpacing.value / 240;
      // WPS grid-aligned auto spacing (line 79637):
      // If grid enabled and gridHeight > 0: height = gridHeightPx * (value / 240)
      if (gridHeightTw && gridHeightTw > 0) {
        const gridHeightPx = twipsToPixels(gridHeightTw);
        return gridHeightPx * lineSpacingScale;
      }
      // WPS formula (app-ready-common line 79637):
      //   240 (single): height = maxCharHeight
      //   Other: height = maxCharHeight + baseHeight * (value/240 - 1)
      if (effectiveSpacing.value === 240) return naturalHeight;
      const textBaseHeight = baseHeight ?? naturalHeight;
      return naturalHeight + textBaseHeight * (lineSpacingScale - 1);
    }
    case "exact": {
      return twipsToPixels(effectiveSpacing.value);
    }
    case "atLeast": {
      const minHeightPx = twipsToPixels(effectiveSpacing.value);
      return Math.max(naturalHeight, minHeightPx);
    }
    default:
      return naturalHeight;
  }
}

/**
 * Snap a line height to grid units.
 * WPS updateChannelByAlignGrid (app-ready-common line 79650):
 *   r = ceil(maxCharHeight / (gridHeightPx * lineSpacingScale));
 *   return gridHeightPx * r * lineSpacingScale
 */
export function snapToGrid(height: number, gridHeightTw: number, lineSpacingScale: number = 1): number {
  if (gridHeightTw <= 0) return height;
  const gridHeightPx = twipsToPixels(gridHeightTw);
  if (gridHeightPx <= 0) return height;
  const scaledGridHeightPx = gridHeightPx * lineSpacingScale;
  if (scaledGridHeightPx <= 0) return height;
  const r = Math.ceil(height / scaledGridHeightPx);
  return scaledGridHeightPx * r;
}

/**
 * Resolve vertAlignMode string from textAlign papx value.
 * WPS (module 64899): auto/0 → "alphabetic" (non-transposed), explicit → "top"/"middle"/"bottom"/"alphabetic".
 */
function resolveVertAlignMode(textAlign: number): string {
  switch (textAlign) {
    case 1: return "top";
    case 2: return "middle";
    case 3: return "bottom";
    case 4: return "alphabetic";
    default: return "alphabetic"; // 0 = auto → "alphabetic" for non-transposed
  }
}

/**
 * Determine baseline alignment mode from line spacing rule and textAlign.
 *
 * WPS Web SDK logic (app-ready-common lines 79575-79640):
 *   - exact: Fixed variants based on vertAlignMode (default → FixedBottom)
 *   - atLeast: always MinBottom
 *   - auto (web mode): always Middle
 *   - no spacing + bNeedSetAlign: Fixed variants based on vertAlignMode
 */
export function getBaselineAlign(
  spacing: WpsLineSpacing | undefined | null,
  textAlign: number = 0,
): BaselineAlign {
  const vam = resolveVertAlignMode(textAlign);

  if (spacing?.value === undefined) {
    // When no paragraph line-spacing is materialized, WPS keeps the initial
    // channel alignment derived from vertAlignMode instead of forcing the web
    // auto-spacing Middle path.
    return vam === "middle" ? BaselineAlign.FixedMiddle
      : vam === "top" ? BaselineAlign.FixedTop
      : BaselineAlign.FixedBottom;
  }

  switch (spacing.rule) {
    case "auto":
      // WPS Web mode: always Middle (line 79637: window.APP.isWebMode() override)
      return BaselineAlign.Middle;

    case "exact":
      // WPS getChannelAlignByVertAlign (line 79616): Fixed variants based on vertAlignMode
      return vam === "middle" ? BaselineAlign.FixedMiddle
        : vam === "top" ? BaselineAlign.FixedTop
        : BaselineAlign.FixedBottom;

    case "atLeast":
      // WPS (line 79628): always MinBottom
      return BaselineAlign.MinBottom;

    default:
      return vam === "middle" ? BaselineAlign.FixedMiddle
        : vam === "top" ? BaselineAlign.FixedTop
        : BaselineAlign.FixedBottom;
  }
}

/**
 * Calculate baseline position within a line.
 * Matches WPS calcBaseLinePos (doc_viewupdater lines 2222-2254).
 *
 * @param align - Baseline alignment mode
 * @param lineHeight - Total line height (CSS px)
 * @param maxAscent - Maximum ascent of chars in line (CSS px)
 * @param maxDescent - Maximum descent of chars in line (CSS px)
 * @returns Baseline offset from line top (CSS px)
 */
export function calcBaselinePos(
  align: BaselineAlign,
  lineHeight: number,
  maxAscent: number,
  maxDescent: number,
): number {
  const charHeight = maxAscent + maxDescent;

  switch (align) {
    case BaselineAlign.Top:
      return maxAscent;

    case BaselineAlign.Middle:
      return maxAscent + 0.5 * (lineHeight - charHeight);

    case BaselineAlign.Bottom:
      return maxAscent + 0.8 * (lineHeight - charHeight);

    case BaselineAlign.FixedTop:
      return 0.2 * lineHeight;

    case BaselineAlign.FixedMiddle:
      return 0.5 * lineHeight;

    case BaselineAlign.FixedBottom:
      return 0.8 * lineHeight;

    case BaselineAlign.MinBottom:
      return maxAscent + (lineHeight - charHeight);

    default:
      return maxAscent;
  }
}

/**
 * Legacy compatibility: returns extra height to add.
 */
export function resolveLineSpacing(
  spacing: WpsLineSpacing | undefined | null,
  naturalHeight: number,
): number {
  const targetHeight = resolveLineHeight(spacing, naturalHeight);
  return Math.max(0, targetHeight - naturalHeight);
}
