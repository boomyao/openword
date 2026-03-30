// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dropPackOfCell#1
// range: 321916..322243

key:"dropPackOfCell",value:function(e){var t=this,n=function(n){var a=t.hostAgent.packToolkit,o=a.embedPolicy,i=a.layersPolicy,r=a.packUpdater,s=a.notesPolicy;o.reset(n),i.reset(n),s&&s.reset(e.cell_page),r.killPack(n)};e.cell_page&&(n(e.cell_page),delete e.cell_page),e.diagCell&&e.diagCell.pages.forEach((function(e){n(e)}))}
