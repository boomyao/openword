# Native Parser Module Ownership

This note refines the native parser-first map from a capability chain into a
better ownership model across `wpscore`, `wpsio`, `wpsxmlrw`, and
`ziparchive`.

## Summary

The earlier framework-level map was directionally right, but too linear.
Current evidence suggests:

- `wpscore.framework` is the higher-level import-orchestration and
  document-landing layer
- `wpsio.framework` owns the OOXML main-part / subpart read surface and WML
  callback traversal
- `wpsxmlrw.framework` owns low-level XML handler families
- `ziparchive.framework` remains the package access layer

So the current best ownership model is not simply:

- `wpsio -> wpsxmlrw -> wpscore`

Instead, it is closer to:

- `wpscore` orchestrates import and document landing
- `wpsio` exposes OOXML/WML part readers and importer-facing traversal
- `wpsxmlrw` supplies XML handler primitives
- `ziparchive` supplies package unzip access

## Evidence 1: `wpscore` depends on `wpsio`

`otool -L /Applications/wpsoffice.app/Contents/Frameworks/office6/wpscore.framework/Versions/A/wpscore`
shows a direct dynamic dependency on:

- `@rpath/wpsio.framework/Versions/A/wpsio`

By contrast:

- `otool -L wpsio` does not expose `wpscore`
- `otool -L wpsxmlrw` does not expose `wpsio` or `wpscore`

This does not prove every call edge, but it does strongly suggest that
`wpscore` sits above `wpsio` in the native stack, not below it.

## Evidence 2: `wpsio` owns the WML read surface

`nm -a -C wpsio` shows unresolved references to the OOXML main part and WML
part readers:

- `WordMainPart::GetStylesPart()`
- `WordMainPart::GetCommentsPart()`
- `WordMainPart::Read(WmlContentCallBack*, IProgressCallback*, IXmlSaxParserStackHelper*)`
- `WmlHdrFtrPart::Read(WmlContentCallBack*)`
- `WmlStylesPart::Read(WmlStyles*)`
- `WmlCommentsPart::Read(WmlContentCallBack*)`
- `WmlFootnotesPart::Read(WmlContentCallBack*)`

The same binary also references callback traversal entrypoints:

- `WmlContentCallBack::EnterDocument()`
- `WmlContentCallBack::EnterComments()`
- `WmlContentCallBack::EnterComment(...)`
- `WmlContentCallBack::EnterFootnote(...)`
- `WmlContentCallBack::EnterHeaderFooter()`

Together with the importer-family names already captured in
`native-wpsio-import-surface.md`, this makes `wpsio` the clearest current
location for:

- OOXML part graph traversal
- WML part reading
- parser-facing document/content callbacks

## Evidence 3: `wpscore` owns most `KDx*` / `KDy*` import helpers

`strings -a wpscore` exposes a dense importer/landing surface:

- `KTxImportDocumet`
- `KTxFilterImport`
- `KTxPartTimeImporter`
- `KTxRangeImport`
- `KWpsDocumentFactory`
- `KWpsTextStreamLayerImpl`

It also surfaces overlap with the importer-helper names previously observed in
`wpsio`:

- `KTxDocumentImporter_ImportMeta`
- `KTxDocumentImporter_ImportStyles`
- `KTxDocumentImporter_ImportVBAObject`
- `KTxDocumentImporter_ImportWriteProtectedInfo`
- `KTxDocumentImporter_ImportUser`
- `KTxDocumentImporter_ImportJdeData`
- `KTxFontsImporter_ImportFont`
- `KTxMathMgr_Import`
- `KTxAltChunkImporter_Import`
- `KTxCustomXmlPartImporter_Import`

That overlap does not prove which binary defines those helpers, but it does
strengthen the idea that `wpscore` is not just receiving final document
objects. It appears to sit close to the importer-helper layer and may
orchestrate part import work over `wpsio`.

It also exposes a much richer `KDx*` / `KDy*` family than the earlier
framework-level map:

### `KDx*` cluster in `wpscore`

