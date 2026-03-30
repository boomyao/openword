// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dealOrphanLine#1
// range: 247463..247864

key:"dealOrphanLine",value:function(e,t){var n=void 0,a=e.lines.length-1;if(t.paraBreak.widowControl){var o=e.lines[a],i=this.isParaLastLine(o,t),r=o.layoutType==S.c.TableLine;!o||o.sublines||i||o.isPackBroken||r||o.isWrapTable||o.isSnippetLine||!o.is_para_first&&!t.nextToParaLastLine||(n=o,--a,(o=e.lines[a])&&!n.is_para_first&&!o.sublines&&o.is_para_first&&(n=o))}return{reflowLineWidow:n,index:a}}
