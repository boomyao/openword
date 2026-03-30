(window.webpackJsonp=window.webpackJsonp||[]).push([["af63"], {

  "6a83":function(e,t,n) {

    "use strict";

    n.r(t),n.d(t,"defaultUpdater",(function() {

      return ji
    }

    ));

    var a=n("10b1"),o=n.n(a),i=n("6b8d"),r=n.n(i),s=n("6633"),l=n.n(s),p=n("d0d4"),u=n("89ac"),c=n("223e"),g=n("559a"),h=n.n(g),d=n("0491"),y=n("0a81"),f=n("154e");

    var v="1"===Object(f.b)("typolog"),k=Function.prototype;

    v&&(k=console.log);

    var m= {

      disableUpdateOnIdel:"1"===Object(f.b)("disableUpdateOnIdel"),disableViewCache:"1"===Object(f.b)("disableViewCache")
    }

    ,P=function() {

      function e(t,n,a,o,i) {

        r()(this,e),this.init(t,n,a,o,i)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"ITRange",base:d.g,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t,n,a,o) {

          this.mixin_ITRange_init(e,t),this.host=n,this.breakingPack=a,this.breakingLine=o
        }

      }

      , {

        key:"toString",value:function() {

          var e="unknown";

          return e=this.breakingLine?"breakingLine":this.breakingPack?"breakingPack":"rollback","lookahead("+this.begin+"--\x3e"+this.end+") at host("+this.host.layoutName+") of page("+this.host.viewPage.layout_index+") for "+e
        }

      }

      ]),e
    }

    (),b=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"freeLookahead",value:function(e) {

        }

      }

      , {

        key:"makeLookaheadOfBreakingLine",value:function(e,t,n) {

          var a=n.range.end-1;

          return k("[typo] \tMake lookahead("+a+"--\x3e"+e+") at host("+t.layoutName+" of page("+t.viewPage.layout_index+") for breakingLine"),new P(a,e,t,void 0,n)
        }

      }

      , {

        key:"makeLookaheadOfBreakingPack",value:function(e,t,n) {

          var a=n.range.pos+n.range.len;

          return k("[typo] \tMake lookahead("+a+"--\x3e"+e+") at host("+t.layoutName+") of page("+t.viewPage.layout_index+") for breakingPack"),new P(a,e,t,n)
        }

      }

      , {

        key:"makeLookaheadOfRollback",value:function(e,t,n) {

          return k("[typo] \tMake lookahead("+n+"--\x3e"+e+") at host("+t.layoutName+") of page("+t.viewPage.layout_index+") for rollback"),new P(n,e,t)
        }

      }

      ]),e
    }

    (),T=function() {

      function e() {

        r()(this,e),this.init()
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"ITToolkit",base:d.i,methodName:"init"
          }

          , {

            baseName:"ITToolkit",base:d.i,methodName:"detachNode"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function() {

          this.mixin_ITToolkit_init(d.b.upper,d.b.Crossing)
        }

      }

      , {

        key:"detachNode",value:function(e) {

          k("[typo] \tFree "+e),this.mixin_ITToolkit_detachNode(e)
        }

      }

      , {

        key:"collectResumeInfo",value:function(e,t) {

          var n=this,a=e.mate,o=null,i=null,r=null,s=[];

          Object.assign(t, {

            breakingPacks:[],breakingLines:[],rollbacks:[]
          }

          );

          var l=function(e,t,n) {

            var a=e.find((function(e) {

              return e.host==t
            }

            ));

            a?(a.range.begin=Math.min(a.range.begin,n.begin),a.range.end=Math.max(a.range.end,n.end)):e.push( {

              host:t,range: {

                begin:n.begin,end:n.end
              }

            }

            )
          }

;

          return t.implicitLines.forEach((function(e) {

            l(s,e.host,e.range)
          }

          )),this.forEachHintInRange(e.begin,e.end,(function(e) {

            return o=e._node,i=o.host,o.breakingPack?(t.breakingPacks.push(o),void l(s,i,e)):o.breakingLine?(t.breakingLines.push(o),void l(s,i,e)):void(a(i.getWholePath(),i)&&l(t.rollbacks,i,e))
          }

          ),d.b.strictIntersectTest),s.forEach((function(e) {

            (r=n.closureRollback(e.host,e.range,a))&&l(t.rollbacks,e.host,r)
          }

          )),t.rollbacks.forEach((function(e) {

            (r=n.closureRollback(e.host,e.range,a,!0))&&Object.assign(e.range,r)
          }

          )),t
        }

      }

      , {

        key:"collectResumeInfoForLocal",value:function(e,t) {

          var n=this,a=e.mate,o=e.localHost,i=null,r=null,s=null;

          Object.assign(t, {

            rollbacks:[]
          }

          );

          return this.forEachHintInRange(e.begin,e.end,(function(e) {

            var n,s,l;

            (r=e._node,i=r.host,r.breakingPack)||(r.breakingLine||a(i.getWholePath(),o)&&(n=i,s=e,(l=t.rollbacks.find((function(e) {

              return e.host==n
            }

            )))?(l.range.begin=Math.min(l.range.begin,s.begin),l.range.end=Math.max(l.range.end,s.end)):t.rollbacks.push( {

              host:n,range: {

                begin:s.begin,end:s.end
              }

            }

            )))
          }

          )),t.rollbacks.forEach((function(e) {

            (s=n.closureRollback(e.host,e.range,a,!0))&&Object.assign(e.range,s)
          }

          )),t
        }

      }

      , {

        key:"closureRollback",value:function(e,t,n) {

          for(var a=this,o=arguments.length>3&&void 0!==arguments[3]&&arguments[3],i=o,r=null,s=Object.assign( {

          }

          ,t),l=function() {

            var t=!1;

            return a.forEachHintInRange(s.begin,s.end,(function(e) {

              i?(e.begin<s.begin&&(s.begin=e.begin,t=!0),e.end>s.end&&(s.end=e.end,t=!0)):(t=!0,i=!0,s.begin=e.begin,s.end=e.end,s.end=e.end)
            }

            ),(function(t,n) {

              return r=n._node,e==r.host&&!r.breakingLine&&!r.breakingPack&&d.b.strictIntersectTest(t,n)
            }

            )),t
          }

;

          l();

          );

          return i&&s
        }

      }

      ]),e
    }

    ();

    p.a.mix(P,d.g),p.a.mix(T,d.i);

    var x= {

      All: {

        all:!0
      }

      ,None: {

        none:!0
      }

    }

    ,S=n("0d4b"),_=n("618b"),w=n("24d5"),C=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,[ {

        key:"init",value:function(e) {

          this.data=e,this.document=e.doc,this.glyphpool=e.glyphpool,this.view=e.typoinfo,this.autonum=e.autonum,this.view.updater||(this.view.updater=this),this.lookaheads=new T(d.b.lower,d.b.Crossing,!1),this.updateOnIdle=this.updateOnIdle.bind(this),this.interruptSchedulerFn=this.interruptSchedulerFn.bind(this),this.document.attachObserver(this),this.document.documentFields.attachObserver(this),this.document.footnotes.attachObserver(this),this.document.endnotes.attachObserver(this),this.document.footnoteBodys.attachObserver(this),this.document.endnoteBodys.attachObserver(this),this.data.autonum.attachObserver(this),this.data.fieldManager.attachObserver(this),this.document.viewSettings.attachObserver(this),this._disableUpdateOnIdel=m.disableUpdateOnIdel
        }

      }

      , {

        key:"clearAll",value:function(e) {

          this.resetScheduler(),this.document.detachObserver(this),this.document.documentFields.detachObserver(this),this.data.autonum.detachObserver(this),this.data.fieldManager.detachObserver(this),this.document.viewSettings.detachObserver(this),this.document.footnotes.detachObserver(this),this.document.endnotes.detachObserver(this),this.document.footnoteBodys.detachObserver(this),this.document.endnoteBodys.detachObserver(this)
        }

      }

      , {

        key:"getCurrentUsedPages",value:function() {

          return window.APP.workspace.canvasHandler.getCvsList()
        }

      }

      , {

        key:"schedulerUpdateTask",value:function() {

          var e=this,t=window.APP.scheduler,n=t.PRIORITY,a=t.taskName.user_blocking_update,o=n.UserVisiblePriority,i=a;

          t.scheduleCallback(o, {

            callback:function() {

              return e.updateOnIdle()
            }

            ,name:i,interruptFn:function() {

              return e.interruptSchedulerFn()
            }

          }

          )
        }

      }

      , {

        key:"interruptSchedulerFn",value:function() {

          return!window.APP.isPCMode()&&!window.APP.isPaginationMode()
        }

      }

      , {

        key:"resetScheduler",value:function() {

          window.APP.scheduler.reset()
        }

      }

      , {

        key:"makeViewStatus",value:function(e) {

          return {

            startIndex:e,endIndex:e+1,dataStatus:new y.a(this.data,this.data.glyphpool)
          }

        }

      }

      , {

        key:"freeViewStatus",value:function(e) {

          Object(y.b)(e.dataStatus)
        }

      }

      , {

        key:"pushView",value:function() {

          this.autonum.pull()
        }

      }

      , {

        key:"jumpTo",value:function(e,t) {

          e.updatingIndex=t,e.startIndex=Math.min(e.startIndex,t),e.lastPage=t>0?this.view.layout_pages[t-1]:null,e.sectionInfo=this.getSectionInfoAt(t),k("[typo] Jump to page "+t+" at section "+e.sectionInfo.sectionIndex)
        }

      }

      , {

        key:"getSectionInfoAt",value:function(e) {

          var t=this.document.sections,n=0,a= {

          }

;

          return 0===e?(a.section=t.getSection(0),a.isSecFirstPage=!0,a.section.getAppendPrevSection()?a.pageNum=1:(a.pageNum=a.section.getPageNumStart(),this.validPageNum(a))):(n=this.view.layout_pages[e-1],this.sectionDone(n)?this.calcSectionInfo(a,e):(a.section=n.section,a.isSecFirstPage=!1,a.pageNum=n.pageNum+1)),a.sectionIndex=t.indexOf(a.section),a
        }

      }

      , {

        key:"sectionDone",value:function(e) {

          var t=e.getMainRange();

          if(t) {

            var n=t.pos+t.len,a=this.document.concernRanges[0].pos+this.document.concernRanges[0].len;

            if(n>=e.section.end||n>=a)return!0
          }

          return!1
        }

      }

      , {

        key:"onBeforeInsertText",value:function(e,t,n,a) {

          if(!this.data.doc.useCoreTypo||this.isMobile) {

            k("[typo] on before insert, range:{"+t+", "+t+"}.");

            var o= {

              begin:t,end:t,lines:[]
            }

;

            this.guessOutdatedTableOnBeforeInsert(o)||this.guessOutdatedFrameOnBeforeInsert(o),this.pendingByOutdatedRange(o)
          }

          else this.flagByRange(t,t,(function(e) {

            e.onBeforeInsertText(t,n)
          }

          ))
        }

      }

      , {

        key:"onInsertText",value:function(e,t,n,a,o) {

          this.data.glyphpool.onInsertText(e,t,n,a),this.lookaheads.expand(t,n.length),this.view.mainPackRanges.expand(t,n.length),this.view.cellPackRanges.expand(t,n.length),this.view.textLineRanges.expand(t,n.length),this.view.tableLineRanges.expand(t,n.length),this.view.frameLineRanges.expand(t,n.length),this.view.shapeCardRanges.expand(t,n.length),this.view.embedShapeRanges.expand(t,n.length),this.view.mathCache&&this.view.mathCache.onInsertText(e,t,n,a)
        }

      }

      , {

        key:"onBeforeDeleteText",value:function(e,t,n) {

          if(!this.data.doc.useCoreTypo||this.isMobile) {

            k("[typo] on before delete, range:{"+t+", "+(t+n.length)+"}.");

            var a= {

              begin:t,end:t+n.length,lines:[]
            }

;

            this.guessOutdatedTableOnAnchorChanged(a),this.guessOutdatedTableOnBeforeDelete(a),this.guessOutdatedDocumentFieldOnBeforeDelete(a),this.pendingByOutdatedRange(a)
          }

          else this.flagByRange(t,t+n.length,(function(e) {

            e.onBeforeDeleteText(t,n)
          }

          ))
        }

      }

      , {

        key:"onDeleteText",value:function(e,t,n) {

          this.data.glyphpool.onDeleteText(e,t,n),this.lookaheads.remove(t,n.length),this.view.mainPackRanges.remove(t,n.length),this.view.cellPackRanges.remove(t,n.length),this.view.textLineRanges.remove(t,n.length),this.view.tableLineRanges.remove(t,n.length),this.view.frameLineRanges.remove(t,n.length),this.view.shapeCardRanges.remove(t,n.length),this.view.embedShapeRanges.remove(t,n.length),this.view.mathCache&&this.view.mathCache.onDeleteText(e,t,n)
        }

      }

      , {

        key:"onChpxChanged",value:function(e,t) {

          if(this.data.glyphpool.onChpxChanged(e,t),this.view.mathCache&&this.view.mathCache.onChpxChanged(e,t),!this.data.doc.useCoreTypo||this.isMobile) {

            k("[typo] on chpx changed, range:{"+t.pos+", "+(t.pos+t.len)+"}");

            var n= {

              begin:t.pos,end:t.pos+t.len,lines:[]
            }

;

            this.guessOutdatedTableOnAnchorChanged(n),this.collectAutoNumOutdatedLines(n),this.pendingByOutdatedRange(n)
          }

          else this.flagByRange(t.pos,t.pos+t.len)
        }

      }

      , {

        key:"onPapxChanged",value:function(e,t,n) {

          if(this.data.glyphpool.onPapxChanged(e,t),this.view.mathCache&&this.view.mathCache.onPapxChanged(e,t),!this.data.doc.useCoreTypo||this.isMobile) {

            k("[typo] on papx changed, range:{"+t.pos+", "+(t.pos+t.len)+"}");

            var a= {

              begin:t.pos,end:t.pos+t.len,lines:[]
            }

;

            this.guessOutdatedTableOnPapxChanged(a),this.guessOutdatedPrevLineOnPapxChanged(a),this.pendingByOutdatedRange(a)
          }

          else this.flagByRange(t.pos,t.pos+t.len)
        }

      }

      , {

        key:"onSectionxChanged",value:function(e,t) {

          this.data.doc.useCoreTypo&&!this.isMobile||(k("[typo] on section changed"),this.dropPages(this.view, {

            from:0,to:this.view.layout_pages.length
          }

          ),delete this.view.secPageCountCache,this.view.secPageCountCache=new Map)
        }

      }

      , {

        key:"onAutoNumChanged",value:function(e,t) {

          !this.data.doc.useCoreTypo||this.isMobile?(k("[typo] on before autonum changed, range:{"+t+"}"),this.pendingByOutdatedRange( {

            begin:t,end:t,lines:[]
          }

          )):this.flagByRange(t,t)
        }

      }

      , {

        key:"onBeforeFontUpdate",value:function(e,t) {

          var n=this;

          this.data.glyphpool.onFontUpdate(e,t),this.view.mathCache&&this.view.mathCache.onFontUpdate(e,t),!this.data.doc.useCoreTypo||this.isMobile?t.forEach((function(e) {

            k("[typo] on font update, range:{"+e.pos+", "+(e.pos+e.len)+"}"),n._splitRange(e).forEach((function(e) {

              n.pendingByOutdatedRange( {

                begin:e.pos,end:e.pos+e.len,lines:[]
              }

              )
            }

            ))
          }

          )):t.forEach((function(e) {

            n.flagByRange(e.pos,e.pos+e.len)
          }

          ))
        }

      }

      , {

        key:"onFontUpdate",value:function() {

        }

      }

      , {

        key:"onFieldChanged",value:function(e,t) {

          var n=t.getRange();

          !this.data.doc.useCoreTypo||this.isMobile?(k("[typo] on chpx changed, range:{"+n.pos+", "+(n.pos+n.len)+"}"),this.pendingByOutdatedField(t)):this.flagByRange(n.pos,n.pos+n.len)
        }

      }

      , {

        key:"onStyleChanged",value:function(e,t,n,a) {

          var o=this;

          !this.data.doc.useCoreTypo||this.isMobile?t.forEach((function(t) {

            o.data.glyphpool.onChpxChanged(e,t),o.pendingByOutdatedRange( {

              begin:t.pos,end:t.pos+t.len,lines:[]
            }

            )
          }

          )):t.forEach((function(t) {

            o.data.glyphpool.onChpxChanged(e,t),o.flagByRange(t.pos,t.pos+t.len)
          }

          ))
        }

      }

      , {

        key:"invalidateView",value:function(e,t) {

          if(!this.document.useCoreTypo) {

            t=t|| {

              pos:0,len:this.document.getTextSize()
            }

            ,k("[typo] invalidate view, range: {"+t.pos+", "+(t.pos+t.len)+"}");

            for(var n=0;

            n<8;

            ++n) {

              var a=this.document.getSubDocRange(n),o= {

                pos:Math.max(t.pos,a.pos),len:Math.min(t.pos+t.len,a.pos+a.len)-Math.max(t.pos,a.pos)
              }

;

              o.len>0&&this.pendingByOutdatedRange( {

                begin:o.pos,end:o.pos+o.len,lines:[]
              }

              )
            }

            this.view.pagePos=[],this.view.pageWidths=[],this.view.page_heights=[],this.view.outer_rects=[],this.view.pageCount=0,this.view.layout_pages=[]
          }

        }

      }

      , {

        key:"guessOutdatedTableOnPapxChanged",value:function(e) {

          var t=e.end,n=null;

          this.view.tableLineRanges.forEachHintInRange(t,t,(function(t) {

            (n=t._node.line).obsoleted=x.All,d.b.calcBoundary(e,t),e.outdatedTable=!0,e.lines.push(n)
          }

          ),d.b.endWithTest)
        }

      }

      , {

        key:"guessOutdatedPrevLineOnPapxChanged",value:function(e) {

          var t=e.begin;

          if(!(t<=0)) {

            var n=t-1;

            if(!(n<this.data.doc.getSubDocRange(this.data.doc.getSubDocType(t)).pos)) {

              var a=this.view.textLineRanges.findNodeContainPos(n),o=this.view.textLineRanges.findNodeContainPos(t),i=a&&a.line,r=o&&o.line;

              i&&r&&i.parent===r.parent?e.lines.push(i):i&&!r&&(e.begin=n)
            }

          }

        }

      }

      , {

        key:"guessOutdatedTableOnBeforeInsert",value:function(e) {

          var t=e.begin,n=e.end,a=!1,o=null;

          return this.view.tableLineRanges.forEachHintInRange(t,n,(function(t) {

            (o=t._node.line).obsoleted=x.All,d.b.calcBoundary(e,t),e.lines.push(o),a=!0
          }

          ),(function(e,n) {

            return n.begin===t&&n._node.line.tablecells[0].merge_type>1
          }

          )),a
        }

      }

      , {

        key:"guessOutdatedFrameOnBeforeInsert",value:function(e) {

          if(!this.view.frameLineRanges)return!1;

          var t=e.begin,n=e.end,a=!1,o=null;

          return this.view.frameLineRanges.forEachHintInRange(t,n,(function(t) {

            o=t._node.line,e.begin=Math.min(e.begin,t.begin),e.lines.push(o),a=!0
          }

          ),(function(t,n) {

            return n.end===e.begin
          }

          )),e.end=t+1,a
        }

      }

      , {

        key:"guessOutdatedTableOnBeforeDelete",value:function(e) {

          var t=e.begin,n=e.end,a=!1,o=null,i=function(e,a) {

            var o=a.end;

            return t<o&&o<=n
          }

;

          return this.view.tableLineRanges.forEachHintInRange(t,n,(function(t) {

            (o=t._node.line).obsoleted=x.All;

            var n=o.host;

            n.layoutType===S.c.TableLine&&i(0,n.range)||(d.b.calcBoundary(e,t),e.lines.push(o),a=!0)
          }

          ),i),a
        }

      }

      , {

        key:"guessOutdatedDocumentFieldOnBeforeDelete",value:function(e) {

          var t=e.begin;

          this.view.textLineRanges.mapInRange(t,t,(function(e) {

            return e._node.line
          }

          ),(function(e,n) {

            return n.end===t
          }

          )).forEach((function(e) {

            e.documentFields&&(e.isUpdateRequired=!0)
          }

          ))
        }

      }

      , {

        key:"guessOutdatedTableOnAnchorChanged",value:function(e) {

          var t=e.begin,n=e.end;

          this.view.shapeCardRanges&&this.view.shapeCardRanges.forEachHintInRange(t,n,(function(t) {

            var n=t._node;

            n.isWrap&&!n.layoutInCell&&(d.b.calcBoundary(e,n.layouter),e.lines.push(n.layouter))
          }

          ),d.b.strictContainTest)
        }

      }

      , {

        key:"collectAutoNumOutdatedLines",value:function(e) {

          var t=e.begin,n=e.end,a=this.document&&this.document.datalogics&&this.document.datalogics.final;

          if(a) {

            var o=a.getPapx(t);

            if(o&&o.prop&&o.prop.hasAutoNum()&&n>=o.pos+o.len) {

              var i,r=this.view.collectTextLines( {

                begin:o.pos,end:o.pos
              }

              );

              if(r)(i=e.lines).push.apply(i,h()(r))
            }

          }

        }

      }

      , {

        key:"pendingByOutdatedRange",value:function(e) {

          e.lines=e.lines.concat(this.view.collectTextLines(e,(function(e,t) {

            return d.b.strictIntersectTest(e,t)&&!t._node.line.isMoc
          }

          ))),(e.hostUpdater=this.guessHostUpdater(e))&&(this.makesureOutdatedInfo(e),this.pendingByOutdatedAndResumeInfo(e,this.resumeByLookaheads(e)))
        }

      }

      , {

        key:"pendingByOutdatedField",value:function(e) {

          var t=e.getRange(),n= {

            begin:t.pos,end:t.pos+t.len,lines:[]
          }

          ,a=n.lines.concat(this.view.collectTextLines(n)),o=e.host?e.host.viewPage.section:this.view.layout_pages[0].section;

          a.forEach((function(t) {

            "SECTIONPAGES"==e.getType()?t.viewPage.section===o&&n.lines.push(t):n.lines.push(t)
          }

          )),(n.hostUpdater=this.guessHostUpdater(n))&&(this.makesureOutdatedInfo(n),this.pendingByOutdatedAndResumeInfo(n,this.resumeByLookaheads(n)))
        }

      }

      , {

        key:"pendingForLocal",value:function(e) {

          var t= {

          }

;

          e.hostUpdater.pendingByRange(e.localHost,e),this.makesureOutdatedInfo(e),this.lookaheads.collectResumeInfoForLocal(e,t),this.pendingByOutdatedAndResumeInfo(e,t)
        }

      }

      , {

        key:"makesureOutdatedInfo",value:function(e) {

          var t=e.hostUpdater,n=t.sceneUpdater,a=null,o=null;

          e.mate=function(e) {

            var i=arguments.length>1&&void 0!==arguments[1]?arguments[1]:void 0;

            return(a=n.selectScenePath(e))&&a==e[e.length-1]&&(o=t.selectScopeInfo(a),!i||i==o.host)?o:null
          }

        }

      }

      , {

        key:"pendingByOutdatedAndResumeInfo",value:function(e,t) {

          var n=e.hostUpdater,a=n.pageUpdater,o=new Map;

          this.pendingByRollbacks(e,t),this.obsoleteByOutdatedInfo(o,e),this.obsoleteByBreakingLines(o,e,t),o.forEach((function(e,t) {

            n.pendingByObsoletedPack(t,e)
          }

          )),t.breakingPacks&&t.breakingPacks.forEach((function(e) {

            var t=e.host,n=e.breakingPack;

            n.lookahead&&a.selectHostUpdaterByWholePath(n.getWholePath()).pendingForUnpack(n,t)
          }

          ))
        }

      }

      , {

        key:"guessHostUpdater",value:function(e) {

          var t=this.preferTextLine(e);

          return t?(e.wholePathForGuess=t.getWholePath(),this.selectPageUpdater(e.wholePathForGuess[0]).guessSceneUpdater(e).guessHostUpdater(e)):this.maxUpdatedPos&&this.maxUpdatedPos<=e.begin?this.contentUpdater:null
        }

      }

      , {

        key:"preferTextLine",value:function(e) {

          return e.lines[0]
        }

      }

      , {

        key:"resumeByLookaheads",value:function(e) {

          var t= {

          }

;

          return this.collectImplicitResumeInfo(e,t),this.lookaheads.collectResumeInfo(e,t),t
        }

      }

      , {

        key:"collectImplicitResumeInfo",value:function(e,t) {

          var n=e.begin;

          t.implicitLines=this.view.textLineRanges.mapInRange(n,n,(function(e) {

            return e._node.line
          }

          ),(function(e,t) {

            return t._node.line.implicitLookahead&&d.b.endWithTest(e,t)
          }

          ))
        }

      }

      , {

        key:"obsoleteByOutdatedInfo",value:function(e,t) {

          var n=t.mate;

          t.lines&&t.lines.forEach((function(t) {

            var a=n(t.getWholePath());

            a&&a.line&&(a.line.obsoleted=x.All,e.set(a.pack,a.host))
          }

          ))
        }

      }

      , {

        key:"obsoleteByBreakingLines",value:function(e,t,n) {

          var a=null,o=t.mate;

          n.implicitLines&&n.implicitLines.forEach((function(t) {

            var n=o(t.getWholePath());

            n&&(n.line.obsoleted=x.All,e.set(n.pack,n.host))
          }

          )),n.breakingLines&&n.breakingLines.forEach((function(t) {

            a=t.breakingLine;

            var n=o(a.getWholePath());

            n&&(n.line.obsoleted=x.All,e.set(n.pack,n.host))
          }

          ))
        }

      }

      , {

        key:"pendingByRollbacks",value:function(e,t) {

          var n=e.mate,a=e.hostUpdater;

          t.rollbacks.forEach((function(e) {

            var t=n(e.host.getWholePath(),e.host);

            t&&a.pendingByRange(t.host,e.range)
          }

          ))
        }

      }

      , {

        key:"flagByRange",value:function(e,t,n) {

          var a= {

            begin:e,end:t
          }

;

          this.view.collectTextLines(a).forEach((function(e) {

            (e.viewPage.isDecorativePage?e.viewPage.contentPage:e.viewPage).isUpdate=!0,e.isUpdateRequired=!0,n&&n(e)
          }

          )),this.view.expired=!0
        }

      }

      , {

        key:"updatePages",value:function(e,t) {

          var n=this.updateUntil((function(e,t) {

            return e.goodPages( {

              updatePages:t
            }

            )
          }

          ),o()( {

          }

          ,t, {

            updatePages:e
          }

          )),a=!!(n&&n.length>0);

          return this.view.updateComponent(a, {

            pageNo:Math.min(e.to,this.view.pageCount-1)
          }

          ), {

            hasUpdate:a,updatedPages:n
          }

        }

      }

      , {

        key:"updateViewport",value:function() {

          var e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:window.APP.workspace.getCurrentRect(),t=this,n=arguments.length>1&&void 0!==arguments[1]?arguments[1]: {

          }

          ,a=arguments[2],i=a||this.view.getPageByView(e);

          if(!i)return {

            hasUpdate:!1
          }

;

          var r=this.updateUntil((function(a,i) {

            var r=a.goodPages(o()( {

            }

            ,n, {

              updatePages:i
            }

            ));

            return t.finished()||t.view.getPageByView(e)?r:(i.to++,i.updatingPage++,!1)
          }

          ),o()( {

          }

          ,n, {

            viewport:e,updatePages:i
          }

          )),s=!!(r&&r.length>0);

          this.view.updateComponent(s, {

          }

          );

          var l=this.view.getPageByView(e);

          return l&&i.to!==l.to&&(l.updatedPages=i.updatedPages||[],this.updateViewport(e,n,l)), {

            hasUpdate:s,updatedPages:r
          }

        }

      }

      , {

        key:"updateToPosition",value:function(e,t) {

          var n=window.APP.workspace.getCurrentTypoRect(),a=this.view.getPageByView(n);

          if(a) {

            var i=this.updateUntil((function(t,n) {

              return t.goodPages( {

                updatePages:n
              }

              )&&t.goodPosition(e, {

                updatePages:n
              }

              )
            }

            ),o()( {

            }

            ,t, {

              viewport:n,updatePages:a
            }

            )),r=!!(i&&i.length>0);

            return this.view.updateComponent(r, {

              pos:e
            }

            ),r
          }

        }

      }

      , {

        key:"updateRange",value:function(e,t) {

          try {

            return this.updateToPosition(Math.max(0,e.begin,e.end-1),t|| {

            }

            )
          }

          catch(e) {

            return console.error(e),!1
          }

        }

      }

      , {

        key:"disableUpdateOnIdel",value:function() {

          this._disableUpdateOnIdel=!0
        }

      }

      , {

        key:"enableUpdateOnIdel",value:function() {

          this._disableUpdateOnIdel=!1
        }

      }

      , {

        key:"updateOnIdle",value:function() {

          var e=this;

          if(this._disableUpdateOnIdel)return!0;

          if(window.APP.data.doc.useCoreTypo)return!1;

          var t=this._findPendAfterIndex(0),n=void 0,a=void 0;

          if(void 0===t) {

            if(this.finished())return!1;

            a=!0,n=this.view.pageCount
          }

          else if((n=t)>this.view.pageCount) {

            if(this.finished())return!1;

            a=!0,n=this.view.pageCount
          }

          else {

            if(n>0&&this.finished(n))return!1;

            window.APP.workspace.saveSelection()
          }

          var o= {

            from:n,to:n,updatingPage:n,updatedPages:[]
          }

;

          this.view.scheduling=!0;

          var i=this.updateUntil((function(t,o) {

            return a?e.view.pageCount>n:e._findPendAfterIndex(n)!==n
          }

          ), {

            updatePages:o,idle:!0
          }

          );

          this.view.scheduling=!1;

          var r=!!(i&&i.length>0);

          return!r||(this.view.updateComponent(r, {

          }

          ),function() {

            return e.updateOnIdle()
          }

          )
        }

      }

      , {

        key:"updateByPages",value:function(e) {

          for(var t=this.view,n=e.updatingPage,a=e.from,o=e.to,i=e.updatedPages,r="number"==typeof n?n+1:a;

          r<=o;

          r++)if(!i||!i.includes(r)) {

            var s=t.layout_pages[r];

            if(r>0&&this.finished(r>t.pageCount?t.pageCount:r))return this.queryRange(),!0;

            if(s&&this.checkUpdatePage(s))return e.updatingPage=r,!1;

            if(!(r<t.pageCount))return e.updatingPage=t.pageCount,!1
          }

          return!0
        }

      }

      , {

        key:"queryRange",value:function() {

          var e=this.document.subdocs[c.MainText],t=this.document.concernRanges[0];

          if(this.data.glyphpool.isQuerying||e.getTextSize()<=t.len)return!1;

          this.data.api.queryRangeAsync( {

            gcpCurrent:t.len,length:Math.min(5e3,e.getTextSize()-t.len)
          }

          )
        }

      }

      , {

        key:"goodPage",value:function(e) {

          return e&&!e.expired()
        }

      }

      , {

        key:"inValidFootendnotePage",value:function(e) {

          var t=this.view.layout_pages[e-1];

          return!t.mainpages.some((function(e) {

            return e.footnotes||e.endnotes
          }

          ))&&!t.range
        }

      }

      , {

        key:"goodPages",value:function() {

          var e=arguments.length>0&&void 0!==arguments[0]?arguments[0]: {

          }

          ,t=e.updatePages;

          t.updatedPages=t.updatedPages||[];

          var n=this.updateByPages(t);

          return n||(n=this.reCalSafePage(t)),n
        }

      }

      , {

        key:"reCalSafePage",value:function(e) {

          var t=e.updatingPage,n=t;

          if(n<=0)return!1;

          for(var a=this.view.layout_pages;

          n>0;

          )if(this.inValidFootendnotePage(n))n--;

          else {

            if(!this.checkUpdatePage(a[n-1]))break;

            if(this.tryUpdatePage(this.view,n))break;

            n--
          }

          if(n!==t) {

            if(n>0&&this.finished(n))return!0;

            e.updatingPage=n,e.from=n
          }

          return!1
        }

      }

      , {

        key:"goodViewport",value:function(e) {

          if(this.data.doc.useCoreTypo) {

            var t=this.view,n=t.pageCount;

            if(n) {

              var a=t.outer_rects[n-1],o=e.bottom;

              if(a&&a.top+a.height>=o)return!0
            }

            return this.finished()
          }

          var i=this.view.getPageByView(e);

          if(i)return this.updateByPages(i)
        }

      }

      , {

        key:"checkUpdatePage",value:function(e,t) {

          return e.expired()
        }

      }

      , {

        key:"tryUpdatePage",value:function(e,t) {

          return!1
        }

      }

      , {

        key:"_findPendAfterIndex",value:function(e) {

          for(var t=e,n=this.view.layout_pages[t];

          n&&!this.checkUpdatePage(n)&&!n.isPageBroken;

          )t++,n=this.view.layout_pages[t];

          if(n)return t
        }

      }

      , {

        key:"goodPosition",value:function(e,t) {

          var n=t.updatePages,a=window.APP.data.doc.getSubDocRange(c.MainText),o=e===a.pos+a.len?e-1:e,i=this.view.textLineRanges.findNodeContainPos(o);

          i||this.view.tableLineRanges.forEachHintInRange(o,o,(function(e) {

            if(!e._node.line.isBrokenAfter)return i=e._node,!0
          }

          ),(function(e,t) {

            return t.begin<=o&&o<t.end
          }

          ));

          var r=i&&i.line,s=void 0;

          if(r&&!r.isMoc) {

            var l=r.viewPage.layout_index,p=r.viewPage;

            if(!this.checkUpdatePage(p))return!0;

            s=l
          }

          else {

            var u=this._findPendAfterIndex(0);

            if(void 0!==u) {

              var g=n.to,h=window.APP.data.typoinfo.layout_pages[g];

              if(h&&h.range&&e>=h.range.pos+h.range.len)s=this._findPendAfterIndex(g);

              void 0===s&&(s=u)
            }

            else {

              if("number"==typeof n.updatingPage&&n.updatingPage>0&&this.finished(n.updatingPage))return!0;

              s=this.view.pageCount
            }

          }

          return void 0===s||(!!(s>0&&this.finished(s))||(n.from=s,n.to=s,n.updatingPage=s,n.updatedPages=[],this.reCalSafePage(n)))
        }

      }

      , {

        key:"updateToPosInContext",value:function(e,t) {

          if(e.selection.selContext.isInComment()&&this.commentUpdater)return this.commentUpdater.updateToPosition(t);

          var n=e.doc.getSubDocType(t);

          if(n!=c.HeaderFooter&&n!=c.TextboxInHF||!e.selection.selContext.isInHeaderFooter)return t>window.APP.data.doc.getDocMaxSize()?(console.error("大哥怎么会超出范围的？"+JSON.stringify(window.APP.data.doc.concernRanges)+"， gcp: "+t),!1):this.updateToPosition(t);

          var a=e.selection.selContext.nLayoutIndex;

          if(window.APP.isMultiPageMode) {

            var o=this.view.getPageByView(window.APP.workspace.getCurrentTypoRect());

            if(o)return this.updatePages( {

              from:Math.min(a,o.from),to:Math.max(a,o.to)
            }

            )
          }

          return this.updatePages( {

            from:a,to:a
          }

          )
        }

      }

      , {

        key:"onShowParaMarksChanged",value:function() {

          return this.onSettingsChanged()
        }

      }

      , {

        key:"onShowHiddenTextChanged",value:function() {

          return this.onSettingsChanged()
        }

      }

      , {

        key:"onRevisionsViewChanged",value:function() {

          return this.onSettingsChanged()
        }

      }

      , {

        key:"onRevisionsModeChanged",value:function() {

          return this.onSettingsChanged()
        }

      }

      , {

        key:"onRevisionsShowMarkupChanged",value:function() {

          return window.APP.editor.viewSettings.core.getRevisionsMode()===_.b?this.onSettingsChanged():(this.view.layout_pages.forEach((function(e) {

            e.isUpdate=!0
          }

          )),this.view.textLineRanges.forEachNode((function(e) {

            return e.line.isUpdateRequired=!0,!1
          }

          )),this.view.mathCache&&this.view.mathCache.onSettingsChanged(),!0)
        }

      }

      , {

        key:"onSettingsChanged",value:function() {

          this.glyphpool.onSettingsChanged(),this.view.mathCache&&this.view.mathCache.onSettingsChanged()
        }

      }

      , {

        key:"clearLayoutPage2Canvas",value:function(e) {

          var t=window.APP.workspace.canvasHandler.layoutPage2Canvas;

          if(t)for(var n=0;

          n<e.length;

          n++) {

            var a=e[n];

            t.has(a)&&t.delete(a)
          }

        }

      }

      , {

        key:"validPageNum",value:function(e) {

          var t=e.section.getMarkType();

          (t==w.b&&e.pageNum%2!=0||t==w.e&&e.pageNum%2==0)&&e.pageNum++
        }

      }

      , {

        key:"_splitRange",value:function(e,t) {

          for(var n=t||this.data.doc,a=[],o=e.pos+e.len,i=e.pos,r=-1;

          i<o;

          ) {

            var s=n.getSubDocType(i);

            if(-1==s)break;

            if(s!=r) {

              r=s;

              var l=n.getSubDocRange(s);

              if(o<=l.pos+l.len) {

                a.push( {

                  pos:i,len:o-i
                }

                );

                break
              }

              var p=l.pos+l.len-i;

              a.push( {

                pos:i,len:p
              }

              ),i+=p
            }

            else++i
          }

          return a
        }

      }

      , {

        key:"rollbackRanges",get:function() {

          return console.error("use lookaheads instead"),null
        }

      }

      ]),e
    }

    (),L=n("134e"),I=n.n(L),B=n("3254"),O=n("4e76"),R=n("0274"),M=n("aa25"),U=n("3ae5"),A=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"execute",value:function(e,t,n,a) {

          var o=a.getUnRevHidenPapx();

          o.isDiffOrigin&&(t.unRevHidenProp=o.prop),t.first_line_indent=o.prop.first_line_indent,t.before_indent=o.prop.before_indent,t.after_indent=o.prop.after_indent
        }

      }

      , {

        key:"updateRectByIndent",value:function(e,t,n) {

          if(!t.isExclusive) {

            var a=window.APP.isMobileMode(),o=n.papx.prop.getPropVal("bidi"),i=o?!e.isRightSplit:!e.isLeftSplit,r=o?!e.isLeftSplit:!e.isRightSplit;

            if(e.beforeIndent=0,e.afterIndent=0,i) {

              var s=a?Math.max(e.before_indent,0):e.before_indent;

              o?e.rect.right-=s:e.rect.left+=s,e.beforeIndent=s
            }

            if(r) {

              var l=a?Math.max(e.after_indent,0):e.after_indent;

              o?e.rect.left+=l:e.rect.right-=l,e.afterIndent=l
            }

            var p=(o?!e.isRightSplit:!e.isLeftSplit)||e.first_line_indent>0?e.first_line_indent:0;

            if(e.hangIndent=0,t.isFirstLineInPara?p>0?(t.isOMathPara||(o?e.rect.right-=p:e.rect.left+=p),e.hangIndent=p):p<0&&t.isOMathPara&&(o?e.rect.right+=p:e.rect.left-=p,e.hangIndent=p):p<0&&(o?e.rect.right+=p:e.rect.left-=p,e.hangIndent=p),e.auto_num) {

              var u=n.getProps().papx;

              if(u.min_text_width) {

                var c=u.min_text_width,g=e.textEnd()-e.textStart();

                c>g&&(e.auto_num.jcOffset-=c-g)
              }

            }

          }

        }

      }

      ]),e
    }

    (),E=n("6c32"),N=n("f9c9");

    var F,H=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"adjustMargin",value:function(e,t,n) {

          if(!e.isSubLine) {

            var a=t.gridMode;

            if(E.d.Typo_GridMode_LineOnly!=a&&E.d.Typo_GridMode_None!=a)if(n.papx.prop.getPropVal("adjust_right_indent")) {

              var o=Object(B.f)(e.rect.width),i=function(e) {

                var t=e.pos;

                return e.document.sections.getSection(t).getSrcGridWidth()+e.document.defFontSize()
              }

              (n),r=210/i*.01,s=Math.ceil(parseInt(o/i+r)*i);

              if(E.d.Typo_GridMode_CharAndLine==a) {

                var l=function(e) {

                  if(!e)return null;

                  var t=e.getPropVal("first_line_indent_chars");

                  return t? {

                    isAbs:!1,val:t
                  }

                  : {

                    isAbs:!0,val:e.getPropVal("first_line_indent_abs")
                  }

                }

                (n.papx.prop),p=n.document.defFontSize();

                if(Object(N.d)(o,s)&&t.isFirstLineInPara&&l&&!l.isAbs&&0!=l.val&&i<p)return;

                s++
              }

              e.rect.updateByWidth(Object(B.j)(s))
            }

          }

        }

      }

      ]),e
    }

    (),D=n("3a62"),W=n("d6f9"),j=n("aa0a"),G=n("775e"),V=n("8167"),z=n("eba9"),Z=n("6ce1"),X=n("c71e"),q=n("7c28"),J=n("c4db"),K=n("9f1c"),Y=n("4a1f"),Q=n("244b"),$=n("0c7b"),ee=(F=void 0,function(e) {

      return e&&(F=e),F
    }

    ),te=function() {

      function e() {

        if(r()(this,e),ee())return ee();

        this.adjSpaceWidthPolicy= {

          normal: {

            adjSpaceWidth:function(e,t) {

              e.setFixedWidth(t/2)
            }

          }

          ,contentNode: {

            adjSpaceWidth:function(e,t) {

            }

          }

        }

        ,this.setAdjSpaceWidthPolicyInUse("normal"),ee(this)
      }

      return l()(e,[ {

        key:"setAdjSpaceWidthPolicyInUse",value:function(e) {

          switch(e) {

            case"normal":this.adjSpaceWidthPolicyInUse=this.adjSpaceWidthPolicy.normal;

            break;

            case"contentNode":this.adjSpaceWidthPolicyInUse=this.adjSpaceWidthPolicy.contentNode;

            break;

            default:this.adjSpaceWidthPolicyInUse=this.adjSpaceWidthPolicy.normal
          }

        }

      }

      , {

        key:"measureChars",value:function() {

          var t=arguments.length>0&&void 0!==arguments[0]?arguments[0]: {

          }

          ,n=arguments[1],a=arguments[2],o=arguments[3],i=arguments[4],r=arguments[5],s=arguments[6],l=n.chpx;

          if(!l.getPropVal("o_math")) {

            var p=!1,u=0;

            if(!n.isHidden()&&!n.isRevisionHidden()) {

              var c=s.getCharCode(i[a]);

              if(!t.bDiffSBMB||!Q.a.isFullWidthSpace(c)) {

                var g=s.getMi(i[a]);

                t.bKashida||n.isComplex()||(t.bWordWrap||p||(p=!0,u=$.a.getAdjCalcFactor(t)),t.bDiffSBMB&&(t.bAppIsFELanguage||t.bUseFELayout||t.bDefaultFEFontIsCJKFont)?!t.bWordWrap&&$.a.betweenWestWriteLetters(t,n,a,o,i,r,s)?g.minWidth=Math.min(g.minWidth,t.fontArg.fontSize/u):this.adjSpaceWidthPolicyInUse.adjSpaceWidth(g,t.fontArg.fontSize):t.bWordWrap||(g.minWidth=Math.min(g.minWidth,t.fontArg.fontSize/u))),e.adjBold(t,g)
              }

            }

          }

        }

      }

      ],[ {

        key:"adjBold",value:function(e,t) {

          if(!e.bBoldAdjustment)return!1;

          var n=.00198*e.fontArg.fontSize;

          return t.addWidth(n),!0
        }

      }

      , {

        key:"adjustSpaceWidth",value:function() {

          var e=arguments.length>0&&void 0!==arguments[0]?arguments[0]: {

          }

          ,t=arguments[1],n=arguments[2],a=arguments[3],o=arguments[4];

          if(!e.bDiffSBMB||!Q.a.isFullWidthSpace(n))if(e.bKashida)this.adjBold(e,t);

          else {

            var i=0;

            e.bWordWrap||(i=$.a.getAdjCalcFactor(e)),e.bDiffSBMB&&(e.bAppIsFELanguage||e.bUseFELayout||e.bDefaultFEFontIsCJKFont)?!e.bWordWrap&&$.a.betweenWestWriteLetters2(a,o)?t.minWidth=Math.min(t.minWidth,e.fontArg.fontSize/i):t.setFixedWidth(e.fontArg.fontSize/2):e.bWordWrap||(t.minWidth=Math.min(t.minWidth,e.fontArg.fontSize/i)),this.adjBold(e,t)
          }

        }

      }

      ]),e
    }

    (),ne=n("912c"),ae=n("7eda"),oe=n.n(ae),ie=n("5689"),re=n.n(ie),se=n("8415"),le=n("37e5"),pe=Number.MIN_SAFE_INTEGER,ue=function() {

      return window.APP.isMobileMode()||window.APP.isWebMode()
    }

    ,ce=Object(B.j)(31500),ge=function() {

      function e(t) {

        r()(this,e),this.tabStopGetter=t
      }

      return l()(e,[ {

        key:"execute",value:function(e,t,n) {

          var a=!1,o=!1,i= {

          }

          ,r=n.getProps(),s=r.chpx,l=r.papx,p=e.charPos,u=(t.before_indent,s.getPropVal("p_tab_alignment")),c=s.getPropVal("p_tab_leader"),g=s.getPropVal("p_tab_relative_to");

          e.thisGlyphIterator.glyphGroup.tabPos=p;

          var h=e.thisGlyphIterator.glyphBuff,d=h.getMi(e.thisGlyphIterator.position);

          d&&d.setFixedWidth(0);

          var y=void 0;

          switch(u) {

            case 2:if(a=(y=this.tabStopGetter.updateHFTabCaps(e,t,p,u,c,g,i,o)).bRet,o=y.multiCenter,!a)return o;

            break;

            case 3:a=(y=this.tabStopGetter.updateHFTabCaps(e,t,p,u,c,g,i)).bRet,o=y.multiCenter;

            break;

            case 1:if(!(p<0&&0===g))return!(e.ccp>1&&0!==p);

            a=(y=this.tabStopGetter.updateHFTabCaps(e,t,p,u,c,g,i)).bRet,o=y.multiCenter
          }

          if(!a&&!this.tabStopGetter.updateTabCaps(e,t,p,l,i))return!1;

          var f=Math.max(i.tabEndPos,p);

          if(e.charPos<e.textEnd) {

            if(i.isCustom)f>e.textEnd&&(t.isTabExceed=!0,e.xSpaceEnd=e.textEnd=this.adjustTextLineEnd(e.textEnd));

            else if(f>e.textEnd) {

              if(e.ccp>0)return f=0,!1;

              f=e.textEnd
            }

          }

          else {

            if(!t.isTabExceed)return 3===u;

            if(f>e.textEnd&&e.ccp>0)return f=0,!1
          }

          switch(e.lastTabPos=e.charPos,e.curTabPos=f,e.firstDecimalPos=pe,i.code) {

            case se.c:(d=h.getMi(e.thisGlyphIterator.position))&&d.setFixedWidth(f-p),e.charPos=f,e.lastTabGlyph=null;

            break;

            case se.d:case se.a:case se.b:e.lastTabGlyph=e.thisGlyphIterator.clone(),e.lastTabCaps=i
          }

          i.leadingChar&&"\0"!=i.leadingChar?e.thisGlyphIterator.setCharCode(i.leadingChar.charCodeAt(0)<<8|z.F):e.thisGlyphIterator.setCharCode(z.F);

          var v=this.adjustTextLineEnd(e.textEnd);

          if(e.textEnd!==v&&f>=e.textEnd) {

            if(i.isCustom)return!t.isTabExceed&&(t.isTabExceed=!0,e.textEnd=v,!0);

            if(e.charPos>e.textEnd&&e.ccp>0)return!1
          }

          return!0
        }

      }

      , {

        key:"adjustTextLineEnd",value:function(e) {

          return ue()?e:ce
        }

      }

      , {

        key:"updateHFTabCaps",value:function(e,t,n,a,o,i,r,s) {

          return!1
        }

      }

      , {

        key:"getDefaultTabSize",value:function(e) {

          var t=0;

          if(e) {

            var n=e.getSettings();

            t=n&&n.getDefaultTabSize()
          }

          return t<0&&(t=Object(B.j)(500)),t
        }

      }

      , {

        key:"useDefaultTabSize",value:function(e,t,n) {

          n.code=se.c,n.leadingChar="\0",n.isCustom=!1;

          var a=this.getDefaultTabSize();

          if(a)if(t>=0)n.tabEndPos=(t/a+1)*a;

          else {

            var o=t/a;

            t%a==0&&++o,n.tabEndPos=o*a
          }

          else n.tabEndPos=t
        }

      }

      , {

        key:"useAbsFirstIndentValue",value:function(e,t) {

          t.tabEndPos=e,t.code=se.c,t.leadingChar="\0"
        }

      }

      , {

        key:"setDecimalTabContext",value:function(e) {

          return!(!e.lastTabGlyph||e.lastTabCaps.code!==se.b||e.firstDecimalPos!==pe)&&(e.firstDecimalPos=e.charPos,!0)
        }

      }

      , {

        key:"updateTabGlyph",value:function(e) {

          var t=function(e) {

            return Object(B.j)(Math.floor(Object(B.f)(e)))
          }

;

          if(e.lastTabGlyph) {

            var n=e.lastTabCaps.tabEndPos-e.lastTabPos,a=Math.max(0,t(e.textEnd-e.charPos)),o=t(e.charPos)-e.lastTabPos;

            switch(e.lastTabCaps.code) {

              case se.a:n=Math.min(a,Math.max(0,n-(o>>1)));

              break;

              case se.d:n=Math.max(0,n-o);

              break;

              case se.b:e.firstDecimalPos!==pe?o=e.firstDecimalPos-e.lastTabPos:(a=Math.max(0,t(e.textEnd-e.charPos)),o=t(e.charPos-e.lastTabPos)),n=Math.min(a,Math.max(0,n-o))
            }

            n<0&&(n=0);

            var i=e.lastTabGlyph.glyphBuff.getMi(e.lastTabGlyph.position);

            return i.setFixedWidth(n),i.shared&&delete(i=i.clone()).shared,i.leadingChar=e.lastTabCaps.leadingChar,e.lastTabGlyph.typomi=i.clone(),e.lastTabGlyph.typomi.setFixedWidth(n),e.charPos+=n,e.lastTabGlyph=null,!0
          }

          return!1
        }

      }

      ]),e
    }

    (),he=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"updateTabCaps",value:function(t,n,a,o,i) {

          var r=n.view.data.doc,s=r.getListTable(),l=o.getListInfoIndex(),p=s.getList(l);

          if(!p.good())return e.useDefaultTabSize(r,a,i);

          var u=o.getListLevel(),c=p.getLevel(u);

          if(c.good()&&c.getWord6())return i.isCustom=!1,i.code=se.c,i.leadingChar="\0",i.tabEndPos=Math.max(n.getTextBeforeIndentEx()+c.getDxaIndent(),a+c.getDxaSpace()),!0;

          var g=o.updateTabCaps(a,i,!0),h=n.hangIndent<0;

          if(g&&h) {

            var d=n.rect.x-n.hangIndent;

            i.tabEndPos>d&&d>n.rect.x&&(i.tabEndPos=d)
          }

          if(!g) {

            e.useDefaultTabSize(r,a,i);

            var y=n.first_line_indent;

            y<0&&(y=n.rect.x-y)>n.rect.x&&y<=i.tabEndPos&&e.useAbsFirstIndentValue(y,i)
          }

          return!0
        }

      }

      , {

        key:"getDefaultTabSize",value:function(e) {

          var t=0,n=!0;

          if(e) {

            var a=e.getSettings();

            a&&(t=Object(B.j)(a.getDefaultTabSize()))
          }

          return t<=0&&(t=28,n=!1), {

            defaultTabSize:t,state:n
          }

        }

      }

      , {

        key:"useDefaultTabSize",value:function(t,n,a) {

          a.code=se.c,a.leadingChar="\0",a.isCustom=!1;

          var o=e.getDefaultTabSize(t).defaultTabSize;

          if(!o)return a.tabEndPos=n,!1;

          if(n>=0)a.tabEndPos=(Math.floor(n/o)+1)*o;

          else {

            var i=Math.trunc(n/o);

            n%o==0&&++i,a.tabEndPos=i*o
          }

          return!0
        }

      }

      , {

        key:"useAbsFirstIndentValue",value:function(e,t) {

          t.tabEndPos=e,t.code=se.c,t.leadingChar="\0"
        }

      }

      ]),e
    }

    (),de=function(e) {

      function t() {

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this))
      }

      return re()(t,e),l()(t,null,[ {

        key:"updateHFTabCaps",value:function(e,t,n,a,o,i,r,s) {

          var l=0,p=s,u=t.rect.width,c=t.after_indent,g=t.before_indent,h=t.first_line_indent,d=t.is_para_first;

          switch(a) {

            case 2:if(d)l=1===i?(u+c+Math.abs(h))/2+g:(u+g+Math.max(0,h)+c)/2;

            else {

              var y=h>0?0:h;

              l=1===i?(u+c)/2+g+Math.abs(y):(u+g+Math.abs(y)+c)/2
            }

            break;

            case 3:if(d)l=u+g+Math.max(0,h)+Math.min(0,c);

            else {

              var f=h>0?0:h;

              l=u+g+Math.abs(f)+Math.min(0,c)
            }

            l=Math.min(l,e.textEnd);

            break;

            case 1:l=0
          }

          if(n<l) {

            r.tabEndPos=l;

            var v=Object(le.a)(o);

            switch(v&&(r.leadingChar=v),a) {

              case 1:r.code=se.c;

              break;

              case 2:r.code=se.a;

              break;

              case 3:r.code=se.d
            }

            return r.isCustom=!1, {

              bRet:!0,multiCenter:p
            }

          }

          if(p&&2===a&&(255&e.lastGlyphIterator.charCode)===z.F&&e.lastTabCaps.code===se.a) {

            var k=e.lastTapCaps.tabEndPos-e.lastTabPos,m=Math.max(0,e.textEnd-e.charPos),P=e.charPos-e.lastTabPos;

            p=n-(k=Math.min(m,Math.max(0,k-(P>>1))))<l
          }

          return {

            bRet:!1,multiCenter:p
          }

        }

      }

      , {

        key:"updateTabCaps",value:function(e,t,n,a,o) {

          var i=a.getTabCapsInfo(n),r=i.bRet,s=i.code,l=i.tabEndPos,p=i.leadingChar,u=i.isCustom;

          o.code=s||se.c,o.tabEndPos=l,o.leadingChar=p,o.isCustom=u;

          var c=t.is_para_first||e.isFirstLineInPara,g=t.first_line_indent,h=t.before_indent,d=t.view.data.doc;

          if(r) {

            if(c) {

              var y=g;

              y<0&&(y=h-y)>n&&y<o.tabEndPos&&he.useAbsFirstIndentValue(y,o)
            }

          }

          else {

            if(c) {

              var f=g;

              if(f<0&&(f=h-f)>n)return he.useAbsFirstIndentValue(f,o),!0
            }

            he.useDefaultTabSize(d,n,o)
          }

          return ue()&&o.tabEndPos>e.textEnd&&(o.tabEndPos=e.textEnd),!0
        }

      }

      ]),t
    }

    (he),ye=X.d.DOCCharTypeFastDetecter;

    function fe(e,t,n) {

      for(var a=t,o=n-1,i=void 0;

      o>a;

      )i=e[a],e[a]=e[o],e[o]=i,++a,--o
    }

    var ve,ke=[61693,61694],me=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"execute",value:function(t,n,a,o) {

          var i=o.getProps().papx;

          if(!i.hasAutoNum())return!1;

          var r=o.pos,s=o.autoNum.getAutoNumNodeByPos(r);

          if(s&&o.glyphIterator.charCode!==z.n&&o.glyphIterator.charCode!==z.l&&e.isShowAutoNum( {

            pos:o.pos,doc:o.document
          }

          )) {

            var l=void 0,p=(o.getCachedProps()|| {

            }

            ).props;

            null!=p&&(l=p[p.length-1].chpx);

            var u=s.format.levels[s.level].chpx,c=void 0;

            u&&l?(c=u.duplicate(),q.a.union(l,c)):c=u||l;

            var g=e.calcAutoNumText(s,i);

            if(0!==g.length) {

              var h=e.calcAutoNumInfo(s,o.document,c,i,n,g,P),d=h.width,y=h.height,f=h.ascent,v=h.textPoss,k=h.renderText,m=h.overrideFontFamily,P=s.followChar===D.f?h.jcOffset:e.calcJCOffset(s,d,!1),b=e.createAutoNumLine(n, {

                width:d,height:y,baseline:f,length:g.length
              }

              ),T=e.createAutoNum(n,b,g,P,h.followTabInfo,s.uniqueId);

              v&&(T.textPoss=v,T.renderText=k,T.overrideFontFamily=m),T.chpx=c,T.isBullet=23==s.nfc,n.auto_num=T
            }

          }

        }

      }

      , {

        key:"calcJCOffset",value:function(e,t) {

          var n=arguments.length>2&&void 0!==arguments[2]&&arguments[2],a=n?0:e.justifyCode,o=0,i=Object(B.j)(Math.floor(Object(B.f)(t)));

          switch(a) {

            case 2:o=-i;

            break;

            case 1:o=-(i>>1)
          }

          return o
        }

      }

      , {

        key:"getFontIndex",value:function(e,t) {

          var n=void 0;

          switch(e.charClass) {

            case X.a.CC_FarEast:n=t.getPropVal("font_name_asia_east");

            break;

            case X.a.CC_Ascii:n=t.getPropVal("font_name_ascii");

            break;

            case X.a.CC_Shared:var a=t.getPropVal("share_hint");

            a===Z.c?n=t.getPropVal("font_name_asia_east"):a===Z.a?n=t.getPropVal("font_name_complex"):a===Z.b&&(n=t.getPropVal("font_name_ftcbi"));

            break;

            case X.a.CC_NoFarEast:n=t.getPropVal("font_name_complex");

            break;

            case X.a.CC_Complex:n=t.getPropVal("font_name_ftcbi");

            break;

            default:n=t.getPropVal("font_name_ascii")
          }

          return n
        }

      }

      , {

        key:"calcAutoNumInfo",value:function(t,n,a,o,i,r) {

          var s=this,l=t.followChar,p=a.getPropVal("font_size_normal")||a.getPropVal("font_size_cs"),u=p&&Object(B.j)(parseInt(p))||14,c=23!==t.nfc&&a.getPropVal("bold")?"bold":"",g=23!==t.nfc&&a.getPropVal("italic")?"italic":"",h=a.getPropVal("font_color")||"#000",d="",y="",f=void 0,v= {

            fontFamily:d,fontSize:u,fontWeight:c,fontStyle:g
          }

          ,k=i.first_line_indent,m=void 0!==i.before_indent?i.before_indent:0,P=i.rect.left,b=0,T=-1,x=[],S=[],_=new V.a,w=r.length,C= {

          }

;

          e.initContext(C,n,v,o);

          var L=void 0;

          r.split("").forEach((function(e,t) {

            var o=e.charCodeAt(0),i=!1;

            (Y.isMacOs||Y.isMobile||Y.isIPad)&&61623===o&&(o=61548,i=!0,L="Wingdings");

            var l=ye.getUnicodeCharItem(o),p=s.getFontIndex(l,a);

            "number"==typeof p&&(d=n.fonttable.getName(p)),function(e) {

              return["Wingdings"].includes(e)
            }

            (d)&&o>=57344&&o<=61439&&(o=o-57344+61440&65535),S.push(o),i&&(d="Wingdings"),d||(d='Calibri, "'+J.c.SimSun+'"');

            var h=g+" "+c+" "+u+"px "+d;

            Y.isMobile&&-1!==ke.indexOf(o)&&(d=""),y||(y=d),-1===T&&(T=o),v.fontFamily=d,0==b&&(f=h);

            var k=_.getCharManorWithMeasure(e,v).width;

            if(a.spacing&&(Q.a.isLineBreak(o)||Q.a.isEmbedDrawing(o)||(k+=Object(B.j)(a.spacing))),(Q.a.isNormalSpace(o)||Q.a.isFullWidthSpace(o))&&t>0&&t<r.length-1) {

              var m=new ne.a;

              m.setFixedWidth(k);

              var P=r.charCodeAt(t-1),w=r.charCodeAt(t+1),I=ye.getUnicodeCharItem(P),O=ye.getUnicodeCharItem(w),R= {

                charCode:P,charInfo:I,chp:a
              }

              ,M= {

                charCode:w,charInfo:O,chp:a
              }

;

              te.adjustSpaceWidth(C,m,o,R,M),k=m.width
            }

            isNaN(k)?x.push(0):(b+=k,x.push(k))
          }

          )),C.isCJKFont=!Y.isMobile&&(Q.a.isRealAsia(T)||Object(K.b)(y));

          var I=(new G.a).calculateHeight(C,r, {

            fontSize:u,fontFamily:y,fontWeight:c,fontStyle:g
          }

          ),O=I.height,R=I.ascent,M=I.descent,U=null,A=0;

          if(l===D.f) {

            b-=x[w-1],A=e.calcJCOffset(t,b,!1);

            var E=0,N=0,F=b+(m+=A),H=k<0&&!n.settings.getDoNotUseIndentAsTabStop()&&!n.settings.getNotabForIndent(),W=e.getTypoHangOrFirstIndentValue(i)+F,j=o.getTabCapsInfo(W,!0),z=j.bRet,Z=j.code,X=j.tabEndPos,q=j.leadType,$=Z===se.c;

            if(z) {

              var ee=P-k;

              N=H&&X>ee&&ee>W?ee:X
            }

            else {

              var ae= {

              }

;

              if(n.settings.getDoNotUseIndentAsTabStop()) {

                he.useDefaultTabSize(n,W,ae),$=ae.code===se.c;

                var oe=k;

                oe<0&&!n.getSettings().getNotabForIndent()&&(oe=P-oe)>W&&oe<=ae.tabEndPos&&he.useAbsFirstIndentValue(oe,ae)
              }

              else {

                if(H) {

                  var ie=P-k;

                  (ie>W||ie===W)&&he.useAbsFirstIndentValue(ie,ae)
                }

                null==ae.tabEndPos&&(he.useDefaultTabSize(n,W,ae),$=ae.code===se.c)
              }

              N=ae.tabEndPos
            }

            if(U= {

              leaderType:q
            }

            ,F<0)E=N-F;

            else if($)E=N-W;

            else {

              var re=Math.round(F),le=Math.round(N);

              E=re%le?le-re%le:0
            }

            x[w-1]=E,b+=E,U&&(U.start=b-E,U.end=b)
          }

          var pe=void 0,ue=void 0;

          if(window.APP.createBidi) {

            var ce=o.getPropVal("bidi")?127:126,ge=window.APP.createBidi(),de=127===ce?1:0;

            ge.setPara(S,ce,null);

            for(var ve=ge.getLevels(),me=0,Pe=0,be=ve.length;

            Pe<be;

            ++Pe)Q.a.isPunc(S[Pe])?ve[Pe]=de:ve[Pe]<de&&(ve[Pe]+=2),me=Math.max(me,ve[Pe]);

            if(l!==D.c&&(ve[ve.length-1]=de),me>0) {

              var Te=new Array(w);

              ue=new Array(w);

              for(var xe=0,Se=w;

              xe<Se;

              ++xe) {

                Te[xe]=xe;

                var _e=S[xe];

                ve[xe]%2&&(_e=ge.getBidiMirror(_e));

                var we=String.fromCharCode(_e);

                ue[xe]=we
              }

              for(var Ce=1;

              Ce<=me;

              ++Ce) {

                for(var Le=-1,Ie=0;

                Ie<w;

                ++Ie)ve[Te[Ie]]>=Ce?Le<0&&(Le=Ie):Le>=0&&(fe(Te,Le,Ie),Le=-1);

                Le>=0&&fe(Te,Le,w)
              }

              pe=new Array(w);

              for(var Be=0,Oe=0;

              Oe<w;

              ++Oe) {

                var Re=Te[Oe];

                pe[Re]=Be,Be+=x[Re]
              }

            }

          }

          else {

            pe=new Array(w),ue=new Array(w);

            for(var Me=0,Ue=0;

            Ue<w;

            ++Ue)pe[Ue]=Me,ue[Ue]=String.fromCharCode(S[Ue]),Me+=x[Ue]
          }

          return {

            width:b,height:O,ascent:R,descent:M,font:f,fontColor:h,followTabInfo:U,textPoss:pe,renderText:ue,jcOffset:A,overrideFontFamily:L
          }

        }

      }

      , {

        key:"calcAutoNumText",value:function(e,t) {

          var n=e.text;

          switch(e.followChar) {

            case D.f:n+="\t";

            break;

            case D.d:n+=" ";

            break;

            case D.c:
          }

          return n
        }

      }

      , {

        key:"createAutoNumLine",value:function(e,t) {

          var n=t.width,a=t.height,o=t.baseline,i=t.len,r=new j.d( {

            parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem
          }

          , {

            compose:e.compose
          }

          );

          return r.baseline=o,r.before_indent=e.before_indent,r.hang_indent=e.hang_indent,r.range=new M.a(e.range.pos,e.range.pos+i,r),r.rect=O.a.initByRawRect( {

            left:0,right:n,top:0,bottom:a
          }

          ),r
        }

      }

      , {

        key:"createAutoNum",value:function(e,t,n,a,o,i) {

          var r=new W.a( {

            parent:e.parent,viewPage:e.viewPage,coorSystem:e.coorSystem,gcp:e.range.pos
          }

          , {

            compose:e.compose,uniqueId:i
          }

          );

          return r.line=t,r.jcOffset=a,r.text=n,r.size=n.length,r.followTabInfo=o,r
        }

      }

      , {

        key:"initContext",value:function(e,t,n,a) {

          e.fontArg=n,e.bDiffSBMB=!t.settings.getDiffSBMB(),e.bWordWrap=a.getPropVal("word_wrap"),e.bBoldAdjustment="bold"===n.fontWeight&&"bold"!==n.fontStyle&&"bold_italic"!==n.fontStyle,e.bAppIsFELanguage=!0
        }

      }

      , {

        key:"isShowAutoNum",value:function(e) {

          var t=e.pos,n=e.doc;

          try {

            var a=window.APP.editor&&window.APP.editor.cmdExecutor.getCurrentLocalCommand();

            if(a&&"insertParagraph"===a.name&&void 0!==t&&t>=window.APP.data.selection.begin.position) {

              var o=n.getDataLogic("final").getPapx(t);

              if(o&&1===o.len&&o.prop&&o.prop.hasAutoNum()) {

                var i=o.prop.getPropVal("basestyle");

                if(i&&i.id>=1&&i.id<=10)return!1
              }

            }

          }

          catch(e) {

          }

          return!0
        }

      }

      , {

        key:"getTypoHangOrFirstIndentValue",value:function(e) {

          var t=e.first_line_indent,n=t<0&&!e.is_para_first,a=t>0&&e.is_para_first;

          return n||a?Math.abs(t):0
        }

      }

      ]),e
    }

    (),Pe=n("71da"),be=n("d09f"),Te=n("c8d9"),xe=n("087a"),Se=n("f754"),_e=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"onLineBegin",value:function(e,t,n) {

          var a=n.papx,o=n.document.getSubDocType(n.pos),i=a.prop.getPropVal("horizontal_align_mode");

          !a.prop.getPropVal("overflow_punct")||a.prop.getPropVal("nest_level")>=1||a.prop.getPropVal("bidi")||be.i.LowAdjustify==i||be.i.MiddleAdjustify==i||be.i.HighAdjustify==i||be.i.ThaiFullAdjustify==i||e.isInTextframe||o==c.Textbox||o==c.TextboxInHF?(t.bHangAnsiPunc=!1,t.bHangAsiaPunc=!1):(t.bHangAnsiPunc=!0,t.bHangAsiaPunc=!0)
        }

      }

      , {

        key:"execute",value:function(e,t,n) {

          if(!t.bHangAnsiPunc&&!t.bHangAsiaPunc)return!1;

          if(e.hasPuncHang)return!1;

          if(t.charPos>t.textEnd)return!1;

          var a=t.thisGlyphIterator,o=a.glyphGroup;

          if(o.isCharBox()||o.isComplex())return!1;

          var i=n.getProps().chpx,r=Object(Pe.a)(i.getPropVal("east_asia_language"));

          if(n.document.settings.getFarEastLineBreakLevel()==E.c.TypoFarEastLineBreakLevelCustom&&xe.a.getPrimaryLangID(r)==Te.b&&!Se.a.typoIsLineBreakBefore(a.charCode,n))return!1;

          var s=n.document.settings.getFELineBreak11();

          return!!Q.a.isHangPunc(a.charCode,r,!1,s)&&(e.hasPuncHang=!0,t.hangPuncPos=t.ccp+1,!0)
        }

      }

      , {

        key:"onLineEnd",value:function(e,t,n) {

          if(!e.hasPuncHang)return!1;

          if(e.hasPuncHang&&e.isLineBroken&&t.hangPuncPos>1&&t.ccp>2&&t.justifmode!==E.e.TypoJustificationModeExpand) {

            for(var a=void 0,o=t.ccp,i=1;

            o>=t.hangPuncPos&&(a=n.makeGlyphAt(n.pos-i));

            --o) {

              var r=n.document.settings.getFELineBreak11();

              if(o==t.hangPuncPos&&!Q.a.isDefaultHangPunc(a.charCode,r))return a.free(),!1;

              ++i,a.free()
            }

            e.isLineBroken=!1,t.rollBack(n,i-1)
          }

          return!0
        }

      }

      ]),e
    }

    ();

    !function(e) {

      e[e.OfficialMode_Invalid=0]="OfficialMode_Invalid",e[e.OfficialMode_GB_Standar=1]="OfficialMode_GB_Standar",e[e.OfficialMode_GB_Letter=2]="OfficialMode_GB_Letter",e[e.OfficialMode_GJB_Standar=3]="OfficialMode_GJB_Standar",e[e.OfficialMode_GJB_Letter=4]="OfficialMode_GJB_Letter"
    }

    (ve||(ve= {

    }

    ));

    var we=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"execute",value:function(e,t,n) {

          return Le.execute(e,t,n)
        }

      }

      , {

        key:"firstExecute",value:function(e,t,n) {

          return t.officialMode!==ve.OfficialMode_Invalid?Ie.firstExecute(e,t,n):Le.firstExecute(e,t,n)
        }

      }

      , {

        key:"isPartOfWord",value:function(e,t,n) {

          var a=t.glyphGroup;

          if(a.isTab())return!1;

          if(a.chpx.getPropVal("asian_layout"))return!1;

          if(a.isComplex()&&a.isNeedWordBreaking())return!0;

          if(a.isGlyphComplex())return!0;

          if(E.e.TypoJustificationModeExpand===window.APP.data.doc.settings.getJustificationMode()&&this.isNoPartOfWord_ModeExpand(t.charCode))return!1;

          if(a.isMath()) {

            var o=n.data.typoinfo.mathCache,i=t.position||t.posInBuff||a.pos,r=o.get(i);

            if(r)return!r.isOpText
          }

          var s=!1;

          return(a.isNormal()||Q.a.isNonBreakSpace(t.charCode)||a.isEmbedDrawing()&&a.isNeedWordBreaking()||a.isSpec()||a.isCharBox()||a.isZeroChar()||a.chpx.getPropVal("fit_text_id"))&&(s=!0),s
        }

      }

      , {

        key:"isNoPartOfWord_ModeExpand",value:function(e) {

          return 45==e||8211==e||8212==e
        }

      }

      , {

        key:"isHiddenCanSkipGlyph",value:function(e,t) {

          return t&&(t.glyphGroup.isHidden()||t.glyphGroup.isSpecHidden()||t.glyphGroup.isRevisionHidden())
        }

      }

      , {

        key:"extendHiddenBefore",value:function(e,t,n,a) {

          for(var o=a-1,i=t.makeGlyphAt(o);

          o>n&&this.isHiddenCanSkipGlyph(e,i);

          )--o,i.prev();

          return o==n&&this.isHiddenCanSkipGlyph(e,i)?(i.free(),!0):(e.lastGlyphIter.seek(o),!0)
        }

      }

      ]),e
    }

    (),Ce=we,Le=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"firstExecute",value:function(e,t,n) {

        }

      }

      , {

        key:"execute",value:function(e,t,n) {

          if(t.isLineBroken)return!1;

          var a=t.thisGlyphIterator.position,o=t.lastGlyphIter.position;

          t.thisGlyphIterator.seek(a),t.lastGlyphIter.seek(o);

          var i=t.thisGlyphIterator,r=t.lastGlyphIter;

          if(!i||!r)return!1;

          if(void 0!==t.limitEnd&&n.pos>=t.limitEnd)return!1;

          if(t.isOMathPara&&t.charPos<=t.textEnd)return!1;

          var s=i.glyphGroup;

          if((!we.isPartOfWord(t,i,n)&&!s.IsSpecialWord()||s.IsSpecialWord()&&s.IsSpecialWordStart())&&!s.isMath())return!1;

          var l=r.glyphGroup;

          if(!l.isComplex()&&!we.isPartOfWord(t,r,n)&&!l.IsSpecialWord())return!1;

          if(t.bWordWrap)return!1;

          for(var p=n.pos-1,u=n.makeGlyphAt(p),c=t.update_begin,g=!1;

          p>c&&(g=u.glyphGroup.isMath(),!u.zone||!u.zone.isEqZone);

          --p,u.prev())if(!u.glyphGroup.isHidden()) {

            var h=n.makeGlyphAt(p+1);

            if(!we.isPartOfWord(t,u,n)&&!u.glyphGroup.IsSpecialWord())break;

            if(h.glyphGroup.IsSpecialWord()&&h.glyphGroup.IsSpecialWordStart())break;

            h&&h.free()
          }

          u&&u.free();

          var d=n.pos-p-1;

          if(p===c) {

            var y=n.makeGlyphAt(p);

            g||we.isPartOfWord(t,y,n)?t.bWholeLineBack=!0:p++,y&&y.free()
          }

          else p++;

          return p<n.pos&&t.rollBack(n,n.pos-p),d>0
        }

      }

      ]),e
    }

    (),Ie=function(e) {

      function t() {

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this))
      }

      return re()(t,e),l()(t,null,[ {

        key:"firstExecute",value:function(e,t,n) {

          if(t.ccp<2||2==t.ccp&&t.bForceRenderChar)return!1;

          if(!this._needRollBack(t,n))return!1;

          if(void 0!==t.limitEnd&&n.pos>=t.limitEnd)return!1;

          var a=n.pos-1,o=n.makeGlyphAt(a),i=t.update_begin,r=!1,s=1;

          r||o.glyphGroup.isCharBox()||o.glyphGroup.isSpec()||!Q.a.isPunc(o.charCode)||s++;

          for(var l=0;

          a>i&&s;

          --a,o.prev())r=o.glyphGroup.isMath(),!we.isHiddenCanSkipGlyph(t,o)&&o.glyphGroup.isClusterStart()&&(--s,++l);

          return a===i?we.isPartOfWord(t,o,n)?(l++,t.bWholeLineBack=!0):(we.isHiddenCanSkipGlyph(t,o),a++):a++,o&&o.free(),a<n.pos&&t.rollBack(n,n.pos-a),l>0&&(t.isOfficialModeLineBreak=!0),l>0
        }

      }

      , {

        key:"_needRollBack",value:function(e,t) {

          if(!e.enableOfficialSingleWordNotMakeLine)return!1;

          var n=!1;

          if(t.subdocType!=c.MainText||t.papx.prop.getPropVal("nest_level")>0)return n;

          var a=["T2B","B2T"].includes(e.pack.textflow.corX);

          if(e.isOfficialModeForceNoLineBreak||a)return n;

          var o=t.pos-1;

          if(o<0)return n;

          var i=t.makeGlyphAt(o);

          if(this._nextGlyphIsParaEnd(i))n=!0;

          else {

            var r=i.glyphGroup,s=i.charCode;

            this._nextGlyphIsParaEnd(i)&&!r.isCharBox()&&!r.isSpec()&&Q.a.isPunc(s)&&(n=!0)
          }

          return i&&i.free(),n
        }

      }

      , {

        key:"_nextGlyphIsParaEnd",value:function(e) {

          if(e.glyphGroup.chpx.getPropVal("o_math"))return!1;

          if(e.next()) {

            var t=e.glyphGroup;

            if(t.isSpec()&&(t.isLineBreak()||t.isParaBreak()||t.isSepBreak()||t.isColBreak()))return!0
          }

          return!1
        }

      }

      ]),t
    }

    (Le),Be=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"execute",value:function(e,t,n,a,o) {

          var i=n.pos,r=t.thisGlyphIterator;

          if(void 0!==t.limitEnd&&n.pos>=t.limitEnd)return!1;

          if(!n.papx.prop.getPropVal("kinsoku")&&!Q.a.isNonBreakSpace(r.charCode))return!1;

          var s=t.bWordWrap,l=!s;

          if(!this._isLastCHar(n,r,a,o)) {

            if(s||E.e.TypoJustificationModeExpand!==window.APP.data.doc.settings.getJustificationMode()||!this.isNoPartOfWord_ModeExpand(r.charCode))return!1;

            var p=0;

            for(p=i-1;

            p>t.update_begin;

            --p) {

              var u=n.makeGlyphAt(p);

              if(!Ce.isHiddenCanSkipGlyph(t,u)) {

                if(this.isCanSkipChar(u))return u.free(),!1;

                ++p,n.pos=p,u.free();

                break
              }

              u.free()
            }

          }

          var c=t.update_begin,g=void 0;

          for(g=i-1;

          g>c;

          --g) {

            var h=n.makeGlyphAt(g);

            if(!h)break;

            var d=h.glyphGroup;

            if(!Ce.isHiddenCanSkipGlyph(t,h)&&d.isClusterStart()) {

              if(!l||!Q.a.isFullWidthSpace(h.charCode)&&!Q.a.isNormalSpace(h.charCode)) {

                h.free();

                break
              }

              h.free()
            }

            else h.free()
          }

          var y=n.makeGlyphAt(g);

          return y&&this.isNoPartOfWord_ModeExpand(y.charCode)?(g=i,y.free(),!1):(y.free(),i-g>0&&t.rollBack(n,i-g),g==c?(t.bWholeLineBack=!0,!1):(Ce.extendHiddenBefore(t,n,c,g),!0))
        }

      }

      , {

        key:"isNoPartOfWord_ModeExpand",value:function(e) {

          return 45==e||8211==e||8212==e
        }

      }

      , {

        key:"isCanSkipChar",value:function(e) {

          return Q.a.isFullWidthSpace(e.charCode)||Q.a.isNormalSpace(e.charCode)
        }

      }

      , {

        key:"_isLastCHar",value:function(e,t,n,a) {

          return!!Q.a.isNonBreakSpace(t.charCode)||(xe.a.getPrimaryLangID(n)!=Te.g||"."!=t.char)&&e.document.settings.isLastChar(t.charCode,n,a,t.glyphGroup.isCharBox())
        }

      }

      ]),e
    }

    (),Oe=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"isHeadPunc",value:function(e) {

          return!1
        }

      }

      , {

        key:"execute",value:function(e,t,n) {

          var a=n.pos,o=t.thisGlyphIterator;

          if(!o)return!1;

          var i=o.glyphGroup;

          if(a==t.update_begin)return!i.isCharBox()&&Se.a.typoIsLineBreakAfter(o.charCode,n)&&(t.bWholeLineBack=!0),!1;

          if(!n.papx.prop.getPropVal("kinsoku"))return!1;

          if(i.isCharBox()||!Se.a.typoIsLineBreakAfter(o.charCode,n))return!1;

          var r=t.bWordWrap,s=void 0,l=a,p=t.update_begin;

          for(s=a-1;

          s>p;

          --s) {

            var u=n.makeGlyphAt(s);

            if(i=u.glyphGroup,Ce.isHiddenCanSkipGlyph(t,u))u.free();

            else if(i.isCharBox()||!Se.a.typoIsLineBreakAfter(u.charCode,n)) {

              if(r||!this.isCanSkipChar(u)) {

                u.free();

                break
              }

              u.free()
            }

            else l=s,u.free()
          }

          if(s==p) {

            var c=n.makeGlyphAt(s);

            !(i=c.glyphGroup).isCharBox()&&Se.a.typoIsLineBreakAfter(c.charCode,n)&&(l=s,t.bWholeLineBack=!0),c.free()
          }

          return a-l>0&&t.rollBack(n,a-l),l!=p&&Ce.extendHiddenBefore(t,n,p,l),!0
        }

      }

      , {

        key:"isCanSkipChar",value:function(e) {

          return Q.a.isFullWidthSpace(e.charCode)||Q.a.isNormalSpace(e.charCode)
        }

      }

      ]),e
    }

    (),Re=n("cd3d"),Me=0,Ue=1,Ae=2,Ee=3,Ne=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"calcHeight",value:function(e,t,n) {

          var a=this.calcLineHeightInfo(e,t,n);

          if(!a.maxCharHeight)return e.ascent=0,e.textHeight=0,e.baseline=0,e.rect.bottom=e.rect.top,e.adjHeight=0,e.strongAscent=0,e.strongDescent=0,e.baseHeight=0,e.isHidden=!0,void(e.auto_num=null);

          var o=Re.a.adjust(t,a.maxCharHeight,a.baseHeight),i=this.calcBaseLinePos(e,t,a,o),r=o.height;

          e.ascent=a.maxAscent,e.strongAscent=a.maxStrongAscent,e.strongDescent=a.maxStrongDescent,e.baseHeight=a.baseHeight,e.textHeight=a.maxAscent+a.maxDescent,e.baseline=i,e.rect.bottom=e.rect.top+r,e.adjHeight=Re.a.getPageBottomAdjHeight(e,t),e.auto_num&&(e.auto_num.line.rect.bottom=r-e.auto_num.line.rect.top,e.auto_num.line.baseline=i)
        }

      }

      , {

        key:"calcLineHeightInfo",value:function(e,t,n) {

          var a=0,o=0,i=0,r=0,s=0,l=!0;

          return e.zones.forEach((function(p) {

            var u=p.getHeightInfo(e,t,n);

            if(u.allWeakChar) {

              if(!l)return
            }

            else l=!1;

            a=Math.max(a,u.maxAscent),o=Math.max(o,u.maxDescent),s=Math.max(s,u.baseHeight),i=Math.max(i,u.maxStrongAscent),r=Math.max(r,u.maxStrongDescent)
          }

          )), {

            baseHeight:s,maxCharHeight:a+o,maxAscent:a,maxDescent:o,maxStrongAscent:i,maxStrongDescent:r
          }

        }

      }

      , {

        key:"calcHeightMax",value:function(e,t,n) {

          for(var a=0,o=0,i=0,r=0,s=0,l=0,p=0,u=0,c=0,g=0,h=0,d=0,y=!1,f=!1,v=!1,k=!1,m=!1,P=!0,b=0,T=0,x=!1,S=t.update_begin,_=n.pos,w=n.makeGlyphAt(S);

          w.position<_;

          )if(w.charCode!==z.c&&w.charCode!==z.d) {

            var C=w.glyphGroup;

            if(C.isHidden()||C.isSpecHidden()&&w.charCode!==z.e&&w.charCode!==z.f||!C.isClusterStart())x&&C.unSetLineFirstCharFlag(),w.next();

            else {

              x?C.unSetLineFirstCharFlag():(C.setLineFirstCharFlag(),x=!0);

              var L=w.glyphGroup.metrics;

              if(!C.isCharBox()&&this.isWeekChar(w)) {

                if(b=Math.max(b,L.ascent),T=Math.max(T,L.descent),f||y) {

                  w.next();

                  continue
                }

                f=!0,l=Math.max(l,L.ascent),p=Math.max(p,L.descent)
              }

              else this.isNatureGlyph(w)?(P&&!C.isEmbedDrawing()&&(P=!1),!m&&C.isEmbedDrawing()&&(m=!0),k=!0,g=Math.max(g,L.ascent),h=Math.max(h,L.descent)):(y=!0,r=Math.max(r,L.ascent),s=Math.max(s,L.descent),d=Math.max(d,L.height));

              w.next()
            }

          }

          else w.next();

          if(w.free(),e.auto_num)if(v=!0,y) {

            var I=t.vertAlignMode;

            "alphabetic"==I||0==I||4==I?(u=e.auto_num.ascent,c=0):"top"==I||1==I?(u=0,c=0):"middle"==I||2==I?(u=.5*e.auto_num.height,c=0):"bottom"!=I&&3!=I||(u=e.auto_num.ascent,c=e.auto_num.descent)
          }

          else u=e.auto_num.ascent,c=e.auto_num.descent;

          switch(a=y?d:v?u+c:f?l+p:0,y&&0==a&&(a=b+T),y?Ee:v?k?Ee:Ae:k?t.gridMode!=E.d.Typo_GridMode_None&&t.snapToGrid?Ee:Ue:Me) {

            case Ee:o=Math.max(o,r),i=Math.max(i,s),o=Math.max(o,u),i=Math.max(i,c),o=Math.max(o,g),i=Math.max(i,h);

            break;

            case Ae:o=Math.max(o,u),i=Math.max(i,c);

            break;

            case Ue:o=Math.max(o,g),i=Math.max(i,h);

            break;

            case Me:o=Math.max(o,l),i=Math.max(i,p)
          }

          return {

            baseHeight:a,maxCharHeight:(o=Math.max(o,r))+(i=Math.max(i,s)),maxAscent:o,maxDescent:i
          }

        }

      }

      , {

        key:"calcBaseLinePos",value:function(e,t,n,a) {

          var o=0,i=n.maxAscent,r=i+n.maxDescent,s=a.height;

          switch(a.align) {

            case E.b.Typo_caTop:o=i;

            break;

            case E.b.Typo_caMiddle:o=i+.5*(s-r);

            break;

            case E.b.Typo_caBottom:o=i+.8*(s-r);

            break;

            case E.b.Typo_caFixedTop:o=.2*s;

            break;

            case E.b.Typo_caFixedMiddle:o=.5*s;

            break;

            case E.b.Typo_caFixedBottom:o=.8*s;

            break;

            case E.b.Typo_caMinBottom:o=i+(s-r);

            break;

            default:o=.8*s
          }

          return o
        }

      }

      , {

        key:"isWeekChar",value:function(e) {

          var t=e.glyphGroup,n=!1;

          return(t.isSpace()||t.isFullWidthSpace()||t.isTab()||t.isParaBreak()||t.isLineBreak())&&(n=!0),n
        }

      }

      , {

        key:"isNatureGlyph",value:function(e) {

          return e.glyphGroup.isEmbedDrawing()||e.charCode===z.e||e.charCode===z.f
        }

      }

      ]),e
    }

    (),Fe=X.d.DOCCharTypeFastDetecter,He=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"doFirstCompress",value:function(e,t,n) {

          if(t.bForbidCompress||e.hasPuncHang||0===t.ccp)return!1;

          var a=t.lastGlyphIter;

          if(1===t.ccp&&a&&!a.glyphGroup.isCharBox()&&Se.a.typoIsPureHeadPunc(a.charCode,n))return!1;

          var o=t.thisGlyphIterator,i=0,r=o.width,s=o.minWidth;

          if(i=o.glyphGroup.isCharBox()||t.lineFlow._canUseMinWidth(o.charCode,n,a,!1)?s:r,t.lineCompress.curWidth=i,0==t.lineCompress.curWidth)return!0;

          var l=this.getNeedSpace(t);

          if(0==l)return t.bLineCompressed=!0,t.curCharRealWidth=t.textEnd-t.charPos,this.addCompSpace(t),!0;

          if(!this.canDoFirstCompress(e,t,n,l))return!1;

          if(!this.calcInitSpacing(e,t,n))return!1;

          if(!this.hasEnoughSpace(t,l))return!1;

          if((l=this.reAdjustSpace(t,n,l))<=0)return t.bLineCompressed=!0,t.curCharRealWidth=t.textEnd-t.charPos,this.addCompSpace(t),!0;

          this.doCompress(e,t,l);

          var p=i-o.width;

          return 0!=p&&this.updateLineMdInfo(t,p,o,t.ccp),t.bLineCompressed=!0,t.curCharRealWidth=t.textEnd-t.charPos,this.addCompSpace(t),!0
        }

      }

      , {

        key:"getNeedSpace",value:function(e) {

          return e.lineCompress.curWidth+e.charPos-e.textEnd
        }

      }

      , {

        key:"reAdjustSpace",value:function(e,t,n) {

          var a=n,o=e.thisGlyphIterator,i=o.glyphGroup;

          if(i.isCharBox())return a;

          var r=o.width,s=o.minWidth;

          return r==s||t.papx.prop.getPropVal("kinsoku")||Se.a.typoIsLineBreakAfterOrHeadPunc(i.charCode,t)||Q.a.isTailPunc(i.charCode)&&(e.lineCompress.curWidth=s,a-=r-s),a
        }

      }

      , {

        key:"canDoFirstCompress",value:function(e,t,n,a) {

          var o=t.thisGlyphIterator,i=t.lastVisibleGlyphIter,r=o.glyphGroup,s=i.glyphGroup,l=n.papx.prop.getPropVal("kinsoku"),p=t.bWordWrap;

          if(s.isFarEast()&&(l&&!s.isCharBox()&&Se.a.typoIsLineBreakAfter(i.charCode,n)||(t.lineCompress.bPrevPrevIsCNJudgeNextCom=!0),Se.a.typoIsLineBreakBefore(i.charCode,n)&&(t.lineCompress.bPrevPrevIsFETailPunc=!0)),Q.a.isNonBreakSpace(o.charCode))return!0;

          if(!p&&t.lineCompress.lastNotSpaceGlyph&&(s=(i=t.lineCompress.lastNotSpaceGlyph).glyphGroup),Q.a.isNonBreakSpace(i.charCode)||s.isSpec()||s.isEmbedDrawing())return!0;

          if(i=t.lastVisibleGlyphIter,Q.a.isNormalSpace(o.charCode)||r.isSpec()||r.isEmbedDrawing())return t.charPos<=t.textEnd;

          if(t.lineCompress.bExistLESs)return t.lineCompress.bLESsCanCompress;

          if(Q.a.isFullWidthSpace(i.charCode))return!0;

          if(!p&&Q.a.isNormalSpace(i.charCode))return!0;

          var u=Object(Pe.a)(n.chpx.prop.getPropVal("east_asia_language")),c=Object(Pe.a)(n.chpx.prop.getPropVal("complex_language"));

          if(n.document.settings.isLastChar(o.charCode,u,c,!1)) {

            if(l)return!0;

            if((r.isGlyphFarEast()||r.isGlyphSharedFarEast())&&Q.a.isTailPunc(o.charCode))return!1
          }

          return!(p||!this.isPartOfWord(o)||!this.isPartOfWord(i))||(!(s.isCharBox()||!Se.a.typoIsLineBreakAfterEx(i.charCode,n,u)||!l)||a<=.5*i.width+Object(B.j)(.5))
        }

      }

      , {

        key:"isPartOfWord",value:function(e) {

          var t=e.glyphGroup;

          return!t.isTab()&&(t.isNormal()||t.isGlyphComplex()||t.isEmbedDrawing()||t.isSpec()||Q.a.isNonBreakSpace(e.charCode))
        }

      }

      , {

        key:"calcInitSpacing",value:function(e,t,n) {

          t.lineCompress.bCalcCompressSpace=!0;

          if(n.pos==t.update_begin||t.ccp<=0)return!1;

          this.initTypoLineCompressInfo(t);

          var a=t.lineMdInfo;

          a.dxList.sort((function(e,t) {

            return e.idx-t.idx
          }

          ));

          var o=a.dxList.length-1,i=Number.MAX_SAFE_INTEGER,r=Number.MAX_SAFE_INTEGER,s=t.lineCompress,l=t.ccp-1,p=t.ccp-1,u=n.makeGlyphInLineAt(p,e);

          do {

            if(s.comAtom= {

            }

            ,s.comAtom.idx=l,this.isHiddenGlyph(!1,!1,u))--p,--l,u.prev();

            else {

              if(this.isTab(!1,u))break;

              if(i>=s.comAtom.idx&&Q.a.isHeadCompressPunc(u.charCode)||Q.a.isNormalSpace(u.charCode)) {

                if(p<=0)break;

                var c=p,g=n.makeGlyphInLineAt(c,e);

                if(c<=r) {

                  for(;

                  c>0&&(--c,g.prev(),this.isHiddenGlyph(!1,!1,g)||!this.isTab(!1,g)&&Q.a.isNormalSpace(g.charCode));

                  );

                  r=c
                }

                else c=r,g.seek(c);

                if(this.isTab(!1,g))break;

                if(0==c) {

                  var h=n.makeGlyphInLineAt(c,e);

                  if(this.isHiddenGlyph(!1,!1,h)||Q.a.isNormalSpace(h.charCode))break
                }

              }

              var d=u.width,y=u.minWidth;

              if(d>y)for(;

              o>=0;

              --o)if(s.comAtom.idx==a.dxList[o].idx)d+=a.dxList[o].dx;

              else if(s.comAtom.idx>a.dxList[o].idx)break;

              s.comAtom.bOffset=!1,d>y&&(s.comAtom.leftComSpace=d-y,Q.a.isNormalSpace(u.charCode)||Q.a.isFullWidthSpace(u.charCode)?(s.spaceMaxComSpace+=s.comAtom.leftComSpace,s.spaceComList.push(s.comAtom)):Q.a.isJPNSpecPunc(u.charCode)||Q.a.isHeadCompressPunc(u.charCode)||Q.a.isTailCompressPunc(u.charCode)?(s.comAtom.bOffset=!Q.a.isTailPunc(u.charCode),s.puncMaxComSpace+=s.comAtom.leftComSpace,s.puncComList.push(s.comAtom)):(s.comAtom.leftComSpace/=2,s.otherMaxComSpace+=s.comAtom.leftComSpace,s.otherComList.push(s.comAtom))),--l,--p,u.prev()
            }

          }

          while(p>=0&&l>=0);

          if(u.free(),!s.spaceComList&&!s.puncComList&&!s.otherComList)return!1;

          var f=s.spaceComList.length+s.puncComList.length+s.otherComList.length;

          return this.initCacheElem(t,f),!0
        }

      }

      , {

        key:"initCacheElem",value:function(e,t) {

          for(var n=0;

          n<t;

          ++n)e.lineCompress.comCacheElem[n]= {

          }

          ,e.lineCompress.comCacheElem[n].dx=0,e.lineCompress.comCacheElem[n].dOffset=0
        }

      }

      , {

        key:"isHiddenGlyph",value:function(e,t,n) {

          return e?t:n.glyphGroup.isHidden()
        }

      }

      , {

        key:"isTab",value:function(e,t) {

          return!e&&t.glyphGroup.isTab()
        }

      }

      , {

        key:"initTypoLineCompressInfo",value:function(e) {

          e.lineCompress.spaceComList=[],e.lineCompress.puncComList=[],e.lineCompress.otherComList=[],e.lineCompress.spaceMaxComSpace=0,e.lineCompress.puncMaxComSpace=0,e.lineCompress.otherMaxComSpace=0,e.lineCompress.comCacheElem=[],e.lineCompress.comCache=[],e.lineMdInfo.dOffsetList=[]
        }

      }

      , {

        key:"hasEnoughSpace",value:function(e,t) {

          var n=0;

          return n+=e.lineCompress.spaceMaxComSpace,n+=e.lineCompress.puncMaxComSpace,n+=e.lineCompress.otherMaxComSpace,Object(N.g)(t,n)
        }

      }

      , {

        key:"doCompress",value:function(e,t,n) {

          var a=n,o=Math.min(a,t.lineCompress.spaceMaxComSpace),i=0;

          (a-=o)>0&&(a-=i=Math.min(a,t.lineCompress.puncMaxComSpace));

          var r=0;

          a>0&&(r=a),o>0&&(this.doSpaceCompress(t,o),t.lineCompress.spaceMaxComSpace<0&&(t.lineCompress.spaceMaxComSpace=0)),i>0&&(this.doPuncCompress(t,i),t.lineCompress.puncMaxComSpace<0&&(t.lineCompress.puncMaxComSpace=0)),r>0&&(this.doOtherCompress(t,r),t.lineCompress.otherMaxComSpace<0&&(t.lineCompress.otherMaxComSpace=0)),this.addCurComOpToCache(t)
        }

      }

      , {

        key:"runCurCharCompress",value:function(e,t,n,a,o,i) {

          var r=0;

          return r=a*i,r=Math.min(r,i),r=Math.min(r,o),e.comCacheElem[n+t].dx-=r,r
        }

      }

      , {

        key:"doSpaceCompress",value:function(e,t) {

          for(var n=e.lineCompress,a=t/n.spaceMaxComSpace,o=n.spaceComList.length,i=0;

          i<o&&n.spaceMaxComSpace>0;

          ++i) {

            var r=this.runCurCharCompress(n,i,0,a,n.spaceMaxComSpace,n.spaceComList[i].leftComSpace);

            n.spaceMaxComSpace-=r,n.spaceComList[i].leftComSpace-=r
          }

        }

      }

      , {

        key:"doPuncCompress",value:function(e,t) {

          for(var n=e.lineCompress,a=t/n.puncMaxComSpace,o=n.puncComList.length,i=n.spaceComList.length,r=0;

          r<o&&n.puncMaxComSpace>0;

          ++r) {

            var s=this.runCurCharCompress(n,r,i,a,n.puncMaxComSpace,n.puncComList[r].leftComSpace);

            n.puncMaxComSpace-=s,n.puncComList[r].leftComSpace-=s,n.puncComList[r].bOffset&&(n.comCacheElem[r+i].dOffset-=s)
          }

        }

      }

      , {

        key:"doOtherCompress",value:function(e,t) {

          for(var n=e.lineCompress,a=t/n.otherMaxComSpace,o=n.otherComList.length,i=n.spaceComList.length+n.puncComList.length,r=0;

          r<o&&n.otherMaxComSpace>0;

          ++r) {

            var s=this.runCurCharCompress(n,r,i,a,n.otherMaxComSpace,n.otherComList[r].leftComSpace);

            n.otherMaxComSpace-=s,n.otherComList[r].leftComSpace-=s
          }

        }

      }

      , {

        key:"addCurComOpToCache",value:function(e) {

          var t=JSON.parse(JSON.stringify(e.lineCompress.comCacheElem));

          t.ccp=e.ccp,e.lineCompress.comCache.push(t)
        }

      }

      , {

        key:"updateLineMdInfo",value:function(e,t,n,a) {

          if(0==t||a<0)return!1;

          var o=e.lineMdInfo,i= {

          }

;

          i.idx=a,i.dx=t,o.dxList.push(i);

          var r=t;

          if(r&&!n.glyphGroup.isCharBox()&&Q.a.isPureHeadPunc(n.charCode)) {

            var s= {

            }

;

            s.idx=a,s.dOffset=r,o.dOffsetList.push(s)
          }

          return!0
        }

      }

      , {

        key:"onLineEnd",value:function(e,t) {

          var n=e.lineCompress,a=e.ccp;

          if(!(!n||!n.comCache||n.comCache.length<=0||a<=0)) {

            for(var o=n.comCache.length-1;

            o>=0&&!(n.comCache[o].ccp<a);

            --o);

            if(!(o<0)) {

              var i=n.spaceComList.length,r=n.puncComList.length,s=i+r,l=n.otherComList.length,p=n.comCache[o].length;

              s+l>p&&(s=i+(r-=s+l-p));

              for(var u=e.lineMdInfo,c=0,g=0;

              g<p;

              ++g)if(!((c=g>=s?n.otherComList[g-s].idx:g>=i?n.puncComList[g-i].idx:n.spaceComList[g].idx)>=a)) {

                if(n.comCache[o][g].dx) {

                  var h= {

                  }

;

                  h.idx=c,h.dx=n.comCache[o][g].dx,u.dxList.push(h)
                }

                if(n.comCache[o][g].dOffset) {

                  var d= {

                  }

;

                  d.idx=c,d.dOffset=n.comCache[o][g].dOffset,u.dOffsetList.push(d)
                }

              }

            }

          }

        }

      }

      , {

        key:"addCompSpace",value:function(e) {

          var t=e.thisGlyphIterator,n=t.width,a=t.minWidth;

          if(n<=a)return!1;

          if(t.glyphGroup.isCharBox()||!Q.a.isHeadCompressPunc(t.charCode)||e.lineCompress.curWidth<=a)return!1;

          var o=e.lineCompress;

          o.comAtom= {

          }

          ,o.comAtom.idx=e.ccp;

          for(var i=e.lineMdInfo,r=i.dxList.length-1;

          r>0;

          --r)if(i.dxList[r].idx==o.comAtom.idx)n+=i.dxList[r].dx;

          else if(i.dxList[r].idx<o.comAtom.idx)break;

          if(n<=a)return!1;

          o.comAtom.leftComSpace=n-a,o.comAtom.bOffset=!0,o.puncMaxComSpace+=o.comAtom.leftComSpace,o.puncComList.push(o.comAtom);

          var s= {

            dx:0,dOffset:0
          }

;

          return e.lineCompress.comCacheElem.push(s),!0
        }

      }

      , {

        key:"doCompressAgain",value:function(e,t,n) {

          if(e.hasPuncHang)return!1;

          var a=t.thisGlyphIterator,o=0,i=a.width,r=a.minWidth;

          if(o=a.glyphGroup.isCharBox()||t.lineFlow._canUseMinWidth(a.charCode,n,t.lastGlyphIter,!0)?r:i,t.lineCompress.curWidth=o,0==t.lineCompress.curWidth)return!0;

          var s=this.getNeedSpace(t);

          if(0==s)return!0;

          if(t.lineCompress.bCalcCompressSpace&&!this.hasEnoughSpace(t,s))return!1;

          if(!this.canDoCompress(e,t,n,s))return!1;

          if(!t.lineCompress.bCalcCompressSpace) {

            if(!this.calcInitSpacing(e,t,n))return!1;

            if(!this.hasEnoughSpace(t,s))return!1
          }

          if((s=this.reAdjustSpace(t,n,s))<=0)return!0;

          this.doCompress(e,t,s);

          var l=o-a.width;

          return 0!=l&&this.updateLineMdInfo(t,l,a,t.ccp),t.bLineCompressed=!0,t.curCharRealWidth=t.textEnd-t.charPos,this.addCompSpace(t),!0
        }

      }

      , {

        key:"canDoCompress",value:function(e,t,n,a) {

          var o=t.thisGlyphIterator,i=t.lastGlyphIter,r=o.glyphGroup,s=i.glyphGroup,l=!1;

          t.lineCompress.bPrevPrevIsCNJudgeNextCom&&(l=t.lineCompress.bPrevPrevIsCNJudgeNextCom,t.lineCompress.bPrevPrevIsCNJudgeNextCom=!1);

          var p=!1;

          if(t.lineCompress.bPrevPrevIsFETailPunc&&(p=t.lineCompress.bPrevPrevIsFETailPunc,t.lineCompress.bPrevPrevIsFETailPunc=!1),Q.a.isNonBreakSpace(o.charCode))return!0;

          var u=t.bWordWrap,c=n.papx.prop.getPropVal("kinsoku");

          if(!u&&t.lineCompress.lastNotSpaceGlyph&&(i=t.lineCompress.lastNotSpaceGlyph),Q.a.isNonBreakSpace(i.charCode))return!0;

          var g=Object(Pe.a)(n.chpx.prop.getPropVal("east_asia_language"));

          if(!s.isCharBox()&&Se.a.typoIsLineBreakAfterEx(i.charCode,n,g)) {

            if(c&&(!p||r.isFarEast()&&!Q.a.isAlpha(o.charCode)||s.isFarEast()&&!Q.a.isAlpha(i.charCode)))return!0;

            if(s.isGlyphFarEast()||s.isGlyphSharedFarEast())return!1
          }

          if(Se.a.typoIsLineBreakBefore(o.charCode,n)) {

            if(!r.isFarEast()||Q.a.isAlpha(o.charCode)) {

              var h=t.lastGlyphIter,d=h.glyphGroup;

              if(r.isNormal()&&d.isNormal()&&!Se.a.typoIsLineBreakBefore(h.charCode,n))return!l
            }

            return!(!r.isNormal()||!s.isNormal()||0!=l)||c
          }

          return!u&&(!(t.bLineCompressed&&Q.a.isTibetanMarkInterTsheg(o.charCode)&&Fe.isTxTtibet(Fe.getUsrType(o.charCode)))&&(s=(i=t.lastGlyphIter).glyphGroup,!(!this.isPartOfWord(o)||!this.isPartOfWord(i))&&(!!(s.isEmbedDrawing()||s.isSpec()||Se.a.typoIsLineBreakBefore(i.charCode,n))||!l)))
        }

      }

      ]),e
    }

    (),De=n("0729"),We=n("6b6f"),je=n("95ab"),Ge=n("ffa6"),Ve=n("2879"),ze=n("2339"),Ze=n("6924"),Xe=n("a431"),qe=new ge(de),Je=String.fromCodePoint(z.m),Ke=String.fromCodePoint(z.l),Ye=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"initLine",value:function(e,t,n,a) {

          if(t.zoneBrokenInfo) {

            var o=t.zoneBrokenInfo.zone.textPart.getGcpRange().pos;

            a.locate(o),e.range.reset(o,e.range.end)
          }

          var i=a.pos,r=a.getProps(),s=r.para,l=r.papx,p=e.viewPage.section||a.document.sections.getSection(i);

          t.lineSpacing=Se.a.getLineSpacing(l);

          var u=a.glyphIterator.glyphGroup,g=u&&u.isTransposeCoor;

          t.lineFlow=this,t.vertAlignMode=Object(Xe.a)(l,g),t.gridMode=a.subdocType===c.HeaderFooter||a.subdocType===c.TextboxInHF?De.c:p.getSnapMode(),t.snapToGrid=l.getPropVal("snap_to_grid"),t.bWordWrap=l.getPropVal("word_wrap"),t.paraMarginBefore=l.getPropVal("para_margin_before"),t.paraMarginAfter=l.getPropVal("para_margin_after");

          var h=a.document.getSubDocType(i);

          h===c.HeaderFooter&&(t.snapToGrid=!1);

          var d=n.updatingPack;

          e.rect||(e.rect=O.a.initByRawRect( {

            top:0,left:0,right:t.usableWidth||d.rect.width,bottom:0
          }

          ));

          var y=s.pos;

          for(a.glyphIterator.seek(s.pos),y=s.pos;

          y<s.pos+s.len&&[z.n,z.l].includes(a.glyphIterator.charCode);

          y++)a.glyphIterator.next();

          if(a.glyphIterator.seek(i),i===s.pos&&(t.isFirstLineInPara=!0,e.is_para_first=!0),i===y&&(t.isFirstLineInPara=!0),a.glyphIterator.glyphGroup&&a.glyphIterator.glyphGroup.isMath()) {

            var f=a.document,v=f.mathManager.getMath(i,!0),k=v.pos,m=k+v.len,P=s.pos+s.len;

            t.isOMathPara=(k==s.pos&&!l.hasAutoNum()||k>0&&[Ke,Je].includes(f.getText(k-1,1)))&&(m===P-1||m===P||f.getText(m-1,1)===Je)
          }

          A.execute(t,e,n,a),h!==c.MainText||t.isOMathPara||e.isInTable||e.isInTextFrame||H.adjustMargin(e,t,a),A.updateRectByIndent(e,t,a),t.isFirstLineInPara&&me.execute(t,e,n,a),t.isOMathPara&&(e.isOMathPara=!0),t.isOfficialModeLineBreak=!1,t.isOfficialModeForceNoLineBreak=!1,t.officialMode=a.document.docInfo.officialMode,t.enableOfficialSingleWordNotMakeLine=a.document.docInfo.officialSingleWordRuleEnable,t.enableOfficialModeSpecialWordEnable=a.document.docInfo.officialModeSpecialWordEnable,t.charPos=t.textStart=e.textStart(),t.textEnd=e.textEnd(),t.minCharPos=t.charPos,t.gridHeight=p.getGridHeight(),!a.document.settings.getSnapTextToGridInTable()&&e.isInTable&&(t.gridHeight=0),t.thisGlyphIterator=a.glyphIterator,t.lastGlyphIter=t.thisGlyphIterator.clone(),t.lastVisibleGlyphIter=t.thisGlyphIterator.clone(),t.lastTypoGlyphIter=null,t.ccp=0,t.ccpTypo=0,t.lineCompress= {

          }

          ,t.lineCompress.comAtom= {

          }

          ,t.lineCompress.spaceComList=[],t.lineCompress.puncComList=[],t.lineCompress.otherComList=[],t.lineCompress.lastNotSpaceGlyph=t.thisGlyphIterator.clone(),E.e.TypoJustificationModeExpand==a.document.settings.getJustificationMode()&&(t.lineCompress.bForbidCompress=!0),t.justifmode=a.document.settings.getJustificationMode(),t.lineMdInfo= {

          }

          ,t.lineMdInfo.dxList=[],t.lineMdInfo.dOffsetList=[],t.update_begin=a.pos,t.maxScanPos=t.update_begin,t.lastTabGlyph=null,t.lastTabPos=0,t.firstDecimalPos=0,t.dataStatus=a,t.bForceRenderChar=t.forceRenderChar,t.embedShapes=[],t.isRTL=l.getPropVal("bidi"),t.canDoCompress=function() {

            return!1!==t._canDoCompress&&!!t.updatingZone.canDoCompress()
          }

          ,_e.onLineBegin(e,t,a)
        }

      }

      , {

        key:"processLine",value:function(e,t) {

          t.lineUpdater.updateLine(e,t)
        }

      }

      , {

        key:"acceptLineBreak",value:function(e,t,n) {

          ++t.ccp,++n.typoRange.len,++t.ccpTypo,t.dataStatus.next()
        }

      }

      , {

        key:"checkLineBreak",value:function(e) {

          if(e.curPapx) {

            if(e.dataStatus.papx!=e.curPapx&&e.lineUpdater.packUpdater.selectLinePolicy) {

              var t=e.lineUpdater.packUpdater.selectLinePolicy(e.pack,e.packStatus)!=e.packStatus.getUpdatingLinePolicy();

              if(t) {

                var n=e.lastGlyphIter.glyphGroup;

                n.isRevisionHidden()&&n.isParaBreak()&&e.maxScanPos--
              }

              return t
            }

          }

          else e.curPapx=e.dataStatus.papx;

          return!1
        }

      }

      , {

        key:"processZone",value:function(t,n,a) {

          var o=n.dataStatus;

          n.next=function() {

            n.lastGlyphIter.seekIt(n.thisGlyphIterator),n.thisGlyphIterator=o.next(),n.maxScanPos=Math.max(o.pos,n.maxScanPos),++n.ccp,++a.typoRange.len,n.lastGlyphIter.glyphGroup.isVisible()&&(++n.ccpTypo,-1==t.firstVisibleCcp&&(t.firstVisibleCcp=n.ccp-1),n.lastVisibleGlyphIter.seekIt(n.lastGlyphIter)),n.lastGlyphIter.glyphGroup.isHidden()||n.lastGlyphIter.glyphGroup.isRevisionHidden()||(null===n.lastTypoGlyphIter?n.lastTypoGlyphIter=n.lastGlyphIter.clone():n.lastTypoGlyphIter.seekIt(n.lastGlyphIter))
          }

;

          var i=!1,r=n.lineUpdater,s=o.document.settings.getSplitPgBreakAndParaMark();

          for(n.thisGlyphIterator=o.glyphIterator;

          !(i=r.isDataEnd(t,n))&&!e.checkLineBreak(n,o);

          n.next()) {

            var l=n.thisGlyphIterator.glyphGroup;

            if(l&&!l.isRevisionHidden()) {

              if(l.isFootnote()||l.isEndnote()||l.isFootEndNotePlaceholder()) {

                var p=r.selectZonePolicyByFootnoteEndnote(t,n,l);

                if(p&&p!==n.curPolicy) {

                  n.nextZonePolicy=p;

                  break
                }

              }

              if(o.isChpxBegin&&o.chpx.prop) {

                var u=r.selectZonePolicyByChpxBegin(t,n);

                if(u&&u!==n.curPolicy) {

                  n.nextZonePolicy=u;

                  break
                }

              }

              if(l.isSpec()) {

                var c=r.selectZonePolicyBySpecChar(t,n,l);

                if(c&&c!==n.curPolicy) {

                  n.nextZonePolicy=c;

                  break
                }

              }

              if(o.isChpxBegin) {

                var g=r.selectTextZonePolicy(t,n);

                if(g&&g!==n.curPolicy) {

                  n.nextZonePolicy=g;

                  break
                }

              }

              if(l.isParaBreak()) {

                t.isLineBroken=!0;

                var h=!0,d=o.pos+1,y=o.makeGlyphAt(d);

                if(y&&y.glyphGroup&&y.glyphGroup.isSepBreak()&&!y.glyphGroup.isRevisionHidden()&&(h=!1),y&&y.free(),h) {

                  !y&&t.isPageBrokenParaMark||e.acceptLineBreak(t,n,a);

                  break
                }

              }

              else {

                if(!l.isHidden()&&!l.isSpecHidden()&&l.isClusterStart()||l.isMath()) {

                  if(t.isPageBrokenParaMark&&!l.isSepBreak())break
                }

                else {

                  var f=!0;

                  if(l.isSepBreak()&&l.isHidden()) {

                    var v=o.getProps().para;

                    v&&v.pos===l.pos&&(f=!1),t.isLineBroken=!0
                  }

                  if(f)continue
                }

                if(l.isLineBreak()) {

                  t.isLineBroken=!0,t.isSoftLineBroken=!0,e.acceptLineBreak(t,n,a);

                  break
                }

                if(l.isColBreak()) {

                  t.isLineBroken=!0,t.isPackBroken=!0,0!==n.ccp&&0!==n.ccpTypo||(t.isControlLine=!0);

                  var k=!0;

                  if(n.thisGlyphIterator.charCode==z.n) {

                    t.isPageBroken=!0;

                    var m=o.bodyRange.end,P=o.pos+1;

                    if(s) {

                      e.acceptLineBreak(t,n,a);

                      break
                    }

                    for(var b= {

                      ccp:n.ccp,zoneTypoRangeLen:a.typoRange.len,dataStatusPos:o.pos
                    }

;

                    P<m;

                    ) {

                      var T=o.makeGlyphAt(P);

                      if(!T)break;

                      if(!(T.glyphGroup.isDrawing()||T.glyphGroup.isSepBreak()||T.glyphGroup.isHidden()||T.glyphGroup.isSpecHidden())) {

                        if(T.glyphGroup.isParaBreak()&&P!==m-1) {

                          k=!1,t.isPageBrokenParaMark=!0,T.free();

                          break
                        }

                        n.ccp=b.ccp,a.typoRange.len=b.zoneTypoRangeLen,o.locate(b.dataStatusPos),T.free();

                        break
                      }

                      if(++n.ccp,++a.typoRange.len,n.dataStatus.next(),T.glyphGroup.isSepBreak()&&T.glyphGroup.isVisible())break;

                      T.free(),++P
                    }

                  }

                  if(k) {

                    e.acceptLineBreak(t,n,a);

                    break
                  }

                }

                else {

                  if(l.isSepBreak()) {

                    t.isLineBroken=!0;

                    0!==n.ccp&&0!==n.ccpTypo||(t.isControlLine=!0),t.isPackBroken=!0,e.acceptLineBreak(t,n,a);

                    break
                  }

                  var x=!0;

                  if(l.isMath()) {

                    var S=n.thisGlyphIterator.position;

                    if(x=this.processMath(t,n,o)) {

                      var _=n.thisGlyphIterator.position-S;

                      n.ccp+=_,a.typoRange.len+=_,o.locate(o.pos+_)
                    }

                  }

                  else if(l.isNormal()||l.isFarEast()||l.isZero()||l.isGlyphComplex()||l.isDrawing())x=this.processNormalChar(t,n,o);

                  else if(l.isSpace())x=this.processSpace(t,n,o);

                  else if(l.isEmbedDrawing()) {

                    if((x=this.processEmbedDrawing(t,n,o))&&0===n.ccpTypo&&l.isOleEmbedDrawing()&&Object(N.e)(n.charPos,n.textEnd)) {

                      n.next();

                      break
                    }

                  }

                  else l.isTab()&&(x=this.processTab(t,n,o));

                  if(!x&&!n.bForceRenderChar)break;

                  l.isVisible()&&(n.bForceRenderChar=!1)
                }

              }

            }

          }

          return i?n.hasNextZone?U.a.Pass:U.a.DataEnd:t.isLineBroken?U.a.LineBroken:n.nextZonePolicy?U.a.Pass:U.a.LineEnd
        }

      }

      , {

        key:"forward",value:function(e,t) {

          var n=arguments.length>2&&void 0!==arguments[2]&&arguments[2];

          e.charPos+=t,e.bLineCompressed&&!n&&(e.charPos=e.textEnd),e.canDoCompress()?e.minCharPos+=e.thisGlyphIterator.minWidth:e.minCharPos+=t
        }

      }

      , {

        key:"processNormalChar",value:function(t,n,a,o) {

          var i=o,r=!0;

          t.hasHangPunc&&(r=!1);

          var s=n.thisGlyphIterator;

          "."===s.char&&qe.setDecimalTabContext(n);

          var l=!1;

          if(n.bLineCompressed)return(r=!!He.doCompressAgain(t,n,a)||_e.execute(t,n,a))&&(this.forward(n,n.curCharRealWidth),n.lineCompress.bForbidCompress||n.lineCompress.lastNotSpaceGlyph.seekIt(n.thisGlyphIterator)),r;

          if(E.d.Typo_GridMode_SnapText==n.gridMode||n.ccp>1||s.width==s.lineHeaderWidth)i=s.width;

          else {

            var p=s.glyphGroup.papx;

            "R2L"!=n.pack.textflow.corX&&p.topline_punct&&!s.glyphGroup.chpx.getPropVal("fit_text_id")&&(l=Q.a.isHeadCompressPunc(s.charCode),i=s.lineHeaderWidth,n.bSpecAdjed=!0)
          }

          return o&&(i=o),i||(i=s.width),n.curCharRealWidth=i,Object(N.e)(n.charPos+i,n.textEnd)&&(r=!!n.bForceRenderChar||this.dealLineExceed(t,n,a,i)),r&&(this.forward(n,n.curCharRealWidth),l&&e.compLineHeadPunc(n,s),n.lineCompress.bForbidCompress||n.lineCompress.lastNotSpaceGlyph.seekIt(n.thisGlyphIterator)),r
        }

      }

      , {

        key:"compLineHeadPunc",value:function(t,n) {

          if(0===t.ccp&&E.d.Typo_GridMode_SnapText!=t.gridMode) {

            var a=n.lineHeaderWidth-n.width;

            0!=a&&e.advanceLineMdInfo(t,a,n,t.ccp-1)
          }

        }

      }

      , {

        key:"advanceLineMdInfo",value:function(e,t,n,a) {

          if(0==t||a<0)return!1;

          var o=e.lineMdInfo,i= {

          }

;

          i.idx=a,i.dx=t,o.dxList.push(i);

          var r=t;

          if(r&&!n.glyphGroup.isCharBox()&&Q.a.isPureHeadPunc(n.charCode)) {

            var s= {

            }

;

            s.idx=a,s.dOffset=r,o.dOffsetList.push(s)
          }

          return!0
        }

      }

      , {

        key:"dealLineExceed",value:function(e,t,n,a) {

          var o=!1;

          if(o||t.lineCompress.bForbidCompress||this.processCharEx(e,t,n,a)&&(o=!0),!o&&_e.execute(e,t,n)&&(o=!0),!o&&E.d.Typo_GridMode_SnapText!=t.gridMode) {

            var i=0,r=t.thisGlyphIterator;

            i=t.lineCompress.bForbidCompress&&Q.a.isTailCompressPunc(r.charCode)?r.width:r.mi.lineTailWidth,Object(N.e)(t.charPos+i,t.textEnd)||(o=!0)
          }

          return o
        }

      }

      , {

        key:"processCharEx",value:function(e,t,n,a) {

          var o=a,i=this.calcNeedSpace(t,o),r=t.thisGlyphIterator,s=r.glyphGroup,l=!1;

          if(s.chpx.getPropVal("fit_text_id"))return!1;

          if(s.isCharBox()||this._canUseMinWidth(r.charCode,n,t.lastGlyphIter,!1)) {

            var p=r.minWidth,u=this.adjCurGlyph(p,o,i);

            l=u.bRet,o=u.lineTailWidth,i=u.needSpace
          }

          return l?this.reProcessCurGlyph(e,t,r,o,n):!!He.doFirstCompress(e,t,n)
        }

      }

      , {

        key:"calcNeedSpace",value:function(e,t) {

          var n=t+e.charPos-e.textEnd;

          return n<0&&(n=0),n
        }

      }

      , {

        key:"adjCurGlyph",value:function(e,t,n) {

          return 0!=n&&t>e&&t-e>=n? {

            bRet:!0,lineTailWidth:t-n,needSpace:0
          }

          : {

            bRet:!1,lineTailWidth:t,needSpace:n
          }

        }

      }

      , {

        key:"reProcessCurGlyph",value:function(e,t,n,a,o) {

          t.curCharRealWidth=a;

          var i=a-n.width;

          0!=i&&He.updateLineMdInfo(t,i,n,t.ccp),t.lineCompress.lastNotSpaceGlyph.seekIt(t.thisGlyphIterator),t.bLineCompressed=!0;

          var r=t.lastGlyphIter;

          r&&r.glyphGroup.isFarEast()&&(o.papx.prop.getPropVal("kinsoku")&&!r.glyphGroup.isCharBox()&&Q.a.isHeadPunc(r.charCode)||(t.lineCompress.bPrevPrevIsCNJudgeNextCom=!0),Q.a.isTailPunc(r.charCode)&&(t.lineCompress.bPrevPrevIsFETailPunc=!0));

          return!0
        }

      }

      , {

        key:"processSpace",value:function(e,t,n) {

          var a=t.thisGlyphIterator,o=a.width,i=t.lastGlyphIter,r=t.lastTypoGlyphIter,s=!0;

          (t.bWordWrap||Q.a.isNonBreakSpace(a.charCode)||t.charPos>t.textEnd&&e.hasHangPunc||t.isRTL||t.forbidSpaceExceed||n.data.doc.settings.getWrapTrailSpaces()&&Object(N.e)(t.charPos,t.textEnd))&&(s=!1),a.glyphGroup.chpx.getPropVal("fit_text_id")&&(s=!1);

          var l=!0;

          if(t.charPos+o>t.textEnd&&!t.bForceRenderChar)if(s&&Object(N.e)(t.charPos,t.textEnd)&&!e.hasPuncHang&&r&&!Q.a.isNormalSpace(r.charCode)&&!Q.a.isFullWidthSpace(r.charCode)&&(s=!1),s&&!Q.a.isLineFeed(a.charCode)) {

            if(e.isOverLineEndBySpace=!0,!t.lineCompress.bLESsCanCompress&&t.charPos<=t.textEnd&&!t.lineCompress.bForbidCompress) {

              if(t.lineCompress.bExistLESs=!0,i&&Q.a.isNormalSpace(i.charCode)||i&&Q.a.isFullWidthSpace(i.charCode))t.lineCompress.bLESsCanCompress=!0;

              else if(Q.a.isNormalSpace(a.charCode))t.lineCompress.bLESsCanCompress=!0;

              else if(Q.a.isFullWidthSpace(a.charCode)) {

                var p=Object(B.j)(n.document.defFontSize())/2;

                (r&&r.glyphGroup.isGlyphSharedNormal()||r&&r.glyphGroup.isGlyphNormal())&&(p/=2),t.charPos+o-t.textEnd<=p&&(t.lineCompress.bLESsCanCompress=!0)
              }

              t.itOverLineEndFirstSpaceAssigned||(t.itOverLineEndFirstSpaceAssigned=!0,t.overLineEndFirstSpacePos=n.pos)
            }

            l=!0
          }

          else l=!1,t.lineCompress.bForbidCompress||(l=t.bLineCompressed?He.doCompressAgain(e,t,n):this.processCharEx(e,t,n,o));

          if(l) {

            var u=t.updatingZone;

            u.parent&&u.parent.inEqZone&&a.mi?this.forward(t,a.mi.realWidth,s):this.forward(t,o,s),!t.lineCompress.bForbidCompress&&Q.a.isNonBreakSpace(a.charCode)&&t.lineCompress.lastNotSpaceGlyph.seekIt(t.thisGlyphIterator)
          }

          return l
        }

      }

      , {

        key:"processEmbedDrawing",value:function(e,t,n) {

          var a=!0,i=t.thisGlyphIterator,r=i.glyphGroup,s=t.embedPolicy.create(e,t,n.pos);

          if(s&&i.mi) {

            var l=o()( {

            }

            ,s.size);

            if(s.anchor.hasVaildEffectExtents()) {

              var p=s.visualRotation;

              if(0!==p&&n.document.settings.getCompatibilityMode()>12) {

                var u=O.a.initByOriginAndSize( {

                  x:0,y:0
                }

                ,l);

                Object(Ze.b)(p,u),l.width=u.width,l.height=u.height
              }

              var c=s.anchor.effectExtents,g=c.left,h=c.top,d=c.right,y=c.bottom;

              l.width+=Object(B.j)(g+d),l.height+=Object(B.j)(h+y)
            }

            else if(s.isPresetDrawing) {

              var f=s.innerBoundary;

              if(f) {

                var v=O.a.initByOriginAndSize( {

                  x:0,y:0
                }

                ,l),k=Math.min(v.left,f.left),m=Math.max(v.right,f.right),P=Math.min(v.top,f.top);

                l= {

                  width:m-k,height:Math.max(v.bottom,f.bottom)-P
                }

              }

            }

            else {

              var b=s.innerBoundary;

              if(b) {

                var T=O.a.initByOriginAndSize( {

                  x:0,y:0
                }

                ,l),x=s.rotation;

                0!==x&&Object(Ze.b)(x,T);

                var S=Math.min(T.left,b.left),_=Math.max(T.right,b.width),w=Math.min(T.top,b.top);

                l= {

                  width:_-S,height:Math.max(T.bottom,b.bottom)-w
                }

              }

            }

            var C=l.width,L=l.height,I=t.pack.textflow,R="L2R"===I.corX&&"T2B"===I.corY,M=0;

            r&&r.chpx&&r.chpx.position&&(M=Object(B.j)(r.chpx.position)),s.isExclusive&&(C=t.usableWidth,t.hasExclusiveEmbed=!0);

            var U=Object(Xe.a)(r.papx,r.isTransposeCoor);

            if(R) {

              i.mi.setFixedWidth(C);

              var A=0,E=0;

              "top"==U||1==U?E=L:A="middle"==U||2==U?E=L/2:L,A+=M,E-=M,i.setMetrics( {

                ascent:A,descent:E,measureAscent:A,measureDescent:E,height:L
              }

              )
            }

            else {

              i.mi.setFixedWidth(L);

              var N=0,F=0;

              "top"==U||1==U?F=C:N="middle"==U||2==U?F=C/2:C,N+=M,F-=M,i.setMetrics( {

                ascent:N,descent:F,measureAscent:N,measureDescent:F,height:C
              }

              )
            }

            a=this.processNormalChar(e,t,n,C)
          }

          return a&&(e.hasExclusiveEmbed=t.hasExclusiveEmbed,t.embedPolicy.add(e,t,s)),a
        }

      }

      , {

        key:"processTab",value:function(e,t,n) {

          var a=!0;

          t.thisGlyphIterator.glyphGroup.isTab()&&(qe.updateTabGlyph(t),qe.execute(t,e,n)||(a=!1));

          return a
        }

      }

      , {

        key:"getCellStyle",value:function(e,t,n) {

          if(!t)return null;

          var a=Ve.a.init(t,n);

          return a&&a.getCellStyle(t.tablecells.findIndex((function(t) {

            return e===t
          }

          )),e)
        }

      }

      , {

        key:"getOutShd",value:function(t,n) {

          for(var a=t.getWholePath(),o=a[a.length-1],i=o.length-1;

          i>=0;

          --i) {

            var r=o[i];

            if(r instanceof We.c) {

              var s=r.style||e.getCellStyle(r,o[i-1],n);

              if(s&&s.shd) {

                var l=s.shd.backColor,p=new je.c(l).colorEx;

                if(p!==je.a)return p
              }

            }

            else if(r instanceof Ge.a) {

              var u=r.anchor,c=u&&u.shapeData&&u.shapeData.style;

              if(c) {

                var g=c.fillColor&&c.fillColor.toRGB;

                if(g)return g.length>7&&(g="#"+g.slice(3,g.length)),g
              }

            }

          }

        }

      }

      , {

        key:"processMath",value:function(t,n,a) {

          var o=n.thisGlyphIterator,i=function(e) {

            var o=e.pos,i=n.embedPolicy.create(t,n,o),r=a.glyphpool.glyphBuff.getMi(o);

            if(i&&r) {

              var s=i.size.width,l=i.size.height,p=l;

              r.setFixedWidth(s),e.metrics= {

                ascent:p,descent:0,measureAscent:p,measureDescent:0,height:l
              }

              ,e.shape=i
            }

          }

          ,r=function(e) {

            var n=e.pos,o=t.viewPage,i=a.data.doc,r=void 0,s=void 0;

            if(e.isFootnote())r=i.footnotes.getNote(n),s=!0;

            else if(e.isEndnote())r=i.endnotes.getNote(n),s=!1;

            else {

              r=(s=i.getSubDocType(n)===c.Footnote)?i.footnoteBodys.getRefByPos(n):i.endnoteBodys.getRefByPos(n)
            }

            return r?Object(ze.g)(r,s,o,i):" "
          }

          ,s=n.isOMathPara,l=a.data.typoinfo.mathCache,p=e.getOutShd(t,a.data),u=s?l.get(o.position,n.textEnd-n.textStart,i,r,p):l.slice(o.position,n.textEnd-n.charPos,i,r);

          if(u) {

            var g=!0;

            if(n.charPos+u.width>n.textEnd&&!n.bForceRenderChar&&(g=!1),g) {

              n.charPos+=u.width,n.minCharPos+=u.width,n.thisGlyphIterator=a.makeGlyphAt(o.position+u.len-1);

              var h=u.getEmbeds();

              h&&h.length&&h.forEach((function(e) {

                n.embedPolicy.add(t,n,e.data.shape)
              }

              ))
            }

            return o.isHidden()||o.glyphGroup.unSetSpecHiddenFlag(),u.isBreak&&(n.isLineBroken=!0),g
          }

          return this.processNormalChar(t,n,a)
        }

      }

      , {

        key:"endLine",value:function(e,t) {

          var n=t.dataStatus;

          t.rollBack=function(n,a) {

            t.ccp-=a;

            for(var o=a;

            o>0;

            ) {

              var i=e.zones[e.zones.length-1];

              if(!i)break;

              i.typoRange.len<=o?((o-=i.typoRange.len)<=0&&n.locate(i.getDataRange().pos),e.zones.pop()):(i.rollBack(o,n),o=0)
            }

            t.thisGlyphIterator=n.glyphIterator,t.lastGlyphIter.seek(n.pos-1)
          }

          ,qe.updateTabGlyph(t),_e.onLineEnd(e,t,n);

          var a=0;

          !n.isDataEnd&&!e.isLineBroken&&t.ccp>0&&!e.zoneExceed&&(a=this.dealLineRule(e,t,n),a+=this._lineEndHideCharFallBack(e,t,n)),e.isOfficialModeLineBreak=t.isOfficialModeLineBreak,t.lineCompress.bForbidCompress||He.onLineEnd(t,e,a),e.lineMdInfo=t.lineMdInfo;

          var o=n.pos;

          e.range.reset(t.update_begin,o),e.textWidth=t.charPos+(e.after_indent||0),Ne.calcHeight(e,t,n),t.lastGlyphIter&&t.lastGlyphIter.free()
        }

      }

      , {

        key:"dealLineRule",value:function(e,t,n) {

          if(t.backup=function(e,t,n) {

            var a=e.zones.map((function(e) {

              return {

                zone:e,len:e.typoRange.len
              }

            }

            ));

            return {

              dataStatusPos:n.pos,lineStatusBak:t,lineCcpBackup:t.ccp,zonesBackup:a
            }

          }

          ,t.restore=function(e,t,n,a) {

            n.locate(a.dataStatusPos),a.lineStatusBak.ccp=a.lineCcpBackup,e.zones=a.zonesBackup.map((function(e) {

              var t=e.zone;

              return t.resetLen(e.len),t
            }

            ))
          }

          ,t.officialMode!==ve.OfficialMode_Invalid&&t.enableOfficialModeSpecialWordEnable) {

            var a=n.document.specialWordMgr;

            a.setSpecialWord(n.document.docInfo.specialwords),a.fetchFlag(n)
          }

          !t.isOfficialModeForceNoLineBreak&&n.subdocType<=c.TextboxInHF&&t.officialMode!==ve.OfficialMode_Invalid&&t.embedShapes&&t.embedShapes.length>0&&(t.isOfficialModeForceNoLineBreak=!0);

          var o=Object(Pe.a)(t.lastGlyphIter.glyphGroup.chpx.getPropVal("east_asia_language")),i=Object(Pe.a)(n.chpx.prop.getPropVal("complex_language")),r=t.backup(e,t,n),s=!1,l=!1,p=!1,u=Ce.firstExecute(e,t,n);

          do {

            if(l|=s=u,u=!1,t.bWholeLineBack)break;

            if(l|=s|=Ce.execute(e,t,n),t.bWholeLineBack) {

              p=!0;

              break
            }

            var g=n.pos;

            if(l|=s=Oe.execute(e,t,n)&&g!=n.pos,t.bWholeLineBack) {

              p=!0;

              break
            }

            if(l|=s|=Be.execute(e,t,n,o,i),t.bWholeLineBack&&t.bForceRenderChar) {

              p=!0;

              break
            }

            if(n.pos===t.update_begin) {

              p=!0;

              break
            }

            var h=t.backup(e,t,n),d=n.pos;

            if(!s&&d!==t.update_begin&&(--d,!t.bWordWrap))for(;

            d!==t.update_begin;

            ) {

              var y=n.makeGlyphAt(d);

              if(!Q.a.isNormalSpace(y.charCode)&&!Q.a.isFullWidthSpace(y.charCode)) {

                y.free();

                break
              }

              --d,y.free()
            }

            var f=n.makeGlyphAt(d);

            if(!s&&Q.a.isNonBreakSpace(f.charCode)) {

              if(d===t.update_begin) {

                p=!0;

                break
              }

              if(n.locate(d),l|=s|=Be.execute(e,t,n),p)break
            }

            n.locate(d);

            var v=n.makeGlyphAt(d),k=n.papx.prop.getPropVal("kinsoku");

            if(s||v.glyphGroup.isCharBox()||!n.document.settings.isFirstChar(v.charCode,o,i)&&!Oe.isHeadPunc(v.charCode)) {

              if(!s&&k&&!t.lastGlyphIter.glyphGroup.isCharBox()&&(n.document.settings.isFirstChar(t.lastGlyphIter.charCode,o,i)||Oe.isHeadPunc(t.lastGlyphIter.charCode))) {

                for(var m=n.pos,P=n.makeGlyphAt(m);

                m!=t.update_begin&&P.glyphGroup.isHidden();

                )--m,P.free(),P=n.makeGlyphAt(m);

                if(m==t.update_begin) {

                  p=!0,P&&P.free();

                  break
                }

                if((Se.a.typoIsLineBreakAfter(P.charCode,n)||Oe.isHeadPunc(P.charCode))&&(n.locate(m),l=s|=Oe.execute(e,t,n),t.bWholeLineBack)) {

                  p=!0,P.free();

                  break
                }

                P&&P.free()
              }

            }

            else {

              if(d==t.update_begin) {

                p=!0,v.free();

                break
              }

              if(l=s|=Oe.execute(e,t,n),t.bWholeLineBack) {

                p=!0,v.free();

                break
              }

            }

            v&&v.free(),s||p||t.restore(e,t,n,h)
          }

          while(s&&!p);

          var b=n.pos,T=n.makeGlyphAt(b);

          if(T.position!=t.update_begin&&!T.glyphGroup.isTab()) {

            do {

              T.prev()
            }

            while(T.position!=t.update_begin&&T.glyphGroup.isHidden());

            var x=T.glyphGroup.isTab();

            x&&T.position==t.update_begin&&(p=!0),x&&(b=T.position,l=!0)
          }

          T.free();

          var S=0;

          if(t.restore(e,t,n,r),l||p) {

            if(p&&t.itOverLineEndFirstSpaceAssigned&&(b=t.overLineEndFirstSpacePos,p=!1,Ce.extendHiddenBefore(t,n,n.update_begin,b),e.hasPuncHang)) {

              var _=b;

              --_;

              for(var w=n.makeGlyphAt(_);

              w.glyphGroup.isHidden()&&n.update_begin!=_;

              )--_,--b,w.free(),w=n.makeGlyphAt(_);

              var C=n.document.settings.getFELineBreak11();

              if(Q.a.isDefaultHangPunc(w.charCode,C))for(--_,--b,w=n.makeGlyphAt(_);

              w.glyphGroup.isHidden()&&n.update_begin!=_;

              )--_,--b,w.free(),w=n.makeGlyphAt(_);

              w&&w.free(),t.lastGlyphIter.seek(_)
            }

            if((p=p||b==t.update_begin)&&t.forceRenderChar)return 0;

            for(var L=n.pos-b;

            b<n.pos;

            ) {

              var I=n.makeGlyphAt(b);

              !I.glyphGroup.isHidden()&&I.glyphGroup.isClusterStart()&&++S,++b
            }

            t.rollBack(n,L)
          }

          return S
        }

      }

      , {

        key:"_lineEndHideCharFallBack",value:function(e,t,n) {

          for(var a=t.ccp-1,o=n.makeGlyphInLineAt(t.ccp-1,e);

          a>=0&&(!o.glyphGroup||o.glyphGroup.isMath()||Ce.isHiddenCanSkipGlyph(t,o));

          --a,o.prev());

          if(o&&o.free(),a<t.ccp-1) {

            if(t.forceRenderChar&&a<0)return 0;

            var i=t.ccp-a-1;

            return t.rollBack(n,i),i
          }

          return 0
        }

      }

      , {

        key:"_canUseMinWidth",value:function(e,t,n,a) {

          var o=Se.a.typoIsLineBreakAfterOrHeadPunc(e,t),i=!o;

          if(o)(Q.a.isHeadPunc(e)||Q.a.isTailPunc(e))&&Se.a.typoIsLineBreakBefore(e,t)&&(i=!0);

          else if(Q.a.isTailPunc(e)) {

            var r=t.getProps(),s=Object(Pe.a)(r.chpx.getPropVal("east_asia_language")),l=t.papx.prop.getPropVal("kinsoku");

            !l||(a?Se.a.typoIsLineBreakBeforeEx(e,t,s):Se.a.typoIsLineBreakBefore(e,t))||n.glyphGroup.isCharBox()&&Se.a.typoIsLineBreakAfter(n.charCode,t)||(i=!1),l||(i=!1)
          }

          return i
        }

      }

      ]),e
    }

    (),Qe=n("968d"),$e=n("e4e3"),et=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"onLineBegin",value:function(t,n,a,o) {

          var i=n.dataStatus,r=i.pos;

          a.border= {

            left_width:0,right_width:0,before_width:0,after_width:0
          }

;

          var s=void 0,l=void 0;

          if(n.lastLine) {

            i.locate(n.lastLine.range.begin);

            var p=i.getProps(),u=p.papx,c=p.para;

            u&&c&&(s=u,l=c)
          }

          i.locate(a.range.begin);

          var g=i.getProps(),h=g.papx,d=g.para;

          i.rollback(r);

          var y=1===t.lines.length&&!o.isWebMode,f=s&&!(y&&l.pos===d.pos)&&e._isMergeBorder(s,h)||!1;

          e._initParaBorder(n,o,s,f,y),(i.isPapxBegin||n.lastLine&&n.lastLine.isControlLine)&&(a.border.before_width=o.paraBorder.borderBefore),a.border.left_width=o.paraBorder.borderLeft,a.border.right_width=o.paraBorder.borderRight
        }

      }

      , {

        key:"onUpdatingLineRejected",value:function(t,n) {

          if(n.lastLine) {

            var a=n.dataStatus.final.getPapx(n.lastLine.range.begin);

            a&&(n.updatingLine.range.begin<a.pos||n.updatingLine.range.begin>=a.end)&&(n.lastLine.border.after_width=e._calcBdrWidth(a.prop.border_bottom),n.lastLine.sublines&&n.lastLine.sublines.forEach((function(e) {

              e.border.after_width=n.lastLine.border.after_width
            }

            )))
          }

        }

      }

      , {

        key:"onLineEnd",value:function(t,n,a,o) {

          if(a.isHidden||a.isControlLine)a.border= {

            left_width:0,right_width:0,before_width:0,after_width:0
          }

;

          else {

            var i=n.dataStatus,r=i.pos;

            if(a.is_para_last) {

              var s=void 0;

              a.range.end<n.bodyRange.pos+n.bodyRange.len&&(i.locate(a.range.end),s=i.getProps().papx),i.locate(a.range.begin);

              var l=i.getProps().papx;

              i.rollback(r),l&&s&&e._isMergeBorder(l,s)||!1?l.border_between&&l.border_between.style&&l.border_between.style!==Qe.l?a.border.after_width=e._getBorderMargin(l.border_top):a.border.after_width=0:a.border.after_width=o.paraBorder.borderAfter
            }

          }

        }

      }

      , {

        key:"onPackDone",value:function(t) {

          if(t.lastLine) {

            var n=t.hostStatus.updatingPack;

            if(n&&0!==n.lines.length) {

              var a=t.dataStatus,o=t.updatingLineStatus,i=a.pos,r=a.getProps().papx;

              a.locate(a.pos-1);

              var s=a.getProps().papx;

              a.rollback(i),(s&&r&&e._isMergeBorder(s,r)||!1)&&null!=o.paraBorder&&(t.lastLine.border.after_width=o.paraBorder.borderAfter)
            }

          }

        }

      }

      , {

        key:"_isMergeBorder",value:function(t,n) {

          if(!t&&!n)return!0;

          if(t&&n) {

            var a=!1,o= {

            }

            ,i= {

            }

            ,r= {

            }

            ,s= {

            }

;

            if(t.getPropVal("bidi")?(o=e._getRightIndent(t),r=e._getLeftIndent(t)):(o=e._getLeftIndent(t),r=e._getRightIndent(t)),n.getPropVal("bidi")?(i=e._getRightIndent(n),s=e._getLeftIndent(n)):(i=e._getLeftIndent(n),s=e._getRightIndent(n)),o.value===i.value&&r.value===s.value&&(a=!0),a&&e._isBorderVauleEqual(t.border_top,n.border_top)&&e._isBorderVauleEqual(t.border_bottom,n.border_bottom)&&e._isBorderVauleEqual(t.border_right,n.border_right)&&e._isBorderVauleEqual(t.border_left,n.border_left))return!0
          }

          return!1
        }

      }

      , {

        key:"_calcBdrWidth",value:function(t) {

          return(e._getBorderWidth(t)||0)+e._getBorderMargin(t)
        }

      }

      , {

        key:"_getBorderMargin",value:function(e) {

          return e?Object(B.j)(e.margin||0):0
        }

      }

      , {

        key:"_getBorderWidth",value:function(e) {

          if(!e||!e.style||e.style===Qe.l)return 0;

          var t=e.lineWidth||0;

          return Object(B.j)(t+Se.a.getExBorderWidth(e.style,t))
        }

      }

      , {

        key:"_initParaBorder",value:function(t,n,a,o,i) {

          var r=t.dataStatus.papx.prop,s=r.border_bottom,l=r.border_top,p=r.border_left,u=r.border_right;

          if(n.paraBorder= {

          }

          ,n.paraBorder.borderLeft=e._calcBdrWidth(p),n.paraBorder.borderRight=e._calcBdrWidth(u),n.paraBorder.borderBefore=0,n.paraBorder.borderAfter=e._calcBdrWidth(s),t.lastLine&&a&&o&&!i) {

            if(t.lastLine) {

              var c=a.border_between;

              c&&c.style&&c.style!==Qe.l&&(n.paraBorder.borderBefore=e._getBorderWidth(c)+e._getBorderMargin(l))
            }

          }

          else n.paraBorder.borderBefore=e._calcBdrWidth(l)
        }

      }

      , {

        key:"_isBorderVauleEqual",value:function(e,t) {

          return!e&&!t||!(!e||!t)&&Object($e.a)( {

            color:e.color,lineWidth:e.lineWidth,margin:e.margin,sytle:e.style,styleType:e.styleType
          }

          , {

            color:t.color,lineWidth:t.lineWidth,margin:t.margin,sytle:t.style,styleType:t.styleType
          }

          )
        }

      }

      , {

        key:"_getLeftIndent",value:function(t) {

          var n= {

            fIsAbs:!0,value:0
          }

;

          t.left_indent_chars?(n.fIsAbs=!1,n.value=t.left_indent_chars):n.value=t.left_indent_abs||0;

          var a=e._getHangIndent(t);

          return a.value<0&&n.fIsAbs&&(a.fIsAbs?n.value+=a.value:n.value=0),n
        }

      }

      , {

        key:"_getRightIndent",value:function(e) {

          var t= {

            fIsAbs:!0,value:0
          }

;

          return e.right_indent_chars?(t.fIsAbs=!1,t.value=e.right_indent_chars):t.value=e.right_indent_abs||0,t
        }

      }

      , {

        key:"_getHangIndent",value:function(e) {

          var t= {

            fIsAbs:!0,value:0
          }

;

          return e.first_line_indent_chars?(t.fIsAbs=!1,t.value=e.first_line_indent_chars):t.value=e.first_line_indent_abs||0,t
        }

      }

      ]),e
    }

    (),tt=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"onLineBegin",value:function(t,n,a,o) {

          var i=n.dataStatus,r=i.papx.prop,s=i.lastPapx.good&&i.lastPapx.prop;

          n.isMergeParaSpacing=i.document.settings.getIsMegerParaSpacing(),e._initParaSpacing(n,o),s&&r.contextual_spacing&&e._isObjectValueEqual(s.basestyle,r.basestyle)&&(o.paraSpace.beforeSpace>0&&k("[typo] zeroBeforeSpacing: "+i.pos+", contextual spacing"),o.paraSpace.beforeSpace=0,o.paraSpace.isAutoBeforeSpace=!1),a.originParaSpace=o.paraSpace,a.after_space=0,a.before_space=0;

          var l=0;

          if(i.pos>n.bodyRange.pos) {

            var p=i.makeGlyphAt(i.pos-1);

            p?(l=p.charCode,p.free()):console.warn("此处有问题，需排查原因.")
          }

          if(!(i.pos>0&&i.pos!==i.getProps().para.pos)||l&&(l===z.m||l===z.l||l===z.n)&&i.pos-1===i.getProps().para.pos) {

            var u=n.lastLine;

            if(0===n.updatingLineTop&&l&&(z.n===l||z.l===l)) {

              var c=n.prevPack;

              if(u&&u.isControlLine&&c) {

                var g=c.lines;

                u=g&&g.length>1?g[g.length-2]:null
              }

            }

            var h=u&&u.isSnippetLine&&u.isWrapTable;

            if(u&&u.isSnippetLine) {

              var y=t.lines,f=y.indexOf(u);

              if(void 0!==f) {

                u=null;

                for(var v=f-1;

                v>=0;

                --v) {

                  var m=y[v];

                  if(m&&!m.isSnippetLine&&!m.isHidden) {

                    u=m;

                    break
                  }

                }

              }

            }

            if(o.isWebMode||0!==n.updatingLineTop||!l||z.p===l||z.n===l||z.l===l)if(u) {

              var P=i.glyphIterator.charCode;

              if(z.n!==P&&z.l!==P)if(n.isMergeParaSpacing) {

                if(!(r.hasAutoNum()&&s&&r.list_id&&s.list_id&&r.list_id===s.list_id&&r.para_margin_before_auto)) {

                  if(l&&l===z.p) {

                    var b=i.final.getPapx(i.pos,d.b.Exclude).prop,T=this.getAfterSpace(b),x=0;

                    if(b.para_margin_after_auto)x=n.isMergeParaSpacing?Object(B.j)(e.AUTO_DEFUALT_SPACING):Object(B.j)(b.value);

                    else if(T.isAbs)x=Object(B.j)(T.value);

                    else {

                      var S=i.document.sections.getSection(i.pos-1),_=S.getGridHeight()||0,w=S.getSnapMode();

                      x=_&&w!==De.c?Object(B.j)(T.value*_/100):Object(B.j)(T.value*e.DEFAULT_GRID_HEIGHT/100)
                    }

                    return o.paraSpace.beforeSpace>x?void(a.before_space=o.paraSpace.beforeSpace-x):void 0
                  }

                  h&&r.para_margin_before_auto||u.originParaSpace&&o.paraSpace.beforeSpace<=u.originParaSpace.afterSpace||o.paraSpace.beforeSpace>u.after_space&&(a.before_space=o.paraSpace.beforeSpace-u.after_space)
                }

              }

              else a.before_space=o.paraSpace.beforeSpace
            }

            else o.paraSpace.isAutoBeforeSpace&&n.isMergeParaSpacing||(a.before_space=o.paraSpace.beforeSpace)
          }

        }

      }

      , {

        key:"onLineEnd",value:function(t,n,a,o) {

          if(a.isHidden)return a.after_space=0,void(a.before_space=0);

          var i=n.dataStatus,r=i.final.getPapx(i.pos,d.b.Exclude),s=i.final.getPapx(i.pos);

          if(!r||!s||r.pos!==s.pos) {

            var l=0;

            if(i.pos>0) {

              var p=i.makeGlyphAt(i.pos-1);

              p&&(l=p.charCode,p.free())
            }

            if(!(z.n===l&&z.l===l||(r.prop.contextual_spacing&&e._isObjectValueEqual(s.prop.basestyle,r.prop.basestyle)&&(o.paraSpace.afterSpace>0&&k("[typo] zeroAfterSpacing: "+i.pos+", contextual spacing"),o.paraSpace.afterSpace=0,o.paraSpace.isAutoAfterSpace=!1),r.prop.hasAutoNum()&&s.prop.hasAutoNum()&&r.prop.list_id===s.prop.list_id&&r.prop.para_margin_after_auto))) {

              if(t.isInTable&&a.range.end==n.bodyRange.pos+n.bodyRange.len) {

                var u=n.isMergeParaSpacing;

                if(!a.auto_num&&u&&r.prop.para_margin_after_auto)return
              }

              a.after_space=o.paraSpace.afterSpace
            }

          }

        }

      }

      , {

        key:"_initParaSpacing",value:function(t,n) {

          var a=t.dataStatus,o=a.papx.prop,i= {

            beforeSpace:0,afterSpace:0
          }

          ,r=void 0,s=void 0;

          if(o.para_lineunit_margin_before||o.para_lineunit_margin_after)if(a.document.getSubDocType(a.pos)===c.HeaderFooter)r=0,s=De.c;

          else {

            var l=a.document.sections.getSection(a.pos);

            r=l.getGridHeight()||0,s=l.getSnapMode()
          }

          var p=this.getBeforeSpace(o),u=t.isMergeParaSpacing;

          o.para_margin_before_auto?(i.beforeSpace=u?Object(B.j)(e.AUTO_DEFUALT_SPACING):Object(B.j)(p.value),i.isAutoBeforeSpace=!0):p.isAbs?i.beforeSpace=Object(B.j)(p.value):r&&s!==De.c?i.beforeSpace=Object(B.j)(p.value*r/100):i.beforeSpace=Object(B.j)(p.value*e.DEFAULT_GRID_HEIGHT/100);

          var g=this.getAfterSpace(o);

          o.para_margin_after_auto?(i.afterSpace=u?Object(B.j)(e.AUTO_DEFUALT_SPACING):Object(B.j)(g.value),i.isAutoAfterSpace=!0):g.isAbs?i.afterSpace=Object(B.j)(g.value):r&&s!==De.c?i.afterSpace=Object(B.j)(g.value*r/100):i.afterSpace=Object(B.j)(g.value*e.DEFAULT_GRID_HEIGHT/100),i.beforeSpace=i.beforeSpace*n.paraSpacingScale,i.afterSpace=i.afterSpace*n.paraSpacingScale,n.paraSpace=i
        }

      }

      , {

        key:"getBeforeSpace",value:function(t) {

          var n= {

            value:0,isAbs:!1
          }

;

          return t.para_lineunit_margin_before&&t.para_lineunit_margin_before!==e.INVALID_PARA_MARGIN?(n.value=t.para_lineunit_margin_before,n.isAbs=!1):t.para_margin_before&&t.para_margin_before!==e.INVALID_PARA_MARGIN&&65535!==t.para_margin_before?(n.value=t.para_margin_before,n.isAbs=!0):(n.value=0,n.isAbs=!0),n
        }

      }

      , {

        key:"getAfterSpace",value:function(t) {

          var n= {

            value:0,isAbs:!1
          }

;

          return t.para_lineunit_margin_after&&t.para_lineunit_margin_after!==e.INVALID_PARA_MARGIN?(n.value=t.para_lineunit_margin_after,n.isAbs=!1):t.para_margin_after&&t.para_margin_after!==e.INVALID_PARA_MARGIN&&65535!==t.para_margin_after?(n.value=t.para_margin_after,n.isAbs=!0):(n.value=0,n.isAbs=!0),n
        }

      }

      , {

        key:"_isObjectValueEqual",value:function(t,n) {

          if(t===n)return!0;

          if(!t&&!n)return!0;

          if(t&&n) {

            var a=Object.getOwnPropertyNames(t),o=Object.getOwnPropertyNames(n);

            if(a.length!==o.length)return!1;

            for(var i=0;

            i<a.length;

            i++) {

              var r=a[i];

              if("[object Object]"===Object.prototype.toString.call(t[r])) {

                if(!e._isObjectValueEqual(t[r],n[r]))return!1
              }

              else if(t[r]!==n[r])return!1
            }

            return!0
          }

          return!1
        }

      }

      ]),e
    }

    ();

    tt.INVALID_PARA_MARGIN=-2147483648,tt.AUTO_DEFUALT_SPACING=280,tt.DEFAULT_GRID_HEIGHT=240;

    var nt=tt,at=n("273c"),ot=n("15e8");

    function it(e,t,n) {

      return t.y===e.y? {

        rs:!1
      }

      :function(e,t,n) {

        return(e-n)*(t-n)<=0
      }

      (e.y,t.y,n)? {

        rs:!0,xInter:(t.x-e.x)*(n-e.y)/(t.y-e.y)+e.x
      }

      : {

        rs:!1
      }

    }

    var rt=function() {

      function e(t,n,a,o) {

        r()(this,e),this.points=[t,n],this.xPtMin=Number.MAX_SAFE_INTEGER,this.xPtMax=-Number.MAX_SAFE_INTEGER,this.throughTop=!1,this.throughBottom=!1,this._updateMinAndMax(t,n,a,o)
      }

      return l()(e,[ {

        key:"addPoint",value:function(e,t,n) {

          this._updateMinAndMax(this.points[this.points.length-1],e,t,n),this.points.push(e)
        }

      }

      , {

        key:"_updateMinAndMax",value:function(e,t,n,a) {

          var o=e.y,i=t.y;

          o>=n&&o<=a&&(this.xPtMin=Math.min(e.x,this.xPtMin),this.xPtMax=Math.max(e.x,this.xPtMax)),i>=n&&i<=a&&(this.xPtMin=Math.min(t.x,this.xPtMin),this.xPtMax=Math.max(t.x,this.xPtMax));

          var r=it(e,t,n),s=r.rs,l=r.xInter;

          s&&(this.xPtMin=Math.min(l,this.xPtMin),this.xPtMax=Math.max(l,this.xPtMax),this.throughTop=!0);

          var p=it(e,t,a),u=p.rs,c=p.xInter;

          u&&(this.xPtMin=Math.min(c,this.xPtMin),this.xPtMax=Math.max(c,this.xPtMax),this.throughBottom=!0)
        }

      }

      ]),e
    }

    ();

    function st(e,t,n) {

      for(var a=[],o=0;

      o<e.length;

      o++) {

        var i=e[o],r=void 0,s=void 0,l=void 0;

        if(t.left>i.left&&(t.left<i.right?r= {

          left:i.left,right:t.left,isRightSplit:!0,isLeftSplit:i.isLeftSplit,card:n
        }

        :l=i),t.right<i.right&&(t.right>i.left?s= {

          left:t.right,right:i.right,isLeftSplit:!0,isRightSplit:i.isRightSplit,card:n
        }

        :l=i),l)a.push(i);

        else if(r||s)switch(n.wrap_side) {

          case 1:r&&a.push(r);

          break;

          case 2:s&&a.push(s);

          break;

          case 3:s?r&&r.right-r.left>=s.right-s.left?a.push(r):a.push(s):a.push(r);

          break;

          default:r&&a.push(r),s&&a.push(s)
        }

      }

      return a
    }

    function lt(e,t,n,a,o) {

      var i=Number.MAX_SAFE_INTEGER,r=-Number.MAX_SAFE_INTEGER,s=n.getWrapPoints();

      if(s)for(var l=s.map((function(e) {

        return a.transformPoint(e.x,e.y)
      }

      )),p=t.top+o.line.border.before_width+o.line.before_space,u=p+o.line.rect.height,c=0,g=l.length-1;

      c<g;

      ++c) {

        var h=l[c],d=l[c+1];

        h.y>=p&&h.y<u&&(i=Math.min(i,h.x),r=Math.max(r,h.x));

        var y=it(h,d,p);

        y.rs&&(i=Math.min(i,y.xInter),r=Math.max(r,y.xInter));

        var f=it(h,d,u);

        f.rs&&(i=Math.min(i,f.xInter),r=Math.max(r,f.xInter)),(h.y===p&&d.y===p||h.y===u&&d.y===u)&&(i=Math.min(i,Math.min(h.x,d.x)),r=Math.max(r,Math.max(h.x,d.x)))
      }

      if(r===Number.MAX_SAFE_INTEGER)return e;

      var v=n.anchor.data.private,k=v.distanceLeft,m=v.distanceRight,P=st(e, {

        left:i-Object(B.j)(k),right:r+Object(B.j)(m)
      }

      ,n);

      return o.offset=1,o.hasTightWrap=!0,P
    }

    function pt(e,t,n,a,o) {

      var i=[],r=n.anchor.data.private,s=r.distanceLeft,l=r.distanceRight,p=n.getWrapPoints();

      if(o.hasThroughWrap=!0,o.offset=1,p) {

        var u=p.map((function(e) {

          return a.transformPoint(e.x,e.y)
        }

        )),c=t.top+o.line.border.before_width+o.line.before_space;

        if(function(e,t,n) {

          for(var a=t.top,o=t.bottom,i=void 0,r=0,s=e.length-1;

          r<s;

          ++r) {

            var l=e[r],p=e[r+1],u=l.y,c=p.y;

            u<a&&c<a||u>=o&&c>=o?i=null:(i?i.addPoint(p,a,o):(i=new rt(l,p,a,o),n.push(i)),(p.y<a||p.y>=o)&&(i=null))
          }

          if(i&&n.length>1) {

            var g=n[0];

            if(g.points[0]===i.points[i.points.length-1]) {

              var h=g.points[0].y;

              h>=a&&h<o&&(n.splice(0,1),i.points=i.points.concat(g.points),i.xPtMin=Math.min(i.xPtMin,g.xPtMin),i.xPtMax=Math.max(i.xPtMax,g.xPtMax),i.throughTop=i.throughTop||g.throughTop,i.throughBottom=i.throughBottom||g.throughBottom)
            }

          }

          n.sort((function(e,t) {

            return e.xPtMin-t.xPtMin
          }

          ))
        }

        (u, {

          left:t.left,right:t.right,top:c,bottom:c+o.line.rect.height
        }

        ,i),i.length) {

          for(var g=e;

          g.length&&i.length;

          ) {

            var h=i.shift();

            if(h.throughTop&&h.throughBottom) {

              for(var d=h.xPtMin,y=h.xPtMax;

              i.length&&(h=i.shift(),y=Math.max(h.xPtMax,y),!h.throughTop||!h.throughBottom);

              );

              g=st(g, {

                left:d-Object(B.j)(s),right:y+Object(B.j)(l)
              }

              ,n)
            }

            else g=st(g, {

              left:h.xPtMin-Object(B.j)(s),right:h.xPtMax+Object(B.j)(l)
            }

            ,n)
          }

          return g
        }

      }

      return e
    }

    function ut(e,t,n,a,o) {

      var i=ot.a.transformRect(a,n.boundaryRect);

      return o.minCardBottom=Math.min(i.bottom,o.minCardBottom),o.offset=o.minCardBottom-t.top+Object(B.j)(1),o.hasSquareWrap=!0,st(e,i,n)
    }

    function ct(e,t,n,a,o) {

      var i=ot.a.transformRect(a,n.boundaryRect);

      return o.minCardBottom=Math.min(i.bottom,o.minCardBottom),o.offset=o.minCardBottom-t.top+Object(B.j)(1),[]
    }

    function gt(e) {

      return e.rect.top+e.baseline-e.ascent
    }

    function ht(e) {

      return Math.max(e.rect.top,gt(e))
    }

    function dt(e) {

      return Math.max(0,gt(e)+e.textHeight-ht(e))
    }

    var yt=Object(B.j)(1),ft=n("b729"),vt=function() {

      function e(t) {

        r()(this,e),this.view=t,this.data=ft
      }

      return l()(e,null,[ {

        key:"saveObject",value:function(e,t,n) {

          n.forEach((function(n) {

            void 0!==e[n]&&(t[n]=e[n])
          }

          ))
        }

      }

      , {

        key:"loadObject",value:function(e,t,n) {

          n.forEach((function(n) {

            void 0!==t[n]&&(e[n]=t[n])
          }

          ))
        }

      }

      , {

        key:"getCacheByView",value:function() {

          var t=arguments.length>0&&void 0!==arguments[0]?arguments[0]:null;

          if(null===e.viewCaches&&(e.viewCaches=[]),!t)return e.viewCaches[0];

          var n=e.viewCaches.find((function(e) {

            return e.view===t
          }

          ));

          return n||(n=new e(t),e.viewCaches.push(n)),n
        }

      }

      ]),l()(e,[ {

        key:"save",value:function(e) {

          return console.log(e),e
        }

      }

      , {

        key:"load",value:function() {

          if(this.data&&window.fileInfo.id==this.data.file_id) {

            var e=this.data;

            return this.data=null,e
          }

          return null
        }

      }

      ]),e
    }

    ();

    vt.viewCaches=null;

    var kt=15,mt=function() {

      function e(t,n) {

        r()(this,e),this.view=t,this.hostAgent=n,this.initWrapTools()
      }

      return l()(e,[ {

        key:"initWrapTools",value:function() {

          this.wrapTools= {

          }

        }

      }

      , {

        key:"freeLine",value:function(e) {

        }

      }

      , {

        key:"makeLine",value:function(e,t) {

          return new R.a( {

            parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem
          }

          , {

            compose:e.compose
          }

          )
        }

      }

      , {

        key:"save",value:function(e,t) {

          t.range= {

          }

          ,t.layoutType=S.c.TextLine,vt.saveObject(e.range,t.range,["pos","len"]),vt.saveObject(e,t,["isBrokenAfter","isBrokenBefore","isRepeatHeaderRow"])
        }

      }

      , {

        key:"load",value:function(e,t) {

          e.rect=O.a.ZERO(),e.range=new M.a(t.range.pos,t.range.pos+t.range.len,e),e.isMoc=!0,this.view.attachTextLine(e),vt.loadObject(e,t,["isBrokenAfter","isBrokenBefore","isRepeatHeaderRow"])
        }

      }

      , {

        key:"killLine",value:function(e) {

          e.zones.forEach((function(e) {

            e.clear()
          }

          ));

          var t=this.view;

          e.sublines&&e.sublines.forEach((function(e) {

            t.detachLine(e)
          }

          )),t.detachLine(e)
        }

      }

      , {

        key:"mateByLine",value:function(e) {

          return e.layoutType===S.c.TextLine
        }

      }

      , {

        key:"mateOf",value:function(e,t) {

          return!0
        }

      }

      , {

        key:"makeLineStatus",value:function(e,t) {

          var n= {

          }

;

          return n.pack=e,n.usableWidth=this.hostAgent.getUsableWidthOfPack(e),n.pageUpdater=this.hostAgent.pageUpdater,n.lineUpdater=t.packUpdater.lineUpdater,n.forceRenderChar=!0,n.embedPolicy=this.hostAgent.packToolkit.embedPolicy,n.packStatus=t,n.dataStatus=t.dataStatus,n.paraSpacingScale=1,n.lineSpacingScale=1,n
        }

      }

      , {

        key:"updateLine",value:function(e,t) {

          var n=t.updatingLine,a=t.updatingLineStatus=this.makeLineStatus(e,t);

          a.zoneBrokenInfo=t.zoneBrokenInfo,n.range=new M.a(t.dataStatus.pos,0,n),this.onTextLineBegin(e,t,n,a),this.update(e,t,n,a),this.onTextLineEnd(e,t,n,a)
        }

      }

      , {

        key:"compatInPack",value:function(e,t) {

          var n=t.hostStatus.host,a=e.pendingLines[0];

          return!n.conflicting&&t.updatingLineTop===a.rect.top-a.border.before_width-a.before_space
        }

      }

      , {

        key:"usablePendingLine",value:function(e,t) {

          var n=e.pendingLines;

          return!(!n||0===n.length)&&(t.settledPos===n[0].range.pos&&this.mateByLine(n[0]))
        }

      }

      , {

        key:"reuseUpdatingLine",value:function(e,t) {

          var n=e.lines[e.lines.length-1];

          if(n.hasBrokenZone||n.isMoc)return!1;

          if(!n.sublines) {

            var a=this.hostAgent.packToolkit.embedPolicy,o=a.getReuseShapes(e,t,n.range);

            return!o.some((function(e) {

              return!e.isWrapText||e.isAutoSize||e.renderInfo&&e.renderInfo.needRerender
            }

            ))&&(t.updatingLineStatus=this.makeLineStatus(e,t),o.forEach((function(e) {

              a.reuse(n,t.updatingLineStatus,e),a.add(n,t.updatingLineStatus,e)
            }

            )),n.isUpdateRequired=!0,n.reuseInfo= {

            }

            ,n.reuseInfo.oldTop=n.rect.top,n.reset(),!0)
          }

          return!1
        }

      }

      , {

        key:"adjustUpdatingLine",value:function(e,t) {

          var n=this,a=t.updatingLine;

          a.originTop=t.updatingLineTop,a.rect.offset(0,-a.rect.top);

          for(var o=t.updatingLineTop,i=ot.a.getMatrixLocal2Parent(a,e.parent),r=t.hostStatus.host,s=function() {

            var s=function() {

              var o=void 0;

              do {

                o=n.splitLineOrMoveDown(t,a,e,r,i)
              }

              while(o&&o.shouldContinue);

              return o
            }

            ();

            if(!s.shouldContinue&&!s.splitRects)return t.updatingLineTop=o+a.rect.top, {

              v:!0
            }

;

            n.view.detachLine(a),t.dataStatus.rollback(a.range.begin),n.view.mathCache&&n.view.mathCache.drop(a.range.pos,a.range.len),n.onTextLineBegin(e,t,a,t.updatingLineStatus);

            var l=a.isPackBroken;

            a.isPackBroken=!1;

            var p=function(a,o,i) {

              var r=[],s=t.dataStatus.papx.prop.getPropVal("bidi"),l=t.updatingLineStatus;

              s&&o.reverse();

              var p=o.filter((function(e) {

                var t=e.card,n=Object(B.j)(E.f.MIN_SUBLINE_WIDTH);

                return t.isSnippetCard?n=t.isWrapTable?Object(B.j)(E.f.MIN_WRAPTABLE_SUBLINE_WIDTH):Object(B.j)(E.f.MIN_TEXTFRAMEWRAPED_SUBLINE_WIDTH):t.wrap_mode==at.e&&(n=Object(B.j)(E.f.MIN_TIGHT_SUBLINE_WIDTH)),e.right-e.left>=n
              }

              ));

              if(!p.length)return r;

              var u=!0,c=i.hasTightWrap||i.hasThroughWrap,g=i.hasSquareWrap;

              return u=n.__doForceRenderCharRule(t.dataStatus,p,u,c,g),p.some((function(o) {

                var i=n.makeSubLine(e,a,t,o,s,u);

                return i.range.len&&r.push( {

                  subline:i,lineStatus:t.updatingLineStatus
                }

                ),i.range.end>=a.range.end
              }

              )),t.updatingLineStatus=l,r
            }

            (a,s.splitRects,s);

            if(0===p.length)return n._moveLineDown(e,t,a,s.cards,i),t.dataStatus.locate(a.range.end),a.isPackBroken=l,"continue";

            t.updatingLineTop=o+a.rect.top,a.range.reset(a.range.begin,p[p.length-1].subline.range.end),n.onTextLineEnd(e,t,a,t.updatingLineStatus),a.sublines=[],t.updatingLineStatus.subLineStatus=[];

            var u=0,c=0;

            return p.forEach((function(e) {

              var n=e.subline,o=e.lineStatus;

              a.sublines.push(n),t.updatingLineStatus.subLineStatus.push(o),u=Math.max(n.rect.height,u),c=Math.max(n.baseline,c),a.isPackBroken|=n.isPackBroken
            }

            )),a.sublines.forEach((function(e) {

              e.baseline=c,e.rect.bottom=e.rect.top+u,e.border=Object.assign( {

              }

              ,a.border),e.isLeftSplit&&(e.border.left_width=0),e.isRightSplit&&(e.border.right_width=0)
            }

            )),a.rect.bottom=a.rect.top+u,a.baseline=c,a.zones=[],a.renderInfo&&(a.renderInfo.expired=!0), {

              v:!0
            }

          }

;

;

          ) {

            var l=s();

            switch(l) {

              case"continue":continue;

              default:if("object"===(void 0===l?"undefined":I()(l)))return l.v
            }

          }

        }

      }

      , {

        key:"onUpdatingLineRejected",value:function(e,t) {

          return et.onUpdatingLineRejected(e,t),U.c.Pass
        }

      }

      , {

        key:"isPackBroken",value:function(e,t) {

          if(t.lastLine&&t.lastLine.isPackBroken)return!0;

          var n=t.dataStatus.isPapxBegin;

          return!(!t.hasReachBottom||!n)
        }

      }

      , {

        key:"commitUpdatingLine",value:function(e,t) {

          var n=this;

          this.view.attachTextLine(t.updatingLine),t.updatingLine.sublines&&t.updatingLine.sublines.forEach((function(e) {

            e.rect.offset(0,t.updatingLine.rect.top),n.view.attachTextLine(e)
          }

          )),this.hostAgent.onCommitTextLine(e,t,t.updatingLine)
        }

      }

      , {

        key:"onPackDone",value:function(e,t) {

          return et.onPackDone(t),U.c.Pass
        }

      }

      , {

        key:"onLineDone",value:function(e,t) {

          var n=e.lines[e.lines.length-1],a=t.updatingLineStatus.maxScanPos+1,o=n.range.end;

          a-o>1?(n.lookahead=b.makeLookaheadOfBreakingLine(a,t.hostStatus.host,n),t.viewUpdater.lookaheads.attachNode(n.lookahead)):a-o==1&&(n.implicitLookahead=!0)
        }

      }

      , {

        key:"update",value:function(e,t,n,a) {

          var o=t.dataStatus,i=t.hostStatus;

          Ye.initLine(n,a,i,o),Ye.processLine(n,a),Ye.endLine(n,a)
        }

      }

      , {

        key:"onTextLineBegin",value:function(e,t,n,a) {

          et.onLineBegin(e,t,n,a),nt.onLineBegin(e,t,n,a)
        }

      }

      , {

        key:"onTextLineEnd",value:function(e,t,n,a) {

          et.onLineEnd(e,t,n,a),nt.onLineEnd(e,t,n,a)
        }

      }

      , {

        key:"acceptUpdatingLine",value:function(e,t) {

          return t.updatingLine.range.len>0
        }

      }

      , {

        key:"_getMoveDownOffset",value:function(e,t,n,a,o,i,r) {

          if(!a.length)return!1;

          var s=0,l=0,p=Number.MAX_SAFE_INTEGER,u=!1,c=!1,g=0;

          return a.forEach((function(h) {

            switch(h.wrap_mode) {

              case at.c:if(c||u)return;

              var d=ot.a.transformRect(i,h.boundaryRect);

              p=Math.min(d.bottom-o,p),r.isLineTopClingWrapCard=!0;

              break;

              case at.f:var y=ot.a.transformRect(i,h.boundaryRect);

              s=Math.max(y.bottom-o,s),r.isLineTopClingWrapCard=!0,(o===t.updatingLineTop&&(r.maxTopBottomOffset<yt||o+r.maxTopBottomOffset>=y.top)||o!==t.updatingLineTop&&n.originTop===t.updatingLineTop&&o>=y.top)&&(r.maxTopBottomOffset=Math.max(s,r.maxTopBottomOffset)),u=!0;

              break;

              case at.e:case at.d:if(u)return;

              c=!0;

              var f=ht(n),v=dt(n),k=function(e) {

                return e.rect.top-e.border.before_width-e.before_space
              }

              (n),m=function(e) {

                return e.rect.bottom-e.rect.top+e.border.after_width+e.after_space+e.border.before_width+e.before_space
              }

              (n),P=v;

              if(t.updatingLineTop===f&&1===a.length&&e.section&&e.section.getSnapMode()===De.b) {

                var b=t.dataStatus.final.getPapx(n.range.begin).prop.getPropVal("line_spacing");

                b&&b.rule===E.a.RowHeightRule_Exact&&b.value===m&&(P=Math.min(P,m))
              }

              l=f+P-k,g=Math.max(l,g);

              var T=ot.a.transformRect(i,h.boundaryRect);

              t.dataStatus.document.compatMode>=kt||f+g==T.bottom+yt?r.isLineTopClingWrapCard=!0:r.isLineTopClingWrapCard=!1;

              break;

              default:return!1
            }

          }

          )),r.offset=u?Math.max(s,yt):c?Math.max(g,yt):Math.max(p,yt),!0
        }

      }

      , {

        key:"_moveLineDown",value:function(e,t,n,a,o) {

          var i=o.clone().invert(),r=Number.MAX_SAFE_INTEGER,s=n.rect.top+t.updatingLineTop,l= {

            offset:r,isLineTopClingWrapCard:!1,maxTopBottomOffset:0
          }

;

          this._getMoveDownOffset(e,t,n,a,s,i,l)&&(r=l.offset,n.rect.offset(0,r),l.isLineTopClingWrapCard?0!==l.maxTopBottomOffset&&l.maxTopBottomOffset<r&&n.originTop===t.updatingLineTop&&(n.originTop+=s+l.maxTopBottomOffset):n.originTop+=r)
        }

      }

      , {

        key:"splitLineOrMoveDown",value:function(e,t,n,a,o) {

          var i=this,r=this.collectIntersectCards(n,e,o);

          if(!r.length)return {

            shouldContinue:!1
          }

;

          var s=e.updatingLineTop+t.rect.top,l=s+t.border.before_width+t.border.after_width+t.before_space+t.after_space+t.rect.height,p= {

            left:0,right:this.hostAgent.getUsableWidthOfPack(t.parent),top:s,bottom:l
          }

          ,u=[ {

            left:0,right:p.right-p.left
          }

          ],c= {

            minCardBottom:Number.MAX_SAFE_INTEGER,offset:1,line:t,hasTightWrap:!1,hasThroughWrap:!1,hasSquareWrap:!1
          }

          ,g=o.clone().invert();

          return r.some((function(n) {

            if(0==n.getWrapBoundary().height)return!1;

            var a=i.wrapTools[n.wrap_mode];

            if(a) {

              var o=i.__checkLineBreakCode(e,t.parent);

              if(0===(u=o?ct(0,p,n,g,c):a(u,p,n,g,c)).length)return!0
            }

          }

          )),0===u.length&&this._moveLineDown(n,e,t,r,o),1!==u.length||u[0].card? {

            splitRects:u,cards:r,shouldContinue:0===u.length,hasThroughWrap:c.hasThroughWrap,hasTightWrap:c.hasTightWrap,hasSquareWrap:c.hasSquareWrap
          }

          : {

            shouldContinue:!1
          }

        }

      }

      , {

        key:"collectIntersectCards",value:function(e,t,n) {

          var a=t.updatingLine,o=t.hostStatus.host,i=t.updatingLineTop+a.rect.top,r=i+a.border.before_width+a.border.after_width+a.before_space+a.after_space+a.rect.height,s=t.updatingLineTop+ht(a),l=dt(a),p= {

            left:0,right:this.hostAgent.getUsableWidthOfPack(a.parent),top:i,bottom:r
          }

          ,u= {

            left:0,right:this.hostAgent.getUsableWidthOfPack(a.parent),top:s,bottom:s+l
          }

          ,c=ot.a.transformRect(n,p),g=ot.a.transformRect(n,u),h=t.dataStatus.papx.prop.getPropVal("snap_to_grid");

          return this.collectWrapCards(e,o,c,h,g)
        }

      }

      , {

        key:"collectWrapCards",value:function(e,t,n) {

          return[]
        }

      }

      , {

        key:"makeSubLineStatus",value:function(e,t,n,a) {

          var o=this.makeLineStatus(e,t);

          return o.line=n,o.forceRenderChar=a,o
        }

      }

      , {

        key:"makeSubLine",value:function(e,t,n,a,o,i) {

          var r=new j.a( {

            parent:t,viewPage:t.viewPage,coorSystem:t.coorSystem
          }

          , {

            compose:t.compose
          }

          );

          r.rect=O.a.initByRawRect( {

            left:a.left,right:a.right,top:0,bottom:0
          }

          ),r.range=new M.a(n.dataStatus.pos,0,r),r.isRightSplit=a.isRightSplit,r.isLeftSplit=a.isLeftSplit;

          var s=n.updatingLineStatus=this.makeSubLineStatus(e,n,t,i);

          return this.update(e,n,r,s),r
        }

      }

      , {

        key:"__doForceRenderCharRule",value:function(e,t,n,a,o) {

          var i=n;

          if(n&&t.length>1)if(this.__isParaLastGlyph(e)) {

            var r=e.glyphIterator;

            z.n!=r.charCode&&z.l!=r.charCode||(i=!1)
          }

          else i=!1;

          else a&&(i=!1),e.document.compatMode>=kt&&o&&(i=!1);

          return i
        }

      }

      , {

        key:"__isParaLastGlyph",value:function(e) {

          var t=e.papx.pos+e.papx.len;

          if(e.pos>=t-2)return!0;

          for(var n=e.makeGlyphAt(e.pos),a=0;

          a<=2&&n.position<t;

          )n.isVisible()&&++a,n.next();

          return n.free(),a<=2
        }

      }

      , {

        key:"__checkLineBreakCode",value:function(e,t) {

          if(t.lines.length<=1)return!1;

          var n=t.lines[t.lines.length-2];

          if(e.dataStatus.glyphpool.glyphBuff.getCharCode(n.range.end-1)===z.m) {

            var a=e.dataStatus.final.getChpx(n.range.end-1);

            if(a.prop&&3==a.prop.getPropVal("line_break_code"))return!0
          }

          return!1
        }

      }

      ]),e
    }

    (),Pt=function() {

      function e(t,n) {

        r()(this,e),this.init(t,n)
      }

      return l()(e,[ {

        key:"init",value:function(e,t) {

          this.hostUpdater=e,this.view=t,this.packToolkit=this.makePackToolkit()
        }

      }

      , {

        key:"mateOf",value:function(e) {

          return!0
        }

      }

      , {

        key:"dropRollbacks",value:function(e,t,n,a) {

          var o=n,i=a,r=e.host;

          if(t&&(o=t.hostStatus.lookaheadPosOfLayers),r.rollbacks) {

            var s=[],l=[],p=[],u=0,c=this.viewUpdater.lookaheads;

            r.rollbacks.forEach((function(e) {

              (u=e.end)<=o?s.push(e):u>i?p.push(e):l.push(e)
            }

            )),r.conflicting&&(l=l.concat(p),p.length=0),l.length&&(l.forEach((function(e) {

              c.detachNode(e)
            }

            )),p.forEach((function(e) {

              c.detachNode(e)
            }

            )),r.conflicting=!0,r.rollbacks=s)
          }

        }

      }

      , {

        key:"dropWithLine",value:function(e,t) {

          var n=this.viewUpdater.lookaheads,a=this.packToolkit,o=a.embedPolicy,i=a.layersPolicy,r=a.notesPolicy;

          e.lookahead&&n.detachNode(e.lookahead),o.dropWithLine(e,t),i.dropWithLine(e,t),r&&r.dropWithLine(e,t)
        }

      }

      , {

        key:"onEnterPack",value:function(e,t) {

          var n=this.packToolkit,a=n.lanePolicy,o=n.layersPolicy,i=n.embedPolicy,r=n.packUpdater,s=n.notesPolicy,l=this.calcBodyRange(e,t),p=l.pos,u=null,c=a.getPrevPack(e);

          e.bodyRange=l;

          var g=null;

          if(c)if(c.packRange) {

            if(g=c.brokenInfo,p=c.packRange.end,(u=c.lastLine)&&u.range.isOrphan()) {

              var h=c.packRange,d=h.begin,y=h.end;

              u.range=new M.a(d,y,u)
            }

          }

          else u=c.lines[c.lines.length-1],g=c.calcBrokenInfo(),p=r.settledPos(c,l,g);

          e.lines.length>0&&(p=(u=e.lines[e.lines.length-1]).range.end),Object.assign(t, {

            viewUpdater:this.viewUpdater,pageUpdater:this.pageUpdater,hostUpdater:this.hostUpdater,bodyRange:l,settledPos:p,lastLine:u,prevPack:c,prevBrokenInfo:g
          }

          ),a.markPendingPacksInHost(e,t),o.reset(e),i.reset(e),s&&s.reset(e),o.layers&&o.markPendingCards(e,t,t.settledPos),i.layers&&i.markPendingCards(e,t,t.settledPos)
        }

      }

      , {

        key:"onLeavePack",value:function(e,t) {

        }

      }

      , {

        key:"compatInPack",value:function(e,t) {

          return!t.hostStatus.layersPolicy.needCommit(e,t)
        }

      }

      , {

        key:"isPageBroken",value:function(e,t) {

          return t.hostStatus.forcedBreakingPos===t.lastLine.range.end
        }

      }

      , {

        key:"acceptUpdatingLine",value:function(e,t) {

          var n=this.packToolkit.lanePolicy,a=!1,o=t.forceAccept=n.forcedToAcceptUpdatingLine(e,t);

          if(n.acceptUpdatingLine(e,t)) {

            var i=t.getUpdatingLinePolicy();

            0===t.hostStatus.forcedBreakingPos&&console.error("what's wrong!"),a=!(t.hostStatus.forcedBreakingPos&&t.updatingLine.range.end>t.hostStatus.forcedBreakingPos)&&(!i.adjustUpdatingLine(e,t)||n.acceptUpdatingLine(e,t))
          }

          return a?(t.hostStatus.forcedBreakingPos&&t.updatingLine.range.end>t.hostStatus.forcedBreakingPos&&(console.error("typo error: adjust line range maybe > raw line range!"),a=!1),a):(o&&(t.updatingLine.originTop=void 0),o)
        }

      }

      , {

        key:"revertCommitedLine",value:function(e,t) {

          var n=t.hostStatus,a=this.packToolkit,o=a.lanePolicy,i=a.layersPolicy;

          o.isFinalPackInHost(e)&&(n.lookaheadPosOfLayers=t.settledPos);

          var r=i.revert(e,t,t.settledPos);

          return r&&r.wraps&&r.wraps.length?(this.pendingByIntersectInfo(r),n.forcedBreakingPos=t.settledPos,U.c.Rollback):U.c.Pass
        }

      }

      , {

        key:"onLineDone",value:function(e,t) {

          t.hostStatus.lookaheadPosOfLayers=Math.max(t.hostStatus.lookaheadPosOfLayers,t.lastLine.range.end)
        }

      }

      , {

        key:"onCommitTextLine",value:function(e,t,n) {

          var a=this.packToolkit,o=a.layersPolicy;

          a.embedPolicy.commit(e,t),o.createAndAdd(e,t,n)
        }

      }

      , {

        key:"onCommitTableLine",value:function(e,t,n) {

          this.packToolkit.layersPolicy.createAndAdd(e,t,n)
        }

      }

      , {

        key:"onCommitSnippetLine",value:function(e,t,n) {

          this.packToolkit.layersPolicy.addSnippet(e,t,n)
        }

      }

      , {

        key:"onParaDone",value:function(e,t) {

          var n=this.packToolkit.layersPolicy.commit(e,t);

          if(n&&n.packs.length) {

            var a=n.packs[0].range.begin;

            if(a<t.settledPos) {

              this.pendingByIntersectInfo(n);

              var o=t.hostStatus.host;

              t.hostStatus.lastRollbackPos=a,a=Math.min(a,n.wraps[0].pos);

              var i=b.makeLookaheadOfRollback(t.settledPos,o,a);

              return o.rollbacks||(o.rollbacks=[]),o.rollbacks.push(i),this.viewUpdater.lookaheads.attachNode(i),U.c.Rollback
            }

          }

          return U.c.Pass
        }

      }

      , {

        key:"onUpdatingLineReused",value:function(e,t) {

        }

      }

      , {

        key:"onRestoring",value:function(e,t) {

          var n=this.packToolkit,a=n.layersPolicy,o=n.embedPolicy;

          a.restorePendingCards(e,t,t.settledPos),o.restorePendingCards(e,t,t.settledPos)
        }

      }

      , {

        key:"handleDisableWrapInLayoutAsWord97",value:function(e,t,n,a) {

          if(!window.APP.data.doc.settings.getLayoutAutoShapesAsWord97())return!1;

          var o=t.hostStatus;

          n.isFinalPackInHost(e)&&(o.lookaheadPosOfLayers=t.settledPos);

          var i=a.revert(e,t,t.settledPos);

          if(i&&i.shapeCards&&i.shapeCards.length) {

            var r=t.updatingLine,s=i.shapeCards;

            if(s.some((function(e) {

              return e.pos===r.range.begin&&s.indexOf(e)===s.length-1||!!(e.isWrap&&e.pos>e.outer.range.begin)&&(o.disableWrapPos=e.pos,!0)
            }

            )),o.disableWrapPos)return this.pendingByIntersectInfo(i),!0
          }

          return!1
        }

      }

      , {

        key:"onUpdatingLineRejected",value:function(e,t) {

          var n=this.packToolkit,a=n.lanePolicy,o=n.layersPolicy;

          return this.handleDisableWrapInLayoutAsWord97(e,t,a,o)?U.c.Rollback:U.c.Pass
        }

      }

      , {

        key:"onPackBroken",value:function(e,t) {

          var n=t.hostStatus,a=this.packToolkit,o=a.lanePolicy,i=a.layersPolicy;

          o.isFinalPackInHost(e)&&(n.lookaheadPosOfLayers=t.settledPos);

          var r=i.revert(e,t,t.settledPos);

          if(r&&r.wraps&&r.wraps.length) {

            this.pendingByIntersectInfo(r);

            var s=r.wraps[r.wraps.length-1];

            return n.forcedBreakingPos=s.pos,!s.layoutInCell&&s.layouter&&(n.forcedBreakingPos=s.layouter.range.begin),U.c.Rollback
          }

          return U.c.Pass
        }

      }

      , {

        key:"onPackDone",value:function(e,t) {

          var n=this.packToolkit,a=n.lanePolicy,o=n.layersPolicy,i=n.embedPolicy;

          a.isFinalPackInHost(e)?(o.dropPendingCardsInHost(e,t,t.settledPos),i.dropPendingCardsInHost(e,t,t.settledPos),a.dropPendingPacksInHost(e,t)):(o.restorePendingCards(e,t,t.settledPos),i.restorePendingCards(e,t,t.settledPos))
        }

      }

      , {

        key:"pushNextHost",value:function(e,t) {

          var n=this.packToolkit.lanePolicy.getNextPack(e);

          n&&!this.compatWithNextPack(e,n)&&this.hostUpdater.pendingAt(n,0)
        }

      }

      , {

        key:"pushNextPack",value:function(e,t) {

          var n=this.packToolkit.lanePolicy.getNextPack(e),a=e.host;

          !n||!a.conflicting&&this.compatWithNextPack(e,n)||this.hostUpdater.pendingAt(n,0)
        }

      }

      , {

        key:"compatWithNextPack",value:function(e,t) {

          if(t&&t.lines&&t.lines.length) {

            var n=e&&e.lines[e.lines.length-1],a=t.lines[0];

            return this.packToolkit.packUpdater.settledPos(e)==t.lines[0].range.begin&&n&&!n.isBrokenAfter&&!a.isBrokenBefore
          }

        }

      }

      , {

        key:"isDataDone",value:function(e,t) {

          return t.dataStatus.pos===t.bodyRange.pos+t.bodyRange.len
        }

      }

      , {

        key:"intersectByRange",value:function(e,t) {

          var n=this,a=this.packToolkit.lanePolicy.getPacksInHost(e),o= {

            host:e,packs:[],wraps:[]
          }

;

          return a.forEach((function(e) {

            n.intersectPackByRange(e,t,o)
          }

          )),o
        }

      }

      , {

        key:"intersectPackByRange",value:function(e,t,n) {

          if(e.lines) {

            var a=0,o=e.lines.findIndex((function(e) {

              return d.b.strictIntersectTest(e.range,t)
            }

            ));

            -1!=o&&(-1==(a=e.lines.slice(o).findIndex((function(e) {

              return!d.b.strictIntersectTest(e.range,t)
            }

            )))&&(a=e.lines.length-o),n.packs.push( {

              pack:e,lineRange: {

                begin:o,end:o+a
              }

              ,range: {

                begin:e.lines[o].range.begin,end:e.lines[o+a-1].range.end
              }

            }

            ))
          }

        }

      }

      , {

        key:"pendingByIntersectInfo",value:function(e) {

          var t=this,n=e.host;

          e.packs.forEach((function(e) {

            t.hostUpdater.pendingAt(e.pack,e.lineRange.begin)
          }

          )),n.conflicting=!0
        }

      }

      , {

        key:"getUsableHeightOfPack",value:function(e) {

          return e.rect.height
        }

      }

      , {

        key:"getUsableWidthOfPack",value:function(e) {

          return e.rect.width
        }

      }

      , {

        key:"isAllowTableBreak",value:function() {

          return!0
        }

      }

      , {

        key:"getUsableTopOfPack",value:function(e) {

          return this.getUsableHeightOfPack(e)
        }

      }

      , {

        key:"getUsableHeightOfHost",value:function(e) {

          return this.getUsableHeightOfPack(e)
        }

      }

      , {

        key:"getFieldZonePolicies",value:function() {

          if(!this.fieldZonePolicies) {

            var e=this.pageUpdater.primeHostAgent();

            this.fieldZonePolicies=e.getFieldZonePolicies()
          }

          return this.fieldZonePolicies||[]
        }

      }

      , {

        key:"getFootnoteEndnotePolicies",value:function() {

          if(!this.footnoteEndnotePolicies) {

            var e=this.pageUpdater.primeHostAgent();

            this.footnoteEndnotePolicies=e.getFootnoteEndnotePolicies()
          }

          return this.footnoteEndnotePolicies||[]
        }

      }

      , {

        key:"markSceneExpired",value:function(e,t) {

          var n=t.getHostLevelByScenePath(e),a=void 0;

          for(--n;

          n>=0;

          --n)(a=t.getHostUpdaterAt(n).selectScopeInfo(e)).pack.renderInfo.expired=!0,a.host.renderInfo.expired=!0;

          return a&&a.host.outer
        }

      }

      , {

        key:"markExpired",value:function(e) {

          var t=e.getScenePath(),n=this.hostUpdater.sceneUpdater,a=this.hostUpdater.selectScopeInfo(t),o=void 0;

          for(e.renderInfo.expired=!0,a.host&&a.host.renderInfo&&(a.host.renderInfo.expired=!0);

          o=this.markSceneExpired(t,n);

          )t=o.getScenePath(),n=n.selectOuterUpdater(o).sceneUpdater
        }

      }

      , {

        key:"document",get:function() {

          return this.view.data.doc
        }

      }

      , {

        key:"pageUpdater",get:function() {

          return this.hostUpdater.pageUpdater
        }

      }

      , {

        key:"viewUpdater",get:function() {

          return this.pageUpdater.viewUpdater
        }

      }

      ]),e
    }

    (),bt= {

    }

;

    function Tt(e,t,n,a) {

      e.forEach((function(e) {

        e[t]&&e[t](n,a)
      }

      ))
    }

    function xt(e,t,n,a) {

      var o=U.e;

      return e.some((function(e) {

        return!!e[t]&&(o=e[t](n,a))!=U.e
      }

      )),o
    }

    function St(e,t,n,a) {

      var o=!1;

      return e.some((function(e) {

        if(e[t])return o=e[t](n,a)
      }

      )),o
    }

    function _t(e,t,n,a) {

      var o=!1;

      return e.some((function(e) {

        if(e[t]&&!(o=e[t](n,a)))return!0
      }

      )),o
    }

    var wt=n("2b56"),Ct=n("5f4b"),Lt=function(e) {

      function t() {

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this))
      }

      return re()(t,e),l()(t,[ {

        key:"mateOf",value:function(e,t) {

          return!0
        }

      }

      , {

        key:"makeZone",value:function(e) {

          return new wt.a( {

            parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem
          }

          )
        }

      }

      , {

        key:"updateZone",value:function(e,t) {

          var n=t.updatingZone;

          return Ye.processZone(e,t,n)
        }

      }

      ]),t
    }

    (Ct.a),It=n("9d33"),Bt=["actionInit","actionCheckpoint","actionExpectNextZone","actionLineBroken","actionLineEnd","actionDataEnd"],Ot=function() {

      function e(t) {

        r()(this,e),this.packUpdater=t
      }

      return l()(e,[ {

        key:"updateLine",value:function(e,t) {

          this.bindLineStatusMethod(t);

          for(var n=U.b.Init;

          n!==U.b.Term;

          )n=this[Bt[n]](e,t)
        }

      }

      , {

        key:"bindLineStatusMethod",value:function(e) {

          return e.getUpdatingZonePolicy=function() {

            return e.curPolicy
          }

          ,e.setUpdatingZonePolicy=function(t) {

            e.curPolicy=t
          }

          ,e
        }

      }

      , {

        key:"actionInit",value:function(e,t) {

          var n=this.selectZonePolicy(e,t);

          return t.setUpdatingZonePolicy(n),n.onLineBegin&&n.onLineBegin(e,t),U.b.Checkpoint
        }

      }

      , {

        key:"actionCheckpoint",value:function(e,t) {

          if(this.isDataEnd(e,t)&&!t.hasNextZone)return U.b.DataEnd;

          if(e.isLineBroken)return U.b.LineBroken;

          if(!t.getUpdatingZonePolicy()) {

            var n=t.nextZonePolicy||this.selectZonePolicy(e,t);

            t.setUpdatingZonePolicy(n),t.nextZonePolicy=null
          }

          return U.b.ExpectNextZone
        }

      }

      , {

        key:"actionExpectNextZone",value:function(e,t) {

          var n=t.getUpdatingZonePolicy();

          n.onChpxBegin&&n.onChpxBegin(e,t);

          var a=this.linkZone(e,t,n.makeZone(e,t));

          n.initZone(e,t,a);

          var o=this.onUpdateZoneBegin(e,t,a),i=n.updateZone(e,t);

          return this.onUpdatedZoneEnd(e,t,a,o),!a||a.typoRange.len<=0?(e.zones.pop(),U.b.LineEnd):i!=U.a.Pass?i:U.b.Checkpoint
        }

      }

      , {

        key:"actionLineBroken",value:function(e,t) {

          return U.b.Term
        }

      }

      , {

        key:"actionLineEnd",value:function(e,t) {

          return U.b.Term
        }

      }

      , {

        key:"actionDataEnd",value:function(e,t) {

          return t.forceEnd&&t.dataStatus.pos===t.forceEnd&&(e.isPackBroken=!0),U.b.Term
        }

      }

      , {

        key:"isDataEnd",value:function(e,t) {

          var n=t.dataStatus;

          if(t.forceEnd&&n.pos>=t.forceEnd||t.limitEnd&&n.pos>=t.limitEnd)return!0;

          var a=t.packStatus.bodyRange;

          return t.dataStatus.pos>=a.pos+a.len||t.dataStatus.isDataEnd
        }

      }

      , {

        key:"selectZonePolicy",value:function(e,t,n) {

          return(n||this.getAllZonePolicies()).find((function(n) {

            return n.mateOf(e,t)
          }

          ))
        }

      }

      , {

        key:"selectZonePolicyByChpxBegin",value:function(e,t) {

          return this.selectZonePolicy(e,t,this.getChpxZonePolicies())
        }

      }

      , {

        key:"selectZonePolicyBySpecChar",value:function(e,t,n) {

          return n.isField()?this.selectZonePolicy(e,t,this.getFieldZonePolicies()):null
        }

      }

      , {

        key:"selectZonePolicyByFootnoteEndnote",value:function(e,t,n) {

          return n.isFootnote()||n.isEndnote()||n.isFootEndNotePlaceholder()?this.selectZonePolicy(e,t,this.getFootnoteEndnotePolicies()):null
        }

      }

      , {

        key:"selectTextZonePolicy",value:function(e,t) {

          return this.selectZonePolicy(e,t,this.getTextZonePolicies())
        }

      }

      , {

        key:"linkZone",value:function(e,t,n) {

          return e.zones.push(n),t.updatingZone=n,n
        }

      }

      , {

        key:"onUpdateZoneBegin",value:function(e,t,n) {

          return {

            ccp:t.ccp
          }

        }

      }

      , {

        key:"onUpdatedZoneEnd",value:function(e,t,n,a) {

          t.setUpdatingZonePolicy(null),t.ccp=a.ccp+n.typoRange.len,n.type==It.b.Text?t.ccpTypo&&(t.bForceRenderChar=!1):n.typoRange.len&&(t.bForceRenderChar=!1)
        }

      }

      , {

        key:"getTextZonePolicies",value:function() {

          return this.packUpdater.getTextZonePolicies()
        }

      }

      , {

        key:"getChpxZonePolicies",value:function() {

          return this.packUpdater.getChpxZonePolicies()
        }

      }

      , {

        key:"getFieldZonePolicies",value:function() {

          return this.packUpdater.getFieldZonePolicies()
        }

      }

      , {

        key:"getFootnoteEndnotePolicies",value:function() {

          return this.packUpdater.getFootnoteEndnotePolicies()
        }

      }

      , {

        key:"getAllZonePolicies",value:function() {

          if(!this.zonePolicies) {

            var e=this.getChpxZonePolicies(),t=this.getFieldZonePolicies(),n=this.getFootnoteEndnotePolicies(),a=this.getTextZonePolicies();

            this.zonePolicies=e.concat(t).concat(n).concat(a)
          }

          return this.zonePolicies
        }

      }

      ]),e
    }

    (),Rt=function(e) {

      function t() {

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this))
      }

      return re()(t,e),l()(t,[ {

        key:"mateOf",value:function(e,t) {

          return t.dataStatus.chpx.prop.getPropVal("right_to_left_text")
        }

      }

      ]),t
    }

    (Lt),Mt=n("a32d"),Ut=function(e) {

      function t(e) {

        var n=e.parent,a=e.viewPage,o=e.coorSystem;

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this, {

          parent:n,viewPage:a,coorSystem:o
        }

        ))
      }

      return re()(t,e),l()(t,[ {

        key:"canDoCompress",value:function() {

          return!1
        }

      }

      , {

        key:"adaptGlyphGroupInfos",value:function(e,t) {

          var n=this;

          if(Math.abs(this.textWidth-this.fitTextWidth)<=.01)return {

            totalWidth:e
          }

;

          var a=t.filter((function(e) {

            return e.zone===n
          }

          )),o=0;

          a.forEach((function(e) {

            o+=e.widthSum
          }

          )),1===this.getPartRange().len?this.adaptOnlyOneChar(a):this.adaptMultChars(a);

          var i=this.fitTextWidth;

          return {

            totalWidth:e-o+i
          }

        }

      }

      , {

        key:"adaptOnlyOneChar",value:function(e) {

          if(1===e.length) {

            var t=e[0],n=this.fitTextWidth;

            t.widthSum=t.widths[0]=n;

            for(var a=this.getGlyphBuff(),o=this.getPartRange(),i=void 0,r=o.pos;

            r<o.pos+o.len&&!i;

            ++r)i=a.getMi(r);

            i&&(n>=i.realWidth?t.character_scale&&delete t.character_scale:t.character_scale=100*n/i.realWidth)
          }

        }

      }

      , {

        key:"adaptMultChars",value:function(e) {

          this._makesureMiSpacingRatio();

          var t=this.textWidth;

          t>this.fitTextWidth?this.decreaseScale(e):t<this.fitTextWidth&&this.increaseSpacing(e)
        }

      }

      , {

        key:"increaseSpacing",value:function(e) {

          var t=this.getGlyphBuff(),n=this.parent.range.begin,a=0;

          e.forEach((function(o,i) {

            for(var r=0;

            r<o.widths.length;

            ++r)if(i<e.length-1||r<o.widths.length-1) {

              var s=n+o.beginOffset+r,l=t.getMi(s);

              l&&(a+=l.spacingRatio)
            }

          }

          ));

          var o=this.fitTextWidth-this.textWidth;

          e.forEach((function(i,r) {

            for(var s=0;

            s<i.widths.length;

            ++s)if(r<e.length-1||s<i.widths.length-1) {

              var l=n+i.beginOffset+s,p=t.getMi(l);

              if(p) {

                var u=p.spacingRatio*o/a;

                i.widths[s]+=u,i.widthSum+=u
              }

            }

          }

          ))
        }

      }

      , {

        key:"decreaseScale",value:function(e) {

          var t=this.getGlyphBuff(),n=this.parent.range.begin,a=0;

          e.forEach((function(e,o) {

            for(var i=0;

            i<e.widths.length;

            ++i) {

              var r=n+e.beginOffset+i,s=t.getMi(r);

              s&&(a+=s.realWidth)
            }

          }

          ));

          var o=1-(this.textWidth-this.fitTextWidth)/a;

          e.forEach((function(e) {

            e.character_scale=100*o;

            for(var a=0;

            a<e.widths.length;

            ++a) {

              var i=n+e.beginOffset+a,r=t.getMi(i);

              if(r) {

                var s=r.realWidth-r.realWidth*o;

                e.widths[a]-=s,e.widthSum-=s
              }

            }

          }

          ))
        }

      }

      , {

        key:"_makesureMiSpacingRatio",value:function() {

          for(var e=this.getGlyphBuff(),t=this.getPartRange(),n=t.pos;

          n<t.pos+t.len;

          ++n) {

            var a=e.getMi(n);

            a&&void 0===a.spacingRatio&&(a.spacingRatio=1)
          }

        }

      }

      , {

        key:"type",get:function() {

          return It.b.FitText
        }

      }

      ]),t
    }

    (Mt.a),At=n("183c"),Et=function(e) {

      function t() {

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this))
      }

      return re()(t,e),l()(t,[ {

        key:"mateOf",value:function(e,t) {

          var n=t.dataStatus.chpx.prop;

          if(!!!n.getPropVal("fit_text_id"))return!1;

          if(n.getPropVal("fit_text")<=0)return!1;

          if(n.getPropVal("character_scale")<=15)return!1;

          var a=this.fetchFitTextRange(t.dataStatus);

          return!(a.len<=0||a.visibleLen<=0)
        }

      }

      , {

        key:"makeZone",value:function(e) {

          return new Ut( {

            parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem
          }

          )
        }

      }

      , {

        key:"updateZone",value:function(e,t) {

          var n=t.textEnd-t.minCharPos,a=t.dataStatus.chpx.prop.getPropVal("fit_text"),o=Object(B.j)(a);

          if(!(n<o&&e.zones.length>1)) {

            var i=t.charPos,r=t.minCharPos,s=e.zones[e.zones.length-1],l=this.initZoneStatus(e,t);

            return s.fitTextWidth=o,At.a.processZone(s,l),At.a.endZone(s,l),t.charPos=i+o,t.minCharPos=r+o,t.maxScanPos=Math.max(t.dataStatus.pos,t.maxScanPos),U.a.Pass
          }

        }

      }

      , {

        key:"initZoneStatus",value:function(e,t) {

          var n=t.updatingZoneStatus|| {

          }

;

          At.a.initZone(n,e,t),n.charPosEnd=Number.MAX_SAFE_INTEGER;

          var a=this.fetchFitTextRange(t.dataStatus);

          return n.limitRange=a,n.limitEnd=a.pos+a.len,n
        }

      }

      , {

        key:"fetchFitTextRange",value:function(e) {

          for(var t=e.chpx.prop.getPropVal("fit_text_id"),n=e.document.getDataLogic("final"),a=e.papx.pos+e.papx.len,o=e.pos,i=e.pos,r=i,s=0;

          i<a;

          ) {

            e.nextToPos(i);

            var l=e.glyphIterator.glyphGroup;

            if(l.isHidden())i=l.pos+l.len;

            else {

              var p=e.chpx;

              if(p.prop.getPropVal("fit_text_id")!==t)break;

              if(1===l.len&&p.prop.getPropVal("special")) {

                var u=n.getChar(l.pos).charCodeAt(0);

                if(this.isSeperatorChar(u))break
              }

              r=i=l.pos+l.len,s+=l.len
            }

          }

          return e.locate(o), {

            pos:o,len:r-o,visibleLen:s
          }

        }

      }

      , {

        key:"isSeperatorChar",value:function(e) {

          return e===z.j||e===z.F||e===z.m||e===z.o||e===z.n||e===z.p||e===z.l||e===z.t||e===z.b||e===z.g
        }

      }

      ]),t
    }

    (Ct.a),Nt=n("913b"),Ft=1,Ht=2,Dt=-1,Wt=0,jt=1,Gt=2,Vt=3,zt=4,Zt=5,Xt=1,qt=4,Jt=function(e) {

      function t() {

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this))
      }

      return re()(t,e),l()(t,[ {

        key:"mateOf",value:function(e,t) {

          var n=t.dataStatus.chpx.prop.getPropVal("asian_layout");

          return!(!n||!n.type)&&(!(!n.combine&&n.type!==Ht)&&this.fetchRange(t.dataStatus).len>0)
        }

      }

      , {

        key:"makeZone",value:function(e) {

          return new Nt.a( {

            parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem
          }

          )
        }

      }

      , {

        key:"updateZone",value:function(e,t) {

          var n=t.dataStatus,a=n.pos,o=this.fetchRange(n,!0),i=t.updatingZone,r=this.updateBrackets(n,o,i),s=this._backupLineStatus(t),l=Math.max(0,t.textEnd-t.charPos);

          if(!t.bForceRenderChar&&i.bracketWidth&&l<=r)return U.a.LineEnd;

          l-=r,t.charPos+=i.bracketWidth,t.minCharPos+=i.bracketWidth;

          var p=this.getInnerLineUpdater(t),u=this.createInnerLineStatus(t,o,2*l,p),c=this.createInnerLine(e,u);

          if(Ye.processLine(c,u),Ye.endLine(c,u,u.dataStatus),!t.bForceRenderChar&&!c.range.len)return U.a.LineEnd;

          var g=this.splitLine(o,c.textWidth/2,u).optimalSplitCcp,h=!1;

          return g<=0||g>=o.len?(this._updateBracketsForOneLine(i),h=this.typoOneLine(t,e,u,o,l)):h=this.typoTwoLines(t,e,u,o,l,g),h?(this.updateLineStatus(t,u,i),n.pos<o.endPos&&delete i.rightBracket):n.locate(a),this._restoreLineStatus(t,s),h?U.a.Pass:U.a.LineEnd
        }

      }

      , {

        key:"typoOneLine",value:function(e,t,n,a,o) {

          this.resetLineStatus(n,e,a,o);

          var i=this.createInnerLine(t,n);

          if(Ye.processLine(i,n),Ye.endLine(i,n,n.dataStatus),i.range.len<=0)return!1;

          var r=e.updatingZone;

          return r.typoRange.len=i.range.len,r.firstLine=i,r.splitGlyphGroup(),!0
        }

      }

      , {

        key:"typoTwoLines",value:function(e,t,n,a,o,i) {

          this.resetLineStatus(n,e, {

            pos:a.pos,len:i
          }

          ,o);

          var r=this.createInnerLine(t,n);

          if(Ye.processLine(r,n),Ye.endLine(r,n,n.dataStatus),r.range.len<=0)return!1;

          this.resetLineStatus(n,e, {

            pos:e.dataStatus.pos,len:a.len-r.range.len
          }

          ,o);

          var s=this.createInnerLine(t,n);

          if(Ye.processLine(s,n),Ye.endLine(s,n,n.dataStatus),s.range.len<=0)return!1;

          var l=e.updatingZone;

          return l.typoRange.len=r.range.len+s.range.len,l.firstLine=r,l.secondLine=s,l.splitGlyphGroup(),!0
        }

      }

      , {

        key:"_backupLineStatus",value:function(e) {

          return {

            bForbidCompress:e.lineCompress.bForbidCompress
          }

        }

      }

      , {

        key:"_restoreLineStatus",value:function(e,t) {

          e.lineCompress.bForbidCompress=t.bForbidCompress
        }

      }

      , {

        key:"updateLineStatus",value:function(e,t,n) {

          e.charPos+=n.textWidth+n.bracketWidth,e.minCharPos+=n.textWidth+n.bracketWidth,e.bForceRenderChar=!1,e.maxScanPos=t.maxScanPos;

          var a=n.getPartRange();

          e.dataStatus.locate(a.pos+a.len)
        }

      }

      , {

        key:"fetchRange",value:function(e) {

          for(var t=this,n=arguments.length>1&&void 0!==arguments[1]&&arguments[1],a=e.final,o=function(e) {

            if(e.prop.getPropVal("o_math")||e.prop.getPropVal("fit_text_id"))return!1;

            var n=e.prop.getPropVal("asian_layout");

            if(!n||!n.combine&&n.type!==Ht)return!1;

            var o=a.getChar(e.pos);

            return!(!o||t.isSeperatorChar(o.charCodeAt(0)))
          }

          ,i=e.pos,r=e.pos,s=e.papx.pos+e.papx.len;

          r<s;

          ) {

            var l=a.getChpx(r);

            if(!o(l))break;

            r=l.pos+l.len
          }

          if(n)for(var p=e.papx.pos;

          i>p;

          ) {

            var u=a.getChpx(i,d.b.Exclude);

            if(!o(u))break;

            i=u.pos
          }

          return {

            beginPos:i,endPos:r,pos:e.pos,len:r-e.pos
          }

        }

      }

      , {

        key:"isSeperatorChar",value:function(e) {

          return e===z.j||e===z.F||e===z.m||e===z.o||e===z.n||e===z.p||e===z.l||e===z.t||e===z.b||e===z.g
        }

      }

      , {

        key:"getInnerLineUpdater",value:function(e) {

          return this.innerLineUpdater||(this.fakePackUpdater= {

          }

          ,this.fakePackUpdater.getTextZonePolicies=function() {

            return e.lineUpdater.getTextZonePolicies()
          }

          ,this.fakePackUpdater.getFieldZonePolicies=function() {

            return e.lineUpdater.getFieldZonePolicies()
          }

          ,this.fakePackUpdater.getChpxZonePolicies=function() {

            return[]
          }

          ,this.fakePackUpdater.getFootnoteEndnotePolicies=function() {

            return e.lineUpdater.getFootnoteEndnotePolicies()
          }

          ,this.innerLineUpdater=new Ot(this.fakePackUpdater)),this.innerLineUpdater
        }

      }

      , {

        key:"createInnerLine",value:function(e,t) {

          var n=new j.d( {

            parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem
          }

          , {

            compose:e.compose
          }

          ),a=t.dataStatus.pos;

          return n.range=new M.a(a,0,n),n.rect=O.a.initByRawRect( {

            top:0,left:0,right:t.usableWidth,bottom:0
          }

          ),n
        }

      }

      , {

        key:"createInnerLineStatus",value:function(e,t,n,a) {

          var o=Object.assign( {

          }

          ,e);

          return o.lineUpdater=a,o.lineCompress.bForbidCompress=!0,o.forbidSpaceExceed=!0,o.lineSpacing= {

            isHeightOrMargin:!0,bMetricOrPercent:!1,bFixedOrMin:!1,rule:0,val:240
          }

          ,o.gridMode=0,o._canDoCompress=!1,this.resetLineStatus(o,e,t,n),o
        }

      }

      , {

        key:"resetLineStatus",value:function(e,t,n,a) {

          var o=t.dataStatus;

          o.locate(n.pos),Object.assign(e, {

            bForceRenderChar:t.bForceRenderChar,ccp:0,charPos:0,curPolicy:null,hiddenLen:0,lastGlyphIter:o.glyphIterator.clone(),lastTabGlyph:null,lastTabPos:0,limitEnd:n.pos+n.len,limitRange:n,maxScanPos:n.pos,minCharPos:0,textStart:0,textEnd:a,thisGlyphIterator:o.glyphIterator,update_begin:o.pos,updatingZone:null,usableWidth:a
          }

          )
        }

      }

      , {

        key:"splitLine",value:function(e,t,n) {

          var a=[[Wt,jt,Gt,Vt,zt,Dt],[Dt,Dt,Dt,Vt,zt,Dt],[Wt,jt,Gt,Vt,zt,Zt],[Dt,Dt,Dt,Vt,zt,Dt],[Wt,jt,Gt,Vt,zt,Zt],[Dt,Dt,Dt,Vt,zt,Dt]],o=0,i=0,r=n.dataStatus,s=Wt,l=0,p=[];

          for(r.locate(e.pos);

          r.pos<e.pos+e.len;

          r.next()) {

            var u=r.glyphIterator;

            if(u.glyphGroup.isField())s=Zt;

            else {

              var c=this.judgeCharState(n,u.charCode);

              if(a[s][c]===Dt&&r.pos!==e.pos) {

                p.push( {

                  ccp:r.pos-e.pos,width:l
                }

                );

                var g=this.checkSplit(p,t);

                if(g)return {

                  optimalSplitCcp:g.ccp,optimalSplitWidth:g.width
                }

              }

              s=c,l+=u.width
            }

          }

          return 0==o&&p.length&&(o=p[p.length-1].ccp,i=p[p.length-1].width), {

            optimalSplitCcp:o,optimalSplitWidth:i
          }

        }

      }

      , {

        key:"judgeCharState",value:function(e,t) {

          var n=e.dataStatus;

          if(n.papx.prop.getPropVal("kinsoku"))if(Q.a.isHeadPunc(t)) {

            if(46!==t&&Q.a.isTailPunc(t))return zt
          }

          else if(46!==t&&Q.a.isTailPunc(t))return Vt;

          var a=n.papx.prop.getPropVal("word_wrap"),o=n.glyphIterator.glyphGroup.charInfo;

          return!a&&(o.isAlpha||o.isNum||o.isDigit||o.isArabic)?Q.a.isNormalSpace(t)?jt:Wt:Zt
        }

      }

      , {

        key:"checkSplit",value:function(e,t) {

          if(e.length&&e[e.length-1].width>=t) {

            var n=void 0,a=void 0;

            return e.length>1&&e[e.length-1].width-t>t-e[e.length-2].width?(n=e[e.length-2].ccp,a=e[e.length-2].width):(n=e[e.length-1].ccp,a=e[e.length-1].width), {

              ccp:n,width:a
            }

          }

          return!1
        }

      }

      , {

        key:"updateBrackets",value:function(e,t,n) {

          var a=e.pos,o=e.chpx.prop.getPropVal("asian_layout");

          if(o.brackets) {

            a===t.beginPos&&(n.leftBracket=this.getBracket(o.brackets,!0)),n.rightBracket=this.getBracket(o.brackets,!1);

            var i=n.leftBracket||n.rightBracket;

            if(i) {

              var r=this.getBracketFontArg(e.document,e.final,t.beginPos),s=this.charMeasure.getCharManorWithMeasure(i,r).width;

              n.bracketWidth=s,n.bracketFontArg=r
            }

          }

          return n.bracketWidth*((n.leftBracket?1:0)+(n.rightBracket?1:0))
        }

      }

      , {

        key:"_updateBracketsForOneLine",value:function(e) {

          e.bracketWidth&&(e.bracketWidth/=2,e.bracketFontArg.fontSize/=2)
        }

      }

      , {

        key:"getBracket",value:function(e,t) {

          return e>=Xt&&e<=qt?"()[]<>{}".charAt(2*(e-1)+(t?0:1)):null
        }

      }

      , {

        key:"getBracketFontArg",value:function(e,t,n) {

          var a=t.getChp(n),o=a.getPropVal("font_name_asia_east");

          return {

            fontFamily:e.fonttable.getName(o),fontSize:Object(B.j)(a.getPropVal("font_size_normal")),fontStyle:"",fontWeight:""
          }

        }

      }

      , {

        key:"charMeasure",get:function() {

          return this._charMeasure||(this._charMeasure=new V.a),this._charMeasure
        }

      }

      ]),t
    }

    (Ct.a),Kt=n("174b"),Yt=n.n(Kt),Qt=function(e) {

      function t(e) {

        var n=e.parent,a=e.viewPage,o=e.coorSystem;

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this, {

          parent:n,viewPage:a,coorSystem:o
        }

        ))
      }

      return re()(t,e),l()(t,[ {

        key:"getGlyphPool",value:function() {

          return this.typoRange&&this.typoRange.data||Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"getGlyphPool",this).call(this)
        }

      }

      , {

        key:"canDoCompress",value:function() {

          return!1
        }

      }

      , {

        key:"type",get:function() {

          return It.b.Unknow
        }

      }

      , {

        key:"isTextPartZone",get:function() {

          return!0
        }

      }

      ]),t
    }

    (Mt.a),$t=n("7626"),en=function(e) {

      function t() {

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this))
      }

      return re()(t,e),l()(t,[ {

        key:"mateOf",value:function(e,t) {

          var n=t.dataStatus.document,a=t.dataStatus.pos,o=this.getField(n,a);

          return!(!o||!o.isTranslateField())
        }

      }

      , {

        key:"getField",value:function(e,t) {

          return e.fields.getInnerField(t)
        }

      }

      , {

        key:"makeZone",value:function(e) {

          return new Qt( {

            parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem
          }

          )
        }

      }

      , {

        key:"initZone",value:function(e,n,a) {

          Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"initZone",this).call(this,e,n,a),n.zoneBrokenInfo&&(a.typoRange.pos=n.zoneBrokenInfo.brokenPos,a.brokenBefore=!0,e.hasBrokenZone=!0);

          var o=n.dataStatus.document,i=n.dataStatus,r=this.getField(o,i.pos),s=r.fieldObj;

          if(s) {

            s.setTranslateStr(r.getTranslateResult());

            var l=new $t.a(o,s);

            a.typoRange.data=l,a.partRangePos=0,a.textPart=s,a.isTranslatedZone=!0
          }

        }

      }

      , {

        key:"updateZone",value:function(e,t) {

          var n=t.bForceRenderChar,a=e.zones[e.zones.length-1],o=new y.a(t.dataStatus.data,a.typoRange.data),i=t.updatingZoneStatus|| {

          }

;

          return t.bForceRenderChar=!1,At.a.initZone(i,e,t,o),At.a.processZone(a,i),At.a.endZone(a,i),t.bForceRenderChar=n,i.zoneExceed?(e.zoneExceed=!0,e.hasBrokenZone=!0,U.a.LineEnd):U.a.Pass
        }

      }

      ]),t
    }

    (Ct.a),tn=n("ef68"),nn=n("3378"),an=function(e) {

      function t(t) {

        var n=t.parent,a=t.viewPage,o=t.coorSystem;

        return e.call(this, {

          parent:n,viewPage:a,coorSystem:o
        }

        )||this
      }

      return Object(tn.__extends)(t,e),Object.defineProperty(t.prototype,"type", {

        get:function() {

          return It.b.HorzVert
        }

        ,enumerable:!1,configurable:!0
      }

      ),Object.defineProperty(t.prototype,"isHorzVertZone", {

        get:function() {

          return!0
        }

        ,enumerable:!1,configurable:!0
      }

      ),t.prototype.composeProcess=function(e,t) {

        this.parent.compose.process(this.innerLine,e, {

          x:0,y:0
        }

        )
      }

      ,t.prototype.renderWithOutLine=function() {

        return!1
      }

      ,t.prototype.getGlyphGroupsForCompose=function() {

        var e=this.typoRange.pos;

        return this.getGlyphPool().getGlyphGroups(e,e+1)
      }

      ,t.prototype.getWidth=function() {

        return this.innerLine.rect.height
      }

      ,t.prototype.getHeightInfo=function() {

        var e=this.innerLine;

        if(this.compress)return {

          baseHeight:e.rect.height,maxCharHeight:e.rect.height,maxAscent:e.strongAscent,maxDescent:e.strongDescent,maxStrongAscent:e.strongAscent,maxStrongDescent:e.strongDescent
        }

;

        var t=e.rect,n=t.width;

        return n<t.height? {

          baseHeight:n,maxCharHeight:n,maxAscent:n,maxDescent:0,maxStrongAscent:n,maxStrongDescent:0
        }

        : {

          baseHeight:n,maxCharHeight:n,maxAscent:n/2,maxDescent:n/2,maxStrongAscent:n/2,maxStrongDescent:n/2
        }

      }

      ,t
    }

    (Mt.a),on=function(e) {

      function t() {

        return e.call(this)||this
      }

      return Object(tn.__extends)(t,e),t.prototype.mateOf=function(e,t) {

        var n=t.dataStatus.chpx.prop.getPropVal("asian_layout");

        return!(!n||!n.type)&&(!(!n.vertical&&n.type!==Ft)&&this.fetchRange(t.dataStatus).len>0)
      }

      ,t.prototype.fetchRange=function(e,t) {

        var n=this;

        void 0===t&&(t=!1);

        for(var a=e.final,o=function(e) {

          if(e.prop.getPropVal("o_math")||e.prop.getPropVal("fit_text_id"))return!1;

          var t=e.prop.getPropVal("asian_layout");

          if(!t||!t.vertical&&t.type!==Ft)return!1;

          var o=a.getChar(e.pos);

          return!(!o||n.isSeperatorChar(o.charCodeAt(0)))
        }

        ,i=e.pos,r=e.pos,s=e.papx.pos+e.papx.len;

        r<s;

        ) {

          if(!o(p=a.getChpx(r)))break;

          r=p.pos+p.len
        }

        if(t)for(var l=e.papx.pos;

        i>l;

        ) {

          var p;

          if(!o(p=a.getChpx(i,d.b.Exclude)))break;

          i=p.pos
        }

        return {

          beginPos:i,endPos:r,pos:e.pos,len:r-e.pos
        }

      }

      ,t.prototype.isSeperatorChar=function(e) {

        return e===nn.b.Embed||e===nn.b.Tab||e===nn.b.EndLine||e===nn.b.EndPara||e===nn.b.EndPage||e===nn.b.EndSection||e===nn.b.EndColumn||e===nn.b.FootNote||e===nn.b.Comment||e===nn.b.Drawing
      }

      ,t.prototype.makeZone=function(e) {

        return new an( {

          parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem
        }

        )
      }

      ,t.prototype.updateZone=function(e,t) {

        var n=t.dataStatus,a=t.dataStatus.chpx.prop.getPropVal("asian_layout"),o=n.pos,i=this.fetchRange(n,!0),r=t.updatingZone,s=this._backupLineStatus(t);

        r.compress=a.compress;

        var l=this.getInnerLineUpdater(t),p=this.createInnerLineStatus(t,i,Number.MAX_SAFE_INTEGER,l),u=r.innerLine=this.createInnerLine(e,p);

        Ye.processLine(u,p),Ye.endLine(u,p),u.rect.updateByWidth(u.textWidth);

        var c=!1;

        return t.bForceRenderChar||t.charPos+u.rect.height<t.textEnd?(r.typoRange.len=u.range.len,this.updateLineStatus(t,p,r),c=!0):n.locate(o),this._restoreLineStatus(t,s),c?U.a.Pass:U.a.LineEnd
      }

      ,t.prototype._backupLineStatus=function(e) {

        return {

          bForbidCompress:e.lineCompress.bForbidCompress
        }

      }

      ,t.prototype._restoreLineStatus=function(e,t) {

        e.lineCompress.bForbidCompress=t.bForbidCompress
      }

      ,t.prototype.getInnerLineUpdater=function(e) {

        if(!this.innerLineUpdater) {

          var t= {

            getTextZonePolicies:function() {

              return e.lineUpdater.getTextZonePolicies()
            }

            ,getFieldZonePolicies:function() {

              return e.lineUpdater.getFieldZonePolicies()
            }

            ,getFootnoteEndnotePolicies:function() {

              return e.lineUpdater.getFootnoteEndnotePolicies()
            }

            ,getChpxZonePolicies:function() {

              return[]
            }

          }

;

          this.innerLineUpdater=new Ot(t)
        }

        return this.innerLineUpdater
      }

      ,t.prototype.createInnerLine=function(e,t) {

        var n=new j.d( {

          parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem
        }

        , {

          compose:e.compose
        }

        ),a=t.dataStatus.pos;

        return n.range=new M.a(a,0,n),n.rect=O.a.initByRawRect( {

          top:0,left:0,right:t.usableWidth,bottom:0
        }

        ),n
      }

      ,t.prototype.createInnerLineStatus=function(e,t,n,a) {

        var o=Object.assign( {

        }

        ,e);

        return o.lineUpdater=a,o.lineCompress.bForbidCompress=!0,o.forbidSpaceExceed=!0,o.lineSpacing= {

          isHeightOrMargin:!0,bMetricOrPercent:!1,bFixedOrMin:!1,rule:0,val:240
        }

        ,o.gridMode=0,o._canDoCompress=!1,this.resetLineStatus(o,e,t,n),o
      }

      ,t.prototype.resetLineStatus=function(e,t,n,a) {

        var o=t.dataStatus;

        o.locate(n.pos),Object.assign(e, {

          bForceRenderChar:t.bForceRenderChar,ccp:0,charPos:0,curPolicy:null,hiddenLen:0,lastGlyphIter:o.glyphIterator.clone(),lastTabGlyph:null,lastTabPos:0,limitEnd:n.pos+n.len,limitRange:n,maxScanPos:n.pos,minCharPos:0,textStart:0,textEnd:a,thisGlyphIterator:o.glyphIterator,update_begin:o.pos,updatingZone:null,usableWidth:a
        }

        )
      }

      ,t.prototype.updateLineStatus=function(e,t,n) {

        var a=n.innerLine;

        e.charPos+=a.rect.height,e.minCharPos+=a.rect.height,e.bForceRenderChar=!1,e.maxScanPos=t.maxScanPos;

        var o=n.getPartRange();

        e.dataStatus.locate(o.pos+o.len)
      }

      ,t
    }

    (Ct.a),rn=n("1254"),sn=["actionInit","actionCheckpoint","actionExpectLine","actionUpdatingLineAccepted","actionUpdatingLineRejected","actionLineDone","actionRestore","actionPageBroken","actionPackBroken","actionPackDone","actionSectionDone","actionDataDone","actionRollback"],ln=function() {

      function e(t,n) {

        var a=arguments.length>2&&void 0!==arguments[2]?arguments[2]:[];

        r()(this,e),this.hostAgent=t,this.linePolicies=n,this.packRules=a,this.initLineUpdater()
      }

      return l()(e,[ {

        key:"linkLine",value:function(e,t) {

          return e.lines.push(t),t
        }

      }

      , {

        key:"dropLines",value:function(e,t,n) {

          var a=this,o=n.from,i=n.to,r=arguments.length>3&&void 0!==arguments[3]?arguments[3]:x.All,s=e.lines;

          if("number"!=typeof i&&(i=s.length),e.pendingLines?(e.host.conflicting=!0,e.pendingLines=s.splice(i,s.length-i).concat(e.pendingLines)):e.pendingLines=s.splice(i,s.length-i),o!=i) {

            var l=s.slice(o,i),p=this.hostAgent;

            l.length&&p.dropRollbacks(e,t,l[0].range.begin,l[l.length-1].range.end);

            var u=void 0;

            e.renderInfo&&(u=e.renderInfo.removed?e.renderInfo.removed:e.renderInfo.removed=[]),l.forEach((function(t) {

              k("[typo]    drop line at "+t.range.end+" with what:",r);

              var n=p.packToolkit,o=n.embedPolicy,i=n.layersPolicy,s=n.notesPolicy;

              o&&o.reset(e),i&&i.reset(e),s&&s.reset(e),p.dropWithLine(t,t.obsoleted||r),u&&t.renderInfo&&(u.push(t.renderInfo),delete t.renderInfo),a.selectLinePolicyByLine(t).killLine(t)
            }

            )),s.splice(o,i-o)
          }

        }

      }

      , {

        key:"dropPendingLines",value:function(e,t,n) {

          var a=this,o=n.from,i=n.to,r=arguments.length>3&&void 0!==arguments[3]?arguments[3]:x.All,s=e.pendingLines;

          if(s) {

            "number"!=typeof i&&(i=s.length),0!=o&&(e.host.conflicting=!0);

            var l=s.slice(o,i),p=this.hostAgent;

            l.length&&p.dropRollbacks(e,t,l[0].range.begin,l[l.length-1].range.end);

            var u=void 0;

            e.renderInfo&&(u=e.renderInfo.removed?e.renderInfo.removed:e.renderInfo.removed=[]),l.forEach((function(t) {

              k("[typo]    drop pending line at "+t.range.end+" with what:",r);

              var n=p.packToolkit,o=n.embedPolicy,i=n.layersPolicy,s=n.notesPolicy;

              o&&o.reset(e),i&&i.reset(e),s&&s.reset(e),p.dropWithLine(t,t.obsoleted||r),u&&t.renderInfo&&(u.push(t.renderInfo),delete t.renderInfo),a.selectLinePolicyByLine(t).killLine(t)
            }

            )),s.splice(o,i-o)
          }

        }

      }

      , {

        key:"killPack",value:function(e) {

          k("[typo] kill pack"),e.view.detachPack&&e.view.detachPack(e),delete e.packRange,delete e.renderInfo,e.lookahead&&e.view.updater.lookaheads.detachNode(e.lookahead),e.lookahead=void 0,this.dropLines(e,null, {

            from:0,to:e.lines.length
          }

          ),this.dropPendingLines(e,null, {

            from:0
          }

          )
        }

      }

      , {

        key:"dropUpdatingLine",value:function(e,t) {

          t.updatingLine&&(this.dropLines(e,t, {

            from:e.lines.length-1
          }

          ,x.None),t.updatingLine=void 0)
        }

      }

      , {

        key:"selectLinePolicy",value:function(e,t) {

          return this.linePolicies.find((function(n) {

            return n.mateOf(e,t)
          }

          ))
        }

      }

      , {

        key:"selectLinePolicyByLine",value:function(e) {

          return this.linePolicies.find((function(t) {

            return t.mateByLine(e)
          }

          ))
        }

      }

      , {

        key:"save",value:function(e,t) {

          var n=this,a=!1;

          return t.lines=e.lines.map((function(e) {

            var t= {

            }

            ,o=n.selectLinePolicyByLine(e);

            if(o.save)a|=o.save(e,t);

            else {

              var i=n.selectLinePolicyByLine( {

                layoutType:rn.c.TextLine
              }

              );

              a|=i.save(e,t)
            }

            return t
          }

          )),a
        }

      }

      , {

        key:"load",value:function(e,t) {

          var n=this;

          return e.lines=t.lines.map((function(t) {

            var a=n.selectLinePolicyByLine(t),o=null;

            if(a.load)o=a.makeLine(e, {

            }

            ),a.load(o,t);

            else {

              var i=n.selectLinePolicyByLine( {

                layoutType:rn.c.TextLine
              }

              );

              o=i.makeLine(e, {

              }

              ),i.load(o,t)
            }

            return o
          }

          )),!0
        }

      }

      , {

        key:"updatePack",value:function(e,t) {

          if(e) {

            var n=this.bindPackStatusMethod(this.makePackStatus(t)),a=U.d.Init;

            for(this.enterPack(e,n);

            U.d.Term!=a;

            )a=this[sn[a]](e,n);

            this.leavePack(e,n)
          }

        }

      }

      , {

        key:"makePackStatus",value:function(e) {

          return {

            hostStatus:e,dataStatus:e.dataStatus,curPolicies:[this.hostAgent,bt].concat(this.packRules),packUpdater:this
          }

        }

      }

      , {

        key:"bindPackStatusMethod",value:function(e) {

          return e.getUpdatingLinePolicy=function() {

            return e.curPolicies[1]
          }

          ,e.setUpdatingLinePolicy=function(t) {

            e.curPolicies[1]=t
          }

          ,e
        }

      }

      , {

        key:"enterPack",value:function(e,t) {

          Tt(t.curPolicies,"onEnterPack",e,t),e.renderInfo&&this.hostAgent.markExpired(e),t.hostStatus.updatingPack=e,t.updatingLineTop=0,e.lines.length>0&&(t.updatingLineTop=t.lastLine.rect.bottom,t.updatingLineTop+=t.lastLine.border.after_width||0,t.updatingLineTop+=t.lastLine.after_space||0),t.dataStatus.locate(t.settledPos),k("[typo] enterPack: settledPos("+t.settledPos+"), lookaheadPosOfLayers("+t.hostStatus.lookaheadPosOfLayers+")")
        }

      }

      , {

        key:"leavePack",value:function(e,t) {

          !function(e,t,n,a) {

            for(var o=e.length-1;

            o>=0;

            --o)e[o][t]&&e[o][t](n,a)
          }

          (t.curPolicies,"onLeavePack",e,t),e.updateVertMergeCellLinks(),k("[typo] leavePack")
        }

      }

      , {

        key:"actionInit",value:function(e,t) {

          if(this.hostAgent.isDataDone(e,t))return this.pushPendingLines(e,t,!0),U.d.DataDone;

          var n=xt(t.curPolicies,"onInitPack",e,t);

          if(U.c.Pass!=n)return n;

          if(t.dataStatus.isPapxBegin&&(n=xt(t.curPolicies,"onParaDone",e,t),U.c.Pass!=n))return n;

          var a=!0;

          return t.hostStatus.balanceStatus&&(a=!1),this.pushPendingLines(e,t,a),t.setUpdatingLinePolicy(this.selectLinePolicy(e,t)),U.d.Checkpoint
        }

      }

      , {

        key:"actionCheckpoint",value:function(e,t) {

          if(t.getUpdatingLinePolicy().usablePendingLine(e,t)) {

            if(this.compatInPack(e,t))return U.d.Restore;

            if(this.reusePendingLine(e,t)) {

              var n=this.acceptUpdatingLine(e,t);

              return!t.updatingLine.renderInfo||t.updatingLine&&t.updatingLine.__oldTop===t.updatingLine.rect.top||(t.updatingLine.renderInfo.moved=!0),delete t.updatingLine.__oldTop,n
            }

          }

          return U.d.ExpectLine
        }

      }

      , {

        key:"actionExpectLine",value:function(e,t) {

          var n=t.getUpdatingLinePolicy();

          return t.updatingLine=this.linkLine(e,n.makeLine(e,t)),n.updateLine(e,t),this.acceptUpdatingLine(e,t)
        }

      }

      , {

        key:"actionUpdatingLineAccepted",value:function(e,t) {

          return this.commitUpdatingLine(e,t),this.pushPendingLines(e,t),U.d.LineDone
        }

      }

      , {

        key:"actionLineDone",value:function(e,t) {

          Tt(t.curPolicies,"onLineDone",e,t),k("[typo]    Line("+t.lastLine.layoutName+") done at "+t.settledPos);

          var n=U.c.Pass,a=this.isBrokenByLastLine(e,t);

          if(a!=U.d.Init)return n=xt(t.curPolicies,"onParaDone",e,t),U.c.Pass!=n?n:(n=xt(t.curPolicies,"onLineDoneEx",e,t),U.c.Pass!=n?n:a);

          if(t.dataStatus.isPapxBegin) {

            if(n=xt(t.curPolicies,"onParaDone",e,t),U.c.Pass!=n)return n;

            t.setUpdatingLinePolicy(this.selectLinePolicy(e,t))
          }

          return n=xt(t.curPolicies,"onLineDoneEx",e,t),U.c.Pass!=n?n:U.d.Checkpoint
        }

      }

      , {

        key:"actionDataDone",value:function(e,t) {

          return t.setUpdatingLinePolicy(bt),k("[typo]    Data done"),U.d.PageBroken
        }

      }

      , {

        key:"actionRestore",value:function(e,t) {

          return t.setUpdatingLinePolicy(bt),Tt(t.curPolicies,"onRestoring",e,t),this.restorePendingLines(e,t),k("[typo]    Pack restored"),U.d.PackDone
        }

      }

      , {

        key:"actionUpdatingLineRejected",value:function(e,t) {

          k("[typo]    Rejected line("+t.updatingLine.range.begin+", "+t.updatingLine.range.end+")");

          var n=U.c.Pass;

          return t.dataStatus.locate(t.updatingLine.range.begin),t.dataStatus.isPapxBegin||(n=xt(t.curPolicies,"onParaDone",e,t),U.c.Pass==n)?(t.lookaheadPosForPack=t.updatingLine.range.end,n=xt(t.curPolicies,"onUpdatingLineRejected",e,t),U.c.Pass!==n?(t.updatingLine&&e.lines[e.lines.length-1]===t.updatingLine&&this.dropUpdatingLine(e,t),n):(this.dropUpdatingLine(e,t),U.d.PackBroken)):(t.updatingLine&&e.lines[e.lines.length-1]===t.updatingLine&&this.dropUpdatingLine(e,t),n)
        }

      }

      , {

        key:"actionPageBroken",value:function(e,t) {

          t.setUpdatingLinePolicy(bt);

          var n=xt(t.curPolicies,"onPageBroken",e,t);

          return U.c.Pass!==n?n:U.d.PackBroken
        }

      }

      , {

        key:"actionPackBroken",value:function(e,t) {

          t.setUpdatingLinePolicy(bt);

          var n=xt(t.curPolicies,"onPackBroken",e,t);

          return U.c.Pass!==n?n:(e.lookahead&&t.viewUpdater.lookaheads.detachNode(e.lookahead),e.lookahead=void 0,k("[typo]    Pack broken"),U.d.PackDone)
        }

      }

      , {

        key:"actionPackDone",value:function(e,t) {

          return this.forgetPendingLines(e,t),Tt(t.curPolicies,"onPackDone",e,t),t.lookaheadPosForPack&&e.lines.length>0&&(e.lookahead=b.makeLookaheadOfBreakingPack(t.lookaheadPosForPack,t.hostStatus.host,e),t.viewUpdater.lookaheads.attachNode(e.lookahead)),U.d.Term
        }

      }

      , {

        key:"actionRollback",value:function(e,t) {

          return k("[typo]    Rollback"),U.d.Term
        }

      }

      , {

        key:"compatInPack",value:function(e,t) {

          return!t.hostStatus.host.conflicting&&_t(t.curPolicies,"compatInPack",e,t)
        }

      }

      , {

        key:"reusePendingLine",value:function(e,t) {

          t.updatingLine=this.linkLine(e,e.pendingLines.shift()),t.updatingLine&&t.updatingLine.rect&&(t.updatingLine.__oldTop=t.updatingLine.rect.top);

          var n=_t(t.curPolicies,"reuseUpdatingLine",e,t);

          return n?(this.hostAgent.dropRollbacks(e,t,t.updatingLine.range.begin,t.updatingLine.range.end),Tt(t.curPolicies,"onUpdatingLineReused",e,t),t.dataStatus.locate(t.updatingLine.range.end),k("[typo]    Reuse Line at "+t.updatingLine.range.end),n):(this.dropUpdatingLine(e,t),n)
        }

      }

      , {

        key:"isBrokenByLastLine",value:function(e,t) {

          return St(t.curPolicies,"isPageBroken",e,t)?U.d.PageBroken:St(t.curPolicies,"isPackBroken",e,t)?U.d.PackBroken:this.hostAgent.isDataDone(e,t)?U.d.DataDone:U.d.Init
        }

      }

      , {

        key:"acceptUpdatingLine",value:function(e,t) {

          return _t(t.curPolicies,"acceptUpdatingLine",e,t)?U.d.UpdatingLineAccepted:U.d.UpdatingLineRejected
        }

      }

      , {

        key:"commitUpdatingLine",value:function(e,t) {

          var n=t.updatingLine,a=n.rect.height,o=n.reuseInfo;

          n.rect.top=t.updatingLineTop,n.rect.top+=n.border.before_width||0,n.rect.top+=n.before_space||0,n.rect.top=Math.min(this.hostAgent.getUsableTopOfPack(e),n.rect.top),n.rect.bottom=n.rect.top+a,o&&o.oldTop!==n.rect.top&&n.renderInfo&&(n.renderInfo.moved=!0),delete n.reuseInfo,Tt(t.curPolicies,"commitUpdatingLine",e,t),t.updatingLine=null,t.lastLine=n,t.updatingLineTop=n.rect.bottom,t.updatingLineTop+=n.border.after_width||0,t.updatingLineTop+=n.after_space||0,t.settledPos=n.range.end
        }

      }

      , {

        key:"revertCommitedLine",value:function(e,t,n) {

          var a=e.lines.indexOf(n),o=e.lines.length;

          return t.lookaheadPosForPack=e.lines[o-1].range.end,this.dropLines(e,t, {

            from:a,to:o
          }

          ),t.settledPos=n.range.begin,t.dataStatus.locate(n.range.begin),xt(t.curPolicies,"revertCommitedLine",e,t)
        }

      }

      , {

        key:"pushPendingLines",value:function(e,t,n) {

          var a=t.settledPos,o=e.pendingLines;

          if(o&&o.length) {

            var i=o.findIndex((function(e) {

              return a<=e.range.begin
            }

            ));

            -1===i&&(i=o.length),this.dropPendingLines(e,t, {

              from:0,to:i
            }

            ,n?x.All:x.None)
          }

        }

      }

      , {

        key:"forgetPendingLines",value:function(e,t) {

          var n=e.pendingLines;

          n&&n.length&&this.dropPendingLines(e,t, {

            from:0,to:n.length
          }

          ,x.None),e.pendingLines=void 0
        }

      }

      , {

        key:"restorePendingLines",value:function(e,t) {

          var n=e.pendingLines,a=n[n.length-1];

          e.lines=e.lines.concat(n),e.pendingLines=[],t.updatingLineTop=a.rect.bottom,t.updatingLineTop+=a.border.after_width||0,t.updatingLineTop+=a.after_space||0,t.settledPos=a.range.end,t.lastLine=a,t.dataStatus.locate(t.settledPos)
        }

      }

      , {

        key:"initLineUpdater",value:function() {

          this.lineUpdater=new Ot(this)
        }

      }

      , {

        key:"getTextZonePolicies",value:function() {

          return this.textZonePolicies||(this.textZonePolicies=[new Rt,new en,new Lt]),this.textZonePolicies||[]
        }

      }

      , {

        key:"getChpxZonePolicies",value:function() {

          return this.chpxZonePolicies||(this.chpxZonePolicies=[new Et,new Jt,new on]),this.chpxZonePolicies||[]
        }

      }

      , {

        key:"getFieldZonePolicies",value:function() {

          return this.hostAgent.getFieldZonePolicies()
        }

      }

      , {

        key:"getFootnoteEndnotePolicies",value:function() {

          return this.hostAgent.getFootnoteEndnotePolicies()
        }

      }

      , {

        key:"settledPos",value:function(e) {

          var t=arguments.length>1&&void 0!==arguments[1]?arguments[1]: {

            pos:0,len:0
          }

          ,n=arguments.length>2&&void 0!==arguments[2]?arguments[2]:null;

          if(!n) {

            if(!e)return t.pos;

            n=e.calcBrokenInfo()
          }

          return n.brokenLines?n.brokenLines[0].range.begin:n.lastUnbrokenLine&&!n.lastUnbrokenLine.isRepeatHeaderRow?n.lastUnbrokenLine.range.end:e.lines.length?t.pos:t.pos+t.len
        }

      }

      , {

        key:"isPackFirstLine",value:function(e,t,n) {

          return e.lines[0]===n
        }

      }

      ]),e
    }

    (),pn=n("bcd0"),un=function() {

      function e(t) {

        r()(this,e)
      }

      return l()(e,[ {

        key:"reset",value:function(e) {

        }

      }

      , {

        key:"dropWithLine",value:function(e,t) {

        }

      }

      , {

        key:"markPendingCards",value:function(e,t,n) {

        }

      }

      , {

        key:"restorePendingCards",value:function(e,t,n) {

        }

      }

      , {

        key:"dropPendingCardsInHost",value:function(e,t,n) {

        }

      }

      , {

        key:"needCommit",value:function(e,t) {

        }

      }

      , {

        key:"commit",value:function() {

        }

      }

      , {

        key:"create",value:function(e,t,n) {

        }

      }

      , {

        key:"add",value:function(e,t,n) {

        }

      }

      , {

        key:"createAndAdd",value:function(e,t,n) {

        }

      }

      , {

        key:"revert",value:function(e,t,n) {

        }

      }

      , {

        key:"reuse",value:function(e,t,n) {

          return[]
        }

      }

      , {

        key:"getReuseShapes",value:function(e,t,n) {

          return[]
        }

      }

      ],[ {

        key:"collectCardsAfterPos",value:function(e,t,n) {

          var a=e.slice().sort((function(e,t) {

            return e.pos-t.pos
          }

          )),o=a.findIndex((function(e) {

            return e.pos>=t
          }

          ));

          o>=0&&a.slice(o).some((function(e) {

            return!!n(e)
          }

          ))
        }

      }

      , {

        key:"collectCardsBetween",value:function(e,t,n) {

          var a=t.begin,o=t.end,i=e.slice().sort((function(e,t) {

            return e.pos-t.pos
          }

          )),r=i.findIndex((function(e) {

            return e.pos>=a
          }

          ));

          r>=0&&i.slice(r).some((function(e) {

            return e.pos>=o||!!n(e)
          }

          ))
        }

      }

      ]),e
    }

    (),cn=function() {

      function e(t) {

        r()(this,e),this.hostAgent=t
      }

      return l()(e,[ {

        key:"reset",value:function(e) {

          e&&(this.layers=e.host.selectLayersByPack(e))
        }

      }

      , {

        key:"dropCards",value:function(e) {

          var t=this;

          e.embeds.forEach((function(e) {

            e.updater&&e.updater.killScene(e),t._detachShape(null, {

              hostStatus: {

                embedCache: {

                }

              }

            }

            ,e)
          }

          )),e.textboxs.forEach((function(e) {

            e.updater&&e.updater.killScene(e),t._detachShape(null, {

              hostStatus: {

                embedCache: {

                }

              }

            }

            ,e)
          }

          )),e.childTextboxs.forEach((function(e) {

            e.updater&&e.updater.killScene(e)
          }

          ))
        }

      }

      , {

        key:"dropWithLine",value:function(e,t) {

          if(!t.none&&this.layers) {

            var n,a,o,i=0,r=0,s=this.layers,l= {

              begin:e.range.begin,end:e.range.end
            }

            ,p= {

              embeds:[],textboxs:[],childTextboxs:[]
            }

;

            n=s.embedShapes,a=l,o=function(n) {

              n.outer.parent===e.parent&&(n.has_textbox?(t.all||t.textbox)&&p.textboxs.push(n):(n.isGroup&&(t.all||t.textbox)&&function e(t) {

                t.childShapes.forEach((function(t) {

                  t.isGroup?e(t):t.has_textbox&&p.childTextboxs.push(t)
                }

                ))
              }

              (n),(t.all||t.embed)&&p.embeds.push(n)))
            }

            ,-1!=(i=n.findIndex((function(e) {

              return e.pos>=a.begin
            }

            )))&&(-1==(r=n.slice(i).findIndex((function(e) {

              return e.pos>=a.end
            }

            )))&&(r=n.length-i),n.slice(i,i+r).forEach((function(e) {

              o(e)
            }

            ))),this.dropCards(p)
          }

        }

      }

      , {

        key:"markPendingCards",value:function(e,t,n) {

          var a=this;

          if(this.layers) {

            var o=this.layers,i=o.embedShapes.findIndex((function(e) {

              return e.pos>=n
            }

            ));

            i>=0&&o.embedShapes.slice(i).forEach((function(n) {

              a._detachShape(e,t,n)
            }

            ))
          }

        }

      }

      , {

        key:"restorePendingCards",value:function(e,t,n) {

          var a=this._getShapeCache(t);

          for(var o in a) {

            var i=a[o];

            i.pos>=n&&this._attachShape(e,t,i)
          }

        }

      }

      , {

        key:"dropPendingCardsInHost",value:function(e,t,n) {

          var a=this._getShapeCache(t);

          for(var o in a) {

            var i=a[o];

            i.pos>=n&&(delete a[o],i.updater&&i.updater.killScene(i))
          }

        }

      }

      , {

        key:"create",value:function(e,t,n) {

        }

      }

      , {

        key:"reuse",value:function(e,t,n) {

          return n
        }

      }

      , {

        key:"add",value:function(e,t,n) {

          t.embedShapes||(t.embedShapes=[]),t.embedShapes.push(n)
        }

      }

      , {

        key:"commit",value:function(e,t) {

          var n=this;

          if(t.updatingLineStatus) {

            var a=t.updatingLineStatus.embedShapes;

            t.updatingLineStatus.subLineStatus&&(a=[],t.updatingLineStatus.subLineStatus.forEach((function(e) {

              a=a.concat(e.embedShapes)
            }

            ))),a&&0!==a.length&&(!this.layers&&this._createLayers(e,t),a.forEach((function(a) {

              var o=t.updatingLine;

              a.outer=o instanceof j.a?o.parent:o,n._attachShape(e,t,a),a.renderInfo&&(a.renderInfo.moved=!0)
            }

            )))
          }

        }

      }

      , {

        key:"getReuseShapes",value:function(e,t,n) {

          var a=this._getShapeCache(t),o=[];

          for(var i in a) {

            var r=a[i];

            r.pos>=n.begin&&r.pos<n.end&&o.push(r)
          }

          return o
        }

      }

      , {

        key:"revert",value:function(e,t,n) {

        }

      }

      , {

        key:"_attachShape",value:function(e,t,n) {

          k("[typo]    Attach embed("+n.id+") at page("+n.viewPage.layout_index+")");

          var a=this._getShapeCache(t);

          this.layers.commitEmbed(n),delete a[n.id]
        }

      }

      , {

        key:"_detachShape",value:function(e,t,n) {

          k("[typo]    Detach embed("+n.id+" at page("+n.viewPage.layout_index+"))");

          var a=this._getShapeCache(t);

          this.layers.removeEmbed(n),a[n.id]=n
        }

      }

      , {

        key:"_getShapeCache",value:function(e) {

          return e.hostStatus.embedCache
        }

      }

      , {

        key:"_createLayers",value:function(e,t) {

          return this.layers||(this.layers=t.hostStatus.host.createLayersByPack(e,this.hostAgent.hostUpdater.updaterFactory)),this.layers
        }

      }

      ]),e
    }

    (),gn=function() {

      function e(t) {

        r()(this,e),this.hostAgent=t,this.shapeInfos=[]
      }

      return l()(e,[ {

        key:"reset",value:function(e) {

          this.shapeInfos=[]
        }

      }

      , {

        key:"dropCards",value:function(e) {

          var t=this;

          e.shapes.forEach((function(e) {

            e.updater&&e.updater.killScene(e),t._detachShape(null, {

              hostStatus: {

                shapeCache: {

                }

              }

            }

            ,e),t._setHostConflicting(e)
          }

          )),e.textboxs.forEach((function(e) {

            e.updater&&e.updater.killScene(e),t._detachShape(null, {

              hostStatus: {

                shapeCache: {

                }

              }

            }

            ,e),t._setHostConflicting(e)
          }

          )),e.snippets.forEach((function(e) {

            k("[typo]    Drop snippet card("+e.begin+", "+e.end+") at page("+e.viewPage.layout_index+")"),e.updater&&e.updater.killScene(e),t.layers.removeCard(e),t._setHostConflicting(e)
          }

          )),e.childTextboxs.forEach((function(e) {

            e.updater&&e.updater.killScene(e)
          }

          ))
        }

      }

      , {

        key:"dropWithLine",value:function(e,t) {

          if(!t.none&&this.layers) {

            var n=0,a=0,o=this.layers,i= {

              begin:e.range.begin,end:e.range.end
            }

            ,r= {

              shapes:[],textboxs:[],snippets:[],childTextboxs:[]
            }

            ,s=function(e,t,o) {

              var i=e.slice().sort((function(e,t) {

                return e.pos-t.pos
              }

              ));

              -1!=(n=i.findIndex((function(e) {

                return e.pos>=t.begin
              }

              )))&&(-1==(a=i.slice(n).findIndex((function(e) {

                return e.pos>=t.end
              }

              )))&&(a=i.length-n),i.slice(n,n+a).forEach((function(e) {

                o(e)
              }

              )))
            }

            ,l=function e(t) {

              t.childShapes.forEach((function(t) {

                t.isGroup?e(t):t.has_textbox&&r.childTextboxs.push(t)
              }

              ))
            }

;

            s(o.topCards,i,(function(e) {

              e.has_textbox?(t.all||t.textbox)&&r.textboxs.push(e):(e.isGroup&&(t.all||t.textbox)&&l(e),(t.all||t.shape)&&r.shapes.push(e))
            }

            )),s(o.bottomCards,i,(function(e) {

              e.has_textbox?(t.all||t.textbox)&&r.textboxs.push(e):(e.isGroup&&(t.all||t.textbox)&&l(e),(t.all||t.shape)&&r.shapes.push(e))
            }

            )),s(o.textframes,i,(function(n) {

              (t.all||t.snippet)&&e.card===n&&r.snippets.push(n)
            }

            )),this.dropCards(r)
          }

        }

      }

      , {

        key:"markPendingCards",value:function(e,t,n) {

          var a=this;

          if(this.layers) {

            var o=this.layers;

            un.collectCardsAfterPos(o.topCards,n,(function(n) {

              n.isWrap&&n.pos<t.hostStatus.lookaheadPosOfLayers||a._detachShape(e,t,n)
            }

            )),un.collectCardsAfterPos(o.bottomCards,n,(function(n) {

              a._detachShape(e,t,n)
            }

            )),un.collectCardsAfterPos(o.textframes,n,(function(n) {

              n.isWrap&&n.pos<t.hostStatus.lookaheadPosOfLayers||a._detachShape(e,t,n)
            }

            ))
          }

        }

      }

      , {

        key:"restorePendingCards",value:function(e,t,n) {

          var a=this._getShapeCache(t);

          for(var o in a) {

            var i=a[o];

            i.pos>=n&&this._attachShape(e,t,i)
          }

        }

      }

      , {

        key:"dropPendingCardsInHost",value:function(e,t,n) {

          var a=this._getShapeCache(t);

          for(var o in a) {

            var i=a[o];

            i.pos>=n&&(delete a[o],i.updater&&i.updater.killScene(i))
          }

        }

      }

      , {

        key:"makeRelativeInfo",value:function(e,t,n) {

          return {

          }

        }

      }

      , {

        key:"createAndAdd",value:function(e,t,n) {

          var a=this,o=n.range,i=t.dataStatus.document,r=this.makeRelativeInfo(e,t,n);

          i.anchors.rangeClass.forEachHintInRange(o.pos,o.pos+o.len,(function(e) {

            var n=e._node;

            if(n.wrapMode!==at.a&&(window.APP.typoMode!==pn.a.MODE_MOBILE&&window.APP.typoMode!==pn.a.MODE_WEB||!n.shapeData.isInk)) {

              var o=t.dataStatus.makeGlyphAt(n.pos),s=o.glyphGroup.isHidden()||o.glyphGroup.isRevisionHidden();

              if(o.free(),n.shapeData&&!n.shapeData.hide&&!s) {

                var l=a.create(t,r,n,i);

                l&&a.add(l,r)
              }

            }

          }

          ),d.b.strictIntersectTest)
        }

      }

      , {

        key:"create",value:function(e,t,n,a) {

          return null
        }

      }

      , {

        key:"add",value:function(e,t) {

          e.relativeInfo=t,this.shapeInfos.push(e)
        }

      }

      , {

        key:"needCommit",value:function(e,t) {

          return this.shapeInfos.length>0
        }

      }

      , {

        key:"commit",value:function(e,t) {

        }

      }

      , {

        key:"revert",value:function(e,t,n) {

        }

      }

      , {

        key:"_setHostConflicting",value:function(e) {

          if(e.isWrap) {

            var t=e.outer?e.outer.host:null;

            t&&(t.conflicting=!0)
          }

        }

      }

      , {

        key:"_detachShape",value:function(e,t,n) {

          k("[typo]    Detach shape("+n.pos+") at page("+n.viewPage.layout_index+")");

          var a=this._getShapeCache(t);

          this.layers.removeCard(n),a[n.pos]&&console.warn("[typo] Detach shape error!"),a[n.pos]=n
        }

      }

      , {

        key:"_attachShape",value:function(e,t,n) {

          k("[typo]    Atach shape("+n.pos+") at page("+n.viewPage.layout_index+")");

          var a=this._getShapeCache(t);

          this.layers.commitCard(n),delete a[n.pos]
        }

      }

      , {

        key:"_getShapeCache",value:function(e) {

          return e.hostStatus.shapeCache
        }

      }

      , {

        key:"_getLayers",value:function(e,t) {

          return t.hostStatus.host.selectLayersByPack(e)
        }

      }

      , {

        key:"_createLayers",value:function(e,t) {

        }

      }

      ]),e
    }

    (),hn=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,[ {

        key:"init",value:function(e) {

          this.hostAgent=e,this.hostUpdater=e.hostUpdater
        }

      }

      , {

        key:"dropPacksInHost",value:function(e) {

        }

      }

      , {

        key:"markPendingPacksInHost",value:function(e,t) {

        }

      }

      , {

        key:"dropPendingPacksInHost",value:function(e,t) {

        }

      }

      , {

        key:"acceptUpdatingLine",value:function(e,t) {

          var n=t.lastLine,a=t.updatingLine,o=t.updatingLineTop,i=a.rect.height,r=a.before_space||0,s=a.after_space||0,l=a.border&&a.border.before_width||0,p=a.border&&a.border.after_width||0,u=t.hostStatus.host,c=o+i+r+l+p+(u.maxBottomBorder||0)+(u.maxBottomMargin||0);

          if(a.layoutType!==S.c.TableLine||a.isTableLast||(c+=a.maxBottomBorder),a.isControlLine)return n&&n.parent===a.parent&&(o-=n.after_space||0,o-=n.border.after_width||0),this.hostAgent.getUsableHeightOfPack(e)-o>=0;

          if(a.hasFootnotes&&(c+=s),Object(N.f)(this.hostAgent.getUsableHeightOfPack(e),c))return!0;

          if(!this.canCompressLine(e,t))return!1;

          var g=this.hostAgent.getUsableHeightOfPack(e)-o-r-l,h=Math.max(a.adjHeight||i,g);

          return c=o+h+r+l+p+(a.hasFootnotes?s:0),!!Object(N.f)(this.hostAgent.getUsableHeightOfPack(e),c)&&(t.updatingLine.rect.bottom=t.updatingLine.rect.top+h,t.hasReachBottom=!0,!0)
        }

      }

      , {

        key:"forcedToAcceptUpdatingLine",value:function(e,t) {

          return e.lines.length<=1||!e.lines.some((function(e) {

            return e.layoutType!==S.c.TextLine||0!==e.rect.height
          }

          ))
        }

      }

      , {

        key:"dockNextPackInHost",value:function(e,t) {

        }

      }

      , {

        key:"pushNextPack",value:function(e,t) {

        }

      }

      , {

        key:"isFirstPackInHost",value:function(e) {

          return!0
        }

      }

      , {

        key:"isFinalPackInHost",value:function(e) {

          return!0
        }

      }

      , {

        key:"getPrevPack",value:function(e) {

          return e.prevPack
        }

      }

      , {

        key:"getNextPack",value:function(e) {

          return e?e.nextPack:null
        }

      }

      , {

        key:"canCompressLine",value:function(e,t) {

          return t.updatingLine.layoutType===S.c.TextLine
        }

      }

      ]),e
    }

    (),dn=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCLanePolicy",base:hn,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCLanePolicy_init(e)
        }

      }

      , {

        key:"acceptUpdatingLine",value:function(e,t) {

          return!0
        }

      }

      , {

        key:"dropPacksInHost",value:function(e) {

          var t=this.hostAgent.packToolkit.packUpdater,n=e.page;

          t.killPack(n)
        }

      }

      ]),e
    }

    ();

    p.a.mix(dn,hn);

    var yn=n("02a0"),fn=function(e) {

      function t(e) {

        var n=e.parent,a=e.viewPage,o=e.coorSystem;

        r()(this,t);

        var i=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this, {

          parent:n,viewPage:a,coorSystem:o
        }

        ));

        return i.eqFieldResult=void 0,i.exraWidth=0,i.isEqZone=!0,i
      }

      return re()(t,e),l()(t,[ {

        key:"getGlyphGroupsForCompose",value:function() {

          var e=this.typoRange.pos+this.parent.range.pos,t=e+this.typoRange.len,n=this.getGlyphPool().getGlyphGroups(e,t).find((function(e) {

            return!(e.isField()||e.isSpecHidden()||e.isSpace())
          }

          ));

          return n?[n]:[]
        }

      }

      , {

        key:"isVisible",value:function(e) {

          return 0==(e&yn.o)&&0==(e&yn.M)
        }

      }

      , {

        key:"composeProcess",value:function(e,t) {

          var n=this;

          if(!this.error) {

            var a=this.parent.glyphGroupInfos.find((function(e) {

              return e.zone===n&&e.zone.typoRange.pos==n.typoRange.pos
            }

            ));

            if(a) {

              var o=this.label==z.q?this.parent.baseline-this.line.baseline:0,i= {

                x:a.x,y:t.y+o
              }

;

              this.label&&this.label==z.q?(this.line.isUpdateRequired=!0,this.line.composeProcess(e,i)):this.label&&this.switch.calcOrigin(this,e,i)
            }

          }

        }

      }

      , {

        key:"getHeightInfo",value:function() {

          var e,t=0,n=0;

          if(this.error)t=this.errorInfo.heightInfo.height,n=this.errorInfo.heightInfo.ascent;

          else if(this.label&&this.label==z.q)t=this.line?this.line.baseHeight:t,n=this.line?this.line.strongAscent:n;

          else if(this.label) {

            var a=this.switch.calcHeight(this);

            if(t=a.height,n=a.ascent,0===this.lines.length) {

              var o=this.switchProp.metrics;

              t=o.height,n=o.ascent
            }

          }

          return e=t-n,this.heightInfo= {

            allWeakChar:0==t,baseHeight:t,maxCharHeight:t,maxAscent:n,maxDescent:e,maxStrongAscent:n,maxStrongDescent:e
          }

          ,this.heightInfo
        }

      }

      , {

        key:"getWidth",value:function() {

          return this.error?this.errorInfo.width:this.line?this.line.rect.width:this.lineWidth?this.lineWidth:0
        }

      }

      , {

        key:"type",get:function() {

          return It.b.EQField
        }

      }

      ]),t
    }

    (Mt.a),vn=n("a9f9"),kn=function(e) {

      function t() {

        r()(this,t);

        var e=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this));

        return e.eqHandler=vn.a.getInstance(),e
      }

      return re()(t,e),l()(t,[ {

        key:"mateOf",value:function(e,t) {

          var n=t.eqFieldResults;

          if(n) {

            var a=t.eqIndex;

            if(t.hasNextZone=a<n.length-1," "==n[a].charSwitch) {

              var o=t.eqPos+n[a].paramRanges[0].cp;

              return t.dataStatus.locate(o),t.limitEnd=o+n[a].paramRanges[0].ccp,++t.eqIndex,!1
            }

            return!0
          }

          var i=t.dataStatus.document.fields,r=t.dataStatus.pos,s=i.getField(r);

          if(!s||"EQ"!==s.type)return!1;

          var l=t.dataStatus.data.doc.getText(r,1);

          return!(s.begin<=r&&r<=s.end&&l.charCodeAt()!=z.q)
        }

      }

      , {

        key:"makeZone",value:function(e,t) {

          var n=t.dataStatus,a=new fn( {

            parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem
          }

          ),o=n.data.doc.stylesheet.getNormalStyle(),i=n.data.doc.stylesheet.getStyle(o),r=n.data.doc.fonttable.getName(i.chpx.font_name_asia_east);

          return a.errorInfo= {

            code:_i18n("", "Mistake!", "evxe0o"),font: {

              fontFamily:r,fontSize:"14",fontStyle:"normal",fontWeight:"bold"
            }

            ,width:34,heightInfo: {

              height:18.9,ascent:13.45
            }

          }

          ,a
        }

      }

      , {

        key:"initZone",value:function(e,t,n) {

          var a=t.dataStatus,o=t.eqFieldResults;

          n.typoRange= {

            pos:a.pos-e.range.pos,len:0
          }

;

          var i=0,r="",s=[];

          if(o) {

            var l=t.eqIndex;

            if(o[l].charSwitch==z.q) {

              var p=o[l].paramRanges[0].ccp-2;

              i=t.eqPos+o[l].paramRanges[0].cp+1,r=a.data.doc.getText(i,p),a.locate(i)
            }

            else r="",i=t.eqPos,s=o[l].params
          }

          else {

            var u=a.document.fields.getEqField(a.pos);

            u&&(t.eqPos=u.codeBegin,i=u.codeBegin,r=a.data.doc.textStream.getText(u.codeBegin,u.codeEnd-u.codeBegin))
          }

          this.eqHandler.init(a,i,r,s)
        }

      }

      , {

        key:"updateZone",value:function(e,t) {

          var n=t.updatingZone,a=this.eqHandler.getCode(),o=e.range.pos+n.typoRange.pos,i=this.eqHandler.end+1,r=t.eqFieldResults,s=t.dataStatus.pos;

          if(a&&a.length>0) {

            if(this.eqHandler.parse()) {

              if(this.eqHandler.isParseResultsNotEmpty()) {

                var l=this.eqHandler.getLineRange();

                n.line=this.processInnerLine(e,t,l),n.label=z.q
              }

            }

            else n.error=!0;

            var p=n.error?n.errorInfo.width:n.line?n.line.rect.width:0;

            if(t.eqZoneWidth||(t.eqZoneWidth=0),t.charPos+p>t.textEnd&&(t.dataStatus.locate(i-1),this.setEndPlaceHolderMi(t.thisGlyphIterator.glyphBuff,i-1,p),!t.bForceRenderChar&&!Ye.processNormalChar(e,t,t.dataStatus,p)))return n.typoRange.len=0,t.dataStatus.locate(o),U.a.LineEnd;

            if(t.bForceRenderChar&&(t.bForceRenderChar=!1),t.eqZoneWidth+=p,t.charPos+=p,t.dataStatus.locate(i),n.typoRange.len=t.dataStatus.pos-o,r&&++t.eqIndex,t.limitEnd&&i===t.limitEnd)return t.lineCompress.lastNotSpaceGlyph.seek(s),U.a.DataEnd
          }

          else if(r) {

            var u=t.eqIndex;

            if(n.label=r[u].charSwitch,n.switch=this.eqHandler.getSwitch(n.label),n.switchProp=r[u].switchProp,n.subSwitchs=r[u].subSwitchs,r[u].phoneticArg&&(n.phoneticArg=r[u].phoneticArg),n.lines=this.eqHandler.processSwitch(this,e,t),n.typoRange.len=r[u].paramRanges[0].ccp,n.error) {

              var c=r.length-1,g=t.eqPos+r[c].paramRanges[0].cp+r[c].paramRanges[0].ccp;

              return n.typoRange.len=g-o,t.dataStatus.locate(g),U.a.LineEnd
            }

            if(++t.eqIndex,t.eqIndex>=r.length)return t.dataStatus.locate(t.limitEnd+1),t.lineCompress.lastNotSpaceGlyph.seek(s),U.a.DataEnd
          }

          return t.lineCompress.lastNotSpaceGlyph.seek(s),U.a.Pass
        }

      }

      , {

        key:"processPhonetic",value:function(e,t,n) {

          var a=this,o=e.dataStatus.glyphpool.glyphBuff.getBuffs(),i=n.pos,r=n.pos+n.len,s= {

          }

          ,l=parseInt(t.jc);

          if(Number.isInteger(l)?s.algin=l:s.algin=0,t.hps) {

            var p=parseInt(t.hps);

            if(Number.isInteger(p)) {

              var u=p/2*4/3;

              s.fontSize=u.toString()
            }

            else s.fontSize="1"
          }

          else {

            var c=e.dataStatus.glyphIterator.glyphGroup;

            s.fontSize=c.font.fontSize
          }

          return s.fontFamily=t.font,o.size<r&&(e.dataStatus.locate(r),e.dataStatus.locate(i)),o.forEach(i,r,(function(e,t,n) {

            if(t[n]) {

              var o=t[n].mi,i=a.charMeasure.getCharManorWithMeasure(t[n].char,s).width;

              o&&o.setFixedWidth(i)
            }

          }

          )),s
        }

      }

      , {

        key:"processInnerLine",value:function(e,t,n) {

          var a=this.getInnerLineUpdater(t),o=this.createInnerLineStatus(t,n,a),i=this.createInnerLine(e,o),r=t.updatingZone.phoneticArg;

          return r&&(i.phoneticFont=this.processPhonetic(o,r,n),delete t.updatingZone.phoneticArg),this.eqHandler.initLineStatus(o),Ye.processLine(i,o),this.eqHandler.resetInitPos(t),o.updatingZone&&o.updatingZone.error||o.charPos+o.curCharRealWidth>o.textEnd?(t.updatingZone.error=!0,null):(Ye.endLine(i,o,o.dataStatus),this.eqHandler.updateRect(i),i.rect.width>o.textEnd?(t.updatingZone.error=!0,null):(e.view.attachTextLine(i),i))
        }

      }

      , {

        key:"getInnerLineUpdater",value:function(e) {

          return this.innerLineUpdater||(this.fakePackUpdater= {

          }

          ,this.fakePackUpdater.getTextZonePolicies=function() {

            return e.lineUpdater.getTextZonePolicies()
          }

          ,this.fakePackUpdater.getFieldZonePolicies=function() {

            return e.lineUpdater.getFieldZonePolicies()
          }

          ,this.fakePackUpdater.getChpxZonePolicies=function() {

            return[]
          }

          ,this.fakePackUpdater.getFootnoteEndnotePolicies=function() {

            return[]
          }

          ,this.innerLineUpdater=new Ot(this.fakePackUpdater)),this.innerLineUpdater
        }

      }

      , {

        key:"createInnerLine",value:function(e,t) {

          var n=new j.d( {

            parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem
          }

          , {

            compose:e.compose
          }

          ),a=t.dataStatus.pos;

          return this.eqHandler.isIgnoreEqPart()&&(n.isIgnore=!0),n.inEqZone=!0,n.range=new M.a(a,0,n),n.rect=O.a.initByRawRect( {

            top:0,left:0,right:t.usableWidth,bottom:0
          }

          ),n
        }

      }

      , {

        key:"createInnerLineStatus",value:function(e,t,n) {

          var a=Object.assign( {

          }

          ,e);

          return a.lineUpdater=n,a.lineCompress.bForbidCompress=!1,a.forbidSpaceExceed=!0,a.bLineCompressed=!1,a.lineSpacing= {

            isHeightOrMargin:!0,rule:0,val:240
          }

          ,a.gridMode=0,this.removeFieldPorp(a),this.resetLineStatus(a,e,t),a
        }

      }

      , {

        key:"removeFieldPorp",value:function(e) {

          e&&(delete e.hasNextZone,delete e.eqSwitch,delete e.eqFieldResults)
        }

      }

      , {

        key:"resetLineStatus",value:function(e,t,n) {

          var a=t.dataStatus;

          a.locate(n.pos),Object.assign(e, {

            bForceRenderChar:t.bForceRenderChar,ccp:0,charPos:0,curPolicy:null,hiddenLen:0,lastGlyphIter:a.glyphIterator.clone(),lastTabGlyph:null,lastTabPos:0,limitEnd:n.pos+n.len,limitRange:n,maxScanPos:n.pos,minCharPos:0,textStart:0,textEnd:1.14*t.textEnd,thisGlyphIterator:a.glyphIterator,update_begin:a.pos,updatingZone:null,usableWidth:t.usableWidth
          }

          )
        }

      }

      , {

        key:"setEndPlaceHolderMi",value:function(e,t,n) {

          var a=e.getMi(t);

          a||(a=new ne.a),a.setFixedWidth(n),e.setMi(t,a)
        }

      }

      , {

        key:"charMeasure",get:function() {

          return this._charMeasure||(this._charMeasure=new V.a),this._charMeasure
        }

      }

      ],[ {

        key:"mateByField",value:function(e) {

          return e&&"EQ"==e.type
        }

      }

      ]),t
    }

    (Ct.a),mn=kn;

    window.APP.makeZoneByField=function(e,t,n,a) {

      if(!kn.mateByField(n))return null;

      var o=new fn( {

        parent:t,viewPage:t.viewPage,coorSystem:t.coorSystem
      }

      );

      return o.typoRange= {

        pos:a-t.range.pos,len:n.len
      }

      ,o
    }

;

    var Pn=function() {

      function e(t,n) {

        r()(this,e),this.init(t,n)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCHostAgent",base:Pt,methodName:"init"
          }

          , {

            baseName:"DOCHostAgent",base:Pt,methodName:"onEnterPack"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t) {

          this.mixin_DOCHostAgent_init(e,t)
        }

      }

      , {

        key:"acceptUpdatingLine",value:function(e,t) {

          return!0
        }

      }

      , {

        key:"onPackBroken",value:function(e,t) {

          return U.c.Pass
        }

      }

      , {

        key:"onEnterPack",value:function(e,t) {

          this.mixin_DOCHostAgent_onEnterPack(e,t)
        }

      }

      , {

        key:"onLeavePack",value:function(e,t) {

          var n=this.calcPackSize(e);

          e.rect.bottom=e.rect.top+n.height
        }

      }

      , {

        key:"makePackToolkit",value:function() {

          var e=new un(this),t=new un(this);

          return {

            packUpdater:this.makePackUpdater(),lanePolicy:new dn(this),layersPolicy:e,embedPolicy:t
          }

        }

      }

      , {

        key:"makePackUpdater",value:function() {

          return new ln(this,this.hostUpdater.makeLinePolicies(this),[])
        }

      }

      , {

        key:"calcBodyRange",value:function(e,t) {

          var n=this.document.comments.getCommentByRcId(t.hostStatus.commentId);

          return {

            pos:n.body.pos,len:n.body.len
          }

        }

      }

      , {

        key:"getUsableHeightOfPack",value:function(e) {

          return Number.MAX_SAFE_INTEGER
        }

      }

      , {

        key:"getFieldZonePolicies",value:function() {

          return[new mn]
        }

      }

      , {

        key:"getFootnoteEndnotePolicies",value:function() {

          return[]
        }

      }

      , {

        key:"isPageBroken",value:function(e,t) {

          return!1
        }

      }

      , {

        key:"isDataDone",value:function(e,t) {

          return t.dataStatus.pos===t.bodyRange.pos+t.bodyRange.len
        }

      }

      , {

        key:"calcPackSize",value:function(e) {

          var t=0,n=0,a=e.lines;

          if(!a.length)return {

            height:t,width:n
          }

;

          var o=a[a.length-1];

          t=o.rect.bottom,t+=o.border.after_width||0,t+=o.after_space||0;

          var i=0,r=Number.MIN_SAFE_INTEGER;

          return a.forEach((function(e) {

            i=Math.min(i,e.rect.left),r=Math.max(r,e.rect.right)
          }

          )), {

            height:t,width:n=Math.max(0,r-i)
          }

        }

      }

      ]),e
    }

    ();

    p.a.mix(Pn,Pt);

    var bn=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,[ {

        key:"makeTextLinePolicy",value:function(e,t) {

          return new mt(e,t)
        }

      }

      , {

        key:"makePageAgent",value:function(e,t) {

          return new Pn(e,t)
        }

      }

      ]),e
    }

    (),Tn=function e(t) {

      r()(this,e),this.dataStatus=t.dataStatus,this.embedCache= {

      }

      ,this.shapeCache= {

      }

      ,this.lookaheadPosOfLayers=0,this.enterHostStatus=t.enterHostStatus
    }

    ,xn=function(e) {

      function t(e) {

        r()(this,t);

        var n=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this,e));

        return n.outerRowData=e.rowData,n.outerStartFromScratch=e.startFromScratch,n.outerLastLineIsBrokenAfter=e.lastLineIsBrokenAfter,n.outerReUpdate=e.reUpdate,n.outerMaxUseableHeight=e.maxUseableHeight,n.outerEnterFromTable=e.enterFromTable,n
      }

      return re()(t,e),t
    }

    (Tn),Sn=function(e) {

      function t(e) {

        r()(this,t);

        var n=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this,e));

        return n.outerStartFromScratch=e.startFromScratch,n.hostSubdocType=c.Textbox,n.tableLevel=0,n.isInTextbox=!0,n
      }

      return re()(t,e),t
    }

    (Tn),_n=function(e) {

      function t(e) {

        r()(this,t);

        var n=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this,e));

        return n.outerStartFromScratch=e.startFromScratch,n.outerFrameData=e.outerFrameData,n.outerReUpdateSingleLine=e.reUpdateSingleLine,n
      }

      return re()(t,e),t
    }

    (Tn),wn=function(e) {

      function t(e) {

        r()(this,t);

        var n=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this,e));

        return n.outerStartFromScratch=e.startFromScratch,n.maxNodeHeight=e.maxNodeHeight,n
      }

      return re()(t,e),t
    }

    (Tn),Cn=function(e) {

      function t(e) {

        r()(this,t);

        var n=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this,e));

        return n.viewStatus=e,n.commentId=n.viewStatus.commentId,n
      }

      return re()(t,e),t
    }

    (Tn),Ln=n("7a32"),In=n("96a5"),Bn=function(e) {

      function t(e,n) {

        r()(this,t);

        var a=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this, {

          parent:e,coorSystem:null
        }

        ));

        return a.hostPendings=[],a.layers=null,a.rect=O.a.initByRawRect( {

          top:n+e.verticalPadding,left:e.horizontalPadding,right:e.width-e.horizontalPadding,bottom:n+e.verticalPadding
        }

        ),a.page=In.e.initByParams( {

          context: {

            parent:a,viewPage:a,coorSystem:S.a.MobilePage
          }

          ,params: {

            rect:O.a.initByRawRect( {

              top:0,left:0,right:e.width-2*e.horizontalPadding,bottom:0
            }

            ),textflow:Ln.a.default(),compose:e.compose
          }

        }

        ),a._drawingOffset= {

          x:0,y:0
        }

        ,a
      }

      return re()(t,e),l()(t,[ {

        key:"reset",value:function() {

          this._drawingOffset= {

            x:0,y:0
          }

        }

      }

      , {

        key:"isHost",value:function() {

          return!0
        }

      }

      , {

        key:"isScene",value:function() {

          return!0
        }

      }

      , {

        key:"isCoorSystem",value:function() {

          return!0
        }

      }

      , {

        key:"expired",value:function() {

          return this.hostPendings.length>0
        }

      }

      , {

        key:"layoutType",get:function() {

          return S.c.CommentPage
        }

      }

      , {

        key:"position2parent",get:function() {

          return this.rect.origin
        }

      }

      , {

        key:"view",get:function() {

          return this.parent
        }

      }

      , {

        key:"isTable",get:function() {

          return!1
        }

      }

      , {

        key:"viewOffset",get:function() {

          return {

            x:this.rect.left,y:this.rect.top
          }

        }

      }

      , {

        key:"width",get:function() {

          return this.rect.size.width
        }

        ,set:function(e) {

          this.rect.right=e
        }

      }

      , {

        key:"height",get:function() {

          return this.rect.size.height
        }

        ,set:function(e) {

          this.rect.bottom=e
        }

      }

      , {

        key:"begin",get:function() {

          return this.page.lines[0].range.begin
        }

      }

      , {

        key:"end",get:function() {

          var e=this.page.lastline;

          return e?e.range.end:0
        }

      }

      , {

        key:"minDrawingOffsetX",get:function() {

          return 0
        }

      }

      , {

        key:"maxDrawingOffsetX",get:function() {

          return Math.max(0,this.width-this.view.typoWidth)
        }

      }

      ]),t
    }

    (S.b),On=function() {

      function e(t,n,a) {

        r()(this,e),this.init(t,n,a)
      }

      return l()(e,[ {

        key:"init",value:function(e,t,n) {

          this.pack=e,this.host=t,this.hostUpdater=n,this.settled=!1
        }

      }

      , {

        key:"term",value:function() {

          this.pack=null,this.host=null,this.hostUpdater=null,this.settled=!1
        }

      }

      , {

        key:"toString",value:function() {

          return"pending in "+this.host.constructor.name+" of "+this.viewPage.layout_index
        }

      }

      , {

        key:"viewPage",get:function() {

          return this.pack?this.pack.viewPage:this.host.viewPage
        }

      }

      ]),e
    }

    ();

    u.a.buildType(On);

    var Rn=function() {

      function e(t,n,a) {

        r()(this,e),this.init(t,n),this.pack=a
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"ITRange",base:d.g,methodName:"init"
          }

          , {

            baseName:"ITRange",base:d.g,methodName:"onExpand"
          }

          , {

            baseName:"ITRange",base:d.g,methodName:"onRemove"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t) {

          this.mixin_ITRange_init(e,t)
        }

      }

      , {

        key:"toString",value:function() {

          return"["+this.begin+", "+this.end+")"
        }

      }

      ]),e
    }

    (),Mn=Rn;

    p.a.mix(Rn,d.g);

    var Un=function() {

      function e(t,n,a) {

        r()(this,e),this.init(t,n,a)
      }

      return l()(e,[ {

        key:"init",value:function(e,t,n) {

          this.pageUpdater=e,this.sceneUpdater=t,this.hostLevel=n,this.initHostPolicies()
        }

      }

      , {

        key:"save",value:function(e) {

        }

      }

      , {

        key:"load",value:function(e) {

        }

      }

      , {

        key:"primeHostAgent",value:function() {

          return this.hostAgents[0]
        }

      }

      , {

        key:"selectHostAgent",value:function(e) {

          return this.hostAgents.find((function(t) {

            return t.mateOf(e)
          }

          ))
        }

      }

      , {

        key:"selectPackToolkit",value:function(e) {

          var t=this.selectHostAgent(e);

          if(!t)return null;

          var n=t.packToolkit,a=n.layersPolicy,o=n.embedPolicy,i=n.notesPolicy;

          return a&&a.reset(e),o&&o.reset(e),i&&i.reset(e),t.packToolkit
        }

      }

      , {

        key:"bindPackToolkit",value:function(e,t) {

          var n=this.selectPackToolkit(e);

          n&&Object.assign(t,n)
        }

      }

      , {

        key:"updateHost",value:function(e,t) {

          var n=this.makeHostStatus(t),a=e.hostPendings;

          if(!this.checkHost||this.checkHost(e,n)) {

            for(k("[typo] Enter host("+e.layoutName+") conflicting("+e.conflicting+") at level "+(this.getTableLevel()||0)),this.enterHost(e,n);

            a.length>0;

            ) {

              var o=a.pop(),i=o.pack;

              this.bindPackToolkit(i,n),this.pullPrevPack(i,n),n.packUpdater.updatePack(i,n),this.cachePackInfo(i,n),this.pushNextPack(i,n),o.settled=!0
            }

            this.leaveHost(e,n),k("[typo] Leave host("+e.layoutName+") at level "+(this.getTableLevel()||0))
          }

        }

      }

      , {

        key:"pullPrevPack",value:function(e,t) {

        }

      }

      , {

        key:"pushNextPack",value:function(e,t) {

          t.lanePolicy.isFinalPackInHost(e)?this.primeHostAgent().pushNextHost(e):this.primeHostAgent().pushNextPack(e)
        }

      }

      , {

        key:"cachePackInfo",value:function(e,t) {

          var n=this.pageUpdater.viewUpdater.view;

          if(n.shouldCachePageInfo&&(e.layoutType===S.c.MainPage||e.layoutType===S.c.CellPage)) {

            var a=t.packUpdater,o=t.lanePolicy,i=e.lines[e.lines.length-1],r=e.calcBrokenInfo(),s=a.settledPos(e,e.bodyRange,r),l=o.getPrevPack(e),p=e.bodyRange.pos;

            l&&l.packRange&&(p=l.packRange.end),e.packRange&&n.detachPack(e),e.brokenInfo=e.calcBrokenInfo(),e.lastLine=i,e.packRange=new Mn(p,s,e),n.attachPack(e)
          }

        }

      }

      , {

        key:"enterHost",value:function(e,t) {

          t.host=e,t.enterHostStatus||(t.enterHostStatus=t)
        }

      }

      , {

        key:"leaveHost",value:function(e,t) {

          e.conflicting=!1
        }

      }

      , {

        key:"pendingByRange",value:function(e,t) {

          this.hostAgents.forEach((function(n) {

            n.pendingByIntersectInfo(n.intersectByRange(e,t))
          }

          ))
        }

      }

      , {

        key:"pendingToHost",value:function(e,t) {

          var n=this;

          k("[typo] Pending to host("+t.layoutName+") at page("+t.viewPage.layout_index+")");

          var a=this.pageUpdater,o=t.hostPendings,i=e.getWholePath(),r=this.getMentionedPosByScenePath(i[i.length-1]),s=!1,l=o.findIndex((function(t) {

            if(e===t.pack)return s=!0;

            if(!t.pack)return!1;

            if(!n.compareMentionedPos) {

              var a= {

                thisType:n.constructor?n.constructor.name:"",hostType:t.layoutName,packType:t.pack.layoutName
              }

;

              return t.pack.firstLine&&(a.lineType=t.pack.firstLine.layoutName),window.collectionKmon( {

                type:"pendingToHostError",value:a
              }

              ),console.error("[pendingToHost] process error",a),!1
            }

            return n.compareMentionedPos(n.getMentionedPosByScenePath(t.pack.getScenePath()),r)<=0
          }

          ));

          if(!s) {

            var p=On.make(e,t,this);

            -1===l&&(l=o.length),o.splice(l,0,p),a.pendingToPage(p,i)
          }

        }

      }

      , {

        key:"pendingAt",value:function(e,t) {

          console.assert(!!e);

          var n=this.selectPackToolkit(e).packUpdater,a=e.lines.length,o=t;

          "number"!=typeof o&&(o=a),(o<0||a<o)&&console.error("logic error!"),n.dropLines(e,null, {

            from:o,to:o
          }

          ),this.pendingToHost(e,e.host)
        }

      }

      , {

        key:"pendingForUnpack",value:function(e,t) {

          e.pendingLines?t.conflicting=!0:e.pendingLines=[],this.pendingToHost(e,t)
        }

      }

      , {

        key:"pendingByObsoletedPack",value:function(e,t) {

          var n=0,a=0,o=this.selectPackToolkit(e).packUpdater;

          if(e.pendingLines&&-1!=(n=e.pendingLines.findIndex((function(e) {

            return e.obsoleted
          }

          )))) {

            for(a=e.pendingLines.length-1;

            a>=0;

            --a)if(e.pendingLines[a].obsoleted) {

              ++a;

              break
            }

            o.dropPendingLines(e,null, {

              from:n,to:a
            }

            )
          }

          if(!e.lines) {

            var i= {

              thisType:this.constructor?this.constructor.name:"",hostType:t.layoutName,packType:e.layoutName
            }

;

            e.firstLine&&(i.lineType=e.firstLine.layoutName),window.collectionKmon( {

              type:"noPackLines",value:i
            }

            ),console.error("[pendingByObsoletedPack] process error",i)
          }

          if(-1!=(n=e.lines?e.lines.findIndex((function(e) {

            return e.obsoleted
          }

          )):-1)) {

            for(a=e.lines.length-1;

            a>=0;

            --a)if(e.lines[a].obsoleted) {

              ++a;

              break
            }

            o.dropLines(e,null, {

              from:n,to:a
            }

            )
          }

          this.pendingToHost(e,t)
        }

      }

      , {

        key:"upPackSize",value:function(e,t) {

          if(e&&e.lines.length) {

            var n=this.getFirstBrokenLineIndex(e,t),a=n>=0?n:e.lines.length;

            this.pendingAt(e,a)
          }

        }

      }

      , {

        key:"moveUpPack",value:function(e,t) {

          if(e&&e.lines.length) {

            var n=this.getFirstBrokenLineIndex(e,t),a=n>=0?n:e.lines.length,o=a>0?this.getLastCompatLineIndex(e,a):0,i=o>=0?o:n;

            i>=0&&this.pendingAt(e,i)
          }

        }

      }

      , {

        key:"moveDownPack",value:function(e,t,n) {

          if(e&&e.lines.length) {

            var a=this.getFirstBrokenLineIndex(e,n),o=this.getTruncatedLineIndex(e,t),i=a>=0?a:e.lines.length,r=(i=Math.min(i,o>=0?o:e.lines.length))>0?this.getLastCompatLineIndex(e,i):0,s=-1;

            (s=r>=0?r:a>=0&&o>=0?Math.min(a,o):Math.max(a,o))>=0&&this.pendingAt(e,s)
          }

        }

      }

      , {

        key:"getFirstBrokenLineIndex",value:function(e,t) {

          var n=-1,a=e.calcBrokenInfo(),o=e.lines[e.lines.length-1];

          return a.brokenLines?n=e.lines.length-a.brokenLines.length:o.range.end<t.end&&(n=e.lines.length),n
        }

      }

      , {

        key:"getTruncatedLineIndex",value:function(e,t) {

          if(!e||!e.lines.length)return-1;

          var n=e.lines.findIndex((function(e) {

            return e.rect.bottom>t||e.layoutType===S.c.TableLine&&e.tablecells.some((function(n) {

              var a=n.cell_page?n.cell_page:n.diagCell&&n.diagCell.pages[0];

              return e.rect.top+(a&&a.rect.bottom||0)>t
            }

            ))
          }

          )),a=e.host.selectLayersByPack(e);

          if(a) {

            var o= {

              left:0,right:Number.MAX_SAFE_INTEGER,top:t+1,bottom:e.rect.height
            }

            ,i=a.collectWrapCardsByRect(o);

            if(i.length) {

              i.sort((function(e,t) {

                return e.pos-t.pos
              }

              ));

              var r=i[0].outer,s=e.lines.findIndex((function(e) {

                return e===r
              }

              ));

              (-1===n||n>s)&&(n=s)
            }

          }

          return n
        }

      }

      , {

        key:"getLastCompatLineIndex",value:function(e,t) {

          var n=this,a=e.lines.slice(0,t).findIndex((function(e) {

            return!!(e.layoutType===S.c.SnippetLine||e.layoutType===S.c.TableLine&&n._checkHasCards(e)||e.layoutType===S.c.TextLine&&e.sublines&&e.sublines.length)
          }

          ));

          if(0===a)return 0;

          var o=e.host.selectLayersByPack(e);

          if(o) {

            var i=a<0?t:a,r=e.lines[0].range.begin,s=e.lines[i-1].range.end,l=o.collectCardsByRange(r,s);

            if((l=l.concat(o.collectEmbedsByRange(r,s))).length) {

              l.sort((function(e,t) {

                return e.pos-t.pos
              }

              ));

              var p=l[0].outer;

              return e.lines.findIndex((function(e) {

                return e===p
              }

              ))
            }

          }

          return a
        }

      }

      , {

        key:"_checkHasCards",value:function(e) {

          var t=e.viewPage.layers;

          if(!t)return!1;

          var n=e.range.begin,a=e.range.end,o=t.collectCardsByRange(n,a);

          return(o=o.concat(t.collectEmbedsByRange(n,a)))&&o.length
        }

      }

      , {

        key:"updaterFactory",get:function() {

          return this.pageUpdater.viewUpdater.updaterFactory
        }

      }

      ]),e
    }

    (),An=n("ebcf"),En=n("2937"),Nn=n("d11c"),Fn=n("313e");

    function Hn(e,t,n) {

      for(var a=n.textStream,o=e.pos+e.len,i=e.pos,r=i,s=0;

      r<o;

      ) {

        var l=a.getPapx(r);

        if(r=l.pos+l.len,4===l.prop.para_type) {

          if(!(s<t))break;

          i=r,++s
        }

      }

      return {

        pos:i,len:r-i
      }

    }

    function Dn(e,t,n) {

      var a=void 0;

      switch(e.cellBorder) {

        case 1:a= {

          x:0,y:Object(B.f)(n*(100-e.pos)/100)
        }

;

        break;

        case 2:a= {

          x:Object(B.f)(t*e.pos/100),y:0
        }

;

        break;

        case 4:a= {

          x:Object(B.f)(t),y:Object(B.f)(n*e.pos/100)
        }

;

        break;

        case 8:a= {

          x:Object(B.f)(t*(100-e.pos)/100),y:Object(B.f)(n)
        }

      }

      return a
    }

    function Wn(e,t,n) {

      var a=void 0;

      switch(e.cellBorder) {

        case 1:a= {

          x:0,y:n*(100-e.pos)/100
        }

;

        break;

        case 2:a= {

          x:t*e.pos/100,y:0
        }

;

        break;

        case 4:a= {

          x:t,y:n*e.pos/100
        }

;

        break;

        case 8:a= {

          x:t*(100-e.pos)/100,y:n
        }

      }

      return a
    }

    var jn=function() {

      function e(t) {

        r()(this,e);

        var n=t[0].x,a=t[0].x,o=t[0].y,i=t[0].y;

        t.forEach((function(e) {

          n=Math.min(n,e.x),a=Math.max(a,e.x),o=Math.min(o,e.y),i=Math.max(i,e.y)
        }

        )),this.wrapPoints=t,this.rect=new Fn.a( {

          left:n,top:o,right:a,bottom:i
        }

        ),this.anchor= {

          data: {

            private: {

              distanceLeft:0,distanceRight:0,distanceTop:0,distanceBottom:0
            }

          }

        }

      }

      return l()(e,[ {

        key:"getWrapPoints",value:function() {

          return this.wrapPoints
        }

      }

      , {

        key:"isOrphan",value:function() {

          return!1
        }

      }

      , {

        key:"startFetchingImg",value:function() {

        }

      }

      , {

        key:"intersect",value:function(e,t) {

          var n=e.left,a=e.top,o=e.right,i=e.bottom,r=new Fn.a(this.rect);

          return t&&(r.left-=t.x,r.right-=t.x,r.top-=t.y,r.bottom-=t.y),!(r.right<=n||r.bottom<=a||o<=r.left||i<=r.top)
        }

      }

      , {

        key:"getWrapBoundary",value:function() {

          if(this._wrapBoundary)return this._wrapBoundary;

          var e=this.rect,t=this.getWrapPoints();

          if(t.length) {

            for(var n=t[0].x,a=t[0].x,o=t[0].y,i=t[0].y,r=1;

            r<t.length;

            r++)n=Math.min(n,t[r].x),a=Math.max(a,t[r].x),o=Math.min(o,t[r].y),i=Math.max(i,t[r].y);

            e=O.a.initByRawRect( {

              left:n,top:o,right:a,bottom:i
            }

            )
          }

          return this._wrapBoundary=e,e
        }

      }

      , {

        key:"isWrap",get:function() {

          return!0
        }

      }

      , {

        key:"wrap_mode",get:function() {

          return at.e
        }

      }

      , {

        key:"pos",get:function() {

          return-1
        }

      }

      , {

        key:"len",get:function() {

          return 0
        }

      }

      , {

        key:"boundaryRect",get:function() {

          return this.rect
        }

      }

      , {

        key:"boundary",get:function() {

          return this.rect
        }

      }

      , {

        key:"allowover",get:function() {

          return!0
        }

      }

      , {

        key:"isDiagonalShape",get:function() {

          return!0
        }

      }

      ]),e
    }

    ();

    function Gn(e,t) {

      var n=e.FirstPoint,a=e.SecondPoint;

      if(n.cellBorder>a.cellBorder) {

        var i=n;

        n=a,a=i
      }

      if(1===n.cellBorder)if(0===n.pos)n=a,a= {

        cellBorder:8,pos:100
      }

;

      else if(2===a.cellBorder) {

        var r=n;

        n=a,a=r
      }

      var s=t.width,l=t.height,p=[];

      p.push(Wn(n,s,l)),p.push(Wn(a,s,l));

      var u=o()( {

      }

      ,a);

      for(8===u.cellBorder&&100===u.pos&&(u= {

        cellBorder:1,pos:0
      }

      );

      u.cellBorder!==n.cellBorder||u.pos!==n.pos;

      )u.cellBorder===n.cellBorder?u.pos=n.pos:0!==u.pos?(u.cellBorder*=2,u.pos=0):u.cellBorder*=2,u.cellBorder>8&&(u.cellBorder=1),p.push(Wn(u,s,l));

      return new jn(p)
    }

    function Vn(e,t) {

      var n=e.FirstPoint,a=e.SecondPoint;

      if(n.cellBorder>a.cellBorder) {

        var i=n;

        n=a,a=i
      }

      if(1===n.cellBorder)if(0==n.pos)n=a,a= {

        cellBorder:8,pos:100
      }

;

      else if(2===a.cellBorder) {

        var r=n;

        n=a,a=r
      }

      var s=t.width,l=t.height,p=[];

      p.push(Wn(n,s,l)),p.push(Wn(a,s,l));

      var u=o()( {

      }

      ,a);

      for(1===u.cellBorder&&(u.cellBorder=8,u.pos=100,p.push(Wn(u,s,l)));

      u.cellBorder!==n.cellBorder||u.pos!==n.pos;

      )u.cellBorder===n.cellBorder?u.pos=n.pos:0!==u.pos?u.pos=0:(u.cellBorder/=2,u.cellBorder===n.cellBorder&&(u.pos=n.pos)),p.push(Wn(u,s,l));

      return new jn(p)
    }

    function zn(e,t,n) {

      var a=[];

      return 0===e?a.push(Vn(t[e],n)):e>=t.length?a.push(Gn(t[e-1],n)):(a.push(Gn(t[e-1],n)),a.push(Vn(t[e],n))),a
    }

    function Zn(e,t) {

      return e.cellBorder<t.cellBorder?-1:e.cellBorder>t.cellBorder?1:e.pos-t.pos
    }

    function Xn(e) {

      return 1===e.cellBorder&&0===e.pos? {

        cellBorder:8,pos:100
      }

      :e
    }

    function qn(e,t) {

      var n=Xn(e.FirstPoint),a=Xn(e.SecondPoint),o=Xn(t.FirstPoint),i=Xn(t.SecondPoint);

      if(Zn(n,a)>0) {

        var r=a;

        a=n,n=r
      }

      if(Zn(o,i)>0) {

        var s=i;

        i=o,o=s
      }

      if(n.cellBorder<o.cellBorder)return-1;

      if(n.cellBorder>o.cellBorder)return 1;

      var l=void 0;

      switch(n.cellBorder) {

        case 1:2===Math.min(a.cellBorder,i.cellBorder)?0===(l=Zn(o,n))&&(l=Zn(a,i)):0===(l=Zn(n,o))&&(l=Zn(i,a));

        break;

        case 2:case 4:0===(l=Zn(n,o))&&(l=Zn(i,a));

        break;

        default:console.error("Diag cell error start")
      }

      return l
    }

    var Jn=function() {

      function e(t,n,a) {

        r()(this,e),this.init(t,n,a)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCHostUpdater",base:Un,methodName:"init"
          }

          , {

            baseName:"DOCHostUpdater",base:Un,methodName:"enterHost"
          }

          , {

            baseName:"DOCHostUpdater",base:Un,methodName:"leaveHost"
          }

          , {

            baseName:"DOCHostUpdater",base:Un,methodName:"pendingByObsoletedPack"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t,n) {

          this.mixin_DOCHostUpdater_init(e,t,n)
        }

      }

      , {

        key:"killTableLine",value:function(e) {

          var t=e.viewPage.layers,n=null,a=this.primeHostAgent().packToolkit.lanePolicy;

          e.tablecells.forEach((function(e) {

            if(e.cell_page) {

              var t=e.cell_page.nextPack;

              t&&(e.cell_page.nextPack=t.prevPack=null);

              var n=e.cell_page.prevPack;

              n&&(e.cell_page.prevPack=n.nextPack=null)
            }

          }

          )),e.tablecells.forEach((function(e) {

            a.dropPackOfCell(e),(n=e.layers)&&t.removeChild(n)
          }

          )),e.hostPendings.forEach((function(e) {

            e.settled=!0
          }

          )),e.view.detachTableLine(e)
        }

      }

      , {

        key:"selectScopeInfo",value:function(e) {

          var t=this.sceneUpdater.rootScope(e).to+3*(this.hostLevel-1);

          return {

            line:e[t+3],pack:e[t+2],host:e[t]
          }

        }

      }

      , {

        key:"makeHostStatus",value:function(e) {

          return new xn(e)
        }

      }

      , {

        key:"compatWithMemento",value:function(e,t) {

          var n=t.memento;

          return!e.anchorOfFootnotes&&!n.anchorOfFootnotes&&(n.cells.length===e.tablecells.length&&(!n.cells.some((function(t,n) {

            if(t) {

              var a=e.tablecells[n],o=a.cell_page?a.cell_page:a.diagCell&&a.diagCell.pages[0];

              return We.e.FIRST===a.merge_type&&(!o||o.rect.height!==t.packHeight)
            }

          }

          ))&&(e.rect.height===n.lineHeight&&e.isBrokenAfter===n.isBrokenAfter)))
        }

      }

      , {

        key:"getUpperUpdater",value:function() {

          return this.sceneUpdater.getHostUpdaterAt(this.hostLevel-1)
        }

      }

      , {

        key:"pendingToUpper",value:function(e) {

          var t=arguments.length>1&&void 0!==arguments[1]?arguments[1]: {

          }

;

          Object.assign(t, {

            begin:e.range.begin,end:e.range.end,localHost:e.host,hostUpdater:this.getUpperUpdater()
          }

          ),this.pageUpdater.viewUpdater.pendingForLocal(t)
        }

      }

      , {

        key:"leaveHost",value:function(e,t) {

          this.calcTableLineHeight(e,t),this.adjustTableLineHeight(e);

          for(var n=t.outerRowData.cellDatas,a=e.tablecells,o=!1,i=0;

          i<a.length;

          ++i) {

            var r=a[i],s=r.cell_page;

            if(s&&s.lines&&s.lines.length>0) {

              var l=s.lines[s.lines.length-1];

              r.isBrokenAfter=l.layoutType===S.c.TableLine&&l.isBrokenAfter||l.range.end!==n[i].end,r.isBrokenAfter&&!o&&(o=!0)
            }

          }

          e.isBrokenAfter=t.isBrokenAfter||o,this.updateTransposeAndDiagonals(e,t),function(e) {

            if(!e.isBrokenBefore)for(var t=new En.a(e),n=e.tablecells,a=0;

            a<n.length;

            ++a) {

              var o=n[a];

              (e.isPackLast||e.isTableLast||o.merge_type===We.e.NONE)&&t.calcOffset(e.rect.height,o)
            }

          }

          (e),Object(En.c)(e),this.breakNextPack(e),this.mixin_DOCHostUpdater_leaveHost(e,t),t.outerStartFromScratch||this.compatWithMemento(e,t)&&!e.shapeInfos||this.pendingToUpper(e)
        }

      }

      , {

        key:"makesureOuterRowData",value:function(e,t) {

          if(!t.outerRowData) {

            var n=t.dataStatus;

            n.locate(e.range.begin),t.outerRowData=Object(An.b)(n.final,n.pos,this.getTableLevel())[0]
          }

        }

      }

      , {

        key:"makesureOuterLastLineIsBrokenAfter",value:function(e,t) {

          var n=this.getUpperUpdater().primeHostAgent().packToolkit.lanePolicy;

          t.outerPrevPack=t.outerPrevPack||n.getPrevPack(e.parent),t.lastLine=t.lastLine||this.getLastLine(e,t.outerPrevPack),void 0===t.outerLastLineIsBrokenAfter&&(t.outerLastLineIsBrokenAfter=t.lastLine&&t.lastLine.parent===e.parent?t.lastLine.isBrokenAfter:void 0)
        }

      }

      , {

        key:"mementoForTableLine",value:function(e,t) {

          var n= {

          }

;

          n.lineHeight=e.rect.height,n.isBrokenAfter=e.isBrokenAfter,n.cells=e.tablecells.map((function(e) {

            return null
          }

          )),e.anchorOfFootnotes&&(n.anchorOfFootnotes=e.anchorOfFootnotes),t.memento=n
        }

      }

      , {

        key:"mementoForTableCell",value:function(e,t) {

          var n=t.hostStatus,a= {

          }

;

          a.packHeight=e.rect.height,n.memento.cells[t.updatingCellIndex]=a
        }

      }

      , {

        key:"checkHost",value:function(e,t) {

          var n=e.range,a=t.dataStatus.final.specTable.getTapx(n.begin,d.b.Include,e.layer);

          return!(!a.good||n.begin!==a.begin||n.end!==a.end)||(e.obsoleted=x.All,this.pendingToUpper(e, {

            lines:[e]
          }

          ),!1)
        }

      }

      , {

        key:"enterHost",value:function(e,t) {

          this.mixin_DOCHostUpdater_enterHost(e,t),this.makesureOuterRowData(e,t),this.makesureOuterLastLineIsBrokenAfter(e,t),t.outerStartFromScratch||this.mementoForTableLine(e,t),t.outerEnterFromTable||(t.outerEnterFromTable=e),t.isBrokenAfter=t.outerLastLineIsBrokenAfter
        }

      }

      , {

        key:"compareMentionedPos",value:function(e,t) {

          return e.tableLine,t.tableLine,e.cellPack===t.cellPack?e.lineIndex-t.lineIndex:this.getCellIndex(e.cellPack,e.tableLine)-this.getCellIndex(t.cellPack,t.tableLine)
        }

      }

      , {

        key:"getMentionedPosByScenePath",value:function(e) {

          var t=0,n=this.selectScopeInfo(e),a=n.host,o=n.pack,i=n.line;

          return t=i?o.lines.indexOf(i):o.lines.length, {

            tableLine:a,cellPack:o,lineIndex:t
          }

        }

      }

      , {

        key:"getMentionedPosOfWholePath",value:function(e) {

          return this.getMentionedPosByScenePath(this.pageUpdater.selectScenePath(e))
        }

      }

      , {

        key:"getCellIndex",value:function(e,t) {

          var n=t.tablecells.indexOf(e.parent);

          return n
        }

      }

      , {

        key:"calcTableLineHeight",value:function(e) {

          var t=arguments.length>1&&void 0!==arguments[1]?arguments[1]: {

          }

          ,n=e.view.data.doc.getDataLogic("final"),a=Object(Nn.b)(n.getChpx(e.range.end-1).prop);

          if(!a) {

            var o=n.collectChpxs(e.range.begin,e.range.len-1).some((function(e) {

              return!Object(Nn.b)(e.prop)
            }

            ));

            a=!o
          }

          var i=0;

          if(!a) {

            var r=!0;

            if(e.tablecells.forEach((function(t) {

              var n=t.cell_page,a=0;

              if(n&&n.range?(a=n.rect.height,t.merge_type!==We.e.FIRST&&(r=!1)):(t.diagCell||t.isTranspose)&&(r=!1),t.merge_type!==We.e.NONE||t.is_diag_cell||t.isTranspose||0===a) {

                if(e.isTableLast||t.merge_type===We.e.LAST) {

                  var o;

                  if((o=Object(En.g)(t.rect.left,e))&&o.cell_page&&!o.isTranspose) {

                    var s=o.rect.top+o.cell_page.rect.top+o.cell_page.rect.height+o.parent.rect.top-(t.rect.top+t.parent.rect.top);

                    i=Math.max(i,s),r=!1
                  }

                }

              }

              else i=Math.max(i,a+n.rect.top)
            }

            )),e.rowHeight) {

              var s=Object(B.j)(e.rowHeight.rowHeight||0);

              e.rowHeight.exactly?i=s:(i-e.maxTopGap-En.b.getTableTopSpacing(e)<s&&(i=s+e.maxTopGap+En.b.getTableTopSpacing(e)),i=Math.min(i,this.tableAgent.getUsableHeightOfLine(e)))
            }

            if(i+=e.maxBottomMargin,i+=Object(En.f)(e),e.hasSpacing&&e.isTableLast) {

              var l=window.APP.data.doc.getDataLogic("final").getPapx(e.range.end-1),p=l&&l.prop&&l.prop.table_row&&l.prop.table_row.borders;

              p&&p.bottom&&(i+=Ve.a.getBorderExWidth(p.bottom))
            }

            var u=!1;

            this.makesureOuterLastLineIsBrokenAfter(e,t);

            var c=t&&t.lastLine&&t.lastLine.layoutType===S.c.TableLine?t.lastLine:null,g=t&&t.outerPrevPack?t.outerPrevPack:null,h=En.b.findBreakLine(c,e.parent,g);

            h&&Object(En.d)(e,h)&&(u=!0),e.isBrokenBefore&&(r||u)&&(i=0)
          }

          e.tablecells.forEach((function(e) {

            e.rect.bottom=e.rect.top+i
          }

          )),e.rect.bottom=e.rect.top+i
        }

      }

      , {

        key:"initHostPolicies",value:function() {

          var e=this.updaterFactory;

          this.tableAgent=e.makeTableAgent(this,this.pageUpdater.viewUpdater.view),this.hostAgents=[this.tableAgent]
        }

      }

      , {

        key:"getTableLevel",value:function() {

          return this.sceneUpdater.getTableLevel()+this.hostLevel
        }

      }

      , {

        key:"breakNextPack",value:function(e) {

          e.isBrokenAfter||e.tablecells.forEach((function(e) {

            if(e.cell_page) {

              var t=e.cell_page.nextPack;

              t&&(e.cell_page.nextPack=null,t.prevPack=null)
            }

          }

          ))
        }

      }

      , {

        key:"moveUpHost",value:function(e) {

          var t=this,n=this.getCellDatas(e);

          e.tablecells.forEach((function(e,a) {

            !e.cell_page||e.cell_page.lines.length<=0||t.moveUpPack(e.cell_page,n[a])
          }

          ))
        }

      }

      , {

        key:"moveDownHost",value:function(e,t) {

          var n=this,a=t,o=En.b.getTableTopGap(e)+En.b.getTableTopSpacing(e);

          a-=o;

          var i=this.getCellDatas(e);

          e.tablecells.forEach((function(e,t) {

            n.moveDownPack(e.cell_page,a,i[t])
          }

          ))
        }

      }

      , {

        key:"upHostSize",value:function(e) {

          var t=this,n=this.getCellDatas(e);

          e.tablecells.forEach((function(e,a) {

            !e.cell_page||e.cell_page.lines.length<=0||t.upPackSize(e.cell_page,n[a])
          }

          ))
        }

      }

      , {

        key:"getCellDatas",value:function(e) {

          var t=e.view.data.doc.getDataLogic("final");

          return Object(An.b)(t,e.range.begin,this.getTableLevel())[0].cellDatas.slice(0)
        }

      }

      , {

        key:"updateTransposeAndDiagonals",value:function(e,t) {

          var n=this,a=e.tablecells,o=t.outerReUpdate,i=t.outerMaxUseableHeight;

          delete t.outerReUpdate;

          for(var r=void 0,s=e.isBrokenAfter,l=function(l) {

            var p=a[l];

            if(!(o||s||p.merge_type!==We.e.FIRST&&p.merge_type!==We.e.MIDDLE))return"continue";

            var u=!1;

            if(p.merge_type!==We.e.LAST&&p.merge_type!==We.e.MIDDLE||(p=Object(En.g)(p.rect.left,e),u=!0),!p)return"continue";

            var c=t.host,g=t.outerRowData;

            if(t.lastTableLine=c,p.diagCell) {

              var h=void 0,d=p.rect;

              if(u) {

                var y=p.parent;

                y.renderInfo&&(y.renderInfo.expired=!0);

                var f=t.dataStatus,v=Object(An.b)(f.final,y.range.pos,n.getTableLevel())[0],k=y.tablecells.indexOf(p);

                h=v.cells[k].diagonals,d=O.a.initByOriginAndSize(d.origin, {

                  width:d.width,height:o?i:e.rect.bottom-y.rect.top
                }

                ),t.host=y,t.outerRowData=v
              }

              else r||(r=t.outerRowData.cells),h=r[l].diagonals;

              var m=(h=h.sort(qn))[0].Border.lineWidth,P=d,b=P.width,T=P.height,x= {

                x:m/2,y:Object(B.f)(T)-m/2
              }

              ,S=[ {

                start:x,end:x
              }

              ];

              h.forEach((function(e) {

                S.push( {

                  start:Dn(e.FirstPoint,b,T),end:Dn(e.SecondPoint,b,T)
                }

                )
              }

              )),p.diagCell.diags=S,t.host.conflicting=!0;

              var _=t.lookaheadPosOfLayers;

              p.diagCell.pages.forEach((function(a) {

                n.pendingAt(a,0),n.bindPackToolkit(a,t),t.lookaheadPosOfLayers=0;

                do {

                  t.packUpdater.updatePack(a,t)
                }

                while(a.pendingLines&&a.pendingLines.length);

                if(u) {

                  var o=e.rect.bottom-p.parent.rect.top;

                  a.rect.updateByHeight(o)
                }

                a.textflow&&a.textflow.isTransposeCoor&&a._calculateTransposedCoordination(!1);

                var i=p.parent.hostPendings.findIndex((function(e) {

                  return e.pack===a
                }

                ));

                i>=0&&(p.parent.hostPendings[i].settled=!0,p.parent.hostPendings.splice(i,1))
              }

              )),t.lookaheadPosOfLayers=_,delete t.host.conflicting,u&&(t.host=c,t.outerRowData=g,delete t.lastTableLine)
            }

            else if(p.isTranspose) {

              var w=p.cell_page,C=!1,L=0;

              if(e.isTableLast&&(L=Object(En.e)(e)),u) {

                var I=p.parent;

                I.renderInfo&&(I.renderInfo.expired=!0);

                var R=t.dataStatus,M=Object(An.b)(R.final,I.range.pos,n.getTableLevel())[0];

                t.host=I,t.outerRowData=M;

                var U=e.rect.bottom-p.parent.rect.top-L;

                U!==w.rect.height&&w.lines&&w.lines.length&&(C=!0),w.rect.updateByHeight(U)
              }

              else o?(C=!0,p.merge_type===We.e.FIRST?w.rect.bottom=i-L:w.rect.bottom=p.rect.height-L):w.rect.bottom=p.rect.height-L;

              t.host.conflicting=!0;

              var A=t.lookaheadPosOfLayers;

              n.bindPackToolkit(w,t);

              var E=void 0,N=t.notesPolicy;

              C&&(E=N.backupFootnotes&&N.backupFootnotes(w),t.packUpdater.killPack(w)),n.pendingAt(w,0),t.lookaheadPosOfLayers=0;

              do {

                t.packUpdater.updatePack(w,t)
              }

              while(w.pendingLines&&w.pendingLines.length);

              w._calculateTransposedCoordination(!1),C&&E&&(E=N.restoreFootnotes(E,w));

              var F=p.parent.hostPendings.findIndex((function(e) {

                return e.pack===w
              }

              ));

              F>=0&&(p.parent.hostPendings[F].settled=!0,p.parent.hostPendings.splice(F,1)),t.lookaheadPosOfLayers=A,delete t.host.conflicting,u&&(t.host=c,t.outerRowData=g,delete t.lastTableLine)
            }

          }

          ,p=0;

          p<a.length;

          ++p)l(p);

          o&&(t.outerReUpdate=o)
        }

      }

      , {

        key:"pendingByObsoletedPack",value:function(e,t) {

          if(t.anchorOfFootnotes&&(window.APP.isPCMode()||window.APP.isPaginationMode())) {

            var n=this.selectPackToolkit(e).notesPolicy;

            n.onPendingByObsoletedPackForTableLine&&n.onPendingByObsoletedPackForTableLine(t)
          }

          this.mixin_DOCHostUpdater_pendingByObsoletedPack(e,t)
        }

      }

      , {

        key:"adjustTableLineHeight",value:function(e) {

          if(e.isTableLast) {

            var t=Object(En.e)(e);

            e.rect.bottom=e.rect.bottom+t,e.tablecells.forEach((function(e) {

              e.rect.bottom+=t
            }

            ))
          }

          else e.after_space=0
        }

      }

      , {

        key:"getLastLine",value:function(e,t) {

          var n=e.parent;

          if(!n)return null;

          var a=n.lines.findIndex((function(t) {

            return t===e
          }

          ));

          return a>0?n.lines[a-1]:t&&0!==t.lines.length?t.lines[t.lines.length-1]:null
        }

      }

      ]),e
    }

    ();

    p.a.mix(Jn,Un);

    var Kn=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCHostUpdater",base:Un,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.hostUpdaters=[this],this.mixin_DOCHostUpdater_init(e,this,0)
        }

      }

      , {

        key:"makeLinePolicies",value:function(e) {

          var t=e.view;

          return[this.updaterFactory.makeTableLinePolicy(t,e,e.hostUpdater),this.updaterFactory.makeTextLinePolicy(t,e)]
        }

      }

      , {

        key:"guessHostUpdater",value:function(e) {

          for(var t=this.selectScenePath(e.wholePathForGuess),n=this.getHostLevelByScenePath(t),a=null;

          n>0;

          --n) {

            var o=(a=this.getHostUpdaterAt(n)).selectScopeInfo(t).host;

            if(d.b.containTest(o.range,e))return a
          }

          return this
        }

      }

      , {

        key:"selectHostUpdaterByPack",value:function(e) {

          return this.getHostUpdaterAt(this.getHostLevelByScenePath(e.getScenePath()))
        }

      }

      , {

        key:"selectOuterUpdater",value:function(e) {

          return this.pageUpdater.selectHostUpdaterByWholePath(e.getWholePath())
        }

      }

      , {

        key:"getTableLevel",value:function() {

          return 0
        }

      }

      , {

        key:"getHostLevelByScenePath",value:function(e) {

          var t=this.rootScope(e);

          return Math.floor((e.length-t.to)/3)
        }

      }

      , {

        key:"getHostUpdaterAt",value:function(e) {

          return this.hostUpdaters[e]||(this.hostUpdaters[e]=new Jn(this.pageUpdater,this,e)),this.hostUpdaters[e]
        }

      }

      , {

        key:"pendingToOuter",value:function(e) {

          var t=arguments.length>1&&void 0!==arguments[1]?arguments[1]: {

          }

          ,n=e.outer;

          Object.assign(t, {

            begin:n.range.begin,end:n.range.end,localHost:n.host,hostUpdater:this.selectOuterUpdater(n)
          }

          ),this.pageUpdater.viewUpdater.pendingForLocal(t)
        }

      }

      ]),e
    }

    ();

    p.a.mix(Kn,Un);

    var Yn=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCSceneUpdater",base:Kn,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.viewUpdater=e,this.mixin_DOCSceneUpdater_init(this)
        }

      }

      , {

        key:"initHostPolicies",value:function() {

          this.pageAgent=this.updaterFactory.makePageAgent(this,this.viewUpdater.view),this.hostAgents=[this.pageAgent]
        }

      }

      , {

        key:"killPage",value:function(e) {

          this.hostAgents.forEach((function(t) {

            t.packToolkit.lanePolicy.dropPacksInHost(e)
          }

          ))
        }

      }

      , {

        key:"makeLinePolicies",value:function(e) {

          var t=e.view;

          return[this.updaterFactory.makeTextLinePolicy(t,e)]
        }

      }

      , {

        key:"getHostUpdaterAt",value:function(e) {

          return this.hostUpdaters[e]
        }

      }

      , {

        key:"updatePage",value:function(e,t) {

          this.enterPage(e,t);

          var n=!1;

          return e.hostPendings.length>0&&(this.updateHost(e,t),n=!0),t.hasUpdate=n,this.leavePage(e,t),n
        }

      }

      , {

        key:"enterPage",value:function(e,t) {

        }

      }

      , {

        key:"leavePage",value:function(e,t) {

          var n=e.view;

          e.rect.bottom=e.rect.top+e.page.rect.height+n.verticalPadding
        }

      }

      , {

        key:"getTableLevel",value:function() {

          return 0
        }

      }

      , {

        key:"guessSceneUpdater",value:function(e) {

          return this
        }

      }

      , {

        key:"selectHostUpdaterByWholePath",value:function(e) {

          var t=this.getHostLevelByScenePath(e[0]);

          return this.getHostUpdaterAt(t)
        }

      }

      , {

        key:"selectScenePath",value:function(e) {

          return e[0]
        }

      }

      , {

        key:"rootScope",value:function() {

          return {

            from:1,to:3
          }

        }

      }

      , {

        key:"mateByScenePath",value:function(e) {

          return this.selectScopeInfo(e).pack instanceof Bn
        }

      }

      , {

        key:"selectScopeInfo",value:function(e) {

          return {

            line:e[3],pack:e[2],host:e[1]
          }

        }

      }

      , {

        key:"makeHostStatus",value:function(e) {

          return new Cn(e)
        }

      }

      , {

        key:"usablePendingPage",value:function(e,t,n) {

          return!1
        }

      }

      , {

        key:"reuseUpdatingPage",value:function(e,t) {

          return!1
        }

      }

      , {

        key:"compatWithNextPage",value:function(e,t) {

          return!1
        }

      }

      , {

        key:"pendingToHost",value:function(e,t) {

          var n=t.hostPendings;

          if(n.length<=0) {

            var a=On.make(e,t,this);

            n.push(a)
          }

        }

      }

      ]),e
    }

    (),Qn=Yn;

    p.a.mix(Yn,Kn);

    var $n=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCViewUpdater",base:C,methodName:"init"
          }

          , {

            baseName:"DOCViewUpdater",base:C,methodName:"clearAll"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCViewUpdater_init(e),this.view=e.typoinfo.commentView,this.updaterFactory=new bn,this.commentPageUpdater=new Qn(this),this.pageUpdaters=[this.commentPageUpdater]
        }

      }

      , {

        key:"clearAll",value:function(e) {

          this.mixin_DOCViewUpdater_clearAll(e);

          var t=this.view;

          this.dropPages(t,Object.values(t.comment_pages)),Object.keys(t.comment_pages).forEach((function(e) {

            return t.removeCommentPage(e)
          }

          ))
        }

      }

      , {

        key:"update",value:function(e) {

          var t=this.view,n=this.makeViewStatus(t,e);

          return this.pushUpdatingPage(t,n),this.updatePage(t,n),this.pageDone(t,n),n.updatingPage
        }

      }

      , {

        key:"updateToPosition",value:function(e) {

          var t=this.document.comments.getCommentByBookmarkPos(e);

          return t&&this.view.getCommentPage(t.rc_id)
        }

      }

      , {

        key:"makeViewStatus",value:function(e,t) {

          return {

            commentId:t,dataStatus:new y.a(this.data,this.data.glyphpool)
          }

        }

      }

      , {

        key:"pushUpdatingPage",value:function(e,t) {

          e.comment_pages[t.commentId]?t.updatingPage=e.comment_pages[t.commentId]:(t.updatingPage=new Bn(e,0),this.commentPageUpdater.pendingAt(t.updatingPage.page,0))
        }

      }

      , {

        key:"updatePage",value:function(e,t) {

          var n=t.updatingPage;

          this.commentPageUpdater.updatePage(n,t)
        }

      }

      , {

        key:"pageDone",value:function(e,t) {

          var n=t.updatingPage;

          n.isUpdate=!0,e.composeProcessLayout(n)
        }

      }

      , {

        key:"prepareIdle",value:function() {

        }

      }

      , {

        key:"selectPageUpdater",value:function(e) {

          return this.commentPageUpdater
        }

      }

      , {

        key:"onInsertText",value:function(e,t,n,a,o) {

          this.view.textLineRanges.expand(t,n.length),this.view.tableLineRanges.expand(t,n.length)
        }

      }

      , {

        key:"onDeleteText",value:function(e,t,n) {

          this.view.textLineRanges.remove(t,n.length),this.view.tableLineRanges.remove(t,n.length)
        }

      }

      , {

        key:"onSectionxChanged",value:function(e,t) {

        }

      }

      , {

        key:"onSettingsChanged",value:function() {

        }

      }

      , {

        key:"onRevisionsShowMarkupChanged",value:function() {

        }

      }

      , {

        key:"onBeforeInsertText",value:function(e,t,n,a) {

          var o= {

            begin:t,end:t,lines:[]
          }

;

          this.pendingByOutdatedRange(o)
        }

      }

      , {

        key:"onBeforeDeleteText",value:function(e,t,n) {

          var a= {

            begin:t,end:t+n.length,lines:[]
          }

;

          this.pendingByOutdatedRange(a)
        }

      }

      , {

        key:"dropPages",value:function(e,t) {

          var n=this;

          t.forEach((function(e) {

            n.commentPageUpdater.killPage(e)
          }

          ))
        }

      }

      , {

        key:"pendingByOutdatedField",value:function(e) {

        }

      }

      ]),e
    }

    (),ea=$n;

    p.a.mix($n,C);

    var ta=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCLanePolicy",base:hn,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCLanePolicy_init(e)
        }

      }

      , {

        key:"freePack",value:function(e) {

        }

      }

      , {

        key:"dropPacksInHost",value:function(e) {

          var t=this.hostAgent.packToolkit.packUpdater,n=e.snippetPack;

          t.killPack(n),this.freePack(n)
        }

      }

      , {

        key:"getPacksInHost",value:function(e) {

          return[e.snippetPack]
        }

      }

      , {

        key:"forcedToAcceptUpdatingLine",value:function(e,t) {

          var n=e.host.outer,a=n.parent;

          return e.lines.length<=1&&Math.round(a.rect.top)==Math.round(a.viewPage.inner_rect.top)&&0===a.lines.findIndex((function(e) {

            return e===n
          }

          ))
        }

      }

      ]),e
    }

    ();

    p.a.mix(ta,hn);

    var na=n("e55a"),aa=n("4d97"),oa=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"makeEmbedCard",value:function(t,n,a,o) {

          var i= {

            begin:t.begin,end:t.end
          }

          ,r=n.data.doc,s=r.getSubDocType(t.begin),l=r.getEmbedDrawing(t.begin).shapeTreeType,p=new na.a( {

            range:i,anchor:t,subDocType:s,shapeTreeType:l,viewPage:a.viewPage,line:a
          }

          );

          return p.initTextbox(),p.has_textbox&&(p.updater=o.getTextboxUpdater(),p.updater.pendingToHost(p.textbox_page,p),p.updater.updateTextBox(n,p)),p.isGroup&&p.childShapes&&p.childShapes.forEach((function(t) {

            e.updateShapeTextbox(t,o,n)
          }

          )),p.updateInnerBoundary(),p.startFetchingImg(),p
        }

      }

      , {

        key:"updateShapeTextbox",value:function(t,n,a) {

          t.isGroup?t.childShapes.forEach((function(t) {

            e.updateShapeTextbox(t,n,a)
          }

          )):t.textbox_page&&(t.updater=n.getTextboxUpdater(),t.updater.pendingToHost(t.textbox_page,t),t.updater.updateTextBox(a,t))
        }

      }

      , {

        key:"reuseEmbedCard",value:function(e,t,n,a,o) {

          return e.reset(t),e.has_textbox&&(e.updater=o.getTextboxUpdater(),e.isMovingUp=!0,e.conflicting=!0,e.updater.moveHost(n,e),e.updater.updateTextBox(n,e),delete e.isMovingUp,e.conflicting=!1),e
        }

      }

      , {

        key:"getShapeTreeType",value:function(e,t) {

          var n=e.getSubDocType(t.begin),a=e.anchors.findAnchor(t.begin);

          return t.shapeData.hasTextbox||a?n==c.HeaderFooter||n==c.TextboxInHF?aa.b:aa.d:n==c.HeaderFooter||n==c.TextboxInHF?aa.a:aa.c
        }

      }

      ]),e
    }

    (),ia=n("2fb0"),ra=function() {

      function e(t) {

        r()(this,e),this.line=t,t instanceof j.a?this.pack=t.parent.parent:this.pack=t.parent,this.viewPage=this.pack.viewPage
      }

      return l()(e,[ {

        key:"getCharRect",value:function(e) {

          var t=this.line,n=this.textflow,a=n.corX,o=n.isReverseLine,i=this.pack.rect,r=i.top,s=i.right,l=i.bottom,p=i.left;

          switch(a) {

            case"T2B":var u=o?p+t.rect.top:s-t.rect.top;

            return new Fn.a( {

              left:u,right:u,top:r,bottom:l
            }

            );

            case"B2T":var c=p+t.rect.top;

            return new Fn.a( {

              left:c,right:c,top:r,bottom:l
            }

            )
          }

          var g=e.begin-1;

          if(t) {

            var h=this.pack.parent,d=ia.a.transvertPositionFromNode2Target(t,h);

            t.composeProcess&&t.composeProcess(!0,d),t.isUpdateRequired=!0;

            var y=t.glyphGroupInfos;

            if(y&&y.length>0)for(var f=t.range.pos,v=0,k=y.length;

            v<k;

            ++v) {

              var m=y[v];

              if(g<m.endOffset+f) {

                var P=g-m.beginOffset-f,b=m.x,T=m.y;

                if(P>0&&m.widths)for(var x=m.widths,S=0;

                S<P;

                ++S)b+=x[S];

                return new Fn.a( {

                  left:b,right:b,top:T,bottom:T
                }

                )
              }

            }

          }

          return this.colRect
        }

      }

      , {

        key:"getLineRect",value:function(e) {

          var t=this.textflow.corX,n=this.pack.rect;

          switch(t) {

            case"T2B":var a=n.left,o=n.right,i=n.top;

            return new Fn.a( {

              left:a,top:i,right:o,bottom:i
            }

            );

            case"B2T":var r=n.left,s=n.right,l=n.bottom;

            return new Fn.a( {

              left:r,top:l,right:s,bottom:l
            }

            )
          }

          var p=this.pack.parent,u=ia.a.transvertPositionFromNode2Target(this.pack,p),c=u.x+e.rect.left,g=u.y+(void 0!==e.originTop?e.originTop:e.rect.top),h=c+e.rect.width,d=g+e.rect.height;

          return new Fn.a( {

            left:c,top:g,right:h,bottom:d
          }

          )
        }

      }

      , {

        key:"getLineLeft",value:function(e,t) {

          if(!e)return 0;

          var n=0;

          switch(t) {

            case"L2R":n=(e.beforeIndent||0)+Math.abs(e.hangIndent||0);

            break;

            case"R2L":n=e.afterIndent||0
          }

          return e.rect.left-n
        }

      }

      , {

        key:"getVisiblePageHeight",value:function() {

          if(this.pack.layoutType!==S.c.CellPage)return this.viewPage.outer_rect.height;

          var e=this.pack.parent.parent.rowHeight;

          return e&&e.exactly?Object(B.j)(e.rowHeight||0):this.viewPage.inner_rect.height
        }

      }

      , {

        key:"isInTable",value:function() {

          return this.pack.layoutType===S.c.CellPage
        }

      }

      , {

        key:"textflow",get:function() {

          return this.pack.textflow
        }

      }

      , {

        key:"parent",get:function() {

          return this.pack.parent
        }

      }

      , {

        key:"coorSystem",get:function() {

          return null
        }

      }

      , {

        key:"upper",get:function() {

          return this.pack.layoutType===S.c.CellPage||this.pack.host.layoutType===S.c.SnippetScene?this.pack.parent:this.viewPage
        }

      }

      , {

        key:"section",get:function() {

          return this.viewPage.section
        }

      }

      , {

        key:"pageCoreRect",get:function() {

          var e=void 0;

          if(this.pack.layoutType===S.c.CellPage) {

            var t=this.pack.rect,n=t.left,a=t.right,o=t.top;

            e=new Fn.a( {

              left:n,top:o,right:a,bottom:o
            }

            )
          }

          else if(e=new Fn.a(this.viewPage.inner_rect),this.upper!=this.viewPage) {

            var i=ot.a.getMatrixLocal2Parent(this.upper,this.viewPage);

            ot.a.transformMatrix2Local(i,this.upper),e=ot.a.transformRect(i.invert(),e)
          }

          return e
        }

      }

      , {

        key:"pageCoreRectWithoutHF",get:function() {

          return this.viewPage.coreRectWithoutHF
        }

      }

      , {

        key:"pageRect",get:function() {

          var e=void 0,t=void 0;

          return this.pack.layoutType===S.c.CellPage?(e=this.pack.parent.rect.width,t=this.pack.parent.rect.height):(e=this.viewPage.outer_rect.width,t=this.viewPage.outer_rect.height),new Fn.a( {

            left:0,top:0,right:e,bottom:t
          }

          )
        }

      }

      , {

        key:"leftMargin",get:function() {

          return this.viewPage.inner_rect.left
        }

      }

      , {

        key:"topMargin",get:function() {

          return this.viewPage.inner_rect.top
        }

      }

      , {

        key:"rightMargin",get:function() {

          var e=this.viewPage.inner_rect;

          return this.viewPage.outer_rect.width-e.right
        }

      }

      , {

        key:"bottomMargin",get:function() {

          var e=this.viewPage.inner_rect;

          return this.viewPage.outer_rect.height-e.bottom
        }

      }

      , {

        key:"insideIsTop",get:function() {

          return this.viewPage.pageNum%2!=0
        }

      }

      , {

        key:"insideIsLeft",get:function() {

          return this.viewPage.pageNum%2!=0
        }

      }

      , {

        key:"insideHorzMarginRect",get:function() {

          var e=this.viewPage.outer_rect,t=e.height,n=this.insideIsLeft,a=n?0:this.viewPage.inner_rect.right,o=n?this.viewPage.inner_rect.left:e.width;

          return new Fn.a( {

            left:a,top:0,bottom:t,right:o
          }

          )
        }

      }

      , {

        key:"outsideHorzMarginRect",get:function() {

          var e=this.viewPage.outer_rect,t=e.height,n=this.insideIsLeft,a=n?this.viewPage.inner_rect.right:0,o=n?e.width:this.viewPage.inner_rect.left;

          return new Fn.a( {

            left:a,top:0,bottom:t,right:o
          }

          )
        }

      }

      , {

        key:"insideVertMarginRect",get:function() {

          var e=this.viewPage.outer_rect,t=e.width,n=this.insideIsTop,a=n?0:this.viewPage.inner_rect.bottom,o=n?this.viewPage.inner_rect.top:e.height;

          return new Fn.a( {

            left:0,top:a,bottom:o,right:t
          }

          )
        }

      }

      , {

        key:"outsideVertMarginRect",get:function() {

          var e=this.viewPage.outer_rect,t=e.width,n=this.insideIsTop,a=n?this.viewPage.inner_rect.bottom:0,o=n?e.height:this.viewPage.inner_rect.top;

          return new Fn.a( {

            left:0,top:a,bottom:o,right:t
          }

          )
        }

      }

      , {

        key:"leftMarginRect",get:function() {

          var e=0,t=this.leftMargin;

          return this.pack.layoutType===S.c.CellPage&&(t=this.pack.parent.rect.left,e=this.pack.rect.left),new Fn.a( {

            left:e,top:0,bottom:0,right:t
          }

          )
        }

      }

      , {

        key:"rightMarginRect",get:function() {

          var e=this.viewPage.inner_rect.right,t=e+this.rightMargin;

          return this.pack.layoutType===S.c.CellPage&&(t=this.pack.parent.rect.right,e=this.pack.rect.right),new Fn.a( {

            left:e,top:0,bottom:0,right:t
          }

          )
        }

      }

      , {

        key:"topMarginRect",get:function() {

          var e=this.topMargin;

          return new Fn.a( {

            left:0,top:0,right:0,bottom:e
          }

          )
        }

      }

      , {

        key:"bottomMarginRect",get:function() {

          var e=this.viewPage.inner_rect.bottom,t=e+this.bottomMargin;

          return new Fn.a( {

            left:0,top:e,right:0,bottom:t
          }

          )
        }

      }

      , {

        key:"colRect",get:function() {

          var e=this.pack.rect,t=e.top,n=e.right,a=e.bottom,o=this.textflow,i=o.corX,r=o.isReverseLine,s=e.left;

          switch(i) {

            case"T2B":var l=r?s+this.paragraphLine.rect.top:n-this.paragraphLine.rect.top;

            return new Fn.a( {

              left:l,right:l,top:t,bottom:a
            }

            );

            case"B2T":var p=s+this.paragraphLine.rect.top;

            return new Fn.a( {

              left:p,right:p,top:t,bottom:a
            }

            )
          }

          return this.line.layoutType==S.c.TextLine&&(this.line.sublines?s+=this.getLineLeft(this.line.sublines[0],i):s+=this.getLineLeft(this.line,i)),new Fn.a( {

            left:s,top:t,right:n,bottom:a
          }

          )
        }

      }

      , {

        key:"paragraphLine",get:function() {

          for(var e=this.line,t=this.pack.lines,n=t.indexOf(e);

          n>0&&!e.is_para_first;

          )e=t[--n];

          return e
        }

      }

      , {

        key:"paragraphRect",get:function() {

          for(var e=this.pack.lines,t=this.line,n=e.indexOf(t);

          n>0&&!t.is_para_first;

          )t=e[--n];

          return this.getLineRect(t)
        }

      }

      , {

        key:"lineRect",get:function() {

          return this.getLineRect(this.line)
        }

      }

      , {

        key:"lastCard",get:function() {

          return this.line.layoutType===S.c.SnippetLine?this.line.prevLine&&this.line.prevLine.card:null
        }

      }

      ]),e
    }

    (),sa=ra,la=function(e) {

      function t(e) {

        r()(this,t);

        var n=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this,e));

        return n.pack=e.parent,n.host=e.host,n.host.isSnippetCard&&(n.pack=e.host.outer.parent),n.viewPage=n.pack.viewPage,n
      }

      return re()(t,e),l()(t,[ {

        key:"paragraphRect",get:function() {

          return this.lineRect
        }

      }

      , {

        key:"upper",get:function() {

          return this.pack.parent
        }

      }

      , {

        key:"lineRect",get:function() {

          if(this.host.isSnippetCard) {

            var e=this.line,t=ia.a.transvertPositionFromNode2Target(this.line.parent,this.pack.parent),n=t.x+e.rect.left,a=t.y+(void 0!==e.originTop?e.originTop:e.rect.top),o=n+e.rect.width,i=a+e.rect.height;

            return new Fn.a( {

              left:n,top:a,right:o,bottom:i
            }

            )
          }

          return this.getLineRect(this.line)
        }

      }

      ]),t
    }

    (ra),pa=n("117f"),ua=n("793a"),ca=n("0efc"),ga=B.j,ha=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"makeShapeCard",value:function(t,n,a,o,i,r) {

          var s=new Ge.a( {

            outer:o,viewPage:i,range: {

              begin:t.begin,end:t.end
            }

            ,coorSystem:r,anchor:t
          }

          );

          return s.subdoc_type=a.getSubDocType(t.begin),n?(e.calcShapeCardRect(s,n),s.initTextbox(),s.relativeInfo=n,s):s
        }

      }

      , {

        key:"resetShapeCard",value:function(t,n,a,o,i,r,s) {

          return t.reset( {

            outer:i,viewPage:r,range: {

              begin:n.begin,end:n.end
            }

            ,coorSystem:s,anchor:n
          }

          ),t.coor_pos2view=null,a&&(e.calcShapeCardRect(t,a),t.initTextbox(),t.relativeInfo=a),t
        }

      }

      , {

        key:"makesureTextbox",value:function(t,n,a,o) {

          var i=arguments.length>4&&void 0!==arguments[4]&&arguments[4];

          if(t.isGroup&&e.updateShpaeTextbox(t,n,o),t.has_textbox)if(i)t.isMovingUp=!0,t.conflicting=!0,n.moveHost(o,t),n.updateTextBox(o,t),t.updater=n,delete t.isMovingUp,t.conflicting=!1;

          else {

            var r=e.calcTextBoxPackRect(t,o.document,a);

            t.textbox_page.rect=r,t.updater=n,n.pendingToHost(t.textbox_page,t),n.updateTextBox(o,t)
          }

        }

      }

      , {

        key:"updateShpaeTextbox",value:function(t,n,a) {

          t.isGroup?t.childShapes.forEach((function(t) {

            e.updateShpaeTextbox(t,n,a)
          }

          )):t.textbox_page&&(t.updater=n,t.updater.pendingToHost(t.textbox_page,t),t.updater.updateTextBox(a,t))
        }

      }

      , {

        key:"calcShapeCardRect",value:function(t,n) {

          var a=t.anchor,o=e.getWidth(a,n),i=e.getHeight(a,n),r=void 0;

          if(a.shapeData.hasArtWord&&(t.isAutoSize||!t.isWrapText)&&(r=window.APP.data.shapeManager.shapeMap.getTextRect(t.shape_tree_type,t.id))) {

            var s=O.a.initByDocRect(r),l=a.shapeData.padding;

            o=s.width+ga(l.leftPadding+l.rightPadding+a.effectExtentLeft+a.effectExtentRight),i=s.height+ga(l.topPadding+l.bottomPadding+a.effectExtentTop+a.effectExtentBottom)
          }

          var p=O.a.initByOriginAndSize( {

            x:0,y:0
          }

          , {

            width:o,height:i
          }

          );

          return t.setRect(p),t.sizeFromAnchor=p.size,t.rect
        }

      }

      , {

        key:"adjustShapeCardRect",value:function(t,n) {

          var a=t.anchor,o=t.rect,i=o.left,r=o.top,s=t.rect,l=s.width,p=s.height;

          if(t.offset(-i,-r),i=e.getLeft(a,n,l),r=e.getTop(a,n,p),t.needAlignToOriginCenter)i=i+t.originWidth/2-l/2,r=r+t.originHeight/2-p/2;

          else if(t.needAdjustForRotate90) {

            var u=i+t.originWidth/2,c=r+t.originHeight/2;

            i=u-t.originHeight/2+p/2-l/2,r=c-t.originWidth/2+l/2-p/2
          }

          t.offset(i,r),0!==t.rotation&&(t.layoutRect=new O.a( {

            raw_rect:t.rect
          }

          ),Object(Ze.b)(t.rotation,t.layoutRect));

          var g=t.rect,h=g.left+(t.innerBoundary?t.innerBoundary.left:0),d=g.top+(t.innerBoundary?t.innerBoundary.top:0),y=h+(t.innerBoundary?t.innerBoundary.width:g.width),f=d+(t.innerBoundary?t.innerBoundary.height:g.height);

          t.boundary= {

            left:h-ga(a.distanceLeft),top:d-ga(a.distanceTop),right:y+ga(a.distanceRight),bottom:f+ga(a.distanceBottom)
          }

          ,t.upper=n.upper
        }

      }

      , {

        key:"calcTextBoxPackRect",value:function(e,t,n) {

          var a=void 0,o=e.textbox_page.rect;

          a=O.a.initByRawRect(o);

          var i=e.textbox_page.textflow;

          if("L2R"===i.corX?a.updateByHeight(Number.MAX_SAFE_INTEGER):a.updateByWidth(Number.MAX_SAFE_INTEGER),!e.isWrapText)if("L2R"===i.corX) {

            var r=n.pageCoreRect.width;

            if(e.subdoc_type===c.MainText) {

              var s=t.sections.getSection(e.begin);

              if(s) {

                r=Number.MAX_SAFE_INTEGER;

                for(var l=s.getColumnsCount(),p=0;

                p<l;

                ++p) {

                  var u=s.getColumnItem(p).columnWidth;

                  r=Math.min(r,u)
                }

              }

            }

            a.updateByWidth(r)
          }

          else {

            var g=n.pageCoreRect.height;

            a.updateByHeight(g)
          }

          return a
        }

      }

      , {

        key:"getWidth",value:function(e,t) {

          var n=void 0;

          if(0!==e.pctSizeHorzRel)switch(e.sizeHorzRel) {

            case 0:n=e.pctSizeHorzRel*t.pageCoreRect.width/1e3;

            break;

            case 1:n=e.pctSizeHorzRel*t.pageRect.width/1e3;

            break;

            case 2:n=e.pctSizeHorzRel*t.leftMargin/1e3;

            break;

            case 3:n=e.pctSizeHorzRel*t.rightMargin/1e3;

            break;

            case 4:n=e.pctSizeHorzRel*t.insideHorzMarginRect.width/1e3;

            break;

            case 5:n=e.pctSizeHorzRel*t.outsideHorzMarginRect.width/1e3;

            break;

            default:n=ga(e.sizeHorz)
          }

          else n=ga(e.sizeHorz);

          return n
        }

      }

      , {

        key:"getHeight",value:function(e,t) {

          var n=void 0;

          if(0!==e.pctSizeVertRel)switch(e.sizeVertRel) {

            case 0:n=e.pctSizeVertRel*t.pageCoreRect.height/1e3;

            break;

            case 1:n=e.pctSizeVertRel*t.pageRect.height/1e3;

            break;

            case 2:n=e.pctSizeVertRel*t.topMargin/1e3;

            break;

            case 3:n=e.pctSizeVertRel*t.bottomMargin/1e3;

            break;

            case 4:n=e.pctSizeVertRel*t.insideVertMarginRect.height/1e3;

            break;

            case 5:n=e.pctSizeVertRel*t.outsideVertMarginRect.height/1e3;

            break;

            default:n=ga(e.sizeVert)
          }

          else n=ga(e.sizeVert);

          return n
        }

      }

      , {

        key:"getLeft",value:function(e,t,n) {

          var a=void 0;

          switch(e.horzRel) {

            case pa.g:a=t.pageRect;

            break;

            case pa.b:a=t.colRect;

            break;

            case pa.a:a=t.getCharRect(e);

            break;

            case pa.d:a=t.leftMarginRect;

            break;

            case pa.h:a=t.rightMarginRect;

            break;

            case pa.c:a=t.insideHorzMarginRect;

            break;

            case pa.f:a=t.outsideHorzMarginRect;

            break;

            case pa.e:default:a=t.pageCoreRect
          }

          var o=void 0;

          switch(e.horzAlign) {

            case ca.d:o=a.left;

            break;

            case ca.b:o=(a.left+a.right)/2-n/2;

            break;

            case ca.f:o=a.right-n;

            break;

            case ca.c:o=t.insideIsLeft?a.left:a.right-n;

            break;

            case ca.e:o=t.insideIsLeft?a.right-n:a.left;

            break;

            case ca.a:default:o=-10001===e.pctRelHorzPos?a.left+ga(e.relHorzPos):a.left+a.width*e.pctRelHorzPos/1e3
          }

          return e.wrapMode!==at.b&&e.wrapMode!==at.a&&(o=Math.min(o,t.pageRect.right-n),o=Math.max(0,o)),o
        }

      }

      , {

        key:"getTop",value:function(e,t,n) {

          var a=void 0;

          switch(e.vertRel) {

            case ua.f:a=t.pageRect;

            break;

            case ua.g:a=t.paragraphRect;

            break;

            case ua.c:a=t.lineRect;

            break;

            case ua.h:a=t.topMarginRect;

            break;

            case ua.a:a=t.bottomMarginRect;

            break;

            case ua.b:a=t.insideVertMarginRect;

            break;

            case ua.e:a=t.outsideVertMarginRect;

            break;

            case ua.d:default:a=t.pageCoreRect
          }

          var o=void 0;

          switch(e.vertAlign) {

            case 1:o=a.top;

            break;

            case 2:o=(a.top+a.bottom)/2-n/2;

            break;

            case 3:o=a.bottom-n;

            break;

            case 4:o=t.insideIsTop?a.top:a.bottom-n;

            break;

            case 5:o=t.insideIsTop?a.bottom-n:a.top;

            break;

            case 6:default:o=-10001===e.pctRelVertPos?a.top+ga(e.relVertPos):a.top+a.height*e.pctRelVertPos/1e3
          }

          return e.wrapMode!==at.b&&e.wrapMode!==at.a&&(o=Math.min(o,t.pageRect.bottom-n),o=Math.max(0,o)),o
        }

      }

      ]),e
    }

    (),da=(0,B.j)(.5),ya=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,[ {

        key:"init",value:function(e) {

          this.layers=e
        }

      }

      , {

        key:"update",value:function(e) {

          var t=this;

          this.notallowWrapCards=[],this.notallowNowrapCards=[],this.allWrapCards=[],this.allNoWrapCards=[],this.allowFrameCards=[],e.topCards.forEach((function(e) {

            e.isDiagonalShape||(e.allowover||(e.isWrap?t.notallowWrapCards.push(e):t.notallowNowrapCards.push(e)),e.isWrap?t.allWrapCards.push(e):t.allNoWrapCards.push(e))
          }

          )),e.bottomCards.forEach((function(e) {

            e.allowover||t.notallowNowrapCards.push(e),t.allNoWrapCards.push(e)
          }

          )),e.textframes.forEach((function(e) {

            e.allowover?!e.isWrapTable&&e.isDropCap&&t.allowFrameCards.push(e):t.notallowWrapCards.push(e),t.allWrapCards.push(e)
          }

          ))
        }

      }

      , {

        key:"commit",value:function(e) {

          this.update(this.layers);

          var t=!e.allowover;

          e.isWrap?(t?this._hitCards(e,this.allWrapCards):(this._hitCards(e,this.notallowWrapCards),e.isSnippetCard&&!e.isWrapTable&&e.isDropCap&&this._hitCards(e,this.allowFrameCards)),this.allWrapCards.push(e),t&&this.notallowWrapCards.push(e)):(t?this._hitCards(e,this.allNoWrapCards):this._hitCards(e,this.notallowNowrapCards),this.allNoWrapCards.push(e),t&&this.notallowNowrapCards.push(e))
        }

      }

      , {

        key:"_hitCards",value:function(e,t) {

          var n=this,a=new Fn.a(e.boundary),o=a.width,i=a.height,r=this.innerRect.right,s=void 0,l=!0,p=void 0,u=function(t) {

            var u=t.boundary;

            if(0==u.height)return!1;

            if(t.pos<e.pos&&a.intersect(u)) {

              if(l)a.left=u.right+da,a.right=a.left+o,a.right>r&&(a.init(e.boundary),l=!1,p=(n.innerRect.bottom+n.outerRect.height)/2);

              else {

                if(a.top=u.bottom+da,a.top>p)return a.top=p,a.bottom=a.top+i,!0;

                a.bottom=a.top+i
              }

              return s=!0,!0
            }

          }

;

          do {

            s=!1,t.some(u)
          }

          while(s);

          var c=a.left-e.boundary.left,g=a.top-e.boundary.top;

          0===c&&0===g||e.offset(c,g)
        }

      }

      , {

        key:"innerRect",get:function() {

          var e=this.layers.parent;

          return e.layoutType===S.c.LayoutPage?e.inner_rect:e.layoutType===S.c.Cell?e.cell_page?e.cell_page.rect:e.diagCell&&e.diagCell.pages[0].rect:e.host.layoutType===S.c.SnippetScene?e.viewPage.inner_rect:null
        }

      }

      , {

        key:"outerRect",get:function() {

          var e=this.layers.parent;

          return e.layoutType===S.c.LayoutPage?e.outer_rect:e.layoutType===S.c.Cell?e.rect:e.host.layoutType===S.c.SnippetScene?e.viewPage.outer_rect:null
        }

      }

      ]),e
    }

    (),fa=function() {

      function e(t,n) {

        r()(this,e),this.hostAgent=t,this.parent=n
      }

      return l()(e,[ {

        key:"markPendingCards",value:function(e,t,n) {

          var a=this;

          if(this.layers&&this.layers.layoutCards) {

            un.collectCardsAfterPos(this.layers.layoutCards,n,(function(n) {

              var o=t.hostStatus.enterHostStatus;

              if(!(n.isWrap&&n.pos<o.lookaheadPosOfLayers)&&(a._removeCard(a.layers,n),a.parent._detachShape(e,t,n),n.layouter)) {

                var i=n.layouter.host&&n.layouter.host.layers;

                i&&i.removeCard(n),n.layouter.shapeCache&&delete n.layouter.shapeCache[n.pos]
              }

            }

            ))
          }

        }

      }

      , {

        key:"detachShape",value:function(e,t,n) {

          console.assert(!n.layoutInCell&&e.host.isScene()),n.layouter&&(n.layouter.shapeCache||(n.layouter.shapeCache= {

          }

          ),n.layouter.shapeCache[n.pos]=n),this.layers.removeCard(n),e.host.conflicting=!0
        }

      }

      , {

        key:"markPendingCardsBetween",value:function(e,t,n) {

          var a=this;

          if(this.layers&&this.layers.layoutCards) {

            un.collectCardsBetween(this.layers.layoutCards,n,(function(n) {

              var o=t.hostStatus.enterHostStatus;

              if(!(n.isWrap&&n.pos<o.lookaheadPosOfLayers)&&(a.parent._detachShape(e,t,n),n.layouter)) {

                var i=n.layouter.host&&n.layouter.host.layers;

                i&&i.removeCard(n)
              }

            }

            ))
          }

        }

      }

      , {

        key:"mateOf",value:function(e,t) {

          return!t.layoutInCell&&this.hostAgent.hostUpdater.getTableLevel()
        }

      }

      , {

        key:"makeRelativeInfo",value:function(e,t,n) {

          return new la(n)
        }

      }

      , {

        key:"createAndAdd",value:function(e,t,n) {

          var a=this;

          if(n.layoutType!=rn.c.TableLine)return!1;

          if(n.shapeInfos&&n.shapeInfos.length) {

            if(n.host.layoutType==rn.c.TableLine) {

              var o=t.hostStatus.outerEnterFromTable;

              o.shapeInfo||(o.shapeInfo=[]),o.shapeInfo=o.shapeInfo.concat(n.shapeInfos)
            }

            else {

              var i=this.makeRelativeInfo(e,t,n);

              n.shapeInfos.forEach((function(e) {

                a.parent.add(e,i)
              }

              ))
            }

            delete n.shapeInfos
          }

          if(n.shapeCache) {

            var r=this.makeRelativeInfo(e,t,n);

            for(var s in n.shapeCache) {

              var l=n.shapeCache[s];

              this.parent.add( {

                shape:l
              }

              ,r)
            }

            delete n.shapeCache
          }

          return!0
        }

      }

      , {

        key:"create",value:function(e,t,n,a) {

          if(!this.mateOf(e,n))return null;

          var o=e.hostStatus.enterHostStatus;

          if(!(n.wrapMode!==at.b&&n.pos<o.lookaheadPosOfLayers)) {

            var i=this.parent._getShapeCache(e)[n.pos],r=!1;

            return i?i=ha.resetShapeCard(i,n,null,a,t.line,t.viewPage,t.coorSystem):(i=ha.makeShapeCard(n,null,a,t.line,t.viewPage,t.coorSystem),r=!0),i.layoutInCell=!1, {

              shape:i,isNew:r
            }

          }

        }

      }

      , {

        key:"update",value:function(e,t,n) {

          var a=t.shape,o=t.isNew;

          ha.resetShapeCard(a,a.anchor,n,document,a.outer,n.viewPage,n.coorSystem),a.layouter=n.line;

          var i=this.hostAgent.pageUpdater.getTextboxUpdater(),r=!o&&a.textbox_page&&a.textbox_page.lines.length;

          ha.makesureTextbox(a,i,n,e.dataStatus,r),a.updateInnerBoundary()
        }

      }

      , {

        key:"commit",value:function(e,t,n,a) {

          return!n.shape.layoutInCell&&(e.host.layoutType==rn.c.TableLine?(this._commitToRoot(e,t,n),!0):(this.update(t,n,n.relativeInfo),!1))
        }

      }

      , {

        key:"_commitToRoot",value:function(e,t,n) {

          var a=t.hostStatus.outerEnterFromTable;

          console.assert(a&&a.isInTable);

          var o=n.shape,i=this.parent._getShapeCache(t);

          this._commitCard(this.layers,o),delete i[o.pos],a.shapeInfos||(a.shapeInfos=[]),a.shapeInfos.push(n)
        }

      }

      , {

        key:"_commitCard",value:function(e,t) {

          e.layoutCards||(e.layoutCards=[]),e.layoutCards.push(t)
        }

      }

      , {

        key:"_removeCard",value:function(e,t) {

          var n=e.layoutCards;

          if(!n)return!1;

          var a=n.indexOf(t);

          return a>=0&&(n.splice(a,1),!0)
        }

      }

      , {

        key:"layers",get:function() {

          return this.parent.layers
        }

      }

      ]),e
    }

    (),va=n("5456"),ka=n("d07d"),ma=B.j,Pa=ma(366),ba=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"calcCardRect",value:function(e,t) {

          var n=e.frameProp,a=this.getWidth(e,n,t),o=this.getHeight(e,n),i=this.getLeft(e,t,a),r= {

            vertRel:n.vertAnchor,vertPos:n.vertPos||0
          }

          ,s=this.getTop(t,r,o),l= {

            left:i,top:s,right:i+a,bottom:s+o
          }

;

          e.setRect(l);

          var p= {

          }

;

          p.left=l.left-ma(n.horiSpace||0),p.right=l.right+ma(n.rightSpace||0),p.top=l.top-ma(n.vertSpace||0),p.bottom=l.bottom+ma(n.bottomSpace||0),e.boundary=p
        }

      }

      , {

        key:"adjustCardPos",value:function(e) {

          var t=e.rect.top,n=e.rect.height;

          e.offset(0,-t);

          var a=e.frameProp,o=new sa(e.outer),i= {

            vertRel:a.vertAnchor,vertPos:a.vertPos||0
          }

;

          t=this.getTop(o,i,n),e.offset(0,t)
        }

      }

      , {

        key:"adjustPackByCard",value:function(e) {

          if(!e.isWrapTable&&e.snippetPack) {

            var t=e.snippetPack,n=e.rect.width,a=e.rect.height;

            t.rect.updateBySize(n,a),t.lines.forEach((function(e) {

              e.rect.updateByWidth(n-e.rect.left)
            }

            ))
          }

        }

      }

      , {

        key:"adjustChildCards",value:function(e) {

          var t=e.layers;

          t&&(t.topCards&&t.topCards.forEach((function(e) {

            ha.adjustShapeCardRect(e,e.relativeInfo)
          }

          )),t.bottomCards&&t.bottomCards.forEach((function(e) {

            ha.adjustShapeCardRect(e,e.relativeInfo)
          }

          )))
        }

      }

      , {

        key:"getWidth",value:function(e,t,n) {

          var a=void 0;

          if(n.lastCard)a=n.lastCard.rect.width;

          else if(a=ma(t.width||0),!t.widthRule||"auto"===t.widthRule) {

            var o=e.snippetPack;

            if(!o)return 0;

            if(e.outer.isWrapTable||1===o.lines.length) {

              if(0===(a=o.getTextRect().width))a=ma(181)
            }

            else a=o.packCaps.width
          }

          return a
        }

      }

      , {

        key:"getHeight",value:function(e,t) {

          var n=ma(t.height||0);

          if(!t.heightRule||"auto"===t.heightRule||"atLeast"===t.heightRule) {

            var a=e.snippetPack,o=a&&a.getTextRect().bottom||0;

            n=Math.max(n,o)
          }

          return n
        }

      }

      , {

        key:"getLeft",value:function(e,t,n) {

          var a=void 0,o=e.frameProp;

          if(t.lastCard)a=t.lastCard.rect.left;

          else switch(o.horiAnchor) {

            case pa.e:a=this.calcHoriPos_RelMargin(t,o,n);

            break;

            case pa.g:a=this.calcHoriPos_RelPage(t,o,n);

            break;

            case pa.b:default:a=this.calcHoriPos_RelColumn(t,o,n)
          }

          return t.isInTable()&&(a=Math.min(a,t.pageRect.right-n)),a+=this.offsetRule(e,t),a=Math.max(a,0)
        }

      }

      , {

        key:"getTop",value:function(e,t,n) {

          var a=void 0;

          if(e.lastCard)a=e.pageCoreRect.top;

          else {

            var o=t.vertRel,i=t.vertPos;

            e.pack&&e.pack.layoutType==S.c.CellPage&&o!=ua.g&&o!=ua.c&&(o=ua.f);

            var r=e.textflow.corX;

            switch(o) {

              case ua.f:a=this.calcVertPos_RelPage(i,n,e);

              break;

              case ua.g:a=this.calcVertPos_RelPara(i,n,e),"B2T"===r&&(a-=n);

              break;

              case ua.d:default:a=this.calcVertPos_RelMargin(i,n,e)
            }

          }

          var s=e.getVisiblePageHeight()-n;

          return a=Math.max(Math.min(a,s),0)
        }

      }

      , {

        key:"calcVertPos_RelMargin",value:function(e,t,n) {

          var a=0,o=n.pageCoreRectWithoutHF;

          switch(65535&e) {

            case ka.f:a=o.top;

            break;

            case ka.a:a=o.bottom-t;

            break;

            case ka.b:a=o.top+(o.height-t)/2;

            break;

            case ka.d:a=n.insideIsTop?o.top:o.bottom-t;

            break;

            case ka.e:a=n.insideIsTop?o.bottom-t:o.top;

            break;

            default:a=o.top+(e?ma(e):0)
          }

          return a
        }

      }

      , {

        key:"calcVertPos_RelPage",value:function(e,t,n) {

          var a=0,o=n.pageRect;

          switch(65535&e) {

            case ka.f:a=o.top;

            break;

            case ka.a:a=o.bottom-t;

            break;

            case ka.b:a=o.top+(o.height-t)/2;

            break;

            case ka.d:var i=0,r=n.section.getPageHeader2Top();

            i=n.viewPage.isDecorativePage?Pa:ma(r)/2,a=n.insideIsTop?i:o.height-t-i;

            break;

            case ka.e:var s=0,l=n.section.getPageFooter2Bottom();

            s=n.viewPage.isDecorativePage?Pa:ma(l)/2,a=n.insideIsTop?o.height-t-s:s;

            break;

            default:a=o.top+(e?ma(e):0)
          }

          return a
        }

      }

      , {

        key:"calcVertPos_RelPara",value:function(e,t,n) {

          return n.paragraphRect.top+this.calcVertOffset_RelPara(e)
        }

      }

      , {

        key:"calcVertOffset_RelPara",value:function(e) {

          switch(65535&e) {

            case ka.f:case ka.a:case ka.b:case ka.d:case ka.e:return 0;

            default:return e?ma(e):0
          }

        }

      }

      , {

        key:"calcHoriPos_RelColumn",value:function(e,t,n) {

          var a=0,o=e.textflow,i=o.corX,r=o.corY,s=o.isReverseLine,l=this._transformHoriAlign(t.horiAlign,t.horiPos,!!(e.viewPage.pageNum%2)),p=e.colRect;

          switch(l) {

            case va.d:a=p.left;

            break;

            case va.f:a=p.right-n+this._getHoriOffset(e.line.card);

            break;

            case va.b:a=p.left+(p.width-n)/2;

            break;

            default:a="R2L"==r?p.left-ma(t.horiPos||0):p.left+ma(t.horiPos||0)
          }

          return"T2B"!==i||s||(a-=n),a
        }

      }

      , {

        key:"calcHoriPos_RelPage",value:function(e,t,n) {

          var a=0,o=this._transformHoriAlign(t.horiAlign,t.horiPos,!!(e.viewPage.pageNum%2)),i=e.pageCoreRect,r=e.pageRect;

          switch(o) {

            case va.d:a=i.left>n+ma(t.horiSpace||0)?i.left-n-ma(t.horiSpace||0):r.left;

            break;

            case va.f:a=r.right-i.right>n+ma(t.rightSpace||0)?i.right+ma(t.rightSpace||0):r.right-n+this._getHoriOffset(e.line.card);

            break;

            case va.b:a=(r.width-n)/2;

            break;

            default:a=r.left+ma(t.horiPos||0)
          }

          return a
        }

      }

      , {

        key:"calcHoriPos_RelMargin",value:function(e,t,n) {

          var a=0,o=this._transformHoriAlign(t.horiAlign,t.horiPos,!!(e.viewPage.pageNum%2)),i=e.pageCoreRect;

          switch(o) {

            case va.d:a=i.left;

            break;

            case va.f:a=i.right-n+this._getHoriOffset(e.line.card);

            break;

            case va.b:a=i.left+(i.width-n)/2;

            break;

            default:a=i.left+ma(t.horiPos||0)
          }

          return a
        }

      }

      , {

        key:"_getHoriOffset",value:function(e) {

          return e?e.rightOffset:0
        }

      }

      , {

        key:"_getRightOffset",value:function(e) {

          return e&&e.snippetPack&&e.snippetPack.lines.length&&e.snippetPack.lines[0].rightMargin||0
        }

      }

      , {

        key:"_getLeftOffset",value:function(e) {

          return e&&e.snippetPack&&e.snippetPack.lines.length&&e.snippetPack.lines[0].leftMargin||0
        }

      }

      , {

        key:"_transformHoriAlign",value:function(e,t,n) {

          return void 0===e&&null==t?va.d:void 0!==e?e===va.c?n?va.d:va.f:e===va.e?n?va.f:va.d:e===va.a?this._transformSpecXPos(t):e:void 0
        }

      }

      , {

        key:"calcCardOffset",value:function(e,t,n) {

          var a=0,o=0,i=e.snippetPack;

          if(!i)return e.pageOffset=-a,void(e.rightOffset=o);

          var r=0,s=0,l=e.outer;

          !l.isWrapTable&&1!==i.lines.length||l.isInTable||t.lastCard||(r=this._getLeftOffset(e),s=this._getRightOffset(e));

          var p=e.frameProp;

          if(n&&"T2B"===n.corX&&("R2L"===n.corY&&"NORMAL"===n.chardirect||"R2L"===n.corY&&"TRANSPOSE"===n.chardirect)&&pa.b==p.horiAnchor)a=s;

          else switch(this._transformHoriAlign(p.horiAlign,p.horiPos,!!(t.viewPage.pageNum%2))) {

            case va.f:a=s,o=s;

            break;

            case va.b:a=null==p.dxaWidth||0==p.dxaWidth?0:-r/2;

            break;

            case va.d:default:a=-r
          }

          e.pageOffset=a,e.rightOffset=o
        }

      }

      , {

        key:"offsetRule",value:function(e,t) {

          if(!e.pageOffset)return 0;

          var n=e.pageOffset,a=e.frameProp;

          switch(this._transformHoriAlign(a.horiAlign,a.horiPos,!!(t.viewPage.pageNum%2))) {

            case va.a:case va.d:break;

            case va.b:case va.f:default:n=0
          }

          return n
        }

      }

      , {

        key:"_transformSpecXPos",value:function(e) {

          if(null==e)return va.a;

          switch(e) {

            case va.i:return va.d;

            case va.g:return va.b;

            case va.k:return va.f;

            case va.h:return va.c;

            case va.j:return va.e;

            default:return va.a
          }

        }

      }

      ]),e
    }

    (),Ta=function(e) {

      function t() {

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).apply(this,arguments))
      }

      return re()(t,e),l()(t,[ {

        key:"create",value:function(e,t,n) {

          var a=this._getShapeCache(t.packStatus),o=t.dataStatus,i=o.data.doc.getEmbedDrawing(n).anchor;

          if(i&&null!=i.shapeId) {

            var r=i.shapeId,s=e.viewPage&&e.viewPage.embed_shape_map,l=s&&s[r]||a[r]||null;

            return l?(l=oa.reuseEmbedCard(l,i,o,e,t.pageUpdater)).startFetchingImg():(l=oa.makeEmbedCard(i,o,e,t.pageUpdater),a[r]=l),l
          }

          console.error("[EMBED SHAPE] Get Anchor ShapeId Error")
        }

      }

      , {

        key:"reuse",value:function(e,t,n) {

          return oa.reuseEmbedCard(n,n.anchor,t.dataStatus,e,t.pageUpdater)
        }

      }

      ]),t
    }

    (cn),xa=function(e) {

      function t(e) {

        r()(this,t);

        var n=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this,e));

        return n.snippetCards=[],n.notAllowoverPolicy=new ya,n.notLayoutInCellPolicy=new fa(e,n),n
      }

      return re()(t,e),l()(t,[ {

        key:"markPendingCards",value:function(e,t,n) {

          var a=this;

          if(this.layers) {

            var o=this.layers;

            un.collectCardsAfterPos(o.topCards,n,(function(n) {

              n.isWrap&&n.pos<t.hostStatus.lookaheadPosOfLayers||(n.layoutInCell?a._detachShape(e,t,n):a.notLayoutInCellPolicy.detachShape(e,t,n))
            }

            )),un.collectCardsAfterPos(o.bottomCards,n,(function(n) {

              n.layoutInCell?a._detachShape(e,t,n):a.notLayoutInCellPolicy.detachShape(e,t,n)
            }

            )),un.collectCardsAfterPos(o.textframes,n,(function(n) {

              n.isWrap&&n.pos<t.hostStatus.lookaheadPosOfLayers||a._detachShape(e,t,n)
            }

            )),this.notLayoutInCellPolicy.markPendingCards(e,t,n)
          }

        }

      }

      , {

        key:"_createAndAdd",value:function(e,t,n) {

          var a=this;

          if(n.layoutType!=rn.c.TextLine)return!1;

          var o=n.range,i=t.dataStatus.document,r=this.makeRelativeInfo(e,t,n);

          i.anchors.rangeClass.forEachHintInRange(o.pos,o.pos+o.len,(function(e) {

            var n=e._node;

            if(n.wrapMode!==at.a&&(window.APP.typoMode!==pn.a.MODE_MOBILE&&window.APP.typoMode!==pn.a.MODE_WEB||!n.shapeData.isInk)) {

              var s=t.dataStatus.makeGlyphAt(n.pos),l=s.glyphGroup.isHidden()||s.glyphGroup.isRevisionHidden();

              if(s.free(),n.shapeData&&!n.shapeData.hide&&!l) {

                var p=null;

                if(p=a.notLayoutInCellPolicy.mateOf(t,n)?a.notLayoutInCellPolicy.create(t,r,n,i):a.create(t,r,n,i)) {

                  var u=t.hostStatus.disableWrapPos;

                  u&&p.shape.isWrap&&(p.shape.pos>=u||o.pos<u&&o.pos+o.len>=u)&&(p.shape.disableWrap=!0),a.add(p,r)
                }

              }

            }

          }

          ),d.b.strictIntersectTest)
        }

      }

      , {

        key:"createAndAdd",value:function(e,t,n) {

          this._createAndAdd(e,t,n),this.notLayoutInCellPolicy.createAndAdd(e,t,n)
        }

      }

      , {

        key:"reset",value:function(e) {

          e!==this.pack&&(this.pack=e,e&&(this.layers=e.host.selectLayersByPack(e)),this.notAllowoverPolicy.init(this.layers),this.shapeInfos=[],this.snippetCards=[])
        }

      }

      , {

        key:"makeRelativeInfo",value:function(e,t,n) {

          return new sa(n)
        }

      }

      , {

        key:"create",value:function(e,t,n,a) {

          if(!(n.wrapMode!==at.b&&n.pos<e.hostStatus.lookaheadPosOfLayers)) {

            var o=this.notLayoutInCellPolicy.create(e,t,n,a);

            if(o)return o;

            var i=this._getShapeCache(e)[n.pos],r=!1;

            i?i=ha.resetShapeCard(i,n,null,a,t.line,t.viewPage,t.coorSystem):(i=ha.makeShapeCard(n,t,a,t.line,t.viewPage,t.coorSystem),r=!0);

            var s=this.hostAgent.pageUpdater.getTextboxUpdater();

            return ha.makesureTextbox(i,s,t,e.dataStatus,!r),i.updateInnerBoundary(), {

              shape:i,isNew:r
            }

          }

        }

      }

      , {

        key:"needCommit",value:function(e,t) {

          return this.shapeInfos.length>0
        }

      }

      , {

        key:"commit",value:function(e,t) {

          var n=this;

          (this.shapeInfos.length>0||this.snippetCards.length>0)&&!this.layers&&this._createLayers(e,t);

          var a=[];

          return this._commitShapes(e,t,(function(e) {

            e.shape.isWrap&&a.push(e.shape)
          }

          )),this._commitSnippets(e,t,(function(o) {

            a.push(o),n.onCommitSnippet&&n.onCommitSnippet(e,t,o)
          }

          )),a.sort((function(e,t) {

            return e.pos-t.pos
          }

          )),this.afterCommit(e,t,a)
        }

      }

      , {

        key:"afterCommit",value:function(e,t,n) {

          var a=t.hostStatus.host,o=a.mainpages||[e],i=[];

          return o.forEach((function(t) {

            t.isBalanced&&t.section&&t.section.end<=e.section.begin||i.push(t)
          }

          )),this.intersectByWraps(a,i,n)
        }

      }

      , {

        key:"addSnippet",value:function(e,t,n) {

          n.range.begin<t.hostStatus.lookaheadPosOfLayers||this.snippetCards.push(n.card)
        }

      }

      , {

        key:"revert",value:function(e,t,n) {

          var a=this;

          if(this.layers) {

            var o=[],i=t.hostStatus.lookaheadPosOfLayers,r=[];

            un.collectCardsAfterPos(this.layers.topCards,n,(function(n) {

              r.push(n),n.isWrap?n.pos>=i&&(a._detachShape(e,t,n),o.push(n)):a._detachShape(e,t,n)
            }

            )),un.collectCardsAfterPos(this.layers.bottomCards,n,(function(n) {

              r.push(n),a._detachShape(e,t,n)
            }

            )),un.collectCardsAfterPos(this.layers.textframes,n,(function(n) {

              n.pos>=i&&(a._detachShape(e,t,n),o.push(n))
            }

            ));

            var s=this.afterRevert(e,t,n,o.sort((function(e,t) {

              return e.pos-t.pos
            }

            )));

            return s&&(s.shapeCards=r),s
          }

        }

      }

      , {

        key:"afterRevert",value:function(e,t,n,a) {

          var o=t.hostStatus.host,i=o.mainpages||[e],r=null;

          if(a.length&&o.rollbacks) {

            for(var s=o.rollbacks.length-1;

            s>=0;

            --s) {

              var l=o.rollbacks[s];

              if(l.begin<=a[0].pos&&l.end>a[0].pos) {

                r=l;

                break
              }

            }

            if(r&&!(r.begin>n)) {

              var p=this.intersectByRange(o,i, {

                begin:r.begin,end:n
              }

              );

              if(p.wraps=a,!p.packs.length) {

                var u=e.lines.length-1;

                p.packs.push( {

                  pack:e,lineRange: {

                    begin:u,end:u+1
                  }

                }

                )
              }

              return p
            }

          }

        }

      }

      , {

        key:"intersectByRange",value:function(e,t,n) {

          var a=this,o= {

            host:e,packs:[]
          }

;

          return t.forEach((function(e) {

            var t=a.intersectPackByRange(e,n);

            if(t) {

              var i=e.lines[t.begin].range.begin,r=e.lines[t.end-1].range.end;

              o.packs.push( {

                pack:e,lineRange:t,range: {

                  begin:i,end:r
                }

              }

              )
            }

          }

          )),o
        }

      }

      , {

        key:"intersectByWraps",value:function(e,t,n) {

          var a=this,o= {

            host:e,packs:[],wraps:n
          }

;

          return t.forEach((function(t) {

            var i=a.intersectPackByCards(t,e,n);

            if(i) {

              var r=t.lines[i.begin].range.begin,s=t.lines[i.end-1].range.end;

              o.packs.push( {

                pack:t,lineRange:i,range: {

                  begin:r,end:s
                }

              }

              )
            }

          }

          )),o
        }

      }

      , {

        key:"_commitShapes",value:function(e,t,n) {

          var a=this;

          this.shapeInfos.forEach((function(o) {

            var i=o.shape,r=o.relativeInfo;

            if(!a.notLayoutInCellPolicy.commit(e,t,o,n)) {

              var s=i.rect,l=s.top,p=s.left,u=s.right,c=s.bottom;

              o.oldRect= {

                top:l,left:p,right:u,bottom:c
              }

              ,ha.adjustShapeCardRect(i,r),a.notAllowoverPolicy.commit(i),a._attachShape(e,t,i),e.host.conflicting=!0,(o.isNew||l!==i.rect.top||p!==i.rect.left)&&(o.isChanged=!0),n&&n(o),i.renderInfo&&(i.renderInfo.moved=!0)
            }

          }

          )),this.shapeInfos=[]
        }

      }

      , {

        key:"_commitSnippets",value:function(e,t,n) {

          var a=this;

          this.snippetCards.forEach((function(o) {

            k("[typo]    Commit snippet card("+o.begin+", "+o.end+") at page("+o.viewPage.layout_index+")"),a.notAllowoverPolicy.commit(o),a._attachShape(e,t,o),e.host.conflicting=!0,n&&n(o)
          }

          )),this.snippetCards=[]
        }

      }

      , {

        key:"_createLayers",value:function(e,t) {

          if(!this.layers) {

            var n=this.hostAgent.hostUpdater.updaterFactory;

            this.layers=t.hostStatus.host.createLayersByPack(e,n),this.notAllowoverPolicy.init(this.layers)
          }

          return this.layers
        }

      }

      , {

        key:"intersectPackByRange",value:function(e,t) {

          var n=void 0,a=void 0,o=!1;

          if(e.lines.some((function(e,i) {

            if(d.b.strictIntersectTest(e.range,t))void 0===n?(n=i,a=i+1):a=i+1,o=!0;

            else if(n)return!0
          }

          )),o)return {

            begin:n,end:a
          }

        }

      }

      , {

        key:"intersectPackByCards",value:function(e,t,n,a,o) {

          var i=this,r=a;

          return n.forEach((function(n) {

            r=i.intersectPackByCard(e,t,n,r,o)
          }

          )),r
        }

      }

      , {

        key:"intersectPackByCard",value:function(e,t,n,a,o) {

          var i=ot.a.getMatrixLocal2Parent(e,e.parent),r=i.clone().invert(),s=ot.a.transformRect(r,n.getWrapBoundary());

          if(!s.intersect(e.rect))return a;

          ot.a.transformMatrix2Local(i,e),s=ot.a.transformRect(i.invert(),n.boundary),Math.abs(s.height-0)<=Number.EPSILON&&n.anchor&&n.anchor.wrapMode===at.f||(s.top+=.1);

          var l=null,p=null;

          a&&(l=a.begin,p=a.end);

          var u=[];

          u=u.concat(e.lines);

          var c=null!==l?l:u.length,g=this.hostAgent.getUsableWidthOfPack(e),h=function(e,t) {

            var n=t.rect.top-t.border.before_width-t.before_space,a=t.rect.bottom+t.border.after_width+t.after_space,o=e.wrap_mode;

            if(o==at.f) {

              if(n<=s.bottom&&a>s.top&&(s.top!==s.bottom||!e.anchor.allowover||e.anchor.zorder))return!0
            }

            else {

              if(o==at.d||o===at.e) {

                if(t.layoutType==rn.c.TableLine)return s.intersect( {

                  left:0,right:g,top:n,bottom:n+1
                }

                );

                if(t.layoutType==rn.c.TextLine) {

                  var i=Math.max(t.rect.top,t.rect.top+t.baseline-t.ascent),r=Math.max(i,i+t.textHeight);

                  return t.isControlLine?s.intersect( {

                    left:0,right:g,top:n,bottom:n+Math.min(Object(B.j)(2),r-i)
                  }

                  ):s.intersect( {

                    left:0,right:g,top:i,bottom:r
                  }

                  )
                }

                return s.intersect( {

                  left:0,right:g,top:n,bottom:a
                }

                )
              }

              if(s.intersect( {

                left:0,right:g,top:n,bottom:a
              }

              ))return!0
            }

            return!1
          }

;

          if(1===o||!o)for(var d=0;

          d<c;

          d++)if(h(n,u[d])) {

            l=d;

            break
          }

          if(2===o||!o) {

            c=p||0;

            for(var y=u.length-1;

            y>=c;

            y--)if(h(n,u[y])) {

              p=y+1;

              break
            }

          }

          return null===l&&null===p?null: {

            begin:l,end:p
          }

        }

      }

      , {

        key:"onCommitSnippet",value:function(e,t,n) {

          ba.adjustChildCards(n)
        }

      }

      ]),t
    }

    (gn),Sa=n("356e"),_a=0,wa=1,Ca=2,La=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,[ {

        key:"onParaDone",value:function(e,t) {

          if(!t.dataStatus.isPapxBegin)return U.c.Pass;

          if(this.initParaBreak(t.dataStatus.pos,t),!t.paraBreak.pageBreakBefore)return U.c.Pass;

          var n=!1,a=t.dataStatus.makeGlyphAt(t.dataStatus.pos-1),o=t.updatingLineStatus;

          if(o&&!o.bForceRenderLine&&(!a||a&&a.charCode==z.l)&&(n=!0),e.lines.length>0) {

            n=!1;

            for(var i=0;

            i<e.lines.length;

            ++i) {

              var r=e.lines[i];

              if(!r.isAllHiddenLine&&!r.isRepeatHeaderRow) {

                n=!0;

                break
              }

            }

          }

          return n&&(t.lookaheadPosForPack=t.dataStatus.pos),n?U.c.PackBroken:U.c.Pass
        }

      }

      , {

        key:"onUpdatingLineAccepted",value:function(e,t) {

          return U.c.Pass
        }

      }

      , {

        key:"onUpdatingLineRejected",value:function(e,t) {

          return t.nextToParaLastLine=this.isParaLastLine(t.updatingLine,t),U.c.Pass
        }

      }

      , {

        key:"dealDrawingSplitRule",value:function(e,t) {

          var n=void 0,a=e.lines[e.lines.length-1],o=this.calcSplitPos(e,t),i=o.splitType,r=o.posY;

          if(i==Ca) {

            if(this.isParaLastLine(a,t))return;

            var s=this.dealKeepTogether(e,t,e.lines.length-1);

            if((n=s&&s.reflowLineKeepTogether)&&s.index<0) {

              if(a===n)return;

              n=null;

              for(var l=0;

;

              ) {

                var p=e.lines[l].rect.bottom;

                if(++l>=e.lines.length)break;

                if(e.lines[l].rect.top!=p) {

                  n=e.lines[l];

                  break
                }

              }

            }

            n&&(t.updatingLineTop=r)
          }

          else if(i==wa&&!a.is_para_first) {

            var u=this.dealKeepTogether(e,t,e.lines.length-2);

            if((n=u.reflowLineKeepTogether)&&u.index<0)return t.updatingLineTop=r,a;

            t.updatingLineTop=a.rect.top
          }

          return n
        }

      }

      , {

        key:"calcSplitPos",value:function(e,t) {

          var n=e.lines[e.lines.length-1],a=e.host.layers,o=this.getMetrixLocal2Parent(n,e.parent),i=this.translate(o, {

            left:n.rect.left,right:n.rect.right,top:n.rect.top,bottom:n.rect.bottom
          }

          ),r=[];

          a&&a.collectWrapCardsByRect(i).forEach((function(e) {

            r.push(e)
          }

          ));

          var s=_a,l=n.rect.top;

          if(!r.length)return {

            splitType:s,posY:l
          }

;

          for(var p=Number.MAX_SAFE_INTEGER,u=Number.MIN_SAFE_INTEGER,c=!1,g=!1,h=0;

          h<r.length;

          ++h) {

            var d=r[h].boundaryRect;

            c=i.top<d.top&&i.bottom>=d.top,g=i.top<d.bottom&&i.bottom>=d.bottom,p=p>d.top?d.top:p,u=u<d.bottom?d.bottom:u
          }

          return p-=e.rect.top-1,u-=e.rect.top-1,c&&(s=wa,l=p),g&&(s=Ca,l=u), {

            splitType:s,posY:l
          }

        }

      }

      , {

        key:"translate",value:function(e,t) {

          var n=e.transformPoint(t.left,t.top),a=e.transformPoint(t.right,t.bottom);

          return O.a.initByRawRect( {

            left:n.x,top:n.y,right:a.x,bottom:a.y
          }

          )
        }

      }

      , {

        key:"getMetrixLocal2Parent",value:function(e,t) {

          for(var n=new Sa.a.Matrix2D,a=e.parent;

          a!==t;

          )n.translate(a.rect.left,a.rect.top),a=a.parent;

          return n
        }

      }

      , {

        key:"isParaLastLine",value:function(e,t) {

          return t.dataStatus.final.getPapx(e.range.begin).end==e.range.end
        }

      }

      , {

        key:"onPackBroken",value:function(e,t) {

          if(e.lines.length<=0||t.dataStatus.isDataEnd||t.packBreakBefore)return U.c.Pass;

          if(this.initParaBreak(e.lines[e.lines.length-1].range.begin,t),!(t.paraBreak.widowControl||t.paraBreak.keepLines||t.paraBreak.keepNext))return U.c.Pass;

          var n=void 0,a=this.dealOrphanLine(e,t),o=a.reflowLineWidow?e.lines.indexOf(a.reflowLineWidow)-1:e.lines.length-1;

          a&&a.reflowLineWidow&&(t.hostStatus.balanceStatus||a.index>0)&&(n=a.reflowLineWidow);

          var i=void 0;

          do {

            var r=this.dealKeepWithNext(e,t,o);

            o=r&&r.reflowLineKeepWithNext?e.lines.indexOf(r.reflowLineKeepWithNext)-1:o;

            var s=this.dealKeepTogether(e,t,o);

            o=s&&s.reflowLineKeepTogether?e.lines.indexOf(s.reflowLineKeepTogether)-1:o,i=null,s&&s.reflowLineKeepTogether?(t.hostStatus.balanceStatus||s.index>0)&&(i=s.reflowLineKeepTogether,e.isBrokenByKeepLines=!0):i=r&&r.reflowLineKeepWithNext&&r.index>0?r.reflowLineKeepWithNext:null,i&&(n=i)
          }

          while(i&&o>0);

          return n?this.reflowToLine(n,e,t):U.c.Pass
        }

      }

      , {

        key:"initParaBreak",value:function(e,t) {

          var n=t.dataStatus.final.getPapx(e).prop,a= {

          }

;

          a.widowControl=n.getPropVal("widow_control"),a.keepNext=n.getPropVal("keep_next"),a.keepLines=n.getPropVal("keep_lines"),a.pageBreakBefore=n.getPropVal("page_break_before"),t.paraBreak=a
        }

      }

      , {

        key:"reflowToLine",value:function(e,t,n) {

          return n.packUpdater.revertCommitedLine(t,n,e)
        }

      }

      , {

        key:"dealOrphanLine",value:function(e,t) {

          var n=void 0,a=e.lines.length-1;

          if(t.paraBreak.widowControl) {

            var o=e.lines[a],i=this.isParaLastLine(o,t),r=o.layoutType==S.c.TableLine;

            !o||o.sublines||i||o.isPackBroken||r||o.isWrapTable||o.isSnippetLine||!o.is_para_first&&!t.nextToParaLastLine||(n=o,--a,(o=e.lines[a])&&!n.is_para_first&&!o.sublines&&o.is_para_first&&(n=o))
          }

          return {

            reflowLineWidow:n,index:a
          }

        }

      }

      , {

        key:"dealKeepWithNext",value:function(e,t,n) {

          var a=void 0,o=void 0,i=!1,r=n;

          do {

            if(r<0)return;

            i=!1;

            var s=e.lines[r],l=this.isParaLastLine(s,t),p=s.layoutType==S.c.TableLine;

            if(this.initParaBreak(s.range.begin,t),!s||s.isPackBroken||!t.paraBreak.keepNext&&!s.isKeepWithNext||!l&&!p||p&&s.host.isWrapTable)break;

            for(;

            s;

            ) {

              if(s.is_para_first) {

                a=s,o=r,i=!0,s=--r>=0?e.lines[r]:null;

                break
              }

              s=--r>=0?e.lines[r]:null
            }

            if(!s) {

              a=null;

              break
            }

          }

          while(i);

          return {

            reflowLineKeepWithNext:a,index:o
          }

        }

      }

      , {

        key:"dealKeepTogether",value:function(e,t,n) {

          var a=void 0,o=n,i=e.lines[o];

          if(!(o<0)) {

            this.initParaBreak(i.range.begin,t);

            var r=this.isParaLastLine(i,t),s=i.layoutType==S.c.TableLine;

            if(i&&!i.isPackBroken&&!i.isWrapTable&&!s&&t.paraBreak.keepLines&&!r)for(;

            i;

            ) {

              if(i.is_para_first) {

                a=i,i=--o>=0?e.lines[o]:null;

                break
              }

              i=--o>=0?e.lines[o]:null
            }

            return {

              reflowLineKeepTogether:a,index:o
            }

          }

        }

      }

      ]),e
    }

    (),Ia=n("43f1"),Ba=n("5209"),Oa=function() {

      function e(t) {

        r()(this,e),this.hostAgent=t,this.viewUpdater=this.hostAgent.hostUpdater.pageUpdater.viewUpdater,this.document=this.viewUpdater.data.doc
      }

      return l()(e,[ {

        key:"reset",value:function(e) {

          this.pack=e,this.mainPack=e
        }

      }

      , {

        key:"dropWithLine",value:function(e,t) {

          if(this.pack.layoutType===rn.c.CellPage) {

            var n=this.pack.parent.parent;

            if(n.anchorOfFootnotes) {

              var a=n.anchorOfFootnotes.findIndex((function(t) {

                return t.line===e
              }

              ));

              a>=0&&n.anchorOfFootnotes.splice(a,1)
            }

          }

          else if(this.pack instanceof In.c) {

            var o=this.pack.parent.anchorOfFootnotes;

            if(o) {

              var i=o.findIndex((function(t) {

                return t.line===e
              }

              ));

              i>=0&&o.splice(i,1)
            }

          }

          var r=this.getMainPage(this.pack);

          if(r&&r.footnotes) {

            var s=e.range,l=s.pos,p=s.len,u=l+p,c=r.footnotes,g=[];

            c.notes.forEach((function(e) {

              if(e.ref) {

                var t=e.ref,n=t.begin,a=t.end;

                n>=u||a<=l||g.push(e)
              }

            }

            ));

            var h=c.settled;

            if(h&&h.length)for(var d=h.length-1;

            d>=0;

            --d) {

              var y=h[d];

              y.pos>=l&&y.pos<u&&h.splice(d,1)
            }

            g.length&&this.viewUpdater.noteUpdater.dropNotes(g,c)
          }

        }

      }

      , {

        key:"commitFootnotes",value:function(e,t) {

          var n=this.viewUpdater.noteUpdater;

          if(e.footnotes&&n) {

            var a=e.footnotes;

            if(0===a.notes.length)return n.killNotes(a,e),void delete e.footnotes;

            var o=e.textflow,i=o.corX,r=o.isReverseLine;

            n.clearPending(a),n.adjustNotes(a,o);

            var s=e.section.getFootnotePr(),l=s&&s.location||Ia.g;

            if(l===Ia.f&&(t.footnotesBelowText=!0),"T2B"!==i||r)if("B2T"===i||r) {

              var p=a.rect.left,u=0;

              if(l===Ia.g)u=Math.max(e.rect.width-a.rect.width,0);

              else if(e.lines&&e.lines.length) {

                u=e.lines[e.lines.length-1].rect.bottom
              }

              u!==p&&(a.rect.updateByOrigin(u),a.renderInfo&&(a.renderInfo.moved=!0)),a.coororigin_pos2parent.x=a.rect.left
            }

            else {

              var c=a.rect.top,g=0;

              if(l===Ia.g)g=Math.max(e.rect.height-a.rect.height,0);

              else if(e.lines&&e.lines.length) {

                g=e.lines[e.lines.length-1].rect.bottom
              }

              g!==c&&(a.rect.updateByOrigin(null,g),a.renderInfo&&(a.renderInfo.moved=!0),a.coororigin_pos2parent.y=g)
            }

            else {

              var h=a.rect.right,d=e.rect.width,y=d;

              if(l===Ia.g)y=Math.min(d,d-(d-a.rect.width));

              else if(e.lines&&e.lines.length) {

                y=d-e.lines[e.lines.length-1].rect.bottom
              }

              y!==h&&(a.rect.updateByOrigin(y-a.rect.width),a.renderInfo&&(a.renderInfo.moved=!0)),a.coororigin_pos2parent.x=a.rect.left
            }

          }

        }

      }

      , {

        key:"commitEndnotes",value:function(e) {

          var t=this.viewUpdater.noteUpdater,n=e.endnotes;

          if(0===n.notes.length)return t.killNotes(n,e),void delete e.endnotes;

          var a=e.textflow,o=a.corX,i=a.isReverseLine;

          t.adjustNotes(n,a);

          var r=e.section.getFootnotePr(),s=(r&&r.location||Ia.g)!==Ia.g&&e.footnotes;

          if("T2B"!==o||i)if("B2T"===o||i) {

            var l=n.rect.left,p=0;

            if(s)p=s.rect.right;

            else if(e.lines&&e.lines.length) {

              p=e.lines[e.lines.length-1].rect.bottom
            }

            p!==l&&(n.rect.updateByOrigin(p),n.renderInfo&&(n.renderInfo.moved=!0)),n.coororigin_pos2parent.x=n.rect.left
          }

          else {

            var u=n.rect.top,c=0;

            if(s)c=s.rect.bottom;

            else if(e.lines&&e.lines.length) {

              c=e.lines[e.lines.length-1].rect.bottom
            }

            e.backupInfo.oldRect.top!==e.rect.top&&n.renderInfo&&(n.renderInfo.moved=!0),c!==u&&(n.rect.updateByOrigin(null,c),n.renderInfo&&(n.renderInfo.moved=!0),n.coororigin_pos2parent.y=c)
          }

          else {

            var g=n.rect.right,h=e.rect.width,d=e.rect.width;

            if(s)d=s.rect.left;

            else if(e.lines&&e.lines.length) {

              d=h-e.lines[e.lines.length-1].rect.bottom
            }

            d!==g&&(n.rect.updateByOrigin(d-n.rect.width),n.renderInfo&&(n.renderInfo.moved=!0)),n.coororigin_pos2parent.x=n.rect.left
          }

        }

      }

      , {

        key:"onCommitTextLine",value:function(e,t,n) {

          if(n.layoutType!==rn.c.TextLine)return U.c.Pass;

          var a=n.range,o=this.document.footnotes.getNotes( {

            begin:a.pos,end:a.pos+a.len
          }

          );

          if(o.length) {

            var i=e,r=e.textflow,s=["T2B","B2T"].includes(r.corX);

            n.hasFootnotes=!0;

            var l=this._ensureFootnotes(i),p=(s?i.rect.width:i.rect.height)-(n.rect.bottom+(n.after_space||0)),u=this.viewUpdater.noteUpdater.update(o,l,t,p,r).hasNotFlowAny,c=i.lines.indexOf(n);

            if(u&&(c>0||l.prevSettled&&l.prevSettled.length)) {

              s?l.rect.updateByWidth(i.rect.width-n.rect.top):l.rect.updateByHeight(i.rect.height-n.rect.top);

              var g=t.packUpdater.revertCommitedLine(e,t,n);

              return g==U.c.Pass?U.c.PackBroken:g
            }

          }

          return U.c.Pass
        }

      }

      , {

        key:"onCollectTextLineForCell",value:function(e,t) {

          if(e.layoutType===rn.c.TextLine) {

            var n=e.range,a=this.document.footnotes.getNotes( {

              begin:n.pos,end:n.pos+n.len
            }

            );

            a.length&&(t.anchorOfFootnotes||(t.anchorOfFootnotes=[]),t.anchorOfFootnotes.find((function(t) {

              return t.line===e
            }

            ))||t.anchorOfFootnotes.push( {

              line:e,footnotes:a
            }

            ))
          }

        }

      }

      , {

        key:"onCollectTextlineForTextframe",value:function(e,t) {

          if(e.layoutType===rn.c.TextLine) {

            var n=e.range,a=this.document.footnotes.getNotes( {

              begin:n.pos,end:n.pos+n.len
            }

            );

            a.length&&(t.anchorOfFootnotes||(t.anchorOfFootnotes=[]),t.anchorOfFootnotes.find((function(t) {

              return t.line===e
            }

            ))||t.anchorOfFootnotes.push( {

              line:e,footnotes:a
            }

            ))
          }

        }

      }

      , {

        key:"onCollectFootnotesForTransposeAndDiagonals",value:function(e,t,n) {

          var a=this.document.footnotes.getNotes( {

            begin:e,end:t
          }

          );

          a.length&&(n.anchorOfFootnotes||(n.anchorOfFootnotes=[]),a.forEach((function(e) {

            n.anchorOfFootnotes.find((function(t) {

              return t.footnotes.includes(e)
            }

            ))||n.anchorOfFootnotes.push( {

              footnotes:[e]
            }

            )
          }

          )))
        }

      }

      , {

        key:"onCommitTextLineForTable",value:function(e,t,n) {

          var a=n.anchorOfFootnotes;

          if(!n.isRepeatHeaderRow&&a&&a.length) {

            for(var o=this.getMainPage(e),i=this._ensureFootnotes(o),r=this.viewUpdater.noteUpdater,s=a.find((function(e) {

              var t=e.line;

              if(!t)return!0;

              var n=t.parent.parent;

              return!(!n.isTranspose&&!n.diagCell)||void 0
            }

            )),l=s?this.orderNotesByPos(a):this.orderNotesByAnchor(a),p=!1,u=n.rect.top,c=n.parent,g=!1;

            c&&c!==o;

            ) {

              if(u+=c.rect.top,c.layoutType===rn.c.SnippetScene) {

                u=c.outer.rect.top,g=!0;

                break
              }

              c=c.parent
            }

            var h=o.textflow,d=(["T2B","B2T"].includes(h.corX)?o.rect.width:o.rect.height)-u-(s&&e.lines[0]===n?n.rect.height:0);

            if(s)for(var y=0;

            y<a.length;

            )a[y].line?++y:a.splice(y,1);

            return l.some((function(e,n) {

              var a=e.top,o=e.bottom,l=e.notes;

              return p=r.update(l,i,t,d-(s||g?0:0===n?o:a),h).hasBrokenNote
            }

            )),p
          }

        }

      }

      , {

        key:"onCommitSnippetLine",value:function(e,t,n,a) {

          var o=t.anchorOfFootnotes;

          if(o&&o.length) {

            var i=this.getMainPage(n),r=this._ensureFootnotes(i),s=this.viewUpdater.noteUpdater,l=this.orderNotesByPos(o),p=!1,u=i.textflow,c=(["T2B","B2T"].includes(u.corX)?i.rect.width:i.rect.height)-e.rect.top;

            return l.some((function(e,t) {

              e.top,e.bottom;

              var n=e.notes;

              return p=s.update(n,r,a,c-0,u).hasBrokenNote
            }

            )),p
          }

        }

      }

      , {

        key:"orderNotesByPos",value:function(e) {

          var t=[];

          return e.forEach((function(e) {

            var n=e.footnotes;

            t=t.concat(n)
          }

          )),[ {

            notes:t.sort((function(e,t) {

              return e.pos-t.pos
            }

            ))
          }

          ]
        }

      }

      , {

        key:"orderNotesByAnchor",value:function(e) {

          var t=[];

          return e.forEach((function(e) {

            var n=e.line,a=e.footnotes,o=n.parent,i=o.parent,r=n.rect.top+(i.rect.height-o.rect.height),s=r+n.rect.height,l=t.find((function(e) {

              return!(r>e.bottom||s<e.top)
            }

            ));

            if(l)return l.top=Math.min(l.top,r),l.bottom=Math.max(l.bottom,s),void(l.notes=l.notes.concat(a));

            t.push( {

              top:r,bottom:s,notes:[].concat(h()(a))
            }

            )
          }

          )),t.sort((function(e,t) {

            return e.top-t.top
          }

          ))
        }

      }

      , {

        key:"getMainPage",value:function(e) {

          for(var t=e;

          t&&t.layoutType!==rn.c.MainPage;

          )t=t.parent||t.outer;

          return t
        }

      }

      , {

        key:"onEnterPack",value:function(e,t,n) {

          var a=this.viewUpdater.noteUpdater;

          if(e.footnotes&&a.clearPending(e.footnotes),t&&t.footnotes&&t.footnotes.settled&&0!==t.footnotes.settled.length) {

            var o=t.footnotes.settled,i=e.textflow,r=this._ensureFootnotes(e);

            if(r.prevSettled) {

              var s=[];

              r.prevSettled.forEach((function(e) {

                o.indexOf(e)<0&&s.push(e)
              }

              )),s.length&&a.clearSettledNotes(s,r,i)
            }

            r.prevSettled=[].concat(h()(o));

            var l=["T2B","B2T"].includes(i.corX);

            a.update(o,r,n,l?e.rect.width:e.rect.height,i)
          }

          else e.footnotes&&e.footnotes.prevSettled&&e.footnotes.prevSettled.length&&(a.clearSettledNotes(e.footnotes.prevSettled,e.footnotes,e.textflow),delete e.footnotes.prevSettled,e.footnotes.notes.length||e.footnotes.pendingNotes||(a.killNotes(e.footnotes,e),delete e.footnotes))
        }

      }

      , {

        key:"onLeavePack",value:function(e,t,n) {

          this.commitFootnotes(e,n),this.updateEndnotes(e,t,n)
        }

      }

      , {

        key:"collectEndnotes",value:function(e) {

          for(var t=this.document.sections.getSection(e),n=t.getPrevNode();

          n&&!n.isTree();

          ) {

            var a=n.getEndnotePr();

            if((a&&void 0!==a.location?a.location:Ia.a)===Ia.b)break;

            n=n.getPrevNode()
          }

          var o=n&&!n.isTree()?n.pos+1:0;

          return this.document.endnotes.getNotes( {

            begin:o,end:t.pos
          }

          )
        }

      }

      , {

        key:"updateEndnotes",value:function(e,t,n) {

          var a=this.viewUpdater.noteUpdater,o=void 0,i=t&&t.endnotes&&t.endnotes.settled,r=e.section.getEndnotePr(),s=r&&r.location;

          if(i)o=[].concat(h()(i));

          else {

            var l=e.calcBrokenInfo();

            if(!l.brokenLines&&l.lastUnbrokenLine) {

              var p=l.lastUnbrokenLine.range.end;

              if(p>=e.section.pos&&(void 0===s&&(s=Ia.a),p===this.document.getMainTextLength()||s===Ia.b)) {

                for(var u=e.section.getPrevNode();

                u&&!u.isTree();

                ) {

                  var c=u.getEndnotePr(),g=c&&c.location;

                  if(void 0===g&&(g=Ia.a),g===Ia.b)break;

                  u=u.getPrevNode()
                }

                var d=u&&!u.isTree()?u.pos+1:0;

                o=this.document.endnotes.getNotes( {

                  begin:d,end:p
                }

                )
              }

            }

          }

          if(o&&o.length) {

            s===Ia.b&&(n.sectionEndNote=!0);

            var y=this._ensureEndnotes(e),f=[],v=e.textflow;

            y.notes.forEach((function(e) {

              o.indexOf(e.ref)<0&&f.push(e.ref)
            }

            )),f.length&&a.clearSettledNotes(f,y,v),i&&(y.prevSettled=[].concat(h()(i)));

            var k=["T2B","B2T"].includes(v.corX),m=void 0;

            if(m=k?e.rect.width:e.rect.height,e.lines&&e.lines.length)m-=e.lines[e.lines.length-1].rect.bottom;

            e.footnotes&&(m-=k?e.footnotes.rect.width:e.footnotes.rect.height),delete y.settled,a.update(o,y,n,m,e.textflow),this.commitEndnotes(e)
          }

          else e.endnotes&&(a.killNotes(e.endnotes,e),delete e.endnotes)
        }

      }

      , {

        key:"_ensureFootnotes",value:function(e) {

          if(!e.footnotes) {

            e.footnotes=new Ba.a( {

              parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem
            }

            , {

              compose:e.compose
            }

            );

            var t=e.textflow.corX;

            "T2B"===t||"B2T"===t?e.footnotes.rect.updateBySize(null,e.rect.height):e.footnotes.rect.updateBySize(e.rect.width);

            var n=(window.APP.data.doc.settings.getFootnotePr()|| {

              showSeparator:!0
            }

            ).showSeparator;

            e.footnotes.showSeparator=n
          }

          return e.footnotes
        }

      }

      , {

        key:"_ensureEndnotes",value:function(e) {

          if(!e.endnotes) {

            e.endnotes=new Ba.a( {

              parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem
            }

            , {

              compose:e.compose
            }

            );

            var t=e.textflow.corX;

            "T2B"===t||"B2T"===t?e.endnotes.rect.updateBySize(null,e.rect.height):e.endnotes.rect.updateBySize(e.rect.width);

            var n=(window.APP.data.doc.settings.getEndnotePr()|| {

              showSeparator:!0
            }

            ).showSeparator;

            e.endnotes.showSeparator=n
          }

          return e.endnotes
        }

      }

      , {

        key:"backupFootnotes",value:function(e) {

          var t=this.getMainPage(e),n=t.footnotes;

          return delete t.footnotes,n
        }

      }

      , {

        key:"restoreFootnotes",value:function(e,t) {

          this.getMainPage(t).footnotes=e
        }

      }

      , {

        key:"onPendingByObsoletedPackForTableLine",value:function(e) {

          var t=this.getMainPage(e),n=t&&t.footnotes;

          if(n) {

            var a=t.textflow,o=["T2B","B2T"].includes(a.corX),i=[];

            e.anchorOfFootnotes.forEach((function(e) {

              e.footnotes.forEach((function(e) {

                var t=n.notes.find((function(t) {

                  return t.ref===e
                }

                ));

                t&&(o?t.rect.updateBySize(0):t.rect.updateBySize(null,0),i.push(t))
              }

              ))
            }

            ));

            var r=this.viewUpdater.noteUpdater;

            r.dropNotes(i,n),r.updateNotesHeight(n,a)
          }

        }

      }

      ]),e
    }

    (),Ra=function() {

      function e(t,n) {

        r()(this,e),this.init(t,n)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCHostAgent",base:Pt,methodName:"init"
          }

          , {

            baseName:"DOCHostAgent",base:Pt,methodName:"acceptUpdatingLine"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t) {

          this.mixin_DOCHostAgent_init(e,t)
        }

      }

      , {

        key:"makePackToolkit",value:function() {

          return {

            packUpdater:this.makePackUpdater(this),lanePolicy:new ta(this),layersPolicy:new xa(this),embedPolicy:new Ta(this),notesPolicy:new Oa(this)
          }

        }

      }

      , {

        key:"makePackUpdater",value:function() {

          return new ln(this,[this.hostUpdater.updaterFactory.makeTableLinePolicy(this.view,this,this.hostUpdater),this.hostUpdater.updaterFactory.makeTextLinePolicy(this.view,this)],[new La])
        }

      }

      , {

        key:"calcBodyRange",value:function(e,t) {

          var n=t.hostStatus.outerFrameData;

          return t.bodyRange=n.range,t.bodyRange
        }

      }

      , {

        key:"getUsableHeightOfPack",value:function(e) {

          return e.packCaps.height
        }

      }

      , {

        key:"getUsableWidthOfPack",value:function(e) {

          return e.packCaps.width
        }

      }

      , {

        key:"isPackBroken",value:function(e,t) {

          if(t.hostStatus.outerReUpdateSingleLine)return!0
        }

      }

      , {

        key:"onParaDone",value:function(e,t) {

          return this.packToolkit.layersPolicy.commit(e,t),U.c.Pass
        }

      }

      , {

        key:"acceptUpdatingLine",value:function(e,t) {

          var n=this.packToolkit.lanePolicy;

          return!!n.acceptUpdatingLine(e,t)||(t.forceAccept=n.forcedToAcceptUpdatingLine(e,t))
        }

      }

      , {

        key:"onLineDoneEx",value:function(e,t) {

          return this.packToolkit.notesPolicy.onCollectTextlineForTextframe(t.lastLine,t.hostStatus.host),U.c.Pass
        }

      }

      ]),e
    }

    ();

    p.a.mix(Ra,Pt);

    var Ma=function() {

      function e(t,n) {

        r()(this,e),this.init(t,n)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCSceneUpdater",base:Kn,methodName:"init"
          }

          , {

            baseName:"DOCSceneUpdater",base:Kn,methodName:"enterHost"
          }

          , {

            baseName:"DOCSceneUpdater",base:Kn,methodName:"leaveHost"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t) {

          this.tableLevel=t,this.mixin_DOCSceneUpdater_init(e)
        }

      }

      , {

        key:"initHostPolicies",value:function() {

          this.hostAgent=new Ra(this,this.pageUpdater.viewUpdater.view),this.hostAgents=[this.hostAgent]
        }

      }

      , {

        key:"makeLinePolicies",value:function(e) {

          var t=e.view;

          return[this.updaterFactory.makeSnippetLinePolicy(t,e,e.hostUpdater),this.updaterFactory.makeTableLinePolicy(t,e,e.hostUpdater),this.updaterFactory.makeTextLinePolicy(t,e)]
        }

      }

      , {

        key:"killScene",value:function(e) {

          if(e) {

            var t=e.selectLayersByPack(e.pack);

            if(t)e.viewPage.layers.removeChild(t);

            var n=e.snippetPack.nextPack;

            n&&(e.snippetPack.nextPack=n.prevPack=null,n.host.outer.prevLine=null);

            var a=e.snippetPack.prevPack;

            a&&(e.snippetPack.prevPack=a.nextPack=null,e.outer.prevLine=null),this.primeHostAgent().packToolkit.lanePolicy.dropPacksInHost(e),e.hostPendings&&e.hostPendings.forEach((function(e) {

              e.settled=!0
            }

            ))
          }

        }

      }

      , {

        key:"killSnippetLine",value:function(e) {

          e.parent.isBalanced||this.killScene(e.card),e.view.detachFrameLine(e)
        }

      }

      , {

        key:"rootScope",value:function() {

          return {

            from:0,to:2
          }

        }

      }

      , {

        key:"getTableLevel",value:function() {

          return this.tableLevel
        }

      }

      , {

        key:"checkHost",value:function(e,t) {

          if(this.makesureOuterFrameData(e,t),t.outerFrameData)return!0;

          e.hostPendings.forEach((function(e) {

            e.settled=!0
          }

          ));

          var n=e.outer;

          return n.obsoleted=x.All,this.pendingToOuter(e, {

            lines:[n]
          }

          ),!1
        }

      }

      , {

        key:"enterHost",value:function(e,t) {

          this.mixin_DOCSceneUpdater_enterHost(e,t),this.mementoForSnippetLine(e,t)
        }

      }

      , {

        key:"leaveHost",value:function(e,t) {

          this.mixin_DOCSceneUpdater_leaveHost(e,t);

          var n=e.outer,a=new sa(n),o=n?n.parent:null;

          ba.calcCardOffset(e,a,o?o.textflow:null),ba.calcCardRect(e,a),ba.adjustPackByCard(e);

          var i=e.snippetPack,r=i.lines[i.lines.length-1];

          r&&(r.isBrokenAfter||r.range.end<e.outer.range.end)?e.outer.isBrokenAfter=!0:e.outer.isBrokenAfter=!1,this.breakNextPack(e),t.outerStartFromScratch||this.compatWithMemento(e,t)||this.onInnerChanged(e,t)
        }

      }

      , {

        key:"makeHostStatus",value:function(e) {

          return new _n(e)
        }

      }

      , {

        key:"mateByScenePath",value:function(e) {

          return this.selectScopeInfo(e).pack instanceof In.c
        }

      }

      , {

        key:"selectScopeInfo",value:function(e) {

          return {

            line:e[2],pack:e[1],host:e[0]
          }

        }

      }

      , {

        key:"selectScenePath",value:function(e) {

          var t=this,n=this.pageUpdater,a=null,o=n.getHostLevelByScenePath(e[0]);

          return e.slice(1).find((function(e) {

            if(o===t.getTableLevel())return!0;

            a=n.selectSceneUpdater(e,o),o+=a.getHostLevelByScenePath(e)
          }

          ))
        }

      }

      , {

        key:"makesureOuterFrameData",value:function(e,t) {

          if(!t.outerFrameData) {

            var n=t.dataStatus;

            n.locate(e.begin),t.outerFrameData=Object(An.a)(n.final,n.pos,this.getTableLevel()),e.reset(t.outerFrameData)
          }

        }

      }

      , {

        key:"acceptUpdatingLine",value:function(e,t) {

          return t.updatingLineTop+t.updatingLine.rect.height<=e.rect.bottom
        }

      }

      , {

        key:"compareMentionedPos",value:function(e,t) {

          return e.snippetScene,t.snippetScene,e.lineIndex-t.lineIndex
        }

      }

      , {

        key:"getMentionedPosByScenePath",value:function(e) {

          var t=this.selectScopeInfo(e),n=t.host,a=t.pack,o=t.line;

          return {

            snippetScene:n,lineIndex:o?a.lines.indexOf(o):a.lines.length
          }

        }

      }

      , {

        key:"getMentionedPosOfWholePath",value:function(e) {

          return this.getMentionedPosByScenePath(this.pageUpdater.selectScenePath(e))
        }

      }

      , {

        key:"breakNextPack",value:function(e) {

          if(!e.snippetLine.isBrokenAfter) {

            var t=e.snippetPack.nextPack;

            t&&(e.snippetPack.nextPack=null,t.prevPack=null,t.host.outer.prevLine=null)
          }

        }

      }

      , {

        key:"mementoForSnippetLine",value:function(e,t) {

          if(!t.outerStartFromScratch) {

            var n= {

            }

;

            n.isBrokenAfter=e.outer.isBrokenAfter,n.cardRect=O.a.initByRawRect(e.rect),n.hasFootnotes=this.hasFootnotes(e),t.memento=n
          }

        }

      }

      , {

        key:"hasFootnotes",value:function(e) {

          if(e.anchorOfFootnotes)return!0;

          var t=e.snippetPack.lines,n=!1;

          return t.some((function(e) {

            return e.layoutType===rn.c.TableLine&&e.anchorOfFootnotes&&(n=!0),n
          }

          )),n
        }

      }

      , {

        key:"compatWithMemento",value:function(e,t) {

          var n=t.memento;

          return!n.hasFootnotes&&!this.hasFootnotes(e)&&(O.a.equal(e.rect,n.cardRect)&&e.outer.isBrokenAfter==n.isBrokenAfter)
        }

      }

      , {

        key:"moveUpHost",value:function(e) {

          var t=this.getBodyRange(e);

          this.moveUpPack(e.pack,t)
        }

      }

      , {

        key:"moveDownHost",value:function(e,t) {

          var n=this.getBodyRange(e);

          this.moveDownPack(e.pack,t,n)
        }

      }

      , {

        key:"getBodyRange",value:function(e) {

          var t=e.view.data.doc.getDataLogic("final"),n=Object(An.a)(t,e.range.begin,this.getTableLevel());

          return {

            begin:n.range.pos,end:n.range.pos+n.range.len
          }

        }

      }

      , {

        key:"onInnerChanged",value:function(e,t) {

          this.pendingToOuter(e),e.renderInfo&&(e.renderInfo.moved=!0)
        }

      }

      ]),e
    }

    ();

    p.a.mix(Ma,Kn);

    var Ua=n("1c4c"),Aa=n("bae5"),Ea=n("8a6a"),Na=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCLanePolicy",base:hn,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCLanePolicy_init(e)
        }

      }

      , {

        key:"getPacksInHost",value:function(e) {

          return[e.textbox_page]
        }

      }

      ]),e
    }

    (),Fa=function() {

      function e(t,n) {

        r()(this,e),this.init(t,n)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCHostAgent",base:Pt,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t) {

          this.mixin_DOCHostAgent_init(e,t)
        }

      }

      , {

        key:"makePackToolkit",value:function() {

          var e=this.hostUpdater.updaterFactory,t=new un(this),n=e.makeEmbedPolicy(this);

          return {

            packUpdater:this.makePackUpdater(),lanePolicy:new Na(this),layersPolicy:t,embedPolicy:n
          }

        }

      }

      , {

        key:"makePackUpdater",value:function() {

          return new ln(this,this.hostUpdater.makeLinePolicies(this),[])
        }

      }

      , {

        key:"calcBodyRange",value:function(e,t) {

          var n=t.hostStatus.host,a=this.calcTextboxRange(t.dataStatus.document,n);

          return t.bodyRange=a,a
        }

      }

      , {

        key:"getUsableWidthOfPack",value:function(e) {

          var t=e.parent,n=t.outer,a=this.hostUpdater.selectOuterUpdater(n).selectScopeInfo(n.getScenePath()),o=e.textflow;

          if(!(!!t.hasLinkShape||t.isWrapText)) {

            if("footer"===a.pack.footer_type||"header"===a.pack.footer_type)return a.pack.rect.width;

            var i=o.isTransposeCoor?a.pack.rect.height-t.top_padding-t.bottom_padding:a.pack.rect.width-t.left_padding-t.right_padding;

            return e.maxWidth=i,i
          }

          return o.isTransposeCoor?e.packCaps.height:e.packCaps.width
        }

      }

      , {

        key:"getUsableHeightOfPack",value:function(e) {

          var t=e.parent,n=e.textflow;

          return t.nextShape?n.isTransposeCoor?e.packCaps.width:e.packCaps.height:Number.MAX_SAFE_INTEGER
        }

      }

      , {

        key:"isAllowTableBreak",value:function() {

          return!1
        }

      }

      , {

        key:"getFieldZonePolicies",value:function() {

          return this.fieldZonePolicies||(this.fieldZonePolicies=[new Ua.a,new Aa.a,new mn,new Ea.a]),this.fieldZonePolicies
        }

      }

      , {

        key:"getFootnoteEndnotePolicies",value:function() {

          return[]
        }

      }

      , {

        key:"calcTextboxRange",value:function(e,t) {

          var n= {

          }

          ,a=t;

          if(a.anchor&&a.anchor.body)n.pos=a.anchor.body.pos,n.len=a.anchor.body.len;

          else {

            var o=e.layer,i=a.shapeData;

            a.prevShape&&(i=o.getFirstShape(i));

            var r=i.private.textRange;

            if(!r) {

              var s=i.private.clientData;

              r=s&&s.private.text&&s.private.text.private
            }

            var l=e.textboxs.rangeClass.findRangeByRefId(r.refId);

            n.pos=l.pos,n.len=l.len
          }

          return n
        }

      }

      ]),e
    }

    ();

    p.a.mix(Fa,Pt),p.a.mix(Na,hn);

    var Ha=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCSceneUpdater",base:Kn,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCSceneUpdater_init(e)
        }

      }

      , {

        key:"initHostPolicies",value:function() {

          this.hostAgent=new Fa(this,this.pageUpdater.viewUpdater.view),this.hostAgents=[this.hostAgent]
        }

      }

      , {

        key:"killScene",value:function(e) {

          var t=this.hostAgent.packToolkit.packUpdater,n=e.view.textboxCache;

          n&&n.remove(e.id),t.killPack(e.textbox_page),e.hostPendings&&e.hostPendings.forEach((function(e) {

            e.settled=!0
          }

          ))
        }

      }

      , {

        key:"rootScope",value:function(e) {

          for(var t=2,n=e.length;

          t<n&&e[t-1].isChildShape;

          ++t);

          return {

            from:0,to:t
          }

        }

      }

      , {

        key:"selectScopeInfo",value:function(e) {

          for(var t=e.length-1;

          t>=0;

          ) {

            var n=e[t];

            if(n.isChildShape||n.isTopShape)break;

            --t
          }

          var a=Math.max(0,t);

          return {

            host:e[a],pack:e[a+1],line:e[a+2]
          }

        }

      }

      , {

        key:"selectScenePath",value:function(e) {

          return e[e.length-1]
        }

      }

      , {

        key:"makeHostStatus",value:function(e) {

          return new Sn(e)
        }

      }

      , {

        key:"enterHost",value:function(e,t) {

          t.host=e,t.originTextRect=e.backupTextRect
        }

      }

      , {

        key:"leaveHost",value:function(e,t) {

          var n,a=t.outerStartFromScratch?void 0:t.originTextRect,o=(n=e.autoFitByContent(this.updaterFactory.getShapeCardFactory(),a))||window.APP.isWebMode()||window.APP.isMobileMode(),i=e.topShape;

          if(o&&!t.outerStartFromScratch&&(i.isEmbedShape||i.isWrap)&&this.pendingToOuter(i),e.isChildShape)if(n) {

            for(var r=e.parent;

            r&&(delete r._drawingLayout,!r.isTopShape);

            )r=r.parent;

            r.renderInfo&&(r.renderInfo.needRerender=!0)
          }

          else {

            e.renderInfo&&(e.renderInfo.expired=!0);

            for(var s=e.parent;

            s&&(s.renderInfo&&(s.renderInfo.expired=!0),!s.isTopShape);

            )s=s.parent
          }

          n&&e.isTopShape&&e.updateInnerBoundary()
        }

      }

      , {

        key:"pullPrevPack",value:function(e,t) {

          var n=t.lanePolicy;

          if(n.isFirstPackInHost(e)) {

            var a=n.getPrevPack(e);

            a&&a.host.hostPendings.length>0&&this.updateTextBox(t.dataStatus,a.host)
          }

        }

      }

      , {

        key:"pushNextPack",value:function(e,t) {

          var n=t.lanePolicy;

          if(t.lanePolicy.isFinalPackInHost(e)) {

            this.primeHostAgent().pushNextHost(e);

            var a=n.getNextPack(e);

            a&&a.host.hostPendings.length>0&&this.updateTextBox(t.dataStatus,a.host)
          }

          else this.primeHostAgent().pushNextPack(e)
        }

      }

      , {

        key:"mateByScenePath",value:function(e) {

          return this.selectScopeInfo(e).host.layoutType===S.c.ShapeScene
        }

      }

      , {

        key:"getMentionedPosByScenePath",value:function(e) {

          var t=this.selectScopeInfo(e),n=t.host,a=t.pack,o=t.line;

          return {

            shapeCard:n,lineIndex:o?a.lines.indexOf(o):a.lines.length
          }

        }

      }

      , {

        key:"updateTextBox",value:function(e,t) {

          var n= {

            dataStatus:e,startFromScratch:!0
          }

          ,a=e.pos||0;

          this.updateHost(t,n),e.locate(a)
        }

      }

      , {

        key:"moveHost",value:function(e,t) {

          var n=this.hostAgent.calcTextboxRange(e.document,t);

          this.moveUpPack(t.textbox_page,n)
        }

      }

      ]),e
    }

    ();

    p.a.mix(Ha,Kn);

    var Da=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCSceneUpdater",base:Kn,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.viewUpdater=e,this.snippetUpdaters=[],this.textboxUpdater=new Ha(this),this.mixin_DOCSceneUpdater_init(this)
        }

      }

      , {

        key:"killPage",value:function(e) {

          this.hostAgents.forEach((function(t) {

            t.packToolkit.lanePolicy.dropPacksInHost(e)
          }

          ))
        }

      }

      , {

        key:"makeLinePolicies",value:function(e) {

          var t=e.view;

          return[this.updaterFactory.makeRepeatHeaderLinePolicy(t,e,e.hostUpdater),this.updaterFactory.makeSnippetLinePolicy(t,e,e.hostUpdater),this.updaterFactory.makeTableLinePolicy(t,e,e.hostUpdater),this.updaterFactory.makeTextLinePolicy(t,e)]
        }

      }

      , {

        key:"updatePage",value:function(e,t) {

          this.enterPage(e,t);

          for(var n=e.pagePendings;

          n.length>0;

          ) {

            var a=n.pop();

            if(!a.settled) {

              var o=a.host;

              a.hostUpdater.updateHost(o,t)
            }

            a.free()
          }

          this.leavePage(e,t)
        }

      }

      , {

        key:"enterPage",value:function(e,t) {

        }

      }

      , {

        key:"leavePage",value:function(e,t) {

        }

      }

      , {

        key:"getTableLevel",value:function() {

          return 0
        }

      }

      , {

        key:"getTextboxUpdater",value:function() {

          return this.textboxUpdater
        }

      }

      , {

        key:"getSnippetUpdaterAt",value:function(e) {

          return this.snippetUpdaters[e]||(this.snippetUpdaters[e]=new Ma(this,e)),this.snippetUpdaters[e]
        }

      }

      , {

        key:"guessSceneUpdater",value:function(e) {

          var t=this,n=e.wholePathForGuess,a=this.getHostLevelByScenePath(n[0]),o=this,i=null,r=null,s=null,l=[];

          for(n.slice(1).forEach((function(e) {

            i=t.selectSceneUpdater(e,a),r=i.selectScopeInfo(e).host,a+=i.getHostLevelByScenePath(e),o=i,s=r,l.push( {

              innerUpdater:i,innerScene:r
            }

            )
          }

          ));

          l.length;

          ) {

            var p=l.pop(),u=p.innerUpdater,c=p.innerScene;

            if(c.isContain(e)) {

              o=u,s=c;

              break
            }

          }

          return s&&s.layoutType===S.c.SnippetScene&&(e.outdatedTable||e.end>s.outer.range.end)?(s.outer.obsoleted=x.All,e.lines.push(s.outer),o.selectOuterUpdater(s.outer).sceneUpdater):o
        }

      }

      , {

        key:"selectHostUpdaterByWholePath",value:function(e) {

          var t=this,n=this.getHostLevelByScenePath(e[0]),a=n,o=this;

          return e.slice(1).forEach((function(e) {

            o=t.selectSceneUpdater(e,a),n=o.getHostLevelByScenePath(e),a+=n
          }

          )),o.getHostUpdaterAt(n)
        }

      }

      , {

        key:"selectSceneUpdater",value:function(e,t) {

          return[this.getTextboxUpdater(),this.getSnippetUpdaterAt(t)].find((function(t) {

            return t.mateByScenePath(e)
          }

          ))
        }

      }

      , {

        key:"selectScenePath",value:function(e) {

          return e[0]
        }

      }

      ]),e
    }

    ();

    p.a.mix(Da,Kn);

    var Wa=n("4fa3"),ja=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCLanePolicy",base:hn,methodName:"init"
          }

          , {

            baseName:"DOCLanePolicy",base:hn,methodName:"acceptUpdatingLine"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCLanePolicy_init(e)
        }

      }

      , {

        key:"save",value:function(e,t) {

        }

      }

      , {

        key:"load",value:function(e,t) {

          this.dockPackInHost(e,null)
        }

      }

      , {

        key:"freePack",value:function(e) {

        }

      }

      , {

        key:"makePack",value:function(e) {

          return new Wa.a( {

            parent:e,viewPage:e,coorSystem:e.coorSystem
          }

          , {

            compose:e.view.compose
          }

          )
        }

      }

      , {

        key:"dropPacksInHost",value:function(e) {

          var t=this,n=this.hostAgent.packToolkit.packUpdater,a=e.mainpages;

          a&&(a.forEach((function(e) {

            var t=e.footnotes,a=e.endnotes;

            t&&t.notes.forEach((function(e) {

              n.killPack(e.note_page)
            }

            )),a&&a.notes.forEach((function(e) {

              n.killPack(e.note_page)
            }

            )),n.killPack(e)
          }

          )),a.forEach((function(e) {

            t.freePack(e)
          }

          )))
        }

      }

      , {

        key:"getPacksInHost",value:function(e) {

          return e.mainpages
        }

      }

      , {

        key:"getFinalPackInHost",value:function(e) {

          if(!e)return null;

          var t=e.mainpages;

          return t&&t.length?t[t.length-1]:null
        }

      }

      , {

        key:"getFirstPackInHost",value:function(e) {

          if(!e)return null;

          var t=e.mainpages;

          return t&&t.length?t[0]:null
        }

      }

      , {

        key:"getPrevPack",value:function(e) {

          var t=e.host;

          if(this.isFirstPackInHost(e)) {

            var n=this.hostUpdater.getPrevPage(t);

            return n&&this.getFinalPackInHost(n)
          }

          return this.getPrevPackInHost(e,t)
        }

      }

      , {

        key:"getNextPack",value:function(e) {

          var t=e.host;

          if(this.isFinalPackInHost(e)) {

            var n=this.hostUpdater.getNextPage(t);

            return n&&this.getFirstPackInHost(n)
          }

          return this.getNextPackInHost(e,t)
        }

      }

      , {

        key:"getNextPackInHost",value:function(e,t) {

          var n=t.mainpages.indexOf(e);

          return t.mainpages[n+1]
        }

      }

      , {

        key:"getPrevPackInHost",value:function(e,t) {

          var n=t.mainpages.indexOf(e);

          return n>0?t.mainpages[n-1]:null
        }

      }

      , {

        key:"isFirstPackInHost",value:function(e) {

          return 0==e.host.mainpages.indexOf(e)
        }

      }

      , {

        key:"hasFootnotes",value:function(e) {

          var t=!1;

          return e.some((function(e) {

            return t=!!e.footnotes,t
          }

          )),t
        }

      }

      , {

        key:"isFinalPackInHost",value:function(e) {

          if(!e.range)return!0;

          var t=e.host,n=this.hostUpdater.pageUpdater.viewUpdater.document,a=e.section,o=a.getColumnsCount(),i=n.sections.getSection(a.end),r=this.getPacksInSection(t,a),s=r.indexOf(e),l=e.range&&e.range.pos+e.range.len>=a.begin;

          if(e.lines.length>0&&e.lines[e.lines.length-1].isPageBroken)return!0;

          var p=e.lines[e.lines.length-1];

          if(p.isSnippetLine&&p.isBrokenAfter)return!0;

          if(e.range) {

            var u=n.getDataLogic("final").getPapx(e.range.pos);

            if(u.prop.getPropVal("page_break_before")&&l&&u.pos===e.range.pos)return!0
          }

          if(e.range) {

            var c=e.range.pos+e.range.len,g=n.getDataLogic("final").getPapx(c),h=c==g.pos,d=g.prop.getPropVal("page_break_before");

            if(h&&d)return!0
          }

          if(l) {

            var y=e.rect.top+e.lines[e.lines.length-1].rect.bottom-e.lines[0].rect.top;

            if(Math.floor(y)===Math.floor(t.inner_rect.bottom)&&s===o-1)return!0;

            var f=e.section.getFootnotePr(),v=f&&f.location||Ia.g;

            return!(!this.hasFootnotes(r)||v!==Ia.g)||!this.compatWidthNextSection(a,i)
          }

          return s==o-1
        }

      }

      , {

        key:"compatWidthNextSection",value:function(e,t) {

          return!(!e||!t||t.begin==e.begin)&&(t.getMarkType()==w.a&&e.getPageOrientation()==t.getPageOrientation()&&e.getTextFlow()==t.getTextFlow()&&e.getPageWidth()==t.getPageWidth()&&e.getPageHeight()==t.getPageHeight())
        }

      }

      , {

        key:"getSectionByPack",value:function(e,t) {

          if(!t)return e.host.section;

          for(var n=this.hostUpdater.pageUpdater.viewUpdater.document,a=n.concernRanges[0],o=a.pos,i=this.getPrevPack(e);

          i&&!i.range;

          )i=this.getPrevPack(i);

          if(i)if(i.packRange)o=i.packRange.end;

          else {

            var r=i.calcBrokenInfo();

            o=t.packUpdater.settledPos(i,a,r)
          }

          return n.sections.getSection(o)
        }

      }

      , {

        key:"makeSureFirstPack",value:function(e) {

          var t=e.mainpages&&e.mainpages[0];

          if(!t) {

            t=this.makePack(e),e.mainpages=[t];

            var n=this.getSectionByPack(t);

            t.section=n,t.textflow=new Ln.a(n.sepx&&n.sepx.textFlow||0),this.hostUpdater.pendingAt(t,0)
          }

          var a=this.calcPackRect(e,0),o=!O.a.equal(t.rect,a);

          t.rect=a,t._calculateTransposedCoordination(),(e.conflicting||o)&&this.hostUpdater.pendingAt(t,0)
        }

      }

      , {

        key:"calcMaxBottom",value:function(e,t) {

          for(var n=Number.MIN_SAFE_INTEGER,a=0;

          a<t;

          ++a) {

            var o=e.mainpages[a].rect.bottom;

            n=n<o?o:n
          }

          return n
        }

      }

      , {

        key:"calcMaxRight",value:function(e,t) {

          for(var n=Number.MIN_SAFE_INTEGER,a=0;

          a<t;

          ++a) {

            var o=e.mainpages[a].rect.right;

            n=Math.max(n,o)
          }

          return n
        }

      }

      , {

        key:"calcMinLeft",value:function(e,t) {

          for(var n=Number.MAX_SAFE_INTEGER,a=0;

          a<t;

          ++a) {

            var o=e.mainpages[a].rect.left;

            n=Math.min(n,o)
          }

          return n
        }

      }

      , {

        key:"getPacksInSection",value:function(e,t) {

          var n=[];

          return e.mainpages.forEach((function(e) {

            e.section===t&&n.push(e)
          }

          )),n
        }

      }

      , {

        key:"calcPackRect",value:function(e,t) {

          var n=e.mainpages[t],a=n.section,o=a.getColumnsCount(),i=this.getPacksInSection(e,a).indexOf(n),r=0==i?0:a.getColumnItem(i-1).space,s=a.getColumnItem(i).columnWidth,l=a.getColumnsBidi(),p=e.inner_rect;

          if(a!==e.section) {

            var u=Object(B.j)(a.getPageWidth()),c=a.getPageMargin(),g=e.gutterMargin,h=Object(B.j)(c.left+g.left),d=u-Object(B.j)(c.right+g.right),y=e.inner_rect.top,f=e.inner_rect.bottom;

            p=O.a.initByRawRect( {

              left:h,top:y,right:d,bottom:f
            }

            )
          }

          var v=n.textflow,k=v.corX,m=v.isReverseLine,P=p.left,b=p.right,T=p.top,x=p.bottom,S=p.height,_=o>1?Object(B.j)(s):p.width;

          if(0===t)o>1&&("T2B"===k||"B2T"===k?(S=Object(B.j)(s),_=p.width,"B2T"===k&&(T=x-S)):(_=Object(B.j)(s),l&&(P=b-_)));

          else if(0===i||i>=o)"T2B"===k?(o>1&&(S=Object(B.j)(s),l&&(T=x-S)),m?P=this.calcMaxRight(e,t):b=this.calcMinLeft(e,t),_=b-P):"B2T"===k?(o>1&&(S=Object(B.j)(s),l||(T=x-S)),_=b-(P=this.calcMaxRight(e,t))):(o>1&&(_=Object(B.j)(s),l&&(P=b-_)),S=x-(T=this.calcMaxBottom(e,t)));

          else {

            var w=e.mainpages[t-1];

            "T2B"===k?(S=Object(B.j)(s),m?P=w.rect.left:b=w.rect.right,_=b-P,T=l?w.rect.top-Object(B.j)(r)-S:w.rect.bottom+Object(B.j)(r)):"B2T"===k?(S=Object(B.j)(s),_=b-(P=w.rect.left),T=l?w.rect.bottom+Object(B.j)(r):w.rect.top-Object(B.j)(r)-S):(_=Object(B.j)(s),S=x-(T=w.rect.top),P=l?w.rect.left-Object(B.j)(r)-_:w.rect.right+Object(B.j)(r))
          }

          if("T2B"===k||"B2T"===k) {

            var C=S;

            S=_,_=C
          }

          return O.a.initByOriginAndSize( {

            x:P,y:T
          }

          , {

            width:_,height:S
          }

          )
        }

      }

      , {

        key:"fillPackInSection",value:function(e,t) {

          var n=e.host,a=this.makePack(n),o=n.mainpages.indexOf(e);

          o==n.mainpages.length-1?n.mainpages.push(a):n.mainpages.splice(o+1,0,a),a.section=t,a.textflow=new Ln.a(t.sepx&&t.sepx.textFlow||0);

          var i=this.calcPackRect(n,o+1);

          return a.rect=i,a._calculateTransposedCoordination(),a
        }

      }

      , {

        key:"dockPackInHost",value:function(e,t) {

          var n=e.host,a=n.mainpages.indexOf(e);

          e.section=this.getSectionByPack(e,t);

          var o=this.calcPackRect(n,a);

          e.rect=o,e._calculateTransposedCoordination(),e.renderInfo&&(e.renderInfo.moved=!0);

          var i=this.getPrevPack(e);

          i&&i.viewPage===e.viewPage?Math.floor(i.rect.top)!=Math.floor(e.rect.top)&&(e.isSecFirstPack=!0):e.isSecFirstPack=!0,Math.round(o.right)===Math.round(n.inner_rect.right)&&(e.isSecLastPack=!0)
        }

      }

      , {

        key:"pushNextPackInHost",value:function(e,t) {

          var n=e.host,a=n.mainpages.indexOf(e),o=n.mainpages&&n.mainpages[a+1];

          if(!o) {

            o=this.makePack(n),n.mainpages.push(o);

            var i=this.getSectionByPack(o,t);

            o.section=i,o.textflow=new Ln.a(i.sepx&&i.sepx.textFlow||0);

            var r=this.calcPackRect(n,a+1);

            return o.rect=r,o._calculateTransposedCoordination(),void this.hostUpdater.pendingAt(o,0)
          }

          var s=this.compatWithNextPack(e,o,t);

          !n.conflicting&&s||this.hostUpdater.pendingAt(o,0)
        }

      }

      , {

        key:"compatWithNextPack",value:function(e,t,n) {

          for(var a=e.rect.bottom,o=this.getPrevPack(e);

          o&&o.section===e.section&&o.rect.top==e.rect.top;

          )a=o.rect.bottom>a?o.rect.bottom:a,o=this.getPrevPack(o);

          if(t&&t.lines&&t.lines.length) {

            var i=e&&e.lines[e.lines.length-1],r=t.lines[0];

            return n.packUpdater.settledPos(e)==t.lines[0].range.begin&&t.rect&&Math.round(t.rect.top)==Math.round(a)&&i&&!i.isBrokenAfter&&!r.isBrokenBefore
          }

          return!1
        }

      }

      , {

        key:"forcedToAcceptUpdatingLine",value:function(e,t) {

          if(e.footnotes&&e.footnotes.prevSettled&&e.footnotes.prevSettled.length)return!1;

          if(e.lines.length<=1&&e===e.host.mainpages[0])return!0;

          if(e.lines.length>1&&t.prevRepeatInfo&&t.prevRepeatInfo.repeatLines.length>0) {

            for(var n=!0,a=0;

            a<e.lines.length-1;

            a++) {

              if(!e.lines[a].isRepeatHeaderRow) {

                n=!1;

                break
              }

            }

            return n
          }

          return!e.lines.some((function(e) {

            return e.layoutType!==S.c.TextLine||0!==e.rect.height
          }

          ))
        }

      }

      , {

        key:"acceptUpdatingLine",value:function(e,t) {

          var n=e.section,a=e.host,o=n.getColumnsCount(),i=t.updatingLine;

          if(i.isSnippetLine&&i.isBrokenAfter&&o>1)return a.conflicting=!0,!1;

          if(this.mixin_DOCLanePolicy_acceptUpdatingLine(e,t)) {

            var r=t.getUpdatingLinePolicy();

            if(t.hasReachBottom&&r.collectIntersectCards) {

              var s=ot.a.getMatrixLocal2Parent(i,e.parent);

              return!r.collectIntersectCards(e,t,s).some((function(e) {

                return e.viewPage.isDecorativePage&&(e.isSnippetCard||e.has_textbox)
              }

              ))
            }

            return!0
          }

          return!1
        }

      }

      ]),e
    }

    ();

    p.a.mix(ja,hn);

    var Ga=n("5b10"),Va=n("1a5c"),za=function(e) {

      function t(e) {

        var n=e.parent,a=e.viewPage,o=e.coorSystem;

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this, {

          parent:n,viewPage:a,coorSystem:o
        }

        ))
      }

      return re()(t,e),l()(t,[ {

        key:"getGlyphPool",value:function() {

          return this.typoRange&&this.typoRange.data||Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"getGlyphPool",this).call(this)
        }

      }

      , {

        key:"canDoCompress",value:function() {

          return!1
        }

      }

      , {

        key:"type",get:function() {

          return It.b.Unknow
        }

      }

      , {

        key:"isTextPartZone",get:function() {

          return!0
        }

      }

      ]),t
    }

    (Mt.a),Za=function(e) {

      function t() {

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this))
      }

      return re()(t,e),l()(t,[ {

        key:"mateOf",value:function(e,t) {

          var n=t.dataStatus.document.fields,a=t.dataStatus.pos,o=n.getField(a);

          if(o&&"MACROBUTTON"==o.type) {

            var i=t.dataStatus.document,r=this.getField(i,t.dataStatus.pos),s=i.getDataLogic("final").getText(r.pos,r.len);

            if(this.getResult(s).length>=1)return!0
          }

          return!1
        }

      }

      , {

        key:"makeZone",value:function(e) {

          return new za( {

            parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem
          }

          )
        }

      }

      , {

        key:"getField",value:function(e,t) {

          return e.fields.getInnerField(t)
        }

      }

      , {

        key:"initZone",value:function(e,n,a) {

          Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"initZone",this).call(this,e,n,a);

          var o=n.dataStatus.document,i=n.dataStatus,r=this.getField(o,i.pos),s=r.fieldObj;

          if(s) {

            var l=o.getDataLogic("final").getText(r.pos,r.len),p=this.getResult(l);

            s.setResult(p);

            var u=new $t.a(o,s);

            a.typoRange.data=u,a.partRangePos=0,a.textPart=s
          }

        }

      }

      , {

        key:"updateZone",value:function(e,t) {

          var n=t.bForceRenderChar,a=e.zones[e.zones.length-1],o=new y.a(t.dataStatus.data,a.typoRange.data),i=t.updatingZoneStatus|| {

          }

;

          return t.bForceRenderChar=!1,At.a.initZone(i,e,t,o),At.a.processZone(a,i),At.a.endZone(a,i),t.bForceRenderChar=n,i.zoneExceed?(e.zoneExceed=!0,e.hasBrokenZone=!0,U.a.LineEnd):U.a.Pass
        }

      }

      , {

        key:"getResult",value:function(e) {

          for(var t="",n=0,a=e.split(" "),o=0;

          o<=a.length-1;

          o++)if(" "!==a[o]&&a[o].length>=1&&(n++," "!==a[o]&&n>3)) {

            t=a[o];

            break
          }

          for(var i=e.indexOf(t),r=e.length-1,s=e.length;

          s>=0;

          s--)e.charCodeAt(s)!==z.r&&e.charCodeAt(s)!==z.s||(r=s);

          return e.slice(i,r)
        }

      }

      ]),t
    }

    (Ct.a);

    var Xa=function() {

      function e(t,n) {

        r()(this,e),this.init(t,n)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCHostAgent",base:Pt,methodName:"init"
          }

          , {

            baseName:"DOCHostAgent",base:Pt,methodName:"pushNextPack"
          }

          , {

            baseName:"DOCHostAgent",base:Pt,methodName:"isDataDone"
          }

          , {

            baseName:"DOCHostAgent",base:Pt,methodName:"compatWithNextPack"
          }

          , {

            baseName:"DOCHostAgent",base:Pt,methodName:"onEnterPack"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t) {

          this.mixin_DOCHostAgent_init(e,t)
        }

      }

      , {

        key:"save",value:function(e,t) {

          var n=[this.packToolkit.lanePolicy,this.packToolkit.notesPolicy,this.packToolkit.packUpdater],a=!1;

          return n.forEach((function(n) {

            a|=n.save&&n.save(e,t)
          }

          )),a
        }

      }

      , {

        key:"load",value:function(e,t) {

          var n=[this.packToolkit.lanePolicy,this.packToolkit.notesPolicy,this.packToolkit.packUpdater],a=!1;

          return n.forEach((function(n) {

            a|=n.load&&n.load(e,t)
          }

          )),a
        }

      }

      , {

        key:"makePackToolkit",value:function() {

          var e=new xa(this),t=new Ta(this);

          return {

            packUpdater:this.makePackUpdater(),lanePolicy:new ja(this),layersPolicy:e,embedPolicy:t,notesPolicy:new Oa(this)
          }

        }

      }

      , {

        key:"makePackUpdater",value:function() {

          return new ln(this,this.hostUpdater.makeLinePolicies(this),[new La])
        }

      }

      , {

        key:"calcBodyRange",value:function(e,t) {

          return this.document.concernRanges[0]
        }

      }

      , {

        key:"pushNextPack",value:function(e,t) {

          var n=e.host;

          this.packToolkit.lanePolicy.isFinalPackInHost(e)||n.conflicting||this.mixin_DOCHostAgent_pushNextPack(e,t)
        }

      }

      , {

        key:"onEnterPack",value:function(e,t) {

          var n=this.packToolkit,a=n.lanePolicy,o=n.notesPolicy,i=a.getPrevPack(e);

          t.prevRepeatInfo=this.getRepeatHeaderInfo(i),o.onEnterPack(e,i,t),this.mixin_DOCHostAgent_onEnterPack(e,t)
        }

      }

      , {

        key:"checkRepeatHeaderLine",value:function(e,t) {

          for(var n=this.getRepeatHeaderInfo(e),a=t.lines,o=a.length,i=0,r=0;

          r<o&&a[r].isRepeatHeaderRow&&(i++,!(n&&n.repeatLines.length<i));

          r++);

          return!(n&&i<n.repeatLines.length)
        }

      }

      , {

        key:"compatWithNextPack",value:function(e,t) {

          if(t)if(e.footnotes&&e.footnotes.settled) {

            if(!t.footnotes||!t.footnotes.prevSettled||!function(e,t) {

              if(e.length!==t.length)return!1;

              for(var n=0,a=e.length;

              n<a;

              ++n)if(e[n]!==t[n])return!1;

              return!0
            }

            (e.footnotes.settled,t.footnotes.prevSettled))return!1
          }

          else if(t.footnotes&&t.footnotes.prevSettled)return!1;

          return!!(t&&t.lines&&t.lines.length&&this.checkRepeatHeaderLine(e,t))&&this.mixin_DOCHostAgent_compatWithNextPack(e,t)
        }

      }

      , {

        key:"getUsableHeightOfPack",value:function(e) {

          var t=e.textflow,n=e.footnotes;

          return"L2R"===t.corX?e.rect.height-(n?n.rect.height:0):e.rect.width-(n?n.rect.width:0)
        }

      }

      , {

        key:"getUsableWidthOfPack",value:function(e) {

          return"L2R"===e.textflow.corX?e.rect.width:e.rect.height
        }

      }

      , {

        key:"getFieldZonePolicies",value:function() {

          return[new mn,new Za,new Ea.a]
        }

      }

      , {

        key:"getFootnoteEndnotePolicies",value:function() {

          return this.footnoteEndnotePolicies||(this.footnoteEndnotePolicies=[new Ga.c,new Ga.a]),this.footnoteEndnotePolicies
        }

      }

      , {

        key:"getViewUpdater",value:function() {

          return this.hostUpdater.viewUpdater
        }

      }

      , {

        key:"isDataDone",value:function(e,t) {

          var n=this.mixin_DOCHostAgent_isDataDone(e,t);

          if(n) {

            var a=this.document.getSubDocRange(c.MainText),o=t.bodyRange;

            o.pos+o.len<a.pos+a.len&&(t.lookaheadPosForPack=o.pos+o.len,this.getViewUpdater().maxUpdatedPos=o.pos+o.len)
          }

          return n
        }

      }

      , {

        key:"onInitPack",value:function(e,t) {

          var n=this.packToolkit.lanePolicy,a=n.getPrevPack(e);

          if(a) {

            if(a.endnotes&&a.endnotes.settled)return U.d.Term;

            if(a.footnotes&&a.footnotes.settled&&a.footnotes.settled.length) {

              if(e.footnotes&&e.footnotes.settled&&e.footnotes.settled.length)return U.d.Term;

              for(var o=a;

              o&&!o.range;

              )o=n.getPrevPack(o);

              var i=o&&o.range;

              if(i&&i.pos+i.len>=o.section.begin)return U.d.Term
            }

          }

          return U.e
        }

      }

      , {

        key:"onLeavePack",value:function(e,t) {

          var n=this.packToolkit,a=n.lanePolicy,o=n.notesPolicy,i=a.isFinalPackInHost(e),r=e.host,s=e.section;

          r.hostPendings&&r.hostPendings.find((function(t) {

            return t.pack===e
          }

          ))||o.onLeavePack(e,a.getPrevPack(e),t);

          var l=e.textflow,p=l.corX,u=l.isReverseLine;

          if(e.lines.length>0&&!i) {

            var c=e.getTextRect();

            c.offset(-e.rect.left,-e.rect.top);

            var g=0;

            t.sectionEndNote&&e.endnotes&&(g=e.endnotes.rect.height),t.footnotesBelowText&&e.footnotes&&(g+=e.footnotes.rect.height),"T2B"===p?u?(e.rect.right=e.rect.left+c.bottom+g,e.coororigin_pos2parent.x=e.rect.right):e.rect.left=e.rect.right-c.bottom-g:"B2T"===p?e.rect.right=e.rect.left+c.bottom+g:e.rect.bottom=e.rect.top+c.bottom+g,e.textHeight=c.height
          }

          i&&a.getPacksInSection(r,s).forEach((function(t) {

            "T2B"===p?u?(t.rect.right=e.rect.right,t.coororigin_pos2parent.x=e.coororigin_pos2parent.x):t.rect.left=e.rect.left:"B2T"===p?t.rect.right=e.rect.right:t.rect.bottom=e.rect.bottom
          }

          ))
        }

      }

      , {

        key:"getUsableHeightOfHost",value:function(e) {

          return e.host.inner_rect.height
        }

      }

      , {

        key:"onLineDoneEx",value:function(e,t) {

          var n=this.packToolkit.notesPolicy,a=t.lastLine;

          if(e.isBalanced) {

            if(a.layoutType===rn.c.TextLine) {

              var o=a.range;

              if(t.dataStatus.document.footnotes.getNotes( {

                begin:o.pos,end:o.pos+o.len
              }

              ).length)return e.forceReLayout=!0,U.c.PackBroken
            }

            return U.c.Pass
          }

          return n.onCommitTextLine(e,t,a)
        }

      }

      , {

        key:"getRepeatHeaderInfo",value:function(e) {

          var t=this.packToolkit.lanePolicy,n=e,a= {

            repeatLines:[],totalHeight:0
          }

          ,o=this.document.getDataLogic("final").specTable,i=e&&e.lastLine&&e.lastLine.layoutType===rn.c.TableLine&&o.getTapx(e.lastLine.range.end-1);

          if(!i)return a;

          for(var r= {

          }

;

          n&&!a.isOver;

          )this._getRepeatHeaderInfoInPack(n,i,a,o,r),n=t.getPrevPack(n);

          return a
        }

      }

      , {

        key:"_getRepeatHeaderInfoInPack",value:function(e,t,n,a,o) {

          if(0!==e.lines.length&&t) {

            for(var i=0,r=e.lines.length-1;

            r>=0;

            r--) {

              var s=e.lines[r],l=a.getTapx(s.range.end-1);

              if(!l.prop||Object(An.g)(t,l)) {

                n.isOver=!0;

                break
              }

              s.isHeaderRow&&Va.l(this.document,l.begin,t.begin,o)&&(n.repeatLines.unshift(s),i++,n.totalHeight+=s.rect.height)
            }

            n.isAllRepeatLine=e.lines.length===i
          }

        }

      }

      ]),e
    }

    ();

    p.a.mix(Xa,Pt);

    var qa=function(e) {

      function t(e) {

        r()(this,t);

        var n=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this,e));

        return n.viewStatus=e,n
      }

      return re()(t,e),t
    }

    (Tn),Ja=function(e) {

      function t(e) {

        r()(this,t);

        var n=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this,e));

        return n.isInFooter=!1,n
      }

      return re()(t,e),t
    }

    (Tn),Ka=(function(e) {

      function t(e) {

        r()(this,t);

        var n=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this,e));

        return n.outerStartFromScratch=e.startFromScratch,n.hostSubdocType=c.TextboxInHF,n.tableLevel=0,n.isInTextbox=!0,n
      }

      re()(t,e)
    }

    (Tn),function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCWordMainLanePolicy",base:ja,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCWordMainLanePolicy_init(e)
        }

      }

      , {

        key:"getPrevPack",value:function(e) {

          var t=e.host;

          if(this.isFirstPackInHost(e)) {

            var n=this.hostUpdater.pageUpdater.getPrevPage(t);

            return n&&this.getFinalPackInHost(n)
          }

          return this.getPrevPackInHost(e,t)
        }

      }

      , {

        key:"getNextPack",value:function(e) {

          var t=e.host;

          if(this.isFinalPackInHost(e)) {

            var n=this.hostUpdater.pageUpdater.getNextPage(t);

            return n&&this.getFirstPackInHost(n)
          }

          return this.getNextPackInHost(e,t)
        }

      }

      , {

        key:"isFinalPackInHost",value:function(e) {

          return!1
        }

      }

      ]),e
    }

    ());

    p.a.mix(Ka,ja);

    var Ya=function() {

      function e(t) {

        r()(this,e)
      }

      return l()(e,[ {

        key:"reset",value:function(e) {

        }

      }

      , {

        key:"dropWithLine",value:function(e,t) {

        }

      }

      , {

        key:"onCommitTextLine",value:function(e) {

          return U.c.Pass
        }

      }

      , {

        key:"onCommitTextLineForTable",value:function(e,t,n) {

          return!1
        }

      }

      , {

        key:"onCollectTextlineForTextframe",value:function(e,t) {

          return!1
        }

      }

      , {

        key:"onEnterPack",value:function(e,t,n) {

        }

      }

      , {

        key:"onLeavePack",value:function(e,t,n) {

        }

      }

      ]),e
    }

    (),Qa=function() {

      function e(t,n) {

        r()(this,e),this.init(t,n)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCWordContentAgent",base:Xa,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t) {

          this.mixin_DOCWordContentAgent_init(e,t)
        }

      }

      , {

        key:"makePackToolkit",value:function() {

          var e=new xa(this),t=new Ta(this);

          return {

            packUpdater:this.makePackUpdater(),lanePolicy:new Ka(this),layersPolicy:e,embedPolicy:t,notesPolicy:new Ya(this)
          }

        }

      }

      , {

        key:"calcBodyRange",value:function(e,t) {

          var n=e.section,a=this.view.data.doc,o=a.sections.getItem(a.sections.indexOf(n)),i=o&&o.begin!=n.begin?o.end:0;

          return {

            pos:i,len:n.end-i
          }

        }

      }

      , {

        key:"getViewUpdater",value:function() {

          return this.hostUpdater.pageUpdater.viewUpdater
        }

      }

      , {

        key:"onUpdatingLineRejected",value:function(e,t) {

          return U.c.Pass
        }

      }

      , {

        key:"onLeavePack",value:function(e,t) {

          e.range&&(e.textHeight=e.getTextRect().height)
        }

      }

      ]),e
    }

    ();

    p.a.mix(Qa,Xa);

    var $a=function() {

      function e(t,n,a) {

        r()(this,e),this.init(t,n,a)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCHostUpdater",base:Un,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t,n) {

          this.mixin_DOCHostUpdater_init(e,t,n)
        }

      }

      , {

        key:"initHostPolicies",value:function() {

          this.balanceAgent=new Qa(this,this.pageUpdater.viewUpdater.view),this.hostAgents=[this.balanceAgent]
        }

      }

      , {

        key:"makeLinePolicies",value:function(e) {

          var t=e.view;

          return[this.updaterFactory.makeSnippetLinePolicy(t,e,e.hostUpdater),this.updaterFactory.makeTableLinePolicy(t,e,e.hostUpdater),this.updaterFactory.makeTextLinePolicy(t,e)]
        }

      }

      , {

        key:"getTableLevel",value:function() {

          return 0
        }

      }

      , {

        key:"updateHost",value:function(e,t) {

          var n=this.makeHostStatus(t);

          this.balanceUpdate(e,n)
        }

      }

      , {

        key:"balanceUpdate",value:function(e,t) {

          var n=!1;

          do {

            n=this._balanceUpdate(e,t)
          }

          while(!n)
        }

      }

      , {

        key:"_balanceUpdate",value:function(e,t) {

          var n=e.hostPendings;

          if(!this.checkHost||this.checkHost(e,t)) {

            k("[typo] Enter host("+e.layoutName+") conflicting("+e.conflicting+") at level "+(this.getTableLevel()||0)),this.enterHost(e,t);

            for(var a=n[n.length-1].pack.section;

            n.length>0&&n[n.length-1].pack.section===a;

            ) {

              var o=n.pop(),i=o.pack;

              this.bindPackToolkit(i,t),t.packUpdater.updatePack(i,t),this.cachePackInfo(i,t),o.settled=!0
            }

            var r=this.leaveHost(e,t);

            return k("[typo] Leave host("+e.layoutName+") at level "+(this.getTableLevel()||0)),r
          }

        }

      }

      , {

        key:"leaveHost",value:function(e,t) {

          if(t.balanceStatus&&t.balanceStatus.balanceDone) {

            var n=t.balanceStatus.balancePacks;

            return this.balanceDone(e,n,t),!0
          }

          return this.doBalance(e,t)
        }

      }

      , {

        key:"isSectionEnd",value:function(e,t) {

          for(var n=!1,a=e.length-1;

          a>=0;

          --a)if(e[a].range) {

            n=e[a].range.pos+e[a].range.len>=t.end;

            break
          }

          return n
        }

      }

      , {

        key:"doBalance",value:function(e,t) {

          var n=this,a=e,o=t.updatingPack,i=o.section,r=t.balanceStatus.balancePacks,s=this.isSectionEnd(r,i),l=!1,p=o.textflow,u=p.corX,c=p.isReverseLine;

          if(s)t.balanceStatus.successHeight=t.balanceStatus.testHeight,t.balanceStatus.successOnce=!0,t.balanceStatus.endHeight-t.balanceStatus.beginHeight<=1?t.balanceStatus.balanceDone=!0:(t.balanceStatus.endHeight=t.balanceStatus.testHeight,t.balanceStatus.testHeight=(t.balanceStatus.beginHeight+t.balanceStatus.endHeight)/2),l=!0;

          else if(t.balanceStatus.successOnce&&t.balanceStatus.endHeight-t.balanceStatus.beginHeight<=1)t.balanceStatus.testHeight=t.balanceStatus.successHeight,t.balanceStatus.balanceDone=!0,l=!0;

          else {

            if(t.balanceStatus.endHeight-t.balanceStatus.beginHeight<=1) {

              var g=void 0;

              switch(u) {

                case"T2B":g=c?a.inner_rect.right-t.balanceStatus.balancePacks[0].rect.left:t.balanceStatus.balancePacks[0].rect.right-a.inner_rect.left;

                break;

                case"B2T":g=a.inner_rect.right-t.balanceStatus.balancePacks[0].rect.left;

                break;

                default:g=a.inner_rect.bottom-t.balanceStatus.balancePacks[0].rect.top
              }

              g-t.balanceStatus.endHeight<=1?(t.balanceStatus.successOnce=!0,t.balanceStatus.successHeight=t.balanceStatus.testHeight):(t.balanceStatus.endHeight=g,t.balanceStatus.testHeight=(t.balanceStatus.beginHeight+t.balanceStatus.endHeight)/2)
            }

            else t.balanceStatus.beginHeight=t.balanceStatus.testHeight,t.balanceStatus.testHeight=(t.balanceStatus.beginHeight+t.balanceStatus.endHeight)/2;

            l=!0
          }

          return!l||(r.forEach((function(e) {

            switch(u) {

              case"T2B":c?e.rect.right=e.rect.left+t.balanceStatus.testHeight:e.rect.left=e.rect.right-t.balanceStatus.testHeight;

              break;

              case"B2T":e.rect.right=e.rect.left+t.balanceStatus.testHeight;

              break;

              default:e.rect.bottom=e.rect.top+t.balanceStatus.testHeight
            }

            n.pendingAt(e,0)
          }

          )),a.conflicting=!0,!1)
        }

      }

      , {

        key:"balanceDone",value:function(e,t,n) {

          e.renderInfo&&(e.renderInfo.removed||(e.renderInfo.removed=[]));

          for(var a=t[0].textflow,o=a.corX,i=a.isReverseLine,r=0;

          r<t.length;

          ++r) {

            var s=t[r];

            if(s.range)switch(n.lastPack=s,o) {

              case"T2B":if(i) {

                if(s.rect.width<s.textHeight) {

                  var l=s.getTextRect();

                  s.rect.right=s.rect.left+l.height,s.coororigin_pos2parent.x=s.rect.right
                }

              }

              else if(s.rect.width<s.textHeight) {

                var p=s.getTextRect();

                s.rect.left=s.rect.right-p.height
              }

              break;

              case"B2T":if(s.rect.width<s.textHeight) {

                var u=s.getTextRect();

                s.rect.right=s.rect.left+u.height
              }

              break;

              default:if(s.rect.height<s.textHeight) {

                var c=s.getTextRect();

                s.rect.bottom=s.rect.top+c.height
              }

            }

            else s.renderInfo&&e.renderInfo.removed.push(s.renderInfo),n.packUpdater.killPack(s),e.mainpages.splice(e.mainpages.indexOf(s),1)
          }

          n.balanceStatus=null
        }

      }

      , {

        key:"getMainPackIndex",value:function(e,t) {

          return e.mainpages.indexOf(t)
        }

      }

      , {

        key:"rootScope",value:function() {

          return {

            from:1,to:3
          }

        }

      }

      , {

        key:"mateByScenePath",value:function(e) {

          return this.selectScopeInfo(e).pack instanceof Wa.a
        }

      }

      , {

        key:"selectScopeInfo",value:function(e) {

          return {

            line:e[3],pack:e[2],host:e[1]
          }

        }

      }

      , {

        key:"makeHostStatus",value:function(e) {

          return new qa(e)
        }

      }

      , {

        key:"getMentionedPosByScenePath",value:function(e) {

          var t=-1,n=this.selectScopeInfo(e),a=n.host,o=n.pack,i=n.line;

          return i&&(t=o.lines.indexOf(i)),-1===t&&(t=o.lines.length), {

            viewPage:a,mainPack:o,lineIndex:t
          }

        }

      }

      , {

        key:"getMentionedPosOfWholePath",value:function(e) {

          return this.getMentionedPosByScenePath(e[0])
        }

      }

      , {

        key:"compareMentionedPos",value:function(e,t) {

          return e.viewPage===t.viewPage?e.mainPack===t.mainPack?e.lineIndex-t.lineIndex:this.getMainPackIndex(e.viewPage,e.mainPack)-this.getMainPackIndex(t.viewPage,t.mainPack):this.getViewPageIndex(e.viewPage)-this.getViewPageIndex(t.viewPage)
        }

      }

      ]),e
    }

    ();

    p.a.mix($a,Un);

    var eo=0,to=1,no=2,ao=3,oo=4,io=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCPageUpdater",base:Da,methodName:"init"
          }

          , {

            baseName:"DOCPageUpdater",base:Da,methodName:"enterPage"
          }

          , {

            baseName:"DOCSceneUpdater",base:Kn,methodName:"guessHostUpdater"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCPageUpdater_init(e),this.balanceUpdater=new $a(this,this,0)
        }

      }

      , {

        key:"save",value:function(e,t,n) {

          var a=this;

          return t.mainpages=e.mainpages.map((function(e) {

            var t= {

              packRange: {

                pos:e.packRange.pos,len:e.packRange.len
              }

            }

;

            return a.primeHostAgent().save(e,t),t
          }

          )),!0
        }

      }

      , {

        key:"load",value:function(e,t,n) {

          var a=this,o=this.primeHostAgent().packToolkit.lanePolicy;

          return this.pushCoreRect(e,n),e.mainpages=[],t.mainpages.forEach((function(t) {

            var i=o.makePack(e);

            e.mainpages.push(i),a.primeHostAgent().load(i,t);

            var r=t.packRange||i.range;

            if(r) {

              var s=r.pos,l=r.len;

              i.packRange=new Mn(s,s+l,i),n.view.attachPack(i)
            }

            i.brokenInfo=i.calcBrokenInfo()
          }

          )),e.mainpages.length&&(e.conflicting=!0,this.pendingToHost(e.mainpages[0],e)),!0
        }

      }

      , {

        key:"initHostPolicies",value:function() {

          this.contentAgent=new Xa(this,this.viewUpdater.view),this.hostAgents=[this.contentAgent]
        }

      }

      , {

        key:"pushContentPage",value:function(e,t) {

          var n=this.primeHostAgent().packToolkit.lanePolicy;

          this.pushCoreRect(e,t)&&(this.bindDecorativePage(e,e.decorativePage),n.makeSureFirstPack(e))
        }

      }

      , {

        key:"pushCoreRect",value:function(e,t) {

          var n=e.section,a=Object(B.j)(n.getPageWidth()),o=Object(B.j)(n.getPageHeight()),i=n.getOriginPageMargin(),r=e.gutterMargin,s=Object(B.j)(i.top+r.top),l=Object(B.j)(i.bottom+r.bottom),p=Object(B.j)(i.left+r.left),u=a-Object(B.j)(i.right+r.right),c=e.inner_rect,g=Ln.a.isTransposeCoor(n.getTextFlow());

          return e.header&&(s=s>=0&&!g?Math.max(s,e.header.rect.bottom):Math.abs(s)),e.footer&&(l=l>=0&&!g?Math.max(l,e.outer_rect.height-e.footer.rect.top):Math.abs(l)),e.inner_rect=O.a.initByRawRect( {

            left:p,top:Math.abs(s),right:u,bottom:o-Math.abs(l)
          }

          ),c&&(e.inner_rect.top>c.top?e.isMovingDown=!0:e.inner_rect.top<c.top&&(e.isMovingUp=!0)),e.conflicting||!O.a.equal(e.inner_rect,c)
        }

      }

      , {

        key:"cleanPage",value:function(e,t) {

          delete e.isMovingDown,delete e.isMovingUp
        }

      }

      , {

        key:"bindDecorativePage",value:function(e,t) {

          t&&(e.header=t.header,e.footer=t.footer,t.inner_rect=e.inner_rect)
        }

      }

      , {

        key:"rootScope",value:function() {

          return {

            from:1,to:3
          }

        }

      }

      , {

        key:"mateByScenePath",value:function(e) {

          return this.selectScopeInfo(e).pack instanceof Wa.a
        }

      }

      , {

        key:"selectScopeInfo",value:function(e) {

          return {

            line:e[3],pack:e[2],host:e[1]
          }

        }

      }

      , {

        key:"isFirstPage",value:function(e) {

          return!!e&&e===this.viewUpdater.view.layout_pages[0]
        }

      }

      , {

        key:"isFinalPage",value:function(e) {

          if(!e)return!1;

          var t=this.viewUpdater.view.layout_pages;

          return e===t[t.length-1]
        }

      }

      , {

        key:"getPrevPage",value:function(e) {

          var t=this.viewUpdater.view.layout_pages,n=t.indexOf(e);

          return-1===n||0===n?null:t[n-1]
        }

      }

      , {

        key:"getNextPage",value:function(e) {

          var t=this.viewUpdater.view.layout_pages,n=t.indexOf(e);

          return-1===n||t.length-1===n?null:t[n+1]
        }

      }

      , {

        key:"makeHostStatus",value:function(e) {

          return new qa(e)
        }

      }

      , {

        key:"usablePendingPage",value:function(e) {

          return!!e.mainpages&&e.mainpages.some((function(e) {

            return 0!==e.lines.length||e.pendingLines&&0!==e.pendingLines.length||e.footnotes||e.endnotes||e.packRange&&e.packRange.len>0
          }

          ))
        }

      }

      , {

        key:"reuseUpdatingPage",value:function(e,t) {

          return!this.farAwayFromUpdatingPage(e,t)&&(this.pushUpdatingPage(e,t),!0)
        }

      }

      , {

        key:"farAwayFromUpdatingPage",value:function(e,t) {

          if(!t.updatingPage||t.updatingPage.section!==t.sectionInfo.section)return!0;

          var n=this.settledPos(e,t),a=this.pendingPos(e,t);

          if(n==a) {

            var o=this.primeHostAgent().packToolkit.lanePolicy,i=o.getFinalPackInHost(t.lastPage),r=o.getFirstPackInHost(t.updatingPage);

            if(r&&r.lines&&r.lines.length&&r.lines[0].isBrokenBefore)return!i||!i.calcBrokenInfo().brokenLines
          }

          return n+500<a
        }

      }

      , {

        key:"pushUpdatingPage",value:function(e,t) {

          var n=this.primeHostAgent(),a=n.packToolkit.lanePolicy,o=a.getFinalPackInHost(t.lastPage),i=a.getFirstPackInHost(t.updatingPage);

          o?i&&!n.compatWithNextPack(o,i)&&this.pendingAt(i,0):i&&i.lines&&i.lines.length&&0!=i.lines[0].range.begin&&this.pendingAt(i,0)
        }

      }

      , {

        key:"settledPos",value:function(e,t) {

          if(!t.lastPage)return 0;

          var n=this.primeHostAgent().packToolkit,a=n.lanePolicy;

          return n.packUpdater.settledPos(a.getFinalPackInHost(t.lastPage))
        }

      }

      , {

        key:"pendingPos",value:function(e,t) {

          var n=this.primeHostAgent().packToolkit.lanePolicy.getFirstPackInHost(t.updatingPage);

          return n&&n.lines.length?n.lines[0].range.begin:0
        }

      }

      , {

        key:"compareMentionedPos",value:function(e,t) {

          return e.viewPage===t.viewPage?e.mainPack===t.mainPack?e.lineIndex-t.lineIndex:this.getMainPackIndex(e.viewPage,e.mainPack)-this.getMainPackIndex(t.viewPage,t.mainPack):this.getViewPageIndex(e.viewPage)-this.getViewPageIndex(t.viewPage)
        }

      }

      , {

        key:"getMainPackIndex",value:function(e,t) {

          return e.mainpages.indexOf(t)
        }

      }

      , {

        key:"getViewPageIndex",value:function(e) {

          return e.layout_index
        }

      }

      , {

        key:"getMentionedPosByScenePath",value:function(e) {

          var t=-1,n=this.selectScopeInfo(e),a=n.host,o=n.pack,i=n.line;

          return i&&(t=o.lines.indexOf(i)),-1===t&&(t=o.lines.length), {

            viewPage:a,mainPack:o,lineIndex:t
          }

        }

      }

      , {

        key:"getMentionedPosOfWholePath",value:function(e) {

          return this.getMentionedPosByScenePath(e[0])
        }

      }

      , {

        key:"pendingToPage",value:function(e,t) {

          var n=this;

          this.viewUpdater.schedulerUpdateTask();

          var a=e.host.viewPage.pagePendings,o=this.selectScenePath(t),i=this.getMentionedPosByScenePath(o),r=a.findIndex((function(e) {

            var a=e.pack.getWholePath(),o=n.compareMentionedPos(n.getMentionedPosByScenePath(n.selectScenePath(a)),i);

            return 0!==o?o<0:a.length<t.length
          }

          ));

          -1===r&&(r=a.length),a.splice(r,0,e)
        }

      }

      , {

        key:"finished",value:function() {

          var e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:this.viewUpdater.view.pageCount,t=!(arguments.length>1&&void 0!==arguments[1])||arguments[1],n=this.viewUpdater.view;

          if(n.pageCount) {

            var a=n.getLayoutPageCache(e-1,2);

            if(!a)return!1;

            var o=this.primeHostAgent().packToolkit,i=o.lanePolicy,r=o.notesPolicy,s=i.getFinalPackInHost(a),l=a.range,p=this.viewUpdater.document,u=t?p.concernRanges[0]:p.getSubDocRange(c.MainText);

            if(!s)return!1;

            if(s.footnotes&&s.footnotes.settled&&s.footnotes.settled.length)return!1;

            if(s.endnotes&&s.endnotes.settled&&s.endnotes.settled.length)return!1;

            var g=s.calcBrokenInfo();

            if(g.brokenLines||!Object.keys(g).length)return!1;

            if((l?l.pos+l.len:g.lastUnbrokenLine.range.end)===u.pos+u.len)return!(u.len===p.getMainTextLength()&&!s.endnotes&&!p.endnotes.rangeClass.tree.empty()&&r.collectEndnotes(u.len-1).length)
          }

          return!1
        }

      }

      , {

        key:"dockPack",value:function(e,t) {

          var n=e.rect;

          this.primeHostAgent().packToolkit.lanePolicy.dockPackInHost(e,t),e.backupInfo= {

          }

          ,e.backupInfo.oldRect=n,e.backupInfo.oldTextHeight=e.textHeight
        }

      }

      , {

        key:"checkBeforeUpdate",value:function(e,t) {

          var n=e.host;

          if(Math.round(e.rect.top)!=Math.round(e.backupInfo.oldRect.top)&&(n.conflicting=!0),e.isBalanced) {

            if(n.conflicting)return oo;

            e.rect=e.backupInfo.oldRect
          }

          return to
        }

      }

      , {

        key:"pushNextPack",value:function(e,t) {

          if(!e.pendingLines||!e.pendingLines.length) {

            var n=this.primeHostAgent().packToolkit.lanePolicy,a=e.host;

            if(n.isFinalPackInHost(e)) {

              var o=a.mainpages.indexOf(e);

              if(o<a.mainpages.length-1) {

                var i=o+1,r=a.mainpages.length-i;

                this.clearPacks(a,i,r,t)
              }

            }

            n.isFinalPackInHost(e)?this.primeHostAgent().pushNextHost(e):n.pushNextPackInHost(e,t)
          }

        }

      }

      , {

        key:"clearPacks",value:function(e,t,n,a) {

          e.renderInfo&&(e.renderInfo.removed||(e.renderInfo.removed=[]));

          for(var o=function(t) {

            var n=e.mainpages[t];

            n.renderInfo&&e.renderInfo.removed.push(n.renderInfo),a.packUpdater.killPack(n),e.hostPendings.forEach((function(t) {

              if(n===t.pack)return e.hostPendings.splice(e.hostPendings.indexOf(t),1),void e.pagePendings.splice(e.pagePendings.indexOf(t),1)
            }

            ))
          }

          ,i=t;

          i<t+n;

          ++i)o(i);

          e.mainpages.splice(t,n)
        }

      }

      , {

        key:"updateHost",value:function(e,t) {

          var n=this.makeHostStatus(t),a=e.hostPendings;

          if(!this.checkHost||this.checkHost(e,n)) {

            for(k("[typo] Enter host("+e.layoutName+") conflicting("+e.conflicting+") at level "+(this.getTableLevel()||0)),this.enterHost(e,n);

            a.length>0;

            ) {

              var o=a.pop(),i=o.pack;

              this.bindPackToolkit(i,n),this.dockPack(i,n);

              var r=this.checkBeforeUpdate(i,n);

              this.actionInPackState(r,i,n,t),r===to&&(n.packUpdater.updatePack(i,n),o.settled=!0,(r=this.checkAfterUpdate(i))===no&&0===a.length&&(r=this.checkFootnotesNum(e,n)),this.actionInPackState(r,i,n,t))
            }

            this.leaveHost(e,n),k("[typo] Leave host("+e.layoutName+") at level "+(this.getTableLevel()||0))
          }

        }

      }

      , {

        key:"actionInPackState",value:function(e,t,n,a) {

          switch(e) {

            case eo:this.dropPack(t,n);

            break;

            case ao:this.reBalance(t,n,a);

            break;

            case oo:this.reLayout(t,n);

            break;

            case no:this.cachePackInfo(t,n),this.pushNextPack(t,n)
          }

        }

      }

      , {

        key:"dropPack",value:function(e,t) {

          var n=e.host;

          this.primeHostAgent().pushNextHost(e);

          var a=n.mainpages.indexOf(e);

          this.clearPacks(n,a,n.mainpages.length-a,t)
        }

      }

      , {

        key:"reBalance",value:function(e,t,n) {

          var a=this.makeHostStatus(n);

          a.lookaheadPosOfLayers=t.lookaheadPosOfLayers,this.balanceUpdate(e,a),this.pushNextPack(a.lastPack,t)
        }

      }

      , {

        key:"reLayout",value:function(e,t) {

          var n=this,a=this.primeHostAgent().packToolkit.lanePolicy,o=e.section,i=e.host,r=a.getPacksInSection(i,o),s=a.getPrevPack(r[0]);

          t.lookaheadPosOfLayers=s&&s.range?s.range.pos+s.range.len:0,i.renderInfo&&(i.renderInfo.removed||(i.renderInfo.removed=[]),r.forEach((function(e) {

            e.renderInfo&&i.renderInfo.removed.push(e.renderInfo)
          }

          ))),r.forEach((function(e) {

            e.isBalanced=!1,t.packUpdater.killPack(e),n.pendingAt(e,0)
          }

          ))
        }

      }

      , {

        key:"checkParaRule",value:function(e) {

          var t=this.viewUpdater.document,n=e.viewPage;

          e.range&&(t.getDataLogic("final").getPapx(e.range.pos).prop.getPropVal("page_break_before")&&(n.disableBalance=!0))
        }

      }

      , {

        key:"checkAfterUpdate",value:function(e) {

          if(!(e.lines.length>0||e.pendingLines&&e.pendingLines.length>0||e.footnotes&&e.footnotes.prevSettled&&e.footnotes.prevSettled.length||e.endnotes))return e.isBalanced?oo:eo;

          var t=e.section,n=t.getColumnsCount();

          if(n<=1||!e.range)return no;

          this.checkParaRule(e);

          var a=e.host,o=this.primeHostAgent().packToolkit.lanePolicy,i=this.viewUpdater.document.sections.getSection(t.end),r=o.getPacksInSection(a,t).indexOf(e),s=this.balanceUpdater.isSectionEnd([e],t);

          if(s&&(o.isFinalPackInHost(e)||a.disableBalance||o.hasFootnotes(a.mainpages)))return no;

          if(e.isBalanced) {

            if(e.forceReLayout)return oo;

            if(r!=n-1)return no;

            var l=this.effectByWrap(a,e),p=Math.round(e.backupInfo.oldTextHeight)!=Math.round(e.textHeight);

            return s?p?l?oo:ao:no:oo
          }

          return s&&o.compatWidthNextSection(t,i)?ao:no
        }

      }

      , {

        key:"effectByWrap",value:function(e,t) {

          var n=!1;

          return un.collectCardsBetween(e.layers.topCards, {

            begin:t.range.pos,end:t.range.pos+t.range.len
          }

          ,(function(e) {

            n=!0
          }

          )),n||un.collectCardsBetween(e.layers.textframes, {

            begin:t.range.pos,end:t.range.pos+t.range.len
          }

          ,(function(e) {

            n=!0
          }

          )),n||t.lines.forEach((function(e) {

            e.sublines&&e.sublines.length>0&&(n=!0)
          }

          )),n
        }

      }

      , {

        key:"collectPacksInSection",value:function(e) {

          var t=[],n=e.section,a=e.host,o=n.getColumnsCount();

          if(a.mainpages.forEach((function(e) {

            e.section===n&&t.push(e)
          }

          )),t.length<o)for(var i=this.primeHostAgent().packToolkit.lanePolicy,r=o-t.length,s=e,l=0;

          l<r;

          ++l) {

            var p=i.fillPackInSection(s,n);

            s=p,t.push(p)
          }

          return t
        }

      }

      , {

        key:"initBalanceStatus",value:function(e,t,n,a) {

          var o=t,i=(n+a)/2;

          e.balanceStatus= {

          }

          ,e.balanceStatus.testHeight=i,e.balanceStatus.beginHeight=n,e.balanceStatus.endHeight=a,e.balanceStatus.balancePacks=o
        }

      }

      , {

        key:"balanceUpdate",value:function(e,t) {

          var n=this,a=e.host,o=Number.MAX_SAFE_INTEGER,i=Number.MIN_SAFE_INTEGER,r=e.textflow,s=r.corX,l=r.isReverseLine,p=void 0;

          switch(s) {

            case"T2B":p=l?e.rect.left:e.rect.right;

            break;

            case"B2T":p=e.rect.left;

            break;

            default:p=e.rect.top
          }

          var u=this.collectPacksInSection(e);

          u.forEach((function(e) {

            var t=e.getTextRect().height;

            o=o>t?t:o,i=i<t?t:i
          }

          )),this.initBalanceStatus(t,u,o,i),u.forEach((function(e) {

            switch(s) {

              case"T2B":l?(e.rect.left=p,e.rect.right=p+t.balanceStatus.testHeight):(e.rect.right=p,e.rect.left=p-t.balanceStatus.testHeight);

              var o=e.rect.width,i=e.rect.height;

              e.rect.updateBySize(i,o);

              break;

              case"B2T":e.rect.left=p,e.rect.right=p+t.balanceStatus.testHeight;

              var r=e.rect.width,u=e.rect.height;

              e.rect.updateBySize(u,r);

              break;

              default:e.rect.top=p,e.rect.bottom=p+t.balanceStatus.testHeight
            }

            n.balanceUpdater.pendingAt(e,0),e._calculateTransposedCoordination(),e.isBalanced=!0,n.checkPendingForBalance(a,e)
          }

          )),a.conflicting=!0,this.balanceUpdater.balanceUpdate(a,t)
        }

      }

      , {

        key:"checkPendingForBalance",value:function(e,t) {

          var n=this;

          e.hostPendings.forEach((function(e) {

            t!==e.pack||e.hostUpdater===n.balanceUpdater||(e.hostUpdater=n.balanceUpdater)
          }

          ))
        }

      }

      , {

        key:"enterPage",value:function(e,t) {

          var n=this;

          e.mainpages.forEach((function(e) {

            e.footnotes&&n.viewUpdater.noteUpdater.clearInvalidNotes(e.footnotes,e.textflow)
          }

          )),this.mixin_DOCPageUpdater_enterPage(e,t)
        }

      }

      , {

        key:"checkFootnotesNum",value:function(e,t) {

          var n=this,a=[];

          e.mainpages.forEach((function(e) {

            e.footnotes&&e.range&&a.push(e.range)
          }

          ));

          var o=window.APP.data.doc.notesRefNumManager.checkNum(e,a);

          return o&&o.length?(Object(ze.f)(o).forEach((function(e) {

            var t= {

              begin:e.pos,end:e.pos+e.len,lines:[]
            }

;

            n.viewUpdater.pendingByOutdatedRange(t)
          }

          )),to):no
        }

      }

      ]),e
    }

    ();

    p.a.mix(io,Da);

    var ro=n("ad5e"),so=n("4909"),lo=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCLanePolicy",base:hn,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCLanePolicy_init(e)
        }

      }

      , {

        key:"getPacksInHost",value:function(e) {

          var t=[];

          return e.header&&t.push(e.header),e.footer&&t.push(e.footer),t
        }

      }

      , {

        key:"dropPacksInHost",value:function(e) {

          e.header&&(this.hostUpdater.selectPackToolkit(e.header),this.hostAgent.packToolkit.packUpdater.killPack(e.header)),e.footer&&(this.hostUpdater.selectPackToolkit(e.footer),this.hostAgent.packToolkit.packUpdater.killPack(e.footer))
        }

      }

      ]),e
    }

    ();

    p.a.mix(lo,hn);

    var po=function(e) {

      function t() {

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).apply(this,arguments))
      }

      return re()(t,e),l()(t,[ {

        key:"markPendingCards",value:function(e,t,n) {

          var a=this;

          if(this.layers) {

            var o=this.layers,i=t.bodyRange,r= {

              begin:n,end:i.pos+i.len
            }

;

            un.collectCardsBetween(o.embedShapes,r,(function(n) {

              a._detachShape(e,t,n)
            }

            ))
          }

        }

      }

      ]),t
    }

    (Ta),uo=function(e) {

      function t() {

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).apply(this,arguments))
      }

      return re()(t,e),l()(t,[ {

        key:"markPendingCards",value:function(e,t,n) {

          var a=this;

          if(this.layers) {

            var o=this.layers,i=t.bodyRange,r= {

              begin:n,end:i.pos+i.len
            }

;

            un.collectCardsBetween(o.topCards,r,(function(n) {

              n.isWrap&&n.pos<t.hostStatus.lookaheadPosOfLayers||n.layoutInCell&&a._detachShape(e,t,n)
            }

            )),un.collectCardsBetween(o.bottomCards,r,(function(n) {

              n.layoutInCell&&a._detachShape(e,t,n)
            }

            )),un.collectCardsBetween(o.textframes,r,(function(n) {

              n.isWrap&&n.pos<t.hostStatus.lookaheadPosOfLayers||a._detachShape(e,t,n)
            }

            )),this.notLayoutInCellPolicy.markPendingCardsBetween(e,t,r)
          }

        }

      }

      , {

        key:"afterCommit",value:function(e,t,n) {

          var a=t.hostStatus.host.contentPage,o=a.mainpages||[];

          return this.intersectByWraps(a,o,n)
        }

      }

      , {

        key:"_commitSnippets",value:function(e,t,n) {

          var a=this;

          this.snippetCards.forEach((function(o) {

            k("[typo]    Commit snippet card("+o.begin+", "+o.end+") at page("+o.viewPage.layout_index+")"),"footer"===e.footer_type&&ba.adjustCardPos(o),a.notAllowoverPolicy.commit(o),a._attachShape(e,t,o),n&&n(o)
          }

          )),this.snippetCards=[]
        }

      }

      , {

        key:"revert",value:function(e,t,n) {

        }

      }

      ]),t
    }

    (xa),co=function() {

      function e(t,n,a) {

        r()(this,e),this.init(t,n,a)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCHostAgent",base:Pt,methodName:"init"
          }

          , {

            baseName:"DOCHostAgent",base:Pt,methodName:"onPackDone"
          }

          , {

            baseName:"DOCHostAgent",base:Pt,methodName:"onLeavePack"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t,n) {

          this.mixin_DOCHostAgent_init(e,t),this.isFooter=n
        }

      }

      , {

        key:"mateOf",value:function(e) {

          return this.isFooter?"footer"==e.footer_type:"header"==e.footer_type
        }

      }

      , {

        key:"makePackToolkit",value:function() {

          return {

            packUpdater:this.makePackUpdater(),lanePolicy:new lo(this),layersPolicy:new uo(this),embedPolicy:new po(this)
          }

        }

      }

      , {

        key:"makePackUpdater",value:function() {

          return new ln(this,this.hostUpdater.makeLinePolicies(this),[])
        }

      }

      , {

        key:"calcBodyRange",value:function(e,t) {

          var n=e.viewPage,a=n.section,o=so.g(!this.isFooter,n.isSecFirstPage&&a.isFirstDiff(),n.pageNum%2==0&&a.isOddEvenDiff()),i=a.pos,r=this.document.getHeaderFooterRange(i,o);

          return r||(console.log("Header/Footer body range not found"),r= {

            pos:0,len:0
          }

          ),r
        }

      }

      , {

        key:"getUsableHeightOfPack",value:function(e) {

          return.5*e.viewPage.outer_rect.height
        }

      }

      , {

        key:"calcPackRect",value:function(e) {

          var t=O.a.initByRawRect(e.rect);

          if(e.lines&&e.lines.length) {

            var n=e.viewPage,a=e.lines[e.lines.length-1].getLineBottom(),o=this.getUsableHeightOfPack(e);

            a>o&&(a=o);

            var i=n.section,r=Object(B.j)(i.getPageHeader2Top()),s=Object(B.j)(i.getPageFooter2Bottom());

            this.isFooter?(e.rect.bottom=n.outer_rect.height-s,e.rect.top!==e.rect.bottom-a&&e.renderInfo&&(e.renderInfo.moved=!0),e.rect.top=e.rect.bottom-a):(e.rect.top!==r&&e.renderInfo&&(e.renderInfo.moved=!0),e.rect.top=r,e.rect.bottom=r+a)
          }

          return!O.a.equal(e.rect,t)
        }

      }

      , {

        key:"getFieldZonePolicies",value:function() {

          return this.fieldZonePolicies||(this.fieldZonePolicies=[new Ua.a,new Aa.a,new mn,new Za]),this.fieldZonePolicies
        }

      }

      , {

        key:"getFootnoteEndnotePolicies",value:function() {

          return[]
        }

      }

      , {

        key:"onParaDone",value:function(e,t) {

          return U.c.Pass
        }

      }

      , {

        key:"onPackDone",value:function(e,t) {

          this.mixin_DOCHostAgent_onPackDone(e,t),this.calcPackRect(e)&&(t.hostStatus.host.conflicting=!0);

          var n=this.packToolkit.layersPolicy.commit(e,t);

          n&&n.packs.length&&this.pendingByIntersectInfo(n)
        }

      }

      , {

        key:"pendingByIntersectInfo",value:function(e) {

          var t=e.host,n=t.isDecorativePage?this:this.hostUpdater.viewUpdater.contentUpdater.contentAgent;

          e.packs.forEach((function(e) {

            n.hostUpdater.pendingAt(e.pack,0)
          }

          )),t.conflicting=!0
        }

      }

      , {

        key:"onLeavePack",value:function(e,t) {

          this.mixin_DOCHostAgent_onLeavePack(e,t),delete t.hostStatus.lookaheadPosOfLayers
        }

      }

      ]),e
    }

    ();

    p.a.mix(co,Pt);

    var go=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCPageUpdater",base:Da,methodName:"init"
          }

          , {

            baseName:"DOCPageUpdater",base:Da,methodName:"updatePage"
          }

          , {

            baseName:"DOCPageUpdater",base:Da,methodName:"leaveHost"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCPageUpdater_init(e)
        }

      }

      , {

        key:"initHostPolicies",value:function() {

          this.headerPolicy=new co(this,this.viewUpdater.view,!1),this.footerPolicy=new co(this,this.viewUpdater.view,!0),this.hostAgents=[this.headerPolicy,this.footerPolicy]
        }

      }

      , {

        key:"updatePage",value:function(e,t) {

          this.mixin_DOCPageUpdater_updatePage(e,t)
        }

      }

      , {

        key:"pushDecorativePage",value:function(e,t) {

          var n=this.viewUpdater.view,a=e.section,o=e.isSecFirstPage,i=e.pageNum,r=a.getPageMargin(),s=e.gutterMargin,l=Object(B.j)(a.getPageWidth()),p=Object(B.j)(a.getPageHeight()),u=Object(B.j)(r.left+s.left),c=l-Object(B.j)(r.right+s.right),g=Object(B.j)(a.getPageHeader2Top()),h=p-Object(B.j)(r.bottom);

          if(this.getHeader(a,o,i)) {

            var d=this.makesureDecorativePage(e,t);

            if(!d.header) {

              var y=new ro.a( {

                parent:d,viewPage:d,coorSystem:e.coorSystem
              }

              , {

                compose:n.compose
              }

              );

              y.rect=O.a.initByRawRect( {

                left:u,top:g,right:c,bottom:g
              }

              ),y.footer_type="header",this.pendingToHost(y,d),d.header=y,e.header=y
            }

          }

          if(this.getFooter(a,o,i)) {

            var f=this.makesureDecorativePage(e,t);

            if(!f.footer) {

              var v=new ro.a( {

                parent:f,viewPage:f,coorSystem:e.coorSystem
              }

              , {

                compose:n.compose
              }

              );

              v.rect=O.a.initByRawRect( {

                left:u,top:h,right:c,bottom:h
              }

              ),v.footer_type="footer",this.pendingToHost(v,f),f.footer=v,e.footer=v
            }

          }

          if(e.decorativePage&&this.isDecorativePageExpired(e)) {

            var k=e.decorativePage;

            this.killPage(k),this.bindContentPage(k,e),k.header&&this.pendingToHost(k.header,k),k.footer&&this.pendingToHost(k.footer,k)
          }

          e.decorativePage&&!e.decorativePage.inner_rect&&(e.decorativePage.inner_rect=O.a.initByRawRect( {

            left:Object(B.j)(r.left),top:Object(B.j)(r.top),right:l-Object(B.j)(r.right),bottom:p-Object(B.j)(r.bottom)
          }

          ))
        }

      }

      , {

        key:"makesureDecorativePage",value:function(e,t) {

          return e.decorativePage||(e.decorativePage=this.viewUpdater.pageFactory.makePage(t),this.bindContentPage(e.decorativePage,e)),e.decorativePage
        }

      }

      , {

        key:"bindContentPage",value:function(e,t) {

          e.isDecorativePage=!0,e.section=t.section,e.sectionIndex=t.sectionIndex,e.isSecFirstPage=t.isSecFirstPage,e.pageNum=t.pageNum,e.outer_rect=t.outer_rect,e.contentPage=t,t.decorativePage=e,Object.defineProperty(e,"layout_index", {

            get:function() {

              return this.contentPage.layout_index
            }

          }

          )
        }

      }

      , {

        key:"getHeader",value:function(e,t,n) {

          var a=this.viewUpdater.document;

          return t&&e.isFirstDiff()?a.getHeaderFooterRange(e.pos,so.d):a.getHeaderFooterRange(e.pos,!e.isOddEvenDiff()||n%2?so.f:so.b)
        }

      }

      , {

        key:"getFooter",value:function(e,t,n) {

          var a=this.viewUpdater.document;

          return t&&e.isFirstDiff()?a.getHeaderFooterRange(e.pos,so.c):a.getHeaderFooterRange(e.pos,!e.isOddEvenDiff()||n%2?so.e:so.a)
        }

      }

      , {

        key:"enterPage",value:function(e,t) {

        }

      }

      , {

        key:"getMentionedPosByScenePath",value:function(e) {

          var t=-1,n=this.selectScopeInfo(e),a=n.host,o=n.pack,i=n.line;

          return i&&(t=o.lines.indexOf(i)),-1===t&&(t=o.lines.length), {

            viewPage:a,hfPack:o,lineIndex:t
          }

        }

      }

      , {

        key:"pendingToPage",value:function(e,t) {

          var n=this;

          this.viewUpdater.schedulerUpdateTask();

          var a=e.host.viewPage.pagePendings,o=this.selectScenePath(t),i=this.getMentionedPosByScenePath(o),r=a.findIndex((function(e) {

            var a=e.pack.getWholePath(),o=n.compareMentionedPos(n.getMentionedPosByScenePath(n.selectScenePath(a)),i);

            return 0!==o?o<0:a.length<t.length
          }

          ));

          -1===r&&(r=a.length),a.splice(r,0,e)
        }

      }

      , {

        key:"compareMentionedPos",value:function(e,t) {

          return e.viewPage===t.viewPage?e.hfPack===t.hfPack?e.lineIndex-t.lineIndex:this.getHFPackIndex(e.hfPack)-this.getHFPackIndex(t.hfPack):this.getViewPageIndex(e.viewPage)-this.getViewPageIndex(t.viewPage)
        }

      }

      , {

        key:"getHFPackIndex",value:function(e) {

          return"header"==e.footer_type?0:1
        }

      }

      , {

        key:"getViewPageIndex",value:function(e) {

          return e.layout_index
        }

      }

      , {

        key:"rootScope",value:function() {

          return {

            from:1,to:3
          }

        }

      }

      , {

        key:"mateByScenePath",value:function(e) {

          var t=this.selectScopeInfo(e),n=t.host,a=t.pack;

          return n.footer===a||n.header===a
        }

      }

      , {

        key:"selectScopeInfo",value:function(e) {

          return {

            line:e[3],pack:e[2],host:e[1]
          }

        }

      }

      , {

        key:"makeHostStatus",value:function(e) {

          return new Ja(e)
        }

      }

      , {

        key:"isInFooter",value:function(e) {

          var t=this.selectScopeInfo(this.selectScenePath(e.getWholePath()));

          return t.pack===t.host.footer
        }

      }

      , {

        key:"leaveHost",value:function(e,t) {

          e.conflicting&&e.contentPage&&(e.contentPage.conflicting=!0),this.mixin_DOCPageUpdater_leaveHost(e,t)
        }

      }

      , {

        key:"isDecorativePageExpired",value:function(e) {

          var t=e.decorativePage;

          return!!t&&(void 0!==t.layout_index&&t.layout_index!==e.layout_index)
        }

      }

      ]),e
    }

    ();

    p.a.mix(go,Da);

    var ho=n("05eb"),yo=function() {

      function e(t,n) {

        r()(this,e),this.data=t,this.viewUpdater=n,this.view=t.typoinfo
      }

      return l()(e,[ {

        key:"freePage",value:function(e) {

        }

      }

      , {

        key:"makePage",value:function(e) {

          var t=this.view,n=new ho.a(t,t.compose, {

          }

          ),a=e.sectionInfo.section,o=Object(B.j)(a.getPageWidth()),i=Object(B.j)(a.getPageHeight()),r=Math.max(50,(t.width-o)/2);

          n.outer_rect=O.a.initByOriginAndSize( {

            x:r,y:0
          }

          , {

            width:o,height:i
          }

          );

          var s=a.getPageMargin();

          return n.coreRectWithoutHF=O.a.initByRawRect( {

            left:Object(B.j)(s.left),top:Object(B.j)(s.top),right:o-Object(B.j)(s.right),bottom:i-Object(B.j)(s.bottom)
          }

          ),n
        }

      }

      ]),e
    }

    (),fo=n("ea42"),vo=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCLanePolicy",base:hn,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCLanePolicy_init(e)
        }

      }

      , {

        key:"freePack",value:function(e) {

        }

      }

      , {

        key:"dropPackOfCell",value:function(e) {

          var t=this,n=function(n) {

            var a=t.hostAgent.packToolkit,o=a.embedPolicy,i=a.layersPolicy,r=a.packUpdater,s=a.notesPolicy;

            o.reset(n),i.reset(n),s&&s.reset(e.cell_page),r.killPack(n)
          }

;

          e.cell_page&&(n(e.cell_page),delete e.cell_page),e.diagCell&&e.diagCell.pages.forEach((function(e) {

            n(e)
          }

          ))
        }

      }

      , {

        key:"dropPacksInHost",value:function(e) {

        }

      }

      , {

        key:"getPacksInHost",value:function(e) {

        }

      }

      , {

        key:"dockNextPackInHost",value:function(e,t) {

        }

      }

      , {

        key:"acceptUpdatingLine",value:function(e,t) {

          var n=t.updatingLine,a=n.before_space||0,o=n.after_space||0,i=n.border&&n.border.before_width||0,r=n.border&&n.border.after_width||0,s=t.hostStatus.host,l=s.maxBottomBorder||0,p=s.maxBottomMargin||0,u=t.updatingLineTop+n.rect.height;

          u+=a+o+i+r+l+p;

          var c=t.hostStatus,g=!1;

          return!(g=c.outerReUpdate?Object(N.f)(c.outerMaxUseableHeight-e.rect.top,u):Object(N.f)(this.hostAgent.getUsableHeightOfPack(e),u))&&n.range.end===t.bodyRange.pos+t.bodyRange.len&&Object(En.h)(e.lines.length-1,e,t.dataStatus.glyphpool,!1)&&(g=!0),g
        }

      }

      ]),e
    }

    ();

    p.a.mix(vo,hn);

    var ko=function() {

      function e(t,n) {

        r()(this,e),this.init(t,n)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCHostAgent",base:Pt,methodName:"init"
          }

          , {

            baseName:"DOCHostAgent",base:Pt,methodName:"onEnterPack"
          }

          , {

            baseName:"DOCHostAgent",base:Pt,methodName:"onPackDone"
          }

          , {

            baseName:"DOCHostAgent",base:Pt,methodName:"onLeavePack"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t) {

          this.mixin_DOCHostAgent_init(e,t)
        }

      }

      , {

        key:"makePackToolkit",value:function() {

          return {

            packUpdater:this.makePackUpdater(),lanePolicy:new vo(this),layersPolicy:new xa(this),embedPolicy:new Ta(this),notesPolicy:new Oa(this)
          }

        }

      }

      , {

        key:"makePackUpdater",value:function() {

          return new ln(this,this.hostUpdater.sceneUpdater.makeLinePolicies(this),[])
        }

      }

      , {

        key:"calcBodyRange",value:function(e,t) {

          var n=t.hostStatus.outerRowData.cellDatas[t.updatingCellIndex];

          if(n) {

            var a= {

              pos:n.begin,len:n.end-n.begin
            }

;

            return void 0!==t.diagIndex&&(a=Hn(a,t.diagIndex,t.dataStatus.data.doc)),a
          }

          return {

            pos:0,len:0
          }

        }

      }

      , {

        key:"getUsableHeightOfPack",value:function(e) {

          if(e.host.rowHeight&&e.host.rowHeight.exactly)return Number.MAX_SAFE_INTEGER;

          if(e.host.isHeaderRow||e.host.isRepeatHeaderRow)return Number.MAX_SAFE_INTEGER;

          if(e.parent.diagCell||e.parent.isTranspose)return Number.MAX_SAFE_INTEGER;

          if(e.host.cantSplit&&(1!=e.host.layer||window.APP.data.doc.compatMode<15))return Number.MAX_SAFE_INTEGER;

          var t=this.hostUpdater.sceneUpdater,n=e.getScenePath(),a=t.rootScope(n),o=t.selectScopeInfo(n),i=t.selectHostAgent(o.pack);

          if(!i.isAllowTableBreak())return Number.MAX_SAFE_INTEGER;

          var r=i.getUsableHeightOfPack(o.pack);

          return n.slice(a.to).forEach((function(e) {

            r-=e.rect.top
          }

          )),r
        }

      }

      , {

        key:"getUsableWidthOfPack",value:function(e) {

          return e.parent.isTranspose?e.rect.height:e.rect.width
        }

      }

      , {

        key:"onEnterPack",value:function(e,t) {

          var n=t.hostStatus.host,a=e.parent;

          if(t.updatingCellIndex=n.tablecells.indexOf(a),a.diagCell?t.diagIndex=a.diagCell.pages.indexOf(e):delete t.diagIndex,this.mixin_DOCHostAgent_onEnterPack(e,t),t.hostStatus.outerStartFromScratch||this.hostUpdater.mementoForTableCell(e,t),void 0===t.diagIndex)a.isTranspose||(e.rect.bottom=Number.MAX_SAFE_INTEGER,a.rect.bottom=Number.MAX_SAFE_INTEGER);

          else {

            var o=a.rect;

            if(t.hostStatus.lastTableLine)o=O.a.initByOriginAndSize(o.origin, {

              width:o.width,height:t.hostStatus.lastTableLine.rect.bottom-t.hostStatus.host.rect.top
            }

            );

            else if(a.nextMergedCell) {

              for(var i=a.nextMergedCell;

              i.nextMergedCell;

              )i=i.nextMergedCell;

              o=O.a.initByOriginAndSize(o.origin, {

                width:o.width,height:i.parent.rect.bottom-t.hostStatus.host.rect.top
              }

              )
            }

            var r=t.hostStatus.outerRowData.cells[t.updatingCellIndex].diagonals;

            a.diagShapes=zn(t.diagIndex,r,o),a.layers||(a.layers=n.createLayersByPack(e)),a.diagShapes.forEach((function(e) {

              a.layers.commitCard(e)
            }

            ))
          }

        }

      }

      , {

        key:"onPackDone",value:function(e,t) {

          this.adjCellPackHeight(e,t),this.mixin_DOCHostAgent_onPackDone(e,t)
        }

      }

      , {

        key:"onLeavePack",value:function(e,t) {

          this.mixin_DOCHostAgent_onLeavePack(e,t);

          var n=e.parent;

          n.diagShapes&&(n.diagShapes.forEach((function(e) {

            n.layers.removeCard(e)
          }

          )),delete n.diagShapes)
        }

      }

      , {

        key:"adjCellPackHeight",value:function(e,t) {

          if(void 0===t.diagIndex&&!e.parent.isTranspose) {

            var n=0;

            if(e.lines&&e.lines.length>0) {

              var a=e.lines[e.lines.length-1];

              Object(En.h)(e.lines.length-1,e,t.hostStatus.dataStatus.glyphpool,!1)?(n=a.rect.top,n-=a.border.before_width||0,n-=a.before_space||0):(n+=a.rect.bottom,n+=a.border.after_width||0,n+=a.after_space||0)
            }

            e.rect.bottom=e.rect.top+n;

            var o=t.hostStatus.host.selectLayersByPack(e);

            o&&e.range&&o.collectWrapCardsByRange(e.range.pos,e.range.pos+e.range.len).forEach((function(t) {

              e.rect.bottom=Math.max(e.rect.bottom,t.rect.bottom)
            }

            ))
          }

        }

      }

      , {

        key:"getUsableHeightOfLine",value:function(e) {

          return this.hostUpdater.getUpperUpdater().selectHostAgent(e.parent).getUsableHeightOfPack(e.parent)-e.rect.top+1
        }

      }

      , {

        key:"intersectByRange",value:function(e,t) {

          var n=this,a= {

            host:e,packs:[],wraps:[]
          }

;

          return e.tablecells.forEach((function(e) {

            e.cell_page&&n.intersectPackByRange(e.cell_page,t,a),e.diagCell&&e.diagCell.pages.forEach((function(e) {

              n.intersectPackByRange(e,t,a)
            }

            ))
          }

          )),a
        }

      }

      , {

        key:"onLineDoneEx",value:function(e,t) {

          return this.packToolkit.notesPolicy.onCollectTextLineForCell(t.lastLine,t.hostStatus.host),U.c.Pass
        }

      }

      ]),e
    }

    ();

    p.a.mix(ko,Pt);

    var mo=n("2595"),Po=n("a07e"),bo=n.n(Po),To=n("da08"),xo=function(e) {

      function t() {

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).apply(this,arguments))
      }

      return re()(t,e),l()(t,[ {

        key:"initWrapTools",value:function() {

          var e;

          this.wrapTools=(e= {

          }

          ,bo()(e,at.e,lt),bo()(e,at.d,pt),bo()(e,at.f,ct),bo()(e,at.c,ut),e)
        }

      }

      , {

        key:"getMetrixParent2Local",value:function(e,t) {

          for(var n=new Sa.a.Matrix2D,a=e.parent;

          a!==t;

          )n.translate(-a.rect.left,-a.rect.top),a=a.parent;

          return n
        }

      }

      , {

        key:"collectWrapCards",value:function(e,t,n,a,o) {

          var i=ot.a.getMatrixLocal2Parent(e,e.parent).clone().invert(),r=t.selectLayersByPack(e),s=t.decorativePage&&t.decorativePage.selectLayersByPack(e)||null,l=[],p=n.top,u=n.bottom,c=function(t) {

            t.collectWrapCardsByRect(n).forEach((function(t) {

              var r=ot.a.transformRect(i,t.getWrapBoundary());

              if(r.intersect(e.rect)) {

                if(a)if(0===t.visualRotation&&(r.top>=n.bottom||r.bottom<=n.top)) {

                  var s=t.shapeProperty&&t.shapeProperty.outline&&t.shapeProperty.outline.width;

                  if(s&&Object(B.i)(Object(To.b)(s))<2.25)return
                }

                var c=window.APP.data.doc.settings.getLayoutAutoShapesAsWord97();

                if(0!==r.height||!c) {

                  switch(t.wrap_mode) {

                    case at.c:case at.f:n.top=p,n.bottom=u;

                    break;

                    case at.e:case at.d:n.top=o.top,n.bottom=o.bottom
                  }

                  O.a.intersects(n,t.getWrapBoundary())&&l.push(t)
                }

              }

            }

            ))
          }

;

          return s&&c(s),r&&c(r),l
        }

      }

      , {

        key:"adjustUpdatingLine",value:function(e,n) {

          if(e.viewPage.isDecorativePage&&e.layoutType!==rn.c.CellPage)return!0;

          var a=Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"adjustUpdatingLine",this).call(this,e,n),o=n.updatingLine,i=this.hostAgent.getUsableHeightOfPack(o.parent);

          return a&&n.forceAccept&&n.updatingLineTop>i&&(n.updatingLineTop=o.originTop),a
        }

      }

      ]),t
    }

    (mt),So=n("7890"),_o=n("1f84"),wo=n("28bd"),Co=function() {

      function e(t,n,a) {

        r()(this,e),this.view=t,this.outerAgent=n,this.outerUpdater=a,this.initWrapTools()
      }

      return l()(e,[ {

        key:"initWrapTools",value:function() {

          this.wrapTools= {

          }

        }

      }

      , {

        key:"freeLine",value:function(e) {

        }

      }

      , {

        key:"killLine",value:function(e) {

          this.getInnerUpdater().killTableLine(e)
        }

      }

      , {

        key:"mateByLine",value:function(e) {

          return e.layoutType===S.c.TableLine
        }

      }

      , {

        key:"mateOf",value:function(e,t) {

          return t.dataStatus.papx.prop.getPropVal("nest_level")>this.outerUpdater.getTableLevel()
        }

      }

      , {

        key:"makeLine",value:function(e,t) {

          var n=this.getInnerTableLevel(),a=Object(An.b)(t.dataStatus.final,t.dataStatus.pos,n);

          return t.rowData=a[0],this.makeTableLine(e,t,a[0],a[1])
        }

      }

      , {

        key:"updateLine",value:function(e,t) {

          var n= {

            dataStatus:t.dataStatus,rowData:t.rowData,startFromScratch:!0,lastLineIsBrokenAfter:e.lines.length>1&&t.lastLine.isBrokenAfter,enterHostStatus:t.hostStatus.enterHostStatus,enterFromeTable:t.hostStatus.outerEnterFromeTable
          }

          ,a=t.updatingLine;

          this.initTableLine(e,t,a);

          var o=this.getInnerUpdater();

          this.pendingToTableLine(a,o),o.updateHost(a,n),this.onTableLineEnd(a,n),n.dataStatus.locate(a.range.end),delete t.rowData
        }

      }

      , {

        key:"compatInPack",value:function(e,t) {

          if(t.lastLine&&t.lastLine.layoutType===S.c.TableLine&&0===e.lines.length)return!1;

          if(t.prevBrokenInfo) {

            var n=t.prevBrokenInfo;

            if(n.brokenLines&&e.lines.length<n.brokenLines.length)return!1
          }

          var a=e.pendingLines[0];

          return!a.isBrokenBefore&&!a.hasMergedCell&&t.updatingLineTop===a.rect.top
        }

      }

      , {

        key:"usablePendingLine",value:function(e,t) {

          var n=e.pendingLines;

          return!(!n||0===n.length)&&(t.settledPos===n[0].range.pos&&this.mateByLine(n[0]))
        }

      }

      , {

        key:"reuseUpdatingLine",value:function(e,t) {

          var n=t.updatingLine,a=n.range,o=t.dataStatus.final.specTable.getTapx(a.begin,d.b.Include,this.getInnerTableLevel());

          if(!o.good||a.end!==o.end)return!1;

          var i=this.outerAgent.getUsableHeightOfPack(e)-t.updatingLineTop;

          return n.rowHeight&&n.rowHeight.exactly&&!n.isBrokenAfter?n.rect.height<=i:(!e.isBalanced||!(n.isBrokenAfter||n.isBrokenBefore||n.rect.height>i))&&(null!=n.originLeft&&n.rect.left!=n.originLeft&&n.rect.offset(n.originLeft-n.rect.left,0),this.resetLine(e,t,n),this.moveTableLine(t,i),this.updateTableLine(e,t),this.clearOldStatus(e,t),!0)
        }

      }

      , {

        key:"updateTableLine",value:function(e,t) {

          var n=t.updatingLine,a=this.getInnerUpdater(),o=e.lines.length>1&&t.lastLine.isBrokenAfter;

          if(n.hostPendings.length>0) {

            var i= {

              dataStatus:t.dataStatus,startFromScratch:!0,lastLineIsBrokenAfter:o,enterHostStatus:t.hostStatus.enterHostStatus,enterFromeTable:t.hostStatus.outerEnterFromeTable
            }

;

            a.updateHost(n,i),this.onTableLineEnd(n,i),t.dataStatus.locate(n.range.end)
          }

          else {

            if(a.calcTableLineHeight(n),a.adjustTableLineHeight(n),Object(En.c)(n),o)n.isBrokenAfter=o;

            else {

              var r=a.getCellDatas(n);

              n.isBrokenAfter=n.tablecells.some((function(e,t) {

                var n=e.cell_page;

                if(n&&n.lines&&n.lines.length>0) {

                  var a=n.lines[n.lines.length-1];

                  return a.layoutType===S.c.TableLine&&a.isBrokenAfter||a.range.end!==r[t].end
                }

              }

              ))
            }

            if(n.isMovingUp||n.isMovingDown) {

              var s=!1;

              if(n.tablecells&&n.tablecells.some((function(e) {

                if(e.merge_type===We.e.FIRST||e.merge_type===We.e.MIDDLE)return!1;

                if(e.merge_type===We.e.LAST) {

                  var t=Object(En.g)(e.rect.left,n);

                  t&&(t.diagCell||t.isTranspose)&&(s=!0)
                }

                return(e.diagCell||e.isTranspose)&&(s=!0),s
              }

              )),s) {

                var l= {

                  dataStatus:t.dataStatus,startFromScratch:!0,lastLineIsBrokenAfter:o,enterHostStatus:t.hostStatus.enterHostStatus,enterFromeTable:t.hostStatus.outerEnterFromeTable
                }

;

                a.updateHost(n,l),this.onTableLineEnd(n,l),t.dataStatus.locate(n.range.end)
              }

            }

          }

        }

      }

      , {

        key:"resetLine",value:function(e,t,n) {

          var a=t.updatingLineTop-n.rect.top;

          if(n.oldTop=n.rect.top,n.rect.offset(0,a),n.oldIsBrokenBefore=n.isBrokenBefore,n.isHeaderRowProp) {

            var o=this.getLastTableLine(t);

            o&&!o.isHeaderRow||(n.isHeaderRow=!0,n.isRepeatHeaderRow=!1)
          }

          this.initTableLine(e,t,n),n.conflicting=!0
        }

      }

      , {

        key:"moveTableLine",value:function(e,t) {

          var n=this,a=e.updatingLine;

          if(!!a.isBrokenBefore!=!!a.oldIsBrokenBefore||a.hasLayoutNotInCell)a.tablecells.forEach((function(e) {

            var t=e.cell_page;

            t&&n.getInnerUpdater().pendingAt(t,0)
          }

          ));

          else if(a.rect.top===a.oldTop) {

            var o=a.host;

            o.isMovingUp?(a.isMovingUp=!0,this.getInnerUpdater().moveUpHost(a)):o.isMovingDown?(a.isMovingDown=!0,this.getInnerUpdater().moveDownHost(a,t)):o.isUpSize&&(a.isUpSize=!0,this.getInnerUpdater().upHostSize(a,t))
          }

          else a.rect.top<a.oldTop?(a.isMovingUp=!0,this.getInnerUpdater().moveUpHost(a)):(a.isMovingDown=!0,this.getInnerUpdater().moveDownHost(a,t))
        }

      }

      , {

        key:"acceptUpdatingLine",value:function(e,t) {

          return!0
        }

      }

      , {

        key:"commitUpdatingLine",value:function(e,t) {

          this.view.attachTableLine(t.updatingLine)
        }

      }

      , {

        key:"isPageBroken",value:function(e,t) {

          var n=t.lastLine;

          if(n.isBrokenAfter) {

            for(var a=n.tablecells,o=0,i=0;

            i<a.length;

            ++i) {

              var r=a[i],s=r.merge_type;

              if(s===We.e.NONE||s===We.e.LAST) {

                if(r.isBrokenAfter)return!0;

                o++
              }

            }

            if(o==a.length)return!0
          }

          return!1
        }

      }

      , {

        key:"onUpdatingLineRejected",value:function(e,t) {

          return t.lastLine&&t.lastLine.layoutType===S.c.TableLine&&Object(En.c)(t.lastLine,!0),U.c.Pass
        }

      }

      , {

        key:"getInnerTableLevel",value:function() {

          return this.outerUpdater.getTableLevel()+1
        }

      }

      , {

        key:"getInnerUpdater",value:function() {

          var e=this.outerUpdater;

          return e.sceneUpdater.getHostUpdaterAt(e.hostLevel+1)
        }

      }

      , {

        key:"makeRgdxa",value:function(e) {

          var t=[];

          if(e.prop.table_row.rgdxa)e.prop.table_row.rgdxa.forEach((function(e) {

            t.push(e)
          }

          ));

          else {

            t.push(-108);

            var n=!1;

            if(e.cells.forEach((function(e) {

              void 0===e.width||0!==e.width.type?n=!0:t.push(t[t.length-1]+e.width.width)
            }

            )),n)for(var a=8522/e.cells.length,o=0;

            o<e.cells.length;

            ++o)t.push(t[t.length-1]+a)
          }

          return t=t.map((function(e) {

            return Object(B.j)(e)
          }

          ))
        }

      }

      , {

        key:"getLastTableLine",value:function(e) {

          return e.lastLine&&e.lastLine.layoutType===S.c.TableLine?e.lastLine:null
        }

      }

      , {

        key:"makeTableLine",value:function(e,t,n,a) {

          var o=this,i= {

            parent:e,viewPage:e.viewPage,coorSystem:e.coorSystem
          }

          ,r=new So.a(i, {

            compose:e.compose,tableline:null
          }

          ),s=this.getLastTableLine(t);

          r.border= {

            left_width:0,right_width:0,before_width:0,after_width:0
          }

          ,r.after_space=0,r.before_space=0;

          var l=n.prop.table_row.borders;

          l&&(r.borderWidth= {

            left:l.left.lineWidth,right:l.right.lineWidth,top:l.top.lineWidth,bottom:l.bottom.lineWidth
          }

          ),r.horzAlign=wo.Left,void 0!==n.prop.table_row.horzAlignMode&&(2===n.prop.table_row.horzAlignMode?r.horzAlign=wo.Center:3===n.prop.table_row.horzAlignMode&&(r.horzAlign=wo.Right)),r.spacing=0;

          void 0!==n.prop.table_row.cellMargin&&(r.hasSpacing=!0,r.spacing=n.prop.table_row.cellMargin.x<=15850?Object(B.j)(n.prop.table_row.cellMargin.x/2):0),r.layer=this.getInnerTableLevel(),r.maxTopBorder=0,r.maxTopMargin=0,r.maxBottomMargin=0,r.maxBottomBorder=0,r.tblBtmBorderWidth=0,r.maxTopGap=0,r.isTableFirst=n.isTableFirst,r.isTableLast=n.isTableLast,r.rowHeight=n.prop.table_row.rowHeight,r.cantSplit=n.prop.table_row.cantSplit;

          var p,u=!1;

          (p=n.prop.table_row.repeatHeader)&&(!s||s.isHeaderRow&&r.parent===s.parent)&&(u=!0),r.isHeaderRowProp=p,r.isHeaderRow=u,r.range=new M.a(n.begin,n.end,r),r.rect=O.a.initByRawRect( {

            top:t.updatingLineTop,left:0,right:0,bottom:t.updatingLineTop
          }

          );

          var c=this.makeRgdxa(n);

          n.cells.forEach((function(o) {

            var i=t.packUpdater.isPackFirstLine(e,t,r)||!s,p=void 0!==o.border&&void 0!==o.border.top?o.border.top:null==l?void 0:i?l.top:l.insideH;

            void 0!==p&&(r.maxTopBorder=Math.max(r.maxTopBorder,p.lineWidth+Se.a.getExBorderWidth(p.type,p.lineWidth)),o.topBorderWidth=p.lineWidth);

            var u=void 0!==o.innerMargin&&void 0!==o.innerMargin.top?o.innerMargin.top:n.prop.table_row.defCellInnerMarginTop;

            void 0!==u&&(r.maxTopMargin=Math.max(r.maxTopMargin,u));

            var c=!a,g=void 0!==o.border&&void 0!==o.border.bottom?o.border.bottom:null==l?void 0:c?l.bottom:l.insideH;

            void 0!==g&&(r.maxBottomBorder=Math.max(r.maxBottomBorder,g.lineWidth+Se.a.getExBorderWidth(g.type,g.lineWidth))),(void 0!==o.border&&void 0!==o.border.bottom?o.border.bottom:null==l?void 0:l.bottom)&&(r.tblBtmBorderWidth=Math.max(r.tblBtmBorderWidth,g.lineWidth+Se.a.getExBorderWidth(g.type,g.lineWidth)));

            var h=void 0!==o.innerMargin&&void 0!==o.innerMargin.bottom?o.innerMargin.bottom:n.prop.table_row.defCellInnerMarginBottom;

            void 0!==h&&(r.maxBottomMargin=Math.max(r.maxBottomMargin,h))
          }

          ));

          var g=r.isRTL=n.prop.table_row.bidi;

          r.orgRgdxa=c[0],r.rect.left=0,r.rect.right=c[c.length-1]-c[0],r.leftIndent=Object(B.j)(n.prop.table_row.leftIndent||0),r.rightIndent=Object(B.j)(n.prop.table_row.rightIndent||0),r.maxTopBorder=Object(B.j)(r.maxTopBorder),r.maxTopMargin=Object(B.j)(r.maxTopMargin),r.maxBottomBorder=Object(B.j)(r.maxBottomBorder),r.maxBottomMargin=Object(B.j)(r.maxBottomMargin),r.tblBtmBorderWidth=Object(B.j)(r.tblBtmBorderWidth),r.hasMergedCell=!1;

          var h=n.cells.length,d=Ve.a.init(r,window.APP.data,n,!t.lastLine);

          return r.tablecells=n.cells.map((function(e,t) {

            var i=We.b.MIDDLE;

            0===t&&(i=We.b.HEAD),h-1===t&&(i=We.b.TAIL);

            var p=new We.c( {

              parent:r,viewPage:r.viewPage,coorSystem:r.coorSystem
            }

            , {

              index:t,cell_sum:h,pos_type:i,tablecell:null,height:0,compose:r.compose
            }

            );

            p.cell2page_offset=_o.a.initWithOrigin( {

              x:0,y:0
            }

            ),p.align_type=e.vertAlign||We.a.TOP,1===p.align_type&&(p.align_type=We.a.TOP),p.merge_type=e.vertMerge||We.e.NONE,p.merge_type!==We.e.FIRST||a&&!o.isCellLastMerged(c[t],a)||(p.merge_type=We.e.NONE),p.merge_type===We.e.MIDDLE&&(o._findFirstMergeCell(n,c[t])?(r.hasMergedCell=!0,a&&!o.isCellLastMerged(c[t],a)||(p.merge_type=We.e.LAST)):p.merge_type=We.e.NONE),p.is_diag_cell=!1;

            var u=_o.a.initWithOrigin( {

              x:g?c[c.length-1]-c[t+1]:c[t]-c[0],y:0
            }

            );

            p.rect=O.a.initByRawRect( {

              top:u.y,left:u.x,right:g?c[c.length-1]-c[t]:c[t+1]-c[0],bottom:Number.MAX_SAFE_INTEGER
            }

            );

            var y=void 0!==e.innerMargin&&void 0!==e.innerMargin.left?e.innerMargin.left:n.prop.table_row.defCellInnerMarginLeft;

            y=void 0!==y?Object(B.j)(y):0;

            var f=void 0!==e.innerMargin&&void 0!==e.innerMargin.right?e.innerMargin.right:n.prop.table_row.defCellInnerMarginRight;

            f=void 0!==f?Object(B.j)(f):0;

            var v=void 0!==e.innerMargin&&void 0!==e.innerMargin.top?e.innerMargin.top:n.prop.table_row.defCellInnerMarginTop;

            v=void 0!==v?Object(B.j)(v):0;

            var k=void 0!==e.innerMargin&&void 0!==e.innerMargin.bottom?e.innerMargin.bottom:n.prop.table_row.defCellInnerMarginBottom;

            k=void 0!==k?Object(B.j)(k):0,p.leftMargin=y,p.rightMargin=f,p.topMargin=v,p.bottomMargin=k,d.calcTableBorderWidth(t,p);

            var m=r.maxTopMargin,P=p.rect.width,b=y;

            if(r.hasSpacing?(m+=r.maxTopBorder,0===t?(p.tableSpacing=Math.max(2*r.spacing,Object(B.j)((l&&l.left&&l.left.lineWidth||0)/2)),b+=p.tableSpacing,P-=2*r.spacing):(p.tableSpacing=r.spacing,b+=p.tableSpacing,P-=r.spacing),t===n.cells.length-1?P-=2*r.spacing:P-=r.spacing):m=s?Math.max(s.maxBottomBorder,r.maxTopBorder+r.maxTopMargin):r.maxTopBorder+r.maxTopMargin,r.hasSpacing&&e.topBorderWidth&&En.b.isFirstTableLine(r)&&r.borderWidth&&(m+=Object(B.j)(r.borderWidth.top)),r.maxTopGap=Math.max(m,r.maxTopGap),P-=y+f,r.hasSpacing?(b+=p.leftBdrWidth,P-=p.leftBdrWidth+p.rightBdrWidth):(p.leftBdrWidth/2>y&&(b=p.leftBdrWidth/2),(p.leftBdrWidth+p.rightBdrWidth)/2>y+f&&(P-=(p.leftBdrWidth+p.rightBdrWidth)/2-(y+f))),P=Math.max(0,P),m+=En.b.getTableTopSpacing(r),p.merge_type===We.e.NONE||p.merge_type===We.e.FIRST) {

              var T=e.diagonals,x=window.APP.isMobileMode(),S=new Ln.a(x?0:e.textDirection||0);

              if("L2R"!==S.corX&&(p.isTranspose=!0),T) {

                for(var _=[],w=T.length+1,C=0;

                C<w;

                ++C) {

                  var L=new In.a( {

                    parent:p,viewPage:p.viewPage,coorSystem:p.coorSystem
                  }

                  , {

                    compose:p.compose,cellpage:null
                  }

                  );

                  L.textflow=S,L.rect=O.a.initByRawRect( {

                    left:b,top:m,right:b+P,bottom:Number.MAX_SAFE_INTEGER
                  }

                  ),_.push(L)
                }

                p.initDiagCells(_),p.is_diag_cell=!0
              }

              else {

                var I=new In.a( {

                  parent:p,viewPage:p.viewPage,coorSystem:p.coorSystem
                }

                , {

                  compose:p.compose,cellpage:null
                }

                );

                I.textflow=S,I.rect=O.a.initByRawRect( {

                  left:b,top:m,right:b+P,bottom:Number.MAX_SAFE_INTEGER
                }

                ),p.cell_page=I
              }

            }

            return p
          }

          )),r
        }

      }

      , {

        key:"isCellLastMerged",value:function(e,t) {

          for(var n=this.makeRgdxa(t),a=!0,o=n[0],i=0;

          i<t.cells.length;

          ++i) {

            var r=t.cells[i],s=n[i+1];

            if(e>=o&&e<s) {

              a=(r.vertMerge||We.e.NONE)!==We.e.MIDDLE;

              break
            }

            o=s
          }

          return a
        }

      }

      , {

        key:"pendingToTableLine",value:function(e,t) {

          e.tablecells.forEach((function(n) {

            var a=n.cell_page;

            a&&!n.isTranspose&&t.pendingToHost(a,e)
          }

          ))
        }

      }

      , {

        key:"onTableLineEnd",value:function(e,t) {

          for(var n=e.tablecells,a=0;

          a<n.length;

          ++a) {

            var o=n[a];

            o.cell_page&&o.cell_page._calculateTransposedCoordination(!1)
          }

        }

      }

      , {

        key:"calcSpaceArea",value:function(e,t) {

          var n=O.a.initByRawRect( {

            top:t.updatingLineTop,left:0,right:e.rect.width,bottom:t.updatingLineTop+1
          }

          );

          return {

            xSpaceBegin:n.left,xSpaceEnd:n.right
          }

        }

      }

      , {

        key:"adjustUpdatingLine",value:function(e,t) {

          var n=t.updatingLine;

          return n.originLeft=n.rect.left,!0
        }

      }

      , {

        key:"initTableLine",value:function(e,t,n) {

          var a=e.lines,o=t.prevBrokenInfo;

          this._initTableLine(a,o,n)
        }

      }

      , {

        key:"_initTableLine",value:function(e,t,n) {

          if(n.isBrokenBefore=!n.isRepeatHeaderRow&&t&&t.brokenLines&&e.length<=t.brokenLines.length,n.isBrokenBefore) {

            var a=t.brokenLines[e.length-1];

            n.tablecells.forEach((function(e,t) {

              var n=a.tablecells[t];

              if(n&&e.cell_page&&n.cell_page) {

                e.cell_page.prevPack=n.cell_page,n.cell_page.nextPack=e.cell_page;

                var o=e.cell_page.prevPack.rect,i=o.top,r=o.left;

                e.cell_page.rect.updateByOrigin(r,i),e.cell_page.rect.updateByWidth(e.cell_page.rect.width)
              }

            }

            ))
          }

        }

      }

      , {

        key:"_checkShapeLayoutNotInCell",value:function(e) {

          var t=e.updatingLine;

          if(this.outerUpdater.getTableLevel()<1) {

            var n=t.viewPage.layers;

            if(!n)return!1;

            var a=t.range.begin,o=t.range.end,i=n.collectCardsByRange(a,o);

            t.hasLayoutNotInCell=i.some((function(e) {

              if(!e.layoutInCell)return t.hasLayoutNotInCell=!0,!0
            }

            ))
          }

          else t.hasLayoutNotInCell=t.host.hasLayoutNotInCell;

          return t.shapeInfos&&(t.hasLayoutNotInCell=!1),t.hasLayoutNotInCell
        }

      }

      , {

        key:"clearOldStatus",value:function(e,t) {

          var n=t.updatingLine;

          delete n.isMovingUp,delete n.isMovingDown,delete n.isUpSize,delete n.oldIsBrokenBefore,delete n.oldTop,n.conflicting=!1
        }

      }

      , {

        key:"_findFirstMergeCell",value:function(e,t) {

          var n=Object(An.c)(window.APP.data.doc,e.pos,e.prop.nest_level||1);

          if(!n)return console.error("[findFirstMergeCell] can not find table"),!1;

          var a=n.rows,o=a.findIndex((function(t) {

            return t.pos===e.pos
          }

          ));

          if(o>0)for(var i=o-1;

          i>=0;

          --i) {

            for(var r=a[i].cells,s=this.makeRgdxa(a[i]),l=0,p=r.length;

            l<p&&!(t>=s[l]&&t<s[l+1]);

            ++l);

            var u=r[l];

            if(!u)return!1;

            var c=u.vertMerge||We.e.NONE;

            if(c!==We.e.MIDDLE)return c===We.e.FIRST
          }

          return!1
        }

      }

      ]),e
    }

    (),Lo=function(e) {

      function t() {

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).apply(this,arguments))
      }

      return re()(t,e),l()(t,[ {

        key:"initWrapTools",value:function() {

          var e;

          this.wrapTools=(e= {

          }

          ,bo()(e,at.e,lt),bo()(e,at.d,pt),bo()(e,at.f,ct),bo()(e,at.c,ut),e)
        }

      }

      , {

        key:"makeTableLine",value:function(e,n,a,o) {

          var i=Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"makeTableLine",this).call(this,e,n,a,o);

          return this.calcTableRowPos(e,n,a,i),i
        }

      }

      , {

        key:"moveLine",value:function(e,t,n,a,o) {

          var i=this,r=O.a.initByRawRect(t.rect),s=ot.a.transformRect(o, {

            left:r.left-t.orgRgdxa,top:r.top,right:r.right,bottom:r.bottom
          }

          ),l=a?a.collectWrapCardsByRect(s):[];

          if(n&&n.collectWrapCardsByRect(s).forEach((function(e) {

            l.push(e)
          }

          )),!l.length)return!1;

          var p=0,u=0,c=this.outerAgent.getUsableWidthOfPack(t.parent),g=this.outerAgent.getUsableHeightOfPack(t.parent)-t.rect.top,h=o.clone().invert(),d= {

            minCardBottom:Number.MAX_SAFE_INTEGER,offset:0,line:t
          }

          ,y=[ {

            left:0,right:c
          }

          ];

          return l.some((function(n) {

            var a=i.wrapTools[n.wrap_mode];

            if(!a)return!1;

            if((y=(y=a(y,r,n,h,d)).filter((function(e) {

              var t=Object(B.j)(E.f.MIN_SUBLINE_WIDTH);

              return n.wrap_mode==at.e&&(t=Object(B.j)(E.f.MIN_TIGHT_SUBLINE_WIDTH)),e.right-e.left>=t
            }

            ))).length) {

              var o=y[0];

              if(o.right-o.left>r.right)return u=o.left-r.left,!1
            }

            return p=d.offset,u=0,!(e.forceAccept&&p>g)||(p=0,ot.a.transformRect(h,n.boundary).top<=r.top&&(t.rect.offset(0,0-t.rect.top),!0))
          }

          )),(!Object(N.d)(u,0)||!Object(N.d)(p,0))&&(t.rect.offset(u,p),!0)
        }

      }

      , {

        key:"calcTableRowPos",value:function(e,t,n,a) {

          if(!e.host.isTextFrame) {

            var o=this.calcSpaceArea(e,t),i=o.xSpaceBegin,r=o.xSpaceEnd,s=Math.max(0,r-i),l=0;

            l=a.isRTL?s-a.rect.width-a.orgRgdxa:a.orgRgdxa,a.orgRgdxaLeft=l+a.leftIndent,a.rect.offset(a.orgRgdxaLeft>=Object(B.j)(-32768)&&a.orgRgdxaLeft<=Object(B.j)(32767)?a.orgRgdxaLeft:0,0);

            var p=a.rect.left,u=a.horzAlign,c=t.lastLine&&t.lastLine.layoutType===S.c.TableLine?t.lastLine:null;

            if(c&&!Va.l(t.dataStatus.document,t.lastLine.range.begin,a.range.begin)&&(c=null),!c||u!==wo.Center&&u!==wo.Right) {

              var g=void 0;

              switch(u) {

                case wo.Center:p=(s-(g=this.calcTableWidth(e,t,a)))/2;

                break;

                case wo.Right:g=this.calcTableWidth(e,t,a);

                var h=t.dataStatus.document.sections.getSection(a.range.begin);

                a.isRTL||(p=s-g),h.sepx.bidi&&(p=Math.max(0,p));

                break;

                case wo.Left:a.isRTL&&(p=0)
              }

              p+=i
            }

            else p=c.rect.left+(l-c.orgRgdxaLeft);

            a.rect.updateByOrigin(p,null)
          }

        }

      }

      , {

        key:"calcTableWidth",value:function(e,t,n) {

          var a=this,o=Object(An.c)(t.dataStatus.document,n.range.begin,this.getInnerTableLevel());

          if(!o)return console.error("[calcTableWidth] can not find table"),0;

          var i=void 0,r=void 0;

          return o.rows.forEach((function(e) {

            var t=a.makeRgdxa(e);

            i=i?Math.min(i,t[0]):t[0],r=r?Math.max(r,t[t.length-1]):t[t.length-1]
          }

          )),r-i
        }

      }

      , {

        key:"_getNoRepeatHeaderLines",value:function(e) {

          for(var t=[],n=0;

          n<e.lines.length;

          n++) {

            var a=e.lines[n];

            a.isRepeatHeaderRow||t.push(a)
          }

          return t
        }

      }

      , {

        key:"initTableLine",value:function(e,t,n) {

          var a=this._getNoRepeatHeaderLines(e),o=t.prevBrokenInfo;

          this._initTableLine(a,o,n)
        }

      }

      , {

        key:"adjustUpdatingLine",value:function(e,n) {

          if(Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"adjustUpdatingLine",this).call(this,e,n),e.viewPage.isDecorativePage&&e.layoutType!==S.c.CellPage)return!0;

          for(var a=n.updatingLine,o=n.hostStatus.host,i=a.rect.top,r=o.selectLayersByPack(e),s=o.decorativePage&&o.decorativePage.selectLayersByPack(e)||null,l=ot.a.getMatrixLocal2Parent(a,e.parent);

          this.moveLine(n,a,r,s,l);

          );

          var p=a.rect.top-i;

          if(p) {

            var u=this.outerAgent.getUsableHeightOfPack(e)-(n.updatingLineTop+p);

            u<=0&&n.forceAccept?a.rect.offset(0,i-a.rect.top):(n.updatingLineTop+=p,u<a.rect.height&&(a.isMovingDown=!0,a.conflicting=!0,this.getInnerUpdater().moveDownHost(a,u),this.updateTableLine(e,n),delete a.isMovingDown))
          }

          return!0
        }

      }

      , {

        key:"commitUpdatingLine",value:function(e,n) {

          Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"commitUpdatingLine",this).call(this,e,n),this.outerAgent.onCommitTableLine(e,n,n.updatingLine)
        }

      }

      , {

        key:"onUpdatingLineRejected",value:function(e,t) {

          var n=this,a=e.lines.length-1-1,o=e.lines[a],i=this.getInnerUpdater(),r=[];

          if(!o||!o.tablecells)return U.c.Pass;

          o.tablecells.forEach((function(e,t) {

            if(e.merge_type===We.e.MIDDLE) {

              var n=Object(En.g)(e.rect.left,o),a=n&&n.parent;

              n&&(n.cell_page?(!n.isTranspose&&i.pendingAt(n.cell_page,0),a.conflicting=!0,r.push(a)):n.diagCell&&(a.conflicting=!0,r.push(a)))
            }

            else e.merge_type===We.e.FIRST&&(e.cell_page?(!e.isTranspose&&i.pendingAt(e.cell_page,0),o.conflicting=!0,r.push(o)):e.diagCell&&(o.conflicting=!0,r.push(o)))
          }

          ));

          var s= {

            dataStatus:t.dataStatus,startFromScratch:!0,reUpdate:!0
          }

;

          o.isPackLast=!0,r.push(o),r.sort((function(e,t) {

            return e.range.begin-t.range.begin
          }

          ));

          var l=void 0;

          return r.forEach((function(e) {

            l!==e&&(l=e,s.maxUseableHeight=o.rect.bottom-e.rect.top,s.dataStatus.locate(e.range.begin),n.getInnerUpdater().updateHost(e,s),e.renderInfo&&(e.renderInfo.expired=!0),s.dataStatus.locate(e.range.end))
          }

          )),delete o.isPackLast,U.c.Pass
        }

      }

      , {

        key:"onTableLineEnd",value:function(e,n) {

          var a=this.outerAgent.packToolkit.notesPolicy;

          if(a&&n.rowData&&e.tablecells.forEach((function(t,o) {

            if(t.merge_type===We.e.FIRST) {

              var i=t.cell_page&&t.cell_page.textflow;

              if(i&&["T2B","B2T"].includes(i.corX)||t.diagCell) {

                var r=n.rowData.cellDatas[o],s=r.begin,l=r.end;

                a.onCollectFootnotesForTransposeAndDiagonals(s,l,e)
              }

            }

          }

          )),!e.isRepeatHeaderRow&&e.anchorOfFootnotes&&e.anchorOfFootnotes.length) {

            for(var o=a.onCommitTextLineForTable(e.parent,n,e),i=e.parent;

            i&&i.layoutType!==S.c.MainPage;

            )i=i.parent||i.outer;

            if(o||e.rect.bottom>i.rect.height-i.footnotes.rect.height) {

              var r=this.getInnerUpdater();

              e.conflicting=!0,e.tablecells.forEach((function(e) {

                e.cell_page&&r.pendingAt(e.cell_page,0)
              }

              )),r.updateHost(e,n)
            }

          }

          Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"onTableLineEnd",this).call(this,e,n)
        }

      }

      , {

        key:"updateTableLine",value:function(e,n) {

          var a=n.updatingLine;

          if(a.anchorOfFootnotes&&a.anchorOfFootnotes.length&&!a.hostPendings.length) {

            var o=this.getInnerUpdater();

            this.pendingToTableLine(a,o)
          }

          return Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"updateTableLine",this).call(this,e,n)
        }

      }

      ]),t
    }

    (Co),Io=function(e) {

      function t() {

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).apply(this,arguments))
      }

      return re()(t,e),l()(t,[ {

        key:"mateByLine",value:function(e) {

          return e.isHeaderRowProp
        }

      }

      , {

        key:"mateOfTableLine",value:function(e,t) {

          return t.dataStatus.papx.prop.getPropVal("nest_level")>this.outerUpdater.getTableLevel()
        }

      }

      , {

        key:"mateOf",value:function(e,t) {

          var n=t.prevRepeatInfo;

          if(!n||!n.repeatLines||0==n.repeatLines.length||n.isAllRepeatLine)return!1;

          if(n.totalHeight>=e.rect.height)return!1;

          var a=n.repeatLines,o=e.lines.length,i=t.dataStatus.final.specTable,r=this.getInnerTableLevel();

          if(r>1||c.MainText!=t.dataStatus.subdocType)return!1;

          if(!this.mateOfTableLine(e,t))return t.prevRepeatInfo=null,!1;

          var s=i.getTapx(t.dataStatus.pos,d.b.Include,r);

          if(s.good&&s.prop&&s.prop.table_row&&s.prop.table_row.repeatHeader)return t.prevRepeatInfo=null,!1;

          if(o<a.length&&s.good) {

            var l=i.getTapx(a[o].range.pos,d.b.Include,r),p=Va.l(t.dataStatus.document,l.begin,s.begin);

            return p||(t.prevRepeatInfo=null),p
          }

          return!1
        }

      }

      , {

        key:"makeLine",value:function(e,t) {

          var n=t.prevRepeatInfo.repeatLines[e.lines.length].range.pos,a=this.getInnerTableLevel(),o=Object(An.b)(t.dataStatus.final,n,a);

          t.backupPos=t.dataStatus.pos,t.rowData=o[0],t.dataStatus.locate(n);

          var i=this.makeTableLine(e,t,o[0],o[1]);

          i.isRepeatHeaderRow=!0;

          var r=t.dataStatus.final.getPapx(t.backupPos).prop;

          return!i.isBrokenBefore&&r&&r.getPropVal("keep_next")&&(i.isKeepWithNext=!0),i
        }

      }

      , {

        key:"onLineDone",value:function(e,t) {

          t.dataStatus.locate(t.backupPos),t.settledPos=t.backupPos
        }

      }

      , {

        key:"usablePendingLine",value:function(e,t) {

          var n=e.pendingLines;

          return!(!n||0===n.length)&&(t.prevRepeatInfo.repeatLines[e.lines.length].range.pos===n[0].range.pos&&this.mateByLine(n[0]))
        }

      }

      , {

        key:"compatInPack",value:function(e,t) {

          return!1
        }

      }

      ]),t
    }

    (Lo),Bo=n("77f19"),Oo=n("9e74"),Ro=n("eb1f"),Mo=n("ffa0"),Uo=function() {

      function e(t,n,a) {

        r()(this,e),this.view=t,this.hostAgent=n,this.outerUpdater=a,this.hostPendings=[]
      }

      return l()(e,[ {

        key:"freeLine",value:function(e) {

        }

      }

      , {

        key:"killLine",value:function(e) {

          this.getInnerUpdater().killSnippetLine(e)
        }

      }

      , {

        key:"mateByLine",value:function(e) {

          return e.layoutType===S.c.SnippetLine
        }

      }

      , {

        key:"mateOf",value:function(e,t) {

          var n=t.dataStatus,a=n.papx,o=this.outerUpdater.getTableLevel();

          if(!a.prop)return console.error("papx.prop is null"),!1;

          if(0===o&&a.prop.text_frame&&a.prop.text_frame.vertPos!=ka.c)return!0;

          if(a.prop.getPropVal("nest_level")>o) {

            var i=n.final.specTable.getTapx(a.pos,d.b.Include,o+1);

            if(!i||!i.prop)return!1;

            if(!(!i.prop.text_frame||i.prop.type&Ro.a||Object(Mo.a)(i.prop.text_frame))||e.textflow.isTransposeCoor)return!0
          }

          return!1
        }

      }

      , {

        key:"makeLine",value:function(e,t) {

          var n=this.getInnerUpdater().getTableLevel(),a=Object(An.a)(t.dataStatus.final,t.dataStatus.pos,n);

          return a.range.pos+a.range.len>t.bodyRange.end&&(a.range.len=t.bodyRange.end-a.range.pos),t.frameData=a,this.makeSnippetFromCache(e,t,a)||this.makeSnippet(e,t,a)
        }

      }

      , {

        key:"updateLine",value:function(e,t) {

          var n=t.updatingLine,a=this.getInnerUpdater();

          n.reuseSnippetCard||this.pendingToSnippetLine(n,a),this.updateSnippetLine(e,t,t.frameData),this.onSnippetLineEnd(n,e,t),delete t.frameData
        }

      }

      , {

        key:"getInnerUpdater",value:function() {

          return this.outerUpdater.pageUpdater.getSnippetUpdaterAt(this.outerUpdater.getTableLevel())
        }

      }

      , {

        key:"makeSnippet",value:function(e,t,n) {

          var a=this.makeSnippetLine(e,t,n.range),o=this.makeSnippetCard(a,t,n),i=this.makeSnippetPack(a,o,e,t);

          if(a.pack=o.snippetPack=i,a.card=o,o.outer=o.snippetLine=a,o.updater=this.getInnerUpdater(),a.isWrapTable=o.isWrapTable=n.frameProp.isWrapTable,!a.isWrapTable) {

            var r=t.dataStatus.papx.prop.drop_cap;

            a.isDropCap=o.isDropCap=!(!r||0===r.position)
          }

          return a
        }

      }

      , {

        key:"makeSnippetFromCache",value:function(e,t,n) {

          var a=n.range.pos,o=t.hostStatus.host.selectLayersByPack(e),i=(o&&o.getTextframeCards(!1)||[]).find((function(e) {

            return e.pos===a
          }

          ));

          if(i) {

            var r=this.makeSnippetLine(e,t,n.range),s=i;

            i.snippetLine.card=null,r.pack=s.snippetPack,r.card=s,s.outer=s.snippetLine=r,r.reuseSnippetCard=!0;

            var l=r.pack,p=l.lines[l.lines.length-1];

            return p&&(p.isBrokenAfter||p.range.end<r.range.end)&&(r.isBrokenAfter=!0),r
          }

          return null
        }

      }

      , {

        key:"makeSnippetLine",value:function(e,t,n) {

          var a=e.viewPage,o=e.compose,i= {

            parent:e,viewPage:a,coorSystem:S.a.TextPage
          }

          ,r=new Bo.a(i, {

            compose:o,snippetLine:null
          }

          );

          return r.border= {

            left_width:0,right_width:0,before_width:0,after_width:0
          }

          ,r.after_space=0,r.before_space=0,r.range=new M.a(n.pos,n.pos+n.len,r),r.rect=O.a.initByRawRect( {

            top:t.updatingLineTop,left:0,right:0,bottom:t.updatingLineTop
          }

          ),r.is_para_first=!0,r.isBrokenBefore=t.prevBrokenInfo&&t.prevBrokenInfo.brokenLines&&e.lines.length<t.prevBrokenInfo.brokenLines.length,r.isBrokenBefore&&(r.prevLine=t.prevBrokenInfo.brokenLines[0]),r.relativeInfo=this.getRelativeInfo(r),r
        }

      }

      , {

        key:"makeSnippetCard",value:function(e,t,n) {

          var a= {

            begin:e.range.begin,end:e.range.end
          }

          ,o=new Oo.a( {

            viewPage:e.viewPage,range:a,frameData:n
          }

          );

          return o.snippetPack=null,o.subdoc_type=t.dataStatus.document.getSubDocType(a.begin),ba.calcCardRect(o,e.relativeInfo),o
        }

      }

      , {

        key:"makeSnippetPack",value:function(e,t,n,a) {

          var o= {

            parent:t,viewPage:n.viewPage,coorSystem:S.a.TextFramePage
          }

          ,i=new In.c(o, {

            compose:n.viewPage.compose,textpage:null
          }

          );

          i.textflow=new Ln.a(0),i.coor_pos2view=_o.a.ZERO();

          var r=!n.lines.length,s=this.calcSnippetPackCaps(e,t,n,a,r);

          if(i.packCaps=s,i.rect=O.a.initByRawRect( {

            left:s.x,top:s.y,right:s.x+s.width,bottom:s.y+s.height
          }

          ),e.isBrokenBefore) {

            var l=e.prevLine.pack;

            i.prevPack=l,l.nextPack=i
          }

          return i
        }

      }

      , {

        key:"pendingToSnippetLine",value:function(e,t) {

          var n=e.pack;

          n&&t.pendingToHost(n,e.card)
        }

      }

      , {

        key:"calcSnippetPackCaps",value:function(e,t,n,a,o) {

          var i=this.outerUpdater.selectHostAgent(n),r=a.hostStatus.host.selectLayersByPack(n),s=i.getUsableHeightOfPack(n),l=!1;

          if(n.textflow.isTransposeCoor)s=t.isWrapTable?Number.MAX_SAFE_INTEGER:i.getUsableWidthOfPack(n);

          else {

            var p=a.lastLine&&0!==n.lines.length&&!e.isBrokenBefore?a.lastLine.rect.bottom:0,u=ot.a.getMatrixParent2Local(e.host,e);

            r&&r.getWrapCards().forEach((function(e) {

              if(0!=e.boundaryRect.height&&(!(t.isWrapTable&&t.allowover&&e.isWrapTable&&e.allowover)&&!e.isDiagonalShape&&e.boundaryRect.intersect(t.boundaryRect))) {

                var n=ot.a.transformRect(u,e.rect);

                p=Math.max(n.bottom,p),l=!0
              }

            }

            )),s-=p
          }

          var c=t.frameProp,g=s,h=!0;

          if(!n.footer_type||"header"!=n.footer_type&&"footer"!=n.footer_type)if(t.isWrapTable) {

            var d=!a.dataStatus.document.getSettings().getDontBreakWrappedTables();

            if(d)if(0==t.subdoc_type)d=(n.section?n.section.getColumnsCount():1)<=1;

            else d=!1;

            if(o&&!d)s=Number.MAX_SAFE_INTEGER;

            else {

              if(c.vertAnchor!==ua.g||e.isBrokenBefore||(l||(s-=ba.calcVertOffset_RelPara(c.vertPos)),s=Math.max(s,1)),(n.section?n.section.getColumnsCount():1)>1&&n.layoutType==S.c.MainPage) {

                var y=n.viewPage.inner_rect;

                (Math.floor(s)==Math.floor(y.height)||n.isSecFirstPack&&c.vertAnchor!==ua.g||n.isSecLastPack&&n.section===n.viewPage.section)&&(s=Number.MAX_SAFE_INTEGER)
              }

              d||(0==t.subdoc_type&&(h=!1),c.vertAnchor!=ua.g&&n.layoutType==S.c.MainPage&&(s+=n.viewPage.outer_rect.height-n.rect.bottom))
            }

          }

          else c.heightRule&&"atLeast"!==c.heightRule&&"auto"!==c.heightRule?s=Number.MAX_SAFE_INTEGER:(s=c.vertAnchor===ua.g?Math.max(1,Math.max(s,Object(B.j)(c.height||0))):Number.MAX_SAFE_INTEGER,o&&(s=Number.MAX_SAFE_INTEGER));

          else s=Number.MAX_SAFE_INTEGER;

          return {

            x:0,y:0,width:c.widthRule&&"auto"!==c.widthRule?Object(B.j)(c.width||0):n.textflow.isTransposeCoor?n.rect.height:n.rect.width,height:s,ySpace:g,isAllowNextPack:h
          }

        }

      }

      , {

        key:"onSnippetLineEnd",value:function(e,t,n) {

          var a=e.card;

          if(a.upper=t.parent,a.renderInfo&&a.renderInfo.oldInfo) {

            var o=a.rect,i=o.left,r=o.top,s=a.renderInfo.oldInfo,l=s.oldLeft;

            s.oldTop==r&&l==i||(a.renderInfo.moved=!0),delete a.renderInfo.oldInfo
          }

          a.anchorOfFootnotes&&a.anchorOfFootnotes.length&&this.outerUpdater.hostAgents[0].packToolkit.notesPolicy.onCommitSnippetLine(e,a,t,n);

          if(!e.isBrokenAfter) {

            var p=n.dataStatus.makeGlyphAt(e.range.end-1);

            e.isPackBroken=!1,Q.a.isPageBreak(p.charCode)&&(e.isPackBroken=!0),p.free(),n.dataStatus.locate(e.range.end)
          }

        }

      }

      , {

        key:"getRelativeInfo",value:function(e) {

          return new sa(e)
        }

      }

      , {

        key:"commitUpdatingLine",value:function(e,t) {

          this.view.attachFrameLine(t.updatingLine);

          var n=t.updatingLine;

          t.lastRollbackRange&&t.lastRollbackRange.end>=n.range.end||this.hostAgent.onCommitSnippetLine(e,t,n)
        }

      }

      , {

        key:"isPageBroken",value:function(e,t) {

          return!!t.lastLine.isBrokenAfter
        }

      }

      , {

        key:"compatInPack",value:function(e,t) {

          if(t.lastLine&&t.lastLine.layoutType===S.c.SnippetLine&&0===e.lines.length)return!1;

          var n=e.pendingLines[0];

          return!((!t.lastLine||t.lastLine.layoutType!==S.c.SnippetLine)&&n.isBrokenBefore)&&t.updatingLineTop===n.rect.top
        }

      }

      , {

        key:"usablePendingLine",value:function(e,t) {

          var n=e.pendingLines;

          return!(!n||0===n.length)&&(t.settledPos===n[0].range.pos&&this.mateByLine(n[0]))
        }

      }

      , {

        key:"reuseUpdatingLine",value:function(e,t) {

          var n=t.updatingLine;

          return!(0==n.range.len||!n.card)&&(n.card.begin<t.hostStatus.lookaheadPosOfLayers||(this.resetLine(e,t),this.moveSnippetCard(e,t),this.updateSnippetLine(e,t),this.onSnippetLineEnd(n,e,t),this.clearOldStatus(e,t)),!0)
        }

      }

      , {

        key:"resetLine",value:function(e,t) {

          var n=this.getInnerUpdater().getTableLevel(),a=Object(An.a)(t.dataStatus.final,t.dataStatus.pos,n);

          t.frameData=a,this.resetSnippetLine(e,t),this.resetSnippetCard(e,t),this.resetSnippetPack(e,t)
        }

      }

      , {

        key:"resetSnippetLine",value:function(e,t) {

          var n=t.updatingLine,a=t.updatingLineTop-n.rect.top;

          n.rect.offset(0,a),n.oldIsBrokenBefore=n.isBrokenBefore,n.isBrokenBefore=t.prevBrokenInfo&&t.prevBrokenInfo.brokenLines&&e.lines.length<=t.prevBrokenInfo.brokenLines.length,n.isBrokenBefore&&(n.prevLine=t.prevBrokenInfo.brokenLines[0])
        }

      }

      , {

        key:"resetSnippetCard",value:function(e,t) {

          var n=t.updatingLine,a=n.card.reset(t.frameData),o=a.frameProp,i=this.getRelativeInfo(n),r=a.rect.width,s=ba.getLeft(a,i,r),l=a.rect.left,p=a.rect.height,u= {

            vertRel:o.vertAnchor,vertPos:o.vertPos||0
          }

          ,c=ba.getTop(i,u,p),g=a.rect.top;

          a.oldRect= {

            left:l,top:g
          }

          ,a.offset(s-l,c-g),a.conflicting=!0,a.renderInfo&&(a.renderInfo.oldInfo= {

            oldTop:g,oldLeft:l
          }

          )
        }

      }

      , {

        key:"resetSnippetPack",value:function(e,t) {

          var n=t.updatingLine,a=n.pack,o=1===e.lines.length;

          if(a.oldPackCaps=a.packCaps,a.packCaps=this.calcSnippetPackCaps(n,n.card,e,t,o),n.isBrokenBefore) {

            var i=n.prevLine.pack;

            a.prevPack=i,i.nextPack=a
          }

          else a.prevPack&&(a.prevPack=null)
        }

      }

      , {

        key:"clearOldStatus",value:function(e,t) {

          var n=t.updatingLine,a=n.card;

          delete n.pack.oldPackCaps,delete n.oldIsBrokenBefore,delete a.oldRect,delete a.isMovingUp,delete a.isMovingUp,a.conflicting=!1
        }

      }

      , {

        key:"moveSnippetCard",value:function(e,t) {

          var n=t.updatingLine,a=n.card,o=n.pack;

          if(!!n.isBrokenBefore==!!n.oldIsBrokenBefore&&this.compatWithPrevPack(n.pack))if(a.rect.top===a.oldRect.top) {

            var i=n.host;

            i.layoutType===S.c.SnippetScene||i.layoutType===S.c.TableLine?i.isMovingUp?(a.isMovingUp=!0,this.getInnerUpdater().moveUpHost(n)):i.isMovingDown&&(a.isMovingDown=!0,this.getInnerUpdater().moveDownHost(n,o.packCaps.height)):o.oldPackCaps.height!=o.packCaps.height&&(o.oldPackCaps.height>o.packCaps.height?this.getInnerUpdater().pendingAt(o,0):this.getInnerUpdater().pendingAt(o,o.lines.length-1))
          }

          else a.rect.top<a.oldRect.top?(a.isMovingUp=!0,this.getInnerUpdater().moveUpHost(n)):(a.isMovingDown=!0,this.getInnerUpdater().moveDownHost(n,o.packCaps.height));

          else this.getInnerUpdater().pendingAt(n.pack,0)
        }

      }

      , {

        key:"updateSnippetLine",value:function(e,t,n) {

          var a=t.updatingLine,o=a.card,i=a.pack;

          if(!(o.hostPendings.length<=0&&i.lines.length)) {

            var r= {

              dataStatus:t.dataStatus,outerFrameData:n,startFromScratch:!0
            }

;

            if(this.getInnerUpdater().updateHost(o,r),!i.lines.length) {

              var s=o.frameProp,l=i.packCaps;

              if(s.vertAnchor===ua.g&&s.vertPos>0&&o.isWrapTable&&window.APP.data.doc.compatMode<15&&!Object(N.d)(l.height,l.ySpace)) {

                var p=l.height;

                l.height=l.ySpace,r.reUpdateSingleLine=!0,r.dataStatus.locate(a.range.begin),this.pendingToSnippetLine(a,this.getInnerUpdater()),this.getInnerUpdater().updateHost(o,r),l.height=p
              }

            }

          }

        }

      }

      , {

        key:"acceptUpdatingLine",value:function(e,t) {

          if(t.forceAccept)return!0;

          var n=t.updatingLine,a=n.pack;

          if(!a.lines.length)return!1;

          var o=a.packCaps.isAllowNextPack;

          n.isWrapTable?t.dataStatus.document.getSettings().getDontBreakWrappedTables()&&(o=!1):o=!1;

          if(!o) {

            var i=a.lines[a.lines.length-1];

            if(i.isBrokenAfter||i.range.end<n.range.end)return!1
          }

          return!(n.card.anchorOfFootnotes&&n.card.anchorOfFootnotes.length&&e.lines[0]!==n&&e.footnotes.settled&&e.footnotes.settled.length)
        }

      }

      , {

        key:"adjustUpdatingLine",value:function() {

          return!0
        }

      }

      , {

        key:"isPackBroken",value:function(e,t) {

          return!(!t.lastLine||!t.lastLine.isPackBroken)
        }

      }

      , {

        key:"compatWithPrevPack",value:function(e) {

          var t=e.prevPack;

          return!t||this.getInnerUpdater().primeHostAgent().compatWithNextPack(t,e)
        }

      }

      ]),e
    }

    (),Ao=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,[ {

        key:"makeTextLinePolicy",value:function(e,t) {

          return new xo(e,t)
        }

      }

      , {

        key:"makeTableLinePolicy",value:function(e,t,n) {

          return new Lo(e,t,n)
        }

      }

      , {

        key:"makeSnippetLinePolicy",value:function(e,t,n) {

          return new Uo(e,t,n)
        }

      }

      , {

        key:"makeTableAgent",value:function(e,t) {

          return new ko(e,t)
        }

      }

      , {

        key:"makeLayers",value:function(e) {

          return new mo.a(e)
        }

      }

      , {

        key:"makeLayersPolicy",value:function(e) {

          return new xa(e)
        }

      }

      , {

        key:"makeEmbedPolicy",value:function(e) {

          return new Ta(e)
        }

      }

      , {

        key:"makeRepeatHeaderLinePolicy",value:function(e,t,n) {

          return new Io(e,t,n)
        }

      }

      , {

        key:"getEmbedShapeFactory",value:function() {

          return oa
        }

      }

      , {

        key:"getShapeCardFactory",value:function() {

          return ha
        }

      }

      ]),e
    }

    (),Eo=n("cd9a"),No=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCLanePolicy",base:hn,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCLanePolicy_init(e)
        }

      }

      , {

        key:"getPacksInHost",value:function(e) {

          return[e.note_page]
        }

      }

      , {

        key:"getPrevPack",value:function(e) {

          var t=e.parent,n=t.parent,a=n.parent,o=this.hostUpdater.pageUpdater.viewUpdater.contentUpdater.hostAgents[0].packToolkit.lanePolicy.getPrevPack(a),i=o?n===a.footnotes?o.footnotes:o.endnotes:null;

          if(i) {

            var r=i.notes.find((function(e) {

              return e.ref===t.ref
            }

            ));

            if(r)return r.note_page
          }

          return null
        }

      }

      , {

        key:"getNextPack",value:function(e) {

          var t=e.parent,n=t.parent,a=n.parent,o=this.hostUpdater.pageUpdater.viewUpdater.contentUpdater.hostAgents[0].packToolkit.lanePolicy.getNextPack(a),i=o?n===a.footnotes?o.footnotes:o.endnotes:null;

          if(i) {

            var r=i.notes.find((function(e) {

              return e.ref===t.ref
            }

            ));

            if(r)return r.note_page
          }

          return null
        }

      }

      , {

        key:"forcedToAcceptUpdatingLine",value:function(e,t) {

          var n=e.parent.parent.parent;

          return n===e.viewPage.mainpages[0]&&0===n.lines.length&&e.lines.length<=1
        }

      }

      ]),e
    }

    (),Fo=function() {

      function e(t,n) {

        r()(this,e),this.init(t,n)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCHostAgent",base:Pt,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t) {

          this.mixin_DOCHostAgent_init(e,t)
        }

      }

      , {

        key:"makePackToolkit",value:function() {

          var e=this.hostUpdater.updaterFactory,t=new un(this),n=e.makeEmbedPolicy(this);

          return {

            packUpdater:this.makePackUpdater(),lanePolicy:new No(this),layersPolicy:t,embedPolicy:n,notesPolicy:new Ya(this)
          }

        }

      }

      , {

        key:"makePackUpdater",value:function() {

          return new ln(this,this.hostUpdater.makeLinePolicies(this),[])
        }

      }

      , {

        key:"getFieldZonePolicies",value:function() {

          return this.fieldZonePolicies||(this.fieldZonePolicies=[new Ua.a,new Aa.a,new mn,new Ea.a]),this.fieldZonePolicies
        }

      }

      , {

        key:"getFootnoteEndnotePolicies",value:function() {

          return this.footnoteEndnotePolicies||(this.footnoteEndnotePolicies=[new Ga.b]),this.footnoteEndnotePolicies
        }

      }

      , {

        key:"calcBodyRange",value:function(e,t) {

          var n=t.hostStatus.host.ref.body,a= {

            pos:n.pos,len:n.len
          }

;

          return t.bodyRange=a,a
        }

      }

      , {

        key:"getUsableWidthOfPack",value:function(e) {

          var t=e.parent.parent,n=e.textflow.corX;

          return["T2B","B2T"].includes(n)?t.rect.height:t.rect.width
        }

      }

      , {

        key:"getUsableHeightOfPack",value:function(e) {

          return e.host.maxNodeHeight
        }

      }

      ]),e
    }

    ();

    p.a.mix(No,hn),p.a.mix(Fo,Pt);

    var Ho=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCSceneUpdater",base:Kn,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"checkHost",value:function(e,t) {

          var n=e.parent;

          if(!(n.notes.includes(e)||n.pendingNotes&&n.pendingNotes.includes(e)))return!1;

          var a=n.parent;

          return a.footnotes===n||a.endnotes===n
        }

      }

      , {

        key:"init",value:function(e) {

          this.mixin_DOCSceneUpdater_init(e)
        }

      }

      , {

        key:"initHostPolicies",value:function() {

          this.hostAgent=new Fo(this,this.pageUpdater.viewUpdater.view),this.hostAgents=[this.hostAgent]
        }

      }

      , {

        key:"updateNote",value:function(e,t) {

          var n= {

            dataStatus:e,startFromScratch:!0
          }

          ,a=e.pos;

          this.updateHost(t,n),a&&e.locate(a)
        }

      }

      , {

        key:"makeHostStatus",value:function(e) {

          return new wn(e)
        }

      }

      , {

        key:"rootScope",value:function() {

          return {

            from:4,to:6
          }

        }

      }

      , {

        key:"selectScopeInfo",value:function(e) {

          var t=e.findIndex((function(e) {

            return e.layoutType===rn.c.FootEndNote
          }

          ));

          return {

            host:e[t],pack:e[t+1],line:e[t+2]
          }

        }

      }

      , {

        key:"getMentionedPosByScenePath",value:function(e) {

          var t=this.selectScopeInfo(e),n=t.host,a=t.pack,o=t.line;

          return {

            note:n,lineIndex:o?a.lines.indexOf(o):a.lines.length
          }

        }

      }

      , {

        key:"enterHost",value:function(e,t) {

          t.host=e
        }

      }

      , {

        key:"leaveHost",value:function(e,t) {

          e.renderInfo&&(e.renderInfo.expired=!0);

          var n=e.note_page;

          if(n.lines.length) {

            var a=["T2B","B2T"].includes(n.textflow.corX),o=n.lines[n.lines.length-1],i=o.rect.bottom+o.after_space+o.border.after_width;

            if(!t.outerStartFromScratch) {

              var r=e.parent,s=n.range,l=e.ref,p=s.pos+s.len<l.body.pos+l.body.len;

              if((a?n.rect.width!==i:n.rect.height!==i)||p||r.settled&&r.settled.indexOf(l)>=0) {

                var u=On.make(r.parent,r,this.hostAgent.pageUpdater);

                this.hostAgent.pageUpdater.pendingToPage(u,r.getWholePath())
              }

            }

            a?(n.rect.updateBySize(i),e.rect.updateBySize(i),"T2B"===n.textflow.corX?n.coororigin_pos2parent= {

              x:i,y:0
            }

            :n.coororigin_pos2parent= {

              x:0,y:e.rect.height
            }

            ):(n.rect.updateBySize(null,i),e.rect.updateBySize(null,i))
          }

        }

      }

      , {

        key:"selectScenePath",value:function(e) {

          return e[e.length-1]
        }

      }

      ]),e
    }

    ();

    p.a.mix(Ho,Kn);

    var Do=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCPageUpdater",base:Da,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCPageUpdater_init(e),this.noteBodyUpdater=new Ho(this,this)
        }

      }

      , {

        key:"rootScope",value:function() {

          return {

            from:3,to:3
          }

        }

      }

      , {

        key:"selectScopeInfo",value:function(e) {

          var t=e.findIndex((function(e) {

            return e.layoutType===rn.c.FootEndNote
          }

          ));

          return {

            host:e[t],pack:e[t+1],line:e[t+2]
          }

        }

      }

      , {

        key:"mateByScenePath",value:function(e) {

          return e.find((function(e) {

            return e.layoutType===rn.c.FootEndNotes
          }

          ))
        }

      }

      , {

        key:"initHostPolicies",value:function() {

          this.hostAgent=new Fo(this,this.viewUpdater.view),this.hostAgents=[this.hostAgent]
        }

      }

      , {

        key:"pendingToPage",value:function(e,t) {

          this.viewUpdater.contentUpdater.pendingToPage(e,t)
        }

      }

      , {

        key:"pendingToHost",value:function(e,t) {

          this.noteBodyUpdater.pendingToHost(e,t)
        }

      }

      , {

        key:"guessHostUpdater",value:function(e) {

          return this.noteBodyUpdater.guessHostUpdater(e)
        }

      }

      , {

        key:"selectHostUpdaterByWholePath",value:function(e) {

          var t=e[e.length-1],n=t[t.length-1].range|| {

            begin:0,end:0
          }

          ,a= {

            wholePathForGuess:e,begin:n.pos,end:n.pos+n.len
          }

;

          return this.noteBodyUpdater.guessHostUpdater(a)
        }

      }

      , {

        key:"getMentionedPosByScenePath",value:function(e) {

          for(var t=void 0,n=e.length-1;

          n>=0&&!((t=e[n])instanceof Eo.a);

          --n);

          var a=t.parent.notes.indexOf(t);

          return {

            note:t,noteIndex:a
          }

        }

      }

      , {

        key:"update",value:function(e,t,n,a,o) {

          var i=this,r=!1,s=-1,l=!1;

          if(e.some((function(e,p) {

            if(e.isRevisionHidden)return!1;

            var u=i.updateNoteBody(e,t,n,a,o).note_page.range;

            return u||0!==p||(l=!0),(!u||u.pos+u.len<e.body.pos+e.body.len)&&(r=!0),r?(s=p,!0):void 0
          }

          )),r) {

            var p=t.notes.findIndex((function(t) {

              return t.ref===e[s]
            }

            ));

            if(t.notes[p].note_page.lines.length&&++p,p<t.notes.length) {

              var u=this.hostAgent.packToolkit.packUpdater,c=void 0;

              t.renderInfo&&(t.renderInfo.removed||(t.renderInfo.removed=[]),c=t.renderInfo.removed),t.notes.splice(p,t.notes.length-p).forEach((function(e) {

                c&&e.renderInfo&&c.push(e.renderInfo),u.killPack(e.note_page)
              }

              ))
            }

            t.settled||(t.settled=[]);

            var g=t.settled;

            e.slice(s).forEach((function(e) {

              if(g.length) {

                var t=g[g.length-1];

                if(e.pos>t.pos)g.push(e);

                else {

                  var n=g.findIndex((function(t) {

                    return t.pos>=e.pos
                  }

                  ));

                  g[n].pos!==e.pos&&g.splice(n,0,e)
                }

              }

              else g.push(e)
            }

            ))
          }

          return this.updateNotesHeight(t,o),t.renderInfo&&(t.renderInfo.expired=!0), {

            hasBrokenNote:r,hasNotFlowAny:l
          }

        }

      }

      , {

        key:"updateNotesHeight",value:function(e,t) {

          var n=Ba.b,a=["T2B","B2T"].includes(t.corX);

          e.notes.forEach((function(e) {

            n+=a?e.rect.width:e.rect.height
          }

          )),e.pendingNotes&&e.pendingNotes.forEach((function(e) {

            n+=a?e.rect.width:e.rect.height
          }

          )),a?e.rect.updateBySize(n):e.rect.updateBySize(null,n)
        }

      }

      , {

        key:"updateHost",value:function(e,t) {

          var n=e.parent;

          if(n.footnotes===e)this._updateFootnotes(e,t);

          else if(n.parent.conflicting=!0,this.viewUpdater.contentUpdater.pendingAt(n,0),e.settled&&e.settled.length) {

            var a=n.next;

            a&&this.viewUpdater.contentUpdater.pendingAt(a,0)
          }

        }

      }

      , {

        key:"_updateFootnotes",value:function(e,t) {

          var n=e.parent;

          if(e.pendingNotes&&e.pendingNotes.length) {

            this.clearPending(e);

            var a=Ba.b;

            return e.notes.forEach((function(e) {

              a+=e.rect.height
            }

            )),e.rect.updateBySize(null,a),n.parent.conflicting=!0,void this.viewUpdater.contentUpdater.pendingAt(n,0)
          }

          if(n.parent.conflicting=!0,this.viewUpdater.contentUpdater.pendingAt(n,0),e.settled&&e.settled.length) {

            var o=n.next;

            o&&this.viewUpdater.contentUpdater.pendingAt(o,0),delete e.settled
          }

        }

      }

      , {

        key:"killNotes",value:function(e,t) {

          var n=t.parent;

          n.renderInfo&&e.renderInfo&&(n.renderInfo.removed||(n.renderInfo.removed=[]),n.renderInfo.removed.push(e.renderInfo));

          var a=this.hostAgent.packToolkit.packUpdater;

          e.notes.forEach((function(e) {

            a.killPack(e.note_page)
          }

          )),e.pendingNotes&&e.pendingNotes.forEach((function(e) {

            a.killPack(e.note_page)
          }

          )),e.hostPendings&&e.hostPendings.forEach((function(e) {

            e.settled=!0
          }

          ))
        }

      }

      , {

        key:"dropNotes",value:function(e,t) {

          var n=t.notes;

          t.pendingNotes||(t.pendingNotes=[]);

          var a=t.pendingNotes;

          e.forEach((function(e) {

            n.splice(n.indexOf(e),1),a.push(e)
          }

          ))
        }

      }

      , {

        key:"clearPending",value:function(e) {

          if(e.pendingNotes) {

            var t=void 0;

            e.renderInfo&&(e.renderInfo.removed||(e.renderInfo.removed=[]),t=e.renderInfo.removed);

            var n=this.hostAgent.packToolkit.packUpdater;

            e.pendingNotes.forEach((function(e) {

              t&&e.renderInfo&&t.push(e.renderInfo),n.killPack(e.note_page)
            }

            )),delete e.pendingNotes
          }

        }

      }

      , {

        key:"clearInvalidNotes",value:function(e,t) {

          this.clearPending(e),this.updateNotesHeight(e,t)
        }

      }

      , {

        key:"adjustNotes",value:function(e,t) {

          var n=t.corX,a=t.isReverseLine;

          if("T2B"!==n||a)if("B2T"===n||a) {

            var o=Ba.b;

            e.notes.forEach((function(e) {

              e.rect.left!==o&&(e.rect.updateByOrigin(o),e.renderInfo&&(e.renderInfo.moved=!0)),o=e.rect.right
            }

            )),e.rect.updateBySize(o)
          }

          else {

            var i=Ba.b;

            e.notes.forEach((function(e) {

              e.rect.top!==i&&(e.rect.updateByOrigin(null,i),e.renderInfo&&(e.renderInfo.moved=!0)),i=e.rect.bottom
            }

            )),e.rect.updateBySize(null,i)
          }

          else {

            var r=0;

            [].concat(h()(e.notes)).reverse().forEach((function(e) {

              e.rect.left!==r&&(e.rect.updateByOrigin(r),e.renderInfo&&(e.renderInfo.moved=!0)),r=e.rect.right
            }

            )),e.rect.updateBySize(r+Ba.b)
          }

        }

      }

      , {

        key:"_insertNotes",value:function(e,t,n) {

          var a=n.notes.findIndex((function(t) {

            return e<t.ref.pos
          }

          ));

          a<0?n.notes.push(t):n.notes.splice(a,0,t)
        }

      }

      , {

        key:"updateNoteBody",value:function(e,t,n,a,o) {

          var i=!1,r=t.notes.find((function(t) {

            return t.ref===e
          }

          ));

          if(!r&&t.pendingNotes) {

            var s=t.pendingNotes.findIndex((function(t) {

              return t.ref===e
            }

            ));

            s>=0&&(r=t.pendingNotes[s],t.pendingNotes.splice(s,1),this._insertNotes(e.pos,r,t))
          }

          var l=["T2B","B2T"].includes(o.corX);

          if(!r)if(i=!0,(r=new Eo.a( {

            parent:t,coorSystem:t.coorSystem,viewPage:t.viewPage
          }

          , {

            compose:t.compose
          }

          )).ref=e,r.note_page.textflow=o,this._insertNotes(e.pos,r,t),l) {

            var p=t.rect.height;

            r.rect.updateBySize(null,p),r.note_page.rect.updateBySize(null,p)
          }

          else {

            var u=t.rect.width;

            r.rect.updateBySize(u),r.note_page.rect.updateBySize(u)
          }

          r.conflicting=!0,this.noteBodyUpdater.pendingAt(r.note_page,0);

          var c=t.notes;

          if(r.maxNodeHeight=this.calcNoteHeight(c.indexOf(r),t,a,l),this.noteBodyUpdater.updateNote(n.dataStatus,r),!r.note_page.range)return r;

          if(i&&t.settled) {

            var g=t.settled.indexOf(e);

            g>-1&&t.settled.splice(g,1)
          }

          return r
        }

      }

      , {

        key:"clearSettledNotes",value:function(e,t,n) {

          var a=t.notes,o=this.hostAgent.packToolkit.packUpdater,i=void 0;

          t.renderInfo&&(t.renderInfo.removed||(t.renderInfo.removed=[]),i=t.renderInfo.removed),e.forEach((function(e) {

            var t=a.findIndex((function(t) {

              return t.ref===e
            }

            ));

            if(t>=0) {

              var n=a[t];

              i&&n.renderInfo&&i.push(n.renderInfo),o.killPack(n.note_page),a.splice(t,1)
            }

          }

          )),this.updateNotesHeight(t,n)
        }

      }

      , {

        key:"calcNoteHeight",value:function(e,t,n,a) {

          var o=t.notes,i=Ba.b,r=0;

          for(r=0;

          r<e;

          ++r) {

            var s=o[r];

            i+=a?s.rect.width:s.rect.height
          }

          return n-i
        }

      }

      ]),e
    }

    ();

    p.a.mix(Do,Da);

    var Wo=n("039c"),jo=n("fc4a"),Go=function(e) {

      function t(t,n) {

        var a=e.call(this, {

          parent:t,coorSystem:null,viewPage:null
        }

        )||this;

        return a.hostPendings=[],a.layers=null,a.rect=O.a.initByRawRect( {

          top:0,left:0,right:t.width,bottom:t.verticalPadding
        }

        ),a.page=In.e.initByParams( {

          context: {

            parent:a,viewPage:a,coorSystem:S.a.StylePreviewPage
          }

          ,params: {

            rect:O.a.initByRawRect( {

              top:t.verticalPadding,left:t.horizontalPadding,right:t.width-t.horizontalPadding,bottom:t.verticalPadding
            }

            ),textflow:Ln.a.default(),compose:t.compose
          }

        }

        ),a._drawingOffset= {

          x:0,y:0
        }

        ,a
      }

      return Object(tn.__extends)(t,e),t.prototype.reset=function() {

        this._drawingOffset= {

          x:0,y:0
        }

      }

      ,t.prototype.isHost=function() {

        return!0
      }

      ,t.prototype.isScene=function() {

        return!0
      }

      ,t.prototype.isCoorSystem=function() {

        return!0
      }

      ,Object.defineProperty(t.prototype,"layoutType", {

        get:function() {

          return S.c.StylePreviewPage
        }

        ,enumerable:!1,configurable:!0
      }

      ),Object.defineProperty(t.prototype,"position2parent", {

        get:function() {

          return this.rect.origin
        }

        ,enumerable:!1,configurable:!0
      }

      ),Object.defineProperty(t.prototype,"view", {

        get:function() {

          return this.parent
        }

        ,enumerable:!1,configurable:!0
      }

      ),Object.defineProperty(t.prototype,"isTable", {

        get:function() {

          return!1
        }

        ,enumerable:!1,configurable:!0
      }

      ),Object.defineProperty(t.prototype,"viewOffset", {

        get:function() {

          return {

            x:this.rect.left,y:this.rect.top
          }

        }

        ,enumerable:!1,configurable:!0
      }

      ),Object.defineProperty(t.prototype,"width", {

        get:function() {

          return this.rect.size.width
        }

        ,set:function(e) {

          this.rect.right=e
        }

        ,enumerable:!1,configurable:!0
      }

      ),Object.defineProperty(t.prototype,"height", {

        get:function() {

          return this.rect.size.height
        }

        ,set:function(e) {

          this.rect.bottom=e
        }

        ,enumerable:!1,configurable:!0
      }

      ),Object.defineProperty(t.prototype,"begin", {

        get:function() {

          return this.page.lines[0].range.begin
        }

        ,enumerable:!1,configurable:!0
      }

      ),Object.defineProperty(t.prototype,"end", {

        get:function() {

          var e=this.page.lastline;

          return e?e.range.end:0
        }

        ,enumerable:!1,configurable:!0
      }

      ),Object.defineProperty(t.prototype,"minDrawingOffsetX", {

        get:function() {

          return 0
        }

        ,enumerable:!1,configurable:!0
      }

      ),Object.defineProperty(t.prototype,"maxDrawingOffsetX", {

        get:function() {

          return Math.max(0,this.width-this.view.typoWidth)
        }

        ,enumerable:!1,configurable:!0
      }

      ),t.prototype.expired=function() {

        return this.hostPendings.length>0
      }

      ,t
    }

    (S.b),Vo=n("f5a5"),zo=n("b547"),Zo=n("4304"),Xo=function(e) {

      function t(t) {

        var n=e.call(this)||this;

        return t&&n._init(t),n
      }

      return Object(tn.__extends)(t,e),t.prototype._init=function(e) {

        var t=this,n="";

        this.papxs=[],this.chpxs=[],e.forEach((function(e) {

          var a=e.content,o=e.papx,i=e.chpx,r=n.length;

          t.chpxs.push( {

            pos:r,len:a.length,prop:i,good:!0
          }

          ),t.chpxs.push( {

            pos:r+a.length,len:1,prop:i,good:!0
          }

          ),t.papxs.push( {

            pos:r,len:a.length+1,prop:o,good:!0
          }

          ),n+=a+String.fromCharCode(z.o)
        }

        )),this.text=n
      }

      ,t.prototype.getTextSize=function() {

        return this.text.length
      }

      ,t.prototype.getText=function(e,t) {

        return this.text.substr(e,t)
      }

      ,t.prototype.getChpx=function(e,t) {

        return void 0===t&&(t=d.b.Include),this.chpxs.find((function(n) {

          var a=n.pos+n.len;

          return e<a||t===d.b.Exclude&&e===a
        }

        ))|| {

          good:!1
        }

      }

      ,t.prototype.getPapx=function(e,t) {

        return void 0===t&&(t=d.b.Include),this.papxs.find((function(n) {

          var a=n.pos+n.len;

          return e<a||t===d.b.Exclude&&e===a
        }

        ))|| {

          good:!1
        }

      }

      ,Object.defineProperty(t.prototype,"textPartType", {

        get:function() {

          return Vo.b.StylePreview
        }

        ,enumerable:!1,configurable:!0
      }

      ),t.prototype.getIsTransposeCoor=function(e,t) {

        return void 0===t&&(t=d.b.Include),!1
      }

      ,t.prototype.getIsTransposeChardirect=function(e,t) {

        return void 0===t&&(t=d.b.Include),!1
      }

      ,t.prototype.convertGcp2Cp=function(e) {

        return e
      }

      ,t.prototype.getGcpRange=function() {

        return {

          pos:0,len:this.text.length
        }

      }

      ,t.prototype.clone=function() {

        var e=new t;

        return e.text=this.text,e.papxs=this.papxs,e.chpxs=this.chpxs,e
      }

      ,t
    }

    (Vo.a),qo= {

      _maxWidth:0,_minWidth:28,_minBeforeIndent:14,_minAfterIndent:14,_chpx: {

      }

      ,_cache: {

      }

      ,_get:function(e,t) {

        return e.getPropVal(t)
      }

      ,_ref2Px:function(e,t) {

        return t?Object(B.j)(Math.round(t*Math.floor(e.defFontSize())/100)):0
      }

      ,_calcIndent:function(e,t,n,a) {

        var o=a._cache||this._cache,i=a._para,r=a._chpx||this._chpx;

        if(o._indents)return o._indents[t];

        var s=Object(B.j)(n.defFontSize());

        (!s||s<=0)&&(s=14);

        var l=Object(B.j)(this._get(r,"font_size_normal")||0)||Object(B.j)(this._get(r,"font_size_cs")||0)||14,p=s;

        this._minWidth=Math.ceil(2*l);

        var u,c,g,h=Object(B.j)(this._get(e,"left_indent_abs")||0),d=this._get(e,"left_indent_chars")||0,y=Object(B.j)(this._get(e,"first_line_indent_abs")||0),f=this._get(e,"first_line_indent_chars")||0,v=Object(B.j)(this._get(e,"right_indent_abs")||0),k=this._get(e,"right_indent_chars")||0;

        if(this.getBeforeIndent(d/100*p,h,f,y),g=k?k/100*p:v,u=f?f/100*l:y,c=this.getBeforeIndent(this._ref2Px(n,d),h,f,y),g=k?this._ref2Px(n,k):v,f) {

          var m=this._get(r,"character_scale")||100,P=this._get(r,"spacing");

          if(P) {

            var b=n.getDataLogic("final").getChar(i.begin).charCodeAt(0);

            b!==z.t&&b!==z.b&&b!==z.g&&b!==z.j&&b!==z.q&&b!==z.s&&b!==z.r||(P=0)
          }

          u=f*(l*m/100+Object(B.j)(2*P))/100
        }

        return k&&(g=Object(B.j)(Math.round(k*Math.floor(n.defFontSize())/100))),this._minWidth=Math.ceil(l),o._indents= {

          before_indent:c,after_indent:g,first_line_indent:u,min_text_width:this._minWidth
        }

        ,o._indents[t]
      }

      ,getBeforeIndent:function(e,t,n,a) {

        var o=0,i=!1;

        return e?o=e:(o=t,i=!0),(a<0||n<0)&&i&&(o=n?0:t+a),o
      }

      ,traps: {

        indent: {

          keys:["before_indent","after_indent","first_line_indent"],method:"_calcIndent"
        }

        ,indent_typo: {

          keys:["min_text_width"],method:"_calcIndent"
        }

      }

    }

    ,Jo=function() {

      function e(e,t) {

        this.data=e,this.glyphpool=new $t.a(e.doc,new Xo(t)),this.final=this.glyphpool.getDataLogic(),this.glyphIterator=zo.d.make(this.glyphpool),this.document=e.doc
      }

      return e.prototype.makeGlyphAt=function(e) {

        if(e<this.bodyRange.begin||this.bodyRange.end<=e)return null;

        var t=zo.d.make(this.glyphpool);

        return t.seek(e),t
      }

      ,e.prototype.makeGlyphInLineAt=function(e,t) {

        var n=zo.e.make(this.glyphpool,t);

        return n.seek(e),n
      }

      ,Object.defineProperty(e.prototype,"isDataEnd", {

        get:function() {

          return this.pos>=this.bodyRange.end
        }

        ,enumerable:!1,configurable:!0
      }

      ),e.prototype.locate=function(e) {

        this.pos=e,this.chpx=this.final.getChpx(e),this.papx=this.final.getPapx(e),this.lastChpx=this.final.getChpx(this.chpx.pos,d.b.Exclude),this.lastPapx=this.final.getPapx(this.papx.pos,d.b.Exclude),this.isChpxBegin=this.pos==this.chpx.pos,this.isPapxBegin=this.pos==this.papx.pos,this.bodyRange=this.glyphpool.getBodyRange(e),this.subdocType=0,this.glyphIterator.seek(e)
      }

      ,e.prototype.rollback=function(e) {

        this.pos=e,this.chpx=this.final.getChpx(e),this.papx=this.final.getPapx(e),this.lastChpx=this.final.getChpx(this.chpx.pos,d.b.Exclude),this.lastPapx=this.final.getPapx(this.papx.pos,d.b.Exclude),this.isChpxBegin=this.pos==this.chpx.pos,this.isPapxBegin=this.pos==this.papx.pos,this.bodyRange=this.glyphpool.getBodyRange(e),this.subdocType=0,this.glyphIterator.seek(e)
      }

      ,e.prototype.next=function() {

        return++this.pos,this.isChpxBegin=!1,this.isPapxBegin=!1,this.pos===this.chpx.pos+this.chpx.len&&(this.isChpxBegin=!0,this.lastChpx=this.chpx,this.chpx=this.final.getChpx(this.pos)),this.pos===this.papx.pos+this.papx.len&&(this.isPapxBegin=!0,this.lastPapx=this.papx,this.papx=this.final.getPapx(this.pos)),this.isDataEnd||this.glyphIterator.next(),this.glyphIterator
      }

      ,e.prototype.nextToPos=function(e) {

        for(;

        this.pos<e;

        )this.next()
      }

      ,e.prototype.getProps=function() {

        var e=this,t=this.final.getSegments( {

          pos:this.papx.pos,len:this.papx.len
        }

        ),n=t.find((function(t) {

          var n=t.pos,a=t.len;

          return e.pos>=n&&e.pos<n+a
        }

        )),a=Object(Zo.b)(n.papx,qo, {

          _maxWidth:Number.MAX_SAFE_INTEGER,_chpx:t[0].chpx,_cache: {

          }

          ,_para: {

            begin:n.pos,end:n.pos+n.len
          }

        }

        ,this.document);

        return n.para= {

          pos:this.papx.pos,len:this.papx.len
        }

        ,n.papx=a,n
      }

      ,e.prototype.getUnRevHidenPapx=function() {

        var e=this.getProps();

        return {

          begin:this.papx.pos,end:this.papx.pos+this.papx.len,prop:e.papx,isDiffOrigin:!1
        }

      }

      ,e
    }

    (),Ko=function(e) {

      function t(t) {

        var n=e.call(this,t)||this;

        return n.viewStatus=t,n
      }

      return Object(tn.__extends)(t,e),t
    }

    (Tn),Yo=function() {

      function e(e) {

        this.init(e)
      }

      return e.mixin_bind_method_list=function() {

        return[ {

          baseName:"DOCSceneUpdater",base:Kn,methodName:"init"
        }

        ]
      }

      ,e.prototype.init=function(e) {

        this.viewUpdater=e,this.mixin_DOCSceneUpdater_init(this)
      }

      ,e.prototype.initHostPolicies=function() {

        this.pageAgent=this.updaterFactory.makePageAgent(this,this.viewUpdater.view),this.hostAgents=[this.pageAgent]
      }

      ,e.prototype.killPage=function(e) {

        this.hostAgents.forEach((function(t) {

          t.packToolkit.lanePolicy.dropPacksInHost(e)
        }

        ))
      }

      ,e.prototype.makeLinePolicies=function(e) {

        var t=e.view;

        return[this.updaterFactory.makeTextLinePolicy(t,e)]
      }

      ,e.prototype.getHostUpdaterAt=function(e) {

        return this.hostUpdaters[e]
      }

      ,e.prototype.updatePage=function(e,t) {

        this.enterPage(e,t);

        var n=!1;

        return e.hostPendings.length>0&&(this.updateHost(e,t),n=!0),t.hasUpdate=n,this.leavePage(e,t),n
      }

      ,e.prototype.enterPage=function(e,t) {

      }

      ,e.prototype.leavePage=function(e,t) {

        var n=e.view;

        e.rect.bottom=e.rect.top+e.page.rect.height+n.verticalPadding
      }

      ,e.prototype.getTableLevel=function() {

        return 0
      }

      ,e.prototype.guessSceneUpdater=function(e) {

        return this
      }

      ,e.prototype.selectHostUpdaterByWholePath=function(e) {

        var t=this.getHostLevelByScenePath(e[0]);

        return this.getHostUpdaterAt(t)
      }

      ,e.prototype.selectScenePath=function(e) {

        return e[0]
      }

      ,e.prototype.rootScope=function() {

        return {

          from:1,to:3
        }

      }

      ,e.prototype.mateByScenePath=function(e) {

        return this.selectScopeInfo(e).pack instanceof Bn
      }

      ,e.prototype.selectScopeInfo=function(e) {

        return {

          line:e[3],pack:e[2],host:e[1]
        }

      }

      ,e.prototype.makeHostStatus=function(e) {

        return new Ko(e)
      }

      ,e.prototype.usablePendingPage=function(e,t,n) {

        return!1
      }

      ,e.prototype.reuseUpdatingPage=function(e,t) {

        return!1
      }

      ,e.prototype.compatWithNextPage=function(e,t) {

        return!1
      }

      ,e.prototype.pendingToHost=function(e,t) {

        var n=t.hostPendings;

        if(n.length<=0) {

          var a=On.make(e,t,this);

          n.push(a)
        }

      }

      ,e
    }

    (),Qo=Yo;

    p.a.mix(Yo,Kn);

    var $o=function() {

      function e(e) {

        this.init(e)
      }

      return e.mixin_bind_method_list=function() {

        return[ {

          baseName:"DOCLanePolicy",base:hn,methodName:"init"
        }

        ]
      }

      ,e.prototype.init=function(e) {

        this.mixin_DOCLanePolicy_init(e)
      }

      ,e.prototype.acceptUpdatingLine=function(e,t) {

        return!0
      }

      ,e.prototype.dropPacksInHost=function(e) {

        var t=this.hostAgent.packToolkit.packUpdater,n=e.page;

        t.killPack(n)
      }

      ,e
    }

    ();

    p.a.mix($o,hn);

    var ei=function() {

      function e(e,t) {

        this.init(e,t)
      }

      return e.mixin_bind_method_list=function() {

        return[ {

          baseName:"DOCHostAgent",base:Pt,methodName:"init"
        }

        , {

          baseName:"DOCHostAgent",base:Pt,methodName:"onEnterPack"
        }

        ]
      }

      ,e.prototype.init=function(e,t) {

        this.mixin_DOCHostAgent_init(e,t)
      }

      ,e.prototype.acceptUpdatingLine=function(e,t) {

        return!0
      }

      ,e.prototype.onPackBroken=function(e,t) {

        return U.c.Pass
      }

      ,e.prototype.onEnterPack=function(e,t) {

        this.mixin_DOCHostAgent_onEnterPack(e,t)
      }

      ,e.prototype.onLeavePack=function(e,t) {

        var n=this.calcPackSize(e);

        e.rect.bottom=e.rect.top+n.height
      }

      ,e.prototype.makePackToolkit=function() {

        var e=new un(this),t=new un(this);

        return {

          packUpdater:this.makePackUpdater(),lanePolicy:new $o(this),layersPolicy:e,embedPolicy:t
        }

      }

      ,e.prototype.makePackUpdater=function() {

        return new ln(this,this.hostUpdater.makeLinePolicies(this),[])
      }

      ,e.prototype.calcBodyRange=function(e,t) {

        return {

          pos:0,len:t.hostStatus.dataStatus.glyphpool.size
        }

      }

      ,e.prototype.getUsableHeightOfPack=function(e) {

        return Number.MAX_SAFE_INTEGER
      }

      ,e.prototype.getFieldZonePolicies=function() {

        return[new mn]
      }

      ,e.prototype.getFootnoteEndnotePolicies=function() {

        return[]
      }

      ,e.prototype.isPageBroken=function(e,t) {

        return!1
      }

      ,e.prototype.isDataDone=function(e,t) {

        return t.dataStatus.pos===t.bodyRange.pos+t.bodyRange.len
      }

      ,e.prototype.calcPackSize=function(e) {

        var t=0,n=0,a=e.lines;

        if(!a.length)return {

          height:t,width:n
        }

;

        var o=a[a.length-1];

        t=o.rect.bottom,t+=o.border.after_width||0,t+=o.after_space||0;

        var i=0,r=Number.MIN_SAFE_INTEGER;

        return a.forEach((function(e) {

          i=Math.min(i,e.rect.left),r=Math.max(r,e.rect.right)
        }

        )), {

          height:t,width:n=Math.max(0,r-i)
        }

      }

      ,e
    }

    ();

    p.a.mix(ei,Pt);

    var ti=function() {

      function e() {

      }

      return e.prototype.makeTextLinePolicy=function(e,t) {

        return new mt(e,t)
      }

      ,e.prototype.makePageAgent=function(e,t) {

        return new ei(e,t)
      }

      ,e
    }

    (),ni=function() {

      function e(e) {

        this.init(e)
      }

      return e.mixin_bind_method_list=function() {

        return[ {

          baseName:"DOCViewUpdater",base:C,methodName:"init"
        }

        , {

          baseName:"DOCViewUpdater",base:C,methodName:"clearAll"
        }

        ]
      }

      ,e.prototype.init=function(e) {

        this.mixin_DOCViewUpdater_init(e),this.view=e.typoinfo.stylePreviewView,this.updaterFactory=new ti,this.previewPageUpdater=new Qo(this),this.pageUpdaters=[this.previewPageUpdater]
      }

      ,e.prototype.clearAll=function(e) {

        this.mixin_DOCViewUpdater_clearAll(e)
      }

      ,e.prototype.update=function(e) {

        var t=this.view,n=this.makeViewStatus(t,e);

        return this.view.compose=new jo.a(this.data.doc,n.dataStatus.glyphpool),this.pushUpdatingPage(t,n),this.updatePage(n),this.pageDone(t,n),n.updatingPage
      }

      ,e.prototype.pageDone=function(e,t) {

        var n=t.updatingPage;

        n.isUpdate=!0,e.composeProcessLayout(n)
      }

      ,e.prototype.makeViewStatus=function(e,t) {

        return {

          stylePreviewData:t,dataStatus:new Jo(e.data,t),updatingPage:null
        }

      }

      ,e.prototype.pushUpdatingPage=function(e,t) {

        e.previewPage||(e.previewPage=new Go(e,0)),this.previewPageUpdater.pendingAt(e.previewPage.page,0),t.updatingPage=e.previewPage
      }

      ,e.prototype.updatePage=function(e) {

        this.previewPageUpdater.updatePage(e.updatingPage,e)
      }

      ,e.prototype.selectPageUpdater=function(e) {

        return this.previewPageUpdater
      }

      ,e.prototype.onInsertText=function(e,t,n,a,o) {

      }

      ,e.prototype.onDeleteText=function(e,t,n) {

      }

      ,e.prototype.onSectionxChanged=function(e,t) {

      }

      ,e.prototype.onSettingsChanged=function() {

      }

      ,e.prototype.onRevisionsShowMarkupChanged=function() {

      }

      ,e.prototype.pendingByOutdatedField=function(e) {

      }

      ,e.prototype.onBeforeInsertText=function(e,t,n,a) {

      }

      ,e.prototype.onBeforeDeleteText=function(e,t,n) {

      }

      ,e.prototype.onBeforeFontUpdate=function() {

      }

      ,e
    }

    (),ai=ni;

    p.a.mix(ni,C);

    var oi=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCViewUpdater",base:C,methodName:"init"
          }

          , {

            baseName:"DOCViewUpdater",base:C,methodName:"pushView"
          }

          , {

            baseName:"DOCViewUpdater",base:C,methodName:"clearAll"
          }

          , {

            baseName:"DOCViewUpdater",base:C,methodName:"onSettingsChanged"
          }

          , {

            baseName:"DOCViewUpdater",base:C,methodName:"sectionDone"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCViewUpdater_init(e),this.totalElapse=0,this.updaterFactory=new Ao,this.pageFactory=new yo(e,this),this.contentUpdater=new io(this),this.noteUpdater=new Do(this),this.decorativeUpdater=new go(this),this.commentUpdater=new ea(e),this.stylePreviewUpdater=new ai(e),this._disableViewCache=m.disableViewCache,this.pageUpdaters=[this.decorativeUpdater,this.noteUpdater,this.contentUpdater]
        }

      }

      , {

        key:"save",value:function(e,t) {

          var n=this,a= {

            view:e
          }

          ,o=!1;

          return t.layout_pages=e.layout_pages.map((function(e) {

            var t= {

              section: {

              }

            }

;

            return vt.saveObject(e.section,t.section,["pos"]),vt.saveObject(e,t,["isSecFirstPage","pageNum"]),o|=n.contentUpdater.save(e,t,a),t
          }

          )),o
        }

      }

      , {

        key:"load",value:function(e,t) {

          for(var n= {

            view:e,sectionInfo: {

            }

          }

          ,a=e.layout_pages,o=t.layout_pages,i=!0,r=e.pageCount;

          r<o.length;

          r++) {

            var s=o[r];

            n.sectionInfo.section=this.document.sections.getSection(s.section.pos);

            var l=this.pageFactory.makePage(n);

            if(l.shouldClearCache=!0,e.insertPages(r,l),this.linkPage(e,Object.assign(n, {

              updatingIndex:r,updatingPage:l,lastPage:a[r-1]
            }

            )),vt.loadObject(l,s,["isSecFirstPage","pageNum"]),!this.contentUpdater.load(l,s,n)) {

              console.warn("[typo] load cache page failed"),i=!1;

              break
            }

            this.pageDone(e,n)
          }

          return i
        }

      }

      , {

        key:"clearAll",value:function(e) {

          this.mixin_DOCViewUpdater_clearAll(e),this.data.doc.useCoreTypo&&!this.isMobile||this.dropPages(this.view, {

            from:0,to:this.view.layout_pages.length
          }

          ),this.view.secPageCountCache.clear(),this.view.cacheManage&&this.view.cacheManage.clear(),this.commentUpdater.clearAll(e)
        }

      }

      , {

        key:"pushView",value:function() {

          this.mixin_DOCViewUpdater_pushView(),!this._disableViewCache&&this.view.load&&this.view.load()
        }

      }

      , {

        key:"updateUntil",value:function(e) {

          var t=arguments.length>1&&void 0!==arguments[1]?arguments[1]: {

          }

;

          if(this.data&&this.data.api&&this.data.api.offlineClient&&this.data.api.offlineClient.reapplying)return!1;

          if(this.document.useCoreTypo) {

            var n=this.view.expired;

            return this.view.expired=!1,this.autonum&&this.autonum.pull(),n
          }

          this.pushView();

          var a=this.view,o=t.updatePages,i=t.idle,r=!1,s=!1,l=null,p=!1,c=!1,g=!1;

          do {

            c=!1,p=!1;

            for(var h=this.data.doc.previewPages;

            !e(this,o)&&!(h&&this.view.pageCount>=h)&&(r||(s=Date.now(),r=!0,l=this.makeViewStatus(o.updatingPage)),console.log("updatingIndex ",o.updatingPage,"\n                "+(i?"🤣 scheduling ":"")+" from: "+o.from+" to: "+o.to),this.jumpTo(l,o.updatingPage),this.pushUpdatingPage(a,l),this.linkPage(a,l),this.updatePage(a,l),this.pageDone(a,l),o.updatedPages.push(o.updatingPage),!this.sectionDone(l.updatingPage)||!(c=a.calcSectionPageCount(l.updatingPage)));

            );

            if(r&&this.finished(l.updatingIndex+1,h>0)) {

              var d=l.updatingIndex+1,y=a.layout_pages.length-d;

              y>0&&this.dropPages(a, {

                from:d,to:a.layout_pages.length
              }

              ),this.view.onAllPageDone()
            }

            !g&&r&&this.finished(void 0,h>0)&&(this.view.updateStablePageInfoOnPageUpdate(),p=this.data.fieldManager.updatePageCountField(this.view._stablePageCount)),g=c||p
          }

          while(g);

          return r&&(this.updateCache(o),this.updateView(a,l,o.updatedPages),this.freeViewStatus(l),this.totalElapse+=s=Date.now()-s,console.log("updateUntil elapse ",s," ms","from: "+o.updatedPages[0]+" to: "+o.updatedPages[o.updatedPages.length-1]),u.a.debug&&(console.log("=============================="),console.log(u.a.desc())),Wo.c.addCost("typoCost",s)),o&&o.updatedPages
        }

      }

      , {

        key:"updateToPosition",value:function(e,t) {

          return this.updateRange( {

            begin:e-1,end:e+1
          }

          ,t)
        }

      }

      , {

        key:"updateCache",value:function(e) {

          var t=this;

          e.updatedPages&&e.updatedPages.forEach((function(e) {

            var n=t.view.layout_pages[e];

            n&&n.shouldClearCache&&(t.view.clearCache(n),n.reset())
          }

          ))
        }

      }

      , {

        key:"sectionDone",value:function(e) {

          if(e&&e.mainpages&&e.mainpages.length&&(!e.pagePendings||!e.pagePendings.length)) {

            var t=e.mainpages[e.mainpages.length-1];

            if(t.footnotes&&t.footnotes.settled&&t.footnotes.settled.length)return!1;

            if(t.endnotes&&t.endnotes.settled&&t.endnotes.settled.length)return!1;

            if(!e.getMainRange())return!0
          }

          return this.mixin_DOCViewUpdater_sectionDone(e)
        }

      }

      , {

        key:"calcSectionInfo",value:function(e,t) {

          for(var n=this.document.sections,a=this.view.layout_pages[t-1],o=a.getMainRange(),i=t-1;

          !o&&i>0;

          ) {

            --i,o=this.view.layout_pages[i].getMainRange()
          }

          var r=n.getSection(o.pos+o.len-1);

          e.section=n.getSection(o.pos+o.len),r===e.section?e.isSecFirstPage=!1:e.isSecFirstPage=!0,e.section.getAppendPrevSection()?e.pageNum=a.pageNum+1:(e.pageNum=e.section.getPageNumStart(),e.isSecFirstPage?this.validPageNum(e):e.pageNum+=1)
        }

      }

      , {

        key:"pushUpdatingPage",value:function(e,t) {

          var n=this.contentUpdater,a=e.layout_pages,o=t.updatingIndex,i=a.slice(o).findIndex((function(e) {

            return n.usablePendingPage(e)
          }

          ));

          i>0&&(t.dropCount=i,this.dropPages(e, {

            from:o,to:o+i
          }

          )),t.updatingPage=e.layout_pages[o],n.reuseUpdatingPage(e,t)?(e.layout_pages[o].shouldClearCache=this.view.shouldClearCache(o,0),k("[typo] reuse page ",o,o&&e.layout_pages[o-1].mainRange,e.layout_pages[o].mainRange)):(k("[typo] make page ",o,o&&e.layout_pages[o-1].mainRange,e.layout_pages[o]&&e.layout_pages[o].mainRange),t.reMakeUpdatingPage=!0,e.insertPages(o,this.pageFactory.makePage(t))),t.updatingPage=e.layout_pages[o]
        }

      }

      , {

        key:"linkPage",value:function(e,t) {

          var n=t.updatingPage,a=t.lastPage,o=t.updatingIndex?Object(B.j)(fo.b):Object(B.j)(fo.c);

          a&&(o+=a.outer_rect.bottom),n.outer_rect.updateByOrigin(null,o),Object.assign(n,t.sectionInfo)
        }

      }

      , {

        key:"updatePage",value:function(e,t) {

          var n=t.updatingPage,a=this.decorativeUpdater,o=this.contentUpdater;

          a.pushDecorativePage(n,t),n.decorativePage&&a.updatePage(n.decorativePage,t),o.pushContentPage(n,t),o.updatePage(n,t),o.cleanPage(n,t)
        }

      }

      , {

        key:"pageDone",value:function(e,t) {

          var n=t.updatingPage,a=t.updatingIndex,o=n.outer_rect;

          if(!n.mainpages[0]) {

            var i=(new Error).stack;

            return window.collectionKmon( {

              type:"wps_pagedone_error",value: {

                updatingIndex:a,pageCount:e.pageCount,stack:i
              }

            }

            ),console.error("为什么会进来这里， index: "+a+", pagecount: "+e.pageCount+", stack: \n"+i),this.dropPages(e, {

              from:0,to:e.layout_pages.length
            }

            ),void window.APP.api.queryInit()
          }

          var r=o.left,s=o.top,l=o.width,p=o.height;

          t.endIndex=Math.max(t.endIndex,a+1),n.decorativePage&&(n.decorativePage.outer_rect=o),n.isUpdate=!0,delete n.startLineNumbering,delete n.nextLineNumbering;

          var u=t.reMakeUpdatingPage?0:1;

          if(n.mainpages.length>0) {

            var c=!1,g=n.mainpages[n.mainpages.length-1].brokenInfo;

            if(g&&g.brokenLines&&g.brokenLines.length&&(c=!0),!c&&n.range) {

              for(var h=n.range.pos+n.range.len,d=0,y=a+1;

              y<e.layout_pages.length;

              y++) {

                var f=e.layout_pages[y];

                if(!f.mainpages||!f.mainpages.length)break;

                var v=f.mainpages[f.mainpages.length-1],k=v.packRange;

                if(!k) {

                  console.error("[pageDone] packRange is null",v);

                  break
                }

                var m=k.end;

                if(h<m)break;

                if(h==m) {

                  var P=v.brokenInfo;

                  if(P&&P.brokenLines&&P.brokenLines.length)break
                }

                d++
              }

              d>0&&(this.dropPages(e, {

                from:a+1,to:a+1+d
              }

              ),u+=d)
            }

          }

          e.outer_rects.splice(a,u, {

            left:r,top:s,width:l,height:p
          }

          ),e.page_heights.splice(a,u,o.height),e.pageWidths.splice(a,u,o.width),e.allpage_width=this.data.doc.getMaxPageWidth();

          var b=void 0;

          if(n.range) {

            var T=n.range,x=T.pos;

            b= {

              beginPos:x,endPos:x+T.len
            }

          }

          else {

            var S=a>0?e.pagePos[a-1].endPos:0;

            b= {

              beginPos:S,endPos:S
            }

          }

          e.pagePos.splice(a,u,b),e.layout_pages[a].shouldClearCache||e.composeProcessLayout(n),n.onUpdate()
        }

      }

      , {

        key:"updateView",value:function(e,t,n) {

          e.outer_rects_is_dirty=!0,e.onUpdated( {

            dropCount:t.dropCount||0,from:t.updatingIndex
          }

          ,n),e.scheduling||this.data.typoMode!==pn.a.MODE_PC||this.schedulerUpdateTask()
        }

      }

      , {

        key:"updateRange",value:function(e,t) {

          var n=this,a=Math.max(e.begin,0),i=Math.max(e.end,0);

          if(a>i)return!1;

          var r= {

            from:0,to:0
          }

          ,s=function(e) {

            return r.updatingPage=e,!!(r.updatingPage>0&&n.finished(r.updatingPage))||(r.from=r.updatingPage,r.to=r.updatingPage,r.updatedPages=[],n.reCalSafePage(r))
          }

          ,l=function(e) {

            var t=n.view.textLineRanges.findNodeContainPos(e);

            if(!t&&n.data.doc.getSubDocType(e)===c.Textbox) {

              var a=n.data.doc.textboxs.getTextbox(e);

              a&&a.anchor&&(t=n.view.textLineRanges.findNodeContainPos(a.anchor.pos))
            }

            t||n.view.tableLineRanges.forEachHintInRange(e,e,(function(e) {

              if(!e._node.line.isBrokenAfter)return t=e._node,!0
            }

            ),(function(t,n) {

              return n.begin<=e&&e<n.end
            }

            ));

            var o=t&&t.line;

            return o&&!o.isMoc&&o.viewPage?o.viewPage:null
          }

          ,p=this.updateUntil((function(e,t) {

            var o=n.data.doc.concernRanges[1].pos;

            if(a>=o) {

              var r=l(a);

              if(null==r)return s(n.view.pageCount);

              for(;

              null!=r;

              ) {

                if(n.checkUpdatePage(r))return s(r.layout_index);

                if(r===l(i))return!0;

                var p=n.view.layout_pages[r.layout_index+1];

                if(!p)return s(r.layout_index+1);

                r=p
              }

            }

            else {

              var u=function(e) {

                var t=n.view.mainPackRanges.findNodeContainPos(e),o=t&&t.pack;

                if(o) {

                  var i=o.viewPage.layout_index>1&&n.view.layout_pages[o.viewPage.layout_index-1],r=i&&i.mainpages[i.mainpages.length-1];

                  return i&&r.packRange&&r.packRange.pos+r.packRange.len===e&&i.hostPendings&&i.hostPendings.length&&(o=r),o.viewPage
                }

                for(var s=0;

;

                ) {

                  var l=n.view.layout_pages[s];

                  if(!l)return null;

                  if((o=l.mainpages&&l.mainpages[0])&&o.packRange) {

                    var p=o.packRange,u=p.pos,c=p.len;

                    if(u<=a&&u+c>a)return l
                  }

                  if(++s>=n.view.pageCount)return l
                }

              }

              (a);

              if(null==u)return s(n.view.pageCount);

              for(;

              null!=u;

              ) {

                if(n.checkUpdatePage(u))return s(u.layout_index);

                var c=u.mainpages[0].packRange;

                if(c.pos+c.len>=i)return!0;

                var g=n.view.layout_pages[u.layout_index+1];

                if(!g)return s(u.layout_index+1);

                u=g
              }

            }

            return!0
          }

          ),o()( {

          }

          ,t, {

            updatePages:r
          }

          )),u=!!(p&&p.length>0);

          return this.view.updateComponent(u, {

            range:e
          }

          ),u
        }

      }

      , {

        key:"tryUpdatePage",value:function(e,t) {

          if(0==t)return!0;

          var n=e.layout_pages[t-1];

          if(!n||!n.mainpages||!n.mainpages.length)return!1;

          if(!n.expired())return!0;

          var a=n.mainRange;

          if(!a||!a.len)return!1;

          var o=e.data.doc.getBodyRange(0);

          if(a.pos+a.len>=o.end)return!1;

          var i=n.mainpages[n.mainpages.length-1],r=i.range;

          return!(!r||r.pos+r.len!=a.pos+a.len)&&!i.lines[i.lines.length-1].isBrokenAfter
        }

      }

      , {

        key:"selectPageUpdater",value:function(e) {

          return this.pageUpdaters.find((function(t) {

            return t.mateByScenePath(e)
          }

          ))
        }

      }

      , {

        key:"selectPageUpdaterBySubdocType",value:function(e) {

          return e===c.HeaderFooter?this.decorativeUpdater:this.contentUpdater
        }

      }

      , {

        key:"onSettingsChanged",value:function() {

          this.mixin_DOCViewUpdater_onSettingsChanged(),this.data.doc.useCoreTypo||(this.dropPages(this.view, {

            from:0,to:this.view.layout_pages.length
          }

          ),delete this.view.secPageCountCache,this.view.secPageCountCache=new Map)
        }

      }

      , {

        key:"freeLayoutPage",value:function(e) {

          this.contentUpdater.killPage(e),this.decorativeUpdater.killPage(e),this.pageFactory.freePage(e)
        }

      }

      , {

        key:"dropPages",value:function(e,t) {

          var n=this,a=t.from,o=t.to,i=!(arguments.length>2&&void 0!==arguments[2])||arguments[2],r=a,s=o;

          "number"!=typeof s&&(s=r+1);

          var l=this.pageFactory,p=e.layout_pages,u=p.slice(r,s);

          u.forEach((function(e) {

            n.contentUpdater.killPage(e),n.decorativeUpdater.killPage(e)
          }

          )),u.forEach((function(e) {

            l.freePage(e),i&&e.onDelete()
          }

          )),i&&e.deletePages(r,s-r),this.clearLayoutPage2Canvas(u)
        }

      }

      , {

        key:"finished",value:function(e) {

          var t=!(arguments.length>1&&void 0!==arguments[1])||arguments[1];

          return!!(this.data.doc.previewPages&&this.view.pageCount>=this.data.doc.previewPages)||this.contentUpdater.finished(e,t)
        }

      }

      ]),e
    }

    (),ii=oi;

    p.a.mix(oi,C);

    var ri=n("e8d1"),si=n.n(ri),li=n("221b"),pi=n("bb4a"),ui=li.a.getDPR(),ci=function(e) {

      function t(e,n,a) {

        r()(this,t);

        var o=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this, {

          parent:e,coorSystem:null
        }

        ));

        return o.layout_index=n,o.pagePendings=[],o.hostPendings=[],o.layers=null,o.rect=O.a.initByRawRect( {

          top:a,left:e.horizontalPadding,right:e.width-e.horizontalPadding,bottom:a
        }

        ),o.page=In.e.initByParams( {

          context: {

            parent:o,viewPage:o,coorSystem:S.a.MobilePage
          }

          ,params: {

            rect:O.a.initByRawRect( {

              top:0,left:0,right:e.width-2*e.horizontalPadding,bottom:0
            }

            ),textflow:Ln.a.default(),compose:e.compose
          }

        }

        ),o._drawingOffset= {

          x:0,y:0
        }

        ,o.shapesHeight=0,o.marginBefore=0,o.marginAfter=0,o
      }

      return re()(t,e),l()(t,[ {

        key:"reset",value:function() {

          this._drawingOffset= {

            x:0,y:0
          }

          ,this.shapesHeight=0,this.marginBefore=0,this.marginAfter=0
        }

      }

      , {

        key:"isHost",value:function() {

          return!0
        }

      }

      , {

        key:"isScene",value:function() {

          return!0
        }

      }

      , {

        key:"isCoorSystem",value:function() {

          return!0
        }

      }

      , {

        key:"getTableWidth",value:function() {

          if(this.tableWidth&&this.tableWidth.expired) {

            for(var e=this.width,t=this._prevTable;

            t;

            )e=Math.max(e,t.width),t=t._prevTable;

            for(var n=this._nextTable;

            n;

            )e=Math.max(e,n.width),n=n._nextTable;

            this.tableWidth.width=e,delete this.tableWidth.expired
          }

          return this.tableWidth&&this.tableWidth.width
        }

      }

      , {

        key:"updateDrawingOffset",value:function(e,t) {

          var n=this._drawingOffset.x,a=this._drawingOffset.x+e.x,o=void 0!==t?t:this.maxDrawingOffsetX,i=n-Math.min(Math.max(this.minDrawingOffsetX,a),o),r=void 0,s=void 0;

          if(i>0?(r=0,s=Math.floor(ui*i),this._drawingOffset.x+=(r-s)/ui):i<0&&(r=Math.ceil(ui*-i),s=0,this._drawingOffset.x+=r/ui),this.svgNode&&(this.svgNode.setAttribute("transform","translate("+Math.round(this.rect.left-this._drawingOffset.x)+", "+Math.round(this.rect.top)+")"),this.svgTableMask&&this.svgTableMask.setAttribute("x",Math.round(-this.view.horizontalPadding+this._drawingOffset.x)),this.svgTableMenu)) {

            if(this.svgTableMenu.table&&isNaN(this._tableMenuBtnOriginY)) {

              var l=this.svgTableMenu.table.getAttribute("transform"),p=l?l.match(/(-?\d?\.?\d+)/g):[0,0],u=si()(p,2)[1];

              this._tableMenuBtnOriginY=parseFloat(u)
            }

            this.svgTableMenu.row.setAttribute("transform","translate("+Math.round(this._drawingOffset.x)+", "+Math.round(this._drawingOffset.y)+")"),this.svgTableMenu.table&&pi.a.dispatchEvent(pi.a.webshape.CHANGE_WEBSHAPE_OFFSET, {

              offset:this._drawingOffset,svgNode:this.svgNode
            }

            ),this.svgTableMenu.table&&this.svgTableMenu.table.setAttribute("transform","translate("+Math.round(this._drawingOffset.x)+", "+Math.round(this._tableMenuBtnOriginY)+")")
          }

        }

      }

      , {

        key:"onModify",value:function() {

          this.isUpdate=!0
        }

      }

      , {

        key:"onOffsetYTo",value:function(e) {

          if(this.svgNode) {

            this.svgNode.setAttribute("transform","translate("+Math.round(this.rect.left-this._drawingOffset.x)+", "+Math.round(e)+")");

            var t=null,n=this.svgNode.querySelectorAll("g[id^=shape_]");

            t=Y.isMobile?window.APP.workspace.webshapeDraw:window.APP.workspace.canvasHandler.webshapeDraw,n.forEach((function(e) {

              t&&t.updateWebshape(e.id.split("_").reverse()[0])
            }

            ));

            var a=window.APP.workspace.canvasHandler.mediaShapeBase;

            a&&n.forEach((function(t) {

              a&&a.updateMediaShape(t.id, {

                y:e
              }

              )
            }

            ))
          }

        }

      }

      , {

        key:"onDel",value:function() {

          var e=arguments.length>0&&void 0!==arguments[0]&&arguments[0];

          if(this.onModify(!0),this.svgNode) {

            var t=this.svgNode;

            this.svgNode=null,t.parentNode&&t.parentNode.removeChild(t)
          }

          this.doRemoveRevisionSvgManager&&this.doRemoveRevisionSvgManager(),this.doRemoveCommentSvgManager&&this.doRemoveCommentSvgManager(),this.doDocumentFieldSvgNodeManager&&this.doDocumentFieldSvgNodeManager(),this.doRemoveSpellCheckSvgNodeManager&&this.doRemoveSpellCheckSvgNodeManager(),this.doRemoveControlSvgNodeManager&&this.doRemoveControlSvgNodeManager(),this.cleanRenderInfo(e)
        }

      }

      , {

        key:"getShape",value:function(e) {

          return this.shapeArray.find((function(t) {

            return t.id==e
          }

          ))
        }

      }

      , {

        key:"expired",value:function() {

          return this.pagePendings&&this.pagePendings.length>0||this.comments&&this.comments.pending
        }

      }

      , {

        key:"getMainRange",value:function() {

          return this.page.range
        }

      }

      , {

        key:"selectLayersByPack",value:function(e) {

          return this.layers
        }

      }

      , {

        key:"createLayersByPack",value:function(e,t) {

          return this.createLayers(t)
        }

      }

      , {

        key:"createLayers",value:function(e) {

          return this.layers||(this.layers=e.makeLayers( {

            parent:this,viewPage:this.viewPage,coorSystem:S.a.Canvas
          }

          )),this.layers
        }

      }

      , {

        key:"cleanRenderInfo",value:function() {

          var e=arguments.length>0&&void 0!==arguments[0]&&arguments[0];

          this.page&&this.page.cleanRenderInfo(),this.layers&&this.layers.cleanRenderInfo(e),Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"cleanRenderInfo",this).call(this)
        }

      }

      , {

        key:"backupRenderInfo",value:function() {

          var e=Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"backupRenderInfo",this).call(this);

          if(e)return this.backupMember("page",e),this.backupMember("layers",e),e
        }

      }

      , {

        key:"restoreRenderInfo",value:function(e) {

          e&&(Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"restoreRenderInfo",this).call(this,e),this.restoreMember("page",e),this.restoreMember("layers",e))
        }

      }

      , {

        key:"cleanCardRenderInfo",value:function() {

          this.layers&&this.layers.cleanCardRenderInfo()
        }

      }

      , {

        key:"layoutType",get:function() {

          return S.c.MobilePage
        }

      }

      , {

        key:"position2parent",get:function() {

          return this.rect.origin
        }

      }

      , {

        key:"view",get:function() {

          return this.parent
        }

      }

      , {

        key:"isTable",get:function() {

          var e=this.page.firstline;

          return e&&e instanceof So.a
        }

      }

      , {

        key:"viewOffset",get:function() {

          return {

            x:this.rect.left,y:this.rect.top
          }

        }

      }

      , {

        key:"inner_rect",get:function() {

          return this.rect
        }

      }

      , {

        key:"outer_rect",get:function() {

          return this.rect
        }

      }

      , {

        key:"width",get:function() {

          return this.rect.size.width
        }

        ,set:function(e) {

          this.rect.right=e
        }

      }

      , {

        key:"height",get:function() {

          return this.rect.size.height
        }

        ,set:function(e) {

          this.rect.bottom=e
        }

      }

      , {

        key:"offsetTopOfShapes",get:function() {

          return Math.round(this.page.rect.bottom+this.page.marginAfter)
        }

      }

      , {

        key:"offsetTopOfComments",get:function() {

          return Math.round(this.rect.top+this.page.rect.bottom+this.page.marginAfter+this.shapesHeight)
        }

      }

      , {

        key:"inner_height",get:function() {

          return this.page.rect.bottom+this.page.marginAfter+this.shapesHeight+(this.comments&&this.comments.height||0)+this.marginAfter
        }

      }

      , {

        key:"begin",get:function() {

          var e=this.page.lines[0];

          if(e)return e.range.begin
        }

      }

      , {

        key:"end",get:function() {

          var e=this.page.lastline;

          return e?e.range.end:0
        }

      }

      , {

        key:"minDrawingOffsetX",get:function() {

          return 0
        }

      }

      , {

        key:"maxDrawingOffsetX",get:function() {

          var e=this.getTableWidth()||this.width;

          return Math.max(0,e-this.view.typoWidth)
        }

      }

      , {

        key:"isPageBroken",get:function() {

          return this.page.isPageBroken
        }

      }

      , {

        key:"svgNode",get:function() {

          return this.renderInfo&&this.renderInfo.svgNode
        }

        ,set:function(e) {

          this.renderInfo||(this.renderInfo= {

          }

          ),this.renderInfo.svgNode=e
        }

      }

      , {

        key:"compose",get:function() {

          return this.parent.compose
        }

      }

      ]),t
    }

    (S.b),gi=function() {

      function e(t,n) {

        r()(this,e),this.data=t,this.viewUpdater=n,this.view=t.typoinfo
      }

      return l()(e,[ {

        key:"freePage",value:function(e) {

          e.onDel()
        }

      }

      , {

        key:"makePage",value:function(e) {

          var t=this.view;

          return new ci(t,0,0)
        }

      }

      ]),e
    }

    (),hi=function(e) {

      function t(e) {

        r()(this,t);

        var n=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this,e));

        return n.viewStatus=e,n
      }

      return re()(t,e),t
    }

    (Tn),di=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCSceneUpdater",base:Kn,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.hostUpdaters=[this],this.mixin_DOCHostUpdater_init(e,this,0)
        }

      }

      , {

        key:"makeLinePolicies",value:function(e) {

          var t=e.view;

          return[this.updaterFactory.makeTableLinePolicy(t,e,e.hostUpdater),this.updaterFactory.makeTextLinePolicy(t,e)]
        }

      }

      , {

        key:"getHostUpdaterAt",value:function(e) {

          return this.hostUpdaters[e]||(this.hostUpdaters[e]=new Jn(this.pageUpdater,this,e)),this.hostUpdaters[e]
        }

      }

      ]),e
    }

    ();

    p.a.mix(di,Kn);

    var yi=n("ac93"),fi=function() {

      function e(t,n) {

        r()(this,e),this.init(t,n)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCLayout",base:S.b,methodName:"init"
          }

          , {

            baseName:"ITPoint",base:d.f,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t) {

          this.mixin_DOCLayout_init( {

            parent:t,viewPage:t,coorSystem:null
          }

          ),this.mixin_ITPoint_init(e),this.key=yi.a(),this.offsetTop=null,this.height=0,this.expired=!0,this.view.comments[this.key]=t,this.pending=null
        }

      }

      , {

        key:"reuse",value:function(e) {

          this.mixin_DOCLayout_init( {

            parent:e,viewPage:e,coorSystem:null
          }

          );

          var t=this.view.comments[this.key];

          t&&t.comments===this&&(t.comments=null),this.view.comments[this.key]=e
        }

      }

      , {

        key:"setPending",value:function(e) {

          this.pending?Object.assign(this.pending,e):this.pending=e
        }

      }

      , {

        key:"update",value:function(e) {

          var t=this.parent.offsetTopOfComments,n=this.pending;

          if(this.pending=null,n&&n.expired&&(this.expired=!0,n.height=null),n&&"number"==typeof n.height&&(this.height=Math.max(0,n.height)),e&&this.expired) {

            var a= {

              pos:e.pos,len:e.len
            }

;

            pi.a.dispatchEvent(pi.a.comments.COMMENTS_SHOULD_UPDATE, {

              key:this.key,offsetTop:t,range:a,type:"update"
            }

            ),this.offsetTop=t,this.expired=!1
          }

          else t!=this.offsetTop&&(pi.a.dispatchEvent(pi.a.comments.COMMENTS_SHOULD_MOVE, {

            key:this.key,offsetTop:t,type:"move"
          }

          ),this.offsetTop=t);

          this.show()
        }

      }

      , {

        key:"delete",value:function() {

          delete this.view.comments[this.key],pi.a.dispatchEvent(pi.a.comments.COMMENTS_SHOULD_DELETE, {

            key:this.key,offsetTop:this.offsetTop,type:"del"
          }

          )
        }

      }

      , {

        key:"show",value:function() {

          pi.a.dispatchEvent(pi.a.comments.COMMENTS_SHOULD_SHOW, {

            key:this.key,offsetTop:this.offsetTop,type:"show"
          }

          )
        }

      }

      , {

        key:"hide",value:function() {

          pi.a.dispatchEvent(pi.a.comments.COMMENTS_SHOULD_HIDE, {

            key:this.key,offsetTop:this.offsetTop,type:"hide"
          }

          )
        }

      }

      , {

        key:"layoutType",get:function() {

          return S.c.Comments
        }

      }

      ],[ {

        key:"makeComments",value:function(t) {

          if(!t.page.range)return null;

          var n=t.view,a=t.page.range.pos;

          if(t._prevTable) {

            for(var o=t._prevTable;

            o._prevTable;

            )o=o._prevTable;

            if(!o.page.range)return console.error("[makeComments] _prevTable.page.range is null",o),null;

            a=o.page.range.pos
          }

          var i=n.commentsRanges.findNodeEqualRange(a,a);

          return i?i.reuse(t):(i=new e(a,t),n.commentsRanges.attachNode(i)),i
        }

      }

      , {

        key:"freeComments",value:function(e) {

          e.delete()
        }

      }

      ]),e
    }

    ();

    p.a.mix(fi,S.b,d.f);

    var vi=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCMobileSceneUpdater",base:di,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.viewUpdater=e,this.mixin_DOCMobileSceneUpdater_init(this),this.textboxUpdater=new Ha(this)
        }

      }

      , {

        key:"initHostPolicies",value:function() {

          this.pageAgent=this.updaterFactory.makePageAgent(this,this.viewUpdater.view),this.hostAgents=[this.pageAgent]
        }

      }

      , {

        key:"killPage",value:function(e) {

          this.hostAgents.forEach((function(t) {

            t.packToolkit.lanePolicy.dropPacksInHost(e)
          }

          ))
        }

      }

      , {

        key:"updatePage",value:function(e,t) {

          if(!this.isInRevisionHiddleNote(t)) {

            e.page.isMoc&&(this.killPage(e),delete e.page.isMoc),this.enterPage(e,t);

            for(var n=e.pagePendings,a=!1;

            n.length>0;

            ) {

              var o=n.pop();

              if(!o.settled) {

                var i=o.host;

                o.hostUpdater.updateHost(i,t),a=!0
              }

              o.free()
            }

            return t.hasUpdate=a,this.leavePage(e,t),a
          }

          this.updatePageForRevisionHiddleNoteBody(e,t)
        }

      }

      , {

        key:"enterPage",value:function(e,t) {

          t.pageDrawingOffset=e._drawingOffset,e.reset(),!t.lastPage||t.lastPage.isFootnoteSep||t.lastPage.isEndnoteSep||(e.page.prevPack=t.lastPage.page)
        }

      }

      , {

        key:"leavePage",value:function(e,t) {

          if(e.rect.right=e.rect.left+e.page.rect.width,e.isTable) {

            var n=t.lastPage;

            if(n&&n.isTable&&!n.page.lines[n.page.lines.length-1].isLastTable) {

              var a=e,i=n._nextTable;

              i!==a&&(n._nextTable=a,a._prevTable=n,a._nextTable=i,i&&(i._prevTable=a),n._prevTable||0!==n._drawingOffset.x||0===t.pageDrawingOffset.x||(n._drawingOffset=o()( {

              }

              ,t.pageDrawingOffset)));

              var r=n.tableWidth;

              r.width=Math.max(e.width,r.width),e.tableWidth=r
            }

            else e.tableWidth= {

              width:e.width
            }

          }

          else delete e.tableWidth;

          e.isTable&&e._prevTable?(e._drawingOffset=o()( {

          }

          ,e._prevTable._drawingOffset),e.svgNode&&t.pageDrawingOffset.x!==e._drawingOffset.x&&e.onDel(!0)):(e._drawingOffset=t.pageDrawingOffset,e._nextTable&&(delete e._nextTable._prevTable,delete e._nextTable),e._prevTable&&(delete e._prevTable._nextTable,delete e._prevTable)),!e.isTable||function(e) {

            if(e._nextTable)return!1;

            var t=e.page&&e.page.lines;

            return t[t.length-1].isLastTable
          }

          (e)?(this.updateShapes(e,t),this.updateComments(e,t)):(e.shapesHeight=0,delete e.comments),e.rect.bottom=e.rect.top+e.inner_height;

          var s=e.maxDrawingOffsetX,l=e.maxDrawingOffsetX-e._drawingOffset.x;

          if(l<0) {

            var p= {

              x:l,y:0
            }

;

            e.updateDrawingOffset(p,s);

            for(var u=e._prevTable;

            u;

            )u.updateDrawingOffset(p,s),u=u._prevTable
          }

        }

      }

      , {

        key:"updateLastTable",value:function(e,t) {

          var n=e.page.lines;

          n[n.length-1].isLastTable=!0,this.updateShapes(e,t),this.updateComments(e,t),e.rect.bottom=e.rect.top+e.inner_height
        }

      }

      , {

        key:"updateShapes",value:function(e,t) {

          var n=void 0;

          if(e.isTable) {

            n=[];

            for(var a=e;

            a;

            )a.layers&&n.splice(0,0,a.layers),a=a._prevTable
          }

          else e.layers&&(n=[e.layers]);

          if(n&&n.length) {

            var o=t.dataStatus.data.shapeManager.margin(),i=e.offsetTopOfShapes+o,r=0,s=e.page.rect.width,l=!1;

            n.forEach((function(t) {

              t.getShapeCards().forEach((function(t) {

                var n=t.rect;

                if(n) {

                  var a=t.innerBoundary,p=t.renderScale||1,u=i+r-(a?a.top*p:0),c=(s-(a?a.width*p:n.width))/2-(a?a.left*p:0);

                  r+=(a?a.height*p:n.height)+2*o,n.addOffset(c-n.left,u-n.top),t.upper=e,t.renderInfo||(l=!0)
                }

              }

              ))
            }

            )),l&&e.onModify(),e.shapesHeight=r
          }

        }

      }

      , {

        key:"updateComments",value:function(e,t) {

          var n=e.comments=fi.makeComments(e);

          if(n) {

            t.hasUpdate&&(n.expired=!0);

            var a=e.page.range;

            if(e._prevTable) {

              for(var o=e._prevTable;

              o._prevTable;

              )o=o._prevTable;

              var i=o.page.range.pos;

              a= {

                pos:i,len:a.pos+a.len-i
              }

            }

            n.update(a)
          }

        }

      }

      , {

        key:"getTableLevel",value:function() {

          return 0
        }

      }

      , {

        key:"getTextboxUpdater",value:function() {

          return this.textboxUpdater
        }

      }

      , {

        key:"guessSceneUpdater",value:function(e) {

          if(e.wholePathForGuess.length>1&&e.wholePathForGuess[e.wholePathForGuess.length-1][0].isTopShape)return this.textboxUpdater;

          return this
        }

      }

      , {

        key:"selectHostUpdaterByWholePath",value:function(e) {

          var t=this,n=this.getHostLevelByScenePath(e[0]),a=n,o=this;

          return e.slice(1).forEach((function(e) {

            o=t.selectSceneUpdater(e,a),n=o.getHostLevelByScenePath(e),a+=n
          }

          )),o.getHostUpdaterAt(n)
        }

      }

      , {

        key:"selectSceneUpdater",value:function(e,t) {

          return[this.getTextboxUpdater()].find((function(t) {

            return t.mateByScenePath(e)
          }

          ))
        }

      }

      , {

        key:"selectScenePath",value:function(e) {

          return e[0]
        }

      }

      , {

        key:"rootScope",value:function() {

          return {

            from:1,to:3
          }

        }

      }

      , {

        key:"mateByScenePath",value:function(e) {

          return this.selectScopeInfo(e).pack instanceof ci
        }

      }

      , {

        key:"selectScopeInfo",value:function(e) {

          return {

            line:e[3],pack:e[2],host:e[1]
          }

        }

      }

      , {

        key:"makeHostStatus",value:function(e) {

          return new hi(e)
        }

      }

      , {

        key:"usablePendingPage",value:function(e,t,n) {

          if(n.isFootnoteSep)return this.viewUpdater.document.getSubDocRange(c.Footnote).len;

          if(n.isEndnoteSep)return this.viewUpdater.document.getSubDocRange(c.Endnote).len;

          var a=this.settledPos(t.lastPage);

          if(a===this.viewUpdater.document.getSubDocRange(c.MainText).len)return n.isFootnoteSep||n.isEndnoteSep;

          var o=this.viewUpdater.document.getSubDocRange(c.Footnote);

          return a===o.pos+o.len?n.isEndnoteSep:n.pagePendings.length||this.pendingPos(n)>=a
        }

      }

      , {

        key:"reuseUpdatingPage",value:function(e,t) {

          if(!t.updatingPage||t.updatingPage.isFootnoteSep||t.updatingPage.isEndnoteSep)return!1;

          var n=this.pendingPos(t.updatingPage),a=this.settledPos(t.lastPage);

          return t.updatingPage.pagePendings.length?n?n===a:!t.lastPage||this.pendingPos(t.updatingPage,-1)<0:n===a&&(t.updatingPage.oldTop=t.updatingPage.outer_rect.top,!0)
        }

      }

      , {

        key:"compatWithNextPage",value:function(e,t) {

          return t&&this.settledPos(e)===this.pendingPos(t)&&e.rect.bottom===t.rect.top&&!t.pagePendings.length&&(t.isTable?t._nextTable&&!t.comments:t.comments&&!t.comments.pending)&&t.page.lines.length
        }

      }

      , {

        key:"pushPage",value:function(e) {

          var t=e.oldTop,n=e.outer_rect.top;

          e.pagePendings.length||(t?n<t?(e.isMovingUp=!0,this._movePage(e)):n>t?(e.isMovingDown=!0,this._movePage(e)):e.isPageBroken&&this._upSize(e):this.pendingAt(e.page,0))
        }

      }

      , {

        key:"cleanPage",value:function(e) {

          delete e.oldTop,delete e.isMovingUp,delete e.isMovingDown,delete e.isUpSize
        }

      }

      , {

        key:"_movePage",value:function(e) {

          var t=e.outer_rect.top;

          e.onOffsetYTo(t),e.comments&&e.comments.update(),e.isTable&&e.renderInfo&&e.renderInfo.extendHeightForTableBorder!==Math.round(e.rect.bottom)-(Math.round(e.rect.top)+Math.round(e.rect.height))&&(e.page.lines.forEach((function(e) {

            e.renderInfo&&(e.renderInfo.needRefreshTableBorder=!0)
          }

          )),e.page.renderInfo.expired=!0,e.isUpdate=!0)
        }

      }

      , {

        key:"_upSize",value:function(e) {

          if(!(e.page.rect.height>=this.viewUpdater.getUsableHeightOfPage(e))) {

            e.isUpSize=!0,e.conflicting=!0;

            var t=this.viewUpdater.document.concernRanges[0];

            this.upPackSize(e.page, {

              begin:t.pos,end:t.pos+t.len
            }

            )
          }

        }

      }

      , {

        key:"settledPos",value:function(e) {

          if(!e)return 0;

          if(e.isFootnoteSep)return this.viewUpdater.data.doc.getSubDocRange(c.Footnote).pos;

          if(e.isEndnoteSep)return this.viewUpdater.data.doc.getSubDocRange(c.Endnote).pos;

          var t=this.primeHostAgent().packToolkit,n=t.lanePolicy;

          return t.packUpdater.settledPos(n.getFinalPackInHost(e))
        }

      }

      , {

        key:"pendingPos",value:function(e) {

          var t=arguments.length>1&&void 0!==arguments[1]?arguments[1]:0,n=this.primeHostAgent().packToolkit.lanePolicy,a=n.getFinalPackInHost(e);

          return a&&a.lines.length?a.lines[0].range.begin:t
        }

      }

      , {

        key:"compareMentionedPos",value:function(e,t) {

          return e.viewPage===t.viewPage&&e.pack===t.pack?e.lineIndex-t.lineIndex:this.getViewPageIndex(e.viewPage)-this.getViewPageIndex(t.viewPage)
        }

      }

      , {

        key:"getViewPageIndex",value:function(e) {

          return e.layout_index
        }

      }

      , {

        key:"getMentionedPosByScenePath",value:function(e) {

          var t=-1,n=this.selectScopeInfo(e),a=n.host,o=n.pack,i=n.line;

          return o||console.error("get mentioned pos",e),i&&(t=o.lines.indexOf(i)),-1===t&&(t=o.lines.length), {

            viewPage:a,pack:o,lineIndex:t
          }

        }

      }

      , {

        key:"getMentionedPosOfWholePath",value:function(e) {

          return this.getMentionedPosByScenePath(e[0])
        }

      }

      , {

        key:"pendingToPage",value:function(e,t) {

          var n=this;

          this.viewUpdater.schedulerUpdateTask();

          var a=e.host.viewPage.pagePendings,o=this.selectScenePath(t),i=this.getMentionedPosByScenePath(o),r=a.findIndex((function(e) {

            var a=e.pack.getWholePath(),o=n.compareMentionedPos(n.getMentionedPosByScenePath(n.selectScenePath(a)),i);

            return 0!==o?o<0:a.length<t.length
          }

          ));

          -1===r&&(r=a.length),a.splice(r,0,e)
        }

      }

      , {

        key:"pendingToComment",value:function(e,t) {

          e.expired()||(e.view.pageCount=e.layout_index),e.comments&&e.comments.setPending(t)
        }

      }

      , {

        key:"finished",value:function() {

          var e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:this.viewUpdater.view.pageCount,t=this.viewUpdater.view,n=t.layout_pages;

          if(t.pageCount) {

            var a=this.primeHostAgent().packToolkit.lanePolicy,o=n[e-1],i=a.getFinalPackInHost(o),r=i.range,s=this.viewUpdater.document,l=s.getSubDocRange(c.Footnote),p=s.getSubDocRange(c.Endnote),u=s.concernRanges[0],g=s.getSubDocRange(c.MainText);

            if(o.isPageBroken)return!1;

            if(u.len<g.len&&r&&r.pos+r.len>=u.len)return!0;

            var h=p.len?p:l.len?l:g;

            return r&&r.pos+r.len===h.pos+h.len&&!i.calcBrokenInfo().brokenLines
          }

          return!1
        }

      }

      , {

        key:"isInRevisionHiddleNote",value:function(e) {

          if(e.lastPage) {

            var t=this.settledPos(e.lastPage),n=e.dataStatus.document,a=n.getSubDocType(t),o=void 0;

            if(a===c.Footnote?o=n.footnoteBodys.getRefByPos(t):a===c.Endnote&&(o=n.endnoteBodys.getRefByPos(t)),o&&o.isRevisionHidden)return!0
          }

          return!1
        }

      }

      , {

        key:"updatePageForRevisionHiddleNoteBody",value:function(e,t) {

          this.enterPage(e,t),this.killPage(e),e.onDel(),e.page.isMoc=!0;

          var n=this.settledPos(t.lastPage),a=t.dataStatus.document,o=a.getSubDocType(n),i=void 0;

          o===c.Footnote?i=a.footnoteBodys.getNoteBody(n):o===c.Endnote&&(i=a.endnoteBodys.getNoteBody(n));

          var r=i,s= {

            pos:r.pos,len:r.len
          }

          ,l=new R.a( {

            parent:e.page,viewPage:e.viewPage,coorSystem:e.page.coorSystem
          }

          , {

            textline: {

              range:s
            }

          }

          );

          e.page.lines.push(l),e.page.rect.updateByHeight(0),e.page.marginAfter=0,this.leavePage(e,t)
        }

      }

      , {

        key:"rectDirty",value:function(e) {

          e.rectDirty=!0
        }

      }

      ]),e
    }

    ();

    p.a.mix(vi,di);

    var ki=function(e) {

      function t() {

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).apply(this,arguments))
      }

      return re()(t,e),l()(t,[ {

        key:"makeLineStatus",value:function(e,n) {

          var a=Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"makeLineStatus",this).call(this,e,n);

          return window.APP.isMobileMode()&&(a.paraSpacingScale=window.APP.appApi.readingFontSize/100,a.lineSpacingScale=window.APP.appApi.readingLineSpacing),a.isWebMode=!0,a
        }

      }

      , {

        key:"initWrapTools",value:function() {

          this.wrapTools=bo()( {

          }

          ,at.e,lt)
        }

      }

      , {

        key:"collectWrapCards",value:function(e,t,n) {

          var a=t.selectLayersByPack(e);

          return a&&a.collectWrapCardsByRect(n)||[]
        }

      }

      ]),t
    }

    (mt),mi=function(e) {

      function t() {

        return r()(this,t),oe()(this,(t.__proto__||Object.getPrototypeOf(t)).apply(this,arguments))
      }

      return re()(t,e),l()(t,[ {

        key:"initWrapTools",value:function() {

          this.wrapTools=bo()( {

          }

          ,at.e,lt)
        }

      }

      , {

        key:"makeRgdxa",value:function(e) {

          var t=[],n=e.prop.table_row.rgdxa;

          if(n) {

            var a=-si()(n,1)[0];

            n.forEach((function(e) {

              t.push(e+a)
            }

            ))
          }

          else {

            t.push(0);

            var o=!1;

            if(e.cells.forEach((function(e) {

              void 0===e.width||0!==e.width.type?o=!0:t.push(t[t.length-1]+e.width.width)
            }

            )),o)for(var i=8522/e.cells.length,r=0;

            r<e.cells.length;

            ++r)t.push(t[t.length-1]+i)
          }

          return t=t.map((function(e) {

            return Object(B.j)(e)
          }

          ))
        }

      }

      , {

        key:"makeTableLine",value:function(e,n,a,o) {

          var i=Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"makeTableLine",this).call(this,e,n,a,o);

          return o||(i.isLastTable=!0),i
        }

      }

      , {

        key:"moveLine",value:function(e,t,n,a,o) {

          var i=this,r=O.a.initByRawRect(t.rect);

          r.offset(-t.orgRgdxa,0);

          var s=ot.a.transformRect(o,r),l=[];

          if(n&&n.collectWrapCardsByRect(s).forEach((function(e) {

            l.push(e)
          }

          )),!l.length)return!1;

          var p=0,u=0,c=this.outerAgent.getUsableWidthOfPack(t.parent),g= {

            minCardBottom:Number.MAX_SAFE_INTEGER,offset:0,line:t
          }

          ,h=[ {

            left:0,right:c
          }

          ];

          return l.some((function(e) {

            var t=i.wrapTools[e.wrap_mode];

            if(!t)return!1;

            if((h=(h=t(h,s,e,o.clone().invert(),g)).filter((function(t) {

              var n=Object(B.j)(E.f.MIN_SUBLINE_WIDTH);

              return e.wrap_mode==at.e&&(n=Object(B.j)(E.f.MIN_TIGHT_SUBLINE_WIDTH)),t.right-t.left>=n
            }

            ))).length) {

              var n=h[0];

              if(n.right-n.left>s.width)return u=n.left-r.left,!1
            }

            return p=g.offset,u=0,!0
          }

          )),(!Object(N.d)(u,0)||!Object(N.d)(p,0))&&(t.rect.offset(u,p),!0)
        }

      }

      , {

        key:"adjustUpdatingLine",value:function(e,n) {

          Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"adjustUpdatingLine",this).call(this,e,n);

          for(var a=n.updatingLine,o=n.hostStatus.host,i=a.rect.top,r=o.selectLayersByPack(e),s=o.decorativePage&&o.decorativePage.selectLayersByPack(e)||null,l=ot.a.getMatrixLocal2Parent(a,e.parent);

          this.moveLine(n,a,r,s,l);

          );

          var p=a.rect.top-i;

          n.updatingLineTop+=p
        }

      }

      , {

        key:"reuseUpdatingLine",value:function(e,n) {

          return e.parent!==e.viewPage&&Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"reuseUpdatingLine",this).call(this,e,n)
        }

      }

      , {

        key:"compatInPack",value:function(e,n) {

          return e.parent!==e.viewPage&&Yt()(t.prototype.__proto__||Object.getPrototypeOf(t.prototype),"compatInPack",this).call(this,e,n)
        }

      }

      ]),t
    }

    (Co),Pi=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCLanePolicy",base:hn,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.hostAgent=e,this.hostUpdater=e.hostUpdater,this.mixin_DOCLanePolicy_init(e)
        }

      }

      , {

        key:"acceptUpdatingLine",value:function(e,t) {

          return t.updatingLineTop<=this.hostAgent.getUsableHeightOfPack(e)
        }

      }

      ]),e
    }

    ();

    p.a.mix(Pi,hn);

    var bi=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCMobileLanePolicy",base:Pi,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCLanePolicy_init(e)
        }

      }

      , {

        key:"freePack",value:function(e) {

        }

      }

      , {

        key:"dropPackOfCell",value:function(e) {

          var t=this,n=function(e) {

            var n=t.hostAgent.packToolkit,a=n.embedPolicy,o=n.layersPolicy,i=n.packUpdater;

            a.reset(e),o.reset(e),i.killPack(e)
          }

;

          e.cell_page?(n(e.cell_page),delete e.cell_page):e.diagCell&&(e.diagCell.pages.forEach((function(e) {

            n(e)
          }

          )),delete e.diagCell)
        }

      }

      , {

        key:"dropPacksInHost",value:function(e) {

        }

      }

      , {

        key:"getPacksInHost",value:function(e) {

        }

      }

      ]),e
    }

    ();

    p.a.mix(bi,Pi);

    var Ti=function() {

      function e(t,n) {

        r()(this,e),this.init(t,n)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCHostAgent",base:Pt,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t) {

          this.mixin_DOCHostAgent_init(e,t)
        }

      }

      , {

        key:"onPackBroken",value:function(e,t) {

          return U.c.Pass
        }

      }

      , {

        key:"isPackBroken",value:function(e,t) {

          return t.updatingLineTop>=this.getUsableHeightOfPack(e)
        }

      }

      , {

        key:"getUsableTopOfPack",value:function(e) {

          return Number.MAX_SAFE_INTEGER
        }

      }

      ]),e
    }

    ();

    p.a.mix(Ti,Pt);

    var xi=function() {

      function e(t,n) {

        r()(this,e),this.init(t,n)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCMobileHostAgent",base:Ti,methodName:"init"
          }

          , {

            baseName:"DOCMobileHostAgent",base:Ti,methodName:"onEnterPack"
          }

          , {

            baseName:"DOCMobileHostAgent",base:Ti,methodName:"onPackDone"
          }

          , {

            baseName:"DOCMobileHostAgent",base:Ti,methodName:"onLeavePack"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t) {

          this.mixin_DOCHostAgent_init(e,t)
        }

      }

      , {

        key:"makePackToolkit",value:function() {

          var e=this.hostUpdater.updaterFactory;

          return {

            packUpdater:this.makePackUpdater(),lanePolicy:new bi(this),layersPolicy:e.makeLayersPolicy(this),embedPolicy:e.makeEmbedPolicy(this)
          }

        }

      }

      , {

        key:"makePackUpdater",value:function() {

          return new ln(this,this.hostUpdater.sceneUpdater.makeLinePolicies(this),[])
        }

      }

      , {

        key:"calcBodyRange",value:function(e,t) {

          var n=t.hostStatus.outerRowData.cellDatas[t.updatingCellIndex],a= {

            pos:n.begin,len:n.end-n.begin
          }

;

          return void 0!==t.diagIndex&&(a=Hn(a,t.diagIndex,t.dataStatus.data.doc)),a
        }

      }

      , {

        key:"getUsableHeightOfPack",value:function(e) {

          if(e.host.rowHeight&&e.host.rowHeight.exactly)return Number.MAX_SAFE_INTEGER;

          if(e.parent.diagCell||e.parent.isTranspose)return Number.MAX_SAFE_INTEGER;

          var t=this.hostUpdater.sceneUpdater,n=e.getScenePath(),a=t.rootScope(n),o=t.selectScopeInfo(n),i=t.selectHostAgent(o.pack).getUsableHeightOfPack(o.pack);

          return n.slice(a.to).forEach((function(e) {

            i-=e.rect.top
          }

          )),i
        }

      }

      , {

        key:"getUsableWidthOfPack",value:function(e) {

          return e.parent.isTranspose?e.rect.height:e.rect.width
        }

      }

      , {

        key:"onEnterPack",value:function(e,t) {

          var n=t.hostStatus.host,a=e.parent;

          if(t.updatingCellIndex=n.tablecells.indexOf(a),a.diagCell?t.diagIndex=a.diagCell.pages.indexOf(e):delete t.diagIndex,this.mixin_DOCMobileHostAgent_onEnterPack(e,t),t.hostStatus.outerStartFromScratch||this.hostUpdater.mementoForTableCell(e,t),void 0===t.diagIndex)a.isTranspose||(e.rect.bottom=Number.MAX_SAFE_INTEGER,a.rect.bottom=Number.MAX_SAFE_INTEGER);

          else {

            var o=a.rect;

            if(t.hostStatus.lastTableLine)o=O.a.initByOriginAndSize(o.origin, {

              width:o.width,height:t.hostStatus.lastTableLine.rect.bottom-t.hostStatus.host.rect.top
            }

            );

            else if(a.nextMergedCell) {

              for(var i=a.nextMergedCell;

              i.nextMergedCell;

              )i=i.nextMergedCell;

              o=O.a.initByOriginAndSize(o.origin, {

                width:o.width,height:i.parent.rect.bottom-t.hostStatus.host.rect.top
              }

              )
            }

            var r=t.hostStatus.outerRowData.cells[t.updatingCellIndex].diagonals;

            a.diagShapes=zn(t.diagIndex,r,o),t.hostStatus.layersPolicy._createLayers(e,t).commitDiagCards(a.diagShapes)
          }

        }

      }

      , {

        key:"onPackDone",value:function(e,t) {

          this.adjCellPackHeight(e,t),this.mixin_DOCMobileHostAgent_onPackDone(e,t)
        }

      }

      , {

        key:"onLeavePack",value:function(e,t) {

          this.mixin_DOCMobileHostAgent_onLeavePack(e,t);

          var n=e.parent;

          n.diagShapes&&(n.viewPage.layers.clearDiagCards(),delete n.diagShapes)
        }

      }

      , {

        key:"adjCellPackHeight",value:function(e,t) {

          if(void 0!==t.diagIndex||e.parent.isTranspose) {

            var n=e.parent;

            if(n.nextMergedCell) {

              for(var a=n.nextMergedCell;

              a.nextMergedCell;

              )a=a.nextMergedCell;

              e.rect.bottom=a.parent.rect.bottom-n.parent.rect.top
            }

            else e.rect.bottom=e.parent.rect.height
          }

          else {

            var o=0;

            if(e.lines&&e.lines.length>0) {

              var i=e.lines[e.lines.length-1],r=i.range.end<t.bodyRange.pos+t.bodyRange.len;

              Object(En.h)(e.lines.length-1,e,t.hostStatus.dataStatus.glyphpool,!1)&&!r?(o=i.rect.top,o-=i.border.before_width||0,o-=i.before_space||0):(o+=i.rect.bottom,o+=i.border.after_width||0,o+=i.after_space||0)
            }

            e.rect.bottom=e.rect.top+o
          }

        }

      }

      , {

        key:"getFootnoteEndnotePolicies",value:function() {

          return this.footnoteEndnotePolicies||(this.footnoteEndnotePolicies=[new Ga.c,new Ga.a,new Ga.b]),this.footnoteEndnotePolicies
        }

      }

      , {

        key:"getUsableHeightOfLine",value:function(e) {

          return Number.MAX_SAFE_INTEGER
        }

      }

      , {

        key:"intersectByRange",value:function(e,t) {

          var n=this,a= {

            host:e,packs:[],wraps:[]
          }

;

          return e.tablecells.forEach((function(e) {

            e.cell_page&&n.intersectPackByRange(e.cell_page,t,a),e.diagCell&&e.diagCell.pages.forEach((function(e) {

              n.intersectPackByRange(e,t,a)
            }

            ))
          }

          )),a
        }

      }

      ]),e
    }

    ();

    p.a.mix(xi,Ti);

    var Si=function() {

      function e(t) {

        var n=t.parent,a=t.viewPage;

        r()(this,e),this.parent=n,this.viewPage=a,this.view=a.parent,this.embedShapes=[],this.shapeCards=[]
      }

      return l()(e,[ {

        key:"addChild",value:function(e) {

          this.childLayers||(this.childLayers=[]),this.childLayers.push(e),e.parentLayers=this
        }

      }

      , {

        key:"removeChild",value:function(e) {

          var t=this.childLayers.indexOf(e);

          t>=0&&this.childLayers.splice(t,1)
        }

      }

      , {

        key:"getTopRenderInfo",value:function() {

          for(var e=this;

          e.parentLayers;

          )e=e.parentLayers;

          var t=e.renderInfo;

          return t||(t=e.renderInfo= {

          }

          ),t
        }

      }

      , {

        key:"getShapeCards",value:function() {

          var e=this,t=void 0;

          if(this.childLayers&&this.childLayers.forEach((function(e) {

            e.shapeCards&&e.shapeCards.length&&(t=t?t.concat(e.shapeCards):e.shapeCards)
          }

          )),t&&t.length) {

            var n=[].concat(this.shapeCards);

            return t.forEach((function(t) {

              e.insertByPos(t,n)
            }

            )),n
          }

          return this.shapeCards
        }

      }

      , {

        key:"getTopShapeCards",value:function() {

          return[]
        }

      }

      , {

        key:"getBottomShapeCards",value:function() {

          return[]
        }

      }

      , {

        key:"getTextframeCards",value:function() {

          return[]
        }

      }

      , {

        key:"collectCardsByRange",value:function(e,t) {

          var n=this.view.shapeCardRanges,a=this.viewPage.layout_index;

          return n.mapInRange(e,t,d.b.mapToNode,d.b.strictIntersectTest).filter((function(n) {

            return n.viewPage.layout_index===a&&(e<=n.begin&&n.end<=t)
          }

          ))
        }

      }

      , {

        key:"collectEmbedsByRange",value:function(e,t) {

          var n=this.view.embedShapeRanges,a=this.viewPage.layout_index;

          return n.mapInRange(e,t,d.b.mapToNode,d.b.strictIntersectTest).filter((function(n) {

            return n.viewPage.layout_index===a&&(e<=n.begin&&n.end<=t)
          }

          ))
        }

      }

      , {

        key:"commitDiagCards",value:function(e) {

          this.diagShapes=e
        }

      }

      , {

        key:"clearDiagCards",value:function() {

          delete this.diagShapes
        }

      }

      , {

        key:"collectWrapCardsByRect",value:function(e) {

          var t=[];

          return this.diagShapes&&this.diagShapes.forEach((function(n) {

            n.intersect(e)&&t.push(n)
          }

          )),t
        }

      }

      , {

        key:"commitEmbed",value:function(e) {

          if(e.isOrphan()) {

            this.view.embedShapeRanges.attachNode(e);

            var t=this.getTopRenderInfo();

            if(e.renderInfo&&t&&t.removed) {

              var n=t.removed.indexOf(e.renderInfo);

              n>=0&&t.removed.splice(n,1)
            }

          }

          this.insertByPos(e,this.embedShapes),this.viewPage.embed_shape_map||(this.viewPage.embed_shape_map= {

          }

          ),this.viewPage.embed_shape_map[e.id]=e,e.startFetchingImg&&e.startFetchingImg()
        }

      }

      , {

        key:"removeEmbed",value:function(e) {

          if(e&&e.isEmbedShape) {

            if(!e.isOrphan()) {

              this.view.embedShapeRanges.detachNode(e);

              var t=this.getTopRenderInfo();

              t&&(t.removed||(t.removed=[]),t.removed.push(e.renderInfo))
            }

            this.viewPage.embed_shape_map[e.id]&&delete this.viewPage.embed_shape_map[e.id],this.doRemove(e,this.embedShapes)
          }

        }

      }

      , {

        key:"commitCard",value:function(e) {

          if(e.linkLayers=this,this.insertByPos(e,this.shapeCards),e.isOrphan()) {

            this.view.shapeCardRanges.attachNode(e);

            var t=this.getTopRenderInfo();

            if(e.renderInfo&&t&&t.removed) {

              var n=t.removed.indexOf(e.renderInfo);

              n>=0&&t.removed.splice(n,1)
            }

          }

          e.startFetchingImg()
        }

      }

      , {

        key:"removeCard",value:function(e) {

          var t=this;

          this.doRemove(e,this.shapeCards),this.view.shapeCardRanges.mapInRange(e.pos,e.pos+e.len,d.b.mapToNode,d.b.strictIntersectTest).forEach((function(n) {

            n===e&&t.view.shapeCardRanges.detachNode(e)
          }

          ));

          var n=this.getTopRenderInfo();

          n&&(n.removed||(n.removed=[]),n.removed.push(e.renderInfo))
        }

      }

      , {

        key:"insertByPos",value:function(e,t) {

          var n=t.findIndex((function(t) {

            return t.pos>e.pos
          }

          ));

          -1===n?t.push(e):t.splice(n,0,e)
        }

      }

      , {

        key:"doRemove",value:function(e,t) {

          var n=t.indexOf(e);

          n>=0&&t.splice(n,1)
        }

      }

      , {

        key:"cleanRenderInfo",value:function() {

          var e=arguments.length>0&&void 0!==arguments[0]&&arguments[0],t=function(e) {

            e.forEach((function(e) {

              e.cleanRenderInfo()
            }

            ))
          }

;

          t(this.embedShapes),e||(t(this.shapeCards),delete this.renderInfo),this.childLayers&&this.childLayers.forEach((function(t) {

            t.cleanRenderInfo(e)
          }

          ))
        }

      }

      , {

        key:"backupRenderInfo",value:function() {

          var e=this,t=this.renderInfo;

          if(t) {

            var n= {

              renderInfo:t
            }

            ,a=function(t) {

              if(e[t].length) {

                var a=n[t]=[];

                e[t].forEach((function(e) {

                  a.push(e.backupRenderInfo())
                }

                ))
              }

            }

;

            return a("embedShapes"),a("shapeCards"),this.childLayers&&a("childLayers"),n
          }

        }

      }

      , {

        key:"restoreRenderInfo",value:function(e) {

          var t=this;

          if(e) {

            this.renderInfo=e.renderInfo;

            var n=function(n) {

              var a=e[n];

              a&&t[n].forEach((function(e,t) {

                e.restoreRenderInfo(a[t])
              }

              ))
            }

;

            n("embedShapes"),n("shapeCards"),n("childLayers")
          }

        }

      }

      , {

        key:"cleanCardRenderInfo",value:function() {

          this.shapeCards&&this.shapeCards.forEach((function(e) {

            e.cleanRenderInfo()
          }

          )),this.childLayers&&this.childLayers.forEach((function(e) {

            e.cleanCardRenderInfo()
          }

          ))
        }

      }

      ]),e
    }

    (),_i=function(e) {

      function t(e) {

        r()(this,t);

        var n=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this));

        return n.hostAgent=e,n.updaterFactory=n.hostAgent.hostUpdater.updaterFactory,n
      }

      return re()(t,e),l()(t,[ {

        key:"create",value:function(e,t,n) {

          var a=this._getShapeCache(t.packStatus),o=t.dataStatus,i=o.data.doc.getEmbedDrawing(n).anchor;

          if(i&&null!=i.shapeId) {

            var r=i.shapeId,s=e.viewPage&&e.viewPage.embed_shape_map,l=s&&s[r]||a[r]||null,p=this.updaterFactory.getEmbedShapeFactory();

            return l?l.reset(i):(l=p.makeEmbedCard(i,o,e,t.pageUpdater),a[r]=l),l.textpage=e.parent,l
          }

          console.error("[EMBED SHAPE] Get Anchor ShapeId Error")
        }

      }

      , {

        key:"_createLayers",value:function(e,t) {

          var n=this.updaterFactory;

          return e.viewPage.layers||(e.viewPage.layers=n.makeLayers( {

            parent:e.viewPage,viewPage:e.viewPage
          }

          ),t.hostStatus.host===e.viewPage&&(this.layers=e.viewPage.layers)),this.layers||(this.layers=t.hostStatus.host.createLayersByPack(e,n)),this.layers
        }

      }

      ]),t
    }

    (cn),wi=function(e) {

      function t(e) {

        r()(this,t);

        var n=oe()(this,(t.__proto__||Object.getPrototypeOf(t)).call(this,e));

        return n.updaterFactory=n.hostAgent.hostUpdater.updaterFactory,n
      }

      return re()(t,e),l()(t,[ {

        key:"reset",value:function(e) {

          e!==this.pack&&(this.pack=e,this.layers=e.host.selectLayersByPack(e),this.shapeInfos=[])
        }

      }

      , {

        key:"dropTextbox",value:function(e) {

          var t=this;

          e.isGroup?e.childShapes.forEach((function(e) {

            t.dropTextbox(e)
          }

          )):e.has_textbox&&e.updater.killScene(e)
        }

      }

      , {

        key:"dropCard",value:function(e) {

          this.dropTextbox(e),this.layers.removeCard(e)
        }

      }

      , {

        key:"dropWithLine",value:function(e,t) {

          var n=this;

          if(this.layers) {

            var a=this.layers,o= {

              begin:e.range.begin,end:e.range.end
            }

;

            un.collectCardsBetween(a.shapeCards,o,(function(e) {

              (t.all||t.shape)&&n.dropCard(e)
            }

            ))
          }

        }

      }

      , {

        key:"markPendingCards",value:function(e,t,n) {

          var a=this;

          if(this.layers) {

            var o=this.layers;

            un.collectCardsAfterPos(o.shapeCards,n,(function(n) {

              a._detachShape(e,t,n)
            }

            ))
          }

        }

      }

      , {

        key:"restorePendingCards",value:function(e,t,n) {

          var a=this._getShapeCache(t);

          for(var o in a) {

            var i=a[o];

            i.pos>=n&&this._attachShape(e,t,i)
          }

        }

      }

      , {

        key:"dropPendingCardsInHost",value:function(e,t,n) {

          var a=this._getShapeCache(t);

          for(var o in a) {

            a[o].pos>=n&&delete a[o]
          }

        }

      }

      , {

        key:"makeRelativeInfo",value:function(e,t,n) {

          return {

            pack:e,line:n,data:t.dataStatus.data,relRect:e.viewPage.rect,viewPage:n.viewPage,pageCoreRect:e.rect
          }

        }

      }

      , {

        key:"create",value:function(e,t,n,a) {

          var o=this._getShapeCache(e)[n.pos],i=!1,r=this.updaterFactory.getShapeCardFactory();

          o?r.resetShapeCard(o,n,t,a,t.line,t.viewPage,t.coorSystem):(o=r.makeShapeCard(n,t,a,t.line,t.viewPage,t.coorSystem),i=!0);

          var s=this.hostAgent.pageUpdater.getTextboxUpdater();

          return r.makesureTextbox(o,s,t,e.dataStatus,!i),o.updateInnerBoundary(),r.scaleIntoPage(o,t.relRect.width), {

            shape:o,isNew:i
          }

        }

      }

      , {

        key:"commit",value:function(e,t) {

          this.shapeInfos.length>0&&!this.layers&&this._createLayers(e,t),this._commitShapes(e,t)
        }

      }

      , {

        key:"_commitShapes",value:function(e,t,n) {

          var a=this;

          this.shapeInfos.forEach((function(o) {

            var i=o.shape;

            a._attachShape(e,t,i),n&&n(o),i.renderInfo&&(i.renderInfo.moved=!0)
          }

          )),this.shapeInfos=[]
        }

      }

      , {

        key:"_createLayers",value:function(e,t) {

          var n=this.hostAgent.hostUpdater.updaterFactory;

          return e.viewPage.layers||e.viewPage.createLayers(n),this.layers||(this.layers=t.hostStatus.host.createLayersByPack(e,n)),this.layers
        }

      }

      ]),t
    }

    (gn),Ci=function() {

      function e(t) {

        r()(this,e),this.init(t)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCMobileLanePolicy",base:Pi,methodName:"init"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCMobileLanePolicy_init(e)
        }

      }

      , {

        key:"dropPacksInHost",value:function(e) {

          var t=this.hostAgent.packToolkit,n=t.embedPolicy,a=t.layersPolicy,o=t.packUpdater,i=e.page;

          n.reset(i),a.reset(i),o.killPack(i)
        }

      }

      , {

        key:"getPacksInHost",value:function(e) {

          return[e.page]
        }

      }

      , {

        key:"getFinalPackInHost",value:function(e) {

          return e?e.page:null
        }

      }

      , {

        key:"getFirstPackInHost",value:function(e) {

          return e?e.page:null
        }

      }

      ]),e
    }

    ();

    p.a.mix(Ci,Pi);

    var Li=n("62bc"),Ii=function() {

      function e(t,n) {

        r()(this,e),this.init(t,n)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCMobileHostAgent",base:Ti,methodName:"init"
          }

          , {

            baseName:"DOCMobileHostAgent",base:Ti,methodName:"onEnterPack"
          }

          , {

            baseName:"DOCMobileHostAgent",base:Ti,methodName:"onLeavePack"
          }

          , {

            baseName:"DOCMobileHostAgent",base:Ti,methodName:"pushNextPack"
          }

          , {

            baseName:"DOCMobileHostAgent",base:Ti,methodName:"isDataDone"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t) {

          this.mixin_DOCMobileHostAgent_init(e,t)
        }

      }

      , {

        key:"onEnterPack",value:function(e,t) {

          this.mixin_DOCMobileHostAgent_onEnterPack(e,t),e.rect.updateBySize(this.view.width-2*this.view.horizontalPadding,0),e.isPageBroken=!1,t.pageRange=this.calcPageRange(e,t)
        }

      }

      , {

        key:"onLeavePack",value:function(e,t) {

          this.mixin_DOCMobileHostAgent_onLeavePack(e,t),e.isPageBroken=t.isPageBroken;

          var n=this.calcPackSize(e),a=e.rect.top;

          if(e.rect.top=0,e.rect.bottom=e.rect.top+n.height,e.rect.right=e.rect.left+n.width,e.marginBefore=e.marginAfter=0,t.isTable) {

            var o=window.APP.data.doc.getDocInfo().woTemplateSpaceBetweenTableAndTextline,i=o?Object(B.j)(o):0,r=t.prevPack&&t.prevPack.viewPage;

            i&&(r&&r.isTable&&!r.page.lines[r.page.lines.length-1].isLastTable||(e.marginBefore=i,e.rect.offset(0,i)),e.lines[e.lines.length-1].isLastTable&&(e.marginAfter=i))
          }

          a!==e.rect.top&&e.renderInfo&&(e.renderInfo.moved=!0)
        }

      }

      , {

        key:"makePackToolkit",value:function() {

          var e=this.hostUpdater.updaterFactory,t=e.makeLayersPolicy(this),n=e.makeEmbedPolicy(this);

          return {

            packUpdater:this.makePackUpdater(),lanePolicy:new Ci(this),layersPolicy:t,embedPolicy:n
          }

        }

      }

      , {

        key:"makePackUpdater",value:function() {

          return new ln(this,this.hostUpdater.makeLinePolicies(this),[])
        }

      }

      , {

        key:"calcBodyRange",value:function(e,t) {

          var n=t.hostStatus.viewStatus,a=n.lastPage;

          if(a) {

            if(a.isFootnoteSep)return this.document.getSubDocRange(c.Footnote);

            if(a.isEndnoteSep)return this.document.getSubDocRange(c.Endnote);

            var o=this.packToolkit.lanePolicy.getFinalPackInHost(n.lastPage);

            if(o&&o.range&&o.range.pos) {

              var i=o.range.pos,r=this.document.getSubDocType(i);

              switch(r) {

                case c.Footnote:case c.Endnote:return this.document.getSubDocRange(r)
              }

            }

          }

          return this.document.concernRanges[0]
        }

      }

      , {

        key:"calcPageRange",value:function(e,t) {

          var n=t.dataStatus,a=t.hostStatus.viewStatus,o=0,i=this.packToolkit.lanePolicy.getFinalPackInHost(a.lastPage);

          if(i) {

            var r=i.range;

            if(a.lastPage.isFootnoteSep) {

              var s=t.dataStatus.document.getSubDocRange(c.Footnote);

              o=s.pos
            }

            else if(a.lastPage.isEndnoteSep) {

              var l=t.dataStatus.document.getSubDocRange(c.Endnote);

              o=l.pos
            }

            else o=r.pos+r.len
          }

          n.locate(o);

          var p=n.papx,u=this.hostUpdater.getTableLevel()+1;

          if(n.isEnterTable(u)) {

            var g=function() {

              t.isTable=!0;

              for(var e=t.tableData=Object(An.c)(n.document,n.pos,u),a=e.range,i=e.rows,r=i.findIndex((function(e) {

                return e.pos===n.pos
              }

              )),s=function() {

                var e=i[r],t=e.cells,n=!1;

                if(t.some((function(t,a) {

                  var o=Object(An.e)(t,a,e,i[r+1]);

                  if(o!=We.e.NONE&&o!=We.e.LAST)return n=!0
                }

                )),!n)return"break";

                ++r
              }

;

              r<i.length;

              ) {

                if("break"===s())break
              }

              var l=r<i.length?i[r].pos+i[r].len:a.pos+a.len;

              return {

                v:new d.k(o,l)
              }

            }

            ();

            if("object"===(void 0===g?"undefined":I()(g)))return g.v
          }

          var h=Math.min(p.pos+p.len,n.bodyRange.end);

          return new d.k(p.pos,h)
        }

      }

      , {

        key:"getUsableHeightOfPack",value:function(e) {

          return this.viewUpdater.getUsableHeightOfPage(e.viewPage)
        }

      }

      , {

        key:"pushNextPack",value:function(e,t) {

        }

      }

      , {

        key:"getFieldZonePolicies",value:function() {

          return[new mn,new Za,new Ea.a]
        }

      }

      , {

        key:"getFootnoteEndnotePolicies",value:function() {

          return this.footnoteEndnotePolicies||(this.footnoteEndnotePolicies=[new Ga.c,new Ga.a,new Ga.b]),this.footnoteEndnotePolicies
        }

      }

      , {

        key:"isPageBroken",value:function(e,t) {

          return t.dataStatus.pos===t.pageRange.pos+t.pageRange.len
        }

      }

      , {

        key:"isPageFinished",value:function(e,t) {

          return t.lastLine.isPackBroken||t.dataStatus.pos>=t.pageRange.pos+t.pageRange.len&&!e.calcBrokenInfo().brokenLines
        }

      }

      , {

        key:"isDataDone",value:function(e,t) {

          var n=this.mixin_DOCMobileHostAgent_isDataDone(e,t);

          if(n) {

            var a=this.document.getSubDocRange(c.MainText),o=t.bodyRange;

            o.pos+o.len<a.pos+a.len&&(t.lookaheadPosForPack=o.pos+o.len,this.hostUpdater.viewUpdater.maxUpdatedPos=o.pos+o.len)
          }

          return n
        }

      }

      , {

        key:"calcPackSize",value:function(e) {

          var t=0,n=0,a=e.lines;

          if(!a.length)return {

            height:t,width:n
          }

;

          var o=a[a.length-1];

          t=o.rect.bottom,t+=o.border.after_width||0,t+=o.after_space||0,o.isLastTable&&(t+=Li.k.SCROLLERHEIGHT);

          var i=0,r=Number.MIN_SAFE_INTEGER;

          return a.forEach((function(e) {

            i=Math.min(i,e.rect.left),r=Math.max(r,e.rect.right)
          }

          )), {

            height:t,width:n=Math.max(0,r-i)
          }

        }

      }

      , {

        key:"onPackBroken",value:function(e,t) {

          return U.c.Pass
        }

      }

      , {

        key:"onPackDone",value:function(e,t) {

          this.isPageFinished(e,t)||(t.isPageBroken=!0)
        }

      }

      ]),e
    }

    (),Bi=function() {

      function e(t,n) {

        r()(this,e),this.init(t,n)
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCWebPageAgent",base:Ii,methodName:"init"
          }

          , {

            baseName:"DOCWebPageAgent",base:Ii,methodName:"onLeavePack"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e,t) {

          this.mixin_DOCWebPageAgent_init(e,t)
        }

      }

      , {

        key:"onLeavePack",value:function(e,t) {

          this.mixin_DOCWebPageAgent_onLeavePack(e,t);

          var n=0;

          if(t.isTable) {

            var a=t.prevPack&&t.prevPack.viewPage;

            a&&a.isTable&&!a.page.lines[a.page.lines.length-1].isLastTable||(n=20)
          }

          e.marginBefore=e.marginAfter=0,n!==e.rect.top&&e.renderInfo&&(e.renderInfo.moved=!0),e.rect.offset(0,n-e.rect.top)
        }

      }

      ]),e
    }

    ();

    p.a.mix(Ii,Ti),p.a.mix(Bi,Ii);

    var Oi=n("4d3d"),Ri=B.j;

    function Mi(e,t) {

      var n=void 0,a=e.anchor,o=e.innerBoundary;

      if(!e.isSeparatorLine) {

        var i=e.rect?e.rect.size:e.size,r=i.width,s=i.height;

        if(a&&a.hasVaildEffectExtents()) {

          var l= {

            width:r,height:s
          }

          ,p=e.visualRotation,u=window.APP.data.doc;

          if(0!==p&&u&&u.settings.getCompatibilityMode()>12) {

            var c=O.a.initByOriginAndSize( {

              x:0,y:0
            }

            ,l);

            Object(Ze.b)(p,c),l.width=c.width,l.height=c.height
          }

          var g=a.effectExtents;

          l.width+=Object(B.j)(g.left+g.right),l.width>t&&(n=e.renderScale=t/l.width)
        }

        else if(o) {

          var h=o.width;

          h>t&&(n=e.renderScale=t/h)
        }

        void 0!==n&&(s*=n,r*=n,e.rect.updateBySize?e.rect.updateBySize(r,s):(e.rect.right=e.rect.left+r,e.rect.bottom=e.rect.top+s),e.size&&(e.size.width=r,e.size.height=s))
      }

    }

    var Ui=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"makeShapeCard",value:function(e,t,n,a,o,i) {

          var r=new Ge.a( {

            outer:a,viewPage:o,range: {

              begin:e.begin,end:e.end
            }

            ,coorSystem:i,anchor:e
          }

          );

          return r.subdoc_type=n.getSubDocType(e.begin),this.calcShapeCardRect(r,t),r.initTextbox(),r
        }

      }

      , {

        key:"calcShapeCardRect",value:function(e,t) {

          var n=e.anchor,a=t.data.shapeManager;

          e.size=a.getShapeInfo( {

            shapeTreeType:0,shapeId:e.id,data:t.data
          }

          ).rect.size;

          var o=e.drawingLayout,i=o?o.layoutRect:e.size,r=O.a.initByRawRect( {

            left:0,right:i.width,top:0,bottom:i.height
          }

          );

          e.setRect(r);

          var s=r.left-Ri(n.distanceLeft),l=r.top-Ri(n.distanceTop),p=r.right+Ri(n.distanceRight),u=r.bottom+Ri(n.distanceBottom);

          e.boundary= {

            left:s,top:l,right:p,bottom:u
          }

          ,e.size=r.size
        }

      }

      , {

        key:"resetShapeCard",value:function(e,t,n,a,o,i,r) {

          e.reset( {

            outer:o,viewPage:i,range: {

              begin:t.begin,end:t.end
            }

            ,coorSystem:r,anchor:t
          }

          ),e.coor_pos2view=null
        }

      }

      , {

        key:"makesureTextbox",value:function(t,n,a,o) {

          var i=arguments.length>4&&void 0!==arguments[4]&&arguments[4];

          if(t.isGroup&&e.updateShpaeTextbox(t,n,o),t.has_textbox)if(i)t.isMovingUp=!0,t.conflicting=!0,n.moveHost(o,t),n.updateTextBox(o,t),t.updater=n,delete t.isMovingUp,t.conflicting=!1;

          else {

            var r=e.calcTextBoxPackRect(t,o.document,a);

            t.textbox_page.rect=r,t.updater=n,n.pendingToHost(t.textbox_page,t),n.updateTextBox(o,t)
          }

        }

      }

      , {

        key:"updateShpaeTextbox",value:function(t,n,a) {

          t.isGroup?t.childShapes.forEach((function(t) {

            e.updateShpaeTextbox(t,n,a)
          }

          )):t.textbox_page&&(t.updater=n,t.updater.pendingToHost(t.textbox_page,t),t.updater.updateTextBox(a,t))
        }

      }

      , {

        key:"calcTextBoxPackRect",value:function(e,t,n) {

          var a=void 0,o=e.textbox_page.rect;

          a=O.a.initByRawRect(o);

          var i=e.textbox_page.textflow;

          if("L2R"===i.corX?a.updateByHeight(Number.MAX_SAFE_INTEGER):a.updateByWidth(Number.MAX_SAFE_INTEGER),!e.isWrapText)if("L2R"===i.corX) {

            var r=n.pageCoreRect.width;

            if(e.subdoc_type===c.MainText) {

              var s=t.sections.getSection(e.begin);

              if(s) {

                r=Number.MAX_SAFE_INTEGER;

                for(var l=s.getColumnsCount(),p=0;

                p<l;

                ++p) {

                  var u=s.getColumnItem(p).columnWidth;

                  r=Math.min(r,u)
                }

              }

            }

            a.updateByWidth(r)
          }

          else {

            var g=n.pageCoreRect.height;

            a.updateByHeight(g)
          }

          return a
        }

      }

      , {

        key:"scaleIntoPage",value:function(e,t) {

          return Mi(e,t)
        }

      }

      ]),e
    }

    (),Ai=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"makeEmbedCard",value:function(t,n,a,o) {

          var i= {

            begin:t.begin,end:t.end
          }

          ,r=n.data.doc,s=r.getSubDocType(t.begin),l=r.getEmbedDrawing(t.begin).shapeTreeType,p=Oi.a.getInstance(),u=new na.a( {

            range:i,anchor:t,subDocType:s,shapeTreeType:l,viewPage:a.viewPage,line:a
          }

          );

          u.size=p.getShapeInfo( {

            shapeTreeType:l,shapeId:u.id,data:n.data
          }

          ).rect.size;

          var c=u.drawingLayout,g=c?c.layoutRect:u.size;

          return u.setShapeSize(g),u.initTextbox(),u.has_textbox&&(u.updater=o.getTextboxUpdater(),u.updater.pendingToHost(u.textbox_page,u),u.updater.updateTextBox(n,u)),u.isGroup&&u.childShapes&&u.childShapes.forEach((function(t) {

            e.updateShapeTextbox(t,o,n)
          }

          )),u.updateInnerBoundary(),Mi(u,a.rect.right-a.textStart()),u.startFetchingImg(),u
        }

      }

      , {

        key:"updateShapeTextbox",value:function(t,n,a) {

          t.isGroup?t.childShapes.forEach((function(t) {

            e.updateShapeTextbox(t,n,a)
          }

          )):t.textbox_page&&(t.updater=n.getTextboxUpdater(),t.updater.pendingToHost(t.textbox_page,t),t.updater.updateTextBox(a,t))
        }

      }

      ]),e
    }

    (),Ei=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,null,[ {

        key:"isExclusiveEmbed",value:function(e) {

          return e.chpx.getPropVal("spacing")>=4096
        }

      }

      , {

        key:"makeEmbedCard",value:function(e,t,n,a) {

          var o=Ai.makeEmbedCard(e,t,n,a);

          return o.isExclusive=this.isExclusiveEmbed(t.glyphIterator.glyphGroup),o
        }

      }

      ]),e
    }

    (),Ni=function() {

      function e() {

        r()(this,e)
      }

      return l()(e,[ {

        key:"makeTextLinePolicy",value:function(e,t) {

          return new ki(e,t)
        }

      }

      , {

        key:"makeTableLinePolicy",value:function(e,t,n) {

          return new mi(e,t,n)
        }

      }

      , {

        key:"makeSnippetLinePolicy",value:function(e,t,n) {

          return new Uo(e,t,n)
        }

      }

      , {

        key:"makeTableAgent",value:function(e,t) {

          return new xi(e,t)
        }

      }

      , {

        key:"makeLayers",value:function(e) {

          return new Si(e)
        }

      }

      , {

        key:"makeLayersPolicy",value:function(e) {

          return new wi(e)
        }

      }

      , {

        key:"makeEmbedPolicy",value:function(e) {

          return new _i(e)
        }

      }

      , {

        key:"makePageAgent",value:function(e,t) {

          return window.APP.isMobileMode()?new Bi(e,t):new Ii(e,t)
        }

      }

      , {

        key:"getEmbedShapeFactory",value:function() {

          return window.APP.isMobileMode()?Ai:Ei
        }

      }

      , {

        key:"getShapeCardFactory",value:function() {

          return Ui
        }

      }

      ]),e
    }

    (),Fi=n("3ffc"),Hi=n("732d"),Di=function() {

      function e(t) {

        var n=this;

        r()(this,e),this.schedulerUpdateTask=function() {

          var e=window.APP.scheduler,t=e.PRIORITY,a=e.taskName.user_blocking_update,o=t.UserVisiblePriority,i=a;

          e.scheduleCallback(o, {

            callback:n.mixin_DOCViewUpdater_updateOnIdle.bind(n),name:i,interruptFn:n.interruptSchedulerFn,timeDecrease:!1
          }

          )
        }

        ,this.interruptSchedulerFn=function() {

          return!!window.APP.isPaginationMode()
        }

        ,this.view=null,this.init(t),this._typoHeight=0
      }

      return l()(e,null,[ {

        key:"mixin_bind_method_list",value:function() {

          return[ {

            baseName:"DOCViewUpdater",base:C,methodName:"init"
          }

          , {

            baseName:"DOCViewUpdater",base:C,methodName:"pushView"
          }

          , {

            baseName:"DOCViewUpdater",base:C,methodName:"clearAll"
          }

          , {

            baseName:"DOCViewUpdater",base:C,methodName:"onSettingsChanged"
          }

          , {

            baseName:"DOCViewUpdater",base:C,methodName:"updateOnIdle"
          }

          , {

            baseName:"DOCViewUpdater",base:C,methodName:"clearLayoutPage2Canvas"
          }

          , {

            baseName:"DOCViewUpdater",base:C,methodName:"checkUpdatePage"
          }

          ]
        }

      }

      ]),l()(e,[ {

        key:"init",value:function(e) {

          this.mixin_DOCViewUpdater_init(e),this.updaterFactory=new Ni,this.pageFactory=new gi(e,this),this.mobilePageUpdater=new vi(this),this.commentUpdater=new ea(e),this.stylePreviewUpdater=new ai(e),this.isMobile=!0,this.pageUpdaters=[this.mobilePageUpdater]
        }

      }

      , {

        key:"clearAll",value:function(e) {

          this.mixin_DOCViewUpdater_clearAll(e),this.dropPages(this.view, {

            from:0,to:this.view.layout_pages.length
          }

          ),this.commentUpdater.clearAll()
        }

      }

      , {

        key:"pushView",value:function(e) {

          var t=Math.max(100,document.body.cacheDOMAttr.clientHeight);

          this.mixin_DOCViewUpdater_pushView(),this.typoDisablePageBreak=!1,this.typoDisableTableBreak=!1;

          var n=window.APP.workspace.canvasHandler.getRenderPage(),a=t;

          e&&(n=e.viewport||n,a=e.step||a,this.typoDisablePageBreak=!!e.disablePageBreak,this.typoDisableTableBreak=!!e.disableTableBreak),this.typoHeight=n.bottom,this.typoStep=a
        }

      }

      , {

        key:"updateBackgroundShape",value:function() {

          var e=this.view,t=(window.APP.data.doc.settings.getDispBkShapeSaved()||window.APP.editor&&window.APP.editor.viewSettings&&window.APP.editor.viewSettings.getBackGroundSettings())&&window.APP.data.doc.layer.getBackgroundShape();

          if(t&&t.private&&t.private.fill)if(window.APP.drawingTools) {

            var n=e.width,a=this.typoStep,i=window.APP.drawingTools,r=o()( {

            }

            ,t.private);

            if(r.transform2D= {

              width:i.Px2Emu(n),height:i.Px2Emu(a),rotation:0,x:0,y:0,horizontalFlipped:!1,verticalFlipped:!1
            }

            ,r.geometry2D=o()( {

            }

            ,r.geometry2D),0===r.geometry2D.coordWidth&&(r.geometry2D.coordWidth=21600),0===r.geometry2D.coordHeight&&(r.geometry2D.coordHeight=21600),r.flags= {

            }

            ,r.isVml=!0,window.APP.isWebMode()&&window.APP.workspace.isEyeProtectMode()) {

              var s=Object(Hi.a)(t.private.fill);

              s.color&&"#ffffffff"==s.color.toRGB&&(s.color.toRGB="#FFCFE8CC"),r.fill=s
            }

            e.backgroundShape=new Fi.a(i.createShape(r)),e.backgroundShape.startFetchingImg();

            var l=O.a.initByOriginAndSize( {

              x:0,y:0
            }

            , {

              width:n,height:a
            }

            );

            e.backgroundShape.rect=l
          }

          else window.APP.initDrawing([ {

            pos:0,len:window.APP.data.doc.getMainTextLength()
          }

          ],null)
        }

      }

      , {

        key:"updateUntil",value:function(e,t) {

          this.pushView(t);

          var n=!1,a=!1,o=this.view,i=null,r=t.updatePages,s=t.idle;

          for(r.updatedPages=r.updatedPages||[],this.updateBackgroundShape();

          !e(this,r);

          )n||(a=Date.now(),n=!0,i=this.makeViewStatus(r.updatingPage)),console.log("updatingIndex ",r.updatingPage,"\n            "+(s?"🤣 scheduling ":"")+" from: "+r.from+" to: "+r.to),this.jumpTo(o,i,r),this.pushUpdatingPage(o,i,r),this.linkPage(o,i),this.updatePage(o,i),this.pageDone(o,i,r),r.updatedPages.push(r.updatingPage);

          if(n&&this.finished(i.updatingIndex+1,!1)) {

            var l=i.updatingIndex+1;

            o.layout_pages.length-l>0&&this.dropPages(o, {

              from:l,to:o.layout_pages.length
            }

            ),this.view.onAllPageDone()
          }

          return n&&(this.updateView(o,i,r.updatedPages),this.freeViewStatus(i),a=Date.now()-a,console.log("updateUntil elapse ",a," ms"),Wo.c.addCost("typoCost",a)),r
        }

      }

      , {

        key:"jumpTo",value:function(e,t,n) {

          var a=n.updatingPage;

          a>0&&e.layout_pages[a-1].isPageBroken&&(a-=1),t.lastPage=a>0?this.view.layout_pages[a-1]:null,t.updatingIndex=a,n.updatingPage=a,t.startIndex=Math.min(t.startIndex,a),t.sectionInfo||(t.sectionInfo=this.getSectionInfoAt(0))
        }

      }

      , {

        key:"checkUpdatePage",value:function(e) {

          if(e.isEndnoteSep||e.isFootnoteSep) {

            var t=e.view.layout_pages,n=t.indexOf(e);

            if(n>0) {

              var a=t[n-1].getMainRange();

              if(a) {

                var o=this.data.doc.getSubDocRange(this.data.doc.getSubDocType(a.pos));

                if(a.pos+a.len<o.pos+o.len)return!0
              }

            }

          }

          return!!this.mixin_DOCViewUpdater_checkUpdatePage(e)||(e.isPageBroken||e.rectDirty)
        }

      }

      , {

        key:"pushUpdatingPage",value:function(e,t,n) {

          var a=this.mobilePageUpdater,o=e.layout_pages,i=t.updatingIndex,r=o.slice(i).findIndex((function(n) {

            return a.usablePendingPage(e,t,n)
          }

          ));

          r>0&&(t.dropCount=r,this.dropPages(e, {

            from:i,to:i+r
          }

          ),this.view.updateLayoutIndex(i)),t.updatingPage=e.layout_pages[i];

          var s=i>0?e.layout_pages[i-1]:null;

          if(s&&!s.isFootnoteSep&&!s.isEndnoteSep) {

            var l=this.document.getSubDocRange(c.MainText),p=this.document.getSubDocRange(c.Footnote),u=this.mobilePageUpdater.settledPos(s);

            u===l.pos+l.len?(p.len?this.pushFootEndNoteSepPage(e,t,!0,n):this.pushFootEndNoteSepPage(e,t,!1,n),++i):u===p.pos+p.len&&(this.pushFootEndNoteSepPage(e,t,!1,n),++i)
          }

          a.reuseUpdatingPage(e,t)||(t.reMakeUpdatingPage=!0,o.splice(i,0,this.pageFactory.makePage(t)),this.view.updateLayoutIndex(i)),n.updatingPage=i,t.updatingPage=e.layout_pages[i]
        }

      }

      , {

        key:"linkPage",value:function(e,t) {

          var n=t.updatingPage,a=t.updatingIndex,o=this.view.heightAt(a);

          n.layout_index=a,n.outer_rect.updateByOrigin(null,o),Object.assign(n,t.sectionInfo)
        }

      }

      , {

        key:"updatePage",value:function(e,t) {

          var n=t.updatingPage,a=this.mobilePageUpdater;

          a.pushPage(n,t),a.updatePage(n,t)&&n.onModify(),a.cleanPage(n,t)
        }

      }

      , {

        key:"pushFootEndNoteSepPage",value:function(e,t,n,a) {

          var o=this.view.heightAt(a.updatingPage);

          if(t.updatingPage) {

            if(t.updatingPage.isFootnoteSep&&n)return++t.updatingIndex,this.increaseUpdatePages(a),t.updatingPage.outer_rect.updateByOrigin(null,o),t.updatingPage.onOffsetYTo(o),t.lastPage=t.updatingPage,void(t.updatingPage=e.layout_pages[t.updatingIndex]);

            if(t.updatingPage.isEndnoteSep&&!n)return++t.updatingIndex,this.increaseUpdatePages(a),t.updatingPage.outer_rect.updateByOrigin(null,o),t.updatingPage.onOffsetYTo(o),t.lastPage=t.updatingPage,void(t.updatingPage=e.layout_pages[t.updatingIndex])
          }

          var i=this.pageFactory.makePage(t),r=Ba.b;

          n?(i.isFootnoteSep=!0,this.isAllFootnoteRefIsRevisionHiddle()&&(r=0)):(i.isEndnoteSep=!0,this.isAllEndnoteRefIsRevisionHiddle()&&(r=0)),i.outer_rect.updateByHeight(r),i.outer_rect.updateByOrigin(null,o),e.layout_pages.splice(a.updatingPage,0,i),this.view.updateLayoutIndex(a.updatingPage),t.updatingIndex++,a.updatingPage++,t.lastPage=i,t.updatingPage=e.layout_pages[t.updatingIndex]
        }

      }

      , {

        key:"_updateSepPage",value:function(e,t) {

          e.rect.bottom!==t.rect.top&&(t.rect.updateByOrigin(null,e.rect.bottom),t.onOffsetYTo(e.rect.bottom));

          var n=Ba.b;

          t.isFootnoteSep?this.isAllFootnoteRefIsRevisionHiddle()&&(n=0):this.isAllEndnoteRefIsRevisionHiddle()&&(n=0),n!==t.rect.height&&(t.rect.updateByHeight(n),t.onDel())
        }

      }

      , {

        key:"pageDone",value:function(e,t,n) {

          var a=t.updatingIndex,i=t.updatingPage;

          if(delete i.startLineNumbering,delete i.nextLineNumbering,!i.page) {

            var r=(new Error).stack;

            return console.error("为什么会进来这里， index: "+a+", pagecount: "+e.pageCount+", stack: \n"+r),this.dropPages(e, {

              from:0,to:e.layout_pages.length
            }

            ),void window.APP.api.queryInit()
          }

          if(!i.isTable&&i._prevTable) {

            var s=i._prevTable;

            this.mobilePageUpdater.updateLastTable(s,t),s.onModify(),delete s._nextTable,delete i._prevTable,i.rect.offset(0,s.rect.bottom-i.rect.top)
          }

          var l=!1;

          !i.isTable||!i._nextTable&&i.page.lines[i.page.lines.length-1].isLastTable||(l=!0),e.composeProcessLayout(i);

          var p=this.data.doc,u=p.getSubDocRange(c.MainText),g=p.getSubDocRange(c.Footnote),h=p.getSubDocRange(c.Endnote),d=e.layout_pages[a+1];

          i.rectDirty=!1;

          for(var y=a+1;

          y<e.layout_pages.length;

          ++y) {

            var f=e.layout_pages[y],v=this.mobilePageUpdater.settledPos(i),k=this.mobilePageUpdater.pendingPos(f);

            if(f.isFootnoteSep&&g.len) {

              if(v===u.pos+u.len) {

                n.updatedPages.push(y),this._updateSepPage(i,f),i=f;

                continue
              }

              break
            }

            if(f.isEndnoteSep&&h.len) {

              if(v===g.pos+g.len) {

                n.updatedPages.push(y),this._updateSepPage(i,f),i=f;

                continue
              }

              if(v===u.pos+u.len&&0===g.len) {

                n.updatedPages.push(y),this._updateSepPage(i,f),i=f;

                continue
              }

              break
            }

            if(i.isFootnoteSep) {

              if(k!==g.pos||f.pagePendings.length||i.rect.bottom!==f.rect.top)break;

              n.updatedPages.push(y),i=f
            }

            else if(i.isEndnoteSep) {

              if(k!==h.pos||f.pagePendings.length||i.rect.bottom!==f.rect.top)break;

              n.updatedPages.push(y),i=f
            }

            else {

              if(!this.mobilePageUpdater.compatWithNextPage(i,f)||l&&f.isTable&&!f._nextTable) {

                l&&f.isTable&&!f._nextTable&&f.comments&&(f.comments.expired=!0);

                break
              }

              i.isTable&&f.isTable&&!i._nextTable&&!i.page.lines[i.page.lines.length-1].isLastTable&&(i._nextTable=f,f._prevTable=i,i._prevTable||(i._drawingOffset=o()( {

              }

              ,f._drawingOffset))),i=f
            }

          }

          !d||d.isFootnoteSep||d.isEndnoteSep||this.mobilePageUpdater.compatWithNextPage(i,d)||this.mobilePageUpdater.rectDirty(d);

          var m=Math.max(this.view.heightAt(this.view.pageCount),i.rect.bottom);

          this.view.height=m+(this.view.paddingBottom||this.view.verticalPadding),this.view.orgPageHeight&&(this.view.height=Math.max(this.view.orgPageHeight,this.view.height)),m>=this.typoHeight&&(this.typoHeight=m+this.typoStep)
        }

      }

      , {

        key:"increaseUpdatePages",value:function(e) {

          e.to++,e.updatedPages.push(e.updatingPage),e.updatingPage++
        }

      }

      , {

        key:"updateView",value:function(e,t,n) {

          e.outer_rects_is_dirty=!0,e.onUpdated( {

            dropCount:t.dropCount||0,from:t.updatingIndex
          }

          ,n)
        }

      }

      , {

        key:"prepareIdle",value:function() {

        }

      }

      , {

        key:"selectPageUpdater",value:function(e) {

          return this.mobilePageUpdater
        }

      }

      , {

        key:"freeLayoutPage",value:function(e) {

          this.mobilePageUpdater.killPage(e),this.pageFactory.freePage(e)
        }

      }

      , {

        key:"dropPages",value:function(e,t) {

          var n=this,a=t.from,o=t.to;

          "number"!=typeof o&&(o=a+1);

          var i=this.pageFactory,r=e.layout_pages;

          r.slice(a,o).forEach((function(e) {

            n.mobilePageUpdater.killPage(e)
          }

          ));

          var s=r.splice(a,o-a);

          s.forEach((function(e) {

            e._prevTable&&(e._prevTable._nextTable=e._nextTable,e._prevTable.tableWidth&&e._prevTable.width<e._prevTable.tableWidth.width&&(e._prevTable.tableWidth.expired=!0)),e._nextTable&&(e._nextTable._prevTable=e._prevTable),delete e._prevTable,delete e._nextTable,e.onDel(),i.freePage(e)
          }

          ))
        }

      }

      , {

        key:"finished",value:function(e) {

          var t=!(arguments.length>1&&void 0!==arguments[1])||arguments[1];

          return this.mobilePageUpdater.finished(e,t)
        }

      }

      , {

        key:"updateViewport",value:function() {

          var e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:window.APP.viewUIL.getTypoUpdateRect(),t=this,n=arguments.length>1&&void 0!==arguments[1]?arguments[1]: {

          }

          ,a=arguments[2],i=a||this.view.getPageByView(e);

          if(!i)return {

            hasUpdate:!1
          }

;

          var r=this.updateUntil((function(a,i) {

            var r=a.goodPages(o()( {

            }

            ,n, {

              updatePages:i
            }

            ));

            return t.finished()||t.view.getPageByView(e)?r:(i.to++,i.updatingPage++,!1)
          }

          ),o()( {

          }

          ,n, {

            viewport:e,updatePages:i
          }

          )),s=!!(r.updatedPages&&r.updatedPages.length>0);

          this.view.updateComponent(s, {

          }

          );

          var l=this.view.getPageByView(e);

          return l&&i.to!==l.to&&(l.updatedPages=i.updatedPages||[],this.updateViewport(e,n,l)), {

            hasUpdate:s,updatedPages:r.updatedPages
          }

        }

      }

      , {

        key:"updateToPosition",value:function(e,t) {

          var n=this,a=window.APP.workspace.canvasHandler.getRenderPage(),i=this.view.getPageByView(a);

          if(i) {

            var r=this.updateUntil((function(t,n) {

              return t.goodPages( {

                updatePages:n
              }

              )&&t.goodPosition(e, {

                updatePages:n
              }

              )
            }

            ),o()( {

            }

            ,t, {

              viewport:a,updatePages:i
            }

            )),s=!!(r.updatedPages&&r.updatedPages.length>0);

            this.view.updateComponent(s, {

              pos:e
            }

            );

            var l=this.view.getPageByView(a);

            return l&&i.to!==l.to&&(l.updatedPages=i.updatedPages||[],this.updateViewport(a,t,l)),r.updatedPages.forEach((function(e) {

              var t=n.view.layout_pages[e],o=t.rect;

              t.svgNode&&!n.view._intersects(o.top,o.bottom,a.top,a.bottom)&&t.onDel()
            }

            )), {

              hasUpdate:s,updatedPages:r.updatedPages
            }

          }

        }

      }

      , {

        key:"updateOnCondition",value:function(e) {

          var t=arguments.length>1&&void 0!==arguments[1]?arguments[1]: {

          }

;

          if("function"!=typeof e)return!1;

          var n=t.context.viewport,a=this.view.getPageByView(n);

          if(a) {

            t.context.updatePages=a;

            var i=this.updateUntil((function(n) {

              return n.goodPages(o()( {

              }

              ,t, {

                updatePages:t.context.updatePages
              }

              ))&&e(n)
            }

            ),t.context);

            return this.view.updateComponent(i,t),i
          }

        }

      }

      , {

        key:"goodViewport",value:function(e) {

          var t=this.view.getPageByView(e);

          if(t)return this.updateByPages(t)
        }

      }

      , {

        key:"updatePages",value:function(e,t) {

          var n=this.updateUntil((function(e,t) {

            return e.goodPages( {

              updatePages:t
            }

            )
          }

          ),o()( {

          }

          ,t, {

            updatePages:e
          }

          )),a=!!(n.updatedPages&&n.updatedPages.length>0);

          return this.view.updateComponent(a, {

            pageNo:Math.min(e.to,this.view.pageCount-1)
          }

          ), {

            hasUpdate:a,updatedPages:n.updatedPages
          }

        }

      }

      , {

        key:"invalidateView",value:function(e,t) {

          var n=t|| {

            pos:0,len:this.document.getTextSize()
          }

;

          this.pendingByOutdatedRange( {

            begin:n.pos,end:n.pos+n.len,lines:[]
          }

          )
        }

      }

      , {

        key:"guessOutdatedTableOnBeforeInsert",value:function(e) {

          var t=e.begin,n=e.end,a=!1,o=null,i=null,r=null,s=this.view;

          return s.tableLineRanges.forEachHintInRange(t,n,(function(t) {

            (i=t._node.line).obsoleted=x.All,d.b.calcBoundary(e,t),e.outdatedTable=!0,e.lines.push(i),r&&(e.lines.push(r),e.end=r.range.end),a=!0
          }

          ),(function(e,n) {

            if(i=n._node.line,o=i.viewPage.page,n.begin===t&&n._node.line.tablecells[0].merge_type>1)return!0;

            if(n.end===t&&o.lines[o.lines.length-1]===i) {

              var a=s.layout_pages[i.viewPage.layout_index+1];

              return a&&(r=a.page.lines[0]),!0
            }

          }

          )),a
        }

      }

      , {

        key:"onInsertText",value:function(e,t,n,a,o,i,r) {

          if(this.data.glyphpool.onInsertText(e,t,n,a),this.lookaheads.expand(t,n.length),this.view.textLineRanges.expand(t,n.length),this.view.tableLineRanges.expand(t,n.length),this.view.embedShapeRanges.expand(t,n.length),this.view.shapeCardRanges.expand(t,n.length),this.view.commentsRanges.expand(t,n.length),this.view.mathCache&&this.view.mathCache.onInsertText(e,t,n,a),r) {

            var s=this.data.doc.textStream.getPapx(t),l=this.view.commentsRanges.findNodeEqualRange(s.pos,s.pos);

            l&&(this.view.commentsRanges.detachNode(l),l.reset(t+n.length),this.view.commentsRanges.attachNode(l))
          }

        }

      }

      , {

        key:"onDeleteText",value:function(e,t,n) {

          this.data.glyphpool.onDeleteText(e,t,n),this.lookaheads.remove(t,n.length),this.view.textLineRanges.remove(t,n.length),this.view.tableLineRanges.remove(t,n.length),this.view.embedShapeRanges.remove(t,n.length),this.view.shapeCardRanges.remove(t,n.length),this.view.mathCache&&this.view.mathCache.onDeleteText(e,t,n),this.view.commentsRanges.detachNodes(t,t+n.length,d.b.intersectTest).nodes.forEach((function(e) {

            t<=e.pos&&e.pos<=t+n.length&&fi.freeComments(e)
          }

          )),this.view.commentsRanges.remove(t,n.length)
        }

      }

      , {

        key:"onCommentPreview",value:function(e) {

          var t=this.view.locateViewPage(e);

          t&&this.mobilePageUpdater.pendingToComment(t, {

            expired:!0
          }

          )
        }

      }

      , {

        key:"onCommentHeight",value:function(e,t) {

          var n=t,a=this.view.comments[e];

          a&&(0===n&&(n=1),n!==a.comments.height&&this.mobilePageUpdater.pendingToComment(a, {

            height:n
          }

          ))
        }

      }

      , {

        key:"onTitleHeightChange",value:function() {

          this.invalidateView(null, {

            pos:0,len:1
          }

          )
        }

      }

      , {

        key:"getUsableHeightOfPage",value:function(e) {

          if(e.isTable) {

            if(this.typoDisableTableBreak)return Number.MAX_SAFE_INTEGER
          }

          else if(this.typoDisablePageBreak)return Number.MAX_SAFE_INTEGER;

          return this.typoHeight-e.rect.top
        }

      }

      , {

        key:"onSettingsChanged",value:function() {

          this.mixin_DOCViewUpdater_onSettingsChanged(),this.invalidateView()
        }

      }

      , {

        key:"isAllFootnoteRefIsRevisionHiddle",value:function() {

          var e=this.data.doc,t=!1;

          return e.footnotes.rangeClass.mapInRange(0,e.getMainTextLength(),(function(e) {

            e._node.isRevisionHidden||(t=!0)
          }

          ),d.b.strictIntersectTest),!t
        }

      }

      , {

        key:"isAllEndnoteRefIsRevisionHiddle",value:function() {

          var e=this.data.doc,t=!1;

          return e.endnotes.rangeClass.mapInRange(0,e.getMainTextLength(),(function(e) {

            e._node.isRevisionHidden||(t=!0)
          }

          ),d.b.strictIntersectTest),!t
        }

      }

      , {

        key:"inValidFootendnotePage",value:function(e) {

          var t=this.view.layout_pages[e-1].page;

          return!(t.footnotes||t.endnotes)&&!t.range
        }

      }

      , {

        key:"typoHeight",get:function() {

          return this._typoHeight
        }

        ,set:function(e) {

          this._typoHeight=e
        }

      }

      ]),e
    }

    (),Wi=Di;

    p.a.mix(Di,C);

    var ji=function() {

      switch(window.APP.typoMode) {

        case pn.a.MODE_PC:case pn.a.MODE_PAGINATION:return ii;

        case pn.a.MODE_MOBILE:case pn.a.MODE_WEB:return Wi;

        default:return null
      }

    }

  }

  ,b729:function(e) {

    e.exports=JSON.parse('{"file":"https://www.kdocs.cn/l/capyaZnJtTj2","file_id":"100143758513","layout_pages":[{"section":{"pos":737},"isSecFirstPage":true,"pageNum":1,"mainpages":[{"lines":[{"range":{"pos":0,"len":4},"layoutType":3},{"range":{"pos":4,"len":6},"layoutType":3},{"range":{"pos":10,"len":36},"layoutType":3},{"range":{"pos":46,"len":5},"layoutType":3},{"range":{"pos":51,"len":1},"layoutType":3},{"range":{"pos":52,"len":1},"layoutType":3},{"range":{"pos":53,"len":1},"layoutType":3},{"range":{"pos":54,"len":1},"layoutType":3},{"range":{"pos":55,"len":1},"layoutType":3},{"range":{"pos":56,"len":1},"layoutType":3},{"range":{"pos":57,"len":1},"layoutType":3},{"range":{"pos":58,"len":12},"layoutType":3},{"range":{"pos":70,"len":1},"layoutType":3},{"range":{"pos":71,"len":1},"layoutType":3},{"range":{"pos":72,"len":1},"layoutType":3},{"range":{"pos":73,"len":1},"layoutType":3},{"range":{"pos":74,"len":9},"layoutType":3},{"range":{"pos":83,"len":10},"layoutType":3},{"range":{"pos":93,"len":10},"layoutType":3},{"range":{"pos":103,"len":1},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":2,"mainpages":[{"lines":[{"range":{"pos":104,"len":10},"layoutType":3},{"range":{"pos":114,"len":1},"layoutType":3},{"range":{"pos":115,"len":1},"layoutType":3},{"range":{"pos":116,"len":11},"layoutType":3},{"range":{"pos":127,"len":1},"layoutType":3},{"range":{"pos":128,"len":10},"layoutType":3},{"range":{"pos":138,"len":1},"layoutType":3},{"range":{"pos":139,"len":11},"layoutType":3},{"range":{"pos":150,"len":1},"layoutType":3},{"range":{"pos":151,"len":1},"layoutType":3},{"range":{"pos":152,"len":1},"layoutType":3},{"range":{"pos":153,"len":7},"layoutType":3},{"range":{"pos":160,"len":1},"layoutType":3},{"range":{"pos":161,"len":1},"layoutType":3},{"range":{"pos":162,"len":2},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":3,"mainpages":[{"lines":[{"range":{"pos":164,"len":4},"layoutType":3},{"range":{"pos":168,"len":6},"layoutType":3},{"range":{"pos":174,"len":5},"layoutType":3},{"range":{"pos":179,"len":3},"layoutType":3},{"range":{"pos":182,"len":10},"layoutType":3},{"range":{"pos":192,"len":6},"layoutType":3},{"range":{"pos":198,"len":2},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":4,"mainpages":[{"lines":[{"range":{"pos":200,"len":2},"layoutType":3},{"range":{"pos":202,"len":2},"layoutType":3},{"range":{"pos":204,"len":2},"layoutType":3},{"range":{"pos":206,"len":2},"layoutType":3},{"range":{"pos":208,"len":2},"layoutType":3},{"range":{"pos":210,"len":2},"layoutType":3},{"range":{"pos":212,"len":2},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":5,"mainpages":[{"lines":[{"range":{"pos":214,"len":2},"layoutType":3},{"range":{"pos":216,"len":2},"layoutType":3},{"range":{"pos":218,"len":2},"layoutType":3},{"range":{"pos":220,"len":2},"layoutType":3},{"range":{"pos":222,"len":2},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":6,"mainpages":[{"lines":[{"range":{"pos":224,"len":2},"layoutType":3},{"range":{"pos":226,"len":2},"layoutType":3},{"range":{"pos":228,"len":2},"layoutType":3},{"range":{"pos":230,"len":2},"layoutType":3},{"range":{"pos":232,"len":2},"layoutType":3},{"range":{"pos":234,"len":2},"layoutType":3},{"range":{"pos":236,"len":2},"layoutType":3},{"range":{"pos":238,"len":2},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":7,"mainpages":[{"lines":[{"range":{"pos":240,"len":2},"layoutType":3},{"range":{"pos":242,"len":2},"layoutType":3},{"range":{"pos":244,"len":2},"layoutType":3},{"range":{"pos":246,"len":2},"layoutType":3},{"range":{"pos":248,"len":2},"layoutType":3},{"range":{"pos":250,"len":2},"layoutType":3},{"range":{"pos":252,"len":2},"layoutType":3},{"range":{"pos":254,"len":2},"layoutType":3},{"range":{"pos":256,"len":2},"layoutType":3},{"range":{"pos":258,"len":2},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":8,"mainpages":[{"lines":[{"range":{"pos":260,"len":2},"layoutType":3},{"range":{"pos":262,"len":2},"layoutType":3},{"range":{"pos":264,"len":2},"layoutType":3},{"range":{"pos":266,"len":2},"layoutType":3},{"range":{"pos":268,"len":2},"layoutType":3},{"range":{"pos":270,"len":2},"layoutType":3},{"range":{"pos":272,"len":2},"layoutType":3},{"range":{"pos":274,"len":2},"layoutType":3},{"range":{"pos":276,"len":2},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":9,"mainpages":[{"lines":[{"range":{"pos":278,"len":10},"layoutType":3},{"range":{"pos":288,"len":2},"layoutType":3},{"range":{"pos":290,"len":2},"layoutType":3},{"range":{"pos":292,"len":8},"layoutType":3},{"range":{"pos":300,"len":2},"layoutType":3},{"range":{"pos":302,"len":2},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":10,"mainpages":[{"lines":[{"range":{"pos":304,"len":2},"layoutType":3},{"range":{"pos":306,"len":2},"layoutType":3},{"range":{"pos":308,"len":2},"layoutType":3},{"range":{"pos":310,"len":2},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":11,"mainpages":[{"lines":[{"range":{"pos":312,"len":8},"layoutType":3},{"range":{"pos":320,"len":2},"layoutType":3},{"range":{"pos":322,"len":2},"layoutType":3},{"range":{"pos":324,"len":2},"layoutType":3},{"range":{"pos":326,"len":2},"layoutType":3},{"range":{"pos":328,"len":2},"layoutType":3},{"range":{"pos":330,"len":2},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":12,"mainpages":[{"lines":[{"range":{"pos":332,"len":2},"layoutType":3},{"range":{"pos":334,"len":2},"layoutType":3},{"range":{"pos":336,"len":2},"layoutType":3},{"range":{"pos":338,"len":1},"layoutType":3},{"range":{"pos":339,"len":1},"layoutType":3},{"range":{"pos":340,"len":3},"layoutType":3},{"range":{"pos":343,"len":5},"layoutType":3},{"range":{"pos":348,"len":7},"layoutType":3},{"range":{"pos":355,"len":27},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":13,"mainpages":[{"lines":[{"range":{"pos":382,"len":7},"layoutType":3},{"range":{"pos":389,"len":25},"layoutType":3},{"range":{"pos":414,"len":7},"layoutType":3},{"range":{"pos":421,"len":3},"layoutType":3},{"range":{"pos":424,"len":9},"layoutType":3},{"range":{"pos":433,"len":27},"layoutType":3},{"range":{"pos":460,"len":1},"layoutType":3},{"range":{"pos":461,"len":26},"layoutType":3},{"range":{"pos":487,"len":33},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":14,"mainpages":[{"lines":[{"range":{"pos":520,"len":15},"layoutType":3},{"range":{"pos":535,"len":20},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":15,"mainpages":[{"lines":[{"range":{"pos":555,"len":22},"layoutType":3},{"range":{"pos":577,"len":6},"layoutType":3},{"range":{"pos":583,"len":5},"layoutType":3},{"range":{"pos":588,"len":5},"layoutType":3},{"range":{"pos":593,"len":5},"layoutType":3},{"range":{"pos":598,"len":6},"layoutType":3},{"range":{"pos":604,"len":6},"layoutType":3},{"range":{"pos":610,"len":5},"layoutType":3},{"range":{"pos":615,"len":5},"layoutType":3},{"range":{"pos":620,"len":6},"layoutType":3},{"range":{"pos":626,"len":8},"layoutType":3},{"range":{"pos":634,"len":5},"layoutType":3},{"range":{"pos":639,"len":4},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":16,"mainpages":[{"lines":[{"range":{"pos":643,"len":6},"layoutType":3},{"range":{"pos":649,"len":1},"layoutType":3},{"range":{"pos":650,"len":1},"layoutType":3},{"range":{"pos":651,"len":4},"layoutType":3},{"range":{"pos":655,"len":2},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":17,"mainpages":[{"lines":[{"range":{"pos":657,"len":9},"layoutType":3},{"range":{"pos":666,"len":14},"layoutType":3},{"range":{"pos":680,"len":3},"layoutType":3},{"range":{"pos":683,"len":2},"layoutType":3},{"range":{"pos":685,"len":4},"layoutType":3},{"range":{"pos":689,"len":2},"layoutType":3},{"range":{"pos":691,"len":4},"layoutType":3},{"range":{"pos":695,"len":2},"layoutType":3},{"range":{"pos":697,"len":1},"layoutType":3},{"range":{"pos":698,"len":13},"layoutType":3},{"range":{"pos":711,"len":4},"layoutType":3},{"range":{"pos":715,"len":2},"layoutType":3},{"range":{"pos":717,"len":4},"layoutType":3},{"range":{"pos":721,"len":2},"layoutType":3},{"range":{"pos":723,"len":1},"layoutType":3}]}]},{"section":{"pos":737},"isSecFirstPage":false,"pageNum":18,"mainpages":[{"lines":[{"range":{"pos":724,"len":7},"layoutType":3},{"range":{"pos":731,"len":7},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":true,"pageNum":19,"mainpages":[{"lines":[{"range":{"pos":738,"len":1},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":18,"mainpages":[{"lines":[{"range":{"pos":739,"len":18},"layoutType":3},{"range":{"pos":757,"len":10},"layoutType":3},{"range":{"pos":767,"len":23},"layoutType":3},{"range":{"pos":790,"len":30},"layoutType":3},{"range":{"pos":820,"len":7},"layoutType":3},{"range":{"pos":827,"len":9},"layoutType":3},{"range":{"pos":836,"len":11},"layoutType":3},{"range":{"pos":847,"len":12},"layoutType":3},{"range":{"pos":859,"len":12},"layoutType":3},{"range":{"pos":871,"len":24},"layoutType":3},{"range":{"pos":895,"len":8},"layoutType":3},{"range":{"pos":903,"len":8},"layoutType":3},{"range":{"pos":911,"len":3},"layoutType":3},{"range":{"pos":914,"len":3},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":19,"mainpages":[{"lines":[{"range":{"pos":917,"len":18},"layoutType":3},{"range":{"pos":935,"len":23},"layoutType":3},{"range":{"pos":958,"len":9},"layoutType":3},{"range":{"pos":967,"len":13},"layoutType":3},{"range":{"pos":980,"len":11},"layoutType":3},{"range":{"pos":991,"len":6},"layoutType":3},{"range":{"pos":997,"len":2},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":20,"mainpages":[{"lines":[{"range":{"pos":999,"len":5},"layoutType":3},{"range":{"pos":1004,"len":2},"layoutType":3},{"range":{"pos":1006,"len":9},"layoutType":3},{"range":{"pos":1015,"len":2},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":21,"mainpages":[{"lines":[{"range":{"pos":1017,"len":6},"layoutType":3},{"range":{"pos":1023,"len":2},"layoutType":3},{"range":{"pos":1025,"len":6},"layoutType":3},{"range":{"pos":1031,"len":2},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":22,"mainpages":[{"lines":[{"range":{"pos":1033,"len":5},"layoutType":3},{"range":{"pos":1038,"len":2},"layoutType":3},{"range":{"pos":1040,"len":9},"layoutType":3},{"range":{"pos":1049,"len":2},"layoutType":3},{"range":{"pos":1051,"len":1},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":23,"mainpages":[{"lines":[{"range":{"pos":1052,"len":7},"layoutType":3},{"range":{"pos":1059,"len":2},"layoutType":3},{"range":{"pos":1061,"len":5},"layoutType":3},{"range":{"pos":1066,"len":2},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":24,"mainpages":[{"lines":[{"range":{"pos":1068,"len":5},"layoutType":3},{"range":{"pos":1073,"len":2},"layoutType":3},{"range":{"pos":1075,"len":5},"layoutType":3},{"range":{"pos":1080,"len":2},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":25,"mainpages":[{"lines":[{"range":{"pos":1082,"len":5},"layoutType":3},{"range":{"pos":1087,"len":2},"layoutType":3},{"range":{"pos":1089,"len":5},"layoutType":3},{"range":{"pos":1094,"len":2},"layoutType":3},{"range":{"pos":1096,"len":1},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":26,"mainpages":[{"lines":[{"range":{"pos":1097,"len":6},"layoutType":3},{"range":{"pos":1103,"len":2},"layoutType":3},{"range":{"pos":1105,"len":1},"layoutType":3},{"range":{"pos":1106,"len":5},"layoutType":3},{"range":{"pos":1111,"len":2},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":27,"mainpages":[{"lines":[{"range":{"pos":1113,"len":12},"layoutType":3},{"range":{"pos":1125,"len":8},"layoutType":3},{"range":{"pos":1133,"len":2},"layoutType":3},{"range":{"pos":1135,"len":8},"layoutType":3},{"range":{"pos":1143,"len":2},"layoutType":3},{"range":{"pos":1145,"len":8},"layoutType":3},{"range":{"pos":1153,"len":2},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":28,"mainpages":[{"lines":[{"range":{"pos":1155,"len":8},"layoutType":3},{"range":{"pos":1163,"len":2},"layoutType":3},{"range":{"pos":1165,"len":5},"layoutType":3},{"range":{"pos":1170,"len":12},"layoutType":3},{"range":{"pos":1182,"len":2},"layoutType":3},{"range":{"pos":1184,"len":22},"layoutType":3},{"range":{"pos":1206,"len":1},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":29,"mainpages":[{"lines":[{"range":{"pos":1207,"len":11},"layoutType":3},{"range":{"pos":1218,"len":3},"layoutType":3},{"range":{"pos":1221,"len":6},"layoutType":3},{"range":{"pos":1227,"len":39},"layoutType":3},{"range":{"pos":1266,"len":56},"layoutType":3},{"range":{"pos":1322,"len":10},"layoutType":3},{"range":{"pos":1332,"len":41},"layoutType":3},{"range":{"pos":1373,"len":24},"layoutType":3},{"range":{"pos":1397,"len":41},"layoutType":3},{"range":{"pos":1438,"len":24},"layoutType":3},{"range":{"pos":1462,"len":41},"layoutType":3},{"range":{"pos":1503,"len":24},"layoutType":3},{"range":{"pos":1527,"len":3},"layoutType":3},{"range":{"pos":1530,"len":14},"layoutType":3},{"range":{"pos":1544,"len":4},"layoutType":3},{"range":{"pos":1548,"len":55},"layoutType":3},{"range":{"pos":1603,"len":11},"layoutType":3},{"range":{"pos":1614,"len":55},"layoutType":3},{"range":{"pos":1669,"len":10},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":30,"mainpages":[{"lines":[{"range":{"pos":1679,"len":7},"layoutType":3},{"range":{"pos":1686,"len":56},"layoutType":3},{"range":{"pos":1742,"len":10},"layoutType":3},{"range":{"pos":1752,"len":55},"layoutType":3},{"range":{"pos":1807,"len":10},"layoutType":3},{"range":{"pos":1817,"len":7},"layoutType":3},{"range":{"pos":1824,"len":56},"layoutType":3},{"range":{"pos":1880,"len":10},"layoutType":3},{"range":{"pos":1890,"len":55},"layoutType":3},{"range":{"pos":1945,"len":10},"layoutType":3},{"range":{"pos":1955,"len":12},"layoutType":3},{"range":{"pos":1967,"len":31},"layoutType":3},{"range":{"pos":1998,"len":23},"layoutType":3},{"range":{"pos":2021,"len":11},"layoutType":3},{"range":{"pos":2032,"len":32},"layoutType":3},{"range":{"pos":2064,"len":23},"layoutType":3},{"range":{"pos":2087,"len":11},"layoutType":3},{"range":{"pos":2098,"len":1},"layoutType":3},{"range":{"pos":2099,"len":12},"layoutType":3},{"range":{"pos":2111,"len":55},"layoutType":3},{"range":{"pos":2166,"len":10},"layoutType":3},{"range":{"pos":2176,"len":4},"layoutType":3},{"range":{"pos":2180,"len":55},"layoutType":3},{"range":{"pos":2235,"len":7},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":31,"mainpages":[{"lines":[{"range":{"pos":2242,"len":12},"layoutType":3},{"range":{"pos":2254,"len":30},"layoutType":3},{"range":{"pos":2284,"len":16},"layoutType":3},{"range":{"pos":2300,"len":20},"layoutType":3},{"range":{"pos":2320,"len":41},"layoutType":3},{"range":{"pos":2361,"len":24},"layoutType":3},{"range":{"pos":2385,"len":14},"layoutType":3},{"range":{"pos":2399,"len":56},"layoutType":3},{"range":{"pos":2455,"len":10},"layoutType":3},{"range":{"pos":2465,"len":15},"layoutType":3},{"range":{"pos":2480,"len":30},"layoutType":3},{"range":{"pos":2510,"len":20},"layoutType":3},{"range":{"pos":2530,"len":1},"layoutType":3},{"range":{"pos":2531,"len":4},"layoutType":3},{"range":{"pos":2535,"len":55},"layoutType":3},{"range":{"pos":2590,"len":11},"layoutType":3},{"range":{"pos":2601,"len":55},"layoutType":3},{"range":{"pos":2656,"len":10},"layoutType":3},{"range":{"pos":2666,"len":3},"layoutType":3},{"range":{"pos":2669,"len":4},"layoutType":3},{"range":{"pos":2673,"len":2},"layoutType":3},{"range":{"pos":2675,"len":1},"layoutType":3},{"range":{"pos":2676,"len":1},"layoutType":3},{"range":{"pos":2677,"len":1},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":32,"mainpages":[{"lines":[{"range":{"pos":2678,"len":1},"layoutType":3},{"range":{"pos":2679,"len":3},"layoutType":3},{"range":{"pos":2682,"len":5},"layoutType":3},{"range":{"pos":2687,"len":21},"layoutType":3},{"range":{"pos":2708,"len":3},"layoutType":3},{"range":{"pos":2711,"len":3},"layoutType":3},{"range":{"pos":2714,"len":2},"layoutType":3},{"range":{"pos":2716,"len":6},"layoutType":3},{"range":{"pos":2722,"len":4},"layoutType":3},{"range":{"pos":2726,"len":56},"layoutType":3},{"range":{"pos":2782,"len":10},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":33,"mainpages":[{"lines":[{"range":{"pos":2792,"len":55},"layoutType":3},{"range":{"pos":2847,"len":10},"layoutType":3},{"range":{"pos":2857,"len":5},"layoutType":3},{"range":{"pos":2862,"len":56},"layoutType":3},{"range":{"pos":2918,"len":10},"layoutType":3},{"range":{"pos":2928,"len":55},"layoutType":3},{"range":{"pos":2983,"len":10},"layoutType":3},{"range":{"pos":2993,"len":4},"layoutType":3},{"range":{"pos":2997,"len":56},"layoutType":3},{"range":{"pos":3053,"len":10},"layoutType":3},{"range":{"pos":3063,"len":55},"layoutType":3},{"range":{"pos":3118,"len":10},"layoutType":3},{"range":{"pos":3128,"len":5},"layoutType":3},{"range":{"pos":3133,"len":56},"layoutType":3},{"range":{"pos":3189,"len":10},"layoutType":3},{"range":{"pos":3199,"len":55},"layoutType":3},{"range":{"pos":3254,"len":10},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":34,"mainpages":[{"lines":[{"range":{"pos":3264,"len":5},"layoutType":3},{"range":{"pos":3269,"len":56},"layoutType":3},{"range":{"pos":3325,"len":10},"layoutType":3},{"range":{"pos":3335,"len":55},"layoutType":3},{"range":{"pos":3390,"len":10},"layoutType":3},{"range":{"pos":3400,"len":5},"layoutType":3},{"range":{"pos":3405,"len":56},"layoutType":3},{"range":{"pos":3461,"len":10},"layoutType":3},{"range":{"pos":3471,"len":55},"layoutType":3},{"range":{"pos":3526,"len":10},"layoutType":3},{"range":{"pos":3536,"len":5},"layoutType":3},{"range":{"pos":3541,"len":56},"layoutType":3},{"range":{"pos":3597,"len":10},"layoutType":3},{"range":{"pos":3607,"len":55},"layoutType":3},{"range":{"pos":3662,"len":10},"layoutType":3},{"range":{"pos":3672,"len":5},"layoutType":3},{"range":{"pos":3677,"len":56},"layoutType":3},{"range":{"pos":3733,"len":10},"layoutType":3},{"range":{"pos":3743,"len":55},"layoutType":3},{"range":{"pos":3798,"len":10},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":35,"mainpages":[{"lines":[{"range":{"pos":3808,"len":3},"layoutType":3},{"range":{"pos":3811,"len":57},"layoutType":3},{"range":{"pos":3868,"len":10},"layoutType":3},{"range":{"pos":3878,"len":55},"layoutType":3},{"range":{"pos":3933,"len":10},"layoutType":3},{"range":{"pos":3943,"len":3},"layoutType":3},{"range":{"pos":3946,"len":57},"layoutType":3},{"range":{"pos":4003,"len":10},"layoutType":3},{"range":{"pos":4013,"len":55},"layoutType":3},{"range":{"pos":4068,"len":10},"layoutType":3},{"range":{"pos":4078,"len":4},"layoutType":3},{"range":{"pos":4082,"len":57},"layoutType":3},{"range":{"pos":4139,"len":10},"layoutType":3},{"range":{"pos":4149,"len":55},"layoutType":3},{"range":{"pos":4204,"len":10},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":36,"mainpages":[{"lines":[{"range":{"pos":4214,"len":4},"layoutType":3},{"range":{"pos":4218,"len":56},"layoutType":3},{"range":{"pos":4274,"len":10},"layoutType":3},{"range":{"pos":4284,"len":55},"layoutType":3},{"range":{"pos":4339,"len":10},"layoutType":3},{"range":{"pos":4349,"len":5},"layoutType":3},{"range":{"pos":4354,"len":56},"layoutType":3},{"range":{"pos":4410,"len":10},"layoutType":3},{"range":{"pos":4420,"len":55},"layoutType":3},{"range":{"pos":4475,"len":10},"layoutType":3},{"range":{"pos":4485,"len":5},"layoutType":3},{"range":{"pos":4490,"len":2},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":37,"mainpages":[{"lines":[{"range":{"pos":4492,"len":9},"layoutType":3},{"range":{"pos":4501,"len":5},"layoutType":3},{"range":{"pos":4506,"len":9},"layoutType":3},{"range":{"pos":4515,"len":4},"layoutType":3},{"range":{"pos":4519,"len":15},"layoutType":3},{"range":{"pos":4534,"len":9},"layoutType":3},{"range":{"pos":4543,"len":30},"layoutType":3},{"range":{"pos":4573,"len":11},"layoutType":3},{"range":{"pos":4584,"len":30},"layoutType":3},{"range":{"pos":4614,"len":11},"layoutType":3},{"range":{"pos":4625,"len":30},"layoutType":3},{"range":{"pos":4655,"len":10},"layoutType":3},{"range":{"pos":4665,"len":30},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":38,"mainpages":[{"lines":[{"range":{"pos":4695,"len":5},"layoutType":3},{"range":{"pos":4700,"len":20},"layoutType":3},{"range":{"pos":4720,"len":10},"layoutType":3},{"range":{"pos":4730,"len":433},"layoutType":3},{"range":{"pos":5163,"len":13},"layoutType":3},{"range":{"pos":5176,"len":466},"layoutType":3},{"range":{"pos":5642,"len":15},"layoutType":3},{"range":{"pos":5657,"len":465},"layoutType":3},{"range":{"pos":6122,"len":11},"layoutType":3},{"range":{"pos":6133,"len":476},"layoutType":3},{"range":{"pos":6609,"len":14},"layoutType":3},{"range":{"pos":6623,"len":480},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":39,"mainpages":[{"lines":[{"range":{"pos":7103,"len":5},"layoutType":3},{"range":{"pos":7108,"len":13},"layoutType":3},{"range":{"pos":7121,"len":13},"layoutType":3},{"range":{"pos":7134,"len":43},"layoutType":3},{"range":{"pos":7177,"len":15},"layoutType":3},{"range":{"pos":7192,"len":9},"layoutType":3},{"range":{"pos":7201,"len":10},"layoutType":3},{"range":{"pos":7211,"len":15},"layoutType":3},{"range":{"pos":7226,"len":13},"layoutType":3},{"range":{"pos":7239,"len":102},"layoutType":3},{"range":{"pos":7341,"len":58},"layoutType":3},{"range":{"pos":7399,"len":58},"layoutType":3},{"range":{"pos":7457,"len":56},"layoutType":3},{"range":{"pos":7513,"len":55},"layoutType":3},{"range":{"pos":7568,"len":56},"layoutType":3},{"range":{"pos":7624,"len":57},"layoutType":3},{"range":{"pos":7681,"len":59},"layoutType":3},{"range":{"pos":7740,"len":56},"layoutType":3},{"range":{"pos":7796,"len":56},"layoutType":3},{"range":{"pos":7852,"len":56},"layoutType":3},{"range":{"pos":7908,"len":58},"layoutType":3},{"range":{"pos":7966,"len":58},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":40,"mainpages":[{"lines":[{"range":{"pos":8024,"len":56},"layoutType":3},{"range":{"pos":8080,"len":57},"layoutType":3},{"range":{"pos":8137,"len":59},"layoutType":3},{"range":{"pos":8196,"len":59},"layoutType":3},{"range":{"pos":8255,"len":58},"layoutType":3},{"range":{"pos":8313,"len":57},"layoutType":3},{"range":{"pos":8370,"len":56},"layoutType":3},{"range":{"pos":8426,"len":56},"layoutType":3},{"range":{"pos":8482,"len":56},"layoutType":3},{"range":{"pos":8538,"len":57},"layoutType":3},{"range":{"pos":8595,"len":58},"layoutType":3},{"range":{"pos":8653,"len":56},"layoutType":3},{"range":{"pos":8709,"len":58},"layoutType":3},{"range":{"pos":8767,"len":60},"layoutType":3},{"range":{"pos":8827,"len":56},"layoutType":3},{"range":{"pos":8883,"len":56},"layoutType":3},{"range":{"pos":8939,"len":56},"layoutType":3},{"range":{"pos":8995,"len":62},"layoutType":3},{"range":{"pos":9057,"len":59},"layoutType":3},{"range":{"pos":9116,"len":62},"layoutType":3},{"range":{"pos":9178,"len":58},"layoutType":3},{"range":{"pos":9236,"len":59},"layoutType":3},{"range":{"pos":9295,"len":56},"layoutType":3},{"range":{"pos":9351,"len":54},"layoutType":3},{"range":{"pos":9405,"len":60},"layoutType":3},{"range":{"pos":9465,"len":62},"layoutType":3},{"range":{"pos":9527,"len":56},"layoutType":3},{"range":{"pos":9583,"len":56},"layoutType":3},{"range":{"pos":9639,"len":59},"layoutType":3},{"range":{"pos":9698,"len":59},"layoutType":3},{"range":{"pos":9757,"len":62},"layoutType":3},{"range":{"pos":9819,"len":67},"layoutType":3},{"range":{"pos":9886,"len":62},"layoutType":3},{"range":{"pos":9948,"len":58},"layoutType":3},{"range":{"pos":10006,"len":61},"layoutType":3},{"range":{"pos":10067,"len":56},"layoutType":3},{"range":{"pos":10123,"len":56},"layoutType":3},{"range":{"pos":10179,"len":57},"layoutType":3},{"range":{"pos":10236,"len":58},"layoutType":3},{"range":{"pos":10294,"len":54},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":41,"mainpages":[{"lines":[{"range":{"pos":10348,"len":60},"layoutType":3},{"range":{"pos":10408,"len":64},"layoutType":3},{"range":{"pos":10472,"len":73},"layoutType":3},{"range":{"pos":10545,"len":61},"layoutType":3},{"range":{"pos":10606,"len":62},"layoutType":3},{"range":{"pos":10668,"len":56},"layoutType":3},{"range":{"pos":10724,"len":58},"layoutType":3},{"range":{"pos":10782,"len":57},"layoutType":3},{"range":{"pos":10839,"len":58},"layoutType":3},{"range":{"pos":10897,"len":58},"layoutType":3},{"range":{"pos":10955,"len":59},"layoutType":3},{"range":{"pos":11014,"len":64},"layoutType":3},{"range":{"pos":11078,"len":56},"layoutType":3},{"range":{"pos":11134,"len":62},"layoutType":3},{"range":{"pos":11196,"len":56},"layoutType":3},{"range":{"pos":11252,"len":55},"layoutType":3},{"range":{"pos":11307,"len":66},"layoutType":3},{"range":{"pos":11373,"len":70},"layoutType":3},{"range":{"pos":11443,"len":32},"layoutType":3},{"range":{"pos":11475,"len":57},"layoutType":3},{"range":{"pos":11532,"len":65},"layoutType":3},{"range":{"pos":11597,"len":87},"layoutType":3},{"range":{"pos":11684,"len":57},"layoutType":3},{"range":{"pos":11741,"len":74},"layoutType":3},{"range":{"pos":11815,"len":71},"layoutType":3},{"range":{"pos":11886,"len":59},"layoutType":3},{"range":{"pos":11945,"len":68},"layoutType":3},{"range":{"pos":12013,"len":61},"layoutType":3},{"range":{"pos":12074,"len":62},"layoutType":3},{"range":{"pos":12136,"len":57},"layoutType":3},{"range":{"pos":12193,"len":57},"layoutType":3},{"range":{"pos":12250,"len":59},"layoutType":3},{"range":{"pos":12309,"len":57},"layoutType":3},{"range":{"pos":12366,"len":57},"layoutType":3},{"range":{"pos":12423,"len":57},"layoutType":3},{"range":{"pos":12480,"len":57},"layoutType":3},{"range":{"pos":12537,"len":55},"layoutType":3},{"range":{"pos":12592,"len":59},"layoutType":3},{"range":{"pos":12651,"len":61},"layoutType":3},{"range":{"pos":12712,"len":60},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":42,"mainpages":[{"lines":[{"range":{"pos":12772,"len":58},"layoutType":3},{"range":{"pos":12830,"len":60},"layoutType":3},{"range":{"pos":12890,"len":62},"layoutType":3},{"range":{"pos":12952,"len":58},"layoutType":3},{"range":{"pos":13010,"len":58},"layoutType":3},{"range":{"pos":13068,"len":57},"layoutType":3},{"range":{"pos":13125,"len":60},"layoutType":3},{"range":{"pos":13185,"len":62},"layoutType":3},{"range":{"pos":13247,"len":56},"layoutType":3},{"range":{"pos":13303,"len":56},"layoutType":3},{"range":{"pos":13359,"len":61},"layoutType":3},{"range":{"pos":13420,"len":59},"layoutType":3},{"range":{"pos":13479,"len":54},"layoutType":3},{"range":{"pos":13533,"len":96},"layoutType":3},{"range":{"pos":13629,"len":96},"layoutType":3},{"range":{"pos":13725,"len":84},"layoutType":3},{"range":{"pos":13809,"len":65},"layoutType":3},{"range":{"pos":13874,"len":57},"layoutType":3},{"range":{"pos":13931,"len":55},"layoutType":3},{"range":{"pos":13986,"len":67},"layoutType":3},{"range":{"pos":14053,"len":55},"layoutType":3},{"range":{"pos":14108,"len":54},"layoutType":3},{"range":{"pos":14162,"len":64},"layoutType":3},{"range":{"pos":14226,"len":59},"layoutType":3},{"range":{"pos":14285,"len":55},"layoutType":3},{"range":{"pos":14340,"len":64},"layoutType":3},{"range":{"pos":14404,"len":60},"layoutType":3},{"range":{"pos":14464,"len":57},"layoutType":3},{"range":{"pos":14521,"len":63},"layoutType":3},{"range":{"pos":14584,"len":57},"layoutType":3},{"range":{"pos":14641,"len":63},"layoutType":3},{"range":{"pos":14704,"len":57},"layoutType":3},{"range":{"pos":14761,"len":62},"layoutType":3},{"range":{"pos":14823,"len":57},"layoutType":3},{"range":{"pos":14880,"len":63},"layoutType":3},{"range":{"pos":14943,"len":59},"layoutType":3},{"range":{"pos":15002,"len":100},"layoutType":3},{"range":{"pos":15102,"len":61},"layoutType":3},{"range":{"pos":15163,"len":61},"layoutType":3},{"range":{"pos":15224,"len":57},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":43,"mainpages":[{"lines":[{"range":{"pos":15281,"len":83},"layoutType":3},{"range":{"pos":15364,"len":78},"layoutType":3},{"range":{"pos":15442,"len":61},"layoutType":3},{"range":{"pos":15503,"len":60},"layoutType":3},{"range":{"pos":15563,"len":61},"layoutType":3},{"range":{"pos":15624,"len":59},"layoutType":3},{"range":{"pos":15683,"len":88},"layoutType":3},{"range":{"pos":15771,"len":93},"layoutType":3},{"range":{"pos":15864,"len":90},"layoutType":3},{"range":{"pos":15954,"len":61},"layoutType":3},{"range":{"pos":16015,"len":59},"layoutType":3},{"range":{"pos":16074,"len":65},"layoutType":3},{"range":{"pos":16139,"len":58},"layoutType":3},{"range":{"pos":16197,"len":61},"layoutType":3},{"range":{"pos":16258,"len":61},"layoutType":3},{"range":{"pos":16319,"len":59},"layoutType":3},{"range":{"pos":16378,"len":58},"layoutType":3},{"range":{"pos":16436,"len":58},"layoutType":3},{"range":{"pos":16494,"len":59},"layoutType":3},{"range":{"pos":16553,"len":62},"layoutType":3},{"range":{"pos":16615,"len":57},"layoutType":3},{"range":{"pos":16672,"len":57},"layoutType":3},{"range":{"pos":16729,"len":63},"layoutType":3},{"range":{"pos":16792,"len":59},"layoutType":3},{"range":{"pos":16851,"len":60},"layoutType":3},{"range":{"pos":16911,"len":59},"layoutType":3},{"range":{"pos":16970,"len":61},"layoutType":3},{"range":{"pos":17031,"len":62},"layoutType":3},{"range":{"pos":17093,"len":75},"layoutType":3},{"range":{"pos":17168,"len":67},"layoutType":3},{"range":{"pos":17235,"len":67},"layoutType":3},{"range":{"pos":17302,"len":63},"layoutType":3},{"range":{"pos":17365,"len":57},"layoutType":3},{"range":{"pos":17422,"len":63},"layoutType":3},{"range":{"pos":17485,"len":63},"layoutType":3},{"range":{"pos":17548,"len":71},"layoutType":3},{"range":{"pos":17619,"len":69},"layoutType":3},{"range":{"pos":17688,"len":64},"layoutType":3},{"range":{"pos":17752,"len":61},"layoutType":3},{"range":{"pos":17813,"len":56},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":44,"mainpages":[{"lines":[{"range":{"pos":17869,"len":57},"layoutType":3},{"range":{"pos":17926,"len":61},"layoutType":3},{"range":{"pos":17987,"len":59},"layoutType":3},{"range":{"pos":18046,"len":63},"layoutType":3},{"range":{"pos":18109,"len":62},"layoutType":3},{"range":{"pos":18171,"len":88},"layoutType":3},{"range":{"pos":18259,"len":61},"layoutType":3},{"range":{"pos":18320,"len":77},"layoutType":3},{"range":{"pos":18397,"len":60},"layoutType":3},{"range":{"pos":18457,"len":57},"layoutType":3},{"range":{"pos":18514,"len":57},"layoutType":3},{"range":{"pos":18571,"len":73},"layoutType":3},{"range":{"pos":18644,"len":75},"layoutType":3},{"range":{"pos":18719,"len":69},"layoutType":3},{"range":{"pos":18788,"len":62},"layoutType":3},{"range":{"pos":18850,"len":57},"layoutType":3},{"range":{"pos":18907,"len":57},"layoutType":3},{"range":{"pos":18964,"len":58},"layoutType":3},{"range":{"pos":19022,"len":58},"layoutType":3},{"range":{"pos":19080,"len":66},"layoutType":3},{"range":{"pos":19146,"len":57},"layoutType":3},{"range":{"pos":19203,"len":57},"layoutType":3},{"range":{"pos":19260,"len":57},"layoutType":3},{"range":{"pos":19317,"len":59},"layoutType":3},{"range":{"pos":19376,"len":58},"layoutType":3},{"range":{"pos":19434,"len":58},"layoutType":3},{"range":{"pos":19492,"len":58},"layoutType":3},{"range":{"pos":19550,"len":63},"layoutType":3},{"range":{"pos":19613,"len":60},"layoutType":3},{"range":{"pos":19673,"len":60},"layoutType":3},{"range":{"pos":19733,"len":57},"layoutType":3},{"range":{"pos":19790,"len":57},"layoutType":3},{"range":{"pos":19847,"len":57},"layoutType":3},{"range":{"pos":19904,"len":57},"layoutType":3},{"range":{"pos":19961,"len":55},"layoutType":3},{"range":{"pos":20016,"len":59},"layoutType":3},{"range":{"pos":20075,"len":59},"layoutType":3},{"range":{"pos":20134,"len":59},"layoutType":3},{"range":{"pos":20193,"len":59},"layoutType":3},{"range":{"pos":20252,"len":59},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":45,"mainpages":[{"lines":[{"range":{"pos":20311,"len":63},"layoutType":3},{"range":{"pos":20374,"len":59},"layoutType":3},{"range":{"pos":20433,"len":58},"layoutType":3},{"range":{"pos":20491,"len":58},"layoutType":3},{"range":{"pos":20549,"len":61},"layoutType":3},{"range":{"pos":20610,"len":60},"layoutType":3},{"range":{"pos":20670,"len":58},"layoutType":3},{"range":{"pos":20728,"len":60},"layoutType":3},{"range":{"pos":20788,"len":53},"layoutType":3},{"range":{"pos":20841,"len":57},"layoutType":3},{"range":{"pos":20898,"len":53},"layoutType":3},{"range":{"pos":20951,"len":33},"layoutType":3},{"range":{"pos":20984,"len":57},"layoutType":3},{"range":{"pos":21041,"len":58},"layoutType":3},{"range":{"pos":21099,"len":59},"layoutType":3},{"range":{"pos":21158,"len":61},"layoutType":3},{"range":{"pos":21219,"len":58},"layoutType":3},{"range":{"pos":21277,"len":61},"layoutType":3},{"range":{"pos":21338,"len":61},"layoutType":3},{"range":{"pos":21399,"len":70},"layoutType":3},{"range":{"pos":21469,"len":64},"layoutType":3},{"range":{"pos":21533,"len":77},"layoutType":3},{"range":{"pos":21610,"len":89},"layoutType":3},{"range":{"pos":21699,"len":63},"layoutType":3},{"range":{"pos":21762,"len":65},"layoutType":3},{"range":{"pos":21827,"len":66},"layoutType":3},{"range":{"pos":21893,"len":66},"layoutType":3},{"range":{"pos":21959,"len":74},"layoutType":3},{"range":{"pos":22033,"len":58},"layoutType":3},{"range":{"pos":22091,"len":62},"layoutType":3},{"range":{"pos":22153,"len":57},"layoutType":3},{"range":{"pos":22210,"len":57},"layoutType":3},{"range":{"pos":22267,"len":62},"layoutType":3},{"range":{"pos":22329,"len":59},"layoutType":3},{"range":{"pos":22388,"len":57},"layoutType":3},{"range":{"pos":22445,"len":55},"layoutType":3},{"range":{"pos":22500,"len":61},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":46,"mainpages":[{"lines":[{"range":{"pos":22561,"len":59},"layoutType":3},{"range":{"pos":22620,"len":79},"layoutType":3},{"range":{"pos":22699,"len":70},"layoutType":3},{"range":{"pos":22769,"len":71},"layoutType":3},{"range":{"pos":22840,"len":67},"layoutType":3},{"range":{"pos":22907,"len":59},"layoutType":3},{"range":{"pos":22966,"len":68},"layoutType":3},{"range":{"pos":23034,"len":64},"layoutType":3},{"range":{"pos":23098,"len":59},"layoutType":3},{"range":{"pos":23157,"len":60},"layoutType":3},{"range":{"pos":23217,"len":64},"layoutType":3},{"range":{"pos":23281,"len":61},"layoutType":3},{"range":{"pos":23342,"len":61},"layoutType":3},{"range":{"pos":23403,"len":60},"layoutType":3},{"range":{"pos":23463,"len":64},"layoutType":3},{"range":{"pos":23527,"len":60},"layoutType":3},{"range":{"pos":23587,"len":60},"layoutType":3},{"range":{"pos":23647,"len":60},"layoutType":3},{"range":{"pos":23707,"len":58},"layoutType":3},{"range":{"pos":23765,"len":60},"layoutType":3},{"range":{"pos":23825,"len":60},"layoutType":3},{"range":{"pos":23885,"len":61},"layoutType":3},{"range":{"pos":23946,"len":60},"layoutType":3},{"range":{"pos":24006,"len":67},"layoutType":3},{"range":{"pos":24073,"len":63},"layoutType":3},{"range":{"pos":24136,"len":63},"layoutType":3},{"range":{"pos":24199,"len":61},"layoutType":3},{"range":{"pos":24260,"len":63},"layoutType":3},{"range":{"pos":24323,"len":60},"layoutType":3},{"range":{"pos":24383,"len":67},"layoutType":3},{"range":{"pos":24450,"len":72},"layoutType":3},{"range":{"pos":24522,"len":60},"layoutType":3},{"range":{"pos":24582,"len":60},"layoutType":3},{"range":{"pos":24642,"len":61},"layoutType":3},{"range":{"pos":24703,"len":58},"layoutType":3},{"range":{"pos":24761,"len":61},"layoutType":3},{"range":{"pos":24822,"len":58},"layoutType":3},{"range":{"pos":24880,"len":69},"layoutType":3},{"range":{"pos":24949,"len":58},"layoutType":3},{"range":{"pos":25007,"len":58},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":47,"mainpages":[{"lines":[{"range":{"pos":25065,"len":75},"layoutType":3},{"range":{"pos":25140,"len":59},"layoutType":3},{"range":{"pos":25199,"len":59},"layoutType":3},{"range":{"pos":25258,"len":56},"layoutType":3},{"range":{"pos":25314,"len":59},"layoutType":3},{"range":{"pos":25373,"len":58},"layoutType":3},{"range":{"pos":25431,"len":60},"layoutType":3},{"range":{"pos":25491,"len":60},"layoutType":3},{"range":{"pos":25551,"len":60},"layoutType":3},{"range":{"pos":25611,"len":58},"layoutType":3},{"range":{"pos":25669,"len":58},"layoutType":3},{"range":{"pos":25727,"len":58},"layoutType":3},{"range":{"pos":25785,"len":57},"layoutType":3},{"range":{"pos":25842,"len":59},"layoutType":3},{"range":{"pos":25901,"len":60},"layoutType":3},{"range":{"pos":25961,"len":60},"layoutType":3},{"range":{"pos":26021,"len":62},"layoutType":3},{"range":{"pos":26083,"len":60},"layoutType":3},{"range":{"pos":26143,"len":64},"layoutType":3},{"range":{"pos":26207,"len":60},"layoutType":3},{"range":{"pos":26267,"len":73},"layoutType":3},{"range":{"pos":26340,"len":60},"layoutType":3},{"range":{"pos":26400,"len":66},"layoutType":3},{"range":{"pos":26466,"len":68},"layoutType":3},{"range":{"pos":26534,"len":59},"layoutType":3},{"range":{"pos":26593,"len":65},"layoutType":3},{"range":{"pos":26658,"len":70},"layoutType":3},{"range":{"pos":26728,"len":65},"layoutType":3},{"range":{"pos":26793,"len":66},"layoutType":3},{"range":{"pos":26859,"len":71},"layoutType":3},{"range":{"pos":26930,"len":60},"layoutType":3},{"range":{"pos":26990,"len":65},"layoutType":3},{"range":{"pos":27055,"len":2},"layoutType":3},{"range":{"pos":27057,"len":10},"layoutType":3},{"range":{"pos":27067,"len":4},"layoutType":3},{"range":{"pos":27071,"len":53},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":48,"mainpages":[{"lines":[{"range":{"pos":27124,"len":2},"layoutType":3},{"range":{"pos":27126,"len":10},"layoutType":3},{"range":{"pos":27136,"len":8},"layoutType":3},{"range":{"pos":27144,"len":31},"layoutType":3},{"range":{"pos":27175,"len":101},"layoutType":3},{"range":{"pos":27276,"len":2},"layoutType":3},{"range":{"pos":27278,"len":2},"layoutType":3},{"range":{"pos":27280,"len":7},"layoutType":3},{"range":{"pos":27287,"len":24},"layoutType":3},{"range":{"pos":27311,"len":3},"layoutType":3},{"range":{"pos":27314,"len":2},"layoutType":3},{"range":{"pos":27316,"len":11},"layoutType":3},{"range":{"pos":27327,"len":24},"layoutType":3},{"range":{"pos":27351,"len":5},"layoutType":3},{"range":{"pos":27356,"len":3},"layoutType":3},{"range":{"pos":27359,"len":13},"layoutType":3},{"range":{"pos":27372,"len":26},"layoutType":3},{"range":{"pos":27398,"len":5},"layoutType":3},{"range":{"pos":27403,"len":3},"layoutType":3},{"range":{"pos":27406,"len":10},"layoutType":3},{"range":{"pos":27416,"len":26},"layoutType":3},{"range":{"pos":27442,"len":4},"layoutType":3}]}]},{"section":{"pos":27514},"isSecFirstPage":false,"pageNum":49,"mainpages":[{"lines":[{"range":{"pos":27446,"len":4},"layoutType":3},{"range":{"pos":27450,"len":9},"layoutType":3},{"range":{"pos":27459,"len":32},"layoutType":3},{"range":{"pos":27491,"len":7},"layoutType":3},{"range":{"pos":27498,"len":9},"layoutType":3},{"range":{"pos":27507,"len":1},"layoutType":3},{"range":{"pos":27508,"len":7},"layoutType":3}]}]},{"section":{"pos":27576},"isSecFirstPage":true,"pageNum":50,"mainpages":[{"lines":[{"range":{"pos":27515,"len":1},"layoutType":3},{"range":{"pos":27516,"len":10},"layoutType":3},{"range":{"pos":27526,"len":6},"layoutType":3},{"range":{"pos":27532,"len":3},"layoutType":3},{"range":{"pos":27535,"len":4},"layoutType":3},{"range":{"pos":27539,"len":4},"layoutType":3},{"range":{"pos":27543,"len":8},"layoutType":3},{"range":{"pos":27551,"len":1},"layoutType":3},{"range":{"pos":27552,"len":1},"layoutType":3},{"range":{"pos":27553,"len":1},"layoutType":3},{"range":{"pos":27554,"len":1},"layoutType":3},{"range":{"pos":27555,"len":1},"layoutType":3},{"range":{"pos":27556,"len":1},"layoutType":3},{"range":{"pos":27557,"len":1},"layoutType":3},{"range":{"pos":27558,"len":1},"layoutType":3},{"range":{"pos":27559,"len":1},"layoutType":3},{"range":{"pos":27560,"len":1},"layoutType":3},{"range":{"pos":27561,"len":1},"layoutType":3},{"range":{"pos":27562,"len":1},"layoutType":3},{"range":{"pos":27563,"len":1},"layoutType":3},{"range":{"pos":27564,"len":1},"layoutType":3},{"range":{"pos":27565,"len":1},"layoutType":3},{"range":{"pos":27566,"len":1},"layoutType":3},{"range":{"pos":27567,"len":1},"layoutType":3},{"range":{"pos":27568,"len":1},"layoutType":3},{"range":{"pos":27569,"len":1},"layoutType":3},{"range":{"pos":27570,"len":7},"layoutType":3}]}]},{"section":{"pos":27598},"isSecFirstPage":true,"pageNum":51,"mainpages":[{"lines":[{"range":{"pos":27577,"len":5},"layoutType":3},{"range":{"pos":27582,"len":10},"layoutType":3},{"range":{"pos":27592,"len":7},"layoutType":3}]}]},{"section":{"pos":27642},"isSecFirstPage":true,"pageNum":52,"mainpages":[{"lines":[{"range":{"pos":27599,"len":3},"layoutType":3},{"range":{"pos":27602,"len":15},"layoutType":3},{"range":{"pos":27617,"len":19},"layoutType":3},{"range":{"pos":27636,"len":7},"layoutType":3}]}]},{"section":{"pos":27667},"isSecFirstPage":true,"pageNum":53,"mainpages":[{"lines":[{"range":{"pos":27643,"len":18},"layoutType":3},{"range":{"pos":27661,"len":7},"layoutType":3}]},{"lines":[{"range":{"pos":27668,"len":9},"layoutType":3},{"range":{"pos":27677,"len":8},"layoutType":3},{"range":{"pos":27685,"len":19},"layoutType":3},{"range":{"pos":27704,"len":41},"layoutType":3},{"range":{"pos":27745,"len":21},"layoutType":3},{"range":{"pos":27766,"len":27},"layoutType":3},{"range":{"pos":27793,"len":24},"layoutType":3},{"range":{"pos":27817,"len":35},"layoutType":3},{"range":{"pos":27852,"len":21},"layoutType":3},{"range":{"pos":27873,"len":35},"layoutType":3},{"range":{"pos":27908,"len":20},"layoutType":3},{"range":{"pos":27928,"len":32},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":54,"mainpages":[{"lines":[{"range":{"pos":27960,"len":22},"layoutType":3},{"range":{"pos":27982,"len":61},"layoutType":3},{"range":{"pos":28043,"len":10},"layoutType":3},{"range":{"pos":28053,"len":17},"layoutType":3},{"range":{"pos":28070,"len":17},"layoutType":3},{"range":{"pos":28087,"len":35},"layoutType":3},{"range":{"pos":28122,"len":39},"layoutType":3},{"range":{"pos":28161,"len":48},"layoutType":3},{"range":{"pos":28209,"len":57},"layoutType":3},{"range":{"pos":28266,"len":11},"layoutType":3},{"range":{"pos":28277,"len":18},"layoutType":3},{"range":{"pos":28295,"len":1},"layoutType":3},{"range":{"pos":28296,"len":18},"layoutType":3},{"range":{"pos":28314,"len":6},"layoutType":3},{"range":{"pos":28320,"len":6},"layoutType":3},{"range":{"pos":28326,"len":27},"layoutType":3},{"range":{"pos":28353,"len":6},"layoutType":3},{"range":{"pos":28359,"len":6},"layoutType":3},{"range":{"pos":28365,"len":6},"layoutType":3},{"range":{"pos":28371,"len":27},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":55,"mainpages":[{"lines":[{"range":{"pos":28398,"len":16},"layoutType":3},{"range":{"pos":28414,"len":28},"layoutType":3},{"range":{"pos":28442,"len":2},"layoutType":3},{"range":{"pos":28444,"len":1},"layoutType":3},{"range":{"pos":28445,"len":1},"layoutType":3},{"range":{"pos":28446,"len":27},"layoutType":3},{"range":{"pos":28473,"len":2},"layoutType":3},{"range":{"pos":28475,"len":27},"layoutType":3},{"range":{"pos":28502,"len":18},"layoutType":3},{"range":{"pos":28520,"len":2},"layoutType":3},{"range":{"pos":28522,"len":20},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":56,"mainpages":[{"lines":[{"range":{"pos":28542,"len":2},"layoutType":3},{"range":{"pos":28544,"len":20},"layoutType":3},{"range":{"pos":28564,"len":23},"layoutType":3},{"range":{"pos":28587,"len":27},"layoutType":3},{"range":{"pos":28614,"len":23},"layoutType":3},{"range":{"pos":28637,"len":8},"layoutType":3},{"range":{"pos":28645,"len":14},"layoutType":3},{"range":{"pos":28659,"len":20},"layoutType":3},{"range":{"pos":28679,"len":64},"layoutType":3},{"range":{"pos":28743,"len":10},"layoutType":3},{"range":{"pos":28753,"len":36},"layoutType":3},{"range":{"pos":28789,"len":10},"layoutType":3},{"range":{"pos":28799,"len":27},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":57,"mainpages":[{"lines":[{"range":{"pos":28826,"len":9},"layoutType":3},{"range":{"pos":28835,"len":29},"layoutType":3},{"range":{"pos":28864,"len":10},"layoutType":3},{"range":{"pos":28874,"len":98},"layoutType":3},{"range":{"pos":28972,"len":1},"layoutType":3},{"range":{"pos":28973,"len":8},"layoutType":3},{"range":{"pos":28981,"len":12},"layoutType":3},{"range":{"pos":28993,"len":7},"layoutType":3},{"range":{"pos":29000,"len":33},"layoutType":3},{"range":{"pos":29033,"len":8},"layoutType":3},{"range":{"pos":29041,"len":34},"layoutType":3},{"range":{"pos":29075,"len":11},"layoutType":3},{"range":{"pos":29086,"len":20},"layoutType":3},{"range":{"pos":29106,"len":3},"layoutType":3},{"range":{"pos":29109,"len":25},"layoutType":3},{"range":{"pos":29134,"len":3},"layoutType":3},{"range":{"pos":29137,"len":22},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":58,"mainpages":[{"lines":[{"range":{"pos":29159,"len":5},"layoutType":3},{"range":{"pos":29164,"len":95},"layoutType":3},{"range":{"pos":29259,"len":5},"layoutType":3},{"range":{"pos":29264,"len":47},"layoutType":3},{"range":{"pos":29311,"len":5},"layoutType":3},{"range":{"pos":29316,"len":27},"layoutType":3},{"range":{"pos":29343,"len":28},"layoutType":3},{"range":{"pos":29371,"len":16},"layoutType":3},{"range":{"pos":29387,"len":13},"layoutType":3},{"range":{"pos":29400,"len":16},"layoutType":3},{"range":{"pos":29416,"len":7},"layoutType":3},{"range":{"pos":29423,"len":22},"layoutType":3},{"range":{"pos":29445,"len":16},"layoutType":3},{"range":{"pos":29461,"len":1},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":59,"mainpages":[{"lines":[{"range":{"pos":29462,"len":36},"layoutType":3},{"range":{"pos":29498,"len":5},"layoutType":3},{"range":{"pos":29503,"len":9},"layoutType":3},{"range":{"pos":29512,"len":33},"layoutType":3},{"range":{"pos":29545,"len":11},"layoutType":3},{"range":{"pos":29556,"len":33},"layoutType":3},{"range":{"pos":29589,"len":16},"layoutType":3},{"range":{"pos":29605,"len":40},"layoutType":3},{"range":{"pos":29645,"len":16},"layoutType":3},{"range":{"pos":29661,"len":37},"layoutType":3},{"range":{"pos":29698,"len":16},"layoutType":3},{"range":{"pos":29714,"len":38},"layoutType":3},{"range":{"pos":29752,"len":6},"layoutType":3},{"range":{"pos":29758,"len":28},"layoutType":3},{"range":{"pos":29786,"len":5},"layoutType":3},{"range":{"pos":29791,"len":27},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":60,"mainpages":[{"lines":[{"range":{"pos":29818,"len":12},"layoutType":3},{"range":{"pos":29830,"len":35},"layoutType":3},{"range":{"pos":29865,"len":15},"layoutType":3},{"range":{"pos":29880,"len":37},"layoutType":3},{"range":{"pos":29917,"len":15},"layoutType":3},{"range":{"pos":29932,"len":37},"layoutType":3},{"range":{"pos":29969,"len":11},"layoutType":3},{"range":{"pos":29980,"len":34},"layoutType":3},{"range":{"pos":30014,"len":10},"layoutType":3},{"range":{"pos":30024,"len":32},"layoutType":3},{"range":{"pos":30056,"len":12},"layoutType":3},{"range":{"pos":30068,"len":34},"layoutType":3},{"range":{"pos":30102,"len":16},"layoutType":3},{"range":{"pos":30118,"len":43},"layoutType":3},{"range":{"pos":30161,"len":15},"layoutType":3},{"range":{"pos":30176,"len":39},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":61,"mainpages":[{"lines":[{"range":{"pos":30215,"len":10},"layoutType":3},{"range":{"pos":30225,"len":32},"layoutType":3},{"range":{"pos":30257,"len":14},"layoutType":3},{"range":{"pos":30271,"len":37},"layoutType":3},{"range":{"pos":30308,"len":12},"layoutType":3},{"range":{"pos":30320,"len":32},"layoutType":3},{"range":{"pos":30352,"len":1},"layoutType":3},{"range":{"pos":30353,"len":5},"layoutType":3},{"range":{"pos":30358,"len":42},"layoutType":3},{"range":{"pos":30400,"len":48},"layoutType":3},{"range":{"pos":30448,"len":47},"layoutType":3},{"range":{"pos":30495,"len":53},"layoutType":3},{"range":{"pos":30548,"len":67},"layoutType":3},{"range":{"pos":30615,"len":44},"layoutType":3},{"range":{"pos":30659,"len":50},"layoutType":3},{"range":{"pos":30709,"len":54},"layoutType":3},{"range":{"pos":30763,"len":55},"layoutType":3},{"range":{"pos":30818,"len":54},"layoutType":3},{"range":{"pos":30872,"len":57},"layoutType":3},{"range":{"pos":30929,"len":19},"layoutType":3},{"range":{"pos":30948,"len":62},"layoutType":3},{"range":{"pos":31010,"len":4},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":62,"mainpages":[{"lines":[{"range":{"pos":31014,"len":9},"layoutType":3},{"range":{"pos":31023,"len":11},"layoutType":3},{"range":{"pos":31034,"len":37},"layoutType":3},{"range":{"pos":31071,"len":40},"layoutType":3},{"range":{"pos":31111,"len":40},"layoutType":3},{"range":{"pos":31151,"len":37},"layoutType":3},{"range":{"pos":31188,"len":37},"layoutType":3},{"range":{"pos":31225,"len":37},"layoutType":3},{"range":{"pos":31262,"len":37},"layoutType":3},{"range":{"pos":31299,"len":42},"layoutType":3},{"range":{"pos":31341,"len":45},"layoutType":3},{"range":{"pos":31386,"len":33},"layoutType":3},{"range":{"pos":31419,"len":33},"layoutType":3},{"range":{"pos":31452,"len":33},"layoutType":3},{"range":{"pos":31485,"len":33},"layoutType":3},{"range":{"pos":31518,"len":28},"layoutType":3},{"range":{"pos":31546,"len":10},"layoutType":3},{"range":{"pos":31556,"len":11},"layoutType":3},{"range":{"pos":31567,"len":4},"layoutType":3},{"range":{"pos":31571,"len":3},"layoutType":3},{"range":{"pos":31574,"len":28},"layoutType":3},{"range":{"pos":31602,"len":5},"layoutType":3},{"range":{"pos":31607,"len":28},"layoutType":3},{"range":{"pos":31635,"len":1},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":63,"mainpages":[{"lines":[{"range":{"pos":31636,"len":11},"layoutType":3},{"range":{"pos":31647,"len":28},"layoutType":3},{"range":{"pos":31675,"len":19},"layoutType":3},{"range":{"pos":31694,"len":35},"layoutType":3},{"range":{"pos":31729,"len":5},"layoutType":3},{"range":{"pos":31734,"len":26},"layoutType":3},{"range":{"pos":31760,"len":1},"layoutType":3},{"range":{"pos":31761,"len":3},"layoutType":3},{"range":{"pos":31764,"len":13},"layoutType":3},{"range":{"pos":31777,"len":36},"layoutType":3},{"range":{"pos":31813,"len":3},"layoutType":3},{"range":{"pos":31816,"len":13},"layoutType":3},{"range":{"pos":31829,"len":29},"layoutType":3},{"range":{"pos":31858,"len":11},"layoutType":3},{"range":{"pos":31869,"len":27},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":64,"mainpages":[{"lines":[{"range":{"pos":31896,"len":3},"layoutType":3},{"range":{"pos":31899,"len":11},"layoutType":3},{"range":{"pos":31910,"len":40},"layoutType":3},{"range":{"pos":31950,"len":2},"layoutType":3},{"range":{"pos":31952,"len":11},"layoutType":3},{"range":{"pos":31963,"len":40},"layoutType":3},{"range":{"pos":32003,"len":3},"layoutType":3},{"range":{"pos":32006,"len":11},"layoutType":3},{"range":{"pos":32017,"len":40},"layoutType":3},{"range":{"pos":32057,"len":2},"layoutType":3},{"range":{"pos":32059,"len":12},"layoutType":3},{"range":{"pos":32071,"len":40},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":65,"mainpages":[{"lines":[{"range":{"pos":32111,"len":19},"layoutType":3},{"range":{"pos":32130,"len":19},"layoutType":3},{"range":{"pos":32149,"len":3},"layoutType":3},{"range":{"pos":32152,"len":46},"layoutType":3},{"range":{"pos":32198,"len":3},"layoutType":3},{"range":{"pos":32201,"len":37},"layoutType":3},{"range":{"pos":32238,"len":3},"layoutType":3},{"range":{"pos":32241,"len":37},"layoutType":3},{"range":{"pos":32278,"len":3},"layoutType":3},{"range":{"pos":32281,"len":37},"layoutType":3},{"range":{"pos":32318,"len":3},"layoutType":3},{"range":{"pos":32321,"len":53},"layoutType":3},{"range":{"pos":32374,"len":1},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":66,"mainpages":[{"lines":[{"range":{"pos":32375,"len":24},"layoutType":3},{"range":{"pos":32399,"len":3},"layoutType":3},{"range":{"pos":32402,"len":12},"layoutType":3},{"range":{"pos":32414,"len":27},"layoutType":3},{"range":{"pos":32441,"len":21},"layoutType":3},{"range":{"pos":32462,"len":46},"layoutType":3},{"range":{"pos":32508,"len":23},"layoutType":3},{"range":{"pos":32531,"len":7},"layoutType":3},{"range":{"pos":32538,"len":47},"layoutType":3},{"range":{"pos":32585,"len":9},"layoutType":3},{"range":{"pos":32594,"len":40},"layoutType":3},{"range":{"pos":32634,"len":11},"layoutType":3},{"range":{"pos":32645,"len":48},"layoutType":3},{"range":{"pos":32693,"len":21},"layoutType":3},{"range":{"pos":32714,"len":58},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":67,"mainpages":[{"lines":[{"range":{"pos":32772,"len":8},"layoutType":3},{"range":{"pos":32780,"len":77},"layoutType":3},{"range":{"pos":32857,"len":9},"layoutType":3},{"range":{"pos":32866,"len":40},"layoutType":3},{"range":{"pos":32906,"len":12},"layoutType":3},{"range":{"pos":32918,"len":43},"layoutType":3},{"range":{"pos":32961,"len":12},"layoutType":3},{"range":{"pos":32973,"len":46},"layoutType":3},{"range":{"pos":33019,"len":14},"layoutType":3},{"range":{"pos":33033,"len":60},"layoutType":3},{"range":{"pos":33093,"len":8},"layoutType":3},{"range":{"pos":33101,"len":40},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":68,"mainpages":[{"lines":[{"range":{"pos":33141,"len":6},"layoutType":3},{"range":{"pos":33147,"len":41},"layoutType":3},{"range":{"pos":33188,"len":11},"layoutType":3},{"range":{"pos":33199,"len":47},"layoutType":3},{"range":{"pos":33246,"len":8},"layoutType":3},{"range":{"pos":33254,"len":39},"layoutType":3},{"range":{"pos":33293,"len":9},"layoutType":3},{"range":{"pos":33302,"len":52},"layoutType":3},{"range":{"pos":33354,"len":6},"layoutType":3},{"range":{"pos":33360,"len":37},"layoutType":3},{"range":{"pos":33397,"len":6},"layoutType":3},{"range":{"pos":33403,"len":43},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":69,"mainpages":[{"lines":[{"range":{"pos":33446,"len":31},"layoutType":3},{"range":{"pos":33477,"len":2},"layoutType":3},{"range":{"pos":33479,"len":31},"layoutType":3},{"range":{"pos":33510,"len":26},"layoutType":3},{"range":{"pos":33536,"len":1},"layoutType":3},{"range":{"pos":33537,"len":11},"layoutType":3},{"range":{"pos":33548,"len":19},"layoutType":3},{"range":{"pos":33567,"len":21},"layoutType":3},{"range":{"pos":33588,"len":4},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":70,"mainpages":[{"lines":[{"range":{"pos":33592,"len":20},"layoutType":3},{"range":{"pos":33612,"len":72},"layoutType":3},{"range":{"pos":33684,"len":14},"layoutType":3},{"range":{"pos":33698,"len":22},"layoutType":3},{"range":{"pos":33720,"len":44},"layoutType":3},{"range":{"pos":33764,"len":1},"layoutType":3},{"range":{"pos":33765,"len":20},"layoutType":3},{"range":{"pos":33785,"len":29},"layoutType":3},{"range":{"pos":33814,"len":11},"layoutType":3},{"range":{"pos":33825,"len":13},"layoutType":3},{"range":{"pos":33838,"len":23},"layoutType":3},{"range":{"pos":33861,"len":133},"layoutType":3},{"range":{"pos":33994,"len":18},"layoutType":3},{"range":{"pos":34012,"len":298},"layoutType":3},{"range":{"pos":34310,"len":17},"layoutType":3},{"range":{"pos":34327,"len":287},"layoutType":3},{"range":{"pos":34614,"len":16},"layoutType":3},{"range":{"pos":34630,"len":276},"layoutType":3},{"range":{"pos":34906,"len":17},"layoutType":3},{"range":{"pos":34923,"len":26},"layoutType":3},{"range":{"pos":34949,"len":40},"layoutType":3},{"range":{"pos":34989,"len":40},"layoutType":3},{"range":{"pos":35029,"len":40},"layoutType":3},{"range":{"pos":35069,"len":40},"layoutType":3},{"range":{"pos":35109,"len":40},"layoutType":3},{"range":{"pos":35149,"len":40},"layoutType":3},{"range":{"pos":35189,"len":40},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":71,"mainpages":[{"lines":[{"range":{"pos":35229,"len":40},"layoutType":3},{"range":{"pos":35269,"len":40},"layoutType":3},{"range":{"pos":35309,"len":32},"layoutType":3},{"range":{"pos":35341,"len":40},"layoutType":3},{"range":{"pos":35381,"len":27},"layoutType":3},{"range":{"pos":35408,"len":36},"layoutType":3},{"range":{"pos":35444,"len":36},"layoutType":3},{"range":{"pos":35480,"len":36},"layoutType":3},{"range":{"pos":35516,"len":36},"layoutType":3},{"range":{"pos":35552,"len":36},"layoutType":3},{"range":{"pos":35588,"len":36},"layoutType":3},{"range":{"pos":35624,"len":36},"layoutType":3},{"range":{"pos":35660,"len":36},"layoutType":3},{"range":{"pos":35696,"len":36},"layoutType":3},{"range":{"pos":35732,"len":25},"layoutType":3},{"range":{"pos":35757,"len":49},"layoutType":3},{"range":{"pos":35806,"len":47},"layoutType":3},{"range":{"pos":35853,"len":47},"layoutType":3},{"range":{"pos":35900,"len":47},"layoutType":3},{"range":{"pos":35947,"len":48},"layoutType":3},{"range":{"pos":35995,"len":48},"layoutType":3},{"range":{"pos":36043,"len":48},"layoutType":3},{"range":{"pos":36091,"len":48},"layoutType":3},{"range":{"pos":36139,"len":48},"layoutType":3},{"range":{"pos":36187,"len":40},"layoutType":3},{"range":{"pos":36227,"len":5},"layoutType":3},{"range":{"pos":36232,"len":7},"layoutType":3},{"range":{"pos":36239,"len":44},"layoutType":3},{"range":{"pos":36283,"len":46},"layoutType":3},{"range":{"pos":36329,"len":48},"layoutType":3},{"range":{"pos":36377,"len":8},"layoutType":3},{"range":{"pos":36385,"len":47},"layoutType":3},{"range":{"pos":36432,"len":49},"layoutType":3},{"range":{"pos":36481,"len":51},"layoutType":3},{"range":{"pos":36532,"len":7},"layoutType":3},{"range":{"pos":36539,"len":55},"layoutType":3},{"range":{"pos":36594,"len":57},"layoutType":3},{"range":{"pos":36651,"len":57},"layoutType":3},{"range":{"pos":36708,"len":32},"layoutType":3},{"range":{"pos":36740,"len":7},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":72,"mainpages":[{"lines":[{"range":{"pos":36747,"len":44},"layoutType":3},{"range":{"pos":36791,"len":43},"layoutType":3},{"range":{"pos":36834,"len":48},"layoutType":3},{"range":{"pos":36882,"len":8},"layoutType":3},{"range":{"pos":36890,"len":55},"layoutType":3},{"range":{"pos":36945,"len":55},"layoutType":3},{"range":{"pos":37000,"len":57},"layoutType":3},{"range":{"pos":37057,"len":27},"layoutType":3},{"range":{"pos":37084,"len":40},"layoutType":3},{"range":{"pos":37124,"len":35},"layoutType":3},{"range":{"pos":37159,"len":8},"layoutType":3},{"range":{"pos":37167,"len":71},"layoutType":3},{"range":{"pos":37238,"len":12},"layoutType":3},{"range":{"pos":37250,"len":109},"layoutType":3},{"range":{"pos":37359,"len":75},"layoutType":3},{"range":{"pos":37434,"len":74},"layoutType":3},{"range":{"pos":37508,"len":55},"layoutType":3},{"range":{"pos":37563,"len":62},"layoutType":3},{"range":{"pos":37625,"len":85},"layoutType":3},{"range":{"pos":37710,"len":39},"layoutType":3},{"range":{"pos":37749,"len":174},"layoutType":3},{"range":{"pos":37923,"len":195},"layoutType":3},{"range":{"pos":38118,"len":49},"layoutType":3},{"range":{"pos":38167,"len":18},"layoutType":3},{"range":{"pos":38185,"len":152},"layoutType":3},{"range":{"pos":38337,"len":124},"layoutType":3},{"range":{"pos":38461,"len":79},"layoutType":3},{"range":{"pos":38540,"len":39},"layoutType":3},{"range":{"pos":38579,"len":48},"layoutType":3},{"range":{"pos":38627,"len":87},"layoutType":3},{"range":{"pos":38714,"len":44},"layoutType":3},{"range":{"pos":38758,"len":4},"layoutType":3},{"range":{"pos":38762,"len":34},"layoutType":3},{"range":{"pos":38796,"len":4},"layoutType":3},{"range":{"pos":38800,"len":21},"layoutType":3},{"range":{"pos":38821,"len":89},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":73,"mainpages":[{"lines":[{"range":{"pos":38910,"len":18},"layoutType":3},{"range":{"pos":38928,"len":13},"layoutType":3},{"range":{"pos":38941,"len":103},"layoutType":3},{"range":{"pos":39044,"len":22},"layoutType":3},{"range":{"pos":39066,"len":92},"layoutType":3},{"range":{"pos":39158,"len":9},"layoutType":3},{"range":{"pos":39167,"len":58},"layoutType":3},{"range":{"pos":39225,"len":7},"layoutType":3},{"range":{"pos":39232,"len":40},"layoutType":3},{"range":{"pos":39272,"len":56},"layoutType":3},{"range":{"pos":39328,"len":10},"layoutType":3},{"range":{"pos":39338,"len":55},"layoutType":3},{"range":{"pos":39393,"len":10},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":74,"mainpages":[{"lines":[{"range":{"pos":39403,"len":28},"layoutType":3},{"range":{"pos":39431,"len":16},"layoutType":3},{"range":{"pos":39447,"len":15},"layoutType":3},{"range":{"pos":39462,"len":59},"layoutType":3},{"range":{"pos":39521,"len":7},"layoutType":3},{"range":{"pos":39528,"len":45},"layoutType":3},{"range":{"pos":39573,"len":10},"layoutType":3},{"range":{"pos":39583,"len":48},"layoutType":3},{"range":{"pos":39631,"len":8},"layoutType":3},{"range":{"pos":39639,"len":43},"layoutType":3},{"range":{"pos":39682,"len":10},"layoutType":3},{"range":{"pos":39692,"len":49},"layoutType":3},{"range":{"pos":39741,"len":10},"layoutType":3},{"range":{"pos":39751,"len":49},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":75,"mainpages":[{"lines":[{"range":{"pos":39800,"len":56},"layoutType":3},{"range":{"pos":39856,"len":10},"layoutType":3},{"range":{"pos":39866,"len":15},"layoutType":3},{"range":{"pos":39881,"len":8},"layoutType":3},{"range":{"pos":39889,"len":22},"layoutType":3},{"range":{"pos":39911,"len":24},"layoutType":3},{"range":{"pos":39935,"len":10},"layoutType":3},{"range":{"pos":39945,"len":6},"layoutType":3},{"range":{"pos":39951,"len":6},"layoutType":3},{"range":{"pos":39957,"len":11},"layoutType":3},{"range":{"pos":39968,"len":19},"layoutType":3},{"range":{"pos":39987,"len":55},"layoutType":3},{"range":{"pos":40042,"len":52},"layoutType":3},{"range":{"pos":40094,"len":22},"layoutType":3},{"range":{"pos":40116,"len":12},"layoutType":3},{"range":{"pos":40128,"len":19},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":76,"mainpages":[{"lines":[{"range":{"pos":40128,"len":19},"layoutType":3},{"range":{"pos":40147,"len":33},"layoutType":3},{"range":{"pos":40180,"len":46},"layoutType":3},{"range":{"pos":40226,"len":50},"layoutType":3},{"range":{"pos":40276,"len":1},"layoutType":3},{"range":{"pos":40277,"len":14},"layoutType":3},{"range":{"pos":40291,"len":10},"layoutType":3},{"range":{"pos":40301,"len":24},"layoutType":3},{"range":{"pos":40325,"len":22},"layoutType":3},{"range":{"pos":40347,"len":21},"layoutType":3},{"range":{"pos":40368,"len":31},"layoutType":3},{"range":{"pos":40399,"len":30},"layoutType":3},{"range":{"pos":40429,"len":21},"layoutType":3},{"range":{"pos":40450,"len":21},"layoutType":3},{"range":{"pos":40471,"len":28},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":77,"mainpages":[{"lines":[{"range":{"pos":40499,"len":3},"layoutType":3},{"range":{"pos":40502,"len":6},"layoutType":3},{"range":{"pos":40508,"len":55},"layoutType":3},{"range":{"pos":40563,"len":8},"layoutType":3},{"range":{"pos":40571,"len":13},"layoutType":3},{"range":{"pos":40584,"len":56},"layoutType":3},{"range":{"pos":40640,"len":11},"layoutType":3},{"range":{"pos":40651,"len":5},"layoutType":3},{"range":{"pos":40656,"len":30},"layoutType":3},{"range":{"pos":40686,"len":55},"layoutType":3},{"range":{"pos":40741,"len":8},"layoutType":3},{"range":{"pos":40749,"len":12},"layoutType":3},{"range":{"pos":40761,"len":3},"layoutType":3},{"range":{"pos":40764,"len":33},"layoutType":3},{"range":{"pos":40797,"len":1},"layoutType":3},{"range":{"pos":40798,"len":10},"layoutType":3},{"range":{"pos":40808,"len":22},"layoutType":3},{"range":{"pos":40830,"len":16},"layoutType":3},{"range":{"pos":40846,"len":22},"layoutType":3},{"range":{"pos":40868,"len":25},"layoutType":3},{"range":{"pos":40893,"len":50},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":78,"mainpages":[{"lines":[{"range":{"pos":40943,"len":22},"layoutType":3},{"range":{"pos":40965,"len":55},"layoutType":3},{"range":{"pos":41020,"len":4},"layoutType":3},{"range":{"pos":41024,"len":16},"layoutType":3},{"range":{"pos":41040,"len":18},"layoutType":3},{"range":{"pos":41058,"len":7},"layoutType":3},{"range":{"pos":41065,"len":6},"layoutType":3},{"range":{"pos":41071,"len":14},"layoutType":3},{"range":{"pos":41085,"len":20},"layoutType":3},{"range":{"pos":41105,"len":55},"layoutType":3},{"range":{"pos":41160,"len":4},"layoutType":3},{"range":{"pos":41164,"len":12},"layoutType":3},{"range":{"pos":41176,"len":4},"layoutType":3},{"range":{"pos":41180,"len":7},"layoutType":3},{"range":{"pos":41187,"len":22},"layoutType":3},{"range":{"pos":41209,"len":55},"layoutType":3},{"range":{"pos":41264,"len":5},"layoutType":3},{"range":{"pos":41269,"len":15},"layoutType":3},{"range":{"pos":41284,"len":4},"layoutType":3},{"range":{"pos":41288,"len":6},"layoutType":3},{"range":{"pos":41294,"len":24},"layoutType":3},{"range":{"pos":41318,"len":55},"layoutType":3},{"range":{"pos":41373,"len":3},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":79,"mainpages":[{"lines":[{"range":{"pos":41376,"len":15},"layoutType":3},{"range":{"pos":41391,"len":4},"layoutType":3},{"range":{"pos":41395,"len":8},"layoutType":3},{"range":{"pos":41403,"len":10},"layoutType":3},{"range":{"pos":41413,"len":55},"layoutType":3},{"range":{"pos":41468,"len":3},"layoutType":3},{"range":{"pos":41471,"len":37},"layoutType":3},{"range":{"pos":41508,"len":37},"layoutType":3},{"range":{"pos":41545,"len":37},"layoutType":3},{"range":{"pos":41582,"len":8},"layoutType":3},{"range":{"pos":41590,"len":6},"layoutType":3},{"range":{"pos":41596,"len":55},"layoutType":3},{"range":{"pos":41651,"len":3},"layoutType":3},{"range":{"pos":41654,"len":14},"layoutType":3},{"range":{"pos":41668,"len":14},"layoutType":3},{"range":{"pos":41682,"len":8},"layoutType":3},{"range":{"pos":41690,"len":1},"layoutType":3},{"range":{"pos":41691,"len":7},"layoutType":3},{"range":{"pos":41698,"len":55},"layoutType":3},{"range":{"pos":41753,"len":5},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":80,"mainpages":[{"lines":[{"range":{"pos":41758,"len":35},"layoutType":3},{"range":{"pos":41793,"len":6},"layoutType":3},{"range":{"pos":41799,"len":55},"layoutType":3},{"range":{"pos":41854,"len":5},"layoutType":3},{"range":{"pos":41859,"len":36},"layoutType":3},{"range":{"pos":41895,"len":6},"layoutType":3},{"range":{"pos":41901,"len":55},"layoutType":3},{"range":{"pos":41956,"len":5},"layoutType":3},{"range":{"pos":41961,"len":37},"layoutType":3},{"range":{"pos":41998,"len":6},"layoutType":3},{"range":{"pos":42004,"len":55},"layoutType":3},{"range":{"pos":42059,"len":5},"layoutType":3},{"range":{"pos":42064,"len":37},"layoutType":3},{"range":{"pos":42101,"len":6},"layoutType":3},{"range":{"pos":42107,"len":55},"layoutType":3},{"range":{"pos":42162,"len":5},"layoutType":3},{"range":{"pos":42167,"len":37},"layoutType":3},{"range":{"pos":42204,"len":6},"layoutType":3},{"range":{"pos":42210,"len":55},"layoutType":3},{"range":{"pos":42265,"len":5},"layoutType":3},{"range":{"pos":42270,"len":37},"layoutType":3},{"range":{"pos":42307,"len":6},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":81,"mainpages":[{"lines":[{"range":{"pos":42313,"len":55},"layoutType":3},{"range":{"pos":42368,"len":5},"layoutType":3},{"range":{"pos":42373,"len":38},"layoutType":3},{"range":{"pos":42411,"len":6},"layoutType":3},{"range":{"pos":42417,"len":55},"layoutType":3},{"range":{"pos":42472,"len":5},"layoutType":3},{"range":{"pos":42477,"len":38},"layoutType":3},{"range":{"pos":42515,"len":6},"layoutType":3},{"range":{"pos":42521,"len":55},"layoutType":3},{"range":{"pos":42576,"len":5},"layoutType":3},{"range":{"pos":42581,"len":38},"layoutType":3},{"range":{"pos":42619,"len":6},"layoutType":3},{"range":{"pos":42625,"len":5},"layoutType":3},{"range":{"pos":42630,"len":12},"layoutType":3},{"range":{"pos":42642,"len":55},"layoutType":3},{"range":{"pos":42697,"len":5},"layoutType":3},{"range":{"pos":42702,"len":17},"layoutType":3},{"range":{"pos":42719,"len":18},"layoutType":3},{"range":{"pos":42737,"len":6},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":82,"mainpages":[{"lines":[{"range":{"pos":42743,"len":5},"layoutType":3},{"range":{"pos":42748,"len":55},"layoutType":3},{"range":{"pos":42803,"len":5},"layoutType":3},{"range":{"pos":42808,"len":157},"layoutType":3},{"range":{"pos":42965,"len":10},"layoutType":3},{"range":{"pos":42975,"len":11},"layoutType":3},{"range":{"pos":42986,"len":11},"layoutType":3},{"range":{"pos":42997,"len":11},"layoutType":3},{"range":{"pos":43008,"len":6},"layoutType":3},{"range":{"pos":43014,"len":9},"layoutType":3},{"range":{"pos":43023,"len":8},"layoutType":3},{"range":{"pos":43031,"len":7},"layoutType":3},{"range":{"pos":43038,"len":5},"layoutType":3},{"range":{"pos":43043,"len":5},"layoutType":3},{"range":{"pos":43048,"len":35},"layoutType":3},{"range":{"pos":43083,"len":33},"layoutType":3},{"range":{"pos":43116,"len":36},"layoutType":3},{"range":{"pos":43152,"len":34},"layoutType":3},{"range":{"pos":43186,"len":3},"layoutType":3},{"range":{"pos":43189,"len":4},"layoutType":3},{"range":{"pos":43193,"len":58},"layoutType":3},{"range":{"pos":43251,"len":12},"layoutType":3},{"range":{"pos":43263,"len":71},"layoutType":3},{"range":{"pos":43334,"len":1},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":83,"mainpages":[{"lines":[{"range":{"pos":43335,"len":3},"layoutType":3},{"range":{"pos":43338,"len":5},"layoutType":3},{"range":{"pos":43343,"len":56},"layoutType":3},{"range":{"pos":43399,"len":17},"layoutType":3},{"range":{"pos":43416,"len":74},"layoutType":3},{"range":{"pos":43490,"len":4},"layoutType":3},{"range":{"pos":43494,"len":5},"layoutType":3},{"range":{"pos":43499,"len":28},"layoutType":3},{"range":{"pos":43527,"len":14},"layoutType":3},{"range":{"pos":43541,"len":29},"layoutType":3},{"range":{"pos":43570,"len":17},"layoutType":3},{"range":{"pos":43587,"len":5},"layoutType":3},{"range":{"pos":43592,"len":5},"layoutType":3},{"range":{"pos":43597,"len":28},"layoutType":3},{"range":{"pos":43625,"len":14},"layoutType":3},{"range":{"pos":43639,"len":29},"layoutType":3},{"range":{"pos":43668,"len":17},"layoutType":3},{"range":{"pos":43685,"len":8},"layoutType":3},{"range":{"pos":43693,"len":15},"layoutType":3},{"range":{"pos":43708,"len":4},"layoutType":3},{"range":{"pos":43712,"len":29},"layoutType":3},{"range":{"pos":43741,"len":32},"layoutType":3},{"range":{"pos":43773,"len":29},"layoutType":3},{"range":{"pos":43802,"len":1},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":84,"mainpages":[{"lines":[{"range":{"pos":43803,"len":7},"layoutType":3},{"range":{"pos":43810,"len":7},"layoutType":3},{"range":{"pos":43817,"len":7},"layoutType":3},{"range":{"pos":43824,"len":7},"layoutType":3},{"range":{"pos":43831,"len":7},"layoutType":3},{"range":{"pos":43838,"len":7},"layoutType":3},{"range":{"pos":43845,"len":7},"layoutType":3},{"range":{"pos":43852,"len":4},"layoutType":3},{"range":{"pos":43856,"len":1},"layoutType":3},{"range":{"pos":43857,"len":1},"layoutType":3},{"range":{"pos":43858,"len":1},"layoutType":3},{"range":{"pos":43859,"len":1},"layoutType":3},{"range":{"pos":43860,"len":7},"layoutType":3},{"range":{"pos":43867,"len":7},"layoutType":3},{"range":{"pos":43874,"len":7},"layoutType":3},{"range":{"pos":43881,"len":7},"layoutType":3},{"range":{"pos":43888,"len":7},"layoutType":3},{"range":{"pos":43895,"len":5},"layoutType":3},{"range":{"pos":43900,"len":28},"layoutType":3},{"range":{"pos":43928,"len":19},"layoutType":3},{"range":{"pos":43947,"len":2},"layoutType":3},{"range":{"pos":43949,"len":8},"layoutType":3},{"range":{"pos":43957,"len":28},"layoutType":3},{"range":{"pos":43985,"len":6},"layoutType":3},{"range":{"pos":43991,"len":28},"layoutType":3},{"range":{"pos":44019,"len":14},"layoutType":3},{"range":{"pos":44033,"len":6},"layoutType":3},{"range":{"pos":44039,"len":3},"layoutType":3},{"range":{"pos":44042,"len":8},"layoutType":3},{"range":{"pos":44050,"len":28},"layoutType":3},{"range":{"pos":44078,"len":1},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":85,"mainpages":[{"lines":[{"range":{"pos":44079,"len":7},"layoutType":3},{"range":{"pos":44086,"len":28},"layoutType":3},{"range":{"pos":44114,"len":14},"layoutType":3},{"range":{"pos":44128,"len":6},"layoutType":3},{"range":{"pos":44134,"len":3},"layoutType":3},{"range":{"pos":44137,"len":8},"layoutType":3},{"range":{"pos":44145,"len":28},"layoutType":3},{"range":{"pos":44173,"len":1},"layoutType":3},{"range":{"pos":44174,"len":9},"layoutType":3},{"range":{"pos":44183,"len":7},"layoutType":3},{"range":{"pos":44190,"len":5},"layoutType":3},{"range":{"pos":44195,"len":4},"layoutType":3},{"range":{"pos":44199,"len":4},"layoutType":3},{"range":{"pos":44203,"len":4},"layoutType":3},{"range":{"pos":44207,"len":2},"layoutType":3},{"range":{"pos":44209,"len":4},"layoutType":3},{"range":{"pos":44213,"len":4},"layoutType":3},{"range":{"pos":44217,"len":4},"layoutType":3},{"range":{"pos":44221,"len":2},"layoutType":3},{"range":{"pos":44223,"len":4},"layoutType":3},{"range":{"pos":44227,"len":4},"layoutType":3},{"range":{"pos":44231,"len":4},"layoutType":3},{"range":{"pos":44235,"len":2},"layoutType":3},{"range":{"pos":44237,"len":4},"layoutType":3},{"range":{"pos":44241,"len":4},"layoutType":3},{"range":{"pos":44245,"len":4},"layoutType":3},{"range":{"pos":44249,"len":1},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":86,"mainpages":[{"lines":[{"range":{"pos":44250,"len":7},"layoutType":3},{"range":{"pos":44257,"len":5},"layoutType":3},{"range":{"pos":44262,"len":6},"layoutType":3},{"range":{"pos":44268,"len":63},"layoutType":3},{"range":{"pos":44331,"len":20},"layoutType":3},{"range":{"pos":44351,"len":5},"layoutType":3},{"range":{"pos":44356,"len":16},"layoutType":3},{"range":{"pos":44372,"len":47},"layoutType":3},{"range":{"pos":44419,"len":18},"layoutType":3},{"range":{"pos":44437,"len":1},"layoutType":3},{"range":{"pos":44438,"len":7},"layoutType":3},{"range":{"pos":44445,"len":4},"layoutType":3},{"range":{"pos":44449,"len":4},"layoutType":3},{"range":{"pos":44453,"len":4},"layoutType":3},{"range":{"pos":44457,"len":5},"layoutType":3},{"range":{"pos":44462,"len":54},"layoutType":3},{"range":{"pos":44516,"len":11},"layoutType":3},{"range":{"pos":44527,"len":54},"layoutType":3},{"range":{"pos":44581,"len":11},"layoutType":3},{"range":{"pos":44592,"len":10},"layoutType":3},{"range":{"pos":44602,"len":55},"layoutType":3}]}]},{"section":{"pos":44762},"isSecFirstPage":false,"pageNum":87,"mainpages":[{"lines":[{"range":{"pos":44657,"len":12},"layoutType":3},{"range":{"pos":44669,"len":12},"layoutType":3},{"range":{"pos":44681,"len":56},"layoutType":3},{"range":{"pos":44737,"len":11},"layoutType":3},{"range":{"pos":44748,"len":15},"layoutType":3}]}]},{"section":{"pos":46351},"isSecFirstPage":true,"pageNum":88,"mainpages":[{"lines":[{"range":{"pos":44763,"len":7},"layoutType":3},{"range":{"pos":44770,"len":6},"layoutType":3},{"range":{"pos":44776,"len":55},"layoutType":3},{"range":{"pos":44831,"len":10},"layoutType":3},{"range":{"pos":44841,"len":5},"layoutType":3},{"range":{"pos":44846,"len":55},"layoutType":3},{"range":{"pos":44901,"len":10},"layoutType":3},{"range":{"pos":44911,"len":5},"layoutType":3},{"range":{"pos":44916,"len":55},"layoutType":3},{"range":{"pos":44971,"len":10},"layoutType":3},{"range":{"pos":44981,"len":16},"layoutType":3},{"range":{"pos":44997,"len":9},"layoutType":3},{"range":{"pos":45006,"len":5},"layoutType":3},{"range":{"pos":45011,"len":9},"layoutType":3},{"range":{"pos":45020,"len":12},"layoutType":3},{"range":{"pos":45032,"len":8},"layoutType":3},{"range":{"pos":45040,"len":12},"layoutType":3}]}]},{"section":{"pos":46351},"isSecFirstPage":false,"pageNum":89,"mainpages":[{"lines":[{"range":{"pos":45052,"len":7},"layoutType":3},{"range":{"pos":45059,"len":4},"layoutType":3},{"range":{"pos":45063,"len":10},"layoutType":3},{"range":{"pos":45073,"len":12},"layoutType":3},{"range":{"pos":45085,"len":8},"layoutType":3},{"range":{"pos":45093,"len":4},"layoutType":3},{"range":{"pos":45097,"len":8},"layoutType":3},{"range":{"pos":45105,"len":8},"layoutType":3},{"range":{"pos":45113,"len":9},"layoutType":3},{"range":{"pos":45122,"len":8},"layoutType":3},{"range":{"pos":45130,"len":10},"layoutType":3},{"range":{"pos":45140,"len":12},"layoutType":3},{"range":{"pos":45152,"len":9},"layoutType":3},{"range":{"pos":45161,"len":43},"layoutType":3}]}]},{"section":{"pos":46351},"isSecFirstPage":false,"pageNum":90,"mainpages":[{"lines":[{"range":{"pos":45204,"len":8},"layoutType":3},{"range":{"pos":45212,"len":5},"layoutType":3},{"range":{"pos":45217,"len":25},"layoutType":3},{"range":{"pos":45242,"len":5},"layoutType":3},{"range":{"pos":45247,"len":3},"layoutType":3},{"range":{"pos":45250,"len":13},"layoutType":3},{"range":{"pos":45263,"len":12},"layoutType":3},{"range":{"pos":45275,"len":29},"layoutType":3},{"range":{"pos":45304,"len":12},"layoutType":3},{"range":{"pos":45316,"len":12},"layoutType":3},{"range":{"pos":45328,"len":22},"layoutType":3},{"range":{"pos":45350,"len":12},"layoutType":3},{"range":{"pos":45362,"len":7},"layoutType":3},{"range":{"pos":45369,"len":8},"layoutType":3}]}]},{"section":{"pos":46351},"isSecFirstPage":false,"pageNum":91,"mainpages":[{"lines":[{"range":{"pos":45377,"len":6},"layoutType":3},{"range":{"pos":45383,"len":5},"layoutType":3},{"range":{"pos":45388,"len":4},"layoutType":3},{"range":{"pos":45392,"len":6},"layoutType":3},{"range":{"pos":45398,"len":4},"layoutType":3},{"range":{"pos":45402,"len":8},"layoutType":3},{"range":{"pos":45410,"len":32},"layoutType":3},{"range":{"pos":45442,"len":2},"layoutType":3},{"range":{"pos":45444,"len":16},"layoutType":3},{"range":{"pos":45460,"len":12},"layoutType":3},{"range":{"pos":45472,"len":18},"layoutType":3},{"range":{"pos":45490,"len":12},"layoutType":3},{"range":{"pos":45502,"len":14},"layoutType":3},{"range":{"pos":45516,"len":12},"layoutType":3},{"range":{"pos":45528,"len":1},"layoutType":3},{"range":{"pos":45529,"len":6},"layoutType":3},{"range":{"pos":45535,"len":11},"layoutType":3},{"range":{"pos":45546,"len":43},"layoutType":3},{"range":{"pos":45589,"len":8},"layoutType":3}]}]},{"section":{"pos":46351},"isSecFirstPage":false,"pageNum":92,"mainpages":[{"lines":[{"range":{"pos":45597,"len":9},"layoutType":3},{"range":{"pos":45606,"len":14},"layoutType":3},{"range":{"pos":45620,"len":17},"layoutType":3},{"range":{"pos":45637,"len":9},"layoutType":3},{"range":{"pos":45646,"len":20},"layoutType":3},{"range":{"pos":45666,"len":55},"layoutType":3},{"range":{"pos":45721,"len":10},"layoutType":3},{"range":{"pos":45731,"len":55},"layoutType":3},{"range":{"pos":45786,"len":10},"layoutType":3},{"range":{"pos":45796,"len":55},"layoutType":3},{"range":{"pos":45851,"len":10},"layoutType":3},{"range":{"pos":45861,"len":55},"layoutType":3},{"range":{"pos":45916,"len":10},"layoutType":3},{"range":{"pos":45926,"len":55},"layoutType":3},{"range":{"pos":45981,"len":10},"layoutType":3},{"range":{"pos":45991,"len":1},"layoutType":3},{"range":{"pos":45992,"len":8},"layoutType":3},{"range":{"pos":46000,"len":23},"layoutType":3},{"range":{"pos":46023,"len":13},"layoutType":3},{"range":{"pos":46036,"len":8},"layoutType":3},{"range":{"pos":46044,"len":16},"layoutType":3},{"range":{"pos":46060,"len":13},"layoutType":3},{"range":{"pos":46073,"len":17},"layoutType":3},{"range":{"pos":46090,"len":14},"layoutType":3},{"range":{"pos":46104,"len":16},"layoutType":3},{"range":{"pos":46120,"len":1},"layoutType":3},{"range":{"pos":46121,"len":11},"layoutType":3},{"range":{"pos":46132,"len":8},"layoutType":3},{"range":{"pos":46140,"len":9},"layoutType":3}]}]},{"section":{"pos":46351},"isSecFirstPage":false,"pageNum":93,"mainpages":[{"lines":[{"range":{"pos":46149,"len":14},"layoutType":3},{"range":{"pos":46163,"len":1},"layoutType":3},{"range":{"pos":46164,"len":11},"layoutType":3},{"range":{"pos":46175,"len":9},"layoutType":3},{"range":{"pos":46184,"len":10},"layoutType":3},{"range":{"pos":46194,"len":10},"layoutType":3},{"range":{"pos":46204,"len":1},"layoutType":3},{"range":{"pos":46205,"len":12},"layoutType":3},{"range":{"pos":46217,"len":10},"layoutType":3},{"range":{"pos":46227,"len":17},"layoutType":3},{"range":{"pos":46244,"len":27},"layoutType":3},{"range":{"pos":46271,"len":1},"layoutType":3},{"range":{"pos":46272,"len":8},"layoutType":3},{"range":{"pos":46280,"len":6},"layoutType":3},{"range":{"pos":46286,"len":12},"layoutType":3},{"range":{"pos":46298,"len":10},"layoutType":3},{"range":{"pos":46308,"len":11},"layoutType":3},{"range":{"pos":46319,"len":12},"layoutType":3},{"range":{"pos":46331,"len":13},"layoutType":3},{"range":{"pos":46344,"len":1},"layoutType":3},{"range":{"pos":46345,"len":6},"layoutType":3}]}]}]}')
  }

}

]);


