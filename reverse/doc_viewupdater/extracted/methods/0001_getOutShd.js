// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getOutShd#1
// range: 80655..81089

key:"getOutShd",value:function(t,n){for(var a=t.getWholePath(),o=a[a.length-1],i=o.length-1;i>=0;--i){var r=o[i];if(r instanceof We.c){var s=r.style||e.getCellStyle(r,o[i-1],n);if(s&&s.shd){var l=s.shd.backColor,p=new je.c(l).colorEx;if(p!==je.a)return p}}else if(r instanceof Ge.a){var u=r.anchor,c=u&&u.shapeData&&u.shapeData.style;if(c){var g=c.fillColor&&c.fillColor.toRGB;if(g)return g.length>7&&(g="#"+g.slice(3,g.length)),g}}}}
