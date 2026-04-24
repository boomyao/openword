import { DOMParser } from "@xmldom/xmldom";

import type {
  GeometryObject,
  GeometrySnapshot,
} from "../../src/viewer/debug/export-geometry-snapshot";

export type RenderedInlineBullet = {
  pageIndex: number;
  kind: "squareBullet";
  rect: { left: number; top: number; right: number; bottom: number };
};

type SvgTextMatrixLike = {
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

function buildInlineBulletTextDigest(bullet: RenderedInlineBullet): string {
  return [
    bullet.kind,
    round2(bullet.rect.left),
    round2(bullet.rect.top),
    round2(bullet.rect.right - bullet.rect.left),
    round2(bullet.rect.bottom - bullet.rect.top),
  ].join(":");
}

function resolveBulletAnchorRange(
  snapshot: GeometrySnapshot,
  bullet: RenderedInlineBullet,
): GeometryObject["anchorRange"] | undefined {
  const page = snapshot.pages[bullet.pageIndex];
  if (!page) {
    return undefined;
  }
  const centerY = (bullet.rect.top + bullet.rect.bottom) / 2;
  const candidates = page.lines
    .filter((line) => {
      const lineCenterY = (line.rect.top + line.rect.bottom) / 2;
      if (Math.abs(lineCenterY - centerY) > 10) {
        return false;
      }
      return bullet.rect.right <= line.rect.left + 24;
    })
    .sort((left, right) => {
      const leftCenterY = (left.rect.top + left.rect.bottom) / 2;
      const rightCenterY = (right.rect.top + right.rect.bottom) / 2;
      const leftDelta = Math.abs(leftCenterY - centerY);
      const rightDelta = Math.abs(rightCenterY - centerY);
      if (leftDelta !== rightDelta) {
        return leftDelta - rightDelta;
      }
      return left.rect.left - right.rect.left;
    });
  return candidates[0]?.range;
}

export function mergeRenderedInlineBulletsIntoSnapshot(
  snapshot: GeometrySnapshot,
  renderedBulletsByPage: Array<RenderedInlineBullet[] | undefined>,
): void {
  if (!Array.isArray(snapshot.pages) || !Array.isArray(snapshot.objects)) {
    return;
  }

  for (let pageIndex = 0; pageIndex < snapshot.pages.length; pageIndex += 1) {
    const page = snapshot.pages[pageIndex];
    if (!page) {
      continue;
    }
    const renderedBullets = renderedBulletsByPage[pageIndex] ?? [];
    const staleIds = new Set(
      snapshot.objects
        .filter((object) => object.pageIndex === pageIndex && object.kind === "inline-bullet")
        .map((object) => object.objectId),
    );
    if (staleIds.size > 0) {
      snapshot.objects = snapshot.objects.filter((object) => !staleIds.has(object.objectId));
      page.objects = page.objects.filter((ref) => !staleIds.has(ref.objectId));
    }

    renderedBullets.forEach((bullet, ordinal) => {
      const anchorRange = resolveBulletAnchorRange(snapshot, bullet);
      const objectId = `inline-bullet-${pageIndex}-${anchorRange?.pos ?? "na"}-${ordinal}`;
      snapshot.objects.push({
        objectId,
        pageIndex,
        kind: "inline-bullet",
        rect: bullet.rect,
        anchorRange,
        textDigest: anchorRange ? undefined : buildInlineBulletTextDigest(bullet),
      });
      page.objects.push({ objectId });
    });
  }
}

export function buildRenderedInlineBulletEvalExpression(expectedPageCount: number): string {
  return `(() => {
    const round2 = (value) => Math.round(value * 100) / 100;
    const pageSvgs = Array.from(document.querySelectorAll("svg.text-page")).slice(0, ${expectedPageCount});
    return pageSvgs.map((svg, pageIndex) => {
      const svgRect = svg.getBoundingClientRect();
      return Array.from(svg.querySelectorAll("use"))
        .filter((node) => {
          const href = node.getAttribute("xlink:href") || node.getAttribute("href") || "";
          return href === "#squareBullet";
        })
        .map((node) => {
          const rect = node.getBoundingClientRect();
          return {
            pageIndex,
            kind: "squareBullet",
            rect: {
              left: round2(rect.left - svgRect.left),
              top: round2(rect.top - svgRect.top),
              right: round2(rect.right - svgRect.left),
              bottom: round2(rect.bottom - svgRect.top),
            },
          };
        });
    });
  })()`;
}

export function buildVisibleRenderedInlineBulletEvalExpression(pageIndex: number): string {
  return `(() => {
    const round2 = (value) => Math.round(value * 100) / 100;
    const targetUnit = Array.from(document.querySelectorAll(".canvas-unit"))
      .map((unit) => ({
        unit,
        svg: unit.querySelector("svg.text-page"),
        rect: unit.getBoundingClientRect(),
      }))
      .filter((entry) => entry.svg && entry.rect.bottom > 0 && entry.rect.top < window.innerHeight)
      .sort((left, right) => Math.abs(left.rect.top) - Math.abs(right.rect.top))[0];
    const svg = targetUnit?.svg || document.querySelector("svg.text-page");
    if (!svg) {
      return [];
    }
    const svgRect = svg.getBoundingClientRect();
    return Array.from(svg.querySelectorAll("use"))
      .filter((node) => {
        const href = node.getAttribute("xlink:href") || node.getAttribute("href") || "";
        return href === "#squareBullet";
      })
      .map((node) => {
        const rect = node.getBoundingClientRect();
        return {
          pageIndex: ${pageIndex},
          kind: "squareBullet",
          rect: {
            left: round2(rect.left - svgRect.left),
            top: round2(rect.top - svgRect.top),
            right: round2(rect.right - svgRect.left),
            bottom: round2(rect.bottom - svgRect.top),
          },
        };
      });
  })()`;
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

function translateMatrix(x: number, y: number): SvgTextMatrixLike {
  return {
    a: 1,
    b: 0,
    c: 0,
    d: 1,
    e: x,
    f: y,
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
      nextMatrix = translateMatrix(values[0]!, values[1] ?? 0);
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
          translateMatrix(cx, cy),
          { a: cos, b: sin, c: -sin, d: cos, e: 0, f: 0 },
        ),
        translateMatrix(-cx, -cy),
      );
    }
    matrix = multiplyMatrices(matrix, nextMatrix);
  }
  return matrix;
}

