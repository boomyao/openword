// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getRepeatHeaderInfo#1
// range: 289454..289821

key:"getRepeatHeaderInfo",value:function(e){var t=this.packToolkit.lanePolicy,n=e,a={repeatLines:[],totalHeight:0},o=this.document.getDataLogic("final").specTable,i=e&&e.lastLine&&e.lastLine.layoutType===rn.c.TableLine&&o.getTapx(e.lastLine.range.end-1);if(!i)return a;for(var r={};n&&!a.isOver;)this._getRepeatHeaderInfoInPack(n,i,a,o,r),n=t.getPrevPack(n);return a}
