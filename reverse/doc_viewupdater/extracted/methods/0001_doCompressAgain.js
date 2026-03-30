// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: doCompressAgain#1
// range: 64364..65136

key:"doCompressAgain",value:function(e,t,n){if(e.hasPuncHang)return!1;var a=t.thisGlyphIterator,o=0,i=a.width,r=a.minWidth;if(o=a.glyphGroup.isCharBox()||t.lineFlow._canUseMinWidth(a.charCode,n,t.lastGlyphIter,!0)?r:i,t.lineCompress.curWidth=o,0==t.lineCompress.curWidth)return!0;var s=this.getNeedSpace(t);if(0==s)return!0;if(t.lineCompress.bCalcCompressSpace&&!this.hasEnoughSpace(t,s))return!1;if(!this.canDoCompress(e,t,n,s))return!1;if(!t.lineCompress.bCalcCompressSpace){if(!this.calcInitSpacing(e,t,n))return!1;if(!this.hasEnoughSpace(t,s))return!1}if((s=this.reAdjustSpace(t,n,s))<=0)return!0;this.doCompress(e,t,s);var l=o-a.width;return 0!=l&&this.updateLineMdInfo(t,l,a,t.ccp),t.bLineCompressed=!0,t.curCharRealWidth=t.textEnd-t.charPos,this.addCompSpace(t),!0}
