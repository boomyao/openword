// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: settledPos#3
// range: 415977..416303

key:"settledPos",value:function(e){if(!e)return 0;if(e.isFootnoteSep)return this.viewUpdater.data.doc.getSubDocRange(c.Footnote).pos;if(e.isEndnoteSep)return this.viewUpdater.data.doc.getSubDocRange(c.Endnote).pos;var t=this.primeHostAgent().packToolkit,n=t.lanePolicy;return t.packUpdater.settledPos(n.getFinalPackInHost(e))}
