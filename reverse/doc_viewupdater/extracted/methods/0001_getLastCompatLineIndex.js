// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getLastCompatLineIndex#1
// range: 186085..186674

key:"getLastCompatLineIndex",value:function(e,t){var n=this,a=e.lines.slice(0,t).findIndex((function(e){return!!(e.layoutType===S.c.SnippetLine||e.layoutType===S.c.TableLine&&n._checkHasCards(e)||e.layoutType===S.c.TextLine&&e.sublines&&e.sublines.length)}));if(0===a)return 0;var o=e.host.selectLayersByPack(e);if(o){var i=a<0?t:a,r=e.lines[0].range.begin,s=e.lines[i-1].range.end,l=o.collectCardsByRange(r,s);if((l=l.concat(o.collectEmbedsByRange(r,s))).length){l.sort((function(e,t){return e.pos-t.pos}));var p=l[0].outer;return e.lines.findIndex((function(e){return e===p}))}}return a}
