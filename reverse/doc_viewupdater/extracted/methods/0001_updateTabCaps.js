// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateTabCaps#1
// range: 33566..34213

key:"updateTabCaps",value:function(t,n,a,o,i){var r=n.view.data.doc,s=r.getListTable(),l=o.getListInfoIndex(),p=s.getList(l);if(!p.good())return e.useDefaultTabSize(r,a,i);var u=o.getListLevel(),c=p.getLevel(u);if(c.good()&&c.getWord6())return i.isCustom=!1,i.code=se.c,i.leadingChar="\0",i.tabEndPos=Math.max(n.getTextBeforeIndentEx()+c.getDxaIndent(),a+c.getDxaSpace()),!0;var g=o.updateTabCaps(a,i,!0),h=n.hangIndent<0;if(g&&h){var d=n.rect.x-n.hangIndent;i.tabEndPos>d&&d>n.rect.x&&(i.tabEndPos=d)}if(!g){e.useDefaultTabSize(r,a,i);var y=n.first_line_indent;y<0&&(y=n.rect.x-y)>n.rect.x&&y<=i.tabEndPos&&e.useAbsFirstIndentValue(y,i)}return!0}
