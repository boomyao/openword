import { DOMParser } from "@xmldom/xmldom";

import type {
  GeometryBorderSegment,
  GeometryPage,
  GeometrySnapshot,
} from "../../src/viewer/debug/export-geometry-snapshot";

type BrowserRenderedMatrixLike = {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
};

type BrowserRenderedSvgPage = {
  querySelectorAll(selectors: string): Iterable<Element>;
};

type BrowserLineSegment = {
  axis: "horizontal";
  start: number;
  end: number;
  cross: number;
};

const MIN_RENDERED_RULE_SEGMENT_LENGTH = 4;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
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
  if (
    elementMatrix.a === 1
    && elementMatrix.b === 0
    && elementMatrix.c === 0
    && elementMatrix.d === 1
    && elementMatrix.e === 0
    && elementMatrix.f === 0
    && rootMatrix
    && rootMatrix.a === 1
    && rootMatrix.b === 0
    && rootMatrix.c === 0
    && rootMatrix.d === 1
  ) {
    return elementMatrix;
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
    x: round2(svgMatrix.a * x + svgMatrix.c * y + svgMatrix.e),
    y: round2(svgMatrix.b * x + svgMatrix.d * y + svgMatrix.f),
  };
}

function normalizeRuleSegment(
  start: number,
  end: number,
  cross: number,
): BrowserLineSegment | null {
  const normalizedStart = round2(Math.min(start, end));
  const normalizedEnd = round2(Math.max(start, end));
  if (normalizedEnd - normalizedStart < MIN_RENDERED_RULE_SEGMENT_LENGTH) {
    return null;
  }
  return {
    axis: "horizontal",
    start: normalizedStart,
    end: normalizedEnd,
    cross: round2(cross),
  };
}

function isBlackRuleStroke(stroke: string | null): boolean {
  const normalized = stroke?.trim().toLowerCase().replace(/\s+/g, "");
  return normalized === "#000" || normalized === "#000000" || normalized === "black" || normalized === "rgb(0,0,0)";
}

function isApproxSameSegment(
  left: GeometryBorderSegment,
  right: GeometryBorderSegment,
  tolerance = 1.5,
): boolean {
  return (
    left.axis === right.axis
    && nearlyEqual(left.cross, right.cross, tolerance)
    && nearlyEqual(left.start, right.start, tolerance)
    && nearlyEqual(left.end, right.end, tolerance)
  );
}

export function filterRenderedRuleSegmentsForPage(
  page: Pick<GeometryPage, "tableBorderSegments">,
  segments: GeometryBorderSegment[] | undefined,
): GeometryBorderSegment[] | undefined {
  if (!segments?.length) {
    return undefined;
  }
  const filtered = segments.filter((segment) => !page.tableBorderSegments?.some((borderSegment) =>
    isApproxSameSegment(borderSegment, segment)
  ));
  if (filtered.length === 0) {
    return undefined;
  }
  return [...filtered].sort(compareBorderSegments);
}

