// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dropPackOfCell#2
// range: 422947..423253

key:"dropPackOfCell",value:function(e){var t=this,n=function(e){var n=t.hostAgent.packToolkit,a=n.embedPolicy,o=n.layersPolicy,i=n.packUpdater;a.reset(e),o.reset(e),i.killPack(e)};e.cell_page?(n(e.cell_page),delete e.cell_page):e.diagCell&&(e.diagCell.pages.forEach((function(e){n(e)})),delete e.diagCell)}
