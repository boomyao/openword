// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: makeSnippetPack#1
// range: 354441..354895

key:"makeSnippetPack",value:function(e,t,n,a){var o={parent:t,viewPage:n.viewPage,coorSystem:S.a.TextFramePage},i=new In.c(o,{compose:n.viewPage.compose,textpage:null});i.textflow=new Ln.a(0),i.coor_pos2view=_o.a.ZERO();var r=!n.lines.length,s=this.calcSnippetPackCaps(e,t,n,a,r);if(i.packCaps=s,i.rect=O.a.initByRawRect({left:s.x,top:s.y,right:s.x+s.width,bottom:s.y+s.height}),e.isBrokenBefore){var l=e.prevLine.pack;i.prevPack=l,l.nextPack=i}return i}
