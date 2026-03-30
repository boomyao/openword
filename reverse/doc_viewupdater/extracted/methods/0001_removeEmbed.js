// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: removeEmbed#1
// range: 430102..430424

key:"removeEmbed",value:function(e){if(e&&e.isEmbedShape){if(!e.isOrphan()){this.view.embedShapeRanges.detachNode(e);var t=this.getTopRenderInfo();t&&(t.removed||(t.removed=[]),t.removed.push(e.renderInfo))}this.viewPage.embed_shape_map[e.id]&&delete this.viewPage.embed_shape_map[e.id],this.doRemove(e,this.embedShapes)}}
