// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: leaveHost#4
// range: 269499..270124

key:"leaveHost",value:function(e,t){var n,a=t.outerStartFromScratch?void 0:t.originTextRect,o=(n=e.autoFitByContent(this.updaterFactory.getShapeCardFactory(),a))||window.APP.isWebMode()||window.APP.isMobileMode(),i=e.topShape;if(o&&!t.outerStartFromScratch&&(i.isEmbedShape||i.isWrap)&&this.pendingToOuter(i),e.isChildShape)if(n){for(var r=e.parent;r&&(delete r._drawingLayout,!r.isTopShape);)r=r.parent;r.renderInfo&&(r.renderInfo.needRerender=!0)}else{e.renderInfo&&(e.renderInfo.expired=!0);for(var s=e.parent;s&&(s.renderInfo&&(s.renderInfo.expired=!0),!s.isTopShape);)s=s.parent}n&&e.isTopShape&&e.updateInnerBoundary()}
