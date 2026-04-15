(window.webpackJsonp = window.webpackJsonp || []).push([
    ["7f4e"], {
        ffed: function(e, i, t) {
            "use strict";
            t.r(i);
            var n = t("e8d1"),
                o = t.n(n),
                s = t("559a"),
                a = t.n(s),
                l = t("10b1"),
                r = t.n(l),
                d = t("6b8d"),
                c = t.n(d),
                h = t("6633"),
                p = t.n(h),
                g = t("54c6"),
                v = t("fdb2"),
                u = t("ee11"),
                f = t("6c44"),
                P = t("1a5c"),
                b = t("86ca"),
                S = t("ebcf"),
                y = t("244b"),
                C = t("ebb3"),
                m = t("bb4a"),
                _ = t("958f"),
                I = t("223e"),
                k = t("4a1f"),
                x = t("c438"),
                w = t("6d4e"),
                R = /[\u0e00-\u0e7f]/;

            function F(e, i) {
                return i.findIndex((function(i) {
                    if (e.length !== i.length) return !1;
                    for (var t = 0, n = i.length; t < n; ++t)
                        if (i[t] !== e[t]) return !1;
                    return !0
                })) >= 0
            }
            var T = function() {
                function e(i) {
                    c()(this, e), this.selection = i, this.data = this.selection.data, this.cachedSelectionInfo = {}
                }
                return p()(e, [{
                    key: "selectionBlock",
                    value: function(e) {
                        var i = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {},
                            t = r()({
                                isSend: !0,
                                isClick: !0
                            }, i);
                        if (e) {
                            var n = new v.a(this.selection, e),
                                o = n.pos;
                            if (o) {
                                var s = void 0;
                                if (!o.glyphTail) {
                                    s = g.a.moveNextPosition(this.data, n);
                                    var a = o.position,
                                        l = s;
                                    if (null !== s) return o.lineBreakHit && (l = a + 1), this.selection.setPosition(a, l, t), void this.selection.clearActiveCtrls()
                                }
                                if (!(s = g.a.movePreviousPosition(this.data, n))) return null;
                                this.selectionBlock(s, t)
                            }
                        }
                    }
                }, {
                    key: "patchForEngLexerBlank",
                    value: function(e, i) {
                        var t = e.begin,
                            n = e.end,
                            o = n - t,
                            s = n,
                            a = this.data.doc.getDataLogic("final").specHidden.getText(t, o).text;
                        if (/^[_A-Za-z0-9]+$/.test(a)) {
                            var l = this.data.doc.getDataLogic("final").specHidden.getSpaceAfterPos(n, 4, {
                                pos: n,
                                len: i - n
                            });
                            null != l && (s = l)
                        }
                        return s
                    }
                }, {
                    key: "extendSelectBlock",
                    value: function(e, i) {
                        var t = this,
                            n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : {},
                            o = r()({
                                isSend: !0
                            }, n),
                            s = this.data.doc.getDataLogic("final").specHidden.getSentenceByPunctuation(e);
                        if (!s || !s.fragment) return this.selectionBlock(e, o), i && i(!1), !1;
                        var a = s.limit,
                            l = s.fragment.range,
                            d = l.begin,
                            c = l.end,
                            h = s.fragment.text,
                            p = e.position,
                            g = this.data.doc.getText(p, 1),
                            v = R.test(g) || "." === g && p > 0 && R.test(this.data.doc.getText(p - 1, 1)),
                            u = /^[_A-Za-z0-9]+$/,
                            f = v || u.test(h),
                            P = function(e) {
                                var n = s.index,
                                    l = s.fragment,
                                    r = e && t.data.doc.getDataLogic("final").specHidden.getCutRangeForIndex(e, n, l);
                                if (r) {
                                    var h = r.begin,
                                        p = t.patchForEngLexerBlank(r, a);
                                    t.selection.setPosition(h, p, o)
                                } else {
                                    var g = t.patchForEngLexerBlank({
                                        begin: d,
                                        end: c
                                    }, a);
                                    t.selection.setPosition(d, g, o)
                                }
                                i && i(!0)
                            };
                        if (w.a.ensureInitAndLoad() && !f) w.a.cut(h, P);
                        else {
                            var b = v && window.APP.thaiDict && window.APP.thaiDict.cut(h);
                            P(b)
                        }
                        return !0
                    }
                }, {
                    key: "_getAdaptedShape",
                    value: function(e) {
                        var i = {
                            id: e.id,
                            gcp: void 0,
                            anchor: e.anchor && {
                                shapeData: e.anchor.shapeData
                            },
                            isExclusive: e.isExclusive,
                            wrap_mode: e.wrap_mode,
                            is_behind_text: e.is_behind_text,
                            vert_rel: e.vert_rel,
                            shape_tree_type: e.shape_tree_type,
                            viewRect: e.viewRect,
                            layoutViewRect: e.layoutViewRect,
                            size: e.size,
                            rect: e.rect,
                            viewPage: e.viewPage && {
                                layout_index: e.viewPage.layout_index,
                                rect: e.viewPage.rect,
                                outer_rect: e.viewPage.outer_rect
                            },
                            adjustHandles: e.adjustHandles,
                            drawingLayout: e.drawingLayout,
                            shapeData: e.shapeData,
                            isChildShape: e.isChildShape,
                            isGroup: e.isGroup,
                            rotation: e.rotation,
                            horizontalFlipped: e.horizontalFlipped,
                            verticalFlipped: e.verticalFlipped,
                            visualTransform2D: e.visualTransform2D,
                            innerBoundary: e.innerBoundary,
                            hasEnterTextbox: e.hasEnterTextbox(),
                            isWebshape: e.isWebshape,
                            mediaData: e.mediaData,
                            isAttachment: e.isAttachment
                        };
                        switch (!0) {
                            case void 0 !== e.gcp:
                                i.gcp = e.gcp;
                                break;
                            case void 0 !== e.pos:
                                i.gcp = e.pos;
                                break;
                            case void 0 !== e.begin:
                                i.gcp = e.begin
                        }
                        return i.isChildShape && (i.topShape = this._getAdaptedShape(e.topShape)), i.visualTransform2D && 0 !== i.visualTransform2D.rotation && e.shapeData.private.isRotateText && i.hasEnterTextbox && (i.doNotRotate = !0), i
                    }
                }, {
                    key: "getAdaptedActiveShape",
                    value: function() {
                        var e = this.selection.activeShape;
                        return e ? this._getAdaptedShape(e) : null
                    }
                }, {
                    key: "getAdaptedSelShapes",
                    value: function() {
                        var e = this,
                            i = this.selection.selShapes;
                        if (i) return i.map((function(i) {
                            return e._getAdaptedShape(i)
                        }))
                    }
                }, {
                    key: "checkIsInTextFormField",
                    value: function(e) {
                        var i = window.APP.data.fieldManager,
                            t = i.getField(e);
                        return null == t && (t = i.getField(e - 1)), !(!t || "FORMTEXT" !== t.type)
                    }
                }, {
                    key: "selectShape",
                    value: function(e) {
                        var i = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {};
                        if ((window.APP.isEditMode || e && e.shape && e.shape.isWebshape || k.isMobile) && e && (e.shape || e.id) && "number" == typeof e.gcp && !(e.gcp < 0)) {
                            this.selection.selContext.isInHeaderFooter && i.hasOwnProperty("layoutIndex") && this.selection.selContext.setHeaderfooterLayoutIndex(i.layoutIndex);
                            var t = e.id,
                                n = e.gcp,
                                o = e.shapeTreeType,
                                s = e.shapeIdxPath;
                            if (!s) {
                                var a = this.data.doc.anchors.findAnchor(n) || this.data.doc.inlineAnchors.findAnchor(n);
                                o = a.shapeData.shapeTreeType, (s = [this.data.doc.layer.getShapeTree(o).getShapeIndex(t)]).some((function(e) {
                                    return e < 0
                                })) && console.error("No correct shapeIdxPath", s)
                            }
                            var l = {
                                isSend: !0,
                                shapeIdxPath: s,
                                shapeTreeType: o,
                                shouldBlur: i && i.shouldBlur,
                                preventScroll: i && i.preventScroll,
                                preventFocus: i && i.preventFocus,
                                isClick: !0
                            };
                            if ((i.isSelShapes || i.selShapeIdxPaths) && !e.isEmbedding) {
                                var r = this.selection.selShapes,
                                    d = r && r[0],
                                    c = d && (d.isEmbedShape || d.isChildShape && d.topShape.isEmbedShape);
                                if (!c) {
                                    var h = this.selection.selShapeIdxPaths || [],
                                        p = this.selection.activeShapeIdxPath;
                                    void 0 === p || F(p, h) || h.push(p), F(s, h) || h.push(s), i.selShapeIdxPaths && i.selShapeIdxPaths.forEach((function(e) {
                                        F(e, h) || h.push(e)
                                    }));
                                    var g = [],
                                        v = 0,
                                        u = 0;
                                    if (h.forEach((function(e) {
                                            v = Math.max(e.length, v), g.includes(e[0]) || g.push(e[0]), 1 === e.length && ++u
                                        })), g.length > 1) v > 1 && (h = g.map((function(e) {
                                        return [e]
                                    })));
                                    else if (u > 0 && v > 1)
                                        for (var f = h.length - 1; f >= 0; --f) 1 === h[f].length && h.splice(f, 1);
                                    l.selShapeIdxPaths = h.length > 1 && h, h.some((function(e) {
                                        return e.some((function(e) {
                                            return e < 0
                                        }))
                                    })) && console.error("No correct selShapeIdxPaths", h, i)
                                }
                            }
                            this.selection.setPosition(n, n + 1, l);
                            var P = this.selection.activeShape;
                            P || this.data.typoinfo.updater.updateToPosInContext(this.data, e.gcp + 1), !(P = this.selection.activeShape) || window.APP.isWebMode() && !P.isEmbedShape || m.a.dispatchEvent(m.a.shape.ON_SHAPE_SELECTED, {
                                shapes: this.getAdaptedSelShapes()
                            }), P && P.isWebshape && m.a.dispatchEvent(m.a.webshape.ON_WEBSHAPE_CARD_SWITCH, {
                                visible: !0,
                                webshape: P
                            })
                        }
                    }
                }, {
                    key: "selectParagraph",
                    value: function(e) {
                        var i = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {};
                        if (e < 0) return !1;
                        var t = void 0,
                            n = void 0,
                            o = this.data.doc.getDataLogic("final").getPapx(e);
                        return o.good && (t = o.pos, n = o.pos + o.len), !isNaN(t) && !isNaN(n) && (this.selection.setPosition(t, n, r()({
                            preventScroll: !0
                        }, i)), this.selection.clearActiveCtrls(), !0)
                    }
                }, {
                    key: "selectTable",
                    value: function() {
                        var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : void 0,
                            i = arguments.length > 1 && void 0 !== arguments[1] && arguments[1],
                            t = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : {},
                            n = this._getSelectTableRange(e, i);
                        n && this.selection.setPosition(n.begin, n.end, r()({}, t, {
                            preventScroll: !0,
                            preventFocus: !0,
                            isSend: !0,
                            applyFormat: !0,
                            isClick: !0
                        }))
                    }
                }, {
                    key: "_getSelectTableRange",
                    value: function() {
                        var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : void 0,
                            i = arguments.length > 1 && void 0 !== arguments[1] && arguments[1],
                            t = e;
                        if (void 0 === t) {
                            var n = this.selection.getActiveAreaNormalRanges();
                            t = n[0].pos
                        }
                        return this.selection.getTableRange(t, i)
                    }
                }, {
                    key: "_getSelectAllRange",
                    value: function() {
                        var e = this.selection.selInfo.getSelectionInfo(),
                            i = e.end,
                            t = e.inTable,
                            n = this.formatContentController.getOuterMostControl(i),
                            o = this.selection.selContext.isInComment(),
                            s = this.selection.selContext.getCommentRcId(),
                            a = n && window.__CONFIG__.wps.enableContentControlSelectAll;
                        if (!this.formatContentController.isRestrictEditMode || this.checkIsInTextFormField(i) || a) {
                            var l = !!n;
                            if (t && n) {
                                var r = Object(P.d)(this.data.doc, this.selection.end.position);
                                if (r) {
                                    var d = r.range,
                                        c = d.begin,
                                        h = d.end,
                                        p = n.begin,
                                        g = n.end;
                                    c >= p && h < g ? l = !1 : p >= c && g < h && (l = !0)
                                }
                            }
                            switch (!0) {
                                case o:
                                    var v = this.data.doc.comments.getCommentByRcId(s);
                                    if (v) return {
                                        begin: v.body.begin,
                                        end: v.body.end,
                                        params: {
                                            isClick: !0
                                        }
                                    };
                                    break;
                                case l:
                                    return {
                                        begin: n.begin + 1, end: n.end - 1
                                    };
                                case e.inTable && !e.tableSelected:
                                    return this._getSelectTableRange(void 0, !1);
                                case this.selection.selContext.isInTextbox:
                                    if (!this.selection.begin) return;
                                    var u = this.selection.data.doc.textboxs.isInTextbox(this.selection.begin.position);
                                    return {
                                        begin: u.pos, end: u.pos + u.len
                                    };
                                case this.selection.selContext.isInHeaderFooter:
                                    if (!this.selection.begin) return;
                                    var f = this.selection.begin.position,
                                        b = this.selection.end.position,
                                        S = this.data.doc.getLimitedRange(Math.floor((f + b) / 2)),
                                        y = S.pos;
                                    return {
                                        begin: y, end: y + S.len
                                    };
                                case this.selection.selContext.isInFootnote:
                                    var C = this.data.doc.getSubDocRange(I.Footnote),
                                        m = C.pos;
                                    return {
                                        begin: m, end: m + C.len
                                    };
                                case this.selection.selContext.isInEndnote:
                                    var _ = this.data.doc.getSubDocRange(I.Endnote),
                                        k = _.pos;
                                    return {
                                        begin: k, end: k + _.len
                                    };
                                default:
                                    var x = this.data.doc.concernRanges[0],
                                        w = x.pos;
                                    return {
                                        begin: w, end: w + x.len
                                    }
                            }
                        }
                    }
                }, {
                    key: "isSelectAllValid",
                    value: function() {
                        var e = this._getSelectAllRange();
                        return e && (e.begin !== this.selection.begin.position || e.end !== this.selection.end.position)
                    }
                }, {
                    key: "selectAll",
                    value: function() {
                        var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {};
                        m.a.dispatchEvent(m.a.ai.AI_ACCOMPANY_WRITING_ESC_APPLY);
                        var i = {};
                        Object.assign(i, e, {
                            isSend: !0
                        });
                        var t = this._getSelectAllRange();
                        t && (t.params && Object.assign(i, t.params), this.selection.setPosition(t.begin, t.end, i))
                    }
                }, {
                    key: "adjustLinkSelection",
                    value: function() {
                        var e = this.selection.getActiveAreaNormalRanges(),
                            i = e[0];
                        i.pos > e[e.length - 1].pos && (i = e[e.length - 1]);
                        var t = i.pos,
                            n = i.pos + i.len;
                        if (t !== n) {
                            var o = this.data.doc.getDataLogic("final").getPapx(n - 1);
                            n === o.pos + o.len && o.prop.getPropVal("para_type") === b.a && (--n, this.selection.setPosition(t, n))
                        }
                    }
                }, {
                    key: "_getDocumentFields",
                    value: function(e) {
                        var i = [],
                            t = [];
                        return this.data.doc.documentFields.getFields({
                            begin: e,
                            end: e + 1
                        }).forEach((function(e) {
                            var n = e._node;
                            n.len ? i.push(n) : t.push(n)
                        })), {
                            documentFields: i.sort((function(e, i) {
                                var t = e.pos,
                                    n = i.pos;
                                if (t === n) {
                                    var o = t + e.len - (n + i.len);
                                    return 0 == o ? e.name < i.name ? -1 : 1 : o
                                }
                                return n - t
                            })),
                            documentFieldCards: t.sort((function(e, i) {
                                return e.name < i.name ? -1 : 1
                            }))
                        }
                    }
                }, {
                    key: "getHyperlink",
                    value: function(e) {
                        var i = this.data.doc.fields.getField(e);
                        if (i && i.begin !== e) {
                            var t = new x.a(this.data, i);
                            return {
                                isSkipPos: t.isMentionAddress() || t.isFileLinkAddress(),
                                position: {
                                    begin: i.begin,
                                    end: i.end
                                }
                            }
                        }
                        return {
                            isSkipPos: !1
                        }
                    }
                }, {
                    key: "_isLineBreak",
                    value: function(e) {
                        if (e < 0) return !1;
                        var i = this.data.doc.getText(e, 1).charCodeAt(0);
                        return y.a.isLineBreak(i)
                    }
                }, {
                    key: "nextPosition",
                    value: function() {
                        this.selection.clearCache();
                        var e = this.selection.getNormalRange(),
                            i = new v.a(this.selection, e.pos + e.len),
                            t = [];
                        if (0 == e.len) {
                            var n = this.selection.selContext.activeDocumentFieldNames,
                                o = this.data.doc.documentFields,
                                s = i.position,
                                l = !1,
                                r = !1,
                                d = !1;
                            if (n && n.length) {
                                var c = n[0],
                                    h = o.getFieldByName(c);
                                if (h && h.end == s && ((t = [].concat(a()(n))).splice(0, 1), l = !0, 0 == h.len)) {
                                    var p = this._getDocumentFields(s).documentFieldCards,
                                        u = p.findIndex((function(e) {
                                            return e.name == h.name
                                        }));
                                    u >= 0 && u < p.length - 1 ? t.splice(0, 0, p[u + 1].name) : d = !0
                                }
                            }
                            if (!l) {
                                var f = this._getDocumentFields(s),
                                    P = f.documentFields,
                                    b = f.documentFieldCards;
                                if (n && n.length) {
                                    for (var S = n.length - 1, y = P.length - 1; S >= 0 && n[S] == P[y].name;) t.splice(0, 0, n[S]), --S, --y;
                                    S <= 0 && y >= 0 ? P[y].pos === s && (r = !0, t.splice(0, 0, P[y].name)) : S < 0 && y < 0 && b.length && (t.splice(0, 0, b[0].name), r = !0)
                                } else P.length ? (t.push(P[P.length - 1].name), r = !0) : b.length && (t.push(b[0].name), r = !0)
                            }
                            if (d || !l && !r) {
                                var C = this.getHyperlink(i.position + 1),
                                    m = C.isSkipPos,
                                    _ = C.position;
                                i = m ? new v.a(this.selection, _.end) : new v.a(this.selection, g.a.moveNextPosition(this.data, i))
                            }
                            if (this._isLineBreak(i.position - 1) && t && t.length)
                                for (; t.length;) {
                                    var I = o.getFieldByName(t[0]);
                                    if (I.begin === I.end || I.end !== i.position) break;
                                    t.splice(0, 1)
                                }
                        }
                        var k = i.position,
                            x = g.a.getLimitedRange(this.data, e.pos + Math.floor(e.len / 2));
                        if (x.pos + x.len === k) i = k - 1;
                        else {
                            var w = this.data.glyphpool.getGlyphIterator(k),
                                R = w.glyphGroup;
                            R.isCombine && R.pos !== k && (i = R.end), w.free()
                        }
                        this.selection.setPosition(i, null, {
                            isSend: !0,
                            activateCtrl: !0,
                            isClick: !0,
                            isChangedByFuncKeys: !0,
                            funcKey: "right",
                            documentFieldNames: t
                        })
                    }
                }, {
                    key: "previousPosition",
                    value: function() {
                        this.selection.clearCache();
                        var e = this.selection.getNormalRange(),
                            i = new v.a(this.selection, e.pos),
                            t = [],
                            n = {
                                isSend: !0,
                                activateCtrl: !0,
                                isClick: !0,
                                isChangedByFuncKeys: !0,
                                funcKey: "left"
                            };
                        if (0 == e.len) {
                            var o = this.selection.selContext.activeDocumentFieldNames,
                                s = this.data.doc.documentFields,
                                l = i.position,
                                r = !1,
                                d = !1,
                                c = !1;
                            if (o && o.length) {
                                var h = o[0],
                                    p = s.getFieldByName(h);
                                if (p && p.pos == l && ((t = [].concat(a()(o))).splice(0, 1), r = !0, 0 == p.len)) {
                                    var u = this._getDocumentFields(l).documentFieldCards,
                                        f = u.findIndex((function(e) {
                                            return e.name == p.name
                                        }));
                                    f > 0 ? t.splice(0, 0, u[f - 1].name) : c = !0
                                }
                            }
                            if (!r && l > 0) {
                                var P = this._getDocumentFields(Math.max(0, l - 1)).documentFields,
                                    b = this._getDocumentFields(l).documentFieldCards;
                                if (o && o.length) {
                                    for (var S = o.length - 1, y = P.length - 1; S >= 0 && o[S] == P[y].name;) t.splice(0, 0, o[S]), --S, --y;
                                    S <= 0 && y >= 0 ? P[y].end === l && (d = !0, t.splice(0, 0, P[y].name)) : S < 0 && y < 0 && b.length && (t.splice(0, 0, b[b.length - 1].name), d = !0)
                                } else P.length ? (t.push(P[P.length - 1].name), d = !0) : b.length && (t.splice(0, 0, b[b.length - 1].name), d = !0)
                            }
                            if (c || !r && !d) {
                                var C = this.getHyperlink(i.position - 1),
                                    m = C.isSkipPos,
                                    _ = C.position;
                                i = m ? _.begin : g.a.movePreviousPosition(this.data, i)
                            } else if (this._isLineBreak(i.position - 1) && t && t.length) {
                                var I = s.getFieldByName(t[0]);
                                I.begin !== I.end && I.end === i.position && (i = g.a.movePreviousPosition(this.data, i))
                            }
                        }
                        if (null !== i) {
                            var k = Number.isInteger(i) ? i : i.position,
                                x = this.data.glyphpool.getGlyphIterator(k),
                                w = x.glyphGroup;
                            w.isCombine && w.pos !== k && (i = w.pos), x.free(), n.documentFieldNames = t, this.selection.setPosition(i, i, n)
                        }
                    }
                }, {
                    key: "upPosition",
                    value: function() {
                        this.selection.clearCache();
                        var e = {
                            isSend: !0,
                            activateCtrl: !0,
                            isClick: !0,
                            isChangedByFuncKeys: !0,
                            funcKey: "up"
                        };
                        if (this.isRestrictEditMode) this.formatContentController.keyUpHandler();
                        else {
                            var i = this.selection,
                                t = i.begin,
                                n = i.end,
                                o = t.position > n.position ? n : t,
                                s = g.a.moveUpPosition(this.data, o);
                            if (null !== s) {
                                var a = this.getHyperlink(s.position),
                                    l = a.isSkipPos,
                                    r = a.position;
                                l ? this.selection.setPosition(r.begin, r.end, e) : this.selection.setPosition(s, null, e)
                            } else {
                                if (!this.selection.selInfo.isInTable()) {
                                    var d = n.pos.line.range;
                                    this.selection.setPosition(d.begin, null, e)
                                }
                            }
                        }
                    }
                }, {
                    key: "downPosition",
                    value: function() {
                        this.selection.clearCache();
                        var e = {
                            isSend: !0,
                            activateCtrl: !0,
                            isClick: !0,
                            isChangedByFuncKeys: !0,
                            funcKey: "down"
                        };
                        if (this.isRestrictEditMode) this.formatContentController.keyDownHandler();
                        else {
                            var i = this.selection,
                                t = i.begin,
                                n = i.end,
                                o = t.position > n.position ? t : n,
                                s = g.a.moveDownPosition(this.data, o);
                            if (null !== s) {
                                var a = this.getHyperlink(s.position),
                                    l = a.isSkipPos,
                                    r = a.position;
                                l ? this.selection.setPosition(r.begin, r.end, e) : this.selection.setPosition(s, null, e)
                            } else {
                                if (!this.selection.selInfo.isInTable()) {
                                    var d = n.pos.line.range;
                                    this.selection.setPosition(d.end - 1, null, e)
                                }
                            }
                        }
                    }
                }, {
                    key: "_keyboardSelectGetNoSpaceSentence",
                    value: function(e) {
                        for (var i = e.position, t = e.sentence, n = e.final, o = e.type, s = n.getPapx(i), a = s.pos, l = s.len, r = !1; i >= 0 && (!t || !t.fragment);) {
                            if (r = !0, "left" === o && i > a) {
                                if (i -= 1, this.verificationSpecialChar(Object(_.d)(this.data, void 0, [{
                                        pos: i - 1,
                                        len: 1
                                    }]))) break
                            } else {
                                if (!("right" === o && i < a + l - 1)) break;
                                if (i += 1, this.verificationSpecialChar(Object(_.d)(this.data, void 0, [{
                                        pos: i,
                                        len: 1
                                    }]))) break
                            }
                            t = n.specHidden.getSentenceByPunctuation({
                                position: i
                            })
                        }
                        return {
                            position: i,
                            sentence: t,
                            isEndIsEmpty: r
                        }
                    }
                }, {
                    key: "verificationSpecialChar",
                    value: function(e) {
                        return /[`~!@#¥$%^&*()_\-+=<>?:"{}|,./;'\\[\]·~！@#￥%……&*（）——\-+={}|《》？：“”【】、；‘’，。、]/im.test(e)
                    }
                }, {
                    key: "reverseDirection",
                    value: function(e, i) {
                        var t = this.data.doc.getDataLogic("final").getPapx(e);
                        if (t && t.prop && t.prop.bidi) {
                            switch (i) {
                                case "left":
                                    this.previousPosition();
                                    break;
                                case "right":
                                    this.nextPosition();
                                    break;
                                case "lightleft":
                                    this.moveLeft();
                                    break;
                                case "lightright":
                                    this.moveRight()
                            }
                            return !0
                        }
                        return !1
                    }
                }, {
                    key: "keyboardSelectLeftWords",
                    value: function() {
                        var e = this,
                            i = this.selection,
                            t = i.begin,
                            n = i.end,
                            o = t.position,
                            s = n.position;
                        if (!this.reverseDirection(s, "left")) {
                            var a = o < s,
                                l = s,
                                r = this.data.doc,
                                d = r.getLimitedRange(l),
                                c = r.getDataLogic("final"),
                                h = d.pos,
                                p = c.getPapx(l).pos,
                                v = i.selInfo.getSelectionInfo(),
                                u = v.ctrls,
                                f = u && u.length > 0,
                                P = i.selContext.isInHeaderFooter,
                                b = o === s,
                                S = {
                                    isClick: !0,
                                    isSend: !0,
                                    isChangedByFuncKeys: !0
                                };
                            if (!(0 === s && b || s <= h || P && b && h === s))
                                if (b || f)
                                    if (v.wholeCellSelected) this.moveLeft();
                                    else {
                                        if (f && this.formatContentController.checkIsDefaultContent(u[0])) return void i.setPosition(o <= 2 ? 0 : o - 2, null, S);
                                        if (s <= h && i.setPosition(h, null, S), p === l) return void i.setPosition(l - 1, null, S);
                                        var y = o - 1 < 0 ? 0 : o - 1,
                                            C = Object(_.d)(this.data, void 0, [{
                                                pos: y,
                                                len: 1
                                            }]);
                                        if (y > h && ("." === C ? !(y > 0) || !R.test(Object(_.d)(this.data, void 0, [{
                                                pos: y - 1,
                                                len: 1
                                            }])) : this.verificationSpecialChar(C))) return void this.previousPosition();
                                        var m = c.specHidden.getSentenceByPunctuation({
                                                position: l
                                            }),
                                            I = m,
                                            k = this._keyboardSelectGetNoSpaceSentence({
                                                position: l,
                                                sentence: m,
                                                final: c,
                                                type: "left"
                                            });
                                        l = k.position, m = k.sentence;
                                        var x = c.specHidden.getSentenceByPunctuation({
                                            position: l - 1
                                        });
                                        if (!I && m && 0 === m.index) return void this.selection.setPosition(l, null, S);
                                        if (!x) {
                                            m = x;
                                            var F = this._keyboardSelectGetNoSpaceSentence({
                                                position: l,
                                                sentence: m,
                                                final: c,
                                                type: "left"
                                            });
                                            l = F.position, m = F.sentence
                                        }
                                        if (!m) return void this.selection.setPosition(l, null, S);
                                        var T = m,
                                            A = T.fragment,
                                            L = void 0 === A ? {} : A,
                                            D = T.index,
                                            B = L.range,
                                            N = void 0 === B ? {} : B,
                                            E = L.text,
                                            H = void 0 === E ? "" : E,
                                            O = !1;
                                        if (y >= 0) {
                                            var j = this.data.doc.getText(y, 1);
                                            O = R.test(j) || "." === j && y > 0 && R.test(this.data.doc.getText(y - 1, 1))
                                        }
                                        var K = function(i) {
                                            if (i && i[0] < 0) e._unSupportSpliteWords({
                                                range: N,
                                                type: "left"
                                            });
                                            else {
                                                var t = c.specHidden.getCutRangeForIndex(i, D, L),
                                                    n = t.begin,
                                                    o = n,
                                                    a = !1;
                                                s === n && (a = !0, t = c.specHidden.getCutRangeForIndex(i, D - 1, L)), (o = t.begin) === n && null != r.fields.getField(o - 1) && s === n + 1 && (o = (t = c.specHidden.getCutRangeForIndex(i, D - 2, L)).begin), 0 === D && a && (o = g.a.movePreviousPosition(e.data, {
                                                    position: o
                                                })), e.selection.setPosition(o < h ? h : o, null, S), window.APP.workspace.makesureCursorVisible()
                                            }
                                        };
                                        if (w.a.ensureInitAndLoad() && !O) w.a.cut(H, K);
                                        else K(O && window.APP.thaiDict && window.APP.thaiDict.cut(H) || [-1])
                                    }
                            else i.setPosition(a ? o : s, null, S)
                        }
                    }
                }, {
                    key: "keyboardSelectRightWords",
                    value: function() {
                        var e = this,
                            i = this.selection,
                            t = i.begin,
                            n = i.end,
                            o = t.position,
                            s = n.position;
                        if (!this.reverseDirection(s, "right")) {
                            var a = o < s,
                                l = s,
                                r = this.data.doc,
                                d = r.getLimitedRange(l),
                                c = r.getDataLogic("final"),
                                h = d.pos,
                                p = d.len,
                                v = c.getPapx(l),
                                u = v.pos,
                                f = v.len,
                                P = !1,
                                b = i.selInfo.getSelectionInfo(),
                                S = b.ctrls,
                                y = S && S.length > 0,
                                C = h + p,
                                m = o === s,
                                I = {
                                    isClick: !0,
                                    isSend: !0,
                                    isChangedByFuncKeys: !0
                                };
                            if (!(s >= C)) {
                                if (!m && !y) {
                                    var k = s,
                                        x = r.getLimitedRange(o);
                                    return k === x.pos + x.len && (k -= 1), void i.setPosition(a ? k : o, null, I)
                                }
                                if (b.wholeCellSelected) this.moveRight();
                                else {
                                    if (y && this.formatContentController.checkIsDefaultContent(S[0])) return void i.setPosition(s + 1, null, I);
                                    if (g.a.moveNextPosition(this.data, n) >= C - 1) return void i.setPosition(C - 1, null, I);
                                    if (u + f === l + 1) return void i.setPosition(l + 1, null, I);
                                    var F = Object(_.d)(this.data, void 0, [{
                                        pos: s,
                                        len: 1
                                    }]);
                                    if ("." === F ? !(s > 0) || !R.test(Object(_.d)(this.data, void 0, [{
                                            pos: s - 1,
                                            len: 1
                                        }])) : this.verificationSpecialChar(F)) return void this.nextPosition();
                                    var T = c.specHidden.getSentenceByPunctuation({
                                            position: l
                                        }),
                                        A = this._keyboardSelectGetNoSpaceSentence({
                                            position: l,
                                            sentence: T,
                                            final: c,
                                            type: "right"
                                        });
                                    if (l = A.position, T = A.sentence, P = A.isEndIsEmpty) {
                                        var L = r.fields.getField(l),
                                            D = null !== L && s === L.begin ? L.resultBegin + 1 : l;
                                        return void i.setPosition(D, null, I)
                                    }
                                    var B = T,
                                        N = B.fragment,
                                        E = void 0 === N ? {} : N,
                                        H = B.index,
                                        O = E.range,
                                        j = void 0 === O ? {} : O,
                                        K = E.text,
                                        M = void 0 === K ? "" : K,
                                        W = !1;
                                    if (s >= 0) {
                                        var G = this.data.doc.getText(s, 1);
                                        W = R.test(G) || "." === G && s > 0 && R.test(this.data.doc.getText(s - 1, 1))
                                    }
                                    var V = function(t) {
                                        if (t && t[0] < 0) e._unSupportSpliteWords({
                                            range: j,
                                            type: "right"
                                        });
                                        else {
                                            var n = c.specHidden.getCutRangeForIndex(t, H, E),
                                                l = a ? s : o,
                                                r = n.begin,
                                                d = n.end,
                                                g = P ? r : d,
                                                v = h + p;
                                            (d >= v - 1 || r >= v - 1) && (g = v - 1), i.setPosition(m ? g : l, null, I), window.APP.workspace.makesureCursorVisible()
                                        }
                                    };
                                    if (!w.a.ensureInitAndLoad() || /^[_A-Za-z0-9]+$/.test(M) || W) V(W && window.APP.thaiDict && window.APP.thaiDict.cut(M) || [-1]);
                                    else w.a.cut(M, V)
                                }
                            }
                        }
                    }
                }, {
                    key: "keyboardLightSelectLeftWords",
                    value: function() {
                        var e = this,
                            i = this.selection,
                            t = i.begin,
                            n = i.end,
                            o = t.position,
                            s = n.position;
                        if (!this.reverseDirection(s, "lightleft")) {
                            var a = o < s,
                                l = s,
                                r = this.data.doc,
                                d = r.getLimitedRange(l),
                                c = r.getDataLogic("final"),
                                h = d.pos,
                                p = c.getPapx(l),
                                v = p.pos,
                                u = p.len,
                                f = i.selInfo.getSelectionInfo(),
                                P = f.ctrls,
                                S = P && P.length > 0,
                                y = i.selContext.isInHeaderFooter,
                                C = o === s,
                                m = !1,
                                I = {
                                    isClick: !0,
                                    isSend: !0,
                                    isChangedByFuncKeys: !0
                                };
                            if (!(0 === s && C || y && C && h === s))
                                if (f.wholeCellSelected) this.moveLeft();
                                else {
                                    if (S) {
                                        var k = P[P.length - 1],
                                            x = this.formatContentController.checkIsDefaultContent(k),
                                            F = k.begin - 1 <= 0 ? 0 : k.begin - 1;
                                        if ((s === k.begin || s === k.end) && x) return void i.setPosition(o, F, I)
                                    }
                                    var T = g.a.movePreviousPosition(this.data, n);
                                    if (f.cells && (T < f.cells[0][0].begin || T >= f.cells[0][0].end)) return void this.moveLeft();
                                    var A = s - 1 < 0 ? 0 : s - 1,
                                        L = Object(_.d)(this.data, void 0, [{
                                            pos: A,
                                            len: 1
                                        }]);
                                    if (A > h && "." === L ? !(A > 0) || !R.test(Object(_.d)(this.data, void 0, [{
                                            pos: A - 1,
                                            len: 1
                                        }])) : this.verificationSpecialChar(L)) return void this.moveLeft();
                                    var D = c.specHidden.getSentenceByPunctuation({
                                            position: l
                                        }),
                                        B = D;
                                    if (!D) {
                                        var N = s - 2 < 0 ? 0 : s - 2,
                                            E = Object(_.d)(this.data, void 0, [{
                                                pos: N,
                                                len: 1
                                            }]);
                                        if (N > h && this.verificationSpecialChar(E)) {
                                            var H = r.fields.getField(N);
                                            return void(null != H ? i.setPosition(o, H.begin, I) : this.moveLeft())
                                        }
                                    }
                                    var O = this._keyboardSelectGetNoSpaceSentence({
                                        position: l,
                                        sentence: D,
                                        final: c,
                                        type: "left"
                                    });
                                    if (l = O.position, D = O.sentence, !B && D && 0 === D.index) return void this.selection.setPosition(o, l, I);
                                    var j = l - 1 <= 0 ? 0 : l - 1;
                                    D || i.setPosition(o, i.selInfo.isInTable(s) ? v : j, I);
                                    var K = c.specHidden.getSentenceByPunctuation({
                                        position: l - 1
                                    });
                                    if (!K) {
                                        if (!(D = K)) {
                                            var M = j,
                                                W = i.selInfo.isInTable(s);
                                            W && (m = !0, M = v), W && !i.selInfo.isInTable(o) && (M = j), i.setPosition(o, M, I)
                                        }
                                        var G = this._keyboardSelectGetNoSpaceSentence({
                                            position: l,
                                            sentence: D,
                                            final: c,
                                            type: "left"
                                        });
                                        l = G.position, D = G.sentence
                                    }
                                    if (!D) {
                                        var V = c.getPapx(l - 1).prop;
                                        if (!V) return;
                                        if (y && s === h) return void this.selection.setPosition(o, h, I);
                                        var z = V.para_type,
                                            U = b.d === z,
                                            Y = i.selInfo.isInTable(s);
                                        return void(U && !m ? (i.setPosition(o, s, I), this.moveUp()) : s === v && Y && a ? this.moveLeft() : y && !K && s < v + u && s != v ? i.setPosition(o, v, I) : Y && s === v && f.cells && this.moveLeft())
                                    }
                                    var $ = D,
                                        X = $.fragment,
                                        Z = void 0 === X ? {} : X,
                                        J = $.index,
                                        q = Z.range,
                                        Q = void 0 === q ? {} : q,
                                        ee = Z.text,
                                        ie = void 0 === ee ? "" : ee,
                                        te = !1;
                                    if (A >= 0) {
                                        var ne = this.data.doc.getText(A, 1);
                                        te = R.test(ne) || "." === ne && A > 0 && R.test(this.data.doc.getText(A - 1, 1))
                                    }
                                    var oe = function(i) {
                                        if (i && i[0] < 0) e._unSupportLightWords({
                                            range: Q,
                                            type: "left",
                                            defaultBeginPosition: o
                                        });
                                        else {
                                            var t = c.specHidden.getCutRangeForIndex(i, J, Z),
                                                n = t.begin;
                                            s === n && (t = c.specHidden.getCutRangeForIndex(i, J - 1, Z)), n = t.begin;
                                            var l = t.end,
                                                d = n;
                                            d === s && (d -= 1);
                                            var h = r.fields.getField(d);
                                            null != h && l !== s && a && (d = h.begin), e.selection.setPosition(o, d < 0 ? 0 : d, I), window.APP.workspace.makesureCursorVisible(!0)
                                        }
                                    };
                                    if (w.a.ensureInitAndLoad() && !te) w.a.cut(ie, oe);
                                    else oe(te && window.APP.thaiDict && window.APP.thaiDict.cut(ie) || [-1])
                                }
                        }
                    }
                }, {
                    key: "keyboardLightSelectRightWords",
                    value: function() {
                        var e = this,
                            i = this.selection,
                            t = i.begin,
                            n = i.end,
                            o = t.position,
                            s = n.position;
                        if (!this.reverseDirection(s, "lightright")) {
                            var a = s,
                                l = this.data.doc,
                                d = l.getLimitedRange(a),
                                c = l.getDataLogic("final"),
                                h = d.pos,
                                p = d.len,
                                v = c.getPapx(a),
                                u = v.pos,
                                f = v.len,
                                P = i.selInfo.getSelectionInfo(),
                                S = P.ctrls,
                                y = S && S.length > 0,
                                C = h + p,
                                m = i.selContext.isInHeaderFooter,
                                I = o === s,
                                k = o > s,
                                x = {
                                    isClick: !0,
                                    isSend: !0,
                                    isChangedByFuncKeys: !0
                                };
                            if (!(s >= C || o < h))
                                if (P.wholeCellSelected) this.moveRight();
                                else {
                                    if (y) {
                                        var F = S[k ? 0 : S.length - 1],
                                            T = this.formatContentController.checkIsDefaultContent(F);
                                        if (m && s + 1 === C && !k) return;
                                        if (s === F.begin && T || s === F.end) return void i.setPosition(o, F.end + 1, x)
                                    }
                                    var A = g.a.moveNextPosition(this.data, n),
                                        L = i.getTableRange(s, !0);
                                    if (P.cells && (A < P.cells[0][0].begin || A >= P.cells[0][0].end)) return void this.moveRight();
                                    if (null != L && L.begin === s && !I) return void this.moveRight();
                                    if (null != L && o > L.begin && s < L.end && o > s) return void this.moveRight();
                                    var D = Object(_.d)(this.data, void 0, [{
                                        pos: s,
                                        len: 1
                                    }]);
                                    if ("." === D ? !(s > 0) || !R.test(Object(_.d)(this.data, void 0, [{
                                            pos: s - 1,
                                            len: 1
                                        }])) : this.verificationSpecialChar(D)) return void this.moveRight();
                                    var B = c.specHidden.getSentenceByPunctuation({
                                            position: a
                                        }),
                                        N = this._keyboardSelectGetNoSpaceSentence({
                                            position: a,
                                            sentence: B,
                                            final: c,
                                            type: "right"
                                        });
                                    if (a = N.position, B = N.sentence, N.isEndIsEmpty) {
                                        var E = c.getPapx(a + 1).prop,
                                            H = this.selection.selInfo.getSelectionInfo(),
                                            O = E.para_type,
                                            j = b.b === O,
                                            K = b.d === O;
                                        if (j || H.wholeCellSelected || K) return void(I && o > u && H.inTable ? i.setPosition(o, a, x) : this.moveDown());
                                        if (s >= C - 1) return void i.setPosition(o, m ? C - 1 : C, x);
                                        var M = l.fields.getField(a),
                                            W = null === M ? a : M.end,
                                            G = this.verificationSpecialChar(Object(_.d)(this.data, void 0, [{
                                                pos: a,
                                                len: 1
                                            }]));
                                        return null != M && a > M.begin && a < M.end && !G && (W = a), void i.setPosition(o, a + 1 === u + f ? a + 1 : W, r()({}, x, {
                                            isSelectFormatControl: !0
                                        }))
                                    }
                                    var V = B,
                                        z = V.fragment,
                                        U = void 0 === z ? {} : z,
                                        Y = V.index,
                                        $ = U.range,
                                        X = void 0 === $ ? {} : $,
                                        Z = U.text,
                                        J = void 0 === Z ? "" : Z,
                                        q = !1;
                                    if (s >= 0) {
                                        var Q = this.data.doc.getText(s, 1);
                                        q = R.test(Q) || "." === Q && s > 0 && R.test(this.data.doc.getText(s - 1, 1))
                                    }
                                    var ee = function(t) {
                                        if (t && t[0] < 0) e._unSupportLightWords({
                                            range: X,
                                            type: "right",
                                            defaultBeginPosition: o
                                        });
                                        else {
                                            var n = c.specHidden.getCutRangeForIndex(t, Y, U),
                                                r = n.end,
                                                d = n.begin,
                                                h = l.fields.getField(d),
                                                p = null != h,
                                                g = p ? h.end : n.end;
                                            if ((p && d === s && k || p && g === o && k || p && o > g && r > h.begin && h.begin === u) && (r = g), /^[_A-Za-z0-9]+$/.test(J)) {
                                                var v = e._keyboardSelectGetNoSpaceSentence({
                                                    position: r,
                                                    sentence: void 0,
                                                    final: c,
                                                    type: "right"
                                                });
                                                a = v.position, B = v.sentence, v.isEndIsEmpty, r = a
                                            }
                                            i.setPosition(o, r, x), window.APP.workspace.makesureCursorVisible(!0)
                                        }
                                    };
                                    if (w.a.ensureInitAndLoad() && !q) w.a.cut(J, ee);
                                    else ee(q && window.APP.thaiDict && window.APP.thaiDict.cut(J) || [-1])
                                }
                        }
                    }
                }, {
                    key: "keyboardToParagraphHead",
                    value: function() {
                        var e = this.data,
                            i = e.doc,
                            t = e.selection,
                            n = t.begin,
                            o = void 0 === n ? {} : n,
                            s = t.end,
                            a = void 0 === s ? {} : s,
                            l = o.position,
                            r = a.position,
                            d = i.getDataLogic("final").getPapx(l),
                            c = d.pos,
                            h = d.prop,
                            p = t.selInfo.getSelectionInfo().ctrls,
                            v = i.getLimitedRange(l).pos,
                            u = t.selContext.isInHeaderFooter,
                            f = l === r,
                            P = r > l ? l : r,
                            S = {
                                isClick: !0,
                                isSend: !0,
                                isChangedByFuncKeys: !0
                            };
                        if (0 !== l) {
                            var y = g.a.moveUpPosition(e, o);
                            if (!y) {
                                var C = h.para_type,
                                    m = i.getDataLogic("final").getPapx(c - 1).pos,
                                    _ = f ? v : P;
                                return _ = b.b === C ? c : _, _ = (_ = c === l ? m : _) < v ? v : _, void t.setPosition(_, null, S)
                            }
                            if (y.position < v) t.setPosition(v, null, S);
                            else if (p && p.length > 0 && this.formatContentController.checkIsDefaultContent(p[0])) {
                                var I = l <= 2 ? 0 : l - 2,
                                    k = e.doc.getDataLogic("final").getPapx(I).pos;
                                t.setPosition(k, null, S)
                            } else if (c === l) {
                                if (u && !y) return void t.setPosition(c, null, S);
                                var x = e.doc.getDataLogic("final").getPapx(t.begin.position - 1).pos;
                                t.setPosition(x < v ? v : x, null, S)
                            } else f ? this._handleShift(c) : this._handleShift(P)
                        }
                    }
                }, {
                    key: "keyboardToParagraphEnd",
                    value: function() {
                        var e = this.data,
                            i = e.doc,
                            t = e.selection,
                            n = t.begin,
                            o = void 0 === n ? {} : n,
                            s = t.end,
                            a = void 0 === s ? {} : s,
                            l = o.position,
                            r = a.position,
                            d = i.getDataLogic("final").getPapx(l),
                            c = d.pos,
                            h = d.len,
                            p = i.getLimitedRange(l),
                            v = c + h,
                            u = p.pos + p.len,
                            f = l === r,
                            P = r > l ? r : l,
                            b = f ? u - 1 : P,
                            S = {
                                isClick: !0,
                                isSend: !0,
                                isChangedByFuncKeys: !0
                            };
                        g.a.moveDownPosition(e, o) ? v >= u ? t.setPosition(b, null, S) : this._handleShift(f ? v : P) : t.setPosition(b, null, S)
                    }
                }, {
                    key: "keyboardToSelectParagraphHead",
                    value: function() {
                        var e = this.data,
                            i = e.doc,
                            t = e.selection,
                            n = t.begin,
                            o = void 0 === n ? {} : n,
                            s = t.end,
                            a = void 0 === s ? {} : s,
                            l = o.position,
                            r = a.position,
                            d = i.getDataLogic("final"),
                            c = d.getPapx(r),
                            h = c.pos,
                            p = c.prop,
                            g = i.getLimitedRange(r).pos,
                            v = h;
                        if (0 !== r && (0 !== l || 0 !== r)) {
                            var u = t.selInfo.getSelectionInfo(),
                                f = u.ctrls,
                                P = f && f.length > 0,
                                S = p.para_type,
                                y = {
                                    isClick: !0,
                                    isSend: !0,
                                    isChangedByFuncKeys: !0
                                };
                            if (P) {
                                var C = f[f.length - 1],
                                    m = r === C.begin || r === C.end,
                                    _ = l === C.begin + 1 && r === C.end - 1;
                                if (m || _) {
                                    var I = C.begin - 1,
                                        k = d.getPapx(I);
                                    return k && k.pos + k.len === C.begin && (I = k.pos), void t.setPosition(l, I, y)
                                }
                            }
                            if (u.wholeCellSelected || b.d === S || u.rowSelected) this.moveUp();
                            else {
                                var x = d.getPapx(h - 1 < 0 ? 0 : h - 1),
                                    w = t.selContext.isInHeaderFooter,
                                    R = w && l === r && l === g;
                                if (!x) {
                                    if (R) return;
                                    return void(l > r ? t.setPosition(l, g, y) : t.setPosition(l, d.getPapx(r - 1).pos, y))
                                }
                                var F = x.pos;
                                if (w && F < g && l === g - 1 && 13 != e.glyphpool.glyphBuff.getCharCode(l)) return;
                                if (F < g) {
                                    if (R) return;
                                    var T = d.getPapx(r - 1).pos;
                                    return void t.setPosition(l, l > r ? g : T, y)
                                }
                                if (u.cells && (F < u.cells[0][0].begin || F >= u.cells[0][0].end)) {
                                    var A = d.getPapx(r),
                                        L = A.prop,
                                        D = A.len,
                                        B = A.pos,
                                        N = L.nest_level,
                                        E = d.getPapx(l - 1).prop.para_type;
                                    return void(N > 0 && l === r && D > 1 && l != B ? t.setPosition(l, d.getPapx(r).pos, y) : b.d === E && l !== r ? t.setPosition(l, F, y) : this.moveUp())
                                }
                                if (h === r) {
                                    var H = d.getPapx(r - 1),
                                        O = H.pos,
                                        j = H.prop.para_type;
                                    if (b.d === j) v = d.specTable.getTapx(r - 1).pos;
                                    else v = O;
                                    if (w && v < g) return
                                }
                                t.setPosition(l, v, y)
                            }
                        }
                    }
                }, {
                    key: "keyboardToSelectParagraphEnd",
                    value: function() {
                        var e = this.data,
                            i = e.doc,
                            t = i.getDataLogic("final"),
                            n = e.selection,
                            o = n.begin,
                            s = void 0 === o ? {} : o,
                            a = n.end,
                            l = void 0 === a ? {} : a,
                            d = s.position,
                            c = l.position,
                            h = l.pos,
                            p = t.getPapx(c),
                            g = p.pos,
                            v = g + p.len,
                            u = n.selInfo.getSelectionInfo(),
                            f = i.getLimitedRange(d),
                            P = f.pos,
                            b = f.len,
                            S = h.line,
                            y = void 0 === S ? {} : S,
                            C = {
                                isClick: !0,
                                isSend: !0,
                                isChangedByFuncKeys: !0
                            };
                        if (u.wholeCellSelected || u.tableSelected) this.moveDown();
                        else {
                            var m = t.getPapx(c + 1),
                                _ = u.inTable,
                                I = u.cells;
                            if (!m) return void n.setPosition(d, P + b, C);
                            var k = m.pos,
                                x = P + b;
                            if (k >= x) return void n.setPosition(d, x, C);
                            if (I && k > v && d === c && c != v - 1) return void n.setPosition(d, v - 1, C);
                            if (I && (k < I[0][0].begin || k >= I[0][0].end)) {
                                var w = n.getTableRange(c - 1, !0);
                                if (null == w || w.end !== c) return void this.moveDown()
                            }
                            if (_ && I[0][0].end === v && (v -= 1), y.isInTable && g === c && !_) {
                                var R = n.getTableRange(c - 1, !0);
                                if (null == R || R.end !== c) return void this.moveDown()
                            }
                            n.setPosition(d, v, r()({}, C, {
                                isSelectFormatControl: !0
                            }))
                        }
                    }
                }, {
                    key: "_unSupportSpliteWords",
                    value: function(e) {
                        var i = this.data.doc.getDataLogic("final"),
                            t = e.range,
                            n = void 0 === t ? {} : t,
                            o = e.selectCB,
                            s = e.type,
                            a = n.begin,
                            l = n.end,
                            r = this._keyboardSelectGetNoSpaceSentence({
                                position: l,
                                final: i,
                                type: s
                            }).position;
                        this.selection.setPosition("left" === s ? a : r, null, {
                            isSend: !0,
                            isChangedByFuncKeys: !0
                        }), o && o()
                    }
                }, {
                    key: "_unSupportLightWords",
                    value: function(e) {
                        var i = e.range,
                            t = void 0 === i ? {} : i,
                            n = e.selectCB,
                            o = e.defaultBeginPosition,
                            s = e.type,
                            a = t.begin,
                            l = t.end;
                        this.selection.setPosition(o, "left" === s ? a : l, {
                            isSend: !0,
                            isChangedByFuncKeys: !0
                        }), n && n()
                    }
                }, {
                    key: "_isIncompleteCellRange",
                    value: function(e) {
                        var i = e.inTable,
                            t = e.wholeCellSelected,
                            n = e.rowCnt,
                            o = e.columnCnt;
                        return i && !t && n * o == 1
                    }
                }, {
                    key: "_isCompleteSingleCellRange",
                    value: function(e) {
                        var i = e.inTable,
                            t = e.wholeCellSelected,
                            n = e.rowCnt,
                            o = e.columnCnt;
                        return i && t && n * o == 1
                    }
                }, {
                    key: "_getPositionInfo",
                    value: function(e, i, t) {
                        var n = this.data.doc.getDataLogic("final"),
                            o = (n.getPapx(e) || {}).prop || {},
                            s = o.nest_level,
                            a = void 0 === s ? 0 : s,
                            l = o.type,
                            r = (n.getPapx(i) || {}).prop || {},
                            d = r.para_type,
                            c = r.nest_level,
                            h = void 0 === c ? 0 : c,
                            p = r.type,
                            g = (n.getPapx(t) || {}).prop || {},
                            v = g.nest_level,
                            u = void 0 === v ? 0 : v,
                            f = g.type,
                            P = {};
                        return d === b.d && u >= h && f === p && (P.isAcrossHorizontalBound = !0), (h < a || u < h || p !== l || f !== p) && (P.isAcrossVerticalBound = !0), P
                    }
                }, {
                    key: "_extendSelectionInSingleCell",
                    value: function(e, i) {
                        var t = this.selection,
                            n = t.begin.position,
                            s = t.end.position,
                            a = n > s ? [s, n] : [n, s],
                            l = o()(a, 2);
                        n = l[0], s = l[1];
                        var r = Object(P.g)(this.data.doc, n),
                            d = {
                                isSend: !0,
                                isChangedByFuncKeys: !0
                            };
                        if (null !== e && r.begin <= e && r.end > e && e !== s) this.selection.setPosition(this.selection.begin, new v.a(this.selection, e));
                        else {
                            var c = r.begin === n && r.end === s + 1;
                            null === e || c && r.begin !== r.end - 1 || this._saveCachedSelectionInfo({
                                innerCellPos: this.selection.end.position
                            }), null !== e && i ? c ? this.selection.setPosition(r.begin, r.end, d) : this.selection.setPosition(r.begin, r.end - 1, d) : c ? this.selection.setPosition(r.end, r.begin, d) : this.selection.setPosition(r.end - 1, r.begin, d)
                        }
                    }
                }, {
                    key: "_extendSelectionInRows",
                    value: function(e, i, t) {
                        var n, o = e ? i.begin : t.begin,
                            s = e ? t.end : i.end,
                            l = Object(P.c)(this.data.doc, o, s).range;
                        (n = this.selection).setPosition.apply(n, a()(e ? [l.end, l.begin] : [l.begin, l.end]).concat([{
                            isSend: !0,
                            isChangedByFuncKeys: !0
                        }]))
                    }
                }, {
                    key: "_getRelatedCell",
                    value: function(e, i) {
                        var t = i.cells;
                        if (!t) return null;
                        for (var n = 0, o = t.length; n < o; n++)
                            for (var s = 0, a = t[n].length; s < a; s++) {
                                var l = t[n][s];
                                if (l.begin <= e && l.end >= e) return l
                            }
                        return this.data.doc.getDataLogic("final").getPapx(e - 1).prop.para_type === b.d ? this._getRelatedCell(e - 1, i) : null
                    }
                }, {
                    key: "_saveCachedSelectionInfo",
                    value: function(e) {
                        var i = e.innerTablePos,
                            t = e.innerCellPos,
                            n = e.isSaveRanges;
                        this.cachedSelectionInfo = r()({}, this.cachedSelectionInfo, void 0 !== i ? {
                            innerTablePos: i
                        } : {}, void 0 !== t ? {
                            innerCellPos: t
                        } : {}, n ? {
                            ranges: this.selection.selAreas._areas[0]._ranges
                        } : {})
                    }
                }, {
                    key: "_restoreSelectionRanges",
                    value: function() {
                        return !!this.cachedSelectionInfo.ranges && (this.selection.setRanges(this.cachedSelectionInfo.ranges, {}), delete this.cachedSelectionInfo.ranges, !0)
                    }
                }, {
                    key: "_restorePosition",
                    value: function(e) {
                        var i = e;
                        void 0 !== this.cachedSelectionInfo.innerCellPos && (i = this.cachedSelectionInfo.innerCellPos), this.selection.setPosition(i, null, {
                            preventScroll: !0,
                            isSend: !0,
                            isChangedByFuncKeys: !0
                        })
                    }
                }, {
                    key: "_revertTableLineRange",
                    value: function(e, i) {
                        var t = this.selection.getNormalRange(),
                            n = t.pos,
                            o = t.pos + t.len,
                            s = void 0;
                        if (e) {
                            if (i && (this.data.doc.getDataLogic("final").getPapx(n).prop || {}).nest_level >= 1) {
                                var a = this.data.doc.getDataLogic("final"),
                                    l = Object(S.f)(a, n, o),
                                    r = a.specTable.getTapx(n, void 0, l + 1);
                                r.prop && (s = r.end)
                            }
                        } else if (!i && (this.data.doc.getDataLogic("final").getPapx(o - 1).prop || {}).para_type === b.d) {
                            var d = this.data.doc.getDataLogic("final").specTable.getTapx(o - 1);
                            d.prop && (s = d.begin)
                        }
                        return s
                    }
                }, {
                    key: "moveLeft",
                    value: function() {
                        m.a.dispatchEvent(m.a.ai.AI_ACCOMPANY_WRITING_ESC_APPLY);
                        var e = this.selection,
                            i = e.begin,
                            t = e.end,
                            n = this.selection.selInfo.getSelectionInfo(),
                            s = i.position > t.position,
                            a = {
                                isSend: !0,
                                isChangedByFuncKeys: !0
                            };
                        if (n.inTable)
                            if (this._isIncompleteCellRange(n)) {
                                var l = g.a.movePreviousPosition(this.data, t);
                                null !== l && t.position === l && (l = null), this._extendSelectionInSingleCell(l, !1)
                            } else {
                                if (this._isCompleteSingleCellRange(n) && !s) return void this._restorePosition(i);
                                var d = this._getRelatedCell(t.position, n),
                                    c = this._getRelatedCell(i.position, n);
                                if (!d || !c) return;
                                var h = d.begin,
                                    p = this.data.doc.getBodyRange(h).begin,
                                    u = g.a.movePreviousPosition(this.data, new v.a(this.selection, h)),
                                    f = u;
                                if ((null === u && h === p || u === h) && (u = h, f = -1), null !== u) {
                                    var b = this._getPositionInfo(h, u, f);
                                    if (b.isAcrossHorizontalBound) return this.moveUp();
                                    if (b.isAcrossVerticalBound) return n.rowSelected ? void(null !== u && this.selection.setPosition(this.selection.begin.position, u, a)) : (this._saveCachedSelectionInfo({
                                        isSaveRanges: !0
                                    }), void this._extendSelectionInRows(!0, d, c));
                                    var S = void 0,
                                        y = void 0;
                                    if (u >= c.end) {
                                        var C = s ? [u + 1, c.begin] : [c.begin, u + 1],
                                            _ = o()(C, 2);
                                        S = _[0], y = _[1]
                                    } else {
                                        var I = s ? [c.end, u] : [u, c.end],
                                            k = o()(I, 2);
                                        S = k[0], y = k[1]
                                    }
                                    this.selection.setPosition(S, y, a)
                                }
                            }
                        else {
                            var x = g.a.movePreviousPosition(this.data, t);
                            if (null !== x) {
                                if (Object(P.l)(this.data.doc, i.position, x) && this._restoreSelectionRanges()) return;
                                var w = this._revertTableLineRange(!1, s);
                                x = Number.isInteger(w) ? w : x, this.selection.setPosition(i, new v.a(this.selection, x), r()({}, a, {
                                    isClick: !0
                                }))
                            }
                        }
                    }
                }, {
                    key: "moveRight",
                    value: function() {
                        m.a.dispatchEvent(m.a.ai.AI_ACCOMPANY_WRITING_ESC_APPLY);
                        var e = this.selection,
                            i = e.begin,
                            t = e.end,
                            n = this.selection.selInfo.getSelectionInfo(),
                            s = i.position > t.position,
                            a = {
                                isSend: !0,
                                isChangedByFuncKeys: !0
                            };
                        if (n.inTable)
                            if (this._isIncompleteCellRange(n)) {
                                var l = g.a.moveNextPosition(this.data, t);
                                this._extendSelectionInSingleCell(l, !0)
                            } else {
                                if (this._isCompleteSingleCellRange(n) && s) return void this._restorePosition(t);
                                var d = this._getRelatedCell(t.position, n),
                                    c = this._getRelatedCell(i.position, n);
                                if (!d || !c) return;
                                var h = d.end - 1,
                                    p = g.a.moveNextPosition(this.data, new v.a(this.selection, h));
                                if (null !== p) {
                                    var u = this._getPositionInfo(h, p, p + 1);
                                    if (u.isAcrossHorizontalBound) return this.moveDown();
                                    if (u.isAcrossVerticalBound) return n.rowSelected ? void this.selection.setPosition(this.selection.begin.position, p + 2, a) : (this._saveCachedSelectionInfo({
                                        isSaveRanges: !0
                                    }), void this._extendSelectionInRows(!1, d, c));
                                    var f = void 0,
                                        b = void 0;
                                    if (p >= c.end) {
                                        var S = s ? [p + 1, c.begin] : [c.begin, p + 1],
                                            y = o()(S, 2);
                                        f = y[0], b = y[1]
                                    } else {
                                        var C = s ? [c.end, p] : [p, c.end],
                                            _ = o()(C, 2);
                                        f = _[0], b = _[1]
                                    }
                                    this.selection.setPosition(f, b, a)
                                }
                            }
                        else {
                            var I = g.a.moveNextPosition(this.data, t);
                            if (null !== I) {
                                if (Object(P.l)(this.data.doc, i.position, I) && this._restoreSelectionRanges()) return;
                                var k = this._revertTableLineRange(!0, s);
                                I = Number.isInteger(k) ? k : I;
                                var x = i && t && t.position >= i.position;
                                if (I === i.position) {
                                    var w = this.data.doc.getLimitedRange(t.position),
                                        R = w.pos + w.len,
                                        F = t.position === R ? R : null;
                                    I === t.position && t.position === i.position && w.pos + w.len !== F && (F = R), this.selection.setPosition(i.position, F, r()({}, a, {
                                        isClick: !0
                                    }))
                                } else this.selection.setPosition(i, new v.a(this.selection, I, x), r()({}, a, {
                                    isClick: !0
                                }))
                            }
                        }
                    }
                }, {
                    key: "moveUp",
                    value: function() {
                        m.a.dispatchEvent(m.a.ai.AI_ACCOMPANY_WRITING_ESC_APPLY);
                        var e = this.selection,
                            i = e.begin,
                            t = e.end,
                            n = this.selection.selInfo.getSelectionInfo(),
                            s = i.position > t.position,
                            a = {
                                isSend: !0,
                                isChangedByFuncKeys: !0
                            };
                        if (n.inTable)
                            if (this._isIncompleteCellRange(n)) {
                                var l = g.a.moveUpPosition(this.data, t);
                                this._extendSelectionInSingleCell(l && l.position, !1)
                            } else {
                                if (this._isCompleteSingleCellRange(n) && !s) return void this._restorePosition(i);
                                var d = this._getRelatedCell(t.position, n),
                                    c = this._getRelatedCell(i.position, n);
                                if (!d || !c) return;
                                var h = d.begin,
                                    p = g.a.moveUpPosition(this.data, new v.a(this.selection, h)),
                                    u = p && p.position;
                                if (null === p && (p = h, u = -1), null !== p) {
                                    if (this._getPositionInfo(h, p.position, u).isAcrossVerticalBound) {
                                        if (n.rowSelected) {
                                            if (s) {
                                                var f = isNaN(this.cachedSelectionInfo.innerTablePos) ? t.position : this.cachedSelectionInfo.innerTablePos;
                                                null !== (p = g.a.moveUpPosition(this.data, new v.a(this.selection, f))) && p.position <= t.position && this.selection.setPosition(this.selection.begin.position, p.position, a)
                                            } else this._restorePosition(i.position);
                                            return
                                        }
                                        return this._saveCachedSelectionInfo({
                                            innerTablePos: d.begin,
                                            isSaveRanges: !0
                                        }), void this._extendSelectionInRows(!0, d, c)
                                    }
                                    var b = void 0,
                                        S = void 0;
                                    if (p.position >= c.end) {
                                        var y = s ? [p.position + 1, c.begin] : [c.begin, p.position + 1],
                                            C = o()(y, 2);
                                        b = C[0], S = C[1]
                                    } else {
                                        var _ = p.position < c.begin ? [c.end, p.position] : [p.position, c.end],
                                            I = o()(_, 2);
                                        b = I[0], S = I[1]
                                    }
                                    this.selection.setPosition(b, S, a)
                                }
                                delete this.cachedSelectionInfo.innerTablePos
                            }
                        else {
                            var k = g.a.moveUpPosition(this.data, t);
                            if (null !== k) {
                                if (Object(P.l)(this.data.doc, i.position, k.position) && this._restoreSelectionRanges()) return;
                                var x = this._revertTableLineRange(!1, s);
                                if (void 0 !== (k = Number.isInteger(x) ? x : k).isInFooter) {
                                    var w = this.data.doc.getLimitedRange(t.position);
                                    (k.position < w.pos || w.pos + w.len < k.position || k.layoutIndex !== i.pos.layoutIndex) && (k = new v.a(this.selection, w.pos, !1))
                                }
                                this._handleShift(k, !0)
                            } else {
                                var R = t.pos.line.range;
                                i.position === R.begin ? this.selection.setPosition(i, null, r()({}, a, {
                                    activateCtrl: !0,
                                    isClick: !0
                                })) : this.selection.setPosition(i.position, R.begin, r()({}, a, {
                                    activateCtrl: !0,
                                    isClick: !0
                                }))
                            }
                        }
                    }
                }, {
                    key: "moveDown",
                    value: function() {
                        m.a.dispatchEvent(m.a.ai.AI_ACCOMPANY_WRITING_ESC_APPLY);
                        var e = this.selection,
                            i = e.begin,
                            t = e.end,
                            n = this.selection.selInfo.getSelectionInfo(),
                            s = i.position > t.position,
                            a = {
                                isSend: !0,
                                isChangedByFuncKeys: !0
                            };
                        if (n.inTable)
                            if (this._isIncompleteCellRange(n)) {
                                var l = g.a.moveDownPosition(this.data, t);
                                this._extendSelectionInSingleCell(l && l.position, !0)
                            } else {
                                if (this._isCompleteSingleCellRange(n) && s) return void this._restorePosition(t);
                                var d = this._getRelatedCell(t.position, n),
                                    c = this._getRelatedCell(i.position, n);
                                if (!d || !c) return;
                                var h = d.end - 1,
                                    p = g.a.moveDownPosition(this.data, new v.a(this.selection, h));
                                if (null !== p) {
                                    if (this._getPositionInfo(h, p.position, p.position).isAcrossVerticalBound) {
                                        if (n.rowSelected) {
                                            if (s) this._restorePosition(i.position - 2);
                                            else {
                                                var u = isNaN(this.cachedSelectionInfo.innerTablePos) ? t.position - 1 : this.cachedSelectionInfo.innerTablePos;
                                                p = g.a.moveDownPosition(this.data, new v.a(this.selection, u)), this.selection.setPosition(this.selection.begin.position, p.position + 1, a)
                                            }
                                            return
                                        }
                                        return this._saveCachedSelectionInfo({
                                            innerTablePos: d.end - 1,
                                            isSaveRanges: !0
                                        }), void this._extendSelectionInRows(!1, d, c)
                                    }
                                    var f = void 0,
                                        b = void 0;
                                    if (p.position >= c.end) {
                                        var S = p.position < c.begin ? [p.position + 1, c.begin] : [c.begin, p.position + 1],
                                            y = o()(S, 2);
                                        f = y[0], b = y[1]
                                    } else {
                                        var C = s ? [c.end, p.position] : [p.position, c.end],
                                            _ = o()(C, 2);
                                        f = _[0], b = _[1]
                                    }
                                    this.selection.setPosition(f, b, a)
                                }
                                delete this.cachedSelectionInfo.innerTablePos
                            }
                        else {
                            var I = g.a.moveDownPosition(this.data, t);
                            if (null !== I) {
                                if (Object(P.l)(this.data.doc, i.position - 1, I.position) && this._restoreSelectionRanges()) return;
                                var k = this._revertTableLineRange(!0, s);
                                if (void 0 !== (I = Number.isInteger(k) ? k : I).isInFooter) {
                                    var x = this.data.doc.getLimitedRange(t.position);
                                    (I.position < x.pos || x.pos + x.len <= I.position || I.layoutIndex !== i.pos.layoutIndex) && (I = new v.a(this.selection, x.pos + x.len - 1, !1))
                                }
                                this._handleShift(I, !0)
                            } else {
                                var w = t.pos.line.range;
                                i.position === w.end ? this.selection.setPosition(i, null, r()({}, a, {
                                    activateCtrl: !0,
                                    isClick: !0
                                })) : this.selection.setPosition(i, w.end, r()({}, a, {
                                    activateCtrl: !0,
                                    isClick: !0
                                }))
                            }
                        }
                    }
                }, {
                    key: "_isInFooter",
                    value: function(e) {
                        return e && void 0 !== e.isInFooter
                    }
                }, {
                    key: "_isFirstLine",
                    value: function(e) {
                        return 1 === e.pageNo && 1 === e.rowOfTextPage && void 0 === e.isInFooter
                    }
                }, {
                    key: "_isLastLine",
                    value: function(e) {
                        var i = e;
                        Number.isInteger(i) && (i = new v.a(this.selection, i));
                        var t = i.pos.line.range,
                            n = t.pos,
                            o = t.len,
                            s = this.data.doc.getLimitedRange(i.position),
                            a = s.pos,
                            l = a + s.len;
                        return n + o === l && a <= n && n <= l ? l : -1
                    }
                }, {
                    key: "_isDiffFooterRange",
                    value: function(e, i) {
                        var t = e.pageNo,
                            n = e.pageIndex,
                            o = new v.a(this.selection, i),
                            s = o.pageNo,
                            a = o.pageIndex;
                        return void 0 !== e.isInFooter && (e.isInFooter !== o.isInFooter || s && t !== s || a && n !== a)
                    }
                }, {
                    key: "_tryTimes",
                    value: function(e, i, t, n, o) {
                        for (var s = !1, a = null, l = e.pos, r = l.posX, d = l.posY, c = 1; c < t && !0 !== s; c++)
                            if (a = f.a.hit(this.data, {
                                    x: r,
                                    y: d + i * c * n
                                }, this.data.typoinfo)) {
                                var h = a.position;
                                o && a.lineBreakHit && 1 === n && (h += 1), h !== e.position && (s = !0)
                            } return null !== a && !1 !== a || (a = u.b.hit(this.data, {
                            x: r + n,
                            y: d + i
                        }, this.data.typoinfo)), null !== a && !1 !== a || (a = e.position + n), a
                    }
                }, {
                    key: "_handleShift",
                    value: function(e, i) {
                        var t = this.selection.begin,
                            n = t.position,
                            o = {
                                isSend: !0,
                                activateCtrl: !0,
                                isChangedByFuncKeys: !0
                            };
                        !0 === i ? Number.isInteger(n) && Number.isInteger(e) && n === e ? this.selection.setPosition(t, null, o) : this.selection.setPosition(t, e, o) : this.selection.setPosition(e, e, o)
                    }
                }, {
                    key: "toLineStart",
                    value: function(e) {
                        this.selection.clearCache();
                        var i = this.selection,
                            t = i.begin,
                            n = i.end,
                            o = (t.position < n.position ? t : n).pos.line.range.pos,
                            s = u.b.locate(this.data, o, !1, this.data.typoinfo, "lineHome");
                        this._handleShift(s, e)
                    }
                }, {
                    key: "toLineEnd",
                    value: function(e) {
                        this.selection.clearCache();
                        var i = this.selection,
                            t = i.begin,
                            n = i.end,
                            o = (t.position > n.position ? t : n).pos.line.range,
                            s = o.pos + o.len,
                            a = !0;
                        if (!e) {
                            var l = this.data.doc.textStream.getPapxTbl(),
                                r = l.fetchHintContainPos(l.HintVT.it_hint1, s > 0 ? s - 1 : s).end;
                            !isNaN(r) && r === s && (--s, a = !1)
                        }
                        var d = u.b.locate(this.data, s, a, this.data.typoinfo, "lineEnd");
                        this._handleShift(d, e)
                    }
                }, {
                    key: "toPageStart",
                    value: function(e) {
                        var i = this;
                        if (!e && this.isRestrictEditMode) {
                            var t = this.formatContentController.move2FirstController();
                            t && Object(C.b)(t.end).then((function() {
                                i.selection.setPosition(t.begin, t.end, {
                                    isSend: !0,
                                    isChangedByFuncKeys: !0
                                }), window.APP.workspace.makesureCursorVisible(!0)
                            }), (function() {}))
                        } else {
                            var n = this.selection.begin,
                                o = this.data.doc.getLimitedRange(n.position);
                            Object(C.b)(o.pos).then((function() {
                                i._handleShift(new v.a(i.selection, o.pos, !1), e), window.APP.workspace.makesureCursorVisible(e)
                            }), (function() {}))
                        }
                    }
                }, {
                    key: "toPageEnd",
                    value: function(e) {
                        var i = this;
                        if (!e && this.isRestrictEditMode) {
                            var t = this.formatContentController.move2LastController();
                            t && Object(C.b)(t.end).then((function() {
                                i.selection.setPosition(t.begin, t.end, {
                                    isSend: !0,
                                    isChangedByFuncKeys: !0
                                }), window.APP.workspace.makesureCursorVisible(!0)
                            }), (function() {}))
                        } else {
                            var n = this.selection.end,
                                o = this.data.doc.getLimitedRange(n.position),
                                s = o.pos + o.len - 1;
                            Object(C.b)(s).then((function() {
                                i._handleShift(s, e), window.APP.workspace.makesureCursorVisible(e)
                            }), (function() {}))
                        }
                    }
                }, {
                    key: "pageUpPosition",
                    value: function(e) {
                        var i = this.selection,
                            t = i.begin,
                            n = i.end,
                            o = n.pos,
                            s = o.posX,
                            a = o.posY,
                            l = o.line,
                            r = window.APP.workspace.config.zoom || 1,
                            d = l.baseline,
                            c = window.APP.workspace._workspace.clientWidth,
                            h = window.APP.workspace._workspace.clientHeight / r,
                            p = a - h + d,
                            g = !1,
                            u = f.a.hit(this.data, {
                                x: s,
                                y: p
                            }, this.data.typoinfo);
                        if (!u) {
                            var P = this.selection.data.typoinfo.calcRects().findIndex((function(e) {
                                return p < e.top
                            }));
                            P > 0 && (window.APP.view.updater.updatePages({
                                from: P - 1,
                                to: P - 1
                            }), u = f.a.hit(this.data, {
                                x: s,
                                y: p
                            }, this.data.typoinfo))
                        }
                        if (this._isDiffFooterRange(n, u)) {
                            var b = this.data.doc.getLimitedRange(n.position);
                            return this._handleShift(new v.a(this.selection, b.pos, !1), e), !0
                        }
                        if (!1 !== u && n.position !== u.position) {
                            g = !0;
                            var S = t.position;
                            if (e && this.data.doc.textboxs.isInTextbox(S)) {
                                var y = u.position,
                                    C = this.data.doc.getLimitedRange(S);
                                (y < C.pos || y > C.pos + C.len) && (y = C.pos), this._handleShift(y, e)
                            } else this._handleShift(u, e)
                        } else if (this._isFirstLine(n)) 0 !== n.position && (g = !0, this._handleShift(0, e));
                        else if (g = !0, !1 === n.isInFooter) {
                            var m = f.a.hit(this.data, {
                                x: s - c,
                                y: a
                            }, this.data.typoinfo);
                            this._handleShift(m, e)
                        } else if (this._isInFooter(n)) g = !0;
                        else {
                            var _ = this._tryTimes(n, -h, 10, -1, e);
                            g = !0, this._handleShift(_, e)
                        }
                        return g
                    }
                }, {
                    key: "pageDownPosition",
                    value: function(e) {
                        var i = this.selection,
                            t = i.begin,
                            n = i.end,
                            o = n.pos,
                            s = o.posX,
                            a = o.posY,
                            l = window.APP.workspace.config.zoom || 1,
                            r = window.APP.workspace._workspace.clientHeight / l,
                            d = a + r,
                            c = !1,
                            h = f.a.hit(this.data, {
                                x: s,
                                y: d
                            }, this.data.typoinfo);
                        if (!h) {
                            var p = this.selection.data.typoinfo.calcRects().findIndex((function(e) {
                                return d < e.top
                            }));
                            p > 0 && (window.APP.view.updater.updatePages({
                                from: p - 1,
                                to: p - 1
                            }), h = f.a.hit(this.data, {
                                x: s,
                                y: d
                            }, this.data.typoinfo))
                        }
                        if (this._isDiffFooterRange(n, h)) {
                            var g = this.data.doc.getLimitedRange(n.position),
                                u = new v.a(this.selection, g.pos + g.len - 1);
                            return n.position !== u.position && this._handleShift(u, e), !0
                        }
                        var P = !1,
                            b = void 0;
                        if (h && (b = h.position, e && h.lineBreakHit && (b += 1), n.position !== b && (P = !0)), P) {
                            c = !0;
                            var S = t.position;
                            if (e && this.data.doc.textboxs.isInTextbox(S)) {
                                var y = h.position,
                                    C = this.data.doc.getLimitedRange(S);
                                (y < C.pos || y > C.pos + C.len) && (y = C.pos + C.len), this._handleShift(y, e)
                            } else this._handleShift(h, e)
                        } else {
                            var m = this._isLastLine(n);
                            if (-1 !== m) this.selection.clearCache(), n.position !== m && n.position !== m - 1 && (c = !0, this._handleShift(m - 1, e));
                            else if (this._isInFooter(n)) c = !0;
                            else {
                                var _ = this._tryTimes(n, r, 10, 1, e);
                                c = !0, this._handleShift(_, e)
                            }
                        }
                        return c
                    }
                }, {
                    key: "selectRevision",
                    value: function(e) {
                        this.selection.activeRevision = e, m.a.dispatchEvent(m.a.names.DOC_SELECTION_CHANGED, {})
                    }
                }, {
                    key: "formatContentController",
                    get: function() {
                        return window.APP.formatContentController
                    }
                }, {
                    key: "isRestrictEditMode",
                    get: function() {
                        return this.formatContentController.isRestrictEditMode
                    }
                }]), e
            }();
            i.default = T
        }
    }
]);