// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcTextBoxPackRect#2
// range: 443965..444541

key:"calcTextBoxPackRect",value:function(e,t,n){var a=void 0,o=e.textbox_page.rect;a=O.a.initByRawRect(o);var i=e.textbox_page.textflow;if("L2R"===i.corX?a.updateByHeight(Number.MAX_SAFE_INTEGER):a.updateByWidth(Number.MAX_SAFE_INTEGER),!e.isWrapText)if("L2R"===i.corX){var r=n.pageCoreRect.width;if(e.subdoc_type===c.MainText){var s=t.sections.getSection(e.begin);if(s){r=Number.MAX_SAFE_INTEGER;for(var l=s.getColumnsCount(),p=0;p<l;++p){var u=s.getColumnItem(p).columnWidth;r=Math.min(r,u)}}}a.updateByWidth(r)}else{var g=n.pageCoreRect.height;a.updateByHeight(g)}return a}
