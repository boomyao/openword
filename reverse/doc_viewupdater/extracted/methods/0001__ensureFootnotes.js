// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _ensureFootnotes#1
// range: 258130..258556

key:"_ensureFootnotes",value:function(e){if(!e.footnotes){e.footnotes=new Ba.a({parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem},{compose:e.compose});var t=e.textflow.corX;"T2B"===t||"B2T"===t?e.footnotes.rect.updateBySize(null,e.rect.height):e.footnotes.rect.updateBySize(e.rect.width);var n=(window.APP.data.doc.settings.getFootnotePr()||{showSeparator:!0}).showSeparator;e.footnotes.showSeparator=n}return e.footnotes}
