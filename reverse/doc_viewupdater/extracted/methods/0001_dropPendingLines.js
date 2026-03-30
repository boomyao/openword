// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dropPendingLines#1
// range: 145250..146028

key:"dropPendingLines",value:function(e,t,n){var a=this,o=n.from,i=n.to,r=arguments.length>3&&void 0!==arguments[3]?arguments[3]:x.All,s=e.pendingLines;if(s){"number"!=typeof i&&(i=s.length),0!=o&&(e.host.conflicting=!0);var l=s.slice(o,i),p=this.hostAgent;l.length&&p.dropRollbacks(e,t,l[0].range.begin,l[l.length-1].range.end);var u=void 0;e.renderInfo&&(u=e.renderInfo.removed?e.renderInfo.removed:e.renderInfo.removed=[]),l.forEach((function(t){k("[typo]    drop pending line at "+t.range.end+" with what:",r);var n=p.packToolkit,o=n.embedPolicy,i=n.layersPolicy,s=n.notesPolicy;o&&o.reset(e),i&&i.reset(e),s&&s.reset(e),p.dropWithLine(t,t.obsoleted||r),u&&t.renderInfo&&(u.push(t.renderInfo),delete t.renderInfo),a.selectLinePolicyByLine(t).killLine(t)})),s.splice(o,i-o)}}
