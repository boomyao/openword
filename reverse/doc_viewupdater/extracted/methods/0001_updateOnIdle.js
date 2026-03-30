// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: updateOnIdle#1
// range: 19714..20456

key:"updateOnIdle",value:function(){var e=this;if(this._disableUpdateOnIdel)return!0;if(window.APP.data.doc.useCoreTypo)return!1;var t=this._findPendAfterIndex(0),n=void 0,a=void 0;if(void 0===t){if(this.finished())return!1;a=!0,n=this.view.pageCount}else if((n=t)>this.view.pageCount){if(this.finished())return!1;a=!0,n=this.view.pageCount}else{if(n>0&&this.finished(n))return!1;window.APP.workspace.saveSelection()}var o={from:n,to:n,updatingPage:n,updatedPages:[]};this.view.scheduling=!0;var i=this.updateUntil((function(t,o){return a?e.view.pageCount>n:e._findPendAfterIndex(n)!==n}),{updatePages:o,idle:!0});this.view.scheduling=!1;var r=!!(i&&i.length>0);return!r||(this.view.updateComponent(r,{}),function(){return e.updateOnIdle()})}
