# Native Importer Pseudo-Source Tranche 1

This note records the first implementation-level pseudo-source recovery from the
Linux desktop build.

Current scope:

- importer-side functions with local text bodies in:
  - `/tmp/openword-wps-linux/full/opt/kingsoft/wps-office/office6/libwpsio.so`
- upstream read-side definitions now confirmed in:
  - `/tmp/openword-wps-linux/full/opt/kingsoft/wps-office/office6/libkso.so`

This is still an early tranche. The point is not to claim full semantic
reconstruction, but to freeze the first function-body-level shapes before they
get lost in later exploration.

See also:

- `wps_native_parser/analysis/native-callback-slot-map.md`
- `wps_native_parser/analysis/native-linux-import-orchestrator-candidate.md`

## High-Level Result

The vertical slice is now materially clearer:

1. `libkso.so`
   - owns `WordMainPart::Read(WmlContentCallBack*)`
   - owns `WmlCommentsPart::Read(...)`
   - owns `WmlFootnotesPart::Read(...)`
   - owns `WmlEndnotesPart::Read(...)`
   - owns `WmlHdrFtrPart::Read(...)`
   - owns `WmlStylesPart::Read(...)`
   - owns the base `WmlContentCallBack::*` surface
2. `libwpsio.so`
   - owns `KTxDocumentImporter::*` text bodies that receive imported semantic
     objects and land them into document/import state

So the current reconstruction target is no longer hypothetical:

- `libkso.so`: part-reader side
- `libwpsio.so`: importer/landing side

Update after the next Linux pass:

- `libwpsio.so` also contains concrete wrapper methods that construct callback
  consumers and call into the `libkso.so` read side
- that makes the current vertical slice stronger than:
  - "part reader exists"
  - "callback consumer RTTI exists"
  because several read paths are now visible end-to-end across library
  boundaries
- a hidden control path in the `0x48b2d0` region of `libwpsio.so` now looks
  like the first real orchestration candidate above those wrappers
- that hidden control path now has one materially closed side branch:
  - raw custom-ribbon XML/image import for:
    - `userCustomization`
    - `extensibility`
- and one still-unnamed incremental-backup stream handoff:
  - `0x4ea700 -> host80->virt430(stream)`

## Upstream Read-Side Evidence

Confirmed in `libkso.so`:

- `WordMainPart::Read(WmlContentCallBack*)`
  - `0x4e68a10`
- `WmlCommentsPart::Read(WmlContentCallBack*)`
  - `0x4e40b10`
- `WmlFootnotesPart::Read(WmlContentCallBack*)`
  - `0x4e47240`
- `WmlEndnotesPart::Read(WmlContentCallBack*)`
  - `0x4e44640`
- `WmlHdrFtrPart::Read(WmlContentCallBack*)`
  - `0x4e478f0`
- `WmlStylesPart::Read(WmlStyles*)`
  - `0x4e60790`
- `WmlSettingsPart::Read(Settings*)`
  - `0x4e49aa0`
- `WmlContentCallBack::EnterDocument()`
  - `0x4e2e240`

Important observation:

- the base `WmlContentCallBack::*` methods in `libkso.so` are mostly empty stubs
- that means actual import behavior should live in callback subclasses or other
  objects reached through the callback vtable surface
- current RTTI evidence in `libwpsio.so` narrows those concrete consumers to:
  - `KDxCommonContent`
  - `KDxComments`
  - `KDxFootEndnote`
  - `_KDxBody`

## Part Reader Shape

Three concrete readers now show the same structural pattern.

### `WmlCommentsPart::Read(WmlContentCallBack*)`

Observed shape:

- stack-allocates a handler context
- stores:
  - current part pointer
  - callback pointer
- passes that handler object into:
  - `OpenXmlPart::Read(0x38024b, handler, 0, 0, 0)`
- after parse completes, calls a callback virtual slot via:
  - `call qword ptr [callback_vtable + 0xe8]`
- disposes any temporary owned handler state

### `WmlFootnotesPart::Read(WmlContentCallBack*)`

Observed shape:

- same pattern as comments
- parser token passed to `OpenXmlPart::Read` is:
  - `0x38024c`
- also disposes temporary owned handler state after parse

### `WmlStylesPart::Read(WmlStyles*)`

Observed shape:

- same handler-wrapper pattern, but target object is `WmlStyles*` instead of
  callback
- parser token passed to `OpenXmlPart::Read` is:
  - `0x38025d`

Interpretation:

- the `Wml*Part::Read` layer is a very thin XML-part adapter
- each part reader primarily:
  - creates the appropriate SAX/handler object
  - calls `OpenXmlPart::Read(...)`
  - performs small cleanup/finalization after parsing
- deeper meaning is pushed into the handler class and then into callback/import
  consumers

## Hidden-Driver Side Channels

Two previously opaque side helpers now have materially different confidence
levels.

### `0x4ea3b0` Custom-Ribbon Families

Observed shape:

- probes two sibling part getters from the resolved document through slots:
  - `+0x58`
  - `+0x60`
- forwards the resulting XML streams to host slots:
  - `+0x160`
  - `+0x170`
- enumerates image names and forwards image subpart streams to:
  - host slot `+0x190`

Cross-check against named importer wrappers:

- `KTxDocumentImporter::ImportCustomRibbonPart(IStream*, int)`
  - dispatches to host slots `+0x160` / `+0x170`
- `KTxDocumentImporter::ImportCustomRibbonImage(WStr const&, IStream*)`
  - dispatches to host slot `+0x190`

Cross-check against `libkso.so` builder-side names:

- `OpenXmlPackage::GetCustomUiPart()`
- `OpenXmlPackage::GetCustomUiExtendPart()`
- `WordProcessDocument::AddCustomRibbonUiPart()`
- `WordProcessDocument::AddCustomExtendRibbonUiPart()`

Recovered relationship-type payloads:

- `http://schemas.microsoft.com/office/2006/relationships/ui/userCustomization`
- `http://schemas.microsoft.com/office/2007/relationships/ui/extensibility`

Current interpretation:

- `0x4ea3b0` is the hidden-driver inline importer for raw custom-ribbon XML and
  images
- the two part families now line up with:
  - `userCustomization`
  - `extensibility`

### `0x4ea700` Inc-Backup Stream Handoff

Observed shape:

- unique current callsite:
  - `0x48b6a5 -> 0x4ea700`
- asks the resolved document for an extra side source through slot:
  - `+0xf0`
- uses that side source to materialize payload into a fast stream through:
  - `+0x60`
  - `+0x38`
- forwards the stream to:
  - `host80->virt430(stream)`
- `host80` is no longer a generic host placeholder:
  - `KTxDocumentImporter::GetCoreDocument()` / `_GetCoreDocument()` are direct
    wrappers over importer field `[this + 0x80]`
  - importer construction populates `[this + 0x80]` from the incoming
    `IKTxImportDocument*` through virtual slot `+0x28`
  - neighboring importer wrappers already forward to the same core-document
    object:
    - `GetThemeAgent() -> coreDoc slot +0x1d8`
    - `GetChartHost() -> coreDoc slot +0x690`
    - `_GetCoreMathMgr() -> coreDoc slot +0x710`
- the current strongest interface-family candidate for that core-document
  object is now:
  - `IKWpsCoreDocument`
  - evidence:
    - `libwpsmain.so` exposes concrete RTTI for `IKWpsCoreDocument`
    - the same binary also exposes concrete concrete result classes for the
      neighboring recovered wrappers:
      - `KWpsThemeAgent`
      - `KWpsChartHost`
      - `KWpsMathMgr`
    - that cluster fits the already recovered
      `GetThemeAgent() / GetChartHost() / _GetCoreMathMgr()` wrapper family
- one previously open alternative has now weakened sharply:
  - `KWpsDocumentLayer` no longer looks like a good visible
    `IKWpsCoreDocument` secondary-interface candidate
  - `libwpsmain.so` `typeinfo for KWpsDocumentLayer` at `0x56d0a10` decodes to
    two direct public bases:
    - `AbstractRootModel @ +0x0`
    - `drawing::IDrawingUilHostLayer @ +0x120`
  - `libkso.so` `typeinfo for AbstractRootModel` at `0x54c2f80` decodes to:
    - `AbstractModel @ +0x0`
    - `AbstractLayer @ +0x50`
  - those two typeinfo layouts exactly account for the visible
    `KWpsDocumentLayer` vtable-group address points:
    - primary at `0x56d0480`
    - inherited `AbstractLayer` secondary at `0x56d06d8` with
      offset-to-top `-0x50`
    - inherited `IDrawingUilHostLayer` secondary at `0x56d08e0` with
      offset-to-top `-0x120`
  - so the currently visible `KWpsDocumentLayer` C++ multiple-inheritance
    layout does not leave an extra sub-vtable that naturally explains
    `IKWpsCoreDocument`
- the nearby `KTxGetCoreDocumentEvent` clue is now narrower too:
  - its RTTI decodes through `__si_class_type_info -> IFilterEventNotify`
  - so it now reads as a notification/event bridge around core-document
    retrieval, not as the `IKWpsCoreDocument` implementer itself
- at the same time, the current exported relocation surface in
  `libwpsmain.so` still does not show any exported class/typeinfo directly
  referencing `_ZTI16IKWpsCoreDocument`
  - so the concrete `IKWpsCoreDocument` implementer is now better framed as:
    - hidden or non-exported
    - or reached through aggregation/composition rather than a visible RTTI
      inheritance chain
- the resolved-document vtable family around that getter now cross-checks with:
  - `+0x58`
    - `OpenXmlPackage::GetCustomUiPart()`
  - `+0x60`
    - `OpenXmlPackage::GetCustomUiExtendPart()`
- with that address-point alignment in place, the `+0xf0` getter is now best
  read as:
  - `OpenXmlPackage::GetIncBackupData(IStream**)`