function applyMatrixPoint(
  x: number,
  y: number,
  matrix: SvgTextMatrixLike,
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

function isSkippedInlineBulletAncestor(element: Element): boolean {
  for (let current: Node | null = element; isElementNode(current); current = current.parentNode) {
    const tagName = getLowerTagName(current);
    if (tagName === "defs" || tagName === "clippath") {
      return true;
    }
    if (current.getAttribute("id") === "top-shapes") {
      return true;
    }
  }
  return false;
}

function parseNumberAttribute(element: Element, name: string): number {
  const raw = Number(element.getAttribute(name) ?? "");
  return Number.isFinite(raw) ? raw : 0;
}

export function captureRenderedInlineBulletsFromSvgMarkup(
  svgMarkup: string,
  pageIndex = 0,
): RenderedInlineBullet[] {
  if (typeof svgMarkup !== "string" || svgMarkup.trim().length === 0) {
    return [];
  }
  const document = new DOMParser().parseFromString(svgMarkup, "image/svg+xml");
  const root = document.documentElement;
  if (!root || root.tagName.toLowerCase() !== "svg") {
    return [];
  }

  const bullets: RenderedInlineBullet[] = [];

  function visit(element: Element, inheritedMatrix: SvgTextMatrixLike, isRoot = false): void {
    let currentMatrix = inheritedMatrix;
    if (!isRoot && getLowerTagName(element) === "svg") {
      currentMatrix = multiplyMatrices(
        currentMatrix,
        translateMatrix(
          parseNumberAttribute(element, "x"),
          parseNumberAttribute(element, "y"),
        ),
      );
    }
    currentMatrix = multiplyMatrices(
      currentMatrix,
      parseTransformAttribute(element.getAttribute("transform")),
    );

    if (!isSkippedInlineBulletAncestor(element) && getLowerTagName(element) === "use") {
      const href = element.getAttribute("xlink:href") || element.getAttribute("href") || "";
      if (href === "#squareBullet") {
        const x = parseNumberAttribute(element, "x");
        const y = parseNumberAttribute(element, "y");
        const width = parseNumberAttribute(element, "width");
        const height = parseNumberAttribute(element, "height");
        const corners = [
          applyMatrixPoint(x, y, currentMatrix),
          applyMatrixPoint(x + width, y, currentMatrix),
          applyMatrixPoint(x, y + height, currentMatrix),
          applyMatrixPoint(x + width, y + height, currentMatrix),
        ];
        bullets.push({
          pageIndex,
          kind: "squareBullet",
          rect: {
            left: Math.min(...corners.map((point) => point.x)),
            top: Math.min(...corners.map((point) => point.y)),
            right: Math.max(...corners.map((point) => point.x)),
            bottom: Math.max(...corners.map((point) => point.y)),
          },
        });
      }
    }

    for (let child = element.firstChild; child; child = child.nextSibling) {
      if (isElementNode(child)) {
        visit(child, currentMatrix);
      }
    }
  }

  visit(root, identityMatrix(), true);
  return bullets;
}
