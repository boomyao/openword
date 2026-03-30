// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: sectionDone#2
// range: 391860..392239

key:"sectionDone",value:function(e){if(e&&e.mainpages&&e.mainpages.length&&(!e.pagePendings||!e.pagePendings.length)){var t=e.mainpages[e.mainpages.length-1];if(t.footnotes&&t.footnotes.settled&&t.footnotes.settled.length)return!1;if(t.endnotes&&t.endnotes.settled&&t.endnotes.settled.length)return!1;if(!e.getMainRange())return!0}return this.mixin_DOCViewUpdater_sectionDone(e)}
