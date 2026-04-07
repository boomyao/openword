(window.webpackJsonp = window.webpackJsonp || []).push([
    ["20d1"], {
        cf44: function(e, t, n) {
            "use strict";
            n.r(t), n.d(t, "DOCRevisionCommentPC", (function() {
                return me
            }));
            var i = n("10b1"),
                a = n.n(i),
                o = n("559a"),
                s = n.n(o),
                r = n("a9d8"),
                d = n.n(r),
                m = n("6b8d"),
                l = n.n(m),
                c = n("6633"),
                p = n.n(c),
                u = n("7eda"),
                h = n.n(u),
                v = n("174b"),
                g = n.n(v),
                f = n("5689"),
                b = n.n(f),
                C = n("1337"),
                w = n("bb4a"),
                I = n("2c4e"),
                y = n("b1c9"),
                E = n("feb7"),
                _ = n("ee11"),
                T = n("36d2"),
                k = ["client", "rollback", "closenosave"],
                M = function() {
                    function e(t, n, i) {
                        l()(this, e), this.workspace = t, this.versionType = "weboffice", this.app = i, this.historyVersionObj = this.app.historyVersionObj, this.revisionCount = this.historyVersionObj && this.historyVersionObj.revisionCount || 0, this.compareVersion = this.historyVersionObj && this.historyVersionObj.compareVersion || 0, window.__WPSENV__.cache_preview && 0 === this.compareVersion && (this.compareVersion = 1), this.preview = this.historyVersionObj && this.historyVersionObj.preview || !1, this.version = null, this.allData = null, this.rchandler = n, this.getRevisionCount = this.getRevisionCount.bind(this), this.getContainer = this.getContainer.bind(this), this.typoUpdate = this.typoUpdate.bind(this), this.typoDone = this.typoDone.bind(this), this.init()
                    }
                    var t, n, i, a, o;
                    return p()(e, [{
                        key: "init",
                        value: (o = d()(regeneratorRuntime.mark((function e() {
                            var t = this;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return this.version = this.getVersion(), window.addEventListener(w.a.revision.REVISION_COUNT, this.getRevisionCount), window.addEventListener(w.a.names.DOC_TYPO_UPDATE_CANVAS_POSITION, this.typoUpdate), window.addEventListener(w.a.names.DOC_TYPO_ALL_PAGE_DONE, this.typoDone), e.next = 6, this.getDocData();
                                    case 6:
                                        this.getVersionType().then((function() {
                                            t.start()
                                        }));
                                    case 7:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function() {
                            return o.apply(this, arguments)
                        })
                    }, {
                        key: "typoUpdate",
                        value: function() {
                            this.getDocData()
                        }
                    }, {
                        key: "typoDone",
                        value: function() {
                            this.getDocData(), window.removeEventListener(w.a.names.DOC_TYPO_UPDATE_CANVAS_POSITION, this.typoUpdate), window.removeEventListener(w.a.names.DOC_TYPO_ALL_PAGE_DONE, this.typoDone)
                        }
                    }, {
                        key: "start",
                        value: (a = d()(regeneratorRuntime.mark((function e() {
                            var t, n;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        t = this.isCompareVersion() || this.preview, n = this.allData.length, t ? (window.APP.workspace.revisionComment.versionCompare.showToast(this.versionType, n), window.collection("revision_old")) : this.isCompareVersion() || this.preview || (w.a.dispatchEvent(w.a.revision.REVISION_DATA_END, {
                                            isShowRevisionPaginator: !0,
                                            data: this.allData,
                                            compareVersion: this.compareVersion
                                        }), (this.revisionCount && 0 === this.revisionCount || !this.revisionCount && 0 === this.allData.length) && window.APP.workspace.showToast("warn", _i18n("", "No changes have been made compared with the previous version", "ejno7"), this.getContainer), window.collection("revision_new")), document.querySelector(".component-version-preview") ? window.collection("revision_checkOver") : window.collection("revision_check");
                                    case 4:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function() {
                            return a.apply(this, arguments)
                        })
                    }, {
                        key: "getRevisionCount",
                        value: function(e) {
                            this.revisionCount = e.detail.revisionCount, this.compareVersion = e.detail.compareVersion, this.preview = e.detail.preview, window.removeEventListener(w.a.revision.REVISION_COUNT, this.getRevisionCount)
                        }
                    }, {
                        key: "getVersionType",
                        value: function() {
                            var e = this;
                            return new Promise((function(t, n) {
                                window.__WPSENV__.callAPI({
                                    method: "GET",
                                    url: "/api/v3/office/file/" + window.urlFileId + "/version/" + e.version
                                }).then((function(n) {
                                    var i = n.body,
                                        a = null;
                                    a = i.extra && i.extra.ver_type ? i.extra.ver_type : "client", e.versionType = a, t()
                                })).catch((function() {
                                    n("promise reject: get version type: request error")
                                }))
                            }))
                        }
                    }, {
                        key: "isCompareVersion",
                        value: function() {
                            return !(1 !== this.version && !this.checkVerType(this.versionType))
                        }
                    }, {
                        key: "getVersion",
                        value: function() {
                            return parseInt(Object(E.getQuery)("version"))
                        }
                    }, {
                        key: "getContainer",
                        value: function() {
                            return this.workspace.element
                        }
                    }, {
                        key: "showToast",
                        value: function(e, t) {
                            0 === t ? this.preview ? this.workspace.showToast("warn", "" + _i18n("", "Non-online version, unable to compare with the previous version", "flbf9q"), this.getContainer) : "client" === e || "rollback" !== e && "closenosave" !== e || this.workspace.showToast("warn", "" + _i18n("", "Restored version, unable to compare with the previous version", "fm0rd8"), this.getContainer) : this.preview ? this.workspace.showToast("warn", "" + _i18n("", "Non-online version, unable to compare and show original revision records", "fmbt45"), this.getContainer) : "client" === e || "rollback" !== e && "closenosave" !== e || this.workspace.showToast("warn", "" + _i18n("", "Restored version, unable to compare and show original revision records", "fn157n"), this.getContainer)
                        }
                    }, {
                        key: "checkVerType",
                        value: function(e) {
                            return k.indexOf(e) >= 0
                        }
                    }, {
                        key: "getDocData",
                        value: (i = d()(regeneratorRuntime.mark((function e() {
                            var t, n, i, a, o, s = this;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        for (t = this.app.data.typoinfo.pageCount || 0, n = [], i = [], a = 0; a < t; a++) n.push(a);
                                        if (!this.app.isWebMode()) {
                                            e.next = 10;
                                            break
                                        }
                                        o = this.app.data.doc.getSubDocRange(0), i = (i = Object(T.d)(this.app.data, o.pos, o.pos + o.len, !1, !1)).sort((function(e, t) {
                                            return e.range.pos - t.range.pos
                                        })), e.next = 13;
                                        break;
                                    case 10:
                                        return e.next = 12, Object(T.c)(this.app.data, n, !this.rchandler.commentVisible, !this.rchandler.revisionVisible, this.app.isWebMode());
                                    case 12:
                                        i = e.sent;
                                    case 13:
                                        return i.map((function(e) {
                                            e.type !== y.a.comments && (e.id = e.rc_id, e.range = {
                                                pos: e.pos,
                                                len: e.len,
                                                idx: e.pageIndex,
                                                docType: e.docType
                                            }), e.position || (e.position = {
                                                top: s.rchandler.dataHandler.getPosByRange(e.range)
                                            })
                                        })), (null !== this.allData && this.allData.length < i.length || null === this.allData) && (this.isCompareVersion() || w.a.dispatchEvent(w.a.revision.REVISION_DATA_CHANGE, {
                                            data: i
                                        }), this.allData = i), e.abrupt("return", this.allData);
                                    case 16:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function() {
                            return i.apply(this, arguments)
                        })
                    }, {
                        key: "handPrevClick",
                        value: (n = d()(regeneratorRuntime.mark((function e(t) {
                            var n, i;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (n = this.allData, 1 !== (i = this.getActiveIndex())) {
                                            e.next = 6;
                                            break
                                        }
                                        return e.next = 5, this.getDocData();
                                    case 5:
                                        n = this.allData;
                                    case 6:
                                        t && window.collection("commandbar", "click", "revision_previous"), 1 !== i && 0 !== i || (i = n.length + 1), this.activeBubble(n, i - 2);
                                    case 9:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return n.apply(this, arguments)
                        })
                    }, {
                        key: "handNextClick",
                        value: (t = d()(regeneratorRuntime.mark((function e(t) {
                            var n, i;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (n = this.allData, (i = this.getActiveIndex()) !== n.length) {
                                            e.next = 6;
                                            break
                                        }
                                        return e.next = 5, this.getDocData();
                                    case 5:
                                        n = this.allData;
                                    case 6:
                                        t && window.collection("commandbar", "click", "revision_next"), i === n.length && (i = 0), this.activeBubble(n, i);
                                    case 9:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return t.apply(this, arguments)
                        })
                    }, {
                        key: "activeBubble",
                        value: function(e, t) {
                            e[t] && (void 0 !== e[t].idx && e[t].docType !== y.b.main && (this.app.data.selection.selContext.setInHeaderFooterPurely(!0), this.app.data.selection.selContext.setHeaderfooterLayoutIndex(e[t].idx)), this.app.data.selection.setPosition(e[t].range.pos), this.app.workspace.makesureCursorVisible(), this.rchandler.getAllDataDraw(), this.rchandler.update(), e[t].type == y.a.comments ? this.rchandler.onActive(e[t].range, e[t].id, e[t]) : this.rchandler.onActive(e[t].range, e[t].id, e))
                        }
                    }, {
                        key: "makesureCardVisible",
                        value: function(e) {
                            var t = !0,
                                n = window.APP.workspace.config.zoom,
                                i = e.position.top * n,
                                a = document.getElementById("workspace");
                            if (i) {
                                var o = a.clientHeight,
                                    s = a.scrollTop;
                                return (i + 47 + 82 < s || i + 47 + 82 > s + o) && (this.workspace.scrollTo({
                                    scrollTop: i + 47 + 82
                                }), t = !1), t
                            }
                        }
                    }, {
                        key: "getActiveIndex",
                        value: function() {
                            for (var e = this.rchandler.dataHandler.currItemId, t = this.allData, n = 0; n < t.length; n++)
                                if (t[n].id === e) return n + 1;
                            return 0
                        }
                    }]), e
                }(),
                R = n("5315"),
                O = n("223e"),
                P = n("ea18"),
                D = n("44b4"),
                B = n("81fd"),
                x = n("27c6"),
                H = n("9127"),
                S = function() {
                    function e(t, n, i) {
                        var a = this;
                        l()(this, e), this.filterVisibleCommentsAndRevisions = function(e) {
                            return e.reduce((function(e, t) {
                                if (t.type === y.a.comments) {
                                    var n = (t.data || []).filter((function(e) {
                                        return !Object(D.g)(e.comment_id)
                                    }));
                                    (t.data && t.data[0] ? Object(D.g)(t.data[0].comment_id) : 0 === n.length) ? delete a.dataIdObj[t.id]: (t.data = n, e.push(t))
                                } else Object(x.b)(t.data) ? e.push(t) : delete a.dataIdObj[t.id];
                                return e
                            }), [])
                        }, this.workspace = t, this.app = n, this.rcHandler = i, this.visible = !1, this.data = [], this.scrollTop = [], this.dataIdObj = {}, this._currItemId = null, this._prevItemId = null, this.waitInsertData = [], this.isJumpOutofIndex = 8, this.hasTempComment = !1, this.tempBubbleId = null, this.tempCommentId = null, this.tempRcId = null, this.tempReplyId = null, this.tempReplyTo = null, this.tempRange = null, this.tempTrueBubbleId = null, this.tempTrueCommentId = null, this.reEditCommentId = null
                    }
                    return p()(e, [{
                        key: "checkIsItemVisible",
                        value: function(e) {
                            if (e) {
                                if (e.type === y.a.comments) return this.app.isCommentEnabled;
                                var t = this.app.editor;
                                if (t && !t.viewSettings.revisionMark.isVisibleForUser(e.user || e.author)) return !1;
                                if (!Object(x.b)(e.data)) return !1
                            }
                            return !0
                        }
                    }, {
                        key: "getViewData",
                        value: function() {
                            var e = this,
                                t = arguments.length > 0 && void 0 !== arguments[0] && arguments[0],
                                n = [],
                                i = [],
                                a = [],
                                o = new Set;
                            return this.data = this.data.reduce((function(s, r) {
                                return o.has(r.id) || (o.add(r.id), s.push(r), t && !e.checkIsItemVisible(r) || (n.push(r.position ? r.position.top : 0), i.push(r.range ? {
                                    pos: r.range.pos,
                                    len: r.range.len,
                                    idx: r.range.idx,
                                    doctype: r.range.doctype
                                } : null), a.push(r))), s
                            }), []), t ? {
                                data: a,
                                tops: n,
                                ranges: i,
                                length: a.length
                            } : {
                                data: this.data,
                                tops: n,
                                ranges: i,
                                length: this.data.length
                            }
                        }
                    }, {
                        key: "getVisibleData",
                        value: function() {
                            var e = this;
                            return this.data.filter((function(t) {
                                if (!(t.type === y.a.comments)) {
                                    var n = e.app.editor;
                                    if (n && !n.viewSettings.revisionMark.isVisibleForUser(t.user || t.author)) return !1
                                }
                                return !0
                            })).sort((function(e, t) {
                                return e.pageIndex - t.pageIndex
                            }))
                        }
                    }, {
                        key: "getData",
                        value: function() {
                            return this.getViewData(!1)
                        }
                    }, {
                        key: "getScrollTop",
                        value: function(e) {
                            return this.app.isWebMode() ? this.scrollTop[0] : e.pageIndex >= 0 ? this.scrollTop[e.pageIndex] : void 0
                        }
                    }, {
                        key: "handleFillTempBubble",
                        value: function(e, t) {
                            var n = this;
                            if (this.tempTrueBubbleId) {
                                var i = e.find((function(e) {
                                    return e.id === n.tempTrueBubbleId
                                }));
                                i ? (i.id = this.tempBubbleId, i.data.push(t)) : (this.makeAndInsertBubble(e, this.tempRange, t), this.tempTrueBubbleId = null)
                            } else {
                                var a = e.find((function(e) {
                                    return e.range.pos === n.tempRange.pos && e.range.len === n.tempRange.len + (e.data.length || 0)
                                }));
                                a && a.type === y.a.comments ? (this.tempTrueBubbleId = a.id, a.id = this.tempBubbleId, a.data.push(t)) : this.makeAndInsertBubble(e, this.tempRange, t)
                            }
                        }
                    }, {
                        key: "handleFillTempComment",
                        value: function(e, t) {
                            var n = this,
                                i = e.find((function(e) {
                                    return e.id === n.tempBubbleId
                                }));
                            if (i) i.data.push(t), this.tempTrueBubbleId = null;
                            else if (this.tempTrueBubbleId)
                                if (this.tempTrueBubbleId === y.d) {
                                    var a = e.find((function(e) {
                                        return e.range.pos === n.tempRange.pos && e.range.len === n.tempRange.len + (e.data.length || 0)
                                    }));
                                    a && a.type === y.a.comments ? (this.tempTrueBubbleId = a.id, a.id = this.tempBubbleId, a.data.push(t)) : this.makeAndInsertBubble(e, this.tempRange, t, this.tempBubbleId)
                                } else {
                                    var o = e.find((function(e) {
                                        return e.id === n.tempTrueBubbleId
                                    }));
                                    o ? (o.id = this.tempBubbleId, o.data.push(t)) : (this.makeAndInsertBubble(e, this.tempRange, t, this.tempBubbleId), this.tempTrueBubbleId = y.d)
                                }
                            else this.makeAndInsertBubble(e, this.tempRange, t, this.tempBubbleId), this.tempTrueBubbleId = y.d
                        }
                    }, {
                        key: "fillTemp",
                        value: function(e) {
                            if (!this.isReEditingComment && this.hasTempComment && this.tempRange) {
                                var t = Object(P.d)();
                                Object(P.g)(this.tempBubbleId) ? this.handleFillTempBubble(e, t) : Object(P.i)(this.tempCommentId) && this.handleFillTempComment(e, t)
                            }
                        }
                    }, {
                        key: "makeAndInsertBubble",
                        value: function(e, t, n, i) {
                            var a = Object(P.b)(t, n, i),
                                o = e.findIndex((function(e) {
                                    return Object(T.e)(e, a) > 0
                                }));
                            o = -1 !== o ? o : e.length, e.splice(o, 0, a)
                        }
                    }, {
                        key: "getAllData",
                        value: function(e, t, n) {
                            var i = this,
                                a = Object(T.c)(this.app.data, e, t, n, this.app.isWebMode());
                            this.fillTemp(a);
                            var o = this.filterVisibleCommentsAndRevisions(a),
                                s = this.data.length !== o.length;
                            return this.data = o.map((function(e) {
                                return i.BuildSingleData(e)
                            })), s
                        }
                    }, {
                        key: "BuildSingleData",
                        value: function(e) {
                            var t = this,
                                n = e.type === y.a.comments;
                            n || (e.id = e.rc_id, e.range = {
                                pos: e.pos,
                                len: e.len,
                                idx: e.pageIndex,
                                docType: e.docType
                            }, e.cleanContent = Object(B.a)(e.wholeContent));
                            var i = this.app.workspace.config.zoom,
                                a = this.dataIdObj[e.id];
                            if (a) {
                                var o = this.rcHandler.scrollTop + (this.getScrollTop(a) || 0);
                                e.isNew = !1;
                                var s = a.position ? a.position.top : this.getPosByRange(e.range),
                                    r = this.judgeCardVisible(s + a.height * i, o);
                                e.position = {
                                    top: s
                                }, e.height = a.height, e.truePos = s, e.isVisible = e.preVisible = r
                            } else {
                                var d = this.getPosByRange(e.range);
                                e.isNew = !0, e.position = {
                                    top: d
                                }, e.truePos = d, e.isVisible = e.preVisible = !0, e.height = 98
                            }
                            if (n) {
                                var m = e.data.find((function(e) {
                                    return e.comment_id === t.tempCommentId
                                }));
                                m && (this.currItemId = this.tempBubbleId = e.id, this.tempRcId = m.rc_id, m.isTemp = !0, e.isTemp = !0, this.dataIdObj[y.d] = e)
                            }
                            return this.dataIdObj[e.id] = e, e
                        }
                    }, {
                        key: "getStepData",
                        value: function(e, t, n) {
                            var i, a = this,
                                o = Object(T.c)(this.app.data, e, t, n, this.app.isWebMode()),
                                r = this.filterVisibleCommentsAndRevisions(o).map((function(e) {
                                    return a.BuildSingleData(e)
                                }));
                            (i = this.waitInsertData).push.apply(i, s()(r))
                        }
                    }, {
                        key: "clearWaitInsertData",
                        value: function() {
                            this.waitInsertData = []
                        }
                    }, {
                        key: "searchData",
                        value: function(e) {
                            for (var t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : 0, n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : this.data.length, i = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : 1, a = void 0, o = t; o < n && void 0 === (a = e.call(this, this.data[o], o)); o += i);
                            return a
                        }
                    }, {
                        key: "setModalVisibleById",
                        value: function(e) {
                            this.currItemId = e
                        }
                    }, {
                        key: "ModifyModalByIndex",
                        value: function(e, t, n) {
                            var i = this.getVisibleData();
                            if (0 === i.length) return !1;
                            var a = this.currItemId || t,
                                o = this.dataIdObj[a];
                            if (!o) return console.log("error currId", a), !1;
                            var s = window.APP.restrictEditHandler.isInFormProtectMode;
                            o.position = {
                                top: "point" !== e || s ? this.getPosByRange(o.range) : this.getPosBySelection()
                            }, o.isVisible = !0, o.isJump = !1;
                            var r = i.findIndex((function(e) {
                                return e.id === a
                            }));
                            if (-1 === r) return !1;
                            for (var d = r + 1, m = r - 1, l = void 0, c = this.app.isWebMode(), p = d; p < i.length; p++) {
                                l = i[p];
                                var u = i[p - 1];
                                (l.pageIndex === u.pageIndex || c) && this.nextCardFit(l, u, n, r, p)
                            }
                            for (var h = m; h >= 0; h--)
                                if (l = i[h]) {
                                    var v = this.getHeight(l.id);
                                    if (v) {
                                        var g = l.position.top;
                                        if (g + v > i[h + 1].position.top - this.space) g = i[h + 1].position.top - this.space - v;
                                        else({
                                            top: this.getPosByRange(l.range)
                                        }).top + v >= i[h + 1].position.top - this.space && (g = i[h + 1].position.top - this.space - v);
                                        l.preVisible = this.judgeCardVisible(l.position.top + l.height * this.zoom), l.isVisible = this.judgeCardVisible(g + l.height * this.zoom, n), l.isJump = !0, l.isVisible || (l.isVisible = this.judgeCardVisible(this.getPos(l.id) + l.height * this.zoom, n)), this.judgeCardPageVisible(g, l.height * this.zoom, n) && (l.isJump = !1), l.position = {
                                            top: g
                                        }
                                    }
                                }
                        }
                    }, {
                        key: "nextCardFit",
                        value: function(e, t, n, i, a) {
                            var o = !(arguments.length > 5 && void 0 !== arguments[5]) || arguments[5];
                            if (!e) return !1;
                            var s = this.getPosByRange(e.range),
                                r = o ? s : e.position.top,
                                d = r;
                            if (t) {
                                var m = this.getHeight(t.id);
                                if (m) {
                                    var l = m + t.position.top + this.space;
                                    r < l && (r = l)
                                }
                            }
                            e.preVisible = this.judgeCardVisible(d + e.height * this.zoom), e.isVisible = this.judgeCardVisible(r + e.height * this.zoom, n), e.isJump = !0, e.isVisible || (e.isVisible = this.judgeCardVisible(this.getPos(e.id) + e.height * this.zoom, n)), void 0 !== i && this.judgeCardPageVisible(r, e.height * this.zoom, n) && (e.isJump = !1), e.position = {
                                top: r
                            }
                        }
                    }, {
                        key: "ModifyModalToFit",
                        value: function() {
                            var e = this,
                                t = this.app.isWebMode();
                            this.getVisibleData().forEach((function(n, i, a) {
                                var o = n,
                                    s = a[i - 1];
                                s && (t || o.pageIndex === s.pageIndex) || (s = void 0), e.nextCardFit(o, s)
                            }))
                        }
                    }, {
                        key: "ModifyOtherModalToFit",
                        value: function() {
                            var e = this.getVisibleData();
                            if (0 === e.length || 1 === e.length) return !1;
                            for (var t = this.app.isWebMode(), n = 1; n < this.data.length; n++) {
                                var i = e[n],
                                    a = e[n - 1];
                                t || i.pageIndex === a.pageIndex || (a = void 0), this.nextCardFit(i, a, null, null, null, !0)
                            }
                        }
                    }, {
                        key: "ModifyModalToFitPart",
                        value: function(e, t) {
                            var n = this,
                                i = arguments.length > 2 && void 0 !== arguments[2] && arguments[2],
                                a = arguments.length > 3 && void 0 !== arguments[3] && arguments[3],
                                o = -1,
                                s = void 0;
                            if (t) {
                                o = this.deleteCommentGroupById(e, null, i);
                                var r = this.data[o];
                                o = r ? (s = this.getVisibleData()).findIndex((function(e) {
                                    return e.id === r.id
                                })) : -1
                            } else o = (s = this.getVisibleData()).findIndex((function(t) {
                                return t.id === e
                            }));
                            if (-1 === o) return !1;
                            var d = this.app.isWebMode();
                            if (a) {
                                var m = s.findIndex((function(e) {
                                    return e.id === n._prevItemId
                                }));
                                if (-1 !== m) {
                                    var l = m;
                                    m = Math.min(m, o), o = Math.max(l, o), m && (m -= 1);
                                    for (var c = m; c < o; c++) {
                                        var p = s[c],
                                            u = s[c - 1];
                                        if (!u || p.pageIndex === u.pageIndex || d) this.nextCardFit(p, u, null, m, c);
                                        else if (c > m + 1) break
                                    }
                                }
                            }
                            for (var h = o; h < s.length; h++) {
                                var v = s[h],
                                    g = s[h - 1];
                                if (!g || v.pageIndex === g.pageIndex || d) this.nextCardFit(v, g, null, o, h);
                                else if (h > o) break
                            }
                        }
                    }, {
                        key: "onFocusBlur",
                        value: function(e) {
                            this.ModifyModalByIndex(null, e)
                        }
                    }, {
                        key: "getCurrentCommentRange",
                        value: function() {
                            if (!this.currItemId) return !1;
                            var e = this.app.data.doc.commentBubbles.getBubbleById(this.currItemId);
                            return !!e && {
                                pos: e.pos,
                                len: e.len
                            }
                        }
                    }, {
                        key: "onSelectionChanged",
                        value: function() {
                            if (this.hasTempComment && this.tempRange)
                                if (Object(P.g)(this.tempBubbleId)) {
                                    var e = this.app.data.selection.getNormalRange();
                                    if (0 === e.len) this.delTempComment();
                                    else {
                                        var t = this.tempRange;
                                        e.pos === t.pos && e.len === t.len || Object.assign(this.tempRange, e)
                                    }
                                } else if (Object(P.i)(this.tempCommentId)) {
                                var n = this.app.data.doc.commentBubbles.getBubbleById(this.tempBubbleId);
                                if (n) {
                                    var i = this.tempRange;
                                    n.pos === i.pos && n.len === i.len || Object.assign(this.tempRange, {
                                        pos: n.pos,
                                        len: n.len
                                    })
                                } else {
                                    var a = this.app.data.selection.getNormalRange();
                                    if (0 === a.len) this.delTempComment();
                                    else {
                                        var o = this.tempRange;
                                        a.pos === o.pos && a.len === o.len || Object.assign(this.tempRange, a)
                                    }
                                }
                            }
                        }
                    }, {
                        key: "delTempComment",
                        value: function() {
                            this.app.uilManager.exitCommentBody(), this.resetTempCommentBubble(), this.setModalVisibleById(), this.rcHandler.doModalToFit()
                        }
                    }, {
                        key: "setTempCommentBubble",
                        value: function(e) {
                            var t = e.bubbleId,
                                n = e.commentId,
                                i = e.rcId,
                                a = e.replyId,
                                o = e.replyRcId,
                                s = e.isNotifyTempComment,
                                r = e.range;
                            this.hasTempComment = !0, this.tempBubbleId = t, this.tempCommentId = n, this.tempRcId = i, this.tempReplyId = a, this.tempReplyRcId = o, this.tempRange = r, this.tempCommentPageIndex = window.APP.data.selection.begin.pageIndex, this.isNotifyTempComment = s
                        }
                    }, {
                        key: "setEditingCommentId",
                        value: function(e) {
                            this.reEditCommentId = e
                        }
                    }, {
                        key: "resetTempCommentBubble",
                        value: function() {
                            var e = this,
                                t = this.data.find((function(t) {
                                    return t.id === e.tempBubbleId
                                }));
                            if (t) {
                                this.tempBubbleId === y.d && this.data.splice(this.data.findIndex((function(t) {
                                    return t.id === e.tempBubbleId
                                })), 1), t.isTemp = !1;
                                var n = t.data.find((function(t) {
                                    return t.comment_id === e.tempCommentId
                                }));
                                n && (this.tempCommentId === y.d && t.data.splice(t.data.findIndex((function(t) {
                                    return t.comment_id === e.tempCommentId
                                })), 1), n.isTemp = !1)
                            }
                            this.dataIdObj[y.d] = null, this.hasTempComment = !1, this.isNotifyTempComment = !1, this.tempBubbleId = null, this.tempCommentId = null, this.tempRcId = null, this.tempReplyId = null, this.tempReplyTo = null, this.tempRange = null, this.tempTrueBubbleId = null, this.tempTrueCommentId = null, this.tempCommentPageIndex = null, this.reEditCommentId = null
                        }
                    }, {
                        key: "isCurrItemExist",
                        value: function() {
                            if (this.currItemId && (this.findCommentGroupById(this.currItemId) >= 0 && this.dataIdObj[this.currItemId] && document.getElementsByClassName("cr_modal_" + this.currItemId))) return !0;
                            return !1
                        }
                    }, {
                        key: "findCommentGroupById",
                        value: function(e) {
                            return this.searchData((function(t, n) {
                                if (t.id === e) return n
                            }))
                        }
                    }, {
                        key: "deleteCommentGroupById",
                        value: function(e, t) {
                            var n = t;
                            return n || (n = this.findCommentGroupById(e)), void 0 !== n && (this.data.splice(n, 1), this.currItemId === e && (this.currItemId = null, delete this.dataIdObj[e])), n
                        }
                    }, {
                        key: "deleteComment",
                        value: function(e) {
                            if (e && e.data && e.data.length > 0) {
                                var t = this.dataIdObj[e.id];
                                t.range = e.range, t.data = e.data
                            } else this.deleteCommentGroupById(this.currItemId)
                        }
                    }, {
                        key: "judgeCardVisible",
                        value: function(e, t) {
                            var n = void 0 === t ? this.rcHandler.scrollTop : t,
                                i = this.rcHandler.height;
                            return e > n - i / 2 && e < n + 3 * i / 2
                        }
                    }, {
                        key: "judgeCardPageVisible",
                        value: function(e, t, n) {
                            var i = void 0 === n ? this.rcHandler.scrollTop : n,
                                a = this.rcHandler.height;
                            return e + t > i && e < i + a
                        }
                    }, {
                        key: "setCardVisible",
                        value: function() {
                            var e = this;
                            this.getVisibleData().forEach((function(t) {
                                var n = e.rcHandler.scrollTop + (e.getScrollTop(t) || 0);
                                if (t.id !== y.d) {
                                    var i = t.isVisible;
                                    t.isVisible = e.judgeCardVisible(t.position.top + t.height * e.zoom, n), t.preVisible = void 0 !== i ? i : t.isVisible, t.isJump = !0, !0 === t.preVisible && !0 === t.isVisible && (t.isJump = !1), t.isVisible || (t.isVisible = e.judgeCardVisible(e.getPos(t.id) + t.height * e.zoom, n))
                                }
                            }))
                        }
                    }, {
                        key: "getPosByRange",
                        value: function(e) {
                            if (e && void 0 !== e.pos) {
                                var t = a()({}, e);
                                if (this.app.data.doc.getSubDocType(t.pos) === O.Comment) {
                                    var n = this.app.data.doc.commentBodys.getCommentByPos(t.pos);
                                    n && (t.pos = n.pos, t.len = n.len)
                                }
                                var i = this.app.workspace.config.zoom,
                                    o = this.app.data.selection.selContext.isInHeaderFooter,
                                    s = this.app.data.selection.selContext.headerfooterLayoutIndex;
                                void 0 !== t.idx && t.docType !== y.b.main && (this.app.data.selection.selContext.setInHeaderFooterPurely(!0), this.app.data.selection.selContext.setHeaderfooterLayoutIndex(t.idx));
                                var r = _.b.locate(this.app.data, t.pos, null, this.app.data.typoinfo, "line");
                                return this.app.data.selection.selContext.setInHeaderFooterPurely(o), this.app.data.selection.selContext.setHeaderfooterLayoutIndex(s), r && r.posY ? r.posY * i : (console.log("locate failure"), 0)
                            }
                            console.log("error range")
                        }
                    }, {
                        key: "getPosBySelection",
                        value: function() {
                            var e = this.app.data,
                                t = e.selection,
                                n = e.typoinfo,
                                i = this.app.workspace.config.zoom,
                                a = void 0;
                            if (t.selContext.isInComment())
                                if (this.hasTempComment) this.tempRange && (a = n.getPosition(this.tempRange.pos).pos);
                                else {
                                    var o = t.getNormalRange(),
                                        s = this.app.data.doc.commentBodys.getCommentByPos(o.pos);
                                    if (s) a = n.getPosition(s.pos).pos;
                                    else {
                                        var r = this.app.data.doc.getSubDocRange(0).len;
                                        o.pos <= r && (a = n.getPosition(o.pos).pos)
                                    }
                                }
                            else {
                                var d = t.selInfo.getTableMultipleSelectLastLinePos();
                                a = t.begin.pos, d ? a = n.getPosition(d.pos).pos : t.begin.position > t.end.position && (a = t.end.pos)
                            }
                            return a && a.posY ? a.posY * i : (console.log("locate failure"), 0)
                        }
                    }, {
                        key: "getRevisionAndCommentData",
                        value: function(e) {
                            var t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {},
                                n = t.includeRevision,
                                i = void 0 === n || n,
                                a = t.includeComment,
                                o = void 0 === a || a,
                                s = i ? Object(R.b)(this.app.data, e.pos, 0) : [];
                            s = s.filter(this.checkIsItemVisible.bind(this));
                            var r = o ? this.app.data.doc.commentBubbles.getBubbleByRange(e.pos, e.len) : null;
                            if (s.length > 0) {
                                var d = !r || s.some((function(e) {
                                    var t = e.range;
                                    return t.pos > r.range.pos && t.pos + t.len < r.range.pos + r.range.len
                                }));
                                if (d) return {
                                    type: y.a.revision,
                                    range: e,
                                    data: s
                                }
                            }
                            return o && r && !Object(D.g)(r.comment_id) ? r : null
                        }
                    }, {
                        key: "getLeft",
                        value: function(e) {
                            var t = this.workspace.config.zoom;
                            if (this.app.isWebMode()) return (this.app.data.typoinfo.viewOffset.x + this.app.data.typoinfo.width) * t + this.app.workspace.getZoomDiff() + H.a;
                            var n = this.app.workspace.getZoomDiff();
                            if (this.app.isMultiPageMode) return ((this.rcHandler.getPageRect(e) || {}).right || 0) + H.a * t + n;
                            var i = (this.app.data.typoinfo.outer_rects || []).map((function(e) {
                                return e.left + e.width
                            }));
                            return Math.max.apply(Math, s()(i)) * t + n + H.a
                        }
                    }, {
                        key: "getHeightByElement",
                        value: function(e) {
                            var t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : 0,
                                n = document.querySelector(".cr_modal_" + e);
                            return n ? n.offsetHeight * this.zoom : t
                        }
                    }, {
                        key: "getHeight",
                        value: function(e) {
                            var t = this.dataIdObj[e];
                            return this.checkIsItemVisible(t) ? t ? t.type !== y.a.comments || t.isHeightValid ? t.height * this.zoom : this.getHeightByElement(e, t.height * this.zoom) : this.getHeightByElement(e) : 0
                        }
                    }, {
                        key: "getPos",
                        value: function(e) {
                            var t = this.dataIdObj[e];
                            if (t) return t.truePos;
                            var n = document.querySelector(".cr_modal_" + e);
                            return parseInt(n.style.top) + parseInt(n.style.transform.match(/,\W?(\d+)/)[1])
                        }
                    }, {
                        key: "currItemId",
                        get: function() {
                            return this._currItemId
                        },
                        set: function(e) {
                            this._prevItemId = this._currItemId, this._currItemId = e
                        }
                    }, {
                        key: "isReEditingComment",
                        get: function() {
                            return this.reEditCommentId && this.reEditCommentId === this.tempCommentId
                        }
                    }, {
                        key: "zoom",
                        get: function() {
                            return this.app.isMultiPageMode ? this.app.workspace.config.zoom : 1
                        }
                    }, {
                        key: "space",
                        get: function() {
                            return H.c * this.zoom
                        }
                    }]), e
                }(),
                L = n("a07e"),
                N = n.n(L),
                A = n("6235"),
                V = n("4a1f"),
                F = n("e471"),
                j = n("a98e"),
                U = n("ab81"),
                G = window.rightToLeft ? "right" : "left",
                z = function() {
                    function e(t, n, i) {
                        var a = this;
                        l()(this, e), this.onEnterComment = function() {
                            a.update()
                        }, this.onExitComment = function() {
                            a.update()
                        }, this.workspace = t, this.app = n, this.visible = !1, this.container = i, this.showCommentsTip = this.showCommentsTip.bind(this), this.openCommentsByBtn = this.openCommentsByBtn.bind(this), this.doNormalOpenDialog = this.doNormalOpenDialog.bind(this), this.setInRestrictEditMode = this.setInRestrictEditMode.bind(this), this.update = this.update.bind(this), this.bindEvents(), this._element = Object(A.d)({
                            type: "div",
                            style: "position: absolute; top: 0; " + G + ": 0; overflow: visible;",
                            parent: this.container,
                            classname: "comments-wrap"
                        }), this.update()
                    }
                    return p()(e, [{
                        key: "clearAll",
                        value: function() {
                            this.unbindEvents(), window.APP.frontUtil.ReactDom.unmountComponentAtNode(this._element)
                        }
                    }, {
                        key: "bindEvents",
                        value: function() {
                            window.addEventListener(w.a.names.DOC_SELECTION_CHANGED, this.update), window.addEventListener(w.a.names.DOC_WORKSPACE_AFTER_RESIZE, this.update), window.addEventListener(w.a.comments.ON_ENTER_COMMENT_BODY, this.onEnterComment), window.addEventListener(w.a.comments.ON_EXIT_COMMENT_BODY, this.onExitComment), window.addEventListener(w.a.comments.SHOW_COMMENTS_TIPS, this.showCommentsTip), window.addEventListener(w.a.comments.OPEN_COMMENTS_DIALOG_BY_BTN, this.openCommentsByBtn), window.addEventListener(w.a.comments.OPEN_COMMENTS_DIALOG, this.doNormalOpenDialog), window.addEventListener(w.a.restrictEdit.ON_RESTRICT_STATE_CHANGE, this.setInRestrictEditMode)
                        }
                    }, {
                        key: "unbindEvents",
                        value: function() {
                            window.removeEventListener(w.a.names.DOC_SELECTION_CHANGED, this.update), window.removeEventListener(w.a.comments.ON_ENTER_COMMENT_BODY, this.onEnterComment), window.removeEventListener(w.a.comments.ON_EXIT_COMMENT_BODY, this.onExitComment), window.removeEventListener(w.a.names.DOC_WORKSPACE_AFTER_RESIZE, this.update), window.removeEventListener(w.a.comments.SHOW_COMMENTS_TIPS, this.showCommentsTip), window.removeEventListener(w.a.comments.OPEN_COMMENTS_DIALOG_BY_BTN, this.openCommentsByBtn), window.removeEventListener(w.a.comments.OPEN_COMMENTS_DIALOG, this.doNormalOpenDialog), window.removeEventListener(w.a.restrictEdit.ON_RESTRICT_STATE_CHANGE, this.setInRestrictEditMode)
                        }
                    }, {
                        key: "setInRestrictEditMode",
                        value: function(e) {
                            this.update()
                        }
                    }, {
                        key: "showCommentsTip",
                        value: function(e) {
                            this.visible = e.detail.checked, this.update()
                        }
                    }, {
                        key: "getRangePos",
                        value: function(e) {
                            var t = e.posY + (e.height - 20) / 2,
                                n = e.layoutIndex;
                            if (this.app.isWebMode()) {
                                var i = this.app.data.typoinfo;
                                return {
                                    left: i.width,
                                    top: t -= i.viewOffset.y
                                }
                            }
                            var a = this.app.data.typoinfo.getLayoutPageCache(n);
                            return a ? {
                                left: a.outer_rect.right,
                                top: t
                            } : null
                        }
                    }, {
                        key: "openCommentsByBtn",
                        value: function() {
                            this.openDialog()
                        }
                    }, {
                        key: "doNormalOpenDialog",
                        value: function() {
                            this.openDialog()
                        }
                    }, {
                        key: "openDialog",
                        value: function() {
                            if (Object(U.i)()) return Object(U.a)(), !1;
                            this.app.functionStatus.comment.disabled || Object(j.a)().then((function() {
                                V.isIPad && Object(F.f)();
                                var e = window.APP.appApi.getCommentShowStatus(),
                                    t = e.commentPanel,
                                    n = e.commentBubble;
                                t ? w.a.dispatchEvent(w.a.comments.GO_TO_ALL_COMMENT_PANEL) : n || (window.APP.appApi.showComments({
                                    checked: !0
                                }), window.APP.appApi.setCommentShowStatus({
                                    commentBubble: !0
                                })), w.a.dispatchEvent(w.a.comments.ON_ADD_ITEM_BY_BTN)
                            })).catch(j.b)
                        }
                    }, {
                        key: "resize",
                        value: function() {
                            this.update()
                        }
                    }, {
                        key: "update",
                        value: function() {
                            window.APP.functionStatus.comment.updateMainTextEntryStatus();
                            var e = {
                                visible: this.visible,
                                addParams: this.buildParams()
                            };
                            this.render(e)
                        }
                    }, {
                        key: "isSelectionAllBreak",
                        value: function(e) {
                            for (var t = e || this.app.data.selection.getNormalRange(), n = t.pos, i = t.len, a = !0, o = n; o < n + i; o++)
                                if (!this.docUserCommentsHandle.isCharBreak(o)) {
                                    a = !1;
                                    break
                                } return a
                        }
                    }, {
                        key: "buildParams",
                        value: function() {
                            var e = this.app.data,
                                t = e.selection,
                                n = e.typoinfo,
                                i = t.getNormalRange().pos,
                                a = t.begin.pos;
                            if (this.app.data.doc.getSubDocType(i) !== O.MainText) a = null;
                            else {
                                var o = t.selInfo && t.selInfo.getTableMultipleSelectLastLinePos();
                                o ? a = n.getPosition(o.pos).pos : t.begin.position > t.end.position && (a = t.end.pos)
                            }
                            return {
                                addPos: this.getAddPos(a),
                                btnVisible: this.app.functionStatus.comment.entryButtonInMainText.visible && !this.app.functionStatus.comment.entryInShape.visible,
                                beTop: !1
                            }
                        }
                    }, {
                        key: "updateAddPos",
                        value: function() {
                            this.update()
                        }
                    }, {
                        key: "getAddPos",
                        value: function(e) {
                            if (!e) return {
                                top: -100,
                                left: -100
                            };
                            var t = this.getRangePos(e);
                            if (t) {
                                var n = t.left,
                                    i = t.top;
                                return N()({
                                    top: Math.round(i)
                                }, G, Math.round(n))
                            }
                            return {
                                top: -100,
                                left: -100
                            }
                        }
                    }, {
                        key: "render",
                        value: function(e) {
                            var t = JSON.stringify(e);
                            this._preProps && this._preProps === t || (this._preProps = t, window.APP.frontUtil.ReactDom.render(window.APP.frontUtil.CommentsTip(e), this._element))
                        }
                    }, {
                        key: "docUserCommentsHandle",
                        get: function() {
                            return this.app.services.userCommentsManager.docUserCommentsHandle
                        }
                    }]), e
                }(),
                W = n("1239"),
                Y = function() {
                    function e() {
                        this.commentComponentInfoList = []
                    }
                    return e.prototype.onCommentComponentMounted = function(e) {
                        var t = this.getIndex(e); - 1 !== t && this.commentComponentInfoList.splice(t, 1), this.commentComponentInfoList.push(e)
                    }, e.prototype.onCommentComponentUnMounted = function(e) {
                        var t = this.getIndex(e); - 1 !== t && this.commentComponentInfoList.splice(t, 1)
                    }, e.prototype.getCommentComponentInfo = function(e) {
                        if (!e.rcId && !e.commentId) return null;
                        var t = this.getIndex(e);
                        return -1 !== t ? this.commentComponentInfoList[t] : null
                    }, e.prototype.getIndex = function(e) {
                        return this.commentComponentInfoList.findIndex((function(t) {
                            var n = t.rcId && t.rcId === e.rcId,
                                i = t.commentId && t.commentId === e.commentId,
                                a = !e.source || e.source === t.source;
                            return (n || i) && a
                        }))
                    }, e
                }(),
                J = n("c60b"),
                X = n("54ac"),
                q = n("25ae"),
                K = n.n(q),
                Z = n("100d"),
                Q = n("8141"),
                $ = "http://www.w3.org/2000/svg",
                ee = window.APP.data.selection,
                te = window.APP.data.doc,
                ne = window.APP.data.doc.viewSettings,
                ie = function() {
                    function e(t, n, i, a) {
                        var o = this;
                        l()(this, e), this._handleRevisionSettingsChange = function(e) {
                            [{
                                key: "revisionsView",
                                clearPositionCache: !0
                            }, {
                                key: "showMark",
                                clearPositionCache: !0
                            }, {
                                key: "showRevisionsLine",
                                clearPositionCache: !1
                            }].some((function(t) {
                                var n = t.key,
                                    i = t.clearPositionCache,
                                    a = e.detail[n],
                                    s = o._getPrevData("revisionSetting")[n];
                                if (void 0 !== a && a !== s) return o._setPrevData("revisionSetting", N()({}, n, a)), i && o._positionCache.clear(), o.render(o._getPrevData("render").viewData, !0), !0
                            }))
                        }, this.app = t, this.container = n, this.rcHandler = i, this.rcDataHandler = a, this._lineMap = new Map, this._dirtySet = new Set, this._positionCache = new Map, this._setup(), this._bindEvents(), this._initPrevData()
                    }
                    return p()(e, [{
                        key: "resize",
                        value: function() {
                            var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {},
                                t = e.width,
                                n = void 0 === t ? this._size.width : t,
                                i = e.height,
                                a = void 0 === i ? this._size.height : i;
                            ae(this.svg, {
                                width: n,
                                height: a,
                                viewBox: "0 0 " + n + " " + a
                            })
                        }
                    }, {
                        key: "render",
                        value: function() {
                            var e = this,
                                t = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : this.rcDataHandler.getViewData(!0),
                                n = arguments.length > 1 && void 0 !== arguments[1] && arguments[1];
                            if (this.rcHandler.isRevisionVisible)
                                if (ne.getRevisionsLineShow()) {
                                    var i = this._shouldUpdate(t) || n;
                                    if (i) {
                                        n && this._positionCache.clear(), this._markDirtyLines();
                                        var a = this._processRevisionViewData(t),
                                            o = this._groupByLine(a);
                                        o.forEach((function(t) {
                                            t.forEach((function(n, i) {
                                                var a = i === t.length - 1 ? null : t[i + 1];
                                                e._renderLine({
                                                    lineRevisionData: n,
                                                    nextLineRevisionData: a
                                                })
                                            }))
                                        })), this._removeDirtyLines()
                                    }
                                } else {
                                    if (this._removeAllLines(), !this._getActiveId()) return;
                                    var s = t.data.find((function(t) {
                                        return t.id === e._getActiveId() && "comments" !== t.type
                                    }));
                                    if (!s) return;
                                    var r = this._getLineRevisionData(s);
                                    this._renderLine({
                                        lineRevisionData: r,
                                        isForceActive: !0
                                    })
                                }
                            else this._removeAllLines()
                        }
                    }, {
                        key: "toggleHighlightLine",
                        value: function(e, t) {
                            if (!this._isRevisionActive(e.id)) {
                                var n = this._getLineRevisionData(e);
                                this._renderLine({
                                    lineRevisionData: n,
                                    isForceActive: t
                                })
                            }
                        }
                    }, {
                        key: "clearAll",
                        value: function() {
                            this._unBindEvents()
                        }
                    }, {
                        key: "onSelectionChanged",
                        value: function() {
                            this.render()
                        }
                    }, {
                        key: "_setup",
                        value: function() {
                            var e = this._size,
                                t = e.width,
                                n = e.height,
                                i = Object(A.d)({
                                    type: "div",
                                    id: "revision-lines",
                                    style: {
                                        pointerEvents: "none",
                                        position: "absolute",
                                        top: 0,
                                        left: 0,
                                        width: t,
                                        height: n,
                                        zIndex: 1
                                    }
                                });
                            this.svg = Object(A.e)({
                                namespaceURI: $,
                                type: "svg",
                                attributes: {
                                    width: t,
                                    height: n,
                                    overflow: "visible",
                                    viewBox: "0 0 " + t + " " + n
                                }
                            }), i.appendChild(this.svg), this.container.appendChild(i)
                        }
                    }, {
                        key: "_bindEvents",
                        value: function() {
                            window.addEventListener(w.a.revision.REVISION_SETTINGS_CHANGE, this._handleRevisionSettingsChange)
                        }
                    }, {
                        key: "_unBindEvents",
                        value: function() {
                            window.removeEventListener(w.a.revision.REVISION_SETTINGS_CHANGE, this._handleRevisionSettingsChange)
                        }
                    }, {
                        key: "_initPrevData",
                        value: function() {
                            this._prevData = {
                                render: {
                                    viewData: void 0,
                                    zoom: this.app.workspace.config.zoom,
                                    workspaceWidth: this.app.workspace.element.cacheDOMAttr.clientWidth,
                                    activeId: this._getActiveId()
                                },
                                revisionSetting: {
                                    revisionsView: this.app.data.doc.viewSettings.getRevisionsView(),
                                    showMark: this.app.data.doc.viewSettings.getRevisionsShowMarkup(),
                                    showRevisionsLine: this.app.data.doc.viewSettings.getRevisionsLineShow()
                                }
                            }
                        }
                    }, {
                        key: "_getActiveId",
                        value: function() {
                            return this.rcDataHandler.currItemId
                        }
                    }, {
                        key: "_getPrevData",
                        value: function(e) {
                            return this._prevData[e]
                        }
                    }, {
                        key: "_setPrevData",
                        value: function(e, t) {
                            this._prevData[e] = a()({}, this._prevData[e], t)
                        }
                    }, {
                        key: "_processRevisionViewData",
                        value: function(e) {
                            for (var t = {
                                    data: [],
                                    ranges: [],
                                    tops: []
                                }, n = 0; n < e.length; n++) {
                                var i = e.data[n],
                                    a = e.ranges[n],
                                    o = e.tops[n];
                                "comments" !== i.type && i.range.pos <= te.getDocMaxSize() && (t.data.push(i), t.ranges.push(a), t.tops.push(o))
                            }
                            return t
                        }
                    }, {
                        key: "_shouldUpdate",
                        value: function(e) {
                            var t = this._getPrevData("render"),
                                n = t.viewData,
                                i = t.zoom,
                                a = t.workspaceWidth,
                                o = t.activeId;
                            this._setPrevData("render", {
                                viewData: e
                            });
                            var s = (n || {}).tops || [],
                                r = (e || {}).tops || [];
                            if (s.length !== r.length) return !0;
                            var d = (n || {}).ranges || [],
                                m = (e || {}).ranges || [];
                            if (s.some((function(e, t) {
                                    return Math.round(e) !== Math.round(r[t])
                                })) || d.some((function(e, t) {
                                    return JSON.stringify(e) !== JSON.stringify(m[t])
                                }))) return !0;
                            var l = this.app.workspace.config.zoom;
                            if (i !== l) return this._setPrevData("render", {
                                zoom: l
                            }), !0;
                            var c = this.app.workspace.element.cacheDOMAttr.clientWidth;
                            if (a !== c) return this._setPrevData("render", {
                                workspaceWidth: c
                            }), this._positionCache.clear(), !0;
                            var p = this._getActiveId();
                            return o !== p && (this._setPrevData("render", {
                                activeId: p
                            }), !0)
                        }
                    }, {
                        key: "_groupByLine",
                        value: function(e) {
                            var t = this,
                                n = new Map;
                            return e.data.sort((function(e, t) {
                                return e.range.pos + e.range.len - (t.range.pos + t.range.len)
                            })).forEach((function(e) {
                                var i = t._getLineRevisionData(e),
                                    a = i.position,
                                    o = a.posY,
                                    s = a.line,
                                    r = Math.round(o + t._getUnderlineYPos(s)) + e.pageIndex;
                                n.has(r) ? n.get(r).push(i) : n.set(r, [i])
                            })), n
                        }
                    }, {
                        key: "_getLineRevisionData",
                        value: function(e) {
                            var t = e.position,
                                n = e.id,
                                i = e.userId,
                                a = e.userID,
                                o = e.pageIndex,
                                s = e.range;
                            return {
                                top: t.top,
                                left: this.rcDataHandler.getLeft(o),
                                id: n,
                                userId: i || a,
                                pageIndex: o,
                                position: this._getPosition({
                                    range: s,
                                    id: n
                                })
                            }
                        }
                    }, {
                        key: "calculatePageIntersection",
                        value: function(e, t, n) {
                            var i = e.x,
                                a = e.y,
                                o = t.x,
                                s = t.y;
                            if (n < Math.min(a, s) || n > Math.max(a, s)) return null;
                            return i === o ? {
                                x: i,
                                y: n
                            } : {
                                x: (n - a) / ((s - a) / (o - i)) + i,
                                y: n
                            }
                        }
                    }, {
                        key: "_renderLine",
                        value: function(e) {
                            var t = e.lineRevisionData,
                                n = e.nextLineRevisionData,
                                i = e.isForceActive,
                                o = void 0 !== i && i,
                                s = t.top,
                                r = t.left,
                                d = t.id,
                                m = t.userId,
                                l = t.pageIndex,
                                c = t.position;
                            if (this.app.data.typoinfo.layout_pages[l]) {
                                var p = this._getStartPoint(c),
                                    u = n ? this._getStartPoint(n.position) : null,
                                    h = this.app.isWebMode() ? 0 : l,
                                    v = this.rcDataHandler.scrollTop[h] || 0,
                                    g = this.app.isMultiPageMode ? this.app.workspace.config.zoom : 1,
                                    f = {
                                        x: r + 4 * g,
                                        y: s - v + 1 * g
                                    },
                                    b = {
                                        x: this._getBreakPointX(l),
                                        y: p.y
                                    },
                                    C = ee.selCoop.getRevisionColor(m),
                                    w = this._isRevisionActive(d) || o;
                                w && !o && (f.y += 1);
                                var I = this.rcHandler.getPageRect(l);
                                if (I) {
                                    var y = I.top,
                                        E = I.top + I.height;
                                    if (y > f.y) {
                                        var _ = this.calculatePageIntersection(b, f, y);
                                        _ && Object.assign(f, _)
                                    } else if (E < f.y) {
                                        var T = this.calculatePageIntersection(b, f, E);
                                        T && Object.assign(f, T)
                                    }
                                } else Object.assign(f, b);
                                var k = this._getOrCreateLine(d);
                                k.revisionData = t, k.nextRevisionData = n, ae(k.svg, u && !w ? a()({
                                    d: "M " + p.x + " " + p.y + " H " + u.x + " M " + b.x + " " + b.y + " L " + f.x + " " + f.y,
                                    fill: "none",
                                    stroke: C,
                                    "stroke-linejoin": "round"
                                }, this._getLineActiveAttributes(w, o)) : a()({
                                    d: "M " + p.x + " " + p.y + " H " + b.x + " L " + f.x + " " + f.y,
                                    fill: "none",
                                    stroke: C,
                                    "stroke-linejoin": "round"
                                }, this._getLineActiveAttributes(w, o))), this._dirtySet.delete(d)
                            }
                        }
                    }, {
                        key: "_getStartPoint",
                        value: function(e) {
                            var t = e.posX,
                                n = e.posY,
                                i = e.line,
                                a = function(e) {
                                    return Math.round(e - .5)
                                };
                            return {
                                x: this._transformX(a(t)),
                                y: this._transformY(a(n + this._getUnderlineYPos(i)))
                            }
                        }
                    }, {
                        key: "_getPosition",
                        value: function(e) {
                            var t = e.range,
                                n = e.id,
                                i = JSON.stringify(t),
                                a = this._positionCache.get(n);
                            if (a && a.positionKey === i) return a.position;
                            var o = ee.selContext.isInHeaderFooter,
                                s = ee.selContext.headerfooterLayoutIndex,
                                r = void 0 !== t.idx && t.docType !== y.b.main;
                            r && (ee.selContext.setInHeaderFooterPurely(!0), ee.selContext.setHeaderfooterLayoutIndex(t.idx));
                            var d = t.pos,
                                m = this.app.data.typoinfo.getPosition(d).pos;
                            return r && (ee.selContext.setInHeaderFooterPurely(o), ee.selContext.setHeaderfooterLayoutIndex(s)), this._positionCache.set(n, {
                                positionKey: i,
                                position: m
                            }), m
                        }
                    }, {
                        key: "_getUnderlineYPos",
                        value: function(e) {
                            var t = 0;
                            return e.underlineInfos && e.underlineInfos[0] && (t = e.underlineInfos[0].yPos - e.rect.top), (e.baseline || 0) + t + Q.F
                        }
                    }, {
                        key: "_transformX",
                        value: function(e) {
                            return e * this.app.workspace.config.zoom + this.app.workspace.getZoomDiff()
                        }
                    }, {
                        key: "_transformY",
                        value: function(e) {
                            return e * this.app.workspace.config.zoom
                        }
                    }, {
                        key: "_getLineActiveAttributes",
                        value: function(e, t) {
                            var n = ne.getRevisionsLineShow() || e ? "visible" : "hidden",
                                i = this.app.workspace.config.zoom;
                            return e ? {
                                "stroke-dasharray": "",
                                "stroke-width": (t ? 1 : 2) * i,
                                opacity: t ? .5 : 1,
                                visibility: n
                            } : {
                                "stroke-dasharray": 3 * i + "," + 3 * i,
                                "stroke-width": 1 * i,
                                opacity: .2,
                                visibility: n
                            }
                        }
                    }, {
                        key: "_markDirtyLines",
                        value: function() {
                            var e = this;
                            this._lineMap.forEach((function(t, n) {
                                e._dirtySet.add(n)
                            }))
                        }
                    }, {
                        key: "_removeDirtyLines",
                        value: function() {
                            var e = this;
                            this._dirtySet.forEach((function(t) {
                                var n = e._lineMap.get(t).svg;
                                e.svg.removeChild(n), e._lineMap.delete(t)
                            })), this._dirtySet.clear()
                        }
                    }, {
                        key: "_removeAllLines",
                        value: function() {
                            Object(A.b)(this.svg), this._lineMap.clear(), this._positionCache.clear()
                        }
                    }, {
                        key: "_getOrCreateLine",
                        value: function(e) {
                            if (this._lineMap.has(e)) return this._lineMap.get(e);
                            var t = Object(A.e)({
                                    namespaceURI: $,
                                    type: "path"
                                }),
                                n = {
                                    svg: t
                                };
                            return this.svg.appendChild(t), this._lineMap.set(e, n), n
                        }
                    }, {
                        key: "_isRevisionActive",
                        value: function(e) {
                            return e === this._getActiveId()
                        }
                    }, {
                        key: "_getBreakPointX",
                        value: function(e) {
                            var t = void 0;
                            if (this.app.isWebMode()) {
                                var n = this.app.data.typoinfo,
                                    i = n.viewOffset,
                                    a = n.width,
                                    o = n.horizontalPadding;
                                t = i.x + a - o
                            } else {
                                var s = this.app.data.typoinfo.layout_pages[e];
                                t = s.outer_rect.left + s.inner_rect.right
                            }
                            return this._transformX(t)
                        }
                    }, {
                        key: "_size",
                        get: function() {
                            return {
                                width: this.app.workspace.container.cacheDOMAttr.scrollWidth,
                                height: this.app.workspace.container.cacheDOMAttr.clientHeight
                            }
                        }
                    }]), e
                }();

            function ae(e, t) {
                for (var n in t) t.hasOwnProperty(n) && e.setAttribute(n, t[n])
            }
            var oe = n("a5d6"),
                se = n("9d92"),
                re = n("f2a4"),
                de = n("f7fe"),
                me = function(e) {
                    function t(e, n, i, a) {
                        var o = this;
                        l()(this, t);
                        var r, m, c, p, u, v, g, f, b, C, I, E, _, T = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, n, i));
                        return T.updateCommentStatus = function() {
                            T.getAllDataDraw(), T.update()
                        }, T.onCommentShowStatusUpdate = function(e) {
                            var t = e.detail.commentPanel;
                            T.revisionVisibleStatus = !t && T.isRevisionVisible, t ? T.unbindDynamicEvents() : T.bindDynamicEvents()
                        }, T.handleRestrictEditModeChange = function(e) {
                            var t = e.detail,
                                n = t.isFormProtect,
                                i = t.isReadonlyProtect;
                            (n || i) && T.dataHandler.hasTempComment && T.commitTempComment({
                                callback: function(e) {
                                    e || T.discardTempComment({
                                        isResetElements: !0,
                                        isUpdatePosition: !0,
                                        isResetContext: !0
                                    })
                                }
                            })
                        }, T.revisionAcceptRefuse = function(e) {
                            var t = e.detail,
                                n = t.id,
                                i = t.type;
                            if (n) {
                                var a = T.app.data.doc.revisions.getRevisionById(n);
                                a && a[i] && a[i](), T.dataHandler.ModifyModalToFitPart(n, !0)
                            }
                            T.update()
                        }, T.activeCommentByRange = function(e) {
                            var t = e.detail,
                                n = t.range,
                                i = t.type;
                            if (n)
                                if ("bookmark" !== i) {
                                    var a = T.app.data.doc.commentBubbles.getBubbleByRange(n.pos, n.len);
                                    if (a) {
                                        T.dataHandler.BuildSingleData(a);
                                        var o = void 0,
                                            s = void 0;
                                        a.range ? (o = a.range.pos, s = a.range.len) : (o = a.pos, s = a.len), T.onActive({
                                            pos: o,
                                            len: s
                                        }, a.id, a)
                                    }
                                } else T.openModalByRange(n)
                        }, T.inactiveComment = function() {
                            T.onClose(!1)
                        }, T.openModalByRange = function(e) {
                            if (T.isCommentBubbleStatus && !T.dataHandler.hasTempComment && !T.dataHandler.hasTempComment) {
                                if (T.selectionCache && void 0 !== T.selectionCache.pos && void 0 !== T.selectionCache.len && T.selectionCache.pos === e.pos && T.selectionCache.len === e.len) return !1;
                                var t = T.dataHandler.getRevisionAndCommentData(e, {
                                    includeRevision: T.isRevisionVisible,
                                    includeComment: T.app.commentShowStatus.commentBubble && T.app.isCommentEnabled
                                });
                                if (!t || 0 === t.data.length) return T.dataHandler.currItemId && T.onClose(!0), !1;
                                var n = t.type === y.a.revision,
                                    i = t.type === y.a.comments;
                                t = n ? t.data[t.data.length - 1] : t;
                                var a = i ? t.id : t.rc_id;
                                if (a && !T.dataHandler.dataIdObj[a] && T.dataHandler.BuildSingleData(t), (t = T.dataHandler.dataIdObj[a]) && (T.commentVisible && !T.dataHandler.data.find((function(e) {
                                        return e.id === t.id
                                    })) && (T.dataHandler.data.unshift(t), T.dataHandler.setModalVisibleById(null)), T.selectionCache = e, T.activeRender({
                                        range: t.range,
                                        id: t.id,
                                        focus: !1,
                                        data: t,
                                        cb: function() {
                                            T.makeCurrentCardVisible(!1, !1)
                                        },
                                        type: "point"
                                    }), !T.checkAndAdjustBubblePosition(t).isVisible)) {
                                    var o = T.calculateScrollTop(t),
                                        s = o.pageIndex,
                                        r = o.srcollTop;
                                    w.a.dispatchEvent(w.a.comments.CR_PAGE_SCROLL, {
                                        pageIndex: s,
                                        scrollTop: r
                                    })
                                }
                                return window.collection("commandbar", "click", "comment_card_textarea"), !0
                            }
                        }, T.insertTempComment = (r = d()(regeneratorRuntime.mark((function e() {
                            var t, n, i, a, s, r, d, m, l, c, p, u, h, v, g, f, b = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {};
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (!T.isMakingComment) {
                                            e.next = 2;
                                            break
                                        }
                                        return e.abrupt("return", !1);
                                    case 2:
                                        return T.isMakingComment = !0, t = T.app.data, n = t.selection, i = t.doc, (a = b.range) || (b.bubbleId ? (s = i.commentBubbles.getBubbleById(b.bubbleId)) && (a = {
                                            pos: s.pos,
                                            len: s.len
                                        }) : b.replyId ? (r = i.comments.getCommentByCommentId(b.replyId)) && (a = {
                                            pos: r.pos,
                                            len: r.len
                                        }) : b.replyRcId && (d = i.comments.getCommentByRcId(b.replyRcId)) && (a = {
                                            pos: d.pos,
                                            len: d.len
                                        }), a || (n.selContext.isInComment() ? (a = T.dataHandler.getCurrentCommentRange(), T.app.uilManager.exitCommentBody()) : (a = n.getNormalRange(), (m = T.app.data.doc.commentBubbles.getBubbleByRange(a.pos, a.len)) && m.data && m.data.length > 0 && (a = m.range), 0 !== a.len && T.docUserCommentsHandle.isLineBreak(a.pos + a.len - 1) && a.len--))), l = T.app.data.doc.commentBubbles.getBubbleByRange(a.pos, a.len), T.dataHandler.tempCommentId = y.d, c = !1, p = y.d, u = y.d, h = y.d, l && T.commentVisible && (v = T.app.data.doc.commentBubbles.getBubbleById(l.id)) && (p = v.id, a.pos = v.pos, a.len = v.len), g = T.app.isMultiPageMode && !T.showCRListBesidePage, T.dataHandler.setTempCommentBubble({
                                            bubbleId: p,
                                            rcId: u,
                                            replyId: b.replyId,
                                            replyRcId: b.replyRcId,
                                            range: a,
                                            commentId: h,
                                            isNotifyTempComment: !0
                                        }), g && T.showCRListBesidePage && T.app.workspace.resize(), w.a.dispatchEvent(w.a.comments.ON_INSERT_TEMP_COMMENT), T.getAllDataDraw(), f = !b.replyId && !b.bubbleId, T.setActive({
                                            range: a,
                                            id: p,
                                            focus: !0,
                                            forceUpdate: !0,
                                            cb: function() {
                                                T.makeCurrentCardVisible(f)
                                            }
                                        }), c = !0, T.isMakingComment = !1, e.abrupt("return", c);
                                    case 23:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, o)
                        }))), function() {
                            return r.apply(this, arguments)
                        }), T.commitAndInsertNewTempComment = function() {
                            return T.commitTempComment({
                                resetNow: !1,
                                callback: function(e) {
                                    T.app.editor.closeLastTransact(), V.isIPad && Object(F.f)();
                                    var t = T.app.data.doc.commentBubbles.getBubbleByRange(e.pos, e.len);
                                    t && T.openCommentsModalByRange({
                                        pos: t.range.pos,
                                        len: t.range.len
                                    })
                                }
                            }), !0
                        }, T.insertCommentMethod = function(e, t) {
                            var n = void 0;
                            switch (e) {
                                case "Emoji":
                                    n = T.insertEmojiComment.bind(T, t.detail);
                                    break;
                                case "Modal":
                                default:
                                    n = T.openCommentsModalByRange.bind(T)
                            }
                            if (n) {
                                var i = T.docUserCommentsHandle.getCommentRange(),
                                    a = T.app.data.selection;
                                if (a.begin.position !== a.end.position) n(i);
                                else {
                                    var o = a.end.pos,
                                        s = o.posX,
                                        r = o.posY,
                                        d = T.app.uilManager.hit({
                                            pos: {
                                                x: s + 1,
                                                y: r + 1
                                            }
                                        }),
                                        m = !1;
                                    if (d.catalogInfos) return void n(i);
                                    var l = !1;
                                    if (d && d.position < d.line.range.end - 1) {
                                        try {
                                            l = d.ctrlInfos[0].isDate
                                        } catch (e) {}
                                        l || (m = a.selAlter.extendSelectBlock(d, (function(e) {
                                            e && (T.adjustCommentRange(), i = T.docUserCommentsHandle.getCommentRange(), n(i))
                                        })))
                                    }
                                    if (!1 === m) {
                                        if (a.begin.position === a.begin.pos.line.range.begin && l) return void window.Toast.info(_i18n("", "You are not allowed to insert comments here.", "a18pkj"));
                                        d = T.app.uilManager.hit({
                                            pos: {
                                                x: s - 1,
                                                y: r + 1
                                            }
                                        });
                                        var c = !1;
                                        try {
                                            c = d.ctrlInfos[0].isDate
                                        } catch (e) {}
                                        c ? window.Toast.info(_i18n("", "You are not allowed to insert comments here.", "a18pkj")) : a.selAlter.extendSelectBlock(d, (function() {
                                            T.adjustCommentRange(), i = T.docUserCommentsHandle.getCommentRange(), n(i)
                                        }))
                                    }
                                }
                            }
                        }, T.openCommentsModal = function(e) {
                            T.insertCommentMethod("Modal", e)
                        }, T.insertCommentByEmoji = function(e) {
                            T.insertCommentMethod("Emoji", e)
                        }, T.insertEmojiComment = (m = d()(regeneratorRuntime.mark((function e(t, n) {
                            var i, a, s, r, d;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (i = t.emoji_id, !(a = i && Object(Z.b)(i))) {
                                            e.next = 7;
                                            break
                                        }
                                        return e.next = 5, T.app.servicesLoader.commentsDataManager.addComment(n, a.unicode, null, !0, !1);
                                    case 5:
                                        (s = e.sent) && (T.app.commentShowStatus.commentPanel && T.app.viewUIL.typoUpdate(), r = s.range, (d = T.app.data.doc.commentBubbles.getBubbleByRange(r.pos, r.len)) && (T.app.commentShowStatus.commentBubble ? T.setActive({
                                            id: d.id,
                                            cb: function() {
                                                T.makeCurrentCardVisible(!0, !1)
                                            }
                                        }) : T.app.commentShowStatus.commentPanel && w.a.dispatchEvent(w.a.comments.ACTIVE_COMMENT_PANEL_BUBBLE, {
                                            id: d.id,
                                            goFirst: !0
                                        })));
                                    case 7:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, o)
                        }))), function(e, t) {
                            return m.apply(this, arguments)
                        }), T.mentionInComment = (c = d()(regeneratorRuntime.mark((function e(t) {
                            var n, i, a, s;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (n = t.detail, i = n.rcId, a = n.bubbleId) {
                                            e.next = 3;
                                            break
                                        }
                                        return e.abrupt("return", !1);
                                    case 3:
                                        if (s = T.app.data.doc.commentBubbles.getBubbleById(a), i) {
                                            e.next = 9;
                                            break
                                        }
                                        return e.next = 7, T.insertTempComment({
                                            range: {
                                                pos: s.pos,
                                                len: s.len
                                            }
                                        });
                                    case 7:
                                        return e.next = 9, T.waitTimeout(100);
                                    case 9:
                                        w.a.dispatchEvent(w.a.comments.ON_CLICK_OPEN_AT);
                                    case 10:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, o)
                        }))), function(e) {
                            return c.apply(this, arguments)
                        }), T.showRevisionBubble = function(e) {
                            var t = e.detail.visible;
                            T.revisionVisibleStatus = t && T.isRevisionVisible, T.getAllData(), T.revisionVisibleStatus ? T.setModalPos() : T.doModalToFit()
                        }, T.showRevisionHandle = function(e) {
                            !0 !== e && T.revisionVisibleStatus === T.isRevisionVisible || (T.revisionVisibleStatus = T.isRevisionVisible, T.getCurrentData(), T.isRevisionVisible ? T.setModalPos() : T.doModalToFit())
                        }, T.showCommentsHandle = function(e) {
                            var t = e.detail,
                                n = t.checked,
                                i = t.isTemplate;
                            i && T.templateShowTime > 0 || (i && T.templateShowTime++, T.commentVisible = !!n, T.getAllDataDraw(), T.commentVisible ? T.dataHandler.hasTempComment ? T.doModalToFitOtherBySpecific(T.dataHandler.tempBubbleId) : T.setModalPos() : T.doModalToFit())
                        }, T.diffPages = function(e) {
                            var t = T.app.workspace.config.zoom,
                                n = e;
                            "[object Array]" === window.utils.Lodash.getType(e) && 0 !== e.length || (n = [].concat(s()(T.app.workspace.currentUsedPage)));
                            try {
                                if (t !== T.zoom) return !0;
                                if (n.length !== T.usedPage.length) return !0;
                                for (var i = 0; i < n.length; i++)
                                    if (n[i] !== T.usedPage[i]) return !0;
                                return !1
                            } finally {
                                T.usedPage = n, T.zoom = t
                            }
                        }, T.beforeViewModeChanged = function(e) {
                            T.dataHandler.hasTempComment && T.discardTempComment({
                                isUpdatePosition: !0,
                                isResetElements: !0
                            })
                        }, T.onExitComment = function(e) {
                            T.dataHandler.hasTempComment && T.commitTempComment({
                                isUpdatePosition: !1,
                                resetNow: !0,
                                callback: function(t) {
                                    t || T.discardTempComment(e.detail)
                                }
                            })
                        }, T.onBeforeUnload = function() {
                            T.dataHandler.hasTempComment && T.discardTempComment({
                                isResetContext: !0,
                                isUpdatePosition: !0,
                                isResetElements: !0
                            })
                        }, T.handleUndoRedo = function(e) {
                            var t = T.app.data.selection;
                            switch (!0) {
                                case t.selContext.isInComment() && !T.dataHandler.hasTempComment:
                                    T.restoreTempComment();
                                    break;
                                case t.selContext.isInComment() && T.dataHandler.hasTempComment:
                                    T.switchTempComment();
                                    break;
                                case !t.selContext.isInComment() && T.dataHandler.hasTempComment:
                                    T.discardTempComment({
                                        isResetElements: !0
                                    })
                            }
                        }, T.viewportChange = function() {
                            !T.workspace.unMount && T.isCommentBubbleStatus && (T.update(), T.workspace.resizeIfNecessary(), T.dataHandler.hasTempComment && T.workspace.updateCommentIndicator())
                        }, T.getCurPages = function() {
                            var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : T.workspace.currentUsedPage,
                                t = [].concat(s()(e)),
                                n = Math.min.apply(Math, s()(t));
                            1 === t.length && n > 0 && t.unshift(n - 1);
                            var i = T.dataHandler.dataIdObj[T.dataHandler.currItemId];
                            return i && i.pageIndex && !t.includes(i.pageIndex) && (t.push(i.pageIndex), t.sort((function(e, t) {
                                return e - t
                            }))), t
                        }, T.getCurrentData = function() {
                            var e = T.getCurPages(),
                                t = T.dataHandler.getAllData(e, !T.commentVisible, !T.revisionVisibleStatus);
                            return T.app.appApi.getCommentShowStatus().commentBubble && T.backfillCurr(e), t
                        }, T.getScrollData = function() {
                            var e = T.getCurPages(T.usedPage);
                            T.dataHandler.getAllData(e, !T.commentVisible, !T.revisionVisibleStatus), T.app.appApi.getCommentShowStatus().commentBubble && T.backfillCurr(e), T.update({
                                trigger: "scroll"
                            }), T.doModelToScroll()
                        }, T.getAllData = function() {
                            return T.getCurrentData()
                        }, T.getNextData = function() {
                            if (!(T.usedPageMax <= T.allUsedPageMax)) {
                                for (var e = Math.max(T.usedPageMax, T.allUsedPageMax), t = [], n = T.allUsedPageMax + 1; n <= e; n++) t.push(n);
                                t.length > 0 && (T.allUsedPageMax = e, T.dataHandler.getStepData(t, !T.commentVisible, !T.revisionVisibleStatus), T.doInsertData())
                            }
                        }, T.doInsertData = function() {
                            var e = T.insertStep,
                                t = T.insertTime;
                            return 0 === T.dataHandler.waitInsertData.length ? (T.dataHandler.setCardVisible(), T.dataHandler.currItemId ? T.doModalByIndex("point") : T.doModalToFit(), void T.update()) : new Promise((function(n) {
                                T.dataHandler.waitInsertData.length < 200 && (e = T.hsInsertStep, t = T.hsInsertTime);
                                var i = T.dataHandler.waitInsertData.splice(0, e);
                                i.length > 0 && (T.dataHandler.data = T.dataHandler.data.concat(i), T.update(), T.waitTimeout(t, n))
                            })).then((function() {
                                T.dataHandler.currItemId ? T.doModalByIndex("point") : T.doModalToFit(), T.doInsertData()
                            }))
                        }, T.getAllDataDraw = function() {
                            var e = T.getCurrentData();
                            return T.renderHandler.drawComment(), e
                        }, T.beforeModifyComment = function(e) {
                            var t = e.detail.bubbleId,
                                n = T.dataHandler,
                                i = n.hasTempComment,
                                a = n.tempBubbleId;
                            i && t === a && T.commitTempComment({
                                callback: function(e) {
                                    e || T.discardTempComment({
                                        isResetElements: !0,
                                        isUpdatePosition: !0
                                    })
                                }
                            }), T.getAllData(), T.update()
                        }, T.insertComment = (p = d()(regeneratorRuntime.mark((function e(t) {
                            var n, i, a, s, r, d, m;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (T.app.commentsDataManager.onInsertComment(), !t.comments) {
                                            e.next = 47;
                                            break
                                        }
                                        if (n = T.dataHandler.currItemId === t.comments.id && T.dataHandler.isCurrItemExist(), Object(re.g)("isExist_" + T.dataHandler.currItemId, !0, re.a.NECESSARY), T.getAllDataDraw(), i = t.woUserId, a = T.renderHandler.cooperInfo.coopInfos, s = a.find((function(e) {
                                                return e.tagid === i
                                            })), !(a.length > 1 && s && T.app.info && T.app.info.userid && s.userid !== T.app.info.userid)) {
                                            e.next = 15;
                                            break
                                        }
                                        return T.update(), e.next = 12, T.waitTimeout();
                                    case 12:
                                        return T.doModalToFitOtherBySpecific(t.comments.id), sessionStorage.getItem("isExist_" + T.dataHandler.currItemId) && sessionStorage.removeItem("isExist_" + T.dataHandler.currItemId), e.abrupt("return");
                                    case 15:
                                        if (!n) {
                                            e.next = 25;
                                            break
                                        }
                                        return T.update(), e.next = 19, T.waitTimeout();
                                    case 19:
                                        return T.doModalToFitOtherBySpecific(t.comments.id), e.next = 22, T.waitTimeout();
                                    case 22:
                                        sessionStorage.getItem("isExist_" + T.dataHandler.currItemId) && sessionStorage.removeItem("isExist_" + T.dataHandler.currItemId), e.next = 44;
                                        break;
                                    case 25:
                                        if (r = t.comments.id, T.dataHandler.hasTempComment && T.dataHandler.tempTrueBubbleId === r && (r = T.dataHandler.tempBubbleId), d = T.dataHandler.dataIdObj[r], !r || !d) {
                                            e.next = 40;
                                            break
                                        }
                                        if (!T.dataHandler.hasTempComment || T.dataHandler.tempBubbleId !== r) {
                                            e.next = 34;
                                            break
                                        }
                                        m = T.dataHandler.dataIdObj[r], T.activeRender({
                                            data: m,
                                            id: r,
                                            range: {
                                                pos: t.pos,
                                                len: t.len
                                            },
                                            focus: !0,
                                            cb: null,
                                            type: null,
                                            forceUpdate: !1,
                                            useTrans: !0
                                        }), e.next = 38;
                                        break;
                                    case 34:
                                        return T.update(), e.next = 37, T.waitTimeout();
                                    case 37:
                                        T.doModalToFit();
                                    case 38:
                                        e.next = 44;
                                        break;
                                    case 40:
                                        return T.update(), e.next = 43, T.waitTimeout();
                                    case 43:
                                        T.doModalToFit();
                                    case 44:
                                        T.commentTip.visible || T.app.appApi.showComments({
                                            checked: !0,
                                            stored: !1
                                        }), e.next = 52;
                                        break;
                                    case 47:
                                        return T.disableScrollFetch = !0, T.update(), e.next = 51, T.waitTimeout();
                                    case 51:
                                        T.doModalToFitOther();
                                    case 52:
                                        w.a.dispatchEvent(w.a.comments.AFTER_COMMENT_INSERTED);
                                    case 53:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, o)
                        }))), function(e) {
                            return p.apply(this, arguments)
                        }), T.changeText = function(e) {
                            if (T.app.commentShowStatus.commentPanel) w.a.dispatchEvent(w.a.comments.DRAW_CONTENT_BY_COMMENT, {});
                            else {
                                var t = T.judgeHasNewRevision(e),
                                    n = t.rc,
                                    i = t.hasNew;
                                T.getAllDataDraw(), e.type !== y.c.insertComment && T.judgeFitOrOther(), T.debounceUpdateText(e, n, i)
                            }
                        }, T.editCommentBody = function(e) {
                            if (T.dataHandler.hasTempComment && (T.getAllDataDraw(), T.update(), e.type === y.c.insertCommentText)) {
                                var t = T.dataHandler,
                                    n = t.tempBubbleId,
                                    i = t.tempRcId,
                                    a = t.dataIdObj[n],
                                    o = [].concat(s()(a ? a.data.map((function(e) {
                                        return e.rc_id
                                    })) : [i]));
                                T.app.data.selection.activeCommentPara([], o)
                            }
                        }, T.debounceUpdateText = (u = d()(regeneratorRuntime.mark((function e(t, n, i) {
                            var a, s;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return T.update(), e.next = 3, T.waitTimeout();
                                    case 3:
                                        if (t.type !== y.c.setProp && t.type !== y.c.delInsSame) {
                                            e.next = 17;
                                            break
                                        }
                                        if (!n) {
                                            e.next = 15;
                                            break
                                        }
                                        if (n.type !== y.a.comments) {
                                            e.next = 9;
                                            break
                                        }
                                        T.dataHandler.currItemId === n.id && T.activeRender({
                                            range: n.range,
                                            id: n.id,
                                            focus: !1,
                                            data: n,
                                            cb: null,
                                            type: "point"
                                        }), e.next = 15;
                                        break;
                                    case 9:
                                        if (!(n.data.length > 0)) {
                                            e.next = 15;
                                            break
                                        }
                                        return a = void 0, s = void 0, n.data.forEach((function(e, t) {
                                            var n = e,
                                                i = n.range || {
                                                    pos: n.pos,
                                                    len: n.len
                                                };
                                            if (0 == t) s = i, a = t;
                                            else {
                                                var o = n.range || {
                                                    pos: n.pos,
                                                    len: n.len
                                                };
                                                o.pos === s.pos ? o.len <= s.len && (s = o, a = t) : (s = o, a = t)
                                            }
                                        })), T.selectionCache = s, T.activeRender({
                                            range: s,
                                            id: n.data[a].rc_id,
                                            focus: !1,
                                            data: n.data[a],
                                            cb: null,
                                            type: "point",
                                            forceUpdate: i
                                        }), e.abrupt("return");
                                    case 15:
                                        e.next = 21;
                                        break;
                                    case 17:
                                        if (!T.dataHandler.currItemId) {
                                            e.next = 21;
                                            break
                                        }
                                        return T.dataHandler.ModifyModalToFit(), T.update(), e.abrupt("return");
                                    case 21:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, o)
                        }))), function(e, t, n) {
                            return u.apply(this, arguments)
                        }), T.deleteComment = (v = d()(regeneratorRuntime.mark((function e(t) {
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (T.app.commentsDataManager.onDeleteComment(), T.getAllDataDraw(), T.update(), !(t.comments && t.comments.data && t.comments.data.length > 0)) {
                                            e.next = 11;
                                            break
                                        }
                                        return T.resetTempCommentWhenDeleted(!1), T.update(), e.next = 8, T.waitTimeout();
                                    case 8:
                                        T.doModalToFitOther(), e.next = 17;
                                        break;
                                    case 11:
                                        return T.resetTempCommentWhenDeleted(!0), T.dataHandler.tempBubbleId && T.dataHandler.setModalVisibleById(T.dataHandler.tempBubbleId), T.update(), e.next = 16, T.waitTimeout();
                                    case 16:
                                        T.doModalToFitOther();
                                    case 17:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, o)
                        }))), function(e) {
                            return v.apply(this, arguments)
                        }), T.setActive = (g = d()(regeneratorRuntime.mark((function e(t) {
                            var n, i, a, s, r;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (n = t.id, i = t.focus, a = t.cb, s = t.useTrans, r = t.forceUpdate, n) {
                                            e.next = 4;
                                            break
                                        }
                                        return console.log("id incorrect"), e.abrupt("return", !1);
                                    case 4:
                                        if (i && V.isIPad && Object(F.f)(), T.dataHandler.currItemId === n && !r) {
                                            e.next = 14;
                                            break
                                        }
                                        return T.dataHandler.setModalVisibleById(n), T.update(), T.dataHandler.currItemId !== y.d && T.dataHandler.deleteCommentGroupById(y.d, void 0, !1, !0), e.next = 11, T.waitTimeout();
                                    case 11:
                                        T.dataHandler.ModifyModalToFitPart(n, !1, !1, !0), T.update(), a && a.call(T);
                                    case 14:
                                        if (!i) {
                                            e.next = 24;
                                            break
                                        }
                                        if (!s) {
                                            e.next = 18;
                                            break
                                        }
                                        e.next = 21;
                                        break;
                                    case 18:
                                        return e.next = 20, T.waitTimeout(200);
                                    case 20:
                                        T.update();
                                    case 21:
                                        T.disableScrollFetch = !0, T.app.workspace.makesureCursorVisible(!0, !1, se.a.CENTER), T.app.workspace.resizeIfNecessary({});
                                    case 24:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, o)
                        }))), function(e) {
                            return g.apply(this, arguments)
                        }), T.onActive = function(e, t, n) {
                            if (t !== y.d) {
                                var i = T.dataHandler.tempCommentId;
                                if (t === T.dataHandler.tempBubbleId)
                                    if (n.data.find((function(t) {
                                            return t.comment_id === i && Object(X.k)({
                                                pos: t.pos,
                                                len: t.len
                                            }, e)
                                        }))) return;
                                var a = n.type === y.a.comments;
                                if (T.dataHandler.hasTempComment && T.commitTempComment({
                                        isUpdatePosition: !1,
                                        callback: function(e) {
                                            e || T.discardTempComment({
                                                isResetElements: !0
                                            })
                                        }
                                    }), T.onActiveRenderAndSetPos(e, t, n), T.selectionCache = e, !a) {
                                    void 0 !== e.idx && e.docType !== y.b.main && T.app.data.selection.selContext.setHeaderfooterLayoutIndex(e.idx);
                                    var o = e.pos,
                                        s = e.len,
                                        r = new oe.a(T.app.data.selection, {
                                            begin: o,
                                            end: o + s
                                        }),
                                        d = r.begin && r.begin.position,
                                        m = o + s;
                                    "number" == typeof d && d !== o && (m = o), T.app.data.selection.setPosition(o, m, {
                                        updateOnly: V.isPad
                                    }), T.renderHandler.inactiveCommentPara()
                                }
                                window.collection("commandbar", "click", a ? "comment_card" : "review_card")
                            }
                        }, T.onDidMount = function() {
                            T.didMount = !0;
                            var e = T.handleBookmark();
                            e ? T.setActive({
                                id: e
                            }) : T.setModalPos(), T.firstLocatePos = T.getFirstLocatePos(), T.showRevisionHandle(!0)
                        }, T.onClose = function(e) {
                            if (T.isCommentBubbleStatus && T.dataHandler.currItemId) {
                                if (T.dataHandler.hasTempComment)
                                    if (e && !T.isReEditComment) {
                                        var t = T.app.editor.cmdExecutor.getCurrentLocalCommand();
                                        if (t && "insertComment" !== t.name) return;
                                        var n = T.dataHandler.dataIdObj[y.d];
                                        n && n.data && 1 === n.data.length ? T.dataHandler.ModifyModalToFitPart(T.dataHandler.tempBubbleId, !0, !1) : T.setModalLandscape(!1), T.discardTempComment({
                                            isForce: !0,
                                            isResetContext: !0,
                                            isResetElements: !0,
                                            isUpdatePosition: !0
                                        })
                                    } else T.commitTempComment({
                                        callback: function(e) {
                                            e ? T.setModalLandscape(!1) : T.discardTempComment({
                                                isResetElements: !0,
                                                isUpdatePosition: !0
                                            })
                                        }
                                    });
                                else {
                                    var i = T.app.data.selection.selContext;
                                    i.isInComment() && T.resetCommentSelection({
                                        comment_id: i.commentId
                                    }), T.setModalLandscape(!1)
                                }
                                T.app.uilManager.uiHandler.handleFocusEvent(!0), T.app.workspace.resizeIfNecessary(), T.renderHandler.inactiveCommentPara(), T.renderHandler.outCommentPara(), T.selectionCache = {}, w.a.dispatchEvent(w.a.revision.ON_REVISION_FILTER_ACTIVE_CHANGE)
                            }
                        }, T.onEditItem = function(e) {
                            var t = T.app.data.doc.comments.getCommentByCommentId(e.comment_id);
                            if (t) {
                                T.dataHandler.hasTempComment && T.discardTempComment({
                                    isResetContext: !0,
                                    bSendSelectionBack: !1
                                });
                                var n = t.body.pos + t.body.len - 1;
                                T.app.data.selection.setPosition(n, n, {
                                    isSend: !0
                                }), T.dataHandler.setEditingCommentId(t.comment_id), T.restoreTempComment(), T.app.data.selection.setPosition(t.pos, t.pos + t.len)
                            }
                        }, T.onDeleteItem = (f = d()(regeneratorRuntime.mark((function e(t) {
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (t) {
                                            e.next = 3;
                                            break
                                        }
                                        return console.warn("wrong comment"), e.abrupt("return");
                                    case 3:
                                        T.dataHandler.hasTempComment ? T.commitOrDiscardComment() : T.app.data.selection.selContext.isInComment() && T.resetCommentSelection(t), t.comment_id ? T.app.services.userCommentsManager.docUserCommentsHandle.removeCommentById(t.comment_id) : T.app.services.userCommentsManager.docUserCommentsHandle.removeCommentByLocalId(t.rc_id);
                                    case 5:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, o)
                        }))), function(e) {
                            return f.apply(this, arguments)
                        }), T.onHover = function(e, t, n) {
                            n === y.a.comments && T.renderHandler.hoverCommentPara({
                                detail: {
                                    range: e,
                                    comments: t,
                                    isPara: !0
                                }
                            }), n === y.a.revision && T.revisionLinesManager.toggleHighlightLine(t, !0)
                        }, T.onLeave = function(e, t, n) {
                            n === y.a.comments && T.renderHandler.outCommentPara(), n === y.a.revision && T.revisionLinesManager.toggleHighlightLine(t, !1)
                        }, T.handleGetOnline = function(e) {
                            var t = e.detail,
                                n = t.modal_id,
                                i = t.comment;
                            T.waitGetComments.push(i), T.waitRefreshModal.push(n), T.debounceGetOnline()
                        }, T.doGetOnline = d()(regeneratorRuntime.mark((function e() {
                            var t, n;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return t = T.waitGetComments, T.waitGetComments = [], e.next = 4, T.app.servicesLoader.commentsDataManager.getComments(t);
                                    case 4:
                                        n = T.waitRefreshModal, T.waitRefreshModal = [], w.a.dispatchEvent(w.a.comments.GET_ONLINE_COMMENTS_END, {
                                            ids: Array.from(new Set(n))
                                        }), T.renderHandler.drawComment();
                                    case 8:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, o)
                        }))), T.setModalPos = (b = d()(regeneratorRuntime.mark((function e(t) {
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return T.dataHandler.setModalVisibleById(t && t.id), T.update(t), e.next = 4, T.waitTimeout();
                                    case 4:
                                        T.doModalToFit(t);
                                    case 5:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, o)
                        }))), function(e) {
                            return b.apply(this, arguments)
                        }), T.setModalLandscape = (C = d()(regeneratorRuntime.mark((function e(t) {
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return T.dataHandler.setModalVisibleById(), T.update(), e.next = 4, T.waitTimeout();
                                    case 4:
                                        T.doModalToFit();
                                    case 5:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, o)
                        }))), function(e) {
                            return C.apply(this, arguments)
                        }), T.doModelToScroll = function() {
                            T.doModalToFit()
                        }, T.doModalToFit = function(e) {
                            T.dataHandler.ModifyModalToFit(), T.update(e)
                        }, T.doModalByIndex = function(e, t, n, i) {
                            T.dataHandler.ModifyModalByIndex(e, n, i), T.update(t)
                        }, T.doModalToFitOther = function() {
                            T.dataHandler.ModifyOtherModalToFit(), T.update()
                        }, T.doModalToFitOtherBySpecific = function(e) {
                            T.dataHandler.ModifyModalToFitPart(e, !1, !1, !0), T.update()
                        }, T.refresh = (I = d()(regeneratorRuntime.mark((function e(t) {
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if ("resize" === t ? T.commentTip.resize() : "scale" === t && T.app.isMultiPageMode && T.commentTip.updateAddPos(), T.isCommentBubbleStatus) {
                                            e.next = 3;
                                            break
                                        }
                                        return e.abrupt("return");
                                    case 3:
                                        if (0 !== T.dataHandler.getData().length && T.didMount) {
                                            e.next = 5;
                                            break
                                        }
                                        return e.abrupt("return", !1);
                                    case 5:
                                        "resize" === t ? (T.height = document.getElementById("workspace").offsetHeight, T.getAllDataDraw(), T.dataHandler.currItemId && T.dataHandler.getVisibleData().find((function(e) {
                                            return e.id === T.dataHandler.currItemId
                                        })) ? T.doModalToFitOtherBySpecific(T.dataHandler.currItemId) : T.doModalToFit()) : "scale" === t ? (requestAnimationFrame((function() {
                                            T.openModalByRange(T.app.data.selection.getNormalRange())
                                        })), T.app.isMultiPageMode && T.dataHandler.scrollTop.forEach((function(e, t) {
                                            e && w.a.dispatchEvent(w.a.comments.CR_PAGE_SCROLL, {
                                                pageIndex: t,
                                                scrollTop: e * T.workspace.config.zoom / T.workspace.config.preZoom
                                            })
                                        }))) : (T.dataHandler.setModalVisibleById(null), T.setModalPos());
                                    case 6:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, o)
                        }))), function(e) {
                            return I.apply(this, arguments)
                        }), T.locateCommentContent = function(e) {
                            var t = e.detail,
                                n = t.range,
                                i = t.bubbleId;
                            T.setActive({
                                range: n,
                                id: i,
                                cb: function() {
                                    T.makeCurrentCardVisible(!1, !1)
                                }
                            })
                        }, T.onActiveEvent = function(e) {
                            var t = e.detail,
                                n = t.range,
                                i = t.id,
                                a = t.data;
                            T.onActive(n, i, a)
                        }, T.onAddItemEvent = (E = d()(regeneratorRuntime.mark((function e(t) {
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.next = 2, T.insertTempComment(t.detail.params);
                                    case 2:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, o)
                        }))), function(e) {
                            return E.apply(this, arguments)
                        }), T.onEditItemEvent = function(e) {
                            T.onEditItem(e.detail.params)
                        }, T.onDeleteItemEvent = (_ = d()(regeneratorRuntime.mark((function e(t) {
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.next = 2, T.onDeleteItem(t.detail.params);
                                    case 2:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, o)
                        }))), function(e) {
                            return _.apply(this, arguments)
                        }), T.onDeleteItemsEvent = function(e) {
                            var t = e && e.detail && e.detail.comments;
                            t && (T.dataHandler.hasTempComment && T.discardTempComment(), T.app.services.userCommentsManager.docUserCommentsHandle.removeComments(t))
                        }, T.onReplyItemEvent = function(e) {
                            var t = e.detail.params,
                                n = t.replyId,
                                i = t.replyRcId;
                            if (void 0 !== n) {
                                if (T.dataHandler.tempReplyId === n && !T.dataHandler.reEditCommentId) return T.workspace.updateCommentIndicator({
                                    isEditable: !0,
                                    scrollToView: !0
                                }), void setTimeout((function() {
                                    return T.workspace.locateTimeoutID && clearTimeout(T.workspace.locateTimeoutID)
                                }));
                                T.dataHandler.hasTempComment && T.discardTempComment(), V.isIPad && Object(F.f)()
                            }
                            T.insertTempComment({
                                replyId: n,
                                replyRcId: i
                            })
                        }, T.onCancelReplyItemEvent = function(e) {
                            T.discardTempComment({
                                isForce: !0,
                                isUpdatePosition: !0
                            })
                        }, T.onHoverEvent = function(e) {
                            var t = e.detail,
                                n = t.range,
                                i = t.data,
                                a = t.type;
                            T.onHover(n, i, a)
                        }, T.onLeaveEvent = function(e) {
                            var t = e.detail,
                                n = t.pos,
                                i = t.data,
                                a = t.type;
                            T.onLeave(n, i, a)
                        }, T.onCloseEvent = function(e) {
                            T.onClose(e.detail.isDiscardComment)
                        }, T.onDidMountEvent = function() {
                            T.onDidMount()
                        }, T.update = function() {
                            var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {};
                            if (!T.workspace.unMount) {
                                var t = T.dataHandler.getViewData(!0),
                                    n = t.data,
                                    i = t.tops,
                                    a = t.ranges,
                                    o = t.length;
                                "boolean" != typeof e.alwaysDisplayCrList && (e.alwaysDisplayCrList = T.app.isMultiPageMode && T.showCRListBesidePage), T.renderHandler.render({
                                    tops: i,
                                    ranges: a,
                                    data: n,
                                    length: o,
                                    currId: T.dataHandler.currItemId,
                                    replyId: T.dataHandler.tempReplyId,
                                    replyRcId: T.dataHandler.tempReplyRcId,
                                    forceUpdate: e.forceUpdateCR || !1,
                                    alwaysDisplayCrList: e.alwaysDisplayCrList
                                }), T.revisionLinesManager.render(t, !(e && "scroll" === e.trigger))
                            }
                        }, T.handleRevisionFilterParamsChange = function(e) {
                            T.revisionFilterParams = e.detail, T.getScrollData(), window.APP.workspace.refreshForcedly()
                        }, T.checkAndAdjustBubblePosition = function(e) {
                            var t = !1;
                            if (!e || !e.position) return t;
                            var n = T.app.isWebMode() ? 0 : e.pageIndex,
                                i = T.dataHandler.scrollTop[n] || 0,
                                a = e.position.top - i,
                                o = T.getPageRect(n),
                                s = T.dataHandler.getHeight(e.id);
                            if (!o) return t;
                            if (!(t = a >= o.top && a + s < o.height + o.top)) return t;
                            var r = T.app.appApi,
                                d = r.isKeyboardActive,
                                m = r.keyboardHeight,
                                l = T.app.workspace.element.cacheDOMAttr,
                                c = l.clientHeight,
                                p = l.scrollTop,
                                u = p + c - (d ? m : 0),
                                h = 0;
                            return a < p ? h += p - a : a + s >= u && (h -= s), {
                                isVisible: t = a >= p && a + s < u,
                                diffY: a - p + h
                            }
                        }, T.calculateScrollTop = function(e) {
                            var t = window.APP.restrictEditHandler.isInFormProtectMode ? T.dataHandler.getPosByRange(e.range) : T.dataHandler.getPosBySelection(),
                                n = T.app.isWebMode(),
                                i = n ? 0 : e.pageIndex,
                                a = T.dataHandler.getHeight(e.id),
                                o = void 0,
                                s = e.position.top - t;
                            (n || (o = T.getPageRect(i)), o && t > o.top + o.height) && (s = e.position.top - o.top + a - o.height);
                            return {
                                pageIndex: i,
                                srcollTop: s
                            }
                        }, T.getPageRect = function(e) {
                            var t = T.app.workspace.canvasHandler;
                            if (T.app.isWebMode()) return t.rect;
                            var n = t.getPageInfo(e);
                            return n ? n.getBoundRect() : null
                        }, T.scaleContainer = a, T.debounceUpdateText = window.utils.Lodash.debounce(T.debounceUpdateText, 150), T.refresh = window.utils.Lodash.debounce(T.refresh, 100), T.debounceGetOnline = window.utils.Lodash.debounce(T.doGetOnline, 100), T.debounceModifyModalToFit = window.utils.Lodash.debounce(T.doModalToFit, 100), T.debounceModifyModalByIndex = window.utils.Lodash.debounce(T.doModalByIndex, 100), T.debounceViewportChange = window.utils.Lodash.debounce(T.viewportChange, 100), T.debounceShowCommentsHandle = window.utils.Lodash.debounce(T.showCommentsHandle, 100), T.onScroll = K()(T.onScrollSlide, 100, {
                            leading: !0,
                            trailing: !0
                        }), T.onScrollVisible = window.utils.Lodash.throttle(T.onScrollVisible, 100), T.updateLayout = window.utils.Lodash.debounce(T.updateLayout.bind(T), 300), T.debounceMakeCurrentCardVisible = window.utils.Lodash.debounce(T.makeCurrentCardVisible.bind(T), 150), T.updateLayoutFrame = null, T.commentTip = new z(e, n, a), T.dataHandler = new S(e, n, T), T.commentComponentManager = new Y, T.selectionCache = {}, T.didMount = !1, T.waitGetComments = [], T.waitRefreshModal = [], T.usedPageMax = 0, T.allUsedPageMax = 0, T.bookmarkInfo = T.app.initializedBookmarkInfo, T.templateShowTime = 0, T.currentActiveCommentRange = null, T.init(), T.height = T.app.workspace.element.cacheDOMAttr.offsetHeight, T.scrollTop = 0, T.firstLocatePos = 0, T.usedPage = [], T.zoom = T.app.workspace.config.zoom, T.revisionVisibleStatus = !1, T.insertStep = 10, T.insertTime = 50, T.hsInsertStep = 20, T.hsInsertTime = 30, T.revisionLinesManager = new ie(n, i, T, T.dataHandler), T.revisionFilterParams = {}, T.onWebModeScroll = {
                            isScroll: !1,
                            dataId: null
                        }, T
                    }
                    var n, i, o;
                    return b()(t, e), p()(t, [{
                        key: "bindFixedEvents",
                        value: function() {
                            this.isBindFixedEvents || (this.isBindFixedEvents = !0, window.addEventListener(w.a.comments.ON_COMMENT_SHOW_STATUS_UPDATE, this.onCommentShowStatusUpdate), window.addEventListener(w.a.comments.SHOW_COMMENTS, this.debounceShowCommentsHandle), window.addEventListener(w.a.comments.ON_DID_MOUNT, this.onDidMountEvent), window.addEventListener(w.a.revision.ENABLE_REVISION, this.trackRevisionHandle), window.addEventListener(w.a.revision.REVISION_SETTINGS_CHANGE, this.showRevisionHandle), window.addEventListener(w.a.names.DOC_COOPERATION_MODE_TOGGLED, this.showRevisionHandle), window.addEventListener(w.a.revision.REVISION_ACCEPTREFUSE, this.revisionAcceptRefuse), window.addEventListener(w.a.revision.SHOW_REVISION_BUBBLE, this.showRevisionBubble), window.addEventListener(w.a.comments.INSERT_EMOJI_COMMENT_BY_BTN, this.insertCommentByEmoji), window.addEventListener(w.a.comments.ON_DELETE_ITEMS, this.onDeleteItemsEvent), window.addEventListener(w.a.comments.GET_ONLINE_AUDIT_COMMENTS, this.updateCommentStatus), window.addEventListener(w.a.revision.ON_REVISION_FILTER_PARAMS_CHANGE, this.handleRevisionFilterParamsChange))
                        }
                    }, {
                        key: "bindDynamicEvents",
                        value: function() {
                            this.isBindDynamicEvents || (this.isBindDynamicEvents = !0, this.app.data.doc.attachObserver(this), this.app.data.doc.reviewMgr.attachObserver(this), window.addEventListener(w.a.comments.ACTIVE_COMMENT_BY_RANGE, this.activeCommentByRange), window.addEventListener(w.a.comments.INACTIVE_COMMENT, this.inactiveComment), window.addEventListener(w.a.comments.ON_ADD_ITEM_BY_BTN, this.openCommentsModal), window.addEventListener(w.a.comments.GET_ONLINE_COMMENTS, this.handleGetOnline), window.addEventListener(w.a.comments.ON_ACTIVE, this.onActiveEvent), window.addEventListener(w.a.comments.ON_ADD_ITEM_BY_MODAL, this.onAddItemEvent), window.addEventListener(w.a.comments.ON_EDIT_ITEM, this.onEditItemEvent), window.addEventListener(w.a.comments.ON_DELETE_ITEM, this.onDeleteItemEvent), window.addEventListener(w.a.comments.ON_REPLY_ITEM, this.onReplyItemEvent), window.addEventListener(w.a.comments.ON_CANCEL_REPLY_ITEM, this.onCancelReplyItemEvent), window.addEventListener(w.a.comments.ON_HOVER, this.onHoverEvent), window.addEventListener(w.a.comments.ON_LEAVE, this.onLeaveEvent), window.addEventListener(w.a.comments.ON_CLOSE, this.onCloseEvent), window.addEventListener(w.a.view.BEFORE_VIEW_MODE_CHANGED, this.beforeViewModeChanged), window.addEventListener(w.a.comments.ON_EXIT_COMMENT_BODY, this.onExitComment), window.addEventListener(w.a.comments.COMMIT_AND_INSERT_NEW_COMMENT, this.commitAndInsertNewTempComment), window.addEventListener(w.a.restrictEdit.ON_RESTRICT_STATE_CHANGE, this.handleRestrictEditModeChange), window.addEventListener(w.a.names.DOC_UNDO_REDO, this.handleUndoRedo), window.addEventListener(w.a.comments.MENTION_IN_COMMENT, this.mentionInComment), window.addEventListener(w.a.comments.BEFORE_MODIFY_COMMENT, this.beforeModifyComment), window.addEventListener(I.default.names.ON_BEFORE_UNLOAD, this.onBeforeUnload), window.addEventListener(w.a.comments.COMMENT_UPDATE_LAYOUT, this.updateLayout), window.addEventListener(w.a.comments.SCROLL_FIND_COMMENT, this.locateCommentContent), window.addEventListener(w.a.comments.RICHTEXT_INPUT_CHANGE, this.debounceMakeCurrentCardVisible))
                        }
                    }, {
                        key: "bindEvents",
                        value: function() {
                            this.bindFixedEvents(), this.app.commentShowStatus.commentBubble && this.bindDynamicEvents()
                        }
                    }, {
                        key: "unbindFixedEvents",
                        value: function() {
                            this.isBindFixedEvents && (this.isBindFixedEvents = !1, window.removeEventListener(w.a.comments.ON_COMMENT_SHOW_STATUS_UPDATE, this.onCommentShowStatusUpdate), window.removeEventListener(w.a.comments.SHOW_COMMENTS, this.debounceShowCommentsHandle), window.removeEventListener(w.a.comments.ON_DID_MOUNT, this.onDidMountEvent), window.removeEventListener(w.a.revision.ENABLE_REVISION, this.trackRevisionHandle), window.removeEventListener(w.a.revision.REVISION_SETTINGS_CHANGE, this.showRevisionHandle), window.removeEventListener(w.a.names.DOC_COOPERATION_MODE_TOGGLED, this.showRevisionHandle), window.removeEventListener(w.a.revision.REVISION_ACCEPTREFUSE, this.revisionAcceptRefuse), window.removeEventListener(w.a.revision.SHOW_REVISION_BUBBLE, this.showRevisionBubble), window.removeEventListener(w.a.comments.INSERT_EMOJI_COMMENT_BY_BTN, this.insertCommentByEmoji), window.removeEventListener(w.a.comments.ON_DELETE_ITEMS, this.onDeleteItemsEvent), window.removeEventListener(w.a.comments.GET_ONLINE_AUDIT_COMMENTS, this.updateCommentStatus), window.removeEventListener(w.a.revision.ON_REVISION_FILTER_PARAMS_CHANGE, this.handleRevisionFilterParamsChange))
                        }
                    }, {
                        key: "unbindDynamicEvents",
                        value: function() {
                            this.isBindDynamicEvents && (this.isBindDynamicEvents = !1, this.app.data.doc.detachObserver(this), this.app.data.doc.reviewMgr.detachObserver(this), window.removeEventListener(w.a.comments.ACTIVE_COMMENT_BY_RANGE, this.activeCommentByRange), window.removeEventListener(w.a.comments.INACTIVE_COMMENT, this.inactiveComment), window.removeEventListener(w.a.comments.ON_ADD_ITEM_BY_BTN, this.openCommentsModal), window.removeEventListener(w.a.comments.GET_ONLINE_COMMENTS, this.handleGetOnline), window.removeEventListener(w.a.comments.ON_ACTIVE, this.onActiveEvent), window.removeEventListener(w.a.comments.ON_ADD_ITEM_BY_MODAL, this.onAddItemEvent), window.removeEventListener(w.a.comments.ON_EDIT_ITEM, this.onEditItemEvent), window.removeEventListener(w.a.comments.ON_DELETE_ITEM, this.onDeleteItemEvent), window.removeEventListener(w.a.comments.ON_REPLY_ITEM, this.onReplyItemEvent), window.removeEventListener(w.a.comments.ON_CANCEL_REPLY_ITEM, this.onCancelReplyItemEvent), window.removeEventListener(w.a.comments.ON_HOVER, this.onHoverEvent), window.removeEventListener(w.a.comments.ON_LEAVE, this.onLeaveEvent), window.removeEventListener(w.a.comments.ON_CLOSE, this.onCloseEvent), window.removeEventListener(w.a.view.BEFORE_VIEW_MODE_CHANGED, this.beforeViewModeChanged), window.removeEventListener(w.a.comments.ON_EXIT_COMMENT_BODY, this.onExitComment), window.removeEventListener(w.a.comments.COMMIT_AND_INSERT_NEW_COMMENT, this.commitAndInsertNewTempComment), window.removeEventListener(w.a.restrictEdit.ON_RESTRICT_STATE_CHANGE, this.handleRestrictEditModeChange), window.removeEventListener(w.a.names.DOC_UNDO_REDO, this.handleUndoRedo), window.removeEventListener(w.a.comments.MENTION_IN_COMMENT, this.mentionInComment), window.removeEventListener(w.a.comments.BEFORE_MODIFY_COMMENT, this.beforeModifyComment), window.removeEventListener(I.default.names.ON_BEFORE_UNLOAD, this.onBeforeUnload), window.removeEventListener(w.a.comments.COMMENT_UPDATE_LAYOUT, this.updateLayout), window.removeEventListener(w.a.comments.SCROLL_FIND_COMMENT, this.locateCommentContent), window.removeEventListener(w.a.comments.RICHTEXT_INPUT_CHANGE, this.debounceMakeCurrentCardVisible))
                        }
                    }, {
                        key: "unbindEvents",
                        value: function() {
                            this.unbindFixedEvents(), this.app.commentShowStatus.commentBubble && this.unbindDynamicEvents()
                        }
                    }, {
                        key: "clearAll",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "clearAll", this).call(this), this.disableScrollFetch = !0, this.commentTip.clearAll(), this.updateLayoutFrame && cancelAnimationFrame(this.updateLayoutFrame), this.revisionLinesManager.clearAll()
                        }
                    }, {
                        key: "adjustCommentPosOnInsertText",
                        value: function(e, t, n) {
                            return t <= e ? e + n.length : e
                        }
                    }, {
                        key: "onInsertText",
                        value: function(e, t, n, i) {
                            if (e === this.app.data.doc) {
                                var a = this.app.data.selection.selContext;
                                a.isInComment() && !isNaN(a.commentPos) && (a.commentPos = this.adjustCommentPosOnInsertText(a.commentPos, t, n))
                            }
                        }
                    }, {
                        key: "adjustCommentPosOnDeleteText",
                        value: function(e, t, n) {
                            var i = t + n.length;
                            return i <= e ? e - n.length : t < e && i > e ? t : e
                        }
                    }, {
                        key: "onDeleteText",
                        value: function(e, t, n, i) {
                            if (e === this.app.data.doc) {
                                var a = this.app.data.selection.selContext;
                                a.isInComment() && !isNaN(a.commentPos) && (a.commentPos = this.adjustCommentPosOnDeleteText(a.commentPos, t, n))
                            }
                        }
                    }, {
                        key: "onInput",
                        value: (o = d()(regeneratorRuntime.mark((function e() {
                            var t, n;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (!this.dataHandler.hasTempComment || !this.dataHandler.isNotifyTempComment) {
                                            e.next = 13;
                                            break
                                        }
                                        if (!this.tempCommentCommitPromise) {
                                            e.next = 5;
                                            break
                                        }
                                        return e.next = 4, this.tempCommentCommitPromise;
                                    case 4:
                                        return e.abrupt("return", !1);
                                    case 5:
                                        return t = this.dataHandler.tempRcId, n = this.app.data.doc.comments.getCommentByRcId(t) || {}, this.tempCommentCommitPromise = this.app.servicesLoader.commentsDataManager.commitComment(n), e.next = 10, this.tempCommentCommitPromise;
                                    case 10:
                                        return this.tempCommentCommitPromise = null, this.dataHandler.isNotifyTempComment = !1, e.abrupt("return", !1);
                                    case 13:
                                        return e.abrupt("return", !0);
                                    case 14:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function() {
                            return o.apply(this, arguments)
                        })
                    }, {
                        key: "_createFakeCommentIdForReview",
                        value: function() {
                            var e = void 0,
                                t = 0;
                            do {
                                if (e = String("1111" + Object(de.e)(6)), ++t > 100) throw new Error("Failed to generate unique comment ID after maximum retries")
                            } while (this.app.data.doc.comments.getCommentByCommentId(e));
                            return e
                        }
                    }, {
                        key: "commitTempComment",
                        value: function() {
                            var e = this,
                                t = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {},
                                n = t.callback,
                                i = t.resetNow,
                                o = this.workspace.commentInput;
                            if (!o || !o.element || !o.value) return this.app.uilManager.resetCommentElements(), n && n(!1), !1;
                            var s = o.value,
                                r = s.content,
                                d = s.count,
                                m = s.contents,
                                l = s.nodes;
                            if (!d) return n && n(!1), !1;
                            if (this.isMakingComment) return n && n(!1), !1;
                            window.collection("commandbar", "click", "comment_send"), this.isMakingComment = !0;
                            var c = this.dataHandler,
                                p = c.tempRange,
                                u = c.tempReplyId,
                                h = c.tempReplyRcId,
                                v = c.reEditCommentId;
                            i && (this.dataHandler.resetTempCommentBubble(), this.app.uilManager.resetCommentElements());
                            var g = void 0;
                            u ? g = u : h && (g = this._createFakeCommentIdForReview());
                            var f = {
                                text: r,
                                cid: v,
                                p_comment_id: g
                            };
                            window.__WPSENV__.reduxDispatch(Object(W.c)(f)).then((function(t) {
                                if (t.error);
                                else if (t && t.response && t.response.body) {
                                    var o = t.response.body,
                                        s = o.comment_id,
                                        d = o.user_info,
                                        c = o.p_comment_id,
                                        g = o.content,
                                        b = void 0 === g ? {} : g,
                                        C = o.time,
                                        I = c || u || f.p_comment_id,
                                        y = {
                                            range: p,
                                            text: r,
                                            replyId: I,
                                            isReply: !!I,
                                            contents: m,
                                            content: a()({}, b, {
                                                text: b.text || r
                                            }),
                                            comment_id: s,
                                            time: C,
                                            user_info: d,
                                            p_comment_id: I,
                                            replyRcId: h
                                        };
                                    i || (e.dataHandler.resetTempCommentBubble(), e.app.uilManager.resetCommentElements());
                                    var E = v ? e.app.commentsDataManager.modifyComment(a()({}, y, {
                                        commentId: s
                                    })) : e.app.commentsDataManager.commitTempComment(a()({}, y, {
                                        commentId: s
                                    }));
                                    if (!E) return n && n(!1), !1;
                                    var _ = p,
                                        T = e.app.data.doc.commentBubbles.getBubbleByRange(p.pos, p.len);
                                    T && (_ = T.range), e.app.servicesLoader.commentsDataManager.setCommentCacheObjProperty(s, a()({}, y)), e.app.commentsDataManager.notifyComment({
                                        id: v || E.comment_id,
                                        isVoice: !1,
                                        text: r,
                                        duration: 0
                                    }), w.a.dispatchEvent(w.a.comments.COMMENT_INSERTOREDIT_SUCCESS, {
                                        type: v ? "edit" : "insert",
                                        commentId: v || E.comment_id,
                                        nodes: l
                                    }), n && n(!v && _)
                                }
                            })).finally((function() {
                                e.isMakingComment = !1
                            }))
                        }
                    }, {
                        key: "resetTempComment",
                        value: function(e) {
                            this.dataHandler.resetTempCommentBubble(), this.app.uilManager.exitCommentBody()
                        }
                    }, {
                        key: "discardTempComment",
                        value: function() {
                            var e = this,
                                t = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {},
                                n = t.isForce,
                                i = void 0 !== n && n,
                                a = t.isResetContext,
                                o = void 0 !== a && a,
                                s = t.isResetElements,
                                r = void 0 !== s && s,
                                d = t.isUpdatePosition,
                                m = void 0 !== d && d,
                                l = t.bSendSelectionBack,
                                c = void 0 === l ? V.isPad : l;
                            if (this.dataHandler.hasTempComment) {
                                var p = this.app.isMultiPageMode && this.showCRListBesidePage;
                                return this.dataHandler.resetTempCommentBubble(), p && !this.showCRListBesidePage && (this.app.workspace.resize(), requestAnimationFrame((function() {
                                    e.app.workspace.keepHorizontalCenterWhenScale()
                                }))), this.app.uilManager.exitCommentBody(), this.app.data.selection.setPosition(this.app.data.selection.begin.pos), void this.update()
                            }
                            var u = this.dataHandler.tempRcId,
                                h = this.app.data.doc.comments.getCommentByRcId(u) || {},
                                v = h.body,
                                g = h.pos,
                                f = h.len,
                                b = h.comment_id;
                            v && (o && this.app.data.selection.exitCommentBody(), r && this.app.uilManager.resetCommentElements(), v.len <= 1 || i ? (this.app.editor.cmdExecutor.exec({
                                name: "resetComment",
                                param: {
                                    pos: g,
                                    len: f,
                                    bSendSelectionBack: c
                                }
                            }), this.app.viewUIL.typoUpdate()) : (window.collection("commandbar", "click", "comment_send"), this.app.commentsDataManager.notifyComment({
                                id: b,
                                isVoice: !1,
                                text: this.app.data.doc.getText(v.pos, v.len),
                                duration: 0
                            })), this.dataHandler.resetTempCommentBubble(), this.update(), m && this.app.data.selection.setPosition(g, g + Math.max(f - 1, 0), {
                                isSend: !0
                            }))
                        }
                    }, {
                        key: "commitOrDiscardComment",
                        value: function() {
                            var e = this;
                            this.commitTempComment({
                                isUpdatePosition: !0,
                                callback: function(t) {
                                    t || e.discardTempComment({
                                        isForce: !1,
                                        isUpdatePosition: !0
                                    })
                                }
                            })
                        }
                    }, {
                        key: "restoreTempComment",
                        value: function() {
                            var e = this,
                                t = this.app.data,
                                n = t.selection,
                                i = t.doc,
                                a = n.getNormalRange(),
                                o = i.commentBodys.getCommentByPos(a.pos);
                            if (o) {
                                var s = o.comment_id,
                                    r = o.rc_id,
                                    d = o.pos,
                                    m = o.len,
                                    l = i.commentBubbles.getBubbleByRange(d, m);
                                if (l) {
                                    var c = l.id,
                                        p = l.range,
                                        u = p.pos,
                                        h = p.len,
                                        v = !this.dataHandler.hasTempComment || this.dataHandler.tempBubbleId !== c,
                                        g = {
                                            pos: u,
                                            len: h
                                        },
                                        f = this.app.commentsDataManager.getCommentCache(s),
                                        b = f && f.p_comment_id;
                                    this.dataHandler.setTempCommentBubble({
                                        commentId: s,
                                        rcId: r,
                                        bubbleId: c,
                                        replyId: b,
                                        range: g,
                                        isNotifyTempComment: !1
                                    }), this.getAllDataDraw(), v ? this.setActive({
                                        range: g,
                                        id: c,
                                        forceUpdate: !0,
                                        cb: function() {
                                            e.makeCurrentCardVisible(!1, !1)
                                        }
                                    }) : this.update()
                                }
                            }
                        }
                    }, {
                        key: "switchTempComment",
                        value: function() {
                            var e = this.app.data.selection;
                            this.dataHandler.tempRcId !== e.selContext.getCommentRcId() && (this.app.uilManager.resetCommentElements(), this.restoreTempComment())
                        }
                    }, {
                        key: "resetCommentSelection",
                        value: function(e) {
                            var t = void 0,
                                n = void 0;
                            switch (!0) {
                                case void 0 !== e.pos && void 0 !== e.len:
                                    t = e.pos + e.len - 1;
                                    break;
                                case void 0 !== e.comment_id:
                                    t = (n = this.app.data.doc.comments.getCommentByCommentId(e.comment_id)).pos + n.len - 1;
                                    break;
                                case void 0 !== e.rc_id:
                                    t = (n = this.app.data.doc.comments.getCommentByRcId(e.rc_id)).pos + n.len - 1
                            }
                            this.app.uilManager.resetCommentElements(), this.app.data.selection.setPosition(t, t, {
                                isSend: !0
                            })
                        }
                    }, {
                        key: "openCommentsModalByRange",
                        value: function(e) {
                            var t = this,
                                n = this.app.data.doc.commentBubbles.getBubbleByRange(e.pos, e.len);
                            if (n && 0 !== n.length && this.commentVisible) {
                                var i = this.dataHandler.currItemId === n.id;
                                this.selectionCache = e, i || this.activeRender({
                                    range: e,
                                    id: n.id,
                                    focus: !0,
                                    data: n,
                                    cb: function() {
                                        t.makeCurrentCardVisible(!0)
                                    },
                                    type: "point"
                                }), requestAnimationFrame((function() {
                                    t.insertTempComment({
                                        range: e
                                    })
                                }))
                            } else this.insertTempComment({
                                range: e
                            })
                        }
                    }, {
                        key: "adjustCommentRange",
                        value: function() {
                            var e = this.app.data.selection,
                                t = e.getNormalRange(),
                                n = window.APP.restrictEditHandler.readonlyProtection.adjustEditableRange(t);
                            n.pos === t.pos && n.len === t.len || e.setPosition(n.pos, n.pos + n.len, {
                                isSend: !0
                            })
                        }
                    }, {
                        key: "trackChange",
                        value: function() {
                            w.a.dispatchEvent(w.a.revision.REVISION_TRACK_CHANGE, {
                                isTrackingChanges: this.app.data.doc.textStream.getRevisionTextStream().isTrackingChanges
                            })
                        }
                    }, {
                        key: "handleBookmark",
                        value: function() {
                            if (this.app.isFirstTimeHandleBookmark) {
                                var e = this.bookmarkInfo;
                                if (!e) return;
                                var t = e.inComment,
                                    n = e.commentRange;
                                if (!t) return;
                                return this.selectionCache = n, this.app.data.doc.commentBubbles.getBubbleByRange(n.pos).id
                            }
                        }
                    }, {
                        key: "trackRevisionHandle",
                        value: function(e) {
                            var t = e.detail.enable;
                            window.APP.data.doc.textStream.getRevisionTextStream().setTrackChanges(t)
                        }
                    }, {
                        key: "diff",
                        value: function(e) {
                            if ("[object Array]" === window.utils.Lodash.getType(e) && 0 !== e.length) {
                                var t = Math.max.apply(Math, s()(e));
                                return t !== this.usedPageMax && (this.usedPageMax = t, !0)
                            }
                            console.log("need array")
                        }
                    }, {
                        key: "create",
                        value: (i = d()(regeneratorRuntime.mark((function e() {
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        this.usedPageMax = 0, this.getAllDataDraw(), Object(E.hasQuery)("version") ? (this.update(), this.allData || this.versionCompare || (this.versionCompare = new M(this.workspace, this, this.app), this.allData = this.versionCompare.allData), this.renderHandler.drawComment()) : (this.firstLocatePos = this.getFirstLocatePos(), this.update(), this.workspace.resizeIfNecessary(), this.app.isMultiPageMode && this.app.workspace.canvasHandler && this.app.workspace.canvasHandler.refreshCanvas());
                                    case 3:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function() {
                            return i.apply(this, arguments)
                        })
                    }, {
                        key: "onScrollSlide",
                        value: (n = d()(regeneratorRuntime.mark((function e(t) {
                            var n, i, a, o, r;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (this.isCommentBubbleStatus) {
                                            e.next = 2;
                                            break
                                        }
                                        return e.abrupt("return");
                                    case 2:
                                        if (this.scrollTop = this.app.workspace.element.cacheDOMAttr.scrollTop, !this.disableScrollFetch) {
                                            e.next = 6;
                                            break
                                        }
                                        return this.disableScrollFetch = !1, e.abrupt("return");
                                    case 6:
                                        if (!((n = this.diffPages(t)) && this.app.servicesLoader && this.app.servicesLoader.commentsDataManager)) {
                                            e.next = 16;
                                            break
                                        }
                                        if (!Object(E.hasQuery)("version")) {
                                            e.next = 11;
                                            break
                                        }
                                        return e.next = 11, this.versionCompare.getDocData();
                                    case 11:
                                        i = this.dataHandler.findCommentGroupById(y.d), a = this.dataHandler.currItemId, o = null, -1 !== i && void 0 !== i && (o = this.dataHandler.data[i], (r = _.b.locate(this.app.data, o.range.pos, null, this.app.data.typoinfo, "line")) && void 0 !== r.layoutIndex || (a === y.d ? (o = null, this.dataHandler.setModalVisibleById(null)) : o = null)), this.getScrollData();
                                    case 16:
                                        this.dataHandler.setCardVisible(), this.app.isMultiPageMode && (this.workspace.data.typoinfo.outer_rects_is_dirty = !0, this.workspace.data.typoinfo.calcRects(), this.workspace.canvasHandler.refreshCanvas(), this.getAllDataDraw()), this.update({
                                            trigger: "scroll",
                                            forceUpdateCR: this.app.isMultiPageMode && n
                                        }), this.workspace.resizeIfNecessary({
                                            preventFocus: !0
                                        }), this.judgeUsedPage() && (this.renderUsedPage = [].concat(s()(this.app.workspace.currentUsedPage)), this.renderHandler.drawComment());
                                    case 21:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return n.apply(this, arguments)
                        })
                    }, {
                        key: "onScrollVisible",
                        value: function() {
                            this.isCommentBubbleStatus && (this.dataHandler.setCardVisible(), this.update({
                                trigger: "scroll"
                            }))
                        }
                    }, {
                        key: "judgeUsedPage",
                        value: function() {
                            var e = this.app.workspace.currentUsedPage;
                            if (!this.renderUsedPage || !e) return !0;
                            if (this.renderUsedPage.length !== e.length) return !0;
                            for (var t = 0; t < this.renderUsedPage.length; t++)
                                if (this.renderUsedPage[t] !== e[t]) return !0;
                            return !1
                        }
                    }, {
                        key: "selectionChange",
                        value: function(e, t) {
                            if (this.isCommentBubbleStatus && (this.dataHandler.onSelectionChanged(), this.workspace.commentRenderHandler.onSelectionChanged(), this.revisionLinesManager.onSelectionChanged(), this.app.data.doc.getSubDocType(e.pos) !== O.Comment)) {
                                if (!t) return void console.log("no param");
                                if (this.commentTip.updateAddPos(), t.isClick || t.isTripleTap) this.openModalByRange(e);
                                else try {
                                    var n = this.app.workspace.revisionComment.dataHandler.getCurrentCommentRange();
                                    if (window.APP.restrictEditHandler.isInFormProtectMode) return;
                                    if (n) {
                                        var i = e.pos,
                                            a = i + e.len,
                                            o = n.pos,
                                            s = o + n.len;
                                        if (o <= i && s >= a) return;
                                        this.openModalByRange(e)
                                    }
                                } catch (e) {}
                            }
                        }
                    }, {
                        key: "backfillCurr",
                        value: function(e) {
                            if (this.commentVisible) {
                                var t = this.dataHandler.currItemId,
                                    n = this.dataHandler.dataIdObj[t];
                                if (t && n && !this.dataHandler.data.find((function(e) {
                                        return e.id === t
                                    }))) {
                                    var i = this.app.data.doc.commentBubbles.getBubbleById(t);
                                    if (!i) return;
                                    var a = i.pos,
                                        o = i.len;
                                    n.range.pos = a, n.range.len = o;
                                    var s = this.app.data.typoinfo.layout_pages;
                                    e.reduce((function(e, t) {
                                        var n = s[t] || {},
                                            i = n.range || (n.page ? n.page.range : null);
                                        return i ? e.push(i) : console.error("[backfillCurr] page range is null", n), e
                                    }), []).some((function(e) {
                                        return Math.max(a, e.pos) <= Math.min(a + o, e.pos + e.len)
                                    })) && this.dataHandler.data.unshift(n)
                                }
                            }
                        }
                    }, {
                        key: "onModifyComments",
                        value: function(e, t) {
                            t.changes.some((function(e) {
                                return e.diff.isDone
                            })) && (this.getAllData(), this.update(), this.renderHandler.drawComment())
                        }
                    }, {
                        key: "judgeHasNewRevision",
                        value: function(e) {
                            var t = this,
                                n = !1,
                                i = void 0;
                            if (e.type === y.c.setProp || e.type === y.c.delInsSame) {
                                var a = this.app.data.selection.getNormalRange();
                                if ((i = this.dataHandler.getRevisionAndCommentData(a)) && i.type !== y.a.comments)
                                    if (i.data.length > 0) i.data.filter((function(e) {
                                        return t.dataHandler.dataIdObj[e.rc_id]
                                    })) && (n = !0)
                            }
                            return {
                                hasNew: n,
                                rc: i
                            }
                        }
                    }, {
                        key: "resetTempCommentWhenDeleted",
                        value: function(e) {
                            var t = this.app.uilManager.undoRedoHandler.state.isUndoRedo,
                                n = this.app.isCmdExecutingByCurrentUser;
                            if (this.dataHandler.hasTempComment) {
                                var i = this.app.data.doc,
                                    a = this.dataHandler.tempCommentId,
                                    o = !a || a === y.d || i.commentBubbles.getBubbleById(a),
                                    s = !e && this.dataHandler.tempReplyId ? i.comments.getCommentByCommentId(this.dataHandler.tempReplyId) : null;
                                if (!t) return o || n ? s || !this.dataHandler.tempReplyId || n || window.Toast.info(_i18n("", "The comment you referenced has been deleted.", "36ryuo")) : (this.resetTempComment(), window.Toast.info(_i18n("", "Other collaborators have deleted the comment", "7ujqpj"))), !0;
                                o || this.resetTempComment()
                            }
                            return !1
                        }
                    }, {
                        key: "judgeFitOrOther",
                        value: function() {
                            if (!this.dataHandler.currItemId) {
                                var e = this.getFirstLocatePos();
                                e !== this.firstLocatePos ? (this.firstLocatePos = e, this.doModalToFit()) : this.doModalToFitOther()
                            }
                        }
                    }, {
                        key: "getNextScroll",
                        value: function(e, t) {
                            var n = this.dataHandler.dataIdObj[e];
                            if (!n || !t) return this.scrollTop;
                            return this.dataHandler.getPosByRange(n.range) - this.app.workspace.element.clientHeight / 2 + 30
                        }
                    }, {
                        key: "activeRender",
                        value: function(e) {
                            var t = e.range,
                                n = e.id,
                                i = e.focus,
                                a = void 0 !== i && i,
                                o = e.data,
                                s = e.cb,
                                r = e.type,
                                d = e.forceUpdate,
                                m = e.useTrans,
                                l = void 0 === m || m;
                            this.renderHandler.outCommentPara(), this.setActive({
                                range: t,
                                id: n,
                                focus: a,
                                cb: s,
                                type: r,
                                useTrans: l,
                                forceUpdate: d
                            }), this.app.data.selection.inactiveCommentPara(), o.type === y.a.comments && o.data.length > 0 && this.renderHandler.activeCommentPara({
                                detail: {
                                    range: t,
                                    comments: o.data,
                                    isPara: !0
                                }
                            }), Object(E.hasQuery)("version") && this.versionCompare && w.a.dispatchEvent(w.a.revision.REVISION_ACTIVE_CHANGE, {
                                curId: n,
                                data: this.versionCompare.allData
                            }), w.a.dispatchEvent(w.a.revision.ON_REVISION_FILTER_ACTIVE_CHANGE)
                        }
                    }, {
                        key: "onActiveRenderAndSetPos",
                        value: function(e, t, n, i) {
                            var a = this;
                            if (this.activeRender({
                                    range: e,
                                    id: t,
                                    focus: !1,
                                    data: n,
                                    cb: function() {
                                        var t = a.dataObj ? a.dataObj.range.pos : e.pos,
                                            n = window.APP,
                                            i = n.data;
                                        n.workspace.scrollToPos(i.typoinfo.getPosition(t).pos), window.requestAnimationFrame((function() {
                                            a.makeCurrentCardVisible()
                                        }))
                                    }
                                }), n.type === y.a.comments && n.data.length > 0) {
                                this.app.data.selection.selContext.isInComment() && this.app.uilManager.exitCommentBody();
                                var o = n.data[0].pos;
                                this.app.data.selection.setPosition(o, null, {
                                    updateOnly: !0,
                                    isComment: !0,
                                    isSend: !0
                                })
                            }
                        }
                    }, {
                        key: "getFirstLocatePos",
                        value: function() {
                            var e = this.dataHandler.data;
                            if (e && e.length > 0) {
                                var t = (e = this.dataHandler.data[0]).range.pos,
                                    n = this.app.data.typoinfo.pagePos,
                                    i = 0;
                                if (n)
                                    for (var a = 0; a < n.length; a++)
                                        if (a.beginPos < t && a.endPos > t) {
                                            i = a;
                                            break
                                        } return this.app.data.typoinfo.getLayoutPageCache(i), _.b.locate(this.app.data, e.range.pos, null, this.app.data.typoinfo, "line").posY * this.app.workspace.config.zoom
                            }
                            return !1
                        }
                    }, {
                        key: "realTimeRefresh",
                        value: function(e) {
                            this.isCommentBubbleStatus && (this.update(), this.refresh(e))
                        }
                    }, {
                        key: "updateLayout",
                        value: function(e) {
                            var t = this;
                            if (!this.app.commentShowStatus.commentPanel) {
                                if (0 === this.dataHandler.getData().length || !this.didMount) return !1;
                                this.updateLayoutFrame && cancelAnimationFrame(this.updateLayoutFrame), this.updateLayoutFrame = requestAnimationFrame((function() {
                                    t.doModalToFit(), t.updateLayoutFrame = null, t.makeCurrentCardVisible()
                                }))
                            }
                        }
                    }, {
                        key: "checkIsCommentOrRevisionBubbleEditable",
                        value: function(e) {
                            var t = e.type;
                            if (this.app.data.selection.selContext.isParagraphSetting) return !1;
                            var n = e.range,
                                i = n.len,
                                a = n.pos,
                                o = Object(J.b)({
                                    begin: a,
                                    end: a + i,
                                    type: t
                                });
                            return "comments" === e.type ? !(this.app.restrictEditHandler.isInFormProtectMode || !e.isTemp) || !!o && (!(!this.app.data.selection.selInfo.info.isInComment && this.app.isCommentDisabledInRestrictEditMode()) && (this.app.isReadOnlyComment() || !this.app.isReadOnly() && this.app.isAclComment)) : !this.app.isReadOnly() && o
                        }
                    }, {
                        key: "makeCommentAreaVisible",
                        value: function(e, t) {
                            var n = window.APP.workspace;
                            return n.makeContentVisible(e, {
                                isRefocusComment: t,
                                isTimeLimited: !1,
                                adjustWhenInvisible: !0,
                                diffY: n.element.cacheDOMAttr.clientHeight / 3,
                                diffX: n.element.cacheDOMAttr.clientWidth / 3
                            })
                        }
                    }, {
                        key: "makeCurrentCardVisible",
                        value: function(e) {
                            var t = !(arguments.length > 1 && void 0 !== arguments[1]) || arguments[1],
                                n = this.dataObj;
                            if (n) {
                                var i = this.app.workspace,
                                    a = this.app.data,
                                    o = n.position,
                                    s = n.id,
                                    r = n.range,
                                    d = this.app.isWebMode(),
                                    m = d ? 0 : n.pageIndex,
                                    l = this.dataHandler.scrollTop[m] || 0,
                                    c = o.top - l,
                                    p = this.getPageRect(m),
                                    u = this.dataHandler.getHeight(s);
                                if (p) {
                                    var h = _.b.locate(a, r.pos, !1, a.typoinfo),
                                        v = _.b.locate(a, r.pos + r.len, !0, a.typoinfo),
                                        g = i.element.scrollTop,
                                        f = 8,
                                        b = {
                                            top: g + f,
                                            bottom: g + i.element.clientHeight - f
                                        },
                                        C = {
                                            top: Math.max(b.top, p.top),
                                            bottom: Math.min(b.bottom, p.bottom)
                                        },
                                        I = new DOMRect(0, c, 0, u),
                                        y = 0;
                                    if (!0 === e) {
                                        var E = {
                                                top: h.posY,
                                                bottom: v.posY + v.height
                                            },
                                            T = {
                                                top: Math.max(C.top, E.top),
                                                bottom: Math.min(C.bottom, E.bottom)
                                            },
                                            k = T.top - p.top;
                                        y = c - k
                                    } else I.top < C.top ? y = I.top - C.top : I.bottom > C.bottom && (y = I.bottom - C.bottom);
                                    if (I.height < p.height && (I.top - y < 0 && (y = I.top), I.bottom - y > p.bottom && (y += I.bottom - y - p.bottom)), y) {
                                        var M = l + y;
                                        M < 0 && (t && i.scrollTo({
                                            scrollTop: i.element.scrollTop += M
                                        }), M = 0);
                                        var R = I.bottom - y;
                                        R > b.bottom && t && i.scrollTo({
                                            scrollTop: i.element.scrollTop += R - b.bottom
                                        }), w.a.dispatchEvent(w.a.comments.CR_PAGE_SCROLL, {
                                            pageIndex: m,
                                            scrollTop: M
                                        })
                                    }
                                }
                            }
                        }
                    }, {
                        key: "isReEditComment",
                        get: function() {
                            return this.dataHandler.reEditCommentId && this.dataHandler.reEditCommentId === this.dataHandler.tempCommentId
                        }
                    }, {
                        key: "isRevisionVisible",
                        get: function() {
                            return !window.__CONFIG__.wps.disableRevisionComment && !this.app.coreDataInvalid() && this.app.data.doc.viewSettings.isShowRevisionFrame()
                        }
                    }, {
                        key: "isCommentBubbleStatus",
                        get: function() {
                            return this.app.commentShowStatus.commentBubble || this.revisionVisibleStatus
                        }
                    }, {
                        key: "showCRListBesidePage",
                        get: function() {
                            if (!this.app.isMultiPageMode) return !1;
                            if (!this.isCommentBubbleStatus) return !1;
                            if (!this.app.data.doc.comments.rangeClass.tree.empty() || this.dataHandler.hasTempComment) return !0;
                            for (var e = [], t = 0; t < this.app.data.doc.concernRanges.length; t++) {
                                var n = this.app.data.doc.concernRanges[t],
                                    i = n.pos,
                                    a = n.len,
                                    o = Object(R.b)(this.app.data, i, a, 0);
                                e.push.apply(e, s()(o))
                            }
                            return e.length > 0 && this.isRevisionVisible
                        }
                    }, {
                        key: "dataObj",
                        get: function() {
                            var e = this.dataHandler.currItemId;
                            return this.dataHandler.dataIdObj[e]
                        }
                    }]), t
                }(C.a)
        }
    }
]);