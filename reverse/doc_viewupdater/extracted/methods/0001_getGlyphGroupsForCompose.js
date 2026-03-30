// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getGlyphGroupsForCompose#1
// range: 166326..166575

key:"getGlyphGroupsForCompose",value:function(){var e=this.typoRange.pos+this.parent.range.pos,t=e+this.typoRange.len,n=this.getGlyphPool().getGlyphGroups(e,t).find((function(e){return!(e.isField()||e.isSpecHidden()||e.isSpace())}));return n?[n]:[]}
