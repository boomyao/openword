// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcBodyRange#5
// range: 292435..292612

key:"calcBodyRange",value:function(e,t){var n=e.section,a=this.view.data.doc,o=a.sections.getItem(a.sections.indexOf(n)),i=o&&o.begin!=n.begin?o.end:0;return{pos:i,len:n.end-i}}
