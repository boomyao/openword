(window.webpackJsonp = window.webpackJsonp || []).push([
    ["68fa"], {
        "197f": function(e, t, i) {
            "use strict";
            i.r(t);
            var n = i("559a"),
                o = i.n(n),
                a = i("e8d1"),
                r = i.n(a),
                l = i("6b8d"),
                s = i.n(l),
                c = i("6633"),
                d = i.n(c),
                p = i("0491"),
                g = i("9a18"),
                h = i("4a1f"),
                u = i("7b49"),
                f = i("e5cc"),
                v = i("86ca"),
                b = i("273c"),
                x = i("eba9"),
                _ = i("94b7"),
                y = i("968d"),
                m = i("1ca2"),
                C = i("28bd"),
                P = i("8bb3"),
                k = i("0c8c"),
                w = i("0f35"),
                I = i("d979"),
                R = i("6ce1"),
                T = i("ee11"),
                S = i("2fb0"),
                F = i("ebcf"),
                A = i("0d4b"),
                N = i("897a"),
                L = i("e95f"),
                D = i("f671"),
                E = i("9f1c"),
                M = "zh-CN" === window.langName,
                O = function() {
                    function e(t) {
                        s()(this, e), this.sel = t
                    }
                    return d()(e, [{
                        key: "_isIgnoredChar",
                        value: function(e) {
                            return e === x.E || e === x.o || e === x.F || e === x.g || e === x.j || e === x.u
                        }
                    }, {
                        key: "_charFontChooser",
                        value: function(e, t, i) {
                            if (e === x.G && i.getPropVal("special")) return i.getProp("symbol_fontname");
                            var n = {
                                    val: 0
                                },
                                o = Object(L.b)(e);
                            switch (o) {
                                case L.a.CC_Ascii:
                                    n = i.getProp("font_name_ascii");
                                    break;
                                case L.a.CC_FarEast:
                                    n = i.getProp("font_name_asia_east");
                                    break;
                                case L.a.CC_NoFarEast:
                                    n = i.getProp("font_name_complex");
                                    break;
                                case L.a.CC_Shared:
                                    n = t ? i.getProp("font_name_asia_east") : i.getProp("font_name_complex");
                                    break;
                                case L.a.CC_Complex:
                                    n = i.getProp("font_name_ftcbi")
                            }
                            return {
                                ch: e,
                                val: n.val,
                                type: o
                            }
                        }
                    }, {
                        key: "_spanFontChooser",
                        value: function(e, t, i) {
                            for (var n = t.getPropVal("share_hint"), o = e.length, a = 0; a < o; ++a) i.push(this._charFontChooser(e.charCodeAt(a), n, t))
                        }
                    }, {
                        key: "_spansFontChooser",
                        value: function(e, t) {
                            for (var i = this.sel.data.doc.getDataLogic("final"), n = i.collectChpxs(e.pos, e.len), o = n.length, a = 0; a < o; ++a) {
                                var r = n[a].pos,
                                    l = n[a].len;
                                if (0 === a && r < e.pos) {
                                    if ((l = r + l - e.pos) <= 0) continue;
                                    r = e.pos
                                }
                                if (!(a === o - 1 && r + l > e.pos + e.len && (l = e.pos + e.len - r) <= 0)) {
                                    l > 1024 && (l = 1024);
                                    var s = i.getText(r, l);
                                    this._spanFontChooser(s, n[a].prop, t)
                                }
                            }
                        }
                    }, {
                        key: "_getAsiaFontName",
                        value: function(e) {
                            return e.getPropVal("font_name_asia_east")
                        }
                    }, {
                        key: "_getDetailedFontIds",
                        value: function(e) {
                            if (void 0 !== e) return {
                                eaFontId: e.getPropVal("font_name_asia_east"),
                                asciiFontId: e.getPropVal("font_name_ascii")
                            }
                        }
                    }, {
                        key: "getFontId",
                        value: function() {
                            var e = arguments.length > 0 && void 0 !== arguments[0] && arguments[0];
                            if (this.sel.isAutoNumSelected) {
                                var t = this.sel.selInfo.getAutoNumChpx();
                                if (t && e) return this._getDetailedFontIds(t);
                                var i = this.sel.data.autonum.getAutoNumNodeByPos(this.sel.getNormalRange().pos);
                                if (t && i && i.formatText && 0 !== i.formatText.length) {
                                    var n = this._charFontChooser(i.formatText.charCodeAt(0), t.getPropVal("share_hint"), t);
                                    return n ? n.val : void 0
                                }
                            } else {
                                var o = this.sel.selInfo.getSelectionInfo(),
                                    a = o.isTextboxSelected ? o.textbox : this.sel.getNormalRange();
                                if (0 === a.len) {
                                    var r = this.sel.selInfo.getIpChpx();
                                    if (void 0 !== r && void 0 !== r.fontName) {
                                        if (e) {
                                            var l = this.sel.data.doc.fonttable.query(r.fontName);
                                            return {
                                                eaFontId: Object(E.b)(r.fontName) ? l : void 0,
                                                asciiFontId: l
                                            }
                                        }
                                        return this.sel.data.doc.fonttable.query(r.fontName)
                                    }
                                    var s = this.sel.selInfo.getPointChpx();
                                    if (void 0 === s || void 0 === s.prop) return;
                                    var c = s.pos;
                                    c = a.pos > c ? a.pos - 1 : a.pos;
                                    var d = this.sel.data.doc.getText(c, 1);
                                    if (void 0 === d || 0 === d.length) return;
                                    if (e) return this._getDetailedFontIds(s.prop);
                                    if (M && d.charCodeAt(0) === x.o) return this._getAsiaFontName(s.prop);
                                    var p = s.prop.getPropVal("share_hint"),
                                        g = this._charFontChooser(d.charCodeAt(0), p, s.prop);
                                    return g.val
                                }
                                for (var h = [], u = o.isTextboxSelected ? [o.textbox] : this.sel.getNormalRanges(), f = u.length, v = 0; v < f; ++v) {
                                    var b = u[v];
                                    this._spansFontChooser(b, h)
                                }
                                var _ = h.length;
                                if (0 !== _) {
                                    for (var y = 0; y < _ && h[y].ch === x.g; ++y);
                                    if (y === _ && (y = _ - 1), e) return this._getFontIdEx(h, y);
                                    var m = [0, 1, 0, 0];
                                    m[0] = this.sel.data.doc.fonttable.getReservedFontFtc(D.b.ascii), m[1] = this.sel.data.doc.fonttable.getReservedFontFtc(D.b.ea), m[2] = this.sel.data.doc.fonttable.getReservedFontFtc(D.b.cs), m[3] = this.sel.data.doc.fonttable.getReservedFontFtc(D.b.bi);
                                    for (var C = void 0, P = y; y < _; ++y) {
                                        if (h[y].val < 0 && (h[y].val = m[Math.abs(h[y].val) - 1]), h[y].val !== h[P].val && !this._isIgnoredChar(h[P].ch) && !this._isIgnoredChar(h[y].ch)) return;
                                        this._isIgnoredChar(h[P].ch) && !this._isIgnoredChar(h[y].ch) && (P = y), C = h[P].val
                                    }
                                    return C
                                }
                            }
                        }
                    }, {
                        key: "_getFontIdEx",
                        value: function(e, t) {
                            var i = null,
                                n = null,
                                o = [0, 1, 0, 0];
                            o[0] = this.sel.data.doc.fonttable.getReservedFontFtc(D.b.ascii), o[1] = this.sel.data.doc.fonttable.getReservedFontFtc(D.b.ea), o[2] = this.sel.data.doc.fonttable.getReservedFontFtc(D.b.cs), o[3] = this.sel.data.doc.fonttable.getReservedFontFtc(D.b.bi);
                            for (var a = function(e, t) {
                                    return null === e || e === t ? t : void 0
                                }, r = e.length, l = t; l < r && (e[l].val < 0 && (e[l].val = o[Math.abs(e[l].val) - 1]), this._isIgnoredChar(e[l].ch) || (e[l].type === L.a.CC_Ascii ? i = a(i, e[l].val) : e[l].type === L.a.CC_FarEast && (n = a(n, e[l].val)), void 0 !== n || void 0 !== i)); ++l);
                            var s = this.sel.selInfo.getChpx();
                            return void 0 !== s && (null === n && (n = s.getPropVal("font_name_asia_east")), null === i && (i = s.getPropVal("font_name_ascii"))), {
                                eaFontId: n,
                                asciiFontId: i
                            }
                        }
                    }]), e
                }(),
                H = function() {
                    function e(t) {
                        s()(this, e), this.data = t
                    }
                    return d()(e, [{
                        key: "GetWordCountInRange",
                        value: function(e) {
                            if (0 === e.len) return 0;
                            if (0 === e.pos && e.len === this.data.doc.getMainTextLength()) return this.data.glyphpool.getWordCount().wordCount;
                            for (var t = 0, i = this.data.glyphpool, n = i.glyphGroups, o = i.wordCountCache, a = this.data.doc, r = a.getSubDocRange(a.getSubDocType(e.pos)), l = r.pos + r.len, s = e.pos, c = e.pos + e.len; s < c;) {
                                var d = o.getParaRange(s, l),
                                    p = d.begin,
                                    g = d.end;
                                if (p < 0) break;
                                var h = {
                                        wordCount: 0,
                                        fareastCharCount: 0,
                                        notFareastCharCount: 0,
                                        spaceCharCount: 0
                                    },
                                    u = n.collectGroups(Math.max(p, e.pos), Math.min(g, e.pos + e.len));
                                if (s > p) {
                                    var f = u[0];
                                    if (f && f.isGlyphFarEast()) {
                                        var v = f.clone();
                                        v.reset(s, f.end), u.splice(0, 1, v)
                                    }
                                }
                                var b = u[u.length - 1];
                                if (b && b.end > e.pos + e.len && b && b.isGlyphFarEast()) {
                                    var x = b.clone();
                                    x.reset(b.begin, e.pos + e.len), u.splice(u.length - 1, 1, x)
                                }
                                if (o.getWordCountInRange(u, h), s === p) {
                                    var _ = this.data.autonum.getAutoNumNodeByPos(p);
                                    _ && o.getAutoNumWordCount(_, a.datalogics.final.getChp(g - 1), h)
                                }
                                t += h.wordCount, s = g
                            }
                            return t
                        }
                    }]), e
                }(),
                V = i("95ab"),
                B = i("c438"),
                W = i("e327"),
                j = i("3254"),
                U = i("6b6f"),
                G = i("1a5c"),
                z = i("e789"),
                q = i("54ac"),
                X = i("eb1f"),
                K = i("ffa0"),
                Z = function() {
                    function e(t) {
                        var i = this;
                        s()(this, e), this.getTextFlow = function() {
                            var e = i.data.selection.begin.pos && i.data.selection.begin.pos.line,
                                t = e && (e.isSubLine ? e.parent.parent : e.parent),
                                n = t && t.textflow,
                                o = i.getTextboxInfo();
                            if (!o || !o.isTextboxSelected) return n
                        }, this.selection = t, this.data = t.data, this.wordStat = new H(this.data), this._info = null
                    }
                    return d()(e, [{
                        key: "getTextboxInfo",
                        value: function() {
                            var e = this.selection,
                                t = e.begin,
                                i = e.end,
                                n = this.data.doc.textboxs.findBodyRange(t.position);
                            return {
                                textbox: n,
                                isTextboxSelected: !!n && i.position - t.position == 1
                            }
                        }
                    }, {
                        key: "getTextboxChpx",
                        value: function(e) {
                            var t = void 0;
                            return this.data.doc.getDataLogic("final").collectChpxs(e.pos, e.len).forEach((function(e) {
                                var i = e.prop;
                                void 0 === t ? t = i : t.intersect(i)
                            })), t
                        }
                    }, {
                        key: "getTextboxPapx",
                        value: function(e) {
                            var t = void 0;
                            return this.data.doc.getDataLogic("final").collectPapxs(e.pos, e.len).forEach((function(e) {
                                var i = e.prop;
                                void 0 === t ? t = i : i.para_type !== v.d && t.intersect(i)
                            })), t
                        }
                    }, {
                        key: "adjustMathPapx",
                        value: function(e) {
                            var t = e.pos,
                                i = e.len,
                                n = e.prop,
                                o = this.data.doc.mathManager.getMath(t, !0);
                            if (o && o.pos === t && (o.len === i || o.len === i - 1)) {
                                var a = o.getData().getJc(),
                                    r = n.horizontal_align_mode;
                                switch (a) {
                                    case W.c:
                                    case W.b:
                                        r = C.Adjustify;
                                        break;
                                    case W.d:
                                        r = C.Left;
                                        break;
                                    case W.e:
                                        r = C.Right;
                                        break;
                                    case W.a:
                                        r = C.Center;
                                        break;
                                    default:
                                        console.assert(!1)
                                }
                                n.horizontal_align_mode = r
                            }
                        }
                    }, {
                        key: "getMathChpx",
                        value: function() {
                            if (this.selection.inOMath) {
                                var e = this.selection.begin.position,
                                    t = this.data.doc.mathManager.getMath(e);
                                if (t) {
                                    var i = this.data.doc.getDataLogic("final");
                                    return this.selection.begin.position === t.pos ? i.getChpx(e) : void 0
                                }
                            }
                        }
                    }, {
                        key: "getReplaceChpx",
                        value: function() {
                            var e = this.data.doc.getDataLogic("final"),
                                t = this.selection.getNormalRange();
                            return 0 !== t.len || e.atPapxBound(t.pos) ? e.getChpx(t.pos).prop : e.getChpx(t.pos, p.b.Exclude).prop
                        }
                    }, {
                        key: "getPointChpx",
                        value: function() {
                            var e = this.data.doc.getDataLogic("final"),
                                t = this.selection.getNormalRange(),
                                i = void 0;
                            return (i = this.getMathChpx()) ? i : i = e.atPapxBound(t.pos) ? e.getChpx(t.pos) : e.getChpx(t.pos, p.b.Exclude)
                        }
                    }, {
                        key: "getIpChpx",
                        value: function() {
                            return this.selection.selContext.ipChpx
                        }
                    }, {
                        key: "getChpx",
                        value: function() {
                            var e = this.selection.selContext,
                                t = this.getTextboxInfo();
                            if (t.isTextboxSelected) return this.getTextboxChpx(t.textbox);
                            var i = this.getAutoNumChpx();
                            if (i) return i;
                            if (void 0 !== e.chpx) {
                                if (void 0 !== e.ipChpx) {
                                    var n = Object(u.h)(e.ipChpx, this.data.doc);
                                    e.chpx.setProps(n)
                                }
                                return e.chpx
                            }
                            var o = this.selection.getNormalRanges(),
                                a = o.length;
                            if (!(a <= 0)) {
                                var r = void 0;
                                if (1 === a && 0 === o[0].len) {
                                    var l = this.getPointChpx();
                                    if (void 0 === l) return;
                                    r = l.prop
                                } else {
                                    var s = this.data.doc.getDataLogic("final");
                                    o.forEach((function(e) {
                                        s.collectChpxs(e.pos, e.len).forEach((function(e) {
                                            var t = e.prop;
                                            void 0 === r ? r = t : r.intersect(t)
                                        }))
                                    }))
                                }
                                if (void 0 !== r) {
                                    if (e.chpx = r, void 0 !== e.ipChpx) {
                                        var c = Object(u.h)(e.ipChpx, this.data.doc);
                                        e.chpx.setProps(c)
                                    }
                                    return e.chpx
                                }
                            }
                        }
                    }, {
                        key: "getPapx",
                        value: function() {
                            var e = this,
                                t = this.selection.selContext,
                                i = this.getSelectionInfo();
                            if (i.isTextboxSelected) return this.getTextboxPapx(i.textbox);
                            if (void 0 !== t.papx) return t.papx;
                            var n = this.data.doc.getDataLogic("final"),
                                o = this.selection.getNormalRanges(),
                                a = void 0;
                            return o.forEach((function(t) {
                                n.collectPapxs(t.pos, t.len).forEach((function(t) {
                                    var i = t.prop;
                                    if (e.adjustMathPapx(t), void 0 === a) a = i;
                                    else {
                                        if (i.para_type === v.d) return;
                                        a.intersect(i)
                                    }
                                }))
                            })), void 0 !== a ? (t.papx = a, t.papx) : void 0
                        }
                    }, {
                        key: "getText",
                        value: function() {
                            for (var e = this.selection.getNormalRanges(), t = e.length, i = "", n = 0; n < t; ++n) {
                                var o = e[n];
                                o.len <= 0 || (i += this.data.doc.getText(o.pos, o.len))
                            }
                            return i
                        }
                    }, {
                        key: "getDisplayText",
                        value: function() {
                            var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : void 0,
                                t = this.selection.getActiveAreaNormalRanges(),
                                i = t[0];
                            i.pos > t[t.length - 1].pos && (i = t[t.length - 1]);
                            var n = this.data.doc.getText(i.pos, i.len);
                            if (void 0 === n) return "";
                            for (var o = 0; o < n.length; ++o) {
                                var a = n.charCodeAt(o);
                                if (Object(_.c)(a)) return e && (e.hasSpecialHolder = !0), _i18n("", "<<Selected content in document>>", "9kc5kc")
                            }
                            var r = this.data.doc.fields.getFields({
                                begin: i.pos,
                                end: i.pos + i.len
                            });
                            if (0 !== r.length) {
                                for (var l = "", s = [], c = 0; c < n.length; ++c) n.charCodeAt(c) === x.q ? s.push(!0) : n.charCodeAt(c) === x.s ? s[s.length - 1] = !1 : n.charCodeAt(c) === x.r ? s.pop() : (0 === s.length || 1 === s.length && !s[0]) && (l += n[c]);
                                return l
                            }
                            return n
                        }
                    }, {
                        key: "getStyle",
                        value: function() {
                            var e = this.getChpx();
                            if (void 0 !== e && void 0 !== e.basestyle) {
                                if (e.basestyle.id === f.p) return f.p;
                                var t = this.data.doc.stylesheet.findStyle(e.basestyle.id, e.basestyle.name);
                                if (void 0 !== t && void 0 !== t.linkStyle) return t.linkStyle.id
                            }
                            var i = this.getPapx();
                            if (void 0 !== i && void 0 !== i.basestyle) return i.basestyle.id
                        }
                    }, {
                        key: "getBaseStyle",
                        value: function() {
                            var e = this.selection.getNormalRange(),
                                t = {
                                    id: -1,
                                    name: ""
                                };
                            if (!e) return t;
                            var i = window.APP.data.doc.textStream.pureTextStream.collectChpxs(e.pos, e.len);
                            if (!i || !i[0] || !i[0].prop) return t;
                            var n = i[0].prop;
                            if (void 0 !== n && void 0 !== n.basestyle) {
                                for (var o = !0, a = 1; a < i.length; a++) {
                                    if ((i[a] && i[a].prop && i[a].prop.basestyle && i[a].prop.basestyle.name) !== n.basestyle.name) {
                                        o = !1;
                                        break
                                    }
                                    o = !0
                                }
                                if (o) {
                                    var r = this.data.doc.stylesheet.findStyle(n.basestyle.id, n.basestyle.name);
                                    if (void 0 !== r) return r.linkStyle || r
                                }
                            }
                            var l = this.getPapx();
                            if (void 0 === l || void 0 === l.basestyle) {
                                var s = window.APP.data.doc.stylesheet.getNormalStyle();
                                return s ? {
                                    id: s.id,
                                    name: s.name
                                } : t
                            }
                            return l.basestyle
                        }
                    }, {
                        key: "getSeparator",
                        value: function() {
                            var e = this.selection.getNormalRange(),
                                t = this.data.doc.getDataLogic("final"),
                                i = t.getPapx(e.pos);
                            if (0 === e.len && i.pos + i.len - 1 === e.pos) {
                                var n = void 0,
                                    o = this.data.doc.getMainTextLength();
                                if (i.pos + i.len !== o && (n = t.getPapx(i.pos + i.len)), i) {
                                    var a = i.prop.border_bottom;
                                    if (a && a.styleType && a.style && a.style !== y.l) return a.hexColor = new V.c(a.color).color, {
                                        pos: e.pos,
                                        borderType: m.a,
                                        border: a
                                    }
                                }
                                if (n) {
                                    var r = n.prop && n.prop.border_top;
                                    if (r && r.styleType && r.style && r.style !== y.l) return r.hexColor = new V.c(r.color).color, {
                                        pos: i.pos + i.len,
                                        borderType: m.e,
                                        border: r
                                    }
                                }
                            }
                        }
                    }, {
                        key: "getMaxMargin",
                        value: function(e) {
                            var t = this.selection.getNormalRange(),
                                i = {
                                    left: 1584,
                                    right: 1584,
                                    top: 1584,
                                    bottom: 1584
                                },
                                n = this.data.doc.sections.rangeClass.collectRanges(t.pos, t.len),
                                o = this.data.doc.sections.getSection(t.pos + t.len);
                            void 0 !== o && (0 === n.length || n[n.length - 1].pos + n[n.length - 1].len !== t.pos + t.len) && n.push(o);
                            for (var a = 0; a < n.length; ++a)
                                if (void 0 !== n[a].data && void 0 !== n[a].data.private && void 0 !== n[a].data.private.props) {
                                    var r = 0,
                                        l = 0;
                                    if (n[a].data.private.props.genko.enable) {
                                        if (r = n[a].data.private.props.genko.pageHeight, l = n[a].data.private.props.genko.pageWidth, void 0 === r || void 0 === l) continue
                                    } else if (r = n[a].data.private.props.page.height, l = n[a].data.private.props.page.width, void 0 === r || void 0 === l) continue;
                                    var s = n[a].data.private.props.page.gutterMargin,
                                        c = n[a].data.private.props.page.rtlGutter,
                                        d = n[a].data.private.props.multiplePages;
                                    3 !== d && 4 !== d || (n[a].data.private.props.page.orientation ? l *= 2 : r *= 2);
                                    var p = n[a].data.private.props.page.margin.top,
                                        h = n[a].data.private.props.page.margin.bottom,
                                        u = this.selection.selContext.backupMargins;
                                    if (void 0 !== u && (p = u.top, h = u.bottom), e && (p = e.top, h = e.bottom), void 0 !== p && void 0 !== h) {
                                        c && (r -= s);
                                        var f = (r - h) / 20 - .1;
                                        i.top = Math.min(i.top, f), f = (r - p) / 20 - .1, i.bottom = Math.min(i.bottom, f)
                                    }
                                    var v = n[a].data.private.props.page.margin.left,
                                        b = n[a].data.private.props.page.margin.right;
                                    if (void 0 !== u && (v = u.left, b = u.right), e && (v = e.left, b = e.right), void 0 !== v && void 0 !== b) {
                                        void 0 === c || c || (l -= s);
                                        var x = (l - b) / 20 - 36;
                                        i.left = Math.min(i.left, x), x = (l - v) / 20 - 36, i.right = Math.min(i.right, x)
                                    }
                                } return {
                                t: g.d.init(i.top, g.c.Unit_pt),
                                l: g.d.init(i.left, g.c.Unit_pt),
                                r: g.d.init(i.right, g.c.Unit_pt),
                                b: g.d.init(i.bottom, g.c.Unit_pt)
                            }
                        }
                    }, {
                        key: "getSectionMargins",
                        value: function() {
                            var e = this.selection,
                                t = e.end,
                                i = e.selContext;
                            if (!t) return 0;
                            if (void 0 !== i.backupMargins) return {
                                t: g.d.init(i.backupMargins.top, g.c.Unit_pt),
                                b: g.d.init(i.backupMargins.bottom, g.c.Unit_pt),
                                l: g.d.init(i.backupMargins.left, g.c.Unit_pt),
                                r: g.d.init(i.backupMargins.right, g.c.Unit_pt)
                            };
                            var n = this.data.doc.sections.getSection(t.position);
                            if (!n) return 0;
                            var o = n.getPageMargin();
                            return {
                                t: g.d.init(o.top, g.c.Unit_ti),
                                b: g.d.init(o.bottom, g.c.Unit_ti),
                                l: g.d.init(o.left, g.c.Unit_ti),
                                r: g.d.init(o.right, g.c.Unit_ti)
                            }
                        }
                    }, {
                        key: "getPageSize",
                        value: function() {
                            var e = this.selection.getNormalRange(),
                                t = this.data.doc.sections.getSection(e.pos);
                            if (t) return {
                                heightValue: parseFloat(Object(j.g)(t.getPageHeight()).toFixed(2)),
                                widthValue: parseFloat(Object(j.g)(t.getPageWidth()).toFixed(2))
                            }
                        }
                    }, {
                        key: "getWordCount",
                        value: function() {
                            var e = this,
                                t = 0;
                            return this.selection.getNormalRanges().forEach((function(i) {
                                t += e.wordStat.GetWordCountInRange(i)
                            })), t
                        }
                    }, {
                        key: "isSelectionEndInView",
                        value: function() {
                            var e = (this.selection.end.pos || this.selection.begin.pos).posY * window.APP.workspace.config.zoom,
                                t = window.APP.workspace.element;
                            return e > t.cacheDOMAttr.scrollTop && e < t.cacheDOMAttr.scrollTop + t.cacheDOMAttr.clientHeight
                        }
                    }, {
                        key: "getCurrentWordInfo",
                        value: function() {
                            var e = this.selection.end.pos || this.selection.begin.pos;
                            if (!e) return null;
                            var t = window.APP,
                                i = t.workspace,
                                n = t.uilManager,
                                o = i.getCurrentRect();
                            this.data.typoinfo.updater.updateViewport(o);
                            var a = void 0,
                                r = void 0;
                            try {
                                if (this.isSelectionEndInView()) r = this.selection.end.pageIndex, this.selection.selContext.isInTextbox || this.selection.selContext.isInHeaderFooter ? (e = this.data.typoinfo.layout_pages[r - 1].range.pos, a = this.data.doc.sections.getSectionIndexByPos(e) + 1) : a = this.selection.end.sectionIndex;
                                else {
                                    var l = n.getPositionOnVisible({});
                                    if (l) r = l.layoutIndex + 1, e = this.selection.selContext.isInHeaderFooter ? this.data.typoinfo.layout_pages[l.layoutIndex].range.pos : l.position, a = this.data.doc.sections.getSectionIndexByPos(e) + 1;
                                    else {
                                        var s = n.getPosByEvent({
                                                pageX: 0,
                                                pageY: i.element.getBoundingClientRect().top + 5
                                            }).y,
                                            c = this.data.typoinfo.layout_pages,
                                            d = c.find((function(e, t) {
                                                return e.outer_rect.top <= s && e.outer_rect.bottom >= s || t > 0 && c[t - 1].outer_rect.bottom < s && e.outer_rect.bottom >= s || t === c.length - 1 && s >= e.outer_rect.bottom
                                            })) || c[0];
                                        r = d.layout_index + 1, e = d.range ? this.data.typoinfo.getPosition(d.range.pos) : null, a = d.sectionIndex + 1
                                    }
                                }
                            } catch (e) {
                                this.selection.end.pos || (e.message = "layoutIndex_error_1:" + e.message), window.collectionKmon({
                                    type: "badjs-js",
                                    value: e
                                }), a = 1, r = this.selection.end.pageIndex, console.warn(e)
                            }
                            return {
                                pos: e,
                                sectionIndex: a,
                                pageIndex: r
                            }
                        }
                    }, {
                        key: "getPageOrientation",
                        value: function() {
                            if (!this.selection.end) return 0;
                            var e = void 0;
                            if (window.APP.isWebMode()) e = 0;
                            else {
                                var t = this.selection.end.pos.layoutIndex;
                                e = this.data.typoinfo.layout_pages[t].mainpages[0].range.pos
                            }
                            var i = this.data.doc.sections.getSection(e);
                            return void 0 === i || i.getPageWidth() < i.getPageHeight() ? 0 : 1
                        }
                    }, {
                        key: "getLineNumbering",
                        value: function() {
                            if (!this.selection.end) return null;
                            var e = void 0;
                            if (window.APP.isWebMode()) e = 0;
                            else if (this.selection.begin.position < this.data.doc.getBodyRange(0).end) e = this.selection.begin.position;
                            else {
                                var t = this.selection.end.pos.layoutIndex;
                                e = this.data.typoinfo.layout_pages[t].mainpages[0].range.pos
                            }
                            var i = this.data.doc.sections.getSection(e);
                            return void 0 === i ? null : i.getLineNumbering()
                        }
                    }, {
                        key: "hasSeparatorLine",
                        value: function() {
                            for (var e = this.selection.getNormalRange(), t = this.data.doc.getDataLogic("final").collectPapxs(e.pos, e.len), i = 0; i < t.length; ++i) {
                                var n = this.data.doc.inlineAnchors.findAnchor(t[i].pos) || this.data.doc.anchors.findAnchor(t[i].pos);
                                if (n && n.data && n.data.private && n.data.private.isHorizontalRule) {
                                    var o = n.shapeData;
                                    if (o && o.shapeType === z.c) return !0
                                }
                            }
                            return !1
                        }
                    }, {
                        key: "hasTable",
                        value: function() {
                            for (var e = this.selection.getNormalRange(), t = this.data.doc.getDataLogic("final").collectPapxs(e.pos, e.len), i = 0; i < t.length; ++i)
                                if (t[i].prop && 0 !== t[i].prop.getPropVal("nest_level")) return !0;
                            return !1
                        }
                    }, {
                        key: "isInTable",
                        value: function() {
                            var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : this.selection.begin.position,
                                t = this.data.doc.getDataLogic("final").getPap(e);
                            if (!t) return !1;
                            var i = t.getPropVal("nest_level");
                            return !(0 === i)
                        }
                    }, {
                        key: "isInNestTable",
                        value: function() {
                            var e = this.selection.getNormalRanges(),
                                t = this.data.doc.getDataLogic("final"),
                                i = Number.MAX_SAFE_INTEGER,
                                n = Number.MIN_SAFE_INTEGER;
                            return e.forEach((function(e) {
                                t.collectPapxs(e.pos, e.len).forEach((function(e) {
                                    i = Math.min(i, e.prop.nest_level), n = Math.max(n, e.prop.nest_level)
                                }))
                            })), i > 1 && i === n
                        }
                    }, {
                        key: "getTableBackColor",
                        value: function() {
                            for (var e = this.selection.getNormalRanges(), t = {}, i = 0, n = e.length; i < n; i++)
                                for (var o = this.data.doc.getDataLogic("final").specTable.collectTapxs(e[i].pos, e[i].len), a = 0, r = o.length; a < r; a++) {
                                    var l = o[a],
                                        s = l.cellDatas,
                                        c = e[i],
                                        d = c.pos,
                                        p = c.len;
                                    if (s)
                                        for (var g = 0, h = s.length; g < h; g++) {
                                            var u = l.cells[g],
                                                f = s[g].begin;
                                            if (f === d && 0 === i) t = u.shd && u.shd.backColor;
                                            else if (f > d && f < d + p && t && (u.shd && u.shd.backColor && u.shd.backColor.hex) !== t.hex) return -1
                                        }
                                }
                            return t
                        }
                    }, {
                        key: "isRepeatHeaderRow",
                        value: function(e) {
                            var t = this,
                                i = [],
                                n = -1,
                                o = void 0,
                                a = void 0,
                                r = void 0;
                            if (void 0 === e) {
                                var l = this.selection.getNormalRange();
                                o = l.pos, a = l.len, r = this.selection.getNormalRanges()
                            } else r = [{
                                pos: o = e,
                                len: a = 1
                            }];
                            var s = this.data.typoinfo.tableLineRanges,
                                c = !1;
                            s.forEachHintInRange(o, o + a, (function(i) {
                                var a = i && i._node && i._node.line || {},
                                    r = a.isRepeatHeaderRow,
                                    l = a.isHeaderRow;
                                if (!r && l) {
                                    c = !0;
                                    var s = void 0 !== e ? e : o;
                                    if (t.data.typoinfo.tableLineRanges.forEachHintInRange(s, s, (function(e) {
                                            var t = e && e._node && e._node.line,
                                                i = t || {},
                                                o = i.isRepeatHeaderRow,
                                                a = i.isHeaderRow;
                                            if (!o && a) return n = t.viewPage.layout_index, !0
                                        })), -1 === n) {
                                        var d = t.data.typoinfo.textLineRanges.findNodeContainPos(s);
                                        d && (n = d.line.viewPage.layout_index)
                                    }
                                    return !0
                                }
                            }), p.b.strictIntersectTest);
                            for (var d = 0, g = r.length; d < g; d++) {
                                this.data.doc.getDataLogic("final").specTable.collectTapxs(r[d].pos, r[d].len).forEach((function(e) {
                                    e.prop && e.prop.table_row && e.prop.table_row.repeatHeader && i.push(e)
                                }))
                            }
                            return {
                                isRepeat: c,
                                repeatHeaderPageIndex: n,
                                topLevelRepeatRowArray: i
                            }
                        }
                    }, {
                        key: "getValidActiveDocumentFieldNames",
                        value: function() {
                            var e = this.selection.selContext.activeDocumentFieldNames,
                                t = this.data.doc.documentFields,
                                i = !1;
                            return e && e.some((function(e) {
                                if (!t.getFieldByName(e)) return i = !0, !0
                            })), i ? null : e
                        }
                    }, {
                        key: "checkIsSelInReadOnlyDocumentField",
                        value: function() {
                            var e = this.selection.selContext.activeDocumentFieldNames;
                            if (e && e.length) {
                                var t = this.data.doc.documentFields;
                                return e.some((function(e) {
                                    var i = t.getFieldByName(e);
                                    return i && i.readonly
                                }))
                            }
                            return !1
                        }
                    }, {
                        key: "isSelOutTextFormField",
                        value: function() {
                            var e = this.selection.data.fieldManager,
                                t = e.getField(this.selection.begin.position);
                            return null == t && (t = e.getField(this.selection.end.position - 1)), !t || "FORMTEXT" !== t.getType()
                        }
                    }, {
                        key: "isSelEqZone",
                        value: function() {
                            var e = this.selection.begin.pos,
                                t = this.selection.end.pos;
                            if (e && t) {
                                var i = e.glyphGroupInfo,
                                    n = t.glyphGroupInfo;
                                if (i && n) return i.zone == n.zone && i.zone.isEqZone
                            }
                            return !1
                        }
                    }, {
                        key: "getAlignment",
                        value: function() {
                            var e = this.getPapx();
                            if (void 0 === e) return C.Adjustify;
                            if (e.mixMarks.horizontal_align_mode) return -1;
                            var t = e.horizontal_align_mode;
                            return void 0 === t ? -1 : (e.bidi == k.b && (t === C.Right ? t = C.Left : t === C.Left && (t = C.Right)), t)
                        }
                    }, {
                        key: "getVerticalAlignment",
                        value: function() {
                            for (var e = this.selection.getNormalRanges(), t = -1, i = 0, n = e.length; i < n; i++)
                                for (var o = e[i], a = this.data.doc.getDataLogic("final").specTable.collectTapxs(o.pos, o.len), r = 0, l = a.length; r < l; r++) {
                                    var s = a[r],
                                        c = s.cellDatas,
                                        d = s.cells;
                                    if (c)
                                        for (var p = 0, g = c.length; p < g; p++) {
                                            var h = c[p],
                                                u = h.begin,
                                                f = h.end;
                                            if (Object(q.k)(o, {
                                                    pos: u,
                                                    len: f - u
                                                })) {
                                                var v = d[p];
                                                if (-1 === t && (t = v.vertAlign), v.vertAlign !== t) return -1
                                            }
                                        }
                                }
                            return t
                        }
                    }, {
                        key: "getTableAlignment",
                        value: function() {
                            var e = this.selection.getNormalRange().pos,
                                t = this.data.doc.getDataLogic("final").specTable.getTapx(e).prop.table_row.horzAlignMode;
                            return t ? t - 1 : 0
                        }
                    }, {
                        key: "getTableWrap",
                        value: function() {
                            var e = this.selection.getNormalRange().pos,
                                t = this.data.doc.getDataLogic("final").specTable.getTapx(e);
                            return !(!(t && t.prop && t.prop.text_frame) || t.prop.type & X.a || Object(K.a)(t.prop.text_frame))
                        }
                    }, {
                        key: "getLineSpacing",
                        value: function() {
                            var e = this.getPapx();
                            if (void 0 === e) return {
                                value: 1
                            };
                            if (e.mixMarks.line_spacing) return {
                                value: -1
                            };
                            var t = e.line_spacing;
                            return void 0 === t || void 0 === t.value ? {
                                value: 1
                            } : "exact" === t.rule || "atLeast" === t.rule ? {
                                value: Object(j.i)(parseInt(t.value)),
                                rule: t.rule
                            } : {
                                value: t.value / 240,
                                rule: "auto"
                            }
                        }
                    }, {
                        key: "getList",
                        value: function(e) {
                            for (var t = void 0 === e ? this.selection.getCmdExecuteRanges() : e, i = t.length, n = {
                                    index: 0,
                                    isBullet: !1
                                }, o = 0; o < i; ++o) {
                                var a = t[o],
                                    r = new N.a({
                                        rg: a,
                                        doc: this.data.doc
                                    });
                                if (0 === o) n = r.indexInfo;
                                else if (r.indexInfo.index !== n.index || r.indexInfo.isBullet !== n.isBullet) {
                                    n = {
                                        index: -1,
                                        isBullet: !1
                                    };
                                    break
                                }
                                if (-1 === n.index) break
                            }
                            return n
                        }
                    }, {
                        key: "getListType",
                        value: function(e) {
                            var t = void 0 === e ? this.selection.getCmdExecuteRanges() : e;
                            return Object(N.b)(t)
                        }
                    }, {
                        key: "isInTaskList",
                        value: function() {
                            return this.getListType() === P.d
                        }
                    }, {
                        key: "_getProp",
                        value: function(e) {
                            var t = this.getPapx();
                            if (void 0 === t) return {
                                val: 0,
                                isMix: !0,
                                isDef: !1
                            };
                            var i = t[e];
                            if (void 0 === i) {
                                var n = null != t.mixMarks && t.mixMarks[e];
                                return {
                                    val: t.def[e],
                                    isMix: n,
                                    isDef: !n
                                }
                            }
                            return {
                                val: i,
                                isMix: !1,
                                isDef: !1
                            }
                        }
                    }, {
                        key: "getReadingOrder",
                        value: function() {
                            return this._getProp("bidi")
                        }
                    }, {
                        key: "_getIndent",
                        value: function(e, t) {
                            var i = this._getProp(e);
                            return i.isRef = !0, i.isMix ? i : i.isDef || 0 === i.val ? ((i = this._getProp(t)).isRef = !1, i.val = i.val / 20, i) : (i.val = i.val / 100, i)
                        }
                    }, {
                        key: "getLeftIndent",
                        value: function() {
                            var e = this._getIndent("left_indent_chars", "left_indent_abs");
                            if (e.isMix || e.isRef) return e;
                            var t = this._getIndent("first_line_indent_chars", "first_line_indent_abs");
                            return !t.isMix && t.val < 0 && (t.isRef ? (e.val = 0, e.isRef = !0) : e.val = e.val + t.val), e
                        }
                    }, {
                        key: "getFirstLineIndent",
                        value: function() {
                            return this._getIndent("first_line_indent_chars", "first_line_indent_abs")
                        }
                    }, {
                        key: "getRightIndent",
                        value: function() {
                            return this._getIndent("right_indent_chars", "right_indent_abs")
                        }
                    }, {
                        key: "_getSpace",
                        value: function(e, t, i) {
                            var n = this._getProp(i);
                            return n.isMix || n.isDef || !n.val ? (n = this._getProp(t)).isMix || !n.isDef && n.val ? (n.val /= 100, n.isRef = !0, n) : ((n = this._getProp(e)).val /= 20, n.isRef = !1, n) : (n.isAuto = !0, n.val = 0, n)
                        }
                    }, {
                        key: "getSpaceBefore",
                        value: function() {
                            return this._getSpace("para_margin_before", "para_lineunit_margin_before", "para_margin_before_auto")
                        }
                    }, {
                        key: "getSpaceAfter",
                        value: function() {
                            return this._getSpace("para_margin_after", "para_lineunit_margin_after", "para_margin_after_auto")
                        }
                    }, {
                        key: "getOutlineLevel",
                        value: function() {
                            var e = this._getProp("out_line_level");
                            return e.isMix ? "" : e.val
                        }
                    }, {
                        key: "getFarEastLineBreakControl",
                        value: function() {
                            return this._getProp("kinsoku")
                        }
                    }, {
                        key: "getWordWrap",
                        value: function() {
                            return this._getProp("word_wrap")
                        }
                    }, {
                        key: "getHangingPunctuation",
                        value: function() {
                            return this._getProp("overflow_punct")
                        }
                    }, {
                        key: "getHalfWidthPunctuationOnTopOfLine",
                        value: function() {
                            return this._getProp("topline_punct")
                        }
                    }, {
                        key: "getAddSpaceBetweenFarEastAndAlpha",
                        value: function() {
                            return this._getProp("auto_space_de")
                        }
                    }, {
                        key: "getAddSpaceBetweenFarEastAndDigit",
                        value: function() {
                            return this._getProp("auto_space_dn")
                        }
                    }, {
                        key: "getDisableLineHeightGrid",
                        value: function() {
                            return this._getProp("snap_to_grid")
                        }
                    }, {
                        key: "getWidowControl",
                        value: function() {
                            return this._getProp("widow_control")
                        }
                    }, {
                        key: "getKeepWithNext",
                        value: function() {
                            return this._getProp("keep_next")
                        }
                    }, {
                        key: "getKeepTogether",
                        value: function() {
                            return this._getProp("keep_lines")
                        }
                    }, {
                        key: "getPageBreakBefore",
                        value: function() {
                            return this._getProp("page_break_before")
                        }
                    }, {
                        key: "getBold",
                        value: function() {
                            var e = this.getChpx();
                            return void 0 !== e && void 0 !== e.bold && !1 !== e.bold && 0 !== e.bold
                        }
                    }, {
                        key: "getItalic",
                        value: function() {
                            var e = this.getChpx();
                            return void 0 !== e && void 0 !== e.italic && !1 !== e.italic && 0 !== e.italic
                        }
                    }, {
                        key: "getUnderline",
                        value: function() {
                            var e = this.getChpx();
                            if (void 0 === e) return null;
                            var t = e.underline;
                            if (void 0 === t || t !== w.b) return null;
                            var i = this.selection.begin.pos && this.selection.begin.pos.glyphGroupInfo;
                            return i && i.isInTOCField() && !i.underline_type && !i.underline_color ? null : {
                                underlineType: e.underline_type,
                                underlineColor: e.underline_color
                            }
                        }
                    }, {
                        key: "getUnderlineEx",
                        value: function() {
                            var e = this.selection.getCmdExecuteRanges(),
                                t = e.length;
                            if (t <= 0) return {
                                underlineType: 0,
                                underlineColor: ""
                            };
                            var i = void 0,
                                n = void 0,
                                o = void 0,
                                a = void 0,
                                r = void 0,
                                l = void 0;

                            function s(e) {
                                void 0 !== e && (i = e.underline ? e.underline_type : 0, n = e.underline ? e.underline_color : "")
                            }
                            if (1 === t && 0 === e[0].len) return s(this.getChpx()), {
                                underlineType: i,
                                underlineColor: n
                            };
                            for (var c = this.data.doc.getDataLogic("final"), d = 0; d < t; ++d)
                                for (var p = c.collectChpxs(e[d].pos, e[d].len), g = 0; g < p.length && (o = i, a = n, s(p[g].prop), g > 0 && (a !== n && (l = !0), o !== i && (r = !0)), !r || !l); ++g);
                            return {
                                underlineType: r ? "" : i,
                                underlineColor: l ? "" : n
                            }
                        }
                    }, {
                        key: "getStrikeThrough",
                        value: function() {
                            var e = this.getChpx();
                            return void 0 !== e && void 0 !== e.strike && !1 !== e.strike && 0 !== e.strike
                        }
                    }, {
                        key: "getSize",
                        value: function() {
                            var e = this.getChpx();
                            if (void 0 !== e) return e.getPropVal("complex_script") || e.getPropVal("share_hint") === R.b ? e.getPropVal("font_size_cs") : e.getPropVal("font_size_normal")
                        }
                    }, {
                        key: "getSuperscript",
                        value: function() {
                            var e = this.getChpx();
                            return void 0 !== e && void 0 !== e.script_pos && e.script_pos > 0
                        }
                    }, {
                        key: "getSubscript",
                        value: function() {
                            var e = this.getChpx();
                            return void 0 !== e && void 0 !== e.script_pos && e.script_pos < 0
                        }
                    }, {
                        key: "getName",
                        value: function() {
                            var e = arguments.length > 0 && void 0 !== arguments[0] && arguments[0],
                                t = new O(this.selection);
                            if (e) {
                                var i = t.getFontId(!0),
                                    n = "",
                                    o = "";
                                return i && (n = null != i.eaFontId ? this.data.doc.fonttable.getName(i.eaFontId) : "", o = null != i.asciiFontId ? this.data.doc.fonttable.getName(i.asciiFontId) : ""), {
                                    eaFontName: n,
                                    asciiFontName: o
                                }
                            }
                            var a = t.getFontId();
                            return void 0 === a ? "" : this.data.doc.fonttable.getName(a)
                        }
                    }, {
                        key: "getColor",
                        value: function() {
                            var e = this.getChpx();
                            return void 0 === e || void 0 === e.font_color ? "#000000" : e.font_color
                        }
                    }, {
                        key: "getColorEx",
                        value: function() {
                            var e = this.selection.getCmdExecuteRanges(),
                                t = e.length;
                            return t <= 0 ? "" : 1 === t && 0 === e[0].len ? this.getColor() : this.getPropertyUnmixed("font_color") || ""
                        }
                    }, {
                        key: "getHighlightColor",
                        value: function() {
                            var e = this.getChpx() || {
                                highlight_color: V.a
                            };
                            return {
                                highLightColor: e.highlight_color,
                                isMixed: e.mixMarks.highlight_color
                            }
                        }
                    }, {
                        key: "getAllCaps",
                        value: function() {
                            var e = this.getChpx();
                            return void 0 !== e && void 0 !== e.caps && !1 !== Boolean(e.caps)
                        }
                    }, {
                        key: "getSmallCaps",
                        value: function() {
                            var e = this.getChpx();
                            return void 0 !== e && void 0 !== e.small_caps && !1 !== Boolean(e.small_caps)
                        }
                    }, {
                        key: "getDoubleStrikeThrough",
                        value: function() {
                            var e = this.getChpx();
                            return void 0 !== e && void 0 !== e.double_strike && !1 !== e.double_strike && 0 !== e.double_strike
                        }
                    }, {
                        key: "getEmphasisMark",
                        value: function() {
                            var e = this.getChpx();
                            return void 0 !== e && void 0 !== e.emphasis_type ? e.emphasis_type : I.a
                        }
                    }, {
                        key: "getScaling",
                        value: function() {
                            var e = this.getChpx();
                            return void 0 !== e && void 0 !== e.character_scale ? e.character_scale : this.info.isPoint ? 100 : this.getPropertyUnmixed("character_scale")
                        }
                    }, {
                        key: "getPropertyUnmixed",
                        value: function(e) {
                            var t = this.selection.getCmdExecuteRanges(),
                                i = !1,
                                n = void 0;
                            if (t.length > 1 || t[0].len > 0)
                                for (var o = this.data.doc.getDataLogic("final"), a = 0; a < t.length && !i; ++a)
                                    for (var r = o.collectChpxs(t[a].pos, t[a].len), l = 0; l < r.length; ++l) {
                                        var s = r[l].prop.getPropVal(e);
                                        if ("font_color" !== e || s || (s = "#000000"), 0 === a && 0 === l) n = s;
                                        else if (s !== n) {
                                            i = !0;
                                            break
                                        }
                                    }
                            return i ? void 0 : n
                        }
                    }, {
                        key: "getSpacing",
                        value: function() {
                            var e = this.getChpx();
                            return void 0 !== e && void 0 !== e.spacing ? e.spacing / 20 : this.getPropertyUnmixed("spacing")
                        }
                    }, {
                        key: "getTableMultipleSelectLastLinePos",
                        value: function() {
                            var e = !1;
                            if (this.isInTable()) {
                                var t = this.selection.getNormalRanges() || [];
                                e = t[0], t.forEach((function(t) {
                                    e = t.pos > e.pos ? t : e
                                }))
                            }
                            return e
                        }
                    }, {
                        key: "containDrawing",
                        value: function(e) {
                            for (var t = 0; t < e.length; ++t) {
                                var i = this.data.doc.getText(e[t].pos, e[t].len);
                                if (void 0 !== i)
                                    for (var n = 0; n < i.length; ++n) {
                                        var o = i.charCodeAt(n);
                                        if (o === x.j || o === x.g) return !0
                                    }
                            }
                            return !1
                        }
                    }, {
                        key: "containNotAllowedNonNestControl",
                        value: function(e) {
                            for (var t = 0; t < e.length; ++t) {
                                var i = this.data.doc.getText(e[t].pos, e[t].len);
                                if (void 0 !== i)
                                    for (var n = 0; n < i.length; ++n) {
                                        var o = i.charCodeAt(n);
                                        if (o === x.t || o === x.q || o === x.r || o === x.e || o === x.f) return !0
                                    }
                            }
                            return !1
                        }
                    }, {
                        key: "_isHitBeforeCtrl",
                        value: function(e, t, i) {
                            return e === i.begin && !t
                        }
                    }, {
                        key: "_isHitOnInlineCtrl",
                        value: function(e, t) {
                            if (e && e.isRepeatItem) return !1;
                            var i = this.data.doc.getDataLogic("final").collectPapxs(e.pos, e.len);
                            if (1 === i.length) {
                                for (var n = r()(i, 1)[0], o = {
                                        begin: e.begin,
                                        end: e.end
                                    }, a = 1; a < t.length; a++) {
                                    if (t[a].end - 1 !== o.end) break;
                                    o.end++
                                }
                                return !(o.begin === n.pos && o.end + 1 === n.pos + n.len)
                            }
                            return !1
                        }
                    }, {
                        key: "_isHitAroundBlockCtrl",
                        value: function(e) {
                            var t = this,
                                i = this.data.doc.getDataLogic("final").getPapx(e),
                                n = this.data.doc.contentControls.collect(i.pos, i.len).sort((function(e, t) {
                                    return t.pos - e.pos
                                }));
                            return n.some((function(i) {
                                return (i.begin === e || i.end === e) && !t._isHitOnInlineCtrl(i, n)
                            }))
                        }
                    }, {
                        key: "isHitOnCtrl",
                        value: function(e) {
                            var t = this,
                                i = {
                                    isHitOnDatetime: !1,
                                    isHitOnDropList: !1,
                                    isHitOnRichText: !1,
                                    isHitOnInlineCtrl: !1,
                                    isHitAroundBlockCtrl: !1,
                                    isIncludedByCtrl: !1,
                                    isHitOnPureText: !1,
                                    isHitOnPicture: !1,
                                    isHitOnComboBox: !1,
                                    isHitOnCheckBox: !1,
                                    isHitOnRepeatSec: !1,
                                    isHitOnRepeatItem: !1,
                                    isHitOnLimitArea: !1
                                },
                                n = e || this.selection.getNormalRange(),
                                o = this.data.doc.contentControls.collect(n.pos, n.len, !0);
                            return o.forEach((function(e) {
                                t._isHitBeforeCtrl(n.pos, n.len, e) || (e.begin < n.pos && n.pos + n.len <= e.end && (i.isIncludedByCtrl = !0), e.isDate && (i.isHitOnDatetime = !0), e.isDropdownList && (i.isHitOnDropList = !0), e.isRichText && (i.isHitOnRichText = !0), e.isPureText && (i.isHitOnPureText = !0), e.isPicture && (i.isHitOnPicture = !0), e.isComboBox && (i.isHitOnComboBox = !0), e.isCheckBox && (i.isHitOnCheckBox = !0), e.isRepeatSec && (i.isHitOnRepeatSec = !0), e.isRepeatItem && (i.isHitOnRepeatItem = !0), t._isHitOnInlineCtrl(e, o) && (i.isHitOnInlineCtrl = !0), e.isRepeatSec || e.isRichText || (n.pos <= e.begin && n.pos + n.len >= e.end || (i.notIncluedeSpecCtrl = !0), e.isPicture && e.begin < n.pos && n.pos + n.len <= e.end && (i.isIncludedByPicCtrl = !0)), e.extensionData && e.extensionData.isLimitArea && window.APP.restrictEditHandler.isLimitAreaOn && (i.isHitOnLimitArea = !0))
                            })), n.len || (i.isHitAroundBlockCtrl = this._isHitAroundBlockCtrl(n.pos)), i
                        }
                    }, {
                        key: "_crossCell",
                        value: function(e, t) {
                            var i = this.getSelectionInfo(),
                                n = this.data.doc.getDataLogic("final");
                            if (i.inTable) {
                                if (i.tableSelected || i.wholeCellSelected || i.rowSelected || i.columnSelected) return !0;
                                if (i.cells && (i.cells.length > 1 || i.cells[0].length > 1)) return !0;
                                var o = n.getPapx(e);
                                if (t > o.pos + o.len) return !0
                            } else
                                for (var a = void 0, r = e; r < t;) {
                                    var l = n.getPapx(r),
                                        s = l.prop.getPropVal("nest_level");
                                    if (void 0 === a) a = s;
                                    else if (s !== a) return !0;
                                    r = l.pos + l.len
                                }
                            return !1
                        }
                    }, {
                        key: "getHyperlink",
                        value: function() {
                            var e = this.selection.getActiveAreaNormalRanges();
                            if (e.length > 1) return null;
                            var t = e[0],
                                i = t.pos,
                                n = t.pos + t.len;
                            if (this._crossCell(i, n)) return null;
                            for (var o = this.data.doc.fields.getFields({
                                    begin: i,
                                    end: n
                                }), a = null, r = 0, l = 0; l < o.length; ++l)
                                if ("HYPERLINK" === o[l]._node.type) {
                                    if (++r > 1) return null;
                                    a = new B.a(this.data, o[l]._node)
                                } return a
                        }
                    }, {
                        key: "_getCellBegin",
                        value: function(e) {
                            var t = this.data.doc.getDataLogic("final").specTable.getTapx(e),
                                i = t.cellDatas.findIndex((function(t) {
                                    return e < t.end
                                }));
                            return i >= 0 ? t.cellDatas[i].begin : e
                        }
                    }, {
                        key: "_isInTable",
                        value: function(e, t) {
                            return Object(F.f)(this.data.doc.getDataLogic("final"), e, t, !1) > 0
                        }
                    }, {
                        key: "_distance",
                        value: function(e, t, i) {
                            var n = this.data.doc.getDataLogic("final").specTable.getTapx(e, p.b.Include, t);
                            return n.prop ? n.cellDatas.findIndex((function(t) {
                                return e < t.end
                            })) : 0
                        }
                    }, {
                        key: "_getNextPapPos",
                        value: function(e, t, i) {
                            var n = t.row;
                            if (t.rowSelected || 1 !== i.length || !n.table_row || !n.table_row.tableCells || !n.table_row.rgdxa) return e;
                            var o = this.data.doc.getDataLogic("final").specTable,
                                a = e,
                                r = n.table_row.tableCells[i[0]],
                                l = n.table_row.rgdxa[i[0]];
                            if (r && r.vertMerge === U.e.FIRST && l)
                                for (var s = o.getTapx(e); s;) {
                                    if (!s.prop) {
                                        a = s.begin;
                                        break
                                    }
                                    var c = s.prop.table_row,
                                        d = c.rgdxa,
                                        p = c.tableCells;
                                    if (!d || 0 === d.length || !p || 0 === p.length) break;
                                    var g = d.findIndex((function(e) {
                                        return e === l
                                    }));
                                    if (-1 === g) break;
                                    var h = p[g];
                                    if (h && h.vertMerge !== U.e.MIDDLE) {
                                        a = s.begin;
                                        break
                                    }
                                    s = o.getTapx(s.end)
                                }
                            return a
                        }
                    }, {
                        key: "_getRangeInfo",
                        value: function(e, t) {
                            var i = {},
                                n = e.pos,
                                o = e.pos + e.len,
                                a = this.data.doc.getDataLogic("final"),
                                r = a.specTable,
                                l = Number.MAX_SAFE_INTEGER,
                                s = Number.MIN_SAFE_INTEGER,
                                c = a.getPap(o > n ? o - 1 : n),
                                d = c.getPropVal("nest_level"),
                                g = c.getPropVal("type");
                            if (0 === d || !this._isInTable(n, o)) return i.isNormal = !0, i;
                            i.inTable = !0, c.getPropVal("para_type") === v.d && a.getPap(n).getPropVal("nest_level") >= d && e.len > 1 && (i.columnCnt = c.table_row.tableCells.length, i.rowSelected = !0);
                            for (var h = [], u = this._getCellBegin(n), f = n; f < o || 0 === h.length;) {
                                var b = a.getPapx(f),
                                    x = b.prop.getPropVal("nest_level") || 0,
                                    _ = b.prop.getPropVal("para_type");
                                if (l = Math.min(l, x), s = Math.max(s, x), !x) break;
                                _ === v.b && x === d ? (h.push({
                                    begin: u,
                                    end: b.pos + b.len
                                }), u = b.pos + b.len) : _ === v.d && x === d && (u = b.pos + b.len), f = b.pos + b.len
                            }
                            if (i.minLevel = l, i.maxLevel = s, i.rowSelected) i.row = c;
                            else {
                                var y = r.getTapx(f, p.b.Include, d);
                                i.row = y.prop, f = y.end
                            }
                            var m = [];
                            if (h.length > 0)
                                for (var C = this._distance(h[0].begin, d, g), P = 0; P < h.length; ++P) m.push(C + P);
                            i.isLastRow = !1;
                            var k = this._getNextPapPos(f, i, m),
                                w = a.getPap(k);
                            (w.getPropVal("nest_level") < d || w.getPropVal("type") !== g || !G.l(this.data.doc, k, n, t)) && (i.isLastRow = !0);
                            var I = 0,
                                R = this.data.doc.getLimitedRange(n);
                            R && (I = R.pos), i.isFirstRow = n === I;
                            for (var T = n - 1; T >= I;) {
                                var S = a.getPapx(T),
                                    F = S.prop.getPropVal("nest_level"),
                                    A = S.prop.getPropVal("para_type"),
                                    N = S.prop.getPropVal("type"),
                                    L = G.l(this.data.doc, T, n, t);
                                if (A === v.d && F === d && N === g && L) {
                                    i.isFirstRow = !1;
                                    break
                                }
                                if (F < d || N !== g) {
                                    i.isFirstRow = !0;
                                    break
                                }
                                if (S.pos === I) {
                                    i.isFirstRow = !0;
                                    break
                                }
                                T = S.pos - 1
                            }
                            if (i.cells = h, i.idxs = m, i.columnCnt = m.length, i.wholeCellSelected = !0, h.length > 0 && (h[0].begin !== n || h[h.length - 1].end !== (i.rowSelected ? o - 1 : o)) && (i.wholeCellSelected = !1), i.wholeCellSelected && !i.rowSelected) {
                                var D = r.getTapx(n);
                                D && D.cellDatas && 1 === D.cellDatas.length && (i.rowSelected = !0)
                            }
                            return (i.wholeCellSelected || i.rowSelected) && (i.cellsSelected = !0), i
                        }
                    }, {
                        key: "_getRelativeLine",
                        value: function(e, t) {
                            for (var i = this.data.doc.getDataLogic("final"), n = T.b.locate(this.data, e, !1, this.data.typoinfo).line; n && (n.layoutType !== A.c.TableLine || i.getPap(n.range.pos + n.range.len - 1).getPropVal("nest_level") !== t);) n = n.layoutType == A.c.SnippetScene ? n.outer : n.parent;
                            return n
                        }
                    }, {
                        key: "_splitRanges",
                        value: function(e) {
                            if (1 !== e.length) return e;
                            var t = e[0].pos,
                                i = e[0].pos + e[0].len,
                                n = this.data.doc.getDataLogic("final"),
                                o = n.getPap(i > t ? i - 1 : t);
                            if (!o) return console.error("[splitRanges] lastPap is null", t, i), [];
                            if (o.getPropVal("para_type") !== v.d) return e;
                            for (var a = o.getPropVal("nest_level"), r = o.getPropVal("type"), l = t, s = [], c = t; c < i;) {
                                var d = n.getPapx(c),
                                    p = d.prop.getPropVal("nest_level"),
                                    g = d.prop.getPropVal("para_type"),
                                    h = d.prop.getPropVal("type");
                                if (g === v.d && p === a && h === r) {
                                    var u = {
                                        pos: l,
                                        len: c - l + 1
                                    };
                                    s.push(u), l = c + 1
                                }
                                c = d.pos + d.len
                            }
                            return s
                        }
                    }, {
                        key: "getCtrlsInRanges",
                        value: function(e) {
                            var t = this,
                                i = [];
                            return e.forEach((function(e) {
                                var n = e.pos,
                                    a = e.len,
                                    r = t.data.doc.contentControls.collect(n, a, !0);
                                i = [].concat(o()(i), o()(r))
                            })), i
                        }
                    }, {
                        key: "getAreaInfo",
                        value: function() {
                            var e = this,
                                t = {},
                                i = this.data.doc.getDataLogic("final"),
                                n = window.APP.isWebMode(),
                                o = this.selection.getNormalRanges();
                            o[0].pos > o[o.length - 1].pos && o.reverse();
                            var a = o[0].pos,
                                r = o[o.length - 1].pos + o[o.length - 1].len;
                            if (t.begin = a, t.end = r, t.containDrawing = this.containDrawing(o), t.containDrawing) {
                                var l = window.APP.data.doc.anchors.getAnchors(a, r - a);
                                t.containDrawingWithoutEmbed = !!l.find((function(e) {
                                    return e.anchor.wrapMode !== b.a
                                }))
                            }
                            if (t.ctrls = this.getCtrlsInRanges(o), t.containNotAllowedNonNestControl = this.containNotAllowedNonNestControl(o), t.begin === t.end && (t.isPoint = !0, i.getPap(a).getPropVal("para_type") === v.d)) return t.inTable = !0, t.isRowEnd = !0, t;
                            var s = this._splitRanges(o);
                            t.minLevel = Number.MAX_SAFE_INTEGER, t.maxLevel = Number.MIN_SAFE_INTEGER;
                            for (var c = {}, d = s.map((function(i) {
                                    var n = e._getRangeInfo(i, c);
                                    return t.minLevel = Math.min(t.minLevel, n.minLevel), t.maxLevel = Math.max(t.maxLevel, n.maxLevel), n
                                })), p = 0; p < d.length; ++p)
                                if (d[p].isNormal) return t.isNormal = !0, t;
                            t.inTable = !0, t.tableSelected = !1, t.rowSelected = !0;
                            for (var g = 0; g < d.length; ++g)
                                if (!d[g].rowSelected) {
                                    t.rowSelected = !1;
                                    break
                                } if (d[0].isFirstRow && d[d.length - 1].isLastRow) {
                                var h = this.data.doc.getDataLogic("final").specTable.collectTapxs(a, r - a),
                                    u = d.length === h.length;
                                t.tableSelected = u && t.rowSelected, t.columnSelected = !0, t.tableRowCnt = d.length
                            } else {
                                t.columnSelected = !1;
                                var f = 0,
                                    x = i.getPap(a).getPropVal("nest_level"),
                                    _ = i.getPap(a).getPropVal("type"),
                                    y = 0,
                                    m = this.data.doc.getLimitedRange(a);
                                m && (y = m.pos);
                                for (var C = a - 1; C >= y;) {
                                    var P = i.getPapx(C),
                                        k = P.prop,
                                        w = k.getPropVal("para_type"),
                                        I = k.getPropVal("nest_level"),
                                        R = k.getPropVal("type");
                                    if (w === v.d && I === x && R === _) ++f;
                                    else if (k.getPropVal("nest_level") < x || R !== _) break;
                                    C = P.pos - 1
                                }
                                for (var T = a;;) {
                                    var F = i.getPapx(T),
                                        A = F.prop,
                                        N = A.getPropVal("para_type"),
                                        L = A.getPropVal("nest_level"),
                                        D = A.getPropVal("type");
                                    if (N === v.d && L === x && D === _) ++f;
                                    else if (A.getPropVal("nest_level") < x || D !== _) break;
                                    T = F.pos + F.len
                                }
                                t.tableRowCnt = f
                            }
                            t.cells = [], t.idxs = [], t.rows = [], t.wholeCellSelected = !0;
                            for (var E = 0; E < d.length; ++E) t.cells.push(d[E].cells), t.idxs.push(d[E].idxs), t.rows.push(d[E].row), d[E].wholeCellSelected || (t.columnSelected = !1, t.wholeCellSelected = !1);
                            if (t.rowCnt = d.length, t.columnCnt = d[0].idxs.length, t.rowSelected) {
                                t.leftRects = [], d.forEach((function(i) {
                                    if (i.cells && i.cells.length) {
                                        var o = e._getRelativeLine(i.cells[0].begin, 1);
                                        if (o) {
                                            var a = o.tablecells[0],
                                                r = o.viewPage.outer_rect,
                                                l = n ? S.a.transvertPositionFromNode2Target(o, o.viewPage) : S.a.getPosition2view(o),
                                                s = {
                                                    left: (n ? S.a.transvertPositionFromNode2Target(a, a.viewPage) : S.a.getPosition2view(a)).x + r.left,
                                                    top: l.y + r.top,
                                                    width: a.rect.width,
                                                    height: a.rect.height
                                                };
                                            t.leftRects.push(s)
                                        }
                                    }
                                }))
                            } else if (t.columnSelected) {
                                var M = this._getRelativeLine(a, 1);
                                if (M) {
                                    t.topRects = [];
                                    var O = M.tablecells,
                                        H = M.viewPage.outer_rect,
                                        V = n ? S.a.transvertPositionFromNode2Target(M, M.viewPage) : S.a.getPosition2view(M);
                                    t.idxs[0].forEach((function(e) {
                                        if (e < O.length) {
                                            var i = M.tablecells[e],
                                                o = {
                                                    left: (n ? S.a.transvertPositionFromNode2Target(i, i.viewPage) : S.a.getPosition2view(i)).x + H.left,
                                                    top: V.y + H.top,
                                                    width: i.rect.width,
                                                    height: i.rect.height
                                                };
                                            t.topRects.push(o)
                                        }
                                    }))
                                }
                            }
                            return t.cellsSelected = t.columnSelected || t.rowSelected || t.wholeCellSelected || t.tableSelected, t
                        }
                    }, {
                        key: "getSelectionInfo",
                        value: function() {
                            var e = this.selection.getNormalRange(),
                                t = window.APP,
                                i = t.formatContentController,
                                n = t.restrictEditHandler,
                                o = i.checkIsEditable(),
                                a = o.allowInsert,
                                r = o.allowDelete,
                                l = o.allowComment,
                                s = o.allowFormat,
                                c = o.allowInsertBookmark,
                                d = o.allowInsertDatetime,
                                p = o.allowInsertPic,
                                g = o.hasEditPermission,
                                u = i.checkIsIncludeUnEditable(e.pos, e.len);
                            this.info.isNonEditableInRestrictedMode = n.checkIsRangeNonEditable(e), this.info.isIncludeUnEditableControl = u, this.info.isAllowInsertWithControl = a, this.info.isAllowDeleteWithControl = r, this.info.isAllowCommentWithControl = l, this.info.isAllowFormatWithControl = s, this.info.isAllowInsertPicWithControl = p, this.info.isAllowInsertDatetimeWithControl = d, this.info.isAllowInsertBookmarkWithControl = c, this.info.hasEditPermissionWithControl = g, this.info.isOutOfEditableArea = n.isInFormProtectMode && !i.checkIsInContentControl() && this.isSelOutTextFormField();
                            var f = this.data.doc.textboxs;
                            this.info.isInTextbox = !!f.isInTextbox(this.info.begin), this.info.textbox = f.findBodyRange(this.info.begin), this.info.isTextboxSelected = this.info.end - this.info.begin == 1 && !!this.info.textbox, this.info.inOMath = this.selection.inOMath;
                            var v = this.selection.selContext;
                            this.info.isInHeaderFooter = v.isInHeaderFooter, this.info.isInComment = v.isInComment(), this.info.controlInfo = this.isHitOnCtrl(), this.info.isInFootnoteOrEndnote = v.isInFootnoteOrEndnote;
                            var b = window.APP.isReadOnly();
                            if (this.info.isPapxNonEditable = b || n.checkIsAnyPapxNonEditable(), this.info.isSelectionRangeNonEditable = !this.info.isInComment && (b || this.info.isNonEditableInRestrictedMode), !window.APP.isWebMode() && !h.isMobile && (this.info.isInTextbox || this.info.isTextboxSelected)) {
                                var x = this.info.isInTextbox ? this.selection.begin.pos : this.data.typoinfo.getPosition(this.info.textbox.pos).pos;
                                if (x && x.line && x.line.scene.textbox_page) {
                                    var _ = x.line.scene.textbox_page.textflow.corX;
                                    this.info.isTextboxLRTextflow = "L2R" === _ || "R2L" === _
                                }
                            }
                            var y = this.data.doc.getDataLogic("final"),
                                m = y.specTable,
                                C = y.collectPapxs(e.pos, e.len);
                            return this.info.containsTableTextFrame = !!m.collectTapxs(e.pos, e.len).find((function(e) {
                                return e && e.prop && e.prop.text_frame
                            })) || !!C.find((function(e) {
                                return e && e.prop && e.prop.text_frame
                            })), this.info.isInReadonlyDocumentField = this.checkIsSelInReadOnlyDocumentField(), this.info.isCellsContinuous = this.isSelectedContinuous(), this.info.isSelEqZone = this.isSelEqZone(), this.assignIsAllowInsertRepeatControl(C, e), this.info.selectMulPapxs = C.length > 1, this.info
                        }
                    }, {
                        key: "assignIsAllowInsertRepeatControl",
                        value: function(e, t) {
                            var i = t.pos,
                                n = t.len,
                                o = e && e[0],
                                a = e && e[e.length - 1];
                            if (o && a)
                                if (i !== o.pos || i + n !== a.pos + a.len) {
                                    var r = this.data.doc.getText(o.pos, i - o.pos),
                                        l = this.data.doc.getText(i + n, a.pos + a.len - i - n),
                                        s = r.concat(l),
                                        c = !0;
                                    if (s)
                                        for (var d = 0; d < s.length; ++d) {
                                            var p = s.charCodeAt(d);
                                            p !== x.D && p !== x.o && p !== x.b && p !== x.e && p !== x.f && (c = !1)
                                        }!c || this.info.inTable && !this.info.rowSelected && this.info.cells && (1 !== this.info.columnCnt || 1 !== this.info.rowCnt) ? this.info.isAllowInsertRepeatSecCtrl = !1 : this.checkPapxIsAllowInsertControl(e, t)
                                } else this.info.isAllowInsertRepeatSecCtrl = !0, this.checkPapxIsAllowInsertControl(e, t)
                        }
                    }, {
                        key: "checkPapxIsAllowInsertControl",
                        value: function(e, t) {
                            for (var i = !1, n = !1, o = !0, a = 0, r = 0, l = t.pos, s = t.len, c = 0; c < e.length; c++) {
                                var d = e[c];
                                if (d.prop.nest_level) {
                                    if (i = !0, d.pos > a && d.pos < r) continue;
                                    var p = window.APP.data.selection.getTableRange(d.pos) || {},
                                        g = p.begin,
                                        h = p.end;
                                    a = g, r = h, (g < l || h > l + s) && (o = !1)
                                } else n = !0;
                                if (!o && n) break
                            }
                            i && n && !o ? (this.info.isAllowInsertRepeatSecCtrl = !1, this.info.forbidInsertControl = !0) : this.info.isAllowInsertRepeatSecCtrl = !0
                        }
                    }, {
                        key: "getTrackArea",
                        value: function() {
                            var e = this.getSelectionInfo(),
                                t = e.containDrawing,
                                i = e.begin,
                                n = e.end,
                                o = e.cellsSelected,
                                a = e.tableSelected,
                                r = e.inTable,
                                l = e.isPoint,
                                s = "text";
                            return r && l || a || o ? s = "table" : t && n - i < 3 && (s = "object"), s
                        }
                    }, {
                        key: "isSelectedContinuous",
                        value: function() {
                            var e = this.info,
                                t = e.rowSelected,
                                i = void 0 !== t && t,
                                n = e.tableSelected,
                                o = void 0 !== n && n,
                                a = e.idxs,
                                r = void 0 === a ? [] : a,
                                l = e.cells,
                                s = void 0 === l ? [] : l,
                                c = e.inTable,
                                d = i && !o;
                            if (!(void 0 !== c && c) || r.length * s.length == 0) return !1;
                            var p = !0;
                            return r.some((function(e) {
                                var t = e.length;
                                if (!(e[t - 1] - e[0] + 1 === t)) return p = !1, !0
                            })), d && s.some((function(e, t) {
                                if (0 === t) return !1;
                                var i = s[t - 1],
                                    n = i[i.length - 1];
                                return e[0].begin - n.end != 1 ? (p = !1, !0) : void 0
                            })), p
                        }
                    }, {
                        key: "isTotalInTable",
                        value: function() {
                            var e = this._info,
                                t = e.begin,
                                i = e.end;
                            return this._isInTable(t, i)
                        }
                    }, {
                        key: "getCellPageRect",
                        value: function() {
                            var e = this._info,
                                t = e.begin,
                                i = e.end,
                                n = e.idxs;
                            if (this._isInTable(t, i) && n) {
                                var o = this.data.selection.begin.pos.line,
                                    a = o && (o.isSubLine ? o.parent.parent : o.parent);
                                return {
                                    rect: a && a.rect
                                }
                            }
                        }
                    }, {
                        key: "getAutoNumChpx",
                        value: function() {
                            if (this.selection.isAutoNumSelected) {
                                var e = this.selection.data.autonum.getAutoNumNodeByPos(this.selection.begin.position);
                                if (e) {
                                    var t = e.format;
                                    if (t && t.levels) return t.levels[e.level].chpx
                                }
                            }
                            return null
                        }
                    }, {
                        key: "getSubDocmentType",
                        value: function() {
                            return this.data.selection.begin && this.data.doc.getSubDocType(this.data.selection.begin.position)
                        }
                    }, {
                        key: "getTableOuterTextFlow",
                        value: function() {
                            var e = this.data.selection.begin.pos && this.data.selection.begin.pos.line,
                                t = e && (e.isSubLine ? e.parent.parent : e.parent);
                            if (t.layoutType === A.c.CellPage) {
                                var i = t.parent.parent.parent;
                                if (i.layoutType === A.c.MainPage) return i.textflow;
                                if (i.parent && i.parent.isWrapTable) return i.parent.outer.parent.textflow
                            }
                        }
                    }, {
                        key: "info",
                        get: function() {
                            return this._info || (this._info = this.getAreaInfo(), this.getSelectionInfo()), this._info
                        },
                        set: function(e) {
                            this._info = e
                        }
                    }]), e
                }();
            t.default = Z
        }
    }
]);