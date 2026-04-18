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
    const alreadyLoaded = await evalInPage(
      browserWs,
      sessionId,
      "typeof window.__DOC_PAGE_DOM_DUMP__",
    );
    if (alreadyLoaded !== "object") {
      console.log("[wps] injecting page-dom-dump.js");
      await evalInPage(browserWs, sessionId, probeScript);
    }

    console.log("[wps] dumping per-page DOM ...");
    const jsonString = await evalInPage(
      browserWs,
      sessionId,
      `window.__DOC_PAGE_DOM_DUMP__.dumpAllPagesJSON({ includeContainerHTML: true, includeSvgOuterHTML: true })`,
      true,
    );
    if (!jsonString || typeof jsonString !== "string") {
      throw new Error(`dump returned unexpected: ${typeof jsonString}`);
    }
    const dump = JSON.parse(jsonString);
    if (dump.error) {
      throw new Error(`probe error: ${dump.error} (tried: ${dump.triedSelectors?.join(", ")})`);
    }
    console.log(
      `[wps] discovered selector=${dump.discoveredSelector} pages=${dump.pageCount}`,
    );

    // Save the dump (minus outerHTML blobs — those go to per-page files for
    // easier diff and manual inspection).
    const lean = {
      ...dump,
      pages: dump.pages.map((p: any) => ({
        pageIndex: p.pageIndex,
        selector: p.selector,
        tagName: p.tagName,
        className: p.className,
        id: p.id,
        viewportRect: p.viewportRect,
        devicePixelRatio: p.devicePixelRatio,
        childSummary: p.childSummary,
        innerSvgSummaries: (p.innerSvgs || []).map((s: any) => ({
          viewportRect: s.viewportRect,
          width: s.width,
          height: s.height,
          viewBox: s.viewBox,
          childCount: s.childCount,
          htmlBytes: s.outerHTML ? s.outerHTML.length : 0,
        })),
        innerCanvases: p.innerCanvases,
        containerHtmlBytes: p.containerOuterHTML ? p.containerOuterHTML.length : 0,
      })),
    };
    writeFileSync(join(outDir, "dom.json"), JSON.stringify(lean, null, 2) + "\n", "utf-8");
    console.log(`[wps] wrote dom.json`);

    // Per-page artifacts.
    for (const page of dump.pages) {
      const idx = page.pageIndex;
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

      // Screenshot via CDP with clip = viewport rect.
      // `scale` compensates for DPR so the output PNG has physical pixel fidelity.
      const rect = page.viewportRect;
      if (!rect || rect.width <= 0 || rect.height <= 0) {
        console.warn(`[wps] page ${idx} has no viewport rect; skipping screenshot`);
        continue;
      }
      // Scroll the page container into view before capturing to ensure the
      // clip area is fully rendered within the viewport.
      await evalInPage(
        browserWs,
        sessionId,
        `(() => {
          const nodes = document.querySelectorAll(${JSON.stringify(page.selector)});
          const node = nodes[${idx}];
          if (node) node.scrollIntoView({ block: "start", behavior: "auto" });
          return null;
        })()`,
      );
      await new Promise((r) => setTimeout(r, 400));

      // Re-fetch fresh viewport rect after scroll.
      const freshRect = await evalInPage(
        browserWs,
        sessionId,
        `(() => {
          const nodes = document.querySelectorAll(${JSON.stringify(page.selector)});
          const node = nodes[${idx}];
          if (!node) return null;
          const r = node.getBoundingClientRect();
          return { x: r.left, y: r.top, width: r.width, height: r.height };
        })()`,
      );
      if (!freshRect) {
        console.warn(`[wps] page ${idx}: could not locate container after scroll; skipping shot`);
        continue;
      }

      const shot = await cdpSessionSend(browserWs, sessionId, "Page.captureScreenshot", {
        format: "png",
        captureBeyondViewport: true,
        clip: {
          x: freshRect.x,
          y: freshRect.y,
          width: freshRect.width,
          height: freshRect.height,
          scale: 1,
        },
      });
      const buf = Buffer.from(shot.data as string, "base64");
      writeFileSync(join(outDir, `page-${idx}.png`), buf);
      console.log(`[wps] page ${idx} -> png ${buf.length}B`);
    }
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
