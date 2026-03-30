// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _ensureEndnotes#1
// range: 258559..258977

key:"_ensureEndnotes",value:function(e){if(!e.endnotes){e.endnotes=new Ba.a({parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem},{compose:e.compose});var t=e.textflow.corX;"T2B"===t||"B2T"===t?e.endnotes.rect.updateBySize(null,e.rect.height):e.endnotes.rect.updateBySize(e.rect.width);var n=(window.APP.data.doc.settings.getEndnotePr()||{showSeparator:!0}).showSeparator;e.endnotes.showSeparator=n}return e.endnotes}
