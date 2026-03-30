// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: useDefaultTabSize#2
// range: 34396..34658

key:"useDefaultTabSize",value:function(t,n,a){a.code=se.c,a.leadingChar="\0",a.isCustom=!1;var o=e.getDefaultTabSize(t).defaultTabSize;if(!o)return a.tabEndPos=n,!1;if(n>=0)a.tabEndPos=(Math.floor(n/o)+1)*o;else{var i=Math.trunc(n/o);n%o==0&&++i,a.tabEndPos=i*o}
