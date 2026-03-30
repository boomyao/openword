// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onLineBegin#2
// range: 87345..87994

key:"onLineBegin",value:function(t,n,a,o){var i=n.dataStatus,r=i.pos;a.border={left_width:0,right_width:0,before_width:0,after_width:0};var s=void 0,l=void 0;if(n.lastLine){i.locate(n.lastLine.range.begin);var p=i.getProps(),u=p.papx,c=p.para;u&&c&&(s=u,l=c)}i.locate(a.range.begin);var g=i.getProps(),h=g.papx,d=g.para;i.rollback(r);var y=1===t.lines.length&&!o.isWebMode,f=s&&!(y&&l.pos===d.pos)&&e._isMergeBorder(s,h)||!1;e._initParaBorder(n,o,s,f,y),(i.isPapxBegin||n.lastLine&&n.lastLine.isControlLine)&&(a.border.before_width=o.paraBorder.borderBefore),a.border.left_width=o.paraBorder.borderLeft,a.border.right_width=o.paraBorder.borderRight}
