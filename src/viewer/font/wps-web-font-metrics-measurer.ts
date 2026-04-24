import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import type { DetailedFontMetrics, FontMeasurer, ResolvedFont } from "../types";
import {
  WPS_WEB_FONT_METRICS_BASE_URL,
  WPS_WEB_FONT_METRICS_MANIFEST_URL,
  getWpsFaceStylePreference,
  isWpsSimSunTier1Family,
  isWpsSongFamily,
  normalizeWpsFaceStyle,
  normalizeWpsRequestedName,
  resolveKnownWpsRemoteFamily,
  resolveDesiredWpsFaceStyle,
  resolveWpsRemoteFamily,
  WPS_SYSTEM_SONG_RENDER_FAMILY,
  type WpsWebFaceStyle,
  type WpsWebFontMetricsEntry,
} from "./wps-web-font-common";
import { decodeWpsBinVar } from "./wps-binvar";

const LOCAL_CACHE_DIR =
  typeof window === "undefined" && typeof import.meta.dir === "string"
    ? resolve(import.meta.dir, "../../../fixtures/font-metrics-cache")
    : undefined;

interface WpsWebFontCmap {
  format: number;
  glyph: number[];
  seg: number[][];
}

interface WpsWebFontHmtx {
  advance: number[];
  bearing: number[];
}

interface WpsWebFontMetricsFile {
  cmap: WpsWebFontCmap;
  header: number[];
  hmtx: WpsWebFontHmtx;
  kern?: unknown;
  name: {
    familyName?: string;
    familyNameCN?: string;
    names?: string;
    postScriptName?: string;
    subFamilyName?: string;
  };
  os2: number[];
  panose?: unknown;
  version: number;
  vmtx: WpsWebFontHmtx;
}

function isMetricsFileLike(value: Partial<WpsWebFontMetricsFile> | undefined): value is WpsWebFontMetricsFile {
  return !!value
    && Array.isArray(value.header)
    && Array.isArray(value.os2)
    && Array.isArray(value.cmap?.seg)
    && Array.isArray(value.hmtx?.advance)
    && Array.isArray(value.vmtx?.advance);
}

interface WpsWebFontMetricsOs2 {
  fsSelection: number;
  sTypoAscender: number;
  sTypoDescender: number;
  sTypoLineGap: number;
  ulCodePageRange1: number;
  usWeightClass: number;
  usWinAscent: number;
  usWinDescent: number;
  xAvgCharWidth: number;
  yStrikeoutPosition: number;
  yStrikeoutSize: number;
  ySubscriptYOffset: number;
  ySubscriptYSize: number;
  ySuperscriptYOffset: number;
  ySuperscriptYSize: number;
}

interface WpsWebTextMeasure {
  tmAscent: number;
  tmDescent: number;
  tmEmSize: number;
  tmHeight: number;
}

interface LoadedWpsMetricsFace {
  avgCharWidthUnits?: number;
  cmap: WpsWebFontCmap;
  detailedMetrics: DetailedFontMetrics;
  glyphAdvanceWidths: number[];
  scriptScaleSubscript?: number;
  scriptScaleSuperscript?: number;
  style: WpsWebFaceStyle;
  textMeasure: WpsWebTextMeasure;
  unitsPerEm: number;
}

interface LoadedWpsMetricsFamily {
  defaultFace: LoadedWpsMetricsFace | undefined;
  faces: Map<WpsWebFaceStyle, LoadedWpsMetricsFace>;
  remoteFamily: string;
}

interface LoadedWpsFaceMatch {
  face: LoadedWpsMetricsFace;
  remoteFamily: string;
  requestedStyle: WpsWebFaceStyle;
  resolvedStyle: WpsWebFaceStyle;
}

const manifestPromiseCache: { promise?: Promise<Map<string, WpsWebFontMetricsEntry>> } = {};
const loadedAliasMetrics = new Map<string, LoadedWpsMetricsFamily>();
const loadingAliasMetrics = new Map<string, Promise<void>>();

// Empirical WPS baselines show that a few hosted CJK families expose only a
// regular metrics face while the runtime still lays out synthetic bold text
// with a higher baseline. Keep this narrowly scoped to validated families.
const SYNTHETIC_BOLD_ASCENT_RATIO_BY_REMOTE_FAMILY = new Map<string, number>([
  ["汉仪仿宋KW", 0.778],
  ["华文仿宋", 0.778],
  ["华文宋体", 0.778],
  ["汉仪中等线KW", 0.733],
  ["汉仪旗黑KW 55S", 0.733],
]);

