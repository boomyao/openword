import { measureGlyphWidth } from "../measurement/font-metrics";
import type {
  FontMetrics,
  LayoutLinePolicy,
  TextLineStatus,
} from "../types";

function createLineCompressionState(
  bForbidCompress: boolean,
): TextLineStatus["lineCompress"] {
  return {
    bForbidCompress,
    bLESsCanCompress: false,
    bExistLESs: false,
    spaceMaxComSpace: 0,
    puncMaxComSpace: 0,
    otherMaxComSpace: 0,
    spaceComList: [],
    puncComList: [],
    otherComList: [],
  };
}

function createLineSpacingState(): TextLineStatus["lineSpacing"] {
  return {
    isHeightOrMargin: true,
    bMetricOrPercent: false,
    bFixedOrMin: false,
    rule: 0,
    val: 240,
  };
}

export interface CreateTextLineStatusOptions {
  availableWidth: number;
  fallbackFontSize: number;
  lineIndex: number;
  paragraphStyle: TextLineStatus["paragraphStyle"];
  policy: LayoutLinePolicy;
  lineUpdater?: string;
}

export function createTextLineStatus(
  options: CreateTextLineStatusOptions,
): TextLineStatus {
  const {
    availableWidth,
    fallbackFontSize,
    lineIndex,
    paragraphStyle,
    policy,
    lineUpdater = policy.name,
  } = options;
  return {
    begin: 0,
    end: 0,
    width: 0,
    lastBreak: -1,
    maxFontSize: fallbackFontSize,
    availableWidth,
    lineIndex,
    policy: policy.name,
    paragraphStyle,
    lineUpdater,
    lineCompress: createLineCompressionState(paragraphStyle !== "body"),
    forbidSpaceExceed: true,
    lineSpacing: createLineSpacingState(),
    gridMode: 0,
    canDoCompress: false,
    isOverLineEndBySpace: false,
  };
}

export function resetTextLineStatus(
  status: TextLineStatus,
  begin: number,
  availableWidth: number,
  fallbackFontSize: number,
): TextLineStatus {
  status.begin = begin;
  status.end = begin;
  status.width = 0;
  status.lastBreak = -1;
  status.maxFontSize = fallbackFontSize;
  status.availableWidth = availableWidth;
  status.isOverLineEndBySpace = false;
  status.overLineEndFirstSpacePos = undefined;
  status.canDoCompress = false;
  status.lineCompress = createLineCompressionState(status.paragraphStyle !== "body");
  return status;
}

export interface ProcessTextLineCharOptions {
  char: string;
  charIndex: number;
  metrics: FontMetrics;
  fontSize: number;
  overflowTolerance: number;
  isBreakOpportunity: boolean;
}

export function processTextLineChar(
  status: TextLineStatus,
  options: ProcessTextLineCharOptions,
): boolean {
  const {
    char,
    charIndex,
    metrics,
    fontSize,
    overflowTolerance,
    isBreakOpportunity,
  } = options;
  const charWidth = measureGlyphWidth(char, metrics);
  const nextWidth = status.width + charWidth;
  if (nextWidth > status.availableWidth + overflowTolerance && status.end > status.begin) {
    if (/\s/u.test(char)) {
      status.isOverLineEndBySpace = true;
      status.overLineEndFirstSpacePos ??= charIndex;
    }
    return false;
  }

  status.width = nextWidth;
  status.end = charIndex + 1;
  status.maxFontSize = Math.max(status.maxFontSize, fontSize);

  if (/\s/u.test(char)) {
    status.lineCompress.bExistLESs = true;
    status.lineCompress.spaceComList.push(charIndex);
    status.lineCompress.spaceMaxComSpace += charWidth * 0.24;
    status.canDoCompress = !status.lineCompress.bForbidCompress;
  } else if (/[，。；：、（）《》【】“”‘’！？,.!?;:)\]}]/u.test(char)) {
    status.lineCompress.puncComList.push(charIndex);
    status.lineCompress.puncMaxComSpace += charWidth * 0.12;
  } else {
    status.lineCompress.otherComList.push(charIndex);
    status.lineCompress.otherMaxComSpace += charWidth * 0.04;
  }

  if (isBreakOpportunity) {
    status.lastBreak = charIndex + 1;
  }

  return true;
}

export function finalizeTextLineStatus(
  status: TextLineStatus,
  textLength: number,
): { end: number; width: number } {
  if (status.end < textLength && status.lastBreak > status.begin) {
    return {
      end: status.lastBreak,
      width: status.width,
    };
  }
  if (status.end === status.begin) {
    return {
      end: status.begin + 1,
      width: status.width,
    };
  }
  return {
    end: status.end,
    width: status.width,
  };
}
