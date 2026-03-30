// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _isMergeBorder#1
// range: 89318..89926

key:"_isMergeBorder",value:function(t,n){if(!t&&!n)return!0;if(t&&n){var a=!1,o={},i={},r={},s={};if(t.getPropVal("bidi")?(o=e._getRightIndent(t),r=e._getLeftIndent(t)):(o=e._getLeftIndent(t),r=e._getRightIndent(t)),n.getPropVal("bidi")?(i=e._getRightIndent(n),s=e._getLeftIndent(n)):(i=e._getLeftIndent(n),s=e._getRightIndent(n)),o.value===i.value&&r.value===s.value&&(a=!0),a&&e._isBorderVauleEqual(t.border_top,n.border_top)&&e._isBorderVauleEqual(t.border_bottom,n.border_bottom)&&e._isBorderVauleEqual(t.border_right,n.border_right)&&e._isBorderVauleEqual(t.border_left,n.border_left))return!0}return!1}
