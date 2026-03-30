// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getBeforeSpace#1
// range: 95828..96199

key:"getBeforeSpace",value:function(t){var n={value:0,isAbs:!1};return t.para_lineunit_margin_before&&t.para_lineunit_margin_before!==e.INVALID_PARA_MARGIN?(n.value=t.para_lineunit_margin_before,n.isAbs=!1):t.para_margin_before&&t.para_margin_before!==e.INVALID_PARA_MARGIN&&65535!==t.para_margin_before?(n.value=t.para_margin_before,n.isAbs=!0):(n.value=0,n.isAbs=!0),n}
