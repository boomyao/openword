// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateSnippetLine#1
// range: 360730..361339

key:"updateSnippetLine",value:function(e,t,n){var a=t.updatingLine,o=a.card,i=a.pack;if(!(o.hostPendings.length<=0&&i.lines.length)){var r={dataStatus:t.dataStatus,outerFrameData:n,startFromScratch:!0};if(this.getInnerUpdater().updateHost(o,r),!i.lines.length){var s=o.frameProp,l=i.packCaps;if(s.vertAnchor===ua.g&&s.vertPos>0&&o.isWrapTable&&window.APP.data.doc.compatMode<15&&!Object(N.d)(l.height,l.ySpace)){var p=l.height;l.height=l.ySpace,r.reUpdateSingleLine=!0,r.dataStatus.locate(a.range.begin),this.pendingToSnippetLine(a,this.getInnerUpdater()),this.getInnerUpdater().updateHost(o,r),l.height=p}}}}