Current interpretation:

- this is not JDE import
- this is not parsed `WmlCustomizations`
- this is not raw custom-ribbon XML/image import
- its source getter now looks like the sibling just before the already
  recovered custom-XML getter:
  - `+0xf0`
    - `OpenXmlPackage::GetIncBackupData(IStream**)`
  - `+0x100`
    - custom-XML collection wrapper at `0x4e9560`
- the remaining unknown is no longer the source getter:
  - it is the host sink name behind `host80->virt430(stream)`
- the sink shape is now best read as a void-like inc-backup consumer on the
  core-document object, closer to:
  - `SetIncBackupData(IStream*)`
  - `LoadIncBackupData(IStream*)`
  - `ApplyIncBackupData(IStream*)`
- current surrounding evidence makes this branch more compatible with the
  `KWpsIncBackupDirtyRecorder / KIncBackup*` family than with any remaining
  ribbon/customization importer

### `0x4c15d0` Numbering Wrapper

Observed shape:

- entry:
  - `0x4c15d0`
- resolves the current main-part/document through:
  - `0x48b0d0`
- acquires and caches the numbering part through:
  - `WordMainPart::GetNumberingPart()`
  - cached at wrapper field `[this + 0x10]`
- materializes and caches the parsed numbering model through:
  - `WmlNumberingPart::GetNumbering()`
  - cached at wrapper field `[this + 0x08]`
- begins two concrete loops over the numbering model:
  - abstract numbering:
    - `Numbering::AbsNumCount()`
    - `Numbering::GetAbstructNum(i)`
  - concrete numbering instances:
    - `Numbering::NumCount()`
    - `Numbering::GetNum(i)`

Current interpretation:

- numbering is no longer only a symbol-surface target
- Linux now has a concrete importer-side wrapper that reads the parsed
  numbering model before landing it downstream
- the downstream landing side already has matching symbol evidence:
  - `KTxDocumentImporter::_GetNumberingImporter()`
  - `KTxNumbering::AddLevel(int)`
  - `KTxNumbering::AddLevelOverride(int)`
  - `KTxPropertyHelper::SetAutoNumToPropertyBag(...)`
- this is not yet a fully named numbering vertical slice, but it is now on
  the same recovery path that styles had before the style wrapper family was
  closed

## EndImport Deferred Flush Shape

`KTxDocumentImporter::EndImport()` currently flushes a deferred manager from
importer field `[this + 0xe0]` through helper `0x4ebe40`.

Observed shape:

- field `[this + 0xe0]` aligns with the `SdtRev` family:
  - `_GetSdtRevManager()`
  - `AddSdtRevStart(...)`
  - `AddSdtRevEnd(...)`
  - `SetSdtRevValid(...)`
  - `NewSdtRevStart()`
  - `NewSdtRevEnd()`
  - `DelSdtRevStart(...)`
  - `DelSdtRevEnd(...)`
- the cached object is no longer only family-level:
  - importer-side allocation now matches a concrete `KTxDocxSdtRevManager`
    instance rooted at vtable `0x5e6230 + 0x10`
  - recovered manager-slot usage is:
    - `+0x10 -> NewSdtRevStart()`
    - `+0x18 -> NewSdtRevEnd()`
    - `+0x20 -> DelSdtRevStart(...)`
    - `+0x30 -> AddSdtRevStart(...)`
    - `+0x38 -> AddSdtRevEnd(...)`
    - `+0x48 -> SetSdtRevValid(...)`
- `0x4ebe40` entry order is now clearer than the previous read:
  - `EndImport()` calls it as:
    `0x4f0894 -> %rsi = [this + 0x80]`,
    `0x4f089b -> %rdx = [this + 0xe0]`,
    `0x4f08a2 -> %rdi = this`
  - the helper first queries `%rsi` through slot `+0xa8` with descriptor
    `0xf15f4`, storing the returned service interface on the stack
  - then it calls manager slot `+0x50()` on `%rdx`
    and treats the result as a span-like record store with
    `begin = [ret + 0x0]`
    and
    `end = [ret + 0x8]`
  - only inside the per-record loop does it probe importer field
    `[this + 0x158]`
  - that field now lines up with the task/progress helper used by:
    - `SetTaskPartBeging(...)`
      - vtable slot `+0x60`
    - `SetTaskCompleted(...)`
      - vtable slot `+0x68`
  - so the guard is no longer a leading helper probe:
    it is a per-iteration task/progress-state gate through slot `+0x18`
- that manager-returned store is now also less opaque:
  - loop body loads `entry = *current`
  - current minimal stable record shape is:
    - `entry +0x10 -> flags`
    - `entry +0x18 -> range-anchor-like pointer`
    - optional user/date sources hanging from
      `entry +0x0`
      and
      `entry +0x8`
- surrounding RTTI now lines up with:
  - `IOMainThreadProc`
  - `KMainThreadProc`
  - `KDocMainThreadProc`
  - `KTxMainThreadProc`
  - `ThreadLiteLib::KIOScheduler`
  - `ThreadLiteLib::TaskScheduler`
- the descriptor blob passed into that query is now narrower than the old
  scheduler-neighborhood read:
  - address `0xf15f4` is literally
    `typeinfo name for IOMainThreadProc + 0x15`
  - that keeps it inside the `IOMainThreadProc` typeinfo-name region rather
    than on the `KIOScheduler` string itself
  - the safer current reading is now:
    - a shared `IOMainThreadProc`-family main-thread/edit service descriptor
      reused by:
      - `BeginImport()`
      - `EnterDocument(...)`
      - `EndImport() -> 0x4ebe40`
