import type { ResolvedPapx } from "../document/property-resolver";

interface MirrorIndentSettings {
  mirrorMargins?: boolean;
  gutterPos?: number;
}

export function applyMirrorIndents(
  papx: ResolvedPapx,
  settings: MirrorIndentSettings | undefined,
  pageIndex: number,
): ResolvedPapx {
  if (!settings?.mirrorMargins) return papx;
  if ((settings.gutterPos ?? 0) === 1) return papx;
  if ((pageIndex + 1) % 2 !== 0) return papx;
  if (papx.leftIndent === papx.rightIndent) return papx;
  return {
    ...papx,
    leftIndent: papx.rightIndent,
    rightIndent: papx.leftIndent,
  };
}
