// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: compatWithNextPack#3
// range: 286325..286794

key:"compatWithNextPack",value:function(e,t){if(t)if(e.footnotes&&e.footnotes.settled){if(!t.footnotes||!t.footnotes.prevSettled||!function(e,t){if(e.length!==t.length)return!1;for(var n=0,a=e.length;n<a;++n)if(e[n]!==t[n])return!1;return!0}(e.footnotes.settled,t.footnotes.prevSettled))return!1}else if(t.footnotes&&t.footnotes.prevSettled)return!1;return!!(t&&t.lines&&t.lines.length&&this.checkRepeatHeaderLine(e,t))&&this.mixin_DOCHostAgent_compatWithNextPack(e,t)}
