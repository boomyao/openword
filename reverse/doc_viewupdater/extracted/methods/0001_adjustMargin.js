// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: adjustMargin#1
// range: 26968..27700

key:"adjustMargin",value:function(e,t,n){if(!e.isSubLine){var a=t.gridMode;if(E.d.Typo_GridMode_LineOnly!=a&&E.d.Typo_GridMode_None!=a)if(n.papx.prop.getPropVal("adjust_right_indent")){var o=Object(B.f)(e.rect.width),i=function(e){var t=e.pos;return e.document.sections.getSection(t).getSrcGridWidth()+e.document.defFontSize()}(n),r=210/i*.01,s=Math.ceil(parseInt(o/i+r)*i);if(E.d.Typo_GridMode_CharAndLine==a){var l=function(e){if(!e)return null;var t=e.getPropVal("first_line_indent_chars");return t?{isAbs:!1,val:t}:{isAbs:!0,val:e.getPropVal("first_line_indent_abs")}}(n.papx.prop),p=n.document.defFontSize();if(Object(N.d)(o,s)&&t.isFirstLineInPara&&l&&!l.isAbs&&0!=l.val&&i<p)return;s++}e.rect.updateByWidth(Object(B.j)(s))}}}
