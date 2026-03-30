// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateToPosition#1
// range: 19074..19416

key:"updateToPosition",value:function(e,t){var n=window.APP.workspace.getCurrentTypoRect(),a=this.view.getPageByView(n);if(a){var i=this.updateUntil((function(t,n){return t.goodPages({updatePages:n})&&t.goodPosition(e,{updatePages:n})}),o()({},t,{viewport:n,updatePages:a})),r=!!(i&&i.length>0);return this.view.updateComponent(r,{pos:e}),r}}
