// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: collectPacksInSection#1
// range: 309113..309425

key:"collectPacksInSection",value:function(e){var t=[],n=e.section,a=e.host,o=n.getColumnsCount();if(a.mainpages.forEach((function(e){e.section===n&&t.push(e)})),t.length<o)for(var i=this.primeHostAgent().packToolkit.lanePolicy,r=o-t.length,s=e,l=0;l<r;++l){var p=i.fillPackInSection(s,n);s=p,t.push(p)}return t}
