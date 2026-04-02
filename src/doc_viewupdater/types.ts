export interface Range {
  pos: number;
  len: number;
}

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface Section {
  sectionIndex: number;
  startPage: number;
  pageNum: number;
  end?: number;
  appendPrevSection?: boolean;
  markType?: string;
}

export interface TextLine {
  index?: number;
  range: Range;
  top: number;
  bottom: number;
  baseline?: number;
  indentX?: number;
  policy?: string;
  lineUpdater?: string;
  packStatus?: string;
  layoutType?: "TextLine" | "TableLine" | string;
  isControlLine?: boolean;
  hasFootnotes?: boolean;
  canCompress?: boolean;
  adjHeight?: number;
  beforeSpace?: number;
  afterSpace?: number;
  maxBottomBorder?: number;
  embedCommitted?: boolean;
  layerCreated?: boolean;
  border?: {
    beforeWidth?: number;
    afterWidth?: number;
  };
}

export interface Pack {
  range: Range;
  host?: string;
  outerRect?: Rect;
  lookaheadPosOfLayers?: number[];
  settledPos?: number;
  brokenInfo?: string;
}

export interface Lookahead {
  begin: number;
  end: number;
  type: "breakingLine" | "breakingPack" | "rollback" | string;
  breakingLine?: boolean;
  breakingPack?: boolean;
  host?: string | null;
  hostPath?: string | null;
  host_path?: string | null;
}

export interface Rollback {
  begin: number;
  end: number;
  hostPath?: string | null;
  host_path?: string | null;
}

export interface CapturedObject {
  kind: string;
  range: Range;
  rect?: Rect;
  wrapMode?: string;
  anchorRange?: Range;
}

export interface RevisionSnapshot {
  rcId?: string | null;
  pos: number;
  len: number;
  revisionType?: number | string | null;
  content?: string | null;
  userId?: string | null;
  username?: string | null;
}

export interface CommentSnapshot {
  commentId?: string | null;
  rcId?: string | null;
  range: Range;
  bodyRange?: Range;
  author?: string | null;
  text?: string | null;
  local?: boolean;
}

export interface AnnotationRenderSnapshot {
  kind: string;
  id?: string | null;
  className?: string;
  text?: string;
  rect?: Rect;
}

export interface CommentDraftSnapshot {
  visible: boolean;
  anchor?: Range;
  text?: string;
  rect?: Rect;
}

export interface AnnotationFilterOption {
  label: string;
  value: string;
}

export type RevisionFilterTimeRange =
  | string[]
  | Record<string, unknown>
  | null;

export interface RevisionFilterSnapshot {
  users: AnnotationFilterOption[];
  types: AnnotationFilterOption[];
  from?: string | null;
  to?: string | null;
  timeRange?: RevisionFilterTimeRange;
}

export interface AnnotationState {
  trackChanges: boolean;
  revisionVisible?: boolean;
  commentsVisible?: boolean;
  revisionFilterOpen?: boolean;
  revisionFilterParams?: RevisionFilterSnapshot | null;
  revisions: RevisionSnapshot[];
  comments: CommentSnapshot[];
  rendered: AnnotationRenderSnapshot[];
  commentDraft?: CommentDraftSnapshot | null;
}

export interface AnnotationPatch {
  trackChanges?: boolean;
  revisionVisible?: boolean;
  commentsVisible?: boolean;
  revisionFilterOpen?: boolean;
  revisionFilterParams?: RevisionFilterSnapshot | null;
  revisions?: RevisionSnapshot[];
  comments?: CommentSnapshot[];
  rendered?: AnnotationRenderSnapshot[];
  commentDraft?: CommentDraftSnapshot | null;
}

export type AnnotationSemanticDeltaKind =
  | "annotation-change"
  | "revision-filter-change"
  | "review-visibility-change"
  | "comment-state-change"
  | "revision-state-change"
  | "annotation-render-change";

export interface EngineState {
  updatedPages: number[];
  lookaheads: Lookahead[];
  rollbacks: Rollback[];
  settled?: boolean;
}

export interface OutdatedRange {
  begin: number;
  end: number;
  lines?: TextLine[];
  pageIndex?: number;
  beginLineIndex?: number;
  endLineIndex?: number;
  hostUpdater?: string;
  hostPath?: string;
}

export interface LayoutPage {
  layoutIndex: number;
  pageNum: number;
  section?: Section;
  mainRange?: Range;
  outerRect?: Rect;
  isBroken?: boolean;
  isSecFirstPage?: boolean;
  hostUpdater?: string;
  lines: TextLine[];
}

export interface DocumentModel {
  sections: Section[];
  documentFields?: unknown;
  footnotes?: unknown;
  endnotes?: unknown;
  footnoteBodys?: unknown;
  endnoteBodys?: unknown;
  viewSettings?: unknown;
  concernRanges?: OutdatedRange[];
}

export interface ViewModel {
  layout_pages: LayoutPage[];
  pageCount: number;
  pagePos?: number[];
  pageWidths?: number[];
  page_heights?: number[];
  outer_rects?: Rect[];
  expired?: boolean;
  scheduling?: boolean;
  secPageCountCache?: Record<string, number>;
}

