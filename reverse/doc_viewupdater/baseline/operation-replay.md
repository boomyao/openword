# Operation Replay

This file defines the operation vocabulary used to capture and replay a baseline.
Each operation must be deterministic, isolated, and comparable against a golden
layout snapshot.

## Step Types

| Step | Purpose | Typical Trigger |
| --- | --- | --- |
| `insert-char` | Insert one character at the caret | Typing, composition commit |
| `insert-text` | Insert a string or pasted fragment | Paste, multi-char input |
| `delete-range` | Remove a selected range | Backspace, delete, cut |
| `newline` | Split a paragraph or line | Enter key |
| `merge-paragraph` | Join adjacent paragraphs | Backspace at paragraph start |
| `style-change` | Change font, size, spacing, alignment, indentation | Formatting toolbar |
| `table-edit` | Insert/delete rows or columns, resize cells | Table operations |
| `object-edit` | Insert/update image, shape, text box | Drawing and inline objects |
| `annotation-edit` | Add/update comment or revision marker | Review mode |
| `note-edit` | Add/update footnote or endnote | Notes editing |
| `undo` | Revert the last logical step | Ctrl/Cmd+Z |
| `redo` | Reapply the last reverted step | Ctrl/Cmd+Shift+Z |
| `navigate` | Move caret, scroll, or jump page | View changes |
| `idle-sync` | Wait for update scheduler to settle | Layout stabilization |

## Recording Rules

- Record a `before` snapshot immediately before the step is applied.
- Record an `after` snapshot immediately after the step is applied.
- Record a `stableAfter` snapshot only after the updater is idle and the page is stable.
- Capture the caret, selection, active page, and active section for every step.
- Capture the mutated text range, not just the UI action.
- Capture the document hash, font metric hash, and WPS session identifier for reproducibility.
- Capture the update cost only as a secondary signal; it is not part of functional equality.

## Required Fields Per Step

- `sampleId`
- `stepId`
- `type`
- `input`
- `caretBefore`
- `selectionBefore`
- `layoutBefore`
- `layoutAfter`
- `layoutStableAfter`
- `mutatedRanges`
- `updatedPages`
- `lookaheads`
- `rollbacks`
- `status`
- `timings`

## Replay Contract

- One step must map to one logical user action.
- A step is valid only if the stable snapshot matches the golden baseline.
- A step must not depend on transient timing or browser task ordering.
- If a step causes a page split or rollback, the replay log must preserve the full chain of affected pages.

