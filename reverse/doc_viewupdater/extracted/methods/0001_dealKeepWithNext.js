// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dealKeepWithNext#1
// range: 247867..248345

key:"dealKeepWithNext",value:function(e,t,n){var a=void 0,o=void 0,i=!1,r=n;do{if(r<0)return;i=!1;var s=e.lines[r],l=this.isParaLastLine(s,t),p=s.layoutType==S.c.TableLine;if(this.initParaBreak(s.range.begin,t),!s||s.isPackBroken||!t.paraBreak.keepNext&&!s.isKeepWithNext||!l&&!p||p&&s.host.isWrapTable)break;for(;s;){if(s.is_para_first){a=s,o=r,i=!0,s=--r>=0?e.lines[r]:null;break}s=--r>=0?e.lines[r]:null}if(!s){a=null;break}}while(i);return{reflowLineKeepWithNext:a,index:o}}
