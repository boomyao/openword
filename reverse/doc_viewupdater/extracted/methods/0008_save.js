// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: save#8
// range: 388680..388948

key:"save",value:function(e,t){var n=this,a={view:e},o=!1;return t.layout_pages=e.layout_pages.map((function(e){var t={section:{}};return vt.saveObject(e.section,t.section,["pos"]),vt.saveObject(e,t,["isSecFirstPage","pageNum"]),o|=n.contentUpdater.save(e,t,a),t})),o}
