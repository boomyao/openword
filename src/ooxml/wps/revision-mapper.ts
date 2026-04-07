/**
 * Converts OOXML revision/tracking-change IR data to WPS revision format.
 *
 * WPS stores revision information in chpx and papx `revision` fields as a
 * `WpsRevisionData` object with three nullable slots: `delete`, `insert`,
 * and `format`.  Each slot is either a `WpsRevisionEntry` or `null`.
 */

import type { WpsRevisionData, WpsRevisionEntry } from "./types";
import type { RevisionInfoIR, PropertyChangeIR } from "../ir/document";

// ---------------------------------------------------------------------------
// Date helpers
// ---------------------------------------------------------------------------

/**
 * Convert an OOXML ISO-8601 date string to the WPS date format.
 *
 * OOXML uses e.g. "2026-03-31T17:52:58Z" (ISO 8601).
 * WPS uses     e.g. "2026-03-31 17:52:58" (space-separated, no timezone).
 *
 * If the input is `undefined` or empty, returns an empty string so the
 * entry is still valid structurally.
 */
export function formatOoxmlDateToWps(isoDate: string | undefined): string {
  if (!isoDate) return "";

  // Strip trailing "Z" and replace "T" with space.
  // Also handle optional fractional seconds (e.g. "...T17:52:58.000Z").
  return isoDate
    .replace("T", " ")
    .replace(/\.\d+/, "")
    .replace("Z", "")
    .replace("z", "");
}

// ---------------------------------------------------------------------------
// Entry builder
// ---------------------------------------------------------------------------

function buildEntry(
  author: string | undefined,
  date: string | undefined,
): WpsRevisionEntry {
  return {
    date: formatOoxmlDateToWps(date),
    user: author ?? "",
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Convert a run-level `RevisionInfoIR` to the WPS `revision` object expected
 * in chpxPropBag.
 *
 * Returns `undefined` when no revision data is present, so callers can skip
 * the field entirely.
 */
export function convertRunRevision(
  revision: RevisionInfoIR | undefined,
): WpsRevisionData | undefined {
  if (!revision) return undefined;

  const entry = buildEntry(revision.author, revision.date);

  const result: WpsRevisionData = {
    delete: null,
    insert: null,
    format: null,
  };

  switch (revision.type) {
    case "insert":
      result.insert = entry;
      break;
    case "delete":
      result.delete = entry;
      break;
    case "formatChange":
      result.format = entry;
      break;
  }

  return result;
}

/**
 * Convert a `PropertyChangeIR` (from `pPrChange` or `rPrChange`) to a WPS
 * `revision` object with the `format` slot populated.
 *
 * Property-change elements in OOXML always represent a formatting revision,
 * so only the `format` field is set.
 *
 * Returns `undefined` when no change data is present.
 */
export function convertPropertyChangeRevision(
  change: PropertyChangeIR | undefined,
): WpsRevisionData | undefined {
  if (!change) return undefined;

  return {
    delete: null,
    insert: null,
    format: buildEntry(change.author, change.date),
  };
}
