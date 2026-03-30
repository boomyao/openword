// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: createAndAdd#2
// range: 162235..162770

key:"createAndAdd",value:function(e,t,n){var a=this,o=n.range,i=t.dataStatus.document,r=this.makeRelativeInfo(e,t,n);i.anchors.rangeClass.forEachHintInRange(o.pos,o.pos+o.len,(function(e){var n=e._node;if(n.wrapMode!==at.a&&(window.APP.typoMode!==pn.a.MODE_MOBILE&&window.APP.typoMode!==pn.a.MODE_WEB||!n.shapeData.isInk)){var o=t.dataStatus.makeGlyphAt(n.pos),s=o.glyphGroup.isHidden()||o.glyphGroup.isRevisionHidden();if(o.free(),n.shapeData&&!n.shapeData.hide&&!s){var l=a.create(t,r,n,i);l&&a.add(l,r)}}}),d.b.strictIntersectTest)}
