import { test, expect } from "bun:test";
import { parseTTF } from "./ttf-parser";
import { FontServer } from "./font-server";

// Test with a system font if available
const SYSTEM_FONTS = [
  "/System/Library/Fonts/Supplemental/Arial.ttf",
  "/System/Library/Fonts/Supplemental/Times New Roman.ttf",
  "/System/Library/Fonts/Supplemental/Courier New.ttf",
];

async function findFont(): Promise<{ name: string; data: ArrayBuffer } | null> {
  for (const path of SYSTEM_FONTS) {
    try {
      const file = Bun.file(path);
      if (await file.exists()) {
        return { name: path.split("/").pop()!.replace(".ttf", ""), data: await file.arrayBuffer() };
      }
    } catch { /* not found */ }
  }
  return null;
}

test("parseTTF extracts valid metrics from system font", async () => {
  const font = await findFont();
  if (!font) {
    console.log("No system font found, skipping test");
    return;
  }

  const parsed = parseTTF(font.data);
  const m = parsed.metrics;

  // Basic sanity checks
  expect(m.unitsPerEm).toBeGreaterThan(0);
  expect(m.winAscent).toBeGreaterThan(0);
  expect(m.winDescent).toBeGreaterThanOrEqual(0);
  expect(m.hheaAscent).toBeGreaterThan(0);

  console.log(`Font: ${font.name}`);
  console.log(`  unitsPerEm: ${m.unitsPerEm}`);
  console.log(`  winAscent: ${m.winAscent}, winDescent: ${m.winDescent}`);
  console.log(`  typoAscender: ${m.typoAscender}, typoDescender: ${m.typoDescender}`);
  console.log(`  avgCharWidth: ${m.avgCharWidth}`);
});

test("parseTTF provides per-character advance widths", async () => {
  const font = await findFont();
  if (!font) return;

  const parsed = parseTTF(font.data);

  // Space (U+0020) should have a width
  const spaceWidth = parsed.getCharAdvance(0x20);
  expect(spaceWidth).toBeGreaterThan(0);

  // 'A' (U+0041) should have a width
  const aWidth = parsed.getCharAdvance(0x41);
  expect(aWidth).toBeGreaterThan(0);

  // 'i' should be narrower than 'M'
  const iWidth = parsed.getCharAdvance(0x69);
  const mWidth = parsed.getCharAdvance(0x4D);
  expect(iWidth).toBeLessThan(mWidth);

  console.log(`  space: ${spaceWidth}, A: ${aWidth}, i: ${iWidth}, M: ${mWidth}`);
});

test("FontServer provides scaled metrics", async () => {
  const font = await findFont();
  if (!font) return;

  const server = new FontServer();
  server.loadFont(font.name, font.data);

  expect(server.hasFont(font.name)).toBe(true);

  // Get metrics at 16px
  const m = server.getFontMetrics(font.name, 16);
  expect(m).not.toBeNull();
  expect(m!.ascent).toBeGreaterThan(0);
  expect(m!.descent).toBeGreaterThan(0);
  // Ascent + descent should be roughly the line height (> fontSize)
  expect(m!.ascent + m!.descent).toBeGreaterThan(16);

  console.log(`  At 16px: ascent=${m!.ascent.toFixed(2)}, descent=${m!.descent.toFixed(2)}`);

  // Character width
  const aWidth = server.getCharWidth(font.name, 16, 0x41);
  expect(aWidth).toBeGreaterThan(0);
  expect(aWidth).toBeLessThan(16); // 'A' should be less than 1em for proportional fonts
  console.log(`  'A' width at 16px: ${aWidth.toFixed(2)}`);
});

test("FontServer alias resolution", async () => {
  const font = await findFont();
  if (!font) return;

  const server = new FontServer();
  server.loadFont(font.name, font.data);
  server.addAlias("MyAlias", font.name);

  expect(server.hasFont("MyAlias")).toBe(true);
  const m = server.getFontMetrics("MyAlias", 12);
  expect(m).not.toBeNull();
});

test("registerDefaultAliases prefers PingFang SC for YaHei-family aliases when available", async () => {
  const pingfangData = await Bun.file("fonts/NotoSansSC.ttf").arrayBuffer();
  const hiraginoData = await Bun.file("fonts/NotoSerifSC.ttf").arrayBuffer();

  const server = new FontServer();
  server.loadFont("PingFang SC", pingfangData);
  server.loadFont("Hiragino Sans GB", hiraginoData);
  server.registerDefaultAliases();

  const pingfangMetrics = server.getFontMetrics("PingFang SC", 16);
  expect(pingfangMetrics).not.toBeNull();
  expect(server.getFontMetrics("微软雅黑", 16)).toEqual(pingfangMetrics);
  expect(server.getFontMetrics("Microsoft YaHei", 16)).toEqual(pingfangMetrics);
  expect(server.getFontMetrics("苹方-简", 16)).toEqual(pingfangMetrics);
});
