// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcVertPos_RelMargin#1
// range: 231303..232106

key:"calcVertPos_RelMargin",value:function(e,t,n){var a=0,o=n.pageCoreRectWithoutHF;switch(65535&e){case ka.f:a=o.top;break;case ka.a:a=o.bottom-t;break;case ka.b:a=o.top+(o.height-t)/2;break;case ka.d:a=n.insideIsTop?o.top:o.bottom-t;break;case ka.e:a=n.insideIsTop?o.bottom-t:o.top;break;default:a=o.top+(e?ma(e):0)}return a}},{key:"calcVertPos_RelPage",value:function(e,t,n){var a=0,o=n.pageRect;switch(65535&e){case ka.f:a=o.top;break;case ka.a:a=o.bottom-t;break;case ka.b:a=o.top+(o.height-t)/2;break;case ka.d:var i=0,r=n.section.getPageHeader2Top();i=n.viewPage.isDecorativePage?Pa:ma(r)/2,a=n.insideIsTop?i:o.height-t-i;break;case ka.e:var s=0,l=n.section.getPageFooter2Bottom();s=n.viewPage.isDecorativePage?Pa:ma(l)/2,a=n.insideIsTop?o.height-t-s:s;break;default:a=o.top+(e?ma(e):0)}return a}
