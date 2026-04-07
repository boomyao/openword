/**
 * Wraps a WpsDocumentOutput into the server init data format consumed by
 * the WPS Web SDK's `applyServerInitData(initData)` method on the
 * transaction manager (`g_rpt`).
 *
 * The init data is a versioned envelope that contains:
 * - A workspace object (id=1) holding the document payload
 * - Registered sub-objects (stylesheet, font table, text stream, etc.)
 * - Cross-references between objects via __objRefers
 * - Text content packaged as workspace forward ops
 */

import type { WpsDocumentOutput, WpsStyleDef } from "./types";

// ---------------------------------------------------------------------------
// Object type constants (from WPS e494 module)
// ---------------------------------------------------------------------------

export const enum OType {
  Nake = 0,
  Data = 1,
  Vector = 2,
  Custom = 3,
  DelayVector = 4,
}

// ---------------------------------------------------------------------------
// Init data interfaces
// ---------------------------------------------------------------------------

/** A registered object in the init data's newObjs array. */
export interface WpsNewObj {
  id: number;
  type: OType;
  clsname?: string;
  top?: boolean;
  data: Record<string, unknown>;
}

/**
 * Cross-reference between parent object field and a child object.
 *
 * IMPORTANT: The WPS SDK's `assembleNewObjects` accesses `parent` as a
 * direct JS object reference (e.g. `s = o.parent; s[o.field] = ...`).
 * Before passing to the SDK, call `resolveObjReferParents()` to convert
 * numeric IDs to actual object references.
 */
export interface WpsObjRefer {
  parent: number;
  field?: string;
  index?: number;
  oid: number;
  isArr?: boolean;
}

/** A single version entry inside the init data envelope. */
export interface WpsVersionEntry {
  type: number;
  dataVer: number;
  taskVer: number;
  ops: Array<{ id: number; data: Record<string, unknown> }>;
  newObjs: WpsNewObj[];
  delayNewObjs: number[];
}

/** A concern range operation entry. type=1: add, type=2: update, type=3: merge. */
export interface WpsConcernRangeOp {
  type: 1 | 2 | 3;
  range: { pos: number; len: number };
  rangeId?: number;
  rangeIds?: number[];
}

/** A text stream content block used by the session layer to populate text/properties. */
export interface WpsTextStreamBlock {
  pos: number;
  len: number;
  textRange: Array<{ pos: number; len: number; text: string }>;
  chpx: Array<{ pos: number; len: number; propBag: Record<string, unknown> }>;
  papx: Array<{ pos: number; len: number; propBag: Record<string, unknown> }>;
}

/** The top-level server init data format for `applyServerInitData`. */
export interface WpsInitData {
  versions: WpsVersionEntry[];
  newObjs: WpsNewObj[];
  newCustomObjs: WpsNewObj[];
  changeLogVersion: number;
  curDataVer: number;
  __objRefers: WpsObjRefer[];
  __namedObjRefers: unknown[];
  /** Concern ranges consumed by the document model's applyConcernRangesOps. */
  concernRanges?: WpsConcernRangeOp[];
  /** Text stream content blocks consumed by the document model's updateTextStream. */
  textStream?: WpsTextStreamBlock[];
  /** Document info consumed by the session layer outside applyServerInitData. */
  docInfo?: Record<string, unknown>;
  /** Embedded shape images (shapeTreeType + shapeId → base64 data URL). */
  __shapeImages?: Array<{ shapeTreeType: number; shapeId: number; imageDataUrl: string }>;
}

// ---------------------------------------------------------------------------
// Builder
// ---------------------------------------------------------------------------

/**
 * Special parent ID marker for the ops[0] entry.
 *
 * In the WPS SDK's binary protocol, `__objRefers` with parent pointing to
 * `ops[0]` and field "data" causes `ops[0].data` to be replaced with a
 * server object instance. We use this sentinel value in JSON, and the
 * injection script resolves it to the actual `ops[0]` object reference.
 */
export const OPS_PARENT_MARKER = -1;

/**
 * Allocates object IDs and accumulates newObjs / objRefers for the init data.
 *
 * Object ID 1 is reserved for the workspace (pre-created by the SDK).
 * The document data object (with .private and getter methods) is created
 * as a regular newObj and wired to ops[0].data via __objRefers.
 */
