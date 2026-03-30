# sample-002-delete-char

This sample captures a single-character delete step from a real WPS direct
session.

Source session:
- URL: `https://o.wpsgo.com/office/w/cmmpje3vf000oh64838a6zvn7?...`
- document title: `民事起诉状【（合同纠纷）凯里市御景生活超市、吴香琴】`
- setup: type one probe character `x` at the current caret position
- action: press `Backspace` once to remove that probe character

Artifacts:
- `trace.ndjson`: raw step trace from the runtime hook set
- `baseline.json`: formal structured baseline for the delete step

Notes:
- The live document ends this sample already restored, because the delete step
  removes the temporary probe character.
- The baseline captures five pages, two sections, one embedded shape object,
  and the engine-state summary for the delete path.