// Live WPS geometry baselines show that hosted 华文宋体 regular sits on a
// slightly higher baseline than the downloaded face metrics suggest. Rebalance
// ascent/descent without changing the overall height.
const REGULAR_ASCENT_RATIO_BY_REMOTE_FAMILY = new Map<string, number>([
  ["华文宋体", 0.7469],
]);

// Live WPS geometry baselines for bid-001 show hosted 华文宋体 synthetic italic
// uses a slightly higher ascent split than the plain downloaded metrics.
const SYNTHETIC_ITALIC_ASCENT_RATIO_BY_REMOTE_FAMILY = new Map<string, number>([
  ["华文宋体", 0.7591],
]);

interface RequestedSongMetricsProfile {
  externalPerEm: number;
  measureAscentPerEm: number;
  measureDescentPerEm: number;
}

// WPS keeps SimSun/NSimSun as distinct logical families even when the web
// runtime renders them through hosted Song faces. Preserve the hosted glyph
// advances, but compress the CJK line metrics to the requested family's packed
// OS/2 profile so auto line spacing tracks WPS more closely.
const REQUESTED_SONG_METRICS_BY_FAMILY = new Map<string, RequestedSongMetricsProfile>([
  [
    "SimSun",
    {
      measureAscentPerEm: 205 / 256,
      measureDescentPerEm: 47 / 256,
      externalPerEm: 38 / 256,
    },
  ],
]);

const BALLOT_BOX_ADVANCE_RATIO_BY_REMOTE_FAMILY = new Map<string, number>([
  ["汉仪仿宋KW", 5 / 6],
  ["华文仿宋", 5 / 6],
  ["华文宋体", 5 / 6],
]);

const SYNTHETIC_BOLD_CJK_ADVANCE_RATIO_BY_REMOTE_FAMILY = new Map<string, number>([
  ["华文宋体", 1.00125],
]);

const BALLOT_BOX_CHARS = new Set(["□", "☐", "☑", "☒", "☓"]);
const BALLOT_BOX_REQUESTED_FAMILY_ALIASES = new Map<string, string>([
  ["方正仿宋_GB2312", "汉仪仿宋KW"],
]);

function scaleDetailedMetrics(metrics: DetailedFontMetrics, sizePx: number): DetailedFontMetrics {
  const emSize = metrics.emSize ?? 1;
  const scale = sizePx / emSize;
  return {
    ascent: metrics.ascent * scale,
    descent: metrics.descent * scale,
    height: metrics.height * scale,
    measureAscent: metrics.measureAscent * scale,
    measureDescent: metrics.measureDescent * scale,
    external: metrics.external !== undefined ? metrics.external * scale : undefined,
    emSize,
  };
}

function fontKey(font: ResolvedFont): string {
  return `${font.italic ? "i" : ""}${font.bold ? "b" : ""}${font.sizePx}|${font.family}`;
}

