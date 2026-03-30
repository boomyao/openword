// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: create#7
// range: 432513..432935

key:"create",value:function(e,t,n){var a=this._getShapeCache(t.packStatus),o=t.dataStatus,i=o.data.doc.getEmbedDrawing(n).anchor;if(i&&null!=i.shapeId){var r=i.shapeId,s=e.viewPage&&e.viewPage.embed_shape_map,l=s&&s[r]||a[r]||null,p=this.updaterFactory.getEmbedShapeFactory();return l?l.reset(i):(l=p.makeEmbedCard(i,o,e,t.pageUpdater),a[r]=l),l.textpage=e.parent,l}console.error("[EMBED SHAPE] Get Anchor ShapeId Error")}
