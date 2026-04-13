import type { WpsAnchorData } from "../../ooxml/wps/types";
import type { WpsTablePositioning } from "../../ooxml/wps/table-mapper";
import { twipsToPixels } from "../types";

export interface FloatingAnchorRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface FloatingAnchorContext {
  pageWidth: number;
  pageHeight: number;
  marginLeft: number;
  marginRight: number;
  marginTop: number;
  marginBottom: number;
  contentTop?: number;
  contentBottom?: number;
  columnLeft: number;
  columnRight: number;
  actualPageNumber: number;
  paragraphRect?: FloatingAnchorRect;
  lineRect?: FloatingAnchorRect;
  charRect?: FloatingAnchorRect;
}

export interface FloatingAnchorPosition {
  x: number | null;
  y: number | null;
}

const HREL_MARGIN = 0;
const HREL_PAGE = 1;
const HREL_COLUMN = 2;
const HREL_CHARACTER = 3;
const HREL_LEFT_MARGIN = 4;
const HREL_RIGHT_MARGIN = 5;
const HREL_INSIDE_MARGIN = 6;
const HREL_OUTSIDE_MARGIN = 7;

const VREL_MARGIN = 0;
const VREL_PAGE = 1;
const VREL_PARAGRAPH = 2;
const VREL_LINE = 3;
const VREL_TOP_MARGIN = 4;
const VREL_BOTTOM_MARGIN = 5;
const VREL_INSIDE_MARGIN = 6;
const VREL_OUTSIDE_MARGIN = 7;
const WRAP_MODE_NONE = 3;
const WRAP_MODE_SQUARE = 0;
const WRAP_MODE_UNCLAMPED = 7;
const UNSET_PERCENT_RELATIVE_POSITION = -10001;
const DEFAULT_FLOATING_TABLE_WRAP_SIDE = 0;

const TABLE_HREL: Record<string, number> = {
  margin: HREL_MARGIN,
  page: HREL_PAGE,
  column: HREL_COLUMN,
  character: HREL_CHARACTER,
  leftMargin: HREL_LEFT_MARGIN,
  rightMargin: HREL_RIGHT_MARGIN,
  insideMargin: HREL_INSIDE_MARGIN,
  outsideMargin: HREL_OUTSIDE_MARGIN,
};

const TABLE_VREL: Record<string, number> = {
  margin: VREL_MARGIN,
  page: VREL_PAGE,
  paragraph: VREL_PARAGRAPH,
  line: VREL_LINE,
  topMargin: VREL_TOP_MARGIN,
  bottomMargin: VREL_BOTTOM_MARGIN,
  insideMargin: VREL_INSIDE_MARGIN,
  outsideMargin: VREL_OUTSIDE_MARGIN,
};

const TABLE_HORZ_ALIGN: Record<string, number> = {
  left: 1,
  center: 2,
  right: 3,
  inside: 4,
  outside: 5,
};

const TABLE_VERT_ALIGN: Record<string, number> = {
  top: 1,
  center: 2,
  bottom: 3,
  inside: 4,
  outside: 5,
};

function rectFromEdges(left: number, top: number, right: number, bottom: number): FloatingAnchorRect {
  return {
    left,
    top,
    right,
    bottom,
    width: right - left,
    height: bottom - top,
  };
}

export function rectFromBox(left: number, top: number, width: number, height: number): FloatingAnchorRect {
  return rectFromEdges(left, top, left + width, top + height);
}

function getPageRect(context: FloatingAnchorContext): FloatingAnchorRect {
  return rectFromEdges(0, 0, context.pageWidth, context.pageHeight);
}

function getPageCoreRect(context: FloatingAnchorContext): FloatingAnchorRect {
  const top = context.contentTop ?? context.marginTop;
  const bottom = context.contentBottom ?? (context.pageHeight - context.marginBottom);
  return rectFromEdges(
    context.marginLeft,
    top,
    context.pageWidth - context.marginRight,
    bottom,
  );
}

function getColumnRect(context: FloatingAnchorContext): FloatingAnchorRect {
  return rectFromEdges(
    context.columnLeft,
    context.marginTop,
    context.columnRight,
    context.pageHeight - context.marginBottom,
  );
}

function isInsideLeft(context: FloatingAnchorContext): boolean {
  return context.actualPageNumber % 2 !== 0;
}

function isInsideTop(context: FloatingAnchorContext): boolean {
  return context.actualPageNumber % 2 !== 0;
}

