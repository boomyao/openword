// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcHoriPos_RelPage#1
// range: 232797..233582

key:"calcHoriPos_RelPage",value:function(e,t,n){var a=0,o=this._transformHoriAlign(t.horiAlign,t.horiPos,!!(e.viewPage.pageNum%2)),i=e.pageCoreRect,r=e.pageRect;switch(o){case va.d:a=i.left>n+ma(t.horiSpace||0)?i.left-n-ma(t.horiSpace||0):r.left;break;case va.f:a=r.right-i.right>n+ma(t.rightSpace||0)?i.right+ma(t.rightSpace||0):r.right-n+this._getHoriOffset(e.line.card);break;case va.b:a=(r.width-n)/2;break;default:a=r.left+ma(t.horiPos||0)}return a}},{key:"calcHoriPos_RelMargin",value:function(e,t,n){var a=0,o=this._transformHoriAlign(t.horiAlign,t.horiPos,!!(e.viewPage.pageNum%2)),i=e.pageCoreRect;switch(o){case va.d:a=i.left;break;case va.f:a=i.right-n+this._getHoriOffset(e.line.card);break;case va.b:a=i.left+(i.width-n)/2;break;default:a=i.left+ma(t.horiPos||0)}return a}
