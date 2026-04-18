/*
 * Browser-side per-page DOM dumper for WPS Web alignment probe.
 *
 * Contract:
 *   Returns an array of page descriptors, one per rendered page, in document order.
 *   Each descriptor carries everything the driver needs to: (a) screenshot the
 *   page via CDP (clipRect in viewport px) and (b) inspect the DOM structurally
 *   (containerHTML + childSummary).
 *
 * Design notes:
 *   - We DO NOT assume a specific render tech (svg/canvas/div). WPS may use any
 *     mix, and the probe's purpose is to reveal what's actually there.
 *   - Page containers in kdocs are identified heuristically (multiple candidate
 *     selectors). The discovered selector is reported back so we can tighten
 *     later.
 *   - Viewport rects come from getBoundingClientRect(); screenshots via CDP
 *     Page.captureScreenshot with clip param use these directly (same coord
 *     space as DOM in a non-scaled page).
 */

(function attachPageDomDumper(globalThis) {
  const KEY = "__DOC_PAGE_DOM_DUMP__";

  // Ordered list of selectors to try for "per-page container" in kdocs/WPS Web.
  // The first selector that yields N>0 elements wins. Order is tuned from
  // observation of WPS Web DOM: `docs-ui-page-view` is the classical outer
  // container for a rendered page.
  const PAGE_CONTAINER_CANDIDATES = [
    ".docs-ui-page-view",
    ".docs-ui-page",
    ".docs-ui-page-container > *",
    ".kdocs-page",
    ".docs-page-container",
  ];

  function discoverPageContainers() {
    for (const selector of PAGE_CONTAINER_CANDIDATES) {
      const nodes = globalThis.document.querySelectorAll(selector);
      if (nodes && nodes.length > 0) {
        return { selector, nodes: Array.from(nodes) };
      }
    }
    return { selector: null, nodes: [] };
  }

  function roundRect(rect) {
    return {
      x: Math.round(rect.left * 100) / 100,
      y: Math.round(rect.top * 100) / 100,
      width: Math.round(rect.width * 100) / 100,
      height: Math.round(rect.height * 100) / 100,
    };
  }

  function summarizeChildren(element) {
    // One-level tag histogram + a per-tag count — tells us at a glance
    // whether a page is svg-rooted, canvas-rooted, or div-mix.
    const counts = Object.create(null);
    const tagList = [];
    for (const child of Array.from(element.children || [])) {
      const tag = child.tagName.toLowerCase();
      counts[tag] = (counts[tag] || 0) + 1;
      tagList.push(tag);
    }
    // Deeper descendant counts for the render-tech diagnosis.
    const descendants = {
      svg: element.querySelectorAll("svg").length,
      canvas: element.querySelectorAll("canvas").length,
      foreignObject: element.querySelectorAll("foreignObject").length,
      img: element.querySelectorAll("img").length,
      g: element.querySelectorAll("g").length,
      path: element.querySelectorAll("path").length,
      text: element.querySelectorAll("text").length,
      tspan: element.querySelectorAll("tspan").length,
    };
    return { directChildTags: tagList, directChildCounts: counts, descendants };
  }

  function getInnerSvgs(element) {
    // Return outerHTML for every top-level <svg> descendant (at any depth).
    // If WPS nests multiple svgs per page (header/body/footer), all come back.
    const svgs = Array.from(element.querySelectorAll("svg"));
    return svgs.map((svg) => {
      const rect = roundRect(svg.getBoundingClientRect());
      return {
        viewportRect: rect,
        width: svg.getAttribute("width"),
        height: svg.getAttribute("height"),
        viewBox: svg.getAttribute("viewBox"),
        outerHTML: svg.outerHTML,
        childCount: svg.children.length,
      };
    });
  }

  function getInnerCanvases(element) {
    const canvases = Array.from(element.querySelectorAll("canvas"));
    return canvases.map((canvas) => ({
      viewportRect: roundRect(canvas.getBoundingClientRect()),
      width: canvas.width,
      height: canvas.height,
      cssWidth: canvas.style.width,
      cssHeight: canvas.style.height,
    }));
  }

  function ensureOnScreen(element) {
    // Bring the page container into view so its bounding rect is in the
    // viewport. Required before CDP Page.captureScreenshot(clip).
    const rect = element.getBoundingClientRect();
    const viewportH = globalThis.innerHeight || 0;
    if (rect.top < 0 || rect.bottom > viewportH) {
      element.scrollIntoView({ block: "start", behavior: "auto" });
    }
  }

  async function dumpAllPages(options = {}) {
    const includeContainerHTML = options.includeContainerHTML !== false;
    const includeSvgOuterHTML = options.includeSvgOuterHTML !== false;

    const { selector, nodes } = discoverPageContainers();
    if (nodes.length === 0) {
      return {
        error: "no_page_containers_found",
        triedSelectors: PAGE_CONTAINER_CANDIDATES,
      };
    }

    const devicePixelRatio = globalThis.devicePixelRatio || 1;
    const pages = [];

    for (let i = 0; i < nodes.length; i += 1) {
      const node = nodes[i];
      ensureOnScreen(node);
      // Give the browser one frame to commit scroll.
      await new Promise((resolve) => requestAnimationFrame(resolve));

      const rect = node.getBoundingClientRect();
      const entry = {
        pageIndex: i,
        selector,
        tagName: node.tagName.toLowerCase(),
        className: node.className || null,
        id: node.id || null,
        viewportRect: roundRect(rect),
        devicePixelRatio,
        childSummary: summarizeChildren(node),
      };

      if (includeSvgOuterHTML) {
        entry.innerSvgs = getInnerSvgs(node);
      } else {
        entry.innerSvgCount = node.querySelectorAll("svg").length;
      }

      entry.innerCanvases = getInnerCanvases(node);

      if (includeContainerHTML) {
        // WARNING: on dense pages this can be megabytes. Keep one container's
        // full HTML for structural reference; trim if size is a problem.
        entry.containerOuterHTML = node.outerHTML;
      }

      pages.push(entry);
    }

    return {
      discoveredSelector: selector,
      pageCount: pages.length,
      devicePixelRatio,
      viewport: {
        innerWidth: globalThis.innerWidth,
        innerHeight: globalThis.innerHeight,
      },
      pages,
    };
  }

  globalThis[KEY] = {
    dumpAllPages,
    async dumpAllPagesJSON(options) {
      const result = await dumpAllPages(options);
      return JSON.stringify(result);
    },
  };
})(window);
