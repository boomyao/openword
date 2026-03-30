// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: mateOf#14
// range: 351549..352011

key:"mateOf",value:function(e,t){var n=t.dataStatus,a=n.papx,o=this.outerUpdater.getTableLevel();if(!a.prop)return console.error("papx.prop is null"),!1;if(0===o&&a.prop.text_frame&&a.prop.text_frame.vertPos!=ka.c)return!0;if(a.prop.getPropVal("nest_level")>o){var i=n.final.specTable.getTapx(a.pos,d.b.Include,o+1);if(!i||!i.prop)return!1;if(!(!i.prop.text_frame||i.prop.type&Ro.a||Object(Mo.a)(i.prop.text_frame))||e.textflow.isTransposeCoor)return!0}return!1}
