import type {
  GeometryBorderSegment,
  GeometryPage,
  GeometrySnapshot,
} from "../../src/viewer/debug/export-geometry-snapshot";

type RenderedCellRect = {
  left: number;
  top: number;
  right: number;
  bottom: number;
} | null;

type BrowserRenderedTableCellRects = RenderedCellRect[][][];

type BrowserRenderedCellProbePage = {
  tableHosts?: Array<{
    cells: Array<{
      rect: { left: number; top: number; right: number; bottom: number };
      clipRect?: { left: number; top: number; right: number; bottom: number };
      lineBoxRect?: { left: number; top: number; right: number; bottom: number };
    }>;
  }>;
};

type BrowserRenderedTextRect = NonNullable<RenderedCellRect> & {
  centerX: number;
  centerY: number;
};

type BrowserRenderedCellProbeRect = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

type BrowserRenderedCellProbe = {
  rect?: BrowserRenderedCellProbeRect;
  clipRect?: BrowserRenderedCellProbeRect;
  lineBoxRect?: BrowserRenderedCellProbeRect;
};

type BrowserRenderedSvgPage = {
  querySelectorAll(selectors: string): Iterable<Element>;
};

type BrowserRenderedScrollable = EventTarget & {
  scrollTop: number;
};

type BrowserRenderedTableBorderSegments = Array<GeometryBorderSegment[] | undefined>;

type BrowserRenderedMatrixLike = {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
};

export function pickCellMatchRegion(
  cell: BrowserRenderedCellProbe,
): BrowserRenderedCellProbeRect | null {
  return cell.lineBoxRect ?? cell.clipRect ?? cell.rect ?? null;
}

export function unionMatchingTextRects(
  textRects: BrowserRenderedTextRect[],
  region: BrowserRenderedCellProbeRect | null,
  tolerance = 0.5,
): RenderedCellRect {
  if (!region) {
    return null;
  }
  const matches = textRects.filter((textRect) =>
    textRect.centerX >= region.left - tolerance
    && textRect.centerX <= region.right + tolerance
    && textRect.centerY >= region.top - tolerance
    && textRect.centerY <= region.bottom + tolerance
  );
  if (matches.length === 0) {
    return null;
  }
  return {
    left: Math.min(...matches.map((rect) => rect.left)),
    top: Math.min(...matches.map((rect) => rect.top)),
    right: Math.max(...matches.map((rect) => rect.right)),
    bottom: Math.max(...matches.map((rect) => rect.bottom)),
  };
}

function captureTextRectsFromSvgPage(svg: BrowserRenderedSvgPage): BrowserRenderedTextRect[] {
  const round2 = (value: number): number => Math.round(value * 100) / 100;
  const textNodes = Array.from(svg.querySelectorAll("text"));
  return textNodes.flatMap((node) => captureTextRectsFromTextNode(node, round2));
}

function isVisibleTextChar(char: string): boolean {
  return char.length > 0 && !/\s/u.test(char);
}

function rectToRenderedTextRect(
  rect: { x: number; y: number; width: number; height: number },
  ctm: BrowserRenderedMatrixLike,
  round2: (value: number) => number,
): BrowserRenderedTextRect | null {
  if (!(rect.width > 0.01) || !(rect.height > 0.01)) {
    return null;
  }
  const corners = [
    {
      x: ctm.a * rect.x + ctm.c * rect.y + ctm.e,
      y: ctm.b * rect.x + ctm.d * rect.y + ctm.f,
    },
    {
      x: ctm.a * (rect.x + rect.width) + ctm.c * rect.y + ctm.e,
      y: ctm.b * (rect.x + rect.width) + ctm.d * rect.y + ctm.f,
    },
    {
      x: ctm.a * rect.x + ctm.c * (rect.y + rect.height) + ctm.e,
      y: ctm.b * rect.x + ctm.d * (rect.y + rect.height) + ctm.f,
    },
    {
      x: ctm.a * (rect.x + rect.width) + ctm.c * (rect.y + rect.height) + ctm.e,
      y: ctm.b * (rect.x + rect.width) + ctm.d * (rect.y + rect.height) + ctm.f,
    },
  ];
  const left = round2(Math.min(...corners.map((point) => point.x)));
  const top = round2(Math.min(...corners.map((point) => point.y)));
  const right = round2(Math.max(...corners.map((point) => point.x)));
  const bottom = round2(Math.max(...corners.map((point) => point.y)));
  return {
    left,
    top,
    right,
    bottom,
    centerX: round2((left + right) / 2),
    centerY: round2((top + bottom) / 2),
  };
}

