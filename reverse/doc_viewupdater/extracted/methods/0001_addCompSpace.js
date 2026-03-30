// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: addCompSpace#1
// range: 63749..64361

key:"addCompSpace",value:function(e){var t=e.thisGlyphIterator,n=t.width,a=t.minWidth;if(n<=a)return!1;if(t.glyphGroup.isCharBox()||!Q.a.isHeadCompressPunc(t.charCode)||e.lineCompress.curWidth<=a)return!1;var o=e.lineCompress;o.comAtom={},o.comAtom.idx=e.ccp;for(var i=e.lineMdInfo,r=i.dxList.length-1;r>0;--r)if(i.dxList[r].idx==o.comAtom.idx)n+=i.dxList[r].dx;else if(i.dxList[r].idx<o.comAtom.idx)break;if(n<=a)return!1;o.comAtom.leftComSpace=n-a,o.comAtom.bOffset=!0,o.puncMaxComSpace+=o.comAtom.leftComSpace,o.puncComList.push(o.comAtom);var s={dx:0,dOffset:0};return e.lineCompress.comCacheElem.push(s),!0}
