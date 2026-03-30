// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: calcBaseLinePos#1
// range: 54796..55208

key:"calcBaseLinePos",value:function(e,t,n,a){var o=0,i=n.maxAscent,r=i+n.maxDescent,s=a.height;switch(a.align){case E.b.Typo_caTop:o=i;break;case E.b.Typo_caMiddle:o=i+.5*(s-r);break;case E.b.Typo_caBottom:o=i+.8*(s-r);break;case E.b.Typo_caFixedTop:o=.2*s;break;case E.b.Typo_caFixedMiddle:o=.5*s;break;case E.b.Typo_caFixedBottom:o=.8*s;break;case E.b.Typo_caMinBottom:o=i+(s-r);break;default:o=.8*s}return o}
