// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateTabCaps#2
// range: 35808..36352

key:"updateTabCaps",value:function(e,t,n,a,o){var i=a.getTabCapsInfo(n),r=i.bRet,s=i.code,l=i.tabEndPos,p=i.leadingChar,u=i.isCustom;o.code=s||se.c,o.tabEndPos=l,o.leadingChar=p,o.isCustom=u;var c=t.is_para_first||e.isFirstLineInPara,g=t.first_line_indent,h=t.before_indent,d=t.view.data.doc;if(r){if(c){var y=g;y<0&&(y=h-y)>n&&y<o.tabEndPos&&he.useAbsFirstIndentValue(y,o)}}else{if(c){var f=g;if(f<0&&(f=h-f)>n)return he.useAbsFirstIndentValue(f,o),!0}he.useDefaultTabSize(d,n,o)}return ue()&&o.tabEndPos>e.textEnd&&(o.tabEndPos=e.textEnd),!0}
