// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: init#3
// range: 4472..5257

key:"init",value:function(e){this.data=e,this.document=e.doc,this.glyphpool=e.glyphpool,this.view=e.typoinfo,this.autonum=e.autonum,this.view.updater||(this.view.updater=this),this.lookaheads=new T(d.b.lower,d.b.Crossing,!1),this.updateOnIdle=this.updateOnIdle.bind(this),this.interruptSchedulerFn=this.interruptSchedulerFn.bind(this),this.document.attachObserver(this),this.document.documentFields.attachObserver(this),this.document.footnotes.attachObserver(this),this.document.endnotes.attachObserver(this),this.document.footnoteBodys.attachObserver(this),this.document.endnoteBodys.attachObserver(this),this.data.autonum.attachObserver(this),this.data.fieldManager.attachObserver(this),this.document.viewSettings.attachObserver(this),this._disableUpdateOnIdel=m.disableUpdateOnIdel}
