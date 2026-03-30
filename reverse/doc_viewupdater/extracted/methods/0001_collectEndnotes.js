// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: collectEndnotes#1
// range: 256614..256925

key:"collectEndnotes",value:function(e){for(var t=this.document.sections.getSection(e),n=t.getPrevNode();n&&!n.isTree();){var a=n.getEndnotePr();if((a&&void 0!==a.location?a.location:Ia.a)===Ia.b)break;n=n.getPrevNode()}var o=n&&!n.isTree()?n.pos+1:0;return this.document.endnotes.getNotes({begin:o,end:t.pos})}
