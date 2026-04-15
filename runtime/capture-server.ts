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
 *   1. Inject the geometry capture code
 *   2. Capture the current document's layout geometry
 *   3. POST the result to this server
 *   4. Server saves it as a WPS baseline file
 */
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const REPO_ROOT = resolve(import.meta.dir, "..");
const BASELINES_DIR = join(REPO_ROOT, "fixtures/geometry-baselines");

const port = parseInt(process.argv.find((_, i, a) => a[i - 1] === "--port") ?? "3210");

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

const server = Bun.serve({
  port,
  routes: {
    "/capture": {
      POST: async (req) => {
        try {
          const snapshot = await req.json();
          const { path, sampleId } = saveSnapshot(snapshot);
          const relPath = path.replace(REPO_ROOT + "/", "");
          console.log(`✓ Saved: ${sampleId} (${snapshot.pageCount} pages, ${snapshot.pages?.reduce((s: number, p: any) => s + (p.lines?.length || 0), 0)} lines) → ${relPath}`);
          return Response.json({ ok: true, sampleId, path: relPath });
        } catch (e: any) {
          console.error(`✗ Error: ${e.message}`);
          return Response.json({ ok: false, error: e.message }, { status: 400 });
        }
      },
    },
    "/health": {
      GET: () => Response.json({ ok: true, server: "wps-capture-server" }),
    },
    "/snippet": {
      GET: () => {
        // Return the browser-side capture snippet
        const snippet = generateBrowserSnippet(port);
        return new Response(snippet, {
          headers: { "Content-Type": "text/javascript", "Access-Control-Allow-Origin": "*" },
        });
      },
    },
  },
  // CORS preflight
  fetch(req) {
    if (req.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }
    return new Response("Not Found", { status: 404 });
  },
});

