#!/usr/bin/env bun
/**
 * Alignment-probe: render OW pages from a DOCX and rasterize each SVG to PNG.
 *
 * Usage:
 *   bun tools/alignment-probe/render-ow.ts --sample consulate-001
 *   # or with explicit docx path:
 *   bun tools/alignment-probe/render-ow.ts --sample consulate-001 --docx raw/docx/phase1/corpus-consulate-001-notarial-common-forms.docx
 *
 * Rasterization strategy:
 *   Uses the same Chrome instance the user already has open for WPS capture.
 *   Creates a temporary about:blank tab per page, sets its content to a
 *   minimal HTML wrapper containing the OW SVG, and screenshots it via CDP
 *   Page.captureScreenshot (clip = SVG dimensions).
 *
 * Output:
 *   reverse/alignment-probe/<sample>/ow/
 *     page-<N>.svg        <- the OW SVG for page N (from renderPageToString)
 *     page-<N>.png        <- rasterized via Chrome
 *     summary.json        <- pageCount, per-page dimensions
 */

import { mkdirSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

import { importDocxFromZip } from "../../src/ooxml/import/document-importer";
import { createNodeZipReader } from "../../src/ooxml/opc/node-zip-reader";
import { convertDocumentIRToWps } from "../../src/ooxml/wps/convert";
import { createXmldomXmlParser } from "../../src/ooxml/xml/xmldom-parser";
import { createLayoutDocument } from "../../src/viewer/document/layout-document";
import { collectRequestedFontNames } from "../../src/viewer/font/collect-requested-font-names";
import {
  preloadWpsWebFontMetricsForRequestedNames,
  WpsWebFontMetricsMeasurer,
} from "../../src/viewer/font/wps-web-font-metrics-measurer";
import { DocumentLayouter } from "../../src/viewer/layout/document-layouter";
import { EstimationFontMeasurer } from "../../src/viewer/measurement/canvas-measurer";
import { renderPageToString } from "../../src/viewer/render/svg-page-renderer";

import {
  connectBrowser,
  cdpSend,
  cdpSessionSend,
  attachToTarget,
  detachFromTarget,
  evalInPage,
} from "./cdp-util.ts";

function parseArgs() {
  const args = process.argv.slice(2);
  let sample = "";
  let docx = "";
  let svgOnly = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--sample" && args[i + 1]) sample = args[++i]!;
    else if (args[i] === "--docx" && args[i + 1]) docx = args[++i]!;
    else if (args[i] === "--svg-only") svgOnly = true;
  }
  if (!sample) {
    console.error("Usage: bun tools/alignment-probe/render-ow.ts --sample <sample-id> [--docx <path>] [--svg-only]");
    process.exit(1);
  }
  return { sample, docx, svgOnly };
}

function findDocxPath(sample: string, explicit: string): string {
  if (explicit) {
    const abs = resolve(explicit);
    if (!existsSync(abs)) throw new Error(`--docx path not found: ${abs}`);
    return abs;
  }
  // Default: search raw/docx/phase* for a file containing the sample id.
  const corpusRoot = resolve(import.meta.dir, "../../raw/docx");
  const phases = readdirSync(corpusRoot, { withFileTypes: true })
    .filter((e) => e.isDirectory() && /^phase\d+$/.test(e.name))
    .map((e) => e.name)
    .sort((a, b) => parseInt(a.slice(5), 10) - parseInt(b.slice(5), 10));
  for (const phase of phases) {
    const dir = join(corpusRoot, phase);
    const hit = readdirSync(dir).find((f) => f.endsWith(".docx") && f.includes(sample));
    if (hit) return join(dir, hit);
  }
  throw new Error(`No docx found for sample=${sample} under ${corpusRoot}`);
}

async function layoutDocx(docxPath: string) {
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(docxPath);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);

  const requestedFontNames = collectRequestedFontNames(layoutDoc);
  await preloadWpsWebFontMetricsForRequestedNames(requestedFontNames);

  const fallback = new EstimationFontMeasurer();
  fallback.setFontMetricsLookup((name) => layoutDoc.getFontMetricsByName(name));
  const measurer = new WpsWebFontMetricsMeasurer(fallback);
  const layouter = new DocumentLayouter(layoutDoc, measurer);
  return layouter.layoutAll();
}

