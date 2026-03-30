// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: create#5
// range: 235339..235750

key:"create",value:function(e,t,n){var a=this._getShapeCache(t.packStatus),o=t.dataStatus,i=o.data.doc.getEmbedDrawing(n).anchor;if(i&&null!=i.shapeId){var r=i.shapeId,s=e.viewPage&&e.viewPage.embed_shape_map,l=s&&s[r]||a[r]||null;return l?(l=oa.reuseEmbedCard(l,i,o,e,t.pageUpdater)).startFetchingImg():(l=oa.makeEmbedCard(i,o,e,t.pageUpdater),a[r]=l),l}console.error("[EMBED SHAPE] Get Anchor ShapeId Error")}
