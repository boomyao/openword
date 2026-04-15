// R121 diagnostic: walk every phase1 baseline, extract every glyphGroup where
// text === " ", join by (lineId range, groupIdx) between OW and WPS snapshots,
// resolve font family + sizePx via PropertyResolver, emit a row per space.
//
// Goal: find out which (family, sizePx) bands need raw hmtx vs 0.5 em.

import { readdirSync, readFileSync, existsSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { Glob } from "bun";

import { getCorpusSampleId } from "../../src/corpus/sample-id";
import { importDocxFromZip } from "../../src/ooxml/import/document-importer";
import { createNodeZipReader } from "../../src/ooxml/opc/node-zip-reader";
import { convertDocumentIRToWps } from "../../src/ooxml/wps/convert";
import { createXmldomXmlParser } from "../../src/ooxml/xml/xmldom-parser";
import { createLayoutDocument } from "../../src/viewer/document/layout-document";
import { PropertyResolver } from "../../src/viewer/document/property-resolver";
import { collectRequestedFontNames } from "../../src/viewer/font/collect-requested-font-names";
import {
  preloadWpsWebFontMetricsForRequestedNames,
  WpsWebFontMetricsMeasurer,
} from "../../src/viewer/font/wps-web-font-metrics-measurer";
import { EstimationFontMeasurer } from "../../src/viewer/measurement/canvas-measurer";

const REPO_ROOT = resolve(import.meta.dir, "../..");
const BASELINES = join(REPO_ROOT, "fixtures/geometry-baselines");

type Line = {
  lineId: string;
  range: { pos: number; len: number };
  glyphGroups: Array<{ text: string; widthSum: number; x: number; charCount: number }>;
};

function collectLines(obj: any, out: Line[] = []): Line[] {
  if (obj && typeof obj === "object") {
    if ("glyphGroups" in obj && "range" in obj && "lineId" in obj) {
      out.push(obj as Line);
    } else if (Array.isArray(obj)) {
      for (const v of obj) collectLines(v, out);
    } else {
      for (const v of Object.values(obj)) collectLines(v, out);
    }
  }
  return out;
}

function keyFor(line: Line): string {
  const lt = (line as any).layoutType ?? "?";
  const src = (line as any).source ?? "?";
  const page = (line as any).pageIndex ?? 0;
  return `${page}:${lt}:${src}:${line.range.pos}:${line.range.len}`;
}

async function findCorpusFile(sampleId: string): Promise<string | null> {
  const glob = new Glob("raw/docx/**/*.docx");
  for await (const file of glob.scan(REPO_ROOT)) {
    if (file.includes(sampleId) || getCorpusSampleId(file) === sampleId) {
      return join(REPO_ROOT, file);
    }
  }
  return null;
}

const xmlParser = await createXmldomXmlParser();

type Row = {
  sample: string;
  lineId: string;
  linePos: number;
  groupIdx: number;
  charPos: number;
  family: string;
  sizePx: number;
  isCjkFace: boolean;
  rawWidth: number;
  wpsWidth: number;
  owWidth: number;
  hardcode: number;
  delta: number;   // wps - raw
};

const rows: Row[] = [];

const sampleDirs = readdirSync(BASELINES, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

for (const dirName of sampleDirs) {
  const wpsPath = join(BASELINES, dirName, "sample.geometry.wps.json");
  const owPath = join(BASELINES, dirName, "sample.geometry.ow.json");
  if (!existsSync(wpsPath) || !existsSync(owPath)) continue;

  const wps = JSON.parse(readFileSync(wpsPath, "utf-8"));
  const ow = JSON.parse(readFileSync(owPath, "utf-8"));
  const sampleId = wps.sampleId || dirName;

  const corpusPath = await findCorpusFile(sampleId);
  if (!corpusPath) continue;

  const reader = createNodeZipReader(corpusPath);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const requested = collectRequestedFontNames(layoutDoc);
  await preloadWpsWebFontMetricsForRequestedNames(requested);
  const fallback = new EstimationFontMeasurer();
  fallback.setFontMetricsLookup((n) => layoutDoc.getFontMetricsByName(n));
  const measurer = new WpsWebFontMetricsMeasurer(fallback);
  const resolver = new PropertyResolver(layoutDoc);

  const wpsLines = collectLines(wps);
  const owLines = collectLines(ow);
  const wpsMap = new Map<string, Line>();
  for (const l of wpsLines) wpsMap.set(keyFor(l), l);

  for (const owLine of owLines) {
    const wpsLine = wpsMap.get(keyFor(owLine));
    if (!wpsLine) continue;
    if (owLine.glyphGroups.length !== wpsLine.glyphGroups.length) continue;

    let charOffset = 0;
    for (let gi = 0; gi < owLine.glyphGroups.length; gi++) {
      const og = owLine.glyphGroups[gi]!;
      const wg = wpsLine.glyphGroups[gi]!;
      if (og.text === " " && wg.text === " ") {
        const charPos = owLine.range.pos + charOffset;
        const chpx = resolver.resolveChpx(charPos);
        const font = chpx.font;
        const rawWidth = measurer.measureChar(" ", font);
        rows.push({
          sample: sampleId,
          lineId: owLine.lineId,
          linePos: owLine.range.pos,
          groupIdx: gi,
          charPos,
          family: font.family,
          sizePx: Math.round(font.sizePx * 100) / 100,
          isCjkFace: false, // filled later from font family heuristic
          rawWidth: Math.round(rawWidth * 1000) / 1000,
          wpsWidth: wg.widthSum,
          owWidth: og.widthSum,
          hardcode: Math.round(font.sizePx * 0.5 * 1000) / 1000,
          delta: Math.round((wg.widthSum - rawWidth) * 1000) / 1000,
        });
      }
      charOffset += og.charCount;
    }
  }
}

const outPath = join(REPO_ROOT, "analysis/issues/topics/space-width-histogram.json");
writeFileSync(outPath, JSON.stringify(rows, null, 2) + "\n");
console.log(`Wrote ${rows.length} rows to ${outPath}`);

// Summary by (family, sizePx)
const byFamilySize = new Map<string, { count: number; rawMatches: number; hardcodeMatches: number; neither: number }>();
for (const r of rows) {
  const key = `${r.family}@${r.sizePx}`;
  const b = byFamilySize.get(key) ?? { count: 0, rawMatches: 0, hardcodeMatches: 0, neither: 0 };
  b.count++;
  const rawOk = Math.abs(r.rawWidth - r.wpsWidth) < 0.05;
  const hcOk = Math.abs(r.hardcode - r.wpsWidth) < 0.05;
  if (rawOk) b.rawMatches++;
  else if (hcOk) b.hardcodeMatches++;
  else b.neither++;
  byFamilySize.set(key, b);
}

const sorted = [...byFamilySize.entries()].sort((a, b) => b[1].count - a[1].count);
console.log("\n=== (family, sizePx) histogram ===");
console.log("total\traw\thc0.5\tneither\tkey");
for (const [k, b] of sorted) {
  console.log(`${b.count}\t${b.rawMatches}\t${b.hardcodeMatches}\t${b.neither}\t${k}`);
}

console.log(`\nTotals: ${rows.length} spaces, ${rows.filter(r => Math.abs(r.rawWidth - r.wpsWidth) < 0.05).length} raw-match, ${rows.filter(r => Math.abs(r.hardcode - r.wpsWidth) < 0.05).length} hardcode-match`);
