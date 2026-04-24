import { DOMParser } from "@xmldom/xmldom";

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
  lines?: Array<{
    rect: { left: number; top: number; right: number; bottom: number };
    textDigest?: string;
    leadingTrimmedTextDigest?: string;
  }>;
  tableHosts?: Array<{
    cells: Array<{
      rect: { left: number; top: number; right: number; bottom: number };
      clipRect?: { left: number; top: number; right: number; bottom: number };
      lineBoxRect?: { left: number; top: number; right: number; bottom: number };
      contentRect?: { left: number; top: number; right: number; bottom: number };
      hasVisibleText?: boolean;
    }>;
  }>;
};

type BrowserRenderedTextRect = NonNullable<RenderedCellRect> & {
  centerX: number;
  centerY: number;
};

type BrowserRenderedTextCandidate = {
  bbox: BrowserRenderedTextRect;
  glyphRects: BrowserRenderedTextRect[];
  textDigest?: string;
  leadingTrimmedTextDigest?: string;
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
  contentRect?: BrowserRenderedCellProbeRect;
  hasVisibleText?: boolean;
  textDigest?: string;
};

type BrowserRenderedSvgPage = {
  querySelectorAll(selectors: string): Iterable<Element>;
};

type BrowserRenderedScrollable = EventTarget & {
  scrollTop: number;
  clientHeight?: number;
  scrollHeight?: number;
};

type BrowserRenderedTableBorderSegments = Array<GeometryBorderSegment[] | undefined>;
type BrowserRenderedLineRects = Array<Array<RenderedCellRect | undefined>>;
type BrowserRenderedCaptureBundle = {
  lineRects: BrowserRenderedLineRects;
  tableCellRects: BrowserRenderedTableCellRects;
};

type VirtualizedCaptureStabilityState<T> = {
  bestValue: T;
  bestScore: number;
  lastSignature: string | null;
  readyStableRepeats: number;
  readyAttempts: number;
};

type BrowserRenderedMatrixLike = {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
};

const MIN_RENDERED_TABLE_BORDER_SEGMENT_LENGTH = 4;

function round2Border(value: number): number {
  return Math.round(value * 100) / 100;
}

function pickNearestTextCandidateToRegion(
  candidates: BrowserRenderedTextCandidate[],
  region: BrowserRenderedCellProbeRect,
): BrowserRenderedTextCandidate | null {
  if (candidates.length === 0) {
    return null;
  }
  const centerX = (region.left + region.right) / 2;
  const centerY = (region.top + region.bottom) / 2;
  let best: BrowserRenderedTextCandidate | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const candidate of candidates) {
    const dx = candidate.bbox.centerX - centerX;
    const dy = candidate.bbox.centerY - centerY;
    const distance = dx * dx + dy * dy;
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best;
}

export function pickCellMatchRegion(
  cell: BrowserRenderedCellProbe,
): BrowserRenderedCellProbeRect | null {
  const cellRect = cell.rect ?? null;
  const isSaneRegion = (region: BrowserRenderedCellProbeRect | undefined): region is BrowserRenderedCellProbeRect =>
    isCellSaneMatchRegion(cellRect, region);

  return (
    [cell.contentRect, cell.lineBoxRect, cell.clipRect, cell.rect].find(isSaneRegion)
    ?? cell.clipRect
    ?? cell.rect
    ?? cell.contentRect
    ?? cell.lineBoxRect
    ?? null
  );
}

function isCellSaneMatchRegion(
  cellRect: BrowserRenderedCellProbeRect | null,
  region: BrowserRenderedCellProbeRect | undefined,
): region is BrowserRenderedCellProbeRect {
  if (!region) {
    return false;
  }
  if (!cellRect) {
    return true;
  }
  const tolerance = 2;
  if (
    region.left < cellRect.left - tolerance
    || region.top < cellRect.top - tolerance
    || region.right > cellRect.right + tolerance
    || region.bottom > cellRect.bottom + tolerance
  ) {
    return false;
  }
  const overlapLeft = Math.max(region.left, cellRect.left - tolerance);
  const overlapTop = Math.max(region.top, cellRect.top - tolerance);
  const overlapRight = Math.min(region.right, cellRect.right + tolerance);
  const overlapBottom = Math.min(region.bottom, cellRect.bottom + tolerance);
  const overlapWidth = overlapRight - overlapLeft;
  const overlapHeight = overlapBottom - overlapTop;
  if (!(overlapWidth > 0) || !(overlapHeight > 0)) {
    return false;
  }
  const regionArea = (region.right - region.left) * (region.bottom - region.top);
  if (!(regionArea > 0)) {
    return false;
  }
  return (overlapWidth * overlapHeight) / regionArea >= 0.5;
}

function areProbeRectsNearlyEqual(
  left: BrowserRenderedCellProbeRect,
  right: BrowserRenderedCellProbeRect,
  tolerance = 0.5,
): boolean {
  return (
    Math.abs(left.left - right.left) <= tolerance
    && Math.abs(left.top - right.top) <= tolerance
    && Math.abs(left.right - right.right) <= tolerance
    && Math.abs(left.bottom - right.bottom) <= tolerance
  );
}

function pushUniqueMatchRegion(
  regions: BrowserRenderedCellProbeRect[],
  region: BrowserRenderedCellProbeRect | undefined,
): void {
  if (!region) {
    return;
  }
  if (regions.some((existing) => areProbeRectsNearlyEqual(existing, region))) {
    return;
  }
  regions.push(region);
}

function isMatchRegionMateriallyBroader(
  candidate: BrowserRenderedCellProbeRect,
  reference: BrowserRenderedCellProbeRect,
): boolean {
  return (
    rectWidth(candidate) > rectWidth(reference) + Math.max(4, rectWidth(reference) * 0.35)
    || rectHeight(candidate) > rectHeight(reference) + Math.max(4, rectHeight(reference) * 0.35)
  );
}

