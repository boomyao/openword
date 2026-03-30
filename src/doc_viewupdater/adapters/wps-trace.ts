import type {
  BaselineStep,
  Lookahead,
  Rollback,
  UpdateRequest,
  UpdateResult,
} from "../types";

export interface TraceRange {
  begin: number;
  end: number;
}

export interface WpsTraceRecord {
  seq: number;
  phase?: "enter" | "exit" | "event";
  method: string;
  op_id?: string;
  page_count?: number | null;
  range?: TraceRange | null;
  line?: unknown;
  lookaheads?: Lookahead[];
  rollbacks?: Rollback[];
  updated_pages?: number[];
  args?: Record<string, unknown>;
  result?: unknown;
  status?: string;
}

export function parseTraceLine(line: string): WpsTraceRecord | null {
  if (!line.trim()) {
    return null;
  }
  try {
    return JSON.parse(line) as WpsTraceRecord;
  } catch {
    return null;
  }
}

export function parseTrace(text: string): WpsTraceRecord[] {
  return text
    .split(/\r?\n/)
    .map((line) => parseTraceLine(line))
    .filter((record): record is WpsTraceRecord => record !== null);
}

export function normalizeTraceRecord(record: WpsTraceRecord): UpdateRequest {
  return {
    range: record.range
      ? { pos: record.range.begin, len: Math.max(0, record.range.end - record.range.begin) }
      : undefined,
    line: record.line as never,
    updated_pages: record.updated_pages ?? [],
    lookaheads: record.lookaheads ?? [],
    rollbacks: record.rollbacks ?? [],
    args: record.args ?? {},
  };
}

export function toUpdateResult(record: WpsTraceRecord): UpdateResult {
  return {
    status: (record.status as UpdateResult["status"]) ?? "pending",
    updated_pages: record.updated_pages ?? [],
    lookaheads: record.lookaheads ?? [],
    rollbacks: record.rollbacks ?? [],
    stable: record.phase === "exit",
    result: record.result,
  };
}

export interface TraceSummary {
  recordCount: number;
  firstSeq: number | null;
  lastSeq: number | null;
  firstOpId: string | null;
  updatedPages: number[];
  lookaheadCount: number;
  rollbackCount: number;
  pageCounts: number[];
  methods: Record<string, number>;
}

export function summarizeTrace(records: WpsTraceRecord[]): TraceSummary {
  const updatedPages = new Set<number>();
  const pageCounts = new Set<number>();
  const methods: Record<string, number> = {};
  let lookaheadCount = 0;
  let rollbackCount = 0;

  records.forEach((record) => {
    methods[record.method] = (methods[record.method] ?? 0) + 1;
    (record.updated_pages ?? []).forEach((pageIndex) => updatedPages.add(pageIndex));
    (record.lookaheads ?? []).forEach(() => {
      lookaheadCount += 1;
    });
    (record.rollbacks ?? []).forEach(() => {
      rollbackCount += 1;
    });
    if (typeof record.page_count === "number") {
      pageCounts.add(record.page_count);
    }
  });

  return {
    recordCount: records.length,
    firstSeq: records[0]?.seq ?? null,
    lastSeq: records.at(-1)?.seq ?? null,
    firstOpId: records[0]?.op_id ?? null,
    updatedPages: [...updatedPages].sort((a, b) => a - b),
    lookaheadCount,
    rollbackCount,
    pageCounts: [...pageCounts].sort((a, b) => a - b),
    methods,
  };
}

export interface TraceComparison {
  ok: boolean;
  mismatches: string[];
  summary: TraceSummary;
}

export function compareStepToTrace(step: BaselineStep, records: WpsTraceRecord[]): TraceComparison {
  const summary = summarizeTrace(records);
  const mismatches: string[] = [];
  const expectedTraceCount = typeof step.input.traceRecordCount === "number" ? step.input.traceRecordCount : null;

  if (expectedTraceCount != null && summary.recordCount !== expectedTraceCount) {
    mismatches.push(`traceRecordCount mismatch: expected ${expectedTraceCount}, got ${summary.recordCount}`);
  }

  if (expectedTraceCount === 0) {
    return {
      ok: mismatches.length === 0,
      mismatches,
      summary,
    };
  }

  const expectedUpdatedPages = step.stableAfter.engineState.updatedPages.join(",");
  const actualUpdatedPages = summary.updatedPages.join(",");
  if (expectedUpdatedPages !== actualUpdatedPages) {
    mismatches.push(`updatedPages mismatch: expected [${expectedUpdatedPages}], got [${actualUpdatedPages}]`);
  }

  if (summary.lookaheadCount !== step.stableAfter.engineState.lookaheads.length) {
    mismatches.push(
      `lookaheadCount mismatch: expected ${step.stableAfter.engineState.lookaheads.length}, got ${summary.lookaheadCount}`,
    );
  }

  if (summary.rollbackCount !== step.stableAfter.engineState.rollbacks.length) {
    mismatches.push(
      `rollbackCount mismatch: expected ${step.stableAfter.engineState.rollbacks.length}, got ${summary.rollbackCount}`,
    );
  }

  if (summary.firstSeq !== 1) {
    mismatches.push(`trace should start at seq 1, got ${summary.firstSeq ?? "null"}`);
  }

  if (summary.firstOpId !== "op-000001") {
    mismatches.push(`trace should start at op-000001, got ${summary.firstOpId ?? "null"}`);
  }

  return {
    ok: mismatches.length === 0,
    mismatches,
    summary,
  };
}
