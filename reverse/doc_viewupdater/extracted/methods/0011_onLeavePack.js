// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onLeavePack#11
// range: 441302..441630

key:"onLeavePack",value:function(e,t){this.mixin_DOCWebPageAgent_onLeavePack(e,t);var n=0;if(t.isTable){var a=t.prevPack&&t.prevPack.viewPage;a&&a.isTable&&!a.page.lines[a.page.lines.length-1].isLastTable||(n=20)}e.marginBefore=e.marginAfter=0,n!==e.rect.top&&e.renderInfo&&(e.renderInfo.moved=!0),e.rect.offset(0,n-e.rect.top)}
