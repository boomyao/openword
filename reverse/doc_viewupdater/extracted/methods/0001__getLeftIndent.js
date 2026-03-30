// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _getLeftIndent#1
// range: 91066..91316

key:"_getLeftIndent",value:function(t){var n={fIsAbs:!0,value:0};t.left_indent_chars?(n.fIsAbs=!1,n.value=t.left_indent_chars):n.value=t.left_indent_abs||0;var a=e._getHangIndent(t);return a.value<0&&n.fIsAbs&&(a.fIsAbs?n.value+=a.value:n.value=0),n}