function isLikelyTransposeOverflowCell(
  cell: BrowserRenderedCellProbe,
): boolean {
  const cellRect = cell.rect;
  const clipRect = cell.clipRect;
  if (!cellRect || !clipRect) {
    return false;
  }
  const cellHeight = rectHeight(cellRect);
  const clipHeight = rectHeight(clipRect);
  if (!(cellHeight > 0) || clipHeight <= cellHeight * 2) {
    return false;
  }
  return Math.abs(clipRect.left - cellRect.left) <= 2 && Math.abs(clipRect.right - cellRect.right) <= 2;
}

function isStronglyVerticalTextRect(
  rect: BrowserRenderedCellProbeRect,
): boolean {
  return rectHeight(rect) > rectWidth(rect) * 1.5;
}

export function buildCellMatchRegions(
  cell: BrowserRenderedCellProbe,
): BrowserRenderedCellProbeRect[] {
  const primaryRegion = pickCellMatchRegion(cell);
  const regions: BrowserRenderedCellProbeRect[] = [];
  const cellRect = cell.rect ?? null;
  const transposeOverflowCell = isLikelyTransposeOverflowCell(cell);
  if (primaryRegion) {
    regions.push(primaryRegion);
  }

  // Some merged/transposed cells expose a narrow lineBoxRect for the restart row,
  // while the actual rendered text sits deeper inside the larger clipRect band.
  if (
    cell.clipRect
    && primaryRegion
    && isMatchRegionMateriallyBroader(cell.clipRect, primaryRegion)
    && (
      isCellSaneMatchRegion(cellRect, cell.clipRect)
      || transposeOverflowCell
    )
  ) {
    pushUniqueMatchRegion(regions, cell.clipRect);
  }

  if (isCellSaneMatchRegion(cellRect, cell.contentRect)) pushUniqueMatchRegion(regions, cell.contentRect);
  if (isCellSaneMatchRegion(cellRect, cell.lineBoxRect)) pushUniqueMatchRegion(regions, cell.lineBoxRect);
  if (isCellSaneMatchRegion(cellRect, cell.rect)) pushUniqueMatchRegion(regions, cell.rect);
  if (isCellSaneMatchRegion(cellRect, cell.clipRect)) pushUniqueMatchRegion(regions, cell.clipRect);
  if (transposeOverflowCell) {
    pushUniqueMatchRegion(regions, cell.lineBoxRect);
    pushUniqueMatchRegion(regions, cell.contentRect);
  }

  return regions;
}

export function matchRenderedTextCandidatesForCell(
  candidates: BrowserRenderedTextCandidate[],
  cell: BrowserRenderedCellProbe,
  tolerance = 0.5,
): RenderedCellRect {
  const digestMatchedCandidates = cell.textDigest
    ? candidates.filter((candidate) => candidate.textDigest === cell.textDigest)
    : [];
  const candidatePool = digestMatchedCandidates.length > 0 ? digestMatchedCandidates : candidates;
  const recoveryMode = cell.hasVisibleText === false;
  const searchRegions = recoveryMode
    ? [cell.rect ?? pickCellMatchRegion(cell)].filter((region): region is BrowserRenderedCellProbeRect => region !== null)
    : buildCellMatchRegions(cell);
  let bestMatch: RenderedCellRect = null;
  let bestArea = 0;
  for (const region of searchRegions) {
    const match = unionMatchingTextCandidates(candidatePool, region, tolerance);
    if (!match) {
      continue;
    }
    const matchArea = Math.max(0, (match.right - match.left) * (match.bottom - match.top));
    if (!bestMatch) {
      bestMatch = match;
      bestArea = matchArea;
      continue;
    }
    const requiredGain = Math.max(16, bestArea * 0.2);
    if (matchArea > bestArea + requiredGain) {
      bestMatch = match;
      bestArea = matchArea;
    }
  }
  if (recoveryMode) {
    return bestMatch && isStronglyVerticalTextRect(bestMatch) ? bestMatch : null;
  }
  if (!bestMatch && digestMatchedCandidates.length > 0) {
    return {
      left: Math.min(...digestMatchedCandidates.map((candidate) => candidate.bbox.left)),
      top: Math.min(...digestMatchedCandidates.map((candidate) => candidate.bbox.top)),
      right: Math.max(...digestMatchedCandidates.map((candidate) => candidate.bbox.right)),
      bottom: Math.max(...digestMatchedCandidates.map((candidate) => candidate.bbox.bottom)),
    };
  }
  return bestMatch;
}

export function matchRenderedTextCandidateForLine(
  candidates: BrowserRenderedTextCandidate[],
  line: {
    rect: BrowserRenderedCellProbeRect;
    textDigest?: string;
    leadingTrimmedTextDigest?: string;
  },
  tolerance = 1,
): RenderedCellRect {
  if (!line.textDigest && !line.leadingTrimmedTextDigest) {
    return null;
  }
  const digestMatches = line.textDigest
    ? candidates.filter((candidate) => candidate.textDigest === line.textDigest)
    : [];
  const leadingTrimmedMatches = (
    digestMatches.length === 0
    && line.leadingTrimmedTextDigest
  )
    ? candidates.filter((candidate) => candidate.leadingTrimmedTextDigest === line.leadingTrimmedTextDigest)
    : [];
  const candidatePool = digestMatches.length > 0
    ? digestMatches
    : leadingTrimmedMatches.length > 0
      ? leadingTrimmedMatches
      : candidates;
  const matchedBounds = unionMatchingTextCandidates(candidatePool, line.rect, tolerance);
  if (matchedBounds) {
    return matchedBounds;
  }
  if (digestMatches.length === 1) {
    return digestMatches[0]!.bbox;
  }
  if (leadingTrimmedMatches.length === 1) {
    return leadingTrimmedMatches[0]!.bbox;
  }
  return pickNearestTextCandidateToRegion(candidatePool, line.rect)?.bbox ?? null;
}

