// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: flagByRange#1
// range: 17873..18116

key:"flagByRange",value:function(e,t,n){var a={begin:e,end:t};this.view.collectTextLines(a).forEach((function(e){(e.viewPage.isDecorativePage?e.viewPage.contentPage:e.viewPage).isUpdate=!0,e.isUpdateRequired=!0,n&&n(e)})),this.view.expired=!0}
