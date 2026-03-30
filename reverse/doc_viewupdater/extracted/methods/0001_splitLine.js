// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: splitLine#1
// range: 134844..135470

key:"splitLine",value:function(e,t,n){var a=[[Wt,jt,Gt,Vt,zt,Dt],[Dt,Dt,Dt,Vt,zt,Dt],[Wt,jt,Gt,Vt,zt,Zt],[Dt,Dt,Dt,Vt,zt,Dt],[Wt,jt,Gt,Vt,zt,Zt],[Dt,Dt,Dt,Vt,zt,Dt]],o=0,i=0,r=n.dataStatus,s=Wt,l=0,p=[];for(r.locate(e.pos);r.pos<e.pos+e.len;r.next()){var u=r.glyphIterator;if(u.glyphGroup.isField())s=Zt;else{var c=this.judgeCharState(n,u.charCode);if(a[s][c]===Dt&&r.pos!==e.pos){p.push({ccp:r.pos-e.pos,width:l});var g=this.checkSplit(p,t);if(g)return{optimalSplitCcp:g.ccp,optimalSplitWidth:g.width}}s=c,l+=u.width}}return 0==o&&p.length&&(o=p[p.length-1].ccp,i=p[p.length-1].width),{optimalSplitCcp:o,optimalSplitWidth:i}}
