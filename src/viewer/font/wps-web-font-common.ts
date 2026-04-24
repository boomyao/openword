export interface WpsWebFontFace {
  fn: string;
  sf: string;
}

export interface WpsWebFontEntry {
  cssConfig: string;
  faces: WpsWebFontFace[];
  name: string;
}

export interface WpsWebFontMetricsFaceEntry {
  fn: string;
  fs: string;
  js: string;
  jz: number;
  sz: number;
  ts: number;
}

export interface WpsWebFontMetricsEntry {
  cjk: boolean;
  faces: WpsWebFontMetricsFaceEntry[];
  family: string;
  names: string;
}

export type WpsWebFaceStyle = "regular" | "bold" | "italic" | "bold-italic";
export type WpsHostedBoldRenderMode = "default" | "render-regular";

export const WPS_WEB_FONTS_BASE_URL = "https://multiapp2-cache-weboffice.wpscdn.cn/app/weboffice-static/fonts";
export const WPS_WEB_FONTS_MANIFEST_URL = `${WPS_WEB_FONTS_BASE_URL}/wps-fonts.json`;

export const WPS_WEB_FONT_METRICS_BASE_URL = "https://multiapp2-cache-weboffice.wpscdn.cn/app/weboffice-static/font-metrics-wps/fontmetrics";
export const WPS_WEB_FONT_METRICS_MANIFEST_URL = `${WPS_WEB_FONT_METRICS_BASE_URL}/fontmetrics.json`;
export const WPS_SYSTEM_SONG_RENDER_FAMILY = "STSong";

const EXPECTED_SYSTEM_FONT_NAMES = new Set([
  "Arial",
  "Arial Unicode MS",
  "Calibri",
  "Calibri Light",
  "Cambria",
  "Georgia",
  "Times New Roman",
]);

const SONG_FAMILY_NAMES = new Set([
  "SimSun",
  "宋体",
  "NSimSun",
  "新宋体",
  "STSong",
  "华文宋体",
]);

const SIMSUN_TIER1_FAMILY_NAMES = new Set([
  "SimSun",
  "宋体",
  "NSimSun",
  "新宋体",
]);

// Reverse notes:
// analysis/issues/gov/gov-005-title-weight-wps-sdk.md
//
// WPS does not appear to treat every hosted "logical bold" request as browser
// default synthetic bold. For some hosted CJK title families, its final visual
// output is lighter, and the reverse bundle also shows family-specific
// bold-width compensation. Model that as a family-level render policy instead
// of a document-specific patch.
const HOSTED_BOLD_RENDER_MODE_BY_FAMILY = new Map<string, WpsHostedBoldRenderMode>([
  ["方正小标宋简体", "render-regular"],
  ["方正小标宋_GBK", "render-regular"],
  ["FZXiaoBiaoSong-B05S", "render-regular"],
  ["FZXBSJW--GB1-0", "render-regular"],
  ["FZXBSK--GBK1-0", "render-regular"],
]);

/**
 * Cross-name aliases observed in OOXML files and in WPS's own runtime tables.
 * The value is the public WPS web font family we can actually download.
 */
const REMOTE_FONT_ALIASES = new Map<string, string>([
  ["FZXBSJW--GB1-0", "方正小标宋简体"],
  ["FZXiaoBiaoSong-B05S", "方正小标宋简体"],
  ["FZXBSK--GBK1-0", "方正小标宋_GBK"],
  ["FangSong_GB2312", "汉仪仿宋KW"],
  ["方正仿宋_GB2312", "汉仪仿宋KW"],
  ["仿宋", "汉仪仿宋KW"],
  ["仿宋_GB2312", "汉仪仿宋KW"],
  ["FangSong", "汉仪仿宋KW"],
  ["HYFangSongKW", "汉仪仿宋KW"],
  ["等线", "汉仪中等线KW"],
  ["DengXian", "汉仪中等线KW"],
  // WPS reverse maps DengXian Light through the same hosted sans family.
  ["等线 Light", "汉仪中等线KW"],
  ["DengXian Light", "汉仪中等线KW"],
  ["KaiTi", "汉仪楷体KW"],
  ["KaiTi_GB2312", "汉仪楷体KW"],
  ["楷体", "汉仪楷体KW"],
  ["楷体_GB2312", "汉仪楷体KW"],
  ["HYKaiTiKW", "汉仪楷体KW"],
  ["微软雅黑", "汉仪旗黑KW 55S"],
  ["Microsoft YaHei", "汉仪旗黑KW 55S"],
  ["微软雅黑 Light", "汉仪旗黑KW 55S"],
  ["Microsoft YaHei Light", "汉仪旗黑KW 55S"],
  ["STSong", "华文宋体"],
  ["SimSun", "华文宋体"],
  ["宋体", "华文宋体"],
  ["Symbol", "Kingsoft Sign"],
  ["SymbolMT", "Kingsoft Sign"],
  ["Kingsoft Sign", "Kingsoft Sign"],
  ["Cambria Math", "Kingsoft Math"],
  ["Kingsoft Math", "Kingsoft Math"],
  ["Wingdings", "Kingsoft Confetti"],
  ["Wingdings 2", "Kingsoft Confetti"],
  ["Wingdings 3", "Kingsoft Confetti"],
  ["Webdings", "Kingsoft Confetti"],
  ["STFangsong", "华文仿宋"],
  ["华文仿宋", "华文仿宋"],
  ["Kingsoft Confetti", "Kingsoft Confetti"],
]);

