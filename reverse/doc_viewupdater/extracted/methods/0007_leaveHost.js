// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: leaveHost#7
// range: 366499..367245

key:"leaveHost",value:function(e,t){e.renderInfo&&(e.renderInfo.expired=!0);var n=e.note_page;if(n.lines.length){var a=["T2B","B2T"].includes(n.textflow.corX),o=n.lines[n.lines.length-1],i=o.rect.bottom+o.after_space+o.border.after_width;if(!t.outerStartFromScratch){var r=e.parent,s=n.range,l=e.ref,p=s.pos+s.len<l.body.pos+l.body.len;if((a?n.rect.width!==i:n.rect.height!==i)||p||r.settled&&r.settled.indexOf(l)>=0){var u=On.make(r.parent,r,this.hostAgent.pageUpdater);this.hostAgent.pageUpdater.pendingToPage(u,r.getWholePath())}}a?(n.rect.updateBySize(i),e.rect.updateBySize(i),"T2B"===n.textflow.corX?n.coororigin_pos2parent={x:i,y:0}:n.coororigin_pos2parent={x:0,y:e.rect.height}):(n.rect.updateBySize(null,i),e.rect.updateBySize(null,i))}}
