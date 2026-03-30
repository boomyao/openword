// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dropPendingCardsInHost#2
// range: 158090..158256

key:"dropPendingCardsInHost",value:function(e,t,n){var a=this._getShapeCache(t);for(var o in a){var i=a[o];i.pos>=n&&(delete a[o],i.updater&&i.updater.killScene(i))}}
