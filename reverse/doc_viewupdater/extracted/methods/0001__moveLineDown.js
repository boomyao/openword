// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _moveLineDown#1
// range: 109587..110008

key:"_moveLineDown",value:function(e,t,n,a,o){var i=o.clone().invert(),r=Number.MAX_SAFE_INTEGER,s=n.rect.top+t.updatingLineTop,l={offset:r,isLineTopClingWrapCard:!1,maxTopBottomOffset:0};this._getMoveDownOffset(e,t,n,a,s,i,l)&&(r=l.offset,n.rect.offset(0,r),l.isLineTopClingWrapCard?0!==l.maxTopBottomOffset&&l.maxTopBottomOffset<r&&n.originTop===t.updatingLineTop&&(n.originTop+=s+l.maxTopBottomOffset):n.originTop+=r)}