function extractPrimaryFamily(family: string): string {
  return (family.split(",")[0] ?? "").replace(/'/g, "").trim();
}

function isCjkCodePoint(codePoint: number | undefined): boolean {
  return codePoint !== undefined && (
    (codePoint >= 0x4e00 && codePoint <= 0x9fff)
    || (codePoint >= 0x3400 && codePoint <= 0x4dbf)
    || (codePoint >= 0xf900 && codePoint <= 0xfaff)
  );
}

function parsePackedOs2(os2Values: number[]): WpsWebFontMetricsOs2 | undefined {
  if (!Array.isArray(os2Values) || os2Values.length < 14) return undefined;

  const highCodePage = os2Values[15] ?? 0;
  const lowCodePage = os2Values[14] ?? 0;

  return {
    xAvgCharWidth: os2Values[0] ?? 0,
    usWeightClass: os2Values[1] ?? 0,
    yStrikeoutSize: os2Values[2] ?? 0,
    yStrikeoutPosition: os2Values[3] ?? 0,
    sTypoAscender: os2Values[4] ?? 0,
    sTypoDescender: os2Values[5] ?? 0,
    sTypoLineGap: os2Values[6] ?? 0,
    usWinAscent: os2Values[7] ?? 0,
    usWinDescent: os2Values[8] ?? 0,
    ySubscriptYSize: os2Values[9] ?? 0,
    ySubscriptYOffset: os2Values[10] ?? 0,
    ySuperscriptYSize: os2Values[11] ?? 0,
    ySuperscriptYOffset: os2Values[12] ?? 0,
    fsSelection: os2Values[13] ?? 0,
    ulCodePageRange1: (highCodePage << 16) | (lowCodePage & 0xffff),
  };
}

export function deriveWpsTextMeasure(
  unitsPerEm: number,
  os2Values: number[],
  isCjk: boolean,
): WpsWebTextMeasure | undefined {
  if (!Number.isFinite(unitsPerEm) || unitsPerEm <= 0) return undefined;

  const os2 = parsePackedOs2(os2Values);
  if (!os2) return undefined;

  // WPS text metrics follow OS/2 usWinAscent/usWinDescent for tmAscent/tmDescent.
  // The typography metrics flags do not replace the packed Win metrics here.
  const tmAscent = Math.max(0, os2.usWinAscent);
  const tmDescent = Math.max(0, Math.abs(os2.usWinDescent));
  let tmHeight = tmAscent + tmDescent;

  if (isCjk) {
    tmHeight = tmAscent + tmDescent + 0.2996 * (tmAscent + tmDescent) / 2;
  }

  if (!Number.isFinite(tmAscent) || !Number.isFinite(tmDescent) || tmAscent <= 0 || tmDescent < 0) {
    return undefined;
  }

  return {
    tmAscent,
    tmDescent,
    tmEmSize: unitsPerEm,
    tmHeight,
  };
}

export function deriveAdjustedWpsMetrics(textMeasure: WpsWebTextMeasure, isCjk: boolean): DetailedFontMetrics {
  const measureAscent = textMeasure.tmAscent;
  const measureDescent = textMeasure.tmDescent;
  let height = textMeasure.tmHeight;
  let external = 0;

  if (isCjk) {
    external = Math.floor(0.15 * (measureAscent + measureDescent) + 0.5);
    height = 2 * external + measureAscent + measureDescent;
  } else {
    external = Math.max(0, height - measureAscent - measureDescent);
  }

  const ascent = external + measureAscent;
  const descent = Math.max(0, height - ascent);

  return {
    ascent,
    descent,
    height,
    measureAscent,
    measureDescent,
    external,
    emSize: textMeasure.tmEmSize,
  };
}

export function deriveWpsScriptScale(
  emSize: number,
  os2Values: number[],
  isSubscript: boolean,
): number | undefined {
  if (!Number.isFinite(emSize) || emSize <= 0) return undefined;

  const os2 = parsePackedOs2(os2Values);
  if (!os2) return undefined;

  const size = isSubscript ? os2.ySubscriptYSize : os2.ySuperscriptYSize;
  const yOffset = isSubscript ? os2.ySubscriptYOffset : os2.ySuperscriptYOffset;
  const maxYOffset = (isSubscript ? 0.501953125 : 0.751953125) * emSize;
  if (!size || !yOffset || yOffset > maxYOffset) return undefined;

  const scale = size / emSize;
  return scale < 0.5 ? 0.6 : scale;
}

function parseMetricsFace(file: WpsWebFontMetricsFile, style: WpsWebFaceStyle, isCjk: boolean): LoadedWpsMetricsFace | undefined {
  const unitsPerEm = file.header[2] ?? 0;
  if (!Number.isFinite(unitsPerEm) || unitsPerEm <= 0) return undefined;
  if (!Array.isArray(file.hmtx?.advance) || file.hmtx.advance.length === 0) return undefined;
  if (!Array.isArray(file.cmap?.seg) || file.cmap.seg.length === 0) return undefined;

  const textMeasure = deriveWpsTextMeasure(unitsPerEm, file.os2, isCjk);
  if (!textMeasure) return undefined;

  return {
    avgCharWidthUnits: parsePackedOs2(file.os2)?.xAvgCharWidth,
    cmap: file.cmap,
    detailedMetrics: deriveAdjustedWpsMetrics(textMeasure, isCjk),
    glyphAdvanceWidths: file.hmtx.advance,
    scriptScaleSubscript: deriveWpsScriptScale(unitsPerEm, file.os2, true),
    scriptScaleSuperscript: deriveWpsScriptScale(unitsPerEm, file.os2, false),
    style,
    textMeasure,
    unitsPerEm,
  };
}

function getGlyphAdvanceUnits(face: LoadedWpsMetricsFace, glyphIndex: number): number {
  if (glyphIndex <= 0) return -1;

  const lastAdvance = face.glyphAdvanceWidths[face.glyphAdvanceWidths.length - 1] ?? -1;
  const advance = face.glyphAdvanceWidths[glyphIndex] ?? lastAdvance;
  return Number.isFinite(advance) ? advance : -1;
}

export function mapCodePointToGlyphIndex(cmap: WpsWebFontCmap, codePoint: number): number {
  if (cmap.format !== 4 || codePoint < 0 || codePoint > 0xffff) return 0;

  for (const seg of cmap.seg) {
    const start = seg[0];
    const end = seg[1];
    const delta = seg[2] ?? 0;
    const glyphOffset = seg[3] ?? 0;

    if (start === undefined || end === undefined) continue;
    if (codePoint < start || codePoint > end) continue;

    if (glyphOffset === 0) {
      return (codePoint + delta) & 0xffff;
    }

    const glyphIndex = glyphOffset - 1 + (codePoint - start);
    const glyph = cmap.glyph[glyphIndex] ?? 0;
    if (!Number.isFinite(glyph) || glyph === 0) return 0;
    return (glyph + delta) & 0xffff;
  }

  return 0;
}

function tryLoadLocalManifest(): Map<string, WpsWebFontMetricsEntry> | undefined {
  if (!LOCAL_CACHE_DIR) return undefined;
  const localPath = join(LOCAL_CACHE_DIR, "fontmetrics.json");
  if (!existsSync(localPath)) return undefined;
  try {
    const entries = JSON.parse(readFileSync(localPath, "utf-8")) as WpsWebFontMetricsEntry[];
    return new Map(entries.map((entry) => [entry.family, entry]));
  } catch {
    return undefined;
  }
}

async function getManifest(): Promise<Map<string, WpsWebFontMetricsEntry>> {
  if (!manifestPromiseCache.promise) {
    manifestPromiseCache.promise = (async () => {
      try {
        const resp = await fetch(WPS_WEB_FONT_METRICS_MANIFEST_URL, { signal: AbortSignal.timeout(CDN_FETCH_TIMEOUT_MS) });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const entries = await resp.json() as WpsWebFontMetricsEntry[];
        return new Map(entries.map((entry) => [entry.family, entry]));
      } catch {
        const local = tryLoadLocalManifest();
        if (local) return local;
        throw new Error("WPS font metrics manifest unreachable and no local cache");
      }
    })();
  }

  return manifestPromiseCache.promise;
}

const failedAliasMetrics = new Set<string>();

async function loadAliasMetrics(aliasName: string, remoteFamily: string): Promise<void> {
  if (loadedAliasMetrics.has(aliasName) || failedAliasMetrics.has(aliasName)) return;

  const existing = loadingAliasMetrics.get(aliasName);
  if (existing) return existing;

  const promise = (async () => {
    const manifest = await getManifest();
    const entry = manifest.get(remoteFamily);
    if (!entry) throw new Error(`Missing WPS font metrics entry for ${remoteFamily}`);

    const loadedFaces = new Map<WpsWebFaceStyle, LoadedWpsMetricsFace>();
    const faceResults = await Promise.all(
      entry.faces.map(async (face) => {
        const file = await loadMetricsFile(face);
        return parseMetricsFace(file, normalizeWpsFaceStyle(face.fs), entry.cjk);
      }),
    );

    for (const face of faceResults) {
      if (!face) continue;
      if (!loadedFaces.has(face.style)) {
        loadedFaces.set(face.style, face);
      }
    }

    loadedAliasMetrics.set(aliasName, {
      defaultFace: loadedFaces.get("regular") ?? [...loadedFaces.values()][0],
      faces: loadedFaces,
      remoteFamily,
    });
  })()
    .catch(() => {
      // Font metrics unavailable — cache the failure so we don't retry
      // with non-deterministic CDN timeouts
      failedAliasMetrics.add(aliasName);
    })
    .finally(() => {
      loadingAliasMetrics.delete(aliasName);
    });

  loadingAliasMetrics.set(aliasName, promise);
  return promise;
}

function tryLoadLocalMetricsFile(face: { fn: string; js: string }): WpsWebFontMetricsFile | undefined {
  if (!LOCAL_CACHE_DIR) return undefined;
  // Try binary file first
  const binPath = join(LOCAL_CACHE_DIR, face.fn);
  if (existsSync(binPath)) {
    try {
      const buf = readFileSync(binPath);
      const decoded = decodeWpsBinVar(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)) as Partial<WpsWebFontMetricsFile>;
      if (isMetricsFileLike(decoded)) return decoded;
    } catch { /* fall through */ }
  }
  // Try JSON file
  const jsonPath = join(LOCAL_CACHE_DIR, face.js);
  if (existsSync(jsonPath)) {
    try {
      return JSON.parse(readFileSync(jsonPath, "utf-8")) as WpsWebFontMetricsFile;
    } catch { /* fall through */ }
  }
  return undefined;
}