function captureRuleSegmentsFromSvgPage(
  svg: BrowserRenderedSvgPage | null,
): BrowserLineSegment[] | undefined {
  if (!(svg instanceof SVGSVGElement)) {
    return undefined;
  }
  const segments: BrowserLineSegment[] = [];
  const seen = new Set<string>();
  const elements = Array.from(svg.querySelectorAll("path[stroke], line[stroke]"))
    .filter((element) => isBlackRuleStroke(element.getAttribute("stroke")));
  for (const element of elements) {
    if ((element as SVGElement).closest?.("#top-shapes, #page-corner")) {
      continue;
    }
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
    if (!start || !end || !nearlyEqual(start.y, end.y, 0.6)) {
      continue;
    }
    const segment = normalizeRuleSegment(start.x, end.x, (start.y + end.y) / 2);
    if (!segment) {
      continue;
    }
    const key = `${segment.axis}:${segment.start}:${segment.end}:${segment.cross}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    segments.push(segment);
  }
  if (segments.length === 0) {
    return undefined;
  }
  return segments.sort(compareBorderSegments);
}

function identityMatrix(): BrowserRenderedMatrixLike {
  return {
    a: 1,
    b: 0,
    c: 0,
    d: 1,
    e: 0,
    f: 0,
  };
}

function parseTransformNumbers(args: string): number[] {
  return args
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((value) => Number(value))
    .filter((value) => Number.isFinite(value));
}

function degreesToRadians(angle: number): number {
  return angle * Math.PI / 180;
}

function parseTransformAttribute(transform: string | null | undefined): BrowserRenderedMatrixLike {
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

function transformPointWithMatrix(
  matrix: BrowserRenderedMatrixLike,
  x: number,
  y: number,
): { x: number; y: number } {
  return {
    x: round2(matrix.a * x + matrix.c * y + matrix.e),
    y: round2(matrix.b * x + matrix.d * y + matrix.f),
  };
}

function isElementNode(node: Node | null | undefined): node is Element {
  return !!node && typeof node === "object" && node.nodeType === 1;
}

function getLowerTagName(element: Element): string {
  return element.tagName.toLowerCase();
}

function isSkippedOfflineRuleAncestor(element: Element): boolean {
  for (let current: Node | null = element; isElementNode(current); current = current.parentNode) {
    const tagName = getLowerTagName(current);
    if (tagName === "defs" || tagName === "clippath") {
      return true;
    }
    const id = current.getAttribute("id");
    if (id === "top-shapes" || id === "page-corner") {
      return true;
    }
  }
  return false;
}

function captureRuleSegmentsFromSvgDocument(
  root: Element,
): BrowserLineSegment[] | undefined {
  const segments: BrowserLineSegment[] = [];
  const seen = new Set<string>();

  function visit(element: Element, inheritedMatrix: BrowserRenderedMatrixLike): void {
    const currentMatrix = multiplyMatrices(
      inheritedMatrix,
      parseTransformAttribute(element.getAttribute("transform")),
    );
    const tagName = getLowerTagName(element);
    if (
      !isSkippedOfflineRuleAncestor(element)
      && isBlackRuleStroke(element.getAttribute("stroke"))
      && (tagName === "path" || tagName === "line")
    ) {
      let rawSegment: { x1: number; y1: number; x2: number; y2: number } | null = null;
      if (tagName === "path") {
        rawSegment = parseSimpleSvgPathSegment(element.getAttribute("d"));
      } else {
        rawSegment = {
          x1: Number(element.getAttribute("x1")),
          y1: Number(element.getAttribute("y1")),
          x2: Number(element.getAttribute("x2")),
          y2: Number(element.getAttribute("y2")),
        };
      }
      if (rawSegment) {
        const start = transformPointWithMatrix(currentMatrix, rawSegment.x1, rawSegment.y1);
        const end = transformPointWithMatrix(currentMatrix, rawSegment.x2, rawSegment.y2);
        if (nearlyEqual(start.y, end.y, 0.6)) {
          const segment = normalizeRuleSegment(start.x, end.x, (start.y + end.y) / 2);
          if (segment) {
            const key = `${segment.axis}:${segment.start}:${segment.end}:${segment.cross}`;
            if (!seen.has(key)) {
              seen.add(key);
              segments.push(segment);
            }
          }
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
  return segments.length > 0 ? segments.sort(compareBorderSegments) : undefined;
}

export function captureRuleSegmentsFromSvgMarkup(
  svgMarkup: string,
): GeometryBorderSegment[] | undefined {
  if (typeof svgMarkup !== "string" || svgMarkup.trim().length === 0) {
    return undefined;
  }
  const document = new DOMParser().parseFromString(svgMarkup, "image/svg+xml");
  const root = document.documentElement;
  if (!root || root.tagName.toLowerCase() !== "svg") {
    return undefined;
  }
  return captureRuleSegmentsFromSvgDocument(root);
}

export function buildRenderedRuleSegmentEvalExpression(expectedPageCount: number): string {
  return `(() => {
    const MIN_RENDERED_RULE_SEGMENT_LENGTH = ${MIN_RENDERED_RULE_SEGMENT_LENGTH};
    const round2 = ${round2.toString()};
    const nearlyEqual = ${nearlyEqual.toString()};
    const parseSimpleSvgPathSegment = ${parseSimpleSvgPathSegment.toString()};
    const multiplyMatrices = ${multiplyMatrices.toString()};
    const invertMatrix = ${invertMatrix.toString()};
    const normalizeToSvgUserSpace = ${normalizeToSvgUserSpace.toString()};
    const transformSvgPoint = ${transformSvgPoint.toString()};
    const normalizeRuleSegment = ${normalizeRuleSegment.toString()};
    const isBlackRuleStroke = ${isBlackRuleStroke.toString()};
    const compareBorderSegments = ${compareBorderSegments.toString()};
    const captureRuleSegmentsFromSvgPage = ${captureRuleSegmentsFromSvgPage.toString()};
    const pageSvgs = Array.from(document.querySelectorAll("svg.text-page")).slice(0, ${expectedPageCount});
    return pageSvgs.map((svg) => captureRuleSegmentsFromSvgPage(svg) ?? []);
  })()`;
}

export function mergeRenderedRuleSegmentsIntoSnapshot(
  snapshot: GeometrySnapshot,
  renderedSegments: Array<GeometryBorderSegment[] | undefined>,
): GeometrySnapshot {
  snapshot.pages.forEach((page, pageIndex) => {
    const segments = filterRenderedRuleSegmentsForPage(page, renderedSegments[pageIndex]);
    if (segments?.length) {
      page.ruleSegments = segments;
    } else {
      delete page.ruleSegments;
    }
  });
  return snapshot;
}
