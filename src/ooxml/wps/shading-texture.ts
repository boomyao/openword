/**
 * WPS shading texture system (modules 6e69, 8d4b, doc_canvas_manager gs/vs).
 *
 * Handles paragraph, character, and cell shading with 53 bitmap patterns.
 * Each pattern is an 8x8 pixel bitmask where 1-bits use the background color
 * and 0-bits use the foreground color.
 *
 * WPS rendering logic (module aca5 function U):
 *   texture < 0       → solid fill with backColor
 *   texture == CLEAR   → backColor (skip white for papx)
 *   texture == 100PER  → solid fill with foreground color
 *   other textures     → SVG pattern (8x8 bitmap)
 */

// ---------------------------------------------------------------------------
// WPS Texture Type Enum (module 6e69)
// ---------------------------------------------------------------------------

export const SHD_TEXTURE = {
  CLEAR: 0,
  "100PER": 1,
  BASE: 2,
  Horizontal: 3,
  Vertical: 4,
  ForwardDiagonal: 5,
  BackwardDiagonal: 6,
  Cross: 7,
  DiagonalCross: 8,
  "5PER": 9,
  "10PER": 10,
  "20PER": 11,
  "25Per": 12,
  "30Per": 13,
  "40Per": 14,
  "50Per": 15,
  "60Per": 16,
  "70Per": 17,
  "75PER": 18,
  "80PER": 19,
  "90PER": 20,
  LightForwardDiagonal: 21,
  LightBackwardDiagonal: 22,
  DarkForwardDiagonal: 23,
  DarkBackwardDiagonal: 24,
  WideForwardDiagonal: 25,
  WideBackwardDiagonal: 26,
  LightVertical: 27,
  LightHorizontal: 28,
  NarrowVertical: 29,
  NarrowHorizontal: 30,
  DarkVertical: 31,
  DarkHorizontal: 32,
  DashedForwardDiagonal: 33,
  DashedBackwardDiagonal: 34,
  DashedHorizontal: 35,
  DashedVertical: 36,
  SmallConfetti: 37,
  LargeConfetti: 38,
  ZigZag: 39,
  Wave: 40,
  DiagonalBrick: 41,
  HorizontalBrick: 42,
  Weave: 43,
  Plaid: 44,
  Divot: 45,
  DottedGrid: 46,
  DottedDiamond: 47,
  Shingle: 48,
  Trellis: 49,
  Sphere: 50,
  SmallGrid: 51,
  SmallCheckerBoard: 52,
  LargeCheckerBoard: 53,
  OutlinedDiamond: 54,
  SolidDiamond: 55,
} as const;

// ---------------------------------------------------------------------------
// OOXML w:shd val → WPS texture type mapping
// ---------------------------------------------------------------------------

export const OOXML_SHD_VAL_MAP: Record<string, number> = {
  nil: -1,
  clear: SHD_TEXTURE.CLEAR,
  solid: SHD_TEXTURE["100PER"],
  horzStripe: SHD_TEXTURE.Horizontal,
  vertStripe: SHD_TEXTURE.Vertical,
  fwdDiagStripe: SHD_TEXTURE.ForwardDiagonal,
  reverseDiagStripe: SHD_TEXTURE.BackwardDiagonal,
  horzCross: SHD_TEXTURE.Cross,
  diagCross: SHD_TEXTURE.DiagonalCross,
  pct5: SHD_TEXTURE["5PER"],
  pct10: SHD_TEXTURE["10PER"],
  pct12Pt5: 56,  // alias → normalized to 10PER
  pct15: 57,     // alias → normalized to 10PER
  pct20: SHD_TEXTURE["20PER"],
  pct25: SHD_TEXTURE["25Per"],
  pct30: SHD_TEXTURE["30Per"],
  pct35: 58,     // alias → normalized to 30Per
  pct37Pt5: 59,  // alias → normalized to 40Per
  pct40: SHD_TEXTURE["40Per"],
  pct45: 60,     // alias → normalized to 40Per
  pct50: SHD_TEXTURE["50Per"],
  pct55: 61,     // alias → normalized to 50Per
  pct60: SHD_TEXTURE["60Per"],
  pct62Pt5: 62,  // alias → normalized to 60Per
  pct65: 63,     // alias → normalized to 60Per
  pct70: SHD_TEXTURE["70Per"],
  pct75: SHD_TEXTURE["75PER"],
  pct80: SHD_TEXTURE["80PER"],
  pct85: 64,     // alias → normalized to 80PER
  pct87Pt5: 65,  // alias → normalized to 80PER
  pct90: SHD_TEXTURE["90PER"],
  pct95: 66,     // alias → normalized to 90PER
  thinHorzStripe: SHD_TEXTURE.LightHorizontal,
  thinVertStripe: SHD_TEXTURE.LightVertical,
  thinFwdDiagStripe: SHD_TEXTURE.LightForwardDiagonal,
  thinReverseDiagStripe: SHD_TEXTURE.LightBackwardDiagonal,
  thinHorzCross: SHD_TEXTURE.SmallGrid,
  thinDiagCross: SHD_TEXTURE.DottedDiamond,
  dkHorzStripe: SHD_TEXTURE.DarkHorizontal,
  dkVertStripe: SHD_TEXTURE.DarkVertical,
  dkFwdDiagStripe: SHD_TEXTURE.DarkForwardDiagonal,
  dkReverseDiagStripe: SHD_TEXTURE.DarkBackwardDiagonal,
  dkHorzCross: SHD_TEXTURE.NarrowHorizontal,
  dkDiagCross: SHD_TEXTURE.DottedGrid,
};

