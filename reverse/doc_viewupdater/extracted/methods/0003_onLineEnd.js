// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onLineEnd#3
// range: 88382..88964

key:"onLineEnd",value:function(t,n,a,o){if(a.isHidden||a.isControlLine)a.border={left_width:0,right_width:0,before_width:0,after_width:0};else{var i=n.dataStatus,r=i.pos;if(a.is_para_last){var s=void 0;a.range.end<n.bodyRange.pos+n.bodyRange.len&&(i.locate(a.range.end),s=i.getProps().papx),i.locate(a.range.begin);var l=i.getProps().papx;i.rollback(r),l&&s&&e._isMergeBorder(l,s)||!1?l.border_between&&l.border_between.style&&l.border_between.style!==Qe.l?a.border.after_width=e._getBorderMargin(l.border_top):a.border.after_width=0:a.border.after_width=o.paraBorder.borderAfter}}}
