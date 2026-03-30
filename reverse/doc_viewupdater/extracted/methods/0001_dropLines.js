// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dropLines#1
// range: 144380..145247

key:"dropLines",value:function(e,t,n){var a=this,o=n.from,i=n.to,r=arguments.length>3&&void 0!==arguments[3]?arguments[3]:x.All,s=e.lines;if("number"!=typeof i&&(i=s.length),e.pendingLines?(e.host.conflicting=!0,e.pendingLines=s.splice(i,s.length-i).concat(e.pendingLines)):e.pendingLines=s.splice(i,s.length-i),o!=i){var l=s.slice(o,i),p=this.hostAgent;l.length&&p.dropRollbacks(e,t,l[0].range.begin,l[l.length-1].range.end);var u=void 0;e.renderInfo&&(u=e.renderInfo.removed?e.renderInfo.removed:e.renderInfo.removed=[]),l.forEach((function(t){k("[typo]    drop line at "+t.range.end+" with what:",r);var n=p.packToolkit,o=n.embedPolicy,i=n.layersPolicy,s=n.notesPolicy;o&&o.reset(e),i&&i.reset(e),s&&s.reset(e),p.dropWithLine(t,t.obsoleted||r),u&&t.renderInfo&&(u.push(t.renderInfo),delete t.renderInfo),a.selectLinePolicyByLine(t).killLine(t)})),s.splice(o,i-o)}}