function shiftRenderedTextRect(
  rect: BrowserRenderedTextRect,
  deltaY: number,
): BrowserRenderedTextRect {
  const round2 = (value: number): number => Math.round(value * 100) / 100;
  const top = round2(rect.top - deltaY);
  const bottom = round2(rect.bottom - deltaY);
  return {
    left: rect.left,
    top,
    right: rect.right,
    bottom,
    centerX: rect.centerX,
    centerY: round2((top + bottom) / 2),
  };
}

function median(values: number[]): number | null {
  if (values.length === 0) {
    return null;
  }
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    return sorted[middle]!;
  }
  return (sorted[middle - 1]! + sorted[middle]!) / 2;
}

function inferPageTextCandidateYOffset(
  pageConfig: BrowserRenderedCellProbePage,
  textCandidates: BrowserRenderedTextCandidate[],
): number | null {
  const deltas: number[] = [];
  const tableHosts = Array.isArray(pageConfig?.tableHosts) ? pageConfig.tableHosts : [];
  for (const host of tableHosts) {
    const cells = Array.isArray(host?.cells) ? host.cells : [];
    for (const cell of cells) {
      if (!cell?.textDigest) {
        continue;
      }
      const anchorRegion = cell.lineBoxRect ?? cell.contentRect;
      if (!anchorRegion) {
        continue;
      }
      const digestMatches = textCandidates.filter((candidate) => candidate.textDigest === cell.textDigest);
      if (digestMatches.length !== 1) {
        continue;
      }
      const candidateBounds = unionCandidateGlyphRects(digestMatches[0]!.glyphRects) ?? digestMatches[0]!.bbox;
      deltas.push(candidateBounds.top - anchorRegion.top);
    }
  }

  const inferred = median(deltas);
  if (inferred === null || Math.abs(inferred) < 100) {
    return null;
  }

  const clustered = deltas.filter((delta) => Math.abs(delta - inferred) <= 4);
  if (clustered.length < 3 || clustered.length < Math.ceil(deltas.length * 0.6)) {
    return null;
  }

  return median(clustered);
}

export function normalizePageTextCandidatesToPageLocal(
  pageConfig: BrowserRenderedCellProbePage,
  textCandidates: BrowserRenderedTextCandidate[],
): BrowserRenderedTextCandidate[] {
  const deltaY = inferPageTextCandidateYOffset(pageConfig, textCandidates);
  if (deltaY === null) {
    return textCandidates;
  }
  return textCandidates.map((candidate) => ({
    ...candidate,
    bbox: shiftRenderedTextRect(candidate.bbox, deltaY),
    glyphRects: candidate.glyphRects.map((glyphRect) => shiftRenderedTextRect(glyphRect, deltaY)),
  }));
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
  if (!text) {
    return undefined;
  }
  return fnv1a32(text);
}

function normalizeVisibleText(text: string): string {
  return text.replace(/[\b\r\n\u0001\u00f7]/g, "");
}

function normalizeLeadingVisibleText(text: string): string {
  return normalizeVisibleText(text).replace(/^[ \t\u00a0\u3000]+/u, "");
}

function buildLeadingTrimmedTextDigest(text: string): string | undefined {
  return buildTextDigest(normalizeLeadingVisibleText(text));
}

