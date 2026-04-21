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

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { assertCurrentStrictGeometrySnapshot } from "../../src/viewer/debug/export-geometry-snapshot";
import {
  buildRenderedTableBorderSegmentEvalExpression,
  buildRenderedTableCellRectEvalExpression,
  mergeRenderedTableBorderSegmentsIntoSnapshot,
  mergeRenderedTableCellRectsIntoSnapshot,
} from "./browser-rendered-table-cell-rects";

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

function cdpSend(ws: WebSocket, method: string, params: Record<string, unknown> = {}): Promise<any> {
  const id = Math.floor(Math.random() * 1e9);
  return new Promise((resolve, reject) => {
    const handler = (event: MessageEvent) => {
      const data = JSON.parse(event.data as string);
      if (data.id === id) {
        ws.removeEventListener("message", handler);
        if (data.error) reject(new Error(JSON.stringify(data.error)));
        else resolve(data.result);
      }
    };
    ws.addEventListener("message", handler);
    ws.send(JSON.stringify({ id, method, params }));
    setTimeout(() => {
      ws.removeEventListener("message", handler);
      reject(new Error(`CDP timeout: ${method}`));
    }, 30_000);
  });
}

async function connectBrowser(): Promise<WebSocket> {
  const wsUrl = getBrowserWsUrl();
  console.log(`Connecting to browser: ${wsUrl.replace(/\/devtools\/browser\/.*/, "/devtools/browser/***")}`);

  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    ws.onopen = () => resolve(ws);
    ws.onerror = (e) => reject(new Error("Failed to connect to Chrome CDP"));
    setTimeout(() => reject(new Error("Connection timeout")), 5000);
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
    const handler = (event: MessageEvent) => {
      const data = JSON.parse(event.data as string);
      if (data.id === id) {
        ws.removeEventListener("message", handler);
        if (data.error) reject(new Error(JSON.stringify(data.error)));
        else resolve(data.result);
      }
    };
    ws.addEventListener("message", handler);
    ws.send(JSON.stringify({ id, method, params, sessionId }));
    setTimeout(() => {
      ws.removeEventListener("message", handler);
      reject(new Error(`CDP session timeout: ${method}`));
    }, 120_000);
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
    const maxScrollTop = Math.max(0, workspace.scrollHeight - workspace.clientHeight);
    const targetScrollTop = ${pageCount} > 1 ? (maxScrollTop * ${pageIndex}) / (${pageCount} - 1) : 0;
    workspace.scrollTop = targetScrollTop;
    workspace.dispatchEvent(new Event("scroll", { bubbles: true }));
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
  for (let pageIndex = 0; pageIndex < snapshot.pages.length; pageIndex += 1) {
    await evaluateInPage(
      browserWs,
      sessionId,
      buildScrollToVirtualPageExpression(pageIndex, snapshot.pages.length),
      true,
    );
    const pageRects = await evaluateInPage(
      browserWs,
      sessionId,
      buildRenderedTableCellRectEvalExpression([snapshot.pages[pageIndex]!]),
      true,
    );
    renderedLineRects[pageIndex] = pageRects?.lineRects?.[0] ?? [];
    renderedCellRects[pageIndex] = pageRects?.tableCellRects?.[0] ?? pageRects?.[0] ?? [];
    const pageBorderSegments = await evaluateInPage(
      browserWs,
      sessionId,
      buildRenderedTableBorderSegmentEvalExpression([snapshot.pages[pageIndex]!]),
      true,
    );
    renderedBorderSegments[pageIndex] = pageBorderSegments?.[0];
  }
  mergeRenderedTableCellRectsIntoSnapshot(snapshot, {
    lineRects: renderedLineRects,
    tableCellRects: renderedCellRects,
  });
  mergeRenderedTableBorderSegmentsIntoSnapshot(snapshot, renderedBorderSegments);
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

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
