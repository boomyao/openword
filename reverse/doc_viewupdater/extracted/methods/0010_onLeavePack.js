// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onLeavePack#10
// range: 437021..437652

key:"onLeavePack",value:function(e,t){this.mixin_DOCMobileHostAgent_onLeavePack(e,t),e.isPageBroken=t.isPageBroken;var n=this.calcPackSize(e),a=e.rect.top;if(e.rect.top=0,e.rect.bottom=e.rect.top+n.height,e.rect.right=e.rect.left+n.width,e.marginBefore=e.marginAfter=0,t.isTable){var o=window.APP.data.doc.getDocInfo().woTemplateSpaceBetweenTableAndTextline,i=o?Object(B.j)(o):0,r=t.prevPack&&t.prevPack.viewPage;i&&(r&&r.isTable&&!r.page.lines[r.page.lines.length-1].isLastTable||(e.marginBefore=i,e.rect.offset(0,i)),e.lines[e.lines.length-1].isLastTable&&(e.marginAfter=i))}a!==e.rect.top&&e.renderInfo&&(e.renderInfo.moved=!0)}
