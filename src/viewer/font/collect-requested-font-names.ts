import type { WpsChpxPropBag, WpsFontTable, WpsPropertyRun } from "../../ooxml/wps/types";

interface LayoutFontSourceLike {
  chpxRuns: WpsPropertyRun<WpsChpxPropBag>[];
  fontTable: WpsFontTable;
}

function addIfPresent(target: Set<string>, value: string | undefined): void {
  const normalized = value?.trim();
  if (normalized) target.add(normalized);
}

export function collectRequestedFontNames(source: LayoutFontSourceLike): string[] {
  const names = new Set<string>();

  for (const font of source.fontTable.fonts) {
    addIfPresent(names, font.name);
    addIfPresent(names, font.altName);
  }

  for (const run of source.chpxRuns) {
    addIfPresent(names, run.prop.symbolFontName);
    addIfPresent(names, run.prop.rubyData?.rubyFontFamily);
  }

  return [...names];
}