function multiplyMatrices(
  left: BrowserRenderedMatrixLike,
  right: BrowserRenderedMatrixLike,
): BrowserRenderedMatrixLike {
  return {
    a: left.a * right.a + left.c * right.b,
    b: left.b * right.a + left.d * right.b,
    c: left.a * right.c + left.c * right.d,
    d: left.b * right.c + left.d * right.d,
    e: left.a * right.e + left.c * right.f + left.e,
    f: left.b * right.e + left.d * right.f + left.f,
  };
}

function invertMatrix(matrix: BrowserRenderedMatrixLike): BrowserRenderedMatrixLike | null {
  const determinant = matrix.a * matrix.d - matrix.b * matrix.c;
  if (Math.abs(determinant) <= 1e-8) {
    return null;
  }
  return {
    a: matrix.d / determinant,
    b: -matrix.b / determinant,
    c: -matrix.c / determinant,
    d: matrix.a / determinant,
    e: (matrix.c * matrix.f - matrix.d * matrix.e) / determinant,
    f: (matrix.b * matrix.e - matrix.a * matrix.f) / determinant,
  };
}

function normalizeToSvgUserSpace(
  elementMatrix: BrowserRenderedMatrixLike | null | undefined,
  rootMatrix: BrowserRenderedMatrixLike | null | undefined,
): BrowserRenderedMatrixLike | null {
  if (!elementMatrix) {
    return null;
  }
  if (!rootMatrix) {
    return elementMatrix;
  }
  const inverseRoot = invertMatrix(rootMatrix);
  if (!inverseRoot) {
    return elementMatrix;
  }
  return multiplyMatrices(inverseRoot, elementMatrix);
}

export function captureTextRectsFromTextNode(
  node: Element,
  round2 = (value: number): number => Math.round(value * 100) / 100,
): BrowserRenderedTextRect[] {
  try {
    const textNode = node as SVGGraphicsElement & SVGTextContentElement;
    const ctm = normalizeToSvgUserSpace(
      textNode.getCTM?.() as BrowserRenderedMatrixLike | null | undefined,
      textNode.ownerSVGElement?.getCTM?.() as BrowserRenderedMatrixLike | null | undefined,
    );
    if (!ctm) {
      return [];
    }
    const textContent = textNode.textContent ?? "";
    const charCount = typeof textNode.getNumberOfChars === "function"
      ? textNode.getNumberOfChars()
      : 0;
    const glyphRects: BrowserRenderedTextRect[] = [];
    const inspectCount = Math.min(charCount, textContent.length);
    for (let index = 0; index < inspectCount; index += 1) {
      if (!isVisibleTextChar(textContent.charAt(index))) {
        continue;
      }
      let extent: DOMRect;
      try {
        extent = textNode.getExtentOfChar(index);
      } catch {
        continue;
      }
      const transformed = rectToRenderedTextRect(extent, ctm, round2);
      if (transformed) {
        glyphRects.push(transformed);
      }
    }
    if (glyphRects.length > 0) {
      return glyphRects;
    }
    const bbox = textNode.getBBox();
    const fallback = rectToRenderedTextRect(bbox, ctm, round2);
    return fallback ? [fallback] : [];
  } catch {
    return [];
  }
}

