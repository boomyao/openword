/**
 * Browser-side DOCX viewer application.
 *
 * Loaded in the browser via <script type="module">.
 * Handles file upload, parsing, layout, and rendering.
 */

import { convertDocumentIRToWps } from "../../ooxml/wps/convert";
import { importDocxFromZip } from "../../ooxml/import/document-importer";
import { createLayoutDocument } from "../document/layout-document";
import { DocumentLayouter } from "../layout/document-layouter";
import { CanvasFontMeasurer } from "../measurement/canvas-measurer";
import { FontServer, loadDefaultFontsFromUrls, DEFAULT_FONTS } from "../font";
import { loadOoxmlEmbeddedFonts } from "../font/ooxml-embedded-font-loader";
import { loadWpsWebFontsForRequestedNames } from "../font/wps-web-font-loader";
import {
  preloadWpsWebFontMetricsForRequestedNames,
  WpsWebFontMetricsMeasurer,
} from "../font/wps-web-font-metrics-measurer";
import { renderPageToString } from "../render/svg-page-renderer";
import { parseViewerSearchParams } from "./viewer-options";

import type { FontMeasurer } from "../types";
import type { LayoutPage } from "../types";

// ---------------------------------------------------------------------------
// Browser Zip Reader (using JSZip)
// ---------------------------------------------------------------------------

class BrowserZipReader {
  private zip: any;

  constructor(zip: any) {
    this.zip = zip;
  }

  async listEntries(): Promise<Array<{ name: string }>> {
    return Object.keys(this.zip.files).map(name => ({ name }));
  }

  async readText(path: string): Promise<string | undefined> {
    const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
    const file = this.zip.file(normalizedPath);
    if (!file) return undefined;
    return file.async("string");
  }

  async readBytes(path: string): Promise<Uint8Array | undefined> {
    const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
    const file = this.zip.file(normalizedPath);
    if (!file) return undefined;
    return file.async("uint8array");
  }
}

// ---------------------------------------------------------------------------
// Main viewer
// ---------------------------------------------------------------------------

async function loadAndRender(file: File | ArrayBuffer) {
  const statusEl = document.getElementById("status")!;
  const viewerEl = document.getElementById("viewer")!;

  try {
    statusEl.textContent = "Loading DOCX...";
    viewerEl.innerHTML = "";

    const arrayBuffer = file instanceof File ? await file.arrayBuffer() : file;

    // Load JSZip (loaded via script tag)
    const JSZip = (window as any).JSZip;
    if (!JSZip) throw new Error("JSZip not loaded");
    const zip = await JSZip.loadAsync(arrayBuffer);
    const reader = new BrowserZipReader(zip);

    statusEl.textContent = "Parsing document...";
    const imported = await importDocxFromZip(reader);
    const documentIR = imported.document;

    statusEl.textContent = "Converting to layout format...";
    const { wpsOutput } = convertDocumentIRToWps(documentIR);
    const layoutDoc = createLayoutDocument(wpsOutput);
    const requestedFontNames = layoutDoc.fontTable.fonts.map((font) => font.name);
    const runtimeOptions = parseViewerSearchParams(window.location.search);

    statusEl.textContent = "Loading fonts...";
    if (fontsReadyPromise) await fontsReadyPromise;
    let remoteFontNames = requestedFontNames;
    let embeddedFontNames: string[] = [];

    if (runtimeOptions.preferEmbeddedFonts) {
      statusEl.textContent = "Loading fonts (embedded experimental)...";
      const loadedEmbeddedFonts = await loadOoxmlEmbeddedFonts(documentIR.fontTable, reader, requestedFontNames);
      embeddedFontNames = [...loadedEmbeddedFonts];
      remoteFontNames = requestedFontNames.filter((fontName) => !loadedEmbeddedFonts.has(fontName.trim()));
    }

    await loadDocumentFonts(remoteFontNames);
    await loadDocumentFontMetrics(remoteFontNames);

    statusEl.textContent = "Measuring fonts & laying out...";
    const measurer = createMeasurer();
    const layouter = new DocumentLayouter(layoutDoc, measurer);
    const pages = layouter.layoutAll();

    // Debug: expose pages for inspection
    (window as any).__owPages = pages;
    (window as any).__owDoc = layoutDoc;
    (window as any).__owFontMode = {
      preferEmbeddedFonts: runtimeOptions.preferEmbeddedFonts,
      embeddedFontNames,
      remoteFontNames,
    };

    statusEl.textContent = `Rendering ${pages.length} page(s)...`;
    renderPages(viewerEl, pages);

    statusEl.textContent = `Done: ${pages.length} page(s) rendered.`;
  } catch (err: any) {
    statusEl.textContent = `Error: ${err.message}`;
    console.error(err);
  }
}

