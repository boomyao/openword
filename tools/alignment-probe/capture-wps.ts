#!/usr/bin/env bun
/**
 * Alignment-probe: capture WPS Web per-page DOM dump + per-page PNG screenshot.
 *
 * Usage:
 *   bun tools/alignment-probe/capture-wps.ts \
 *     --url https://www.kdocs.cn/l/<id> \
 *     --sample consulate-001
 *
 * Prereqs:
 *   - Chrome running with --remote-debugging-port=9222
 *   - Target kdocs.cn document already open in a Chrome tab, logged in
 *
 * Output:
 *   reverse/alignment-probe/<sample>/wps/
 *     dom.json                   <- per-page dump (rect, childSummary, innerSvgs, containerOuterHTML)
 *     page-<N>.png               <- CDP screenshot clipped to page container rect
 *     page-<N>.svg.html          <- containerOuterHTML for offline inspection
 */

import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  connectBrowser,
  cdpSessionSend,
  evalInPage,
  findPageTargetByUrlFragment,
  attachToTarget,
  detachFromTarget,
} from "./cdp-util.ts";

function parseArgs() {
  const args = process.argv.slice(2);
  let url = "";
  let sample = "";
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--url" && args[i + 1]) url = args[++i]!;
    else if (args[i] === "--sample" && args[i + 1]) sample = args[++i]!;
  }
  if (!url || !sample) {
    console.error(
      "Usage: bun tools/alignment-probe/capture-wps.ts --url <kdocs-url> --sample <sample-id>",
    );
    process.exit(1);
  }
  return { url, sample };
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const { url, sample } = parseArgs();
  const urlFragment = new URL(url).pathname.split("/").pop()!;
  console.log(`[wps] target fragment=${urlFragment} sample=${sample}`);

  const outDir = resolve(
    import.meta.dir,
    `../../reverse/alignment-probe/${sample}/wps`,
  );
  mkdirSync(outDir, { recursive: true });

  const probeScript = readFileSync(
    resolve(import.meta.dir, "../../runtime/page-dom-dump.js"),
    "utf-8",
  );

  const browserWs = await connectBrowser();
  console.log("[wps] connected to browser");

  const targetId = await findPageTargetByUrlFragment(browserWs, urlFragment);
  const sessionId = await attachToTarget(browserWs, targetId);
  console.log(`[wps] attached to target`);

  try {
    // Wait briefly for user-visible rendering to stabilize. The geometry-
    // capture pipeline has a `captureWhenSettled` that polls layout — for
    // DOM dump we rely on the user having the doc open & loaded.
    const probeVersion = await evalInPage(
      browserWs,
      sessionId,
      `(() => {
        const probe = window.__DOC_PAGE_DOM_DUMP__;
        return probe
          && typeof probe.buildInventoryJSON === "function"
          && typeof probe.probePageJSON === "function"
          && typeof probe.positionPageJSON === "function";
      })()`,
    );
    if (!probeVersion) {
      console.log("[wps] injecting page-dom-dump.js");
      await evalInPage(browserWs, sessionId, probeScript);
    }

    console.log("[wps] discovering page inventory ...");
    const inventoryJson = await evalInPage(
      browserWs,
      sessionId,
      `window.__DOC_PAGE_DOM_DUMP__.buildInventoryJSON()`,
      true,
    );
    if (!inventoryJson || typeof inventoryJson !== "string") {
      throw new Error(`inventory returned unexpected: ${typeof inventoryJson}`);
    }
    const inventory = JSON.parse(inventoryJson);
    if (inventory.error) {
      throw new Error(`probe error: ${inventory.error} (tried: ${inventory.triedSelectors?.join(", ")})`);
    }
    console.log(
      `[wps] discovered selector=${inventory.discoveredSelector} pages=${inventory.pageCount} materialized=${inventory.materializedPageCount} virtualized=${inventory.virtualized}`,
    );

    const pages = [];

    for (let idx = 0; idx < inventory.pageCount; idx += 1) {
      console.log(`[wps] capturing page ${idx}/${inventory.pageCount - 1} ...`);
      const pageJson = await evalInPage(
        browserWs,
        sessionId,
        `window.__DOC_PAGE_DOM_DUMP__.dumpPageJSON(${idx}, {
          includeContainerHTML: true,
          includeSvgOuterHTML: true,
          topPadding: 24,
        })`,
        true,
      );
      if (!pageJson || typeof pageJson !== "string") {
        throw new Error(`page ${idx} dump returned unexpected: ${typeof pageJson}`);
      }
      const dump = JSON.parse(pageJson);
      if (dump.error) {
        throw new Error(`page ${idx} dump error: ${dump.error}`);
      }
      const page = dump.page;
      if (!page) {
        throw new Error(`page ${idx} dump missing page payload`);
      }

      if (page.containerOuterHTML) {
        writeFileSync(
          join(outDir, `page-${idx}.container.html`),
          page.containerOuterHTML,
          "utf-8",
        );
      }
      if (Array.isArray(page.innerSvgs)) {
        page.innerSvgs.forEach((svg: any, svgIdx: number) => {
          const name = page.innerSvgs.length > 1 ? `page-${idx}.svg-${svgIdx}.svg` : `page-${idx}.svg`;
          writeFileSync(join(outDir, name), svg.outerHTML, "utf-8");
        });
      }

      pages.push({
        pageIndex: page.pageIndex,
        selector: page.selector,
        tagName: page.tagName,
        className: page.className,
        id: page.id,
        viewportRect: page.viewportRect,
        devicePixelRatio: page.devicePixelRatio,
        childSummary: page.childSummary,
        innerSvgSummaries: (page.innerSvgs || []).map((s: any) => ({
          viewportRect: s.viewportRect,
          width: s.width,
          height: s.height,
          viewBox: s.viewBox,
          childCount: s.childCount,
          htmlBytes: s.outerHTML ? s.outerHTML.length : 0,
        })),
        innerCanvases: page.innerCanvases,
        containerHtmlBytes: page.containerOuterHTML ? page.containerOuterHTML.length : 0,
      });

      // Screenshot via CDP with clip = viewport rect.
      // `scale` compensates for DPR so the output PNG has physical pixel fidelity.
      const rect = page.viewportRect;
      if (!rect || rect.width <= 0 || rect.height <= 0) {
        console.warn(`[wps] page ${idx} has no viewport rect; skipping screenshot`);
        continue;
      }
      const shot = await cdpSessionSend(browserWs, sessionId, "Page.captureScreenshot", {
        format: "png",
        captureBeyondViewport: true,
        clip: {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
          scale: 1,
        },
      });
      const buf = Buffer.from(shot.data as string, "base64");
      writeFileSync(join(outDir, `page-${idx}.png`), buf);
      console.log(`[wps] page ${idx} -> png ${buf.length}B`);
    }

    const lean = {
      ...inventory,
      pages,
    };
    writeFileSync(join(outDir, "dom.json"), JSON.stringify(lean, null, 2) + "\n", "utf-8");
    console.log(`[wps] wrote dom.json`);
  } finally {
    await detachFromTarget(browserWs, sessionId);
    browserWs.close();
  }

  console.log("[wps] done.");
}

main().catch((err) => {
  console.error("[wps] ERROR:", err.message);
  process.exit(1);
});
