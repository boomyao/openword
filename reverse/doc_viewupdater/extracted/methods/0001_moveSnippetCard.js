// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: moveSnippetCard#1
// range: 359918..360727

key:"moveSnippetCard",value:function(e,t){var n=t.updatingLine,a=n.card,o=n.pack;if(!!n.isBrokenBefore==!!n.oldIsBrokenBefore&&this.compatWithPrevPack(n.pack))if(a.rect.top===a.oldRect.top){var i=n.host;i.layoutType===S.c.SnippetScene||i.layoutType===S.c.TableLine?i.isMovingUp?(a.isMovingUp=!0,this.getInnerUpdater().moveUpHost(n)):i.isMovingDown&&(a.isMovingDown=!0,this.getInnerUpdater().moveDownHost(n,o.packCaps.height)):o.oldPackCaps.height!=o.packCaps.height&&(o.oldPackCaps.height>o.packCaps.height?this.getInnerUpdater().pendingAt(o,0):this.getInnerUpdater().pendingAt(o,o.lines.length-1))}else a.rect.top<a.oldRect.top?(a.isMovingUp=!0,this.getInnerUpdater().moveUpHost(n)):(a.isMovingDown=!0,this.getInnerUpdater().moveDownHost(n,o.packCaps.height));else this.getInnerUpdater().pendingAt(n.pack,0)}
