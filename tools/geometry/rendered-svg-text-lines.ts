import { DOMParser } from "@xmldom/xmldom";

import type {
  GeometryGlyphGroup,
  GeometryLine,
  GeometryPage,
  GeometrySnapshot,
} from "../../src/viewer/debug/export-geometry-snapshot";

const WPS_RENDERED_TABLE_BORDER_HALF_PX = 0.335;
const WPS_RENDERED_SHORT_PAREN_UNIT_CENTER_EXTRA_PX = 0.69;
const WPS_RENDERED_SHORT_PAREN_UNIT_RIGHT_EXTRA_PX = 1.37;
const WPS_RENDERED_INDENTED_FULLWIDTH_COLON_LABEL_EXTRA_PX = 0.2;

export type RenderedTextEntry = {
  pageIndex: number;
  text: string;
  textDigest?: string;
  baseline?: number;
  charXs: number[];
  right?: number;
  mergedNodeCount?: number;
};

export type SvgTextMatrixLike = {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
};

type RawRenderedTextNodeEntry = {
  text: string;
  charXs: number[];
  baseline: number | undefined;
};

export function transformRenderedEntryToSvgUserSpace(
  charXs: number[],
  baseline: number | undefined,
  matrix: SvgTextMatrixLike | null | undefined,
): { charXs: number[]; baseline: number | undefined } {
  if (!matrix || typeof baseline !== "number") {
    return {
      charXs: charXs.map((value) => round2(value)),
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

function identityMatrix(): SvgTextMatrixLike {
  return {
    a: 1,
    b: 0,
    c: 0,
    d: 1,
    e: 0,
    f: 0,
  };
}

function multiplyMatrices(left: SvgTextMatrixLike, right: SvgTextMatrixLike): SvgTextMatrixLike {
  return {
    a: left.a * right.a + left.c * right.b,
    b: left.b * right.a + left.d * right.b,
    c: left.a * right.c + left.c * right.d,
    d: left.b * right.c + left.d * right.d,
    e: left.a * right.e + left.c * right.f + left.e,
    f: left.b * right.e + left.d * right.f + left.f,
  };
}

function parseTransformNumbers(args: string): number[] {
  return args
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((token) => Number(token))
    .filter((token) => Number.isFinite(token));
}

function degreesToRadians(angle: number): number {
  return angle * Math.PI / 180;
}

function parseTransformAttribute(transform: string | null | undefined): SvgTextMatrixLike {
  if (typeof transform !== "string" || transform.trim().length === 0) {
    return identityMatrix();
  }
  const commandPattern = /([a-zA-Z]+)\(([^)]*)\)/g;
  let matrix = identityMatrix();
  let match: RegExpExecArray | null;
  while ((match = commandPattern.exec(transform))) {
    const command = match[1]?.toLowerCase();
    const values = parseTransformNumbers(match[2] ?? "");
    let nextMatrix = identityMatrix();
    if (command === "matrix" && values.length >= 6) {
      nextMatrix = {
        a: values[0]!,
        b: values[1]!,
        c: values[2]!,
        d: values[3]!,
        e: values[4]!,
        f: values[5]!,
      };
    } else if (command === "translate" && values.length >= 1) {
      nextMatrix = {
        a: 1,
        b: 0,
        c: 0,
        d: 1,
        e: values[0]!,
        f: values[1] ?? 0,
      };
    } else if (command === "scale" && values.length >= 1) {
      nextMatrix = {
        a: values[0]!,
        b: 0,
        c: 0,
        d: values[1] ?? values[0]!,
        e: 0,
        f: 0,
      };
    } else if (command === "rotate" && values.length >= 1) {
      const radians = degreesToRadians(values[0]!);
      const cos = Math.cos(radians);
      const sin = Math.sin(radians);
      const cx = values[1] ?? 0;
      const cy = values[2] ?? 0;
      nextMatrix = multiplyMatrices(
        multiplyMatrices(
          { a: 1, b: 0, c: 0, d: 1, e: cx, f: cy },
          { a: cos, b: sin, c: -sin, d: cos, e: 0, f: 0 },
        ),
        { a: 1, b: 0, c: 0, d: 1, e: -cx, f: -cy },
      );
    }
    matrix = multiplyMatrices(matrix, nextMatrix);
  }
  return matrix;
}

function isElementNode(node: Node | null | undefined): node is Element {
  return !!node && typeof node === "object" && node.nodeType === 1;
}

function getLowerTagName(element: Element): string {
  return element.tagName.toLowerCase();
}

function isSkippedOfflineTextAncestor(element: Element): boolean {
  for (let current: Node | null = element; isElementNode(current); current = current.parentNode) {
    const tagName = getLowerTagName(current);
    if (tagName === "defs" || tagName === "clippath") {
      return true;
    }
    const id = current.getAttribute("id");
    if (id === "top-shapes") {
      return true;
    }
  }
  return false;
}

export function estimateRenderedEntryRight(charXs: number[]): number | undefined {
  if (charXs.length === 0) {
    return undefined;
  }
  if (charXs.length === 1) {
    return undefined;
  }
  const last = charXs[charXs.length - 1]!;
  const prev = charXs[charXs.length - 2]!;
  const advance = Math.max(0, last - prev);
  return round2(last + advance);
}

function splitRawRenderedTextNodeEntries(
  text: string,
  rawCharXs: number[],
  rawBaselines: number[],
): RawRenderedTextNodeEntry[] {
  if (!text || rawCharXs.length < text.length) {
    return [];
  }

  const usableCharXs = rawCharXs.slice(0, text.length);
  if (usableCharXs.length === 0) {
    return [];
  }

  if (rawBaselines.length < text.length) {
    return [{
      text,
      charXs: usableCharXs,
      baseline: rawBaselines[0],
    }];
  }

  const usableBaselines = rawBaselines.slice(0, text.length);
  const entries: RawRenderedTextNodeEntry[] = [];
  let segmentStart = 0;
  let currentBaseline = usableBaselines[0];

  for (let index = 1; index < text.length; index += 1) {
    const baseline = usableBaselines[index];
    const previousX = usableCharXs[index - 1]!;
    const x = usableCharXs[index]!;
    const baselineChanged = Math.abs(baseline - currentBaseline) > 0.5;
    const hardXReset = x + 0.5 < previousX;
    if (!baselineChanged && !hardXReset) {
      continue;
    }

    entries.push({
      text: text.slice(segmentStart, index),
      charXs: usableCharXs.slice(segmentStart, index),
      baseline: currentBaseline,
    });
    segmentStart = index;
    currentBaseline = baseline;
  }

  entries.push({
    text: text.slice(segmentStart),
    charXs: usableCharXs.slice(segmentStart),
    baseline: currentBaseline,
  });

  return entries.filter((entry) => entry.text.length > 0 && entry.charXs.length === entry.text.length);
}

export function captureRenderedTextEntriesFromSvgMarkup(
  svgMarkup: string,
  pageIndex = 0,
): RenderedTextEntry[] {
  if (typeof svgMarkup !== "string" || svgMarkup.trim().length === 0) {
    return [];
  }
  const document = new DOMParser().parseFromString(svgMarkup, "image/svg+xml");
  const root = document.documentElement;
  if (!root || root.tagName.toLowerCase() !== "svg") {
    return [];
  }

  const entries: RenderedTextEntry[] = [];

  function visit(element: Element, inheritedMatrix: SvgTextMatrixLike): void {
    const currentMatrix = multiplyMatrices(
      inheritedMatrix,
      parseTransformAttribute(element.getAttribute("transform")),
    );
    if (!isSkippedOfflineTextAncestor(element) && getLowerTagName(element) === "text") {
      const visibleText = normalizeVisibleText(element.textContent ?? "");
      const rawCharXs = parseSvgCoordinateList(element.getAttribute("x"));
      const rawBaselines = parseSvgCoordinateList(element.getAttribute("y"));
      if (visibleText && rawCharXs.length >= visibleText.length) {
        const rawEntries = splitRawRenderedTextNodeEntries(visibleText, rawCharXs, rawBaselines);
        for (const rawEntry of rawEntries) {
          const transformedEntry = transformRenderedEntryToSvgUserSpace(
            rawEntry.charXs,
            rawEntry.baseline,
            currentMatrix,
          );
          entries.push({
            pageIndex,
            text: rawEntry.text,
            baseline: transformedEntry.baseline,
            charXs: transformedEntry.charXs,
            right: estimateRenderedEntryRight(transformedEntry.charXs),
          });
        }
      }
    }

    for (let child = element.firstChild; child; child = child.nextSibling) {
      if (isElementNode(child)) {
        visit(child, currentMatrix);
      }
    }
  }

  visit(root, identityMatrix());
  return entries;
}

function buildBrowserEvalPrelude(): string {
  return `(() => {
    const round2 = (value) => Math.round(value * 100) / 100;
    const normalizeVisibleText = (text) => {
      if (typeof text !== "string" || text.length === 0) return "";
      return text.replace(/[\\b\\r\\n\\u0001\\u00f7]/g, "");
    };
    const parseSvgCoordinateList = (value) => {
      if (typeof value !== "string" || value.trim().length === 0) return [];
      return value
        .trim()
        .split(/[\\s,]+/)
        .map((token) => Number(token))
        .filter((token) => Number.isFinite(token))
        .map((token) => round2(token));
    };
    const transformRenderedEntryToSvgUserSpace = ${transformRenderedEntryToSvgUserSpace.toString()};
    const estimateRenderedEntryRight = ${estimateRenderedEntryRight.toString()};
    const splitRawRenderedTextNodeEntries = ${splitRawRenderedTextNodeEntries.toString()};
    const buildEntry = (textNode, pageIndex) => {
      if (!(textNode instanceof SVGTextElement)) return [];
      if (textNode.closest?.("#top-shapes")) return [];
      const text = normalizeVisibleText(textNode.textContent || "");
      if (!text) return [];
      const rawCharXs = parseSvgCoordinateList(textNode.getAttribute("x"));
      if (rawCharXs.length < text.length) return [];
      const baselines = parseSvgCoordinateList(textNode.getAttribute("y"));
      const matrix = typeof textNode.getCTM === "function" ? textNode.getCTM() : null;
      const rawEntries = splitRawRenderedTextNodeEntries(text, rawCharXs, baselines);
      return rawEntries.map((rawEntry) => {
        const transformedEntry = transformRenderedEntryToSvgUserSpace(
          rawEntry.charXs,
          rawEntry.baseline,
          matrix ? {
            a: matrix.a,
            b: matrix.b,
            c: matrix.c,
            d: matrix.d,
            e: matrix.e,
            f: matrix.f,
          } : null,
        );
        return {
          pageIndex,
          text: rawEntry.text,
          baseline: transformedEntry.baseline,
          charXs: transformedEntry.charXs,
          right: estimateRenderedEntryRight(transformedEntry.charXs),
        };
      });
    };`;
}

export function buildRenderedTextEntriesEvalExpression(expectedPageCount: number): string {
  return `${buildBrowserEvalPrelude()}
    const pageSvgs = Array.from(document.querySelectorAll("svg.text-page")).slice(0, ${expectedPageCount});
    return pageSvgs.map((svg, pageIndex) =>
      Array.from(svg.querySelectorAll("text"))
        .flatMap((node) => buildEntry(node, pageIndex))
        .filter((entry) => entry && entry.charXs.length > 0)
    );
  })()`;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function parseSvgCoordinateList(value: string | null | undefined): number[] {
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

export function normalizeVisibleText(text: string | undefined): string {
  if (typeof text !== "string" || text.length === 0) {
    return "";
  }
  return text.replace(/[\b\r\n\u0001\u00f7]/g, "");
}

function getLineVisibleText(line: GeometryLine): string {
  if (!Array.isArray(line.glyphGroups)) {
    return "";
  }
  return normalizeVisibleText(line.glyphGroups.map((group) => group.text ?? "").join(""));
}

function getTrimmedLineVisibleText(line: GeometryLine): string {
  return getLineVisibleText(line).trimEnd();
}

function getVisibleGlyphGroups(line: GeometryLine): GeometryGlyphGroup[] {
  return (line.glyphGroups ?? []).filter((group) => normalizeVisibleText(group.text).length > 0);
}

function getLineAbsoluteStart(line: GeometryLine): number {
  const firstVisibleGroup = line.glyphGroups?.find((group) => normalizeVisibleText(group.text).length > 0);
  if (!firstVisibleGroup) {
    return line.rect.left;
  }
  return round2(line.rect.left + firstVisibleGroup.x);
}

function getCellRelativeGlyphBandRect(
  line: GeometryLine,
  cellLeft: number,
): { left: number; right: number } | undefined {
  if (line.layoutType !== "TableLine" || !Array.isArray(line.glyphGroups) || line.glyphGroups.length === 0) {
    return undefined;
  }
  const firstVisibleGroup = line.glyphGroups.find((group) => normalizeVisibleText(group.text).length > 0);
  if (!firstVisibleGroup) {
    return undefined;
  }
  const left = round2(cellLeft + firstVisibleGroup.x);
  if (Math.abs(left - line.rect.left) > 2) {
    return undefined;
  }
  const rightEdge = Math.max(...line.glyphGroups.map((group) => group.x + Math.max(0, group.widthSum)));
  return {
    left,
    right: round2(cellLeft + rightEdge),
  };
}

function unionLineRects(
  rects: Array<GeometryLine["rect"]>,
): GeometryLine["rect"] | undefined {
  if (rects.length === 0) {
    return undefined;
  }
  return {
    left: round2(Math.min(...rects.map((rect) => rect.left))),
    top: round2(Math.min(...rects.map((rect) => rect.top))),
    right: round2(Math.max(...rects.map((rect) => rect.right))),
    bottom: round2(Math.max(...rects.map((rect) => rect.bottom))),
  };
}

function normalizeTableLineRectsFromCellRelativeGlyphBands(page: GeometryPage): void {
  if (!Array.isArray(page.tableHosts) || page.tableHosts.length === 0 || !Array.isArray(page.lines)) {
    return;
  }

  const normalizedLineRects = new Map<GeometryLine, GeometryLine["rect"]>();
  for (const host of page.tableHosts) {
    const hostSource = host.source ?? "main";
    const hostPath = host.hostPath ?? "root";
    for (const cell of host.cells) {
      const cellLeft = cell.rect.left;
      const cellRight = cell.rect.right;
      const cellCenterTolerance = 0.5;
      const cellLineRects: GeometryLine["rect"][] = [];
      for (const line of page.lines) {
        if (
          line.layoutType !== "TableLine"
          || (line.source ?? "main") !== hostSource
          || (line.hostPath ?? "root") !== hostPath
          || !rangesOverlap(cell.range, line.range)
        ) {
          continue;
        }
        const lineCenterX = (line.rect.left + line.rect.right) / 2;
        const isLineCenterInCell = lineCenterX >= cellLeft - cellCenterTolerance
          && lineCenterX <= cellRight + cellCenterTolerance;
        const cellRelativeBand = getCellRelativeGlyphBandRect(line, cellLeft);
        if (!isLineCenterInCell && !cellRelativeBand) {
          continue;
        }

        const normalizedRect = cellRelativeBand
          ? {
              ...line.rect,
              left: cellRelativeBand.left,
              right: cellRelativeBand.right,
            }
          : line.rect;
        normalizedLineRects.set(line, normalizedRect);
        cellLineRects.push(normalizedRect);
      }
      const lineBoxRect = unionLineRects(cellLineRects);
      if (lineBoxRect) {
        cell.lineBoxRect = lineBoxRect;
      }
    }
  }

  for (const [line, rect] of normalizedLineRects) {
    line.rect = rect;
  }
}

function rangesOverlap(
  left: GeometryLine["range"] | { pos: number; len: number } | undefined,
  right: GeometryLine["range"] | { pos: number; len: number } | undefined,
): boolean {
  if (!left || !right) {
    return false;
  }
  const leftEnd = left.pos + left.len;
  const rightEnd = right.pos + right.len;
  return left.pos < rightEnd && right.pos < leftEnd;
}

function isFangsongGeometryFontFamily(fontFamily: string | undefined): boolean {
  return !!fontFamily && (
    fontFamily.includes("仿宋")
    || fontFamily.includes("FangSong")
    || fontFamily.includes("Fangsong")
  );
}

function isSongGeometryFontFamily(fontFamily: string | undefined): boolean {
  return !!fontFamily && (
    fontFamily.includes("宋体")
    || fontFamily.includes("SimSun")
    || fontFamily.includes("Song")
  );
}

function isSongTableLine(line: GeometryLine): boolean {
  return line.layoutType === "TableLine"
    && getVisibleGlyphGroups(line).some((group) => isSongGeometryFontFamily(group.fontFamily));
}

function isShortAsciiParenUnitTableLine(line: GeometryLine): boolean {
  if (line.layoutType !== "TableLine" || !/^\([^\s()（）]{1,4}\)$/.test(getLineVisibleText(line))) {
    return false;
  }
  const visibleGroups = getVisibleGlyphGroups(line);
  return visibleGroups.length === 3
    && visibleGroups[0]?.text === "("
    && visibleGroups[2]?.text === ")"
    && visibleGroups.every((group) => isFangsongGeometryFontFamily(group.fontFamily));
}

function normalizeShortAsciiParenUnitTableGlyphOrigins(page: GeometryPage): void {
  if (!Array.isArray(page.tableHosts) || page.tableHosts.length === 0 || !Array.isArray(page.lines)) {
    return;
  }

  for (const line of page.lines) {
    if (!isShortAsciiParenUnitTableLine(line) || !Array.isArray(line.glyphGroups)) {
      continue;
    }
    const lineSource = line.source ?? "main";
    const lineHostPath = line.hostPath ?? "root";
    const lineCenterX = (line.rect.left + line.rect.right) / 2;
    const matchingCells = page.tableHosts
      .filter((host) => (host.source ?? "main") === lineSource && (host.hostPath ?? "root") === lineHostPath)
      .flatMap((host) => host.cells)
      .filter((cell) => rangesOverlap(cell.range, line.range))
      .sort((left, right) => {
        const leftStart = left.clipRect?.left ?? left.rect.left;
        const leftEnd = left.clipRect?.right ?? left.rect.right;
        const rightStart = right.clipRect?.left ?? right.rect.left;
        const rightEnd = right.clipRect?.right ?? right.rect.right;
        const leftDistance = lineCenterX >= leftStart - 0.5 && lineCenterX <= leftEnd + 0.5
          ? 0
          : Math.min(Math.abs(lineCenterX - leftStart), Math.abs(lineCenterX - leftEnd));
        const rightDistance = lineCenterX >= rightStart - 0.5 && lineCenterX <= rightEnd + 0.5
          ? 0
          : Math.min(Math.abs(lineCenterX - rightStart), Math.abs(lineCenterX - rightEnd));
        return leftDistance - rightDistance;
      });
    const cell = matchingCells[0];
    if (!cell) {
      continue;
    }

    const visibleGroups = getVisibleGlyphGroups(line);
    const cellWidth = cell.rect.right - cell.rect.left;
    const rightEdge = Math.max(...visibleGroups.map((group) => group.x + Math.max(0, group.widthSum)));
    const rightGap = cellWidth - rightEdge;
    if (rightGap < -2 || rightGap > 24) {
      continue;
    }

    const extra = rightGap <= 5
      ? WPS_RENDERED_SHORT_PAREN_UNIT_RIGHT_EXTRA_PX
      : WPS_RENDERED_SHORT_PAREN_UNIT_CENTER_EXTRA_PX;
    line.glyphGroups = line.glyphGroups.map((group) => ({
      ...group,
      x: round2(group.x + extra),
    }));
  }
}

function isIndentedFangsongFullwidthColonTableLabel(line: GeometryLine): boolean {
  if (line.layoutType !== "TableLine" || !/^[\u4e00-\u9fff]{2,5}：$/.test(getLineVisibleText(line))) {
    return false;
  }
  const visibleGroups = getVisibleGlyphGroups(line);
  const firstGroup = visibleGroups[0];
  return visibleGroups.length === 2
    && firstGroup !== undefined
    && firstGroup.x >= 20
    && firstGroup.x <= 40
    && visibleGroups[1]?.text === "："
    && visibleGroups.every((group) => isFangsongGeometryFontFamily(group.fontFamily));
}

function normalizeIndentedFangsongFullwidthColonLabelGlyphOrigins(page: GeometryPage): void {
  if (!Array.isArray(page.lines)) {
    return;
  }
  for (const line of page.lines) {
    if (!isIndentedFangsongFullwidthColonTableLabel(line) || !Array.isArray(line.glyphGroups)) {
      continue;
    }
    line.glyphGroups = line.glyphGroups.map((group) => ({
      ...group,
      x: round2(group.x + WPS_RENDERED_INDENTED_FULLWIDTH_COLON_LABEL_EXTRA_PX),
    }));
  }
}

function shouldPreserveExportedSpacedDatePlaceholderLine(
  visibleText: string,
  firstVisibleGroup: GeometryGlyphGroup,
  entry: RenderedTextEntry,
  originLeft: number,
): boolean {
  const normalizedText = visibleText.replace(/\r/g, "");
  if (
    !/^年 +月 +日 ?$/.test(normalizedText)
    || firstVisibleGroup.text !== "年"
    || firstVisibleGroup.x < 120
    || entry.charXs.length === 0
  ) {
    return false;
  }
  const exportedAbsoluteStart = round2(originLeft + firstVisibleGroup.x);
  return entry.charXs[0]! > exportedAbsoluteStart + 64;
}

function resolveTableLineRenderedRemapMode(
  page: GeometryPage,
  line: GeometryLine,
  entry: RenderedTextEntry,
  visibleText: string,
): "preserve" | number | undefined {
  if (
    line.layoutType !== "TableLine"
    || !Array.isArray(page.tableHosts)
    || page.tableHosts.length === 0
    || entry.charXs.length === 0
  ) {
    return undefined;
  }

  const firstVisibleGroup = line.glyphGroups?.find((group) => normalizeVisibleText(group.text).length > 0);
  if (!firstVisibleGroup) {
    return undefined;
  }

  const lineSource = line.source ?? "main";
  const lineHostPath = line.hostPath ?? "root";
  const lineCenterX = (line.rect.left + line.rect.right) / 2;
  for (const host of page.tableHosts) {
    if ((host.source ?? "main") !== lineSource || (host.hostPath ?? "root") !== lineHostPath) {
      continue;
    }
    const matchingCells = host.cells
      .filter((cell) => rangesOverlap(cell.range, line.range))
      .sort((left, right) => {
        const leftOrigin = left.clipRect?.left ?? left.rect.left;
        const leftEnd = left.clipRect?.right ?? left.rect.right;
        const rightOrigin = right.clipRect?.left ?? right.rect.left;
        const rightEnd = right.clipRect?.right ?? right.rect.right;
        const leftDistance = lineCenterX >= leftOrigin - 0.5 && lineCenterX <= leftEnd + 0.5
          ? 0
          : Math.min(Math.abs(lineCenterX - leftOrigin), Math.abs(lineCenterX - leftEnd));
        const rightDistance = lineCenterX >= rightOrigin - 0.5 && lineCenterX <= rightEnd + 0.5
          ? 0
          : Math.min(Math.abs(lineCenterX - rightOrigin), Math.abs(lineCenterX - rightEnd));
        if (leftDistance !== rightDistance) {
          return leftDistance - rightDistance;
        }
        return left.cellIndex - right.cellIndex;
      });
    for (const cell of matchingCells) {
      const originLeft = cell.clipRect?.left ?? cell.rect.left;
      const cellWidth = (cell.clipRect?.right ?? cell.rect.right) - originLeft;
      if (shouldPreserveExportedSpacedDatePlaceholderLine(visibleText, firstVisibleGroup, entry, originLeft)) {
        return "preserve";
      }
      if (visibleText === "是/否（   ）" && cellWidth <= 90) {
        return originLeft;
      }
      const renderedCellRelativeStart = round2(entry.charXs[0]! - originLeft);
      if (
        lineSource === "main"
        && firstVisibleGroup.x <= 0.25
        && renderedCellRelativeStart >= 0.6
        && renderedCellRelativeStart <= 1.5
      ) {
        return round2(originLeft + WPS_RENDERED_TABLE_BORDER_HALF_PX);
      }
      const renderedLineRelativeStart = round2(entry.charXs[0]! - line.rect.left);
      const cellDelta = Math.abs(renderedCellRelativeStart - firstVisibleGroup.x);
      const lineDelta = Math.abs(renderedLineRelativeStart - firstVisibleGroup.x);
      if (cellDelta + 0.25 < lineDelta) {
        if (cellDelta <= 1.5) {
          return "preserve";
        }
        return originLeft;
      }
      return undefined;
    }
  }

  return undefined;
}

function isNarrowTerminalVisibleGroup(group: GeometryGlyphGroup): boolean {
  if ((group.charCount ?? 0) !== 1 || group.widthSum <= 0 || group.widthSum > 15) {
    return false;
  }
  return [" ", "）", ")", "。", "，", "、"].includes(group.text ?? "");
}

function shouldPreserveExportedWinterHeadingFragment(
  line: GeometryLine,
  visibleText: string,
  entry: RenderedTextEntry,
): boolean {
  const visibleGroups = (line.glyphGroups ?? []).filter((group) => normalizeVisibleText(group.text).length > 0);
  if (
    visibleGroups.length !== 2
    || !/^[\u4e00-\u9fff]{4,8}$/.test(visibleText)
    || visibleGroups.some((group) => !group.fontFamily?.includes("冬青"))
  ) {
    return false;
  }

  const [firstGroup, secondGroup] = visibleGroups;
  if (
    firstGroup === undefined
    || secondGroup === undefined
    || firstGroup.widthSum <= 0
    || Math.abs(secondGroup.x - (firstGroup.x + firstGroup.widthSum)) > 0.5
    || firstGroup.x + 0.5 < firstGroup.widthSum * 2
  ) {
    return false;
  }

  const expectedRenderedStart = round2(line.rect.left + firstGroup.widthSum);
  return Math.abs(entry.charXs[0]! - expectedRenderedStart) <= 0.5;
}

function shouldPreserveExportedCenteredCoverHeadingLine(
  line: GeometryLine,
  visibleText: string,
  entry: RenderedTextEntry,
): boolean {
  const visibleGroups = (line.glyphGroups ?? []).filter((group) => normalizeVisibleText(group.text).length > 0);
  if (
    line.layoutType !== "TextLine"
    || visibleGroups.length !== 4
    || !/^[\u4e00-\u9fff]{6,20}（[\u4e00-\u9fff]{2}）$/.test(visibleText)
    || visibleGroups.some((group) => !group.fontFamily?.includes("小标宋"))
  ) {
    return false;
  }

  const [leadGroup, openParenGroup, centerGroup, closeParenGroup] = visibleGroups;
  if (
    leadGroup === undefined
    || openParenGroup?.text !== "（"
    || centerGroup === undefined
    || closeParenGroup?.text !== "）"
    || (centerGroup.charCount ?? 0) !== 2
    || Math.abs(leadGroup.x) > 0.5
    || Math.abs(openParenGroup.x - (leadGroup.x + leadGroup.widthSum)) > 0.5
  ) {
    return false;
  }

  const exportedStart = round2(line.rect.left + leadGroup.x);
  if (Math.abs(entry.charXs[0]! - exportedStart) > 0.5) {
    return false;
  }
  const expectedOpenParenStart = round2(line.rect.left + openParenGroup.x);
  const renderedOpenParenStart = entry.charXs[leadGroup.charCount ?? 0];
  return typeof renderedOpenParenStart === "number" && renderedOpenParenStart + 0.5 < expectedOpenParenStart;
}

function shouldPreserveExportedBoldSmallSongCoverTitleLine(
  line: GeometryLine,
  visibleText: string,
  entry: RenderedTextEntry,
): boolean {
  const visibleGroups = getVisibleGlyphGroups(line);
  const firstGroup = visibleGroups[0];
  if (
    line.layoutType !== "TextLine"
    || visibleGroups.length !== 1
    || !firstGroup
    || !/^[\u4e00-\u9fff]{8,20}$/.test(visibleText)
    || !firstGroup.fontFamily?.includes("小标宋")
    || entry.charXs.length !== visibleText.length
  ) {
    return false;
  }

  const exportedStart = round2(line.rect.left + firstGroup.x);
  const renderedStart = entry.charXs[0]!;
  const renderedWidth = typeof entry.right === "number"
    ? Math.max(0, entry.right - renderedStart)
    : Math.max(0, entry.charXs.at(-1)! - renderedStart);
  return Math.abs(renderedStart - exportedStart) <= 1
    && firstGroup.widthSum > renderedWidth + 0.5;
}

function shouldPreserveExportedEnumeratedKaitiInlineParenLead(
  line: GeometryLine,
  visibleText: string,
  entry: RenderedTextEntry,
): boolean {
  const visibleGroups = (line.glyphGroups ?? []).filter((group) => normalizeVisibleText(group.text).length > 0);
  if (
    line.layoutType !== "TextLine"
    || visibleGroups.length < 6
    || !/^\d+\.[\u4e00-\u9fff]{2}（[\u4e00-\u9fff]{2}）/.test(visibleText)
    || visibleGroups.some((group) => !group.fontFamily?.includes("楷体"))
  ) {
    return false;
  }

  const [digitGroup, dotGroup, leadGroup, openParenGroup, centerGroup, closeParenGroup] = visibleGroups;
  if (
    !digitGroup
    || !dotGroup
    || !leadGroup
    || !openParenGroup
    || !centerGroup
    || !closeParenGroup
    || dotGroup.text !== "."
    || openParenGroup.text !== "（"
    || closeParenGroup.text !== "）"
    || (leadGroup.charCount ?? 0) !== 2
    || (centerGroup.charCount ?? 0) !== 2
  ) {
    return false;
  }

  const exportedStart = round2(line.rect.left + digitGroup.x);
  if (Math.abs(entry.charXs[0]! - exportedStart) > 0.5) {
    return false;
  }
  const openParenCharIndex = (digitGroup.charCount ?? 0) + (dotGroup.charCount ?? 0) + (leadGroup.charCount ?? 0);
  const renderedOpenParenStart = entry.charXs[openParenCharIndex];
  const expectedOpenParenStart = round2(line.rect.left + openParenGroup.x);
  return typeof renderedOpenParenStart === "number" && renderedOpenParenStart > expectedOpenParenStart + 0.5;
}

function shouldPreserveExportedFangsongLeadBandLine(
  line: GeometryLine,
  visibleText: string,
  entry: RenderedTextEntry,
): boolean {
  const visibleGroups = (line.glyphGroups ?? []).filter((group) => normalizeVisibleText(group.text).length > 0);
  const firstVisibleGroup = visibleGroups[0];
  const knownFontFamilies = visibleGroups.map((group) => group.fontFamily).filter(Boolean);
  const fontFamilies = new Set(knownFontFamilies);
  const punctuationGroupCount = visibleGroups.filter((group) => /^[\p{P}"'“”‘’《》]+$/u.test(group.text ?? "")).length;
  if (
    line.layoutType !== "TextLine"
    || !firstVisibleGroup
    || !visibleText
    || knownFontFamilies.length === 0
    || fontFamilies.size !== 1
    || firstVisibleGroup.x < 20
    || punctuationGroupCount < 2
  ) {
    return false;
  }

  const exportedStart = round2(line.rect.left + firstVisibleGroup.x);
  return Math.abs(entry.charXs[0]! - line.rect.left) <= 0.5
    && Math.abs(entry.charXs[0]! - exportedStart) >= 0.5;
}

function shouldRemapSimpleFangsongLeadBandLine(
  line: GeometryLine,
  visibleText: string,
  entry: RenderedTextEntry,
): boolean {
  const visibleGroups = (line.glyphGroups ?? []).filter((group) => normalizeVisibleText(group.text).length > 0);
  const firstVisibleGroup = visibleGroups[0];
  const knownFontFamilies = visibleGroups.map((group) => group.fontFamily).filter(Boolean);
  const fontFamilies = new Set(knownFontFamilies);
  const punctuationGroupCount = visibleGroups.filter((group) => /^[\p{P}"'“”‘’《》]+$/u.test(group.text ?? "")).length;
  if (
    line.layoutType !== "TextLine"
    || !firstVisibleGroup
    || !visibleText
    || knownFontFamilies.length === 0
    || (knownFontFamilies.length > 0 && fontFamilies.size !== 1)
    || visibleGroups.length !== 3
    || firstVisibleGroup.x < 20
    || punctuationGroupCount !== 1
  ) {
    return false;
  }

  const exportedStart = round2(line.rect.left + firstVisibleGroup.x);
  return Math.abs(entry.charXs[0]! - line.rect.left) <= 0.5
    && Math.abs(entry.charXs[0]! - exportedStart) >= 0.5;
}

function canMergeRenderedTextEntries(
  previous: RenderedTextEntry,
  next: RenderedTextEntry,
): boolean {
  if (
    previous.pageIndex !== next.pageIndex
    || previous.charXs.length === 0
    || next.charXs.length === 0
    || typeof previous.baseline !== "number"
    || typeof next.baseline !== "number"
    || Math.abs(previous.baseline - next.baseline) > 0.5
  ) {
    return false;
  }
  const previousLastX = previous.charXs.at(-1)!;
  const nextFirstX = next.charXs[0]!;
  return nextFirstX > previousLastX && nextFirstX - previousLastX <= 40;
}

function mergeRenderedTextEntryPair(
  previous: RenderedTextEntry,
  next: RenderedTextEntry,
): RenderedTextEntry {
  return {
    pageIndex: previous.pageIndex,
    text: `${previous.text}${next.text}`,
    baseline: previous.baseline ?? next.baseline,
    charXs: [...previous.charXs, ...next.charXs],
    right: next.right ?? previous.right,
    mergedNodeCount: (previous.mergedNodeCount ?? 1) + (next.mergedNodeCount ?? 1),
  };
}

function isRenderedBaselineInsideLineBand(entry: RenderedTextEntry, line: GeometryLine): boolean {
  if (
    typeof entry.baseline !== "number"
    || !line.rect
    || typeof line.rect.top !== "number"
    || typeof line.rect.bottom !== "number"
  ) {
    return false;
  }
  return entry.baseline >= line.rect.top - 1
    && entry.baseline <= line.rect.bottom + 1;
}

function getRenderedBaselineMatchScore(entry: RenderedTextEntry, line: GeometryLine): number | null {
  if (typeof entry.baseline !== "number" || typeof line.baseline !== "number") {
    return 0;
  }
  const baselineDelta = Math.abs(entry.baseline - line.baseline);
  if (baselineDelta <= 4) {
    return baselineDelta;
  }
  if (line.layoutType === "TableLine" && isRenderedBaselineInsideLineBand(entry, line)) {
    // WPS table SVG can draw text at the visual top of an otherwise bottom-
    // aligned DOM line box. Treat this as a valid visual match, but keep the
    // score worse than a close baseline match so duplicates still prefer the
    // nearest line.
    return 4 + Math.min(8, baselineDelta / 8);
  }
  return null;
}

function expandRenderedTextEntriesForLineMatching(entries: RenderedTextEntry[]): RenderedTextEntry[] {
  if (entries.length < 2) {
    return entries;
  }
  const expanded = [...entries];
  const maxMergedEntryCount = 4;
  for (let startIndex = 0; startIndex < entries.length - 1; startIndex += 1) {
    let merged = entries[startIndex]!;
    for (
      let nextIndex = startIndex + 1;
      nextIndex < entries.length && nextIndex < startIndex + maxMergedEntryCount;
      nextIndex += 1
    ) {
      const next = entries[nextIndex]!;
      if (!canMergeRenderedTextEntries(merged, next)) {
        break;
      }
      merged = mergeRenderedTextEntryPair(merged, next);
      expanded.push(merged);
    }
  }
  return expanded;
}

function remapGlyphGroupsPreservingLeadBandX(
  glyphGroups: GeometryGlyphGroup[] | undefined,
  visibleText: string,
  entry: RenderedTextEntry,
): GeometryGlyphGroup[] | undefined {
  if (!Array.isArray(glyphGroups) || glyphGroups.length === 0) {
    return glyphGroups;
  }
  if (!visibleText || visibleText !== entry.text || entry.charXs.length < visibleText.length) {
    return glyphGroups;
  }

  const firstVisibleGroup = glyphGroups.find((group) => normalizeVisibleText(group.text).length > 0);
  if (!firstVisibleGroup) {
    return glyphGroups;
  }

  let cursor = 0;
  let lastRight = 0;
  const remapped = glyphGroups.map((group) => {
    const visibleGroupText = normalizeVisibleText(group.text);
    const visibleCharCount = visibleGroupText.length;
    if (visibleCharCount === 0) {
      return {
        ...group,
        x: round2(lastRight),
        widthSum: 0,
      };
    }

    if (cursor + visibleCharCount > entry.charXs.length) {
      return group;
    }

    const startAbs = entry.charXs[cursor]!;
    let endAbs: number;
    if (cursor + visibleCharCount < entry.charXs.length) {
      endAbs = entry.charXs[cursor + visibleCharCount]!;
    } else if (typeof entry.right === "number" && entry.right > startAbs) {
      endAbs = entry.right;
    } else {
      endAbs = startAbs + group.widthSum;
    }

    const widthSum = round2(Math.max(0, endAbs - startAbs));
    const x = cursor === 0 ? round2(firstVisibleGroup.x) : round2(lastRight);
    cursor += visibleCharCount;
    lastRight = x + widthSum;
    return {
      ...group,
      x,
      widthSum,
    };
  });

  return cursor === entry.charXs.length ? remapped : glyphGroups;
}

export function remapGlyphGroupsToRenderedEntry(
  glyphGroups: GeometryGlyphGroup[] | undefined,
  lineLeft: number,
  visibleText: string,
  entry: RenderedTextEntry,
): GeometryGlyphGroup[] | undefined {
  if (!Array.isArray(glyphGroups) || glyphGroups.length === 0) {
    return glyphGroups;
  }
  if (!visibleText || visibleText !== entry.text || entry.charXs.length < visibleText.length) {
    return glyphGroups;
  }

  let cursor = 0;
  let lastRight = 0;
  const remapped = glyphGroups.map((group) => {
    const visibleGroupText = normalizeVisibleText(group.text);
    const visibleCharCount = visibleGroupText.length;
    if (visibleCharCount === 0) {
      return {
        ...group,
        x: round2(lastRight),
        widthSum: 0,
      };
    }

    if (cursor + visibleCharCount > entry.charXs.length) {
      return group;
    }

    const startAbs = entry.charXs[cursor]!;
    let endAbs: number;
    if (cursor + visibleCharCount < entry.charXs.length) {
      endAbs = entry.charXs[cursor + visibleCharCount]!;
    } else if (typeof entry.right === "number" && entry.right > startAbs) {
      endAbs = entry.right;
    } else {
      endAbs = startAbs + group.widthSum;
    }

    const x = round2(startAbs - lineLeft);
    const rawWidthSum = round2(Math.max(0, endAbs - startAbs));
    const isLastVisibleGroup = cursor + visibleCharCount === entry.charXs.length;
    const widthSum = isLastVisibleGroup
      && group.widthSum > 0
      && (
        rawWidthSum + 0.01 < group.widthSum * 0.75
        || (isNarrowTerminalVisibleGroup(group) && rawWidthSum > group.widthSum * 1.6)
      )
      ? round2(group.widthSum)
      : rawWidthSum;
    cursor += visibleCharCount;
    lastRight = x + widthSum;
    return {
      ...group,
      x,
      widthSum,
    };
  });

  return cursor === entry.charXs.length ? remapped : glyphGroups;
}

export function mergeVisibleRenderedTextEntriesIntoPage(
  page: GeometryPage,
  entries: RenderedTextEntry[],
): void {
  if (!Array.isArray(page.lines) || page.lines.length === 0 || entries.length === 0) {
    return;
  }

  const candidateBuckets = new Map<string, Array<{ line: GeometryLine; index: number }>>();
  const trimmedCandidateBuckets = new Map<string, Array<{ line: GeometryLine; index: number }>>();
  page.lines.forEach((line, index) => {
    const visibleText = getLineVisibleText(line);
    if (!visibleText) {
      return;
    }
    const bucket = candidateBuckets.get(visibleText) ?? [];
    bucket.push({ line, index });
    candidateBuckets.set(visibleText, bucket);

    const trimmedVisibleText = getTrimmedLineVisibleText(line);
    if (trimmedVisibleText && trimmedVisibleText !== visibleText) {
      const trimmedBucket = trimmedCandidateBuckets.get(trimmedVisibleText) ?? [];
      trimmedBucket.push({ line, index });
      trimmedCandidateBuckets.set(trimmedVisibleText, trimmedBucket);
    }
  });

  const usedLineIndexes = new Set<number>();
  for (const entry of expandRenderedTextEntriesForLineMatching(entries)) {
    const candidates = candidateBuckets.get(entry.text)
      ?? trimmedCandidateBuckets.get(entry.text.trimEnd());
    if (!candidates || entry.charXs.length === 0) {
      continue;
    }

    let best: { line: GeometryLine; index: number } | undefined;
    let bestScore = Number.POSITIVE_INFINITY;
    for (const candidate of candidates) {
      if (usedLineIndexes.has(candidate.index)) {
        continue;
      }
      if ((entry.mergedNodeCount ?? 1) > 1 && candidate.line.layoutType !== "TableLine") {
        continue;
      }
      const baselineDelta =
        typeof entry.baseline === "number" && typeof candidate.line.baseline === "number"
          ? Math.abs(entry.baseline - candidate.line.baseline)
          : 0;
      const baselineScore = getRenderedBaselineMatchScore(entry, candidate.line);
      if (baselineScore === null) {
        continue;
      }
      const leftDelta = Math.abs(entry.charXs[0]! - getLineAbsoluteStart(candidate.line));
      if (leftDelta > 96) {
        continue;
      }
      const score = baselineScore * 10 + leftDelta + Math.min(1, baselineDelta / 100);
      if (score < bestScore) {
        best = candidate;
        bestScore = score;
      }
    }

    if (!best) {
      continue;
    }

    const visibleText = getLineVisibleText(best.line);
    const preserveExportedSongTableGeometry = isSongTableLine(best.line);
    if (
      !preserveExportedSongTableGeometry
      && (
        typeof entry.baseline === "number"
        && (
          typeof best.line.baseline !== "number"
          || Math.abs(entry.baseline - best.line.baseline) <= 4
          || isRenderedBaselineInsideLineBand(entry, best.line)
        )
      )
    ) {
      best.line.baseline = round2(entry.baseline);
    }

    if (preserveExportedSongTableGeometry) {
      usedLineIndexes.add(best.index);
      continue;
    }

    const tableLineRemapMode = resolveTableLineRenderedRemapMode(page, best.line, entry, visibleText);
    if (tableLineRemapMode === "preserve") {
      usedLineIndexes.add(best.index);
      continue;
    }
    const remapOriginLeft = typeof tableLineRemapMode === "number" ? tableLineRemapMode : undefined;
    if (shouldPreserveExportedWinterHeadingFragment(best.line, visibleText, entry)) {
      usedLineIndexes.add(best.index);
      continue;
    }
    if (shouldPreserveExportedCenteredCoverHeadingLine(best.line, visibleText, entry)) {
      usedLineIndexes.add(best.index);
      continue;
    }
    if (shouldPreserveExportedBoldSmallSongCoverTitleLine(best.line, visibleText, entry)) {
      usedLineIndexes.add(best.index);
      continue;
    }
    if (shouldPreserveExportedEnumeratedKaitiInlineParenLead(best.line, visibleText, entry)) {
      usedLineIndexes.add(best.index);
      continue;
    }
    if (shouldPreserveExportedFangsongLeadBandLine(best.line, visibleText, entry)) {
      usedLineIndexes.add(best.index);
      continue;
    }
    if (shouldRemapSimpleFangsongLeadBandLine(best.line, visibleText, entry)) {
      best.line.glyphGroups = remapGlyphGroupsPreservingLeadBandX(
        best.line.glyphGroups,
        visibleText,
        entry,
      );
      usedLineIndexes.add(best.index);
      continue;
    }
    best.line.glyphGroups = remapGlyphGroupsToRenderedEntry(
      best.line.glyphGroups,
      remapOriginLeft ?? best.line.rect.left,
      visibleText,
      entry,
    );
    usedLineIndexes.add(best.index);
  }

  normalizeShortAsciiParenUnitTableGlyphOrigins(page);
  normalizeIndentedFangsongFullwidthColonLabelGlyphOrigins(page);
  normalizeTableLineRectsFromCellRelativeGlyphBands(page);
}

export function mergeVisibleRenderedTextEntriesIntoSnapshot(
  snapshot: GeometrySnapshot,
  pageIndex: number,
  entries: RenderedTextEntry[],
): void {
  const page = snapshot.pages[pageIndex];
  if (!page) {
    return;
  }
  mergeVisibleRenderedTextEntriesIntoPage(page, entries);
}
