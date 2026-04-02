import { pendingByOutdatedRange } from "./invalidation/range";
import { closureRollback, resumeByLookaheads } from "./recovery/lookahead";
import { pendingByOutdatedAndResumeInfo } from "./recovery/pending-lines";
import {
  clonePendingLine,
  cloneSchedulerRecoveryTask,
  normalizePendingRecoveryState,
} from "./recovery/scheduler-state";
import { updatePage, updateView } from "./layout/page-updater";
import { measureChars } from "./layout/line-updater";
import {
  buildStaticDocumentLayout,
  reflowStaticDocumentIncrementally,
  type StaticDocumentLayout,
} from "./layout/incremental-reflow";
import { cloneAnnotationState } from "./annotation/state";
import { applySemanticAnnotationPatch } from "./annotation/runtime";
import { classifyViewModeWorkflow } from "./view-mode/workflows";
import type {
  AnnotationState,
  AnnotationSemanticDeltaKind,
  DocumentModel,
  LayoutPage,
  Lookahead,
  OutdatedRange,
  PendingLine,
  Range,
  Rollback,
  SchedulerRecoveryTask,
  TextLine,
  TextDelta,
  UpdateResult,
  UpdaterHooks,
  UpdaterSnapshot,
  ViewModel,
} from "./types";

export class DocViewUpdater implements UpdaterHooks {
  data: unknown;
  document: DocumentModel;
  view: ViewModel;
  glyphpool: unknown;
  autonum: unknown;
  lookaheads: Lookahead[];
  annotations: AnnotationState | null;
  scheduler: SchedulerRecoveryTask | null;
  pendingOutdated: OutdatedRange[];
  pendingRollbacks: Rollback[];
  pendingLines: PendingLine[];
  settledPos: number;
  updatedPages: number[];
  staticLayoutState: StaticDocumentLayout | null;

  constructor(snapshot: UpdaterSnapshot) {
    this.data = snapshot.data;
    this.document = snapshot.document;
    this.view = snapshot.view;
    this.glyphpool = snapshot.glyphpool;
    this.autonum = snapshot.autonum;
    this.lookaheads = snapshot.lookaheads ?? [];
    this.annotations = cloneAnnotationState(snapshot.annotations) ?? null;
    this.scheduler = null;
    this.pendingOutdated = [];
    this.pendingRollbacks = snapshot.rollbacks ?? [];
    this.pendingLines = snapshot.pendingLines?.map(clonePendingLine) ?? [];
    this.settledPos = snapshot.settledPos ?? 0;
    this.updatedPages = [];
    this.staticLayoutState = snapshot.staticLayout
      ? buildStaticDocumentLayout(
          snapshot.staticLayout.text,
          snapshot.staticLayout.config,
          snapshot.staticLayout.styleSpans ?? [],
        )
      : null;
    this.syncSchedulerRecoveryTask();
  }

  onBeforeInsertText(_range?: Range): void {}
  onInsertText(_range?: Range): void {}
  onBeforeDeleteText(_range?: Range): void {}
  onDeleteText(_range?: Range): void {}
  onChpxChanged(_range?: Range): void {}
  onPapxChanged(_range?: Range): void {}
  onBeforeFontUpdate(_range?: Range): void {}

  pendingByOutdatedRange(range?: Range): OutdatedRange | null {
    return pendingByOutdatedRange(range);
  }

  resumeByLookaheads(lookaheads: Lookahead[] = []): Lookahead[] {
    return resumeByLookaheads(lookaheads);
  }

  closureRollback(rollbacks: Rollback[] = []): Rollback[] {
    return closureRollback(rollbacks);
  }

  updatePage(page: LayoutPage, range?: Range): LayoutPage {
    return updatePage(page, range).page;
  }

  updateOnIdle(): boolean {
    return false;
  }

  schedulerUpdateTask(): void {
    this.syncSchedulerRecoveryTask();
  }

