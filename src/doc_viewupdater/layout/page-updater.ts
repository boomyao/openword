import { breakParagraphIntoLines } from "./line-updater";
import { acceptUpdatingLine, onCommitTextLine } from "./updating-line";
import { DEFAULT_STATIC_LAYOUT_CONFIG, sanitizeLayoutText } from "../measurement/font-metrics";
import type {
  LayoutPage,
  Range,
  SchedulerHostTask,
  SchedulerPageTask,
  StaticLayoutConfig,
  StaticParagraph,
  StaticStyleSpan,
  StaticTextLine,
  ViewModel,
} from "../types";

export interface PageUpdateResult {
  page: LayoutPage;
  updatedPages: number[];
}

export interface StaticLayoutResult {
  config: StaticLayoutConfig;
  pages: LayoutPage[];
}

export interface StaticParagraphDocument {
  text: string;
  paragraphs: StaticParagraph[];
}

export interface PageSchedulingSummary {
  pages: SchedulerPageTask[];
  dropCount: number;
  updatingPageIndex: number | null;
  updateViewOuterRectsDirty: boolean;
  updateViewFromPageIndex: number | null;
  updateViewDropCount: number;
  pushPendingAtPageIndex: number | null;
  pushMovedPageIndex: number | null;
  pushMoveDirection: "none" | "up" | "down";
  pushUpSizedPageIndex: number | null;
  cleanPageIndex: number | null;
  pushStartPageIndex: number | null;
  pushDropFromPageIndex: number | null;
  pushDropToPageIndex: number | null;
  pushLayoutIndexUpdatedAtPageIndex: number | null;
  pushClearCachePageIndex: number | null;
  reusedUpdatingPage: boolean;
  remadeUpdatingPage: boolean;
  pageDoneTerminalPageIndex: number | null;
  pageDoneRectDirtyPageIndex: number | null;
}

function cloneSchedulerHostTask(host: SchedulerHostTask): SchedulerHostTask {
  return {
    ...host,
    firstPackRange: host.firstPackRange ? { ...host.firstPackRange } : null,
    finalPackRange: host.finalPackRange ? { ...host.finalPackRange } : null,
    lastPackRange: host.lastPackRange ? { ...host.lastPackRange } : null,
    cachedPackRanges: host.cachedPackRanges.map((range) => ({ ...range })),
    pendingPacks: host.pendingPacks.map((pack) => ({
      ...pack,
      range: { ...pack.range },
      previousPackRange: pack.previousPackRange ? { ...pack.previousPackRange } : null,
      nextPackRange: pack.nextPackRange ? { ...pack.nextPackRange } : null,
    })),
  };
}

function sortedSchedulerHosts(hosts: SchedulerHostTask[]): SchedulerHostTask[] {
  return hosts
    .map(cloneSchedulerHostTask)
    .sort(
      (left, right) =>
        left.pageIndex - right.pageIndex ||
        (left.firstPackRange?.begin ?? Number.MAX_SAFE_INTEGER) -
          (right.firstPackRange?.begin ?? Number.MAX_SAFE_INTEGER) ||
        left.hostPath.localeCompare(right.hostPath),
    );
}

export function pendingPosOfSchedulerHosts(
  hosts: SchedulerHostTask[] = [],
  fallback = 0,
): number {
  const firstPack = sortedSchedulerHosts(hosts).find((host) => host.firstPackRange)?.firstPackRange;
  return firstPack?.begin ?? fallback;
}

export function settledPosOfSchedulerHosts(hosts: SchedulerHostTask[] = []): number {
  const ordered = sortedSchedulerHosts(hosts);
  const finalPack = [...ordered]
    .reverse()
    .find((host) => host.finalPackRange)?.finalPackRange;
  return finalPack?.end ?? 0;
}

export function pushDecorativePageTask(page: SchedulerPageTask): SchedulerPageTask {
  return {
    ...page,
    decorativePushed: true,
  };
}

