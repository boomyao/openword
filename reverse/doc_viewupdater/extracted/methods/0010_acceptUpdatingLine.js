// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: acceptUpdatingLine#10
// range: 322382..322948

key:"acceptUpdatingLine",value:function(e,t){var n=t.updatingLine,a=n.before_space||0,o=n.after_space||0,i=n.border&&n.border.before_width||0,r=n.border&&n.border.after_width||0,s=t.hostStatus.host,l=s.maxBottomBorder||0,p=s.maxBottomMargin||0,u=t.updatingLineTop+n.rect.height;u+=a+o+i+r+l+p;var c=t.hostStatus,g=!1;return!(g=c.outerReUpdate?Object(N.f)(c.outerMaxUseableHeight-e.rect.top,u):Object(N.f)(this.hostAgent.getUsableHeightOfPack(e),u))&&n.range.end===t.bodyRange.pos+t.bodyRange.len&&Object(En.h)(e.lines.length-1,e,t.dataStatus.glyphpool,!1)&&(g=!0),g}
