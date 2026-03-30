// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: guessSceneUpdater#2
// range: 272447..273035

key:"guessSceneUpdater",value:function(e){var t=this,n=e.wholePathForGuess,a=this.getHostLevelByScenePath(n[0]),o=this,i=null,r=null,s=null,l=[];for(n.slice(1).forEach((function(e){i=t.selectSceneUpdater(e,a),r=i.selectScopeInfo(e).host,a+=i.getHostLevelByScenePath(e),o=i,s=r,l.push({innerUpdater:i,innerScene:r})}));l.length;){var p=l.pop(),u=p.innerUpdater,c=p.innerScene;if(c.isContain(e)){o=u,s=c;break}}return s&&s.layoutType===S.c.SnippetScene&&(e.outdatedTable||e.end>s.outer.range.end)?(s.outer.obsoleted=x.All,e.lines.push(s.outer),o.selectOuterUpdater(s.outer).sceneUpdater):o}