export function resolveKnownWpsRemoteFamily(requestedName: string): string | undefined {
  const normalized = normalizeWpsRequestedName(requestedName);
  if (!normalized) return undefined;
  return REMOTE_FONT_ALIASES.get(normalized);
}

export function isWpsSongFamily(requestedName: string): boolean {
  const normalized = normalizeWpsRequestedName(requestedName);
  if (!normalized) return false;
  return SONG_FAMILY_NAMES.has(normalized);
}

export function isWpsSimSunTier1Family(requestedName: string): boolean {
  const normalized = normalizeWpsRequestedName(requestedName);
  if (!normalized) return false;
  return SIMSUN_TIER1_FAMILY_NAMES.has(normalized);
}

export function resolveWpsHostedBoldRenderMode(requestedName: string): WpsHostedBoldRenderMode {
  const normalized = normalizeWpsRequestedName(requestedName);
  if (!normalized) return "default";
  return HOSTED_BOLD_RENDER_MODE_BY_FAMILY.get(normalized) ?? "default";
}

function isMacPlatform(): boolean {
  if (typeof navigator !== "undefined") {
    const userAgentData = (navigator as Navigator & {
      userAgentData?: { platform?: string };
    }).userAgentData;

    const platform = userAgentData?.platform ?? navigator.platform ?? navigator.userAgent;
    return /mac/i.test(platform);
  }

  if (typeof process !== "undefined") {
    return process.platform === "darwin";
  }

  return false;
}

export function resolveWpsRenderFamily(requestedName: string): string | undefined {
  const normalized = normalizeWpsRequestedName(requestedName);
  if (!normalized) return undefined;

  // Keep Song-family request names intact for layout/rendering. The hosted font
  // loader still aliases them onto WPS CDN faces, but preserving the OOXML
  // family lets the metrics layer distinguish SimSun/NSimSun from STSong.
  if (
    normalized === "SimSun"
    || normalized === "宋体"
    || normalized === "NSimSun"
    || normalized === "新宋体"
    || normalized === "STSong"
    || normalized === "华文宋体"
  ) {
    return normalized;
  }

  if (isMacPlatform()) {
    if (normalized === "黑体" || normalized === "SimHei") {
      return "冬青黑体简体中文";
    }
    if (
      normalized === "微软雅黑"
      || normalized === "Microsoft YaHei"
      || normalized === "微软雅黑 Light"
      || normalized === "Microsoft YaHei Light"
      || normalized === "PingFang SC"
      || normalized === "苹方-简"
    ) {
      return "PingFang SC";
    }
  }

  const knownFamily = resolveKnownWpsRemoteFamily(normalized);
  if (knownFamily) return knownFamily;

  return undefined;
}

export function normalizeWpsRequestedName(name: string): string {
  return name.trim();
}

export function isExpectedWpsSystemFont(requestedName: string): boolean {
  const normalized = normalizeWpsRequestedName(requestedName);
  if (!normalized) return false;
  return EXPECTED_SYSTEM_FONT_NAMES.has(normalized);
}

export function resolveWpsRemoteFamily(
  requestedName: string,
  hasFamily: (family: string) => boolean,
): string | undefined {
  const normalized = normalizeWpsRequestedName(requestedName);
  if (!normalized) return undefined;

  const aliasTarget = resolveKnownWpsRemoteFamily(normalized);
  if (aliasTarget && hasFamily(aliasTarget)) return aliasTarget;

  if (hasFamily(normalized)) return normalized;

  // Match the current WPS web behavior more closely on macOS:
  // Songti/FangSong families resolve to WPS-hosted CJK fonts instead of
  // whatever local serif fallback the browser picks.
  if (isMacPlatform()) {
    if ((normalized === "宋体" || normalized === "SimSun") && hasFamily("华文宋体")) {
      return "华文宋体";
    }
    if ((normalized === "仿宋" || normalized === "仿宋_GB2312") && hasFamily("汉仪仿宋KW")) {
      return "汉仪仿宋KW";
    }
  }

  return undefined;
}

export function normalizeWpsFaceStyle(styleFlag: string): WpsWebFaceStyle {
  const normalized = styleFlag.trim().toLowerCase().replace(/\s+/g, "-");
  const isBold = normalized.includes("bold");
  const isItalic = normalized.includes("italic") || normalized.includes("oblique");

  if (isBold && isItalic) return "bold-italic";
  if (isBold) return "bold";
  if (isItalic) return "italic";
  return "regular";
}

export function resolveDesiredWpsFaceStyle(font: { bold: boolean; italic: boolean }): WpsWebFaceStyle {
  if (font.bold && font.italic) return "bold-italic";
  if (font.bold) return "bold";
  if (font.italic) return "italic";
  return "regular";
}

export function getWpsFaceStylePreference(style: WpsWebFaceStyle): WpsWebFaceStyle[] {
  switch (style) {
    case "bold-italic":
      return ["bold-italic", "bold", "italic", "regular"];
    case "bold":
      return ["bold", "regular", "bold-italic", "italic"];
    case "italic":
      return ["italic", "regular", "bold-italic", "bold"];
    case "regular":
    default:
      return ["regular", "bold", "italic", "bold-italic"];
  }
}
