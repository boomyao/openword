// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: compatInPack#4
// range: 330107..330433

key:"compatInPack",value:function(e,t){if(t.lastLine&&t.lastLine.layoutType===S.c.TableLine&&0===e.lines.length)return!1;if(t.prevBrokenInfo){var n=t.prevBrokenInfo;if(n.brokenLines&&e.lines.length<n.brokenLines.length)return!1}var a=e.pendingLines[0];return!a.isBrokenBefore&&!a.hasMergedCell&&t.updatingLineTop===a.rect.top}