const CDN_FETCH_TIMEOUT_MS = 5_000;

async function loadMetricsFile(face: { fn: string; js: string }): Promise<WpsWebFontMetricsFile> {
  // Try local cache first
  const local = tryLoadLocalMetricsFile(face);
  if (local) return local;

  const binaryUrl = `${WPS_WEB_FONT_METRICS_BASE_URL}/${face.fn}`;

  try {
    const response = await fetch(binaryUrl, { signal: AbortSignal.timeout(CDN_FETCH_TIMEOUT_MS) });
    if (!response.ok) {
      throw new Error(`Failed to fetch ${face.fn}: ${response.status}`);
    }

    const decoded = decodeWpsBinVar(await response.arrayBuffer()) as Partial<WpsWebFontMetricsFile>;
    if (!isMetricsFileLike(decoded)) {
      throw new Error(`Decoded ${face.fn} but required tables were missing`);
    }
    return decoded;
  } catch {
    // Binary fetch failed — try JSON next
  }

  const jsonUrl = `${WPS_WEB_FONT_METRICS_BASE_URL}/${face.js}`;
  const response = await fetch(jsonUrl, { signal: AbortSignal.timeout(CDN_FETCH_TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`Failed to fetch ${face.js}: ${response.status}`);
  }
  return await response.json() as WpsWebFontMetricsFile;
}

function getLoadedFaceMatchForFont(font: ResolvedFont): LoadedWpsFaceMatch | undefined {
  const familyName = extractPrimaryFamily(font.family);
  const loadedFamily = loadedAliasMetrics.get(familyName);
  if (!loadedFamily) return undefined;

  const desiredStyle = resolveDesiredWpsFaceStyle(font);
  for (const style of getWpsFaceStylePreference(desiredStyle)) {
    const face = loadedFamily.faces.get(style);
    if (face) {
      return {
        face,
        remoteFamily: loadedFamily.remoteFamily,
        requestedStyle: desiredStyle,
        resolvedStyle: style,
      };
    }
  }

  if (!loadedFamily.defaultFace) return undefined;

  return {
    face: loadedFamily.defaultFace,
    remoteFamily: loadedFamily.remoteFamily,
    requestedStyle: desiredStyle,
    resolvedStyle: loadedFamily.defaultFace.style,
  };
}

function resolveSyntheticBoldFallbackAscentRatio(
  familyName: string,
  remoteFamily: string,
): number | undefined {
  return SYNTHETIC_BOLD_ASCENT_RATIO_BY_REMOTE_FAMILY.get(remoteFamily)
    ?? SYNTHETIC_BOLD_ASCENT_RATIO_BY_REMOTE_FAMILY.get(extractPrimaryFamily(familyName));
}

function resolveRegularAscentRatio(
  familyName: string,
  remoteFamily: string,
): number | undefined {
  return REGULAR_ASCENT_RATIO_BY_REMOTE_FAMILY.get(remoteFamily)
    ?? REGULAR_ASCENT_RATIO_BY_REMOTE_FAMILY.get(extractPrimaryFamily(familyName));
}

function resolveSyntheticItalicAscentRatio(
  familyName: string,
  remoteFamily: string,
): number | undefined {
  return SYNTHETIC_ITALIC_ASCENT_RATIO_BY_REMOTE_FAMILY.get(remoteFamily)
    ?? SYNTHETIC_ITALIC_ASCENT_RATIO_BY_REMOTE_FAMILY.get(extractPrimaryFamily(familyName));
}

export function compensateRequestedSongMetrics(
  metrics: DetailedFontMetrics,
  font: ResolvedFont,
  match: Pick<LoadedWpsFaceMatch, "remoteFamily" | "requestedStyle" | "resolvedStyle">,
): DetailedFontMetrics {
  if (match.remoteFamily !== "华文宋体") {
    return metrics;
  }
  if (match.resolvedStyle !== "regular") {
    return metrics;
  }
  if (
    match.requestedStyle !== "regular"
    && match.requestedStyle !== "bold"
    && match.requestedStyle !== "bold-italic"
  ) {
    return metrics;
  }

  const primaryFamily = extractPrimaryFamily(font.family);
  const profile = REQUESTED_SONG_METRICS_BY_FAMILY.get(primaryFamily)
    ?? (
      (match.requestedStyle === "bold" || match.requestedStyle === "bold-italic")
      && isWpsSimSunTier1Family(primaryFamily)
        ? REQUESTED_SONG_METRICS_BY_FAMILY.get("SimSun")
        : undefined
    );
  if (!profile) {
    return metrics;
  }

  const measureAscent = font.sizePx * profile.measureAscentPerEm;
  const measureDescent = font.sizePx * profile.measureDescentPerEm;
  const external = font.sizePx * profile.externalPerEm;
  const ascent = measureAscent + external;
  const descent = measureDescent + external;

  return {
    ...metrics,
    ascent,
    descent,
    height: ascent + descent,
    measureAscent,
    measureDescent,
    external,
  };
}

export function compensateBallotBoxAdvanceWidth(
  width: number,
  char: string,
  font: ResolvedFont,
  match: Pick<LoadedWpsFaceMatch, "remoteFamily" | "requestedStyle" | "resolvedStyle">,
): number {
  if (!BALLOT_BOX_CHARS.has(char)) {
    return width;
  }
  if (match.requestedStyle !== "regular" || match.resolvedStyle !== "regular") {
    return width;
  }
  const ratio = BALLOT_BOX_ADVANCE_RATIO_BY_REMOTE_FAMILY.get(match.remoteFamily);
  if (ratio === undefined) {
    return width;
  }
  return Math.max(width, font.sizePx * ratio);
}

export function compensateSyntheticBoldCjkAdvanceWidth(
  width: number,
  char: string,
  font: ResolvedFont,
  match: Pick<LoadedWpsFaceMatch, "remoteFamily" | "requestedStyle">,
): number {
  if (match.requestedStyle !== "bold" && match.requestedStyle !== "bold-italic") {
    return width;
  }
  if (!isCjkCodePoint(char.codePointAt(0))) {
    return width;
  }
  const ratio = SYNTHETIC_BOLD_CJK_ADVANCE_RATIO_BY_REMOTE_FAMILY.get(match.remoteFamily);
  if (ratio === undefined) {
    return width;
  }
  return Math.max(width, font.sizePx * ratio);
}

function rebalanceMetricsToTargetAscentRatio(
  metrics: DetailedFontMetrics,
  targetAscentRatio: number | undefined,
): DetailedFontMetrics {
  if (targetAscentRatio === undefined) {
    return metrics;
  }

  const totalHeight = metrics.ascent + metrics.descent;
  if (!Number.isFinite(totalHeight) || totalHeight <= 0) {
    return metrics;
  }

  const targetAscent = totalHeight * targetAscentRatio;
  const requestedShift = targetAscent - metrics.ascent;
  const maxShift = Math.min(metrics.descent, metrics.measureDescent);
  const shift = Math.min(maxShift, requestedShift);
  if (!Number.isFinite(shift) || shift <= 0.01) {
    return metrics;
  }

  return {
    ...metrics,
    ascent: metrics.ascent + shift,
    descent: Math.max(0, metrics.descent - shift),
    measureAscent: metrics.measureAscent + shift,
    measureDescent: Math.max(0, metrics.measureDescent - shift),
  };
}

function deriveFallbackDetailedMetrics(
  fallback: FontMeasurer,
  font: ResolvedFont,
): DetailedFontMetrics | undefined {
  const detailed = fallback.getDetailedFontMetrics?.(font);
  if (detailed) {
    return detailed;
  }

  const basic = fallback.getFontMetrics(font);
  if (!Number.isFinite(basic.ascent) || !Number.isFinite(basic.descent)) {
    return undefined;
  }

  const height = Math.max(0, basic.ascent + basic.descent);
  return {
    ascent: basic.ascent,
    descent: basic.descent,
    height,
    measureAscent: basic.ascent,
    measureDescent: basic.descent,
    external: Math.max(0, height - basic.ascent - basic.descent),
    emSize: font.sizePx,
  };
}

export function resolvePreferredSystemSongFallbackMetrics(
  fallback: FontMeasurer,
  font: ResolvedFont,
  match: Pick<LoadedWpsFaceMatch, "remoteFamily" | "requestedStyle" | "resolvedStyle">,
): DetailedFontMetrics | undefined {
  const primaryFamily = extractPrimaryFamily(font.family);
  if (match.remoteFamily !== "华文宋体") {
    return undefined;
  }
  if (!isWpsSongFamily(primaryFamily)) {
    return undefined;
  }
  // Direct SimSun-tier requests keep their own WPS-like line metrics even when
  // the web runtime renders through hosted 华文宋体. Falling back to STSong here
  // collapses bold title height in edu-003 and shifts the following table up.
  if (isWpsSimSunTier1Family(primaryFamily)) {
    return undefined;
  }
  if (match.requestedStyle !== "bold" && match.requestedStyle !== "bold-italic") {
    return undefined;
  }
  if (match.resolvedStyle !== "regular" && match.resolvedStyle !== "italic") {
    return undefined;
  }

  return deriveFallbackDetailedMetrics(fallback, {
    ...font,
    family: WPS_SYSTEM_SONG_RENDER_FAMILY,
  });
}

export function compensateHostedRegularMetrics(
  metrics: DetailedFontMetrics,
  font: ResolvedFont,
  match: Pick<LoadedWpsFaceMatch, "remoteFamily" | "requestedStyle" | "resolvedStyle">,
): DetailedFontMetrics {
  if (match.requestedStyle !== "regular" || match.resolvedStyle !== "regular") {
    return metrics;
  }

  return rebalanceMetricsToTargetAscentRatio(
    metrics,
    resolveRegularAscentRatio(font.family, match.remoteFamily),
  );
}

export function compensateSyntheticItalicFallbackMetrics(
  metrics: DetailedFontMetrics,
  font: ResolvedFont,
  match: Pick<LoadedWpsFaceMatch, "remoteFamily" | "requestedStyle" | "resolvedStyle">,
): DetailedFontMetrics {
  if (match.requestedStyle !== "italic" || match.resolvedStyle !== "regular") {
    return metrics;
  }

  return rebalanceMetricsToTargetAscentRatio(
    metrics,
    resolveSyntheticItalicAscentRatio(font.family, match.remoteFamily),
  );
}

export function compensateSyntheticBoldFallbackMetrics(
  metrics: DetailedFontMetrics,
  font: ResolvedFont,
  match: Pick<LoadedWpsFaceMatch, "remoteFamily" | "requestedStyle" | "resolvedStyle">,
): DetailedFontMetrics {
  if (match.requestedStyle !== "bold" && match.requestedStyle !== "bold-italic") {
    return metrics;
  }
  if (match.resolvedStyle !== "regular" && match.resolvedStyle !== "italic") {
    return metrics;
  }

  const targetAscentRatio = resolveSyntheticBoldFallbackAscentRatio(font.family, match.remoteFamily);
  if (targetAscentRatio === undefined) {
    return metrics;
  }

  return rebalanceMetricsToTargetAscentRatio(metrics, targetAscentRatio);
}

export async function preloadWpsWebFontMetricsForRequestedNames(requestedNames: Iterable<string>): Promise<void> {
  const aliasLoads = new Map<string, string>();
  const manifest = await getManifest();

  for (const requestedName of requestedNames) {
    const aliasName = normalizeWpsRequestedName(requestedName);
    if (!aliasName) continue;

    const remoteFamily = resolveWpsRemoteFamily(aliasName, (family) => manifest.has(family));
    if (!remoteFamily) continue;
    aliasLoads.set(aliasName, remoteFamily);
    if (remoteFamily !== aliasName) {
      aliasLoads.set(remoteFamily, remoteFamily);
    }
  }

  await Promise.all(
    [...aliasLoads.entries()].map(([aliasName, remoteFamily]) => loadAliasMetrics(aliasName, remoteFamily)),
  );
}

export class WpsWebFontMetricsMeasurer implements FontMeasurer {
  private detailedMetricsCache = new Map<string, DetailedFontMetrics>();
  private scriptScaleCache = new Map<string, number>();
  private widthCache = new Map<string, number>();

  constructor(
    private fallback: FontMeasurer,
  ) {}

  measureChar(char: string, font: ResolvedFont): number {
    const cacheKey = `${fontKey(font)}|${char}`;
    const cached = this.widthCache.get(cacheKey);
    if (cached !== undefined) return cached;

    let result: number | undefined;
    const match = getLoadedFaceMatchForFont(font);
    const face = match?.face;
    const codePoint = char.codePointAt(0);

    if (face && codePoint !== undefined) {
      const glyphIndex = mapCodePointToGlyphIndex(face.cmap, codePoint);
      const advanceUnits = getGlyphAdvanceUnits(face, glyphIndex);
      if (advanceUnits > 0) {
        result = advanceUnits * font.sizePx / face.unitsPerEm;
      }
    }

    if (result === undefined || !Number.isFinite(result) || result <= 0) {
      result = this.fallback.measureChar(char, font);
    }
    if (Number.isFinite(result) && result > 0) {
      const ballotBoxMatch = match ?? (() => {
        const requestedFamily = extractPrimaryFamily(font.family);
        const remoteFamily = resolveKnownWpsRemoteFamily(requestedFamily)
          ?? BALLOT_BOX_REQUESTED_FAMILY_ALIASES.get(requestedFamily);
        if (!remoteFamily) {
          return undefined;
        }
        const requestedStyle = resolveDesiredWpsFaceStyle(font);
        return {
          remoteFamily,
          requestedStyle,
          resolvedStyle: requestedStyle,
        } as const;
      })();
      if (ballotBoxMatch) {
        result = compensateBallotBoxAdvanceWidth(result, char, font, ballotBoxMatch);
      }
      if (match) {
        result = compensateSyntheticBoldCjkAdvanceWidth(result, char, font, match);
      }
    }

    this.widthCache.set(cacheKey, result);
    return result;
  }

  getDetailedFontMetrics(font: ResolvedFont): DetailedFontMetrics | undefined {
    const cacheKey = fontKey(font);
    const cached = this.detailedMetricsCache.get(cacheKey);
    if (cached) return cached;

    let result: DetailedFontMetrics | undefined;
    const match = getLoadedFaceMatchForFont(font);
    if (match) {
      result = resolvePreferredSystemSongFallbackMetrics(this.fallback, font, match);
      if (!result) {
        result = scaleDetailedMetrics(match.face.detailedMetrics, font.sizePx);
        result = compensateRequestedSongMetrics(result, font, match);
        result = compensateHostedRegularMetrics(result, font, match);
        result = compensateSyntheticItalicFallbackMetrics(result, font, match);
        result = compensateSyntheticBoldFallbackMetrics(result, font, match);
      }
    } else {
      result = this.fallback.getDetailedFontMetrics?.(font);
    }

    if (result) {
      this.detailedMetricsCache.set(cacheKey, result);
    }

    return result;
  }

  getFontMetrics(font: ResolvedFont): { ascent: number; descent: number } {
    const detailed = this.getDetailedFontMetrics(font);
    if (detailed) {
      return {
        ascent: detailed.ascent,
        descent: detailed.descent,
      };
    }

    return this.fallback.getFontMetrics(font);
  }

  getAvgCharWidth(font: ResolvedFont): number | undefined {
    const match = getLoadedFaceMatchForFont(font);
    const avgCharWidthUnits = match?.face.avgCharWidthUnits;
    if (avgCharWidthUnits && avgCharWidthUnits > 0 && match?.face.unitsPerEm) {
      return avgCharWidthUnits * font.sizePx / match.face.unitsPerEm;
    }
    return this.fallback.getAvgCharWidth?.(font);
  }

  getKerningAdjustment(leftChar: string, rightChar: string, font: ResolvedFont): number | undefined {
    return this.fallback.getKerningAdjustment?.(leftChar, rightChar, font);
  }

  getScriptScale(font: ResolvedFont, scriptPos: 1 | 2): number | undefined {
    const cacheKey = `${fontKey(font)}|${scriptPos}`;
    const cached = this.scriptScaleCache.get(cacheKey);
    if (cached !== undefined) return cached;

    let result: number | undefined;
    const match = getLoadedFaceMatchForFont(font);
    const face = match?.face;
    if (face) {
      result = scriptPos === 1 ? face.scriptScaleSuperscript : face.scriptScaleSubscript;
    } else {
      result = this.fallback.getScriptScale?.(font, scriptPos);
    }

    if (result !== undefined) {
      this.scriptScaleCache.set(cacheKey, result);
    }

    return result;
  }
}
