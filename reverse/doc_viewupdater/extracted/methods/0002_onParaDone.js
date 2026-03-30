// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onParaDone#2
// range: 243649..244166

key:"onParaDone",value:function(e,t){if(!t.dataStatus.isPapxBegin)return U.c.Pass;if(this.initParaBreak(t.dataStatus.pos,t),!t.paraBreak.pageBreakBefore)return U.c.Pass;var n=!1,a=t.dataStatus.makeGlyphAt(t.dataStatus.pos-1),o=t.updatingLineStatus;if(o&&!o.bForceRenderLine&&(!a||a&&a.charCode==z.l)&&(n=!0),e.lines.length>0){n=!1;for(var i=0;i<e.lines.length;++i){var r=e.lines[i];if(!r.isAllHiddenLine&&!r.isRepeatHeaderRow){n=!0;break}}}return n&&(t.lookaheadPosForPack=t.dataStatus.pos),n?U.c.PackBroken:U.c.Pass}
