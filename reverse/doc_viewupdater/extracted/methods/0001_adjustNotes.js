// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: adjustNotes#1
// range: 371820..372460

key:"adjustNotes",value:function(e,t){var n=t.corX,a=t.isReverseLine;if("T2B"!==n||a)if("B2T"===n||a){var o=Ba.b;e.notes.forEach((function(e){e.rect.left!==o&&(e.rect.updateByOrigin(o),e.renderInfo&&(e.renderInfo.moved=!0)),o=e.rect.right})),e.rect.updateBySize(o)}else{var i=Ba.b;e.notes.forEach((function(e){e.rect.top!==i&&(e.rect.updateByOrigin(null,i),e.renderInfo&&(e.renderInfo.moved=!0)),i=e.rect.bottom})),e.rect.updateBySize(null,i)}else{var r=0;[].concat(h()(e.notes)).reverse().forEach((function(e){e.rect.left!==r&&(e.rect.updateByOrigin(r),e.renderInfo&&(e.renderInfo.moved=!0)),r=e.rect.right})),e.rect.updateBySize(r+Ba.b)}}
