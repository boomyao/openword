// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getHeightInfo#1
// range: 167055..167609

key:"getHeightInfo",value:function(){var e,t=0,n=0;if(this.error)t=this.errorInfo.heightInfo.height,n=this.errorInfo.heightInfo.ascent;else if(this.label&&this.label==z.q)t=this.line?this.line.baseHeight:t,n=this.line?this.line.strongAscent:n;else if(this.label){var a=this.switch.calcHeight(this);if(t=a.height,n=a.ascent,0===this.lines.length){var o=this.switchProp.metrics;t=o.height,n=o.ascent}}return e=t-n,this.heightInfo={allWeakChar:0==t,baseHeight:t,maxCharHeight:t,maxAscent:n,maxDescent:e,maxStrongAscent:n,maxStrongDescent:e},this.heightInfo}
