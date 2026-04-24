import { DOMParser } from "@xmldom/xmldom";

import type { GeometryObject, GeometrySnapshot } from "../../src/viewer/debug/export-geometry-snapshot";

type SvgMatrixLike = {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
};

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function fnv1a32(text: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function buildTextDigest(text: string): string | undefined {
  if (!text) return undefined;
  return fnv1a32(text);
}

function normalizeVisibleText(text: string): string {
  return text.replace(/[\b\r\n\u0001\u00f7]/g, "");
}

function buildDecorativeShapeTextDigest(text: string): string | undefined {
  return buildTextDigest(normalizeVisibleText(text).replace(/\s+/g, ""));
}

function identityMatrix(): SvgMatrixLike {
  return {
    a: 1,
    b: 0,
    c: 0,
    d: 1,
    e: 0,
    f: 0,
  };
}

function multiplyMatrices(left: SvgMatrixLike, right: SvgMatrixLike): SvgMatrixLike {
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

function parseTransformAttribute(transform: string | null | undefined): SvgMatrixLike {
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

function transformPoint(
  matrix: SvgMatrixLike,
  x: number,
  y: number,
): { x: number; y: number } {
  return {
    x: round2(matrix.a * x + matrix.c * y + matrix.e),
    y: round2(matrix.b * x + matrix.d * y + matrix.f),
  };
}

function transformRect(
  matrix: SvgMatrixLike,
  x: number,
  y: number,
  width: number,
  height: number,
): GeometryObject["rect"] | undefined {
  const points = [
    transformPoint(matrix, x, y),
    transformPoint(matrix, x + width, y),
    transformPoint(matrix, x, y + height),
    transformPoint(matrix, x + width, y + height),
  ];
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);
  if (!(right > left) || !(bottom > top)) {
    return undefined;
  }
  return {
    left: round2(left),
    top: round2(top),
    right: round2(right),
    bottom: round2(bottom),
  };
}

function findTopShapesRoot(root: Element): Element | undefined {
  if (root.getAttribute("id") === "top-shapes") {
    return root;
  }
  for (let child = root.firstChild; child; child = child.nextSibling) {
    if (!isElementNode(child)) continue;
    const found = findTopShapesRoot(child);
    if (found) return found;
  }
  return undefined;
}

function collectDirectChildGroups(element: Element): Element[] {
  const groups: Element[] = [];
  for (let child = element.firstChild; child; child = child.nextSibling) {
    if (!isElementNode(child) || getLowerTagName(child) !== "g") {
      continue;
    }
    groups.push(child);
  }
  return groups;
}

export function captureTopShapeObjectsFromSvgMarkup(
  svgMarkup: string,
  pageIndex = 0,
): GeometryObject[] {
  if (typeof svgMarkup !== "string" || svgMarkup.trim().length === 0) {
    return [];
  }
  const document = new DOMParser().parseFromString(svgMarkup, "image/svg+xml");
  const root = document.documentElement;
  if (!root || root.tagName.toLowerCase() !== "svg") {
    return [];
  }
  const topShapesRoot = findTopShapesRoot(root);
  if (!topShapesRoot) {
    return [];
  }

  return collectDirectChildGroups(topShapesRoot).flatMap((group, ordinal) => {
    const textParts: string[] = [];
    let clipRect: GeometryObject["rect"] | undefined;

    function visit(element: Element, inheritedMatrix: SvgMatrixLike): void {
      const currentMatrix = multiplyMatrices(
        inheritedMatrix,
        parseTransformAttribute(element.getAttribute("transform")),
      );
      const tagName = getLowerTagName(element);
      if (tagName === "text") {
        const text = normalizeVisibleText(element.textContent ?? "");
        if (text) {
          textParts.push(text);
        }
      }
      if (!clipRect && tagName === "rect") {
        const parentTag = isElementNode(element.parentNode) ? getLowerTagName(element.parentNode) : "";
        if (parentTag === "clippath") {
          const x = Number(element.getAttribute("x") ?? "0");
          const y = Number(element.getAttribute("y") ?? "0");
          const width = Number(element.getAttribute("width") ?? "0");
          const height = Number(element.getAttribute("height") ?? "0");
          if (
            Number.isFinite(x)
            && Number.isFinite(y)
            && Number.isFinite(width)
            && Number.isFinite(height)
            && width > 0
            && height > 0
          ) {
            clipRect = transformRect(currentMatrix, x, y, width, height);
          }
        }
      }
      for (let child = element.firstChild; child; child = child.nextSibling) {
        if (isElementNode(child)) {
          visit(child, currentMatrix);
        }
      }
    }

    visit(group, identityMatrix());

    const textDigest = buildDecorativeShapeTextDigest(textParts.join("\n"));
    if (!clipRect || !textDigest) {
      return [];
    }
    return [{
      objectId: `captured-top-shape:${pageIndex}:${ordinal}`,
      pageIndex,
      kind: "floating-shape",
      rect: clipRect,
      textDigest,
    }];
  });
}

function captureTopShapeObjectsFromSvgPage(
  svg: SVGSVGElement,
  pageIndex: number,
): GeometryObject[] {
  const groups = Array.from(svg.querySelectorAll("g#top-shapes > g"));
  return groups.flatMap((group, ordinal) => {
    if (!(group instanceof SVGGraphicsElement)) {
      return [];
    }

    const textDigest = buildDecorativeShapeTextDigest(
      Array.from(group.querySelectorAll("text"))
        .map((node) => normalizeVisibleText(node.textContent ?? ""))
        .filter((text) => text.length > 0)
        .join("\n"),
    );
    if (!textDigest) {
      return [];
    }

    let rect: GeometryObject["rect"] | undefined;
    const clipRects = Array.from(group.querySelectorAll("clipPath > rect"));
    for (const clipRectNode of clipRects) {
      if (!(clipRectNode instanceof SVGRectElement)) {
        continue;
      }
      const matrix = clipRectNode.getCTM();
      const x = Number(clipRectNode.getAttribute("x") ?? "0");
      const y = Number(clipRectNode.getAttribute("y") ?? "0");
      const width = Number(clipRectNode.getAttribute("width") ?? "0");
      const height = Number(clipRectNode.getAttribute("height") ?? "0");
      if (!matrix || !(width > 0) || !(height > 0)) {
        continue;
      }
      const point = svg.createSVGPoint();
      point.x = x;
      point.y = y;
      const topLeft = point.matrixTransform(matrix);
      point.x = x + width;
      point.y = y + height;
      const bottomRight = point.matrixTransform(matrix);
      rect = {
        left: round2(Math.min(topLeft.x, bottomRight.x)),
        top: round2(Math.min(topLeft.y, bottomRight.y)),
        right: round2(Math.max(topLeft.x, bottomRight.x)),
        bottom: round2(Math.max(topLeft.y, bottomRight.y)),
      };
      break;
    }
    if (!rect) {
      return [];
    }
    return [{
      objectId: `captured-top-shape:${pageIndex}:${ordinal}`,
      pageIndex,
      kind: "floating-shape",
      rect,
      textDigest,
    }];
  });
}

export function buildRenderedFloatingObjectEvalExpression(expectedPageCount: number): string {
  return `(() => {
    const round2 = ${round2.toString()};
    const fnv1a32 = ${fnv1a32.toString()};
    const buildTextDigest = ${buildTextDigest.toString()};
    const normalizeVisibleText = ${normalizeVisibleText.toString()};
    const buildDecorativeShapeTextDigest = ${buildDecorativeShapeTextDigest.toString()};
    const captureTopShapeObjectsFromSvgPage = ${captureTopShapeObjectsFromSvgPage.toString()};
    const pageSvgs = Array.from(document.querySelectorAll("svg.text-page")).slice(0, ${expectedPageCount});
    return pageSvgs.map((svg, pageIndex) => (
      svg instanceof SVGSVGElement ? captureTopShapeObjectsFromSvgPage(svg, pageIndex) : []
    ));
  })()`;
}

export function mergeRenderedFloatingObjectsIntoSnapshot(
  snapshot: GeometrySnapshot,
  renderedObjects: Array<GeometryObject[] | undefined>,
): GeometrySnapshot {
  for (let pageIndex = 0; pageIndex < renderedObjects.length; pageIndex += 1) {
    const renderedPageObjects = renderedObjects[pageIndex] ?? [];
    if (renderedPageObjects.length === 0) {
      continue;
    }
    for (const renderedObject of renderedPageObjects) {
      if (!renderedObject.textDigest) {
        continue;
      }
      const target = snapshot.objects.find((object) =>
        object.pageIndex === pageIndex
        && object.kind === renderedObject.kind
        && object.textDigest === renderedObject.textDigest
      );
      if (!target) {
        continue;
      }
      target.rect = renderedObject.rect;
    }
  }
  return snapshot;
}
