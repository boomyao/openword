// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _findFirstMergeCell#1
// range: 342706..343182

key:"_findFirstMergeCell",value:function(e,t){var n=Object(An.c)(window.APP.data.doc,e.pos,e.prop.nest_level||1);if(!n)return console.error("[findFirstMergeCell] can not find table"),!1;var a=n.rows,o=a.findIndex((function(t){return t.pos===e.pos}));if(o>0)for(var i=o-1;i>=0;--i){for(var r=a[i].cells,s=this.makeRgdxa(a[i]),l=0,p=r.length;l<p&&!(t>=s[l]&&t<s[l+1]);++l);var u=r[l];if(!u)return!1;var c=u.vertMerge||We.e.NONE;if(c!==We.e.MIDDLE)return c===We.e.FIRST}return!1}