function getHorizontalReferenceRect(
  rel: number | undefined,
  context: FloatingAnchorContext,
): FloatingAnchorRect {
  const pageRect = getPageRect(context);
  const pageCoreRect = getPageCoreRect(context);
  const columnRect = getColumnRect(context);

  switch (rel ?? HREL_MARGIN) {
    case HREL_PAGE:
      return pageRect;
    case HREL_COLUMN:
      return columnRect;
    case HREL_CHARACTER:
      return context.charRect ?? columnRect;
    case HREL_LEFT_MARGIN:
      return rectFromEdges(0, 0, context.marginLeft, context.pageHeight);
    case HREL_RIGHT_MARGIN:
      return rectFromEdges(pageCoreRect.right, 0, context.pageWidth, context.pageHeight);
    case HREL_INSIDE_MARGIN:
      return isInsideLeft(context)
        ? rectFromEdges(0, 0, context.marginLeft, context.pageHeight)
        : rectFromEdges(pageCoreRect.right, 0, context.pageWidth, context.pageHeight);
    case HREL_OUTSIDE_MARGIN:
      return isInsideLeft(context)
        ? rectFromEdges(pageCoreRect.right, 0, context.pageWidth, context.pageHeight)
        : rectFromEdges(0, 0, context.marginLeft, context.pageHeight);
    case HREL_MARGIN:
    default:
      return pageCoreRect;
  }
}

function getVerticalReferenceRect(
  rel: number | undefined,
  context: FloatingAnchorContext,
): FloatingAnchorRect | null {
  const pageRect = getPageRect(context);
  const pageCoreRect = getPageCoreRect(context);

  switch (rel ?? VREL_MARGIN) {
    case VREL_PAGE:
      return pageRect;
    case VREL_PARAGRAPH:
      return context.paragraphRect ?? null;
    case VREL_LINE:
      return context.lineRect ?? null;
    case VREL_TOP_MARGIN:
      return rectFromEdges(0, 0, context.pageWidth, context.marginTop);
    case VREL_BOTTOM_MARGIN:
      return rectFromEdges(0, pageCoreRect.bottom, context.pageWidth, context.pageHeight);
    case VREL_INSIDE_MARGIN:
      return isInsideTop(context)
        ? rectFromEdges(0, 0, context.pageWidth, context.marginTop)
        : rectFromEdges(0, pageCoreRect.bottom, context.pageWidth, context.pageHeight);
    case VREL_OUTSIDE_MARGIN:
      return isInsideTop(context)
        ? rectFromEdges(0, pageCoreRect.bottom, context.pageWidth, context.pageHeight)
        : rectFromEdges(0, 0, context.pageWidth, context.marginTop);
    case VREL_MARGIN:
    default:
      return pageCoreRect;
  }
}

function resolveHorizontalAlign(
  rect: FloatingAnchorRect,
  widthPx: number,
  align: number | undefined,
  context: FloatingAnchorContext,
): number | null {
  switch (align ?? 0) {
    case 1:
      return rect.left;
    case 2:
      return (rect.left + rect.right) / 2 - widthPx / 2;
    case 3:
      return rect.right - widthPx;
    case 4:
      return isInsideLeft(context) ? rect.left : rect.right - widthPx;
    case 5:
      return isInsideLeft(context) ? rect.right - widthPx : rect.left;
    default:
      return null;
  }
}

function resolveVerticalAlign(
  rect: FloatingAnchorRect,
  heightPx: number,
  align: number | undefined,
  context: FloatingAnchorContext,
): number | null {
  switch (align ?? 0) {
    case 1:
      return rect.top;
    case 2:
      return (rect.top + rect.bottom) / 2 - heightPx / 2;
    case 3:
      return rect.bottom - heightPx;
    case 4:
      return isInsideTop(context) ? rect.top : rect.bottom - heightPx;
    case 5:
      return isInsideTop(context) ? rect.bottom - heightPx : rect.top;
    default:
      return null;
  }
}

function getFloatingAnchorVerticalOffsetTwips(anchorData: WpsAnchorData | undefined): number {
  const offsetTw = anchorData?.relVertPos ?? 0;
  const wrapMode = anchorData?.wrapMode ?? WRAP_MODE_NONE;
  const vertRel = anchorData?.vertRel ?? VREL_MARGIN;

  // WPS wrap-card flow keeps paragraph/line-relative wrapped objects from
  // rising above the anchor line. Negative offsets still apply for wrap:none
  // and page/margin-relative positioning.
  if (
    wrapMode !== WRAP_MODE_NONE
    && (vertRel === VREL_PARAGRAPH || vertRel === VREL_LINE)
    && offsetTw < 0
  ) {
    return 0;
  }

  return offsetTw;
}

export function getFloatingAnchorVerticalOffsetPx(anchorData: WpsAnchorData | undefined): number {
  return twipsToPixels(getFloatingAnchorVerticalOffsetTwips(anchorData));
}

