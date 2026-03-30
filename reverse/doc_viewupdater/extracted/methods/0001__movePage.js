// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _movePage#1
// range: 415347..415735

key:"_movePage",value:function(e){var t=e.outer_rect.top;e.onOffsetYTo(t),e.comments&&e.comments.update(),e.isTable&&e.renderInfo&&e.renderInfo.extendHeightForTableBorder!==Math.round(e.rect.bottom)-(Math.round(e.rect.top)+Math.round(e.rect.height))&&(e.page.lines.forEach((function(e){e.renderInfo&&(e.renderInfo.needRefreshTableBorder=!0)})),e.page.renderInfo.expired=!0,e.isUpdate=!0)}
