#!/usr/bin/env bun

import { mkdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";

import { attachToTarget, cdpSend, cdpSessionSend, connectBrowser, detachFromTarget, evalInPage } from "../alignment-probe/cdp-util";
import { getCorpusSampleId } from "../../src/corpus/sample-id";
import { importDocxFromZip } from "../../src/ooxml/import/document-importer";
import { createNodeZipReader } from "../../src/ooxml/opc/node-zip-reader";
import { convertDocumentIRToWps } from "../../src/ooxml/wps/convert";
import { createXmldomXmlParser } from "../../src/ooxml/xml/xmldom-parser";
import { createLayoutDocument } from "../../src/viewer/document/layout-document";
import { exportGeometrySnapshotFromPages } from "../../src/viewer/debug/export-geometry-snapshot";
import { collectRequestedFontNames } from "../../src/viewer/font/collect-requested-font-names";
import { createNodeWpsFontMeasurer } from "../../src/viewer/font/node-wps-font-measurer";
import { preloadWpsWebFontMetricsForRequestedNames } from "../../src/viewer/font/wps-web-font-metrics-measurer";
import { DocumentLayouter } from "../../src/viewer/layout/document-layouter";
import {
  buildRenderedTextEntriesEvalExpression,
  mergeVisibleRenderedTextEntriesIntoSnapshot,
  type RenderedTextEntry,
} from "./rendered-svg-text-lines";
import {
  buildRenderedRuleSegmentEvalExpression,
  mergeRenderedRuleSegmentsIntoSnapshot,
} from "./rendered-svg-rule-segments";
import {
  buildRenderedFloatingObjectEvalExpression,
  mergeRenderedFloatingObjectsIntoSnapshot,
} from "./rendered-svg-floating-objects";
import {
  buildRenderedInlineBulletEvalExpression,
  mergeRenderedInlineBulletsIntoSnapshot,
} from "./rendered-svg-inline-bullets";
import {
  buildRenderedTableBorderSegmentEvalExpression,
  buildRenderedTableCellRectEvalExpression,
  mergeRenderedTableBorderSegmentsIntoSnapshot,
  mergeRenderedTableCellRectsIntoSnapshot,
} from "./browser-rendered-table-cell-rects";

const REPO_ROOT = resolve(import.meta.dir, "../..");
const DEFAULT_DOCX_PATH = "raw/docx/phase1/corpus-gov-001-admin-inspection-format.docx";
const DEFAULT_VIEWER_URL = "http://localhost:3100/";

interface CliArgs {
  docxPath: string;
  viewerUrl: string;
  outPath?: string;
}

function parseArgs(argv: string[]): CliArgs {
  let docxPath: string | undefined;
  let viewerUrl = DEFAULT_VIEWER_URL;
  let outPath: string | undefined;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]!;
    if (arg === "--viewer-url" && argv[index + 1]) {
      viewerUrl = argv[index + 1]!;
      index += 1;
      continue;
    }
    if (arg.startsWith("--viewer-url=")) {
      viewerUrl = arg.slice("--viewer-url=".length);
      continue;
    }
    if (arg === "--out" && argv[index + 1]) {
      outPath = argv[index + 1]!;
      index += 1;
      continue;
    }
    if (arg.startsWith("--out=")) {
      outPath = arg.slice("--out=".length);
      continue;
    }
    if (!arg.startsWith("--") && !docxPath) {
      docxPath = arg;
    }
  }

  return {
    docxPath: docxPath ?? DEFAULT_DOCX_PATH,
    viewerUrl,
    outPath,
  };
}

function getDefaultOutputPath(docxPath: string): string {
  const sampleId = basename(docxPath).replace(/\.docx$/i, "");
  return join(
    REPO_ROOT,
    "fixtures/geometry-baselines",
    sampleId,
    "sample.geometry.ow.json",
  );
}

async function buildOwSnapshot(docxPath: string) {
  const absoluteDocxPath = resolve(REPO_ROOT, docxPath);
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(absoluteDocxPath);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const requestedFontNames = collectRequestedFontNames(layoutDoc);

  await preloadWpsWebFontMetricsForRequestedNames(requestedFontNames);

  const measurer = await createNodeWpsFontMeasurer({
    fontMetricsLookup: (name) => layoutDoc.getFontMetricsByName(name),
  });
  const layouter = new DocumentLayouter(layoutDoc, measurer);
  const pages = layouter.layoutAll();
  const snapshot = exportGeometrySnapshotFromPages(pages, {
    sampleId: getCorpusSampleId(docxPath),
    sourcePath: relative(REPO_ROOT, absoluteDocxPath),
    documentText: layoutDoc.text,
    layoutDocument: layoutDoc,
  });
  return snapshot;
}

