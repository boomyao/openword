// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateShapeTextbox#2
// range: 445392..445636

key:"updateShapeTextbox",value:function(t,n,a){t.isGroup?t.childShapes.forEach((function(t){e.updateShapeTextbox(t,n,a)})):t.textbox_page&&(t.updater=n.getTextboxUpdater(),t.updater.pendingToHost(t.textbox_page,t),t.updater.updateTextBox(a,t))}
