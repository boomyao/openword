# Native `wpsio` Import Surface

This note narrows the native parser-first work from a framework-level map down
to the concrete import surface inside
`/Applications/wpsoffice.app/Contents/Frameworks/office6/wpsio.framework/Versions/A/wpsio`.

## Summary

`wpsio.framework` is not just a generic document I/O layer. The binary exposes:

- a central OOXML document importer family
- per-part getters and `Read(...)` entrypoints for WordprocessingML parts
- content callbacks for document/comment/footnote/header-footer traversal
- import helpers for styles, theme, comments, foot/endnotes, custom XML, math,
  fonts, alt-chunk, VBA, and metadata-like side parts

That makes `wpsio` the current best native entry point for reconstructing WPS'
Word import pipeline.

## Core importer families

`strings -a wpsio` exposes the main importer-side symbols:

- `KOoxmlDocumentBase`
- `KOoxmlThemeAgent`
- `KTxDocumentImporter`
- `KTxDocxFootEndnoteImporter`
- `KTxDocxBookmarkManager`
- `KTxDocxCommentManager`
- `KTxFootEndnoteImporter`
- `KTxFontsImporter`
- `KTxDocFontsImporter`

These names are already enough to separate `wpsio` from the write-side modules
such as `wordml12w.framework` and `docwriter.framework`.

## Concrete import entrypoints

The same binary exposes importer helpers that line up with real OOXML subparts:

- `KTxDocumentImporter_ImportMeta`
- `KTxDocumentImporter_ImportStyles`
- `KTxDocumentImporter_ImportVBAObject`
- `KTxDocumentImporter_ImportWriteProtectedInfo`
- `KTxDocumentImporter_ImportUser`
- `KTxDocumentImporter_ImportJdeData`
- `KTxFontsImporter_ImportFont`
- `KTxMathMgr_Import`
- `KTxCustomXmlPartImporter_Import`
- `KTxAltChunkImporter_Import`
- `KDxComments_Import`
- `_KDxHeaderFooter_DxImportHeaderFooter`
- `KDxFootEndnote_ImportFootnoteBody`
- `KDxFootEndnote_ImportEndnoteBody`
- `_KDxCustomXmlParts_Import`
- `_KDxTheme_Import`
- `KDxStyles_Import`
- `_KDxFontTable_Import`
- `KDyComments_ImportComments`
- `KDyHeaderFooter_Import`
- `KDyFootEndnote_ImportFootEndnoteBody`
- `DyImportStyles`
- `DyImportMeta`
- `DxImportMeta`
- `DyImportCustomXmlSchema`

The unresolved `Dx*` / `Dy*` split is still open, but both families clearly sit
on the import side rather than export.

## Word main-part / subpart surface

`nm -u -C wpsio` shows that `wpsio` references a Word main-part model with
subpart getters:

- `WordMainPart::GetThemePart()`
- `WordMainPart::GetPeoplePart()`
- `WordMainPart::GetStylesPart()`
- `WordMainPart::GetCommentsPart()`
- `WordMainPart::GetEndNotesPart()`
- `WordMainPart::GetSettingsPart()`
- `WordMainPart::GetFontTablePart()`
- `WordMainPart::GetFootNotesPart()`
- `WordMainPart::GetNumberingPart()`
- `WordMainPart::GetJdeProjectPart()`
- `WordMainPart::GetVbaProjectPart()`
- `WordMainPart::GetHeaderFooterPart(WStr const&)`
- `WordMainPart::GetGolossaryMainPart()`
- `WordMainPart::GetCustomizationsPart()`
- `WordMainPart::GetCommentsExtendedPart()`
- `WordMainPart::Read(WmlContentCallBack*, IProgressCallback*, IXmlSaxParserStackHelper*)`

This is the strongest evidence so far that the native client is traversing a
real `document.xml`-style part graph rather than only consuming already-built
document objects.

## Part readers visible from `wpsio`

The same undefined-symbol surface shows concrete part readers:

