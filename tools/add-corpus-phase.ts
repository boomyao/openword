/**
 * Picks the next N docx files from the LibreOffice ooxmlexport test suite
 * that haven't been used yet, validates they parse and render without crashing,
 * and copies them into a new corpus phase directory.
 *
 * Usage: bun tools/add-corpus-phase.ts [--count N] [--phase phaseNN]
 *
 * Defaults: 15 files per phase, auto-detects next phase number.
 */
import { readdirSync, existsSync, mkdirSync, copyFileSync } from "node:fs";
import { join, resolve, basename } from "node:path";

import { importDocxFromZip } from "../src/ooxml/import/document-importer";
import { createNodeZipReader } from "../src/ooxml/opc/node-zip-reader";
import { convertDocumentIRToWps } from "../src/ooxml/wps/convert";
import { createXmldomXmlParser } from "../src/ooxml/xml/xmldom-parser";
import { createLayoutDocument } from "../src/viewer/document/layout-document";
import { collectRequestedFontNames } from "../src/viewer/font/collect-requested-font-names";
import {
  preloadWpsWebFontMetricsForRequestedNames,
  WpsWebFontMetricsMeasurer,
} from "../src/viewer/font/wps-web-font-metrics-measurer";
import { DocumentLayouter } from "../src/viewer/layout/document-layouter";
import { EstimationFontMeasurer } from "../src/viewer/measurement/canvas-measurer";
import { renderPageToString } from "../src/viewer/render/svg-page-renderer";
import { getCorpusSampleId } from "../src/corpus/page-count-references";

const REPO_ROOT = resolve(import.meta.dir, "..");
const CORPUS_ROOT = join(REPO_ROOT, "corpus");
const LO_SOURCE = join(REPO_ROOT, "../oneword/vendor/libreoffice-lite/sw/qa/extras/ooxmlexport/data");

// Files with non-deterministic page counts due to font cache warming order
const EXCLUDED_FILES = new Set(["FDO77715.docx"]);

function getUsedSourceFiles(): Set<string> {
  const used = new Set<string>();
  for (const phase of readdirSync(CORPUS_ROOT).filter((d) => /^phase\d+$/.test(d))) {
    const phaseDir = join(CORPUS_ROOT, phase);
    for (const f of readdirSync(phaseDir).filter((n) => n.endsWith(".docx"))) {
      // Extract original filename from corpus-<source>-<NNN>-<original>.docx pattern
      const match = f.match(/^corpus-[a-z]+-\d+-(.+)$/);
      if (match) used.add(match[1]);
      else used.add(f);
    }
  }
  return used;
}

function getNextPhaseNumber(): number {
  const phases = readdirSync(CORPUS_ROOT)
    .filter((d) => /^phase\d+$/.test(d))
    .map((d) => parseInt(d.replace("phase", ""), 10));
  if (phases.length === 0) return 1;
  return Math.max(...phases) + 1;
}

function getNextSampleNumber(): number {
  let maxNum = 0;
  for (const phase of readdirSync(CORPUS_ROOT).filter((d) => /^phase\d+$/.test(d))) {
    const phaseDir = join(CORPUS_ROOT, phase);
    for (const f of readdirSync(phaseDir).filter((n) => n.endsWith(".docx"))) {
      const id = getCorpusSampleId(f);
      const match = id.match(/(\d+)$/);
      if (match) maxNum = Math.max(maxNum, parseInt(match[1], 10));
    }
  }
  return maxNum + 1;
}

async function tryProcessFile(
  filePath: string,
  xmlParser: Awaited<ReturnType<typeof createXmldomXmlParser>>,
): Promise<{ pageCount: number } | null> {
  try {
    const reader = createNodeZipReader(filePath);
    const imported = await importDocxFromZip(reader, { xmlParser });
    const { wpsOutput } = convertDocumentIRToWps(imported.document);
    const layoutDoc = createLayoutDocument(wpsOutput);
    const requestedFontNames = collectRequestedFontNames(layoutDoc);

    await preloadWpsWebFontMetricsForRequestedNames(requestedFontNames);

    const fallback = new EstimationFontMeasurer();
    fallback.setFontMetricsLookup((name) => layoutDoc.getFontMetricsByName(name));

    const measurer = new WpsWebFontMetricsMeasurer(fallback);
    const layouter = new DocumentLayouter(layoutDoc, measurer);
    const pages = layouter.layoutAll();

    if (pages.length === 0) return null;

    // Verify SVG rendering doesn't crash or produce NaN
    for (let i = 0; i < pages.length; i++) {
      const svg = renderPageToString(pages[i]!);
      const sanitized = svg.replace(/data:[^"']+/g, "data:STRIPPED");
      if (/\b(?:NaN|undefined)\b/.test(sanitized)) return null;
    }

    return { pageCount: pages.length };
  } catch {
    return null;
  }
}

// Parse args
const args = process.argv.slice(2);
const countIdx = args.indexOf("--count");
const batchSize = countIdx >= 0 ? parseInt(args[countIdx + 1]!, 10) : 15;
const phaseArgIdx = args.indexOf("--phase");
const phaseNum = phaseArgIdx >= 0 ? parseInt(args[phaseArgIdx + 1]!, 10) : getNextPhaseNumber();

const usedFiles = getUsedSourceFiles();
let nextSampleNum = getNextSampleNumber();

// Get all candidate files, sorted alphabetically
const allSourceFiles = readdirSync(LO_SOURCE)
  .filter((f) => f.endsWith(".docx") && !usedFiles.has(f) && !EXCLUDED_FILES.has(f))
  .sort();

console.log(`Found ${allSourceFiles.length} unused LibreOffice samples.`);
console.log(`Testing candidates for phase${phaseNum} (target: ${batchSize} files)...`);

const xmlParser = await createXmldomXmlParser();
const accepted: Array<{ srcPath: string; sampleId: string; pageCount: number; destName: string }> = [];

for (const srcFile of allSourceFiles) {
  if (accepted.length >= batchSize) break;

  const srcPath = join(LO_SOURCE, srcFile);
  const result = await tryProcessFile(srcPath, xmlParser);

  if (result) {
    const sampleId = `corpus-libreoffice-${nextSampleNum}`;
    const destName = `${sampleId}-${srcFile}`;
    accepted.push({ srcPath, sampleId, pageCount: result.pageCount, destName });
    nextSampleNum++;
    process.stdout.write(`  ✓ ${srcFile} → ${sampleId} (${result.pageCount} pages)\n`);
  } else {
    process.stdout.write(`  ✗ ${srcFile} (skip)\n`);
  }
}

if (accepted.length === 0) {
  console.log("No valid samples found. Aborting.");
  process.exit(1);
}

// Create phase directory and copy files
const phaseDir = join(CORPUS_ROOT, `phase${phaseNum}`);
if (!existsSync(phaseDir)) mkdirSync(phaseDir, { recursive: true });

for (const entry of accepted) {
  copyFileSync(entry.srcPath, join(phaseDir, entry.destName));
}

// Output reference data for page-count-references.ts
console.log(`\nCopied ${accepted.length} files to ${phaseDir}`);
console.log(`\nAdd to WPS_REFERENCE_PAGE_COUNTS in src/corpus/page-count-references.ts:`);
console.log(`  phase${phaseNum}: {`);
for (const entry of accepted) {
  console.log(`    "${entry.sampleId}": ${entry.pageCount},`);
}
console.log(`  },`);
