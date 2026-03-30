// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _updateSepPage#1
// range: 453409..453727

key:"_updateSepPage",value:function(e,t){e.rect.bottom!==t.rect.top&&(t.rect.updateByOrigin(null,e.rect.bottom),t.onOffsetYTo(e.rect.bottom));var n=Ba.b;t.isFootnoteSep?this.isAllFootnoteRefIsRevisionHiddle()&&(n=0):this.isAllEndnoteRefIsRevisionHiddle()&&(n=0),n!==t.rect.height&&(t.rect.updateByHeight(n),t.onDel())}
