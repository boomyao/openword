// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: _checkShapeLayoutNotInCell#1
// range: 342087..342518

key:"_checkShapeLayoutNotInCell",value:function(e){var t=e.updatingLine;if(this.outerUpdater.getTableLevel()<1){var n=t.viewPage.layers;if(!n)return!1;var a=t.range.begin,o=t.range.end,i=n.collectCardsByRange(a,o);t.hasLayoutNotInCell=i.some((function(e){if(!e.layoutInCell)return t.hasLayoutNotInCell=!0,!0}))}else t.hasLayoutNotInCell=t.host.hasLayoutNotInCell;return t.shapeInfos&&(t.hasLayoutNotInCell=!1),t.hasLayoutNotInCell}
