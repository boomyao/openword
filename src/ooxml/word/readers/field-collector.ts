import type { BlockIR, FieldIR, RunIR, SectionIR } from "../../ir/document";

/**
 * Known field type keywords from the recovered FLT enum.
 * Maps uppercased first keyword to field type name.
 */
const FIELD_TYPE_MAP: Record<string, string> = {
  PAGE: "PAGE",
  NUMPAGES: "NUMPAGES",
  NUMWORDS: "NUMWORDS",
  DATE: "DATE",
  TIME: "TIME",
  TOC: "TOC",
  REF: "REF",
  SEQ: "SEQ",
  PAGEREF: "PAGEREF",
  HYPERLINK: "HYPERLINK",
  INCLUDEPICTURE: "INCLUDEPICTURE",
  INCLUDETEXT: "INCLUDETEXT",
  EMBED: "EMBED",
  LINK: "LINK",
  SHAPE: "SHAPE",
  IF: "IF",
  MERGEFIELD: "MERGEFIELD",
  EQ: "EQ",
  FORMTEXT: "FORMTEXT",
  FORMCHECKBOX: "FORMCHECKBOX",
  FORMDROPDOWN: "FORMDROPDOWN",
  ADDIN: "ADDIN",
  AUTHOR: "AUTHOR",
  TITLE: "TITLE",
  SUBJECT: "SUBJECT",
  FILENAME: "FILENAME",
  STYLEREF: "STYLEREF",
  TC: "TC",
  XE: "XE",
  INDEX: "INDEX",
  DOCPROPERTY: "DOCPROPERTY",
  SYMBOL: "SYMBOL",
};

function classifyFieldType(instruction: string): string | undefined {
  const trimmed = instruction.trim();
  const firstWord = trimmed.split(/\s+/)[0]?.toUpperCase();
  return firstWord ? FIELD_TYPE_MAP[firstWord] : undefined;
}

/**
 * Walk a list of runs and extract structured FieldIR objects from
 * begin/separate/end sequences.
 */
function collectFieldsFromRuns(runs: RunIR[], fields: FieldIR[]): void {
  let inField = false;
  let instruction = "";
  let result = "";
  let pastSeparate = false;

  for (const run of runs) {
    if (run.fieldCharType === "begin") {
      inField = true;
      instruction = "";
      result = "";
      pastSeparate = false;
    } else if (run.fieldCharType === "separate" && inField) {
      pastSeparate = true;
    } else if (run.fieldCharType === "end" && inField) {
      fields.push({
        instruction: instruction.trim(),
        fieldType: classifyFieldType(instruction),
        result: result || undefined,
      });
      inField = false;
    } else if (inField) {
      if (pastSeparate) {
        result += run.text;
      } else {
        instruction += run.text;
      }
    }

    // Also collect fldSimple fields
    if (run.fieldInstruction && !inField && run.fieldCharType === undefined) {
      fields.push({
        instruction: run.fieldInstruction.trim(),
        fieldType: classifyFieldType(run.fieldInstruction),
        result: run.text || undefined,
      });
    }
  }
}

function collectFieldsFromBlocks(blocks: BlockIR[], fields: FieldIR[]): void {
  for (const block of blocks) {
    if (block.kind === "paragraph") {
      collectFieldsFromRuns(block.runs, fields);
    } else if (block.kind === "table") {
      for (const row of block.rows) {
        for (const cell of row.cells) {
          collectFieldsFromBlocks(cell.blocks, fields);
        }
      }
    }
  }
}

/**
 * Collect all fields from document sections into a flat array.
 */
export function collectFields(sections: SectionIR[]): FieldIR[] {
  const fields: FieldIR[] = [];
  for (const section of sections) {
    collectFieldsFromBlocks(section.blocks, fields);
  }
  return fields;
}