// ---------------------------------------------------------------------------
// Texture normalization (WPS module 8d4b)
//
// 1. Round fractional percentages to nearest standard
// 2. For white-bg/black-fg: convert percentage to solid gray
// ---------------------------------------------------------------------------

/** Normalize texture per WPS module 8d4b. Returns { back, fill, texture }. */
export function normalizeShading(
  back: string,
  fill: string,
  texture: number,
): { back: string; fill: string; texture: number } {
  // Step 1: round fractional percentages to nearest standard
  switch (texture) {
    case 56: case 57:       // 12.5%, 15% → 10%
      texture = SHD_TEXTURE["10PER"]; break;
    case 58:                // 35% → 30%
      texture = SHD_TEXTURE["30Per"]; break;
    case 59: case 60:       // 37.5%, 45% → 40%
      texture = SHD_TEXTURE["40Per"]; break;
    case 61:                // 55% → 50%
      texture = SHD_TEXTURE["50Per"]; break;
    case 62: case 63:       // 62.5%, 65% → 60%
      texture = SHD_TEXTURE["60Per"]; break;
    case 64: case 65:       // 85%, 87.5% → 80%
      texture = SHD_TEXTURE["80PER"]; break;
    case 66:                // 95% → 90%
      texture = SHD_TEXTURE["90PER"]; break;
  }

  // Step 2: for default white bg / black fg, convert percentage to solid gray
  const backLower = back.toLowerCase();
  const fillLower = fill.toLowerCase();
  if (backLower === "#ffffff" && fillLower === "#000000") {
    switch (texture) {
      case SHD_TEXTURE["5PER"]:   fill = "#F2F2F2"; texture = SHD_TEXTURE["100PER"]; break;
      case SHD_TEXTURE["10PER"]:  fill = "#E5E5E5"; texture = SHD_TEXTURE["100PER"]; break;
      case SHD_TEXTURE["20PER"]:  fill = "#CCCCCC"; texture = SHD_TEXTURE["100PER"]; break;
      case SHD_TEXTURE["25Per"]:  fill = "#BFBFBF"; texture = SHD_TEXTURE["100PER"]; break;
      case SHD_TEXTURE["30Per"]:  fill = "#B3B3B3"; texture = SHD_TEXTURE["100PER"]; break;
      case SHD_TEXTURE["40Per"]:  fill = "#999999"; texture = SHD_TEXTURE["100PER"]; break;
      case SHD_TEXTURE["50Per"]:  fill = "#808080"; texture = SHD_TEXTURE["100PER"]; break;
      case SHD_TEXTURE["60Per"]:  fill = "#666666"; texture = SHD_TEXTURE["100PER"]; break;
      case SHD_TEXTURE["70Per"]:  fill = "#4C4C4C"; texture = SHD_TEXTURE["100PER"]; break;
      case SHD_TEXTURE["75PER"]:  fill = "#404040"; texture = SHD_TEXTURE["100PER"]; break;
      case SHD_TEXTURE["80PER"]:  fill = "#333333"; texture = SHD_TEXTURE["100PER"]; break;
      case SHD_TEXTURE["90PER"]:  fill = "#1A1A1A"; texture = SHD_TEXTURE["100PER"]; break;
    }
  }

  return { back, fill, texture };
}

