// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getAfterSpace#1
// range: 96202..96565

key:"getAfterSpace",value:function(t){var n={value:0,isAbs:!1};return t.para_lineunit_margin_after&&t.para_lineunit_margin_after!==e.INVALID_PARA_MARGIN?(n.value=t.para_lineunit_margin_after,n.isAbs=!1):t.para_margin_after&&t.para_margin_after!==e.INVALID_PARA_MARGIN&&65535!==t.para_margin_after?(n.value=t.para_margin_after,n.isAbs=!0):(n.value=0,n.isAbs=!0),n}
