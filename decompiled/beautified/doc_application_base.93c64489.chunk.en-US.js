(window.webpackJsonp = window.webpackJsonp || []).push([
    ["59d0"], {
        "0802": function(e, t, n) {
            "use strict";
            n.r(t);
            var a = {};
            n.r(a), n.d(a, "getVisibleIds", (function() {
                return Oe
            }));
            var r = n("10b1"),
                i = n.n(r),
                o = n("559a"),
                s = n.n(o),
                c = n("a9d8"),
                l = n.n(c),
                d = n("6b8d"),
                u = n.n(d),
                p = n("6633"),
                h = n.n(p),
                f = (n("6235"), n("2c4e")),
                m = n("147c"),
                g = n("e494");

            function v() {
                this.initialize()
            }
            v.prototype = new m.h, v.prototype.initialize = function() {
                this.objType = g.a.OType_Custom, window.g_rpt.registerNewObject(this)
            }, v.prototype.applySvrData = function(e) {
                this.private = e.data, this.objID = e.id, this.vector = e.data.childs
            }, v.prototype.getChilds = function() {
                return this.private.childs
            }, v.prototype.getObjID = function() {
                return this.objID
            }, v.prototype.appChild = function(e) {
                this.push(e)
            }, v.prototype.insertChild = function(e, t) {
                this.insert(e, t)
            }, v.prototype.removeChild = function(e) {
                this.remove(e)
            }, v.prototype.moveChild = function(e, t) {
                this.move(e, t)
            }, v.prototype.setChild = function(e, t) {
                this.set(e, t)
            }, v.prototype.forward = function(e) {
                switch (e.opType) {
                    case g.a.otInsert:
                        this.private.childs.splice(e.pos, 0, e.data);
                        break;
                    case g.a.otRemove:
                        this.private.childs.splice(e.pos, 1);
                        break;
                    case g.a.otMove:
                        this.private.childs.splice(e.pos, 1), this.private.childs.splice(e.pos + e.offset, 0, e.data);
                        break;
                    case g.a.otModify:
                        this.private.childs[e.pos] = e.data;
                        break;
                    case g.a.otReplaceData:
                        var t = this.private;
                        this.private = e.data, e.data = t
                }
            }, v.prototype.backward = function(e) {
                var t = new Object;
                switch (t.object = e.object, t.pos = e.pos, e.opType) {
                    case g.a.otInsert:
                        t.opType = g.a.otRemove, t.data = e.data;
                        break;
                    case g.a.otRemove:
                        t.opType = g.a.otInsert, t.data = e.data;
                        break;
                    case g.a.otMove:
                        t.opType = g.a.otMove, t.pos = e.pos + e.offset, t.offset = -e.offset, t.data = e.data;
                        break;
                    case g.a.otModify:
                        t.opType = g.a.otModify, t.oldData = e.data, t.data = e.oldData;
                        break;
                    case g.a.otReplaceData:
                        t = e
                }
                this.forward(t)
            };
            var y = v,
                w = n("134e"),
                b = n.n(w);

            function C() {
                this.operates = new Array, this.customOp = new Map, this.newObjects = new Array, this.modifyObjects = new Array, this.command = {}, this.mainOperstes = {}, this.dataVersion = -1, this.isLocal = !0, this.isSelf = !0, this.isVerOfCurExec = !0, this.extRanges = null, this.closed = !1, this.taskVer = -1, this.bornTaskVer = -1, this.topOps = null
            }
            C.prototype.backward = function() {
                for (var e = this.operates.length - 1; e >= 0; e--) {
                    var t = this.operates[e];
                    t.obj.backward(t), t.obj._fireChanged(t)
                }
            }, C.prototype.forward = function() {
                for (var e = this.operates.length, t = 0; t < e; t++) {
                    var n = this.operates[t];
                    window.g_rpt.delayLoadObj.has(n.obj) || (window.g_rpt.isFilterForward(n.obj) || n.obj.forward(n), n.obj._fireChanged(n))
                }
            }, C.prototype.swapExtObjRanges = function(e) {
                var t = window.g_rpt;
                if (null != this.extRanges && null != t.getTransDepositedContainer()) {
                    var n = this;
                    t.getTransDepositedContainer().transDepositedGetArray().forEach((function(t) {
                        if (null == t.transDepositedInstall || null == t.transDepositedClone) console.error("ext object not transDepositedInstall or  transDepositedClone function");
                        else {
                            var a = n.extRanges.get(t);
                            null != a && t.transDepositedInstall(e ? a.beginRgs : a.endRgs, n, e)
                        }
                    }))
                }
            }, C.prototype.rollback = function() {
                this.complete(), this.backward(!0)
            }, C.prototype.complete = function() {
                var e = this;
                this.newObjects.forEach((function(e) {
                    e.__isNew = !1, e.__modify = !1
                })), this.newObjects = null, this.modifyObjects.forEach((function(e) {
                    e.__isNew = !1, e.__modify = !1
                })), this.modifyObjects = null;
                var t = this.customOp;
                delete this.customOp, t.forEach((function(t, n) {
                    var a = [],
                        r = !1;
                    t.forEach((function(e) {
                        e instanceof Array ? e.forEach((function(e) {
                            a.push(e), r = !0
                        })) : a.push(e)
                    })), a = r ? a : t, e.operates.push({
                        obj: n,
                        opType: g.a.otModify,
                        data: a
                    })
                }))
            }, C.prototype.backwardTopObj = function() {
                if (null != this.topOps)
                    for (var e = this.topOps.length, t = 0; t < e; t++) {
                        var n = this.topOps[t];
                        n.obj.backward(n)
                    }
            }, C.prototype.beginExtObjects = function(e) {
                if (null != e) {
                    this.extRanges = new Map;
                    var t = this;
                    e.forEach((function(e) {
                        var n = e.transDepositedClone();
                        null != n && t.extRanges.set(e, {
                            beginRgs: n,
                            endRgs: null
                        })
                    }))
                }
            }, C.prototype.commitExtObjects = function(e) {
                if (null != e && void 0 !== this.extRanges) {
                    var t = this;
                    e.forEach((function(e) {
                        var n = e.transDepositedClone();
                        if (null != n) {
                            var a = t.extRanges.get(e);
                            null != a && (a.endRgs = n)
                        }
                    }))
                }
            }, C.prototype.mergeExtObjects = function(e, t) {
                if (null != e && void 0 !== t.extRanges && void 0 !== this.extRanges) {
                    var n = this;
                    e.forEach((function(e) {
                        var a = t.extRanges.get(e),
                            r = n.extRanges.get(e);
                        null != a && null != r && (r.endRgs = a.endRgs)
                    }))
                }
            }, C.prototype.isLocalTransact = function() {
                return this.isLocal
            }, C.prototype.getDataVersion = function() {
                return this.dataVersion
            }, C.prototype.setDataVersion = function(e) {
                this.dataVersion = e
            }, C.prototype.setSrcCommand = function(e) {
                this.command.srcCommand = e
            }, C.prototype.getSrcCommand = function(e) {
                return this.command.srcCommand
            }, C.prototype.addCommand = function(e) {
                this.command.cmds.push(e)
            }, C.prototype.addCommand = function(e) {
                return this.command.cmds
            }, C.prototype.addMainObjectOperates = function(e, t) {
                return !(!e.isMainObject() || 0 == t.length) && (this.mainOperstes[e.getObjID()] = t, !0)
            }, C.prototype.getMainObjectOperates = function(e) {
                return this.mainOperstes[e]
            }, C.prototype.registerNewObject = function(e) {
                e.__isNew = !0, this.newObjects.push(e)
            }, C.prototype.addDataNotify = function(e) {
                if (!e.__isNew && !e.__modify) {
                    e.__modify = !0, this.modifyObjects.push(e);
                    var t = {};
                    k(e.private, t), this.addRelaceDataOp(e, t)
                }
            }, C.prototype.addRelaceDataOp = function(e, t) {
                if (!e.__isNew) {
                    var n = {
                        obj: e,
                        opType: g.a.otReplaceData,
                        data: t
                    };
                    this.operates.push(n), e._fireChanged(n)
                }
            }, C.prototype.addVectorOp = function(e, t, n, a, r, i) {
                if (!e.__isNew) {
                    var o = {
                        obj: e,
                        opType: t,
                        pos: n,
                        data: a
                    };
                    null != r && (o.oldData = r), null != i && (o.offset = i), this.operates.push(o), e._fireChanged(o)
                }
            }, C.prototype.addCustomOp = function(e, t) {
                e.__isNew || (this.customOp.has(e) || this.customOp.set(e, []), this.customOp.get(e).push(t), e._fireChanged({
                    obj: e,
                    data: t
                }))
            }, C.prototype.addServerOperate = function(e) {
                this.operates.push(e)
            };
            var k = function e(t, n) {
                    n = n || {};
                    for (var a in t)
                        if (null === t[a]) n[a] = t[a];
                        else if ("object" === b()(t[a])) {
                        var r = t[a].constructor;
                        n[a] = r === Array ? [] : {}, r === Object && r === Array ? e(t[a], n[a]) : n[a] = t[a]
                    } else n[a] = t[a];
                    return n
                },
                T = C,
                R = 0,
                I = 1,
                O = 2;

            function _() {
                this.customFactory = null, this.defaultFactory = new Q, this.workspace = null, this.transDepositedContainer = null, this.commandProc = null, this.versionTagMap = new Map, this.enableMarkCustomNewest = !1, this.resetRepertory(this)
            }
            _.prototype.resetRepertory = function(e) {
                e.newObjMap = new Object, e.topObjMap = new Object, e.curTopOps = new Array, e.transacts = new Array, e.curTransact = null, e.curVersion = -1, e.baseVersion = -1, e.initVersion = -1, e.reachVersion = -1, e.taskVersion = -1, e.lockVersion = -1, e.undoSteps = 0, e.undoLocalSteps = 0, e.lockUndoSteps = -1, e.transLevel = 0, e.needSendToSvr = !0, e.transExt = [], e.destroyedExtRanges = {}, e.delayLoadObj = new Set, null != e.workspace && (e.workspace.documents = []), e.bornTaskVerUndo = new Set, e.curBornTaskVerUndo = new Map, e.curLastUndoTrans = null, delete e._canUndoDataVersionBeforeInit, e.canRedoBeforeInit = !1, e.curChangeLogVersion = -1
            }, _.prototype.setEnableMarkCustomNewest = function(e) {
                this.enableMarkCustomNewest = e
            }, _.prototype.isFilterForward = function(e) {
                return !!this.enableMarkCustomNewest && !(!e.newest || e.objType != g.a.OType_Custom)
            }, _.prototype.getChangeLogVersion = function() {
                return this.curChangeLogVersion
            }, _.prototype.canUndoBeforeInit = function() {
                if (!this._canUndoDataVersionBeforeInit) return !1;
                for (var e = this._canUndoDataVersionBeforeInit.length - 1; e >= 0; --e) {
                    var t = this._canUndoDataVersionBeforeInit[e];
                    if ("over" === t.banUndo) return !1;
                    if (window.__WPSENV__.conn_id === t.connId && "cur" !== t.banUndo) return !0
                }
                return !1
            }, _.prototype.beginTransact = function() {
                if (0 == this.transLevel) {
                    if (null != this.curTransact) return;
                    this.curTransact = new T, this.curTransact.beginExtObjects(this.transDepositedContainer.transDepositedGetArray())
                }
                this.transLevel++
            }, _.prototype.endTransact = function() {
                var e = arguments.length > 0 && void 0 !== arguments[0] && arguments[0],
                    t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : g.a.ctCommit;
                if (!(this.transLevel <= 0) && null != this.curTransact)
                    if (!0 === e) this.curTransact.rollback(), this.curTransact = null, this.transLevel = 0;
                    else if (0 == --this.transLevel) {
                    this.curTransact.complete(), this.clearInvalidTransacts(!0, !0, !1), this.curTransact.commitExtObjects(this.transDepositedContainer.transDepositedGetArray()), this.needSendToSvr || (t === g.a.ctCommit_Merge ? t = g.a.ctCommit_UnClose : t === g.a.ctCommit_MergeAndClose && (t = g.a.ctCommit));
                    var n = !1,
                        a = !1;
                    switch (t) {
                        case g.a.ctCommit_UnClose:
                            n = !1, a = !1;
                            break;
                        case g.a.ctCommit_Merge:
                            n = !0, a = !1;
                            break;
                        case g.a.ctCommit_MergeAndClose:
                            n = !0, a = !0;
                            break;
                        case g.a.ctCommit:
                        default:
                            n = !1, a = !0
                    }
                    if (n && this.isTransactCanMerge()) this.mergeToLastTransact(this.curTransact), a && this.closeLastTransact();
                    else {
                        this.needBackwardCurTransact() ? (this.curTransact.backward(), this.closeLastTransact(), this.curTransact.forward(), !0) : this.closeLastTransact(), this.canMergeToLocalCommand(this.curTransact) ? (this.mergeToLastTransact(this.curTransact), a && this.closeLastTransact()) : (this.curVersion++, this.curTransact.setDataVersion(this.curVersion), this.transacts.push(this.curTransact), a && this.closeLastTransact(), f.default.dispatchEvent(f.default.names.TRANSACT_CHANGED))
                    }
                    this.curTransact = null, this.transacts.length !== this.getCurTransactIndex() + 1 && console.error("endTransact:version not match!")
                }
            }, _.prototype.isInTransaction = function() {
                return this.transLevel > 0
            }, _.prototype.closeLastTransact = function() {
                var e = this.transacts.length;
                if (0 == e) return !1;
                var t = this.transacts[e - 1];
                return !t.closed && (t.closed = !0, !this.needSendToSvr || this.sendCommandToSvr(t))
            }, _.prototype.dropLastTransact = function() {
                this.undo(), this.clearInvalidTransacts(!0, !1, !0), f.default.dispatchEvent(f.default.names.TRANSACT_CHANGED)
            }, _.prototype.isTransactCanMerge = function() {
                var e = this.transacts.length;
                return 0 != e && !this.transacts[e - 1].closed
            }, _.prototype.getLastLocalCommand = function() {
                var e = this.transacts.length;
                return 0 == e ? null : this.transacts[e - 1].localCommand
            }, _.prototype.undo = function() {
                var e = this.undoLocalVersion();
                return null != e && this.undoLocalSteps++, this._getUndoCate() !== O && this.undoSteps++, f.default.dispatchEvent(f.default.names.TRANSACT_CHANGED), e
            }, _.prototype.undoLocalVersion = function() {
                if (this.curVersion > this.baseVersion) {
                    var e = D(this);
                    if (void 0 !== e) return e
                }
                return null
            }, _.prototype.undoServerVersion = function() {
                if (this.curVersion == this.baseVersion) {
                    var e = D(this);
                    if (null != e) return this.baseVersion--, e
                }
                return null
            }, _.prototype.redo = function() {
                var e = null;
                return this.canRedoLocal() && null != (e = this.redoVersion()) && this.undoLocalSteps--, this.undoSteps--, f.default.dispatchEvent(f.default.names.TRANSACT_CHANGED), e
            }, _.prototype.redoVersion = function() {
                var e = A(this);
                return null == e || e.isLocalTransact() ? null : (this.baseVersion++, e)
            }, _.prototype._getUndoCate = function() {
                for (var e = this.getCurTransactIndex(); e >= 0; e--) {
                    var t = this.transacts[e];
                    if ("over" === t.banUndo) return R;
                    if ("cur" !== t.banUndo && 1 == t.isSelf) return t.versionTag && this.versionTagMap.get(t.versionTag) < this.transacts[0].dataVersion ? R : I
                }
                return this.canUndoBeforeInit() ? O : R
            }, _.prototype.canUndo = function() {
                return this._getUndoCate() != R && this.curVersion > this.lockVersion
            }, _.prototype.canUndoLocal = function() {
                return this.curVersion > this.baseVersion
            }, _.prototype.canRedo = function() {
                return this.undoSteps > 0 && this.undoSteps > this.lockUndoSteps || this.canRedoBeforeInit || this.getReplicaCanRedo()
            }, _.prototype.getReplicaCanRedo = function() {
                for (var e = this.getCurTransactIndex(); e >= 0; e--) {
                    var t = this.transacts[e];
                    if (t.isUndoVersion && t.isSelf && !t.banRedo) return !0
                }
                return !1
            }, _.prototype.markLastTransactBanUndo = function() {
                for (var e = this.getCurTransactIndex(); e >= 0; e--) {
                    var t = this.transacts[e];
                    if ("over" === t.banUndo) return;
                    if ("cur" !== t.banUndo && t.isSelf) {
                        t.banUndo = "cur";
                        break
                    }
                }
            }, _.prototype.markLastTransactBanRedo = function() {
                for (var e = this.getCurTransactIndex(); e >= 0; e--) {
                    var t = this.transacts[e];
                    if ("over" === t.banUndo) return;
                    if (t.isSelf && t.isUndoVersion && !t.banRedo) {
                        t.banRedo = !0;
                        break
                    }
                }
            }, _.prototype.markAllTransactBanRedo = function() {
                for (var e = this.getCurTransactIndex(); e >= 0; e--) {
                    var t = this.transacts[e];
                    if ("over" === t.banUndo) return;
                    t.isSelf && t.isUndoVersion && !t.banRedo && (t.banRedo = !0)
                }
            }, _.prototype.canRedoLocal = function() {
                return this.undoSteps > 0 && this.undoLocalSteps > 0
            }, _.prototype.getTransact = function(e) {
                var t = this.getTransactIndex(e);
                return t >= this.transacts.length || t < 0 ? null : this.transacts[t]
            }, _.prototype.getNextRedoTransact = function() {
                var e = this.getCurTransactIndex() + 1;
                return e < this.transacts.length && e >= 0 ? this.transacts[e] : null
            }, _.prototype.getBaseVersion = function() {
                return this.baseVersion
            }, _.prototype.getCurrentVersion = function() {
                return this.curVersion
            }, _.prototype.getCurTaskVersion = function() {
                return this.taskVersion
            }, _.prototype.getInitialVersion = function() {
                return this.initVersion
            }, _.prototype.getCurrentTransact = function() {
                return this.curTransact
            }, _.prototype.getTransactIndex = function(e) {
                return window.g_rpt.transacts.length > 0 ? e - window.g_rpt.transacts[0].dataVersion : e - this.initVersion - 1
            }, _.prototype.getCurTransactIndex = function() {
                return this.getTransactIndex(this.curVersion)
            }, _.prototype.applyServerInitData = function(e) {
                if (null == e.versions) return console.log("server data error: ", e), {};
                this.resetRepertory(this), e.canUndoDataVersionBeforeInit && (this._canUndoDataVersionBeforeInit = e.canUndoDataVersionBeforeInit), e.canRedoBeforeInit && (this.canRedoBeforeInit = e.canRedoBeforeInit), U(e, this), this.assembleNewObjects(e, this);
                var t = this.playDocumentInit(e, this);
                return f.default.dispatchEvent(f.default.names.TRANSACT_CHANGED), t
            }, _.prototype.clearInvalidTransacts = function(e, t, n) {
                var a = this.getCurTransactIndex() + 1,
                    r = this.transacts.length - a;
                if (r > 0) {
                    if (t && (this.transExt = this.transacts.slice(a, a + r).concat(this.transExt)), n)
                        for (var i = this.transacts.slice(a, a + r), o = i.length - 1; o >= 0; --o) i[o].backwardTopObj();
                    for (var s = a; s < this.transacts.length; ++s) {
                        var c = this.transacts[s];
                        this.destroyedExtRanges[c.bornTaskVer] = c.extRanges
                    }
                    this.transacts.splice(a, r)
                }
                null != e && 1 == e && (this.undoSteps = 0, this.undoLocalSteps = 0, this.lockUndoSteps = -1)
            }, _.prototype.applyServerVersions = function(e) {
                var t = arguments.length > 1 && void 0 !== arguments[1] && arguments[1],
                    n = this;
                if (n.curBornTaskVerUndo.clear(), n.curLastUndoTrans = null, null == e.versions || this.isInitializeData(e)) return console.error("server data error: ", e), null;
                if (this.canUndoLocal()) {
                    var a = this.transacts[this.getCurTransactIndex()];
                    a.commitExtObjects(this.transDepositedContainer.transDepositedGetArray())
                }
                this.delayLoadObj.clear(), this.assembleNewObjects(e, this);
                var r = j(e, this, t),
                    i = N(e, this),
                    o = [],
                    s = e.versions.length,
                    c = F(e, this);
                H(c, e, this), s > 0 && this.clearInvalidTransacts(!1, !1, !0);
                var l = 0;
                if (s > 0)
                    for (var d = 0; d < s && n.transExt.length > 0; ++d) {
                        var u = e.versions[d];
                        if (x(u)) {
                            l = u.dataVer - n.baseVersion - 1;
                            break
                        }
                    } else l = Math.max(0, e.curDataVer - n.baseVersion);
                if (n.transExt.length > 0 && s > 0)
                    for (var p = n.transExt.length - 1; p >= l; --p) n.transExt[p].backwardTopObj();
                for (d = 0; d < l && l <= n.transExt.length; ++d) {
                    var h = n.transExt[d];
                    n.transacts.push(h), o.push(h), n.baseVersion = n.baseVersion + 1, h.setDataVersion(n.baseVersion), A(n)
                }
                n.transExt = 0 == s ? n.transExt.splice(l) : [];
                for (d = 0; d < s; d++) {
                    u = e.versions[d];
                    null != (h = S(u, window.g_rpt)) && (o.push(h), E(h, u, window.g_rpt)), u.type === g.a.vtDataVersion ? A(this) : u.type === g.a.vtLocCommandVersion && playLocalCommand(u)
                }
                var m = P(e, this);
                c.forEach((function(e) {
                    null != e.newest && (e.newest = !1)
                })), B(e, this, o, i), U(e, this), null != e.undoSteps && (this.undoSteps = e.undoSteps + this.undoLocalSteps), f.default.dispatchEvent(f.default.names.TRANSACT_CHANGED), this.delayLoadObj.clear(), this.restoreExtObjRanges();
                var v = {
                    localVersions: r.notCommited,
                    localCommitedVersion: r.commited,
                    resetBaseVersions: i,
                    applyVersions: o,
                    shapePictureChanged: m
                };
                return v
            }, _.prototype.restoreExtObjRanges = function() {
                var e = this,
                    t = e.curLastUndoTrans;
                e.curBornTaskVerUndo.forEach((function(n, a) {
                    e.bornTaskVerUndo.add(a), (null == t || n.taskVer > t.taskVer) && (t = n)
                })), null != t && t.swapExtObjRanges(t != e.curLastUndoTrans), e.curBornTaskVerUndo.clear(), e.curLastUndoTrans = null
            }, _.prototype.updateExtObjectsAfterApply = function() {
                var e = this.getCurTransactIndex();
                e + 1 == this.transacts.length && 0 <= e && this.transacts[e].commitExtObjects(this.transDepositedContainer.transDepositedGetArray())
            }, _.prototype.isInitializeData = function(e) {
                return !(!e.versions || 1 != e.versions.length || e.versions[0].type != g.a.vtInitialData)
            }, _.prototype.setCustomFactory = function(e) {
                this.customFactory = e
            }, _.prototype.setTransDepositedContainer = function(e) {
                this.transDepositedContainer = e
            }, _.prototype.getTransDepositedContainer = function() {
                return this.transDepositedContainer
            }, _.prototype.setCommandProc = function(e) {
                this.commandProc = e
            }, _.prototype.getCustomFactory = function() {
                return this.customFactory
            }, _.prototype.setWorkspace = function(e) {
                this.workspace = e, this.registerServerObject(1, this.workspace)
            }, _.prototype.getWorkspace = function() {
                return null === this.workspace && (this.workspace = new W, this.registerServerObject(1, this.workspace)), this.workspace
            }, _.prototype.getServerObjectByID = function(e, t) {
                return 1 === e ? this.getWorkspace() : 0 === e ? null : null != t ? t[e] : this.newObjMap[e]
            }, _.prototype.registerServerObject = function(e, t, n) {
                1 !== e && 0 !== e && (null != n ? n[e] = t : this.newObjMap[e] = t)
            }, _.prototype.registerNewObject = function(e) {
                this.curTransact && this.curTransact.registerNewObject(e)
            }, _.prototype.registerTopObject = function(e, t) {
                this.topObjMap[e] = t
            }, _.prototype.addDataNotify = function(e) {
                this.curTransact && this.curTransact.addDataNotify(e)
            }, _.prototype.addVectorOperate = function(e, t, n, a, r, i) {
                this.curTransact && this.curTransact.addVectorOp(e, t, n, a, r, i)
            }, _.prototype.addCustomOperate = function(e, t) {
                this.curTransact && this.curTransact.addCustomOp(e, t)
            }, _.prototype.createObjectForSvr = function(e, t, n) {
                var a = null;
                return null != t && this.customFactory && (a = this.customFactory.createObjectForSvr(e, t, n)), null == a && (a = this.defaultFactory.createObjectForSvr(e, t, n)), a
            }, _.prototype.createTopObjectForSvr = function(e, t, n) {
                var a = null;
                return null != t && this.customFactory && (a = this.customFactory.createTopObjectForSvr(e, t, n)), null == a && (a = this.defaultFactory.createTopObjectForSvr(e, t, n)), a
            }, _.prototype.hasSelfTransact = function() {
                for (var e = this.getCurTransactIndex(); e >= 0; e--) {
                    var t = this.transacts[e];
                    if ("over" === t.banUndo) return !1;
                    if ("cur" !== t.banUndo && 1 == t.isSelf) return !0
                }
                return !1
            }, _.prototype.mergeToLastTransact = function(e) {
                var t = this.transacts.length;
                if (0 == t) return !1;
                var n = this.transacts[t - 1];
                if (e.operates.forEach((function(e) {
                        n.operates.push(e)
                    })), null != e.localCommand)
                    if (null == n.localCommand) n.localCommand = e.localCommand, console.error("localCommand not diff!");
                    else if (null != this.commandProc) {
                    var a = this.commandProc.mergeLocalCommand(n.localCommand, e.localCommand);
                    n.mergeExtObjects(this.transDepositedContainer.transDepositedGetArray(), e), 0 == a && console.error("command type not diff!")
                }
                return !1
            }, _.prototype.canMergeToLocalCommand = function(e) {
                var t = this.transacts.length;
                if (0 == t) return !1;
                var n = this.transacts[t - 1];
                return !(!this.needSendToSvr || null == this.commandProc || !this.commandProc.hasCommandQueue()) && this.commandProc.canMergeLocalCommand(n.localCommand, e.localCommand)
            }, _.prototype.sendCommandToSvr = function(e) {
                if (e && null != e.localCommand && null != this.commandProc) {
                    var t = this.commandProc;
                    if (t.needAuxOps && t.needAuxOps(e.localCommand) && t.exportAuxOpsToCommand(e, e.localCommand), t.trsTransact && t.reverseTrsTransact) {
                        var n = this.transacts,
                            a = n.length - 1;
                        if (!e.localOnly && !e.localCommand.param.isComposing && a > 0 && n[a - 1].localOnly) {
                            e.backward();
                            var r = [],
                                i = {};
                            n.splice(a, 1);
                            var o = e.localCommand.param.pos;
                            for (--a; a >= 0; --a) {
                                var s = n[a];
                                if (!s.localOnly) break;
                                n.splice(a, 1), r.push(s), s.backward(), e.dataVersion = s.dataVersion, s._localCommand.param.pos >= o && (i[s.localCommand.param.localId] = !0), t.reverseTrsTransact(e, s)
                            }
                            n.push(e), e.forward(), r.reverse(), r.forEach((function(a) {
                                ++a.dataVersion, i[a.localCommand.param.localId] && t.trsTransact(a, e), n.push(a), a.forward()
                            }))
                        }
                        if (e.localOnly && a > 0 && n[a - 1].localOnly) {
                            for (var c = e._localCommand.param.pos, l = [], d = a - 1; d >= 0; --d) {
                                var u = n[d];
                                if (!u.localOnly) break;
                                if (!(u._localCommand.param.pos >= c)) break;
                                l.push(u)
                            }
                            l.length && (e.backward(), l.forEach((function(e) {
                                e.backward()
                            })), n.splice(a, 1), n.splice(a - l.length, 0, e), e.dataVersion -= l.length, e.forward(), l.reverse().forEach((function(n) {
                                ++n.dataVersion, t.trsTransact(n, e), n.forward()
                            })))
                        }
                    }
                    return t.sendCommand(e.localCommand)
                }
                return !1
            }, _.prototype.adjustTransactsQueueForLocalOnly = function() {
                var e = this.commandProc;
                if (e.trsTransact && e.reverseTrsTransact) {
                    var t = this.transacts,
                        n = t[t.length - 1],
                        a = t.length - 1;
                    if (!n.localOnly && a > 0 && t[a - 1].localOnly) {
                        n.backward();
                        var r = [],
                            i = {};
                        t.splice(a, 1);
                        var o = n.localCommand.param.pos;
                        for (--a; a >= 0; --a) {
                            var s = t[a];
                            if (!s.localOnly) break;
                            t.splice(a, 1), r.push(s), s.backward(), n.dataVersion = s.dataVersion, s._localCommand.param.pos >= o && (i[s.localCommand.param.localId] = !0), e.reverseTrsTransact(n, s)
                        }
                        return t.push(n), n.forward(), r.reverse(), r.forEach((function(a) {
                            ++a.dataVersion, i[a.localCommand.param.localId] && e.trsTransact(a, n), t.push(a), a.forward()
                        })), n
                    }
                }
                return !1
            }, _.prototype.undoLocalTransact = function(e) {
                var t = this;
                if (this.commandProc.reverseTrsTransact) {
                    var n = this.transacts,
                        a = n.findLastIndex((function(t) {
                            return t.localOnly && t.localCommand && t.localCommand.param.localId === e
                        }));
                    if (a >= 0) {
                        for (var r = [], i = n.length - 1; i > a; --i) {
                            var o = n[i];
                            o.backward(), r.push(o), n.splice(i, 1)
                        }
                        r.reverse();
                        var s = n[a];
                        return s.backward(), n.splice(a, 1), r.length && r.forEach((function(e) {
                            t.commandProc.reverseTrsTransact(e, s), --e.dataVersion, e.forward(), n.push(e)
                        })), --this.curVersion, s
                    }
                    return null
                }
            }, _.prototype.getLocalOnlyTransact = function() {
                for (var e = [], t = this.transacts, n = t.length - 1; n >= 0; --n) {
                    var a = t[n];
                    if (!a.localOnly) break;
                    e.push(a)
                }
                return e.reverse()
            }, _.prototype.needBackwardCurTransact = function() {
                var e = this.transacts;
                return e.length > 1 && (!e[e.length - 1].localOnly && e[e.length - 2].localOnly)
            };
            var S = function(e, t) {
                    var n = e.ops,
                        a = new T;
                    return e.__topOps = new Array, n.forEach((function(n) {
                        var r = t.getServerObjectByID(n.id);
                        if (null != r) {
                            var i = r.objType,
                                o = void 0;
                            switch (n.opt) {
                                case g.a.otReplaceData:
                                    o = {
                                        obj: r,
                                        opType: n.opt,
                                        data: n.data
                                    };
                                    break;
                                case g.a.otInsert:
                                case g.a.otMove:
                                case g.a.otRemove:
                                case g.a.otModify:
                                    if (i == g.a.OType_Data) return void console.error("op type not math object type!");
                                    i == g.a.OType_Vector || i == g.a.OType_Delay_Vector ? (o = {
                                        obj: r,
                                        opType: n.opt,
                                        data: n.data,
                                        pos: n.pos
                                    }, void 0 !== n.oldData && (o.oldData = n.oldData), void 0 !== n.offset && (o.offset = n.offset)) : (o = {
                                        obj: r,
                                        opType: n.opt,
                                        data: n.data
                                    }, null != n.pos && (o.pos = n.pos), null != n.offset && (o.offset = n.offset));
                                    break;
                                case g.a.otCommand:
                                    if (t.customFactory && t.customFactory.applyCommandOperateToLocal && (o = t.customFactory.applyCommandOperateToLocal(r, n)), o) break;
                                    return;
                                default:
                                    return
                            }
                            r.isTopObject() ? e.__topOps.push(o) : a.addServerOperate(o)
                        }
                    })), e.mainObjOps.forEach((function(e) {
                        var n = t.getServerObjectByID(e.id);
                        null != n && a.addMainObjectOperates(n, e.ops)
                    })), e.extRanges && (a.extRanges = e.extRanges, e.extRanges = null), null == a.extRanges && (a.extRanges = t.destroyedExtRanges[e.bornTaskVer]), null == a.extRanges && (a.beginExtObjects(t.transDepositedContainer.transDepositedGetArray()), a.commitExtObjects(t.transDepositedContainer.transDepositedGetArray())), t.taskVersion = e.taskVer, x(e) ? (t.baseVersion = e.dataVer, t.reachVersion = e.dataVer, a.taskVer = e.taskVer, a.bornTaskVer = e.bornTaskVer, a.setDataVersion(e.dataVer), a.isSelf = null != e.self && e.self, a.isVerOfCurExec = null != e.isVerOfCurExec && e.isVerOfCurExec, a.banUndo = e.banUndo ? e.banUndo : null, a.isUndoVersion = e.isReplicaUndoVersion, a.isRedoVersion = e.isReplicaRedoVersion, a.isSelf && (a.isUndoVersion ? t.markLastTransactBanUndo() : a.isRedoVersion ? t.markLastTransactBanRedo() : t.markAllTransactBanRedo()), a.isLocal = !1, a.closed = !0, e.command && a.setSrcCommand(e.command), a.versionTag = e.versionTag, e.versionTag && !t.versionTagMap.has(e.versionTag) && t.versionTagMap.set(e.versionTag, e.dataVer), t.transacts.push(a), t.transacts.length > 100 ? (t.transacts.splice(0, t.transacts.length - 100), delete t._canUndoDataVersionBeforeInit) : t._canUndoDataVersionBeforeInit && t.transacts.length + t._canUndoDataVersionBeforeInit.length > 100 && t._canUndoDataVersionBeforeInit.splice(0, t.transacts.length + t._canUndoDataVersionBeforeInit.length - 100), t.canRedoBeforeInit = !1, a) : null
                },
                P = function(e) {
                    if (null != e.shapePics) {
                        var t = !1;
                        return e.shapePics.forEach((function(e) {
                            var n = window.g_rpt.getServerObjectByID(e.id);
                            null != n && (null != n.setSha1 ? n.setSha1(e.sha1, e.dpi) : n.sha1 = e.sha1, null != n.setRect ? n.setRect(e.rect) : n.rect = e.rect, n.updateChartMetaData && e.chartMetaData && (n.updateChartMetaData(e.chartMetaData), e.chartMetaData = null), t = !0)
                        })), e.shapePics = [], t
                    }
                },
                E = function(e, t, n) {
                    if (void 0 !== t.__topOps) {
                        var a = t.__topOps.length;
                        a > 0 && console.log("playTopOperates");
                        for (var r = 0; r < a; r++) {
                            var i = t.__topOps[r];
                            if (i.obj.isTopObject()) {
                                var o = i.obj.forward(i);
                                null != o && o instanceof Array && (e.operates = e.operates.concat(o))
                            }
                        }
                        e.topOps = t.__topOps
                    }
                },
                x = function(e) {
                    return e.type === g.a.vtDataVersion || e.type === g.a.vtLocalCmdVersion
                },
                A = function(e) {
                    var t = e.getCurTransactIndex() + 1;
                    if (t < e.transacts.length && t >= 0) {
                        var n = e.transacts[t];
                        if (e.curForwardTransact = n, n.forward(), n.bornTaskVer >= 0) !e.curBornTaskVerUndo.delete(n.bornTaskVer) && e.bornTaskVerUndo.delete(n.bornTaskVer) && (e.curLastUndoTrans = n);
                        return e.curForwardTransact = void 0, e.curVersion++, n
                    }
                    return null
                },
                D = function(e) {
                    var t = e.getCurTransactIndex();
                    if (t < e.transacts.length && t >= 0) {
                        var n = e.transacts[t];
                        return n.backward(!0), n.bornTaskVer >= 0 && e.curBornTaskVerUndo.set(n.bornTaskVer, n), e.curVersion--, n
                    }
                    return null
                },
                M = function(e) {
                    var t = e.substr(0, 1).toUpperCase() + e.substr(1);
                    return {
                        get: "get" + t,
                        set: "set" + t
                    }
                },
                V = function(e) {
                    return function(t) {
                        var n = M(t),
                            a = n.get;
                        void 0 === e.prototype[a] && (e.prototype[a] = function() {
                            return this.private[t]
                        });
                        var r = n.set;
                        void 0 === e.prototype[r] && (e.prototype[r] = function(e) {
                            null != this.writeLock && this.writeLock(), this.private[t] = e
                        })
                    }
                };

            function L(e, t, n, a) {
                var r = t.__svrObjMap[e],
                    i = null;
                if (void 0 === r) return void 0 === (i = a.getServerObjectByID(e)) ? (console.error("object not find!"), null) : i;
                if (void 0 !== (i = a.getServerObjectByID(e, t.__newObjsTmp))) return i;
                var o = null,
                    s = r.top,
                    c = r.clsname,
                    l = r.type;
                return (o = s ? a.createTopObjectForSvr(l, c, r, t) : a.createObjectForSvr(l, c, r, t))._setSelf && o._setSelf(), a.registerServerObject(e, o), a.registerServerObject(e, o, t.__newObjsTmp), o
            }

            function j(e, t, n) {
                var a = [],
                    r = [],
                    i = 0;
                do {
                    var o = t.undoLocalVersion();
                    if (null !== o) {
                        o.localOnly ? n ? (++i, a.push(o)) : r.push(o) : a.push(o);
                        var s = t.transacts.length - 1;
                        s >= 0 && t.transacts[s] == o ? t.transacts.splice(s, 1) : console.log("error!")
                    }
                } while (null !== o);
                var c = function(e) {
                        var t = [];
                        return e.versions.forEach((function(e) {
                            null != e.isVerOfCurExec && 1 == e.isVerOfCurExec && t.push(e)
                        })), t
                    }(e),
                    l = c.length,
                    d = n ? l > 0 && a.splice(a.length - Math.min(a.length - i, l)) || [] : a.splice(a.length - l);
                a = a.concat(r), d.reverse();
                for (var u = 0; u < d.length; u++) c[u] && d[u] && d[u].extRanges && (c[u].extRanges = d[u].extRanges);
                return {
                    commited: d,
                    notCommited: a.reverse()
                }
            }

            function N(e, t) {
                if (void 0 !== e.baseDataVer) {
                    t.curVersion != t.baseVersion && console.error("resetBaseVersion:version not match rpt.curVersion: " + t.curVersion + " rpt.baseVersion: " + t.baseVersion);
                    for (var n = []; t.curVersion > e.baseDataVer;) {
                        var a = t.undoServerVersion();
                        if (null == a) break;
                        n.push(a)
                    }
                    return n.reverse()
                }
            }

            function U(e, t) {
                var n = e.changeLogVersion;
                void 0 !== n ? (n < t.curChangeLogVersion && (console.error("setChangeLogVersion: version fallback", "cur:", t.curChangeLogVersion, "new:", n), window.collection("common", {
                    value: "change_log_version_fallback",
                    ext: t.curChangeLogVersion + "_" + n
                })), t.curChangeLogVersion = e.changeLogVersion) : console.error("setChangeLogVersion: invalid version")
            }

            function B(e, t, n, a) {
                if (void 0 !== e.curDataVer) {
                    if (t.curVersion > e.curDataVer)
                        for (; t.curVersion > e.curDataVer;) {
                            var r = t.undoServerVersion(!1);
                            if (null == r) break;
                            n.length > 0 ? n.splice(n.length - 1, 1) : a.push(r)
                        } else
                            for (; t.curVersion < e.curDataVer;) {
                                var i = t.redoVersion(!1);
                                if (null == i) break;
                                n.push(i)
                            }
                    t.curVersion == e.curDataVer && t.baseVersion == e.curDataVer || console.error("setCurrentVersion: version not match! rpt.curVersion: " + t.curVersion + " rpt.baseVersion: " + t.baseVersion + " svrData.curDataVer: " + e.curDataVer)
                }
            }

            function F(e, t) {
                for (var n = new Array, a = 0; a < e.orgObjs.length; a++) {
                    var r = e.orgObjs[a],
                        i = t.getServerObjectByID(r.id);
                    if (null != i && null != i) {
                        if (i.objType == g.a.OType_Data || i.objType == g.a.OType_Custom) {
                            for (var o in r.data) V(i.constructor)(o);
                            i.isTopObject() && console.log("playTopOperates:new"), i.private = r.data, i.newest = !0, i.onChangedCB && i.onChangedCB(i)
                        }
                        n.push(i)
                    }
                }
                return n
            }

            function H(e, t, n) {
                if (n.enableMarkCustomNewest)
                    for (var a = t.versions, r = 0; r < a.length; r++) {
                        var i = a[r].newObjs;
                        if (i)
                            for (var o = 0; o < i.length; o++) {
                                var s = i[o],
                                    c = n.getServerObjectByID(s.id);
                                null != c && null != c && (c.objType == g.a.OType_Custom && (c.newest || (c.newest = !0, e.push(c))))
                            }
                    }
            }

            function G() {
                this.objType, this.private = null, this.initialize()
            }

            function W() {
                this.documents = new Array, this.initialize()
            }

            function Q() {}
            _.prototype.assembleNewObjects = function(e, t) {
                var n = e.versions;
                e.__svrObjMap = new Object, e.__newObjsTmp = new Object;
                for (var a = 0; a < n.length; a++) {
                    n[a].newObjs.forEach((function(t) {
                        e.__svrObjMap[t.id] = t
                    }))
                }
                null != e.newObjs && e.newObjs.forEach((function(t) {
                    e.__svrObjMap[t.id] = t
                })), null != e.newCustomObjs && e.newCustomObjs.forEach((function(t) {
                    e.__svrObjMap[t.id] = t
                }));
                var r = e.__objRefers,
                    i = r.length;
                for (a = 0; a < i; a++) {
                    var o = r[a],
                        s = o.parent;
                    if (o.isArr) s[o.index] = L(o.oid, e, 0, t);
                    else s[o.field] = L(o.oid, e, 0, t)
                }
                if (t.customFactory)
                    for (var c = 0; c < e.__namedObjRefers.length; c++) {
                        var l = e.__namedObjRefers[c];
                        l.parent[l.field] = t.customFactory.createBinVarNamedObj(l.parent[l.field])
                    }
                for (a = 0; a < n.length; a++) {
                    var d = n[a].delayNewObjs;
                    null != d && d.forEach((function(n) {
                        var a = L(n, e, 0, t);
                        t.delayLoadObj.add(a)
                    }))
                }
                delete e.__namedObjRefers, delete e.__objRefers, delete e.__svrObjMap, delete e.__newObjsTmp
            }, _.prototype.playDocumentInit = function(e, t) {
                if (null == e.versions || 1 != e.versions.length) return console.error("initial version shuoud be 1"), null;
                var n = e.versions[0];
                if (1 != n.ops.length || 1 !== n.ops[0].id) return console.error("init data error!"), null;
                var a = n.ops[0],
                    r = t.getServerObjectByID(a.id);
                t.curVersion = n.dataVer, t.baseVersion = n.dataVer, t.initVersion = n.dataVer, t.taskVersion = n.taskVer, t.reachVersion = n.dataVer, r.forward(a);
                var i = a.data;
                return r.documents.push(i), i
            }, _.prototype.appendVersionInfo = function(e) {
                e.dataVer = this.baseVersion, e.taskVer = this.taskVersion, e.reachVer = this.reachVersion
            }, _.prototype.lockCurVersion = function() {
                this.lockVersion = this.curVersion
            }, _.prototype.lockCurrentUndoSteps = function() {
                this.lockUndoSteps = this.undoSteps
            }, window.g_rpt = new _, G.prototype.initialize = function() {
                this.objType = g.a.OType_Nake
            }, W.prototype = new m.f, Q.prototype.addAttrs = function(e, t) {
                for (var n in t.data) V(e)(n)
            }, Q.prototype.createObjectForSvr = function(e, t, n) {
                var a = null;
                switch (e) {
                    case g.a.OType_Nake:
                        a = new G, this.addAttrs(G, n), a.private = n.data;
                        break;
                    case g.a.OType_Data:
                        a = new m.d, this.addAttrs(m.d, n), a.private = n.data;
                        break;
                    case g.a.OType_Vector:
                        (a = new m.h).private = n.data, a.vector = n.data;
                        break;
                    case g.a.OType_Delay_Vector:
                        (a = new m.c).private = n.data, a.vector = n.data.vector, a.cnt = n.data.cnt, a.cnt && a.cnt > a.vector.length && (a.vector[a.cnt - 1] = void 0);
                        break;
                    case g.a.OType_Custom:
                        if ("AbsModel" == t) {
                            (a = new y).applySvrData(n), this.addAttrs(y, n);
                            break
                        }
                        a = new m.a, this.addAttrs(m.a, n), a.private = n.data
                }
                return a && (a.objID = n.id), a
            }, Q.prototype.createTopObjectForSvr = function(e, t, n) {
                var a = null;
                switch (e) {
                    case g.a.OType_Vector:
                        (a = new m.g).vector = n.data;
                        break;
                    case g.a.OType_Delay_Vector:
                        (a = new m.b).vector = n.data.vector, a.cnt = n.data.cnt, a.cnt && a.cnt > a.vector.length && (a.vector[a.cnt - 1] = void 0);
                        break;
                    case g.a.OType_Data:
                        a = new m.f, this.addAttrs(m.f, n), a.private = n.data;
                        break;
                    case g.a.OType_Custom:
                        a = new m.e, this.addAttrs(m.e, n), a.private = n.data
                }
                return a && (a.objID = n.id), a
            }, Q.prototype.createBinVarNamedObj = function(e) {
                return e
            };
            var Y = n("4ab4"),
                q = (n("c71e"), n("7eda")),
                J = n.n(q),
                z = n("5689"),
                K = n.n(z),
                X = n("d09f"),
                Z = function(e) {
                    function t(e) {
                        u()(this, t);
                        var n = J()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this));
                        return n.private = e.data, n.private.objId = e.id, n.opFunc = {}, n.opFunc.doInsertText = n.doInsertText, n.opFunc.doDeleteText = n.doDeleteText, n.opFunc.doModifyChpx = n.doModifyChpx, n.opFunc.doModifyPapx = n.doModifyPapx, n.opFunc.doInsertRange = n.doInsertRange, n.opFunc.doRemoveRange = n.doRemoveRange, n.opFunc.doSplitPara = n.doSplitPara, n
                    }
                    return K()(t, e), h()(t, [{
                        key: "isMainObject",
                        value: function() {
                            return !0
                        }
                    }, {
                        key: "init",
                        value: function(e, t) {
                            this.doc = e, this.textStream = t
                        }
                    }, {
                        key: "initTrackingChanges",
                        value: function(e) {
                            this.private.trackingChanges && this.private.trackingChanges.init(e)
                        }
                    }, {
                        key: "getTextLength",
                        value: function() {
                            return this.private.textLength
                        }
                    }, {
                        key: "getObjID",
                        value: function() {
                            return this.private.objId
                        }
                    }, {
                        key: "forward",
                        value: function(e) {
                            this.doOperation(e, !0)
                        }
                    }, {
                        key: "backward",
                        value: function(e) {
                            this.doOperation(e, !1)
                        }
                    }, {
                        key: "preOperation",
                        value: function(e) {
                            "doModifyChpx" === e.name && e.param.chpxTbl && e._chpxTbl ? (delete e.param.chpxTbl, e.param.chpxTbl = e._chpxTbl) : "doModifyPapx" === e.name && e.param.papxTbl && e._papxTbl && (delete e.param.papxTbl, e.param.papxTbl = e._papxTbl)
                        }
                    }, {
                        key: "doOperation",
                        value: function(e, t) {
                            var n = e.data;
                            n.name in this.opFunc && (t || this.preOperation(n), this.opFunc[n.name].call(this, n.param, t))
                        }
                    }, {
                        key: "doInsertText",
                        value: function(e, t) {
                            "chpxPropBag" in e && (e.chpx = (new X.a).initFromServer(e.chpxPropBag), delete e.chpxPropBag), "papxPropBag" in e && (e.papx = (new X.c).initFromServer(e.papxPropBag), delete e.papxPropBag), this.textStream.doInsertText(e, t)
                        }
                    }, {
                        key: "doDeleteText",
                        value: function(e, t) {
                            this.textStream.doDeleteText(e, t)
                        }
                    }, {
                        key: "doModifyChpx",
                        value: function(e, t) {
                            e.chpx && !e.propBag || (e.chpx = (new X.a).initFromServer(e.propBag), delete e.propBag), this.textStream.doModifyChpx(e, t)
                        }
                    }, {
                        key: "doModifyPapx",
                        value: function(e, t) {
                            e.papx && !e.propBag || (e.papx = (new X.c).initFromServer(e.propBag), delete e.propBag), this.textStream.doModifyPapx(e, t)
                        }
                    }, {
                        key: "doSplitPara",
                        value: function(e, t) {
                            "papxPropBag" in e && (e.papx = (new X.c).initFromServer(e.papxPropBag), delete e.papxPropBag), this.textStream.doSplitPara(e, t)
                        }
                    }, {
                        key: "doInsertRange",
                        value: function(e, t) {
                            var n = this.doc.getRangeClass(e.classType);
                            n && n.doInsertRange(e, t)
                        }
                    }, {
                        key: "doRemoveRange",
                        value: function(e, t) {
                            var n = this.doc.getRangeClass(e.classType);
                            n && n.doRemoveRange(e, t)
                        }
                    }, {
                        key: "isTrackingChanges",
                        get: function() {
                            return this.private.trackingChanges.trackRevisions
                        }
                    }, {
                        key: "trackRevisions",
                        get: function() {
                            return this.private.trackingChanges.trackRevisions
                        },
                        set: function(e) {
                            this.private.trackingChanges.trackRevisions = e
                        }
                    }, {
                        key: "initiatorUserID",
                        set: function(e) {
                            this.private.trackingChanges.initiatorUserID = e
                        },
                        get: function() {
                            return this.private.trackingChanges.initiatorUserID
                        }
                    }]), t
                }(m.a),
                $ = function(e) {
                    function t(e) {
                        u()(this, t);
                        var n = J()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this));
                        return n.private = e.data, n.private.objId = e.id, n
                    }
                    return K()(t, e), h()(t, [{
                        key: "init",
                        value: function(e) {
                            this.textStream = e, this.on((function(e, t) {}))
                        }
                    }, {
                        key: "trackRevisions",
                        get: function() {
                            return this.private.trackRevisions
                        },
                        set: function(e) {
                            this.private.trackRevisions = e
                        }
                    }, {
                        key: "initiatorUserID",
                        get: function() {
                            return this.private.initiatorUserID
                        },
                        set: function(e) {
                            this.private.initiatorUserID = e
                        }
                    }]), t
                }(m.f),
                ee = n("308c"),
                te = n("039c"),
                ne = function() {
                    function e() {
                        u()(this, e), this.arr = []
                    }
                    return h()(e, [{
                        key: "transDepositedGetArray",
                        value: function() {
                            return this.arr
                        }
                    }, {
                        key: "addItem",
                        value: function(e) {
                            this.arr.push(e)
                        }
                    }, {
                        key: "clearAll",
                        value: function() {
                            this.arr = []
                        }
                    }]), e
                }(),
                ae = function() {
                    function e() {
                        u()(this, e)
                    }
                    return h()(e, [{
                        key: "createObjectForSvr",
                        value: function(e, t, n) {
                            switch (t) {
                                case "wps.TextStream":
                                    return new Z(n);
                                case "wps.TrackingChanges":
                                    return new $(n)
                            }
                        }
                    }, {
                        key: "createTopObjectForSvr",
                        value: function(e, t, n) {
                            return this.createObjectForSvr(e, t, n)
                        }
                    }]), e
                }(),
                re = function() {
                    function e() {
                        u()(this, e)
                    }
                    return h()(e, [{
                        key: "mergeLocalCommand",
                        value: function(e, t) {
                            switch (e.name) {
                                case "insertText":
                                    return "insertText" == t.name && e.param.pos + e.param.strlen == t.param.pos && (e.param.string = e.param.string.substr(0, e.param.strlen), e.param.string += t.param.string, e.param.strlen += t.param.strlen, !0);
                                case "deleteText":
                                    return !("deleteText" != t.name || t.param.pos > e.param.pos) && (e.param.pos > t.param.pos && (e.param.pos = t.param.pos), e.param.string = t.param.string + e.param.string, e.param.len += t.param.len, !0);
                                default:
                                    return !1
                            }
                        }
                    }, {
                        key: "canMergeLocalCommand",
                        value: function(e, t) {
                            if (!e) return !1;
                            if (null != e.canMerge && 0 == e.canMerge) return !1;
                            if (e.param.isComposing != t.param.isComposing) return !1;
                            switch (e.name) {
                                case "insertText":
                                    return "insertText" == t.name && e.param.pos + e.param.strlen == t.param.pos;
                                case "deleteText":
                                    return !("deleteText" != t.name || t.param.pos >= e.param.pos)
                            }
                            return !1
                        }
                    }, {
                        key: "sendCommand",
                        value: function(e) {
                            null == e || e.localOnly || window.APP.api.sendCommandQueue(e.name, e.param, !0)
                        }
                    }, {
                        key: "hasCommandQueue",
                        value: function() {
                            return window.APP.api.hasCommands()
                        }
                    }, {
                        key: "needAuxOps",
                        value: function(e) {
                            return ee.f(e)
                        }
                    }, {
                        key: "exportAuxOpsToCommand",
                        value: function(e, t) {
                            ee.e(e, t)
                        }
                    }, {
                        key: "trsTransact",
                        value: function(e, t) {
                            var n = new ee.a,
                                a = [];
                            t.operates.forEach((function(e) {
                                e.data.forEach((function(e) {
                                    a.push(n.getWrapOpDones([e])[0])
                                }))
                            })), e.operates.forEach((function(e) {
                                e.data.forEach((function(e) {
                                    oe(e, a, n)
                                }))
                            })), ie(e._localCommand, a, n)
                        }
                    }, {
                        key: "reverseTrsTransact",
                        value: function(e, t) {
                            var n = new ee.a,
                                a = [];
                            t.operates.forEach((function(e) {
                                e.data.forEach((function(e) {
                                    a.push(e)
                                }))
                            }));
                            var r = n.getWrapOpDones(n.reverse(a));
                            ie(e._localCommand, r, n), e.operates.forEach((function(e) {
                                var t = [];
                                e.data.forEach((function(e) {
                                    oe(e, r, n), t.push(n.getWrapOpDones([{
                                        name: e.name,
                                        param: e.param
                                    }])[0])
                                })), r.forEach((function(e, a) {
                                    var i = e;
                                    t.forEach((function(e) {
                                        var t = [];
                                        n.OpTrsOp(e, i, t), t.length && (i = t[0])
                                    })), r[a] = i
                                }))
                            }))
                        }
                    }]), e
                }();

            function ie(e, t, n) {
                var a = n.getWrapOps([e])[0];
                t.forEach((function(e) {
                    var t = [];
                    n.OpTrsOp(e, a, t), t.length && (a = t[0])
                })), e.param = i()({}, e.param), e.param.pos = a.cmd.param.pos, e.param.len = void 0 !== a.cmd.param.len ? a.cmd.param.len : e.param.len
            }

            function oe(e, t, n) {
                var a = e.name,
                    r = e.param,
                    o = function(e) {
                        var r = n.getWrapOpDones([{
                            name: a,
                            param: i()({}, e)
                        }])[0];
                        t.forEach((function(e) {
                            var t = [];
                            n.OpTrsOp(e, r, t), t.length && (r = t[0])
                        })), e.pos = r.cmd.param.pos, e.len = r.cmd.param.len
                    };
                o(r), r.chpxTbl && r.chpxTbl.forEach((function(e) {
                    o(e)
                })), r.papxTbl && r.papxTbl.forEach((function(e) {
                    o(e)
                })), r.rangeClass && r.rangeClass.forEach((function(e) {
                    e.ranges && e.ranges.forEach((function(e) {
                        o(e)
                    }))
                }))
            }
            var se = new ae,
                ce = new re,
                le = function(e) {
                    ! function(e) {
                        e.beginBatchTransact = function(e, t) {
                            if (this.isInTransaction()) console.assert(!1, "is in transcation, not support batch command"), this.beginTransact();
                            else {
                                this.beginTransact();
                                var n = this.getCurrentTransact();
                                n && n.beginBatchCommand(e, t)
                            }
                        }, e.endBatchTransact = function() {
                            var e = arguments.length > 0 && void 0 !== arguments[0] && arguments[0],
                                t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : g.a.ctCommit,
                                n = this.getCurrentTransact();
                            n && (e || 1 == this.transLevel) && n.endBatchCommand(e, t), this.endTransact(e, t)
                        }
                    }(e), e.setCustomFactory(se), e.setCommandProc(ce), e.setTransDepositedContainer(new ne), e.beginTransact();
                    var t = e.getCurrentTransact();
                    t && (Object.defineProperty(t.constructor.prototype, "localCommand", {
                        get: function() {
                            return this._localCommand
                        },
                        set: function(e) {
                            this.isInBatchCommand() ? this.pushBatchCommand(e) : (te.c.markUserActionStart(e.name, !0), this._localCommand = e)
                        }
                    }), t.constructor.prototype.beginBatchCommand = function(e, t) {
                        if (!this.localCommand) {
                            var n = t || {};
                            n.name = e, n.commands = [], this.localCommand = {
                                name: "batchCommands",
                                batch: !0,
                                param: n
                            }
                        }
                    }, t.constructor.prototype.isInBatchCommand = function() {
                        return this._localCommand && this._localCommand.batch
                    }, t.constructor.prototype.pushBatchCommand = function(e) {
                        var t = this.isInBatchCommand();
                        if (console.assert(t, "not in batch transact"), t) {
                            var n = this._localCommand.param.commands;
                            if (n.length > 0) {
                                var a = n[n.length - 1];
                                if (ce.canMergeLocalCommand(a, e)) return void ce.mergeLocalCommand(a, e)
                            }
                            n.push(e)
                        }
                    }, t.constructor.prototype.endBatchCommand = function() {
                        arguments.length > 1 && void 0 !== arguments[1] || g.a.ctCommit
                    }), e.endTransact()
                },
                de = n("865e"),
                ue = n("bb4a"),
                pe = n("4a1f"),
                he = n("4dc5"),
                fe = n("ed28"),
                me = n("bcd0"),
                ge = n("6d4e"),
                ve = n("77fd"),
                ye = n.n(ve);
            var we = n("c6d3"),
                be = n.n(we),
                Ce = n("17bc"),
                ke = n("825a"),
                Te = function(e) {
                    return 0 === e.length || e.match(/^[ \r\t]+$/g)
                },
                Re = !1,
                Ie = null;

            function Oe(e, t) {
                var n = [];
                t.forEach((function(t, a) {
                    var r = e[t];
                    (function(e, t) {
                        t && (Re = !1, Ie = null);
                        var n = e.info;
                        if (!n) return !0;
                        if (!0 === n.redo || !0 === n.undo || n.commands && 1 === n.commands.length) {
                            var a = void 0;
                            if (a = n.redo || n.undo ? n.mgrdata : n.commands[0].param.mgrdata, Re) return Ie && Ie.push(e.revision), void 0 === a && (Re = !1, Ie = null), !1;
                            if (a) Re = !0, e.mergedRevisions = Ie = [];
                            else if ("" === a) return Re = !0, !1;
                            return !0
                        }
                        return Re = !1, Ie = null, !0
                    })(r, 0 === a) && (! function(e) {
                        var t = e.info,
                            n = e.action;
                        if (t && t.commands && t.commands.length && 1 === t.commands.length && n) {
                            var a = t.commands[0].param.mgrdata;
                            if (a) {
                                var r = t.commands[0].param.mgrop;
                                if (r) {
                                    var o = window.APP.util().cmdParsers[r](i()({}, t.commands[0].param, {
                                        string: a
                                    }));
                                    e.action = o
                                } else e.action = a
                            }
                        }
                    }(r), n.push(t))
                }));
                var a = function(e, t) {
                    var n = Array.from(t).sort((function(e, t) {
                            return e - t
                        })),
                        a = void 0,
                        r = n.filter((function(t) {
                            var n = e[t];
                            if (n.info && n.info.queryCommands && 0 !== n.info.queryCommands.length) return !1;
                            if (!n.info || !n.info.commands || !n.info.commands.length || 1 !== n.info.commands.length) return !0;
                            if (n.commands && !n.action) return !1;
                            var r = n.info.commands[0],
                                i = r.name,
                                o = r.param;
                            if (i === Ce.a.insertComment && !o.string) return a = n, !1;
                            if (a && i === Ce.a.deleteComment && !o.string && a.info.commands[0].name === Ce.a.insertComment) {
                                var s = n.user,
                                    c = a.user;
                                if (s && c && s.id === c.id && !a.info.commands[0].param.string) return !1
                            }
                            if (a = null, i === Ce.a.formatOp && o.opType >= 107 && o.opType <= 112) return !1;
                            if ((i === Ce.a.insertText || i === Ce.a.deleteText) && Te(void 0 !== o.mgrdata ? o.mgrdata : o.string)) {
                                if (o.delStr && !Te(o.delStr)) return !0;
                                if (!o.isTabStops) return !1
                            }
                            return ![ke.q, ke.o, ke.c, ke.p].includes(o.opType)
                        }));
                    return t.filter((function(e) {
                        return r.includes(e)
                    }))
                }(e, n);
                return a.length > 0 ? a : t
            }
            var _e, Se, Pe = n("ac4d"),
                Ee = new(function() {
                    function e() {
                        u()(this, e), this.cmdParsers = null
                    }
                    return h()(e, [{
                        key: "historyFilter",
                        value: function() {
                            return a
                        }
                    }, {
                        key: "commandParser",
                        value: function() {
                            var e = this;
                            return new Promise((function(t) {
                                be()((function(n) {
                                    e.cmdParsers = n.cmdParsers, t(n)
                                }))
                            }))
                        }
                    }, {
                        key: "getAlreadyColorsByDoc",
                        value: function(e) {
                            var t = e.isFont,
                                n = e.isBg,
                                a = e.limit,
                                r = window.APP.data.doc.colorManager,
                                i = [];
                            return t && (i = r.getMostUsedColors("font_color", a)), n && (i = r.getMostUsedColors(Pe.a.background, a)), i
                        }
                    }, {
                        key: "getAlreadyColors",
                        value: function(e) {
                            var t = e.isFont,
                                n = e.isBg,
                                a = e.isBorder,
                                r = e.limit,
                                i = "";
                            switch (!0) {
                                case t:
                                    i = Pe.a.font;
                                    break;
                                case n:
                                    i = Pe.a.background;
                                    break;
                                case a:
                                    i = Pe.a.line
                            }
                            return (Pe.b.getColor(i) || []).slice(0, r)
                        }
                    }, {
                        key: "getActiveColors",
                        value: function(e) {
                            var t = e.isFont,
                                n = e.isBg,
                                a = window.APP.data,
                                r = a.doc.colorManager,
                                i = [];
                            return t && (i = r.getActiveColors(a, "font_color")), n && (i = r.getActiveColors(a, Pe.a.background)), i
                        }
                    }]), e
                }()),
                xe = n("c057"),
                Ae = n("feb7"),
                De = n("223e"),
                Me = n("3847"),
                Ve = function() {
                    function e(t) {
                        u()(this, e), this.todoList = new Me.a, this.doc = t, this.doc.attachObserver(this)
                    }
                    return h()(e, [{
                        key: "onInsertText",
                        value: function(e, t, n, a, r) {
                            this.todoList.expand(t, n.length), this.todoList.todo({
                                begin: t,
                                end: t + n.length
                            })
                        }
                    }, {
                        key: "onDeleteText",
                        value: function(e, t, n) {
                            this.todoList.todo({
                                begin: t,
                                end: t + n.length
                            }), this.todoList.remove(t, n.length)
                        }
                    }, {
                        key: "todo",
                        value: function(e) {
                            var t = this;
                            e.forEach((function(e) {
                                t.todoList.todo({
                                    begin: e.pos,
                                    end: e.pos + e.len
                                })
                            }))
                        }
                    }, {
                        key: "getRangesAndDetachObserver",
                        value: function() {
                            for (var e = this.todoList.tree.makeHintAtHead(), t = []; e.good(); e.moveNext()) t.push({
                                pos: e.pos,
                                len: e.len
                            });
                            return this.doc.detachObserver(this), t
                        }
                    }]), e
                }(),
                Le = n("eba9"),
                je = n("7e20"),
                Ne = n("f84a"),
                Ue = n.n(Ne),
                Be = n("779f"),
                Fe = n.n(Be),
                He = n("d3fe"),
                Ge = {
                    JUMPTYPO_PRIORITY_TIMEOUT: 0,
                    IMMEDIATE_PRIORITY_TIMEOUT: 0,
                    USER_BLOCKING_PRIORITY_TIMEOUT: 100,
                    USER_VISIBLE_PRIORITY_TIMEOUT: 1200,
                    NORMAL_PRIORITY_TIMEOUT: 16,
                    LOW_PRIORITY_TIMEOUT: 1e4
                };
            (Se = _e || (_e = {}))[Se.NoPriority = 0] = "NoPriority", Se[Se.JumpTypoPriority = 1] = "JumpTypoPriority", Se[Se.ImmediatePriority = 2] = "ImmediatePriority", Se[Se.UserBlockingPriority = 3] = "UserBlockingPriority", Se[Se.TypoCachePriority = 4] = "TypoCachePriority", Se[Se.UserVisiblePriority = 5] = "UserVisiblePriority", Se[Se.NormalPriority = 6] = "NormalPriority", Se[Se.LowPriority = 7] = "LowPriority", Se[Se.IdlePriority = 8] = "IdlePriority";
            var We = He.a.schedulerPreemptTaskWhitelist || [],
                Qe = function() {
                    var e = this;
                    this.push = function(t, n) {
                        var a = t.length;
                        t.push(n), e.siftUp(t, n, a)
                    }, this.peek = function(e) {
                        return 0 === e.length ? null : e[0]
                    }, this.pop = function(t) {
                        if (0 === t.length) return null;
                        var n = t[0],
                            a = t.pop();
                        return a !== n && (t[0] = a, e.siftDown(t, a, 0)), n
                    }, this.siftUp = function(t, n, a) {
                        for (var r = a; r > 0;) {
                            var i = r - 1 >>> 1,
                                o = t[i];
                            if (!(e.compare(o, n) > 0)) return;
                            t[i] = n, t[r] = o, r = i
                        }
                    }, this.siftDown = function(t, n, a) {
                        for (var r = a, i = t.length, o = i >>> 1; r < o;) {
                            var s = 2 * (r + 1) - 1,
                                c = t[s],
                                l = s + 1,
                                d = t[l];
                            if (e.compare(c, n) < 0) l < i && e.compare(d, c) < 0 ? (t[r] = d, t[l] = n, r = l) : (t[r] = c, t[s] = n, r = s);
                            else {
                                if (!(l < i && e.compare(d, n) < 0)) return;
                                t[r] = d, t[l] = n, r = l
                            }
                        }
                    }, this.compare = function(e, t) {
                        var n = e.sortIndex - t.sortIndex;
                        return 0 !== n ? n : e.id - t.id
                    }
                },
                Ye = n("154e"),
                qe = "1" === Object(Ye.b)("schedulerlog"),
                Je = Function.prototype;
            qe && (Je = function(e) {
                console.log("[SCHEDULER_LOG]: ".concat(e))
            });
            var ze, Ke = {
                    status_clearExpireItems: "status_clearExpireItems",
                    storage_clearExpireItems: "storage_clearExpireItems",
                    user_visible_update: "user_visible_update",
                    user_blocking_update: "user_blocking_update",
                    handlePictureUpdateFail: "handlePictureUpdateFail",
                    documentMapRequest: "documentMapRequest",
                    documentMapUpdate: "documentMapUpdate",
                    fontCheck: "fontCheck",
                    jumpTypo: "jumpTypo",
                    updateWordStat: "updateWordStat",
                    typoCacheUpdate: "typoCacheUpdate",
                    shape_cache_clean: "shape_cache_clean"
                },
                Xe = new Qe,
                Ze = function() {
                    function e() {
                        var e = this;
                        this.decreaseTime = 100, this.listenTargets = [window], this.events = ["mousemove", "keydown", "mousedown", "touchstart", "scroll", "wheel"], this.lock = !0, this.PRIORITY = _e, this.PRIORITY_TIMEOUT = Ge, this.currentTask = null, this.taskIdCounter = 1, this.taskQueue = [], this.isCallbackScheduling = !1, this.isPerformingWork = !1, this.isMessageLoopRunning = !1, this.schedulePerformWorkUntilDeadline = Function.prototype, this.scheduledHostCallback = Function.prototype, this.enableTimeSlice = !1, this.init = function() {
                            e.initScheduleCore()
                        }, this.initListeners = function() {
                            e.listenTargets.forEach((function(t) {
                                e.events.forEach((function(n) {
                                    t.addEventListener(n, e.resetTaskTimeout, {
                                        passive: !1,
                                        capture: !0
                                    })
                                }))
                            }))
                        }, this.initScheduleCore = function() {
                            e.schedulePerformWorkUntilDeadline = function() {
                                if (e.currentTask && e.currentTask.continue || (e.currentTask = Xe.peek(e.taskQueue)), !e.currentTask) return e.removeListeners(), void(e.isMessageLoopRunning = !1);
                                var t = e.currentTask,
                                    n = t.callback,
                                    a = t.name;
                                if (t.timeDecrease && e.currentTask.continue && e.currentTask.timeout >= e.decreaseTime && (e.currentTask.timeout -= e.decreaseTime), !n && e.currentTask === Xe.peek(e.taskQueue) && (Xe.pop(e.taskQueue), 0 === e.taskQueue.length)) return e.removeListeners(), void(e.isMessageLoopRunning = !1);
                                Je("performWork: ".concat(a, "  continue: ").concat(e.currentTask.continue, " timeout: ").concat(e.currentTask.timeout));
                                var r = e.currentTask;
                                e.callbackId && clearTimeout(e.callbackId), e.callbackId = setTimeout((function() {
                                    te.d.setIdleTaskStarted(!0), e.performWorkUntilDeadline(r, a), te.d.setIdleTaskStarted(!1)
                                }), e.currentTask.timeout)
                            }
                        }, this.resetTaskTimeout = function(t) {
                            if (window.APP.workspace.scrollerHelper && ("scroll" !== t.type || !window.APP.workspace.scrollerHelper.deperacted_isPassiveScroll()) && (0 === e.taskQueue.length && e.removeListeners(), e.callbackId && e.currentTask)) {
                                var n = e.currentTask.resetEvents;
                                if (n && !n.includes(t.type)) return;
                                e.currentTask.timeout = e.getTimeout(e.currentTask.sortIndex), clearTimeout(e.callbackId), e.schedulePerformWorkUntilDeadline()
                            }
                        }, this.flushWork = function(t, n) {
                            e.isCallbackScheduling = !1, e.isPerformingWork = !0;
                            try {
                                return e.workLoop(t, n)
                            } finally {
                                e.isPerformingWork = !1
                            }
                        }, this.execTask = function(t) {
                            var n = t.callback,
                                a = t.interruptFn;
                            if ("function" == typeof n) {
                                t.callback = null;
                                var r = void 0;
                                if (a && a() || (r = n()), "function" == typeof r) return t.callback = r, t.continue = !0, t === Xe.peek(e.taskQueue) || (t.timeout = e.getTimeout(e.currentTask.sortIndex), !1);
                                t === Xe.peek(e.taskQueue) && Xe.pop(e.taskQueue)
                            } else t.callback = null, t === Xe.peek(e.taskQueue) && Xe.pop(e.taskQueue);
                            return !1
                        }, this.workLoop = function(t, n, a) {
                            void 0 === a && (a = {
                                timeRemaining: 5
                            });
                            var r, i = t,
                                o = a.timeRemaining;
                            for (i && (Je("exec schedule callback. ".concat(i.name)), r = e.execTask(i)); e.enableTimeSlice && i && e.shouldYieldToHost(o, n);) i.callback || (i = Xe.peek(e.taskQueue)), i && (Je("exec schedule callback. ".concat(i.name)), r = e.execTask(i));
                            return r || (e.currentTask = Xe.peek(e.taskQueue), null !== e.currentTask)
                        }, this.performWorkUntilDeadline = function(t, n) {
                            if (null !== e.scheduledHostCallback) {
                                var a = e.getCurrentTime(),
                                    r = !0;
                                try {
                                    Je("name: ".concat(n)), r = e.scheduledHostCallback(t, a)
                                } finally {
                                    r ? (Je("hasMoreWork"), e.schedulePerformWorkUntilDeadline()) : (e.removeListeners(), e.isMessageLoopRunning = !1, e.scheduledHostCallback = null)
                                }
                            } else e.isMessageLoopRunning = !1
                        }, this.scheduleCallback = function(t, n) {
                            var a = n.callback,
                                r = n.name,
                                i = n.resetEvents,
                                o = n.repeated,
                                s = n.interruptFn,
                                c = n.timeDecrease,
                                l = void 0 === c || c;
                            if (e.taskQueue.length || e.initListeners(), window.APP.viewUIL.isChangingViewMode) return !1;
                            if (!o && e.hasTask(r)) return !1;
                            Je("scheduleCallback: ".concat(r));
                            var d = e.getCurrentTime(),
                                u = e.getTimeout(t),
                                p = d + u,
                                h = {
                                    resetEvents: i,
                                    id: e.taskIdCounter++,
                                    callback: a,
                                    startTime: d,
                                    expirationTime: p,
                                    sortIndex: t,
                                    name: r,
                                    timeout: u,
                                    interruptFn: s,
                                    timeDecrease: l
                                };
                            return Xe.push(e.taskQueue, h), !e.lock && e.shouldPreemptCurrentTask(h) ? (Je("Preempting current task for urgent task: ".concat(r)), clearTimeout(e.callbackId), e.callbackId = null, e.currentTask = h, e.schedulePerformWorkUntilDeadline()) : e.isCallbackScheduling || e.isPerformingWork || (e.isCallbackScheduling = !0, !e.lock && e.requestHostCallback(e.flushWork)), h
                        }, this.unlock = function() {
                            e.lock = !1, e.requestHostCallback(e.flushWork)
                        }, this.requestHostCallback = function(t) {
                            e.scheduledHostCallback = t, e.isMessageLoopRunning || (e.isMessageLoopRunning = !0, e.schedulePerformWorkUntilDeadline())
                        }, this.shouldYieldToHost = function(t, n) {
                            var a = e.getCurrentTime() - n;
                            return Je("timeElapsed: ".concat(a)), a < t
                        }, this._getType = function(e) {
                            return Object.prototype.toString.call(e).slice(8, -1)
                        }, this.getCurrentTime = function() {
                            return window.performance && "Function" === e._getType(window.performance.now) ? performance.now() : Date.now()
                        }, this.init()
                    }
                    return e.prototype.reset = function() {
                        this.currentTask = null, this.taskIdCounter = 1, this.taskQueue = [], this.isCallbackScheduling = !1, this.isPerformingWork = !1, this.isMessageLoopRunning = !1, this.removeListeners(), this.init()
                    }, Object.defineProperty(e.prototype, "taskName", {
                        get: function() {
                            return Ke
                        },
                        enumerable: !1,
                        configurable: !0
                    }), e.prototype.removeListeners = function() {
                        var e = this;
                        this.listenTargets.forEach((function(t) {
                            e.events.forEach((function(n) {
                                t.removeEventListener(n, e.resetTaskTimeout, {
                                    passive: !1,
                                    capture: !0
                                })
                            }))
                        })), clearTimeout(this.callbackId)
                    }, e.prototype.hasTask = function(e) {
                        return this.taskQueue.find((function(t) {
                            return t.name === e
                        }))
                    }, e.prototype.clearTask = function(e) {
                        for (var t = 0; t < this.taskQueue.length; t++) {
                            this.taskQueue[t].name === e && this.taskQueue.splice(t, 1)
                        }
                        this.callbackId && this.currentTask && this.currentTask.name === e && (clearTimeout(this.callbackId), this.callbackId = null, Xe.peek(this.taskQueue) ? this.schedulePerformWorkUntilDeadline() : this.removeListeners())
                    }, e.prototype.getTimeout = function(e) {
                        var t, n = this.PRIORITY,
                            a = n.JumpTypoPriority,
                            r = n.ImmediatePriority,
                            i = n.UserBlockingPriority,
                            o = n.UserVisiblePriority,
                            s = n.NormalPriority,
                            c = n.LowPriority,
                            l = this.PRIORITY_TIMEOUT,
                            d = l.JUMPTYPO_PRIORITY_TIMEOUT,
                            u = l.IMMEDIATE_PRIORITY_TIMEOUT,
                            p = l.USER_BLOCKING_PRIORITY_TIMEOUT,
                            h = l.USER_VISIBLE_PRIORITY_TIMEOUT,
                            f = l.NORMAL_PRIORITY_TIMEOUT,
                            m = l.LOW_PRIORITY_TIMEOUT;
                        switch (e) {
                            case a:
                                t = d;
                                break;
                            case r:
                                t = u;
                                break;
                            case i:
                                t = p;
                                break;
                            case o:
                                t = h;
                                break;
                            case c:
                                t = m;
                                break;
                            case s:
                            default:
                                t = f
                        }
                        return t
                    }, e.prototype.shouldPreemptCurrentTask = function(e) {
                        return !!We.includes(e.name) && (!!this.currentTask && (!(e.sortIndex >= this.currentTask.sortIndex) && (!this.isPerformingWork && (Je('Preempt check: newTask="'.concat(e.name, '" (priority=').concat(e.sortIndex, '), currentTask="').concat(this.currentTask.name, '" (priority=').concat(this.currentTask.sortIndex, ")")), !0))))
                    }, e
                }(),
                $e = n("ce75"),
                et = n("f2a4"),
                tt = n("43c9"),
                nt = function() {
                    function e(t, n) {
                        u()(this, e), this.startTime = performance.now(), this.endTime = null, this.renderSuccess = !1, this.renderFinish = !1, this.id = t.id, this.shape_tree_type = t.shape_tree_type, this.statusChangedCallback = n, this.isPresetDrawing = t.isPresetDrawing, this.invokeStatusChangeCallback = Object(tt.debounce)(this.invokeStatusChangeCallback.bind(this), 3e3), this.report = Object(tt.debounce)(this.report.bind(this), 3e3)
                    }
                    return h()(e, [{
                        key: "done",
                        value: function() {
                            this.updateStatus(!0), this.report()
                        }
                    }, {
                        key: "fail",
                        value: function() {
                            this.updateStatus(!1)
                        }
                    }, {
                        key: "updateStatus",
                        value: function(e) {
                            this.renderSuccess = e, this.renderFinish = !0, this.endTime = performance.now(), this.invokeStatusChangeCallback()
                        }
                    }, {
                        key: "report",
                        value: function() {
                            var e = {
                                event: "reading_pic1",
                                times: Math.round(this.duration)
                            };
                            this.isPresetDrawing ? e.presetDrawing = !0 : e.value = Math.round(this.sourceSize), window.collectionProb("experience", e, .01)
                        }
                    }, {
                        key: "invokeStatusChangeCallback",
                        value: function() {
                            this.statusChangedCallback()
                        }
                    }, {
                        key: "duration",
                        get: function() {
                            return this.endTime - this.startTime
                        }
                    }, {
                        key: "sourceSize",
                        get: function() {
                            if (!window.APP.data) return 0;
                            var e = window.APP.data.shapeManager.getShapeFromMap(this.shape_tree_type, this.id);
                            return e && "gif" === e.format ? e.originalSourceSize / 1e3 || 0 : e && e.sourceSize / 1e3 || 0
                        }
                    }]), e
                }(),
                at = function() {
                    function e(t) {
                        var n = this;
                        u()(this, e), this.shapeRenderInfos = [], this.firstScreenShapes = [], this.firstScreenPagesIndex = [], this.hasCollectionReported = !1, this.isShutdown = !1, this.handleScroll = Object(tt.throttle)((function() {
                            var e = n.app.workspace && n.app.workspace.currentUsedPage;
                            e && n.firstScreenPagesIndex.some((function(t) {
                                return !e.includes(t)
                            })) && (n.clearAll(), window.collectionProb("experience", {
                                event: "reading_lcp_cancel"
                            }, .01))
                        }), 300), this.app = t, window.addEventListener(ue.a.names.DOC_WORKSPACE_SCROLL, this.handleScroll)
                    }
                    return h()(e, [{
                        key: "recordRenderShape",
                        value: function(e) {
                            if (this.hasCollectionReported || this.isShutdown) return {
                                done: function() {},
                                fail: function() {}
                            };
                            var t = this.getShapeRecordInfo(e);
                            return t || (t = new nt(e, this.reportCollection.bind(this)), this.shapeRenderInfos.push(t), t)
                        }
                    }, {
                        key: "initialShapeRenderCollection",
                        value: function() {
                            var e = this,
                                t = this.app.workspace.getVisiblePages();
                            this.firstScreenPagesIndex = t.map((function(t) {
                                return t.layers && e.getShapeFromLayoutPage(t).forEach((function(n) {
                                    e.firstScreenShapes.push({
                                        pageIndex: t.layout_index,
                                        id: n.id,
                                        shape_tree_type: n.shape_tree_type
                                    })
                                })), t.layout_index
                            })), this.reportCollection()
                        }
                    }, {
                        key: "getShapeRecordInfo",
                        value: function(e) {
                            return this.shapeRenderInfos.find((function(t) {
                                return t.id === e.id && t.shape_tree_type === e.shape_tree_type
                            }))
                        }
                    }, {
                        key: "reportCollection",
                        value: function() {
                            var e = this;
                            if (!this.hasCollectionReported && !this.isShutdown) {
                                var t = [];
                                if (this.firstScreenShapes.every((function(n) {
                                        var a = e.getShapeRecordInfo(n);
                                        return !(!a || !a.renderFinish) && (t.push(a), a.renderFinish)
                                    }))) {
                                    window.collectionProb("experience", {
                                        event: "reading_pic1_quantity",
                                        value: this.firstScreenShapes.length
                                    }, .01);
                                    var n = this.hasShapeChanged(),
                                        a = performance.now();
                                    if (this.firstScreenShapes.length > 0 && !n) {
                                        var r = 1;
                                        t.forEach((function(e) {
                                            r = Math.max(e.endTime)
                                        })), a = r;
                                        var i = t.filter((function(e) {
                                                return e.renderSuccess
                                            })).length,
                                            o = this.firstScreenShapes.length - i;
                                        window.collection("experience", {
                                            event: "reading_pic1_undraw",
                                            value: Math.round(100 * o / this.firstScreenShapes.length) / 100
                                        }), window.collection("experience", {
                                            event: "reading_pic0",
                                            value: o
                                        })
                                    }
                                    n ? window.collectionProb("experience", {
                                        event: "reading_lcp_cancel"
                                    }, .01) : window.collectionProb("experience", {
                                        event: "reading_lcp",
                                        times: Math.round(a)
                                    }, .01), this.clearAll(), this.hasCollectionReported = !0
                                }
                            }
                        }
                    }, {
                        key: "clearAll",
                        value: function() {
                            window.removeEventListener(ue.a.names.DOC_WORKSPACE_SCROLL, this.handleScroll), this.firstScreenPagesIndex.length = 0, this.firstScreenShapes.length = 0, this.shapeRenderInfos.length = 0, this.isShutdown = !0
                        }
                    }, {
                        key: "getShapeFromLayoutPage",
                        value: function(e) {
                            var t, n = [],
                                a = e.layers;
                            a && (n = [].concat(s()(a.embedShapes || []), s()(a.bottomCards || []), s()(a.topCards || [])), a.getShapeCards && (t = n).push.apply(t, s()(a.getShapeCards())));
                            var r = [];
                            return e.decorativePage && e.decorativePage.layers && (r = [].concat(s()(e.decorativePage.layers.embedShapes || []), s()(e.decorativePage.layers.bottomCards || []), s()(e.decorativePage.layers.topCards || []))), n.concat(r)
                        }
                    }, {
                        key: "hasShapeChanged",
                        value: function() {
                            for (var e = this, t = this.app.data.typoinfo.layout_pages, n = function(n) {
                                    var a = e.firstScreenPagesIndex[n],
                                        r = t[a],
                                        i = e.getShapeFromLayoutPage(r),
                                        o = e.firstScreenShapes.filter((function(e) {
                                            return e.pageIndex === a
                                        }));
                                    return i.length !== o.length ? {
                                        v: !0
                                    } : {
                                        v: !o.every((function(e) {
                                            return i.some((function(t) {
                                                return t.id === e.id && t.shape_tree_type === e.shape_tree_type
                                            }))
                                        }))
                                    }
                                }, a = 0; a < this.firstScreenPagesIndex.length; a++) {
                                var r = n(a);
                                if ("object" === (void 0 === r ? "undefined" : b()(r))) return r.v
                            }
                            return !1
                        }
                    }, {
                        key: "handleShapeRequestFail",
                        value: function(e, t) {
                            var n = this.getShapeRecordInfo({
                                id: e,
                                shape_tree_type: t
                            });
                            n && n.fail()
                        }
                    }]), e
                }(),
                rt = function e(t) {
                    u()(this, e), this.app = t, this.shape = new at(this.app)
                },
                it = function() {
                    function e() {
                        this.disabled = !0, this.entryInContextMenu = {
                            visible: !1,
                            disabled: !0
                        }, this.entryInReviewTab = {
                            visible: !0,
                            disabled: !0
                        }, this.entryButtonInMainText = {
                            visible: !1,
                            disabled: !0
                        }, this.keyboardShortcut = {
                            visible: !0,
                            disabled: !0
                        }, this.entryInMobileInsertTab = {
                            visible: !0,
                            disabled: !0
                        }, this.entryInMobileReviewTab = {
                            visible: !0,
                            disabled: !0
                        }, this.entryInMobileEditButtons = {
                            visible: !0,
                            disabled: !0
                        }, this.entryInShape = {
                            visible: !0,
                            disabled: !0
                        }
                    }
                    return Object.defineProperty(e.prototype, "hasCommentAuthority", {
                        get: function() {
                            var e = window.APP;
                            return !e.isReadOnly() && e.isAclComment || e.isReadOnlyComment()
                        },
                        enumerable: !1,
                        configurable: !0
                    }), e.prototype.handleSelectionChange = function(e, t) {
                        var n = !0,
                            a = !0;
                        this.disabled = !0;
                        var r, i = e.isReadOnly(),
                            o = e.data && e.data.doc.getReadOnly(),
                            s = i && !window.__CONFIG__.wps.enableReadOnlyComment,
                            c = e.isCommentEnabled,
                            l = e.isHistoryVersion,
                            d = !s && c && !l && !o;
                        if (this.entryInReviewTab.visible = e.isCommentEnabled && !e.isHistoryVersion, this.entryInContextMenu.visible = d, this.entryButtonInMainText.visible = d, this.keyboardShortcut.visible = d, this.entryInMobileInsertTab.visible = this.entryInMobileReviewTab.visible = e.isCommentEnabled && !e.isHistoryVersion, this.entryInShape.visible = d, e.isCommentEnabled) {
                            var u = t.begin,
                                p = t.end,
                                h = t.ctrls,
                                f = void 0 === h ? [] : h,
                                m = t.isInComment,
                                g = t.isNonEditableInRestrictedMode,
                                v = t.isInReadonlyDocumentField,
                                y = t.isInHeaderFooter,
                                w = t.isInTextbox,
                                b = t.isAllowCommentWithControl,
                                C = t.isInFootnoteOrEndnote,
                                k = t.controlInfo,
                                T = k.isHitOnDatetime,
                                R = k.isHitOnPicture,
                                I = e.data.api.isConnected(),
                                O = e.restrictEditHandler.isInFormProtectMode,
                                _ = e.data.selection.selContext.isParagraphSetting,
                                S = !1;
                            f.some((function(t) {
                                var n = !1;
                                if ((t.begin <= u && t.end >= u && (n = !0), t.begin <= p && t.end >= p && (n = !0), n) && e.formatContentController.checkIsDefaultContent(t)) return S = !0, !0;
                                return !1
                            })), n = !I || s || o || m || T || y || w || C || v || O || g && !e.restrictEditHandler.isInCommentProtectMode || !b || S || _;
                            var P = ((r = e.data.selection.activeShape || (e.data.selection.selShapes || [])[0]) && r.isChildShape && r.topShape && (r = r.topShape), r);
                            if (P) {
                                this.entryInShape.visible && (e.isWebMode() && !P.isEmbedShape || R) && (this.entryInShape.visible = !1);
                                var E = P.pos;
                                a = !I || !this.entryInShape.visible || s || o || m || y || O || C || _ || e.data.doc.textboxs.isInTextbox(E) || e.editor.isInReadonlyDocumentField(E) || !e.restrictEditHandler.isInCommentProtectMode && e.restrictEditHandler.checkIsRangeNonEditable({
                                    pos: E,
                                    len: 1
                                }) || !e.formatContentController.checkIsEditable(E, 1).allowComment
                            } else this.entryInShape.visible = !1;
                            i && u === p && (n = !0), this.entryButtonInMainText.visible && n && (this.entryButtonInMainText.visible = !1), this.disabled = n
                        }
                        this.entryButtonInMainText.disabled = this.disabled, this.entryInContextMenu.disabled = this.disabled, this.entryInReviewTab.disabled = this.disabled, this.keyboardShortcut.disabled = this.disabled, this.entryInMobileInsertTab.disabled = this.disabled, this.entryInMobileReviewTab.disabled = this.disabled, this.entryInMobileEditButtons.disabled = this.disabled, this.entryInShape.disabled = a
                    }, e.prototype.updateStateNow = function() {
                        try {
                            var e = window.APP,
                                t = e.data.selection.selInfo.getSelectionInfo();
                            this.handleSelectionChange(e, t)
                        } catch (e) {}
                    }, e.prototype.updateMainTextEntryStatus = function() {
                        try {
                            var e = window.APP,
                                t = e.data.selection.getNormalRange().pos,
                                n = !1,
                                a = !1;
                            e.data.selection.selInfo && (a = e.data.selection.selInfo.isHitOnCtrl().isHitOnDatetime, n = e.data.selection.selInfo.checkIsSelInReadOnlyDocumentField()), (e.data.selection.selContext.isInTextbox || e.data.selection.selContext.isInHeaderFooter || e.data.selection.selContext.isInComment() || e.isCommentDisabledInRestrictEditMode() || a || e.formatContentController.isInsideControlDefault(t) || !e.formatContentController.checkIsEditable().allowComment || n || e.data.selection.selContext.isParagraphSetting) && (this.entryButtonInMainText.visible = !1)
                        } catch (e) {}
                    }, e
                }(),
                ot = function() {
                    function e() {
                        this._isInAltMode = !1, this.bindThis(["handleEnterAltMode", "handleExitAltMode"]), this.init()
                    }
                    return Object.defineProperty(e.prototype, "isInAltMode", {
                        get: function() {
                            return this._isInAltMode
                        },
                        enumerable: !1,
                        configurable: !0
                    }), e.prototype.refreshKeyTip = function() {
                        this.isInAltMode && window.postMessage(JSON.stringify({
                            eventName: "alt_web_access",
                            cmd: "refresh"
                        }))
                    }, e.prototype.clearAll = function() {
                        window.removeEventListener(f.default.names.ENTER_ALT_MODE, this.handleEnterAltMode), window.removeEventListener(f.default.names.EXIT_ALT_MODE, this.handleExitAltMode)
                    }, e.prototype.init = function() {
                        window.addEventListener(f.default.names.ENTER_ALT_MODE, this.handleEnterAltMode), window.addEventListener(f.default.names.EXIT_ALT_MODE, this.handleExitAltMode)
                    }, e.prototype.handleEnterAltMode = function() {
                        this._isInAltMode = !0
                    }, e.prototype.handleExitAltMode = function() {
                        this._isInAltMode = !1
                    }, e.prototype.bindThis = function(e) {
                        var t = this;
                        e.forEach((function(e) {
                            t[e] && (t[e] = t[e].bind(t))
                        }))
                    }, e
                }(),
                st = function() {
                    function e() {
                        this.entryInMobileInsertTab = {
                            visible: !0,
                            disabled: !1
                        }
                    }
                    return e.prototype.handleSelectionChange = function(e, t, n) {
                        var a = e.isReadOnly(),
                            r = t.controlInfo || {},
                            i = r.isIncludedByPicCtrl,
                            o = r.isHitOnPicture,
                            s = a || t.isNonEditableInRestrictedMode || t.begin === t.end && o || t.isInComment || !t.isAllowInsertPicWithControl || t.isInTextbox || t.isInReadonlyDocumentField || !n && !i || t.inOMath;
                        this.entryInMobileInsertTab.disabled = s
                    }, e
                }(),
                ct = function() {
                    function e() {
                        this.entryInMobileInsertTab = {
                            visible: !0,
                            disabled: !1
                        }
                    }
                    return e.prototype.handleSelectionChange = function(e, t, n) {
                        var a = e.isReadOnly(),
                            r = t.controlInfo,
                            i = a || !n || t.isNonEditableInRestrictedMode || t.isInReadonlyDocumentField || t.isInTextbox || t.isInComment || r.isHitAroundBlockCtrl || (r.isHitOnRichText || r.isHitOnRepeatSec) && r.isHitOnInlineCtrl || t.inTable || !t.isAllowInsertWithControl || t.inOMath;
                        this.entryInMobileInsertTab.disabled = i
                    }, e
                }(),
                lt = function() {
                    function e() {
                        this._setTrackRevisionsDisabled = !1, this.entryInMobileReviewTab = {
                            visible: !0,
                            disabled: !1
                        }
                    }
                    return Object.defineProperty(e.prototype, "setTrackRevisionsDisabled", {
                        get: function() {
                            return this._setTrackRevisionsDisabled
                        },
                        enumerable: !1,
                        configurable: !0
                    }), e.prototype.handleSelectionChange = function(e, t) {
                        var n = e.isReadOnly(),
                            a = e.restrictEditHandler.isRestrictProtectOn,
                            r = n || a;
                        this.entryInMobileReviewTab.disabled = r, this._setTrackRevisionsDisabled = r
                    }, e
                }(),
                dt = function() {
                    function e(e) {
                        this.comment = new it, this.altMode = new ot, this.picture = new st, this.table = new ct, this.revision = new lt, this.app = e
                    }
                    return e.prototype.handleSelectionChange = function() {
                        var e = this.app.data.selection,
                            t = e.selInfo.info,
                            n = e.getNormalRange(),
                            a = window.APP.formatContentController.checkIsAllowInsertObjInControl(n.pos).allowInsertObj;
                        this.comment.handleSelectionChange(this.app, t), this.picture.handleSelectionChange(this.app, t, a), this.table.handleSelectionChange(this.app, t, a), this.revision.handleSelectionChange(this.app, t)
                    }, e
                }(),
                ut = n("eae1"),
                pt = n("8233"),
                ht = function() {
                    function e() {
                        this.list = new Map
                    }
                    return e.prototype.add = function(e, t) {
                        void 0 === t && (t = {}), this.list.set(e, t)
                    }, e.prototype.get = function(e) {
                        return this.list.get(e)
                    }, e.prototype.delete = function(e) {
                        this.list.delete(e)
                    }, e.prototype.clear = function() {
                        this.list.clear()
                    }, e
                }(),
                ft = n("4b7e"),
                mt = n.n(ft),
                gt = n("ef68"),
                vt = n("2002"),
                yt = n("ebb3"),
                wt = n("475a"),
                bt = n("1a5c");

            function Ct(e) {
                var t = {
                        noOpsTip: _i18n("", "This historical content has no location information and cannot be located.", "9zijbw"),
                        deleteOrMoveTip: _i18n("", "This historical content has been deleted or moved and cannot be located.", "2bq345")
                    },
                    n = t[e] ? t[e] : t.noOpsTip;
                window.Toast.info(n)
            }

            function kt(e, t) {
                var n = _t.commonClick(e, t);
                if (!n) return !1;
                var a = window.APP.data.doc.recordHighlightRanges.find((function(e) {
                    return e.isNearest
                }));
                return a && 0 !== a.len ? n : (Ct("deleteOrMoveTip"), n.cancel(), !1)
            }

            function Tt(e, t) {
                var n = kt(e, t);
                if (!n) return !1;
                var a = window.APP.data,
                    r = a.doc.recordHighlightRanges.find((function(e) {
                        return e.isNearest
                    })),
                    i = a.doc.anchors.findAnchor(r.pos) || a.doc.inlineAnchors.findAnchor(r.pos);
                return i && i.shapeId && n.then((function() {
                    a.selection.selAlter.selectShape({
                        id: i.shapeId,
                        gcp: i.pos
                    })
                }), (function() {})), n
            }

            function Rt(e, t) {
                var n = _t.commonClick(e, t);
                if (!n) return !1;
                var a = window.APP.data.doc.recordHighlightRanges.find((function(e) {
                    return e.isNearest
                }));
                return !a || 0 === a.pos && 0 === a.len ? (Ct("deleteOrMoveTip"), n.cancel(), !1) : n
            }
            var It, Ot = ((ze = {
                    redo: function(e, t) {
                        var n = window.APP.recordLocateServ.get(e);
                        if (n && n.versions && n.versions[0]) {
                            var a = n.versions[0].getRealVersion(),
                                r = a.command && a.command.name;
                            if (r === Ce.a.mergeTableCells && Ot[r]) return void Ot[r](e, [])
                        }
                        Rt(e, t)
                    },
                    undo: function(e, t) {
                        var n = window.APP.recordLocateServ.get(e);
                        if (n && n.versions && n.versions[0]) {
                            var a = n.versions[0].getRealVersion(),
                                r = a && a.command && a.command.name;
                            if (r === Ce.a.mergeTableCells && Ot[r]) return void Ot[r](e, [])
                        }
                        Rt(e, t)
                    },
                    createFile: function() {
                        Ct()
                    },
                    updateVersion: function() {
                        Ct("deleteOrMoveTip")
                    },
                    rollBack: function() {
                        Ct("deleteOrMoveTip")
                    }
                })[Ce.a.insertWatermark] = function() {
                    Ct()
                }, ze[Ce.a.insertPageNumber] = function() {
                    Ct()
                }, ze[Ce.a.setDocProps] = function() {
                    Ct()
                }, ze[Ce.a.insertHeaderFooter] = function() {
                    Ct()
                }, ze[Ce.a.insertBreak] = function() {
                    Ct()
                }, ze[Ce.a.insertSeparator] = function() {
                    Ct()
                }, ze[Ce.a.deleteBookmarks] = function() {
                    Ct()
                }, ze[Ce.a.deleteWatermark] = function() {
                    Ct()
                }, ze[Ce.a.mergeTableCells] = function(e, t) {
                    if (_t.commonClick(e, t)) {
                        var n = window.APP.data,
                            a = n.doc.recordHighlightRanges,
                            r = a.filter((function(e) {
                                return e.isCurrentOps
                            }));
                        if (r.forEach((function(e) {
                                var t = Object(bt.g)(n.doc, e.pos, void 0);
                                t && (e.pos = t.begin, e.len = t.end - t.begin)
                            })), r.length > 1) {
                            var i = a.find((function(e) {
                                return e.isNearest
                            }));
                            if (i) {
                                var o = Object(bt.d)(n.doc, i.pos, void 0);
                                o && o.range && (n.doc.recordHighlightRanges = [{
                                    pos: o.range.begin,
                                    len: o.range.end - o.range.begin
                                }])
                            }
                        }
                    }
                }, ze[Ce.a.splitTableCells] = function(e, t) {
                    kt(e, t)
                }, ze[Ce.a.insertColumnRight] = function(e, t) {
                    if (_t.commonClick(e, t)) {
                        var n = window.APP.data,
                            a = n.doc.recordHighlightRanges.find((function(e) {
                                return e.isNearest
                            })),
                            r = Object(bt.a)(n.doc, a.pos, a.pos).ranges;
                        r && r.length && (n.doc.recordHighlightRanges = r.map((function(e) {
                            return {
                                pos: e.begin,
                                len: e.end - e.begin
                            }
                        })))
                    }
                }, ze[Ce.a.insertColumnLeft] = function(e, t) {
                    if (_t.commonClick(e, t)) {
                        var n = window.APP.data,
                            a = n.doc.recordHighlightRanges.find((function(e) {
                                return e.isNearest
                            })),
                            r = Object(bt.a)(n.doc, a.pos, a.pos).ranges;
                        r && r.length && (n.doc.recordHighlightRanges = r.map((function(e) {
                            return {
                                pos: e.begin,
                                len: e.end - e.begin
                            }
                        })))
                    }
                }, ze[Ce.a.insertRowAbove] = function(e, t) {
                    if (kt(e, t)) {
                        var n = window.APP.data,
                            a = n.doc.recordHighlightRanges.find((function(e) {
                                return e.isNearest
                            })),
                            r = Object(bt.c)(n.doc, a.pos, a.pos).range;
                        r && (n.doc.recordHighlightRanges = [{
                            pos: r.begin,
                            len: r.end - r.begin
                        }])
                    }
                }, ze[Ce.a.insertRowBelow] = function(e, t) {
                    if (kt(e, t)) {
                        var n = window.APP.data,
                            a = n.doc.recordHighlightRanges.find((function(e) {
                                return e.isNearest
                            })),
                            r = Object(bt.c)(n.doc, a.pos, a.pos).range;
                        r && (n.doc.recordHighlightRanges = [{
                            pos: r.begin,
                            len: r.end - r.begin
                        }])
                    }
                }, ze[Ce.a.insertCustomRow] = function(e, t) {
                    if (kt(e, t)) {
                        var n = window.APP.data,
                            a = n.doc.recordHighlightRanges.find((function(e) {
                                return e.isNearest
                            })),
                            r = Object(bt.c)(n.doc, a.pos, a.pos).range;
                        r && (n.doc.recordHighlightRanges = [{
                            pos: r.begin,
                            len: r.end - r.begin
                        }])
                    }
                }, ze[Ce.a.insertPicture] = function(e, t) {
                    Tt(e, t)
                }, ze[Ce.a.resizeShape] = function(e, t) {
                    Tt(e, t)
                }, ze[Ce.a.setShapeWrapFormat] = function(e, t) {
                    Tt(e, t)
                }, ze[Ce.a.moveShape] = function(e, t) {
                    Tt(e, t)
                }, ze[Ce.a.clipShape] = function(e, t) {
                    Tt(e, t)
                }, ze[Ce.a.cancelClipShape] = function(e, t) {
                    Tt(e, t)
                }, ze[Ce.a.movePicture] = function(e, t) {
                    Tt(e, t)
                }, ze[Ce.a.changePicture] = function(e, t) {
                    var n = _t.commonClick(e, t);
                    if (!n) return !1;
                    var a = window.APP.data,
                        r = a.doc.recordHighlightRanges.find((function(e) {
                            return e.isNearest
                        }));
                    if (!r) return Ct("deleteOrMoveTip"), n.cancel(), !1;
                    var i = window.APP.recordLocateServ.get(e),
                        o = i.data && i.data.commands && i.data.commands[0],
                        s = o && o.param,
                        c = s && s.shapeId,
                        l = s && s.shapeTreeType;
                    if (c) {
                        var d = -1;
                        [a.doc.anchors, a.doc.inlineAnchors].some((function(e) {
                            return e.rangeClass.forEachNode((function(e) {
                                var t = e.shapeData; - 1 === d && t && t.shapeId === c && t.shapeTreeType === l && (r.pos = d = e.pos, r.len = e.len, n.then((function() {
                                    return a.selection.selAlter.selectShape({
                                        id: c,
                                        gcp: r.pos
                                    })
                                }), (function() {})))
                            })), !(-1 === d)
                        }))
                    }
                    return 0 === r.len ? (Ct("deleteOrMoveTip"), n.cancel(), !1) : n
                }, ze[Ce.a.formatOp] = function(e, t) {
                    var n = _t.commonClick(e, t);
                    if (!n) return !1;
                    var a = window.APP.recordLocateServ.get(e),
                        r = a.versions && a.versions[0] && a.versions[0],
                        i = r && r.command,
                        o = i && i.param && i.param.opType,
                        s = r && r.ops && r.ops[0];
                    if (!r || !o && 0 !== o || !s) return Ct(), n.cancel(), !1;
                    if ([ke.bb, ke.cb, ke.db, ke.Z, ke.Y].includes(o)) return Ct(), n.cancel(), !1;
                    var c = window.APP.data,
                        l = c.doc.recordHighlightRanges.find((function(e) {
                            return e.isNearest
                        }));
                    if (!l || 0 === l.len && s.canSplit()) return Ct("deleteOrMoveTip"), n.cancel(), !1;
                    if (!1 === s.canSplit()) {
                        var d = l.pos,
                            u = l.len;
                        if ((p = c.doc.getDataLogic("final").getPapx(d)).good)
                            if (l.pos = p.pos, l.len = Math.max(Math.abs(p.pos - d) + u, p.len), d + u > p.pos + p.len)(h = c.doc.getDataLogic("final").getPapx(d + u - 1)).good && h.pos !== l.pos && (l.len = Math.abs(h.pos + h.len - d - u) + l.len)
                    } else if (o === ke.eb && 1 === l.len && "\r" === c.doc.getText(l.pos, l.len)) {
                        var p, h;
                        d = l.pos, u = l.len;
                        if ((p = c.doc.getDataLogic("final").getPapx(d)).good)
                            if (l.pos = p.pos, l.len = Math.max(Math.abs(p.pos - d) + u, p.len), d + u > p.pos + p.len)(h = c.doc.getDataLogic("final").getPapx(d + u - 1)).good && h.pos !== l.pos && (l.len = Math.abs(h.pos + h.len - d - u) + l.len)
                    }
                    return n
                }, ze[Ce.a.insertText] = function(e, t) {
                    kt(e, t)
                }, ze[Ce.a.insertTable] = function(e, t) {
                    kt(e, t)
                }, ze[Ce.a.insertTableOfContents] = function(e, t) {
                    kt(e, t)
                }, ze[Ce.a.insertHyperlink] = function(e, t) {
                    kt(e, t)
                }, ze[Ce.a.insertDatetime] = function(e, t) {
                    kt(e, t)
                }, ze[Ce.a.addContentControl] = function(e, t) {
                    kt(e, t)
                }, ze[Ce.a.editContentControl] = function(e, t) {
                    if (kt(e, t)) {
                        var n = window.APP.data,
                            a = n.doc.recordHighlightRanges.find((function(e) {
                                return e.isNearest
                            })),
                            r = n.doc.contentControls.collect(a.pos, a.len);
                        if (r && r.length) {
                            var i = r[0],
                                o = i.pos,
                                s = i.len;
                            a.pos = o, a.len = s
                        }
                    }
                }, ze[Ce.a.insertBookmark] = function(e, t) {
                    var n = Rt(e, t);
                    if (n) {
                        var a = window.APP.data,
                            r = a.doc.bookmarks;
                        if (r) {
                            var i = a.doc.recordHighlightRanges.find((function(e) {
                                return e.isNearest
                            }));
                            if (!r.getBookMark(i.pos, i.len)) return Ct("deleteOrMoveTip"), n.cancel(), !1
                        }
                    }
                    return n
                }, ze[Ce.a.insertPic4ProcessOn] = function(e, t) {
                    kt(e, t)
                }, ze[Ce.a.insertPic4LatexMath] = function(e, t) {
                    kt(e, t)
                }, ze[Ce.a.insertNewComment] = function(e, t) {
                    var n = window.APP.data,
                        a = window.APP.recordLocateServ.get(e),
                        r = a.data && a.data.commands && a.data.commands[0],
                        i = r && r.param,
                        o = Object(ut.decodeBkName)(i.bkName),
                        s = o && o.comment_id;
                    if (s) {
                        var c = n.doc.comments.getCommentByCommentId(s);
                        if (c) {
                            var l = _t.gotoRange([{
                                pos: c.pos,
                                len: c.len,
                                isNearest: !0,
                                isCurrentOps: !0
                            }], c);
                            return void(l && l.then(_t.closeHighlight, (function() {})))
                        }
                    }
                    Ct("deleteOrMoveTip")
                }, ze[Ce.a.dragTable] = function(e, t) {
                    kt(e, t)
                }, ze[Ce.a.moveTableOfRowOrCol] = function(e, t) {
                    kt(e, t)
                }, ze[Ce.a.insertBlankPage] = function(e, t) {
                    kt(e, t)
                }, ze[Ce.a.switchOfficialMode] = function(e, t) {
                    Ct("noOpsTip")
                }, ze[Ce.a.doAITypeset] = function() {
                    Ct()
                }, ze.undoAITypeset = function() {
                    Ct()
                }, ze[Ce.a.modifyStyle] = function() {
                    Ct()
                }, ze[Ce.a.deleteStyle] = function() {
                    Ct()
                }, ze[Ce.a.applySmartToc] = function(e, t) {
                    kt(e, t)
                }, ze),
                _t = function() {
                    function e() {}
                    return e.getCommandType = function(e, t) {
                        var n = "";
                        return e.commands && e.commands.length ? n = e.commands[0].name : e.undo ? n = "undo" : e.redo ? n = "redo" : t === vt.a.ROLL_BACK ? n = "rollBack" : t === vt.a.OFFLINE_UPDATE && (n = "updateVersion", 1 === e.version && (n = "createFile")), n
                    }, e.getNearestRange = function(e) {
                        var t = window.APP.uilManager.getGCPOnVisible(),
                            n = Object(gt.__spreadArray)([], e, !0).reverse().find((function(e) {
                                return e.pos >= t
                            })) || e[0];
                        return n.isNearest = !0, n
                    }, e.click = function(t) {
                        var n = t.revision,
                            a = t.info,
                            r = t.type,
                            i = t.mergedRevisions,
                            o = e.getCommandType(a, r);
                        (Ot[o] || e.commonClick)(n, i)
                    }, e.commonClick = function(t, n) {
                        var a = e.getHighlightRanges(t, n);
                        if (!a) return !1;
                        var r = e.gotoRange(a);
                        return !!r && (r.then(e.closeHighlight, (function() {})), r)
                    }, e.getHighlightRanges = function(e, t) {
                        var n = window.APP.recordLocateServ,
                            a = Object(gt.__spreadArray)([e], t || [], !0).reduce((function(e, t) {
                                try {
                                    var a = n.locate(t);
                                    a.error || (e[t] = a.rgs.sort((function(e, t) {
                                        return t.pos - e.pos
                                    })).reduce((function(e, t) {
                                        var n = {
                                            pos: t.pos,
                                            len: isNaN(t.len) ? 0 : t.len
                                        };
                                        if (e.every((function(e) {
                                                return e.pos !== n.pos || e.len !== n.len
                                            }))) {
                                            var a = e.find((function(e) {
                                                return e.pos === n.pos + n.len
                                            }));
                                            a ? (a.pos = n.pos, a.len = n.len + a.len) : e.push(n)
                                        }
                                        return e
                                    }), []))
                                } catch (e) {
                                    console.error(e)
                                }
                                return e
                            }), {}),
                            r = Object.keys(a).sort((function(e, t) {
                                return parseInt(t) - parseInt(e)
                            }));
                        if (!r.length || !a[e]) return console.log("[record locate]: ".concat(e), "\n", n.get(e)), Ct(), !1;
                        var i = r.reduce((function(e, t, n) {
                            return a[t].forEach((function(t) {
                                var a = t.pos,
                                    r = t.len;
                                e.every((function(e) {
                                    return e.pos !== a || e.len !== r
                                })) && e.push(Object(gt.__assign)({
                                    pos: a,
                                    len: r
                                }, 0 === n ? {
                                    isCurrentOps: !0
                                } : {}))
                            })), e
                        }), []);
                        return console.log("[record locate]: ".concat(e) + "\n", n.get(e), "\n", "highlightRanges: [".concat(i.map((function(e) {
                            return "{pos:" + e.pos + ",len:" + e.len + "}"
                        })), "]")), i
                    }, e.gotoRange = function(t, n) {
                        var a = window.APP.data;
                        a.selection.selContext.isInComment() && (window.APP.uilManager.exitCommentBody(), a.selection.setPosition(0, 0, {
                            updateOnly: !0
                        }));
                        var r = e.getNearestRange(t.filter((function(e) {
                                return e.isCurrentOps
                            }))),
                            i = a.doc.getSubDocType(r.pos),
                            o = n || (i ? a.doc.commentBodys.getCommentByPos(r.pos) : null),
                            s = r.pos,
                            c = r.len;
                        if (o && (s = o.begin, c = o.len), !o && i === De.Comment && 0 === c || c < 0) return Ct("deleteOrMoveTip"), !1;
                        for (var l = 0; l < t.length; l++) {
                            var d = t[l];
                            d !== r && d.pos + d.len === r.pos && (r.pos = d.pos, r.len = d.len + r.len, t.splice(l--, 1))
                        }
                        a.doc.recordHighlightRanges = t;
                        var u = function() {},
                            p = new Promise((function(e, t) {
                                var n = Object(yt.b)(s + c).then(e, t);
                                u = function() {
                                    n.cancel && n.cancel(), t()
                                }
                            }));
                        return p.cancel = u, p.then((function() {
                            if (o) {
                                var e = a.doc.commentBubbles.getBubbleByRange(o.begin, o.len);
                                if (e) {
                                    a.doc.recordHighlightRanges.push({
                                        pos: o.begin,
                                        len: o.len
                                    });
                                    var t = e.id,
                                        n = {
                                            commentId: o.comment_id,
                                            rcId: o.rc_id,
                                            bubbleId: t
                                        };
                                    window.APP.todoList.add(wt.a.ShowCommentItemAfterFindLocate, n), window.APP.workspace.scrollToPos(a.typoinfo.getPosition(o.begin).pos), ue.a.dispatchEvent(ue.a.comments.SCROLL_FIND_COMMENT, n)
                                }
                            } else 0 === r.len ? (a.selection.setPosition(r.pos, r.pos + r.len), window.APP.workspace.makesureCursorVisible(!0, !0)) : (window.APP.workspace.scrollToPos(a.typoinfo.getPosition(r.pos).pos), window.APP.workspace.refreshDryly())
                        }), (function() {
                            a.doc.clearRecordHighlight()
                        })), p
                    }, e.closeHighlight = function() {
                        It && clearTimeout(It), It = setTimeout((function() {
                            window.APP.data.doc.clearRecordHighlight(), window.APP.workspace.refreshDryly(), It = null
                        }), 1e3)
                    }, e
                }(),
                St = _t,
                Pt = n("c238"),
                Et = n("ac93"),
                xt = n("c60b"),
                At = function() {
                    function e() {
                        this.rangesMap = new Map
                    }
                    return e.prototype.setRanges = function(e) {
                        if (!Array.isArray(e)) return "";
                        var t = Object(Et.c)();
                        return this.rangesMap.set(t, e.map((function(e) {
                            return {
                                pos: e.pos,
                                len: e.len
                            }
                        }))), t
                    }, e.prototype.adjustRangeAfterContentChange = function(e, t, n) {
                        var a = this,
                            r = [];
                        this.rangesMap.forEach((function(a, i) {
                            Object(xt.a)(e, t, n, a), 0 === a.length && r.push(i)
                        })), r.forEach((function(e) {
                            a.rangesMap.delete(e)
                        }))
                    }, e.prototype.removeRangesById = function(e) {
                        var t = this,
                            n = !1;
                        return e.forEach((function(e) {
                            n = t.rangesMap.delete(e) || n
                        })), n && window.APP.workspace.refreshContinently(), n
                    }, e.prototype.getRanges = function() {
                        var e = [];
                        return this.rangesMap.forEach((function(t) {
                            e = e.concat(t)
                        })), e
                    }, e.prototype.getRangesByRange = function(e, t) {
                        void 0 === t && (t = !1);
                        var n = [],
                            a = e.pos,
                            r = e.pos + e.len;
                        return this.rangesMap.forEach((function(e) {
                            e.forEach((function(e) {
                                var i = e.pos,
                                    o = i + e.len;
                                if (!(e.pos >= r || e.pos + e.len <= a))
                                    if (t) switch (!0) {
                                        case i >= a && o <= r:
                                            n.push(e);
                                            break;
                                        case i < a && o > r:
                                            n.push(Object.assign({}, e, {
                                                pos: a,
                                                len: r - a
                                            }));
                                            break;
                                        case i < a && o <= r:
                                            n.push(Object.assign({}, e, {
                                                pos: a,
                                                len: o - a
                                            }));
                                            break;
                                        case i >= a && o > r:
                                            n.push(Object.assign({}, e, {
                                                pos: i,
                                                len: r - i
                                            }))
                                    } else n.push(e)
                            }))
                        })), n
                    }, e
                }(),
                Dt = function(e) {
                    function t() {
                        var t = null !== e && e.apply(this, arguments) || this;
                        return t.rangesMap = new Map, t.sameLevelRangesMap = new Map, t
                    }
                    return Object(gt.__extends)(t, e), t.prototype.setRanges = function(e, t) {
                        if (void 0 === t && (t = !0), !window.Array.isArray(e)) return console.warn("参数错误，应为Array<{ pos: number; len: number; color: string; type: string }>"), "";
                        var n = "u_" + Object(Et.c)(),
                            a = [],
                            r = [];
                        return e.forEach((function(e) {
                            if (Number.isInteger(e.pos) && Number.isInteger(e.len) && "string" == typeof e.color && "string" == typeof e.type) {
                                var t = {
                                    pos: e.pos,
                                    len: e.len,
                                    color: e.color,
                                    type: e.type,
                                    isAddStrongDescent: e.isAddStrongDescent,
                                    isSameLevelWithContent: e.isSameLevelWithContent
                                };
                                e.isSameLevelWithContent ? r.push(t) : a.push(t)
                            }
                        })), a.length > 0 && this.rangesMap.set(n, a), r.length > 0 && this.sameLevelRangesMap.set(n, r), t && (a.length > 0 || r.length > 0) && window.APP.workspace.refreshContinently(), n
                    }, t.prototype.setUnderlineGroup = function(e) {
                        var t = this,
                            n = e.map((function(e) {
                                return t.setRanges(e, !1)
                            }));
                        return n.length && window.APP.workspace.refreshContinently(), n
                    }, t.prototype.getSameLevelRangesByRange = function(e) {
                        var t = this,
                            n = [];
                        return this.sameLevelRangesMap.forEach((function(a) {
                            a.forEach((function(a) {
                                t.isIntersect(a, e) && n.push(a)
                            }))
                        })), n
                    }, t.prototype.isIntersect = function(e, t) {
                        var n = e.pos + e.len,
                            a = t.pos + t.len;
                        return !(n <= t.pos || e.pos >= a)
                    }, t.prototype.removeRangesById = function(e) {
                        var t = this,
                            n = !1;
                        return e.forEach((function(e) {
                            n = t.rangesMap.delete(e) || n, n = t.sameLevelRangesMap.delete(e) || n
                        })), n && window.APP.workspace.refreshContinently(), n
                    }, t
                }(At),
                Mt = function(e) {
                    function t() {
                        var t = null !== e && e.apply(this, arguments) || this;
                        return t.rangesMap = new Map, t
                    }
                    return Object(gt.__extends)(t, e), t.prototype.setRanges = function(e, t) {
                        if (void 0 === t && (t = !0), !window.Array.isArray(e)) return console.warn("参数错误，应为Array<{ pos: number; len: number; color: string }>"), "";
                        var n = "hl_" + Object(Et.c)(),
                            a = [];
                        return this.rangesMap.set(n, a), e.forEach((function(e) {
                            Number.isInteger(e.pos) && Number.isInteger(e.len) && "string" == typeof e.color && a.push({
                                pos: e.pos,
                                len: e.len,
                                color: e.color
                            })
                        })), t && a.length > 0 && window.APP.workspace.throttleForceRefresh(), n
                    }, t.prototype.setHighlightGroup = function(e) {
                        var t = this,
                            n = e.map((function(e) {
                                return t.setRanges(e, !1)
                            }));
                        return n.length && window.APP.workspace.throttleForceRefresh(), n
                    }, t
                }(At),
                Vt = function() {
                    function e() {
                        this.rangesMap = new Map
                    }
                    return e.prototype.triggerRefresh = function(e) {
                        var t = this;
                        if (0 !== e.length) {
                            var n = Math.min.apply(Math, e.map((function(e) {
                                    return e.pos
                                }))),
                                a = {
                                    pos: n,
                                    len: Math.max.apply(Math, e.map((function(e) {
                                        return e.pos + e.len
                                    }))) - n
                                };
                            requestAnimationFrame((function() {
                                var e, n, r, i;
                                try {
                                    (null === (r = null === (n = null === (e = window.APP.data) || void 0 === e ? void 0 : e.typoinfo) || void 0 === n ? void 0 : n.updater) || void 0 === r ? void 0 : r.onChpxChanged) && window.APP.data.typoinfo.updater.onChpxChanged(t, a)
                                } catch (e) {
                                    console.error("customFontStyle triggerRefresh", e)
                                }(null === (i = window.APP.workspace) || void 0 === i ? void 0 : i.refreshContinently) && window.APP.workspace.refreshContinently()
                            }))
                        }
                    }, e.prototype.setRanges = function(e, t) {
                        if (void 0 === t && (t = !0), !Array.isArray(e)) return "";
                        var n = "f_" + Object(Et.c)(),
                            a = [];
                        return this.rangesMap.set(n, a), e.forEach((function(e) {
                            Number.isInteger(e.pos) && Number.isInteger(e.len) && "string" == typeof e.fontColor && a.push({
                                pos: e.pos,
                                len: e.len,
                                fontColor: e.fontColor
                            })
                        })), t && this.triggerRefresh(a), n
                    }, e.prototype.setFontStyleGroup = function(e) {
                        var t = this,
                            n = e.map((function(e) {
                                return t.setRanges(e, !1)
                            }));
                        if (n.length > 0) {
                            var a = e.flat();
                            this.triggerRefresh(a)
                        }
                        return n
                    }, e.prototype.clearFontStyleGroup = function() {
                        if (this.rangesMap.size > 0) {
                            var e = [];
                            this.rangesMap.forEach((function(t) {
                                e.push.apply(e, t)
                            })), this.rangesMap.clear(), e.length > 0 && this.triggerRefresh(e)
                        }
                    }, e.prototype.getCustomFontStyle = function(e, t) {
                        var n = [],
                            a = e + t;
                        return this.rangesMap.forEach((function(t) {
                            t.forEach((function(t) {
                                var r = t.pos + t.len;
                                t.pos < a && r > e && n.push(t)
                            }))
                        })), n
                    }, e.prototype.removeRangesById = function(e) {
                        var t = this,
                            n = [],
                            a = !1;
                        return e.forEach((function(e) {
                            var r = t.rangesMap.get(e);
                            r && (n.push.apply(n, r), a = t.rangesMap.delete(e) || a)
                        })), a && this.triggerRefresh(n), a
                    }, e.prototype.adjustRangeAfterContentChange = function(e, t, n) {
                        var a = this,
                            r = [];
                        this.rangesMap.forEach((function(a, i) {
                            var o = t.length;
                            if (n) a.forEach((function(t) {
                                t.pos >= e ? t.pos += o : t.pos + t.len > e && (t.len += o)
                            }));
                            else
                                for (var s = a.length - 1; s >= 0; s--) {
                                    var c = a[s];
                                    if (c.pos >= e + o) c.pos -= o;
                                    else {
                                        if (c.pos + c.len <= e) continue;
                                        a.splice(s, 1)
                                    }
                                }
                            0 === a.length && r.push(i)
                        })), r.forEach((function(e) {
                            a.rangesMap.delete(e)
                        }))
                    }, e
                }(),
                Lt = function() {
                    function e() {
                        this.highlight = new Mt, this.underline = new Dt, this.fontStyle = new Vt
                    }
                    return e.prototype.afterOpen = function() {
                        window.APP.data.doc.attachObserver(this)
                    }, e.prototype.clearAll = function() {
                        try {
                            window.APP.data.doc.detachObserver(this)
                        } catch (e) {}
                    }, e.prototype.onInsertText = function(e, t, n) {
                        this.highlight.adjustRangeAfterContentChange(t, n, !0), this.underline.adjustRangeAfterContentChange(t, n, !0), this.fontStyle.adjustRangeAfterContentChange(t, n, !0)
                    }, e.prototype.onDeleteText = function(e, t, n) {
                        this.highlight.adjustRangeAfterContentChange(t, n, !1), this.underline.adjustRangeAfterContentChange(t, n, !1), this.fontStyle.adjustRangeAfterContentChange(t, n, !1)
                    }, e
                }(),
                jt = n("4681"),
                Nt = n("9e9d"),
                Ut = n("3254"),
                Bt = n("6360"),
                Ft = n.n(Bt),
                Ht = n("50a2"),
                Gt = n.n(Ht),
                Wt = n("70d6"),
                Qt = function() {
                    function e() {
                        this.renderJdeTypes = [2, 10]
                    }
                    return e.prototype.canRenderDomJde = function(e, t) {
                        return t.isRenderDomJde() && t.isJdeControl() && this.renderJdeTypes.includes(t.jdeControlData.jdetype) && e.svgNode && t.drawingLayout && t.drawingLayout.layoutRect
                    }, e.prototype.getJdeComponent = function(e) {
                        var t = null;
                        switch (e.jdeControlData.jdetype) {
                            case 2:
                                t = Ft.a;
                                break;
                            case 10:
                                t = Gt.a;
                                break;
                            default:
                                t = null
                        }
                        return t
                    }, e.prototype.render = function(e, t) {
                        var n = this.getJdeComponent(t);
                        if (!n) return !1;
                        var a = t.drawingLayout.layoutRect,
                            r = document.createElementNS("http://www.w3.org/2000/svg", "foreignObject");
                        return r.setAttribute("x", "0"), r.setAttribute("y", "0"), r.setAttribute("width", a.width), r.setAttribute("height", a.height), window.APP.frontUtil.ReactDom.render(Object(Wt.a)(n, {
                            controlData: t.jdeControlData
                        }), r), e.svgNode.appendChild(r), !0
                    }, e
                }();

            function Yt(e) {
                var t, n = this;
                if (void 0 === e && (e = 18e5), !this.data) return Promise.reject(new Error("[waitLocalRenderReady] app.data not found"));
                var a = this.data,
                    r = a.doc,
                    i = a.typoinfo,
                    o = i.updater,
                    s = 0,
                    c = r.getMainTextLength(),
                    l = function() {
                        for (o.updatePages({
                                from: 0,
                                to: Math.max(i.layout_pages.length, 1)
                            }); !o.finished();) o.updatePages({
                            from: i.layout_pages.length,
                            to: i.layout_pages.length + 1
                        });
                        return Promise.resolve(!0)
                    },
                    d = "",
                    u = function(e) {
                        d = e, console.info("Wait ready current step " + e)
                    };
                this.data.shapeManager.disableClean();
                var p = new Promise((function(a, i) {
                    t = setTimeout((function() {
                        i({
                            error: "Time out",
                            curStep: d
                        })
                    }), e), u("load data"), new Promise((function(e) {
                        ! function t() {
                            var n = r.concernRanges[0].len;
                            if (n >= c) e(!0);
                            else if (n > s) {
                                var a = {
                                    gcpCurrent: n,
                                    length: Math.min(c - n, 5e3)
                                };
                                console.info("Wait local load data", " [".concat(a.gcpCurrent, ", ").concat(a.gcpCurrent + a.length, ")")), window.APP.api.queryRangeAsync(a, !1).then((function(e) {
                                    e ? t() : setTimeout(t, 200)
                                })), s = n
                            } else console.info("Wait local load data laste query has not reture"), setTimeout(t, 200)
                        }()
                    })).then((function() {
                        return u("first typo end"), l()
                    })).then((function() {
                        return u("wait drawing tools"), new Promise((function(e) {
                            if (n.initDrawingTools) var t = setInterval((function() {
                                n.initDrawingTools || (clearInterval(t), l().then((function() {
                                    e(!0)
                                })))
                            }), 50);
                            else e(!0)
                        }))
                    })).then((function() {
                        return u("wait bidi and math"), new Promise((function(e) {
                            var t = setInterval((function() {
                                n.initCreateMathsCache || n.initCreateBidi || (clearInterval(t), e(!0))
                            }), 50)
                        }))
                    })).then((function() {
                        return Object(gt.__awaiter)(n, void 0, void 0, (function() {
                            return Object(gt.__generator)(this, (function(e) {
                                switch (e.label) {
                                    case 0:
                                        u("wait fonts"), e.label = 1;
                                    case 1:
                                        return e.trys.push([1, 3, , 4]), [4, this.data.fontService.getReadyPromise()];
                                    case 2:
                                        return e.sent(), [3, 4];
                                    case 3:
                                        return e.sent(), console.info("wait fonts time out"), [3, 4];
                                    case 4:
                                        return [2, Promise.resolve(!0)]
                                }
                            }))
                        }))
                    })).then((function() {
                        return u("wait shape image data"), new Promise((function(e) {
                            var t = setInterval((function() {
                                n.data.shapeManager.isAllReady() && (clearInterval(t), e(!0))
                            }), 50)
                        }))
                    })).then((function() {
                        return u("final typo end"), l()
                    })).then((function() {
                        return clearTimeout(t), a(!0)
                    }))
                }));
                return p.finally((function() {
                    n.data.shapeManager.enableClean()
                })), p
            }
            var qt = function() {
                    function e() {
                        var e = this;
                        this.editVersion = void 0, this.subscribers = new Set, this.updateCommandEditVersion = function(t) {
                            e.editVersion = t.revision;
                            var n = e.typoVersion;
                            e.subscribers.forEach((function(e) {
                                try {
                                    e(n)
                                } catch (e) {
                                    console.error(e)
                                }
                            }))
                        }, this.onChanged = function(t) {
                            return e.subscribers.add(t),
                                function() {
                                    e.subscribers.delete(t)
                                }
                        }
                    }
                    return Object.defineProperty(e.prototype, "typoVersion", {
                        get: function() {
                            var e;
                            return {
                                fileVersion: this.fileVersion,
                                editVersion: null !== (e = this.editVersion) && void 0 !== e ? e : 0
                            }
                        },
                        enumerable: !1,
                        configurable: !0
                    }), Object.defineProperty(e.prototype, "fileVersion", {
                        get: function() {
                            var e, t;
                            return null !== (t = null === (e = null === window || void 0 === window ? void 0 : window.fileInfo) || void 0 === e ? void 0 : e.version) && void 0 !== t ? t : 0
                        },
                        enumerable: !1,
                        configurable: !0
                    }), e
                }(),
                Jt = !1;

            function zt(e, t) {
                e.forEach((function(e) {
                    for (var n in e)
                        for (var a = e[n].objRgs, r = function(e) {
                                var n = a[e],
                                    r = [{
                                        name: "selectionRange",
                                        param: {
                                            pos: n.begin,
                                            len: n.end - n.begin,
                                            layoutIndex: n.layoutIndex
                                        }
                                    }],
                                    i = n.shapeIdxPath,
                                    o = n.selShapeIdxPaths,
                                    s = n.shapeTreeType;
                                if ((o || i) && (o || [i]).forEach((function(e) {
                                        r.push({
                                            name: "selShapeItem",
                                            param: {
                                                shapeTreeType: s,
                                                shapeIdxPath: e
                                            }
                                        })
                                    })), ee.d(t, r, !1)) {
                                    var c = r[0].param;
                                    if (n.begin = c.pos, n.end = c.pos + c.len, r.length > 1) {
                                        for (var l = [], d = 1, u = r.length; d < u; ++d) {
                                            var p = r[d].param.shapeIdxPath;
                                            p.some((function(e) {
                                                return e < 0
                                            })) || l.push(p)
                                        }
                                        0 === l.length ? (delete n.shapeIdxPath, delete n.selShapeIdxPaths, delete n.shapeTreeType) : 1 === l.length ? (n.shapeIdxPath = l[0], delete n.selShapeIdxPaths) : (n.selShapeIdxPaths = l, delete n.shapeIdxPath)
                                    }
                                }
                            }, i = 0; i < a.length; ++i) r(i)
                }))
            }

            function Kt(e) {
                if (window.APP && window.APP.restrictEditHandler && window.APP.restrictEditHandler.isLimitAreaEnable) {
                    var t = Object(Ae.getQuery)("ctrlid");
                    if (t) {
                        var n = e.formatContentController.findControlById(t);
                        if (!n) return void window.Toast.error(_i18n("", "The protected area has been deleted", "1ezyrr"));
                        ue.a.dispatchEvent(ue.a.taskPane.OPEN_AREA_PROTECTION);
                        var a = n.pos,
                            r = n.len,
                            i = Object(yt.b)(a + r),
                            o = function e(t) {
                                t.detail.isClick && (i && i.cancel && i.cancel(), window.removeEventListener(ue.a.names.DOC_SELECTION_CHANGED, e))
                            };
                        i.then((function() {
                            e.data.selection.setPosition(a, a + r, {
                                isSend: !0
                            }), e.data.selection.begin.position === a && e.workspace.makesureCursorVisible(!0)
                        })).finally((function(e) {
                            window.removeEventListener(ue.a.names.DOC_SELECTION_CHANGED, o)
                        })), window.addEventListener(ue.a.names.DOC_SELECTION_CHANGED, o)
                    }
                }
            }
            var Xt = function() {
                function e() {
                    var t = this;
                    u()(this, e), this.isPreview = !1, this.isReadonlyOnLocal = !1, this.customRenderManager = new Lt, this.jdeRenderManager = new Qt, this.isHighlightMode = !1, this.ttvReported = !1, this.isInHistoryReview = Object(Ae.hasQuery)("version"), this.handleUnload = function() {
                        t.isPreview || t.editor && t.editor.closeLastTransact(), Object(pt.b)()
                    }, this.updatePicPageGround = function() {
                        t.isPCMode() ? window.APP.data.typoinfo.layout_pages.map((function(e) {
                            e.backgroundClear()
                        })) : t.isWebMode() && (window.APP.workspace.canvasHandler.backgroundClear(), t.updater.updateBackgroundShape()), window.APP.workspace.enableUpdate(), window.APP.editor.viewSettings.setBackGroundSettings(!0)
                    }, this.notifyProtectTypeChanged = function(e, t) {
                        var n = e || {},
                            a = n.protectOn,
                            r = n.protectType;
                        f.default.dispatchEvent(ue.a.restrictEdit.SHOW_RESTRICT_CHANGE_TOAST, {
                            protectOn: a,
                            protectType: r,
                            cmdUserId: t
                        })
                    }, this.locCooperRecord = function(e) {
                        St.click(e)
                    }, this.changeTrackRevisions = function(e, n) {
                        var a = !(arguments.length > 2 && void 0 !== arguments[2]) || arguments[2],
                            r = t.data.doc.textStream.getRevisionTextStream();
                        r.doSetTrackChanges(e, n);
                        var i = a ? r.initiatorUserID : null;
                        t.notifyTrackChange(r.isTrackingChanges, i)
                    }, this.changeDefaultTabSize = function(e) {
                        var n = e.newDefaultTabStop;
                        n && (t.data.doc.settings.setDefaultTabSize(Object(Ut.d)(n)), t.updater && t.updater.onSettingsChanged(), t.workspace && t.workspace.refreshForcedly())
                    }, this.scheduler = new Ze, this.info = {}, this.newRange = null, this.isNewDoc = !1, this.popStateStack = null, this.serverConfig = {}, this.config = {}, this.view = {}, window.APP = this, this.api = Y.a.buildGetInstance(this), le(window.g_rpt), Object(te.b)(), this.isFilePermissionConfirmed = !1, this.isFirstTimeHandleBookmark = !0, this.isFirstScreenRendered = !1, this.isAppRecovered = !1, this.applyLocalOperation = !0, this.userAclUpdate = null, this.dumpPic = window.location.search.indexOf("dumpPic") >= 0, this._currentClipBoardInfo = null, this.lazyLoadCoreModulesCache = {}, this.collection = new rt(this), this.isExecutingCmd = !1, this.cmdUserId = null, this.functionStatus = new dt(this), this.initURLConfigs(), this.pluginMgr = Pt.a, this.isCmdResponse = !1, this._isAIContentGenerating = !1, this.waitLocalRenderReady = Yt.bind(this), this.typoVersionSvc = new qt
                }
                var t, n, a, r, o;
                return h()(e, [{
                    key: "util",
                    value: function() {
                        return Ee
                    }
                }, {
                    key: "toggleReadonlyOnLocal",
                    value: function(e) {
                        this.isReadonlyOnLocal = e, this.workspace.switchIndicatorVisibility(!e)
                    }
                }, {
                    key: "isReadOnly",
                    value: function() {
                        return !!(this.data && this.data.doc && this.data.doc.getReadOnly()) || (!!this.isReadonlyOnLocal || (this.isPreview || this.isAclRead || !this.canEdit() || this.dumpPic))
                    }
                }, {
                    key: "isReadOnlyComment",
                    value: function() {
                        return !(Object(xe.b)() || !this.isReadOnly() || !this.isAclComment)
                    }
                }, {
                    key: "supportReadOnlyComment",
                    value: function() {
                        return !(!window.__CONFIG__.wps.enableReadOnlyComment || window.__WPSENV__.cache_preview || this.data && this.data.doc && this.data.doc.getReadOnly())
                    }
                }, {
                    key: "isEmbed",
                    value: function() {
                        return !1
                    }
                }, {
                    key: "isLogin",
                    value: function() {
                        return this.info && this.info.userid && "-1" !== this.info.userid && !this.info.userid.startsWith("fake")
                    }
                }, {
                    key: "clearAll",
                    value: function() {
                        this.openApi && this.openApi.eventRefire.onDocumentDestroy(), this.blinkIntervalID && (clearInterval(this.blinkIntervalID), this.blinkIntervalID = null), this.blinkCallbackTimeoutID && (clearTimeout(this.blinkCallbackTimeoutID), this.blinkCallbackTimeoutID = null), this.viewUIL && this.viewUIL.clearAll(!0), this.todoList && this.todoList.clear(), this.customRenderManager && this.customRenderManager.clearAll(), window.removeEventListener(f.default.names.ON_BEFORE_UNLOAD, this.handleUnload), window.removeEventListener(ue.a.pageBackground.ON_PAGE_GROUND_UPDATE, this.updatePicPageGround)
                    }
                }, {
                    key: "rebuild",
                    value: function() {
                        this.data && (this.clearAll(), this._lastData = {
                            selRange: this.data.selection.getNormalRange(),
                            appState: {
                                isCooperationMode: this.isCooperationMode
                            },
                            isEditMode: !!this.isEditMode,
                            commentStatus: this.commentShowStatus,
                            isRebuildForEncodingChange: window.__WPS_TEXT_ENCODING_SELECT_TIME__ - Date.now() < 1e4
                        }, this.commentsDataManager = null, this.coreComponentsGetterPromise = null, this.renderComponentGetterPromise = null, this.updaterComponentGetterPromise = null, this.newRange = null, this.oldNewRange = null, this.data = null, this.view.workspace && this.view.workspace.clearAll(), this.view = {})
                    }
                }, {
                    key: "recover",
                    value: function() {
                        if (this._lastData) {
                            var e = this._lastData.selRange,
                                t = 0,
                                n = this.data.doc.getMainTextLength(),
                                a = {
                                    updateOnly: pe.isPad && this._lastData.isRebuildForEncodingChange
                                };
                            if (t > e.pos || t + n < e.pos + e.len ? this.data.selection.setPosition(0, 0, a) : this.data.selection.setPosition(e.pos, e.pos + e.len, a), this.isEditMode = this._lastData.isEditMode, this._lastData.appState.isCooperationMode && this.appApi.switchToCooperationMode(!0), this._lastData.commentStatus) {
                                var r = this._lastData.commentStatus;
                                this.appApi.setCommentShowStatus(r)
                            }
                            this._lastData = null, this.isAppRecovered = !0
                        }
                    }
                }, {
                    key: "preloadUIL",
                    value: (o = l()(regeneratorRuntime.mark((function e() {
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this.initViewUIL();
                                case 2:
                                    this.viewUIL && this.viewUIL.preload && this.viewUIL.preload();
                                case 3:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function() {
                        return o.apply(this, arguments)
                    })
                }, {
                    key: "initViewUIL",
                    value: function() {}
                }, {
                    key: "init",
                    value: (r = l()(regeneratorRuntime.mark((function e(t) {
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return this.rebuild(), this.todoList = new ht, e.next = 4, this.initData(t, this.api);
                                case 4:
                                    return e.next = 6, this.data.init(t);
                                case 6:
                                    return e.next = 8, this.initView();
                                case 8:
                                    this.recover(), this.defaultPageCount = this.data.typoinfo.pageCount, !this.isPreview && this.initTemplate(), this.notifyTrackChange(this.data.doc.textStream.getRevisionTextStream().isTrackingChanges);
                                case 12:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return r.apply(this, arguments)
                    })
                }, {
                    key: "createDocumentMapManager",
                    value: function() {
                        return null
                    }
                }, {
                    key: "initOverBase",
                    value: function(e) {
                        if (void 0 !== e.woReviewHighlightMode && (this.isHighlightMode = e.woReviewHighlightMode), !this.isAppRecovered)
                            if (this.editor.isPalaceMuseumTemplate) {
                                var t = this.data.doc.getContentControlsInMainText();
                                if (t[1] && "text" === t[1].data.private.title) {
                                    var n = t[1].begin + 1;
                                    this.data.selection.setPosition(n, n)
                                }
                            } else if (this.restrictEditHandler.restrictState = {
                                isRestrictProtectOn: e.protectOn,
                                restrictType: e.protectType
                            }, this.restrictEditHandler.isLimitAreaEnable = e.limitAreaEnable, this.restrictEditHandler.isLimitAreaOn = e.limitAreaOn, this.restrictEditHandler.permissionOfOuterOfLimitArea = e.permissionOfOuterOfLimitArea, this.restrictEditHandler.limitAreaProtKeyUUID = e.limitAreaProtKeyUUID, this.formatContentController.isRestrictEditMode) this.formatContentController.selectFirstControl();
                        else {
                            var a = this.data.doc.getDocumentStart();
                            this.data.selection.setPosition(a, a, {
                                updateOnly: !0
                            })
                        }
                        window.APP.workspace.changeShapeBtn && window.APP.workspace.changeShapeBtn.update({
                            isEditMode: !this.isReadOnly() && this.isEditMode
                        })
                    }
                }, {
                    key: "handleBookmark",
                    value: function(e) {
                        var t = this.getLinkName();
                        if (t) {
                            var n = this.initializedBookmarkInfo;
                            if (console.log("【书签信息】", n), n && t) {
                                var a = n.range,
                                    r = n.inComment,
                                    i = n.commentRange,
                                    o = r ? i : a,
                                    s = this.data.typoinfo.getLayoutPageCache(this.data.typoinfo.pageCount - 1);
                                if (s) {
                                    var c = o.pos + o.len,
                                        l = s.end;
                                    c > l && this.data.api.queryRange({
                                        gcpCurrent: l,
                                        length: c - l
                                    })
                                }
                                this.restrictEditHandler.restrictState = {
                                    protectOn: e.protectOn,
                                    protectType: e.protectType
                                };
                                var d = function() {
                                    var e = o.pos,
                                        t = o.len;
                                    Object(yt.b)(e).then((function() {
                                        window.APP.data.selection.setPosition(e, e + t, {
                                            isSend: !0
                                        }), window.APP.workspace.makesureCursorVisible(!0)
                                    }))
                                };
                                if (pe.isMobile) {
                                    if (!r) {
                                        var u = {
                                            blink: {
                                                range: {
                                                    pos: o.pos,
                                                    len: o.len
                                                },
                                                color: "#ffffff",
                                                isOnlyOnce: !0
                                            }
                                        };
                                        this.setSelectionHightLight(u.blink, {
                                            blinkTime: 20,
                                            intervalTime: 60,
                                            totalTime: 300
                                        }, d)
                                    }
                                } else d();
                                Object(Ae.removeQuery)("linkname")
                            }
                        }
                    }
                }, {
                    key: "setBookmarkHandled",
                    value: function() {
                        this.isFirstTimeHandleBookmark = !1
                    }
                }, {
                    key: "getLinkName",
                    value: function() {
                        var e = "",
                            t = window.location.search;
                        if (-1 === t.indexOf("linkname=") && (t = window._parent.location.search), t = decodeURIComponent(t), /linkname=/.test(t)) {
                            var n = t.match(/linkname=([^?|&]+)/);
                            e = n && n[1]
                        }
                        return e
                    }
                }, {
                    key: "getBookmarkInfo",
                    value: function() {
                        var e = this.getLinkName();
                        if (e) return this.data.doc.bookmarks.getBookmarkInfo(e)
                    }
                }, {
                    key: "setSelectionHightLight",
                    value: function(e, t, n) {
                        var a = this;
                        if (e.color && e.range && t.blinkTime) {
                            var r = {
                                    ranges: [{
                                        pos: e.range.pos,
                                        len: e.range.len,
                                        color: e.color
                                    }],
                                    time: t.blinkTime
                                },
                                i = window.utils.Lodash.throttle((function(e) {
                                    ue.a.dispatchEvent(he.a.HIGHLIGHT.BLINK, {
                                        affair: "blink",
                                        params: e
                                    })
                                }), t.blinkTime);
                            if (t.intervalTime && t.totalTime) {
                                if (t.intervalTime > t.totalTime) return void console.warn("间隔时间请小于总时间哦");
                                if (t.blinkTime > t.intervalTime) return void console.warn("高亮时间请小于间隔时间哦，否则会闪烁错乱");
                                this.blinkIntervalID && clearInterval(this.blinkIntervalID), this.blinkCallbackTimeoutID && clearTimeout(this.blinkCallbackTimeoutID), e.isImmediately && i(r), this.blinkIntervalID = setInterval((function() {
                                    i(r)
                                }), t.intervalTime), this.blinkCallbackTimeoutID = setTimeout((function() {
                                    a.blinkIntervalID && clearInterval(a.blinkIntervalID), a.blinkIntervalID = null, n && n()
                                }), t.totalTime)
                            } else i(r), n && n()
                        } else console.warn("blink error")
                    }
                }, {
                    key: "getWatermark",
                    value: function() {
                        return this._watermark && 0 !== Object.keys(this._watermark).length ? this._watermark : null
                    }
                }, {
                    key: "setWatermark",
                    value: function(e) {
                        var t = arguments.length > 1 && void 0 !== arguments[1] && arguments[1];
                        e && (this._watermark = e, t && this.workspace && this.workspace.refreshForcedly())
                    }
                }, {
                    key: "focusInput",
                    value: function() {
                        this.workspace.input.focus()
                    }
                }, {
                    key: "blurInput",
                    value: function(e) {
                        this.workspace.input.blur(e)
                    }
                }, {
                    key: "update",
                    value: function(e) {}
                }, {
                    key: "updateWordStat",
                    value: function(e) {
                        this.data && this.data.updateWordStat(e)
                    }
                }, {
                    key: "updateComponent",
                    value: function() {
                        this.data && this.data.typoinfo.updateComponent(!0, {})
                    }
                }, {
                    key: "loadInfo",
                    value: function(e) {
                        this.info = Object.assign(this.info, e), ue.a.dispatchEvent(ue.a.names.DOC_APP_INFO_LOADED, e)
                    }
                }, {
                    key: "setServicesLoader",
                    value: function(e) {
                        this.servicesLoader = e
                    }
                }, {
                    key: "load",
                    value: function(e, t, n, a, r) {
                        this.api.openFile(e, t, n, a, r)
                    }
                }, {
                    key: "getWordStat",
                    value: function(e) {
                        var t = e.wordStat;
                        return e && e.queryResult && e.queryResult.forEach((function(e) {
                            "wordStat" === e.name && (t = e.result)
                        })), t
                    }
                }, {
                    key: "isAllowChangeSelection",
                    value: function(e) {
                        var t = this.data.doc.getSubDocType(e);
                        return t === De.MainText || !this.isWebMode() || this.isWebMode() && (t === De.Comment || t === De.Footnote || t === De.Endnote)
                    }
                }, {
                    key: "changeSelectionByLocalCommand",
                    value: function(e, t) {
                        if (e.find((function(e) {
                                return "insertComment" === e.name
                            }))) {
                            var n = (this.data.doc.comments.getLocalComment() || {}).body;
                            n && (t.pos = n.pos + n.len - 1, t.len = 0)
                        }
                    }
                }, {
                    key: "handleCmdResponseInPreviewMode",
                    value: function(e) {
                        e.queryResult && this.onQueryCommandResult(e.queryResult)
                    }
                }, {
                    key: "handleCmdResponse",
                    value: function(e, t) {
                        var n = this;
                        if (this.workspace) {
                            if (this.typoVersionSvc.updateCommandEditVersion(e), e.onlyChangeDocProps) return this.data.doc.docInfo = e.docInfo, this.onExecCommandResult(e.execResult, {
                                cmdUserId: e.cmdUserId
                            }), void f.default.cooper.onDocumentSaveSuccess();
                            if (e.broadcastCmdMsg) this.onBroadcastExecDetail(e);
                            else {
                                this.cmdUserId = e.cmdUserId;
                                var a = De.MainText;
                                e.wordStat = this.getWordStat(e);
                                var r = e.queryResult,
                                    i = e.execResult;
                                if (!(r && r.length > 0 && r.every((function(e) {
                                        return "processData" === e.name
                                    })))) {
                                    this.prepareServerDate(e);
                                    var o = window.g_rpt.needSendToSvr;
                                    window.g_rpt.needSendToSvr = !1, this.applyLocalOperation = i && i.length, this.updateShapeCache(e), this.clearNewObjForGroupShape(e);
                                    var c = {
                                        begin: -1,
                                        end: -1
                                    };
                                    this.data.selection.backupUndoRedoSel = c, this.beforeApplyServerVersions(e), this.workspace.disableUpdate(!0);
                                    var l = window.g_rpt.applyServerVersions(e, !0);
                                    this.isEnableSelectionPositionRestore(e, l) && this.workspace.saveSelection(), this.workspace.enableUpdate(!0), this.afterApplyServerVersions(e, l);
                                    var d = this.data.selection.getNormalRange(),
                                        u = this.data.selection.isStartActive();
                                    if (!window.__CONFIG__.wps.disableCoreTypo && !this.data.doc.useCoreTypo) {
                                        var p = this.data.doc;
                                        p.footnotes.rangeClass.tree.empty() && p.endnotes.rangeClass.tree.empty() || (this.data.doc.useCoreTypo = !0, this.data.typoinfo.changeToCoreTypo && this.data.typoinfo.changeToCoreTypo())
                                    }
                                    "concernRanges" in e ? this.update({
                                        typoInfo: e.typoInfo,
                                        textStream: e.textStream,
                                        concernRanges: e.concernRanges,
                                        wordStat: e.wordStat,
                                        docInfo: e.docInfo
                                    }) : e.wordStat && this.updateWordStat(e.wordStat);
                                    var h = null;
                                    if (-1 !== c.begin) {
                                        window.APP.isCompareMode && this.data.doc.revisions.beginUndoRedo(), this.data.selection.selContext.setHeaderfooterLayoutIndex(c.layoutIndex);
                                        var m = pe.isMobile && this.isCardMode ? c.begin : c.end;
                                        if (a = this.data.doc.getSubDocType(c.begin), this.isAllowChangeSelection(c.begin)) {
                                            var g = c.shapeIdxPath,
                                                v = c.selShapeIdxPaths;
                                            (g || v) && (h = {
                                                shapeTreeType: c.shapeTreeType,
                                                shapeIdxPath: g,
                                                selShapeIdxPaths: v
                                            });
                                            this.data.selection.setPosition(c.begin, m, {
                                                isSend: !1,
                                                updateOnly: !0
                                            })
                                        }
                                        d = this.data.selection.getNormalRange(), u = this.data.selection.isStartActive(), window.APP.isCompareMode && this.data.doc.revisions.endUndoRedo()
                                    }
                                    delete this.data.selection.backupUndoRedoSel;
                                    var y = ee.g(l);
                                    ! function(e, t) {
                                        if (e && !(e.length <= 0) && t.applyVersions && t.applyVersions.length && t.applyVersions[0].isVerOfCurExec) {
                                            var n = new ee.a,
                                                a = n.getMainOps(t.applyVersions, !1),
                                                r = n.getLocalCmds(t.localCommitedVersion);
                                            if (r.length) {
                                                var i = r[0];
                                                if ("insertText" === i.name) {
                                                    var o = i.param.pos,
                                                        s = null;
                                                    if (Object.keys(a).forEach((function(e) {
                                                            a[e].forEach((function(e) {
                                                                "doInsertText" === e.name && e.param.pos === o && (s = e)
                                                            }))
                                                        })), i.param.strlen !== s.param.strlen) {
                                                        var c = s.param.strlen - i.param.strlen;
                                                        e.forEach((function(e) {
                                                            e.param.pos > o && (e.param.pos += c)
                                                        }))
                                                    }
                                                }
                                            }
                                        }
                                    }(y, l);
                                    var w = void 0,
                                        b = e.execResult;
                                    if (b && b.length) {
                                        var C = e.selStart,
                                            k = e.selEnd;
                                        if (C > 0 && k > 0 && C === k && b.some((function(e) {
                                                return "insertDatetime" === e.cmdName
                                            }))) this.data.doc.getDataLogic("final").getText(k - 1, 1).charCodeAt(0) === Le.f && (e.selStart = C - 1, e.selEnd = k - 1)
                                    }
                                    var T = !1,
                                        R = !this.data.selection.selContext.shapeIdxPathOfTextbox && this.data.selection.selShapeIdxPaths,
                                        I = void 0,
                                        O = this.data.selection.activeShapeTreeType;
                                    if (void 0 !== e.selStart && e.selStart >= 0 && void 0 !== e.selEnd && e.selEnd >= 0) w = {
                                        pos: e.selStart,
                                        len: e.selEnd - e.selStart
                                    }, T = !0;
                                    else if (this.data.selection.tran) {
                                        var _ = function(e, t) {
                                            for (var n = arguments.length > 2 && void 0 !== arguments[2] && arguments[2], a = {
                                                    applyVersions: [],
                                                    resetBaseVersions: []
                                                }, r = 0; r < t.applyVersions.length; ++r) {
                                                var i = t.applyVersions[r];
                                                (n || !i.isSelf) && i.taskVer > e.taskVer && a.applyVersions.push(i)
                                            }
                                            for (var o = 0; o < t.resetBaseVersions.length; ++o) {
                                                var s = t.resetBaseVersions[o];
                                                if ((n || !s.isSelf) && s.taskVer > e.taskVer) {
                                                    for (var c = !1, l = 0; l < t.applyVersions.length; ++l) {
                                                        var d = t.applyVersions[l];
                                                        if (d.bornTaskVer === s.bornTaskVer || d.bornTaskVer === s.taskVer) {
                                                            c = !0;
                                                            break
                                                        }
                                                    }
                                                    c || a.resetBaseVersions.push(s)
                                                }
                                            }
                                            return a
                                        }(this.data.selection.tran, l, !0);
                                        if (_.applyVersions.length > 0 || _.resetBaseVersions.length > 0) {
                                            var S = [{
                                                name: "selectionRange",
                                                param: d
                                            }];
                                            if (h && (h.selShapeIdxPaths || [h.shapeIdxPath]).forEach((function(e) {
                                                    S.push({
                                                        name: "selShapeItem",
                                                        param: {
                                                            shapeTreeType: h.shapeTreeType,
                                                            shapeIdxPath: e
                                                        }
                                                    })
                                                })), ee.d(_, S, !1), w = S[0].param, h) {
                                                I = [];
                                                for (var P = 1, E = S.length; P < E; ++P) {
                                                    var x = S[P].param.shapeIdxPath;
                                                    x.some((function(e) {
                                                        return e < 0
                                                    })) || I.push(x)
                                                }
                                                0 === I.length ? I = null : O = h.shapeTreeType
                                            }
                                        } else w = d, h && (I = h.selShapeIdxPaths || [h.shapeIdxPath], O = h.shapeTreeType)
                                    } else {
                                        var A = l && 0 === l.localCommitedVersion.length && l.applyVersions.length && l.applyVersions[l.applyVersions.length - 1],
                                            D = A && A.extRanges.get(window.APP.data.selection),
                                            M = !1;
                                        if (D) {
                                            var V = D.beginRgs && D.beginRgs.objRgs && D.beginRgs.objRgs[0] || {
                                                    begin: -1,
                                                    end: -1
                                                },
                                                L = V.begin,
                                                j = V.end;
                                            L === d.pos && j === d.len + d.pos && function(e, t) {
                                                var n = Object.keys(e),
                                                    a = Object.keys(t);
                                                if (n.length !== a.length) return !1;
                                                for (var r = 0, i = n.length; r < i; ++r) {
                                                    var o = n[r],
                                                        s = e[o],
                                                        c = t[o];
                                                    if (Array.isArray(s)) {
                                                        if (!Array.isArray(c)) return !1;
                                                        if (s.length !== c.length) return !1;
                                                        for (var l = 0, d = s.length; l < d; ++l)
                                                            if (s[l] !== c[l]) return !1
                                                    } else if (s !== c) return !1
                                                }
                                                return !0
                                            }(D.beginRgs.objRgs[0], D.endRgs.objRgs[0]) && (M = !0)
                                        }
                                        var N = [{
                                            name: "selectionRange",
                                            param: d
                                        }];
                                        if (R && R.forEach((function(e) {
                                                N.push({
                                                    name: "selShapeItem",
                                                    param: {
                                                        shapeTreeType: n.data.selection.activeShapeTreeType,
                                                        shapeIdxPath: e
                                                    }
                                                })
                                            })), ee.d(l, N, !e.bSendedCmdBlock), w = N[0].param, R) {
                                            I = [];
                                            for (var U = 1, B = N.length; U < B; ++U) {
                                                var F = N[U].param.shapeIdxPath;
                                                F.some((function(e) {
                                                    return e < 0
                                                })) || I.push(F)
                                            }
                                            0 === I.length && (I = null)
                                        }
                                        if (M) {
                                            var H = D.endRgs.objRgs[0];
                                            H.begin = w.pos, H.end = w.pos + w.len, I ? (H.shapeTreeType = this.data.selection.activeShapeTreeType, I.length > 1 ? H.selShapeIdxPaths = [].concat(s()(I)) : H.shapeIdxPath = I[0]) : (delete H.shapeIdxPath, delete H.selShapeIdxPaths, delete H.shapeTreeType)
                                        }
                                    }
                                    this.data.selection.tran = null,
                                        function(e, t) {
                                            if (e.localCommitedVersion.length > 0)
                                                for (var n = 0; n < e.applyVersions.length; ++n) {
                                                    var a = e.applyVersions[n];
                                                    if (a.isSelf) {
                                                        for (var r = {
                                                                applyVersions: [],
                                                                resetBaseVersions: []
                                                            }, i = 0; i <= n; ++i) {
                                                            var o = e.applyVersions[i];
                                                            o.isSelf || r.applyVersions.push(o)
                                                        }
                                                        for (var s = 0; s < e.resetBaseVersions.length; ++s) {
                                                            var c = e.resetBaseVersions[s];
                                                            c.isSelf || c.taskVer > a.taskVer || r.resetBaseVersions.push(c)
                                                        }
                                                        0 === r.applyVersions.length && 0 === r.resetBaseVersions.length || t(a.extRanges, r)
                                                    }
                                                }
                                        }(l, zt),
                                        function(e, t) {
                                            var n = e.applyVersions.length,
                                                a = e.resetBaseVersions.length;
                                            if (n > 0 && a > 0)
                                                for (var r = 0; r < n; ++r)
                                                    for (var i = e.applyVersions[r], o = 0; o < a; ++o) {
                                                        var s = e.resetBaseVersions[o];
                                                        if (i.bornTaskVer === s.bornTaskVer || i.bornTaskVer === s.taskVer) {
                                                            for (var c = {
                                                                    applyVersions: [],
                                                                    resetBaseVersions: []
                                                                }, l = 0; l < r; ++l) c.applyVersions.push(e.applyVersions[l]);
                                                            for (var d = 0; d < o; ++d) c.resetBaseVersions.push(e.resetBaseVersions[d]);
                                                            (c.applyVersions.length > 0 || c.resetBaseVersions.length > 0) && t(i.extRanges, c);
                                                            break
                                                        }
                                                    }
                                        }(l, zt);
                                    var G = !1;
                                    if (this.data.selection.isComposing && (w.len = this.data.selection.getNormalRange().len), i && i.length > 0) {
                                        var W = i[i.length - 1];
                                        if (-1 !== ["insertRowAbove", "insertRowBelow", "insertCustomRow", "insertColumnLeft", "insertColumnRight"].indexOf(W.cmdName) && (w.pos = e.selStart, w.len = 0, G = !0), "receiveAIGCPiece" === W.cmdName) {
                                            w = d;
                                            var Q = this.data.doc.getSubDocRange(0);
                                            w.pos = Math.min(Q.len, d.pos), w.len = w.pos + w.len > Q.len ? Q.len - w.pos : w.len
                                        }
                                        if ("directInsertContent" === W.cmdName) {
                                            var Y = this.data.doc.getSubDocRange(0);
                                            w.pos = Math.min(Y.len - 1, void 0 !== W.end ? W.end : 0), w.len = 0
                                        }
                                    }
                                    this.api.clearCommands(), te.c.setEditToScreenCollectEable(!1), this.api.offlineClient && this.api.offlineClient.isNeedEnterRecover() ? y && y.length && this.api.offlineClient.onLocalCmdsReapplyBefore(y) : y.forEach(this.reApplyLocalCmd, this), te.c.setEditToScreenCollectEable(!0), window.g_rpt.needSendToSvr = o, this.afterReapplyLocalCmd(y, w, l), y[0] && "deleteComment" === y[0].name && (w.pos = y[0].param.pos, w.len = y[0].param.len);
                                    var q = w.pos,
                                        J = w.pos + w.len,
                                        z = this.data.doc.limitInSubdoc(q, J);
                                    if (q = z.begin, J = z.end, u) {
                                        var K = q;
                                        q = J, J = K
                                    }
                                    if (this.workspace.disableUpdate(!1, !0), a = this.data.doc.getSubDocType(q), this.changeSelection(q, J, e, t, I, O) && e.bSendedCmdBlock && T && l.applyVersions.length > 0) {
                                        var X = l.applyVersions[l.applyVersions.length - 1];
                                        X.isSelf && X.commitExtObjects(window.g_rpt.transDepositedContainer.transDepositedGetArray())
                                    }
                                    var Z = f.default.cooper.getCooperCenter().getCooperationUsers(),
                                        $ = [];
                                    Z.forEach((function(e) {
                                        null != e._range && $.push(e._range)
                                    })), ee.h(l, e.baseDataVer, $), this.data.selection.selCoop.setCooperationSelections(Z, this.info), this.workspace.enableUpdate(!1, !0), this.oldNewRange = null, this.data.selection.update({
                                        isEditing: !0,
                                        updateOnly: !0,
                                        instant: !0,
                                        isDisableForce: G
                                    }), this.isEnableSelectionPositionRestore(e, l) && this.workspace.restoreSelection(), e.queryResult && this.onQueryCommandResult(e.queryResult), e.replaceResult && ue.a.dispatchEvent(ue.a.names.DOC_REPLACE_RESULT, e.replaceResult), e.execResult && (e.cmdUserId && this.data.doc.reviewMgr.updateCmdUserId(e.cmdUserId), this.onExecCommandResult(e.execResult, {
                                        subDocTypeToResponse: a,
                                        cmdUserId: e.cmdUserId
                                    }));
                                    var ne = e.execResult && e.execResult.find((function(e) {
                                        return "modifyComments" === e.cmdName
                                    }));
                                    if (this.data.doc.reviewMgr.onModifyComments(ne), 0 == this.isReadOnly() && t && f.default.cooper.onDocumentSaveSuccess(), this.uilManager) {
                                        var ae = this.uilManager.undoRedoHandler;
                                        ae && (ae.state.isUndoRedo = !1)
                                    }
                                    this.cmdUserId && (this.isExecutingCmd = !1), this.cmdUserId = null, this.viewUIL.typoUpdate(), this.viewUIL.onCmdResponse(), e.typoInfo && this.data.doc.useCoreTypo && this.updateComponent(), this.applyLocalOperation = !0, "concernRanges" in e && ue.a.dispatchEvent(ue.a.document.ON_DOC_DATA_LOAD), ue.a.dispatchEvent(ue.a.document.ON_DOC_VERSION_CHANGE), e && e.execResult && e.execResult.find((function(e) {
                                        return e && "paste" === e.cmdName
                                    })) && this.openApi && this.openApi.hyperlink && this.openApi.hyperlink.onPasteHyperlink(e.execResult)
                                }
                            }
                        }
                    }
                }, {
                    key: "prepareServerDate",
                    value: function(e) {
                        var t = e.execResult;
                        this.editor && t && t.length > 0 && this.editor.reportPaste(t[0]), this.updateStateByDocInfo(e), this.checkPreviewLimit(e), void 0 !== e.error && this.onCmdError(e)
                    }
                }, {
                    key: "onCmdResponse",
                    value: function(e) {
                        var t = !(arguments.length > 1 && void 0 !== arguments[1]) || arguments[1];
                        if (this.isPreview) this.handleCmdResponseInPreviewMode(e);
                        else {
                            this.isCmdResponse = !0;
                            try {
                                this._mockResponseError(), this.handleCmdResponse(e, t)
                            } catch (t) {
                                window.__CONFIG__.wps.isEnableCmdExceptionReload && ue.a.dispatchEvent(ue.a.names.ON_CORE_ERROR);
                                var n = {
                                    execResult: e.execResult,
                                    queryResult: e.queryResult
                                };
                                if (ue.a.dispatchEvent(ue.a.names.ON_RESPONSE_ERROR, n), !this.isCmdExceptionOccurred) {
                                    var a = JSON.stringify(i()({
                                            type: "response",
                                            name: "edit_blocking",
                                            cmd: e.execResult && e.execResult.reduce((function(e, t) {
                                                return e.push(t.cmdName), e
                                            }), []).join(",") || ""
                                        }, this.getCoreErrorContext())),
                                        r = {
                                            message: a,
                                            stack: t.stack,
                                            toString: function() {
                                                return a
                                            }
                                        };
                                    window.badJsFunc(!1, {
                                        error: r
                                    }), console.error(window.isDebugger ? t : new Error(a)), this.isCmdExceptionOccurred = !0
                                }
                                this.api.queryInit()
                            }
                            this.isCmdResponse = !1
                        }
                    }
                }, {
                    key: "changeSelection",
                    value: function(e, t, n, a, r, i) {
                        if (!this.isAllowChangeSelection(e)) return !1;
                        var o = n.execResult && n.execResult.some((function(e) {
                                return "paste" === e.cmdName
                            })),
                            s = {
                                isSend: this.data.selection.selCoop.cachedParam.isCacheSendSelChanged,
                                updateOnly: !0,
                                selectionShapes: n.selectionShapes,
                                preventScroll: !a || n.selectionShapes,
                                isGlyphTail: n.glyphTail,
                                hasInsertText: o,
                                isPaste: o,
                                isKeepVer: !0
                            };
                        r && (s.selShapeIdxPaths = r, s.shpaeTreeType = i);
                        var c = this.data.selection.selInfo && this.data.selection.selInfo.getValidActiveDocumentFieldNames();
                        return c && c.length ? s.documentFieldNames = c : s.documentFieldNames = [], this.data.selection._dispatch("onUILOperationTriggered", e, t, s), this.data.selection.notifySelectionChanged({
                            fromServer: !0
                        }), !0
                    }
                }, {
                    key: "reApplyLocalCmd",
                    value: function(e) {
                        var t = this.workspace.updateDisabled;
                        t || this.workspace.disableUpdate();
                        var n = {},
                            a = this.data.selection.selInfo.getValidActiveDocumentFieldNames();
                        if (a && a.length ? n.documentFieldNames = a : n.documentFieldNames = [], this.data.selection.setPosition(e.param.pos, e.param.pos + e.param.len, n)) {
                            if ("deleteText" === e.name || (e.param.rgs = this.data.selection.getNormalRanges(e.param.isExpendPara)), t || this.workspace.enableUpdate(), this.editor.cmdExecutor.exec(e, !0)) {
                                var r = window.g_rpt.adjustTransactsQueueForLocalOnly();
                                r && (e.param.pos = r.localCommand.param.pos, e.param.len = r.localCommand.param.len), e.param.localId && (e.localOnly = !0), this.api.pushCommand(e)
                            }
                            if (e.param && e.param.extendDocumentFieldNames && e.param.extendDocumentFieldNames.length) {
                                var i = this.data.doc.documentFields,
                                    o = [];
                                e.param.extendDocumentFieldNames.forEach((function(e) {
                                    var t = i.getFieldByName(e);
                                    t && o.push(t)
                                })), o.length && i.extendDocumentFields(o, e.param.pos, e.param.strlen)
                            }
                        } else console.warn("reapply local cmd failed!", e)
                    }
                }, {
                    key: "onQueryCommandResult",
                    value: function(e) {
                        if (e)
                            for (var t = 0; t < e.length; ++t) this.handleQueryCommandResult(e[t])
                    }
                }, {
                    key: "onExecCommandResult",
                    value: function(e) {
                        var t = this,
                            n = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {};
                        if (e && 0 !== e.length)
                            for (var a = n.subDocTypeToResponse, r = n.cmdUserId, i = ["paste", "smartPaste"], o = ["insertBreak", "undo", "redo", "insertRowAbove", "insertRowBelow", "insertColumnLeft", "insertColumnRight"], s = 0; s < e.length; ++s) {
                                var c = e[s].cmdName;
                                if (-1 !== i.indexOf(c) || e[s].isPaste) {
                                    var l = void 0;
                                    void 0 !== e[s].gcp && void 0 !== e[s].ccp && (l = {
                                        pos: e[s].gcp,
                                        len: e[s].ccp
                                    });
                                    var d = "paste" === c || e[s].isPaste ? f.default.names.edit.COPY_PASTE_SUCCESS : ue.a.names.SELECTIVE_PASTE_SUCCESS;
                                    f.default.dispatchEvent(d, {
                                        range: l
                                    }), this.workspace.makesureCursorVisible(), l && this.data.doc.inlineAnchors.rangeClass.collectRanges(l.pos, l.len).some((function(e) {
                                        if (e.shapeData.extData && e.shapeData.extData.isBrokenImg) return t.workspace.showToast("error", _i18n("", "Image pasting failed, please open the original image and \"copy\" and paste it, or use \"insert image\"", "3wt7kn")), !0
                                    }));
                                    break
                                }
                                if (-1 !== o.indexOf(c)) {
                                    var u = "undo" === c && (e[s].versionTag || "").startsWith("AITypeset");
                                    u || this.workspace.makesureCursorVisible();
                                    var p = "undo" === c && (e[s].versionTag || "").startsWith("copilotAI");
                                    p && ue.a.dispatchEvent(ue.a.ai.ON_COPILOT_LUI_DISCARD)
                                } else if ("replaceBookmarkContent" === c) ue.a.dispatchEvent(ue.a.names.DOC_REPLACE_RESULT, e);
                                else if ("protectDoc" === c || "unprotectDoc" === c) {
                                    if (!e[s].error) {
                                        var h = e[s],
                                            m = h.protectOn,
                                            g = h.protectType;
                                        this.restrictEditHandler.restrictState = {
                                            isRestrictProtectOn: m,
                                            restrictType: "protectDoc" === c ? g : fe.c
                                        };
                                        var v = this.data.selection.getNormalRange();
                                        this.changeSelection(v.pos, v.pos + v.len, {}, !1), this.notifyProtectTypeChanged(e[s], r), g !== fe.e && m || this.changeTrackRevisions(m, r, !1)
                                    }
                                    window.g_rpt.lockCurVersion(), window.g_rpt.lockCurrentUndoSteps()
                                } else if ("setDocProps" === c) this.viewUIL.onDocSetProps(e[s]);
                                else if ("setTrackRevisions" === c) e[s].error || this.changeTrackRevisions(e[s].trackRevisions, e[s].userId);
                                else if ("setRevisionSettings" === c) e[s].error || this.editor.viewSettings.doSetRevisionSettings(e[s]);
                                else if ("execSetBackGround" === c) e[s].error || this.updatePicPageGround();
                                else if ("opTabStops" === c) this.changeDefaultTabSize(e[s]);
                                else if (["limitAreaOn", "limitAreaOff"].includes(c)) {
                                    if (!e[s].error) {
                                        var y = e[s],
                                            w = y.limitAreaOn,
                                            b = y.permissionOfOuterOfLimitArea,
                                            C = y.limitAreaProtKeyUUID;
                                        this.restrictEditHandler.isLimitAreaOn = w, this.restrictEditHandler.permissionOfOuterOfLimitArea = b, ["limitAreaOn"].includes(c) && (this.restrictEditHandler.limitAreaProtKeyUUID = C)
                                    }
                                    window.g_rpt.lockCurVersion(), window.g_rpt.lockCurrentUndoSteps()
                                }
                                if ("undo" !== c && "redo" !== c || (ue.a.dispatchEvent(ue.a.names.DOC_UNDO_REDO, {
                                        type: c
                                    }), a !== De.MainText && a !== De.Comment && a !== De.Footnote && a !== De.Endnote && this.isWebMode() && this.workspace.showToast("warn", "undo" === c ? _i18n("", "Undo Operation in Non-Body Area", "dyi29a") : _i18n("", "Redo Operation in Non-Body Area", "fa10vd"))), "receiveAIGCPiece" === c || "insertAIGCContent" === c || "jumpToAIContent" === c) {
                                    var k = e[s],
                                        T = k.aiRangeStart,
                                        R = k.aiRangeEnd;
                                    void 0 !== T && void 0 !== R && ue.a.dispatchEvent(ue.a.ai.AI_RANGE_CHANGE, {
                                        begin: T,
                                        end: R
                                    })
                                }
                                if ("copilotImport" === c || "copilotEndStreamImport" === c || "copilotStopImport" === c) {
                                    var I = e[s].highlightRanges;
                                    if (I && I.length > 0) {
                                        var O = I[0].start,
                                            _ = I[I.length - 1].end;
                                        ue.a.dispatchEvent(ue.a.ai.AI_RANGE_CHANGE, {
                                            begin: O,
                                            end: _
                                        })
                                    }
                                }
                                "switchOfficialMode" === c && this.officialModeManager && this.officialModeManager.onSwitchOfficialMode(e[s])
                            }
                    }
                }, {
                    key: "onBroadcastExecDetail",
                    value: function(e) {
                        if (e.command) {
                            var t = e.userId,
                                n = e.command,
                                a = n.name;
                            if ("insertInks" === a)(this.isMobileMode() || this.isWebMode()) && f.default.dispatchEvent(ue.a.cooperation.ON_NOTIFY_TIPS, {
                                cmdName: a,
                                userid: t
                            });
                            else if ("formatOp" === a) {
                                var r = n.param;
                                r.opType !== ke.bb && r.opType !== ke.cb && r.opType !== ke.db && r.opType !== ke.ab && r.opType !== ke.Y || f.default.dispatchEvent(ue.a.cooperation.ON_NOTIFY_TIPS, {
                                    cmdName: a,
                                    type: r.opType,
                                    userid: t
                                })
                            }
                        }
                    }
                }, {
                    key: "handleQueryCommandResult",
                    value: function(e) {
                        switch (this.api.executeQueryCmdCallback(e), e.name) {
                            case "autoNums":
                                this.data.doc.docmap && this.data.doc.docmap.onQueryAutoNumStringBack(e.error, e.result);
                                break;
                            case "copy":
                                this.uilManager.clipboardHandler.onServerCopy(e);
                                break;
                            case "copyFormat":
                                0 !== e.error ? (this.uilManager.editHandler.state.formats = void 0, ue.a.dispatchEvent(ue.a.formatPainter.ON_FORMAT_PAINTER_RESET)) : this.uilManager.editHandler.state.formats = e.result.formats;
                                break;
                            case "docProperties":
                                e.error || this.data.doc.updateDocProperties(e.result)
                        }
                    }
                }, {
                    key: "hasPreparedRange",
                    value: function() {
                        return null != this.newRange
                    }
                }, {
                    key: "appendSendInfo",
                    value: function(e) {
                        var t = this;
                        if (this.data) {
                            if (!this.isPreview) {
                                var n = 0;
                                this.workspace && (n = this.data.typoinfo.getCurrentPos(this.workspace.getCurrentRect()));
                                var a = {
                                    pos: n,
                                    len: 0
                                };
                                this.transRange(a, !0), e.currentPos = a.pos
                            }
                            null != this.newRange && (e.newRange = {
                                gcpCurrent: this.newRange.gcpCurrent,
                                length: this.newRange.length
                            }, e.currentPos >= e.newRange.gcpCurrent && e.currentPos < e.newRange.gcpCurrent + e.newRange.length || (e.currentPos = e.newRange.gcpCurrent + parseInt(e.newRange.length / 2)), this.oldNewRange = this.newRange, this.newRange = null), this.data.api.hasQueryCommands() && (e.queryCommands = this.data.api.gainQueryCommands());
                            var r = this.data.doc.textStream.getRevisionTextStream(),
                                i = window.APP.info.userid;
                            e.commands && r && e.commands.forEach((function(e) {
                                e.param && (e.param.woRevisionUserName = r.username, e.param.woRevisionUserId = r.revisionUserId, e.param.woRevisionUserProviderId = Object(Nt.c)(i), e.param.appOptions = t.getAppOptions())
                            }))
                        } else console.warn("数据未准备好，此处有问题，此时不应该调这个函数，不知道什么时候会触发")
                    }
                }, {
                    key: "prepareRange",
                    value: function(e, t) {
                        if (null != e) {
                            if (!this.oldNewRange || this.oldNewRange.gcpCurrent != e.gcpCurrent || this.oldNewRange.length != e.length) {
                                var n = this.transRange({
                                        pos: e.gcpCurrent,
                                        len: e.length
                                    }, !0),
                                    a = void 0,
                                    r = void 0;
                                t && null !== this.newRange ? (a = Math.min(this.newRange.gcpCurrent, n.pos), r = Math.max(this.newRange.gcpCurrent + this.newRange.length, n.pos + n.len) - a) : (a = n.pos, r = n.len), this.newRange = {
                                    gcpCurrent: a,
                                    length: r
                                }
                            }
                        } else this.newRange = null
                    }
                }, {
                    key: "onTypoChanged",
                    value: function(e) {
                        console.log("onTypoChaned:", e)
                    }
                }, {
                    key: "updateRanges",
                    value: function(e, t, n, a) {
                        var r = t,
                            i = e,
                            o = e + r;
                        a.forEach((function(e) {
                            var t = e.pos,
                                a = e.pos + e.len;
                            n ? i >= t ? i <= a && (a += r) : (t += r, a += r) : t < o && a > i ? t <= i ? a = a - r < i ? i : i + (a - o) : (t = i, a = a - o > 0 ? i + (a - o) : t) : t >= o && (t -= r, a -= r), e.pos = t, e.len = a - t
                        }))
                    }
                }, {
                    key: "getLocalVersionOps",
                    value: function() {
                        for (var e = window.g_rpt, t = [], n = [], a = e.curVersion; a > e.baseVersion; a--) {
                            var r = e.getTransact(a);
                            r && n.push(r)
                        }
                        for (var i = n.length - 1; i >= 0; i--)
                            for (var o = n[i], s = 0; s < o.operates.length; s++) {
                                var c = o.operates[s];
                                t.push(c)
                            }
                        return t
                    }
                }, {
                    key: "transRange",
                    value: function(e, t) {
                        for (var n = [e], a = this.getLocalVersionOps(), r = 0; r < a.length; r++)
                            for (var i = a[r].data, o = 0; o < i.length; o++) {
                                var s = i[o];
                                switch (s.name) {
                                    case "doInsertText":
                                        this.updateRanges(s.param.pos, s.param.strlen, !t, n);
                                        break;
                                    case "doDeleteText":
                                        this.updateRanges(s.param.pos, s.param.len, !!t, n)
                                }
                            }
                        return n[0]
                    }
                }, {
                    key: "updateShapeCache",
                    value: function(e) {
                        var t = this;
                        e.shapePics && e.shapePics.forEach((function(e) {
                            t.data.shapeManager.addDelayRenderShapeId(e.shapeId)
                        }))
                    }
                }, {
                    key: "beforeApplyServerVersions",
                    value: function(e) {
                        this.data.doc.beforeApplyServerVersions(e), ue.a.dispatchEvent(ue.a.workspace.APPLY_SERVER_VERSIONS_BEFORE, e)
                    }
                }, {
                    key: "afterApplyServerVersions",
                    value: function(e, t) {
                        this.data.doc.comments._updateRcId(), this.data.doc.comments.idCacheMgr.clear(), this.data.doc.commentBubbles.idMgr.clear(), this.data.doc.afterApplyServerVersions(e), ue.a.dispatchEvent(ue.a.workspace.APPLY_SERVER_VERSIONS_AFTER, i()({}, e, {
                            retObj: t
                        })), e.baseDataVer !== e.curDataVer && ue.a.dispatchEvent(ue.a.workspace.SERVER_VERSION_CHANGED)
                    }
                }, {
                    key: "afterReapplyLocalCmd",
                    value: function(e, t, n) {
                        this.changeSelectionByLocalCommand(e, t), this.data.doc.comments.idCacheMgr.clearLocalId(), this.data.doc.commentBubbles.idMgr.clearLocalId(), ue.a.dispatchEvent(ue.a.workspace.AFTER_REAPPLY_LOCAL_CMD, {
                            retObj: n,
                            src: e,
                            selRange: t
                        })
                    }
                }, {
                    key: "updateDocInfo",
                    value: function(e) {
                        if (e.docInfo && e.docInitInfo) {
                            for (var t in e.docInitInfo) e.docInfo[t] = e.docInitInfo[t];
                            delete e.docInitInfo
                        }
                        window.__CONFIG__.wps.disableCoreTypo && (e.docInfo.useCoreTypo = !1), Object(Ae.hasQuery)("usecore") && (e.docInfo.useCoreTypo = !0), this.data && this.data.doc && this.data.doc.useCoreTypo && (e.docInfo.useCoreTypo = !0)
                    }
                }, {
                    key: "onOpen",
                    value: (a = l()(regeneratorRuntime.mark((function e(t) {
                        var n, a, r;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return this.isFileOpened = !1, f.default.dispatchEvent(ue.a.document.ON_DOC_BEFORE_OPEN), t.wordStat = this.getWordStat(t), window.tester.record(window.tester.actions.init_core_start), n = window.g_rpt.applyServerInitData(t), this.updateDocInfo(t), e.next = 8, this.init({
                                        naked_doc: n,
                                        typoInfo: t.typoInfo,
                                        textStream: t.textStream,
                                        concernRanges: t.concernRanges,
                                        wordStat: t.wordStat,
                                        docInfo: t.docInfo
                                    });
                                case 8:
                                    this.data.doc.secDocInfo = t.secDocInfo, this.checkPreviewLimit(t), window.tester.record(window.tester.actions.render_end), f.default.dispatchEvent(ue.a.document.FINISH_FIRST_SCREEN), this.ttvReported || this.api.hasPassword || (a = performance.now(), r = !1, window.collectionKmon({
                                        type: "wps_ttv",
                                        value: a
                                    }), document.querySelector(".et-svg-tpl-wrap") && (a = window._SSR_RENDER_TIME_ || a, r = !0), window.collectionKmon({
                                        type: "wps_ttv_v2",
                                        value: {
                                            ttv: a,
                                            isSSR: r
                                        }
                                    }), this.ttvReported = !0), this.isFirstScreenRendered = !0, document.querySelector("#snapshot-svg-wrapper .et-grid-svg-loading") && this.removeSSRContent(), this.typoVersionSvc.updateCommandEditVersion(t), setTimeout((function() {
                                        f.default.dispatchEvent(ue.a.document.ON_DOC_AFTER_INIT)
                                    }));
                                case 18:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return a.apply(this, arguments)
                    })
                }, {
                    key: "handleSSR",
                    value: (n = l()(regeneratorRuntime.mark((function e() {
                        var t;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    if (!document.querySelector(".et-svg-tpl-wrap")) {
                                        e.next = 9;
                                        break
                                    }
                                    if (!(t = window.APP.fontService.getReadyPromise())) {
                                        e.next = 6;
                                        break
                                    }
                                    return e.next = 6, Promise.race([new Promise((function(e) {
                                        setTimeout(e, 205)
                                    })), t]);
                                case 6:
                                    return e.next = 8, new Promise((function(e) {
                                        requestAnimationFrame(e)
                                    }));
                                case 8:
                                    window.collectionKmon({
                                        type: "ssr_render_info",
                                        value: {
                                            size: window.__WPSENV__.SSR.size,
                                            createDuration: 1e3 * (window.__WPSENV__.SSR.total_time || 0),
                                            renderDuration: window._SSR_RENDER_TIME_,
                                            fetchDuration: window._SSR_RECV_TIME_ || 0
                                        }
                                    });
                                case 9:
                                    this.removeSSRContent();
                                case 10:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function() {
                        return n.apply(this, arguments)
                    })
                }, {
                    key: "removeSSRContent",
                    value: function() {
                        pe.isMobile ? window.__WPSENV__.stopLoading() : window.__WPSENV__.stopFakeBlock("wpsContent")
                    }
                }, {
                    key: "afterOpen",
                    value: (t = l()(regeneratorRuntime.mark((function e(t) {
                        var n, a, r, i, o, s, c, l, d, u, p, h, m, g, v = this;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return window.addEventListener(f.default.names.ON_BEFORE_UNLOAD, this.handleUnload), e.next = 3, this.handleSSR();
                                case 3:
                                    return window.__WPSENV__.reduxDispatch(Object(de.a)()), this.initializedBookmarkInfo = this.getBookmarkInfo(), e.next = 7, this.viewUIL.afterOpen();
                                case 7:
                                    if (!this.isPreview) {
                                        e.next = 11;
                                        break
                                    }
                                    return Object(pt.a)(), this.scheduler.unlock(), e.abrupt("return");
                                case 11:
                                    window.__CONFIG__.wps.isEnterRevisionMode && !window.APP.data.doc.textStream.getRevisionTextStream().isTrackingChanges && (null != this.api._permissions ? this.editor.cmdExecutor.sendCommandBlock({
                                        name: "setTrackRevisions",
                                        param: {
                                            on: !0
                                        }
                                    }) : window.addEventListener(f.default.names.file.SET_FILE_PERMISSIONS, (function() {
                                        v.editor.cmdExecutor.sendCommandBlock({
                                            name: "setTrackRevisions",
                                            param: {
                                                on: !0
                                            }
                                        })
                                    }))), this.initOver(t.docInfo), this.loadJieBa(), this.workspace.restoreGcp(), f.default.dispatchEvent(f.default.names.edit.COPY_PASTE_SUCCESS), this.workspace.onAfterFirstRender(), this.viewUIL.typoUpdate(), f.default.dispatchEvent(ue.a.document.ON_DOC_AFTER_OPEN), this.isFileOpened = !0, this.formatContentController.showAllBorderOfContentControls(), this.collection.shape.initialShapeRenderCollection(), Object(pt.a)(), this.customRenderManager.afterOpen(), n = this.scheduler, a = n.PRIORITY, r = n.taskName, i = a.NormalPriority, o = r.status_clearExpireItems, s = r.storage_clearExpireItems, this.scheduler.scheduleCallback(i, {
                                        callback: et.b,
                                        name: o
                                    }), this.scheduler.scheduleCallback(i, {
                                        callback: $e.clearExpireItems,
                                        name: s
                                    }), this.scheduler.unlock(), this.checkIsOldCommentBookmark(), Jt && this.openApi && this.openApi.eventRefire.onDocumentReopen(), Jt = !0, (c = Object(jt.getQueryIndexInfo)()) && c.cursor && (l = c.cursor, d = l.startGcp, u = l.endGcp, p = function() {
                                        window.APP.data.selection.setPosition(d, u, {
                                            isSend: !0
                                        }), window.APP.data.selection.begin.position === d && window.APP.workspace.makesureCursorVisible(!0)
                                    }, h = Math.max(d, u), m = Object(yt.b)(h), g = function e(t) {
                                        t.detail.isClick && (m && m.cancel && m.cancel(), window.removeEventListener(ue.a.names.DOC_SELECTION_CHANGED, e))
                                    }, m.then((function() {
                                        p(), window.removeEventListener(ue.a.names.DOC_SELECTION_CHANGED, g)
                                    })), window.addEventListener(ue.a.names.DOC_SELECTION_CHANGED, g)), Kt(this), window.addEventListener(ue.a.pageBackground.ON_PAGE_GROUND_UPDATE, this.updatePicPageGround);
                                case 37:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return t.apply(this, arguments)
                    })
                }, {
                    key: "onSessionReady",
                    value: function() {
                        this.data && this.data.shapeManager && this.data.shapeManager.setSessionReady()
                    }
                }, {
                    key: "beforeSendCommandBlock",
                    value: function() {
                        this.editor && this.editor.closeLastTransact()
                    }
                }, {
                    key: "initData",
                    value: function(e, t) {}
                }, {
                    key: "initComment",
                    value: function() {}
                }, {
                    key: "initTemplate",
                    value: function() {}
                }, {
                    key: "onPermissionChange",
                    value: function(e, t) {
                        this.isFilePermissionConfirmed = !0, this.viewUIL && "function" == typeof this.viewUIL.onPermissionChange && this.viewUIL.onPermissionChange(e, t)
                    }
                }, {
                    key: "isSecurityDoc",
                    value: function() {
                        return this.api._permissions && 1 === this.api._permissions.doctype
                    }
                }, {
                    key: "canEdit",
                    value: function() {
                        return this.api._permissions && !0 === this.api._permissions.edit
                    }
                }, {
                    key: "canCopy",
                    value: function() {
                        return this.api._permissions && !0 === this.api._permissions.copy
                    }
                }, {
                    key: "canPrint",
                    value: function() {
                        return this.api._permissions && !0 === this.api._permissions.print
                    }
                }, {
                    key: "canDownload",
                    value: function() {
                        var e = window.fileInfo.user_acl.download,
                            t = this.api._ctrlPermission;
                        return t ? !t : this.api._permissions ? !!this.api._permissions.download && e : e
                    }
                }, {
                    key: "canSaveAs",
                    value: function() {
                        return this.api._permissions && !0 === this.api._permissions.saveAs
                    }
                }, {
                    key: "canScreenShot",
                    value: function() {
                        return this.api._permissions && this.api._permissions.screen_shot
                    }
                }, {
                    key: "isAuth",
                    value: function() {
                        return this.api._permissions && this.api._permissions.auth
                    }
                }, {
                    key: "canOffline",
                    value: function() {
                        return this.api._permissions && this.api._permissions.offline
                    }
                }, {
                    key: "isPrivilege",
                    value: function() {
                        return this.api._permissions && this.api._permissions.full
                    }
                }, {
                    key: "getSecurityDocPermission",
                    value: function() {
                        return this.api._securityDocPermission
                    }
                }, {
                    key: "copyControl",
                    value: function() {
                        return this.api._permissions && this.api._permissions.copyControl
                    }
                }, {
                    key: "coreDataInvalid",
                    value: function() {
                        var e = !(this.data && this.data.selection);
                        return e && console.warn("数据加载未完成，请稍后再试"), e
                    }
                }, {
                    key: "isPCMode",
                    value: function() {
                        return this.typoMode === me.a.MODE_PC
                    }
                }, {
                    key: "isWebMode",
                    value: function() {
                        return this.typoMode === me.a.MODE_WEB
                    }
                }, {
                    key: "isClipMode",
                    value: function() {
                        return !(!this.data.selection.selShapes || !this.editor.picture.getClipInfo(this.data.selection.selShapes[0].id))
                    }
                }, {
                    key: "isMobileMode",
                    value: function() {
                        return this.typoMode === me.a.MODE_MOBILE
                    }
                }, {
                    key: "isAdaptMode",
                    value: function() {
                        return this.isWebMode() && window.__CONFIG__.wps.isAdaptWebView
                    }
                }, {
                    key: "isPaginationMode",
                    value: function() {
                        return this.typoMode === me.a.MODE_PAGINATION
                    }
                }, {
                    key: "isEnableComposition",
                    value: function() {
                        return !1
                    }
                }, {
                    key: "isCommentDisabledInRestrictEditMode",
                    value: function() {
                        var e = this.restrictEditHandler || {},
                            t = e.isRestrictProtectOn,
                            n = e.restrictType;
                        return e.isInReadonlyProtectMode ? this.data.selection.selInfo.info.isSelectionRangeNonEditable : t && ![fe.a, fe.e].includes(n)
                    }
                }, {
                    key: "initBidi",
                    value: function(e) {
                        var t = this;
                        this.createBidi ? this.data.glyphpool.hasInitBidi || this.data.glyphpool.initBidiLoader() : this.initCreateBidi ? this.bidiTodoRanges.todo(e) : (this.bidiTodoRanges = new Ve(this.data.doc), this.bidiTodoRanges.todo(e), this.initCreateBidi = !0, ye()((function(e) {
                            e.initBidi(window.__CONFIG__.wps.cdnBidiData, (function() {
                                t.createBidi = e.createBidi, t.data.glyphpool.initBidiLoader(), t.data.fontServer._onFontUpdate(t.bidiTodoRanges.getRangesAndDetachObserver()), delete t.bidiTodoRanges, delete t.initCreateBidi
                            }))
                        })))
                    }
                }, {
                    key: "initMathsCache",
                    value: function(e) {
                        var t = this;
                        this.data.typoinfo.mathCache || (this.initCreateMathsCache ? this.mathsTodoRanges.todo(e) : (this.mathsTodoRanges = new Ve(this.data.doc), this.mathsTodoRanges.todo(e), this.initCreateMathsCache = !0, Ue()((function(e) {
                            t.data.typoinfo.mathCache = e.createMathsCache(t.data.typoinfo), t.data.fontServer._onFontUpdate(t.mathsTodoRanges.getRangesAndDetachObserver()), delete t.mathsTodoRanges, delete t.initCreateMathsCache
                        }))))
                    }
                }, {
                    key: "loadJieBa",
                    value: function() {
                        ge.a.isInitComplete || ge.a.load()
                    }
                }, {
                    key: "initThaiDict",
                    value: function() {
                        var e = this;
                        this.thaiDict || this._initThaiDict || (this._initThaiDict = !0, Fe()((function(t) {
                            e.thaiDict = t.createThaiDict(), delete e._initThaiDict, e.data.glyphpool.resetWordCountCache(),
                                function(e) {
                                    var t = e.scheduler,
                                        n = t.PRIORITY,
                                        a = t.taskName.updateWordStat,
                                        r = n.IdlePriority;
                                    t.scheduleCallback(r, {
                                        callback: function t() {
                                            if (e.data && e.data.glyphpool && e.data.glyphpool.updateOnIdel()) return ue.a.dispatchEvent(ue.a.names.DOC_WORD_STAT_CHANGE, {}), t
                                        },
                                        name: a,
                                        repeated: !0,
                                        resetEvents: []
                                    })
                                }(e)
                        })))
                    }
                }, {
                    key: "initDrawing",
                    value: function(e, t) {
                        var n = this;
                        if (!this.drawingTools) {
                            if (this.initDrawingTools) return this.drawingRanges.todo(e), void(t && this.shapesForStartFetchingImg.push(t));
                            this.drawingRanges = new Ve(this.data.doc), this.drawingRanges.todo(e), this.initDrawingTools = !0, this.shapesForStartFetchingImg = [], t && this.shapesForStartFetchingImg.push(t);
                            var a = this.data.doc.useCoreTypo && (this.isPaginationMode() || this.isPCMode());
                            mt()((function(e) {
                                n.drawingTools = e, n.data.fontServer._onFontUpdate(n.drawingRanges.getRangesAndDetachObserver()), delete n.initDrawingTools, n.shapesForStartFetchingImg.forEach((function(e) {
                                    e.startFetchingImg(), a && e.afterInitDrawingTool && e.afterInitDrawingTool()
                                })), delete n.shapesForStartFetchingImg
                            }))
                        }
                    }
                }, {
                    key: "updateStateByDocInfo",
                    value: function(e) {
                        var t = e.queryResult,
                            n = e.execResult,
                            a = e.docInfo;
                        if (a) {
                            if (void 0 !== a.protectOn && void 0 !== a.protectType && void 0 !== a.limitAreaOn && void 0 !== a.permissionOfOuterOfLimitArea && void 0 !== a.limitAreaProtKeyUUID) {
                                var r = function(e) {
                                    return "protectDoc" === e.name || "unprotectDoc" === e.name || "protectState" === e.name || "limitAreaOn" === e.name || "limitAreaOff" === e.name
                                };
                                if (!(t && t.some(r) || n && n.some(r))) {
                                    var i = a.protectOn,
                                        o = a.protectType,
                                        s = a.limitAreaEnable,
                                        c = a.limitAreaOn,
                                        l = a.permissionOfOuterOfLimitArea,
                                        d = a.limitAreaProtKeyUUID;
                                    this.restrictEditHandler ? (this.restrictEditHandler.setRestrictState(i, o), this.restrictEditHandler.isLimitAreaEnable = s, this.restrictEditHandler.isLimitAreaOn = c, this.restrictEditHandler.permissionOfOuterOfLimitArea = l, this.restrictEditHandler.limitAreaProtKeyUUID = d) : window.collectionKmon({
                                        type: "wps_application_restrict_edit_handler_undefined",
                                        value: e
                                    })
                                }
                            }
                            if (void 0 !== a.trackRevisions) {
                                var u = function(e) {
                                    return "setTrackRevisions" === e.name || "trackRevisionsState" === e.name
                                };
                                if (!(t && t.some(u) || n && n.some(u))) {
                                    var p = this.data.doc.textStream.getRevisionTextStream(),
                                        h = a.trackRevisions;
                                    p.setTrackRevisions(h)
                                }
                            }
                        }
                    }
                }, {
                    key: "checkPreviewLimit",
                    value: function(e) {
                        if ("docPreviewLimit" in e) {
                            var t = this.data.doc.concernRanges[1].pos - 1;
                            e.docPreviewLimit.endPos < t && (this.data.doc.previewPages = e.docPreviewLimit.pageCount, this.data.doc.previewPos = e.docPreviewLimit.endPos)
                        }
                    }
                }, {
                    key: "onCmdError",
                    value: function(e) {
                        this.data.doc.previewPages > 0 && !this.hasShowPreviewError && -14 === e.error ? (this.hasShowPreviewError = !0, console.error("over preview pages")) : 500 === e.error ? f.default.dispatchEvent(ue.a.names.DOC_UNDO_REDO_ERROR) : -14 !== e.error && (console.error("server error!", e), -201 === e.error && this.workspace.showToast("error", _i18n("", "The kernel parameter verification failed, please contact the kernel students to complete the parameters", "b6ae7n")))
                    }
                }, {
                    key: "isEnableEmphasisMeasurer",
                    value: function() {
                        return !1
                    }
                }, {
                    key: "isInReadingMode",
                    value: function() {
                        return !1
                    }
                }, {
                    key: "notifyTrackChange",
                    value: function(e, t) {
                        f.default.dispatchEvent(ue.a.revision.REVISION_TRACK_CHANGE, {
                            isTrackingChanges: e,
                            initiatorUserID: t
                        })
                    }
                }, {
                    key: "getCoreErrorContext",
                    value: function() {
                        try {
                            return {
                                cooperCount: this.data.selection.selCoop.onLineCooperators.size,
                                isSessionSlow: this.api.currentSessionLatency > 500,
                                isCoreTypo: this.data.doc.useCoreTypo,
                                subDocType: this.data.selection.selContext.subdocType,
                                isInTable: this.data.selection.selInfo.info.inTable
                            }
                        } catch (e) {
                            return {}
                        }
                    }
                }, {
                    key: "mockCoreError",
                    value: function(e) {
                        this.mockCoreErrorType = e
                    }
                }, {
                    key: "handleMockError",
                    value: function(e) {
                        throw new Error(e)
                    }
                }, {
                    key: "_mockResponseError",
                    value: function() {
                        "response" === this.mockCoreErrorType && this.handleMockError("mock response error")
                    }
                }, {
                    key: "isAllowCmd",
                    value: function(e, t) {
                        if (!this.isAclComment) return !1;
                        switch (e) {
                            case "insertComment":
                            case "insertNewComment":
                            case "modifyNewComment":
                            case "resetComment":
                                return !0;
                            case "deleteComment":
                            case "deleteComments":
                            case "modifyComments":
                                return !0;
                            case "insertTextForSel":
                            case "insertText":
                            case "deleteText":
                            case "deleteTextForSel":
                            case "insertTextForPCComposing":
                            case "closeComposingTransact":
                            case "insertParagraph":
                            case "insertNHyperlink":
                                if (t && t.commentId) return !0
                        }
                        return !1
                    }
                }, {
                    key: "checkIsOldCommentBookmark",
                    value: function() {
                        var e = this.data.doc.getSubDocRange(De.Comment),
                            t = e.pos,
                            n = e.len,
                            a = [],
                            r = this.data.doc.bookmarks.collectBookMarks(t, n);
                        r && r.length && r.forEach((function(e) {
                            var t = e.getData().getName();
                            (t.startsWith("_T") || t.startsWith("_V")) && 0 == t.lastIndexOf("_") && a.push(Object(ut.decodeBkName)(t).comment_id)
                        })), a.length && this.editor.getCommentUserInfo({
                            commentIds: a
                        })
                    }
                }, {
                    key: "clearNewObjForGroupShape",
                    value: function(e) {
                        e.versions && e.versions.forEach((function(e) {
                            if (["groupShapes", "ungroupShape", "deleteShapes"].includes(e.command.name))
                                for (var t = e.newObjs, n = 0; n < t.length;) {
                                    var a = t[n].id;
                                    window.g_rpt.getServerObjectByID(a) ? t.splice(n, 1) : ++n
                                }
                        }))
                    }
                }, {
                    key: "isFieldLink",
                    value: function(e) {
                        var t = this.data.doc.fields.getField(e);
                        if (t && "HYPERLINK" === t.type) {
                            var n = this.data.doc.getText(t.pos, t.len);
                            if (/kw:(filelink)\S+/.test(n)) return !0
                        }
                        return !1
                    }
                }, {
                    key: "getAppOptions",
                    value: function() {
                        return {
                            autoApplyNumberedLists: this.data.doc.viewSettings.getAutoApplyNumberedLists()
                        }
                    }
                }, {
                    key: "isEnableSelectionPositionRestore",
                    value: function(e, t) {
                        if (He.a.disablePosRestoreNewCondition) return e.versions[0] && !e.versions[0].self;
                        if (!t) return !1;
                        var n = t.applyVersions || [],
                            a = t.resetBaseVersions || [],
                            r = n.some((function(e) {
                                return !e.isSelf
                            })),
                            i = a.some((function(e) {
                                return !e.isSelf
                            }));
                        return r || i
                    }
                }, {
                    key: "isCmdExecutingByCurrentUser",
                    get: function() {
                        return this.isExecutingCmd && !!this.cmdUserId
                    }
                }, {
                    key: "userAclUpdate",
                    set: function(e) {
                        this._userAclUpdate = e
                    },
                    get: function() {
                        return this._userAclUpdate
                    }
                }, {
                    key: "isAclRead",
                    get: function() {
                        return "read" === this.api._acl
                    }
                }, {
                    key: "isEnterView",
                    get: function() {
                        return "card" === Object(Ae.getQuery)("enterView")
                    }
                }, {
                    key: "isAclComment",
                    get: function() {
                        if (!window.__WPSENV__.store.getState().public.user.isLogin) return !1;
                        if (this.isReadOnly() && !this.supportReadOnlyComment()) return !1;
                        try {
                            var e = window.__WPSENV__.file_info.file.user_acl,
                                t = this.api._permissions;
                            return this.isSecurityDoc() ? (e.update || e.comment) && (t.edit || t.comment) : e.comment && t.comment
                        } catch (e) {
                            return !this.isReadOnly()
                        }
                    }
                }, {
                    key: "isPermanentOffline",
                    get: function() {
                        return this.api.isRPCOffline()
                    }
                }, {
                    key: "coreComponentsGetterPromise",
                    get: function() {
                        return this._coreComponentsGetterPromise || (this._coreComponentsGetterPromise = Promise.all([this.updaterComponentGetterPromise, this.renderComponentGetterPromise])), this._coreComponentsGetterPromise
                    },
                    set: function(e) {
                        this._coreComponentsGetterPromise = e
                    }
                }, {
                    key: "workspace",
                    get: function() {
                        return this.view.workspace
                    }
                }, {
                    key: "updater",
                    get: function() {
                        return this.view.updater
                    }
                }, {
                    key: "editor",
                    get: function() {
                        return this.view.uilManager && this.view.uilManager.editHandler
                    }
                }, {
                    key: "uilManager",
                    get: function() {
                        return this.view.uilManager
                    }
                }, {
                    key: "events",
                    get: function() {
                        return this.view.events
                    }
                }, {
                    key: "formatContentController",
                    get: function() {
                        return this.view.formatContentController
                    }
                }, {
                    key: "restrictEditHandler",
                    get: function() {
                        return this.view.restrictEditHandler
                    }
                }, {
                    key: "appApi",
                    get: function() {
                        return this.view.appApi
                    }
                }, {
                    key: "openApi",
                    get: function() {
                        return this.view.openApi
                    }
                }, {
                    key: "services",
                    get: function() {
                        return this.view.services
                    }
                }, {
                    key: "userTagId",
                    get: function() {
                        var e = this;
                        if (void 0 === this._userTagId) {
                            var t = je.a.coopInfos.find((function(t) {
                                return t.userid === e.info.userid
                            }));
                            this._userTagId = t ? t.tagid : void 0
                        }
                        return this._userTagId
                    }
                }, {
                    key: "isCommentEnabled",
                    get: function() {
                        var e = window.__CONFIG__.wps,
                            t = e.disableRevisionComment;
                        return !e.disableComment && !t && !this.isEnterView
                    },
                    set: function(e) {
                        window.__CONFIG__.wps.disableComment = !e, ue.a.dispatchEvent(ue.a.comments.COMMENT_ENABLED_STATUS_CHANGE, {
                            enable: e
                        }), this.appApi.showComments({
                            checked: e
                        });
                        var t = this.data.selection;
                        t.setPosition(t.begin, t.end)
                    }
                }, {
                    key: "isAIContentGenerating",
                    get: function() {
                        return this._isAIContentGenerating
                    },
                    set: function(e) {
                        this._isAIContentGenerating = e
                    }
                }, {
                    key: "readOnlyError",
                    get: function() {
                        return "The file is read-only and can't be modified!"
                    }
                }, {
                    key: "isSupportAttachment",
                    get: function() {
                        var e = window.__CONFIG__ && window.__CONFIG__.wps && window.__CONFIG__.wps.isEnableAttachment,
                            t = (this.data && this.data.selection).selContext,
                            n = t && t.isInMainText,
                            a = this.formatContentController && this.formatContentController.checkIsInContentControl();
                        return e && n && !a
                    }
                }, {
                    key: "isOfflineEditMode",
                    get: function() {
                        return this.api && this.api.offlineClient && this.api.offlineClient.isOfflineEditMode
                    }
                }]), e
            }();
            t.default = Xt
        },
        "4b7e": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f436")]).then(n.bind(null, "a71b")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "50a2": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("f436"), n.e("0f21"), n.e("dbac")]).then(n.bind(null, "f622")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        6360: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("7351")]).then(n.bind(null, "d282")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "779f": function(e, t, n) {
            e.exports = function(e, t) {
                n.e("da9f").then(n.bind(null, "72ec")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "77fd": function(e, t, n) {
            e.exports = function(e, t) {
                n.e("b53b").then(n.bind(null, "fa20")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        c6d3: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f436"), n.e("edf1"), n.e("5a9d")]).then(n.bind(null, "2467")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        f84a: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("f436"), n.e("edf1"), n.e("263d")]).then(n.bind(null, "ec48")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        }
    }
]);