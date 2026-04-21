import type {
  TablePositioningIR,
  TablePropertiesIR,
  TableRowPropertiesIR,
  TableCellPropertiesIR,
} from "../ir/document";
import { OOXML_SHD_VAL_MAP } from "./shading-texture";

// ---------------------------------------------------------------------------
// WPS table property interfaces
// ---------------------------------------------------------------------------

export interface WpsTableWidth {
  type: number;    // 0=auto, 1=dxa(twips), 2=pct, 3=nil
  width: number;
}

export interface WpsTablePositioning {
  tblpX?: number;
  tblpY?: number;
  tblpXSpec?: string;
  tblpYSpec?: string;
  horzAnchor?: string;
  vertAnchor?: string;
  leftFromText?: number;
  rightFromText?: number;
  topFromText?: number;
  bottomFromText?: number;
  overlap?: boolean;
}

export interface WpsTableWrapInfo {
  mode: number;
  horiAnchor?: number;
  vertAnchor?: number;
}

export interface WpsNativeTableWrapPlacement {
  wrapInfo: WpsTableWrapInfo;
  tableXPos?: number;
  tableYPos?: number;
  leftFromText?: number;
  rightFromText?: number;
  topFromText?: number;
  bottomFromText?: number;
  /** Temporary inference until we recover OOXML tblOverlap semantics. */
  overLap: boolean;
}

export interface WpsTableProperties {
  /** Stable table identity for nested-table detection after cloning. */
  tableId?: number;
  style?: string;
  width?: WpsTableWidth;
  layout?: number;           // 0=auto, 1=fixed
  look?: number;
  jc?: number;               // 0=left, 1=center, 2=right
  indent?: number;           // twips
  cellSpacing?: number;      // twips
  /** Positioned/floating table metadata from OOXML w:tblpPr. */
  positioning?: WpsTablePositioning;
  borderTop?: WpsCellBorder;
  borderBottom?: WpsCellBorder;
  borderLeft?: WpsCellBorder;
  borderRight?: WpsCellBorder;
  borderInsideH?: WpsCellBorder;
  borderInsideV?: WpsCellBorder;
  /** Default cell margins in twips. */
  cellMarginTop?: number;
  cellMarginBottom?: number;
  cellMarginLeft?: number;
  cellMarginRight?: number;
  /** Column widths in twips from tblGrid (authoritative source for column widths). */
  gridColumnsTwip?: number[];
}

export interface WpsRowHeight {
  val: number;
  hRule: "auto" | "exact" | "atLeast";
}

export interface WpsTableRowProperties {
  height?: WpsRowHeight;
  isHeader?: boolean;
  cantSplit?: boolean;
  jc?: number;               // 0=left, 1=center, 2=right
}

export interface WpsCellBorder {
  type: number;    // 0=none, 1=single, etc.
  size: number;    // eighths of a point
  color: string;
  space: number;
}

export interface WpsTableCellProperties {
  width?: WpsTableWidth;
  gridSpan?: number;
  vertMerge?: number;        // 0=none, 1=restart, 2=continue
  /** Imported table-cell vertical align code: 0/1 normalize to top, 3=bottom. */
  vertAlign?: number;
  /** Raw OOXML vertical align token for narrow runtime overrides. */
  rawVerticalAlign?: string;
  shading?: string;
  shadingTexture?: number;
  shadingFillColor?: string;   // foreground/pattern color (WPS "fill")
  textDirection?: number;
  autoWrap?: boolean;
  borderTop?: WpsCellBorder;
  borderBottom?: WpsCellBorder;
  borderLeft?: WpsCellBorder;
  borderRight?: WpsCellBorder;
  borderTl2Br?: WpsCellBorder;
  borderTr2Bl?: WpsCellBorder;
  /** Per-cell margin overrides in twips. */
  marginTop?: number;
  marginBottom?: number;
  marginLeft?: number;
  marginRight?: number;
}

// ---------------------------------------------------------------------------
// Alignment mapping (shared by table and row jc)
// ---------------------------------------------------------------------------

const JC_MAP: Record<string, number> = {
  start: 0,
  left: 0,
  center: 1,
  right: 2,
  end: 2,
};

