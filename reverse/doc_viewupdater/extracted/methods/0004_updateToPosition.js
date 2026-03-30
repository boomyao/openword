// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateToPosition#4
// range: 457835..458521

key:"updateToPosition",value:function(e,t){var n=this,a=window.APP.workspace.canvasHandler.getRenderPage(),i=this.view.getPageByView(a);if(i){var r=this.updateUntil((function(t,n){return t.goodPages({updatePages:n})&&t.goodPosition(e,{updatePages:n})}),o()({},t,{viewport:a,updatePages:i})),s=!!(r.updatedPages&&r.updatedPages.length>0);this.view.updateComponent(s,{pos:e});var l=this.view.getPageByView(a);return l&&i.to!==l.to&&(l.updatedPages=i.updatedPages||[],this.updateViewport(a,t,l)),r.updatedPages.forEach((function(e){var t=n.view.layout_pages[e],o=t.rect;t.svgNode&&!n.view._intersects(o.top,o.bottom,a.top,a.bottom)&&t.onDel()})),{hasUpdate:s,updatedPages:r.updatedPages}}}
