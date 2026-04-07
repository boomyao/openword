/**
 * Line spacing calculation.
 *
 * Word supports three line spacing rules:
 *   - "auto": proportional (value in 240ths of a line, 240 = single, 480 = double)
 *   - "exact": fixed height in twips
 *   - "atLeast": minimum height in twips
 *
 * Returns extra height to add beyond the natural ascent+descent height.
 */

import type { WpsLineSpacing } from "../../ooxml/wps/types";

/**
 * Calculate extra line height based on line spacing settings.
 *
 * @param spacing - The line spacing definition (rule + value)
 * @param naturalHeight - The natural line height (ascent + descent) in twips
 * @returns Extra twips to add to the line height
 */
export function resolveLineSpacing(
  spacing: WpsLineSpacing | undefined | null,
  naturalHeight: number,
): number {
  if (!spacing) {
    // Default: single spacing (no extra height, but Word adds ~15% leading)
    return Math.round(naturalHeight * 0.15);
  }

  switch (spacing.rule) {
    case "auto": {
      // Value is in 240ths of a line. 240 = single, 360 = 1.5, 480 = double
      const multiplier = spacing.value / 240;
      const targetHeight = naturalHeight * multiplier;
      return Math.max(0, targetHeight - naturalHeight);
    }

    case "exact": {
      // Fixed height in twips — the line height IS this value
      return Math.max(0, spacing.value - naturalHeight);
    }

    case "atLeast": {
      // Minimum height in twips — use natural height if larger
      if (spacing.value > naturalHeight) {
        return spacing.value - naturalHeight;
      }
      return 0;
    }

    default:
      return Math.round(naturalHeight * 0.15);
  }
}
