// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: mateOf#13
// range: 349708..350398

key:"mateOf",value:function(e,t){var n=t.prevRepeatInfo;if(!n||!n.repeatLines||0==n.repeatLines.length||n.isAllRepeatLine)return!1;if(n.totalHeight>=e.rect.height)return!1;var a=n.repeatLines,o=e.lines.length,i=t.dataStatus.final.specTable,r=this.getInnerTableLevel();if(r>1||c.MainText!=t.dataStatus.subdocType)return!1;if(!this.mateOfTableLine(e,t))return t.prevRepeatInfo=null,!1;var s=i.getTapx(t.dataStatus.pos,d.b.Include,r);if(s.good&&s.prop&&s.prop.table_row&&s.prop.table_row.repeatHeader)return t.prevRepeatInfo=null,!1;if(o<a.length&&s.good){var l=i.getTapx(a[o].range.pos,d.b.Include,r),p=Va.l(t.dataStatus.document,l.begin,s.begin);return p||(t.prevRepeatInfo=null),p}return!1}