- the reuse pattern around that descriptor is now tighter too:
  - `_TxImport` has three adjacent query sites at
    `0x24e040`,
    `0x24e09b`,
    and
    `0x24e0f6`
    that park the queried object into host slots
    `+0x180`,
    `+0xb70`,
    and
    `+0x1560`
    before zeroing companion local state
  - each of those sites immediately touches returned slot `+0x10` after the
    query, so the interface now looks more like a host-owned shared broker with
    `IUnknown`-like lifetime management than a fire-and-forget scheduler token
  - `BeginImport()` shows the same service is also not the final worker:
    - GOT slot `0x5e5760` relocates to `_ZTV8GCPRange`,
      so `0x5e5760 + 0x10` is the live `GCPRange` vptr used in the stack
      descriptor
    - GOT slot `0x5e5758` likewise relocates to `_ZTVN3kso12KPropertyBagE`
    - first
      `service->+0x20(desc{vptr=*0x5e5760+0x10 (= GCPRange vptr), key=[this+0x160]+0x4, flags=0}, outObj)`
    - then
      `outObj->+0x38(outObj2, 1, 0)`
    - the short `_TxImport` path at
      `0x24ead5 .. 0x24eb55`
      repeats the same
      `Query(0xf15f4) -> service +0x20(&GCPRangeDesc, &outObj) -> outObj +0x38(...)`
      order, then immediately lifetime-manages
      `outObj +0x10`
      followed by
      `service +0x10`
    - downstream code immediately consumes `outObj2 +0x10`,
      so the queried `0xf15f4` interface now looks broker/factory-like with the
      current narrowest ownership split:
      - queried `service` / `returned_iface`:
        shared `IOMainThreadProc`-family broker
      - `outObj`:
        `GCPRange`-keyed inner
        `IKReadIterator`
        implementer returned by `service +0x20`
      - `outObj2`:
        raw
        `kso::KPropertyBag*`
        materialized by `outObj +0x38`
      - only the exact concrete class name of that inner reader remains open
    - one cross-anchor now narrows `outObj` further:
      - `KIteratorFilterCreator::CreateReadIterator(..., IKReadIterator**)`
        returns a confirmed `IKReadIterator`
      - that iterator is immediately driven by
        `+0x30(&GCPRangeDesc, 1, 0)`
        and
        `+0x38(&outObj2, 0, 1)`
        at
        `0x233ab6 .. 0x233b39`
      - the same `+0x30 / +0x38` family reappears on the
        `service +0x20(...)` result inside
        `KTxSection::~KTxSection()`
        at
        `0x44ee09 .. 0x44ef5a`,
        followed there by
        `outObj +0x48(...)`
      - shorter worker-side chains now sharpen the split:
        - `KTxStyles::GetDefChpx()`
          at
          `0x521322 .. 0x5213c2`
          shows
          `service +0x20(...) -> outObj +0x18(lastIndexLike) -> outObj +0x48(outScalar, 1)`
        - `_TxCreateImportRegister`
          at
          `0x27d751 .. 0x27d7ae`
          shows the same
          `+0x18(...) -> +0x48(outWord, 1, 0)`
          pair before comparing the result against `0x000d`
      - the `_TxImport` fallback path
        at
        `0x24e96f .. 0x24e993`
        proves that a bare `IKReadIterator` is substitutable for the
        `+0x38(...)`
        contract, but the inspected direct iterator windows still only expose
        `+0x30 / +0x38 / +0x10`
        and do not show a matching direct
        `+0x48(...)`
      - `KIteratorFilterCreator::CreateReadIterator(int, unsigned int, IKReadIterator**)`
        at
        `0x28ec30 .. 0x28ee7b`
        now makes the layering sharper:
        - it first runs the same
          `0xf15f4 -> service +0x20(&GCPRangeDesc, &innerReader)`
        - it then allocates one of
          `KReadIteratorFilter`,
          `KReadIteratorXMLNodeFilter`,
          `KReadIteratorFmtRevFilter`,
          or
          `KReadIteratorRevFilter`
          by loading GOT slots
          `0x5e5928 / 0x5e5930 / 0x5e5938 / 0x5e5940`
        - the returned `service +0x20(...)` object is stored into wrapper field
          `+0x20`,
          retained through virtual
          `+0x8`,
          and only then surfaced outward as the public
          `IKReadIterator`
        - the public wrapper side is now also pinned by exported RTTI/vtables:
          - `typeinfo for IKReadIterator`
            at
            `0x5bdca8`
          - `vtable for KReadIteratorFilter`
            at
            `0x5bdbe0`
          - `vtable for KReadIteratorFmtRevFilter`
            at
            `0x5bde58`
          - `vtable for KReadIteratorRevFilter`
            at
            `0x5be0f8`
          - `vtable for KReadIteratorXMLNodeFilter`
            at
            `0x5be328`
      - the filter-side teardown/forwarding path now reinforces that read:
        - wrapper refcount / release is explicit at
          `0x290fd0`
          and
          `0x290fe0`,
          where field
          `+0x28`
          serves as wrapper
          `AddRef/Release`
          state and final release dispatches to wrapper virtual
          `+0x90`
        - base/filter destructors around
          `0x291020`,
          `0x2976f0`,
          and
          `0x298290`
          reset vtables, then
          `Release`
          the held
          `+0x20`
          object through virtual
          `+0x10`
        - forwarding thunks at
          `0x291590 .. 0x2915c0`
          and
          `0x297990 .. 0x297a2b`
          jump directly from the wrapper to the held object's slots
          `+0x18 / +0x20 / +0x28 / +0x30 / +0x48 / +0x50 / +0x60 / +0x68 / +0x70 / +0x78`
        - wrapper-side logic at
          `0x2915d0 .. 0x2916c5`
          also drives the held object through
          `+0x30`
          and
          `+0x38`
      - so `outObj` now most strongly looks
        like the held lower-level
        `IKReadIterator`-family
        inner reader/core that the public
        `KReadIterator*`
        filters decorate through field
        `+0x20`,
        rather than a separate sibling surface or the wrapper object itself
      - exported ABI sweep now tightens that wording further:
        - `nm -D -C libwpsio.so | rg 'ReadIterator'`
          only exposes
          `IKReadIterator`
          and the four public
          `KReadIterator*Filter`
          wrapper families;
          no second exported
          `*ReadIterator*`
          concrete RTTI/vtable family surfaced
        - the nearby exported
          `KTxOpenDataInner`
          family is now a negative control rather than a match:
          its vtable at
          `0x5e5160`
          only reaches the short
          `0x1d03a0 / 0x1d03f0 / 0x5a4f30`
          family and does not expose the iterator-style
          `+0x18 .. +0x78`
          surface forwarded by the wrappers
        - exported
          `KDocMainThreadProc / KTxMainThreadProc / IOMainThreadProc`
          ABI is also now a negative control rather than a match:
          - `vtable for KDocMainThreadProc`
            at
            `0x5bec10`
            only resolves the short
            `0x29cf00 / 0x29db80 / 0x29dc20`
            family
          - `vtable for KTxMainThreadProc`
            at
            `0x5e51b8`
            only resolves the short
            `0x5a5080 / 0x5abbe0`
            family
          - so the queried broker and the
            `service +0x20(...)`
            result are both narrower than those exported proc/base-interface
            surfaces and remain hidden concrete implementations
      - current safest naming is therefore:
        hidden/non-exported concrete
        `IKReadIterator`
        implementer returned by
        `service +0x20(...)`
      - `CreateReadIterator(...)`
        now also makes the callable contract itself narrower:
        - caller lays out
          `GCPRange`
          at
          `rsp+0x38`
          with
          `desc +0x8/+0xc = start/len`
        - `service +0x20(...)`
          returns status in
          `%eax`
          and the hidden concrete
          `IKReadIterator`
          implementer through the out-slot at
          `rsp+0x8`
        - wrapper construction immediately stores that returned pointer into
          field
          `+0x20`
          and
          `AddRef`s it through virtual
          `+0x8`
        - so the current narrowest implementation-facing read of
          `service +0x20(...)`
          is:
          `CreateRangeReadIterator(GCPRange* inoutDesc, IKReadIterator** outInnerReader)`
      - no direct RTTI / vtable export has yet been recovered for that held
        inner reader itself, so its exact concrete class / interface name
        remains open
    - that same cross-anchor also tightens `outObj2`:
      - the confirmed `IKReadIterator -> +0x38(...)` result is stored outward and
        released separately from the iterator at
        `0x233b1c .. 0x233b56`
      - `BeginImport()` and
        `0x22c347 .. 0x22c424`
        show the same separate-consumer pattern
      - `_TxImport`
        at
        `0x24f150 .. 0x24f1d7`
        then feeds that `+0x38(...)` result into helper
        `0x1ec8b0`
        under tokens
        `0x7`,
        `0xe0000006`,
        `0xe000004d`,
        `0xe000004e`,
        `0xe000002a`,
        and
        `0xe0000029`
      - inside
        `0x1ec8b0`,
        the holder performs copy-on-write cloning and writes
        GOT slot
        `0x5e5758 + 0x10`,
        i.e.
        `_ZTVN3kso12KPropertyBagE`,
        into the cloned payload object
      - `BeginImport()`
        at
        `0x4f01c9 .. 0x4f01ee`
        also shows the result-holder release path:
        refcount at
        `-0x8`,
        size at
        `-0x4`,
        final virtual cleanup through
        `(*vtable + 0x18)`,
        then
        `_XFastDeallocate(size + 8)`
      - dynamic symbols in `libwpsio.so` now tighten that type identity further:
        - `vtable for kso::KPropertyBag`
          at
          `0x5b9860`
        - `typeinfo for kso::KPropertyBag`
          at
          `0x5b98a8`
        - the importer/property helper consumers exposed in the same binary are
          overwhelmingly typed as
          `kso::KPropertyBag*`
          rather than
          `kso::KPropertyBagRef`
        - representative exported consumers now include:
          - `KTxPropertyHelper::GetPropSelf(kso::KPropertyBag*, unsigned int)`
            at
            `0x539ff0`
          - `KTxPropertyHelper::GetHistPropSelf(kso::KPropertyBag*, unsigned int)`
            at
            `0x53a030`
          - `KTxPropertyHelper::DifRowPropFromHistory(kso::KPropertyBag*&, kso::KPropertyBag*)`
            at
            `0x544ba0`
          - `KTxDocumentImporter::EnterTable(kso::KPropertyBag*)`
            at
            `0x4f4800`
          - `KTxDocumentImporter::EnterRow(kso::KPropertyBag*)`
            at
            `0x4f49c0`
          - `KTxDocumentImporter::EnterCell(kso::KPropertyBag*)`
            at
            `0x4f4a80`
          - `KTxDocumentImporter::EnterTextFrameForTable(kso::KPropertyBag*)`
            at
            `0x4f4b30`
          - `KTxStyles::AttachDefPapx(kso::KPropertyBag*)`
            at
            `0x50dc10`
          - `KTxStyles::AttachDefChpx(kso::KPropertyBag*)`
            at
            `0x50dc70`
        - by contrast,
          `kso::KPropertyBagRef`
          still only has confirmed exported consumers in drawing-side callbacks
          such as
          `readHyperlink(...)`,
          `readTextBoxFld(...)`,
          and
          `writeHyperlink(...)`
      - the shortest current producer/consumer/release chain is now:
        - producer:
          `_TxImport`
          `0x24e92c .. 0x24e93a`
          or fallback
          `0x24e96f .. 0x24e983`
          materializes the bag via
          `+0x38(outBag, 0, 0)`
        - direct consumer:
          `0x24e9d6 -> 0x24f150 -> 0x1ec8b0`
          immediately reads/clones bag tokens off that returned pointer
        - additional earliest local/raw direct consumer windows now include:
          - `BeginImport()`
            `0x4f005e .. 0x4f0119`
            where
            `outObj +0x38(&bag, 0, 1)`
            is followed immediately by
            `bag->0x10`
            flag inspection and a pass of
            `&bag`
            into local helper
            `0x54d480`
          - `KTxSection::~KTxSection()`
            `0x44eeb2 .. 0x44f008`
            where
            `outObj +0x38(&bag, 0, 0)`
            is followed immediately by local property lookup helper
            `0x1e54f0(bag, 0xe0000006, 0)`,
            then by
            `outObj +0x48(...)`,
            and only after that by holder release
        - release:
          `BeginImport()`
          `0x4f01c9 .. 0x4f01ee`
          tears the same object down through
          `(*vtable + 0x18)` +
          `_XFastDeallocate`
      - implementation-oriented pseudocode for that ownership order is now:

        ```cpp
        auto service = host->Query(desc_0xf15f4);            // shared broker
        IKReadIterator* innerReader = nullptr;
        service->CreateRangeWorker(&gcpRangeDesc, &innerReader);  // +0x20

        kso::KPropertyBag* bag = nullptr;
        innerReader->MaterializePropertyBag(&bag, 0, 0);     // +0x38
        if (bag != nullptr) {
          MaybeClonePropertyBagTokens(bag);                  // 0x1ec8b0
          ConsumeBag(bag);                                   // importer/property helpers
          ReleasePropertyBag(bag);                           // --refcount; if 0:
                                                             // bag->vtbl[+0x18]();
                                                             // _XFastDeallocate(size + 8)
        }

        innerReader->Release();
        service->Release();
        ```
      - worker-side
        `+0x48`
        is also narrower now:
        - `KTxStyles::GetDefChpx()`
          `0x521376 .. 0x52145b`
          does
          `+0x18(lastIndexLike) -> +0x48(outWordLike, 1, &countLike)`,
          checks
          `countLike == 1`,
          compares the returned word against
          `0x000d`,
          and only then materializes a bag through
          `+0x40(outBag, 1)`
        - `_TxCreateImportRegister`
          `0x27d795 .. 0x27d7d6`
          repeats
          `+0x18(lastIndexLike) -> +0x48(outWordLike, 1, 0) -> cmp 0x000d`
        - `KTxSection::~KTxSection()`
          `0x44eeb2 .. 0x44f008`
          gives the direct intersection with the
          `+0x38`
          bag path:
          `+0x38(outBag, 0, 0)` materializes the raw
          `kso::KPropertyBag*`,
          helper
          `0x1e54f0`
          probes token
          `0xe0000006`,
          then
          `+0x48(outWordLike, 1, 0)`
          emits a 16-bit code before the bag is released through
          `(*vtable + 0x18)` +
          `_XFastDeallocate`
      - strongest current read:
        worker-side
        `+0x48`
        is a current range/item
        16-bit kind-code extractor,
        not the property-bag materializer itself
      - that now supports a tighter importer-side pseudocode shape too:

        ```cpp
        GCPRange desc{.vptr = &GCPRange_vtbl, .start = start, .len = len};
        IKReadIterator* innerReader = nullptr;
        HRESULT hr = service->CreateRangeReadIterator(&desc, &innerReader);  // +0x20
        if (SUCCEEDED(hr) && innerReader) {
          int lastIndex = desc.start + desc.len - 1;
          hr = innerReader->MoveToIndex(lastIndex);                           // +0x18
          if (SUCCEEDED(hr)) {
            uint16_t kind = 0;
            hr = innerReader->GetKindCode(&kind, 1, nullptr);                // +0x48
            if (SUCCEEDED(hr) && kind == 0x000d) {
              // caller-specific follow-up may then materialize a bag or branch
            }
          }
          innerReader->Release();
        }
        ```
      - worker-side
        `+0x50`
        now also has a short importer anchor:
        - `_TxImport`
          `0x251b05 .. 0x251b64`
          builds another stack
          `GCPRange`
          with
          `start = [rbp+0xc]`
          and
          `len = [rbp+0x8] - [rbp+0xc]`
        - the same local owner passes the current raw
          `kso::KPropertyBag*`
          from
          `[r14+0x10]`
          in
          `%rcx`
        - call
          `0x251b3d`
          then dispatches slot
          `+0x50`
          with
          `(&desc, 1, currentBag, 0, &tmp)`
          through the stack out-slot at
          `(%rsp)`
        - immediately after the call, the importer advances
          `[rbp+0xc] = [rbp+0x8]`,
          then, if the transient result is non-null, runs
          `tmp->+0x48()`
          and finally
          `tmp->Release()`
          through virtual
          `+0x10`
      - strongest current read:
        worker-side
        `+0x50`
        materializes a range-scoped transient/action object against the
        current raw property-bag context,
        rather than a scalar getter or final sink
      - cross-search now constrains that signature much further:
        - a whole-binary sweep of
          `libwpsio.so`
          `callq *0x50(%rax)`
          sites only found one caller that simultaneously:
          - builds a stack
            `GCPRange`
            from
            `0x5e5760 + 0x10`
          - passes the current raw
            `kso::KPropertyBag*`
            in
            `%rcx`
          - and consumes the returned stack out-slot as
            `tmp`
          - that caller is exactly
            `_TxImport`
            `0x251b05 .. 0x251b64`
        - other nearby
          `+0x50`
          chains split into different families instead of matching the same
          importer signature:
          - `KTxSection::~KTxSection()`
            `0x4637ae .. 0x46381f`
            does
            `same-object +0x50() -> same-object +0x48(&outInt)`
            with no transient result object
          - `KTxMathPara::KTxMathPara()`
            `0x501e16 .. 0x501f5d`
            does return an out-slot transient,
            but with a different signature and a much longer-lived consumer
            chain:
            `tmp->+0x48 / +0x28 / +0x38 / +0x68 / +0x58 / +0x18`,
            then releases
            `tmp`
            only after that batch through
            `+0x10`
      - so the current importer-side lifetime split is now much clearer:
        - `desc`
          is a stack-owned one-shot
          `GCPRange`
        - `currentBag`
          is the current raw
          `kso::KPropertyBag*`
          already owned in importer state at
          `[r14+0x10]`
        - `tmp`
          is a local transient result object materialized by worker-side
          `+0x50`,
          used once through
          `+0x48`,
          then released before the main loop continues
      - that chain is now also tight enough for implementation-facing
        pseudocode:

        ```cpp
        GCPRange desc{
          .vptr = &GCPRange_vtbl,
          .start = currentStart,
          .len = rangeEnd - currentStart,
        };
        IUnknown* tmp = nullptr;
        HRESULT hr = innerReader->CreateRangeScopedTransient(
          &desc,
          1,
          currentBag,
          0,
          &tmp
        );                                                                  // +0x50
        currentStart = rangeEnd;
        if (SUCCEEDED(hr) && tmp) {
          tmp->RunOrApply();                                                 // tmp +0x48
          tmp->Release();                                                    // tmp +0x10
        }
        ```
      - the importer main-loop shorthand can now safely be written as:

        ```cpp
        auto* currentBag = state.currentBag;                                  // [r14+0x10]
        GCPRange desc{
          .vptr = &GCPRange_vtbl,
          .start = currentStart,
          .len = rangeEnd - currentStart,
        };
        IUnknown* tmp = nullptr;
        HRESULT hr = innerReader->CreateRangeScopedTransient(
          &desc,
          1,
          currentBag,
          0,
          &tmp
        );                                                                  // +0x50
        currentStart = rangeEnd;
        if (SUCCEEDED(hr) && tmp) {
          tmp->RunOrApply();                                                 // tmp +0x48
          tmp->Release();                                                    // tmp +0x10
        }
        ```
      - taking worker-side
        `+0x38 / +0x48 / +0x50`
        together, the current unified importer skeleton is now:

        ```cpp
        GCPRange desc{
          .vptr = &GCPRange_vtbl,
          .start = currentStart,
          .len = rangeEnd - currentStart,
        };
        IKReadIterator* innerReader = nullptr;
        HRESULT hr = service->CreateRangeReadIterator(&desc, &innerReader);  // +0x20
        if (SUCCEEDED(hr) && innerReader) {
          // Optional raw-bag refresh path used by _TxImport / BeginImport / section teardown.
          kso::KPropertyBag* freshBag = nullptr;
          hr = innerReader->MaterializePropertyBag(&freshBag, 0, 0);         // +0x38
          if (SUCCEEDED(hr) && freshBag) {
            MaybeClonePropertyBagTokens(freshBag);                            // 0x1ec8b0
            ReplaceOwnedCurrentBag(&state.currentBag, freshBag);
            freshBag = nullptr;
          }

          // Optional current-item classification path used by styles/register logic.
          if (desc.len > 0) {
            int lastIndex = desc.start + desc.len - 1;
            hr = innerReader->MoveToIndex(lastIndex);                         // +0x18
            if (SUCCEEDED(hr)) {
              uint16_t kind = 0;
              hr = innerReader->GetKindCode(&kind, 1, nullptr);              // +0x48 on innerReader
              state.currentKind = kind;
            }
          }

          // Optional range-scoped transient path used by the importer main loop.
          IUnknown* tmp = nullptr;
          hr = innerReader->CreateRangeScopedTransient(
            &desc,
            1,
            state.currentBag,
            0,
            &tmp
          );                                                                 // +0x50
          currentStart = rangeEnd;
          if (SUCCEEDED(hr) && tmp) {
            tmp->RunOrApply();                                               // tmp +0x48
            tmp->Release();                                                  // tmp +0x10
          }

          ReleasePropertyBagIfOwned(freshBag);                               // if ownership did not transfer
          innerReader->Release();
        }
        ```
      - the exact hidden class names are still missing,
        but the current slot-family split is now stable enough to drive a
        parser-first TypeScript reconstruction:
        - `+0x38`
          refresh/materialize current raw
          `kso::KPropertyBag*`
        - `+0x48`
          classify current item kind on the reader,
          or
          run/apply on the transient
          `tmp`
        - `+0x50`
          derive a one-shot range-scoped transient from the current bag
      - that is now also concrete enough for a minimal safe interface draft:

        ```ts
        interface GCPRangeDesc {
          vptr: GCPRangeVTableTag;   // &_ZTV8GCPRange + 0x10
          start: number;             // int32
          len: number;               // int32
        }

        interface RawPropertyBag {
          vptr: KPropertyBagVTableTag;
          // native refcount header lives at [-0x8, -0x4]
        }

        // Hidden concrete IKReadIterator implementer held in wrapper field +0x20.
        interface IRangeReadIteratorCore {
          addRef(): void;                                                   // +0x8
          release(): void;                                                  // +0x10
          moveToIndex(index: number): number;                               // +0x18
          materializePropertyBag(
            outBag: Out<RawPropertyBag | null>,
            mode0: number,
            mode1: number
          ): number;                                                        // +0x38
          getKindCode(
            outKind: Out<number>,
            count: number,
            outCount: Out<number> | null
          ): number;                                                        // +0x48
          createRangeScopedTransient(
            desc: GCPRangeDesc,
            mode: number,
            currentBag: RawPropertyBag | null,
            flags: number,
            outTmp: Out<IRangeTransientOp | null>
          ): number;                                                        // +0x50
        }

        // Hidden transient object returned by reader-side +0x50.
        interface IRangeTransientOp {
          release(): void;                                                  // +0x10
          getSnapshotOrCursor(): unknown;                                   // +0x18
          setFlag28(value: boolean): void;                                  // +0x28
          setFlag38(value: boolean): void;                                  // +0x38
          runOrApply(): void;                                               // +0x48
          setValue58(value: number): void;                                  // +0x58
          setValue68(value: number): void;                                  // +0x68
        }
        ```
      - ownership / state transfer can now be stated explicitly too:
        - `CreateReadIterator(...)`
          returns a public
          `KReadIterator*Filter`
          wrapper,
          but the parser-first reconstruction can collapse that to the held
          `IRangeReadIteratorCore`
          because wrapper field
          `+0x20`
          simply forwards the worker-side surface
        - `freshBag`
          is the temporary result of
          `innerReader +0x38(...)`
        - ownership transfers into
          `state.currentBag`
          through a replace/adopt step;
          otherwise the bag is released through native
          `(*vtable + 0x18)` +
          `_XFastDeallocate`
        - `tmp`
          is stack-local in `_TxImport`,
          one-shot in that path,
          and always ends in
          `tmp->Release()`
          before the next loop step
      - so `outObj2` is now better read as a
        raw
        `kso::KPropertyBag*`
        object returned through a local out-slot / holder slot,
        with a refcounted header at
        `-0x8 / -0x4`,
        rather than as another iterator
