// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: resetSnippetCard#1
// range: 359043..359436

key:"resetSnippetCard",value:function(e,t){var n=t.updatingLine,a=n.card.reset(t.frameData),o=a.frameProp,i=this.getRelativeInfo(n),r=a.rect.width,s=ba.getLeft(a,i,r),l=a.rect.left,p=a.rect.height,u={vertRel:o.vertAnchor,vertPos:o.vertPos||0},c=ba.getTop(i,u,p),g=a.rect.top;a.oldRect={left:l,top:g},a.offset(s-l,c-g),a.conflicting=!0,a.renderInfo&&(a.renderInfo.oldInfo={oldTop:g,oldLeft:l})}
