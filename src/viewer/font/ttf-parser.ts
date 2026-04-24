/**
 * TTF/OTF binary font parser.
 *
 * Extracts the tables needed for accurate text measurement:
 *   - head: unitsPerEm
 *   - OS/2: winAscent, winDescent, typoAscender/Descender, avgCharWidth
 *   - hhea: ascent, descent, numOfLongHorMetrics
 *   - hmtx: per-glyph advance widths
 *   - cmap: charCode → glyphID mapping
 *   - maxp: numGlyphs
 *
 * WPS uses these tables via WASM (fontServer.measureFlow / checkCharHorizonAdv).
 */

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface FontMetrics {
  unitsPerEm: number;
  /** OS/2 usWinAscent (positive, in font units) */
  winAscent: number;
  /** OS/2 usWinDescent (positive, in font units — distance below baseline) */
  winDescent: number;
  /** OS/2 sTypoAscender */
  typoAscender: number;
  /** OS/2 sTypoDescender (negative) */
  typoDescender: number;
  /** OS/2 sTypoLineGap */
  typoLineGap: number;
  /** OS/2 xAvgCharWidth */
  avgCharWidth: number;
  /** hhea ascent */
  hheaAscent: number;
  /** hhea descent (negative) */
  hheaDescent: number;
}

export interface ParsedFont {
  metrics: FontMetrics;
  /** Get advance width for a character code (in font units). Returns 0 if not found. */
  getCharAdvance(charCode: number): number;
  /** Get kerning adjustment between two characters (in font units). */
  getKerningAdjustment(leftCharCode: number, rightCharCode: number): number;
  /** Check if the font contains a glyph for a given character code. */
  hasGlyph(charCode: number): boolean;
}

// ---------------------------------------------------------------------------
// Binary reader helpers
// ---------------------------------------------------------------------------

class BinaryReader {
  private view: DataView;
  constructor(buf: ArrayBuffer, private offset = 0) {
    this.view = new DataView(buf);
  }

  seek(pos: number): void { this.offset = pos; }
  pos(): number { return this.offset; }

  u8(): number { return this.view.getUint8(this.offset++); }
  u16(): number { const v = this.view.getUint16(this.offset); this.offset += 2; return v; }
  i16(): number { const v = this.view.getInt16(this.offset); this.offset += 2; return v; }
  u32(): number { const v = this.view.getUint32(this.offset); this.offset += 4; return v; }
  i32(): number { const v = this.view.getInt32(this.offset); this.offset += 4; return v; }
  tag(): string {
    return String.fromCharCode(this.u8(), this.u8(), this.u8(), this.u8());
  }
  skip(n: number): void { this.offset += n; }
}

// ---------------------------------------------------------------------------
// Table directory
// ---------------------------------------------------------------------------

interface TableEntry {
  tag: string;
  offset: number;
  length: number;
}

function readTableDirectory(r: BinaryReader): Map<string, TableEntry> {
  const sfVersion = r.u32();
  // Accept TrueType (0x00010000), OpenType/CFF ('OTTO'), TTC header ('ttcf')
  if (sfVersion !== 0x00010000 && sfVersion !== 0x4F54544F) {
    // Could be TTC — check for 'ttcf'
    if (sfVersion === 0x74746366) {
      // TTC: read first font's offset
      r.skip(4); // version
      const numFonts = r.u32();
      if (numFonts === 0) throw new Error("Empty TTC");
      const firstOffset = r.u32();
      r.seek(firstOffset);
      r.u32(); // re-read sfVersion
    } else {
      throw new Error(`Unknown font format: 0x${sfVersion.toString(16)}`);
    }
  }

  const numTables = r.u16();
  r.skip(6); // searchRange, entrySelector, rangeShift

  const tables = new Map<string, TableEntry>();
  for (let i = 0; i < numTables; i++) {
    const tag = r.tag();
    r.skip(4); // checksum
    const offset = r.u32();
    const length = r.u32();
    tables.set(tag, { tag, offset, length });
  }
  return tables;
}