class InitDataBuilder {
  private nextId = 2;
  private objects: WpsNewObj[] = [];
  private refers: WpsObjRefer[] = [];

  /** Allocate a fresh object ID. */
  allocId(): number {
    return this.nextId++;
  }

  /**
   * Register a new object with a specific ID.
   */
  addObjectWithId(
    id: number,
    type: OType,
    data: Record<string, unknown>,
    clsname?: string,
    top?: boolean,
  ): void {
    const obj: WpsNewObj = { id, type, data };
    if (clsname !== undefined) obj.clsname = clsname;
    if (top !== undefined) obj.top = top;
    this.objects.push(obj);
  }

  /**
   * Register a new object and return its assigned ID.
   */
  addObject(
    type: OType,
    data: Record<string, unknown>,
    clsname?: string,
    top?: boolean,
  ): number {
    const id = this.allocId();
    this.addObjectWithId(id, type, data, clsname, top);
    return id;
  }

  /**
   * Record a cross-reference: parent object's field (or array index) points
   * to child object `oid`.
   */
  addObjRefer(
    parent: number,
    field: string,
    oid: number,
    isArr?: boolean,
  ): void {
    const refer: WpsObjRefer = { parent, field, oid };
    if (isArr !== undefined) refer.isArr = isArr;
    this.refers.push(refer);
  }

  /**
   * Record a cross-reference by array index (used for vector elements).
   */
  addIndexRefer(
    parent: number,
    index: number,
    oid: number,
  ): void {
    const refer: WpsObjRefer = { parent, index, oid, isArr: true };
    this.refers.push(refer);
  }

  getObjects(): WpsNewObj[] {
    return this.objects;
  }

  getRefers(): WpsObjRefer[] {
    return this.refers;
  }
}

// ---------------------------------------------------------------------------
// Sub-object registration helpers
// ---------------------------------------------------------------------------

/**
 * Register the text stream as a custom "wps.TextStream" server object.
 *
 * The SDK's custom factory creates a class Z (extends m.a) for "wps.TextStream"
 * which has methods like initTrackingChanges, getTextLength, forward, etc.
 *
 * The trackingChanges sub-object is a separate "wps.TrackingChanges" server
 * object (extends m.f) wired via __objRefers.
 */
function registerTextStream(
  builder: InitDataBuilder,
  docDataId: number,
  output: WpsDocumentOutput,
): number {
  // Register tracking changes sub-object
  const tcId = builder.addObject(OType.Data, {
    trackRevisions: false,
    initiatorUserID: 0,
  }, "wps.TrackingChanges", true);

  // Register the text stream with clsname for the custom factory
  const tsId = builder.allocId();
  const tsData: Record<string, unknown> = {
    textLength: output.document.textStream.textLength,
  };
  builder.addObjectWithId(tsId, OType.Nake, tsData, "wps.TextStream");

  // Wire trackingChanges → text stream data
  builder.addObjRefer(tsId, "trackingChanges", tcId);

  // Wire textStream → document data
  builder.addObjRefer(docDataId, "textStream", tsId);
  return tsId;
}

/**
 * Register each style as an OType_Data object and the stylesheet container
 * as an OType_Vector.
 *
 * The SDK's _getStylesheet() reads `naked_stylesheet.private[n]` expecting
 * an array of style Data server objects.  Vector objects set
 * `this.private = this.vector = data` (the array), so using OType_Vector
 * makes `.private` the array directly — unlike AbsModel Custom which wraps
 * it in `{ count, childs }`.
 */
function registerStyleSheet(
  builder: InitDataBuilder,
  docDataId: number,
  styles: WpsStyleDef[],
): number {
  const styleObjIds: number[] = [];

  for (const style of styles) {
    const styleData: Record<string, unknown> = { ...style };
    const styleId = builder.addObject(OType.Data, styleData);
    styleObjIds.push(styleId);
  }

  // Create a Vector whose data is an array of placeholders.
  // Each slot is wired to the corresponding style Data object via __objRefers.
  const placeholders = styleObjIds.map(() => null);
  const sheetId = builder.addObject(
    OType.Vector,
    placeholders as unknown as Record<string, unknown>,
  );

  for (let i = 0; i < styleObjIds.length; i++) {
    builder.addIndexRefer(sheetId, i, styleObjIds[i]!);
  }

  builder.addObjRefer(docDataId, "styleSheet", sheetId);

  return sheetId;
}

