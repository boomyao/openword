// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: closureRollback#1
// range: 3807..4294

key:"closureRollback",value:function(e,t,n){for(var a=this,o=arguments.length>3&&void 0!==arguments[3]&&arguments[3],i=o,r=null,s=Object.assign({},t),l=function(){var t=!1;return a.forEachHintInRange(s.begin,s.end,(function(e){i?(e.begin<s.begin&&(s.begin=e.begin,t=!0),e.end>s.end&&(s.end=e.end,t=!0)):(t=!0,i=!0,s.begin=e.begin,s.end=e.end,s.end=e.end)}),(function(t,n){return r=n._node,e==r.host&&!r.breakingLine&&!r.breakingPack&&d.b.strictIntersectTest(t,n)})),t};l(););return i&&s}
