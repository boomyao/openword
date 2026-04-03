# Status

## Current State

- Native parser reverse work now lives in `wps_native_parser/` instead of
  `reverse/doc_viewupdater/`.
- The active target is implementation reconstruction, not generic OOXML parsing.
- The TypeScript parser and fixture corpus remain in support of that target,
  not as an independent design line.

## Latest Technical Position

- Linux desktop WPS is currently the strongest static reverse surface.
- The main recovered chain is:
  - `WordMainPart::Read(...)`
  - `Wml*Part::Read(...)`
  - `WmlContentCallBack::*`
  - `KTxDocumentImporter::*`
- Concrete callback consumer wrappers are already recovered for:
  - body
  - comments
  - footnotes / endnotes
  - header / footer
- The hidden Linux import driver now has a materially reconstructed phase order:
  - `settings -> theme -> metadata -> font -> styles -> body`
- The metadata phase is no longer speculative:
  - `0x48b52b -> 0x4e7760 -> 0x4e8c72 -> KTxDocumentImporter::ImportMeta(...)`

## Current Confidence

- The project now has enough function-body and callpath evidence to justify
  continuing the implementation-reconstruction route.
- It is still too early to claim full implementation recovery is guaranteed.
- The strongest evidence so far is no longer symbol names; it is the recovered
  wrapper behavior and the hidden-driver call graph.

## Immediate Gaps

- `0x4ea700` still lacks a final sink name and source-part identity.
- The hidden driver still needs explicit attribution for
  `ImportUser(...)` / `ImportDocVar(...)`.
- `numbering`, `fields`, `revisions`, `drawings`, and `math` are not yet closed
  at the same confidence level as `styles` and the basic body/comment/note
  slices.

## Parser-First Support Assets

- Fixture corpus:
  - `wps_native_parser/baseline/ooxml-fixtures/`
- Fixture runner:
  - `node wps_native_parser/scripts/run-ooxml-fixture-suite.mjs`
- Latest technical checkpoint before this repo split:
  - `6fbd427` `Close metadata wrapper to ImportMeta`