export function unionMatchingTextRects(
  textRects: BrowserRenderedTextRect[],
  region: BrowserRenderedCellProbeRect | null,
  tolerance = 0.5,
): RenderedCellRect {
  if (!region) {
    return null;
  }
  const centerMatches = textRects.filter((textRect) =>
    textRect.centerX >= region.left - tolerance
    && textRect.centerX <= region.right + tolerance
    && textRect.centerY >= region.top - tolerance
    && textRect.centerY <= region.bottom + tolerance
  );
  const hasSubstantialOverlap = (textRect: BrowserRenderedTextRect): boolean => {
    const overlapLeft = Math.max(textRect.left, region.left - tolerance);
    const overlapTop = Math.max(textRect.top, region.top - tolerance);
    const overlapRight = Math.min(textRect.right, region.right + tolerance);
    const overlapBottom = Math.min(textRect.bottom, region.bottom + tolerance);
    const overlapWidth = overlapRight - overlapLeft;
    const overlapHeight = overlapBottom - overlapTop;
    if (!(overlapWidth > 0) || !(overlapHeight > 0)) {
      return false;
    }
    const textArea = (textRect.right - textRect.left) * (textRect.bottom - textRect.top);
    if (!(textArea > 0)) {
      return false;
    }
    return (overlapWidth * overlapHeight) / textArea >= 0.3;
  };
  const matches = centerMatches.length > 0
    ? centerMatches
    : textRects.filter(hasSubstantialOverlap);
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

function unionCandidateGlyphRects(
  glyphRects: BrowserRenderedTextRect[],
  round2 = (value: number): number => Math.round(value * 100) / 100,
): BrowserRenderedTextRect | null {
  if (glyphRects.length === 0) {
    return null;
  }
  const left = round2(Math.min(...glyphRects.map((rect) => rect.left)));
  const top = round2(Math.min(...glyphRects.map((rect) => rect.top)));
  const right = round2(Math.max(...glyphRects.map((rect) => rect.right)));
  const bottom = round2(Math.max(...glyphRects.map((rect) => rect.bottom)));
  return {
    left,
    top,
    right,
    bottom,
    centerX: round2((left + right) / 2),
    centerY: round2((top + bottom) / 2),
  };
}

function rectWidth(rect: BrowserRenderedCellProbeRect): number {
  return rect.right - rect.left;
}

function rectHeight(rect: BrowserRenderedCellProbeRect): number {
  return rect.bottom - rect.top;
}

function isRectMuchLargerThanRegion(
  rect: BrowserRenderedCellProbeRect,
  region: BrowserRenderedCellProbeRect,
): boolean {
  const regionWidth = rectWidth(region);
  const regionHeight = rectHeight(region);
  return (
    rectWidth(rect) > regionWidth + Math.max(4, regionWidth * 0.35)
    || rectHeight(rect) > regionHeight + Math.max(4, regionHeight * 0.35)
  );
}

function rectOverlapRatio(
  rect: BrowserRenderedCellProbeRect,
  region: BrowserRenderedCellProbeRect,
  tolerance = 0.5,
): number {
  const overlapLeft = Math.max(rect.left, region.left - tolerance);
  const overlapTop = Math.max(rect.top, region.top - tolerance);
  const overlapRight = Math.min(rect.right, region.right + tolerance);
  const overlapBottom = Math.min(rect.bottom, region.bottom + tolerance);
  const overlapWidth = overlapRight - overlapLeft;
  const overlapHeight = overlapBottom - overlapTop;
  if (!(overlapWidth > 0) || !(overlapHeight > 0)) {
    return 0;
  }
  const rectArea = (rect.right - rect.left) * (rect.bottom - rect.top);
  if (!(rectArea > 0)) {
    return 0;
  }
  return (overlapWidth * overlapHeight) / rectArea;
}

function isRectCenterInside(
  rect: BrowserRenderedTextRect,
  region: BrowserRenderedCellProbeRect,
  tolerance = 0.5,
): boolean {
  return (
    rect.centerX >= region.left - tolerance
    && rect.centerX <= region.right + tolerance
    && rect.centerY >= region.top - tolerance
    && rect.centerY <= region.bottom + tolerance
  );
}

function pickCandidateBoundsWithinRegion(
  candidate: BrowserRenderedTextCandidate,
  region: BrowserRenderedCellProbeRect,
  tolerance = 0.5,
): BrowserRenderedCellProbeRect {
  const candidateGlyphUnion = unionCandidateGlyphRects(candidate.glyphRects) ?? candidate.bbox;
  if (candidate.glyphRects.length === 0) {
    return candidateGlyphUnion;
  }
  const matchingGlyphRects = candidate.glyphRects.filter((glyphRect) =>
    isRectCenterInside(glyphRect, region, tolerance)
    || rectOverlapRatio(glyphRect, region, tolerance) >= 0.25
  );
  const matchingGlyphUnion = unionCandidateGlyphRects(matchingGlyphRects);
  if (
    matchingGlyphUnion
    && isRectMuchLargerThanRegion(candidateGlyphUnion, region)
    && rectOverlapRatio(matchingGlyphUnion, region, tolerance) >= 0.5
  ) {
    return matchingGlyphUnion;
  }
  return candidateGlyphUnion;
}

export function unionMatchingTextCandidates(
  candidates: BrowserRenderedTextCandidate[],
  region: BrowserRenderedCellProbeRect | null,
  tolerance = 0.5,
): RenderedCellRect {
  if (!region) {
    return null;
  }
  const matches = candidates.filter((candidate) => {
    if (isRectCenterInside(candidate.bbox, region, tolerance)) {
      return true;
    }
    const overlapRatio = rectOverlapRatio(candidate.bbox, region, tolerance);
    if (overlapRatio >= 0.25) {
      return true;
    }
    if (candidate.glyphRects.length === 0) {
      return overlapRatio >= 0.15;
    }
    const matchingGlyphRects = candidate.glyphRects.filter((glyphRect) =>
      isRectCenterInside(glyphRect, region, tolerance)
      || rectOverlapRatio(glyphRect, region, tolerance) >= 0.25
    );
    const matchingGlyphUnion = unionCandidateGlyphRects(matchingGlyphRects);
    if (
      matchingGlyphUnion
      && isRectMuchLargerThanRegion(unionCandidateGlyphRects(candidate.glyphRects) ?? candidate.bbox, region)
      && rectOverlapRatio(matchingGlyphUnion, region, tolerance) >= 0.5
    ) {
      return true;
    }
    const matchedGlyphCount = candidate.glyphRects.filter((glyphRect) =>
      isRectCenterInside(glyphRect, region, tolerance)
    ).length;
    return overlapRatio >= 0.15 && matchedGlyphCount / candidate.glyphRects.length >= 0.5;
  });
  if (matches.length > 0) {
    return {
      left: Math.min(...matches.map((candidate) => pickCandidateBoundsWithinRegion(candidate, region, tolerance).left)),
      top: Math.min(...matches.map((candidate) => pickCandidateBoundsWithinRegion(candidate, region, tolerance).top)),
      right: Math.max(...matches.map((candidate) => pickCandidateBoundsWithinRegion(candidate, region, tolerance).right)),
      bottom: Math.max(...matches.map((candidate) => pickCandidateBoundsWithinRegion(candidate, region, tolerance).bottom)),
    };
  }
  return unionMatchingTextRects(
    candidates.flatMap((candidate) => candidate.glyphRects.length > 0 ? candidate.glyphRects : [candidate.bbox]),
    region,
    tolerance,
  );
}

function captureTextRectsFromSvgPage(svg: BrowserRenderedSvgPage): BrowserRenderedTextRect[] {
  const round2 = (value: number): number => Math.round(value * 100) / 100;
  const textNodes = Array.from(svg.querySelectorAll("text"));
  return textNodes.flatMap((node) => captureTextRectsFromTextNode(node, round2));
}

function captureTextCandidatesFromSvgPage(svg: BrowserRenderedSvgPage): BrowserRenderedTextCandidate[] {
  const round2 = (value: number): number => Math.round(value * 100) / 100;
  const textNodes = Array.from(svg.querySelectorAll("text"));
  return textNodes.flatMap((node) => {
    try {
      const textNode = node as SVGGraphicsElement & SVGTextContentElement;
      const ctm = normalizeToSvgUserSpace(
        textNode.getCTM?.() as BrowserRenderedMatrixLike | null | undefined,
        textNode.ownerSVGElement?.getCTM?.() as BrowserRenderedMatrixLike | null | undefined,
      );
      if (!ctm) {
        return [];
      }
      const glyphRects = captureTextRectsFromTextNode(node, round2);
      const bbox = rectToRenderedTextRect(textNode.getBBox(), ctm, round2);
      if (!bbox) {
        return [];
      }
      return [{
        bbox,
        glyphRects,
        textDigest: buildTextDigest(normalizeVisibleText(textNode.textContent ?? "")),
        leadingTrimmedTextDigest: buildLeadingTrimmedTextDigest(textNode.textContent ?? ""),
      }];
    } catch {
      return [];
    }
  });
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

function isBlackBorderStroke(stroke: string | null): boolean {
  const normalized = stroke?.trim().toLowerCase().replace(/\s+/g, "");
  return normalized === "#000" || normalized === "#000000" || normalized === "black" || normalized === "rgb(0,0,0)";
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
  const anchorTolerance = 1.5;
  const elements = Array.from(svg.querySelectorAll("path[stroke], line[stroke]"))
    .filter((element) => isBlackBorderStroke(element.getAttribute("stroke")));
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
      const cross = findApproxAnchor(
        anchors.horizontal,
        Math.round(((start.y + end.y) / 2) * 100) / 100,
        anchorTolerance,
      );
      if (cross == null) {
        continue;
      }
      const rawStart = Math.round(Math.min(start.x, end.x) * 100) / 100;
      const rawEnd = Math.round(Math.max(start.x, end.x) * 100) / 100;
      const segStart = findApproxAnchor(anchors.vertical, rawStart, anchorTolerance) ?? rawStart;
      const segEnd = findApproxAnchor(anchors.vertical, rawEnd, anchorTolerance) ?? rawEnd;
      // WPS emits 6px bridge paths that visually seal merged-cell seams.
      if (segEnd - segStart < MIN_RENDERED_TABLE_BORDER_SEGMENT_LENGTH) {
        continue;
      }
      pushBorderSegment(segments, seen, "horizontal", segStart, segEnd, cross);
      continue;
    }

    if (nearlyEqual(start.x, end.x, 0.6)) {
      const cross = findApproxAnchor(
        anchors.vertical,
        Math.round(((start.x + end.x) / 2) * 100) / 100,
        anchorTolerance,
      );
      if (cross == null) {
        continue;
      }
      const rawStart = Math.round(Math.min(start.y, end.y) * 100) / 100;
      const rawEnd = Math.round(Math.max(start.y, end.y) * 100) / 100;
      const segStart = findApproxAnchor(anchors.horizontal, rawStart, anchorTolerance) ?? rawStart;
      const segEnd = findApproxAnchor(anchors.horizontal, rawEnd, anchorTolerance) ?? rawEnd;
      if (segEnd - segStart < MIN_RENDERED_TABLE_BORDER_SEGMENT_LENGTH) {
        continue;
      }
      pushBorderSegment(segments, seen, "vertical", segStart, segEnd, cross);
    }
  }
  return segments.length > 0 ? segments.sort(compareBorderSegments) : undefined;
}

