import { test, expect } from "bun:test";
import { FontServer } from "./font-server";
import { FontTableMeasurer } from "./font-table-measurer";
import { loadDefaultFontsFromDisk } from "./load-default-fonts";
import { EstimationFontMeasurer } from "../measurement/canvas-measurer";
import type { ResolvedFont } from "../types";

function makeFont(family: string, sizePx: number, opts?: { bold?: boolean; italic?: boolean }): ResolvedFont {
  return {
    family,
    sizePx,
    bold: opts?.bold ?? false,
    italic: opts?.italic ?? false,
  };
}

test("loadDefaultFontsFromDisk loads all fonts and aliases", async () => {
  const server = new FontServer();
  await loadDefaultFontsFromDisk(server);

  // Should have system + bundled fonts loaded
  const loaded = server.getLoadedFonts();
  expect(loaded.length).toBeGreaterThanOrEqual(8);

  // Aliases should work
  expect(server.hasFont("SimHei")).toBe(true);
  expect(server.hasFont("宋体")).toBe(true);
  expect(server.hasFont("Arial")).toBe(true);
  expect(server.hasFont("Times New Roman")).toBe(true);
  expect(server.hasFont("Courier New")).toBe(true);
  expect(server.hasFont("Calibri")).toBe(true);
  expect(server.hasFont("Microsoft YaHei")).toBe(true);
  expect(server.hasFont("楷体")).toBe(true);
  expect(server.hasFont("仿宋")).toBe(true);
});

test("FontTableMeasurer falls back to estimation for unknown fonts", async () => {
  const server = new FontServer();
  await loadDefaultFontsFromDisk(server);

  const fallback = new EstimationFontMeasurer();
  const measurer = new FontTableMeasurer(server, fallback);

  // Known font — uses font table
  const arialA = measurer.measureChar("A", makeFont("Arial", 16));
  expect(arialA).toBeGreaterThan(0);
  expect(arialA).toBeLessThan(16); // 'A' is less than 1em

  // Unknown font — falls back to estimation
  const unknownA = measurer.measureChar("A", makeFont("UnknownFont", 16));
  expect(unknownA).toBeGreaterThan(0);
});

test("FontTableMeasurer: CJK vs Western metrics at same size", async () => {
  const server = new FontServer();
  await loadDefaultFontsFromDisk(server);

  const fallback = new EstimationFontMeasurer();
  const measurer = new FontTableMeasurer(server, fallback);

  const sizePx = 14 / 0.75; // 14pt

  // CJK font (SimHei → Noto Sans SC)
  const cjkMetrics = measurer.getFontMetrics(makeFont("SimHei", sizePx));
  console.log(`SimHei 14pt: ascent=${cjkMetrics.ascent.toFixed(2)}, descent=${cjkMetrics.descent.toFixed(2)}`);
  expect(cjkMetrics.ascent).toBeGreaterThan(0);
  expect(cjkMetrics.descent).toBeGreaterThan(0);

  // Western font (Arial → Liberation Sans)
  const westMetrics = measurer.getFontMetrics(makeFont("Arial", sizePx));
  console.log(`Arial 14pt: ascent=${westMetrics.ascent.toFixed(2)}, descent=${westMetrics.descent.toFixed(2)}`);
  expect(westMetrics.ascent).toBeGreaterThan(0);

  // Both should have reasonable line height (ascent + descent > fontSize)
  expect(cjkMetrics.ascent + cjkMetrics.descent).toBeGreaterThan(sizePx);
  expect(westMetrics.ascent + westMetrics.descent).toBeGreaterThan(sizePx);
});

test("FontTableMeasurer: character widths match expected proportions", async () => {
  const server = new FontServer();
  await loadDefaultFontsFromDisk(server);

  const fallback = new EstimationFontMeasurer();
  const measurer = new FontTableMeasurer(server, fallback);

  const sizePx = 16;

  // Arial 'i' should be narrower than 'M'
  const iW = measurer.measureChar("i", makeFont("Arial", sizePx));
  const mW = measurer.measureChar("M", makeFont("Arial", sizePx));
  expect(iW).toBeLessThan(mW);

  // Space should be smaller than 'M'
  const spW = measurer.measureChar(" ", makeFont("Arial", sizePx));
  expect(spW).toBeLessThan(mW);

  // CJK '中' from SimSun should be ~1em
  const zhW = measurer.measureChar("中", makeFont("宋体", sizePx));
  expect(zhW / sizePx).toBeCloseTo(1.0, 1);

  console.log(`Arial 16px: i=${iW.toFixed(2)} M=${mW.toFixed(2)} sp=${spW.toFixed(2)}`);
  console.log(`宋体 16px: 中=${zhW.toFixed(2)} (${(zhW/sizePx).toFixed(3)}em)`);
});

test("FontTableMeasurer: Times New Roman → Liberation Serif", async () => {
  const server = new FontServer();
  await loadDefaultFontsFromDisk(server);

  const fallback = new EstimationFontMeasurer();
  const measurer = new FontTableMeasurer(server, fallback);

  const sizePx = 12 / 0.75; // 12pt
  const metrics = measurer.getFontMetrics(makeFont("Times New Roman", sizePx));
  console.log(`TNR 12pt: ascent=${metrics.ascent.toFixed(2)}, descent=${metrics.descent.toFixed(2)}`);
  expect(metrics.ascent).toBeGreaterThan(0);

  // 'W' should be wider than 'i'
  const wW = measurer.measureChar("W", makeFont("Times New Roman", sizePx));
  const iW = measurer.measureChar("i", makeFont("Times New Roman", sizePx));
  expect(wW).toBeGreaterThan(iW);
});

test("EstimationFontMeasurer scales WPS font-table metrics by em-size before falling back", () => {
  const fallback = new EstimationFontMeasurer();
  fallback.setFontMetricsLookup((name) => name === "Test Serif"
    ? { ascent: 900, descent: 300, emsize: 1200 }
    : undefined);

  const metrics = fallback.getFontMetrics(makeFont("Test Serif", 24));

  expect(metrics.ascent).toBeCloseTo(18, 6);
  expect(metrics.descent).toBeCloseTo(6, 6);
});
