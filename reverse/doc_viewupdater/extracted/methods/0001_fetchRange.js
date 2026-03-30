// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: fetchRange#1
// range: 132582..133170

key:"fetchRange",value:function(e){for(var t=this,n=arguments.length>1&&void 0!==arguments[1]&&arguments[1],a=e.final,o=function(e){if(e.prop.getPropVal("o_math")||e.prop.getPropVal("fit_text_id"))return!1;var n=e.prop.getPropVal("asian_layout");if(!n||!n.combine&&n.type!==Ht)return!1;var o=a.getChar(e.pos);return!(!o||t.isSeperatorChar(o.charCodeAt(0)))},i=e.pos,r=e.pos,s=e.papx.pos+e.papx.len;r<s;){var l=a.getChpx(r);if(!o(l))break;r=l.pos+l.len}if(n)for(var p=e.papx.pos;i>p;){var u=a.getChpx(i,d.b.Exclude);if(!o(u))break;i=u.pos}return{beginPos:i,endPos:r,pos:e.pos,len:r-e.pos}}
