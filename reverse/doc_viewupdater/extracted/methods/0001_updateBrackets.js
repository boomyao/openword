// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateBrackets#1
// range: 136117..136595

key:"updateBrackets",value:function(e,t,n){var a=e.pos,o=e.chpx.prop.getPropVal("asian_layout");if(o.brackets){a===t.beginPos&&(n.leftBracket=this.getBracket(o.brackets,!0)),n.rightBracket=this.getBracket(o.brackets,!1);var i=n.leftBracket||n.rightBracket;if(i){var r=this.getBracketFontArg(e.document,e.final,t.beginPos),s=this.charMeasure.getCharManorWithMeasure(i,r).width;n.bracketWidth=s,n.bracketFontArg=r}}return n.bracketWidth*((n.leftBracket?1:0)+(n.rightBracket?1:0))}