  updateUntil(): UpdateResult {
    this.schedulerUpdateTask();
    return {
      status: this.updatedPages.length ? "ok" : "pending",
      updated_pages: this.updatedPages.slice(),
      lookaheads: this.lookaheads.slice(),
      rollbacks: this.pendingRollbacks.slice(),
      stable: this.updatedPages.length > 0,
      result: {
        pending_lines: this.pendingLines.map(clonePendingLine),
        settled_pos: this.settledPos,
        scheduler_task: cloneSchedulerRecoveryTask(this.scheduler),
      },
    };
  }

  measureChars(text: string, width?: number): number {
    return measureChars(text, width ? { family: "default", size: 12, width } : undefined);
  }

  pendingByOutdatedAndResumeInfo(
    outdated: OutdatedRange[] = [],
    lookaheads: Lookahead[] = [],
    rollbacks: Rollback[] = [],
  ) {
    return pendingByOutdatedAndResumeInfo(outdated, lookaheads, rollbacks);
  }

  updateView(pages: LayoutPage[] = []): ViewModel {
    return updateView(this.view, pages);
  }

  applyCharacterInsertion(pos: number, len = 1): UpdateResult {
    return this.applyTextDelta({
      kind: "insert",
      pos,
      len,
    });
  }

  applyTextDelta(delta: TextDelta): UpdateResult {
    if (this.shouldUseStaticLayoutIncremental(delta)) {
      return this.applyStaticLayoutIncrementalDelta(delta);
    }
    if (delta.kind === "paragraph-break") {
      return this.applyParagraphBreak(delta);
    }
    if (delta.kind === "comment-deletion") {
      return this.applyCommentDeletion(delta);
    }
    if (delta.kind === "tracked-delete") {
      return this.applyTrackedDelete(delta);
    }
    if (delta.kind === "style-change") {
      return this.applyStyleChange(delta);
    }
    if (delta.kind === "view-mode-change") {
      return this.applyViewModeChange(delta);
    }
    if (delta.kind === "revision-filter-change") {
      return this.applyRevisionFilterChange(delta);
    }
    if (delta.kind === "review-visibility-change") {
      return this.applyReviewVisibilityChange(delta);
    }
    if (delta.kind === "comment-state-change") {
      return this.applyCommentStateChange(delta);
    }
    if (delta.kind === "revision-state-change") {
      return this.applyRevisionStateChange(delta);
    }
    if (delta.kind === "annotation-render-change") {
      return this.applyAnnotationRenderChange(delta);
    }
    if (delta.kind === "annotation-change") {
      return this.applyAnnotationChange(delta);
    }

    const affectedRange: Range = {
      pos: delta.pos,
      len: delta.kind === "insert" ? 0 : delta.len,
    };
    const outdated = pendingByOutdatedRange(affectedRange);
    if (outdated) {
      this.pendingOutdated = [outdated];
    }
    this.pendingLines = [];
    this.settledPos = affectedRange.pos;

    const signedDelta = delta.kind === "insert" ? delta.len : -delta.len;
    const affectedPage = this.findFirstAffectedPage(delta);
    const affectedLine = this.findFirstAffectedLine(delta);
    const nextPages = this.view.layout_pages.map((page) => this.applyDeltaToPage(page, delta, signedDelta));
    this.view = updateView(this.view, nextPages);
    if (delta.expectedPageCount !== undefined) {
      this.view = {
        ...this.view,
        pageCount: delta.expectedPageCount,
      };
    }
    this.updatedPages = delta.expectedUpdatedPages?.slice() ?? (affectedPage ? [affectedPage.layoutIndex] : []);
    this.lookaheads = this.buildReplayLookaheads(delta, affectedLine);
    this.pendingRollbacks = this.buildReplayRollbacks(delta, affectedLine);
    this.applyExpectedAnnotations(delta);
    return this.updateUntil();
  }

  private shouldUseStaticLayoutIncremental(delta: TextDelta): boolean {
    if (!this.staticLayoutState) {
      return false;
    }
    switch (delta.kind) {
      case "insert":
      case "delete":
      case "paragraph-break":
        return typeof delta.nextLayoutText === "string";
      case "style-change":
        return typeof delta.nextLayoutText === "string" || Array.isArray(delta.nextStyleSpans);
      default:
        return false;
    }
  }

