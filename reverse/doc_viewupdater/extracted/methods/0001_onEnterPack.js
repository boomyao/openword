// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onEnterPack#1
// range: 113726..114573

key:"onEnterPack",value:function(e,t){var n=this.packToolkit,a=n.lanePolicy,o=n.layersPolicy,i=n.embedPolicy,r=n.packUpdater,s=n.notesPolicy,l=this.calcBodyRange(e,t),p=l.pos,u=null,c=a.getPrevPack(e);e.bodyRange=l;var g=null;if(c)if(c.packRange){if(g=c.brokenInfo,p=c.packRange.end,(u=c.lastLine)&&u.range.isOrphan()){var h=c.packRange,d=h.begin,y=h.end;u.range=new M.a(d,y,u)}}else u=c.lines[c.lines.length-1],g=c.calcBrokenInfo(),p=r.settledPos(c,l,g);e.lines.length>0&&(p=(u=e.lines[e.lines.length-1]).range.end),Object.assign(t,{viewUpdater:this.viewUpdater,pageUpdater:this.pageUpdater,hostUpdater:this.hostUpdater,bodyRange:l,settledPos:p,lastLine:u,prevPack:c,prevBrokenInfo:g}),a.markPendingPacksInHost(e,t),o.reset(e),i.reset(e),s&&s.reset(e),o.layers&&o.markPendingCards(e,t,t.settledPos),i.layers&&i.markPendingCards(e,t,t.settledPos)}
