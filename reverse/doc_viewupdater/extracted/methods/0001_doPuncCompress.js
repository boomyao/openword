// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: doPuncCompress#1
// range: 61976..62689

key:"doPuncCompress",value:function(e,t){for(var n=e.lineCompress,a=t/n.puncMaxComSpace,o=n.puncComList.length,i=n.spaceComList.length,r=0;r<o&&n.puncMaxComSpace>0;++r){var s=this.runCurCharCompress(n,r,i,a,n.puncMaxComSpace,n.puncComList[r].leftComSpace);n.puncMaxComSpace-=s,n.puncComList[r].leftComSpace-=s,n.puncComList[r].bOffset&&(n.comCacheElem[r+i].dOffset-=s)}}},{key:"doOtherCompress",value:function(e,t){for(var n=e.lineCompress,a=t/n.otherMaxComSpace,o=n.otherComList.length,i=n.spaceComList.length+n.puncComList.length,r=0;r<o&&n.otherMaxComSpace>0;++r){var s=this.runCurCharCompress(n,r,i,a,n.otherMaxComSpace,n.otherComList[r].leftComSpace);n.otherMaxComSpace-=s,n.otherComList[r].leftComSpace-=s}}
