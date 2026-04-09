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
interface FieldState {
  instruction: string;
  result: string;
  pastSeparate: boolean;
}

function collectFieldsFromRuns(
  runs: RunIR[],
  fields: FieldIR[],
  stack: FieldState[],
): void {
  for (const run of runs) {
    if (run.fieldCharType === "begin") {
      stack.push({
        instruction: "",
        result: "",
        pastSeparate: false,
      });
    } else if (run.fieldCharType === "separate" && stack.length > 0) {
      stack[stack.length - 1]!.pastSeparate = true;
    } else if (run.fieldCharType === "end" && stack.length > 0) {
      const current = stack.pop()!;
      fields.push({
        instruction: current.instruction.trim(),
        fieldType: classifyFieldType(current.instruction),
        result: current.result || undefined,
      });
    } else if (stack.length > 0) {
      const current = stack[stack.length - 1]!;
      if (current.pastSeparate) {
        current.result += run.text;
        for (let index = 0; index < stack.length - 1; index += 1) {
          const parent = stack[index]!;
          if (parent.pastSeparate) {
            parent.result += run.text;
          }
        }
      } else {
        current.instruction += run.text;
      }
    }

    // Also collect fldSimple fields
    if (run.fieldInstruction && stack.length === 0 && run.fieldCharType === undefined) {
      fields.push({
        instruction: run.fieldInstruction.trim(),
        fieldType: classifyFieldType(run.fieldInstruction),
        result: run.text || undefined,
      });
    }
  }
}

function collectFieldsFromBlocks(
  blocks: BlockIR[],
  fields: FieldIR[],
  stack: FieldState[],
): void {
  for (const block of blocks) {
    if (block.kind === "paragraph") {
      collectFieldsFromRuns(block.runs, fields, stack);
    } else if (block.kind === "table") {
      for (const row of block.rows) {
        for (const cell of row.cells) {
          collectFieldsFromBlocks(cell.blocks, fields, stack);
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
  const stack: FieldState[] = [];
  for (const section of sections) {
    collectFieldsFromBlocks(section.blocks, fields, stack);
  }
  return fields;
}
