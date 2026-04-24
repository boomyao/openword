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
  let lastPositionedPageIndex = null;
  let lastPositionedTop = null;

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
    ".canvas-unit",
  ];

  function findUpdater() {
    return (
      globalThis.APP?.workspace?.canvasHandler?.typoinfo?.updater ||
      globalThis.APP?.workspace?.canvasHandler?.view?.updater ||
      globalThis.APP?.workspace?.typoinfo?.updater ||
      globalThis.APP?.data?.typoinfo?.updater ||
      null
    );
  }

  function getLogicalPageCount(fallbackCount) {
    const view = findUpdater()?.view;
    const pageCount = Number.isInteger(view?.pageCount) ? view.pageCount : 0;
    return pageCount > 0 ? pageCount : fallbackCount;
  }

  function getLayoutPageTop(pageIndex) {
    const view = findUpdater()?.view;
    const page = Array.isArray(view?.layout_pages) ? view.layout_pages[pageIndex] : null;
    const outerTop = page?.outer_rect?.top;
    return typeof outerTop === "number" && Number.isFinite(outerTop) ? outerTop : null;
  }

  function findScrollableElement() {
    return (
      globalThis.document.getElementById("workspace")
      || globalThis.document.querySelector(".docs-scroll-container")
      || globalThis.document.scrollingElement
      || null
    );
  }

  function findCanvasHandler() {
    return globalThis.APP?.workspace?.canvasHandler || null;
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function discoverPageContainers() {
    for (const selector of PAGE_CONTAINER_CANDIDATES) {
      const nodes = Array.from(globalThis.document.querySelectorAll(selector)).filter((node) => {
        const rect = node.getBoundingClientRect?.();
        return Boolean(rect && rect.width > 0 && rect.height > 0);
      });
      if (nodes.length > 0) {
        return { selector, nodes };
      }
    }
    return { selector: null, nodes: [] };
  }

  function getVisibleNodesForSelector(selector) {
    if (!selector) {
      return [];
    }
    return Array.from(globalThis.document.querySelectorAll(selector)).filter((node) => {
      const rect = node.getBoundingClientRect?.();
      return Boolean(rect && rect.width > 0 && rect.height > 0);
    });
  }

  function getViewportIntersectionHeight(node) {
    const rect = node?.getBoundingClientRect?.();
    if (!rect) {
      return 0;
    }
    const top = Math.max(0, rect.top);
    const bottom = Math.min(globalThis.innerHeight || 0, rect.bottom);
    return Math.max(0, bottom - top);
  }

  function selectPrimaryVirtualizedNode(nodes) {
    let bestNode = null;
    let bestIntersection = -1;
    for (const node of nodes) {
      const intersection = getViewportIntersectionHeight(node);
      if (intersection > bestIntersection) {
        bestNode = node;
        bestIntersection = intersection;
      }
    }
    return bestNode;
  }

  function selectClosestVirtualizedNode(nodes, targetTop) {
    if (!(typeof targetTop === "number" && Number.isFinite(targetTop))) {
      return selectPrimaryVirtualizedNode(nodes);
    }
    let bestNode = null;
    let bestDistance = Number.POSITIVE_INFINITY;
    let bestIntersection = -1;
    for (const node of nodes) {
      const nodeTop = getCanvasUnitTop(node);
      const distance = nodeTop == null ? Number.POSITIVE_INFINITY : Math.abs(nodeTop - targetTop);
      const intersection = getViewportIntersectionHeight(node);
      if (
        distance < bestDistance
        || (distance === bestDistance && intersection > bestIntersection)
      ) {
        bestNode = node;
        bestDistance = distance;
        bestIntersection = intersection;
      }
    }
    return bestNode;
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

  function capturePageEntry(node, pageIndex, selector, options) {
    const includeContainerHTML = options.includeContainerHTML !== false;
    const includeSvgOuterHTML = options.includeSvgOuterHTML !== false;
    const rect = node.getBoundingClientRect();
    const entry = {
      pageIndex,
      selector,
      tagName: node.tagName.toLowerCase(),
      className: node.className || null,
      id: node.id || null,
      viewportRect: roundRect(rect),
      devicePixelRatio: globalThis.devicePixelRatio || 1,
      childSummary: summarizeChildren(node),
    };

    if (includeSvgOuterHTML) {
      entry.innerSvgs = getInnerSvgs(node);
    } else {
      entry.innerSvgCount = node.querySelectorAll("svg").length;
    }

    entry.innerCanvases = getInnerCanvases(node);

    if (includeContainerHTML) {
      entry.containerOuterHTML = node.outerHTML;
    }

    return entry;
  }

  function getCanvasPoolItemForPage(pageIndex) {
    const pool = findCanvasHandler()?._canvasPool;
    if (!Array.isArray(pool)) {
      return null;
    }
    return pool.find((item) => (
      item
      && (
        item.index === pageIndex
        || item.layout_index === pageIndex
      )
      && item.canvas_unit
    )) || null;
  }

  function captureCanvasPoolPageEntry(item, pageIndex, selector, options) {
    if (!item?.canvas_unit) {
      return null;
    }
    return capturePageEntry(item.canvas_unit, pageIndex, selector, options);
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

  function getCanvasUnitTop(unit) {
    const inlineTop = unit.style?.top || globalThis.getComputedStyle?.(unit)?.top || "";
    const parsed = Number.parseFloat(inlineTop);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
    if (typeof unit.offsetTop === "number") {
      return unit.offsetTop;
    }
    return null;
  }

  function getFallbackVirtualPageScrollTop(workspace, pageIndex, pageCount) {
    if (!workspace || pageCount <= 1) {
      return null;
    }
    const clientHeight = typeof workspace.clientHeight === "number" ? workspace.clientHeight : 0;
    const scrollHeight = typeof workspace.scrollHeight === "number" ? workspace.scrollHeight : 0;
    const maxScrollTop = Math.max(0, scrollHeight - clientHeight);
    if (!(maxScrollTop > 0)) {
      return null;
    }
    return (maxScrollTop * pageIndex) / (pageCount - 1);
  }

  function isPendingVirtualizedNode(node) {
    return !!node?.classList?.contains("doc-pending-canvas-unit");
  }

  function computePageScore(entry) {
    return entry
      ? (
          (entry.childSummary?.descendants?.text || 0)
          + (entry.childSummary?.descendants?.tspan || 0)
          + (entry.childSummary?.descendants?.path || 0)
          + (entry.childSummary?.descendants?.canvas || 0)
        )
      : 0;
  }

  function computePageSignature(entry) {
    return entry
      ? JSON.stringify([
          entry.viewportRect,
          entry.childSummary?.descendants,
          entry.innerSvgCount || 0,
          entry.innerCanvases?.length || 0,
        ])
      : "missing";
  }

  function positionPage(pageIndex, options = {}) {
    const inventory = buildInventory();
    if (inventory.error) {
      return inventory;
    }
    if (!Number.isInteger(pageIndex) || pageIndex < 0 || pageIndex >= inventory.pageCount) {
      return {
        error: "page_index_out_of_range",
        pageIndex,
        pageCount: inventory.pageCount,
      };
    }

    const topPadding = Number.isInteger(options.topPadding) ? options.topPadding : 24;
    if (inventory.virtualized) {
      const workspace = findScrollableElement();
      if (!workspace) {
        return {
          ...inventory,
          error: "scrollable_workspace_not_found",
          pageIndex,
        };
      }
      const units = getVisibleNodesForSelector(".canvas-unit");
      const layoutTop = getLayoutPageTop(pageIndex);
      const targetTop = layoutTop != null
        ? layoutTop
        : getFallbackVirtualPageScrollTop(workspace, pageIndex, inventory.pageCount);
      if (targetTop != null) {
        workspace.scrollTop = Math.max(0, targetTop - topPadding);
        workspace.dispatchEvent(new Event("scroll", { bubbles: true }));
      }
      lastPositionedPageIndex = pageIndex;
      lastPositionedTop = targetTop;
      return {
        ...inventory,
        pageIndex,
        targetTop,
      };
    }

    const nodes = getVisibleNodesForSelector(inventory.discoveredSelector);
    const node = nodes[pageIndex] || null;
    if (!node) {
      return {
        ...inventory,
        error: "page_node_not_found",
        pageIndex,
      };
    }
    ensureOnScreen(node);
    return {
      ...inventory,
      pageIndex,
      targetTop: null,
    };
  }

  function probePage(pageIndex, options = {}) {
    const inventory = buildInventory();
    if (inventory.error) {
      return inventory;
    }
    if (!Number.isInteger(pageIndex) || pageIndex < 0 || pageIndex >= inventory.pageCount) {
      return {
        error: "page_index_out_of_range",
        pageIndex,
        pageCount: inventory.pageCount,
      };
    }

    const nodes = getVisibleNodesForSelector(inventory.discoveredSelector);
    const node = inventory.virtualized
      ? selectClosestVirtualizedNode(nodes, lastPositionedPageIndex === pageIndex ? lastPositionedTop : null)
      : (nodes[pageIndex] || null);
    if (!node) {
      return {
        ...inventory,
        error: "page_node_not_found",
        pageIndex,
      };
    }

    const entry = capturePageEntry(node, pageIndex, inventory.discoveredSelector, options);
    return {
      ...inventory,
      pending: isPendingVirtualizedNode(node),
      score: computePageScore(entry),
      signature: computePageSignature(entry),
      page: entry,
    };
  }

  async function waitForVirtualizedNode(pageIndex, pageCount, selector, options = {}) {
    const workspace = findScrollableElement();
    const maxAttempts = Number.isInteger(options.maxAttempts) ? options.maxAttempts : 40;
    const stableRepeats = Number.isInteger(options.stableRepeats) ? options.stableRepeats : 2;
    const minReadyAttempts = Number.isInteger(options.minReadyAttempts) ? options.minReadyAttempts : 2;
    const topPadding = Number.isInteger(options.topPadding) ? options.topPadding : 24;
    const layoutTop = getLayoutPageTop(pageIndex);
    const targetTop = layoutTop != null
      ? layoutTop
      : (workspace ? getFallbackVirtualPageScrollTop(workspace, pageIndex, pageCount) : null);

    if (workspace && targetTop != null) {
      workspace.scrollTop = Math.max(0, targetTop - topPadding);
      workspace.dispatchEvent(new Event("scroll", { bubbles: true }));
    }

    let bestNode = null;
    let bestScore = -1;
    let lastSignature = null;
    let readyAttempts = 0;
    let readyStableRepeats = 0;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      if (workspace && targetTop != null) {
        workspace.scrollTop = Math.max(0, targetTop - topPadding);
        workspace.dispatchEvent(new Event("scroll", { bubbles: true }));
      }
      const item = getCanvasPoolItemForPage(pageIndex);
      const node = item?.canvas_unit || null;
      const nodeTop = node ? getCanvasUnitTop(node) : null;
      const hasResolvedTarget = item && (
        targetTop == null
        || (typeof nodeTop === "number" && Math.abs(nodeTop - targetTop) <= 4)
      );
      if (node) {
        await sleep(16);
      }

      const entry = item ? captureCanvasPoolPageEntry(item, pageIndex, selector, {
        includeContainerHTML: false,
        includeSvgOuterHTML: false,
      }) : null;
      const score = entry
        ? (
            (entry.childSummary?.descendants?.text || 0)
            + (entry.childSummary?.descendants?.tspan || 0)
            + (entry.childSummary?.descendants?.path || 0)
            + (entry.childSummary?.descendants?.canvas || 0)
          )
        : 0;
      const signature = entry
        ? JSON.stringify([
            entry.viewportRect,
            entry.childSummary?.descendants,
            entry.innerSvgCount || 0,
            entry.innerCanvases?.length || 0,
          ])
        : "missing";
      const pending = isPendingVirtualizedNode(node);

      if (node && hasResolvedTarget && score > 0 && score >= bestScore) {
        bestNode = node;
        bestScore = score;
      }

      if (!pending && node && hasResolvedTarget && score > 0) {
        readyAttempts += 1;
        if (signature === lastSignature) {
          readyStableRepeats += 1;
        } else {
          readyStableRepeats = 0;
          lastSignature = signature;
        }
        if (readyAttempts >= minReadyAttempts && readyStableRepeats >= stableRepeats) {
          return bestNode || node;
        }
      } else {
        readyAttempts = 0;
        readyStableRepeats = 0;
        lastSignature = null;
      }

      await sleep(100);
    }

    return bestScore > 0 ? bestNode : null;
  }

  function buildInventory() {
    const { selector, nodes } = discoverPageContainers();
    if (nodes.length === 0) {
      return {
        error: "no_page_containers_found",
        triedSelectors: PAGE_CONTAINER_CANDIDATES,
      };
    }

    const materializedPageCount = nodes.length;
    const pageCount = getLogicalPageCount(materializedPageCount);
    return {
      discoveredSelector: selector,
      pageCount,
      materializedPageCount,
      virtualized: pageCount > materializedPageCount,
      devicePixelRatio: globalThis.devicePixelRatio || 1,
      viewport: {
        innerWidth: globalThis.innerWidth,
        innerHeight: globalThis.innerHeight,
      },
    };
  }

  async function dumpPage(pageIndex, options = {}) {
    const inventory = buildInventory();
    if (inventory.error) {
      return inventory;
    }
    if (!Number.isInteger(pageIndex) || pageIndex < 0 || pageIndex >= inventory.pageCount) {
      return {
        error: "page_index_out_of_range",
        pageIndex,
        pageCount: inventory.pageCount,
      };
    }

    let node = null;
    if (inventory.virtualized) {
      const stabilizedNode = await waitForVirtualizedNode(
        pageIndex,
        inventory.pageCount,
        inventory.discoveredSelector,
        options,
      );
      const item = getCanvasPoolItemForPage(pageIndex);
      const entry = item
        ? captureCanvasPoolPageEntry(item, pageIndex, inventory.discoveredSelector, options)
        : (stabilizedNode
          ? capturePageEntry(stabilizedNode, pageIndex, inventory.discoveredSelector, options)
          : null);
      if (!entry) {
        return {
          ...inventory,
          error: "page_node_not_found",
          pageIndex,
        };
      }
      return {
        ...inventory,
        page: entry,
      };
    } else {
      const nodes = getVisibleNodesForSelector(inventory.discoveredSelector);
      node = nodes[pageIndex] || null;
      if (node) {
        ensureOnScreen(node);
        await sleep(16);
      }
    }

    if (!node) {
      return {
        ...inventory,
        error: "page_node_not_found",
        pageIndex,
      };
    }

    return {
      ...inventory,
      page: capturePageEntry(node, pageIndex, inventory.discoveredSelector, options),
    };
  }

  async function dumpAllPages(options = {}) {
    const inventory = buildInventory();
    if (inventory.error) {
      return inventory;
    }

    const pages = [];
    for (let pageIndex = 0; pageIndex < inventory.pageCount; pageIndex += 1) {
      const dump = await dumpPage(pageIndex, options);
      if (dump.page) {
        pages.push(dump.page);
      }
    }

    return {
      ...inventory,
      pages,
    };
  }

  globalThis[KEY] = {
    buildInventory,
    dumpAllPages,
    dumpPage,
    positionPage,
    probePage,
    async buildInventoryJSON() {
      return JSON.stringify(buildInventory());
    },
    async positionPageJSON(pageIndex, options) {
      return JSON.stringify(positionPage(pageIndex, options));
    },
    async probePageJSON(pageIndex, options) {
      return JSON.stringify(probePage(pageIndex, options));
    },
    async dumpPageJSON(pageIndex, options) {
      const result = await dumpPage(pageIndex, options);
      return JSON.stringify(result);
    },
    async dumpAllPagesJSON(options) {
      const result = await dumpAllPages(options);
      return JSON.stringify(result);
    },
  };
})(window);
