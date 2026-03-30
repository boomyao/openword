// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: actionCheckpoint#1
// range: 122823..123121

key:"actionCheckpoint",value:function(e,t){if(this.isDataEnd(e,t)&&!t.hasNextZone)return U.b.DataEnd;if(e.isLineBroken)return U.b.LineBroken;if(!t.getUpdatingZonePolicy()){var n=t.nextZonePolicy||this.selectZonePolicy(e,t);t.setUpdatingZonePolicy(n),t.nextZonePolicy=null}return U.b.ExpectNextZone}