export function usablePendingPageTask(
  page: SchedulerPageTask,
  lastPage: SchedulerPageTask | null,
): boolean {
  if (!lastPage) {
    return true;
  }
  return page.pendingPos >= lastPage.settledPos;
}

export function compatWithPrevPageTask(
  lastPage: SchedulerPageTask | null,
  page: SchedulerPageTask,
): boolean {
  if (!lastPage) {
    return page.pendingPos === 0;
  }
  return (
    lastPage.left &&
    page.entered &&
    !page.hosts.some((host) => host.conflicting) &&
    page.pendingPos === lastPage.settledPos
  );
}

export function compatWithNextPageTask(
  page: SchedulerPageTask,
  nextPage: SchedulerPageTask | null,
): boolean {
  if (!nextPage) {
    return false;
  }
  return (
    page.left &&
    page.hosts.length > 0 &&
    nextPage.entered &&
    nextPage.hosts.length > 0 &&
    !nextPage.hosts.some((host) => host.conflicting) &&
    page.settledPos === nextPage.pendingPos
  );
}

export function reuseUpdatingPageTask(
  lastPage: SchedulerPageTask | null,
  page: SchedulerPageTask,
): SchedulerPageTask {
  const prevSettledPos = lastPage?.settledPos ?? null;
  const usablePending = usablePendingPageTask(page, lastPage);
  const compatWithPrev = compatWithPrevPageTask(lastPage, page);
  const reused = compatWithPrev;
  return {
    ...page,
    usablePending,
    prevSettledPos,
    compatWithPrev,
    compatWithNext: false,
    reused,
    remade: !reused,
  };
}

export function updateDecorativePageTask(page: SchedulerPageTask): SchedulerPageTask {
  return {
    ...page,
    decorativeUpdated: page.decorativePushed && page.decorativeBound,
  };
}

export function pushContentPageTask(
  page: SchedulerPageTask,
  hosts: SchedulerHostTask[] = [],
): SchedulerPageTask {
  const orderedHosts = sortedSchedulerHosts(hosts);
  return {
    ...page,
    coreRectPushed: orderedHosts.length > 0,
    decorativeBound: page.decorativePushed,
    firstPackEnsured: orderedHosts.some((host) => Boolean(host.firstPackRange)),
    pendingPos: pendingPosOfSchedulerHosts(orderedHosts, 0),
    settledPos: settledPosOfSchedulerHosts(orderedHosts),
    contentPushed: true,
  };
}

export function updateContentPageTask(
  page: SchedulerPageTask,
  hosts: SchedulerHostTask[] = [],
): SchedulerPageTask {
  const orderedHosts = sortedSchedulerHosts(hosts);
  return {
    ...page,
    hasUpdate: orderedHosts.some((host) => host.pendingPacks.length > 0),
    contentUpdated: orderedHosts.some((host) => host.pendingPacks.length > 0),
    hosts: orderedHosts,
  };
}

export function cleanSchedulerPageTask(page: SchedulerPageTask): SchedulerPageTask {
  return {
    ...page,
    cleaned: true,
  };
}

export function scheduleUpdatingPages(
  pages: SchedulerPageTask[] = [],
): SchedulerPageTask[] {
  const ordered = pages
    .map((page) => ({
      ...page,
      hosts: sortedSchedulerHosts(page.hosts),
    }))
    .sort((left, right) => left.pageIndex - right.pageIndex);
  const scheduled: SchedulerPageTask[] = [];
  for (const page of ordered) {
    const lastPage = scheduled.at(-1) ?? null;
    scheduled.push(reuseUpdatingPageTask(lastPage, page));
  }
  return scheduled.map((page, index, all) => ({
    ...page,
    compatWithNext: compatWithNextPageTask(page, all[index + 1] ?? null),
  }));
}

