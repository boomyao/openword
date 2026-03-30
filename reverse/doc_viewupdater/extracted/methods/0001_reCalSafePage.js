// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: reCalSafePage#1
// range: 21565..21889

key:"reCalSafePage",value:function(e){var t=e.updatingPage,n=t;if(n<=0)return!1;for(var a=this.view.layout_pages;n>0;)if(this.inValidFootendnotePage(n))n--;else{if(!this.checkUpdatePage(a[n-1]))break;if(this.tryUpdatePage(this.view,n))break;n--}if(n!==t){if(n>0&&this.finished(n))return!0;e.updatingPage=n,e.from=n}return!1}
