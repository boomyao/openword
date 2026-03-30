import type { OutdatedRange, Range, TextLine } from "../types";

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

