// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _updateMinAndMax#1
// range: 97587..98093

key:"_updateMinAndMax",value:function(e,t,n,a){var o=e.y,i=t.y;o>=n&&o<=a&&(this.xPtMin=Math.min(e.x,this.xPtMin),this.xPtMax=Math.max(e.x,this.xPtMax)),i>=n&&i<=a&&(this.xPtMin=Math.min(t.x,this.xPtMin),this.xPtMax=Math.max(t.x,this.xPtMax));var r=it(e,t,n),s=r.rs,l=r.xInter;s&&(this.xPtMin=Math.min(l,this.xPtMin),this.xPtMax=Math.max(l,this.xPtMax),this.throughTop=!0);var p=it(e,t,a),u=p.rs,c=p.xInter;u&&(this.xPtMin=Math.min(c,this.xPtMin),this.xPtMax=Math.max(c,this.xPtMax),this.throughBottom=!0)}
