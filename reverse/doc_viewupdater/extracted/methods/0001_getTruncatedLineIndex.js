// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getTruncatedLineIndex#1
// range: 185475..186082

key:"getTruncatedLineIndex",value:function(e,t){if(!e||!e.lines.length)return-1;var n=e.lines.findIndex((function(e){return e.rect.bottom>t||e.layoutType===S.c.TableLine&&e.tablecells.some((function(n){var a=n.cell_page?n.cell_page:n.diagCell&&n.diagCell.pages[0];return e.rect.top+(a&&a.rect.bottom||0)>t}))})),a=e.host.selectLayersByPack(e);if(a){var o={left:0,right:Number.MAX_SAFE_INTEGER,top:t+1,bottom:e.rect.height},i=a.collectWrapCardsByRect(o);if(i.length){i.sort((function(e,t){return e.pos-t.pos}));var r=i[0].outer,s=e.lines.findIndex((function(e){return e===r}));(-1===n||n>s)&&(n=s)}}return n}
