import type {
  TablePropertiesIR,
  TableRowPropertiesIR,
  TableCellPropertiesIR,
} from "../ir/document";

// ---------------------------------------------------------------------------
// WPS table property interfaces
// ---------------------------------------------------------------------------

export interface WpsTableWidth {
  type: number;    // 0=auto, 1=dxa(twips), 2=pct, 3=nil
  width: number;
}

export interface WpsTableProperties {
  style?: string;
  width?: WpsTableWidth;
  layout?: number;           // 0=auto, 1=fixed
  look?: number;
  jc?: number;               // 0=left, 1=center, 2=right
  indent?: number;           // twips
  cellSpacing?: number;      // twips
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

export interface WpsTableCellProperties {
  width?: WpsTableWidth;
  gridSpan?: number;
  vertMerge?: number;        // 0=none, 1=restart, 2=continue
  vertAlign?: number;        // 0=top, 1=center, 2=bottom
  shading?: string;
  textDirection?: number;
  autoWrap?: boolean;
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

// ---------------------------------------------------------------------------
// Vertical alignment mapping
// ---------------------------------------------------------------------------

const VERT_ALIGN_MAP: Record<string, number> = {
  top: 0,
  center: 1,
  bottom: 2,
  both: 3,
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
    const mapped = VERT_ALIGN_MAP[props.verticalAlign];
    if (mapped !== undefined) {
      result.vertAlign = mapped;
    }
  }

  if (props.shading !== undefined) {
    result.shading = props.shading;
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

  return result;
}
