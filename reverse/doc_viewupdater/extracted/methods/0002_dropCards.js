// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dropCards#2
// range: 159837..160457

key:"dropCards",value:function(e){var t=this;e.shapes.forEach((function(e){e.updater&&e.updater.killScene(e),t._detachShape(null,{hostStatus:{shapeCache:{}}},e),t._setHostConflicting(e)})),e.textboxs.forEach((function(e){e.updater&&e.updater.killScene(e),t._detachShape(null,{hostStatus:{shapeCache:{}}},e),t._setHostConflicting(e)})),e.snippets.forEach((function(e){k("[typo]    Drop snippet card("+e.begin+", "+e.end+") at page("+e.viewPage.layout_index+")"),e.updater&&e.updater.killScene(e),t.layers.removeCard(e),t._setHostConflicting(e)})),e.childTextboxs.forEach((function(e){e.updater&&e.updater.killScene(e)}))}
