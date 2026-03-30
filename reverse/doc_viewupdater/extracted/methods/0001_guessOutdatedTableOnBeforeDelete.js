// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: guessOutdatedTableOnBeforeDelete#1
// range: 13470..13818

key:"guessOutdatedTableOnBeforeDelete",value:function(e){var t=e.begin,n=e.end,a=!1,o=null,i=function(e,a){var o=a.end;return t<o&&o<=n};return this.view.tableLineRanges.forEachHintInRange(t,n,(function(t){(o=t._node.line).obsoleted=x.All;var n=o.host;n.layoutType===S.c.TableLine&&i(0,n.range)||(d.b.calcBoundary(e,t),e.lines.push(o),a=!0)}),i),a}