- the returned interface also no longer looks scheduler-generic:
  - sibling callsites on the same queried interface use slots:
    - `+0x20`
    - `+0x40`
    - `+0x48`
    - `+0x78`
    - `+0x80`
  - `EnterDocument(...)` immediately hits returned slot `+0x10` in a
    `Release`-shaped pattern
  - so the current best read is:
    - COM-like main-thread document/edit proc
  - one recovered pair now looks especially informative:
    - `KTxPropertyHelper::DifRowPropFromHistory(...)`
      - same `0xf15f4` query
      - returned slot `+0x40`
      - `GCPRange`-typed descriptor plus mode `1`
    - `EndImport() -> 0x4ebe40`
      - returned slot `+0x48`
      - `GCPRange + kso::KPropertyBag` payload plus mode `3`
    - so `+0x40 / +0x48` now look like a getter/setter-style pair over
      range-bound property data
  - a new short direct `+0x48` chain now sharpens the split between the
    returned service and the subordinate worker:
    - `KTxPropertyHelper::DifRowPropFromHistory(...)`
      at
      `0x54a98b .. 0x54aa50`
      queries/caches the `IOMainThreadProc`-family service and then directly
      calls
      `returned_iface->+0x48(&rangeDescLike, 1, payloadLike, 2)`
      with no intervening
      `+0x20 / +0x38`
      on that same returned service
    - by contrast,
      `KTxSection::~KTxSection()`
      at
      `0x44ee09 .. 0x44ef5a`
      goes through the subordinate worker chain
      `service +0x20(...) -> outObj +0x30(...) -> outObj +0x38(...) -> outObj +0x48(...)`
    - the tightest current read is therefore:
      - returned-service `+0x48(...)`:
        direct range-bound apply/get routine on the shared broker
      - worker-side `+0x48(...)`:
        scalar/type-code fetch on the
        `IKReadIterator`-compatible subordinate reader
