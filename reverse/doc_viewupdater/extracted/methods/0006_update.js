// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: update#6
// range: 407877..408426

key:"update",value:function(e){var t=this.parent.offsetTopOfComments,n=this.pending;if(this.pending=null,n&&n.expired&&(this.expired=!0,n.height=null),n&&"number"==typeof n.height&&(this.height=Math.max(0,n.height)),e&&this.expired){var a={pos:e.pos,len:e.len};pi.a.dispatchEvent(pi.a.comments.COMMENTS_SHOULD_UPDATE,{key:this.key,offsetTop:t,range:a,type:"update"}),this.offsetTop=t,this.expired=!1}else t!=this.offsetTop&&(pi.a.dispatchEvent(pi.a.comments.COMMENTS_SHOULD_MOVE,{key:this.key,offsetTop:t,type:"move"}),this.offsetTop=t);this.show()}