/**
 * Register the font table's fonts as a Vector server object.
 *
 * The font table constructor accesses `t.reservedFonts` and `t.fonts` directly
 * (not via getter methods), so the font table itself must be raw data embedded
 * in the document data — NOT a separate Data server object.
 *
 * Only the `fonts` array is registered as a Vector (OType.Vector) so it gets
 * `.forward()` and `.on()` methods. The injection script wires it to
 * `docData.fontTable.fonts` via __objRefers.
 */
function registerFontsVector(
  builder: InitDataBuilder,
  output: WpsDocumentOutput,
): number {
  const ft = output.document.fontTable;

  // Create a Vector object for the fonts array.
  // SDK does `a.vector = n.data` — data must BE the array, not {vector: [...]}.
  // Each font entry must have `.private.name` because the font table's
  // query() method accesses `t.private.name` on vector elements.
  const fontsVectorId = builder.addObject(OType.Vector,
    ft.fonts.map((f) => ({ private: { name: f.name } })) as unknown as Record<string, unknown>,
  );

  return fontsVectorId;
}

/**
 * Register the auto-numbers (numbering definitions) container.
 */
function registerAutoNumbers(
  builder: InitDataBuilder,
  docDataId: number,
  output: WpsDocumentOutput,
): number {
  const an = output.document.autoNumbers;
  const anId = builder.addObject(OType.Data, {
    autoNums: an.autoNums,
    autoNumOverrides: an.autoNumOverrides,
  });
  builder.addObjRefer(docDataId, "autoNumbers", anId);
  return anId;
}

/**
 * Register section objects. Each section's data (props) becomes an OType_Data
 * object, and section ranges reference them.
 */
function registerSections(
  builder: InitDataBuilder,
  _output: WpsDocumentOutput,
  hfIds: number[],
): number[] {
  const sections = _output.document.rangeClasses.section;
  const hfRanges = _output.document.rangeClasses.headersFooters;

  // Build lookup: find the hfId for a given HF ref (matching pos+len)
  function resolveHfRefId(ref: { pos: number; len: number } | undefined): number | undefined {
    if (!ref) return undefined;
    for (let i = 0; i < hfRanges.length; i++) {
      if (hfRanges[i]!.pos === ref.pos && hfRanges[i]!.len === ref.len) {
        return hfIds[i];
      }
    }
    return undefined;
  }

  const sectionIds: number[] = [];
  for (const section of sections) {
    // Transform headerFooters: replace { pos, len } objects with { refId } objects.
    // The SDK's updateHeaderFooterRange reads e[t].refId to get the ID.
    const hf = section.props.headerFooters;
    const transformedHF: Record<string, { refId: number } | undefined> = {};
    if (hf) {
      const wrap = (ref: { pos: number; len: number } | undefined) => {
        const id = resolveHfRefId(ref);
        return id !== undefined ? { refId: id } : undefined;
      };
      if (hf.oddHeader) transformedHF.oddHeader = wrap(hf.oddHeader);
      if (hf.oddFooter) transformedHF.oddFooter = wrap(hf.oddFooter);
      if (hf.evenHeader) transformedHF.evenHeader = wrap(hf.evenHeader);
      if (hf.evenFooter) transformedHF.evenFooter = wrap(hf.evenFooter);
      if (hf.firstHeader) transformedHF.firstHeader = wrap(hf.firstHeader);
      if (hf.firstFooter) transformedHF.firstFooter = wrap(hf.firstFooter);
    }

    const secId = builder.addObject(OType.Data, {
      props: { ...section.props, headerFooters: transformedHF },
    });
    sectionIds.push(secId);
  }

  return sectionIds;
}

/**
 * Register bookmark data objects. Each bookmark's data (with name) becomes
 * an OType_Data object that the SDK creates as a server object with .private.
 * The bookmark range's .name getter reads this.data.getName().
 */
