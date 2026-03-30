// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _createAndAdd#1
// range: 236686..237472

key:"_createAndAdd",value:function(e,t,n){var a=this;if(n.layoutType!=rn.c.TextLine)return!1;var o=n.range,i=t.dataStatus.document,r=this.makeRelativeInfo(e,t,n);i.anchors.rangeClass.forEachHintInRange(o.pos,o.pos+o.len,(function(e){var n=e._node;if(n.wrapMode!==at.a&&(window.APP.typoMode!==pn.a.MODE_MOBILE&&window.APP.typoMode!==pn.a.MODE_WEB||!n.shapeData.isInk)){var s=t.dataStatus.makeGlyphAt(n.pos),l=s.glyphGroup.isHidden()||s.glyphGroup.isRevisionHidden();if(s.free(),n.shapeData&&!n.shapeData.hide&&!l){var p=null;if(p=a.notLayoutInCellPolicy.mateOf(t,n)?a.notLayoutInCellPolicy.create(t,r,n,i):a.create(t,r,n,i)){var u=t.hostStatus.disableWrapPos;u&&p.shape.isWrap&&(p.shape.pos>=u||o.pos<u&&o.pos+o.len>=u)&&(p.shape.disableWrap=!0),a.add(p,r)}}}}),d.b.strictIntersectTest)}
