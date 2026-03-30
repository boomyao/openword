// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: acceptUpdatingLine#12
// range: 361342..361819

key:"acceptUpdatingLine",value:function(e,t){if(t.forceAccept)return!0;var n=t.updatingLine,a=n.pack;if(!a.lines.length)return!1;var o=a.packCaps.isAllowNextPack;n.isWrapTable?t.dataStatus.document.getSettings().getDontBreakWrappedTables()&&(o=!1):o=!1;if(!o){var i=a.lines[a.lines.length-1];if(i.isBrokenAfter||i.range.end<n.range.end)return!1}return!(n.card.anchorOfFootnotes&&n.card.anchorOfFootnotes.length&&e.lines[0]!==n&&e.footnotes.settled&&e.footnotes.settled.length)}
