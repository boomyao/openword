// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _initParaBorder#1
// range: 90264..90795

key:"_initParaBorder",value:function(t,n,a,o,i){var r=t.dataStatus.papx.prop,s=r.border_bottom,l=r.border_top,p=r.border_left,u=r.border_right;if(n.paraBorder={},n.paraBorder.borderLeft=e._calcBdrWidth(p),n.paraBorder.borderRight=e._calcBdrWidth(u),n.paraBorder.borderBefore=0,n.paraBorder.borderAfter=e._calcBdrWidth(s),t.lastLine&&a&&o&&!i){if(t.lastLine){var c=a.border_between;c&&c.style&&c.style!==Qe.l&&(n.paraBorder.borderBefore=e._getBorderWidth(c)+e._getBorderMargin(l))}}else n.paraBorder.borderBefore=e._calcBdrWidth(l)}
