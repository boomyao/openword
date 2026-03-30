// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: execute#3
// range: 36560..37438

key:"execute",value:function(t,n,a,o){var i=o.getProps().papx;if(!i.hasAutoNum())return!1;var r=o.pos,s=o.autoNum.getAutoNumNodeByPos(r);if(s&&o.glyphIterator.charCode!==z.n&&o.glyphIterator.charCode!==z.l&&e.isShowAutoNum({pos:o.pos,doc:o.document})){var l=void 0,p=(o.getCachedProps()||{}).props;null!=p&&(l=p[p.length-1].chpx);var u=s.format.levels[s.level].chpx,c=void 0;u&&l?(c=u.duplicate(),q.a.union(l,c)):c=u||l;var g=e.calcAutoNumText(s,i);if(0!==g.length){var h=e.calcAutoNumInfo(s,o.document,c,i,n,g,P),d=h.width,y=h.height,f=h.ascent,v=h.textPoss,k=h.renderText,m=h.overrideFontFamily,P=s.followChar===D.f?h.jcOffset:e.calcJCOffset(s,d,!1),b=e.createAutoNumLine(n,{width:d,height:y,baseline:f,length:g.length}),T=e.createAutoNum(n,b,g,P,h.followTabInfo,s.uniqueId);v&&(T.textPoss=v,T.renderText=k,T.overrideFontFamily=m),T.chpx=c,T.isBullet=23==s.nfc,n.auto_num=T}}}