function identityBorderMatrix(): BrowserRenderedMatrixLike {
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
    return identityBorderMatrix();
  }
  const commandPattern = /([a-zA-Z]+)\(([^)]*)\)/g;
  let matrix = identityBorderMatrix();
  let match: RegExpExecArray | null;
  while ((match = commandPattern.exec(transform))) {
    const command = match[1]?.toLowerCase();
    const values = parseTransformNumbers(match[2] ?? "");
    let nextMatrix = identityBorderMatrix();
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
    x: round2Border(matrix.a * x + matrix.c * y + matrix.e),
    y: round2Border(matrix.b * x + matrix.d * y + matrix.f),
  };
}

function isElementNode(node: Node | null | undefined): node is Element {
  return !!node && typeof node === "object" && node.nodeType === 1;
}

function getLowerTagName(element: Element): string {
  return element.tagName.toLowerCase();
}

function isSkippedOfflineTableBorderAncestor(element: Element): boolean {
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

function captureBorderSegmentsFromSvgDocument(
  root: Element,
  page: GeometryPage,
): GeometryBorderSegment[] | undefined {
  if (!page.tableHosts?.length) {
    return undefined;
  }
  const anchors = buildTableBorderAnchorSet(page);
  const segments: GeometryBorderSegment[] = [];
  const seen = new Set<string>();
  const anchorTolerance = 1.5;

  function visit(element: Element, inheritedMatrix: BrowserRenderedMatrixLike): void {
    const currentMatrix = multiplyMatrices(
      inheritedMatrix,
      parseTransformAttribute(element.getAttribute("transform")),
    );
    const tagName = getLowerTagName(element);
    if (
      !isSkippedOfflineTableBorderAncestor(element)
      && isBlackBorderStroke(element.getAttribute("stroke"))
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
          const cross = findApproxAnchor(
            anchors.horizontal,
            round2Border((start.y + end.y) / 2),
            anchorTolerance,
          );
          if (cross != null) {
            const rawStart = round2Border(Math.min(start.x, end.x));
            const rawEnd = round2Border(Math.max(start.x, end.x));
            const segStart = findApproxAnchor(anchors.vertical, rawStart, anchorTolerance) ?? rawStart;
            const segEnd = findApproxAnchor(anchors.vertical, rawEnd, anchorTolerance) ?? rawEnd;
            if (segEnd - segStart >= MIN_RENDERED_TABLE_BORDER_SEGMENT_LENGTH) {
              pushBorderSegment(segments, seen, "horizontal", segStart, segEnd, cross);
            }
          }
        } else if (nearlyEqual(start.x, end.x, 0.6)) {
          const cross = findApproxAnchor(
            anchors.vertical,
            round2Border((start.x + end.x) / 2),
            anchorTolerance,
          );
          if (cross != null) {
            const rawStart = round2Border(Math.min(start.y, end.y));
            const rawEnd = round2Border(Math.max(start.y, end.y));
            const segStart = findApproxAnchor(anchors.horizontal, rawStart, anchorTolerance) ?? rawStart;
            const segEnd = findApproxAnchor(anchors.horizontal, rawEnd, anchorTolerance) ?? rawEnd;
            if (segEnd - segStart >= MIN_RENDERED_TABLE_BORDER_SEGMENT_LENGTH) {
              pushBorderSegment(segments, seen, "vertical", segStart, segEnd, cross);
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

  visit(root, identityBorderMatrix());
  return segments.length > 0 ? segments.sort(compareBorderSegments) : undefined;
}

export function captureTableBorderSegmentsFromSvgMarkup(
  svgMarkup: string,
  page: GeometryPage,
): GeometryBorderSegment[] | undefined {
  if (typeof svgMarkup !== "string" || svgMarkup.trim().length === 0) {
    return undefined;
  }
  const document = new DOMParser().parseFromString(svgMarkup, "image/svg+xml");
  const root = document.documentElement;
  if (!root || root.tagName.toLowerCase() !== "svg") {
    return undefined;
  }
  return captureBorderSegmentsFromSvgDocument(root, page);
}

function getCanvasUnitTop(unit: Element): number | null {
  const inlineTop = (unit as HTMLElement).style?.top || globalThis.getComputedStyle?.(unit)?.top || "";
  const parsed = Number.parseFloat(inlineTop);
  if (Number.isFinite(parsed)) {
    return parsed;
  }
  return null;
}

function getFallbackVirtualPageScrollTop(
  workspace: BrowserRenderedScrollable | null,
  pageIndex: number,
  pageCount: number,
): number | null {
  if (!workspace || pageCount <= 1) {
    return null;
  }
  const clientHeight = typeof workspace.clientHeight === "number" ? workspace.clientHeight : 0;
  const scrollHeight = typeof workspace.scrollHeight === "number" ? workspace.scrollHeight : 0;
  const maxScrollTop = Math.max(0, scrollHeight - clientHeight);
  if (!(maxScrollTop > 0)) {
    return null;
  }
  return (maxScrollTop * pageIndex) / (pageCount - 1);
}

export function advanceVirtualizedCaptureStabilityState<T>(
  state: VirtualizedCaptureStabilityState<T>,
  nextValue: T,
  nextScore: number,
  signature: string,
  pending: boolean,
): VirtualizedCaptureStabilityState<T> {
  const bestValue = nextScore > state.bestScore ? nextValue : state.bestValue;
  const bestScore = Math.max(state.bestScore, nextScore);
  if (pending) {
    return {
      bestValue,
      bestScore,
      lastSignature: null,
      readyStableRepeats: 0,
      readyAttempts: 0,
    };
  }
  const sameSignature = signature === state.lastSignature;
  return {
    bestValue,
    bestScore,
    lastSignature: signature,
    readyStableRepeats: sameSignature ? state.readyStableRepeats + 1 : 0,
    readyAttempts: state.readyAttempts + 1,
  };
}

export function isVirtualizedCaptureSettled(
  state: VirtualizedCaptureStabilityState<unknown>,
  options: {
    minReadyAttempts?: number;
    stableRepeats?: number;
    emptyReadyAttempts?: number;
  } = {},
): boolean {
  const minReadyAttempts = options.minReadyAttempts ?? 2;
  const stableRepeats = options.stableRepeats ?? 2;
  const emptyReadyAttempts = options.emptyReadyAttempts ?? 4;
  if (state.bestScore === 0 && state.readyAttempts >= emptyReadyAttempts) {
    return true;
  }
  return state.readyAttempts >= minReadyAttempts && state.readyStableRepeats >= stableRepeats;
}

async function captureVirtualizedTextCandidatesByPage(
  pageCount: number,
): Promise<BrowserRenderedTextCandidate[][]> {
  const workspace = globalThis.document?.getElementById?.("workspace") as BrowserRenderedScrollable | null;
  const originalScrollTop = typeof workspace?.scrollTop === "number" ? workspace.scrollTop : null;
  const results: BrowserRenderedTextCandidate[][] = [];
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  try {
    for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
      const units = Array.from(globalThis.document?.querySelectorAll?.(".canvas-unit") ?? []);
      const unit = units[pageIndex] as Element | undefined;
      const targetTop = unit
        ? getCanvasUnitTop(unit)
        : getFallbackVirtualPageScrollTop(workspace, pageIndex, pageCount);
      if (workspace && targetTop != null) {
        workspace.scrollTop = unit ? Math.max(0, targetTop - 24) : Math.max(0, targetTop);
        workspace.dispatchEvent(new Event("scroll", { bubbles: true }));
      }

      let pageCandidates: BrowserRenderedTextCandidate[] = [];
      let stabilityState: VirtualizedCaptureStabilityState<BrowserRenderedTextCandidate[]> = {
        bestValue: [],
        bestScore: 0,
        lastSignature: null,
        readyStableRepeats: 0,
        readyAttempts: 0,
      };
      for (let attempt = 0; attempt < 40; attempt += 1) {
        const refreshedUnits = Array.from(globalThis.document?.querySelectorAll?.(".canvas-unit") ?? []);
        const refreshedUnit = refreshedUnits[pageIndex] ?? refreshedUnits[0];
        const svg = refreshedUnit?.querySelector?.("svg.text-page") as BrowserRenderedSvgPage | null;
        pageCandidates = svg ? captureTextCandidatesFromSvgPage(svg) : [];
        const svgTextCount = svg?.querySelectorAll?.("text")?.length ?? 0;
        const pending = !!refreshedUnit?.classList?.contains("doc-pending-canvas-unit");
        stabilityState = advanceVirtualizedCaptureStabilityState(
          stabilityState,
          pageCandidates,
          pageCandidates.length,
          `${pageCandidates.length}:${svgTextCount}`,
          pending,
        );
        if (isVirtualizedCaptureSettled(stabilityState)) {
          break;
        }
        await sleep(100);
      }
      results.push(stabilityState.bestScore > 0 ? stabilityState.bestValue : pageCandidates);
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
      const targetTop = unit
        ? getCanvasUnitTop(unit)
        : getFallbackVirtualPageScrollTop(workspace, pageIndex, pages.length);
      if (workspace && targetTop != null) {
        workspace.scrollTop = unit ? Math.max(0, targetTop - 24) : Math.max(0, targetTop);
        workspace.dispatchEvent(new Event("scroll", { bubbles: true }));
      }

      let pageSegments: GeometryBorderSegment[] | undefined;
      let stabilityState: VirtualizedCaptureStabilityState<GeometryBorderSegment[] | undefined> = {
        bestValue: undefined,
        bestScore: 0,
        lastSignature: null,
        readyStableRepeats: 0,
        readyAttempts: 0,
      };
      for (let attempt = 0; attempt < 40; attempt += 1) {
        const refreshedUnits = Array.from(globalThis.document?.querySelectorAll?.(".canvas-unit") ?? []);
        const refreshedUnit = refreshedUnits[pageIndex] ?? refreshedUnits[0];
        const svg = refreshedUnit?.querySelector?.("svg.text-page") as BrowserRenderedSvgPage | null;
        pageSegments = captureBorderSegmentsFromSvgPage(svg, pages[pageIndex]!);
        const svgTextCount = svg?.querySelectorAll?.("text")?.length ?? 0;
        const pending = !!refreshedUnit?.classList?.contains("doc-pending-canvas-unit");
        stabilityState = advanceVirtualizedCaptureStabilityState(
          stabilityState,
          pageSegments,
          pageSegments?.length ?? 0,
          `${pageSegments?.length ?? 0}:${svgTextCount}`,
          pending,
        );
        if (isVirtualizedCaptureSettled(stabilityState)) {
          break;
        }
        await sleep(100);
      }
      results.push(stabilityState.bestScore > 0 ? stabilityState.bestValue : pageSegments);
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
  const textCandidatesByPage = hasVirtualizedPendingPages
    ? await captureVirtualizedTextCandidatesByPage(pageConfigs.length)
    : svgPages.map((svg) => captureTextCandidatesFromSvgPage(svg as BrowserRenderedSvgPage));

  return pageConfigs.map((pageConfig, pageIndex) => {
    const textCandidates = normalizePageTextCandidatesToPageLocal(
      pageConfig,
      textCandidatesByPage[pageIndex] ?? [],
    );
    const tableHosts = Array.isArray(pageConfig?.tableHosts) ? pageConfig.tableHosts : [];
    return tableHosts.map((host) => {
      const cells = Array.isArray(host?.cells) ? host.cells : [];
      return cells.map((cell) => {
        const rect = matchRenderedTextCandidatesForCell(textCandidates, cell);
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

async function captureRenderedLineRectsInPage(
  pageConfigs: BrowserRenderedCellProbePage[],
): Promise<BrowserRenderedLineRects> {
  const svgPages = Array.from(globalThis.document?.querySelectorAll?.("svg.text-page") ?? []);
  const hasVirtualizedPendingPages =
    Array.from(globalThis.document?.querySelectorAll?.(".canvas-unit.doc-pending-canvas-unit") ?? []).length > 0
    && !!globalThis.document?.getElementById?.("workspace");
  const textCandidatesByPage = hasVirtualizedPendingPages
    ? await captureVirtualizedTextCandidatesByPage(pageConfigs.length)
    : svgPages.map((svg) => captureTextCandidatesFromSvgPage(svg as BrowserRenderedSvgPage));
  const round2 = (value: number): number => Math.round(value * 100) / 100;

  return pageConfigs.map((pageConfig, pageIndex) => {
    const textCandidates = normalizePageTextCandidatesToPageLocal(
      pageConfig,
      textCandidatesByPage[pageIndex] ?? [],
    );
    return (pageConfig.lines ?? []).map((line) => {
      const rect = matchRenderedTextCandidateForLine(textCandidates, line);
      return rect
        ? {
            left: round2(rect.left),
            top: round2(rect.top),
            right: round2(rect.right),
            bottom: round2(rect.bottom),
          }
        : undefined;
    });
  });
}

export function buildRenderedTableCellRectEvalExpression(
  pages: GeometryPage[],
): string {
  const pageConfigs: BrowserRenderedCellProbePage[] = pages.map((page) => ({
    lines: page.lines.map((line) => ({
      rect: line.rect,
      textDigest: line.layoutType === "TableLine" ? undefined : line.textDigest,
      leadingTrimmedTextDigest: line.layoutType === "TableLine"
        ? undefined
        : buildLeadingTrimmedTextDigest(
            line.glyphGroups?.map((group) => group.text ?? "").join("") ?? "",
          ),
    })),
    tableHosts: page.tableHosts?.map((host) => ({
      cells: host.cells.map((cell) => ({
        rect: cell.rect,
        clipRect: cell.clipRect,
        lineBoxRect: cell.lineBoxRect,
        contentRect: cell.contentRect,
        hasVisibleText: cell.hasVisibleText,
        textDigest: cell.textDigest,
      })),
    })),
  }));
  return `(() => {
    const pickCellMatchRegion = ${pickCellMatchRegion.toString()};
    const isCellSaneMatchRegion = ${isCellSaneMatchRegion.toString()};
    const areProbeRectsNearlyEqual = ${areProbeRectsNearlyEqual.toString()};
    const pushUniqueMatchRegion = ${pushUniqueMatchRegion.toString()};
    const unionMatchingTextRects = ${unionMatchingTextRects.toString()};
    const unionCandidateGlyphRects = ${unionCandidateGlyphRects.toString()};
    const rectWidth = ${rectWidth.toString()};
    const rectHeight = ${rectHeight.toString()};
    const isMatchRegionMateriallyBroader = ${isMatchRegionMateriallyBroader.toString()};
    const isLikelyTransposeOverflowCell = ${isLikelyTransposeOverflowCell.toString()};
    const isStronglyVerticalTextRect = ${isStronglyVerticalTextRect.toString()};
    const buildCellMatchRegions = ${buildCellMatchRegions.toString()};
    const isRectMuchLargerThanRegion = ${isRectMuchLargerThanRegion.toString()};
    const rectOverlapRatio = ${rectOverlapRatio.toString()};
    const isRectCenterInside = ${isRectCenterInside.toString()};
    const pickCandidateBoundsWithinRegion = ${pickCandidateBoundsWithinRegion.toString()};
    const unionMatchingTextCandidates = ${unionMatchingTextCandidates.toString()};
    const matchRenderedTextCandidatesForCell = ${matchRenderedTextCandidatesForCell.toString()};
    const shiftRenderedTextRect = ${shiftRenderedTextRect.toString()};
    const median = ${median.toString()};
    const inferPageTextCandidateYOffset = ${inferPageTextCandidateYOffset.toString()};
    const normalizePageTextCandidatesToPageLocal = ${normalizePageTextCandidatesToPageLocal.toString()};
    const fnv1a32 = ${fnv1a32.toString()};
    const buildTextDigest = ${buildTextDigest.toString()};
    const normalizeVisibleText = ${normalizeVisibleText.toString()};
    const isVisibleTextChar = ${isVisibleTextChar.toString()};
    const rectToRenderedTextRect = ${rectToRenderedTextRect.toString()};
    const multiplyMatrices = ${multiplyMatrices.toString()};
    const invertMatrix = ${invertMatrix.toString()};
    const normalizeToSvgUserSpace = ${normalizeToSvgUserSpace.toString()};
    const captureTextRectsFromTextNode = ${captureTextRectsFromTextNode.toString()};
    const captureTextRectsFromSvgPage = ${captureTextRectsFromSvgPage.toString()};
    const captureTextCandidatesFromSvgPage = ${captureTextCandidatesFromSvgPage.toString()};
    const getCanvasUnitTop = ${getCanvasUnitTop.toString()};
    const advanceVirtualizedCaptureStabilityState = ${advanceVirtualizedCaptureStabilityState.toString()};
    const isVirtualizedCaptureSettled = ${isVirtualizedCaptureSettled.toString()};
    const captureVirtualizedTextCandidatesByPage = ${captureVirtualizedTextCandidatesByPage.toString()};
    const pickNearestTextCandidateToRegion = ${pickNearestTextCandidateToRegion.toString()};
    const matchRenderedTextCandidateForLine = ${matchRenderedTextCandidateForLine.toString()};
    const captureRenderedLineRectsInPage = ${captureRenderedLineRectsInPage.toString()};
    const captureRenderedTableCellRectsInPage = ${captureRenderedTableCellRectsInPage.toString()};
    return Promise.all([
      captureRenderedLineRectsInPage(${JSON.stringify(pageConfigs)}),
      captureRenderedTableCellRectsInPage(${JSON.stringify(pageConfigs)}),
    ]).then(([lineRects, tableCellRects]) => ({ lineRects, tableCellRects }));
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
    const MIN_RENDERED_TABLE_BORDER_SEGMENT_LENGTH = ${MIN_RENDERED_TABLE_BORDER_SEGMENT_LENGTH};
    const compareBorderSegments = ${compareBorderSegments.toString()};
    const nearlyEqual = ${nearlyEqual.toString()};
    const addApproxUnique = ${addApproxUnique.toString()};
    const findApproxAnchor = ${findApproxAnchor.toString()};
    const buildTableBorderAnchorSet = ${buildTableBorderAnchorSet.toString()};
    const parseSimpleSvgPathSegment = ${parseSimpleSvgPathSegment.toString()};
    const transformSvgPoint = ${transformSvgPoint.toString()};
    const normalizeBorderSegment = ${normalizeBorderSegment.toString()};
    const pushBorderSegment = ${pushBorderSegment.toString()};
    const isBlackBorderStroke = ${isBlackBorderStroke.toString()};
    const multiplyMatrices = ${multiplyMatrices.toString()};
    const invertMatrix = ${invertMatrix.toString()};
    const normalizeToSvgUserSpace = ${normalizeToSvgUserSpace.toString()};
    const captureBorderSegmentsFromSvgPage = ${captureBorderSegmentsFromSvgPage.toString()};
    const getCanvasUnitTop = ${getCanvasUnitTop.toString()};
    const advanceVirtualizedCaptureStabilityState = ${advanceVirtualizedCaptureStabilityState.toString()};
    const isVirtualizedCaptureSettled = ${isVirtualizedCaptureSettled.toString()};
    const captureVirtualizedTableBorderSegmentsByPage = ${captureVirtualizedTableBorderSegmentsByPage.toString()};
    const captureRenderedTableBorderSegmentsInPage = ${captureRenderedTableBorderSegmentsInPage.toString()};
    return captureRenderedTableBorderSegmentsInPage(${JSON.stringify(pages)});
  })()`;
}

export function mergeRenderedTableCellRectsIntoSnapshot(
  snapshot: GeometrySnapshot,
  renderedRects:
    | BrowserRenderedTableCellRects
    | BrowserRenderedCaptureBundle,
): GeometrySnapshot {
  const [lineRects, tableCellRects] = "tableCellRects" in renderedRects
    ? [renderedRects.lineRects, renderedRects.tableCellRects]
    : [[], renderedRects];
  snapshot.pages.forEach((page, pageIndex) => {
    const pageLineRects = lineRects[pageIndex] ?? [];
    page.lines.forEach((line, lineIndex) => {
      const rect = pageLineRects[lineIndex];
      if (rect) {
        line.renderedTextRect = rect;
      } else {
        delete line.renderedTextRect;
      }
    });
    const pageRects = tableCellRects[pageIndex] ?? [];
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
