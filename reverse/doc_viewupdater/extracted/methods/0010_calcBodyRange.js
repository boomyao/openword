// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcBodyRange#10
// range: 437989..438474

key:"calcBodyRange",value:function(e,t){var n=t.hostStatus.viewStatus,a=n.lastPage;if(a){if(a.isFootnoteSep)return this.document.getSubDocRange(c.Footnote);if(a.isEndnoteSep)return this.document.getSubDocRange(c.Endnote);var o=this.packToolkit.lanePolicy.getFinalPackInHost(n.lastPage);if(o&&o.range&&o.range.pos){var i=o.range.pos,r=this.document.getSubDocType(i);switch(r){case c.Footnote:case c.Endnote:return this.document.getSubDocRange(r)}}}return this.document.concernRanges[0]}