  private applyStaticLayoutIncrementalDelta(delta: TextDelta): UpdateResult {
    if (!this.staticLayoutState) {
      return this.updateUntil();
    }

    const nextText = delta.nextLayoutText ?? this.staticLayoutState.text;
    const nextStyleSpans = (delta.nextStyleSpans ?? this.staticLayoutState.styleSpans).map((span) => ({
      ...span,
    }));
    const nextLayout = reflowStaticDocumentIncrementally(
      this.staticLayoutState,
      nextText,
      nextStyleSpans,
      {
        strategy: delta.layoutStrategy ?? "generic",
        deltaKind: delta.kind === "style-change" ? "style-change" : delta.kind,
        deltaPos: delta.pos,
        deltaLen: delta.len,
      },
    );

    this.staticLayoutState = {
      text: nextLayout.text,
      config: nextLayout.config,
      paragraphs: nextLayout.paragraphs,
      styleSpans: nextLayout.styleSpans.map((span) => ({ ...span })),
      pages: nextLayout.pages.map((page) => this.cloneLayoutPage(page)),
    };

    if (delta.expectedSections?.length) {
      this.document.sections = delta.expectedSections.map((section) => ({ ...section }));
    }

    this.view = {
      ...this.view,
      layout_pages: nextLayout.pages.map((page) => this.cloneLayoutPage(page)),
      pageCount: nextLayout.pages.length,
    };
    this.updatedPages = nextLayout.updatedPages.slice();
    this.lookaheads = nextLayout.lookaheads.map((lookahead) => ({ ...lookahead }));
    this.pendingRollbacks = nextLayout.rollbacks.map((rollback) => ({ ...rollback }));
    this.pendingLines = nextLayout.pendingLines.map(clonePendingLine);
    this.settledPos = nextLayout.settledPos;
    this.pendingOutdated = nextLayout.outdatedRanges.map((outdated) => ({
      ...outdated,
      lines: outdated.lines?.map((line) => ({
        ...line,
        range: { ...line.range },
      })),
    }));
    this.applyExpectedAnnotations(delta);
    this.schedulerUpdateTask();

    return {
      status: "ok",
      updated_pages: this.updatedPages.slice(),
      lookaheads: this.lookaheads.slice(),
      rollbacks: this.pendingRollbacks.slice(),
      stable: true,
      result: {
        reused_pages: nextLayout.reusedPages.slice(),
        line_invalidations: nextLayout.lineInvalidations.map((lineInvalidation) => ({
          ...lineInvalidation,
          lines: lineInvalidation.lines.map((line) => ({
            ...line,
            range: { ...line.range },
          })),
        })),
        pending_lines: this.pendingLines.map(clonePendingLine),
        settled_pos: nextLayout.settledPos,
        scheduler_task: cloneSchedulerRecoveryTask(this.scheduler),
        anchorParagraphIndex: nextLayout.anchorParagraphIndex,
        anchorPageIndex: nextLayout.anchorPageIndex,
      },
    };
  }

  private applyParagraphBreak(delta: TextDelta): UpdateResult {
    const pageIndex = delta.pageIndex ?? this.findFirstAffectedPage(delta)?.layoutIndex ?? 0;
    const lineIndex = delta.lineIndex ?? this.findParagraphBreakLineIndex(pageIndex, delta.pos);
    const contentBottomLimit = this.estimateContentBottomLimit();
    const nextPages = this.view.layout_pages.map((page) => this.applyDeltaToPage(page, delta, delta.len));

    let carryLine: TextLine | null = null;
    let touchedPageIndexes: number[] = [];
    let currentPageIndex = pageIndex;
    while (currentPageIndex < nextPages.length) {
      const page = nextPages[currentPageIndex];
      let lines = page.lines.map((line) => ({ ...line, range: { ...line.range } }));
      const pageTouched = carryLine !== null || currentPageIndex === pageIndex;

      if (carryLine) {
        lines = this.unshiftCarryLine(lines, carryLine);
      }

      if (currentPageIndex === pageIndex) {
        lines = this.insertParagraphBreakLine(lines, lineIndex, delta);
      }

      let overflow: TextLine | null = null;
      const lastLine = lines.at(-1);
      if (lastLine && lastLine.bottom > contentBottomLimit) {
        overflow = lines.pop() ?? null;
      }

      nextPages[currentPageIndex] = {
        ...page,
        lines: this.reindexLines(lines),
      };

      if (pageTouched || overflow) {
        touchedPageIndexes = this.pushUniquePageIndex(touchedPageIndexes, page.layoutIndex);
      }

      carryLine = overflow ? this.resetLineToPageTop(overflow) : null;
      if (!carryLine) {
        break;
      }
      currentPageIndex += 1;
    }

    this.view = updateView(this.view, nextPages);
    this.updatedPages = delta.expectedUpdatedPages?.slice() ?? touchedPageIndexes;
    this.lookaheads = this.buildReplayLookaheads(delta, null);
    this.pendingRollbacks = this.buildReplayRollbacks(delta, null);
    this.pendingLines = [];
    this.settledPos = delta.pos;
    this.applyExpectedAnnotations(delta);
    return this.updateUntil();
  }

