// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dockPackInHost#1
// range: 279900..280347

key:"dockPackInHost",value:function(e,t){var n=e.host,a=n.mainpages.indexOf(e);e.section=this.getSectionByPack(e,t);var o=this.calcPackRect(n,a);e.rect=o,e._calculateTransposedCoordination(),e.renderInfo&&(e.renderInfo.moved=!0);var i=this.getPrevPack(e);i&&i.viewPage===e.viewPage?Math.floor(i.rect.top)!=Math.floor(e.rect.top)&&(e.isSecFirstPack=!0):e.isSecFirstPack=!0,Math.round(o.right)===Math.round(n.inner_rect.right)&&(e.isSecLastPack=!0)}