// ---------------------------------------------------------------------------
// Font server — global instance for loaded fonts
// ---------------------------------------------------------------------------

const globalFontServer = new FontServer();

/** Expose font server for external font loading:
 *  window.__owFontServer.loadFont("SimSun", arrayBuffer) */
(window as any).__owFontServer = globalFontServer;


/**
 * Create the font measurer.
 * In the browser, CanvasFontMeasurer uses system fonts through CSS font-family
 * fallback — giving correct metrics matching what the browser actually renders.
 */
function createMeasurer(): FontMeasurer {
  return new WpsWebFontMetricsMeasurer(new CanvasFontMeasurer());
}

function renderPages(container: HTMLElement, pages: LayoutPage[]): void {
  for (const page of pages) {
    const wrapper = document.createElement("div");
    wrapper.className = "ow-page-wrapper";
    // Use string renderer → innerHTML for full-featured SVG output.
    // innerHTML on a <div> parses as HTML which handles SVG correctly
    // when the full <svg> tag with xmlns is present.
    const svgStr = renderPageToString(page);
    wrapper.innerHTML = svgStr;
    container.appendChild(wrapper);
  }
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

function init() {
  const fileInput = document.getElementById("file-input") as HTMLInputElement;
  const dropZone = document.getElementById("drop-zone");

  // File input handler
  fileInput?.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (file) loadAndRender(file);
  });

  // Drag and drop
  if (dropZone) {
    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropZone.classList.add("dragover");
    });
    dropZone.addEventListener("dragleave", () => {
      dropZone.classList.remove("dragover");
    });
    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropZone.classList.remove("dragover");
      const file = e.dataTransfer?.files[0];
      if (file) loadAndRender(file);
    });
  }

  // Check for pre-loaded document (via URL parameter)
  const { docUrl } = parseViewerSearchParams(window.location.search);
  if (docUrl) {
    fetch(docUrl)
      .then(r => r.arrayBuffer())
      .then(buf => loadAndRender(buf));
  }
}

/** Load bundled fonts and register CSS @font-face for SVG rendering. */
let fontsReadyPromise: Promise<void> | null = null;

async function loadFonts() {
  try {
    await loadDefaultFontsFromUrls(globalFontServer, "/fonts/");
    registerCssFontFaces();
    console.log(`[FontServer] Loaded ${globalFontServer.getLoadedFonts().length} fonts:`, globalFontServer.getLoadedFonts());
  } catch (err) {
    console.warn("[FontServer] Font loading failed, using canvas fallback:", err);
  }
}

async function loadDocumentFonts(fontNames: string[]): Promise<void> {
  if (fontNames.length === 0) return;

  try {
    await loadWpsWebFontsForRequestedNames(fontNames);
  } catch (err) {
    console.warn("[FontServer] WPS web font loading failed, using local fallbacks:", err);
  }
}

async function loadDocumentFontMetrics(fontNames: string[]): Promise<void> {
  if (fontNames.length === 0) return;

  try {
    await preloadWpsWebFontMetricsForRequestedNames(fontNames);
  } catch (err) {
    console.warn("[WPSFontMetrics] Metrics loading failed, using canvas measurement:", err);
  }
}

/**
 * Register CSS @font-face rules ONLY for bundled font names.
 * DOCX font aliases are NOT registered — they rely on the SVG font-family
 * fallback chain to find system fonts (Songti SC, Hiragino Sans GB, etc.)
 * or ultimately the bundled fonts (Noto Sans SC, Liberation Sans, etc.).
 */
function registerCssFontFaces() {
  const style = document.createElement("style");
  const rules: string[] = [];

  for (const def of DEFAULT_FONTS) {
    rules.push(`@font-face { font-family: '${def.name}'; src: url('/fonts/${def.file}') format('truetype'); }`);
  }

  style.textContent = rules.join("\n");
  document.head.appendChild(style);
}

// Auto-init when DOM ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
// Start loading fonts — document rendering awaits this
fontsReadyPromise = loadFonts();
