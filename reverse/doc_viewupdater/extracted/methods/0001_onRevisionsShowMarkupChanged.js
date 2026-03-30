// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onRevisionsShowMarkupChanged#1
// range: 24386..24748

key:"onRevisionsShowMarkupChanged",value:function(){return window.APP.editor.viewSettings.core.getRevisionsMode()===_.b?this.onSettingsChanged():(this.view.layout_pages.forEach((function(e){e.isUpdate=!0})),this.view.textLineRanges.forEachNode((function(e){return e.line.isUpdateRequired=!0,!1})),this.view.mathCache&&this.view.mathCache.onSettingsChanged(),!0)}
