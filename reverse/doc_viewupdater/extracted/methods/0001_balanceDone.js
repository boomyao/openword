// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: balanceDone#1
// range: 296441..297249

key:"balanceDone",value:function(e,t,n){e.renderInfo&&(e.renderInfo.removed||(e.renderInfo.removed=[]));for(var a=t[0].textflow,o=a.corX,i=a.isReverseLine,r=0;r<t.length;++r){var s=t[r];if(s.range)switch(n.lastPack=s,o){case"T2B":if(i){if(s.rect.width<s.textHeight){var l=s.getTextRect();s.rect.right=s.rect.left+l.height,s.coororigin_pos2parent.x=s.rect.right}}else if(s.rect.width<s.textHeight){var p=s.getTextRect();s.rect.left=s.rect.right-p.height}break;case"B2T":if(s.rect.width<s.textHeight){var u=s.getTextRect();s.rect.right=s.rect.left+u.height}break;default:if(s.rect.height<s.textHeight){var c=s.getTextRect();s.rect.bottom=s.rect.top+c.height}}else s.renderInfo&&e.renderInfo.removed.push(s.renderInfo),n.packUpdater.killPack(s),e.mainpages.splice(e.mainpages.indexOf(s),1)}n.balanceStatus=null}