function resolveRelativeOffsetPx(
  rectSizePx: number,
  pctRelativePos: number | undefined,
  directOffsetPx: number,
): number {
  if (
    typeof pctRelativePos === "number"
    && pctRelativePos !== UNSET_PERCENT_RELATIVE_POSITION
  ) {
    return rectSizePx * pctRelativePos / 1000;
  }
  return directOffsetPx;
}

function shouldClampWrappedAnchor(anchorData: WpsAnchorData | undefined): boolean {
  const wrapMode = anchorData?.wrapMode ?? WRAP_MODE_NONE;
  return wrapMode !== WRAP_MODE_NONE && wrapMode !== WRAP_MODE_UNCLAMPED;
}

function clampToPageBounds(position: number, pageExtent: number, objectExtent: number): number {
  return Math.max(0, Math.min(position, pageExtent - objectExtent));
}

export function resolveFloatingAnchorPosition(
  anchorData: WpsAnchorData | undefined,
  widthPx: number,
  heightPx: number,
  context: FloatingAnchorContext,
): FloatingAnchorPosition {
  const horizontalRect = getHorizontalReferenceRect(anchorData?.horzRel, context);
  const verticalRect = getVerticalReferenceRect(anchorData?.vertRel, context);

  const alignedX = resolveHorizontalAlign(horizontalRect, widthPx, anchorData?.horzAlign, context);
  const alignedY = verticalRect
    ? resolveVerticalAlign(verticalRect, heightPx, anchorData?.vertAlign, context)
    : null;

  const relativeOffsetX = resolveRelativeOffsetPx(
    horizontalRect.width,
    anchorData?.pctRelHorzPos,
    twipsToPixels(anchorData?.relHorzPos ?? 0),
  );
  const x = alignedX ?? (horizontalRect.left + relativeOffsetX);
  const y = verticalRect
    ? (alignedY ?? (verticalRect.top + resolveRelativeOffsetPx(
        verticalRect.height,
        anchorData?.pctRelVertPos,
        getFloatingAnchorVerticalOffsetPx(anchorData),
      )))
    : null;

  if (!shouldClampWrappedAnchor(anchorData)) {
    return { x, y };
  }

  return {
    x: clampToPageBounds(x, context.pageWidth, widthPx),
    y: y === null ? null : clampToPageBounds(y, context.pageHeight, heightPx),
  };
}

export function resolveFloatingTablePosition(
  positioning: WpsTablePositioning | undefined,
  widthPx: number,
  heightPx: number,
  context: FloatingAnchorContext,
): { x: number; y: number; wrapMode: number; distanceLeft: number; distanceRight: number; distanceTop: number; distanceBottom: number; wrapSide: number } {
  const anchorData: WpsAnchorData = {
    horzAlign: positioning?.tblpXSpec ? (TABLE_HORZ_ALIGN[positioning.tblpXSpec] ?? 0) : 0,
    vertAlign: positioning?.tblpYSpec ? (TABLE_VERT_ALIGN[positioning.tblpYSpec] ?? 0) : 0,
    horzRel: positioning?.horzAnchor ? (TABLE_HREL[positioning.horzAnchor] ?? HREL_MARGIN) : HREL_MARGIN,
    vertRel: positioning?.vertAnchor ? (TABLE_VREL[positioning.vertAnchor] ?? VREL_MARGIN) : VREL_MARGIN,
    relHorzPos: positioning?.tblpX ?? 0,
    relVertPos: positioning?.tblpY ?? 0,
    wrapMode: WRAP_MODE_SQUARE,
    distanceLeft: positioning?.leftFromText ?? 0,
    distanceRight: positioning?.rightFromText ?? 0,
    distanceTop: positioning?.topFromText ?? 0,
    distanceBottom: positioning?.bottomFromText ?? 0,
    wrapSide: DEFAULT_FLOATING_TABLE_WRAP_SIDE,
  };
  const resolved = resolveFloatingAnchorPosition(anchorData, widthPx, heightPx, context);

  return {
    x: resolved.x ?? context.marginLeft,
    y: resolved.y ?? (context.contentTop ?? context.marginTop),
    wrapMode: WRAP_MODE_SQUARE,
    distanceLeft: anchorData.distanceLeft ?? 0,
    distanceRight: anchorData.distanceRight ?? 0,
    distanceTop: anchorData.distanceTop ?? 0,
    distanceBottom: anchorData.distanceBottom ?? 0,
    wrapSide: anchorData.wrapSide ?? DEFAULT_FLOATING_TABLE_WRAP_SIDE,
  };
}