export interface LayoutSnapshot {
  pageCount: number;
  sections: Section[];
  pages: LayoutPage[];
  objects: CapturedObject[];
  engineState: EngineState;
  annotations?: AnnotationState;
}

export interface FontMetrics {
  family: string;
  size: number;
  width: number;
}

export type LayoutLinePolicyName =
  | "snippet"
  | "table"
  | "text";

export interface LineCompressionState {
  bForbidCompress: boolean;
  bLESsCanCompress: boolean;
  bExistLESs: boolean;
  spaceMaxComSpace: number;
  puncMaxComSpace: number;
  otherMaxComSpace: number;
  spaceComList: number[];
  puncComList: number[];
  otherComList: number[];
}

export interface TextLineSpacingState {
  isHeightOrMargin: boolean;
  bMetricOrPercent: boolean;
  bFixedOrMin: boolean;
  rule: number;
  val: number;
}

export interface TextLineStatus {
  begin: number;
  end: number;
  width: number;
  lastBreak: number;
  maxFontSize: number;
  availableWidth: number;
  lineIndex: number;
  policy: LayoutLinePolicyName;
  paragraphStyle: "title" | "heading" | "body" | "blank";
  lineUpdater: string;
  lineCompress: LineCompressionState;
  forbidSpaceExceed: boolean;
  lineSpacing: TextLineSpacingState;
  gridMode: number;
  canDoCompress: boolean;
  isOverLineEndBySpace: boolean;
  overLineEndFirstSpacePos?: number;
}

export type FontScriptClass =
  | "cjk"
  | "latin-upper"
  | "latin-lower"
  | "digit"
  | "space"
  | "punct"
  | "symbol";

export interface StaticLayoutWrapHint {
  prefix: string;
  lines: string[];
}

export interface StaticLayoutConfig {
  pageWidth: number;
  pageHeight: number;
  pageGap: number;
  contentWidth: number;
  contentHeight: number;
  contentOriginX: number;
  contentOriginY: number;
  defaultFontFamily: string;
  defaultFontSize: number;
  titleFontFamily: string;
  titleFontSize: number;
  bodyLineHeight: number;
  titleLineHeight: number;
  blankLineHeight: number;
  baselineRatio: number;
  paragraphWrapHints?: StaticLayoutWrapHint[];
  paragraphLeadingWrapHints?: StaticLayoutWrapHint[];
}

export interface StaticParagraph {
  index: number;
  begin: number;
  end: number;
  text: string;
  style?: "title" | "heading" | "body" | "blank";
  firstLineIndent?: number;
  forcePageBreakBefore?: boolean;
}

export interface StaticStyleSpan {
  begin: number;
  end: number;
  fontFamily?: string;
  fontSize?: number;
}

export interface LayoutLinePolicy {
  name: LayoutLinePolicyName;
  allowBreak: boolean;
  acceptsParagraph(paragraph: StaticParagraph): boolean;
}

export interface StaticTextLine extends TextLine {
  text: string;
  fontSize: number;
  measuredWidth: number;
  linePolicy?: LayoutLinePolicyName;
  lineCompress?: LineCompressionState;
  lineSpacing?: TextLineSpacingState;
}

export interface LayoutLineInvalidation {
  pageIndex: number;
  beginLineIndex: number;
  endLineIndex: number;
  beginPos: number;
  endPos: number;
  hostPath: string;
  lines: StaticTextLine[];
}

export interface PendingLine {
  pageIndex: number;
  hostPath: string;
  beginLineIndex: number;
  endLineIndex: number;
  range: {
    begin: number;
    end: number;
  };
  lines: TextLine[];
}

export interface PendingRecoveryState {
  pendingLines: PendingLine[];
  settledPos: number;
}

export interface PendingHostRecovery {
  hostPath: string;
  pageIndex: number;
  range: {
    begin: number;
    end: number;
  };
  pendingLineCount: number;
  pendingLines: PendingLine[];
}

export interface SchedulerPackTask {
  hostPath: string;
  pageIndex: number;
  beginLineIndex: number;
  endLineIndex: number;
  lineCount: number;
  range: {
    begin: number;
    end: number;
  };
  linePolicyNames: LayoutLinePolicyName[];
  toolkitBound: boolean;
  settled: boolean;
  cached: boolean;
  pulledPrev: boolean;
  pushedNext: boolean;
  pushedNextHost: boolean;
  finalInHost: boolean;
  settledPos: number;
  previousPackRange?: {
    begin: number;
    end: number;
  } | null;
  nextPackRange?: {
    begin: number;
    end: number;
  } | null;
}

export interface SchedulerHostTask {
  hostPath: string;
  pageIndex: number;
  conflicting: boolean;
  checked: boolean;
  entered: boolean;
  left: boolean;
  packUpdaterCreated: boolean;
  packToolkitBound: boolean;
  lanePolicyName: string | null;
  firstPackRange?: {
    begin: number;
    end: number;
  } | null;
  finalPackRange?: {
    begin: number;
    end: number;
  } | null;
  lastPackRange?: {
    begin: number;
    end: number;
  } | null;
  linePolicyNames: LayoutLinePolicyName[];
  cachedPackRanges: Array<{
    begin: number;
    end: number;
  }>;
  pendingPacks: SchedulerPackTask[];
}