- `_KDxTable_Import`
- `KDxComments_Import`
- `KDxWpsCustomData_Read`
- `_KDxCustomizations_Import`
- `_KDxCustomRibbon_Import`
- `_KDxCustomXmlParts_Import`
- `_KDxFontTable_Import`
- `_KDxHeaderFooter_DxImportHeaderFooter`
- `DxImportIncBackupData`
- `DxImportSdtBlock`
- `DxImportMeta`
- `_KDxSettings_Import`
- `_KDxTheme_Import`
- `_KDxTheme_GvmlImportTheme`
- `_KDxVbaObject_Import`
- `KDxFootEndnote_ImportFootnoteBody`
- `KDxFootEndnote_ImportEndnoteBody`
- `KDxPeople_Import`
- `KDxStyles_Import`

### `KDy*` cluster in `wpscore`

- `DyImportCommandbar`
- `DyImportCustomXmlSchema`
- `DyImportDocProt`
- `DyImportMacros`
- `DyImportMeta`
- `DyImportSetting`
- `DyImportConnectRules`
- `DyImportBackgroundShape`
- `DyImportDefaultShapeProp`
- `DyImportDrawingIds`
- `DyImportStyles`
- `KDyComments_ImportComments`
- `KDyFootEndnote_ImportFootEndnoteBody`
- `KDyFontTable_ImportResvertFont`
- `KDyHeaderFooter_Import`
- `KDyNumbering_AddNumbering`
- `KDyTableMgr_ImportTopTable`
- `_KDySentenceTransformer__TransformFieldChar`
- `KDyFieldMgr_TransformSpCh`

This clustering makes `wpscore` look less like a passive landing bucket and
more like the upper import layer where parsed OOXML/WML structures are turned
into WPS document/text objects.

## Evidence 4: `wpsxmlrw` still looks like XML-handler infrastructure

`strings -a wpsxmlrw` still exposes a concentrated `KXml*` handler family:

- `KXmlDocumentHandler`
- `KXmlDocPropsHandler`
- `KXmlCustomDocPropsHandler`
- `KXmlBodyHandler`
- `KXmlHdrFtrHandler`
- `KXmlStylesHandler`
- `KXmlStyleHandler`
- `KXmlFootEndNoteHandler`
- `KXmlRevisionsHandler`
- `KXmlListsHandler`
- `KXmlFieldHandler`
- `KXmlSimpleFieldHandler`
- `KXmlFontsHandler`
- `KXmlMath*`
- `KXmlPrev*`

What it does not currently show, at least from the symbol/string evidence we
have, is the same `WordMainPart` / `WmlContentCallBack` / `KDx*` / `KDy*`
surface that appears around `wpsio` and `wpscore`.

So the safest current interpretation is:

- `wpsxmlrw` is the XML reader/handler substrate
- it is not yet proven to be the owner of the higher-level Word main-part
  traversal API

## Working Model For `Dx` vs `Dy`

This is still an inference, but the names now suggest a more useful split:

- `KDx*` looks closer to direct part-level import of OOXML/WML structures:
  - settings
  - theme
  - styles
  - font table
  - comments
  - foot/endnotes
  - people
  - custom XML parts
  - VBA object
  - table / SDT / backup data
- `KDy*` looks closer to document-level transformation/materialization:
  - field/special-char transformation
  - numbering addition
  - top-table import
  - comment/header-footer/footnote body infusion
  - drawing/picture/background/default-shape handling
  - macros / document protection / commandbar / connect rules

So the current best hypothesis is:

- `Dx` = closer to direct XML/part import
- `Dy` = closer to document-side transformation / integration

That is still not proven, but it fits the current surface much better than
treating `Dx` and `Dy` as arbitrary duplicate prefixes.

## Updated Practical Reverse Path

For the next parser-first pass, the highest-value order is now:

1. `wpsio`
   - `KTxDocumentImporter`
   - `WordMainPart::Read(...)`
   - `Wml*Part::Read(...)`
   - `WmlContentCallBack::*`
2. `wpscore`
   - `KDx*` import helpers
   - `KDy*` transformation helpers
   - `KTxImportDocumet` / `KTxFilterImport` / `KTxPartTimeImporter`
   - `KWpsDocumentFactory` / `KWpsTextStreamLayerImpl`
3. `wpsxmlrw`
   - `KXml*` handler families
4. `ziparchive`
   - unzip/package access

This ordering keeps the next reverse step aligned with both the dynamic
dependency evidence and the richer symbol clusters now visible in `wpscore`.
