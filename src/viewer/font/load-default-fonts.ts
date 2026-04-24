/**
 * Load fonts into a FontServer.
 *
 * Priority: system fonts > bundled open-source fonts.
 * System fonts give accurate metrics matching WPS on the same platform.
 *
 * Provides two loaders:
 *   - loadDefaultFontsFromDisk(): Bun/Node (loads system + bundled fonts)
 *   - loadDefaultFontsFromUrls(): Browser (fetches bundled, uses CSS system fonts)
 */

import { FontServer } from "./font-server";

// ---------------------------------------------------------------------------
// Font manifest
// ---------------------------------------------------------------------------

interface FontDef {
  /** Family name to register in the FontServer */
  name: string;
  /** Filename in fonts/ directory */
  file: string;
}

/** Bundled open-source fonts (fallback when system fonts unavailable). */
export const DEFAULT_FONTS: ReadonlyArray<FontDef> = [
  // CJK
  { name: "Noto Sans SC", file: "NotoSansSC.ttf" },
  { name: "Noto Serif SC", file: "NotoSerifSC.ttf" },
  // Western Sans-Serif (Liberation Sans ≡ Arial)
  { name: "Liberation Sans", file: "LiberationSans-Regular.ttf" },
  { name: "Liberation Sans Bold", file: "LiberationSans-Bold.ttf" },
  { name: "Liberation Sans Italic", file: "LiberationSans-Italic.ttf" },
  // Western Serif (Liberation Serif ≡ Times New Roman)
  { name: "Liberation Serif", file: "LiberationSerif-Regular.ttf" },
  { name: "Liberation Serif Bold", file: "LiberationSerif-Bold.ttf" },
  // Western Mono (Liberation Mono ≡ Courier New)
  { name: "Liberation Mono", file: "LiberationMono-Regular.ttf" },
];

/**
 * macOS system CJK fonts.
 * WPS uses these on macOS: 华文宋体 (STSong/Songti SC), 冬青黑体简体中文 (Hiragino Sans GB).
 */
const HOME_DIR = typeof process !== "undefined" ? process.env.HOME : undefined;

export const MACOS_SYSTEM_FONTS: ReadonlyArray<{ name: string; paths: readonly string[] }> = [
  // Songti SC (华文宋体/STSong) — serif, maps to 宋体/SimSun
  { name: "Songti SC", paths: ["/System/Library/Fonts/Supplemental/Songti.ttc"] },
  // PingFang SC (苹方-简) — WPS routes YaHei-family requests here on macOS.
  {
    name: "PingFang SC",
    paths: [
      ...(HOME_DIR ? [`${HOME_DIR}/Library/Application Support/com.electron.lark.font_workaround/PingFang.ttc`] : []),
      "/System/Library/Fonts/PingFang.ttc",
    ],
  },
  // Hiragino Sans GB (冬青黑体简体中文) — sans-serif, maps to 黑体/SimHei
  { name: "Hiragino Sans GB", paths: ["/System/Library/Fonts/Hiragino Sans GB.ttc"] },
  // Western system fonts
  { name: "Arial", paths: ["/System/Library/Fonts/Supplemental/Arial.ttf"] },
  { name: "Arial Bold", paths: ["/System/Library/Fonts/Supplemental/Arial Bold.ttf"] },
  { name: "Arial Italic", paths: ["/System/Library/Fonts/Supplemental/Arial Italic.ttf"] },
  { name: "Times New Roman", paths: ["/System/Library/Fonts/Supplemental/Times New Roman.ttf"] },
  { name: "Times New Roman Bold", paths: ["/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf"] },
  { name: "Courier New", paths: ["/System/Library/Fonts/Supplemental/Courier New.ttf"] },
];

// ---------------------------------------------------------------------------
// Bun/Node loader
// ---------------------------------------------------------------------------

/**
 * Load fonts from disk: system fonts first, then bundled fonts as fallback.
 *
 * @param fontsDir - Path to bundled fonts directory (default: "fonts")
 */
export async function loadDefaultFontsFromDisk(
  server: FontServer,
  fontsDir = "fonts",
): Promise<void> {
  // 1. Try system fonts first (macOS)
  for (const def of MACOS_SYSTEM_FONTS) {
    for (const path of def.paths) {
      try {
        const file = Bun.file(path);
        if (!(await file.exists())) {
          continue;
        }
        const data = await file.arrayBuffer();
        server.loadFont(def.name, data);
        break;
      } catch { /* not found */ }
    }
  }

  // 2. Load bundled fonts (skip if system equivalent already loaded)
  for (const def of DEFAULT_FONTS) {
    if (server.hasFont(def.name)) continue;
    const path = `${fontsDir}/${def.file}`;
    const file = Bun.file(path);
    if (await file.exists()) {
      const data = await file.arrayBuffer();
      server.loadFont(def.name, data);
    }
  }

  server.registerDefaultAliases();
}

// ---------------------------------------------------------------------------
// Browser loader
// ---------------------------------------------------------------------------

/**
 * Load bundled fonts from URLs (browser).
 * System fonts are accessed via CSS font-family fallback, not @font-face.
 */
export async function loadDefaultFontsFromUrls(
  server: FontServer,
  baseUrl: string,
  fontNames?: string[],
): Promise<void> {
  const fontsToLoad = fontNames
    ? DEFAULT_FONTS.filter((d) => fontNames.includes(d.name))
    : DEFAULT_FONTS;

  const results = await Promise.allSettled(
    fontsToLoad.map(async (def) => {
      const url = `${baseUrl.replace(/\/$/, "")}/${def.file}`;
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`Failed to fetch ${url}: ${resp.status}`);
      const data = await resp.arrayBuffer();
      server.loadFont(def.name, data);
    }),
  );

  results.forEach((r, i) => {
    if (r.status === "rejected") {
      console.warn(`[FontServer] Failed to load ${fontsToLoad[i]?.name}:`, r.reason);
    }
  });

  server.registerDefaultAliases();
}
