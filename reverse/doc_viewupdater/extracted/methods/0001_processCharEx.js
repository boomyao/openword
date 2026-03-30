// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: processCharEx#1
// range: 75923..76316

key:"processCharEx",value:function(e,t,n,a){var o=a,i=this.calcNeedSpace(t,o),r=t.thisGlyphIterator,s=r.glyphGroup,l=!1;if(s.chpx.getPropVal("fit_text_id"))return!1;if(s.isCharBox()||this._canUseMinWidth(r.charCode,n,t.lastGlyphIter,!1)){var p=r.minWidth,u=this.adjCurGlyph(p,o,i);l=u.bRet,o=u.lineTailWidth,i=u.needSpace}return l?this.reProcessCurGlyph(e,t,r,o,n):!!He.doFirstCompress(e,t,n)}
