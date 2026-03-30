// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: mateOf#5
// range: 128362..128633

key:"mateOf",value:function(e,t){var n=t.dataStatus.chpx.prop;if(!!!n.getPropVal("fit_text_id"))return!1;if(n.getPropVal("fit_text")<=0)return!1;if(n.getPropVal("character_scale")<=15)return!1;var a=this.fetchFitTextRange(t.dataStatus);return!(a.len<=0||a.visibleLen<=0)}
