/**
 * WPS Geometry Capture Server
 *
 * Starts a local HTTP server that receives geometry snapshots from the
 * browser-side capture script running in WPS Web (kdocs.cn).
 *
 * Usage:
 *   bun runtime/capture-server.ts [--port 3210]
 *
 * Then paste the capture snippet into the WPS editor console.
 * The snippet will:
 *   1. Load the browser-side geometry helper from this server
 *   2. Wait for the document to settle and materialize late pages
 *   3. POST the result back to this server
 *   4. Server saves it as a WPS baseline file
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const REPO_ROOT = resolve(import.meta.dir, "..");
const BASELINES_DIR = join(REPO_ROOT, "fixtures/geometry-baselines");
const GEOMETRY_CAPTURE_PATH = join(import.meta.dir, "geometry-capture.js");

const port = parseInt(process.argv.find((_, i, a) => a[i - 1] === "--port") ?? "3210");

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function jsonWithCors(body: unknown, init?: ResponseInit): Response {
  return Response.json(body, {
    ...init,
    headers: {
      ...CORS_HEADERS,
      ...(init?.headers ?? {}),
    },
  });
}

function sanitizeSampleId(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "wps-live-sample";
}

function saveSnapshot(snapshot: any): { path: string; sampleId: string } {
  const sampleId = sanitizeSampleId(snapshot.sampleId || snapshot.metadata?.docTitle || "unknown");
  const dir = join(BASELINES_DIR, sampleId);
  mkdirSync(dir, { recursive: true });
  const outPath = join(dir, "sample.geometry.wps.json");
  writeFileSync(outPath, JSON.stringify(snapshot, null, 2) + "\n", "utf-8");
  return { path: outPath, sampleId };
}

function buildCaptureSummary(snapshot: any): string {
  const lineCount = snapshot.pages?.reduce((sum: number, page: any) => sum + (page.lines?.length || 0), 0) || 0;
  const layoutStats = snapshot.metadata?.layoutStats;
  const materialized =
    layoutStats && Number.isInteger(layoutStats.materializedPageCount)
      ? `, materialized=${layoutStats.materializedPageCount}/${snapshot.pageCount}`
      : "";
  return `${snapshot.pageCount} pages, ${lineCount} lines${materialized}`;
}

const server = Bun.serve({
  port,
  routes: {
    "/capture": {
      POST: async (req) => {
        try {
          const snapshot = await req.json();
          const { path, sampleId } = saveSnapshot(snapshot);
          const relPath = path.replace(REPO_ROOT + "/", "");
          console.log(`✓ Saved: ${sampleId} (${buildCaptureSummary(snapshot)}) → ${relPath}`);
          return jsonWithCors({ ok: true, sampleId, path: relPath });
        } catch (e: any) {
          console.error(`✗ Error: ${e.message}`);
          return jsonWithCors({ ok: false, error: e.message }, { status: 400 });
        }
      },
    },
    "/health": {
      GET: () => jsonWithCors({ ok: true, server: "wps-capture-server" }),
    },
    "/geometry-capture.js": {
      GET: () =>
        new Response(readFileSync(GEOMETRY_CAPTURE_PATH, "utf-8"), {
          headers: { "Content-Type": "text/javascript", ...CORS_HEADERS },
        }),
    },
    "/snippet": {
      GET: () =>
        new Response(generateBrowserSnippet(port), {
          headers: { "Content-Type": "text/javascript", ...CORS_HEADERS },
        }),
    },
  },
  fetch(req) {
    if (req.method === "OPTIONS") {
      return new Response(null, {
        headers: CORS_HEADERS,
      });
    }
    return new Response("Not Found", { status: 404 });
  },
});

function generateBrowserSnippet(port: number): string {
  return `
// === WPS Geometry Capture Snippet ===
// Paste this into the WPS editor console (kdocs.cn document page)
// It loads the capture helper, waits for layout settle/materialization,
// then POSTs the settled snapshot back to the local capture server.
(async function () {
  const baseUrl = "http://localhost:${port}";

  async function loadGeometryCapture() {
    const existing = window.__DOC_VIEWUPDATER_GEOMETRY__;
    if (existing?.captureWhenSettled) {
      return existing;
    }

    const response = await fetch(baseUrl + "/geometry-capture.js");
    if (!response.ok) {
      throw new Error("Failed to load geometry-capture.js: HTTP " + response.status);
    }

    const source = await response.text();
    window.eval(source + "\\n//# sourceURL=" + baseUrl + "/geometry-capture.js");

    const attached = window.__DOC_VIEWUPDATER_GEOMETRY__;
    if (!attached?.captureWhenSettled) {
      throw new Error("Geometry capture helper did not attach.");
    }
    return attached;
  }

  try {
    const api = await loadGeometryCapture();
    const snapshot = await api.captureWhenSettled({
      initialWaitMs: 3000,
    });

    const response = await fetch(baseUrl + "/capture", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(snapshot),
    });
    const result = await response.json();

    if (result.ok) {
      console.log("[WPS Capture] ✓ Saved: " + result.sampleId + " → " + result.path);
    } else {
      console.error("[WPS Capture] ✗ Server error: " + result.error);
    }
  } catch (error) {
    console.error("[WPS Capture] ✗ Failed to send to server. Is wps-capture-server running?", error);
    if (window.__DOC_VIEWUPDATER_GEOMETRY__?.exportJSONWhenSettled && navigator.clipboard) {
      const json = await window.__DOC_VIEWUPDATER_GEOMETRY__.exportJSONWhenSettled({
        initialWaitMs: 3000,
      });
      await navigator.clipboard.writeText(json);
      console.log("[WPS Capture] Copied settled snapshot to clipboard (server unreachable)");
    }
  }
})();
`.trim();
}

console.log(`
╔══════════════════════════════════════════════════════════╗
║  WPS Geometry Capture Server                             ║
║  Listening on http://localhost:${port}                     ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║  1. Open a docx in WPS Web (kdocs.cn)                    ║
║  2. Open DevTools Console (F12)                          ║
║  3. Paste the snippet from:                              ║
║     http://localhost:${port}/snippet                       ║
║  4. Geometry will be saved automatically                 ║
║                                                          ║
║  Baselines saved to:                                     ║
║  fixtures/geometry-baselines/<sampleId>/                 ║
║                                                          ║
║  Press Ctrl+C to stop                                    ║
╚══════════════════════════════════════════════════════════╝
`);
