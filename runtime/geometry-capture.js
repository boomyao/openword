/*
 * Browser-side geometry capture helper for live WPS pages.
 *
 * Usage:
 * 1. Open the WPS editor page in Chrome DevTools.
 * 2. Paste this file into the console, or inject it as a snippet.
 * 3. Call:
 *      const snapshot = window.__DOC_VIEWUPDATER_GEOMETRY__.capture();
 * 4. Optional:
 *      const settled = await window.__DOC_VIEWUPDATER_GEOMETRY__.captureWhenSettled();
 *      const json = await window.__DOC_VIEWUPDATER_GEOMETRY__.exportJSONWhenSettled();
 *
 * The emitted shape matches the OpenWord geometry snapshot schema closely
 * enough to run `tools/diff-geometry-snapshots.ts`.
 */

(function attachDocViewupdaterGeometryCapture(globalThis) {
  const GEOMETRY_KEY = "__DOC_VIEWUPDATER_GEOMETRY__";
  const GEOMETRY_SNAPSHOT_SCHEMA_VERSION = 2;
  const GEOMETRY_STRICT_STANDARD_VERSION = "strict-2026-04-19";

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

  function hasVisibleLineGlyphContent(line) {
    return Array.isArray(line?.glyphs)
      && line.glyphs.some((glyph) => glyph?.isInlineObject || (typeof glyph?.char === "string" && glyph.char.trim().length > 0));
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

  // Empirically observed defaults (from probe on gov-003) that WPS returns from
  // chpx.getPropVal() even when the property is not set. Treating these as
  // "unset" keeps the snapshot compact and prevents noise diffs.
  const CHPX_DEFAULT_UNDERLINE_COLOR = "#000000";
  const CHPX_DEFAULT_HIGHLIGHT_COLOR = "#ffffff";

  function safeGetPropVal(chpx, key) {
    if (!chpx || typeof chpx.getPropVal !== "function") {
      return undefined;
    }
    try {
      return chpx.getPropVal(key);
    } catch (_error) {
      return undefined;
    }
  }

  function extractGlyphGroupWidths(group) {
    const widths = group?.widths;
    if (!Array.isArray(widths) || widths.length === 0) {
      return undefined;
    }
    const rounded = widths.map((value) => {
      const n = asNumber(value);
      return n == null ? 0 : round2(n);
    });
    return rounded;
  }

  function extractGlyphGroupFontInfo(group) {
    const font = group?.font;
    if (!font || typeof font !== "object") {
      return undefined;
    }
    const info = {};
    if (typeof font.fontFamily === "string") info.fontFamily = font.fontFamily;
    if (typeof font.fontName === "string" && !info.fontFamily) info.fontFamily = font.fontName;
    if (typeof font.fontSize === "number") info.fontSize = round2(font.fontSize);
    if (typeof font.fontWeight === "string" || typeof font.fontWeight === "number") {
      info.fontWeight = font.fontWeight;
    }
    if (typeof font.fontStyle === "string") info.fontStyle = font.fontStyle;
    return Object.keys(info).length > 0 ? info : undefined;
  }

  function extractGlyphGroupStyle(group) {
    const style = {};

    // --- Direct own-props on the group (populated by layout from chpx). ---
    const fontColor = group?.font_color;
    if (typeof fontColor === "string") {
      style.fontColor = fontColor;
    }
    const fontSizeNormal = asNumber(group?.font_size_normal);
    if (fontSizeNormal != null) {
      style.fontSizeNormal = fontSizeNormal;
    }
    const fontSizeCs = asNumber(group?.font_size_cs);
    if (fontSizeCs != null && fontSizeCs !== fontSizeNormal) {
      style.fontSizeCs = fontSizeCs;
    }
    const characterScale = asNumber(group?.character_scale);
    if (characterScale != null && characterScale !== 100) {
      style.characterScale = characterScale;
    }
    const shadingBack = group?.shading_back_color;
    if (shadingBack != null) style.shadingBackColor = shadingBack;
    const shadingFill = group?.shading_fill_color;
    if (shadingFill != null) style.shadingFillColor = shadingFill;
    const shadingTexture = group?.shading_texture;
    // Empirically observed default: WPS sets shading_texture = -1 when no
    // shading pattern is applied. Filter it so every group does not emit it.
    if (shadingTexture != null && shadingTexture !== 0 && shadingTexture !== -1) {
      style.shadingTexture = shadingTexture;
    }
    // Text-run border (different from table borders).
    const borderType = asNumber(group?.border_type);
    if (borderType != null && borderType !== 0) {
      style.borderType = borderType;
      const borderSize = asNumber(group?.border_size);
      if (borderSize != null) style.borderSize = borderSize;
      if (typeof group?.border_color === "string") {
        style.borderColor = group.border_color;
      }
    }
    const isRealAsia = group?.isRealAsia;
    if (typeof isRealAsia === "boolean") {
      style.isRealAsia = isRealAsia;
    }

    // --- Resolved font object (family/weight/style/size post-resolution). ---
    const fontInfo = extractGlyphGroupFontInfo(group);
    if (fontInfo) {
      style.font = fontInfo;
    }

    // --- chpx.getPropVal() for fields not hung on the group itself. ---
    const chpx = group?.chpx;
    if (chpx) {
      const bold = safeGetPropVal(chpx, "bold");
      if (bold === true) style.bold = true;
      const italic = safeGetPropVal(chpx, "italic");
      if (italic === true) style.italic = true;

      const scriptPos = safeGetPropVal(chpx, "script_pos");
      if (scriptPos != null && scriptPos !== 0) {
        style.scriptPos = scriptPos;
      }

      const underlineType = safeGetPropVal(chpx, "underline_type");
      if (underlineType != null && underlineType !== 0) {
        style.underlineType = underlineType;
        const underlineColor = safeGetPropVal(chpx, "underline_color");
        if (
          typeof underlineColor === "string" &&
          underlineColor.toLowerCase() !== CHPX_DEFAULT_UNDERLINE_COLOR
        ) {
          style.underlineColor = underlineColor;
        }
      }

      const strike = safeGetPropVal(chpx, "strike");
      if (strike === true) style.strike = true;
      const doubleStrike = safeGetPropVal(chpx, "double_strike");
      if (doubleStrike === true) style.doubleStrike = true;

      const emphasisType = safeGetPropVal(chpx, "emphasis_type");
      if (emphasisType != null && emphasisType !== 0) {
        style.emphasisType = emphasisType;
      }

      const highlightColor = safeGetPropVal(chpx, "highlight_color");
      if (
        typeof highlightColor === "string" &&
        highlightColor.toLowerCase() !== CHPX_DEFAULT_HIGHLIGHT_COLOR
      ) {
        style.highlightColor = highlightColor;
      }

      // Font name indices (uint into the doc's font table). Pair both sides
      // by index — family-name resolution happens in the `font` sub-object.
      const fontNameAscii = safeGetPropVal(chpx, "font_name_ascii");
      if (fontNameAscii != null) style.fontNameAscii = fontNameAscii;
      const fontNameEa = safeGetPropVal(chpx, "font_name_asia_east");
      if (fontNameEa != null) style.fontNameEa = fontNameEa;
      const fontNameComplex = safeGetPropVal(chpx, "font_name_complex");
      if (fontNameComplex != null) style.fontNameComplex = fontNameComplex;

      const spacing = safeGetPropVal(chpx, "spacing");
      if (spacing != null && spacing !== 0) style.spacing = spacing;
      const kerning = safeGetPropVal(chpx, "kerning");
      if (kerning != null && kerning !== 0) style.kerning = kerning;

      const language = safeGetPropVal(chpx, "language");
      if (language != null) style.language = language;
      const eaLanguage = safeGetPropVal(chpx, "east_asia_language");
      if (eaLanguage != null && eaLanguage !== language) {
        style.eastAsiaLanguage = eaLanguage;
      }
    }

    return Object.keys(style).length > 0 ? style : undefined;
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
          widths: extractGlyphGroupWidths(group),
          style: extractGlyphGroupStyle(group),
        };
      })
      .filter(Boolean);

    return glyphGroups.length > 0 ? glyphGroups : undefined;
  }

  function parseSvgCoordinateList(value) {
    if (typeof value !== "string" || value.trim().length === 0) {
      return [];
    }
    return value
      .trim()
      .split(/[\s,]+/)
      .map((token) => Number(token))
      .filter((token) => Number.isFinite(token))
      .map((token) => round2(token));
  }

  function transformRenderedEntryToSvgUserSpace(charXs, baseline, matrix) {
    if (!matrix || typeof baseline !== "number") {
      return {
        charXs: Array.isArray(charXs) ? charXs.map((value) => round2(value)) : [],
        baseline,
      };
    }
    const transformedCharXs = charXs.map((x) => round2(matrix.a * x + matrix.c * baseline + matrix.e));
    const baselineAnchorX = charXs[0] ?? 0;
    const transformedBaseline = round2(matrix.b * baselineAnchorX + matrix.d * baseline + matrix.f);
    return {
      charXs: transformedCharXs,
      baseline: transformedBaseline,
    };
  }

  function buildRenderedSvgTextEntry(textNode, ordinal) {
    if (!(textNode instanceof globalThis.SVGTextElement)) {
      return null;
    }
    if (textNode.closest?.("#top-shapes")) {
      return null;
    }

    const visibleText = normalizeVisibleText(textNode.textContent || "");
    if (!visibleText) {
      return null;
    }

    const rawCharXs = parseSvgCoordinateList(textNode.getAttribute("x"));
    if (rawCharXs.length < visibleText.length) {
      return null;
    }

    const baselines = parseSvgCoordinateList(textNode.getAttribute("y"));
    const svg = textNode.ownerSVGElement;
    const bbox = typeof textNode.getBBox === "function" ? textNode.getBBox() : null;
    const matrix = typeof textNode.getCTM === "function" ? textNode.getCTM() : null;
    const transformedEntry = transformRenderedEntryToSvgUserSpace(
      rawCharXs.slice(0, visibleText.length),
      baselines.length > 0 ? baselines[0] : undefined,
      matrix
        ? {
            a: matrix.a,
            b: matrix.b,
            c: matrix.c,
            d: matrix.d,
            e: matrix.e,
            f: matrix.f,
          }
        : null,
    );
    const topRight =
      svg instanceof globalThis.SVGSVGElement && bbox && matrix
        ? transformSvgPoint(svg, matrix, bbox.x + bbox.width, bbox.y)
        : null;

    return {
      ordinal,
      text: visibleText,
      baseline: transformedEntry.baseline,
      charXs: transformedEntry.charXs,
      right: topRight?.x,
    };
  }

  function buildRenderedSvgTextIndexFromSvg(svg) {
    if (!(svg instanceof globalThis.SVGSVGElement)) {
      return null;
    }

    const entries = [];
    const byText = new Map();
    Array.from(svg.querySelectorAll("text")).forEach((node, ordinal) => {
      const entry = buildRenderedSvgTextEntry(node, ordinal);
      if (!entry) {
        return;
      }
      entries.push(entry);
      const bucket = byText.get(entry.text) || [];
      bucket.push(entry);
      byText.set(entry.text, bucket);
    });

    if (entries.length === 0) {
      return null;
    }

    return {
      entries,
      byText,
      usedOrdinals: new Set(),
    };
  }

  function findRenderedSvgTextEntry(index, rawText, baseline, lineLeft) {
    if (!index) {
      return null;
    }

    const visibleText = normalizeVisibleText(rawText || "");
    if (!visibleText) {
      return null;
    }

    const candidates = index.byText.get(visibleText);
    if (!Array.isArray(candidates) || candidates.length === 0) {
      return null;
    }

    let best = null;
    let bestScore = Number.POSITIVE_INFINITY;
    candidates.forEach((candidate) => {
      const baselineDelta =
        typeof baseline === "number" && typeof candidate.baseline === "number"
          ? Math.abs(candidate.baseline - baseline)
          : 0;
      const leftDelta =
        candidate.charXs.length > 0 && typeof lineLeft === "number"
          ? Math.abs(candidate.charXs[0] - lineLeft)
          : 0;
      if (baselineDelta > 4 || leftDelta > 96) {
        return;
      }

      const reusePenalty = index.usedOrdinals.has(candidate.ordinal) ? 1000 : 0;
      const score = reusePenalty + baselineDelta * 10 + leftDelta;
      if (score < bestScore) {
        best = candidate;
        bestScore = score;
      }
    });

    if (!best) {
      return null;
    }

    index.usedOrdinals.add(best.ordinal);
    return best;
  }

  function remapGlyphGroupsToRenderedSvgText(glyphGroups, rawText, renderedEntry, lineLeft) {
    if (!Array.isArray(glyphGroups) || glyphGroups.length === 0 || !renderedEntry) {
      return glyphGroups;
    }

    const visibleText = normalizeVisibleText(rawText || "");
    if (!visibleText || visibleText !== renderedEntry.text) {
      return glyphGroups;
    }

    let cursor = 0;
    let lastRight = 0;
    const remapped = glyphGroups.map((group) => {
      const groupText = typeof group?.text === "string" ? group.text : "";
      const visibleGroupText = normalizeVisibleText(groupText);
      const visibleCharCount = visibleGroupText.length;
      if (visibleCharCount === 0) {
        return {
          ...group,
          x: round2(lastRight),
          widthSum: 0,
          widths: Array.isArray(group?.widths) ? [0] : group?.widths,
        };
      }

      if (cursor + visibleCharCount > renderedEntry.charXs.length) {
        return group;
      }

      const startAbs = renderedEntry.charXs[cursor];
      let endAbs;
      if (cursor + visibleCharCount < renderedEntry.charXs.length) {
        endAbs = renderedEntry.charXs[cursor + visibleCharCount];
      } else if (typeof renderedEntry.right === "number" && renderedEntry.right > startAbs) {
        endAbs = renderedEntry.right;
      } else {
        endAbs = startAbs + (asNumber(group?.widthSum) || 0);
      }

      const x = round2(startAbs - lineLeft);
      const widthSum = round2(Math.max(0, endAbs - startAbs));
      cursor += visibleCharCount;
      lastRight = x + widthSum;
      return {
        ...group,
        x,
        widthSum,
        widths:
          Array.isArray(group?.widths) && visibleCharCount === 1
            ? [widthSum]
            : group?.widths,
      };
    });

    return cursor === renderedEntry.charXs.length ? remapped : glyphGroups;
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

  function inferLineLayoutType(_line, isTableLine) {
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
    const ascent = asNumber(line?.ascent);
    const descent = asNumber(line?.descent);
    const baseline = getLineBaselineLocal(line, options.containerRect, options.pageOrigin);
    return {
      lineId: buildLineId(options.pageIndex, options.source, range, layoutType, options.hostPath),
      pageIndex: options.pageIndex,
      range,
      rect,
      baseline,
      ascent: ascent != null ? round2(ascent) : undefined,
      descent: descent != null ? round2(descent) : undefined,
      glyphGroups: extractLineGlyphGroups(line, rawText),
      layoutType,
      hostPath: options.hostPath,
      textDigest: buildTextDigest(normalizeVisibleText(rawText || "")) || undefined,
      source: options.source,
      cellBorder: options.cellBorder,
    };
  }

  function isWhitespaceOnlyGlyphGroupText(text) {
    return typeof text === "string" && text.length > 0 && /^[ \u00a0\u3000]+$/.test(text);
  }

  function resolveCapturedUnderlineCross(line, glyphGroup) {
    const baseline = asNumber(line?.baseline);
    const descent = asNumber(line?.descent);
    const fontSizeNormal = asNumber(glyphGroup?.style?.fontSizeNormal);
    const lineBottom = asNumber(line?.rect?.bottom);
    if (baseline == null || descent == null) {
      if (baseline == null) {
        return null;
      }
    }
    const fontSizePx = fontSizeNormal != null && fontSizeNormal > 0
      ? fontSizeNormal / 15
      : Math.max(1, (descent ?? 0) * 4);
    const fallbackDescent = Math.min(
      Math.max(0, fontSizePx * 0.16),
      Math.max(0, (lineBottom ?? baseline) - baseline),
    );
    const measureDescent = descent != null ? descent : fallbackDescent;
    const lineWidth = fontSizePx * 0.03 || 1;
    let underlineY = baseline + measureDescent / 2;
    if (lineWidth <= 1) {
      underlineY += 0.5;
    }
    return round2(underlineY);
  }

  function collectUnderlineRuleSegmentsFromCapturedLines(lines) {
    if (!Array.isArray(lines) || lines.length === 0) {
      return undefined;
    }

    const segments = [];
    const seen = new Set();

    lines.forEach((line) => {
      if (
        line?.layoutType === "TableLine"
        || !line?.rect
        || !Array.isArray(line?.glyphGroups)
        || line.glyphGroups.length === 0
      ) {
        return;
      }

      let segmentStart = null;
      let segmentEnd = null;
      let segmentCross = null;

      const flush = () => {
        if (segmentStart != null && segmentEnd != null && segmentCross != null) {
          pushBorderSegment(segments, seen, "horizontal", segmentStart, segmentEnd, segmentCross);
        }
        segmentStart = null;
        segmentEnd = null;
        segmentCross = null;
      };

      line.glyphGroups.forEach((glyphGroup) => {
        const style = glyphGroup?.style;
        const underlineType = asNumber(style?.underlineType);
        const x = asNumber(glyphGroup?.x);
        const widthSum = asNumber(glyphGroup?.widthSum);
        const isUnderlineWhitespaceGroup = Boolean(
          underlineType != null
            && underlineType !== 0
            && x != null
            && widthSum != null
            && widthSum > 0
            && isWhitespaceOnlyGlyphGroupText(glyphGroup?.text),
        );
        if (!isUnderlineWhitespaceGroup) {
          flush();
          return;
        }

        const glyphStart = round2(line.rect.left + x);
        const glyphEnd = round2(glyphStart + widthSum);
        const glyphCross = resolveCapturedUnderlineCross(line, glyphGroup);
        if (glyphCross == null) {
          flush();
          return;
        }
        if (
          segmentStart != null
          && segmentEnd != null
          && segmentCross != null
          && (
            Math.abs(glyphCross - segmentCross) > 0.75
            || glyphStart > segmentEnd + 0.75
          )
        ) {
          flush();
        }
        if (segmentStart == null) {
          segmentStart = glyphStart;
          segmentCross = glyphCross;
        }
        segmentEnd = glyphEnd;
      });

      flush();
    });

    return segments.length > 0 ? segments.sort(compareBorderSegments) : undefined;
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

  function getCapturedLineContentRect(line) {
    if (!line?.textDigest || !line?.rect) {
      return null;
    }
    if (typeof line.baseline !== "number" || typeof line.ascent !== "number") {
      return line.rect;
    }
    const descent = typeof line.descent === "number"
      ? line.descent
      : Math.max(0, line.rect.bottom - line.baseline);
    const top = round2(line.baseline - line.ascent);
    const bottom = round2(line.baseline + descent);
    return {
      left: line.rect.left,
      top,
      right: line.rect.right,
      bottom: Math.max(top, bottom),
    };
  }

  function unionCapturedLineContentRects(lines) {
    const rects = (Array.isArray(lines) ? lines : [])
      .map((line) => getCapturedLineContentRect(line))
      .filter(Boolean);
    if (rects.length === 0) {
      return undefined;
    }
    return rectFromLTRB(
      Math.min.apply(null, rects.map((rect) => rect.left)),
      Math.min.apply(null, rects.map((rect) => rect.top)),
      Math.max.apply(null, rects.map((rect) => rect.right)),
      Math.max.apply(null, rects.map((rect) => rect.bottom)),
    );
  }

  function unionCapturedLineRects(lines) {
    const rects = (Array.isArray(lines) ? lines : [])
      .map((line) => normalizeRect(line?.rect))
      .filter(Boolean);
    if (rects.length === 0) {
      return undefined;
    }
    return rectFromLTRB(
      Math.min.apply(null, rects.map((rect) => rect.left)),
      Math.min.apply(null, rects.map((rect) => rect.top)),
      Math.max.apply(null, rects.map((rect) => rect.right)),
      Math.max.apply(null, rects.map((rect) => rect.bottom)),
    );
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

  function getTableCellAlignedContainerRect(line, cell, containerRect) {
    const baseRect = getTableCellContainerRect(line, cell, containerRect);
    if (!baseRect) {
      return null;
    }
    const offsetX = asNumber(cell?.cell2page_offset?.x) || 0;
    const offsetY = asNumber(cell?.cell2page_offset?.y) || 0;
    return translateRect(baseRect, offsetX, offsetY);
  }

  function extractCellBorder(cell) {
    if (!cell) return undefined;
    const border = {};
    const fields = [
      "leftBdrWidth",
      "rightBdrWidth",
      "topBdrWidth",
      "bottomBdrWidth",
      "leftMargin",
      "rightMargin",
      "topMargin",
      "bottomMargin",
    ];
    fields.forEach((field) => {
      const value = asNumber(cell?.[field]);
      if (value != null) {
        border[field] = round2(value);
      }
    });
    return Object.keys(border).length > 0 ? border : undefined;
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
      const cellContainerRect = getTableCellAlignedContainerRect(line, cell, options.containerRect);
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
        cellBorder: extractCellBorder(cell),
      }));
    });

    return captured;
  }

  function inferRangeFromLines(lines) {
    if (!Array.isArray(lines) || lines.length === 0) {
      return null;
    }

    let begin = Number.POSITIVE_INFINITY;
    let end = Number.NEGATIVE_INFINITY;
    lines.forEach((line) => {
      const range = normalizeRange(line?.range || line);
      if (!range) {
        return;
      }
      begin = Math.min(begin, range.pos);
      end = Math.max(end, range.pos + range.len);
    });

    if (!Number.isFinite(begin) || !Number.isFinite(end)) {
      return null;
    }
    return {
      pos: begin,
      len: Math.max(0, end - begin),
    };
  }

  function getTableHostAbsoluteRect(line, containerRect) {
    return getLineAbsoluteRect(line, containerRect);
  }

  function getTableCellAbsoluteRect(line, cell, containerRect) {
    const hostRectAbs = getTableHostAbsoluteRect(line, containerRect);
    const cellRect = normalizeRect(cell?.rect);
    if (!hostRectAbs || !cellRect) {
      return null;
    }
    return translateRect(cellRect, hostRectAbs.left, hostRectAbs.top);
  }

  function getTableCellClipAbsoluteRect(line, cell, containerRect) {
    const hostRectAbs = getTableHostAbsoluteRect(line, containerRect);
    const cellRect = normalizeRect(cell?.rect);
    const cellPageRect = normalizeRect(cell?.cell_page?.rect);
    if (!hostRectAbs || !cellRect || !cellPageRect) {
      return null;
    }
    return translateRect(
      cellPageRect,
      hostRectAbs.left + cellRect.left,
      hostRectAbs.top + cellRect.top,
    );
  }

  function buildTableHostId(pageIndex, source, range, rowIndex, hostPath) {
    return [
      "table-host",
      pageIndex,
      source || "main",
      makeRangeToken(range) || `${rowIndex}`,
      hostPath || "root",
    ].join(":");
  }

  function captureTableHost(line, options, rowOrdinal) {
    const tableCells = Array.isArray(line?.tablecells)
      ? line.tablecells.filter((cell) => normalizeRect(cell?.rect) && cell?.cell_page)
      : [];
    if (tableCells.length === 0) {
      return { tableHost: null, nestedTableHosts: [] };
    }

    const hostRectAbs = getTableHostAbsoluteRect(line, options.containerRect);
    if (!hostRectAbs) {
      return { tableHost: null, nestedTableHosts: [] };
    }

    const rowIndex =
      Number.isInteger(line?.rowIndex) ? line.rowIndex
        : Number.isInteger(line?._rowIndex) ? line._rowIndex
          : rowOrdinal;
    const hostRange = normalizeRange(line?.range || line);
    const tableHostId = buildTableHostId(
      options.pageIndex,
      options.source,
      hostRange,
      rowIndex,
      options.hostPath,
    );
    const cells = [];
    const nestedTableHosts = [];

    tableCells.forEach((cell, cellOrdinal) => {
      const cellIndex =
        Number.isInteger(cell?.cellIndex) ? cell.cellIndex
          : Number.isInteger(cell?.cell_page?.cellIndex) ? cell.cell_page.cellIndex
            : cellOrdinal;
      const cellRectAbs = getTableCellAbsoluteRect(line, cell, options.containerRect);
      if (!cellRectAbs) {
        return;
      }
      const cellClipRectAbs = getTableCellClipAbsoluteRect(line, cell, options.containerRect);
      const cellRange =
        normalizeRange(cell?.cell_page?.bodyRange) ||
        normalizeRange(cell?.cell_page?.packRange) ||
        inferRangeFromLines(cell?.cell_page?.lines);
      const rawText = getRawTextByRange(options.textStream, cellRange);
      const cellContainerRect = getTableCellContainerRect(line, cell, options.containerRect);
      const alignedCellContainerRect = getTableCellAlignedContainerRect(line, cell, options.containerRect);
      const capturedCellLines = cellContainerRect
        ? captureLinesFromContainer(cell?.cell_page?.lines || [], {
            pageIndex: options.pageIndex,
            source: options.source,
            hostPath: options.hostPath,
            containerRect: cellContainerRect,
            pageOrigin: options.pageOrigin,
            isTableLine: true,
            textStream: options.textStream,
            cellBorder: extractCellBorder(cell),
          })
        : [];
      const capturedAlignedCellLines = alignedCellContainerRect
        ? captureLinesFromContainer(cell?.cell_page?.lines || [], {
            pageIndex: options.pageIndex,
            source: options.source,
            hostPath: options.hostPath,
            containerRect: alignedCellContainerRect,
            pageOrigin: options.pageOrigin,
            isTableLine: true,
            textStream: options.textStream,
            cellBorder: extractCellBorder(cell),
          })
        : [];
      if (alignedCellContainerRect) {
        nestedTableHosts.push.apply(nestedTableHosts, captureTableHostsFromContainer(cell?.cell_page?.lines || [], {
          pageIndex: options.pageIndex,
          source: options.source,
          hostPath: options.hostPath,
          containerRect: alignedCellContainerRect,
          pageOrigin: options.pageOrigin,
          textStream: options.textStream,
        }));
      }

      const cellTextDigest = buildTextDigest(normalizeVisibleText(rawText || "")) || undefined;
      cells.push({
        tableCellId: `${tableHostId}:cell:${cellIndex}`,
        pageIndex: options.pageIndex,
        cellIndex,
        range: cellRange || undefined,
        rect: localizeRect(cellRectAbs, options.pageOrigin),
        clipRect: cellClipRectAbs ? localizeRect(cellClipRectAbs, options.pageOrigin) : undefined,
        lineBoxRect: unionCapturedLineRects(capturedAlignedCellLines),
        contentRect: unionCapturedLineContentRects(capturedCellLines),
        textDigest: cellTextDigest,
        lineCount: Array.isArray(cell?.cell_page?.lines) ? cell.cell_page.lines.length : undefined,
        hasVisibleText:
          !!cellTextDigest
          || (Array.isArray(cell?.cell_page?.lines)
            ? cell.cell_page.lines.some(hasVisibleLineGlyphContent)
            : false),
      });
    });

    return {
      tableHost: {
        tableHostId,
        pageIndex: options.pageIndex,
        rowIndex,
        source: options.source,
        hostPath: options.hostPath,
        range: hostRange || undefined,
        rect: localizeRect(hostRectAbs, options.pageOrigin),
        cells: cells.sort((left, right) => left.cellIndex - right.cellIndex),
      },
      nestedTableHosts,
    };
  }

  function compareCapturedTableHosts(left, right) {
    if (left.pageIndex !== right.pageIndex) {
      return left.pageIndex - right.pageIndex;
    }
    if (left.rect.top !== right.rect.top) {
      return left.rect.top - right.rect.top;
    }
    if (left.rowIndex !== right.rowIndex) {
      return left.rowIndex - right.rowIndex;
    }
    return left.tableHostId.localeCompare(right.tableHostId, "en");
  }

  function compareBorderSegments(left, right) {
    if (left.axis !== right.axis) {
      return left.axis < right.axis ? -1 : 1;
    }
    if (left.cross !== right.cross) {
      return left.cross - right.cross;
    }
    if (left.start !== right.start) {
      return left.start - right.start;
    }
    return left.end - right.end;
  }

  function normalizeBorderSegment(axis, start, end, cross) {
    const normalizedStart = round2(Math.min(start, end));
    const normalizedEnd = round2(Math.max(start, end));
    const normalizedCross = round2(cross);
    if (!(normalizedEnd > normalizedStart)) {
      return null;
    }
    return {
      axis: axis,
      start: normalizedStart,
      end: normalizedEnd,
      cross: normalizedCross,
    };
  }

  function pushBorderSegment(segments, seen, axis, start, end, cross) {
    const segment = normalizeBorderSegment(axis, start, end, cross);
    if (!segment) {
      return;
    }
    const key = [segment.axis, segment.start, segment.end, segment.cross].join(":");
    if (seen.has(key)) {
      return;
    }
    seen.add(key);
    segments.push(segment);
  }

  function buildHostIntervalSet(host) {
    const rect = normalizeRect(host?.rect);
    if (!rect) {
      return { visible: [], gaps: [] };
    }
    const visible = (Array.isArray(host?.cells) ? host.cells : [])
      .map((cell) => normalizeRect(cell?.rect))
      .filter(Boolean)
      .sort(function(left, right) {
        if (left.left !== right.left) {
          return left.left - right.left;
        }
        return left.right - right.right;
      })
      .map(function(cellRect) {
        return { start: round2(cellRect.left), end: round2(cellRect.right) };
      });

    const gaps = [];
    let cursor = round2(rect.left);
    visible.forEach(function(interval) {
      if (interval.start - cursor > 0.01) {
        gaps.push({ start: cursor, end: interval.start });
      }
      cursor = Math.max(cursor, interval.end);
    });
    if (round2(rect.right) - cursor > 0.01) {
      gaps.push({ start: cursor, end: round2(rect.right) });
    }

    return { visible: visible, gaps: gaps };
  }

  function sameInterval(left, right) {
    return !!left
      && !!right
      && Math.abs(left.start - right.start) <= 0.75
      && Math.abs(left.end - right.end) <= 0.75;
  }

  function hasMatchingInterval(intervals, target) {
    return intervals.some(function(interval) {
      return sameInterval(interval, target);
    });
  }

  function nearlyEqual(a, b, tolerance) {
    return Math.abs(a - b) <= tolerance;
  }

  function addApproxUnique(values, value, tolerance) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      return;
    }
    if (values.some(function(candidate) {
      return nearlyEqual(candidate, value, tolerance);
    })) {
      return;
    }
    values.push(round2(value));
  }

  function findApproxAnchor(values, target, tolerance) {
    for (let index = 0; index < values.length; index += 1) {
      if (nearlyEqual(values[index], target, tolerance)) {
        return values[index];
      }
    }
    return null;
  }

  function buildTableBorderAnchorSet(tableHosts) {
    const horizontal = [];
    const vertical = [];

    (Array.isArray(tableHosts) ? tableHosts : []).forEach(function(host) {
      const hostRect = normalizeRect(host?.rect);
      if (!hostRect) {
        return;
      }
      addApproxUnique(horizontal, hostRect.top, 0.75);
      addApproxUnique(horizontal, hostRect.bottom, 0.75);
      addApproxUnique(vertical, hostRect.left, 0.75);
      addApproxUnique(vertical, hostRect.right, 0.75);

      if (!Array.isArray(host.cells)) {
        return;
      }
      host.cells.forEach(function(cell) {
        const cellRect = normalizeRect(cell?.rect);
        if (!cellRect) {
          return;
        }
        addApproxUnique(horizontal, cellRect.top, 0.75);
        addApproxUnique(horizontal, cellRect.bottom, 0.75);
        addApproxUnique(vertical, cellRect.left, 0.75);
        addApproxUnique(vertical, cellRect.right, 0.75);
      });
    });

    return { horizontal: horizontal, vertical: vertical };
  }

  function parseSimpleSvgPathSegment(pathData) {
    if (typeof pathData !== "string" || pathData.length === 0) {
      return null;
    }
    const match = pathData.match(/M\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+L\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/i);
    if (!match) {
      return null;
    }
    return {
      x1: Number(match[1]),
      y1: Number(match[2]),
      x2: Number(match[3]),
      y2: Number(match[4]),
    };
  }

  function transformSvgPoint(svg, matrix, x, y) {
    if (!svg || !matrix || typeof svg.createSVGPoint !== "function") {
      return null;
    }
    const point = svg.createSVGPoint();
    point.x = x;
    point.y = y;
    const transformed = point.matrixTransform(matrix);
    return {
      x: round2(transformed.x),
      y: round2(transformed.y),
    };
  }

  function buildDecorativeShapeTextDigest(text) {
    return buildTextDigest(normalizeVisibleText(text || "").replace(/\s+/g, ""));
  }

  function captureTopShapeClipRect(svg, group) {
    const clipRects = Array.from(group.querySelectorAll?.("clipPath > rect") ?? []);
    for (const clipRectNode of clipRects) {
      if (!(clipRectNode instanceof globalThis.SVGRectElement)) {
        continue;
      }
      const x = asNumber(clipRectNode.getAttribute("x")) || 0;
      const y = asNumber(clipRectNode.getAttribute("y")) || 0;
      const width = asNumber(clipRectNode.getAttribute("width")) || 0;
      const height = asNumber(clipRectNode.getAttribute("height")) || 0;
      const matrix = typeof clipRectNode.getCTM === "function" ? clipRectNode.getCTM() : null;
      if (!matrix || width <= 0 || height <= 0) {
        continue;
      }
      const topLeft = transformSvgPoint(svg, matrix, x, y);
      const bottomRight = transformSvgPoint(svg, matrix, x + width, y + height);
      if (!topLeft || !bottomRight) {
        continue;
      }
      const rect = rectFromLTRB(
        Math.min(topLeft.x, bottomRight.x),
        Math.min(topLeft.y, bottomRight.y),
        Math.max(topLeft.x, bottomRight.x),
        Math.max(topLeft.y, bottomRight.y),
      );
      if (rect) {
        return rect;
      }
    }
    return null;
  }

  function captureTopShapeObjectsFromSvgRoot(svg, pageIndex, usedIds) {
    const groups = Array.from(svg.querySelectorAll?.("g#top-shapes > g") ?? []);
    const objects = [];
    groups.forEach((group, ordinal) => {
      if (!(group instanceof globalThis.SVGGElement)) {
        return;
      }

      const text = Array.from(group.querySelectorAll("text"))
        .map((node) => node.textContent || "")
        .join("\n");
      const textDigest = buildDecorativeShapeTextDigest(text);
      if (!textDigest) {
        return;
      }

      const rect = captureTopShapeClipRect(svg, group) || (() => {
        const bbox = typeof group.getBBox === "function" ? group.getBBox() : null;
        const matrix = typeof group.getCTM === "function" ? group.getCTM() : null;
        if (!bbox || !matrix || bbox.width <= 0 || bbox.height <= 0) {
          return null;
        }
        const topLeft = transformSvgPoint(svg, matrix, bbox.x, bbox.y);
        const bottomRight = transformSvgPoint(svg, matrix, bbox.x + bbox.width, bbox.y + bbox.height);
        if (!topLeft || !bottomRight) {
          return null;
        }
        return rectFromLTRB(
          Math.min(topLeft.x, bottomRight.x),
          Math.min(topLeft.y, bottomRight.y),
          Math.max(topLeft.x, bottomRight.x),
          Math.max(topLeft.y, bottomRight.y),
        );
      })();
      if (!rect) {
        return;
      }

      const objectId = buildObjectId(
        usedIds,
        pageIndex,
        "floating-shape",
        buildObjectIdentityToken("floating-shape", null, null, `top-shape:${ordinal}`),
      );
      objects.push({
        objectId,
        pageIndex,
        kind: "floating-shape",
        rect,
        textDigest,
      });
    });

    return objects;
  }

  function captureTopShapeObjectsFromSvg(pageIndex, usedIds) {
    const svgs = globalThis.document?.querySelectorAll?.("svg.text-page");
    const svg = svgs?.[pageIndex];
    if (!(svg instanceof globalThis.SVGSVGElement)) {
      return [];
    }
    return captureTopShapeObjectsFromSvgRoot(svg, pageIndex, usedIds);
  }

  function resolveVisibleTextPageSvg() {
    const svgs = Array.from(globalThis.document?.querySelectorAll?.("svg.text-page") ?? []);
    if (svgs.length === 0) {
      return null;
    }

    let bestSvg = null;
    let bestVisibleHeight = -1;
    let bestTopDistance = Number.POSITIVE_INFINITY;
    const viewportHeight = typeof globalThis.innerHeight === "number" ? globalThis.innerHeight : 0;

    for (const candidate of svgs) {
      if (!(candidate instanceof globalThis.SVGSVGElement)) {
        continue;
      }
      const unit = candidate.closest?.(".canvas-unit");
      if (unit instanceof globalThis.HTMLElement && unit.classList.contains("doc-pending-canvas-unit")) {
        continue;
      }
      const rect = typeof candidate.getBoundingClientRect === "function"
        ? candidate.getBoundingClientRect()
        : undefined;
      if (!rect) {
        if (!bestSvg) {
          bestSvg = candidate;
        }
        continue;
      }
      const visibleHeight = viewportHeight > 0
        ? Math.max(0, Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0))
        : Math.max(0, rect.height);
      const topDistance = Math.abs(rect.top);
      if (
        visibleHeight > bestVisibleHeight + 0.01
        || (
          Math.abs(visibleHeight - bestVisibleHeight) <= 0.01
          && topDistance < bestTopDistance
        )
      ) {
        bestSvg = candidate;
        bestVisibleHeight = visibleHeight;
        bestTopDistance = topDistance;
      }
    }

    return bestSvg;
  }

  const MIN_RENDERED_TABLE_BORDER_SEGMENT_LENGTH = 4;

  function extractSvgBorderSegments(svg, tableHosts) {
    if (
      !(svg instanceof globalThis.SVGSVGElement) ||
      !Array.isArray(tableHosts) ||
      tableHosts.length === 0
    ) {
      return undefined;
    }

    const anchors = buildTableBorderAnchorSet(tableHosts);
    const elements = svg.querySelectorAll?.('path[stroke="#000000"], line[stroke="#000000"]');
    if (!elements || elements.length === 0) {
      return undefined;
    }

    const segments = [];
    const seen = new Set();

    elements.forEach(function(element) {
      let rawSegment = null;
      if (element instanceof globalThis.SVGPathElement) {
        rawSegment = parseSimpleSvgPathSegment(element.getAttribute("d"));
      } else if (element instanceof globalThis.SVGLineElement) {
        rawSegment = {
          x1: Number(element.getAttribute("x1")),
          y1: Number(element.getAttribute("y1")),
          x2: Number(element.getAttribute("x2")),
          y2: Number(element.getAttribute("y2")),
        };
      }
      if (!rawSegment) {
        return;
      }

      const matrix = typeof element.getCTM === "function" ? element.getCTM() : null;
      const start = transformSvgPoint(svg, matrix, rawSegment.x1, rawSegment.y1);
      const end = transformSvgPoint(svg, matrix, rawSegment.x2, rawSegment.y2);
      if (!start || !end) {
        return;
      }

      if (nearlyEqual(start.y, end.y, 0.6)) {
        const cross = findApproxAnchor(anchors.horizontal, round2((start.y + end.y) / 2), 0.9);
        if (cross == null) {
          return;
        }
        const segStart = round2(Math.min(start.x, end.x));
        const segEnd = round2(Math.max(start.x, end.x));
        if (segEnd - segStart < MIN_RENDERED_TABLE_BORDER_SEGMENT_LENGTH) {
          return;
        }
        pushBorderSegment(segments, seen, "horizontal", segStart, segEnd, cross);
        return;
      }

      if (nearlyEqual(start.x, end.x, 0.6)) {
        const cross = findApproxAnchor(anchors.vertical, round2((start.x + end.x) / 2), 0.9);
        if (cross == null) {
          return;
        }
        const segStart = round2(Math.min(start.y, end.y));
        const segEnd = round2(Math.max(start.y, end.y));
        if (segEnd - segStart < MIN_RENDERED_TABLE_BORDER_SEGMENT_LENGTH) {
          return;
        }
        pushBorderSegment(segments, seen, "vertical", segStart, segEnd, cross);
      }
    });

    return segments.length > 0 ? segments.sort(compareBorderSegments) : undefined;
  }

  function captureTableBorderSegmentsFromSvg(pageIndex, tableHosts) {
    const svgs = globalThis.document?.querySelectorAll?.("svg.text-page");
    const svg = svgs?.[pageIndex];
    return extractSvgBorderSegments(svg, tableHosts);
  }

  function extractSvgRuleSegments(svg) {
    if (!(svg instanceof globalThis.SVGSVGElement)) {
      return undefined;
    }
    const elements = svg.querySelectorAll?.('path[stroke="#000000"], line[stroke="#000000"]');
    if (!elements || elements.length === 0) {
      return undefined;
    }

    const segments = [];
    const seen = new Set();

    elements.forEach(function(element) {
      if (element.closest?.("#top-shapes, #page-corner")) {
        return;
      }

      let rawSegment = null;
      if (element instanceof globalThis.SVGPathElement) {
        rawSegment = parseSimpleSvgPathSegment(element.getAttribute("d"));
      } else if (element instanceof globalThis.SVGLineElement) {
        rawSegment = {
          x1: Number(element.getAttribute("x1")),
          y1: Number(element.getAttribute("y1")),
          x2: Number(element.getAttribute("x2")),
          y2: Number(element.getAttribute("y2")),
        };
      }
      if (!rawSegment) {
        return;
      }

      const matrix = typeof element.getCTM === "function" ? element.getCTM() : null;
      const start = transformSvgPoint(svg, matrix, rawSegment.x1, rawSegment.y1);
      const end = transformSvgPoint(svg, matrix, rawSegment.x2, rawSegment.y2);
      if (!start || !end || !nearlyEqual(start.y, end.y, 0.6)) {
        return;
      }

      const segStart = round2(Math.min(start.x, end.x));
      const segEnd = round2(Math.max(start.x, end.x));
      if (segEnd - segStart < MIN_RENDERED_TABLE_BORDER_SEGMENT_LENGTH) {
        return;
      }
      pushBorderSegment(segments, seen, "horizontal", segStart, segEnd, round2((start.y + end.y) / 2));
    });

    return segments.length > 0 ? segments.sort(compareBorderSegments) : undefined;
  }

  function areHostsInSameTableFlow(left, right) {
    if (!left || !right) {
      return false;
    }
    if ((left.source || "main") !== (right.source || "main")) {
      return false;
    }
    if ((left.hostPath || "root") !== (right.hostPath || "root")) {
      return false;
    }
    return Math.abs(left.rect.left - right.rect.left) <= 1
      && Math.abs(left.rect.right - right.rect.right) <= 1;
  }

  function findNextRelatedHost(hosts, currentIndex) {
    const current = hosts[currentIndex];
    if (!current) {
      return null;
    }
    for (let index = currentIndex + 1; index < hosts.length; index += 1) {
      const candidate = hosts[index];
      if (!candidate) {
        continue;
      }
      if (candidate.rowIndex <= current.rowIndex) {
        continue;
      }
      if (!areHostsInSameTableFlow(current, candidate)) {
        continue;
      }
      if (candidate.rowIndex !== current.rowIndex + 1) {
        continue;
      }
      return candidate;
    }
    return null;
  }

  function inferTableBorderSegmentsFromHosts(tableHosts) {
    if (!Array.isArray(tableHosts) || tableHosts.length === 0) {
      return undefined;
    }

    const sortedHosts = tableHosts.slice().sort(compareCapturedTableHosts);
    const segments = [];
    const seen = new Set();

    sortedHosts.forEach(function(host, index) {
      const hostRect = normalizeRect(host?.rect);
      if (!hostRect) {
        return;
      }
      const hostIntervals = buildHostIntervalSet(host);
      const nextHost = findNextRelatedHost(sortedHosts, index);
      const nextIntervals = nextHost ? buildHostIntervalSet(nextHost) : { visible: [], gaps: [] };

      hostIntervals.visible.forEach(function(interval) {
        pushBorderSegment(segments, seen, "horizontal", interval.start, interval.end, hostRect.top);
        if (!hasMatchingInterval(nextIntervals.gaps, interval)) {
          pushBorderSegment(segments, seen, "horizontal", interval.start, interval.end, hostRect.bottom);
        }
        pushBorderSegment(segments, seen, "vertical", hostRect.top, hostRect.bottom, interval.start);
        pushBorderSegment(segments, seen, "vertical", hostRect.top, hostRect.bottom, interval.end);
      });

      hostIntervals.gaps.forEach(function(interval) {
        pushBorderSegment(segments, seen, "vertical", hostRect.top, hostRect.bottom, interval.start);
        pushBorderSegment(segments, seen, "vertical", hostRect.top, hostRect.bottom, interval.end);
        if (!hasMatchingInterval(nextIntervals.gaps, interval)) {
          pushBorderSegment(segments, seen, "horizontal", interval.start, interval.end, hostRect.bottom);
        }
      });
    });

    return segments.length > 0 ? segments.sort(compareBorderSegments) : undefined;
  }

  function captureTableHostsFromContainer(lines, options) {
    if (!Array.isArray(lines) || !options.containerRect) {
      return [];
    }

    const captured = [];
    lines.forEach((line, rowOrdinal) => {
      const hostCapture = captureTableHost(line, options, rowOrdinal);
      if (hostCapture.tableHost) {
        captured.push(hostCapture.tableHost);
      }
      if (hostCapture.nestedTableHosts.length > 0) {
        captured.push.apply(captured, hostCapture.nestedTableHosts);
      }
    });

    return captured.sort(compareCapturedTableHosts);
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

  function getShapePrivate(shape) {
    return (
      shape?.shapeData?.private ||
      shape?._drawingLayout?.shapeData?.private ||
      shape?.drawingLayout?.shapeData?.private ||
      null
    );
  }

  function normalizeColorValue(value) {
    if (value == null) return undefined;
    if (typeof value === "string") return value;
    if (typeof value === "number") return value;
    if (typeof value === "object") {
      const hex = value.hex ?? value.rgb ?? value.color ?? value.value;
      if (hex != null) return hex;
      if (typeof value.toRGB === "function") {
        try {
          return value.toRGB();
        } catch (_error) {
          return undefined;
        }
      }
    }
    return undefined;
  }

  // Structure confirmed by probing gov-005:
  //   fill    = { type, color?, blip?, alpha? }
  //   outline = { fill: <fill-object>, width?, dash?, type? }
  // The outline's stroke color/image reference lives inside its nested `fill`
  // (mirroring OOXML's a:ln > a:solidFill/a:blipFill structure). A prior version
  // of this extractor looked for width/color directly on outline and missed the
  // stroke color entirely. This version extracts fill and outline via a shared
  // raw extractor that also recurses into outline.fill.
  function extractFillRaw(fill) {
    if (!fill || typeof fill !== "object") {
      return undefined;
    }
    const out = {};
    const type = asNumber(fill.type);
    if (type != null) out.type = type;
    const color = normalizeColorValue(fill.color);
    if (color != null) out.color = color;
    const fillAlpha = asNumber(fill.alpha ?? fill.transparency);
    if (fillAlpha != null) out.alpha = fillAlpha;
    if (fill.blip && typeof fill.blip === "object") {
      const blip = {};
      if (typeof fill.blip.ref === "string") blip.ref = fill.blip.ref;
      if (typeof fill.blip.sha1 === "string") blip.sha1 = fill.blip.sha1;
      if (Object.keys(blip).length > 0) out.blip = blip;
    }
    return Object.keys(out).length > 0 ? out : undefined;
  }

  function extractShapeFill(shape) {
    const priv = getShapePrivate(shape);
    const fill = priv?.fill || shape?.shapeProperty?.fill;
    return extractFillRaw(fill);
  }

  function extractShapeOutline(shape) {
    const priv = getShapePrivate(shape);
    const outline = priv?.outline || shape?.shapeProperty?.outline;
    if (!outline || typeof outline !== "object") {
      return undefined;
    }
    const out = {};
    // Top-level outline siblings — not observed on gov-005's type-0 outlines
    // but expected to appear on shapes with a real stroke.
    const width = asNumber(outline.width ?? outline.w);
    if (width != null) out.width = round2(width);
    const type = asNumber(outline.type);
    if (type != null) out.type = type;
    const dash = outline.dash ?? outline.prstDash;
    if (typeof dash === "string" || typeof dash === "number") out.dash = dash;
    // Stroke color / image reference lives inside outline.fill (nested fill).
    const nestedFill = extractFillRaw(outline.fill);
    if (nestedFill) out.fill = nestedFill;
    return Object.keys(out).length > 0 ? out : undefined;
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
      return { object: null, textboxLines: [], textboxTableHosts: [] };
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
      fill: extractShapeFill(shape),
      outline: extractShapeOutline(shape),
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
    const textboxTableHosts =
      kind === "textbox-shape" && Array.isArray(shape?.textbox_page?.lines)
        ? captureTableHostsFromContainer(shape.textbox_page.lines, {
            pageIndex,
            source: "textbox",
            hostPath: objectId,
            containerRect: getTextboxContainerRect(shape),
            pageOrigin,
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

    return { object, textboxLines, textboxTableHosts };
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
      fill: extractShapeFill(entry),
      outline: extractShapeOutline(entry),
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
    const tableHosts = [];

    const shapeArray = Array.isArray(page?.shapeArray) ? page.shapeArray : [];
    shapeArray.forEach((shape) => {
      const captured = captureShapeObject(shape, pageIndex, pageOrigin, usedIds, textStream);
      if (captured.object) {
        objects.push(captured.object);
        objectRefs.push({ objectId: captured.object.objectId });
      }
      textboxLines.push.apply(textboxLines, captured.textboxLines);
      tableHosts.push.apply(tableHosts, captured.textboxTableHosts);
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

    const svgTopShapeObjects = captureTopShapeObjectsFromSvg(pageIndex, usedIds);
    svgTopShapeObjects.forEach((object) => {
      objects.push(object);
      objectRefs.push({ objectId: object.objectId });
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
      tableHosts.push.apply(tableHosts, captureTableHostsFromContainer(page.header.lines, {
        pageIndex,
        source: "header",
        containerRect: headerRect,
        pageOrigin,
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
      tableHosts.push.apply(tableHosts, captureTableHostsFromContainer(pack?.lines || [], {
        pageIndex,
        source: "main",
        containerRect: packRect,
        pageOrigin,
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
      tableHosts.push.apply(tableHosts, captureTableHostsFromContainer(page.footer.lines, {
        pageIndex,
        source: "footer",
        containerRect: footerRect,
        pageOrigin,
        textStream,
      }));
    }

    lines.push.apply(lines, textboxLines);
    lines.sort(compareLines);
    tableHosts.sort(compareCapturedTableHosts);

    return {
      pageIndex,
      pageNum: Number.isInteger(page?.pageNum) ? page.pageNum : pageIndex + 1,
      outerRect: getPageOuterRect(page),
      mainRange: inferPageMainRange(page),
      lines,
      objects: dedupedRefs,
      tableHosts: tableHosts.length > 0 ? tableHosts : undefined,
      tableBorderSegments:
        captureTableBorderSegmentsFromSvg(pageIndex, tableHosts) ||
        inferTableBorderSegmentsFromHosts(tableHosts),
      ruleSegments: collectUnderlineRuleSegmentsFromCapturedLines(lines),
      _objects: dedupedObjects,
    };
  }

  function sleep(ms) {
    return new Promise((resolve) => {
      globalThis.setTimeout(resolve, Math.max(0, ms));
    });
  }

  function getScrollTop(element) {
    if (!element) {
      return 0;
    }
    return asNumber(element.scrollTop) || 0;
  }

  function setScrollTop(element, top) {
    if (!element) {
      return;
    }
    const nextTop = Math.max(0, top);
    if (typeof element.scrollTo === "function") {
      element.scrollTo({ top: nextTop, behavior: "auto" });
      return;
    }
    element.scrollTop = nextTop;
  }

  function isScrollableElement(element) {
    if (!(element instanceof globalThis.HTMLElement)) {
      return false;
    }
    if (element.clientHeight <= 0) {
      return false;
    }
    if (element.scrollHeight <= element.clientHeight + 4) {
      return false;
    }

    const style = globalThis.getComputedStyle?.(element);
    const overflowY = style?.overflowY || "";
    return /(auto|scroll|overlay)/i.test(overflowY);
  }

  function findScrollableElement() {
    const directCandidates = [
      globalThis.document?.querySelector?.(".docs-ui-page-view"),
      globalThis.document?.querySelector?.(".docs-ui-page-container"),
      globalThis.document?.querySelector?.(".kdocs-editor-content"),
      globalThis.document?.querySelector?.(".docs-editor-main"),
      globalThis.document?.scrollingElement,
    ].filter(Boolean);

    let best = null;
    let bestScore = -1;

    directCandidates.forEach((candidate) => {
      if (!isScrollableElement(candidate)) {
        return;
      }
      const score = candidate.scrollHeight - candidate.clientHeight;
      if (score > bestScore) {
        best = candidate;
        bestScore = score;
      }
    });

    if (best) {
      return best;
    }

    const allElements = globalThis.document?.querySelectorAll?.("*");
    if (!allElements) {
      return globalThis.document?.scrollingElement || null;
    }

    allElements.forEach((element) => {
      if (!isScrollableElement(element)) {
        return;
      }
      const score = element.scrollHeight - element.clientHeight;
      if (score > bestScore) {
        best = element;
        bestScore = score;
      }
    });

    return best || globalThis.document?.scrollingElement || null;
  }

  function countContainerLines(container) {
    return Array.isArray(container?.lines) ? container.lines.length : 0;
  }

  function captureLayoutStats(updater) {
    const view = updater?.view;
    const rawPages = Array.isArray(view?.layout_pages) ? view.layout_pages : [];
    let totalLineCount = 0;
    let mainLineCount = 0;
    let maxMainRangeEnd = 0;
    let maxPageNum = 0;

    rawPages.forEach((page, index) => {
      totalLineCount += countContainerLines(page?.header);
      totalLineCount += countContainerLines(page?.footer);

      const packs = Array.isArray(page?.mainpages) ? page.mainpages : [];
      packs.forEach((pack) => {
        const lineCount = countContainerLines(pack);
        totalLineCount += lineCount;
        mainLineCount += lineCount;
      });

      const pageNum = Number.isInteger(page?.pageNum) ? page.pageNum : index + 1;
      if (pageNum > maxPageNum) {
        maxPageNum = pageNum;
      }

      const mainRange = inferPageMainRange(page);
      if (mainRange) {
        maxMainRangeEnd = Math.max(maxMainRangeEnd, mainRange.pos + mainRange.len);
      }
    });

    return {
      pageCount: Number.isInteger(view?.pageCount) ? view.pageCount : rawPages.length,
      materializedPageCount: rawPages.length,
      totalLineCount,
      mainLineCount,
      maxMainRangeEnd,
      maxPageNum,
    };
  }

  function buildLayoutStatsSignature(stats) {
    return JSON.stringify([
      stats?.pageCount ?? 0,
      stats?.materializedPageCount ?? 0,
      stats?.totalLineCount ?? 0,
      stats?.mainLineCount ?? 0,
      stats?.maxMainRangeEnd ?? 0,
      stats?.maxPageNum ?? 0,
    ]);
  }

  async function waitForStableLayout(options = {}) {
    const updater = options.updater || findUpdater();
    if (!updater) {
      throw new Error("doc_viewupdater not found");
    }

    const timeoutMs = Number.isInteger(options.timeoutMs) ? options.timeoutMs : 15000;
    const pollMs = Number.isInteger(options.pollMs) ? options.pollMs : 250;
    const stableTicks = Number.isInteger(options.stableTicks) ? options.stableTicks : 4;
    const requireAllPages = options.requireAllPages === true;
    const start = Date.now();

    let lastSignature = null;
    let stableCount = 0;
    let lastStats = captureLayoutStats(updater);

    while (Date.now() - start <= timeoutMs) {
      const stats = captureLayoutStats(updater);
      const signature = buildLayoutStatsSignature(stats);
      const hasPages = stats.pageCount > 0 && stats.materializedPageCount > 0;
      const pagesReady = !requireAllPages || stats.materializedPageCount >= stats.pageCount;

      if (signature === lastSignature && hasPages && pagesReady) {
        stableCount += 1;
        if (stableCount >= stableTicks) {
          return stats;
        }
      } else {
        stableCount = 0;
        lastSignature = signature;
      }

      lastStats = stats;
      await sleep(pollMs);
    }

    return lastStats;
  }

  async function scrollThroughDocument(scrollElement, options = {}) {
    if (!scrollElement) {
      return false;
    }

    const viewportHeight = Math.max(0, asNumber(scrollElement.clientHeight) || 0);
    const maxTop = Math.max(0, (asNumber(scrollElement.scrollHeight) || 0) - viewportHeight);
    if (viewportHeight <= 0 || maxTop <= 0) {
      return false;
    }

    const dwellMs = Number.isInteger(options.dwellMs) ? options.dwellMs : 200;
    const stepPx = Math.max(
      Number.isInteger(options.stepPx) ? options.stepPx : 0,
      Math.round(viewportHeight * 0.85),
      240,
    );

    let top = 0;
    while (top < maxTop) {
      setScrollTop(scrollElement, top);
      await sleep(dwellMs);
      top += stepPx;
    }

    setScrollTop(scrollElement, maxTop);
    await sleep(dwellMs);
    return true;
  }

  async function materializeAllPages(options = {}) {
    const updater = options.updater || findUpdater();
    if (!updater) {
      throw new Error("doc_viewupdater not found");
    }

    const scrollElement = options.scrollElement || findScrollableElement();
    if (!scrollElement) {
      return captureLayoutStats(updater);
    }

    const restoreScroll = options.restoreScroll !== false;
    const maxPasses = Number.isInteger(options.maxPasses) ? options.maxPasses : 3;
    const originalTop = getScrollTop(scrollElement);
    let lastSignature = null;

    for (let pass = 0; pass < maxPasses; pass += 1) {
      const before = captureLayoutStats(updater);
      const beforeSignature = buildLayoutStatsSignature(before);
      const didScroll = await scrollThroughDocument(scrollElement, options);
      await waitForStableLayout({
        updater,
        timeoutMs: Number.isInteger(options.timeoutMs) ? options.timeoutMs : 12000,
        pollMs: Number.isInteger(options.pollMs) ? options.pollMs : 250,
        stableTicks: 3,
      });

      const after = captureLayoutStats(updater);
      const afterSignature = buildLayoutStatsSignature(after);

      if (after.materializedPageCount >= after.pageCount && after.pageCount > 0) {
        lastSignature = afterSignature;
        break;
      }

      if (!didScroll || afterSignature === beforeSignature || afterSignature === lastSignature) {
        lastSignature = afterSignature;
        break;
      }

      lastSignature = afterSignature;
    }

    if (restoreScroll) {
      setScrollTop(scrollElement, originalTop);
      await sleep(Number.isInteger(options.dwellMs) ? options.dwellMs : 200);
      await waitForStableLayout({
        updater,
        timeoutMs: 5000,
        pollMs: Number.isInteger(options.pollMs) ? options.pollMs : 250,
        stableTicks: 2,
      });
    }

    return captureLayoutStats(updater);
  }

  function buildSnapshotStabilitySignature(snapshot) {
    return JSON.stringify({
      pageCount: snapshot?.pageCount ?? 0,
      objectCount: Array.isArray(snapshot?.objects) ? snapshot.objects.length : 0,
      pages: Array.isArray(snapshot?.pages)
        ? snapshot.pages.map((page) => ({
            pageIndex: page.pageIndex,
            pageNum: page.pageNum,
            mainRange: page.mainRange || null,
            lineCount: Array.isArray(page.lines) ? page.lines.length : 0,
            objectCount: Array.isArray(page.objects) ? page.objects.length : 0,
            lastLine:
              Array.isArray(page.lines) && page.lines.length > 0
                ? {
                    range: page.lines[page.lines.length - 1].range,
                    layoutType: page.lines[page.lines.length - 1].layoutType,
                  }
                : null,
          }))
        : [],
    });
  }

  function attachCaptureMetadata(snapshot, metadata) {
    return {
      ...snapshot,
      metadata: {
        ...(snapshot.metadata || {}),
        ...metadata,
      },
    };
  }

  function collectCapturedPages(updater) {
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

    return { pages, objects };
  }

  function captureGeometrySnapshot(options = {}) {
    const updater = options.updater || findUpdater();
    if (!updater) {
      throw new Error("doc_viewupdater not found");
    }

    const view = updater.view;
    const { pages, objects } = collectCapturedPages(updater);

    return {
      sampleId: options.sampleId || sanitizeSampleId(getDocumentTitle()),
      sourcePath: options.sourcePath || undefined,
      producer: "wps",
      version: GEOMETRY_SNAPSHOT_SCHEMA_VERSION,
      standardVersion: GEOMETRY_STRICT_STANDARD_VERSION,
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

  async function captureGeometrySnapshotWhenSettled(options = {}) {
    const updater = options.updater || findUpdater();
    if (!updater) {
      throw new Error("doc_viewupdater not found");
    }

    const initialWaitMs = Number.isInteger(options.initialWaitMs) ? options.initialWaitMs : 3000;
    if (initialWaitMs > 0) {
      await sleep(initialWaitMs);
    }

    const settleOptions = {
      updater,
      timeoutMs: Number.isInteger(options.settleTimeoutMs) ? options.settleTimeoutMs : 15000,
      pollMs: Number.isInteger(options.pollMs) ? options.pollMs : 250,
      stableTicks: Number.isInteger(options.stableTicks) ? options.stableTicks : 4,
    };

    await waitForStableLayout(settleOptions);

    let layoutStats = captureLayoutStats(updater);
    if (options.materializeAllPages !== false) {
      layoutStats = await materializeAllPages({
        ...options,
        updater,
        timeoutMs: Number.isInteger(options.materializeTimeoutMs) ? options.materializeTimeoutMs : 12000,
      });
      await waitForStableLayout({
        ...settleOptions,
        stableTicks: 2,
      });
    }

    const captureAttempts = Number.isInteger(options.captureAttempts) ? options.captureAttempts : 3;
    const captureRetryDelayMs = Number.isInteger(options.captureRetryDelayMs) ? options.captureRetryDelayMs : 500;
    let snapshot = captureGeometrySnapshot(options);
    let previousSignature = null;

    for (let attempt = 1; attempt <= captureAttempts; attempt += 1) {
      const signature = buildSnapshotStabilitySignature(snapshot);
      if (previousSignature === signature) {
        return attachCaptureMetadata(snapshot, {
          captureStrategy: "wait-materialize-double-capture",
          captureStableAttempts: attempt,
          layoutStats,
        });
      }

      previousSignature = signature;
      if (attempt === captureAttempts) {
        break;
      }

      await sleep(captureRetryDelayMs);
      await waitForStableLayout({
        ...settleOptions,
        stableTicks: 2,
      });
      layoutStats = captureLayoutStats(updater);
      snapshot = captureGeometrySnapshot(options);
    }

    return attachCaptureMetadata(snapshot, {
      captureStrategy: "wait-materialize-double-capture",
      captureStableAttempts: captureAttempts,
      layoutStats,
      captureWarning:
        layoutStats.materializedPageCount < layoutStats.pageCount
          ? "layout_pages did not fully materialize before capture"
          : undefined,
    });
  }

  // ---------------------------------------------------------------------------
  // Field probe — one-shot introspection for extending capture into run styles,
  // per-char widths, shape fill, and table borders. Not used by capture().
  //
  // Usage in WPS Web DevTools console:
  //   copy(JSON.stringify(window.__DOC_VIEWUPDATER_GEOMETRY__.probe(), null, 2));
  //
  // Returns a structured sample — keys on glyphGroup, keys on chpx, a dry-run of
  // candidate getPropVal() calls, shape fill inspection, and table border dump.
  // ---------------------------------------------------------------------------

  function safeKeys(value) {
    if (!value || typeof value !== "object") {
      return [];
    }
    try {
      const own = Object.getOwnPropertyNames(value);
      let proto = Object.getPrototypeOf(value);
      const protoKeys = [];
      while (proto && proto !== Object.prototype) {
        Object.getOwnPropertyNames(proto).forEach((name) => {
          if (!protoKeys.includes(name) && name !== "constructor") {
            protoKeys.push(name);
          }
        });
        proto = Object.getPrototypeOf(proto);
      }
      return { own, proto: protoKeys };
    } catch (_error) {
      return { own: [], proto: [], error: String(_error) };
    }
  }

  function previewValue(value, depth = 0, maxDepth = 1) {
    if (value == null) return value;
    const t = typeof value;
    if (t === "string") return value.length > 60 ? value.slice(0, 60) + "…" : value;
    if (t === "number" || t === "boolean") return value;
    if (t === "function") return "[fn]";
    if (depth >= maxDepth) return Array.isArray(value) ? `[array len=${value.length}]` : "[object]";
    if (Array.isArray(value)) {
      return value.slice(0, 4).map((entry) => previewValue(entry, depth + 1, maxDepth));
    }
    const out = {};
    let count = 0;
    for (const key of Object.keys(value)) {
      if (count >= 12) break;
      out[key] = previewValue(value[key], depth + 1, maxDepth);
      count += 1;
    }
    return out;
  }

  function previewValueDeep(value) {
    return previewValue(value, 0, 3);
  }

  const CHPX_CANDIDATE_KEYS = [
    "font_color",
    "font_size_normal",
    "font_size",
    "bold",
    "italic",
    "script_pos",
    "underline_type",
    "underline_color",
    "strike",
    "double_strike",
    "emphasis_type",
    "highlight_color",
    "shading_back_color",
    "shading_fill_color",
    "font_name_ascii",
    "font_name_ea",
    "border_color",
    "lang",
  ];

  function probeChpx(chpx) {
    if (!chpx) return null;
    const result = {
      keys: safeKeys(chpx),
      hasGetPropVal: typeof chpx.getPropVal === "function",
      props: {},
    };
    if (result.hasGetPropVal) {
      CHPX_CANDIDATE_KEYS.forEach((key) => {
        try {
          const value = chpx.getPropVal(key);
          if (value !== undefined) {
            result.props[key] = previewValue(value);
          }
        } catch (error) {
          result.props[key] = `err:${String(error).slice(0, 40)}`;
        }
      });
    }
    return result;
  }

  function probeGlyphGroup(group) {
    if (!group) return null;
    return {
      keys: safeKeys(group),
      sample: previewValue({
        x: group.x,
        widthSum: group.widthSum,
        charDispOffsetX: group.charDispOffsetX,
        beginOffset: group.beginOffset,
        endOffset: group.endOffset,
        widths: group.widths,
        font: group.font,
        font_color: group.font_color,
        underline_type: group.underline_type,
        underline_color: group.underline_color,
        strike: group.strike,
        double_strike: group.double_strike,
        emphasis_type: group.emphasis_type,
        highlight_color: group.highlight_color,
        shading_back_color: group.shading_back_color,
        shading_fill_color: group.shading_fill_color,
      }),
      chpx: probeChpx(group.chpx),
    };
  }

  function probeShape(shape) {
    if (!shape) return null;
    const shapeData =
      shape?.shapeData ||
      shape?._drawingLayout?.shapeData ||
      shape?.drawingLayout?.shapeData ||
      null;
    const priv = shapeData?.private;
    const outline = priv?.outline;

    return {
      kind: inferShapeKind(shape),
      isPicture: shape?.isPicture,
      isTextBox: shape?.isTextBox,
      isInk: shape?.isInk,
      isRealPicture: shape?.isRealPicture,
      shapeType: shape?.shapeType,
      shape_tree_type: shape?.shape_tree_type,
      // --- fill paths ---
      privateFillDeep: previewValueDeep(priv?.fill),
      privateFillKeys: safeKeys(priv?.fill),
      shapePropertyFillDeep: previewValueDeep(shape?.shapeProperty?.fill),
      // --- outline paths ---
      privateOutlineDeep: previewValueDeep(outline),
      privateOutlineKeys: safeKeys(outline),
      // Outline is nested as { fill: {...}, width?, dash?, ... }. Dig into .fill.
      privateOutlineFillKeys: safeKeys(outline?.fill),
      privateOutlineFillDeep: previewValueDeep(outline?.fill),
      shapePropertyOutlineDeep: previewValueDeep(shape?.shapeProperty?.outline),
      // --- picture paths (for image shapes) ---
      privatePictureDeep: previewValueDeep(priv?.picture),
      shapePropertyPictureDeep: previewValueDeep(shape?.shapeProperty?.picture),
      // --- drawing layout (another plausible path for image data) ---
      drawingLayoutKeys: safeKeys(shape?._drawingLayout),
      drawingLayoutShapeDataKeys: safeKeys(shape?._drawingLayout?.shapeData),
      drawingLayoutImageDataUrl:
        typeof shape?._drawingLayout?.shapeData?.imageDataUrl === "string"
          ? shape._drawingLayout.shapeData.imageDataUrl.slice(0, 80) + "…"
          : shape?._drawingLayout?.shapeData?.imageDataUrl,
    };
  }

  function probeEmbedShape(entry) {
    if (!entry) return null;
    // Embed shapes come from page.embed_shape_map - different layout than
    // top-level shapes. Walk every plausible path.
    const shapeData =
      entry?.shapeData ||
      entry?._drawingLayout?.shapeData ||
      entry?.drawingLayout?.shapeData ||
      null;
    const priv = shapeData?.private;

    return {
      topKeys: safeKeys(entry),
      isEmbedShape: entry?.isEmbedShape,
      shapeTreeType: entry?.shape_tree_type,
      rectPreview: previewValue(entry?.visible_rect || entry?.rect),
      hasShapeData: !!shapeData,
      shapeDataKeys: safeKeys(shapeData),
      shapeDataPrivateKeys: safeKeys(priv),
      privateFillPreview: previewValue(priv?.fill),
      privateOutlinePreview: previewValue(priv?.outline),
      privatePicturePreview: previewValue(priv?.picture),
      blipPreview: previewValue(priv?.fill?.blip),
      drawingLayoutKeys: safeKeys(entry?._drawingLayout || entry?.drawingLayout),
      drawingLayoutShapeDataPreview: previewValue(
        (entry?._drawingLayout || entry?.drawingLayout)?.shapeData,
      ),
      shapePropertyKeys: safeKeys(entry?.shapeProperty),
      shapePropertyFill: previewValue(entry?.shapeProperty?.fill),
      shapePropertyPicture: previewValue(entry?.shapeProperty?.picture),
      shapePropertyOutline: previewValue(entry?.shapeProperty?.outline),
      // _drawingLayout.shapeData.imageDataUrl was mentioned by the Explore
      // agent — verify it.
      drawingLayoutImageDataUrl: previewValue(
        (entry?._drawingLayout || entry?.drawingLayout)?.shapeData?.imageDataUrl,
      ),
    };
  }

  function probeTableCell(line) {
    const cells = Array.isArray(line?.tablecells) ? line.tablecells : [];
    if (cells.length === 0) return null;
    const cell = cells[0];
    const row = cell?.row || cell?.cellRow || line?.row || null;
    return {
      cellKeys: safeKeys(cell),
      rowKeys: safeKeys(row),
      borderPreview: previewValue(row?.borders ?? cell?.borders),
      cellPageKeys: safeKeys(cell?.cell_page),
    };
  }

  function probeFields() {
    const updater = findUpdater();
    if (!updater) {
      return { error: "doc_viewupdater not found" };
    }
    const view = updater.view;
    const pages = Array.isArray(view?.layout_pages) ? view.layout_pages : [];
    const firstPage = pages[0];

    // Find first glyphGroup anywhere on the first page.
    let firstGroup = null;
    let firstLineWithGroups = null;
    let firstTableLine = null;
    const packs = Array.isArray(firstPage?.mainpages) ? firstPage.mainpages : [];
    for (const pack of packs) {
      const lines = Array.isArray(pack?.lines) ? pack.lines : [];
      for (const line of lines) {
        if (!firstTableLine && Array.isArray(line?.tablecells) && line.tablecells.length > 0) {
          firstTableLine = line;
        }
        const groups = Array.isArray(line?.glyphGroupInfos) ? line.glyphGroupInfos : [];
        if (groups.length > 0 && !firstGroup) {
          firstGroup = groups[0];
          firstLineWithGroups = line;
        }
        if (firstGroup && firstTableLine) break;
      }
      if (firstGroup && firstTableLine) break;
    }

    // Probe every shape on the first page (not just [0]) — gov-005 has a
    // textbox-shape AND a floating-shape with very different structures.
    const shapeArray = Array.isArray(firstPage?.shapeArray) ? firstPage.shapeArray : [];
    const shapes = shapeArray.map((shape, index) => ({
      index,
      probe: probeShape(shape),
    }));

    // Embed shapes come from a separate map, still worth checking.
    let firstEmbedShape = null;
    for (const page of pages) {
      const map = page?.embed_shape_map;
      if (map && typeof map === "object") {
        const values = Object.values(map);
        if (values.length > 0) {
          firstEmbedShape = values[0];
          break;
        }
      }
    }

    return {
      updaterKeys: safeKeys(updater).own?.slice(0, 40),
      pageCount: pages.length,
      firstPageKeys: safeKeys(firstPage),
      firstLineKeys: safeKeys(firstLineWithGroups),
      firstLineRect: normalizeRect(firstLineWithGroups?.rect),
      glyphGroup: probeGlyphGroup(firstGroup),
      shapes,
      embedShape: probeEmbedShape(firstEmbedShape),
      tableCell: probeTableCell(firstTableLine),
      notes: {
        cjkGroupExample: (() => {
          for (const pack of packs) {
            const lines = Array.isArray(pack?.lines) ? pack.lines : [];
            for (const line of lines) {
              const groups = Array.isArray(line?.glyphGroupInfos) ? line.glyphGroupInfos : [];
              for (const g of groups) {
                if (typeof g?.widths !== "undefined" && Array.isArray(g.widths) && g.widths.length >= 2) {
                  return probeGlyphGroup(g);
                }
              }
            }
          }
          return null;
        })(),
      },
    };
  }

  globalThis[GEOMETRY_KEY] = {
    capture(options) {
      return captureGeometrySnapshot(options);
    },
    captureWhenSettled(options) {
      return captureGeometrySnapshotWhenSettled(options);
    },
    exportJSON(options) {
      return JSON.stringify(captureGeometrySnapshot(options), null, 2);
    },
    exportJSONWhenSettled(options) {
      return captureGeometrySnapshotWhenSettled(options).then((snapshot) => JSON.stringify(snapshot, null, 2));
    },
    layoutStats() {
      const updater = findUpdater();
      if (!updater) {
        throw new Error("doc_viewupdater not found");
      }
      return captureLayoutStats(updater);
    },
    waitForStableLayout(options) {
      return waitForStableLayout(options);
    },
    probe() {
      return probeFields();
    },
    captureVisibleTopShapeObjects(pageIndex) {
      const svg = resolveVisibleTextPageSvg();
      if (!(svg instanceof globalThis.SVGSVGElement)) {
        return [];
      }
      return captureTopShapeObjectsFromSvgRoot(svg, pageIndex, new Set());
    },
    captureVisibleRenderedTextEntries(pageIndex) {
      const svg = resolveVisibleTextPageSvg();
      const index = buildRenderedSvgTextIndexFromSvg(svg);
      if (!index) {
        return [];
      }
      return index.entries.map((entry) => ({
        pageIndex,
        text: entry.text,
        textDigest: buildTextDigest(entry.text) || undefined,
        baseline: entry.baseline,
        charXs: entry.charXs,
        right: entry.right,
      }));
    },
    captureVisibleRenderedRuleSegments(pageIndex) {
      const svg = resolveVisibleTextPageSvg();
      const segments = extractSvgRuleSegments(svg);
      if (!Array.isArray(segments)) {
        return [];
      }
      return segments;
    },
  };
})(window);
