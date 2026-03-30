// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcHeight#1
// range: 52031..52725

key:"calcHeight",value:function(e,t,n){var a=this.calcLineHeightInfo(e,t,n);if(!a.maxCharHeight)return e.ascent=0,e.textHeight=0,e.baseline=0,e.rect.bottom=e.rect.top,e.adjHeight=0,e.strongAscent=0,e.strongDescent=0,e.baseHeight=0,e.isHidden=!0,void(e.auto_num=null);var o=Re.a.adjust(t,a.maxCharHeight,a.baseHeight),i=this.calcBaseLinePos(e,t,a,o),r=o.height;e.ascent=a.maxAscent,e.strongAscent=a.maxStrongAscent,e.strongDescent=a.maxStrongDescent,e.baseHeight=a.baseHeight,e.textHeight=a.maxAscent+a.maxDescent,e.baseline=i,e.rect.bottom=e.rect.top+r,e.adjHeight=Re.a.getPageBottomAdjHeight(e,t),e.auto_num&&(e.auto_num.line.rect.bottom=r-e.auto_num.line.rect.top,e.auto_num.line.baseline=i)}
