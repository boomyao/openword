import { test, expect } from "bun:test";
import { parseTTF } from "./ttf-parser";
import { FontServer } from "./font-server";

test("Noto Sans SC: parse metrics and CJK char widths", async () => {
  const data = await Bun.file("fonts/NotoSansSC.ttf").arrayBuffer();
  const parsed = parseTTF(data);
  const m = parsed.metrics;

  console.log("Noto Sans SC:");
  console.log(`  unitsPerEm: ${m.unitsPerEm}`);
  console.log(`  winAscent: ${m.winAscent}, winDescent: ${m.winDescent}`);
  console.log(`  typoAscender: ${m.typoAscender}, typoDescender: ${m.typoDescender}`);
  console.log(`  avgCharWidth: ${m.avgCharWidth}`);

  expect(m.unitsPerEm).toBeGreaterThan(0);
  expect(m.winAscent).toBeGreaterThan(0);

  // CJK character "中" U+4E2D
  const zhongWidth = parsed.getCharAdvance(0x4E2D);
  expect(zhongWidth).toBeGreaterThan(0);
  console.log(`  '中' advance: ${zhongWidth} (ratio: ${(zhongWidth / m.unitsPerEm).toFixed(4)})`);

  // CJK comma "，" U+FF0C
  // Note: Noto CJK fonts use full-width (1em) for all CJK chars including punctuation.
  // Proportional widths (e.g. 0.742em) come from fonts like SimSun/SimHei.
  // Our line-breaker CJK punctuation compression handles visual spacing regardless.
  const commaWidth = parsed.getCharAdvance(0xFF0C);
  expect(commaWidth).toBeGreaterThan(0);
  const commaRatio = commaWidth / m.unitsPerEm;
  console.log(`  '，' advance: ${commaWidth} (ratio: ${commaRatio.toFixed(4)})`);

  // CJK period "。" U+3002
  const periodWidth = parsed.getCharAdvance(0x3002);
  const periodRatio = periodWidth / m.unitsPerEm;
  console.log(`  '。' advance: ${periodWidth} (ratio: ${periodRatio.toFixed(4)})`);
});

test("Noto Serif SC: parse metrics and CJK char widths", async () => {
  const data = await Bun.file("fonts/NotoSerifSC.ttf").arrayBuffer();
  const parsed = parseTTF(data);
  const m = parsed.metrics;

  console.log("Noto Serif SC:");
  console.log(`  unitsPerEm: ${m.unitsPerEm}`);
  console.log(`  winAscent: ${m.winAscent}, winDescent: ${m.winDescent}`);
  console.log(`  avgCharWidth: ${m.avgCharWidth}`);

  // CJK character "中"
  const zhongWidth = parsed.getCharAdvance(0x4E2D);
  expect(zhongWidth).toBeGreaterThan(0);
  console.log(`  '中' advance: ${zhongWidth} (ratio: ${(zhongWidth / m.unitsPerEm).toFixed(4)})`);

  // CJK comma
  const commaWidth = parsed.getCharAdvance(0xFF0C);
  console.log(`  '，' advance: ${commaWidth} (ratio: ${(commaWidth / m.unitsPerEm).toFixed(4)})`);
});

test("FontServer with CJK + Western fonts: scaled measurement", async () => {
  const server = new FontServer();

  // Load CJK
  server.loadFont("Noto Sans SC", await Bun.file("fonts/NotoSansSC.ttf").arrayBuffer());
  // Load Western (Liberation Sans = metrically compatible with Arial)
  server.loadFont("Liberation Sans", await Bun.file("fonts/LiberationSans-Regular.ttf").arrayBuffer());

  // Set up aliases (DOCX font names → loaded fonts)
  server.addAlias("SimHei", "Noto Sans SC");
  server.addAlias("黑体", "Noto Sans SC");
  server.addAlias("Arial", "Liberation Sans");

  // Test CJK at 14pt (18.67px)
  const sizePx = 14 / 0.75; // 14pt = 18.67px
  const m = server.getFontMetrics("SimHei", sizePx)!;
  console.log(`SimHei at 14pt: ascent=${m.ascent.toFixed(2)}px, descent=${m.descent.toFixed(2)}px`);

  // CJK comma — Noto CJK uses full-width, proportional widths come from SimHei/SimSun
  const commaW = server.getCharWidth("SimHei", sizePx, 0xFF0C);
  console.log(`  '，' width: ${commaW.toFixed(2)}px (${(commaW / sizePx).toFixed(4)} em)`);
  expect(commaW).toBeGreaterThan(0);

  // Latin 'A' from Arial (Liberation Sans)
  const aWidth = server.getCharWidth("Arial", sizePx, 0x41);
  console.log(`Arial 'A' at 14pt: ${aWidth.toFixed(2)}px`);
  expect(aWidth).toBeGreaterThan(0);
});
