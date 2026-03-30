// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pendingByObsoletedPack#1
// range: 183802..184589

key:"pendingByObsoletedPack",value:function(e,t){var n=0,a=0,o=this.selectPackToolkit(e).packUpdater;if(e.pendingLines&&-1!=(n=e.pendingLines.findIndex((function(e){return e.obsoleted})))){for(a=e.pendingLines.length-1;a>=0;--a)if(e.pendingLines[a].obsoleted){++a;break}o.dropPendingLines(e,null,{from:n,to:a})}if(!e.lines){var i={thisType:this.constructor?this.constructor.name:"",hostType:t.layoutName,packType:e.layoutName};e.firstLine&&(i.lineType=e.firstLine.layoutName),window.collectionKmon({type:"noPackLines",value:i}),console.error("[pendingByObsoletedPack] process error",i)}if(-1!=(n=e.lines?e.lines.findIndex((function(e){return e.obsoleted})):-1)){for(a=e.lines.length-1;a>=0;--a)if(e.lines[a].obsoleted){++a;break}o.dropLines(e,null,{from:n,to:a})}this.pendingToHost(e,t)}
