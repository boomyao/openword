// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: makesureTextbox#1
// range: 218055..218482

key:"makesureTextbox",value:function(t,n,a,o){var i=arguments.length>4&&void 0!==arguments[4]&&arguments[4];if(t.isGroup&&e.updateShpaeTextbox(t,n,o),t.has_textbox)if(i)t.isMovingUp=!0,t.conflicting=!0,n.moveHost(o,t),n.updateTextBox(o,t),t.updater=n,delete t.isMovingUp,t.conflicting=!1;else{var r=e.calcTextBoxPackRect(t,o.document,a);t.textbox_page.rect=r,t.updater=n,n.pendingToHost(t.textbox_page,t),n.updateTextBox(o,t)}}
