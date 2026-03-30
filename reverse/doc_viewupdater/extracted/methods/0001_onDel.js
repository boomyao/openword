// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: onDel#1
// range: 402416..403002

key:"onDel",value:function(){var e=arguments.length>0&&void 0!==arguments[0]&&arguments[0];if(this.onModify(!0),this.svgNode){var t=this.svgNode;this.svgNode=null,t.parentNode&&t.parentNode.removeChild(t)}this.doRemoveRevisionSvgManager&&this.doRemoveRevisionSvgManager(),this.doRemoveCommentSvgManager&&this.doRemoveCommentSvgManager(),this.doDocumentFieldSvgNodeManager&&this.doDocumentFieldSvgNodeManager(),this.doRemoveSpellCheckSvgNodeManager&&this.doRemoveSpellCheckSvgNodeManager(),this.doRemoveControlSvgNodeManager&&this.doRemoveControlSvgNodeManager(),this.cleanRenderInfo(e)}
