// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: measureChars#1
// range: 28486..29273

key:"measureChars",value:function(){var t=arguments.length>0&&void 0!==arguments[0]?arguments[0]:{},n=arguments[1],a=arguments[2],o=arguments[3],i=arguments[4],r=arguments[5],s=arguments[6],l=n.chpx;if(!l.getPropVal("o_math")){var p=!1,u=0;if(!n.isHidden()&&!n.isRevisionHidden()){var c=s.getCharCode(i[a]);if(!t.bDiffSBMB||!Q.a.isFullWidthSpace(c)){var g=s.getMi(i[a]);t.bKashida||n.isComplex()||(t.bWordWrap||p||(p=!0,u=$.a.getAdjCalcFactor(t)),t.bDiffSBMB&&(t.bAppIsFELanguage||t.bUseFELayout||t.bDefaultFEFontIsCJKFont)?!t.bWordWrap&&$.a.betweenWestWriteLetters(t,n,a,o,i,r,s)?g.minWidth=Math.min(g.minWidth,t.fontArg.fontSize/u):this.adjSpaceWidthPolicyInUse.adjSpaceWidth(g,t.fontArg.fontSize):t.bWordWrap||(g.minWidth=Math.min(g.minWidth,t.fontArg.fontSize/u))),e.adjBold(t,g)}}}}