// ---------------------------------------------------------------------------
// head table
// ---------------------------------------------------------------------------

function parseHead(r: BinaryReader, entry: TableEntry): { unitsPerEm: number } {
  r.seek(entry.offset + 18);
  return { unitsPerEm: r.u16() };
}

// ---------------------------------------------------------------------------
// maxp table
// ---------------------------------------------------------------------------

function parseMaxp(r: BinaryReader, entry: TableEntry): { numGlyphs: number } {
  r.seek(entry.offset + 4);
  return { numGlyphs: r.u16() };
}

// ---------------------------------------------------------------------------
// OS/2 table
// ---------------------------------------------------------------------------

interface OS2Data {
  avgCharWidth: number;
  typoAscender: number;
  typoDescender: number;
  typoLineGap: number;
  winAscent: number;
  winDescent: number;
}

function parseOS2(r: BinaryReader, entry: TableEntry): OS2Data {
  r.seek(entry.offset);
  r.skip(2); // version
  const avgCharWidth = r.i16();
  // Skip to sTypoAscender at offset 68
  r.seek(entry.offset + 68);
  const typoAscender = r.i16();
  const typoDescender = r.i16();
  const typoLineGap = r.i16();
  const winAscent = r.u16();
  const winDescent = r.u16();
  return { avgCharWidth, typoAscender, typoDescender, typoLineGap, winAscent, winDescent };
}

// ---------------------------------------------------------------------------
// hhea table
// ---------------------------------------------------------------------------

interface HheaData {
  ascent: number;
  descent: number;
  lineGap: number;
  numOfLongHorMetrics: number;
}

function parseHhea(r: BinaryReader, entry: TableEntry): HheaData {
  r.seek(entry.offset + 4);
  const ascent = r.i16();
  const descent = r.i16();
  const lineGap = r.i16();
  // numOfLongHorMetrics is at offset 34
  r.seek(entry.offset + 34);
  const numOfLongHorMetrics = r.u16();
  return { ascent, descent, lineGap, numOfLongHorMetrics };
}

// ---------------------------------------------------------------------------
// hmtx table — advance widths
// ---------------------------------------------------------------------------

function parseHmtx(
  r: BinaryReader, entry: TableEntry,
  numOfLongHorMetrics: number, numGlyphs: number,
): Uint16Array {
  const advances = new Uint16Array(numGlyphs);
  r.seek(entry.offset);

  // Long hor metrics: {advanceWidth: u16, lsb: i16}
  let lastAdvance = 0;
  for (let i = 0; i < numOfLongHorMetrics; i++) {
    lastAdvance = r.u16();
    r.skip(2); // lsb
    advances[i] = lastAdvance;
  }
  // Remaining glyphs share the last advanceWidth
  for (let i = numOfLongHorMetrics; i < numGlyphs; i++) {
    advances[i] = lastAdvance;
  }
  return advances;
}

// ---------------------------------------------------------------------------
// cmap table — character code → glyph ID
// ---------------------------------------------------------------------------

type CmapLookup = (charCode: number) => number;

function parseKern(r: BinaryReader, entry: TableEntry): Map<number, number> {
  const pairAdjustments = new Map<number, number>();
  r.seek(entry.offset);
  const version = r.u16();
  const numTables = r.u16();
  if (version !== 0) {
    return pairAdjustments;
  }

  for (let subtableIndex = 0; subtableIndex < numTables; subtableIndex += 1) {
    const subtableOffset = r.pos();
    r.u16(); // subtable version
    const length = r.u16();
    const coverage = r.u16();
    const format = coverage >> 8;
    const isHorizontal = (coverage & 0x0001) !== 0;
    const overrideExisting = (coverage & 0x0008) !== 0;

    if (format !== 0 || !isHorizontal || length < 14) {
      r.seek(subtableOffset + Math.max(length, 6));
      continue;
    }

    const nPairs = r.u16();
    r.skip(6); // searchRange, entrySelector, rangeShift
    for (let pairIndex = 0; pairIndex < nPairs; pairIndex += 1) {
      const leftGlyph = r.u16();
      const rightGlyph = r.u16();
      const adjustment = r.i16();
      const pairKey = leftGlyph * 0x10000 + rightGlyph;
      if (!overrideExisting && pairAdjustments.has(pairKey)) {
        pairAdjustments.set(pairKey, (pairAdjustments.get(pairKey) ?? 0) + adjustment);
      } else {
        pairAdjustments.set(pairKey, adjustment);
      }
    }
    r.seek(subtableOffset + length);
  }

  return pairAdjustments;
}

