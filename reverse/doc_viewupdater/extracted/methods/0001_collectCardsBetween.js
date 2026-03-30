// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: collectCardsBetween#1
// range: 156284..156516

key:"collectCardsBetween",value:function(e,t,n){var a=t.begin,o=t.end,i=e.slice().sort((function(e,t){return e.pos-t.pos})),r=i.findIndex((function(e){return e.pos>=a}));r>=0&&i.slice(r).some((function(e){return e.pos>=o||!!n(e)}))}