function compareBorderSegments(left: GeometryBorderSegment, right: GeometryBorderSegment): number {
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

function nearlyEqual(a: number, b: number, tolerance: number): boolean {
  return Math.abs(a - b) <= tolerance;
}

function addApproxUnique(values: number[], value: number, tolerance: number): void {
  if (!Number.isFinite(value)) {
    return;
  }
  if (values.some((candidate) => nearlyEqual(candidate, value, tolerance))) {
    return;
  }
  values.push(Math.round(value * 100) / 100);
}

function findApproxAnchor(values: number[], target: number, tolerance: number): number | null {
  for (const value of values) {
    if (nearlyEqual(value, target, tolerance)) {
      return value;
    }
  }
  return null;
}

function buildTableBorderAnchorSet(page: GeometryPage): { horizontal: number[]; vertical: number[] } {
  const horizontal: number[] = [];
  const vertical: number[] = [];
  for (const host of page.tableHosts ?? []) {
    addApproxUnique(horizontal, host.rect.top, 0.75);
    addApproxUnique(horizontal, host.rect.bottom, 0.75);
    addApproxUnique(vertical, host.rect.left, 0.75);
    addApproxUnique(vertical, host.rect.right, 0.75);
    for (const cell of host.cells) {
      addApproxUnique(horizontal, cell.rect.top, 0.75);
      addApproxUnique(horizontal, cell.rect.bottom, 0.75);
      addApproxUnique(vertical, cell.rect.left, 0.75);
      addApproxUnique(vertical, cell.rect.right, 0.75);
    }
  }
  return { horizontal, vertical };
}

function parseSimpleSvgPathSegment(pathData: string | null): { x1: number; y1: number; x2: number; y2: number } | null {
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

function transformSvgPoint(
  svg: SVGSVGElement,
  matrix: BrowserRenderedMatrixLike | null | undefined,
  x: number,
  y: number,
): { x: number; y: number } | null {
  const svgMatrix = normalizeToSvgUserSpace(
    matrix,
    svg.getCTM?.() as BrowserRenderedMatrixLike | null | undefined,
  );
  if (!svgMatrix) {
    return null;
  }
  return {
    x: Math.round((svgMatrix.a * x + svgMatrix.c * y + svgMatrix.e) * 100) / 100,
    y: Math.round((svgMatrix.b * x + svgMatrix.d * y + svgMatrix.f) * 100) / 100,
  };
}

function normalizeBorderSegment(
  axis: GeometryBorderSegment["axis"],
  start: number,
  end: number,
  cross: number,
): GeometryBorderSegment | null {
  const normalizedStart = Math.round(Math.min(start, end) * 100) / 100;
  const normalizedEnd = Math.round(Math.max(start, end) * 100) / 100;
  const normalizedCross = Math.round(cross * 100) / 100;
  if (!(normalizedEnd > normalizedStart)) {
    return null;
  }
  return {
    axis,
    start: normalizedStart,
    end: normalizedEnd,
    cross: normalizedCross,
  };
}

function pushBorderSegment(
  segments: GeometryBorderSegment[],
  seen: Set<string>,
  axis: GeometryBorderSegment["axis"],
  start: number,
  end: number,
  cross: number,
): void {
  const segment = normalizeBorderSegment(axis, start, end, cross);
  if (!segment) {
    return;
  }
  const key = `${segment.axis}:${segment.start}:${segment.end}:${segment.cross}`;
  if (seen.has(key)) {
    return;
  }
  seen.add(key);
  segments.push(segment);
}

function captureBorderSegmentsFromSvgPage(
  svg: BrowserRenderedSvgPage | null,
  page: GeometryPage,
): GeometryBorderSegment[] | undefined {
  if (!(svg instanceof SVGSVGElement) || !page.tableHosts?.length) {
    return undefined;
  }
  const anchors = buildTableBorderAnchorSet(page);
  const segments: GeometryBorderSegment[] = [];
  const seen = new Set<string>();
  const elements = Array.from(svg.querySelectorAll('path[stroke="#000000"], line[stroke="#000000"]'));
  for (const element of elements) {
    let rawSegment: { x1: number; y1: number; x2: number; y2: number } | null = null;
    if (element instanceof SVGPathElement) {
      rawSegment = parseSimpleSvgPathSegment(element.getAttribute("d"));
    } else if (element instanceof SVGLineElement) {
      rawSegment = {
        x1: Number(element.getAttribute("x1")),
        y1: Number(element.getAttribute("y1")),
        x2: Number(element.getAttribute("x2")),
        y2: Number(element.getAttribute("y2")),
      };
    }
    if (!rawSegment) {
      continue;
    }
    const matrix = typeof (element as SVGGraphicsElement).getCTM === "function"
      ? (element as SVGGraphicsElement).getCTM()
      : null;
    const start = transformSvgPoint(svg, matrix, rawSegment.x1, rawSegment.y1);
    const end = transformSvgPoint(svg, matrix, rawSegment.x2, rawSegment.y2);
    if (!start || !end) {
      continue;
    }

    if (nearlyEqual(start.y, end.y, 0.6)) {
      const cross = findApproxAnchor(anchors.horizontal, Math.round(((start.y + end.y) / 2) * 100) / 100, 0.9);
      if (cross == null) {
        continue;
      }
      const segStart = Math.round(Math.min(start.x, end.x) * 100) / 100;
      const segEnd = Math.round(Math.max(start.x, end.x) * 100) / 100;
      if (segEnd - segStart < 8) {
        continue;
      }
      pushBorderSegment(segments, seen, "horizontal", segStart, segEnd, cross);
      continue;
    }

    if (nearlyEqual(start.x, end.x, 0.6)) {
      const cross = findApproxAnchor(anchors.vertical, Math.round(((start.x + end.x) / 2) * 100) / 100, 0.9);
      if (cross == null) {
        continue;
      }
      const segStart = Math.round(Math.min(start.y, end.y) * 100) / 100;
      const segEnd = Math.round(Math.max(start.y, end.y) * 100) / 100;
      if (segEnd - segStart < 8) {
        continue;
      }
      pushBorderSegment(segments, seen, "vertical", segStart, segEnd, cross);
    }
  }
  return segments.length > 0 ? segments.sort(compareBorderSegments) : undefined;
}

function getCanvasUnitTop(unit: Element): number | null {
  const inlineTop = (unit as HTMLElement).style?.top || globalThis.getComputedStyle?.(unit)?.top || "";
  const parsed = Number.parseFloat(inlineTop);
  if (Number.isFinite(parsed)) {
    return parsed;
  }
  return null;
}

async function captureVirtualizedTextRectsByPage(
  pageCount: number,
): Promise<BrowserRenderedTextRect[][]> {
  const workspace = globalThis.document?.getElementById?.("workspace") as BrowserRenderedScrollable | null;
  const originalScrollTop = typeof workspace?.scrollTop === "number" ? workspace.scrollTop : null;
  const results: BrowserRenderedTextRect[][] = [];
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  try {
    for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
      const units = Array.from(globalThis.document?.querySelectorAll?.(".canvas-unit") ?? []);
      const unit = units[pageIndex] as Element | undefined;
      const targetTop = unit ? getCanvasUnitTop(unit) : null;
      if (workspace && targetTop != null) {
        workspace.scrollTop = Math.max(0, targetTop - 24);
        workspace.dispatchEvent(new Event("scroll", { bubbles: true }));
      }

      let pageRects: BrowserRenderedTextRect[] = [];
      for (let attempt = 0; attempt < 40; attempt += 1) {
        const refreshedUnit = Array.from(globalThis.document?.querySelectorAll?.(".canvas-unit") ?? [])[pageIndex];
        const svg = refreshedUnit?.querySelector?.("svg.text-page") as BrowserRenderedSvgPage | null;
        pageRects = svg ? captureTextRectsFromSvgPage(svg) : [];
        if (pageRects.length > 0 || !refreshedUnit?.classList?.contains("doc-pending-canvas-unit")) {
          break;
        }
        await sleep(100);
      }
      results.push(pageRects);
    }
  } finally {
    if (workspace && originalScrollTop != null) {
      workspace.scrollTop = originalScrollTop;
      workspace.dispatchEvent(new Event("scroll", { bubbles: true }));
    }
  }

  return results;
}

async function captureVirtualizedTableBorderSegmentsByPage(
  pages: GeometryPage[],
): Promise<BrowserRenderedTableBorderSegments> {
  const workspace = globalThis.document?.getElementById?.("workspace") as BrowserRenderedScrollable | null;
  const originalScrollTop = typeof workspace?.scrollTop === "number" ? workspace.scrollTop : null;
  const results: BrowserRenderedTableBorderSegments = [];
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  try {
    for (let pageIndex = 0; pageIndex < pages.length; pageIndex += 1) {
      const units = Array.from(globalThis.document?.querySelectorAll?.(".canvas-unit") ?? []);
      const unit = units[pageIndex] as Element | undefined;
      const targetTop = unit ? getCanvasUnitTop(unit) : null;
      if (workspace && targetTop != null) {
        workspace.scrollTop = Math.max(0, targetTop - 24);
        workspace.dispatchEvent(new Event("scroll", { bubbles: true }));
      }

      let pageSegments: GeometryBorderSegment[] | undefined;
      for (let attempt = 0; attempt < 40; attempt += 1) {
        const refreshedUnit = Array.from(globalThis.document?.querySelectorAll?.(".canvas-unit") ?? [])[pageIndex];
        const svg = refreshedUnit?.querySelector?.("svg.text-page") as BrowserRenderedSvgPage | null;
        pageSegments = captureBorderSegmentsFromSvgPage(svg, pages[pageIndex]!);
        if (pageSegments?.length || !refreshedUnit?.classList?.contains("doc-pending-canvas-unit")) {
          break;
        }
        await sleep(100);
      }
      results.push(pageSegments);
    }
  } finally {
    if (workspace && originalScrollTop != null) {
      workspace.scrollTop = originalScrollTop;
      workspace.dispatchEvent(new Event("scroll", { bubbles: true }));
    }
  }

  return results;
}

async function captureRenderedTableCellRectsInPage(
  pageConfigs: BrowserRenderedCellProbePage[],
): Promise<BrowserRenderedTableCellRects> {
  const svgPages = Array.from(globalThis.document?.querySelectorAll?.("svg.text-page") ?? []);
  const round2 = (value: number): number => Math.round(value * 100) / 100;
  const hasVirtualizedPendingPages =
    Array.from(globalThis.document?.querySelectorAll?.(".canvas-unit.doc-pending-canvas-unit") ?? []).length > 0
    && !!globalThis.document?.getElementById?.("workspace");
  const textRectsByPage = hasVirtualizedPendingPages
    ? await captureVirtualizedTextRectsByPage(pageConfigs.length)
    : svgPages.map((svg) => captureTextRectsFromSvgPage(svg as BrowserRenderedSvgPage));

  return pageConfigs.map((pageConfig, pageIndex) => {
    const textRects = textRectsByPage[pageIndex] ?? [];
    const tableHosts = Array.isArray(pageConfig?.tableHosts) ? pageConfig.tableHosts : [];
    return tableHosts.map((host) => {
      const cells = Array.isArray(host?.cells) ? host.cells : [];
      return cells.map((cell) => {
        const matchRegion = pickCellMatchRegion(cell);
        const rect = unionMatchingTextRects(textRects, matchRegion);
        return rect
          ? {
              left: round2(rect.left),
              top: round2(rect.top),
              right: round2(rect.right),
              bottom: round2(rect.bottom),
            }
          : null;
      });
    });
  });
}

export function buildRenderedTableCellRectEvalExpression(
  pages: GeometryPage[],
): string {
  const pageConfigs: BrowserRenderedCellProbePage[] = pages.map((page) => ({
    tableHosts: page.tableHosts?.map((host) => ({
      cells: host.cells.map((cell) => ({
        rect: cell.rect,
        clipRect: cell.clipRect,
        lineBoxRect: cell.lineBoxRect,
      })),
    })),
  }));
  return `(() => {
    const pickCellMatchRegion = ${pickCellMatchRegion.toString()};
    const unionMatchingTextRects = ${unionMatchingTextRects.toString()};
    const isVisibleTextChar = ${isVisibleTextChar.toString()};
    const rectToRenderedTextRect = ${rectToRenderedTextRect.toString()};
    const multiplyMatrices = ${multiplyMatrices.toString()};
    const invertMatrix = ${invertMatrix.toString()};
    const normalizeToSvgUserSpace = ${normalizeToSvgUserSpace.toString()};
    const captureTextRectsFromTextNode = ${captureTextRectsFromTextNode.toString()};
    const captureTextRectsFromSvgPage = ${captureTextRectsFromSvgPage.toString()};
    const getCanvasUnitTop = ${getCanvasUnitTop.toString()};
    const captureVirtualizedTextRectsByPage = ${captureVirtualizedTextRectsByPage.toString()};
    const captureRenderedTableCellRectsInPage = ${captureRenderedTableCellRectsInPage.toString()};
    return captureRenderedTableCellRectsInPage(${JSON.stringify(pageConfigs)});
  })()`;
}

async function captureRenderedTableBorderSegmentsInPage(
  pages: GeometryPage[],
): Promise<BrowserRenderedTableBorderSegments> {
  const svgPages = Array.from(globalThis.document?.querySelectorAll?.("svg.text-page") ?? []);
  const hasVirtualizedPendingPages =
    Array.from(globalThis.document?.querySelectorAll?.(".canvas-unit.doc-pending-canvas-unit") ?? []).length > 0
    && !!globalThis.document?.getElementById?.("workspace");
  return hasVirtualizedPendingPages
    ? await captureVirtualizedTableBorderSegmentsByPage(pages)
    : pages.map((page, pageIndex) => captureBorderSegmentsFromSvgPage(svgPages[pageIndex] as BrowserRenderedSvgPage | null, page));
}

export function buildRenderedTableBorderSegmentEvalExpression(
  pages: GeometryPage[],
): string {
  return `(() => {
    const compareBorderSegments = ${compareBorderSegments.toString()};
    const nearlyEqual = ${nearlyEqual.toString()};
    const addApproxUnique = ${addApproxUnique.toString()};
    const findApproxAnchor = ${findApproxAnchor.toString()};
    const buildTableBorderAnchorSet = ${buildTableBorderAnchorSet.toString()};
    const parseSimpleSvgPathSegment = ${parseSimpleSvgPathSegment.toString()};
    const transformSvgPoint = ${transformSvgPoint.toString()};
    const normalizeBorderSegment = ${normalizeBorderSegment.toString()};
    const pushBorderSegment = ${pushBorderSegment.toString()};
    const multiplyMatrices = ${multiplyMatrices.toString()};
    const invertMatrix = ${invertMatrix.toString()};
    const normalizeToSvgUserSpace = ${normalizeToSvgUserSpace.toString()};
    const captureBorderSegmentsFromSvgPage = ${captureBorderSegmentsFromSvgPage.toString()};
    const getCanvasUnitTop = ${getCanvasUnitTop.toString()};
    const captureVirtualizedTableBorderSegmentsByPage = ${captureVirtualizedTableBorderSegmentsByPage.toString()};
    const captureRenderedTableBorderSegmentsInPage = ${captureRenderedTableBorderSegmentsInPage.toString()};
    return captureRenderedTableBorderSegmentsInPage(${JSON.stringify(pages)});
  })()`;
}

export function mergeRenderedTableCellRectsIntoSnapshot(
  snapshot: GeometrySnapshot,
  renderedRects: BrowserRenderedTableCellRects,
): GeometrySnapshot {
  snapshot.pages.forEach((page, pageIndex) => {
    const pageRects = renderedRects[pageIndex] ?? [];
    page.tableHosts?.forEach((host, hostIndex) => {
      const hostRects = pageRects[hostIndex] ?? [];
      host.cells.forEach((cell, cellIndex) => {
        const rect = hostRects[cellIndex];
        if (rect) {
          cell.renderedTextRect = rect;
        } else {
          delete cell.renderedTextRect;
        }
      });
    });
  });
  return snapshot;
}

export function mergeRenderedTableBorderSegmentsIntoSnapshot(
  snapshot: GeometrySnapshot,
  renderedSegments: BrowserRenderedTableBorderSegments,
): GeometrySnapshot {
  snapshot.pages.forEach((page, pageIndex) => {
    const segments = renderedSegments[pageIndex];
    if (segments?.length) {
      page.tableBorderSegments = segments;
    } else {
      delete page.tableBorderSegments;
    }
  });
  return snapshot;
}
