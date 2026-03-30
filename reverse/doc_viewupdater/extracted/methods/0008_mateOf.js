// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: mateOf#8
// range: 167994..168444

key:"mateOf",value:function(e,t){var n=t.eqFieldResults;if(n){var a=t.eqIndex;if(t.hasNextZone=a<n.length-1," "==n[a].charSwitch){var o=t.eqPos+n[a].paramRanges[0].cp;return t.dataStatus.locate(o),t.limitEnd=o+n[a].paramRanges[0].ccp,++t.eqIndex,!1}return!0}var i=t.dataStatus.document.fields,r=t.dataStatus.pos,s=i.getField(r);if(!s||"EQ"!==s.type)return!1;var l=t.dataStatus.data.doc.getText(r,1);return!(s.begin<=r&&r<=s.end&&l.charCodeAt()!=z.q)}
