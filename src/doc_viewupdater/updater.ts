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
    this.pendingRollbacks = [];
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
    const nextPages = this.view.layout_pages.map((page) => this.applyDeltaToPage(page, delta.pos, signedDelta));
    const firstAffectedPage = nextPages.find((page) => page.lines.some((line) => line.range.pos >= delta.pos || this.lineContains(line.range, delta.pos)));
    this.view = updateView(this.view, nextPages);
    this.updatedPages = firstAffectedPage ? [firstAffectedPage.layoutIndex] : [];
    this.lookaheads = [
      {
        begin: delta.pos,
        end: delta.pos + delta.len,
        type: "breakingLine",
        breakingLine: true,
      },
    ];
    this.pendingRollbacks = [
      {
        begin: delta.pos,
        end: delta.pos + delta.len,
        hostPath: firstAffectedPage ? `page>${firstAffectedPage.layoutIndex}` : "page>0",
      },
    ];
    return this.updateUntil();
  }

  private applyDeltaToPage(page: LayoutPage, pos: number, delta: number): LayoutPage {
    return {
      ...page,
      mainRange: page.mainRange ? this.shiftRange(page.mainRange, pos, delta) : page.mainRange,
      lines: page.lines.map((line) => ({
        ...line,
        range: this.shiftLineRange(line.range, pos, delta),
      })),
    };
  }

  private shiftLineRange(range: Range, pos: number, delta: number): Range {
    if (this.lineContains(range, pos)) {
      return {
        pos: range.pos,
        len: Math.max(0, range.len + delta),
      };
    }
    if (range.pos >= pos) {
      return {
        pos: range.pos + delta,
        len: range.len,
      };
    }
    return range;
  }

  private shiftRange(range: Range, pos: number, delta: number): Range {
    if (this.lineContains(range, pos)) {
      return {
        pos: range.pos,
        len: Math.max(0, range.len + delta),
      };
    }
    if (range.pos >= pos) {
      return {
        pos: range.pos + delta,
        len: range.len,
      };
    }
    return range;
  }

  private lineContains(range: Range, pos: number): boolean {
    return pos >= range.pos && pos < range.pos + range.len;
  }
}
