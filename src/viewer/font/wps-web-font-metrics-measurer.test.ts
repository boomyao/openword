import { expect, test } from "bun:test";

import {
  compensateBallotBoxAdvanceWidth,
  compensateHostedRegularMetrics,
  compensateRequestedSongMetrics,
  compensateSyntheticBoldCjkAdvanceWidth,
  compensateSyntheticItalicFallbackMetrics,
  compensateSyntheticBoldFallbackMetrics,
  deriveAdjustedWpsMetrics,
  deriveWpsScriptScale,
  deriveWpsTextMeasure,
  mapCodePointToGlyphIndex,
  resolvePreferredSystemSongFallbackMetrics,
  WpsWebFontMetricsMeasurer,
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

test("compensateSyntheticBoldFallbackMetrics rebalances serif CJK fallback baselines", () => {
  const compensated = compensateSyntheticBoldFallbackMetrics(
    {
      ascent: 23.52,
      descent: 7.68,
      height: 31.2,
      measureAscent: 19.92,
      measureDescent: 4.08,
      external: 3.6,
      emSize: 1000,
    },
    {
      family: "汉仪仿宋KW",
      sizePx: 24,
      bold: true,
      italic: false,
    },
    {
      remoteFamily: "汉仪仿宋KW",
      requestedStyle: "bold",
      resolvedStyle: "regular",
    },
  );

  expect(compensated.ascent).toBeCloseTo(24.2736, 4);
  expect(compensated.descent).toBeCloseTo(6.9264, 4);
  expect(compensated.measureAscent).toBeCloseTo(20.6736, 4);
  expect(compensated.measureDescent).toBeCloseTo(3.3264, 4);
  expect(compensated.external).toBeCloseTo(3.6, 6);
});

test("compensateSyntheticBoldFallbackMetrics rebalances sans CJK fallback baselines", () => {
  const compensated = compensateSyntheticBoldFallbackMetrics(
    {
      ascent: 43.49333333333334,
      descent: 20.570666666666668,
      height: 64.064,
      measureAscent: 36.10133333333334,
      measureDescent: 13.178666666666668,
      external: 7.392,
      emSize: 1000,
    },
    {
      family: "汉仪旗黑KW 55S",
      sizePx: 37.333333333333336,
      bold: true,
      italic: false,
    },
    {
      remoteFamily: "汉仪旗黑KW 55S",
      requestedStyle: "bold",
      resolvedStyle: "regular",
    },
  );

  expect(compensated.ascent).toBeCloseTo(46.9589, 4);
  expect(compensated.descent).toBeCloseTo(17.1051, 4);
  expect(compensated.measureAscent).toBeCloseTo(39.5669, 4);
  expect(compensated.measureDescent).toBeCloseTo(9.7131, 4);
  expect(compensated.external).toBeCloseTo(7.392, 6);
});

test("compensateSyntheticBoldCjkAdvanceWidth widens hosted bold Song CJK advances", () => {
  const font = {
    family: "华文宋体",
    sizePx: 16,
    bold: true,
    italic: false,
  };
  const match = {
    remoteFamily: "华文宋体",
    requestedStyle: "bold" as const,
  };

  expect(compensateSyntheticBoldCjkAdvanceWidth(16, "投", font, match)).toBeCloseTo(16.02, 5);
  expect(compensateSyntheticBoldCjkAdvanceWidth(7, "A", font, match)).toBe(7);
});

test("resolvePreferredSystemSongFallbackMetrics uses system STSong metrics for synthetic bold hosted Song text", () => {
  const result = resolvePreferredSystemSongFallbackMetrics(
    {
      measureChar() {
        return 24;
      },
      getFontMetrics(font) {
        expect(font.family).toBe("STSong");
        return { ascent: 20.64, descent: 3.36 };
      },
    },
    {
      family: "华文宋体",
      sizePx: 24,
      bold: true,
      italic: false,
    },
    {
      remoteFamily: "华文宋体",
      requestedStyle: "bold",
      resolvedStyle: "regular",
    },
  );

  expect(result).toEqual({
    ascent: 20.64,
    descent: 3.36,
    height: 24,
    measureAscent: 20.64,
    measureDescent: 3.36,
    external: 0,
    emSize: 24,
  });
});

test("resolvePreferredSystemSongFallbackMetrics skips system STSong fallback for direct SimSun bold requests", () => {
  const result = resolvePreferredSystemSongFallbackMetrics(
    {
      measureChar() {
        return 24;
      },
      getFontMetrics() {
        throw new Error("should not read system fallback metrics");
      },
    },
    {
      family: "宋体",
      sizePx: 24,
      bold: true,
      italic: false,
    },
    {
      remoteFamily: "华文宋体",
      requestedStyle: "bold",
      resolvedStyle: "regular",
    },
  );

  expect(result).toBeUndefined();
});

test("compensateHostedRegularMetrics rebalances 华文宋体 regular baselines", () => {
  const compensated = compensateHostedRegularMetrics(
    {
      ascent: 21.930666666666667,
      descent: 9.130666666666666,
      height: 31.061333333333334,
      measureAscent: 18.346666666666668,
      measureDescent: 5.546666666666667,
      external: 3.584,
      emSize: 1000,
    },
    {
      family: "华文宋体",
      sizePx: 21.333333333333332,
      bold: false,
      italic: false,
    },
    {
      remoteFamily: "华文宋体",
      requestedStyle: "regular",
      resolvedStyle: "regular",
    },
  );

  expect(compensated.ascent).toBeCloseTo(23.1997, 3);
  expect(compensated.descent).toBeCloseTo(7.8616, 3);
  expect(compensated.measureAscent).toBeCloseTo(19.6157, 3);
  expect(compensated.measureDescent).toBeCloseTo(4.2776, 3);
  expect(compensated.external).toBeCloseTo(3.584, 6);
});

test("compensateRequestedSongMetrics compresses 华文宋体 metrics for SimSun regular text", () => {
  const compensated = compensateRequestedSongMetrics(
    {
      ascent: 21.930666666666667,
      descent: 9.130666666666666,
      height: 31.061333333333334,
      measureAscent: 18.346666666666668,
      measureDescent: 5.546666666666667,
      external: 3.584,
      emSize: 1000,
    },
    {
      family: "SimSun",
      sizePx: 21.333333333333332,
      bold: false,
      italic: false,
    },
    {
      remoteFamily: "华文宋体",
      requestedStyle: "regular",
      resolvedStyle: "regular",
    },
  );

  expect(compensated.measureAscent).toBeCloseTo(17.0833, 3);
  expect(compensated.measureDescent).toBeCloseTo(3.9167, 3);
  expect(compensated.external).toBeCloseTo(3.1667, 3);
  expect(compensated.ascent).toBeCloseTo(20.25, 3);
  expect(compensated.descent).toBeCloseTo(7.0833, 3);
  expect(compensated.height).toBeCloseTo(27.3333, 3);
});

test("compensateRequestedSongMetrics also compresses 华文宋体 metrics for SimSun bold requests rendered through regular hosted faces", () => {
  const compensated = compensateRequestedSongMetrics(
    {
      ascent: 30.168,
      descent: 12.008,
      height: 42.176,
      measureAscent: 25.312,
      measureDescent: 7.152,
      external: 4.856,
      emSize: 1000,
    },
    {
      family: "SimSun",
      sizePx: 29.333333333333332,
      bold: true,
      italic: false,
    },
    {
      remoteFamily: "华文宋体",
      requestedStyle: "bold",
      resolvedStyle: "regular",
    },
  );

  expect(compensated.height).toBeCloseTo(37.5833, 3);
  expect(compensated.ascent).toBeCloseTo(27.8438, 3);
  expect(compensated.descent).toBeCloseTo(9.7396, 3);
  expect(compensated.measureAscent).toBeCloseTo(23.4896, 3);
  expect(compensated.measureDescent).toBeCloseTo(5.3854, 3);
  expect(compensated.external).toBeCloseTo(4.3542, 3);
});

test("compensateRequestedSongMetrics recognizes 宋体 as the same requested Song profile", () => {
  const compensated = compensateRequestedSongMetrics(
    {
      ascent: 30.168,
      descent: 12.008,
      height: 42.176,
      measureAscent: 25.312,
      measureDescent: 7.152,
      external: 4.856,
      emSize: 1000,
    },
    {
      family: "宋体",
      sizePx: 29.333333333333332,
      bold: true,
      italic: false,
    },
    {
      remoteFamily: "华文宋体",
      requestedStyle: "bold",
      resolvedStyle: "regular",
    },
  );

  expect(compensated.height).toBeCloseTo(37.5833, 3);
  expect(compensated.ascent).toBeCloseTo(27.8438, 3);
  expect(compensated.descent).toBeCloseTo(9.7396, 3);
});

test("compensateRequestedSongMetrics does not compress 宋体 regular text by default", () => {
  const metrics = {
    ascent: 21.930666666666667,
    descent: 9.130666666666666,
    height: 31.061333333333334,
    measureAscent: 18.346666666666668,
    measureDescent: 5.546666666666667,
    external: 3.584,
    emSize: 1000,
  } as const;
  const compensated = compensateRequestedSongMetrics(
    metrics,
    {
      family: "宋体",
      sizePx: 21.333333333333332,
      bold: false,
      italic: false,
    },
    {
      remoteFamily: "华文宋体",
      requestedStyle: "regular",
      resolvedStyle: "regular",
    },
  );

  expect(compensated).toEqual(metrics);
});

test("compensateBallotBoxAdvanceWidth widens ballot box glyphs for hosted CJK serif faces", () => {
  expect(
    compensateBallotBoxAdvanceWidth(
      9.333333333333334,
      "☐",
      {
        family: "汉仪仿宋KW",
        sizePx: 18.666666666666668,
        bold: false,
        italic: false,
      },
      {
        remoteFamily: "汉仪仿宋KW",
        requestedStyle: "regular",
        resolvedStyle: "regular",
      },
    ),
  ).toBeCloseTo(15.5556, 4);

  expect(
    compensateBallotBoxAdvanceWidth(
      9.333333333333334,
      "□",
      {
        family: "汉仪仿宋KW",
        sizePx: 18.666666666666668,
        bold: false,
        italic: false,
      },
      {
        remoteFamily: "汉仪仿宋KW",
        requestedStyle: "regular",
        resolvedStyle: "regular",
      },
    ),
  ).toBeCloseTo(15.5556, 4);

  expect(
    compensateBallotBoxAdvanceWidth(
      9.333333333333334,
      "甲",
      {
        family: "汉仪仿宋KW",
        sizePx: 18.666666666666668,
        bold: false,
        italic: false,
      },
      {
        remoteFamily: "汉仪仿宋KW",
        requestedStyle: "regular",
        resolvedStyle: "regular",
      },
    ),
  ).toBeCloseTo(9.333333333333334, 6);
});

test("WpsWebFontMetricsMeasurer widens ballot box glyphs for local Founder Fangsong aliases", () => {
  const measurer = new WpsWebFontMetricsMeasurer({
    measureChar() {
      return 9.333333333333334;
    },
    getFontMetrics() {
      return { ascent: 8, descent: 2 };
    },
  });

  expect(
    measurer.measureChar("□", {
      family: "方正仿宋_GB2312",
      sizePx: 18.666666666666668,
      bold: false,
      italic: false,
    }),
  ).toBeCloseTo(15.5556, 4);
});

test("compensateSyntheticItalicFallbackMetrics rebalances 华文宋体 synthetic italic baselines", () => {
  const compensated = compensateSyntheticItalicFallbackMetrics(
    {
      ascent: 13.706666666666667,
      descent: 5.706666666666667,
      height: 19.413333333333334,
      measureAscent: 11.466666666666667,
      measureDescent: 3.466666666666667,
      external: 2.24,
      emSize: 1000,
    },
    {
      family: "华文宋体",
      sizePx: 13.333333333333334,
      bold: false,
      italic: true,
    },
    {
      remoteFamily: "华文宋体",
      requestedStyle: "italic",
      resolvedStyle: "regular",
    },
  );

  expect(compensated.ascent).toBeCloseTo(14.7367, 3);
  expect(compensated.descent).toBeCloseTo(4.6767, 3);
  expect(compensated.measureAscent).toBeCloseTo(12.4967, 3);
  expect(compensated.measureDescent).toBeCloseTo(2.4367, 3);
  expect(compensated.external).toBeCloseTo(2.24, 6);
});
