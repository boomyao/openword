// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: createAndAdd#3
// range: 226776..227333

key:"createAndAdd",value:function(e,t,n){var a=this;if(n.layoutType!=rn.c.TableLine)return!1;if(n.shapeInfos&&n.shapeInfos.length){if(n.host.layoutType==rn.c.TableLine){var o=t.hostStatus.outerEnterFromTable;o.shapeInfo||(o.shapeInfo=[]),o.shapeInfo=o.shapeInfo.concat(n.shapeInfos)}else{var i=this.makeRelativeInfo(e,t,n);n.shapeInfos.forEach((function(e){a.parent.add(e,i)}))}delete n.shapeInfos}if(n.shapeCache){var r=this.makeRelativeInfo(e,t,n);for(var s in n.shapeCache){var l=n.shapeCache[s];this.parent.add({shape:l},r)}delete n.shapeCache}return!0}
