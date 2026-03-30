// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: afterRevert#1
// range: 239710..240129

key:"afterRevert",value:function(e,t,n,a){var o=t.hostStatus.host,i=o.mainpages||[e],r=null;if(a.length&&o.rollbacks){for(var s=o.rollbacks.length-1;s>=0;--s){var l=o.rollbacks[s];if(l.begin<=a[0].pos&&l.end>a[0].pos){r=l;break}}if(r&&!(r.begin>n)){var p=this.intersectByRange(o,i,{begin:r.begin,end:n});if(p.wraps=a,!p.packs.length){var u=e.lines.length-1;p.packs.push({pack:e,lineRange:{begin:u,end:u+1}})}return p}}}
