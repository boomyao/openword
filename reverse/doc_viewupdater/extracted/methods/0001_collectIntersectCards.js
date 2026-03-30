// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: collectIntersectCards#1
// range: 110955..111503

key:"collectIntersectCards",value:function(e,t,n){var a=t.updatingLine,o=t.hostStatus.host,i=t.updatingLineTop+a.rect.top,r=i+a.border.before_width+a.border.after_width+a.before_space+a.after_space+a.rect.height,s=t.updatingLineTop+ht(a),l=dt(a),p={left:0,right:this.hostAgent.getUsableWidthOfPack(a.parent),top:i,bottom:r},u={left:0,right:this.hostAgent.getUsableWidthOfPack(a.parent),top:s,bottom:s+l},c=ot.a.transformRect(n,p),g=ot.a.transformRect(n,u),h=t.dataStatus.papx.prop.getPropVal("snap_to_grid");return this.collectWrapCards(e,o,c,h,g)}
