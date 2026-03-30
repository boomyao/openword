// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: dropWithLine#3
// range: 157038..157717

key:"dropWithLine",value:function(e,t){if(!t.none&&this.layers){var n,a,o,i=0,r=0,s=this.layers,l={begin:e.range.begin,end:e.range.end},p={embeds:[],textboxs:[],childTextboxs:[]};n=s.embedShapes,a=l,o=function(n){n.outer.parent===e.parent&&(n.has_textbox?(t.all||t.textbox)&&p.textboxs.push(n):(n.isGroup&&(t.all||t.textbox)&&function e(t){t.childShapes.forEach((function(t){t.isGroup?e(t):t.has_textbox&&p.childTextboxs.push(t)}))}(n),(t.all||t.embed)&&p.embeds.push(n)))},-1!=(i=n.findIndex((function(e){return e.pos>=a.begin})))&&(-1==(r=n.slice(i).findIndex((function(e){return e.pos>=a.end})))&&(r=n.length-i),n.slice(i,i+r).forEach((function(e){o(e)}))),this.dropCards(p)}}