// ---------------------------------------------------------------------------
// Resolve shading to a single effective fill color (for solid cases)
// Returns: { color, isPattern, texture, patternBack, patternFill } | null
// ---------------------------------------------------------------------------

export interface ResolvedShading {
  /** For solid fills: the CSS color. For patterns: undefined. */
  color?: string;
  /** True if a pattern is needed (non-solid, non-clear). */
  isPattern: boolean;
  /** WPS texture type (for pattern rendering). */
  texture: number;
  /** Background color for pattern. */
  patternBack: string;
  /** Foreground/pattern color. */
  patternFill: string;
}

/**
 * Resolve shading properties to rendering info.
 * @param fillColor  OOXML fill attribute (= WPS backColor)
 * @param backColor  OOXML color attribute (= WPS foreground/fill color)
 * @param texture    WPS texture type (from OOXML_SHD_VAL_MAP)
 * @param isPapx     Whether this is paragraph-level shading (affects CLEAR skip)
 */
export function resolveShading(
  fillColor: string | undefined,
  backColor: string | undefined,
  texture: number | undefined,
  isPapx: boolean,
): ResolvedShading | null {
  const back = fillColor ?? "#ffffff";
  const fill = backColor ?? "#000000";
  const tex = texture ?? SHD_TEXTURE.CLEAR;

  if (tex < 0) {
    // nil: solid fill with background color
    return back ? { color: back, isPattern: false, texture: tex, patternBack: back, patternFill: fill } : null;
  }

  const norm = normalizeShading(back, fill, tex);

  if (norm.texture === SHD_TEXTURE.CLEAR) {
    // CLEAR: use background color
    if (isPapx && (norm.back.toLowerCase() === "#ffffff")) return null;
    return { color: norm.back, isPattern: false, texture: norm.texture, patternBack: norm.back, patternFill: norm.fill };
  }

  if (norm.texture === SHD_TEXTURE["100PER"]) {
    // 100%: solid fill with foreground color
    return { color: norm.fill, isPattern: false, texture: norm.texture, patternBack: norm.back, patternFill: norm.fill };
  }

  // Other texture: needs pattern rendering
  return { isPattern: true, texture: norm.texture, patternBack: norm.back, patternFill: norm.fill };
}

// ---------------------------------------------------------------------------
// 8×8 bitmap pattern data (from WPS doc_canvas_manager `fs` array)
// ---------------------------------------------------------------------------

/**
 * Mapping from WPS texture type → index in PATTERN_BITMASKS.
 * -2 = 100PER (solid fill), -1 = CLEAR (skip).
 * Values 0-52 are indices into the bitmask array.
 */
const TEXTURE_TO_BITMASK: Record<number, number> = {
  [SHD_TEXTURE.CLEAR]: -1,
  [SHD_TEXTURE["100PER"]]: -2,
  [SHD_TEXTURE.Horizontal]: 0,
  [SHD_TEXTURE.Vertical]: 1,
  [SHD_TEXTURE.ForwardDiagonal]: 2,
  [SHD_TEXTURE.BackwardDiagonal]: 3,
  [SHD_TEXTURE.Cross]: 4,
  [SHD_TEXTURE.DiagonalCross]: 5,
  [SHD_TEXTURE["5PER"]]: 6,
  [SHD_TEXTURE["10PER"]]: 7,
  [SHD_TEXTURE["20PER"]]: 8,
  [SHD_TEXTURE["25Per"]]: 9,
  [SHD_TEXTURE["30Per"]]: 10,
  [SHD_TEXTURE["40Per"]]: 11,
  [SHD_TEXTURE["50Per"]]: 12,
  [SHD_TEXTURE["60Per"]]: 13,
  [SHD_TEXTURE["70Per"]]: 14,
  [SHD_TEXTURE["75PER"]]: 15,
  [SHD_TEXTURE["80PER"]]: 16,
  [SHD_TEXTURE["90PER"]]: 17,
  [SHD_TEXTURE.LightForwardDiagonal]: 18,
  [SHD_TEXTURE.LightBackwardDiagonal]: 19,
  [SHD_TEXTURE.DarkForwardDiagonal]: 20,
  [SHD_TEXTURE.DarkBackwardDiagonal]: 21,
  [SHD_TEXTURE.WideForwardDiagonal]: 22,
  [SHD_TEXTURE.WideBackwardDiagonal]: 23,
  [SHD_TEXTURE.LightVertical]: 24,
  [SHD_TEXTURE.LightHorizontal]: 25,
  [SHD_TEXTURE.NarrowVertical]: 26,
  [SHD_TEXTURE.NarrowHorizontal]: 27,
  [SHD_TEXTURE.DarkVertical]: 28,
  [SHD_TEXTURE.DarkHorizontal]: 29,
  [SHD_TEXTURE.DashedForwardDiagonal]: 30,
  [SHD_TEXTURE.DashedBackwardDiagonal]: 31,
  [SHD_TEXTURE.DashedHorizontal]: 32,
  [SHD_TEXTURE.DashedVertical]: 33,
  [SHD_TEXTURE.SmallConfetti]: 34,
  [SHD_TEXTURE.LargeConfetti]: 35,
  [SHD_TEXTURE.ZigZag]: 36,
  [SHD_TEXTURE.Wave]: 37,
  [SHD_TEXTURE.DiagonalBrick]: 38,
  [SHD_TEXTURE.HorizontalBrick]: 39,
  [SHD_TEXTURE.Weave]: 40,
  [SHD_TEXTURE.Plaid]: 41,
  [SHD_TEXTURE.Divot]: 42,
  [SHD_TEXTURE.DottedGrid]: 43,
  [SHD_TEXTURE.DottedDiamond]: 44,
  [SHD_TEXTURE.Shingle]: 45,
  [SHD_TEXTURE.Trellis]: 46,
  [SHD_TEXTURE.Sphere]: 47,
  [SHD_TEXTURE.SmallGrid]: 48,
  [SHD_TEXTURE.SmallCheckerBoard]: 49,
  [SHD_TEXTURE.LargeCheckerBoard]: 50,
  [SHD_TEXTURE.OutlinedDiamond]: 51,
  [SHD_TEXTURE.SolidDiamond]: 52,
};

