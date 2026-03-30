import { pendingByOutdatedRange } from "./invalidation/range";
import { closureRollback, pendingByOutdatedAndResumeInfo, resumeByLookaheads } from "./recovery/lookahead";
import { updatePage, updateView } from "./layout/page-updater";
import { measureChars } from "./layout/line-updater";
import type {
  DocumentModel,
  LayoutPage,
  Lookahead,
  OutdatedRange,
  Range,
  Rollback,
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
  scheduler: unknown;
  pendingOutdated: OutdatedRange[];
  pendingRollbacks: Rollback[];
  updatedPages: number[];

  constructor(snapshot: UpdaterSnapshot) {
    this.data = snapshot.data;
    this.document = snapshot.document;
    this.view = snapshot.view;
    this.glyphpool = snapshot.glyphpool;
    this.autonum = snapshot.autonum;
    this.lookaheads = snapshot.lookaheads ?? [];
    this.scheduler = snapshot.scheduler;
    this.pendingOutdated = [];
    this.pendingRollbacks = snapshot.rollbacks ?? [];
    this.updatedPages = [];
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
    // The scheduling strategy will be filled in after the recovery pipeline is stabilized.
  }

  updateUntil(): UpdateResult {
    return {
      status: this.updatedPages.length ? "ok" : "pending",
      updated_pages: this.updatedPages.slice(),
      lookaheads: this.lookaheads.slice(),
      rollbacks: this.pendingRollbacks.slice(),
      stable: this.updatedPages.length > 0,
    };
  }

  measureChars(text: string, width?: number): number {
    return measureChars(text, width ? { family: "default", size: 12, width } : undefined);
  }

  pendingByOutdatedAndResumeInfo(outdated: OutdatedRange[] = [], lookaheads: Lookahead[] = []) {
    return pendingByOutdatedAndResumeInfo(outdated, lookaheads);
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
    const affectedRange: Range = {
      pos: delta.pos,
      len: delta.kind === "insert" ? 0 : delta.len,
    };
    const outdated = pendingByOutdatedRange(affectedRange);
    if (outdated) {
      this.pendingOutdated = [outdated];
    }

    const signedDelta = delta.kind === "insert" ? delta.len : -delta.len;
    const affectedPage = this.findFirstAffectedPage(delta);
    const affectedLine = this.findFirstAffectedLine(delta);
    const nextPages = this.view.layout_pages.map((page) => this.applyDeltaToPage(page, delta, signedDelta));
    this.view = updateView(this.view, nextPages);
    this.updatedPages = affectedPage ? [affectedPage.layoutIndex] : [];
    this.lookaheads = this.buildReplayLookaheads(delta, affectedLine);
    this.pendingRollbacks = this.buildReplayRollbacks(delta, affectedLine);
    return this.updateUntil();
  }

  private buildReplayLookaheads(delta: TextDelta, affectedLine: TextLine | null): Lookahead[] {
    const rollbacks = this.buildReplayRollbacks(delta, affectedLine);
    return rollbacks.map((rollback) => ({
      begin: rollback.begin,
      end: rollback.end,
      type: "rollback",
    }));
  }

  private buildReplayRollbacks(delta: TextDelta, affectedLine: TextLine | null): Rollback[] {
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

  private rangeContainsDelta(range: Range, delta: TextDelta): boolean {
    return this.rangeContainsPosition(range, delta.pos, delta.kind === "insert");
  }

  private rangeContainsPosition(range: Range, pos: number, includeEnd: boolean): boolean {
    const end = range.pos + range.len;
    return includeEnd ? pos >= range.pos && pos <= end : pos >= range.pos && pos < end;
  }
}
