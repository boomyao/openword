import type { LayoutLine } from "../types";

type PageBottomLine = Pick<LayoutLine, "baseline" | "ascent" | "descent" | "rect" | "isFixedSpacing">;

/**
 * WPS app-ready-common line 79665 `getPageBottomAdjHeight`:
 * - exact/fixed line spacing uses the full line box height
 * - auto/atLeast spacing uses the text bottom relative to the baseline
 */
export function getPageBottomAdjHeight(line: PageBottomLine): number {
  if (line.isFixedSpacing) {
    return line.rect.height;
  }
  const textHeight = line.ascent + line.descent;
  return line.baseline + textHeight - line.ascent;
}

export function getPageBottomAdjBottom(line: PageBottomLine): number {
  return line.rect.top + getPageBottomAdjHeight(line);
}