interface PushUpdatingPageSummary {
  pages: SchedulerPageTask[];
  startPageIndex: number | null;
  dropFromPageIndex: number | null;
  dropToPageIndex: number | null;
  layoutIndexUpdatedAtPageIndex: number | null;
  clearCachePageIndex: number | null;
}

interface LinkUpdatingPageSummary {
  pages: SchedulerPageTask[];
  linkedPageIndex: number | null;
}

interface PushPageMotionSummary {
  pages: SchedulerPageTask[];
  pendingAtPageIndex: number | null;
  movedPageIndex: number | null;
  moveDirection: "none" | "up" | "down";
  upSizedPageIndex: number | null;
  cleanPageIndex: number | null;
}

function summarizePushUpdatingPage(
  pages: SchedulerPageTask[],
  updatingOffset: number,
): PushUpdatingPageSummary {
  const normalizedPages = pages.map((page, index) => ({
    ...page,
    pushSelected: index === updatingOffset,
    pushDropped: updatingOffset > 0 && index < updatingOffset,
    pushClearCache: index === updatingOffset && page.reused,
    pushMode:
      index === updatingOffset
        ? page.remade
          ? "pending-at"
          : pages[0] && pages[0].pageIndex < page.pageIndex
            ? "move-up"
            : pages[0] && pages[0].pageIndex > page.pageIndex
              ? "move-down"
              : "stable"
        : "none",
  }));
  const startPageIndex = normalizedPages[0]?.pageIndex ?? null;
  const selectedPageIndex =
    updatingOffset >= 0 ? normalizedPages[updatingOffset]?.pageIndex ?? null : null;
  const shouldUpdateLayoutIndex =
    Boolean(startPageIndex !== null && updatingOffset > 0) ||
    Boolean(updatingOffset >= 0 && normalizedPages[updatingOffset]?.remade);

  return {
    pages: normalizedPages,
    startPageIndex,
    dropFromPageIndex: updatingOffset > 0 ? startPageIndex : null,
    dropToPageIndex: updatingOffset > 0 ? selectedPageIndex : null,
    layoutIndexUpdatedAtPageIndex: shouldUpdateLayoutIndex ? startPageIndex : null,
    clearCachePageIndex:
      updatingOffset >= 0 && normalizedPages[updatingOffset]?.reused
        ? selectedPageIndex
        : null,
  };
}

function summarizeLinkUpdatingPage(
  pages: SchedulerPageTask[],
  startPageIndex: number | null,
  updatingOffset: number,
  config: StaticLayoutConfig = DEFAULT_STATIC_LAYOUT_CONFIG,
): LinkUpdatingPageSummary {
  const normalizedPages = pages.map((page, index) => {
    if (index !== updatingOffset || startPageIndex === null) {
      return {
        ...page,
        linked: false,
        linkedLayoutIndex: null,
        linkedOuterTop: null,
      };
    }
    return {
      ...page,
      linked: true,
      linkedLayoutIndex: startPageIndex,
      linkedOuterTop: buildPageRect(startPageIndex, config).top,
    };
  });
  return {
    pages: normalizedPages,
    linkedPageIndex:
      updatingOffset >= 0 && startPageIndex !== null
        ? normalizedPages[updatingOffset]?.pageIndex ?? null
        : null,
  };
}

