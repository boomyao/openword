// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: collectAutoNumOutdatedLines#1
// range: 14375..14699

key:"collectAutoNumOutdatedLines",value:function(e){var t=e.begin,n=e.end,a=this.document&&this.document.datalogics&&this.document.datalogics.final;if(a){var o=a.getPapx(t);if(o&&o.prop&&o.prop.hasAutoNum()&&n>=o.pos+o.len){var i,r=this.view.collectTextLines({begin:o.pos,end:o.pos});if(r)(i=e.lines).push.apply(i,h()(r))}}}
