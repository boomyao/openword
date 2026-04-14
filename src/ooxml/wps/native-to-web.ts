/**
 * Conversion layer: WPS Native format → WPS Web SDK format.
 *
 * The DOCX importer (reverse-engineered from the WPS desktop binary) produces
 * data in the native client's conventions.  The Web SDK expects a slightly
 * different encoding for some values.  This module bridges the gap.
 *
 * Known differences (native → web):
 * ┌─────────────────────┬────────────────┬────────────────┐
 * │ Field               │ Native (desktop)│ Web SDK        │
 * ├─────────────────────┼────────────────┼────────────────┤
 * │ fontSizeNormal / Cs │ half-points    │ twips (×10)    │
 * └─────────────────────┴────────────────┴────────────────┘
 *
 * All other numeric values (margins, indents, spacing, line-spacing, page
 * dimensions) are already in twips in both formats.
 */

import type {
  WpsDocumentOutput,
  WpsChpxPropBag,
} from "./types";

// ---------------------------------------------------------------------------
// Unit conversion helpers
// ---------------------------------------------------------------------------

/** Convert font size from OOXML half-points to WPS Web SDK twips. */
function halfPointsToTwips(halfPts: number): number {
  return halfPts * 10;
}

// ---------------------------------------------------------------------------
// Prop bag transforms
// ---------------------------------------------------------------------------

/** Apply native→web conversions to a chpx property bag (mutates in place). */
function transformChpx(bag: Partial<WpsChpxPropBag>): void {
  if (bag.fontSizeNormal !== undefined) {
    bag.fontSizeNormal = halfPointsToTwips(bag.fontSizeNormal);
  }
  if (bag.fontSizeCs !== undefined) {
    bag.fontSizeCs = halfPointsToTwips(bag.fontSizeCs);
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Transform a WpsDocumentOutput from native format to Web SDK format.
 *
 * Mutates the output in place and returns it for chaining convenience.
 */
export function transformNativeToWeb(output: WpsDocumentOutput): WpsDocumentOutput {
  // 1. chpxRuns in text content
  for (const run of output.textContent.chpxRuns) {
    transformChpx(run.prop);
  }

  // 2. Style definitions (props.chpx)
  for (const style of output.document.styleSheet) {
    if (style.props?.chpx) {
      transformChpx(style.props.chpx);
    }
  }

  // 3. Numbering level definitions (chpx)
  for (const entry of output.document.autoNumbers.autoNums) {
    for (const level of entry.autoNum.levels) {
      if (level.chpx) {
        transformChpx(level.chpx);
      }
    }
  }

  // 4. docDefault rPrDefault chpx (w:docDefaults/w:rPrDefault/w:rPr)
  if (output.document.docDefaultChpx) {
    transformChpx(output.document.docDefaultChpx);
  }

  return output;
}
