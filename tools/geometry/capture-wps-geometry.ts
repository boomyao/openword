#!/usr/bin/env bun
/**
 * Automated WPS geometry baseline capture via Chrome DevTools Protocol.
 *
 * Usage:
 *   bun tools/geometry/capture-wps-geometry.ts --url <kdocs-url> --sample <sample-id>
 *
 * Example:
 *   bun tools/geometry/capture-wps-geometry.ts \
 *     --url https://www.kdocs.cn/l/cfDAX5JZUj2Q \
 *     --sample corpus-court-001-guarantee-insurance-complaint
 *
 * Prerequisites:
 *   - Chrome must be running with --remote-debugging-port=9222
 *   - The target document must already be open in a Chrome tab
 */

import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  assertCurrentStrictGeometrySnapshot,
  type GeometrySnapshot,
} from "../../src/viewer/debug/export-geometry-snapshot";
import { getCorpusSampleId } from "../../src/corpus/sample-id";
import {
  buildRenderedTableBorderSegmentEvalExpression,
  buildRenderedTableCellRectEvalExpression,
  captureTableBorderSegmentsFromSvgMarkup,
  mergeRenderedTableBorderSegmentsIntoSnapshot,
  mergeRenderedTableCellRectsIntoSnapshot,
} from "./browser-rendered-table-cell-rects";
import {
  captureRenderedTextEntriesFromSvgMarkup,
  mergeVisibleRenderedTextEntriesIntoSnapshot,
  type RenderedTextEntry,
} from "./rendered-svg-text-lines";
import {
  captureRuleSegmentsFromSvgMarkup,
  mergeRenderedRuleSegmentsIntoSnapshot,
} from "./rendered-svg-rule-segments";
import { captureTopShapeObjectsFromSvgMarkup } from "./rendered-svg-floating-objects";
import {
  captureRenderedInlineBulletsFromSvgMarkup,
  buildVisibleRenderedInlineBulletEvalExpression,
  mergeRenderedInlineBulletsIntoSnapshot,
} from "./rendered-svg-inline-bullets";

const DEFAULT_BROWSER_WS_FILE = join(
  process.env.HOME!,
  "Library/Application Support/Google/Chrome/DevToolsActivePort",
);

function parseArgs() {
  const args = process.argv.slice(2);
  let url = "";
  let sample = "";
  let sourcePath = "";
  let fast = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--url" && args[i + 1]) url = args[++i];
    else if (args[i] === "--sample" && args[i + 1]) sample = args[++i];
    else if (args[i] === "--source-path" && args[i + 1]) sourcePath = args[++i];
    else if (args[i] === "--fast") fast = true;
  }

  if (!url || !sample) {
    console.error("Usage: bun tools/geometry/capture-wps-geometry.ts --url <kdocs-url> --sample <sample-id> [--fast]");
    process.exit(1);
  }

  if (!sourcePath) {
    sourcePath = `raw/docx/phase1/${sample}.docx`;
  }

  return { url, sample, sourcePath, fast };
}

function getBrowserWsUrl(): string {
  const overrideWsUrl = process.env.OPENWORD_CHROME_BROWSER_WS_URL?.trim();
  if (overrideWsUrl) {
    return overrideWsUrl;
  }
  const browserWsFile =
    process.env.OPENWORD_CHROME_DEVTOOLS_ACTIVE_PORT?.trim()
    || (process.env.OPENWORD_CHROME_USER_DATA_DIR?.trim()
      ? join(process.env.OPENWORD_CHROME_USER_DATA_DIR.trim(), "DevToolsActivePort")
      : DEFAULT_BROWSER_WS_FILE);
  if (!existsSync(browserWsFile)) {
    throw new Error(
      `Chrome DevToolsActivePort not found at ${browserWsFile}. Is Chrome running with --remote-debugging-port on the selected user-data-dir?`,
    );
  }
  const lines = readFileSync(browserWsFile, "utf-8").trim().split("\n");
  const port = lines[0];
  const path = lines[1];
  return `ws://127.0.0.1:${port}${path}`;
}

