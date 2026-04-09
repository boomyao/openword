import { expect, test } from "bun:test";

import {
  deriveAdjustedWpsMetrics,
  deriveWpsScriptScale,
  deriveWpsTextMeasure,
  mapCodePointToGlyphIndex,
} from "./wps-web-font-metrics-measurer";

test("mapCodePointToGlyphIndex handles delta-only segments", () => {
  const cmap = {
    format: 4,
    glyph: [],
    seg: [
      [32, 127, -30, 0],
      [65535, 65535, 1, 0],
    ],
  };

  expect(mapCodePointToGlyphIndex(cmap, 32)).toBe(2);
  expect(mapCodePointToGlyphIndex(cmap, 65)).toBe(35);
  expect(mapCodePointToGlyphIndex(cmap, 127)).toBe(97);
});

test("mapCodePointToGlyphIndex handles glyph-array segments", () => {
  const cmap = {
    format: 4,
    glyph: [3, 4, 5, 6],
    seg: [
      [32, 35, 0, 1],
      [65535, 65535, 1, 0],
    ],
  };

  expect(mapCodePointToGlyphIndex(cmap, 32)).toBe(3);
  expect(mapCodePointToGlyphIndex(cmap, 33)).toBe(4);
  expect(mapCodePointToGlyphIndex(cmap, 35)).toBe(6);
});

test("mapCodePointToGlyphIndex returns zero for unsupported code points", () => {
  const cmap = {
    format: 4,
    glyph: [],
    seg: [[65535, 65535, 1, 0]],
  };

  expect(mapCodePointToGlyphIndex(cmap, 0x1f600)).toBe(0);
  expect(mapCodePointToGlyphIndex(cmap, 65)).toBe(0);
});

test("deriveWpsTextMeasure decodes packed OS/2 metrics for CJK faces", () => {
  const textMeasure = deriveWpsTextMeasure(
    1000,
    [997, 400, 100, 250, 833, -200, 0, 830, 170, 100, 427, 100, 833, 64, 2684355263],
    true,
  );

  expect(textMeasure).toEqual({
    tmAscent: 830,
    tmDescent: 170,
    tmEmSize: 1000,
    tmHeight: 1149.8,
  });

  const adjusted = deriveAdjustedWpsMetrics(textMeasure!, true);
  expect(adjusted.measureAscent).toBe(830);
  expect(adjusted.measureDescent).toBe(170);
  expect(adjusted.ascent).toBe(980);
  expect(adjusted.descent).toBe(320);
  expect(adjusted.height).toBe(1300);
  expect(adjusted.external).toBe(150);
});

test("deriveWpsTextMeasure keeps winAscent/winDescent even when typo metrics are present", () => {
  const textMeasure = deriveWpsTextMeasure(
    1000,
    [500, 400, 50, 150, 900, -300, 200, 800, 200, 0, 0, 0, 0, 128, 0, 0],
    false,
  );

  expect(textMeasure).toEqual({
    tmAscent: 800,
    tmDescent: 200,
    tmEmSize: 1000,
    tmHeight: 1000,
  });
});

test("deriveWpsScriptScale follows WPS OS/2-based script sizing", () => {
  const os2 = [128, 400, 11, 64, 218, -38, 38, 223, 70, 128, 16, 128, 128, 64, 1];

  expect(deriveWpsScriptScale(256, os2, true)).toBe(0.5);
  expect(deriveWpsScriptScale(256, os2, false)).toBe(0.5);

  const fallbackOs2 = [997, 400, 100, 250, 833, -200, 0, 830, 170, 100, 427, 100, 833, 64, 2684355263];
  expect(deriveWpsScriptScale(1000, fallbackOs2, true)).toBe(0.6);
  expect(deriveWpsScriptScale(1000, fallbackOs2, false)).toBeUndefined();
});
