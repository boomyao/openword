// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updatePages#2
// range: 459019..459330

key:"updatePages",value:function(e,t){var n=this.updateUntil((function(e,t){return e.goodPages({updatePages:t})}),o()({},t,{updatePages:e})),a=!!(n.updatedPages&&n.updatedPages.length>0);return this.view.updateComponent(a,{pageNo:Math.min(e.to,this.view.pageCount-1)}),{hasUpdate:a,updatedPages:n.updatedPages}}
