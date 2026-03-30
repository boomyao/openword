// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _canUseMinWidth#1
// range: 86760..87251

key:"_canUseMinWidth",value:function(e,t,n,a){var o=Se.a.typoIsLineBreakAfterOrHeadPunc(e,t),i=!o;if(o)(Q.a.isHeadPunc(e)||Q.a.isTailPunc(e))&&Se.a.typoIsLineBreakBefore(e,t)&&(i=!0);else if(Q.a.isTailPunc(e)){var r=t.getProps(),s=Object(Pe.a)(r.chpx.getPropVal("east_asia_language")),l=t.papx.prop.getPropVal("kinsoku");!l||(a?Se.a.typoIsLineBreakBeforeEx(e,t,s):Se.a.typoIsLineBreakBefore(e,t))||n.glyphGroup.isCharBox()&&Se.a.typoIsLineBreakAfter(n.charCode,t)||(i=!1),l||(i=!1)}return i}
