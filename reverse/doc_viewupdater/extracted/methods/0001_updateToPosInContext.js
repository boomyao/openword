// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateToPosInContext#1
// range: 23366..24058

key:"updateToPosInContext",value:function(e,t){if(e.selection.selContext.isInComment()&&this.commentUpdater)return this.commentUpdater.updateToPosition(t);var n=e.doc.getSubDocType(t);if(n!=c.HeaderFooter&&n!=c.TextboxInHF||!e.selection.selContext.isInHeaderFooter)return t>window.APP.data.doc.getDocMaxSize()?(console.error("大哥怎么会超出范围的？"+JSON.stringify(window.APP.data.doc.concernRanges)+"， gcp: "+t),!1):this.updateToPosition(t);var a=e.selection.selContext.nLayoutIndex;if(window.APP.isMultiPageMode){var o=this.view.getPageByView(window.APP.workspace.getCurrentTypoRect());if(o)return this.updatePages({from:Math.min(a,o.from),to:Math.max(a,o.to)})}return this.updatePages({from:a,to:a})}
