// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: clearSettledNotes#1
// range: 373546..373945

key:"clearSettledNotes",value:function(e,t,n){var a=t.notes,o=this.hostAgent.packToolkit.packUpdater,i=void 0;t.renderInfo&&(t.renderInfo.removed||(t.renderInfo.removed=[]),i=t.renderInfo.removed),e.forEach((function(e){var t=a.findIndex((function(t){return t.ref===e}));if(t>=0){var n=a[t];i&&n.renderInfo&&i.push(n.renderInfo),o.killPack(n.note_page),a.splice(t,1)}})),this.updateNotesHeight(t,n)}
