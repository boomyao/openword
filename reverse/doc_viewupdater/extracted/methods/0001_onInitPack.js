// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onInitPack#1
// range: 287665..288080

key:"onInitPack",value:function(e,t){var n=this.packToolkit.lanePolicy,a=n.getPrevPack(e);if(a){if(a.endnotes&&a.endnotes.settled)return U.d.Term;if(a.footnotes&&a.footnotes.settled&&a.footnotes.settled.length){if(e.footnotes&&e.footnotes.settled&&e.footnotes.settled.length)return U.d.Term;for(var o=a;o&&!o.range;)o=n.getPrevPack(o);var i=o&&o.range;if(i&&i.pos+i.len>=o.section.begin)return U.d.Term}}return U.e}
