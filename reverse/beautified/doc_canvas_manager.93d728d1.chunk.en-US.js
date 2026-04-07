(window.webpackJsonp = window.webpackJsonp || []).push([
    ["498f"], {
        "0861": function(e, t, n) {
            e.exports = n.p + "images/line_break_image_bidi.0a402775.svg"
        },
        "10a9": function(e, t, n) {
            e.exports = n.p + "images/line_normalspace_image.ede9cb7d.svg"
        },
        "19f2": function(e, t, n) {
            "use strict";
            n.r(t), n.d(t, "defaultManager", (function() {
                return ac
            })), n.d(t, "commentManager", (function() {
                return oc
            })), n.d(t, "stylePreviewManager", (function() {
                return sc
            }));
            var r = n("10b1"),
                i = n.n(r),
                a = n("6b8d"),
                o = n.n(a),
                s = n("6633"),
                l = n.n(s),
                c = n("a9d8"),
                d = n.n(c),
                h = n("7eda"),
                u = n.n(h),
                f = n("5689"),
                v = n.n(f),
                g = n("96a5"),
                p = function() {
                    function e(t, n, r) {
                        o()(this, e), this._init(t, n, r)
                    }
                    return l()(e, [{
                        key: "single_reset",
                        value: function(e, t, n) {
                            this._init(e, t, n)
                        }
                    }, {
                        key: "_init",
                        value: function(e, t, n) {
                            this.canvas = e, this.isNewCoorsystem = !0, this.node = n, this.ctx = t
                        }
                    }, {
                        key: "getTextpage",
                        value: function() {
                            return e.getTextpage(this.node)
                        }
                    }, {
                        key: "coorSystem",
                        get: function() {
                            return this.ctx.coordinateSystem
                        }
                    }], [{
                        key: "getTextpage",
                        value: function(e) {
                            for (var t = e; t && !(t instanceof g.e);) t = t.parent;
                            return t
                        }
                    }]), e
                }(),
                m = n("559a"),
                y = n.n(m),
                b = n("0491"),
                w = n("174b"),
                x = n.n(w),
                k = n("a07e"),
                S = n.n(k),
                _ = n("4e76"),
                C = n("e157"),
                P = new(function() {
                    function e() {
                        o()(this, e), this.svgInfo = {
                            circleBulletSvgContent: "circleBullet",
                            rhombusBulletSvgContent: "rhombusBullet",
                            head2RightBulletSvgContent: "head2RightBullet",
                            checkbldBulletSvgContent: "checkbldBullet",
                            squareBulletSvgContent: "squareBullet",
                            xrhombusBulletSvgContent: "xrhombusBullet",
                            cuspopenBulletSvgContent: "cuspopenBullet"
                        }, this.circleBulletSvgContent = '<svg id="' + this.svgInfo.circleBulletSvgContent + '" viewBox="0 0 592 592" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><g><path d="M0 296Q0 418 86.50 505Q173 592 295 592Q418 592 505 505.50Q592 419 592 296Q592 173 505 86.50Q418 0 296 0Q173 0 86.50 86.50Q0 173 0 296Z"></path></g></svg>', this.rhombusBulletSvgContent = '<svg id="' + this.svgInfo.rhombusBulletSvgContent + '" viewBox="0 0 837 838" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><g><path d="M0 418l419 419l418 -419l-418 -419z"/></g></svg>', this.head2RightBulletSvgContent = '<svg id="' + this.svgInfo.head2RightBulletSvgContent + '" viewBox="0 0 1281 1480" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><g><path d="M0 0L1281 740L0 1480L428 740L0 0M135 134L485 740L1184 740L135 134Z"/></g></svg>', this.checkbldBulletSvgContent = '<svg id="' + this.svgInfo.checkbldBulletSvgContent + '" viewBox="0 0 1432 1317" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><g><path d="M1352 0L1387 50Q1173 211 911 546Q649 941 511 1172L432 1229Q345 1286 312 1317Q299 1270 255 1163L227 1098Q167 958 115.50 891Q64 824 0 802Q108 688 198 688Q275 688 369 897L400 967Q569 682 834 393Q1099 144 1352 0Z"/></g></svg>', this.squareBulletSvgContent = '<svg id="' + this.svgInfo.squareBulletSvgContent + '" viewBox="0 0 1036 1011" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><g><path d="M0 0v1011h1036v-1011h-1036z"/></g></svg>', this.xrhombusBulletSvgContent = '<svg id="' + this.svgInfo.xrhombusBulletSvgContent + '" viewBox="0 0 1480 1480" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><g><path d="M300 440l-300 300l300 300l301 -300zM440 1180l300 300l301 -300l-301 -301zM1180 1040l300 -300l-300 -300l-300 300zM1040 300l-300 -300l-300 300l300 300z"/></g></svg>', this.cuspopenBulletSvgContent = '<svg id="' + this.svgInfo.cuspopenBulletSvgContent + '" viewBox="0 0 1480 1480" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><g><path d="M0 790q267 12 448 166q226 192 243 524h99q21 -336 243 -524q179 -153 447 -166v-99q-268 -13 -448 -166q-226 -193 -243 -525h-98q-12 267 -167 448q-193 227 -524 243v99zM1209 740q-340 129 -469 469q-121 -339 -469 -469q165 -59 286.5 -181t182.5 -288q61 167 183 289t286 180z"/></g></svg>'
                    }
                    return l()(e, [{
                        key: "getRatio",
                        value: function(e) {
                            var t = this.svgInfo,
                                n = t.circleBulletSvgContent,
                                r = t.rhombusBulletSvgContent,
                                i = t.head2RightBulletSvgContent,
                                a = t.checkbldBulletSvgContent,
                                o = t.squareBulletSvgContent,
                                s = t.xrhombusBulletSvgContent,
                                l = t.cuspopenBulletSvgContent,
                                c = 1;
                            switch (e) {
                                case n:
                                    c = .4942;
                                    break;
                                case r:
                                    c = .6997;
                                    break;
                                case i:
                                    c = .6184;
                                    break;
                                case a:
                                    c = .5483;
                                    break;
                                case o:
                                    c = .4942;
                                    break;
                                case s:
                                case l:
                                    c = .6181
                            }
                            return c
                        }
                    }]), e
                }()),
                I = n("5d46"),
                R = n("775e"),
                M = n("4f31"),
                T = n("4a1f"),
                N = n("f754"),
                E = n("8167"),
                L = n("37e5"),
                O = n("2e59"),
                A = n("0752"),
                B = n("221b"),
                F = n("27c6"),
                D = new E.a;

            function j(e, t, n, r, i, a) {
                var o = T.isMobile || window.APP.isWebMode() ? i.papx : n.zone.parent.papx;
                W({
                    canvasUnit: e,
                    textLine: i,
                    leaderType: function(e, t, n) {
                        var r = e.getProp("p_tab_leader"),
                            i = void 0;
                        i = r.def ? t.getTabCapsInfo(n).leadType : r.val;
                        return {
                            leadingChar: Object(L.a)(i) || "\0",
                            leaderType: i
                        }
                    }(n.chpx, o, n.tabPos).leaderType,
                    ctx: t,
                    glyphGroupInfo: n,
                    rawInfo: r,
                    baseFontStyle: a
                })
            }

            function W(e) {
                if (window.APP.isWebMode()) return 0;
                var t = e.canvasUnit,
                    n = e.textLine,
                    r = e.leaderType,
                    a = e.ctx,
                    o = e.glyphGroupInfo,
                    s = e.rawInfo,
                    l = e.baseFontStyle,
                    c = void 0 === l ? {} : l,
                    d = window.APP.data,
                    h = o.chpx,
                    u = Object(L.a)(r) || "\0",
                    f = r !== M.e && r,
                    v = function(e) {
                        return window.APP.data.doc.viewSettings.isShowParaMarks() && !T.isMobile && 0 !== e.widthSum
                    }(o);
                if (f || v) {
                    if (a.save("tab"), f) {
                        var g = s.originX,
                            p = s.originY,
                            m = s.textBaseline,
                            y = {};
                        (h.italic || "italic" === h.fontStyle) && (y.fontStyle = "italic"), h.bold || "bold" === h.fontWeight ? y.fontWeight = "bold" : y.fontWeight = "normal";
                        var b = d.doc.getDCFontTable().getName(0),
                            w = h.getProp ? N.a.calcFontsize(h) : h.fontSize;
                        h.script_pos && (w *= O.a);
                        var x = void 0;
                        x = null === o.character_scale || void 0 === o.character_scale ? 1 : o.character_scale / 100, y.fontSize = "" + w, y.fontFamily = b;
                        var k = function(e) {
                            var t = e.char,
                                n = e.fontSize,
                                r = e.fontFamily,
                                i = void 0 === r ? "Times New Roman" : r;
                            e.bold, e.italic;
                            return D.getCharManorWithMeasure(t, {
                                fontSize: n,
                                fontFamily: i
                            }).width
                        }({
                            char: u,
                            fontSize: w,
                            fontFamily: b,
                            bold: h.bold,
                            italic: h.italic
                        });
                        r === M.f ? k > 1 && (k -= .3) : (k *= x, r === M.c && (k += .5));
                        var S = [],
                            _ = o.widthSum,
                            C = [],
                            P = [];
                        for (g -= k; _ > k && _ > .1;) _ -= k, S.push(u), g += k, C.push(g), P.push(p);
                        if (S.length > 0) {
                            var I = o.revision || {},
                                R = h.font_color || h.fontColor || "#000000",
                                E = R,
                                B = I.insert && Object(A.e)(I.insert) && Object(F.b)(i()({}, I.insert, {
                                    type: "insert"
                                })) && d.doc.viewSettings.getRevisionsShowMarkup();
                            B && (E = d.selection.selCoop.getRevisionColor(I.insert.userID)), a.save("tabLeader"), a.fontFace = y, a.fillStyle = E, a.textBaseline = m;
                            var j = a.fillTextPos(S, C, P, c);
                            if (B && t) {
                                var W = n.renderInfo || n.parent.renderInfo;
                                t.revisionSvgNodeManager.setRevisionText(n, o, R, E, j, W)
                            }
                            a.restore()
                        }
                    }
                    if (v) {
                        var z = e.rawInfo.originX,
                            U = e.rawInfo.originY - 10;
                        if (z += (e.glyphGroupInfo.widthSum - 12) / 2, a.markRestore(), a.use && t && t.getTabUseId) {
                            var G = t.getTabUseId();
                            G && a.use(G, z + 6, U + 6, {
                                width: 12,
                                height: 12
                            })
                        }
                        a.restoreStyle()
                    }
                    a.restore()
                }
            }
            var z = n("9f1c"),
                U = n("f83b"),
                G = window.APP.data.doc.revisions,
                H = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, null, [{
                        key: "render",
                        value: function(e, t, n) {
                            var r = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : [],
                                i = arguments[4],
                                a = arguments[5],
                                o = window.APP.data.selection,
                                s = o.selCoop,
                                l = o.selRevision.activeRevisionInfo.activeRevision;
                            for (var c in r) {
                                var d = r[c],
                                    h = d.strikeType,
                                    u = d.strikeLineWidth,
                                    f = d.yPos,
                                    v = d.strikeColor,
                                    g = d.startX,
                                    p = d.endX,
                                    m = d.revisionUser,
                                    y = d.startOffset,
                                    b = d.endOffset,
                                    w = y + a.range.pos,
                                    x = b + a.range.pos;
                                f += t;
                                var k = .5,
                                    S = Object(A.e)({
                                        user: m
                                    }),
                                    _ = !1;
                                if (l) {
                                    var C = l.pos,
                                        P = l.len;
                                    _ = w >= C && C + P >= x
                                }
                                var I = !1,
                                    R = G.getRevisionWithType(w, U.a),
                                    M = G.getRevisionWithType(w, U.b);
                                if (S && (R || M)) {
                                    var T = s.getRevisionColor(R && R.userID || M && M.userID || d.revisionUserId);
                                    if (d.revisionColor = T, R) {
                                        if (!Object(F.b)(R)) return;
                                        h = "single", e.strokeStyle = T, u = 2, k = .5, I = !0
                                    } else M && (e.strokeStyle = _ ? v : T)
                                } else e.strokeStyle = v;
                                if (e.lineWidth = u, f = Math.round(f) - k, p > g) {
                                    if ("single" === h) e.beginPath(), e.moveTo(g, f), e.lineTo(p, f), e.stroke();
                                    else if ("double" === h) {
                                        var N = Math.max(u + 2, 3);
                                        e.beginPath(), e.moveTo(g, f), e.lineTo(p, f), e.moveTo(g, f - N), e.lineTo(p, f - N), e.stroke()
                                    }
                                    M && S && e.__currentElement && n.revisionSvgNodeManager.setRevisionStrikethrough(d, e.__currentElement, a, i)
                                }
                                I && e.restoreAlpha()
                            }
                        }
                    }, {
                        key: "updateRevisionStrikethrough",
                        value: function(e) {
                            var t = window.APP.data.selection.selRevision.activeRevisionInfo.activeRevision;
                            e.forEach((function(e) {
                                var n = e.item,
                                    r = e.svgNode,
                                    i = e.linebase,
                                    a = n.strikeColor,
                                    o = n.revisionColor,
                                    s = n.revisionDeletion,
                                    l = !1;
                                if (t) {
                                    var c = n.startOffset,
                                        d = n.endOffset,
                                        h = c + i.range.pos,
                                        u = d + i.range.pos,
                                        f = t.pos,
                                        v = t.len;
                                    l = h >= f && f + v >= u
                                }
                                r.setAttribute("stroke", l && !s ? a : o)
                            }))
                        }
                    }]), e
                }(),
                V = n("eba9"),
                X = n("a431"),
                q = n("244b"),
                Y = n("3254"),
                Z = n("19d0"),
                Q = n("1f2d"),
                J = n("d84c");

            function K(e, t, n) {
                var r = n - 3;
                for (e.moveTo(Math.round(t.x) + 1, Math.round(t.y) + 1), e.__addPathCommand("q ".concat(1.5, ",").concat(2, ", ").concat(3, ",0")); r > 3;) e.__addPathCommand("t ".concat(3, ",0")), r -= 3
            }
            var $ = n("8141"),
                ee = window.APP.data.selection,
                te = ee.selCoop,
                ne = window.APP.data.doc.revisions;

            function re(e, t) {
                var n = (ee.selRevision.activeRevisionInfo || {}).activeRevision;
                return !!(n && e >= n.pos && t <= n.pos + n.len)
            }
            var ie, ae = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, null, [{
                        key: "render",
                        value: function(e, t) {
                            var n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : [],
                                r = arguments[3],
                                i = this,
                                a = arguments[4],
                                o = arguments[5];
                            n.forEach((function(n) {
                                var s = n.yPos,
                                    l = n.underlineType,
                                    c = n.underlineWidth,
                                    d = n.underlineColor,
                                    h = n.revisionFormating,
                                    u = n.revisionInsertion,
                                    f = n.startX,
                                    v = n.endX,
                                    g = n.revisionUser,
                                    p = !(!h && !u);
                                if (l !== J.l || p) {
                                    var m = Math.floor(Math.max(c + 2, 3));
                                    s += t, window.APP.data.doc.viewSettings.getRevisionsShowMarkup() && Object(A.e)({
                                        user: g
                                    }) && p ? i.renderRevisionUnderline({
                                        ctx: e,
                                        item: n,
                                        yPos: s,
                                        lineSpacing: m,
                                        canvas: r,
                                        renderInfo: a,
                                        linebase: o
                                    }) : (e.save(), i.renderSingleUnderline(e, {
                                        underlineType: l,
                                        underlineColor: d,
                                        underlineWidth: c,
                                        startX: f,
                                        endX: v,
                                        yPos: s,
                                        lineSpacing: m,
                                        linebase: o
                                    }), e.restore())
                                }
                            }))
                        }
                    }, {
                        key: "renderRevisionUnderline",
                        value: function(e) {
                            var t = e.ctx,
                                n = e.item,
                                r = e.yPos,
                                i = e.lineSpacing,
                                a = e.canvas,
                                o = e.renderInfo,
                                s = e.linebase,
                                l = n.underlineType,
                                c = n.underlineWidth,
                                d = n.underlineColor,
                                h = n.startOffset,
                                u = n.endOffset,
                                f = n.startX,
                                v = n.endX,
                                g = s.range.pos + h,
                                p = s.range.pos + u,
                                m = ne.getRevisionWithType(g, U.b),
                                y = ne.getRevisionWithType(g, U.c),
                                b = m && Object(F.b)(m),
                                w = y && Object(F.b)(y),
                                x = !re(g, p) && (b || w),
                                k = t.save();
                            k.setAttribute("visibility", x ? "hidden" : "visible"), this.renderSingleUnderline(t, {
                                underlineType: l,
                                underlineWidth: c,
                                underlineColor: d,
                                startX: f,
                                endX: v,
                                yPos: r,
                                lineSpacing: i
                            }), t.restore();
                            var S = {
                                formatting: null,
                                insertion: null
                            };
                            if (b) {
                                var _ = te.getRevisionColor(m.userID || n.revisionUserId);
                                S.formatting = t.save(), S.formatting.setAttribute("visibility", x ? "visible" : "hidden"), this.renderSingleUnderline(t, {
                                    underlineType: J.a,
                                    underlineWidth: 1,
                                    underlineColor: _,
                                    startX: f,
                                    endX: v,
                                    yPos: r,
                                    lineSpacing: i
                                }), t.restore()
                            }
                            if (w) {
                                var C = te.getRevisionColor(y.userID || n.revisionUserId);
                                S.insertion = t.save(), S.insertion.setAttribute("visibility", x ? "visible" : "hidden");
                                var P = r + $.F,
                                    I = function(e, t, n) {
                                        var r = ne.getRevisionWithType(e, n);
                                        return {
                                            isFirstLine: r && e === r.begin && t <= r.end,
                                            isLastLine: r && e >= r.begin && t === r.end
                                        }
                                    }(g, p, U.c),
                                    R = I.isFirstLine,
                                    M = I.isLastLine;
                                R && function(e, t) {
                                    var n = t.x,
                                        r = t.y,
                                        i = t.sideLength,
                                        a = t.color,
                                        o = n,
                                        s = r,
                                        l = n + i,
                                        c = r,
                                        d = n + i / 2,
                                        h = r - Math.sqrt(3) / 2 * i;
                                    e.beginPath(), e.moveTo(o, s), e.lineTo(l, c), e.lineTo(d, h), e.closePath(), e.fillStyle = a, e.fill()
                                }(t, {
                                    x: f,
                                    y: P + .5,
                                    sideLength: 2 * Math.sqrt(5),
                                    color: C
                                }), M && function(e, t) {
                                    var n = t.x,
                                        r = t.y,
                                        i = t.sideLength,
                                        a = t.color,
                                        o = n,
                                        s = r - i;
                                    e.fillStyle = a, e.fillRect(o, s, i, i)
                                }(t, {
                                    x: v - $.F,
                                    y: P + .5,
                                    sideLength: $.F,
                                    color: C
                                }), t.beginPath(), t.strokeStyle = C, t.lineWidth = 1, t.moveTo(f, P), t.lineTo(v, P), t.stroke(), t.restore()
                            }
                            a.revisionSvgNodeManager.setRevisionUnderline(n, k, S, s, o)
                        }
                    }, {
                        key: "updateRevision",
                        value: function(e) {
                            e.forEach((function(e) {
                                var t = e.item,
                                    n = e.normalSvg,
                                    r = e.revisionSvg,
                                    i = e.linebase,
                                    a = t.startOffset,
                                    o = t.endOffset,
                                    s = i.range.pos + a,
                                    l = i.range.pos + o,
                                    c = ne.getRevisionWithType(s, U.b),
                                    d = ne.getRevisionWithType(s, U.c),
                                    h = c && Object(F.b)(c),
                                    u = d && Object(F.b)(d),
                                    f = re(s, l),
                                    v = (!f || f && !window.APP.isEditMode && !window.APP.isCardMode) && (h || u);
                                n.setAttribute("visibility", v ? "hidden" : "visible"), r.formatting && r.formatting.setAttribute("visibility", v ? "visible" : "hidden"), r.insertion && r.insertion.setAttribute("visibility", v ? "visible" : "hidden")
                            }))
                        }
                    }, {
                        key: "renderSingleUnderline",
                        value: function(e, t) {
                            var n = t.underlineType,
                                r = t.underlineWidth,
                                i = t.underlineColor,
                                a = t.startX,
                                o = t.endX,
                                s = t.yPos,
                                l = t.lineSpacing,
                                c = t.linebase;
                            if (!(o <= a)) {
                                var d = s;
                                switch (e.beginPath(), e.lineWidth = r, r <= 1 && (d += .5), c && c.clipInfo && (d = Math.min(d, c.clipInfo.bottom - r / 2)), e.strokeStyle = i, n) {
                                    case J.m:
                                        e.moveTo(a, d), e.lineTo(o, d), e.stroke();
                                        break;
                                    case J.k:
                                        e.moveTo(a, d + l), e.lineTo(o, d + l), e.moveTo(a, d), e.lineTo(o, d), e.stroke();
                                        break;
                                    case J.r:
                                        e.setLineDash([1, 1]), e.lineWidth = 3 * e.lineWidth, e.moveTo(a, d), e.lineTo(o, d), e.stroke();
                                        break;
                                    case J.a:
                                        e.setLineDash([8, 4]), e.moveTo(a, d), e.lineTo(o, d), e.stroke();
                                        break;
                                    case J.b:
                                        e.setLineDash([8, 4]), e.lineWidth = 3 * e.lineWidth, e.moveTo(a, d), e.lineTo(o, d), e.stroke();
                                        break;
                                    case J.e:
                                        e.setLineDash([8, 2, 2, 2]), e.moveTo(a, d), e.lineTo(o, d), e.stroke();
                                        break;
                                    case J.i:
                                        e.setLineDash([1, 2]), e.moveTo(a, d), e.lineTo(o, d), e.stroke();
                                        break;
                                    case J.n:
                                        e.lineWidth = 3 * e.lineWidth, e.moveTo(a, d), e.lineTo(o, d), e.stroke();
                                        break;
                                    case J.h:
                                        e.setLineDash([8, 3, 2, 3, 2, 3]), e.lineWidth = 3 * e.lineWidth, e.moveTo(a, d), e.lineTo(o, d), e.stroke();
                                        break;
                                    case J.f:
                                        e.setLineDash([8, 3, 2, 3]), e.lineWidth = 3 * e.lineWidth, e.moveTo(a, d), e.lineTo(o, d), e.stroke();
                                        break;
                                    case J.j:
                                        e.setLineDash([2, 2]), e.lineWidth = 3 * e.lineWidth, e.moveTo(a, d), e.lineTo(o, d), e.stroke();
                                        break;
                                    case J.g:
                                        e.setLineDash([8, 3, 2, 3, 2, 3]), e.moveTo(a, d), e.lineTo(o, d), e.stroke();
                                        break;
                                    case J.d:
                                        e.setLineDash([12, 3]), e.lineWidth = 3 * e.lineWidth, e.moveTo(a, d), e.lineTo(o, d), e.stroke();
                                        break;
                                    case J.c:
                                        e.setLineDash([12, 4]), e.moveTo(a, d), e.lineTo(o, d), e.stroke();
                                        break;
                                    case J.o:
                                        K(e, {
                                            x: a,
                                            y: d
                                        }, o - a), e.lineWidth = 1, e.stroke();
                                        break;
                                    case J.q:
                                        K(e, {
                                            x: a,
                                            y: d
                                        }, o - a), e.lineWidth = 2, e.stroke();
                                        break;
                                    case J.p:
                                        K(e, {
                                            x: a,
                                            y: d
                                        }, o - a), K(e, {
                                            x: a,
                                            y: d + l
                                        }, o - a), e.lineWidth = 1, e.stroke()
                                }
                            }
                        }
                    }]), e
                }(),
                oe = n("f571"),
                se = (ie = {}, S()(ie, V.e, !0), S()(ie, V.f, !0), S()(ie, V.m, !0), S()(ie, V.o, !0), S()(ie, V.k, !0), S()(ie, V.E, !0), S()(ie, V.D, !0), S()(ie, V.F, !0), ie),
                le = function(e) {
                    function t(e, n, r, i) {
                        o()(this, t);
                        var a = u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, n));
                        return a.data = r, a.textNodeBuff = i, a
                    }
                    return v()(t, e), l()(t, [{
                        key: "reset",
                        value: function(e, n, r, i) {
                            x()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "_init", this).call(this, e, n), this.data = r, this.textNodeBuff = i
                        }
                    }, {
                        key: "render",
                        value: function(e, t, n, r, i, a, o) {
                            this.node = this.autonum = e, this.chpx = t, this.autoNumListInfo = n, this.baseFont = r, i.enter(e);
                            var s = this._render(a, o);
                            return i.exit(), s
                        }
                    }, {
                        key: "_isNonRenderChar",
                        value: function(e) {
                            return se[e]
                        }
                    }, {
                        key: "_getRenderFontFamily",
                        value: function(e) {
                            var t = window.APP.fontServer,
                                n = e;
                            return t.isFontNeedReplace2FallBackFont(e) ? n = t.docFontFallBack.getSystemOnLoadFontName(e) : t.isFontNeedReplace2EnglishFontName(e) ? n = z.a.getPureFontName(e) : t.isFontNeedReplace2SpecialSoveFontName(e) && (n = t.docSystemFontFallBack.getSpecialSystemOnLoadFontName(e)), n
                        }
                    }, {
                        key: "_getRenderFontStyle",
                        value: function() {
                            var e = this.chpx,
                                t = this.autonum.overrideFontFamily || this._getRenderFontFamily(e.fontFamily),
                                n = e.fontStyle,
                                r = e.fontWeight,
                                i = e.fontSize;
                            return this.chpx.script_pos && (i *= O.a), {
                                fontStyle: n,
                                fontWeight: r,
                                fontSize: "" + i,
                                fontFamily: t
                            }
                        }
                    }, {
                        key: "_renderStrikeLine",
                        value: function(e, t) {
                            var n = this.chpx._chpx,
                                r = this.line.strikeInfos && 0 !== this.line.strikeInfos.length ? this.line.strikeInfos : this.line.parent.strikeInfos;
                            if ((n.strike || n.double_strike) && r && r.length > 0) {
                                var i = r.length - 1,
                                    a = {
                                        startX: e.left,
                                        endX: e.right,
                                        yPos: r[i].yPos,
                                        strikeColor: n.font_color || r[i].strikeColor,
                                        strikeLineWidth: r[i].strikeLineWidth,
                                        strikeType: r[i].strikeType
                                    },
                                    o = this.line.parent,
                                    s = o.renderInfo || o.parent.renderInfo;
                                H.render(this.ctx, t, this.canvas, [a], s, o)
                            }
                        }
                    }, {
                        key: "_renderUnderline",
                        value: function(e, t) {
                            var n = this.chpx._chpx,
                                r = this.line.underlineInfos;
                            if (n.underline && r && r.length > 0) {
                                var i = r.length - 1,
                                    a = {
                                        startX: e.left,
                                        endX: e.right,
                                        yPos: r[i].yPos,
                                        underlineColor: n.font_color || r[i].underlineColor,
                                        underlineWidth: r[i].underlineWidth,
                                        underlineType: r[i].underlineType
                                    },
                                    o = this.line.parent,
                                    s = o.renderInfo || o.parent.renderInfo;
                                ae.render(this.ctx, t, [a], this.canvas, s, o)
                            }
                        }
                    }, {
                        key: "_render",
                        value: function(e, t) {
                            var n = this,
                                r = this.autoNumListInfo,
                                i = this.autonum.line.rect,
                                a = _.a.initByOriginAndSize({
                                    x: e.x,
                                    y: e.y
                                }, i.size),
                                o = this.ctx;
                            o.markRestore();
                            var s = r.isTaskList && r.index == I.a;
                            s && o.saveAndSetAlpha(.4);
                            var l = this.line.baseline,
                                c = this.getTextpage(),
                                d = c.textflow,
                                h = d.isTransposeCoor,
                                u = d.isTransposeChardirect,
                                f = this.line.parent.papx || this.line.parent.sublines && this.line.parent.sublines[0].papx,
                                v = Object(X.a)(f, h);
                            if (r.isTaskList) {
                                var g = C.a.getImageSize();
                                o.textAlign = "start";
                                var p = l - (g.height - 2);
                                if ("top" == v ? p = l - 1 : "middle" == v ? p = l - g.height / 2 - 1 : "bottom" == v && (p = l - g.height - 1), !T.isIE && o.use && this.canvas.getTaskListUseId) {
                                    var m = this.canvas.getTaskListUseId(r.index);
                                    m && o.use(m, Math.round(a.left + (this.autonum.textPoss ? this.autonum.textPoss[0] : 0)), Math.round(a.top + p))
                                } else {
                                    var y = void 0;
                                    switch (r.index) {
                                        case I.b:
                                            y = C.a.todoImage;
                                            break;
                                        case I.a:
                                            y = C.a.doneImage
                                    }
                                    y && o.drawImage(y, Math.round(a.left + (this.autonum.textPoss ? this.autonum.textPoss[0] : 0)), Math.round(a.top + p), g.width + 1, g.height + 1)
                                }
                            } else if (r.isBullet && window.__CONFIG__.wps.enableBulletForSvg) {
                                if (o.use && this.canvas.getBulletListId) {
                                    var b = this.canvas.getBulletListId(r.index);
                                    if (b) {
                                        var w = this.chpx,
                                            x = w.fontSize;
                                        w.script_pos && (x *= O.a);
                                        var k = x * P.getRatio(b),
                                            S = (new R.a).calculateHeight(o, this.text, w);
                                        "top" == v ? l += S.ascent : "middle" == v ? l += S.ascent - S.height / 2 : "bottom" == v && (l -= S.descent);
                                        var M = Object(O.b)(w._chpx.script_pos, v, S, a.top + l, a.left),
                                            N = M.scriptPosX,
                                            E = M.scriptPosY,
                                            L = .0845 * x,
                                            A = this.autonum.textPoss ? this.autonum.textPoss[0] : 0,
                                            B = {},
                                            F = c.footer_type && !window.APP.data.selection.selContext.isInHeaderFooter;
                                        B.opacity = F ? .6 : o.globalAlpha || 1, B.fill = w.fontColor;
                                        var D = Object.keys(B).reduce((function(e, t) {
                                            return e + (t + ": ") + B[t] + ";"
                                        }), "");
                                        o.textAlign = "start", o.use(b, N + L + A, E - k - 1, {
                                            width: k,
                                            height: k,
                                            style: D
                                        })
                                    }
                                }
                                this._renderStrikeLine(a, l + t)
                            } else {
                                o.textAlign = "start", o.fontFace = this._getRenderFontStyle(), o.fillStyle = this.chpx.fontColor;
                                var j = this.chpx,
                                    W = (new R.a).calculateHeight(o, this.text, j);
                                if ("top" == v ? l += W.ascent : "middle" == v ? l += W.ascent - W.height / 2 : "bottom" == v && (l -= W.descent), f.hasAutoNum()) {
                                    var z = this.chpx._chpx,
                                        U = z.font_size_normal / 20 || z.font_size_cs / 20 || 14,
                                        G = z.font_color || "#000",
                                        H = z.strike,
                                        V = z.double_strike,
                                        Y = z.script_pos,
                                        J = z.underline,
                                        K = z.underline_type,
                                        $ = z.underline_color,
                                        ee = .04 * U || 1,
                                        te = a.width,
                                        ne = {
                                            x: e.x,
                                            y: e.y - t,
                                            fontSize: U,
                                            widthSum: te,
                                            metrics: W,
                                            scriptPos: Y,
                                            vertAlignMode: v,
                                            strike: H,
                                            doubleStrike: V,
                                            strikeColor: G,
                                            strikeType: !0 === H ? "single" : !0 === V ? "double" : "single",
                                            strikeLineWidth: ee,
                                            underline: J,
                                            underlineType: K,
                                            underlineColor: $ || "#000",
                                            underlineWidth: ee
                                        },
                                        re = new Z.a,
                                        ie = new Q.a;
                                    re.init(), ie.init(), ie.init(), re.process(ne), ie.process(ne), this.line.strikeInfos = re.getItems(), this.line.glyphGroupInfos = [new oe.a(null, {
                                        x: e.x
                                    })], this.line.underlineInfos = ie.getItems(this.line)
                                }
                                var ae = Object(O.b)(this.chpx._chpx.script_pos, v, W, a.top + l, a.left);
                                this.advancePosHandler(j._chpx.position, ae);
                                var se = ae.scriptPosX,
                                    le = ae.scriptPosY;
                                if ((!window.APP.data.doc.useCoreTypo || T.isMobile || window.APP.isWebMode()) && this.renderTabChars({
                                        top: le,
                                        left: se
                                    }), this.autonum.textPoss && this.autonum.renderText && o.fillTextPos) {
                                    var ce = this.autonum.textPoss,
                                        de = ce.length;
                                    if (u) {
                                        var he = "",
                                            ue = "",
                                            fe = "",
                                            ve = "",
                                            ge = "",
                                            pe = "";
                                        this.autonum.renderText.forEach((function(e, t) {
                                            var r = e.charCodeAt(0);
                                            n._isNonRenderChar(r) || (q.a.isRealAsia(r) || r >= 9312 && r < 9331 || 65077 === r || 65078 === r || r >= 65296 && r < 65306 ? (ve += -(le + W.measureDescent).toFixed(2) + " ", ge += (se + ce[t] + W.measureAscent).toFixed(2) + " ", pe += e) : (he += (se + ce[t]).toFixed(2) + " ", ue += le.toFixed(2) + " ", fe += e))
                                        })), fe.length && this.textNodeBuff.fillNormal(fe, he, ue, 1, 1, this.baseFont), pe.length && this.textNodeBuff.fillTranspose(pe, ve, ge, 1, 1, this.baseFont)
                                    } else {
                                        for (var me = se, ye = le.toFixed(2) + " ", be = "", we = "", xe = "", ke = 0; ke < de; ++ke) {
                                            var Se = this.autonum.renderText[ke];
                                            this._isNonRenderChar(Se.charCodeAt()) || (be += (me + ce[ke]).toFixed(2) + " ", we += ye, xe += Se)
                                        }
                                        this.autonum.isBullet ? o.fillTextPos(xe, be, we, this.baseFont) : this.textNodeBuff.fillNormal(xe, be, we, 1, 1, this.baseFont)
                                    }
                                } else o.fillText(this.text, se, le);
                                this._renderStrikeLine(a, l + t), this._renderUnderline(a, l + t)
                            }
                            s && o.restoreAlpha(), o.restoreStyle()
                        }
                    }, {
                        key: "renderTabChars",
                        value: function(e) {
                            if (this.autonum.followTabInfo && this.autonum.followTabInfo.leaderType !== M.e) {
                                var t = this.autonum.isBullet ? 0 : this.chpx.fontSize / 3,
                                    n = {
                                        originX: e.left + this.autonum.followTabInfo.start + t,
                                        originY: e.top,
                                        textBaseline: ""
                                    },
                                    r = {
                                        character_scale: this.chpx._chpx.character_scale,
                                        chpx: this.chpx,
                                        widthSum: this.autonum.followTabInfo.end - this.autonum.followTabInfo.start - t
                                    };
                                ! function(e, t, n, r, i) {
                                    W({
                                        leaderType: e,
                                        ctx: n,
                                        glyphGroupInfo: r,
                                        rawInfo: t,
                                        canvasUnit: i
                                    })
                                }(this.autonum.followTabInfo.leaderType, n, this.ctx, r, this.canvas)
                            }
                        }
                    }, {
                        key: "advancePosHandler",
                        value: function(e, t) {
                            if (e && 0 !== e) {
                                var n;
                                n = -Object(Y.j)(e), t.scriptPosY += n
                            }
                        }
                    }, {
                        key: "line_origin",
                        get: function() {
                            return this.autonum.line_origin
                        }
                    }, {
                        key: "line",
                        get: function() {
                            return this.autonum.line
                        }
                    }, {
                        key: "text",
                        get: function() {
                            return this.autonum.text
                        }
                    }, {
                        key: "jcOffset",
                        get: function() {
                            return this.autonum.jcOffset
                        }
                    }]), t
                }(p),
                ce = n("7c6b"),
                de = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, null, [{
                        key: "renderStrike",
                        value: function(e, t, n, r) {
                            var a = window.APP.data,
                                o = a.doc.inlineAnchors.rangeClass.collectRanges(0, a.doc.getTextSize()).find((function(e) {
                                    return e.shapeId === t
                                }));
                            if (o && a.doc.viewSettings.getRevisionsShowMarkup()) {
                                var s = a.doc.textStream.getPureTextStream().getChpx(o.pos);
                                if (s && s.prop && s.prop.revision && s.prop.revision.delete && Object(F.b)(i()({}, s.prop.revision.delete, {
                                        type: "delete"
                                    }))) {
                                    var l = s.prop.revision.delete.userID;
                                    e.save(), e.setLineWidth(2), e.strokeStyle = window.APP.data.selection.selCoop.getRevisionColor(l), e.beginPath(), e.moveTo(n.left, n.top), e.lineTo(n.right, n.bottom), e.stroke();
                                    var c = a.selection.selRevision.activeRevisionInfo.activeRevision,
                                        d = c && o.pos >= c.pos && o.pos <= c.pos + c.len,
                                        h = e.save();
                                    h.setAttribute("visibility", d ? "visible" : "hidden"), r.revisionSvgNodeManager.setShapeRevision(o, h), e.beginPath(), e.moveTo(n.right, n.top), e.lineTo(n.left, n.bottom), e.stroke(), e.restore(), e.restoreStrokeStyle(), e.setLineWidth(1), e.restore()
                                }
                            }
                        }
                    }, {
                        key: "update",
                        value: function(e, t) {
                            var n = t.selection.selRevision.activeRevisionInfo.activeRevision;
                            e.forEach((function(e) {
                                var t = e.shapeInfo,
                                    r = e.svgNode,
                                    i = n && t.pos >= n.pos && t.pos <= n.pos + n.len;
                                r.setAttribute("visibility", i ? "visible" : "hidden")
                            }))
                        }
                    }]), e
                }();
            var he = function(e) {
                    function t(e, n, r, i, a, s, l) {
                        o()(this, t);
                        var c = u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, n, l));
                        return c.data = r, c.glyphGroup = i, c.coor_pos2view = a.coor_pos2view, c.lineInfo = a, c.cell = s, c.viewPage = l.viewPage, c
                    }
                    return v()(t, e), l()(t, [{
                        key: "_doClip",
                        value: function(e) {
                            var t = this.shape;
                            if (!t.isPicture) return !1;
                            var n = this.shapeRect,
                                r = this.lineInfo.line,
                                i = (r.parent.textflow ? r.parent : r.parent.parent).textflow;
                            if (! function(e) {
                                    var t = e.papx.line_spacing;
                                    if (t && "exact" == t.rule || e.isSubLine || e.auto_num) return !0
                                }(r)) return !1;
                            if (!(i.isTransposeCoor ? n.width > this.lineInfo.lineHeight : n.height > this.lineInfo.lineHeight || r.isSubLine && n.width > r.rect.width)) return !1;
                            if (i.isTransposeCoor) {
                                var a = 0,
                                    o = i.corX,
                                    s = i.isReverseLine;
                                switch (o) {
                                    case "T2B":
                                        a = s ? r.rect.top - n.top : -r.rect.top - r.rect.height - (-n.top - n.width);
                                        break;
                                    case "B2T":
                                        a = r.rect.top - n.top
                                }
                                var l = t.innerBoundary;
                                l ? e.clipRect(a, l.top, this.lineInfo.lineHeight, l.height) : e.clipRect(a, t.rect.top, this.lineInfo.lineHeight, t.rect.height)
                            } else {
                                var c = r.isSubLine && r.isRightSideLimit() ? r.rect.width : n.width;
                                e.clipRect(0, r.rect.top - n.top, c, this.lineInfo.lineHeight)
                            }
                        }
                    }, {
                        key: "render",
                        value: function() {
                            if (this.shape && this.shape.renderInfo) {
                                if (!this.shape.renderInfo.needRerender) return;
                                var e = this.shape.renderInfo.svgNode;
                                try {
                                    e.parentNode.removeChild(e)
                                } catch (e) {}
                                this.shape.cleanRenderInfo()
                            }
                            var t = {
                                    shape: this.shape
                                },
                                n = this.shapeRect,
                                r = this.ctx,
                                i = this.getTextpage(),
                                a = i.textflow,
                                o = a.corX,
                                s = "T2B" == o || "B2T" == o,
                                l = Math.round(n.left),
                                c = Math.round(a.isReverseLine ? i.rect.width - n.top - n.width : n.top);
                            if (this.shape.renderInfo = {
                                    x: l,
                                    y: c,
                                    svgNode: r.save(),
                                    line: this.node,
                                    renderRect: _.a.initByRawRect(n)
                                }, r.translate(l, c), s && (r.save(), "T2B" == o ? (r.translate(Math.round(0), Math.round(n.width)), r.rotate(Math.PI / 180 * 270)) : "B2T" == o && (r.translate(Math.round(n.height), Math.round(0)), r.rotate(Math.PI / 180 * 90))), this._doClip(r), this.shape.renderScale) {
                                var d = this.shape.renderScale;
                                r.scale(d, d)
                            }
                            t.svgNode = r.save("shape_" + this.shape.shape_tree_type + "_" + this.shape.id), r.restore(), s && r.restore(), t.size = n.size, de.renderStrike(r, this.shape.id, {
                                left: 0,
                                top: 0,
                                right: s ? n.height : n.width,
                                bottom: s ? n.width : n.height
                            }, this.canvas), r.restore(), this.viewPage.renderEmbeds.push(t)
                        }
                    }, {
                        key: "shape",
                        get: function() {
                            return this.glyphGroup.shape
                        }
                    }, {
                        key: "shapeRect",
                        get: function() {
                            return this.glyphGroup.shape.rect
                        }
                    }], [{
                        key: "calcShapePos",
                        value: function(e, t) {
                            var n = p.getTextpage(t),
                                r = n.textflow,
                                i = e.rect;
                            return {
                                x: Math.round(i.left),
                                y: Math.round(r.isReverseLine ? n.rect.width - i.top - i.width : i.top)
                            }
                        }
                    }]), t
                }(p),
                ue = n("965c"),
                fe = n("76a7"),
                ve = n("7ed4"),
                ge = n("da08"),
                pe = function(e) {
                    function t() {
                        return o()(this, t), u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this))
                    }
                    return v()(t, e), l()(t, [{
                        key: "single_reset",
                        value: function(e, n, r, i, a) {
                            x()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "single_reset", this).call(this, e, n), this.node = a, this.data = i, this.converse_info = r
                        }
                    }, {
                        key: "render",
                        value: function() {
                            var e = this.emphasisType;
                            if (ue.c !== e) {
                                var t = this.converse_info,
                                    n = t.glyphGroupInfo,
                                    r = n.chpx.getPropVal("east_asia_language"),
                                    i = Object(ve.a)(r, e),
                                    a = i.renderAbove,
                                    o = i.renderText;
                                if (o) {
                                    var s = n.script_pos,
                                        l = t.glyphBuff,
                                        c = this.ctx,
                                        d = void 0,
                                        h = t.originY - n.metrics.ascent;
                                    d = a ? void 0 !== s && 0 !== s ? h : h + n.metrics.measureAscent + n.metrics.external - n.metrics.fontSize : void 0 !== s && 0 !== s ? h + n.metrics.height : h + n.metrics.measureAscent + n.metrics.external + n.metrics.fontSize / 5 + Object(ge.d)(35), d += t.yOffset;
                                    var u = t.originX,
                                        f = n.widths,
                                        v = 0,
                                        g = this.converse_info.color;
                                    void 0 === g && this.converse_info.baseFont && (g = this.converse_info.baseFont.fillStyle);
                                    var p = window.APP.fontServer,
                                        m = n.font,
                                        y = p.getFontName(m.fontFamily),
                                        b = m.fontSize,
                                        w = !1,
                                        x = 0,
                                        k = p.getFontActualPaintBoxRelativeCenterPos(o, y),
                                        S = p.getFontActualPaintBoxSize(o, y);
                                    if (window.APP.isEnableEmphasisMeasurer() && k && S) {
                                        var _ = b / fe.b;
                                        w = !0, x = k.x * _
                                    }
                                    if (c.fillTextPos) {
                                        for (var C = Array(f.length), P = Array(f.length), I = Array(f.length), R = n.beginOffset + t.textline.range.pos, M = R + f.length; R < M; ++R, ++v) {
                                            var T = l.getMi(R),
                                                N = T && T.realWidth ? T.realWidth : f[v];
                                            P[v] = u + N / 2 - x, I[v] = d, C[v] = o, u += f[v]
                                        }
                                        var E = c.fillTextPos(C, P, I, this.converse_info.baseFont);
                                        E && E.setAttribute("text-anchor", w ? "start" : "middle")
                                    } else {
                                        c.textAlign = "center", c.fillStyle = "" + g;
                                        for (var L = n.beginOffset + t.textline.range.pos, O = L + f.length; L < O; ++L) {
                                            var A = l.getMi(L),
                                                B = A && A.realWidth ? A.realWidth : f[v];
                                            c.fillText(o, u + B / 2 - x, d), u += f[v++]
                                        }
                                        c.textAlign = "start"
                                    }
                                }
                            }
                        }
                    }, {
                        key: "emphasisType",
                        get: function() {
                            return this.converse_info.glyphGroupInfo.emphasis_type
                        }
                    }]), t
                }(p);
            ce.a.buildInstance(pe);
            var me = n("24d5"),
                ye = n("31d6"),
                be = n("a91c"),
                we = n.n(be),
                xe = n("7f48"),
                ke = n.n(xe),
                Se = n("0861"),
                _e = n.n(Se),
                Ce = function() {
                    function e(t, n, r, i, a, s, l) {
                        o()(this, e), this.ctx = t, this.textLine = a, this.glyphGroupInfo = n, this.charPos = r, this.charCode = i, this.docNormalCharMeasurer = new E.a, this.breakRenderWidth = l || 0, this.yOffset = s
                    }
                    return l()(e, [{
                        key: "render",
                        value: function() {
                            return this._render()
                        }
                    }, {
                        key: "_render",
                        value: function() {
                            if (window.APP.isReadOnly() || window.APP.isWebMode()) return 0;
                            if (window.APP.isMobileMode()) {
                                var e = this.glyphGroupInfo.revision || {};
                                if (!window.APP.isCardMode && !window.APP.isEditMode && !(e.insert || e.format || e.delete)) return 0
                            }
                            if (this.glyphGroupInfo.isRevisionHidden()) return 0;
                            var t = this.textLine.rect,
                                n = Object(A.a)(this.textLine, this.glyphGroupInfo),
                                r = this.textLine.baseline,
                                i = n.y,
                                a = void 0,
                                o = n.x;
                            if (this.charCode === V.n && this.textLine.isPageBrokenParaMark) a = 192;
                            else if (this.glyphGroupInfo.isLayoutRTL ? (a = (o -= this.breakRenderWidth) - t.left, o = t.left) : (o += this.breakRenderWidth, a = t.right - o), a = Math.max(0, a), Math.round(o) >= Math.round(t.right)) {
                                var s = this.textLine.viewPage;
                                a = (s.outer_rect.width - s.inner_rect.width) / 2
                            }
                            if (!1 === window.APP.data.doc.viewSettings.isShowParaMarks()) return a;
                            var l = this._getNoticeText(),
                                c = i + r + this.yOffset;
                            this.ctx.save(), this.ctx.fontFace = {
                                fontSize: "12",
                                fontFamily: "serif"
                            };
                            var d = this.docNormalCharMeasurer.getCharManorWithMeasure(l, {
                                fontFamily: "serif",
                                fontSize: 12
                            }).width;
                            return this.ctx.beginPath(), this.ctx.lineWidth = 1, this.ctx.setLineDash && this.ctx.setLineDash([1, 2]), this.ctx.moveTo(o, c), a > d + 10 && (this.ctx.lineTo(o + a / 2 - d / 2, c), this.ctx.moveTo(o + a / 2 + d / 2, c)), this.ctx.lineTo(o + a, c), this.ctx.strokeStyle = "#000000", this.ctx.stroke(), a > d + 10 && (this.ctx.fillStyle = "#000000", this.ctx.fillText(l, o + a / 2 - d / 2, c)), this.ctx.restore(), a
                        }
                    }, {
                        key: "_getNoticeText",
                        value: function() {
                            var e = "",
                                t = this.charCode,
                                n = this.charPos;
                            switch (t) {
                                case V.p:
                                    var r = window.APP.data.doc.sections.getSection(n + 1).data.private.props.markType;
                                    e = _i18n("", "Section Break", "evebe1"), e += r === me.a ? "(" + _i18n("", "Continuous", "ffo60b") + ")" : r === me.c ? "(" + _i18n("", "Next Column", "en6lcq") + ")" : r === me.d || void 0 === r ? "(" + _i18n("", "Next Page", "g8zroc") + ")" : r === me.b ? "(" + _i18n("", "Even Page", "f02g2q") + ")" : r === me.e ? "(" + _i18n("", "Odd Page", "49ouix") + ")" : "";
                                    break;
                                case V.l:
                                    e = _i18n("", "Column Break", "9z8gpa");
                                    break;
                                case V.n:
                                    e = _i18n("", "Page Break", "axy6uo")
                            }
                            return e
                        }
                    }], [{
                        key: "renderLineBreak",
                        value: function(e, t, n, r, i, a, o) {
                            if (window.APP.isWebMode()) return 0;
                            if (Object(ye.b)() || o.isHidden || !e.isVisible()) return 0;
                            var s = a === V.m,
                                l = window.APP.workspace.config.zoom,
                                c = l && l >= 1 ? 1 / l : 1,
                                d = t.originX,
                                h = t.originY + t.baseline + r - 8;
                            e.isLayoutRTL !== o.papx.bidi && o.papx.bidi && (d = o.endPos), o.papx.bidi ? d -= i + 8 : d += i, n.save("lineBreak"), n.translate(.5, .5), n.scale(c), n.__currentGroup.setAttribute("transform-origin", d + "px " + h + "px");
                            var u = void 0;
                            return u = s ? this.getLineBreakSoftImage() : o.papx.bidi ? this.getLineBreakImageBidi() : this.getLineBreakImage(), n.textAlign = "start", n.drawImage(u, d, h), n.restore(), 8
                        }
                    }, {
                        key: "getLineBreakSoftImage",
                        value: function() {
                            if (!this.lineBreakSoftImage) {
                                var e = we.a;
                                this.lineBreakSoftImage = new Image, this.lineBreakSoftImage.src = e, this.lineBreakSoftImage.width = 8, this.lineBreakSoftImage.height = 8
                            }
                            return this.lineBreakSoftImage
                        }
                    }, {
                        key: "getLineBreakImage",
                        value: function() {
                            if (!this.lineBreakImage) {
                                var e = ke.a;
                                this.lineBreakImage = new Image, this.lineBreakImage.src = e, this.lineBreakImage.width = 12, this.lineBreakImage.height = 12
                            }
                            return this.lineBreakImage
                        }
                    }, {
                        key: "getLineBreakImageBidi",
                        value: function() {
                            if (!this.lineBreakImageBidi) {
                                var e = _e.a;
                                this.lineBreakImageBidi = new Image, this.lineBreakImageBidi.src = e, this.lineBreakImageBidi.width = 12, this.lineBreakImageBidi.height = 12
                            }
                            return this.lineBreakImageBidi
                        }
                    }, {
                        key: "resizeLineBreak",
                        value: function(e) {
                            if (e)
                                for (var t = B.a.getZoom(), n = t && t >= 1 ? 1 / t : 1, r = "translate(0.5,0.5) scale(" + n + ", " + n + ")", i = e.__currentElement.querySelectorAll('[id="lineBreak"]'), a = 0; a < i.length; a++) i[a].setAttribute("transform", r)
                        }
                    }]), e
                }(),
                Pe = n("10a9"),
                Ie = n.n(Pe),
                Re = null,
                Me = function() {
                    function e(t, n) {
                        var r = n.glyphGroupInfo,
                            i = n.charPos,
                            a = n.charCode,
                            s = n.textLine,
                            l = n.yOffset,
                            c = n.realWidth,
                            d = n.origin;
                        o()(this, e), this.ctx = t, this.textLine = s, this.glyphGroupInfo = r, this.charPos = i, this.charCode = a, this.yOffset = l, this.realWidth = c, this.origin = d
                    }
                    return l()(e, [{
                        key: "render",
                        value: function() {
                            this._render()
                        }
                    }, {
                        key: "_render",
                        value: function() {
                            if (window.APP.isWebMode()) return !1;
                            if (this.textLine.isHidden || !this.glyphGroupInfo.isVisible()) return !1;
                            var e = this.realWidth,
                                t = Object(ge.d)(this.glyphGroupInfo.font_size_normal),
                                n = parseInt(this.glyphGroupInfo.font.fontSize, 10),
                                r = 0,
                                i = 0,
                                a = 0,
                                o = 0,
                                s = window.APP.fontServer.measureFlow(this.glyphGroupInfo.font);
                            if (s) {
                                var l = s.fontMeasure,
                                    c = l.nEMSize,
                                    d = l.nAscent,
                                    h = l.nDescent,
                                    u = l.nHeight;
                                o = n * l.nDescentPading / c, i = (a = n * u / c) - (r = n * d / c) - n * h / c
                            } else {
                                var f = 0 !== t && 0 !== n ? n / t : 1;
                                r = this.glyphGroupInfo.metrics.measureAscent * f, this.glyphGroupInfo.metrics.measureDescent * f, i = this.glyphGroupInfo.metrics.external * f, a = this.glyphGroupInfo.metrics.height * f, o = (this.textLine.rect.height - this.textLine.baseline - this.glyphGroupInfo.metrics.descent) * f
                            }
                            var v = this.origin.x,
                                g = this.origin.y + this.textLine.baseline + this.yOffset;
                            if (this.glyphGroupInfo.chpx && this.glyphGroupInfo.chpx.script_pos < 0 ? g = this._calcSubScriptSpaceYPos(g, this.glyphGroupInfo.metrics.descent, a, o) : g -= this.glyphGroupInfo.metrics.ascent, q.a.isNormalSpace(this.charCode)) {
                                var p = this.getNormalImageInfo(),
                                    m = a + o,
                                    y = .15 * m / 2,
                                    b = y * this.glyphGroupInfo.character_scale / 100 / 2,
                                    w = y / 2,
                                    x = Math.round(12 * b),
                                    k = Math.round(12 * w);
                                p.width = x || 1, p.height = k || 1, this.ctx.save("normalSpace"), v += this.realWidth / 2 - p.width / 2, g += m / 2 - p.height / 2, this.ctx.drawImage(p, v, g), this.ctx.restore()
                            } else if (q.a.isFullWidthSpace(this.charCode)) {
                                var S = e - 4,
                                    _ = r,
                                    C = !0;
                                this.glyphGroupInfo.chpx.script_pos && (C = !1), v += 2, g += i, C && (g += i / 2), this.ctx.save("fullWidthSpace"), this.ctx.beginPath();
                                this.ctx.moveTo(v + 1.5, g), this.ctx.lineTo(v + S - 1.5, g), this.ctx.arcTo(1.5, 1.5, 0, 0, 1, v + S, g + 1.5), this.ctx.lineTo(v + S, g + _ - 1.5), this.ctx.arcTo(1.5, 1.5, 0, 0, 1, v + S - 1.5, g + _), this.ctx.lineTo(v + 1.5, g + _), this.ctx.arcTo(1.5, 1.5, 0, 0, 1, v, g + _ - 1.5), this.ctx.lineTo(v, g + 1.5), this.ctx.arcTo(1.5, 1.5, 0, 0, 1, v + 1.5, g), this.ctx.strokeStyle = "#CCCCCC", this.ctx.lineJoin = "round", this.ctx.stroke(), this.ctx.closePath(), this.ctx.restore()
                            }
                        }
                    }, {
                        key: "_calcSubScriptSpaceYPos",
                        value: function(e, t, n) {
                            var r = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : 0;
                            return e + t - n - r
                        }
                    }, {
                        key: "getNormalImageInfo",
                        value: function() {
                            if (!Re) {
                                var e = Ie.a;
                                (Re = new Image).src = e
                            }
                            return Re
                        }
                    }]), e
                }(),
                Te = n("018a"),
                Ne = n("0d4b"),
                Ee = n("e5cc"),
                Le = n("c438"),
                Oe = {
                    "仿宋_GB2312": "仿宋"
                },
                Ae = "仿宋_GB2312",
                Be = function(e) {
                    if (e && e.fontFamily && window.APP && window.APP.fontServer && window.APP.fontServer.docFontDraw && window.APP.fontServer.docFontDraw.isFontAlreadyInSystem && Oe[e.fontFamily] && window.APP.fontServer.docFontDraw.isFontAlreadyInSystem(Oe[e.fontFamily])) {
                        if (e.fontFamily === Ae && !window.__CONFIG__.wps.forceReplaceSimSunGB2312) return e;
                        e.fontFamily = Oe[e.fontFamily]
                    }
                    return e
                },
                Fe = n("bd09"),
                De = "📄";

            function je(e) {
                return e === De
            }
            var We = function() {
                    function e() {
                        o()(this, e), this.init()
                    }
                    return l()(e, [{
                        key: "init",
                        value: function() {
                            this.size = 1, this.weight = null, this.style = null, this.fill = null, this.family = null, this.attrs = {}, this.xScale = 1, this.yScale = 1, this._stateStack = []
                        }
                    }, {
                        key: "reset",
                        value: function() {
                            this.init()
                        }
                    }, {
                        key: "save",
                        value: function() {
                            this._stateStack.push({
                                size: this.size,
                                weight: this.weight,
                                style: this.style,
                                fill: this.fill,
                                family: this.family,
                                attrs: this.attrs,
                                xScale: this.xScale,
                                yScale: this.yScale
                            })
                        }
                    }, {
                        key: "restore",
                        value: function() {
                            if (this._stateStack.length) {
                                var e = this._stateStack.pop();
                                this.size = e.size, this.weight = e.weight, this.style = e.style, this.fill = e.fill, this.family = e.family, this.attrs = e.attrs, this.xScale = e.xScale, this.yScale = e.yScale
                            }
                        }
                    }, {
                        key: "setFont",
                        value: function(e) {
                            var t = e.size,
                                n = e.weight,
                                r = e.style,
                                i = e.family,
                                a = e.fill;
                            t && (this.size = parseFloat(t)), n && (this.weight = n), r && (this.style = r), i && (this.family = i), a && (this.fill = a)
                        }
                    }, {
                        key: "setAttrs",
                        value: function(e) {
                            this.attrs = e || {}
                        }
                    }, {
                        key: "setScale",
                        value: function(e, t) {
                            this.xScale = parseFloat(e) || 1, this.yScale = parseFloat(t) || 1
                        }
                    }, {
                        key: "fillTextPos",
                        value: function(e, t, n, r) {
                            var i = arguments.length > 4 && void 0 !== arguments[4] ? arguments[4] : null;
                            return e.fillTextPos(t, n, r, i)
                        }
                    }, {
                        key: "drawText",
                        value: function(e, t, n, r) {
                            return this.doDrawText(e, t, n, r, this.attrs)
                        }
                    }, {
                        key: "doDrawText",
                        value: function(e, t, n, r, i) {
                            return e.commitTextBuff({
                                horzScale: this.xScale,
                                vertScale: this.yScale,
                                text: t,
                                x: n,
                                y: r,
                                attrs: i
                            })
                        }
                    }], [{
                        key: "isSupported",
                        value: function(e) {
                            return !0
                        }
                    }]), e
                }(),
                ze = ["仿宋_GB2312", "FangSong_GB2312"],
                Ue = function(e) {
                    function t() {
                        return o()(this, t), u()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                    }
                    return v()(t, e), l()(t, [{
                        key: "fillTextPos",
                        value: function(e, t, n, r) {
                            var i = arguments.length > 4 && void 0 !== arguments[4] ? arguments[4] : null;
                            if (t && t.length) {
                                var a = this.weight || i.weight,
                                    o = this.size || i.size,
                                    s = this._calcFixInfo(o, devicePixelRatio);
                                if ("bold" !== a || !s) return e.fillTextPos(t, n, r, i);
                                var l = "",
                                    c = [],
                                    d = [];
                                if (l = t instanceof Array ? t.join("") : t, n instanceof Array ? c = n : "string" == typeof n ? n.split(" ").forEach((function(e) {
                                        e.length && c.push(parseFloat(e))
                                    })) : c.push(n), r instanceof Array ? d = r : "string" == typeof r ? r.split(" ").forEach((function(e) {
                                        e.length && d.push(parseFloat(e))
                                    })) : d.push(r), s.round) {
                                    var h = window.APP.workspace.getScaleValue() || 1,
                                        u = function(e) {
                                            var t = e * h;
                                            return (t = Math.round(t)) / h
                                        };
                                    c.forEach((function(e, t) {
                                        c[t] = u(e)
                                    }))
                                }
                                var f = [].concat(c),
                                    v = [].concat(d),
                                    g = l;
                                if (s.x1) {
                                    var p = [];
                                    c.forEach((function(e) {
                                        p.push(e + s.x1)
                                    })), f = f.concat(p), v = v.concat(d), g += l
                                }
                                if (s.x2) {
                                    var m = [];
                                    c.forEach((function(e) {
                                        m.push(e + s.x2)
                                    })), f = f.concat(m), v = v.concat(d), g += l
                                }
                                if (s.y1) {
                                    var y = [];
                                    d.forEach((function(e) {
                                        y.push(e + s.y1)
                                    })), f = f.concat(c), v = v.concat(y), g += l
                                }
                                var b = e.fontFace.fontWeight;
                                e.fontFace.fontWeight = "normal";
                                var w = e.fillTextPos(g, f, v, i);
                                return e.fontFace.fontWeight = b, w
                            }
                        }
                    }, {
                        key: "drawText",
                        value: function(e, t, n, r) {
                            if (!t || !t.length) return !1;
                            var i = this._getDrawer();
                            if (!i) return console.warn("[font render]: not supported!"), void this._drawNormal(e, t, n, r);
                            i.bind(this)(e, t, n, r)
                        }
                    }, {
                        key: "_getDrawer",
                        value: function() {
                            return ze.includes(this.family) ? "bold" == this.weight && "italic" == this.style ? this._drawBoldItalic : "bold" == this.weight ? this._drawBold : this._drawNormal : null
                        }
                    }, {
                        key: "_drawNormal",
                        value: function(e, t, n, r, a) {
                            var o = i()({}, this.attrs);
                            return a && Object.assign(o, a), e.commitTextBuff({
                                horzScale: this.xScale,
                                vertScale: this.yScale,
                                text: t,
                                x: n,
                                y: r,
                                attrs: o
                            })
                        }
                    }, {
                        key: "_drawBold",
                        value: function(e, t, n, r) {
                            var i = this.size,
                                a = this._calcFixInfo(i);
                            if (a) {
                                var o = n.join(""),
                                    s = r.join("");
                                if (a.round) {
                                    var l = "";
                                    o.split(" ").forEach((function(e) {
                                        e.length && (l += function(e) {
                                            var t = 1 * e;
                                            return (t = Math.round(t)) / 1
                                        }(parseFloat(e)) + " ")
                                    })), o = l
                                }
                                var c = {
                                    "font-weight": "normal"
                                };
                                if (this._drawNormal(e, t, [o], [s], c), a.y1) {
                                    var d = "";
                                    s.split(" ").forEach((function(e) {
                                        e.length && (d += parseFloat(e) + a.y1 + " ")
                                    })), this._drawNormal(e, t, [o], [d], c)
                                }
                                if (a.x1) {
                                    var h = "";
                                    o.split(" ").forEach((function(e) {
                                        e.length && (h += parseFloat(e) + a.x1 + " ")
                                    })), this._drawNormal(e, t, [h], [s], c)
                                }
                                if (a.x2) {
                                    var u = "";
                                    o.split(" ").forEach((function(e) {
                                        e.length && (u += parseFloat(e) + a.x2 + " ")
                                    })), this._drawNormal(e, t, [u], [s], c)
                                }
                            } else this._drawNormal(e, t, n, r)
                        }
                    }, {
                        key: "_drawBoldItalic",
                        value: function(e, t, n, r) {
                            this._drawBold(e, t, n, r)
                        }
                    }, {
                        key: "_calcFixInfo",
                        value: function(e) {
                            if (e <= 15) return null;
                            var t = .02 * e,
                                n = 1 * t,
                                r = 0,
                                i = 0,
                                a = 0,
                                o = !1;
                            return n >= 1 ? (r = Math.max(1, 1), i = 1) : n >= .56 ? (r = Math.max(1, t), i = t) : (o = !0, a = (r = 1) / 2), {
                                x1: r,
                                x2: a,
                                y1: i,
                                y2: 0,
                                round: o
                            }
                        }
                    }], [{
                        key: "isSupported",
                        value: function(e) {
                            return !!T.isWindows && (!(!e || !e.family) && ze.includes(e.family))
                        }
                    }]), t
                }(We),
                Ge = window.__CONFIG__.wps.font.boldOptimizeFontList || [],
                He = function() {
                    window.APP.workspace.canvasHandler.forceRefreshOnResize = !0
                },
                Ve = function(e) {
                    function t() {
                        return o()(this, t), u()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                    }
                    return v()(t, e), l()(t, [{
                        key: "fillTextPos",
                        value: function(e, n, r, a) {
                            var o = arguments.length > 4 && void 0 !== arguments[4] ? arguments[4] : null;
                            if (n && n.length) {
                                var s = this.weight || o && o.weight;
                                if ("bold" != s) return x()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "fillTextPos", this).call(this, e, n, r, a, o);
                                var l = this.size || o && o.size || 1,
                                    c = this._calcStrokeWidth(l);
                                if (c > 0) {
                                    var d = i()({}, this.attrs);
                                    d["font-weight"] = "normal", d.stroke = this.fill, d["stroke-width"] = c, d["custom-stroke-bold"] = !0;
                                    var h = o ? i()({}, o) : {};
                                    return h.attrs && (d = Object.assign(i()({}, h.attrs), d)), h.attrs = d, x()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "fillTextPos", this).call(this, e, n, r, a, h)
                                }
                                return x()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "fillTextPos", this).call(this, e, n, r, a, o)
                            }
                        }
                    }, {
                        key: "drawText",
                        value: function(e, n, r, i) {
                            return !(!n || !n.length) && ("bold" == this.weight && "italic" == this.style ? (He(), this._drawBoldItalic(e, n, r, i)) : "bold" == this.weight ? (He(), this._drawBold(e, n, r, i)) : x()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "drawText", this).call(this, e, n, r, i))
                        }
                    }, {
                        key: "_drawBoldItalic",
                        value: function(e, t, n, r) {
                            this._drawBold(e, t, n, r)
                        }
                    }, {
                        key: "_drawBold",
                        value: function(e, t, n, r) {
                            this._drawBold_Stroke(e, t, n, r)
                        }
                    }, {
                        key: "_drawBold_Stroke",
                        value: function(e, n, r, a) {
                            var o = this._calcStrokeWidth(this.size);
                            if (o > 0) {
                                var s = i()({}, this.attrs);
                                s["font-weight"] = "normal", s.stroke = this.fill, s["stroke-width"] = o, s["custom-stroke-bold"] = !0, x()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "doDrawText", this).call(this, e, n, r, a, s)
                            } else x()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "doDrawText", this).call(this, e, n, r, a, this.attrs)
                        }
                    }, {
                        key: "_calcStrokeWidth",
                        value: function(e) {
                            for (var t = window.APP.workspace.getScaleValue() || 1, n = e * t, r = (.5 / t).toFixed(2), i = [{
                                    size: 0,
                                    width: 0
                                }, {
                                    size: 20,
                                    width: (.4 * n / 20).toFixed(2),
                                    max: (1 / t).toFixed(2),
                                    min: r
                                }, {
                                    size: 48,
                                    width: (1.2 * n / 48).toFixed(2),
                                    max: (2 / t).toFixed(2),
                                    min: r
                                }, {
                                    size: 128,
                                    width: (1.5 * n / 128).toFixed(2),
                                    max: (4 / t).toFixed(2),
                                    min: r
                                }], a = 0, o = i.length - 1; o >= 0; o--)
                                if (i[o].size < Math.round(n)) {
                                    (a = i[o].width) && (a = Math.max(a, i[o].min), a = Math.min(a, i[o].max));
                                    break
                                } return a
                        }
                    }, {
                        key: "_drawBold_Overlay",
                        value: function(e, n, r, a) {
                            var o = this,
                                s = function(e, t) {
                                    return t ? e.map((function(e) {
                                        return e.split(" ").map((function(e) {
                                            return e.length ? parseFloat(e) + t : " "
                                        })).join(" ")
                                    })) : e
                                },
                                l = this._calcOffsets();
                            if (l && l.length) {
                                var c = i()({}, this.attrs);
                                c["font-weight"] = "normal", l.forEach((function(i) {
                                    x()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "doDrawText", o).call(o, e, n, s(r, i[0]), s(a, i[1]), c)
                                }))
                            } else x()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "doDrawText", this).call(this, e, n, r, a, this.attrs)
                        }
                    }, {
                        key: "_calcOffsets",
                        value: function() {
                            var e = window.APP.workspace.getScaleValue() || 1,
                                t = this.size * e,
                                n = t * (1 / 36),
                                r = [{
                                    level: 0,
                                    offsets: []
                                }, {
                                    level: .5,
                                    offsets: [
                                        [0, 0],
                                        [n, 0]
                                    ]
                                }, {
                                    level: 1,
                                    offsets: [
                                        [-n / 2, 0],
                                        [n / 2, 0],
                                        [0, t * (1 / 24)]
                                    ]
                                }];
                            return function(e) {
                                for (var t = r.length - 1; t >= 0; t--)
                                    if (r[t].level < e) return r[t].offsets;
                                return null
                            }(this.size * (1 / 36))
                        }
                    }], [{
                        key: "isSupported",
                        value: function(e) {
                            return !!T.isWindows && (!(!e || !e.family) && Ge.includes(e.family))
                        }
                    }]), t
                }(We);

            function Xe(e) {
                var t = null;
                return function() {
                    for (var n = arguments.length, r = Array(n), i = 0; i < n; i++) r[i] = arguments[i];
                    return t || (t = new(Function.prototype.bind.apply(e, [null].concat(r)))), t
                }
            }
            var qe = [{
                    type: Ve,
                    creator: Xe(Ve)
                }, {
                    type: Ue,
                    creator: Xe(Ue)
                }],
                Ye = function(e) {
                    if (!window.APP.fontServer.docFontDraw.isFontAlreadyInSystem(e.family)) return null;
                    var t = qe.find((function(t) {
                        return t.type.isSupported(e)
                    }));
                    return t ? t.creator() : null
                },
                Ze = function() {
                    function e(t) {
                        o()(this, e), this.ctx = t
                    }
                    return l()(e, [{
                        key: "commitTextBuff",
                        value: function(e) {
                            var t = this.ctx,
                                n = e.baseFont || {},
                                r = e.attrs || {},
                                i = {
                                    size: r["font-size"] || n.size,
                                    style: r["font-style"] || n.style,
                                    weight: r["font-weight"] || n.weight,
                                    family: r["font-family"] || n.family,
                                    fill: r.fill || n.fillStyle
                                },
                                a = Ye(i);
                            a ? (a.save(), a.setFont(i), a.setScale(e.horzScale, e.vertScale), a.setAttrs(e.attrs), a.drawText(t, e.text, e.x, e.y), e.attrs = null, e.text = null, a.restore()) : t.commitTextBuff(e)
                        }
                    }, {
                        key: "fillTextPos",
                        value: function(e, t, n) {
                            var r = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : {},
                                i = this.ctx,
                                a = Ye({
                                    family: i.fontFace.fontFamily
                                }),
                                o = null;
                            if (a) {
                                a.save();
                                var s = {
                                    size: i.fontFace.fontSize || r.size,
                                    weight: i.fontFace.fontWeight || r.weight,
                                    family: i.fontFace.fontFamily || r.family,
                                    style: i.fontFace.fontStyle || r.style,
                                    fill: i.fillStyle || r.fillStyle
                                };
                                a.setFont(s), o = a.fillTextPos(i, e, t, n, r), a.restore()
                            } else o = i.fillTextPos(e, t, n, r);
                            return o
                        }
                    }]), e
                }();

            function Qe(e) {
                return e._fontDecorator || (e._fontDecorator = new Ze(e)), e._fontDecorator
            }
            var Je = n("03af"),
                Ke = void 0;

            function $e(e, t) {
                var n = e;
                return (t.small_caps || t.caps) && q.a.isLowerAlpha(n.codePointAt(0)) && (n = q.a.toUpperAlpha(n)), q.a.dealReplaceSpecChar(n)
            }

            function et(e, t) {
                return q.a.dealReplaceSpecChar(e)
            }
            var tt = void 0,
                nt = function(e) {
                    function t() {
                        return o()(this, t), u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this))
                    }
                    return v()(t, e), l()(t, [{
                        key: "single_reset",
                        value: function(e, n, r, i, a, o, s, l, c, d, h) {
                            x()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "single_reset", this).call(this, e, n), this.isMobile = window.APP.isMobileMode() || window.APP.isWebMode(), this.iGetCtx = c, this.textCtx = c.getCtx("main-content"), this.node = o, this.data = r, this.lineInfo = i, this.textflow = a, this.glyphBuff = r.glyphpool.glyphBuff, this.textline = o, this.typoContext = l, this.yOffset = h;
                            var u = !!a && a.isTransposeCoor,
                                f = o.papx;
                            this.vertAlignMode = Object(X.a)(f, u), c.getCtx("main-content").textAlign = "left", this.baseFont = s, this.breakRenderWidth = 0, Ke || ((Ke = [])[V.e] = !0, Ke[V.f] = !0, Ke[V.m] = !0, Ke[V.o] = !0, Ke[V.k] = !0, Ke[V.D] = !0), tt = window.APP.data.doc.useCoreMeasure ? $e : et, this.textNodeBuff = d, this.textLineRangePos = o.range.pos
                        }
                    }, {
                        key: "getOrigin",
                        value: function(e) {
                            return {
                                x: e.x,
                                y: this.isReverseLine ? this.getTextpage().rect.width - e.y - this.textline.rect.height : e.y,
                                baseline: this.lineInfo.baseline
                            }
                        }
                    }, {
                        key: "isNonRenderChar",
                        value: function(e, t, n) {
                            if (e.isCharBox()) return !0;
                            if (e.oMath) return !1;
                            var r = window.APP.data.doc.viewSettings.isShowParaMarks() && !n;
                            return !(!T.isMobile && q.a.isLineBreak(t)) && (!(r && !T.isMobile || !q.a.isSpace(t) && 8194 !== t) || (!e.isVisible() || Ke[t] || e.isDocumentFieldHidden))
                        }
                    }, {
                        key: "render",
                        value: function(e, t, n, r) {
                            var a = this,
                                o = this._getGlyphBuff(e),
                                s = this._getGroupInfoPos(e),
                                l = o.getCharCode(s),
                                c = 4 === window.APP.data.doc.getSubDocType(s);
                            if (!this.isNonRenderChar(e, l, c)) {
                                var d = this.textCtx,
                                    h = this.getOrigin(e),
                                    u = e.script_pos,
                                    f = e.advance_pos;
                                if (e.oMath) {
                                    d.save("oMath");
                                    var v = e.oMath;
                                    d.translate(h.x, h.y + h.baseline - v.baseline + this.yOffset), v.render(d), d.restore();
                                    var g = v.getEmbeds();
                                    g && g.forEach((function(e) {
                                        new he(a.canvas, a.iGetCtx.getCtx("embed"), a.data, {
                                            shape: e.data.shape
                                        }, a.lineInfo, a.cell, a.textline).render()
                                    }))
                                } else {
                                    if (e.isSpace()) {
                                        var p = o.getMi(s).realWidth;
                                        return new Me(d, {
                                            glyphGroupInfo: e,
                                            charPos: s,
                                            charCode: l,
                                            textLine: this.textline,
                                            yOffset: this.yOffset,
                                            realWidth: p,
                                            origin: h
                                        }).render()
                                    }
                                    if (e.isTab()) {
                                        var m = this.scriptPosHandler(u, h.x, h.y + h.baseline + this.yOffset, h, e.metrics, !1);
                                        return j(this.canvas, d, e, m, this.textline, this.baseFont)
                                    }
                                    if (q.a.isPageBreak(l)) {
                                        var y = new Ce(d, e, s, l, this.textline, this.yOffset, this.breakRenderWidth);
                                        this.breakRenderWidth += y.render()
                                    } else if (q.a.isLineBreak(l)) {
                                        if (window.__CONFIG__.wps.isHideParaMark || !1 === window.APP.data.doc.viewSettings.isShowParaMarks()) return;
                                        if (c) return;
                                        var b = this.scriptPosHandler(u, h.x, h.y, h, e.metrics, !1),
                                            w = Ce.renderLineBreak(e, b, d, this.yOffset, this.breakRenderWidth, l, this.textline);
                                        this.breakRenderWidth += w
                                    } else {
                                        d.fontFace = Be(e.font);
                                        var x = e.zone.parent;
                                        if (x.inEqZone && x.phoneticFont) {
                                            var k = e.font;
                                            x.phoneticFont.fontFamily && (k.fontFamily = x.phoneticFont.fontFamily), k.fontSize = x.phoneticFont.fontSize, d.fontFace = Be(k)
                                        }
                                        if (e.isEmbedDrawing()) {
                                            if (!e.shape) return;
                                            new he(this.canvas, this.iGetCtx.getCtx("embed"), this.data, e, this.lineInfo, this.cell, this.textline).render()
                                        } else {
                                            var S = void 0;
                                            if ((e.isRealAsia || e.isHFWidthForms || e.isTransposeShared) && "TRANSPOSE" === this.chardirect) {
                                                d.textBaseline = Te.a;
                                                var _ = e.metrics.measureAscent + e.metrics.measureDescent,
                                                    C = void 0;
                                                C = "top" === this.vertAlignMode ? -(h.y + h.baseline + _) : "middle" === this.vertAlignMode ? -(h.y + h.baseline + _ / 2) : "bottom" === this.vertAlignMode ? -(h.y + h.baseline) : -(h.y + h.baseline + e.metrics.measureDescent);
                                                var P = h.x + e.metrics.measureAscent * (void 0 !== u && 0 !== u ? .6 : 1),
                                                    I = this.scriptPosHandler(u, C, P, h, e.metrics, !0);
                                                I.textBaseline = Te.a;
                                                var R = I;
                                                this.renderCharacter(R, e, u, !0, t, n, s, r)
                                            } else if (e.isTransposePunch && "TRANSPOSE" === this.chardirect) {
                                                d.textBaseline = Te.a;
                                                var M = void 0;
                                                M = "top" === this.vertAlignMode ? -(h.y + h.baseline + e.mi.minWidth) : "middle" === this.vertAlignMode ? -(h.y + h.baseline - (e.metrics.measureAscent + e.metrics.measureDescent) / 2 + e.mi.minWidth) : "bottom" === this.vertAlignMode ? -(h.y + h.baseline - (e.metrics.measureAscent + e.metrics.measureDescent) + e.mi.minWidth) : -(h.y + h.baseline - e.metrics.measureAscent + e.mi.minWidth);
                                                var T = h.x + e.minHeight,
                                                    N = this.scriptPosHandler(u, M, T, h, e.metrics, !0);
                                                N.textBaseline = Te.a;
                                                var E = N;
                                                this.renderCharacter(E, e, u, !0, t, n, s, r)
                                            } else {
                                                var L = h.x,
                                                    O = h.y + h.baseline,
                                                    A = this.scriptPosHandler(u, L, O, h, e.metrics, !1);
                                                this.advancePosHandler(f, A);
                                                var B = A;
                                                this.renderCharacter(B, e, u, !1, t, n, s, r), S = B
                                            }
                                            if (e.emphasis_type) {
                                                var F = e.character_scale,
                                                    D = F ? F / 100 : 1;
                                                if (!S) {
                                                    var W = h.x,
                                                        z = h.y + h.baseline;
                                                    S = this.scriptPosHandler(u, W, z, h, e.metrics, !1)
                                                }
                                                this.renderEmphasis(i()({}, S, {
                                                    glyphBuff: o,
                                                    glyphGroupInfo: e,
                                                    horzScale: D,
                                                    textline: this.textline,
                                                    baseFont: this.baseFont,
                                                    textPage: this.getTextpage(),
                                                    yOffset: this.yOffset
                                                }))
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }, {
                        key: "scriptPosHandler",
                        value: function(e, t, n, r, i, a) {
                            var o = this.vertAlignMode,
                                s = Object(O.b)(e, o, i, n, t, a);
                            return {
                                originX: s.scriptPosX,
                                originY: s.scriptPosY,
                                baseline: r.baseline,
                                textBaseline: o
                            }
                        }
                    }, {
                        key: "advancePosHandler",
                        value: function(e, t) {
                            var n = 0;
                            e && 0 !== e && (n = -Object(Y.j)(e)), t.originY += n
                        }
                    }, {
                        key: "renderCharacter",
                        value: function(e, t, n, r, i, a, o, s) {
                            var l = 1,
                                c = t.character_scale,
                                d = c ? c / 100 : 1,
                                h = i / d,
                                u = a / d,
                                f = e.originX,
                                v = e.originY,
                                g = e.textBaseline,
                                p = this.textCtx;
                            if (p.markRestore(), p.textBaseline = g, r) {
                                var m = d;
                                d = l, l = m
                            }
                            var y = 1 != d || 1 != l,
                                b = t.revision && t.revision.insert,
                                w = Object(A.e)(b) && window.APP.data.doc.viewSettings.getRevisionsShowMarkup(),
                                x = t.revision && (t.revision.insert || t.revision.delete) && !window.APP.data.doc.useCoreMeasure,
                                k = "#000000",
                                S = !1;
                            if (x) {
                                var _ = window.APP.data.doc.viewSettings,
                                    C = _.getRevisionsShowMarkup();
                                if (S = _.isRevisionsFinalView() && !_.getRevisionsShowMarkup(), C) {
                                    var P = (t.revision.insert || t.revision.format || t.revision.delete).userID;
                                    k = window.APP.data.selection.selCoop.getRevisionColor(P)
                                }
                            }
                            var I = s && o >= s.pos && o < s.pos + s.len,
                                R = void 0;
                            if (t.customFontColor) R = t.customFontColor;
                            else if (w && x && !I && !S) R = k;
                            else {
                                if (R = "" + (t.font_color || Object(Fe.a)({
                                        pageShd: this.typoContext.pageShd,
                                        outShd: this.typoContext.outShd,
                                        outFontColor: this.typoContext.outFontColor,
                                        papShd: this.lineInfo.papShd,
                                        chpShd: Object(Fe.b)(t),
                                        color: this.typoContext.defaultColor
                                    })), t.isInTOCField()) {
                                    var M = this.data.doc.stylesheet.findStyle(Ee.b);
                                    M && t.font_color === M.properties.chpx.font_color && (R = "" + this.typoContext.defaultColor)
                                }
                                t.isKWProtocolHyperlink ? R = $.v.color : t.isCommentHyperLink && (R = $.c.color)
                            }
                            "undefined" === R && (R = "#000000"), p.fillStyle = R;
                            var T = t.widths,
                                N = f / d,
                                E = o - this.textLineRangePos,
                                L = t.charDispOffsetX;
                            L += this.getCharCompressOffset(E), N += L;
                            var O = v / l,
                                B = this._getGlyphBuff(t),
                                F = this._getGroupInfoPos(t),
                                D = B.getBuffs();
                            if (p.fillTextPos) {
                                var j = this.textNodeBuff,
                                    W = "",
                                    z = "",
                                    U = "",
                                    G = !1,
                                    H = 0;
                                r ? (1 != l && (O *= l, O += t.metrics.measureAscent * (l - 1), O /= l), N -= this.yOffset, D.forEach(F, F + T.length, (function(e, t, n) {
                                    W += t[n].char, z += N.toFixed(2) + " ", U += O.toFixed(2) + " ", O += T[H] / l, ++H
                                }))) : ("top" === g ? O += t.metrics.measureAscent : "middle" === g ? O += t.metrics.measureAscent - (t.metrics.measureAscent + t.metrics.measureDescent) / 2 : "bottom" === g && (O -= t.metrics.measureDescent), O += this.yOffset, t.isCombine ? (D.forEach(F, F + T.length, (function(e, n, r) {
                                    W += tt(n[r].char, t)
                                })), z = N.toFixed(2), U = O.toFixed(2), G = !0) : t.isLayoutRTL ? (H = T.length - 1, D.reverseForEach(F, F + T.length, (function(e, n, r) {
                                    var i = N + T[H] / d;
                                    N >= u || i <= h || (W += tt(n[r].char, t), z += N.toFixed(2) + " ", U += O.toFixed(2) + " "), --H, N = i
                                }))) : D.forEach(F, F + T.length, (function(e, n, r) {
                                    var i = N + T[H] / d;
                                    N >= u || i <= h || (W += tt(n[r].char, t), z += N.toFixed(2) + " ", U += O.toFixed(2) + " "), ++H, N = i
                                })));
                                var V = t.isKWProtocolHyperlink;
                                if (x && !S && w) {
                                    var X = je(W);
                                    if (G && V && X) this._drawCloudFieldImage(t, o, z, U, d, l);
                                    else {
                                        (y || r) && (p.save(), r && p.rotate(Math.PI / 180 * 270), y && p.scale(d, l));
                                        var q = Qe(p).fillTextPos(W, z, U, this.baseFont);
                                        (y || r) && p.restore();
                                        var Y = t.zone.renderWithOutLine() ? this.textline : t.zone.parent,
                                            Z = Y.renderInfo || Y.parent.renderInfo;
                                        this.canvas.revisionSvgNodeManager.setRevisionText(Y, t, t.font_color || "#000000", k, q, Z)
                                    }
                                } else if (G) {
                                    var Q = je(W);
                                    V && Q ? this._drawCloudFieldImage(t, o, z, U, d, l) : j.fillCombin(W, z, U, d, l, N + t.widthSum, this.baseFont)
                                } else r ? (j.setFontFace(t.font), j.setFillStyle(R), j.fillTranspose(W, z, U, d, l, this.baseFont)) : t.isRTLChar ? j.fillRTL(W, z, U, d, l, this.baseFont) : j.fillNormal(W, z, U, d, l, this.baseFont)
                            } else {
                                if ((y || r) && (p.save(), r && p.rotate(Math.PI / 180 * 270), y && p.scale(d, l)), r)
                                    for (var J = 0, K = T.length; J < K; ++J) p.fillText(B.getChar(F++), N, O), O += T[J] / d;
                                else
                                    for (var ee = 0, te = T.length; ee < te; ++ee) {
                                        var ne = N + T[ee] / d;
                                        N >= u || ne <= h || p.fillText(B.getChar(F), N, O), ++F, N = ne
                                    }(y || r) && p.restore()
                            }
                            e.yPos = O, e.xPos = N, p.restoreTextBaseline(), p.restoreFillStyle()
                        }
                    }, {
                        key: "getCharCompressOffset",
                        value: function(e) {
                            var t = this.textline.lineMdInfo;
                            if (!t) return 0;
                            var n = t.dOffsetList.find((function(t) {
                                    if (t.idx == e) return t
                                })),
                                r = 0;
                            return n && (r = n.dOffset), r
                        }
                    }, {
                        key: "renderEmphasis",
                        value: function(e) {
                            var t = e.glyphGroupInfo,
                                n = t.beginOffset + this.textLineRangePos;
                            "\r" === this.glyphBuff.getChar(n) || t.isSpace() || pe.getInstance(this.canvas, this.textCtx, e, this.data, this.textline).render()
                        }
                    }, {
                        key: "_getGlyphBuff",
                        value: function(e) {
                            return e.zone && e.zone.getGlyphBuff() || this.glyphBuff
                        }
                    }, {
                        key: "_getGroupInfoPos",
                        value: function(e) {
                            var t = e.beginOffset + this.textLineRangePos;
                            if (e.zone && e.zone.isTextPartZone)
                                if (e.zone.isNoteZone) t = e.beginPartOffset;
                                else if (e.zone.isTextPartZone) {
                                t -= e.zone.getDataRange().pos
                            }
                            return t
                        }
                    }, {
                        key: "_drawCloudFieldImage",
                        value: function(e, t, n, r, i, a) {
                            var o = this.data.doc.fields.getField(t),
                                s = new Le.a(this.data, o, t).getKWProtocolParams(),
                                l = this.textNodeBuff.ctx;
                            if (l && l.use && this.canvas.getCloudFileId) {
                                var c = this.canvas.getCloudFileId(Object(Je.a)(s.fname));
                                if (c) {
                                    var d = e.font.fontSize,
                                        h = (e.chpx.spacing || 0) / 15,
                                        u = (e.widthSum / i - d - h) / 2 + parseFloat(n),
                                        f = parseFloat(r) + (e.metrics.descent - e.metrics.ascent - d) / 2;
                                    l.use(c, u, f, {
                                        width: d,
                                        height: d,
                                        xScale: i,
                                        yScale: a
                                    })
                                }
                            }
                        }
                    }, {
                        key: "height",
                        get: function() {
                            return this.lineInfo.lineHeight
                        }
                    }, {
                        key: "chardirect",
                        get: function() {
                            return this.textflow.chardirect
                        }
                    }, {
                        key: "isReverseLine",
                        get: function() {
                            return this.textflow.isReverseLine
                        }
                    }, {
                        key: "host",
                        get: function() {
                            return this.lineInfo.host
                        }
                    }, {
                        key: "viewPage",
                        get: function() {
                            for (var e = this.lineInfo.host; e.layoutType != Ne.c.MobilePage && e.parent;) e = e.parent;
                            return e
                        }
                    }, {
                        key: "cell",
                        get: function() {
                            return this.lineInfo.cell
                        }
                    }]), t
                }(p),
                rt = nt;
            ce.a.buildInstance(nt);
            var it = n("2fb0"),
                at = n("0e2a"),
                ot = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, null, [{
                        key: "render",
                        value: function(e, t, n, r) {
                            var i = this;
                            r.forEach((function(n) {
                                if (n.chpx.vanish) {
                                    var r = n.y + t,
                                        a = n.x,
                                        o = a + n.widthSum,
                                        s = n.font_color || "#000000";
                                    i.renderVanishMarkLine(e, {
                                        startPos: a,
                                        endPos: o,
                                        yPos: r,
                                        color: s
                                    })
                                }
                            }))
                        }
                    }, {
                        key: "renderVanishMarkLine",
                        value: function(e, t) {
                            var n = t.startPos,
                                r = t.endPos,
                                i = t.yPos,
                                a = t.color;
                            if (!(n >= r)) {
                                var o = i;
                                o += 1, e.beginPath(), e.lineWidth = .5, e.setLineDash([1, 2.5]), e.strokeStyle = a, e.moveTo(n, o), e.lineTo(r, o), e.strokeStyle = "#333333", e.stroke(), e.restoreLineDash(), e.restoreStrokeStyle()
                            }
                        }
                    }]), e
                }(),
                st = n("968d"),
                lt = n("95ab"),
                ct = "75",
                dt = "150",
                ht = "75150",
                ut = 0,
                ft = 1,
                vt = 2,
                gt = {
                    lineStyle: st.l,
                    color: {},
                    width: 0
                },
                pt = 0,
                mt = 1,
                yt = 2,
                bt = 3,
                wt = 0,
                xt = 1,
                kt = 2,
                St = 3,
                _t = 4,
                Ct = 5,
                Pt = 6,
                It = 7,
                Rt = 8,
                Mt = 9,
                Tt = 10,
                Nt = 11,
                Et = 12,
                Lt = 13,
                Ot = 14,
                At = 15,
                Bt = 16,
                Ft = 17,
                Dt = 18,
                jt = 19,
                Wt = 20,
                zt = 21,
                Ut = 22,
                Gt = 23,
                Ht = 3,
                Vt = 9,
                Xt = 11,
                qt = 7,
                Yt = 13,
                Zt = 15,
                Qt = 0,
                Jt = 1,
                Kt = 2,
                $t = 3,
                en = [0, 1, 1, 1, 1, 1, 1, 3, 5, 3, 3, 5, 3, 3, 5, 3, 3, 5, 1, 1, 1, 3, 3, 1, 1],
                tn = [
                    [1, 0, 0, 0, 0],
                    [1, 0, 0, 0, 0],
                    [1, 0, 0, 0, 0],
                    [1, 0, 0, 0, 0],
                    [1, 0, 0, 0, 0],
                    [1, 0, 0, 0, 0],
                    [1, 0, 0, 0, 0],
                    [1, 0, 1, 0, 0],
                    [1, 0, 1, 0, 1],
                    [1, 0, 1, 0, 0],
                    [1, 0, 1, 0, 0],
                    [1, 0, 1, 0, 1],
                    [1, 0, 1, 0, 0],
                    [1, 0, 1, 0, 0],
                    [1, 0, 1, 0, 1],
                    [1, 0, 1, 0, 0],
                    [1, 0, 1, 0, 0],
                    [1, 0, 1, 0, 1],
                    [1, 0, 0, 0, 0],
                    [1, 0, 0, 0, 0],
                    [1, 0, 0, 0, 0],
                    [1, 1, 1, 0, 0],
                    [1, 1, 1, 0, 0],
                    [1, 0, 0, 0, 0],
                    [1, 0, 0, 0, 0]
                ];

            function nn(e, t, n) {
                return e.vertLines[t * (e.nCloCount + 1) + n] ? e.vertLines[t * (e.nCloCount + 1) + n] : gt
            }

            function rn(e, t, n) {
                return e.horzLines[t * e.nCloCount + n] ? e.horzLines[t * e.nCloCount + n] : gt
            }

            function an(e) {
                return en[e]
            }

            function on(e, t, n) {
                var r = {
                        plnMain: {},
                        phlnLT: {},
                        phlnLL: {},
                        phlnLB: {},
                        phlnRT: {},
                        phlnRR: {},
                        phlnRB: {},
                        y: 0,
                        x1: 0,
                        x2: 0
                    },
                    i = 0 == t,
                    a = t == e.nRowCount,
                    o = 0 == n,
                    s = n == e.nCloCount - 1;
                return r.plnMain = rn(e, t, n), r.phlnLT = i ? gt : nn(e, t - 1, n), r.phlnLL = o ? gt : rn(e, t, n - 1), r.phlnLB = a ? gt : nn(e, t, n), r.phlnRT = i ? gt : nn(e, t - 1, n + 1), r.phlnRR = s ? gt : rn(e, t, n + 1), r.phlnRB = a ? gt : nn(e, t, n + 1), r.y = Math.round(e.yPos[t]), r.x1 = Math.round(e.xPos[n]), r.x2 = Math.round(e.xPos[n + 1]), r
            }

            function sn(e, t, n) {
                var r = {
                        plnMain: {},
                        pvlnTL: {},
                        pvlnTT: {},
                        pvlnTR: {},
                        pvlnBL: {},
                        pvlnBB: {},
                        pvlnBR: {},
                        x: 0,
                        y1: 0,
                        y2: 0
                    },
                    i = 0 == n,
                    a = n == e.nCloCount,
                    o = 0 == t,
                    s = t == e.nRowCount - 1;
                return r.plnMain = nn(e, t, n), r.pvlnTL = i ? gt : rn(e, t, n - 1), r.pvlnTT = o ? gt : nn(e, t - 1, n), r.pvlnTR = a ? gt : rn(e, t, n), r.pvlnBL = i ? gt : rn(e, t + 1, n - 1), r.pvlnBB = s ? gt : nn(e, t + 1, n), r.pvlnBR = a ? gt : rn(e, t + 1, n), r.x = Math.round(e.xPos[n]), r.y1 = Math.round(e.yPos[t]), r.y2 = Math.round(e.yPos[t + 1]), r
            }

            function ln(e) {
                return {
                    nTotalWidth: e.reduce((function(e, t) {
                        return e + t
                    }), 0),
                    nSubWidths: e
                }
            }

            function cn(e, t) {
                return e === ct ? 15 : e === dt ? 30 : e === ht ? t >= 60 ? 30 : 15 : 0
            }

            function dn(e, t) {
                switch (e) {
                    case st.l:
                    case st.n:
                    case st.f:
                    case st.e:
                    case st.d:
                    case st.a:
                    case st.b:
                    case st.m:
                    case st.k:
                        return ln([t, 0, 0, 0, 0]);
                    case st.g:
                        return ln([t, t, t, 0, 0]);
                    case st.y:
                        return ln([t, t, t, t, t]);
                    case st.u:
                        return ln([t, n = cn(ct, t), n, 0, 0]);
                    case st.r:
                        return ln([n = cn(ct, t), n, t, 0, 0]);
                    case st.x:
                        var n;
                        return ln([n = cn(ct, t), n, t, n, n]);
                    case st.t:
                        return ln([t, t / 2, t / 2, 0, 0]);
                    case st.q:
                        return ln([t / 2, t / 2, t, 0, 0]);
                    case st.w:
                        return ln([t / 2, t / 2, t, t / 2, t / 2]);
                    case st.s:
                        var r = cn(ct, t);
                        return ln([i = cn(dt, t), t, r, 0, 0]);
                    case st.p:
                        var i = cn(dt, t);
                        return ln([r = cn(ct, t), t, i, 0, 0]);
                    case st.v:
                        i = cn(dt, t);
                        return ln([r = cn(ct, t), t, i, t, r]);
                    case st.o:
                        return ln([30 === t ? 3 * t : 4 * t, 0, 0, 0, 0]);
                    case st.h:
                        return ln([6 * t, 0, 0, 0, 0]);
                    case st.c:
                        return ln([t, 0, 0, 0, 0]);
                    case st.i:
                    case st.j:
                        return ln([i = cn(ht, t), t, i, 0, 0]);
                    default:
                        return ln([0, 0, 0, 0, 0])
                }
            }

            function hn(e, t) {
                for (var n = 0, r = new Array(5), i = an(e.lineStyle), a = 0; a < i; a++) {
                    var o = Math.round(t.nSubWidths[a] / 15);
                    0 == o && (o = 1), r[a] = 15 * o, n += r[a]
                }
                return {
                    fTotalWidth: n,
                    fSubWidths: r
                }
            }

            function un(e, t) {
                return t == st.l ? 0 : Math.round(e << 8) + t
            }

            function fn(e, t, n) {
                switch (n.c0 = n.cmain = un(e.prwMain.nTotalWidth, e.plnMain.lineStyle), t) {
                    case pt:
                        n.c1 = n.chLT = un(e.phrwLT.nTotalWidth, e.phlnLT.lineStyle), n.c2 = n.chLL = un(e.phrwLL.nTotalWidth, e.phlnLL.lineStyle), n.c3 = n.chLB = un(e.phrwLB.nTotalWidth, e.phlnLB.lineStyle);
                        break;
                    case mt:
                        n.c1 = n.chRT = un(e.phrwRT.nTotalWidth, e.phlnRT.lineStyle), n.c2 = n.chRR = un(e.phrwRR.nTotalWidth, e.phlnRR.lineStyle), n.c3 = n.chRB = un(e.phrwRB.nTotalWidth, e.phlnRB.lineStyle);
                        break;
                    case yt:
                        n.c1 = n.cvTL = un(e.pvrwTL.nTotalWidth, e.pvlnTL.lineStyle), n.c2 = n.cvTT = un(e.pvrwTT.nTotalWidth, e.pvlnTT.lineStyle), n.c3 = n.cvTR = un(e.pvrwTR.nTotalWidth, e.pvlnTR.lineStyle);
                        break;
                    case bt:
                        n.c1 = n.cvBL = un(e.pvrwBL.nTotalWidth, e.pvlnBL.lineStyle), n.c2 = n.cvBB = un(e.pvrwBB.nTotalWidth, e.pvlnBB.lineStyle), n.c3 = n.cvBR = un(e.pvrwBR.nTotalWidth, e.pvlnBR.lineStyle)
                }
            }

            function vn(e) {
                var t = 1;
                return e.c0 == e.c1 && (t |= 2), e.c0 == e.c2 && (t |= 4), e.c0 == e.c3 && (t |= 8), t
            }

            function gn(e, t, n) {
                for (var r = 0; r < an(e.plnMain.lineStyle); r++) t[r] = n
            }

            function pn(e, t, n) {
                var r = 0,
                    i = an(e.plnMain.lineStyle);
                switch (n) {
                    case Jt:
                        for (r = 0; r < i; r++) t[r] += e.pvwMain.fTotalWidth;
                        break;
                    case Kt:
                        for (r = 0; r < i; r++) t[r] -= e.pvwMain.fTotalWidth;
                        break;
                    case $t:
                        for (r = i - 1; r > i / 2; r--) t[r] = t[i - 1 - r]
                }
            }

            function mn(e, t, n) {
                for (var r = n == $t ? an(e.plnMain.lineStyle) / 2 + 1 : an(e.plnMain.lineStyle), i = 0, a = 0; a < r; a++) t[a] += i, i += e.pvwMain.fSubWidths[a];
                pn(e, t, n)
            }

            function yn(e, t, n) {
                for (var r = n == $t ? an(e.plnMain.lineStyle) / 2 + 1 : an(e.plnMain.lineStyle), i = 0, a = 0; a < r; a++) i += e.pvwMain.fSubWidths[a], t[a] += i;
                pn(e, t, n)
            }

            function bn(e, t, n) {
                for (var r = an(e.plnMain.lineStyle), i = n == $t ? r / 2 + 1 : r, a = 0, o = 0; o < i; o++) t[o] -= a, a += e.pvwMain.fSubWidths[r - 1 - o];
                pn(e, t, n)
            }

            function wn(e, t, n) {
                for (var r = an(e.plnMain.lineStyle), i = n == $t ? r / 2 + 1 : r, a = 0, o = 0; o < i; o++) a += e.pvwMain.fSubWidths[r - 1 - o], t[o] -= a;
                pn(e, t, n)
            }

            function xn(e, t, n) {
                gn(e, n.fIndentsL, .5 * -e.pvwMain.fTotalWidth),
                    function(e, t, n) {
                        for (var r = an(e.plnMain.lineStyle), i = n == $t ? r / 2 + 1 : r, a = 0, o = 0; o < i; o++) a += e.pvwMain.fSubWidths[r - 1 - o], t[o] += a;
                        pn(e, t, n)
                    }(e, n.fIndentsL, Qt)
            }

            function kn(e, t) {
                return e - t == 1 || t - e == 1
            }

            function Sn(e) {
                if (function(e) {
                        return e.c0 == e.c1 && e.c0 == e.c2 && e.c0 == e.c3
                    }(e)) return wt;
                if (function(e) {
                        return e.c0 != e.c1 && e.c1 == e.c2 && e.c1 == e.c3
                    }(e)) return xt;
                if (function(e) {
                        return e.c0 != e.c1 && e.c0 == e.c2 && e.c0 == e.c3 || e.c0 != e.c2 && e.c0 == e.c1 && e.c0 == e.c3 || e.c0 != e.c3 && e.c0 == e.c1 && e.c0 == e.c2
                    }(e)) return kt;
                if (function(e) {
                        return e.c0 == e.c2 && e.c1 == e.c3 && e.c0 > e.c1
                    }(e)) return St;
                if (function(e) {
                        return e.c0 == e.c2 && e.c1 == e.c3 && e.c0 < e.c1
                    }(e)) return _t;
                if (function(e) {
                        return e.c0 == e.c1 && e.c2 == e.c3 && e.c0 > e.c2 || e.c0 == e.c3 && e.c1 == e.c2 && e.c0 > e.c2
                    }(e)) return Ct;
                if (function(e) {
                        return e.c1 == e.c2 && 0 != e.c1 || e.c2 == e.c3 && 0 != e.c2
                    }(e)) return Pt;
                if (function(e) {
                        return e.c0 == e.c2 && e.c0 != e.c3 && e.c0 != e.c1
                    }(e)) return It;
                if (function(e) {
                        return e.c0 == e.c1 && e.c0 > e.c2 && e.c0 > e.c3 || e.c0 == e.c3 && e.c0 > e.c1 && e.c0 > e.c2
                    }(e)) return Rt;
                if (function(e) {
                        return e.c0 == e.c1 && e.c0 != e.c2 && 0 == e.c3 || e.c0 == e.c3 && e.c0 != e.c2 && 0 == e.c1
                    }(e)) return Mt;
                if (function(e) {
                        return (e.c2 == e.c1 || e.c2 == e.c3) && 0 != e.c2
                    }(e)) return Tt;
                if (function(e) {
                        return e.c1 == e.c3 && 0 != e.c0
                    }(e)) return Nt;
                if (function(e) {
                        return e.c0 == e.c1 && e.c0 < e.c3 && e.c0 < e.c2 && 0 != e.c1 && 0 != e.c3
                    }(e)) return Et;
                if (function(e) {
                        return e.c0 == e.c3 && e.c0 < e.c1 && e.c0 < e.c2 && 0 != e.c1 && 0 != e.c3
                    }(e)) return Lt;
                if (function(e) {
                        return e.c0 == e.c1 && e.c0 > e.c3 && e.c0 < e.c2 && 0 != e.c1 && 0 != e.c3
                    }(e)) return Ot;
                if (function(e) {
                        return e.c0 == e.c3 && e.c0 < e.c1 && e.c0 < e.c2 && 0 != e.c1 && 0 != e.c3
                    }(e)) return At;
                if (function(e) {
                        return e.c0 == e.c1 && e.c0 < e.c3 && e.c0 > e.c2 && 0 != e.c1 && 0 != e.c2 && 0 != e.c3
                    }(e)) return Bt;
                if (function(e) {
                        return e.c0 == e.c3 && e.c0 < e.c1 && e.c0 > e.c2 && 0 != e.c1 && 0 != e.c2 && 0 != e.c3
                    }(e)) return Ft;
                if (function(e) {
                        return 0 == e.c1 && 0 == e.c2 ? e.c0 != e.c3 : 0 == e.c1 && 0 == e.c3 ? e.c0 != e.c2 : 0 == e.c2 && 0 == e.c3 ? e.c0 != e.c1 : e.c0 != e.c1 && e.c0 != e.c2 && e.c0 != e.c3 && e.c1 != e.c2 && e.c1 != e.c3 && e.c2 != e.c3
                    }(e)) {
                    var t = function(e) {
                        var t = 255 & e.c0;
                        if (t == st.u || t == st.r || t == st.t || t == st.q || t == st.s || t == st.p || t == st.i || t == st.j) {
                            if (kn(e.c0, e.c1)) return Ut;
                            if (kn(e.c0, e.c3)) return Gt
                        }
                        return 0
                    }(e);
                    if (t) return t;
                    if (function(e) {
                            return e.c0 > e.c1 && e.c0 > e.c2 && e.c0 > e.c3
                        }(e)) return Dt;
                    if (function(e) {
                            return e.c1 > e.c0 && e.c1 > e.c2 && e.c1 > e.c3
                        }(e)) return jt;
                    if (function(e) {
                            return e.c2 > e.c0 && e.c2 > e.c1 && e.c2 > e.c3
                        }(e)) return Wt;
                    if (function(e) {
                            return e.c3 > e.c0 && e.c3 > e.c1 && e.c3 > e.c2
                        }(e)) return zt
                }
                return wt
            }

            function _n(e, t) {
                var n = !1,
                    r = 0,
                    i = e.phvwLT.fTotalWidth,
                    a = e.phvwLL.fTotalWidth,
                    o = e.phvwLB.fTotalWidth,
                    s = {};
                switch (fn(e, pt, s), Sn(s)) {
                    case _t:
                    case Pt:
                        r = Math.max(i, o) / 2, n = !0;
                        break;
                    case xt:
                    case Nt:
                    case Lt:
                    case Ot:
                    case jt:
                        r = i / 2, n = !0;
                        break;
                    case Et:
                    case At:
                    case zt:
                        r = o / 2, n = !0;
                        break;
                    case Bt:
                        r = -o / 2, n = !0;
                        break;
                    case Ft:
                        r = -i / 2, n = !0;
                        break;
                    case Tt:
                        r = a / 2, n = !0;
                        break;
                    case Dt:
                        r = -Math.max(i, o) / 2, n = !0;
                        break;
                    case Ut:
                        return void
                        function(e, t, n) {
                            var r = an(e.plnMain.lineStyle);
                            n.fIndentsL[r - 1] = .5 * -e.pvwMain.fTotalWidth;
                            for (var i = r - 2; i >= 0; i--) n.fIndentsL[i] = e.pvwMain.fSubWidths[i + 1] + n.fIndentsL[i + 1]
                        }(e, 0, t);
                    case Gt:
                        return void xn(e, 0, t);
                    default:
                        r = 0, n = !1
                }
                n ? gn(e, t.fIndentsL, r) : function(e, t, n) {
                    switch (vn(t)) {
                        case Ht:
                        case qt:
                            gn(e, n.fIndentsL, .5 * e.pvwMain.fTotalWidth), wn(e, n.fIndentsL, Qt);
                            break;
                        case Vt:
                            gn(e, n.fIndentsL, .5 * e.pvwMain.fTotalWidth), mn(e, n.fIndentsL, Kt);
                            break;
                        case Xt:
                        case Yt:
                        case Zt:
                            gn(e, n.fIndentsL, .5 * e.pvwMain.fTotalWidth), wn(e, n.fIndentsL, $t)
                    }
                }(e, s, t)
            }

            function Cn(e, t) {
                var n = !1,
                    r = 0,
                    i = e.phvwRT.fTotalWidth,
                    a = e.phvwRR.fTotalWidth,
                    o = e.phvwRB.fTotalWidth,
                    s = {};
                switch (fn(e, mt, s), Sn(s)) {
                    case _t:
                    case Pt:
                        r = -Math.max(i, o) / 2, n = !0;
                        break;
                    case xt:
                    case Nt:
                    case Lt:
                    case Ot:
                    case jt:
                        r = -i / 2, n = !0;
                        break;
                    case Et:
                    case At:
                    case zt:
                        r = -o / 2, n = !0;
                        break;
                    case Bt:
                        r = o / 2, n = !0;
                        break;
                    case Ft:
                        r = i / 2, n = !0;
                        break;
                    case Tt:
                        r = -a / 2, n = !0;
                        break;
                    case Dt:
                        r = +Math.max(i, o) / 2, n = !0;
                        break;
                    case Ut:
                        return void
                        function(e, t, n) {
                            var r = an(e.plnMain.lineStyle);
                            n.fIndentsR[0] = e.pvwMain.fSubWidths[r - 1] - e.pvwMain.fTotalWidth / 2;
                            for (var i = 1; i < r; i++) n.fIndentsR[i] = n.fIndentsR[i - 1] + e.pvwMain.fSubWidths[r - i - 1]
                        }(e, 0, t);
                    case Gt:
                        return void
                        function(e, t, n) {
                            var r = an(e.plnMain.lineStyle);
                            n.fIndentsR[r - 1] = .5 * -e.pvwMain.fTotalWidth + e.pvwMain.fSubWidths[r - 1];
                            for (var i = r - 2; i >= 0; i--) n.fIndentsR[i] = n.fIndentsR[i + 1] + e.pvwMain.fSubWidths[i]
                        }(e, 0, t);
                    default:
                        r = 0, n = !1
                }
                n ? gn(e, t.fIndentsR, r) : function(e, t, n) {
                    switch (vn(t)) {
                        case Ht:
                        case qt:
                            gn(e, n.fIndentsR, .5 * -e.pvwMain.fTotalWidth), yn(e, n.fIndentsR, Qt);
                            break;
                        case Vt:
                        case Yt:
                            gn(e, n.fIndentsR, .5 * -e.pvwMain.fTotalWidth), bn(e, n.fIndentsR, Jt);
                            break;
                        case Xt:
                        case Zt:
                            gn(e, n.fIndentsR, .5 * -e.pvwMain.fTotalWidth), yn(e, n.fIndentsR, $t)
                    }
                }(e, s, t)
            }

            function Pn(e, t) {
                var n = !1,
                    r = 0,
                    i = e.pvvwTL.fTotalWidth,
                    a = e.pvvwTT.fTotalWidth,
                    o = e.pvvwTR.fTotalWidth,
                    s = {};
                switch (fn(e, yt, s), Sn(s)) {
                    case _t:
                    case Pt:
                        r = Math.max(i, o), n = !0;
                        break;
                    case xt:
                    case Nt:
                    case Lt:
                    case Ot:
                    case jt:
                        r = i, n = !0;
                        break;
                    case Et:
                    case At:
                    case zt:
                        r = o, n = !0;
                        break;
                    case Bt:
                        r = -o, n = !0;
                        break;
                    case Ft:
                        r = -i, n = !0;
                        break;
                    case Tt:
                        r = a, n = !0;
                        break;
                    case Ut:
                        return void
                        function(e, t, n) {
                            var r = an(e.plnMain.lineStyle);
                            n.fIndentsT[0] = e.pvwMain.fTotalWidth;
                            for (var i = 1; i <= r; i++) n.fIndentsT[i] = n.fIndentsT[i - 1] - e.pvwMain.fSubWidths[i - 1]
                        }(e, 0, t);
                    case Gt:
                        return void
                        function(e, t, n) {
                            var r = an(e.plnMain.lineStyle);
                            n.fIndentsT[r - 1] = -e.pvwMain.fSubWidths[0] + e.pvwMain.fTotalWidth;
                            for (var i = r - 2; i >= 0; i--) n.fIndentsT[i] = n.fIndentsT[i + 1] - e.pvwMain.fSubWidths[r - i - 1]
                        }(e, 0, t);
                    default:
                        r = 0, n = !1
                }
                n ? gn(e, t.fIndentsT, r) : function(e, t, n) {
                    switch (vn(t)) {
                        case Ht:
                        case qt:
                            gn(e, n.fIndentsT, 1 * e.pvwMain.fTotalWidth), bn(e, n.fIndentsT, Qt);
                            break;
                        case Vt:
                        case Yt:
                            gn(e, n.fIndentsT, 1 * e.pvwMain.fTotalWidth), mn(e, n.fIndentsT, Kt);
                            break;
                        case Xt:
                        case Zt:
                            gn(e, n.fIndentsT, 1 * e.pvwMain.fTotalWidth), wn(e, n.fIndentsT, $t)
                    }
                }(e, s, t)
            }

            function In(e, t) {
                var n = !1,
                    r = 0,
                    i = e.pvvwBL.fTotalWidth,
                    a = e.pvvwBR.fTotalWidth,
                    o = {};
                switch (fn(e, bt, o), Sn(o)) {
                    case xt:
                    case _t:
                    case Pt:
                        n = !0;
                        break;
                    case Dt:
                        r = Math.max(i, a), n = !0;
                        break;
                    case Ut:
                        return void
                        function(e, t, n) {
                            gn(e, n.fIndentsB, 0);
                            for (var r = an(e.plnMain.lineStyle), i = 1; i < r; i++) n.fIndentsB[i] = e.pvwMain.fSubWidths[i] + n.fIndentsB[i - 1]
                        }(e, 0, t);
                    case Gt:
                        return void
                        function(e, t, n) {
                            var r = an(e.plnMain.lineStyle);
                            n.fIndentsB[r - 1] = 0;
                            for (var i = r - 2; i > 0; i--) n.fIndentsB[i] = n.fIndentsB[i - 1] + e.pvwMain.fSubWidths[i - 1]
                        }(e, 0, t);
                    default:
                        n = !1
                }
                n ? gn(e, t.fIndentsB, r) : function(e, t, n) {
                    switch (vn(t)) {
                        case Ht:
                        case qt:
                            yn(e, n.fIndentsB, Qt);
                            break;
                        case Vt:
                        case Yt:
                            bn(e, n.fIndentsB, Jt);
                            break;
                        case Xt:
                        case Zt:
                            mn(e, n.fIndentsB, $t)
                    }
                }(e, o, t)
            }

            function Rn(e) {
                var t, n = {
                    fIndentsL: [0, 0, 0, 0, 0],
                    fIndentsR: [0, 0, 0, 0, 0]
                };
                (t = e).prwMain = dn(t.plnMain.lineStyle, t.plnMain.width), t.phrwLT = dn(t.phlnLT.lineStyle, t.phlnLT.width), t.phrwLL = dn(t.phlnLL.lineStyle, t.phlnLL.width), t.phrwLB = dn(t.phlnLB.lineStyle, t.phlnLB.width), t.phrwRT = dn(t.phlnRT.lineStyle, t.phlnRT.width), t.phrwRR = dn(t.phlnRR.lineStyle, t.phlnRR.width), t.phrwRB = dn(t.phlnRB.lineStyle, t.phlnRB.width),
                    function(e) {
                        e.pvwMain = hn(e.plnMain, e.prwMain), e.phvwLT = hn(e.phlnLT, e.phrwLT), e.phvwLL = hn(e.phlnLL, e.phrwLL), e.phvwLB = hn(e.phlnLB, e.phrwLB), e.phvwRT = hn(e.phlnRT, e.phrwRT), e.phvwRR = hn(e.phlnRR, e.phrwRR), e.phvwRB = hn(e.phlnRB, e.phrwRB)
                    }(e),
                    function(e, t) {
                        _n(e, t), Cn(e, t)
                    }(e, n);
                for (var r = {
                        lineStyle: e.plnMain.lineStyle,
                        linetotalWidth: e.pvwMain.fTotalWidth,
                        sublineWidths: e.pvwMain.fSubWidths,
                        starts: [],
                        ends: [],
                        color: e.plnMain.color,
                        isVertical: !1,
                        isFirstRow: !1
                    }, i = e.y, a = 0; a < an(e.plnMain.lineStyle); a++) {
                    var o = Object(Y.j)(e.pvwMain.fSubWidths[a]);
                    if (0 !== tn[e.plnMain.lineStyle][a]) {
                        var s = e.x1 + Object(Y.j)(n.fIndentsL[a]),
                            l = e.x2 + Object(Y.j)(n.fIndentsR[a]);
                        r.starts.push({
                            x: s,
                            y: i
                        }), r.ends.push({
                            x: l,
                            y: i
                        }), i += o
                    } else i += o
                }
                return r
            }

            function Mn(e) {
                var t, n = {
                    fIndentsT: [0, 0, 0, 0, 0],
                    fIndentsB: [0, 0, 0, 0, 0]
                };
                (t = e).prwMain = dn(t.plnMain.lineStyle, t.plnMain.width), t.pvrwTR = dn(t.pvlnTR.lineStyle, t.pvlnTR.width), t.pvrwTT = dn(t.pvlnTT.lineStyle, t.pvlnTT.width), t.pvrwTL = dn(t.pvlnTL.lineStyle, t.pvlnTL.width), t.pvrwBR = dn(t.pvlnBR.lineStyle, t.pvlnBR.width), t.pvrwBB = dn(t.pvlnBB.lineStyle, t.pvlnBB.width), t.pvrwBL = dn(t.pvlnBL.lineStyle, t.pvlnBL.width),
                    function(e) {
                        e.pvwMain = hn(e.plnMain, e.prwMain), e.pvvwTR = hn(e.pvlnTR, e.pvrwTR), e.pvvwTT = hn(e.pvlnTT, e.pvrwTT), e.pvvwTL = hn(e.pvlnTL, e.pvrwTL), e.pvvwBR = hn(e.pvlnBR, e.pvrwBR), e.pvvwBB = hn(e.pvlnBB, e.pvrwBB), e.pvvwBL = hn(e.pvlnBL, e.pvrwBL)
                    }(e),
                    function(e, t) {
                        Pn(e, t), In(e, t)
                    }(e, n);
                for (var r = {
                        lineStyle: e.plnMain.lineStyle,
                        linetotalWidth: e.pvwMain.fTotalWidth,
                        sublineWidths: e.pvwMain.fSubWidths,
                        starts: [],
                        ends: [],
                        color: e.plnMain.color,
                        isVertical: !0,
                        isFirstCol: !1
                    }, i = e.x - Object(Y.j)(e.pvwMain.fTotalWidth / 2), a = 0; a < an(e.plnMain.lineStyle); a++) {
                    var o = Object(Y.j)(e.pvwMain.fSubWidths[a]);
                    if (0 !== tn[e.plnMain.lineStyle][a]) {
                        var s = e.y1 + Object(Y.j)(n.fIndentsT[a]),
                            l = e.y2 + Object(Y.j)(n.fIndentsB[a]);
                        r.starts.push({
                            x: i,
                            y: s
                        }), r.ends.push({
                            x: i,
                            y: l
                        }), i += o
                    } else i += o
                }
                return r
            }

            function Tn(e, t, n, r) {
                function i(e) {
                    return e % 1 <= .75 ? Math.floor(e) : Math.ceil(e)
                }
                void 0 === r && (r = 0), e.style <= st.y && e.widths[0] <= 15 ? n ? (e.starts[r].x = Math.ceil(e.starts[r].x) - t, e.ends[r].x = Math.ceil(e.ends[r].x) - t, e.starts[r].y = i(e.starts[r].y) - t, e.ends[r].y = i(e.ends[r].y) - t) : e.ends[r].x = i(e.ends[r].x) : n ? (e.starts[r].x = Math.ceil(e.starts[r].x) + t, e.ends[r].x = Math.ceil(e.ends[r].x) + t) : (e.starts[r].y = i(e.starts[r].y) + t, e.ends[r].y = i(e.ends[r].y) + t)
            }

            function Nn(e, t, n) {
                function r(e) {
                    var t = e.toString(16);
                    return 1 === t.length ? "0".concat(t) : t
                }
                return "#".concat(r(e)).concat(r(t)).concat(r(n))
            }

            function En(e, t, n) {
                var r = parseInt("0x" + e.slice(1, 3)),
                    i = parseInt("0x" + e.slice(3, 5)),
                    a = parseInt("0x" + e.slice(5, 7)),
                    o = t;
                if (n === st.j && (0 === t ? o = vt : 1 === t ? o = ft : 2 === t && (o = ut)), n === st.i && (0 === t ? o = ut : 1 === t ? o = ft : 2 === t && (o = vt)), 0 === r && 0 === i && 0 === a) switch (o) {
                    case ft:
                        r = i = a = 128;
                        break;
                    case ut:
                        r = i = a = 192
                } else {
                    var s = function(e, t, n) {
                            var r, i = 0,
                                a = 0,
                                o = e / 255,
                                s = t / 255,
                                l = n / 255,
                                c = Math.max(o, s, l),
                                d = Math.min(o, s, l);
                            return Math.abs(c - d) < 1e-5 ? i = 0 : Math.abs(c - o) < 1e-5 && s >= l ? i = 60 * (s - l) / (c - d) : Math.abs(c - o) < 1e-5 && s < l ? i = 60 * (s - l) / (c - d) + 360 : Math.abs(c - s) < 1e-5 ? i = 60 * (l - o) / (c - d) + 120 : Math.abs(c - l) < 1e-5 && (i = 60 * (o - s) / (c - d) + 240), r = (c + d) / 2, Math.abs(r) < 1e-5 || Math.abs(c - d) < 1e-5 ? a = 0 : r > 0 && r <= .5 ? a = (c - d) / (c + d) : r > .5 && (a = (c - d) / (2 - (c + d))), {
                                hue: i > 360 ? 360 : i < 0 ? 0 : i,
                                saturation: 100 * (a > 1 ? 1 : a < 0 ? 0 : a),
                                luminace: 100 * (r > 1 ? 1 : r < 0 ? 0 : r)
                            }
                        }(r, i, a),
                        l = s.hue,
                        c = s.saturation,
                        d = s.luminace,
                        h = Math.ceil(2.4 * d + .5);
                    switch (h < 40 ? h += 80 : h < 120 && (h += 40), o) {
                        case vt:
                            h -= 80;
                            break;
                        case ft:
                            h -= 40
                    }
                    var u = function(e, t, n) {
                        var r, i, a = e,
                            o = t / 100,
                            s = n / 100,
                            l = 0;
                        if (0 == t) r = i = l = Math.ceil(255 * s + .5);
                        else {
                            var c = s < .5 ? s + s * o : s + o - s * o,
                                d = 2 * s - c,
                                h = [0, 0, 0];
                            h[1] = a / 360, h[0] = a / 360 + 1 / 3, h[2] = a / 360 - 1 / 3;
                            for (var u = 0; u < 3; u++) h[u] < 0 && (h[u] += 1), h[u] > 1 && (h[u] -= 1), 6 * h[u] < 1 ? h[u] = d + 6 * (c - d) * h[u] : 2 * h[u] < 1 ? h[u] = c : 3 * h[u] < 2 ? h[u] = d + (c - d) * (2 / 3 - h[u]) * 6 : h[u] = d;
                            r = Math.ceil(255 * h[0] + .5), i = Math.ceil(255 * h[1] + .5), l = Math.ceil(255 * h[2] + .5)
                        }
                        return {
                            red: r > 255 ? 255 : r < 0 ? 0 : r,
                            green: i > 255 ? 255 : i < 0 ? 0 : i,
                            blue: l > 255 ? 255 : l < 0 ? 0 : l
                        }
                    }(l, c, d = h / 2.4);
                    r = u.red, i = u.green, a = u.blue
                }
                return Nn(r, i, a)
            }

            function Ln(e) {
                return Nn(Math.floor(parseInt(e.slice(1, 3), 16) / 2), Math.floor(parseInt(e.slice(3, 5), 16) / 2), Math.floor(parseInt(e.slice(5, 7), 16) / 2))
            }

            function On(e, t, n, r, i) {
                void 0 === i && (i = 0);
                var a = Math.round(Math.max(1, n));
                Tn(t, a / 2, r, i), e.beginPath(), e.moveTo(t.starts[i].x, t.starts[i].y), e.lineTo(t.ends[i].x, t.ends[i].y), e.lineWidth = a, e.strokeStyle = 0 !== t.pattern ? "url(#".concat(t.pattern, ")") : t.color || "#000000", e.stroke()
            }

            function An(e, t, n, r, i, a) {
                void 0 === a && (a = 0);
                var o = Math.round(Math.max(1, r));
                Tn(t, o / 2, i, a), e.beginPath(), e.setLineDash(n.map((function(e) {
                    return e * o
                }))), e.moveTo(t.starts[0].x, t.starts[0].y), e.lineTo(t.ends[0].x, t.ends[0].y), e.strokeStyle = t.color || "#000000", e.lineWidth = o, e.stroke()
            }

            function Bn(e, t, n, r, i) {
                var a = t.color,
                    o = 0;
                (n = n.filter((function(e) {
                    return e > 0
                }))).forEach((function(n, i) {
                    if (n) {
                        var s = Math.round(Math.max(1, n));
                        1 === tn[t.style][i] && (t.style !== st.i && t.style !== st.j || (t.color = En(t.color, i, t.style)), On(e, t, s, r, o), t.color = a, o += 1)
                    }
                }))
            }

            function Fn(e, t, n, r, i) {
                void 0 === i && (i = 0), Tn(t, n / 2, r, i);
                var a = Math.round(t.starts[i].x),
                    o = Math.round(t.starts[i].y),
                    s = Math.round(t.ends[i].y),
                    l = Math.round(t.ends[i].x);
                e.beginPath(), e.moveTo(a, o);
                var c = [1, 0, -1, 0],
                    d = 0;
                if (r)
                    for (h = o + 2; h <= s; h += 2) e.lineTo(l - 2 * c[d % c.length], h), d++;
                else
                    for (var h = a + 2; h <= l; h += 2) e.lineTo(h, s - 2 * c[d % c.length]), d++;
                e.lineWidth = n, e.strokeStyle = t.color || "#000000", e.stroke()
            }

            function Dn(e, t, n) {
                var r = t.isVertical,
                    i = t.sublineWidths.map((function(e) {
                        return Object(Y.j)(e)
                    })),
                    a = {
                        color: "string" == typeof t.color ? t.color : new lt.c(t.color).color,
                        style: t.lineStyle,
                        widths: t.sublineWidths,
                        starts: [],
                        ends: [],
                        pattern: n
                    };
                a.starts = a.starts.concat(t.starts), a.ends = a.ends.concat(t.ends);
                Object(Y.j)(t.linetotalWidth);
                switch (e.save(), a.style) {
                    case st.l:
                        break;
                    case st.n:
                        On(e, a, i[0], r, 0);
                        break;
                    case st.f:
                        An(e, a, [1, 1], i[0], r);
                        break;
                    case st.e:
                        An(e, a, [3, 1], i[0], r);
                        break;
                    case st.d:
                        An(e, a, [4, 4], i[0], r);
                        break;
                    case st.a:
                        An(e, a, [7, 3, 3, 3], i[0], r);
                        break;
                    case st.b:
                        An(e, a, [6, 2, 2, 2, 2, 2], i[0], r);
                        break;
                    case st.g:
                    case st.y:
                    case st.u:
                    case st.r:
                    case st.x:
                    case st.t:
                    case st.q:
                    case st.w:
                    case st.s:
                    case st.p:
                    case st.v:
                        Bn(e, a, i, r);
                        break;
                    case st.o:
                        Fn(e, a, i[0] / 4, r);
                        break;
                    case st.h:
                        Fn(e, a, i[0] / 6, r), Tn(a, 2, r, 0), Fn(e, a, i[0] / 6, r);
                        break;
                    case st.c:
                        On(e, a, i[0], r, 0);
                        break;
                    case st.i:
                    case st.j:
                        Bn(e, a, i, r);
                        break;
                    case st.m:
                        ! function(e, t, n, r, i, a) {
                            void 0 === i && (i = 0), void 0 === a && (a = !1);
                            var o = Math.round(Math.max(1, n));
                            Tn(t, o / 2, r, i), e.beginPath(), e.moveTo(t.starts[i].x, t.starts[i].y), e.lineTo(t.ends[i].x, t.ends[i].y), e.lineWidth = o;
                            var s = t.color || "#000000";
                            e.strokeStyle = a ? Ln(s) : s, e.stroke()
                        }(e, a, i[0], r, 0, t.isFirstRow || t.isFirstCol);
                        break;
                    case st.k:
                        ! function(e, t, n, r, i, a) {
                            void 0 === i && (i = 0), void 0 === a && (a = !1);
                            var o = Math.round(Math.max(1, n));
                            Tn(t, o / 2, r, i), e.beginPath(), e.moveTo(t.starts[i].x, t.starts[i].y), e.lineTo(t.ends[i].x, t.ends[i].y), e.lineWidth = o;
                            var s = t.color || "#000000";
                            e.strokeStyle = a ? s : Ln(s), e.stroke()
                        }(e, a, i[0], r, 0, t.isFirstRow || t.isFirstCol);
                        break;
                    default:
                        e.moveTo(a.starts[0].x, a.starts[0].y), e.lineTo(a.ends[0].x, a.ends[0].y), e.lineWidth = Object(Y.j)(i[0]), e.stroke()
                }
                e.restore()
            }

            function jn(e) {
                for (var t = [], n = 0; n <= e.nRowCount; n++)
                    for (var r = 0; r < e.nCloCount; r++) {
                        var i = Rn(on(e, n, r));
                        0 === n && (i.isFirstRow = !0), t.push(i)
                    }
                for (r = 0; r <= e.nCloCount; r++)
                    for (n = 0; n < e.nRowCount; n++) {
                        var a = Mn(sn(e, n, r));
                        0 === r && (a.isFirstCol = !0), t.push(a)
                    }
                return t
            }

            function Wn(e, t, n) {
                n.forEach((function(n) {
                    var r = function(e) {
                        switch (e) {
                            case st.c:
                                return !0;
                            default:
                                return !1
                        }
                    }(n.lineStyle) ? e.getLineTextureId(n.lineStyle, n.color) : 0;
                    t.beginPath(), Dn(t, n, r)
                }))
            }

            function zn(e) {
                return e == st.k || e == st.m ? st.n : e
            }

            function Un(e) {
                var t = e.main,
                    n = e.x1,
                    r = e.x2,
                    i = e.y,
                    a = e.lt,
                    o = void 0 === a ? gt : a,
                    s = e.ll,
                    l = void 0 === s ? gt : s,
                    c = e.lb,
                    d = void 0 === c ? gt : c,
                    h = e.rt,
                    u = void 0 === h ? gt : h,
                    f = e.rr,
                    v = void 0 === f ? gt : f,
                    g = e.rb;
                return Rn({
                    plnMain: t,
                    phlnLT: o,
                    phlnLL: l,
                    phlnLB: d,
                    phlnRT: u,
                    phlnRR: v,
                    phlnRB: void 0 === g ? gt : g,
                    y: Math.round(i),
                    x1: Math.round(n),
                    x2: Math.round(r)
                })
            }

            function Gn(e) {
                var t = e.main,
                    n = e.x,
                    r = e.y1,
                    i = e.y2,
                    a = e.tl,
                    o = void 0 === a ? gt : a,
                    s = e.tt,
                    l = void 0 === s ? gt : s,
                    c = e.tr,
                    d = void 0 === c ? gt : c,
                    h = e.bl,
                    u = void 0 === h ? gt : h,
                    f = e.bb,
                    v = void 0 === f ? gt : f,
                    g = e.br;
                return Mn({
                    plnMain: t,
                    pvlnTL: o,
                    pvlnTT: l,
                    pvlnTR: d,
                    pvlnBL: u,
                    pvlnBB: v,
                    pvlnBR: void 0 === g ? gt : g,
                    x: Math.round(n),
                    y1: Math.round(r),
                    y2: Math.round(i)
                })
            }
            var Hn = function(e) {
                    function t() {
                        return o()(this, t), u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this))
                    }
                    return v()(t, e), l()(t, [{
                        key: "reset",
                        value: function(e, t, n, r, i, a) {
                            this._init(e, t, null), this.iGetCtx = i, this.textflow = n, this.data = r, this._isMobile = window.APP.isMobileMode() || window.APP.isWebMode(), this.textNodeBuff = a, this.textCtx = i.getCtx("main-content")
                        }
                    }, {
                        key: "render",
                        value: function(e, t, n, r, i) {
                            this.node = this.linebase = e, this.isTaskListDone = n, this.typoContext = t, this.baseFont = r, this.yOffset = i, t.enter(this.linebase);
                            var a = this._render();
                            return t.exit(), a
                        }
                    }, {
                        key: "_render",
                        value: function() {
                            if (!(this.linebase.isSnippetLine || this.linebase.range.len <= 0)) {
                                var e = this.typoContext.getCurrentCoor().node,
                                    t = it.a.transvertPositionFromNode2Target(e, this.linebase.viewPage);
                                if (!this.linebase.isMoc) {
                                    var n = this.textCtx;
                                    n.restoreStyle();
                                    var r = this.range,
                                        i = this.getGlyphGroupsForRender();
                                    this.renderMainContent(r, i, t), n.markRestore()
                                }
                                this.linebase.inEqZone || this.renderEnclosure()
                            }
                        }
                    }, {
                        key: "getGlyphGroupsForRender",
                        value: function() {
                            var e = this.linebase,
                                t = e.glyphGroupInfos;
                            return this.processCustomFontStyle(t).filter((function(t) {
                                return t.zone.renderWithOutLine(e)
                            }))
                        }
                    }, {
                        key: "processCustomFontStyle",
                        value: function(e) {
                            var t = this;
                            if (!window.APP.customRenderManager || !window.APP.customRenderManager.fontStyle) return e;
                            var n = [];
                            return e.forEach((function(e) {
                                var r = e.zone;
                                if (t.shouldSkipZoneType(r)) n.push(e);
                                else {
                                    var i = t.linebase.range.pos + e.beginOffset,
                                        a = e.endOffset - e.beginOffset,
                                        o = window.APP.customRenderManager.fontStyle.getCustomFontStyle(i, a);
                                    if (o && o.length > 0) {
                                        var s = t.splitGlyphGroupByStyle(e, o, i);
                                        n.push.apply(n, y()(s))
                                    } else n.push(e)
                                }
                            })), n
                        }
                    }, {
                        key: "shouldSkipZoneType",
                        value: function(e) {
                            return e && ("DOCPageNumZone" === e.constructor.name || "DOCPageCountZone" === e.constructor.name || "HFPageNumField" === e.type || "HFPageCountField" === e.type || "DOCFootnoteZone" === e.constructor.name || "DOCEndnoteZone" === e.constructor.name || "Footnote" === e.type || "Endnote" === e.type || "DOCNotePlaceholderZone" === e.constructor.name || "NodePlaceholder" === e.type || e.isNotePlaceholder || "DOCNumberingZone" === e.constructor.name)
                        }
                    }, {
                        key: "splitGlyphGroupByStyle",
                        value: function(e, t, n) {
                            var r = this,
                                i = [],
                                a = e.endOffset - e.beginOffset,
                                o = 0;
                            if (t.sort((function(e, t) {
                                    return e.pos - t.pos
                                })).forEach((function(t) {
                                    var s = Math.max(0, t.pos - n),
                                        l = Math.min(a, t.pos + t.len - n);
                                    if (s > o) {
                                        var c = r.createSubGlyphGroup(e, o, s);
                                        i.push(c)
                                    }
                                    if (l > s) {
                                        var d = r.createSubGlyphGroup(e, s, l);
                                        d.customFontColor = t.fontColor, i.push(d)
                                    }
                                    o = Math.max(o, l)
                                })), o < a) {
                                var s = this.createSubGlyphGroup(e, o, a);
                                i.push(s)
                            }
                            return i
                        }
                    }, {
                        key: "createSubGlyphGroup",
                        value: function(e, t, n) {
                            var r = Object.create(Object.getPrototypeOf(e));
                            if (Object.assign(r, e), r.beginOffset = e.beginOffset + t, r.endOffset = e.beginOffset + n, e.widths && e.widths.length > 0 && (r.widths = e.widths.slice(t, n), r.widthSum = r.widths.reduce((function(e, t) {
                                    return e + t
                                }), 0)), t > 0 && e.widths) {
                                var i = e.widths.slice(0, t).reduce((function(e, t) {
                                    return e + t
                                }), 0);
                                r.x = e.x + i
                            }
                            return r
                        }
                    }, {
                        key: "renderMainContent",
                        value: function(e, t, n) {
                            var r = this.textCtx,
                                i = this.isTaskListDone;
                            i && (r.saveAndSetAlpha(.4), this.textNodeBuff && this.textNodeBuff.saveAndSetAlpha(.4)), this.renderChars(e, t, n);
                            var a = this.baseline,
                                o = this.getTextpage();
                            if (o.textflow.isReverseLine) {
                                var s = this.rect;
                                a += o.rect.width - s.top - s.height - s.top
                            }
                            if (a += this.yOffset, this.underlineInfos.length || this.strikeInfos.length) {
                                this.textNodeBuff && this.textNodeBuff.commit();
                                var l = this.linebase,
                                    c = l.renderInfo || l.parent.renderInfo;
                                ae.render(r, a, this.underlineInfos, this.canvas, c, l), H.render(r, a, this.canvas, this.strikeInfos, c, l)
                            }
                            window.APP.data.doc.viewSettings.isShowHiddenText() && (window.APP.data.doc.useCoreTypo || ot.render(r, a, this.canvas, t)), i && (r.restoreAlpha(), this.textNodeBuff && this.textNodeBuff.restoreAlpha())
                        }
                    }, {
                        key: "renderChars",
                        value: function(e, t, n) {
                            var r = this.linebase.papx,
                                i = {
                                    line: this.linebase,
                                    baseline: this.baseline,
                                    lineHeight: this.rect.size.height,
                                    coor_pos2view: n,
                                    host: at.a.findHost(this.linebase),
                                    cell: at.a.findCell(this.linebase),
                                    papShd: r && {
                                        shading_back_color: r.shading_back_color,
                                        shading_fill_color: r.shading_fill_color,
                                        shading_texture: r.shading_texture
                                    }
                                },
                                a = Number.MAX_VALUE,
                                o = -Number.MAX_VALUE;
                            a > o && (a = -Number.MAX_VALUE, o = Number.MAX_VALUE);
                            var s = rt.getInstance(this.canvas, this.ctx, this.data, i, this.textflow, this.linebase, this.baseFont, this.typoContext, this.iGetCtx, this.textNodeBuff, this.yOffset),
                                l = this.data.selection.selRevision.activeRevisionInfo.activeRevision;
                            t.forEach((function(e) {
                                var t = e.x;
                                t >= o || (t + e.widthSum <= a || e.zone && e.zone.isEqZone || s.render(e, a, o, l))
                            }))
                        }
                    }, {
                        key: "renderEnclosure",
                        value: function() {
                            var e = this,
                                t = this.enclosures,
                                n = this.textCtx,
                                r = this.yOffset;
                            t && t.forEach((function(t) {
                                if (0 !== t.border.borderType && t.rect.size.width > 0) {
                                    var i = t.rect,
                                        a = t.border,
                                        o = i.top,
                                        s = i.bottom,
                                        l = i.left,
                                        c = i.right;
                                    n.markRestore();
                                    var d = Math.max(Math.round(a.borderSize), 1),
                                        h = d % 2 == 0 ? 0 : .5,
                                        u = {
                                            lineStyle: zn(a.borderType),
                                            color: a.borderColor,
                                            width: 15 * d
                                        },
                                        f = {
                                            nRowCount: 1,
                                            nCloCount: 1,
                                            vertLines: [u, u],
                                            horzLines: [u, u],
                                            xPos: [],
                                            yPos: []
                                        };
                                    f.xPos.push(l - d), f.xPos.push(c + d), f.yPos.push(o + h + r - d), f.yPos.push(s + r + d);
                                    var v = jn(f);
                                    Wn(e.iGetCtx.canvas, n, v), n.restoreStyle()
                                }
                            }))
                        }
                    }, {
                        key: "isSnippetLine",
                        get: function() {
                            return this.linebase.is_frame_line
                        }
                    }, {
                        key: "range",
                        get: function() {
                            return this.linebase.range
                        }
                    }, {
                        key: "rect",
                        get: function() {
                            return this.linebase.rect
                        }
                    }, {
                        key: "baseline",
                        get: function() {
                            return this.linebase.baseline
                        }
                    }, {
                        key: "width",
                        get: function() {
                            return this.rect.right - this.rect.left
                        }
                    }, {
                        key: "height",
                        get: function() {
                            return this.rect.bottom - this.rect.top
                        }
                    }, {
                        key: "autonum",
                        get: function() {
                            return this.linebase.auto_num
                        }
                    }, {
                        key: "glyphGroupInfos",
                        get: function() {
                            return this.linebase.glyphGroupInfos
                        }
                    }, {
                        key: "enclosures",
                        get: function() {
                            return this.linebase.enclosures
                        }
                    }, {
                        key: "underlineInfos",
                        get: function() {
                            return this.linebase.underlineInfos
                        }
                    }, {
                        key: "strikeInfos",
                        get: function() {
                            return this.linebase.strikeInfos
                        }
                    }, {
                        key: "shadingBackColorInfos",
                        get: function() {
                            return this.linebase.shadingBackColorInfos
                        }
                    }, {
                        key: "highlightColorInfos",
                        get: function() {
                            return this.linebase.highlightColorInfos
                        }
                    }, {
                        key: "blink",
                        get: function() {
                            return this.linebase.blink
                        }
                    }, {
                        key: "coopSelColorInfos",
                        get: function() {
                            return this.linebase.coopSelColorInfos
                        }
                    }]), t
                }(p),
                Vn = function(e, t, n) {
                    e.forEach((function(e) {
                        t(e, n)
                    }))
                },
                Xn = function(e, t, n) {
                    var r = e.lines;
                    !r || r.length <= 0 || Vn(r, t, n)
                },
                qn = function(e, t, n) {
                    var r = e.lines;
                    !r || r.length <= 0 || r.forEach((function(e) {
                        e.arr && e.arr.length > 0 && e.arr.forEach((function(e) {
                            e && t(e, n)
                        }))
                    }))
                },
                Yn = function(e, t, n) {
                    var r = e.lines;
                    if (r && !(r.length <= 0)) {
                        var i = r[0],
                            a = e.symbolInfo;
                        if (a) {
                            var o = i.glyphGroupInfos[0],
                                s = o.x,
                                l = o.y,
                                c = i.glyphGroupInfos[0].isDocumentFieldHidden,
                                d = n.sublineRender.iGetCtx.getCtx("main-content");
                            if (d.save(), d.translate(0, n.yOffset), a.font) {
                                var h = l + i.baseline / 2 + e.symbolInfo.charHeight / 2;
                                d.fontFace = e.symbolInfo.font, d.fillStyle = e.symbolInfo.color, (e.subSwitchs.lc || e.subSwitchs.bc) && d.fillText(a.symbolChar, s - e.symbolInfo.charWidth, h), (e.subSwitchs.rc || e.subSwitchs.bc) && d.fillText(a.symbolChar, s + i.rect.width, h)
                            } else {
                                if (e.subSwitchs.lc || e.subSwitchs.bc || a.symbolChar == e.switch.defSymbol) {
                                    var u = a.leftSymbol;
                                    !c && u && u.render(d, !0)
                                }
                                if (e.subSwitchs.rc || e.subSwitchs.bc || a.symbolChar == e.switch.defSymbol) {
                                    var f = a.rightSymbol;
                                    !c && f && f.render(d, !0)
                                }
                            }
                            d.restore(), Vn(r, t, n)
                        }
                    }
                },
                Zn = function(e, t, n) {
                    var r = e.lines,
                        i = n.sublineRender.iGetCtx.getCtx("main-content");
                    i.save();
                    var a = void 0;
                    if (r && r.length <= 0) {
                        var o = e.parent.glyphGroupInfos.find((function(t) {
                            return t.zone == e && t.zone.typoRange.pos == e.typoRange.pos
                        }));
                        a = {
                            x: o.x + o.widthSum,
                            y: o.y
                        }
                    } else a = {
                        x: r[0].glyphGroupInfos[0].x,
                        y: r[0].glyphGroupInfos[0].y
                    };
                    var s = e.lineWidth - e.dSwitchWidth,
                        l = e.parent.baseline;
                    if (e.subSwitchs.li) {
                        var c = {
                                x: a.x + e.dSwitchWidth,
                                y: a.y + l
                            },
                            d = {
                                x: c.x - s,
                                y: c.y
                            };
                        i.moveTo(Math.ceil(d.x), Math.ceil(d.y) + .5), i.lineTo(Math.ceil(c.x), Math.ceil(c.y) + .5), i.lineWidth = 1;
                        var h = e.parent.glyphGroupInfos.find((function(t) {
                            return t.zone == e && t.zone.typoRange.pos == e.typoRange.pos
                        }));
                        i.strokeStyle = h && h.font_color ? h.font_color : "#000000", i.stroke()
                    }
                    i.restore(), Vn(r, t, n)
                },
                Qn = function(e, t, n) {
                    var r = e.lines;
                    if (r && !(r.length <= 0)) {
                        var i = e.numline ? e.numline.rect.width : e.denline.rect.width,
                            a = e.denline ? e.denline.rect.width : e.numline.rect.width,
                            o = Math.max(i, a),
                            s = n.sublineRender.iGetCtx.getCtx("main-content");
                        s.save();
                        var l = void 0;
                        l = e.numline && e.denline ? Math.min(e.numline.glyphGroupInfos[0].x, e.denline.glyphGroupInfos[0].x) : e.numline ? e.numline.glyphGroupInfos[0].x : e.denline.glyphGroupInfos[0].x;
                        var c = n.yOffset + (e.numline ? e.numline.glyphGroupInfos[0].y + e.numline.baseHeight : e.denline.glyphGroupInfos[0].y),
                            d = e.parent.glyphGroupInfos.find((function(t) {
                                return t.zone == e && t.zone.typoRange.pos == e.typoRange.pos
                            }));
                        d.isDocumentFieldHidden || (s.moveTo(Math.ceil(l), Math.ceil(c) - .5), s.lineTo(Math.ceil(l + o), Math.ceil(c) - .5)), s.lineWidth = 1, s.strokeStyle = d && d.font_color ? d.font_color : "#000000", s.stroke(), s.restore(), Vn(r, t, n)
                    }
                },
                Jn = function(e, t, n) {
                    var r = e.lines;
                    if (r && !(r.length <= 0)) {
                        var i = r[0],
                            a = r[1],
                            o = r[2],
                            s = e.switchProp.color,
                            l = e.switch.measureSymbol(e, i, a, o, e.symbolline),
                            c = l.symbolPoint,
                            d = l.symbolWidth,
                            h = l.symbolHeight,
                            u = n.sublineRender.iGetCtx.getCtx("main-content");
                        if (u.save(), e.symbolline) t(e.symbolline, n);
                        else {
                            var f = e.switchProp.data;
                            i.glyphGroupInfos[0].isDocumentFieldHidden || function(e, t, n, r, i, a, o) {
                                var s = a.commands,
                                    l = r / a.viewboxSize.width,
                                    c = i / a.viewboxSize.height;
                                e.fillStyle = o, e.translate(t, n), e.scale(l, c), e.beginPath(), s.forEach((function(t) {
                                    var n = t.cmd,
                                        r = t.args;
                                    switch (n) {
                                        case "M":
                                            e.moveTo(r[0], r[1]);
                                            break;
                                        case "C":
                                            e.bezierCurveTo(r[0], r[1], r[2], r[3], r[4], r[5]);
                                            break;
                                        case "L":
                                            e.lineTo(r[0], r[1]);
                                            break;
                                        case "Q":
                                            e.quadraticCurveTo(r[0], r[1], r[2], r[3]);
                                            break;
                                        case "S":
                                            e.bezierCurToContinue(r[0], r[1], r[2], r[3]);
                                            break;
                                        case "Z":
                                            e.closePath()
                                    }
                                })), e.fill()
                            }(u, c.x, c.y + n.yOffset, d, h, f, s)
                        }
                        u.restore(), Vn(r, t, n)
                    }
                },
                Kn = function(e, t, n) {
                    var r = e.lines;
                    if (r && !(r.length <= 0)) {
                        var i = n.sublineRender.iGetCtx.getCtx("main-content"),
                            a = e.parent.glyphGroupInfos.find((function(t) {
                                return t.zone == e && t.zone.typoRange.pos == e.typoRange.pos
                            })),
                            o = a && a.font_color ? a.font_color : "#000000";
                        if (e.hasRoot) {
                            var s = 2 == r.length ? r[1] : r[0],
                                l = e.switch.getRootInfo(s.baseHeight),
                                c = {
                                    x: s.glyphGroupInfos[0].x,
                                    y: Math.ceil(s.glyphGroupInfos[0].y - 1) + .5 + n.yOffset
                                },
                                d = [{
                                    x: c.x + s.rect.width,
                                    y: c.y
                                }, {
                                    x: c.x,
                                    y: c.y
                                }, {
                                    x: c.x - (l.topHalf - l.secHalf / 2),
                                    y: c.y + s.baseHeight
                                }, {
                                    x: c.x - l.topHalf,
                                    y: c.y + l.topHalf
                                }, {
                                    x: c.x - (l.topHalf + l.gap),
                                    y: c.y + s.baseHeight / 2
                                }];
                            if (i.save(), !a.isDocumentFieldHidden) {
                                i.moveTo(d[0].x, d[0].y);
                                for (var h = 1; h < d.length; h++) i.lineTo(d[h].x, d[h].y)
                            }
                            i.lineWidth = 1, i.strokeStyle = o, i.stroke(), i.restore()
                        }
                        Vn(r, t, n)
                    }
                },
                $n = function(e, t, n) {
                    var r = function(e, t) {
                            var n = t.begin,
                                r = t.end;
                            e.moveTo(Math.ceil(n.x), Math.ceil(n.y) + .5), e.lineTo(Math.ceil(r.x), Math.ceil(r.y) + .5)
                        },
                        i = function(e, t) {
                            var n = t.begin,
                                r = t.end;
                            e.moveTo(Math.ceil(n.x) + .5, Math.ceil(n.y)), e.lineTo(Math.ceil(r.x) + .5, Math.ceil(r.y + 1))
                        },
                        a = e.lines,
                        o = void 0,
                        s = void 0,
                        l = e.parent.glyphGroupInfos.find((function(t) {
                            return t.zone == e && t.zone.typoRange.pos == e.typoRange.pos
                        }));
                    if (!a || a.length <= 0) o = {
                        width: e.realWidth,
                        height: e.realHeight
                    }, s = {
                        x: l.x + e.switch.boundEx.w / 8,
                        y: (e.heightInfo ? e.heightInfo.maxAscent : e.parent.baseline) - e.switch.boundEx.h / 4
                    };
                    else {
                        for (var c = 0, d = 0, h = 0; h < a.length; h++) a[h].baseHeight > c && (d = h, c = a[h].baseHeight);
                        var u = a[0],
                            f = a[d];
                        o = {
                            width: e.realWidth + 2 * e.switch.boundEx.w / 3,
                            height: e.realHeight + e.switch.boundEx.h / 3
                        }, s = {
                            x: u.glyphGroupInfos[0].x - e.switch.boundEx.w / 3,
                            y: f.glyphGroupInfos[0].y - e.switch.boundEx.h / 4 + n.yOffset
                        }
                    }
                    var v = n.sublineRender.iGetCtx.getCtx("main-content");
                    v.save();
                    var g = {
                            x: s.x,
                            y: s.y
                        },
                        p = {
                            x: s.x + o.width,
                            y: s.y
                        },
                        m = {
                            x: s.x,
                            y: s.y + o.height
                        },
                        y = {
                            x: s.x + o.width,
                            y: s.y + o.height
                        },
                        b = !0;
                    l.isDocumentFieldHidden || (e.subSwitchs.le && (r(v, {
                        begin: g,
                        end: m
                    }), b = !1), e.subSwitchs.ri && (r(v, {
                        begin: p,
                        end: y
                    }), b = !1), e.subSwitchs.to && (r(v, {
                        begin: g,
                        end: p
                    }), b = !1), e.subSwitchs.bo && (r(v, {
                        begin: m,
                        end: y
                    }), b = !1), b && (r(v, {
                        begin: g,
                        end: p
                    }), r(v, {
                        begin: m,
                        end: y
                    }), i(v, {
                        begin: g,
                        end: m
                    }), i(v, {
                        begin: p,
                        end: y
                    }))), v.lineWidth = 1, v.strokeStyle = l && l.font_color ? l.font_color : "#000000", v.stroke(), v.restore(), Vn(a, t, n)
                },
                er = function() {
                    function e() {
                        o()(this, e), this.switchMap = {
                            a: qn,
                            b: Yn,
                            d: Zn,
                            f: Qn,
                            i: Jn,
                            l: Xn,
                            o: Xn,
                            r: Kn,
                            s: Xn,
                            x: $n
                        }
                    }
                    return l()(e, [{
                        key: "lineSeek",
                        value: function(e, t, n) {
                            if (e.label && e.label == V.q) return t(e.line, n);
                            if (e.label) {
                                var r = this.switchMap[e.label];
                                if (r) return r(e, t, n)
                            }
                        }
                    }, {
                        key: "render",
                        value: function(e, t, n, r, i, a, o) {
                            var s = this,
                                l = {
                                    isTaskListDone: n,
                                    sublineRender: r,
                                    typoContext: i,
                                    baseFont: a,
                                    yOffset: o
                                };
                            if (e.error) {
                                var c = r.iGetCtx.getCtx("main-content");
                                if (c) {
                                    c.save(), c.fontFace = e.errorInfo.font;
                                    var d = e.parent.glyphGroupInfos.find((function(t) {
                                        return t.zone == e && t.zone.typoRange.pos == e.typoRange.pos
                                    }));
                                    return c.fillText(e.errorInfo.code, d.x, d.y + e.parent.baseline + o), void c.restore()
                                }
                            }
                            this.lineSeek(e, (function e(t, r) {
                                t && t.inEqZone && t.isIgnore || (r.sublineRender.render(t, r.typoContext, n, a, o), t.zones && t.zones.length > 0 && t.zones.forEach((function(t) {
                                    t.isEqZone && s.lineSeek(t, e, r)
                                })))
                            }), l)
                        }
                    }]), e
                }(),
                tr = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, [{
                        key: "render",
                        value: function(e, t, n, r, i, a, o) {
                            if (this.renderLeftBracket(r, e, o), this.renderRightBracket(r, e, o), !e.renderWithOutLine(t)) {
                                var s = function(e, t) {
                                    e.forEach((function(e) {
                                        e.beginOffset += t, e.endOffset += t
                                    }))
                                };
                                e.updateLinesRange(), s(e.firstLine.glyphGroupInfos, t.range.pos - e.firstLine.range.pos), s(e.secondLine.glyphGroupInfos, t.range.pos - e.secondLine.range.pos), r.render(e.firstLine, i, n, a, o), r.render(e.secondLine, i, n, a, o), s(e.firstLine.glyphGroupInfos, e.firstLine.range.pos - t.range.pos), s(e.secondLine.glyphGroupInfos, e.secondLine.range.pos - t.range.pos)
                            }
                        }
                    }, {
                        key: "renderLeftBracket",
                        value: function(e, t, n) {
                            var r = t.leftBracket;
                            if (r) {
                                var i = e.textCtx;
                                i.save(), i.textAlign = "start", i.fontFace = t.bracketFontArg, i.fillText(r, t.firstLine.rect.left - t.bracketWidth, t.parent.rect.top + t.parent.baseline + n), i.restore()
                            }
                        }
                    }, {
                        key: "renderRightBracket",
                        value: function(e, t, n) {
                            var r = t.rightBracket;
                            if (r) {
                                var i = e.textCtx;
                                i.save(), i.textAlign = "start", i.fontFace = t.bracketFontArg, i.fillText(r, t.firstLine.rect.right, t.parent.rect.top + t.parent.baseline + n), i.restore()
                            }
                        }
                    }]), e
                }(),
                nr = n("aca5");
            var rr = function() {
                    function e() {}
                    return e.render = function(e, t, n, r, i, a, o) {
                        var s = e.innerLine,
                            l = e.getPartRange().pos;
                        s.range.reset(l, l + s.range.len);
                        var c = function(e, t) {
                            return t.glyphGroupInfos.find((function(t) {
                                return t.zone === e
                            }))
                        }(e, t);
                        r.textNodeBuff.commit();
                        var d = r.textNodeBuff.ctx;
                        d.save();
                        var h, u = s.rect,
                            f = u.width,
                            v = u.height,
                            g = Object(nr.h)(t).textflow.isTransposeCoor,
                            p = Object(X.a)(t.papx, g),
                            m = s.glyphGroupInfos[0].metrics.measureDescent,
                            y = t.rect.top + t.baseline + o;
                        switch (p) {
                            case Te.d:
                                h = y + f + m;
                                break;
                            case Te.c:
                                h = y + (e.compress ? m + f / 2 : m);
                                break;
                            case Te.b:
                                h = t + m;
                                break;
                            default:
                                h = y + (e.compress ? -t.glyphGroupInfos.metrics.ascent + (t.glyphGroupInfos.metrics.ascent + t.glyphGroupInfos.metrics.descent) / 2 : 0) + (!e.compress && f < v ? m : m + f / 2)
                        }
                        d.translate(c.x, h), d.rotate(270 * Math.PI / 180), r.render(s, i, n, a, 0), r.textNodeBuff.commit(), d.restore()
                    }, e
                }(),
                ir = n("c71e"),
                ar = n("6ce1"),
                or = n("49c6"),
                sr = n("247d"),
                lr = n("1f84"),
                cr = n("7c28"),
                dr = n("cd3d"),
                hr = n("897a"),
                ur = n("9d33"),
                fr = n("4fa3"),
                vr = n("313e"),
                gr = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, null, [{
                        key: "render",
                        value: function(e, t, n, r, i, a, o) {
                            var s = r.canvas;
                            if (s.getCheckBoxFormId) {
                                var l = t.glyphGroupInfos.find((function(t) {
                                        return t.zone === e
                                    })),
                                    c = r.textCtx;
                                c.save();
                                var d = l.metrics,
                                    h = t.rect.left + l.offsetX,
                                    u = t.rect.top + o;
                                c.use(s.getCheckBoxFormId(e.getCheck()), h, u + t.baseline - d.ascent, {
                                    width: l.mi.width,
                                    height: d.height,
                                    stroke: l.font_color || "#000",
                                    opacity: n ? .4 : 1
                                }), c.restore()
                            } else console.warn("checkboxform not supported render.")
                        }
                    }]), e
                }(),
                pr = n("1254"),
                mr = function(e) {
                    function t() {
                        o()(this, t);
                        var e = u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this));
                        return e.sublineRender = new Hn, e
                    }
                    return v()(t, e), l()(t, [{
                        key: "reset",
                        value: function(e, t, n, r, i, a, o) {
                            this._init(e, t, null), this.iGetCtx = a, this.textflow = n, this.data = r, this.textpageBaseFont = i, this.textNodeBuff = o, this.sublineRender.reset(e, t, n, r, a, o), this.autoNumRender && this.autoNumRender.reset(e, a.getCtx("main-content"), this.data, o)
                        }
                    }, {
                        key: "isNeedClip",
                        value: function(e) {
                            if (!e) return !1;
                            var t = e.getProp("line_spacing");
                            if (t.def) return !1;
                            var n = t.val.rule;
                            if ("exact" === n) return !0;
                            var r = t.val.value;
                            if ("auto" === n) {
                                if (r >= 100) return !1;
                                if (0 === r) return !0;
                                var i = this.line.viewPage.section;
                                if (!i) return this.line.viewPage.layoutType === pr.c.StylePreviewPage;
                                var a = i.getSnapMode();
                                if (!dr.a.isUpdateChannelByAlignGrid({
                                        gridMode: a,
                                        snapToGrid: e.getPropVal("snap_to_grid")
                                    })) return !0
                            }
                            return !1
                        }
                    }, {
                        key: "render",
                        value: function(e, t) {
                            var n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : 0;
                            if (!e.isHidden) {
                                this.node = this.line = e, this.typoContext = t;
                                var r = this.iGetCtx.getCtx("main-content"),
                                    i = this.line.papx || this.line.sublines && this.line.sublines[0] && this.line.sublines[0].papx,
                                    a = !1;
                                if (this.isNeedClip(i)) {
                                    var o = this.line.renderRect.height,
                                        s = this.line.parent,
                                        l = s && s.textflow.corX,
                                        c = s && s.parent,
                                        d = c && (c.outer_rect || c.rect),
                                        h = c && ("T2B" == l || "B2T" === l ? d.height : d.width) || this.line.rect.width,
                                        u = this.line.renderRect,
                                        f = s.textflow.isReverseLine,
                                        v = this.line.rect.left - h,
                                        g = f ? s.rect.width - u.top - u.height : u.top,
                                        p = this.line.rect.width + 2 * h;
                                    this.textNodeBuff && this.textNodeBuff.commit(), r.save(), r.clipRect(v, g + n, p, o), a = !0, e.clipInfo = new vr.a({
                                        left: v,
                                        top: g + n,
                                        right: v + p,
                                        bottom: g + n + o
                                    })
                                }
                                if (this.showParagraphPagingMark(i)) {
                                    var m = this.line.rect.height,
                                        y = void 0,
                                        b = this.getTextpage().rect;
                                    y = "T2B" === this.textflow.corX || "B2T" === this.textflow.corX ? b.height : b.width;
                                    var w = void 0;
                                    w = this.textflow.isReverseLine ? b.width - this.line.rect.top - this.line.rect.height + (m - 4) / 2 + n : (m - 4) / 2 + this.line.rect.top + n;
                                    var x = r.fillStyle;
                                    r.fillStyle = "#000000", r.fillRect(-8, w, 4, 4), r.fillRect(y + 4, w, 4, 4), r.fillStyle = x
                                }
                                var k = void 0,
                                    S = void 0;
                                if (this.line.sublines && this.line.sublines.length) this.line.sublines.some((function(e) {
                                    if (e.glyphGroupInfos && e.glyphGroupInfos.length && (e.glyphGroupInfos.some((function(e) {
                                            if (k = e.font) {
                                                var t = e.font_color;
                                                return S = "" + (t || "#000000"), !0
                                            }
                                        })), k)) return !0
                                }));
                                else {
                                    var _ = this.line.glyphGroupInfos;
                                    _ && _.some((function(e) {
                                        if (k = e.font) {
                                            var t = e.font_color;
                                            return S = "" + (t || "#000000"), !0
                                        }
                                    }))
                                }
                                k && r.setTextlineBaseFont && (this.baseFont = r.setTextlineBaseFont(k, S, this.textpageBaseFont)), this.baseFont = this.textpageBaseFont;
                                var C = this.autonum,
                                    P = C ? C.getAutoNumListInfo() : this._autoNumListInfo,
                                    R = P && P.isTaskList && P.index == I.a;
                                C && this.shouldRenderAutoNum && this.renderAutoNum(C, P, n), this.line.sublines && this.line.sublines.length > 0 ? this.renderSublines(R, n) : this.renderLinebase(this.line, R, n), a && (this.textNodeBuff.commit(), r.restore())
                            }
                        }
                    }, {
                        key: "renderAutoNum",
                        value: function(e, t, n) {
                            var r = (this.sublines ? this.sublines[0].auto_num_pos : this.line.auto_num_pos) || lr.a.ZERO(),
                                i = this.typoContext;
                            i.enter(this.line);
                            var a = 0;
                            this.textflow.isReverseLine && (a = this.getTextpage().rect.width - this.line.rect.top - this.line.rect.height - this.line.rect.top);
                            var o = lr.a.initWithOrigin({
                                x: r.x,
                                y: r.y + a + n
                            });
                            this.autoNumRender || (this.autoNumRender = new le(this.canvas, this.iGetCtx.getCtx("main-content"), this.data, this.textNodeBuff)), this.autoNumRender.render(e, t.isTaskList ? {} : this.autoNumChpx, t, this.baseFont, i, o, n), i.exit()
                        }
                    }, {
                        key: "showParagraphPagingMark",
                        value: function(e) {
                            if (!this.line.is_para_first) return !1;
                            if (e && (e.keep_next || e.keep_lines || e.page_break_before)) {
                                if (!window.APP.data.doc.viewSettings.isShowParaMarks()) return !1;
                                var t = this.getTextpage();
                                return t instanceof fr.a || t instanceof g.b
                            }
                            return !1
                        }
                    }, {
                        key: "renderSublines",
                        value: function(e, t) {
                            var n = this;
                            this.sublines.forEach((function(r) {
                                r.range.len > 0 && n.renderSubLine(r, e, t)
                            }))
                        }
                    }, {
                        key: "renderLinebase",
                        value: function(e, t, n) {
                            this.renderSubLine(e, t, n)
                        }
                    }, {
                        key: "renderSubLine",
                        value: function(e, t, n) {
                            var r = this;
                            this.sublineRender.render(e, this.typoContext, t, this.baseFont, n), e.zones && e.zones.forEach((function(i) {
                                r.renderZone(i, e, t, r.sublineRender, r.typoContext, r.baseFont, n)
                            }))
                        }
                    }, {
                        key: "renderZone",
                        value: function(e, t, n, r, i, a, o) {
                            switch (e.type) {
                                case ur.b.TwoLinesInOne:
                                    this.tliozoneRender || (this.tliozoneRender = new tr), this.tliozoneRender.render(e, t, n, r, i, a, o);
                                    break;
                                case ur.b.EQField:
                                    this.eqzoneRender || (this.eqzoneRender = new er), this.eqzoneRender.render(e, t, n, r, i, a, o);
                                    break;
                                case ur.b.HorzVert:
                                    rr.render(e, t, n, r, i, a, o);
                                    break;
                                case ur.b.FormCheckBox:
                                    gr.render(e, t, n, r, i, a, o)
                            }
                        }
                    }, {
                        key: "autonum",
                        get: function() {
                            return this.line.auto_num
                        }
                    }, {
                        key: "sublines",
                        get: function() {
                            return this.line.sublines
                        }
                    }, {
                        key: "_autoNumListInfo",
                        get: function() {
                            if (this.line.papx && !this.line.papx.hasAutoNum()) return !1;
                            var e = this.line;
                            this.line.sublines && this.line.sublines.length > 0 && (e = this.line.sublines[0]);
                            var t = new hr.a({
                                papxs: [{
                                    prop: e.papx
                                }],
                                doc: this.data.doc
                            });
                            if (t.indexInfo.type === sr.a) switch (t.indexInfo.index) {
                                case I.a:
                                case I.b:
                                    return {
                                        isTaskList: !0, index: t.indexInfo.index
                                    };
                                case or.b:
                                case or.f:
                                case or.e:
                                case or.g:
                                case or.d:
                                case or.a:
                                case or.c:
                                    return {
                                        isBullet: !0, index: t.indexInfo.index
                                    }
                            }
                            return {
                                isTaskList: !1,
                                isBullet: !1,
                                isNumbering: t.isNumbering
                            }
                        }
                    }, {
                        key: "_autoNumChpx",
                        get: function() {
                            var e = this.line.auto_num.chpx;
                            if (!e) {
                                var t = this.line.range.pos,
                                    n = this.data.doc.getDataLogic("final"),
                                    r = n.getPapx(t),
                                    i = this.data.doc.autoNumMgr,
                                    a = r.prop.list_id,
                                    o = r.prop.hasAutoNum() && i.findAutoNum(a);
                                if (o) {
                                    var s = r.prop.list_level;
                                    o.levels.length > 0 && s >= o.levels.length && (s = o.levels.length - 1), o.levels[s].chpx && (e = o.levels[s].chpx.duplicate())
                                }
                                var l = n.getChpx(r.pos + r.len, b.b.Exclude).prop;
                                e && l ? cr.a.union(l, e) : e = e || l
                            }
                            return e
                        }
                    }, {
                        key: "shouldRenderAutoNum",
                        get: function() {
                            var e = this._autoNumChpx;
                            return 0 != parseInt(e.getPropVal("font_size_normal") || e.getPropVal("font_size_cs"), 10)
                        }
                    }, {
                        key: "autoNumChpx",
                        get: function() {
                            var e = this._autoNumChpx,
                                t = Object(Y.j)(parseInt(e.getPropVal("font_size_normal") || e.getPropVal("font_size_cs"), 10)) || 14,
                                n = ir.d.DOCCharTypeFastDetecter,
                                r = this.line.auto_num,
                                i = "";
                            if (r.text.length) {
                                var a = void 0;
                                switch (n.getUnicodeCharItem(r.text[0].charCodeAt(0)).charClass) {
                                    case ir.a.CC_FarEast:
                                        a = e.getPropVal("font_name_asia_east");
                                        break;
                                    case ir.a.CC_Ascii:
                                        a = e.getPropVal("font_name_ascii");
                                        break;
                                    case ir.a.CC_Shared:
                                        var o = e.getPropVal("share_hint");
                                        o === ar.c ? a = e.getPropVal("font_name_asia_east") : o === ar.a ? a = e.getPropVal("font_name_complex") : o === ar.b && (a = e.getPropVal("font_name_ftcbi"));
                                        break;
                                    case ir.a.CC_NoFarEast:
                                        a = e.getPropVal("font_name_complex");
                                        break;
                                    case ir.a.CC_Complex:
                                        a = e.getPropVal("font_name_ftcbi");
                                        break;
                                    default:
                                        a = e.getPropVal("font_name_complex")
                                }
                                i = this.data.doc.fonttable.getName(a), window.APP.fontServer.requestLoadFontResource({
                                    family: i
                                }, this.line.range)
                            }
                            for (var s = !1, l = 0; l < r.text.length; ++l) {
                                var c = r.text.charCodeAt(l);
                                if (c >= 61440 && c <= 61695) {
                                    s = !0;
                                    break
                                }
                            }
                            var d = !s && e.getPropVal("italic") ? "italic" : "normal",
                                h = !s && e.getPropVal("bold") ? "bold" : "normal";
                            return {
                                fontFamily: i,
                                fontSize: t,
                                fontWeight: h,
                                fontStyle: d,
                                script_pos: e.script_pos,
                                font: (d + " " + h + " " + t + 'px "' + i + '"').trim(),
                                fontColor: e.getPropVal("font_color") ? e.getPropVal("font_color") : "#000000",
                                _chpx: e
                            }
                        }
                    }]), t
                }(p),
                yr = n("6b6f"),
                br = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, null, [{
                        key: "render",
                        value: function(e, t) {
                            var n = t.layers;
                            if (n) {
                                var r = void 0,
                                    i = void 0;
                                n.topCards && n.topCards.forEach((function(a) {
                                    a.isWrap && (r || (r = e.getCtx("wrap"), n.renderInfo || (n.renderInfo = {}), i = n.renderInfo.svgNode, n.renderInfo.svgNode = r.save("cell-layers", i), i ? i.setAttribute("transform", "translate(" + Math.round(t.rect.left + t.parent.rect.left) + ", " + Math.round(t.rect.top) + ")") : r.translate(Math.round(t.rect.left + t.parent.rect.left), Math.round(t.rect.top)), r.resetInsertPos()), a.renderInfo ? r.seekNextInsertPos() : (a.renderInCell = !0, a.renderInfo = {
                                        svgNode: r.save("shape_" + a.shape_tree_type + "_" + a.id),
                                        needFirstRender: !0
                                    }, r.restore()))
                                })), r && r.restore(!1, !!i)
                            }
                        }
                    }]), e
                }(),
                wr = n("1a5c"),
                xr = function(e) {
                    function t() {
                        o()(this, t);
                        var e = u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this));
                        return e._docTextpageRender = new ki, e
                    }
                    return v()(t, e), l()(t, [{
                        key: "getCtx",
                        value: function(e) {
                            var t = this._ctxs[e];
                            if (!t) {
                                t = this._ctxs[e] = this.parentIGetCtx.getCtx(e);
                                var n = this.renderInfo && this.renderInfo.renderSvgs && this.renderInfo.renderSvgs[e];
                                "revision-lines" === e ? t.save(null, n) : this._doSaveAndClip(t, n)
                            }
                            return t
                        }
                    }, {
                        key: "reset",
                        value: function(e, t, n, r) {
                            this._init(e, t, null), this.parentIGetCtx = r, this.data = n, this.isMobile = window.APP.isMobileMode() || window.APP.isWebMode(), this._ctxs = {}
                        }
                    }, {
                        key: "render",
                        value: function(e, t, n, r, i) {
                            var a = this;
                            this.cell = this.node = e, this.tableStyle = t, this.style = n, this.typoContext = r, e.renderInfo || (e.renderInfo = {
                                renderUnits: {},
                                renderSvgs: {}
                            }), this.typoContext.enter(this.cell);
                            var o = _.a.getRectByRectAndOffset(this.style.shd_rect, {
                                    x: this.typoContext.position.x,
                                    y: 0
                                }),
                                s = this.renderCellBackground(o),
                                l = r.outShd;
                            s && (r.outShd = s), this.cell.is_diag_cell ? this.cell.diagCell.pages.forEach((function(e) {
                                a.docTextpageRender.render(e, !1, r, {
                                    yOffset: i
                                })
                            })) : this.cell.cell_page && this.docTextpageRender.render(this.cell.cell_page, !1, r, {
                                yOffset: i
                            }), r.outShd = l, br.render(this, this.cell), this.typoContext.exit(), this._commitCtxs(), delete e.renderInfo.expired
                        }
                    }, {
                        key: "_commitCtxs",
                        value: function() {
                            var e = this;
                            Object.keys(this._ctxs).forEach((function(t) {
                                var n = e._ctxs[t],
                                    r = n.currentNode;
                                n.restore(!0) && (e.renderInfo.renderSvgs[t] = r)
                            }))
                        }
                    }, {
                        key: "_doSaveAndClip",
                        value: function(e, t) {
                            var n = e.save(null, t);
                            if (!t) {
                                var r = this.mergeType,
                                    i = this.cell.parent,
                                    a = i && i.parent && i.parent.lines,
                                    o = i.rect.height,
                                    s = Math.round(i.maxBottomBorder || 0);
                                if (r === yr.e.FIRST || a && 0 !== a.length && a[0] === i) {
                                    var l = this.lastMergeCell;
                                    if (l && l.parent) o = l.parent.rect.bottom - i.rect.top
                                }
                                var c = this.cell.rect.left + i.rect.left,
                                    d = this.cell.rect.top,
                                    h = this.cell.rect.width,
                                    u = Math.max(0, o - s);
                                e.clipRect(c, d, h, u)
                            }
                            return n
                        }
                    }, {
                        key: "renderCellBackground",
                        value: function(e) {
                            if (this.style.shd) {
                                if (yr.e.MIDDLE === this.mergeType || yr.e.LAST === this.mergeType) {
                                    var t = this.cell.parent,
                                        n = t && t.parent && t.parent.lines;
                                    if (!n || 0 === n.length || n[0] !== t) return
                                }
                                var r = this.style.shd,
                                    i = r.backColor,
                                    a = r.foreColor,
                                    o = r.colorStyle;
                                if (!(o < 0)) {
                                    if (0 === o && i.hex) {
                                        var s = lt.b[i.hex];
                                        if (i.hex >> 24 == 0 || "AutoBkColor" === s || "TransparentColor" === s) return
                                    }
                                    var l = {
                                        back: new lt.c(i).color,
                                        fill: new lt.c(a).color,
                                        texture: o,
                                        type: "papx_shadings"
                                    };
                                    if (null === l.back && (l.back = "#ffffff"), null === l.fill && (l.fill = "#ffffff"), !this.cell.renderInfo.renderSvgs["cell-shd"]) {
                                        var c = this.getCtx("cell-shd"),
                                            d = c.save();
                                        c.markRestore(), Object(nr.m)(Object(nr.k)([e]), c, l, this.canvas), c.restoreStyle(), c.restore(), this.cell.renderInfo.renderSvgs["cell-shd"] = d
                                    }
                                    return l
                                }
                            }
                        }
                    }, {
                        key: "renderInfo",
                        get: function() {
                            return this.node.renderInfo
                        }
                    }, {
                        key: "docTextpageRender",
                        get: function() {
                            return this._docTextpageRender.reset(this.canvas, null, this.data, this), this._docTextpageRender
                        }
                    }, {
                        key: "mergeType",
                        get: function() {
                            return this.cell.merge_type
                        }
                    }, {
                        key: "posType",
                        get: function() {
                            return this.cell.pos_type
                        }
                    }, {
                        key: "range",
                        get: function() {
                            return this.cell.cell_page ? this.cell.cell_page.range : null
                        }
                    }, {
                        key: "linePosType",
                        get: function() {
                            return this.cell.parent.position_in_page
                        }
                    }, {
                        key: "lastMergeCell",
                        get: function() {
                            return Object(wr.i)(this.cell)
                        }
                    }]), t
                }(p),
                kr = n("2879"),
                Sr = function(e) {
                    function t() {
                        o()(this, t);
                        var e = u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this));
                        return e.cellRender = new xr, e
                    }
                    return v()(t, e), l()(t, [{
                        key: "getCtx",
                        value: function(e) {
                            var t = this._ctxs[e];
                            if (!t) {
                                this._ctxs[e] = t = this.parentIGetCtx.getCtx(e);
                                var n = this.renderInfo && this.renderInfo.renderSvgs && this.renderInfo.renderSvgs[e];
                                t.save(null, n), n || t.translate(0, this.node.rect.top)
                            }
                            return t
                        }
                    }, {
                        key: "reset",
                        value: function(e, t, n, r) {
                            this._init(e, t, null), this.parentIGetCtx = r, this.data = n, this._ctxs = {}
                        }
                    }, {
                        key: "_commitCtxs",
                        value: function() {
                            var e = this,
                                t = this.node.parent.renderInfo,
                                n = this.node.rect.top,
                                r = Object.keys(this._ctxs),
                                i = this.node.renderInfo;
                            r.forEach((function(r) {
                                var a = e._ctxs[r],
                                    o = a.currentNode;
                                a.restore(!0) && (i.renderSvgs[r] = o, t.renderUnits[r] || (t.renderUnits[r] = []), t.renderUnits[r].push({
                                    y: n,
                                    lineRenderInfos: [i],
                                    svgNode: o
                                }))
                            }))
                        }
                    }, {
                        key: "render",
                        value: function(e, t) {
                            this.node = this.linebase = e, e.renderInfo || (e.renderInfo = {
                                renderUnits: {},
                                renderSvgs: {}
                            }), e.renderInfo.renderUnits || (e.renderInfo.renderUnits = {}), e.renderInfo.renderSvgs || (e.renderInfo.renderSvgs = {}), this.typoContext = t, t.enter(this.linebase), this._render(), t.exit()
                        }
                    }, {
                        key: "_render",
                        value: function() {
                            var e = this,
                                t = this.linebase.tablecells,
                                n = kr.a.init(this.linebase, this.data),
                                r = this.cellRender,
                                i = this.typoContext,
                                a = this.canvas,
                                o = this.data,
                                s = -this.linebase.rect.top;
                            t.forEach((function(t, l) {
                                var c = n.getCellStyle(l, t);
                                t.style = c, r.reset(a, null, o, e), r.render(t, n, c, i, s)
                            })), this._commitCtxs()
                        }
                    }, {
                        key: "renderInfo",
                        get: function() {
                            return this.node.renderInfo
                        }
                    }]), t
                }(p),
                _r = n("0274"),
                Cr = n("134e"),
                Pr = n.n(Cr),
                Ir = n("0e0c"),
                Rr = n("bcd0"),
                Mr = n("618b"),
                Tr = new(function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, [{
                        key: "render",
                        value: function(t, n) {
                            var r = this,
                                i = void 0,
                                a = void 0,
                                o = t.renderInfo.renderUnits["table-border"] || [],
                                s = function() {
                                    if (i) {
                                        var s = void 0,
                                            l = 0,
                                            c = void 0,
                                            d = void 0,
                                            h = !1;
                                        if (window.APP.data.typoMode !== Rr.a.MODE_PC && window.APP.data.typoMode !== Rr.a.MODE_PAGINATION && t.parent.layoutType === pr.c.MobilePage) {
                                            h = !0;
                                            var u = t.parent;
                                            l = Math.round(u.rect.bottom) - (Math.round(u.rect.top) + Math.round(u.rect.height)), u.renderInfo.extendHeightForTableBorder = l;
                                            var f = !u._nextTable && t.lines[t.lines.length - 1].isLastTable;
                                            d = u.getTableWidth(), u._prevTable ? (s = f ? Ir.d : Ir.c, c = e.getLastTableBottomBorder(u._prevTable)) : s = f ? Ir.b : Ir.a
                                        }
                                        var v = Object(wr.f)("range");
                                        "object" === (void 0 === v ? "undefined" : Pr()(v)) && null !== v ? Object(wr.n)("renderDashedBorder", i.some((function(e) {
                                            return e.range && e.range.begin >= v.begin && e.range.end <= v.end
                                        }))) : Object(wr.n)("renderDashedBorder", !1);
                                        var g = r.processTableBorder(i, s, l, c, d, h);
                                        if (g.length) {
                                            a || (a = n.getCtx("table-border"));
                                            var p = !1,
                                                m = !1,
                                                y = i.map((function(e) {
                                                    var t = e.renderInfo;
                                                    return t.needRefreshTableBorder ? (p = !0, m = !0) : t.needRenderTableBorder ? p = !0 : m = !0, t
                                                }));
                                            if (p) {
                                                if (m)
                                                    for (var b = function(e) {
                                                            var t = o[e],
                                                                n = !1;
                                                            y.some((function(e) {
                                                                if (t.lineRenderInfos.includes(e)) return n = !0, !0
                                                            })), n && (t.svgNode.parentNode.removeChild(t.svgNode), o.splice(e, 1))
                                                        }, w = o.length - 1; w >= 0; --w) b(w);
                                                var x = i[0].rect.top,
                                                    k = {
                                                        svgNode: a.save(),
                                                        y: x,
                                                        lineRenderInfos: y
                                                    };
                                                Wn(n.canvas, a, g), a.restore(), o.push(k)
                                            }
                                        }
                                        i = null
                                    }
                                },
                                l = window.APP.data.doc.viewSettings.isRevisionsFinalView(),
                                c = null;
                            t.lines.forEach((function(e) {
                                if (e.layoutType === pr.c.TableLine && e.tablecells) {
                                    if (l) {
                                        var t = e.range;
                                        if ((!c || t.begin < c.begin || t.end > c.end) && (c = r.getDeleteRevision(t)), c && c.begin <= t.begin && c.end >= t.end) return
                                    }
                                    var n = e.tablecells && e.tablecells.length > 0;
                                    if (e.rect.height <= 0 && !n && e.hasMergedCell) return;
                                    if (i) {
                                        var a = i[i.length - 1];
                                        e.rect.top - a.rect.bottom > .5 && (s(), i = []), i.push(e)
                                    } else i = [e]
                                } else s()
                            })), i && s(), o.length ? t.renderInfo.renderUnits["table-border"] = o : delete t.renderInfo.renderUnits["table-border"]
                        }
                    }, {
                        key: "getHorizontalPath",
                        value: function(e, t, n) {
                            var r = !(arguments.length > 3 && void 0 !== arguments[3]) || arguments[3],
                                a = arguments[4],
                                o = arguments[5],
                                s = arguments[6],
                                l = arguments[7],
                                c = arguments[8],
                                d = arguments[9],
                                h = kr.a.getBorderWidth(e),
                                u = 0;
                            l && h !== Math.floor(h) && (u = r && a ? .5 : -.5);
                            var f = r ? Math.round(100 * t.top) / 100 : Math.round(100 * (t.bottom + o)) / 100,
                                v = {
                                    from: {
                                        x: t.left,
                                        y: f + u
                                    },
                                    to: {
                                        x: t.right,
                                        y: f + u
                                    },
                                    style: e
                                };
                            if (v.style && v.style.type || (Object(wr.m)() && !Object(wr.f)("renderDashedBorder") ? v.style = {
                                    lineWidth: 0,
                                    color: 0,
                                    type: st.l
                                } : v.style = {
                                    type: st.e,
                                    color: "#c8c8c8",
                                    lineWidth: 7.5
                                }), n.has(f) || n.set(f, {
                                    top: [],
                                    bottom: []
                                }), r)
                                if (s) {
                                    var g = [v];
                                    s.forEach((function(e) {
                                        for (var t = g.length - 1; t >= 0; --t) {
                                            var n = g[t];
                                            if (JSON.stringify(n.style) === JSON.stringify(e.style) && !(e.left >= n.to.x || e.right <= n.from.x))
                                                if (e.left <= n.from.x) e.right >= n.to.x ? g.splice(t, 1) : n.from.x = e.right;
                                                else if (e.right < n.to.x) {
                                                n.to.x = e.left;
                                                var r = {
                                                    from: {
                                                        x: e.right,
                                                        y: n.from.y
                                                    },
                                                    to: i()({}, n.to),
                                                    style: n.style
                                                };
                                                g.push(r)
                                            } else n.to.x = e.right
                                        }
                                    })), g.length && g.forEach((function(e) {
                                        n.get(f).top.push(e)
                                    }))
                                } else n.get(f).top.push(v);
                            else n.get(f).bottom.push(v);
                            r ? c[d].top = v.style.type ? v.style : {
                                lineWidth: 0,
                                color: 0,
                                type: st.l
                            } : c[d].bottom = v.style.type ? v.style : {
                                lineWidth: 0,
                                color: 0,
                                type: st.l
                            }
                        }
                    }, {
                        key: "getVerticalPath",
                        value: function(e, t, n) {
                            var r = !(arguments.length > 3 && void 0 !== arguments[3]) || arguments[3],
                                i = arguments.length > 4 && void 0 !== arguments[4] && arguments[4],
                                a = arguments.length > 5 && void 0 !== arguments[5] && arguments[5],
                                o = arguments.length > 6 && void 0 !== arguments[6] && arguments[6],
                                s = arguments.length > 7 && void 0 !== arguments[7] ? arguments[7] : 0,
                                l = arguments[8],
                                c = arguments[9],
                                d = arguments[10],
                                h = kr.a.getBorderWidth(e),
                                u = 0;
                            l && h !== Math.floor(h) && (u = r && i ? -.5 : .5);
                            var f = r ? Math.round(100 * t.right) / 100 : Math.round(100 * t.left) / 100,
                                v = {
                                    from: {
                                        x: f + u,
                                        y: t.top + (a && !o ? -1 : 0)
                                    },
                                    to: {
                                        x: f + u,
                                        y: t.bottom + s
                                    },
                                    style: e
                                };
                            v.style && v.style.type || (Object(wr.m)() && !Object(wr.f)("renderDashedBorder") ? v.style = {
                                lineWidth: 0,
                                color: 0,
                                type: st.l
                            } : v.style = {
                                type: st.e,
                                color: "#c8c8c8",
                                lineWidth: 7.5
                            }), n.has(f) ? n.get(f).push(v) : n.set(f, [v]), r ? c[d].right = v.style.type ? v.style : {
                                lineWidth: 0,
                                color: 0,
                                type: st.l
                            } : c[d].left = v.style.type ? v.style : {
                                lineWidth: 0,
                                color: 0,
                                type: st.l
                            }
                        }
                    }, {
                        key: "processTableBorder",
                        value: function(t, n, r, a, o, s) {
                            var l = this,
                                c = [],
                                d = new Map,
                                h = new Map,
                                u = null,
                                f = [],
                                v = [],
                                g = -1,
                                p = [],
                                m = window.APP.data.doc.datalogics.final.getPap(t[0].range.end - 1),
                                b = t[0].hasSpacing,
                                w = Number.MAX_SAFE_INTEGER,
                                x = Number.MIN_SAFE_INTEGER,
                                k = Number.MAX_SAFE_INTEGER,
                                S = Number.MIN_SAFE_INTEGER,
                                _ = function(e, r) {
                                    var i = void 0;
                                    if (void 0 !== n) switch (n) {
                                        case Ir.b:
                                            i = 1 === t.length ? Ir.b : 0 === r ? Ir.a : r === t.length - 1 ? Ir.d : Ir.c;
                                            break;
                                        case Ir.a:
                                            i = 0 === r ? Ir.a : Ir.c;
                                            break;
                                        case Ir.c:
                                            i = Ir.c;
                                            break;
                                        case Ir.d:
                                            i = r === t.length - 1 ? Ir.d : Ir.c
                                    } else i = e;
                                    return i
                                },
                                C = [],
                                P = [],
                                I = -1,
                                R = !1;
                            if (t.forEach((function(i, M) {
                                    var T = i.tablecells,
                                        N = i.position_in_table,
                                        E = i.isRTL,
                                        L = _(N, M),
                                        O = M === t.length - 1 ? r : 0;
                                    T.forEach((function(r, N) {
                                        var A = e.getAbsoluteReact(r, s);
                                        if (A.top != A.bottom) {
                                            R && 0 == A.top && (L = Ir.a), b || (f.push({
                                                left: {
                                                    lineWidth: 0,
                                                    color: 0,
                                                    type: st.l
                                                },
                                                right: {
                                                    lineWidth: 0,
                                                    color: 0,
                                                    type: st.l
                                                }
                                            }), v.push({
                                                top: {
                                                    lineWidth: 0,
                                                    color: 0,
                                                    type: st.l
                                                },
                                                bottom: {
                                                    lineWidth: 0,
                                                    color: 0,
                                                    type: st.l
                                                }
                                            })), g += 1;
                                            var B = r.style,
                                                F = B.border,
                                                D = B.rowStyle;
                                            F || D || (F = D = Object.create(null)), D ? F || (F = {}) : D = F;
                                            var j = F.top || (b ? D.insideV : D.top),
                                                W = F.bottom || (b ? D.insideV : D.bottom),
                                                z = F.right || (b ? D.insideH : D.right),
                                                U = F.left || (b ? D.insideH : D.left),
                                                G = !1;
                                            switch (L) {
                                                case Ir.a:
                                                    W = F.bottom || D.insideH, G = !0;
                                                    break;
                                                case Ir.c:
                                                    W = F.bottom || D.insideH, j = F.top || D.insideH;
                                                    break;
                                                case Ir.d:
                                                    j = F.top || D.insideH;
                                                    break;
                                                case Ir.b:
                                                    G = !0
                                            }
                                            var H = !1,
                                                V = !1,
                                                X = !1,
                                                q = !1;
                                            switch (r.merge_type) {
                                                case yr.e.NONE:
                                                    V = H = !0;
                                                    break;
                                                case yr.e.FIRST:
                                                    H = !0, V = L === Ir.b || L === Ir.d;
                                                    break;
                                                case yr.e.MIDDLE:
                                                    V = L === Ir.b || L === Ir.d, H = 0 === M || L === Ir.b || L === Ir.a;
                                                    break;
                                                case yr.e.LAST:
                                                    V = !0, H = 0 === M || L === Ir.b || L === Ir.a || 0 == A.top
                                            }
                                            var Z = Math.round(100 * A.top) / 100,
                                                Q = Math.round(100 * (A.bottom + O)) / 100;
                                            if (-1 != I && Z - I > .5 && (Z = I), b || M !== t.length - 1 || (Q -= kr.a.getBorderExWidth(W)), -1 == P.indexOf(Z) && P.push(Z), -1 == P.indexOf(Q) && P.push(Q), N == T.length - 1 && (p.push(T.length), I = Q), b ? (k = Math.min(k, Z), S = Math.max(S, Q)) : (v[g].tYpos = Z, v[g].bYpos = Q, H && l.getHorizontalPath(j, A, d, !0, G, O, a, s, v, g), V && l.getHorizontalPath(W, A, d, !1, G, O, null, s, v, g)), E) {
                                                var J = A.left;
                                                A.left = A.right, A.right = J
                                            }
                                            var K, $ = !1;
                                            switch (r.position_in_line) {
                                                case Ir.c:
                                                    U = F.left || D.insideV, z = F.right || D.insideV, q = !0;
                                                    break;
                                                case Ir.d:
                                                    U = F.left || D.insideV, X = q = !0, $ = void 0 === o || A.right >= o - 1;
                                                    break;
                                                case Ir.b:
                                                    U = F.left || (b ? D.insideV : D.left), z = F.right || (b ? D.insideV : D.right), X = q = !0, $ = void 0 === o || A.right >= o - 1;
                                                    break;
                                                case Ir.a:
                                                    q = !0, z = F.right || D.insideV
                                            }
                                            if (N > 0 && (U && U.type !== st.l || (U = u), u && u.lineWidth > U.lineWidth && (U = u)), b) {
                                                if (w = Math.min(w, A.left), x = Math.max(x, A.right), !r.prevMergedCell) {
                                                    for (var ee = {
                                                            left: U || {},
                                                            top: j || {},
                                                            right: z || {},
                                                            bottom: W || {}
                                                        }, te = i.spacing, ne = i.spacing, re = m && m.table_row && m.table_row.borders || {}, ie = 0, ae = 0, oe = r; oe.nextMergedCell;) oe = oe.nextMergedCell;
                                                    var se = oe === r ? L : _(oe.parent.position_in_table, t.indexOf(oe.parent)),
                                                        le = oe === r ? A : e.getAbsoluteReact(oe, s);
                                                    switch (se) {
                                                        case Ir.a:
                                                            te = Math.max(2 * i.spacing, Object(Y.j)(re.top && re.top.lineWidth || 0) / 2), ie = kr.a.getBorderExWidth(j);
                                                            break;
                                                        case Ir.b:
                                                            te = Math.max(2 * i.spacing, Object(Y.j)(re.top && re.top.lineWidth || 0) / 2), ne = Math.max(2 * i.spacing, Object(Y.j)(re.bottom && re.bottom.lineWidth || 0) / 2), ie = kr.a.getBorderExWidth(j), ae = Object(Y.j)(re.bottom && re.bottom.lineWidth || 0);
                                                            break;
                                                        case Ir.d:
                                                            ne = Math.max(2 * i.spacing, Object(Y.j)(re.bottom && re.bottom.lineWidth || 0) / 2), ae = Object(Y.j)(re.bottom && re.bottom.lineWidth || 0)
                                                    }
                                                    var ce = (0 === N ? Math.max(2 * i.spacing, kr.a.getBorderExWidth(re.left) / 2) : i.spacing) + kr.a.getBorderExWidth(U) / 2,
                                                        de = N === T.length - 1 ? ((K = Math.max(2 * i.spacing, kr.a.getBorderExWidth(re.right) / 2) + kr.a.getBorderExWidth(z) / 2) > Object(Y.j)(8) && K < Object(Y.j)(15) && (K = Object(Y.j)(15)), K) : (2 * i.spacing + kr.a.getBorderExWidth(z)) / 2,
                                                        he = {
                                                            left: E ? A.left - ce : A.left + ce,
                                                            top: A.top + te + ie,
                                                            right: E ? A.right + de : A.right - de,
                                                            bottom: le.bottom - ne - kr.a.getBorderExWidth(W) - ae
                                                        };
                                                    c.push.apply(c, y()(l.getNormalBordersPaths(he, ee, n, a, s, E)))
                                                }
                                            } else {
                                                var ue = Math.round(100 * A.left) / 100,
                                                    fe = Math.round(100 * A.right) / 100;
                                                f[g].lXpos = ue, f[g].rXpos = fe, -1 == C.indexOf(ue) && C.push(ue), -1 == C.indexOf(fe) && C.push(fe), q && l.getVerticalPath(U, A, h, !1, $, void 0 !== n, G, O, s, f, g), X && l.getVerticalPath(z, A, h, !0, $, void 0 !== n, G, O, s, f, g)
                                            }
                                            r.prevMergedCell || (c.push.apply(c, y()(l.getDiagonalLine(r, s))), c.push.apply(c, y()(l.getWpsDiagonalLine(r)))), u = z || {
                                                lineWidth: 0
                                            }
                                        } else R = !0
                                    }))
                                })), b) {
                                var M = i()({}, m && m.table_row && m.table_row.borders || {}),
                                    T = function(e) {
                                        if (e) {
                                            if (e.type === st.k) {
                                                var t = i()({}, e);
                                                return t.type = st.m, t
                                            }
                                            if (e.type === st.m) {
                                                var n = i()({}, e);
                                                return n.type = st.k, n
                                            }
                                            return e
                                        }
                                    };
                                M.top = T(M.top), M.left = T(M.left), M.right = T(M.right), M.bottom = T(M.bottom);
                                var N = {
                                    left: w,
                                    top: k,
                                    right: x,
                                    bottom: S - (M.bottom ? kr.a.getBorderExWidth(M.bottom) : 0)
                                };
                                c.push.apply(c, y()(this.getNormalBordersPaths(N, M, n, a, s, t[0].isRTL)))
                            } else {
                                var E = this.createTable(C, P);
                                this.atachCellProp(d, h, f, E, p, v, t[0].isRTL), c.push.apply(c, y()(jn(E)))
                            }
                            return c
                        }
                    }, {
                        key: "createTable",
                        value: function(e, t) {
                            for (var n = e.sort((function(e, t) {
                                    return e - t
                                })), r = t.sort((function(e, t) {
                                    return e - t
                                })), i = r.length - 1, a = n.length - 1, o = {
                                    nRowCount: i,
                                    nCloCount: a,
                                    vertLines: new Array(i * (a + 1)),
                                    horzLines: new Array((i + 1) * a),
                                    xPos: n,
                                    yPos: r
                                }, s = 0; s < (i + 1) * a; s++) o.horzLines[s] = {
                                lineStyle: st.l,
                                color: 0,
                                width: 0
                            };
                            for (var l = 0; l < i * (a + 1); l++) o.vertLines[l] = {
                                lineStyle: st.l,
                                color: 0,
                                width: 0
                            };
                            return o
                        }
                    }, {
                        key: "getRowFromY",
                        value: function(e, t) {
                            for (var n = 0; n < t.yPos.length; ++n)
                                if (Math.abs(e - t.yPos[n]) < 1e-4) return n;
                            return -1
                        }
                    }, {
                        key: "getColsFromX",
                        value: function(e, t, n, r) {
                            for (var i = -1, a = -1, o = r ? [].concat(y()(n.xPos)).reverse() : n.xPos, s = 0; s < o.length; ++s)
                                if (Math.abs(e - o[s]) < 1e-4) {
                                    i = s;
                                    break
                                } for (var l = 0; l < o.length; ++l)
                                if (Math.abs(t - o[l]) < 1e-4) {
                                    a = l;
                                    break
                                } return {
                                col1: i,
                                col2: a
                            }
                        }
                    }, {
                        key: "isNeedReplace",
                        value: function(e, t) {
                            if (e.width > t.lineWidth) return !1;
                            if (e.width < t.lineWidth) return !0;
                            if (e.width == t.lineWidth && t.type != st.l) {
                                var n = "string" == typeof e.color ? e.color : new lt.c(e.color).color,
                                    r = "string" == typeof t.color ? t.color : new lt.c(t.color).color,
                                    i = {
                                        red: parseInt("0x" + n.slice(1, 3)),
                                        green: parseInt("0x" + n.slice(3, 5)),
                                        blue: parseInt("0x" + n.slice(5, 7))
                                    },
                                    a = {
                                        red: parseInt("0x" + r.slice(1, 3)),
                                        green: parseInt("0x" + r.slice(3, 5)),
                                        blue: parseInt("0x" + r.slice(5, 7))
                                    };
                                if (i.red + i.green + i.blue < a.red + a.green + a.blue) return !1;
                                if (i.red + i.green + i.blue == a.red + a.green + a.blue) return !(i.red > a.red) && (i.green < a.green || !(i.blue > a.blue) && i.blue < a.blue)
                            }
                            return !0
                        }
                    }, {
                        key: "setStdTableHorLine",
                        value: function(e, t, n, r) {
                            e > r.nRowCount || t >= r.nCloCount || e < 0 || t < 0 || this.isNeedReplace(r.horzLines[e * r.nCloCount + t], n) && (r.horzLines[e * r.nCloCount + t].lineStyle = n.type, r.horzLines[e * r.nCloCount + t].color = n.color, r.horzLines[e * r.nCloCount + t].width = n.lineWidth)
                        }
                    }, {
                        key: "setStdTableVertLine",
                        value: function(e, t, n, r) {
                            e >= r.nRowCount || t > r.nCloCount || e < 0 || t < 0 || this.isNeedReplace(r.vertLines[e * (r.nCloCount + 1) + t], n) && (r.vertLines[e * (r.nCloCount + 1) + t].lineStyle = n.type, r.vertLines[e * (r.nCloCount + 1) + t].color = n.color, r.vertLines[e * (r.nCloCount + 1) + t].width = n.lineWidth)
                        }
                    }, {
                        key: "atachCellProp",
                        value: function(e, t, n, r, i, a, o) {
                            for (var s = -1, l = 0, c = 0; c < r.nRowCount; ++c) {
                                var d = i[c];
                                if (l >= a.length) break;
                                var h = this.getRowFromY(a[l].tYpos, r),
                                    u = this.getRowFromY(a[l].bYpos, r);
                                l += d;
                                for (var f = 0; f < d; ++f) {
                                    s += 1;
                                    for (var v = this.getColsFromX(n[s].lXpos, n[s].rXpos, r, o), g = v.col1, p = v.col2, m = g; m < p && -1 != m; ++m) this.setStdTableHorLine(h, m, a[s].top, r), this.setStdTableHorLine(u, m, a[s].bottom, r);
                                    this.setStdTableVertLine(h, g, n[s].left, r), this.setStdTableVertLine(h, p, n[s].right, r)
                                }
                            }
                        }
                    }, {
                        key: "processBorderType",
                        value: function(e, t) {
                            if (void 0 !== t && void 0 !== e) switch (e.restoreLineDash(), t) {
                                case st.l:
                                    e.setLineDash([3, 1]);
                                    break;
                                case st.n:
                                    break;
                                case st.f:
                                    e.setLineDash([1, 1]);
                                    break;
                                case st.e:
                                    e.setLineDash([3, 1]);
                                    break;
                                case st.d:
                                    e.setLineDash([4, 4]);
                                    break;
                                case st.a:
                                    e.setLineDash([7, 3, 3, 3]);
                                    break;
                                case st.b:
                                    e.setLineDash([6, 2, 2, 2, 2, 2]);
                                    break;
                                case st.g:
                                case st.y:
                                case st.u:
                                case st.r:
                                case st.x:
                                case st.t:
                                case st.q:
                                case st.w:
                                case st.s:
                                case st.p:
                                case st.v:
                                case st.o:
                                case st.h:
                                case st.c:
                                case st.i:
                                case st.j:
                                case st.m:
                                case st.k:
                            }
                        }
                    }, {
                        key: "getDiagonalLine",
                        value: function(t, n) {
                            var r = [],
                                i = void 0;
                            if (t.style.border) {
                                var a = t.style.border,
                                    o = a.tr2Bl,
                                    s = a.tl2Br,
                                    l = [],
                                    c = t,
                                    d = t;
                                l.push(o), l.push(s), l.forEach((function(t, a) {
                                    if (t) {
                                        var o = t.type,
                                            s = t.lineWidth;
                                        if (o !== st.l && 0 !== s) {
                                            for (; d.nextMergedCell;) d = d.nextMergedCell;
                                            var l = e.getAbsoluteReact(c, n),
                                                h = e.getAbsoluteReact(d, n);
                                            i = {
                                                starts: [1 === a ? {
                                                    x: l.left,
                                                    y: l.top
                                                } : {
                                                    x: l.right,
                                                    y: l.top
                                                }],
                                                ends: 1 === a ? {
                                                    x: h.right,
                                                    y: h.bottom
                                                } : {
                                                    x: h.left,
                                                    y: h.bottom
                                                },
                                                lineStyle: o,
                                                color: t.color,
                                                sublineWidths: [s]
                                            }, r.push(i)
                                        }
                                    }
                                }))
                            }
                            return r
                        }
                    }, {
                        key: "getWpsDiagonalLine",
                        value: function(t) {
                            var n = [];
                            if (t.diagCell) {
                                for (var r = t.style.diagonals, i = e.getAbsoluteReact(t), a = i.left, o = i.top, s = t; s.nextMergedCell;) s = s.nextMergedCell;
                                var l = e.getAbsoluteReact(s),
                                    c = l.right,
                                    d = l.bottom;
                                (t.diagCell.diags || []).forEach((function(e, t) {
                                    if (0 !== t) {
                                        var i = e.start,
                                            s = e.end,
                                            l = {
                                                starts: [{
                                                    x: a + Object(Y.j)(i.x),
                                                    y: o + Object(Y.j)(i.y)
                                                }],
                                                ends: [{
                                                    x: a + Object(Y.j)(s.x),
                                                    y: o + Object(Y.j)(s.y)
                                                }],
                                                style: r[t - 1].Border,
                                                clipRect: {
                                                    left: a,
                                                    top: o,
                                                    width: c - a,
                                                    height: d - o
                                                },
                                                lineStyle: r[t - 1].Border.type,
                                                color: r[t - 1].Border.color,
                                                sublineWidths: [r[t - 1].Border.lineWidth]
                                            };
                                        n.push(l)
                                    }
                                }))
                            }
                            return n
                        }
                    }, {
                        key: "mergeVerticalLines",
                        value: function(e, t, n) {
                            var r = n.nCloCount,
                                i = -1;
                            e.forEach((function(e) {
                                i += 1;
                                var t = 0;
                                e.forEach((function(e, a) {
                                    var o = a,
                                        s = e.from,
                                        l = e.to,
                                        c = e.style;
                                    c.type != st.l || Object(wr.m)() && !Object(wr.f)("renderDashedBorder") ? n.vertLines[o * (r + 1) + i] = {
                                        lineStyle: c.type,
                                        color: c.color ? c.color : "#000000",
                                        width: c.lineWidth ? c.lineWidth : 0
                                    } : n.vertLines[o * (r + 1) + i] = {
                                        lineStyle: st.e,
                                        color: "#c8c8c8",
                                        width: 7.5
                                    }, n.yPos.includes(s.y) || t && !(Math.abs(s.y - t) > 1e-4) || n.yPos.push(s.y), n.yPos.includes(l.y) || (n.yPos.push(l.y), t = l.y)
                                })), t = 0
                            }))
                        }
                    }, {
                        key: "mergeHorizontalLines",
                        value: function(e, t, n) {
                            var r = this,
                                i = n.nCloCount,
                                a = -1;
                            e.forEach((function(e, t) {
                                var o = e.top,
                                    s = e.bottom;
                                a += 1;
                                var l = o,
                                    c = !1,
                                    d = s.length > 0 || o.length > 0;
                                s.length > 0 && o.length > 0 && (c = s.length !== o.length || s.some((function(e, t) {
                                    return e.from.x !== o[t].from.x || e.to.x !== o[t].to.x
                                })));
                                var h = [];
                                if (c || (!Object(wr.m)() || Object(wr.f)("renderDashedBorder")) && d) {
                                    var u = [],
                                        f = [];
                                    s.forEach((function(e) {
                                        return u.push(e.from.x, e.to.x)
                                    })), l.forEach((function(e) {
                                        return u.push(e.from.x, e.to.x)
                                    })), [].concat(y()(new Set(u))).sort((function(e, t) {
                                        return e - t
                                    })).reduce((function(e, t) {
                                        return f.push({
                                            left: e,
                                            right: t
                                        }), t
                                    })), f.forEach((function(e) {
                                        var t = void 0,
                                            n = e.left,
                                            r = e.right,
                                            i = s.find((function(e) {
                                                return e.from.x <= n && e.to.x >= r
                                            })),
                                            a = l.find((function(e) {
                                                return e.from.x <= n && e.to.x >= r
                                            }));
                                        (t = i && i.style && i.style.type === st.l && a || !i || !i.style && a ? a : i && i.style && a && a.style ? i.style.lineWidth >= a.style.lineWidth ? i : a : i) && r - n > 1e-4 && h.push({
                                            from: {
                                                x: n,
                                                y: t.from.y
                                            },
                                            to: {
                                                x: r,
                                                y: t.from.y
                                            },
                                            style: t.style
                                        })
                                    }))
                                } else r.merge(s).forEach((function(e) {
                                    var t = e.left,
                                        n = e.right,
                                        i = [];
                                    l.forEach((function(e) {
                                        if (!e.discard) {
                                            var a = e.from.x,
                                                o = e.to.x;
                                            a >= t && o <= n || (a < n && o > t ? r.cut(t, n, {
                                                left: a,
                                                right: o
                                            }).forEach((function(t) {
                                                i.push({
                                                    from: {
                                                        x: t.left,
                                                        y: e.from.y
                                                    },
                                                    to: {
                                                        x: t.right,
                                                        y: e.from.y
                                                    },
                                                    style: e.style
                                                })
                                            })) : i.push(e))
                                        }
                                    })), l = i
                                })), h = [].concat(y()(l), y()(s));
                                h.sort((function(e, t) {
                                    return e.from.x - t.from.x
                                }));
                                var v = 0;
                                h.forEach((function(e, t) {
                                    var r = e.from,
                                        o = e.to,
                                        s = e.style,
                                        l = t;
                                    s.type != st.l || Object(wr.m)() && !Object(wr.f)("renderDashedBorder") ? n.horzLines[a * i + l] = {
                                        lineStyle: s.type,
                                        color: s.color ? s.color : "#000000",
                                        width: s.lineWidth ? s.lineWidth : 0
                                    } : n.horzLines[a * i + l] = {
                                        lineStyle: st.e,
                                        color: "#c8c8c8",
                                        width: 7.5
                                    }, n.xPos.includes(r.x) || v && !(Math.abs(r.x - v) > 1e-4) || n.xPos.push(r.x), n.xPos.includes(o.x) || (n.xPos.push(o.x), v = o.x)
                                })), v = 0
                            }))
                        }
                    }, {
                        key: "merge",
                        value: function(e) {
                            for (var t, n = [], r = 0; r < e.length; ++r) {
                                var i = (t = e[r]).from.x,
                                    a = t.to.x;
                                !n.length || n[n.length - 1].right < i ? n.push({
                                    left: i,
                                    right: a
                                }) : n[n.length - 1].right = Math.max(n[n.length - 1].right, a)
                            }
                            return n
                        }
                    }, {
                        key: "cut",
                        value: function(e, t, n) {
                            if (e <= n.left) return t >= n.right ? [] : [{
                                left: Math.max(t, n.left),
                                right: n.right
                            }];
                            var r = [{
                                left: n.left,
                                right: Math.min(e, n.right)
                            }];
                            return t < n.right && r.push({
                                left: Math.max(t, n.left),
                                right: n.right
                            }), r
                        }
                    }, {
                        key: "getDeleteRevision",
                        value: function(e) {
                            var t = window.APP.data.doc.viewSettings.getRevisionsMode(),
                                n = window.APP.data.doc.revisions.getRevision(e.begin);
                            return t !== Mr.b && n && n.revisionType === U.a && n.begin <= e.begin && n.end >= e.end ? n : null
                        }
                    }, {
                        key: "getNormalBordersPaths",
                        value: function(e, t, n, r, i, a) {
                            var o = Math.round(100 * e.left) / 100,
                                s = Math.round(100 * e.right) / 100,
                                l = Math.round(100 * e.top) / 100,
                                c = Math.round(100 * e.bottom) / 100,
                                d = [{
                                    left: {
                                        lineWidth: 0,
                                        color: 0,
                                        type: st.l
                                    },
                                    right: {
                                        lineWidth: 0,
                                        color: 0,
                                        type: st.l
                                    },
                                    lXpos: o,
                                    rXpos: s
                                }],
                                h = [{
                                    top: {
                                        lineWidth: 0,
                                        color: 0,
                                        type: st.l
                                    },
                                    bottom: {
                                        lineWidth: 0,
                                        color: 0,
                                        type: st.l
                                    },
                                    tYpos: l,
                                    bYpos: c
                                }],
                                u = new Map,
                                f = new Map,
                                v = t.left,
                                g = t.top,
                                p = t.right,
                                m = t.bottom;
                            g && this.getHorizontalPath(g, e, u, !0, !0, 0, r, i, h, 0), m && this.getHorizontalPath(m, e, u, !1, !0, 0, r, i, h, 0), v && this.getVerticalPath(v, e, f, !1, !0, void 0 !== n, !0, 0, i, d, 0), p && this.getVerticalPath(p, e, f, !0, !0, void 0 !== n, !0, 0, i, d, 0);
                            var y = this.createTable([o, s], [l, c]);
                            return this.atachCellProp(u, f, d, y, [1], h, a), jn(y)
                        }
                    }], [{
                        key: "getAbsoluteReact",
                        value: function(e, t) {
                            var n = e.parent.position2parent.x,
                                r = e.parent.position2parent.y;

                            function i(e) {
                                return t ? Math.round(e) : e
                            }
                            return {
                                top: i(e.rect.top + r),
                                bottom: i(r + e.rect.bottom),
                                left: i(n + e.rect.left),
                                right: i(n + e.rect.right)
                            }
                        }
                    }, {
                        key: "getLastTableBottomBorder",
                        value: function(t) {
                            var n = t.page.lines,
                                r = n[n.length - 1];
                            if (!r) return [];
                            var i = r.isRTL ? [].concat(y()(r.tablecells)).reverse() : r.tablecells,
                                a = [],
                                o = void 0,
                                s = void 0;
                            return i.forEach((function(t, n) {
                                t.style || (s || (s = kr.a.init(r, window.APP.data)), t.style = s.getCellStyle(n, t));
                                var i = t.style,
                                    l = i.border,
                                    c = i.rowStyle;
                                l || c || (l = c = Object.create(null)), c ? l || (l = {}) : c = l;
                                var d = l.bottom || c.bottom || c.insideH;
                                if (0 !== kr.a.getBorderWidth(d)) {
                                    var h = e.getAbsoluteReact(t, !0),
                                        u = h.left,
                                        f = h.right;
                                    o && JSON.stringify(d, o.style) && !(o.right < u || o.left > f) ? (o.left = Math.min(o.left, u), o.right = Math.max(o.right, f)) : (o = {
                                        style: d,
                                        left: u,
                                        right: f
                                    }, a.push(o))
                                }
                            })), a
                        }
                    }]), e
                }()),
                Nr = function() {
                    function e(t) {
                        o()(this, e), this.ctx = t, this.normal = {
                            normal: !0
                        }, this.rtl = {}, this.combine = {}, this.transpose = {}
                    }
                    return l()(e, [{
                        key: "fillNormal",
                        value: function(e, t, n, r, i, a) {
                            this.fillTextBuff(this.ctx, e, t, n, r, i, a, this.normal)
                        }
                    }, {
                        key: "fillRTL",
                        value: function(e, t, n, r, i, a) {
                            this.fillTextBuff(this.ctx, e, t, n, r, i, a, this.rtl)
                        }
                    }, {
                        key: "fillCombin",
                        value: function(e, t, n, r, i, a, o) {
                            this.combine.text && this.combine.right != t[0] && this._commitTextBuff(this.ctx, this.combine), this.fillTextBuff(this.ctx, e, t, n, r, i, o, this.combine, !0), this.combine.right = a
                        }
                    }, {
                        key: "saveAndSetAlpha",
                        value: function(e) {
                            this.transposeCtx ? this.transposeCtx.saveAndSetAlpha(e) : (void 0 === this.globalAlphaStack && (this.globalAlphaStack = []), this.globalAlphaStack.push(e))
                        }
                    }, {
                        key: "restoreAlpha",
                        value: function() {
                            this.transposeCtx ? this.transposeCtx.restoreAlpha() : this.globalAlphaStack && this.globalAlphaStack.pop()
                        }
                    }, {
                        key: "getTransposeCtx",
                        value: function() {
                            if (!this.transposeCtx) {
                                var e = this.transposeCtx = this.ctx.createCtxFragment();
                                if (e.save(), e.rotate(Math.PI / 180 * 270), e.resetAlpha(), this.globalAlphaStack && this.globalAlphaStack.length) {
                                    for (var t = 0, n = this.globalAlphaStack.length; t < n; ++t) e.saveAndSetAlpha(this.globalAlphaStack[t]);
                                    this.globalAlphaStack = void 0
                                }
                            }
                            return this.transposeCtx
                        }
                    }, {
                        key: "setFontFace",
                        value: function(e) {
                            this.getTransposeCtx().fontFace = e
                        }
                    }, {
                        key: "setFillStyle",
                        value: function(e) {
                            this.getTransposeCtx().fillStyle = e
                        }
                    }, {
                        key: "fillTranspose",
                        value: function(e, t, n, r, i, a) {
                            this.fillTextBuff(this.getTransposeCtx(), e, t, n, r, i, a, this.transpose)
                        }
                    }, {
                        key: "commit",
                        value: function() {
                            var e = this.ctx;
                            this._commitTextBuff(e, this.normal), this._commitTextBuff(e, this.combine), this._commitTextBuff(e, this.rtl), this.transposeCtx && (this._commitTextBuff(this.transposeCtx, this.transpose), e.commitVaildNodesToCurrentChild(this.transposeCtx, !0), this.transposeCtx = null)
                        }
                    }, {
                        key: "fillTextBuff",
                        value: function(e, t, n, r, i, a, o, s, l) {
                            var c = {},
                                d = e.fontFace;
                            if (d && (o.family != d.fontFamily && (c["font-family"] = e.getFixFontFamilyName(d.fontFamily)), o.size != d.fontSize && (c["font-size"] = e.toFixFontSize(d.fontSize)), o.style != d.fontStyle && (c["font-style"] = d.fontStyle), o.weight != d.fontWeight && (c["font-weight"] = d.fontWeight)), o && o.fillStyle != e.fillStyle && (c.fill = e.fillStyle), e.globalAlpha && 1 !== e.globalAlpha && (c.opacity = e.globalAlpha), s.attrs) {
                                var h = s.horzScale != i || s.vertScale != a,
                                    u = Object.keys(c),
                                    f = void 0,
                                    v = u.length,
                                    g = void 0,
                                    p = s.attrs;
                                if (h || Object.keys(p).length !== v) h = !0;
                                else
                                    for (f = 0, v = u.length; f < v; ++f) {
                                        var m = p[g = u[f]];
                                        if (void 0 === m || m != c[g]) {
                                            h = !0;
                                            break
                                        }
                                    }
                                if (!h) return l || (s.x.push(n), s.y.push(r)), void s.text.push(t);
                                this._commitTextBuff(e, s)
                            }
                            s.attrs = c, s.horzScale = i, s.vertScale = a, s.text = [t], s.x = [n], s.y = [r], s.baseFont = o
                        }
                    }, {
                        key: "_commitTextBuff",
                        value: function(e, t) {
                            Qe(e).commitTextBuff(t)
                        }
                    }]), e
                }(),
                Er = n("7a05"),
                Lr = n("7890"),
                Or = n("f9c9");

            function Ar(e) {
                var t = arguments.length > 1 && void 0 !== arguments[1] && arguments[1],
                    n = [],
                    r = function(t) {
                        var r = t.revision;
                        if (r) {
                            var a = e.range.pos + t.beginOffset,
                                o = [r.insert && i()({}, r.insert, {
                                    type: "insert",
                                    typeEnum: U.c
                                }), r.format && i()({}, r.format, {
                                    type: "format",
                                    typeEnum: U.b
                                }), r.delete && i()({}, r.delete, {
                                    type: "delete",
                                    typeEnum: U.a
                                })].filter((function(e) {
                                    return e && Object(A.d)(a, e.typeEnum) && Object(A.e)(e) && Object(F.b)(e)
                                }));
                            o.length && n.push.apply(n, y()(o))
                        }
                    };
                return e.sublines ? e.sublines.forEach((function(e) {
                    return e.glyphGroupInfos && e.glyphGroupInfos.forEach(r)
                })) : e.glyphGroupInfos && e.glyphGroupInfos.forEach(r), t ? n.sort((function(e, t) {
                    return new Date(t.date) - new Date(e.date)
                })) : n
            }

            function Br(e) {
                return window.APP.data.selection.selCoop.getRevisionColor(e)
            }
            var Fr = {
                defaultArgs: {
                    lineWidth: 2,
                    alpha: .4
                },
                activeArgs: {
                    alpha: 1,
                    lineWidth: 2
                }
            };

            function Dr(e) {
                var t = e.pos,
                    n = void 0 === t ? 0 : t,
                    r = e.len,
                    i = void 0 === r ? 0 : r,
                    a = e.left,
                    o = void 0 === a ? 0 : a,
                    s = e.right,
                    l = void 0 === s ? 0 : s,
                    c = e.y,
                    d = void 0 === c ? 0 : c,
                    h = e.top,
                    u = void 0 === h ? 0 : h,
                    f = e.bottom,
                    v = void 0 === f ? 0 : f,
                    g = e.revisionColor;
                return {
                    pos: n,
                    len: i,
                    left: o,
                    right: l,
                    y: d,
                    top: u,
                    bottom: v,
                    revisionColor: void 0 === g ? 0 : g,
                    firstRectFlag: !1,
                    lastRectFlag: !1
                }
            }

            function jr(e, t, n) {
                var r = n.glyphGroupInfos,
                    i = r[t],
                    a = i.x + i.widthSum;
                if (i.oMath && (a = i.x + i.oMath.locate(i.oMath.len).x), t === r.length - 1 || t === r.length - 2) {
                    var o = n.papx.getPropVal("bidi"),
                        s = e.glyphpool.glyphBuff.getCharCode(i.endOffset + n.range.pos - 1);
                    q.a.isPageBreak(s) ? o || (a = n.rect.right) : q.a.isLineBreak(s) && (o || (a += 8))
                }
                return a
            }

            function Wr(e, t, n) {
                var r = n.glyphGroupInfos,
                    i = r[t],
                    a = i.x;
                if (i.oMath && (a += i.oMath.locate(0).x), t === r.length - 1 || t === r.length - 2) {
                    var o = n.papx.getPropVal("bidi"),
                        s = e.glyphpool.glyphBuff.getCharCode(i.beginOffset + n.range.pos);
                    q.a.isPageBreak(s) ? o && (a = n.rect.left) : q.a.isLineBreak(s) && o && (a -= 8)
                }
                return a
            }
            var zr = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, null, [{
                        key: "_isRangeOverlap",
                        value: function(e, t, n, r) {
                            return Math.max(e, n) < Math.min(t, r)
                        }
                    }, {
                        key: "mergeOneLineRenderPos",
                        value: function(t, n, r, i) {
                            var a = n.glyphGroupInfos,
                                o = n.range,
                                s = n.rect;
                            if (!o) return [];
                            var l = r.pos,
                                c = r.len,
                                d = l + c,
                                h = Math.ceil(i),
                                u = 0;
                            n.underlineInfos && n.underlineInfos[0] && (u = n.underlineInfos[0].yPos - s.top);
                            for (var f = Math.ceil((n.baseline || 0) + u + 4 + h), v = Br(r.userID), g = [], p = Dr({
                                    pos: l,
                                    len: c,
                                    y: i,
                                    top: h,
                                    bottom: f,
                                    revisionColor: v
                                }), m = null, y = null, b = o.pos, w = 0; w < a.length; ++w) {
                                var x = a[w],
                                    k = b + x.beginOffset,
                                    S = b + x.endOffset,
                                    _ = x.x;
                                x.oMath && (_ += x.oMath.locate(0).x), e._isRangeOverlap(k, S, l, d) ? (null === y ? (p.left = Wr(t, w, n), p.right = jr(t, w, n)) : y === _ ? p.right = jr(t, w, n) : m === jr(t, w, n) ? p.left = Wr(t, w, n) : (p.left = Math.floor(p.left), p.right = Math.ceil(p.right), g.push(p), (p = Dr({
                                    pos: l,
                                    len: c,
                                    y: i,
                                    top: h,
                                    bottom: f,
                                    revisionColor: v
                                })).left = Wr(t, w, n), p.right = jr(t, w, n)), m = p.left, y = p.right) : null !== y && (y = null, m = null, p.left = Math.floor(p.left), p.right = Math.ceil(p.right), g.push(p))
                            }
                            return null !== y && (y = null, m = null, p.left = Math.floor(p.left), p.right = Math.ceil(p.right), g.push(p)), g
                        }
                    }, {
                        key: "preCalculate",
                        value: function(t, n, r) {
                            if (!window.APP.data.doc.useCoreMeasure && n.glyphGroupInfos) {
                                var i = t.selection.selRevision.activeRevisionInfo.activeRevision;
                                return {
                                    revisionRange: i,
                                    active: function(e, t) {
                                        if (!t || t.length <= 0) return t;
                                        for (var n = e.papx.getPropVal("bidi"), r = -1, i = -1, a = Number.MAX_SAFE_INTEGER, o = Number.MIN_SAFE_INTEGER, s = 0; s < t.length; ++s) {
                                            var l = t[s];
                                            l.left < a && (a = l.left, r = s), l.left > o && (o = l.left, i = s)
                                        }
                                        return t[n ? i : r].firstRectFlag = !0, t[n ? r : i].lastRectFlag = !0, t
                                    }(n, function(i) {
                                        if (!i) return [];
                                        var a = n.range;
                                        if (!a) return [];
                                        var o = i.pos,
                                            s = i.len,
                                            l = a.pos;
                                        return o >= l + a.len || o + s <= l ? [] : e.mergeOneLineRenderPos(t, n, i, r)
                                    }(i)),
                                    activeFirstRect: null,
                                    activeLastRect: null,
                                    hover: null
                                }
                            }
                        }
                    }, {
                        key: "render",
                        value: function(e, t, n, r, i) {
                            var a = r.firstRectFlag,
                                o = r.lastRectFlag,
                                s = r.pos,
                                l = r.len,
                                c = r.top,
                                d = r.left,
                                h = r.bottom,
                                u = r.right,
                                f = r.revisionColor;
                            if (!window.APP.data.doc.useCoreMeasure) {
                                var v = c,
                                    g = h;
                                v = Math.max(1, v);
                                var p = t.parent.sublines,
                                    m = -1 !== (p ? p.indexOf(t) : -1),
                                    y = m ? t.parent.range : t.range,
                                    b = s >= y.pos && s < y.pos + y.len,
                                    w = s + l > y.pos && s + l <= y.pos + y.len,
                                    x = m && s >= t.range.begin && s < t.range.end,
                                    k = m && t.range.begin < s + l && t.range.end >= s + l,
                                    S = t.papx.bidi;
                                if (b && u - d > 1) {
                                    var _ = !m || m && x ? 6 : 0;
                                    e.beginPath(), i ? S ? (a ? (e.moveTo(u, g - _), e.lineTo(u, g)) : e.moveTo(u, g), e.lineTo(d, g)) : (a ? (e.moveTo(d, g - _), e.lineTo(d, g)) : e.moveTo(d, g), e.lineTo(u, g)) : S ? (a ? (e.moveTo(u, v + _), e.lineTo(u, v)) : e.moveTo(u, v), e.lineTo(d, v)) : (a ? (e.moveTo(d, v + _), e.lineTo(d, v)) : e.moveTo(d, v), e.lineTo(u, v)), e.lineWidth = 2, e.strokeStyle = f, e.stroke()
                                }
                                var C = s + l,
                                    P = !1;
                                if (w) P = !0;
                                else if (C > 0 && C - 1 > y.pos && C - 1 === y.pos + y.len) {
                                    var I = n.selection.getTableRange(C - 1);
                                    I && I.end === C && (P = !0)
                                }
                                if (P && u - d > 1) {
                                    var R = !m || m && k ? 6 : 0;
                                    T.isMobile ? t.isInTable || (g += 1) : g -= 1, e.beginPath(), i ? S ? (o ? (e.moveTo(d, v + R), e.lineTo(d, v)) : e.moveTo(d, v), e.lineTo(u, v)) : (o ? (e.moveTo(u, v + R), e.lineTo(u, v)) : e.moveTo(u, v), e.lineTo(d, v)) : S ? (o ? (e.moveTo(d, g - R), e.lineTo(d, g)) : e.moveTo(d, g), e.lineTo(u, g)) : (o ? (e.moveTo(u, g - R), e.lineTo(u, g)) : e.moveTo(u, g), e.lineTo(d, g)), e.lineWidth = 2, e.strokeStyle = f, e.stroke()
                                }
                                e.restoreStrokeStyle()
                            }
                        }
                    }, {
                        key: "getTableRevisionParaOffset",
                        value: function(e) {
                            for (var t = void 0, n = e.parent; n;) {
                                if (n instanceof yr.c) {
                                    t = n;
                                    break
                                }
                                n = n.parent
                            }
                            var r = 0;
                            if (t && t.style) {
                                var i = t.style.vertAlign,
                                    a = e.rect.bottom - e.rect.top;
                                if (i === Er.Center) r = (t.height - a) / 2;
                                else if (i === Er.Bottom) {
                                    var o = 0;
                                    t.style.border && (t.style.border.top && (o += Object(Y.j)(t.style.border.top.lineWidth || 0)), t.style.border.bottom && (o += Object(Y.j)(t.style.border.bottom.lineWidth || 0))), r = t.height - a - o
                                }
                            }
                            return r
                        }
                    }, {
                        key: "getMobileRevisionParaOffset",
                        value: function(e) {
                            var t = e.parent;
                            if (t instanceof g.a) {
                                var n = t.parent;
                                if (n instanceof yr.c) {
                                    var r = n.parent;
                                    if (r instanceof Lr.a)
                                        if (r.parent instanceof g.e) return r.rect.top
                                }
                            } else if (t instanceof g.e) return t.rect.top;
                            return 0
                        }
                    }, {
                        key: "getVerticalLineStartAndLineEnd",
                        value: function(e) {
                            var t = Math.round(e.rect.top) - e.rect.top,
                                n = t + Math.round(e.rect.height);
                            try {
                                var r = Object(Or.b)(e),
                                    i = window.APP.isPCMode();
                                if (r && r.viewOffset) {
                                    var a = void 0;
                                    a = i ? Math.round(r.rect.top) + Math.round(r.rect.height) - t : Math.round(r.viewOffset.y) + Math.round(r.rect.height) - Math.round(e.viewOffset.y), Math.abs(a) < 2 && (t += a)
                                }
                            } catch (e) {}
                            return {
                                startY: t,
                                endY: n
                            }
                        }
                    }, {
                        key: "needRenderPara",
                        value: function(e) {
                            var t = !1,
                                n = e === e.parent.lines[0],
                                r = e.papx && e.papx.revision && e.papx.revision.paraFormat;
                            r && (e.is_para_first || n) && Object(F.b)(i()({}, r, {
                                type: "paraFormat"
                            })) ? t = !0 : t = !!Ar(e).length;
                            return t
                        }
                    }, {
                        key: "renderPara",
                        value: function(t, n, r, i, a) {
                            var o = n === n.parent.lines[0],
                                s = n.papx && n.papx.revision && n.papx.revision.paraFormat;
                            if (Object(A.e)(s)) {
                                var l = -9,
                                    c = window.APP,
                                    d = c.isEditMode,
                                    h = c.isCardMode,
                                    u = window.APP.workspace.revisionComment;
                                if (l = window.APP.isPCMode() ? -13 : T.isMobile ? -3 : -11, s && (n.is_para_first || o)) {
                                    var f = r.doc.getDataLogic("final").getPapx(n.range.pos),
                                        v = {
                                            begin: f.pos,
                                            end: f.end
                                        },
                                        g = Object(Or.c)(n, r),
                                        p = r.selection.end.position,
                                        m = p >= v.begin && p < v.end,
                                        y = Br(s.userID);
                                    T.isMobile && "#fc0d1b" === y && u.rangesToBeRefresh && u.rangesToBeRefresh.push({
                                        pos: n.range.pos,
                                        len: n.range.len
                                    }), t.strokeStyle = y, t.fillStyle = y;
                                    var b = e.getVerticalLineStartAndLineEnd(n),
                                        w = b.startY,
                                        x = b.endY,
                                        k = g.reduce((function(e, t, n) {
                                            return 0 === n ? (e.startY = w, e.endY = x) : e.endY += Math.round(t.rect.height), e
                                        }), {
                                            startY: 0,
                                            endY: 0
                                        }),
                                        S = t.save(),
                                        _ = m && (h || d);
                                    S.setAttribute("visibility", _ ? "visible" : "hidden"), t.saveAndSetAlpha(1), t.beginPath(), t.lineWidth = 2, t.moveTo(l, k.startY), t.lineTo(l, k.endY), t.stroke(), t.restore();
                                    var C = null;
                                    n.is_para_first && ((C = t.save()).setAttribute("visibility", _ ? "hidden" : "visible"), t.saveAndSetAlpha(.4), t.beginPath(), t.lineWidth = 2, t.moveTo(l, w), t.lineTo(l, x), t.stroke(), t.restore()), a.revisionSvgNodeManager.setPapxRevision(n, S, C, n.renderInfo)
                                } else {
                                    var P = Fr.defaultArgs;
                                    if (i && (h || d)) {
                                        var I = i.pos,
                                            R = i.len;
                                        n.range.begin < I + R && n.range.end >= I && (P = Fr.activeArgs)
                                    }
                                    var M = Ar(n, !0)[0];
                                    if (M) {
                                        var N = P,
                                            E = N.lineWidth,
                                            L = N.alpha,
                                            O = e.getVerticalLineStartAndLineEnd(n),
                                            B = O.startY,
                                            F = O.endY,
                                            D = Br(M.userID);
                                        T.isMobile && "#fc0d1b" === D && u.rangesToBeRefresh && u.rangesToBeRefresh.push({
                                            pos: n.range.pos,
                                            len: n.range.len
                                        }), t.strokeStyle = D, t.fillStyle = D;
                                        var j = t.save();
                                        t.translate(l, B), t.beginPath(), t.lineWidth = E, t.saveAndSetAlpha(L), t.moveTo(0, 0), t.lineTo(0, F - B), t.stroke(), t.restore(), j && a.revisionSvgNodeManager.setChpxRevision(n, l, B, j, n.renderInfo)
                                    } else t.saveAndSetAlpha(1)
                                }
                                t.restoreFillStyle(), t.restoreStrokeStyle(), t.restoreAlpha()
                            }
                        }
                    }, {
                        key: "renderRevisionForTextPage",
                        value: function(t, n, r) {
                            if (!window.APP.data.doc.useCoreMeasure) {
                                var i = window.APP,
                                    a = i.isEditMode,
                                    o = i.isCardMode;
                                if (!T.isMobile || a || o) {
                                    var s = n.selection.selRevision.activeRevisionInfo.activeRevision,
                                        l = t.range;
                                    if (s && l && Object(A.e)(s)) {
                                        var c = l.pos,
                                            d = c + l.len,
                                            h = s.pos,
                                            u = s.len;
                                        if (!(h >= d || h + u <= c) && Object(F.b)(s)) {
                                            var f = t.textflow.isReverseLine,
                                                v = t.rect.width,
                                                g = !1,
                                                p = function(t) {
                                                    var i = t.range,
                                                        a = i.pos,
                                                        o = i.len + a;
                                                    if (!(h >= o || h + u < a)) {
                                                        var s = e.preCalculate(n, t, f ? v - t.rect.top - t.rect.height : t.rect.top);
                                                        s && s.active && s.active.length > 0 && s.active.forEach((function(i) {
                                                            e.render(r, t, n, i, f), g = !0
                                                        }))
                                                    }
                                                };
                                            return t.lines.forEach((function(e) {
                                                e instanceof _r.a && (e.sublines && e.sublines.length ? e.sublines.forEach((function(e) {
                                                    p(e)
                                                })) : p(e))
                                            })), g
                                        }
                                    }
                                }
                            }
                        }
                    }, {
                        key: "updateParaRevision",
                        value: function(e, t) {
                            var n = t.selection.getNormalRange();
                            e.forEach((function(e) {
                                var r = e.activeSvgGroup,
                                    i = e.unActiveSvgGroup,
                                    a = e.linebase,
                                    o = t.doc.getDataLogic("final").getPapx(a.range.pos),
                                    s = n.pos >= o.pos && n.pos < o.end,
                                    l = window.APP,
                                    c = l.isEditMode,
                                    d = l.isCardMode,
                                    h = s && (c || d);
                                r.setAttribute("visibility", h ? "visible" : "hidden"), i && i.setAttribute("visibility", h ? "hidden" : "visible")
                            }))
                        }
                    }, {
                        key: "updateChpxRevision",
                        value: function(e, t) {
                            var n = t.selection.selRevision.activeRevisionInfo.activeRevision,
                                r = t.selection.getNormalRange();
                            e.forEach((function(e) {
                                var t = e.linebase,
                                    i = e.left,
                                    a = e.svgNode,
                                    o = t.range,
                                    s = e.top,
                                    l = !1;
                                if (n && (window.APP.isEditMode || window.APP.isCardMode)) {
                                    var c = n.pos,
                                        d = n.len;
                                    o.pos + o.len <= c || o.pos >= c + d || (l = r.pos >= c && r.pos < c + d)
                                }
                                var h = l ? Fr.activeArgs : Fr.defaultArgs,
                                    u = h.lineWidth,
                                    f = h.alpha;
                                window.APP.isPCMode() || (s = Math.ceil(s)), a.setAttribute("transform", "translate(" + i + ", " + s + ")");
                                var v = a.childNodes[0];
                                v.setAttribute("stroke-width", u), v.setAttribute("stroke-opacity", f)
                            }))
                        }
                    }, {
                        key: "updateTextColor",
                        value: function(e, t) {
                            var n = t.selection.selRevision.activeRevisionInfo.activeRevision;
                            e.forEach((function(e) {
                                var t = e.textline,
                                    r = e.glyphGroupInfo,
                                    i = e.normalColor,
                                    a = e.revisionColor,
                                    o = e.svgNode,
                                    s = r.beginOffset + t.range.pos,
                                    l = n && s >= n.pos && s < n.pos + n.len,
                                    c = void 0;
                                c = !l || T.isMobile && l && !window.APP.isEditMode && !window.APP.isCardMode ? a : i, o.getAttribute("custom-stroke-bold") && o.setAttribute("stroke", c), o.setAttribute("fill", c)
                            }))
                        }
                    }]), e
                }(),
                Ur = "bookmark-marks",
                Gr = function() {
                    function e() {
                        this.bkmkMarksNodes = []
                    }
                    return e.needRenderBkmkMarks = function(e) {
                        var t = window.APP;
                        return t.data.doc.viewSettings.getShowBookmarkMarks() && !t.isPaginationMode() && !t.isMobileMode() && !t.isReadOnly() && e.host.layoutType !== Ne.c.CommentPage
                    }, e.renderBookmarkMarks = function(t) {
                        Vr.deleteNotExistNode();
                        var n = t.getCtx(Ur);
                        n.currentNode.setAttribute("shape-rendering", "crispEdges");
                        var r = t.textPage.renderInfo.renderUnits[Ur] || [];
                        e.generateRenderInfo({
                            ranges: t.ranges,
                            textPage: t.textPage
                        }).forEach((function(i) {
                            if (i.line && i.line.renderInfo) {
                                var a = e.renderBracket({
                                    ctx: n,
                                    textPage: t.textPage,
                                    renderInfo: i,
                                    color: "#808080"
                                });
                                a && r.push.apply(r, a)
                            }
                        })), t.textPage.renderInfo.renderUnits[Ur] = r
                    }, e.renderBracket = function(e) {
                        var t = e.ctx,
                            n = e.renderInfo,
                            r = e.color,
                            i = e.textPage,
                            a = i.viewPage.layout_index,
                            o = n.line,
                            s = {
                                pos: n.pos,
                                len: n.len
                            },
                            l = Object(nr.g)([s], i);
                        if (!l) return null;
                        o.papx && o.papx.bidi && l.length > 1 && l.pop();
                        for (var c = [], d = 0; d < l.length; d++) {
                            var h = l[d],
                                u = o.rect.top,
                                f = {
                                    x: 0,
                                    y: -u
                                },
                                v = t.save();
                            t.translate(0, Math.round(u));
                            var g = Math.round(h.left + f.x),
                                p = Math.round(h.right + f.x),
                                m = Math.round(h.top + f.y),
                                y = Math.round(h.bottom + f.y),
                                b = !1;
                            if (n.hasLeftBracket && 0 === d && (t.beginPath(), t.moveTo(g + 4, m + .4), t.lineTo(g, m + .4), t.lineTo(g, y - 2), t.lineTo(g + 4, y - 2), b = !0), n.hasRightBracket && d === l.length - 1) {
                                var w = s.pos + s.len;
                                n.hasLeftBracket || t.beginPath();
                                var x = 0 === w ? g : p;
                                0 === s.len ? (t.moveTo(g - 4, m + .4), t.lineTo(g, m + .4), t.lineTo(g, y - 2), t.lineTo(g - 4, y - 2)) : (t.moveTo(x - 4, m + .4), t.lineTo(x, m + .4), t.lineTo(x, y - 2), t.lineTo(x - 4, y - 2)), b = !0
                            }
                            if (b) {
                                t.strokeStyle = r;
                                var k = window.APP.workspace.config.zoom;
                                t.lineWidth = 2 / k, t.stroke(), Vr.addMarkNode(a, n.key, v)
                            }
                            t.restore(), c.push({
                                y: o.rect.top,
                                lineRenderInfos: [o.renderInfo],
                                svgNode: v
                            })
                        }
                        return c
                    }, e.generateRenderInfo = function(e) {
                        var t = e.textPage.range,
                            n = [];
                        if (!t) return n;
                        var r, i, a = e.textPage.lines,
                            o = t.pos,
                            s = o + t.len,
                            l = e.ranges;
                        return l && l.length ? (l.filter((function(e) {
                            return !(e.pos >= s || e.pos + e.len <= o)
                        })), l.forEach((function(e) {
                            r = e.pos, i = r + e.len;
                            var t = a.find((function(e) {
                                return e.parent.layoutType === Ne.c.CellPage && e.range.end + 1 === i
                            }));
                            t && (i = t.range.end), a.forEach((function(t) {
                                if (t.layoutType === Ne.c.TextLine) {
                                    var a = t.range.pos,
                                        o = t.range.len + a;
                                    i <= a || r >= o ? r === i && r === a && i < o && n.push({
                                        pos: r,
                                        len: 0,
                                        hasLeftBracket: !0,
                                        hasRightBracket: !0,
                                        key: e.name + "both",
                                        line: t
                                    }) : r >= a && i <= o ? n.push({
                                        pos: e.pos,
                                        len: e.len,
                                        hasLeftBracket: !0,
                                        hasRightBracket: !0,
                                        key: e.name + "both",
                                        line: t
                                    }) : r < a && i > o ? n.push({
                                        pos: a,
                                        len: o - a,
                                        hasLeftBracket: !1,
                                        hasRightBracket: !1,
                                        key: e.name + "none",
                                        line: t
                                    }) : r < a && i <= o ? n.push({
                                        pos: a,
                                        len: i - a,
                                        hasLeftBracket: !1,
                                        hasRightBracket: !0,
                                        key: e.name + "end",
                                        line: t
                                    }) : r >= a && i > o && n.push({
                                        pos: r,
                                        len: o - r,
                                        hasLeftBracket: !0,
                                        hasRightBracket: !1,
                                        key: e.name + "start",
                                        line: t
                                    })
                                }
                            }))
                        })), n) : []
                    }, e.prototype.clearMarks = function() {
                        this.bkmkMarksNodes = []
                    }, e.prototype.addMarkNode = function(e, t, n) {
                        this.bkmkMarksNodes[e] || (this.bkmkMarksNodes[e] = {}), this.bkmkMarksNodes[e][t] = n
                    }, e.prototype.deleteNotExistNode = function() {
                        var e = this,
                            t = window.APP.workspace.currentUsedPage;
                        this.bkmkMarksNodes.forEach((function(n, r) {
                            t.includes(r) || delete e.bkmkMarksNodes[r]
                        }))
                    }, e.prototype.fixBkmkMarkWidth = function() {
                        var e = window.APP.workspace.config.zoom * window.devicePixelRatio,
                            t = e && 2 / e;
                        this.bkmkMarksNodes.forEach((function(e) {
                            for (var n in e) {
                                var r = e[n].children[0],
                                    i = null == r ? void 0 : r.attributes["stroke-width"];
                                r && t && i && (r.attributes["stroke-width"].value = t)
                            }
                        }))
                    }, e
                }(),
                Hr = Gr,
                Vr = new Gr,
                Xr = n("bc81"),
                qr = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, null, [{
                        key: "render",
                        value: function(t, n, r, i, a, o) {
                            var s = -t.rect.top,
                                l = (r ? i - t.rect.bottom : t.rect.top) + s,
                                c = l + t.rect.height,
                                d = {},
                                h = {},
                                u = t.renderInfo;
                            n.save(), n.fillStyle = "#F46D43", n.globalAlpha = .3, t.sublines && t.sublines.length ? t.sublines.forEach((function(t) {
                                t.documentFields && e._doRender(t, l, c, {
                                    ctx: n,
                                    documentFiledPosMap: d,
                                    brackets: h,
                                    displayDocumentFields: a,
                                    canvas: o,
                                    renderInfo: u
                                })
                            })) : e._doRender(t, l, c, {
                                ctx: n,
                                documentFiledPosMap: d,
                                brackets: h,
                                displayDocumentFields: a,
                                canvas: o,
                                renderInfo: u
                            }), n.globalAlpha = 1, n.strokeStyle = "#F46D43", n.lineWidth = 1;
                            var f = t.papx ? t.papx.bidi : t.sublines && t.sublines[0].papx && t.sublines[0].papx.bidi,
                                v = o.documentFieldSvgNodeManager;
                            h.start && (f ? h.start.forEach((function(t) {
                                var r = d[t];
                                r && v.addBracket(t, e._doRenderRightBracket(r.maxRight, l, c, n), u)
                            })) : h.start.forEach((function(t) {
                                var r = d[t];
                                r && v.addBracket(t, e._doRenderLeftBracket(r.minLeft, l, c, n), u)
                            }))), h.end && (f ? h.end.forEach((function(t) {
                                var r = d[t];
                                r && v.addBracket(t, e._doRenderLeftBracket(r.minLeft, l, c, n), u)
                            })) : h.end.forEach((function(t) {
                                var r = d[t];
                                r && v.addBracket(t, e._doRenderRightBracket(r.maxRight, l, c, n), u)
                            }))), h.cursor && h.cursor.forEach((function(t) {
                                var r = t.name,
                                    i = t.pos;
                                v.addBracket(r, e._doRenderCardBracket(i, l, c, n), u)
                            })), n.restore()
                        }
                    }, {
                        key: "_doRender",
                        value: function(t, n, r, i) {
                            var a = i.ctx,
                                o = i.documentFiledPosMap,
                                s = i.brackets,
                                l = i.displayDocumentFields,
                                c = i.canvas,
                                d = i.renderInfo,
                                h = t.documentFields,
                                u = t.documentFieldBrackets,
                                f = c.documentFieldSvgNodeManager,
                                v = window.APP.data.selection.selContext.activeDocumentFieldNames,
                                g = v && v.length && v[0],
                                p = l === Xr.wpsDisplayDocumentFields;
                            h && h.forEach((function(t) {
                                var i = t.documentFieldNames,
                                    s = t.range,
                                    l = s.left,
                                    c = s.right,
                                    h = p && a.fillRect(l, n, c - l, r - n);
                                i.forEach((function(t) {
                                    var n = o[t];
                                    n ? (n.minLeft = Math.min(l, n.minLeft), n.maxRight = Math.max(c, n.maxRight)) : o[t] = {
                                        minLeft: l,
                                        maxRight: c
                                    }, p && (f.addRect(t, h, d), t == g && e.activeRect(h))
                                }))
                            })), u && (u.start && (s.start ? s.start = [].concat(y()(s.start), y()(u.start)) : s.start = u.start), u.end && (s.end ? s.end = [].concat(y()(s.end), y()(u.end)) : s.end = u.end), u.cursor && (s.cursor ? s.cursor = [].concat(y()(s.cursor), y()(u.cursor)) : s.cursor = u.cursor))
                        }
                    }, {
                        key: "_doRenderLeftBracket",
                        value: function(e, t, n, r) {
                            return r.beginPath(), r.moveTo(e + 2, t), r.lineTo(e, t), r.lineTo(e, n), r.lineTo(e + 2, n), r.stroke()
                        }
                    }, {
                        key: "_doRenderRightBracket",
                        value: function(e, t, n, r) {
                            return r.beginPath(), r.moveTo(e - 2, t), r.lineTo(e, t), r.lineTo(e, n), r.lineTo(e - 2, n), r.stroke()
                        }
                    }, {
                        key: "_doRenderCardBracket",
                        value: function(e, t, n, r) {
                            return r.beginPath(), r.moveTo(e - 2, t), r.lineTo(e + 2, t), r.moveTo(e, t), r.lineTo(e, n), r.moveTo(e - 2, n), r.lineTo(e + 2, n), r.stroke()
                        }
                    }, {
                        key: "activeRect",
                        value: function(e) {
                            e.setAttribute("fill-opacity", .6)
                        }
                    }, {
                        key: "unactiveRect",
                        value: function(e) {
                            e.setAttribute("fill-opacity", .3)
                        }
                    }, {
                        key: "activeBracket",
                        value: function(e) {
                            e.setAttribute("stroke-width", 1.5)
                        }
                    }, {
                        key: "unactiveBracket",
                        value: function(e) {
                            e.setAttribute("stroke-width", 1)
                        }
                    }]), e
                }(),
                Yr = n("bb4a");

            function Zr(e) {
                var t = e.ctx,
                    n = e.renderInfo,
                    r = e.color,
                    i = e.textPage,
                    a = n.line,
                    o = {
                        pos: n.pos,
                        len: n.len
                    },
                    s = Object(nr.g)([o], i);
                if (!s) return null;
                a.papx && a.papx.bidi && s.length > 1 && s.pop();
                var l = [];

                function c(e) {
                    return e % 1 <= .75 ? Math.floor(e) : Math.ceil(e)
                }
                for (var d = 0; d < s.length; d++) {
                    var h = s[d],
                        u = a.rect.top,
                        f = {
                            x: 0,
                            y: -u
                        },
                        v = t.save();
                    t.translate(0, c(u));
                    var g = c(h.left + f.x) + .5,
                        p = c(h.right + f.x) + .5,
                        m = c(h.top + f.y) + .5,
                        y = c(h.bottom + f.y) + .5,
                        b = h.height;
                    0 !== o.len && (t.fillStyle = r.background, t.fillRect(g - 1, m + 1, p - g + 2, c(b - 2)));
                    var w = !1;
                    if (n.hasLeftBracket && 0 === d && (t.beginPath(), t.moveTo(g + 2, m + 1), t.lineTo(g - 1, m + 1), t.lineTo(g - 1, y - 1), t.lineTo(g + 2, y - 1), w = !0), n.hasRightBracket && d === s.length - 1) {
                        var x = o.pos + o.len;
                        n.hasLeftBracket || t.beginPath();
                        var k = 0 === x ? g : p;
                        0 === o.len ? (t.moveTo(g - 3.5, m + 1), t.lineTo(g - 1, m + 1), t.lineTo(g - 1, y - 1), t.lineTo(g - 3.5, y - 1)) : (t.moveTo(k - 2, m + 1), t.lineTo(k + 1, m + 1), t.lineTo(k + 1, y - 1), t.lineTo(k - 2, y - 1)), w = !0
                    }
                    if (w) {
                        t.strokeStyle = r.bracket;
                        var S = window.devicePixelRatio;
                        t.lineWidth = 1 / S * Math.round(S), t.stroke()
                    }
                    t.restore(), l.push({
                        y: a.rect.top,
                        lineRenderInfos: [a.renderInfo],
                        svgNode: v
                    })
                }
                return l
            }

            function Qr(e) {
                var t = e.textPage.range,
                    n = [];
                if (!t) return n;
                var r, i, a = e.textPage.lines,
                    o = t.pos,
                    s = o + t.len;
                return e.ranges.forEach((function(e) {
                    r = e.pos, (i = r + e.len) < o || r >= s || a.forEach((function(t) {
                        if (t.layoutType === Ne.c.TextLine) {
                            var a = t.range.pos,
                                o = t.range.len + a;
                            i <= a || r >= o ? r === i && r === a && i < o && n.push({
                                pos: r,
                                len: 0,
                                hasLeftBracket: !0,
                                hasRightBracket: !0,
                                line: t
                            }) : r >= a && i <= o ? n.push({
                                pos: e.pos,
                                len: e.len,
                                hasLeftBracket: !0,
                                hasRightBracket: !0,
                                line: t
                            }) : r < a && i > o ? n.push({
                                pos: a,
                                len: o - a,
                                hasLeftBracket: !1,
                                hasRightBracket: !1,
                                line: t
                            }) : r < a && i <= o ? n.push({
                                pos: a,
                                len: i - a,
                                hasLeftBracket: !1,
                                hasRightBracket: !0,
                                line: t
                            }) : r >= a && i > o && n.push({
                                pos: r,
                                len: o - r,
                                hasLeftBracket: !0,
                                hasRightBracket: !1,
                                line: t
                            })
                        }
                    }))
                })), n
            }

            function Jr() {
                var e = window.APP.restrictEditHandler;
                return e && (e.isInReadonlyProtectMode || e.isInCommentProtectMode) ? {
                    background: "rgba(170,210,255, 1)",
                    bracket: "rgb(47, 85, 151)"
                } : {
                    background: "rgba(192, 192, 192, 1)",
                    bracket: "#000000"
                }
            }
            var Kr = n("bd0f"),
                $r = {
                    fontStyle: "",
                    fontWeight: "",
                    fontSize: "14",
                    fontFamily: "sans-serif"
                },
                ei = Object(Y.j)(315),
                ti = Object(Y.j)(180),
                ni = void 0;

            function ri() {
                if (!ni) {
                    var e = new R.a;
                    ni = e.calculateHeight({}, "M", $r)
                }
                return ni
            }

            function ii(e, t) {
                if (e.layoutType === pr.c.TextLine) {
                    var n = e.papx || e.sublines && e.sublines[0].papx;
                    if (n && !n.getPropVal("sup_line_num")) {
                        if (t) {
                            var r = e.glyphGroupInfos;
                            if (r) {
                                var i = r.find((function(e) {
                                    return e.isVisible()
                                }));
                                if (i && (i.isParaBreak() || i.isLineBreak())) return !1
                            }
                        }
                        return !0
                    }
                }
                return !1
            }
            var ai = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, null, [{
                        key: "render",
                        value: function(e, t, n, r) {
                            var i = arguments.length > 4 && void 0 !== arguments[4] ? arguments[4] : {},
                                a = i.isRTL,
                                o = i.isMulCol,
                                s = t.step,
                                l = t.blankNoLineNumber,
                                c = o ? ti : ei;
                            r.fontFace = $r, r.fillStyle = "#000000";
                            var d = e.textflow.isTransposeCoor,
                                h = e.textflow.isReverseLine;
                            e.lines.forEach((function(t) {
                                if (ii(t, l)) {
                                    var i = n.count++;
                                    if (i % s == 0) {
                                        var o = "" + i,
                                            u = r.measureText(o).width,
                                            f = h ? e.rect.width - t.rect.top - t.rect.height - t.rect.top : 0,
                                            v = t.papx || t.sublines && t.sublines[0].papx,
                                            g = void 0;
                                        switch (Object(X.a)(v, d)) {
                                            case Te.d:
                                                f += (g = ri()).ascent;
                                                break;
                                            case Te.c:
                                                f += -(g = ri()).height / 2 + g.ascent;
                                                break;
                                            case Te.b:
                                                f -= (g = ri()).descent
                                        }
                                        var p = t.rect.top + t.baseline + f,
                                            m = a ? (d ? e.rect.height : e.rect.width) + c : -c - u;
                                        r.fillTextPos(o, m, p, {})
                                    }
                                }
                            }))
                        }
                    }, {
                        key: "updateLineNumbering",
                        value: function(t, n) {
                            var r = t,
                                i = n.getLayoutPageCache(t);
                            if (i.mainpages && i.mainpages[0].section.getLineNumbering() && i.mainpages[0].section.getLineNumbering().restart !== Kr.b)
                                for (; r > 0;) {
                                    var a = n.getLayoutPageCache(r - 1);
                                    if (void 0 !== a.nextLineNumbering) break;
                                    var o = a.mainpages;
                                    if (!o) break;
                                    var s = o[o.length - 1];
                                    if (!s || !s.section.getLineNumbering()) break;
                                    --r;
                                    var l = o[0];
                                    if (!l.section.getLineNumbering() || l.section.getLineNumbering().restart === Kr.b) break
                                }
                            for (var c = r; c <= t; ++c) e._updateLineNumberingForLayoutPage(n.getLayoutPageCache(c), n.getLayoutPageCache(c - 1))
                        }
                    }, {
                        key: "_updateLineNumberingForLayoutPage",
                        value: function(e, t) {
                            var n = void 0,
                                r = e.mainpages;
                            r && r.forEach((function(e, i) {
                                var a = e.section.getLineNumbering();
                                if (a && 0 !== a.step) {
                                    if (n) i > 0 && e.section !== r[i - 1].section && a.restart === Kr.c && (n.count = Math.max(1, a.start + 1));
                                    else {
                                        var o = Math.max(1, a.start + 1);
                                        if (t && 0 === i)
                                            if (a.restart === Kr.a && void 0 !== t.nextLineNumbering) o = t.nextLineNumbering;
                                            else if (a.restart === Kr.c) {
                                            var s = t.mainpages;
                                            s[s.length - 1].section === e.section && (o = t.nextLineNumbering)
                                        }
                                        n = {
                                            count: Math.max(1, o)
                                        }
                                    }
                                    var l = a.blankNoLineNumber;
                                    e.lines.forEach((function(e) {
                                        ii(e, l) && ++n.count
                                    }))
                                } else n = null
                            })), n && (e.nextLineNumbering = n.count)
                        }
                    }]), e
                }(),
                oi = n("2ca1"),
                si = n("e4e3"),
                li = Object(Y.j)(80),
                ci = Object(Y.j)(80),
                di = {
                    lineWidth: 0,
                    style: 0
                };

            function hi(e) {
                return {
                    lineStyle: zn(e.style),
                    color: (t = e, new lt.c(t.color).color),
                    width: e.lineWidth
                };
                var t
            }

            function ui(e, t) {
                return e.color === t.color && (e.width === t.width && (e.style === t.style && (!(Math.abs(e.x - t.x) >= .01) && (Math.abs(e.y1 - t.y2) < .01 ? (t.y2 = e.y2, !0) : Math.abs(e.y2 - t.y1) < .01 && (t.y1 = e.y1, !0)))))
            }

            function fi(e) {
                var t = e.border;
                if (t && (t.before_width || t.after_width || t.left_width || t.right_width)) return !0;
                var n = e.sublines,
                    r = !1;
                return n && n.some((function(e) {
                    if ((t = e.border) && (t.before_width || t.after_width || t.left_width || t.right_width)) return r = !0, !0
                })), r
            }
            var vi = ["left_indent_abs", "left_indent_chars", "right_indent_abs", "right_indent_chars"],
                gi = ["border_top", "border_bottom", "border_left", "border_right"],
                pi = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, null, [{
                        key: "renderPapxBorder",
                        value: function(e, t) {
                            var n = t.textflow.isReverseLine,
                                r = t.renderInfo.renderUnits["para-border"] || [],
                                i = t.lines;
                            i && function() {
                                for (var a = void 0, o = void 0, s = function() {
                                        if (o) {
                                            a || (a = e.getCtx("para-border")), o.svgNode = a.save();
                                            var t = [];
                                            o.top && (o.top.forEach((function(e) {
                                                var n = e.x1,
                                                    r = e.x2,
                                                    i = e.y,
                                                    a = e.isLeftSideLimit,
                                                    s = e.isRightSideLimit;
                                                i -= Object(Y.j)(o.realWidthTop);
                                                var l = void 0,
                                                    c = void 0;
                                                a || (n -= Object(Y.j)(o.realWidthLeft || 0) / 2 + li, l = o.renderBorderLeft), s || (r += Object(Y.j)(o.realWidthRight || 0) / 2 + ci, c = o.renderBorderRight);
                                                var d = {
                                                    main: o.renderBorderTop,
                                                    x1: n,
                                                    x2: r,
                                                    y: i,
                                                    lb: l,
                                                    rb: c
                                                };
                                                t.push(Un(d))
                                            })), delete o.top), o.between && (o.between.forEach((function(e) {
                                                var n = e.x1,
                                                    r = e.x2,
                                                    i = e.y,
                                                    a = e.isLeftSideLimit,
                                                    s = e.isRightSideLimit;
                                                i -= Object(Y.j)(o.realWidthBetween);
                                                var l = void 0,
                                                    c = void 0,
                                                    d = void 0,
                                                    h = void 0;
                                                a || (n -= Object(Y.j)(o.realWidthLeft || 0) / 2 + li, l = c = o.renderBorderLeft), s || (r += Object(Y.j)(o.realWidthRight || 0) / 2 + ci, d = h = o.renderBorderRight);
                                                var u = {
                                                    main: o.renderBorderBetween,
                                                    x1: n,
                                                    x2: r,
                                                    y: i,
                                                    lt: l,
                                                    lb: c,
                                                    rt: d,
                                                    rb: h
                                                };
                                                t.push(Un(u))
                                            })), delete o.between), o.bottom && (o.bottom.forEach((function(e) {
                                                var n = e.x1,
                                                    r = e.x2,
                                                    i = e.y,
                                                    a = e.isLeftSideLimit,
                                                    s = e.isRightSideLimit,
                                                    l = void 0,
                                                    c = void 0;
                                                a || (n -= Object(Y.j)(o.realWidthLeft || 0) / 2 + li, l = o.renderBorderLeft), s || (r += Object(Y.j)(o.realWidthRight || 0) / 2 + ci, c = o.renderBorderRight);
                                                var d = {
                                                    main: o.renderBorderBottom,
                                                    x1: n,
                                                    x2: r,
                                                    y: i,
                                                    lt: l,
                                                    rt: c
                                                };
                                                t.push(Un(d))
                                            })), delete o.bottom), o.left && (o.left.forEach((function(e) {
                                                var n = e.x,
                                                    r = e.y1,
                                                    i = e.y2,
                                                    a = e.needOffsetTop,
                                                    s = e.useBottom;
                                                n -= Object(Y.j)(o.realWidthLeft) / 2 + li;
                                                var l = void 0,
                                                    c = void 0;
                                                a && (o.renderBorderBetween ? (r -= Object(Y.j)(o.realWidthBetween || 0), l = o.renderBorderBetween) : (r -= Object(Y.j)(o.realWidthTop || 0), l = o.renderBorderTop)), s && (c = o.renderBorderBottom);
                                                var d = {
                                                    main: o.renderBorderLeft,
                                                    x: n,
                                                    y1: r,
                                                    y2: i,
                                                    tr: l,
                                                    br: c
                                                };
                                                t.push(Gn(d))
                                            })), delete o.left), o.right && (o.right.forEach((function(e) {
                                                var n = e.x,
                                                    r = e.y1,
                                                    i = e.y2,
                                                    a = e.needOffsetTop,
                                                    s = e.useBottom;
                                                n += Object(Y.j)(o.realWidthRight) / 2 + ci;
                                                var l = void 0,
                                                    c = void 0;
                                                a && (o.renderBorderBetween ? (r -= Object(Y.j)(o.realWidthBetween || 0), l = o.renderBorderBetween) : (r -= Object(Y.j)(o.realWidthTop || 0), l = o.renderBorderTop)), s && (c = o.renderBorderBottom);
                                                var d = {
                                                    main: o.renderBorderRight,
                                                    x: n,
                                                    y1: r,
                                                    y2: i,
                                                    tl: l,
                                                    bl: c
                                                };
                                                t.push(Gn(d))
                                            })), delete o.right), Wn(e.canvas, a, t), a.restore(), r.push(o), o = null
                                        }
                                    }, l = function(e, t) {
                                        for (var n = e.papx || e.sublines && e.sublines[0].papx, r = t.papx || t.sublines && t.sublines[0].papx, i = 0, a = vi.length; i < a; ++i)
                                            if (n.getPropVal(vi[i]) !== r.getPropVal(vi[i])) return !1;
                                        for (var o = 0, s = gi.length; o < s; ++o)
                                            if (!Object(si.a)(n[gi[o]], r[gi[o]])) return !1;
                                        return !0
                                    }, c = function(e, r, i, a) {
                                        var s = e.papx,
                                            l = !i && s.getPropVal("border_top") || di,
                                            c = s.getPropVal("border_left") || di,
                                            d = a && s.getPropVal("border_bottom") || di,
                                            h = s.getPropVal("border_right") || di,
                                            u = i && s.getPropVal("border_between") || di,
                                            f = e.border,
                                            v = f.before_width,
                                            g = f.after_width,
                                            p = f.left_width,
                                            m = f.right_width,
                                            y = e.borderAndShdRect,
                                            b = y.left,
                                            w = y.right,
                                            x = e.borderAndShdRect,
                                            k = x.top,
                                            S = x.bottom;
                                        (n && (k = (S = t.rect.width - k) - e.rect.height), r) && (S = e.parent.rect.bottom - Object(Y.j)(d && d.lineWidth || 0));
                                        var _ = e.isSubLine && e.isLeftSideLimit(),
                                            C = e.isSubLine && e.isRightSideLimit();
                                        o.borderRect = {
                                            x_left: b,
                                            x_right: w,
                                            y_top: k,
                                            y_bottom: S
                                        };
                                        var P = !1;
                                        if (v && u.lineWidth && u.style) {
                                            o.between || (o.between = []), o.between.push({
                                                x1: b,
                                                x2: w,
                                                y: n ? S : k,
                                                isLeftSideLimit: _,
                                                isRightSideLimit: C
                                            });
                                            var I = o.renderBorderBetween = hi(u),
                                                R = I.lineStyle,
                                                M = I.width;
                                            o.realWidthBetween = dn(R, M).nTotalWidth, P = !0
                                        }
                                        var T = n ? d : l;
                                        if ((n ? g : v) && T.lineWidth && T.style) {
                                            o.top || (o.top = []), o.top.push({
                                                x1: b,
                                                x2: w,
                                                y: k,
                                                isLeftSideLimit: _,
                                                isRightSideLimit: C
                                            });
                                            var N = o.renderBorderTop = hi(T),
                                                E = N.lineStyle,
                                                L = N.width;
                                            o.realWidthTop = dn(E, L).nTotalWidth, P = !0
                                        }
                                        var O = n ? l : d;
                                        if ((n ? v : g) && O.lineWidth && O.style) {
                                            o.bottom || (o.bottom = []), o.bottom.push({
                                                x1: b,
                                                x2: w,
                                                y: S,
                                                isLeftSideLimit: _,
                                                isRightSideLimit: C
                                            });
                                            var A = o.renderBorderBottom = hi(O),
                                                B = A.lineStyle,
                                                F = A.width;
                                            o.realWidthBottom = dn(B, F).nTotalWidth
                                        }
                                        if (p && c.lineWidth && c.style) {
                                            o.left || (o.left = []);
                                            var D = o.left.length ? o.left[o.left.length - 1] : null,
                                                j = {
                                                    x: b,
                                                    y1: k,
                                                    y2: S,
                                                    needOffsetTop: P,
                                                    useBottom: a
                                                },
                                                W = o.renderBorderLeft = hi(c),
                                                z = W.lineStyle,
                                                U = W.width;
                                            o.realWidthLeft = dn(z, U).nTotalWidth, D && ui(j, D) ? D.useBottom = !0 : o.left.push(j)
                                        }
                                        if (m && h.lineWidth && h.style) {
                                            o.right || (o.right = []);
                                            var G = o.right.length ? o.right[o.right.length - 1] : null,
                                                H = {
                                                    x: w,
                                                    y1: k,
                                                    y2: S,
                                                    needOffsetTop: P,
                                                    useBottom: a
                                                },
                                                V = o.renderBorderRight = hi(h),
                                                X = V.lineStyle,
                                                q = V.width;
                                            o.realWidthRight = dn(X, q).nTotalWidth, G && ui(H, G) ? G.useBottom = !0 : o.right.push(H)
                                        }
                                    }, d = 0, h = i.length; d < h; ++d) {
                                    var u = i[d];
                                    u.layoutType === Ne.c.TextLine && fi(u) && u.renderInfo.needRenderBorder ? function() {
                                        var e = u.is_para_first && d > 0 && i[d - 1].layoutType === Ne.c.TextLine && l(u, i[d - 1]);
                                        if (e) {
                                            var t = (u.papx || u.sublines && u.sublines[0].papx).getPropVal("border_between") || di;
                                            t.lineWidth && t.style && s()
                                        }
                                        o || (o = {
                                            y: 0,
                                            lineRenderInfos: []
                                        }), o.lineRenderInfos.push(u.renderInfo);
                                        var n = d === h - 1 && u.host.layoutType === Ne.c.SnippetScene,
                                            r = u.is_para_last && (d === h - 1 || i[d + 1].layoutType !== Ne.c.TextLine || !l(u, i[d + 1]));
                                        u.sublines && u.sublines.length ? u.sublines.forEach((function(t) {
                                            c(t, n, e, r)
                                        })) : c(u, n, e, r), r && s()
                                    }() : s()
                                }
                                s()
                            }(), r.length ? t.renderInfo.renderUnits["para-border"] = r : delete t.renderInfo.renderUnits["para-border"]
                        }
                    }]), e
                }(),
                mi = function(e) {
                    e.parentNode.removeChild(e)
                },
                yi = function(e) {
                    for (var t = e[0], n = 1, r = e.length; n < r; ++n)
                        if (Math.abs(e[n] - t) > .01) return !1;
                    return !0
                },
                bi = function(e) {
                    var t = !1,
                        n = !1,
                        r = function e(r) {
                            var i = r.shadingBackColorInfos,
                                a = r.highlightColorInfos,
                                o = r.shading_texture;
                            n = i && i.length || a && a.length || r.autoNumHighlightColorInfo, t = o >= 0, r.zones && r.zones.forEach((function(t) {
                                ur.b.TwoLinesInOne === t.type && t.secondLine && (e(t.firstLine), e(t.secondLine))
                            }))
                        };
                    return e.sublines && e.sublines.length ? e.sublines.forEach((function(e) {
                        r(e)
                    })) : r(e), {
                        vaildShading_back_color: t,
                        vaildShadingsOrHighlights: n
                    }
                },
                wi = function(e) {
                    var t = void 0,
                        n = 0;
                    return Object.keys(e).forEach((function(r) {
                        e[r] > n && (t = r, n = e[r])
                    })), t
                },
                xi = function(e, t, n) {
                    var r = e.getAttribute("transform") || "";
                    r.startsWith("translate(") >= 0 && (r = r.substr(r.indexOf(")") + 1)), e.setAttribute("transform", "translate(" + t + ", " + n + ")" + r)
                },
                ki = function(e) {
                    function t() {
                        o()(this, t);
                        var e = u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this));
                        return e.selfInfo = null, e.getCtx = e.getCtx.bind(e), e
                    }
                    return v()(t, e), l()(t, [{
                        key: "reset",
                        value: function(e, t, n, r) {
                            this._init(e, t, null), this.data = n, this.isMobile = window.APP.isMobileMode() || window.APP.isWebMode(), this.parentGetCtx = r, this._ctxs = {}, this._renderSvgs = {}
                        }
                    }, {
                        key: "getCtx",
                        value: function(e) {
                            var t = this._ctxs[e];
                            if (!t) {
                                if (this.parentGetCtx) {
                                    this._ctxs[e] = t = this.parentGetCtx.getCtx(e);
                                    var n = this.renderInfo && this.renderInfo.renderSvgs && this.renderInfo.renderSvgs[e];
                                    t.save(null, n);
                                    var r = oi.b[e];
                                    n || this._doTranslate(t, !r || r.x, !r || r.y)
                                } else {
                                    var i = this.ctx.currentNode,
                                        a = Object(nr.b)(e, i);
                                    a && (this._renderSvgs[e] = a), this._ctxs[e] = t = this.ctx.createCtxFragment(e, {}, a)
                                }
                                var o = oi.a[e];
                                o && t.currentNode.setAttribute("shape-rendering", o)
                            }
                            return t
                        }
                    }, {
                        key: "get_coororigin_pos2precoor",
                        value: function() {
                            var e = this.textpage.coororigin_pos2parent,
                                t = this.typoContext.position,
                                n = lr.a.add(e, t);
                            return (!e || 0 === e.x && 0 === e.y) && (n = lr.a.add(n, this.textpage.position2parent)), n
                        }
                    }, {
                        key: "getColorByTagid",
                        value: function(e) {
                            return this.data.selection.selCoop.coopInfo.getColorByTagid(e)
                        }
                    }, {
                        key: "getSelfInfo",
                        value: function() {
                            return this.selfInfo || (window.APP.isLogin() ? this.selfInfo = this.data.selection.selCoop.coopInfo.coopInfos.find((function(e) {
                                return e.userid === window.APP.info.userid
                            })) : this.selfInfo = {
                                tagid: -1
                            }), this.selfInfo
                        }
                    }, {
                        key: "render",
                        value: function(e, t, n, r) {
                            this.textpage = e;
                            var i = this.renderInfo;
                            if (!i || !i.svgNode || i.removed || i.expired || i.moved || r && (r.lineNumbering || r.hasExceptions)) {
                                this.typoContext = n, this.typoContext.enter(e), Yr.a.dispatchEvent(Yr.a.canvas.ON_BEFORE_TEXT_PAGE_RENDER, this.textpage), this.params = r, this.coororigin_pos2precoor = this.get_coororigin_pos2precoor();
                                var a = this._render(r);
                                return this.typoContext.exit(), a
                            }
                            if (r && r.cleanLineNumbering) {
                                var o = Object(nr.b)("line-numbering", i.svgNode);
                                if (o) try {
                                    o.parentNode.removeChild(o)
                                } catch (e) {}
                            }
                            this.ctx.seekNextInsertPos()
                        }
                    }, {
                        key: "_doTranslate",
                        value: function(e) {
                            var t = !(arguments.length > 1 && void 0 !== arguments[1]) || arguments[1],
                                n = !(arguments.length > 2 && void 0 !== arguments[2]) || arguments[2],
                                r = this.coororigin_pos2precoor,
                                i = this.textflow,
                                a = i.rotate,
                                o = i.scale,
                                s = this.params && this.params.yOffset || 0;
                            e.translate(t ? Math.round(r.x) : 0, n ? Math.round(r.y + s) : 0), e.rotate(a), e.scale(o.x, o.y)
                        }
                    }, {
                        key: "_updateRenderSvgTranslate",
                        value: function(e, t, n) {
                            var r = this.coororigin_pos2precoor,
                                i = this.params && this.params.yOffset || 0;
                            xi(e, t ? Math.round(r.x) : 0, n ? Math.round(r.y + i) : 0)
                        }
                    }, {
                        key: "_render",
                        value: function(e) {
                            var t = this;
                            this.renderInfo || (this.textpage.renderInfo = {
                                renderUnits: {}
                            });
                            var n = this.renderInfo.svgNode,
                                r = void 0;
                            if (this.parentGetCtx) {
                                if (this.renderInfo.moved) {
                                    var i = this.renderInfo.renderSvgs;
                                    i && Object.keys(i).forEach((function(e) {
                                        var n = oi.b[e];
                                        t._updateRenderSvgTranslate(i[e], !n || n.x, !n || n.y)
                                    })), delete this.renderInfo.moved
                                }
                            } else {
                                var a = this.ctx;
                                if (r = this.ctx.save(null, n), this.textpage.svgNode = r, n) {
                                    if (this.renderInfo.moved) {
                                        var o = this.coororigin_pos2precoor,
                                            s = this.params && this.params.yOffset || 0;
                                        xi(n, Math.round(o.x), Math.round(o.y + s)), delete this.renderInfo.moved
                                    }
                                } else if (this._doTranslate(a), e && e.pageClipRect) {
                                    var l = e.pageClipRect;
                                    a.clipRect(l.left - this.coororigin_pos2precoor.x, l.top - this.coororigin_pos2precoor.y, l.right - l.left, l.bottom - l.top), this.textpage.renderInfo.pageClipRect = l
                                }
                            }
                            if (this.defaultColor = "#000000", this.textpage.parent && this.textpage.parent.style && this.textpage.parent.style.shd) {
                                var c = this.textpage.parent.style.shd.backColor;
                                "#000000" == new lt.c(c).colorEx && (this.defaultColor = "#ffffff")
                            }
                            var d = this._prepare(),
                                h = d.editExceptions,
                                u = d.formatContentControls,
                                f = d.bookmarks;
                            if (function(e) {
                                    var t = e.getCtx("editable-area");
                                    t.currentNode.setAttribute("shape-rendering", "crispEdges");
                                    var n = e.textPage.renderInfo.renderUnits["editable-area"] || [];
                                    Qr({
                                        ranges: e.ranges,
                                        textPage: e.textPage
                                    }).forEach((function(r) {
                                        if (r.line && r.line.renderInfo && r.line.renderInfo.needRenderEditable) {
                                            var i = Zr({
                                                ctx: t,
                                                textPage: e.textPage,
                                                renderInfo: r,
                                                color: (a = window.__CONFIG__.wps.contentControlProtectionBackground || "#AAD2FF", {
                                                    background: a,
                                                    bracket: "#2F5597"
                                                })
                                            });
                                            i && n.push.apply(n, i)
                                        }
                                        var a
                                    })), e.textPage.renderInfo.renderUnits["editable-area"] = n
                                }({
                                    getCtx: this.getCtx,
                                    textPage: this.textpage,
                                    doc: this.data.doc,
                                    ranges: u
                                }), function(e) {
                                    var t = e.getCtx("editable-area");
                                    t.currentNode.setAttribute("shape-rendering", "crispEdges");
                                    var n = e.textPage.renderInfo.renderUnits["editable-area"] || [];
                                    Qr({
                                        ranges: e.ranges,
                                        textPage: e.textPage
                                    }).forEach((function(r) {
                                        if (r.line && r.line.renderInfo && r.line.renderInfo.needRenderEditable) {
                                            var i = Zr({
                                                ctx: t,
                                                textPage: e.textPage,
                                                renderInfo: r,
                                                color: Jr()
                                            });
                                            i && n.push.apply(n, i)
                                        }
                                    })), e.textPage.renderInfo.renderUnits["editable-area"] = n
                                }({
                                    getCtx: this.getCtx,
                                    textPage: this.textpage,
                                    doc: this.data.doc,
                                    ranges: h
                                }), Hr.renderBookmarkMarks({
                                    getCtx: this.getCtx,
                                    textPage: this.textpage,
                                    doc: this.data.doc,
                                    ranges: f
                                }), this._renderColorBlock(), this._renderDocumentField(), this.renderRevisionLine(), pi.renderPapxBorder(this, this.textpage), this.renderLines(), this.renderTableBorder(), this.renderColumnLine(e && e.columnLine), e && e.lineNumbering && this._renderLineNumbering(e), this._commitCtxs(), this._afterRender(), !this.parentGetCtx) {
                                var v = this.ctx;
                                v.restore(!1, !!n), n && v.seekNextInsertPos()
                            }
                        }
                    }, {
                        key: "_commitCtxs",
                        value: function() {
                            var e = this;
                            this.renderInfo.renderSvgs || (this.renderInfo.renderSvgs = {});
                            var t = Object.keys(this._ctxs);
                            if (this.parentGetCtx) t.forEach((function(t) {
                                var n = e._ctxs[t],
                                    r = n.__currentGroup;
                                n.restore(!0) && (e.renderInfo.renderSvgs[t] = r)
                            }));
                            else {
                                var n = this.ctx,
                                    r = n.__currentGroup;
                                t.forEach((function(t) {
                                    !e._renderSvgs[t] && n.commitVaildNodesToCurrentChild(e._ctxs[t], !1, Object(oi.d)(t, r).index)
                                }))
                            }
                        }
                    }, {
                        key: "renderLines",
                        value: function() {
                            var e = this,
                                t = this.lines,
                                n = this.textpage.rect,
                                r = this.textpage.textflow,
                                i = r.corX,
                                a = r.isReverseLine,
                                o = "T2B" === i || "B2T" === i,
                                s = 0,
                                l = o ? n.width : n.height,
                                c = this.textpage.parent.cell2page_offset;
                            if (c)
                                if (o) {
                                    var d = c.x;
                                    "T2B" === i ? a ? d < 0 && (s -= d, l -= d) : d > 0 && (s += d, l += d) : d < 0 && (s -= d, l -= d)
                                } else {
                                    var h = c.y;
                                    h < 0 && (s -= h, l -= h)
                                } var u = void 0,
                                f = void 0,
                                v = void 0,
                                g = this.typoContext.defaultColor,
                                p = this.defaultColor,
                                m = this.getCtx("main-content"),
                                y = new Nr(m),
                                b = null,
                                w = function(t) {
                                    if (y.commit(), b) {
                                        m.restore();
                                        var n = e.textpage.renderInfo.renderUnits["main-content"] || [];
                                        n.push(b), e.textpage.renderInfo.renderUnits["main-content"] = n, b = null
                                    }
                                },
                                x = a ? 1 : 4;
                            t.forEach((function(t) {
                                switch (t.layoutType) {
                                    case Ne.c.TextLine:
                                        if ((v = t.rect).top > l) return;
                                        if (v.bottom < s) return;
                                        if (!t.renderInfo.needRender) return void w();
                                        b ? b.lineRenderInfos.push(t.renderInfo) : (b = {
                                            svgNode: m.save(),
                                            y: t.rect.top,
                                            lineRenderInfos: [t.renderInfo]
                                        }, m.translate(0, a ? 0 : b.y)), u || (e.textlineRender || (e.textlineRender = new mr), (u = e.textlineRender).reset(e.canvas, e.ctx, e.textflow, e.data, e.textpageBaseFont, e, y)), e.typoContext.defaultColor = p, u.render(t, e.typoContext, a ? 0 : -b.y), b.lineRenderInfos.length >= x && w();
                                        break;
                                    case Ne.c.TableLine:
                                        if (w(), !t.tablecells) return;
                                        if (!t.renderInfo.needRenderTableContent) return;
                                        f || (e.tableLineRender || (e.tableLineRender = new Sr), f = e.tableLineRender), f.reset(e.canvas, null, e.data, e), e.typoContext.defaultColor = g, f.render(t, e.typoContext);
                                        break;
                                    default:
                                        w()
                                }
                            })), this.typoContext.defaultColor = g, w()
                        }
                    }, {
                        key: "_addCount",
                        value: function(e, t) {
                            t[e] ? ++t[e] : t[e] = 1
                        }
                    }, {
                        key: "_prepare",
                        value: function() {
                            var e = this,
                                t = {
                                    editExceptions: [],
                                    formatContentControls: []
                                },
                                n = this.lines,
                                r = {},
                                i = {},
                                a = {},
                                o = {},
                                s = this.data.doc.viewSettings.getDisplayDocumentFields(),
                                l = s !== Xr.wpsNotDisplayDocumentFileds,
                                c = s === Xr.wpsDisplayDocumentFields,
                                d = function(t) {
                                    e._addCount(t.fontStyle, a), e._addCount(t.fontWeight, o), e._addCount(t.fontSize, i), e._addCount(t.fontFamily, r)
                                },
                                h = !1,
                                u = void 0,
                                f = window.APP,
                                v = !(!f.data.doc.viewSettings.getRevisionsShowMarkup() || f.data.doc.useCoreMeasure);
                            if (this.textpage.range) {
                                this.needRenderReadonlyProtection && (t.editExceptions = f.data.doc.protectExceptions.getExceptions(this.textpage.range));
                                var g = f.formatContentController.getContentControlsByRange(this.textpage.range, {
                                    isOperable: !0
                                });
                                this.needRenderFormatContentControlBackground ? (t.formatContentControls = g.filter((function(e) {
                                    var t = e.extensionData && e.extensionData.extProperties,
                                        n = t && t.length > 0 && t.find((function(e) {
                                            return "isRenderFormatContentControlBackground" === e.key
                                        }));
                                    return !n || "false" !== n.value && !1 !== n.value
                                })), f.openApi && t.formatContentControls && t.formatContentControls.length && (t.formatContentControls = t.formatContentControls.filter((function(e) {
                                    return f.openApi.contentControls && !f.openApi.contentControls.getTempReverseHighlight(e.id)
                                })))) : this.isInFormProtectMode && (t.formatContentControls = g.filter((function(e) {
                                    var t = e.extensionData && e.extensionData.extProperties,
                                        n = t && t.length > 0 && t.find((function(e) {
                                            return "isRenderFormatContentControlBackground" === e.key
                                        }));
                                    return !(!n || "true" !== n.value && !0 !== n.value)
                                }))), this.needRenderBkmkMark && (t.bookmarks = window.APP.workspace.bookmarksManager.getBookmarks())
                            }
                            var p = void 0;
                            n.forEach((function(e, r) {
                                if (e.layoutType === Ne.c.TextLine) {
                                    var i = void 0;
                                    if (e.range) {
                                        var a = e.range.pos,
                                            o = e.range.len + a;
                                        i = t.editExceptions.concat(t.formatContentControls).findIndex((function(e) {
                                            var t = e.pos,
                                                n = t + e.len;
                                            if (!(t >= o || n <= a) || t === n && t === a && n < o) return !0
                                        })) > -1
                                    }
                                    if (!e.renderInfo || e.renderInfo.expired || i) {
                                        e.renderInfo && (p || (p = []), p.push(e.renderInfo)), e.renderInfo = {
                                            needRender: !0,
                                            y: e.rect.top
                                        }, fi(e) && (e.renderInfo.needRenderBorder = !0);
                                        var s = bi(e),
                                            f = s.vaildShading_back_color,
                                            g = s.vaildShadingsOrHighlights;
                                        if (f) {
                                            e.renderInfo.needRenderParaShd = !0;
                                            for (var m = r - 1; m >= 0;) {
                                                var y = n[m--];
                                                if (y.layoutType !== Ne.c.TextLine || !bi(y).vaildShading_back_color) break;
                                                y.renderInfo.needRenderParaShd = !0
                                            }
                                            for (var b = r + 1; b < n.length;) {
                                                var w = n[b++];
                                                if (w.layoutType !== Ne.c.TextLine || !w.renderInfo || !bi(w).vaildShading_back_color) break;
                                                w.renderInfo.needRenderParaShd = !0
                                            }
                                        }
                                        g && (e.renderInfo.needRenderColorBlock = !0), (e.coopSelColorInfos || e.sublines && e.sublines.some((function(e) {
                                            return e.coopSelColorInfos
                                        }))) && (e.renderInfo.needRenderCoopSel = !0), l && (c ? (e.documentFields || e.documentFieldBrackets || e.sublines && e.sublines.find((function(e) {
                                            return e.documentFields || e.documentFieldBrackets
                                        }))) && (e.renderInfo.needRenderDocumentFields = !0) : (e.documentFieldBrackets || e.sublines && e.sublines.find((function(e) {
                                            return e.documentFieldBrackets
                                        }))) && (e.renderInfo.needRenderDocumentFields = !0)), v && (e.hasRevisionLine = zr.needRenderPara(e), e.hasRevisionLine && (e.renderInfo.needRenderRevisionLine = !0)), i && (e.renderInfo.needRenderEditable = !0)
                                    } else e.renderInfo.moved && (h = !0, u || (u = new Map), u.set(e.renderInfo, e.rect.top));
                                    if (e.sublines && e.sublines.length) {
                                        var x = !1;
                                        e.sublines.forEach((function(e) {
                                            !x && e.glyphGroupInfos && e.glyphGroupInfos.some((function(e) {
                                                var t = e.font;
                                                if (t) return d(t), x = !0, !0
                                            }))
                                        }))
                                    } else e.glyphGroupInfos && e.glyphGroupInfos.some((function(e) {
                                        var t = e.font;
                                        if (t) return d(t), !0
                                    }))
                                } else if (e.layoutType === Ne.c.TableLine && e.tablecells)
                                    if (e.renderInfo)
                                        if (e.renderInfo.expired || e.hasMergedCell || e.rect.top !== e.renderInfo.y) {
                                            var k = !0,
                                                S = e.tablecells.map((function(e) {
                                                    for (var t = e.nextMergedCell; t;) {
                                                        var n = t.cellHeight || 0,
                                                            r = t.rect && t.rect.height || 0;
                                                        n !== r && (k = !1), t.cellHeight = r, t = t.nextMergedCell
                                                    }
                                                    return {
                                                        width: e.rect.width,
                                                        mergeType: e.merge_type
                                                    }
                                                }));
                                            e.renderInfo.height !== e.rect.height || function(e, t) {
                                                if (e.length !== t.length) return !0;
                                                for (var n = 0, r = e.length; n < r; ++n) {
                                                    var i = e[n],
                                                        a = t[n];
                                                    if (i.width !== a.width || i.mergeType !== a.mergeType) return !0
                                                }
                                                return !1
                                            }(S, e.renderInfo.cells) || e.renderInfo.moved || !k || e.rect.top !== e.renderInfo.y ? (p || (p = []), p.push(e.renderInfo), e.cleanRenderInfo(!0), e.renderInfo = {
                                                needRenderTableBorder: !0,
                                                y: e.rect.top,
                                                height: e.rect.height,
                                                needRenderTableContent: !0,
                                                cells: S
                                            }) : e.renderInfo.needRenderTableContent = !0
                                        } else e.renderInfo.moved && (h = !0, u || (u = new Map), u.set(e.renderInfo, e.rect.top));
                                else {
                                    var _ = e.tablecells.map((function(e) {
                                        return {
                                            width: e.rect.width,
                                            mergeType: e.merge_type
                                        }
                                    }));
                                    e.renderInfo = {
                                        needRenderTableBorder: !0,
                                        y: e.rect.top,
                                        height: e.rect.height,
                                        needRenderTableContent: !0,
                                        cells: _
                                    }
                                } else e.renderInfo || (e.renderInfo = [])
                            }));
                            var m = window.APP.fontServer,
                                b = this.getCtx("main-content").currentNode,
                                w = function(e, t) {
                                    var n = void 0;
                                    return b.hasAttribute(e) ? n = b.getAttribute(e) : (n = t(), b.setAttribute(e, n)), n
                                };
                            this.textpageBaseFont = {
                                style: w("font-style", (function() {
                                    return wi(a)
                                })),
                                size: w("font-size", (function() {
                                    return wi(i)
                                })),
                                family: w("font-family", (function() {
                                    return m.getFontNameForRender(wi(r))
                                })),
                                weight: w("font-weight", (function() {
                                    return wi(o)
                                })),
                                fillStyle: w("fill", (function() {
                                    return e.defaultColor
                                }))
                            };
                            var x = this.renderInfo;
                            if (x) {
                                var k = x.removed,
                                    S = x.renderUnits,
                                    _ = void 0;
                                if (k ? (_ = [].concat(y()(k)), p && (_ = _.concat(p))) : p && (_ = p), _ && _.length && this.canvas.onRemoveLineRenderInfos && this.canvas.onRemoveLineRenderInfos(_), _ && _.length || h) {
                                    var C = this.textpage.textflow.isReverseLine,
                                        P = !1,
                                        I = void 0,
                                        R = function(e) {
                                            _ && _.includes(e) ? P = !0 : e.moved && (C ? P = !0 : (I || (I = []), I.push(u.get(e) - e.y)))
                                        },
                                        M = {
                                            "main-content": function(e) {
                                                e.needRender = !0
                                            },
                                            "para-border": function(e) {
                                                e.needRenderBorder = !0
                                            },
                                            "chp-shd": function(e) {
                                                e.needRenderColorBlock = !0
                                            },
                                            highlight: function(e) {
                                                e.needRenderColorBlock = !0
                                            },
                                            "para-shd": function(e) {
                                                e.needRenderParaShd = !0
                                            },
                                            coopsels: function(e) {
                                                e.needRenderCoopSel = !0
                                            },
                                            documentfileds: function(e) {
                                                e.needRenderDocumentFields = !0
                                            },
                                            "editable-area": function(e) {
                                                e.needRenderEditable = !0
                                            },
                                            "revision-lines": function(e) {
                                                e.needRenderRevisionLine = !0
                                            },
                                            "cell-shd": function(e) {
                                                e.needRenderTableContent = !0
                                            },
                                            "table-border": function(e) {
                                                e.needRenderTableBorder = !0
                                            },
                                            embed: function(e) {},
                                            commentParagraph: function(e) {}
                                        },
                                        T = {
                                            "para-border": !0,
                                            "para-shd": !0,
                                            "table-border": !0
                                        };
                                    Object.keys(S).forEach((function(e) {
                                        ! function(e, t, n) {
                                            for (var r = e.length - 1; r >= 0; --r) {
                                                var i = e[r];
                                                if (P = !1, I = null, i.lineRenderInfos.forEach(R), P) e.splice(r, 1), t && i.lineRenderInfos.forEach(t), mi(i.svgNode);
                                                else if (I)
                                                    if (I.length === i.lineRenderInfos.length && yi(I) && !n) {
                                                        var a = u.get(i.lineRenderInfos[0]);
                                                        o = i.svgNode, s = a, o.setAttribute("transform", "translate(0, " + s + ")"), i.y = a
                                                    } else e.splice(r, 1), t && i.lineRenderInfos.forEach(t), mi(i.svgNode)
                                            }
                                            var o, s
                                        }(S[e], M[e], T[e])
                                    }))
                                }
                            }
                            return t
                        }
                    }, {
                        key: "_afterRender",
                        value: function() {
                            this.lines.forEach((function(e) {
                                var t = e.renderInfo;
                                e.layoutType === Ne.c.TextLine ? (delete t.needRender, delete t.moved, delete t.needRenderBorder, delete t.needRenderColorBlock, delete t.needRenderParaShd, delete t.needRenderCoopSel, delete t.needRenderDocumentFields, delete t.expired, delete t.needRenderRevisionLine, delete t.needRenderEditable, t.y = e.rect.top) : e.layoutType === Ne.c.TableLine && (delete t.needRenderTableBorder, delete t.needRenderTableContent, delete t.expired, delete t.moved, t.y = e.rect.top)
                            }));
                            var e = this.renderInfo;
                            delete e.removed, delete e.expired
                        }
                    }, {
                        key: "_mergeColorBlock",
                        value: function(e, t, n) {
                            var r = e.findIndex((function(e) {
                                return function(e, t) {
                                    if (e === t) return !0;
                                    var n = Object.keys(e),
                                        r = Object.keys(t);
                                    if (n.length !== r.length) return !1;
                                    var i = !1;
                                    return n.some((function(n) {
                                        if (e[n] !== t[n]) return i = !0, !0
                                    })), !i
                                }(e.color, t)
                            }));
                            if (r < 0) {
                                var i = {
                                    color: t,
                                    rects: [n]
                                };
                                e.push(i)
                            } else e[r].rects.push(n)
                        }
                    }, {
                        key: "_renderColorBlock",
                        value: function() {
                            var e = this,
                                t = [],
                                n = [],
                                r = [],
                                i = [],
                                a = {
                                    papx_shadings: t,
                                    chpx_shadings: n,
                                    hightlighs: r,
                                    coopsels: i
                                },
                                o = this.textpage.textflow.isReverseLine,
                                s = this.lines,
                                l = this.textpage.rect.width;
                            if (s.forEach((function(t) {
                                    if (t instanceof _r.a) {
                                        var n = 0;
                                        o && (n = l - t.rect.top - t.rect.height - t.rect.top);
                                        var r = t.renderInfo;
                                        t.sublines ? t.sublines.forEach((function(t) {
                                            e._renderLinebaseColorBlock(t, r, n, a)
                                        })) : e._renderLinebaseColorBlock(t, r, n, a)
                                    }
                                })), t.length) {
                                var c = this.renderInfo.renderUnits["para-shd"] || [],
                                    d = this.getCtx("para-shd");
                                t.forEach((function(t) {
                                    var n = t.lineRenderInfos,
                                        r = t.y,
                                        i = t.color,
                                        a = t.rects,
                                        o = {
                                            y: r,
                                            lineRenderInfos: n,
                                            svgNode: d.save()
                                        };
                                    d.translate(0, r), a.forEach((function(e) {
                                        e.offset(0, -r)
                                    }));
                                    var s = Object(nr.k)(a);
                                    i.type = "papx_shadings", Object(nr.m)(s, d, i, e.canvas), d.restore(), c.push(o)
                                })), this.renderInfo.renderUnits["para-shd"] = c
                            }
                            var h = function(t, n, r) {
                                if (n.length) {
                                    var i = e.renderInfo.renderUnits[t] || [],
                                        a = e.getCtx(t);
                                    n.forEach((function(t) {
                                        var n = t.lineRenderInfos,
                                            o = t.y,
                                            s = t.blocks,
                                            l = {
                                                y: o,
                                                lineRenderInfos: n,
                                                svgNode: a.save()
                                            };
                                        a.translate(0, o), s.forEach((function(t) {
                                            var n = t.rects,
                                                i = t.color;
                                            n.forEach((function(e) {
                                                e.offset(0, -o)
                                            }));
                                            var s = Object(nr.k)(n);
                                            i.type = r, Object(nr.m)(s, a, i, e.canvas)
                                        })), i.push(l), a.restore()
                                    })), e.renderInfo.renderUnits[t] = i
                                }
                            };
                            h("chp-shd", n, "shadings"), h("highlight", r, "highlight"), h("coopsels", i, "coopsels")
                        }
                    }, {
                        key: "_renderLinebaseColorBlock",
                        value: function(e, t, n, r) {
                            var i = this;
                            this._doRenderColorBlock(e, t, n, r), e.zones && e.zones.forEach((function(e) {
                                switch (e.type) {
                                    case ur.b.TwoLinesInOne:
                                        e.secondLine && (i._doRenderColorBlock(e.firstLine, t, n, r), i._doRenderColorBlock(e.secondLine, t, n, r))
                                }
                            }))
                        }
                    }, {
                        key: "_doRenderColorBlock",
                        value: function(e, t, n, r) {
                            var i = this,
                                a = e.shadingBackColorInfos,
                                o = e.highlightColorInfos,
                                s = e.autoNumHighlightColorInfo,
                                l = e.shading_texture,
                                c = e.coopSelColorInfos;
                            if (t.needRenderParaShd && l >= 0) {
                                var d = _.a.initByRawRect(e.borderAndShdRect);
                                0 !== n && d.offset(0, n), d.bottom += 1, fi(e) && (d.left -= 5.5, d.right += 5.5);
                                var h = window.APP.typoMode;
                                if (h === Rr.a.MODE_PAGINATION || h === Rr.a.MODE_PC) {
                                    var u = e.viewPage && e.viewPage.coreRectWithoutHF && e.viewPage.coreRectWithoutHF.height;
                                    u && (d.bottom = Math.min(d.bottom, u))
                                }
                                var f = {
                                        alpha: 0,
                                        back: e.shading_back_color,
                                        fill: e.shading_fill_color,
                                        texture: l
                                    },
                                    v = r.papx_shadings,
                                    g = v.length ? v[v.length - 1] : null,
                                    p = g && g.rects[g.rects.length - 1];
                                g && f.alpha === g.color.alpha && f.back === g.color.back && f.fill === g.color.fill && f.texture === g.color.texture && (Math.abs(d.top - p.bottom) <= 1 || Math.abs(d.top - p.top) <= 1) ? (p.bottom - 1 === d.top && (p.bottom -= 1), g.rects.push(d), g.lineRenderInfos.push(t)) : v.push({
                                    y: t.y,
                                    lineRenderInfos: [t],
                                    color: f,
                                    rects: [d]
                                })
                            }
                            if (t.needRenderColorBlock) {
                                var m = e.rect.top + n,
                                    y = e.rect.bottom + n;
                                if (a && a.length) {
                                    var b = e.glyphGroupInfos.metrics,
                                        w = b.height * (1 / 8),
                                        x = {
                                            ascent: b.ascent + w,
                                            descent: b.descent + w,
                                            height: b.height + 2 * w
                                        },
                                        k = x.height,
                                        S = e.rect.top + (e.baseline - x.ascent) + n,
                                        C = r.chpx_shadings[r.chpx_shadings.length - 1];
                                    C && C.lineRenderInfos[0] === t || (C = {
                                        y: t.y,
                                        lineRenderInfos: [t],
                                        blocks: []
                                    }, r.chpx_shadings.push(C)), a.forEach((function(t) {
                                        var r = t.range,
                                            a = r.left,
                                            o = r.right,
                                            s = r.top,
                                            l = r.bottom,
                                            c = {
                                                alpha: .2,
                                                back: t.shadingBackColor,
                                                fill: t.shadingFillColor,
                                                texture: t.shadingTexture
                                            },
                                            d = void 0 !== s ? e.rect.top + s + n : Math.max(m, S),
                                            h = void 0 !== l ? e.rect.top + l + n : Math.min(y, S + k),
                                            u = _.a.initByRawRect({
                                                left: a,
                                                top: d,
                                                right: o,
                                                bottom: h
                                            });
                                        i._mergeColorBlock(C.blocks, c, u)
                                    }))
                                }
                                if (o && o.length || s) {
                                    var P = r.hightlighs[r.hightlighs.length - 1];
                                    P && P.lineRenderInfos[0] === t || (P = {
                                        y: t.y,
                                        lineRenderInfos: [t],
                                        blocks: []
                                    }, r.hightlighs.push(P));
                                    var I = N.a.getLineSpacing(e.papx),
                                        R = m,
                                        M = y;
                                    if (M = I.bFixedOrMin && I.isHeightOrMargin && I.bMetricOrPercent ? y : Math.min(y, R + e.baseline - e.ascent + e.textHeight), o && o.forEach((function(t) {
                                            var r = t.range,
                                                a = r.left,
                                                o = r.right,
                                                s = r.top,
                                                l = r.bottom;
                                            if (void 0 === s || void 0 === l) {
                                                var c = _.a.initByRawRect({
                                                        left: a,
                                                        top: R,
                                                        right: o,
                                                        bottom: M
                                                    }),
                                                    d = {
                                                        alpha: 0,
                                                        color: t.color
                                                    };
                                                i._mergeColorBlock(P.blocks, d, c)
                                            } else {
                                                var h = _.a.initByRawRect({
                                                        left: a,
                                                        top: e.rect.top + s + n,
                                                        right: o,
                                                        bottom: e.rect.top + l + n
                                                    }),
                                                    u = {
                                                        alpha: 0,
                                                        color: t.color
                                                    };
                                                i._mergeColorBlock(P.blocks, u, h)
                                            }
                                        })), s && s.color && s.rect && s.position) {
                                        var T = {
                                                alpha: 0,
                                                color: s.color
                                            },
                                            E = s.rect,
                                            L = E.left,
                                            O = E.right,
                                            A = _.a.initByRawRect({
                                                left: L,
                                                top: m,
                                                right: O,
                                                bottom: M
                                            });
                                        A.offset(s.position.x, 0), this._mergeColorBlock(P.blocks, T, A)
                                    }
                                }
                            }
                            if (c && !this.isInCommentPage && window.APP.isCooperationMode && t.needRenderCoopSel) {
                                var B = this.getSelfInfo();
                                if (B) {
                                    var F = c.filter((function(e) {
                                        return e.tagid !== B.tagid
                                    }));
                                    if (F.length) {
                                        var D = e.rect.top + n,
                                            j = e.rect.bottom + n,
                                            W = e.rect.top + e.baseline - e.strongAscent + n,
                                            z = Math.max(D, W),
                                            U = Math.min(j, W + e.strongAscent + e.strongDescent),
                                            G = r.coopsels[r.coopsels.length - 1];
                                        G && G.lineRenderInfos[0] === t || (G = {
                                            y: e.rect.top,
                                            lineRenderInfos: [t],
                                            blocks: []
                                        }, r.coopsels.push(G)), F.forEach((function(t) {
                                            var r = {
                                                    alpha: .2,
                                                    color: i.getColorByTagid(t.tagid)
                                                },
                                                a = t.range,
                                                o = a.left,
                                                s = a.right,
                                                l = a._top,
                                                c = a._bottom,
                                                d = void 0 !== l ? l + e.rect.top + n : z,
                                                h = void 0 !== c ? c + e.rect.top + n : U,
                                                u = _.a.initByRawRect({
                                                    left: o,
                                                    top: d,
                                                    right: s,
                                                    bottom: h
                                                });
                                            i._mergeColorBlock(G.blocks, r, u)
                                        }))
                                    }
                                }
                            }
                        }
                    }, {
                        key: "renderTableBorder",
                        value: function() {
                            Tr.render(this.textpage, this)
                        }
                    }, {
                        key: "renderColumnLine",
                        value: function(e) {
                            if (e && e.shouldRender) {
                                var t = this.ctx.currentNode;
                                if (!Object(nr.b)("columnline", t)) {
                                    var n = this.getCtx("columnline");
                                    n.save(), n.strokeStyle = "#000", n.beginPath(), n.moveTo(.5 - e.leftOffset, 0), n.lineTo(.5 - e.leftOffset, this.textpage.rect.height), n.stroke(), n.restore()
                                }
                            }
                        }
                    }, {
                        key: "renderRevisionLine",
                        value: function() {
                            var e = this;
                            if (window.APP.data.doc.viewSettings.getRevisionsShowMarkup() && !window.APP.data.doc.useCoreMeasure) {
                                var t = void 0,
                                    n = this.textpage.renderInfo.renderUnits["revision-lines"] || [],
                                    r = this.data.selection.selRevision.activeRevisionInfo.activeRevision;
                                this.lines.forEach((function(i) {
                                    if (i.hasRevisionLine && i.renderInfo.needRenderRevisionLine) {
                                        t || (t = e.getCtx("revision-lines"));
                                        var a = i.rect.top,
                                            o = {
                                                y: a,
                                                lineRenderInfos: [i.renderInfo],
                                                svgNode: t.save()
                                            };
                                        n.push(o), t.translate(0, a), zr.renderPara(t, i, e.data, r, e.canvas), t.restore()
                                    }
                                })), n.length ? this.textpage.renderInfo.renderUnits["revision-lines"] = n : delete this.textpage.renderInfo.renderUnits["revision-lines"]
                            }
                        }
                    }, {
                        key: "_renderDocumentField",
                        value: function() {
                            var e = this,
                                t = this.textpage.textflow.isReverseLine,
                                n = this.textpage.rect.width,
                                r = this.data.doc.viewSettings.getDisplayDocumentFields(),
                                i = void 0,
                                a = this.textpage.renderInfo.renderUnits.documentfileds || [];
                            r !== Xr.wpsNotDisplayDocumentFileds && this.lines.forEach((function(o) {
                                if (o.renderInfo.needRenderDocumentFields) {
                                    i || (i = e.getCtx("documentfileds"));
                                    var s = o.rect.top,
                                        l = {
                                            y: s,
                                            lineRenderInfos: [o.renderInfo],
                                            svgNode: i.save()
                                        };
                                    a.push(l), i.translate(0, s), qr.render(o, i, t, n, r, e.canvas), i.restore()
                                }
                            })), a.length ? this.textpage.renderInfo.renderUnits.documentfileds = a : delete this.textpage.renderInfo.renderUnits.documentfileds
                        }
                    }, {
                        key: "_renderLineNumbering",
                        value: function(e) {
                            var t = this.getCtx("line-numbering"),
                                n = t.currentNode;
                            try {
                                for (var r = n.childNodes, i = r.length - 1; i >= 0; i--) r[i] && n.removeChild(r[i])
                            } catch (e) {}
                            var a = {};
                            e.isRTL && (a.isRTL = !0), e.isMulCol && (a.isMulCol = !0), ai.render(this.textpage, e.lineNumbering, e.lineNumberingCount, t, a)
                        }
                    }, {
                        key: "isInCommentPage",
                        get: function() {
                            var e = this.textpage.viewPage;
                            return !(!e || e.layoutType !== Ne.c.CommentPage)
                        }
                    }, {
                        key: "needRenderReadonlyProtection",
                        get: function() {
                            var e = this.data.doc.viewSettings.getReadonlyProtectionExceptionsBackgroundVisible();
                            return void 0 === e && (e = window.__CONFIG__.wps.highlightEditableAreas), e
                        }
                    }, {
                        key: "needRenderFormatContentControlBackground",
                        get: function() {
                            var e = window.APP.restrictEditHandler;
                            return !(!e || !e.isInFormProtectMode) && window.__CONFIG__.wps.highlightControlAreas
                        }
                    }, {
                        key: "isInFormProtectMode",
                        get: function() {
                            var e = window.APP.restrictEditHandler;
                            return !(!e || !e.isInFormProtectMode)
                        }
                    }, {
                        key: "needRenderBkmkMark",
                        get: function() {
                            return Hr.needRenderBkmkMarks(this.textpage)
                        }
                    }, {
                        key: "lines",
                        get: function() {
                            return this.textpage.lines
                        }
                    }, {
                        key: "rect",
                        get: function() {
                            return this.textpage.rect
                        }
                    }, {
                        key: "textflow",
                        get: function() {
                            return this.textpage.textflow
                        }
                    }, {
                        key: "renderInfo",
                        get: function() {
                            return this.textpage.renderInfo
                        }
                    }]), t
                }(p),
                Si = n("223e");

            function _i(e, t, n, r, i) {
                var a = e.getAttribute("clip-path") || "";
                if (a.startsWith("url(#")) {
                    var o = a.substring("url(#".length, a.length - 1),
                        s = Object(nr.b)(o, e);
                    if (s) {
                        var l = s.childNodes[0];
                        l.setAttribute("x", t), l.setAttribute("y", n), l.setAttribute("width", r), l.setAttribute("height", i)
                    }
                }
            }

            function Ci(e, t) {
                if (!e) return !1;
                var n = function(e) {
                    var t = e && e.getAttribute("clip-path") || "";
                    if (t.startsWith("url(#")) {
                        var n = t.substring("url(#".length, t.length - 1),
                            r = Object(nr.b)(n, e);
                        if (r) {
                            var i = r.childNodes[0];
                            return {
                                left: Number(i.getAttribute("x")),
                                top: Number(i.getAttribute("y")),
                                width: Number(i.getAttribute("width")),
                                height: Number(i.getAttribute("height"))
                            }
                        }
                    }
                    return null
                }(e);
                return !(!n || !t) && ! function(e, t) {
                    return !!(e && t && Object(Or.d)(e.left, t.left) && Object(Or.d)(e.top, t.top) && Object(Or.d)(e.width, t.width) && Object(Or.d)(e.height, t.height))
                }(n, t)
            }
            var Pi = function(e) {
                    function t(e, n, r) {
                        var i = r.textframe,
                            a = r.typoContext,
                            s = r.data;
                        o()(this, t);
                        var l = u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, n));
                        return l.textframe = i, l.data = s, l.typoContext = a, l.docTextpageRender = new ki, l
                    }
                    return v()(t, e), l()(t, [{
                        key: "reset",
                        value: function(e, n, r) {
                            x()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "_init", this).call(this, e, n, r)
                        }
                    }, {
                        key: "render",
                        value: function(e, t) {
                            this.textframe = e, this.typoContext = t, this.typoContext.enter(this.textframe), this._render(), this.typoContext.exit()
                        }
                    }, {
                        key: "_render",
                        value: function() {
                            var e = this.ctx;
                            this.textframe.renderInfo || (this.textframe.renderInfo = {
                                renderSvgs: []
                            });
                            var t = this.textframe.renderInfo,
                                n = t.svgNode;
                            t.svgNode = e.save(null, n);
                            var r = this.textframe.subdoc_type === Si.HeaderFooter !== this.data.selection.selContext.isInHeaderFooter;
                            r && e.saveAndSetAlpha(.6);
                            var i = this.textframe.outer.host.layoutType === Ne.c.TableLine;
                            if (i) {
                                var a = this.textframe.outer,
                                    o = a.parent.parent,
                                    s = a.host,
                                    l = s.rect.height;
                                if (1 === o.merge_type) {
                                    var c = Object(wr.i)(o);
                                    if (c && c.parent) l = c.parent.rect.bottom - s.rect.top
                                }
                                var d = it.a.getPosition2view(o),
                                    h = d.x,
                                    u = d.y,
                                    f = o.rect.width,
                                    v = l,
                                    g = t.renderSvgs.cell_clip;
                                e.save(null, g), g ? t.moved && _i(g, h, u, f, v) : e.clipRect(h, u, f, v)
                            }
                            var p = this._getClipRect();
                            if (p) {
                                var m = t.renderSvgs.self_clip;
                                e.save(null, m), m ? (t.moved || Ci(m, p)) && _i(m, p.left, p.top, p.width, p.height) : e.clipRect(p.left, p.top, p.width, p.height)
                            }
                            var y = t.renderSvgs.translate;
                            t.renderSvgs.translate = e.save(null, y);
                            var b = it.a.getPosition2view(this.textframe);
                            y ? t.moved && (y.setAttribute("transform", "translate(" + Math.round(b.x) + ", " + Math.round(b.y) + ")"), delete t.moved) : e.translate(b.x, b.y);
                            var w = this.docTextpageRender;
                            if (w.reset(this.canvas, this.ctx, this.data), w.render(this.textFramePage, !1, this.typoContext), e.restore(null, !!y), p) {
                                var x = e.currentNode;
                                e.restore(!0, !!t.renderSvgs.self_clip), t.renderSvgs.self_clip = x
                            }
                            if (i) {
                                var k = e.currentNode;
                                e.restore(!0, !!t.renderSvgs.cell_clip), t.renderSvgs.cell_clip = k
                            }
                            r && e.restoreAlpha(), e.restore(!0, !!n)
                        }
                    }, {
                        key: "_getClipRect",
                        value: function() {
                            if (this.textframe.isWrapTable) return null;
                            var e = this.textframe.boundaryRect,
                                t = this.textframe.visible_rect,
                                n = it.a.getPosition2view(this.textframe),
                                r = this._getMargins();
                            return {
                                left: n.x + e.left - t.left - r.left,
                                top: n.y + e.top - t.top - r.top,
                                width: e.width + r.left + r.right,
                                height: e.height + r.top + r.bottom
                            }
                        }
                    }, {
                        key: "_getMargins",
                        value: function() {
                            var e = 0,
                                t = 0,
                                n = 0;
                            if (this.textFramePage.lines.length) {
                                var r = this.textFramePage.lines[0];
                                r.layoutType === Ne.c.TableLine && (t = r.leftMargin || 0, n = r.rightMargin || 0);
                                var i = this.textframe.boundaryRect,
                                    a = this.textframe.visible_rect,
                                    o = this.textFramePage.lines[this.textFramePage.lines.length - 1];
                                e = Math.max(i.bottom - a.bottom, o.border && o.border.after_width || 0), t = Math.max(t, r.border && r.border.left_width || 0, o.border && o.border.left_width || 0), n = Math.max(n, r.border && r.border.right_width || 0, o.border && o.border.right_width || 0)
                            }
                            return {
                                left: t,
                                top: 0,
                                right: n,
                                bottom: e
                            }
                        }
                    }, {
                        key: "tableLayerLevel",
                        get: function() {
                            return this.textframe.table_layer_level
                        }
                    }, {
                        key: "visibleRect",
                        get: function() {
                            return this.textframe.visible_rect
                        }
                    }, {
                        key: "textFramePage",
                        get: function() {
                            return this.textframe.snippetPack
                        }
                    }, {
                        key: "shapesInTextframe",
                        get: function() {
                            return this.textframe.shapes_in_textframe
                        }
                    }]), t
                }(p),
                Ii = n("e128"),
                Ri = n("ca72"),
                Mi = n("dd46"),
                Ti = n("fa0e"),
                Ni = n("58223"),
                Ei = function(e) {
                    function t(e, n, r) {
                        var i = r.textboxCard,
                            a = r.typoContext,
                            s = r.data,
                            l = r.origin2View;
                        o()(this, t);
                        var c = u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, n));
                        return c.textboxCard = i, c.data = s, c.typoContext = a, c.origin2View = l, c.docTextpageRender = new ki, c
                    }
                    return v()(t, e), l()(t, [{
                        key: "reset",
                        value: function(e, n) {
                            x()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "_init", this).call(this, e, n)
                        }
                    }, {
                        key: "render",
                        value: function(e, t) {
                            this.textboxCard = e, this.typoContext = t, this.typoContext.enter(this.textboxCard), this._render(), this.typoContext.exit()
                        }
                    }, {
                        key: "_render",
                        value: function() {
                            var e = this.ctx,
                                t = this.textboxCard.renderInfo.textboxOuterSvg,
                                n = e.save(null, t),
                                r = this.textboxPage.rect;
                            if (!t || this.textboxCard.renderInfo.sizeChange || this.textboxPage.renderInfo.clipRectChange) {
                                var i = this.origin2View,
                                    a = this.textboxCard.renderScale || 1,
                                    o = this.textboxCard,
                                    s = o.left_padding,
                                    l = o.right_padding,
                                    c = this.textboxCard.getTextBoxRect(),
                                    d = this.textboxPage.textflow,
                                    h = this.textboxCard.visualRotation;
                                d && d.isTransposeCoor && !(h >= 45 && h < 135 || h >= 225 && h < 315) ? e.clipRect(i.x + c.left - s, i.y, Math.max(c.width + s + l, 0) / a, Math.max(this.textboxCard.rect.height, 0) / a) : e.clipRect(i.x + c.left - s, i.y + c.top, Math.max(c.width + s + l, 0) / a, Math.max(c.height, 0) / a), 0 !== i.x && 0 !== i.y && e.translate(i.x, i.y), this.textboxPage.renderInfo && delete this.textboxPage.renderInfo.clipRectChange
                            }
                            var u = this.data.selection.selContext.isInHeaderFooter ? this.textboxCard.subdoc_type === Si.MainText : this.textboxCard.subdoc_type === Si.HeaderFooter;
                            u && e.saveAndSetAlpha(.6);
                            var f = this.typoContext.outShd,
                                v = this.typoContext.outFontColor;
                            this.typoContext.outShd = this.outShdColor, this.typoContext.outFontColor = this.outFontColor, this.docTextpageRender.reset(this.canvas, this.ctx, this.data), this.docTextpageRender.render(this.textboxPage, !1, this.typoContext), this.typoContext.outShd = f, this.typoContext.outFontColor = v, u && e.restoreAlpha(), e.restore(!1, !!t), this.textboxCard.renderInfo.textboxOuterSvg = n, delete this.textboxCard.renderInfo.sizeChange, this.textboxPage.renderInfo.clipRect = {
                                left: r.left,
                                top: r.top,
                                width: r.width,
                                height: r.height
                            }
                        }
                    }, {
                        key: "_getOutLineWidth",
                        value: function() {
                            var e = this.textboxCard.shapeData.private;
                            return e.outline && e.outline.fill && 0 === e.outline.fill.type ? 0 : Math.ceil(Object(Y.j)(this.textboxCard.anchor && this.textboxCard.anchor.outlineWidth || 0)) + 1
                        }
                    }, {
                        key: "visibleRect",
                        get: function() {
                            return this.textboxCard.visible_rect
                        }
                    }, {
                        key: "textboxPage",
                        get: function() {
                            return this.textboxCard.textbox_page
                        }
                    }, {
                        key: "outShdColor",
                        get: function() {
                            var e = this.textboxCard.shapeProperty;
                            if (e.fill && 0 !== e.fill.type && e.fill.color) {
                                var t = e.fill.color,
                                    n = t.hex;
                                return n && n.hex ? n = n.hex : t.toRGB && (n = t.toRGB), n
                            }
                            return null
                        }
                    }, {
                        key: "outFontColor",
                        get: function() {
                            var e = this.textboxCard.shapeData && this.textboxCard.shapeData.private,
                                t = e && e.style;
                            if (t) {
                                var n = t.fontColor && t.fontColor.toRGB;
                                if (n) return n.length > 7 && (n = "#" + n.slice(3, n.length)), n
                            }
                            return null
                        }
                    }]), t
                }(p),
                Li = n("7a18"),
                Oi = n("7fc1"),
                Ai = n("e24e");

            function Bi(e, t) {
                var n = function e(t) {
                    var n, r = t.getAttribute("fill");
                    if (r && r.startsWith("url(#")) return r.substring(5, r.length - 1);
                    if (t.childNodes && t.childNodes.length)
                        for (var i = 0, a = t.childNodes.length; i < a; ++i) {
                            if (n = e(t.childNodes[i])) return n
                        }
                    return n
                }(e);
                if (n) {
                    var r = t.rootSvg.findPattern(n);
                    if (r) {
                        var i = parseInt(r.getAttribute("width")),
                            a = parseInt(r.getAttribute("height")),
                            o = 1 / (window.APP.workspace.config.zoom || 1);
                        r.setAttribute("width", i * o), r.setAttribute("height", a * o);
                        for (var s = t.rootSvg.createG(); r.childNodes.length;) {
                            var l = r.removeChild(r.childNodes[0]);
                            s.appendChild(l)
                        }
                        s.setAttribute("transform", "scale(".concat(o, ", ").concat(o, ")")), r.appendChild(s), t.addNoScalePattern(r, i, a)
                    }
                }
            }

            function Fi(e, t, n) {
                var r = 1 / (window.APP.workspace.config.zoom || 1);
                e.setAttribute("width", t * r), e.setAttribute("height", n * r), e.childNodes[0].setAttribute("transform", "scale(".concat(r, ", ").concat(r, ")"))
            }
            var Di = n("e107");

            function ji(e) {
                return e && (e.anchor && e.anchor.nakedShapeData && e.anchor.nakedShapeData.extData && e.anchor.nakedShapeData.extData.isLatexMath || e.shapeData && e.shapeData.private && e.shapeData.private.extData && e.shapeData.private.extData.isLatexMath)
            }

            function Wi(e) {
                return e && e.indexOf("data:image/svg+xml;") >= 0
            }
            var zi = Ri.a.accuracy,
                Ui = function(e) {
                    function t(e) {
                        return o()(this, t), u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e))
                    }
                    return v()(t, e), l()(t, [{
                        key: "renderShape",
                        value: function(e, t, n) {
                            var r = this;
                            if (window.APP.drawingTools) {
                                delete t.renderInfo.expired;
                                var i = window.APP.collection.shape.recordRenderShape(t);
                                if (window.APP.jdeRenderManager.canRenderDomJde(e, t)) return window.APP.jdeRenderManager.render(e, t), void i.done();
                                if (t.isBackgroundShape) return this.renderBackgroundShape(e, t), void i.done();
                                if (t.isPresetDrawing) return this.renderPresetDrawing(e, t), void i.done();
                                if (this.needRenderTextbox(t)) {
                                    var a = this.canvas.rootSvg.enterChildCtxByNode(e.svgNode);
                                    a.seekEndInsertPos();
                                    var o = !1,
                                        s = t.renderInfo.textboxRotationSvg,
                                        l = t.visualTransform2D,
                                        c = t.drawingLayout.layoutRect,
                                        d = l.rotation;
                                    l.verticalFlipped && (d = (d + 180) % 360), t.isRotateText && 0 !== d && (o = !0, t.renderInfo.textboxRotationSvg = a.save("textboxRotation", s), s || a.rotate(d / 180 * Math.PI, c.width / 2, c.height / 2)), this.renderTextboxShapeForSvg(t, a), o && a.restore(!1, !!s)
                                }
                                var h = t.id;
                                if (!(window.APP.editor && window.APP.editor.picture && window.APP.editor.picture.getClipInfo(h)) || !t.hasSelect()) {
                                    var u = this._getAvailableImageInfo(t);
                                    if (u.url) {
                                        try {
                                            this._renderImage(e, t, n, u), i.done()
                                        } catch (e) {
                                            i.fail(), console.warn(e)
                                        }
                                        if (u.isNewest) return
                                    }
                                    e.curRenderInfo = t.renderInfo, this._fetchImageInfo(t, this.shapeManager.enableFetchOrigin && t.isRealPicture).then((function(a) {
                                        e.curRenderInfo !== t.renderInfo || e.hasRenderOrigin || (r._renderImage(e, t, n, a), i.done())
                                    })).catch((function(e) {
                                        i.fail(), console.warn(e)
                                    })), !this.shapeManager.enableFetchOrigin && t.isRealPicture && this._fetchImageInfo(t, !0).then((function(a) {
                                        e.curRenderInfo === t.renderInfo && (r._renderImage(e, t, n, a), i.done(), e.hasRenderOrigin = !0)
                                    })).catch((function(e) {
                                        i.fail(), console.warn(e)
                                    }))
                                }
                            } else window.APP.initDrawing([{
                                pos: t.pos,
                                len: t.len
                            }])
                        }
                    }, {
                        key: "_getAvailableImageInfo",
                        value: function(e) {
                            var t = e.anchor && this.shapeManager.getPicCache(e.anchor.shapeData.mimeDataId, e.anchor.shapeData);
                            if (t) {
                                var n = t.url,
                                    r = t.info;
                                return {
                                    url: n,
                                    imageSize: {
                                        width: r.width,
                                        height: r.height
                                    },
                                    isOrigin: !0,
                                    isNewest: !0,
                                    isLateXMath: ji(e) && Wi(n)
                                }
                            }
                            var i = e.id,
                                a = e.shape_tree_type,
                                o = this.shapeManager.getShapeFromMap(e.isBackgroundShape ? 4 : a, i),
                                s = void 0,
                                l = void 0,
                                c = o && !o.isOutOfDate,
                                d = !1,
                                h = !1,
                                u = void 0;
                            if (o)
                                if ((e.isRealPicture || e.isBackgroundShape) && this.shapeManager.enableFetchOrigin && o.latestAvailableRenderSourceInfo) {
                                    var f = o.latestAvailableRenderSourceInfo,
                                        v = f.base64Data,
                                        g = f.size,
                                        p = f.orientation;
                                    s = v, l = g, d = !0, h = ji(e) && Wi(v), u = p
                                } else if (o.latestAvailableSourceInfo) {
                                var m = o.latestAvailableSourceInfo;
                                s = m.base64Data, l = m.size, u = m.orientation, e.isRealPicture && (c = !1)
                            }
                            return {
                                url: s,
                                imageSize: l,
                                isNewest: c,
                                isOrigin: d,
                                isLateXMath: h,
                                orientation: u
                            }
                        }
                    }, {
                        key: "_fetchImageInfo",
                        value: function(e, t) {
                            var n = this,
                                r = e.id,
                                i = e.shape_tree_type,
                                a = e.dataVersion;
                            return this.shapeManager.getShapeUrl(i, r, t ? Di.a.RENDER : Di.a.PREVIEW, !1, a).then((function(a) {
                                var o = ji(e) && Wi(a),
                                    s = n.shapeManager.getImageSize(i, r, t ? Di.a.RENDER : Di.a.PREVIEW),
                                    l = n.shapeManager.getImageOrientation(i, r, t ? Di.a.RENDER : Di.a.PREVIEW);
                                return {
                                    url: a,
                                    imageSize: s,
                                    isOrigin: t,
                                    isLateXMath: o,
                                    orientation: l
                                }
                            }), (function(e) {
                                return console.warn("getShapeUrl error"), Promise.reject(e)
                            }))
                        }
                    }, {
                        key: "_renderImage",
                        value: function(e, t, n, r) {
                            var i = r.isLateXMath,
                                a = r.url,
                                o = r.imageSize,
                                s = r.isOrigin,
                                l = r.orientation;
                            e.shape || (e.shape = {
                                id: t.id,
                                shape_tree_type: t.shape_tree_type,
                                isWebshape: t.isWebshape,
                                webshapeUrl: t.webshapeUrl,
                                svgNode: t.renderInfo.svgNode,
                                viewRect: t.viewRect
                            });
                            var c = t.renderInfo.renderImage;
                            if (c) try {
                                c.parentNode.removeChild(c)
                            } catch (e) {
                                console.warn(e)
                            }
                            var d = t.visualTransform2D,
                                h = (d = void 0 === d ? {
                                    horizontalFlipped: !1,
                                    verticalFlipped: !1,
                                    rotation: 0
                                } : d).horizontalFlipped,
                                u = d.verticalFlipped,
                                f = d.rotation,
                                v = t.shapeData.private,
                                g = v.picture,
                                p = v.fill,
                                m = v.isChart,
                                y = v.geometry2D,
                                b = void 0 === y ? {
                                    presetType: "rect"
                                } : y,
                                w = t.renderScale,
                                x = void 0 === w ? 1 : w,
                                k = this.canvas.rootSvg.enterChildCtxByNode(e.svgNode);
                            t.renderInfo.renderImage = k.save("image");
                            var S = n,
                                _ = !1;
                            if (s || m || i) {
                                if (f || h || u) {
                                    k.save("transform");
                                    var C = S.width / x,
                                        P = S.height / x;
                                    k.translate(C / 2, P / 2), 0 !== f && k.rotate(f / 180 * Math.PI, 0, 0), (h || u) && k.scale(h ? -1 : 1, u ? -1 : 1), k.translate(-C / 2, -P / 2), _ = !0
                                }
                            } else {
                                var I = t.innerBoundary;
                                k.save("transform"), k.translate(Math.round(I.left), Math.round(I.top)), S = {
                                    width: I.width,
                                    height: I.height
                                }, _ = !0
                            }
                            var R = !1;
                            if (s) {
                                if (1 !== x && (S = {
                                        width: S.width / x,
                                        height: S.height / x
                                    }), p && p.color && p.type === Li.a.FillTypeSolidColor) {
                                    var M = Object(Oi.c)(p.color.toRGB);
                                    k.save("image_back_ground"), k.fillStyle = M.hex;
                                    k.fillRect(1, 1, S.width - 2, S.height - 2), k.restore()
                                }
                                if (t.sourceRectangle || g.sourceRectangle || "rect" !== b.presetType) {
                                    Object(Ai.a)(k, t, S);
                                    var T = t.sourceRectangle || g.sourceRectangle;
                                    if (T) {
                                        var N = T.left,
                                            E = T.top,
                                            L = T.right,
                                            O = T.bottom;
                                        S = {
                                            width: S.width / (1 - N - L),
                                            height: S.height / (1 - E - O)
                                        }, 0 === N && 0 === E || (k.save(), k.translate(-S.width * N, -S.height * E), R = !0)
                                    }
                                }
                            }
                            i ? this._renderLatexMath(k, a, S) : (this._renderNormalImage(k, a, S, o, l, t.isWebshape, t.isAttachment), t.isWebshape && this.drawWebshape(e, t.webshapeUrl, S)), R && k.restore(), _ && k.restore(), k.restore(), t.mediaData && this.renderMediaShape(e, S)
                        }
                    }, {
                        key: "_renderNormalImage",
                        value: function(e, t, n, r, i) {
                            var a = arguments.length > 5 && void 0 !== arguments[5] && arguments[5],
                                o = void 0,
                                s = r.width,
                                l = r.height;
                            if (void 0 !== i) switch (i) {
                                case 3:
                                    o = "scale(" + zi(n.width / r.width) + ", " + zi(n.height / r.height) + ") rotate(180) translate(" + -r.width + ", " + -r.height + ")";
                                    break;
                                case 6:
                                    o = "scale(" + zi(n.width / r.width) + ", " + zi(n.height / r.height) + ") rotate(270) translate(" + -r.height + ", 0)", s = r.height, l = r.width;
                                    break;
                                case 8:
                                    o = "scale(" + zi(n.width / r.width) + ", " + zi(n.height / r.height) + ") rotate(90) translate(0, " + -r.width + ")", s = r.height, l = r.width;
                                    break;
                                default:
                                    (Math.abs(s - n.width) > 1 || Math.abs(l - n.height) > 1) && (o = "scale(" + zi(n.width / s) + ", " + zi(n.height / l) + ")")
                            } else(Math.abs(s - n.width) > 1 || Math.abs(l - n.height) > 1) && (o = "scale(" + zi(n.width / s) + ", " + zi(n.height / l) + ")");
                            if (o) {
                                var c = e.save("imagescale");
                                c.setAttribute("transform", o)
                            }
                            var d = document.createElementNS("http://www.w3.org/2000/svg", "image");
                            d.setAttribute("draggable", !1), d.setAttribute("width", s), d.setAttribute("height", l), d.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", t), e.currentNode.appendChild(d), a && d.setAttribute("opacity", 0), o && e.restore()
                        }
                    }, {
                        key: "_renderLatexMath",
                        value: function(e, t, n) {
                            var r = t.indexOf(","),
                                i = t.substring(r + 1),
                                a = window.atob(i);
                            a.startsWith("<?") && (a = a.substring(a.indexOf(">") + 1));
                            var o = a.substring(a.indexOf(">") + 1, a.lastIndexOf("<")),
                                s = e.save("latex-content"),
                                l = /viewBox=\"(\d+) (\d+) (\d+) (\d+)\"/gi.exec(a),
                                c = parseInt(l[3]),
                                d = parseInt(l[4]),
                                h = {
                                    width: c,
                                    height: d
                                },
                                u = s.getAttribute("transform"),
                                f = u;
                            u || (u = "");
                            var v = u.indexOf("scale");
                            v >= 0 && (u = u.substring(0, v));
                            var g = Ri.a.imageTransform(h, n);
                            g.rotate && (u = g.transform), (Math.abs(c - n.width) > 1 || Math.abs(d - n.height) > 1) && (g.rotate || (u += g.transform)), f !== u && s.setAttribute("transform", u), Object(Ti.a)(Object(Ii.b)(o)).forEach((function(e, t) {
                                Mi.a && 0 === t && Object(Ni.a)(e), s.appendChild(e)
                            })), e.restore()
                        }
                    }, {
                        key: "renderWebshape",
                        value: function(e, t, n, r) {
                            var i = this,
                                a = t.dataVersion,
                                o = t.shape_tree_type,
                                s = t.id;
                            return this.shapeManager.getShapeUrl(o, s, t.isRealPicture ? Di.a.RENDER : Di.a.PREVIEW, !1, a).then((function() {
                                var r = i.shapeManager.getImageSize(o, s, t.isRealPicture ? Di.a.RENDER : Di.a.PREVIEW);
                                i.setWebshapeSrc(e, t.webshapeUrl, r, n)
                            }))
                        }
                    }, {
                        key: "getRenderKey",
                        value: function(e) {
                            var t = e.shape,
                                n = t.shape_tree_type,
                                r = t.id;
                            return (this.layout || this.mobilepage).layout_index + "-" + n + "-" + r
                        }
                    }, {
                        key: "getAvailableSourceInfo",
                        value: function(e, t, n) {
                            var r = arguments.length > 3 && void 0 !== arguments[3] && arguments[3],
                                i = this.shapeManager.getShapeFromMap(e, t),
                                a = void 0,
                                o = void 0,
                                s = i && !i.isOutOfDate,
                                l = null,
                                c = null;
                            if (i && (i.latestAvailableSourceInfo || i.latestAvailableRenderSourceInfo)) l = i.latestAvailableSourceInfo, c = i.latestAvailableRenderSourceInfo;
                            else if (n) {
                                var d = this.shapeManager.shapeMap.traverseMap((function(e) {
                                        return e.refShapeObjId === n
                                    })),
                                    h = d.find((function(e) {
                                        return !!e.latestAvailableSourceInfo || !!e.latestAvailableRenderSourceInfo
                                    }));
                                h && (l = h.latestAvailableSourceInfo, c = h.latestAvailableRenderSourceInfo)
                            }
                            return i && r && c && (c ? (a = c.base64Data, o = c.size) : s = !1), !a && l && (a = l.base64Data, o = l.size), {
                                url: a,
                                imageSize: o,
                                isNewest: s
                            }
                        }
                    }, {
                        key: "renderPresetDrawing",
                        value: function(e, t) {
                            var n = this,
                                r = window.APP.drawingTools,
                                i = this.canvas.rootSvg.enterChildCtxByNode(e.svgNode);
                            if (t.isGroup) t.shapeData.isCanvasShape && !t.renderInfo.shapeCanvas && (t.renderInfo.shapeCanvas = i.save("shapeCanvas"), r.renderCanvasShape(t.shapeData, t.isTopShape ? null : t.drawingLayout, i), i.restore()), t.childShapes.forEach((function(e) {
                                e.renderInfo || (e.renderInfo = {});
                                var t = e.renderInfo.svgNode,
                                    r = i.save("shape_" + e.shape_tree_type + "_" + e.id, t);
                                e.renderInfo.svgNode = r;
                                var a = e.drawingLayout.layoutRect;
                                if (!e.isGroup && !t) {
                                    var o = e.rect2TopShape;
                                    i.translate(o.left, o.top)
                                }
                                i.restore(!1, !!t), t && i.seekNextInsertPos(), n.renderShape({
                                    svgNode: r
                                }, e, {
                                    width: a.width,
                                    height: a.height
                                })
                            }));
                            else {
                                var a = t.drawingLayout,
                                    o = t.visualTransform2D,
                                    s = t.renderInfo.presetDrawingSvg;
                                t.renderInfo.presetDrawingSvg = i.save("presetDrawing", s);
                                var l = t.drawingLayout.layoutRect;
                                if (s || (o && 0 !== o.rotation && t.isRotateText && t.hasEnterTextbox() && i.rotate(-o.rotation / 180 * Math.PI, l.width / 2, l.height / 2), r.render(i, t.shapeData, a)), i.restore(!1, !!s), this.needRenderTextbox(t)) {
                                    var c = !1,
                                        d = t.renderInfo.textboxRotationSvg,
                                        h = o.rotation;
                                    o.verticalFlipped && (h = (h + 180) % 360), t.isRotateText && 0 !== h && (c = !0, t.renderInfo.textboxRotationSvg = i.save("textboxRotation", d), d || i.rotate(h / 180 * Math.PI, l.width / 2, l.height / 2)), this.renderTextboxShapeForSvg(t, i), c && i.restore(!1, !!d)
                                }
                            }
                        }
                    }, {
                        key: "needRenderTextbox",
                        value: function(e) {
                            return e.textbox_page
                        }
                    }, {
                        key: "renderTextboxShapeForSvg",
                        value: function(e, t) {
                            var n = new at.a;
                            n.enter(e.viewPage);
                            var r = this.docTextboxShapeRender;
                            r || (r = this.docTextboxShapeRender = new Ei(this.canvas, t, {
                                data: this.data,
                                origin2View: {
                                    x: 0,
                                    y: 0
                                }
                            })), r.reset(this.canvas, t, this.data), r.render(e, n), n.exit()
                        }
                    }, {
                        key: "getShapeClipPath",
                        value: function(e) {
                            return !(e && e.getAttribute("clip-path")) && e && "svg" !== e.tagName ? this.getShapeClipPath(e.parentNode) : e && "svg" !== e.tagName ? e : null
                        }
                    }, {
                        key: "getShapeScale",
                        value: function(e) {
                            var t = e && e.getAttribute("transform");
                            return (!t || t && !t.startsWith("scale(")) && e && "svg" !== e.tagName ? this.getShapeScale(e.parentNode) : e && "svg" !== e.tagName ? t : null
                        }
                    }, {
                        key: "renderMediaShape",
                        value: function(e, t) {
                            T.isMobile || this.drawMediaShape(e, t)
                        }
                    }, {
                        key: "drawWebshape",
                        value: function(e, t, n) {
                            var r = void 0,
                                a = void 0,
                                o = void 0;
                            T.isMobile ? window.APP.isPaginationMode() ? (r = this.canvas.canvas_unit.getBoundingClientRect(), a = this.canvas) : (r = this.canvas.handler.workspace._uilTier.getBoundingClientRect(), a = this.canvas.handler.workspace) : window.APP.isWebMode() ? (r = this.canvas.handler.outerDiv.getBoundingClientRect(), a = this.canvas.handler) : (r = this.canvas.canvas_unit.getBoundingClientRect(), a = this.canvas);
                            var s = e.svgNode.getBoundingClientRect(),
                                l = window.APP.workspace.config.zoom;
                            1 === l || n.transform || (n.transform = "scale(" + l + ", " + l + ")");
                            var c = this.getShapeClipPath(e.svgNode);
                            c && (o = {
                                clipPath: c.getAttribute("clip-path")
                            }), a.webshapeDraw || a.createWebshapeDrawingContainer(), a.webshapeDraw && a.webshapeDraw.renderWebshape(t, i()({
                                transform: this.getShapeScale(e.svgNode)
                            }, n), e.shape, {
                                x: s.x - r.x,
                                y: s.y - r.y
                            }, o)
                        }
                    }, {
                        key: "drawMediaShape",
                        value: function(e, t) {
                            var n = void 0,
                                r = void 0,
                                a = void 0;
                            window.APP.isWebMode() ? (n = this.canvas.handler.outerDiv.getBoundingClientRect(), r = this.canvas.handler) : (n = this.canvas.canvas_unit.getBoundingClientRect(), r = this.canvas);
                            var o = e.svgNode.getBoundingClientRect(),
                                s = window.APP.workspace.config.zoom;
                            1 === s || t.transform || (t.transform = "scale(" + s + ", " + s + ")");
                            var l = this.getShapeClipPath(e.svgNode);
                            l && (a = {
                                clipPath: l.getAttribute("clip-path")
                            });
                            var c = {
                                canvas: r,
                                trans: i()({
                                    transform: this.getShapeScale(e.svgNode)
                                }, t),
                                shape: e.shape,
                                position: {
                                    x: o.x - n.x,
                                    y: o.y - n.y
                                },
                                parentInfo: a,
                                renderSize: t,
                                shapeObj: e
                            };
                            r.renderMediaShape && r.renderMediaShape(c)
                        }
                    }, {
                        key: "renderBackgroundShape",
                        value: function(e, t) {
                            var n = this,
                                r = t.shapeData,
                                i = t.id,
                                a = r.private.fill;
                            if (a.blip) {
                                var o = this._getAvailableImageInfo(t);
                                if (o.url && o.isNewest) {
                                    var s = this.shapeManager.getImageSize(4, i, Di.a.RENDER),
                                        l = s.width,
                                        c = s.height,
                                        d = this.canvas.rootSvg.enterChildCtxByNode(e.svgNode),
                                        h = d.createPattern({
                                            dataURL: o.url,
                                            width: l,
                                            height: c
                                        });
                                    return d.fillStyle = h, d.fillRect(0, 0, t.rect.width, t.rect.height), void Bi(e.svgNode, this.canvas)
                                }
                                this.shapeManager.getShapeUrl(4, i, Di.a.RENDER).then((function(r) {
                                    var a = n.shapeManager.getImageSize(4, i, Di.a.RENDER),
                                        o = a.width,
                                        s = a.height,
                                        l = n.canvas.rootSvg.enterChildCtxByNode(e.svgNode),
                                        c = l.createPattern({
                                            dataURL: r,
                                            width: o,
                                            height: s
                                        });
                                    l.fillStyle = c, l.fillRect(0, 0, t.rect.width, t.rect.height), Bi(e.svgNode, n.canvas)
                                }))
                            } else this.renderPresetDrawing(e, t), Bi(e.svgNode, this.canvas)
                        }
                    }]), t
                }(p),
                Gi = n("e789"),
                Hi = n("8713"),
                Vi = n("ef43"),
                Xi = n("7d28"),
                qi = Ri.a.accuracy,
                Yi = function(e) {
                    function t(e, n) {
                        var r = n.data,
                            i = n.shapes,
                            a = n.renderEmbeds,
                            s = n.typoContext,
                            l = n.layout,
                            c = n.shapesParent;
                        o()(this, t);
                        var d = u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e));
                        return d.data = r, d.layer = r.doc.layer, d.shapeManager = r.shapeManager, d.shapeMap = d.shapeManager.shapeMap, d.canvas.shapes = d.shapes = i, d.needRenderEmbeds = a, d.typoContext = s, d.layout = l, d.shapesParent = c, d.embedShapes = l.renderEmbeds, window.APP.dumpPic && (d.ignoralGif = !0, d.pageDumper = window.APP.workspace.canvasHandler.pageDumper), d
                    }
                    return v()(t, e), l()(t, [{
                        key: "getShapeRect",
                        value: function(e) {
                            var t = e.isTopShape ? e.pic_rect || e.visible_rect || e.renderRect : e.viewRect;
                            if (!t) return _.a.initByRawRect({
                                left: 0,
                                top: 0,
                                right: 0,
                                bottom: 0
                            });
                            var n = t.left,
                                r = t.top,
                                i = t.height,
                                a = t.width;
                            if (a = Math.max(a, 1), e.shapeType === Gi.c && Math.abs(i) < 1e-6 && e.anchor && (i = Object(Y.j)(e.anchor.outlineWidth)), i = Math.max(i, 1), e.outer.parent.parent instanceof yr.c) {
                                var o = e.visible_rect,
                                    s = e.coor_pos2view;
                                o && s && (n = Math.round(o.left) + s.x, r = Math.round(o.top) + s.y)
                            }
                            return _.a.initByRawRect({
                                left: n,
                                top: r,
                                right: n + a,
                                bottom: r + i
                            })
                        }
                    }, {
                        key: "clearImgCanvas",
                        value: function() {}
                    }, {
                        key: "doRenderShape",
                        value: function(e, t, n) {
                            this.renderShape(e, t, n)
                        }
                    }, {
                        key: "detectAndRenderEmbeds",
                        value: function() {
                            var e = this,
                                t = this.embedShapes;
                            if (this.layout.decorativePage && (t = [].concat(y()(t), y()(this.layout.decorativePage.renderEmbeds))), t) {
                                var n = [];
                                Object.keys(t).forEach((function(e) {
                                    n.push(t[e])
                                })), n.length && (this.pageDumper && this.pageDumper.beforeRenderShapes(this.canvas, n), Object(Hi.f)(n), n.forEach((function(t) {
                                    var n = t.shape,
                                        r = t.size;
                                    e.doRenderShape(t, n, r)
                                })))
                            }
                        }
                    }, {
                        key: "renderShapes",
                        value: function(e, t) {
                            var n = this;
                            this.pageDumper && this.pageDumper.beforeRenderShapes(this.canvas, e), e.forEach((function(e) {
                                var r = n.getShapeRect(e),
                                    i = e.renderInCell,
                                    a = !1;
                                e.renderInfo ? e.renderInfo.needFirstRender || r.width === e.renderInfo.renderRect.width && r.height === e.renderInfo.renderRect.height || (a = !0) : e.renderInfo = {}, e.renderInfo.renderRect = r;
                                var o = e.renderInfo.svgNode,
                                    s = {
                                        svgNode: i ? o : t.save("shape_" + e.shape_tree_type + "_" + e.id, o)
                                    };
                                if (i && e.renderInfo.needFirstRender) o.setAttribute("transform", "translate(" + Math.round(e.rect.left) + ", " + Math.round(e.rect.top) + ")");
                                else if (o) {
                                    if (e.renderInfo.moved) {
                                        var l = o.getAttribute("transform") || "";
                                        l.startsWith("translate(") && (l = l.substring(l.indexOf(")") + 1)), i ? o.setAttribute("transform", "translate(" + Math.round(e.rect.left) + ", " + Math.round(e.rect.top) + ")" + l) : o.setAttribute("transform", "translate(" + Math.round(r.left) + ", " + Math.round(r.top) + ")" + l)
                                    }
                                } else t.translate(Math.round(r.left), Math.round(r.top));
                                if (e.renderInfo.needRerender) {
                                    for (var c = o.childNodes, d = c.length - 1; d >= 0; d--) c[d] && o.removeChild(c[d]);
                                    e.childShapes.forEach((function(e) {
                                        e.cleanRenderInfo()
                                    })), delete e.renderInfo.topGroupRotationSvg, delete e.renderInfo.presetDrawingSvg, delete e.renderInfo.textboxRotationSvg, delete e.renderInfo.shapeCanvas
                                } else if (o && a) {
                                    for (var h = o.childNodes, u = h.length - 1; u >= 0; u--) h[u] && o.removeChild(h[u]);
                                    if (e.childShapes.forEach((function(e) {
                                            e.cleanRenderInfo()
                                        })), e.hasEnterTextbox()) {
                                        var f = e.renderInfo.textboxOuterSvg;
                                        f.parentNode.removeChild(f), e.has_textbox && e.textbox_page.cleanRenderInfo()
                                    }
                                    delete e.renderInfo.textboxOuterSvg, delete e.renderInfo.topGroupRotationSvg, delete e.renderInfo.presetDrawingSvg, delete e.renderInfo.textboxRotationSvg, delete e.renderInfo.shapeCanvas
                                }
                                if (a && e.textbox_page && e.textbox_page.cleanRenderInfo(), i || (t.restore(!1, !!o), o && t.seekNextInsertPos(), e.renderInfo.svgNode = s.svgNode), Xi.a.isShowBoundary) {
                                    var v = n.canvas.rootSvg.enterChildCtxByNode(s.svgNode),
                                        g = e.boundary;
                                    v.save(), v.strokeStyle = "green", v.lineWidth = 1, v.strokeRect(g.left - Math.round(r.left), g.top - Math.round(r.top), g.width, g.height), v.restore()
                                }(!o || a || e.renderInfo.expired || e.renderInfo.needRerender || i && e.renderInfo.needFirstRender) && n.doRenderShape(s, e, r.size), delete e.renderInfo.needRerender, delete e.renderInfo.needFirstRender
                            }))
                        }
                    }, {
                        key: "needRenderTextbox",
                        value: function(e) {
                            return !!e.textbox_page && (!e.hasEnterTextbox() || (this.activeTextBoxShape = e, !1))
                        }
                    }, {
                        key: "renderTextFrames",
                        value: function(e, t) {
                            var n = this,
                                r = this.docTextFrameShapeRender;
                            r || (r = this.docTextFrameShapeRender = new Pi(this.canvas, t, {
                                data: this.data
                            })), e.forEach((function(e) {
                                e.isTextFrame && (r.reset(n.canvas, t, e.text_frame_page), r.render(e, n.typoContext))
                            }))
                        }
                    }, {
                        key: "renderActiveTextboxShapesForSVG",
                        value: function(e, t) {
                            var n = this.activeTextBoxShape;
                            if (n && n.hasEnterTextbox()) {
                                var r = this.data.doc.getSubDocType(n.begin),
                                    i = e(r == Si.HeaderFooter || r == Si.TextboxInHF),
                                    a = i.ctx,
                                    o = i.renderLayers,
                                    s = this.getShapeRect(n),
                                    l = o && o.childNodes[0];
                                a.save(null, l), !l && a.translate(Math.round(s.left), Math.round(s.top)), this.activeTextBoxSizeChange && (n.renderInfo.sizeChange = !0), n.has_textbox && n.textbox_page.range && this.renderTextboxShapeForSvg(n, a, s), a.restore(!0, !!l), t()
                            }
                            this.activeTextBoxShape = null, delete this.activeTextBoxSizeChange
                        }
                    }, {
                        key: "renderClipImageForSVG",
                        value: function(e, t, n, r) {
                            var i = this,
                                a = this.data.doc.getSubDocType(e.begin),
                                o = n(a == Si.HeaderFooter || a == Si.TextboxInHF),
                                s = o.ctx,
                                l = o.renderLayers,
                                c = this.getShapeRect(e),
                                d = l && l.childNodes[0];
                            try {
                                l.removeChild(d)
                            } catch (e) {}
                            var h = {
                                shape: e
                            };
                            h.svgNode = s.save(null);
                            var u = e.visualTransform2D,
                                f = (u = void 0 === u ? {
                                    horizontalFlipped: !1,
                                    verticalFlipped: !1,
                                    rotation: 0
                                } : u).horizontalFlipped,
                                v = u.verticalFlipped,
                                g = u.rotation,
                                p = e.size || e.rect.size;
                            s.translate(Math.round(c.left), Math.round(c.top)), (g || f || v) && (h.transformNode = s.save("transform"), s.translate(p.width / 2, p.height / 2), 0 !== g && s.rotate(g / 180 * Math.PI, 0, 0), (f || v) && s.scale(f ? -1 : 1, v ? -1 : 1), s.translate(-p.width / 2, -p.height / 2));
                            var m = Object(Ai.c)(e, t),
                                y = t.sourceRelRect;
                            h.sourceRectangleNode = s.save("source-rectangle"), 0 === y.left && 0 === y.top || (h.sourceRectangleNode = s.save("source-translate"), s.translate(y.left, y.top), s.restore()), s.restore(), h.sourceMask = s.save("source-rectange-mask"), s.beginMask(), s.rect(y.left, y.top, y.width, y.height), s.fillStyle = "#FFFFFF", s.fill("evenodd"), s.fillStyle = "#000000", s.beginPath(), m.forEach((function(e) {
                                var t = e.attributes,
                                    n = t && t.fill,
                                    r = e.strokerPath ? e.strokerPath.data : e.painterPath.data;
                                r && r.isClosed() && 0 !== n && e.painterPath.toContextPath(s)
                            })), s.fill(), s.mask(), s.rect(y.left, y.top, y.width, y.height), s.fillStyle = "rgba(0, 0, 0, 0.4)", s.fill("evenodd"), s.restore(), h.clipOutline = s.save("clip_outline"), "rect" !== t.clipType && m.forEach((function(e) {
                                s.strokeStyle = "#3B64FC", s.lineWidth = 1, s.setLineDash([6, 6]), s.beginPath(), e.painterPath.toContextPath(s), s.stroke()
                            })), s.restore();
                            var b = {
                                width: y.width,
                                height: y.height
                            };
                            h.clipType = t.clipType, h.sourceRelRect = _.a.initByRawRect(y), e.updateImageClip = Ai.e.bind(null, h, this.canvas.rootSvg), e.privewResize = Ai.d.bind(e, h, this.canvas.rootSvg);
                            var w = e.shape_tree_type,
                                x = e.id,
                                k = e.dataVersion,
                                S = this.shapeManager.getShapeFromMap(w, x),
                                C = S && S.latestAvailableRenderSourceInfo;
                            C && C.base64Data ? this.setShapeNodeSrc(h, C.base64Data, C.size, b, C.orientation) : this.shapeManager.getShapeUrl(w, x, Di.a.RENDER, !1, k).then((function(e) {
                                var t = i.shapeManager.getImageSize(w, x, Di.a.RENDER),
                                    n = i.shapeManager.getImageOrientation(w, x, Di.a.RENDER);
                                i.setShapeNodeSrc(h, e, t, b, n)
                            }), (function(e) {
                                return console.warn("getShapeUrl error"), Promise.reject(e)
                            })), s.restore(!0, !1), (g || f || v) && s.restore(), r()
                        }
                    }, {
                        key: "renderEmbedTextBoxs",
                        value: function(e, t) {
                            var n = this,
                                r = t ? this.canvas.hfCtx : this.canvas.context;
                            e.forEach((function(e) {
                                ! function e(t) {
                                    if (t.isGroup) t.childShapes.forEach((function(t) {
                                        e(t)
                                    }));
                                    else if (t.textbox_page && t.textbox_page.renderInfo && t.textbox_page.renderInfo.expired) {
                                        var i = n.getShapeRect(t),
                                            a = r.enterChildCtxByNode(t.renderInfo.svgNode);
                                        a.seekEndInsertPos(), n.renderTextboxShapeForSvg(t, a, i)
                                    }
                                }(e)
                            }))
                        }
                    }, {
                        key: "setShapeNodeSrc",
                        value: function(e, t, n, r, i) {
                            var a = e.svgNode,
                                o = e.transformNode,
                                s = e.sourceRectangleNode,
                                l = e.backShdNode,
                                c = e.shapeNode,
                                d = e.shape,
                                h = d.shape_tree_type,
                                u = d.id,
                                f = d.renderInfo,
                                v = h + "-" + u;
                            if (!a) return Object(Vi.b)(Vi.a.nodeMissingWhenPainting, v), !1;
                            f.shapeNode ? c = f.shapeNode : ((c = f.shapeNode = e.shapeNode = document.createElementNS("http://www.w3.org/2000/svg", "image")).setAttribute("draggable", !1), s ? s.insertBefore(c, s.firstChild) : o ? l ? o.insertBefore(c, o.childNodes[1]) : o.insertBefore(c, o.firstChild) : l ? a.insertBefore(c, a.childNodes[1]) : a.insertBefore(c, a.firstChild));
                            try {
                                var g = c.parentNode,
                                    p = void 0,
                                    m = n.width,
                                    y = n.height;
                                if (void 0 !== i) switch (i) {
                                    case 3:
                                        p = "scale(" + qi(r.width / n.width) + ", " + qi(r.height / n.height) + ") rotate(180) translate(" + -n.width + ", " + -n.height + ")";
                                        break;
                                    case 6:
                                        p = "scale(" + qi(r.width / n.width) + ", " + qi(r.height / n.height) + ") rotate(270) translate(" + -n.height + ", 0)", m = n.height, y = n.width;
                                        break;
                                    case 8:
                                        p = "scale(" + qi(r.width / n.width) + ", " + qi(r.height / n.height) + ") rotate(90) translate(0, " + -n.width + ")", m = n.height, y = n.width;
                                        break;
                                    default:
                                        (Math.abs(m - r.width) > 1 || Math.abs(y - r.height) > 1) && (p = "scale(" + qi(r.width / m) + ", " + qi(r.height / y) + ")")
                                } else(Math.abs(m - r.width) > 1 || Math.abs(y - r.height) > 1) && (p = "scale(" + qi(r.width / m) + ", " + qi(r.height / y) + ")");
                                if (p) {
                                    var b = f.renderImageScale;
                                    b || (b = f.renderImageScale = e.imagescale = this.canvas.context.createG("imagescale"), g.insertBefore(b, c), g.removeChild(c), b.appendChild(c)), b.setAttribute("transform", p)
                                }
                                c.setAttribute("width", m), c.setAttribute("height", y), c.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", t)
                            } catch (e) {
                                return Object(Vi.b)(Vi.a.setSrcFailedWhenPainting, v, e), console.error("set image url fail:", e), !1
                            }
                            return !0
                        }
                    }]), t
                }(Ui),
                Zi = n("039c"),
                Qi = function(e) {
                    function t() {
                        return o()(this, t), u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this))
                    }
                    return v()(t, e), l()(t, [{
                        key: "render",
                        value: function(e, n) {
                            var r = e.footer_type && !this.data.selection.selContext.isInHeaderFooter;
                            this.node = this.textpage = e, r && this.ctx.saveAndSetAlpha(.6), x()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "render", this).call(this, e, !0, n), r && this.ctx.restoreAlpha()
                        }
                    }]), t
                }(ki),
                Ji = n("e145"),
                Ki = n("2a9f"),
                $i = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, null, [{
                        key: "renderLayoutCorner",
                        value: function(t, n) {
                            var r = Ji.a.getLayoutCorner(n),
                                i = r.left_top_corner,
                                a = r.right_top_corner,
                                o = r.left_bottom_corner,
                                s = r.right_bottom_corner;
                            n.hasRenderCorner ? t.seekNextInsertPos() : (t.save("page-corner"), e.renderRightAngle(t, i), e.renderRightAngle(t, a), e.renderRightAngle(t, o), e.renderRightAngle(t, s), t.restore(), n.hasRenderCorner = !0)
                        }
                    }, {
                        key: "renderRightAngle",
                        value: function(e, t) {
                            var n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : 24,
                                r = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : "#0D0D0D1F",
                                i = Ki.a.R2L,
                                a = Ki.b.B2T,
                                o = t.x,
                                s = t.y,
                                l = t.ver,
                                c = t.hor;
                            if (!isNaN(o) && !isNaN(s)) {
                                var d = {
                                        y: s,
                                        x: c === i ? o - n : o + n
                                    },
                                    h = {
                                        x: o,
                                        y: l === a ? s - n : s + n
                                    };
                                e.markRestore(), e.strokeStyle = r, e.markRestore(), e.lineWidth = 1, e.beginPath(), e.moveTo(d.x - .5, d.y - .5), e.lineTo(o - .5, s - .5), e.lineTo(h.x - .5, h.y - .5), e.stroke(), e.restoreLineWidth(), e.restoreStyle()
                            }
                        }
                    }]), e
                }(),
                ea = [6, 4],
                ta = "#0D0D0D1F",
                na = 1,
                ra = function(e) {
                    function t(e) {
                        var n = e.canvas,
                            r = e.layout,
                            i = e.typoContext,
                            a = e.data;
                        o()(this, t);
                        var s = u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, n, n.hfCtx, r));
                        return s.layout = r, s.typoContext = i, s.data = a, s
                    }
                    return v()(t, e), l()(t, [{
                        key: "renderCorner",
                        value: function() {
                            $i.renderLayoutCorner(this.ctx, this.layout)
                        }
                    }, {
                        key: "renderHeaderFooter",
                        value: function(e, t) {
                            this.ctx = e, this.data.selection.selContext.isInHeaderFooter && !window.APP.isPaginationMode() && (this.renderHeaderFooterEditArea(this.header, !0, t), this.renderHeaderFooterEditArea(this.footer, !1, t)), this.renderSubDoc(this.header), this.renderSubDoc(this.footer)
                        }
                    }, {
                        key: "renderSubDoc",
                        value: function(e) {
                            if (e && e.lines && !(e.lines.length <= 0)) {
                                var t = new Qi;
                                t.reset(this.canvas, this.ctx, this.data), t.render(e, this.typoContext)
                            }
                        }
                    }, {
                        key: "renderHeaderFooterEditArea",
                        value: function(e, t, n) {
                            if (e) {
                                var r = this.layoutOuterRect.width,
                                    i = e.rect,
                                    a = t ? "headerEditArea" : "footerEditArea",
                                    o = this.layout.renderInfo[a];
                                if (o || (this.layout.renderInfo[a] = o = {
                                        layoutOuterWidth: r,
                                        rect: {}
                                    }), !o.svgNode || o.layoutOuterWidth !== r || i.left !== o.rect.left || i.top !== o.rect.top || i.width !== o.rect.width || i.height !== o.rect.height) {
                                    o.svgNode && o.svgNode.parentNode.removeChild(o.svgNode), o.svgNode = n.save(), this._renderHeaderFooterEditArea(i, r, t, n), o.layoutOuterWidth = r;
                                    var s = i.left,
                                        l = i.top,
                                        c = i.width,
                                        d = i.height;
                                    o.rect.top = l, o.rect.left = s, o.rect.width = c, o.rect.height = d, n.restore()
                                }
                            }
                        }
                    }, {
                        key: "_renderHeaderFooterEditArea",
                        value: function(e, t, n, r) {
                            var i = Ji.a.getLayoutCorner(this.layout).header_footer_limit,
                                a = e.left,
                                o = e.top,
                                s = e.bottom,
                                l = e.right,
                                c = n ? Math.max(s, i.top) : Math.min(o, i.bottom),
                                d = n ? o : s,
                                h = {
                                    x: a,
                                    y: c
                                },
                                u = {
                                    x: l,
                                    y: c
                                },
                                f = {
                                    x: a,
                                    y: d
                                },
                                v = {
                                    x: l,
                                    y: d
                                },
                                g = ta,
                                p = na,
                                m = ea,
                                y = r;
                            y.markRestore(), y.strokeStyle = g, y.lineWidth = p, y.setLineDash(m), y.beginPath();
                            var b = this._skewDoubleNumLineForPoint(h);
                            y.moveTo(b.x, b.y);
                            var w = this._skewDoubleNumLineForPoint(f);
                            y.lineTo(w.x, w.y);
                            var x = this._skewDoubleNumLineForPoint(v);
                            y.lineTo(x.x, x.y);
                            var k = this._skewDoubleNumLineForPoint(u);
                            y.lineTo(k.x, k.y), y.moveTo(0, b.y);
                            var S = this._skewDoubleNumLineForPoint({
                                x: t,
                                y: b.y
                            });
                            y.lineTo(S.x, S.y), y.stroke(), y.restoreLineDash(), y.restoreStyle()
                        }
                    }, {
                        key: "_skewDoubleNumLineForPoint",
                        value: function(e, t, n) {
                            var r = e.x,
                                i = e.y;
                            return {
                                x: r = r % 2 == 0 ? r : r + -1,
                                y: i = i % 2 == 0 ? i : i + -1
                            }
                        }
                    }, {
                        key: "header",
                        get: function() {
                            return this.node.header
                        }
                    }, {
                        key: "footer",
                        get: function() {
                            return this.node.footer
                        }
                    }, {
                        key: "layoutInnerRect",
                        get: function() {
                            return this.node.inner_rect
                        }
                    }, {
                        key: "layoutOuterRect",
                        get: function() {
                            return _.a.initByRawRect(this.node.outer_rect)
                        }
                    }]), t
                }(p),
                ia = function(e) {
                    function t(e, n) {
                        o()(this, t);
                        var r = u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e));
                        return r.watermarkInfo = n, r
                    }
                    return v()(t, e), l()(t, [{
                        key: "render",
                        value: function() {
                            if (this.watermarkInfo && this.watermarkInfo.type && this.watermarkInfo.value) {
                                var e = this.canvas.watermarkCtx;
                                e.save();
                                var t = this.canvas.getWatermarkPattern(this.watermarkInfo).patternId;
                                e.addRect(0, 0, "100%", "100%", "url(#" + t + ")"), e.restore()
                            }
                        }
                    }]), t
                }(p),
                aa = function(e) {
                    function t() {
                        return o()(this, t), u()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                    }
                    return v()(t, e), l()(t, [{
                        key: "render",
                        value: function() {
                            if (this.watermarkInfo && this.watermarkInfo.type && this.watermarkInfo.value) {
                                var e = this.canvas.watermarkSvg;
                                if (e) {
                                    var t = e.currentNode;
                                    if (t)
                                        for (var n = t.childNodes.length - 1; n >= 0; --n) {
                                            var r = t.childNodes[n];
                                            "watermark" === r.getAttribute("id") && (Yr.a.dispatchEvent(Yr.a.watermark.REMOVE_WATERMARK_OLD_NODE, {
                                                outerHTML: r.outerHTML
                                            }), t.removeChild(r))
                                        }
                                    e.save().setAttribute("id", "watermark");
                                    var i = this.canvas.getWatermarkPattern(this.watermarkInfo);
                                    e.addRect(0, 0, "100%", "100%", "url(#" + i.patternId + ")"), e.restore()
                                }
                            }
                        }
                    }]), t
                }(ia),
                oa = n("e8d1"),
                sa = n.n(oa),
                la = n("6472"),
                ca = n("8a96");

            function da(e, t) {
                var n = [].concat(y()(e));
                t.forEach((function(e) {
                    var t = void 0 === e.begin ? e.ctrl.begin : e.begin,
                        r = void 0 === e.end ? e.ctrl.end : e.end,
                        i = n.find((function(e) {
                            var n = void 0 === e.begin ? e.ctrl.begin : e.begin,
                                i = void 0 === e.end ? e.ctrl.end : e.end;
                            return n === t && i === r
                        }));
                    i ? Object.assign(i, e) : n.push(e)
                }));
                var r = window.APP.data.selection.getNormalRange(),
                    i = r.pos;
                return r.len || (n = n.filter((function(e) {
                    var t = e.ctrl ? e.ctrl.begin : e.begin,
                        n = e.ctrl ? e.ctrl.end : e.end;
                    return e._isShow || void 0 !== t && t != i && t != i + 1 && void 0 !== n && i != n + 1
                }))), n
            }
            var ha, ua = function(e) {
                    function t(e, n, r) {
                        var i = r.data,
                            a = r.layoutIndex;
                        o()(this, t);
                        var s = u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, n));
                        return s.data = i, s.layoutIndex = a, s.typoMode = window.APP.typoMode, s
                    }
                    return v()(t, e), l()(t, [{
                        key: "getPreOrNextPoint",
                        value: function(e, t) {
                            for (var n = e.length, r = e[t], i = t > 0 ? t - 1 : n - 2, a = e[i]; a.x === r.x && a.y === r.y && i > 0;) a = e[--i];
                            for (var o = t < n - 1 ? t + 1 : 1, s = e[o]; s.x === r.x && s.y === r.y && o < n - 1;) s = e[++o];
                            return [a, s]
                        }
                    }, {
                        key: "_createFilletPath",
                        value: function(e, t) {
                            var n = t.reduce((function(e, n, r) {
                                var i = t[r + 1];
                                if (i && n.x === i.x && n.y === i.y) return e;
                                var a = {
                                    x: Math.ceil(n.x) - .5,
                                    y: Math.ceil(n.y) - .5
                                };
                                return e.push(a), e
                            }), []);
                            e.beginPath();
                            for (var r = 0; r < n.length; r++) {
                                var i = n[r],
                                    a = this.getPreOrNextPoint(n, r),
                                    o = sa()(a, 2),
                                    s = o[0],
                                    l = o[1],
                                    c = Object(A.b)(i, s, l, 2);
                                if (c) {
                                    var d = c.x,
                                        h = c.y,
                                        u = c.arc2x,
                                        f = c.arc2y,
                                        v = c.radius,
                                        g = c.sweepFlag;
                                    0 === r ? e.moveTo(u, f - 0) : (e.lineTo(d, h - 0), e.arcTo(v, v, 0, 0, g, u, f))
                                } else 0 === r ? e.moveTo(i.x, i.y - 0) : e.lineTo(i.x, i.y - 0)
                            }
                            e.closePath()
                        }
                    }, {
                        key: "_createPath",
                        value: function(e, t) {
                            var n = sa()(t, 1)[0];
                            e.beginPath(), e.moveTo(n.x, n.y - 0);
                            for (var r = 1; r < t.length - 1; r++) e.lineTo(t[r].x, t[r].y - 0);
                            e.closePath()
                        }
                    }, {
                        key: "_renderDottedBox",
                        value: function(e, t) {
                            var n = t.points;
                            t.isInactive && e.saveAndSetAlpha($.h), e.lineWidth = $.i, e.setLineDash($.g), e.strokeStyle = $.e.color, this._createPath(e, n), e.stroke(), e.restoreAlpha()
                        }
                    }, {
                        key: "_renderFullBox",
                        value: function(e, t) {
                            var n = t.points,
                                r = t.isInactive,
                                i = t.controller,
                                a = void 0 === i ? {} : i,
                                o = void 0;
                            r && e.saveAndSetAlpha($.h);
                            var s = [].concat(y()(n));
                            e.lineWidth = $.t, o = a.isDate ? $.p.color : (a.isDropdownList || a.isComboBox) && window.APP.isMobileMode() ? $.q.color : $.s.color, e.strokeStyle = a.rgbaColor || o, this._createFilletPath(e, s);
                            var l = Object(ca.d)(a.id);
                            l && (e.saveAndSetAlpha(.1), e.fillStyle = e.strokeStyle = l, e.fill(), e.restoreAlpha()), e.stroke(), e.restoreAlpha()
                        }
                    }, {
                        key: "_renderColorBlock",
                        value: function(e, t) {
                            var n = t.points;
                            e.saveAndSetAlpha($.f), e.fillStyle = $.e.color, this._createPath(e, n), e.fill(), e.restoreAlpha()
                        }
                    }, {
                        key: "_renderRoundedCornersDottedBox",
                        value: function(e, t) {
                            var n = t.points,
                                r = t.controller,
                                i = void 0 === r ? {} : r,
                                a = [].concat(y()(n));
                            e.lineWidth = $.l, e.setLineDash($.j), window.APP.restrictEditHandler.hasLimitAreaEditPermission(i) ? e.strokeStyle = $.k.color : (e.save(), this._createFilletPath(e, a), e.fillStyle = this.canvas.getCtrlLimitAreaPattern().pattern, e.fill(), e.restore(), e.strokeStyle = $.m.color, e.saveAndSetAlpha($.n)), this._createFilletPath(e, a), e.stroke()
                        }
                    }, {
                        key: "renderCtrlHighlightArea",
                        value: function(e, t) {
                            switch (t.type) {
                                case la.a.DOTTED_BOX:
                                    this._renderDottedBox(e, t);
                                    break;
                                case la.a.COLOR_BLOCK:
                                    this._renderColorBlock(e, t);
                                    break;
                                case la.a.FULL_BOX:
                                    this._renderFullBox(e, t);
                                    break;
                                case la.a.ROUNDED_CORNERS_DOTTED_BOX:
                                    window.APP.restrictEditHandler.isLimitAreaOn && this._renderRoundedCornersDottedBox(e, t)
                            }
                        }
                    }, {
                        key: "hideAllUilController",
                        value: function() {
                            return Yr.a.dispatchEvent(Yr.a.contentControls.RENDER_CONTROLS, []), !0
                        }
                    }, {
                        key: "_renderCtrlUILArea",
                        value: function(e) {
                            var t = e.filter((function(e) {
                                    return !!e
                                })),
                                n = window.APP.workspace;
                            if (!(t.length <= 0)) {
                                var r = t.length > 1 ? t : [i()({}, t[0])];
                                return n && (n.controllerRenderData = r), Yr.a.dispatchEvent(Yr.a.contentControls.RENDER_CONTROLS, r), !0
                            }
                            this.hideAllUilController()
                        }
                    }, {
                        key: "_renderOrigiPicCtrlEntrance",
                        value: function(e) {
                            var t = window.APP.workspace;
                            t && (t.picControlsRenderData = e), Yr.a.dispatchEvent(Yr.a.contentControls.RENDER_PIC_CONTROLS_ENTRANCE, e)
                        }
                    }, {
                        key: "_renderCtrlOutLine",
                        value: function(e, t) {
                            var n = this;
                            e.forEach((function(e) {
                                if (e.controller && e.controller.data) {
                                    if (1 === e.controller.appearance) return;
                                    var r = e.controller.data.objID + "-" + n.layoutIndex;
                                    t.save(r)
                                } else t.save();
                                var i = e.controller && e.controller.extensionData;
                                i && i.isLimitArea && (e.type = la.a.ROUNDED_CORNERS_DOTTED_BOX), n.renderCtrlHighlightArea(t, e), t.restore()
                            }))
                        }
                    }, {
                        key: "_processActiveCtrlsUILArea",
                        value: function(e) {
                            var t = this;
                            return e && e.map((function(e) {
                                var n = e.pointsMap,
                                    r = void 0 === n ? {} : n,
                                    a = e.ctrl,
                                    o = e.rect,
                                    s = e.highlightType,
                                    l = e.isInactive,
                                    c = e.minTextPage,
                                    d = e.maxTextPage,
                                    h = e.minLayoutIndex,
                                    u = e.maxLayoutIndex,
                                    f = e.isShowLunar,
                                    v = e.isShowTime,
                                    g = e.rects,
                                    p = e.isShowPanel;
                                return t.data.typoinfo.getPosition(a.begin).isTypeset ? (e.isDate && delete e.isShowPanel, i()({
                                    isInactive: l,
                                    controller: a,
                                    type: s,
                                    rects: o,
                                    points: r,
                                    minTextPage: c,
                                    maxTextPage: d,
                                    minLayoutIndex: h,
                                    maxLayoutIndex: u
                                }, e.isDate ? {
                                    isShowLunar: f,
                                    isShowTime: v,
                                    isShowPanel: p,
                                    rects: g
                                } : {})) : null
                            }))
                        }
                    }, {
                        key: "_processActiveCtrlsOutLine",
                        value: function(e) {
                            var t = this;
                            return e && e.reduce((function(e, n) {
                                var r = n.pointsMap,
                                    i = void 0 === r ? {} : r,
                                    a = n.ctrl,
                                    o = n.highlightType,
                                    s = n.isInactive;
                                if (!t.data.typoinfo.getPosition(a.begin).isTypeset) return e;
                                var l = i[t.layoutIndex];
                                if (!l) return e;
                                for (var c = l.entries(), d = c.next(), h = []; !d.done;) {
                                    d.value[1].forEach((function(e) {
                                        h.push({
                                            isInactive: s,
                                            controller: a,
                                            type: o,
                                            points: e
                                        })
                                    })), d = c.next()
                                }
                                return [].concat(y()(e), h)
                            }), [])
                        }
                    }, {
                        key: "_processOrigiPicCtrlsArea",
                        value: function() {
                            var e = this,
                                t = [];
                            if (window.APP.isMobileMode() || window.APP.isPaginationMode()) return t;
                            var n = void 0;
                            return (n = window.APP.isWebMode() ? window.APP.formatContentController.getAllSubDocsControls().filter((function(e) {
                                return e.isPicture && e.showPlcHdr
                            })) : window.APP.formatContentController.getCurrentViewPageContentControls(!0)) && n.forEach((function(n) {
                                var r = e.data.typoinfo.embedShapeRanges && e.data.typoinfo.embedShapeRanges.mapInRange(n.begin, n.end, b.b.mapToNode, b.b.strictIntersectTest);
                                r && r.length >= 1 && r.forEach((function(e) {
                                    var r = e.viewRect,
                                        i = e.viewPage.outer_rect;
                                    t.push({
                                        ctrl: n,
                                        rect: {
                                            left: r.left + i.left,
                                            top: r.top + i.top,
                                            width: r.width,
                                            height: r.height
                                        }
                                    })
                                }))
                            })), t
                        }
                    }, {
                        key: "render",
                        value: function(e) {
                            var t = this._processOrigiPicCtrlsArea();
                            t && this._renderOrigiPicCtrlEntrance(t);
                            var n = this._processActiveCtrlsUILArea(e);
                            n && this._renderCtrlUILArea(n);
                            var r = this._processActiveCtrlsOutLine(e);
                            r && r.length >= 1 && this._renderCtrlOutLine(r, this.ctx)
                        }
                    }]), t
                }(p),
                fa = function(e) {
                    function t(e, n, r) {
                        var i = r.data,
                            a = r.layoutIndex;
                        o()(this, t);
                        var s = u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, n));
                        return s.data = i, s.layoutIndex = a, s.typoMode = window.APP.typoMode, s
                    }
                    return v()(t, e), l()(t, [{
                        key: "_processActiveCatalogsOutLine",
                        value: function(e) {
                            var t = this;
                            return e && e.reduce((function(e, n) {
                                var r = n.pointsMap,
                                    i = n.data,
                                    a = n.begin;
                                if (!t.data.typoinfo.getPosition(a).isTypeset) return e;
                                var o = r[t.layoutIndex];
                                if (!o) return e;
                                for (var s = o.entries(), l = s.next(), c = []; !l.done;) {
                                    var d = l.value[1];
                                    c.push({
                                        data: i,
                                        points: d[0]
                                    }), l = s.next()
                                }
                                return [].concat(y()(e), c)
                            }), [])
                        }
                    }, {
                        key: "_renderCatalogOutLine",
                        value: function(e, t) {
                            var n = this;
                            e.forEach((function(e) {
                                if (e && e.data) {
                                    var r = e.data.objID + "-" + n.layoutIndex;
                                    t.save(r)
                                } else t.save();
                                n._renderFullBox(t, e), t.restore()
                            }))
                        }
                    }, {
                        key: "_renderFullBox",
                        value: function(e, t) {
                            var n = t.points,
                                r = [].concat(y()(n));
                            e.lineWidth = $.b, e.strokeStyle = $.a.color, this._createPath(e, r), e.stroke(), e.restoreAlpha()
                        }
                    }, {
                        key: "_createPath",
                        value: function(e, t) {
                            var n = sa()(t, 1)[0];
                            e.beginPath(), e.moveTo(n.x, n.y - 0);
                            for (var r = 1; r < t.length - 1; r++) e.lineTo(t[r].x, t[r].y - 0);
                            e.closePath()
                        }
                    }, {
                        key: "render",
                        value: function(e) {
                            var t = this._processActiveCatalogsOutLine(e);
                            t && t.length >= 1 && this._renderCatalogOutLine(t, this.ctx)
                        }
                    }]), t
                }(p),
                va = n("12f2a");

            function ga(e, t) {
                var n = Math.pow(10, Math.max(0, t));
                return Math.round(e * n) / n
            }! function(e) {
                e.Straight = "Straight", e.Wave = "Wave", e.Dotted = "Dotted"
            }(ha || (ha = {}));
            var pa = null;

            function ma(e) {
                var t = e.mainPage,
                    n = e.ctx,
                    r = e.isSameLevel,
                    i = void 0 !== r && r,
                    a = function(e, t) {
                        void 0 === t && (t = !1);
                        var n = t ? window.APP.customRenderManager.underline.getSameLevelRangesByRange(e.range) : window.APP.customRenderManager.underline.getRangesByRange(e.range);
                        if (!n || 0 === n.length) return [];
                        return Object(A.c)(n, e)
                    }(t, i);
                if (0 === a.length) return !1;
                n.save("custom-underline"), i || n.translate(ga(t.rect.left, 2), ga(t.rect.top, 2));
                var o = !1;
                return a.forEach((function(e) {
                    o = function(e, t, n) {
                        void 0 === n && (n = !1);
                        var r = function(e) {
                            var t, n = new Q.a,
                                r = e.line,
                                i = e.type,
                                a = e.pos - r.range.pos,
                                o = a + e.len;
                            if (void 0 === t) {
                                for (var s = r.papx || r.parent.papx, l = r.parent, c = l.textflow; l && !c;) l = l.parent, c = l.textflow;
                                var d = !!c && c.isTransposeCoor;
                                t = Object(X.a)(s, d)
                            }
                            return r.glyphGroupInfos.forEach((function(s, l, c) {
                                if (!(s.beginOffset >= o || s.endOffset <= a)) {
                                    var d = {
                                            y: s.y,
                                            scriptPos: s.script_pos,
                                            metrics: s.metrics,
                                            vertAlignMode: t,
                                            underline: 1,
                                            underlineWidth: 1,
                                            underlineType: i,
                                            underlineColor: e.color,
                                            isLast: l === c.length - 1
                                        },
                                        h = s.x,
                                        u = s.x + s.widthSum;
                                    a >= s.beginOffset && o <= s.endOffset ? (h = f(a), u = f(o), Object.assign(d, {
                                        beginPosition: r.range.pos + a,
                                        endPosition: r.range.pos + o,
                                        x: h,
                                        widthSum: u - h
                                    })) : a < s.beginOffset && o > s.endOffset ? Object.assign(d, {
                                        beginPosition: r.range.pos + s.beginOffset,
                                        endPosition: r.range.pos + s.endOffset,
                                        x: h,
                                        widthSum: u - h
                                    }) : a < s.beginOffset && o <= s.endOffset ? (u = f(o), Object.assign(d, {
                                        beginPosition: r.range.pos + s.beginOffset,
                                        endPosition: r.range.pos + o,
                                        x: h,
                                        widthSum: u - h
                                    })) : a >= s.beginOffset && o > s.endOffset && (h = f(a), Object.assign(d, {
                                        beginPosition: r.range.pos + a,
                                        endPosition: r.range.pos + s.endOffset,
                                        x: h,
                                        widthSum: u - h
                                    })), n.process(d)
                                }

                                function f(e) {
                                    return s.widths.reduce((function(t, n, r) {
                                        return r < e - s.beginOffset ? t + n : t
                                    }), s.x)
                                }
                            })), n.getItems(r)
                        }(e);
                        if (0 === r.length) return !1;
                        var i = e.line,
                            a = i.baseline,
                            o = i.strongDescent || 0;
                        pa && pa === e.color || (t.beginPath(), pa = e.color);
                        t.strokeStyle = e.color;
                        var s = {
                            x: 0,
                            y: 0
                        };
                        i.isInTable && ((s = function(e) {
                            for (var t = e.host, n = {
                                    x: 0,
                                    y: 0
                                }, r = e; r && r !== t;) n.x += r.position2parent.x, n.y += r.position2parent.y, r.layoutType === pr.c.Cell && null != r.cell2page_offset && (n.x += r.cell2page_offset.x, n.y += r.cell2page_offset.y), r = r.parent;
                            return n
                        }(e.textPage)).x += i.host.rect.left, s.y += i.host.rect.top);
                        return r.forEach((function(n) {
                            var r = n.startX + s.x,
                                i = n.endX + s.x,
                                l = e.isAddStrongDescent ? ga(n.yPos + a + o + s.y, 0) : ga(n.yPos + a + s.y, 0);
                            if (e.type === ha.Wave) K(t, {
                                x: r,
                                y: l
                            }, i - r);
                            else if (e.type === ha.Dotted) {
                                var c = ga(n.yPos + a + o / 2 + s.y, 0);
                                ! function(e, t, n, r) {
                                    e.setLineDash([0, 5]), e.moveTo(Math.round(t) + 1, r), e.lineTo(Math.round(n), r), e.lineCap = "round", e.lineWidth = 2, e.stroke()
                                }(t, r, i, c)
                            } else t.moveTo(Math.round(r) + 1, l), t.lineTo(Math.round(i), l)
                        })), t.lineWidth = 1, t.stroke(), !0
                    }(e, n, i) || o
                })), n.restore(!1, !o), pa = null, o
            }

            function ya(e) {
                try {
                    e.ctx.clear(!1);
                    var t = !1;
                    return e.layoutPage.mainpages.forEach((function(n) {
                        n.range && (t = xa(n, e.ctx, e.funcGetCanvasUnit, e.isSameLevel) || t)
                    })), t
                } catch (e) {
                    return console.error("render custom mark failed", e), !1
                }
            }
            var ba = null;

            function wa(e) {
                try {
                    ba && ba.parentNode && ba.parentNode.removeChild(ba), ba = e.ctx.save("customMark");
                    var t = !1;
                    e.layoutPages.forEach((function(n) {
                        if (n.page.range) {
                            e.ctx.save(), e.ctx.translate(ga(n.rect.left, 2), ga(n.rect.top, 2));
                            var r = xa(n.page, e.ctx, e.funcGetCanvasUnit);
                            t = r || t, e.ctx.restore(!1, !r)
                        }
                    })), e.ctx.restore(!1, !t)
                } catch (e) {
                    console.error("render custom mark failed", e)
                }
            }

            function xa(e, t, n, r) {
                return void 0 === r && (r = !1), [ma({
                    mainPage: e,
                    ctx: t,
                    isSameLevel: r
                })].includes(!0)
            }
            var ka = n("5209"),
                Sa = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, null, [{
                        key: "render",
                        value: function(e, t, n, r, i, a) {
                            var o = e.parent.textflow;
                            if ("T2B" === o.corX && e.renderInfo && (e.renderInfo.moved || e.renderInfo.notesWidth !== e.rect.width)) {
                                var s = e.renderInfo.svgNode;
                                try {
                                    s.parentNode.removeChild(s)
                                } catch (e) {
                                    console.error(e)
                                }
                                e.cleanRenderInfo()
                            }
                            e.renderInfo || (e.renderInfo = {});
                            var l = e.renderInfo.svgNode;
                            if (e.renderInfo.svgNode = t.save(null, l), l) {
                                if (e.renderInfo.moved) {
                                    var c = lr.a.add(e.parent.position2parent, e.coororigin_pos2parent);
                                    l.setAttribute("transform", "translate(" + c.x + ", " + c.y + ")"), delete e.renderInfo.moved
                                }
                            } else {
                                var d = lr.a.add(e.parent.position2parent, e.coororigin_pos2parent);
                                if (t.translate(d.x, d.y), e.showSeparator) {
                                    t.save();
                                    var h = void 0,
                                        u = void 0,
                                        f = void 0,
                                        v = void 0;
                                    "T2B" === o.corX ? (h = f = o.isReverseLine ? ka.b / 2 : e.rect.width - ka.b / 2, u = 0, v = Math.min(ka.c, e.rect.height), e.renderInfo.notesWidth = e.rect.width) : "B2T" === o.corX ? (h = f = ka.b / 2, v = (u = e.rect.height) - Math.min(ka.c, e.rect.height)) : (h = 0, f = Math.min(ka.c, e.rect.width), u = v = ka.b / 2), t.moveTo(h, u), t.lineTo(f, v), t.stroke(), t.restore()
                                }
                            }
                            var g = e.renderInfo.removed;
                            g && (g.forEach((function(e) {
                                var t;
                                e && e.svgNode && (t = e.svgNode).parentNode.removeChild(t)
                            })), delete e.renderInfo.removed), e.notes.forEach((function(e) {
                                e.renderInfo || (e.renderInfo = {});
                                var o = e.renderInfo.svgNode;
                                e.renderInfo.svgNode = t.save(null, o), o ? e.renderInfo.moved && (o.setAttribute("transform", "translate(" + e.rect.left + ", " + e.rect.top + ")"), delete e.renderInfo.moved) : t.translate(e.rect.left, e.rect.top), a.reset(n, t, r), a.render(e.note_page, !1, i, {}), t.restore(!1, !!o)
                            })), t.restore(!1, !!l)
                        }
                    }]), e
                }(),
                _a = n("1ec2"),
                Ca = n("1ca2"),
                Pa = n("34fd"),
                Ia = Object(oi.e)(["page-corner", "bottom-shapes", "headerFooterEditArea", "mainpages", "footEndNotes", "textframes", "top-shapes", "active-textbox", "clip-image", "layout-border"]),
                Ra = [Ca.c, Ca.d, Ca.e, Ca.a],
                Ma = Zi.a,
                Ta = function(e) {
                    e.parentNode.removeChild(e)
                },
                Na = function(e) {
                    var t = e.renderInfo.renderRect,
                        n = e.rect;
                    return t.width !== n.width || t.height !== n.height
                },
                Ea = function(e) {
                    function t(e, n, r) {
                        o()(this, t);
                        var i = u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, null, n));
                        return i.layout = n, i.data = r, i.typoContext = new at.a, i
                    }
                    return v()(t, e), l()(t, [{
                        key: "render",
                        value: function(e) {
                            if (this.layout.isVisible) {
                                window.APP.data.typoinfo.updater.updateViewport(this.layout.outer_rect);
                                var t = this.layout.backgroundShape;
                                if (t && t.shapeData) {
                                    var n = t.shapeData.private.fill || {},
                                        r = n.pattern,
                                        i = n.color,
                                        a = n.backgroundColor;
                                    i ? this.typoContext.pageShd = {
                                        pattern: r,
                                        color: i,
                                        backgroundColor: a
                                    } : delete this.typoContext.pageShd
                                } else delete this.typoContext.pageShd;
                                this.typoContext.enter(this.layout);
                                var o = this._render(e);
                                return this.layout.isUpdate = !1, this.typoContext.exit(), o
                            }
                        }
                    }, {
                        key: "_render",
                        value: function(e) {
                            var t = this;
                            if (this.layout.inner_rect) {
                                var n = performance.now();
                                this.layout.renderEmbeds = [], this.layout.decorativePage && (this.layout.decorativePage.renderEmbeds = []), (this.ctx = this.canvas.context).resetInsertPos(), this.layout.renderInfo || (this.layout.renderInfo = {}), this.layout.renderInfo.layers || (this.layout.renderInfo.layers = {});
                                var r = this.layout.backgroundShape;
                                r && this._renderBackgroundShape(r);
                                var i = new ra({
                                    canvas: this.canvas,
                                    layout: this.layout,
                                    typoContext: this.typoContext,
                                    data: this.data
                                });
                                if (i.renderCorner(), !this.layout.isMoc) {
                                    this.layout.decorativePage && this.renderHeaderFooter(i), this.layout.renderInfo || (this.layout.renderInfo = {});
                                    var a = this.layout.layers,
                                        o = a && a.getTopShapeCards(),
                                        s = a && a.getBottomShapeCards(),
                                        l = a && a.getTextframeCards();
                                    this._prepareLayers(a, !1), s && s.length && this._renderShapesForSVG(s, !1, "bottom-shapes"), this.renderMainPage(), l && l.length && this._renderTextFramesForSVG(l, !1), o && o.length && this._renderShapesForSVG(o, !1, "top-shapes");
                                    var c = this._calcLayoutBorder();
                                    c && this._renderLayoutBorder(c), this.data.selection.selContext.shapeIdxPathOfTextbox && this._renderActiveTextboxShapeForSVG();
                                    var d = this.layout.renderEmbeds.length;
                                    if (this.layout.renderEmbeds.length || this.layout.decorativePage && this.layout.decorativePage.renderEmbeds.length) {
                                        this._renderEmbedsForSVG();
                                        var h = this.layout.renderEmbeds.length;
                                        (h += this.layout.decorativePage ? this.layout.decorativePage.renderEmbeds.length : 0) > d && this._renderEmbedsForSVG()
                                    }
                                    if (this.layout.renderEmbeds.length = 0, this.layout.decorativePage && this.layout.decorativePage.renderEmbeds && (this.layout.decorativePage.renderEmbeds.length = 0), this.data.selection.selContext.shapeIdxPathOfTextbox && this._renderActiveTextboxShapeForSVG(), this.layout.renderEmbeds.length || this.layout.decorativePage && this.layout.decorativePage.renderEmbeds.length) {
                                        this._renderEmbedsForSVG();
                                        var u = this.layout.renderEmbeds.length;
                                        (u += this.layout.decorativePage ? this.layout.decorativePage.renderEmbeds.length : 0) > d && this._renderEmbedsForSVG()
                                    }
                                    delete a.renderInfo.removed, e || (this._renderClipImage(), this.renderWatermark(), ya({
                                        layoutPage: this.layout,
                                        ctx: this.canvas.customMarkCtx,
                                        funcGetCanvasUnit: function() {
                                            return t.canvas
                                        }
                                    }), this.renderUILControl(), this.renderUILCatalog())
                                }
                                this.layout.svgNode = this.canvas.rootSvg, delete this.layout.renderInfo.expired, delete this.layout.renderInfo.removed;
                                var f = performance.now() - n;
                                Zi.c.addCost("renderCost", f), Ma && Object(Zi.e)("DOCLayoutpageRender", "page top" + this.layout.outer_rect.top, n)
                            }
                        }
                    }, {
                        key: "renderHeaderFooter",
                        value: function(e) {
                            this.layout.decorativePage.renderInfo || (this.layout.decorativePage.renderInfo = {});
                            var t = this.layout.decorativePage.layers,
                                n = t && t.getTopShapeCards(),
                                r = t && t.getBottomShapeCards(),
                                i = t && t.getTextframeCards();
                            this._prepareLayers(t, !0), r && r.length && this._renderShapesForSVG(r, !0, "bottom-shapes");
                            var a = this.canvas.hfCtx,
                                o = this.layout.decorativePage.renderInfo.layers;
                            o || (this.layout.decorativePage.renderInfo.layers = o = []);
                            var s = "mainpages",
                                l = o[s],
                                c = this.data.selection.selContext.isInHeaderFooter && !window.APP.isPaginationMode(),
                                d = c && o.headerFooterEditArea,
                                h = a.createCtxFragment(s, {}, l),
                                u = c && a.createCtxFragment("headerFooterEditArea", {}, d);
                            e.renderHeaderFooter(h, u), !d && c && (o.headerFooterEditArea = u.currentNode, a.commitVaildNodesToCurrentChild(u, !1, Object(oi.d)("headerFooterEditArea", a.currentNode, Ia).index)), l || (o[s] = h.currentNode, a.commitVaildNodesToCurrentChild(h, !1, Object(oi.d)(s, a.currentNode, Ia).index)), i && i.length && this._renderTextFramesForSVG(i, !0), n && n.length && this._renderShapesForSVG(n, !0, "top-shapes"), this.layout.decorativePage.svgNode = this.canvas.rootSvg, delete t.renderInfo.removed
                        }
                    }, {
                        key: "renderMainPage",
                        value: function() {
                            this.data.selection.selContext.isInHeaderFooter && this.ctx.saveAndSetAlpha(.6);
                            var e = new ki,
                                t = this.layout.renderInfo.removed;
                            t && t.forEach((function(e) {
                                e && e.svgNode && Ta(e.svgNode)
                            })), delete this.layout.renderInfo.removed;
                            var n = this.layout.mainpages;
                            if (n) {
                                var r = this.canvas.context,
                                    a = this.layout.renderInfo.layers;
                                a || (this.layout.renderInfo.layers = a = []);
                                for (var o = a.mainpages, s = r.createCtxFragment("mainpages", {}, o), l = a.footEndNotes, c = r.createCtxFragment("footEndNotes", {}, l), d = void 0, h = void 0, u = void 0, f = void 0, v = 0; v < n.length; ++v, ++d) {
                                    var g = n[v];
                                    if (!g.section || 0 !== v && g.section === n[v - 1].section || (d = 0, h = g.section.getColumnsCount(), u = g.section.hasCompartLine()), g) {
                                        g.footnotes && Sa.render(g.footnotes, c, this.canvas, this.data, this.typoContext, e), g.endnotes && Sa.render(g.endnotes, c, this.canvas, this.data, this.typoContext, e);
                                        var p = void 0;
                                        if (h > 1) {
                                            var m = Object(Y.j)(g.section.getColumnItem(d).space) / 2 + 1,
                                                y = d > 0 ? Object(Y.j)(g.section.getColumnItem(d - 1).space) / 2 : 0;
                                            p = {
                                                pageClipRect: {
                                                    top: 0,
                                                    bottom: Math.min(g.rect.bottom, this.layout.outer_rect.bottom - this.layout.outer_rect.top),
                                                    left: 0 === d ? 0 : g.rect.left - y,
                                                    right: d === h - 1 ? this.layout.outer_rect.width : g.rect.right + m
                                                }
                                            };
                                            var b = g.textflow.corX;
                                            if ("T2B" !== b && "B2T" !== b || (p.pageClipRect = null), u && (p.columnLine = {
                                                    shouldRender: d > 0,
                                                    leftOffset: y
                                                }), p.pageClipRect && g.renderInfo && g.renderInfo.pageClipRect)(g.renderInfo.pageClipRect.top != p.pageClipRect.top || g.renderInfo.pageClipRect.bottom != p.pageClipRect.bottom || g.renderInfo.pageClipRect.left != p.pageClipRect.left || g.renderInfo.pageClipRect.right != p.pageClipRect.right) && (Ta(g.renderInfo.svgNode), g.cleanRenderInfo())
                                        }
                                        var w = g.section.getLineNumbering();
                                        if (w && 0 !== w.step) f ? v > 0 && g.section !== n[v - 1].section && w.restart === Kr.c && (f.count = Math.max(1, w.start + 1)) : f = {
                                            count: Math.max(1, w.restart === Kr.b ? w.start + 1 : this.calcLineNumberingStart(v, g.section))
                                        }, p || (p = {}), p.lineNumbering = i()({}, w), p.lineNumberingCount = f, 0 === v && w.restart !== Kr.b && (this.layout.startLineNumbering = f.count), g.section.getColumnsBidi() && (p.isRTL = !0), h > 1 && (p.isMulCol = !0);
                                        else f = null, 0 === v && delete this.layout.startLineNumbering, p || (p = {}), p.cleanLineNumbering = !0;
                                        e.reset(this.canvas, s, this.data), e.render(g, !1, this.typoContext, p)
                                    }
                                }
                                if (f ? this.layout.nextLineNumbering = f.count : delete this.layout.nextLineNumbering, !o) {
                                    var x = r.commitVaildNodesToCurrentChild(s, !1, Object(oi.d)("mainpages", r.currentNode, Ia).index);
                                    x && (a.mainpages = x)
                                }
                                if (!l) {
                                    var k = r.commitVaildNodesToCurrentChild(c, !1, Object(oi.d)("footEndNotes", r.currentNode, Ia).index);
                                    a.footEndNotes = k
                                }
                            }
                            this.data.selection.selContext.isInHeaderFooter && this.ctx.restoreAlpha()
                        }
                    }, {
                        key: "calcLineNumberingStart",
                        value: function(e, t) {
                            var n = t.getLineNumbering();
                            if (e > 0 || 0 === this.layout.layout_index) return n.start + 1;
                            var r = this.data.typoinfo.getLayoutPageCache(this.layout.layout_index - 1),
                                i = r.mainpages && r.mainpages[r.mainpages.length - 1];
                            return i && (i.section === t || i.section.getLineNumbering() && n.restart === Kr.a) ? (void 0 === r.nextLineNumbering && ai.updateLineNumbering(this.layout.layout_index - 1, this.data.typoinfo), r.nextLineNumbering || n.start + 1) : n.start + 1
                        }
                    }, {
                        key: "_renderShapesForSVG",
                        value: function(e, t, n) {
                            var r = this,
                                i = this._getSvgShapeRender(),
                                a = function(e) {
                                    var a = void 0,
                                        o = void 0;
                                    t ? (o = r.canvas.hfCtx, (a = r.layout.decorativePage.renderInfo.layers) || (r.layout.decorativePage.renderInfo.layers = a = [])) : (o = r.canvas.context, (a = r.layout.renderInfo.layers) || (r.layout.renderInfo.layers = a = []));
                                    var s = a[n],
                                        l = o.createCtxFragment(n, {}, s);
                                    i.renderShapes(e, l), s || (a[n] = o.commitVaildNodesToCurrentChild(l, !1, Object(oi.d)(n, o.currentNode, Ia).index))
                                };
                            if (window.APP.typoMode === Rr.a.MODE_PAGINATION) {
                                var o = [],
                                    s = [];
                                e.forEach((function(e) {
                                    e.isInk ? o.push(e) : s.push(e)
                                })), s.length > 0 && a(s);
                                var l = this._getSvgInkRender();
                                l && o.forEach((function(e) {
                                    var t = e.isBehindText ? r.canvas.context : r.canvas.inkCtx;
                                    l.renderInkShape(e, t)
                                }))
                            } else a(e)
                        }
                    }, {
                        key: "_renderTextFramesForSVG",
                        value: function(e, t) {
                            var n = "textframes",
                                r = void 0,
                                i = void 0;
                            t ? (i = this.canvas.hfCtx, (r = this.layout.decorativePage.renderInfo.layers) || (this.layout.decorativePage.renderInfo.layers = r = [])) : (i = this.canvas.context, (r = this.layout.renderInfo.layers) || (this.layout.renderInfo.layers = r = []));
                            var a = r[n],
                                o = i.createCtxFragment(n, {}, a);
                            this._getSvgShapeRender().renderTextFrames(e, o), a || (r[n] = o.currentNode, i.commitVaildNodesToCurrentChild(o, !1, Object(oi.d)(n, i.currentNode, Ia).index))
                        }
                    }, {
                        key: "_renderActiveTextboxShapeForSVG",
                        value: function() {
                            var e = this,
                                t = this._getSvgShapeRender(),
                                n = "active-textbox",
                                r = void 0,
                                i = void 0,
                                a = void 0,
                                o = void 0;
                            t.renderActiveTextboxShapesForSVG((function(t) {
                                return t ? (i = e.canvas.hfCtx, (r = e.layout.decorativePage.renderInfo.layers) || (e.layout.decorativePage.renderInfo.layers = r = [])) : (i = e.canvas.context, (r = e.layout.renderInfo.layers) || (e.layout.renderInfo.layers = r = [])), a = r[n], {
                                    ctx: o = i.createCtxFragment(n, {}, a),
                                    renderLayers: a
                                }
                            }), (function() {
                                r[n] = o.currentNode, i.commitVaildNodesToCurrentChild(o, !1, Object(oi.d)(n, i.currentNode, Ia).index)
                            }))
                        }
                    }, {
                        key: "_renderClipImage",
                        value: function() {
                            var e = this,
                                t = this.data.selection.activeShape,
                                n = !1;
                            if (t && Object(Pa.a)(t.viewPage) === this.layout) {
                                var r = window.APP.editor.picture.getClipInfo(t.id);
                                if (r) {
                                    var i = this._getSvgShapeRender(),
                                        a = "clip-image",
                                        o = void 0,
                                        s = void 0,
                                        l = void 0,
                                        c = void 0;
                                    i.renderClipImageForSVG(t, r, (function(t) {
                                        return t ? (s = e.canvas.hfCtx, (o = e.layout.decorativePage.renderInfo.layers) || (e.layout.decorativePage.renderInfo.layers = o = [])) : (s = e.canvas.context, (o = e.layout.renderInfo.layers) || (e.layout.renderInfo.layers = o = [])), l = o[a], {
                                            ctx: c = s.createCtxFragment(a, {}, l),
                                            renderLayers: l
                                        }
                                    }), (function() {
                                        o[a] = c.currentNode, s.commitVaildNodesToCurrentChild(c, !1, Object(oi.d)(a, s.currentNode, Ia).index)
                                    })), n = !0
                                }
                            }
                            n ? this.canvas.hasRenderCilpImage = !0 : delete this.canvas.hasRenderCilpImage
                        }
                    }, {
                        key: "_renderEmbedsForSVG",
                        value: function() {
                            this._getSvgShapeRender().detectAndRenderEmbeds()
                        }
                    }, {
                        key: "_getSvgShapeRender",
                        value: function() {
                            this.docShapeRender || (this.docShapeRender = new Yi(this.canvas, {
                                data: this.data,
                                typoContext: this.typoContext,
                                layout: this.layout,
                                shapesParent: this.layout
                            }));
                            var e = this.data.selection.selContext.shapeIdxPathOfTextbox;
                            return this.docShapeRender.shapeIdxPathOfTextbox = e, this.docShapeRender
                        }
                    }, {
                        key: "_getSvgInkRender",
                        value: function() {
                            return this.docInkRender || (this.docInkRender = new va.a(this.canvas.inkCtx)), this.docInkRender
                        }
                    }, {
                        key: "renderWatermark",
                        value: function() {
                            var e = window.APP.getWatermark();
                            e && !this.layout.renderInfo.hasRenderWaterMark && (new ia(this.canvas, e).render(), this.layout.renderInfo.hasRenderWaterMark = !0)
                        }
                    }, {
                        key: "renderUILControl",
                        value: function() {
                            var e = window.APP.workspace.getFormatContentManager();
                            if (!T.isMobile || !e.isMoving) {
                                var t = this.data.selection,
                                    n = t.activeCtrls,
                                    r = void 0 === n ? [] : n,
                                    i = t.activeDateCtrls,
                                    a = da(r, void 0 === i ? [] : i).filter((function(e) {
                                        return !(e.ctrl && e.ctrl.hidden)
                                    })),
                                    o = this.layout.layout_index;
                                new ua(this.canvas, this.canvas.uilcontrolCtx, {
                                    data: this.data,
                                    layoutIndex: o
                                }).render(a)
                            }
                        }
                    }, {
                        key: "_prepareLayers",
                        value: function(e, t) {
                            var n = this;
                            if (e.renderInfo) {
                                var r = e.renderInfo.removed;
                                r && r.forEach((function(e) {
                                    e && e.svgNode && Ta(e.svgNode)
                                })), e.childLayers && e.childLayers.forEach((function(e) {
                                    if (n._prepareLayers(e, t), e.parent.layoutType === pr.c.Cell) {
                                        var r = e.parent.parent;
                                        if (r.renderInfo && r.renderInfo.moved) {
                                            var i = e.topCards,
                                                a = e.textframes;
                                            i && i.forEach((function(e) {
                                                e.renderInfo && (e.renderInfo.moved = !0)
                                            })), a && a.forEach((function(e) {
                                                e.renderInfo && (e.renderInfo.moved = !0)
                                            }))
                                        }
                                    }
                                })), delete e.renderInfo.removed
                            } else e.renderInfo = {};
                            var i = [],
                                a = function e(t) {
                                    if (t.isGroup) {
                                        var n = !1;
                                        return t.childShapes.some((function(t) {
                                            if (e(t)) return n = !0, !0
                                        })), n
                                    }
                                    return t.textbox_page && t.textbox_page.renderInfo && t.textbox_page.renderInfo.expired
                                };
                            e.embedShapes && e.embedShapes.forEach((function(e) {
                                if (e.renderInfo)
                                    if (Na(e)) {
                                        Ta(e.renderInfo.svgNode);
                                        var t = e.renderInfo.line,
                                            r = t && t.renderInfo;
                                        r && (r.expired = !0), e.cleanRenderInfo()
                                    } else if (e.renderInfo.moved) {
                                    var o = he.calcShapePos(e, e.renderInfo.line),
                                        s = o.x,
                                        l = o.y;
                                    e.renderInfo.svgNode.setAttribute("transform", "translate(" + s + ", " + l + ")"), n.canvas.webshapeDraw && n.canvas.webshapeDraw.updateWebshape(e.id), e.renderInfo.line.parent.layoutType === pr.c.MainPage && n.canvas.mediaShapeBase && n.canvas.mediaShapeBase.updateMediaShape(e.id, {
                                        x: s,
                                        y: l
                                    }), delete e.renderInfo.moved
                                } else a(e) && i.push(e)
                            }));
                            var o = this.layout.embed_shape_map;
                            (o && Object.keys(o).forEach((function(e) {
                                var t = o[e];
                                if (t.renderInfo)
                                    if (Na(t)) {
                                        Ta(t.renderInfo.svgNode);
                                        var r = t.renderInfo.line,
                                            s = r && r.renderInfo;
                                        s && (s.expired = !0), t.cleanRenderInfo()
                                    } else if (t.renderInfo.moved) {
                                    var l = he.calcShapePos(t, t.renderInfo.line),
                                        c = l.x,
                                        d = l.y;
                                    t.renderInfo.svgNode.setAttribute("transform", "translate(" + c + ", " + d + ")"), n.canvas.webshapeDraw && n.canvas.webshapeDraw.updateWebshape(t.id), t.renderInfo.line.parent.layoutType === pr.c.MainPage && n.canvas.mediaShapeBase && n.canvas.mediaShapeBase.updateMediaShape(t.id, {
                                        x: c,
                                        y: d
                                    }), delete t.renderInfo.moved
                                } else a(t) && i.push(t)
                            })), i.length) && this._getSvgShapeRender().renderEmbedTextBoxs(i, t);
                            var s = window.APP.data.selection.selShapes;
                            if (s && 1 === s.length) {
                                var l = s[0],
                                    c = l.topShape;
                                if (c.renderInfo && c.renderInfo.needRerender && l.renderInfo.textboxOuterSvg && l.hasEnterTextbox()) {
                                    var d = l.renderInfo.textboxOuterSvg.parentNode;
                                    Ta(d), delete l.renderInfo.textboxOuterSvg
                                }
                            }
                        }
                    }, {
                        key: "_calcLayoutBorder",
                        value: function() {
                            var e = this.layout.range;
                            if (!e) return null;
                            var t = window.APP.data.doc.sections.getSection(e.pos);
                            if (!t) return null;
                            var n = this.layout.isSecFirstPage,
                                r = t.getBorderApplyTo();
                            if (n && _a.a.BorderApplyTo_OtherPage === r || !n && _a.a.BorderApplyTo_FirstPage === r) return null;
                            var i = t.getBorderPageDepth(),
                                a = {},
                                o = !1;
                            if (Ra.forEach((function(e) {
                                    var n = t.getBorder(e);
                                    if (n) {
                                        var r = function(e, t) {
                                            if (e) {
                                                var n = void 0,
                                                    r = void 0,
                                                    i = void 0,
                                                    a = void 0;
                                                if (e.styleType === _a.c.BorderStyleType_LineStyle) n = e.style, r = Object(Y.j)(e.lineWidth);
                                                else {
                                                    if (e.styleType !== _a.c.BorderStyleType_LineArtStyle) return null;
                                                    i = e.artStyle, a = e.artLineWidth
                                                }
                                                var o = new lt.c(e.color);
                                                return {
                                                    lineStyle: n,
                                                    width: r,
                                                    color: t ? lt.c.darkenRGB(o.color) : o.color,
                                                    artLineStyle: i,
                                                    artLineWidth: a,
                                                    margin: Object(Y.j)(e.margin)
                                                }
                                            }
                                            return null
                                        }(n, i);
                                        r && (a[e] = r, o = !0)
                                    }
                                })), !o) return null;
                            var s = 0,
                                l = 0,
                                c = 0,
                                d = 0,
                                h = t.getBorderDistanceFrom();
                            if (h === _a.b.BorderMeasureFrom_PageEdge) {
                                var u = this.layout.outer_rect,
                                    f = a[Ca.c];
                                f && (f.lineStyle || f.artLineStyle) && (c += f.margin || 0), d = u.width;
                                var v = a[Ca.d];
                                v && (v.lineStyle || v.artLineStyle) && (d -= v.margin || 0);
                                var g = a[Ca.e];
                                g && (g.lineStyle || g.artLineStyle) && (s += g.margin || 0), l = u.height;
                                var p = a[Ca.a];
                                p && (p.lineStyle || p.artLineStyle) && (l -= p.margin || 0)
                            } else {
                                var m = this.layout.inner_rect;
                                c = m.left;
                                var y = a[Ca.c];
                                y && (y.lineStyle || y.artLineStyle) && (c -= y.margin || 0), d = m.right;
                                var b = a[Ca.d];
                                b && (b.lineStyle || b.artLineStyle) && (d += b.margin || 0), s = m.top;
                                var w = a[Ca.e];
                                w && (w.lineStyle || w.artLineStyle) && (s -= w.margin || 0), l = m.bottom;
                                var x = a[Ca.a];
                                x && (x.lineStyle || x.artLineStyle) && (l += x.margin || 0)
                            }
                            var k = _.a.initByRawRect({
                                left: c,
                                top: s,
                                right: d,
                                bottom: l
                            });
                            return {
                                borderDatas: a,
                                borderRect: k,
                                distanceFromPage: h === _a.b.BorderMeasureFrom_PageEdge
                            }
                        }
                    }, {
                        key: "_renderLayoutBorder",
                        value: function(e) {
                            var t = e.borderDatas,
                                n = e.borderRect;
                            if (t && n && 0 !== n.height && 0 !== n.width) {
                                var r = this.canvas.context,
                                    i = this.layout.renderInfo.layers;
                                i || (this.layout.renderInfo.layers = i = []);
                                var a = "layout-border",
                                    o = i[a],
                                    s = r.createCtxFragment(a, {}, o),
                                    l = [],
                                    c = [],
                                    d = [n.left, n.right],
                                    h = [n.top, n.bottom],
                                    u = !1;
                                if (Ra.forEach((function(e) {
                                        var n = t[e],
                                            r = {
                                                lineStyle: st.l,
                                                color: "#ffffff",
                                                width: 0
                                            };
                                        n && n.lineStyle ? (r.lineStyle = zn(n.lineStyle), r.color = n.color, r.width = 15 * n.width) : n && n.artLineStyle && (u = !0);
                                        var i = dn(r.lineStyle, r.width);
                                        e == Ca.e ? (h[0] = h[0] - Object(Y.j)(i.nTotalWidth), c.push(r)) : e == Ca.a ? c.push(r) : e == Ca.c ? (d[0] = d[0] - Object(Y.j)(i.nTotalWidth) / 2, l.push(r)) : e == Ca.d && (d[1] = d[1] + Object(Y.j)(i.nTotalWidth) / 2, l.push(r))
                                    })), !u) {
                                    var f = jn({
                                        nRowCount: 1,
                                        nCloCount: 1,
                                        vertLines: l,
                                        horzLines: c,
                                        xPos: d,
                                        yPos: h
                                    });
                                    Wn(this.canvas, s, f)
                                }
                                if (!o) {
                                    var v = r.commitVaildNodesToCurrentChild(s, !1, Object(oi.d)(a, r.currentNode, Ia).index);
                                    v && (i[a] = v)
                                }
                            }
                        }
                    }, {
                        key: "renderUILCatalog",
                        value: function() {
                            if (!window.APP.workspace.renderUILCatalog({
                                    canvas: this.canvas,
                                    ctx: this.canvas.uilcatalogCtx,
                                    data: this.data,
                                    layoutIndex: this.layout.layout_index
                                })) {
                                var e = this.data.selection.activeCatalogs,
                                    t = this.layout.layout_index;
                                new fa(this.canvas, this.canvas.uilcatalogCtx, {
                                    data: this.data,
                                    layoutIndex: t
                                }).render(e)
                            }
                        }
                    }, {
                        key: "_renderBackgroundShape",
                        value: function(e) {
                            var t = "background";
                            if (!this.layout.renderInfo[t]) {
                                var n = this.canvas.background,
                                    r = n.createCtxFragment("", {});
                                this._getSvgShapeRender().renderShapes([e], n), this.layout.renderInfo[t] = n.commitVaildNodesToCurrentChild(r, !1, 0)
                            }
                        }
                    }]), t
                }(p),
                La = function() {
                    function e(t) {
                        o()(this, e), this.data = t, this._lineRenderInfosMap = new Map
                    }
                    return l()(e, [{
                        key: "updateActive",
                        value: function() {
                            this.shapeRevisions && this.shapeRevisions.length && de.update(this.shapeRevisions, this.data), this.paraRevisions && this.paraRevisions.length && zr.updateParaRevision(this.paraRevisions, this.data), this.chpxRevisions && this.chpxRevisions.length && zr.updateChpxRevision(this.chpxRevisions, this.data), this.revisionTexts && this.revisionTexts.length && zr.updateTextColor(this.revisionTexts, this.data), this.revisionUnderline && this.revisionUnderline.length && ae.updateRevision(this.revisionUnderline), this.revisionStrikekthroughs && this.revisionStrikekthroughs.length && H.updateRevisionStrikethrough(this.revisionStrikekthroughs)
                        }
                    }, {
                        key: "clean",
                        value: function() {
                            this.shapeRevisions && (this.shapeRevisions = null), this.paraRevisions && (this.paraRevisions = null), this.chpxRevisions && (this.chpxRevisions = null), this.revisionUnderline && (this.revisionUnderline = null), this.revisionStrikekthroughs && (this.revisionStrikekthroughs = null), this.revisionTexts && (this.revisionTexts = null)
                        }
                    }, {
                        key: "onRemoveLineRenderInfos",
                        value: function(e) {
                            var t = this;
                            if (e && 0 !== e.length) {
                                var n = function(e, t) {
                                    e && e.length && e.forEach((function(e) {
                                        var n = t.indexOf(e);
                                        n >= 0 && t.splice(n, 1)
                                    }))
                                };
                                e.forEach((function(e) {
                                    if (t._lineRenderInfosMap.has(e)) {
                                        var r = t._lineRenderInfosMap.get(e),
                                            i = r.para,
                                            a = r.chpx,
                                            o = r.underline,
                                            s = r.strikethrough,
                                            l = r.text;
                                        n(i, t.paraRevisions), n(a, t.chpxRevisions), n(o, t.revisionUnderline), n(s, t.revisionStrikekthroughs), n(l, t.revisionTexts), t._lineRenderInfosMap.delete(e)
                                    }
                                }))
                            }
                        }
                    }, {
                        key: "setShapeRevision",
                        value: function(e, t) {
                            this.shapeRevisions || (this.shapeRevisions = []), this.shapeRevisions.push({
                                shapeInfo: e,
                                svgNode: t
                            })
                        }
                    }, {
                        key: "_getMapItem",
                        value: function(e) {
                            var t = void 0;
                            return this._lineRenderInfosMap.has(e) ? t = this._lineRenderInfosMap.get(e) : (t = {}, this._lineRenderInfosMap.set(e, t)), t
                        }
                    }, {
                        key: "setPapxRevision",
                        value: function(e, t, n, r) {
                            this.paraRevisions || (this.paraRevisions = []);
                            var i = {
                                linebase: e,
                                activeSvgGroup: t,
                                unActiveSvgGroup: n
                            };
                            this.paraRevisions.push(i);
                            var a = this._getMapItem(r);
                            a.para || (a.para = []), a.para.push(i)
                        }
                    }, {
                        key: "setChpxRevision",
                        value: function(e, t, n, r, i) {
                            this.chpxRevisions || (this.chpxRevisions = []);
                            var a = {
                                linebase: e,
                                left: t,
                                top: n,
                                svgNode: r
                            };
                            this.chpxRevisions.push(a);
                            var o = this._getMapItem(i);
                            o.chpx || (o.chpx = []), o.chpx.push(a)
                        }
                    }, {
                        key: "setRevisionUnderline",
                        value: function(e, t, n, r, i) {
                            this.revisionUnderline || (this.revisionUnderline = []);
                            var a = {
                                item: e,
                                normalSvg: t,
                                revisionSvg: n,
                                linebase: r
                            };
                            this.revisionUnderline.push(a);
                            var o = this._getMapItem(i);
                            o.underline || (o.underline = []), o.underline.push(a)
                        }
                    }, {
                        key: "setRevisionStrikethrough",
                        value: function(e, t, n, r) {
                            this.revisionStrikekthroughs || (this.revisionStrikekthroughs = []);
                            var i = {
                                item: e,
                                svgNode: t,
                                linebase: n
                            };
                            this.revisionStrikekthroughs.push(i);
                            var a = this._getMapItem(r);
                            a.strikethrough || (a.strikethrough = []), a.strikethrough.push(i)
                        }
                    }, {
                        key: "setRevisionText",
                        value: function(e, t, n, r, i, a) {
                            this.revisionTexts || (this.revisionTexts = []);
                            var o = {
                                textline: e,
                                glyphGroupInfo: t,
                                normalColor: n,
                                revisionColor: r,
                                svgNode: i
                            };
                            this.revisionTexts.push(o);
                            var s = this._getMapItem(a);
                            s.text || (s.text = []), s.text.push(o)
                        }
                    }]), e
                }(),
                Oa = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, [{
                        key: "onRemoveLineRenderInfos",
                        value: function(e) {
                            var t = this;
                            if (e && e.length && this.lineRenderInfoMap) {
                                var n = !1;
                                this.lineRenderInfoMap.forEach((function(r, i) {
                                    var a = r.comment,
                                        o = r.card,
                                        s = r.underline,
                                        l = r.commentSelected;
                                    e.includes(i) && (a && a.length && a.forEach((function(e) {
                                        var n = e.commentId,
                                            r = e.textpage,
                                            i = t.getComment(r, n);
                                        i && t.deleteComment(r, n, i.svgNode)
                                    })), o && o.length && o.forEach((function(e) {
                                        var n = e.commentId,
                                            r = e.textpage,
                                            i = t.getCommentCard(r, n);
                                        i && t.deleteCommentCard(r, n, i.svgNode)
                                    })), s && s.length && s.forEach((function(e) {
                                        var n = e.commentId,
                                            r = e.textpage,
                                            i = t.getCommentUnderline(r, n);
                                        i && t.deleteCommentUnderline(r, n, i.svgNode)
                                    })), l && l.length && l.forEach((function(e) {
                                        var n = e.commentId,
                                            r = e.textpage,
                                            i = t.getCommentSelected(r, n);
                                        i && t.deleteCommentSelected(r, n, i.svgNode)
                                    })), n = !0, t.lineRenderInfoMap.delete(i))
                                })), n && this.lineRenderInfoMap.forEach((function(e, n) {
                                    var r = e.comment,
                                        i = e.card,
                                        a = e.underline,
                                        o = e.commentSelected;
                                    if (r && r.length)
                                        for (var s = r.length - 1; s >= 0; --s) {
                                            var l = r[s],
                                                c = l.commentId,
                                                d = l.textpage;
                                            t.getComment(d, c) || r.splice(s, 1)
                                        }
                                    if (i && i.length)
                                        for (var h = i.length - 1; h >= 0; --h) {
                                            var u = i[h],
                                                f = u.commentId,
                                                v = u.textpage;
                                            t.getCommentCard(v, f) || i.splice(h, 1)
                                        }
                                    if (a && a.length)
                                        for (var g = a.length - 1; g >= 0; --g) {
                                            var p = a[g],
                                                m = p.commentId,
                                                y = p.textpage;
                                            t.getCommentUnderline(y, m) || a.splice(g, 1)
                                        }
                                    if (o && o.length)
                                        for (var b = o.length - 1; b >= 0; --b) {
                                            var w = o[b],
                                                x = w.commentId,
                                                k = w.textpage;
                                            t.getCommentSelected(k, x) || o.splice(b, 1)
                                        }
                                }))
                            }
                        }
                    }, {
                        key: "setComment",
                        value: function(e, t, n, r, i) {
                            this.comments || (this.comments = {}), this.comments[t] || (this.comments[t] = new Map), this.comments[t].set(e, {
                                svgNode: n,
                                color: r
                            }), this._setLineRenderInfos(e, t, i, "comment")
                        }
                    }, {
                        key: "setCommentCard",
                        value: function(e, t, n, r, i) {
                            this.commentCards || (this.commentCards = {}), this.commentCards[t] || (this.commentCards[t] = new Map), this.commentCards[t].set(e, {
                                svgNode: n,
                                color: r
                            }), this._setLineRenderInfos(e, t, i, "card")
                        }
                    }, {
                        key: "setCommentUnderline",
                        value: function(e, t, n, r, i) {
                            this.commentsUnderline || (this.commentsUnderline = {}), this.commentsUnderline[t] || (this.commentsUnderline[t] = new Map), this.commentsUnderline[t].set(e, {
                                svgNode: n,
                                color: r
                            }), this._setLineRenderInfos(e, t, i, "underline")
                        }
                    }, {
                        key: "setCommentSelected",
                        value: function(e, t, n, r, i) {
                            this.commentSelected || (this.commentSelected = {}), this.commentSelected[t] || (this.commentSelected[t] = new Map), this.commentSelected[t].set(e, {
                                svgNode: n,
                                color: r
                            }), this._setLineRenderInfos(e, t, i, "commentSelected")
                        }
                    }, {
                        key: "_setLineRenderInfos",
                        value: function(e, t, n, r) {
                            var i = this;
                            this.lineRenderInfoMap || (this.lineRenderInfoMap = new Map), n.forEach((function(n) {
                                var a = void 0;
                                i.lineRenderInfoMap.has(n) ? a = i.lineRenderInfoMap.get(n) : (a = {}, i.lineRenderInfoMap.set(n, a)), a[r] || (a[r] = []), a[r].push({
                                    commentId: t,
                                    textpage: e
                                })
                            }))
                        }
                    }, {
                        key: "getComment",
                        value: function(e, t) {
                            return this.comments && this.comments[t] ? this.comments[t].get(e) : null
                        }
                    }, {
                        key: "getCommentCard",
                        value: function(e, t) {
                            return this.commentCards && this.commentCards[t] ? this.commentCards[t].get(e) : null
                        }
                    }, {
                        key: "getCommentUnderline",
                        value: function(e, t) {
                            return this.commentsUnderline && this.commentsUnderline[t] ? this.commentsUnderline[t].get(e) : null
                        }
                    }, {
                        key: "getCommentSelected",
                        value: function(e, t) {
                            return this.commentSelected && this.commentSelected[t] ? this.commentSelected[t].get(e) : null
                        }
                    }, {
                        key: "deleteComment",
                        value: function(e, t, n) {
                            try {
                                n.parentNode.removeChild(n)
                            } catch (e) {}
                            this.comments && this.comments[t] && this.comments[t].delete(e)
                        }
                    }, {
                        key: "deleteCommentCard",
                        value: function(e, t, n) {
                            try {
                                n.parentNode.removeChild(n)
                            } catch (e) {}
                            this.commentCards && this.commentCards[t] && this.commentCards[t].delete(e)
                        }
                    }, {
                        key: "deleteCommentUnderline",
                        value: function(e, t, n) {
                            try {
                                n.parentNode.removeChild(n)
                            } catch (e) {}
                            this.commentsUnderline && this.commentsUnderline[t] && this.commentsUnderline[t].delete(e)
                        }
                    }, {
                        key: "deleteCommentSelected",
                        value: function(e, t, n) {
                            try {
                                n.parentNode.removeChild(n)
                            } catch (e) {}
                            this.commentSelected && this.commentSelected[t] && this.commentSelected[t].delete(e)
                        }
                    }, {
                        key: "clearComments",
                        value: function() {
                            if (this.comments) {
                                var e = this.comments;
                                Object.keys(e).forEach((function(t) {
                                    e[t].forEach((function(e) {
                                        var t = e.svgNode;
                                        t.parentNode.removeChild(t)
                                    }))
                                }))
                            }
                            if (this.comments = null, this.commentCards) {
                                var t = this.commentCards;
                                Object.keys(t).forEach((function(e) {
                                    t[e].forEach((function(e) {
                                        var t = e.svgNode;
                                        t.parentNode && t.parentNode.removeChild(t)
                                    }))
                                }))
                            }
                            this.commentCards = null
                        }
                    }, {
                        key: "clearCommentsUnderline",
                        value: function() {
                            if (this.commentsUnderline) {
                                var e = this.commentsUnderline;
                                Object.keys(e).forEach((function(t) {
                                    e[t].forEach((function(e) {
                                        var t = e.svgNode;
                                        t.parentNode && t.parentNode.removeChild(t)
                                    }))
                                }))
                            }
                            if (this.commentsUnderline = null, this.commentSelected) {
                                var t = this.commentSelected;
                                Object.keys(t).forEach((function(e) {
                                    t[e].forEach((function(e) {
                                        var t = e.svgNode;
                                        t.parentNode && t.parentNode.removeChild(t)
                                    }))
                                }))
                            }
                            this.commentSelected = null
                        }
                    }]), e
                }(),
                Aa = function() {
                    function e() {
                        o()(this, e), this.spellCheckMark2TextPages = new Map, this.spellCheck = {}, this._handleRemoveWrongRanges = this._handleRemoveWrongRanges.bind(this), this._handleRemoveProgressRanges = this._handleRemoveProgressRanges.bind(this), this._handleSpellCheckClose = this._handleSpellCheckClose.bind(this), this._bindEvents()
                    }
                    return l()(e, [{
                        key: "_bindEvents",
                        value: function() {
                            window.addEventListener(Yr.a.spellCheck.REMOVE_WRONG_RANGES, this._handleRemoveWrongRanges), window.addEventListener(Yr.a.spellCheck.BEFORE_REMOVE_PROGRESS_RANGES, this._handleRemoveProgressRanges), window.addEventListener(Yr.a.spellCheck.CLOSE, this._handleSpellCheckClose)
                        }
                    }, {
                        key: "_unBindEvents",
                        value: function() {
                            window.removeEventListener(Yr.a.spellCheck.REMOVE_WRONG_RANGES, this._handleRemoveWrongRanges), window.removeEventListener(Yr.a.spellCheck.BEFORE_REMOVE_PROGRESS_RANGES, this._handleRemoveProgressRanges), window.removeEventListener(Yr.a.spellCheck.CLOSE, this._handleSpellCheckClose)
                        }
                    }, {
                        key: "unLoadResouce",
                        value: function() {
                            this._unBindEvents(), this.clear()
                        }
                    }, {
                        key: "_handleRemoveMarkRangesCommon",
                        value: function(e) {
                            var t = this,
                                n = e.detail,
                                r = this.spellCheckMark2TextPages.get(n);
                            r && (r.forEach((function(e) {
                                t.deleteSpellCheckSvgNodes(e, n)
                            })), r.length <= 0 && this.spellCheckMark2TextPages.delete(n))
                        }
                    }, {
                        key: "_handleRemoveWrongRanges",
                        value: function(e) {
                            return this._handleRemoveMarkRangesCommon(e)
                        }
                    }, {
                        key: "_handleRemoveProgressRanges",
                        value: function(e) {
                            return this._handleRemoveMarkRangesCommon(e)
                        }
                    }, {
                        key: "_handleSpellCheckClose",
                        value: function() {
                            this.clear()
                        }
                    }, {
                        key: "onRemoveLineRenderInfos",
                        value: function(e) {
                            var t = this;
                            if (e && e.length && this.lineRenderInfoMap) {
                                var n = !1;
                                this.lineRenderInfoMap.forEach((function(r, i) {
                                    e.includes(i) && (r && r.length && r.forEach((function(e) {
                                        var n = e.spellMark,
                                            r = e.textpage;
                                        t.deleteSpellCheckSvgNodes(r, n)
                                    })), t.lineRenderInfoMap.delete(i), n = !0)
                                })), n && this.lineRenderInfoMap.forEach((function(e, n) {
                                    if (e && e.length)
                                        for (var r = e.length - 1; r >= 0; --r) {
                                            var i = e[r],
                                                a = i.spellMark,
                                                o = i.textpage;
                                            t.loadSpellCheckSvgNodes(o, a) || e.splice(r, 1)
                                        }
                                }))
                            }
                        }
                    }, {
                        key: "storeSpellCheckSvgNodes",
                        value: function(e, t, n, r) {
                            var i = this;
                            this.spellCheck[e] || (this.spellCheck[e] = new Map), this.spellCheck[e].set(t, n);
                            var a = this.spellCheckMark2TextPages.get(t);
                            a || (a = [], this.spellCheckMark2TextPages.set(t, a)), a.push(e), this.lineRenderInfoMap || (this.lineRenderInfoMap = new Map), r.forEach((function(n) {
                                var r = void 0;
                                i.lineRenderInfoMap.has(n) ? r = i.lineRenderInfoMap.get(n) : (r = [], i.lineRenderInfoMap.set(n, r)), r.push({
                                    spellMark: t,
                                    textpage: e
                                })
                            }))
                        }
                    }, {
                        key: "loadSpellCheckSvgNodes",
                        value: function(e, t) {
                            if (this.spellCheck[e]) return this.spellCheck[e].get(t)
                        }
                    }, {
                        key: "checkSvgNodesExist",
                        value: function(e, t) {
                            return !!this.spellCheck[e] && this.spellCheck[e].has(t)
                        }
                    }, {
                        key: "deleteSpellCheckSvgNodes",
                        value: function(e, t) {
                            var n = this.loadSpellCheckSvgNodes(e, t);
                            if (n) {
                                n.forEach((function(e) {
                                    e.parentNode.removeChild(e)
                                })), this.spellCheck[e].delete(t);
                                var r = this.spellCheckMark2TextPages.get(t),
                                    i = -1;
                                r.some((function(t, n) {
                                    return i = n, t === e
                                })) && r.splice(i, 1)
                            }
                        }
                    }, {
                        key: "clear",
                        value: function() {
                            var e = this;
                            Object.keys(this.spellCheck).forEach((function(t) {
                                for (var n = e.spellCheck[t].values(), r = n.next(); !r.done;) {
                                    r.value.forEach((function(e) {
                                        e.parentNode.removeChild(e)
                                    })), r = n.next()
                                }
                                e.spellCheck[t].clear()
                            })), this.spellCheckMark2TextPages.clear()
                        }
                    }]), e
                }(),
                Ba = function(e, t, n) {
                    var r = I.b,
                        i = I.a,
                        a = void 0;
                    switch (e) {
                        case r:
                            t.taskListTodoUseId || (t.taskListTodoUseId = "taskListTodo", n.addDefString(C.a.todoImageSvgContent)), a = t.taskListTodoUseId;
                            break;
                        case i:
                            t.taskListDoneUseId || (t.taskListDoneUseId = "taskListDone", n.addDefString(C.a.doneImageSvgContent)), a = t.taskListDoneUseId
                    }
                    return a
                },
                Fa = new(function() {
                    function e() {
                        o()(this, e), this.init()
                    }
                    return l()(e, [{
                        key: "init",
                        value: function() {
                            var e = B.a.getZoom(),
                                t = e && e >= 1 ? 1 / e : 1;
                            this.tabImageSvgContent = "<g id='tabBody' transform='scale(" + t + ")'>\n                                    <g transform='translate(" + "-6, " + '-6)\'>\n                                        <path d="M3 6.00016H8.9701M7.39185 4.38867L8.99764 5.99446C9.00079 5.9976 9.00079 6.00271 8.99764 6.00585L7.39185 7.61169" stroke="#CCCCCC" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>\n                                    </g>\n                            </g>'
                        }
                    }]), e
                }()),
                Da = function(e, t) {
                    return e.tabUseId || (e.tabUseId = "tabBody", Fa.init(), t.addDefString(Fa.tabImageSvgContent)), e.tabUseId
                },
                ja = function(e, t, n) {
                    var r = or.b,
                        i = or.f,
                        a = or.e,
                        o = or.g,
                        s = or.d,
                        l = or.a,
                        c = or.c,
                        d = void 0,
                        h = void 0;
                    switch (e) {
                        case r:
                            d = P.svgInfo.circleBulletSvgContent, h = P.circleBulletSvgContent;
                            break;
                        case i:
                            d = P.svgInfo.squareBulletSvgContent, h = P.squareBulletSvgContent;
                            break;
                        case a:
                            d = P.svgInfo.rhombusBulletSvgContent, h = P.rhombusBulletSvgContent;
                            break;
                        case o:
                            d = P.svgInfo.xrhombusBulletSvgContent, h = P.xrhombusBulletSvgContent;
                            break;
                        case s:
                            d = P.svgInfo.head2RightBulletSvgContent, h = P.head2RightBulletSvgContent;
                            break;
                        case l:
                            d = P.svgInfo.checkbldBulletSvgContent, h = P.checkbldBulletSvgContent;
                            break;
                        case c:
                            d = P.svgInfo.cuspopenBulletSvgContent, h = P.cuspopenBulletSvgContent
                    }
                    return d && !t[d] && (t[d] = d, n.addDefString(h)), d
                },
                Wa = n("0e4f");
            var za = {},
                Ua = function(e, t, n) {
                    var r = Wa.a.getOfficeIconAndTypeByExt(e || "unknown"),
                        i = r.icon,
                        a = r.type,
                        o = "pub_cloud_icon_" + a;
                    if (!t[o]) {
                        var s = function(e, t) {
                            return '<svg id="' + e + '" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><image href=' + t + ' x="0" y="0" height="16" width="16"/></svg>'
                        }(o, i);
                        t[o] = o, n.addDefString(s), za[a] = o
                    }
                    return o
                },
                Ga = function(e, t) {
                    if (!e.__spellcheckPattern) {
                        e.__spellcheckPattern = {
                            pattern: t.createPathPattern(5, 5, "M 0 2.05 C 0.882 0, 1.617 0, 2.5 2.0588 \nS 4.117 4.117, 5.059 1.912", "transparent", $.J.naked_color.color),
                            renderHeight: 4.117
                        }, t.addDefNode(e.__spellcheckPattern.pattern)
                    }
                    return e.__spellcheckPattern
                },
                Ha = n("f04d");
            var Va, Xa = function(e, t, n) {
                    var r, i;
                    if (t.__watermarkPattern && (r = t.__watermarkPattern.info, i = e, !r && i || Object.keys(i).some((function(e) {
                            return i[e] !== r[e]
                        }))) && (n.__defs.removeChild(t.__watermarkPattern.pattern), t.__watermarkPattern = null), !t.__watermarkPattern) {
                        var a = Object(Ha.a)(e);
                        if (!a) return null;
                        n.__defs.appendChild(a.patternElement), t.__watermarkPattern = {
                            info: e,
                            pattern: a.patternElement,
                            patternId: a.patternId
                        }
                    }
                    return t.__watermarkPattern
                },
                qa = function(e, t) {
                    if (!e.__contentControlPattern) {
                        var n = t.createPathPattern(4, 4, "\n    M-1,1 l2,-2 \n    M0,4 l4,-4 \n    M3,5 l2,-2", "none", $.o.naked_color.color);
                        e.__contentControlPattern = {
                            pattern: n,
                            patternId: n.__root.getAttribute("id")
                        }, t.addDefNode(e.__contentControlPattern.pattern)
                    }
                    return e.__contentControlPattern
                },
                Ya = function(e, t) {
                    if (!e.__contentControlLimitAreaPattern) {
                        var n = t.createPathPattern(8, 8, "\n    M0,8 L8,0\n", "none", $.m.color, $.n);
                        e.__contentControlLimitAreaPattern = {
                            pattern: n,
                            patternId: n.__root.getAttribute("id")
                        }, t.addDefNode(e.__contentControlLimitAreaPattern.pattern)
                    }
                    return e.__contentControlLimitAreaPattern
                },
                Za = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, [{
                        key: "onRemoveLineRenderInfos",
                        value: function(e) {
                            var t = this;
                            if (e && e.length && this.lineRenderInfoMap) {
                                var n = !1;
                                this.lineRenderInfoMap.forEach((function(r, i) {
                                    e.includes(i) && (r && r.length && r.forEach((function(e) {
                                        var n = e.ctrlId,
                                            r = e.textpage,
                                            i = t.getControl(r, n);
                                        i && t.deleteCtrl(r, n, i.svgNode)
                                    })), n = !0, t.lineRenderInfoMap.delete(i))
                                })), n && this.lineRenderInfoMap.forEach((function(e, n) {
                                    if (e && e.length)
                                        for (var r = e.length - 1; r >= 0; --r) {
                                            var i = e[r],
                                                a = i.ctrlId,
                                                o = i.textpage;
                                            t.getControl(o, a) || e.splice(r, 1)
                                        }
                                }))
                            }
                        }
                    }, {
                        key: "setControl",
                        value: function(e, t, n, r) {
                            this.controls || (this.controls = {}), this.controls[t] || (this.controls[t] = new Map), this.controls[t].set(e, {
                                svgNode: n
                            }), this._setLineRenderInfos(e, t, r)
                        }
                    }, {
                        key: "_setLineRenderInfos",
                        value: function(e, t, n) {
                            var r = this;
                            this.lineRenderInfoMap || (this.lineRenderInfoMap = new Map), n.forEach((function(n) {
                                var i = void 0;
                                r.lineRenderInfoMap.has(n) ? i = r.lineRenderInfoMap.get(n) : (i = [], r.lineRenderInfoMap.set(n, i)), i.push({
                                    ctrlId: t,
                                    textpage: e
                                })
                            }))
                        }
                    }, {
                        key: "getControl",
                        value: function(e, t) {
                            return this.controls && this.controls[t] ? this.controls[t].get(e) : null
                        }
                    }, {
                        key: "deleteCtrl",
                        value: function(e, t, n) {
                            try {
                                n.parentNode.removeChild(n)
                            } catch (e) {}
                            this.controls && this.controls[t] && this.controls[t].delete(e)
                        }
                    }, {
                        key: "clearCtrls",
                        value: function() {
                            if (this.controls) {
                                var e = this.controls;
                                Object.keys(e).forEach((function(t) {
                                    e[t].forEach((function(e) {
                                        var t = e.svgNode;
                                        t.parentNode.removeChild(t)
                                    }))
                                }))
                            }
                            this.controls = null
                        }
                    }]), e
                }(),
                Qa = qr.activeRect,
                Ja = qr.unactiveRect,
                Ka = qr.activeBracket,
                $a = qr.unactiveBracket,
                eo = function() {
                    function e() {
                        o()(this, e), this._rects = {}, this._bracket = {}, this._lineRenderInfosMap = new Map
                    }
                    return l()(e, [{
                        key: "addRect",
                        value: function(e, t, n) {
                            var r = this._rects[e];
                            r ? r.push(t) : this._rects[e] = [t], this._lineRenderInfosMap.has(n) ? this._lineRenderInfosMap.get(n).rect.push({
                                name: e,
                                node: t
                            }) : this._lineRenderInfosMap.set(n, {
                                rect: [{
                                    name: e,
                                    node: t
                                }],
                                bracket: []
                            })
                        }
                    }, {
                        key: "addBracket",
                        value: function(e, t, n) {
                            var r = this._bracket[e];
                            r ? r.push(t) : this._bracket[e] = [t], this._lineRenderInfosMap.has(n) ? this._lineRenderInfosMap.get(n).bracket.push({
                                name: e,
                                node: t
                            }) : this._lineRenderInfosMap.set(n, {
                                rect: [],
                                bracket: [{
                                    name: e,
                                    node: t
                                }]
                            })
                        }
                    }, {
                        key: "onRemoveLineRenderInfos",
                        value: function(e) {
                            var t = this;
                            e && 0 !== e.length && e.forEach((function(e) {
                                if (t._lineRenderInfosMap.has(e)) {
                                    var n = t._lineRenderInfosMap.get(e),
                                        r = n.bracket,
                                        i = n.rect;
                                    r.forEach((function(e) {
                                        var n = e.name,
                                            r = e.node,
                                            i = t._bracket[n],
                                            a = i.indexOf(r);
                                        a >= 0 && (i.splice(a, 1), 0 === i.length && delete t._bracket[n])
                                    })), i.forEach((function(e) {
                                        var n = e.name,
                                            r = e.node,
                                            i = t._rects[n],
                                            a = i.indexOf(r);
                                        a >= 0 && (i.splice(a, 1), 0 === i.length && delete t._rects[n])
                                    })), t._lineRenderInfosMap.delete(e)
                                }
                            }))
                        }
                    }, {
                        key: "updateActive",
                        value: function() {
                            var e = this._rects,
                                t = this._bracket,
                                n = window.APP.data.selection.selContext.activeDocumentFieldNames,
                                r = n && n[0];
                            Object.keys(e).forEach((function(t) {
                                t != r && e[t].forEach((function(e) {
                                    Ja(e)
                                }))
                            })), Object.keys(t).forEach((function(e) {
                                e != r && t[e].forEach((function(e) {
                                    $a(e)
                                }))
                            })), r && e[r] && e[r].forEach((function(e) {
                                Qa(e)
                            })), r && t[r] && t[r].forEach((function(e) {
                                Ka(e)
                            }))
                        }
                    }]), e
                }(),
                to = n("bbaf"),
                no = n("4d3d"),
                ro = n("6235"),
                io = n("3944"),
                ao = n("e471"),
                oo = n("96bd"),
                so = new(function() {
                    function e() {}
                    return e.prototype.getTextureInfo = function(e) {
                        switch (e) {
                            case st.c:
                                return "Style20_";
                            default:
                                return ""
                        }
                    }, e.prototype.createDashDotStrokedTexture = function(e, t) {
                        var n = window.document.createElement("canvas");
                        n.width = t, n.height = t;
                        for (var r = n.getContext("2d"), i = r.createImageData(t, t), a = new Array(t), o = 0; o < a.length; o++) a[o] = new Array(t);
                        var s = [parseInt("0x" + e.slice(1, 3)), parseInt("0x" + e.slice(3, 5)), parseInt("0x" + e.slice(5, 7)), 255],
                            l = [255, 255, 255, 255];
                        for (o = 0; o < t; o++)
                            for (var c = 0; c < t; c++) a[o][c] = o + c == 1 || o + c == 3 || o + c == 4 || o + c == 5 || o + c == 6 || o + c == 7 || o + c == 9 || o + c == 11 || o + c == 12 || o + c == 13 || o + c == 14 ? s : l;
                        a = a.flat(3);
                        for (o = 0; o < i.data.length; o++) i.data[o] = a[o];
                        return r.putImageData(i, 0, 0), n
                    }, e.prototype.createTexture = function(e, t) {
                        var n = "string" == typeof e ? e : new lt.c(e).color,
                            r = this.getTextureInfo(t) + n,
                            i = null;
                        switch (t) {
                            case st.c:
                                i = this.createDashDotStrokedTexture(n, 8)
                        }
                        var a = Object(ro.e)({
                            namespaceURI: "http://www.w3.org/2000/svg",
                            type: "pattern",
                            id: r,
                            attributes: {
                                width: 8,
                                height: 8,
                                patternTransform: "rotate(0)",
                                patternUnits: "userSpaceOnUse"
                            }
                        });
                        if (i) {
                            var o = '<image x="0" y="0" width=8 height=8 preserveAspectRatio="none" xlink:href="'.concat(i.toDataURL(), '"></image>');
                            a.innerHTML = o
                        }
                        return {
                            id: r,
                            content: a
                        }
                    }, e
                }()),
                lo = function(e, t, n, r) {
                    var i = so.createTexture(t, e),
                        a = i.id,
                        o = i.content;
                    return a && !n.lineTextureId[a] && o && (n.lineTextureId[a] = a, r.addDefNode(o)), a
                },
                co = n("6e69"),
                ho = -2,
                uo = -1,
                fo = 0,
                vo = 1,
                go = 2,
                po = 3,
                mo = 4,
                yo = 5,
                bo = 6,
                wo = 7,
                xo = 8,
                ko = 9,
                So = 10,
                _o = 11,
                Co = 12,
                Po = 13,
                Io = 14,
                Ro = 15,
                Mo = 16,
                To = 17,
                No = 18,
                Eo = 19,
                Lo = 20,
                Oo = 21,
                Ao = 22,
                Bo = 23,
                Fo = 24,
                Do = 25,
                jo = 26,
                Wo = 27,
                zo = 28,
                Uo = 29,
                Go = 30,
                Ho = 31,
                Vo = 32,
                Xo = 33,
                qo = 34,
                Yo = 35,
                Zo = 36,
                Qo = 37,
                Jo = 38,
                Ko = 39,
                $o = 40,
                es = 41,
                ts = 42,
                ns = 43,
                rs = 44,
                is = 45,
                as = 46,
                os = 47,
                ss = 48,
                ls = 49,
                cs = 50,
                ds = 51,
                hs = 52,
                us = ((Va = {})[co.a.CLEAR] = uo, Va[co.a["100PER"]] = ho, Va[co.a.Horizontal] = fo, Va[co.a.Vertical] = vo, Va[co.a.ForwardDiagonal] = go, Va[co.a.BackwardDiagonal] = po, Va[co.a.Cross] = mo, Va[co.a.DiagonalCross] = yo, Va[co.a["5PER"]] = bo, Va[co.a["10PER"]] = wo, Va[co.a["20PER"]] = xo, Va[co.a["25Per"]] = ko, Va[co.a["30Per"]] = So, Va[co.a["40Per"]] = _o, Va[co.a["50Per"]] = Co, Va[co.a["60Per"]] = Po, Va[co.a["70Per"]] = Io, Va[co.a["75PER"]] = Ro, Va[co.a["80PER"]] = Mo, Va[co.a["90PER"]] = To, Va[co.a.LightForwardDiagonal] = No, Va[co.a.LightBackwardDiagonal] = Eo, Va[co.a.DarkForwardDiagonal] = Lo, Va[co.a.DarkBackwardDiagonal] = Oo, Va[co.a.WideForwardDiagonal] = Ao, Va[co.a.WideBackwardDiagonal] = Bo, Va[co.a.LightVertical] = Fo, Va[co.a.LightHorizontal] = Do, Va[co.a.NarrowVertical] = jo, Va[co.a.NarrowHorizontal] = Wo, Va[co.a.DarkVertical] = zo, Va[co.a.DarkHorizontal] = Uo, Va[co.a.DashedForwardDiagonal] = Go, Va[co.a.DashedBackwardDiagonal] = Ho, Va[co.a.DashedHorizontal] = Vo, Va[co.a.DashedVertical] = Xo, Va[co.a.SmallConfetti] = qo, Va[co.a.LargeConfetti] = Yo, Va[co.a.ZigZag] = Zo, Va[co.a.Wave] = Qo, Va[co.a.DiagonalBrick] = Jo, Va[co.a.HorizontalBrick] = Ko, Va[co.a.Weave] = $o, Va[co.a.Plaid] = es, Va[co.a.Divot] = ts, Va[co.a.DottedGrid] = ns, Va[co.a.DottedDiamond] = rs, Va[co.a.Shingle] = is, Va[co.a.Trellis] = as, Va[co.a.Sphere] = os, Va[co.a.SmallGrid] = ss, Va[co.a.SmallCheckerBoard] = ls, Va[co.a.LargeCheckerBoard] = cs, Va[co.a.OutlinedDiamond] = ds, Va[co.a.SolidDiamond] = hs, Va[co.a["12Pt5Per"]] = wo, Va[co.a["15Per"]] = wo, Va[co.a["35Per"]] = So, Va[co.a["37Pt5Per"]] = _o, Va[co.a["45Per"]] = _o, Va[co.a["55Per"]] = Co, Va[co.a["62Pt5Per"]] = Po, Va[co.a["65Per"]] = Po, Va[co.a["85Per"]] = Mo, Va[co.a["87Pt5Per"]] = Mo, Va[co.a["95Per"]] = To, Va);
            var fs = [
                [255, 255, 255, 255, 255, 255, 255, 0],
                [127, 127, 127, 127, 127, 127, 127, 127],
                [254, 253, 251, 247, 239, 223, 191, 127],
                [127, 191, 223, 239, 247, 251, 253, 254],
                [127, 127, 127, 127, 127, 127, 127, 0],
                [126, 189, 219, 231, 231, 219, 189, 126],
                [255, 255, 255, 247, 255, 255, 255, 127],
                [255, 247, 255, 127, 255, 247, 255, 127],
                [255, 221, 255, 119, 255, 221, 255, 119],
                [221, 119, 221, 119, 221, 119, 221, 119],
                [238, 85, 187, 85, 238, 85, 187, 85],
                [234, 85, 170, 85, 174, 85, 170, 85],
                [170, 85, 170, 85, 170, 85, 170, 85],
                [170, 68, 170, 17, 170, 68, 170, 17],
                [34, 136, 34, 136, 34, 136, 34, 136],
                [0, 34, 0, 136, 0, 34, 0, 136],
                [0, 1, 0, 16, 0, 1, 0, 16],
                [128, 0, 0, 0, 8, 0, 0, 0],
                [238, 221, 187, 119, 238, 221, 187, 119],
                [119, 187, 221, 238, 119, 187, 221, 238],
                [102, 204, 153, 51, 102, 204, 153, 51],
                [102, 51, 153, 204, 102, 51, 153, 204],
                [124, 248, 241, 227, 199, 143, 31, 62],
                [62, 31, 143, 199, 227, 241, 248, 124],
                [119, 119, 119, 119, 119, 119, 119, 119],
                [255, 255, 255, 0, 255, 255, 255, 0],
                [170, 170, 170, 170, 170, 170, 170, 170],
                [255, 0, 255, 0, 255, 0, 255, 0],
                [51, 51, 51, 51, 51, 51, 51, 51],
                [255, 255, 0, 0, 255, 255, 0, 0],
                [255, 255, 238, 221, 187, 119, 255, 255],
                [255, 255, 119, 187, 221, 238, 255, 255],
                [255, 255, 255, 240, 255, 255, 255, 15],
                [247, 247, 247, 247, 127, 127, 127, 127],
                [251, 223, 254, 239, 253, 191, 247, 127],
                [114, 243, 63, 39, 228, 252, 207, 78],
                [231, 219, 189, 126, 231, 219, 189, 126],
                [63, 218, 231, 255, 63, 218, 231, 255],
                [126, 189, 219, 231, 247, 251, 253, 254],
                [247, 247, 247, 0, 127, 127, 127, 0],
                [174, 221, 235, 119, 186, 221, 171, 119],
                [15, 15, 15, 15, 170, 85, 170, 85],
                [127, 254, 127, 255, 239, 247, 239, 255],
                [255, 127, 255, 127, 255, 127, 255, 85],
                [255, 221, 255, 247, 255, 221, 255, 127],
                [254, 254, 253, 243, 207, 183, 123, 252],
                [102, 0, 153, 0, 102, 0, 153, 0],
                [7, 7, 103, 136, 112, 112, 118, 136],
                [119, 119, 119, 0, 119, 119, 119, 0],
                [102, 153, 153, 102, 102, 153, 153, 102],
                [240, 240, 240, 240, 15, 15, 15, 15],
                [254, 125, 187, 215, 239, 215, 187, 125],
                [255, 239, 199, 131, 1, 131, 199, 239],
                [254, 253, 251, 247, 239, 223, 191, 127],
                [127, 191, 223, 239, 247, 251, 253, 254],
                [127, 127, 127, 127, 127, 127, 127, 0]
            ];

            function vs(e, t, n, r) {
                var i = us[e];
                if (!i) return console.warn("不支持的shdPattern类型：" + e), null;
                var a = fs[i],
                    o = window.document.createElement("canvas");
                o.width = 8, o.height = 8;
                var s = o.getContext("2d");
                s.fillStyle = t, s.fillRect(0, 0, 8, 8);
                for (var l = s.getImageData(0, 0, 8, 8), c = l.data, d = function(e) {
                        var t = 0,
                            n = 0,
                            r = 0,
                            i = 0;
                        return 9 === e.length ? (t = parseInt(e.substring(1, 3), 16), n = parseInt(e.substring(3, 5), 16), r = parseInt(e.substring(5, 7), 16), i = parseInt(e.substring(7), 16)) : 8 === e.length ? (t = parseInt(e.substring(1, 2), 16), n = parseInt(e.substring(2, 4), 16), r = parseInt(e.substring(4, 6), 16), i = parseInt(e.substring(6), 16)) : 7 === e.length && (n = parseInt(e.substring(1, 3), 16), r = parseInt(e.substring(3, 5), 16), i = parseInt(e.substring(5), 16), t = 0), {
                            a: t,
                            r: n,
                            g: r,
                            b: i
                        }
                    }(n), h = d.r, u = d.g, f = d.b, v = 0, g = 0; g < 8; ++g)
                    for (var p = a[g], m = 0; m < 8; ++m) {
                        if (!(p & 1 << m)) {
                            var y = 4 * v;
                            c[y] = h, c[y + 1] = u, c[y + 2] = f
                        }++v
                    }
                s.putImageData(l, 0, 0);
                var b = r.createPattern(o),
                    w = b.__root,
                    x = r.createG(),
                    k = w.removeChild(w.childNodes[0]);
                return x.appendChild(k), x.setAttribute("transform", "scale(".concat(1, ", ").concat(1, ")")), w.setAttribute("width", 8), w.setAttribute("height", 8), w.appendChild(x), b
            }

            function gs(e, t, n, r, i) {
                var a = t || "#FFFFFF",
                    o = n || "#000000",
                    s = "SHD_".concat(e, "_").concat(a.substring(1), "_").concat(o.substring(1));
                if (r.__shdPattern || (r.__shdPattern = {}), !r.__shdPattern[s]) {
                    var l = vs(e, a, o, i);
                    r.__shdPattern[s] = l
                }
                return r.__shdPattern[s]
            }
            var ps, ms = n("1bd7"),
                ys = n.n(ms),
                bs = n("1ec6"),
                ws = n.n(bs),
                xs = n("ef68"),
                ks = function(e) {
                    function t() {
                        var t = null !== e && e.apply(this, arguments) || this;
                        return t.state = {
                            isDragging: !1,
                            dragStartPos: 0,
                            dragMoveDistance: 0
                        }, t.durationRef = Object(ms.createRef)(), t.currentRef = Object(ms.createRef)(), t.stopPropagation = !1, t.onDragStart = function(e) {
                            var n = t.props,
                                r = n.onDragChange,
                                i = n.disabled;
                            if (r && !0 !== i) {
                                var a = t.props.vertical ? e.clientY : e.clientX;
                                t.setState({
                                    isDragging: !0,
                                    dragStartPos: a
                                }), window.APP.data.mediaShapeDragging = !0
                            }
                            t.handleClickDuration(e)
                        }, t.onDragMove = function(e) {
                            var n, r;
                            if (t.state.isDragging) {
                                var i = t.props,
                                    a = i.current / i.duration,
                                    o = null;
                                if (i.vertical) {
                                    var s = null === (n = t.durationRef.current) || void 0 === n ? void 0 : n.clientHeight,
                                        l = t.state.dragStartPos - e.clientY,
                                        c = s * a + l;
                                    c >= 0 && c <= s && (o = l)
                                } else {
                                    var d = null === (r = t.durationRef.current) || void 0 === r ? void 0 : r.clientWidth,
                                        h = e.clientX - t.state.dragStartPos,
                                        u = d * a + h;
                                    u >= 0 && u <= d && (o = h)
                                }
                                null !== o && t.setState({
                                    dragMoveDistance: o
                                })
                            }
                        }, t.onDragEnd = function() {
                            if (t.state.isDragging) {
                                var e = t.props,
                                    n = e.vertical,
                                    r = e.duration,
                                    i = t.calculatePercentage(void 0, void 0, n);
                                t.props.onDragChange(i * r), t.setState({
                                    isDragging: !1,
                                    dragStartPos: 0,
                                    dragMoveDistance: 0
                                }), window.APP.data.mediaShapeDragging = !1
                            }
                        }, t.handleClickDuration = function(e) {
                            if (!t.props.disabled) {
                                if (!t.state.isDragging && !t.stopPropagation && t.props.onDragChange) {
                                    var n = t.props,
                                        r = n.vertical,
                                        i = n.onDragChange,
                                        a = n.duration,
                                        o = t.durationRef.current.getBoundingClientRect(),
                                        s = r ? (o.bottom - e.clientY) / o.height : (e.clientX - o.x) / o.width;
                                    i((s = (s = s > 1 ? 1 : s) < 0 ? 0 : s) * a)
                                }
                                t.stopPropagation = !1
                            }
                        }, t.handleDragEvent = function(e) {
                            t.props.onDragChange && (e ? (document.removeEventListener("mousemove", t.onDragMove), document.removeEventListener("mouseup", t.onDragEnd)) : (document.addEventListener("mousemove", t.onDragMove), document.addEventListener("mouseup", t.onDragEnd)))
                        }, t.calculatePercentage = function(e, n, r) {
                            var i, a, o, s;
                            return "number" == typeof e && "number" == typeof n ? e / n * 100 : r ? (null === (i = t.currentRef.current) || void 0 === i ? void 0 : i.clientHeight) / (null === (a = t.durationRef.current) || void 0 === a ? void 0 : a.clientHeight) : (null === (o = t.currentRef.current) || void 0 === o ? void 0 : o.clientWidth) / (null === (s = t.durationRef.current) || void 0 === s ? void 0 : s.clientWidth)
                        }, t.combinedStyle = function(e, n, r, i) {
                            var a = "calc(".concat(t.calculatePercentage(e, n), "% + ").concat(r, "px)");
                            return i ? {
                                height: "".concat(a)
                            } : {
                                width: "".concat(a)
                            }
                        }, t.compatibleWithIPad = function(e, n) {
                            if (e.preventDefault(), e.stopPropagation(), 1 === e.touches.length) switch (n) {
                                case "clickDuration":
                                    t.handleClickDuration(e.touches[0])
                            }
                        }, t
                    }
                    return Object(xs.__extends)(t, e), t.prototype.componentDidMount = function() {
                        this.handleDragEvent(!1)
                    }, t.prototype.componentWillUnmount = function() {
                        this.handleDragEvent(!0), this.onDragEnd()
                    }, t.prototype.componentDidUpdate = function(e, t, n) {
                        if (t.dragMoveDistance !== this.state.dragMoveDistance) {
                            var r = this.props,
                                i = r.duration,
                                a = r.onDragMove,
                                o = r.vertical,
                                s = this.calculatePercentage(void 0, void 0, o);
                            a && this.props.onDragMove(s * i)
                        }
                    }, t.prototype.render = function() {
                        var e = this,
                            t = this.props,
                            n = t.current,
                            r = t.duration,
                            i = t.vertical,
                            a = t.onDragChange,
                            o = this.state,
                            s = o.isDragging,
                            l = o.dragMoveDistance,
                            c = this.combinedStyle(n, r, l, i);
                        return ys.a.createElement("div", {
                            className: "player-progress ".concat(i ? "vertical" : "", " ").concat(a ? "drag" : ""),
                            onMouseDown: this.onDragStart,
                            onTouchStart: function(t) {
                                return e.compatibleWithIPad(t, "clickDuration")
                            },
                            onTouchMove: function(t) {
                                return e.compatibleWithIPad(t, "touchMove")
                            },
                            onTouchEnd: function(t) {
                                return e.compatibleWithIPad(t, "touchEnd")
                            }
                        }, ys.a.createElement("div", {
                            className: "progress-duration",
                            ref: this.durationRef,
                            onClick: this.handleClickDuration
                        }, ys.a.createElement("div", {
                            className: "progress-current",
                            style: c,
                            ref: this.currentRef
                        }, ys.a.createElement("div", {
                            className: "progress-control ".concat(s ? "active" : "")
                        }))))
                    }, t
                }(ms.PureComponent),
                Ss = n("d6db"),
                _s = Object(Ss.a)("volume_broadcasting", !1, (function(e) {
                    return ys.a.createElement("svg", {
                        width: e.size,
                        height: e.size,
                        viewBox: "0 0 16 16",
                        fill: "none"
                    }, ys.a.createElement("style", null, ".kd-stroke-width-icon-regular{stroke-width:var(--kd-stroke-width-icon-regular, 1px); }.kd-color-icon-primary{fill:#333333; fill:var(--kd-color-icon-primary, #333333); stroke:#333333; stroke:var(--kd-color-icon-primary, #333333); }.kd-color-icon-orange-primary{fill:#BF5513; fill:var(--kd-color-icon-orange-primary, #BF5513); stroke:#BF5513; stroke:var(--kd-color-icon-orange-primary, #BF5513); }"), ys.a.createElement("g", {
                        className: "kd-color-icon-orange-primary kd-stroke-width-icon-regular"
                    }, ys.a.createElement("path", {
                        d: "M10.832 5.5C11.2575 6.23543 11.5009 7.08928 11.5009 8C11.5009 8.91072 11.2575 9.76457 10.832 10.5",
                        strokeLinecap: "round",
                        fill: "none",
                        vectorEffect: "non-scaling-stroke",
                        strokeLinejoin: "round"
                    }), ys.a.createElement("path", {
                        d: "M12 13.8083C12.1514 13.6649 12.2972 13.5156 12.4371 13.3609C13.7192 11.9421 14.5 10.0616 14.5 7.9988C14.5 5.93595 13.7192 4.05546 12.4371 2.63672",
                        strokeLinecap: "round",
                        fill: "none",
                        vectorEffect: "non-scaling-stroke",
                        strokeLinejoin: "round"
                    })), ys.a.createElement("g", {
                        className: "kd-color-icon-primary kd-stroke-width-icon-regular"
                    }, ys.a.createElement("path", {
                        d: "M3.82845 10.5H2C1.72386 10.5 1.5 10.2761 1.5 10V6C1.5 5.72386 1.72386 5.5 2 5.5H3.82845C3.93963 5.5 4.04765 5.46294 4.13542 5.39468L8.01582 2.37659C8.21288 2.22332 8.5 2.36375 8.5 2.61339V13.3866C8.5 13.6363 8.21288 13.7767 8.01582 13.6234L4.13542 10.6053C4.04765 10.5371 3.93963 10.5 3.82845 10.5Z",
                        fill: "none",
                        vectorEffect: "non-scaling-stroke",
                        strokeLinejoin: "round"
                    })))
                })),
                Cs = Object(Ss.a)("volume_broadcasting_disable", !1, (function(e) {
                    return ys.a.createElement("svg", {
                        width: e.size,
                        height: e.size,
                        viewBox: "0 0 16 16",
                        fill: "none"
                    }, ys.a.createElement("style", null, ".kd-stroke-width-icon-regular{stroke-width:var(--kd-stroke-width-icon-regular, 1px); }.kd-color-icon-primary{fill:#333333; fill:var(--kd-color-icon-primary, #333333); stroke:#333333; stroke:var(--kd-color-icon-primary, #333333); }.kd-color-icon-red-primary{fill:#BF3942; fill:var(--kd-color-icon-red-primary, #BF3942); stroke:#BF3942; stroke:var(--kd-color-icon-red-primary, #BF3942); }"), ys.a.createElement("g", {
                        className: "kd-color-icon-primary kd-stroke-width-icon-regular"
                    }, ys.a.createElement("path", {
                        d: "M8.5 5.5L8.5 5V2.61339C8.5 2.36375 8.21288 2.22332 8.01582 2.37659L6.40561 3.62897M4.83271 4.85234L4.13542 5.39468C4.04765 5.46294 3.93963 5.5 3.82845 5.5H2C1.72386 5.5 1.5 5.72386 1.5 6V10C1.5 10.2761 1.72386 10.5 2 10.5H3.82845C3.93963 10.5 4.04765 10.5371 4.13542 10.6053L8.01582 13.6234C8.21288 13.7767 8.5 13.6363 8.5 13.3866V9",
                        strokeLinecap: "round",
                        fill: "none",
                        vectorEffect: "non-scaling-stroke",
                        strokeLinejoin: "round"
                    }), ys.a.createElement("path", {
                        d: "M10.832 5.5C11.2575 6.23543 11.5009 7.08928 11.5009 8C11.5009 8.24182 11.4838 8.47962 11.4506 8.71227",
                        strokeLinecap: "round",
                        fill: "none",
                        vectorEffect: "non-scaling-stroke",
                        strokeLinejoin: "round"
                    }), ys.a.createElement("path", {
                        d: "M12.4375 2.63672C13.7196 4.05546 14.5004 5.93595 14.5004 7.9988C14.5004 9.02553 14.307 10.0071 13.9546 10.909",
                        strokeLinecap: "round",
                        fill: "none",
                        vectorEffect: "non-scaling-stroke",
                        strokeLinejoin: "round"
                    })), ys.a.createElement("g", {
                        className: "kd-color-icon-red-primary kd-stroke-width-icon-regular"
                    }, ys.a.createElement("path", {
                        d: "M2 2L14 14",
                        strokeLinecap: "round",
                        fill: "none",
                        vectorEffect: "non-scaling-stroke",
                        strokeLinejoin: "round"
                    })))
                })),
                Ps = n("af03"),
                Is = function(e) {
                    function t(t) {
                        var n = e.call(this, t) || this;
                        return n.state = {
                            labelValue: n.props.value,
                            panelVisible: !1
                        }, n.volumeRef = ys.a.createRef(), n.valueRef = ys.a.createRef(), n.dropDownRef = ys.a.createRef(), n.parentObserver = null, n.onDragChange = function(e) {
                            n.setState({
                                labelValue: e
                            }), n.props.onVolumeChange(e)
                        }, n.onDragMove = function(e) {
                            n.setState({
                                labelValue: e
                            })
                        }, n.onVolumeDisable = function() {
                            var e = n.state.labelValue;
                            e ? (n.setState({
                                labelValue: 0
                            }), n.props.onVolumeChange(0), n.tempValue = e) : (n.setState({
                                labelValue: n.tempValue
                            }), n.props.onVolumeChange(n.tempValue))
                        }, n.compatibleWithIPad = function(e) {
                            switch (e) {
                                case "volumeDisable":
                                    n.onVolumeDisable();
                                    break;
                                case "dropDownVisibleChange":
                                    n.handleVisibleChange(!n.state.panelVisible)
                            }
                        }, n.renderPanel = function() {
                            var e = n.props,
                                t = e.value,
                                r = e.panelOffsetY,
                                i = n.state.labelValue,
                                a = "".concat(Math.round(100 * i));
                            return ys.a.createElement("div", {
                                className: "player-volume-panel",
                                style: {
                                    bottom: r || "unset"
                                }
                            }, ys.a.createElement("div", {
                                className: "panel-value",
                                ref: n.valueRef
                            }, a, "%"), ys.a.createElement("div", {
                                className: "panel-control"
                            }, ys.a.createElement(ks, {
                                duration: 1,
                                current: t,
                                vertical: !0,
                                onDragChange: n.onDragChange,
                                onDragMove: n.onDragMove
                            })), ys.a.createElement("div", {
                                className: "volume-disable",
                                onClick: n.onVolumeDisable
                            }, t ? ys.a.createElement(Cs, null) : ys.a.createElement(_s, null)))
                        }, n.handleScroll = function() {
                            n.handleVisibleChange()
                        }, n.handleVisibleChange = function(e) {
                            void 0 === e && (e = !1), n.dropDownRef.current.handleVisibleChange(e)
                        }, n.onVisibleChange = function(e) {
                            n.setState({
                                panelVisible: e
                            }), n.props.onPanelVisibleChange && n.props.onPanelVisibleChange(e)
                        }, n
                    }
                    return Object(xs.__extends)(t, e), t.prototype.componentDidMount = function() {
                        window.addEventListener(Yr.a.names.DOC_WORKSPACE_SCROLL, this.handleScroll)
                    }, t.prototype.componentWillUnmount = function() {
                        window.removeEventListener(Yr.a.names.DOC_WORKSPACE_SCROLL, this.handleScroll)
                    }, t.prototype.render = function() {
                        var e = this,
                            t = this.props,
                            n = t.value,
                            r = t.volumeIcon,
                            i = t.volumeDisableIcon,
                            a = t.disabled || T.isIPad,
                            o = this.state.panelVisible;
                        return ys.a.createElement("div", {
                            className: "player-volume ".concat(o ? "active" : ""),
                            ref: this.volumeRef
                        }, ys.a.createElement(Ps.a, {
                            onVisibleChange: this.onVisibleChange,
                            disabled: a,
                            ref: this.dropDownRef,
                            panel: this.renderPanel(),
                            placement: "top-end"
                        }, ys.a.createElement("div", {
                            className: "player-volume-btn ".concat(a ? "disabled" : ""),
                            onTouchStart: function() {
                                return e.compatibleWithIPad("dropDownVisibleChange")
                            }
                        }, n ? r || ys.a.createElement(_s, null) : i || ys.a.createElement(Cs, null))))
                    }, t
                }(ys.a.PureComponent),
                Rs = Object(Ss.a)("play_two_normal", !1, (function(e) {
                    return ys.a.createElement("svg", {
                        width: e.size,
                        height: e.size,
                        viewBox: "0 0 16 16",
                        fill: "none",
                        requiredcustomfeatures: "data-kd-color-scheme"
                    }, ys.a.createElement("style", null, ".kd-opacity-icon-mode{opacity:1; opacity:var(--kd-opacity-icon-mode, 1); }.c333333{fill:#333333; stroke:#333333; }"), ys.a.createElement("g", {
                        className: "kd-opacity-icon-mode"
                    }, ys.a.createElement("g", {
                        className: "c333333"
                    }, ys.a.createElement("path", {
                        d: "M3 13.0098C3 14.5883 4.57009 15.5363 5.75419 14.6728L12.6936 9.61233C13.7747 8.82397 13.7674 7.05373 12.6799 6.27647L5.74048 1.31669C4.55554 0.46978 3 1.41933 3 2.98957L3 13.0098Z",
                        stroke: "none"
                    }))))
                })),
                Ms = Object(Ss.a)("pause_normal", !1, (function(e) {
                    return ys.a.createElement("svg", {
                        width: e.size,
                        height: e.size,
                        viewBox: "0 0 16 16",
                        fill: "none",
                        requiredcustomfeatures: "data-kd-color-scheme"
                    }, ys.a.createElement("style", null, ".kd-opacity-icon-mode{opacity:1; opacity:var(--kd-opacity-icon-mode, 1); }.c333333{fill:#333333; stroke:#333333; }"), ys.a.createElement("g", {
                        className: "kd-opacity-icon-mode"
                    }, ys.a.createElement("g", {
                        className: "c333333"
                    }, ys.a.createElement("g", null, ys.a.createElement("path", {
                        d: "M4.5 0.999481C3.67157 0.999481 3 1.67105 3 2.49948V13.4995C3 14.3279 3.67157 14.9995 4.5 14.9995C5.32843 14.9995 6 14.3279 6 13.4995V2.49948C6 1.67105 5.32843 0.999481 4.5 0.999481Z",
                        stroke: "none"
                    }), ys.a.createElement("path", {
                        d: "M11.5 0.999481C10.6716 0.999481 10 1.67105 10 2.49948V13.4995C10 14.3279 10.6716 14.9995 11.5 14.9995C12.3284 14.9995 13 14.3279 13 13.4995V2.49948C13 1.67105 12.3284 0.999481 11.5 0.999481Z",
                        stroke: "none"
                    })))))
                })),
                Ts = n("e087"),
                Ns = n("7cc3"),
                Es = n("8ab9"),
                Ls = function(e) {
                    function t(t) {
                        var n = e.call(this, t) || this;
                        return n.mediaRef = ys.a.createRef(), n.play = function() {
                            var e, t, r, i, a = null === (t = null === (e = window.APP) || void 0 === e ? void 0 : e.data) || void 0 === t ? void 0 : t.selection.selContext.isInHeaderFooter;
                            if (n.props.disabled || a) window.Toast.info(_i18n("", "Audio and video services are unavailable. Please try again later", "10t6zn"));
                            else {
                                n.props.onMediaPlay();
                                var o = n.state.playing;
                                o ? null === (r = n.mediaRef.current) || void 0 === r || r.pause() : null === (i = n.mediaRef.current) || void 0 === i || i.play(), n.setState({
                                    playing: !o
                                })
                            }
                        }, n.compatibleWithIPad = function(e) {
                            switch (e) {
                                case "play":
                                    n.play();
                                    break;
                                case "retry":
                                    n.onRetry()
                            }
                        }, n.pause = function() {
                            var e;
                            n.setState({
                                playing: !1
                            }), null === (e = n.mediaRef.current) || void 0 === e || e.pause()
                        }, n.onDragChange = function(e) {
                            var t = Math.round(e);
                            n.setState({
                                current: t
                            }), n.mediaRef.current.currentTime = t
                        }, n.onLoadedMetadata = function() {
                            var e = n.mediaRef.current,
                                t = e.duration,
                                r = e.volume;
                            t && n.setState({
                                duration: t,
                                volume: r,
                                sourceError: !1,
                                sourceLoading: !1
                            })
                        }, n.onMediaError = function() {
                            n.setState({
                                sourceError: !0,
                                playing: !1,
                                current: 0
                            })
                        }, n.onTimeUpdate = function() {
                            var e = n.mediaRef.current.currentTime;
                            n.setState({
                                current: e
                            })
                        }, n.onEnded = function() {
                            n.setState({
                                playing: !1,
                                current: 0
                            })
                        }, n.onVolumeChange = function(e) {
                            n.setState({
                                volume: e
                            }), n.mediaRef.current.volume = e
                        }, n.timeFormat = function(e) {
                            var t = Math.floor(e / 60).toString().padStart(2, "0"),
                                n = Math.floor(e % 60).toString().padStart(2, "0");
                            return "".concat(t, ":").concat(n)
                        }, n.onRetry = function() {
                            n.props.retryLoad()
                        }, n.getNameString = function(e) {
                            var t = e.split(".");
                            return (t[0].length > 10 ? t[0].slice(0, 8) + "..." + t[0].slice(t[0].length - 2, t[0].length) : t[0]) + "." + t[1]
                        }, n.state = {
                            playing: !1,
                            volume: 1,
                            duration: 0,
                            current: 0,
                            sourceError: !1,
                            sourceLoading: !0
                        }, n
                    }
                    return Object(xs.__extends)(t, e), t.prototype.render = function() {
                        var e = this,
                            t = this.props,
                            n = t.uploading,
                            r = t.url,
                            i = t.name,
                            a = t.loadField,
                            o = t.disabled,
                            s = t.permissionDisable,
                            l = this.state,
                            c = l.playing,
                            d = l.volume,
                            h = l.duration,
                            u = l.current,
                            f = l.sourceError,
                            v = l.sourceLoading,
                            g = !T.isIPad,
                            p = "".concat(this.timeFormat(u), " / ").concat(this.timeFormat(h)),
                            m = this.getNameString(i),
                            y = o || !r;
                        return ys.a.createElement("div", {
                            className: "shape-audio-player"
                        }, ys.a.createElement("div", {
                            className: "left",
                            onClick: this.play,
                            onTouchStart: function() {
                                return e.compatibleWithIPad("play")
                            }
                        }, r && !v ? ys.a.createElement("div", {
                            className: "play"
                        }, c ? ys.a.createElement(Ms, null) : ys.a.createElement(Rs, null)) : n || !a ? ys.a.createElement("div", {
                            className: "upload"
                        }, ys.a.createElement(Es.a, null)) : ys.a.createElement("div", {
                            className: "error"
                        }, ys.a.createElement(Ts.a, null))), ys.a.createElement("div", {
                            className: "center"
                        }, ys.a.createElement("div", {
                            className: "title"
                        }, ys.a.createElement("div", {
                            className: "name",
                            title: i
                        }, m), ys.a.createElement("div", {
                            className: "tip"
                        }, !r && n ? ys.a.createElement("div", {
                            className: "upload-tip"
                        }, _i18n("", "Uploading", "f1n0xd")) : s ? ys.a.createElement("div", {
                            className: "upload-tip"
                        }, _i18n("", "Individual users cannot play audio or video", "esi3i1")) : f || a ? ys.a.createElement("div", {
                            className: "retry-btn",
                            onClick: this.onRetry,
                            onTouchStart: function() {
                                return e.compatibleWithIPad("retry")
                            }
                        }, ys.a.createElement(Ns.a, {
                            size: "12px"
                        }), ys.a.createElement("span", null, _i18n("", "Loading failed, click to retry", "8bzkmx"))) : ys.a.createElement("div", {
                            className: "time"
                        }, p))), ys.a.createElement("div", {
                            className: "bar"
                        }, ys.a.createElement(ks, {
                            disabled: y,
                            duration: h,
                            current: u,
                            onDragChange: this.onDragChange
                        })), ys.a.createElement("div", {
                            className: "source"
                        }, r && ys.a.createElement("audio", {
                            ref: this.mediaRef,
                            controls: !1,
                            loop: !1,
                            preload: "meta",
                            onLoadedMetadata: this.onLoadedMetadata,
                            onTimeUpdate: this.onTimeUpdate,
                            onEnded: this.onEnded,
                            onError: this.onMediaError
                        }, _i18n("", "Your browser does not support multimedia tags", "2m95zn"), ys.a.createElement("source", {
                            src: r,
                            type: "audio/mpeg"
                        })))), g && ys.a.createElement("div", {
                            className: "right"
                        }, ys.a.createElement(Is, {
                            disabled: y,
                            value: d,
                            onVolumeChange: this.onVolumeChange
                        })))
                    }, t
                }(ys.a.PureComponent),
                Os = n("583d"),
                As = n("f1e0"),
                Bs = n("2eb4"),
                Fs = Object(Ss.a)("volume_normal", !1, (function(e) {
                    return ys.a.createElement("svg", {
                        width: e.size,
                        height: e.size,
                        viewBox: "0 0 16 16",
                        fill: "none",
                        requiredcustomfeatures: "data-kd-color-scheme"
                    }, ys.a.createElement("style", null, ".kd-opacity-icon-mode{opacity:1; opacity:var(--kd-opacity-icon-mode, 1); }.c333333{fill:#333333; stroke:#333333; }"), ys.a.createElement("g", {
                        className: "kd-opacity-icon-mode"
                    }, ys.a.createElement("g", {
                        className: "c333333"
                    }, ys.a.createElement("path", {
                        d: "M4.71427 12.1784H2C1.44772 12.1784 1 11.7107 1 11.1337V4.86577C1 4.28882 1.44772 3.82111 2 3.82111H4.7143L7.31768 1.28278C7.9569 0.659532 9 1.13306 9 2.04648V13.953C9 14.8665 7.9569 15.34 7.31768 14.7167L4.71427 12.1784Z",
                        stroke: "none"
                    }), ys.a.createElement("path", {
                        d: "M13 7.99975C13 7.41733 12.862 6.83417 12.5859 6.28198C12.3094 5.72898 11.8971 5.21339 11.3623 4.77026C10.9371 4.41803 10.8775 3.78736 11.2295 3.36206C11.5817 2.93688 12.2124 2.87725 12.6377 3.22925C13.3708 3.83658 13.9653 4.56801 14.375 5.38745C14.7852 6.2079 15 7.09645 15 7.99975C15 8.90306 14.7852 9.79161 14.375 10.6121C13.9653 11.4315 13.3708 12.1629 12.6377 12.7703C12.2124 13.1223 11.5817 13.0626 11.2295 12.6375C10.8775 12.2122 10.9371 11.5815 11.3623 11.2292C11.8971 10.7861 12.3094 10.2705 12.5859 9.71753C12.862 9.16534 13 8.58218 13 7.99975Z",
                        stroke: "none"
                    }))))
                })),
                Ds = Object(Ss.a)("volume_mute_normal", !1, (function(e) {
                    return ys.a.createElement("svg", {
                        width: e.size,
                        height: e.size,
                        viewBox: "0 0 16 16",
                        fill: "none",
                        requiredcustomfeatures: "data-kd-color-scheme"
                    }, ys.a.createElement("style", null, ".kd-opacity-icon-mode{opacity:1; opacity:var(--kd-opacity-icon-mode, 1); }.c333333{fill:#333333; stroke:#333333; }"), ys.a.createElement("g", {
                        className: "kd-opacity-icon-mode"
                    }, ys.a.createElement("g", {
                        className: "c333333"
                    }, ys.a.createElement("g", null, ys.a.createElement("path", {
                        d: "M3.00061 4.8288C3.00021 4.84107 3 4.8534 3 4.86577V11.1337C3 11.7107 3.44772 12.1784 4 12.1784H6.71427L9.31768 14.7167C9.9569 15.34 11 14.8665 11 13.953V12.8282L3.00061 4.8288Z",
                        stroke: "none"
                    }), ys.a.createElement("path", {
                        d: "M11 7.17133V2.04648C11 1.13306 9.9569 0.659532 9.31768 1.28278L7.18796 3.35929L11 7.17133Z",
                        stroke: "none"
                    })), ys.a.createElement("path", {
                        d: "M2.29302 1.29277C2.68354 0.902247 3.31655 0.902247 3.70708 1.29277L14.7071 12.2928C15.0976 12.6833 15.0976 13.3163 14.7071 13.7068C14.3166 14.0974 13.6835 14.0974 13.293 13.7068L2.29302 2.70683C1.90249 2.31631 1.90249 1.6833 2.29302 1.29277Z",
                        stroke: "none"
                    }))))
                })),
                js = n("86cb"),
                Ws = function(e) {
                    function t(t) {
                        var n, r, i, a = e.call(this, t) || this;
                        a.mediaRef = ys.a.createRef(), a.playerRootRef = ys.a.createRef(), a.media = null, a.playerVolumeRef = ys.a.createRef(), a.play = function() {
                            var e, t, n, r, i, o = null === (t = null === (e = window.APP) || void 0 === e ? void 0 : e.data) || void 0 === t ? void 0 : t.selection.selContext.isInHeaderFooter;
                            if (a.props.disabled || o) window.Toast.info(_i18n("", "Audio and video services are unavailable. Please try again later", "10t6zn"));
                            else {
                                a.props.onMediaPlay();
                                var s = a.state,
                                    l = s.playing;
                                s.pause ? (a.setState({
                                    pause: !1,
                                    playing: !0,
                                    controlFocus: !0
                                }), null === (n = a.mediaRef.current) || void 0 === n || n.play()) : (l ? null === (r = a.mediaRef.current) || void 0 === r || r.pause() : null === (i = a.mediaRef.current) || void 0 === i || i.play(), a.setState({
                                    playing: !l,
                                    pause: l
                                }))
                            }
                        }, a.pause = function(e) {
                            var t, n, r;
                            if (!1 === e) return a.setState({
                                playing: !1,
                                pause: !0
                            }), void(null === (t = a.mediaRef.current) || void 0 === t || t.pause());
                            var i = a.state.pause;
                            i ? null === (n = a.mediaRef.current) || void 0 === n || n.play() : null === (r = a.mediaRef.current) || void 0 === r || r.pause(), a.setState({
                                playing: i,
                                pause: !i
                            })
                        }, a.onDragChange = function(e) {
                            var t = Math.round(e);
                            a.setState({
                                current: t
                            }), a.mediaRef.current.currentTime = t
                        }, a.onLoadedMetadata = function() {
                            var e = a.mediaRef.current,
                                t = e.duration,
                                n = e.volume;
                            t && a.setState({
                                duration: t,
                                volume: n,
                                sourceLoading: !1
                            })
                        }, a.initPoster = function(e) {
                            return Object(xs.__awaiter)(a, void 0, void 0, (function() {
                                var t;
                                return Object(xs.__generator)(this, (function(n) {
                                    switch (n.label) {
                                        case 0:
                                            return this.state.poster ? [3, 2] : [4, this.createPoster(e)];
                                        case 1:
                                            (t = n.sent()) && t.length > 1e3 && (window.APP.editor.picture.operaMediaShapeCache(this.props.sha1, "set", t), this.setState({
                                                poster: t
                                            })), n.label = 2;
                                        case 2:
                                            return [2]
                                    }
                                }))
                            }))
                        }, a.createPoster = function(e) {
                            return new Promise((function(t) {
                                var n, r, i, o, s = "",
                                    l = document.createElement("video");
                                l.setAttribute("crossOrigin", "anonymous"), l.setAttribute("src", e), l.setAttribute("width", (1.5 * (null === (r = null === (n = a.mediaRef) || void 0 === n ? void 0 : n.current) || void 0 === r ? void 0 : r.clientWidth)).toString()), l.setAttribute("height", (1.5 * (null === (o = null === (i = a.mediaRef) || void 0 === i ? void 0 : i.current) || void 0 === o ? void 0 : o.clientHeight)).toString()), l.setAttribute("preload", "auto"), l.addEventListener("loadeddata", (function() {
                                    var e = document.createElement("canvas"),
                                        n = l.width,
                                        r = l.height;
                                    e.width = n, e.height = r, e.getContext("2d").drawImage(l, 0, 0, n, r), s = e.toDataURL("image/jpeg"), t(s)
                                }))
                            }))
                        }, a.onTimeUpdate = function() {
                            var e = a.mediaRef.current.currentTime;
                            a.setState({
                                current: e
                            })
                        }, a.onEnded = function() {
                            var e, t, n;
                            a.setState({
                                playing: !1,
                                current: 0
                            }), null === (n = null === (t = null === (e = a.playerVolumeRef) || void 0 === e ? void 0 : e.current) || void 0 === t ? void 0 : t.handleVisibleChange) || void 0 === n || n.call(t, !1)
                        }, a.onVolumeChange = function(e) {
                            isNaN(e) || (a.setState({
                                volume: e
                            }), a.mediaRef.current.volume = e)
                        }, a.timeFormat = function(e) {
                            var t = Math.floor(e / 60).toString().padStart(2, "0"),
                                n = Math.floor(e % 60).toString().padStart(2, "0");
                            return "".concat(t, ":").concat(n)
                        }, a.handleFullscreen = function() {
                            var e = a.state.fullscreen,
                                t = a.mediaRef.current;
                            e ? (document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen).call(document) : (t.requestFullscreen || t.webkitRequestFullscreen || t.msRequestFullscreen).call(t)
                        }, a.onMouseLeave = function(e) {
                            var t, n, r;
                            a.setState({
                                controlFocus: !1
                            }), null === (r = null === (n = null === (t = a.playerVolumeRef) || void 0 === t ? void 0 : t.current) || void 0 === n ? void 0 : n.handleVisibleChange) || void 0 === r || r.call(n, !1)
                        }, a.onMouseEnter = function(e) {
                            a.setState({
                                controlFocus: !0
                            })
                        }, a.onFullScreenChange = function(e) {
                            var t = a.state.fullscreen;
                            a.setState({
                                fullscreen: !t
                            })
                        }, a.retry = function() {
                            a.props.retryLoad()
                        }, a.getNameString = function(e) {
                            var t = e.split(".");
                            return (t[0].length > 10 ? t[0].slice(0, 8) + "..." + t[0].slice(t[0].length - 2, t[0].length) : t[0]) + "." + t[1]
                        }, a.onVolumePanelVisibleChange = function(e) {
                            a.setState({
                                volumePanelVisible: e
                            })
                        }, a.compatibleWithIPad = function(e) {
                            switch (e) {
                                case "play":
                                    a.setState({
                                        compatibleWithIPad: !0
                                    }), a.play();
                                    break;
                                case "retry":
                                    a.retry();
                                    break;
                                case "fullscreen":
                                    a.handleFullscreen();
                                    break;
                                case "pause":
                                    a.pause(!0)
                            }
                        };
                        var o = null === (i = null === (r = null === (n = window.APP.editor) || void 0 === n ? void 0 : n.picture) || void 0 === r ? void 0 : r.operaMediaShapeCache) || void 0 === i ? void 0 : i.call(r, t.sha1);
                        return a.state = {
                            playing: !1,
                            pause: !1,
                            volume: 1,
                            duration: 100,
                            current: 0,
                            fullscreen: !1,
                            controlFocus: !1,
                            volumePanelVisible: !1,
                            compatibleWithIPad: !1,
                            sourceLoading: !0,
                            poster: o || ""
                        }, a
                    }
                    return Object(xs.__extends)(t, e), t.prototype.componentDidMount = function() {
                        window.addEventListener("fullscreenchange", this.onFullScreenChange), this.initPoster(this.props.url)
                    }, t.prototype.componentWillUnmount = function() {
                        window.removeEventListener("fullscreenchange", this.onFullScreenChange)
                    }, t.prototype.componentDidUpdate = function(e, t, n) {
                        this.props.url && e.url !== this.props.url && !this.state.poster && this.initPoster(this.props.url)
                    }, t.prototype.render = function() {
                        var e = this,
                            t = this.props,
                            n = t.url,
                            r = t.name,
                            i = t.loadField,
                            a = t.disabled,
                            o = t.permissionDisable,
                            s = this.state,
                            l = s.playing,
                            c = s.volume,
                            d = s.duration,
                            h = s.current,
                            u = s.pause,
                            f = s.controlFocus,
                            v = s.fullscreen,
                            g = s.volumePanelVisible,
                            p = s.compatibleWithIPad,
                            m = s.sourceLoading,
                            y = s.poster,
                            b = "".concat(this.timeFormat(h), " / ").concat(this.timeFormat(d)),
                            w = this.getNameString(r),
                            x = a || !n,
                            k = !T.isIPad;
                        return ys.a.createElement("div", {
                            className: "shape-video-player",
                            ref: this.playerRootRef
                        }, (!n || !y && m) && ys.a.createElement("div", {
                            className: "video-load-status"
                        }, o ? ys.a.createElement("div", null, ys.a.createElement(js.a, {
                            size: 80
                        }), ys.a.createElement("p", null, _i18n("", "Individual users cannot play audio or video", "esi3i1"))) : i ? ys.a.createElement(ys.a.Fragment, null, ys.a.createElement(js.a, {
                            size: 80
                        }), ys.a.createElement("p", null, _i18n("", "Loading failed, click to retry", "8bzkmx")), ys.a.createElement(Os.d, {
                            type: "primary",
                            onClick: this.retry,
                            onTouchStart: function() {
                                return e.compatibleWithIPad("retry")
                            }
                        }, _i18n("", "Refresh page", "3bsmpc"))) : ys.a.createElement(ys.a.Fragment, null, ys.a.createElement(Es.a, null), ys.a.createElement("p", null, _i18n("", "Loading media files", "2lqo38")))), n && ys.a.createElement(ys.a.Fragment, null, ys.a.createElement("div", {
                            className: "video-source"
                        }, n && ys.a.createElement("video", {
                            className: "".concat(v ? "fullscreen" : ""),
                            ref: this.mediaRef,
                            controls: !1,
                            loop: !1,
                            preload: "meta",
                            onLoadedMetadata: this.onLoadedMetadata,
                            onTimeUpdate: this.onTimeUpdate,
                            onEnded: this.onEnded,
                            disablePictureInPicture: !0,
                            style: {
                                backgroundImage: "url(".concat(y, ")")
                            }
                        }, _i18n("", "Your browser does not support multimedia tags", "2m95zn"), ys.a.createElement("source", {
                            src: n,
                            type: "video/mp4"
                        }))), ys.a.createElement("div", {
                            className: "video-control ".concat(f || p ? "focus" : ""),
                            style: {
                                backgroundImage: h ? "unset" : "url(".concat(y, ")")
                            },
                            onMouseLeave: this.onMouseLeave,
                            onMouseEnter: this.onMouseEnter
                        }, ys.a.createElement("div", {
                            className: "top ".concat(l ? "" : "active")
                        }, ys.a.createElement("div", {
                            className: "title"
                        }, ys.a.createElement("div", {
                            className: "name",
                            title: r
                        }, w)), ys.a.createElement("div", {
                            className: "more"
                        }, ys.a.createElement(Bs.a, {
                            className: "white-fill",
                            size: 14
                        }))), ys.a.createElement("div", {
                            className: "center ".concat(l ? "active" : ""),
                            onClick: this.play,
                            onTouchStart: function() {
                                return e.compatibleWithIPad("play")
                            }
                        }, ys.a.createElement("div", {
                            className: "center-btn"
                        }, ys.a.createElement(Rs, {
                            className: "white-fill",
                            size: 24
                        }))), ys.a.createElement("div", {
                            className: "bottom ".concat(l ? "" : "hidden")
                        }, ys.a.createElement("div", {
                            className: "progress-bar"
                        }, ys.a.createElement(ks, {
                            disabled: x,
                            duration: d,
                            current: h,
                            onDragChange: this.onDragChange
                        })), ys.a.createElement("div", {
                            className: "panel"
                        }, ys.a.createElement("div", {
                            className: "panel-left"
                        }, ys.a.createElement("div", {
                            className: "play-btn",
                            onClick: this.pause,
                            onTouchStart: function() {
                                return e.compatibleWithIPad("pause")
                            }
                        }, u ? ys.a.createElement(Rs, {
                            className: "white-fill",
                            size: 14
                        }) : ys.a.createElement(Ms, {
                            className: "white-fill",
                            size: 14
                        })), k && ys.a.createElement("div", {
                            className: "volume-btn ".concat(g ? "active" : "")
                        }, ys.a.createElement(Is, {
                            disabled: x,
                            ref: this.playerVolumeRef,
                            value: c,
                            onVolumeChange: this.onVolumeChange,
                            onPanelVisibleChange: this.onVolumePanelVisibleChange,
                            panelOffsetY: 4,
                            volumeIcon: ys.a.createElement(Fs, {
                                className: g ? "blue-volume-fill" : "white-volume-fill",
                                size: 14
                            }),
                            volumeDisableIcon: ys.a.createElement(Ds, {
                                className: g ? "blue-volume-fill" : "white-volume-fill",
                                size: 14
                            })
                        })), ys.a.createElement("div", {
                            className: "time"
                        }, b)), ys.a.createElement("div", {
                            className: "panel-right"
                        }, ys.a.createElement("div", {
                            className: "fullscreen-btn",
                            onClick: this.handleFullscreen,
                            onTouchStart: function() {
                                return e.compatibleWithIPad("fullscreen")
                            }
                        }, ys.a.createElement(As.a, {
                            className: "white-fill",
                            size: 14
                        }))))))))
                    }, t
                }(ys.a.PureComponent),
                zs = n("4f85");
            ! function(e) {
                e.AUDIO = "audio", e.VIDEO = "video"
            }(ps || (ps = {}));
            var Us = function(e) {
                    function t(t) {
                        var n = e.call(this, t) || this;
                        n.MediaShapeAudioPlayerRef = ys.a.createRef(), n.MediaShapeVideoPlayerRef = ys.a.createRef(), n.onUpdateMediaData = function(e) {
                            var t = e.url,
                                r = e.name,
                                i = e.type,
                                a = e.size,
                                o = e.sha1,
                                s = e.file;
                            "error" !== i ? n.setState({
                                url: t,
                                name: r,
                                type: i,
                                size: a,
                                sha1: o,
                                file: s
                            }) : n.setState({
                                loadField: !0
                            })
                        }, n.getMediaUrl = function(e, t) {
                            return Object(xs.__awaiter)(n, void 0, Promise, (function() {
                                var n, r, i, a, o, s, l, c;
                                return Object(xs.__generator)(this, (function(d) {
                                    switch (d.label) {
                                        case 0:
                                            return n = {
                                                transcode: "/api/v3/office/file/".concat(window.urlFileId, "/transcode"),
                                                progress: "/api/v3/office/file/".concat(window.urlFileId, "/transcode/progress")
                                            }, r = {
                                                tasks: [{
                                                    sha1: e,
                                                    type: t
                                                }]
                                            }, [4, (i = function(e, t) {
                                                return new Promise((function(n) {
                                                    window.__WPSENV__.request({
                                                        method: "POST",
                                                        url: e,
                                                        body: t
                                                    }).end().then((function(e) {
                                                        e && e.body && n(e.body)
                                                    }))
                                                }))
                                            })(n.transcode, r)];
                                        case 1:
                                            if (a = d.sent(), s = 0, a.error) return [3, 5];
                                            if ("close" === a.result) return this.setState({
                                                permissionDisable: !0
                                            }), [2];
                                            l = 30, d.label = 2;
                                        case 2:
                                            return !o && s < l ? [4, i(n.progress, r)] : [3, 5];
                                        case 3:
                                            return c = d.sent(), o = c && c.results && c.results[0] && c.results[0].url, s++, [4, new Promise((function(e) {
                                                return setTimeout(e, 3e3)
                                            }))];
                                        case 4:
                                            return d.sent(), [3, 2];
                                        case 5:
                                            if (!o) throw "load field";
                                            return [2, {
                                                url: o
                                            }]
                                    }
                                }))
                            }))
                        }, n.retryLoad = function() {
                            n.setState({
                                loadField: !1
                            }), clearTimeout(n.retryTimer), n.retryTimer = setTimeout((function() {
                                n.loadMedia()
                            }), 1e3)
                        }, n.loadMedia = function() {
                            var e = n.getMediaShapeCache(n.shape.id),
                                t = n.state,
                                r = t.sha1,
                                i = t.type,
                                a = t.url;
                            if (r && i && !a) {
                                if (e && e.url) return void n.setState({
                                    url: e.url,
                                    loadField: !1
                                });
                                n.getMediaUrl(r, i).then((function(e) {
                                    n.setState({
                                        url: e.url,
                                        loadField: !1
                                    }), Yr.a.dispatchEvent(Yr.a.shape.ON_MEDIA_DOWNLOAD_COMPLETE), window.APP.editor && window.APP.editor.picture && window.APP.editor.picture.operaMediaShapeCache(n.shape.id, "set", {
                                        url: e.url
                                    })
                                })).catch((function() {
                                    n.setState({
                                        loadField: !0
                                    })
                                }))
                            }
                        }, n.downloadMedia = function() {
                            var e = n.state,
                                t = e.url,
                                r = e.name;
                            t && r && fetch(t).then((function(e) {
                                return e.blob()
                            })).then((function(e) {
                                var t = window.URL.createObjectURL(e),
                                    n = document.createElement("a");
                                n.href = t, n.download = r, n.click(), window.URL.revokeObjectURL(t), n.remove(), Yr.a.dispatchEvent(Yr.a.shape.ON_MEDIA_DOWNLOAD_COMPLETE)
                            }))
                        }, n.getMediaShapeCache = function(e) {
                            return window.APP && window.APP.editor && window.APP.editor.picture && window.APP.editor.picture.operaMediaShapeCache(e)
                        }, n.onMediaDataUploadError = function(e) {
                            var t = e.detail.mediaInfo;
                            n.shape.id === t.shapeId && (console.error("❤ 处理错误", e.detail), n.setState({
                                loadField: !0
                            }))
                        }, n.onMediaPlay = function() {
                            Yr.a.dispatchEvent(Yr.a.shape.MEDIA_SHAPE_PLAY, {
                                shapeId: n.shape.id
                            })
                        }, n.onMediaPlayEvent = function(e) {
                            n.shape.id !== e.detail.shapeId && n.forcePause()
                        }, n.forcePause = function() {
                            var e, t;
                            n.state.type === ps.AUDIO ? null === (e = n.MediaShapeAudioPlayerRef.current) || void 0 === e || e.pause() : null === (t = n.MediaShapeVideoPlayerRef.current) || void 0 === t || t.pause(!1)
                        }, n.onEdit = function() {
                            n.forcePause()
                        }, n.checkIsAuthCompanyAccount = function() {
                            return Object(xs.__awaiter)(n, void 0, void 0, (function() {
                                var e, t, n;
                                return Object(xs.__generator)(this, (function(r) {
                                    switch (r.label) {
                                        case 0:
                                            return e = window.__CONFIG__.wps.needCheckAuthForMediaShape, t = !0, e ? [4, Object(zs.a)()] : [3, 2];
                                        case 1:
                                            n = r.sent(), t = window.__WPSENV__ && window.__WPSENV__.file_info.user.company_id && n, r.label = 2;
                                        case 2:
                                            return this.setState({
                                                isAuthCompanyAccount: t
                                            }), [2]
                                    }
                                }))
                            }))
                        }, n.onDragStart = function() {
                            n.setState({
                                isDrag: !0
                            })
                        }, n.onDragEnd = function() {
                            n.setState({
                                isDrag: !1
                            })
                        }, n.shape = t.shape;
                        var r = t.shape.mediaData,
                            i = r.url,
                            a = r.name,
                            o = r.type,
                            s = r.size,
                            l = r.sha1,
                            c = n.getMediaShapeCache(n.shape.id);
                        return n.state = {
                            url: i || (null == c ? void 0 : c.url),
                            name: a,
                            type: o,
                            size: s,
                            sha1: l,
                            loadField: !1,
                            isAuthCompanyAccount: !1,
                            isDrag: !1,
                            permissionDisable: !1
                        }, n
                    }
                    return Object(xs.__extends)(t, e), t.prototype.componentDidMount = function() {
                        this.loadMedia(), this.checkIsAuthCompanyAccount(), window.addEventListener(Yr.a.shape.MEDIA_DATA_UPLOAD_ERROR, this.onMediaDataUploadError), window.addEventListener(Yr.a.shape.MEDIA_SHAPE_PLAY, this.onMediaPlayEvent), window.addEventListener(Yr.a.shape.ON_IMAGE_MOVING_EDIT_MODE, this.onDragStart), window.addEventListener(Yr.a.shape.ON_IMAGE_MOVING_EDIT_MODE_END, this.onDragEnd), window.addEventListener("EDIT", this.onEdit), document.addEventListener("visibilitychange", this.forcePause)
                    }, t.prototype.componentWillUnmount = function() {
                        window.removeEventListener(Yr.a.shape.MEDIA_DATA_UPLOAD_ERROR, this.onMediaDataUploadError), window.removeEventListener(Yr.a.shape.MEDIA_SHAPE_PLAY, this.onMediaPlayEvent), window.removeEventListener(Yr.a.shape.ON_IMAGE_MOVING_EDIT_MODE, this.onDragStart), window.removeEventListener(Yr.a.shape.ON_IMAGE_MOVING_EDIT_MODE_END, this.onDragEnd), document.removeEventListener("visibilitychange", this.forcePause), window.removeEventListener("EDIT", this.onEdit)
                    }, t.prototype.render = function() {
                        var e = this.state,
                            t = e.url,
                            n = e.name,
                            r = e.type,
                            i = e.sha1,
                            a = e.loadField,
                            o = e.isAuthCompanyAccount,
                            s = e.isDrag,
                            l = e.permissionDisable,
                            c = !!this.getMediaShapeCache(this.shape.id);
                        return ys.a.createElement("div", {
                            className: "media-shape ".concat(s ? "drag" : "")
                        }, r ? ys.a.createElement("div", {
                            className: "media-shape-player"
                        }, r === ps.AUDIO && ys.a.createElement(Ls, {
                            permissionDisable: l,
                            disabled: !o,
                            ref: this.MediaShapeAudioPlayerRef,
                            url: t,
                            name: n,
                            loadField: a,
                            uploading: c,
                            retryLoad: this.retryLoad,
                            onMediaPlay: this.onMediaPlay
                        }), r === ps.VIDEO && ys.a.createElement(Ws, {
                            permissionDisable: l,
                            disabled: !o,
                            ref: this.MediaShapeVideoPlayerRef,
                            url: t,
                            name: n,
                            loadField: a,
                            uploading: c,
                            retryLoad: this.retryLoad,
                            onMediaPlay: this.onMediaPlay,
                            sha1: i
                        })) : ys.a.createElement("div", {
                            className: "media-shape-loading"
                        }, ys.a.createElement("p", null, _i18n("", "Media data anomaly", "ggi7a0"))))
                    }, t
                }(ys.a.PureComponent),
                Gs = !T.isSafari && !T.isIPad,
                Hs = function(e) {
                    var t = this;
                    this.init = function(e) {
                        Gs || t.initUIMode(e), t.initEventHandleCenter()
                    }, this.instanceList = new Map, this.initEventHandleCenter = function() {
                        window.addEventListener(Yr.a.shape.ON_MEDIA_DOWNLOAD, t.handleMediaDownload), window.addEventListener(Yr.a.shape.IS_RESIZING_MEDIA_SHAPE, t.handleResizing), document.addEventListener("mouseup", t.handleResizing), Gs || window.addEventListener(Yr.a.shape.MEDIA_DATA_READY, t.handleMediaReady)
                    }, this.handleMediaReady = function(e) {
                        var n = e.detail.mediaInfo;
                        if (n && n.shapeId) {
                            var r = t.instanceList.get(n.shapeId);
                            if (r && r.playerRef) {
                                var i = r.playerRef.current;
                                i && i.onUpdateMediaData(n)
                            }
                        }
                    }, this.handleMediaDownload = function() {
                        var e = window.APP.data.selection.selShapes && window.APP.data.selection.selShapes[0];
                        if (e) {
                            var n = t.instanceList.get(e.id);
                            if (n && n.playerRef) {
                                var r = n.playerRef.current;
                                r && r.downloadMedia()
                            }
                        }
                    }, this.handleResizing = function(e) {
                        var t, n, r, i;
                        (null == e ? void 0 : e.detail).isResizing ? null === (n = null === (t = null === window || void 0 === window ? void 0 : window.APP) || void 0 === t ? void 0 : t.workspace) || void 0 === n || n.element.classList.add("resizing") : null === (i = null === (r = null === window || void 0 === window ? void 0 : window.APP) || void 0 === r ? void 0 : r.workspace) || void 0 === i || i.element.classList.remove("resizing")
                    }, this.createInstance = function(e, n, r) {
                        var i = document.createElement("div");
                        i.classList.add("media-shape-instance"), i.id = n, t.updateInstance(i, r), t.instanceRoot.appendChild(i);
                        var a = ys.a.createRef();
                        return ws.a.render(ys.a.createElement(Us, {
                            shape: e,
                            ref: a
                        }), i), {
                            shapeNodeId: n,
                            playerRef: a,
                            instance: i
                        }
                    }, this.updateInstance = function(e, t) {
                        var n = t.left,
                            r = t.top,
                            i = t.width,
                            a = t.height,
                            o = t.scale;
                        e.style.cssText = "position: absolute; top: ".concat(r, "px; left: ").concat(n, "px; width: ").concat(i, "px; height: ").concat(a, "px;transform:scale(").concat(o, ");transform-origin: left top;")
                    }, this.getShapePosition = function(e) {
                        var n = window.APP.workspace.config.zoom,
                            r = t.canvas.querySelector("g#".concat(e));
                        if (r) {
                            var i = r.getBoundingClientRect(),
                                a = t.canvas.getBoundingClientRect();
                            return {
                                left: i.left - a.left,
                                top: i.top - a.top,
                                width: i.width / n,
                                height: i.height / n,
                                scale: n
                            }
                        }
                    }, this.updateMediaShape = function() {
                        Gs || t.updateUIMode()
                    }, this.clearMediaShape = function() {
                        Gs || setTimeout((function() {
                            t.instanceList.forEach((function(e, n) {
                                var r = e.shapeNodeId,
                                    i = t.instanceRoot.querySelector("div#".concat(r)),
                                    a = t.canvas.querySelector("g#".concat(r));
                                i && !a && (t.instanceRoot.removeChild(i), t.instanceList.delete(n))
                            }))
                        }))
                    }, this.addSizeLabel = function(e, t, n) {
                        var r = {
                                audio: {
                                    width: {
                                        m: 350,
                                        s: 120
                                    },
                                    height: {
                                        m: 0,
                                        s: 0
                                    }
                                },
                                video: {
                                    width: {
                                        m: 350,
                                        s: 120
                                    },
                                    height: {
                                        m: 150,
                                        s: 100
                                    }
                                }
                            } [t],
                            i = e.clientWidth || (null == n ? void 0 : n.width),
                            a = e.clientHeight || (null == n ? void 0 : n.height),
                            o = "";
                        i < r.width.m && (o = "m", i < r.width.s && (o = "s")), a < r.height.m && (o = "m", a < r.height.s && (o = "s")), e.setAttribute("class", o)
                    }, this.renderMediaShape = function(e) {
                        var n = e.shape,
                            r = e.renderSize,
                            i = e.trans,
                            a = e.canvas,
                            o = e.svgRoot,
                            s = e.shapeObj;
                        return Gs ? t.renderForeignObjectMode(n, r, s) : (window.APP.isWebMode() && window.requestAnimationFrame((function() {
                            t.renderUIMode(n, i, a, o, s, r)
                        })), t.renderUIMode(n, i, a, o, s, r))
                    }, this.initUIMode = function(e) {
                        t.canvas = e.canvas, t.instanceRoot = document.createElement("div"), t.instanceRoot.classList.add("media-shape-root"), t.instanceRoot.style.cssText = "position: absolute; pointer-events: none; top: 0; left: 0; bottom: 0; right: 0; overflow: hidden;", t.canvas.insertBefore(t.instanceRoot, t.canvas.firstChild)
                    }, this.renderUIMode = function(e, n, r, i, a, o) {
                        var s = "shape_".concat(e.shape_tree_type, "_").concat(e.id),
                            l = t.instanceRoot.querySelector("div#".concat(s)),
                            c = o.width,
                            d = o.height,
                            h = t.getShapePosition(s);
                        if (h) {
                            if (h.width = c, h.height = d, l) t.updateInstance(l, h);
                            else {
                                var u = t.createInstance(e, s, h);
                                t.instanceList.set(e.id, u), l = u.instance
                            }
                            t.addSizeLabel(l, e.mediaData.type)
                        }
                    }, this.updateUIMode = function() {
                        t.instanceList.forEach((function(e, n) {
                            var r = e.shapeNodeId,
                                i = t.canvas.querySelector("g#".concat(r)),
                                a = t.instanceRoot.querySelector("div#".concat(r));
                            if (a && !i) t.instanceRoot.removeChild(a), t.instanceList.delete(n);
                            else {
                                var o = t.getShapePosition(r);
                                o && t.updateInstance(a, o)
                            }
                        }))
                    }, this.renderForeignObjectMode = function(e, n, r) {
                        var i, a, o = r.svgNode,
                            s = o.querySelector("#image"),
                            l = o.querySelector("foreignObject");
                        if (s && !l) {
                            l = t.initForeignObject(n.height, n.width), s.appendChild(l), t.instanceRoot = l;
                            var c = ys.a.createRef();
                            if (ws.a.render(ys.a.createElement(Us, {
                                    shape: e,
                                    ref: c
                                }), l), null === (a = null === (i = window.APP) || void 0 === i ? void 0 : i.data) || void 0 === a ? void 0 : a.selection.selContext.isInHeaderFooter) {
                                var d = t.instanceRoot.firstChild;
                                null == d || d.classList.add("disabled")
                            }
                            t.instanceList.set(e.id, {
                                playerRef: c
                            })
                        }
                        l && e.mediaData && t.addSizeLabel(l, e.mediaData.type, n)
                    }, this.initForeignObject = function(e, t) {
                        var n = document.createElementNS("http://www.w3.org/2000/svg", "foreignObject");
                        return n.setAttribute("width", t), n.setAttribute("height", e), n.setAttribute("style", "box-shadow: 0px 1px 4px 0px rgba(13, 13, 13, 0.1);"), n
                    }, this.init(e)
                },
                Vs = n("0470"),
                Xs = n("f0c6");
            var qs = function(e, t, n) {
                    return function(e, t, n) {
                        return e.customData.checkBoxFormCreated || (t.addDefString('<symbol id="checkboxform-unchecked" viewBox="0 0 14 14">\n        <rect x="1" y="1" width="12" height="12" fill="none" stroke-width="0.5"/>\n    </symbol>'), t.addDefString('<symbol id="checkboxform-checked" viewBox="0 0 14 14">\n        <rect x="1" y="1" width="12" height="12" fill="none" stroke-width="0.5"/>\n        <line x1="1" y1="1" x2="13" y2="13" stroke-width="0.5"/>\n        <line x1="13" y1="1" x2="1" y2="13" stroke-width="0.5"/>\n    </symbol>'), e.customData.checkBoxFormCreated = !0), n ? "checkboxform-checked" : "checkboxform-unchecked"
                    }(e, t, n)
                },
                Ys = "background",
                Zs = "header-footer",
                Qs = "main",
                Js = "custom-mark",
                Ks = "uilcontrol",
                $s = "uilcatalog",
                el = "wmk",
                tl = "ink",
                nl = "compare",
                rl = T.isMobile ? 0 : 1,
                il = function() {
                    function e(t) {
                        var n = t.workspace,
                            r = t.container,
                            i = t.layout,
                            a = t.data,
                            s = t.isForce,
                            l = t.screenshotMode;
                        o()(this, e), this.shapeManager = no.a.getInstance(), this.layout_index = i.layout_index, this.container = r, this.workspace = n, this.data = a, this.rect = {}, this.lineTextureId = [], this.create(), this.refreshCvs(s, !1, l)
                    }
                    return l()(e, [{
                        key: "create",
                        value: function() {
                            this.canvas_unit = Object(ro.d)({
                                type: "div",
                                classname: "canvas-unit",
                                style: "position: absolute;\n                    background: #fff;\n                    box-shadow: var(--kd-box-shadow-small);\n                    border: " + rl + "px solid var(--kd-color-line-light)"
                            }), this.checkEyeProtectMode(), this.rootSvg = new to.a({
                                ctx: Object(io.a)()
                            });
                            var e = Object(ro.d)({
                                    type: "div",
                                    classname: "wps-custom-shadow-root",
                                    style: "position: inherit;"
                                }),
                                t = Object(ao.b)(e);
                            (t || this.canvas_unit).appendChild(this.rootSvg.getSvg()), t && this.canvas_unit.appendChild(e), T.isMobile && (this.page_number = Object(ro.d)({
                                type: "div",
                                classname: "page-num",
                                text: this.index + 1
                            }), this.canvas_unit.appendChild(this.page_number)), this.container.appendChild(this.canvas_unit)
                        }
                    }, {
                        key: "destroy",
                        value: function() {
                            this.container.removeChild(this.canvas_unit)
                        }
                    }, {
                        key: "createWebshapeDrawingContainer",
                        value: function() {
                            this.webshapeDraw = new oo.a({
                                canvas_unit: this.canvas_unit,
                                svgRoot: this.rootSvg.getSvg(),
                                pageNum: this.layout_index
                            })
                        }
                    }, {
                        key: "renderMediaShape",
                        value: function(e) {
                            this.mediaShapeBase || (this.mediaShapeBase = new Hs({
                                canvas: this.canvas_unit,
                                svgRoot: this.rootSvg.getSvg(),
                                pageNum: this.layout_index
                            })), this.mediaShapeBase.renderMediaShape(e)
                        }
                    }, {
                        key: "reSize",
                        value: function(e) {
                            var t = e.x,
                                n = e.y,
                                r = e.width,
                                i = e.height;
                            if (t !== this.rect.x || n !== this.rect.y || r !== this.rect.width || i !== this.rect.height) {
                                this.rootSvg.reSize({
                                    width: r,
                                    height: i
                                });
                                var a = this.rootSvg.getLayoutSize();
                                if (Yr.a.dispatchEvent(Yr.a.names.DOC_TYPO_UPDATE_CANVAS_POSITION, {
                                        index: this.layout_index,
                                        left: t,
                                        width: a.width
                                    }), Object.assign(this.canvas_unit.style, {
                                        left: Math.max(Math.round(t) - rl, 0) + "px",
                                        top: Math.max(Math.round(n) - rl, 0) + "px",
                                        width: a.width + 2 * rl + "px",
                                        height: a.height + 2 * rl + "px"
                                    }), Object.assign(this.rect, {
                                        width: a.width,
                                        height: a.height,
                                        left: t,
                                        top: n,
                                        x: t,
                                        y: n,
                                        right: t + a.width,
                                        bottom: n + a.height
                                    }), Ce.resizeLineBreak(this.rootSvg), function(e) {
                                        if (e) {
                                            var t = B.a.getZoom(),
                                                n = t && t >= 1 ? 1 / t : 1,
                                                r = "scale(" + n + ", " + n + ")",
                                                i = e.findDefsG("tabBody", "g");
                                            i && i.setAttribute("transform", r)
                                        }
                                    }(this.rootSvg), Vr.fixBkmkMarkWidth(), this.page_number) {
                                    var o = this.page_number.classList.contains("page-number-hidden");
                                    a.width > 0 && a.height > 0 ? o && this.page_number.classList.remove("page-number-hidden") : o || this.page_number.classList.add("page-number-hidden")
                                }
                                this._noScalePattern && this._noScalePattern.forEach((function(e) {
                                    Fi(e.pattern, e.width, e.height)
                                })), this.mediaShapeBase && this.mediaShapeBase.updateMediaShape()
                            }
                        }
                    }, {
                        key: "initCTXFragment",
                        value: function() {
                            var e = this,
                                t = this.rootSvg.__closestGroupOrSvg(),
                                n = function(n) {
                                    return e.rootSvg.saveAndRestore(n, Object(nr.b)(n, t)).ctx
                                };
                            this.background = n(Ys), this.hfCtx = n(Zs), this.context = n(Qs), this.customMarkCtx = n(Js), this.uilcontrolCtx = n(Ks), this.uilcatalogCtx = n($s), this.watermarkCtx = n(el), this.inkCtx = n(tl), this.compareCtx = n(nl)
                        }
                    }, {
                        key: "onError",
                        value: function() {}
                    }, {
                        key: "bindLayoutPage",
                        value: function(e) {
                            var t = !1,
                                n = this.workspace.canvasHandler.layoutPage2Canvas;
                            return this.lastRenderLayoutPage && e !== this.lastRenderLayoutPage && (this.lastRenderLayoutPage.cleanRenderInfo(), n.delete(this.lastRenderLayoutPage), t = !0), e && n.set(e, this), this.lastRenderLayoutPage = e, t
                        }
                    }, {
                        key: "reuse",
                        value: function(e, t, n) {
                            this.canvas_unit.classList.contains("doc-pending-canvas-unit") && this.canvas_unit.classList.remove("doc-pending-canvas-unit"), this.layout_index = e.layout_index, this.refreshCvs(t, !1, n)
                        }
                    }, {
                        key: "pend",
                        value: function() {
                            this.layout_index = -1, this.canvas_unit.classList.contains("doc-pending-canvas-unit") || this.canvas_unit.classList.add("doc-pending-canvas-unit"), this.bindLayoutPage(null), this.clean()
                        }
                    }, {
                        key: "refreshCvs",
                        value: function(e, t, n) {
                            if (this.index < 0) return this.clean(), void(this.lastRenderLayoutPage && (this.lastRenderLayoutPage.cleanRenderInfo(), this.lastRenderLayoutPage = null));
                            var r = this.vpsc_outer_rect,
                                i = window.APP.isMultiPageMode;
                            if (this.workspace.config.zoom < 1 && !i) {
                                var a = this.container.clientWidth;
                                r.left = (a - r.width) / 2
                            }
                            if (this.reSize({
                                    x: r.left,
                                    y: r.origin.y,
                                    width: this.outerRect.size.width,
                                    height: this.outerRect.size.height
                                }), t) this._renderSelectionCanvasAndUI();
                            else {
                                var o = !n && this.bindLayoutPage(this.layoutPage);
                                (e || o) && (this.layoutPage && this.layoutPage.cleanRenderInfo(), this.clean()), this._render(e, n)
                            }
                        }
                    }, {
                        key: "getBoundRect",
                        value: function() {
                            return this.rect
                        }
                    }, {
                        key: "_render",
                        value: function(e, t) {
                            this.initCTXFragment(), this._renderLayoutPage(t), this._renderPageNum(), window.APP.isCompareMode && this.renderCompareHightlight()
                        }
                    }, {
                        key: "_renderPageNum",
                        value: function() {
                            this.page_number && (this.page_number.textContent = this.index + 1)
                        }
                    }, {
                        key: "_renderLayoutPage",
                        value: function(e) {
                            this.webshapeDraw && this.webshapeDraw.clearWebshape(), this.mediaShapeBase && this.mediaShapeBase.clearMediaShape();
                            var t = this.layoutPage;
                            t && !t.isMoc && (this.data.typoinfo.composeProcessLayout(t), new Ea(this, t, this.data).render(e));
                            if (this.isInHeaderFooter = this.data.selection.selContext.isInHeaderFooter, this.shapeIdxPathOfTextbox = this.data.selection.selContext.shapeIdxPathOfTextbox, this.shapeIdxPathOfTextbox) {
                                var n = this.data.selection.selShapes[0].rect,
                                    r = n.left,
                                    i = n.top,
                                    a = n.right,
                                    o = n.bottom;
                                this.shapeRectForTextBox = {
                                    left: r,
                                    top: i,
                                    right: a,
                                    bottom: o
                                }
                            } else this.shapeRectForTextBox = null;
                            this.isCooperationMode = window.APP.isCooperationMode, this.isReadOnly = window.APP.isReadOnly()
                        }
                    }, {
                        key: "_renderSelectionCanvasAndUI",
                        value: function() {
                            var e = this,
                                t = this.layoutPage;
                            if (t) {
                                this._cleanUilcontrolCtx(!1), this._cleanUilcatalogCtx(!1);
                                var n = new Ea(this, t, this.data);
                                ya({
                                    layoutPage: t,
                                    ctx: this.customMarkCtx,
                                    funcGetCanvasUnit: function() {
                                        return e
                                    }
                                }), n.renderUILControl(), n.renderUILCatalog(), this._updateRevisionActive(), this._updateDocumentFieldActive()
                            }
                        }
                    }, {
                        key: "cleanDef",
                        value: function() {
                            var e;
                            delete this.__spellcheckPattern, delete this.__watermarkPattern, delete this.taskListTodoUseId, delete this.taskListDoneUseId, delete this.tabUseId, delete this.circleBullet, delete this.rhombusBullet, delete this.head2RightBullet, delete this.checkbldBullet, delete this.squareBullet, delete this.xrhombusBullet, delete this.cuspopenBullet, delete this.__contentControlPattern, e = this, Object.values(za).forEach((function(t) {
                                return delete e[t]
                            })), delete this.__contentControlLimitAreaPattern, this.lineTextureId = [], delete this.__shdPattern, delete this._noScalePattern, delete this._customData
                        }
                    }, {
                        key: "_cleanUilcontrolCtx",
                        value: function(e) {
                            this.uilcontrolCtx && this.uilcontrolCtx.clear(e)
                        }
                    }, {
                        key: "_cleanUilcatalogCtx",
                        value: function(e) {
                            this.uilcatalogCtx && this.uilcatalogCtx.clear(e)
                        }
                    }, {
                        key: "_updateRevisionActive",
                        value: function() {
                            this._revisionSvgNodeManager && this._revisionSvgNodeManager.updateActive()
                        }
                    }, {
                        key: "_updateDocumentFieldActive",
                        value: function() {
                            this._documentFieldSvgNodeManager && this._documentFieldSvgNodeManager.updateActive()
                        }
                    }, {
                        key: "clean",
                        value: function() {
                            this._revisionSvgNodeManager && (this._revisionSvgNodeManager = null), this._commentSvgNodeManager && (this._commentSvgNodeManager = null), this._documentFieldSvgNodeManager && (this._documentFieldSvgNodeManager = null), this._spellCheckSvgNodeManager && (this._spellCheckSvgNodeManager.unLoadResouce(), this._spellCheckSvgNodeManager = null), this._controlSvgNodeManager && (this._controlSvgNodeManager = null), this.rootSvg.clear(), this.cleanDef()
                        }
                    }, {
                        key: "onRemoveLineRenderInfos",
                        value: function(e) {
                            this._documentFieldSvgNodeManager && this._documentFieldSvgNodeManager.onRemoveLineRenderInfos(e), this._revisionSvgNodeManager && this._revisionSvgNodeManager.onRemoveLineRenderInfos(e), this._commentSvgNodeManager && this._commentSvgNodeManager.onRemoveLineRenderInfos(e), this._spellCheckSvgNodeManager && this._spellCheckSvgNodeManager.onRemoveLineRenderInfos(e), this._controlSvgNodeManager && this._controlSvgNodeManager.onRemoveLineRenderInfos(e)
                        }
                    }, {
                        key: "getTaskListUseId",
                        value: function(e) {
                            return Ba(e, this, this.rootSvg)
                        }
                    }, {
                        key: "getTabUseId",
                        value: function() {
                            return Da(this, this.rootSvg)
                        }
                    }, {
                        key: "getSpellCheckPattern",
                        value: function() {
                            return Ga(this, this.rootSvg)
                        }
                    }, {
                        key: "getWatermarkPattern",
                        value: function(e) {
                            return Xa(e, this, this.rootSvg)
                        }
                    }, {
                        key: "getCloudFileId",
                        value: function(e) {
                            return Ua(e, this, this.rootSvg)
                        }
                    }, {
                        key: "getBulletListId",
                        value: function(e) {
                            return ja(e, this, this.rootSvg)
                        }
                    }, {
                        key: "getCtrlPermissionAreaPattern",
                        value: function() {
                            return qa(this, this.rootSvg)
                        }
                    }, {
                        key: "getCtrlLimitAreaPattern",
                        value: function() {
                            return Ya(this, this.rootSvg)
                        }
                    }, {
                        key: "getLineTextureId",
                        value: function(e, t) {
                            return lo(e, t, this, this.rootSvg)
                        }
                    }, {
                        key: "getShdPattern",
                        value: function(e, t, n) {
                            return gs(e, t, n, this, this.rootSvg)
                        }
                    }, {
                        key: "getCheckBoxFormId",
                        value: function(e) {
                            return qs(this, this.rootSvg, e)
                        }
                    }, {
                        key: "addNoScalePattern",
                        value: function(e, t, n) {
                            this._noScalePattern || (this._noScalePattern = []), this._noScalePattern.push({
                                pattern: e,
                                width: t,
                                height: n
                            })
                        }
                    }, {
                        key: "renderCompareHightlight",
                        value: function() {
                            if (this.layoutPage) {
                                var e = Object(Vs.c)(this.layoutPage, this.data.doc, this.data.typoinfo),
                                    t = [];
                                Object.keys(e).forEach((function(n) {
                                    var r = e[n],
                                        i = r.type,
                                        a = r.rects;
                                    a[0] && t.push({
                                        id: n,
                                        type: i,
                                        rects: a[0].subRects
                                    })
                                })), Object(Xs.a)(t, !1, this.compareCtx)
                            }
                        }
                    }, {
                        key: "checkEyeProtectMode",
                        value: function() {
                            this.workspace.app.isPCMode() && this.workspace.isEyeProtectMode() ? Object(ao.a)(this.canvas_unit, "w-page-eye-protect-mode") : Object(ao.i)(this.canvas_unit, "w-page-eye-protect-mode")
                        }
                    }, {
                        key: "pageSvg",
                        get: function() {
                            return this.rootSvg.getSvg()
                        }
                    }, {
                        key: "index",
                        get: function() {
                            return this.layout_index
                        }
                    }, {
                        key: "layoutPage",
                        get: function() {
                            return this.layout_index >= 0 && this.layout_index < this.data.typoinfo.pageCount ? this.data.typoinfo.getLayoutPageCache(this.layout_index) : null
                        }
                    }, {
                        key: "outerRect",
                        get: function() {
                            var e = this.data.typoinfo.outer_rects[this.layout_index],
                                t = e.left,
                                n = e.top,
                                r = e.width,
                                i = e.height;
                            return _.a.initByOriginAndSize({
                                x: t,
                                y: n
                            }, {
                                width: r,
                                height: i
                            })
                        }
                    }, {
                        key: "vpsc_outer_rect",
                        get: function() {
                            return this.outerRect.vpsc_rect
                        }
                    }, {
                        key: "revisionSvgNodeManager",
                        get: function() {
                            return this._revisionSvgNodeManager || (this._revisionSvgNodeManager = new La(this.data)), this._revisionSvgNodeManager
                        }
                    }, {
                        key: "commentSvgNodeManager",
                        get: function() {
                            return this._commentSvgNodeManager || (this._commentSvgNodeManager = new Oa), this._commentSvgNodeManager
                        }
                    }, {
                        key: "documentFieldSvgNodeManager",
                        get: function() {
                            return this._documentFieldSvgNodeManager || (this._documentFieldSvgNodeManager = new eo), this._documentFieldSvgNodeManager
                        }
                    }, {
                        key: "spellCheckSvgNodeManager",
                        get: function() {
                            return this._spellCheckSvgNodeManager || (this._spellCheckSvgNodeManager = new Aa), this._spellCheckSvgNodeManager
                        }
                    }, {
                        key: "controlSvgNodeManager",
                        get: function() {
                            return this._controlSvgNodeManager || (this._controlSvgNodeManager = new Za), this._controlSvgNodeManager
                        }
                    }, {
                        key: "customData",
                        get: function() {
                            return this._customData || (this._customData = {}), this._customData
                        }
                    }]), e
                }(),
                al = n("27f1"),
                ol = n.n(al);

            function sl(e, t) {
                var n = t.pos,
                    r = n + t.len,
                    i = [];
                e.lines.forEach((function(e) {
                    if (e.layoutType === pr.c.TextLine) {
                        var t = e.range.pos,
                            a = e.range.len + t;
                        n >= a || r <= t || i.push(e.renderInfo)
                    }
                }));
                for (var a = e.parent; a && a instanceof yr.c;) {
                    var o = a.parent;
                    i.push(o.renderInfo), a = o.parent
                }
                return i
            }

            function ll(e, t, n) {
                if (e instanceof g.e && e.svgNode) return Object(oi.c)(e.svgNode, t, n);
                if (e instanceof yr.c) {
                    var r = e.renderInfo && e.renderInfo.renderSvgs && e.renderInfo.renderSvgs[t];
                    if (r) return n.enterChildCtxByNode(r);
                    var i = ll(e.parent, t, n),
                        a = e,
                        o = a.parent,
                        s = a.rect,
                        l = s.top,
                        c = s.left,
                        d = s.width,
                        h = s.height;
                    if (c += o.rect.left, a.merge_type === yr.e.FIRST) {
                        var u = Object(wr.i)(a);
                        if (u && u.parent) h = u.parent.rect.bottom - o.rect.top
                    }
                    var f = i.saveAndRestore();
                    return r = f.node, (i = f.ctx).clipRect(c, l, d, h), e.renderInfo.renderSvgs || (e.renderInfo.renderSvgs = {}), e.renderInfo.renderSvgs[t] = r, i
                }
                if (e instanceof Lr.a) {
                    var v = e.renderInfo && e.renderInfo.renderSvgs && e.renderInfo.renderSvgs[t];
                    if (v) return n.enterChildCtxByNode(v);
                    var p = ll(e.parent, t, n),
                        m = e.rect.top,
                        y = p.saveAndRestore();
                    v = y.node, (p = y.ctx).translate(0, m), e.renderInfo.renderSvgs || (e.renderInfo.renderSvgs = {}), e.renderInfo.renderSvgs[t] = v;
                    var b = e.parent.renderInfo;
                    return b.renderUnits[t] || (b.renderUnits[t] = []), b.renderUnits[t].push({
                        y: m,
                        lineRenderInfos: [e.renderInfo],
                        svgNode: v
                    }), p
                }
                var w = e.renderInfo && e.renderInfo.renderSvgs && e.renderInfo.renderSvgs[t];
                if (w) return n.enterChildCtxByNode(w);
                var x = ll(e.parent, t, n),
                    k = x.saveAndRestore();
                w = k.node, x = k.ctx;
                var S = e,
                    _ = S.textflow,
                    C = _.rotate,
                    P = _.scale,
                    I = lr.a.copy(S.coororigin_pos2parent || S.position2parent || {
                        x: 0,
                        y: 0
                    });
                return e.parent instanceof yr.c && (I = lr.a.add(I, e.parent.position2parent, e.parent.cell2page_offset, {
                    x: e.parent.parent.rect.left,
                    y: 0
                })), x.translate(Math.round(I.x), Math.round(I.y)), x.rotate(C), x.scale(P.x, P.y), e.renderInfo.renderSvgs || (e.renderInfo.renderSvgs = {}), e.renderInfo.renderSvgs[t] = w, x
            }
            var cl = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, null, [{
                        key: "isCard",
                        value: function(e, t, n) {
                            return n <= 0 || 1 === n && e.getText(t, n).charCodeAt(0) === V.b
                        }
                    }, {
                        key: "setHover",
                        value: function(e, t) {
                            t.childNodes && t.childNodes[0] && t.childNodes[0].setAttribute("fill-opacity", e ? .5 : .2)
                        }
                    }, {
                        key: "isPara",
                        value: function(e, t) {
                            var n = T.isMobile ? e.id : e.rc_id;
                            return t && t.length > 0 && t.indexOf(n) > -1
                        }
                    }, {
                        key: "updateColor",
                        value: function(e, t) {
                            e.childNodes && e.childNodes[0] && e.childNodes[0].setAttribute("fill", t)
                        }
                    }, {
                        key: "updateUnderlineStroke",
                        value: function(e, t) {
                            e.childNodes && e.childNodes[0] && e.childNodes[0].setAttribute("stroke", t)
                        }
                    }, {
                        key: "updateComment",
                        value: function(t, n, r) {
                            var i = n.selection,
                                a = i.activeCommentParaData,
                                o = i.hoverCommentParaData,
                                s = n.typoinfo,
                                l = !0,
                                c = window.APP.typoMode;
                            l = c !== Rr.a.MODE_PAGINATION && (c === Rr.a.MODE_MOBILE ? (!window.APP.workspace.revisionComment.isShowComment || window.APP.isCardMode) && t && t.length : t && t.length), t.forEach((function(t) {
                                var n = t.body.comment,
                                    i = [t.range || {
                                        pos: n.pos,
                                        len: n.len
                                    }],
                                    c = e.isPara(t, a),
                                    d = o && o.length > 0 && o.indexOf(t.rc_id) > -1,
                                    h = t.color,
                                    u = "commentParagraph";
                                Object(nr.i)(i, s).forEach((function(n) {
                                    var a = null;
                                    if (n.viewPage.svgNode && !n.viewPage.isUpdate && (a = r(n.viewPage)), n.range && n.viewPage.svgNode && a) {
                                        var o = a.commentSvgNodeManager,
                                            s = o.getComment(n, t.rc_id);
                                        if (s) {
                                            var f = s.svgNode;
                                            s.color !== h && (e.updateColor(f, h), s.color = h), e.setHover(c || d, f)
                                        } else if (l) {
                                            var v = n.renderInfo,
                                                g = v.renderUnits[u] || [],
                                                p = sl(n, i[0]);
                                            if (p.length) {
                                                var m = p[0].y,
                                                    y = Object(nr.f)(i, n, !1, !0, nr.a.LINE_TEXT_HEIGHT, -m);
                                                if (y) {
                                                    var b = ll(n, u, a.rootSvg),
                                                        w = {
                                                            svgNode: b.save(),
                                                            y: m,
                                                            lineRenderInfos: p
                                                        };
                                                    b.translate(0, m);
                                                    var x = Object(nr.o)(y, b, h, !1);
                                                    o.setComment(n, t.rc_id, x, h, p), b.restore(), g.push(w), e.setHover(c || d, x)
                                                }
                                            }
                                            g.length && (v.renderUnits[u] = g)
                                        }
                                        var k = o.getCommentCard(n, t.rc_id);
                                        if (c) {
                                            if (k) return void(k.color !== h && (e.updateColor(k.svgNode, h), k.color = h));
                                            var S = sl(n, i[0]);
                                            if (!S.length) return;
                                            var _ = n.renderInfo,
                                                C = _.renderUnits[u] || [],
                                                P = ll(n, u, a.rootSvg),
                                                I = S[0].y,
                                                R = {
                                                    y: I,
                                                    lineRenderInfos: S,
                                                    svgNode: P.save()
                                                };
                                            P.translate(0, I);
                                            var M = Object(nr.n)(i, n, h, P, -I);
                                            P.restore(), C.push(R), _.renderUnits[u] = C, o.setCommentCard(n, t.rc_id, M, h, S)
                                        } else if (k) {
                                            var T = n.renderInfo.renderUnits[u] || [],
                                                N = k.svgNode.parentNode,
                                                E = T.findIndex((function(e) {
                                                    return e.svgNode === N
                                                }));
                                            if (o.deleteCommentCard(n, t.rc_id, k.svgNode), E >= 0) {
                                                try {
                                                    N.parentNode.removeChild(N)
                                                } catch (e) {}
                                                T.splice(E, 1)
                                            }
                                        }
                                    }
                                }))
                            }))
                        }
                    }, {
                        key: "updateCommentUnderline",
                        value: function(t, n, r) {
                            var i = n.selection,
                                a = i.activeCommentParaData,
                                o = i.hoverCommentParaData,
                                s = n.typoinfo,
                                l = [];
                            t.forEach((function(t) {
                                var n = t.body.comment,
                                    i = [t.range || {
                                        pos: n.pos,
                                        len: n.len
                                    }],
                                    c = "commentParagraph",
                                    d = Object(nr.i)(i, s),
                                    h = e.isPara(t, a),
                                    u = o && o.length > 0 && o.indexOf(t.rc_id) > -1,
                                    f = h || u,
                                    v = t.isDone ? "#BFC4CC" : "#F1A100",
                                    g = t.isHide,
                                    p = !1;
                                d.forEach((function(n) {
                                    var a = null;
                                    if (n.viewPage.svgNode && !n.viewPage.isUpdate && (a = r(n.viewPage)), n.range && n.viewPage.svgNode && a) {
                                        var o = a.commentSvgNodeManager,
                                            s = o.getCommentUnderline(n, t.rc_id),
                                            l = o.getCommentSelected(n, t.rc_id);
                                        if (g) {
                                            if (s) {
                                                var d = s.svgNode;
                                                e.updateUnderlineStroke(d, "none")
                                            }
                                            if (l) {
                                                var h = l.svgNode;
                                                e.updateColor(h, "none")
                                            }
                                        } else {
                                            if (s) {
                                                var u = s.svgNode;
                                                s.color !== v && (e.updateUnderlineStroke(u, v), s.color = v)
                                            } else {
                                                var m = n.renderInfo,
                                                    y = m.renderUnits[c] || [],
                                                    b = sl(n, i[0]);
                                                if (b.length) {
                                                    var w = b[0].y,
                                                        x = Object(nr.j)(i, n, !1, !0, nr.a.LINE_TEXT_HEIGHT, -w);
                                                    if (x) {
                                                        var k = ll(n, c, a.rootSvg),
                                                            S = {
                                                                svgNode: k.save(),
                                                                y: w,
                                                                lineRenderInfos: b
                                                            };
                                                        k.translate(0, w);
                                                        var _ = Object(nr.p)(x, k, v);
                                                        o.setCommentUnderline(n, t.rc_id, _, v, b), k.restore(), y.push(S)
                                                    }
                                                }
                                                y.length && (m.renderUnits[c] = y)
                                            }
                                            if (l) {
                                                var C = l.svgNode;
                                                e.updateColor(C, f ? v : "none")
                                            } else if (f) {
                                                var P = n.renderInfo,
                                                    I = P.renderUnits[c] || [],
                                                    R = sl(n, i[0]);
                                                if (R.length) {
                                                    var M = R[0].y,
                                                        T = Object(nr.f)(i, n, !1, !0, nr.a.LINE_CONTENT_HEIGHT, -M);
                                                    if (T) {
                                                        var N = ll(n, c, a.rootSvg),
                                                            E = {
                                                                svgNode: N.save(),
                                                                y: M,
                                                                lineRenderInfos: R
                                                            };
                                                        N.translate(0, M);
                                                        var L = Object(nr.o)(T, N, v, !1);
                                                        o.setCommentSelected(n, t.rc_id, L, v, R), N.restore(), I.push(E)
                                                    }
                                                }
                                                I.length && (P.renderUnits[c] = I)
                                            }
                                            p = !0
                                        }
                                    }
                                })), p && l.push(t)
                            })), e.updateCommentsTip(l)
                        }
                    }, {
                        key: "updateCommentsTip",
                        value: function(e) {
                            Yr.a.dispatchEvent(Yr.a.comments.ON_COMMENTS_SVG_UPDATE, {
                                comments: e
                            })
                        }
                    }]), e
                }(),
                dl = function() {
                    function e() {}
                    return e.renderFilletPath = function(e, t, n) {
                        t.beginPath({
                            fill: n
                        }), e.forEach((function(e) {
                            e.forEach((function(n, r) {
                                var i = n,
                                    a = n;
                                0 === r ? (i = e[e.length - 1], a = e[r + 1]) : r === e.length - 1 ? (i = e[r - 1], a = e[0]) : (i = e[r - 1], a = e[r + 1]);
                                var o = Object(A.b)(n, i, a, 2);
                                if (o) {
                                    var s = o.x,
                                        l = o.y,
                                        c = o.arc2x,
                                        d = o.arc2y,
                                        h = o.sweepFlag;
                                    0 === r ? t.moveTo(c, d) : (t.lineTo(s, l), t.arcTo(2, 2, 0, 0, h, c, d))
                                } else 0 === r ? t.moveTo(n.x, n.y) : t.lineTo(n.x, n.y)
                            }))
                        })), t.closePath(), t.lineWidth = 0, t.stroke(), t.restore()
                    }, e.render = function(t, n) {
                        var r = t.typoinfo,
                            i = "protection-control";
                        window.APP.formatContentController.getAllControls(!0).forEach((function(t) {
                            var a = t.extensionData,
                                o = t.begin,
                                s = t.end,
                                l = t.id;
                            if (a && a.permissionList && a.permissionList.length > 0) {
                                var c = [{
                                    pos: o,
                                    len: s - o
                                }];
                                Object(nr.i)(c, r).forEach((function(t) {
                                    var r = null;
                                    if (t.viewPage.svgNode && !t.viewPage.isUpdate && (r = n(t.viewPage)), t.range && t.viewPage.svgNode && r) {
                                        var a = r.getCtrlPermissionAreaPattern();
                                        if (a) {
                                            var o = r.controlSvgNodeManager;
                                            if (!o.getControl(t, l)) {
                                                var s = t.renderInfo,
                                                    d = s.renderUnits[i] || [],
                                                    h = sl(t, c[0]);
                                                if (h.length) {
                                                    var u = h[0].y,
                                                        f = Object(nr.f)(c, t, !1, !0, nr.a.LINE_TEXT_HEIGHT, -u);
                                                    if (f) {
                                                        var v = ll(t, i, r.rootSvg),
                                                            g = {
                                                                svgNode: v.save(),
                                                                y: u,
                                                                lineRenderInfos: h
                                                            };
                                                        v.translate(0, u);
                                                        var p = v.save();
                                                        e.renderFilletPath(f, v, "url(#".concat(a.patternId, ")")), o.setControl(t, l, p, h), v.restore(), d.push(g)
                                                    }
                                                }
                                                d.length && (s.renderUnits[i] = d)
                                            }
                                        }
                                    }
                                }))
                            }
                        }))
                    }, e
                }(),
                hl = n("36d2"),
                ul = n("b1c9"),
                fl = n("44b4");

            function vl(e) {
                var t = e.mainPage,
                    n = e.funcGetCanvasUnit,
                    r = function(e) {
                        var t = e.range && window.APP.customRenderManager.highlight.getRangesByRange(e.range) || [];
                        return Object(A.c)(t, e)
                    }(t);
                if (!r.length) return !1;
                var i = n(Object(Pa.a)(t)),
                    a = !1;
                return r.forEach((function(e) {
                    var t, n, r = Object(nr.f)([e], e.textPage, void 0, void 0, nr.a.LINE_TEXT_HEIGHT);
                    if (r && r.length) {
                        var o = Object(nr.e)(e.textPage),
                            s = Object(oi.c)(o[0].svgNode, "custom-highlight", i.rootSvg),
                            l = s.currentNode;
                        Object(nr.s)([r, s], s, o, (function(t, n) {
                            Object(nr.r)(t, n, e.color), a = !0
                        })), t = l, (n = window.APP.workspace.selectionSvgs) || (n = window.APP.workspace.selectionSvgs = []), n.indexOf(t) < 0 && n.push(t)
                    }
                })), a
            }
            var gl = function() {
                    var e = window.__CONFIG__.wps.loafOptimize;
                    if (!(T.isIE || T.isWpsClient && T.isWindows)) try {
                        var t = new URL(window.location.href),
                            n = new URLSearchParams(t.search).get("wps_config_loaf_optimize");
                        n && (e = Object(xs.__assign)(Object(xs.__assign)({}, e), JSON.parse(n)))
                    } catch (e) {
                        console.error("failed to parse loaf optimize config from url", e)
                    }
                    return e
                }(),
                pl = Object(Y.j)(45),
                ml = new Q.a,
                yl = function() {
                    function e() {}
                    return e.render = function(e, t, n) {
                        var r, i = e.selection.getNormalRange(),
                            a = e.selection.begin.pos,
                            o = e.selection.end.pos;
                        if (a && o) {
                            a.position > o.position && (a = (r = [o, a])[0], o = r[1]);
                            var s = (a.line === o.line ? [a.line] : [a.line, o.line]).flatMap(this.collectFitTextInfo),
                                l = (null == s ? void 0 : s.filter((function(e) {
                                    return t = i, n = e.range, r = t.pos + t.len, a = n.pos + n.len, t.pos > n.pos && t.pos <= a || r > n.pos && r <= a;
                                    var t, n, r, a
                                }))) || [];
                            e.selection.activeFitText = l, l.forEach((function(e) {
                                var r = e.line,
                                    i = e.rect,
                                    a = Object(nr.h)(r),
                                    o = t(r.viewPage);
                                if (null == o ? void 0 : o.rootSvg) {
                                    var s = ll(a, "fit-text-underline", o.rootSvg);
                                    ae.renderSingleUnderline(s, Object(xs.__assign)(Object(xs.__assign)({
                                        underlineType: J.m,
                                        underlineWidth: pl,
                                        underlineColor: "#00ffff",
                                        linebase: r,
                                        lineSpacing: 0
                                    }, i), {
                                        yPos: i.yPos + .5
                                    })), n(s.currentNode)
                                }
                            }))
                        }
                    }, e.collectFitTextInfo = function(e) {
                        var t;
                        if (!e || !e.glyphGroupInfos) return [];
                        var n = e.range.begin,
                            r = e.baseline,
                            i = function(e) {
                                var t = e.papx || e.parent.papx;
                                if (t) {
                                    for (var n = e.parent, r = n.textflow; n && !r;) r = (n = n.parent).textflow;
                                    var i = !!r && r.isTransposeCoor;
                                    return Object(X.a)(t, i)
                                }
                            }(e);
                        return null === (t = e.glyphGroupInfos) || void 0 === t ? void 0 : t.reduce((function(t, a) {
                            var o = (null == a ? void 0 : a.chpx) || {},
                                s = o.fit_text_id,
                                l = o.fit_text;
                            if (!s) return t;
                            var c = a || {},
                                d = c.beginOffset,
                                h = c.endOffset,
                                u = c.x,
                                f = c.y,
                                v = c.metrics,
                                g = c.script_pos,
                                p = h - d,
                                m = t[t.length - 1],
                                y = {
                                    metrics: v,
                                    y: f,
                                    vertAlignMode: i,
                                    scriptPos: g
                                },
                                b = ml.calcYPos(y) + r;
                            return m && m.fit_text_id === s ? (m.range.len += p, m.rect.yPos = Math.max(m.rect.yPos, b)) : t.push({
                                fit_text_id: s,
                                fit_text: l,
                                range: {
                                    pos: n + d,
                                    len: p
                                },
                                rect: {
                                    yPos: b,
                                    startX: u,
                                    endX: u + Object(Y.j)(l)
                                },
                                line: e
                            }), t
                        }), [])
                    }, e
                }();

            function bl(e, t, n, r) {
                var i = window.APP.data,
                    a = window.APP.typoMode;
                i.selection.activeShapeIdxPath || function(e, t, n, r) {
                    var i = e.selection.getNormalRanges(),
                        a = e.selection.isManualRangeSelect || r !== Rr.a.MODE_MOBILE && r !== Rr.a.MODE_PAGINATION;
                    if (!i && !i.length) return;
                    if (a) {
                        Object(wr.b)(i, n.tableLineRanges, e.doc.datalogics.final.specTable).forEach((function(e, n) {
                            var r;
                            if (t(n.viewPage)) {
                                var i = (r = []).concat.apply(r, y()(e)),
                                    a = Object(nr.e)(n),
                                    o = Object(oi.c)(a[0].svgNode, "selection", t(n.viewPage).rootSvg),
                                    s = o.currentNode,
                                    l = Object(nr.k)(i);
                                Object(nr.s)([l, o], o, a, nr.u), Cl(s)
                            }
                        }))
                    }
                    if (e.selection.isAutoNumSelected) return void
                    function(e, t, n) {
                        var r = e.selection.begin.pos.line;
                        if (r && r.papx && r.papx.hasAutoNum()) {
                            if (r && r.auto_num_pos && r.auto_num && r.auto_num.line && r.auto_num.line.rect) {
                                var i = {
                                        left: r.auto_num_pos.x,
                                        top: r.rect.top,
                                        right: r.auto_num_pos.x + r.auto_num.line.rect.width,
                                        bottom: r.rect.top + r.rect.height
                                    },
                                    a = Object(nr.h)(r),
                                    o = Object(Pa.a)(a.viewPage),
                                    s = n(o),
                                    l = Object(nr.k)([i]);
                                if (l && l.length) {
                                    var c = Object(nr.e)(a).filter((function(e) {
                                        return !!e
                                    }));
                                    if (0 !== c.length && c[0].svgNode) {
                                        var d = Object(oi.c)(c[0].svgNode, "selection", s.rootSvg),
                                            h = d.currentNode;
                                        Object(nr.s)([l, d], d, c, nr.u), Cl(h)
                                    }
                                }
                            }
                            var u = r.papx,
                                f = u.list_id,
                                v = u.list_level,
                                g = [];
                            if (t.textLineRanges.forEachNode((function(e) {
                                    var t = e.line;
                                    t && t.auto_num && t.renderInfo && t.papx && t.papx.list_id === f && t.papx.list_level === v && t.auto_num_pos && t.auto_num.line && t.auto_num.line.rect && g.push(t)
                                })), g && 0 !== g.length) {
                                var p = new Map;
                                g.forEach((function(e) {
                                    if (!e.isFrameLine) {
                                        var t = Object(nr.h)(e);
                                        t && (p.has(t) || p.set(t, []), p.get(t).push({
                                            left: e.auto_num_pos.x,
                                            top: e.rect.top,
                                            right: e.auto_num_pos.x + e.auto_num.line.rect.width,
                                            bottom: e.rect.top + e.rect.height
                                        }))
                                    }
                                })), p.forEach((function(e, t) {
                                    var r = Object(Pa.a)(t.viewPage),
                                        i = n(r),
                                        a = Object(nr.k)(e);
                                    if (a && a.length) {
                                        var o = Object(nr.e)(t).filter((function(e) {
                                            return !!e
                                        }));
                                        if (0 !== o.length && o[0].svgNode) {
                                            var s = Object(oi.c)(o[0].svgNode, "selection", i.rootSvg),
                                                l = s.currentNode;
                                            Object(nr.s)([a, s], s, o, nr.u), Cl(l)
                                        }
                                    }
                                }))
                            }
                        }
                    }(e, n, t);
                    var o = Object(nr.i)(i, n),
                        s = e.selection.selectionComposingRenderCheck() && (r === Rr.a.MODE_PC || r === Rr.a.MODE_WEB);
                    o.forEach((function(e) {
                        var n = Object(Pa.a)(e.viewPage),
                            r = t(n);
                        if (r && n.svgNode && !n.isUpdate) {
                            var o = e.range;
                            if (!o) return;
                            var l = o.pos,
                                c = l + o.len,
                                d = i.filter((function(e) {
                                    return !(e.len <= 0 || e.pos >= c || e.pos + e.len <= l)
                                })),
                                h = s,
                                u = s ? nr.a.DEFAUL_HEIGHT : nr.a.LINE_HEIGHT;
                            window.APP.isInkMode && (u = nr.a.LINE_TEXT_HEIGHT);
                            var f = Object(nr.f)(d, e, a, h, u);
                            if (f && f.length) {
                                var v = Object(nr.e)(e),
                                    g = Object(oi.c)(v[0].svgNode, "selection", r.rootSvg),
                                    p = g.currentNode;
                                Object(nr.s)([f, g], g, v, nr.u), Cl(p)
                            }
                        }
                    }))
                }(i, r, e, a);
                var o = window.APP.editor && window.APP.editor.separatorLine.getActiveSeparatorLine();
                o && function(e, t, n) {
                    var r = Object(nr.h)(t.outer);
                    if (!r) return;
                    var i = r.viewPage;
                    i.isDecorativePage && (i = i.contentPage);
                    if (!i || i.isUpdate) return;
                    var a = n(i);
                    if (!a) return;
                    var o = Object(nr.e)(r),
                        s = Object(oi.c)(o[0].svgNode, "active-separator-line", a.rootSvg),
                        l = s.currentNode,
                        c = t.rect,
                        d = t.innerBoundary,
                        h = (r || {
                            textflow: {}
                        }).textflow.corX,
                        u = void 0;
                    switch (h) {
                        case "T2B":
                        case "B2T":
                            u = {
                                x: c.left + d.left - 10,
                                y: c.top + d.top - 8,
                                width: d.height + 10 + 10,
                                height: d.width + 8 + 8
                            };
                            break;
                        default:
                            u = {
                                x: c.left + d.left - 8,
                                y: c.top + d.top - 10,
                                width: d.width + 8 + 8,
                                height: d.height + 10 + 10
                            }
                    }
                    Object(nr.s)([u, s], s, o, (function(e, t) {
                        t.fillStyle = "rgba(59, 100, 252, 0.1)";
                        var n = Math.min(4, Math.min(e.width / 2, e.height / 2)),
                            r = e.x,
                            i = e.y,
                            a = r + e.width,
                            o = i + e.height;
                        t.beginPath(), t.moveTo(r, i + n), t.bezierCurveTo(r, i + n / 2, r + n / 2, i, r + n, i), t.lineTo(a - n, i), t.bezierCurveTo(a - n / 2, i, a, i + n / 2, a, i + n), t.lineTo(a, o - n), t.bezierCurveTo(a, o - n / 2, a - n / 2, o, a - n, o), t.lineTo(r + n, o), t.bezierCurveTo(r + n / 2, o, r, o - n / 2, r, o - n), t.closePath(), t.fill()
                    })), Cl(l)
                }(0, o.shape, r);
                var s = i.selection.activeOMath;
                s && function(e, t, n) {
                    if (!e) return;
                    var r = [e];
                    Object(nr.i)(r, n).forEach((function(e) {
                        var n = Object(Pa.a)(e.viewPage);
                        if (n.svgNode && !n.isUpdate) {
                            var i = Object(nr.f)(r, e, !1, !1, !1);
                            if (i && i.length) {
                                var a = Object(nr.e)(e),
                                    o = Object(oi.c)(a[0].svgNode, "selection", t(n).rootSvg),
                                    s = o.currentNode;
                                Object(nr.s)([i, o], o, a, nr.l), Cl(s)
                            }
                        }
                    }))
                }(s, r, e);
                var l = i.doc.findResults;
                l && l.length && function(e, t, n) {
                    Object(nr.i)(e, n).forEach((function(n) {
                        var r = Object(Pa.a)(n.viewPage);
                        if (r.svgNode && !r.isUpdate) {
                            var i = n.range;
                            if (!i) return;
                            var a = i.pos,
                                o = a + i.len,
                                s = e.filter((function(e) {
                                    return !(e.len <= 0 || e.pos >= o || e.pos + e.len <= a)
                                })),
                                l = Object(nr.f)(s, n);
                            if (l) {
                                var c = Object(nr.e)(n),
                                    d = Object(oi.c)(c[0].svgNode, "findHighlight", t(r).rootSvg),
                                    h = d.currentNode;
                                Object(nr.s)([l, d], d, c, nr.q), Cl(h)
                            }
                        }
                    }))
                }(l, r, e), Sl(i, a, n, r);
                var c = i.doc.recordHighlightRanges;
                c && c.length && (c.sort((function(e, t) {
                        return e.pos - t.pos
                    })), function(e, t, n, r) {
                        var i = r !== Rr.a.MODE_MOBILE && r !== Rr.a.MODE_PAGINATION;
                        if (i) {
                            var a = n.tableLineRanges,
                                o = new Map;
                            e.forEach((function(e) {
                                a.mapInRange(e.pos, e.pos + e.len, (function(e) {
                                    return e._node.line
                                }), b.b.strictIntersectTest).forEach((function(t) {
                                    t && t.tablecells && t.tablecells.forEach((function(n) {
                                        var r = Object(nr.d)(n, [e]),
                                            i = Object(Pa.a)(n.viewPage);
                                        if (i.svgNode && !i.isUpdate && r && r.width > 0 && r.height > 0) {
                                            var a = t.parent,
                                                s = o.get(a);
                                            s || (s = [], o.set(a, s)), s.push(r)
                                        }
                                    }))
                                }))
                            })), o.forEach((function(e, n) {
                                var r = Object(nr.e)(n),
                                    i = Object(oi.c)(r[0].svgNode, "recordHighlight", t(n.viewPage).rootSvg),
                                    a = i.currentNode,
                                    o = Object(nr.k)(e);
                                Object(nr.s)([o, i], i, r, nr.t), Cl(a)
                            }))
                        }
                        var s = window.APP.data.selection.selectionComposingRenderCheck() && (r === Rr.a.MODE_PC || r === Rr.a.MODE_WEB);
                        Object(nr.i)(e, n).forEach((function(n) {
                            var r = Object(Pa.a)(n.viewPage);
                            if (r.svgNode && !r.isUpdate) {
                                var a = n.range;
                                if (!a) return;
                                var o = a.pos,
                                    l = o + a.len,
                                    c = e.filter((function(e) {
                                        return !(e.len <= 0 || e.pos >= l || e.pos + e.len <= o)
                                    })),
                                    d = Object(nr.f)(c, n, i, s);
                                if (d) {
                                    var h = Object(nr.e)(n),
                                        u = Object(oi.c)(h[0].svgNode, "recordHighlight", t(r).rootSvg),
                                        f = u.currentNode;
                                    Object(nr.s)([d, u], u, h, nr.t), Cl(f)
                                }
                            }
                        }))
                    }(c, r, e, a)), kl(i, r, e),
                    function(e, t, n) {
                        var r = e.getGlobalBlink();
                        if (r) {
                            var i = n.tableLineRanges;
                            r.forEach((function(e) {
                                var r = i.mapInRange(e.pos, e.pos + e.len, (function(e) {
                                        return e._node.line
                                    }), b.b.strictIntersectTest),
                                    a = {
                                        type: "blink",
                                        color: e.color,
                                        alpha: .5
                                    };
                                r.forEach((function(n) {
                                    n && n.tablecells && n.tablecells.forEach((function(r) {
                                        var i = Object(nr.d)(r, [e]),
                                            o = Object(nr.k)([i]),
                                            s = Object(Pa.a)(r.viewPage);
                                        if (o && o.length && s.svgNode && !s.isUpdate) {
                                            var l = Object(nr.e)(n),
                                                c = Object(oi.c)(l[0].svgNode, "twinkle-light-container", t(s).rootSvg),
                                                d = c.currentNode;
                                            Object(nr.s)([o, c, a, "twinkle-light"], c, l, nr.m), Cl(d)
                                        }
                                    }))
                                })), Object(nr.i)([e], n, !0).forEach((function(n) {
                                    var r = Object(Pa.a)(n.viewPage);
                                    if (r.svgNode && !r.isUpdate) {
                                        var i = Object(nr.f)([e], n, !0);
                                        if (i) {
                                            var o = Object(nr.e)(n),
                                                s = Object(oi.c)(o[0].svgNode, "twinkle-light-container", t(r).rootSvg),
                                                l = s.currentNode;
                                            Object(nr.s)([i, s, a, "twinkle-light"], s, o, nr.m), Cl(l)
                                        }
                                    }
                                }))
                            }))
                        }
                    }(i, r, e),
                    function(e, t) {
                        var n = window.APP.workspace.spellCheckManager,
                            r = window.APP.workspace.data.doc.getDataLogic("final").specHidden;
                        if (!n || !n.isOpened) return;
                        var i = n.checkCore.spellingMarks.getViewPageWrongMarks(),
                            a = n.checkCore.spellingProgressMarks.getViewPageWrongMarks();
                        _l(e, t, i, (function(e) {
                            return e.getShowRange(r)
                        })), _l(e, t, a, (function(e) {
                            return e.getShowRange(r)
                        }))
                    }(r, e),
                    function(e, t) {
                        if (!(window.APP.customRenderManager.underline.sameLevelRangesMap.size > 0)) return;
                        var n = new Map,
                            r = new Set;
                        t.textLineRanges.forEachNode((function(t) {
                            var i = t.line;
                            if (i && i.renderInfo) {
                                var a = Object(nr.h)(i);
                                if (a && a.range && !r.has(a)) {
                                    var o = Object(Pa.a)(a.viewPage);
                                    if (o.svgNode && !o.isUpdate) {
                                        var s = window.APP.customRenderManager.underline.getSameLevelRangesByRange(a.range);
                                        if (s && 0 !== s.length) {
                                            var l = e(o);
                                            if (l) {
                                                var c = n.get(a);
                                                if (c || (c = ll(a, "underline-same-level", l.rootSvg)) && n.set(a, c), c) r.add(a), ya({
                                                    layoutPage: {
                                                        mainpages: [a]
                                                    },
                                                    ctx: c,
                                                    funcGetCanvasUnit: function() {
                                                        return l
                                                    },
                                                    isSameLevel: !0
                                                }) && Cl(c.currentNode)
                                            }
                                        }
                                    }
                                }
                            }
                        }))
                    }(r, e),
                    function(e, t) {
                        dl.render(e, t)
                    }(i, r),
                    function(e, t) {
                        var n = window.APP.workspace.getCurrentTypoRect();
                        if (window.APP.isWebMode() || window.APP.isMobileMode()) {
                            var r = (t.hitViewPage(n.top) || {}).index,
                                i = (t.hitViewPage(n.bottom) || {}).index;
                            if (void 0 === r || void 0 === i) return;
                            for (var a = function(n) {
                                    var r = t.layout_pages[n],
                                        i = r && r.page && r.page.range && e(r);
                                    i && vl({
                                        mainPage: r.page,
                                        funcGetCanvasUnit: function() {
                                            return i
                                        }
                                    })
                                }, o = r; o <= i; ++o) a(o)
                        } else {
                            var s = t.getPageByView(n);
                            if (!s) return;
                            var l = s.from,
                                c = s.to,
                                d = function(n) {
                                    var r = t.layout_pages[n],
                                        i = r && e(r);
                                    i && r.mainpages.forEach((function(e) {
                                        vl({
                                            mainPage: e,
                                            funcGetCanvasUnit: function() {
                                                return i
                                            }
                                        })
                                    }))
                                };
                            for (o = l; o <= c; ++o) d(o)
                        }
                    }(r, e),
                    function(e, t) {
                        try {
                            yl.render(e, t, Cl)
                        } catch (e) {
                            console.error("render fittext underline error", e)
                        }
                    }(i, r)
            }

            function wl(e, t, n) {
                var r = window.APP.data;
                Sl(r, window.APP.typoMode, t, n), kl(r, n, e)
            }

            function xl() {
                var e = window.APP.workspace;
                e && (e.selectionSvgs && e.selectionSvgs.forEach((function(e) {
                    try {
                        e.parentNode.removeChild(e)
                    } catch (e) {}
                })), e.selectionSvgs = [])
            }

            function kl(e, t, n) {
                var r = e.selection.selRevision.activeRevisionInfo.activeRevision,
                    i = window.APP.data.doc.viewSettings.getRevisionsShowMarkup();
                r && i && Object(nr.i)([r], n, !0).forEach((function(n) {
                    var r = Object(Pa.a)(n.viewPage);
                    if (r.svgNode && !r.isUpdate) {
                        var i = Object(nr.e)(n),
                            a = t(r),
                            o = a && Object(oi.c)(i[0].svgNode, "revision", a.rootSvg),
                            s = o && o.currentNode;
                        if (!s) return;
                        Object(nr.s)([n, e, o], o, i, zr.renderRevisionForTextPage), Cl(s)
                    }
                }))
            }

            function Sl(e, t, n, r) {
                var a = [];
                if (t === Rr.a.MODE_PAGINATION) {
                    var o = window.APP.workspace.currentUsedPage;
                    if (!o) return;
                    if (!gl.disablePreTypoInCommentRendering) {
                        if (o[0] > 0) {
                            var s = o[0] - 1;
                            o.unshift(s)
                        }
                        var l = o.length - 1;
                        if (o[l]) {
                            var c = o[l] + 1;
                            o.push(c)
                        }
                    }
                    a = Object(hl.c)(e, o, !1, !0, !1).reduce((function(e, t) {
                        if (t.type === ul.a.comments) {
                            var n = (t.data || []).filter((function(e) {
                                    return !Object(fl.g)(e.comment_id)
                                })),
                                r = !1;
                            r = t.data && t.data[0] ? Object(fl.g)(t.data[0].comment_id) : 0 === n.length;
                            var a = (n || []).every((function(e) {
                                return e.isDone
                            }));
                            e.push(i()({}, t.data[0], {
                                id: t.id,
                                isDone: a,
                                isHide: r
                            }))
                        } else e.push(i()({}, t));
                        return e
                    }), [])
                } else a = e.selection.activeAllCommentsData && e.selection.activeAllCommentsData.comments;
                var d = a && a.length;
                if (window.APP.isCommentEnabled || (d = !1), !d) return n(), void cl.updateCommentsTip([]);
                cl.updateCommentUnderline(a, e, r)
            }

            function _l(e, t, n, r) {
                var i = new Map;
                n.forEach((function(n) {
                    var a = r && r(n) || [n];
                    !a || a.length <= 0 || Object(nr.i)(a, t).forEach((function(t) {
                        var r = Object(Pa.a)(t.viewPage);
                        if (r.svgNode && !r.isUpdate) {
                            var o = e(r),
                                s = o.spellCheckSvgNodeManager;
                            if (!s.loadSpellCheckSvgNodes(t, n)) {
                                var l = t.range;
                                if (l) {
                                    var c = l.pos,
                                        d = c + l.len,
                                        h = a.filter((function(e) {
                                            return !(e.len <= 0 || e.pos >= d || e.pos + e.len <= c)
                                        })),
                                        u = sl(t, h[0]);
                                    if (u.length) {
                                        var f = "spellCheck",
                                            v = Object(nr.g)(h, t, !1, !1, !1, nr.a.DEFAUL_HEIGHT);
                                        if (v && v.length) {
                                            i.has(t) || i.set(t, ll(t, f, o.rootSvg));
                                            var g = i.get(t),
                                                p = u[0].y,
                                                m = {
                                                    y: p,
                                                    lineRenderInfos: u,
                                                    svgNode: g.save()
                                                };
                                            v.forEach((function(e) {
                                                e.offset(0, -p)
                                            })), g.translate(0, p);
                                            var y = Object(nr.w)(v, g, o);
                                            g.restore(), t.renderInfo.renderUnits[f] || (t.renderInfo.renderUnits[f] = []), t.renderInfo.renderUnits[f].push(m), s.storeSpellCheckSvgNodes(t, n, y, u)
                                        }
                                    }
                                }
                            }
                        }
                    }))
                }))
            }

            function Cl(e) {
                var t = window.APP.workspace.selectionSvgs;
                t || (t = window.APP.workspace.selectionSvgs = []), t.indexOf(e) < 0 && t.push(e)
            }
            var Pl = n("82af"),
                Il = n("4a88"),
                Rl = "main",
                Ml = function() {
                    function e(t, n, r, i) {
                        o()(this, e), this.handler = r, this.mobilepage = n, this.rootSvg = t, this.initCTXFragment(i), this._revisionSvgNodeManager = n.revisionSvgNodeManager, this._commentSvgNodeManager = n.commentSvgNodeManager, this._documentFieldSvgNodeManager = n.documentFieldSvgNodeManager, this._spellCheckSvgNodeManager = n.spellCheckSvgNodeManager, this._controlSvgNodeManager = n.controlSvgNodeManager
                    }
                    return l()(e, [{
                        key: "initCTXFragment",
                        value: function(e) {
                            e && (this.ctx = this.context = this.rootSvg.saveAndRestore(Rl, Object(nr.b)(Rl, this.rootSvg.__closestGroupOrSvg())).ctx)
                        }
                    }, {
                        key: "onRemoveLineRenderInfos",
                        value: function(e) {
                            this._documentFieldSvgNodeManager && this._documentFieldSvgNodeManager.onRemoveLineRenderInfos(e), this._revisionSvgNodeManager && this._revisionSvgNodeManager.onRemoveLineRenderInfos(e), this._commentSvgNodeManager && this._commentSvgNodeManager.onRemoveLineRenderInfos(e), this._spellCheckSvgNodeManager && this._spellCheckSvgNodeManager.onRemoveLineRenderInfos(e), this._controlSvgNodeManager && this._controlSvgNodeManager.onRemoveLineRenderInfos(e)
                        }
                    }, {
                        key: "getTaskListUseId",
                        value: function(e) {
                            return this.handler.getTaskListUseId(e)
                        }
                    }, {
                        key: "getTabUseId",
                        value: function() {
                            return this.handler.getTabUseId()
                        }
                    }, {
                        key: "getSpellCheckPattern",
                        value: function() {
                            return this.handler.getSpellCheckPattern()
                        }
                    }, {
                        key: "getCloudFileId",
                        value: function(e) {
                            return this.handler.getCloudFileId(e)
                        }
                    }, {
                        key: "getBulletListId",
                        value: function(e) {
                            return this.handler.getBulletListId(e)
                        }
                    }, {
                        key: "getCtrlPermissionAreaPattern",
                        value: function(e) {
                            return this.handler.getCtrlPermissionAreaPattern(e)
                        }
                    }, {
                        key: "getCtrlLimitAreaPattern",
                        value: function() {
                            return this.handler.getCtrlLimitAreaPattern()
                        }
                    }, {
                        key: "getLineTextureId",
                        value: function(e, t) {
                            return this.handler.getLineTextureId(e, t)
                        }
                    }, {
                        key: "getShdPattern",
                        value: function(e, t, n) {
                            return gs(e, t, n, this, this.rootSvg)
                        }
                    }, {
                        key: "getCheckBoxFormId",
                        value: function(e) {
                            return this.handler.getCheckBoxFormId(e)
                        }
                    }, {
                        key: "addNoScalePattern",
                        value: function(e, t, n) {
                            this.handler._noScalePattern || (this.handler._noScalePattern = []), this.handler._noScalePattern.push({
                                pattern: e,
                                width: t,
                                height: n
                            })
                        }
                    }, {
                        key: "revisionSvgNodeManager",
                        get: function() {
                            var e = this;
                            return this._revisionSvgNodeManager || (this._revisionSvgNodeManager = new La(this.handler.data), this.handler.revisionSvgNodeManagers || (this.handler.revisionSvgNodeManagers = new Set), this.handler.revisionSvgNodeManagers.add(this._revisionSvgNodeManager), this.mobilepage.doRemoveRevisionSvgManager = function() {
                                e.handler.revisionSvgNodeManagers.delete(e._revisionSvgNodeManager), e.mobilepage.revisionSvgNodeManager = null
                            }, this.mobilepage.revisionSvgNodeManager = this._revisionSvgNodeManager), this._revisionSvgNodeManager
                        }
                    }, {
                        key: "commentSvgNodeManager",
                        get: function() {
                            var e = this;
                            return this._commentSvgNodeManager || (this._commentSvgNodeManager = new Oa, this.handler.commentSvgNodeManagers || (this.handler.commentSvgNodeManagers = new Set), this.handler.commentSvgNodeManagers.add(this._commentSvgNodeManager), this.mobilepage.doRemoveCommentSvgManager = function() {
                                e.handler.commentSvgNodeManagers.delete(e._commentSvgNodeManager), e.mobilepage.commentSvgNodeManager = null
                            }, this.mobilepage.commentSvgNodeManager = this._commentSvgNodeManager), this._commentSvgNodeManager
                        }
                    }, {
                        key: "documentFieldSvgNodeManager",
                        get: function() {
                            var e = this;
                            return this._documentFieldSvgNodeManager || (this._documentFieldSvgNodeManager = new eo, this.handler.documentFieldSvgNodeManagers || (this.handler.documentFieldSvgNodeManagers = new Set), this.handler.documentFieldSvgNodeManagers.add(this._documentFieldSvgNodeManager), this.mobilepage.doDocumentFieldSvgNodeManager = function() {
                                e.handler.documentFieldSvgNodeManagers.delete(e._documentFieldSvgNodeManager), e.mobilepage.documentFieldSvgNodeManager = null
                            }, this.mobilepage.documentFieldSvgNodeManager = this._documentFieldSvgNodeManager), this._documentFieldSvgNodeManager
                        }
                    }, {
                        key: "spellCheckSvgNodeManager",
                        get: function() {
                            var e = this;
                            return this._spellCheckSvgNodeManager || (this._spellCheckSvgNodeManager = new Aa, this.handler.spellCheckSvgNodeManager || (this.handler.spellCheckSvgNodeManager = new Set), this.handler.spellCheckSvgNodeManager.add(this._spellCheckSvgNodeManager), this.mobilepage.doRemoveSpellCheckSvgNodeManager = function() {
                                e.handler.spellCheckSvgNodeManager.delete(e._spellCheckSvgNodeManager), e.mobilepage.spellCheckSvgNodeManager && e.mobilepage.spellCheckSvgNodeManager.unLoadResouce(), e.mobilepage.spellCheckSvgNodeManager = null
                            }, this.mobilepage.spellCheckSvgNodeManager = this._spellCheckSvgNodeManager), this._spellCheckSvgNodeManager
                        }
                    }, {
                        key: "controlSvgNodeManager",
                        get: function() {
                            var e = this;
                            return this._controlSvgNodeManager || (this._controlSvgNodeManager = new Za, this.handler.controlSvgNodeManager || (this.handler.controlSvgNodeManager = new Set), this.handler.controlSvgNodeManager.add(this._controlSvgNodeManager), this.mobilepage.doRemoveControlSvgNodeManager = function() {
                                e.handler.controlSvgNodeManager.delete(e._controlSvgNodeManager), e.mobilepage.controlSvgNodeManager = null
                            }, this.mobilepage.controlSvgNodeManager = this._controlSvgNodeManager), this._controlSvgNodeManager
                        }
                    }]), e
                }();
            var Tl = function(e) {
                    function t(e, n) {
                        var r = n.mobilepage,
                            i = n.data,
                            a = n.coor;
                        o()(this, t);
                        var s = u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e));
                        return s.mobilepage = r, s.data = i, s.shapeManager = i.shapeManager, s.coor = a, s.localCache = {}, s
                    }
                    return v()(t, e), l()(t, [{
                        key: "_setShapeRenderInfo",
                        value: function(e, t) {
                            this.shapeManager._shapeRenderInfo || (this.shapeManager._shapeRenderInfo = {});
                            var n = e.rect,
                                r = e.innerBoundary,
                                i = e.renderScale,
                                a = void 0 === i ? 1 : i,
                                o = n.left + (r ? r.left * a : 0),
                                s = n.top + (r ? r.top * a : 0),
                                l = new vr.a({
                                    left: o,
                                    top: s,
                                    right: o + (r ? r.width * a : n.width),
                                    bottom: s + (r ? r.height * a : n.height)
                                });
                            return this.shapeManager._shapeRenderInfo[e.id] = {
                                coor: {
                                    x: 0,
                                    y: 0
                                },
                                rect: l,
                                mobilePage: t
                            }, this.shapeManager._shapeRenderInfo[e.id]
                        }
                    }, {
                        key: "render",
                        value: function() {
                            var e = this,
                                t = this.mobilepage,
                                n = this.canvas.context,
                                r = this.embeds;
                            Object(Hi.f)(r), r && r.forEach((function(t) {
                                var n = t.shape,
                                    r = t.size;
                                e.renderShape(t, n, r), n.renderInfo.embedsRendered = !0
                            })), t.layers && !t.layers.renderInfo && (t.layers.renderInfo = {});
                            t.layers && function e(t) {
                                t.embedShapes && t.embedShapes.forEach((function(e) {
                                    if (e.renderInfo && e.renderInfo.moved) {
                                        var t = he.calcShapePos(e, e.renderInfo.line),
                                            n = t.x,
                                            r = t.y,
                                            i = "translate(" + n + ", " + r + ")";
                                        e.renderScale && (i += " scale(" + e.renderScale + ", " + e.renderScale + ")"), e.renderInfo.svgNode.setAttribute("transform", i), e.renderInfo.x = n, e.renderInfo.y = r, delete e.renderInfo.moved
                                    }
                                })), t.childLayers && t.childLayers.forEach((function(t) {
                                    e(t)
                                }))
                            }(t.layers);
                            var i = void 0;
                            if (t.isTable) {
                                if (function(e) {
                                        if (e._nextTable) return !1;
                                        var t = e.page && e.page.lines;
                                        return t[t.length - 1].isLastTable
                                    }(t)) {
                                    i = [];
                                    for (var a = t; a;) {
                                        var o = a.layers;
                                        if (o) {
                                            var s = o.getShapeCards();
                                            s && s.length && (i = [].concat(y()(s), y()(i))), o.renderInfo && o.renderInfo.removed && (o.renderInfo.removed.forEach((function(e) {
                                                try {
                                                    e && e.svgNode && e.svgNode.parentNode.removeChild(e.svgNode)
                                                } catch (e) {}
                                            })), delete o.renderInfo.removed)
                                        }
                                        a = a._prevTable
                                    }
                                }
                            } else i = t.layers && t.layers.getShapeCards();
                            i && i.forEach((function(r) {
                                if (!r.isInk) {
                                    var i = r.id,
                                        a = r.rect;
                                    e._setShapeRenderInfo(r, t), r.renderInfo || (r.renderInfo = {});
                                    var o = r.renderInfo.svgNode,
                                        s = {
                                            svgNode: n.save("shape_" + r.shape_tree_type + "_" + i, o)
                                        },
                                        l = Math.round(a.left),
                                        c = Math.round(a.top);
                                    if (o) {
                                        var d = o.getAttribute("transform");
                                        d.startsWith("translate(") && (d = d.substring(d.indexOf(")") + 1)), o.setAttribute("transform", "translate(" + l + ", " + c + ")" + d)
                                    } else if (n.translate(l, c), r.renderScale) {
                                        var h = r.renderScale;
                                        n.scale(h, h)
                                    }
                                    n.restore(!1, !!o), o && n.seekNextInsertPos(), r.renderInfo.svgNode = s.svgNode, (!o || r.renderInfo.expired || r.renderInfo.needRerender) && e.doRenderShape(s, r, r.rect.size), delete r.renderInfo.needRerender
                                }
                            })), (r = this.embeds) && r.forEach((function(t) {
                                var n = t.shape,
                                    r = t.size;
                                n.renderInfo.embedsRendered || e.renderShape(t, n, r)
                            }))
                        }
                    }, {
                        key: "doRenderShape",
                        value: function(e, t, n) {
                            this.renderShape(e, t, n)
                        }
                    }, {
                        key: "shapes",
                        get: function() {
                            return this.mobilepage.shapes
                        }
                    }, {
                        key: "embeds",
                        get: function() {
                            return this.mobilepage.renderEmbeds
                        }
                    }, {
                        key: "shapeMap",
                        get: function() {
                            return this.shapeManager.shapeMap
                        }
                    }, {
                        key: "offsetTopOfShapes",
                        get: function() {
                            return this.mobilepage.offsetTopOfShapes
                        }
                    }, {
                        key: "width",
                        get: function() {
                            return this.mobilepage.width
                        }
                    }]), t
                }(Ui),
                Nl = function() {
                    function e(e) {
                        this.rootSvg = e
                    }
                    return e.prototype.getTabUseId = function() {
                        return Da(this, this.rootSvg)
                    }, e
                }();

            function El(e, t) {
                var n = window.APP.data.selection.selShapes[0],
                    r = n.innerBoundary,
                    i = n.rect,
                    a = Math.ceil(r ? r.width : i.width),
                    o = Math.ceil(r ? r.height : i.height),
                    s = new to.a({
                        width: a,
                        height: o,
                        segmentOffsetHeight: window.APP.isWebMode() ? 0 : 1e4,
                        ctx: Object(io.a)()
                    }),
                    l = new at.a,
                    c = window.APP.data.typoinfo;
                l.enter(c);
                var d = s,
                    h = new Ml(d, {}, new Nl(s), !0),
                    u = new Tl(h, {
                        data: window.APP.data
                    }),
                    f = {
                        svgNode: d.save()
                    };
                !r || 0 === r.left && 0 === r.top || d.translate(-r.left, -r.top);
                var v = n.backupRenderInfo();
                v && (n.cleanRenderInfo(), n.renderInfo = {}), n.viewPage.renderEmbeds = [];
                var g = n.size || n.rect.size;
                u.renderShape(f, n, g), n.viewPage.renderEmbeds.forEach((function(e) {
                    var t = e.shape,
                        n = e.size;
                    t.renderInfo.embedsRendered || u.renderShape(e, t, n)
                })), n.viewPage.renderEmbeds = [], v ? n.restoreRenderInfo(v) : n.cleanRenderInfo(), d.restore(), l.exit();
                var p = new Image;
                p.onload = function() {
                    var t = document.createElement("canvas");
                    t.width = 2 * a, t.height = 2 * o;
                    var n = t.getContext("2d");
                    n.save(), n.scale(2, 2), n.drawImage(p, 0, 0), n.restore(), e(t.toDataURL())
                }, p.onerror = function() {
                    t("load svg error")
                };
                var m = (new XMLSerializer).serializeToString(s.getSvg());
                p.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<?xml version="1.0" standalone="no"?>\r\n' + m)
            }
            var Ll, Ol = (Ll = d()(regeneratorRuntime.mark((function e(t, n) {
                    return regeneratorRuntime.wrap((function(e) {
                        for (;;) switch (e.prev = e.next) {
                            case 0:
                                return e.abrupt("return", new Promise((function(e) {
                                    if (t.hostPendings && t.hostPendings.length && (window.APP.data.typoinfo.updater.updatePages({
                                            from: t.layout_index,
                                            to: t.layout_index + 1
                                        }), n.refreshCvs(!0, !1, !0)), Fl(t)) var r = Al,
                                        i = setInterval((function() {
                                            t.hostPendings && t.hostPendings.length && window.APP.data.typoinfo.updater.updatePages({
                                                from: t.layout_index,
                                                to: t.layout_index + 1
                                            }), n.refreshCvs(!0, !1, !0), Fl(t) ? --r <= 0 && (clearInterval(i), e(!1)) : (clearInterval(i), e(!0))
                                        }), Bl);
                                    else e(!0)
                                })));
                            case 1:
                            case "end":
                                return e.stop()
                        }
                    }), e, this)
                }))), function(e, t) {
                    return Ll.apply(this, arguments)
                }),
                Al = 300,
                Bl = 500;

            function Fl(e) {
                var t = window.APP.data.shapeManager,
                    n = function e(t) {
                        return t.some((function(t) {
                            if (t.childShapes && t.childShapes.length) return e(t.childShapes);
                            if (!t.isPresetDrawing) {
                                var n = t.renderInfo && t.renderInfo.svgNode;
                                if (n) return t.isLatexMath ? ! function e(t) {
                                    if ("latex-content" === t.getAttribute("id")) return !0;
                                    var n = t.childNodes;
                                    if (n && n.length)
                                        for (var r = 0, i = n.length; r < i; ++r)
                                            if (e(n[r])) return !0;
                                    return !1
                                }(n) : ! function e(t) {
                                    if ("image" === t.nodeName) return !0;
                                    var n = t.childNodes;
                                    if (n && n.length)
                                        for (var r = 0, i = n.length; r < i; ++r)
                                            if (e(n[r])) return !0;
                                    return !1
                                }(n)
                            }
                        }))
                    },
                    r = function e(t) {
                        var r = t.topCards,
                            i = t.bottomCards,
                            a = t.embedShapes,
                            o = t.childLayers;
                        return o && o.some((function(t) {
                            return e(t)
                        })) || n(r) || n(i) || n(a)
                    },
                    i = e.backgroundShape;
                return r(e.layers) || e.decorativePage && r(e.decorativePage.layers) || i && function(e) {
                    var n = e.shapeData,
                        r = e.id;
                    if (n.private.fill.blip) {
                        var i = t.getShapeFromMap(4, r);
                        return !i || !i.latestAvailableRenderSourceInfo.base64Data
                    }
                    return !1
                }(i)
            }
            var Dl = function() {
                    function e(t, n) {
                        var r = this;
                        o()(this, e), this.workspace = t, this.data = n, this._canvasPool = [], this.layoutPage2Canvas = new Map, this.forceRefreshOnResize = !1, window.APP.dumpPic && ol()((function(e) {
                            r.pageDumper = e.createPageDumper(r), r.refreshCanvas(null, !0)
                        }))
                    }
                    var t;
                    return l()(e, [{
                        key: "onAfterFirstRender",
                        value: function() {
                            this.afterFirstRender = !0
                        }
                    }, {
                        key: "init",
                        value: function() {
                            return this.onScroll()
                        }
                    }, {
                        key: "generateCanvas",
                        value: function(e) {
                            var t = arguments.length > 1 && void 0 !== arguments[1] && arguments[1],
                                n = this.data.typoinfo.getLayoutPageCache(e);
                            if (n) try {
                                var r = new il({
                                    workspace: this.workspace,
                                    container: this.workspace.container,
                                    layout: n,
                                    data: this.data,
                                    isForce: !!this.pageDumper,
                                    measureCtx: Object(io.a)(),
                                    screenshotMode: t
                                });
                                return this._canvasPool.push(r), this.pageDumper && this.pageDumper.onRenderCanvas(r), r
                            } catch (t) {
                                window.collectionKmon({
                                    type: "wps_pagemode_canvas_generate_error",
                                    value: 1
                                }), console.error(t), this.pageDumper && this.pageDumper.onRenderError(e, t)
                            }
                        }
                    }, {
                        key: "_intersects",
                        value: function(e, t, n, r) {
                            return !(e > r || n > t)
                        }
                    }, {
                        key: "_scaleValue",
                        value: function(e) {
                            return e * B.a.getZoom()
                        }
                    }, {
                        key: "getCvsList",
                        value: function() {
                            for (var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : this.workspace.getCurrentRect(), t = [], n = this.data.typoinfo.calcRects(), r = 0; r < n.length; r++) {
                                var i = n[r],
                                    a = window.APP.typoMode === Rr.a.MODE_PAGINATION ? Il.b : 0;
                                this._intersects(e.top - a, e.bottom, this._scaleValue(i.top), this._scaleValue(i.top + i.height)) && t.push(r)
                            }
                            return t
                        }
                    }, {
                        key: "makeSureCache",
                        value: function(e) {
                            this.data.doc.useCoreTypo || this.data.typoinfo.makeCache([e[0], e[e.length - 1]], {
                                sync: !0
                            })
                        }
                    }, {
                        key: "onScroll",
                        value: function(e) {
                            for (var t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {}, n = t.updatedPages, r = void 0 === n ? [] : n, i = this.getCvsList(), a = [], o = 0; o < r.length; o++) {
                                var s = r[o],
                                    l = i.indexOf(s);
                                l > -1 && (a.push(s), i.splice(l, 1))
                            }
                            return this.makeSureCache(i), this.handleCvsList(i, a), i
                        }
                    }, {
                        key: "onResize",
                        value: function() {
                            var e = this.forceRefreshOnResize;
                            this.forceRefreshOnResize = !1, this.refreshCanvas(null, e)
                        }
                    }, {
                        key: "getCurrentPagesIndex",
                        value: function() {
                            return this.availableCvsList.map((function(e) {
                                return e.index
                            }))
                        }
                    }, {
                        key: "handleCvsList",
                        value: function(e, t) {
                            var n = this;
                            this.queryPages(e.concat(t));
                            var r = this._canvasPool.filter((function(n) {
                                    return e.indexOf(n.index) < 0 || t.indexOf(n.index) > -1
                                })),
                                i = e.filter((function(e) {
                                    return n._canvasPool.map((function(e) {
                                        return e.index
                                    })).indexOf(e) < 0
                                }));
                            (i = Array.from(new Set(i.concat(t)))) && i.length && function() {
                                xl();
                                for (var e = void 0; void 0 !== (e = i.shift());) {
                                    var a = 0,
                                        o = 0;
                                    if (r.length) {
                                        var s = r.findIndex((function(t) {
                                            return t.layout_index === e
                                        }));
                                        s > -1 && (a = s), o = r.splice(a, 1)[0]
                                    }
                                    if (o) {
                                        var l = n.data.typoinfo.getLayoutPageCache(e);
                                        try {
                                            l && o.reuse(l, !!n.pageDumper || t.includes(e)), n.pageDumper && n.pageDumper.onRenderCanvas(o)
                                        } catch (t) {
                                            window.collectionKmon({
                                                type: "wps_pagemode_canvas_reuse_error",
                                                value: t.message ? t.message.slice(0, 100) : ""
                                            }), console.error(t), n.pageDumper && n.pageDumper.onRenderError(e, t)
                                        }
                                    } else n.generateCanvas(e)
                                }
                                n._updateSvgForSelectionChange()
                            }(), r.forEach((function(e) {
                                -1 !== e.layout_index && e.pend()
                            }))
                        }
                    }, {
                        key: "hasUpdatePage",
                        value: function(e) {
                            return this.data.typoinfo.getLayoutPageCache(e).isUpdate
                        }
                    }, {
                        key: "refreshCanvas",
                        value: function(e, t, n) {
                            var r = [];
                            n && n.updatedPages && (r = n.updatedPages);
                            var a = this.data.typoinfo,
                                o = a.updater,
                                s = this._canvasPool,
                                l = !1,
                                c = this.hasFontChange,
                                d = this.data.doc.useCoreTypo;
                            a.shouldClearCanvas.length > 0 && (a.shouldClearCanvas.forEach((function(e) {
                                return e.pend()
                            })), this.handleCvsList(this.getCvsList(), r), a.shouldClearCanvas = []), xl();
                            var h = r;
                            if (!o.goodViewport(this.workspace.getCurrentTypoRect())) {
                                var u = o.updateViewport(),
                                    f = u.hasUpdate,
                                    v = u.updatedPages;
                                if (f) return h = h.concat(v), void this.handleCvsList(this.getCvsList(), h)
                            }
                            for (var g, p, m = function(e) {
                                    var t = a.getLayoutPageCache(e);
                                    if (t.isUpdate) return !0;
                                    if (d) {
                                        var n = !1;
                                        if (t.mainpages && t.mainpages.some((function(e) {
                                                return n = !e.lineNumberingParam || function(e, t) {
                                                    var n = !1;
                                                    return Object.keys(e).some((function(r) {
                                                        if (e[r] !== t[r]) return n = !0
                                                    })), n
                                                }(e.lineNumberingParam, e.section.getLineNumbering())
                                            })), n) return !0
                                    }
                                    if (void 0 !== t.startLineNumbering && e > 0) {
                                        var r = a.getLayoutPageCache(e - 1);
                                        if (void 0 !== r.nextLineNumbering) {
                                            if (t.startLineNumbering !== r.nextLineNumbering) return !0
                                        } else if (t.mainpages && t.mainpages[0] && t.startLineNumbering !== (t.mainpages[0].section.getLineNumbering().start || 0) + 1) return !0
                                    }
                                    return !1
                                }, y = !1, b = 0; b < s.length; b++) {
                                var w = s[b],
                                    x = w.index;
                                if ("number" == typeof x && x >= 0 && x < a.pageCount) {
                                    var k = void 0,
                                        S = m(x),
                                        _ = t || h && h.includes(x) || this.data.selection.selContext.isInHeaderFooter !== w.isInHeaderFooter || !Object(Pl.b)(this.data.selection.selContext.shapeIdxPathOfTextbox, w.shapeIdxPathOfTextbox) || w.shapeIdxPathOfTextbox && (g = this.data.selection.selShapes[0].rect, p = w.shapeRectForTextBox, !(g.left === p.left && g.top === p.top && g.right === p.right && g.bottom === p.bottom && this.data.selection.selShapes[0].renderInfo)) || w.hasRenderCilpImage || window.APP.isCooperationMode !== w.isCooperationMode || window.APP.isReadOnly() !== w.isReadOnly;
                                    k = !_ && (!c && !S && a.getLayoutPageCache(x) == w.lastRenderLayoutPage), S && (y = !0);
                                    try {
                                        w.refreshCvs(_ || !!this.pageDumper, k), d && w.layoutPage.mainpages && w.layoutPage.mainpages.forEach((function(e) {
                                            e.section && (e.lineNumberingParam = i()({}, e.section.getLineNumbering()))
                                        })), this.pageDumper && this.pageDumper.onRenderCanvas(w)
                                    } catch (e) {
                                        window.collectionKmon({
                                            type: "wps_pagemode_canvas_refresh_error",
                                            value: 1
                                        }), console.error(e), this.pageDumper && this.pageDumper.onRenderError(x, e), w.onError()
                                    }
                                } else l = !0, w.pend()
                            }
                            return this._updateSvgForSelectionChange(), this.hasFontChange = !1, y && Zi.c.markUserActionUpdateScreen(), Yr.a.dispatchEvent(Yr.a.canvas.ON_AFTER_REFRESH_CANVAS), l
                        }
                    }, {
                        key: "getRelationRect",
                        value: function() {
                            this.workspace.config.zoom > 0 && (this.workspace.currentPage = this.workspace.getPageCurrent(!0));
                            for (var e = this._canvasPool[0], t = 0; t < this._canvasPool.length; t++)
                                if (this._canvasPool[t].layout_index == this.workspace.currentPage) {
                                    e = this._canvasPool[t];
                                    break
                                } return e ? e.getBoundRect() : {
                                left: 0,
                                top: 0,
                                right: 0,
                                bottom: 0,
                                width: 0,
                                height: 0
                            }
                        }
                    }, {
                        key: "queryPages",
                        value: function(e) {
                            var t = this,
                                n = -1,
                                r = -1;
                            e.forEach((function(e) {
                                var i = t.data.typoinfo.getLayoutPageCache(e);
                                i && i.isMoc && ((-1 == n || n > e) && (n = e), r < e && (r = e))
                            })), -1 == n || -1 == r ? this.data.typoinfo.queryRangeForPage() : this.data.typoinfo.queryRangeForPage(n, r)
                        }
                    }, {
                        key: "onSelectionChanged",
                        value: function() {
                            xl(), this._updateSvgForSelectionChange()
                        }
                    }, {
                        key: "_updateSvgForSelectionChange",
                        value: function() {
                            var e = this;
                            bl(this.view, 0, (function() {
                                for (var t = 0; t < e._canvasPool.length; t++) {
                                    var n = e._canvasPool[t];
                                    n._commentSvgNodeManager && n._commentSvgNodeManager.clearCommentsUnderline()
                                }
                            }), (function(t) {
                                var n = void 0,
                                    r = t;
                                return r.isDecorativePage && (r = r.contentPage), e._canvasPool.some((function(e) {
                                    if (e.lastRenderLayoutPage === r) return n = e, !0
                                })), n
                            })), window.APP.isCompareMode && this._canvasPool.forEach((function(e) {
                                e.index >= 0 && e.renderCompareHightlight()
                            }))
                        }
                    }, {
                        key: "onFontUpdate",
                        value: function() {
                            this.hasFontChange = !0
                        }
                    }, {
                        key: "getPageInfo",
                        value: function(e) {
                            for (var t = 0; t < this._canvasPool.length; t++) {
                                if (this._canvasPool[t].index == e) return this._canvasPool[t]
                            }
                        }
                    }, {
                        key: "takeScreenshot",
                        value: function(e) {
                            var t = this;
                            return new Promise((function(n, r) {
                                try {
                                    if (e.selOneShape) return void El(n, r);
                                    var i = t.data.typoinfo,
                                        a = new XMLSerializer,
                                        o = [],
                                        s = window.APP.workspace.config.zoom;
                                    window.APP.workspace.config.zoom = 1, e.subRects.forEach((function(e) {
                                        var n = e.layoutIndex,
                                            r = e.rect,
                                            s = t._canvasPool.find((function(e) {
                                                return e.index === n
                                            })),
                                            l = void 0,
                                            c = i.getLayoutPageCache(n);
                                        s && (l = c.backupRenderInfo(), c.cleanRenderInfo());
                                        var d = t._canvasPool.find((function(e) {
                                            return e.index < 0
                                        }));
                                        d ? d.reuse(i.getLayoutPageCache(n), !0, !0) : d = t.generateCanvas(n, !0);
                                        wl(t.view, (function() {
                                            for (var e = 0; e < t._canvasPool.length; e++) {
                                                var n = t._canvasPool[e];
                                                n._commentSvgNodeManager && n._commentSvgNodeManager.clearCommentsUnderline()
                                            }
                                        }), (function(e) {
                                            var n = void 0,
                                                r = e;
                                            return r.isDecorativePage && (r = r.contentPage), r === c ? d : (t._canvasPool.some((function(e) {
                                                if (e.lastRenderLayoutPage === r) return n = e, !0
                                            })), n)
                                        }));
                                        var h = a.serializeToString(d.rootSvg.getSvg());
                                        d.lastRenderLayoutPage = null, d.pend(), l ? c.restoreRenderInfo(l) : c.cleanRenderInfo(), o.push(new Promise((function(e, t) {
                                            var n = new Image;
                                            n.onload = function() {
                                                e({
                                                    image: n,
                                                    rect: r
                                                })
                                            }, n.onerror = function() {
                                                t("load svg error")
                                            }, n.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<?xml version="1.0" standalone="no"?>\r\n' + h)
                                        })))
                                    })), window.APP.workspace.config.zoom = s, Promise.all(o).then((function(t) {
                                        var r = document.createElement("canvas"),
                                            i = e.size,
                                            a = i.width,
                                            o = i.height;
                                        r.width = 2 * a, r.height = 2 * o;
                                        var s = r.getContext("2d");
                                        s.save(), s.scale(2, 2);
                                        var l = 0;
                                        t.forEach((function(e, t) {
                                            var n = e.image,
                                                r = e.rect;
                                            s.drawImage(n, Math.round(-r.left), Math.round(l - r.top)), t && (s.strokeStyle = "#000000", s.lineWidth = 1, s.moveTo(0, l), s.lineTo(a, l), s.stroke()), l += r.height
                                        })), s.restore(), n(r.toDataURL())
                                    })).catch((function(e) {
                                        r(e)
                                    }))
                                } catch (e) {
                                    r(e)
                                }
                            }))
                        }
                    }, {
                        key: "getLayoutPageSvg",
                        value: (t = d()(regeneratorRuntime.mark((function e(t) {
                            var n, r, i, a, o;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return n = this._canvasPool.find((function(e) {
                                            return e.lastRenderLayoutPage === t
                                        })), r = void 0, n && (r = t.backupRenderInfo(), t.cleanRenderInfo()), i = new il({
                                            workspace: this.workspace,
                                            container: this.workspace.container,
                                            layout: t,
                                            data: this.data,
                                            isForce: !!this.pageDumper,
                                            measureCtx: Object(io.a)(),
                                            screenshotMode: !0
                                        }), e.next = 6, Ol(t, i);
                                    case 6:
                                        return a = new XMLSerializer, o = a.serializeToString(i.rootSvg.getSvg()), i.lastRenderLayoutPage = null, i.destroy(), r ? t.restoreRenderInfo(r) : t.cleanRenderInfo(), e.abrupt("return", o);
                                    case 12:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return t.apply(this, arguments)
                        })
                    }, {
                        key: "canvasPool",
                        get: function() {
                            return this._canvasPool
                        }
                    }, {
                        key: "view",
                        get: function() {
                            return this.data.typoinfo
                        }
                    }, {
                        key: "availableCvsList",
                        get: function() {
                            return this._canvasPool.filter((function(e) {
                                return e.index >= 0
                            }))
                        }
                    }]), e
                }(),
                jl = function(e, t, n) {
                    return e.pos >= n || e.len && e.pos + e.len === t || e.pos + e.len < t
                },
                Wl = function(e, t) {
                    var n = [],
                        r = [],
                        i = t.page.lines.length && !e.every((function(e) {
                            return jl(e, t.begin, t.end)
                        })),
                        a = 1 / 0,
                        o = 0;
                    if (i) {
                        var s = Number.MAX_SAFE_INTEGER,
                            l = Number.MIN_SAFE_INTEGER;
                        e.forEach((function(e) {
                            var i = t.page.lines.filter((function(e) {
                                    return e.isInTable
                                })),
                                c = i[0].tablecells.map((function(e) {
                                    return e.rect
                                })),
                                d = void 0;
                            i.forEach((function(t, r) {
                                0 === r && (a = Math.min(t.range.begin, a)), r === i.length - 1 && (o = Math.max(t.range.end, o));
                                var c = t.tablecells;
                                c[0].merge_type === yr.e.FIRST && (d = r), jl(e, t.range.begin, t.range.end) || (c[0].merge_type === yr.e.MIDDLE || c[0].merge_type === yr.e.LAST ? n.push(d) : n.push(r)), c.forEach((function(t) {
                                    var n = t.range;
                                    n && !jl(e, n.pos, n.pos + n.len) && (s = Math.min(Math.floor(t.rect.left), s), l = Math.max(Math.floor(t.rect.right), l))
                                }))
                            })), c.forEach((function(e, t) {
                                s >= Math.floor(e.right) || l <= Math.floor(e.left) || r.push(t)
                            }))
                        }))
                    }
                    var c = {
                        isSelectionInRange: i,
                        activeRows: n,
                        activeColumns: r
                    };
                    return a < o && (c.tableRange = {
                        pos: a,
                        len: o - a
                    }), c
                },
                zl = n("4722"),
                Ul = n.n(zl),
                Gl = new(function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, [{
                        key: "createImage",
                        value: function(e, t, n) {
                            var r = Object(ro.d)({
                                type: "div",
                                classname: e,
                                style: "display: none;",
                                parent: document.body
                            });
                            if (r && "icons-other-table_select_all" === e) {
                                var i = new Image(t, n);
                                return i.src = Ul.a, i
                            }
                            if (r) {
                                var a = window.getComputedStyle(r, !1)["background-image"],
                                    o = /(data:image.*)\)/g.exec(a);
                                if (!o || !o[1]) return null;
                                var s = o[1].replace(/\"/g, "");
                                if (!s) return null;
                                var l = new Image(t, n);
                                return l.src = s, l
                            }
                        }
                    }, {
                        key: "selectAllImage",
                        get: function() {
                            return this._selectAllImage || (this._selectAllImage = this.createImage("icons-other-table_select_all", 18, 18)), this._selectAllImage
                        }
                    }]), e
                }()),
                Hl = function(e) {
                    function t() {
                        return o()(this, t), u()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                    }
                    return v()(t, e), l()(t, [{
                        key: "_renderSelectAllButton",
                        value: function(e, t) {
                            var n = Gl.selectAllImage,
                                r = t._drawingOffset.x;
                            t.svgTableMenu.table = e.save(), e.translate(r, this.offset.y), e.addImageNode(n.src, 0, 0, n.width, n.height), e.restore()
                        }
                    }, {
                        key: "activate",
                        value: function(e, t) {
                            [{
                                activeIndexes: e,
                                childNodes: this.mobilePage.svgTableMenu.rowChildren
                            }, {
                                activeIndexes: t,
                                childNodes: this.mobilePage.svgTableMenu.columnChildren
                            }].forEach((function(e) {
                                for (var t = e.activeIndexes, n = void 0 === t ? [] : t, r = e.childNodes, i = void 0 === r ? [] : r, a = 0; a < i.length; a++) {
                                    var o = i[a],
                                        s = o.index,
                                        l = o.node,
                                        c = sa()(l.childNodes, 2),
                                        d = c[0],
                                        h = c[1]; - 1 !== n.indexOf(s) ? (l.parentNode.appendChild(l), d.setAttribute("stroke", $.L.color), d.setAttribute("fill", $.K.color), h.setAttribute("fill", $.M.color)) : (d.setAttribute("stroke", $.O.color), d.setAttribute("fill", $.N.color), h.setAttribute("fill", $.R.color))
                                }
                            }))
                        }
                    }]), t
                }(function(e) {
                    function t(e, n) {
                        var r = n.data,
                            i = n.mobilePage;
                        o()(this, t);
                        var a = u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e));
                        return a.data = r, a.mobilePage = i, a.offset = {
                            x: -20,
                            y: -20
                        }, a.padding = 3, a
                    }
                    return v()(t, e), l()(t, [{
                        key: "_renderSelectCellButton",
                        value: function(e, t, n, r, i) {
                            var a = t.left,
                                o = t.top,
                                s = a + t.width,
                                l = o + t.height;
                            e.lineWidth = $.P, e.strokeStyle = i ? $.L.color : $.O.color, e.fillStyle = i ? $.K.color : $.N.color, e.beginPath(), e.moveTo(a + n.tl, o), e.lineTo(s - n.tr, o), n.tr && e.quadraticCurveTo(s, o, s, o + n.tr), e.lineTo(s, l - n.br), n.br && e.quadraticCurveTo(s, l, s - n.br, l), e.lineTo(a + n.bl, l), n.bl && e.quadraticCurveTo(a, l, a, l - n.bl), e.lineTo(a, o + n.tl), n.tl && e.quadraticCurveTo(a, o, a + n.tl, o), e.closePath(), e.fill(), e.stroke(), e.fillStyle = i ? $.M.color : $.R.color, e.fontFace = {
                                fontSize: "10",
                                fontFamily: "sans-serif"
                            }, e.textAlign = "center", e.textBaseline = "middle", e.fillText(r, s / 2, l / 2)
                        }
                    }, {
                        key: "_renderSelectAllButton",
                        value: function(e) {
                            var t = Gl.selectAllImage;
                            e.drawImage(t, 0, 0, t.width, t.height)
                        }
                    }, {
                        key: "_renderColumnMenu",
                        value: function(e, t, n) {
                            var r = this;
                            t.svgTableMenu.column = e.save();
                            var i = -this.offset.x;
                            e.translate(i, this.padding + this.offset.y);
                            var a = t.page.lines[0].tablecells,
                                o = a.length,
                                s = a.reduce((function(e, t, r) {
                                    var i = {
                                        index: r,
                                        isActive: -1 !== n.indexOf(r),
                                        rect: t.rect
                                    };
                                    return i.isActive ? e.push(i) : e.unshift(i), e
                                }), []);
                            t.svgTableMenu.columnChildren = [], s.forEach((function(n) {
                                var i = n.index,
                                    a = n.isActive,
                                    s = n.rect,
                                    l = s.left,
                                    c = s.top,
                                    d = s.width,
                                    h = {
                                        tl: 0,
                                        tr: 0,
                                        bl: 0,
                                        br: 0
                                    };
                                0 === i && (h.tl = 2, h.bl = 2), i === o - 1 && (h.tr = 2, h.br = 2);
                                var u = {
                                    index: i,
                                    node: e.save()
                                };
                                e.translate(l, c);
                                var f = function(e) {
                                    for (var t = "", n = "A".charCodeAt(0), r = "Z".charCodeAt(0) - n + 1, i = e; i >= 0;) t = String.fromCharCode(i % r + n) + t, i = Math.floor(i / r) - 1;
                                    return t
                                }(i);
                                r._renderSelectCellButton(e, {
                                    left: 0,
                                    top: 0,
                                    width: d,
                                    height: $.Q
                                }, h, f, a), t.svgTableMenu.columnChildren.push(u), e.restore()
                            })), e.restore()
                        }
                    }, {
                        key: "_renderRowMenuMask",
                        value: function(e, t, n) {
                            t.svgTableMenu.rowMask = e.save(), e.translate(-this.padding - (t.view.verticalPadding + this.offset.x), n ? this.offset.y : -1);
                            var r = t.view.verticalPadding - 1,
                                i = Math.round(t.rect.bottom) - (Math.round(t.rect.top) + Math.round(t.rect.height)),
                                a = t.rect.height + i + (n ? 0 : 1);
                            e.fillStyle = "#fff", e.fillRect(0, 0, r, a), e.restore()
                        }
                    }, {
                        key: "_renderRowMenu",
                        value: function(e, t, n, r) {
                            var i = this;
                            t.svgTableMenu.row = e.save();
                            var a = t._drawingOffset.x;
                            e.translate(a, 0), this._renderRowMenuMask(e, t, r);
                            for (var o = t.page.lines.filter((function(e) {
                                    return e.isInTable
                                })), s = o.length, l = void 0, c = 0, d = t._prevTable; d;) c += d.page.lines.length, d = d._prevTable;
                            var h = o.reduce((function(e, t, r) {
                                var i = {
                                        index: r,
                                        isActive: -1 !== n.indexOf(r),
                                        rect: {
                                            left: t.rect.left,
                                            top: t.rect.top,
                                            height: t.rect.height
                                        }
                                    },
                                    a = t.tablecells[0].merge_type;
                                if (a !== yr.e.FIRST && (l || a !== yr.e.MIDDLE && a !== yr.e.LAST)) {
                                    if (a === yr.e.MIDDLE || a === yr.e.LAST) return l.rect.height += i.rect.height, e
                                } else l = i;
                                return i.displayIndex = c, i.isActive ? e.push(i) : e.unshift(i), c++, e
                            }), []);
                            t.svgTableMenu.rowChildren = [], h.forEach((function(n) {
                                var r = n.index,
                                    a = n.displayIndex,
                                    o = n.isActive,
                                    l = n.rect,
                                    c = l.left,
                                    d = l.top,
                                    h = l.height,
                                    u = {
                                        tl: 0,
                                        tr: 0,
                                        bl: 0,
                                        br: 0
                                    };
                                0 === r && (u.tl = 2, u.tr = 2), r === s - 1 && (u.bl = 2, u.br = 2);
                                var f = {
                                    index: r,
                                    node: e.save()
                                };
                                e.translate(c, d);
                                var v = (a + 1).toString();
                                i._renderSelectCellButton(e, {
                                    left: 0,
                                    top: 0,
                                    width: $.Q,
                                    height: h
                                }, u, v, o), t.svgTableMenu.rowChildren.push(f), e.restore()
                            })), e.restore()
                        }
                    }, {
                        key: "render",
                        value: function(e, t, n) {
                            var r = this.canvas.context,
                                i = this.mobilePage;
                            i.svgTableMenu = {}, r.seekEndInsertPos && r.seekEndInsertPos();
                            var a = i.svgTableMenu.wrapper = r.save("table-menu");
                            e || a.setAttribute("display", "none"), r.translate(this.offset.x, i.page.position2parent.y);
                            var o = !i._prevTable;
                            o && this._renderColumnMenu(r, i, n), this._renderRowMenu(r, i, t, o), o && this._renderSelectAllButton(r, i), r.restore()
                        }
                    }]), t
                }(p)),
                Vl = n("2c4e"),
                Xl = n("3a93"),
                ql = n("8042");

            function Yl(e, t, n, r) {
                for (var i = n, a = 0; a < t; ++a) {
                    var o = e[a];
                    o.startLineNumbering && o.startLineNumbering === i ? i = o.nextLineNumbering : (o.startLineNumbering = i, o.isTable || o.page.lines.forEach((function(e) {
                        ii(e, r) && ++i
                    })), o.nextLineNumbering = i)
                }
            }
            var Zl = function() {
                    function e(t, n) {
                        var r = this;
                        o()(this, e), this.lastRenderRects = [], this.schedulerUpdateTask = function(e) {
                            var t = window.APP.scheduler,
                                n = t.PRIORITY,
                                r = t.taskName.jumpTypo,
                                i = n.JumpTypoPriority;
                            t.scheduleCallback(i, {
                                callback: function() {
                                    return e()
                                },
                                name: r,
                                resetEvents: []
                            })
                        }, this.workspace = t, this.data = n, this.view = n.typoinfo, this.typoMode = t.app.typoMode, this.pageRender = new ki, this.renderInterval = 0, this.rootSvgHeight = 0, this.rootSvgWidth = 0, this.webshapeDraw = null, this.lineTextureId = [], this.rect = {}, this.clearWhenIdle = window.utils.Lodash.debounce(this.clearWhenIdle.bind(this), 2e3), this.touching = !1, this.checkEyeProtectMode = this.checkEyeProtectMode.bind(this), document.addEventListener("touchstart", (function() {
                            r.touching = !0
                        })), document.addEventListener("touchend", (function() {
                            r.touching = !1, r.watermarkSvg && r.watermarkPattern && (r.watermarkSvg.getSvg().style.top = r.getWatermarkTop(r.watermarkPattern))
                        }))
                    }
                    return l()(e, [{
                        key: "onAfterFirstRender",
                        value: function() {
                            this.afterFirstRender = !0
                        }
                    }, {
                        key: "isTableNonEditable",
                        value: function(e) {
                            if (window.APP.restrictEditHandler.isInFormProtectMode && e) {
                                var t = this.workspace.app.formatContentController,
                                    n = e.pos,
                                    r = e.len;
                                if (!t.checkIsEditable(n, r)) return !0
                            }
                            return !1
                        }
                    }, {
                        key: "init",
                        value: function() {
                            return this.onScroll()
                        }
                    }, {
                        key: "onScroll",
                        value: function() {
                            var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {},
                                t = arguments[1];
                            return this.refreshCanvas(e.detail && e.detail.renderRect, !1, t), this.getCvsList()
                        }
                    }, {
                        key: "onResize",
                        value: function() {
                            this.refreshCanvas()
                        }
                    }, {
                        key: "getFilenameContainerInfo",
                        value: function() {
                            if (this.typoMode === Rr.a.MODE_WEB) {
                                var e = this.view,
                                    t = e.width,
                                    n = e.verticalPadding,
                                    r = e.horizontalPadding;
                                return {
                                    width: Math.round(t - 2 * r),
                                    height: Math.round(n),
                                    container: this.fileNameContainerDiv
                                }
                            }
                        }
                    }, {
                        key: "createWebshapeDrawingContainer",
                        value: function() {
                            this.webshapeDraw = new oo.a({
                                canvas_unit: this.outerDiv,
                                svgRoot: this.shadowRoot
                            })
                        }
                    }, {
                        key: "renderMediaShape",
                        value: function(e) {
                            this.mediaShapeBase || (this.mediaShapeBase = new Hs({
                                canvas: this.outerDiv,
                                svgRoot: this.rootSvg.getSvg(),
                                pageNum: this.layout_index
                            })), this.mediaShapeBase.renderMediaShape(e)
                        }
                    }, {
                        key: "checkEyeProtectMode",
                        value: function() {
                            this.workspace.app.isWebMode() && this.workspace.isEyeProtectMode() ? Object(ao.a)(this.outerDiv, "w-page-eye-protect-mode") : Object(ao.i)(this.outerDiv, "w-page-eye-protect-mode")
                        }
                    }, {
                        key: "createBox",
                        value: function(e) {
                            if (this.typoMode == Rr.a.MODE_WEB) {
                                var t = Object(ro.d)({
                                        type: "div",
                                        classname: "canvas-unit outbox",
                                        style: "position: absolute; z-index: 0; background: #fff;\n                box-shadow: var(--kd-box-shadow-small);"
                                    }),
                                    n = Object(ro.d)({
                                        type: "div",
                                        classname: "wps-custom-shadow-root"
                                    }),
                                    r = Object(ao.b)(n);
                                this.shadowRoot = r, (r || t).appendChild(e), r && t.appendChild(n), this.outerDiv = t, this.checkEyeProtectMode();
                                var i = this.view,
                                    a = Math.round(i.width - 2 * i.horizontalPadding),
                                    o = Math.round(i.verticalPadding),
                                    s = Object(ro.d)({
                                        classname: "view-container",
                                        type: "div",
                                        style: "position: absolute; z-index: 2; left:" + Math.round(i.horizontalPadding) + "px; top:0px; width:" + a + "px; height:" + o + "px"
                                    });
                                this.fileNameContainerDiv = s, t.appendChild(s);
                                var l = this.data.doc.docInfo;
                                return Vl.default.dispatchEvent(Yr.a.webMode.ON_UPDATE_OUTDIV, {
                                    containerDiv: s,
                                    containerHeight: o,
                                    containerWidth: a,
                                    docInfo: l
                                }), t
                            }
                            return e
                        }
                    }, {
                        key: "updateBox",
                        value: function() {
                            this.webshapeDraw && this.webshapeDraw.clearWebshape(), this.mediaShapeBase && this.mediaShapeBase.clearMediaShape();
                            var e = this.view,
                                t = Math.round(e.width - 2 * e.horizontalPadding),
                                n = Math.round(e.verticalPadding);
                            Object.assign(this.fileNameContainerDiv.style, {
                                width: t + "px"
                            });
                            var r = this.data.doc.docInfo;
                            Vl.default.dispatchEvent(Yr.a.webMode.ON_UPDATE_OUTDIV, {
                                containerDiv: this.fileNameContainerDiv,
                                containerHeight: n,
                                containerWidth: t,
                                docInfo: r
                            })
                        }
                    }, {
                        key: "getWatermarkPattern",
                        value: function(e) {
                            return Xa(e, this, this.watermarkSvg)
                        }
                    }, {
                        key: "getWatermarkWrapperInfo",
                        value: function() {
                            var e = {};
                            return window.APP.isWebMode() ? (e.wrapper = this.outerDiv, e.wrapperWidth = this.view.width, e.wrapperHeight = this.view.height) : (e.wrapper = this.workspace.container, e.wrapperWidth = Math.max(this.workspace.scrollWidth, document.body.cacheDOMAttr.clientWidth), e.wrapperHeight = Math.max(this.workspace.scrollHeight, document.body.cacheDOMAttr.clientHeight)), e
                        }
                    }, {
                        key: "isRendered",
                        value: function(e) {
                            var t = e.top,
                                n = e.bottom,
                                r = this.view.hitViewPage(t, !0),
                                i = this.view.layout_pages;
                            if (r) {
                                for (var a = r.index; a < i.length && a < this.view.pageCount; ++a) {
                                    var o = i[a];
                                    if (o.rect.top >= n) break;
                                    if (!o.svgNode || o.isUpdate) return !1
                                }
                                return !0
                            }
                            return !1
                        }
                    }, {
                        key: "refreshCanvas",
                        value: function(e, t) {
                            var n = this,
                                r = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : {},
                                i = !1,
                                a = Date.now();
                            if (this.rootSvg ? window.APP.isAdaptMode() && this.view.width !== this.rootSvg.width && (this.rootSvg.width = this.view.width, this.updateBox()) : (this.rootSvg = new to.a({
                                    width: this.view.width,
                                    height: this.innerHeight,
                                    segmentOffsetHeight: window.APP.isWebMode() ? 0 : Object(ql.a)(),
                                    ctx: Object(io.a)()
                                }), this.workspace.container.appendChild(this.createBox(this.rootSvg.getSvg())), this.rootSvgHeight = this.innerHeight), this.isWatermarkRendered = !t, !this.watermarkSvg && this.workspace.app.getWatermark()) {
                                var o = this.getWatermarkWrapperInfo(),
                                    s = o.wrapper,
                                    l = o.wrapperWidth,
                                    c = o.wrapperHeight;
                                this.watermarkSvg = new to.a({
                                    width: l,
                                    height: c,
                                    ctx: Object(io.a)()
                                });
                                var d = this.watermarkSvg.getSvg(),
                                    h = "position: absolute; top: 0; left: 0; pointer-events: none;";
                                window.APP.isWebMode() ? h += "width: 100%; height: 100%" : this.watermarkSvg.reSize({
                                    width: l,
                                    height: 7 * document.documentElement.offsetHeight
                                }), d.setAttribute("style", h), s.appendChild(d), this.watermarkSvgWidth = l, this.watermarkSvgHeight = c, this.isWatermarkRendered = !1, this.watermarkPattern = this.getWatermarkPattern(this.workspace.app.getWatermark()).pattern, this.localWatermark = this.workspace.app.getWatermark()
                            }
                            var u = this.view,
                                f = B.a.getZoom(),
                                v = e || this.getRenderPage(t),
                                g = v.top,
                                p = v.bottom,
                                m = !1;
                            if (this.data.typoinfo.updater) {
                                var y = !1;
                                if (this.afterFirstRender) {
                                    var b = u.layout_pages[u.pageCount - 1];
                                    if (b && b.isPageBroken && b.rect.top <= p) {
                                        var w = b.page.range;
                                        if (!w) return;
                                        var x = this.data.doc.getDataLogic("final").getPapx(w.pos);
                                        x.len < 1600 && (y = !0)
                                    }
                                }
                                var k = this.data.typoinfo.updater.updateViewport({
                                    top: g,
                                    left: 0,
                                    bottom: p,
                                    right: this._pageWidth
                                }, {
                                    disableTableBreak: this.afterFirstRender,
                                    disablePageBreak: y
                                });
                                m = k.hasUpdate
                            }
                            var S = g;
                            S || (S = u.verticalPadding);
                            var _ = u.hitViewPage(S),
                                C = void 0;
                            C = u.pageCount === u.layout_pages.length ? u.layout_pages : u.layout_pages.slice(0, u.pageCount), t && C.forEach((function(e) {
                                e.onDel()
                            }));
                            var P = u.size,
                                I = P.width,
                                R = P.height;
                            if (R === this.rootSvgHeight && I === this.rootSvgWidth && this.zoom == f || (this.rootSvg.reSize(u.size), this.rootSvgHeight = R, this.rootSvgWidth = I, this._noScalePattern && this._noScalePattern.forEach((function(e) {
                                    Fi(e.pattern, e.width, e.height)
                                }))), this.outerDiv) {
                                var M = this.workspace.container.cacheDOMAttr.clientWidth;
                                this.workspaceWidth != M && (this.relationRect = null, this.workspaceWidth = M);
                                var N = this.view.viewOffset.y * f,
                                    E = 0;
                                window.APP.isAdaptMode() ? E = this.view.offsetLeft : (this.view.width * f < M && (E = Math.round((M - this.view.width * f) / 2)), E = Math.max(Math.round((u.padding || 0) / 2), E)), Object.assign(this.outerDiv.style, {
                                    left: E + "px",
                                    top: N + "px",
                                    width: Math.round(this.view.width * f) + "px",
                                    height: Math.round(this.view.height * f) + "px"
                                }), this.view.setViewOffsetX(E / f), this.view.setViewOffsetY(N / f), Object.assign(this.rect, {
                                    width: Math.round(this.view.width * f) - (u.padding || 0) / 2,
                                    height: Math.round(this.view.height * f),
                                    left: E,
                                    top: N,
                                    x: E,
                                    y: N,
                                    right: E + Math.round(this.view.width * f) - (u.padding || 0) / 2,
                                    bottom: N + Math.round(this.view.height * f)
                                })
                            }
                            if (this.fileNameContainerDiv && Object.assign(this.fileNameContainerDiv.style, {
                                    transform: "scale(" + f + ")",
                                    "transform-origin": "left top",
                                    left: Math.round(u.horizontalPadding * f) + "px"
                                }), this.watermarkSvg) {
                                if (window.APP.isWebMode()) {
                                    var L = this.getWatermarkWrapperInfo(),
                                        O = L.wrapperWidth,
                                        A = L.wrapperHeight;
                                    O === this.watermarkSvgWidth && A === this.watermarkSvgHeight || (this.watermarkSvg.reSize({
                                        width: O,
                                        height: A
                                    }), this.watermarkSvgWidth = O, this.watermarkSvgHeight = A)
                                } else this.touching || (this.watermarkSvg.getSvg().style.top = this.getWatermarkTop(this.watermarkPattern));
                                JSON.stringify(this.localWatermark) !== JSON.stringify(this.workspace.app.getWatermark()) && (this.isWatermarkRendered = !1, this.localWatermark = this.workspace.app.getWatermark())
                            }
                            S || (S = u.verticalPadding), xl(), Vr.fixBkmkMarkWidth(), (window.APP.isWebMode() && this.isCooperationMode !== window.APP.isCooperationMode || T.isMobile && this.isEditMode !== window.APP.isEditMode) && C.forEach((function(e) {
                                e.onDel()
                            })), u.backgroundShape && this._renderBackgroundShape(u);
                            var F = [];
                            if (_) {
                                var D = new Xl.b(u),
                                    j = new at.a,
                                    W = window.APP.isWebMode() && C[0].section.getLineNumbering(),
                                    z = W && W.step && W,
                                    U = u.backgroundShape;
                                if (U && U.shapeData) {
                                    var G = U.shapeData.private.fill,
                                        H = G || {},
                                        V = H.pattern,
                                        X = H.color,
                                        q = H.backgroundColor;
                                    X ? j.pageShd = {
                                        pattern: V,
                                        color: X,
                                        backgroundColor: q
                                    } : delete j.pageShd
                                } else delete j.pageShd;
                                j.enter(u);
                                var Y = z && {
                                        count: Math.max(z.start + 1, 1)
                                    },
                                    Z = z ? {
                                        lineNumberingCount: Y,
                                        lineNumbering: {
                                            restart: Kr.a,
                                            start: z.start || 0,
                                            step: z.step,
                                            blankNoLineNumber: z.blankNoLineNumber
                                        },
                                        isRTL: C[0].section.getColumnsBidi()
                                    } : null,
                                    Q = z && z.step || 0;
                                if (this._lineNumberingStep && this._lineNumberingStep !== Q && C.forEach((function(e) {
                                        e.isUpdate = !0
                                    })), this._lineNumberingStep = Q, z && _.index > 0) {
                                    var J = C[_.index - 1];
                                    J.nextLineNumbering || Yl(C, _.index, Math.max(z.start + 1, 1), z.blankNoLineNumber), Y.count = J.nextLineNumbering
                                }
                                var K = function(e, t) {
                                    var r = C[e];
                                    if (r.rect.top >= p) return r.svgNode && r.isUpdate ? (r.onDel(), "continue") : "break";
                                    F.push(r);
                                    var a = r.page && r.page.range,
                                        o = a || {},
                                        s = o.pos,
                                        l = o.len,
                                        c = s,
                                        d = s + l,
                                        h = window.APP.data.doc.protectExceptions.getExceptions(a).findIndex((function(e) {
                                            var t = e.pos,
                                                n = t + e.len;
                                            if (!(t >= d || n <= c) || t === n && t === c && n < d) return !0
                                        })) > -1;
                                    if (!r.svgNode || r.isUpdate || Y && Y.count !== r.startLineNumbering || h) D.composeMobilePage(r), h && ((Z = Z || {}).hasExceptions = !0), r.isUpdate && (i = !0), n.renderMobilePage(r, j, Z), r.isUpdate = !1;
                                    else if (z) Z.lineNumberingCount.count = r.nextLineNumbering;
                                    else if (r.startLineNumbering) {
                                        var u = r.page.svgNode,
                                            f = Object(nr.b)("line-numbering", u);
                                        f && u.removeChild(f), delete r.startLineNumbering, delete r.nextLineNumbering
                                    }
                                };
                                e: for (var $ = _.index, ee = C.length; $ < ee; ++$) {
                                    var te = K($, ee);
                                    switch (te) {
                                        case "continue":
                                            continue;
                                        case "break":
                                            break e
                                    }
                                }
                                for (var ne = _.index - 1; ne > -1; ne--) {
                                    var re = this.lastRenderRects[ne];
                                    re && re.bottom > g && C[ne].onDel()
                                }
                                j.exit()
                            }
                            this.typoMode == Rr.a.MODE_MOBILE && this._renderTableMenu(), wa({
                                layoutPages: F,
                                ctx: this.rootSvg,
                                funcGetCanvasUnit: function(e) {
                                    return new Ml(n.rootSvg, e, n)
                                }
                            }), this.renderWatermark(), this.renderUILControl(), this.renderUILCatalog(), this.zoom = f, this.isCooperationMode = window.APP.isCooperationMode, this.isEditMode = window.APP.isEditMode, this._updateSvgForSelectionChange();
                            var ie = r.doNotClear;
                            T.isMobile && !0 === ie || this.clearWhenIdle(), this.renderInterval = Date.now() - a;
                            var ae = r.onUpdate;
                            m && ae && ae(), i && (Zi.c.addCost("renderCost", this.renderInterval), Zi.c.markUserActionUpdateScreen()), this.mediaShapeBase && this.mediaShapeBase.clearMediaShape(), this.mediaShapeBase && this.mediaShapeBase.updateMediaShape()
                        }
                    }, {
                        key: "getWatermarkTop",
                        value: function(e) {
                            if (e) {
                                var t = e.getAttribute("height"),
                                    n = Number(t);
                                if (!isNaN(t) && n > 0) return Math.ceil((this.workspace.scrollTop - 3 * document.documentElement.offsetHeight + Il.b) / n) * n + "px"
                            }
                            return 0
                        }
                    }, {
                        key: "getRenderPage",
                        value: function(e) {
                            var t = B.a.getZoom(),
                                n = this.workspace.scrollTop / t || this.view.verticalPadding || 0,
                                r = this._pageHeight / t,
                                i = void 0;
                            return i = this.afterFirstRender && !1 !== e ? 1.5 * r : r, {
                                top: Math.max(0, n - .5 * r),
                                bottom: n + i,
                                zoom: t
                            }
                        }
                    }, {
                        key: "clearWhenIdle",
                        value: function() {
                            if (!this.clearing) {
                                var e = !1,
                                    t = this.rootSvg.currentNode.children;
                                if (t.length >= 300) e = !0;
                                else if (0 !== t.length) {
                                    var n = 0;
                                    this.view.layout_pages.forEach((function(e) {
                                        e.svgNode && (n += e.rect.height)
                                    }));
                                    var r = 5 * this._pageHeight;
                                    n > r && (e = !0)
                                }
                                e && (this.clearing = !0, this.schedulerUpdateTask(this.clearInVisibleNode.bind(this)))
                            }
                        }
                    }, {
                        key: "enableClean",
                        value: function() {
                            delete this._disableClean
                        }
                    }, {
                        key: "disableClean",
                        value: function() {
                            this._disableClean = !0
                        }
                    }, {
                        key: "clearInVisibleNode",
                        value: function() {
                            if (!this._disableClean) {
                                var e = this.view.layout_pages,
                                    t = this.getRenderPage(),
                                    n = t.top,
                                    r = t.bottom;
                                e.forEach((function(e) {
                                    if (e.svgNode && (e.rect.bottom <= n || e.rect.top >= r))
                                        if (e.isTable)
                                            if (e._nextTable || !e.page.lines[e.page.lines.length - 1].isLastTable) e.onDel(!0);
                                            else {
                                                e.onDel();
                                                for (var t = e._prevTable; t;) t.cleanCardRenderInfo(), t = t._prevTable
                                            }
                                    else e.onDel()
                                })), this.refreshCanvas(void 0, void 0, {
                                    doNotClear: !0
                                }), this.clearing = !1
                            }
                        }
                    }, {
                        key: "moveRect",
                        value: function() {
                            this.refreshCanvas()
                        }
                    }, {
                        key: "_clearAll",
                        value: function() {
                            this.view.layout_pages.forEach((function(e) {
                                e.onModify()
                            }))
                        }
                    }, {
                        key: "onSelectionChanged",
                        value: function() {
                            var e = this.workspace;
                            xl(), e.tableMenuSvgs && e.tableMenuSvgs.forEach((function(e) {
                                e.svgNode && e.svgNode.setAttribute("display", "none")
                            })), e.tableMenuSvgs = [];
                            var t = !1;
                            window.APP.forceCompose || this.data.doc.isPalaceMuseumTemplate || window.APP.isCooperationMode != this.isCooperationMode ? (t = !0, this._clearAll()) : (this._updateSvgForSelectionChange(), this._updateRevisionActive(), this._updateDocumentFieldActive(), this.typoMode == Rr.a.MODE_MOBILE && this._activateTableMenu()), null == this._isEditMode ? this._isEditMode = window.APP.isEditMode : this._isEditMode != window.APP.isEditMode && (this._isEditMode = window.APP.isEditMode, t || this._clearAll())
                        }
                    }, {
                        key: "isAllowRenderShapeSelection",
                        value: function() {
                            var e = this.data.selection,
                                t = e.activeShapeIdxPath,
                                n = e.activeShape,
                                r = void 0 === n ? {} : n,
                                i = this.typoMode === Rr.a.MODE_WEB;
                            return t && !(i && r.isEmbedShape)
                        }
                    }, {
                        key: "_updateSvgForSelectionChange",
                        value: function() {
                            var e = this,
                                t = new Map;
                            bl(this.view, 0, (function() {
                                e.commentSvgNodeManagers && e.commentSvgNodeManagers.size && e.commentSvgNodeManagers.forEach((function(e) {
                                    e.clearCommentsUnderline()
                                }))
                            }), (function(n) {
                                var r = t.get(n);
                                return r || (r = new Ml(e.rootSvg, n, e), t.set(n, r)), r
                            })), this.isAllowRenderShapeSelection() && this._renderShapeSelection(), window.APP.isCommentState && this._renderBackGroundWhenAddComment()
                        }
                    }, {
                        key: "_updateRevisionActive",
                        value: function() {
                            this.revisionSvgNodeManagers && this.revisionSvgNodeManagers.size && this.revisionSvgNodeManagers.forEach((function(e) {
                                e.updateActive()
                            }))
                        }
                    }, {
                        key: "_updateDocumentFieldActive",
                        value: function() {
                            this.documentFieldSvgNodeManagers && this.documentFieldSvgNodeManagers.size && this.documentFieldSvgNodeManagers.forEach((function(e) {
                                e.updateActive()
                            }))
                        }
                    }, {
                        key: "_renderShapeStart",
                        value: function() {
                            var e = this.data.selection.activeShape;
                            if (e && e.upper && e.viewPage.svgNode) {
                                var t = e.upper,
                                    n = Object(nr.e)(t),
                                    r = Object(oi.c)(n[0].svgNode, "shapeSelection", this.rootSvg),
                                    i = r.currentNode;
                                if (this.workspace.selectionSvgs.findIndex((function(e) {
                                        return e === i
                                    })) > -1) return;
                                Object(nr.s)([e, r], r, n, nr.v), this.workspace.selectionSvgs.push(i)
                            }
                        }
                    }, {
                        key: "_renderShapeSelection",
                        value: function() {
                            var e = this,
                                t = this.data.selection.activeShape;
                            if (t) {
                                var n = t.shape_tree_type,
                                    r = t.id,
                                    i = t.isRealPicture;
                                t.isPresetDrawing ? this._renderShapeStart() : this.data.shapeManager.getShapeUrl(n, r, i ? Di.a.RENDER : Di.a.PREVIEW).then((function() {
                                    var t = e.data.selection.activeShape;
                                    t && t.id === r && t.shape_tree_type === n && e._renderShapeStart()
                                }), (function() {}))
                            }
                        }
                    }, {
                        key: "_renderBackGroundWhenAddComment",
                        value: function() {
                            var e = this,
                                t = this.data.selection;
                            if (t && t.begin && t.end) {
                                var n = t.begin.position,
                                    r = t.end.position,
                                    i = !1;
                                if (r === n) {
                                    i = !0;
                                    var a = t.begin.pos.line.viewPage;
                                    r = a.end, n = a.begin
                                }
                                var o = [{
                                    pos: n,
                                    len: r - n
                                }];
                                Object(nr.i)(o, this.view).forEach((function(t) {
                                    if (t.viewPage.svgNode) {
                                        var n = t.range.pos,
                                            r = n + t.range.len,
                                            a = o.filter((function(e) {
                                                return !(e.len <= 0 || e.pos >= r || e.pos + e.len <= n)
                                            }));
                                        if (a && a.length) {
                                            var s = void 0,
                                                l = void 0;
                                            i ? (s = n, l = r - n) : (s = Math.max(n, a[0].pos), l = Math.min(r - s, a[0].len));
                                            var c = Object(nr.f)([{
                                                pos: s,
                                                len: l
                                            }], t);
                                            if (c) {
                                                var d = Object(nr.e)(t),
                                                    h = Object(oi.c)(d[0].svgNode, "selection", e.rootSvg),
                                                    u = h.currentNode;
                                                Object(nr.s)([c, h, null, !0], h, d, nr.o), e.workspace.selectionSvgs.push(u)
                                            }
                                        }
                                    }
                                }))
                            }
                        }
                    }, {
                        key: "_activateTableMenu",
                        value: function() {
                            var e = this;
                            if (window.APP.isEditMode) {
                                var t = this.data.selection.getNormalRanges(),
                                    n = Object(nr.i)(t, this.view, !1),
                                    r = Array.from(n).reduce((function(e, t) {
                                        for (var n = t; n.layoutType !== Ne.c.MobilePage; n = n.parent);
                                        return n.isTable && e.add(n), e
                                    }), new Set);
                                r.forEach((function(n) {
                                    var i = n.svgTableMenu && n.svgTableMenu.wrapper,
                                        a = Wl(t, n),
                                        o = a.activeRows,
                                        s = a.activeColumns,
                                        l = a.tableRange;
                                    i && (e.workspace.tableMenuSvgs.push({
                                        svgNode: i
                                    }), i.removeAttribute("display"), e.isTableNonEditable(l) || new Hl({
                                        context: e.rootSvg
                                    }, {
                                        data: e.data,
                                        mobilePage: n
                                    }).activate(o, s));
                                    for (var c = n._prevTable; c && c._prevTable;) c = c._prevTable;
                                    c && c.svgTableMenu && !r.has(c) && (c.svgTableMenu && c.svgTableMenu.wrapper.removeAttribute("display"), new Hl({
                                        context: e.rootSvg
                                    }, {
                                        data: e.data,
                                        mobilePage: c
                                    }).activate([], s))
                                }))
                            }
                        }
                    }, {
                        key: "_renderTableMenu",
                        value: function() {
                            var e = this,
                                t = window.APP.isEditMode;
                            if (!window.APP.isReadOnly() && t) {
                                var n = this.data.selection.getNormalRanges(),
                                    r = Object(nr.i)(n, this.view, !1),
                                    i = Array.from(r);
                                i.reduce((function(e, t) {
                                    var n = t.viewPage;
                                    if (n.svgNode && n.isTable) {
                                        e.add(n);
                                        for (var r = n._prevTable; r;) r.svgNode && e.add(r), r = r._prevTable;
                                        for (var i = n._nextTable; i;) i.svgNode && e.add(i), i = i._nextTable
                                    }
                                    return e
                                }), new Set).forEach((function(t) {
                                    var r = Wl(n, t),
                                        a = r.activeRows,
                                        o = r.activeColumns,
                                        s = r.tableRange;
                                    if (!e.isTableNonEditable(s)) {
                                        var l = o;
                                        if (0 !== o.length || t._prevTable || (l = Wl(n, i[0].viewPage).activeColumns), t.svgTableMenu && t.svgTableMenu.wrapper) try {
                                            t.svgTableMenu.wrapper.parentNode.removeChild(t.svgTableMenu.wrapper)
                                        } catch (e) {}
                                        var c = window.APP.isEditMode,
                                            d = e.rootSvg.saveAndRestore(null, t.svgNode).ctx;
                                        if (new Hl({
                                                context: d
                                            }, {
                                                data: e.data,
                                                mobilePage: t
                                            }).render(c, a, l), c) {
                                            var h = t.svgTableMenu.wrapper;
                                            e.workspace.tableMenuSvgs || (e.workspace.tableMenuSvgs = []), e.workspace.tableMenuSvgs.push({
                                                svgNode: h
                                            })
                                        }
                                    }
                                }))
                            }
                        }
                    }, {
                        key: "renderMobilePage",
                        value: function(e, t, n) {
                            var r = n && n.rootSvg || this.rootSvg;
                            t.enter(e);
                            var i = e.svgNode;
                            e.svgNode = r.save(null, i);
                            var a = e.rect,
                                o = a.top,
                                s = a.bottom;
                            if (i) i.setAttribute("transform", "translate(" + Math.round(e.rect.left - e._drawingOffset.x) + ", " + Math.round(o) + ")");
                            else if (r.translate(Math.round(e.rect.left - e._drawingOffset.x), Math.round(o)), function(e) {
                                    return !(e.outer_rect.height <= 0) && ((e.isFootnoteSep || !!e.isEndnoteSep) && (window.APP.data.doc.settings.getFootnotePr() || {
                                        showSeparator: !0
                                    }).showSeparator)
                                }(e)) {
                                var l = Math.min(ka.c, e.rect.width),
                                    c = ka.b / 2,
                                    d = c,
                                    h = r;
                                h.save(), h.moveTo(0, c), h.lineTo(l, d), h.stroke(), h.restore()
                            }
                            s - o > 1e4 && r.getSvg().setAttribute("style", "transform: translateZ(0);"), e.renderEmbeds = [];
                            var u = new Ml(r, e, this, !0),
                                f = this.pageRender;
                            (f.reset(u, u.ctx, this.data), n && n.lineNumbering && (e.startLineNumbering = n.lineNumberingCount.count), f.render(e.page, !1, t, n), n && n.lineNumbering && (e.nextLineNumbering = n.lineNumberingCount.count), e.layers && e.layers.renderInfo && e.layers.renderInfo.removed && (e.layers.renderInfo.removed.forEach((function(e) {
                                e && e.svgNode && e.svgNode.parentNode.removeChild(e.svgNode)
                            })), delete e.layers.renderInfo.removed), e.renderEmbeds.length || e.layers || e.isTable) && new Tl(u, {
                                mobilepage: e,
                                data: this.data
                            }).render();
                            if (this.typoMode == Rr.a.MODE_MOBILE)
                                if (e.isTable);
                                else if (e.svgTableMenu) {
                                try {
                                    var v = e.svgTableMenu.wrapper;
                                    v.parentNode.removeChild(v)
                                } catch (e) {}
                                delete e.svgTableMenu
                            }
                            this.lastRenderRects[e.layout_index] = {
                                top: e.rect.top,
                                bottom: e.rect.bottom
                            }, r.restore(!1, i), t.exit(), delete e.renderInfo.expired
                        }
                    }, {
                        key: "renderUILControl",
                        value: function() {
                            if (!window.APP.workspace.getFormatContentManager().isMoving) {
                                this.uiControlNode && this.uiControlNode.parentNode && this.uiControlNode.parentNode.removeChild(this.uiControlNode), this.uiControlNode = this.rootSvg.save();
                                var e = this.data.selection,
                                    t = e.activeCtrls,
                                    n = void 0 === t ? [] : t,
                                    r = e.activeDateCtrls,
                                    i = void 0 === r ? [] : r,
                                    a = e.activeCatalogCtrls,
                                    o = void 0 === a ? [] : a,
                                    s = [].concat(y()(da(n, i)), y()(o));
                                new ua(new Ml(this.rootSvg, {}, this), this.rootSvg, {
                                    data: this.data,
                                    layoutIndex: 0
                                }).render(s), this.rootSvg.restore()
                            }
                        }
                    }, {
                        key: "renderUILCatalog",
                        value: function() {
                            if (this.uiCatalogNode && this.uiCatalogNode.parentNode && this.uiCatalogNode.parentNode.removeChild(this.uiCatalogNode), this.uiCatalogNode = this.rootSvg.save(), !window.APP.workspace.renderUILCatalog({
                                    canvas: null,
                                    ctx: this.rootSvg,
                                    data: this.data,
                                    layoutIndex: 0
                                })) {
                                var e = this.data.selection.activeCatalogs,
                                    t = void 0 === e ? [] : e;
                                new fa(null, this.rootSvg, {
                                    data: this.data,
                                    layoutIndex: 0
                                }).render(t)
                            }
                            this.rootSvg.restore()
                        }
                    }, {
                        key: "renderWatermark",
                        value: function() {
                            var e = this.workspace.app.getWatermark();
                            e && !this.isWatermarkRendered && (new aa(this, e).render(), this.isWatermarkRendered = !0)
                        }
                    }, {
                        key: "getRelationRect",
                        value: function() {
                            if (!this.relationRect) {
                                var e = this.view.viewOffset,
                                    t = new _.a.initByOriginAndSize({
                                        x: e.x,
                                        y: e.y
                                    }, {
                                        width: this.view.width,
                                        height: this.view.height
                                    });
                                this.relationRect = t.vpsc_rect
                            }
                            return this.relationRect
                        }
                    }, {
                        key: "getCvsList",
                        value: function() {
                            var e = B.a.getZoom(),
                                t = this.workspace.scrollTop / e,
                                n = this._pageHeight / e,
                                r = this.view,
                                i = t + n,
                                a = r.layout_pages,
                                o = [],
                                s = Math.max(t, r.verticalPadding),
                                l = r.hitViewPage(s);
                            if (l)
                                for (var c = l.index, d = a.length; c < d; ++c) {
                                    if (a[c].rect.top >= i) break;
                                    o.push(c)
                                }
                            return o
                        }
                    }, {
                        key: "onFontUpdate",
                        value: function() {
                            this.view.layout_pages.forEach((function(e) {
                                e.onModify()
                            }))
                        }
                    }, {
                        key: "getTaskListUseId",
                        value: function(e) {
                            return Ba(e, this, this.rootSvg)
                        }
                    }, {
                        key: "getTabUseId",
                        value: function() {
                            return Da(this, this.rootSvg)
                        }
                    }, {
                        key: "getSpellCheckPattern",
                        value: function() {
                            return Ga(this, this.rootSvg)
                        }
                    }, {
                        key: "getCloudFileId",
                        value: function(e) {
                            return Ua(e, this, this.rootSvg)
                        }
                    }, {
                        key: "getBulletListId",
                        value: function(e) {
                            return ja(e, this, this.rootSvg)
                        }
                    }, {
                        key: "getCtrlPermissionAreaPattern",
                        value: function() {
                            return qa(this, this.rootSvg)
                        }
                    }, {
                        key: "getCtrlLimitAreaPattern",
                        value: function() {
                            return Ya(this, this.rootSvg)
                        }
                    }, {
                        key: "getLineTextureId",
                        value: function(e, t) {
                            return lo(e, t, this, this.rootSvg)
                        }
                    }, {
                        key: "getCheckBoxFormId",
                        value: function(e) {
                            return qs(this, this.rootSvg, e)
                        }
                    }, {
                        key: "_renderBackgroundShape",
                        value: function(e) {
                            if (!e.backgroundPattern || this.updateBackground) {
                                var t = e.backgroundShape,
                                    n = t.rect.size,
                                    r = n.width,
                                    i = n.height,
                                    a = new to.a({
                                        width: r,
                                        height: i,
                                        ctx: Object(io.a)()
                                    }),
                                    o = new Ml(a, {}, this, !0),
                                    s = new Tl(o, {
                                        data: this.data
                                    }),
                                    l = {
                                        svgNode: a.save("background")
                                    };
                                t.renderInfo = {}, s.renderBackgroundShape(l, t), a.restore(), e.backgroundPattern = this.rootSvg.createPattern(a), o.rootSvg = this.rootSvg
                            }
                            if (e.backgroundNode) {
                                var c = e.backgroundNode.childNodes[0];
                                this.updateBackground && c && c.setAttribute("fill", "url(#" + e.backgroundPattern.id + ")"), c.setAttribute("width", e.width), c.setAttribute("height", Math.max(e.height, document.body.cacheDOMAttr.clientHeight))
                            } else this.rootSvg.resetInsertPos(), e.backgroundNode = this.rootSvg.save("background"), this.rootSvg.fillStyle = e.backgroundPattern, this.rootSvg.fillRect(0, 0, e.width, Math.max(e.height, document.body.cacheDOMAttr.clientHeight)), this.rootSvg.restore();
                            this.updateBackground = !1
                        }
                    }, {
                        key: "backgroundClear",
                        value: function() {
                            this.updateBackground = !0;
                            var e = window.APP.data.shapeManager,
                                t = this.view.backgroundShape;
                            if (t) {
                                var n = e.getShapeFromMap(4, t.shapeId, !0);
                                n && (n.orgSha1 = "", n.sha1 = "")
                            }
                        }
                    }, {
                        key: "takeScreenshot",
                        value: function(e) {
                            var t = this;
                            return new Promise((function(n, r) {
                                try {
                                    if (e.selOneShape) return void El(n, r);
                                    var i = e.size,
                                        a = i.width,
                                        o = i.height,
                                        s = new to.a({
                                            width: a,
                                            height: o,
                                            segmentOffsetHeight: window.APP.isWebMode() ? 0 : Object(ql.a)(),
                                            ctx: Object(io.a)()
                                        }),
                                        l = t.view,
                                        c = new at.a,
                                        d = l.backgroundShape;
                                    if (d && d.shapeData) {
                                        var h = d.shapeData.private.fill || {},
                                            u = h.pattern,
                                            f = h.color,
                                            v = h.backgroundColor;
                                        f ? c.pageShd = {
                                            pattern: u,
                                            color: f,
                                            backgroundColor: v
                                        } : delete c.pageShd
                                    } else delete c.pageShd;
                                    c.enter(l);
                                    var g = e.subRects[0],
                                        p = g.rect,
                                        m = g.layoutIndex,
                                        y = l.getLayoutPageCache(m);
                                    if (s.save(), s.translate(-Math.round(y.rect.left + p.left), -Math.round(y.rect.top + p.top)), d) {
                                        var b = d.rect.size,
                                            w = b.width,
                                            x = b.height,
                                            k = new to.a({
                                                width: w,
                                                height: x,
                                                ctx: Object(io.a)()
                                            }),
                                            S = new Ml(k, {}, t, !0),
                                            _ = new Tl(S, {
                                                data: t.data
                                            }),
                                            C = {
                                                svgNode: k.save("background")
                                            },
                                            P = d.backupRenderInfo();
                                        d.renderInfo = {}, _.renderBackgroundShape(C, d), k.restore();
                                        var I = s.createPattern(k);
                                        S.rootSvg = s, s.resetInsertPos(), s.save("background"), s.fillStyle = I, s.fillRect(0, 0, w + y.rect.left + p.left, x + y.rect.top + p.top), s.restore(), d.restoreRenderInfo(P)
                                    }
                                    e.subRects.forEach((function(e) {
                                        var n = e.layoutIndex,
                                            r = (e.rect, l.getLayoutPageCache(n)),
                                            i = r.backupRenderInfo();
                                        i && r.cleanRenderInfo();
                                        var a = r.revisionSvgNodeManager,
                                            o = r.commentSvgNodeManager;
                                        delete r.revisionSvgNodeManager, delete r.commentSvgNodeManager, t.renderMobilePage(r, c, {
                                            rootSvg: s
                                        });
                                        var d = new Map;
                                        wl(l, (function() {
                                            t.commentSvgNodeManagers && t.commentSvgNodeManagers.size && t.commentSvgNodeManagers.forEach((function(e) {
                                                e.clearCommentsUnderline()
                                            }))
                                        }), (function(e) {
                                            var n = d.get(e);
                                            return n || (n = new Ml(s, e, t), d.set(e, n)), n
                                        })), a && (r.revisionSvgNodeManager = a), o && (r.commentSvgNodeManager = o), i ? r.restoreRenderInfo(i) : r.cleanRenderInfo()
                                    })), s.restore(), c.exit();
                                    var R = new Image;
                                    R.onload = function() {
                                        var e = document.createElement("canvas");
                                        e.width = 2 * a, e.height = 2 * o;
                                        var t = e.getContext("2d");
                                        t.save(), t.scale(2, 2), t.drawImage(R, 0, 0), t.restore(), n(e.toDataURL())
                                    }, R.onerror = function() {
                                        r("load svg error")
                                    };
                                    var M = (new XMLSerializer).serializeToString(s.getSvg());
                                    R.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<?xml version="1.0" standalone="no"?>\r\n' + M)
                                } catch (e) {
                                    r(e)
                                }
                            }))
                        }
                    }, {
                        key: "_pageHeight",
                        get: function() {
                            return this.innerHeight
                        }
                    }, {
                        key: "_pageWidth",
                        get: function() {
                            return this.innerWidth
                        }
                    }, {
                        key: "innerHeight",
                        get: function() {
                            return this._innerHeight && !window.APP.isWebMode() || (this._innerHeight = 0 === window.innerHeight ? 500 : window.innerHeight), this._innerHeight
                        }
                    }, {
                        key: "innerWidth",
                        get: function() {
                            return window.APP.workspace.element.cacheDOMAttr.clientWidth
                        }
                    }, {
                        key: "customData",
                        get: function() {
                            return this._customData || (this._customData = {}), this._customData
                        }
                    }]), e
                }(),
                Ql = n("bc29"),
                Jl = "comment",
                Kl = function() {
                    function e() {
                        o()(this, e)
                    }
                    return l()(e, [{
                        key: "updateActive",
                        value: function() {}
                    }, {
                        key: "commit",
                        value: function() {}
                    }, {
                        key: "clean",
                        value: function() {}
                    }, {
                        key: "setShapeRevision",
                        value: function() {}
                    }, {
                        key: "setPapxRevision",
                        value: function() {}
                    }, {
                        key: "setChpxRevision",
                        value: function() {}
                    }, {
                        key: "setRevisionUnderline",
                        value: function() {}
                    }, {
                        key: "setRevisionStrikethrough",
                        value: function() {}
                    }, {
                        key: "setRevisionText",
                        value: function() {}
                    }, {
                        key: "onRemoveLineRenderInfos",
                        value: function() {}
                    }]), e
                }(),
                $l = function() {
                    function e(t, n, r, i) {
                        o()(this, e), i && t.initCanvas([Jl]), this.ctx = this.context = t.enterChildCtxByNode(n.svgNode.childNodes[0]), this.handler = r, this.page = n, this.rootSvg = t
                    }
                    return l()(e, [{
                        key: "revisionSvgNodeManager",
                        get: function() {
                            return this._revisionSvgNodeManager || (this._revisionSvgNodeManager = new Kl), this._revisionSvgNodeManager
                        }
                    }]), e
                }(),
                ec = function() {
                    function e(t) {
                        o()(this, e), this.data = t, this.view = t.typoinfo, this.pageRender = new ki, this.renderUnits = {}, this.selectionSvgGroups = []
                    }
                    return l()(e, [{
                        key: "createRenderUnit",
                        value: function(e, t) {
                            var n = this.renderUnits[e];
                            if (void 0 === n) {
                                if (!(t instanceof HTMLElement)) return console.error("Error: container must be an instance of HTML element"), null;
                                n = {
                                    container: t,
                                    rootSvg: new to.a({
                                        width: Ql.b,
                                        height: Ql.a,
                                        ctx: Object(io.a)()
                                    })
                                }, this.renderUnits[e] = n
                            } else n.container = t;
                            return t.children && t.children.length > 0 && Array.from(t.children).forEach((function(e) {
                                t.removeChild(e)
                            })), (Object(ao.b)(t) || t).appendChild(n.rootSvg.getSvg()), n
                        }
                    }, {
                        key: "removeRenderUnit",
                        value: function(e, t) {
                            var n = this.renderUnits[e];
                            if (!n) return !1;
                            var r = n.rootSvg;
                            if (n.container !== t) return !1;
                            var i = r.getSvg();
                            return t.contains(i) && t.removeChild(i), !0
                        }
                    }, {
                        key: "renderPage",
                        value: function(e, t, n) {
                            n.enter(t), t.svgNode = e.save(), e.translate(t.rect.left, t.rect.top);
                            var r = new $l(e, t, this, !0);
                            this.pageRender.reset(r, r.ctx, this.data), t.page.cleanRenderInfo(), this.pageRender.render(t.page, !0, n), e.restore(), n.exit()
                        }
                    }, {
                        key: "refresh",
                        value: function(e, t) {
                            var n = this,
                                r = [];
                            return (void 0 !== e ? [e] : Object.keys(this.renderUnits)).forEach((function(e) {
                                var i = n.renderUnits[e];
                                if (i) {
                                    var a = n.view.getCommentPage(e);
                                    if (a) {
                                        if (a.isUpdate || t) {
                                            var o = i.rootSvg;
                                            o.clear(), o.reSize({
                                                width: Ql.b,
                                                height: a.height + 2
                                            }, {
                                                withZoom: !1
                                            });
                                            var s = new at.a;
                                            s.enter(n.view), n.renderPage(o, a, s), a.isUpdate = !1, r.push(e), s.exit()
                                        }
                                    } else delete n.renderUnits[e]
                                }
                            })), r
                        }
                    }, {
                        key: "onSelectionChanged",
                        value: function() {
                            this.selectionSvgGroups.length > 0 && (this.selectionSvgGroups.forEach((function(e) {
                                try {
                                    e.parentNode.removeChild(e)
                                } catch (e) {}
                            })), this.selectionSvgGroups.length = 0);
                            var e = this.data.selection.selContext.getCommentRcId(),
                                t = this.renderUnits[e];
                            if (!t) return !1;
                            var n = this.data.selection.getNormalRanges() || [];
                            if (!(n = n.filter((function(e) {
                                    return e.len > 0
                                }))) || !n.length) return !1;
                            var r = this.view.getCommentPage(e);
                            if (!r) return !1;
                            var i = r.svgNode,
                                a = r.isUpdate,
                                o = r.page;
                            if (i && !a) {
                                var s = this.data.selection.selectionComposingRenderCheck(),
                                    l = s ? nr.a.DEFAUL_HEIGHT : nr.a.LINE_HEIGHT,
                                    c = Object(nr.f)(n, o, !0, s, l);
                                if (c && c.length) {
                                    var d = Object(nr.e)(o),
                                        h = Object(oi.c)(d[0].svgNode, "selection", t.rootSvg),
                                        u = h.currentNode;
                                    return Object(nr.s)([c, h], h, d, nr.u), this.selectionSvgGroups.push(u), !0
                                }
                            }
                            return !1
                        }
                    }]), e
                }(),
                tc = "style-preview",
                nc = function() {
                    function e() {}
                    return e.prototype.updateActive = function() {}, e.prototype.commit = function() {}, e.prototype.clean = function() {}, e.prototype.setShapeRevision = function() {}, e.prototype.setPapxRevision = function() {}, e.prototype.setChpxRevision = function() {}, e.prototype.setRevisionUnderline = function() {}, e.prototype.setRevisionStrikethrough = function() {}, e.prototype.setRevisionText = function() {}, e.prototype.onRemoveLineRenderInfos = function() {}, e
                }(),
                rc = function() {
                    function e(e, t, n) {
                        e.initCanvas([tc]), this.ctx = this.context = e.enterChildCtxByNode(t.svgNode.childNodes[0]), this.handler = n, this.page = t, this.rootSvg = e
                    }
                    return Object.defineProperty(e.prototype, "revisionSvgNodeManager", {
                        get: function() {
                            return this._revisionSvgNodeManager || (this._revisionSvgNodeManager = new nc), this._revisionSvgNodeManager
                        },
                        enumerable: !1,
                        configurable: !0
                    }), e
                }(),
                ic = function() {
                    function e(e) {
                        this.data = e, this.view = e.typoinfo.stylePreviewView, this.pageRender = new ki
                    }
                    return e.prototype.createSvg = function(e) {
                        var t = new to.a({
                            width: Ql.f,
                            height: Ql.c,
                            ctx: Object(io.a)()
                        });
                        return e.children && e.children.length > 0 && Array.from(e.children).forEach((function(t) {
                            e.removeChild(t)
                        })), (Object(ao.b)(e) || e).appendChild(t.getSvg()), t
                    }, e.prototype.refresh = function(e) {
                        var t = this.createSvg(e),
                            n = this.view.previewPage;
                        t.clear(), t.reSize({
                            width: Ql.f,
                            height: n.height + 2
                        }, {
                            customZoom: Ql.g
                        });
                        var r = new at.a;
                        r.enter(this.view), this.renderPage(t, n, r), r.exit()
                    }, e.prototype.renderPage = function(e, t, n) {
                        n.enter(t), t.svgNode = e.save(), e.translate(t.rect.left, t.rect.top);
                        var r = new rc(e, t, this);
                        this.pageRender.reset(r, r.ctx, this.data), t.page.cleanRenderInfo(), this.pageRender.render(t.page, !0, n, {}), e.restore(), n.exit()
                    }, e
                }(),
                ac = function() {
                    switch (window.APP.typoMode) {
                        case Rr.a.MODE_PC:
                        case Rr.a.MODE_PAGINATION:
                            return Dl;
                        case Rr.a.MODE_MOBILE:
                        case Rr.a.MODE_WEB:
                            return Zl;
                        default:
                            return null
                    }
                },
                oc = function() {
                    return ec
                },
                sc = function() {
                    return ic
                }
        },
        "27f1": function(e, t, n) {
            e.exports = function(e, t) {
                n.e("0298").then(n.bind(null, "1a4c")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        4722: function(e, t) {
            e.exports = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzYiIGhlaWdodD0iMzYiIHZpZXdCb3g9IjAgMCAzNiAzNiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0xOCAzNmM5Ljk0MSAwIDE4LTguMDU5IDE4LTE4UzI3Ljk0MSAwIDE4IDAgMCA4LjA1OSAwIDE4czguMDU5IDE4IDE4IDE4em0wLTJDOS4xNjMgMzQgMiAyNi44MzcgMiAxOFM5LjE2MyAyIDE4IDJzMTYgNy4xNjMgMTYgMTYtNy4xNjMgMTYtMTYgMTZ6IiBmaWxsPSIjRUJFQkVCIiBmaWxsLXJ1bGU9Im5vbnplcm8iLz48cGF0aCBmaWxsPSIjNDE3RkY5IiBkPSJNMTAgMTBoNnYyaC02em0wIDE0aDZ2MmgtNnptMTAtMTRoNnYyaC02eiIvPjxwYXRoIGZpbGw9IiM0MTdGRjkiIGQ9Ik0xMiAxMHY2aC0ydi02em0wIDEwdjZoLTJ2LTZ6bTE0IDB2NmgtMnYtNnptMC0xMHY2aC0ydi02eiIvPjxwYXRoIGZpbGw9IiM0MTdGRjkiIGQ9Ik0yMCAyNGg2djJoLTZ6Ii8+PC9nPjwvc3ZnPg=="
        },
        "7f48": function(e, t, n) {
            e.exports = n.p + "images/line_break_image.4fd05a6e.svg"
        },
        a91c: function(e, t, n) {
            e.exports = n.p + "images/line_break_soft_image.52963006.svg"
        }
    }
]);