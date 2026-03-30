// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: collectResumeInfoForLocal#1
// range: 3198..3804

key:"collectResumeInfoForLocal",value:function(e,t){var n=this,a=e.mate,o=e.localHost,i=null,r=null,s=null;Object.assign(t,{rollbacks:[]});return this.forEachHintInRange(e.begin,e.end,(function(e){var n,s,l;(r=e._node,i=r.host,r.breakingPack)||(r.breakingLine||a(i.getWholePath(),o)&&(n=i,s=e,(l=t.rollbacks.find((function(e){return e.host==n})))?(l.range.begin=Math.min(l.range.begin,s.begin),l.range.end=Math.max(l.range.end,s.end)):t.rollbacks.push({host:n,range:{begin:s.begin,end:s.end}})))})),t.rollbacks.forEach((function(e){(s=n.closureRollback(e.host,e.range,a,!0))&&Object.assign(e.range,s)})),t}
