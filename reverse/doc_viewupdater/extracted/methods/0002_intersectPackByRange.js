// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: intersectPackByRange#2
// range: 241712..241935

key:"intersectPackByRange",value:function(e,t){var n=void 0,a=void 0,o=!1;if(e.lines.some((function(e,i){if(d.b.strictIntersectTest(e.range,t))void 0===n?(n=i,a=i+1):a=i+1,o=!0;else if(n)return!0})),o)return{begin:n,end:a}}
