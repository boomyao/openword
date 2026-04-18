#!/usr/bin/env bun
/**
 * Batch re-capture all WPS geometry baselines from the kdocs file list page.
 *
 * Usage:
 *   bun tools/geometry/batch-capture-wps-geometry.ts
 *
 * Prerequisites:
 *   - Chrome with --remote-debugging-port=9222
 *   - The kdocs file list page (https://www.kdocs.cn/mine/...) open with corpus/phase1 folder visible
 *   - All corpus files visible in the list
 */

import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const BROWSER_WS_FILE = join(
  process.env.HOME!,
  "Library/Application Support/Google/Chrome/DevToolsActivePort",
);
const FIXTURES_DIR = resolve(import.meta.dir, "../../fixtures/geometry-baselines");
const CAPTURE_SCRIPT_PATH = resolve(import.meta.dir, "../../runtime/geometry-capture.js");
const CAPTURE_SCRIPT = readFileSync(CAPTURE_SCRIPT_PATH, "utf-8");

let msgId = 1;

function getBrowserWsUrl(): string {
  const lines = readFileSync(BROWSER_WS_FILE, "utf-8").trim().split("\n");
  return `ws://127.0.0.1:${lines[0]}${lines[1]}`;
}

function cdpSend(ws: WebSocket, method: string, params: Record<string, unknown> = {}): Promise<any> {
  const id = msgId++;
  return new Promise((resolve, reject) => {
    const handler = (event: MessageEvent) => {
      const data = JSON.parse(event.data as string);
      if (data.id === id) {
        ws.removeEventListener("message", handler);
        if (data.error) reject(new Error(`${method}: ${JSON.stringify(data.error)}`));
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

function cdpSession(
  ws: WebSocket,
  sessionId: string,
  method: string,
  params: Record<string, unknown> = {},
  timeout = 120_000,
): Promise<any> {
  const id = msgId++;
  return new Promise((resolve, reject) => {
    const handler = (event: MessageEvent) => {
      const data = JSON.parse(event.data as string);
      if (data.id === id) {
        ws.removeEventListener("message", handler);
        if (data.error) reject(new Error(`${method}: ${JSON.stringify(data.error)}`));
        else resolve(data.result);
      }
    };
    ws.addEventListener("message", handler);
    ws.send(JSON.stringify({ id, method, params, sessionId }));
    setTimeout(() => {
      ws.removeEventListener("message", handler);
      reject(new Error(`CDP session timeout: ${method}`));
    }, timeout);
  });
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function getAllSampleIds(): string[] {
  return readdirSync(FIXTURES_DIR)
    .filter((d) => d.startsWith("corpus-") && existsSync(join(FIXTURES_DIR, d, "sample.geometry.wps.json")))
    .sort();
}

async function waitForNewPage(
  ws: WebSocket,
  knownIds: Set<string>,
  timeoutMs = 30_000,
): Promise<string> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const result = await cdpSend(ws, "Target.getTargets");
    const pages = result.targetInfos.filter(
      (t: any) => t.type === "page" && !knownIds.has(t.targetId),
    );
    const kdocsPage = pages.find((p: any) => p.url.includes("kdocs.cn/l/"));
    if (kdocsPage) return kdocsPage.targetId;
    await sleep(500);
  }
  throw new Error("Timeout waiting for new page to open");
}

async function getPageTitle(ws: WebSocket, sessionId: string): Promise<string> {
  const result = await cdpSession(ws, sessionId, "Runtime.evaluate", {
    expression: "document.title",
    returnByValue: true,
  });
  return result.result?.value || "";
}

async function waitForDocumentReady(ws: WebSocket, sessionId: string, maxWait = 60_000): Promise<boolean> {
  const start = Date.now();

  await sleep(3000);

  while (Date.now() - start < maxWait) {
    const result = await cdpSession(ws, sessionId, "Runtime.evaluate", {
      expression: `(function() {
        try {
          const u = window.APP?.workspace?.canvasHandler?.typoinfo?.updater
            || window.APP?.workspace?.canvasHandler?.view?.updater
            || window.APP?.workspace?.typoinfo?.updater
            || window.APP?.data?.typoinfo?.updater;
          if (!u) return 'no-updater';
          return 'ready';
        } catch(e) { return 'error:' + e.message; }
      })()`,
      returnByValue: true,
    });
    const val = result.result?.value || "";
    if (val === "ready") return true;
    await sleep(2000);
  }
  return false;
}

async function injectAndCapture(
  ws: WebSocket,
  sessionId: string,
  sampleId: string,
): Promise<string> {
  // Inject capture script
  await cdpSession(ws, sessionId, "Runtime.evaluate", {
    expression: CAPTURE_SCRIPT,
    returnByValue: true,
  });

  // Verify injection
  const check = await cdpSession(ws, sessionId, "Runtime.evaluate", {
    expression: "typeof window.__DOC_VIEWUPDATER_GEOMETRY__",
    returnByValue: true,
  });
  if (check.result?.value !== "object") {
    throw new Error(`Injection failed: ${check.result?.value}`);
  }

  // Run settled capture
  const result = await cdpSession(
    ws,
    sessionId,
    "Runtime.evaluate",
    {
      expression: `window.__DOC_VIEWUPDATER_GEOMETRY__.exportJSONWhenSettled({
        sampleId: ${JSON.stringify(sampleId)},
        sourcePath: "raw/docx/phase1/${sampleId}.docx",
      })`,
      awaitPromise: true,
      returnByValue: true,
    },
    180_000,
  );

  const json = result.result?.value;
  if (!json || typeof json !== "string") {
    throw new Error(`Capture returned unexpected: ${typeof json}`);
  }
  return json;
}

async function closeTarget(ws: WebSocket, targetId: string) {
  try {
    await cdpSend(ws, "Target.closeTarget", { targetId });
  } catch {
    // ignore
  }
}

async function getCurrentPageIds(ws: WebSocket): Promise<Set<string>> {
  const result = await cdpSend(ws, "Target.getTargets");
  return new Set(
    result.targetInfos
      .filter((t: any) => t.type === "page")
      .map((t: any) => t.targetId),
  );
}

async function findFileListSession(ws: WebSocket): Promise<{ targetId: string; sessionId: string }> {
  const result = await cdpSend(ws, "Target.getTargets");
  const page = result.targetInfos.find(
    (t: any) => t.type === "page" && t.url.includes("kdocs.cn/mine/"),
  );
  if (!page) throw new Error("File list page not found");
  const attach = await cdpSend(ws, "Target.attachToTarget", {
    targetId: page.targetId,
    flatten: true,
  });
  return { targetId: page.targetId, sessionId: attach.sessionId };
}

async function doubleClickFile(ws: WebSocket, sessionId: string, sampleId: string): Promise<boolean> {
  // The file list shows truncated names with class "name available" or "name"
  // Use a prefix to match since names get truncated
  // e.g. "corpus-bid-001-procurement" for "corpus-bid-001-procurement-needs-survey-template"
  // File names are heavily truncated in the UI — use first 3 segments
  // e.g. "corpus-edu-002" uniquely identifies each sample
  const parts = sampleId.split("-");
  const prefix = parts.slice(0, 3).join("-");
  const result = await cdpSession(ws, sessionId, "Runtime.evaluate", {
    expression: `(function() {
      const nameEls = document.querySelectorAll('.name, .name.available, [class*="column-name"] .name');
      for (const el of nameEls) {
        const text = (el.textContent || '').replace(/\\s+/g, '');
        if (text.includes(${JSON.stringify(prefix)})) {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            return JSON.stringify({ x: rect.x + 50, y: rect.y + rect.height / 2 });
          }
        }
      }
      return null;
    })()`,
    returnByValue: true,
  });

  const pos = result.result?.value;
  if (!pos) return false;

  const { x, y } = JSON.parse(pos);

  // Double click to open
  await cdpSession(ws, sessionId, "Input.dispatchMouseEvent", {
    type: "mousePressed", x, y, button: "left", clickCount: 2,
  });
  await sleep(50);
  await cdpSession(ws, sessionId, "Input.dispatchMouseEvent", {
    type: "mouseReleased", x, y, button: "left", clickCount: 2,
  });

  return true;
}

async function scrollFileListToBottom(ws: WebSocket, sessionId: string) {
  await cdpSession(ws, sessionId, "Runtime.evaluate", {
    expression: `(function() {
      const scrollable = document.querySelector('[class*="scroll"], [class*="list-content"], [class*="file-list"]');
      if (scrollable) scrollable.scrollTop = scrollable.scrollHeight;
    })()`,
    returnByValue: true,
  });
}

async function main() {
  const onlySample = process.argv[2] === "--sample" ? process.argv[3] : null;
  const samples = onlySample ? [onlySample] : getAllSampleIds();

  console.log(`Will capture ${samples.length} samples.`);

  const browserWs = await new Promise<WebSocket>((resolve, reject) => {
    const ws = new WebSocket(getBrowserWsUrl());
    ws.onopen = () => resolve(ws);
    ws.onerror = () => reject(new Error("Failed to connect"));
    setTimeout(() => reject(new Error("Timeout")), 5000);
  });
  console.log("Connected to browser.");

  // Find and attach to file list page
  const fileList = await findFileListSession(browserWs);
  console.log("Attached to file list page.");

  // Also check which samples already have tabs open
  const existingTargets = await cdpSend(browserWs, "Target.getTargets");
  const openSamples = new Map<string, string>();
  for (const t of (existingTargets?.targetInfos || [])) {
    if (t.type === "page" && t.url.includes("kdocs.cn/l/")) {
      // Attach to get title
      try {
        const sess = await cdpSend(browserWs, "Target.attachToTarget", {
          targetId: t.targetId,
          flatten: true,
        });
        const title = await getPageTitle(browserWs, sess.sessionId);
        if (title.startsWith("corpus-")) {
          openSamples.set(title, t.targetId);
        }
        await cdpSend(browserWs, "Target.detachFromTarget", { sessionId: sess.sessionId });
      } catch {
        // ignore
      }
    }
  }
  console.log(`Found ${openSamples.size} already-open sample tabs.`);

  const results: { sample: string; status: string; pages?: number }[] = [];

  for (const sample of samples) {
    console.log(`\n--- ${sample} ---`);

    let targetId: string;
    let needsClose = false;

    // Check if already open
    if (openSamples.has(sample)) {
      targetId = openSamples.get(sample)!;
      console.log("  Using existing tab.");
    } else {
      // Open from file list
      console.log("  Opening from file list...");

      const beforeIds = await getCurrentPageIds(browserWs);

      const clicked = await doubleClickFile(browserWs, fileList.sessionId, sample);
      if (!clicked) {
        console.log("  ⚠️  Could not find file in list, skipping.");
        results.push({ sample, status: "not-found" });
        continue;
      }

      try {
        targetId = await waitForNewPage(browserWs, beforeIds);
        needsClose = true;
        console.log("  New tab opened.");
      } catch {
        console.log("  ⚠️  No new tab appeared, skipping.");
        results.push({ sample, status: "no-tab" });
        continue;
      }
    }

    // Attach to the document page
    let sessionId: string;
    try {
      const attach = await cdpSend(browserWs, "Target.attachToTarget", {
        targetId,
        flatten: true,
      });
      sessionId = attach.sessionId;
    } catch (e: any) {
      console.log(`  ⚠️  Failed to attach: ${e.message}`);
      results.push({ sample, status: "attach-failed" });
      continue;
    }

    // Wait for document to be ready
    console.log("  Waiting for document to load...");
    const ready = await waitForDocumentReady(browserWs, sessionId);
    if (!ready) {
      console.log("  ⚠️  Document did not load in time, skipping.");
      results.push({ sample, status: "load-timeout" });
      if (needsClose) await closeTarget(browserWs, targetId);
      continue;
    }

    // Verify title matches
    const title = await getPageTitle(browserWs, sessionId);
    console.log(`  Title: ${title}`);

    // Inject and capture
    try {
      console.log("  Capturing (settled)...");
      const json = await injectAndCapture(browserWs, sessionId, sample);
      const snapshot = JSON.parse(json);
      console.log(`  ✓ Captured: ${snapshot.pageCount} pages`);

      // Compare with existing
      const existingPath = join(FIXTURES_DIR, sample, "sample.geometry.wps.json");
      if (existsSync(existingPath)) {
        const existing = JSON.parse(readFileSync(existingPath, "utf-8"));
        const oldPages = existing.pageCount;
        const oldLines = (existing.pages || []).reduce(
          (s: number, p: any) => s + (p.lines?.length || 0), 0,
        );
        const newLines = (snapshot.pages || []).reduce(
          (s: number, p: any) => s + (p.lines?.length || 0), 0,
        );
        if (oldPages !== snapshot.pageCount || Math.abs(oldLines - newLines) > 2) {
          console.log(`  ⚠️  CHANGED: pages ${oldPages}→${snapshot.pageCount}, lines ${oldLines}→${newLines}`);
        } else {
          console.log(`  (unchanged: pages=${oldPages}, lines=${oldLines}→${newLines})`);
        }
      }

      // Save
      writeFileSync(existingPath, json + "\n", "utf-8");
      results.push({ sample, status: "ok", pages: snapshot.pageCount });
    } catch (e: any) {
      console.log(`  ⚠️  Capture failed: ${e.message}`);
      results.push({ sample, status: `error: ${e.message.slice(0, 100)}` });
    }

    // Detach
    try {
      await cdpSend(browserWs, "Target.detachFromTarget", { sessionId });
    } catch {}

    // Close if we opened it
    if (needsClose) {
      await closeTarget(browserWs, targetId);
      await sleep(1000);
    }
  }

  // Summary
  console.log("\n=== BATCH CAPTURE SUMMARY ===");
  const ok = results.filter((r) => r.status === "ok");
  const failed = results.filter((r) => r.status !== "ok");
  console.log(`Success: ${ok.length} / ${results.length}`);
  for (const r of ok) {
    console.log(`  ✓ ${r.sample}: ${r.pages} pages`);
  }
  if (failed.length > 0) {
    console.log(`Failed: ${failed.length}`);
    for (const r of failed) {
      console.log(`  ✗ ${r.sample}: ${r.status}`);
    }
  }

  browserWs.close();
}

main().catch((e) => {
  console.error("Fatal:", e.message);
  process.exit(1);
});