function summarizePushPageMotion(
  pages: SchedulerPageTask[],
  updatingOffset: number,
  config: StaticLayoutConfig = DEFAULT_STATIC_LAYOUT_CONFIG,
): PushPageMotionSummary {
  const normalizedPages = pages.map((page, index) => {
    const selected = index === updatingOffset;
    const oldOuterTop =
      selected && page.reused ? buildPageRect(page.pageIndex, config).top : null;
    const moveDirection =
      selected &&
      oldOuterTop !== null &&
      page.linkedOuterTop !== null &&
      page.linkedOuterTop !== oldOuterTop
        ? page.linkedOuterTop < oldOuterTop
          ? "up"
          : "down"
        : "none";
    return {
      ...page,
      oldOuterTop,
      pushPendingAt: selected && page.pushMode === "pending-at",
      pushMoved: selected && moveDirection !== "none",
      pushMoveDirection: moveDirection,
      pushUpSized: false,
      cleanedMotionFlags: selected,
    };
  });
  const selectedPage = updatingOffset >= 0 ? normalizedPages[updatingOffset] ?? null : null;
  return {
    pages: normalizedPages,
    pendingAtPageIndex: selectedPage?.pushPendingAt ? selectedPage.pageIndex : null,
    movedPageIndex: selectedPage?.pushMoved ? selectedPage.pageIndex : null,
    moveDirection: selectedPage?.pushMoveDirection ?? "none",
    upSizedPageIndex: selectedPage?.pushUpSized ? selectedPage.pageIndex : null,
    cleanPageIndex: selectedPage?.pageIndex ?? null,
  };
}

interface PageDoneChainSummary {
  pages: SchedulerPageTask[];
  terminalPageIndex: number | null;
  rectDirtyPageIndex: number | null;
}

function summarizePageDoneChain(
  pages: SchedulerPageTask[],
  updatingOffset: number,
): PageDoneChainSummary {
  const normalizedPages = pages.map((page) => ({
    ...page,
    pageDoneVisited: false,
    pageDoneTerminal: false,
    pageDoneBreakAfter: false,
  }));

  if (updatingOffset < 0 || updatingOffset >= normalizedPages.length) {
    return {
      pages: normalizedPages,
      terminalPageIndex: null,
      rectDirtyPageIndex: null,
    };
  }

  let terminalOffset = updatingOffset;
  for (let index = updatingOffset; index < normalizedPages.length; index += 1) {
    normalizedPages[index] = {
      ...normalizedPages[index],
      pageDoneVisited: true,
    };
    terminalOffset = index;
    const nextPage = normalizedPages[index + 1] ?? null;
    if (!nextPage || !normalizedPages[index].compatWithNext) {
      break;
    }
  }

  const terminalPage = normalizedPages[terminalOffset];
  const nextAfterTerminal = normalizedPages[terminalOffset + 1] ?? null;
  const pageDoneBreakAfter = Boolean(nextAfterTerminal && !terminalPage.compatWithNext);
  normalizedPages[terminalOffset] = {
    ...terminalPage,
    pageDoneTerminal: true,
    pageDoneBreakAfter,
  };

  return {
    pages: normalizedPages,
    terminalPageIndex: normalizedPages[terminalOffset]?.pageIndex ?? null,
    rectDirtyPageIndex: pageDoneBreakAfter ? nextAfterTerminal?.pageIndex ?? null : null,
  };
}

