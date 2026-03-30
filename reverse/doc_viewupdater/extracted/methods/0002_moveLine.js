// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: moveLine#2
// range: 420634..421430

key:"moveLine",value:function(e,t,n,a,o){var i=this,r=O.a.initByRawRect(t.rect);r.offset(-t.orgRgdxa,0);var s=ot.a.transformRect(o,r),l=[];if(n&&n.collectWrapCardsByRect(s).forEach((function(e){l.push(e)})),!l.length)return!1;var p=0,u=0,c=this.outerAgent.getUsableWidthOfPack(t.parent),g={minCardBottom:Number.MAX_SAFE_INTEGER,offset:0,line:t},h=[{left:0,right:c}];return l.some((function(e){var t=i.wrapTools[e.wrap_mode];if(!t)return!1;if((h=(h=t(h,s,e,o.clone().invert(),g)).filter((function(t){var n=Object(B.j)(E.f.MIN_SUBLINE_WIDTH);return e.wrap_mode==at.e&&(n=Object(B.j)(E.f.MIN_TIGHT_SUBLINE_WIDTH)),t.right-t.left>=n}))).length){var n=h[0];if(n.right-n.left>s.width)return u=n.left-r.left,!1}return p=g.offset,u=0,!0})),(!Object(N.d)(u,0)||!Object(N.d)(p,0))&&(t.rect.offset(u,p),!0)}
