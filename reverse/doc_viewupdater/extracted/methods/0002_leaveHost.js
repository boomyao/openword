// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: leaveHost#2
// range: 192972..193785

key:"leaveHost",value:function(e,t){this.calcTableLineHeight(e,t),this.adjustTableLineHeight(e);for(var n=t.outerRowData.cellDatas,a=e.tablecells,o=!1,i=0;i<a.length;++i){var r=a[i],s=r.cell_page;if(s&&s.lines&&s.lines.length>0){var l=s.lines[s.lines.length-1];r.isBrokenAfter=l.layoutType===S.c.TableLine&&l.isBrokenAfter||l.range.end!==n[i].end,r.isBrokenAfter&&!o&&(o=!0)}}e.isBrokenAfter=t.isBrokenAfter||o,this.updateTransposeAndDiagonals(e,t),function(e){if(!e.isBrokenBefore)for(var t=new En.a(e),n=e.tablecells,a=0;a<n.length;++a){var o=n[a];(e.isPackLast||e.isTableLast||o.merge_type===We.e.NONE)&&t.calcOffset(e.rect.height,o)}}(e),Object(En.c)(e),this.breakNextPack(e),this.mixin_DOCHostUpdater_leaveHost(e,t),t.outerStartFromScratch||this.compatWithMemento(e,t)&&!e.shapeInfos||this.pendingToUpper(e)}
