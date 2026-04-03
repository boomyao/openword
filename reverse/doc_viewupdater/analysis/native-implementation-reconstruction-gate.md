# Native Implementation Reconstruction Gate

This note records the first direct feasibility gate for implementation-level
reconstruction of the WPS `.docx -> document object` parser chain.

The question here is narrower than general parser behavior parity:

- are the current native artifacts only useful for naming and module mapping
- or do they already expose enough real function bodies to justify continued
  implementation reconstruction work

## Summary

The current Linux desktop target is already past the "names only" threshold.

`libwpsio.so` exposes real importer methods in its dynamic symbol table, and
those methods are disassemblable with function boundaries and stable entry
addresses.

That does **not** mean the full parser is now reconstructable, but it does mean
the project has moved from:

- class-name speculation

to:

- function-body recovery on real importer code

This is enough to justify continuing the implementation-reconstruction route for
at least one more gate.

## Core Evidence

Target:

- `/tmp/openword-wps-linux/selected/opt/kingsoft/wps-office/office6/libwpsio.so`

Confirmed by `nm -D` / `objdump -T`:

- `KTxDocumentImporter::BeginImport()`
  - address: `0x4efe30`
  - size: `0x72b`
- `KTxDocumentImporter::ImportStyles(KTxStyles*)`
  - address: `0x4f2550`
  - size: `0x79`
- `KTxDocumentImporter::ImportParagraph(KTxParagraph*)`
  - address: `0x4f2640`
  - size: `0x12a`
- `KTxDocumentImporter::ImportSection(KTxSection*)`
  - address: `0x4f2770`
  - size: `0xcc`

At the same time, `libwpsio.so` still imports the upstream read chain:

- `WordMainPart::Read(WmlContentCallBack*)`
- `WmlContentCallBack::EnterDocument()`

Interpretation:

- importer-side reconstruction can begin immediately inside `libwpsio.so`
- the upstream `WordMainPart` / `Wml*Part` definition point still needs to be
  found in another library or runtime export surface

## `BeginImport()` Recovery Quality

`KTxDocumentImporter::BeginImport()` is not a stub or a trivial bridge. The
disassembly already shows structured logic that can be turned into pseudo-code.

Visible features in the first pass:

- allocates and stores importer-owned helper state
- calls a private `_BeginImport` entrypoint
- fetches and caches document/context objects through virtual calls
- initializes large importer state blocks
- branches on importer mode flags stored under `[this + 0x140]`
- iterates over a count derived from upstream context and fills helper state
- writes a packed value into `[this + 0x34]`

This matters because it shows:

- there is nontrivial implementation in the exported importer methods
- the code is structured enough to recover control flow and state writes
- future pseudo-source can describe more than "function X probably exists"

## `ImportStyles()` Recovery Quality

`KTxDocumentImporter::ImportStyles(KTxStyles*)` is short but useful.

Visible shape:

- reads `[this + 0x108]` as the current styles landing object
- lazily allocates that object when absent
- ensures another helper pointer exists at `[this + 0x138]`
- initializes the styles landing object with the importer instance
- stores the allocated styles landing object back on the importer
- tail-calls a downstream routine with `(landingStyles, inputStyles)`

Interpretation:

- styles import is not abstract; there is a concrete importer-owned styles
  landing object
- this gives a realistic first vertical slice for pseudo-source recovery:
  - importer field
  - lazy init path
  - downstream apply/import call

## `ImportParagraph()` Recovery Quality

`KTxDocumentImporter::ImportParagraph(KTxParagraph*)` is even more useful for
reconstruction.

Visible shape:

- branches on importer mode derived from `[this + 0x140]`
- in one branch:
  - fetches a context object from `[this + 0x88]`
  - inspects paragraph/run containers on the incoming paragraph
  - dispatches to different downstream helpers depending on node type values
- in another branch:
  - requires `[this + 0x70]` to be non-null or throws
  - fetches paragraph context through `_GetParagraphContext`
  - ensures another helper pointer exists at `[this + 0x138]`
  - dispatches through a helper with `(context tuple, paragraph, mode=0)`

Interpretation:

- paragraph import is structurally rich enough to expose control-flow splits
- the importer is not merely relaying the paragraph object
- a paragraph-focused pseudo-source slice should be recoverable

## Current Limit

The route is **not** yet proven.

The main unresolved issue is still upstream ownership of:

- `WordMainPart::Read(WmlContentCallBack*)`
- `WmlHdrFtrPart::Read(WmlContentCallBack*)`
- `WmlCommentsPart::Read(WmlContentCallBack*)`
- `WmlFootnotesPart::Read(WmlContentCallBack*)`
- `WmlContentCallBack::EnterDocument()`

In `libwpsio.so` these remain unresolved imports rather than local function
definitions.

That means the current implementation-reconstruction path is only partially
closed:

- importer-side bodies: yes
- upstream main-part read bodies: not yet

## Decision

Continue the implementation-reconstruction route for one more gated pass.

The evidence is now strong enough to justify:

1. building pseudo-source notes for exported `KTxDocumentImporter::*` methods
2. locating the actual definition library for `WordMainPart::Read(...)`
3. trying to close one vertical slice:
   - `WordMainPart::Read`
   - `Wml*Part::Read`
   - `WmlContentCallBack`
   - `KTxDocumentImporter::ImportStyles / ImportParagraph / ImportSection`

If that vertical slice still cannot be closed after the next pass, the route
should be downgraded again.

Update after the next pass:

- the actual definition owner for:
  - `WordMainPart::Read(...)`
  - `WmlCommentsPart::Read(...)`
  - `WmlFootnotesPart::Read(...)`
  - `WmlEndnotesPart::Read(...)`
  - `WmlHdrFtrPart::Read(...)`
  - `WmlStylesPart::Read(...)`
  - `WmlContentCallBack::*`
  is now confirmed to be `libkso.so`
- this does not fully close the vertical slice yet, but it upgrades the route
  from "importer-only local bodies" to:
  - read-side definitions in `libkso.so`
  - importer-side definitions in `libwpsio.so`