export function normalizeSnapshotPageMainRanges(snapshot: GeometrySnapshot): void {
  for (const page of snapshot.pages ?? []) {
    if (!Array.isArray(page.lines) || page.lines.length === 0) {
      continue;
    }
    const mainLines = page.lines.filter((line) => line.source === "main");
    if (mainLines.length === 0) {
      continue;
    }
    let minPos = Number.POSITIVE_INFINITY;
    let maxEnd = Number.NEGATIVE_INFINITY;
    for (const line of mainLines) {
      minPos = Math.min(minPos, line.range.pos);
      maxEnd = Math.max(maxEnd, line.range.pos + line.range.len);
    }
    if (!Number.isFinite(minPos) || !Number.isFinite(maxEnd) || maxEnd <= minPos) {
      continue;
    }
    page.mainRange = {
      pos: minPos,
      len: maxEnd - minPos,
    };
  }
}

function cdpSend(ws: WebSocket, method: string, params: Record<string, unknown> = {}): Promise<any> {
  const id = Math.floor(Math.random() * 1e9);
  return new Promise((resolve, reject) => {
    let handler: (event: MessageEvent) => void;
    const timeout = setTimeout(() => {
      ws.removeEventListener("message", handler);
      reject(new Error(`CDP timeout: ${method}`));
    }, 30_000);
    handler = (event: MessageEvent) => {
      const data = JSON.parse(event.data as string);
      if (data.id === id) {
        ws.removeEventListener("message", handler);
        clearTimeout(timeout);
        if (data.error) reject(new Error(JSON.stringify(data.error)));
        else resolve(data.result);
      }
    };
    ws.addEventListener("message", handler);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function connectBrowser(): Promise<WebSocket> {
  const wsUrl = getBrowserWsUrl();
  console.log(`Connecting to browser: ${wsUrl.replace(/\/devtools\/browser\/.*/, "/devtools/browser/***")}`);

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("Connection timeout")), 5000);
    const ws = new WebSocket(wsUrl);
    ws.onopen = () => {
      clearTimeout(timeout);
      resolve(ws);
    };
    ws.onerror = (e) => {
      clearTimeout(timeout);
      reject(new Error("Failed to connect to Chrome CDP"));
    };
  });
}

async function findPageTarget(browserWs: WebSocket, urlFragment: string): Promise<string> {
  const result = await cdpSend(browserWs, "Target.getTargets");
  const pages = result.targetInfos.filter(
    (t: any) => t.type === "page" && t.url.includes(urlFragment),
  );

  if (pages.length === 0) {
    throw new Error(`No page found matching URL fragment: ${urlFragment}`);
  }

  if (pages.length > 1) {
    console.warn(`Warning: ${pages.length} pages match, using first: ${pages[0].url}`);
  }

  return pages[0].targetId;
}