function parseCmap(r: BinaryReader, entry: TableEntry): CmapLookup {
  r.seek(entry.offset);
  r.skip(2); // version
  const numSubtables = r.u16();

  // Find the best subtable: prefer format 12 (full Unicode), then format 4 (BMP)
  let fmt4Offset = -1;
  let fmt12Offset = -1;

  for (let i = 0; i < numSubtables; i++) {
    const platformID = r.u16();
    r.skip(2); // encodingID
    const subtableOffset = r.u32();
    const absOffset = entry.offset + subtableOffset;

    // Check format at the subtable
    const savedPos = r.pos();
    r.seek(absOffset);
    const format = r.u16();
    r.seek(savedPos);

    if (format === 12 && (platformID === 3 || platformID === 0)) {
      fmt12Offset = absOffset;
    } else if (format === 4 && (platformID === 3 || platformID === 0) && fmt4Offset === -1) {
      fmt4Offset = absOffset;
    }
  }

  if (fmt12Offset !== -1) {
    return parseCmapFormat12(r, fmt12Offset);
  }
  if (fmt4Offset !== -1) {
    return parseCmapFormat4(r, fmt4Offset);
  }

  // Fallback: return 0 for all (missing glyph)
  return () => 0;
}

function parseCmapFormat4(r: BinaryReader, offset: number): CmapLookup {
  r.seek(offset);
  r.skip(2); // format=4
  const length = r.u16();
  r.skip(2); // language
  const segCount = r.u16() >> 1;
  r.skip(6); // searchRange, entrySelector, rangeShift

  const endCodes = new Uint16Array(segCount);
  for (let i = 0; i < segCount; i++) endCodes[i] = r.u16();
  r.skip(2); // reservedPad

  const startCodes = new Uint16Array(segCount);
  for (let i = 0; i < segCount; i++) startCodes[i] = r.u16();

  const idDeltas = new Int16Array(segCount);
  for (let i = 0; i < segCount; i++) idDeltas[i] = r.i16();

  const idRangeOffsets = new Uint16Array(segCount);
  for (let i = 0; i < segCount; i++) idRangeOffsets[i] = r.u16();

  // Read glyph index array (rest of the subtable)
  const glyphIndexArrayStart = r.pos();
  const remaining = (offset + length) - glyphIndexArrayStart;
  const glyphIndexCount = remaining > 0 ? remaining >> 1 : 0;
  const glyphIndexArray = new Uint16Array(glyphIndexCount);
  for (let i = 0; i < glyphIndexCount; i++) glyphIndexArray[i] = r.u16();

  return (charCode: number): number => {
    if (charCode > 0xFFFF) return 0; // Format 4 is BMP only

    // Binary search for the segment
    let lo = 0, hi = segCount - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (endCodes[mid]! < charCode) {
        lo = mid + 1;
      } else if (startCodes[mid]! > charCode) {
        hi = mid - 1;
      } else {
        // Found segment
        const i = mid;
        if (idRangeOffsets[i] === 0) {
          return (charCode + idDeltas[i]!) & 0xFFFF;
        }
        // Use glyph index array
        const glyphOffset = idRangeOffsets[i]! / 2 + (charCode - startCodes[i]!) - (segCount - i);
        if (glyphOffset < 0 || glyphOffset >= glyphIndexCount) return 0;
        const glyphId = glyphIndexArray[glyphOffset]!;
        if (glyphId === 0) return 0;
        return (glyphId + idDeltas[i]!) & 0xFFFF;
      }
    }
    return 0;
  };
}

