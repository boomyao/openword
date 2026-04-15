/**
 * Downloads WPS font metric files needed by the corpus into the local cache.
 * Run this when the WPS CDN is reachable:
 *   bun tools/download-font-metrics-cache.ts
 */
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { importDocxFromZip } from "../../src/ooxml/import/document-importer";
import { createNodeZipReader } from "../../src/ooxml/opc/node-zip-reader";
import { convertDocumentIRToWps } from "../../src/ooxml/wps/convert";
import { createXmldomXmlParser } from "../../src/ooxml/xml/xmldom-parser";
import { createLayoutDocument } from "../../src/viewer/document/layout-document";
import { collectRequestedFontNames } from "../../src/viewer/font/collect-requested-font-names";
import {
  WPS_WEB_FONT_METRICS_BASE_URL,
  WPS_WEB_FONT_METRICS_MANIFEST_URL,
  resolveWpsRemoteFamily,
  type WpsWebFontMetricsEntry,
} from "../../src/viewer/font/wps-web-font-common";

const CACHE_DIR = resolve(import.meta.dir, "../../fixtures/font-metrics-cache");

async function collectCorpusFontNames(): Promise<Set<string>> {
  const xmlParser = await createXmldomXmlParser();
  const corpusRoot = resolve(import.meta.dir, "../corpus");
  const allFonts = new Set<string>();

  const phases = readdirSync(corpusRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^phase\d+$/.test(entry.name))
    .map((entry) => entry.name)
    .sort((left, right) => parseInt(left.slice("phase".length), 10) - parseInt(right.slice("phase".length), 10));

  for (const phase of phases) {
    const phaseDir = join(corpusRoot, phase);
    const files = readdirSync(phaseDir).filter((f) => f.endsWith(".docx")).sort();
    for (const fileName of files) {
      try {
        const reader = createNodeZipReader(join(phaseDir, fileName));
        const imported = await importDocxFromZip(reader, { xmlParser });
        const { wpsOutput } = convertDocumentIRToWps(imported.document);
        const layoutDoc = createLayoutDocument(wpsOutput);
        for (const f of collectRequestedFontNames(layoutDoc)) allFonts.add(f);
      } catch {}
    }
  }
  return allFonts;
}

async function main(): Promise<void> {
  mkdirSync(CACHE_DIR, { recursive: true });

  // Download manifest
  console.log("Fetching manifest...");
  const manifestResp = await fetch(WPS_WEB_FONT_METRICS_MANIFEST_URL);
  if (!manifestResp.ok) {
    console.error(`Failed to fetch manifest: ${manifestResp.status}. Is the CDN reachable?`);
    process.exit(1);
  }
  const manifestEntries = (await manifestResp.json()) as WpsWebFontMetricsEntry[];
  const manifestMap = new Map(manifestEntries.map((e) => [e.family, e]));
  writeFileSync(join(CACHE_DIR, "fontmetrics.json"), JSON.stringify(manifestEntries));
  console.log(`Manifest: ${manifestEntries.length} families`);

  // Collect corpus font names
  console.log("Scanning corpus for font names...");
  const corpusFonts = await collectCorpusFontNames();
  console.log(`Corpus uses ${corpusFonts.size} unique font names`);

  // Resolve to WPS remote families
  const neededFamilies = new Map<string, WpsWebFontMetricsEntry>();
  for (const name of corpusFonts) {
    const remote = resolveWpsRemoteFamily(name, (f) => manifestMap.has(f));
    if (remote) {
      const entry = manifestMap.get(remote);
      if (entry) neededFamilies.set(remote, entry);
    } else {
      const entry = manifestMap.get(name);
      if (entry) neededFamilies.set(name, entry);
    }
  }
  console.log(`Resolved to ${neededFamilies.size} WPS font families`);

  // Download metric files
  const cached = new Set(readdirSync(CACHE_DIR));
  let downloaded = 0;
  let skipped = 0;
  let failed = 0;

  for (const [family, entry] of neededFamilies) {
    for (const face of entry.faces) {
      for (const fileName of [face.fn, face.js]) {
        if (cached.has(fileName)) {
          skipped++;
          continue;
        }
        const url = `${WPS_WEB_FONT_METRICS_BASE_URL}/${fileName}`;
        try {
          const resp = await fetch(url);
          if (!resp.ok) {
            console.warn(`  FAIL ${fileName}: HTTP ${resp.status}`);
            failed++;
            continue;
          }
          const data = new Uint8Array(await resp.arrayBuffer());
          writeFileSync(join(CACHE_DIR, fileName), data);
          downloaded++;
          console.log(`  OK ${fileName} (${data.length} bytes)`);
        } catch (err) {
          console.warn(`  FAIL ${fileName}: ${err instanceof Error ? err.message : err}`);
          failed++;
        }
      }
    }
  }

  console.log(`\nDone: ${downloaded} downloaded, ${skipped} already cached, ${failed} failed`);
}

await main();
