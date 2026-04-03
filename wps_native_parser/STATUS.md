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
- The neighboring custom-ribbon branch is now materially closed:
  - `0x4ea3b0` matches the raw custom-ribbon importer surface
  - it now lines up with two relationship families:
    - `userCustomization`
    - `extensibility`
- The remaining neighboring helper `0x4ea700` is no longer best read as a
  third raw add-in/UI branch:
  - resolved-doc slot `+0xf0` now best aligns with
    `OpenXmlPackage::GetIncBackupData(IStream**)`
  - the remaining unknown on that branch is the host sink name behind
    `host +0x430`
- The former settings-owned `ImportUser(...)` reading has been corrected:
  - `0x4ec001 / 0x4ec040` are inside `0x4ebe40`, not inside the settings
    helper
  - `[this + 0xe0]` now aligns with the `SdtRev` manager family instead
  - that owner object is now concrete on the importer side:
    - `KTxDocxSdtRevManager`
    - recovered slot map:
      - `+0x10 NewSdtRevStart`
      - `+0x18 NewSdtRevEnd`
      - `+0x20 DelSdtRevStart`
      - `+0x30 AddSdtRevStart`
      - `+0x38 AddSdtRevEnd`
      - `+0x48 SetSdtRevValid`
  - the flush now looks routed through a main-thread/scheduler-like service
    neighborhood:
    - `IOMainThreadProc`
    - `KMainThreadProc`
    - `KDocMainThreadProc`
    - `KTxMainThreadProc`
    - `ThreadLiteLib::KIOScheduler`
    - `ThreadLiteLib::TaskScheduler`
  - the current best service read is now tighter than that neighborhood, but
    not yet exact:
    - descriptor `0xf15f4` is reused by `BeginImport()` and
      `EnterDocument(...)`
    - the safer current reading is a shared
      `IOMainThreadProc / ThreadLiteLib::KIOScheduler`-neighborhood service
  - `[this + 0x158]` now separately aligns with the task/progress helper used
    by:
    - `SetTaskPartBeging(...)`
    - `SetTaskCompleted(...)`
  - the stack-side descriptors now align with:
    - `GCPRange`
    - `kso::KPropertyBag`
- The settings helper behind `0x48b437 -> 0x4dbcd0 -> 0x4dbe50` now has
  concrete ownership for:
  - `ImportCustomXmlSchema(...)`
  - `ImportWriteProtectedInfo(...)`
  - `ImportProtectedInfo(...)`
  - docvar landing through the `ImportDocVar(...)` sink

## Current Confidence

- The project now has enough function-body and callpath evidence to justify
  continuing the implementation-reconstruction route.
- It is still too early to claim full implementation recovery is guaranteed.
- The strongest evidence so far is no longer symbol names; it is the recovered
  wrapper behavior and the hidden-driver call graph.

## Immediate Gaps

- `0x4ea700` still lacks a final sink name, but its source side is now
  materially closed:
  - document-level getter `+0xf0` now best aligns with
    `OpenXmlPackage::GetIncBackupData(IStream**)`
  - `+0x100` remains the separately recovered custom-XML collection wrapper
- `EndImport() -> 0x4ebe40` still lacks final service/interface and payload
  names, even though the helper is now concretely a deferred
  `KTxDocxSdtRevManager` flush rather than a settings-owned user batch.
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