function parseCmapFormat12(r: BinaryReader, offset: number): CmapLookup {
  r.seek(offset);
  r.skip(2); // format=12
  r.skip(2); // reserved
  r.skip(4); // length
  r.skip(4); // language
  const numGroups = r.u32();

  // Sequential map groups: {startCharCode: u32, endCharCode: u32, startGlyphID: u32}
  const starts = new Uint32Array(numGroups);
  const ends = new Uint32Array(numGroups);
  const glyphStarts = new Uint32Array(numGroups);

  for (let i = 0; i < numGroups; i++) {
    starts[i] = r.u32();
    ends[i] = r.u32();
    glyphStarts[i] = r.u32();
  }

  return (charCode: number): number => {
    let lo = 0, hi = numGroups - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (ends[mid]! < charCode) {
        lo = mid + 1;
      } else if (starts[mid]! > charCode) {
        hi = mid - 1;
      } else {
        return glyphStarts[mid]! + (charCode - starts[mid]!);
      }
    }
    return 0;
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Parse a TTF/OTF font file and return metrics + per-character width lookup.
 */
export function parseTTF(buffer: ArrayBuffer): ParsedFont {
  const r = new BinaryReader(buffer);
  const tables = readTableDirectory(r);

  const headEntry = tables.get("head");
  const maxpEntry = tables.get("maxp");
  const os2Entry = tables.get("OS/2");
  const hheaEntry = tables.get("hhea");
  const hmtxEntry = tables.get("hmtx");
  const cmapEntry = tables.get("cmap");
  const kernEntry = tables.get("kern");

  if (!headEntry) throw new Error("Missing head table");
  if (!hheaEntry) throw new Error("Missing hhea table");

  const head = parseHead(r, headEntry);
  const hhea = parseHhea(r, hheaEntry);
  const maxp = maxpEntry ? parseMaxp(r, maxpEntry) : { numGlyphs: hhea.numOfLongHorMetrics };

  const os2 = os2Entry ? parseOS2(r, os2Entry) : {
    avgCharWidth: 0,
    typoAscender: hhea.ascent,
    typoDescender: hhea.descent,
    typoLineGap: hhea.lineGap,
    winAscent: hhea.ascent,
    winDescent: Math.abs(hhea.descent),
  };

  const advances = hmtxEntry
    ? parseHmtx(r, hmtxEntry, hhea.numOfLongHorMetrics, maxp.numGlyphs)
    : new Uint16Array(0);

  const cmapLookup = cmapEntry ? parseCmap(r, cmapEntry) : () => 0;
  const kernPairs = kernEntry ? parseKern(r, kernEntry) : new Map<number, number>();

  const metrics: FontMetrics = {
    unitsPerEm: head.unitsPerEm,
    winAscent: os2.winAscent,
    winDescent: os2.winDescent,
    typoAscender: os2.typoAscender,
    typoDescender: os2.typoDescender,
    typoLineGap: os2.typoLineGap,
    avgCharWidth: os2.avgCharWidth,
    hheaAscent: hhea.ascent,
    hheaDescent: hhea.descent,
  };

  return {
    metrics,
    getCharAdvance(charCode: number): number {
      const glyphId = cmapLookup(charCode);
      if (glyphId === 0 || glyphId >= advances.length) return 0;
      return advances[glyphId]!;
    },
    getKerningAdjustment(leftCharCode: number, rightCharCode: number): number {
      const leftGlyphId = cmapLookup(leftCharCode);
      const rightGlyphId = cmapLookup(rightCharCode);
      if (leftGlyphId === 0 || rightGlyphId === 0) {
        return 0;
      }
      return kernPairs.get(leftGlyphId * 0x10000 + rightGlyphId) ?? 0;
    },
    hasGlyph(charCode: number): boolean {
      return cmapLookup(charCode) !== 0;
    },
  };
}
