// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: guessOutdatedPrevLineOnPapxChanged#1
// range: 12461..12819

key:"guessOutdatedPrevLineOnPapxChanged",value:function(e){var t=e.begin;if(!(t<=0)){var n=t-1;if(!(n<this.data.doc.getSubDocRange(this.data.doc.getSubDocType(t)).pos)){var a=this.view.textLineRanges.findNodeContainPos(n),o=this.view.textLineRanges.findNodeContainPos(t),i=a&&a.line,r=o&&o.line;i&&r&&i.parent===r.parent?e.lines.push(i):i&&!r&&(e.begin=n)}}}
