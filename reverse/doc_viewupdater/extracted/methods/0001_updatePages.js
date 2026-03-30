// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updatePages#1
// range: 18119..18391

key:"updatePages",value:function(e,t){var n=this.updateUntil((function(e,t){return e.goodPages({updatePages:t})}),o()({},t,{updatePages:e})),a=!!(n&&n.length>0);return this.view.updateComponent(a,{pageNo:Math.min(e.to,this.view.pageCount-1)}),{hasUpdate:a,updatedPages:n}}
