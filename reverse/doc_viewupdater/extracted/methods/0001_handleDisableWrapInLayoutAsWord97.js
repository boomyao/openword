// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: handleDisableWrapInLayoutAsWord97#1
// range: 116937..117483

key:"handleDisableWrapInLayoutAsWord97",value:function(e,t,n,a){if(!window.APP.data.doc.settings.getLayoutAutoShapesAsWord97())return!1;var o=t.hostStatus;n.isFinalPackInHost(e)&&(o.lookaheadPosOfLayers=t.settledPos);var i=a.revert(e,t,t.settledPos);if(i&&i.shapeCards&&i.shapeCards.length){var r=t.updatingLine,s=i.shapeCards;if(s.some((function(e){return e.pos===r.range.begin&&s.indexOf(e)===s.length-1||!!(e.isWrap&&e.pos>e.outer.range.begin)&&(o.disableWrapPos=e.pos,!0)})),o.disableWrapPos)return this.pendingByIntersectInfo(i),!0}return!1}