function buildHtmlWrapper(svg: string, width: number, height: number): string {
  // Minimal wrapper: zero margin, white bg; the SVG sets its own pixel size.
  // Fonts in the doc may not be installed on the host system → rely on
  // Chrome's font-fallback. This will cause glyph-shape deltas between OW
  // raster and WPS raster; callers should treat the OW PNG as diagnostic,
  // not ground truth. (Future: embed @font-face rules matching WPS.)
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
html,body{margin:0;padding:0;background:white;}
body{width:${width}px;height:${height}px;overflow:hidden;}
</style></head><body>${svg}</body></html>`;
}

async function rasterizeViaChrome(
  browserWs: WebSocket,
  html: string,
  width: number,
  height: number,
): Promise<Buffer> {
  // Create a new tab, attach, set content, screenshot, close.
  const { targetId } = await cdpSend(browserWs, "Target.createTarget", {
    url: "about:blank",
    width: Math.max(1, Math.ceil(width)),
    height: Math.max(1, Math.ceil(height)),
    newWindow: false,
    background: true,
  });
  const sessionId = await attachToTarget(browserWs, targetId);
  try {
    await cdpSessionSend(browserWs, sessionId, "Page.enable");
    await cdpSessionSend(browserWs, sessionId, "Emulation.setDeviceMetricsOverride", {
      width: Math.max(1, Math.ceil(width)),
      height: Math.max(1, Math.ceil(height)),
      deviceScaleFactor: 1,
      mobile: false,
    });
    // Set the full document directly — avoids data-URL size limits.
    const html_b64 = Buffer.from(html, "utf-8").toString("base64");
    await cdpSessionSend(browserWs, sessionId, "Page.navigate", {
      url: `data:text/html;base64,${html_b64}`,
    });
    // Wait for load. Poll document.readyState until "complete", max 10s.
    const start = Date.now();
    while (Date.now() - start < 10_000) {
      const state = await evalInPage(browserWs, sessionId, "document.readyState");
      if (state === "complete") break;
      await new Promise((r) => setTimeout(r, 100));
    }
    // One more rAF for paint.
    await new Promise((r) => setTimeout(r, 200));

    const shot = await cdpSessionSend(browserWs, sessionId, "Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: true,
      clip: {
        x: 0,
        y: 0,
        width: Math.max(1, Math.ceil(width)),
        height: Math.max(1, Math.ceil(height)),
        scale: 1,
      },
    });
    return Buffer.from(shot.data as string, "base64");
  } finally {
    await detachFromTarget(browserWs, sessionId);
    await cdpSend(browserWs, "Target.closeTarget", { targetId }).catch(() => {
      // swallow — if tab is already gone
    });
  }
}

function extractSvgSize(svg: string): { width: number; height: number } | null {
  const w = svg.match(/\bwidth="(\d+(?:\.\d+)?)"/);
  const h = svg.match(/\bheight="(\d+(?:\.\d+)?)"/);
  if (!w || !h) return null;
  return { width: parseFloat(w[1]!), height: parseFloat(h[1]!) };
}

async function main() {
  const { sample, docx, svgOnly } = parseArgs();
  const docxPath = findDocxPath(sample, docx);
  console.log(`[ow] sample=${sample} docx=${docxPath} svgOnly=${svgOnly}`);

  const outDir = resolve(
    import.meta.dir,
    `../../reverse/alignment-probe/${sample}/ow`,
  );
  mkdirSync(outDir, { recursive: true });

  console.log("[ow] laying out ...");
  const pages = await layoutDocx(docxPath);
  console.log(`[ow] got ${pages.length} pages`);

  // Always produce SVGs first — these don't need Chrome and are our
  // primary structural artifact.
  const svgs: Array<{ pageIndex: number; svg: string; width: number; height: number }> = [];
  for (let i = 0; i < pages.length; i += 1) {
    const page = pages[i]!;
    const svg = renderPageToString(page);
    const size = extractSvgSize(svg) ?? { width: page.pageWidth, height: page.pageHeight };
    writeFileSync(join(outDir, `page-${i}.svg`), svg, "utf-8");
    svgs.push({ pageIndex: i, svg, width: size.width, height: size.height });
    console.log(`[ow] page ${i}: ${Math.round(size.width)}x${Math.round(size.height)} svg=${svg.length}B`);
  }

  const summary = {
    sample,
    docxPath,
    pageCount: pages.length,
    pages: svgs.map((s) => ({
      pageIndex: s.pageIndex,
      width: s.width,
      height: s.height,
      svgBytes: s.svg.length,
      pngBytes: 0,
    })),
  };

  if (svgOnly) {
    writeFileSync(join(outDir, "summary.json"), JSON.stringify(summary, null, 2) + "\n", "utf-8");
    console.log("[ow] svg-only mode: skipping rasterization.");
    return;
  }

  let browserWs: WebSocket | null = null;
  try {
    browserWs = await connectBrowser();
    console.log("[ow] connected to browser");
  } catch (err) {
    console.error(`[ow] WARNING: could not connect to Chrome (${(err as Error).message}). SVGs saved; rasterization skipped.`);
    writeFileSync(join(outDir, "summary.json"), JSON.stringify(summary, null, 2) + "\n", "utf-8");
    return;
  }

  try {
    for (const entry of svgs) {
      const html = buildHtmlWrapper(entry.svg, entry.width, entry.height);
      const png = await rasterizeViaChrome(browserWs!, html, entry.width, entry.height);
      writeFileSync(join(outDir, `page-${entry.pageIndex}.png`), png);
      const row = summary.pages[entry.pageIndex]!;
      row.pngBytes = png.length;
      console.log(`[ow] page ${entry.pageIndex}: png=${png.length}B`);
    }
  } finally {
    browserWs?.close();
  }

  writeFileSync(join(outDir, "summary.json"), JSON.stringify(summary, null, 2) + "\n", "utf-8");
  console.log("[ow] done.");
}

main().catch((err) => {
  console.error("[ow] ERROR:", err.message);
  process.exit(1);
});
