/*
 * Browser-side geometry capture helper for live WPS pages.
 *
 * Usage:
 * 1. Open the WPS editor page in Chrome DevTools.
 * 2. Paste this file into the console, or inject it as a snippet.
 * 3. Call:
 *      const snapshot = window.__DOC_VIEWUPDATER_GEOMETRY__.capture();
 * 4. Optional:
 *      const json = window.__DOC_VIEWUPDATER_GEOMETRY__.exportJSON();
 *
 * The emitted shape matches the OpenWord geometry snapshot schema closely
 * enough to run `tools/diff-geometry-snapshots.ts`.
 */

(function attachDocViewupdaterGeometryCapture(globalThis) {
  const GEOMETRY_KEY = "__DOC_VIEWUPDATER_GEOMETRY__";

  function findUpdater() {
    return (
      globalThis.APP?.workspace?.canvasHandler?.typoinfo?.updater ||
      globalThis.APP?.workspace?.canvasHandler?.view?.updater ||
      globalThis.APP?.workspace?.typoinfo?.updater ||
      globalThis.APP?.data?.typoinfo?.updater ||
      null
    );
  }

  function asNumber(value) {
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  }

  function round2(value) {
    return Math.round(value * 100) / 100;
  }

  function fnv1a32(text) {
    let hash = 0x811c9dc5;
    for (let index = 0; index < text.length; index += 1) {
      hash ^= text.charCodeAt(index);
      hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(16).padStart(8, "0");
  }

  function buildTextDigest(text) {
    if (!text) return null;
    return fnv1a32(text);
  }

  function stringOrNull(value) {
    return typeof value === "string" ? value : null;
  }

  function sanitizeSampleId(value) {
    if (!value || typeof value !== "string") {
      return "wps-live-sample";
    }
    const sanitized = value
      .trim()
      .toLowerCase()
      .replace(/\.[a-z0-9]+$/i, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return sanitized || "wps-live-sample";
  }

  function findPureTextStream(updater) {
    const doc =
      updater?.doc ||
      updater?.view?.doc ||
      updater?.data?.doc ||
      null;
    return doc?.textStream?.getPureTextStream?.() || null;
  }

  function getRawTextByRange(textStream, range) {
    if (!textStream || !range || typeof textStream.getText !== "function") {
      return null;
    }
    try {
      const text = textStream.getText(range.pos, range.len);
      return typeof text === "string" ? text : null;
    } catch (_error) {
      return null;
    }
  }

  function isLeadingInvisibleChar(char) {
    return char === "\b" || char === "\u0001" || char === "\u00f7";
  }

  function normalizeVisibleText(text) {
    if (typeof text !== "string" || text.length === 0) {
      return "";
    }
    return text.replace(/[\b\r\n\u0001\u00f7]/g, "");
  }

  function normalizeLineRange(range, rawText) {
    if (!range || typeof rawText !== "string" || rawText.length === 0) {
      return range;
    }

    let leadingTrim = 0;
    while (leadingTrim < rawText.length && isLeadingInvisibleChar(rawText[leadingTrim])) {
      leadingTrim += 1;
    }

    if (leadingTrim === 0) {
      return range;
    }

    return {
      pos: range.pos + leadingTrim,
      len: Math.max(0, range.len - leadingTrim),
    };
  }

  function getDocumentTitle() {
    return (
      stringOrNull(globalThis.APP?.data?.doc?.title) ||
      stringOrNull(globalThis.APP?.workspace?.fileName) ||
      stringOrNull(globalThis.document?.title) ||
      "wps-live-sample"
    );
  }

  function normalizeRange(value) {
    if (!value || typeof value !== "object") {
      return null;
    }
    if (Number.isInteger(value.pos) && Number.isInteger(value.len)) {
      return { pos: value.pos, len: value.len };
    }
    if (Number.isInteger(value.begin) && Number.isInteger(value.end)) {
      return { pos: value.begin, len: Math.max(0, value.end - value.begin) };
    }
    if (value.range && typeof value.range === "object") {
      return normalizeRange(value.range);
    }
    return null;
  }

  function rectFromLTRB(left, top, right, bottom) {
    if (
      left == null ||
      top == null ||
      right == null ||
      bottom == null
    ) {
      return null;
    }
    return {
      left: round2(left),
      top: round2(top),
      right: round2(right),
      bottom: round2(bottom),
    };
  }

  function rectFromXYWH(x, y, width, height) {
    if (x == null || y == null || width == null || height == null) {
      return null;
    }
    return rectFromLTRB(x, y, x + width, y + height);
  }

  function normalizeRect(value) {
    if (!value || typeof value !== "object") {
      return null;
    }
    const left = asNumber(value.left ?? value.x);
    const top = asNumber(value.top ?? value.y);
    const right = asNumber(value.right);
    const bottom = asNumber(value.bottom);
    const width = asNumber(value.width);
    const height = asNumber(value.height);
    if (left != null && top != null && right != null && bottom != null) {
      return rectFromLTRB(left, top, right, bottom);
    }
    if (left != null && top != null && width != null && height != null) {
      return rectFromXYWH(left, top, width, height);
    }
    return null;
  }

  function localizeRect(rect, origin) {
    if (!rect || !origin) {
      return null;
    }
    return rectFromLTRB(
      rect.left - origin.left,
      rect.top - origin.top,
      rect.right - origin.left,
      rect.bottom - origin.top,
    );
  }

  function translateRect(rect, dx, dy) {
    if (!rect) {
      return null;
    }
    return rectFromLTRB(
      rect.left + dx,
      rect.top + dy,
      rect.right + dx,
      rect.bottom + dy,
    );
  }

  function getPageOrigin(page) {
    const outerRect = normalizeRect(page?.outer_rect);
    if (!outerRect) {
      return null;
    }

    const pageWidth = outerRect.right - outerRect.left;
    const pageHeight = outerRect.bottom - outerRect.top;
    const candidateRects = [];

    if (page?.header?.rect) {
      candidateRects.push(normalizeRect(page.header.rect));
    }
    if (Array.isArray(page?.mainpages)) {
      page.mainpages.forEach((pack) => {
        candidateRects.push(normalizeRect(pack?.rect));
      });
    }
    if (page?.footer?.rect) {
      candidateRects.push(normalizeRect(page.footer.rect));
    }
    if (Array.isArray(page?.shapeArray)) {
      page.shapeArray.forEach((shape) => {
        candidateRects.push(getShapeAbsoluteRect(shape));
      });
    }

    const normalizedCandidates = candidateRects.filter(Boolean);
    const hasLocalSizedContainer = normalizedCandidates.some((rect) =>
      rect.left >= -0.5 &&
      rect.top >= -0.5 &&
      rect.right <= pageWidth + 0.5 &&
      rect.bottom <= pageHeight + 0.5,
    );

    if (hasLocalSizedContainer) {
      return {
        left: 0,
        top: 0,
      };
    }

    return {
      left: outerRect.left,
      top: outerRect.top,
    };
  }

  function getPageOuterRect(page) {
    const outerRect = normalizeRect(page?.outer_rect);
    if (!outerRect) {
      return rectFromLTRB(0, 0, 0, 0);
    }
    return rectFromLTRB(
      0,
      0,
      outerRect.right - outerRect.left,
      outerRect.bottom - outerRect.top,
    );
  }

  function getRectRight(rect) {
    if (!rect) return null;
    return rect.right;
  }

  function getRectBottom(rect) {
    if (!rect) return null;
    return rect.bottom;
  }

  function getLineGlyphBounds(line, containerRect) {
    const groups = Array.isArray(line?.glyphGroupInfos)
      ? line.glyphGroupInfos.filter(Boolean)
      : [];
    if (groups.length === 0 || !containerRect) {
      return null;
    }

    let left = Number.POSITIVE_INFINITY;
    let right = Number.NEGATIVE_INFINITY;

    groups.forEach((group) => {
      const x = asNumber(group.x);
      if (x == null) {
        return;
      }
      const disp = asNumber(group.charDispOffsetX) || 0;
      const width = asNumber(group.widthSum) || 0;
      left = Math.min(left, containerRect.left + x + disp);
      right = Math.max(right, containerRect.left + x + width);
    });

    if (!Number.isFinite(left) || !Number.isFinite(right) || right <= left) {
      return null;
    }

    return { left, right };
  }

  function getGlyphGroupCharCount(group) {
    const beginOffset = asNumber(group?.beginOffset);
    const endOffset = asNumber(group?.endOffset);
    if (beginOffset != null && endOffset != null && endOffset >= beginOffset) {
      return endOffset - beginOffset;
    }
    if (Array.isArray(group?.widths)) {
      return group.widths.length;
    }
    return undefined;
  }

  function getGlyphGroupText(group, rawText) {
    if (!rawText) {
      return undefined;
    }
    const beginOffset = asNumber(group?.beginOffset);
    const endOffset = asNumber(group?.endOffset);
    if (beginOffset == null || endOffset == null || endOffset < beginOffset) {
      return undefined;
    }
    const text = rawText.slice(beginOffset, endOffset);
    return text || undefined;
  }

  function extractLineGlyphGroups(line, rawText) {
    const groups = Array.isArray(line?.glyphGroupInfos)
      ? line.glyphGroupInfos.filter(Boolean)
      : [];
    if (groups.length === 0) {
      return undefined;
    }

    const glyphGroups = groups
      .map((group) => {
        const x = asNumber(group?.x);
        const widthSum = asNumber(group?.widthSum);
        if (x == null || widthSum == null) {
          return null;
        }

        const charCount = getGlyphGroupCharCount(group);
        const text = getGlyphGroupText(group, rawText);
        return {
          // x stays in the line's local coordinate space. Consumers must add
          // container/page offsets separately when they want absolute geometry.
          x: round2(x),
          dispOffsetX: round2(asNumber(group?.charDispOffsetX) || 0),
          widthSum: round2(widthSum),
          charCount,
          text,
        };
      })
      .filter(Boolean);

    return glyphGroups.length > 0 ? glyphGroups : undefined;
  }

  function getLineVerticalBounds(line, containerRect) {
    const lineRect = normalizeRect(line?.rect);
    if (!containerRect || !lineRect) {
      return null;
    }
    return {
      top: containerRect.top + lineRect.top,
      bottom: containerRect.top + lineRect.bottom,
    };
  }

  function getLineHorizontalBounds(line, containerRect) {
    const glyphBounds = getLineGlyphBounds(line, containerRect);
    if (glyphBounds) {
      return glyphBounds;
    }

    const lineRect = normalizeRect(line?.rect);
    if (lineRect) {
      const left = containerRect.left + lineRect.left;
      let right = containerRect.left + lineRect.right;
      if (!(right > left)) {
        const textWidth = asNumber(line?.textWidth);
        if (textWidth != null && textWidth > 0) {
          right = left + textWidth;
        }
      }
      return { left, right };
    }

    return null;
  }

  function getLineAbsoluteRect(line, containerRect) {
    const vertical = getLineVerticalBounds(line, containerRect);
    const horizontal = getLineHorizontalBounds(line, containerRect);
    if (!vertical || !horizontal || !(horizontal.right > horizontal.left)) {
      return null;
    }
    return rectFromLTRB(horizontal.left, vertical.top, horizontal.right, vertical.bottom);
  }

  function getLineBaselineLocal(line, containerRect, pageOrigin) {
    const baseline = asNumber(line?.baseline ?? line?.baseLine);
    const lineRect = normalizeRect(line?.rect);
    if (baseline == null || !containerRect || !pageOrigin || !lineRect) {
      return undefined;
    }
    return round2(containerRect.top + lineRect.top + baseline - pageOrigin.top);
  }

  function inferLineLayoutType(line, isTableLine) {
    if (isTableLine) {
      return "TableLine";
    }
    return "TextLine";
  }

  function buildLineId(pageIndex, source, range, layoutType, hostPath) {
    return [
      "line",
      pageIndex,
      source || "main",
      range?.pos ?? "na",
      range?.len ?? "na",
      layoutType || "TextLine",
      hostPath || "root",
    ].join(":");
  }

  function captureLine(line, options) {
    const rawRange = normalizeRange(line?.range || line);
    if (!rawRange) {
      return null;
    }

    const rawText = getRawTextByRange(options.textStream, rawRange);
    const range = normalizeLineRange(rawRange, rawText);
    if (!range) {
      return null;
    }

    const rectAbs = getLineAbsoluteRect(line, options.containerRect);
    if (!rectAbs) {
      return null;
    }

    const rect = localizeRect(rectAbs, options.pageOrigin);
    const layoutType = inferLineLayoutType(line, options.isTableLine);

    return {
      lineId: buildLineId(options.pageIndex, options.source, range, layoutType, options.hostPath),
      pageIndex: options.pageIndex,
      range,
      rect,
      baseline: getLineBaselineLocal(line, options.containerRect, options.pageOrigin),
      glyphGroups: extractLineGlyphGroups(line, rawText),
      layoutType,
      hostPath: options.hostPath,
      textDigest: buildTextDigest(normalizeVisibleText(rawText || "")) || undefined,
      source: options.source,
    };
  }

  function captureLinesFromContainer(lines, options) {
    if (!Array.isArray(lines) || !options.containerRect) {
      return [];
    }

    const captured = [];
    lines.forEach((line) => {
      const nestedTableLines = captureTableCellLines(line, options);
      if (nestedTableLines.length > 0) {
        captured.push.apply(captured, nestedTableLines);
        return;
      }

      const entry = captureLine(line, options);
      if (entry) {
        captured.push(entry);
      }
    });
    return captured;
  }

  function getTableCellContainerRect(line, cell, containerRect) {
    const lineRect = normalizeRect(line?.rect);
    const cellRect = normalizeRect(cell?.rect);
    const cellPageRect = normalizeRect(cell?.cell_page?.rect);
    if (!containerRect || !lineRect || !cellPageRect) {
      return null;
    }

    return translateRect(
      cellPageRect,
      containerRect.left + lineRect.left + (cellRect?.left ?? 0),
      containerRect.top + lineRect.top + (cellRect?.top ?? 0),
    );
  }

  function captureTableCellLines(line, options) {
    const tableCells = Array.isArray(line?.tablecells)
      ? line.tablecells.filter((cell) => Array.isArray(cell?.cell_page?.lines))
      : [];
    if (tableCells.length === 0) {
      return [];
    }

    const captured = [];
    tableCells.forEach((cell) => {
      const cellContainerRect = getTableCellContainerRect(line, cell, options.containerRect);
      if (!cellContainerRect) {
        return;
      }

      captured.push.apply(captured, captureLinesFromContainer(cell.cell_page.lines, {
        pageIndex: options.pageIndex,
        source: options.source,
        hostPath: options.hostPath,
        containerRect: cellContainerRect,
        pageOrigin: options.pageOrigin,
        isTableLine: true,
        textStream: options.textStream,
      }));
    });

    return captured;
  }

  function makeRangeToken(range) {
    if (!range) {
      return null;
    }
    return `${range.pos}:${range.len}`;
  }

  function buildObjectIdentityToken(kind, range, anchorRange, ordinal) {
    const rangeToken = makeRangeToken(range);
    if (rangeToken) {
      return `range:${rangeToken}`;
    }
    const anchorToken = makeRangeToken(anchorRange);
    if (anchorToken) {
      return `anchor:${anchorToken}`;
    }
    return `ordinal:${kind}:${ordinal}`;
  }

  function buildObjectId(usedIds, pageIndex, kind, identityToken) {
    const baseId = ["obj", pageIndex, kind, identityToken].join(":");
    if (!usedIds.has(baseId)) {
      usedIds.add(baseId);
      return baseId;
    }
    let duplicateIndex = 1;
    while (true) {
      const candidate = `${baseId}:dup:${duplicateIndex}`;
      if (!usedIds.has(candidate)) {
        usedIds.add(candidate);
        return candidate;
      }
      duplicateIndex += 1;
    }
  }

  function extractAnchorRange(entry) {
    const direct =
      normalizeRange(entry?.anchorRange) ||
      normalizeRange(entry?.anchor?.range) ||
      normalizeRange(entry?.anchor?.data?.range);
    if (direct) {
      return direct;
    }

    const relativeBegin =
      Number.isInteger(entry?._relativeBegin)
        ? entry._relativeBegin
        : Number.isInteger(entry?.anchor?._relativeBegin)
          ? entry.anchor._relativeBegin
          : null;
    if (relativeBegin != null) {
      return { pos: relativeBegin, len: 1 };
    }

    return null;
  }

  function inferShapeKind(shape) {
    if (shape?.has_textbox || shape?.hasTextbox || shape?.textbox_page) {
      return "textbox-shape";
    }
    if (
      shape?.isEmbedShape ||
      shape?.shape_tree_type === 1 ||
      shape?._drawingLayout?.shapeData?.imageDataUrl ||
      shape?._drawingLayout?.shapeData?.fill?.type === 2
    ) {
      return "floating-image";
    }
    return "floating-shape";
  }

  function getShapeAbsoluteRect(shape) {
    return (
      normalizeRect(shape?.visible_rect) ||
      normalizeRect(shape?.rect) ||
      normalizeRect(shape?.viewRect) ||
      normalizeRect(shape?.outer_rect) ||
      normalizeRect(shape?.boundaryRect) ||
      normalizeRect(shape?.outer?.rect)
    );
  }

  function getTextboxContainerRect(shape) {
    const shapeRect = getShapeAbsoluteRect(shape);
    const textboxPageRect = normalizeRect(shape?.textbox_page?.rect);
    if (!shapeRect || !textboxPageRect) {
      return null;
    }
    return translateRect(textboxPageRect, shapeRect.left, shapeRect.top);
  }

  function captureShapeObject(shape, pageIndex, pageOrigin, usedIds, textStream) {
    const kind = inferShapeKind(shape);
    const rectAbs = getShapeAbsoluteRect(shape);
    if (!rectAbs) {
      return { object: null, textboxLines: [] };
    }

    const range =
      normalizeRange(shape?.textbox_page?.bodyRange) ||
      normalizeRange(shape?.range) ||
      normalizeRange(shape?.outer?.range) ||
      null;
    const anchorRange = extractAnchorRange(shape);
    const objectId = buildObjectId(
      usedIds,
      pageIndex,
      kind,
      buildObjectIdentityToken(kind, range, anchorRange, usedIds.size),
    );

    const object = {
      objectId,
      pageIndex,
      kind,
      rect: localizeRect(rectAbs, pageOrigin),
      range: range || undefined,
      anchorRange: anchorRange || undefined,
      wrapMode:
        shape?.wrap_mode != null
          ? String(shape.wrap_mode)
          : shape?.wrapMode != null
            ? String(shape.wrapMode)
            : undefined,
    };

    const textboxLines =
      kind === "textbox-shape" && Array.isArray(shape?.textbox_page?.lines)
        ? captureLinesFromContainer(shape.textbox_page.lines, {
            pageIndex,
            source: "textbox",
            hostPath: objectId,
            containerRect: getTextboxContainerRect(shape),
            pageOrigin,
            isTableLine: !!shape?.textbox_page?.isInTable,
            textStream,
          })
        : [];

    if (textboxLines.length > 0) {
      object.textDigest = buildTextDigest(
        textboxLines
          .map((line) => getRawTextByRange(textStream, line.range))
          .map((text) => normalizeVisibleText(text || ""))
          .join("\n"),
      ) || undefined;
    }

    return { object, textboxLines };
  }

  function captureEmbedShapeObject(entry, pageIndex, pageOrigin, usedIds) {
    const rectAbs =
      normalizeRect(entry?.visible_rect) ||
      normalizeRect(entry?.rect) ||
      normalizeRect(entry?.viewRect) ||
      normalizeRect(entry?.outer?.rect);
    if (!rectAbs) {
      return null;
    }

    const kind = entry?.isEmbedShape ? "floating-image" : "floating-shape";
    const range =
      normalizeRange(entry?.range) ||
      normalizeRange(entry?.outer?.range) ||
      null;
    const anchorRange = extractAnchorRange(entry);
    const objectId = buildObjectId(
      usedIds,
      pageIndex,
      kind,
      buildObjectIdentityToken(kind, range, anchorRange, usedIds.size),
    );

    return {
      objectId,
      pageIndex,
      kind,
      rect: localizeRect(rectAbs, pageOrigin),
      range: range || undefined,
      anchorRange: anchorRange || undefined,
      wrapMode:
        entry?.wrap_mode != null
          ? String(entry.wrap_mode)
          : entry?.wrapMode != null
            ? String(entry.wrapMode)
            : undefined,
    };
  }

  function dedupeObjects(objects) {
    const seen = new Set();
    return objects.filter((object) => {
      const key = JSON.stringify([
        object.kind,
        object.range || null,
        object.anchorRange || null,
        object.rect,
      ]);
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  function inferPageMainRange(page) {
    const packs = Array.isArray(page?.mainpages) ? page.mainpages : [];
    const ranges = packs
      .map((pack) => normalizeRange(pack?.bodyRange) || normalizeRange(pack?.packRange))
      .filter(Boolean);
    if (ranges.length === 0) {
      return undefined;
    }
    const begin = Math.min.apply(
      null,
      ranges.map((range) => range.pos),
    );
    const end = Math.max.apply(
      null,
      ranges.map((range) => range.pos + range.len),
    );
    return {
      pos: begin,
      len: Math.max(0, end - begin),
    };
  }

  function compareLines(left, right) {
    if (left.rect.top !== right.rect.top) {
      return left.rect.top - right.rect.top;
    }
    if (left.range.pos !== right.range.pos) {
      return left.range.pos - right.range.pos;
    }
    return left.lineId.localeCompare(right.lineId, "en");
  }

  function capturePage(page, pageIndex, textStream) {
    const pageOrigin = getPageOrigin(page);
    if (!pageOrigin) {
      return null;
    }

    const usedIds = new Set();
    const objects = [];
    const objectRefs = [];
    const textboxLines = [];

    const shapeArray = Array.isArray(page?.shapeArray) ? page.shapeArray : [];
    shapeArray.forEach((shape) => {
      const captured = captureShapeObject(shape, pageIndex, pageOrigin, usedIds, textStream);
      if (captured.object) {
        objects.push(captured.object);
        objectRefs.push({ objectId: captured.object.objectId });
      }
      textboxLines.push.apply(textboxLines, captured.textboxLines);
    });

    const embedShapeValues = page?.embed_shape_map && typeof page.embed_shape_map === "object"
      ? Object.values(page.embed_shape_map)
      : [];
    embedShapeValues.forEach((entry) => {
      const object = captureEmbedShapeObject(entry, pageIndex, pageOrigin, usedIds);
      if (object) {
        objects.push(object);
        objectRefs.push({ objectId: object.objectId });
      }
    });

    const dedupedObjects = dedupeObjects(objects);
    const dedupedRefs = dedupedObjects.map((object) => ({ objectId: object.objectId }));

    const lines = [];
    if (Array.isArray(page?.header?.lines)) {
      const headerRect = normalizeRect(page.header.rect);
      lines.push.apply(lines, captureLinesFromContainer(page.header.lines, {
        pageIndex,
        source: "header",
        containerRect: headerRect,
        pageOrigin,
        isTableLine: !!page.header.isInTable,
        textStream,
      }));
    }

    const packs = Array.isArray(page?.mainpages) ? page.mainpages : [];
    packs.forEach((pack) => {
      const packRect = normalizeRect(pack?.rect);
      lines.push.apply(lines, captureLinesFromContainer(pack?.lines || [], {
        pageIndex,
        source: "main",
        containerRect: packRect,
        pageOrigin,
        isTableLine: !!pack?.isInTable,
        textStream,
      }));
    });

    if (Array.isArray(page?.footer?.lines)) {
      const footerRect = normalizeRect(page.footer.rect);
      lines.push.apply(lines, captureLinesFromContainer(page.footer.lines, {
        pageIndex,
        source: "footer",
        containerRect: footerRect,
        pageOrigin,
        isTableLine: !!page.footer.isInTable,
        textStream,
      }));
    }

    lines.push.apply(lines, textboxLines);
    lines.sort(compareLines);

    return {
      pageIndex,
      pageNum: Number.isInteger(page?.pageNum) ? page.pageNum : pageIndex + 1,
      outerRect: getPageOuterRect(page),
      mainRange: inferPageMainRange(page),
      lines,
      objects: dedupedRefs,
      _objects: dedupedObjects,
    };
  }

  function captureGeometrySnapshot(options = {}) {
    const updater = options.updater || findUpdater();
    if (!updater) {
      throw new Error("doc_viewupdater not found");
    }

    const view = updater.view;
    const textStream = findPureTextStream(updater);
    const rawPages = Array.isArray(view?.layout_pages) ? view.layout_pages : [];
    const pages = [];
    const objects = [];

    rawPages.forEach((page, index) => {
      const capturedPage = capturePage(page, index, textStream);
      if (!capturedPage) {
        return;
      }
      objects.push.apply(objects, capturedPage._objects);
      delete capturedPage._objects;
      pages.push(capturedPage);
    });

    return {
      sampleId: options.sampleId || sanitizeSampleId(getDocumentTitle()),
      sourcePath: options.sourcePath || undefined,
      producer: "wps",
      version: 1,
      pageCount: Number.isInteger(view?.pageCount) ? view.pageCount : pages.length,
      pages,
      objects,
      metadata: {
        coordinateSpace: "page-local",
        pageOuterRectSpace: "page-local",
        pageLineSourceOrder: ["header", "main", "footer", "textbox"],
        docTitle: getDocumentTitle(),
      },
    };
  }

  globalThis[GEOMETRY_KEY] = {
    capture(options) {
      return captureGeometrySnapshot(options);
    },
    exportJSON(options) {
      return JSON.stringify(captureGeometrySnapshot(options), null, 2);
    },
  };
})(window);
