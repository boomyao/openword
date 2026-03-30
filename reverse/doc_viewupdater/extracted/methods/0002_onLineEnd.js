// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onLineEnd#2
// range: 63105..63746

key:"onLineEnd",value:function(e,t){var n=e.lineCompress,a=e.ccp;if(!(!n||!n.comCache||n.comCache.length<=0||a<=0)){for(var o=n.comCache.length-1;o>=0&&!(n.comCache[o].ccp<a);--o);if(!(o<0)){var i=n.spaceComList.length,r=n.puncComList.length,s=i+r,l=n.otherComList.length,p=n.comCache[o].length;s+l>p&&(s=i+(r-=s+l-p));for(var u=e.lineMdInfo,c=0,g=0;g<p;++g)if(!((c=g>=s?n.otherComList[g-s].idx:g>=i?n.puncComList[g-i].idx:n.spaceComList[g].idx)>=a)){if(n.comCache[o][g].dx){var h={};h.idx=c,h.dx=n.comCache[o][g].dx,u.dxList.push(h)}if(n.comCache[o][g].dOffset){var d={};d.idx=c,d.dOffset=n.comCache[o][g].dOffset,u.dOffsetList.push(d)}}}}}
