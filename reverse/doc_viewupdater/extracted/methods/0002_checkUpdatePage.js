// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: checkUpdatePage#2
// range: 450836..451188

key:"checkUpdatePage",value:function(e){if(e.isEndnoteSep||e.isFootnoteSep){var t=e.view.layout_pages,n=t.indexOf(e);if(n>0){var a=t[n-1].getMainRange();if(a){var o=this.data.doc.getSubDocRange(this.data.doc.getSubDocType(a.pos));if(a.pos+a.len<o.pos+o.len)return!0}}}return!!this.mixin_DOCViewUpdater_checkUpdatePage(e)||(e.isPageBroken||e.rectDirty)}