- because `0x4ebe40` queries that service before touching the manager-owned
  records, and because `BeginImport()` already uses the same descriptor as a
  broker/factory rather than a final sink, the tighter current read is now:
  - queried `0xf15f4` interface:
    host-owned shared main-thread/edit-proc broker
  - manager `+0x50()`:
    borrow/get deferred-record span
  - returned service `+0x48(...)`:
    apply deferred range-bound revision/property payload through that broker
- it iterates deferred `KTxDocxSdtRevManager` entries, resolves author ids
  through:
  - `KTxDocumentImporter::ImportUser(...)`
- the stack-side descriptor objects now align with:
  - `GCPRange`
    via GOT slot `0x5e5760 -> _ZTV8GCPRange`
  - `kso::KPropertyBag`
    via GOT slot `0x5e5758 -> _ZTVN3kso12KPropertyBagE`
- the local payload staging is now partly closed:
  - stack buffer
    `0x18 .. 0x3b`
    is a `0x24`-byte triple-lane
    `int + double`
    record defaulted to
    `(-1, 0.0)` triplets
  - current flags `0x1 / 0x2` fill the first and third lanes through:
    - `KValueConvert::Date(...)`
    - `KTxDocumentImporter::ImportUser(...)`
  - helper then allocates a `0x2c` refcounted wrapper and copies the
    `0x24` bytes into payload body `+0x8`
- then posts that compact refcounted payload through the returned interface:
  - slot `+0x48`
  - exact call shape now closes to:
    `returned_iface->vtable[+0x48](returned_iface, &rangeDesc, 1, payloadBag, 3)`
  - current narrowest safe role:
    - `ApplyRangePropertyBag(...)`
    - `SubmitDeferredRevisionProps(...)`
    - more specifically:
      apply a deferred revision/property payload to a resolved range

Current interpretation:

- the old "settings-owned ImportUser batch" reading was wrong
- this helper is now best understood as an `EndImport()`-time deferred
  `KTxDocxSdtRevManager` flush routed through a shared
  `IOMainThreadProc`-family main-thread/edit service
- the remaining unknown is now:
  - the exact concrete service/interface identity behind descriptor `0xf15f4`
  - the exact method name behind manager slot `+0x50`
  - the exact method name behind the returned interface slot `+0x48`
  - the exact deferred-record type name carried through
    `GCPRange + kso::KPropertyBag`

## Callback Surface

The `libkso.so` symbol table exposes the base callback order:

- destructors
- `AddParagraph`
- `AddTable`
- `AddPermStart`
- `AddPermEnd`
- `AddBookmarkStart`
- `AddBookmarkEnd`
- `AddAlterContent`
- `AddIns`
- `AddDel`
- `AddMoveTo`
- `AddMoveFrom`
- `AddAltChunk`
- `AddCommentRangeStart`
- `AddCommentRangeEnd`
- `AddLastSectionPr`
- `AddBackGround`
- `AddSdtBlock`
- `AddSdtInsRevStart`
- `AddSdtInsRevEnd`
- `AddSdtDelRevStart`
- `AddSdtDelRevEnd`
- `GetNextParagraph`
- `GetLastSectionPr`
- `EnterComment`
- `LeaveComment`
- `AddCommentEx`
- `EnterComments`
- `LeaveComments`
- `EnterFootnote`
- `EnterEndnote`
- `LeaveFootnote`
- `LeaveEndnote`
- `EnterHeaderFooter`
- `LeaveHeaderFooter`
- `EnterDocument`
- `LeaveDocument`
- `AddDocpart`

Interpretation:

- the callback is a real semantic event sink, not only a text collector
- the event vocabulary is broad enough to support:
  - comments
  - notes
  - revisions
  - altChunk
  - section properties
  - structured document tags
- the real landing behavior should now be sought in importer-side `KDx*`
  subclasses rather than in the base callback itself

## Concrete Wrapper Callpaths

The current Linux tranche now includes several importer-side wrapper bodies that
sit above the `libkso.so` read-side definitions.

### Owner-Side `WordMainPart*` Resolver

Address:

- `0x48b0d0` in `libwpsio.so`

Pseudo-source, first pass:

```cpp
WordMainPart* ResolveWordMainPart(UnknownOwner* owner) {
  if (owner->parent2a8) {
    auto parentMain = ResolveWordMainPart(owner->parent2a8);
    if (parentMain) {
      return parentMain->GetGolossaryMainPart();
    }
  }

  auto wordDoc = owner->wordProcessDocument268;
  if (!wordDoc) {
    return nullptr;
  }

  return wordDoc->GetWordProcessPart();
}
```

Important points:

- the same resolver is reused across:
  - body traversal
  - comments traversal
  - footnotes/endnotes traversal
  - header/footer traversal
- it already implies a parent/glossary-aware subdocument model in the importer

### `KDxComments` Read Wrapper

Addresses:

- ctor-ish:
  - `0x4b5fb0`
- read wrapper:
  - `0x4b6290`

Pseudo-source, first pass:

```cpp
void UnknownKDxCommentsRead(UnknownKDxComments* callback) {
  auto owner = callback->owner08;
  auto mainPart = ResolveWordMainPart(owner);
  if (!mainPart) {
    return;
  }

  if (auto commentsEx = mainPart->GetCommentsExtendedPart()) {
    commentsEx->Read(callback);
  }

  if (auto comments = mainPart->GetCommentsPart()) {
    comments->Read(callback);
  }
}
```

Important points:

- comments import is not routed through `WordMainPart::Read(...)`
- the comments-extended part currently appears ahead of the normal comments part

### `KDxFootEndnote` Read Wrappers

Addresses:

- lazy allocation/cache wrapper:
  - `0x48b130`
- footnote path:
  - `0x4cfb90`
- endnote path:
  - `0x4d05c0`

Pseudo-source, first pass:

```cpp
UnknownKDxFootEndnote* GetOrCreateFootEndnoteCallback(UnknownOwner* owner) {
  if (!owner->cachedCallback220) {
    owner->cachedCallback220 = new UnknownKDxFootEndnote(owner);
  }
  return owner->cachedCallback220;
}

void UnknownReadFootnotes(UnknownKDxFootEndnote* callback) {
  auto mainPart = ResolveWordMainPart(callback->owner08);
  if (!mainPart) {
    return;
  }

  if (auto part = mainPart->GetFootNotesPart()) {
    part->Read(callback);
    callback->footnotesImported18 = 1;
  }
}

void UnknownReadEndnotes(UnknownKDxFootEndnote* callback) {
  auto mainPart = ResolveWordMainPart(callback->owner08);
  if (!mainPart) {
    return;
  }

  if (auto part = mainPart->GetEndNotesPart()) {
    part->Read(callback);
    callback->endnotesImported1c = 1;
  }
}
```

Important points:

- note traversal is routed through a cached callback object, not a fresh stack
  callback every time
- the callback tracks footnote and endnote completion with distinct flags

### `_KDxHeaderFooter` Read Wrapper

Addresses:

- stack-wrapper constructor site:
  - `0x4d6b60`
- main body:
  - `0x4d69e0`

Pseudo-source, first pass:

```cpp
void UnknownReadHeaderFooter(UnknownHeaderFooterCallback* callback,
                             WStr const& relId) {
  callback->importer->EnterDocument(/*TxSubdocType*/ 2, -1);

  auto mainPart = ResolveWordMainPart(callback->owner08);
  if (mainPart) {
    if (auto part = mainPart->GetHeaderFooterPart(relId)) {
      part->Read(callback);
      Release(part);
    }
  }

  callback->importer->LeaveDocument();
}
```