export function summarizeUpdatingPageSchedule(
  pages: SchedulerPageTask[] = [],
): PageSchedulingSummary {
  const scheduled = scheduleUpdatingPages(pages);
  const firstUsableIndex = scheduled.findIndex((page) => page.usablePending);
  const activeIndex = scheduled.length > 0 ? (firstUsableIndex >= 0 ? firstUsableIndex : 0) : -1;
  const pushSummary = summarizePushUpdatingPage(scheduled, activeIndex);
  const linkSummary = summarizeLinkUpdatingPage(
    pushSummary.pages,
    pushSummary.startPageIndex,
    activeIndex,
  );
  const motionSummary = summarizePushPageMotion(linkSummary.pages, activeIndex);
  const pageDoneSummary = summarizePageDoneChain(motionSummary.pages, activeIndex);
  const updatingPage =
    activeIndex >= 0 ? (pageDoneSummary.pages[activeIndex] ?? null) : null;
  return {
    pages: pageDoneSummary.pages,
    dropCount: firstUsableIndex > 0 ? firstUsableIndex : 0,
    updatingPageIndex: updatingPage?.pageIndex ?? null,
    updateViewOuterRectsDirty: scheduled.length > 0,
    updateViewFromPageIndex: pushSummary.startPageIndex,
    updateViewDropCount: firstUsableIndex > 0 ? firstUsableIndex : 0,
    pushPendingAtPageIndex: motionSummary.pendingAtPageIndex,
    pushMovedPageIndex: motionSummary.movedPageIndex,
    pushMoveDirection: motionSummary.moveDirection,
    pushUpSizedPageIndex: motionSummary.upSizedPageIndex,
    cleanPageIndex: motionSummary.cleanPageIndex,
    pushStartPageIndex: pushSummary.startPageIndex,
    pushDropFromPageIndex: pushSummary.dropFromPageIndex,
    pushDropToPageIndex: pushSummary.dropToPageIndex,
    pushLayoutIndexUpdatedAtPageIndex: pushSummary.layoutIndexUpdatedAtPageIndex,
    pushClearCachePageIndex: pushSummary.clearCachePageIndex,
    reusedUpdatingPage: updatingPage?.reused ?? false,
    remadeUpdatingPage: updatingPage?.remade ?? false,
    pageDoneTerminalPageIndex: pageDoneSummary.terminalPageIndex,
    pageDoneRectDirtyPageIndex: pageDoneSummary.rectDirtyPageIndex,
  };
}

function hasLeadingFieldLabel(text: string): boolean {
  return /^[\u4e00-\u9fff]{2,8}[一二三四五六七八九十0-9]*：/u.test(text);
}

function hasPersonalDetailSignals(text: string): boolean {
  const commaCount = (text.match(/，/g) ?? []).length;
  const digitRuns = text.match(/\d+/g) ?? [];
  const hasLongDigitRun = digitRuns.some((segment) => segment.length >= 8);
  return commaCount >= 2 && (hasLongDigitRun || digitRuns.length >= 2);
}

function isIdentityDetailParagraph(
  text: string,
): boolean {
  return hasLeadingFieldLabel(text) && text.length > 12 && hasPersonalDetailSignals(text);
}

function isShortHeadingParagraph(text: string): boolean {
  return /^[\u4e00-\u9fff：]{2,6}$/u.test(text) || /^第[一二三四五六七八九十0-9]+[章节条款]/.test(text);
}

function findFirstNonEmptyParagraphIndex(paragraphs: string[]): number {
  return paragraphs.findIndex((paragraph) => sanitizeLayoutText(paragraph).trim().length > 0);
}

function isLikelyDocumentTitle(
  text: string,
  index: number,
  firstNonEmptyIndex: number,
): boolean {
  if (index !== firstNonEmptyIndex) {
    return false;
  }
  return /^[\u4e00-\u9fff]{3,8}$/u.test(text);
}

function isLikelyClosingParagraph(text: string): boolean {
  return (
    text === "此致" ||
    /[\u4e00-\u9fff]{2,12}法院$/u.test(text) ||
    /^[\u4e00-\u9fff]{2,6}：$/u.test(text) ||
    text.startsWith("《")
  );
}

function buildPageRect(pageIndex: number, config: StaticLayoutConfig) {
  const top = 8 + pageIndex * (config.pageHeight + config.pageGap);
  return {
    left: 467,
    top,
    right: 467 + config.pageWidth,
    bottom: top + config.pageHeight,
  };
}

function cloneLine(line: StaticTextLine, index: number, top: number): StaticTextLine {
  return onCommitTextLine(line, index, top);
}

