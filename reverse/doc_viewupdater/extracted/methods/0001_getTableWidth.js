// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: getTableWidth#1
// range: 400230..400558

key:"getTableWidth",value:function(){if(this.tableWidth&&this.tableWidth.expired){for(var e=this.width,t=this._prevTable;t;)e=Math.max(e,t.width),t=t._prevTable;for(var n=this._nextTable;n;)e=Math.max(e,n.width),n=n._nextTable;this.tableWidth.width=e,delete this.tableWidth.expired}return this.tableWidth&&this.tableWidth.width}