async function attachToTarget(browserWs: WebSocket, targetId: string): Promise<string> {
  const result = await cdpSend(browserWs, "Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  return result.sessionId;
}

function cdpSendSession(
  ws: WebSocket,
  sessionId: string,
  method: string,
  params: Record<string, unknown> = {},
): Promise<any> {
  const id = Math.floor(Math.random() * 1e9);
  return new Promise((resolve, reject) => {
    let handler: (event: MessageEvent) => void;
    const timeout = setTimeout(() => {
      ws.removeEventListener("message", handler);
      reject(new Error(`CDP session timeout: ${method}`));
    }, 120_000);
    handler = (event: MessageEvent) => {
      const data = JSON.parse(event.data as string);
      if (data.id === id) {
        ws.removeEventListener("message", handler);
        clearTimeout(timeout);
        if (data.error) reject(new Error(JSON.stringify(data.error)));
        else resolve(data.result);
      }
    };
    ws.addEventListener("message", handler);
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
}

async function evaluateInPage(
  ws: WebSocket,
  sessionId: string,
  expression: string,
  awaitPromise = false,
): Promise<any> {
  const result = await cdpSendSession(ws, sessionId, "Runtime.evaluate", {
    expression,
    awaitPromise,
    returnByValue: true,
  });

  if (result.exceptionDetails) {
    throw new Error(
      `JS evaluation error: ${JSON.stringify(result.exceptionDetails)}`,
    );
  }

  return result.result?.value;
}

function buildSettledCaptureExpression(sample: string, sourcePath: string): string {
  const options = JSON.stringify({
    sampleId: sample,
    sourcePath,
  });
  return `(() => {
    const geometry = window.__DOC_VIEWUPDATER_GEOMETRY__;
    const captureOptions = ${options};
    const fallbackDelayMs = 35000;
    const fallbackCapture = async () => {
      try {
        await geometry.waitForStableLayout({
          timeoutMs: 12000,
          pollMs: 250,
          stableTicks: 3,
        });
      } catch {}
      return geometry.exportJSON(captureOptions);
    };
    return Promise.race([
      geometry.exportJSONWhenSettled(captureOptions),
      new Promise((resolve) => {
        setTimeout(async () => {
          resolve(await fallbackCapture());
        }, fallbackDelayMs);
      }),
    ]);
  })()`;
}

function buildScrollToVirtualPageExpression(pageIndex: number, pageCount: number): string {
  return `(async () => {
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const workspace = document.getElementById("workspace");
    if (!workspace) {
      return false;
    }
    const units = Array.from(document.querySelectorAll(".canvas-unit"));
    let targetScrollTop = ${pageCount} > 1
      ? Math.max(0, workspace.scrollHeight - workspace.clientHeight) * ${pageIndex} / (${pageCount} - 1)
      : 0;
    if (units.length > 0) {
      const firstUnit = units[0];
      const secondUnit = units[1];
      const firstTop = firstUnit.offsetTop;
      const inferredStep = secondUnit
        ? Math.max(1, secondUnit.offsetTop - firstTop)
        : Math.max(1, firstUnit.offsetHeight + 16);
      targetScrollTop = Math.max(0, firstTop + inferredStep * ${pageIndex});
    }
    for (let attempt = 0; attempt < 12; attempt += 1) {
      workspace.scrollTop = targetScrollTop;
      workspace.dispatchEvent(new Event("scroll", { bubbles: true }));
      await sleep(120);
      if (Math.abs(workspace.scrollTop - targetScrollTop) <= 1) {
        break;
      }
    }
    for (let attempt = 0; attempt < 40; attempt += 1) {
      await sleep(100);
      const unit = document.querySelector(".canvas-unit");
      if (!unit) {
        continue;
      }
      const svg = unit.querySelector("svg.text-page");
      if (svg && !unit.classList.contains("doc-pending-canvas-unit")) {
        await sleep(250);
        break;
      }
    }
    return true;
  })()`;
}

async function captureVisibleTopShapeObjects(
  browserWs: WebSocket,
  sessionId: string,
  pageIndex: number,
): Promise<Array<{
  objectId: string;
  pageIndex: number;
  kind: string;
  rect: { left: number; top: number; right: number; bottom: number };
  textDigest?: string;
}>> {
  const objects = await evaluateInPage(
    browserWs,
    sessionId,
    `window.__DOC_VIEWUPDATER_GEOMETRY__.captureVisibleTopShapeObjects(${pageIndex})`,
    true,
  );
  return Array.isArray(objects) ? objects : [];
}

async function captureVisibleRenderedTextEntries(
  browserWs: WebSocket,
  sessionId: string,
  pageIndex: number,
): Promise<RenderedTextEntry[]> {
  const entries = await evaluateInPage(
    browserWs,
    sessionId,
    `window.__DOC_VIEWUPDATER_GEOMETRY__.captureVisibleRenderedTextEntries(${pageIndex})`,
    true,
  );
  return Array.isArray(entries) ? entries : [];
}

type CapturedTopShapeObject = {
  objectId: string;
  pageIndex: number;
  kind: string;
  rect: { left: number; top: number; right: number; bottom: number };
  textDigest?: string;
};

function rectArea(rect: { left: number; top: number; right: number; bottom: number } | undefined): number {
  if (!rect) {
    return 0;
  }
  return Math.max(0, rect.right - rect.left) * Math.max(0, rect.bottom - rect.top);
}

function rectIntersectionArea(
  left: { left: number; top: number; right: number; bottom: number } | undefined,
  right: { left: number; top: number; right: number; bottom: number } | undefined,
): number {
  if (!left || !right) {
    return 0;
  }
  const width = Math.min(left.right, right.right) - Math.max(left.left, right.left);
  const height = Math.min(left.bottom, right.bottom) - Math.max(left.top, right.top);
  return Math.max(0, width) * Math.max(0, height);
}

function isDuplicateCapturedTopShapeObject(
  existing: GeometrySnapshot["objects"][number],
  captured: CapturedTopShapeObject,
): boolean {
  if (
    existing.pageIndex !== captured.pageIndex
    || existing.kind !== "textbox-shape"
    || !existing.textDigest
    || existing.textDigest !== captured.textDigest
  ) {
    return false;
  }
  const overlap = rectIntersectionArea(existing.rect, captured.rect);
  const minArea = Math.min(rectArea(existing.rect), rectArea(captured.rect));
  return minArea > 0 && overlap / minArea >= 0.75;
}

export function mergeVisibleTopShapeObjectsIntoSnapshot(
  snapshot: GeometrySnapshot,
  pageIndex: number,
  objects: CapturedTopShapeObject[],
): void {
  if (!Array.isArray(snapshot.objects) || !snapshot.pages?.[pageIndex]) {
    return;
  }
  const objectsToMerge = objects.filter((object) =>
    !snapshot.objects.some((existing) => isDuplicateCapturedTopShapeObject(existing, object))
  );

  const page = snapshot.pages[pageIndex] as {
    outerRect?: { top: number; bottom: number };
    objects?: Array<{ objectId: string }>;
    objectRefs?: Array<{ objectId: string }>;
  };
  const replacementIds = new Set(objectsToMerge.map((object) => object.objectId));
  if (page.outerRect) {
    const footerBandTop = page.outerRect.bottom - 160;
    const headerBandBottom = page.outerRect.top + 160;
    const removedIds = new Set<string>();
    snapshot.objects = snapshot.objects.filter((object: {
      objectId: string;
      pageIndex: number;
      kind?: string;
      range?: unknown;
      anchorRange?: unknown;
      rect?: { top: number; bottom: number };
    }) => {
      if (object.pageIndex !== pageIndex) {
        return true;
      }
      if (replacementIds.has(object.objectId)) {
        return false;
      }
      if (
        object.kind !== "floating-shape"
        || object.range
        || object.anchorRange
        || !object.rect
      ) {
        return true;
      }
      const isMarginBandObject = object.rect.bottom >= footerBandTop || object.rect.top <= headerBandBottom;
      if (!isMarginBandObject) {
        return true;
      }
      removedIds.add(object.objectId);
      return false;
    });
    if (removedIds.size > 0 && Array.isArray(page.objectRefs)) {
      page.objectRefs = page.objectRefs.filter((ref) => !removedIds.has(ref.objectId));
    }
    if (removedIds.size > 0 && Array.isArray(page.objects)) {
      page.objects = page.objects.filter((ref) => !removedIds.has(ref.objectId));
    }
  }

  const objectIds = new Set(snapshot.objects.map((object: { objectId: string }) => object.objectId));
  for (const object of objectsToMerge) {
    if (objectIds.has(object.objectId)) {
      continue;
    }
    snapshot.objects.push(object);
    objectIds.add(object.objectId);
  }

  if (!Array.isArray(page.objectRefs)) {
    page.objectRefs = [];
  }
  if (!Array.isArray(page.objects)) {
    page.objects = [];
  }
  const liveObjectIds = new Set(snapshot.objects.map((object: { objectId: string }) => object.objectId));
  page.objectRefs = page.objectRefs.filter((ref) => liveObjectIds.has(ref.objectId));
  page.objects = page.objects.filter((ref) => liveObjectIds.has(ref.objectId));

  const refIds = new Set(page.objectRefs.map((ref) => ref.objectId));
  for (const object of objectsToMerge) {
    if (refIds.has(object.objectId)) {
      continue;
    }
    page.objectRefs.push({ objectId: object.objectId });
    refIds.add(object.objectId);
  }
  const pageObjectIds = new Set(page.objects.map((ref) => ref.objectId));
  for (const object of objectsToMerge) {
    if (pageObjectIds.has(object.objectId)) {
      continue;
    }
    page.objects.push({ objectId: object.objectId });
    pageObjectIds.add(object.objectId);
  }
}

function getAlignmentProbeSampleId(sample: string, sourcePath: string): string {
  const corpusSampleId = getCorpusSampleId(sourcePath || sample);
  return corpusSampleId.replace(/^corpus-/, "");
}

function loadCapturedProbeRuleSegments(
  sample: string,
  sourcePath: string,
  pageIndex: number,
): ReturnType<typeof captureRuleSegmentsFromSvgMarkup> {
  const svgPath = getCapturedProbeSvgPath(sample, sourcePath, pageIndex);
  if (!svgPath) {
    return undefined;
  }
  return captureRuleSegmentsFromSvgMarkup(readFileSync(svgPath, "utf-8"));
}

function loadCapturedProbeTableBorderSegments(
  sample: string,
  sourcePath: string,
  pageIndex: number,
  page: GeometrySnapshot["pages"][number],
): ReturnType<typeof captureTableBorderSegmentsFromSvgMarkup> {
  const svgPath = getCapturedProbeSvgPath(sample, sourcePath, pageIndex);
  if (!svgPath) {
    return undefined;
  }
  return captureTableBorderSegmentsFromSvgMarkup(readFileSync(svgPath, "utf-8"), page);
}

function loadCapturedProbeTopShapeObjects(
  sample: string,
  sourcePath: string,
  pageIndex: number,
): CapturedTopShapeObject[] | null {
  const svgPath = getCapturedProbeSvgPath(sample, sourcePath, pageIndex);
  if (!svgPath) {
    return null;
  }
  return captureTopShapeObjectsFromSvgMarkup(readFileSync(svgPath, "utf-8"), pageIndex);
}

function getCapturedProbeSvgPath(
  sample: string,
  sourcePath: string,
  pageIndex: number,
): string | null {
  const probeSampleId = getAlignmentProbeSampleId(sample, sourcePath);
  const svgPath = resolve(
    import.meta.dir,
    `../../reverse/alignment-probe/${probeSampleId}/wps/page-${pageIndex}.svg`,
  );
  if (!existsSync(svgPath)) {
    return null;
  }
  return svgPath;
}

function getCapturedProbeSvgPaths(
  sample: string,
  sourcePath: string,
  pageIndex: number,
): string[] {
  const probeSampleId = getAlignmentProbeSampleId(sample, sourcePath);
  const probeDir = resolve(
    import.meta.dir,
    `../../reverse/alignment-probe/${probeSampleId}/wps`,
  );
  if (!existsSync(probeDir)) {
    return [];
  }
  const exactName = `page-${pageIndex}.svg`;
  const splitPrefix = `page-${pageIndex}.svg-`;
  return readdirSync(probeDir)
    .filter((name) => name === exactName || (name.startsWith(splitPrefix) && name.endsWith(".svg")))
    .sort((left, right) => left.localeCompare(right, undefined, { numeric: true }))
    .map((name) => resolve(probeDir, name));
}

function loadCapturedProbeTextEntries(
  sample: string,
  sourcePath: string,
  pageIndex: number,
): RenderedTextEntry[] {
  const svgPath = getCapturedProbeSvgPath(sample, sourcePath, pageIndex);
  if (!svgPath) {
    return [];
  }
  return captureRenderedTextEntriesFromSvgMarkup(readFileSync(svgPath, "utf-8"), pageIndex);
}

function loadCapturedProbeInlineBullets(
  sample: string,
  sourcePath: string,
  pageIndex: number,
): ReturnType<typeof captureRenderedInlineBulletsFromSvgMarkup> | null {
  const svgPaths = getCapturedProbeSvgPaths(sample, sourcePath, pageIndex);
  if (svgPaths.length === 0) {
    return null;
  }
  return svgPaths.flatMap((svgPath) =>
    captureRenderedInlineBulletsFromSvgMarkup(readFileSync(svgPath, "utf-8"), pageIndex)
  );
}

async function main() {
  const { url, sample, sourcePath, fast } = parseArgs();
  const urlFragment = new URL(url).pathname.split("/").pop()!;

  console.log(`Target URL fragment: ${urlFragment}`);
  console.log(`Sample ID: ${sample}`);

  // 1. Connect to browser
  const browserWs = await connectBrowser();
  console.log("Connected to browser.");

  // 2. Find target page
  const targetId = await findPageTarget(browserWs, urlFragment);
  console.log(`Found target: ${targetId}`);

  // 3. Attach to page
  const sessionId = await attachToTarget(browserWs, targetId);
  console.log(`Attached session: ${sessionId}`);

  // 4. Check if capture script is already loaded
  const alreadyLoaded = await evaluateInPage(
    browserWs,
    sessionId,
    "typeof window.__DOC_VIEWUPDATER_GEOMETRY__",
  );
  console.log(`Capture script status: ${alreadyLoaded}`);

  // 5. Always inject the latest capture script so runtime standard changes
  // take effect even if the page already has an older helper attached.
  console.log("Injecting geometry-capture.js...");
  const scriptPath = resolve(
    import.meta.dir,
    "../../runtime/geometry-capture.js",
  );
  const scriptCode = readFileSync(scriptPath, "utf-8");
  await evaluateInPage(browserWs, sessionId, scriptCode);

  const check = await evaluateInPage(
    browserWs,
    sessionId,
    "typeof window.__DOC_VIEWUPDATER_GEOMETRY__",
  );
  if (check !== "object") {
    throw new Error(`Injection failed, got: ${check}`);
  }
  console.log("Capture script injected successfully.");

  // 6. Run capture
  const captureMethod = fast ? "exportJSON" : "exportJSONWhenSettled";
  console.log(`Running ${captureMethod}...`);
  const jsonString = await evaluateInPage(
    browserWs,
    sessionId,
    fast
      ? `window.__DOC_VIEWUPDATER_GEOMETRY__.${captureMethod}({
      sampleId: ${JSON.stringify(sample)},
      sourcePath: ${JSON.stringify(sourcePath)},
    })`
      : buildSettledCaptureExpression(sample, sourcePath),
    !fast,
  );

  if (!jsonString || typeof jsonString !== "string") {
    throw new Error(`Capture returned unexpected result: ${typeof jsonString}`);
  }

  // 7. Validate the snapshot
  const snapshot = JSON.parse(jsonString);
  assertCurrentStrictGeometrySnapshot(snapshot, "captured WPS snapshot");
  const renderedLineRects = [];
  const renderedCellRects = [];
  const renderedBorderSegments = [];
  const renderedRuleSegments = [];
  const renderedInlineBullets = [];
  for (let pageIndex = 0; pageIndex < snapshot.pages.length; pageIndex += 1) {
    await evaluateInPage(
      browserWs,
      sessionId,
      buildScrollToVirtualPageExpression(pageIndex, snapshot.pages.length),
      true,
    );
    const capturedProbeTopShapeObjects = loadCapturedProbeTopShapeObjects(sample, sourcePath, pageIndex);
    mergeVisibleTopShapeObjectsIntoSnapshot(
      snapshot,
      pageIndex,
      capturedProbeTopShapeObjects
        ?? await captureVisibleTopShapeObjects(browserWs, sessionId, pageIndex),
    );
    const capturedProbeTextEntries = loadCapturedProbeTextEntries(sample, sourcePath, pageIndex);
    mergeVisibleRenderedTextEntriesIntoSnapshot(
      snapshot,
      pageIndex,
      capturedProbeTextEntries.length > 0
        ? capturedProbeTextEntries
        : await captureVisibleRenderedTextEntries(browserWs, sessionId, pageIndex),
    );
    const pageRects = await evaluateInPage(
      browserWs,
      sessionId,
      buildRenderedTableCellRectEvalExpression([snapshot.pages[pageIndex]!]),
      true,
    );
    renderedLineRects[pageIndex] = pageRects?.lineRects?.[0] ?? [];
    renderedCellRects[pageIndex] = pageRects?.tableCellRects?.[0] ?? pageRects?.[0] ?? [];
    const capturedProbeTableBorderSegments = loadCapturedProbeTableBorderSegments(
      sample,
      sourcePath,
      pageIndex,
      snapshot.pages[pageIndex]!,
    );
    if (capturedProbeTableBorderSegments?.length) {
      renderedBorderSegments[pageIndex] = capturedProbeTableBorderSegments;
    } else {
      const pageBorderSegments = await evaluateInPage(
        browserWs,
        sessionId,
        buildRenderedTableBorderSegmentEvalExpression([snapshot.pages[pageIndex]!]),
        true,
      );
      renderedBorderSegments[pageIndex] = pageBorderSegments?.[0];
    }
    const capturedProbeRuleSegments = loadCapturedProbeRuleSegments(sample, sourcePath, pageIndex);
    if (capturedProbeRuleSegments?.length) {
      renderedRuleSegments[pageIndex] = capturedProbeRuleSegments;
      continue;
    }
    const pageRuleSegments = await evaluateInPage(
      browserWs,
      sessionId,
      `window.__DOC_VIEWUPDATER_GEOMETRY__.captureVisibleRenderedRuleSegments(${pageIndex})`,
      true,
    );
    renderedRuleSegments[pageIndex] = Array.isArray(pageRuleSegments)
      ? pageRuleSegments
      : [];
    const capturedProbeInlineBullets = loadCapturedProbeInlineBullets(sample, sourcePath, pageIndex);
    if (capturedProbeInlineBullets !== null) {
      renderedInlineBullets[pageIndex] = capturedProbeInlineBullets;
      continue;
    }
    const pageInlineBullets = await evaluateInPage(
      browserWs,
      sessionId,
      buildVisibleRenderedInlineBulletEvalExpression(pageIndex),
      true,
    );
    renderedInlineBullets[pageIndex] = Array.isArray(pageInlineBullets) ? pageInlineBullets : [];
  }
  mergeRenderedTableCellRectsIntoSnapshot(snapshot, {
    lineRects: renderedLineRects,
    tableCellRects: renderedCellRects,
  });
  mergeRenderedTableBorderSegmentsIntoSnapshot(snapshot, renderedBorderSegments);
  mergeRenderedRuleSegmentsIntoSnapshot(snapshot, renderedRuleSegments);
  mergeRenderedInlineBulletsIntoSnapshot(snapshot, renderedInlineBullets);
  normalizeSnapshotPageMainRanges(snapshot);
  console.log(`Captured: ${snapshot.pageCount} pages, sampleId=${snapshot.sampleId}`);

  // 8. Save to fixture
  const fixtureDir = resolve(
    import.meta.dir,
    `../../fixtures/geometry-baselines/${sample}`,
  );
  const outPath = join(fixtureDir, "sample.geometry.wps.json");

  if (!existsSync(fixtureDir)) {
    throw new Error(`Fixture directory not found: ${fixtureDir}`);
  }

  writeFileSync(outPath, JSON.stringify(snapshot, null, 2) + "\n", "utf-8");
  console.log(`Saved to: ${outPath}`);
  console.log(`Pages: ${snapshot.pageCount}`);

  // 9. Detach and close
  try {
    await cdpSend(browserWs, "Target.detachFromTarget", { sessionId });
  } catch {
    // ignore detach errors
  }
  browserWs.close();

  console.log("Done.");
}

if (import.meta.main) {
  main().catch((err) => {
    console.error("Error:", err.message);
    process.exit(1);
  });
}