- `WmlHdrFtrPart::Read(WmlContentCallBack*)`
- `WmlStylesPart::Read(WmlStyles*)`
- `WmlCommentsPart::Read(WmlContentCallBack*)`
- `WmlEndnotesPart::Read(WmlContentCallBack*)`
- `WmlFootnotesPart::Read(WmlContentCallBack*)`
- `WmlFontTablePart::Read(FontTable*)`
- `WmlCommentsExtendedPart::Read(WmlContentCallBack*)`
- `ThemePart::Read(XmlAttrHandler*, IProgressCallback*)`
- `ThemePart::ReadClipboardTheme(XmlAttrHandler*)`
- `CustomXmlPart::Read(WmlCustomData*)`
- `CustomXmlPart::Read(WmlLimitAreaCallBack*)`
- `CustomXmlPropsPart::Read()`
- `CustomXmlPropsPart::GetId()`
- `CustomXmlPropsPart::IsLimitAreaPart()`
- `CustomXmlPropsPart::IsWpsCustomPart()`

Together with the importer helpers above, this gives a plausible per-part
mapping:

- document core: `WordMainPart::Read(...)`
- styles: `GetStylesPart` + `WmlStylesPart::Read` + `KTxDocumentImporter_ImportStyles`
- comments: `GetCommentsPart` + `WmlCommentsPart::Read` + `KDxComments_Import`
- foot/endnotes: `GetFootNotesPart` / `GetEndNotesPart` + `Wml*notesPart::Read` + `KDxFootEndnote_*`
- header/footer: `GetHeaderFooterPart` + `WmlHdrFtrPart::Read` + `_KDxHeaderFooter_DxImportHeaderFooter`
- theme: `GetThemePart` + `ThemePart::Read` + `_KDxTheme_Import`
- font table: `GetFontTablePart` + `WmlFontTablePart::Read` + `_KDxFontTable_Import`
- custom XML: `CustomXmlPart::Read` + `_KDxCustomXmlParts_Import` + `KTxCustomXmlPartImporter_Import`
- math: `KTxMathMgr_Import`
- VBA / project side parts: `GetVbaProjectPart` + `KTxDocumentImporter_ImportVBAObject`

## Content callback surface

`WmlContentCallBack` also appears directly in `wpsio`:

- `WmlContentCallBack::EnterDocument()`
- `WmlContentCallBack::LeaveDocument()`
- `WmlContentCallBack::EnterComments()`
- `WmlContentCallBack::LeaveComments()`
- `WmlContentCallBack::EnterComment(...)`
- `WmlContentCallBack::LeaveComment()`
- `WmlContentCallBack::EnterFootnote(...)`
- `WmlContentCallBack::LeaveFootnote()`
- `WmlContentCallBack::EnterEndnote(...)`
- `WmlContentCallBack::LeaveEndnote()`
- `WmlContentCallBack::EnterHeaderFooter()`
- `WmlContentCallBack::LeaveHeaderFooter()`
- `WmlContentCallBack::AddCommentRangeStart(...)`
- `WmlContentCallBack::AddCommentRangeEnd(...)`
- `WmlContentCallBack::AddMoveFrom(...)`
- `WmlContentCallBack::AddMoveTo(...)`
- `WmlContentCallBack::AddAlterContent(...)`
- `WmlContentCallBack::AddLastSectionPr(...)`

This strongly suggests that `wpsio` owns the semantic bridge between raw WML
part readers and the higher-level text/document objects later surfaced by
`wpscore.framework`.

## Caveat On Linkage

`otool -L wpsio` does not directly expose `wpsxmlrw.framework`,
`wpscore.framework`, or `ziparchive.framework` as dynamic dependencies.
So the current layering claim should be treated as a symbol-surface inference,
not a finished linkage proof.

That does not weaken the parser conclusion much: the unresolved point is mainly
how the native stack is packaged, not whether `wpsio` participates in Word
import.

Follow-up work in `native-parser-module-ownership.md` further suggests that
`wpscore` sits above `wpsio` as an import-orchestration/document-landing layer,
while `wpsio` remains the best concrete entry for the OOXML/WML read surface.

## Implication For Next Reverse Step

The next high-value parser-first path inside the native client is:

1. `KTxDocumentImporter`
2. `WordMainPart::Read(...)`
3. `Wml*Part::Read(...)`
4. `WmlContentCallBack::*`
5. `KDx*` / `KDy*` import helpers

That path should let us recover:

- which OOXML parts are considered mandatory vs optional
- how comments / footnotes / header-footer / theme / font table are staged
- where imported WML structures become WPS text/document objects
- whether `Dx` and `Dy` represent separate import phases or separate source
  formats
