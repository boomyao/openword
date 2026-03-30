/*
 * Lightweight helper for browser-side baseline capture.
 *
 * It wraps the trace store created by install-hooks.template.js and provides
 * explicit step boundaries without pulling in external dependencies.
 */

(function attachCaptureHelper(globalThis) {
  const TRACE_KEY = "__DOC_VIEWUPDATER_TRACE__";
  const STEP_KEY = "__DOC_VIEWUPDATER_STEP__";

  function findUpdater() {
    return (
      globalThis.APP?.workspace?.canvasHandler?.view?.updater ||
      globalThis.APP?.workspace?.canvasHandler?.typoinfo?.updater ||
      globalThis.APP?.workspace?.typoinfo?.updater ||
      null
    );
  }

  function ensureTrace() {
    const trace = globalThis[TRACE_KEY];
    if (!trace) {
      throw new Error("Trace store not initialized. Call installDocViewupdaterHooks() first.");
    }
    return trace;
  }

  function asNumber(value) {
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  }

  function snapshotRange(value) {
    if (!value || typeof value !== "object") {
      return null;
    }
    if (Number.isInteger(value.pos) && Number.isInteger(value.len)) {
      return { pos: value.pos, len: value.len };
    }
    if (Number.isInteger(value.begin) && Number.isInteger(value.end)) {
      return { pos: value.begin, len: value.end - value.begin };
    }
    return null;
  }

  function snapshotRect(value) {
    if (!value) {
      return null;
    }
    const left = asNumber(value.left);
    const top = asNumber(value.top);
    const right = asNumber(value.right);
    const bottom = asNumber(value.bottom);
    if (left == null || top == null || right == null || bottom == null) {
      return null;
    }
    return { left, top, right, bottom };
  }

  function snapshotLine(line, index) {
    const range = snapshotRange(line?.range);
    if (!range) {
      return null;
    }
    return {
      index,
      range,
      top: asNumber(line?.rect?.top) ?? 0,
      bottom: asNumber(line?.rect?.bottom) ?? 0,
      baseline: asNumber(line?.baseline) ?? asNumber(line?.baseLine) ?? undefined,
      breakReason:
        typeof line?.breakReason === "string"
          ? line.breakReason
          : typeof line?.linePolicy === "string"
            ? line.linePolicy
            : undefined,
    };
  }

  function snapshotPage(page, lineLimit) {
    const lines = [];
    const packs = Array.isArray(page?.mainpages) ? page.mainpages : [];
    const mainpage = packs[0];
    const rawLines = Array.isArray(mainpage?.lines) ? mainpage.lines : [];
    rawLines.slice(0, lineLimit).forEach((line, index) => {
      const lineSnapshot = snapshotLine(line, index);
      if (lineSnapshot) {
        lines.push(lineSnapshot);
      }
    });
    return {
      layoutIndex: page?.layout_index ?? 0,
      pageNum: page?.pageNum ?? 1,
      outerRect: snapshotRect(page?.outer_rect) || {
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
      },
      isBroken: !!page?.isPageBroken,
      lines,
    };
  }

  function snapshotSections(view, pageLimit) {
    const seen = new Set();
    const sections = [];
    const pages = Array.isArray(view?.layout_pages) ? view.layout_pages.slice(0, pageLimit) : [];
    pages.forEach((page, index) => {
      const key = page?.sectionIndex ?? 0;
      if (seen.has(key)) {
        return;
      }
      seen.add(key);
      sections.push({
        sectionIndex: page?.sectionIndex ?? 0,
        startPage: index,
        pageNum: page?.pageNum ?? 1,
      });
    });
    return sections;
  }

  function snapshotObject(entry) {
    if (!entry || typeof entry !== "object") {
      return null;
    }
    const range =
      snapshotRange(entry.range) ||
      snapshotRange(entry.outer?.range) ||
      snapshotRange(entry.anchor?.range);
    if (!range) {
      return null;
    }
    return {
      kind:
        typeof entry.shape_tree_type === "string"
          ? entry.shape_tree_type
          : entry.isEmbedShape
            ? "embed-shape"
            : entry.constructor?.name || "unknown",
      range,
      rect:
        snapshotRect(entry.rect) ||
        snapshotRect(entry.viewRect) ||
        snapshotRect(entry.visible_rect) ||
        snapshotRect(entry.outer?.rect) ||
        undefined,
      wrapMode:
        typeof entry.wrap_mode === "number"
          ? String(entry.wrap_mode)
          : typeof entry.wrapMode === "string"
            ? entry.wrapMode
            : undefined,
      anchorRange:
        snapshotRange(entry.anchorRange) ||
        snapshotRange(entry.anchor?.range) ||
        undefined,
    };
  }

  function snapshotObjects(view, pageLimit) {
    const pages = Array.isArray(view?.layout_pages) ? view.layout_pages.slice(0, pageLimit) : [];
    const objects = [];
    pages.forEach((page) => {
      const embedShapeMap = page?.embed_shape_map;
      if (!embedShapeMap || typeof embedShapeMap !== "object") {
        return;
      }
      Object.values(embedShapeMap).forEach((entry) => {
        const objectSnapshot = snapshotObject(entry);
        if (objectSnapshot) {
          objects.push(objectSnapshot);
        }
      });
    });
    return objects;
  }

  function snapshotEngineState(trace) {
    const updatedPages = [];
    const seenPages = new Set();
    const lookaheads = [];
    const rollbacks = [];
    trace.records.forEach((record) => {
      (record.updated_pages || []).forEach((page) => {
        if (!seenPages.has(page)) {
          seenPages.add(page);
          updatedPages.push(page);
        }
      });
      (record.lookaheads || []).forEach((item) => {
        lookaheads.push(item);
      });
      (record.rollbacks || []).forEach((item) => {
        rollbacks.push(item);
      });
    });
    return {
      updatedPages,
      lookaheads,
      rollbacks,
      settled: true,
    };
  }

  function captureCurrentState(options = {}) {
    const updater = findUpdater();
    if (!updater) {
      throw new Error("Updater not found.");
    }
    const trace = ensureTrace();
    const view = updater.view;
    const pageLimit = Number.isInteger(options.pageLimit) ? options.pageLimit : 1;
    const lineLimit = Number.isInteger(options.lineLimit) ? options.lineLimit : 10;
    const pages = Array.isArray(view?.layout_pages) ? view.layout_pages.slice(0, pageLimit) : [];
    return {
      pageCount: view?.pageCount ?? 0,
      sections: snapshotSections(view, pageLimit),
      pages: pages.map((page) => snapshotPage(page, lineLimit)),
      objects: snapshotObjects(view, pageLimit),
      engineState: snapshotEngineState(trace),
    };
  }

  function beginStep(step) {
    const trace = ensureTrace();
    const payload =
      typeof step === "string"
        ? { stepId: step }
        : step && typeof step === "object"
          ? step
          : {};
    globalThis[STEP_KEY] = {
      stepId:
        payload.stepId ||
        "step-" + String(trace.opSeq + 1).padStart(4, "0"),
      type: payload.type || "unknown",
      input: payload.input || "",
      startedAt: new Date().toISOString(),
    };
    trace.currentOpId = null;
    return globalThis[STEP_KEY];
  }

  function endStep(extra = {}) {
    const trace = ensureTrace();
    const step = globalThis[STEP_KEY] || null;
    const layoutSnapshot = extra.includeSnapshot
      ? captureCurrentState(extra.snapshotOptions || {})
      : undefined;
    const result = {
      step: step
        ? {
            ...step,
            endedAt: new Date().toISOString(),
            ...extra,
          }
        : {
            stepId: "step-unknown",
            type: extra.type || "unknown",
            endedAt: new Date().toISOString(),
            ...extra,
          },
      trace: {
        seq: trace.seq,
        opSeq: trace.opSeq,
        recordCount: trace.records.length,
      },
    };
    if (layoutSnapshot) {
      result.layout = layoutSnapshot;
    }
    globalThis[STEP_KEY] = null;
    return result;
  }

  function exportNDJSON() {
    return ensureTrace().toNDJSON();
  }

  function clearTrace() {
    const trace = ensureTrace();
    trace.clear();
    trace.currentOpId = null;
    globalThis[STEP_KEY] = null;
  }

  function listRecords() {
    return ensureTrace().records.slice();
  }

  globalThis.__DOC_VIEWUPDATER_CAPTURE__ = {
    beginStep,
    captureCurrentState,
    endStep,
    exportNDJSON,
    clearTrace,
    listRecords,
  };
})(window);
