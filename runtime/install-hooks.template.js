/*
 * Browser-side hook template for WPS doc_viewupdater runtime capture.
 *
 * Usage:
 * 1. Open the WPS iframe page in DevTools.
 * 2. Paste this file into the Console.
 * 3. Call:
 *      const uninstall = installDocViewupdaterHooks();
 * 4. Interact with the editor.
 * 5. Read buffered records:
 *      window.__DOC_VIEWUPDATER_TRACE__.records
 * 6. Optionally export NDJSON:
 *      window.__DOC_VIEWUPDATER_TRACE__.toNDJSON()
 *
 * This template avoids deep serialization and only records summarized state.
 */

(function attachTemplate(globalThis) {
  const TRACE_KEY = "__DOC_VIEWUPDATER_TRACE__";

  const DEFAULT_METHODS = [
    "onBeforeInsertText",
    "onInsertText",
    "onBeforeDeleteText",
    "onDeleteText",
    "onChpxChanged",
    "onPapxChanged",
    "onBeforeFontUpdate",
    "pendingByOutdatedRange",
    "resumeByLookaheads",
    "collectResumeInfo",
    "closureRollback",
    "flagByRange",
    "schedulerUpdateTask",
    "updateOnIdle",
    "updateUntil",
    "_findPendAfterIndex",
    "jumpTo",
    "linkPage",
    "updatePage",
    "pageDone",
    "processLine",
    "checkLineBreak",
    "dealLineExceed",
    "splitLineOrMoveDown",
    "typoOneLine",
    "typoTwoLines",
    "revertCommitedLine",
  ];

  function makeTraceStore() {
    const store = {
      sessionId:
        "wps-" +
        new Date().toISOString().replace(/[-:.TZ]/g, "") +
        "-" +
        Math.random().toString(36).slice(2, 8),
      seq: 0,
      opSeq: 0,
      records: [],
      currentOpId: null,
      nextSeq() {
        this.seq += 1;
        return this.seq;
      },
      ensureOpId(method) {
        const startsOp =
          method === "onBeforeInsertText" ||
          method === "onBeforeDeleteText" ||
          method === "onChpxChanged" ||
          method === "onPapxChanged" ||
          method === "onBeforeFontUpdate";
        if (!this.currentOpId || startsOp) {
          this.opSeq += 1;
          this.currentOpId = "op-" + String(this.opSeq).padStart(6, "0");
        }
        return this.currentOpId;
      },
      push(entry) {
        this.records.push(entry);
        return entry;
      },
      toNDJSON() {
        return this.records.map((entry) => JSON.stringify(entry)).join("\n");
      },
      clear() {
        this.sessionId =
          "wps-" +
          new Date().toISOString().replace(/[-:.TZ]/g, "") +
          "-" +
          Math.random().toString(36).slice(2, 8);
        this.seq = 0;
        this.opSeq = 0;
        this.records.length = 0;
        this.currentOpId = null;
      },
    };
    return store;
  }

  function safeHostPath(value) {
    if (!value) {
      return null;
    }
    try {
      if (typeof value.getWholePath === "function") {
        return value.getWholePath().join(">");
      }
      if (Array.isArray(value)) {
        return value.join(">");
      }
    } catch (error) {
      return null;
    }
    return null;
  }

  function summarizeRange(value) {
    if (!value || typeof value !== "object") {
      return null;
    }
    if (
      Number.isInteger(value.begin) &&
      Number.isInteger(value.end)
    ) {
      return { begin: value.begin, end: value.end };
    }
    if (Number.isInteger(value.pos) && Number.isInteger(value.len)) {
      return { begin: value.pos, end: value.pos + value.len };
    }
    if (value.range && typeof value.range === "object") {
      return summarizeRange(value.range);
    }
    return null;
  }

  function summarizeLine(value) {
    if (!value || typeof value !== "object") {
      return null;
    }
    const range =
      summarizeRange(value) ||
      summarizeRange(value.range) ||
      summarizeRange(value.updatingLine);
    const top = numberOrNull(value.top ?? value.rect?.top);
    const bottom = numberOrNull(value.bottom ?? value.rect?.bottom);
    const baseline = numberOrNull(value.baseline ?? value.baseLine);
    const policy =
      stringOrNull(value.policy) ||
      stringOrNull(value.linePolicy) ||
      stringOrNull(value.getUpdatingLinePolicy?.());
    if (!range && top == null && bottom == null && baseline == null && !policy) {
      return null;
    }
    return {
      pos: range ? range.begin : null,
      len: range ? range.end - range.begin : null,
      top,
      bottom,
      baseline,
      policy,
    };
  }

  function summarizeLookahead(value) {
    if (!value || typeof value !== "object") {
      return null;
    }
    const range = summarizeRange(value);
    if (!range) {
      return null;
    }
    let type = "rollback";
    if (value.breakingLine) {
      type = "breakingLine";
    } else if (value.breakingPack) {
      type = "breakingPack";
    }
    return {
      type,
      begin: range.begin,
      end: range.end,
      host_path: safeHostPath(value.host),
    };
  }

  function summarizeRollback(value) {
    if (!value || typeof value !== "object") {
      return null;
    }
    const range = summarizeRange(value);
    return range
      ? {
          begin: range.begin,
          end: range.end,
          host_path: safeHostPath(value.host),
        }
      : null;
  }

  function summarizeUpdatedPages(value) {
    if (!value) {
      return null;
    }
    if (Array.isArray(value)) {
      return value.filter((item) => Number.isInteger(item));
    }
    if (Array.isArray(value.updatedPages)) {
      return summarizeUpdatedPages(value.updatedPages);
    }
    return null;
  }

  function stringOrNull(value) {
    return typeof value === "string" ? value : null;
  }

  function numberOrNull(value) {
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  }

  function summarizeArgs(args) {
    const range = args.map(summarizeRange).find(Boolean) ?? null;
    const line = args.map(summarizeLine).find(Boolean) ?? null;
    const lookaheads = args
      .flatMap((value) => (Array.isArray(value) ? value : [value]))
      .map(summarizeLookahead)
      .filter(Boolean)
      .slice(0, 8);
    const rollbacks = args
      .flatMap((value) => (Array.isArray(value) ? value : [value]))
      .map(summarizeRollback)
      .filter(Boolean)
      .slice(0, 8);
    return {
      range,
      line,
      lookaheads,
      rollbacks,
      text_lengths: args
        .filter((value) => typeof value === "string")
        .map((value) => value.length)
        .slice(0, 4),
      ints: args.filter(Number.isInteger).slice(0, 6),
    };
  }

  function summarizeResult(result) {
    return {
      range: summarizeRange(result),
      line: summarizeLine(result),
      updated_pages: summarizeUpdatedPages(result),
      stable: typeof result === "boolean" ? result : null,
      host_path: safeHostPath(result?.host),
      status:
        stringOrNull(result?.status) ||
        stringOrNull(result?.type) ||
        null,
    };
  }

  function findUpdater() {
    const workspace = globalThis.APP?.workspace;
    const candidates = [
      workspace?.canvasHandler?.typoinfo?.updater,
      workspace?.canvasHandler?.view?.updater,
      workspace?.typoinfo?.updater,
      globalThis.APP?.data?.typoinfo?.updater,
    ];
    return candidates.find(Boolean) || null;
  }

  function buildRecord(method, phase, updater, payload) {
    const view = updater?.view;
    const trace = globalThis[TRACE_KEY];
    return {
      ts: new Date().toISOString(),
      seq: trace.nextSeq(),
      session_id: trace.sessionId,
      doc_id:
        stringOrNull(globalThis.APP?.data?.doc?.id) ||
        stringOrNull(globalThis.APP?.fileId) ||
        "unknown",
      op_id: trace.ensureOpId(method),
      method,
      phase,
      page_index:
        numberOrNull(view?.layout_pages?.length)
          ? Math.max(0, view.layout_pages.length - 1)
          : -1,
      section_index: numberOrNull(payload.section_index) ?? -1,
      page_count: numberOrNull(view?.pageCount) ?? null,
      stable: payload.stable ?? null,
      status: payload.status ?? null,
      range: payload.range ?? null,
      line: payload.line ?? null,
      lookaheads: payload.lookaheads ?? [],
      rollbacks: payload.rollbacks ?? [],
      updated_pages: payload.updated_pages ?? [],
      args: payload.args ?? {},
      result: payload.result ?? {},
      error: payload.error ?? null,
    };
  }

  function installDocViewupdaterHooks(options = {}) {
    const updater = options.updater || findUpdater();
    if (!updater) {
      throw new Error("doc_viewupdater not found");
    }

    if (!globalThis[TRACE_KEY]) {
      globalThis[TRACE_KEY] = makeTraceStore();
    }

    const trace = globalThis[TRACE_KEY];
    const methods = options.methods || DEFAULT_METHODS;
    const uninstallers = [];

    methods.forEach((method) => {
      if (typeof updater[method] !== "function") {
        return;
      }
      const original = updater[method];
      if (original.__docViewupdaterWrapped) {
        return;
      }

      function wrappedMethod(...args) {
        const argSummary = summarizeArgs(args);
        trace.push(
          buildRecord(method, "enter", updater, {
            range: argSummary.range,
            line: argSummary.line,
            lookaheads: argSummary.lookaheads,
            rollbacks: argSummary.rollbacks,
            args: argSummary,
          }),
        );

        try {
          const result = original.apply(this, args);
          const resultSummary = summarizeResult(result);
          trace.push(
            buildRecord(method, "exit", updater, {
              range: resultSummary.range || argSummary.range,
              line: resultSummary.line || argSummary.line,
              updated_pages: resultSummary.updated_pages || [],
              stable: resultSummary.stable,
              status: resultSummary.status || "ok",
              result: resultSummary,
            }),
          );
          return result;
        } catch (error) {
          trace.push(
            buildRecord(method, "exit", updater, {
              range: argSummary.range,
              line: argSummary.line,
              status: "error",
              error: {
                name: stringOrNull(error?.name) || "Error",
                message: stringOrNull(error?.message) || String(error),
                stack: stringOrNull(error?.stack),
              },
            }),
          );
          throw error;
        }
      }

      wrappedMethod.__docViewupdaterWrapped = true;
      wrappedMethod.__docViewupdaterOriginal = original;
      updater[method] = wrappedMethod;

      uninstallers.push(() => {
        if (updater[method] === wrappedMethod) {
          updater[method] = original;
        }
      });
    });

    return function uninstallDocViewupdaterHooks() {
      uninstallers.reverse().forEach((fn) => fn());
      return trace.records.length;
    };
  }

  globalThis.installDocViewupdaterHooks = installDocViewupdaterHooks;
})(window);
