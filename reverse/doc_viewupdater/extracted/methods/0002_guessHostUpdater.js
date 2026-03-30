// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: guessHostUpdater#2
// range: 202853..203106

key:"guessHostUpdater",value:function(e){for(var t=this.selectScenePath(e.wholePathForGuess),n=this.getHostLevelByScenePath(t),a=null;n>0;--n){var o=(a=this.getHostUpdaterAt(n)).selectScopeInfo(t).host;if(d.b.containTest(o.range,e))return a}return this}
