import type { OutdatedRange, PendingLine, Range, TextLine } from "../types";

export function pendingByOutdatedRange(range?: Range, lines: TextLine[] = []): OutdatedRange | null {
  if (!range) {
    return null;
  }
  return {
    begin: range.pos,
    end: range.pos + range.len,
    lines,
  };
}

export function flagByRange(range?: Range): OutdatedRange | null {
  return range ? pendingByOutdatedRange(range) : null;
}

export function makesureOutdatedInfo(range?: Range, lines: TextLine[] = []): OutdatedRange[] {
  const outdated = pendingByOutdatedRange(range, lines);
  return outdated ? [outdated] : [];
}

export function pendingByRange(
  range: { begin: number; end: number } | Range | undefined,
  pendingLines: PendingLine[] = [],
): PendingLine[] {
  if (!range) {
    return [];
  }
  const begin = "pos" in range ? range.pos : range.begin;
  const end = "pos" in range ? range.pos + range.len : range.end;
  return pendingLines
    .filter((pendingLine) => pendingLine.range.begin < end && begin < pendingLine.range.end)
    .map((pendingLine) => ({
      ...pendingLine,
      range: { ...pendingLine.range },
      lines: pendingLine.lines.map((line) => ({
        ...line,
        range: { ...line.range },
      })),
    }));
}