function buildViewerDocUrl(viewerUrl: string, sourcePath: string): string {
  const url = new URL(viewerUrl);
  url.searchParams.set("doc", `/${sourcePath.replace(/\\/g, "/")}`);
  return url.toString();
}

async function waitForOwViewerRender(
  browserWs: WebSocket,
  sessionId: string,
): Promise<void> {
  const startedAt = Date.now();
  while (Date.now() - startedAt < 60_000) {
    const state = await evalInPage(browserWs, sessionId, `(() => ({
      readyState: document.readyState,
      status: document.getElementById("status")?.textContent ?? "",
      svgCount: document.querySelectorAll("svg.text-page").length,
      pageCount: Array.isArray(window.__owPages) ? window.__owPages.length : 0,
    }))()`);
    if (
      state?.readyState === "complete"
      && typeof state?.status === "string"
      && state.status.startsWith("Done:")
      && Number.isInteger(state?.pageCount)
      && state.pageCount > 0
      && state.svgCount === state.pageCount
    ) {
      return;
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 250));
  }
  throw new Error("Timed out waiting for OpenWord viewer to finish rendering");
}

async function augmentSnapshotWithBrowserRenderedRects(
  browserWs: WebSocket,
  viewerPageUrl: string,
  snapshot: Awaited<ReturnType<typeof buildOwSnapshot>>,
): Promise<void> {
  const { targetId } = await cdpSend(browserWs, "Target.createTarget", {
    url: viewerPageUrl,
    newWindow: false,
    background: true,
  });
  const sessionId = await attachToTarget(browserWs, targetId);

  try {
    await cdpSessionSend(browserWs, sessionId, "Page.enable");
    await cdpSessionSend(browserWs, sessionId, "Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 1200,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await waitForOwViewerRender(browserWs, sessionId);
    const renderedRects = await evalInPage(
      browserWs,
      sessionId,
      buildRenderedTableCellRectEvalExpression(snapshot.pages),
      true,
    );
    const renderedTextEntries = await evalInPage(
      browserWs,
      sessionId,
      buildRenderedTextEntriesEvalExpression(snapshot.pages.length),
      true,
    ) as RenderedTextEntry[][];
    if (Array.isArray(renderedTextEntries)) {
      for (let pageIndex = 0; pageIndex < renderedTextEntries.length; pageIndex += 1) {
        mergeVisibleRenderedTextEntriesIntoSnapshot(
          snapshot,
          pageIndex,
          Array.isArray(renderedTextEntries[pageIndex]) ? renderedTextEntries[pageIndex]! : [],
        );
      }
    }
    mergeRenderedTableCellRectsIntoSnapshot(snapshot, renderedRects);
    const renderedBorders = await evalInPage(
      browserWs,
      sessionId,
      buildRenderedTableBorderSegmentEvalExpression(snapshot.pages),
      true,
    );
    mergeRenderedTableBorderSegmentsIntoSnapshot(snapshot, renderedBorders);
    const renderedRuleSegments = await evalInPage(
      browserWs,
      sessionId,
      buildRenderedRuleSegmentEvalExpression(snapshot.pages.length),
      true,
    );
    mergeRenderedRuleSegmentsIntoSnapshot(snapshot, renderedRuleSegments);
    const renderedFloatingObjects = await evalInPage(
      browserWs,
      sessionId,
      buildRenderedFloatingObjectEvalExpression(snapshot.pages.length),
      true,
    );
    mergeRenderedFloatingObjectsIntoSnapshot(snapshot, renderedFloatingObjects);
    const renderedInlineBullets = await evalInPage(
      browserWs,
      sessionId,
      buildRenderedInlineBulletEvalExpression(snapshot.pages.length),
      true,
    );
    mergeRenderedInlineBulletsIntoSnapshot(snapshot, Array.isArray(renderedInlineBullets) ? renderedInlineBullets : []);
  } finally {
    await detachFromTarget(browserWs, sessionId);
    await cdpSend(browserWs, "Target.closeTarget", { targetId }).catch(() => {
      // ignore close failures on already-closed tabs
    });
  }
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const outputPath = args.outPath
    ? resolve(REPO_ROOT, args.outPath)
    : getDefaultOutputPath(args.docxPath);

  const snapshot = await buildOwSnapshot(args.docxPath);
  const browserWs = await connectBrowser();
  try {
    const viewerPageUrl = buildViewerDocUrl(args.viewerUrl, snapshot.sourcePath ?? args.docxPath);
    await augmentSnapshotWithBrowserRenderedRects(browserWs, viewerPageUrl, snapshot);
  } finally {
    browserWs.close();
  }

  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, JSON.stringify(snapshot, null, 2) + "\n", "utf-8");
  console.log(`Wrote browser geometry snapshot to ${relative(REPO_ROOT, outputPath)}`);
  console.log(`sampleId=${snapshot.sampleId} pages=${snapshot.pageCount}`);
}

await main();