/**
 * 8×8 bitmask patterns (WPS doc_canvas_manager `fs` array).
 * Each row is 8 bits packed into a byte. Bit 1 = background color, bit 0 = foreground color.
 */
const PATTERN_BITMASKS: number[][] = [
  [255, 255, 255, 255, 255, 255, 255, 0],        // 0: Horizontal
  [127, 127, 127, 127, 127, 127, 127, 127],       // 1: Vertical
  [254, 253, 251, 247, 239, 223, 191, 127],        // 2: ForwardDiagonal
  [127, 191, 223, 239, 247, 251, 253, 254],        // 3: BackwardDiagonal
  [127, 127, 127, 127, 127, 127, 127, 0],          // 4: Cross
  [126, 189, 219, 231, 231, 219, 189, 126],        // 5: DiagonalCross
  [255, 255, 255, 247, 255, 255, 255, 127],        // 6: 5%
  [255, 247, 255, 127, 255, 247, 255, 127],        // 7: 10%
  [255, 221, 255, 119, 255, 221, 255, 119],        // 8: 20%
  [221, 119, 221, 119, 221, 119, 221, 119],        // 9: 25%
  [238, 85, 187, 85, 238, 85, 187, 85],            // 10: 30%  (actually ~37.5%)
  [234, 85, 170, 85, 174, 85, 170, 85],            // 11: 40%
  [170, 85, 170, 85, 170, 85, 170, 85],            // 12: 50%
  [170, 68, 170, 17, 170, 68, 170, 17],            // 13: 60%
  [34, 136, 34, 136, 34, 136, 34, 136],            // 14: 70%
  [0, 34, 0, 136, 0, 34, 0, 136],                  // 15: 75%
  [0, 1, 0, 16, 0, 1, 0, 16],                      // 16: 80%
  [128, 0, 0, 0, 8, 0, 0, 0],                      // 17: 90%
  [238, 221, 187, 119, 238, 221, 187, 119],        // 18: LightForwardDiagonal
  [119, 187, 221, 238, 119, 187, 221, 238],        // 19: LightBackwardDiagonal
  [102, 204, 153, 51, 102, 204, 153, 51],          // 20: DarkForwardDiagonal
  [102, 51, 153, 204, 102, 51, 153, 204],          // 21: DarkBackwardDiagonal
  [124, 248, 241, 227, 199, 143, 31, 62],          // 22: WideForwardDiagonal
  [62, 31, 143, 199, 227, 241, 248, 124],          // 23: WideBackwardDiagonal
  [119, 119, 119, 119, 119, 119, 119, 119],        // 24: LightVertical
  [255, 255, 255, 0, 255, 255, 255, 0],            // 25: LightHorizontal
  [170, 170, 170, 170, 170, 170, 170, 170],        // 26: NarrowVertical
  [255, 0, 255, 0, 255, 0, 255, 0],                // 27: NarrowHorizontal
  [51, 51, 51, 51, 51, 51, 51, 51],                // 28: DarkVertical
  [255, 255, 0, 0, 255, 255, 0, 0],                // 29: DarkHorizontal
  [255, 255, 238, 221, 187, 119, 255, 255],        // 30: DashedForwardDiagonal
  [255, 255, 119, 187, 221, 238, 255, 255],        // 31: DashedBackwardDiagonal
  [255, 255, 255, 240, 255, 255, 255, 15],         // 32: DashedHorizontal
  [247, 247, 247, 247, 127, 127, 127, 127],        // 33: DashedVertical
  [251, 223, 254, 239, 253, 191, 247, 127],        // 34: SmallConfetti
  [114, 243, 63, 39, 228, 252, 207, 78],           // 35: LargeConfetti
  [231, 219, 189, 126, 231, 219, 189, 126],        // 36: ZigZag
  [63, 218, 231, 255, 63, 218, 231, 255],          // 37: Wave
  [126, 189, 219, 231, 247, 251, 253, 254],        // 38: DiagonalBrick
  [247, 247, 247, 0, 127, 127, 127, 0],            // 39: HorizontalBrick
  [174, 221, 235, 119, 186, 221, 171, 119],        // 40: Weave
  [15, 15, 15, 15, 170, 85, 170, 85],              // 41: Plaid
  [127, 254, 127, 255, 239, 247, 239, 255],        // 42: Divot
  [255, 221, 255, 247, 255, 221, 255, 127],        // 43: DottedGrid (fixed per WPS)
  [255, 127, 255, 127, 255, 127, 255, 85],         // 44: DottedDiamond
  [254, 254, 253, 243, 207, 183, 123, 252],        // 45: Shingle
  [102, 0, 153, 0, 102, 0, 153, 0],                // 46: Trellis
  [7, 7, 103, 136, 112, 112, 118, 136],            // 47: Sphere
  [119, 119, 119, 0, 119, 119, 119, 0],            // 48: SmallGrid
  [102, 153, 153, 102, 102, 153, 153, 102],        // 49: SmallCheckerBoard
  [240, 240, 240, 240, 15, 15, 15, 15],            // 50: LargeCheckerBoard
  [254, 125, 187, 215, 239, 215, 187, 125],        // 51: OutlinedDiamond
  [255, 239, 199, 131, 1, 131, 199, 239],          // 52: SolidDiamond
];

