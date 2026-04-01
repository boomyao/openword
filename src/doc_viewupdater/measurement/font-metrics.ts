import type { FontMetrics, FontScriptClass, StaticLayoutConfig } from "../types";

export interface FontMetricsStore {
  get(family: string, size: number): FontMetrics | undefined;
  set(metrics: FontMetrics): void;
}

const SCRIPT_WIDTH_SCALE: Record<FontScriptClass, number> = {
  cjk: 1.18,
  "latin-upper": 0.72,
  "latin-lower": 0.62,
  digit: 0.66,
  space: 0.34,
  punct: 0.56,
  symbol: 0.72,
};

function readEnvScale(script: FontScriptClass): number | undefined {
  if (typeof process === "undefined" || !process?.env) {
    return undefined;
  }
  const raw = process.env[`LAYOUT_SCALE_${script.replace(/-/g, "_").toUpperCase()}`];
  if (!raw) {
    return undefined;
  }
  const value = Number(raw);
  return Number.isFinite(value) ? value : undefined;
}

export const DEFAULT_STATIC_LAYOUT_CONFIG: StaticLayoutConfig = {
  pageWidth: 793.7333333333336,
  pageHeight: 1122.5333333333333,
  pageGap: 18.86666666666656,
  contentWidth: 530,
  contentHeight: 906,
  contentOriginX: 96,
  contentOriginY: 0,
  defaultFontFamily: "仿宋_GB2312",
  defaultFontSize: 16,
  titleFontFamily: "方正小标宋简体",
  titleFontSize: 22,
  bodyLineHeight: 37.333333333333336,
  titleLineHeight: 36.666666666666664,
  blankLineHeight: 24,
  baselineRatio: 0.8,
};

export class InMemoryFontMetricsStore implements FontMetricsStore {
  private readonly map = new Map<string, FontMetrics>();

  get(family: string, size: number): FontMetrics | undefined {
    return this.map.get(`${family}:${size}`);
  }

  set(metrics: FontMetrics): void {
    this.map.set(`${metrics.family}:${metrics.size}`, metrics);
  }
}

export function classifyFontScript(char: string): FontScriptClass {
  if (!char.trim()) {
    return "space";
  }
  if (/[\u4e00-\u9fff\u3400-\u4dbf\u3000-\u303f\uff00-\uffef]/u.test(char)) {
    return "cjk";
  }
  if (/[A-Z]/.test(char)) {
    return "latin-upper";
  }
  if (/[a-z]/.test(char)) {
    return "latin-lower";
  }
  if (/[0-9]/.test(char)) {
    return "digit";
  }
  if (/[，。；：、（）《》【】“”‘’！？,.!?;:()[\]{}\-\/]/.test(char)) {
    return "punct";
  }
  return "symbol";
}

export function sanitizeLayoutText(text: string): string {
  return text.replace(/[\u0000-\u0008\u000b-\u001f]/g, "");
}

export function loadFontMetrics(source?: unknown): FontMetricsStore {
  if (source instanceof InMemoryFontMetricsStore) {
    return source;
  }
  return new InMemoryFontMetricsStore();
}

export function resolveFontMetrics(
  family = DEFAULT_STATIC_LAYOUT_CONFIG.defaultFontFamily,
  size = DEFAULT_STATIC_LAYOUT_CONFIG.defaultFontSize,
): FontMetrics {
  return {
    family,
    size,
    width: size,
  };
}

function resolveMeasuredFontSize(size: number): number {
  const base = DEFAULT_STATIC_LAYOUT_CONFIG.defaultFontSize;
  if (size <= base) {
    return size;
  }
  // WPS grows horizontal advance slower than a naive linear font-size scale.
  return base + (size - base) * 0.55;
}

export function measureGlyphWidth(char: string, metrics?: FontMetrics): number {
  const resolved = metrics ?? resolveFontMetrics();
  const script = classifyFontScript(char);
  const scale = readEnvScale(script) ?? SCRIPT_WIDTH_SCALE[script];
  return resolveMeasuredFontSize(resolved.size) * scale;
}

export function measureFontWidth(text: string, metrics?: FontMetrics): number {
  const resolved = metrics ?? resolveFontMetrics();
  return sanitizeLayoutText(text)
    .split("")
    .reduce((sum, char) => sum + measureGlyphWidth(char, resolved), 0);
}

export function measureLineHeight(
  metrics?: FontMetrics,
  style: "title" | "heading" | "body" | "blank" = "body",
  config: StaticLayoutConfig = DEFAULT_STATIC_LAYOUT_CONFIG,
): number {
  if (style === "blank") {
    return config.blankLineHeight;
  }
  if (style === "title") {
    return config.titleLineHeight;
  }
  const resolved = metrics ?? resolveFontMetrics();
  return Math.max(config.bodyLineHeight, resolved.size * 2.3333333333333335);
}

export function measureBaseline(
  lineHeight: number,
  config: StaticLayoutConfig = DEFAULT_STATIC_LAYOUT_CONFIG,
): number {
  return lineHeight * config.baselineRatio;
}