function registerBookmarks(
  builder: InitDataBuilder,
  output: WpsDocumentOutput,
): number[] {
  const bookmarks = output.document.rangeClasses.bookmark;
  const bookmarkIds: number[] = [];

  for (const bm of bookmarks) {
    const bmId = builder.addObject(OType.Data, {
      name: bm.name,
    });
    bookmarkIds.push(bmId);
  }

  return bookmarkIds;
}

/**
 * Register field data objects. Each field range gets a Data object
 * with `type` (field instruction keyword) and `sep` (separator offset).
 */
function registerFields(
  builder: InitDataBuilder,
  output: WpsDocumentOutput,
): number[] {
  const fields = output.document.rangeClasses.field;
  const fieldIds: number[] = [];
  for (const field of fields) {
    const fieldId = builder.addObject(OType.Data, {
      type: field.fieldType ?? "",
      sep: field.separatorOffset ?? -1,
      showCodes: false,
      locked: false,
      needUpdate: false,
    });
    fieldIds.push(fieldId);
  }
  return fieldIds;
}

/**
 * Register header/footer data objects. Each HF range gets a Data object
 * so the SDK can link sections to specific header/footer content via refId.
 */
function registerHeadersFooters(
  builder: InitDataBuilder,
  output: WpsDocumentOutput,
): number[] {
  const hfRanges = output.document.rangeClasses.headersFooters;
  const hfIds: number[] = [];
  for (const _hf of hfRanges) {
    const hfId = builder.addObject(OType.Data, {});
    hfIds.push(hfId);
  }
  return hfIds;
}

/**
 * Register textbox body data objects. Each textboxBody range gets a Data object
 * so the SDK can link anchors to their textbox content via refId.
 */
function registerTextboxBodies(
  builder: InitDataBuilder,
  output: WpsDocumentOutput,
): number[] {
  const tbRanges = output.document.rangeClasses.textboxBody;
  const tbIds: number[] = [];
  for (const _tb of tbRanges) {
    const tbId = builder.addObject(OType.Data, {});
    tbIds.push(tbId);
  }
  return tbIds;
}

/**
 * Build the shape private data for a drawing. Strips the transient
 * `imageDataUrl` carrier field (only needed during init-data build).
 */
function buildShapePrivateData(sd: Record<string, unknown>): Record<string, unknown> {
  const { imageDataUrl, ...rest } = sd;
  // Ensure clientData exists — the SDK checks `private.clientData.on()`
  if (!rest.clientData) rest.clientData = {};
  return rest;
}

interface AnchorRegistration {
  anchorDataIds: number[];
  shapeObjIds: number[];
}

/**
 * Register anchor data objects AND shape objects.
 *
 * For each anchor/inlineAnchor:
 * - Creates a Data object for anchorData (positioning info, wired via __objRefers)
 * - Creates an AbsModel Custom object for the shape (added to document layer childs)
 *
 * Returns parallel arrays of anchorData IDs and shape object IDs.
 */
const EMU_PER_TWIP = 635; // 914400 / 1440

