// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: makeSnippetLine#1
// range: 353535..354172

key:"makeSnippetLine",value:function(e,t,n){var a=e.viewPage,o=e.compose,i={parent:e,viewPage:a,coorSystem:S.a.TextPage},r=new Bo.a(i,{compose:o,snippetLine:null});return r.border={left_width:0,right_width:0,before_width:0,after_width:0},r.after_space=0,r.before_space=0,r.range=new M.a(n.pos,n.pos+n.len,r),r.rect=O.a.initByRawRect({top:t.updatingLineTop,left:0,right:0,bottom:t.updatingLineTop}),r.is_para_first=!0,r.isBrokenBefore=t.prevBrokenInfo&&t.prevBrokenInfo.brokenLines&&e.lines.length<t.prevBrokenInfo.brokenLines.length,r.isBrokenBefore&&(r.prevLine=t.prevBrokenInfo.brokenLines[0]),r.relativeInfo=this.getRelativeInfo(r),r}
