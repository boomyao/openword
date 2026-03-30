// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: intersectByRange#3
// range: 326786..327051

key:"intersectByRange",value:function(e,t){var n=this,a={host:e,packs:[],wraps:[]};return e.tablecells.forEach((function(e){e.cell_page&&n.intersectPackByRange(e.cell_page,t,a),e.diagCell&&e.diagCell.pages.forEach((function(e){n.intersectPackByRange(e,t,a)}))})),a}