// ---------------------------------------------------------------------------
// Width type mapping
// ---------------------------------------------------------------------------

const WIDTH_TYPE_MAP: Record<string, number> = {
  auto: 0,
  dxa: 1,
  pct: 2,
  nil: 3,
};

const TABLE_WRAP_MODE_SQUARE = 0;

const TABLE_HORI_ANCHOR_MAP: Record<string, number> = {
  margin: 0,
  page: 1,
  column: 2,
  character: 3,
  leftMargin: 4,
  rightMargin: 5,
  insideMargin: 6,
  outsideMargin: 7,
};

const TABLE_VERT_ANCHOR_MAP: Record<string, number> = {
  margin: 0,
  page: 1,
  paragraph: 2,
  text: 2,
  line: 3,
  topMargin: 4,
  bottomMargin: 5,
  insideMargin: 6,
  outsideMargin: 7,
};

const TABLE_XPOS_SPEC_MAP: Record<string, number> = {
  left: 0,
  right: 32769,
  center: 32770,
  inside: 32771,
  outside: 32772,
};

const TABLE_YPOS_SPEC_MAP: Record<string, number> = {
  top: 32769,
  bottom: 32770,
  center: 32771,
  inside: 32772,
  outside: 32773,
};

// ---------------------------------------------------------------------------
// Vertical alignment mapping
// ---------------------------------------------------------------------------

const VERT_ALIGN_MAP: Record<string, number> = {
  top: 0,
  center: 1,
  bottom: 1,
  // WPS normalizes the unsupported alias value 1 back to TOP at runtime.
  both: 1,
};

// ---------------------------------------------------------------------------
// Text direction mapping
// ---------------------------------------------------------------------------

const TEXT_DIRECTION_MAP: Record<string, number> = {
  lrTb: 0,
  tbRl: 1,
  btLr: 2,
  lrTbV: 3,
  tbRlV: 4,
  tbLrV: 5,
};

// ---------------------------------------------------------------------------
// Height rule mapping
// ---------------------------------------------------------------------------

const HEIGHT_RULE_MAP: Record<string, "auto" | "exact" | "atLeast"> = {
  auto: "auto",
  exact: "exact",
  atLeast: "atLeast",
};

// ---------------------------------------------------------------------------
// Border style mapping (same as paragraph border styles)
// ---------------------------------------------------------------------------

// WPS 968d module border style IDs (verified from WPS UI: pc.d51969ce line 93940-93953)
const BORDER_STYLE_MAP: Record<string, number> = {
  none: 0, nil: 0, single: 1, thick: 1, dotted: 3,
  dashed: 4, dotDash: 5, dotDotDash: 6, double: 7,
  triple: 8, thinThickSmallGap: 9, thickThinSmallGap: 10,
  thinThickThinSmallGap: 11, thinThickMediumGap: 12,
  thickThinMediumGap: 13, thinThickThinMediumGap: 14,
  thinThickLargeGap: 15, thickThinLargeGap: 16,
  thinThickThinLargeGap: 17, wave: 18, doubleWave: 19,
  dashSmallGap: 20, dashDotStroked: 21,
  threeDEmboss: 22, threeDEngrave: 23, outset: 24, inset: 24,
};

function convertBorder(
  b: import("../ir/document").BorderDefIR | undefined,
  preserveExplicitNone: boolean = false,
): WpsCellBorder | undefined {
  if (!b || !b.type) return undefined;
  if (b.type === "none" || b.type === "nil") {
    return preserveExplicitNone
      ? {
        type: 0,
        size: 0,
        color: "#000000",
        space: b.space ?? 0,
      }
      : undefined;
  }
  return {
    type: BORDER_STYLE_MAP[b.type] ?? 1,
    size: b.size ?? 4,
    color: (b.color && b.color !== "auto") ? `#${b.color}` : "#000000",
    space: b.space ?? 0,
  };
}

// ---------------------------------------------------------------------------
// Conversion functions
// ---------------------------------------------------------------------------

