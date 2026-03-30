// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dealDrawingSplitRule#1
// range: 244364..245004

key:"dealDrawingSplitRule",value:function(e,t){var n=void 0,a=e.lines[e.lines.length-1],o=this.calcSplitPos(e,t),i=o.splitType,r=o.posY;if(i==Ca){if(this.isParaLastLine(a,t))return;var s=this.dealKeepTogether(e,t,e.lines.length-1);if((n=s&&s.reflowLineKeepTogether)&&s.index<0){if(a===n)return;n=null;for(var l=0;;){var p=e.lines[l].rect.bottom;if(++l>=e.lines.length)break;if(e.lines[l].rect.top!=p){n=e.lines[l];break}}}n&&(t.updatingLineTop=r)}else if(i==wa&&!a.is_para_first){var u=this.dealKeepTogether(e,t,e.lines.length-2);if((n=u.reflowLineKeepTogether)&&u.index<0)return t.updatingLineTop=r,a;t.updatingLineTop=a.rect.top}return n}
