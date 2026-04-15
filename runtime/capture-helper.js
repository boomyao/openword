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

  function snapshotRevisions(globalThis) {
    try {
      const revisions = globalThis.APP?.view?.formatContentController?.doc?.revisions;
      const entries =
        typeof revisions?.getAllExistingRevisions === "function"
          ? revisions.getAllExistingRevisions()
          : [];
      if (!Array.isArray(entries)) {
        return [];
      }
      return entries
        .map((entry) => ({
          rcId: typeof entry?.rc_id === "string" ? entry.rc_id : null,
          pos: Number.isInteger(entry?.pos) ? entry.pos : 0,
          len: Number.isInteger(entry?.len) ? entry.len : 0,
          revisionType:
            Number.isInteger(entry?.revisionType) || typeof entry?.revisionType === "string"
              ? entry.revisionType
              : null,
          content: typeof entry?.content === "string" ? entry.content : null,
          userId:
            typeof entry?.userId === "string"
              ? entry.userId
              : typeof entry?.userid === "string"
                ? entry.userid
                : null,
          username:
            typeof entry?.username === "string"
              ? entry.username
              : typeof entry?.userName === "string"
                ? entry.userName
                : null,
        }))
        .sort((left, right) => left.pos - right.pos);
    } catch (error) {
      return [];
    }
  }

  function snapshotComments(globalThis) {
    try {
      const comments = globalThis.APP?.view?.formatContentController?.doc?.comments;
      const ids = comments?.ids instanceof Set ? Array.from(comments.ids) : [];
      return ids
        .map((id) => (typeof comments?.getCommentById === "function" ? comments.getCommentById(id) : null))
        .filter(Boolean)
        .map((comment) => ({
          commentId:
            typeof comment?.commentId === "string"
              ? comment.commentId
              : typeof comment?.id === "string"
                ? comment.id
                : null,
          rcId: typeof comment?.rc_id === "string" ? comment.rc_id : null,
          range:
            snapshotRange(comment?.range) ||
            snapshotRange(comment) || {
              pos: Number.isInteger(comment?.pos) ? comment.pos : 0,
              len: Number.isInteger(comment?.len) ? comment.len : 0,
            },
          bodyRange: snapshotRange(comment?.body),
          author:
            typeof comment?.username === "string"
              ? comment.username
              : typeof comment?.author === "string"
                ? comment.author
                : null,
          text:
            typeof comment?.text === "string"
              ? comment.text
              : typeof comment?.content === "string"
                ? comment.content
                : null,
          local: !!comment?.local,
        }))
        .sort((left, right) => left.range.pos - right.range.pos);
    } catch (error) {
      return [];
    }
  }

  function snapshotRenderedAnnotations(globalThis) {
    try {
      const elements = Array.from(
        globalThis.document.querySelectorAll(".cr-modal, .revision-modal, .comment-modal, .cr-content"),
      );
      const seen = new Set();
      return elements
        .map((element) => {
          const text = typeof element.innerText === "string" ? element.innerText.trim() : "";
          if (!text) {
            return null;
          }
          const rect = snapshotRect(element.getBoundingClientRect());
          const stateTokens = [];
          if (element.matches(".comment-modal, .cr-comment, .cr-comment .comment-modal")) {
            const resolveIconClass = element.querySelector(".resolve-status i")?.className;
            if (typeof resolveIconClass === "string" && resolveIconClass.length > 0) {
              stateTokens.push(`resolve:${resolveIconClass}`);
            }
            const hasEditor =
              !!element.querySelector(".comment-editor-wrap") ||
              !!element.querySelector(".comment-editor-placeholder") ||
              !!element.querySelector("[contenteditable='true']") ||
              !!element.querySelector("textarea");
            stateTokens.push(`editor:${hasEditor ? "open" : "closed"}`);
          }
          const className =
            typeof element.className === "string"
              ? [element.className, ...stateTokens].join(" ").trim()
              : stateTokens.join(" ");
          const key = [className, text, rect?.top, rect?.left].join("|");
          if (seen.has(key)) {
            return null;
          }
          seen.add(key);
          return {
            kind:
              /\brevision\b/i.test(element.className) || /Formatted:/i.test(text)
                ? "revision-modal"
                : /\bcomment\b/i.test(element.className)
                  ? "comment-modal"
                  : "annotation-render",
            id: typeof element.dataset?.id === "string" ? element.dataset.id : null,
            className,
            text,
            rect: rect || undefined,
          };
        })
        .filter(Boolean);
    } catch (error) {
      return [];
    }
  }

  function snapshotCommentDraft(globalThis) {
    try {
      const editor = globalThis.document.querySelector(".temp_comment_input");
      if (!editor) {
        return null;
      }
      const anchor = snapshotRange(globalThis.APP?.view?.openApi?.comment?.execParam);
      return {
        visible: true,
        anchor: anchor || undefined,
        text: typeof editor.innerText === "string" ? editor.innerText : "",
        rect: snapshotRect(editor.getBoundingClientRect()) || undefined,
      };
    } catch (error) {
      return null;
    }
  }

  function snapshotFilterOption(option) {
    if (!option || typeof option !== "object") {
      return null;
    }
    const label = typeof option.label === "string" ? option.label : null;
    const value = typeof option.value === "string" ? option.value : null;
    if (!label && !value) {
      return null;
    }
    return {
      label: label || "",
      value: value || "",
    };
  }

  function snapshotRevisionFilterParams(globalThis) {
    try {
      const params = globalThis.APP?.view?.workspace?.revisionComment?.revisionFilterParams;
      if (!params || typeof params !== "object") {
        return null;
      }
      const users = Array.isArray(params.users) ? params.users.map(snapshotFilterOption).filter(Boolean) : [];
      const types = Array.isArray(params.types) ? params.types.map(snapshotFilterOption).filter(Boolean) : [];
      return {
        users,
        types,
        from: typeof params.from === "string" ? params.from : null,
        to: typeof params.to === "string" ? params.to : null,
        timeRange:
          Array.isArray(params.timeRange)
            ? params.timeRange.filter((item) => typeof item === "string")
            : params.timeRange && typeof params.timeRange === "object"
              ? { ...params.timeRange }
              : null,
      };
    } catch (error) {
      return null;
    }
  }

  function snapshotAnnotations(globalThis) {
    const revisionStream =
      globalThis.APP?.data?.doc?.textStream?.getRevisionTextStream?.() ||
      globalThis.APP?.data?.doc?.textstream?.getRevisionTextStream?.() ||
      null;
    const revisionComment = globalThis.APP?.view?.workspace?.revisionComment;
    return {
      trackChanges: !!(
        revisionStream?.isTrackingChanges ??
        revisionStream?.isTrackingEnabled?.() ??
        false
      ),
      revisionVisible:
        typeof revisionComment?.revisionVisibleStatus === "boolean"
          ? revisionComment.revisionVisibleStatus
          : !!revisionComment?.revisionVisible,
      commentsVisible: !!revisionComment?._commentVisible,
      revisionFilterOpen: !!globalThis.document.querySelector(".revision-filter-panel"),
      revisionFilterParams: snapshotRevisionFilterParams(globalThis),
      revisions: snapshotRevisions(globalThis),
      comments: snapshotComments(globalThis),
      rendered: snapshotRenderedAnnotations(globalThis),
      commentDraft: snapshotCommentDraft(globalThis),
    };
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
      annotations: snapshotAnnotations(globalThis),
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