function buildTableWidth(
  value: number | undefined,
  widthType: string | undefined,
): WpsTableWidth | undefined {
  if (value === undefined) return undefined;
  return {
    type: WIDTH_TYPE_MAP[widthType ?? "dxa"] ?? 1,
    width: value,
  };
}

function buildTablePositioning(
  positioning: TablePositioningIR | undefined,
): WpsTablePositioning | undefined {
  if (!positioning) {
    return undefined;
  }

  const result: WpsTablePositioning = {
    tblpX: positioning.tblpXTwip,
    tblpY: positioning.tblpYTwip,
    tblpXSpec: positioning.tblpXSpec,
    tblpYSpec: positioning.tblpYSpec,
    horzAnchor: positioning.horzAnchor,
    vertAnchor: positioning.vertAnchor,
    leftFromText: positioning.leftFromTextTwip,
    rightFromText: positioning.rightFromTextTwip,
    topFromText: positioning.topFromTextTwip,
    bottomFromText: positioning.bottomFromTextTwip,
    overlap: positioning.overlap,
  };

  return Object.values(result).some((value) => value !== undefined) ? result : undefined;
}

export function buildNativeTableWrapPlacement(
  positioning: TablePositioningIR | undefined,
): WpsNativeTableWrapPlacement | undefined {
  if (!positioning) {
    return undefined;
  }

  const tableXPos = positioning.tblpXSpec
    ? TABLE_XPOS_SPEC_MAP[positioning.tblpXSpec]
    : positioning.tblpXTwip;
  const tableYPos = positioning.tblpYSpec
    ? TABLE_YPOS_SPEC_MAP[positioning.tblpYSpec]
    : positioning.tblpYTwip;
  const horiAnchor = positioning.horzAnchor
    ? TABLE_HORI_ANCHOR_MAP[positioning.horzAnchor]
    : undefined;
  const vertAnchor = positioning.vertAnchor
    ? TABLE_VERT_ANCHOR_MAP[positioning.vertAnchor]
    : undefined;

  return {
    wrapInfo: {
      mode: TABLE_WRAP_MODE_SQUARE,
      horiAnchor,
      vertAnchor,
    },
    tableXPos,
    tableYPos,
    leftFromText: positioning.leftFromTextTwip,
    rightFromText: positioning.rightFromTextTwip,
    topFromText: positioning.topFromTextTwip,
    bottomFromText: positioning.bottomFromTextTwip,
    // Temporary inference until we recover explicit table-overlap evidence.
    overLap: positioning.overlap ?? true,
  };
}

export function convertTableProperties(
  props: TablePropertiesIR,
): WpsTableProperties {
  const result: WpsTableProperties = {};

  if (props.style !== undefined) {
    result.style = props.style;
  }

  const width = buildTableWidth(props.width, props.widthType);
  if (width) {
    result.width = width;
  }

  if (props.layout !== undefined) {
    result.layout = props.layout === "fixed" ? 1 : 0;
  }

  if (props.look !== undefined) {
    const parsed = parseInt(props.look, 16);
    if (!isNaN(parsed)) {
      result.look = parsed;
    }
  }

  if (props.jc !== undefined) {
    const mapped = JC_MAP[props.jc];
    if (mapped !== undefined) {
      result.jc = mapped;
    }
  }

  if (props.indentTwip !== undefined) {
    result.indent = props.indentTwip;
  }

  if (props.cellSpacingTwip !== undefined) {
    result.cellSpacing = props.cellSpacingTwip;
  }

  const positioning = buildTablePositioning(props.positioning);
  if (positioning) {
    result.positioning = positioning;
  }

  // Table-level borders
  const bt = convertBorder(props.borderTop, true);
  if (bt) result.borderTop = bt;
  const bb = convertBorder(props.borderBottom, true);
  if (bb) result.borderBottom = bb;
  const bl = convertBorder(props.borderLeft, true);
  if (bl) result.borderLeft = bl;
  const br = convertBorder(props.borderRight, true);
  if (br) result.borderRight = br;
  const bih = convertBorder(props.borderInsideH, true);
  if (bih) result.borderInsideH = bih;
  const biv = convertBorder(props.borderInsideV, true);
  if (biv) result.borderInsideV = biv;

  // Table-level default cell margins
  if (props.cellMarginTop !== undefined) result.cellMarginTop = props.cellMarginTop;
  if (props.cellMarginBottom !== undefined) result.cellMarginBottom = props.cellMarginBottom;
  if (props.cellMarginLeft !== undefined) result.cellMarginLeft = props.cellMarginLeft;
  if (props.cellMarginRight !== undefined) result.cellMarginRight = props.cellMarginRight;

  return result;
}

