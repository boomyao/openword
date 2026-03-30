// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateViewport#2
// range: 457115..457832

key:"updateViewport",value:function(){var e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:window.APP.viewUIL.getTypoUpdateRect(),t=this,n=arguments.length>1&&void 0!==arguments[1]?arguments[1]:{},a=arguments[2],i=a||this.view.getPageByView(e);if(!i)return{hasUpdate:!1};var r=this.updateUntil((function(a,i){var r=a.goodPages(o()({},n,{updatePages:i}));return t.finished()||t.view.getPageByView(e)?r:(i.to++,i.updatingPage++,!1)}),o()({},n,{viewport:e,updatePages:i})),s=!!(r.updatedPages&&r.updatedPages.length>0);this.view.updateComponent(s,{});var l=this.view.getPageByView(e);return l&&i.to!==l.to&&(l.updatedPages=i.updatedPages||[],this.updateViewport(e,n,l)),{hasUpdate:s,updatedPages:r.updatedPages}}
