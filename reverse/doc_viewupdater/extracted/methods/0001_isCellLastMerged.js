// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: isCellLastMerged#1
// range: 340683..340892

key:"isCellLastMerged",value:function(e,t){for(var n=this.makeRgdxa(t),a=!0,o=n[0],i=0;i<t.cells.length;++i){var r=t.cells[i],s=n[i+1];if(e>=o&&e<s){a=(r.vertMerge||We.e.NONE)!==We.e.MIDDLE;break}o=s}return a}