export function convertTableRowProperties(
  props: TableRowPropertiesIR,
): WpsTableRowProperties {
  const result: WpsTableRowProperties = {};

  if (props.heightTwip !== undefined) {
    const hRule = HEIGHT_RULE_MAP[props.heightRule ?? "auto"] ?? "auto";
    result.height = { val: props.heightTwip, hRule };
  }

  if (props.isHeader !== undefined) {
    result.isHeader = props.isHeader;
  }

  if (props.cantSplit !== undefined) {
    result.cantSplit = props.cantSplit;
  }

  if (props.jc !== undefined) {
    const mapped = JC_MAP[props.jc];
    if (mapped !== undefined) {
      result.jc = mapped;
    }
  }

  return result;
}

export function convertTableCellProperties(
  props: TableCellPropertiesIR,
): WpsTableCellProperties {
  const result: WpsTableCellProperties = {};

  const width = buildTableWidth(props.width, props.widthType);
  if (width) {
    result.width = width;
  }

  if (props.gridSpan !== undefined) {
    result.gridSpan = props.gridSpan;
  }

  if (props.verticalMerge !== undefined) {
    if (props.verticalMerge === "restart") {
      result.vertMerge = 1;
    } else {
      // "continue" or bare vMerge attribute
      result.vertMerge = 2;
    }
  }

  if (props.verticalAlign !== undefined) {
    result.rawVerticalAlign = props.verticalAlign;
    const mapped = VERT_ALIGN_MAP[props.verticalAlign];
    if (mapped !== undefined) {
      result.vertAlign = mapped;
    }
  }

  if (props.shading !== undefined) {
    result.shading = props.shading.startsWith("#") ? props.shading : `#${props.shading}`;
  }
  if (props.shadingVal && OOXML_SHD_VAL_MAP[props.shadingVal] !== undefined) {
    result.shadingTexture = OOXML_SHD_VAL_MAP[props.shadingVal];
  }
  if (props.shadingForeColor) {
    result.shadingFillColor = props.shadingForeColor.startsWith("#")
      ? props.shadingForeColor : `#${props.shadingForeColor}`;
  }

  if (props.textDirection !== undefined) {
    const mapped = TEXT_DIRECTION_MAP[props.textDirection];
    if (mapped !== undefined) {
      result.textDirection = mapped;
    }
  }

  if (props.noWrap !== undefined) {
    result.autoWrap = !props.noWrap;
  }

  // Cell-level explicit none/nil must survive conversion; otherwise the
  // layout layer incorrectly falls back to table defaults and overdraws
  // borders that OOXML/WPS explicitly suppress.
  const cbt = convertBorder(props.borderTop, true);
  if (cbt) result.borderTop = cbt;
  const cbb = convertBorder(props.borderBottom, true);
  if (cbb) result.borderBottom = cbb;
  const cbl = convertBorder(props.borderLeft, true);
  if (cbl) result.borderLeft = cbl;
  const cbr = convertBorder(props.borderRight, true);
  if (cbr) result.borderRight = cbr;
  const ctl2br = convertBorder(props.borderTl2Br);
  if (ctl2br) result.borderTl2Br = ctl2br;
  const ctr2bl = convertBorder(props.borderTr2Bl);
  if (ctr2bl) result.borderTr2Bl = ctr2bl;

  // Per-cell margin overrides
  if (props.marginTop !== undefined) result.marginTop = props.marginTop;
  if (props.marginBottom !== undefined) result.marginBottom = props.marginBottom;
  if (props.marginLeft !== undefined) result.marginLeft = props.marginLeft;
  if (props.marginRight !== undefined) result.marginRight = props.marginRight;

  return result;
}