// ---------------------------------------------------------------------------
// SVG pattern generation
// ---------------------------------------------------------------------------

/**
 * Generate an SVG `<pattern>` + `<defs>` element for a shading texture.
 * Returns the pattern ID and SVG defs string.
 *
 * Uses 8x8 pixel grid: background color for 1-bits, foreground for 0-bits.
 * Rendered as individual 1x1 `<rect>` elements for foreground pixels on a
 * background `<rect>` fill.
 */
export function generateShadingPatternSvg(
  texture: number,
  backColor: string,
  fillColor: string,
): { patternId: string; defsSvg: string } | null {
  const bmIdx = TEXTURE_TO_BITMASK[texture];
  if (bmIdx === undefined || bmIdx < 0) return null;

  const bitmask = PATTERN_BITMASKS[bmIdx];
  if (!bitmask) return null;

  const backHex = backColor.startsWith("#") ? backColor : `#${backColor}`;
  const fillHex = fillColor.startsWith("#") ? fillColor : `#${fillColor}`;

  // Unique pattern ID
  const patternId = `shd_${texture}_${backHex.slice(1)}_${fillHex.slice(1)}`;

  // Build SVG: background rect + foreground pixels
  let rects = `<rect width="8" height="8" fill="${backHex}"/>`;
  for (let row = 0; row < 8; row++) {
    const rowBits = bitmask[row]!;
    for (let col = 0; col < 8; col++) {
      // WPS uses bit N of row byte: if bit is 0, use foreground color
      if (!(rowBits & (1 << col))) {
        rects += `<rect x="${col}" y="${row}" width="1" height="1" fill="${fillHex}"/>`;
      }
    }
  }

  const defsSvg =
    `<pattern id="${patternId}" patternUnits="userSpaceOnUse" width="8" height="8">` +
    rects +
    `</pattern>`;

  return { patternId, defsSvg };
}
