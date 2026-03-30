// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: cachePackInfo#1
// range: 181864..182336

key:"cachePackInfo",value:function(e,t){var n=this.pageUpdater.viewUpdater.view;if(n.shouldCachePageInfo&&(e.layoutType===S.c.MainPage||e.layoutType===S.c.CellPage)){var a=t.packUpdater,o=t.lanePolicy,i=e.lines[e.lines.length-1],r=e.calcBrokenInfo(),s=a.settledPos(e,e.bodyRange,r),l=o.getPrevPack(e),p=e.bodyRange.pos;l&&l.packRange&&(p=l.packRange.end),e.packRange&&n.detachPack(e),e.brokenInfo=e.calcBrokenInfo(),e.lastLine=i,e.packRange=new Mn(p,s,e),n.attachPack(e)}}
