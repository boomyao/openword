// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: pushView#3
// range: 448150..448570

key:"pushView",value:function(e){var t=Math.max(100,document.body.cacheDOMAttr.clientHeight);this.mixin_DOCViewUpdater_pushView(),this.typoDisablePageBreak=!1,this.typoDisableTableBreak=!1;var n=window.APP.workspace.canvasHandler.getRenderPage(),a=t;e&&(n=e.viewport||n,a=e.step||a,this.typoDisablePageBreak=!!e.disablePageBreak,this.typoDisableTableBreak=!!e.disableTableBreak),this.typoHeight=n.bottom,this.typoStep=a}
