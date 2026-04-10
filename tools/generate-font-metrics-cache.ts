/**
 * Generates WPS-format font metric cache files from local system/app fonts.
 * Reads OpenType tables (head, OS/2, cmap, hmtx) and writes .json cache files
 * compatible with the WPS web font metrics format.
 *
 * Usage: bun tools/generate-font-metrics-cache.ts
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { resolveWpsRemoteFamily } from "../src/viewer/font/wps-web-font-common";
import type { WpsWebFontMetricsEntry } from "../src/viewer/font/wps-web-font-common";

const CACHE_DIR = resolve(import.meta.dir, "../src/viewer/font/wps-font-metrics-cache");

// ─── Minimal OpenType Parser ─────────────────────────────────────

function readU16(buf: Buffer, offset: number): number {
  return buf.readUInt16BE(offset);
}
function readI16(buf: Buffer, offset: number): number {
  return buf.readInt16BE(offset);
}
function readU32(buf: Buffer, offset: number): number {
  return buf.readUInt32BE(offset);
}

interface OTTable {
  tag: string;
  offset: number;
  length: number;
}

function parseTTFTables(buf: Buffer, startOffset = 0): OTTable[] {
  const numTables = readU16(buf, startOffset + 4);
  const tables: OTTable[] = [];
  for (let i = 0; i < numTables; i++) {
    const recordOffset = startOffset + 12 + i * 16;
    const tag = buf.toString("ascii", recordOffset, recordOffset + 4);
    const offset = readU32(buf, recordOffset + 8);
    const length = readU32(buf, recordOffset + 12);
    tables.push({ tag, offset, length });
  }
  return tables;
}

function parseTTCOffsets(buf: Buffer): number[] {
  const numFonts = readU32(buf, 8);
  const offsets: number[] = [];
  for (let i = 0; i < numFonts; i++) {
    offsets.push(readU32(buf, 12 + i * 4));
  }
  return offsets;
}

interface HeadTable {
  unitsPerEm: number;
  indexToLocFormat: number;
}

function parseHead(buf: Buffer, table: OTTable): HeadTable {
  const off = table.offset;
  return {
    unitsPerEm: readU16(buf, off + 18),
    indexToLocFormat: readI16(buf, off + 50),
  };
}

interface Os2Table {
  xAvgCharWidth: number;
  usWeightClass: number;
  yStrikeoutSize: number;
  yStrikeoutPosition: number;
  sTypoAscender: number;
  sTypoDescender: number;
  sTypoLineGap: number;
  usWinAscent: number;
  usWinDescent: number;
  ySubscriptYSize: number;
  ySubscriptYOffset: number;
  ySuperscriptYSize: number;
  ySuperscriptYOffset: number;
  fsSelection: number;
  ulCodePageRange1Hi: number;
  ulCodePageRange1Lo: number;
}

function parseOs2(buf: Buffer, table: OTTable): Os2Table {
  const off = table.offset;
  return {
    xAvgCharWidth: readI16(buf, off + 2),
    usWeightClass: readU16(buf, off + 4),
    ySubscriptYSize: readI16(buf, off + 12),
    ySubscriptYOffset: readI16(buf, off + 14),
    ySuperscriptYSize: readI16(buf, off + 16),
    ySuperscriptYOffset: readI16(buf, off + 18),
    yStrikeoutSize: readI16(buf, off + 26),
    yStrikeoutPosition: readI16(buf, off + 28),
    sTypoAscender: readI16(buf, off + 68),
    sTypoDescender: readI16(buf, off + 70),
    sTypoLineGap: readI16(buf, off + 72),
    usWinAscent: readU16(buf, off + 74),
    usWinDescent: readU16(buf, off + 76),
    fsSelection: readU16(buf, off + 62),
    ulCodePageRange1Lo: readU16(buf, off + 78),
    ulCodePageRange1Hi: readU16(buf, off + 80),
  };
}

interface CmapSegment {
  startCode: number;
  endCode: number;
  delta: number;
  glyphIndexArray: number[];
  rangeOffset: number;
}

interface CmapFormat4 {
  format: 4;
  segments: CmapSegment[];
  glyphArray: number[];
}

function parseCmapFormat4(buf: Buffer, subtableOffset: number): CmapFormat4 | undefined {
  const format = readU16(buf, subtableOffset);
  if (format !== 4) return undefined;

  const segCount = readU16(buf, subtableOffset + 6) / 2;
  const segments: CmapSegment[] = [];
  const endCountOff = subtableOffset + 14;
  const startCountOff = endCountOff + segCount * 2 + 2;
  const idDeltaOff = startCountOff + segCount * 2;
  const idRangeOffsetOff = idDeltaOff + segCount * 2;

  const glyphArray: number[] = [];

  for (let i = 0; i < segCount; i++) {
    const endCode = readU16(buf, endCountOff + i * 2);
    const startCode = readU16(buf, startCountOff + i * 2);
    const idDelta = readI16(buf, idDeltaOff + i * 2);
    const idRangeOffset = readU16(buf, idRangeOffsetOff + i * 2);

    if (idRangeOffset === 0) {
      segments.push({ startCode, endCode, delta: idDelta, glyphIndexArray: [], rangeOffset: 0 });
    } else {
      const glyphIds: number[] = [];
      const glyphDataOffset = idRangeOffsetOff + i * 2 + idRangeOffset;
      for (let c = startCode; c <= endCode; c++) {
        const glyphOff = glyphDataOffset + (c - startCode) * 2;
        if (glyphOff + 1 < buf.length) {
          glyphIds.push(readU16(buf, glyphOff));
        }
      }
      // Store as rangeOffset = glyphArray.length + 1 (1-based index into glyph array)
      const glyphStart = glyphArray.length;
      glyphArray.push(...glyphIds);
      segments.push({ startCode, endCode, delta: idDelta, glyphIndexArray: glyphIds, rangeOffset: glyphStart + 1 });
    }
  }

  return { format: 4, segments, glyphArray };
}

function findCmapFormat4(buf: Buffer, table: OTTable): CmapFormat4 | undefined {
  const off = table.offset;
  const numSubtables = readU16(buf, off + 2);

  // Prefer platformID=3 (Windows), encodingID=1 (Unicode BMP)
  for (let i = 0; i < numSubtables; i++) {
    const recOff = off + 4 + i * 8;
    const platformID = readU16(buf, recOff);
    const encodingID = readU16(buf, recOff + 2);
    const subtableOffset = off + readU32(buf, recOff + 4);

    if (platformID === 3 && encodingID === 1) {
      const result = parseCmapFormat4(buf, subtableOffset);
      if (result) return result;
    }
  }

  // Fallback: try any format 4
  for (let i = 0; i < numSubtables; i++) {
    const recOff = off + 4 + i * 8;
    const subtableOffset = off + readU32(buf, recOff + 4);
    const result = parseCmapFormat4(buf, subtableOffset);
    if (result) return result;
  }

  return undefined;
}

function parseHmtx(buf: Buffer, table: OTTable, numGlyphs: number, numHMetrics: number): number[] {
  const off = table.offset;
  const advances: number[] = [];

  for (let i = 0; i < numHMetrics; i++) {
    advances.push(readU16(buf, off + i * 4));
  }

  // Remaining glyphs use the last advance width
  const lastAdvance = advances[advances.length - 1] ?? 0;
  for (let i = numHMetrics; i < numGlyphs; i++) {
    advances.push(lastAdvance);
  }

  return advances;
}

function parseMaxp(buf: Buffer, table: OTTable): number {
  return readU16(buf, table.offset + 4); // numGlyphs
}

function parseHhea(buf: Buffer, table: OTTable): number {
  return readU16(buf, table.offset + 34); // numberOfHMetrics
}

interface WpsJsonMetrics {
  cmap: { format: number; glyph: number[]; seg: number[][] };
  header: number[];
  hmtx: { advance: number[]; bearing: number[] };
  name: { familyName?: string };
  os2: number[];
  version: number;
}

function fontToWpsJson(buf: Buffer, fontOffset: number): WpsJsonMetrics | undefined {
  const tables = parseTTFTables(buf, fontOffset);
  const getTable = (tag: string) => tables.find((t) => t.tag === tag);

  const headT = getTable("head");
  const os2T = getTable("OS/2");
  const cmapT = getTable("cmap");
  const hmtxT = getTable("hmtx");
  const maxpT = getTable("maxp");
  const hheaT = getTable("hhea");

  if (!headT || !os2T || !cmapT || !hmtxT || !maxpT || !hheaT) return undefined;

  const head = parseHead(buf, headT);
  const os2 = parseOs2(buf, os2T);
  const cmap = findCmapFormat4(buf, cmapT);
  if (!cmap) return undefined;

  const numGlyphs = parseMaxp(buf, maxpT);
  const numHMetrics = parseHhea(buf, hheaT);
  const advances = parseHmtx(buf, hmtxT, numGlyphs, numHMetrics);

  // Build WPS-format cmap segments: [startCode, endCode, delta, rangeOffset]
  const seg: number[][] = [];
  const glyphArray: number[] = [...cmap.glyphArray];
  for (const s of cmap.segments) {
    seg.push([s.startCode, s.endCode, s.delta, s.rangeOffset]);
  }

  return {
    cmap: { format: 4, glyph: glyphArray, seg },
    header: [0, 0, head.unitsPerEm, 0, 0],
    hmtx: { advance: advances, bearing: [] },
    name: {},
    os2: [
      os2.xAvgCharWidth,
      os2.usWeightClass,
      os2.yStrikeoutSize,
      os2.yStrikeoutPosition,
      os2.sTypoAscender,
      os2.sTypoDescender,
      os2.sTypoLineGap,
      os2.usWinAscent,
      os2.usWinDescent,
      os2.ySubscriptYSize,
      os2.ySubscriptYOffset,
      os2.ySuperscriptYSize,
      os2.ySuperscriptYOffset,
      os2.fsSelection,
      os2.ulCodePageRange1Lo,
      os2.ulCodePageRange1Hi,
    ],
    version: 1,
  };
}

// ─── Font File Mapping ───────────────────────────────────────────

interface FontSource {
  localPath: string;
  ttcIndex?: number;
}

// Map WPS cache filename → local font file path
function buildFontSourceMap(): Map<string, FontSource> {
  const systemFonts = "/System/Library/Fonts/Supplemental";
  const libraryFonts = "/Library/Fonts";
  const wpsAppFonts = "/Applications/wpsoffice.app/Contents/Resources/office6/fonts";

  const map = new Map<string, FontSource>();

  // System fonts
  const systemMappings: [string, string][] = [
    ["ariali.ttf.0", `${systemFonts}/Arial Italic.ttf`],
    ["Arial-Regular.ttf.0", `${systemFonts}/Arial.ttf`],
    ["Arial Narrow-Regular.ttf.0", `${systemFonts}/Arial Narrow.ttf`],
    ["Arial Narrow-Bold italic.ttf.0", `${systemFonts}/Arial Narrow Bold Italic.ttf`],
    ["Arial Unicode MS-Regular.ttf.0", `${libraryFonts}/Arial Unicode.ttf`],
    ["Times New Roman-Regular.ttf.0", `${systemFonts}/Times New Roman.ttf`],
    ["Courier New-Regular.ttf.0", `${systemFonts}/Courier New.ttf`],
    ["Tahoma_Regular.ttf.0", `${systemFonts}/Tahoma.ttf`],
    ["verdanaz.ttf.0", `${systemFonts}/Verdana.ttf`],
    ["Batang-Regular.ttf.0", `${systemFonts}/Batang.ttc`],
    ["Gulim-Regular.ttf.0", `${systemFonts}/Gulim.ttc`],
    ["Wide Latin-Regular.ttf.0", `${systemFonts}/Wide Latin.ttf`],
    ["Marlett-Regular.ttf.0", `${systemFonts}/Marlett.ttf`],
  ];

  // WPS app fonts — only exact-match Kingsoft proprietary fonts.
  // CJK font mappings are omitted because the WPS desktop app bundles different
  // typefaces (方正/Founder) than the CDN serves (华文/汉仪), causing metric mismatches.
  const wpsMappings: [string, string][] = [
    ["Kingsoft Sign.ttf.0", `${wpsAppFonts}/KingsoftSign.ttf`],
    ["Kingsoft Math.ttf.0", `${wpsAppFonts}/KingsoftMath.ttf`],
    ["Kingsoft Confetti.ttf.0", `${wpsAppFonts}/KingsoftExtra.ttf`],
  ];

  for (const [cacheBase, localPath] of [...systemMappings, ...wpsMappings]) {
    if (existsSync(localPath)) {
      map.set(cacheBase, { localPath });
    }
  }

  return map;
}

async function main(): Promise<void> {
  mkdirSync(CACHE_DIR, { recursive: true });

  // Load manifest to find needed files
  const manifestPath = join(CACHE_DIR, "fontmetrics.json");
  if (!existsSync(manifestPath)) {
    console.error("No manifest found. Run download-font-metrics-cache.ts first when CDN is available.");
    process.exit(1);
  }

  const manifest = JSON.parse(readFileSync(manifestPath, "utf-8")) as WpsWebFontMetricsEntry[];
  const manifestMap = new Map(manifest.map((e) => [e.family, e]));

  // Get needed font files from manifest
  const neededFiles = new Set<string>();
  // Scan all families since we don't know which corpus fonts map to which
  for (const entry of manifest) {
    for (const face of entry.faces) {
      neededFiles.add(face.js.replace(/\.json$/, ""));
    }
  }

  const cached = new Set(readdirSync(CACHE_DIR));
  const sourceMap = buildFontSourceMap();
  let generated = 0;
  let skipped = 0;

  for (const [cacheBase, source] of sourceMap) {
    const jsonName = `${cacheBase}.json`;
    if (cached.has(jsonName)) {
      skipped++;
      continue;
    }

    try {
      const buf = readFileSync(source.localPath);
      let fontOffset = 0;
      const tag = buf.toString("ascii", 0, 4);

      if (tag === "ttcf") {
        const offsets = parseTTCOffsets(buf);
        fontOffset = offsets[source.ttcIndex ?? 0] ?? 0;
      }

      const metrics = fontToWpsJson(buf, fontOffset);
      if (!metrics) {
        console.warn(`  SKIP ${cacheBase}: could not parse font tables`);
        continue;
      }

      writeFileSync(join(CACHE_DIR, jsonName), JSON.stringify(metrics));
      console.log(`  OK ${jsonName} from ${source.localPath}`);
      generated++;
    } catch (err) {
      console.warn(`  FAIL ${cacheBase}: ${err instanceof Error ? err.message : err}`);
    }
  }

  console.log(`\nGenerated ${generated} cache files, ${skipped} already cached`);
}

await main();
