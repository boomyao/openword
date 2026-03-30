// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dealKeepTogether#1
// range: 248348..248731

key:"dealKeepTogether",value:function(e,t,n){var a=void 0,o=n,i=e.lines[o];if(!(o<0)){this.initParaBreak(i.range.begin,t);var r=this.isParaLastLine(i,t),s=i.layoutType==S.c.TableLine;if(i&&!i.isPackBroken&&!i.isWrapTable&&!s&&t.paraBreak.keepLines&&!r)for(;i;){if(i.is_para_first){a=i,i=--o>=0?e.lines[o]:null;break}i=--o>=0?e.lines[o]:null}return{reflowLineKeepTogether:a,index:o}}}
