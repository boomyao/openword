// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcCardRect#1
// range: 228869..229272

key:"calcCardRect",value:function(e,t){var n=e.frameProp,a=this.getWidth(e,n,t),o=this.getHeight(e,n),i=this.getLeft(e,t,a),r={vertRel:n.vertAnchor,vertPos:n.vertPos||0},s=this.getTop(t,r,o),l={left:i,top:s,right:i+a,bottom:s+o};e.setRect(l);var p={};p.left=l.left-ma(n.horiSpace||0),p.right=l.right+ma(n.rightSpace||0),p.top=l.top-ma(n.vertSpace||0),p.bottom=l.bottom+ma(n.bottomSpace||0),e.boundary=p}
