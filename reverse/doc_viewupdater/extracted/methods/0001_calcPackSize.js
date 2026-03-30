// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcPackSize#1
// range: 175736..176071

key:"calcPackSize",value:function(e){var t=0,n=0,a=e.lines;if(!a.length)return{height:t,width:n};var o=a[a.length-1];t=o.rect.bottom,t+=o.border.after_width||0,t+=o.after_space||0;var i=0,r=Number.MIN_SAFE_INTEGER;return a.forEach((function(e){i=Math.min(i,e.rect.left),r=Math.max(r,e.rect.right)})),{height:t,width:n=Math.max(0,r-i)}}