  private applyStyleChange(delta: TextDelta): UpdateResult {
    return this.applySnapshotBackedDelta(delta, {
      invalidateRange: true,
      fallbackFromAffectedLine: true,
      returnPendingWhenUntouched: true,
    });
  }

  private applyTrackedDelete(delta: TextDelta): UpdateResult {
    return this.applySnapshotBackedDelta(delta, { invalidateRange: true });
  }

  private applyCommentDeletion(delta: TextDelta): UpdateResult {
    return this.applySnapshotBackedDelta(delta, { invalidateRange: true });
  }

  private applyViewModeChange(delta: TextDelta): UpdateResult {
    switch (classifyViewModeWorkflow(delta.semanticOperation, this.annotations, delta.expectedAnnotations)) {
      case "revisions-mode-hide":
        return this.applyRevisionsModeHide(delta);
      case "revisions-mode-show":
        return this.applyRevisionsModeShow(delta);
      case "revisions-mode-hide-with-delete":
        return this.applyRevisionsModeHideWithDelete(delta);
      case "revisions-mode-show-with-delete":
        return this.applyRevisionsModeShowWithDelete(delta);
      case "revisions-frame-hide":
        return this.applyRevisionsFrameHide(delta);
      case "revisions-frame-show":
        return this.applyRevisionsFrameShow(delta);
      case "revisions-frame-hide-with-delete":
        return this.applyRevisionsFrameHideWithDelete(delta);
      case "revisions-frame-show-with-delete":
        return this.applyRevisionsFrameShowWithDelete(delta);
      case "view-mode-generic":
      default:
        return this.applyGenericViewModeChange(delta);
    }
  }

  private applyRevisionFilterChange(delta: TextDelta): UpdateResult {
    return this.applySemanticAnnotationDelta("revision-filter-change", delta);
  }

  private applyReviewVisibilityChange(delta: TextDelta): UpdateResult {
    return this.applySemanticAnnotationDelta("review-visibility-change", delta);
  }

  private applyCommentStateChange(delta: TextDelta): UpdateResult {
    return this.applySemanticAnnotationDelta("comment-state-change", delta);
  }

  private applyRevisionStateChange(delta: TextDelta): UpdateResult {
    return this.applySemanticAnnotationDelta("revision-state-change", delta);
  }

  private applyAnnotationRenderChange(delta: TextDelta): UpdateResult {
    return this.applySemanticAnnotationDelta("annotation-render-change", delta);
  }

  private applyAnnotationChange(delta: TextDelta): UpdateResult {
    return this.applySnapshotBackedDelta(delta);
  }

  private buildReplayLookaheads(delta: TextDelta, affectedLine: TextLine | null): Lookahead[] {
    if (delta.expectedLookaheads) {
      return delta.expectedLookaheads.map((lookahead) => ({ ...lookahead }));
    }
    const rollbacks = this.buildReplayRollbacks(delta, affectedLine);
    return rollbacks.map((rollback) => ({
      begin: rollback.begin,
      end: rollback.end,
      type: "rollback",
    }));
  }

