// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: finished#3
// range: 417661..418256

key:"finished",value:function(){var e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:this.viewUpdater.view.pageCount,t=this.viewUpdater.view,n=t.layout_pages;if(t.pageCount){var a=this.primeHostAgent().packToolkit.lanePolicy,o=n[e-1],i=a.getFinalPackInHost(o),r=i.range,s=this.viewUpdater.document,l=s.getSubDocRange(c.Footnote),p=s.getSubDocRange(c.Endnote),u=s.concernRanges[0],g=s.getSubDocRange(c.MainText);if(o.isPageBroken)return!1;if(u.len<g.len&&r&&r.pos+r.len>=u.len)return!0;var h=p.len?p:l.len?l:g;return r&&r.pos+r.len===h.pos+h.len&&!i.calcBrokenInfo().brokenLines}return!1}
