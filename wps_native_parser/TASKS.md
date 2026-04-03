# WPS Native Parser Task Board

This board tracks only the native WPS parser reconstruction line.
The old web `doc_viewupdater` reverse line stays under `reverse/doc_viewupdater/`.

## Goal

- Reconstruct the native WPS `.docx -> document object` parser implementation
  deeply enough to support a faithful TypeScript port.

## Active Workstreams

1. Recover the desktop native import chain as pseudocode:
   - `WordMainPart::Read`
   - `Wml*Part::Read`
   - `WmlContentCallBack`
   - `KTxDocumentImporter`
   - `KDx* / KDy*`
2. Keep a parser-first fixture corpus that validates recovered semantics in
   `src/ooxml/`.
3. Move TypeScript implementation work only after a reverse slice is understood
   well enough to explain.

## Done

- Split the native parser work into a dedicated root:
  - `wps_native_parser/analysis/`
  - `wps_native_parser/baseline/ooxml-fixtures/`
  - `wps_native_parser/scripts/`
- Established the desktop parser spine across macOS and Linux:
  - `WordMainPart::Read(...)`
  - `Wml*Part::Read(...)`
  - `WmlContentCallBack::*`
  - `KTxDocumentImporter::*`
- Recovered concrete Linux callback consumers and read wrappers for:
  - body
  - comments
  - footnotes / endnotes
  - header / footer
- Recovered a hidden Linux import driver that now materially orders:
  - `settings -> theme -> metadata -> font -> styles -> body`
- Closed the metadata wrapper to a concrete landing edge:
  - `0x48b52b -> 0x4e7760 -> 0x4e8c72 -> KTxDocumentImporter::ImportMeta(...)`
- Closed the broad ownership question for:
  - `ImportUser(...)`
  - `ImportDocVar(...)`
  to the settings landing helper behind:
  - `0x48b437 -> 0x4dbcd0 -> 0x4dbe50`
- Built the parser-first TypeScript scaffold under `src/ooxml/` and the
  text-form OPC fixture corpus under
  `wps_native_parser/baseline/ooxml-fixtures/`.

## Next

1. Name the `0x4ea700` side-channel sink and the source part it consumes.
2. Name the settings-owned record behind the two recovered `ImportUser(...)`
   callsites and explain its semantics.
3. Recover the numbering vertical slice with the same level of confidence now
   reached for `styles`.
4. Recover fields / revisions vertical slices.
5. Recover drawings / math / richer side-part import slices.
6. Continue turning recovered wrappers into function-level pseudocode notes.
7. Only after a slice is pseudocode-closed, update `src/ooxml/` and extend the
   fixture corpus to match the recovered behavior.

## Key References

- `wps_native_parser/analysis/native-word-parser-chain.md`
- `wps_native_parser/analysis/native-wps-linux-parser-surface.md`
- `wps_native_parser/analysis/native-linux-import-orchestrator-candidate.md`
- `wps_native_parser/analysis/native-importer-pseudocode-tranche-1.md`
- `wps_native_parser/analysis/native-callback-slot-map.md`
- `wps_native_parser/analysis/native-implementation-reconstruction-gate.md`
- `wps_native_parser/baseline/ooxml-fixtures/README.md`
