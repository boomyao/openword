// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: commitEmbed#1
// range: 429695..430099

key:"commitEmbed",value:function(e){if(e.isOrphan()){this.view.embedShapeRanges.attachNode(e);var t=this.getTopRenderInfo();if(e.renderInfo&&t&&t.removed){var n=t.removed.indexOf(e.renderInfo);n>=0&&t.removed.splice(n,1)}}this.insertByPos(e,this.embedShapes),this.viewPage.embed_shape_map||(this.viewPage.embed_shape_map={}),this.viewPage.embed_shape_map[e.id]=e,e.startFetchingImg&&e.startFetchingImg()}
