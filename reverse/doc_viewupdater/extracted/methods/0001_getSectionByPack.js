// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getSectionByPack#1
// range: 276808..277159

key:"getSectionByPack",value:function(e,t){if(!t)return e.host.section;for(var n=this.hostUpdater.pageUpdater.viewUpdater.document,a=n.concernRanges[0],o=a.pos,i=this.getPrevPack(e);i&&!i.range;)i=this.getPrevPack(i);if(i)if(i.packRange)o=i.packRange.end;else{var r=i.calcBrokenInfo();o=t.packUpdater.settledPos(i,a,r)}return n.sections.getSection(o)}
