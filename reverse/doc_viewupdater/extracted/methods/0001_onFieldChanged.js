// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onFieldChanged#1
// range: 11091..11328

key:"onFieldChanged",value:function(e,t){var n=t.getRange();!this.data.doc.useCoreTypo||this.isMobile?(k("[typo] on chpx changed, range:{"+n.pos+", "+(n.pos+n.len)+"}"),this.pendingByOutdatedField(t)):this.flagByRange(n.pos,n.pos+n.len)}
