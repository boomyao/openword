// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: collectCardsAfterPos#1
// range: 156077..156281

key:"collectCardsAfterPos",value:function(e,t,n){var a=e.slice().sort((function(e,t){return e.pos-t.pos})),o=a.findIndex((function(e){return e.pos>=t}));o>=0&&a.slice(o).some((function(e){return!!n(e)}))}