function registerAnchorsAndShapes(
  builder: InitDataBuilder,
  anchors: WpsDocumentOutput["document"]["rangeClasses"]["anchor"],
): AnchorRegistration {
  const anchorDataIds: number[] = [];
  const shapeObjIds: number[] = [];
  for (const anchor of anchors) {
    // Anchor data object (positioning) — must be AbsModel Custom so the SDK
    // gets auto-generated getters like getIsHorizontalRule(), getSizeHorz(), etc.
    // AbsModel's addAttrs generates getters only for keys present in data,
    // so ALL fields the SDK accesses must be included with defaults.
    // Populate sizeHorz/sizeVert from shape extent for inline images.
    // The layout engine's getWidth/getHeight read these from the anchor data.
    // IMPORTANT: sizeHorz/sizeVert are in TWIPS, not EMU. Convert via / 635.
    const t2d = anchor.shapeData?.transform2D;
    const anchorDataWithDefaults: Record<string, unknown> = {
      isHorizontalRule: false,
      wrapMode: 3,
      allowover: false,
      distanceBottom: 0,
      distanceLeft: 0,
      distanceRight: 0,
      distanceTop: 0,
      horzAlign: 0,
      horzRel: 2,
      horzRuleAlign: 0,
      horzRulePctSizeWidth: 0,
      layer: 0,
      lock: 0,
      pctRelHorzPos: 0,
      pctRelVertPos: 0,
      pctSizeHorzRel: 0,
      pctSizeVertRel: 0,
      relHorzPos: 0,
      relVertPos: 0,
      sizeHorz: t2d?.extentCx ? Math.round(t2d.extentCx / EMU_PER_TWIP) : 0,
      sizeHorzRel: 0,
      sizeVert: t2d?.extentCy ? Math.round(t2d.extentCy / EMU_PER_TWIP) : 0,
      sizeVertRel: 0,
      vertAlign: 0,
      vertRel: 2,
      wrapSide: 0,
      zorder: 0,
      effectExtents: { left: 0, right: 0, top: 0, bottom: 0 },
      layoutInCell: true,
      ...anchor.anchorData,
      childs: [],
    };
    const adId = builder.addObject(OType.Custom, anchorDataWithDefaults, "AbsModel");
    anchorDataIds.push(adId);

    // Shape object (AbsModel Custom with childs:[] for the vector)
    const shapePrivate = buildShapePrivateData(
      (anchor.shapeData ?? {}) as Record<string, unknown>,
    );
    // clientData must be a proper Data server object (SDK calls .on() on it)
    const clientDataId = builder.addObject(OType.Data, shapePrivate.clientData as Record<string, unknown> ?? {});
    delete shapePrivate.clientData;
    const shapeId = builder.addObject(
      OType.Custom,
      { ...shapePrivate, childs: [] },
      "AbsModel",
    );
    builder.addObjRefer(shapeId, "clientData", clientDataId);
    shapeObjIds.push(shapeId);
  }
  return { anchorDataIds, shapeObjIds };
}

// Theme is embedded as raw data in the document data, NOT as a server object.
// The P constructor accesses t.name and t.baseStyle directly on the object.

/**
 * Register document settings.
 */
function registerSettings(
  builder: InitDataBuilder,
  docDataId: number,
  output: WpsDocumentOutput,
): number {
  const settingsId = builder.addObject(OType.Data, {
    ...output.document.docsettings,
  });
  builder.addObjRefer(docDataId, "docsettings", settingsId);
  return settingsId;
}

/**
 * Register the document layer as an AbsModel Custom object.
 *
 * The SDK's `findShapeByRefId(id)` searches:
 *   `naked_layer.vector.find(group => group.vector.find(shape => shape.objID === id))`
 *
 * This means individual shapes must be nested inside a shape tree (group)
 * object, NOT placed directly in the layer's childs. The hierarchy is:
 *   layer.vector → [shapeTree]  →  shapeTree.vector → [shape1, shape2, ...]
 */
function registerDocumentLayer(
  builder: InitDataBuilder,
  docDataId: number,
  shapeObjIds: number[],
): number {
  // Create a shape tree group that contains all shapes as children.
  // findShapeByRefId iterates layer.vector[i].vector for shape lookup.
  const shapeTreeId = builder.addObject(
    OType.Custom,
    { childs: [...shapeObjIds] },
    "AbsModel",
  );

  // Layer contains the shape tree group as its only child.
  const layerId = builder.addObject(
    OType.Custom,
    { background: null, root: null, layer: null, childs: [shapeTreeId] },
    "AbsModel",
  );
  builder.addObjRefer(docDataId, "documentLayer", layerId);
  return layerId;
}

// ---------------------------------------------------------------------------
// Document data object
// ---------------------------------------------------------------------------

/**
 * Build the document data object that becomes `naked_doc` in the SDK.
 *
 * The SDK's `assembleNewObjects` creates a server object instance (class m.d)
 * from this newObj, with `.private` set to its data and getter methods
 * generated by `addAttrs`. The `Hn` constructor accesses fields via both
 * `.private.readonly` and getter methods like `.getTextStream()`.
 *
 * This object is wired to `ops[0].data` via an `__objRefers` entry with
 * parent = OPS_PARENT_MARKER. Sub-objects (fontTable, styleSheet, etc.)
 * are wired to this object via their own `__objRefers` entries.
 */
