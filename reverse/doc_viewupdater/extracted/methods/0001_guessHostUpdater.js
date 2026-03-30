// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: guessHostUpdater#1
// range: 16422..16701

key:"guessHostUpdater",value:function(e){var t=this.preferTextLine(e);return t?(e.wholePathForGuess=t.getWholePath(),this.selectPageUpdater(e.wholePathForGuess[0]).guessSceneUpdater(e).guessHostUpdater(e)):this.maxUpdatedPos&&this.maxUpdatedPos<=e.begin?this.contentUpdater:null}
