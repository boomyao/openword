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
import { renderPageToString } from "../render/svg-page-renderer";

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

    statusEl.textContent = "Measuring fonts & laying out...";
    const measurer = new CanvasFontMeasurer();
    const layouter = new DocumentLayouter(layoutDoc, measurer);
    const pages = layouter.layoutAll();

    // Debug: expose pages for inspection
    (window as any).__owPages = pages;
    (window as any).__owDoc = layoutDoc;

    statusEl.textContent = `Rendering ${pages.length} page(s)...`;
    renderPages(viewerEl, pages);

    statusEl.textContent = `Done: ${pages.length} page(s) rendered.`;
  } catch (err: any) {
    statusEl.textContent = `Error: ${err.message}`;
    console.error(err);
  }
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
    const svg = wrapper.firstElementChild!;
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
  const params = new URLSearchParams(window.location.search);
  const docUrl = params.get("doc");
  if (docUrl) {
    fetch(docUrl)
      .then(r => r.arrayBuffer())
      .then(buf => loadAndRender(buf));
  }
}

// Auto-init when DOM ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
