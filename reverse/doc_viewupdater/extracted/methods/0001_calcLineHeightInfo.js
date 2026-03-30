// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcLineHeightInfo#1
// range: 52728..53153

key:"calcLineHeightInfo",value:function(e,t,n){var a=0,o=0,i=0,r=0,s=0,l=!0;return e.zones.forEach((function(p){var u=p.getHeightInfo(e,t,n);if(u.allWeakChar){if(!l)return}else l=!1;a=Math.max(a,u.maxAscent),o=Math.max(o,u.maxDescent),s=Math.max(s,u.baseHeight),i=Math.max(i,u.maxStrongAscent),r=Math.max(r,u.maxStrongDescent)})),{baseHeight:s,maxCharHeight:a+o,maxAscent:a,maxDescent:o,maxStrongAscent:i,maxStrongDescent:r}}
