// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: doSpaceCompress#1
// range: 61678..62346

key:"doSpaceCompress",value:function(e,t){for(var n=e.lineCompress,a=t/n.spaceMaxComSpace,o=n.spaceComList.length,i=0;i<o&&n.spaceMaxComSpace>0;++i){var r=this.runCurCharCompress(n,i,0,a,n.spaceMaxComSpace,n.spaceComList[i].leftComSpace);n.spaceMaxComSpace-=r,n.spaceComList[i].leftComSpace-=r}}},{key:"doPuncCompress",value:function(e,t){for(var n=e.lineCompress,a=t/n.puncMaxComSpace,o=n.puncComList.length,i=n.spaceComList.length,r=0;r<o&&n.puncMaxComSpace>0;++r){var s=this.runCurCharCompress(n,r,i,a,n.puncMaxComSpace,n.puncComList[r].leftComSpace);n.puncMaxComSpace-=s,n.puncComList[r].leftComSpace-=s,n.puncComList[r].bOffset&&(n.comCacheElem[r+i].dOffset-=s)}}