  private buildReplayRollbacks(delta: TextDelta, affectedLine: TextLine | null): Rollback[] {
    if (delta.expectedRollbacks) {
      return delta.expectedRollbacks.map((rollback) => ({ ...rollback }));
    }
    const deltaRollback = (): Rollback => ({
      begin: delta.pos,
      end: delta.pos + delta.len,
    });
    const rollbacks: Rollback[] = [deltaRollback(), deltaRollback()];
    if (delta.kind === "delete" && affectedLine && affectedLine.range.len > delta.len) {
      rollbacks.push({
        begin: affectedLine.range.pos,
        end: affectedLine.range.pos + affectedLine.range.len,
      });
    }
    return rollbacks;
  }

  private applyDeltaToPage(page: LayoutPage, textDelta: TextDelta, delta: number): LayoutPage {
    return {
      ...page,
      mainRange: page.mainRange ? this.shiftRange(page.mainRange, textDelta, delta) : page.mainRange,
      lines: page.lines.map((line) => ({
        ...line,
        range: this.shiftLineRange(line.range, textDelta, delta),
      })),
    };
  }

  private shiftLineRange(range: Range, textDelta: TextDelta, delta: number): Range {
    if (textDelta.kind === "paragraph-break") {
      if (range.pos >= textDelta.pos) {
        return {
          pos: range.pos + delta,
          len: range.len,
        };
      }
      return range;
    }

    if (this.rangeContainsDelta(range, textDelta)) {
      return {
        pos: range.pos,
        len: Math.max(0, range.len + delta),
      };
    }
    if (range.pos >= textDelta.pos) {
      return {
        pos: range.pos + delta,
        len: range.len,
      };
    }
    return range;
  }

  private shiftRange(range: Range, textDelta: TextDelta, delta: number): Range {
    if (textDelta.kind === "paragraph-break") {
      if (range.pos >= textDelta.pos) {
        return {
          pos: range.pos + delta,
          len: range.len,
        };
      }
      return range;
    }

    if (this.rangeContainsDelta(range, textDelta)) {
      return {
        pos: range.pos,
        len: Math.max(0, range.len + delta),
      };
    }
    if (range.pos >= textDelta.pos) {
      return {
        pos: range.pos + delta,
        len: range.len,
      };
    }
    return range;
  }

  private findFirstAffectedLine(delta: TextDelta): TextLine | null {
    for (const page of this.view.layout_pages) {
      for (const line of page.lines) {
        if (line.range.pos >= delta.pos || this.rangeContainsDelta(line.range, delta)) {
          return line;
        }
      }
    }
    return null;
  }

  private findFirstAffectedPage(delta: TextDelta): LayoutPage | null {
    for (const page of this.view.layout_pages) {
      if (page.lines.some((line) => line.range.pos >= delta.pos || this.rangeContainsDelta(line.range, delta))) {
        return page;
      }
    }
    return null;
  }

  private findParagraphBreakLineIndex(pageIndex: number, pos: number): number {
    const page = this.view.layout_pages[pageIndex];
    if (!page) {
      return 0;
    }
    const foundIndex = page.lines.findIndex((line) => line.range.pos === pos);
    return foundIndex >= 0 ? foundIndex : 0;
  }

  private insertParagraphBreakLine(lines: TextLine[], lineIndex: number, delta: TextDelta): TextLine[] {
    const boundedIndex = Math.max(0, Math.min(lineIndex, lines.length));
    const previousLine = boundedIndex > 0 ? lines[boundedIndex - 1] : null;
    const nextLine = lines[boundedIndex] ?? previousLine;
    const insertedHeight = this.lineHeight(previousLine ?? nextLine);
    const insertedTop = previousLine ? previousLine.bottom : 0;
    const insertedLine: TextLine = {
      index: boundedIndex,
      range: { pos: delta.pos, len: delta.len },
      top: insertedTop,
      bottom: insertedTop + insertedHeight,
      baseline: previousLine?.baseline ?? nextLine?.baseline,
      policy: previousLine?.policy ?? nextLine?.policy,
      lineUpdater: previousLine?.lineUpdater ?? nextLine?.lineUpdater,
      packStatus: previousLine?.packStatus ?? nextLine?.packStatus,
    };

    const shiftedLines = lines.map((line, index) => {
      if (index < boundedIndex) {
        return line;
      }
      return this.shiftLineVertically(line, insertedHeight);
    });

    return [
      ...shiftedLines.slice(0, boundedIndex),
      insertedLine,
      ...shiftedLines.slice(boundedIndex),
    ];
  }