Important points:

- header/footer traversal is wrapped as a subdocument enter/leave pair on the
  importer side
- this is concrete evidence that callback construction and importer state
  transitions sit in `libwpsio.so`, not only in the `libkso.so` reader layer

### `_KDxBody` Read Wrapper

Address:

- `0x4da8b0`

Pseudo-source, first pass:

```cpp
void UnknownReadBody(UnknownOwner* owner) {
  UnknownBodyCallback callback(owner);
  auto mainPart = ResolveWordMainPart(owner);
  if (!mainPart) {
    return;
  }

  pushOwnerReadFrame(owner);
  mainPart->virtC0();

  if (owner->observer158) {
    owner->observer158->Notify(...);
  }

  mainPart->Read(&callback);

  if (!callback.completed10) {
    finalizeBodyRead(owner, &callback);
  }

  popOwnerReadFrame(owner);
}
```

Important points:

- the caller immediately above `WordMainPart::Read(...)` is now visible
- it lives in `libwpsio.so` and constructs the concrete `_KDxBody` callback on
  the stack
- the remaining missing layer is now above this wrapper, not above
  `WordMainPart::Read(...)` directly

## Role Correction For `WordMainPart::Read(...)`

The current read-side interpretation has tightened since the first tranche.

Observed in `libkso.so`:

- one branch parses token:
  - `0x380264`
- the other branch parses token:
  - `0x380265`
- the `0x380265` branch first calls:
  - `WordProcessDocument::GetGlossaryPartUrlWithIndex(WStr const&)`

Current interpretation:

- `WordMainPart::Read(WmlContentCallBack*)` currently looks like a reader for:
  - the main document body
  - or a glossary/docpart body
- it does not yet look like the whole "read styles/comments/notes/header-footer
  in order" orchestration site
- the orchestration layer for `GetStylesPart / GetCommentsPart / ...` probably
  lives above this function

## Importer-Side Field Sketch

The following importer field names are still provisional and inferred only from
usage.

`KTxDocumentImporter` provisional field map:

- `[this + 0x34]`
  - packed status/mode result written by `BeginImport()`
- `[this + 0x70]`
  - required landing-side document/context pointer in normal import mode
- `[this + 0x80]`
  - owner/service object used for multiple virtual context fetches
- `[this + 0x88]`
  - alternate-mode owner/context object used in paragraph/section import
- `[this + 0xa8]`
  - lazily cached context/service object
- `[this + 0xc8]`, `[this + 0xd0]`, `[this + 0xd8]`, `[this + 0xf0]`
  - helper state allocated during `BeginImport()`
- `[this + 0x108]`
  - styles landing object
- `[this + 0x128]`
  - cached foot/endnote importer helper
- `[this + 0x138]`
  - lazily allocated helper reused by styles/paragraph paths
- `[this + 0x140]`
  - mode/state object
- `[this + 0x160]`
  - current import context used by paragraph/section paths
- `[this + 0x180]`
  - lazily allocated section helper

These names should remain provisional until a second reconstruction pass.

## `KTxDocumentImporter::BeginImport()`

Address:

- `0x4efe30` in `libwpsio.so`

Pseudo-source, first pass:

```cpp
void KTxDocumentImporter::BeginImport() {
  // Allocate importer-owned mode/helper object and cache it.
  this->modeState = new UnknownBeginState(this->owner88, this);

  // Private setup hook.
  this->_BeginImport();

  // Read a mode flag byte from the modeState object.
  auto mode = readModeTag(this->modeState);

  // Lazily fetch a service/context object from owner80 when absent.
  if (!this->serviceA8) {
    this->serviceA8 = this->owner80->virt710();
  }
  this->status198 = this->serviceA8->virt1a8(1);

  // Build several helper snapshots from importer baseline state.
  this->helperD0 = buildHelperD0(this->baseState08);
  this->helperC8 = buildHelperC8(this->baseState08);
  this->helperF0 = buildHelperF0(this->baseState08);

  // Allocate a large importer-owned helper block.
  this->helperD8 = new UnknownLargeHelper(this);

  if (this->landing70 == nullptr) {
    goto finalize_without_landing;
  }

  // In one mode branch, inspect an external source, derive a count/type pair,
  // and initialize helper state repeatedly.
  if (!testModeBit(this->modeState, 0x4)) {
    auto source = this->owner80->virtA8(/* type string */, &tmp18);
    auto typed = source->virt20(buildVariantFrom(this->context160), &tmp10);
    auto payload = typed->virt38(&tmp8, 1, 0);

    if (payload != nullptr) {
      auto derivedCount = deriveCountFromPayload(payload, this->owner10);
      for (int i = 0; i < derivedCount; ++i) {
        this->helperD8->appendDefaultEntry();
      }

      packed = combineWordFields(payload);
    }

    release(tmp8);
    release(tmp10);
    release(tmp18);
    this->field34 = packed;
  } else {
    this->field34 = 0;
  }

finalize_without_landing:
  finalizeModeState(this->modeState, this->context160);
}
```

Important points:

- `BeginImport()` is real setup logic, not a bridge stub
- it allocates importer-owned state and writes multiple helper fields
- it has at least two import-mode branches
- it derives a packed status/result written into `[this + 0x34]`

## `KTxDocumentImporter::ImportStyles(KTxStyles*)`

Address:

- `0x4f2550` in `libwpsio.so`

Pseudo-source, first pass:

```cpp
void KTxDocumentImporter::ImportStyles(KTxStyles* inputStyles) {
  auto stylesLanding = this->stylesLanding108;

  if (!stylesLanding) {
    stylesLanding = new UnknownStylesLanding();

    if (!this->helper138) {
      this->helper138 = new byte[1];
    }

    initStylesLanding(stylesLanding, this, this->helper138);
    this->stylesLanding108 = stylesLanding;
  }

  applyImportedStyles(stylesLanding, inputStyles);
}
```

Important points:

- styles import is lazy-initialized on first use
- there is a concrete importer-owned styles landing object
- imported styles are then applied through a downstream helper call

## Styles Wrapper Family (`0x495235 -> 0x4938b0 -> 0x4952d0`)

Addresses:

- owner-side cached entry:
  - `0x495235`
- wrapper body:
  - `0x4938b0`
- per-style field import helper:
  - `0x4952d0`

Pseudo-source, first pass:

```cpp
void Owner::RunStylesWrapper() {
  auto wrapper = this->stylesWrapper1f0;

  if (!wrapper) {
    wrapper = new StylesWrapper();
    wrapper->owner = this;
    wrapper->stylesPart = resolveWordMainPart(this)->GetStylesPart();
    wrapper->styles = nullptr;
    this->stylesWrapper1f0 = wrapper;
  }

  wrapper->Run();
}

void StylesWrapper::Run() {
  if (!this->stylesPart) {
    return;
  }

  ownerPushObservedSidePart(this->owner, this->stylesPart);

  if (!this->styles) {
    this->styles = new WmlStyles();
    this->stylesPart->Read(this->styles);
  }

  importDefaultRunPr(this->styles->GetDefRunPr());
  importDefaultParagraphPr(this->styles->GetDefParagraphPr());
  importLatentStyles(this->styles->GetLatenStyles());

  auto count = this->styles->Count();
  for (u32 i = 0; i < count; ++i) {
    auto src = this->styles->GetByIndex(i);
    UnknownDstStyle* dst = nullptr;

    switch (src->kind34) {
      case 0:
        dst = this->scratchStyles.AddParaStyle();
        break;
      case 1:
        dst = this->scratchStyles.AddRunStyle();
        break;
      case 2:
        dst = this->scratchStyles.AddTableStyle();
        break;
      default:
        continue;
    }

    copyStyleFields_4952d0(src, dst);
  }

  finalizeScratchStyles(this->owner, this->scratchStyles);
}
```

Important points:

- the styles path is now a concrete read-side wrapper family, not just a
  landing object plus a symbol name
- `WmlStylesPart::Read(...)`, `WmlStyles::Count()`, and
  `WmlStyles::GetByIndex(...)` are now all directly visible in the same wrapper
- style kind dispatch is currently recoverable as:
  - `0 -> para style`
  - `1 -> run style`
  - `2 -> table style`
- hidden-driver callsites are now directly visible:
  - `0x48b3e3 -> 0x495210`
  - `0x48b558 -> 0x495210`
  - `0x48b829 -> 0x495210`
- the remaining gap is now phase meaning, not caller existence

## `KTxDocumentImporter::ImportParagraph(KTxParagraph*)`

Address:

- `0x4f2640` in `libwpsio.so`

Pseudo-source, first pass:

```cpp
void KTxDocumentImporter::ImportParagraph(KTxParagraph* paragraph) {
  auto mode = readModeTag(this->modeState);

  if (mode == MODE_ALT_02000000) {
    auto altContext = this->owner88->virt48();
    auto sink = altContext->field18;

    if (sink != nullptr && paragraphHasRuns(paragraph)) {
      auto firstNodeType = paragraph->firstRunNode()->type;

      if (firstNodeType == 8) {
        importParagraphAltType8(this, paragraph, sink);
      } else if (firstNodeType == 9) {
        importParagraphAltType9(this, paragraph, sink);
      }
    } else {
      importParagraphAltDefault(this, paragraph);
    }
    return;
  }

  if (!this->landing70) {
    throw ImportStateException(0x80000008);
  }

  auto paragraphContext = this->_GetParagraphContext();

  if (!this->helper138) {
    this->helper138 = new byte[1];
  }

  importParagraphNormal(
    this,
    paragraphContext,
    this->context160,
    this->helper138,
    paragraph,
    /* mode */ 0
  );
}
```

Important points:

- paragraph import has a real mode split, not one uniform path
- one branch seems to import against an alternate owner/context object
- the normal path requires a landing-side context and a paragraph context helper

## `KTxDocumentImporter::ImportSection(KTxSection*)`

Address:

- `0x4f2770` in `libwpsio.so`

Pseudo-source, first pass:

```cpp
void KTxDocumentImporter::ImportSection(KTxSection* section) {
  auto mode = readModeTag(this->modeState);

  if (mode == MODE_ALT_02000000) {
    auto altContext = this->owner88->virt48();
    altContext->field10 = take(section->field10);
    return;
  }

  if (!this->sectionHelper180) {
    this->sectionHelper180 = new UnknownSectionHelper(this);
    this->sectionHelper180->field18 = -1;
  }

  if (!this->landing70) {
    throw ImportStateException(0x80000008);
  }

  importSectionNormal(this->sectionHelper180, this->context160, section);
}
```

Important points:

- section import mirrors paragraph import: alternate path vs normal landing path
- the alternate mode steals a section-owned pointer into an alternate context
- the normal path goes through a lazily initialized section helper

## `_GetFootEndnoteImporter()`

Address:

- `0x4f3d90` in `libwpsio.so`

Pseudo-source, first pass:

```cpp
UnknownFootEndnoteImporter* KTxDocumentImporter::_GetFootEndnoteImporter() {
  if (this->footEndnoteImporter128) {
    return this->footEndnoteImporter128;
  }

  auto importer = new UnknownFootEndnoteImporter();
  importer->owner = this;
  importer->owner80 = this->owner80;

  auto mode = this->owner08;
  auto shared = this->helperE8;

  if (mode == 0x3010002b) {
    importer->vtable = FootnoteImporterVariantA;
    if (!shared) {
      shared = new UnknownSharedNoteState(this, this->owner80);
      this->helperE8 = shared;
    }
  } else {
    importer->vtable = FootnoteImporterVariantB;
    if (!shared) {
      shared = new UnknownSharedNoteState(this, this->owner80);
      this->helperE8 = shared;
    }
  }

  importer->shared = shared;
  importer->field28 = 0;
  importer->field40 = 0;
  this->footEndnoteImporter128 = importer;
  return importer;
}
```

Important points:

- foot/endnote import is delegated to a cached helper object
- helper selection is mode-dependent
- both variants reuse a shared importer-owned note state object at `[this + 0xe8]`

## Custom-Ribbon Helper (`0x4ea3b0`)

Address:

- `0x4ea3b0` in `libwpsio.so`

Pseudo-source, first pass:

```cpp
void HiddenDriver::ImportCustomRibbonFamily() {
  if (blockedByImportFlags(this->state140)) {
    return;
  }

  auto source = resolveRibbonSource58(this->resolvedDoc268);
  int ribbonKind = 0;

  if (!source) {
    source = resolveRibbonSource60(this->resolvedDoc268);
    ribbonKind = 1;
  }

  if (!source) {
    return;
  }

  auto xmlStream = source->GetPrimaryStream();
  if (ribbonKind != 0) {
    this->host80->virt170(xmlStream);
  } else {
    this->host80->virt160(xmlStream);
  }

  auto ribbonTree = source->GetRibbonTree(/* constant WStr */);
  for (auto node : ribbonTree) {
    if (cancelRequested(this->observer158)) {
      break;
    }

    auto imgPart = ribbonTree->GetImgPart(node->name);
    auto imgStream = imgPart ? imgPart->OpenPrimaryStream() : nullptr;
    this->host80->virt190(node->name.c_str(), imgStream);
    release(imgStream);
    release(imgPart);
  }
}
```

Important points:

- this helper is now the strongest current candidate for the hidden-driver
  inline path that corresponds to:
  - `KTxDocumentImporter::ImportCustomRibbonPart(IStream*, int)`
  - `KTxDocumentImporter::ImportCustomRibbonImage(WStr const&, IStream*)`
- it is distinct from the parsed `WmlCustomizations -> KTxCommandBar` wrapper
- it is also distinct from the JDE path

## Hidden Driver Phase Order (`0x48b2d0`)

Addresses:

- hidden driver candidate:
  - `0x48b2d0`
- theme wrapper:
  - `0x4e6340`
- metadata / app-core-custom-props wrapper:
  - `0x4e7760`

Pseudo-source, current pass:

```cpp
void HiddenDriver::RunImport(DocumentLike* doc, ModeBits mode) {
  this->resolvedDoc268 = resolveDocumentContext(doc);
  this->BeginImport();

  if (mode == MODE_ALT_02000000) {
    ImportFontTable();
    ImportStylesObserved();
    ImportBody();
    this->EndImport();
    return;
  }

  ImportSettings();
  ImportTheme();
  ImportAppCoreAndCustomProps();
  ImportFontTable();
  ImportStylesObserved();
  ImportVbaProjectIfPresent();
  ImportJdeProjectIfPresent();
  ImportPeople();
  ImportCustomXmlProps();
  ImportBody();
  ImportParsedCustomizations();
  ImportCustomRibbonFamily();
  ImportOpaqueStreamSideChannel();

  if (auto glossary = resolveGlossaryMainPart(doc)) {
    auto glossaryImporter = BuildGlossaryImporter(glossary);
    glossaryImporter.BeginImport();
    glossaryImporter.ImportSettings();
    glossaryImporter.ImportFontTable();
    glossaryImporter.ImportStylesObserved();
    glossaryImporter.ImportBody();
    glossaryImporter.EndImport();
  }

  this->EndImport();
}
```

Important points:

- the three recovered styles callsites now have phase meaning:
  - `0x48b3e3`
    - reduced alt-mode branch
  - `0x48b558`
    - full main-document branch
  - `0x48b829`
    - nested glossary/docpart branch