function generateBrowserSnippet(port: number): string {
  return `
// === WPS Geometry Capture Snippet ===
// Paste this into the WPS editor console (kdocs.cn document page)
// It will capture the geometry and send it to the local capture server.
(async function() {
  // --- Geometry capture functions (from geometry-capture.js) ---
  function findUpdater() {
    return window.APP?.workspace?.canvasHandler?.typoinfo?.updater ||
      window.APP?.workspace?.canvasHandler?.view?.updater ||
      window.APP?.workspace?.typoinfo?.updater ||
      window.APP?.data?.typoinfo?.updater || null;
  }
  function asNumber(v) { return typeof v === "number" && Number.isFinite(v) ? v : null; }
  function round2(v) { return Math.round(v * 100) / 100; }
  function fnv1a32(t) { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, "0"); }
  function buildTextDigest(t) { return t ? fnv1a32(t) : null; }
  function stringOrNull(v) { return typeof v === "string" ? v : null; }
  function sanitizeSampleId(v) { if (!v || typeof v !== "string") return "wps-live-sample"; return v.trim().toLowerCase().replace(/\\.[a-z0-9]+$/i, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "wps-live-sample"; }
  function findPureTextStream(u) { const d = u?.doc || u?.view?.doc || u?.data?.doc; return d?.textStream?.getPureTextStream?.() || null; }
  function getRawTextByRange(ts, r) { if (!ts || !r || typeof ts.getText !== "function") return null; try { const t = ts.getText(r.pos, r.len); return typeof t === "string" ? t : null; } catch (_) { return null; } }
  function isLeadingInvisibleChar(c) { return c === "\\b" || c === "\\u0001" || c === "\\u00f7"; }
  function normalizeVisibleText(t) { return typeof t !== "string" || t.length === 0 ? "" : t.replace(/[\\b\\r\\n\\u0001\\u00f7]/g, ""); }
  function normalizeLineRange(r, raw) { if (!r || typeof raw !== "string" || raw.length === 0) return r; let lt = 0; while (lt < raw.length && isLeadingInvisibleChar(raw[lt])) lt++; return lt === 0 ? r : { pos: r.pos + lt, len: Math.max(0, r.len - lt) }; }
  function getDocumentTitle() { return stringOrNull(window.APP?.data?.doc?.title) || stringOrNull(window.APP?.workspace?.fileName) || stringOrNull(document.title) || "wps-live-sample"; }
  function normalizeRange(v) { if (!v || typeof v !== "object") return null; if (Number.isInteger(v.pos) && Number.isInteger(v.len)) return { pos: v.pos, len: v.len }; if (Number.isInteger(v.begin) && Number.isInteger(v.end)) return { pos: v.begin, len: Math.max(0, v.end - v.begin) }; if (v.range && typeof v.range === "object") return normalizeRange(v.range); return null; }
  function rectFromLTRB(l, t, r, b) { return l == null || t == null || r == null || b == null ? null : { left: round2(l), top: round2(t), right: round2(r), bottom: round2(b) }; }
  function normalizeRect(v) { if (!v || typeof v !== "object") return null; const l = asNumber(v.left ?? v.x), t = asNumber(v.top ?? v.y), r = asNumber(v.right), b = asNumber(v.bottom), w = asNumber(v.width), h = asNumber(v.height); if (l != null && t != null && r != null && b != null) return rectFromLTRB(l, t, r, b); if (l != null && t != null && w != null && h != null) return rectFromLTRB(l, t, l + w, t + h); return null; }
  function localizeRect(rect, origin) { return !rect || !origin ? null : rectFromLTRB(rect.left - origin.left, rect.top - origin.top, rect.right - origin.left, rect.bottom - origin.top); }
  function translateRect(rect, dx, dy) { return !rect ? null : rectFromLTRB(rect.left + dx, rect.top + dy, rect.right + dx, rect.bottom + dy); }
  function getPageOrigin(page) { const o = normalizeRect(page?.outer_rect); if (!o) return null; const pw = o.right - o.left, ph = o.bottom - o.top; const c = []; if (page?.header?.rect) c.push(normalizeRect(page.header.rect)); if (Array.isArray(page?.mainpages)) page.mainpages.forEach(p => c.push(normalizeRect(p?.rect))); if (page?.footer?.rect) c.push(normalizeRect(page.footer.rect)); if (Array.isArray(page?.shapeArray)) page.shapeArray.forEach(s => c.push(getShapeAbsoluteRect(s))); const nc = c.filter(Boolean); return nc.some(r => r.left >= -0.5 && r.top >= -0.5 && r.right <= pw + 0.5 && r.bottom <= ph + 0.5) ? { left: 0, top: 0 } : { left: o.left, top: o.top }; }
  function getPageOuterRect(page) { const o = normalizeRect(page?.outer_rect); return o ? rectFromLTRB(0, 0, o.right - o.left, o.bottom - o.top) : rectFromLTRB(0, 0, 0, 0); }
  function getLineGlyphBounds(line, cr) { const g = Array.isArray(line?.glyphGroupInfos) ? line.glyphGroupInfos.filter(Boolean) : []; if (g.length === 0 || !cr) return null; let l = Infinity, r = -Infinity; g.forEach(gi => { const x = asNumber(gi.x); if (x == null) return; l = Math.min(l, cr.left + x + (asNumber(gi.charDispOffsetX) || 0)); r = Math.max(r, cr.left + x + (asNumber(gi.widthSum) || 0)); }); return !Number.isFinite(l) || !Number.isFinite(r) || r <= l ? null : { left: l, right: r }; }
  function getLineVerticalBounds(line, cr) { const lr = normalizeRect(line?.rect); return !cr || !lr ? null : { top: cr.top + lr.top, bottom: cr.top + lr.bottom }; }
  function getLineHorizontalBounds(line, cr) { const gb = getLineGlyphBounds(line, cr); if (gb) return gb; const lr = normalizeRect(line?.rect); if (lr) { const l = cr.left + lr.left; let r = cr.left + lr.right; if (!(r > l)) { const tw = asNumber(line?.textWidth); if (tw > 0) r = l + tw; } return { left: l, right: r }; } return null; }
  function getLineAbsoluteRect(line, cr) { const v = getLineVerticalBounds(line, cr), h = getLineHorizontalBounds(line, cr); return !v || !h || !(h.right > h.left) ? null : rectFromLTRB(h.left, v.top, h.right, v.bottom); }
  function getLineBaselineLocal(line, cr, po) { const bl = asNumber(line?.baseline ?? line?.baseLine); const lr = normalizeRect(line?.rect); return bl == null || !cr || !po || !lr ? undefined : round2(cr.top + lr.top + bl - po.top); }
  function buildLineId(pi, src, r, lt, hp) { return ["line", pi, src || "main", r?.pos ?? "na", r?.len ?? "na", lt || "TextLine", hp || "root"].join(":"); }
  function captureLine(line, o) { const rawR = normalizeRange(line?.range || line); if (!rawR) return null; const raw = getRawTextByRange(o.textStream, rawR); const r = normalizeLineRange(rawR, raw); if (!r) return null; const ra = getLineAbsoluteRect(line, o.containerRect); if (!ra) return null; return { lineId: buildLineId(o.pageIndex, o.source, r, o.isTableLine ? "TableLine" : "TextLine", o.hostPath), pageIndex: o.pageIndex, range: r, rect: localizeRect(ra, o.pageOrigin), baseline: getLineBaselineLocal(line, o.containerRect, o.pageOrigin), layoutType: o.isTableLine ? "TableLine" : "TextLine", hostPath: o.hostPath, textDigest: buildTextDigest(normalizeVisibleText(raw || "")) || undefined, source: o.source }; }
  function captureLinesFromContainer(lines, o) { if (!Array.isArray(lines) || !o.containerRect) return []; const cap = []; lines.forEach(line => { const nested = captureTableCellLines(line, o); if (nested.length > 0) { cap.push(...nested); return; } const e = captureLine(line, o); if (e) cap.push(e); }); return cap; }
  function captureTableCellLines(line, o) { const tc = Array.isArray(line?.tablecells) ? line.tablecells.filter(c => Array.isArray(c?.cell_page?.lines)) : []; if (tc.length === 0) return []; const cap = []; tc.forEach(cell => { const lr = normalizeRect(line?.rect), cpr = normalizeRect(cell?.cell_page?.rect), cr2 = normalizeRect(cell?.rect); if (!o.containerRect || !lr || !cpr) return; const ccr = translateRect(cpr, o.containerRect.left + lr.left + (cr2?.left ?? 0), o.containerRect.top + lr.top + (cr2?.top ?? 0)); cap.push(...captureLinesFromContainer(cell.cell_page.lines, { ...o, containerRect: ccr, isTableLine: true })); }); return cap; }
  function getShapeAbsoluteRect(s) { return normalizeRect(s?.visible_rect) || normalizeRect(s?.rect) || normalizeRect(s?.viewRect) || normalizeRect(s?.outer_rect) || normalizeRect(s?.boundaryRect) || normalizeRect(s?.outer?.rect); }
  function extractAnchorRange(e) { const d = normalizeRange(e?.anchorRange) || normalizeRange(e?.anchor?.range) || normalizeRange(e?.anchor?.data?.range); if (d) return d; const rb = Number.isInteger(e?._relativeBegin) ? e._relativeBegin : Number.isInteger(e?.anchor?._relativeBegin) ? e.anchor._relativeBegin : null; return rb != null ? { pos: rb, len: 1 } : null; }
  function inferShapeKind(s) { if (s?.has_textbox || s?.hasTextbox || s?.textbox_page) return "textbox-shape"; if (s?.isEmbedShape || s?.shape_tree_type === 1) return "floating-image"; return "floating-shape"; }
  function buildObjectId(used, pi, kind, it) { const base = ["obj", pi, kind, it].join(":"); if (!used.has(base)) { used.add(base); return base; } let di = 1; while (true) { const c = base + ":dup:" + di; if (!used.has(c)) { used.add(c); return c; } di++; } }
  function captureShapeObject(shape, pi, po, used, ts) { const kind = inferShapeKind(shape); const ra = getShapeAbsoluteRect(shape); if (!ra) return { object: null, textboxLines: [] }; const r = normalizeRange(shape?.textbox_page?.bodyRange) || normalizeRange(shape?.range) || normalizeRange(shape?.outer?.range) || null; const ar = extractAnchorRange(shape); const rt = r ? "range:" + r.pos + ":" + r.len : ar ? "anchor:" + ar.pos + ":" + ar.len : "ordinal:" + kind + ":" + used.size; const oid = buildObjectId(used, pi, kind, rt); const obj = { objectId: oid, pageIndex: pi, kind, rect: localizeRect(ra, po), range: r || undefined, anchorRange: ar || undefined, wrapMode: shape?.wrap_mode != null ? String(shape.wrap_mode) : shape?.wrapMode != null ? String(shape.wrapMode) : undefined }; const tbl = kind === "textbox-shape" && Array.isArray(shape?.textbox_page?.lines) ? captureLinesFromContainer(shape.textbox_page.lines, { pageIndex: pi, source: "textbox", hostPath: oid, containerRect: translateRect(normalizeRect(shape.textbox_page.rect), ra.left, ra.top), pageOrigin: po, isTableLine: false, textStream: ts }) : []; if (tbl.length > 0) obj.textDigest = buildTextDigest(tbl.map(l => getRawTextByRange(ts, l.range)).map(t => normalizeVisibleText(t || "")).join("\\n")) || undefined; return { object: obj, textboxLines: tbl }; }
  function dedupeObjects(objs) { const seen = new Set(); return objs.filter(o => { const k = JSON.stringify([o.kind, o.range || null, o.anchorRange || null, o.rect]); if (seen.has(k)) return false; seen.add(k); return true; }); }
  function inferPageMainRange(page) { const packs = Array.isArray(page?.mainpages) ? page.mainpages : []; const ranges = packs.map(p => normalizeRange(p?.bodyRange) || normalizeRange(p?.packRange)).filter(Boolean); if (ranges.length === 0) return undefined; const begin = Math.min(...ranges.map(r => r.pos)); const end = Math.max(...ranges.map(r => r.pos + r.len)); return { pos: begin, len: Math.max(0, end - begin) }; }
  function compareLines(l, r) { if (l.rect.top !== r.rect.top) return l.rect.top - r.rect.top; if (l.range.pos !== r.range.pos) return l.range.pos - r.range.pos; return l.lineId.localeCompare(r.lineId, "en"); }
  function capturePage(page, pageIndex, textStream) { const po = getPageOrigin(page); if (!po) return null; const used = new Set(); const objects = [], objectRefs = [], textboxLines = []; (Array.isArray(page?.shapeArray) ? page.shapeArray : []).forEach(s => { const c = captureShapeObject(s, pageIndex, po, used, textStream); if (c.object) { objects.push(c.object); objectRefs.push({ objectId: c.object.objectId }); } textboxLines.push(...c.textboxLines); }); const esv = page?.embed_shape_map && typeof page.embed_shape_map === "object" ? Object.values(page.embed_shape_map) : []; esv.forEach(e => { const r2 = getShapeAbsoluteRect(e); if (!r2) return; const kind = e?.isEmbedShape ? "floating-image" : "floating-shape"; const range = normalizeRange(e?.range) || normalizeRange(e?.outer?.range) || null; const ar = extractAnchorRange(e); const rt = range ? "range:" + range.pos + ":" + range.len : ar ? "anchor:" + ar.pos + ":" + ar.len : "ordinal:" + kind + ":" + used.size; const oid = buildObjectId(used, pageIndex, kind, rt); objects.push({ objectId: oid, pageIndex, kind, rect: localizeRect(r2, po), range: range || undefined, anchorRange: ar || undefined, wrapMode: e?.wrap_mode != null ? String(e.wrap_mode) : e?.wrapMode != null ? String(e.wrapMode) : undefined }); objectRefs.push({ objectId: oid }); }); const dObjs = dedupeObjects(objects); const lines = []; if (Array.isArray(page?.header?.lines)) lines.push(...captureLinesFromContainer(page.header.lines, { pageIndex, source: "header", containerRect: normalizeRect(page.header.rect), pageOrigin: po, isTableLine: false, textStream })); (Array.isArray(page?.mainpages) ? page.mainpages : []).forEach(pack => { lines.push(...captureLinesFromContainer(pack?.lines || [], { pageIndex, source: "main", containerRect: normalizeRect(pack?.rect), pageOrigin: po, isTableLine: !!pack?.isInTable, textStream })); }); if (Array.isArray(page?.footer?.lines)) lines.push(...captureLinesFromContainer(page.footer.lines, { pageIndex, source: "footer", containerRect: normalizeRect(page.footer.rect), pageOrigin: po, isTableLine: false, textStream })); lines.push(...textboxLines); lines.sort(compareLines); return { pageIndex, pageNum: Number.isInteger(page?.pageNum) ? page.pageNum : pageIndex + 1, outerRect: getPageOuterRect(page), mainRange: inferPageMainRange(page), lines, objects: dObjs.map(o => ({ objectId: o.objectId })), _objects: dObjs }; }

  // --- Main capture logic ---
  const updater = findUpdater();
  if (!updater) { console.error("[WPS Capture] doc_viewupdater not found"); return; }
  const view = updater.view;
  const textStream = findPureTextStream(updater);
  const rawPages = Array.isArray(view?.layout_pages) ? view.layout_pages : [];
  const pages = [], objects = [];
  rawPages.forEach((page, index) => { const cp = capturePage(page, index, textStream); if (!cp) return; objects.push(...cp._objects); delete cp._objects; pages.push(cp); });
  const snapshot = { sampleId: sanitizeSampleId(getDocumentTitle()), producer: "wps", version: 1, pageCount: Number.isInteger(view?.pageCount) ? view.pageCount : pages.length, pages, objects, metadata: { coordinateSpace: "page-local", pageOuterRectSpace: "page-local", pageLineSourceOrder: ["header", "main", "footer", "textbox"], docTitle: getDocumentTitle() } };

  // --- Send to local server ---
  try {
    const resp = await fetch("http://localhost:${port}/capture", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(snapshot),
    });
    const result = await resp.json();
    if (result.ok) {
      console.log("[WPS Capture] ✓ Saved: " + result.sampleId + " → " + result.path);
    } else {
      console.error("[WPS Capture] ✗ Server error: " + result.error);
    }
  } catch (e) {
    console.error("[WPS Capture] ✗ Failed to send to server. Is wps-capture-server running?", e);
    // Fallback: copy to clipboard
    const json = JSON.stringify(snapshot, null, 2);
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(json);
      console.log("[WPS Capture] Copied to clipboard (server unreachable)");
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
