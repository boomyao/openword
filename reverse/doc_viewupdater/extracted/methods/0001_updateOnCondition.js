// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateOnCondition#1
// range: 458524..458909

key:"updateOnCondition",value:function(e){var t=arguments.length>1&&void 0!==arguments[1]?arguments[1]:{};if("function"!=typeof e)return!1;var n=t.context.viewport,a=this.view.getPageByView(n);if(a){t.context.updatePages=a;var i=this.updateUntil((function(n){return n.goodPages(o()({},t,{updatePages:t.context.updatePages}))&&e(n)}),t.context);return this.view.updateComponent(i,t),i}}
