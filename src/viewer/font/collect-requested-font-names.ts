import type {
  WpsChpxPropBag,
  WpsFontTable,
  WpsPropertyRun,
  WpsTheme,
} from "../../ooxml/wps/types";

interface LayoutFontSourceLike {
  chpxRuns: WpsPropertyRun<WpsChpxPropBag>[];
  fontTable: WpsFontTable;
  theme?: WpsTheme;
}

function addIfPresent(target: Set<string>, value: string | undefined): void {
  const normalized = value?.trim();
  if (normalized) target.add(normalized);
}

function addThemeFontNames(target: Set<string>, theme: WpsTheme | undefined): void {
  const major = theme?.baseStyle?.fontScheme?.majorFont;
  const minor = theme?.baseStyle?.fontScheme?.minorFont;

  addIfPresent(target, major?.latinFont?.name);
  addIfPresent(target, major?.eastAsianFont?.name);
  addIfPresent(target, major?.complexScriptFont?.name);
  addIfPresent(target, minor?.latinFont?.name);
  addIfPresent(target, minor?.eastAsianFont?.name);
  addIfPresent(target, minor?.complexScriptFont?.name);
}

function addRunSlotFonts(
  target: Set<string>,
  run: WpsPropertyRun<WpsChpxPropBag>,
  fontTable: WpsFontTable,
): void {
  addIfPresent(target, fontTable.fonts[run.prop.fontNameAscii ?? -1]?.name);
  addIfPresent(target, fontTable.fonts[run.prop.fontNameAscii ?? -1]?.altName);
  addIfPresent(target, fontTable.fonts[run.prop.fontNameAsiaEast ?? -1]?.name);
  addIfPresent(target, fontTable.fonts[run.prop.fontNameAsiaEast ?? -1]?.altName);
  addIfPresent(target, fontTable.fonts[run.prop.fontNameComplex ?? -1]?.name);
  addIfPresent(target, fontTable.fonts[run.prop.fontNameComplex ?? -1]?.altName);
  addIfPresent(target, fontTable.fonts[run.prop.fontNameFtcbi ?? -1]?.name);
  addIfPresent(target, fontTable.fonts[run.prop.fontNameFtcbi ?? -1]?.altName);
}

export function collectRequestedFontNames(source: LayoutFontSourceLike): string[] {
  const names = new Set<string>();

  for (const font of source.fontTable.fonts) {
    addIfPresent(names, font.name);
    addIfPresent(names, font.altName);
  }

  addThemeFontNames(names, source.theme);

  for (const run of source.chpxRuns) {
    addRunSlotFonts(names, run, source.fontTable);
    addIfPresent(names, run.prop.symbolFontName);
    addIfPresent(names, run.prop.rubyData?.rubyFontFamily);
  }

  // Font resolution can synthesize Arial for western fallback runs and
  // placeholder-only paragraphs even when the OOXML never enumerates it.
  addIfPresent(names, "Arial");

  return [...names];
}