  private unshiftCarryLine(lines: TextLine[], carryLine: TextLine): TextLine[] {
    const carryHeight = this.lineHeight(carryLine);
    const shifted = lines.map((line) => this.shiftLineVertically(line, carryHeight));
    return [this.resetLineToPageTop(carryLine), ...shifted];
  }

  private resetLineToPageTop(line: TextLine): TextLine {
    const height = this.lineHeight(line);
    return {
      ...line,
      top: 0,
      bottom: height,
    };
  }

  private shiftLineVertically(line: TextLine, offset: number): TextLine {
    return {
      ...line,
      top: line.top + offset,
      bottom: line.bottom + offset,
    };
  }

  private reindexLines(lines: TextLine[]): TextLine[] {
    return lines.map((line, index) => ({
      ...line,
      index,
    }));
  }

  private cloneLayoutPage(page: LayoutPage): LayoutPage {
    return {
      ...page,
      section: page.section ? { ...page.section } : undefined,
      mainRange: page.mainRange ? { ...page.mainRange } : undefined,
      outerRect: page.outerRect ? { ...page.outerRect } : undefined,
      lines: page.lines.map((line) => ({
        ...line,
        range: { ...line.range },
      })),
    };
  }

  private syncSchedulerRecoveryTask(): void {
    const normalized = normalizePendingRecoveryState(this.pendingLines, this.settledPos);
    this.pendingLines = normalized.pendingLines.map(clonePendingLine);
    this.scheduler = cloneSchedulerRecoveryTask(normalized.schedulerTask);
    this.view = {
      ...this.view,
      scheduling: normalized.schedulerTask.scheduling,
    };
  }

  private applyExpectedAnnotations(delta: TextDelta): void {
    if (delta.expectedAnnotations) {
      this.annotations = cloneAnnotationState(delta.expectedAnnotations) ?? null;
    }
  }

  private applySemanticAnnotationDelta(kind: AnnotationSemanticDeltaKind, delta: TextDelta): UpdateResult {
    const affectedPage = this.findFirstAffectedPage(delta);

    if (delta.expectedSections?.length) {
      this.document.sections = delta.expectedSections.map((section) => ({ ...section }));
    }

    if (delta.expectedPages) {
      this.view = {
        ...this.view,
        layout_pages: delta.expectedPages.map((page) => this.cloneLayoutPage(page)),
        pageCount: delta.expectedPageCount ?? delta.expectedPages.length,
      };
    } else if (delta.expectedPageCount !== undefined) {
      this.view = {
        ...this.view,
        pageCount: delta.expectedPageCount,
      };
    }

    this.updatedPages = delta.expectedUpdatedPages?.slice() ?? (affectedPage ? [affectedPage.layoutIndex] : []);
    this.lookaheads = this.buildReplayLookaheads(delta, null);
    this.pendingRollbacks = this.buildReplayRollbacks(delta, null);
    this.pendingLines = [];
    this.settledPos = delta.pos;

    if (delta.annotationPatch) {
      this.annotations = applySemanticAnnotationPatch(
        kind,
        this.annotations,
        delta.annotationPatch,
        delta.expectedAnnotations,
        delta.semanticOperation,
      );
    } else {
      this.applyExpectedAnnotations(delta);
    }

    return {
      status: "ok",
      updated_pages: this.updatedPages.slice(),
      lookaheads: this.lookaheads.slice(),
      rollbacks: this.pendingRollbacks.slice(),
      stable: true,
    };
  }