- `IKTxImportDocument` is now materially stronger than the old opaque-provider
  read:
  - constructor-side virtuals currently line up as:
    - `+0x28`
      core-document provider (`GetCoreDocument()`)
    - `+0x30`
      unresolved importer-side helper/context projection
    - `+0x38`
      unresolved importer-side helper/context projection
  - `GetGlossaryImportDocument(...)` now has a two-branch provider shape:
    - preferred branch:
      `coreDoc.Query(opaqueGlossarySideIface) -> iface +0x7a0(importProvider, outGlossaryImportDoc)`
    - fallback branch:
      `coreDoc.Query(GCPRange-ish token) -> rangeLike->+0x68 -> descriptor -> provider +0x40(sum) -> reuse original provider`
  - both opaque inputs are now materially stronger than before:
    - preferred token near `0x112d7c`
      - GUID-like blob
        `b6994455-9365-41ca-9c56-7c9ad1e5b765`
      - reused across:
        `libwordml12w.so / libwpshtmlrw.so / libwpsio.so / libwpsmain.so / libwpsuofrw.so`
    - fallback token near `0x0f2260`
      - GUID-like blob
        `3a32cfb7-c725-4870-82dc-898cf3e57c44`
      - reused across:
        `libdocwriter.so / libwordml12w.so / libwpshtmlrw.so / libwpsio.so / libwpsmain.so / libwpsuofrw.so / libwpsxmlrw.so`
  - that cross-library reuse now makes the branch look like shared IID-style
    interface lookup, not like a local constant
  - later cross-library inspection also widened the preferred token's role:
    - `libwordml12w.so`
      - same `Query -> +0x798 -> +0x7a0/+0x7a8` family
    - `libwpsuofrw.so`
      - same family again on a UOF-side path
    - `libwpshtmlrw.so`
      - queried off another host object
      - then used through `+0x7d0` to materialize UTF-16 text into `WStr`
    - `libwpsmain.so`
      - `KTriggerRoutinesInfoSender::sendRoutinesInfo(...)`
        uses `Query(token) -> +0x7f0()`
        and then calls `returned +0x60` to gate an existing `KCommand`
      - `_TxCreateApproximateFontCalculator(...)`
        uses `Query(token) -> +0x798(outHelper) -> helper +0x7a0()`
        with the return value consumed as a loop bound over helper-owned
        entries
        and each entry matched by case-insensitive name lookup
        (`entry +0x12` inline or `entry +0x20` pointer-backed string)
  - so the preferred token no longer looks glossary-only; it now looks like a
    broader shared document-extension / projection IID
  - the current recovered method family on that queried object is:
    - `+0x798(outHelper)`
      returns a secondary named collection/projection helper object
    - `+0x7a0(importProvider, outGlossaryImportDoc)`
      in `libwpsio.so`
      looks like glossary/docpart import-provider materialization
    - `helper +0x7a0()`
      in `libwordml12w.so` / `libwpsuofrw.so` / `libwpsmain.so`
      looks int-like rather than pure bool
      in `libwpsmain.so` it is used as a count while scanning helper-owned
      named entries
      so the strongest current read is:
      entry count or supported-provider count
    - `+0x7a8(hostArg, outProjection)`
      in `libwordml12w.so` / `libwpsuofrw.so`
      looks like host-bound projection materialization
      in `libwordml12w.so` the projection is then wrapped through
      `0xa0160 -> 0x9a6a0`, which touches `WmlCustomData`,
      a `KWriterContextBase`-adjacent query path, and nearby type names
      `KDocxWriterContext / KBreakIOHelper`
      inside `0x9a6a0`, a projection-owned object is queried again through a
      second shared GUID-like token:
      `49fecaff-9d8f-44dd-afa2-16cbcc1235a6`
      which is also seen in:
      `libwpshtmlrw.so / libwpsio.so / libwpsmain.so / libwpsuofrw.so / libwpsxmlrw.so`
      with a now broader observed second-stage family whose current best names
      now converge to:
      - `49fecaff-9d8f-44dd-afa2-16cbcc1235a6`
        `=> IProjectionFacetBroker`
        confidence: medium-high
      - `+0x70(outObj) => IProjectionFacetFamily`
        confidence: medium-high
      - `+0x28(outObj) => IProjectionLookupFacet`
        confidence: medium-high
      - `+0x30(outObj) => IProjectionFormatFacet`
        confidence: medium
      - direct `+0xb8()` result:
        still unnamed,
        best read: tree-backed aggregate object
      supporting family:
      - entry query/materialization step:
        `+0x20(...)`
      - direct stage-2 base consumers:
        - `+0x48(indexLike, outObj)`
          in a second `libwordml12w.so` drawing/font-origin path
        - `+0x70(outObj)`
        - `+0xb8()`
          in a `libwpsmain.so` official-document dialog path with root at
          returned-object `+0x60`,
          recursive node spans at `node +0x38 .. +0x40`,
          and compared/mutated metrics at `+0x70 / +0x74`
      - on the object returned by `+0x70`, downstream consumers now use:
        - `+0x28(outObj)`
          in `libwordml12w.so` / `libwpsuofrw.so`;
          `libwpsuofrw.so` lazy getter `0x138a10` replays
          `host +0x18 -> stage-2 query -> +0x70 -> +0x28`,
          caches the result into `host +0xb8`,
          and later caller `0x173503` drives the cached object through
          virtual `+0x20(inputInt)`;
          the strongest current method-family read is now:
          - `+0x20(intLike) -> utf16-token-like pointer`
            in `libwpsuofrw.so` the returned pointer is fed into `0x1601f0`,
            which classifies tokens through `_Xu2_stricmp`;
            in `libwordml12w.so`,
            `0x1a88b7 -> host +0x38 -> +0x20(recordLike +0x40())`
            and the returned pointer is then consumed by
            `_Xu2_strlen / u_strcpy_s / u_strlwr_s / _Xu2_strncmp`
            and `0x0a3bbe -> host +0x38 -> +0x20(recordLike +0x40())`
            classifies the returned pointer through `_Xu2_stricmp`
            against `EMBED / SHAPE / LINK`
          - `+0x18(nameLike, lenLike) -> intLike`
            in `libwordml12w.so`,
            `0x1b6512 -> host +0x38 -> +0x18("HYPERLINK", 9)`
            and the returned int is compared against the stage-2 base
            `+0x48(indexLike, outObj)` result's `+0x40()`
            while `libwpsmain.so` now also gives direct forward anchors for
            `HYPERLINK` and `LINK` via
            `0x266f1a6 -> +0x18("HYPERLINK", 9)`,
            `0x2732668 -> +0x18("LINK", 4)`,
            and
            `0x273d6c3 -> host +0x38 -> +0x18("LINK", 4)`
          - recovered literal examples now include:
            `HYPERLINK / EMBED / SHAPE / LINK / formtext / formcheckbox /
            formdropdown / addin`
          - `libwpsuofrw.so` local classifier `0x160219 .. 0x16029f`
            now hard-wires:
            `formtext => 0x46`,
            `formcheckbox => 0x47`,
            `addin => 0x51`,
            `formdropdown => 0x53`
          - `libwpsio.so` local dictionary initializer
            `0x595eff .. 0x5963ae` now gives:
            `EMBED => 0x3a`,
            `HYPERLINK => 0x58`,
            `SHAPE => 0x5f`
          - systematic caller/xref pass across
            `libwpsio.so / libwpsmain.so / libwordml12w.so /
            libwpshtmlrw.so / libwpsxmlrw.so` now suggests that
            `EMBED / SHAPE` stay on reverse `_Xu2_stricmp` consumers
            plus dictionary / UI-bridge surfaces,
            `libwpshtmlrw.so` has not yet yielded direct
            `+0x18(...)` xrefs for its recovered standalone
            `HYPERLINK / SHAPE` literals,
            and direct `+0x18(...)` is still only anchored for
            `HYPERLINK / LINK`
          - current forward `+0x18(...)` coverage is concretely anchored for
            `HYPERLINK / LINK`;
            no direct `+0x18("EMBED", ...)` or
            `+0x18("SHAPE", ...)` anchor has been recovered so far,
            and the standalone `LINK` numeric id remains unresolved
            because dictionary-style hits outside main still surface
            `HYPERLINK`
          - so the strongest current semantic read is:
            a field/instruction token dictionary,
            not a broad projection token registry
        - `+0x30(outObj)`
          in `libwpsmain.so`;
          `KxEmbedPrivateFontsDlg` now shows
          `0x231939e -> +0x70 -> +0x30`,
          then `0x2319b96` consumes the returned object through virtual
          `+0x18(..., outBstr)` before wrapping the UTF-16/BSTR output with
          `QString::fromUtf16`
      - current raw second-stage GUID hits now include:
        - `libwpsmain.so`
          49 hits
        - `libwordml12w.so`
          2 hits
      so the strongest current read is:
      a writer-side projection/provider
      in `libwpsuofrw.so` the projection is then bridged into a comments-side
      UOF path ending at `UofTextDocument::AddCommentsPart(bool)`
      and `libwpsuofrw.so` now also exposes a lazy getter at `0x138a10`
      that replays:
      `host +0x18 -> stage-2 query -> +0x70 -> +0x28`
      before caching the result into `host +0xb8`
    - `+0x7d0(outUtf16)`
      in `libwpshtmlrw.so`
      concretely feeds UTF-16 text into `WStr`
    - `+0x7f0()`
      in `libwpsmain.so`
      materializes a document-side routine/feature-state provider surface
  - `libwpsmain.so` now also contributes a concrete glossary-side object family:
    - `KWpsGlossaryDocument`
    - `IKGlossaryDocument`
    - `KCoreObject<IKGlossaryDocument>`
  - but that still sits on the glossary side, not on the
    `IKWpsCoreDocument` owner side
- `0x4e7760` is no longer just an unnamed neighbor:
  - it now looks like the metadata/app-core/custom-props pack-and-import phase
    between `settings/theme` and `font/styles`
  - it ends with a direct:
    - `ImportMeta(builtinAttrs, customAttrs)`
- `0x4dbe50`, the large settings landing helper behind the recovered settings
  wrapper, is now materially stronger than before:
  - it iterates `Settings::MakeDocVariables()`
  - walks:
    - `DocVariables::Count()`
    - `DocVariables::GetDocVarByIndex(...)`
  - converts both docvar sides to `BSTR`
  - and lands them through the same helper sink used by the thin
    `ImportDocVar(...)` wrapper:
    - `0x5341f0`
  - it also has a separate concrete document-protection branch:
    - `Settings::GetDocProtInfo()`
    - `ImportProtectedInfo(...)`
- the previously reported `settings-owned ImportUser(...)` callsites were a
  disassembly ownership mistake:
  - `0x4ec001`
  - `0x4ec040`
  actually sit inside `0x4ebe40`, not inside `0x4dbe50`
- importer field `[this + 0xe0]` now lines up with the `SdtRev` manager family:
  - `_GetSdtRevManager()`
  - `AddSdtRevStart(...)`
  - `AddSdtRevEnd(...)`
  - `SetSdtRevValid(...)`
  - `NewSdtRevStart()`
  - `NewSdtRevEnd()`
  - `DelSdtRevStart(...)`
  - `DelSdtRevEnd(...)`
- so `EndImport() -> 0x4ebe40` is now better read as a deferred
  `SdtRev`-style flush:
  - it consumes `[this + 0xe0]`
  - queries an `IOMainThreadProc`-family main-thread/edit service
  - iterates manager entries
  - uses `ImportUser(...)` to materialize author ids
  - packages each result into a compact `GCPRange + KPropertyBag` payload
    before posting it
  - the final returned-iface `+0x48` sink now looks more like
    `ApplyRangePropertyBag(...)` / `SubmitDeferredRevisionProps(...)` than a
    generic scheduler method
- `0x4ea700` is still the largest unnamed side-channel on the full branch
- but its shape is now tighter:
  - single current callsite:
    - `0x48b6a5 -> 0x4ea700`
  - source acquisition through resolved-doc virtual slot:
    - `+0xf0`
  - stream materialization through source virtual slots:
    - `+0x60`
    - `+0x38`
  - final host sink call:
    - `host80->virt430(stream)`
  - current strongest family candidate is now:
    - inc-backup stream handoff
    - likely feeding the `KWpsIncBackupDirtyRecorder / KIncBackup*` family
    - not ribbon XML/image itself
    - not JDE
    - not VBA
- numbering now also has a concrete importer-side entry wrapper:
  - `0x4c15d0`
  - `0x48b0d0 -> GetNumberingPart() -> GetNumbering()`
  - abstract loop:
    - `AbsNumCount()`
    - `GetAbstructNum(i)`
  - instance loop:
    - `NumCount()`
    - `GetNum(i)`
- the hidden driver is now best read as a real staged importer, not just a bag
  of adjacent wrappers

## Immediate Implications

This tranche is enough to justify a second pseudo-source pass.

The next useful work is:

1. keep refining the now-visible orchestration candidate in the `0x48b2d0`
   region that already calls:
   - settings
   - theme
   - metadata / app-core/custom-props
   - font table
   - styles
   - people
   - custom XML
   - customizations
   - `_KDxBody`
2. recover the section/paragraph helper callees reached from:
   - `ImportParagraph`
   - `ImportSection`
3. connect the read wrappers and importer-side helpers to the concrete callback
   consumers now visible in `libwpsio.so`:
   - `KDxCommonContent`
   - `KDxComments`
   - `KDxFootEndnote`
   - `_KDxBody`
4. finish naming the remaining hidden-driver side channels:
   - the exact concrete `IOMainThreadProc`-family class/interface and payload
     names behind the recovered `EndImport() -> 0x4ebe40` `SdtRev` flush
   - exact host sink behind the now narrowed `0x4ea700` inc-backup handoff
5. close the numbering vertical slice beyond the now-concrete wrapper at
   `0x4c15d0`