export function paginateParagraphs(
  paragraphs: StaticParagraph[],
  config: StaticLayoutConfig = DEFAULT_STATIC_LAYOUT_CONFIG,
  styleSpans: StaticStyleSpan[] = [],
): StaticLayoutResult {
  const pages: LayoutPage[] = [];
  let currentLines: StaticTextLine[] = [];
  let currentTop = 0;

  const commitPage = () => {
    pages.push({
      layoutIndex: pages.length,
      pageNum: pages.length + 1,
      outerRect: buildPageRect(pages.length, config),
      lines: currentLines.map((line) => ({ ...line })),
    });
    currentLines = [];
    currentTop = 0;
  };

  for (const paragraph of paragraphs) {
    const forcePageBreakBefore = paragraph.forcePageBreakBefore || paragraph.text.startsWith("\f");
    if (forcePageBreakBefore && currentLines.length) {
      commitPage();
    }

    const lines = breakParagraphIntoLines(paragraph, { config, styleSpans });
    for (const line of lines) {
      const acceptance = acceptUpdatingLine({
        lastLine: currentLines.at(-1),
        updatingLine: cloneLine(line, currentLines.length, currentTop),
        updatingLineTop: currentTop,
        hostState: {
          host: {
            usableHeight: config.contentHeight,
            maxBottomBorder: 0,
            maxBottomMargin: 0,
          },
          curPolicyNames: line.linePolicy ? [line.linePolicy] : ["text"],
        },
      });
      if (currentLines.length && !acceptance.accepted) {
        commitPage();
      }
      currentLines.push(cloneLine(line, currentLines.length, currentTop));
      currentTop += line.bottom - line.top;
    }
  }

  if (currentLines.length || !pages.length) {
    commitPage();
  }

  return { config, pages };
}

export function buildStaticParagraphsFromText(
  text: string,
  config: StaticLayoutConfig = DEFAULT_STATIC_LAYOUT_CONFIG,
): StaticParagraph[] {
  let inIndentedBody = false;
  const paragraphs = text.split("\r");
  const firstNonEmptyIndex = findFirstNonEmptyParagraphIndex(paragraphs);
  return paragraphs.map((paragraph, index, all) => {
    const begin = all.slice(0, index).reduce((sum, item) => sum + item.length + 1, 0);
    const end = begin + paragraph.length;
    const trimmed = sanitizeLayoutText(paragraph).trim();
    const isTitle = isLikelyDocumentTitle(trimmed, index, firstNonEmptyIndex);
    const isHeading = !isTitle && isShortHeadingParagraph(trimmed);
    const isClosing = isLikelyClosingParagraph(trimmed);
    const firstLineIndent =
      isIdentityDetailParagraph(trimmed) ||
      (inIndentedBody && trimmed.length && !isHeading && !isClosing)
        ? config.defaultFontSize * 2
        : 0;
    if (isHeading) {
      inIndentedBody = true;
    } else if (isClosing) {
      inIndentedBody = false;
    }
    const style =
      !trimmed.length ? "blank" : isTitle ? "title" : isHeading ? "heading" : "body";
    return {
      index,
      begin,
      end,
      text: paragraph,
      style,
      firstLineIndent,
      forcePageBreakBefore: paragraph.startsWith("\f"),
    } satisfies StaticParagraph;
  });
}

export function layoutTextDocument(
  text: string,
  config: StaticLayoutConfig = DEFAULT_STATIC_LAYOUT_CONFIG,
  styleSpans: StaticStyleSpan[] = [],
): StaticLayoutResult {
  return paginateParagraphs(buildStaticParagraphsFromText(text, config), config, styleSpans);
}

export function updatePage(page: LayoutPage, range?: Range): PageUpdateResult {
  return {
    page: {
      ...page,
      mainRange: range ?? page.mainRange,
    },
    updatedPages: [page.layoutIndex],
  };
}

export function updateView(view: ViewModel, pages: LayoutPage[] = []): ViewModel {
  return {
    ...view,
    layout_pages: pages.length ? pages : view.layout_pages,
    pageCount: pages.length ? pages.length : view.pageCount,
  };
}

export function updateZone(view: ViewModel, zonePageIndexes: number[] = []): number[] {
  return zonePageIndexes.filter((pageIndex) => pageIndex >= 0 && pageIndex < view.pageCount);
}