function buildDocumentData(
  output: WpsDocumentOutput,
  sectionIds: number[],
  bookmarkIds: number[],
  hfIds: number[],
  fieldIds: number[],
  tbIds: number[],
  anchorDataIds: number[],
  anchorShapeIds: number[],
  inlineAnchorDataIds: number[],
  inlineAnchorShapeIds: number[],
  fontsVectorId: number,
): Record<string, unknown> {
  const { document: doc } = output;
  const rc = doc.rangeClasses;

  const sectionEntries = rc.section.map((sec, i) => ({
    pos: sec.pos,
    len: sec.len,
    refId: sectionIds[i],
  }));

  const bookmarkEntries = rc.bookmark.map((bm, i) => ({
    pos: bm.pos,
    len: bm.len,
    refId: bookmarkIds[i],
  }));

  // Strip transient fields (imageDataUrl) from shapeData before serializing
  function cleanShapeData(sd: Record<string, unknown> | undefined) {
    if (!sd) return sd;
    const { imageDataUrl, ...rest } = sd;
    // Remap textRange.refId from raw counter to actual Data object ID
    const tr = rest.textRange as { refId?: number } | undefined;
    if (tr && typeof tr.refId === "number") {
      tr.refId = tbIds[tr.refId - 1]; // counter is 1-based
    }
    return rest;
  }

  return {
    readonly: doc.readonly,
    protType: doc.protType,
    themeFontLanguage: doc.themeFontLanguage,
    themeAgent: doc.themeAgent,
    defaultTabWidth: doc.docsettings?.defaultTabWidth ?? 420,

    theme: doc.theme,

    fontTable: {
      reservedFonts: doc.fontTable.reservedFonts,
      fontsVectorId,
    },

    rangeClasses: {
      subdocument: rc.subdocument,
      section: sectionEntries,
      bookmark: bookmarkEntries,
      comment: rc.comment,
      commentBody: rc.commentBody,
      anchor: rc.anchor.map((a, i) => ({
        pos: a.pos,
        len: a.len,
        shapeData: cleanShapeData(a.shapeData as Record<string, unknown>),
        anchorRefId: anchorDataIds[i],
        refShapeObjId: anchorShapeIds[i],
      })),
      inlineAnchor: rc.inlineAnchor.map((a, i) => ({
        pos: a.pos,
        len: a.len,
        shapeData: cleanShapeData(a.shapeData as Record<string, unknown>),
        anchorRefId: inlineAnchorDataIds[i],
        refShapeObjId: inlineAnchorShapeIds[i],
      })),
      footnote: rc.footnote,
      footnoteBody: rc.footnoteBody,
      endnote: rc.endnote,
      endnoteBody: rc.endnoteBody,
      field: rc.field.map((f, i) => ({
        pos: f.pos,
        len: f.len,
        refId: fieldIds[i],
      })),
      textboxBody: rc.textboxBody.map((tb, i) => ({
        pos: tb.pos,
        len: tb.len,
        refId: tbIds[i],
      })),
      headersFooters: rc.headersFooters.map((hf, i) => ({
        pos: hf.pos,
        len: hf.len,
        refId: hfIds[i],
      })),
      contentControl: rc.contentControl,
      math: rc.math,
      documentField: [],
      mathFunction: [],
      repeatSecItem: [],
      docProtectedException: [],
    },

    // Sub-object fields are set to server objects by __objRefers:
    // textStream, styleSheet, autoNumbers, docsettings, documentLayer
    // Note: fontTable is raw data (not a server object), with .fonts
    // wired to a Vector via __objRefers by the injection script
  };
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------

/**
 * Build the complete server init data from a WpsDocumentOutput.
 *
 * Architecture (matching the real WPS binary protocol):
 * - The workspace (id=1) is pre-created by the SDK — we do NOT register it.
 * - ops[0] = {id: 1, data: 0} with data as a placeholder number.
 * - An __objRefers entry (parent=OPS_PARENT_MARKER, field="data") wires
 *   ops[0].data to a server object created from the document data newObj.
 * - The resulting server object (with .private and getter methods) becomes
 *   `naked_doc` — the first argument to the Hn document model constructor.
 */
export function buildInitData(output: WpsDocumentOutput): WpsInitData {
  const builder = new InitDataBuilder();

  // Allocate document data object ID (the main data object for Hn)
  const docDataId = builder.allocId();

  // Register sub-objects (each gets a unique ID and is wired to docDataId)
  registerTextStream(builder, docDataId, output);
  registerStyleSheet(builder, docDataId, output.document.styleSheet);
  const fontsVectorId = registerFontsVector(builder, output);
  registerAutoNumbers(builder, docDataId, output);
  const hfIds = registerHeadersFooters(builder, output);
  const fieldIds = registerFields(builder, output);
  const tbIds = registerTextboxBodies(builder, output);
  const sectionIds = registerSections(builder, output, hfIds);
  const bookmarkIds = registerBookmarks(builder, output);
  const anchorReg = registerAnchorsAndShapes(builder, output.document.rangeClasses.anchor);
  const inlineAnchorReg = registerAnchorsAndShapes(builder, output.document.rangeClasses.inlineAnchor);
  // Theme is embedded as raw data in buildDocumentData, not as a server object
  registerSettings(builder, docDataId, output);
  const allShapeObjIds = [...anchorReg.shapeObjIds, ...inlineAnchorReg.shapeObjIds];
  registerDocumentLayer(builder, docDataId, allShapeObjIds);

  // Build and register the document data object
  const docData = buildDocumentData(
    output, sectionIds, bookmarkIds, hfIds, fieldIds, tbIds,
    anchorReg.anchorDataIds, anchorReg.shapeObjIds,
    inlineAnchorReg.anchorDataIds, inlineAnchorReg.shapeObjIds,
    fontsVectorId,
  );
  builder.addObjectWithId(docDataId, OType.Data, docData);

  // Wire ops[0].data → document data server object via __objRefers.
  // OPS_PARENT_MARKER (-1) is resolved to the actual ops[0] object
  // by the injection script before calling applyServerInitData.
  builder.addObjRefer(OPS_PARENT_MARKER, "data", docDataId);

  // Assemble the version entry
  const WORKSPACE_ID = 1;
  const allObjects = builder.getObjects();
  const versionEntry: WpsVersionEntry = {
    type: 3, // vtInitialData
    dataVer: 1,
    taskVer: 1,
    ops: [{ id: WORKSPACE_ID, data: 0 as unknown as Record<string, unknown> }],
    newObjs: allObjects,
    delayNewObjs: [],
  };

  return {
    versions: [versionEntry],
    newObjs: [],
    newCustomObjs: [],
    changeLogVersion: 1,
    curDataVer: 1,
    __objRefers: builder.getRefers(),
    __namedObjRefers: [],

    // Fields consumed by the high-level document init (_onDocumentOpen)
    // These are read OUTSIDE applyServerInitData by the session layer.
    concernRanges: buildConcernRanges(output),
    textStream: buildTextStreamBlocks(output),
    docInfo: {
      openEncoding: "",
      protectOn: false,
      protectType: 0,
      limitAreaEnable: false,
      limitAreaOn: false,
    },
    __shapeImages: collectShapeImages(output),
  };
}

// ---------------------------------------------------------------------------
// Shape image collection
// ---------------------------------------------------------------------------

/**
 * Collect embedded images from anchor/inlineAnchor shape data.
 * These are passed alongside the init data so the injection script can
 * populate the shape manager's sha1SourceCache directly, avoiding the
 * server-side image fetching pipeline.
 */
function collectShapeImages(
  output: WpsDocumentOutput,
): Array<{ shapeTreeType: number; shapeId: number; imageDataUrl: string }> {
  const images: Array<{ shapeTreeType: number; shapeId: number; imageDataUrl: string }> = [];

  for (const anchors of [output.document.rangeClasses.anchor, output.document.rangeClasses.inlineAnchor]) {
    for (const a of anchors) {
      const sd = a.shapeData;
      if (sd?.imageDataUrl && sd.shapeId !== undefined && sd.shapeTreeType !== undefined) {
        images.push({
          shapeTreeType: sd.shapeTreeType,
          shapeId: sd.shapeId,
          imageDataUrl: sd.imageDataUrl,
        });
      }
    }
  }

  return images;
}

// ---------------------------------------------------------------------------
// ObjRefer parent resolution
// ---------------------------------------------------------------------------

/**
 * Resolve numeric parent IDs in __objRefers to actual data object references.
 *
 * The WPS SDK's `assembleNewObjects` accesses `parent` as a direct JS object
 * reference (`s = o.parent; s[o.field] = ...`). Call this function when
 * consuming init data directly as JS (not after JSON serialization).
 *
 * Special handling: parent === OPS_PARENT_MARKER (-1) is resolved to
 * `versions[0].ops[0]` (the ops entry whose `.data` field will be replaced
 * with a server object reference by assembleNewObjects).
 *
 * For JSON transport, do resolution client-side after JSON.parse instead.
 */
export function resolveObjReferParents(initData: WpsInitData): void {
  const dataMap = new Map<number, Record<string, unknown>>();
  for (const v of initData.versions) {
    for (const obj of v.newObjs) {
      dataMap.set(obj.id, obj.data);
    }
  }
  for (const obj of initData.newObjs) {
    dataMap.set(obj.id, obj.data);
  }

  const opsEntry = initData.versions[0]?.ops[0];

  for (const refer of initData.__objRefers) {
    if (typeof refer.parent === "number") {
      if (refer.parent === OPS_PARENT_MARKER && opsEntry) {
        // Wire to the actual ops[0] object
        (refer as { parent: unknown }).parent = opsEntry;
      } else {
        const data = dataMap.get(refer.parent);
        if (data) {
          (refer as { parent: unknown }).parent = data;
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Concern ranges builder
// ---------------------------------------------------------------------------

/**
 * Build concern range ops that tell the SDK which parts of the text stream
 * are loaded and ready for rendering.
 *
 * Format: [{type: 1, range: {pos, len}}] where type=1 means "add range".
 * The document model's applyConcernRangesOps processes these into
 * _concernRanges[].
 */
function buildConcernRanges(output: WpsDocumentOutput): WpsConcernRangeOp[] {
  const subdoc = output.document.rangeClasses.subdocument;
  const ops: WpsConcernRangeOp[] = [];

  // Main text concern range — marks entire main text as loaded
  if (subdoc.mainText.len > 0) {
    ops.push({ type: 1, range: { pos: subdoc.mainText.pos, len: subdoc.mainText.len } });
  }

  // Non-main-text concern range (header/footer, footnotes, etc.)
  // The SDK expects two concern ranges: one for main text, one for everything else.
  const mainEnd = subdoc.mainText.pos + subdoc.mainText.len;
  const totalLen = output.textContent.text.length;
  if (totalLen > mainEnd) {
    ops.push({ type: 1, range: { pos: mainEnd, len: totalLen - mainEnd } });
  }

  return ops;
}

// ---------------------------------------------------------------------------
// Text stream blocks builder
// ---------------------------------------------------------------------------

/**
 * Build text stream content blocks that populate the text core, chpx table,
 * and papx table during document init.
 *
 * The SDK's textStream.update(blocks) iterates these blocks:
 *   core.update(pos, len, textRange)  — fills in text characters
 *   papxTbl.update(pos, len, papx)    — sets paragraph property nodes
 *   chpxTbl.update(pos, len, chpx)    — sets character property nodes
 */
function buildTextStreamBlocks(output: WpsDocumentOutput): WpsTextStreamBlock[] {
  const { textContent } = output;
  const totalLen = textContent.text.length;

  if (totalLen === 0) return [];

  return [{
    pos: 0,
    len: totalLen,
    textRange: [{ pos: 0, len: totalLen, text: textContent.text }],
    chpx: textContent.chpxRuns.map(r => ({
      pos: r.pos,
      len: r.len,
      propBag: r.prop as unknown as Record<string, unknown>,
    })),
    papx: textContent.papxRuns.map(r => ({
      pos: r.pos,
      len: r.len,
      propBag: r.prop as unknown as Record<string, unknown>,
    })),
  }];
}
