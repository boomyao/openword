// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: adaptGlyphGroupInfos#1
// range: 126156..126504

key:"adaptGlyphGroupInfos",value:function(e,t){var n=this;if(Math.abs(this.textWidth-this.fitTextWidth)<=.01)return{totalWidth:e};var a=t.filter((function(e){return e.zone===n})),o=0;a.forEach((function(e){o+=e.widthSum})),1===this.getPartRange().len?this.adaptOnlyOneChar(a):this.adaptMultChars(a);var i=this.fitTextWidth;return{totalWidth:e-o+i}}