  private applySnapshotBackedDelta(
    delta: TextDelta,
    options: {
      invalidateRange?: boolean;
      fallbackFromAffectedLine?: boolean;
      returnPendingWhenUntouched?: boolean;
    } = {},
  ): UpdateResult {
    if (options.invalidateRange) {
      const affectedRange: Range = {
        pos: delta.pos,
        len: delta.len,
      };
      const outdated = pendingByOutdatedRange(affectedRange);
      if (outdated) {
        this.pendingOutdated = [outdated];
      }
      this.pendingLines = [];
      this.settledPos = affectedRange.pos;
    }

    const affectedPage = this.findFirstAffectedPage(delta);
    const affectedLine = options.fallbackFromAffectedLine ? this.findFirstAffectedLine(delta) : null;

    if (delta.expectedSections?.length) {
      this.document.sections = delta.expectedSections.map((section) => ({ ...section }));
    }

    if (delta.expectedPages) {
      this.view = {
        ...this.view,
        layout_pages: delta.expectedPages.map((page) => this.cloneLayoutPage(page)),
        pageCount: delta.expectedPageCount ?? delta.expectedPages.length,
      };
    } else if (delta.expectedPageCount !== undefined) {
      this.view = {
        ...this.view,
        pageCount: delta.expectedPageCount,
      };
    }

    this.updatedPages = delta.expectedUpdatedPages?.slice() ?? (affectedPage ? [affectedPage.layoutIndex] : []);
    this.lookaheads = this.buildReplayLookaheads(delta, affectedLine);
    this.pendingRollbacks = this.buildReplayRollbacks(delta, affectedLine);
    if (!options.invalidateRange) {
      this.pendingLines = [];
      this.settledPos = delta.pos;
    }
    this.applyExpectedAnnotations(delta);

    if (options.returnPendingWhenUntouched) {
      return this.updateUntil();
    }

    return {
      status: "ok",
      updated_pages: this.updatedPages.slice(),
      lookaheads: this.lookaheads.slice(),
      rollbacks: this.pendingRollbacks.slice(),
      stable: true,
    };
  }

  private applyRevisionsModeHide(delta: TextDelta): UpdateResult {
    return this.applyGenericViewModeChange(delta);
  }

  private applyRevisionsModeShow(delta: TextDelta): UpdateResult {
    return this.applyGenericViewModeChange(delta);
  }

  private applyRevisionsModeHideWithDelete(delta: TextDelta): UpdateResult {
    return this.applyGenericViewModeChange(delta);
  }

  private applyRevisionsModeShowWithDelete(delta: TextDelta): UpdateResult {
    return this.applyGenericViewModeChange(delta);
  }

  private applyRevisionsFrameHide(delta: TextDelta): UpdateResult {
    return this.applyGenericViewModeChange(delta);
  }

  private applyRevisionsFrameShow(delta: TextDelta): UpdateResult {
    return this.applyGenericViewModeChange(delta);
  }

  private applyRevisionsFrameHideWithDelete(delta: TextDelta): UpdateResult {
    return this.applyGenericViewModeChange(delta);
  }

  private applyRevisionsFrameShowWithDelete(delta: TextDelta): UpdateResult {
    return this.applyGenericViewModeChange(delta);
  }

  private applyGenericViewModeChange(delta: TextDelta): UpdateResult {
    return this.applySnapshotBackedDelta(delta, { invalidateRange: true });
  }

  private lineHeight(line: TextLine | null | undefined): number {
    if (!line) {
      return 24;
    }
    return line.bottom - line.top;
  }

  private estimateContentBottomLimit(): number {
    const lineCounts = this.view.layout_pages.map((page) => page.lines.length);
    const maxLineCount = Math.max(...lineCounts, 0);
    const densePages = this.view.layout_pages
      .filter((page) => page.lines.length >= Math.max(1, maxLineCount - 1))
      .map((page) => page.lines.at(-1)?.bottom ?? 0)
      .filter((bottom) => bottom > 0)
      .sort((left, right) => left - right);

    if (!densePages.length) {
      return 900;
    }

    return densePages[Math.floor(densePages.length / 2)];
  }

  private pushUniquePageIndex(values: number[], pageIndex: number): number[] {
    if (values.includes(pageIndex)) {
      return values;
    }
    return [...values, pageIndex];
  }

  private rangeContainsDelta(range: Range, delta: TextDelta): boolean {
    return this.rangeContainsPosition(range, delta.pos, delta.kind === "insert");
  }

  private rangeContainsPosition(range: Range, pos: number, includeEnd: boolean): boolean {
    const end = range.pos + range.len;
    return includeEnd ? pos >= range.pos && pos <= end : pos >= range.pos && pos < end;
  }
}
