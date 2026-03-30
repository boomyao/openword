// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: checkAfterUpdate#1
// range: 307933..308750

key:"checkAfterUpdate",value:function(e){if(!(e.lines.length>0||e.pendingLines&&e.pendingLines.length>0||e.footnotes&&e.footnotes.prevSettled&&e.footnotes.prevSettled.length||e.endnotes))return e.isBalanced?oo:eo;var t=e.section,n=t.getColumnsCount();if(n<=1||!e.range)return no;this.checkParaRule(e);var a=e.host,o=this.primeHostAgent().packToolkit.lanePolicy,i=this.viewUpdater.document.sections.getSection(t.end),r=o.getPacksInSection(a,t).indexOf(e),s=this.balanceUpdater.isSectionEnd([e],t);if(s&&(o.isFinalPackInHost(e)||a.disableBalance||o.hasFootnotes(a.mainpages)))return no;if(e.isBalanced){if(e.forceReLayout)return oo;if(r!=n-1)return no;var l=this.effectByWrap(a,e),p=Math.round(e.backupInfo.oldTextHeight)!=Math.round(e.textHeight);return s?p?l?oo:ao:no:oo}return s&&o.compatWidthNextSection(t,i)?ao:no}
