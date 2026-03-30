// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onParaDone#1
// range: 116257..116706

key:"onParaDone",value:function(e,t){var n=this.packToolkit.layersPolicy.commit(e,t);if(n&&n.packs.length){var a=n.packs[0].range.begin;if(a<t.settledPos){this.pendingByIntersectInfo(n);var o=t.hostStatus.host;t.hostStatus.lastRollbackPos=a,a=Math.min(a,n.wraps[0].pos);var i=b.makeLookaheadOfRollback(t.settledPos,o,a);return o.rollbacks||(o.rollbacks=[]),o.rollbacks.push(i),this.viewUpdater.lookaheads.attachNode(i),U.c.Rollback}}return U.c.Pass}
