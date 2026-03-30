// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: isShowAutoNum#1
// range: 42744..43155

key:"isShowAutoNum",value:function(e){var t=e.pos,n=e.doc;try{var a=window.APP.editor&&window.APP.editor.cmdExecutor.getCurrentLocalCommand();if(a&&"insertParagraph"===a.name&&void 0!==t&&t>=window.APP.data.selection.begin.position){var o=n.getDataLogic("final").getPapx(t);if(o&&1===o.len&&o.prop&&o.prop.hasAutoNum()){var i=o.prop.getPropVal("basestyle");if(i&&i.id>=1&&i.id<=10)return!1}}}catch(e){}return!0}
