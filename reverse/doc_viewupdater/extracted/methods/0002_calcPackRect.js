// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcPackRect#2
// range: 314821..315376

key:"calcPackRect",value:function(e){var t=O.a.initByRawRect(e.rect);if(e.lines&&e.lines.length){var n=e.viewPage,a=e.lines[e.lines.length-1].getLineBottom(),o=this.getUsableHeightOfPack(e);a>o&&(a=o);var i=n.section,r=Object(B.j)(i.getPageHeader2Top()),s=Object(B.j)(i.getPageFooter2Bottom());this.isFooter?(e.rect.bottom=n.outer_rect.height-s,e.rect.top!==e.rect.bottom-a&&e.renderInfo&&(e.renderInfo.moved=!0),e.rect.top=e.rect.bottom-a):(e.rect.top!==r&&e.renderInfo&&(e.renderInfo.moved=!0),e.rect.top=r,e.rect.bottom=r+a)}return!O.a.equal(e.rect,t)}
