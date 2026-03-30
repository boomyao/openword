// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: intersectPackByRange#1
// range: 119319..119708

key:"intersectPackByRange",value:function(e,t,n){if(e.lines){var a=0,o=e.lines.findIndex((function(e){return d.b.strictIntersectTest(e.range,t)}));-1!=o&&(-1==(a=e.lines.slice(o).findIndex((function(e){return!d.b.strictIntersectTest(e.range,t)})))&&(a=e.lines.length-o),n.packs.push({pack:e,lineRange:{begin:o,end:o+a},range:{begin:e.lines[o].range.begin,end:e.lines[o+a-1].range.end}}))}}
