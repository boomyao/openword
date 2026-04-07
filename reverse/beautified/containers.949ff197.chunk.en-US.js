(window.webpackJsonp = window.webpackJsonp || []).push([
    ["f4d4"], {
        "0874": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("2819")]).then(n.bind(null, "6e9e")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "13c7": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("0f21"), n.e("60b7"), n.e("502a")]).then(n.bind(null, "b522")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        1578: function(e, t, n) {
            e.exports = function(e, t) {
                n.e("f852").then(n.bind(null, "214e")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "1a05": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return i
            }));
            var i = {
                history: "history",
                cooper: "cooper",
                historyMerge: "historyMerge",
                font: "font",
                exportPdf: "exportPdf",
                exportImg: "exportImg",
                exportOfd: "exportOfd",
                bookmark: "bookmark",
                ai: "ai",
                officialDocumentField: "officialDocumentField",
                comment: "comment",
                shape: "shape",
                protectionArea: "protectionArea",
                newAreaProtection: "newAreaProtection",
                restrictMode: "restrictMode",
                revisionFilter: "revisionFilter",
                messageCenter: "messageCenter",
                styleEdit: "styleEdit",
                styleManager: "styleManager"
            }
        },
        "1f2b": function(e, t, n) {
            "use strict";
            n.r(t), n.d(t, "handleFileOpenSuccess", (function() {
                return o
            })), n.d(t, "handleFilePasswordTypeChanged", (function() {
                return a
            })), n.d(t, "handleFilePermissionChanged", (function() {
                return r
            })), n.d(t, "changeContentStatus", (function() {
                return s
            })), n.d(t, "switchHeader", (function() {
                return c
            })), n.d(t, "switchCooperPanel", (function() {
                return l
            })), n.d(t, "switchFindReplaceBar", (function() {
                return d
            })), n.d(t, "switchRenameDialog", (function() {
                return u
            })), n.d(t, "switchEditToolbar", (function() {
                return h
            })), n.d(t, "switchEditToolbarHeader", (function() {
                return f
            })), n.d(t, "switchEditToolbarTab", (function() {
                return p
            })), n.d(t, "restoreEditToolbarTab", (function() {
                return m
            })), n.d(t, "switchEditToolbarPanel", (function() {
                return w
            })), n.d(t, "switchCommentTab", (function() {
                return b
            })), n.d(t, "handleAudioSupportChanged", (function() {
                return v
            })), n.d(t, "changeRestoreStatus", (function() {
                return g
            })), n.d(t, "changeVoicePanelStatus", (function() {
                return _
            })), n.d(t, "changeCommentInputText", (function() {
                return E
            })), n.d(t, "switchReadingToolbar", (function() {
                return C
            })), n.d(t, "switchReadingToolbarComponent", (function() {
                return P
            })), n.d(t, "updateReadingSetting", (function() {
                return O
            })), n.d(t, "changeCommentPanelStatus", (function() {
                return y
            })), n.d(t, "changeSendPanelStatus", (function() {
                return S
            })), n.d(t, "changeInkPanelShowStatus", (function() {
                return I
            })), n.d(t, "changeInkColorPanelShowStatus", (function() {
                return T
            })), n.d(t, "changeInkPencilStatus", (function() {
                return k
            })), n.d(t, "changeTaskPanelStatus", (function() {
                return A
            })), n.d(t, "changeGuidePanelStatus", (function() {
                return R
            })), n.d(t, "switchRevisionMode", (function() {
                return N
            })), n.d(t, "switchCommentShow", (function() {
                return x
            })), n.d(t, "switchCardType", (function() {
                return L
            })), n.d(t, "handleTurnPage", (function() {
                return M
            })), n.d(t, "delOnePage", (function() {
                return D
            })), n.d(t, "switchCardMode", (function() {
                return F
            })), n.d(t, "switchUndoId", (function() {
                return j
            }));
            var i = n("d6c7"),
                o = function(e) {
                    return {
                        type: i.a.FILE_OPEN_SUCCESS,
                        payload: e
                    }
                },
                a = function(e) {
                    return {
                        type: i.a.FILE_PASSWORD_TYPE_CHANGED,
                        payload: e
                    }
                },
                r = function(e) {
                    return {
                        type: i.a.FILE_PERMISSION_CHANGED,
                        payload: e
                    }
                },
                s = function(e) {
                    return {
                        type: i.a.CHANGE_CONTENT_STATUS,
                        payload: e
                    }
                },
                c = function(e) {
                    return {
                        type: i.a.SWITCH_HEADER,
                        payload: e
                    }
                },
                l = function(e) {
                    return {
                        type: i.a.SWITCH_COOPER_PANEL,
                        payload: e
                    }
                },
                d = function(e) {
                    return {
                        type: i.a.SWITCH_FIND_REPLACE_BAR,
                        payload: e
                    }
                },
                u = function(e) {
                    return {
                        type: i.a.SWITCH_RENAME_DIALOG,
                        payload: e
                    }
                },
                h = function(e) {
                    return {
                        type: i.a.SWITCH_EDIT_TOOLBAR,
                        payload: e
                    }
                },
                f = function(e) {
                    return {
                        type: i.a.SWITCH_EDIT_TOOLBAR_HEADER,
                        payload: e
                    }
                },
                p = function(e) {
                    return {
                        type: i.a.SWITCH_EDIT_TOOLBAR_TAB,
                        payload: e
                    }
                },
                m = function(e) {
                    return {
                        type: i.a.RESTORE_EDIT_TOOLBAR_TAB,
                        payload: e
                    }
                },
                w = function(e) {
                    return {
                        type: i.a.SWITCH_EDIT_TOOLBAR_PANEL,
                        payload: e
                    }
                },
                b = function(e) {
                    return {
                        type: i.a.UPDATE_COMMENT_INPUT_PANEL_VISIBLE_STATE,
                        payload: {
                            visible: e
                        }
                    }
                },
                v = function(e) {
                    return {
                        type: i.a.AUDIO_SUPPORT_CHANGED,
                        payload: e
                    }
                },
                g = function(e) {
                    return {
                        type: i.a.CHANGE_RESTORE_STATUS,
                        payload: e
                    }
                },
                _ = function(e) {
                    return {
                        type: i.a.CHANGE_VOICE_PANEL_STATUS,
                        payload: e
                    }
                },
                E = function(e) {
                    return {
                        type: i.a.CHANGE_COMMENT_INPUT_TEXT,
                        payload: e
                    }
                },
                C = function(e) {
                    return {
                        type: i.a.SWITCH_READING_TOOLBAR,
                        payload: e
                    }
                },
                P = function(e) {
                    return {
                        type: i.a.SWITCH_READING_TOOLBAR_COMPONENT,
                        payload: e
                    }
                },
                O = function(e) {
                    return {
                        type: i.a.UPDATE_READING_SETTING,
                        payload: e
                    }
                },
                y = function(e) {
                    return {
                        type: i.a.CHANGE_COMMENT_PANEL_STATUS,
                        payload: e
                    }
                },
                S = function(e) {
                    return {
                        type: i.a.CHANGE_SEND_PANEL_STATUS,
                        payload: e
                    }
                },
                I = function(e) {
                    return {
                        type: i.a.CHANGE_INK_PANEL_STATUS,
                        payload: e
                    }
                },
                T = function(e) {
                    return {
                        type: i.a.CHANGE_INK_COLOR_PANEL_STATUS,
                        payload: e
                    }
                },
                k = function(e) {
                    return {
                        type: i.a.CHANGE_INK_PENCIL_STATUS,
                        payload: e
                    }
                },
                A = function(e) {
                    return {
                        type: i.a.CHANGE_TASK_PANEL_STATUS,
                        payload: e
                    }
                },
                R = function(e) {
                    return {
                        type: i.a.CHANGE_GUIDE_PANEL_STATUS,
                        payload: e
                    }
                },
                N = function(e) {
                    return {
                        type: i.a.REVISION_MODE_CHANGE,
                        payload: e
                    }
                },
                x = function(e) {
                    return {
                        type: i.a.COMMENT_SHOW_CHANGE,
                        payload: e
                    }
                },
                L = function(e) {
                    return {
                        type: i.a.CARDTYPE_CHANGE,
                        payload: e
                    }
                },
                M = function(e) {
                    return {
                        type: i.a.TURN_PAGE_CHANGE,
                        payload: e
                    }
                },
                D = function(e) {
                    return {
                        type: i.a.DETELE_ONE_PAGE,
                        payload: e
                    }
                },
                F = function(e) {
                    return {
                        type: i.a.SWITCH_CARD_MODE,
                        payload: e
                    }
                },
                j = function(e) {
                    return {
                        type: i.a.SWITCH_UNDOID,
                        payload: e
                    }
                }
        },
        "200d": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("f436"), n.e("60b7"), n.e("7889"), n.e("10ec")]).then(n.bind(null, "88bb")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        2485: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("7889"), n.e("a961")]).then(n.bind(null, "6756")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        2661: function(e, t, n) {},
        "27d8": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("f756"), n.e("0f21"), n.e("f283")]).then(n.bind(null, "775a")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "338d": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return l
            })), n.d(t, "b", (function() {
                return d
            })), n.d(t, "c", (function() {
                return u
            })), n.d(t, "d", (function() {
                return h
            }));
            var i, o = n("ef68"),
                a = n("66ed"),
                r = n("bb4a"),
                s = n("b53e"),
                c = n("ebb3"),
                l = {
                    contentStart: a.y.RAG_CONTENT,
                    outlineStart: a.y.RAG_OUTLINE,
                    conclusion: a.y.RAG_SUMMARY,
                    polishOutline: a.y.RAG_POLISH_OUTLINE
                },
                d = Object.values(l);
            ! function(e) {
                e.NoOutlinesFound = "NoOutlinesFound", e.NeedOutlineSelection = "NeedOutlineSelection"
            }(i || (i = {}));
            var u = function(e) {
                    e.message === i.NoOutlinesFound && window.Toast.warn(_i18n("", "Document outline not recognized. Please enter an outline first.", "5cx196")), e.message === i.NeedOutlineSelection && window.Toast.warn(_i18n("", "Please select an article outline for polishing", "2ve2cv")), r.a.dispatchEvent(r.a.ai.AI_CONTENT_PANEL_VISIBLE_CHANGE, {
                        visible: !1
                    })
                },
                h = function(e) {
                    return Object(o.__awaiter)(void 0, void 0, void 0, (function() {
                        var t, n;
                        return Object(o.__generator)(this, (function(o) {
                            switch (o.label) {
                                case 0:
                                    if (!e) return [2, e];
                                    if (!d.includes(e.key)) return [3, 4];
                                    o.label = 1;
                                case 1:
                                    return o.trys.push([1, 3, , 4]), [4, Object(s.b)()];
                                case 2:
                                    return o.sent(), [3, 4];
                                case 3:
                                    return t = o.sent(), console.error("refreshCurrentSuwellContext error", t), [3, 4];
                                case 4:
                                    if (e.key === l.contentStart) {
                                        if (n = Object(s.a)(), 0 === n.getFulloutlines().length) throw new Error(i.NoOutlinesFound);
                                        return [2, f(e, "full")]
                                    }
                                    if (e.key === l.outlineStart) return [2, f(e, "selection")];
                                    if (e.key === l.polishOutline && (n = Object(s.a)(), 0 === n.getPolishOutlines().length)) throw new Error(i.NeedOutlineSelection);
                                    return e.key === l.conclusion ? [2, p(e)] : [2, e]
                            }
                        }))
                    }))
                },
                f = function(e, t) {
                    return e.function_params.editor_value = function(e, t) {
                        var n = Object(s.a)(),
                            i = "selection" === t ? n.getSelectionTitle() : n.getFullTitle();
                        return i && "" !== i.trim() ? e.replace(/\[(.*?)\]/, "[".concat(i, "]")) : e
                    }(e.function_params.editor_value, t), e
                },
                p = function(e) {
                    return Object(o.__awaiter)(void 0, void 0, void 0, (function() {
                        var t, n, i;
                        return Object(o.__generator)(this, (function(o) {
                            switch (o.label) {
                                case 0:
                                    return t = window.APP.data.doc, (n = t.getMainTextLength()) <= 1 ? [2, e] : (i = n - 1, [4, Object(c.b)(i)]);
                                case 1:
                                    return o.sent(), window.APP.data.selection.setPosition(i), window.APP.workspace.makesureCursorVisible(!0), [2, e]
                            }
                        }))
                    }))
                }
        },
        3765: function(e, t, n) {
            e.exports = function(e, t) {
                n.e("5207").then(n.bind(null, "3f7d")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        4010: function(e, t, n) {
            "use strict";
            var i = n("e8d1"),
                o = n.n(i),
                a = n("1bd7"),
                r = n.n(a),
                s = n("70d6"),
                c = n("0874"),
                l = n.n(c),
                d = n("6e64"),
                u = n("4a1f");
            t.a = r.a.memo((function(e) {
                var t = e.openSuccess,
                    n = e.viewChanging,
                    i = Object(a.useState)(!0),
                    r = o()(i, 2),
                    c = r[0],
                    h = r[1];
                return Object(d.c)(d.a.cooperation.ON_AVATAR_VISIBLE_CHANGE, (function(e) {
                    h(e.detail.visible)
                })), !t || n || u.isMobile && window.APP.isPaginationMode() ? null : Object(s.a)(l.a, {
                    avatarVisible: c
                })
            }))
        },
        "46a8": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("f436"), n.e("59cd"), n.e("edf1"), n.e("0f21"), n.e("3096"), n.e("60b7"), n.e("7889"), n.e("2901")]).then(n.bind(null, "9c664")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        4978: function(e, t, n) {
            "use strict";
            n.d(t, "b", (function() {
                return o
            })), n.d(t, "a", (function() {
                return a
            }));
            var i = n("ac42"),
                o = function(e) {
                    return {
                        type: i.a.SWITCH_WEB_MODE,
                        data: {
                            isWebMode: e
                        }
                    }
                },
                a = function(e) {
                    return {
                        type: i.a.SWITCH_FILE_NAME,
                        data: {
                            isVisible: e
                        }
                    }
                }
        },
        "4b83": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("ddbf"), n.e("39cc")]).then(n.bind(null, "3651")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "558c": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("ddbf"), n.e("f436"), n.e("b531")]).then(n.bind(null, "2739")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        5738: function(e, t, n) {
            "use strict";
            var i = n("93f6"),
                o = n.n(i),
                a = n("a9d8"),
                r = n.n(a),
                s = n("10b1"),
                c = n.n(s),
                l = n("a07e"),
                d = n.n(l),
                u = n("559a"),
                h = n.n(u),
                f = n("6b8d"),
                p = n.n(f),
                m = n("6633"),
                w = n.n(m),
                b = n("1239"),
                v = n("7fe3"),
                g = function() {
                    function e(t, n) {
                        p()(this, e), this.dispatch = n, this.fileId = t, this.ids = new Set([]), this.requestingIds = new Set, this.timer = null, this.eventDispatcher = new v.a
                    }
                    return w()(e, [{
                        key: "request",
                        value: function(e) {
                            var t = this,
                                n = this.requestingIds.has(e);
                            return n || (this.ids.add(e), this._request()), new Promise((function(i, o) {
                                t.eventDispatcher.once(e, (function(e) {
                                    return e instanceof Error ? o(e) : i(e)
                                })), n || setTimeout((function() {
                                    t.eventDispatcher.fire(e, new Error("get comment time out!")), t.requestingIds.delete(e)
                                }), 2e4)
                            }))
                        }
                    }, {
                        key: "_isAttainRequestLimit",
                        value: function(e) {
                            var t = e.size,
                                n = "";
                            return e.forEach((function(e) {
                                n += e
                            })), t >= 50 || n.length >= 1800
                        }
                    }, {
                        key: "_requestHandler",
                        value: function(e) {
                            var t = this;
                            this.dispatch(Object(b.b)({
                                cids: e
                            })).then((function(n) {
                                if (n && !n.error) {
                                    var i = n.response.body.Data || [],
                                        o = {};
                                    i.forEach((function(e) {
                                        o[e.comment_id] = e
                                    })), e.forEach((function(e) {
                                        t.eventDispatcher.fire(e, o[e]), t.requestingIds.delete(e)
                                    }))
                                } else console.error("Error: get comments fail", n.error.message)
                            }))
                        }
                    }, {
                        key: "_request",
                        value: function() {
                            var e = this;
                            if (this._isAttainRequestLimit(this.ids)) {
                                clearTimeout(this.timer);
                                var t = Array.from(this.ids);
                                t.forEach((function(t) {
                                    return e.requestingIds.add(t)
                                })), this._requestHandler(t), this.ids.clear()
                            } else clearTimeout(this.timer), this.timer = setTimeout((function() {
                                var t = Array.from(e.ids);
                                t.forEach((function(t) {
                                    return e.requestingIds.add(t)
                                })), e._requestHandler(t), e.ids.clear()
                            }), 50)
                        }
                    }]), e
                }(),
                _ = function() {
                    function e(t) {
                        p()(this, e), this.ids = [], this.map = {}, this.max = t
                    }
                    return w()(e, [{
                        key: "set",
                        value: function(e, t) {
                            var n = this.ids;
                            if (e) {
                                if (n.length === this.max) {
                                    var i = n.pop();
                                    this._del(i)
                                }
                                this._del(e), this._set(e, t)
                            }
                        }
                    }, {
                        key: "get",
                        value: function(e) {
                            return this.map[e]
                        }
                    }, {
                        key: "clean",
                        value: function() {
                            this.ids = [], this.map = {}
                        }
                    }, {
                        key: "_del",
                        value: function(e) {
                            this.map.hasOwnProperty(e) && (this.ids = this.ids.filter((function(t) {
                                return t != e
                            })), delete this.map[e])
                        }
                    }, {
                        key: "_set",
                        value: function(e, t) {
                            this.ids.push(e), this.map[e] = t
                        }
                    }]), e
                }(),
                E = n("65655"),
                C = n("bb4a"),
                P = n("eae1"),
                O = n("61fb"),
                y = n("9e9d"),
                S = new Set,
                I = function() {
                    function e(t, n, i) {
                        var o = this,
                            a = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : 2e3;
                        p()(this, e), this.commentIdsToWaitRequest = new Set, this.handleEmojiUpdate = function(e) {
                            var t = e.detail,
                                n = t.comment_id,
                                i = t.emoji_id,
                                a = t.user_info,
                                r = t.is_add;
                            if (n && i && a) {
                                var s = o.getCommentCache(n);
                                if (s) {
                                    var c = s.emojis;
                                    if (r)
                                        if (c) {
                                            var l = c[i];
                                            if (l) {
                                                var u = l.users || [];
                                                u.find((function(e) {
                                                    return e.id === a.id
                                                })) || (l.users = [a].concat(h()(u)))
                                            } else c[i] = {
                                                users: [a]
                                            }
                                        } else s.emojis = d()({}, i, {
                                            users: [a]
                                        });
                                    else if (c) {
                                        var f = c[i];
                                        if (f && f.users) {
                                            var p = f.users.findIndex((function(e) {
                                                return e.id === a.id
                                            }));
                                            p > -1 && f.users.splice(p, 1), f.users.length || delete c[i]
                                        }
                                    }
                                }
                            }
                        }, this._decodeUserId = function(e) {
                            if (o.userIdDecodeCache.has(e)) return o.userIdDecodeCache.get(e);
                            var t = Object(y.a)(e);
                            return o.userIdDecodeCache.set(e, t), t
                        }, this.app = i, this.commentsCache = new _(a), this.mergeRequest = new g(t, n), this.fileId = t, this.dispatch = n, this.unReadCommentList = [], this.commentMap = this.app.data.doc.getCommentMapInMainText(), this.app.commentsDataManager = this, window.addEventListener(C.a.comments.COMMENT_EMOJI_UPDATE, this.handleEmojiUpdate), this.userIdDecodeCache = new Map
                    }
                    var t, n, i, a;
                    return w()(e, [{
                        key: "clearAll",
                        value: function() {
                            this.commentMap = null, window.removeEventListener(C.a.comments.COMMENT_EMOJI_UPDATE, this.handleEmojiUpdate)
                        }
                    }, {
                        key: "setCommentCacheObjProperty",
                        value: function(e, t) {
                            this.commentsCache.get(e) || this.commentsCache.set(e, t)
                        }
                    }, {
                        key: "dataFilter",
                        value: function() {
                            var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : [],
                                t = {};
                            return e.filter((function(e) {
                                var n = e.rc_id || e.comment_id || e.local_id || e.key || e.uuId;
                                return !!n && (!t[n] && (t[n] = !0, !0))
                            }))
                        }
                    }, {
                        key: "addComment",
                        value: function(e, t) {
                            var n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : "",
                                i = this,
                                o = arguments[3],
                                a = !(arguments.length > 4 && void 0 !== arguments[4]) || arguments[4],
                                r = window.APP.data.doc.comments.getCommentByCommentId(n),
                                s = n && r ? {
                                    p_comment_id: n
                                } : {};
                            return this.dispatch(Object(b.c)(c()({
                                text: t
                            }, s))).then((function(s) {
                                if (s && !s.error) {
                                    var l = s.response.body;
                                    return l ? (a && i.collectionLength(t), l.content.text = t, n && r && (l.p_comment_id = n, l.isReply = !0), i.app.services.userCommentsManager.docUserCommentsHandle.insertComment(null, l, e, o), i.commentsCache.get(l.comment_id) || i.commentsCache.set(l.comment_id, l), c()({}, l, {
                                        range: e
                                    })) : (i.onAddFail("DATA_ERROR"), !1)
                                }
                                i.onAddFail()
                            })).catch((function(e) {
                                console.log(e), i.onAddFail()
                            }))
                        }
                    }, {
                        key: "addTempComment",
                        value: function(e) {
                            var t, n = this,
                                i = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "";
                            return this.dispatch(Object(E.preCreateComment)({
                                fileid: this.fileId
                            })).then((t = r()(regeneratorRuntime.mark((function t(o) {
                                var a, r, s, l;
                                return regeneratorRuntime.wrap((function(t) {
                                    for (;;) switch (t.prev = t.next) {
                                        case 0:
                                            if (!o || o.error) {
                                                t.next = 17;
                                                break
                                            }
                                            return (a = o.response.body) || n.onAddFail("DATA_ERROR"), r = n.app.data.doc.comments.getCommentByCommentId(i), s = n.app.info, l = {
                                                comment_id: a.id,
                                                content: {
                                                    type: "text",
                                                    text: "",
                                                    duration: 0,
                                                    url: "",
                                                    voicetext: ""
                                                },
                                                time: a.time,
                                                user_info: {
                                                    avatar_url: s.avatar,
                                                    name: s.username,
                                                    id: s.userid
                                                }
                                            }, i && r && (l.p_comment_id = i, l.isReply = !0), n.commentsCache.get(a.id) || n.commentsCache.set(a.id, l), t.next = 10, n.commitComment({
                                                comment_id: a.id
                                            });
                                        case 10:
                                            if (t.sent) {
                                                t.next = 13;
                                                break
                                            }
                                            return t.abrupt("return", !1);
                                        case 13:
                                            return n.app.services.userCommentsManager.docUserCommentsHandle.insertComment(null, l, e), t.abrupt("return", c()({}, l, {
                                                range: e
                                            }));
                                        case 17:
                                            n.onAddFail();
                                        case 18:
                                        case "end":
                                            return t.stop()
                                    }
                                }), t, n)
                            }))), function(e) {
                                return t.apply(this, arguments)
                            })).catch((function(e) {
                                console.log(e)
                            }))
                        }
                    }, {
                        key: "commitComment",
                        value: function(e) {
                            var t = this,
                                n = e.comment_id,
                                i = e.replyId,
                                o = void 0 === i ? "" : i,
                                a = e.text,
                                r = void 0 === a ? "" : a,
                                s = n && this.commentsCache.get(n) || {},
                                l = s.p_comment_id ? s.p_comment_id : o && window.APP.data.doc.comments.getCommentByCommentId(o) && o || "",
                                d = c()({
                                    text: r
                                }, n ? {
                                    cid: n
                                } : {}, l ? {
                                    p_comment_id: l
                                } : {});
                            return this.dispatch(Object(b.c)(d)).then((function(e) {
                                if (e && !e.error && e.response && e.response.body) {
                                    var n = e.response.body,
                                        i = n.comment_id,
                                        a = n.user_info,
                                        s = n.p_comment_id,
                                        l = n.content,
                                        d = void 0 === l ? {} : l,
                                        u = n.time,
                                        h = s || o,
                                        f = {
                                            comment_id: i,
                                            time: u,
                                            user_info: a,
                                            p_comment_id: h,
                                            isReply: !!h,
                                            content: c()({}, d, {
                                                text: d.text || r
                                            })
                                        };
                                    return t.commentsCache.set(i, f), f
                                }
                                return t.onAddFail(), !1
                            })).catch((function(e) {
                                return console.log(e), t.onAddFail(), !1
                            }))
                        }
                    }, {
                        key: "commitTempComment",
                        value: function(e) {
                            var t = e.range,
                                n = (e.text, e.contents),
                                i = e.content,
                                a = (e.commentId, o()(e, ["range", "text", "contents", "content", "commentId"])),
                                r = c()({
                                    contents: n,
                                    content: i
                                }, a);
                            return this.app.services.userCommentsManager.docUserCommentsHandle.insertComment(null, r, t), r
                        }
                    }, {
                        key: "modifyComment",
                        value: function(e) {
                            return this.app.services.userCommentsManager.docUserCommentsHandle.modifyComment(e)
                        }
                    }, {
                        key: "notifyComment",
                        value: function(e) {
                            if (!window.__CONFIG__.wps.isSendCommentMessage) return Promise.resolve();
                            var t = e.id,
                                n = e.isVoice,
                                i = e.text,
                                o = e.duration,
                                a = this.commentsCache.get(t) || {};
                            if (a.isNotified) return Promise.resolve();
                            var r = this.commentsCache.get(a.p_comment_id) || {},
                                s = r.user_info && r.user_info.id,
                                c = [],
                                l = !s;
                            s !== this.app.info.id && c.push(s);
                            var d = {
                                isNew: l,
                                data: {
                                    comment_id: t,
                                    voice_id: t,
                                    type: n ? 1 : 0,
                                    text: i,
                                    duration: o,
                                    user_ids: c
                                }
                            };
                            return a.isNotified = !0, this.dispatch(Object(E.sendCommentNotification)(d)).then((function(e) {
                                return !(!e || e.error) || (a.isNotified = !1, !1)
                            }))
                        }
                    }, {
                        key: "getCommentsSync",
                        value: function(e) {
                            var t = this;
                            return this.dataFilter(e).map((function(e) {
                                var n = e.comment_id,
                                    i = t.commentsCache.get(n);
                                return i && e && (i.content.text = e.content && e.content.text || i.content.text, "text" === i.content.type && (i.content.voicetext = ""), i.time = e.time || i.time), i || e
                            }))
                        }
                    }, {
                        key: "getComments",
                        value: function(e) {
                            var t = this,
                                n = this.dataFilter(e);
                            if (!n) return Promise.resolve([]);
                            var i = [];
                            return n.forEach((function(e) {
                                i.push(t._getComment(e))
                            })), Promise.all(i)
                        }
                    }, {
                        key: "updateCommentCache",
                        value: function(e) {
                            var t = e && e.p_comment_id;
                            if (t) {
                                var n = this.commentsCache.get(t),
                                    i = this.app.data.doc.comments.getCommentByCommentId(t);
                                if (i) {
                                    var o = n || {},
                                        a = o.user_info,
                                        r = o.avatar_url,
                                        s = o.content;
                                    e.p_comment_user_info = {
                                        name: a && a.name || i.author,
                                        avatar: r || "",
                                        user_id: a && a.id || i.comment_userId
                                    }, e.p_comment_type = s && s.type || i.comment_type, e.p_comment_text = s && "text" !== s.type && s.voicetext || i.content, e.p_comment_valid = !0
                                } else e.p_comment_valid = !1;
                                e.p_comment_exist = !0
                            }
                            return e
                        }
                    }, {
                        key: "getCommentCache",
                        value: function(e) {
                            return e ? this.updateCommentCache(this.commentsCache.get(e)) : null
                        }
                    }, {
                        key: "_getComment",
                        value: (a = r()(regeneratorRuntime.mark((function e(t) {
                            var n, i;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (n = t.comment_id || ("comment" == t.uuIdType ? t.uuId : null)) {
                                            e.next = 3;
                                            break
                                        }
                                        return e.abrupt("return", t);
                                    case 3:
                                        if (!(i = this.commentsCache.get(n))) {
                                            e.next = 8;
                                            break
                                        }
                                        return i.content.text = t.content && t.content.text || i.content.text, i.time = t.time || i.time, e.abrupt("return", i);
                                    case 8:
                                        if (!1 !== i) {
                                            e.next = 10;
                                            break
                                        }
                                        return e.abrupt("return", t);
                                    case 10:
                                        return e.prev = 10, e.next = 13, this.mergeRequest.request(n);
                                    case 13:
                                        if (i = e.sent) {
                                            e.next = 17;
                                            break
                                        }
                                        return this.commentsCache.set(n, !1), e.abrupt("return", t);
                                    case 17:
                                        i.content.text = i.content.text || t && t.content || "", i.user_info.avatar = i.user_info.avatar_url || i.user_info.avatar, delete i.user_info.avatar_url, t && t.range && (i.range = t.range), i.isNotified = !0, this.commentsCache.get(n) || (this.commentsCache.set(i.comment_id, i), this.app.commentsDataManager = this), e.next = 29;
                                        break;
                                    case 25:
                                        e.prev = 25, e.t0 = e.catch(10), console.log("request comment error:", e.t0), i = t;
                                    case 29:
                                        return e.abrupt("return", i);
                                    case 30:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this, [
                                [10, 25]
                            ])
                        }))), function(e) {
                            return a.apply(this, arguments)
                        })
                    }, {
                        key: "onAddFail",
                        value: function() {
                            window.collection("webcomment", {
                                area: this.app.data.selection.selInfo.getTrackArea(),
                                result: "fail",
                                type: "normal"
                            }), window.APP.workspace.showToast("error", _i18n("", "Submission failed. Please enter again!", "el84er"))
                        }
                    }, {
                        key: "collectionLength",
                        value: function(e) {
                            var t = Math.ceil(e.length);
                            t > 0 ? t > 20 && (t = 21) : t = 0, window.collection("webcomment", {
                                area: this.app.data.selection.selInfo.getTrackArea(),
                                result: "success",
                                type: "normal"
                            })
                        }
                    }, {
                        key: "_getUnReadOtherUserComments",
                        value: (i = r()(regeneratorRuntime.mark((function e(t) {
                            var n, i = this;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return n = [], e.next = 3, this.getComments(t);
                                    case 3:
                                        return e.sent.forEach((function(e, o) {
                                            e.user_info ? e.user_info.id !== i.app.info.userid && n.push(t[o]) : e.author !== i.app.info.username && n.push(t[o])
                                        })), n = n.filter((function(e) {
                                            return e.date > i._lastReviewTime
                                        })), e.abrupt("return", n);
                                    case 7:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return i.apply(this, arguments)
                        })
                    }, {
                        key: "_updateLastReviewTime",
                        value: function() {
                            var e = this,
                                t = ((window.__WPSENV__ || {}).file_info || {}).file.id || this.fileId;
                            return this.dispatch(Object(E.updateLastReviewTime)(t)).then((function(t) {
                                if (t && !t.error) {
                                    var n = t.response.body;
                                    e._lastReviewTime = n.pre_read_time || 0
                                }
                            })).catch((function(e) {
                                console.error("Error:", e)
                            }))
                        }
                    }, {
                        key: "getLatestUnReadComments",
                        value: (n = r()(regeneratorRuntime.mark((function e() {
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (this._lastReviewTime) {
                                            e.next = 16;
                                            break
                                        }
                                        if (0 !== Object.keys(this.commentMap).length) {
                                            e.next = 3;
                                            break
                                        }
                                        return e.abrupt("return", this.unReadCommentList);
                                    case 3:
                                        return e.next = 5, this._updateLastReviewTime();
                                    case 5:
                                        if (0 === this._lastReviewTime) {
                                            e.next = 11;
                                            break
                                        }
                                        return e.next = 8, this._getUnReadOtherUserComments(Object.values(this.commentMap));
                                    case 8:
                                        this.unReadCommentList = e.sent, e.next = 14;
                                        break;
                                    case 11:
                                        return e.next = 13, this._getUnReadOtherUserComments(Object.values(this.commentMap));
                                    case 13:
                                        this.unReadCommentList = e.sent;
                                    case 14:
                                        this.unReadCommentList.sort((function(e, t) {
                                            return t.date - e.date
                                        })), this.unReadCommentList.length = Math.min(this.unReadCommentList.length, 3);
                                    case 16:
                                        return e.abrupt("return", this.unReadCommentList);
                                    case 17:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function() {
                            return n.apply(this, arguments)
                        })
                    }, {
                        key: "handleCommentUpdate",
                        value: (t = r()(regeneratorRuntime.mark((function e(t) {
                            var n, i, o, a, r, s, c, l, d;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (n = this.app.data.doc.getCommentMapInMainText(), i = Object.keys(n), o = Object.keys(this.commentMap), !t) {
                                            e.next = 14;
                                            break
                                        }
                                        return e.next = 6, this._updateLastReviewTime();
                                    case 6:
                                        return a = new Set(o), r = i.filter((function(e) {
                                            return !a.has(e)
                                        })), e.next = 10, this._getUnReadOtherUserComments(r.map((function(e) {
                                            return n[e]
                                        })));
                                    case 10:
                                        (s = e.sent).length && (this.unReadCommentList = [].concat(h()(this.unReadCommentList), h()(s)).sort((function(e, t) {
                                            return t.date - e.date
                                        })), this.unReadCommentList.length = Math.min(this.unReadCommentList.length, 3), C.a.dispatchEvent(C.a.comments.UNREAD_COMMENT_APPENDED, {
                                            data: this.unReadCommentList
                                        })), e.next = 19;
                                        break;
                                    case 14:
                                        c = new Set(i), l = o.filter((function(e) {
                                            return !c.has(e)
                                        })), d = this.unReadCommentList.filter((function(e) {
                                            return !l.includes(e.comment_id) && !l.includes(e.rc_id)
                                        })), this.unReadCommentList.length > d && C.a.dispatchEvent(C.a.comments.UNREAD_COMMENT_DELETED, {
                                            data: d
                                        }), this.unReadCommentList = d;
                                    case 19:
                                        this.commentMap = n;
                                    case 20:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return t.apply(this, arguments)
                        })
                    }, {
                        key: "onInsertComment",
                        value: function() {
                            this.handleCommentUpdate(!0)
                        }
                    }, {
                        key: "onDeleteComment",
                        value: function() {
                            this.handleCommentUpdate(!1)
                        }
                    }, {
                        key: "addEditingCommentToGetOnlineData",
                        value: function(e) {
                            this.commentIdsToWaitRequest.add(e)
                        }
                    }, {
                        key: "removeEditingCommentToGetOnlineData",
                        value: function(e) {
                            this.commentIdsToWaitRequest.delete(e)
                        }
                    }, {
                        key: "getUserInfoByCommentId",
                        value: function(e) {
                            return this.getUserInfoByCommentVO({
                                comment_id: e
                            })
                        }
                    }, {
                        key: "getUserInfoByCommentVO",
                        value: function(e) {
                            var t = void 0;
                            try {
                                var n = void 0;
                                if (e.comment_userId && (n = e.comment_userId), !n && e.comment_id) {
                                    var i = this.app.data.doc.comments.getCommentByCommentId(e.comment_id);
                                    i && (n = Object(P.getCommentUserIdByCommentBody)(i.body))
                                }
                                if (n) {
                                    var o = Object(O.c)([n])[n];
                                    o || (o = this.app.data.selection.selCoop.coopInfo.coopInfos.find((function(e) {
                                        return e.userid === n
                                    })) || this.app.data.selection.selCoop.coopInfo.cooperCenter._users.get(n)), o || (o = Object(O.d)([n])[n]), o ? t = {
                                        id: o.id || o.userid,
                                        name: o.name || o.username || o.member.name,
                                        avatar: o.avatar || o.member.avatar,
                                        real_userid: o.real_userid
                                    } : S.has(n) || (S.add(n), window.__WPSENV__.reduxDispatch(Object(O.g)([n], !0, !1)))
                                }
                            } catch (e) {
                                console.error("failed to get user info by comment vo:", e)
                            }
                            return t
                        }
                    }]), e
                }();
            t.a = I
        },
        "5c5d": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("ddbf"), n.e("8c4c")]).then(n.bind(null, "6fdf")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "640e": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("f436"), n.e("60b7"), n.e("7b91")]).then(n.bind(null, "d3a6")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        65655: function(e, t, n) {
            "use strict";
            n.r(t), n.d(t, "changeCommentDialogVisible", (function() {
                return o
            })), n.d(t, "setCommentDialogData", (function() {
                return a
            })), n.d(t, "setCommentDialogLeft", (function() {
                return r
            })), n.d(t, "preCreateComment", (function() {
                return s
            })), n.d(t, "postComments", (function() {
                return c
            })), n.d(t, "sendCommentNotification", (function() {
                return l
            })), n.d(t, "updateLastReviewTime", (function() {
                return d
            }));
            var i = n("4ba3"),
                o = function(e, t) {
                    return function(n) {
                        n({
                            type: i.a.COMMENT_DIALOG_VISIBLE,
                            visible: e,
                            focus: t
                        })
                    }
                },
                a = function(e) {
                    return function(t) {
                        t({
                            type: i.a.SETCOMMENT_DIALOG_DATA,
                            data: e
                        })
                    }
                },
                r = function(e) {
                    return function(t) {
                        t({
                            type: i.a.SETCOMMENT_DIALOG_LEFT,
                            data: e
                        })
                    }
                },
                s = function(e) {
                    var t = e.fileid;
                    return {
                        types: i.a.HTTP_TYPES,
                        autoErrorToast: !1,
                        ignoreNotLogin: !0,
                        callAPI: function(e) {
                            return e.post("/api/v3/office/file/" + t + "/comment/precreate").end()
                        }
                    }
                },
                c = function(e) {
                    var t = e.fileid,
                        n = e.file,
                        o = e.duration,
                        a = e.timeout,
                        r = e.text,
                        s = e.replyId,
                        c = e.id;
                    a = a || 3e4;
                    var l = {
                        type: "text"
                    };
                    return n && (a = 18e4, l.type = "voice"), o && (l.duration = o), r && (l.text = r), s && (l.p_comment_id = s), c && (l.cid = c), {
                        types: i.a.HTTP_TYPES,
                        autoErrorToast: !1,
                        callAPI: function(e) {
                            var i = e.post("/api/v3/office/file/" + t + "/comment");
                            return n && i.attach("file", n), i.fields(l), i.timeout(a).end()
                        }
                    }
                },
                l = function(e) {
                    var t = e.isNew,
                        n = e.data,
                        o = t ? "new_comment" : "reply_comment";
                    return {
                        types: i.a.HTTP_TYPES,
                        autoErrorToast: !1,
                        callAPI: function(e) {
                            return e.post("/api/kdocs/notification/" + window.urlFileId + "/normal/" + o).send(n).end()
                        }
                    }
                },
                d = function(e) {
                    return {
                        types: i.a.HTTP_TYPES,
                        autoErrorToast: !1,
                        ignoreNotLogin: !0,
                        callAPI: function(t) {
                            return t.put("/api/v3/office/file/" + e + "/comment/log").end()
                        }
                    }
                }
        },
        6598: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("798c")]).then(n.bind(null, "81ca")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "6d1b": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("ddbf"), n.e("f756"), n.e("0692")]).then(n.bind(null, "690c")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        7360: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("59cd"), n.e("df33")]).then(n.bind(null, "c276")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "73b3": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("5fd1")]).then(n.bind(null, "b708")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "779b": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("f756"), n.e("f436"), n.e("2175")]).then(n.bind(null, "84e0")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "7ec1": function(e, t, n) {
            "use strict";
            n.d(t, "b", (function() {
                return o
            })), n.d(t, "a", (function() {
                return a
            }));
            var i = n("d348");

            function o(e) {
                var t = window.APP.data.selection,
                    n = window.APP.editor,
                    o = t.selContext.isInHeaderFooter,
                    a = t.selContext.isInMainText,
                    r = t.selContext.isInFootnoteOrEndnote,
                    s = t.selContext.isInFootnote,
                    c = t.selContext.isInEndnote,
                    l = !!t.activeShapeIdxPath,
                    d = t.selInfo.info,
                    u = t.getNormalRange(),
                    h = d.isPoint,
                    f = d.inTable,
                    p = d.containDrawing,
                    m = d.begin,
                    w = d.end,
                    b = d.isInTextbox,
                    v = d.containDrawingWithoutEmbed,
                    g = d.isTextboxSelected,
                    _ = d.isTextboxLRTextflow,
                    E = d.containsTableTextFrame,
                    C = d.rowSelected,
                    P = d.containNotAllowedNonNestControl,
                    O = d.isAllowInsertWithControl,
                    y = d.isAllowFormatWithControl,
                    S = d.isAllowInsertDatetimeWithControl,
                    I = d.isInReadonlyDocumentField,
                    T = d.inOMath,
                    k = d.isSelectionRangeNonEditable,
                    A = d.isAllowInsertRepeatSecCtrl,
                    R = d.columnCnt,
                    N = d.rowCnt,
                    x = d.cells,
                    L = d.isAllowInsertPicWithControl,
                    M = d.selectMulPapxs,
                    D = d.forbidInsertControl,
                    F = d.cellsSelected,
                    j = d.isPapxNonEditable,
                    B = window.APP.formatContentController,
                    H = window.APP.data.doc.isSubdocEmpty(m),
                    W = B.checkIsInContentControl(m) || !h && B.checkIsInContentControl(w - 1),
                    U = window.APP.restrictEditHandler,
                    G = U.isInFormProtectMode,
                    V = U.isInReadonlyProtectMode,
                    z = U.isInRevisionProtectMode,
                    J = U.isInCommentProtectMode,
                    q = U.isRestrictProtectOn,
                    K = G || V || J,
                    Y = G && !W,
                    Q = t.selInfo.isHitOnCtrl(),
                    X = Q || {},
                    Z = X.isHitOnDatetime,
                    $ = X.isHitOnRichText,
                    ee = X.isHitOnPicture,
                    te = X.isHitOnRepeatSec,
                    ne = X.isIncludedByPicCtrl,
                    ie = Q.isHitOnInlineCtrl,
                    oe = Q.isHitAroundBlockCtrl,
                    ae = {
                        isInTable: t.selInfo.isInTable(),
                        hasTable: t.selInfo.hasTable(),
                        isTotalInTable: t.selInfo.isTotalInTable()
                    },
                    re = t.selInfo.getHyperlink(),
                    se = window.APP.editor.separatorLine.getActiveSeparatorLine(),
                    ce = window.APP.data.doc.allowContentControl,
                    le = t.selContext.isParagraphSetting,
                    de = t.selInfo._crossCell(m, w),
                    ue = t.selShapes,
                    he = ue && 1 === ue.length && ue[0].isPicture,
                    fe = ue && (ue.length > 1 || ue[0].isGroup),
                    pe = ue && 1 === ue.length && !ue[0].has_textbox,
                    me = t.activeCatalogs && t.activeCatalogs.length,
                    we = t.crossCatalog(),
                    be = t.isAutoNumSelected,
                    ve = B.checkIsAllowInsertObjInControl(u.pos),
                    ge = ve.allowInsertObj,
                    _e = ve.allowInsertNonNestControls,
                    Ee = window.APP.restrictEditHandler.checkIsMainTextRangeException(u),
                    Ce = window.__CONFIG__.wps.allowInsertEmbedObjectInFormProtectMode,
                    Pe = ge && (!G && O && n.allowInsertHyperlink() || G && W && O) && !I && !k && !T && !fe,
                    Oe = !G && !n.canApplyDatetime() || Y || G || !S || I || k || T || fe,
                    ye = G && !W,
                    Se = ye || !y || k || I || fe || pe,
                    Ie = ye || !y || G && W,
                    Te = ye || !y || fe || pe,
                    ke = !ge || ($ || te) && ie || oe || G || !O || g || I || k || T || fe,
                    Ae = G || I || k || (V || J) && k && !Ee,
                    Re = o || b || r || E,
                    Ne = !ge && !ne || (Ce ? Y : G) || I || k || h && ee || !L || T,
                    xe = !ge || Y || G || !O || I || k || T,
                    Le = !ge || oe || ($ || te) && ie || ae.isInTable || G || !O || (b || g) && !_ || I || k || T || fe,
                    Me = !ge || (Ce ? Y : G) || !O || k || I || T || l && !se || de || me || re || we,
                    De = Y || !O || k || I || fe,
                    Fe = Y || k || I || !ge && !ne || h && ee || !L || G || fe || T,
                    je = K,
                    Be = !ce || G || !O || e || I || k || T || ae.hasTable && !C && x && !(1 === R && 1 === N) || D || window.__CONFIG__.wps.disableRichTextWithFloatingImages && v || !ge,
                    He = !q && (!O || e || I || k || T || ae.hasTable && !C && x && !(1 === R && 1 === N) || D || v || !ge || d.controlInfo.isHitOnLimitArea),
                    We = Be || !h && !he && !(F && 1 === R && 1 === N) || !_e,
                    Ue = Be || !_e || P || p || M,
                    Ge = Be || !A,
                    Ve = Be || !_e || P || p || M,
                    ze = G || !O || I || k,
                    Je = G || !O || !ge || de || k || I || o || b || r || f || l || T || fe,
                    qe = G || k || I || fe,
                    Ke = !a,
                    Ye = !a || Z || W || G || g || k,
                    Qe = !(a || c) || Z || W || G || k || (V || J) && !Ee,
                    Xe = !(a || s) || Z || W || G || k || (V || J) && !Ee,
                    Ze = r || b || o && b,
                    $e = n.isAllowMergeCells(!0),
                    et = n.isAllowSplitCells(!0),
                    tt = x && (x[0].length > 1 || x.length > 1),
                    nt = t.selInfo.info.isCellsContinuous && (tt || et),
                    it = ae.isTotalInTable ? t.selInfo.getVerticalAlignment() : null,
                    ot = k || !a || G || o || ae.isInTable || W || !O,
                    at = b || g || ue || be || F || f || o || G || r || k,
                    rt = t.selAlter,
                    st = !(rt && rt.isSelectAllValid());
                return {
                    table: ae,
                    hyperLink: re,
                    separatorLine: se,
                    allowInsertHyperlink: Pe,
                    isTemplate: e,
                    inRestrictEditMode: G,
                    isInReadonlyProtectMode: V,
                    isInCommentProtectMode: J,
                    isInRevisionProtectMode: z,
                    isSelectionRangeNonEditable: k,
                    disableInsertDatetime: Oe,
                    disableInsertBreak: ke,
                    disableInsertSectionBreak: Ae,
                    onlySupportLineBreak: Re,
                    disableInsertPic: Ne,
                    disableInsertGeomerty: xe,
                    disableInsertSheet: Le,
                    disableInsertSplit: Me,
                    disableInsertSymbol: De,
                    disableInsertProcess: Fe,
                    disableInsertControl: ze,
                    disableControls: Be,
                    disableInsertProtectionArea: He,
                    disablePictureControls: We,
                    disablePureTextControls: Ue,
                    disableRepeatSecControls: Ge,
                    disableOtherControls: Ve,
                    disableInsertCatalog: Je,
                    disableWaterMark: je,
                    disableLineNumber: Ke,
                    disableFontControl: Se,
                    disableFormatPainter: Ie,
                    disableStartAlignment: Te,
                    isInFormatContent: W,
                    isPoint: h,
                    isAllowFormatWithControl: y,
                    isSubdocEmpty: H,
                    disableBookmark: qe,
                    isParagraphSetting: le,
                    disableFootnoteEndnoteInsert: Ye,
                    disableEndnoteSetting: Qe,
                    disableFootnoteSetting: Xe,
                    disablePageMarginSetting: Ze,
                    enableCollapse: window.__CONFIG__.wps.enableCollapseHeader && i.a.isEnableCollapse(window.officeType),
                    showMergeOrSplitCells: nt,
                    isAllowMergeCells: $e,
                    isAllowSplitCells: et,
                    vertAlign: it,
                    isPapxNonEditable: j,
                    disableInsertPage: ot,
                    disableColumnsSetting: at,
                    disableSelectAll: st
                }
            }

            function a() {
                var e = window.APP.data.selection,
                    t = !1,
                    n = !1;
                if (!e || !e.selInfo) return {
                    listType: void 0,
                    list: void 0,
                    fontName: "",
                    fontSize: "",
                    fontColor: "",
                    isSelMulShapes: t,
                    isSelShapeWithoutTextbox: n
                };
                var i = e.selInfo,
                    o = e.selShapes,
                    a = i.getSelectionInfo(),
                    r = i.getList(a.isTextboxSelected ? [a.textbox] : void 0),
                    s = i.getListType(a.isTextboxSelected ? [a.textbox] : void 0);
                return o && (o.length > 1 || o[0].isGroup ? t = !0 : 1 == o.length && (n = !o[0].has_textbox)), {
                    fontName: i.getName(),
                    fontSize: i.getSize() ? i.getSize() / 20 : "",
                    fontColor: i.getColor(),
                    fontBold: i.getBold(),
                    listType: s,
                    list: r,
                    isSelMulShapes: t,
                    isSelShapeWithoutTextbox: n
                }
            }
        },
        "7ed2": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("f436"), n.e("60b7"), n.e("6497")]).then(n.bind(null, "9959")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        8055: function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return d
            })), n.d(t, "c", (function() {
                return u
            })), n.d(t, "b", (function() {
                return h
            }));
            var i, o = n("a07e"),
                a = n.n(o),
                r = n("5908"),
                s = n.n(r),
                c = n("1a05");
            n.d(t, "d", (function() {
                return c.a
            }));
            var l = s.a.size24,
                d = (i = {}, a()(i, c.a.history, {
                    name: "history",
                    iconType: l.topbar_history,
                    title: _i18n("", "Collaboration Record", "6f17kj")
                }), a()(i, c.a.font, {
                    name: "font",
                    iconType: l.topbar_font,
                    title: _i18n("", "Text Properties", "g0fzdh")
                }), a()(i, c.a.exportPdf, {
                    name: "exportPdf",
                    iconType: l.wps_export_pdf,
                    title: _i18n("", "Export as PDF", "c3nwnq")
                }), a()(i, c.a.exportImg, {
                    name: "exportImg",
                    iconType: l.wps_export_img,
                    title: _i18n("", "Export as Picture", "c3nsh3")
                }), [c.a.history, c.a.font, c.a.cooper, c.a.bookmark, c.a.officialDocumentField, c.a.newAreaProtection]),
                u = {
                    min: 0,
                    normal: 0,
                    max: 314,
                    guide: 322
                },
                h = [c.a.history, c.a.cooper]
        },
        8081: function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return v
            }));
            var i = n("ef68"),
                o = n("4a1f");

            function a() {
                var e = {
                    breadcrumbSize: window.__CONFIG__.wps.tracerBreadcrumbSize,
                    eventToKmon: window.__CONFIG__.wps.tracerEventToKmon,
                    eventToConsole: window.__CONFIG__.wps.tracerEventToConsole,
                    loafEnabled: window.__CONFIG__.wps.tracerLoafEnabled,
                    loafBufferTime: window.__CONFIG__.wps.tracerLoafBufferTime,
                    loafScriptDurationThreshold: window.__CONFIG__.wps.tracerLoafScriptDurationThreshold
                };
                if (!(o.isIE || o.isWpsClient && o.isWindows)) try {
                    var t = new URL(window.location.href),
                        n = new URLSearchParams(t.search).get("wps_config_tracer");
                    n && (e = Object(i.__assign)(Object(i.__assign)({}, e), JSON.parse(n)))
                } catch (e) {
                    console.error("failed to parse tracerConfig from url", e)
                }
                return e
            }
            var r = function() {
                    function e(e, t) {
                        void 0 === t && (t = []), this.breadcrumb = [], this.config = e, this.transports = t
                    }
                    return e.prototype.error = function(e, t) {
                        this.send({
                            message: e,
                            level: "error",
                            data: t
                        })
                    }, e.prototype.info = function(e, t) {
                        this.send({
                            message: e,
                            level: "info",
                            data: t
                        })
                    }, e.prototype.debug = function(e, t) {
                        this.breadcrumb.push({
                            message: e,
                            level: "debug",
                            data: t
                        })
                    }, e.prototype.shrinkBreadcrumb = function() {
                        this.breadcrumb.length > 2 * this.config.breadcrumbSize && (this.breadcrumb = this.breadcrumb.slice(0, this.config.breadcrumbSize))
                    }, e.prototype.send = function(e) {
                        try {
                            this.shrinkBreadcrumb();
                            var t = this.breadcrumb.slice(0, this.config.breadcrumbSize);
                            this.transports.forEach((function(n) {
                                try {
                                    n.send(e, t)
                                } catch (e) {
                                    console.error("failed to send trace event", e)
                                }
                            })), this.breadcrumb.push(e)
                        } catch (e) {
                            console.error("failed to send trace event", e)
                        }
                    }, e
                }(),
                s = function() {
                    function e() {}
                    return e.prototype.send = function(e, t) {
                        "error" === e.level ? console.error(e.message, e.data, t) : "info" === e.level && console.info(e.message, e.data, t)
                    }, e
                }(),
                c = function() {
                    function e() {}
                    return e.prototype.send = function(e, t) {
                        try {
                            window.collectionKmon({
                                type: e.message,
                                value: e.data && e.data instanceof Object ? Object(i.__assign)(Object(i.__assign)({}, e.data), {
                                    breadcrumb: encodeURIComponent(JSON.stringify(t))
                                }) : e.data
                            })
                        } catch (e) {
                            console.error("KmonTraceTransport: failed to send trace event to kmon", e)
                        }
                    }, e
                }(),
                l = [],
                d = a();
            d.eventToKmon && l.push(new c), d.eventToConsole && l.push(new s);
            var u = new r(d, l);
            var h = n("31f1");
            var f = function() {
                    function e(e) {
                        var t = this;
                        this.provider = e, this.subscribers = new Set, this.destroy = function() {
                            t.stateSubscription.unsubscribe(), t.subscribers.clear()
                        }, this.subscribe = function(e) {
                            return t.subscribers.add(e), {
                                unsubscribe: function() {
                                    t.subscribers.delete(e)
                                }
                            }
                        }, this.onChanged = function(e) {
                            t.subscribers.forEach((function(t) {
                                try {
                                    t(e)
                                } catch (e) {
                                    console.error("failed to call visibility state callback", e)
                                }
                            }))
                        }, this.stateSubscription = this.provider.subscribe(this.onChanged)
                    }
                    return Object.defineProperty(e.prototype, "value", {
                        get: function() {
                            return this.provider.value
                        },
                        enumerable: !1,
                        configurable: !0
                    }), e
                }(),
                p = function() {
                    function e() {
                        var e = this;
                        this.value = Object.freeze({
                            visible: this.getVisible(),
                            timestamp: performance.now()
                        }), this.subscribe = function(t) {
                            var n = function() {
                                e.value = Object.freeze({
                                    visible: e.getVisible(),
                                    timestamp: performance.now()
                                }), t(e.value)
                            };
                            return window.addEventListener("focus", n), window.addEventListener("blur", n), {
                                unsubscribe: function() {
                                    window.removeEventListener("focus", n), window.removeEventListener("blur", n)
                                }
                            }
                        }
                    }
                    return e.prototype.getVisible = function() {
                        return document.hasFocus()
                    }, e
                }(),
                m = function() {
                    var e = this;
                    this.value = Object.freeze({
                        visible: b(),
                        timestamp: performance.now()
                    }), this.subscribe = function(t) {
                        var n = function() {
                            e.value = Object.freeze({
                                visible: b(),
                                timestamp: performance.now()
                            }), t(e.value)
                        };
                        return document.addEventListener(w(), n), {
                            unsubscribe: function() {
                                document.removeEventListener(w(), n)
                            }
                        }
                    }
                };

            function w() {
                return "hidden" in document ? "visibilitychange" : "webkitHidden" in document ? "webkitvisibilitychange" : "mozHidden" in document ? "mozvisibilitychange" : "msHidden" in document ? "msvisibilitychange" : "visibilitychange"
            }

            function b() {
                return "hidden" in document ? !document.hidden : "webkitHidden" in document ? !document.webkitHidden : "mozHidden" in document ? !document.mozHidden : "msHidden" in document ? !document.msHidden : "visible" === document.visibilityState
            }

            function v() {
                return a().loafEnabled ? new _({
                    tracer: u,
                    config: a(),
                    visibilityStateSubject: o.isWps2019 && o.isWindows && !o.isSupportVisibleChanged ? new f(new p) : new f(new m),
                    loafObserver: (n = "long-animation-frame", (null === (t = null === (e = null === window || void 0 === window ? void 0 : window.PerformanceObserver) || void 0 === e ? void 0 : e.supportedEntryTypes) || void 0 === t ? void 0 : t.includes(n)) ? {
                        subscribe: function(e) {
                            var t = new PerformanceObserver((function(t) {
                                t.getEntries().forEach((function(t) {
                                    t.entryType === n && e(t)
                                }))
                            }));
                            return t.observe({
                                entryTypes: [n]
                            }), {
                                unsubscribe: function() {
                                    t.disconnect(), e = null
                                }
                            }
                        }
                    } : {
                        subscribe: function() {
                            return {
                                unsubscribe: function() {}
                            }
                        }
                    }),
                    pluginConfigMap: E(),
                    sourcemap: h.a
                }) : null;
                var e, t, n
            }
            var g, _ = function() {
                function e(e) {
                    var t = this;
                    this.loafEvents = [], this.destroy = function() {
                        t.stop(), t.loafEvents = [], t.params.visibilityStateSubject.destroy()
                    }, this.trace = function() {
                        t.loafEvents.splice(0).forEach((function(e) {
                            t.params.tracer.info("wps_loaf", {
                                duration: e.duration,
                                blockingDuration: e.blockingDuration,
                                renderStart: e.renderStart,
                                styleAndLayoutStart: e.styleAndLayoutStart,
                                firstUIEventTimestamp: e.firstUIEventTimestamp
                            }), (e.scripts || []).forEach((function(e) {
                                var n;
                                if (e && e instanceof Object && !(e.duration < t.params.config.loafScriptDurationThreshold) && (t.params.tracer.info("wps_loaf_script", {
                                        startTime: e.startTime,
                                        executionStart: e.executionStart,
                                        forcedStyleAndLayoutDuration: e.forcedStyleAndLayoutDuration,
                                        pauseDuration: e.pauseDuration,
                                        sourceURL: e.sourceURL,
                                        sourceFunctionName: e.sourceFunctionName,
                                        sourceCharPosition: e.sourceCharPosition,
                                        invoker: e.invoker,
                                        invokerType: e.invokerType,
                                        duration: e.duration
                                    }), e.sourceURL && e.sourceCharPosition))
                                    if (e.sourceURL.includes("/writer/")) {
                                        t.traceScriptSource(g.writer, e);
                                        var i = t.params.sourcemap.find(e.sourceURL, e.sourceCharPosition);
                                        i && t.traceScriptModule(i, e)
                                    } else if (e.sourceURL.includes("/plugin/")) {
                                    var o = e.sourceURL.split("/").pop().split(".")[0],
                                        a = null === (n = t.params.pluginConfigMap[o]) || void 0 === n ? void 0 : n.pluginType;
                                    a && t.traceScriptSource("plugin_".concat(a), e)
                                }
                            }))
                        }))
                    }, this.traceScriptSource = function(e, n) {
                        var i, o = n.sourceURL.split("/").pop();
                        t.params.tracer.info("wps_loaf_source_".concat(e, "_").concat(o, "_").concat(n.sourceCharPosition), ((i = {
                            owner: e
                        })["owner_".concat(e)] = n.duration, i.duration = n.duration, i["duration_bucket_".concat(t.getScriptDurationBucket(n.duration))] = 1, i.sourceURL = n.sourceURL, i.sourceCharPosition = n.sourceCharPosition, i.file = o, i["file_".concat(o)] = n.duration, i["pos_".concat(n.sourceCharPosition)] = n.duration, i))
                    }, this.traceScriptModule = function(e, n) {
                        var i;
                        t.params.tracer.info("wps_loaf_module_".concat(e), ((i = {
                            module: e
                        })["module_".concat(e)] = n.duration, i.duration = n.duration, i["duration_bucket_".concat(t.getScriptDurationBucket(n.duration))] = 1, i.sourceURL = n.sourceURL, i.sourceCharPosition = n.sourceCharPosition, i))
                    }, this.params = e, this.stop = this.start()
                }
                return e.prototype.start = function() {
                    var e, t, n, i = this,
                        o = this.params.loafObserver.subscribe((function(e) {
                            e && e instanceof Object && i.params.visibilityStateSubject.value.visible && i.params.visibilityStateSubject.value.timestamp <= e.startTime && i.loafEvents.push(e)
                        })).unsubscribe,
                        a = (e = function() {
                            try {
                                i.trace()
                            } catch (e) {
                                i.params.tracer.error("wps_loaf_collector_error", {
                                    error: e
                                })
                            }
                        }, t = this.params.config.loafBufferTime, n = null, function i() {
                            n = window.setTimeout((function() {
                                var t = performance.now();
                                try {
                                    e(t)
                                } catch (e) {
                                    console.error(e)
                                }
                                null !== n && i()
                            }), t)
                        }(), function() {
                            null !== n && (clearTimeout(n), n = null)
                        });
                    return function() {
                        o(), a()
                    }
                }, e.prototype.getScriptDurationBucket = function(e) {
                    return e < 100 ? "lt100" : e < 200 ? "ge100_lt200" : e < 300 ? "ge200_lt300" : e < 400 ? "ge300_lt400" : e < 500 ? "ge400_lt500" : e < 1e3 ? "ge500_lt1000" : "ge1000"
                }, e
            }();

            function E() {
                var e, t = {},
                    n = null === (e = null === window || void 0 === window ? void 0 : window.__PLUGINCONFIG__) || void 0 === e ? void 0 : e.plugin;
                return Array.isArray(n) ? (n.forEach((function(e) {
                    e.id && (t[e.id] = e)
                })), t) : null
            }! function(e) {
                e.writer = "writer", e.public = "public", e.kdocs = "kdocs", e.plugin = "plugin", e.other = "other"
            }(g || (g = {}))
        },
        8096: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("f436"), n.e("59cd"), n.e("edf1"), n.e("3096"), n.e("60fb")]).then(n.bind(null, "a7128")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "80ba": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("ddbf"), n.e("f756"), n.e("6894")]).then(n.bind(null, "2a4b")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "8a8c": function(e, t, n) {
            e.exports = function(e, t) {
                n.e("33e3").then(n.bind(null, "0b69")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "8be7": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return o
            }));
            var i = n("d923"),
                o = new function() {
                    var e = this;
                    this.onPageInitialization = function() {
                        var t = Object(i.b)();
                        t && Object(i.a)(t) && window.collection("doc_revisewother_result", {
                            phase: "page_initialization",
                            revise_status: "unknown",
                            account_type: e.getAccountType()
                        })
                    }, this.onRevisionMenuInitialization = function() {
                        window.collection("doc_revisewother_result", {
                            phase: "revision_menu_initialization",
                            result: e.isRevisionOn() ? "success" : "fail",
                            revise_status: e.getReviseStatus(),
                            account_type: e.getAccountType()
                        })
                    }, this.onSuccess = function() {
                        window.collection("doc_revisewother_result", {
                            phase: "revision_start_result",
                            result: "success",
                            revise_status: e.getReviseStatus(),
                            account_type: e.getAccountType()
                        })
                    }, this.onFail = function() {
                        window.collection("doc_revisewother_result", {
                            phase: "revision_start_result",
                            result: "fail",
                            revise_status: e.getReviseStatus(),
                            account_type: e.getAccountType()
                        })
                    }, this.getReviseStatus = function() {
                        return e.isRevisionOn() ? "revise_open" : "revise_closed"
                    }, this.isRevisionOn = function() {
                        return !!window.APP.data.doc.textStream.getRevisionTextStream().isTrackingChanges
                    }, this.getAccountType = function() {
                        var e, t, n;
                        return (null === (n = null === (t = null === (e = null === window || void 0 === window ? void 0 : window.__WPSENV__) || void 0 === e ? void 0 : e.file_info) || void 0 === t ? void 0 : t.user) || void 0 === n ? void 0 : n.company_id) ? "company" : "personal"
                    }
                }
        },
        "8c1d": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("b248"), n.e("33a7"), n.e("ddbf"), n.e("59cd"), n.e("60b7"), n.e("2263")]).then(n.bind(null, "9ef9")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "8cd3": function(e, t, n) {
            e.exports = function(e, t) {
                n.e("1d39").then(n.bind(null, "469b")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "9dfa": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("f436"), n.e("0f21"), n.e("a40f")]).then(n.bind(null, "8aed")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "9f13": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("f436"), n.e("59cd"), n.e("7889"), n.e("88c2")]).then(n.bind(null, "8ec0f")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        a5d98: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("d0ee")]).then(n.bind(null, "5944")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        a624: function(e, t, n) {
            e.exports = function(e, t) {
                n.e("9bab").then(n.bind(null, "54ba")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        a679b: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("bcc7")]).then(n.bind(null, "24e7")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        aa0f: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("f436"), n.e("60b7"), n.e("2afc")]).then(n.bind(null, "c8ed")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        b07b: function(e, t, n) {
            "use strict";
            var i = n("6b8d"),
                o = n.n(i),
                a = n("6633"),
                r = n.n(a),
                s = n("7eda"),
                c = n.n(s),
                l = n("5689"),
                d = n.n(l),
                u = n("1bd7"),
                h = n.n(u),
                f = n("e8d1"),
                p = n.n(f),
                m = n("bb4a"),
                w = function(e) {
                    function t(e) {
                        o()(this, t);
                        var n = c()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e));
                        return n.state = {
                            show: !1,
                            leftX: -1,
                            leftY: -1,
                            rightX: -1,
                            rightY: -1
                        }, n.visibleChange = n.visibleChange.bind(n), n.calcPos = n.calcPos.bind(n), n.hideDragMark = n.hideDragMark.bind(n), n.handleResize = n.handleResize.bind(n), n.timeoutKey = null, n
                    }
                    return d()(t, e), r()(t, [{
                        key: "componentDidMount",
                        value: function() {
                            window.addEventListener(m.a.mobile.RENDER_DRAG_MARK, this.visibleChange), window.addEventListener("resize", this.handleResize)
                        }
                    }, {
                        key: "componentWillUnmount",
                        value: function() {
                            window.removeEventListener(m.a.mobile.RENDER_DRAG_MARK, this.visibleChange), window.removeEventListener("resize", this.handleResize)
                        }
                    }, {
                        key: "calcPos",
                        value: function() {
                            var e = window.APP.data.selection,
                                t = e.begin,
                                n = e.end,
                                i = t.position > n.position ? [n, t] : [t, n],
                                o = p()(i, 2),
                                a = o[0],
                                r = o[1],
                                s = window.APP.workspace.config.zoom;
                            this.setState({
                                show: !0,
                                leftX: a.pos.posX * s - 10 + window.APP.workspace.getZoomDiff(),
                                leftY: a.pos.posY * s - 4,
                                rightX: r.pos.posX * s + 5 + window.APP.workspace.getZoomDiff(),
                                rightY: r.pos.posY * s - 4
                            })
                        }
                    }, {
                        key: "hideDragMark",
                        value: function() {
                            this.state.show && this.setState({
                                show: !1
                            })
                        }
                    }, {
                        key: "visibleChange",
                        value: function(e) {
                            var t = this;
                            if (window.APP.isEditMode) {
                                var n = e.detail,
                                    i = n.visible,
                                    o = n.autoHide;
                                !0 === i ? (this.calcPos(), this.timeoutKey && clearTimeout(this.timeoutKey), !0 === o && (this.timeoutKey = setTimeout((function() {
                                    t.hideDragMark()
                                }), 2e3))) : this.hideDragMark()
                            }
                        }
                    }, {
                        key: "handleResize",
                        value: function() {
                            !0 === this.state.show && this.calcPos()
                        }
                    }, {
                        key: "render",
                        value: function() {
                            var e = this.state,
                                t = e.show,
                                n = e.leftX,
                                i = e.leftY,
                                o = e.rightX,
                                a = e.rightY;
                            return t ? h.a.createElement(h.a.Fragment, null, h.a.createElement("span", {
                                className: "drag-mark left-drag-mark",
                                style: {
                                    left: n,
                                    top: i
                                }
                            }), h.a.createElement("span", {
                                className: "drag-mark right-drag-mark",
                                style: {
                                    left: o,
                                    top: a
                                }
                            })) : null
                        }
                    }]), t
                }(u.PureComponent),
                b = function(e) {
                    function t(e) {
                        return o()(this, t), c()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e))
                    }
                    return d()(t, e), r()(t, [{
                        key: "render",
                        value: function() {
                            return h.a.createElement("div", {
                                className: "float-element-wrapper"
                            }, h.a.createElement(w, null))
                        }
                    }]), t
                }(u.PureComponent);
            t.a = b
        },
        b321: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("f436"), n.e("59cd"), n.e("edf1"), n.e("0f21"), n.e("3096"), n.e("60b7"), n.e("7889"), n.e("82ea")]).then(n.bind(null, "139a")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        b53e: function(e, t, n) {
            "use strict";
            n.d(t, "b", (function() {
                return _
            })), n.d(t, "a", (function() {
                return E
            }));
            var i = n("ef68"),
                o = /\r\x07(\n)?$/g,
                a = function(e) {
                    void 0 === e && (e = window.APP.data.selection.getNormalRange());
                    for (var t = window.APP.data.doc.getDataLogic("final").collectPapxs(e.pos, e.len), n = 0; n < t.length; ++n)
                        if (t[n].prop && 0 !== t[n].prop.getPropVal("nest_level")) return !0;
                    return !1
                };

            function r(e) {
                try {
                    var t = window.APP.data.doc;
                    if (!t) return console.error("No active document"), [];
                    var n = t.getMainTextLength();
                    return function(e, t, n) {
                        if (!e) return console.error("Range is null or undefined"), [];
                        var i = [],
                            r = 0;
                        try {
                            for (var s = e.length, c = 0; c <= s; c++) {
                                var l = e[c];
                                if (l) {
                                    var d = l.pos,
                                        u = l.len,
                                        h = "".concat(d, "-").concat(d + u);
                                    if (!t.has(h)) {
                                        var f = window.APP.data.doc.datalogics.final.specHidden.getText(d, u).text;
                                        if (null != f) {
                                            try {
                                                if (a(l)) continue
                                            } catch (e) {}
                                            var p = f.replace(o, "");
                                            if (p && "" !== p.trim()) {
                                                if (r + p.length > 1e4) break;
                                                r += p.length;
                                                var m = p.split(/\v/),
                                                    w = "",
                                                    b = window.APP.data.autonum.getAutoNumNodeByPos(d);
                                                b && (w = b.text || "");
                                                var v = "";
                                                if (n) {
                                                    var g = n.pos,
                                                        _ = n.pos + n.len;
                                                    if (g < _ && _ > g) {
                                                        var E = Math.max(d, g),
                                                            C = Math.min(d + u, _);
                                                        try {
                                                            v = window.APP.data.doc.getText(E, C - E).replace(o, "")
                                                        } catch (e) {
                                                            console.error("Error getting selected text:", e)
                                                        }
                                                    }
                                                }
                                                for (var P = 0; P < m.length; P++) {
                                                    var O = m[P].trim();
                                                    if (O) {
                                                        var y = 0 === P ? w : "";
                                                        i.push({
                                                            listPrefix: y,
                                                            text: O,
                                                            selectedText: v
                                                        })
                                                    }
                                                }
                                            }
                                        } else console.warn("Paragraph text at index ".concat(c, " is undefined, skipping"))
                                    }
                                } else console.warn("Paragraph or paragraph.Range at index ".concat(c, " is undefined, skipping"))
                            }
                        } catch (e) {
                            return console.error("Error extracting paragraphs:", e), []
                        }
                        return i
                    }(t.datalogics.final.collectPapxs(0, n), e, c() ? s() : null)
                } catch (e) {
                    return console.error("Error getting full paragraphs:", e), []
                }
            }

            function s() {
                return window.APP.data.selection.getNormalRange()
            }

            function c() {
                return 0 !== s().len
            }
            var l = /[,.，。？！：；、]/;
            var d = /(\d{4}(年|-)([1-9]|0[1-9]|1[0-2])(月|-)([1-9]|0[1-9]|[12]\d|3[01]))/g;
            var u = /^[（(〔]?[\u4e00-\u9fa5]*[\[【﹝〔「]\s*\d{4}\s*[〕】﹞\]」]\s*\d{1,4}\s*号[）)〕﹞]?$/;

            function h(e, t, n) {
                if ("" === t.text.trim()) return !0;
                if (u.test(t.text)) return !0;
                var i, o;
                if (n.checkMark && function(e) {
                        var t = !1;
                        return l.test(e) && (t = !0), t
                    }((i = t.text, (o = i.trim()).charAt(o.length - 1)))) return !0;
                if (function(e) {
                        var t = !1;
                        ["来源：", "来源:", "字号：", "字号:"].forEach((function(n) {
                            e.includes(n) && (t = !0)
                        }));
                        var n = e.match(d);
                        return n && n.length && (t = !0), t
                    }(t.text)) return !0;
                if (0 === e.length) return !1;
                for (var a = 0; a < e.length; a++) {
                    if (e[a].includes(t.text)) return !0
                }
                return !1
            }

            function f() {
                try {
                    for (var e = [], t = function() {
                            try {
                                return window.APP.workspace.bookmarksManager.getBookmarks().map((function(e) {
                                    var t = e.name;
                                    return {
                                        name: t,
                                        text: window.APP.openApi.getBookmarkText(t)
                                    }
                                }))
                            } catch (e) {
                                return console.error("Error getting bookmarks:", e), []
                            }
                        }(), n = 0; n < t.length; n++) {
                        var i = t[n]; - 1 == i.name.indexOf("Title") && -1 == i.name.indexOf("Manager") || e.push(i.text)
                    }
                    return e
                } catch (e) {
                    return console.error(e), []
                }
            }

            function p(e, t) {
                for (var n, i = f(), o = e.slice(0, 14), a = 0; a < o.length; a++) {
                    var r = o[a];
                    try {
                        if (h(i, r, t)) continue;
                        return {
                            text: (null === (n = r.text) || void 0 === n ? void 0 : n.trim()) || "",
                            index: r.index
                        }
                    } catch (e) {
                        console.error(e);
                        continue
                    }
                }
                return null
            }

            function m(e) {
                return (null == e ? void 0 : e.slice(0, 30).trim()) || ""
            }

            function w(e) {
                var t = p(e.filter((function(e) {
                    return 0 === e.lvl
                })), {
                    checkMark: !0
                });
                return t ? {
                    index: t.index,
                    title: m(t.text)
                } : {
                    index: "-1",
                    title: ""
                }
            }
            var b = null;

            function v(e, t, n) {
                void 0 === n && (n = !1);
                var i = "#".repeat(t);
                return "".concat(i, " ").concat(e.slice(0, 30)).concat(n ? "\n" : "")
            }
            var g = {
                    hasSelection: !1,
                    allSpecialRange: [],
                    content: [],
                    isLoading: !1,
                    promise: null,
                    getSelectionOutlineObj: function() {
                        var e = w(g.content).index;
                        return g.content.filter((function(t) {
                            return t.selectedText && t.index !== e
                        }))
                    },
                    getContentStartOutlines: function() {
                        return g.getSelectionOutlineObj().map((function(e) {
                            return v(e.selectedText, e.isOutline ? e.lvl : 1, !0)
                        }))
                    },
                    getPolishOutlines: function() {
                        function e(e, t) {
                            var n = t ? e.selectedText.trim() : e.text.trim();
                            return e.isOutline ? v(n, e.lvl) : n
                        }
                        return g.hasSelection ? g.content.filter((function(e) {
                            return e.selectedText && e.isOutline
                        })).map((function(t) {
                            return e(t, !0)
                        })) : g.content.filter((function(e) {
                            return e.isOutline
                        })).map((function(t) {
                            return e(t, !1)
                        }))
                    },
                    getFulloutlines: function() {
                        var e = w(g.content).index,
                            t = g.content.filter((function(t) {
                                return t.isOutline && t.index !== e
                            })).map((function(e) {
                                return Object(i.__assign)(Object(i.__assign)({}, e), {
                                    mdOutline: v(e.text, e.lvl, !0)
                                })
                            })),
                            n = g.getSelectionOutlineObj().map((function(e) {
                                return Object(i.__assign)(Object(i.__assign)({}, e), {
                                    mdOutline: v(e.selectedText, e.isOutline ? e.lvl : 1, !0)
                                })
                            }));
                        return Object(i.__spreadArray)(Object(i.__spreadArray)([], t, !0), n, !0).sort((function(e, t) {
                            return e.index === t.index ? 0 : Number(e.index) > Number(t.index) ? 1 : -1
                        })).filter((function(e, t, n) {
                            return n.findIndex((function(t) {
                                return t.index === e.index
                            })) === t
                        })).map((function(e) {
                            return e.mdOutline
                        }))
                    },
                    getFullTitle: function() {
                        return w(g.content).title
                    },
                    getSelectionTitle: function() {
                        var e;
                        return g.hasSelection ? m(null === (e = p(g.content.filter((function(e) {
                            return e.selectedText
                        })).map((function(e) {
                            return Object(i.__assign)(Object(i.__assign)({}, e), {
                                text: e.selectedText
                            })
                        })), {
                            checkMark: !1
                        })) || void 0 === e ? void 0 : e.text) : g.getFullTitle()
                    }
                },
                _ = function() {
                    return g.isLoading || (g.isLoading = !0, g.promise = function() {
                        var e = this;
                        if (b) return b;
                        var t = document.createElement("script");
                        return t.src = "".concat(window.__CONFIG__.pathRoot, "/weboffice-static/js/suwell-player.js"), document.body.appendChild(t), b = new Promise((function(n, o) {
                            t.onload = function() {
                                return Object(i.__awaiter)(e, void 0, void 0, (function() {
                                    var e, t, a, r, s = this;
                                    return Object(i.__generator)(this, (function(c) {
                                        switch (c.label) {
                                            case 0:
                                                return c.trys.push([0, 2, , 3]), [4, (void 0 === l && (l = 1e4), new Promise((function(e, t) {
                                                    var n = Date.now();
                                                    ! function i() {
                                                        window.runtimeInitialized ? e(!0) : Date.now() - n > l ? t(new Error("Timeout waiting for WASM module to load")) : setTimeout(i, 50)
                                                    }()
                                                })))];
                                            case 1:
                                                if (c.sent(), e = window, !(t = e.Module)) throw new Error("Failed to load player");
                                                return a = function(n) {
                                                    try {
                                                        var i = (new TextEncoder).encode(n),
                                                            o = t._malloc(i.length + 1);
                                                        t.HEAPU8.set(i, o), t.HEAPU8[o + i.length] = 0, e._AddExtractorText(o), t._free(o)
                                                    } catch (e) {
                                                        console.log("Wasm算法接口上传数据异常", e)
                                                    }
                                                }, r = function() {
                                                    return Object(i.__awaiter)(s, void 0, void 0, (function() {
                                                        var t, n, o;
                                                        return Object(i.__generator)(this, (function(i) {
                                                            switch (i.label) {
                                                                case 0:
                                                                    return i.trys.push([0, 2, , 3]), [4, e._ExtractorDirectoryFromText()];
                                                                case 1:
                                                                    return t = i.sent(), n = e.UTF8ToString(t).replace(/÷|\r|\||||||\\h/g, ""), [2, JSON.parse(n)];
                                                                case 2:
                                                                    return o = i.sent(), console.log("Wasm算法接口返回异常！", o), [2, {
                                                                        content: []
                                                                    }];
                                                                case 3:
                                                                    return [2]
                                                            }
                                                        }))
                                                    }))
                                                }, n({
                                                    parse: function(e) {
                                                        return Object(i.__awaiter)(s, void 0, void 0, (function() {
                                                            var t, n, o, s;
                                                            return Object(i.__generator)(this, (function(c) {
                                                                switch (c.label) {
                                                                    case 0:
                                                                        for (console.log("WASM 提纲输入", e), t = 0; t < e.length; t++) n = e[t], o = n.listPrefix ? "".concat(n.listPrefix).concat(n.text, "\n") : "".concat(n.text, "\n"), a(o);
                                                                        return [4, r()];
                                                                    case 1:
                                                                        return (s = c.sent()).content = (s.content || []).map((function(t, n) {
                                                                            var o, a, r, s, c, l = e[n],
                                                                                d = (s = ["1", "2", "3", "4"].indexOf(null == (r = t) ? void 0 : r.lvl) > -1, c = "0" !== (null == r ? void 0 : r.badOutline), s && !c),
                                                                                u = parseInt(null == t ? void 0 : t.lvl, 10);
                                                                            return (null == l ? void 0 : l.listPrefix) ? Object(i.__assign)(Object(i.__assign)({}, t), {
                                                                                isOutline: d,
                                                                                lvl: u,
                                                                                selectedText: (null === (o = l.selectedText) || void 0 === o ? void 0 : o.trim()) || "",
                                                                                text: t.text.replace(l.listPrefix, "")
                                                                            }) : Object(i.__assign)(Object(i.__assign)({}, t), {
                                                                                isOutline: d,
                                                                                lvl: u,
                                                                                selectedText: (null === (a = null == l ? void 0 : l.selectedText) || void 0 === a ? void 0 : a.trim()) || ""
                                                                            })
                                                                        })), console.log("WASM 提纲输出", s.content), [2, {
                                                                            content: s.content
                                                                        }]
                                                                }
                                                            }))
                                                        }))
                                                    }
                                                }), [3, 3];
                                            case 2:
                                                return c.sent(), o(new Error("Failed to load player")), [3, 3];
                                            case 3:
                                                return [2]
                                        }
                                        var l
                                    }))
                                }))
                            }, t.onerror = function() {
                                o(new Error("Failed to load player"))
                            }
                        }))
                    }().then((function(e) {
                        g.hasSelection = c();
                        var t = r(function() {
                            try {
                                for (var e = window.APP.data.doc, t = e.documentFields.getAllNames(), n = t.length, i = new Set, o = 0; o < n; o++)
                                    for (var a = e.documentFields.getFieldByName(t[o]), r = e.datalogics.final.collectPapxs(a.pos, a.len), s = 0; s < r.length; s++) {
                                        var c = r[s];
                                        i.add("".concat(c.pos, "-").concat(c.pos + c.len))
                                    }
                                return i
                            } catch (e) {
                                return console.error("Error getting fields paragraphs:", e), new Set
                            }
                        }());
                        return e.parse(t).then((function(e) {
                            return g.content = e.content, g
                        }))
                    })).then((function(e) {
                        return g.isLoading = !1, console.log("refreshCurrentSuwellContext", {
                            hasSelection: g.hasSelection,
                            content: g.content,
                            getContentStartOutlines: g.getContentStartOutlines(),
                            getPolishOutlines: g.getPolishOutlines(),
                            getFulloutlines: g.getFulloutlines(),
                            selectionTitle: g.getSelectionTitle(),
                            fullTitle: g.getFullTitle()
                        }), e
                    })).catch((function(e) {
                        return console.log("refreshCurrentSuwellContext error", e), g.isLoading = !1, g
                    }))), g.promise
                },
                E = function() {
                    return g
                }
        },
        b57d: function(e, t, n) {
            "use strict";
            var i = n("6b8d"),
                o = n.n(i),
                a = n("6633"),
                r = n.n(a),
                s = n("7eda"),
                c = n.n(s),
                l = n("5689"),
                d = n.n(l),
                u = n("1bd7"),
                h = n.n(u),
                f = n("fc2f"),
                p = n("182d"),
                m = n("2c9a"),
                w = n("c8ba"),
                b = m.default.types.other,
                v = function(e) {
                    function t(e) {
                        o()(this, t);
                        var n = c()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e));
                        return n.refContainer = h.a.createRef(), n.handleClick = n.handleClick.bind(n), n.state = {
                            officeType: Object(f.k)()
                        }, n
                    }
                    return d()(t, e), r()(t, [{
                        key: "handleClick",
                        value: function(e) {
                            var t = this.props,
                                n = t.onChange,
                                i = t.value,
                                o = t.checked,
                                a = t.isNeedNativeEvent;
                            n && (a ? n(!o, i, e) : n(!o, i))
                        }
                    }, {
                        key: "getElement",
                        value: function() {
                            return this.refContainer.current
                        }
                    }, {
                        key: "getClassName",
                        value: function() {
                            var e = this.props,
                                t = e.className,
                                n = e.indeterminate,
                                i = e.disabled,
                                o = e.checked,
                                a = e.isAuto,
                                r = this.state.officeType,
                                s = "component-checkbox";
                            return i && (s += " disabled"), n && (s += " indeterminate"), a && (s += " " + r), t && (s += " " + t), o && (s += " checked"), s
                        }
                    }, {
                        key: "renderIcon",
                        value: function() {
                            var e = this.props,
                                t = e.checked,
                                n = e.isAuto;
                            if (!t) return !1;
                            var i = b.checked;
                            if (n) {
                                var o = this.state.officeType;
                                i = o === p.a.writer ? b.checkbox_w : o === p.a.spreadsheet ? b.checkbox_s : o === p.a.ksheet ? b.checkbox_k : o === p.a.presentation ? b.checkbox_p : o === p.a.pdf ? b.checkbox_f : b.checkbox_system
                            }
                            return h.a.createElement(m.default, {
                                type: i
                            })
                        }
                    }, {
                        key: "render",
                        value: function() {
                            var e = this.props,
                                t = e.children,
                                n = e.title,
                                i = e.value,
                                o = e.altScPosition,
                                a = e.altVpSelector,
                                r = this.getClassName(),
                                s = this.renderIcon();
                            return h.a.createElement(w.a, {
                                title: n,
                                middleShow: !0
                            }, h.a.createElement("div", {
                                ref: this.refContainer,
                                className: r,
                                onClick: this.handleClick,
                                "data-value": i,
                                role: "checkbox",
                                "alt-sc-position": o,
                                "alt-vp-selector": a
                            }, h.a.createElement("div", {
                                className: "checkbox-icon"
                            }, s), !!t && h.a.createElement("div", {
                                className: "checkbox-text"
                            }, t)))
                        }
                    }]), t
                }(u.PureComponent);
            v.defaultProps = {
                checked: !1,
                indeterminate: !1,
                disabled: !1,
                isAuto: !0,
                isNeedNativeEvent: !1
            };
            t.a = v
        },
        bf7d: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("81ee")]).then(n.bind(null, "9f72")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        c024: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("59cd"), n.e("edf1"), n.e("3096"), n.e("4974")]).then(n.bind(null, "fa7b")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        c0e4: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("38dc")]).then(n.bind(null, "4cf2")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        c4b6: function(e, t, n) {
            "use strict";
            n.r(t);
            var i, o = n("10b1"),
                a = n.n(o),
                r = n("a9d8"),
                s = n.n(r),
                c = n("6b8d"),
                l = n.n(c),
                d = n("6633"),
                u = n.n(d),
                h = n("7eda"),
                f = n.n(h),
                p = n("5689"),
                m = n.n(p),
                w = n("1bd7"),
                b = n.n(w),
                v = n("cd4d"),
                g = n("5eae"),
                _ = n("a8ce"),
                E = n.n(_),
                C = n("2c4e"),
                P = n("fc2f"),
                O = n("4a1f"),
                y = n("ab81"),
                S = n("feb7"),
                I = n("bb4a"),
                T = n("eda9"),
                k = n.n(T),
                A = n("a07e"),
                R = n.n(A),
                N = n("e5ad"),
                x = n("70d6"),
                L = n("93f6"),
                M = n.n(L),
                D = n("a363"),
                F = function(e) {
                    function t() {
                        return l()(this, t), f()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                    }
                    return m()(t, e), u()(t, [{
                        key: "render",
                        value: function() {
                            var e = this.props,
                                t = e.text,
                                n = e.tips,
                                i = M()(e, ["text", "tips"]),
                                o = b.a.createElement("div", null, b.a.createElement(D.b.Text, null, t), !!n && b.a.createElement(D.b.Tips, null, n));
                            return b.a.createElement(D.b, a()({}, i, {
                                maskClosable: !0
                            }), o)
                        }
                    }]), t
                }(w.PureComponent),
                j = n("fbbd"),
                B = n.n(j),
                H = n("3765"),
                W = n.n(H),
                U = n("8cd3"),
                G = n.n(U),
                V = n("9dfa"),
                z = n.n(V),
                J = n("5c5d"),
                q = n.n(J),
                K = n("f68f"),
                Y = n.n(K),
                Q = n("1578"),
                X = n.n(Q),
                Z = (i = {}, R()(i, N.a.Confirm, {
                    component: F,
                    offlineClose: !1
                }), R()(i, N.a.Bookmark, {
                    component: function(e) {
                        return Object(x.a)(B.a, e)
                    },
                    offlineClose: !0
                }), R()(i, N.a.CopyLink, {
                    component: function(e) {
                        return Object(x.a)(W.a, e)
                    },
                    offlineClose: !1
                }), R()(i, N.a.SwitchWebMode, {
                    component: function(e) {
                        return Object(x.a)(G.a, e)
                    },
                    offlineClose: !0
                }), R()(i, N.a.MissingFont, {
                    component: function(e) {
                        return Object(x.a)(z.a, e)
                    },
                    offlineClose: !1
                }), R()(i, N.a.NoSupportFunc, {
                    component: function(e) {
                        return Object(x.a)(q.a, e)
                    },
                    offlineClose: !0
                }), R()(i, N.a.FontInspection, {
                    component: function(e) {
                        return Object(x.a)(Y.a, e)
                    },
                    offlineClose: !0
                }), R()(i, N.a.ExceptionFont, {
                    component: function(e) {
                        return Object(x.a)(X.a, e)
                    },
                    offlineClose: !0
                }), i),
                $ = function(e) {
                    function t(e) {
                        l()(this, t);
                        var n = f()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e));
                        return n.state = {
                            type: null,
                            data: null
                        }, n.handleShowAlert = n.handleShowAlert.bind(n), n.handleShowToast = n.handleShowToast.bind(n), n.handleCancel = n.handleCancel.bind(n), n.handleOk = n.handleOk.bind(n), n
                    }
                    return m()(t, e), u()(t, [{
                        key: "componentWillReceiveProps",
                        value: function(e) {
                            if (!e.connected && this.props.connected) {
                                var t = this.state.type;
                                t && Z[t].offlineClose && this.handleCancel()
                            }
                        }
                    }, {
                        key: "componentDidMount",
                        value: function() {
                            window.addEventListener(I.a.pcDialogs.WPS_SHOW_ALERT, this.handleShowAlert)
                        }
                    }, {
                        key: "componentWillUnmount",
                        value: function() {
                            window.removeEventListener(I.a.pcDialogs.WPS_SHOW_ALERT, this.handleShowAlert)
                        }
                    }, {
                        key: "handleCancel",
                        value: function() {
                            var e = this.state.data.onCancel;
                            e && "function" == typeof e && e(), this.setState({
                                type: null,
                                data: null
                            })
                        }
                    }, {
                        key: "handleOk",
                        value: function() {
                            var e = this.state.data.onOk;
                            e && "function" == typeof e && e(), this.setState({
                                type: null,
                                data: null
                            })
                        }
                    }, {
                        key: "handleShowAlert",
                        value: function(e) {
                            var t = e.detail,
                                n = t.type,
                                i = t.data;
                            !this.props.connected && N.a[n].offlineClose || this.setState({
                                type: n,
                                data: i || {}
                            })
                        }
                    }, {
                        key: "handleShowToast",
                        value: function(e) {
                            var t = e.detail,
                                n = t.type,
                                i = t.msg,
                                o = e.detail,
                                a = o.getContainer,
                                r = o.duration,
                                s = o.top;
                            a = null === a ? void 0 : a, r = null === r ? void 0 : r, s = null === s ? void 0 : s, window.Toast[n](i, a, r, s)
                        }
                    }, {
                        key: "render",
                        value: function() {
                            var e = this.state,
                                t = e.type,
                                n = e.data;
                            if (!t) return !1;
                            var i = this.props.dispatch,
                                o = Object.assign({}, n);
                            return o.onOk = this.handleOk, o.onCancel = this.handleCancel, o.dispatch = i, b.a.createElement(Z[t].component, o, !1)
                        }
                    }]), t
                }(w.PureComponent),
                ee = n("640e"),
                te = n.n(ee),
                ne = n("27d8"),
                ie = n.n(ne),
                oe = n("43c9"),
                ae = n("ff56"),
                re = n.n(ae),
                se = n("8c1d"),
                ce = n.n(se),
                le = n("7e20"),
                de = n("bcd0"),
                ue = n("1ad7"),
                he = n.n(ue),
                fe = n("aa0f"),
                pe = n.n(fe),
                me = n("ba6c"),
                we = n("c057"),
                be = n("e212"),
                ve = n("b07b"),
                ge = n("e8d1"),
                _e = n.n(ge),
                Ee = n("46a2"),
                Ce = n.n(Ee),
                Pe = n("9f13"),
                Oe = n.n(Pe),
                ye = n("6e64");

            function Se(e) {
                var t = e.connected,
                    n = (e.templateType, e.readOnly),
                    i = e.isInReadingMode,
                    o = !1,
                    a = !1,
                    r = !1,
                    s = !1;
                try {
                    o = window.APP.data.selection.selContext.isInHeaderFooter;
                    var c = window.APP.restrictEditHandler || {},
                        l = c.isInFormProtectMode,
                        d = c.isInReadonlyProtectMode,
                        u = c.isInCommentProtectMode;
                    a = d, r = l, s = u
                } catch (e) {}
                var h = window.APP.data.doc.typoMode === de.a.MODE_PC,
                    f = Object(w.useState)(0),
                    p = _e()(f, 2)[1];
                return Object(ye.c)(ye.a.names.DOC_SELECTION_CHANGED, (function() {
                    p(Date.now())
                })), h && o && !n && !a && !r && !s && !i ? Object(x.a)(Oe.a, {
                    connected: t
                }) : null
            }
            Se.propTypes = {
                connected: Ce.a.bool.isRequired
            };
            var Ie = Se,
                Te = n("5738"),
                ke = n("7360"),
                Ae = n.n(ke);

            function Re(e) {
                var t = e.available,
                    n = Object(w.useState)([]),
                    i = _e()(n, 2),
                    o = i[0],
                    a = i[1],
                    r = Object(w.useState)(!1),
                    s = _e()(r, 2),
                    c = s[0],
                    l = s[1],
                    d = Object(w.useState)(!1),
                    u = _e()(d, 2),
                    h = u[0],
                    f = u[1];
                return Object(w.useEffect)((function() {
                    function e(e) {
                        t && (l(!0), a(h ? [] : function(t) {
                            return t.push(e), t
                        }))
                    }
                    return h || window.addEventListener(I.a.cooperation.ON_CONVENE_LIST_UPDATE, e),
                        function() {
                            h || window.removeEventListener(I.a.cooperation.ON_CONVENE_LIST_UPDATE, e)
                        }
                }), [h, t]), t && c ? Object(x.a)(Ae.a, {
                    initialEvents: o,
                    handleLoaded: function() {
                        return f(!0)
                    }
                }) : null
            }
            Re.propTypes = {
                available: Ce.a.bool.isRequired
            };
            var Ne = n("6598"),
                xe = n.n(Ne),
                Le = n("80ba"),
                Me = n.n(Le),
                De = n("a679b"),
                Fe = n.n(De),
                je = n("6d1b"),
                Be = n.n(je),
                He = n("e45f"),
                We = n("1f2b"),
                Ue = n("4978"),
                Ge = function() {
                    function e() {
                        var t = this;
                        if (l()(this, e), this.commentsToolBtnReady = this.commentsToolBtnReady.bind(this), this.rcHandlerReady = this.rcHandlerReady.bind(this), this.bindEvent(), O.isIE || O.isWpsClient && O.isWindows) {
                            this.status = {
                                _fileopen: !1,
                                _toolbtn: !1,
                                _handler: !1,
                                _manager: !1
                            };
                            var n = function(e) {
                                var n = e.substring(1);
                                Object.defineProperty(t.status, n, {
                                    set: function(i) {
                                        if (void 0 !== t.status[n]) {
                                            t.status[e] = i;
                                            var o = !1;
                                            for (var a in t.status) t.status[a] || (o = !0);
                                            !o && t.start(), Object(S.hasQuery)("version") && t.status.fileopen && t.status.handler && t.status.manager && t.start()
                                        }
                                    },
                                    get: function() {
                                        return t.status[e]
                                    },
                                    enumerable: !0,
                                    configurable: !0
                                })
                            };
                            for (var i in this.status) n(i)
                        } else this.status = new Proxy({
                            fileopen: !1,
                            toolbtn: !1,
                            handler: !1,
                            manager: !1
                        }, {
                            set: function(e, n, i) {
                                if (void 0 !== e[n]) {
                                    e[n] = i;
                                    var o = !1;
                                    for (var a in e) e[a] || (o = !0);
                                    return !o && t.start(), Object(S.hasQuery)("version") && e.fileopen && e.handler && e.manager && t.start(), !0
                                }
                            }
                        })
                    }
                    return u()(e, [{
                        key: "bindEvent",
                        value: function() {
                            window.addEventListener(I.a.comments.COMMENTS_LOADED, this.commentsToolBtnReady), window.addEventListener(I.a.comments.RCHANDLER_LOADED, this.rcHandlerReady)
                        }
                    }, {
                        key: "unBindEvent",
                        value: function() {
                            window.removeEventListener(I.a.comments.COMMENTS_LOADED, this.commentsToolBtnReady), window.removeEventListener(I.a.comments.RCHANDLER_LOADED, this.rcHandlerReady)
                        }
                    }, {
                        key: "setStatus",
                        value: function(e, t) {
                            this.status && (this.status[e] = t)
                        }
                    }, {
                        key: "commentsToolBtnReady",
                        value: function() {
                            this.setStatus("toolbtn", !0)
                        }
                    }, {
                        key: "rcHandlerReady",
                        value: function() {
                            this.setStatus("handler", !0)
                        }
                    }, {
                        key: "start",
                        value: function() {
                            this.app = window.APP;
                            var e = this.app.data.doc.getDocInfo();
                            (this.app.getLinkName() && this.app.handleBookmark(e), this.app.workspace.revisionComment.trackChange(), this.notVisible || e.woTemplate && !this.app.isWebMode()) ? this.app.appApi.showComments({
                                checked: !1,
                                stored: !0,
                                isTemplate: e.woTemplate
                            }): (this.app.workspace.createRevisionComment(), this.app.appApi.getCommentShowStatus().commentPanel || this.app.appApi.showComments({
                                checked: !0,
                                stored: !1
                            }))
                        }
                    }, {
                        key: "notVisible",
                        get: function() {
                            return "0" === window.sessionStorage.getItem("commentsVisible")
                        }
                    }]), e
                }(),
                Ve = n("e4eb"),
                ze = n.n(Ve),
                Je = n("ce09");
            var qe = b.a.memo((function(e) {
                    return e.visible ? b.a.createElement(Je.a.Provider, {
                        value: e
                    }, b.a.createElement("div", {
                        className: "page-plugins"
                    }, Object(x.a)(ze.a, {
                        connected: e.connected
                    }))) : null
                })),
                Ke = n("c0e4"),
                Ye = n.n(Ke),
                Qe = n("558c"),
                Xe = n.n(Qe),
                Ze = n("4010"),
                $e = n("da1e"),
                et = n.n($e),
                tt = n("2485"),
                nt = n.n(tt),
                it = n("4b83"),
                ot = n.n(it),
                at = n("eff1"),
                rt = n.n(at),
                st = n("13c7"),
                ct = n.n(st),
                lt = n("8a8c"),
                dt = n.n(lt),
                ut = n("a624"),
                ht = n.n(ut),
                ft = (n("3104"), n("bf7d")),
                pt = n.n(ft),
                mt = n("779b"),
                wt = n.n(mt),
                bt = n("44b4"),
                vt = n("7e90"),
                gt = n("8055"),
                _t = n("facf"),
                Et = n.n(_t),
                Ct = n("cc2b"),
                Pt = n.n(Ct),
                Ot = n("73b3"),
                yt = n.n(Ot),
                St = n("e982"),
                It = n("0ae2"),
                Tt = n("8403"),
                kt = function(e) {
                    if (e && Object(S.hasQuery)("WpsActionExec")) {
                        var t = Object(S.getQuery)("WpsActionExec");
                        try {
                            var n = JSON.parse(decodeURIComponent(t));
                            if ("openTaskPane" === n.action && n.params && n.params.value) switch (n.params.value) {
                                case "Area_Protection":
                                    return !0
                            }
                        } catch (e) {
                            console.error("hasQueryLimitAreaParam failed, code: ", e)
                        }
                    }
                    return !1
                },
                At = function(e) {
                    window.collection("protectarea_result", {
                        phase: e,
                        reason: "",
                        result: "succeed"
                    })
                },
                Rt = n("ef68"),
                Nt = n("2f92");

            function xt() {
                return Object(Rt.__awaiter)(this, void 0, void 0, (function() {
                    var e, t;
                    return Object(Rt.__generator)(this, (function(n) {
                        switch (n.label) {
                            case 0:
                                return O.isPad ? Object(Nt.b)() ? [4, Object(Nt.c)()] : [3, 3] : [2, !1];
                            case 1:
                                return [4, (e = n.sent()).api.check([e.METHODS.CLIENT.KEYBOARD.UPDATE_IME_POSITION])];
                            case 2:
                                return (t = n.sent()) && t[e.METHODS.CLIENT.KEYBOARD.UPDATE_IME_POSITION] ? [2, !0] : [2, !1];
                            case 3:
                                return [2, !1]
                        }
                    }))
                }))
            }

            function Lt(e, t) {
                return Object(Rt.__awaiter)(this, void 0, void 0, (function() {
                    return Object(Rt.__generator)(this, (function(n) {
                        switch (n.label) {
                            case 0:
                                return [4, Object(Nt.c)()];
                            case 1:
                                return [4, n.sent().client.keyboard.updateIMEPosition(e, t)];
                            case 2:
                                return [2, n.sent()]
                        }
                    }))
                }))
            }

            function Mt(e) {
                return Object(Rt.__awaiter)(this, arguments, void 0, (function(e) {
                    var t, n = e.x,
                        i = e.y,
                        o = e.cb,
                        a = e.inputHeight,
                        r = void 0 === a ? 0 : a;
                    return Object(Rt.__generator)(this, (function(e) {
                        switch (e.label) {
                            case 0:
                                return [4, xt()];
                            case 1:
                                return e.sent() ? (130, t = window.innerHeight, i + 130 + r > t - 50 ? (i -= 130, o && o(n, i)) : i += r, Lt(n, i), [2]) : [2]
                        }
                    }))
                }))
            }
            var Dt = new(function() {
                    function e() {
                        var e = this;
                        this.preInput = null, this.inputStyle = null, this.blackList = [], this.whiteList = [], this.INPUT_CURSOR_DOM_HEIGHT = 18, this.handleSelectionChange = function() {
                            e.preInput && ("INPUT" === e.preInput.tagName || "TEXTAREA" === e.preInput.tagName ? e.calcInputPosition() : e.calcContentEditableDomPosition())
                        }, this.handleFocus = this.handleFocus.bind(this), this.handleSelectionChange = this.handleSelectionChange.bind(this)
                    }
                    return e.prototype.initIMEUpdate = function(e) {
                        return Object(Rt.__awaiter)(this, void 0, void 0, (function() {
                            var t, n, i, o, a;
                            return Object(Rt.__generator)(this, (function(r) {
                                switch (r.label) {
                                    case 0:
                                        return O.isAndroidPad ? [4, xt()] : [2];
                                    case 1:
                                        return r.sent() ? (n = (t = e || {}).blackList, i = void 0 === n ? [] : n, o = t.whiteList, a = void 0 === o ? [] : o, this.blackList = i, this.whiteList = a, window.addEventListener("focus", this.handleFocus, !0), [2]) : [2]
                                }
                            }))
                        }))
                    }, e.prototype.destroyIMEUpdate = function() {
                        window.removeEventListener("focus", this.handleFocus, !0), this.preInput && (document.removeEventListener("selectionchange", this.handleSelectionChange), this.preInput.removeEventListener("input", this.handleSelectionChange))
                    }, e.prototype.isBlackListed = function(e) {
                        return 0 !== this.blackList.length && (e.matches && this.blackList.some((function(t) {
                            return e.matches(t)
                        })))
                    }, e.prototype.isWhiteListed = function(e) {
                        return 0 === this.whiteList.length || this.whiteList.some((function(t) {
                            return e.matches(t)
                        }))
                    }, e.prototype.handleFocus = function(e) {
                        var t, n, i = this,
                            o = e.target;
                        o && this.preInput !== o && this.isWhiteListed(o) && !this.isBlackListed(o) && (null === (t = this.preInput) || void 0 === t || t.removeEventListener("input", this.handleSelectionChange), document.removeEventListener("selectionchange", this.handleSelectionChange), this.preInput = o, !!(n = o) && ("INPUT" === n.tagName || "TEXTAREA" === n.tagName || !0 === n.contentEditable || "true" === n.contentEditable) && (this.inputStyle = null, setTimeout((function() {
                            "INPUT" === i.preInput.tagName || "TEXTAREA" === i.preInput.tagName ? i.calcInputPosition() : i.calcContentEditableDomPosition() || i.calcInputPosition()
                        }), 200), this.preInput.addEventListener("input", this.handleSelectionChange), document.removeEventListener("selectionchange", this.handleSelectionChange)))
                    }, e.prototype.calcInputPosition = function() {
                        var e, t;
                        if (this.preInput) {
                            var n = (null === (t = (e = this.preInput).getBoundingClientRect) || void 0 === t ? void 0 : t.call(e)) || {
                                left: 0,
                                top: 0,
                                height: 0
                            };
                            this.inputStyle || (this.inputStyle = window.getComputedStyle(this.preInput));
                            var i = this.inputStyle,
                                o = i.fontSize,
                                a = void 0 === o ? "16" : o,
                                r = i.paddingTop,
                                s = this.preInput.selectionStart || 1,
                                c = n.left + s * parseInt(a) / 2,
                                l = n.top;
                            0 === c && 0 === l || Mt({
                                x: c,
                                y: l,
                                inputHeight: parseInt(r) + this.INPUT_CURSOR_DOM_HEIGHT
                            })
                        }
                    }, e.prototype.calcContentEditableDomPosition = function() {
                        var e = window.getSelection();
                        if (!e || !e.rangeCount) return !1;
                        var t = e.getRangeAt(0).getBoundingClientRect();
                        return (0 !== t.left || 0 !== t.top) && (Mt({
                            x: t.left,
                            y: t.bottom
                        }), !0)
                    }, e
                }()),
                Ft = n("4add"),
                jt = n("8081"),
                Bt = n("7ec1"),
                Ht = (n("2661"), n("883e"), n("b28d"), n("4238"), n("b57d"), n("7ed2")),
                Wt = n.n(Ht),
                Ut = n("46a8"),
                Gt = n.n(Ut),
                Vt = n("b321"),
                zt = n.n(Vt),
                Jt = n("8096"),
                qt = n.n(Jt);

            function Kt() {
                var e = Object(w.useState)(!1),
                    t = e[0],
                    n = e[1],
                    i = Object(w.useState)({}),
                    o = i[0],
                    a = i[1],
                    r = Object(w.useState)(!1),
                    s = r[0],
                    c = r[1],
                    l = Object(w.useState)(""),
                    d = l[0],
                    u = l[1],
                    h = Object(w.useState)(!1),
                    f = h[0],
                    p = h[1],
                    m = Object(w.useState)(!1),
                    b = m[0],
                    v = m[1],
                    g = Object(w.useState)(!1),
                    _ = g[0],
                    E = g[1],
                    C = Object(w.useState)(!1),
                    P = C[0],
                    O = C[1],
                    y = Object(w.useState)((function() {})),
                    S = y[0],
                    I = y[1];
                return Object(ye.c)(ye.a.streamRender.STREAM_RENDER_STATUS, (function(e) {
                    var t = e.detail,
                        i = t.visible,
                        o = t.range,
                        r = t.loading,
                        s = t.warningText,
                        l = void 0 === s ? _i18n("", "The content generated by AI is for reference only, please pay attention to the accuracy of the information.", "4bxkgm") : s,
                        d = t.showPrivacy,
                        h = void 0 !== d && d,
                        f = t.showEvaluate,
                        m = void 0 !== f && f,
                        w = t.isCustomDecision,
                        b = void 0 !== w && w,
                        g = t.isCopilot,
                        _ = void 0 !== g && g,
                        C = t.copilotCallback,
                        P = void 0 === C ? function() {} : C;
                    O(_), n(i), a(o), c(r), u(l), p(h), v(m), E(b), I((function() {
                        return P
                    }))
                })), P ? Object(x.a)(qt.a, {
                    copilotCallback: S
                }) : t ? Object(x.a)(zt.a, {
                    range: o,
                    loading: s,
                    warningText: d,
                    showPrivacy: f,
                    showEvaluate: b,
                    isCustomDecision: _
                }) : null
            }
            var Yt = n("feaa"),
                Qt = n.n(Yt),
                Xt = n("d3fe"),
                Zt = n("ea8c"),
                $t = n("1ec6"),
                en = n.n($t),
                tn = n("1ae07"),
                nn = n("c8d5"),
                on = n("afd5"),
                an = n("a042"),
                rn = 2e3,
                sn = function() {
                    var e = Object(w.useState)({
                            isShow: !1,
                            status: an.a.Processing,
                            text: "",
                            showCancelButton: !0,
                            isCanceling: !1,
                            cancelingText: "",
                            onCancel: null,
                            onStop: void 0
                        }),
                        t = e[0],
                        n = e[1],
                        i = Object(w.useRef)(null),
                        o = Object(w.useRef)(null),
                        a = Object(w.useCallback)((function(e) {
                            var t = e.detail || {},
                                a = t.onCancel,
                                r = Object(Rt.__rest)(t, ["onCancel"]);
                            (n((function(e) {
                                var t = Object(Rt.__assign)({}, e);
                                return void 0 !== r.isShow && (t.isShow = r.isShow), void 0 !== r.status && (t.status = r.status), void 0 !== r.text && (t.text = r.text), void 0 !== r.showCancelButton && (t.showCancelButton = r.showCancelButton), void 0 !== r.isCanceling && (t.isCanceling = r.isCanceling), void 0 !== r.cancelingText && (t.cancelingText = r.cancelingText), t
                            })), t.hasOwnProperty("onCancel") && (i.current = a || null), o.current && (clearTimeout(o.current), o.current = null), void 0 !== r.status) && ("finished" === String(r.status) && (o.current = setTimeout((function() {
                                n((function(e) {
                                    return Object(Rt.__assign)(Object(Rt.__assign)({}, e), {
                                        isShow: !1
                                    })
                                }))
                            }), rn)))
                        }), []),
                        r = Object(w.useCallback)((function() {
                            i.current && i.current(), C.default.dispatchEvent(C.default.names.AI.ON_TRIGGER_AI_PROCESS_EVENT, {
                                type: "stop"
                            })
                        }), []);
                    Object(w.useEffect)((function() {
                        return window.addEventListener(C.default.names.AI.ON_TRIGGER_AI_PROCESS_LOADING, a),
                            function() {
                                window.removeEventListener(C.default.names.AI.ON_TRIGGER_AI_PROCESS_LOADING, a), o.current && clearTimeout(o.current)
                            }
                    }), [a]);
                    return Object(w.useEffect)((function() {
                        return "undefined" != typeof window && (window.showAIProcessBar = function(e) {
                                C.default.dispatchEvent(C.default.names.AI.ON_TRIGGER_AI_PROCESS_LOADING, e)
                            }),
                            function() {
                                "undefined" != typeof window && window.showAIProcessBar && delete window.showAIProcessBar
                            }
                    }), []), en.a.createPortal(t.isShow && b.a.createElement("div", {
                        className: "ai-canvas ai-process-bar"
                    }, b.a.createElement("div", {
                        className: "ai-process-container"
                    }, function() {
                        var e = function(e) {
                            return t.isCanceling ? t.cancelingText || _i18n("", "Stop Generating...", "elg3e6") : t.text || e
                        };
                        switch (t.status) {
                            case an.a.Reasoning:
                            case "reasoning":
                                return b.a.createElement("div", {
                                    className: "process-panel"
                                }, b.a.createElement(tn.a, {
                                    className: "icon-technology"
                                }), b.a.createElement("div", {
                                    className: "status-text font-size13"
                                }, e(_i18n("", "Thinking...", "3rx21l"))), t.showCancelButton && !t.isCanceling && b.a.createElement(on.a, {
                                    title: _i18n("", "Stop", "3glh8q"),
                                    placement: "top"
                                }, b.a.createElement("div", {
                                    className: "stop-button",
                                    onClick: r
                                })));
                            case an.a.Processing:
                            case "processing":
                                return b.a.createElement("div", {
                                    className: "process-panel"
                                }, b.a.createElement("div", {
                                    className: "status-text font-size13"
                                }, e(_i18n("", "AI is generating...", "1ugcpu"))), t.showCancelButton && !t.isCanceling && b.a.createElement(on.a, {
                                    title: _i18n("", "Stop", "3glh8q"),
                                    placement: "top"
                                }, b.a.createElement("div", {
                                    className: "stop-button",
                                    onClick: r
                                })));
                            case an.a.Finished:
                            case "finished":
                                return b.a.createElement("div", {
                                    className: "finished-panel"
                                }, b.a.createElement(nn.a, {
                                    className: "icon-tick"
                                }), b.a.createElement("div", {
                                    className: "status-text font-size13"
                                }, e(_i18n("", "AI generation complete", "al27fo"))));
                            default:
                                return null
                        }
                    }())), document.body)
                },
                cn = n("c024"),
                ln = n.n(cn),
                dn = n("7617"),
                un = n("8e59"),
                hn = n("a5d98"),
                fn = n.n(hn),
                pn = n("039c"),
                mn = n("200d"),
                wn = n.n(mn),
                bn = n("8be7"),
                vn = n("fbeb"),
                gn = n("04db"),
                _n = n("338d"),
                En = O.isIEPure,
                Cn = O.isMobile,
                Pn = window.__WPSPLUGIN__.type,
                On = window.__WPSPLUGIN__.helper.has(Pn.GroupTlibrary),
                yn = window.__CONFIG__.openSetPassword;
            window.Notice = un.a;
            var Sn = function(e) {
                    function t(e) {
                        l()(this, t);
                        var n = f()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e));
                        return In.call(n), window.utils = {
                            Lodash: oe
                        }, n.handleFilePassword = n.handleFilePassword.bind(n), n.handleOffline = n.handleOffline.bind(n), n.openFile = n.openFile.bind(n), n.openFileByEdit = n.openFileByEdit.bind(n), n.openFileByPreview = n.openFileByPreview.bind(n), n.handleScrollBarClick = n.handleScrollBarClick.bind(n), n.handleWorkspaceScroll = window.utils.Lodash.throttle(n.handleWorkspaceScroll.bind(n), 200), n.handleRestrictEditStateChange = n.handleRestrictEditStateChange.bind(n), n.handleToggleTaskPane = n.handleToggleTaskPane.bind(n), n.revisionDataEnd = n.revisionDataEnd.bind(n), n.handleSelectionChange = window.utils.Lodash.throttle(n.handleSelectionChange, 150).bind(n), n.changeHorizontalScroll = n.changeHorizontalScroll.bind(n), n.handleToggleGuidePane = n.handleToggleGuidePane.bind(n), n.handleOnCreateWebViewOutDiv = n.handleOnCreateWebViewOutDiv.bind(n), n.handleBeforeOpen = n.handleBeforeOpen.bind(n), n.handleAfterInit = n.handleAfterInit.bind(n), n.handleAfterOpen = n.handleAfterOpen.bind(n), n.beforeViewModeChanged = n.beforeViewModeChanged.bind(n), n.afterViewModeChanged = n.afterViewModeChanged.bind(n), n.handleOfdDialog = n.handleOfdDialog.bind(n), n.handleUILFinish = n.handleUILFinish.bind(n), n.actions = Object(g.bindActionCreators)(He, e.dispatch), n.uiActionCreators = Object(g.bindActionCreators)(We, e.dispatch), n._checkScrollToEnd = Object(dn.a)({
                            DOCCustomEvents: I.a,
                            extraOffset: 0
                        }), n
                    }
                    var n;
                    return m()(t, e), u()(t, [{
                        key: "bindEvent",
                        value: function() {
                            window.addEventListener(C.default.names.network.ON_FILE_PASSWORD_ERROR, this.handleFilePassword), window.addEventListener(I.a.scroll.FREE_SCROLL_BAR_STYLE, this.handleScrollBarStyle), window.addEventListener(I.a.contentControls.ON_CONTROL_PREMISSION_WPS_PREVIEW_OPEN, this.handlePreviewModeOpen), Object(we.b)() || (window.addEventListener(C.default.names.network.ON_CONNECTED, this.handleConnected), window.addEventListener(C.default.names.network.ON_RPC_OFFLINE, this.handleOffline), window.addEventListener(C.default.names.network.UPDATE_NEW_VERSION, this.handleStoreGcp), window.addEventListener(C.default.names.file.ON_EXPORT_OFD, this.handleOfdDialog), window.addEventListener(C.default.names.ON_UIL_FINISH, this.handleUILFinish), window.addEventListener(I.a.restrictEdit.ON_RESTRICT_STATE_CHANGE, this.handleRestrictEditStateChange), window.addEventListener(I.a.restrictEdit.ON_PERM_OUTER_OF_LIMIT_AREA_CHANGE, this.handleLimitAreaStatusChange), window.addEventListener(I.a.names.DOC_SELECTION_CHANGED, this.handleSelectionChange), window.addEventListener(I.a.names.DOC_WORKSPACE_SHOULD_HORIZONTAL_SCROLL, this.changeHorizontalScroll), window.addEventListener(I.a.revision.REVISION_DATA_END, this.revisionDataEnd), window.addEventListener(I.a.webMode.ON_UPDATE_OUTDIV, this.handleOnCreateWebViewOutDiv), window.addEventListener(I.a.webMode.ON_FILENAME_SWITCH, this.handleWebModeFilenameSwitched), window.addEventListener(I.a.document.ON_DOC_BEFORE_OPEN, this.handleBeforeOpen), window.addEventListener(I.a.document.ON_DOC_AFTER_INIT, this.handleAfterInit), window.addEventListener(I.a.document.ON_DOC_AFTER_OPEN, this.handleAfterOpen), window.addEventListener(I.a.view.BEFORE_VIEW_MODE_CHANGED, this.beforeViewModeChanged), window.addEventListener(I.a.view.AFTER_VIEW_MODE_CHANGED, this.afterViewModeChanged), window.addEventListener(I.a.names.DOC_INIT_IMAGE_END, this.initImageEnd), window.addEventListener(I.a.names.ON_CORE_ERROR, this.handleCoreError), window.addEventListener(I.a.taskPane.SWITCH_RULER_VISIBLE, this.handleRulerVisibleSwitch), window.addEventListener(I.a.ai.AI_CONTENT_DECISION_STATUS, this.changeAIDecisionStatus), window.addEventListener(I.a.ai.AI_CONTENT_PANEL_VISIBLE_CHANGE, this.handleAIContentPanel), window.addEventListener(I.a.ai.AI_AIASK_VISIBLE_CHANGE, this.handleAIAsk), this.workspaceDom.addEventListener("mousedown", this.handleScrollBarClick), this.workspaceDom.addEventListener("mouseup", this.handleScrollBarClick), this.workspaceDom.addEventListener("scroll", this.handleWorkspaceScroll), window.addEventListener(I.a.document.FINISH_FIRST_SCREEN, this.handleFinishFirstScreen), window.addEventListener(I.a.shape.ON_ATTACHMENT_PREVIEW, this.handleAttachmentPreview), bt.a.subscribes(), this.pageContainerDom && (vn.a.bindTryEditEvent(this.pageContainerDom), gn.a.bindTryEditEvent(this.pageContainerDom)), window.addEventListener(I.a.pageBackground.ON_PAGE_GROUND_UPDATE, this.handleBackgroundChange))
                        }
                    }, {
                        key: "unBindEvent",
                        value: function() {
                            window.removeEventListener(C.default.names.network.ON_FILE_PASSWORD_ERROR, this.handleFilePassword), window.removeEventListener(I.a.scroll.FREE_SCROLL_BAR_STYLE, this.handleScrollBarStyle), window.removeEventListener(I.a.contentControls.ON_CONTROL_PREMISSION_WPS_PREVIEW_OPEN, this.handlePreviewModeOpen), Object(we.b)() || (window.removeEventListener(C.default.names.network.ON_CONNECTED, this.handleConnected), window.removeEventListener(C.default.names.network.ON_RPC_OFFLINE, this.handleOffline), window.removeEventListener(C.default.names.network.UPDATE_NEW_VERSION, this.handleStoreGcp), window.removeEventListener(C.default.names.file.ON_EXPORT_OFD, this.handleOfdDialog), window.removeEventListener(C.default.names.ON_UIL_FINISH, this.handleUILFinish), window.removeEventListener(I.a.restrictEdit.ON_RESTRICT_STATE_CHANGE, this.handleRestrictEditStateChange), window.removeEventListener(I.a.restrictEdit.ON_PERM_OUTER_OF_LIMIT_AREA_CHANGE, this.handleLimitAreaStatusChange), window.removeEventListener(I.a.names.DOC_SELECTION_CHANGED, this.handleSelectionChange), window.removeEventListener(I.a.names.DOC_WORKSPACE_SHOULD_HORIZONTAL_SCROLL, this.changeHorizontalScroll), window.removeEventListener(I.a.revision.REVISION_DATA_END, this.revisionDataEnd), window.removeEventListener(I.a.webMode.ON_UPDATE_OUTDIV, this.handleOnCreateWebViewOutDiv), window.removeEventListener(I.a.webMode.ON_FILENAME_SWITCH, this.handleWebModeFilenameSwitched), window.removeEventListener(I.a.document.ON_DOC_BEFORE_OPEN, this.handleBeforeOpen), window.removeEventListener(I.a.document.ON_DOC_AFTER_INIT, this.handleAfterInit), window.removeEventListener(I.a.document.ON_DOC_AFTER_OPEN, this.handleAfterOpen), window.removeEventListener(I.a.view.BEFORE_VIEW_MODE_CHANGED, this.beforeViewModeChanged), window.removeEventListener(I.a.view.AFTER_VIEW_MODE_CHANGED, this.afterViewModeChanged), window.removeEventListener(I.a.names.DOC_INIT_IMAGE_END, this.initImageEnd), window.removeEventListener(I.a.names.ON_CORE_ERROR, this.handleCoreError), window.removeEventListener(I.a.taskPane.SWITCH_RULER_VISIBLE, this.handleRulerVisibleSwitch), window.removeEventListener(I.a.ai.AI_CONTENT_DECISION_STATUS, this.changeAIDecisionStatus), window.removeEventListener(I.a.ai.AI_CONTENT_PANEL_VISIBLE_CHANGE, this.handleAIContentPanel), window.removeEventListener(I.a.ai.AI_AIASK_VISIBLE_CHANGE, this.handleAIAsk), this.workspaceDom.removeEventListener("mouseup", this.handleScrollBarClick), this.workspaceDom.removeEventListener("mousedown", this.handleScrollBarClick), this.workspaceDom.removeEventListener("scroll", this.handleWorkspaceScroll), window.removeEventListener(I.a.document.FINISH_FIRST_SCREEN, this.handleFinishFirstScreen), window.removeEventListener(I.a.shape.ON_ATTACHMENT_PREVIEW, this.handleAttachmentPreview), bt.a.unsubscribes(), this.pageContainerDom && (vn.a.unbindTryEditEvent(this.pageContainerDom), gn.a.unbindTryEditEvent(this.pageContainerDom)), window.removeEventListener(I.a.pageBackground.ON_PAGE_GROUND_UPDATE, this.handleBackgroundChange))
                        }
                    }, {
                        key: "componentDidMount",
                        value: function() {
                            this.bindEvent(), Object(we.b)() ? (this.openFile(), document.body.removeAttribute("oncontextmenu"), window.addEventListener("contextmenu", (function(e) {
                                e.stopPropagation()
                            }), {
                                capture: !0
                            }), document.body.classList.add("wps-preview"), C.default.dispatchEvent(C.default.names.SWITCH_HEADER_INNER_VISIBLE, {
                                visible: !1
                            })) : (this.initDocRc(), this.initCoopInfo(), this.openFile()), pn.d.init(), bn.a.onPageInitialization();
                            var e = window.__CONFIG__ && window.__CONFIG__.wps && window.__CONFIG__.wps.enableAreaProtection;
                            kt(!!e) && At("page_initialization"), Dt.initIMEUpdate({
                                blackList: [".virtual-input"]
                            });
                            try {
                                this.loafCollector = Object(jt.a)()
                            } catch (e) {
                                console.error("failed to create doc loaf collector", e)
                            }
                        }
                    }, {
                        key: "initDocRc",
                        value: function() {
                            this.docRcStart = new Ge
                        }
                    }, {
                        key: "openFile",
                        value: function() {
                            var e = arguments.length > 0 && void 0 !== arguments[0] && arguments[0],
                                t = this,
                                n = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "",
                                i = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : "",
                                o = this.state.readonly || e,
                                a = i || this.state.modifyPassword;
                            Object(Zt.c)(Zt.b.OPEN_PASSWORD, n), Object(Zt.c)(Zt.b.MODIFY_PASSWORD, a), this.setState({
                                hasPassword: !!n || !!a,
                                openPassword: n
                            });
                            var r = this.props.dispatch,
                                c = this.props.public,
                                l = c.user,
                                d = c.file,
                                u = this.props.match.params.fileid,
                                h = function(e, i) {
                                    e.docRcStart = t.docRcStart, e.frontUtil = me.a, e.fileId = u, e.dispatch = r, e.isPreview = Object(we.b)(), e.setWatermark(window.__WPSENV__.watermark), e.load(u, (function() {
                                        var n = e.isWebMode(),
                                            o = !1 !== e.data.doc.docInfo.woTemplateFileNameVisible;
                                        r(Ue.b(n)), r(Ue.a(o)), e.setWatermark(d.watermark), e.isNewDoc = P.b(d), l && l.id && e.loadInfo({
                                            userid: l.id,
                                            username: l.name,
                                            avatar: l.avatar
                                        }), t.setState({
                                            filePasswordType: null
                                        }), i();
                                        var a = {
                                            modeinfo: "webmode_" + (n ? "on" : "off"),
                                            fileid: window.fileInfo ? window.fileInfo.id : "unknown",
                                            new: e.isNewDoc ? "webNew" : "others"
                                        };
                                        e.isReadOnly() || (a.titleinfo = "title_" + (o ? "on" : "off")), window.collection("webmodeinfo", a);
                                        var s = {
                                            fileid: window.fileInfo ? window.fileInfo.id : "unknown",
                                            tableCount: e.data.doc.docInfo.tableCount
                                        };
                                        window.collection("docTableInfo", s), e.officialModeManager && e.officialModeManager.onLoadApp && e.officialModeManager.onLoadApp()
                                    }), o, n, a)
                                };
                            return new Promise((function(e) {
                                var n;
                                t.app ? h(t.app, e) : he()((n = s()(regeneratorRuntime.mark((function n(i) {
                                    return regeneratorRuntime.wrap((function(n) {
                                        for (;;) switch (n.prev = n.next) {
                                            case 0:
                                                return n.next = 2, i.createApp();
                                            case 2:
                                                t.app = n.sent, h(t.app, e);
                                            case 4:
                                            case "end":
                                                return n.stop()
                                        }
                                    }), n, t)
                                }))), function(e) {
                                    return n.apply(this, arguments)
                                }))
                            })).then((function() {
                                if (!t.app.isPreview) {
                                    var e = {
                                        commentsDataManager: new Te.a(u, t.props.dispatch, t.app),
                                        dispatch: t.props.dispatch,
                                        updateCommentsDataManager: function(e) {
                                            e.servicesLoader.commentsDataManager.clearAll(), e.servicesLoader.commentsDataManager = e.commentsDataManager = new Te.a(u, this.dispatch, e)
                                        }
                                    };
                                    t.app.setServicesLoader(e), t.docRcStart.setStatus("manager", !0)
                                }
                            })).then((function() {
                                t.setState({
                                    openPassword: "",
                                    modifyPassword: "",
                                    readonly: !1
                                }), C.default.dispatchEvent(C.default.names.ON_UIL_FINISH), t.app.api.hasPassword || window.collectionKmon({
                                    type: "wps_ttu",
                                    value: performance.now()
                                })
                            }))
                        }
                    }, {
                        key: "openFileByEdit",
                        value: function() {
                            var e = this,
                                t = arguments.length > 0 && void 0 !== arguments[0] && arguments[0],
                                n = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "";
                            this.setState({
                                readonly: t,
                                modifyPassword: n
                            }, (function() {
                                e.openFile(e.state.readonly, e.state.openPassword, e.state.modifyPassword)
                            }))
                        }
                    }, {
                        key: "openFileByPreview",
                        value: function() {
                            var e = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "",
                                t = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : "";
                            this.openFile(!0, e, t)
                        }
                    }, {
                        key: "componentWillUnmount",
                        value: function() {
                            this.app.frontUtil && this.app.frontUtil.clearAllControllerDialog(), this.unBindEvent(), pn.d.destory(), Dt.destroyIMEUpdate(), this.loafCollector && (this.loafCollector.destroy(), this.loafCollector = null)
                        }
                    }, {
                        key: "componentWillReceiveProps",
                        value: function(e) {
                            var t = e.public.network.openSuccess;
                            if (t && t !== this.props.public.network.openSuccess) {
                                var n = this.app.data.doc.getReadOnly() || !this.app.canEdit() || this.app.isAIContentGenerating,
                                    i = this.app.data.doc.templateType,
                                    o = this.app.data.doc.templateIndex,
                                    a = this.app.data.doc.templateVersion,
                                    r = this.app.data.doc.isTemplate,
                                    s = this.app.data.doc.isEnhancedTemplate;
                                this.setState({
                                    contentReadonly: n,
                                    isTemplate: r,
                                    isEnhancedTemplate: s,
                                    templateType: i,
                                    templateIndex: o,
                                    templateVersion: a
                                })
                            }
                            if (this.app) {
                                var c = e.public.user,
                                    l = c.id,
                                    d = c.name,
                                    u = c.avatar,
                                    h = e.public.file.user_acl;
                                if (this.app.userAclUpdate = h.update, l && this.app.loadInfo({
                                        userid: l,
                                        username: d,
                                        avatar: u
                                    }), this.props && this.props.public.file.name !== e.public.file.name && this.app.isWebMode() && this.app.workspace.canvasHandler) {
                                    var f = this.app.workspace.canvasHandler.getFilenameContainerInfo(),
                                        p = f.width,
                                        m = f.height,
                                        w = f.container;
                                    w && this.app.frontUtil.ReactDom.render(this.app.frontUtil.FileName({
                                        containerWidth: p,
                                        containerHeight: m,
                                        docInfo: this.app.data.doc.docInfo,
                                        file: e.public.file,
                                        dispatch: this.props.dispatch
                                    }), w)
                                }
                            }
                            this.initCoopInfo()
                        }
                    }, {
                        key: "handleSelectionChange",
                        value: function(e) {
                            var t = e.detail.selectionInfo,
                                n = void 0 === t ? {} : t,
                                i = n.isAllowFormatWithControl,
                                o = n.isAllowInsertBookmarkWithControl,
                                a = n.isInReadonlyDocumentField,
                                r = n.isOutOfEditableArea,
                                s = n.isPapxNonEditable,
                                c = n.isSelectionRangeNonEditable,
                                l = window.APP.data.selection.selContext.isInComment(),
                                d = Object(Bt.b)(this.state.isTemplate);
                            this.setState({
                                isAllowFormatWithControl: i,
                                isAllowInsertBookmarkWithControl: o,
                                isInReadonlyDocumentField: a,
                                isOutOfEditableArea: r,
                                isInComment: l,
                                isPapxNonEditable: s,
                                isSelectionRangeNonEditable: c,
                                extraProps: d
                            })
                        }
                    }, {
                        key: "initCoopInfo",
                        value: function() {
                            var e = this.props.match.params.fileid,
                                t = this.props.public.file.user_acl;
                            le.a.init(a()({}, C.default.names.cooper, I.a.names, I.a.cooperation, {
                                dispatchEvent: C.default.dispatchEvent
                            }), e, t, this.props.dispatch)
                        }
                    }, {
                        key: "handleToggleTaskPane",
                        value: function(e, t) {
                            e ? (this.uiActionCreators.changeTaskPanelStatus({
                                state: !0
                            }), this.setState({
                                taskPaneOpen: !0,
                                taskPaneType: t
                            })) : (this.uiActionCreators.changeTaskPanelStatus({
                                state: !1
                            }), this.setState({
                                taskPaneOpen: !1
                            }))
                        }
                    }, {
                        key: "handleToggleGuidePane",
                        value: function(e) {
                            this.uiActionCreators.changeGuidePanelStatus({
                                state: e
                            }), this.setState({
                                guidePaneOpen: e
                            })
                        }
                    }, {
                        key: "handleWorkspaceScroll",
                        value: function(e) {
                            e.target === this.workspaceDom && (this.workspaceDom.cacheDOMAttr.scrollTop > 0 ? this.setState({
                                scroll: !0
                            }) : this.setState({
                                scroll: !1
                            })), this._clickScrollBarStart && (this._hasScrolledByScrollBar = !0), this._checkScrollToEnd()
                        }
                    }, {
                        key: "changeHorizontalScroll",
                        value: function(e) {
                            var t = e.detail.isHorizontalScroll;
                            this.setState({
                                isHorizontalScroll: t
                            })
                        }
                    }, {
                        key: "handleScrollBarClick",
                        value: function(e) {
                            var t = this.workspaceDom.getBoundingClientRect().right;
                            if (window.APP && window.APP.workspace && !(window.APP.workspace.container.cacheDOMAttr.clientHeight <= this.workspaceDom.cacheDOMAttr.clientHeight)) {
                                if ("mousedown" === e.type) {
                                    if (!(e.x >= t - 17 && e.x <= t)) return;
                                    this._clickScrollBarStart = !0, this._clickScrollBarStartTime = Date.now(), this._hasScrolledByScrollBar = !1
                                }
                                "mouseup" === e.type && this._clickScrollBarStart && (this._hasScrolledByScrollBar ? Date.now() - this._clickScrollBarStartTime > 300 ? window.collection("scrollbar", "action", "drag") : window.collection("scrollbar", "action", "click_scroll") : window.collection("scrollbar", "action", "click"), this._clickScrollBarStart = !1)
                            }
                        }
                    }, {
                        key: "handleFilePassword",
                        value: function(e) {
                            var t = this,
                                n = e.detail.type;
                            window.__WPSENV__.reduxDispatch(Object(Tt.b)(!0));
                            var i = Object(we.c)();
                            yn && !i || n !== It.a.NeedModifyPassword && n !== It.a.InvalidModifyPassword ? this.setState({
                                filePasswordType: n
                            }) : setTimeout((function() {
                                t.openFile(!0, t.state.openPassword)
                            }), 0)
                        }
                    }, {
                        key: "handleRestrictEditStateChange",
                        value: function(e) {
                            var t = e.detail,
                                n = {
                                    inRestrictEditMode: t.isFormProtect,
                                    inReadonlyProtectMode: t.isReadonlyProtect,
                                    inRevisionProtectMode: t.isRevisionProtect,
                                    inCommentProtectMode: t.isCommentProtect
                                };
                            this.setState(a()({}, n)), this.actions.switchRestrictEditMode(n)
                        }
                    }, {
                        key: "handleConnected",
                        value: function() {
                            window.APP.workspace && window.APP.workspace.hideToast()
                        }
                    }, {
                        key: "handleOffline",
                        value: function() {
                            window.APP.workspace && "CONNECTED" != window.RPCClient.getState() && window.fileInfo && !window.fileInfo.isDelete && (window.APP.api.hasCommands() ? gn.a.showOfflineEditToast() : gn.a.isOfflineTipsDisabled() || window.APP.workspace.showToast("warn", Object(be.a)(), null, 0))
                        }
                    }, {
                        key: "handleStoreGcp",
                        value: function() {
                            window.APP.workspace && window.APP.workspace.allowRestoreGcp()
                        }
                    }, {
                        key: "beforeViewModeChanged",
                        value: function() {
                            this.setState({
                                viewChanging: !0
                            })
                        }
                    }, {
                        key: "afterViewModeChanged",
                        value: function(e) {
                            this.setState({
                                viewChanging: !1
                            }), 2 === e.detail.typoMode && this.setState({
                                rulerVisible: !1
                            })
                        }
                    }, {
                        key: "handleBeforeOpen",
                        value: function() {
                            window.APP && window.APP.workspace && window.APP.workspace && window.APP.workspace.storeGcp(), this.setState({
                                initializing: !0,
                                opening: !0
                            })
                        }
                    }, {
                        key: "handleAfterInit",
                        value: function() {
                            this.setState({
                                initializing: !1
                            })
                        }
                    }, {
                        key: "handleAfterOpen",
                        value: function() {
                            this.setState({
                                opening: !1
                            })
                        }
                    }, {
                        key: "revisionDataEnd",
                        value: function(e) {
                            var t = e.detail,
                                n = t.isShowRevisionPaginator,
                                i = t.data,
                                o = t.compareVersion;
                            this.setState({
                                isShowRevisionPaginator: n,
                                modifyData: i,
                                compareVersion: o
                            }, (function() {
                                I.a.dispatchEvent(I.a.revision.ON_HISTORY_REVISION_TOOL_SHOW, {
                                    visible: n
                                })
                            }))
                        }
                    }, {
                        key: "handleOnCreateWebViewOutDiv",
                        value: function(e) {
                            this.switchWebModeFilename(e.detail, !0)
                        }
                    }, {
                        key: "handleOfdDialog",
                        value: function() {
                            var e = !(arguments.length > 0 && void 0 !== arguments[0]) || arguments[0];
                            this.setState({
                                isShowOfd: e
                            })
                        }
                    }, {
                        key: "handleUILFinish",
                        value: (n = s()(regeneratorRuntime.mark((function e() {
                            var t, n, i;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (t = window.APP && window.APP.restrictEditHandler && window.APP.restrictEditHandler.isLimitAreaEnable, kt(!!t) && (I.a.dispatchEvent(I.a.taskPane.OPEN_AREA_PROTECTION), At("panel_succeed"), Object(S.removeQuery)("WpsActionExec")), "1" !== Object(S.getQuery)("spacecheck")) {
                                            e.next = 14;
                                            break
                                        }
                                        if (n = window.fileInfo && window.fileInfo.creator && window.fileInfo.creator.id || "", i = window.APP && window.APP.info && window.APP.info.userid || "", !n || !i || n !== i) {
                                            e.next = 14;
                                            break
                                        }
                                        return e.next = 9, St.b.updateSpaceInfo();
                                    case 9:
                                        if (!St.b.checkSpaceFull()) {
                                            e.next = 14;
                                            break
                                        }
                                        return e.next = 13, St.b.showSpaceFullModal();
                                    case 13:
                                        return e.abrupt("return");
                                    case 14:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function() {
                            return n.apply(this, arguments)
                        })
                    }, {
                        key: "render",
                        value: function() {
                            var e = this,
                                t = this.state,
                                n = t.filePasswordType,
                                i = t.contentReadonly,
                                o = t.isFinishFirstScreen,
                                r = t.isTemplate,
                                s = t.isEnhancedTemplate,
                                c = t.templateType,
                                l = t.templateIndex,
                                d = t.hasPassword,
                                u = t.scroll,
                                h = t.taskPaneOpen,
                                f = t.templateVersion,
                                p = t.inRestrictEditMode,
                                m = t.inReadonlyProtectMode,
                                w = t.inRevisionProtectMode,
                                v = t.inCommentProtectMode,
                                g = t.isAllowFormatWithControl,
                                _ = void 0 === g || g,
                                C = t.isAllowInsertBookmarkWithControl,
                                P = void 0 === C || C,
                                I = t.isHorizontalScroll,
                                T = t.guidePaneOpen,
                                A = t.isShowRevisionPaginator,
                                R = t.modifyData,
                                N = t.compareVersion,
                                L = t.initializing,
                                M = t.opening,
                                D = t.viewChanging,
                                F = t.isInReadonlyDocumentField,
                                j = t.isSelectionRangeNonEditable,
                                B = t.isOutOfEditableArea,
                                H = t.isInComment,
                                W = t.isShowOfd,
                                U = t.isInitImageEnd,
                                G = t.aiContentVisible,
                                V = t.aiAskVisible,
                                z = t.openType,
                                J = t.aiContentInfo,
                                q = t.isCoreError,
                                K = t.isShowTemplateModel,
                                Y = t.customStyle,
                                Q = t.isCtrlPermissionPreview,
                                X = t.rulerVisible,
                                Z = t.pageInfo,
                                ee = t.taskPaneType,
                                ne = t.isPapxNonEditable,
                                oe = t.showFontInspection,
                                ae = t.attachmentPreviewVisible,
                                se = t.isLimitAreaStatus,
                                le = t.hasPageBg,
                                de = t.extraProps,
                                ue = void 0 === de ? {} : de,
                                he = p || m || v || w,
                                fe = this.props,
                                me = fe.dispatch,
                                be = fe.writer,
                                ge = this.props.public,
                                _e = ge.user,
                                Ee = ge.file,
                                Ce = ge.cmb,
                                Pe = Ce.collapseHeader,
                                Oe = Ce.showBanner,
                                ye = this.isOpenSuccess,
                                Se = !Object(S.hasQuery)("version") && !Object(S.hasQuery)("hidecmb"),
                                Te = !Object(y.g)() && !Object(y.h)(),
                                ke = Se && !Pe && Te,
                                Ae = X && Te,
                                Ne = i || !Ee.user_acl.update,
                                Le = this.props.public.network.connected,
                                De = "read" === Ee.readingModeStatus,
                                je = Y.bgColor,
                                He = Y.hoverBgColor,
                                We = Y.borderRadius,
                                Ue = Y.scrollbarTrackWidth,
                                Ge = Y.wpsTaskPaneWidth,
                                Ve = a()({
                                    "--bgColor": je,
                                    "--hoverBgColor": He,
                                    "--borderRadius": We,
                                    "--scrollbarTrackWidth": Ue
                                }, Ge > 0 ? {
                                    "--wps-task-pane-width": Ge + "px"
                                } : {}),
                                ze = Ee.user_acl.control_set,
                                Je = Se && ye || Object(S.hasQuery)("version") && !Object(S.hasQuery)("simple") || ze,
                                Ke = Se && ye && !Ne && s,
                                Qe = !Object(S.hasQuery)("version") && (ye || !L),
                                $e = be && be.docmap.show,
                                tt = Object(S.hasQuery)("version") && !Object(S.hasQuery)("simple"),
                                it = Object(we.b)(),
                                at = Object(S.hasQuery)("debugger"),
                                st = Object(S.hasQuery)("simple"),
                                lt = window.__CONFIG__.wps.isShowHorizontalScroll && I;
                            return it ? b.a.createElement("div", {
                                className: E()("xc-preview-container", {
                                    "show-status-bar": window.__CONFIG__.wps.isShowBottomStatusBar,
                                    isDebugger: at && oe,
                                    isSimple: st
                                }),
                                style: Ve
                            }, (n === It.a.NeedPassword || n === It.a.InvalidPassword) && Object(x.a)(re.a, {
                                type: this.state.filePasswordType,
                                file: this.props.public.file,
                                submit: this.openFileByPreview
                            }), b.a.createElement("div", {
                                className: "preview-page-container"
                            }, b.a.createElement("div", {
                                className: "pages-list",
                                tabIndex: "-1"
                            })), ye && at && oe && Object(x.a)(ie.a, {
                                onClose: this.handleCloseFontException
                            }), ye && Object(x.a)(te.a, {
                                openSuccess: ye,
                                connected: Le,
                                readOnly: Ne,
                                dispatch: me,
                                app: this.app,
                                fileInfo: Ee,
                                user: _e,
                                isRestrictProtectOn: he,
                                taskPaneOpen: h,
                                taskPaneType: ee,
                                isInReadingMode: De
                            }), ye && Object(x.a)(ct.a, {
                                connected: Le,
                                dispatch: me,
                                isPreview: it
                            }), b.a.createElement($, {
                                connected: Le,
                                dispatch: me
                            }), Q && Object(x.a)(Et.a), Object(x.a)(Pt.a)) : b.a.createElement("div", {
                                className: "edit-area",
                                style: Ve
                            }, ae && Object(x.a)(Me.a, {
                                readOnly: Ne,
                                connected: Le,
                                inRestrictEditMode: p
                            }), window.__CONFIG__.wps.isShowDocMap && !M && ye && !D && Object(x.a)(xe.a, {
                                readOnly: Ne,
                                loadCMB: ke,
                                taskPaneOpen: h,
                                isHorizontalScroll: I,
                                isInReadingMode: De,
                                rulerVisible: Ae
                            }), Ae && Object(x.a)(Wt.a, {
                                readOnly: Ne,
                                connected: Le,
                                inRestrictEditMode: p,
                                isPapxNonEditable: ne,
                                collapseHeader: Pe,
                                showBanner: Oe,
                                isHistory: tt,
                                isInReadingMode: De,
                                pageInfo: Z
                            }), (!Object(S.hasQuery)("simple") || ze) && o && Object(x.a)(k.a, {
                                readOnly: Ne,
                                showCommandBars: ke,
                                hasPassword: d,
                                isWriteGuide: Ke,
                                showTaskPane: Je,
                                openSuccess: ye,
                                handleToggleTaskPane: this.handleToggleTaskPane,
                                inRestrictEditMode: p,
                                inReadonlyProtectMode: m,
                                inRevisionProtectMode: w,
                                inCommentProtectMode: v,
                                isAllowFormatWithControl: _,
                                isAllowInsertBookmarkWithControl: P,
                                isOutOfEditableArea: B,
                                isInComment: H,
                                setTaskPaneWidth: this.setTaskPaneWidth,
                                isInReadonlyDocumentField: F,
                                isSelectionRangeNonEditable: j,
                                isInReadingMode: De
                            }), o && Object(x.a)(fn.a, {
                                dispatch: me,
                                connected: Le
                            }), Ke && o && Object(x.a)(Fe.a, {
                                showCommandBars: Se,
                                connected: Le,
                                templateType: c,
                                templateIndex: l,
                                templateVersion: f,
                                handleToggleTaskPane: this.handleToggleTaskPane,
                                handleToggleGuidePane: this.handleToggleGuidePane
                            }), b.a.createElement($, {
                                connected: Le,
                                dispatch: me
                            }), !window.__CONFIG__.wps.isHideRevisionPaginator && A && o && Object(x.a)(Be.a, {
                                data: R,
                                compareVersion: N,
                                dispatch: me,
                                connected: Le
                            }), b.a.createElement(Re, {
                                available: !Ne && !Ke
                            }), b.a.createElement("div", {
                                className: E()("wps-wrap", {
                                    "show-cmd-bar": ke,
                                    "is-history": tt,
                                    "show-ruler": Ae,
                                    "show-cmd-banner": Oe && !Pe && Se,
                                    "show-doc-map": $e,
                                    "show-task-pane": h && !n,
                                    "show-guide-pane": T && !n,
                                    "ai-assistant-panel-visible": ee === gt.d.ai,
                                    "show-status-bar": window.__CONFIG__.wps.isShowBottomStatusBar,
                                    "has-page-bg": !!this.hasBgShape || le,
                                    isDebugger: at && oe
                                })
                            }, b.a.createElement("div", {
                                id: "workspace",
                                ref: function(t) {
                                    return e.workspaceDom = t
                                },
                                className: E()({
                                    "show-paginator": !window.__CONFIG__.wps.isHideRevisionPaginator && A,
                                    "is-horizontal-scroll": lt,
                                    "is-IE": En,
                                    "w-eye-protect-mode": !Cn && window.APP && window.APP.workspace && window.APP.workspace.isEyeProtectMode()
                                })
                            }, (n === It.a.NeedPassword || n === It.a.InvalidPassword) && Object(x.a)(re.a, {
                                type: n,
                                file: Ee,
                                submit: this.openFile
                            }), (n === It.a.NeedModifyPassword || n === It.a.InvalidModifyPassword) && Object(x.a)(ce.a, {
                                submit: this.openFileByEdit
                            }), b.a.createElement(ve.a, {
                                connected: Le
                            }), b.a.createElement("div", {
                                className: "dom-container"
                            }, b.a.createElement("div", {
                                className: "no-scale-container no-scale"
                            }, b.a.createElement("div", {
                                className: "components-container index-level-1"
                            })), b.a.createElement("div", {
                                className: "scale-container scale"
                            }, b.a.createElement("div", {
                                className: "components-container index-level-1"
                            }), b.a.createElement("div", {
                                className: "components-container index-level-2"
                            }, !M && Object(x.a)(et.a, {
                                connected: Le,
                                inRestrictEditMode: p,
                                isInReadingMode: De
                            }), !M && b.a.createElement(b.a.Fragment, null, b.a.createElement(Ie, {
                                connected: Le,
                                readOnly: Ne,
                                isInReadingMode: De
                            }), Object(x.a)(Ye.a, {
                                connected: Le,
                                isInReadingMode: De
                            }), !Ne && Object(x.a)(ot.a, {})), !M && Object(x.a)(nt.a))), b.a.createElement("div", {
                                className: "no-scale-container"
                            }, b.a.createElement("div", {
                                className: "components-container index-level-1"
                            }, b.a.createElement(Ze.a, {
                                openSuccess: ye,
                                viewChanging: D
                            })), b.a.createElement("div", {
                                className: "permanent-container cursor-container index-level-1"
                            }), b.a.createElement(Kt, null), G && Object(x.a)(Gt.a, a()({
                                connected: Le,
                                inRestrictEditMode: p,
                                isSelectionRangeNonEditable: j,
                                inReadonlyProtectMode: m,
                                inCommentProtectMode: v,
                                inRevisionProtectMode: w
                            }, J))), b.a.createElement("div", {
                                className: "scale-container"
                            }, b.a.createElement("div", {
                                className: "components-container index-level-1"
                            }, !M && b.a.createElement(qe, {
                                visible: ye,
                                connected: Le,
                                readOnly: Ne,
                                inRestrictEditMode: p,
                                isSelectionRangeNonEditable: j,
                                inReadonlyProtectMode: m,
                                inCommentProtectMode: v,
                                inRevisionProtectMode: w,
                                isAllowFormatWithControl: _,
                                isShowDocMap: $e,
                                isInReadonlyDocumentField: F,
                                isInReadingMode: De
                            })))), b.a.createElement("div", {
                                className: "uil-monitor-tier"
                            }, b.a.createElement("div", {
                                className: "page-container " + (O.isMacOs ? " is-mac" : ""),
                                ref: function(t) {
                                    return e.pageContainerDom = t
                                }
                            })), b.a.createElement("div", {
                                className: "page-outside-container"
                            }, ye && Object(x.a)(dt.a), ye && O.isPad && Object(x.a)(ht.a)), ye && On && !G && Object(x.a)(wt.a, {
                                isShowTemplateModel: K,
                                isInReadingMode: De,
                                onChangeTemplateVisible: this.handleChangeTemplateVisible
                            })), ye && at && oe && Object(x.a)(ie.a, {
                                onClose: this.handleCloseFontException
                            }), o && ye && Object(x.a)(te.a, {
                                openSuccess: ye,
                                connected: Le,
                                readOnly: Ne,
                                dispatch: me,
                                app: this.app,
                                fileInfo: Ee,
                                user: _e,
                                isRestrictProtectOn: he,
                                isLimitAreaStatus: se,
                                taskPaneOpen: h,
                                taskPaneType: ee,
                                isInReadingMode: De
                            })), b.a.createElement("div", {
                                className: E()("text-float-menu-wrapper", {
                                    "show-cmd-bar": ke,
                                    "is-history": tt,
                                    "show-ruler": Ae,
                                    "show-doc-map": $e,
                                    "show-task-pane": h && !n,
                                    "show-guide-pane": T && !n,
                                    "ai-assistant-panel-visible": ee === gt.d.ai,
                                    "show-status-bar": window.__CONFIG__.wps.isShowBottomStatusBar,
                                    isDebugger: at && oe
                                })
                            }, ye && Object(x.a)(wn.a, {
                                dispatch: me,
                                readOnly: Ne,
                                isInReadingMode: De,
                                extraProps: ue
                            }), V && Object(x.a)(ln.a, {
                                openType: z
                            })), Qe && Object(x.a)(pe.a, {
                                dispatch: me,
                                readOnly: Ne,
                                isTemplate: r,
                                scroll: u,
                                taskPaneOpen: h,
                                inRestrictEditMode: p,
                                inReadonlyProtectMode: m,
                                inRevisionProtectMode: w,
                                inCommentProtectMode: v,
                                isAllowFormatWithControl: _,
                                visible: Se && Te,
                                isInReadingMode: De,
                                extraProps: ue
                            }), ye && Object(x.a)(rt.a, {
                                file: Ee,
                                connected: Le,
                                user: _e,
                                readOnly: Ne,
                                inRestrictEditMode: p,
                                isAllowFormatWithControl: _,
                                isInitImageEnd: U,
                                isCoreError: q,
                                dispatch: me,
                                isInReadingMode: De,
                                extraProps: {
                                    disableInsertProtectionArea: ue.disableInsertProtectionArea,
                                    disableSelectAll: ue.disableSelectAll
                                }
                            }), ye && W && Object(x.a)(Xe.a, {
                                connected: Le,
                                dispatch: me,
                                cancel: function() {
                                    return e.handleOfdDialog(!1)
                                }
                            }), ye && On && Object(x.a)(pt.a, {
                                isShowTemplateModel: K,
                                onChangeTemplateVisible: this.handleChangeTemplateVisible
                            }), Object(x.a)(Pt.a), ye && Object(x.a)(yt.a, {
                                connected: Le
                            }), ye && Object(x.a)(Qt.a), b.a.createElement(sn, null))
                        }
                    }, {
                        key: "isOpenSuccess",
                        get: function() {
                            var e = this.props.public.network.openSuccess,
                                t = Object(we.b)();
                            return Xt.a.disableNewOpenSuccess ? e : e && (!this.state.opening || t)
                        }
                    }, {
                        key: "hasBgShape",
                        get: function() {
                            var e = void 0;
                            if (window.APP && window.APP.data && window.APP.data.typoinfo && (window.APP.data.getCurrentTypoMode() === de.a.MODE_PC && window.APP.data.typoinfo.layout_pages.length > 0 ? e = window.APP.data.typoinfo.layout_pages[0].backgroundShape : window.APP.data.getCurrentTypoMode() === de.a.MODE_WEB && (e = window.APP.data.typoinfo.backgroundShape)), e) {
                                var t = e.shapeData.private.fill;
                                if (t && t.type === Ft.e.FillTypeSolidColor) return !0
                            }
                            return !1
                        }
                    }]), t
                }(w.PureComponent),
                In = function() {
                    var e, t = this;
                    this.state = {
                        officeType: P.k(),
                        filePasswordType: null,
                        contentReadonly: !1,
                        hasPassword: !1,
                        inRestrictEditMode: void 0,
                        inReadonlyProtectMode: void 0,
                        inRevisionProtectMode: void 0,
                        inCommentProtectMode: void 0,
                        taskPaneOpen: !1,
                        scroll: !1,
                        isTemplate: !1,
                        isEnhancedTemplate: !1,
                        isInitImageEnd: !1,
                        isAllowFormatWithControl: !0,
                        isAllowInsertBookmarkWithControl: !0,
                        isHorizontalScroll: !1,
                        guidePaneOpen: !1,
                        isShowRevisionPaginator: !1,
                        modifyData: null,
                        compareVersion: null,
                        initializing: !0,
                        opening: !0,
                        isShowOfd: !1,
                        isCoreError: !1,
                        rulerVisible: !1,
                        pageInfo: {
                            left: 0,
                            width: 0
                        },
                        isPapxNonEditable: !1,
                        isShowTemplateModel: !1,
                        customStyle: {
                            bgColor: "var(--kd-color-fill-heavy)",
                            hoverBgColor: "var(--kd-color-fill-extra-heavy)",
                            borderRadius: "8px",
                            scrollbarTrackWidth: "14px",
                            wpsTaskPaneWidth: 0
                        },
                        isCtrlPermissionPreview: !1,
                        isSelectionRangeNonEditable: !1,
                        isInReadonlyDocumentField: !1,
                        showFontInspection: !0,
                        aiContentVisible: !1,
                        aiAskVisible: !1,
                        aiContentInfo: {},
                        openPassword: "",
                        readonly: !1,
                        modifyPassword: "",
                        isFinishFirstScreen: !1,
                        isLimitAreaStatus: !1,
                        attachmentPreviewVisible: !1,
                        hasPageBg: !1
                    }, this.handleCoreError = function() {
                        t.setState({
                            isCoreError: !0
                        })
                    }, this.handleRulerVisibleSwitch = function(e) {
                        var n = e.detail,
                            i = n.status,
                            o = n.pageInfo;
                        t.setState({
                            rulerVisible: i,
                            pageInfo: o
                        })
                    }, this.changeAIDecisionStatus = function(e) {
                        var n = e.detail.isAIContentGenerating,
                            i = t.app.data.doc.getReadOnly() || !t.app.canEdit() || n;
                        t.setState({
                            contentReadonly: i
                        })
                    }, this.handleAIContentPanel = (e = s()(regeneratorRuntime.mark((function e(n) {
                        var i, o, a, r, s, c, l, d, u, h, f, p, m, w;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return i = n.detail, o = i.visible, a = i.prompt, r = i.immediate, s = i.privilegeAttr, c = i.instruction, l = i.tempCotStatus, d = i.openWay, u = i.question, h = i.immediateGetContent, f = i.dwAttr, p = i.isSelectPara, m = t.state.isShowTemplateModel, e.prev = 2, e.next = 5, Object(_n.d)(a);
                                case 5:
                                    w = e.sent, t.setState({
                                        isShowTemplateModel: m && !o,
                                        aiContentVisible: o,
                                        aiContentInfo: {
                                            prompt: w,
                                            immediate: r,
                                            question: u,
                                            openWay: d,
                                            dwAttr: f,
                                            immediateGetContent: h,
                                            isSelectPara: p,
                                            privilegeAttr: s,
                                            instruction: c,
                                            tempCotStatus: l
                                        }
                                    }), e.next = 12;
                                    break;
                                case 9:
                                    e.prev = 9, e.t0 = e.catch(2), Object(_n.c)(e.t0);
                                case 12:
                                case "end":
                                    return e.stop()
                            }
                        }), e, t, [
                            [2, 9]
                        ])
                    }))), function(t) {
                        return e.apply(this, arguments)
                    }), this.handleAIAsk = function(e) {
                        var n = e.detail,
                            i = n.visible,
                            o = n.openType;
                        t.setState({
                            aiAskVisible: i,
                            openType: o
                        })
                    }, this.initImageEnd = function() {
                        t.setState({
                            isInitImageEnd: !0
                        })
                    }, this.handleFinishFirstScreen = function() {
                        t.setState({
                            isFinishFirstScreen: !0
                        })
                    }, this.handleLimitAreaStatusChange = function(e) {
                        if (window.APP && window.APP.restrictEditHandler && window.APP.restrictEditHandler.isLimitAreaEnable) {
                            var n = e.detail.val,
                                i = window.APP.restrictEditHandler,
                                o = i.isLimitAreaOn,
                                a = !i.isFileCreator && o && n !== vt.b.EDIT;
                            t.setState({
                                isLimitAreaStatus: a
                            })
                        }
                    }, this.switchWebModeFilename = function(e, n) {
                        var i = e.containerDiv,
                            o = e.containerHeight,
                            a = e.containerWidth,
                            r = e.docInfo,
                            s = r.woTemplateFileNameVisible;
                        if (!n || !1 !== s) {
                            var c = t.props.dispatch,
                                l = {
                                    file: t.props.public.file,
                                    dispatch: c,
                                    containerHeight: o,
                                    containerWidth: a,
                                    docInfo: r
                                };
                            c(Ue.a(!1 !== s)), t.app.frontUtil.ReactDom.render(t.app.frontUtil.FileName(l), i)
                        }
                    }, this.handleWebModeFilenameSwitched = function(e) {
                        t.switchWebModeFilename(e.detail, !1)
                    }, this.handleChangeTemplateVisible = function(e) {
                        t.setState({
                            isShowTemplateModel: e
                        })
                    }, this.handleAttachmentPreview = function(e) {
                        t.setState({
                            attachmentPreviewVisible: e.detail && e.detail.visible
                        })
                    }, this.handleBackgroundChange = function() {
                        t.setState({
                            hasPageBg: !!t.hasBgShape
                        })
                    }, this.handleScrollBarStyle = function(e) {
                        var n = t.state.customStyle,
                            i = e.detail,
                            o = i.BackgroundColor,
                            r = i.HoverBackgroundColor,
                            s = i.ScrollBarWidth,
                            c = i.BorderRadius,
                            l = "number" == typeof s ? s + 8 + "px" : n.scrollbarTrackWidth,
                            d = "number" == typeof c ? c + "px" : n.borderRadius;
                        t.setState({
                            customStyle: a()({}, n, {
                                borderRadius: d,
                                scrollbarTrackWidth: l,
                                bgColor: o || n.bgColor,
                                hoverBgColor: r || n.hoverBgColor
                            })
                        })
                    }, this.handlePreviewModeOpen = function() {
                        t.setState({
                            isCtrlPermissionPreview: !0
                        })
                    }, this.handleCloseFontException = function() {
                        t.setState({
                            showFontInspection: !1
                        })
                    }, this.setTaskPaneWidth = function(e) {
                        var n = t.state.customStyle;
                        "number" == typeof e && e >= 0 && e !== n.wpsTaskPaneWidth && t.setState({
                            customStyle: a()({}, n, {
                                wpsTaskPaneWidth: e
                            })
                        })
                    }
                };
            t.default = Object(v.b)((function(e) {
                return e
            }))(Sn)
        },
        cc2b: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("f756"), n.e("c46a")]).then(n.bind(null, "5b6a")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        ce09: function(e, t, n) {
            "use strict";
            var i = n("1bd7"),
                o = n.n(i).a.createContext({
                    visible: !1,
                    connected: !1,
                    readOnly: !0,
                    inRestrictEditMode: !0,
                    inReadonlyProtectMode: !1,
                    inCommentProtectMode: !1,
                    inRevisionProtectMode: !1,
                    isSelectionRangeNonEditable: !1,
                    isAllowFormatWithControl: !0,
                    isShowDocMap: !1,
                    isInReadonlyDocumentField: !1,
                    isInReadingMode: !1
                });
            t.a = o
        },
        da1e: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("f436"), n.e("60b7"), n.e("7889"), n.e("b3ad")]).then(n.bind(null, "cdf0")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        e212: function(e, t, n) {
            "use strict";

            function i() {
                return window.APP.isReadOnly() ? _i18n("", "Disconnected from the server, please check the network settings first.", "cnbtb9") : _i18n("", "To disconnect from the server, in order to avoid loss of content after editing, please check the network settings first.", "779zni")
            }
            n.d(t, "a", (function() {
                return i
            }))
        },
        e4eb: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("7889"), n.e("6b3a")]).then(n.bind(null, "5736")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        e982: function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return i
            }));
            var i, o = n("ef68"),
                a = n("d605"),
                r = n("c258");
            ! function(e) {
                e.Copy = "0", e.Click = "1", e.Move = "2", e.ClickMobile = "3"
            }(i || (i = {}));
            var s = new(function() {
                function e() {
                    this.skippedChecks = 0, this.isSkip = !1, this.isSpaceFull = !1, this.payParams = {
                        payconfig: "",
                        csourceSuffix: "cloud_space",
                        env: "",
                        entry: "click"
                    }, this.collectionAction = i.Click, this._spaceInfoCache = null, this.updateSpaceInfo = Object(r.b)(this._updateSpaceInfo, 5e3)
                }
                return e.prototype.reset = function() {
                    this.skippedChecks = 0, this.isSkip = !1, this.isSpaceFull = !1
                }, e.prototype.getPayParams = function() {
                    return Object(o.__awaiter)(this, void 0, void 0, (function() {
                        var e, t, n, i, a, r, s, c;
                        return Object(o.__generator)(this, (function(o) {
                            switch (o.label) {
                                case 0:
                                    return e = this.payParams, t = e.csourceSuffix, n = e.entry, i = this.payParams, a = i.payconfig, r = i.env, !window.__WPSPLUGIN__ || r && a ? [3, 2] : window.__WPSPLUGIN__.loader.search({
                                        pluginType: "VipPayCounter"
                                    }) ? [4, window.__WPSPLUGIN__.pluginMgr.getPlugin({
                                        pluginName: "VipPayCounter"
                                    })] : [3, 2];
                                case 1:
                                    s = o.sent(), c = new s, this.payParams.env = r = c.getDeviceType(), this.payParams.payconfig = a = c.getPayConfig(), o.label = 2;
                                case 2:
                                    return [2, {
                                        payconfig: a,
                                        csource: "".concat(r, "kdocs_").concat(t),
                                        component: "kdocs",
                                        position: "".concat(r, "kdocs_").concat(n, "_docfull")
                                    }]
                            }
                        }))
                    }))
                }, e.prototype.setPayParams = function(e) {
                    void 0 === e && (e = {}), this.payParams = Object(o.__assign)(Object(o.__assign)({}, this.payParams), e)
                }, e.prototype.getCollectionAction = function() {
                    var e = window.fileInfo.creator.id === window.APP.info.userid;
                    return "".concat(e ? "docfull_tips" : "docfull_tips1", "_").concat(this.collectionAction)
                }, e.prototype.setCollectionAction = function(e) {
                    this.collectionAction = e
                }, e.prototype._updateSpaceInfo = function() {
                    return Object(o.__awaiter)(this, void 0, void 0, (function() {
                        var e;
                        return Object(o.__generator)(this, (function(t) {
                            switch (t.label) {
                                case 0:
                                    return e = this, [4, Object(a.b)()];
                                case 1:
                                    return e._spaceInfoCache = t.sent(), [2]
                            }
                        }))
                    }))
                }, e.prototype.checkSpaceFull = function() {
                    if (this.isSkip) return this.skippedChecks++, this.skippedChecks >= e.maxSkippedChecks && this.reset(), !1;
                    var t = this._spaceInfoCache;
                    if (t) {
                        var n = t.used / t.total;
                        return n < e.checkThreshold ? (this.isSkip = !0, !1) : n >= 1 && (this.isSpaceFull = !0, !0)
                    }
                    return !1
                }, e.prototype.showSpaceFullModal = function() {
                    var e = this;
                    return new Promise((function(t, n) {
                        return Object(o.__awaiter)(e, void 0, void 0, (function() {
                            var e, n, i = this;
                            return Object(o.__generator)(this, (function(o) {
                                switch (o.label) {
                                    case 0:
                                        return [4, this.getPayParams()];
                                    case 1:
                                        return (e = o.sent()).payconfig ? (n = {
                                            payParams: e,
                                            spaceFullModalCallback: {
                                                close: function() {
                                                    t(!1)
                                                }
                                            },
                                            payCallback: {
                                                success: function() {
                                                    i.reset(), t(!0)
                                                },
                                                close: function() {
                                                    t(!1)
                                                }
                                            }
                                        }, [4, Object(a.c)(n)]) : [2, t(!0)];
                                    case 2:
                                        return !1 === o.sent() ? [2, t(!1)] : (window.collection("commandbar", "value", this.getCollectionAction()), [2])
                                }
                            }))
                        }))
                    }))
                }, e.checkThreshold = .9, e.maxSkippedChecks = 10, e
            }());
            t.b = s
        },
        eda9: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("f436"), n.e("60b7"), n.e("63ee")]).then(n.bind(null, "a842")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        eff1: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("60b7"), n.e("0ed5")]).then(n.bind(null, "0ff0")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        f68f: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("f436"), n.e("0f21"), n.e("67d7")]).then(n.bind(null, "bdcd")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        facf: function(e, t, n) {
            e.exports = function(e, t) {
                n.e("200c").then(n.bind(null, "3dd0")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        fbbd: function(e, t, n) {
            e.exports = function(e, t) {
                n.e("deb3").then(n.bind(null, "7dbd")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        feaa: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("f436"), n.e("13c5")]).then(n.bind(null, "1af3")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        ff56: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("59cd"), n.e("1ccf")]).then(n.bind(null, "dedd")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        }
    }
]);