export interface SchedulerPageTask {
  pageIndex: number;
  entered: boolean;
  hasUpdate: boolean;
  usablePending: boolean;
  prevSettledPos: number | null;
  compatWithPrev: boolean;
  compatWithNext: boolean;
  pushSelected: boolean;
  pushDropped: boolean;
  pushClearCache: boolean;
  linked: boolean;
  linkedLayoutIndex: number | null;
  linkedOuterTop: number | null;
  oldOuterTop: number | null;
  pushMode: "none" | "pending-at" | "move-up" | "move-down" | "up-size" | "stable";
  pushPendingAt: boolean;
  pushMoved: boolean;
  pushMoveDirection: "none" | "up" | "down";
  pushUpSized: boolean;
  cleanedMotionFlags: boolean;
  pageDoneVisited: boolean;
  pageDoneTerminal: boolean;
  pageDoneBreakAfter: boolean;
  reused: boolean;
  remade: boolean;
  coreRectPushed: boolean;
  decorativeBound: boolean;
  firstPackEnsured: boolean;
  settledPos: number;
  pendingPos: number;
  decorativePushed: boolean;
  decorativeUpdated: boolean;
  contentPushed: boolean;
  contentUpdated: boolean;
  cleaned: boolean;
  left: boolean;
  hosts: SchedulerHostTask[];
}

export interface SchedulerRecoveryTask {
  scheduling: boolean;
  settledPos: number;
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
  pages: SchedulerPageTask[];
  pendingHosts: PendingHostRecovery[];
  nextPendingLine?: PendingLine | null;
}

export interface RenderPageCommand {
  kind: "page";
  pageIndex: number;
  rect: Rect;
}

export interface RenderTextCommand {
  kind: "text";
  pageIndex: number;
  text: string;
  x: number;
  y: number;
  fontFamily: string;
  fontSize: number;
}

export type RenderCommand = RenderPageCommand | RenderTextCommand;

export interface UpdateRequest {
  range?: Range;
  line?: TextLine;
  updated_pages?: number[];
  lookaheads?: Lookahead[];
  rollbacks?: Rollback[];
  args?: Record<string, unknown>;
}

export interface TextDelta {
  kind:
    | "insert"
    | "delete"
    | "paragraph-break"
    | "style-change"
    | "view-mode-change"
    | AnnotationSemanticDeltaKind
    | "tracked-delete"
    | "comment-deletion";
  pos: number;
  len: number;
  pageIndex?: number;
  lineIndex?: number;
  style?: string;
  semanticOperation?: string;
  nextLayoutText?: string;
  nextStyleSpans?: StaticStyleSpan[];
  layoutStrategy?: "generic" | "templated";
  expectedPageCount?: number;
  expectedSections?: Section[];
  expectedPages?: LayoutPage[];
  expectedUpdatedPages?: number[];
  expectedLookaheads?: Lookahead[];
  expectedRollbacks?: Rollback[];
  expectedAnnotations?: AnnotationState;
  annotationPatch?: AnnotationPatch;
}

export interface UpdateResult {
  status: "ok" | "error" | "pending";
  updated_pages: number[];
  lookaheads: Lookahead[];
  rollbacks: Rollback[];
  stable: boolean;
  result?: unknown;
}

export interface BaselineEnvironment {
  engine: string;
  fontsHash: string;
  metricsHash: string;
}

export interface BaselineDocument {
  docId: string;
  title: string;
  sourceHash: string;
  environment: BaselineEnvironment;
  initialState: LayoutSnapshot;
}

export interface BaselineStep {
  stepId: string;
  type: string;
  input: Record<string, unknown>;
  before: LayoutSnapshot;
  after: LayoutSnapshot;
  stableAfter: LayoutSnapshot;
  status: "pass" | "warn" | "fail";
  timings?: {
    applyMs?: number;
    settleMs?: number;
  };
}

export interface BaselineSample {
  schemaVersion: string;
  sampleId: string;
  document: BaselineDocument;
  steps: BaselineStep[];
}

export interface UpdaterSnapshot {
  data: unknown;
  document: DocumentModel;
  view: ViewModel;
  staticLayout?: {
    text: string;
    styleSpans?: StaticStyleSpan[];
    config?: StaticLayoutConfig;
  };
  annotations?: AnnotationState;
  glyphpool?: unknown;
  autonum?: unknown;
  lookaheads?: Lookahead[];
  rollbacks?: Rollback[];
  pendingLines?: PendingLine[];
  settledPos?: number;
  scheduler?: unknown;
}

export interface UpdaterHooks {
  onBeforeInsertText?: (range?: Range) => void;
  onInsertText?: (range?: Range) => void;
  onBeforeDeleteText?: (range?: Range) => void;
  onDeleteText?: (range?: Range) => void;
  onChpxChanged?: (range?: Range) => void;
  onPapxChanged?: (range?: Range) => void;
  onBeforeFontUpdate?: (range?: Range) => void;
}
