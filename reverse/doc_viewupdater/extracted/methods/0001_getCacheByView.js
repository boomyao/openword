// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getCacheByView#1
// range: 101558..101834

key:"getCacheByView",value:function(){var t=arguments.length>0&&void 0!==arguments[0]?arguments[0]:null;if(null===e.viewCaches&&(e.viewCaches=[]),!t)return e.viewCaches[0];var n=e.viewCaches.find((function(e){return e.view===t}));return n||(n=new e(t),e.viewCaches.push(n)),n}
