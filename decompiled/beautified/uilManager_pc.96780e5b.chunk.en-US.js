(window.webpackJsonp = window.webpackJsonp || []).push([
    ["078b"], {
        "7feb": function(e, t, i) {
            "use strict";
            i.r(t);
            var a = i("10b1"),
                n = i.n(a),
                o = i("559a"),
                s = i.n(o),
                r = i("6b8d"),
                l = i.n(r),
                c = i("6633"),
                u = i.n(c),
                p = i("7eda"),
                h = i.n(p),
                d = i("174b"),
                g = i.n(d),
                f = i("5689"),
                m = i.n(f),
                v = i("b401"),
                b = i("6c44"),
                y = i("4a1f"),
                C = i("3046"),
                _ = i("5822"),
                E = i("e8d1"),
                w = i.n(E),
                T = i("6b6f"),
                S = i("2fb0"),
                I = i("62bc"),
                O = i("aa0a"),
                P = i("7890"),
                k = i("1a5c"),
                A = i("0d4b"),
                N = i("223e"),
                R = i("0491"),
                M = i("3254"),
                L = i("34fd");

            function x(e, t) {
                var i = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : null,
                    a = t.range.begin,
                    n = D(e, {
                        line: t
                    });
                if (n) {
                    var o = n,
                        s = o.cellPage;
                    if (null !== i) {
                        var r = H(n.rect.cellRect, {
                                cellPage: s
                            }),
                            l = void 0;
                        switch (i) {
                            case _.a.TABLE_COLUMN_RESIZE:
                                l = r.borderHotSpots.right;
                                break;
                            case _.a.TABLE_ROW_RESIZE:
                                l = r.borderHotSpots.bottom;
                                break;
                            default:
                                return console.error("unsupport interact type: " + i), null
                        }(n = B(n, {
                            data: e,
                            pos: a,
                            hitResultType: i,
                            hotSpot: l
                        })).hotSpot = l
                    }
                    return n
                }
            }

            function D(e, t) {
                var i = t.line,
                    a = t.position,
                    o = void 0 === a ? i.range.begin : a,
                    s = function(e) {
                        var t = {},
                            i = e.line.viewPage;
                        if (e.textPage.parent === i) return t = e;
                        var a = e.textPage.parent,
                            n = [];
                        for (; a && !a.isScene();) n.push(a), a = (o = a).parent ? o.parent : o.isScene() ? o.outer.parent : null;
                        var o;
                        for (var s = -1, r = 0; r < n.length; ++r) n[r].layoutType == A.c.TableLine && (s = r);
                        if (-1 == s) return t = e;
                        var l = n[s];
                        t.line = l;
                        var c = n[0],
                            u = 0;
                        for (; c.layoutType != A.c.Cell && u < s;) c = n[++u];
                        t.tableCell = c, t.cellPage = c.cell_page || c.diagCell && c.diagCell.pages[0], t.tableLine = l, t.tableCells = l.tablecells;
                        var p = n[s + (u = 1)];
                        for (; p.layoutType !== A.c.MainPage && p.layoutType !== A.c.FootEndNotePage && p.layoutType !== A.c.TextPage && u < n.length;) ++u, p = n[s + u];
                        return t.textPage = p, t
                    }(function(e) {
                        var t = void 0;
                        t = e instanceof O.a ? e.parent.parent : e instanceof P.a ? e.tablecells[e.tablecells.length - 1].cell_page : e.parent;
                        var i = t.parent,
                            a = i.parent,
                            n = a.tablecells,
                            o = a.parent;
                        return {
                            line: e,
                            textPage: o,
                            cellPage: t,
                            tableCell: i,
                            tableCells: n,
                            tableLine: a
                        }
                    }(i)),
                    r = s.tableCell,
                    l = s.tableLine,
                    c = s.textPage,
                    u = Object(k.d)(e.doc, o, 1);
                if (!u) return null;
                var p = u.tapxs,
                    h = u.range,
                    d = l.viewPage,
                    g = l.view,
                    f = d.outer_rect,
                    m = function(e) {
                        var t = e.data,
                            i = e.range,
                            a = e.textPage,
                            n = e.layer,
                            o = void 0 === n ? 1 : n,
                            s = e.layoutIndex,
                            r = e.outerRect,
                            l = {
                                wholeTableLines: [],
                                currentPageTableLines: [],
                                currentPageTableRect: {},
                                currentPageIndex: s,
                                currentTextPage: a,
                                isBeginPartOfTable: !1,
                                isEndPartOfTable: !1
                            },
                            c = t.typoinfo.tableLineRanges,
                            u = Number.MAX_SAFE_INTEGER,
                            p = Number.MIN_SAFE_INTEGER,
                            h = window.APP.isWebMode() || window.APP.isMobileMode(),
                            d = window.APP.data.selection.selContext;
                        c.forEachHintInRange(i.begin, i.end, (function(e) {
                            var t = e && e._node && e._node.line;
                            if (t && (t.layer || t.papx) && (t.layer || t.papx.getProp("nest_level").val || 1) === o) {
                                var i = Object(L.a)(t.viewPage);
                                i.svgNode && !i.isUpdate && l.wholeTableLines.push(t);
                                var n = t.viewPage.layout_index,
                                    r = t.parent;
                                h ? t.viewPage.svgNode && l.currentPageTableLines.push(t) : n === s && r === a && l.currentPageTableLines.push(t), u = Math.min(u, n), p = Math.max(p, n)
                            }
                        }), R.b.strictIntersectTest), l.isBeginPartOfTable = s === u && a.range.pos <= i.begin, l.isEndPartOfTable = s === p && a.range.pos + a.range.len >= i.end, d && d.isInHeaderFooter && (l.isEndPartOfTable = !0);
                        if (h && p > s) {
                            var g = t.typoinfo.layout_pages[p];
                            if (g.svgNode) {
                                var f = g.page && g.page.range;
                                f && f.pos + f.len >= i.end && (l.isEndPartOfTable = !0)
                            }
                        }
                        var m = l.currentPageTableRect;
                        (h ? l.wholeTableLines : l.currentPageTableLines).forEach((function(e) {
                            var t = e.rect.size,
                                i = t.width,
                                a = t.height,
                                n = S.a.getPosition2view(e),
                                o = n.x,
                                s = o + i,
                                r = n.y,
                                l = r + a;
                            m.left = isNaN(m.left) ? o : Math.min(m.left, o), m.right = isNaN(m.right) ? s : Math.max(m.right, s), m.top = isNaN(m.top) ? r : Math.min(m.top, r), m.bottom = isNaN(m.bottom) ? l : Math.max(m.bottom, l)
                        })), window.APP.isPCMode() && (m.left += r.left, m.right += r.left, m.top += r.top, m.bottom += r.top);
                        return m.size = {
                            width: m.right - m.left,
                            height: m.bottom - m.top
                        }, l
                    }({
                        data: e,
                        range: h,
                        textPage: c,
                        layer: 1,
                        layoutIndex: d.layout_index,
                        outerRect: f
                    });
                if (0 === m.wholeTableLines.length) return null;
                var v = {
                        outerRect: f,
                        tableRect: m.currentPageTableRect,
                        viewOffset: g.viewOffset
                    },
                    b = window.APP.isWebMode() || window.APP.isMobileMode(),
                    y = f.left,
                    C = f.top,
                    _ = r.rect,
                    E = b ? S.a.transvertPositionFromNode2Target(r, d) : S.a.getPosition2view(r),
                    I = E.x,
                    N = E.y,
                    M = _.height;
                if (r.merge_type === T.e.FIRST) {
                    var x = c.lines,
                        D = x.findIndex((function(e) {
                            return e === l
                        }));
                    if (~D)
                        for (var H = !1, B = function(e, t) {
                                var i = x[e],
                                    a = i.tablecells;
                                if (H) return "break";
                                a.some((function(e) {
                                    var t = e.rect;
                                    if (!(Math.floor(t.right) <= Math.floor(_.left) || Math.floor(t.left) >= Math.floor(_.right))) return e.merge_type === T.e.LAST && (H = !0), M += t.height, s.lastMergedTableLine = i, !0
                                }))
                            }, F = D + 1, U = x.length; F < U; F++) {
                            if ("break" === B(F)) break
                        }
                }
                v.cellRect = {
                    left: I + y,
                    right: I + y + _.width,
                    top: N + C,
                    bottom: N + C + M,
                    width: _.width,
                    height: M
                };
                var W = (b ? m.wholeTableLines : m.currentPageTableLines).reduce((function(e, t, i) {
                        var a = t.rect,
                            o = w()(t.tablecells, 1)[0],
                            s = t.viewPage,
                            r = a.width,
                            c = a.height,
                            u = b ? S.a.transvertPositionFromNode2Target(t, s) : S.a.getPosition2view(t),
                            p = u.x,
                            h = u.y,
                            d = s.outer_rect,
                            g = d.left,
                            f = d.top,
                            m = {
                                left: p + g,
                                right: p + g + r,
                                top: h + f,
                                bottom: h + f + c,
                                width: r,
                                height: c
                            };
                        if (o.merge_type === T.e.MIDDLE || o.merge_type === T.e.LAST) {
                            var y = e[e.length - 1];
                            y ? (y.right = Math.max(y.right, m.right), y.bottom += m.height, y.height += m.height) : e.push(m)
                        } else e.push(m);
                        return l === t && (v.tableLineRect = n()({}, m)), e
                    }), []),
                    j = !1,
                    G = m.wholeTableLines[0].tablecells.map((function(e) {
                        var t = e.viewPage.outer_rect,
                            i = t.left,
                            a = t.top,
                            n = e.rect,
                            o = n.width,
                            r = n.height,
                            l = b ? S.a.transvertPositionFromNode2Target(e, e.viewPage) : S.a.getPosition2view(e),
                            c = l.x,
                            u = l.y;
                        return e === s.tableCell && (j = !0), {
                            left: c + i,
                            right: c + i + o,
                            top: u + a,
                            bottom: u + a + r,
                            width: o,
                            height: r
                        }
                    }));
                return v.columnRects = G, v.rowRects = W, n()({}, s, {
                    table: m,
                    tableRange: h,
                    tableProps: p,
                    isCellInFirstTableLine: j,
                    rect: v,
                    isBeginPartOfTable: m.isBeginPartOfTable,
                    isEndPartOfTable: m.isEndPartOfTable
                })
            }

            function H(e, t) {
                var i = e.left,
                    a = e.right,
                    n = e.top,
                    o = e.bottom,
                    s = {
                        left: {
                            key: "left",
                            left: i,
                            right: i + I.k.BORDER,
                            top: n,
                            bottom: o
                        },
                        right: {
                            key: "right",
                            left: a - I.k.BORDER,
                            right: a,
                            top: n,
                            bottom: o
                        },
                        top: {
                            key: "top",
                            left: i,
                            right: a,
                            top: n,
                            bottom: n + I.k.BORDER
                        },
                        bottom: {
                            key: "bottom",
                            left: i,
                            right: a,
                            top: o - I.k.BORDER,
                            bottom: o
                        }
                    };
                return {
                    borderHotSpots: s,
                    paddingHotSpots: {
                        left: {
                            top: n,
                            bottom: o,
                            left: s.left.right,
                            right: s.left.right + t.cellPage.rect.left - I.k.BORDER
                        }
                    },
                    marginHotSpots: {
                        left: {
                            top: n,
                            bottom: o,
                            left: i - I.k.MARGIN,
                            right: i
                        }
                    }
                }
            }

            function B(e, t) {
                var i = t.data,
                    a = t.pos,
                    o = t.hitResultType,
                    s = t.hotSpot,
                    r = e.table,
                    l = e.tableCell,
                    c = e.tableLine,
                    u = e.tableCells,
                    p = e.tableProps,
                    h = e.tableRange,
                    d = e.lastMergedTableLine,
                    g = e.rect,
                    f = g.tableRect,
                    m = g.outerRect,
                    v = window.APP.isWebMode() || window.APP.isMobileMode(),
                    b = {};
                switch (o) {
                    case _.a.TABLE_COLUMN_RESIZE:
                        b = function(e, t) {
                            var i = t.pos,
                                a = t.table,
                                n = t.tableLine,
                                o = t.tableCell,
                                s = t.tableCells,
                                r = t.tableProps,
                                l = t.tableRange,
                                c = t.rect,
                                u = t.hotSpot,
                                p = t.outerRect,
                                h = c.tableRect,
                                d = c.cellRect,
                                g = window.APP.isWebMode() || window.APP.isMobileMode(),
                                f = {};
                            if (f.interactPosition = i, f.columnLineIndex = o.index, f.rowIndex = a.currentPageTableLines.findIndex((function(e) {
                                    return e === n
                                })), f.resizeHighlightLength = h.size.height, f.tableLineRange = n.range, "top" === u.key) {
                                var m = a.currentPageTableLines,
                                    v = m.findIndex((function(e) {
                                        return e === n
                                    })) - 1;
                                if (~v) {
                                    var b = m[v];
                                    f.tableLineRange = b.range
                                }
                            }
                            var y = e.doc.getSubDocType(l.begin),
                                C = e.typoinfo.tableLineRanges.mapInRange(l.begin, l.end, (function(e) {
                                    return e._node.line
                                }), R.b.strictIntersectTest);
                            y === N.HeaderFooter && (C = C.filter((function(e) {
                                return e.viewPage === o.viewPage
                            })));
                            var _ = r.find((function(e) {
                                    return e.begin <= i && e.end > i
                                })),
                                E = void 0;
                            "right" === u.key ? (f.columnLineIndex = o.index + 1, E = o.rect.right) : (0 !== o.index && (f.interactPosition = s[o.index - 1].begin), E = o.rect.left);
                            var T = _.prop.table_row.rgdxa[f.columnLineIndex],
                                S = void 0,
                                O = void 0,
                                P = {};
                            r.forEach((function(e, t) {
                                var i = e.prop.table_row.rgdxa,
                                    a = i.indexOf(T); - 1 !== a && (S = void 0 !== i[a - 1] ? S ? Math.max(i[a - 1], S) : i[a - 1] : S, O = void 0 !== i[a + 1] ? O ? Math.min(i[a + 1], O) : i[a + 1] : O), i.forEach((function(e, i) {
                                    return P[e] = [t, i]
                                }))
                            })), delete P[T];
                            var k = Object.keys(P).sort((function(e, t) {
                                    return e - t
                                })),
                                A = void 0 === S ? k[0] : S,
                                L = void 0 === O ? k[k.length - 1] : O;
                            for (var x in P) A < x && x < L || delete P[x];
                            switch (!0) {
                                case "right" !== u.key && 0 === o.index:
                                    f.tcOffsetXRange = {
                                        min: p.left - d.left,
                                        max: Object(M.j)(O - T) - I.e
                                    };
                                    break;
                                case "right" === u.key && o.index === s.length - 1:
                                    f.tcOffsetXRange = {
                                        min: Object(M.j)(S - T) + I.e,
                                        max: g ? p.left + e.typoinfo.typoWidth - d.right : p.right - d.right
                                    };
                                    break;
                                default:
                                    f.tcOffsetXRange = {
                                        min: Object(M.j)(S - T) + I.e,
                                        max: Object(M.j)(O - T) - I.e
                                    }
                            }
                            for (var D in f.validTCOffsetXList = [], P) {
                                var H = w()(P[D], 2),
                                    B = H[0],
                                    F = H[1],
                                    U = C[B] && C[B].tablecells[F];
                                U ? f.validTCOffsetXList.push(U.rect.left - E) : f.validTCOffsetXList.push(Object(M.j)(D - T))
                            }
                            return f
                        }(i, {
                            pos: a,
                            table: r,
                            tableLine: c,
                            tableCell: l,
                            tableCells: u,
                            tableProps: p,
                            tableRange: h,
                            rect: g,
                            hotSpot: s,
                            outerRect: m
                        });
                        break;
                    case _.a.TABLE_ROW_RESIZE:
                        b = function(e, t) {
                            var i = t.table,
                                a = t.tableLine,
                                n = t.lastMergedTableLine,
                                o = t.hotSpot,
                                s = t.outerRect,
                                r = window.APP.isWebMode() || window.APP.isMobileMode(),
                                l = {};
                            if (l.resizeHighlightLength = a.rect.size.width, "top" === o.key) {
                                var c = i.currentPageTableLines.findIndex((function(e) {
                                        return e === a
                                    })),
                                    u = 0 === c,
                                    p = i.currentPageTableLines[u ? 0 : c - 1],
                                    h = p.rect;
                                if (u) l.trOffsetYRange = {
                                    min: 0
                                };
                                else {
                                    var d = p.tablecells,
                                        g = Number.MAX_SAFE_INTEGER,
                                        f = Number.MIN_SAFE_INTEGER;
                                    d.some((function(e) {
                                        var t = e.cell_page;
                                        if (!t || e.merge_type === T.e.FIRST || e.isTranspose) return !1;
                                        g = Math.min(g, t.rect.top), f = Math.max(f, t.rect.bottom)
                                    })), l.trOffsetYRange = g > f ? {
                                        min: -h.size.height
                                    } : {
                                        min: f - g - h.size.height
                                    }
                                }
                                var m = r ? S.a.transvertPositionFromNode2Target(p, p.viewPage) : S.a.getPosition2view(p);
                                l.rowRect = {
                                    left: m.x + s.left,
                                    right: m.x + s.left + h.width,
                                    top: m.y + s.top,
                                    bottom: m.y + s.top + h.height
                                }, l.resizeHighlightLength = h.size.width, l.interactPosition = p.range.pos
                            } else {
                                var v = n || a,
                                    b = r ? S.a.transvertPositionFromNode2Target(v, v.viewPage) : S.a.getPosition2view(v),
                                    y = v.rect,
                                    C = v.tablecells,
                                    _ = Number.MAX_SAFE_INTEGER,
                                    E = Number.MIN_SAFE_INTEGER;
                                C.some((function(e) {
                                    var t = e.cell_page;
                                    return !(!t || e.merge_type === T.e.FIRST) && ((!t.textflow || "TRANSPOSE" != t.textflow.chardirect) && (_ = Math.min(_, t.rect.top), void(E = Math.max(E, t.rect.bottom))))
                                })), l.trOffsetYRange = _ > E ? {
                                    min: -v.rect.height
                                } : {
                                    min: E - _ - v.rect.height
                                }, l.interactPosition = v.range.pos, l.rowRect = {
                                    left: b.x + s.left,
                                    right: b.x + s.left + y.width,
                                    top: b.y + s.top,
                                    bottom: b.y + s.top + y.height
                                }
                            }
                            return l
                        }(0, {
                            pos: a,
                            table: r,
                            tableLine: c,
                            lastMergedTableLine: d,
                            hotSpot: s,
                            outerRect: m
                        })
                }
                return (b = n()({}, e, b)).rect.rowRect = b.rowRect, b.tOffsetXRange = {
                    min: f.left - f.right,
                    max: v ? m.left + i.typoinfo.typoWidth - f.right : m.right - f.right - 1
                }, b
            }
            var F = function() {
                    function e() {
                        l()(this, e)
                    }
                    return u()(e, null, [{
                        key: "_isInHotSpot",
                        value: function(e, t, i) {
                            return i && e >= i.left && e <= i.right && t >= i.top && t <= i.bottom
                        }
                    }, {
                        key: "_matchHotSpots",
                        value: function(t, i, a, n) {
                            var o = i.x,
                                s = i.y,
                                r = a.left,
                                l = a.right,
                                c = a.top,
                                u = a.bottom,
                                p = n.borderHotSpots,
                                h = n.paddingHotSpots,
                                d = n.marginHotSpots,
                                g = h.left,
                                f = p.left,
                                m = p.right,
                                v = p.top,
                                b = p.bottom,
                                y = d.left,
                                C = void 0,
                                E = t;
                            if (o >= r && o <= l && s >= c && s <= u) switch (!0) {
                                case e._isInHotSpot(o, s, f):
                                    C = f, E = _.a.TABLE_COLUMN_RESIZE;
                                    break;
                                case e._isInHotSpot(o, s, m):
                                    C = m, E = _.a.TABLE_COLUMN_RESIZE;
                                    break;
                                case e._isInHotSpot(o, s, v):
                                    C = v, E = _.a.TABLE_ROW_RESIZE;
                                    break;
                                case e._isInHotSpot(o, s, b):
                                    C = b, E = _.a.TABLE_ROW_RESIZE;
                                    break;
                                case e._isInHotSpot(o, s, g):
                                    C = g, E = _.a.TABLE_CELL_SELECT
                            } else e._isInHotSpot(o, s, y) ? (C = y, E = _.a.TABLE_ROW_SELECT) : E = null;
                            return {
                                hitResultType: E,
                                hotSpot: C
                            }
                        }
                    }, {
                        key: "_getHitResultType",
                        value: function(t, i, a) {
                            var n = i.rect.cellRect,
                                o = i.cellPage,
                                s = i.isCellInFirstTableLine,
                                r = i.tableLine,
                                l = H(n, {
                                    cellPage: o
                                }),
                                c = e._matchHotSpots(a, t, n, l);
                            return c.hitResultType === _.a.TABLE_ROW_RESIZE && (s || r && r.isHeaderRow) && (c.hitResultType = _.a.TABLE_COLUMN_SELECT), c
                        }
                    }, {
                        key: "hit",
                        value: function(t, i, a, n) {
                            if (n) {
                                var o = n.line;
                                if (!o) return;
                                var s = window.APP.isWebMode() || window.APP.isMobileMode();
                                n.pos = a, n.isInTable = !1;
                                var r = n.type,
                                    l = r === _.a.HYPERLINK,
                                    c = [_.a.TASK_LIST, _.a.NUM_LIST].includes(r),
                                    u = r === _.a.SHAPE;
                                if (l) i.selection.selInfo.getSelectionInfo().wholeCellSelected && (l = !1);
                                if (o.isInTable) {
                                    if (o.host.host.isTextFrame) {
                                        var p = o.getWholePath(),
                                            h = p.length > 1 && p[p.length - 2] || [],
                                            d = h.length;
                                        if (d > 0 && h[0].isTextFrame || h[d - 2] && h[d - 2].isInTable) return void(n.type = _.a.TEXT)
                                    }
                                    var g = D(i, n);
                                    if (!g) return;
                                    var f = a;
                                    s && (f = {
                                        x: f.x - g.rect.viewOffset.x,
                                        y: f.y - g.rect.viewOffset.y
                                    });
                                    var m = l ? _.a.TABLE_HYPERLINK : _.a.TABLE_TEXT,
                                        v = e._getHitResultType(f, g, m),
                                        b = v.hitResultType,
                                        y = v.hotSpot;
                                    if (null === b) return;
                                    g = B(g, {
                                        data: i,
                                        pos: n.position,
                                        hitResultType: b,
                                        hotSpot: y
                                    }), n.type = c ? r : u ? _.a.SHAPE : b, n.hotSpot = y, n.isInTable = !0, n.tableInfos = g
                                }
                            }
                        }
                    }]), e
                }(),
                U = i("7e20"),
                W = i("ee11");

            function j(e, t) {
                for (var i = 0, a = t.length - 1; i <= a;) {
                    var n = i + a >> 1,
                        o = t[n];
                    if (e < o.beginOffset) a = n - 1;
                    else {
                        if (!(e >= o.endOffset)) return o.offsetX;
                        i = n + 1
                    }
                }
                return 0
            }
            var G, z = function() {
                    function e() {
                        l()(this, e)
                    }
                    return u()(e, null, [{
                        key: "hit",
                        value: function(e, t, i, a) {
                            if (window.APP.isCooperationMode) {
                                if (a) {
                                    var n = t.typoinfo,
                                        o = a.line,
                                        s = a.halfOfRight ? a.position - 1 : a.position;
                                    a.type = a.type || _.a.TEXT, a.isInCoopSel = !1;
                                    var r = void 0;
                                    s > -1 && (r = t.doc.getDataLogic("final").getChpx(s).prop);
                                    var l = r && r.getPropVal("wo_user_id");
                                    if (l) {
                                        var c = U.a.coopInfos.find((function(e) {
                                            return e.tagid == l
                                        }));
                                        if (c && c.userid !== window.APP.info.userid) try {
                                            var u = c.username,
                                                p = void 0 === u ? "" : u,
                                                h = c.color,
                                                d = t.doc.getUserRelativeRanges(s),
                                                g = t.doc.getSubDocType(d.begin);
                                            if (-1 === g) return;
                                            var f = d.end - 1,
                                                m = t.selection.selContext.isInHeaderFooter;
                                            if (g === N.MainText) {
                                                var v = n.layout_pages[n.pageCount - 1],
                                                    b = v.range || v.page.range,
                                                    y = {
                                                        begin: 0,
                                                        end: b.pos + b.len
                                                    };
                                                f = Math.min(f, y.end - 1), d.end > y.end && (f = y.end - 1)
                                            } else if (g === N.HeaderFooter || g === N.TextboxInHF) {
                                                t.selection.selContext.setInHeaderFooterPurely(!0);
                                                var C = t.doc.getSubDocRange(g);
                                                f >= C.pos + C.len - 1 && (f = C.pos + C.len - 2)
                                            } else {
                                                if (g !== N.Textbox) return;
                                                var E = t.doc.getSubDocRange(g);
                                                f >= E.pos + E.len - 1 && (f = E.pos + E.len - 2)
                                            }
                                            var w = W.b.locate(t, f, !1, t.typoinfo);
                                            t.selection.selContext.setInHeaderFooterPurely(m), o = w.line;
                                            var T = Math.max(d.begin, o.range.pos),
                                                I = window.APP.isPCMode() ? S.a.getPosition2view(o) : S.a.transvertPositionFromNode2Target(o, o.viewPage),
                                                O = o.viewPage.outer_rect,
                                                P = window.APP.isWebMode() ? t.typoinfo.viewOffset.x : 0,
                                                k = {
                                                    x: j(T - o.range.pos, o.glyphGroupInfos) + I.x + O.left + P,
                                                    y: I.y + o.rect.size.height + O.top
                                                };
                                            a.pos2layoutpage = k, a.color = h, a.username = p, a.isInCoopSel = !a.isFuzzyHit, a.isFuzzyHit || (a.type === _.a.SHAPE ? a.type = _.a.COOPER_SELECTION_SHAPE : a.type !== _.a.HYPERLINK && (a.type = _.a.COOPER_SELECTION))
                                        } catch (e) {
                                            console.error("Hover Hit Error:", e)
                                        }
                                    }
                                }
                            } else a.type = a.type || _.a.TEXT
                        }
                    }]), e
                }(),
                V = i("8760"),
                K = i("2387"),
                X = i("fcbc"),
                Y = i("584f"),
                Z = i("5a55"),
                q = i("e157"),
                Q = i("4e76"),
                J = i("96a5"),
                $ = i("018a"),
                ee = i("a431"),
                te = i("1f84"),
                ie = function() {
                    function e() {
                        l()(this, e)
                    }
                    return u()(e, null, [{
                        key: "hit",
                        value: function(t, i, a, n) {
                            n && n.line && n.line.auto_num && [e.hitTaskList, e.hitNumList].some((function(e) {
                                return e(t, i, a, n)
                            }))
                        }
                    }, {
                        key: "hitTaskList",
                        value: function(e, t, i, a) {
                            if (a && a.line && a.line.auto_num) {
                                for (var n = a.innerPos, o = a.line, s = o.auto_num, r = o.rect, l = o.baseline, c = o.parent, u = o.sublines, p = o.papx || u && u[0].papx, h = c; h && !(h instanceof J.e);) h = h.parent;
                                var d = h.textflow.isTransposeCoor,
                                    g = Object(ee.a)(p, d),
                                    f = s.line.rect,
                                    m = q.a.getImageSize(),
                                    v = o.auto_num_pos.x,
                                    b = void 0;
                                switch (g) {
                                    case $.d:
                                        b = l - 1;
                                        break;
                                    case $.c:
                                        b = l - m.height / 2 - 1;
                                        break;
                                    case $.b:
                                        b = l - m.height - 1;
                                        break;
                                    default:
                                        b = l - m.height
                                }
                                var y = {};
                                return y.right = v + f.size.width, y.left = v, y.top = f.top + r.top + b, y.bottom = y.top + m.height, !!(Q.a.pointInRect(n, y) && (a.autoNumListInfo = s.getAutoNumListInfo(), a.autoNumListInfo && a.autoNumListInfo.isTaskList)) && (a.type = _.a.TASK_LIST, !0)
                            }
                        }
                    }, {
                        key: "hitNumList",
                        value: function(e, t, i, a) {
                            if (a && a.line && a.line.auto_num) {
                                if (e.formatContentController && e.formatContentController.isRestrictEditMode) return !1;
                                var n = a.innerPos,
                                    o = a.line,
                                    s = o.auto_num,
                                    r = o.rect,
                                    l = o.sublines,
                                    c = o.papx || l && l[0].papx,
                                    u = s.line.rect,
                                    p = o.auto_num_pos.x,
                                    h = u.size.width,
                                    d = r.height,
                                    g = {
                                        left: p,
                                        right: p + h,
                                        top: Math.max(u.top + r.top, .001),
                                        bottom: u.top + r.top + d
                                    };
                                if (Q.a.pointInRect(n, g) && (a.autoNumListInfo = s.getAutoNumListInfo(), a.autoNumListInfo && a.autoNumListInfo.isNumbering)) {
                                    var f = c.getPropVal("bidi"),
                                        m = o instanceof O.a ? o.parent.parent : o.parent,
                                        v = e.isPCMode() ? te.a.add(S.a.getPosition2view(m), o.viewPage.viewOffset) : S.a.getPosition2viewForMobile(m),
                                        b = p + v.x,
                                        y = r.top + v.y;
                                    return Object.assign(a.autoNumListInfo, {
                                        uniqueId: s.uniqueId,
                                        isBidi: f,
                                        text: s.text,
                                        formatOpType: e.editor.getAutoNumFormatOpByPos(a.position, !0),
                                        rect: {
                                            left: b,
                                            right: b + h,
                                            top: y,
                                            bottom: y + d
                                        },
                                        menuOffset: {
                                            left: u.right,
                                            top: u.bottom
                                        }
                                    }), a.type = _.a.NUM_LIST, !0
                                }
                                return !1
                            }
                        }
                    }]), e
                }(),
                ae = i("70e1"),
                ne = function() {
                    function e() {
                        l()(this, e)
                    }
                    return u()(e, null, [{
                        key: "hit",
                        value: function(e, t, i, a, n) {
                            if (n) {
                                var o = void 0;
                                n.touches && n.touches.length ? o = n.touches[0] : n.changedTouches && n.changedTouches.length ? o = n.changedTouches[0] : isNaN(n.pageX) || isNaN(n.pageY) || (o = {
                                    pageX: n.pageX,
                                    pageY: n.pageY
                                });
                                var s = e.workspace.element.cacheDOMAttr,
                                    r = s.clientWidth,
                                    l = s.clientHeight,
                                    c = s.rect.y;
                                (o.pageX >= r || o.pageY - c >= l) && (a.type = _.a.SCROLLBAR)
                            }
                        }
                    }]), e
                }(),
                oe = i("a07e"),
                se = i.n(oe),
                re = function() {
                    function e() {
                        l()(this, e)
                    }
                    return u()(e, null, [{
                        key: "hit",
                        value: function(e, t, i, a) {
                            if (a) {
                                var n = a.glyphGroupInfo;
                                if (!n) return;
                                var o = n.chpx,
                                    s = n.beginOffset + a.line.range.pos;
                                if (a.isHitOnBox) {
                                    a.type = _.a.TICKCHAR, a.tickCharInfo = {}, a.tickCharInfo.isInTickChar = !0, a.tickCharInfo.gcp = s;
                                    var r = void 0;
                                    if (a.isTickCharSymbol) r = o && o.getPropVal("symbol_char"), a.tickCharInfo.isTextSymbol = !0;
                                    else r = t.doc.textStream.getText(s, 1).charCodeAt(0), a.tickCharInfo.isTextSymbol = !1;
                                    a.tickCharInfo.uCode = r
                                }
                            }
                        }
                    }]), e
                }();
            re.tickCharTypeMap = (G = {}, se()(G, "£", _.a.TICKCHAR_TICK), se()(G, "R", _.a.TICKCHAR_UNTICK), G);
            var le = re,
                ce = i("1f88"),
                ue = i("b5e8"),
                pe = function() {
                    function e() {
                        l()(this, e)
                    }
                    return u()(e, null, [{
                        key: "hit",
                        value: function(e, t, i, a, n) {
                            a.pos = i, void 0 === a.type && (a.type = C.b.TEXT), t.selection.selContext.isInComment() || (ie.hit(e, t, i, a), F.hit(e, t, i, a), K.a.hit(e, t, i, a), X.a.hit(e, t, i, a), V.a.hit(e, t, i, a), z.hit(e, t, i, a), y.isPad && ae.a.hit(e, t, i, a, n), ne.hit(e, t, i, a, n), le.hit(e, t, i, a, n))
                        }
                    }, {
                        key: "hitHeaderFooterInfo",
                        value: function(e, t) {
                            if (window.APP.isWebMode()) return !1;
                            for (var i = 0, a = null; i < t.typoinfo.pageCount; ++i) {
                                var n = t.typoinfo.getLayoutPageCache(i, ue.b.CHECK);
                                if (n && (a = Y.a.hit(e, n)).where !== Z.a.None) break
                            }
                            if (!a) return !1;
                            var o = a,
                                s = o.where,
                                r = o.layout;
                            return s !== Z.a.None && {
                                isInFooter: s === Z.a.Hit_On_Footer,
                                layout: r,
                                layoutIndex: i
                            }
                        }
                    }, {
                        key: "hitInSpecific",
                        value: function(e) {
                            var t = e.type,
                                i = e.app,
                                a = e.data,
                                n = e.pos,
                                o = e.hitResult;
                            e.event;
                            switch (t) {
                                case ce.a.CONTENT_CONTROLS:
                                    K.a.hit(i, a, n, o);
                                    break;
                                case ce.a.TABLE:
                                    F.hit(i, a, n, o);
                                    break;
                                case ce.a.NUM_LIST:
                                    ie.hitNumList(i, a, n, o)
                            }
                            return o
                        }
                    }]), e
                }(),
                he = i("2ad6"),
                de = i("4322"),
                ge = i("0f09"),
                fe = i("b16d"),
                me = i("45e0"),
                ve = i("bb4a"),
                be = i("ec1f"),
                ye = i("2937"),
                Ce = i("2184");

            function _e(e, t, i) {
                return e.pos >= i || e.len && e.pos + e.len === t || e.pos + e.len < t
            }

            function Ee(e, t, i, a, o) {
                var r = o.ranges,
                    l = o.cellSelected,
                    c = o.columnSelected,
                    u = t.wholeTableLines,
                    p = t.currentPageIndex,
                    h = t.currentTextPage,
                    d = u[0].tablecells.map((function(e) {
                        return e.rect
                    })),
                    g = a.map((function(e) {
                        return n()({}, e, {
                            isActive: !1
                        })
                    })),
                    f = window.APP.isWebMode(),
                    m = [].concat(s()(r)).sort((function(e, t) {
                        return e.pos - t.pos
                    })),
                    v = we(m, {
                        wholeTableLines: u,
                        currentPageIndex: p,
                        currentTextPage: h
                    }, {
                        isColumn: !0,
                        isRow: !0
                    }, {
                        updatedRowRects: i.map((function(e) {
                            return n()({}, e, {
                                isActive: !1
                            })
                        })),
                        columnSelected: c
                    }),
                    b = v.colSelectedIndex,
                    y = v.activeTableAreaRect,
                    C = v.updatedRowRects;
                d.forEach((function(e, t) {
                    g[t].isActive = c ? b.includes(t) : !(y.left >= Math.floor(e.right) || y.right <= Math.floor(e.left))
                }));
                var _ = {
                    rowRects: C,
                    columnRects: g.sort((function(e, t) {
                        return e.left - t.left
                    }))
                };
                if (l) {
                    var E = t.currentPageTableRect,
                        w = E.left,
                        T = E.top,
                        S = e.config.zoom,
                        I = e.getZoomDiff() - (f ? e.horizontalCenterOffset : 0);
                    y.left = (y.left + w) * S + I, y.right = (y.right + w) * S + I, y.top = (y.top + T) * S, y.bottom = (y.bottom + T) * S, _.activeTableAreaRect = y
                }
                return _
            }
            var we = function(e, t, i) {
                    var a = i.isColumn,
                        n = i.isRow,
                        o = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : {},
                        s = o.updatedRowRects,
                        r = o.columnSelected,
                        l = t.wholeTableLines,
                        c = t.currentPageIndex,
                        u = t.currentTextPage,
                        p = window.APP.isWebMode(),
                        h = [],
                        d = [],
                        g = {
                            left: Number.MAX_SAFE_INTEGER,
                            right: Number.MIN_SAFE_INTEGER,
                            top: Number.MAX_SAFE_INTEGER,
                            bottom: Number.MIN_SAFE_INTEGER
                        };
                    if (e || (e = window.APP.data.selection.getNormalRanges()), a || n) {
                        var f = l[0].tablecells;
                        e.forEach((function(t) {
                            a && f.forEach((function(e, i) {
                                var a = e.cell_page && e.cell_page.range;
                                a && !_e(t, a.pos, a.pos + a.len) && -1 === h.indexOf(i) && h.push(i)
                            })), n && e.forEach((function(t, i) {
                                var a = -1,
                                    n = void 0,
                                    o = 0;
                                l.forEach((function(l) {
                                    var h = _e(t, l.range.begin, l.range.end),
                                        f = !p && (c !== l.viewPage.layout_index || u !== l.parent),
                                        m = l.tablecells,
                                        v = w()(m, 1)[0];
                                    if (-1 !== a && v.merge_type && v.merge_type !== T.e.FIRST || f || a++, f || h || -1 === d.indexOf(a) && d.push(a), s) {
                                        if (i === e.length - 1) {
                                            var b = m.find((function(e) {
                                                return e.range && e.range.pos === t.pos
                                            }));
                                            !n && b && b.merge_type === T.e.FIRST && (n = b)
                                        }
                                        if (!f) {
                                            var y = n && (n.merge_type === T.e.MIDDLE || n.merge_type === T.e.LAST);
                                            h && !y || (n && (n = n.nextMergedCell), g.top = Math.min(g.top, o), g.bottom = Math.max(g.bottom, o + l.rect.height), s[a] && (s[a].isActive = r || d.includes(a))), o += l.rect.height
                                        }
                                        if (h) return;
                                        m.forEach((function(e) {
                                            var i = e.range;
                                            i && !_e(t, i.pos, i.pos + i.len) && (g.left = Math.min(Math.floor(e.rect.left), g.left), g.right = Math.max(Math.floor(e.rect.right), g.right))
                                        }))
                                    }
                                }))
                            }))
                        }))
                    }
                    return h = h.sort((function(e, t) {
                        return e - t
                    })), d = d.sort((function(e, t) {
                        return e - t
                    })), {
                        colSelectedIndex: h,
                        activeTableAreaRect: g,
                        updatedRowRects: s,
                        selectedIndex: a ? h : d
                    }
                },
                Te = function(e) {
                    for (var t = e.rect.left, i = e.rect.right, a = e.parent, n = a.parent.lines, o = e, s = n.indexOf(a) + 1, r = n.length; s < r; ++s) {
                        var l = n[s];
                        if (!(l instanceof P.a)) break;
                        for (var c = l.tablecells, u = !1, p = 0, h = c.length; p < h; ++p) {
                            var d = c[p];
                            if (!(d.rect.right <= t || d.rect.left >= i) && (d.merge_type && d.merge_type !== T.e.NONE)) {
                                d.merge_type === T.e.LAST && (u = !0), o = d;
                                break
                            }
                        }
                        if (u) break
                    }
                    return o
                },
                Se = function(e, t) {
                    var i = e.rect,
                        a = i.top,
                        n = i.left,
                        o = i.height,
                        s = e.rect.width;
                    a += t.rect.top;
                    var r = e.merge_type;
                    if (r !== T.e.NONE) {
                        var l = r === T.e.FIRST ? e : Object(ye.g)(n, t),
                            c = r === T.e.LAST ? e : Te(e);
                        if (l && l.parent && l.parent.rect && (a = l.parent.rect.top), c && c.parent) {
                            var u = c.parent;
                            u.rect && (o = u.rect.bottom - a)
                        }
                    }
                    return {
                        top: a,
                        left: n += t.rect.left,
                        width: s,
                        height: o
                    }
                },
                Ie = function(e, t) {
                    var i = !(arguments.length > 2 && void 0 !== arguments[2]) || arguments[2],
                        a = t.wholeTableLines,
                        n = t.currentPageIndex,
                        o = t.currentTextPage,
                        s = window.APP.isWebMode(),
                        r = null;
                    return a.some((function(t) {
                        var a = _e(e, t.range.begin, t.range.end),
                            l = !s && (n !== t.viewPage.layout_index || o !== t.parent);
                        if (!(i && l || a)) return r = t, !0
                    })), r
                },
                Oe = function(e, t) {
                    var i = t > e,
                        a = i ? [e, t] : [t, e],
                        n = w()(a, 2),
                        o = n[0],
                        s = n[1],
                        r = Array.from(new Array(s + 1).keys()).slice(o);
                    return i ? r : r.reverse()
                },
                Pe = function(e, t) {
                    var i = e.idxs,
                        a = void 0 === i ? [] : i,
                        n = e.rows,
                        o = void 0 === n ? [] : n,
                        s = e.inTable,
                        r = void 0 !== s && s,
                        l = e.cells;
                    if (!r || a.length * o.length == 0) return !1;
                    var c = !0,
                        u = [];
                    return a.some((function(e, i) {
                        var n = {
                                pos: l[i][0].begin,
                                len: l[i][0].end - l[i][0].begin
                            },
                            o = Ie(n, t, !1);
                        if (o) {
                            for (var s = void 0, r = void 0, p = {
                                    left: 0,
                                    right: 0
                                }, h = o.tablecells, d = u[u.length - 1], g = 0; g < e.length; g++) {
                                var f = h[e[g]];
                                if (f) {
                                    var m = Se(f, o),
                                        v = m.top,
                                        b = m.left,
                                        y = m.width,
                                        C = v + m.height;
                                    if (0 === g && (p.left = b), g === e.length - 1 && (p.right = b + y), 0 === i) {
                                        if (s && Math.abs(s - v) > 1) {
                                            c = !1;
                                            break
                                        }
                                        s = v
                                    }
                                    if (i === a.length - 1) {
                                        if (r && Math.abs(r - C) > 1) {
                                            c = !1;
                                            break
                                        }
                                        r = C
                                    }
                                }
                            }
                            if (!c) return !0;
                            if (u.length > 0) {
                                var _ = d.left,
                                    E = d.right,
                                    w = p.left,
                                    T = p.right,
                                    S = Math.abs(_ - w),
                                    I = Math.abs(E - T);
                                if (S > 1 || I > 1) return c = !1, !0
                            }
                            u.push(p)
                        }
                    })), c
                },
                ke = function(e) {
                    return Math.round(100 * (e + Number.EPSILON)) / 100
                },
                Ae = function(e, t) {
                    var i = e.rows,
                        a = void 0 === i ? [] : i,
                        n = e.inTable,
                        o = e.idxs,
                        s = e.cells;
                    if (!n || a.length * o.length == 0) return null;
                    for (var r = void 0, l = !0, c = 0; c < o.length; c++) {
                        var u = {
                                pos: s[c][0].begin,
                                len: s[c][0].end - s[c][0].begin
                            },
                            p = Ie(u, t, !1),
                            h = a[c].table_row;
                        if (p) {
                            var d = p.rowHeight,
                                g = void 0,
                                f = void 0;
                            if (d) {
                                var m = d.rowHeight;
                                g = m && Object(M.i)(m)
                            } else {
                                for (var v = p.tablecells, b = h.tableCells, y = 0; y < v.length; y++) {
                                    var C = v[y],
                                        _ = b[y],
                                        E = _.border,
                                        w = _.rowStyle,
                                        T = _.topBorderWidth,
                                        S = void 0 === T ? 0 : T,
                                        I = E && E.top || w && w.top || {
                                            lineWidth: S
                                        },
                                        O = C.rect.height - Object(M.j)(I.lineWidth);
                                    (0 == y || O < f) && (f = O)
                                }
                                var P = p.maxTopMargin || 0,
                                    k = p.maxBottomMargin || 0;
                                g = Object(M.e)(f - P - k)
                            }
                            if (l) r = g, l = !1;
                            else if (Math.abs(r - g) > .06) {
                                r = null;
                                break
                            }
                        }
                    }
                    return (r = r && ke(r)) && Math.max(r, 1)
                },
                Ne = function(e) {
                    var t = void 0,
                        i = e.idxs,
                        a = void 0 === i ? [] : i,
                        n = e.rows,
                        o = void 0 === n ? [] : n,
                        s = e.inTable;
                    if (!(void 0 !== s && s) || a.length * o.length == 0) return null;
                    for (var r = 0; r < o.length; r++) {
                        for (var l = (o[r] || {}).table_row || {}, c = l.tableCells, u = l.rgdxa, p = a[r], h = 0; h < p.length; h++) {
                            var d = (c[p[h]] || {}).width,
                                g = void 0;
                            if (d.type == Ce.d.WidthType_PCT) {
                                var f = u[p[h] + 1] - u[p[h]];
                                g = f && f > 0 ? f : 0
                            } else g = d.width || 0;
                            var m = g && Object(M.i)(g);
                            if (0 === r && 0 === h) t = m;
                            else {
                                if (!t || !m || Math.abs(t - m) > .14) {
                                    t = null;
                                    break
                                }
                                r === o.length - 1 && h === p.length - 1 && (t = m)
                            }
                        }
                        if (null === t) break
                    }
                    return t && ke(t)
                },
                Re = i("058c"),
                Me = i("2e8d"),
                Le = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        return n._onMouseUpOutside = n._onMouseUpOutside.bind(n), n
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "initConfig",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "initConfig", this).call(this), this.config = n()({}, this.config, {
                                hasContextMenu: !0
                            })
                        }
                    }, {
                        key: "resetState",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "resetState", this).call(this), this.selection.clearCache(), this.workspace.scrollerHelper && this.workspace.scrollerHelper.clear()
                        }
                    }, {
                        key: "_calcContextState",
                        value: function(e, t, i, a) {
                            var o = t.rect,
                                s = t.columnLineIndex,
                                r = t.interactPosition,
                                l = t.rowIndex,
                                c = t.tOffsetXRange,
                                u = t.tcOffsetXRange,
                                p = t.validTCOffsetXList,
                                h = t.trOffsetYRange,
                                d = t.table,
                                g = t.tableRange,
                                f = o.tableRect,
                                m = o.cellRect,
                                v = o.rowRect,
                                b = o.columnRects,
                                y = o.rowRects,
                                C = this.workspace.config.zoom,
                                _ = {
                                    width: this.data.typoinfo.width,
                                    height: this.data.typoinfo.height * this.workspace.config.zoom
                                },
                                E = {
                                    left: f.left,
                                    top: f.top,
                                    width: f.size.width,
                                    height: f.size.height
                                },
                                w = this.app.isWebMode() ? {
                                    top: 0,
                                    bottom: _.height,
                                    left: 0,
                                    right: this.data.typoinfo.width * C
                                } : o.outerRect,
                                T = this.selection.getNormalRange(),
                                S = g && T.pos >= g.begin && T.pos + T.len <= g.end;
                            this.state = n()({}, this.state, {
                                type: e,
                                table: d,
                                hotSpot: a,
                                columnLineIndex: s,
                                rowIndex: l,
                                rowRect: v,
                                outerRect: _,
                                layoutRect: w,
                                cellRect: m,
                                tableRect: f,
                                operationBoxPos: E,
                                columnRects: b,
                                rowRects: y,
                                tOffsetXRange: c,
                                tcOffsetXRange: u,
                                trOffsetYRange: h,
                                validTCOffsetXList: p,
                                position: isNaN(r) ? i : r,
                                size: f.size,
                                isSelInTable: S
                            })
                        }
                    }, {
                        key: "beginResizing",
                        value: function(e) {
                            var t = e.hitResult,
                                i = e.detail;
                            this.state.uilState = ge.a.BLOCK, this.state.isResizing = !0, this.manager.startOperation("resizeTable");
                            var a, o, s, r = void 0,
                                l = void 0,
                                c = void 0,
                                u = void 0;
                            if (t) r = t.type, l = t.tableInfos, c = t.position, u = t.hotSpot;
                            else {
                                if (!i) return;
                                if (i.type === I.j.COLUMN) r = _.a.TABLE_COLUMN_RESIZE;
                                else {
                                    if (i.type !== I.j.ROW) return void console.error("expected resizeType: " + i.resizeType);
                                    r = _.a.TABLE_ROW_RESIZE
                                }
                                var p = (a = this.data.selection, o = a.begin, s = a.end || o, o.position <= s.position ? o.pos.line : s.pos.line);
                                l = x(this.app.data, p, r), c = p.range.begin, u = l.hotSpot
                            }
                            this._calcContextState(r, l, c, u);
                            var h = void 0,
                                d = void 0,
                                g = void 0,
                                f = void 0,
                                m = this.state,
                                v = m.tableRect,
                                b = m.rowRect,
                                y = m.operationBoxPos,
                                C = m.rowRects,
                                E = m.columnRects,
                                w = m.table,
                                T = m.isSelInTable,
                                S = m.tOffsetXRange,
                                O = m.tcOffsetXRange,
                                P = m.trOffsetYRange,
                                k = m.validTCOffsetXList,
                                A = m.outerRect,
                                N = m.layoutRect,
                                R = m.size,
                                M = this.app.isWebMode() ? this.workspace.config.zoom : 1,
                                L = u.key;
                            switch (r) {
                                case _.a.TABLE_COLUMN_RESIZE:
                                    this.state.resizeType = d = I.j.COLUMN, h = {
                                        left: u[L] || u.left,
                                        top: v.top
                                    }, g = R.height, f = (N.bottom - N.top) / M, this.workspace.toggleContainerPointerStyle(be.b.col_resize);
                                    break;
                                case _.a.TABLE_ROW_RESIZE:
                                    this.state.resizeType = d = I.j.ROW, h = {
                                        left: b.left,
                                        top: u[L]
                                    }, g = b.right - b.left, f = (N.right - N.left) / M, this.workspace.toggleContainerPointerStyle(be.b.row_resize)
                            }
                            var D = this.selection.selInfo.getSelectionInfo() || {},
                                H = D.columnSelected,
                                B = void 0 !== H && H,
                                F = D.rowSelected,
                                U = void 0 !== F && F,
                                W = D.tableSelected,
                                j = void 0 !== W && W,
                                G = D.wholeCellSelected,
                                z = void 0 !== G && G,
                                V = {
                                    ranges: this.selection.getNormalRanges(),
                                    rowSelected: U,
                                    columnSelected: B,
                                    tableSelected: j,
                                    cellSelected: z || U || B
                                },
                                K = Ee(this.workspace, w, C, E, V);
                            this.workspace.tableFloatMenus.update(n()({}, K, {
                                isSelInTable: T,
                                operationBoxPos: y,
                                outerRect: A,
                                size: R,
                                tOffsetXRange: S,
                                tcOffsetXRange: O,
                                trOffsetYRange: P,
                                validTCOffsetXList: k,
                                isResizeLine: !0,
                                showOperationBox: !0,
                                highlightState: {
                                    showResizeHighlight: !1,
                                    resizeHighlightPos: h,
                                    resizeHighlightType: d,
                                    resizeHighlightLength: g,
                                    positionHighlightLength: f
                                },
                                selContext: V
                            }), !0)
                        }
                    }, {
                        key: "endResizing",
                        value: function(e, t) {
                            var i = this;
                            this.state.isResizing = !1, this.manager.finishOperation("resizeTable");
                            var a = e.offsetX,
                                n = e.offsetY,
                                o = !1;
                            switch (this.state.resizeType) {
                                case I.j.COLUMN:
                                    if (a) {
                                        var s = this.state,
                                            r = s.position,
                                            l = s.columnLineIndex,
                                            c = s.rowIndex;
                                        this.manager.editHandler.adjustColumn(r, c, l, a, (function() {
                                            i.showFloatMenu()
                                        })), o = !0
                                    }
                                    this.workspace.tableFloatMenus.update({
                                        isResizeLine: !1
                                    });
                                    break;
                                case I.j.ROW:
                                    var u = this.state.rowRect || this.state.cellRect;
                                    if (n) {
                                        var p = u.bottom - u.top + n;
                                        this.manager.editHandler.adjustRow(this.state.position, p, (function() {
                                            i.showFloatMenu()
                                        })), o = !0
                                    }
                                    this.workspace.tableFloatMenus.update({
                                        isResizeLine: !1
                                    })
                            }
                            o && !this.app.appApi.usingSoftKeyboard() && setTimeout((function() {
                                i.workspace.focusWithoutScroll()
                            }), 100)
                        }
                    }, {
                        key: "_getFirstTableLine",
                        value: function(e) {
                            var t = e,
                                i = e.parent,
                                a = i.lines,
                                n = void 0,
                                o = void 0;
                            if (this.isWebTypoMode) return a[a.length - 1];
                            var s = a.indexOf(e);
                            if (~s) {
                                for (var r = s - 1; r >= 0; r--) {
                                    if (a[r].layoutType !== A.c.TableLine) {
                                        if (r > 0) return t;
                                        break
                                    }
                                    t = a[r]
                                }
                                if (e.host.layoutType === A.c.SnippetScene) {
                                    var l = i;
                                    do {
                                        (l = l.prev) && l.lines && (t = l.lines[0])
                                    } while (l)
                                } else if (o = (n = i.parent).parent && n.parent.layout_pages)
                                    for (var c = o.indexOf(n) - 1; c >= 0; c--)
                                        for (var u = o[c].mainpages, p = u.length - 1; p >= 0; p--) {
                                            var h = u[p];
                                            if (h)
                                                for (var d = h.lines, g = d.length - 1; g >= 0 && d[g].layoutType === A.c.TableLine; g--) t = d[g]
                                        }
                            }
                            return t
                        }
                    }, {
                        key: "_collectRestLayout",
                        value: function(e, t) {
                            var i = e.parent.layout_pages,
                                a = i.indexOf(e);
                            if (-1 !== a)
                                for (var n = a + 1; n < i.length; ++n)
                                    for (var o = i[n].mainpages, s = 0; s < o.length; ++s)
                                        for (var r = o[s].lines, l = 0; l < r.length; ++l) {
                                            if (r[l].layoutType !== A.c.TableLine) return;
                                            t.push(r[l])
                                        }
                        }
                    }, {
                        key: "_collectBrokenCell",
                        value: function(e) {
                            for (var t = e[e.length - 1], i = t.range.pos + t.range.len, a = this.data.doc.textStream.getPapxTbl(), n = a.findNodeContainPos(i - 1).prop.getPropVal("nest_level"), o = W.b.locate(this.data, i, !1, this.data.typoinfo).line; o && (o.layoutType !== A.c.TableLinet || a.findNodeContainPos(o.range.pos + o.range.len - 1).prop.getPropVal("nest_level") !== n);) o = o.parent;
                            var s = o;
                            if (s) {
                                e.push(s);
                                var r = !1,
                                    l = s.parent,
                                    c = l.lines,
                                    u = c.indexOf(s);
                                if (-1 !== u)
                                    for (var p = u + 1; p < c.length; ++p) {
                                        if (c[p].layoutType !== A.c.TableLine) {
                                            r = !0;
                                            break
                                        }
                                        e.push(c[p])
                                    }!r && l.parent.isBrokenAfter && this._collectBrokenCell(e)
                            }
                        }
                    }, {
                        key: "_collectCellInTextFrame",
                        value: function(e, t) {
                            var i = e.next;
                            if (i)
                                for (var a = i.lines, n = 0; n < a.length; ++n) a[n].layoutType === A.c.TableLine && t.push(a[n])
                        }
                    }, {
                        key: "_collectTableLines",
                        value: function(e, t, i) {
                            var a = [],
                                n = t.lines;
                            if (this.isWebTypoMode) return n;
                            var o = n.indexOf(e);
                            if (-1 === o) return a;
                            a.push(e);
                            for (var s = o + 1; s < n.length; ++s) {
                                if (n[s].layoutType !== A.c.TableLine) return a;
                                a.push(n[s])
                            }
                            var r = t.parent;
                            return r.layoutType === A.c.LayoutPage && i === N.MainText ? this._collectRestLayout(r, a) : r.layoutType === A.c.Cell && r.parent.isBrokenAfter ? this._collectBrokenCell(a) : r.layoutType == A.c.SnippetScene && this._collectCellInTextFrame(t, a), a
                        }
                    }, {
                        key: "_collectCells",
                        value: function(e, t, i, a, n, o) {
                            var s = arguments.length > 6 && void 0 !== arguments[6] ? arguments[6] : .5;
                            e.forEach((function(e) {
                                n.push([]), o.push([]);
                                for (var r = void 0, l = void 0, c = 0; c < e.tablecells.length; ++c) {
                                    var u = e.tablecells[c];
                                    if (u.rect.right > t + s && u.rect.left < i - s) {
                                        var p = u.range;
                                        p && (void 0 === r ? (r = p.pos, l = p.pos + p.len) : l = p.pos + p.len, n[n.length - 1].push({
                                            begin: p.pos,
                                            end: l
                                        }), o[o.length - 1].push(c))
                                    } else if (u.rect.left > i - s) break
                                }
                                void 0 !== r && void 0 !== l && a.push({
                                    begin: r,
                                    end: l,
                                    bSelAllCell: !1
                                })
                            }))
                        }
                    }, {
                        key: "_trace2Top",
                        value: function(e) {
                            for (var t = e.getScenePath(), i = void 0, a = 0; a < t.length; ++a)
                                if (A.c.Cell === t[a].layoutType) {
                                    i = a;
                                    break
                                } return t[i]
                        }
                    }, {
                        key: "_getCollectComparator",
                        value: function(e, t) {
                            var i = this,
                                a = e,
                                n = t,
                                o = {
                                    top: Number.MAX_SAFE_INTEGER,
                                    bottom: Number.MIN_SAFE_INTEGER
                                };
                            return function(e, t) {
                                if (e) {
                                    var s = e.viewPage.outer_rect,
                                        r = i.isWebTypoMode ? S.a.transvertPositionFromNode2Target(e, e.viewPage) : S.a.getPosition2view(e),
                                        l = e.rect.height,
                                        c = r.y + s.top,
                                        u = c + l;
                                    o.top = Math.min(o.top, c), o.bottom = Math.max(o.bottom, u)
                                } else a = t === ue.a.BACKWARD ? o.top : a, n = t === ue.a.FORWARD ? o.bottom : n;
                                return a < o.top ? ue.a.BACKWARD : n > o.bottom ? ue.a.FORWARD : ue.a.STOP
                            }
                        }
                    }, {
                        key: "_getCollectOperator",
                        value: function(e) {
                            var t = arguments.length > 1 && void 0 !== arguments[1] && arguments[1];
                            return function(i) {
                                if (!t || i.layoutType === A.c.TableLine) {
                                    var a = i.range;
                                    e.begin = Math.min(e.begin, a.begin), e.end = Math.max(e.end, a.end)
                                }
                            }
                        }
                    }, {
                        key: "_getRowsRange",
                        value: function(e) {
                            var t = this.state.cachedSelInfo.beginY,
                                i = this.state.cachedSelInfo.beginLine,
                                a = e.pos.y,
                                n = t >= a ? [a, t] : [t, a],
                                o = w()(n, 2);
                            t = o[0], a = o[1];
                            var s = e.line;
                            s = this.getTopLevelTableLine(s);
                            var r = {
                                    begin: Number.MAX_SAFE_INTEGER,
                                    end: Number.MIN_SAFE_INTEGER
                                },
                                l = this._getCollectComparator(t, a),
                                c = this._getCollectOperator(r, !0);
                            return s.isSubLine && (s = s.parent), Object(ue.c)(s, l, c), t > a ? (r.end = i.range.end, r.begin > i.range.begin && (r.begin = i.range.begin)) : (r.begin = i.range.begin, r.end < i.range.end && (r.end = i.range.end)), {
                                pos: r.begin,
                                len: r.end - r.begin
                            }
                        }
                    }, {
                        key: "selectColumn",
                        value: function(e) {
                            this.state.uilState = ge.a.BLOCK;
                            var t = e.tableInfos.rect.cellRect,
                                i = this._trace2Top(e.line.parent.parent).parent,
                                a = Object(k.a)(this.data.doc, e.position, e.position, 1).ranges;
                            this.data.selection.setRanges(a, {
                                isSend: !0,
                                applyFormat: !0
                            }), this.state.selectMode = I.q.COLUMN, this.state.isInFooter = e.isInFooter, this.state.cachedSelInfo = n()({}, this.state.cachedSelInfo, {
                                beginPosition: e.position,
                                beginLine: i,
                                beginX: e.pos.x,
                                beginY: e.pos.y,
                                rect: t
                            })
                        }
                    }, {
                        key: "selectColumns",
                        value: function(e) {
                            if (e.isInTable) {
                                var t = e.tableInfos.rect.cellRect,
                                    i = this.state.cachedSelInfo,
                                    a = i.rect,
                                    o = i.beginPosition,
                                    s = e.pos.x;
                                if (!(a && a.left <= s && a.right >= s)) {
                                    var r = Object(k.a)(this.data.doc, o, e.position).ranges;
                                    r && this.data.selection.setRanges(r, {
                                        isSend: !0,
                                        applyFormat: !0,
                                        preventScroll: !0,
                                        isClick: !0
                                    }), this.state.cachedSelInfo = n()({}, this.state.cachedSelInfo, {
                                        isTableSelLocked: !1,
                                        rect: t
                                    })
                                }
                            }
                        }
                    }, {
                        key: "selectRow",
                        value: function(e) {
                            this.state.uilState = ge.a.BLOCK;
                            var t = e.tableInfos.rect,
                                i = t.cellRect,
                                a = t.tableLineRect,
                                o = this._trace2Top(e.line.parent.parent),
                                s = o.parent,
                                r = s.range,
                                l = {};
                            l.begin = r.pos, l.end = l.begin + r.len, l.inTable = !0, l.rowSelected = !0, l.cellsSelected = !0, l.columnSelected = !1, l.rowCnt = 1, l.columnCnt = s.tablecells.length, l.leftRects = [];
                            var c = [],
                                u = [];
                            s.tablecells.forEach((function(e, t) {
                                var i = e.range;
                                i && (u.push(t), c.push(i ? {
                                    begin: i.pos,
                                    end: i.pos + i.len
                                } : {}))
                            }));
                            var p = this.data.doc.textStream.getPapxTbl().findNodeContainPos(l.end - 1).prop;
                            l.cells = [c], l.idxs = [u], l.rows = [p];
                            var h = {
                                left: i.left,
                                top: a.top,
                                width: o.rect.width,
                                height: o.rect.height
                            };
                            l.leftRects.push(h), this.data.selection.setPosition(l.begin, l.end, {
                                isSend: !0,
                                applyFormat: !0,
                                isClick: !0
                            }, l), this.state.selectMode = I.q.ROW, this.state.isInFooter = e.isInFooter, this.state.cachedSelInfo = n()({}, this.state.cachedSelInfo, {
                                rect: a,
                                beginY: e.pos.y,
                                beginLine: s
                            })
                        }
                    }, {
                        key: "getTopLevelTableLine",
                        value: function(e) {
                            for (var t = e.parent, i = []; t && t.layoutType !== A.c.LayoutPage && t.layoutType !== A.c.MobilePage;) i.push(t), t = t.parent;
                            for (var a = -1, n = 0; n < i.length; ++n) i[n].layoutType == A.c.TableLine && (a = n);
                            return -1 != a ? i[a] : e
                        }
                    }, {
                        key: "selectLines",
                        value: function(e) {
                            var t = this.state.cachedSelInfo.beginY,
                                i = this.state.cachedSelInfo,
                                a = i.rect,
                                o = i.beginLine,
                                s = e.pos.y;
                            if (!(a.top <= s && a.bottom >= s)) {
                                var r = s > t,
                                    l = r ? [t, s] : [s, t],
                                    c = w()(l, 2);
                                t = c[0], s = c[1];
                                var u = e.line,
                                    p = (u = this.getTopLevelTableLine(u)).viewPage.outer_rect,
                                    h = this.isWebTypoMode ? S.a.transvertPositionFromNode2Target(u, u.viewPage) : S.a.getPosition2view(u),
                                    d = {
                                        left: h.x + p.left,
                                        right: h.x + p.left + u.rect.width,
                                        top: h.y + p.top,
                                        bottom: h.y + p.top + u.rect.height,
                                        width: u.rect.width,
                                        height: u.rect.height
                                    },
                                    g = {
                                        begin: Number.MAX_SAFE_INTEGER,
                                        end: Number.MIN_SAFE_INTEGER
                                    },
                                    f = this._getCollectComparator(t, s),
                                    m = this._getCollectOperator(g);
                                u.isSubLine && (u = u.parent), Object(ue.c)(u, f, m), r ? g.begin = o.range.begin : g.end = o.range.end;
                                this.data.selection.setPosition(g.begin, g.end, {
                                    isSend: !0,
                                    applyFormat: !0,
                                    preventScroll: !0,
                                    isClick: !0
                                });
                                var v = this.selection.begin.position,
                                    b = this.selection.end.position - v;
                                this.state.cachedSelInfo = n()({}, this.state.cachedSelInfo, {
                                    rect: d,
                                    range: {
                                        pos: v,
                                        len: b
                                    }
                                })
                            }
                        }
                    }, {
                        key: "selectCell",
                        value: function(e) {
                            this.state.uilState = ge.a.BLOCK;
                            var t = e.position,
                                i = e.tableInfos.rect,
                                a = i.cellRect,
                                o = i.viewOffset,
                                s = this._trace2Top(e.line),
                                r = s.index,
                                l = this.data.doc.getDataLogic("final").specTable.getTapx(t, R.b.Include, 1);
                            if (l && l.prop) {
                                var c = l.cellDatas[r];
                                this.data.selection.setPosition(c.begin, c.end, {
                                    isSend: !0,
                                    applyFormat: !0,
                                    isClick: !0
                                }), this.data.selection.clearActiveCtrls();
                                var u = s.parent,
                                    p = e.pos.x,
                                    h = e.pos.y;
                                o && (p -= o.x, h -= o.y), this.state.selectMode = I.q.CELL, this.state.isInFooter = e.isInFooter, this.state.cachedSelInfo = n()({}, this.state.cachedSelInfo, {
                                    rect: a,
                                    beginX: p,
                                    beginY: h,
                                    beginLine: u
                                })
                            }
                        }
                    }, {
                        key: "selectCells",
                        value: function(e) {
                            var t = this;
                            if (e.isInTable) {
                                var i = e.tableInfos.rect,
                                    a = i.cellRect,
                                    o = i.tableLineRect,
                                    s = i.viewOffset,
                                    r = this.state.cachedSelInfo,
                                    l = r.beginX,
                                    c = r.beginY,
                                    u = this.state.cachedSelInfo.rect,
                                    p = e.pos.x,
                                    h = e.pos.y;
                                if (s && (p -= s.x, h -= s.y), !(u && u.top <= h && u.bottom >= h && u.left <= p && u.right >= p)) {
                                    var d = this._trace2Top(e.line.parent.parent).parent,
                                        g = l >= p ? [p, l] : [l, p],
                                        f = w()(g, 2);
                                    l = f[0], p = f[1];
                                    var m = c >= h ? [h, c] : [c, h],
                                        v = w()(m, 2);
                                    c = v[0], h = v[1];
                                    var b = this._getFirstTableLine(d),
                                        y = b.parent,
                                        C = this._collectTableLines(b, y, e.subDocType).filter((function(e) {
                                            var i = e.viewPage.outer_rect,
                                                a = t.isWebTypoMode ? S.a.transvertPositionFromNode2Target(e, e.viewPage) : S.a.getPosition2view(e),
                                                n = e.rect.height,
                                                o = a.y + i.top;
                                            return !(o + n <= c || o >= h)
                                        })),
                                        _ = [];
                                    this._collectCells(C, l - o.left, p - o.left, _, [], [], 0), _.length && this.data.selection.setRanges(_, {
                                        isSend: !0,
                                        applyFormat: !0,
                                        preventScroll: !0,
                                        isClick: !0
                                    }), this.state.cachedSelInfo = n()({}, this.state.cachedSelInfo, {
                                        isTableSelLocked: !1,
                                        rect: a
                                    })
                                }
                            }
                        }
                    }, {
                        key: "_hitOnSameTable",
                        value: function(e) {
                            var t = this.state.cachedSelInfo.selectedRowsRange;
                            return !t || e.position >= t.pos && e.position < t.pos + t.len && (this.state.cachedSelInfo.selectedRowsRange = null, !0)
                        }
                    }, {
                        key: "selectOutsideTable",
                        value: function(e) {
                            var t = this.state.cachedSelInfo,
                                i = t.rect,
                                a = t.selectedRowsRange,
                                n = e.position;
                            i && (this.state.cachedSelInfo.rect = null);
                            var o = this._getRowsRange(e);
                            a || (this.state.cachedSelInfo.selectedRowsRange = o);
                            var s = Math.min(n, o.pos),
                                r = Math.max(n, o.pos + o.len);
                            this.data.selection.setPosition(s, r, {
                                isSend: !0,
                                applyFormat: !0,
                                preventScroll: !0,
                                isClick: !0
                            })
                        }
                    }, {
                        key: "splitCells",
                        value: function() {
                            this.manager.editHandler.splitTableCells()
                        }
                    }, {
                        key: "handleColumnInsertLimited",
                        value: function() {
                            this.workspace.showToast("warn", _i18n("", "The column width is too small and the content cannot be added", "fl03kv"))
                        }
                    }, {
                        key: "handleScrollIntoView",
                        value: function(e) {
                            this.state.resizeType !== I.j.COLUMN && this.state.resizeType !== I.j.ROW || this.workspace.scrollerHelper && this.workspace.scrollerHelper.updateIfNeeded(e.event)
                        }
                    }, {
                        key: "doInRowSelectMode",
                        value: function(e) {
                            this.state.isInFooter ^ e.isInFooter || this.selectLines(e)
                        }
                    }, {
                        key: "doInColumnSelectMode",
                        value: function(e) {
                            this.state.isInFooter ^ e.isInFooter || (e.line.isInTable && this._hitOnSameTable(e) ? this.selectColumns(e) : this.selectOutsideTable(e))
                        }
                    }, {
                        key: "doInCellSelectMode",
                        value: function(e) {
                            this.state.isInFooter ^ e.isInFooter || (e.line.isInTable && this._hitOnSameTable(e) ? this.selectCells(e) : this.selectOutsideTable(e))
                        }
                    }, {
                        key: "_onMouseUpOutside",
                        value: function(e) {
                            this.workspace.container.contains(e.target) || this.onEnd(), document.removeEventListener("mouseup", this._onMouseUpOutside)
                        }
                    }, {
                        key: "_attachMouseUpListener",
                        value: function() {
                            document.addEventListener("mouseup", this._onMouseUpOutside)
                        }
                    }, {
                        key: "_onLeftButtonClick",
                        value: function(e) {
                            switch (e.type) {
                                case _.a.TABLE_COLUMN_RESIZE:
                                case _.a.TABLE_ROW_RESIZE:
                                    this.beginResizing({
                                        hitResult: e
                                    });
                                    break;
                                case _.a.TABLE_CELL_SELECT:
                                    this.selectCell(e), this.showFloatMenu();
                                    break;
                                case _.a.TABLE_COLUMN_SELECT:
                                    this.selectColumn(e), this.showFloatMenu();
                                    break;
                                case _.a.TABLE_ROW_SELECT:
                                    this.selectRow(e), this.showFloatMenu();
                                    break;
                                default:
                                    this.state.uilState = ge.a.DONE
                            }
                        }
                    }, {
                        key: "onStart",
                        value: function(e, t) {
                            var i = e.button;
                            if (this.isRestrictEditMode && !window.APP.formatContentController.checkIsInContentControl(t.position)) return this.state.uilState = ge.a.DONE;
                            switch (i) {
                                case de.b.LEFT:
                                    this._onLeftButtonClick(t)
                            }
                            this._attachMouseUpListener(), "touchstart" === e.type && e.preventDefault()
                        }
                    }, {
                        key: "onMove",
                        value: function(e, t) {
                            if (t) {
                                if (this.isRestrictEditMode && !window.APP.formatContentController.checkIsInContentControl(t.position)) return this.state.uilState = ge.a.DONE;
                                switch (this.state.selectMode) {
                                    case I.q.ROW:
                                        this.doInRowSelectMode(t);
                                        break;
                                    case I.q.COLUMN:
                                        this.doInColumnSelectMode(t), this.showFloatMenu();
                                        break;
                                    case I.q.CELL:
                                        this.doInCellSelectMode(t), this.showFloatMenu();
                                        break;
                                    case I.q.NONE:
                                    default:
                                        return
                                }
                                this.workspace.scrollerHelper && this.workspace.scrollerHelper.updateIfNeeded(e)
                            }
                        }
                    }, {
                        key: "onEnd",
                        value: function(e, t) {
                            var i = this;
                            this.state.selectMode !== I.q.NONE && (this.state.selectMode = I.q.NONE, this.resetState()), y.isPad || setTimeout((function() {
                                i.workspace.focusWithoutScroll()
                            }))
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            var i = e.event,
                                a = e.type;
                            if (t && this.isRestrictEditMode) {
                                if (!this.checkIsInContentControl(t.position)) return;
                                if (t.isInTable) {
                                    var n = t.tableInfos.tableRange,
                                        o = t.ctrlInfos[0],
                                        s = o.begin,
                                        r = o.end;
                                    if (s >= n.begin && r < n.end) return
                                }
                            }
                            switch (a) {
                                case he.a.START:
                                    this.onStart(i, t);
                                    break;
                                case he.a.MOVE:
                                    this.onMove(i, t);
                                    break;
                                case he.a.END:
                                    this.onEnd(i, t)
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onKeyboardEvent",
                        value: function(e, t) {
                            var i = e.type,
                                a = e.keyCode;
                            if ("keydown" === i) switch (a) {
                                case de.a.ESC:
                                    this.state.isResizing && (this.manager.finishOperation("resizeTable"), this.state.isResizing = !1, this.state.highlightState = n()({}, this.state.highlightState, {
                                        showResizeHighlight: !1
                                    }), this.workspace.tableFloatMenus.update({
                                        showOperationBox: !0,
                                        isResizeLine: !1,
                                        highlightState: this.state.highlightState
                                    })), this.state.uilState = ge.a.DONE;
                                    break;
                                case de.a.SPACE:
                                case de.a.PAGEUP:
                                case de.a.PAGEDOWN:
                                    this.state.isResizing && e.preventDefault()
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onCustomEvent",
                        value: function(e, t) {
                            var i = e.type,
                                a = e.detail;
                            if (t && this.isRestrictEditMode && !window.APP.formatContentController.checkIsInContentControl(t.position)) return this.state.uilState = ge.a.DONE;
                            switch (i) {
                                case ve.a.table.ON_TABLE_BEGIN_RESIZING:
                                    this.beginResizing({
                                        detail: a
                                    });
                                    break;
                                case ve.a.table.ON_TABLE_END_RESIZING:
                                    this.endResizing(a, t), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.names.DOC_SCROLL_INTO_VIEW:
                                    this.handleScrollIntoView(a), this.state.uilState = ge.a.BLOCK
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "showFloatMenu",
                        value: function() {
                            ve.a.dispatchEvent(ve.a.names.ON_TEXT_FLOAT_MENU_SWITCH, {
                                visibleSwitch: !0
                            })
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.DONE,
                                isTemplate: this.data.doc.isTemplate,
                                selectMode: I.q.NONE,
                                isInFooter: !1,
                                cachedSelInfo: {}
                            }
                        }
                    }, {
                        key: "isWebTypoMode",
                        get: function() {
                            return this.app.isWebMode()
                        }
                    }, {
                        key: "isRestrictEditMode",
                        get: function() {
                            return window.APP.formatContentController.isRestrictEditMode
                        }
                    }], [{
                        key: "matchTriggerConditions",
                        value: function(e, t, i) {
                            if (e.isReadOnly()) return !1;
                            var a = t.type,
                                n = i && i.type;
                            if (a === he.a.START && (n === _.a.TABLE_CELL_SELECT || n === _.a.TABLE_ROW_SELECT || n === _.a.TABLE_COLUMN_SELECT || n === _.a.TABLE_ROW_RESIZE || n === _.a.TABLE_COLUMN_RESIZE)) return !0;
                            if (a === ve.a.table.ON_TABLE_BEGIN_RESIZING) {
                                var o = t.detail && t.detail.type;
                                if (o === I.j.ROW || o === I.j.COLUMN) return !0
                            }
                            return !1
                        }
                    }]), t
                }(me.a);
            Le.type = Re.a.TABLE, Le.events = [{
                type: he.a.START,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.MOVE,
                target: Me.a.view,
                flag: Me.b.gesture,
                options: {
                    throttleParams: [16, {
                        trailing: !1
                    }]
                }
            }, {
                type: he.a.END,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: "keydown",
                target: Me.a.input,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_SPLIT_CELLS,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_BEGIN_RESIZING,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_END_RESIZING,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.DOC_SCROLL_INTO_VIEW,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.cooperation.ON_CONVENE_INITIATE,
                target: Me.a.window,
                flag: Me.b.native
            }];
            var xe = Le,
                De = i("feb7"),
                He = function(e) {
                    function t(e, i, a) {
                        return l()(this, t), h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a))
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "initConfig",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "initConfig", this).call(this), this.config = n()({}, this.config, {
                                hasContextMenu: !0
                            })
                        }
                    }, {
                        key: "_onLeftButtonClick",
                        value: function(e, t) {
                            if (this.selection.setPosition(t, t, {
                                    isSend: !0
                                }), this.isRestrictEditMode && !window.APP.formatContentController.checkIsInContentControl(t.position)) return this.state.uilState = ge.a.DONE;
                            var i = t.hyperLink,
                                a = {
                                    isInCatalogs: !!t.catalogInfos
                                };
                            !Object(de.c)(e) && !this.app.isReadOnly() || i.isKWProtocolAddress() || this.manager.editHandler.navigateByHyperlink(i, a), this.state.uilState = ge.a.DONE
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            var i = e.type,
                                a = e.event;
                            switch (i) {
                                case he.a.TAP:
                                case he.a.DOUBLE_TAP:
                                    this._onLeftButtonClick(a, t)
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.BLOCK
                            }
                        }
                    }], [{
                        key: "matchTriggerConditions",
                        value: function(e, t, i) {
                            if (Object(De.hasQuery)("template")) return !1;
                            var a = t instanceof Event ? t : t.event,
                                n = t.type,
                                o = (i || {}).type;
                            return (o === _.a.HYPERLINK || o === _.a.TABLE_HYPERLINK) && (!(!i || !i.hyperLink) && (!(n !== he.a.TAP || !Object(de.c)(a)) || !(n !== he.a.TAP && n !== he.a.DOUBLE_TAP && n !== he.a.PRE_DOUBLE_TAP || !e.isReadOnly())))
                        }
                    }]), t
                }(me.a);
            He.type = Re.a.HYPERLINK, He.events = [{
                type: he.a.TAP,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.PRE_DOUBLE_TAP,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.DOUBLE_TAP,
                target: Me.a.view,
                flag: Me.b.gesture
            }];
            var Be = He,
                Fe = i("4d89"),
                Ue = i("82af"),
                We = i("8754"),
                je = i("93ab"),
                Ge = function(e) {
                    var t = {
                        src: e.src || window.APP.data.shapeManager.shapeMap.getShapeInfo(e.shapeTreeType, e.id, !0).latestAvailableSourceUrl,
                        gcp: e.gcp,
                        getSvgContentFunc: e.shape.isWebshape ? void 0 : e.getSvgContentFunc,
                        sha1: e.sha1,
                        isEmbedding: e.isEmbedding,
                        rect: Object.assign({}, e.rect),
                        shapeTreeType: e.shapeTreeType,
                        innerBoundary: e.shape.innerBoundary,
                        id: e.id
                    };
                    return t.rect.width = e.rect.width, t.rect.height = e.rect.height, t
                };
            var ze = null,
                Ve = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        return n.selectShapeOnEnd = null, n._showDragCursor = function() {
                            n.state.shape && n.state.shape.shape.isSeparatorLine && (ze = window.APP.workspace.cursorTypeConfig.cursorType, window.APP.workspace.toggleContainerPointerStyle(be.b.grabbing))
                        }, n._restoreCursor = function() {
                            ze && (window.APP.workspace.toggleContainerPointerStyle(ze), ze = null)
                        }, n._onMouseUpOutside = function() {
                            n.selectShapeOnEnd = null;
                            var e = n.state,
                                t = e._backupHitResult,
                                i = e._backupMove;
                            t && i && i.length && (n.state.uilState = ge.a.DONE, n._onCancelTap.apply(n, [t].concat(s()(i)))), document.removeEventListener("mouseup", n._onMouseUpOutside)
                        }, n._attachMouseUpListener = function() {
                            document.addEventListener("mouseup", n._onMouseUpOutside)
                        }, n._useOffset = !(y.agent.indexOf("compatible") > -1 && y.agent.indexOf("msie") > -1), n
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "initConfig",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "initConfig", this).call(this), this.config = n()({}, this.config, {
                                hasContextMenu: !0
                            })
                        }
                    }, {
                        key: "execute",
                        value: function(e, i) {
                            var a = e.type;
                            return i && this.isRestrictEditMode && !this.checkIsInContentControl(i.position) ? a === he.a.DOUBLE_TAP ? g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "execute", this).call(this, e, i) : this.initialState.uilState : g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "execute", this).call(this, e, i)
                        }
                    }, {
                        key: "resetState",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "resetState", this).call(this), this.workspace.scrollerHelper && this.workspace.scrollerHelper.clear()
                        }
                    }, {
                        key: "isSupportShapeOperation",
                        value: function(e) {
                            var t = this.app.data.selection.selShapes;
                            return !(t && t.length > 1) && !(this.app.isWebMode() && !e.isEmbedding)
                        }
                    }, {
                        key: "getSrc",
                        value: function(e, t) {
                            return this.data.shapeManager.getShapeUrl(e, t)
                        }
                    }, {
                        key: "_getShapeByPos",
                        value: function(e) {
                            var t = this,
                                i = e.shapeInfo || {},
                                a = i.id,
                                n = i.gcp,
                                o = i.rect,
                                s = i.isEmbedding,
                                r = i.shapeIdxPath,
                                l = e.shapeInfo || {},
                                c = l.isHitOnShape,
                                u = l.shape,
                                p = e.textbox;
                            if (!(c && u || p)) return null;
                            !u && p && (a = p.id, n = p.anchor ? p.anchor.pos : p.topShape.anchor.pos, s = p.isEmbedShape, o = p.rect, r = p.shapeIdxPath);
                            var h = u || p,
                                d = h.shape_tree_type,
                                g = h.isExclusive,
                                f = h.anchor ? h.anchor.shapeData : h.shapeData,
                                m = h.viewRect;
                            r || (r = h.shapeIdxPath);
                            return {
                                id: a,
                                gcp: n,
                                rect: o,
                                getSrc: function() {
                                    return t.getSrc(d, a)
                                },
                                shapeTreeType: d,
                                isEmbedding: s,
                                isExclusive: g,
                                shapeData: f,
                                viewRect: m,
                                shape: h,
                                shapeIdxPath: r
                            }
                        }
                    }, {
                        key: "_getShapeByTopShape",
                        value: function(e) {
                            var t = this,
                                i = e.id,
                                a = e.shape_tree_type,
                                n = e.isExclusive,
                                o = e.shapeIdxPath,
                                s = e.isEmbedShape,
                                r = e.viewRect,
                                l = e.rect,
                                c = e.anchor ? e.anchor.shapeData : e.shapeData,
                                u = e.anchor.pos;
                            return {
                                id: i,
                                gcp: u,
                                rect: l,
                                getSrc: function() {
                                    return t.getSrc(a, i)
                                },
                                shapeTreeType: a,
                                isEmbedding: s,
                                isExclusive: n,
                                shapeData: c,
                                viewRect: r,
                                shape: e,
                                shapeIdxPath: o
                            }
                        }
                    }, {
                        key: "_prepareShapeInfoIfNeeded",
                        value: function(e, t) {
                            if (e) {
                                if (e.src) t && t(e);
                                else if (e.getSvgContentFunc) t && t(e);
                                else if (e.shape.renderInfo && e.shape.renderInfo.svgNode) {
                                    var i = e.shape.renderInfo.svgNode,
                                        a = e.shape.innerBoundary;
                                    e.getSvgContentFunc = function(t) {
                                        var n = Object(We.b)(i);
                                        return n.setAttribute("transform", "translate(" + -a.left + ", " + -a.top + ")"), (1 !== t || e.shape.renderScale) && (n = Object(We.c)(n, t * (e.shape.renderScale || 1))), n
                                    }, t && t(e)
                                }
                            } else t && t(null)
                        }
                    }, {
                        key: "_isEditAbleShape",
                        value: function(e) {
                            if (this.app.isInReadingMode()) return !1;
                            var t = this.app.formatContentController.checkIsInContentControl(e.gcp);
                            return !(this.app.data.selection.selInfo.info.isSelectionRangeNonEditable || this.app.restrictEditHandler.isInFormProtectMode && !t)
                        }
                    }, {
                        key: "_showImageView",
                        value: function(e) {
                            e && e.shapeData && e.shapeData.media || !0 === this._isDuringRigthMenu() || this.data.doc.textboxs.getTextboxAnchor(e.gcp) || Object(Fe.a)(e.shapeData) && ve.a.dispatchEvent(ve.a.shape.ON_SHOW_IMAGE_VIEWER, {
                                id: e.id,
                                shapeTreeType: e.shapeTreeType
                            })
                        }
                    }, {
                        key: "_showLatexMathEditView",
                        value: function(e) {
                            if (window.__CONFIG__.enableLaTeX && this._isEditAbleShape(e)) {
                                var t = e.shapeData;
                                ve.a.dispatchEvent(ve.a.names.ON_LATEX_MATH_PANEL_SHOW, {
                                    id: t.shapeId,
                                    latexStr: t.extData.latexStr,
                                    isEdit: !0
                                })
                            }
                        }
                    }, {
                        key: "_getPos",
                        value: function(e) {
                            var t = void 0;
                            return e.touches && e.touches.length ? t = e.touches[0] : e.changedTouches && e.changedTouches.length ? t = e.changedTouches[0] : isNaN(e.pageX) || isNaN(e.pageY) || (t = {
                                pageX: e.pageX,
                                pageY: e.pageY
                            }), t
                        }
                    }, {
                        key: "_showDragView",
                        value: function(e, t) {
                            var i = this;
                            !0 !== this._isDuringRigthMenu() && this._prepareShapeInfoIfNeeded(e, (function(e) {
                                i.state.isDragging && e && ve.a.dispatchEvent(ve.a.shape.ON_IMAGE_MOVING_EDIT_MODE, {
                                    shapeInfo: Ge(e),
                                    offset: i._useOffset ? i.state.hitOffset : void 0,
                                    zoom: i.workspace.getScaleValue(),
                                    position: i._getPos(t)
                                })
                            }))
                        }
                    }, {
                        key: "_moveDragView",
                        value: function(e) {
                            this.state.shape && (this.state.shape.src || this.state.shape.getSvgContentFunc) && ve.a.dispatchEvent(ve.a.shape.ON_IMAGE_MOVING_EDIT_MODE, {
                                shapeInfo: Ge(this.state.shape),
                                offset: this._useOffset ? this.state.hitOffset : void 0,
                                zoom: this.workspace.getScaleValue(),
                                position: this._getPos(e)
                            })
                        }
                    }, {
                        key: "_hideDragView",
                        value: function() {
                            ve.a.dispatchEvent(ve.a.shape.ON_IMAGE_MOVING_EDIT_MODE_END)
                        }
                    }, {
                        key: "cancelDragImage",
                        value: function() {
                            this.state.isDragging && (this._hideDragView(), this.manager.finishOperation("dragShape")), this.data.selection.drapingShape = void 0, this.state.shape && this.state.isDragging && (this.state.isDragging = !1)
                        }
                    }, {
                        key: "_onDoubleTap",
                        value: function(e) {
                            if (!window.APP.isClipMode()) {
                                this.state.uilState = ge.a.DONE;
                                var t = window.APP.data.selection.selShapes;
                                if (t) {
                                    var i = e.shapeData,
                                        a = e.shape;
                                    if (!this.app.isEnterView && a.isAttachment && this.app.isSupportAttachment) ve.a.dispatchEvent(ve.a.shape.ON_ATTACHMENT_PREVIEW, {
                                        visible: !0
                                    });
                                    else {
                                        var n = i.extData && i.extData.isLatexMath,
                                            o = a && a.isWebshape,
                                            s = t[0].vmlArtTextProp,
                                            r = window.APP.editor.separatorLine.getActiveSeparatorLine();
                                        if (n) this._showLatexMathEditView(e);
                                        else if (1 === t.length && s && !je.a.isSelShapesDisable()) ve.a.dispatchEvent(ve.a.shape.ON_SHAPE_ART_TEXT_EDIT, {
                                            shape: t[0]
                                        }), window.collection("commandbar", "click", "wordart | double_touch");
                                        else {
                                            if (o || r) return;
                                            this._showImageView(e), this._isEditAbleShape(e) && a.isPresetDrawing && ve.a.dispatchEvent(ve.a.taskPane.OPEN_SHAPE_ATTR)
                                        }
                                    }
                                }
                            }
                        }
                    }, {
                        key: "_onLongTap",
                        value: function(e, t) {
                            window.APP.isClipMode() || !0 !== this._isDuringRigthMenu() && this.isSupportShapeOperation(e) && (this.state.uilState = ge.a.BLOCK, this.state.shape = e, this.state.isDragging = !0, this._showDragView(e, t), this.manager.startOperation("dragShape"))
                        }
                    }, {
                        key: "_onDrag",
                        value: function(e, t) {
                            if (!window.APP.data.mediaShapeDragging) {
                                if (window.APP.isClipMode()) return ve.a.dispatchEvent(ve.a.shape.ON_SHAPE_MOVING_CLIP_SOURCE, {
                                    diffX: this.state._backupMove[0],
                                    diffY: this.state._backupMove[1]
                                }), void(this.state.isDraggingSourceRect = !0);
                                if (this.state.shape) {
                                    if (!0 === this._isDuringRigthMenu() || !this.isSupportShapeOperation(this.state.shape)) return;
                                    if (this.state.isDragging) this._moveDragView(t);
                                    else {
                                        if ("touchmove" === t.type && y.isPad) return void(this.state.uilState = ge.a.DONE);
                                        var i = {};
                                        y.isPad ? (i.preventScroll = !1, i.preventFocus = !0) : i.preventScroll = !0, this.selection.selAlter.selectShape(this.state.shape, i), this.state.isDragging = !0, this.manager.startOperation("dragShape"), this._showDragView(this.state.shape, t)
                                    }
                                    if ("mousemove" === t.type && y.isPad && this.workspace.disableScroll(), this.state.shape.isEmbedding && e.line) {
                                        var a = e;
                                        if (this.state.shape.isExclusive) {
                                            var n = void 0;
                                            if (e.innerPos.y < (e.line.rect.top + e.line.rect.bottom) / 2) n = e.line.range.begin;
                                            else if (n = e.line.range.end, e.line.isInTable) {
                                                var o = e.line.parent.range;
                                                n >= o.pos + o.len && --n
                                            }
                                            a = W.b.locate(this.app.data, n, !1, this.data.typoinfo), this.data.selection.drapingShape = !0
                                        }
                                        this.selection.setPosition(a, null, {
                                            updateOnly: !0,
                                            adjustAtHyperlink: !0
                                        })
                                    }
                                    this.workspace.scrollerHelper && this.workspace.scrollerHelper.updateIfNeeded(t), this.state.uilState = ge.a.BLOCK
                                } else this.state.uilState = ge.a.DONE;
                                this.state._backupHitResult = e
                            }
                        }
                    }, {
                        key: "_onCancelTap",
                        value: function(e, t, i, a) {
                            var n = this;
                            window.APP.isClipMode() && this.state.isDraggingSourceRect && (this.state.isDraggingSourceRect = !1, ve.a.dispatchEvent(ve.a.shape.ON_SHAPE_END_MOVING_CLIP_SOURCE, {
                                id: this.state.shape.id
                            })), this.state.isDragging && (this._hideDragView(), this.manager.finishOperation("dragShape")), ["mouseup", "mousemove", "touchend"].includes(a.type) && y.isPad && this.workspace.enableScroll(), this.data.selection.drapingShape = void 0;
                            var o = t || 0,
                                s = i || 0;
                            if (this.state.shape && this.state.isDragging) {
                                this.state.isDragging = !1;
                                var r = this.data.selection.selInfo.isHitOnCtrl(),
                                    l = r.isHitOnDatetime,
                                    c = r.isHitOnDropList,
                                    u = r.isPureText,
                                    p = r.isPicture,
                                    h = r.isComboBox,
                                    d = r.isCheckBox;
                                if (l || c || u || p || h || d) this.workspace.showToast("warn", _i18n("", "The control does not support inserting pictures", "7vw13p"));
                                else if (Math.abs(o) > 2 && Math.abs(s) > 2) {
                                    var g = this.state.shape,
                                        f = this.getShapeGcp(g.isEmbedding, g.shapeTreeType, g.id);
                                    if (-1 !== f && (g.gcp = f), g.isEmbedding) {
                                        var m = e.position;
                                        if (g.isExclusive)
                                            if (e.innerPos.y < (e.line.rect.top + e.line.rect.bottom) / 2) m = e.line.range.begin;
                                            else {
                                                m = e.line.range.end;
                                                var v = this.data.doc.getSubDocType(g.gcp),
                                                    C = e.line.isInTable ? e.line.parent.range : this.data.doc.getSubDocRange(v),
                                                    _ = C.pos + C.len;
                                                m >= _ && (m = _ - 1)
                                            } var E = window.APP.restrictEditHandler;
                                        if (!(E.checkIsRangeNonEditable({
                                                pos: m,
                                                len: 0
                                            }) || E.checkIsRangeNonEditable({
                                                pos: g.gcp,
                                                len: 1
                                            }) || this.data.doc.textboxs.getTextboxAnchor(g.gcp) && this.data.doc.textboxs.isInTextbox(m))) {
                                            var w = (this.state || {}).currPicControl;
                                            if (w && w.isPicture) window.APP.formatContentController.moveContentController2NewPosByController(w.ctrl, m) || window.APP.data.selection.setPosition(w.begin, w.end);
                                            else this.manager.editHandler.picture.move(m, g.gcp, g.shape.isWebshape, !!g.shape.mediaData, g.shape.isAttachment)
                                        }
                                    } else {
                                        var T = this.workspace.getScaleValue(),
                                            S = this.workspace.element.scrollTop,
                                            I = this.workspace.element.scrollLeft,
                                            O = void 0,
                                            P = void 0;
                                        if (console.log("zzzz drag end hitresult", e, t, i), window.APP.isMultiPageMode) {
                                            var k = this.manager.getPosByEvent(a),
                                                A = this.workspace.config.zoom,
                                                R = {
                                                    x: k.x - (o + I - this.state.scrollPos.x) / A,
                                                    y: k.y - (s + S - this.state.scrollPos.y) / A
                                                },
                                                L = b.a.hit(this.data, R, this.data.typoinfo, {
                                                    limitInSubdocType: N.MainText
                                                });
                                            O = e.layoutPos.x - L.layoutPos.x;
                                            var x = Math.min(L.layoutIndex, e.layoutIndex),
                                                D = Math.max(L.layoutIndex, e.layoutIndex);
                                            if (x === D) P = e.layoutPos.y - L.layoutPos.y;
                                            else {
                                                var H = this.data.typoinfo.outer_rects.slice(x, D + 1).reduce((function(e, t, i) {
                                                    return e + t.height + (i > 0 ? n.data.typoinfo.page_ybetween : 0)
                                                }), 0);
                                                if (L.layoutIndex < e.layoutIndex) {
                                                    var B = this.data.typoinfo.outer_rects[D];
                                                    P = H - L.layoutPos.y - (B.height - e.layoutPos.y)
                                                } else {
                                                    var F = this.data.typoinfo.outer_rects[x];
                                                    P = -(H - e.layoutPos.y - (F.height - L.layoutPos.y))
                                                }
                                            }
                                        } else O = parseInt((o + I - this.state.scrollPos.x) / T, 10), P = parseInt((s + S - this.state.scrollPos.y) / T, 10), this._useOffset || (O += parseInt(this.state.hitOffset.x, 10), P += parseInt(this.state.hitOffset.y, 10));
                                        window.APP.editor.picture.moveShape(g.gcp, g.id, g.shapeTreeType, Object(M.f)(O), Object(M.f)(P), g.shapeIdxPath)
                                    }
                                } else {
                                    var U = {};
                                    y.isPad && (U.preventScroll = !1, U.preventFocus = !0), this.selection.selAlter.selectShape(this.state.shape, U), this.manager.showContextMenuOnSelection(!0)
                                }
                                this.state.shape = null
                            } else if (this.state.shape) {
                                if ("function" == typeof this.selectShapeOnEnd) try {
                                    this.selectShapeOnEnd(a.shiftKey || a.ctrlKey)
                                } catch (e) {
                                    console.error(e)
                                }
                                this.selectShapeOnEnd = null, this.state.shape = null
                            }
                            y.isPad || a.button !== de.b.LEFT || window.APP.workspace.focusWithoutScroll(), this.state.uilState = ge.a.DONE, this.resetState()
                        }
                    }, {
                        key: "_onStart",
                        value: function(e, t) {
                            var i = this;
                            if (this.state.uilState = ge.a.BLOCK, ve.a.dispatchEvent(ve.a.names.ON_TEXT_FLOAT_MENU_SWITCH, {
                                    visibleSwitch: !1
                                }), e.type.startsWith("SHAPE_RESIZE_") || e.type.startsWith("SHAPE_ADJUSTHANDLER_")) {
                                var a = this._getShapeByPos(e),
                                    n = e.shapeInfo.shape;
                                if (n.isRotateText && n.visualRotation && n.hasEnterTextbox()) {
                                    var o = {
                                        preventScroll: !0,
                                        layoutIndex: e.layoutIndex
                                    };
                                    return this.selection.selAlter.selectShape(a, o), void window.APP.workspace.toggleContainerPointerStyle(be.b.default)
                                }
                            }
                            if (!this.state.shape) {
                                var s = {
                                    preventScroll: !0,
                                    layoutIndex: e.layoutIndex
                                };
                                y.isPad && (s.preventScroll = !1, s.shouldBlur = !0);
                                var r = this._getShapeByPos(e),
                                    l = window.APP.data.selection.selShapes;
                                if (r.shape.isChildShape && l && l[0].isTopShape ? this.state.shape = this._getShapeByTopShape(r.shape.topShape) : this.state.shape = r, this.selectShapeOnEnd = function(e) {
                                        r.shapeIdxPath && ! function(e, t, i) {
                                            for (var a = window.APP.data.doc.layer.getShapeTree(e), n = 0, o = t.length; n < o; ++n) {
                                                var s = t[n],
                                                    r = a.childs;
                                                if (s >= r.getLength()) return !1;
                                                a = r.at(s)
                                            }
                                            return a.shapeId === i
                                        }(r.shapeTreeType, r.shapeIdxPath, r.id) && (delete r.shapeIdxPath, console.error("No Corrlect Shape shapeIdxPath")), e && (s.isSelShapes = !0), i.selection.selAlter.selectShape(r, s)
                                    }, this.state.shape && !this.state.shape.isEmbedding) {
                                    var c = window.APP.uilManager.getPosByEvent(t),
                                        u = {
                                            x: c.x - this.state.shape.shape.viewPage.outer_rect.left - this.state.shape.viewRect.left,
                                            y: c.y - this.state.shape.shape.viewPage.outer_rect.top - this.state.shape.viewRect.top
                                        };
                                    this.state.hitOffset = u
                                }
                                this.state.scrollPos = {
                                    x: this.workspace.element.scrollLeft,
                                    y: this.workspace.element.scrollTop
                                }, this._showDragCursor();
                                var p = e.ctrlInfos || [],
                                    h = w()(p, 1)[0];
                                this.state.currPicControl = h
                            }
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            var i = e.type,
                                a = e.event,
                                n = e.context,
                                o = e.diffX || 0,
                                s = e.diffY || 0;
                            if ((this.app.isReadOnly() || this.app.isInReadingMode() || !this.app.api.isConnected()) && ![he.a.START, he.a.END, he.a.DOUBLE_TAP].includes(i)) return this.state.uilState;
                            var r = void 0;
                            if ((r = this.state.shape ? this.state.shape : this._getShapeByPos(t)) && r.shape.isJdeControl() && r.shape.isRenderDomJde()) return this.state.uilState;
                            switch (i) {
                                case he.a.DOUBLE_TAP:
                                    r && this._onDoubleTap(r), this._restoreCursor();
                                    break;
                                case he.a.START:
                                    if ((this.app.isReadOnly() || this.app.isInReadingMode() || !this.app.api.isConnected()) && a.button === de.b.RIGHT) return this.state.uilState;
                                    this._attachMouseUpListener(), this._onStart(t, a);
                                    break;
                                case he.a.LONG_TAP:
                                    this.selectShapeOnEnd = null, r && this._onLongTap(r, a);
                                    break;
                                case he.a.MOVE:
                                    if (this.state._backupMove = [o, s, a], !(Math.abs(o) > 3 || Math.abs(s) > 3)) break;
                                    this._onDrag(t, a), y.isPad && this.state.isDragging && a.cancelable && a.preventDefault(), this.selectShapeOnEnd = null;
                                    break;
                                case he.a.END:
                                    y.isPad && !n.isMoved && a.preventDefault(), this._restoreCursor(), this._onCancelTap(t, o, s, a);
                                    break;
                                case he.a.LEAVE:
                                    break;
                                case he.a.PRE_TRIPLE_TAP:
                                    this._restoreCursor();
                                    break;
                                default:
                                    this.state.uilState = ge.a.DONE
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onKeyboardEvent",
                        value: function(e, t) {
                            if ("keydown" === e.type && this.state.shape) switch (e.keyCode) {
                                case de.a.ESC:
                                    this.cancelDragImage(), this.state.uilState = ge.a.DONE;
                                    break;
                                default:
                                    this.state.uilState = ge.a.BLOCK, e.preventDefault()
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "_isDuringRigthMenu",
                        value: function() {
                            return this.app.isRightContextMenu
                        }
                    }, {
                        key: "getShapeGcp",
                        value: function(e, t, i) {
                            var a = e ? this.data.doc.inlineAnchors : this.data.doc.anchors,
                                n = -1;
                            return a.rangeClass.forEachNode((function(e) {
                                if (-1 === n && e.shapeData) {
                                    var a = e.shapeData;
                                    a.shapeId === i && a.shapeTreeType === t && (n = e.pos)
                                }
                            })), n
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.DONE,
                                shape: null,
                                hitOffset: {
                                    x: 0,
                                    y: 0
                                },
                                scrollPos: {
                                    x: 0,
                                    y: 0
                                }
                            }
                        }
                    }], [{
                        key: "matchTriggerConditions",
                        value: function(e, i, a) {
                            var n = i.type,
                                o = i instanceof Event ? i : i.event;
                            if (Object(De.hasQuery)("template")) return !1;
                            if (e.editor.picture.getPreInsertShapeData()) return !1;
                            if (a && a.type && a.type === C.b.TEXTBOX_PAGE && (o.shiftKey || o.ctrlKey) && (n === he.a.START || n === he.a.END) && a.textbox && !a.textbox.isEmbedding) {
                                var s = e.data.selection,
                                    r = s.selAlter.getAdaptedSelShapes(),
                                    l = s.activeShape;
                                if (r && r.length > 1 || l && !l.isEmbedding || s.selContext.shapeIdxPathOfTextbox && !Object(Ue.b)(s.selContext.shapeIdxPathOfTextbox, a.shapeIdxPathOfTextbox)) return !0;
                                if (!r) return !0
                            }
                            if (a && a.type && a.type === C.b.WATER_DROP) return !1;
                            if (n === he.a.START && (a.type.startsWith("SHAPE_RESIZE_") || a.type.startsWith("SHAPE_ADJUSTHANDLER_"))) {
                                var c = a.shapeInfo.shape;
                                if (c.isRotateText && c.visualRotation && c.hasEnterTextbox()) return !0
                            }
                            if (n === he.a.START && "touchstart" === o.type && a.type === C.b.TEXTBOX_PAGE && e.data.selection.activeTextboxShape !== a.textbox) return !0;
                            if (!a || !a.shapeInfo || !a.shapeInfo.isHitOnShape) return !1;
                            if ((e.isReadOnly() || e.isInReadingMode() || !e.api.isConnected()) && n === he.a.START) return !0;
                            var u = window.APP.formatContentController;
                            return e.isReadOnly() || e.isInReadingMode() || !e.api.isConnected() || u.isRestrictEditMode && !u.checkIsInContentControl(a.position) ? !(n !== he.a.DOUBLE_TAP || !t.isShapeType(a)) : o.button !== de.b.RIGHT && !(n !== he.a.START && n !== he.a.DOUBLE_TAP || !t.isShapeType(a))
                        }
                    }, {
                        key: "isShapeType",
                        value: function(e) {
                            if (e.type === C.b.SHAPE || e.type === C.b.COOPER_SELECTION_SHAPE) return !0
                        }
                    }]), t
                }(me.a);
            Ve.type = Re.a.SHAPE, Ve.events = [{
                type: he.a.START,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.MOVE,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.END,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.LONG_TAP,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.DOUBLE_TAP,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.LEAVE,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: "keydown",
                target: Me.a.input,
                flag: Me.b.native
            }];
            var Ke = Ve,
                Xe = i("effa"),
                Ye = i("a71b"),
                Ze = i("da08"),
                qe = i("802d"),
                Qe = i("e24e"),
                Je = i("4b9f"),
                $e = function(e) {
                    function t(e, i, a) {
                        return l()(this, t), h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a))
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "isSupportShapeOperation",
                        value: function(e) {
                            return !(this.app.isWebMode() && !e.isEmbedding)
                        }
                    }, {
                        key: "isMiddlePoint",
                        value: function(e) {
                            return /SHAPE_RESIZE_(L|R|T|B)M/.test(e)
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            if (!this.isSupportShapeOperation(t.shapeInfo || {})) return this.state.uilState;
                            var i = e.type,
                                a = e.event;
                            switch (i) {
                                case he.a.START:
                                    return this.onStart(a, t);
                                case he.a.END:
                                    return this.onEnd(a, t)
                            }
                            return this.state.uilState = ge.a.BLOCK, this.state.uilState
                        }
                    }, {
                        key: "onKeyboardEvent",
                        value: function(e, t) {
                            if ("keydown" === e.type && this.state.isResizing) switch (e.keyCode) {
                                case de.a.ESC:
                                    this.endResizing(t), this.state.uilState = ge.a.DONE;
                                    break;
                                default:
                                    this.state.uilState = ge.a.BLOCK, e.preventDefault()
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onCustomEvent",
                        value: function(e) {
                            switch (e.type) {
                                case ve.a.shape.ON_SHAPE_END_RESIZING:
                                    this.endResizing(e.detail), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.names.DOC_SCROLL_INTO_VIEW:
                                    this.state.uilState = ge.a.BLOCK, this._handleScrollIntoView(e.detail)
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onStart",
                        value: function(e, t) {
                            if (!this.isMiddlePoint(t.shapeResizeType) || !t.shapeInfo.shape.isWebshape) return this.state.uilState = ge.a.BLOCK, this.state.pos = t.pos, this.state.shapeInfo || (this.state.shapeInfo = t.shapeInfo, this.state.resizeType = t.type), this.beginResizing(e), ve.a.dispatchEvent(ve.a.shape.ON_SHAPE_BEGIN_RESIZING), this.state.uilState
                        }
                    }, {
                        key: "onEnd",
                        value: function(e, t) {
                            var i = t.pos;
                            return "mouseup" === e.type && y.isPad && this.workspace.enableScroll(), this.state.pos.x === i.x && this.state.pos.y === i.y && (this.workspace.drawingResizer.update({
                                showResizer: !1
                            }), this.state.uilState = ge.a.DONE), this.state.uilState
                        }
                    }, {
                        key: "_handleScrollIntoView",
                        value: function(e) {}
                    }, {
                        key: "_resizeShape",
                        value: function(e, t, i, a, n, o) {
                            var s = e,
                                r = t,
                                l = i;
                            this.state.shapeInfo.isEmbedding && (s = r = 0);
                            var c = this.state.shapeInfo.shape;
                            if (this.app.isWebMode()) {
                                var u = c.textpage;
                                l = Math.min(l, u.rect.width)
                            }
                            var p = {
                                pos: this.state.shapeInfo.gcp,
                                shapeId: c.id,
                                shapeTreeType: c.shape_tree_type,
                                xOffset: s,
                                yOffset: r,
                                width: l,
                                height: a,
                                shapeIdxPath: c.shapeIdxPath
                            };
                            n !== c.horizontalFlipped && (p.horizontalFlipped = c.horizontalFlipped === c.visualTransform2D.horizontalFlipped ? n : !n), o !== c.verticalFlipped && (p.verticalFlipped = c.verticalFlipped === c.visualTransform2D.verticalFlipped ? o : !o), window.APP.editor.picture.resizeShape(p)
                        }
                    }, {
                        key: "_prepareShapeInfoIfNeeded",
                        value: function(e, t) {
                            if (e)
                                if (e.src) t && t(e);
                                else {
                                    if (!e.resizeShapeInfoFunc) {
                                        var i = e.shape.shapeData,
                                            a = e.shape.parent,
                                            o = a && a.drawingLayout,
                                            s = e.shape.rect,
                                            r = s.width,
                                            l = s.height;
                                        e.resizeShapeInfoFunc = function(e, t, s, c) {
                                            var u = n()({}, i.private);
                                            if (u.transform2D = Object(Xe.d)(u.transform2D), a) {
                                                var p = a.shapeData.private.childExtents;
                                                u.transform2D.width = Math.round(e * p.width / a.rect.width), u.transform2D.height = Math.round(t * p.height / a.rect.height)
                                            } else u.transform2D.width = Object(Ye.Px2Emu)(e), u.transform2D.height = Object(Ye.Px2Emu)(t);
                                            u.transform2D.horizontalFlipped = s, u.transform2D.verticalFlipped = c;
                                            var h = window.APP.drawingTools.createShape(u);
                                            a && (h.parent = a.shapeData);
                                            var d = window.APP.drawingTools.layout({
                                                    shapeData: h,
                                                    scale: Object(Ze.d)(1),
                                                    isLocalShape: !0,
                                                    parentLayout: o
                                                }),
                                                g = void 0,
                                                f = void 0;
                                            if (h.isGroupShape()) {
                                                var m = Number.MAX_SAFE_INTEGER,
                                                    v = Number.MIN_SAFE_INTEGER,
                                                    b = Number.MAX_SAFE_INTEGER,
                                                    y = Number.MIN_SAFE_INTEGER,
                                                    C = h.getTransform2D(),
                                                    _ = C.rotation,
                                                    E = C.horizontalFlipped,
                                                    w = C.verticalFlipped,
                                                    T = void 0;
                                                if (_ || E || w) {
                                                    T = new window.QMatrix;
                                                    var S = d.layoutRect;
                                                    T.translate(S.width / 2, S.height / 2), T.rotate(_), T.scale(E ? -1 : 1, w ? -1 : 1), T.translate(-S.width / 2, -S.height / 2)
                                                }
                                                f = {};
                                                ! function e(t) {
                                                    var i = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : null,
                                                        a = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : null,
                                                        n = i;
                                                    if (n || (n = window.APP.drawingTools.layout({
                                                            shapeData: t,
                                                            scale: Object(Ze.d)(1),
                                                            isLocalShape: !0,
                                                            parentLayout: a
                                                        })), t.isGroupShape()) t.getChilds().forEach((function(t) {
                                                        e(t, null, n)
                                                    }));
                                                    else {
                                                        var o = n,
                                                            s = o.layoutRect,
                                                            r = o.exactRect,
                                                            l = void 0,
                                                            c = void 0;
                                                        if (T) {
                                                            var u = T.map_point(new window.Point(s.x + s.width / 2, s.y + s.height / 2));
                                                            l = u.x() - s.width / 2, c = u.y() - s.height / 2
                                                        } else l = s.x, c = s.y;
                                                        var p = {
                                                                left: l,
                                                                top: c,
                                                                width: s.width,
                                                                height: s.height
                                                            },
                                                            h = r.x - s.x,
                                                            d = r.y - s.y;
                                                        m = Math.min(m, l + h), v = Math.max(v, l + h + r.width), b = Math.min(b, c + d), y = Math.max(y, c + d + r.height), f[t.getId()] = {
                                                            layout: n,
                                                            rect2TopShape: p
                                                        }
                                                    }
                                                }(h, d), g = Q.a.initByOriginAndSize({
                                                    x: m,
                                                    y: b
                                                }, {
                                                    width: v - m,
                                                    height: y - b
                                                })
                                            } else {
                                                var I = d.exactRect,
                                                    O = I.x,
                                                    P = I.y,
                                                    k = I.width,
                                                    A = I.height,
                                                    N = d.layoutRect;
                                                g = Q.a.initByOriginAndSize({
                                                    x: O - N.x,
                                                    y: P - N.y
                                                }, {
                                                    width: k,
                                                    height: A
                                                })
                                            }
                                            return {
                                                shapeData: h,
                                                layout: d,
                                                innerBoundary: g,
                                                childsInfo: f,
                                                xScale: e / r,
                                                yScale: t / l
                                            }
                                        }, e.renderResizeShapeFunc = function(t, i, a) {
                                            var n = t.shapeData,
                                                o = t.layout,
                                                s = t.childsInfo,
                                                r = t.xScale,
                                                l = t.yScale;
                                            a.save(), a.translate(i.left, i.top),
                                                function t(i) {
                                                    var n = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : null;
                                                    if (i.isGroupShape()) i.getChilds().forEach((function(e) {
                                                        t(e, null)
                                                    }));
                                                    else {
                                                        var o = n;
                                                        if (o || (o = s[i.getId()].layout), !n) {
                                                            a.save();
                                                            var c = s[i.getId()].rect2TopShape;
                                                            a.translate(c.left, c.top)
                                                        }
                                                        if (Object(qe.a)(i)) window.APP.drawingTools.render(a, i, o);
                                                        else if (Object(qe.b)(i)) {
                                                            var u = i.private,
                                                                p = u.shapeTreeType,
                                                                h = u.shapeId,
                                                                d = u.picture,
                                                                g = u.geometry2D,
                                                                f = window.APP.data.shapeManager.getShapeFromMap(p, h),
                                                                m = f && f.latestAvailableRenderSourceInfo;
                                                            if (m) {
                                                                var v = i.visual.getRealTransform2D(),
                                                                    b = v.rotation,
                                                                    y = v.horizontalFlipped,
                                                                    C = v.verticalFlipped,
                                                                    _ = o.layoutRect,
                                                                    E = m.size,
                                                                    w = m.orientation,
                                                                    T = !1;
                                                                (0 !== b || y || C) && (a.translate(_.width / 2, _.height / 2), 0 !== b && a.rotate(b / 180 * Math.PI, 0, 0), (y || C) && a.scale(y ? -1 : 1, C ? -1 : 1), a.translate(-_.width / 2, -_.height / 2), a.save(), T = !0);
                                                                var S = E.width,
                                                                    I = E.height;
                                                                if (d && d.sourceRectangle || g && "rect" !== g.presetType) {
                                                                    a.save(), Object(Qe.a)(a, {
                                                                        shapeData: i,
                                                                        drawingLayout: o
                                                                    }, _);
                                                                    var O = d.sourceRectangle,
                                                                        P = O.left,
                                                                        k = O.top,
                                                                        A = O.right,
                                                                        N = O.bottom,
                                                                        R = {
                                                                            width: _.width / (1 - P - A),
                                                                            height: _.height / (1 - k - N)
                                                                        };
                                                                    0 === P && 0 === k || (a.save(), a.translate(-R.width * P, -R.height * k));
                                                                    var M = R.width / E.width,
                                                                        L = R.height / E.height;
                                                                    if (a.scale(M, L), void 0 !== w) switch (w) {
                                                                        case 3:
                                                                            a.rotateDegrees(180), a.translate(-S, -I);
                                                                            break;
                                                                        case 6:
                                                                            a.rotateDegrees(270), a.translate(-I, 0), S = E.height, I = E.width;
                                                                            break;
                                                                        case 8:
                                                                            a.rotateDegrees(90), a.translate(0, -S), S = E.height, I = E.width
                                                                    }
                                                                    a.addImageNode(m.base64Data, 0, 0, S, I), 0 === P && 0 === k || a.restore(), a.restore()
                                                                } else {
                                                                    var x = _.width / E.width,
                                                                        D = _.height / E.height;
                                                                    if (a.scale(x, D), void 0 !== w) switch (w) {
                                                                        case 3:
                                                                            a.rotateDegrees(180), a.translate(-S, -I);
                                                                            break;
                                                                        case 6:
                                                                            a.rotateDegrees(270), a.translate(-I, 0), S = E.height, I = E.width;
                                                                            break;
                                                                        case 8:
                                                                            a.rotateDegrees(90), a.translate(0, -S), S = E.height, I = E.width
                                                                    }
                                                                    a.addImageNode(m.base64Data, 0, 0, S, I)
                                                                }
                                                                T && a.restore()
                                                            }
                                                        } else {
                                                            var H = i.private,
                                                                B = H.shapeTreeType,
                                                                F = H.shapeId,
                                                                U = window.APP.data.shapeManager.getShapeFromMap(B, F),
                                                                W = U && U.latestAvailableSourceInfo,
                                                                j = Je.a.getTypoShapeInfo(e.shape),
                                                                G = j && j.visualInnerBounding;
                                                            if (W && G) {
                                                                var z = G.left,
                                                                    V = G.top,
                                                                    K = G.right,
                                                                    X = G.bottom;
                                                                a.translate(Object(Ze.d)(z) * r, Object(Ze.d)(V) * l), a.scale(r, l), a.addImageNode(W.base64Data, 0, 0, Math.round(Object(Ze.d)(K - z)), Math.round(Object(Ze.d)(X - V)))
                                                            }
                                                        }
                                                        n || a.restore()
                                                    }
                                                }(n, o), a.restore()
                                        }
                                    }
                                    t && t(e)
                                }
                            else t && t(null)
                        }
                    }, {
                        key: "beginResizing",
                        value: function(e) {
                            var t = this,
                                i = window.APP.data.selection.activeShape,
                                a = i && i.isWebshape;
                            this.manager.startOperation("resizeShape"), a && ve.a.dispatchEvent(ve.a.webshape.IS_RESIZING_SHAPE, {
                                id: this.state.shapeInfo.id,
                                isResizing: !0
                            }), i && i.mediaData && ve.a.dispatchEvent(ve.a.shape.IS_RESIZING_MEDIA_SHAPE, {
                                id: this.state.shapeInfo.id,
                                isResizing: !0
                            }), this.state.isResizing = !0, "mousedown" === e.type && y.isPad && this.workspace.disableScroll(), this._prepareShapeInfoIfNeeded(this.state.shapeInfo, (function(e) {
                                t.workspace.drawingResizer.update({
                                    showResizer: !0,
                                    shapeInfo: e,
                                    resizeType: t.state.resizeType
                                })
                            }))
                        }
                    }, {
                        key: "endResizing",
                        value: function(e) {
                            var t = this,
                                i = window.APP.data.selection.activeShape;
                            if (i && i.isWebshape && ve.a.dispatchEvent(ve.a.webshape.IS_RESIZING_SHAPE, {
                                    id: this.state.shapeInfo.id,
                                    isResizing: !1
                                }), i && i.mediaData && ve.a.dispatchEvent(ve.a.shape.IS_RESIZING_MEDIA_SHAPE, {
                                    id: this.state.shapeInfo.id,
                                    isResizing: !1
                                }), this.manager.finishOperation("resizeShape"), this.state.isResizing = !1, y.isPad && this.workspace.enableScroll(), i && i.mediaData) {
                                e.horizontalFlipped = !1, e.verticalFlipped = !1;
                                var a = i.mediaData.type,
                                    n = window.APP.data.selection.begin.pageIndex - 1,
                                    o = window.APP.data.typoinfo.layout_pages[n].inner_rect.width,
                                    s = {
                                        audio: {
                                            width: {
                                                min: 25,
                                                max: o
                                            },
                                            height: {
                                                min: 25,
                                                max: 550
                                            }
                                        },
                                        video: {
                                            width: {
                                                min: 50,
                                                max: o
                                            },
                                            height: {
                                                min: 50,
                                                max: 920
                                            }
                                        }
                                    },
                                    r = s[a].width.min,
                                    l = s[a].width.max,
                                    c = s[a].height.min,
                                    u = s[a].height.max,
                                    p = e.width,
                                    h = e.height,
                                    d = p / h;
                                d >= 1 ? (h < c && (e.height = c, e.width = c * d), p > l && (e.width = l, e.height = l / d)) : (p < r && (e.width = r, e.height = r / d), h > u && (e.height = u, e.width = u * d))
                            }
                            if (e && !window.APP.restrictEditHandler.checkIsRangeNonEditable({
                                    pos: this.state.shapeInfo.gcp,
                                    len: 1
                                })) {
                                var g = e.xOffset,
                                    f = e.yOffset,
                                    m = e.width,
                                    v = e.height,
                                    b = e.horizontalFlipped,
                                    C = e.verticalFlipped;
                                this._resizeShape(g, f, m, v, b, C)
                            }
                            setTimeout((function() {
                                t.workspace.drawingResizer.update({
                                    showResizer: !1
                                }), y.isPad && !y.isIPad || t.workspace.focusWithoutScroll()
                            }), 0)
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.DONE,
                                shapeInfo: null,
                                resizeType: null,
                                isResizing: !1
                            }
                        }
                    }], [{
                        key: "matchTriggerConditions",
                        value: function(e, t, i) {
                            if (e.editor.picture.getPreInsertShapeData()) return !1;
                            var a = t.type;
                            if (i && i.type && (i.type === C.b.TEXTBOX_PAGE || i.type === C.b.WATER_DROP)) return !1;
                            if (!i || !i.shapeInfo || !i.shapeInfo.isHitOnShape) return !1;
                            var n = window.APP.formatContentController;
                            return !(e.isReadOnly() || e.isInReadingMode() || !e.api.isConnected() || n.isRestrictEditMode && !n.checkIsInContentControl(i.position)) && (!(a !== he.a.START || !i.type.startsWith("SHAPE_RESIZE_")) || void 0)
                        }
                    }]), t
                }(me.a);
            $e.type = Re.a.SHAPE_RESIZE, $e.events = [{
                type: he.a.START,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.END,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: "keydown",
                target: Me.a.input,
                flag: Me.b.native
            }, {
                type: ve.a.shape.ON_SHAPE_BEGIN_RESIZING,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.shape.ON_SHAPE_END_RESIZING,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.DOC_SCROLL_INTO_VIEW,
                target: Me.a.window,
                flag: Me.b.native
            }];
            var et = $e,
                tt = function(e) {
                    function t(e, i, a) {
                        return l()(this, t), h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a))
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "isSupportShapeOperation",
                        value: function(e) {
                            return g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "isSupportShapeOperation", this).call(this, e)
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            if (!this.isSupportShapeOperation(t.shapeInfo)) return this.state.uilState;
                            var i = e.type,
                                a = e.event;
                            switch (i) {
                                case he.a.START:
                                    return this.onStart(a, t);
                                case he.a.END:
                                    return this.onEnd(a, t)
                            }
                            return this.state.uilState = ge.a.BLOCK, this.state.uilState
                        }
                    }, {
                        key: "onStart",
                        value: function(e, t) {
                            return this.state.uilState = ge.a.BLOCK, this.state.pos = t.pos, this.state.shapeInfo || (this.state.shapeInfo = t.shapeInfo, this.state.resizeType = t.type, this.state.shapeResizeType = t.shapeResizeType), this.beginResizing(e), this.state.uilState
                        }
                    }, {
                        key: "onEnd",
                        value: function(e, t) {
                            return "mouseup" === e.type && y.isPad && this.workspace.enableScroll(), this.state.pos.x === t.pos.x && this.state.pos.y === t.pos.y && (this.workspace.drawingClipper.update({
                                showClipResizer: !1
                            }), this.state.uilState = ge.a.DONE), this.state.uilState
                        }
                    }, {
                        key: "beginResizing",
                        value: function(e) {
                            var t = this;
                            this.manager.startOperation("resizeShape"), this.state.isResizing = !0, "mousedown" === e.type && y.isPad && this.workspace.disableScroll(), this._prepareShapeInfoIfNeeded(this.state.shapeInfo, (function(e) {
                                t.workspace.drawingClipper.update({
                                    showClipResizer: !0,
                                    shapeInfo: e,
                                    resizeType: t.state.resizeType,
                                    shapeResizeType: t.state.shapeResizeType
                                })
                            }))
                        }
                    }, {
                        key: "endResizing",
                        value: function(e, t) {
                            var i = this;
                            if ((this.manager.finishOperation("resizeShape"), this.state.isResizing = !1, y.isPad && this.workspace.enableScroll(), e) && !window.APP.restrictEditHandler.checkIsRangeNonEditable({
                                    pos: this.state.shapeInfo.gcp,
                                    len: 1
                                })) {
                                if (t) {
                                    var a = e.sourceRelRect;
                                    this._resizeShapeSource(a)
                                } else {
                                    var n = e.xOffset,
                                        o = e.yOffset,
                                        s = e.width,
                                        r = e.height,
                                        l = e.horizontalFlipped,
                                        c = e.verticalFlipped,
                                        u = e.sourceOffset;
                                    this._resizeShape(n, o, s, r, l, c, u)
                                }
                                ve.a.dispatchEvent(ve.a.shape.ON_SHAPE_CLIP_ED)
                            }
                            setTimeout((function() {
                                i.workspace.drawingClipper.update({
                                    showClipResizer: !1
                                }), y.isPad && !y.isIPad || i.workspace.focusWithoutScroll()
                            }))
                        }
                    }, {
                        key: "_resizeShape",
                        value: function(e, t, i, a, n, o, s) {
                            var r = e,
                                l = t,
                                c = i,
                                u = s.x,
                                p = s.y,
                                h = this.state.shapeInfo.shape;
                            if (this.state.shapeInfo.isEmbedding && (r = l = 0), this.app.isWebMode()) {
                                var d = h.textpage;
                                c = Math.min(c, d.rect.width)
                            }
                            var g = {
                                pos: this.state.shapeInfo.gcp,
                                shapeId: h.id,
                                shapeTreeType: h.shape_tree_type,
                                xOffset: r,
                                yOffset: l,
                                sourceXOffset: u,
                                sourceYOffset: p,
                                width: c,
                                height: a,
                                shapeIdxPath: h.shapeIdxPath
                            };
                            n && (g.horizontalFlipped = h.horizontalFlipped === h.visualTransform2D.horizontalFlipped ? n : !n), o && (g.verticalFlipped = h.verticalFlipped === h.visualTransform2D.verticalFlipped ? o : !o), window.APP.editor.picture.resizeShape(g)
                        }
                    }, {
                        key: "_resizeShapeSource",
                        value: function(e) {
                            if (window.APP.isClipMode()) {
                                var t = e.left,
                                    i = e.top,
                                    a = e.right,
                                    n = e.bottom;
                                window.APP.editor.picture.setSourceRelRect({
                                    left: t,
                                    top: i,
                                    right: a,
                                    bottom: n
                                })
                            }
                        }
                    }, {
                        key: "onCustomEvent",
                        value: function(e) {
                            switch (e.type) {
                                case ve.a.shape.ON_SHAPE_BEGIN_RESIZING_CLIP:
                                case ve.a.shape.ON_SHAPE_BEGIN_RESIZING_CLIP_SOURCE:
                                    this.state.uilState = ge.a.BLOCK, this.beginResizing(e);
                                    break;
                                case ve.a.shape.ON_SHAPE_END_RESIZING_CLIP:
                                    this.endResizing(e.detail), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.shape.ON_SHAPE_END_RESIZING_CLIP_SOURCE:
                                    this.endResizing(e.detail, !0), this.state.uilState = ge.a.DONE
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.DONE,
                                shapeInfo: null,
                                resizeType: null,
                                shapeResizeType: null,
                                isResizing: !1
                            }
                        }
                    }], [{
                        key: "matchTriggerConditions",
                        value: function(e, t, i) {
                            var a = t && t.type,
                                n = window.APP.formatContentController,
                                o = e.editor.picture.getPreInsertShapeData(),
                                s = i && i.type && (i.type === C.b.TEXTBOX_PAGE || i.type === C.b.WATER_DROP),
                                r = i && i.type && (i.type === C.b.TEXTBOX_PAGE || i.type === C.b.WATER_DROP),
                                l = e.isReadOnly() || !e.api.isConnected() || n.isRestrictEditMode && !(i && n.checkIsInContentControl(i.position)),
                                c = a === he.a.START && i.type.startsWith("SHAPE_CLIP_");
                            return !(o || s || r || l) && (!!c || void 0)
                        }
                    }]), t
                }(et);
            tt.type = Re.a.SHAPE_CLIP, tt.events = [{
                type: he.a.START,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.END,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: "keydown",
                target: Me.a.input,
                flag: Me.b.native
            }, {
                type: ve.a.shape.ON_SHAPE_BEGIN_RESIZING_CLIP,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.shape.ON_SHAPE_END_RESIZING_CLIP,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.shape.ON_SHAPE_BEGIN_RESIZING_CLIP_SOURCE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.shape.ON_SHAPE_END_RESIZING_CLIP_SOURCE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.DOC_SCROLL_INTO_VIEW,
                target: Me.a.window,
                flag: Me.b.native
            }];
            var it = tt,
                at = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        return n._onKeyDown = function(e) {
                            e.keyCode === de.a.ESC && n._doCancleInsert()
                        }, n
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "onMouseEvent",
                        value: function(e, t) {
                            return "mousemove" !== e.type || this.state.needClosePreive ? "mouseup" === e.type && window.APP.workspace.toggleContainerPointerStyle(be.b.default) : window.APP.workspace.toggleContainerPointerStyle("cursor-select"), this.state.uilState
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            var i = e.type,
                                a = e.event;
                            switch (i) {
                                case he.a.START:
                                    return this.onStart(a, t);
                                case he.a.END:
                                    return this.onEnd(a, t)
                            }
                            return this.state.uilState = ge.a.BLOCK, this.state.uilState
                        }
                    }, {
                        key: "onCustomEvent",
                        value: function(e) {
                            var t = this;
                            switch (e.type) {
                                case ve.a.shape.ON_SHAPE_BEGIN_PREVIEW:
                                    this.state.uilState = ge.a.BLOCK, this.beginPreview(e);
                                    break;
                                case ve.a.shape.ON_SHAPE_END_PREVIEW:
                                    this.endPreview(e.detail), window.APP.workspace.toggleContainerPointerStyle(be.b.default);
                                    break;
                                case ve.a.canvas.ON_AFTER_REFRESH_CANVAS:
                                    this.state.needClosePreive && (this.workspace.drawingPreviewer.update({
                                        showPreviewer: !1
                                    }), y.isPad && !y.isIPad || setTimeout((function() {
                                        t.workspace.focusWithoutScroll()
                                    })), this.state.needClosePreive = !1, this.state.uilState = ge.a.DONE, this.manager.finishOperation("previewShape"));
                                    break;
                                case ve.a.shape.ON_SHAPE_PRE_INSERT:
                                    this.state.onListenEsc || (document.addEventListener("keydown", this._onKeyDown), this.state.onListenEsc = !0);
                                    break;
                                case ve.a.shape.ON_SHAPE_CANCLE_INSERT:
                                    window.APP.editor.picture.cancleInsertShape(), this.workspace.drawingPreviewer.update({
                                        showPreviewer: !1
                                    }), y.isPad && !y.isIPad || this.workspace.focusWithoutScroll(), this.state.needClosePreive = !1, this.state.uilState = ge.a.DONE, window.APP.workspace.toggleContainerPointerStyle(be.b.default), this.manager.finishOperation("previewShape");
                                    break;
                                case ve.a.names.DOC_UNDO_REDO:
                                    window.APP.editor.picture.cancleInsertShape(), window.APP.workspace.toggleContainerPointerStyle(be.b.default);
                                    break;
                                case ve.a.restrictEdit.ON_RESTRICT_STATE_CHANGE:
                                    var i = e.detail,
                                        a = i.isFormProtect,
                                        n = i.isReadonlyProtect,
                                        o = i.isCommentProtect;
                                    (a || n || o) && this._doCancleInsert()
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onStart",
                        value: function(e, t) {
                            return this.state.uilState = ge.a.BLOCK, this.state.pos = t.pos, this.beginPreview(e), this.state.uilState
                        }
                    }, {
                        key: "onEnd",
                        value: function(e, t) {
                            var i = t.pos;
                            if ("mouseup" === e.type && y.isPad && this.workspace.enableScroll(), this.state.pos.x === i.x && this.state.pos.y === i.y) {
                                this.workspace.drawingPreviewer.update({
                                    showPreviewer: !1
                                });
                                var a = void 0,
                                    n = window.APP.drawingTools.getFill(window.APP.editor.picture.getPreInsertShapeData());
                                n && (a = {
                                    fill: n
                                }), this.endPreview({
                                    x: this.state.pos.x,
                                    y: this.state.pos.y,
                                    props: a
                                })
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "beginPreview",
                        value: function(e) {
                            this.manager.startOperation("previewShape"), "mousedown" === e.type && y.isPad && this.workspace.disableScroll(), this.workspace.drawingPreviewer.update({
                                showPreviewer: !0,
                                event: e
                            })
                        }
                    }, {
                        key: "endPreview",
                        value: function(e) {
                            this.state.needClosePreive = !0, window.APP.editor.picture.commitShape({
                                data: e
                            }), y.isPad && this.workspace.enableScroll(), this.state.onListenEsc && (document.removeEventListener("keydown", this._onKeyDown), this.state.onListenEsc = !1)
                        }
                    }, {
                        key: "_doCancleInsert",
                        value: function() {
                            this.state.onListenEsc && (document.removeEventListener("keydown", this._onKeyDown), this.state.onListenEsc = !1), ve.a.dispatchEvent(ve.a.shape.ON_SHAPE_CANCLE_INSERT)
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.BLOCK,
                                needClosePreive: !1,
                                onListenEsc: !1
                            }
                        }
                    }], [{
                        key: "matchTriggerConditions",
                        value: function(e, t, i) {
                            return !(e.isReadOnly() || !e.api.isConnected()) && window.APP.editor.picture.getPreInsertShapeData()
                        }
                    }]), t
                }(me.a);
            at.type = Re.a.SHAPE_PREVIEW, at.events = [{
                type: he.a.START,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.END,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: ve.a.shape.ON_SHAPE_BEGIN_PREVIEW,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.shape.ON_SHAPE_END_PREVIEW,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.canvas.ON_AFTER_REFRESH_CANVAS,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.shape.ON_SHAPE_PRE_INSERT,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.shape.ON_SHAPE_CANCLE_INSERT,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.restrictEdit.ON_RESTRICT_STATE_CHANGE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.DOC_UNDO_REDO,
                target: Me.a.window,
                flag: Me.b.native
            }];
            var nt = at,
                ot = i("313e"),
                st = i("de9c"),
                rt = function(e) {
                    function t(e, i, a) {
                        return l()(this, t), h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a))
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "isSupportShapeOperation",
                        value: function(e) {
                            return !(this.app.isWebMode() && !e.isEmbedding)
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            if (!this.isSupportShapeOperation(t.shapeInfo)) return this.state.uilState;
                            var i = e.type,
                                a = e.event;
                            switch (i) {
                                case he.a.START:
                                    return this.onStart(a, t);
                                case he.a.END:
                                    return this.onEnd(a, t)
                            }
                            return this.state.uilState = ge.a.BLOCK, this.state.uilState
                        }
                    }, {
                        key: "onCustomEvent",
                        value: function(e) {
                            switch (e.type) {
                                case ve.a.shape.ON_SHAPE_END_SET_ADJUSTHANDLER:
                                    this.endSetAdjustHandler(e.detail), this.state.uilState = ge.a.DONE
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onStart",
                        value: function(e, t) {
                            this.state.uilState = ge.a.BLOCK, "mousedown" === e.type && y.isPad && this.workspace.disableScroll();
                            var i = t.pos,
                                a = t.shapeInfo;
                            this.state.pos = i;
                            var o = a.shape,
                                s = o.viewPage.outer_rect,
                                r = o.viewRect,
                                l = o.visualTransform2D,
                                c = o.drawingLayout,
                                u = o.shapeData,
                                p = o.shapeDataForAutoFit,
                                h = o.parent,
                                d = p || u,
                                g = new ot.a(r);
                            g.addOffset(s.left, s.top);
                            var f = {
                                shapeInfo: a,
                                shapeRect: g,
                                visualTransform2D: l,
                                geometry2D: c.geometry2D,
                                shapeData: d.private,
                                adjustIdx: parseInt(t.type.substr(-1)),
                                calcAdjustRenderInfo: function(e) {
                                    var t = n()({}, d.private);
                                    t.geometry2D = Object(st.a)(t.geometry2D), t.geometry2D.adjustValues = Object.assign(t.geometry2D.adjustValues || {}, e);
                                    var i = window.APP.drawingTools.createShape(t),
                                        a = void 0;
                                    h && (i.parent = h.shapeData, a = h.drawingLayout);
                                    var o = window.APP.drawingTools.layout({
                                            shapeData: i,
                                            scale: Object(M.j)(1),
                                            isLocalShape: !0,
                                            parentLayout: a
                                        }),
                                        s = o.geometry2D.geometry.adjustHandles,
                                        r = o.exactRect,
                                        l = r.x,
                                        c = r.y,
                                        u = r.width,
                                        p = r.height,
                                        g = o.layoutRect;
                                    return {
                                        shapeData: i,
                                        layout: o,
                                        adjustHandler: s,
                                        innerBoundary: Q.a.initByOriginAndSize({
                                            x: l - g.x,
                                            y: c - g.y
                                        }, {
                                            width: u,
                                            height: p
                                        })
                                    }
                                },
                                renderAdjustHandlerFunc: function(e, t, i) {
                                    var a = e.shapeData,
                                        n = e.layout;
                                    i.save(), i.translate(t.left, t.top), window.APP.drawingTools.render(i, a, n), i.restore()
                                }
                            };
                            return this.beginSetAdjustHandler(e, f), ve.a.dispatchEvent(ve.a.shape.ON_SHAPE_BEGIN_SET_ADJUSTHANDLER), this.state.uilState
                        }
                    }, {
                        key: "onEnd",
                        value: function(e, t) {
                            "mouseup" === e.type && y.isPad && this.workspace.enableScroll();
                            var i = t.pos;
                            return this.state.pos.x === i.x && this.state.pos.y === i.y && (this.state.uilState = ge.a.DONE, this.endSetAdjustHandler()), this.state.uilState
                        }
                    }, {
                        key: "beginSetAdjustHandler",
                        value: function(e, t) {
                            this.manager.startOperation("setAdjustHandler"), "mousedown" === e.type && y.isPad && this.workspace.disableScroll(), this.workspace.drawingAdjustHandler.update(n()({
                                showAdjustHandler: !0
                            }, t))
                        }
                    }, {
                        key: "endSetAdjustHandler",
                        value: function(e) {
                            this.manager.finishOperation("setAdjustHandler");
                            var t = e || {},
                                i = t.params,
                                a = t.canAdjustShape;
                            i && a && window.APP.editor.picture.setAdjustHandle(i), this.workspace.drawingAdjustHandler.update({
                                showAdjustHandler: !1
                            })
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.DONE
                            }
                        }
                    }], [{
                        key: "matchTriggerConditions",
                        value: function(e, t, i) {
                            var a = t.type;
                            if (i && i.type && (i.type === C.b.TEXTBOX_PAGE || i.type === C.b.WATER_DROP)) return !1;
                            if (!i || !i.shapeInfo || !i.shapeInfo.isHitOnShape) return !1;
                            var n = window.APP.formatContentController;
                            return !(e.isReadOnly() || !e.api.isConnected() || n.isRestrictEditMode && !n.checkIsInContentControl(i.position)) && (!(a !== he.a.START || !i.type.startsWith("SHAPE_ADJUSTHANDLER_")) || void 0)
                        }
                    }]), t
                }(me.a);
            rt.type = Re.a.SHAPE_ADJUSTHANDLER, rt.events = [{
                type: he.a.START,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.END,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: ve.a.shape.ON_SHAPE_END_SET_ADJUSTHANDLER,
                target: Me.a.window,
                flag: Me.b.native
            }];
            var lt = rt,
                ct = i("fc2f"),
                ut = i("46e0"),
                pt = i("e3f5"),
                ht = i("eba9");

            function dt() {
                var e = window.APP,
                    t = e.data.selection,
                    i = t.end,
                    a = t.activeCtrls.filter(e.formatContentController.isOperableContentControl),
                    n = null;
                t.selInfo.info.inTable && (n = x(e.data, t.end.pos.line, null));
                var o, s, r, l = e.data.selection.selInfo.getHyperlink(),
                    c = function(e, t, i, a) {
                        var n = e.selInfo.info,
                            o = window.APP.data.doc.isTemplate;
                        return !t.length || o || n.inTable && a && a.tableRange && a.tableRange.begin > t[0].begin ? e.activeShape ? ut.a.Shape : n.inTable ? ut.a.Table : i ? ut.a.HyperLink : ut.a.Text : ut.a.FormatContent
                    }(t, a, l, n),
                    u = c === ut.a.Table ? (o = e.data.selection.selInfo.info, s = o.tableSelected, r = o.wholeCellSelected, o.isInTable ? s ? null : r ? "cells" : "text" : "multiple") : null,
                    p = function(e, t, i, a, n, o) {
                        var s = n.data.selection,
                            r = n.workspace.getCurrentRect(),
                            l = r.offsetTop - r.top,
                            c = function(e, t, i, a, n) {
                                var o = e.config.zoom,
                                    s = e.getZoomDiff();
                                return {
                                    x: t * o - e.element.scrollLeft + s + a + e.element.getBoundingClientRect().left,
                                    y: i * o + n
                                }
                            }(n.workspace, o.x, o.y, 0, l),
                            u = c.x,
                            p = c.y,
                            h = s.selInfo.info,
                            d = h.wholeCellSelected,
                            g = h.rowSelected,
                            f = h.columnSelected,
                            m = h.rowCnt,
                            v = h.columnCnt,
                            b = h.maxLevel,
                            y = h.minLevel,
                            C = {
                                position: {
                                    x: u,
                                    y: p
                                },
                                connected: n.api.isConnected()
                            };
                        if (C.hyperLink = i, e === ut.a.Shape && s.activeShape && (C.isWebshape = s.activeShape.isWebshape, C.webExtension = s.activeShape.webExtension), e !== ut.a.FormatContent && e !== ut.a.Shape || (C.controller = t), e === ut.a.Text && (C.autoNum = n.uilManager.editHandler.getAutoNumFormatOp()), e === ut.a.Table) {
                            var _ = a.table;
                            C.autoNum = n.uilManager.editHandler.getAutoNumFormatOp(), C.row = m || 1, C.column = v || 1, C.isAllowMergeCells = n.uilManager.editHandler.isAllowMergeCells(!0), C.isAllowSplitCells = n.uilManager.editHandler.isAllowSplitCells(!0), C.isAllowRepeatRowHeader = n.uilManager.editHandler.isAllowRepeatRowHeader(!0), C.isAllowAutoAdjustCol = n.uilManager.editHandler.isAllowAutoAdjustCol(), C.wholeSelected = d || g || f, b > 1 && y > 1 || (C.isSelectedTableRegular = Pe(h, _), C.isSelectedTableRegular && (C.rowHeight = Ae(h, _), C.columnWidth = Ne(h)))
                        }
                        return C
                    }(c, a[0], l, n, e, {
                        x: i.pos.posX,
                        y: i.pos.posY
                    });
                ve.a.dispatchEvent(ve.a.names.DOC_SHOW_CONTEXT_MENU, {
                    subType: u,
                    data: p,
                    type: c
                })
            }
            var gt = function() {
                    function e() {
                        l()(this, e)
                    }
                    return u()(e, null, [{
                        key: "matchCreateCondition",
                        value: function(e, t, i) {
                            var a = t.type === he.a.LONG_TAP && "touchstart" === t.event.type,
                                n = e.data.selection.begin.position,
                                o = e.data.selection.end.position;
                            return !!(a && i && e.uilManager.isTapOnSelection(i) && n !== o) || t.type === ve.a.names.ON_SHOW_MENU_BY_SELECTION
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            var i = t.event,
                                a = t.type,
                                n = t.context;
                            return !(a !== he.a.END || !i || "touchend" !== i.type) && (i && i.preventDefault(), n.isSwiped ? e.state.uilState = ge.a.DONE : dt(e.app, e.utils.adjustContextMenuPos, e.manager), !0)
                        }
                    }, {
                        key: "onCustomEvent",
                        value: function(e, t) {
                            return t.type === ve.a.names.ON_SHOW_MENU_BY_SELECTION && (dt(), !0)
                        }
                    }]), e
                }(),
                ft = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        return n._tableHeadShowMenu = function(e) {
                            var t = window.APP.data.selection,
                                i = t.begin,
                                a = t.end,
                                o = (i.position <= a.position ? i : a).pos,
                                s = o.posX,
                                r = o.posY + o.charHeight / 2,
                                l = window.APP.uilManager.hit({
                                    pos: {
                                        x: s,
                                        y: r
                                    }
                                });
                            n._onRightButtonClick(e, l)
                        }, n
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "initConfig",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "initConfig", this).call(this), this.config = n()({}, this.config, {
                                hasContextMenu: !0
                            })
                        }
                    }, {
                        key: "_onLeftButtonClick",
                        value: function(e) {
                            this.selection.setPosition(e, e, {
                                isSend: !0
                            }), this.state.uilState = ge.a.DONE
                        }
                    }, {
                        key: "_onRightButtonClick",
                        value: function(e, t) {
                            var i = this,
                                a = t.shapeInfo,
                                n = t.ctrlInfos,
                                o = void 0 === n ? [] : n;
                            o = o.filter(this.app.formatContentController.isOperableContentControl);
                            var s = this._getContextMenuType(t, o);
                            if (null === s) return ve.a.dispatchEvent(ve.a.names.DOC_CLOSE_CONTEXT_MENU), void(this.state.uilState = ge.a.DONE);
                            if (o && o.length) {
                                var r = o[o.length - 1],
                                    l = r.end,
                                    c = r.len,
                                    u = r.isHitControl,
                                    p = r.isRepeatSec,
                                    h = l - t.position;
                                if (!u && !(p && 4 === c || !p && 2 === c) && h > 0) this.data.doc.getText(t.position, h).split("").every((function(e) {
                                    return e.charCodeAt(0) === ht.f
                                })) && (o = [], s = ut.a.Text, t.position = l)
                            }
                            var d = void 0;
                            if (s == ut.a.Text && t.textbox && !t.textbox.isEmbedding && (e.shiftKey || e.ctrlKey)) {
                                var g = this.selection,
                                    f = g.selAlter.getAdaptedSelShapes(),
                                    m = g.activeShape;
                                if (f && f.length > 1 || m && !m.isEmbedding || g.selContext.shapeIdxPathOfTextbox && !Object(Ue.b)(g.selContext.shapeIdxPathOfTextbox, t.shapeIdxPathOfTextbox)) {
                                    s = ut.a.Shape;
                                    var v = t.textbox;
                                    a = {
                                        id: v.id,
                                        gcp: v.anchor ? v.anchor.pos : v.topShape.anchor.pos,
                                        isEmbedding: !1,
                                        shape: v,
                                        shapeTreeType: v.shape_tree_type,
                                        shapeIdxPath: v.shapeIdxPath
                                    }, d = !0
                                }
                            }
                            if (!(s !== ut.a.Shape || t.shapeInfo && t.shapeInfo.isEmbedding)) {
                                var b = this.selection.selShapes;
                                b && !b[0].isEmbedding && (e.shiftKey || e.ctrlKey) && (d = !0), b && 1 === b.length && b[0].isTopShape && t.shapeInfo && t.shapeInfo.shape.topShape === b[0] && (t.shapeInfo.shape = b[0], t.shapeInfo.shapeIdxPath = b[0].shapeIdxPath, t.shapeInfo.shapeTreeType = t.shapeInfo.shape.shape_tree_type)
                            }
                            var y, C, _, E = null;
                            switch (s) {
                                case ut.a.Table:
                                    var w = this.selection.selInfo.getSelectionInfo(),
                                        T = !w.inTable;
                                    this.workspace.toggleContainerPointerStyle(be.b.default), E = this._selectTableSubtype(w, t, T), s = this._isTableTypeChange(w, T, t) ? ut.a.Text : s;
                                    break;
                                case ut.a.Shape:
                                    var S = this.selection.selShapes;
                                    !e.shiftKey && !e.ctrlKey && S && S.length > 1 && t.shapeInfo && (y = t.shapeInfo.shape, C = y.shapeIdxPath[0], (_ = i.selection.selShapeIdxPaths) && _.find((function(e) {
                                        return e[0] === C
                                    }))) || this.selection.selAlter.selectShape(a, {
                                        preventScroll: !0,
                                        shouldBlur: !0,
                                        isSelShapes: d
                                    });
                                    break;
                                case ut.a.FormatContent:
                                    this.app.formatContentController.updateActiveControlInfoByHitResult(t);
                                    break;
                                case ut.a.HyperLink:
                                    this.manager.sendCommandToModule(ge.b.SELECTION, this.layer.moduleTypes.HYPERLINK, "onCommandResponseResetUILModule")
                            }
                            s !== ut.a.FormatContent && s !== ut.a.Text && s !== ut.a.HyperLink || this.manager.isTapOnSelection(t) || (this.selection.setPosition(t, t, {
                                isSend: !0,
                                updateOnly: !0
                            }), Object(ct.x)(e));
                            var I = o[0],
                                O = this._getData(s, t, I);
                            e.type === ve.a.table.ON_TABLE_SHOW_MENU && (O.position = e.detail.pos), ve.a.dispatchEvent(ve.a.names.DOC_SHOW_CONTEXT_MENU, {
                                subType: E,
                                data: O,
                                type: s
                            }), this.state.uilState = ge.a.BLOCK
                        }
                    }, {
                        key: "_enterTableLink",
                        value: function(e) {
                            return this.selection.selInfo.getHyperlink() && this.manager.isTapOnSelection(e)
                        }
                    }, {
                        key: "_getData",
                        value: function(e, t, i) {
                            var a = t.pos,
                                n = this.workspace.getCurrentRect(),
                                o = n.offsetTop - n.top,
                                s = this.utils.adjustContextMenuPos(a.x, a.y, 0, o),
                                r = s.x,
                                l = s.y,
                                c = this.selection.selInfo.getSelectionInfo(),
                                u = c.wholeCellSelected,
                                p = c.rowSelected,
                                h = c.columnSelected,
                                d = c.rowCnt,
                                g = c.columnCnt,
                                f = c.maxLevel,
                                m = c.minLevel,
                                v = {
                                    position: {
                                        x: r,
                                        y: l
                                    },
                                    connected: this.app.api.isConnected()
                                };
                            if (e !== ut.a.Shape || (v.isWebshape = t.isWebshape, v.webExtension = t.webExtension), v.hyperLink = this.selection.selInfo.getHyperlink(), e !== ut.a.FormatContent && e !== ut.a.Shape || (v.controller = i), e === ut.a.Text && (v.autoNum = this.manager.editHandler.getAutoNumFormatOp()), e === ut.a.Table) {
                                var b = t.tableInfos.table;
                                v.autoNum = this.manager.editHandler.getAutoNumFormatOp(), v.row = d || 1, v.column = g || 1, v.isAllowMergeCells = this.manager.editHandler.isAllowMergeCells(!0), v.isAllowSplitCells = this.manager.editHandler.isAllowSplitCells(!0), v.isAllowRepeatRowHeader = this.manager.editHandler.isAllowRepeatRowHeader(!0), v.isAllowAutoAdjustCol = this.manager.editHandler.isAllowAutoAdjustCol(), v.wholeSelected = u || p || h, f > 1 && m > 1 || (v.isSelectedTableRegular = Pe(c, b), v.isSelectedTableRegular && (v.rowHeight = Ae(c, b), v.columnWidth = Ne(c)))
                            }
                            return v
                        }
                    }, {
                        key: "_selectTableSubtype",
                        value: function(e, t, i) {
                            var a = e.tableSelected,
                                n = e.wholeCellSelected;
                            return i ? "multiple" : a ? null : n ? "cells" : t.hyperLink ? "hyperlink" : t.hotSpot ? "multiple" : "text"
                        }
                    }, {
                        key: "_isTableTypeChange",
                        value: function(e, t, i) {
                            var a = e.begin,
                                n = e.end,
                                o = a <= i.position && n > i.position,
                                s = this._outOfCellSelection(e, i),
                                r = !1;
                            return (!t && s || t && !o) && (this.selection.setPosition(i, i, {
                                isSend: !0,
                                isClick: !0
                            }), r = !0), !(r || !t)
                        }
                    }, {
                        key: "_outOfCellSelection",
                        value: function(e, t) {
                            if (e.cells) {
                                var i = t.position;
                                return !e.cells.some((function(e) {
                                    return e.some((function(e) {
                                        return e.begin <= i && e.end > i
                                    }))
                                }))
                            }
                            return !0
                        }
                    }, {
                        key: "_getContextMenuType",
                        value: function(e, t) {
                            var i = null,
                                a = this.app.data.doc.isTemplate;
                            if (e.shapeInfo && e.shapeInfo.isHitOnShape) return ut.a.Shape;
                            if (t.length && !a) {
                                var n = t[0];
                                if (!(e.isInTable && e.tableInfos && e.tableInfos.tableRange && e.tableInfos.tableRange.begin > n.begin)) return i = ut.a.FormatContent
                            }
                            return e.hyperLink && !e.isInTable ? i = ut.a.HyperLink : e.isInTable ? i = ut.a.Table : e.isInTable ? i : i = ut.a.Text
                        }
                    }, {
                        key: "_insert",
                        value: function(e) {
                            var t = e.type,
                                i = e.count,
                                a = !0;
                            switch (t) {
                                case I.m.ROW_TOP:
                                    a = this.manager.editHandler.insertRowAbove(i);
                                    break;
                                case I.m.ROW_BOTTOM:
                                    a = this.manager.editHandler.insertRowBelow(i);
                                    break;
                                case I.m.COLUMN_LEFT:
                                    a = this.manager.editHandler.insertColumnLeft(i);
                                    break;
                                case I.m.COLUMN_RIGHT:
                                    a = this.manager.editHandler.insertColumnRight(i)
                            }
                            return a
                        }
                    }, {
                        key: "_delete",
                        value: function(e) {
                            switch (e.type) {
                                case I.g.COLUMN:
                                    this.manager.editHandler.deleteColumn();
                                    break;
                                case I.g.ROW:
                                    this.manager.editHandler.deleteRow();
                                    break;
                                case I.g.TABLE:
                                    this.manager.editHandler.deleteTable()
                            }
                        }
                    }, {
                        key: "_mergeCells",
                        value: function() {
                            this.manager.editHandler.mergeTableCells()
                        }
                    }, {
                        key: "splitCells",
                        value: function() {
                            this.manager.editHandler.splitTableCells()
                        }
                    }, {
                        key: "_autoAdjustTable",
                        value: function(e) {
                            var t = e.type;
                            this.manager.editHandler.autoAdjustTable(null, t)
                        }
                    }, {
                        key: "_setRowHeightOrColWidth",
                        value: function(e) {
                            var t = e.isRow,
                                i = e.value;
                            this.manager.editHandler.setRowsHeightOrColsWidth(null, t, i)
                        }
                    }, {
                        key: "handleColumnInsertLimited",
                        value: function() {
                            this.workspace.showToast("warn", _i18n("", "The column width is too small and the content cannot be added", "fl03kv"))
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            var i = e.type,
                                a = e.event;
                            if (i === he.a.START) switch (a.button) {
                                case de.b.LEFT:
                                    this._onLeftButtonClick(t);
                                    break;
                                case de.b.RIGHT:
                                    this._onRightButtonClick(a, t)
                            }
                            return gt.onGestureEvent(this, e, t), this.state.uilState
                        }
                    }, {
                        key: "onCustomEvent",
                        value: function(e) {
                            var t = e.type,
                                i = e.detail,
                                a = e.detail && e.detail.hyperLink;
                            switch (t) {
                                case ve.a.hyperLink.ON_LINK_INSERT:
                                    this.selection.selAlter.adjustLinkSelection(), ve.a.dispatchEvent(ve.a.hyperLink.ON_LINK_MODAL_SWITCH, {
                                        linkInsertEnterType: pt.a.COMTEXT_MENU
                                    }), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.hyperLink.ON_LINK_DELETE:
                                    this.manager.editHandler.deleteHyperlink(a), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.hyperLink.ON_LINK_OPEN:
                                    this.manager.editHandler.navigateByHyperlink(a), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.hyperLink.ON_LINK_EDIT:
                                    ve.a.dispatchEvent(ve.a.hyperLink.ON_LINK_MODAL_SWITCH, {
                                        hyperLink: a
                                    }), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.hyperLink.ON_LINK_SELECT:
                                    this.manager.editHandler.selectHyperlink(a), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.webshape.SWITCH_TO_LINK:
                                    this.manager.editHandler.switchToLink(a), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.webshape.ON_WEBSHAPE_INSERT:
                                    this.manager.editHandler.insertWebshape(a), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.hyperLink.SWITCH_TO_WEBSHAPE:
                                    this.manager.editHandler.switchToWebshape(a), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.cooperation.ON_CONVENE_INITIATE:
                                    this.state.uilState = ge.a.DONE, !y.isPad && this.workspace.focusWithoutScroll();
                                    break;
                                case ve.a.names.DOC_RELEASE_CONTEXT_MENU:
                                    this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.table.ON_TABLE_INSERT_WITH_COUNT:
                                    var n = this._insert(i);
                                    n && n.columnInsertLimited && this.handleColumnInsertLimited(), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.table.ON_TABLE_DELETE:
                                    this._delete(i), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.table.ON_TABLE_MERGE_CELLS:
                                    this._mergeCells(), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.table.ON_TABLE_SPLIT_CELLS:
                                    this.splitCells(), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.table.ON_TABLE_AUTO_ADJUST:
                                    this._autoAdjustTable(i), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.table.ON_TABLE_SET_ROW_HEIGHT_COL_WIDTH:
                                    this._setRowHeightOrColWidth(i), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.footnoteEndnote.ON_FOOTNOTE_SETTING_CT:
                                    ve.a.dispatchEvent(ve.a.footnoteEndnote.ON_NOTE_SETTING_DIALOG_SWITCH, {
                                        on: !0,
                                        noteType: 0
                                    }), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.footnoteEndnote.ON_ENDNOTE_SETTING_CT:
                                    ve.a.dispatchEvent(ve.a.footnoteEndnote.ON_NOTE_SETTING_DIALOG_SWITCH, {
                                        on: !0,
                                        noteType: 1
                                    }), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.table.ON_TABLE_SHOW_MENU:
                                    this._tableHeadShowMenu(e)
                            }
                            return gt.onCustomEvent(this, e), this.state.uilState
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.BLOCK
                            }
                        }
                    }], [{
                        key: "_isWaterDropHandle",
                        value: function(e) {
                            return !(!e.target || "string" != typeof e.target.className) && -1 !== e.target.className.indexOf("water-drop-icon")
                        }
                    }, {
                        key: "_isInTableResizing",
                        value: function(e) {
                            var t = e.uilManager.getModuleState(ge.b.SELECTION, "TABLE");
                            return t && t.isResizing
                        }
                    }, {
                        key: "matchTriggerConditions",
                        value: function(e, i, a) {
                            if (Object(De.hasQuery)("template")) return !1;
                            if (i.type === ve.a.table.ON_TABLE_SHOW_MENU) return !0;
                            if (i.type === ve.a.table.ON_TABLE_INSERT_WITH_COUNT) return !0;
                            var n = i instanceof Event ? i : i.event,
                                o = n.button === de.b.RIGHT,
                                s = i.type === he.a.LONG_TAP && "touchstart" === i.event.type,
                                r = t._isWaterDropHandle(n);
                            return !(s && a.type === C.b.WATER_DROP && !r && t._isInTableResizing(e)) && (o && a ? !a.type.startsWith("SHAPE_RESIZE_") && !a.type.startsWith("SHAPE_ADJUSTHANDLER_") : !!gt.matchCreateCondition(e, i, a))
                        }
                    }]), t
                }(me.a);
            ft.type = Re.a.CONTEXT_MENU, ft.events = [{
                type: he.a.START,
                target: Me.a.view,
                flag: Me.b.gesture
            }].concat(s()(y.isPad ? [{
                type: he.a.LONG_TAP,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.TAP,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.TAP,
                target: Me.a.waterdropElements,
                flag: Me.b.gesture
            }] : []), [{
                type: "keydown",
                target: Me.a.input,
                flag: Me.b.native
            }, {
                type: ve.a.hyperLink.ON_LINK_INSERT,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.hyperLink.ON_LINK_DELETE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.hyperLink.ON_LINK_OPEN,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.hyperLink.SWITCH_TO_WEBSHAPE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.hyperLink.ON_LINK_EDIT,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.hyperLink.ON_LINK_SELECT,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.cooperation.ON_CONVENE_INITIATE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.DOC_RELEASE_CONTEXT_MENU,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_INSERT_WITH_COUNT,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_DELETE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_MERGE_CELLS,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_SPLIT_CELLS,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_AUTO_ADJUST,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_SET_ROW_HEIGHT_COL_WIDTH,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.footnoteEndnote.ON_FOOTNOTE_SETTING_CT,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.footnoteEndnote.ON_ENDNOTE_SETTING_CT,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_SHOW_MENU,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.ON_SHOW_MENU_BY_SELECTION,
                target: Me.a.window,
                flag: Me.b.native
            }]);
            var mt = ft,
                vt = function(e) {
                    function t(e, i, a) {
                        return l()(this, t), h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a))
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "onStart",
                        value: function(e, t) {
                            var i = t.position,
                                a = t.isInTable,
                                n = t.isInTextbox,
                                o = t.shapeInfo,
                                s = t.isTranspose,
                                r = t.isInComment;
                            this.changeParagraphSettingPos(i);
                            var l = t.line.papx.getPropVal("bidi");
                            if (!(a || o && o.isHitOnShape && !o.isEmbedding || n || s || l)) {
                                if (r) return this.selection.selContext.isParagraphSetting = !1, ve.a.dispatchEvent(ve.a.names.ON_EXIT_PARAGRAPH_SETTING_MODE), void(this.state.uilState = ge.a.DONE);
                                var c = this.data.selection.getNormalRange(),
                                    u = c.pos,
                                    p = c.len,
                                    h = this.data.doc.textStream.getPapx(i);
                                h.good && (p > 0 && h.pos >= u + p || 0 === p && h.pos > u || h.pos + h.len <= u) && this.selection.setPosition(h.pos, h.pos + h.len, {
                                    preventFocus: !0,
                                    isSend: !0,
                                    isClick: !0,
                                    isManualRangeSelect: !0,
                                    applyFormat: !0
                                })
                            }
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            return e.type === he.a.START && this.onStart(e, t), this.state.uilState
                        }
                    }, {
                        key: "onEnterParagraphSettingMode",
                        value: function() {
                            var e = this.selection,
                                t = e.begin,
                                i = e.end,
                                a = i.position > t.position && i.glyphTail ? i.position - 1 : i.position;
                            this.data.doc.isTemplate || (this.workspace.getFormatContentManager().showAll = !1, this.formatContentController.clearActiveControls()), this.changeParagraphSettingPos(a), window.APP.data.selection.selContext.isParagraphSetting = !0, this.selection.selAlter.selectParagraph(a, {
                                isSend: !0,
                                isClick: !0,
                                preventScroll: !1,
                                preventFocus: !0,
                                isManualRangeSelect: !0
                            }), this.state.uilState = ge.a.BLOCK
                        }
                    }, {
                        key: "onExitParagraphSettingMode",
                        value: function(e) {
                            var t = this.selection.end;
                            if (window.APP.data.selection.selContext.isParagraphSetting = !1, this.data.doc.getSubDocType(t.position) === N.MainText && !e) {
                                var i = this.data.selection.getNormalRange(),
                                    a = i.pos,
                                    n = i.len;
                                this.state.pos >= a && this.state.pos <= a + n ? this.selection.setPosition(this.state.pos, void 0, {
                                    isSend: !0,
                                    isClick: !0
                                }) : this.selection.setPosition(a + n - 1, void 0, {
                                    isSend: !0,
                                    isClick: !0
                                })
                            }
                            this.state.uilState = ge.a.DONE
                        }
                    }, {
                        key: "changeParagraphSettingPos",
                        value: function(e) {
                            this.state.pos = e
                        }
                    }, {
                        key: "onCustomEvent",
                        value: function(e, t) {
                            var i = e.type,
                                a = e.detail;
                            switch (i) {
                                case ve.a.names.ON_ENTER_PARAGRAPH_SETTING_MODE:
                                    this.onEnterParagraphSettingMode();
                                    break;
                                case ve.a.names.ON_EXIT_PARAGRAPH_SETTING_MODE:
                                    this.onExitParagraphSettingMode(a.noLocate)
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.BLOCK,
                                pos: 0
                            }
                        }
                    }], [{
                        key: "matchTriggerConditions",
                        value: function(e, t, i) {
                            return t.type === ve.a.names.ON_ENTER_PARAGRAPH_SETTING_MODE
                        }
                    }]), t
                }(me.a);
            vt.type = Re.a.PARAGRAPH_SETTING, vt.events = [{
                type: he.a.START,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: "keydown",
                target: Me.a.input,
                flag: Me.b.native
            }, {
                type: ve.a.names.ON_ENTER_PARAGRAPH_SETTING_MODE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.ON_EXIT_PARAGRAPH_SETTING_MODE,
                target: Me.a.window,
                flag: Me.b.native
            }];
            var bt = vt,
                yt = function(e) {
                    function t(e, i, a) {
                        return l()(this, t), h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a))
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "initConfig",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "initConfig", this).call(this), this.config = n()({}, this.config, {
                                hasContextMenu: !0
                            })
                        }
                    }, {
                        key: "_onLeftButtonClick",
                        value: function(e, i) {
                            var a = this,
                                n = i.tickCharInfo,
                                o = i.ctrlInfos;
                            if (!(o && o[0] && o[0].isCheckBox) && n && n.isInTickChar) {
                                var s = window.APP.editor,
                                    r = n.gcp,
                                    l = {
                                        isSend: !0,
                                        applyFormat: !0,
                                        isClick: !0
                                    },
                                    c = t.tickCharReplaceMap[n.uCode];
                                n.isTextSymbol ? c && (this.selection.setPosition(r + 1, r + 1, l), s.setSymbolChar(c.uCode, {
                                    pos: r,
                                    len: 1
                                })) : (this.data.selection.setPosition(r, r + 1, l), c && s.insertSymbol({
                                    charcode: c.uCode,
                                    fontName: c.font
                                })), setTimeout((function() {
                                    a.workspace.focusWithoutScroll()
                                }), 100), this.state.uilState = ge.a.DONE
                            }
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            var i = e.type,
                                a = e.event;
                            return i !== he.a.START || a.button !== de.b.LEFT && "touchstart" !== a.type || this._onLeftButtonClick(a, t), this.state.uilState
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.DONE
                            }
                        }
                    }], [{
                        key: "matchTriggerConditions",
                        value: function(e, t, i) {
                            if (Object(De.hasQuery)("template")) return !1;
                            var a = t instanceof Event ? t : t.event,
                                n = t.type,
                                o = a.button;
                            return (i || {}).type === _.a.TICKCHAR && !(n !== he.a.START || !(o === de.b.LEFT || y.isPad && "touchstart" === t.event.type))
                        }
                    }]), t
                }(me.a);
            yt.type = Re.a.TICKCHAR, yt.events = [{
                type: he.a.START,
                target: Me.a.view,
                flag: Me.b.gesture
            }], yt.tickCharReplaceMap = {
                9633: {
                    uCode: 82,
                    font: "Wingdings 2"
                },
                168: {
                    uCode: 254,
                    font: "Wingdings"
                },
                61608: {
                    uCode: 254,
                    font: "Wingdings"
                },
                111: {
                    uCode: 254,
                    font: "Wingdings"
                },
                61551: {
                    uCode: 254,
                    font: "Wingdings"
                },
                163: {
                    uCode: 82,
                    font: "Wingdings 2"
                },
                61603: {
                    uCode: 82,
                    font: "Wingdings 2"
                },
                42: {
                    uCode: 82,
                    font: "Wingdings 2"
                },
                61482: {
                    uCode: 82,
                    font: "Wingdings 2"
                },
                82: {
                    uCode: 163,
                    font: "Wingdings 2"
                },
                61522: {
                    uCode: 163,
                    font: "Wingdings 2"
                },
                254: {
                    uCode: 168,
                    font: "Wingdings"
                },
                61694: {
                    uCode: 168,
                    font: "Wingdings"
                },
                9745: {
                    uCode: 163,
                    font: "Wingdings 2"
                }
            };
            var Ct = yt,
                _t = i("ebb3"),
                Et = i("4dc5"),
                wt = i("e03d"),
                Tt = void 0,
                St = void 0,
                It = 0,
                Ot = function(e) {
                    function t(e, i, a) {
                        return l()(this, t), h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a))
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "initConfig",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "initConfig", this).call(this)
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            switch (e.type) {
                                case he.a.DOUBLE_TAP:
                                    this._onDoubleTap(t);
                                    break;
                                default:
                                    this.state.uilState = ge.a.DONE
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "_onDoubleTap",
                        value: function(e) {
                            var t = this;
                            this.state.uilState = ge.a.DONE;
                            var i = e.glyphGroupInfo,
                                a = e.position;
                            e.glyphTail && --a;
                            var n = Object(wt.a)(i),
                                o = n.isFootnote;
                            if (n.isPlaceHolder) {
                                var s = this.data.doc.footnoteBodys.getRefByPos(a) || this.data.doc.endnoteBodys.getRefByPos(a);
                                if (s) {
                                    var r = s.pos + 1;
                                    Object(_t.b)(r).then((function() {
                                        window.APP.data.selection.setPosition(r, r), t.startBlink({
                                            pos: r - 1,
                                            len: 1
                                        }), window.APP.workspace.makesureCursorVisible(!0)
                                    }))
                                }
                            } else {
                                var l = o ? this.data.doc.footnotes.getNote(a) : this.data.doc.endnotes.getNote(a);
                                if (l) {
                                    var c = l.body.pos + 1;
                                    Object(_t.b)(c).then((function() {
                                        window.APP.data.selection.setPosition(c, c), t.startBlink({
                                            pos: c - 1,
                                            len: 1
                                        }), window.APP.workspace.makesureCursorVisible(!0)
                                    })).catch((function(e) {
                                        return console.error(e)
                                    }))
                                }
                            }
                        }
                    }, {
                        key: "startBlink",
                        value: function(e) {
                            St = e, It && clearTimeout(It), Tt = 3, this.showHighLight()
                        }
                    }, {
                        key: "showHighLight",
                        value: function() {
                            var e = this;
                            if (St.len > 0 && Tt > 0) {
                                --Tt;
                                var t = {
                                    ranges: [Object.assign({
                                        color: "rgb(85,165,255)"
                                    }, St)],
                                    time: 500
                                };
                                St.cells && St.cells.length > 0 && (St.cells.forEach((function(e) {
                                    e.color = "rgb(85,165,255)"
                                })), t.ranges = St.cells), ve.a.dispatchEvent(Et.a.HIGHLIGHT.BLINK, {
                                    affair: "blink",
                                    params: t
                                }), It = setTimeout((function() {
                                    return e.showHighLight()
                                }), 1e3)
                            } else It = 0
                        }
                    }], [{
                        key: "matchTriggerConditions",
                        value: function(e, t, i) {
                            var a = t.type,
                                n = i && i.glyphGroupInfo;
                            return !(a !== he.a.DOUBLE_TAP || !n || !Object(wt.a)(n))
                        }
                    }]), t
                }(me.a);
            Ot.type = Re.a.NOTES, Ot.events = [{
                type: he.a.DOUBLE_TAP,
                target: Me.a.view,
                flag: Me.b.gesture
            }];
            var Pt = Ot,
                kt = i("ef68"),
                At = i("15e8"),
                Nt = i("94b7"),
                Rt = i("ac93"),
                Mt = i("c60b"),
                Lt = i("eed4"),
                xt = i("d869"),
                Dt = [],
                Ht = function() {
                    var e = Dt.length;
                    e && Dt.splice(0, e)
                },
                Bt = [".wps-doc-composing-plugin-container", ".ai-paragraph-setting-wrapper", ".dm-content", ".doc-composing-confirm-container", ".doc-composing-loading-mask-container", ".doc-composing-loading-container", ".doc-composing-confirm-popover", ".wo-component-view-zoom", ".ai-paragraph-setting-panel", ".doc-composing-cancel-confirm", ".wo-component-view-zoom-panel", ".kd-component-confirm", ".blocking-mask"],
                Ft = [".ai-paragraph-setting-wrapper", ".ai-paragraph-setting-panel", ".blocking-mask"];

            function Ut(e) {
                var t = {
                    isExist: !1
                };
                if (!e.good) return t;
                var i = window.APP.data.doc,
                    a = i.getText(e.pos, e.len);
                if (a && a[0] && a[0].charCodeAt() === ht.n) return {
                    isExist: !0,
                    pos: e.pos,
                    len: 1
                };
                if (e.pos < 1) return t;
                var n = i.datalogics.final.getPapx(e.pos - 1);
                if (!n.good || n.len < 2) return t;
                var o = i.getText(e.pos - 2, 2);
                return o && 2 === o.length && o[0].charCodeAt() === ht.n && o[1].charCodeAt() === ht.o ? {
                    isExist: !0,
                    pos: e.pos - 2,
                    len: 2
                } : t
            }

            function Wt(e) {
                if (!(null == e ? void 0 : e.range)) return !1;
                var t = e.range,
                    i = t.pos,
                    a = t.len,
                    n = window.APP.data.doc;
                return 1 === a && n.getText(i, 1).charCodeAt() === ht.n
            }

            function jt(e, t) {
                var i, a;
                void 0 === t && (t = 0);
                var n = window.APP.isWebMode() || window.APP.isMobileMode();
                if (n) {
                    var o = window.APP.data.typoinfo;
                    return o.size.width - 2 * o.horizontalPadding
                }
                var s = e,
                    r = Object(xt.b)(s, t, n);
                return "T2B" == (null === (i = r.textflow) || void 0 === i ? void 0 : i.corX) || "B2T" == (null === (a = r.textflow) || void 0 === a ? void 0 : a.corX) ? r.rect.height : r.rect.width
            }
            var Gt = function(e) {
                    function t(t, i, a) {
                        var n = e.call(this, t, i, a) || this;
                        return n.currentPages = [], n.paragraphs = [], n.enterPendingDecision = function() {
                            n.data.doc.attachObserver(n), n.currentPages = n.workspace.currentUsedPage, n.updateParagraphs()
                        }, n.judgeIsExit = function() {
                            return !n.app.isAiDocComposing && (n.clearAll(), n.workspace.aiParagraphSettingFloatMenus.clearAll(), n.state.uilState = ge.a.DONE, !0)
                        }, n.getPapxByPos = function(e, t) {
                            var i = n.data.doc.datalogics.final.getPapx(e);
                            if (i.good) {
                                var a = (null == t ? void 0 : t.range) || i,
                                    o = a.pos,
                                    s = a.len;
                                if (i.pos > o && i.len < s) return n.data.doc.datalogics.final.getPapx(o)
                            }
                            return i
                        }, n.getParagraphById = function(e) {
                            return Dt.find((function(t) {
                                return t.id === e
                            }))
                        }, n.isValidPapx = function(e) {
                            var t = !1;
                            (null == e ? void 0 : e.good) && (t = ![function() {
                                var t;
                                return !(null === (t = e.prop) || void 0 === t ? void 0 : t.basestyle) || e.len <= 1
                            }, function() {
                                var t, i = null === (t = e.prop) || void 0 === t ? void 0 : t.getPropVal("nest_level");
                                return void 0 !== (null == i ? void 0 : i.val) && (i = i.val), void 0 !== i && 0 !== i
                            }, function() {
                                return ! function(e) {
                                    var t = "";
                                    if (!e) return t;
                                    for (var i = [], a = 0; a < e.length; ++a) {
                                        var n = e.charCodeAt(a);
                                        n === ht.q ? i.push(!0) : n === ht.s ? i[i.length - 1] = !1 : n === ht.r ? i.pop() : Object(Nt.c)(n) || i.length && i[i.length - 1] || (t += e[a])
                                    }
                                    return t
                                }(n.data.doc.getText(e.pos, e.len)).length
                            }].some((function(e) {
                                return e()
                            })));
                            return t
                        }, n.isInvalidHitResult = function(e) {
                            var t = e.position,
                                i = e.innerPos,
                                a = e.line;
                            if (n.data.doc.getSubDocType(t) != N.MainText) return !0;
                            if (Wt(a)) return !0;
                            var o = {
                                left: 0,
                                right: jt(void 0 !== e.layoutIndex ? e.layoutIndex : function(e) {
                                    var t = 0,
                                        i = window.APP.data.typoinfo.pagePos;
                                    if (i)
                                        for (var a = 0; a < i.length; a++) {
                                            var n = i[a];
                                            if (n.beginPos < e && n.endPos > e) {
                                                t = a;
                                                break
                                            }
                                        }
                                    return t
                                }(t)),
                                top: a.rect.top,
                                bottom: a.rect.bottom
                            };
                            return !Q.a.pointInRect(i, o)
                        }, n.getPapxPosition = function(e) {
                            var t = n.data.typoinfo.collectTextLines({
                                begin: e.pos,
                                end: e.pos + e.len
                            });
                            if (!t || !t.length) return [];
                            var i = n.app.isPCMode(),
                                a = 0,
                                o = t.reduce((function(e, t) {
                                    if (i && t.viewPage && !t.viewPage.range) return e;
                                    if (Wt(t)) return e;
                                    var n = t.rect,
                                        o = t.range;
                                    if (a > o.end) return e;
                                    a = Math.max(o.end, a);
                                    var s = i ? t.viewPage : t.view,
                                        r = (null == s ? void 0 : s.layout_index) || 0,
                                        l = !!t.isSubLine,
                                        c = At.a.getMatrixLocal2Parent(l ? t.parent : t, s),
                                        u = At.a.transformRect(c, {
                                            left: 0,
                                            right: jt(r),
                                            top: n.top,
                                            bottom: n.bottom
                                        }),
                                        p = i ? s.viewOffset : {
                                            x: 0,
                                            y: 0
                                        },
                                        h = {
                                            top: u.top + p.y,
                                            left: u.left + p.x,
                                            bottom: u.bottom + p.y,
                                            right: u.right + p.x,
                                            height: u.height,
                                            width: u.width
                                        };
                                    if (!e[r]) {
                                        var d = l ? t.parent.parent.textflow : t.parent.textflow,
                                            g = d && ("T2B" === d.corX || "B2T" === d.corX),
                                            f = g ? ("T2B" === d.corX && "R2L" === d.corY ? "top-right" : "T2B" === d.corX && "L2R" === d.corY && "top-left") || "B2T" === d.corX && "R2L" === d.corY && "bottom-right" || "B2T" === d.corX && "L2R" === d.corY && "bottom-left" : "left-top",
                                            m = f.includes("bottom") ? h.bottom : h.top,
                                            v = f.includes("right") ? h.right : h.left,
                                            b = g ? h.width : h.height;
                                        e[r] = {
                                            firstTop: m,
                                            firstLeft: v,
                                            pageIndex: r,
                                            lineHeight: b,
                                            left: v,
                                            top: m,
                                            pos: o.pos,
                                            len: 0,
                                            height: 0,
                                            width: 0,
                                            isVertical: g,
                                            direction: f
                                        }
                                    }
                                    var y = e[r],
                                        C = y.direction,
                                        _ = y.isVertical;
                                    return y.height = _ ? Math.max(y.height, h.height) : Math.max(y.height, h.bottom - y.firstTop), y.width = _ ? C.includes("right") ? Math.max(y.width, y.firstLeft - h.left) : Math.max(y.width, h.right - y.firstLeft) : Math.max(y.width, h.width), y.left = _ && C.includes("right") ? Math.min(y.left, h.left) : y.left, y.top = _ && C.includes("bottom") ? Math.min(y.top, h.top) : y.top, y.len = Math.max(o.end - y.pos, y.len), e
                                }), {});
                            return Object.values(o).sort((function(e, t) {
                                return e.pageIndex - t.pageIndex
                            }))
                        }, n.getPapxInfo = function(e) {
                            var t, i = e.pos,
                                a = e.len,
                                o = e.prop,
                                s = n.getParagraphId(e);
                            return {
                                id: s,
                                pos: i,
                                len: a,
                                curStyle: o.basestyle,
                                basestyle: (null === (t = n.getParagraphById(s)) || void 0 === t ? void 0 : t.basestyle) || o.basestyle,
                                bidi: o.bidi || !1,
                                positions: n.getPapxPosition(e),
                                endPageRange: Ut(e)
                            }
                        }, n.getParagraphs = function(e) {
                            if (!e || !e.length) return [];
                            var t = e[0],
                                i = n.data.getPageRange(t + 1);
                            if (!i) return [];
                            for (var a, o = e[e.length - 1]; !a;) a = o === t ? i : n.data.getPageRange(o + 1), o--;
                            var s = {
                                begin: i.begin,
                                end: a.end
                            };
                            return n.data.doc.datalogics.final.collectPapxs(s.begin, s.end - s.begin).filter((function(e) {
                                return n.isValidPapx(e)
                            })).map((function(e) {
                                return n.getPapxInfo(e)
                            }))
                        }, n.updateParagraphs = function(e) {
                            var t = n.state,
                                i = t.clickParagraphId,
                                a = t.hoverParagraphId,
                                o = e || n.getParagraphs(n.currentPages);
                            n.paragraphs = o, n.workspace.aiParagraphSettingFloatMenus.update({
                                data: o,
                                clickId: i,
                                hoverId: a
                            })
                        }, n.handleCursor = function(e) {
                            if (e) {
                                var t = e.type,
                                    i = [_.a.DEFAULT, _.a.SCROLLBAR].includes(t) ? be.b.default : be.b.text;
                                n.state.cursorType !== i && (n.state.cursorType = i, n.workspace.toggleContainerPointerStyle(i))
                            }
                        }, n.clearUi = function(e) {
                            var t = e || "click",
                                i = !1;
                            "click" == t ? (n.state.clickParagraphId && (n.state.clickParagraphId = "", i = !0), n.state.hoverParagraphId && (n.state.hoverParagraphId = "", i = !0)) : "hover" == t && n.state.hoverParagraphId && (n.state.hoverParagraphId = "", i = !0), i && n.updateParagraphs(n.paragraphs)
                        }, n.recordClickParagraphId = function() {
                            if (!n.recordPro) {
                                var e = n.state.clickParagraphId,
                                    t = e && n.getParagraphById(e);
                                t = t ? Object(kt.__assign)({}, t) : void 0, n.recordClickParagraph = t, n.recordPro = Promise.resolve().then((function() {
                                    n.recordPro = void 0, n.recordClickParagraph = void 0
                                }))
                            }
                        }, n.onTypesetStatusChange = function(e) {
                            var t, i = null === (t = null == e ? void 0 : e.detail) || void 0 === t ? void 0 : t.status;
                            i === Lt.c.PENDINGDECISION ? (n.data.doc.detachObserver(n), n.enterPendingDecision()) : i === Lt.c.NORMAL && Ht()
                        }, n.onTypoUpdate = window.utils.Lodash.throttle((function(e) {
                            var t;
                            (null === (t = null == e ? void 0 : e.detail) || void 0 === t ? void 0 : t.isClick) || n.updateParagraphs()
                        }), 50, {
                            leading: !0,
                            trailing: !0
                        }), n.onScroll = function(e) {
                            var t, i = n.workspace.currentUsedPage;
                            if (!n.isEqualSet(new Set(n.currentPages), new Set(i))) return n.currentPages = i, void n.updateParagraphs();
                            (null === (t = e.detail) || void 0 === t ? void 0 : t.passive) || n.clearUi()
                        }, n.onGlobalClick = function(e) {
                            var t, i, a, o = !1;
                            (null === (t = e.target) || void 0 === t ? void 0 : t.closest(Bt)) || ((o = null === (i = e.target) || void 0 === i ? void 0 : i.closest(["#workspace"])) || (window.Toast.info(_i18n("", "AI is processing... Confirm it first.", "ayly5a")), ve.a.dispatchEvent(ve.a.ai.AI_DOC_COMPOSING_SHAKE)), e.preventDefault(), e.stopPropagation()), o || (null === (a = e.target) || void 0 === a ? void 0 : a.closest(Ft)) || n.clearUi()
                        }, n.onClick = function(e) {
                            if (n.paragraphs.find((function(t) {
                                    return t.id === e.id
                                }))) {
                                if (n.state.clickParagraphId === e.id) return
                            } else n.paragraphs.push(e);
                            n.state.clickParagraphId = e.id, n.selection.setPosition(e.pos, null, {
                                updateOnly: !0,
                                isClick: !0
                            }), n.updateParagraphs(n.paragraphs)
                        }, n.onHover = function(e) {
                            if (n.paragraphs.find((function(t) {
                                    return t.id === e.id
                                }))) {
                                if (n.state.hoverParagraphId === e.id) return
                            } else n.paragraphs.push(e);
                            n.state.hoverParagraphId = e.id, n.updateParagraphs(n.paragraphs)
                        }, n.onTouchStart = function(e, t) {
                            if (t) {
                                var i = e.button;
                                if (i && i !== de.b.LEFT) n.clearUi();
                                else {
                                    var a = t.position;
                                    if (n.isInvalidHitResult(t)) n.clearUi();
                                    else {
                                        var o = n.getPapxByPos(a, t.line);
                                        if (n.isValidPapx(o)) {
                                            var s = n.getPapxInfo(o);
                                            n.onClick(s)
                                        } else n.clearUi()
                                    }
                                }
                            }
                        }, n.onMousemove = function(e, t) {
                            if (t) {
                                var i = t.position;
                                if (n.isInvalidHitResult(t)) n.clearUi("hover");
                                else {
                                    var a = n.getPapxByPos(i, t.line);
                                    if (n.isValidPapx(a)) {
                                        var o = n.getPapxInfo(a);
                                        n.onHover(o)
                                    } else n.clearUi("hover")
                                }
                            }
                        }, n.onCustomEvent = function(e) {
                            if (n.judgeIsExit()) return n.state.uilState;
                            var t = e.type,
                                i = e.detail;
                            if (!n.isCanExecEvent(t)) return n.state.uilState;
                            switch (t) {
                                case ve.a.names.DOC_WORKSPACE_SCROLL:
                                    n.onScroll(e);
                                    break;
                                case ve.a.names.SELECTION_CHANGE_AND_CONTENT_UPDATED:
                                    n.onTypoUpdate(e);
                                    break;
                                case ve.a.names.DOC_TYPO_UPDATE_COMPONENT:
                                    (null == i ? void 0 : i.hasUpdated) && n.onTypoUpdate(e);
                                    break;
                                case ve.a.docmap.ON_PANEL_OPEN:
                                case ve.a.docmap.ON_PANEL_CLOSE:
                                case ve.a.names.DOC_WORKSPACE_AFTER_RESIZE:
                                    Promise.resolve().then((function() {
                                        return n.updateParagraphs()
                                    }));
                                    break;
                                case ve.a.ai.AI_DOC_COMPOSING_STATUS_CHANGE:
                                    n.onTypesetStatusChange(e);
                                    break;
                                case ve.a.ai.AI_DOC_COMPOSING_PARAGRAPH_UIL:
                                    var a = i || {},
                                        o = a.type,
                                        s = Object(kt.__rest)(a, ["type"]),
                                        r = {
                                            hover: function() {
                                                return n.onHover(s)
                                            },
                                            click: function() {
                                                return n.onClick(s)
                                            },
                                            close: function() {
                                                return n.clearUi()
                                            }
                                        };
                                    r[o] && r[o]();
                                    break;
                                case ve.a.zoom.ON_SCALING_CHANGE:
                                    n.clearUi()
                            }
                            return n.state.uilState
                        }, n.isPendingDecision ? n.enterPendingDecision() : Ht(), n
                    }
                    return Object(kt.__extends)(t, e), t.getConcernEvents = function() {
                        return t.events
                    }, t.matchTriggerConditions = function(e, t, i) {
                        return e.isAiDocComposing
                    }, Object.defineProperty(t.prototype, "initialState", {
                        get: function() {
                            return {
                                uilState: ge.a.BLOCK,
                                pos: -1,
                                clickParagraphId: "",
                                hoverParagraphId: "",
                                cursorType: ""
                            }
                        },
                        enumerable: !1,
                        configurable: !0
                    }), t.prototype.clearAll = function() {
                        e.prototype.clearAll.call(this), this.data.doc.detachObserver(this), this.paragraphs.length && this.updateParagraphs([]), this.paragraphs = [], this.currentPages = []
                    }, Object.defineProperty(t.prototype, "isPendingDecision", {
                        get: function() {
                            return this.app.aiDocComposingStatus === Lt.c.PENDINGDECISION
                        },
                        enumerable: !1,
                        configurable: !0
                    }), t.prototype.isCanExecEvent = function(e) {
                        return ["click", ve.a.ai.AI_DOC_COMPOSING_STATUS_CHANGE].includes(e) || this.isPendingDecision
                    }, t.prototype.isEqualSet = function(e, t) {
                        return e.size === t.size && Array.from(e).every((function(e) {
                            return t.has(e)
                        }))
                    }, t.prototype.getParagraphId = function(e) {
                        var t = e.pos,
                            i = e.len,
                            a = e.prop,
                            n = t + i,
                            o = Dt.length,
                            s = Dt[0],
                            r = Dt[o - 1],
                            l = o;
                        if (!s || s.pos >= n) l = 0;
                        else if (r.pos + r.len < t) l = o;
                        else
                            for (var c = !1, u = 0; u < o; u++) {
                                var p = Dt[u],
                                    h = p.pos + p.len;
                                if (p.pos <= t && h >= n) return p.id;
                                if (1 === p.len && h === n) return p.pos = t, p.len = i, p.id;
                                !c && p.pos >= n && (l = u, c = !0)
                            }
                        var d = Object(Rt.c)();
                        if (this.recordClickParagraph) {
                            var g = this.recordClickParagraph,
                                f = g.pos,
                                m = g.len,
                                v = g.id;
                            f === t && m === i && (d = v)
                        }
                        var b = {
                            id: d,
                            pos: t,
                            len: i,
                            basestyle: a.basestyle
                        };
                        return Dt.splice(l, 0, b), d
                    }, t.prototype.onTextChange = function(e, t, i) {
                        this.recordClickParagraphId();
                        for (var a, n = 1 === t.length && t.charCodeAt() === ht.o, o = 0; o < Dt.length; o++) {
                            var s = Dt[o],
                                r = s.pos + s.len;
                            if (i) {
                                if (s.pos === e && 1 === s.len) {
                                    s.len += t.length;
                                    continue
                                }
                                if (!n && s.pos === e) {
                                    s.len += t.length;
                                    continue
                                }
                                if (n && s.pos < e && r > e) {
                                    s.len = s.len + 1 - (r - e);
                                    continue
                                }
                            } else if (n) {
                                if (s.pos < e && r > e) {
                                    a = s, Dt.splice(o--, 1);
                                    continue
                                }
                                if (a && s.pos - 1 === e) {
                                    s.pos = a.pos, s.len += a.len - 1, s.id = a.id, a = void 0;
                                    continue
                                }
                            }
                            var l = [s];
                            Object(Mt.a)(e, t, i, l), l.length || Dt.splice(o--, 1)
                        }
                    }, t.prototype.onInsertText = function(e, t, i) {
                        this.onTextChange(t, i, !0)
                    }, t.prototype.onDeleteText = function(e, t, i) {
                        this.onTextChange(t, i, !1)
                    }, t.prototype.onGestureEvent = function(e, t) {
                        if (this.judgeIsExit()) return this.state.uilState;
                        var i = e.event,
                            a = e.type;
                        if (!this.isCanExecEvent(a)) return this.state.uilState;
                        if (t && this.data.doc.getSubDocType(t.position) != N.MainText) return this.state.uilState;
                        switch (a) {
                            case he.a.START:
                                this.onTouchStart(i, t)
                        }
                        return this.state.uilState
                    }, t.prototype.onMouseEvent = function(e, t) {
                        if (this.judgeIsExit()) return this.state.uilState;
                        var i = e.type;
                        if (!this.isCanExecEvent(i)) return this.state.uilState;
                        switch (i) {
                            case "mousemove":
                                this.onMousemove(e, t), this.handleCursor(t);
                                break;
                            case "click":
                                this.onGlobalClick(e)
                        }
                        return this.state.uilState
                    }, t.type = Re.a.AI_DOC_COMPOSING, t.events = [{
                        type: he.a.START,
                        target: Me.a.view,
                        flag: Me.b.gesture
                    }, {
                        type: "mousemove",
                        target: Me.a.view,
                        options: {
                            throttleParams: [16, {
                                trailing: !1
                            }]
                        },
                        flag: Me.b.native
                    }, {
                        type: "click",
                        target: Me.a.window,
                        options: {
                            listenerParams: {
                                capture: !0
                            }
                        },
                        flag: Me.b.native
                    }, {
                        type: ve.a.names.DOC_WORKSPACE_SCROLL,
                        target: Me.a.window,
                        flag: Me.b.native
                    }, {
                        type: ve.a.names.SELECTION_CHANGE_AND_CONTENT_UPDATED,
                        target: Me.a.window,
                        flag: Me.b.native
                    }, {
                        type: ve.a.docmap.ON_PANEL_OPEN,
                        target: Me.a.window,
                        flag: Me.b.native
                    }, {
                        type: ve.a.docmap.ON_PANEL_CLOSE,
                        target: Me.a.window,
                        flag: Me.b.native
                    }, {
                        type: ve.a.ai.AI_DOC_COMPOSING_PARAGRAPH_UIL,
                        target: Me.a.window,
                        flag: Me.b.native
                    }, {
                        type: ve.a.ai.AI_DOC_COMPOSING_STATUS_CHANGE,
                        target: Me.a.window,
                        flag: Me.b.native
                    }, {
                        type: ve.a.names.DOC_WORKSPACE_AFTER_RESIZE,
                        target: Me.a.window,
                        flag: Me.b.native
                    }, {
                        type: ve.a.names.DOC_TYPO_UPDATE_COMPONENT,
                        target: Me.a.window,
                        flag: Me.b.native
                    }, {
                        type: ve.a.zoom.ON_SCALING_CHANGE,
                        target: Me.a.window,
                        flag: Me.b.native
                    }], t
                }(me.a),
                zt = function(e) {
                    function t(e, i, a) {
                        return l()(this, t), h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a))
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "onEnd",
                        value: function(e, t, i) {
                            i.isSwiped || i.isLongTapped || i.isDoubleTap || i.isMultiTouch || ve.a.dispatchEvent(ve.a.names.ON_TEXT_FLOAT_MENU_SWITCH, {
                                visibleSwitch: !0,
                                throttleTime: he.d
                            }), !i.isSwiped && i.isLongTapped && this.manager.showContextMenuOnSelection(!0), e.cancelable && (i.isSwiped || this.workspace.adjustInputInVisibleArea(), e.preventDefault()), this.state.uilState = ge.a.DONE
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            var i = e.event,
                                a = e.type,
                                n = e.context;
                            switch (a) {
                                case he.a.END:
                                    this.onEnd(i, t, n)
                            }
                            return this.state.uilState
                        }
                    }], [{
                        key: "matchTriggerConditions",
                        value: function(e, t, i) {
                            var a = t.type,
                                n = t.context,
                                o = void 0 === n ? {} : n,
                                s = t.event && t.event.type,
                                r = e.data.selection.begin.position,
                                l = e.data.selection.end.position;
                            return !(a !== he.a.START || o.isDoubleTap || o.isTripleTap || "touchstart" !== s || !this.isTapOnSelection(e.uilManager, e.data.selection, i) || r === l)
                        }
                    }, {
                        key: "isTapOnSelection",
                        value: function(e, t, i) {
                            var a = t.begin,
                                n = t.end;
                            return (!t.activeShape || 1 !== Math.abs(a.position - n.position)) && e.isTapOnSelection(i)
                        }
                    }]), t
                }(me.a);
            zt.type = Re.a.SELECTION_HIGHLIGHT, zt.events = [{
                type: he.a.END,
                target: Me.a.view,
                flag: Me.b.gesture
            }];
            var Vt, Kt = zt,
                Xt = function(e) {
                    function t(e, i) {
                        return l()(this, t), h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i))
                    }
                    return m()(t, e), u()(t, [{
                        key: "loadModules",
                        value: function(e) {
                            return this.modules.get(e) || this.modules.set(e, new t.modulesMap[e](this, this.app, this.manager)), !0
                        }
                    }], [{
                        key: "matchTriggerConditions",
                        value: function(e, i, a) {
                            var n = null;
                            return a && a.isInComment ? null : (Object.keys(t.modulesMap).some((function(o) {
                                if (t.modulesMap[o].matchTriggerConditions(e, i, a)) return n = o, !0
                            })), n)
                        }
                    }]), t
                }(fe.a);
            Xt.modulesMap = (Vt = {}, se()(Vt, Gt.type, Gt), se()(Vt, bt.type, bt), se()(Vt, Kt.type, Kt), se()(Vt, Ke.type, Ke), se()(Vt, Be.type, Be), se()(Vt, mt.type, mt), se()(Vt, xe.type, xe), se()(Vt, et.type, et), se()(Vt, it.type, it), se()(Vt, Ct.type, Ct), se()(Vt, Pt.type, Pt), se()(Vt, nt.type, nt), se()(Vt, lt.type, lt), Vt), Xt.eventList = fe.a.getEventList(Xt);
            var Yt = Xt,
                Zt = i("b7da"),
                qt = (_.a.TEXT, _.a.TABLE_TEXT, _.a.TEXTFRAME, _.a.TASK_LIST, _.a.NUM_LIST, _.a.COOPER_SELECTION, _.a.HYPERLINK, _.a.TABLE_HYPERLINK, _.a.TEXTBOX_PAGE, new Map([
                    [_.a.DEFAULT, {
                        default: be.b.default
                    }],
                    [_.a.SCROLLBAR, {
                        default: be.b.default
                    }],
                    [_.a.SELECTION, {
                        default: be.b.default
                    }],
                    [_.a.TEXT, {
                        default: be.b.text
                    }],
                    [_.a.TEXT_FOOTENDNOTE_PLACEHOLDER, {
                        default: be.b.footnote_placeholder
                    }],
                    [_.a.COOPER_SELECTION, {
                        default: be.b.text
                    }],
                    [_.a.TASK_LIST, {
                        default: be.b.hand,
                        readonly: be.b.text
                    }],
                    [_.a.NUM_LIST, {
                        default: be.b.hand,
                        readonly: be.b.text
                    }],
                    [_.a.TABLE_TEXT, {
                        default: be.b.text
                    }],
                    [_.a.TABLE_HYPERLINK, {
                        default: be.b.text,
                        readonly: be.b.hand
                    }],
                    [_.a.TABLE_CELL_SELECT, {
                        default: be.b.cell_select,
                        readonly: be.b.text
                    }],
                    [_.a.TABLE_ROW_SELECT, {
                        default: be.b.row_select,
                        readonly: be.b.text
                    }],
                    [_.a.TABLE_COLUMN_SELECT, {
                        default: be.b.col_select,
                        readonly: be.b.text
                    }],
                    [_.a.TABLE_ROW_RESIZE, {
                        default: be.b.ns_resize,
                        readonly: be.b.text
                    }],
                    [_.a.TABLE_COLUMN_RESIZE, {
                        default: be.b.ew_resize,
                        readonly: be.b.text
                    }],
                    [_.a.SHAPE, {
                        default: be.b.move,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.CONTROL, {
                        default: be.b.hand,
                        readonly: be.b.hand,
                        limited: be.b.hand
                    }],
                    [_.a.SEPARATOR_LINE, {
                        default: be.b.grab,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.COOPER_SELECTION_SHAPE, {
                        default: be.b.move,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_RESIZE_TL, {
                        default: be.b.nw_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_RESIZE_TM, {
                        default: be.b.n_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_RESIZE_TR, {
                        default: be.b.ne_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_RESIZE_RM, {
                        default: be.b.e_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_RESIZE_BR, {
                        default: be.b.se_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_RESIZE_BM, {
                        default: be.b.s_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_RESIZE_BL, {
                        default: be.b.sw_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_RESIZE_LM, {
                        default: be.b.w_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_CLIP_TL, {
                        default: be.b.nw_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_CLIP_TM, {
                        default: be.b.n_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_CLIP_TR, {
                        default: be.b.ne_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_CLIP_RM, {
                        default: be.b.e_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_CLIP_BR, {
                        default: be.b.se_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_CLIP_BM, {
                        default: be.b.s_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_CLIP_BL, {
                        default: be.b.sw_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_CLIP_LM, {
                        default: be.b.w_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_CLIP_SOURCE_TL, {
                        default: be.b.nw_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_CLIP_SOURCE_TM, {
                        default: be.b.n_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_CLIP_SOURCE_TR, {
                        default: be.b.ne_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_CLIP_SOURCE_RM, {
                        default: be.b.e_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_CLIP_SOURCE_BR, {
                        default: be.b.se_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_CLIP_SOURCE_BM, {
                        default: be.b.s_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_CLIP_SOURCE_BL, {
                        default: be.b.sw_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.SHAPE_CLIP_SOURCE_LM, {
                        default: be.b.w_resize,
                        readonly: be.b.default,
                        limited: be.b.default
                    }],
                    [_.a.HYPERLINK, {
                        default: be.b.text,
                        readonly: be.b.hand
                    }],
                    [_.a.TEXTBOX_PAGE, {
                        default: be.b.text
                    }],
                    [_.a.TEXTFRAME, {
                        default: be.b.text
                    }],
                    [_.a.TICKCHAR, {
                        default: be.b.default,
                        readonly: be.b.text
                    }]
                ]));
            var Qt = function(e) {
                function t(e, i, a) {
                    return l()(this, t), h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a))
                }
                return m()(t, e), u()(t, null, [{
                    key: "getConcernEvents",
                    value: function() {
                        return t.events
                    }
                }]), u()(t, [{
                    key: "isMiddlePoint",
                    value: function(e) {
                        return /SHAPE_RESIZE_(L|R|T|B)M/.test(e)
                    }
                }, {
                    key: "execute",
                    value: function(e, i) {
                        if (i && this.isRestrictEditMode) {
                            if (!this.checkIsInContentControl(i.position) && this.checkIsOutTextFormField()) return this.initialState.uilState;
                            if (i.isInTable) {
                                var a = i.tableInfos.tableRange,
                                    n = i.ctrlInfos[0],
                                    o = n.begin,
                                    s = n.end;
                                if (o >= a.begin && s < a.end) return this.initialState.uilState
                            }
                        }
                        return g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "execute", this).call(this, e, i)
                    }
                }, {
                    key: "getCursorMapParams",
                    value: function(e) {
                        return {
                            isReadOnly: this.app.isReadOnly(),
                            isLimited: this.app.isWebMode() && e.shapeInfo && !e.shapeInfo.isEmbedding
                        }
                    }
                }, {
                    key: "onMouseEvent",
                    value: function(e, t) {
                        var i = window.APP.data.selection.activeShape;
                        if ("mousemove" === e.type) {
                            var a = t.shapeResizeType ? t.shapeResizeType : t.type;
                            if (a === _.a.TEXT || a === _.a.TABLE_TEXT) {
                                var n = t && t.glyphGroupInfo;
                                n && Object(wt.a)(n) && !t.isFuzzyHit && (a = _.a.TEXT_FOOTENDNOTE_PLACEHOLDER)
                            } else a === _.a.SHAPE && t.shapeInfo && t.shapeInfo.shape && t.shapeInfo.shape.isSeparatorLine && (a = _.a.SEPARATOR_LINE);
                            if (t.type === _.a.SHAPE && t.shapeInfo && t.shapeInfo.shape && t.shapeInfo.shape.isJdeControl() && t.shapeInfo.shape.isRenderDomJde() && (a = _.a.CONTROL), a !== this.state.hitResultType && !(this.isMiddlePoint(a) && i && i.isWebshape)) {
                                var o = function() {
                                    var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : _.a.DEFAULT,
                                        t = arguments[1],
                                        i = qt.get(e) || {},
                                        a = void 0;
                                    switch (!0) {
                                        case t.isReadOnly:
                                            a = i.readonly || i.default;
                                            break;
                                        case t.isLimited:
                                            a = i.limited || i.default;
                                            break;
                                        default:
                                            a = i.default
                                    }
                                    return a || be.b.default
                                }(a, this.getCursorMapParams(t));
                                this.workspace.toggleContainerPointerStyle(o), this.state.hitResultType = a
                            }
                        }
                        return this.state.uilState
                    }
                }, {
                    key: "initialState",
                    get: function() {
                        return {
                            uilState: ge.a.CONTINUE,
                            hitResultType: ""
                        }
                    }
                }]), t
            }(me.a);
            Qt.events = [{
                type: "mousemove",
                target: Me.a.view,
                options: {
                    throttleParams: [16, {
                        trailing: !1
                    }]
                },
                flag: Me.b.native
            }];
            var Jt = Qt,
                $t = function(e) {
                    function t(e, i, a) {
                        return l()(this, t), h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a))
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "execute",
                        value: function(e, i) {
                            return i && this.isRestrictEditMode && !this.checkIsInContentControl(i.position) ? this.initialState.uilState : g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "execute", this).call(this, e, i)
                        }
                    }, {
                        key: "initState",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "initState", this).call(this), this.tipHeight = 22, this.updateDelay = 100
                        }
                    }, {
                        key: "adjustCoopSelTipPos",
                        value: function(e, t) {
                            var i = this.app.workspace.config.zoom,
                                a = this.workspace.element.cacheDOMAttr,
                                n = a.scrollLeft,
                                o = a.scrollTop,
                                s = a.rect,
                                r = document.body.cacheDOMAttr.clientHeight - this.tipHeight,
                                l = s.top,
                                c = e + this.app.workspace.getZoomDiff() / i - n / i,
                                u = t - o / i + l / i;
                            return c < 0 && (c = 0), u > r && (u = r), {
                                left: c,
                                top: u
                            }
                        }
                    }, {
                        key: "isUpdateNeeded",
                        value: function(e) {
                            return !this.state.pos || (!this.state.pos || e.left !== this.state.pos.left || e.top !== this.state.pos.top)
                        }
                    }, {
                        key: "show",
                        value: function(e, t, i) {
                            this.workspace.coopSelTip.update(!0, e, t, i)
                        }
                    }, {
                        key: "hide",
                        value: function() {
                            if (this.state.visible) {
                                var e = this.state,
                                    t = e.pos,
                                    i = e.username,
                                    a = e.color,
                                    n = t.left,
                                    o = t.top;
                                this.workspace.coopSelTip.update(!1, {
                                    left: n,
                                    top: o
                                }, i, a), this.state.visible = !1, this.state.pos = null
                            }
                        }
                    }, {
                        key: "onMouseEvent",
                        value: function(e, t) {
                            var i = e.type,
                                a = e.target;
                            if ("mousemove" === i)
                                if (t.type === _.a.COOPER_SELECTION) {
                                    if (!this.app.isCooperationMode) return void this.hide();
                                    if (!this.checkIsInTextPage(a)) return;
                                    var n = t.pos2layoutpage,
                                        o = t.username,
                                        s = t.color,
                                        r = this.adjustCoopSelTipPos(n.x, n.y),
                                        l = r.left,
                                        c = r.top,
                                        u = this.app.workspace.config.zoom;
                                    if (l *= u, c *= u, !this.isUpdateNeeded({
                                            left: l,
                                            top: c
                                        })) return;
                                    this.hide(), this.show({
                                        left: l,
                                        top: c
                                    }, o, s), this.state.pos = {
                                        left: l,
                                        top: c
                                    }, this.state.color = s, this.state.visible = !0, this.state.username = o
                                } else this.app.isCooperationMode && this.hide();
                            return this.state.uilState
                        }
                    }, {
                        key: "onWindowEvent",
                        value: function(e, t) {
                            return "scroll" === e.type && this.app.isCooperationMode && this.hide(), this.state.uilState
                        }
                    }, {
                        key: "checkIsInTextPage",
                        value: function(e) {
                            var t = e.ownerSVGElement,
                                i = "";
                            return t && "svg" === t.tagName ? i = t.getAttribute("class") : "svg" === e.tagName && (i = e.getAttribute("class")), !!/\btext-page\b/.test(i)
                        }
                    }]), t
                }(me.a);
            $t.events = [{
                type: "mousemove",
                target: Me.a.view,
                options: {
                    throttleParams: [16, {
                        trailing: !1
                    }]
                },
                flag: Me.b.native
            }, {
                type: "scroll",
                target: Me.a.workspaceElement,
                options: {
                    throttleParams: [16, {
                        trailing: !1
                    }]
                },
                flag: Me.b.native
            }];
            var ei = $t,
                ti = i("4e3b"),
                ii = i.n(ti),
                ai = i("6456"),
                ni = i.n(ai),
                oi = i("117f"),
                si = i("793a"),
                ri = _.a.TABLE_COLUMN_RESIZE,
                li = _.a.TABLE_ROW_RESIZE,
                ci = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        return n.isSelectedIntactArea = function() {
                            var e = n.state,
                                t = e.selInfo,
                                i = e.table,
                                a = e.activeTableAreaRect,
                                o = t.columnSelected,
                                s = void 0 !== o && o,
                                r = t.rowSelected,
                                l = void 0 !== r && r,
                                c = t.tableSelected,
                                u = void 0 !== c && c,
                                p = t.isCellsContinuous;
                            return !(!s && !l || u) && (!(!(void 0 !== p && p) || !a) && !!Pe(t, i))
                        }, n._updateTableMenus = function(e) {
                            if (n.isTableNonEditable) n.hideOperationBox();
                            else if ((n.selection.selInfo && n.selection.selInfo.getSelectionInfo() || {}).inTable) {
                                var t = n.selection,
                                    i = t.begin,
                                    a = t.end,
                                    o = (i.position <= a.position ? i : a).pos,
                                    s = o.posX,
                                    r = o.posY + Math.max(o.charHeight / 2, 1),
                                    l = n.manager.hit({
                                        type: ce.a.TABLE,
                                        pos: {
                                            x: s,
                                            y: r
                                        }
                                    });
                                l.isInTable ? (n.calcContextState(l), n.showOperationBox(), n.hideResizeHighlight()) : n.hideOperationBox()
                            } else n.hideOperationBox()
                        }, n._throttleUpdateTableMenus = window.utils.Lodash.throttle(n._updateTableMenus, 80, {
                            trailing: !0
                        }), n._throttleUpdateCellBox = window.utils.Lodash.throttle((function() {
                            var e = n.workspace.tableFloatMenus;
                            e && e.updateCellDragHandler()
                        }), 16, {
                            trailing: !0
                        }), n.onMouseUpOutside = function(e) {
                            var t = n.state.backupHitResult;
                            n.handleMouseUp(e, t), document.removeEventListener("mouseup", n.onMouseUpOutside)
                        }, n.attachMouseUpListener = function() {
                            document.addEventListener("mouseup", n.onMouseUpOutside)
                        }, n.updateTouchMode = window.utils.Lodash.throttle((function(e) {
                            n.state.touchMode = e, n.workspace.tableFloatMenus.update({
                                touchMode: e
                            })
                        }), 80), n.selection.attachObserver(n), n
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return [].concat(s()(t.events), s()(t.preferredEvents))
                        }
                    }]), u()(t, [{
                        key: "clearAll",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "clearAll", this).call(this), this.selection.detachObserver(this)
                        }
                    }, {
                        key: "execute",
                        value: function(e, i) {
                            if (!window.APP.isCompareMode) {
                                if (i && this.isRestrictEditMode) {
                                    if (!this.checkIsInContentControl(i.position)) return this.initialState.uilState;
                                    if (i.isInTable) {
                                        var a = i.tableInfos.tableRange,
                                            n = i.ctrlInfos[0],
                                            o = n.begin,
                                            s = n.end;
                                        if (o >= a.begin && s < a.end) return this.initialState.uilState
                                    }
                                }
                                return g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "execute", this).call(this, e, i)
                            }
                        }
                    }, {
                        key: "calcContextState",
                        value: function(e) {
                            var t = e.tableInfos,
                                i = e.hotSpot,
                                a = e.type,
                                o = t.table,
                                s = t.tableProps,
                                r = t.tableRange,
                                l = t.tableLineRange,
                                c = t.textLineRange,
                                u = t.isBeginPartOfTable,
                                p = t.isEndPartOfTable,
                                h = t.rect,
                                d = t.tOffsetXRange,
                                g = t.resizeHighlightLength,
                                f = t.tableLine,
                                m = h.tableRect,
                                v = h.rowRect,
                                b = h.rowRects,
                                y = h.columnRects,
                                C = h.viewOffset,
                                _ = this.workspace.config.zoom,
                                E = {
                                    width: this.data.typoinfo.width,
                                    height: this.data.typoinfo.height * _
                                },
                                w = this.app.isWebMode() ? {
                                    top: 0,
                                    bottom: E.height,
                                    left: 0,
                                    right: this.data.typoinfo.width * _
                                } : h.outerRect,
                                T = {
                                    left: m.left,
                                    top: m.top,
                                    width: m.size.width,
                                    height: m.size.height
                                },
                                S = m.size || {},
                                O = this.state.highlightType || {};
                            a === ri ? O.resize = I.j.COLUMN : a === li && (O.resize = I.j.ROW);
                            var P = this.selection.getNormalRange(),
                                k = r && P.pos >= r.begin && P.pos + P.len <= r.end,
                                A = !!f.host.isWrapTable;
                            this.state = n()({}, this.state, {
                                table: o,
                                tableProps: s,
                                textLineRange: c || this.state.textLineRange,
                                tableLineRange: l || this.state.tableLineRange,
                                tableRange: r || this.state.tableRange,
                                size: S,
                                hotSpot: i,
                                rowRect: v,
                                rowRects: b,
                                columnRects: y,
                                outerRect: E,
                                layoutRect: w,
                                viewOffset: C,
                                highlightType: O,
                                resizeHighlightLength: g,
                                operationBoxPos: T,
                                tOffsetXRange: d,
                                isBeginPartOfTable: u,
                                isEndPartOfTable: p,
                                tablePos: r.begin,
                                isSelInTable: k,
                                isWrapTable: A
                            })
                        }
                    }, {
                        key: "setTableHiddenTimeout",
                        value: function() {
                            var e = this;
                            this.state.isTableMenusVisible && !this.state.tableHiddenTimeout && !this.state.isKeepActive && !this.state.touchMode && (this.state.tableHiddenTimeout = setTimeout((function() {
                                e.hideOperationBox(), e.state.tableHiddenTimeout = null
                            }), I.i))
                        }
                    }, {
                        key: "_shouldAutoFocus",
                        value: function() {
                            return !this.app.appApi.usingSoftKeyboard()
                        }
                    }, {
                        key: "clearTableHiddenTimeout",
                        value: function() {
                            this.state.tableHiddenTimeout && (clearTimeout(this.state.tableHiddenTimeout), this.state.tableHiddenTimeout = null)
                        }
                    }, {
                        key: "setResizeHighlightTimeout",
                        value: function() {
                            var e = this;
                            this.state.isTableMenusVisible && !this.state.resizeHighlightTimeout && (this.state.isResizeHighlighted ? this.showResizeHighlight() : this.state.resizeHighlightTimeout = setTimeout((function() {
                                e.showResizeHighlight(), e.state.resizeHighlightTimeout = null
                            }), I.n))
                        }
                    }, {
                        key: "clearResizeHighlightTimeout",
                        value: function() {
                            this.state.resizeHighlightTimeout && (clearTimeout(this.state.resizeHighlightTimeout), this.state.resizeHighlightTimeout = null)
                        }
                    }, {
                        key: "handleTableSelection",
                        value: function() {
                            var e = this.selection.selInfo.getSelectionInfo() || {},
                                t = this.selection.getNormalRanges(),
                                i = e.columnSelected,
                                a = void 0 !== i && i,
                                o = e.rowSelected,
                                s = void 0 !== o && o,
                                r = e.tableSelected,
                                l = void 0 !== r && r,
                                c = e.inTable,
                                u = e.begin,
                                p = e.end,
                                h = e.wholeCellSelected,
                                d = void 0 !== h && h,
                                g = e.minLevel,
                                f = this.state,
                                m = f.table,
                                v = f.tableRange,
                                b = f.operationBoxPos,
                                y = f.outerRect,
                                C = f.layoutRect,
                                _ = f.size,
                                E = f.tOffsetXRange,
                                w = f.isBeginPartOfTable,
                                T = f.isEndPartOfTable,
                                S = f.rowRects,
                                I = f.columnRects,
                                O = f.viewOffset,
                                P = g > 1;
                            P && (a = !1, s = !1, l = !1);
                            var k = {
                                ranges: t,
                                rowSelected: s,
                                columnSelected: a,
                                tableSelected: l,
                                cellSelected: !P && (d || s || a)
                            };
                            if (c && v && u >= v.begin && p <= v.end) {
                                var A = Ee(this.workspace, m, S, I, k);
                                this.state.activeTableAreaRect = A.activeTableAreaRect, this.state.selInfo = e;
                                var R = !this.state.isStartSelects && this.isSelectedIntactArea(),
                                    M = m && m.currentPageTableLines,
                                    L = M && M[0].range.begin,
                                    x = this.data.doc.getSubDocType(L) === N.MainText;
                                if (this.state.canRowOrColDrag = R, this.workspace.tableFloatMenus.update({
                                        canRowOrColDrag: R,
                                        canTableDrag: x
                                    }), (a || s) && !l) return this.showDecreaseBtn(e, n()({
                                    selContext: k
                                }, A)), !0;
                                this.state.isTableMenusVisible = !0, this.state.isDecreaseBtnVisible = !1;
                                var D = Pe(e, m);
                                return this.workspace.tableFloatMenus.update(n()({
                                    selContext: k,
                                    operationBoxPos: b,
                                    layoutRect: C,
                                    viewOffset: O,
                                    outerRect: y,
                                    size: _,
                                    tOffsetXRange: E,
                                    isBeginPartOfTable: w,
                                    isEndPartOfTable: T
                                }, A, {
                                    isSelInTable: !0,
                                    showContextMenu: k.cellSelected,
                                    showDecreaseBtn: !1,
                                    showOperationBox: !0,
                                    isResizeLine: !1,
                                    isScroll: !1,
                                    currentTableBegin: v.begin,
                                    isTableRegular: D
                                })), !0
                            }
                            return !1
                        }
                    }, {
                        key: "showOperationBox",
                        value: function() {
                            var e = this.state,
                                t = e.operationBoxPos,
                                i = e.layoutRect,
                                a = e.outerRect,
                                n = e.size,
                                o = e.tOffsetXRange,
                                s = e.isSelInTable,
                                r = e.isBeginPartOfTable,
                                l = e.isEndPartOfTable,
                                c = e.rowRects,
                                u = e.columnRects,
                                p = e.viewOffset,
                                h = e.table,
                                d = e.tableRange;
                            if (!this.state.tableMenusVisibleDelay) {
                                var g = d || {},
                                    f = g.begin,
                                    m = g.end,
                                    v = Object(k.f)("range") || {},
                                    b = v.begin,
                                    y = v.end,
                                    C = f === b && m === y;
                                if (!Object(k.m)() || Object(k.f)("range") && C || (Object(k.n)("range", d), window.APP.workspace.throttleForceRefresh()), !this.handleTableSelection()) {
                                    this.state.isTableMenusVisible = !0;
                                    var _ = h && h.currentPageTableLines,
                                        E = _ && _[0].range.begin,
                                        w = this.data.doc.getSubDocType(E) === N.MainText;
                                    this.workspace.tableFloatMenus.update({
                                        operationBoxPos: t,
                                        rowRects: c,
                                        columnRects: u,
                                        layoutRect: i,
                                        viewOffset: p,
                                        outerRect: a,
                                        size: n,
                                        tOffsetXRange: o,
                                        isBeginPartOfTable: r,
                                        isEndPartOfTable: l,
                                        isSelInTable: s,
                                        selContext: {
                                            rowSelected: !1,
                                            columnSelected: !1,
                                            tableSelected: !1
                                        },
                                        isResizeLine: !1,
                                        showOperationBox: !0,
                                        showDecreaseBtn: !1,
                                        showContextMenu: !1,
                                        currentTableBegin: E,
                                        canTableDrag: w
                                    })
                                }
                            }
                        }
                    }, {
                        key: "hideOperationBox",
                        value: function() {
                            var e = this,
                                t = this.state,
                                i = t.isStartSelects,
                                a = t.isStartDragRowCol;
                            i || a || this.state.isTableMenusVisible && (this.clearTableHiddenTimeout(), this.state.isTableMenusVisible = !1, this.state.isDecreaseBtnVisible = !1, this.state.isResizeHighlighted = !1, this.state.highlightState = {
                                showResizeHighlight: !1
                            }, this.state.tableMenusVisibleDelay = !0, this.state.isKeepActive = !1, Object(k.m)() && Object(k.f)("range") && (Object(k.n)("range", null), window.APP.workspace.throttleForceRefresh()), this.workspace.tableFloatMenus.update({
                                showOperationBox: !1,
                                showDecreaseBtn: !1,
                                highlightState: this.state.highlightState,
                                isStartSelects: !1
                            }), setTimeout((function() {
                                e.state.tableMenusVisibleDelay = !1
                            }), 200), this.startSelectsFromBar(!1))
                        }
                    }, {
                        key: "hideResizeHighlight",
                        value: function() {
                            this.state.isTableMenusVisible && this.state.isResizeHighlighted && (this.state.isResizeHighlighted = !1, this.state.highlightState = n()({}, this.state.highlightState, {
                                showResizeHighlight: !1
                            }), this.workspace.tableFloatMenus.update({
                                showOperationBox: !0,
                                isResizeLine: !1,
                                highlightState: this.state.highlightState
                            }))
                        }
                    }, {
                        key: "showResizeHighlight",
                        value: function() {
                            var e = this.state,
                                t = e.highlightType,
                                i = e.hotSpot,
                                a = e.operationBoxPos,
                                o = e.size,
                                s = e.resizeHighlightLength,
                                r = e.rowRect,
                                l = e.layoutRect,
                                c = e.isSelInTable,
                                u = this.app.isWebMode() ? this.workspace.config.zoom : 1;
                            if (t && void 0 !== t.resize && i) {
                                var p = {},
                                    h = void 0;
                                t.resize === I.j.ROW ? (p.top = "bottom" !== i.key ? i.top : i.bottom, h = (l.right - l.left) / u, r && (p.left = r.left)) : (p.left = "right" !== i.key ? i.left : i.right, p.top = Math.round(a.top), h = (l.bottom - l.top) / u), this.state.isResizeHighlighted = !0, this.state.highlightState = n()({}, this.state.highlightState, {
                                    showResizeHighlight: !0,
                                    resizeHighlightPos: p,
                                    resizeHighlightType: t.resize,
                                    resizeHighlightLength: s,
                                    positionHighlightLength: h
                                }), Number.isNaN(p.left) || Number.isNaN(p.top) || this.workspace.tableFloatMenus.update({
                                    showOperationBox: !0,
                                    highlightState: this.state.highlightState,
                                    isSelInTable: c,
                                    operationBoxPos: a,
                                    size: o
                                })
                            }
                        }
                    }, {
                        key: "showAdjustHighlight",
                        value: function() {
                            var e = this.state,
                                t = e.operationBoxPos,
                                i = e.layoutRect,
                                a = e.size,
                                n = this.workspace.container.cacheDOMAttr.scrollTop,
                                o = this.workspace.config.zoom,
                                s = i.top - n,
                                r = (i.bottom - i.top) / (this.app.isWebMode() ? o : 1);
                            this.workspace.tableFloatMenus.update({
                                showAdjustHighlight: !0,
                                adjustColumnInfo: {
                                    left: t.left,
                                    right: t.left + a.width,
                                    top: s,
                                    height: r
                                }
                            })
                        }
                    }, {
                        key: "hideAdjustHighlight",
                        value: function() {
                            this.workspace.tableFloatMenus.update({
                                showAdjustHighlight: !1
                            })
                        }
                    }, {
                        key: "setAdjustHighlightHiddenTimeout",
                        value: function() {
                            var e = this;
                            setTimeout((function() {
                                e.hideAdjustHighlight()
                            }), I.a)
                        }
                    }, {
                        key: "showDecreaseBtn",
                        value: function(e, t) {
                            var i = e.topRects,
                                a = e.leftRects,
                                o = e.columnSelected,
                                s = e.rowSelected,
                                r = this.state,
                                l = r.outerRect,
                                c = r.operationBoxPos,
                                u = r.size,
                                p = r.tOffsetXRange,
                                h = r.isBeginPartOfTable,
                                d = r.isEndPartOfTable,
                                g = r.rowRects,
                                f = r.columnRects,
                                m = r.viewOffset,
                                v = r.table,
                                b = {};
                            switch (!0) {
                                case o && i instanceof Array:
                                    var y = Number.MAX_SAFE_INTEGER,
                                        C = 0,
                                        _ = i[0].top;
                                    i.forEach((function(e) {
                                        y = Math.min(e.left, y), C += e.width
                                    })), b.type = I.j.COLUMN, b.left = y + C / 2, b.top = Math.max(_, t.activeTableAreaRect.top);
                                    break;
                                case s && a instanceof Array:
                                    var E = Number.MAX_SAFE_INTEGER,
                                        w = 0,
                                        T = a[0].left;
                                    a.forEach((function(e) {
                                        E = Math.min(e.top, E), w += e.height
                                    })), b.type = I.j.ROW, b.left = T, b.top = E + w / 2;
                                    break;
                                default:
                                    return
                            }
                            this.state.isTableMenusVisible = !0, this.state.isDecreaseBtnVisible = !0, this.state.decreaseBtnPos = b;
                            var S = s || o && Pe(e, v);
                            this.workspace.tableFloatMenus.update(n()({
                                isBeginPartOfTable: h,
                                isEndPartOfTable: d,
                                decreaseBtnPos: b,
                                outerRect: l,
                                operationBoxPos: c,
                                viewOffset: m,
                                columnRects: f,
                                rowRects: g,
                                size: u,
                                tOffsetXRange: p
                            }, t, {
                                isSelInTable: !0,
                                showContextMenu: t.selContext.cellSelected,
                                showOperationBox: !0,
                                showDecreaseBtn: S,
                                isResizeLine: !1
                            }))
                        }
                    }, {
                        key: "handleSelectByShortcut",
                        value: function(e) {
                            var t = e.index,
                                i = e.selectType,
                                a = e.isContinuous,
                                n = this.state,
                                o = n.table,
                                r = n.selInfo,
                                l = void 0 === r ? {} : r,
                                c = l.columnSelected,
                                u = void 0 !== c && c,
                                p = l.rowSelected,
                                h = void 0 !== p && p,
                                d = i === I.j.COLUMN;
                            if (!u && !h || u && d || h && !d) {
                                var g = [];
                                (u || h) && (g = we(null, o, {
                                    isColumn: d,
                                    isRow: !d
                                }).selectedIndex);
                                var f = [],
                                    m = g.indexOf(t);
                                if (a)
                                    if (-1 === m) {
                                        var v = [].concat(s()(g), [t]),
                                            b = Math.min.apply(Math, s()(v)),
                                            y = Math.max.apply(Math, s()(v));
                                        f = Oe(b, y)
                                    } else f = Oe(g[0], t);
                                0 !== f.length && this.select({
                                    type: i,
                                    index: f
                                })
                            }
                        }
                    }, {
                        key: "startDragRowCol",
                        value: function(e) {
                            var t = e.isStart,
                                i = e.dragType,
                                a = void 0 === i ? "" : i,
                                n = e.mouseStartPos,
                                o = void 0 === n ? {} : n,
                                s = e.moveOutsideTable,
                                r = void 0 !== s && s;
                            if (this.state.isStartDragRowCol = t, t) {
                                var l = this.state,
                                    c = l.tablePos,
                                    u = l.table,
                                    p = u.isBeginPartOfTable,
                                    h = u.isEndPartOfTable,
                                    d = a === I.j.COLUMN,
                                    g = we(null, u, {
                                        isColumn: d,
                                        isRow: !d
                                    }).selectedIndex,
                                    f = {
                                        startIndex: g[0],
                                        endIndex: g[g.length - 1]
                                    };
                                this.state.isStartSelects = !1, this.state.curTable = {
                                    selected: f,
                                    moveOutsideTable: r,
                                    dragType: a,
                                    isBeginPartOfTable: p,
                                    isEndPartOfTable: h,
                                    pos: c,
                                    startPos: o
                                }, this.attachMouseUpListener(), this.workspace.toggleContainerPointerStyle(be.b.grabbing)
                            } else ve.a.dispatchEvent(ve.a.table.ON_TABLE_DRAG_END_COLUMN_OR_ROW), this.state.uilState = ge.a.DONE;
                            this.workspace.tableFloatMenus.update({
                                isStartDragRowCol: t
                            })
                        }
                    }, {
                        key: "isAllowed2Insert",
                        value: function(e, t) {
                            if (e < 0) return !1;
                            var i = this.state,
                                a = i.table,
                                n = a.currentPageTableLines,
                                o = a.wholeTableLines,
                                s = i.rowRects,
                                r = i.columnRects,
                                l = i.curTable.selected,
                                c = l.startIndex,
                                u = l.endIndex;
                            if (e >= c && e <= u + 1) return !1;
                            if (0 === e || e === (t ? r : s).length) return !0;
                            var p = e > u ? e - 1 : e,
                                h = !0,
                                d = e < c;
                            if (t) {
                                var g = n[0].tablecells[p];
                                n.some((function(e, t) {
                                    if (0 !== t) return e.tablecells.some((function(e) {
                                        if (d && e.rect.right === g.rect.right && e.rect.left < g.rect.left || !d && e.rect.left === g.rect.left && e.rect.right > g.rect.right) return h = !1, !0
                                    })), !h || void 0
                                }))
                            } else {
                                var f = -1;
                                (this.app.isWebMode() ? o : n).some((function(e) {
                                    var i = e.tablecells,
                                        a = w()(i, 1)[0];
                                    if (-1 !== f && a.merge_type && a.merge_type !== T.e.FIRST || f++, p === f && i.some((function(e) {
                                            if (a.merge_type === T.e.MIDDLE) return !0;
                                            var i = !(d || a.merge_type && a.merge_type !== T.e.LAST || e.merge_type !== T.e.FIRST),
                                                n = e.merge_type === T.e.MIDDLE,
                                                o = d && (!a.merge_type || a.merge_type === T.e.FIRST) && e.merge_type === T.e.LAST;
                                            return !t && (i || n || o) ? (h = !1, !0) : void 0
                                        })), !h) return !0
                                }))
                            }
                            return h
                        }
                    }, {
                        key: "onDragRowCol",
                        value: function(e, t) {
                            if (this.state.isStartDragRowCol && this.isInSameTable() && this.state.canRowOrColDrag) {
                                var i = this.state,
                                    a = i.curTable,
                                    n = i.rowRects,
                                    o = i.columnRects,
                                    r = i.operationBoxPos,
                                    l = i.activeTableAreaRect,
                                    c = i.table,
                                    u = a.dragType,
                                    p = a.startPos,
                                    h = c.wholeTableLines,
                                    d = c.isEndPartOfTable,
                                    g = this.workspace.getScaleValue(),
                                    f = this.workspace.getZoomDiff() - (window.APP.isWebMode() ? this.workspace.horizontalCenterOffset : 0),
                                    m = (l.left - f) / g,
                                    v = l.top / g,
                                    b = m + (l.right - l.left) / g,
                                    y = v + (l.bottom - l.top) / g,
                                    C = this.workspace.element.cacheDOMAttr,
                                    _ = C.scrollTop,
                                    E = C.scrollLeft,
                                    w = this._getEventPos(e);
                                if (w) {
                                    var T = (p.x - w.pageX - E) / g,
                                        S = (p.y - w.pageY - _) / g,
                                        O = u === I.j.COLUMN,
                                        P = [].concat(s()(O ? o : n)),
                                        k = P[0];
                                    P.unshift({
                                        left: O ? k.left + 2 : k.left,
                                        top: O ? k.top : k.top + 2,
                                        bottom: O ? k.bottom : k.top,
                                        right: O ? k.left : k.right,
                                        height: 2,
                                        width: 2
                                    });
                                    var A = b - m,
                                        N = y - v,
                                        R = m - T,
                                        M = v - S,
                                        L = r.left + r.width,
                                        x = r.top + r.height,
                                        D = R > L - A ? L - A : R,
                                        H = O ? R < r.left ? r.left : D : m,
                                        B = M > x - N ? x - N : M,
                                        F = O ? v : M < r.top ? r.top : B,
                                        U = S > 0,
                                        W = T > 0,
                                        j = -1,
                                        G = this.data.typoinfo.viewOffset,
                                        z = {
                                            x: t.pos.x - G.x,
                                            y: t.pos.y - G.y
                                        };
                                    if (O) {
                                        var V = z.x;
                                        V < r.left ? j = 0 : V > L ? j = P.length - 1 : P.some((function(e, t) {
                                            return 0 !== t && (V >= e.left && V < e.right ? (j = W ? t - 1 : t, !0) : void 0)
                                        }))
                                    } else {
                                        var K = z.y;
                                        K < r.top ? j = 0 : K > x ? j = P.length - 1 : P.some((function(e, t) {
                                            return 0 !== t && (K >= e.top && K <= e.bottom ? (j = U ? t - 1 : t, !0) : void 0)
                                        }))
                                    }
                                    var X = h.reduce((function(e, t) {
                                            return e + t.rect.height
                                        }), 0),
                                        Y = {
                                            width: A,
                                            height: O ? X : N,
                                            left: H,
                                            top: O && d ? F - (X - N) : F
                                        },
                                        Z = this.isAllowed2Insert(j, O) ? j : -1;
                                    this.state.curTable.insertIndex = Z, ve.a.dispatchEvent(ve.a.table.ON_TABLE_DRAG_COLUMN_OR_ROW, {
                                        columnRects: O ? P : o,
                                        rowRects: O ? n : P,
                                        boxPos: r,
                                        dragType: u,
                                        insertIndex: Z,
                                        previewRect: Y,
                                        offsetX: T,
                                        offsetY: S
                                    })
                                }
                            }
                        }
                    }, {
                        key: "getInsertPos",
                        value: function(e, t) {
                            var i = this,
                                a = this.state,
                                n = a.table,
                                o = n.currentPageTableLines,
                                s = n.wholeTableLines,
                                r = t > a.curTable.selected.endIndex,
                                l = r ? t - 1 : t,
                                c = null;
                            if (e) {
                                var u = o[0].tablecells[l];
                                c = u.cell_page.range.pos
                            } else {
                                var p = 0;
                                (this.app.isWebMode() ? s : o).some((function(e) {
                                    var t = w()(e.tablecells, 1)[0],
                                        a = t.merge_type === T.e.FIRST,
                                        n = t.merge_type === T.e.MIDDLE || t.merge_type === T.e.LAST;
                                    if (0 === p || !n) {
                                        if (p === l) {
                                            var o = e.range,
                                                s = o.begin,
                                                u = o.end;
                                            if (r && a) {
                                                var h = Te(t);
                                                if (h && h.parent) {
                                                    var d = h.parent;
                                                    c = d.range.begin
                                                }
                                            } else if (n) {
                                                var g = Object(k.h)(i.data.doc, s, u, 0).tapx;
                                                c = g.begin
                                            } else c = s;
                                            return !0
                                        }
                                        p++
                                    }
                                    return !1
                                }))
                            }
                            return c
                        }
                    }, {
                        key: "afterDragRowCol",
                        value: function(e, t, i) {
                            var a = this,
                                n = this.selection.getNormalRanges(),
                                o = this.data.doc.getDataLogic("final").specTable.getTapx(t).end;
                            return function(s) {
                                if (s.success) {
                                    var r = a.state,
                                        l = r.curTable,
                                        c = r.tableProps,
                                        u = r.columnRects,
                                        p = n.sort((function(e, t) {
                                            return e.pos - t.pos
                                        }))[0],
                                        h = l.selected.startIndex,
                                        d = e < h;
                                    if (i) {
                                        var g = w()(c, 1)[0].cellDatas,
                                            f = e === u.length ? g[g.length - 1].end - p.len : g[e].begin - p.len,
                                            m = d ? g[e].begin : f,
                                            v = m + p.len - 1,
                                            b = Object(k.a)(a.data.doc, m, v, 1).ranges;
                                        a.selection.setRanges(b, {
                                            isSend: !0,
                                            preventScroll: !0,
                                            applyFormat: !0,
                                            preventFocus: !a._shouldAutoFocus()
                                        })
                                    } else {
                                        var y = d ? t : o - p.len,
                                            C = y + p.len;
                                        if (y < 0 || C < 0) return;
                                        a.selection.setPosition(y, C, {
                                            isSend: !0,
                                            preventScroll: !0,
                                            applyFormat: !0,
                                            preventFocus: !a._shouldAutoFocus()
                                        })
                                    }
                                    a.showFloatMenu()
                                }
                            }
                        }
                    }, {
                        key: "onDragEndRowCol",
                        value: function() {
                            if (this.startDragRowCol(!1), this.state.canRowOrColDrag && this.isInSameTable()) {
                                var e = this.state.curTable,
                                    t = e.insertIndex,
                                    i = e.dragType;
                                if (-1 === t || void 0 === t) return;
                                var a = i === I.j.COLUMN,
                                    n = this.getInsertPos(a, t),
                                    o = {
                                        insertPos: n
                                    };
                                this.manager.editHandler.moveTableOfRowOrCol(o, this.afterDragRowCol(t, n, a))
                            }
                            this.state.uilState = ge.a.DONE
                        }
                    }, {
                        key: "startMoveTable",
                        value: function(e) {
                            if (this.state.isStartMoveTable = e, this.workspace.tableFloatMenus.update({
                                    isStartMoveTable: e
                                }), e) {
                                var t = this.state,
                                    i = t.size,
                                    a = t.tableRange,
                                    n = t.table,
                                    o = t.isWrapTable,
                                    s = t.tableProps,
                                    r = s && s[0] && s[0].prop && s[0].prop.text_frame;
                                this.state.curTable = {
                                    size: i,
                                    isWrapTable: o,
                                    range: a,
                                    rect: n.currentPageTableRect,
                                    textFrame: r
                                }, this.attachMouseUpListener(), this.data.selection.selAlter.selectTable(a.begin, !0)
                            } else ve.a.dispatchEvent(ve.a.table.ON_TABLE_MOVING_EDIT_MODE_END), this.state.uilState = ge.a.DONE
                        }
                    }, {
                        key: "hitPos2PagePos",
                        value: function(e) {
                            var t = e.x,
                                i = e.y,
                                a = this.workspace.getScaleValue(),
                                n = this.workspace.element.cacheDOMAttr,
                                o = n.scrollTop;
                            return {
                                pageX: t * a - n.scrollLeft + this.workspace.getZoomDiff(),
                                pageY: i * a + window.APP.workspace.element.cacheDOMAttr.rect.top - o
                            }
                        }
                    }, {
                        key: "getPos",
                        value: function(e) {
                            var t = arguments.length > 1 && void 0 !== arguments[1] && arguments[1],
                                i = e.pos,
                                a = i.x,
                                n = i.y,
                                o = this.getMenuBtnOffset,
                                s = this.state.curTable.size,
                                r = {
                                    left: a + o.x,
                                    top: n + o.y,
                                    right: a + o.x + s.width,
                                    bottom: n + o.y + s.height
                                },
                                l = {},
                                c = {},
                                u = this.app.isWebMode();
                            if (u) {
                                var p = this.app.data.typoinfo,
                                    h = p._viewOffset,
                                    d = p.size;
                                c = l = {
                                    left: h.x,
                                    top: h.y,
                                    width: d.width,
                                    height: d.height
                                }
                            } else {
                                var g = this.app.data.typoinfo.outer_rects;
                                c = g[0];
                                var f = this.selection.selInfo.getCurrentWordInfo(),
                                    m = f ? f.pageIndex : (e.line && e.line.viewPage.layout_index || 0) + 1;
                                l = g[m - 1], e.layoutIndex && (l = g[e.layoutIndex])
                            }
                            var v = l.left,
                                b = l.left + l.width,
                                y = r.right > b ? b - s.width : r.left,
                                C = s.width > l.width,
                                _ = r.top < c.top ? c.top : r.top;
                            if (window.APP.isMultiPageMode) {
                                var E = l.top,
                                    w = l.top + l.height,
                                    T = r.bottom > w ? w - s.height : r.top,
                                    S = s.height > l.height;
                                _ = S || r.top < E ? E : T
                            }
                            var I = {
                                    x: C || r.left < v ? v : y,
                                    y: _
                                },
                                O = {
                                    x: I.x - o.x,
                                    y: I.y - o.y
                                },
                                P = this.hitPos2PagePos(O);
                            return t ? this.manager.getPosByEvent(P) : P
                        }
                    }, {
                        key: "isAllowed2Pass",
                        value: function(e) {
                            var t = e || {},
                                i = t.ctrlInfos,
                                a = t.catalogInfos,
                                n = t.line,
                                o = t.type,
                                s = t.textbox,
                                r = t.shapeInfo,
                                l = n || {},
                                c = l.isInTable,
                                u = l.isOMathPara,
                                p = o === _.a.HYPERLINK,
                                h = i && i.length > 0 ? i[0] : {},
                                d = h.isDate,
                                g = h.isDropdownList,
                                f = h.isRichText,
                                m = this.manager.getModule(ge.b.SELECTION, Re.a.CATALOG),
                                v = a && a.length > 0 || m.isHitOnHotSpot(e, !1);
                            return !(c || p || u || d || g || f || v || s || r)
                        }
                    }, {
                        key: "locateCursor",
                        value: function(e) {
                            this.isAllowed2Pass(e) && this.data.selection.setPosition(e, null, {
                                updateOnly: !0
                            })
                        }
                    }, {
                        key: "onDragTable",
                        value: function(e, t) {
                            this.hideOperationBox(), this.state.backupHitResult = t;
                            var i = this.state.curTable.size;
                            ve.a.dispatchEvent(ve.a.table.ON_TABLE_MOVING_EDIT_MODE, {
                                size: i,
                                position: this.getPos(t),
                                zoom: this.workspace.getScaleValue()
                            }), "mousemove" === e.type && y.isPad && this.workspace.disableScroll(), this.workspace.toggleContainerPointerStyle(be.b.grabbing), this.locateCursor(t), this.workspace.scrollerHelper && this.workspace.scrollerHelper.updateIfNeeded(e)
                        }
                    }, {
                        key: "isAllowed2Move",
                        value: function() {
                            var e = this.selection.selInfo.isInTable(),
                                t = this.selection.inOMath,
                                i = this.selection.selInfo.isHitOnCtrl(),
                                a = i.isHitOnDatetime,
                                n = i.isHitOnDropList,
                                o = i.isHitOnRichText,
                                s = this.selection.activeCatalogs && this.selection.activeCatalogs.length > 0;
                            return !(e || t || a || n || o || s)
                        }
                    }, {
                        key: "isAllowed2MoveAnchorLine",
                        value: function(e, t, i) {
                            var a = e.range.pos;
                            return (e.layoutType !== A.c.TableLine || !(a < t || a >= i)) && (!this.data.doc.fields.getFields({
                                begin: a,
                                end: a
                            }).some((function(e) {
                                if ("TOC" === e._node.type) return !0
                            })) && !(this.data.doc.contentControls.collect(a, 1) || []).some((function(e) {
                                if (e.isCatalog || e.isDate || e.isRichText || e.isDropdownList) return !0
                            })))
                        }
                    }, {
                        key: "selectFirstCell",
                        value: function(e) {
                            var t = this.selection.begin.position - e;
                            this.selection.setPosition(t, {
                                preventFocus: !this._shouldAutoFocus()
                            })
                        }
                    }, {
                        key: "onDragEndTable",
                        value: function(e, t) {
                            this.startMoveTable(!1), ["mouseup", "mousemove", "touchend"].includes(e.type) && y.isPad && this.workspace.enableScroll();
                            var i = this.state.curTable,
                                a = i.range,
                                n = a.begin,
                                o = a.end,
                                s = i.isWrapTable,
                                r = i.textFrame,
                                l = o - n,
                                c = void 0,
                                u = this.getPos(t, !0),
                                p = this.getMenuBtnOffset,
                                h = this.selection.begin.position;
                            if (this.app.isWebMode()) this.isAllowed2Move() ? s && (c = {
                                horPos: 0,
                                relHorPos: oi.b,
                                verPos: 0,
                                relVerPos: si.g
                            }) : (this.workspace.showToast("warn", _i18n("", "You cannot insert a table into this object.", "b5gab6")), h = -1);
                            else {
                                var d = this.manager.findInsertAnchorInfo({
                                    x: u.x + p.x,
                                    y: u.y + p.y
                                }, {
                                    limitInSubdocType: this.data.doc.getSubDocType(n),
                                    textFrame: r,
                                    begin: n,
                                    end: o
                                });
                                h = d.pos;
                                var g = d.horPos,
                                    f = d.relHorPos,
                                    m = d.verPos,
                                    v = d.relVerPos,
                                    b = d.anchorLine;
                                (b ? this.isAllowed2MoveAnchorLine(b, n, o) : this.isAllowed2Move()) ? (h >= n && h < o && (h = n), c = {
                                    horPos: g,
                                    relHorPos: f,
                                    verPos: m,
                                    relVerPos: v
                                }) : (this.workspace.showToast("warn", _i18n("", "You cannot insert a table into this object.", "b5gab6")), h = -1)
                            }
                            if (h >= 0) {
                                var C = {
                                    pos: n,
                                    len: l,
                                    isWrapTable: s,
                                    insertPos: h,
                                    tablePos: c
                                };
                                this.manager.editHandler.moveTable(C)
                            }
                            this.workspace.scrollerHelper && this.workspace.scrollerHelper.clear(), this.workspace.toggleContainerPointerStyle(be.b.default), this.state.uilState = ge.a.DONE
                        }
                    }, {
                        key: "startSelectsFromBar",
                        value: function(e) {
                            if (this.state.isStartSelects && !e && this.showFloatMenu(), this.state.isStartSelects = e, e) {
                                var t = this.state,
                                    i = t.tablePos,
                                    a = t.table,
                                    n = a.isBeginPartOfTable,
                                    o = a.isEndPartOfTable;
                                this.state.curTable = {
                                    pos: i,
                                    isBeginPartOfTable: n,
                                    isEndPartOfTable: o
                                }, this.attachMouseUpListener()
                            } else this.state.selectType = null, this.showOperationBox(), this.state.uilState = ge.a.DONE;
                            this.workspace.tableFloatMenus.update({
                                isStartSelects: e
                            })
                        }
                    }, {
                        key: "getCurPositionInTable",
                        value: function(e) {
                            var t = e.pos,
                                i = this.state,
                                a = i.columnRects,
                                n = i.rowRects,
                                o = i.table.currentPageTableRect,
                                s = o.left,
                                r = o.right,
                                l = o.top,
                                c = o.bottom,
                                u = t.x,
                                p = t.y;
                            if (this.app.isWebMode()) {
                                var h = this.app.data.typoinfo._viewOffset;
                                u -= h.x, p -= h.y
                            }
                            return u = u < s ? s : u > r ? r : u, p = p < l ? l : p > c ? c : p, {
                                rowIndex: n.findIndex((function(e) {
                                    return p >= e.top && p <= e.bottom
                                })),
                                columnIndex: a.findIndex((function(e) {
                                    return u >= e.left && u <= e.right
                                }))
                            }
                        }
                    }, {
                        key: "isInSameTable",
                        value: function() {
                            var e = this.state,
                                t = e.tablePos,
                                i = e.curTable,
                                a = e.table,
                                n = i.pos,
                                o = i.isBeginPartOfTable,
                                s = i.isEndPartOfTable,
                                r = n === t,
                                l = this.app.isWebMode() || o === a.isBeginPartOfTable && s === a.isEndPartOfTable;
                            return r && l
                        }
                    }, {
                        key: "selectFromBar",
                        value: function(e) {
                            var t = this.state,
                                i = t.selectIndex,
                                a = t.selectType;
                            if (t.isStartSelects && this.isInSameTable()) {
                                var n = this.getCurPositionInTable(e),
                                    o = n.columnIndex,
                                    s = n.rowIndex,
                                    r = a === I.j.COLUMN ? o : s,
                                    l = Array.isArray(i);
                                if (!(i === r || l && i[i.length - 1] === r)) {
                                    var c = l ? i[0] : i,
                                        u = {
                                            type: a,
                                            index: Oe(c, r)
                                        };
                                    this.select(u)
                                }
                            }
                        }
                    }, {
                        key: "selectColumns",
                        value: function(e) {
                            var t = this,
                                i = this.state,
                                a = i.columnRects,
                                n = i.tableProps,
                                o = i.table.wholeTableLines,
                                r = Math.min.apply(Math, s()(e)),
                                l = Math.max.apply(Math, s()(e)),
                                c = a.length,
                                u = l - r + 1 === e.length;
                            if (u && 0 === r && l === c - 1) {
                                var p = this.state.tablePos;
                                this.data.selection.selAlter.selectTable(p, !0)
                            } else {
                                var h = w()(n, 1)[0].cellDatas;
                                if (u) {
                                    var d = h[r].begin,
                                        g = h[l].begin,
                                        f = Object(k.a)(this.data.doc, d, g, 1).ranges;
                                    f.reverse(), this.selection.setRanges(f, {
                                        isSend: !0,
                                        preventScroll: !0,
                                        applyFormat: !0,
                                        preventFocus: !this._shouldAutoFocus()
                                    })
                                } else {
                                    var m = [],
                                        v = {
                                            inTable: !0,
                                            rowSelected: !1,
                                            cellsSelected: !0,
                                            columnSelected: !0,
                                            wholeCellSelected: !0
                                        };
                                    v.rowCnt = n.length, v.columnCnt = e.length, v.topRects = [], v.rows = n.map((function(e) {
                                        return e.prop
                                    }));
                                    var b = [],
                                        y = [];
                                    [].concat(s()(e)).sort((function(e, t) {
                                        return e - t
                                    })).forEach((function(i, a) {
                                        var n = h[i].begin,
                                            o = Object(k.a)(t.data.doc, n, n, 1),
                                            r = o.ranges,
                                            l = o.cells,
                                            c = o.idxs;
                                        m.push.apply(m, s()(r)), 0 === a ? (v.begin = r[0].begin, b.push.apply(b, s()(JSON.parse(JSON.stringify(l)))), y.push.apply(y, s()(JSON.parse(JSON.stringify(c))))) : (b.forEach((function(e, t) {
                                            var i = [].concat(s()(e), s()(l[t]));
                                            b[t] = ii()(i, ni.a)
                                        })), y.forEach((function(e, t) {
                                            var i = [].concat(s()(e), s()(c[t]));
                                            y[t] = [].concat(s()(new Set(i)))
                                        }))), a === e.length - 1 && (v.end = r[r.length - 1].end)
                                    })), v.cells = b, v.idxs = y;
                                    for (var C = o[0], _ = C.tablecells, E = C.viewPage, T = E.outer_rect, O = this.app.isWebMode(), P = O ? S.a.transvertPositionFromNode2Target(C, E) : S.a.getPosition2view(C), A = r; A <= l; A++) {
                                        var N = _[A],
                                            R = {
                                                left: (O ? S.a.transvertPositionFromNode2Target(N, N.viewPage) : S.a.getPosition2view(N)).x + T.left,
                                                top: P.y + T.top,
                                                width: N.rect.width,
                                                height: N.rect.height
                                            };
                                        v.topRects.push(R)
                                    }
                                    this.selection.setRanges(m, {
                                        isSend: !0,
                                        preventScroll: !0,
                                        applyFormat: !0,
                                        preventFocus: !this._shouldAutoFocus()
                                    }, v)
                                }
                                this._shouldAutoFocus() && setTimeout((function() {
                                    t.workspace.focusWithoutScroll()
                                }), I.h)
                            }
                        }
                    }, {
                        key: "showFloatMenu",
                        value: function() {
                            ve.a.dispatchEvent(ve.a.names.ON_TEXT_FLOAT_MENU_SWITCH, {
                                visibleSwitch: !0
                            })
                        }
                    }, {
                        key: "selectRows",
                        value: function(e) {
                            var t = this,
                                i = this.state,
                                a = i.table,
                                n = a.currentPageTableLines,
                                o = a.wholeTableLines,
                                r = i.rowRects,
                                l = Math.min.apply(Math, s()(e)),
                                c = Math.max.apply(Math, s()(e)),
                                u = r.length;
                            if (c - l + 1 === e.length && 0 === l && (c === u || 0 === c && c === u - 1)) {
                                var p = this.state.tablePos;
                                this.data.selection.selAlter.selectTable(p, !0)
                            } else {
                                var h = [];
                                [].concat(s()(e)).sort((function(e, t) {
                                    return e - t
                                })).forEach((function(e) {
                                    var i = -1;
                                    (t.app.isWebMode() ? o : n).some((function(t) {
                                        var a = t.tablecells,
                                            n = w()(a, 1)[0];
                                        if (-1 !== i && n.merge_type && n.merge_type !== T.e.FIRST || i++, e === i) {
                                            var o = t.range,
                                                s = o.begin,
                                                r = o.end;
                                            h.push({
                                                begin: s,
                                                end: r
                                            })
                                        }
                                    }))
                                })), this.selection.setRanges(h, {
                                    isSend: !0,
                                    preventScroll: !0,
                                    applyFormat: !0,
                                    preventFocus: !this._shouldAutoFocus()
                                }), this._shouldAutoFocus() && setTimeout((function() {
                                    t.workspace.focusWithoutScroll()
                                }), I.h)
                            }
                        }
                    }, {
                        key: "select",
                        value: function() {
                            var e = this,
                                t = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {},
                                i = t.type,
                                a = t.index;
                            if (this.state.selectType) {
                                if (this.state.selectType !== i) return
                            } else this.state.selectType = i;
                            this.state.selectIndex = a;
                            var n = this.state,
                                o = n.tableProps,
                                s = n.table,
                                r = s.currentPageTableLines,
                                l = s.wholeTableLines,
                                c = n.columnRects,
                                u = this.app.isWebMode(),
                                p = Array.isArray(a);
                            if (this.state.selectType === I.j.COLUMN) {
                                if (p) return void this.selectColumns(a);
                                if (1 === c.length && 0 === a) {
                                    var h = this.state.tablePos;
                                    return void this.data.selection.selAlter.selectTable(h, !0)
                                }
                                var d = w()(o, 1),
                                    g = d[0],
                                    f = g.cellDatas,
                                    m = g.prop.table_row.bidi,
                                    v = f[m ? f.length - a - 1 : a].begin,
                                    b = Object(k.a)(this.data.doc, v, v, 1),
                                    C = b.ranges;
                                C.reverse(), this.selection.setRanges(C, {
                                    isSend: !0,
                                    preventScroll: !0,
                                    applyFormat: !0,
                                    preventFocus: !this._shouldAutoFocus()
                                }), this.selection.clearActiveCtrls()
                            } else if (this.state.selectType === I.j.ROW) {
                                if (p) return void this.selectRows(a);
                                var _ = 0,
                                    E = u ? l : r;
                                E.some((function(t) {
                                    var i = w()(t.tablecells, 1)[0],
                                        n = t.range,
                                        o = i.merge_type === T.e.MIDDLE || i.merge_type === T.e.LAST;
                                    if (0 === _ || !o) {
                                        if (_ === a) {
                                            var s = t.range,
                                                r = s.begin,
                                                c = s.end,
                                                p = t.viewPage,
                                                h = {};
                                            h.begin = n.pos, h.end = n.pos + n.len, h.inTable = !0, h.rowSelected = !0, h.cellsSelected = !0, h.columnSelected = !1, h.rowCnt = 1, h.columnCnt = t.tablecells.length, h.leftRects = [], h.tableSelected = 1 === l.length;
                                            var d = [],
                                                g = [];
                                            t.tablecells.forEach((function(e, i) {
                                                var a = e.range;
                                                if (!a) {
                                                    var n = window.APP.data.doc.datalogics.final.specTable.collectTapxs(t.range.pos, 1, t.layer)[0].cellDatas[i];
                                                    a = {
                                                        pos: n.begin,
                                                        len: n.end - n.begin
                                                    }
                                                }
                                                g.push(i), d.push(a ? {
                                                    begin: a.pos,
                                                    end: a.pos + a.len
                                                } : {})
                                            }));
                                            var f = e.data.doc.textStream.getPapxTbl().findNodeContainPos(h.end - 1).prop;
                                            h.cells = [d], h.idxs = [g], h.rows = [f];
                                            var m = u ? S.a.transvertPositionFromNode2Target(t, p) : S.a.getPosition2view(t),
                                                v = {
                                                    left: m.x + (u ? p.viewOffset.x : e.state.layoutRect.left),
                                                    top: m.y + (u ? p.viewOffset.y : e.state.layoutRect.top),
                                                    width: i.rect.width,
                                                    height: i.rect.height
                                                };
                                            if (h.leftRects.push(v), o) {
                                                var b = Object(k.h)(e.data.doc, r, c, 0).tapx;
                                                h.begin = b.begin, h.end = b.end, e.selection.setPosition(b.begin, b.end, {
                                                    isSend: !0,
                                                    preventScroll: !0,
                                                    applyFormat: !0,
                                                    preventFocus: !e._shouldAutoFocus()
                                                }, h)
                                            } else e.selection.setPosition(r, c, {
                                                isSend: !0,
                                                preventScroll: !0,
                                                applyFormat: !0,
                                                preventFocus: !e._shouldAutoFocus()
                                            }, h);
                                            return e.selection.clearActiveCtrls(), !0
                                        }
                                        _++
                                    }
                                    return !1
                                }))
                            }
                            y.isPad || setTimeout((function() {
                                e.workspace.focusWithoutScroll()
                            }), I.h)
                        }
                    }, {
                        key: "selectAll",
                        value: function() {
                            var e = this,
                                t = {};
                            y.isPad && !y.isIPad ? (window.APP.blurInput(), t.updateOnly = !0) : setTimeout((function() {
                                e.workspace.focusWithoutScroll()
                            }), I.h);
                            var i = this.state.tablePos;
                            this.data.selection.selAlter.selectTable(i, !0, t), this.showOperationBox()
                        }
                    }, {
                        key: "insert",
                        value: function(e) {
                            var t = e.type,
                                i = e.index,
                                a = this.state.table,
                                n = a.currentPageTableLines,
                                o = a.wholeTableLines,
                                s = !0,
                                r = 0,
                                l = -1;
                            switch (t) {
                                case I.m.ROW_BOTTOM:
                                    (this.app.isWebMode() ? o : n).some((function(e, t) {
                                        var a = e.tablecells || [],
                                            n = w()(a, 1)[0],
                                            o = (n || {}).merge_type,
                                            s = o === T.e.MIDDLE || o === T.e.LAST;
                                        n && s && 0 !== t || ++l, l === i && (r = e.range.pos)
                                    })), this.workspace.disableUpdate(), this.selection.setPosition(this.manager.editHandler.move2Outermost(r)), this.workspace.enableUpdate(), s = this.manager.editHandler.insertRowBelow(), window.collection("commandbar", "click", "quickbutton|table_InsertRow");
                                    break;
                                case I.m.COLUMN_RIGHT:
                                    if (!o[0].tablecells[i].range) break;
                                    r = o[0].tablecells[i].range.pos, this.workspace.disableUpdate(), this.selection.setPosition(this.manager.editHandler.move2Outermost(r)), this.workspace.enableUpdate(), s = this.manager.editHandler.insertColumnRight(), window.collection("commandbar", "click", "quickbutton|table_InsertColumn")
                            }
                            return this.workspace.focusWithoutScroll(), s
                        }
                    }, {
                        key: "delete",
                        value: function(e) {
                            switch (e.type) {
                                case I.g.COLUMN:
                                    this.manager.editHandler.deleteColumn(), window.collection("commandbar", "click", "quickbutton|table_DeleteColumns");
                                    break;
                                case I.g.ROW:
                                    this.manager.editHandler.deleteRow(), window.collection("commandbar", "click", "quickbutton|table_DeleteRows");
                                    break;
                                case I.g.TABLE:
                                    this.manager.editHandler.deleteTable(!0), window.collection("commandbar", "click", "quickbutton|table_DeleteTable")
                            }
                        }
                    }, {
                        key: "mergeCells",
                        value: function() {
                            this.manager.editHandler.mergeTableCells()
                        }
                    }, {
                        key: "splitCells",
                        value: function() {
                            this.manager.editHandler.splitTableCells()
                        }
                    }, {
                        key: "adjustColumn",
                        value: function() {
                            var e = this,
                                t = this.state.tableRange,
                                i = t.begin,
                                a = {
                                    pos: i,
                                    len: t.end - i
                                },
                                n = this.data.doc.getDataLogic("final").specTable,
                                o = n.collectTapxs(a.pos, a.len),
                                s = o[0].prop.table_row,
                                r = s.tableXPos,
                                l = s.rgdxa,
                                c = r,
                                u = l[l.length - 1] - l[0];
                            this.manager.editHandler.autoAdjustColumn(a), setTimeout((function() {
                                e.workspace.focusWithoutScroll();
                                var t = n.collectTapxs(a.pos, a.len);
                                if ((t = t.filter((function(e) {
                                        return !!e.prop
                                    }))).length === o.length) {
                                    var i = t[0].prop.table_row,
                                        s = i.tableXPos,
                                        r = i.rgdxa,
                                        l = s,
                                        p = r[r.length - 1] - r[0];
                                    l === c && p === u && (e.showAdjustHighlight(), e.setAdjustHighlightHiddenTimeout())
                                }
                            }), 100)
                        }
                    }, {
                        key: "beginResizing",
                        value: function(e) {
                            this.state.isResizing = !0, this.clearTableHiddenTimeout(), this.clearResizeHighlightTimeout(), e && e.type === I.j.TABLE && (this.state.resizeType = e.type, this.selectAll(), this.workspace.toggleContainerPointerStyle(be.b.select))
                        }
                    }, {
                        key: "endResizing",
                        value: function(e) {
                            this.state.isResizing = !1;
                            var t = e.size,
                                i = e.offsetX,
                                a = e.offsetY;
                            if (this.state.resizeType === I.j.TABLE) {
                                if (this.workspace.scrollerHelper && this.workspace.scrollerHelper.clear(), !i && !a && this._shouldAutoFocus()) return void this.app.focusInput();
                                this.manager.editHandler.adjustTable(this.state.tablePos, i, a), this.state.size = t
                            }
                        }
                    }, {
                        key: "keepActive",
                        value: function() {
                            this.state.isKeepActive = !0, this.clearTableHiddenTimeout()
                        }
                    }, {
                        key: "cancelActive",
                        value: function() {
                            this.state.isKeepActive = !1, this.setTableHiddenTimeout()
                        }
                    }, {
                        key: "handleColumnInsertLimited",
                        value: function() {
                            this.workspace.showToast("warn", _i18n("", "The column width is too small and the content cannot be added", "g3b8ol"))
                        }
                    }, {
                        key: "handleScrollIntoView",
                        value: function(e) {
                            this.state.resizeType === I.j.TABLE && this.workspace.scrollerHelper && this.workspace.scrollerHelper.updateIfNeeded(e.event)
                        }
                    }, {
                        key: "updateTableMenus",
                        value: function(e) {
                            this._throttleUpdateTableMenus(e)
                        }
                    }, {
                        key: "handleMouseMove",
                        value: function(e, t) {
                            this._handleDragMove(e, t)
                        }
                    }, {
                        key: "_getEventPos",
                        value: function(e) {
                            if (!isNaN(e.pageX) && !isNaN(e.pageY)) return e;
                            if (e.touches && 1 === e.touches.length) {
                                var t = e.touches[0].pageX,
                                    i = e.touches[0].pageY;
                                if (!isNaN(t) && !isNaN(i)) return e.touches[0]
                            }
                            return null
                        }
                    }, {
                        key: "_handleDragMove",
                        value: function(e, t) {
                            if (!(this.state.isResizing || this.app.api.cmdBlocking || this.state.isKeepActive && !this.state.isStartSelects && !this.state.isStartDragRowCol))
                                if (this.isTableNonEditable) this.hideOperationBox();
                                else {
                                    var i = this._getEventPos(e);
                                    if (!i || i.pageX !== this.state.prevPageX || i.pageY !== this.state.prevPageY) {
                                        this.state.prevPageX = e.pageX, this.state.prevPageY = e.pageY;
                                        var a = !0;
                                        t.isInTable ? (this.clearTableHiddenTimeout(), this.clearResizeHighlightTimeout(), this.calcContextState(t), this.showOperationBox(), t.type !== ri && t.type !== li || (a = !1, this.setResizeHighlightTimeout())) : this.setTableHiddenTimeout(), a && (this.hideResizeHighlight(), this.clearResizeHighlightTimeout()), this.selectFromBar(t), this.state.isStartMoveTable && this.onDragTable(e, t), this.onDragRowCol(e, t)
                                    }
                                }
                        }
                    }, {
                        key: "handleMouseDown",
                        value: function(e) {
                            this.clearResizeHighlightTimeout(), !e.isInTable && this.state.isTableMenusVisible && this.hideOperationBox()
                        }
                    }, {
                        key: "handleMouseUp",
                        value: function(e, t) {
                            this._handleDragEnd(e, t)
                        }
                    }, {
                        key: "_handleDragEnd",
                        value: function(e, t) {
                            this.state.isStartSelects && (this.startSelectsFromBar(!1), this.workspace.tableFloatMenus.update({
                                isStartSelects: !1
                            })), this.state.isStartMoveTable && this.onDragEndTable(e, t), this.state.isStartDragRowCol && this.onDragEndRowCol(e, t)
                        }
                    }, {
                        key: "onMouseEvent",
                        value: function(e, t) {
                            var i = e.type;
                            if (!t) return this.state.uilState;
                            switch (i) {
                                case "mousemove":
                                    this.handleMouseMove(e, t);
                                    break;
                                case "mousedown":
                                    this.handleMouseDown(t), this.updateTouchMode(!1);
                                    break;
                                case "mouseup":
                                    this.handleMouseUp(e, t)
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            var i = e.type,
                                a = e.event;
                            i === he.a.START && ("touchstart" === a.type ? this.updateTouchMode(!0) : "mousedown" === a.type && this.updateTouchMode(!1))
                        }
                    }, {
                        key: "onCustomEvent",
                        value: function(e, t) {
                            var i = this,
                                a = e.type,
                                n = e.detail;
                            switch (a) {
                                case ve.a.table.ON_TABLE_SELECTS_START:
                                    this.state.uilState = ge.a.BLOCK, this.startSelectsFromBar(n.isStart);
                                    break;
                                case ve.a.table.ON_TABLE_DRAG_MOVE:
                                    var o = this.manager.hit({
                                        event: n.event
                                    });
                                    this._handleDragMove(n.event, o);
                                    break;
                                case ve.a.table.ON_TABLE_DRAG_END:
                                    var s = this.manager.hit({
                                        event: n.event
                                    });
                                    this._handleDragEnd(n.event, s);
                                    break;
                                case ve.a.table.ON_TABLE_SELECT_COLUMN_OR_ROW:
                                    this.select(n), this.state.uilState = ge.a.CONTINUE;
                                    break;
                                case ve.a.table.ON_TABLE_SPLIT_CELLS:
                                    this.splitCells(), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.table.ON_TABLE_MERGE_CELLS:
                                    this.mergeCells(), this.state.uilState = ge.a.DONE;
                                    break;
                                case ve.a.table.ON_TABLE_INSERT_WITH_INDEX:
                                    var r = this.insert(n);
                                    r && r.columnInsertLimited && this.handleColumnInsertLimited(), this.state.uilState = ge.a.CONTINUE;
                                    break;
                                case ve.a.table.ON_TABLE_DELETE:
                                    this.delete(n), this.state.uilState = ge.a.CONTINUE;
                                    break;
                                case ve.a.table.ON_TABLE_SELECT_ALL:
                                    this.selectAll(), this.state.uilState = ge.a.CONTINUE;
                                    break;
                                case ve.a.table.ON_TABLE_BEGIN_RESIZING:
                                    this.beginResizing(n), this.state.uilState = ge.a.BLOCK;
                                    break;
                                case ve.a.table.ON_TABLE_END_RESIZING:
                                    this.endResizing(n), this.state.uilState = ge.a.CONTINUE;
                                    break;
                                case ve.a.table.ON_TABLE_KEEP_ACTIVE:
                                    this.keepActive();
                                    break;
                                case ve.a.table.ON_TABLE_CANCEL_ACTIVE:
                                    this.cancelActive();
                                    break;
                                case ve.a.table.ON_TABLE_MOVING_START:
                                    this.startMoveTable(n.isStart);
                                    break;
                                case ve.a.table.ON_TABLE_DRAG_START_COLUMN_OR_ROW:
                                    this.startDragRowCol(n), this.state.uilState = ge.a.BLOCK;
                                    break;
                                case ve.a.table.ON_TABLE_SELECT_BY_SHORTCUT:
                                    this.handleSelectByShortcut(n);
                                    break;
                                case ve.a.names.DOC_SCROLL_INTO_VIEW:
                                    this.handleScrollIntoView(n);
                                    break;
                                case ve.a.names.DOC_WORKSPACE_SCROLL:
                                    var l = e.detail.passive;
                                    this.state.isTableMenusVisible && !l && (this._scrollHandler || (this._scrollHandler = window.utils.Lodash.debounce((function() {
                                        i.workspace.tableFloatMenus.update({
                                            isScroll: !0
                                        })
                                    }), 60)), this._scrollHandler()), this._throttleUpdateCellBox();
                                    break;
                                case ve.a.zoom.ON_SCALING_CHANGE:
                                    window.APP.isMultiPageMode && this._updateTableMenus({}), this.state.isTableMenusVisible && this.handleTableSelection();
                                    break;
                                case ve.a.names.SELECTION_CHANGE_AND_CONTENT_UPDATED:
                                    this.updateTableMenus(n);
                                    break;
                                case ve.a.docmap.ON_PANEL_CLOSE:
                                case ve.a.docmap.ON_PANEL_OPEN:
                                    this.hideOperationBox();
                                    break;
                                case ve.a.table.ON_CELL_HANLDER_GESTURE:
                                    this._onCellHandlerGesture(e);
                                    break;
                                case ve.a.names.DOC_WORKSPACE_AFTER_RESIZE:
                                    this._throttleUpdateCellBox()
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onKeyboardEvent",
                        value: function(e, t) {
                            var i = e.type,
                                a = e.keyCode;
                            if ("keydown" === i) switch (a) {
                                case de.a.SPACE:
                                case de.a.PAGEUP:
                                case de.a.PAGEDOWN:
                                    this.state.isResizing && e.preventDefault()
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onWindowEvent",
                        value: function(e) {
                            return "resize" === e.type && (this.updateTableMenus({
                                isResized: !0
                            }), this._throttleUpdateCellBox()), this.state.uilState
                        }
                    }, {
                        key: "onCommandResponseSelectionEvent",
                        value: function() {
                            this.updateTableMenus({})
                        }
                    }, {
                        key: "onSelectionChanged",
                        value: function() {
                            this._throttleUpdateCellBox()
                        }
                    }, {
                        key: "_onCellHandlerGesture",
                        value: function(e) {
                            var t = e.detail,
                                i = t.originEvent,
                                a = t.extra,
                                n = i.type,
                                o = i.touches[0],
                                s = o && {
                                    x: o.clientX,
                                    y: o.clientY
                                };
                            if ("touchstart" === n) {
                                var r = this.manager.hit({
                                    event: i,
                                    pos: s
                                });
                                this.state._hitResult = r;
                                var l = this.selection.getRangedSelection(),
                                    c = l.begin,
                                    u = l.end;
                                if (c && u) {
                                    var p = a.isBegin ? [c, u] : [u, c],
                                        h = w()(p, 2),
                                        d = h[0],
                                        g = h[1];
                                    this.selection.setPosition(g, d, {
                                        updateOnly: !0
                                    });
                                    var f = a.isBegin ? a.endCellRange : a.beginCellRange,
                                        m = a.rowSelected,
                                        v = a.columnSelected;
                                    this.state.cellHandlerDragInfo = {
                                        startCellRange: f,
                                        rowSelectMode: m,
                                        columnSelectMode: v
                                    }
                                }
                            } else if ("touchmove" === n) {
                                if (!this.selection.begin) return;
                                var b = this.state.cellHandlerDragInfo;
                                if (!b) return;
                                var y = this.state.cellHandlerDragInfo,
                                    C = y.startCellRange,
                                    _ = y.rowSelectMode,
                                    E = y.columnSelectMode,
                                    T = y.prevPosition,
                                    S = this.manager.hit({
                                        event: i
                                    });
                                if (!S) return;
                                var I = S.position;
                                if ("number" != typeof I || Number.isNaN(I)) return;
                                if (I === T) return;
                                var O = {
                                    isMoving: !0,
                                    isSend: !0,
                                    preventScroll: !0,
                                    applyFormat: !0,
                                    preventFocus: !this._shouldAutoFocus()
                                };
                                if (_) {
                                    var P = Math.min(C.begin, I),
                                        A = Math.max(C.end, I + 1),
                                        N = Object(k.c)(this.data.doc, P, A, void 0, !1).range;
                                    N && this.selection.setPosition(N.begin, N.end, O)
                                } else if (E) {
                                    var R = Math.min(C.begin, I),
                                        M = Math.max(C.begin, I),
                                        L = Object(k.a)(this.data.doc, R, M),
                                        x = L.ranges,
                                        D = L.isAllSelected;
                                    if (!x) return;
                                    D ? this.data.selection.selAlter.selectTable(R, !1, O) : this.selection.setRanges(x, O)
                                } else I <= C.begin ? this.selection.setPosition(C.end, S, O) : I >= C.end ? this.selection.setPosition(C.begin, S, O) : this.selection.setPosition(C.begin, C.end, O);
                                b.prevPosition = I
                            } else "touchend" === n && (this.state.cellHandlerDragInfo = null, this.showFloatMenu())
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.CONTINUE,
                                isResizing: !1,
                                isResizeHighlighted: !1,
                                isTableMenusVisible: !1,
                                isDecreaseBtnVisible: !1,
                                highlightState: {}
                            }
                        }
                    }, {
                        key: "isTableNonEditable",
                        get: function() {
                            if (this.isRestrictEditMode && this.state.tableRange) {
                                var e = this.state.tableRange,
                                    t = e.begin,
                                    i = e.end;
                                if (!this.app.formatContentController.checkIsEditable(t, i - t)) return !0
                            }
                            return !1
                        }
                    }, {
                        key: "getMenuBtnOffset",
                        get: function() {
                            var e = this.workspace.getScaleValue();
                            return {
                                x: 24 / e,
                                y: 0 / e
                            }
                        }
                    }]), t
                }(me.a);
            ci.events = [{
                type: "mousedown",
                target: Me.a.view,
                flag: Me.b.native
            }, {
                type: "mouseup",
                target: Me.a.view,
                flag: Me.b.native
            }, {
                type: "mousemove",
                target: Me.a.view,
                options: {
                    throttleParams: [16, {
                        trailing: !1
                    }]
                },
                flag: Me.b.native
            }, {
                type: "scroll",
                target: Me.a.workspaceElement,
                options: {
                    throttleParams: [16, {
                        trailing: !1
                    }]
                },
                flag: Me.b.native
            }, {
                type: "resize",
                target: Me.a.window,
                options: {
                    throttleParams: [16]
                },
                flag: Me.b.native
            }, {
                type: "keydown",
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_INSERT_WITH_INDEX,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_COPY,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_CUT,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_DELETE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_SELECT_ALL,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_BEGIN_RESIZING,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_END_RESIZING,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_MERGE_CELLS,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_SPLIT_CELLS,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_KEEP_ACTIVE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_CANCEL_ACTIVE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_SELECT_COLUMN_OR_ROW,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_SELECTS_START,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_MOVING_START,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_DRAG_START_COLUMN_OR_ROW,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_SELECT_BY_SHORTCUT,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.DOC_SCROLL_INTO_VIEW,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.DOC_WORKSPACE_SCROLL,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.zoom.ON_SCALING_CHANGE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.docmap.ON_PANEL_OPEN,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.docmap.ON_PANEL_CLOSE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_DRAG_MOVE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.table.ON_TABLE_DRAG_END,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: he.a.START,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: ve.a.table.ON_CELL_HANLDER_GESTURE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.DOC_WORKSPACE_AFTER_RESIZE,
                target: Me.a.window,
                flag: Me.b.native
            }], ci.preferredEvents = [{
                type: ve.a.names.SELECTION_CHANGE_AND_CONTENT_UPDATED,
                target: Me.a.window,
                flag: Me.b.native
            }];
            var ui = ci,
                pi = i("a9d8"),
                hi = i.n(pi),
                di = i("86ca"),
                gi = i("a4b6"),
                fi = i("ea22"),
                mi = i("5315"),
                vi = i("2dcf"),
                bi = i("e45f"),
                yi = i("54c6"),
                Ci = function(e) {
                    function t() {
                        return l()(this, t), h()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "showFloatMenu",
                        value: function() {
                            ve.a.dispatchEvent(ve.a.names.ON_TEXT_FLOAT_MENU_SWITCH, {
                                visibleSwitch: !0
                            })
                        }
                    }, {
                        key: "isTrigger",
                        value: function(e, t, i) {
                            var a = "touchstart" === i.type || "touchend" === i.type,
                                n = e.isOnTextBoxNotCurrent(t),
                                o = t.type === C.b.WATER_DROP && t.dropItemType === gi.b.WaterDropCursor && t.dropItemPart === gi.a.Handler,
                                s = t.type === C.b.WATER_DROP && t.dropItemType === gi.b.WaterDrop;
                            return a && !n && !o && !s
                        }
                    }, {
                        key: "autoScroll",
                        value: function(e, t) {
                            e.workspace.scrollerHelper && e.workspace.scrollerHelper.updateIfNeeded(t)
                        }
                    }, {
                        key: "onEnd",
                        value: function(e) {
                            g()(t.__proto__ || Object.getPrototypeOf(t), "onEnd", this).call(this, e) && e.workspace.scrollerHelper && e.workspace.scrollerHelper.clear()
                        }
                    }]), t
                }(i("a0c1").a),
                _i = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        return n._onMouseUpOutside = n._onMouseUpOutside.bind(n), n.selection.attachObserver(n), n.app.formatContentController.attachObserver(n), n.validCrossCells = !1, n
                    }
                    var i;
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "execute",
                        value: function(e, i) {
                            return g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "execute", this).call(this, e, i)
                        }
                    }, {
                        key: "resetState",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "resetState", this).call(this), this.selection.clearCache(), this.workspace.scrollerHelper && this.workspace.scrollerHelper.clear(), this.validCrossCells = !1
                        }
                    }, {
                        key: "clearAll",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "clearAll", this).call(this), this.selection.detachObserver(this), this.app.formatContentController.detachObserver(this)
                        }
                    }, {
                        key: "updateActiveFormatedContentControl",
                        value: function(e) {
                            if (!this.data.doc.isTemplate && window.APP.isEditMode) {
                                var t = e.ctrlInfos,
                                    i = void 0 === t ? [] : t;
                                i = i.filter((function(e) {
                                    return e.isRichText || e.isPureText || e.isComboBox || e.isCheckBox || e.isRepeatSec || e.isRepeatItem
                                })), this.isRestrictEditMode && 0 === i.length || this.formatContentController.updateActiveControlInfoByHitResult(e)
                            }
                        }
                    }, {
                        key: "_dealLineBreak",
                        value: function(e, t, i) {
                            if (e && e.lineBreakHit && Math.abs(t.x - i.x) >= 3) {
                                if (e.isInTable) {
                                    var a = this.data.doc.getDataLogic("final").getPapx(e.position),
                                        n = a && a.prop.getPropVal("para_type"),
                                        o = a && a.prop.getPropVal("nest_level");
                                    if (n === di.b) {
                                        var s = Object(k.g)(this.data.doc, e.position, o);
                                        if (s && this.state._hitResult.position >= s.begin) return
                                    }
                                }
                                e.position += 1, e.glyphTail = !0
                            }
                        }
                    }, {
                        key: "_preparePosition",
                        value: function(e, t, i) {
                            var a = t && t.pos,
                                o = void 0;
                            if (!a) return !1;
                            var s = n()({
                                preventScroll: !0,
                                activeContentControlUpdated: !0,
                                isClick: !0,
                                mouseStart: !0
                            }, i);
                            if (e && e.shiftKey) {
                                var r = this.selection.begin.pos;
                                if (r) return o = this.state._pos = {
                                    x: r.posX,
                                    y: r.posY + r.height / 2
                                }, this.state._hitResult = this.utils.getHitResult(o), this._dealLineBreak(t, o, a), this._setSelection(this.selection.begin, t, s), !0
                            }
                            return this.state._pos = a, this.state._hitResult = t, this.isAutoNumHit(t.type) || this._setSelection(t, t, s), !0
                        }
                    }, {
                        key: "_hitDiffFooterArea",
                        value: function(e, t, i) {
                            var a = e.isInFooter,
                                n = e.position;
                            if (void 0 !== a && a !== t.isInFooter) {
                                var o = this.selection.begin.position > this.selection.end.position,
                                    s = this.data.doc.getLimitedRange(o ? n - 1 : n),
                                    r = s.pos,
                                    l = s.len,
                                    c = o ? r : r + l;
                                return this.selection.setPosition(e, c, i), !0
                            }
                            return !1
                        }
                    }, {
                        key: "_onMouseUpOutside",
                        value: function(e) {
                            var t = this.workspace,
                                i = t.container,
                                a = t.commentContainer;
                            (this.selection.selContext.isInComment() ? a && a.isMounted && !a.element.contains(e.target) : !i.contains(e.taret)) && this.state._backupHitResult && (this.onEnd(e, this.state._backupHitResult, {
                                isMoved: !0
                            }), this.afterOnEnd(e, this.state._backupHitResult), this.resetState()), document.removeEventListener("mouseup", this._onMouseUpOutside)
                        }
                    }, {
                        key: "_attachMouseUpListener",
                        value: function() {
                            document.addEventListener("mouseup", this._onMouseUpOutside)
                        }
                    }, {
                        key: "beforeOnStart",
                        value: function() {
                            this.manager.sendCommandToModule(ge.b.SELECTION, Re.a.KEYBOARD, "onCommandResponseonSelectionBeforeOnStart")
                        }
                    }, {
                        key: "_recordDragStartAttr",
                        value: function(e) {
                            this.state.flexibleHeight = e.pos.height / 2, this.state.startPos = {
                                x: e.pos.posX,
                                y: e.pos.posY + this.state.flexibleHeight
                            }
                        }
                    }, {
                        key: "startOnWaterDrop",
                        value: function(e, t) {
                            if (t.type !== C.b.WATER_DROP || this.isOutOfEditableArea) return !1;
                            var i = this.selection.getRangedSelection(),
                                a = i.begin,
                                n = i.end,
                                o = this.workspace.config.zoom;
                            switch (t.dropItemType) {
                                case gi.b.Cursor:
                                case gi.b.WaterDropCursor:
                                    var s = this.selection.getLeftTopPoint();
                                    this.workspace.waterdrop.setWaterdropCursorPos(s, o, !0);
                                    break;
                                case gi.b.WaterDrop:
                                    if (a && n) {
                                        var r = t.dropItem.isBegin ? [a, n] : [n, a],
                                            l = w()(r, 2),
                                            c = l[0],
                                            u = l[1];
                                        this._recordDragStartAttr(c), this._setSelection(u, c, {
                                            updateOnly: !0
                                        })
                                    }
                            }
                            return this.state._hitResult = t, this.state.dropItemType = t.dropItemType, this.state.dropItem = t.dropItem, this.state.isInteractOnWaterDrop = !0, this.state.startInteractPos = t.pos, !0
                        }
                    }, {
                        key: "onTouchStart",
                        value: function(e, t) {
                            if (this.touchStartWhenScrolling = this.workspace.isScrolling(), this.touchStartWhenScrolling) return this.state.uilState = ge.a.BLOCK, void e.preventDefault();
                            this.state._hitResult = t, this.startOnWaterDrop(e, t) && (e.preventDefault(), this.state.uilState = ge.a.BLOCK), this.data.doc.isTemplate || (this.workspace.getFormatContentManager().showAll = !1)
                        }
                    }, {
                        key: "onMouseDown",
                        value: function(e, t) {
                            if (this.data.doc.isTemplate || (this.workspace.getFormatContentManager().showAll = !1), y.isPad && e.cancelable && e.preventDefault(), this.startOnWaterDrop(e, t)) this.state.uilState = ge.a.BLOCK;
                            else {
                                this.state.isInteract = !1;
                                var i = this.getIPadParam(e);
                                this._preparePosition(e, t, n()({}, i, {
                                    clickStage: "mousedown"
                                })) && (this._attachMouseUpListener(), this.state.uilState = ge.a.BLOCK), this.isAutoNumHit(t.type) || ve.a.dispatchEvent(ve.a.shape.ON_SHAPE_CANCEL_SELECT), this.manager.sendCommandToModule(ge.b.SELECTION, Re.a.KEYBOARD, "onCommandResponseonSelectionOnStart")
                            }
                        }
                    }, {
                        key: "onStart",
                        value: function(e, t) {
                            if (this.state.selectionStage = Re.b.START, "touchstart" === e.type ? this.onTouchStart(e, t) : this.onMouseDown(e, t), y.isPad) {
                                var i = this.manager.UILs.SELECTION.getModule("KEYBOARD");
                                if (i) {
                                    var a = i.currentKeyboardEventsHandler;
                                    a.currentUserInputCompositionState !== fi.a.CompositionUpdate && a.currentUserInputCompositionState !== fi.a.CompositionEnd || this.app.workspace.input.blur()
                                }
                            }
                        }
                    }, {
                        key: "_getCurrentPosWhenDrag",
                        value: function(e, t) {
                            var i = this.state,
                                a = i.startPos,
                                n = i.startInteractPos,
                                o = i.flexibleHeight,
                                s = e.pos,
                                r = t || 2,
                                l = 0;
                            n.y - s.y > r ? l = o : s.y - n.y > r && (l = -o);
                            var c = s.x - n.x,
                                u = s.y - n.y;
                            return {
                                x: a.x + c,
                                y: a.y + l + u
                            }
                        }
                    }, {
                        key: "_extendDragMove",
                        value: function(e, t) {
                            var i = this.state.flexibleHeight,
                                a = this.selection.end,
                                n = this._getCurrentPosWhenDrag(t, i),
                                o = this.manager.hit({
                                    event: e,
                                    pos: n
                                });
                            a.position !== o.position && (this._setSelection(this.startTouchPos, o, {
                                isSend: !0,
                                notRenderSelectDrop: !0
                            }), this.state._hasDrag = !0)
                        }
                    }, {
                        key: "moveOnWaterDrop",
                        value: function(e, t) {
                            if (this.state.isInteractOnWaterDrop) {
                                e.preventDefault();
                                var i = this.state,
                                    a = i.startInteractPos,
                                    n = i.startPos,
                                    o = i.dropItemType,
                                    s = i.dropItem,
                                    r = t.pos;
                                if (a.x && Math.abs(a.x - r.x) > 1 || a.y && Math.abs(a.y - r.y) > 10) switch (o) {
                                    case gi.b.Cursor:
                                    case gi.b.WaterDropCursor:
                                        var l = {
                                            x: r.x,
                                            y: r.y - ((s.waterDropHeight || 0) + 2)
                                        };
                                        if (this.state.singleDropCursorDragMode) this._extendDragMove(e, t), ve.a.dispatchEvent(ve.a.mobile.RENDER_DRAG_MARK, {
                                            visible: !0
                                        });
                                        else {
                                            var c = this.manager.hit({
                                                event: e,
                                                pos: l
                                            });
                                            this._setSelection(c, null, {
                                                isSend: !0,
                                                preventFocus: !0
                                            }), this.startTouchPos = c.position
                                        }
                                        this.workspace.waterdrop.setWaterdropCursorPos({
                                            pos: this.selection.end.pos
                                        }, this.workspace.config.zoom, !1);
                                        break;
                                    case gi.b.WaterDrop:
                                        var u = this._getCurrentPosWhenDrag(t),
                                            p = this.manager.hit({
                                                event: e,
                                                pos: u
                                            });
                                        this.selection.begin || this.selection.setBegin(this.manager.hit({
                                            event: e,
                                            pos: n
                                        }), {
                                            updateOnly: !0
                                        }), this._dealLineBreak(p, n, u), this.selection.setEnd(p, {
                                            isSend: !0,
                                            updateOnly: !0
                                        })
                                }
                                return this.workspace.scrollerHelper && this.workspace.scrollerHelper.updateIfNeeded(e), !0
                            }
                            return !1
                        }
                    }, {
                        key: "onTouchMove",
                        value: function(e, t) {
                            this.moveOnWaterDrop(e, t), Ci.onMoveAfterLongTap(this, t, e)
                        }
                    }, {
                        key: "onMouseMove",
                        value: function(e, t, i) {
                            if (this.state.selectionStage = Re.b.MOVE, this.state.uilState === ge.a.BLOCK && i.isMoved && !this.moveOnWaterDrop(e, t)) {
                                var a = t.pos,
                                    n = this.state._pos;
                                if (n && a && !this.isAutoNumHit(t.type) && t.isInTextbox === this.selection.begin.pos.isInTextbox) {
                                    this._dealLineBreak(t, n, a);
                                    var o = this.selection.selInfo.getSelectionInfo().cells,
                                        s = void 0 === o ? [] : o,
                                        r = s.length > 0 ? this.state._hitResult : this.selection.begin.pos;
                                    !this.validCrossCells && this.isValidCrossCells(s, r, t) && (this.validCrossCells = !0);
                                    var l = {
                                        preventScroll: !0,
                                        activeContentControlUpdated: !0,
                                        isManualRangeSelect: y.isPad,
                                        isMoving: !0,
                                        validCrossCells: this.validCrossCells
                                    };
                                    this._hitDiffFooterArea(r, t, l) || this._setSelection(r, t, l), this.isRestrictEditMode ? this.formatContentController.checkBeginAndEndInSameContentController(r, t) && this.updateActiveFormatedContentControl(t) : this.updateActiveFormatedContentControl(t), this.workspace.scrollerHelper && this.workspace.scrollerHelper.updateIfNeeded(e), this.state.uilState = ge.a.BLOCK
                                }
                            }
                        }
                    }, {
                        key: "isValidCrossCells",
                        value: function(e, t, i) {
                            if (1 === e.length && 1 === e[0].length) {
                                var a = e[0][0];
                                if (a.end - a.begin == 1) return !0;
                                var n = Object(mi.b)(this.app.data, a.begin, a.end - a.begin);
                                return n.length > 0 && "delete" === n[0].type && n[0].range.pos === a.begin && n[0].range.len === a.end - a.begin - 1
                            }
                            return !1
                        }
                    }, {
                        key: "onMove",
                        value: function(e, t) {
                            var i = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : {};
                            "touchmove" === e.type ? this.onTouchMove(e, t) : this.onMouseMove(e, t, i)
                        }
                    }, {
                        key: "_shouldExitCursorDragMode",
                        value: function() {
                            if (!0 === this.state.cursorDragMode) {
                                var e = this.selection,
                                    t = e.begin,
                                    i = e.end;
                                t.position !== i.position ? (this.startTouchPos = null, this._setSelection(t, i)) : !0 === this.state._hasDrag && (this._setSelection(t, null), this.workspace.waterdrop._cursor.switchVisibility(!0), this.state._hasDrag = !1), this.state.cursorDragMode = !1
                            }
                        }
                    }, {
                        key: "_shouldExitSingleWaterDragMode",
                        value: function() {
                            if (!0 === this.state.singleDropCursorDragMode) {
                                var e = this.selection,
                                    t = e.begin,
                                    i = e.end;
                                t.position !== i.position && (this.state.singleDropCursorDragMode = !1, this.startTouchPos = null, this.workspace.waterdrop.reset(), this._setSelection(t, i)), this.state._hasDrag = !1, ve.a.dispatchEvent(ve.a.mobile.RENDER_DRAG_MARK, {
                                    visible: !1
                                })
                            }
                        }
                    }, {
                        key: "endOnWaterDrop",
                        value: function(e, t, i) {
                            if (this.state.isInteractOnWaterDrop) {
                                this._shouldExitCursorDragMode(), this._shouldExitSingleWaterDragMode();
                                var a = t.dropItemType === gi.b.WaterDropCursor || t.dropItemType === gi.b.Cursor,
                                    n = this.selection,
                                    o = n.begin,
                                    s = n.end;
                                if (a && o.position === s.position) {
                                    var r = this.selection.getLeftTopPoint();
                                    this.workspace.waterdrop.setWaterdropCursorPos(r, this.workspace.config.zoom, !0)
                                }
                                return i.isLongTapped && !i.isSwiped && t.type === C.b.WATER_DROP && (t.dropItemType === gi.b.WaterDropCursor && t.dropItemPart === gi.a.Handler || t.dropItemType === gi.b.WaterDrop) ? this.manager.showContextMenuOnSelection() : ve.a.dispatchEvent(ve.a.names.ON_TEXT_FLOAT_MENU_SWITCH, {
                                    visibleSwitch: !0,
                                    throttleTime: he.d
                                }), !0
                            }
                            return !1
                        }
                    }, {
                        key: "restoreSelectionWhenHitOnAutoNum",
                        value: function(e, t) {
                            var i = this.selection,
                                a = i.begin,
                                n = i.end;
                            this.selection.selContext.prevSelInfo = {
                                glyphTail: n.glyphTail
                            }, "lineHome" === a.pos.type && "lineHome" === n.pos.type && (a = n = e);
                            var o = this.selection,
                                s = o.activeShapeIdxPath,
                                r = o.activeShapeTreeType,
                                l = o._selShapeIdxPaths;
                            this.selection.setPosition(a, n, Object.assign(t, {
                                shapeIdxPath: s,
                                shapeTreeType: r,
                                selShapeIdxPaths: l
                            }))
                        }
                    }, {
                        key: "onTouchEnd",
                        value: function(e, t, i) {
                            var a = this;
                            if (!this.touchStartWhenScrolling)
                                if (this.endOnWaterDrop(e, t, i)) Ci.onEnd(this);
                                else {
                                    var n = function() {
                                        var i = {
                                            isSend: !0,
                                            isClick: !0
                                        };
                                        if (y.isPad && Object.assign(i, a.getIPadParam(e)), a._setSelection(t, null, i), !a.app.isReadOnly() && !a.isOutOfEditableArea) {
                                            var n = a.selection.getLeftTopPoint();
                                            a.workspace.waterdrop.setWaterdropCursorPos(n, a.workspace.config.zoom, !0)
                                        }
                                    };
                                    if (!(i.isSwiped || i.isLongTapped || i.isDoubleTap || y.isPad && i.isMultiTouch))
                                        if (this.isAutoNumHit(t.type)) {
                                            if (!this.isRestrictEditMode && !this.app.isReadOnly()) {
                                                var o = {
                                                    isSend: !0,
                                                    applyFormat: !0,
                                                    preventScroll: !0,
                                                    activeContentControlUpdated: !0,
                                                    isClick: !0,
                                                    isManualRangeSelect: y.isPad && i.isMoved
                                                };
                                                this.restoreSelectionWhenHitOnAutoNum(t, o)
                                            }
                                        } else this.isOnTextBoxNotCurrent(t) || this.manager.isTapOnSelection(t) || n();
                                    i.isDoubleTap && this.isOnTextBoxNotCurrent(t) && n(), (i.isDoubleTap || i.isTripleTap) && (t.isFuzzyHit && (this.selection.selContext.isInHeaderFooter || pe.hitHeaderFooterInfo(t.pos, this.data)) || ve.a.dispatchEvent(ve.a.names.ON_TEXT_FLOAT_MENU_SWITCH, {
                                        visibleSwitch: !0
                                    })), Ci.onEnd(this), e.cancelable && e.preventDefault()
                                }
                        }
                    }, {
                        key: "isOnTextBoxNotCurrent",
                        value: function(e) {
                            return e.type === C.b.TEXTBOX_PAGE && e.textbox !== this.app.data.selection.activeTextboxShape
                        }
                    }, {
                        key: "checkIsInContentControlField",
                        value: function(e, t) {
                            var i = e instanceof Object ? e.position : "number" == typeof e ? e : null,
                                a = t instanceof Object ? t.position : "number" == typeof t ? t : null;
                            return !(!this.checkIsInContentControl(i) && !this.checkIsInContentControl(a))
                        }
                    }, {
                        key: "onMouseUp",
                        value: function(e, t, i) {
                            if (!this.endOnWaterDrop(e, t, i)) {
                                var a = t.pos,
                                    n = this.state._pos;
                                if (t.isInTextbox !== this.selection.begin.pos.isInTextbox) return this._setSelection(this.selection.begin, this.selection.end, {
                                    preventScroll: !0,
                                    isClick: !0
                                }), ve.a.dispatchEvent(ve.a.names.ON_TEXT_FLOAT_MENU_SWITCH, {
                                    visibleSwitch: !0
                                }), void this.resetState();
                                if (n && a) {
                                    this._dealLineBreak(t, n, a);
                                    var o = !1;
                                    y.isPad && (o = i.isMoved && this.selection.getNormalRange().len > 0);
                                    var s = {
                                            isSend: !0,
                                            applyFormat: !0,
                                            preventScroll: !0,
                                            activeContentControlUpdated: !0,
                                            isClick: !0,
                                            isManualRangeSelect: o,
                                            validCrossCells: this.validCrossCells,
                                            clickStage: "mouseup"
                                        },
                                        r = this.selection.selInfo.getSelectionInfo().cells,
                                        l = (void 0 === r ? [] : r).length > 0 ? this.state._hitResult : this.selection.begin.pos;
                                    if (Object.assign(s, this.getIPadParam(e)), this.isRestrictEditMode) this.formatContentController.checkBeginAndEndInSameContentController(l, t) ? (i.isMoved || e.shiftKey ? this._setSelection(l, t, s) : this._setSelection(t, t, s), this.updateActiveFormatedContentControl(t)) : this.checkIsOutTextFormField() ? i.isMoved && this.checkIsInContentControlField(l, t) && this.workspace.updateIndicator({
                                        selection: this.selection
                                    }) : this.restoreSelectionWhenHitOnAutoNum(t, s);
                                    else {
                                        var c = t.ctrlInfos && t.ctrlInfos[0];
                                        if (c && this.app.restrictEditHandler.isLimitAreaOn && !this.app.isReadOnly() && !this.app.isInReadingMode()) {
                                            var u = c.ctrl || c;
                                            u.extensionData.isLimitArea && !this.app.restrictEditHandler.hasLimitAreaEditPermission(u) && (window.Toast.info(_i18n("", "This area is already protected by another user and you cannot edit it", "752pf2")), window.collection("wps_protectarea_show", "show", "NoEditPermission"))
                                        }
                                        if (this.isAutoNumHit(t.type)) this.restoreSelectionWhenHitOnAutoNum(t, s);
                                        else {
                                            if (!this._hitDiffFooterArea(l, t, s)) {
                                                var p = t.position - l.position,
                                                    h = 1 === p && this.app.data.doc.getText(l.position, 1).charCodeAt() === ht.b;
                                                0 === p && !this.validCrossCells || 1 === p && h || 0 === p && this.validCrossCells ? this._setSelection(t, t, s) : i.isMoved || e.shiftKey ? this._setSelection(l, t, s) : this._setSelection(t, t, s)
                                            }
                                            this.updateActiveFormatedContentControl(t)
                                        }
                                    }
                                }(i.isDoubleTap || i.isTripleTap) && this.workspace.focusWithoutScroll(), i.isSwiped || e.cancelable && e.preventDefault(), e.button === de.b.LEFT && (i.isDoubleTap || i.isTripleTap || i.isMoved) && (t.isFuzzyHit && (this.selection.selContext.isInHeaderFooter || pe.hitHeaderFooterInfo(t.pos, this.data)) || ve.a.dispatchEvent(ve.a.names.ON_TEXT_FLOAT_MENU_SWITCH, {
                                    visibleSwitch: !0
                                }))
                            }
                        }
                    }, {
                        key: "onEnd",
                        value: function(e, t) {
                            var i = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : {};
                            "touchend" === e.type ? this.onTouchEnd(e, t, i) : this.onMouseUp(e, t, i), this.resetState()
                        }
                    }, {
                        key: "afterOnEnd",
                        value: function(e, t) {
                            this.manager.sendCommandToModule(ge.b.SELECTION, Re.a.KEYBOARD, "onCommandResponseonSelectionAfterOnEnd")
                        }
                    }, {
                        key: "onLeave",
                        value: function(e, t) {
                            this.workspace.isElementAcceptable(e.relatedTarget) || (this.state._backupHitResult = t)
                        }
                    }, {
                        key: "extendSelection",
                        value: function(e, t) {
                            var i = this;
                            return new Promise((function(a, n) {
                                var o = e.isATField,
                                    s = e.hyperLink,
                                    r = i.getPageFieldInDoubleTapIn(e);
                                o && s ? (i.selection.setPosition(s.field.begin, s.field.end, t), a()) : r ? (i.selection.setPosition(r.begin, r.end, t), a()) : e.ctrlInfos && e.ctrlInfos.length > 0 && window.__CONFIG__.wps.enableContentControlSelectAll ? (i.app.data.selection.selAlter.selectAll(), a()) : i.selection.selAlter.extendSelectBlock(e, (function() {
                                    a()
                                }), t)
                            }))
                        }
                    }, {
                        key: "onDoubleTap",
                        value: (i = hi()(regeneratorRuntime.mark((function e(t, i) {
                            var a, n, o;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        a = {
                                            isSend: !0,
                                            isManualRangeSelect: y.isPad && "mousedown" === t.type
                                        }, this.app.isEditMode && (window.APP.data.glyphpool.glyphBuff.getCharCode(i.position) === ht.f ? this.selection.selAlter.selectionBlock(i.position + 1, a) : (n = i && i.glyphGroupInfo) && Object(wt.a)(n) || (o = ("touchstart" === t.type || "touchend" === t.type) && this.isOnTextBoxNotCurrent(i), Object.assign(a, this.getIPadParam(t)), o || this.extendSelection(i, a).then((function() {})))), this.resetState();
                                    case 3:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e, t) {
                            return i.apply(this, arguments)
                        })
                    }, {
                        key: "onTripleTap",
                        value: function(e, t) {
                            if (t) {
                                if (window.__CONFIG__.wps.enableContentControlSelectAll && t.ctrlInfos && t.ctrlInfos.length > 0) return this.app.data.selection.selAlter.selectAll(), void this.resetState();
                                var i = t.position;
                                this.selection.selAlter.selectParagraph(i, {
                                    isManualRangeSelect: y.isPad && "mousedown" === e.type,
                                    isTripleTap: !0
                                }), this.resetState()
                            }
                        }
                    }, {
                        key: "longTapOnWaterDrop",
                        value: function(e, t) {
                            if (this.state.dropItemType === gi.b.Cursor || this.state.dropItemType === gi.b.WaterDropCursor) {
                                this.state.singleDropCursorDragMode = !0;
                                var i = this.selection.getRangedSelection().begin;
                                this.startTouchPos = i.position, this._recordDragStartAttr(i), ve.a.dispatchEvent(ve.a.mobile.RENDER_DRAG_MARK, {
                                    visible: !0
                                }), this.state.uilState = ge.a.BLOCK
                            }
                        }
                    }, {
                        key: "onLongTap",
                        value: function(e, t) {
                            Ci.onLongTap(this, t, e)
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            var i = e.event,
                                a = e.type,
                                n = e.context;
                            if (!C.a.TEXT.includes(t.type) && this.state.uilState !== ge.a.BLOCK) return this.state.uilState;
                            if (this.isRestrictEditMode && t && this.data.doc.getSubDocType(t.position) === N.Comment) return this.state.uilState;
                            switch (a) {
                                case he.a.START:
                                    var o = i.button;
                                    o && o !== de.b.LEFT || (this.beforeOnStart(i, t), this.onStart(i, t));
                                    break;
                                case he.a.MOVE:
                                    this.onMove(i, t, n);
                                    break;
                                case he.a.END:
                                    this.onEnd(i, t, n), this.afterOnEnd(i, t);
                                    break;
                                case he.a.LEAVE:
                                    this.onLeave(i, t);
                                    break;
                                case he.a.PRE_DOUBLE_TAP:
                                    this.onDoubleTap(i, t);
                                    break;
                                case he.a.PRE_TRIPLE_TAP:
                                    this.onTripleTap(i, t), window.collection("commandshortcut", "click", "triple_click");
                                    break;
                                case he.a.LONG_TAP:
                                    this.onLongTap(i, t);
                                    break;
                                default:
                                    this.state.uilState = ge.a.CONTINUE
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onSelectionChanged",
                        value: function(e, t) {
                            t && t.applyFormat && this.manager.editHandler.state.copiedFormat && (this.selection.selInfo.info.isNonEditableInRestrictedMode || this.manager.editHandler.pasteFormat(), window.__WPSENV__.reduxDispatch(Object(bi.applyFormatPainter)()), ve.a.dispatchEvent(ve.a.formatPainter.ON_FORMAT_PAINTER_APPLIED))
                        }
                    }, {
                        key: "onInsertEmptyDefaultContent",
                        value: function(e) {
                            this.resetState()
                        }
                    }, {
                        key: "getPageFieldInDoubleTapIn",
                        value: function(e) {
                            if (e.isInTextbox && this.selection.selContext.isInHeaderFooter || e.glyphGroupInfo && e.glyphGroupInfo.zone && e.glyphGroupInfo.zone.isEqZone) {
                                var t = this.data.doc.fields.getField(e.position);
                                if (t && ("PAGE" === t.type || "NUMPAGES" === t.type || "EQ" === t.type)) return t
                            }
                            return null
                        }
                    }, {
                        key: "onKeyboardEvent",
                        value: function(e) {
                            var t = e.type;
                            if (this.state.uilState === ge.a.BLOCK) switch (t) {
                                case "keydown":
                                case "input":
                                case "compositionend":
                                case "compositionupdate":
                                case "compositionstart":
                                    this.manager.sendCommandToModule(ge.b.SELECTION, Re.a.KEYBOARD, "onCommandResponseonKeyboardEvent", e)
                            }
                            switch (t) {
                                case "input":
                                case "compositionend":
                                case "compositionupdate":
                                case "compositionstart":
                                    ve.a.dispatchEvent(ve.a.names.ON_TEXT_FLOAT_MENU_SWITCH, {
                                        visibleSwitch: !1
                                    });
                                    break;
                                case "keydown":
                                    var i = [vi.ESC, vi.ALT, vi.SHIFT];
                                    e.repeat || -1 == i.indexOf(e.keyCode) || ve.a.dispatchEvent(ve.a.names.ON_TEXT_FLOAT_MENU_SWITCH, {
                                        visibleSwitch: !1
                                    })
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onCustomEvent",
                        value: function(e) {
                            return e.type === ve.a.names.SELECTION_CHANGE_AND_CONTENT_UPDATED && this.state.uilState === ge.a.BLOCK && this.manager.sendCommandToModule(ge.b.SELECTION, Re.a.TABLE, "onCommandResponseSelectionEvent", e), this.state.uilState
                        }
                    }, {
                        key: "getIPadParam",
                        value: function(e) {
                            if (y.isPad && e.target && e.target.className && e.target.className.indexOf && -1 !== e.target.className.indexOf("page-container")) return {
                                preventScroll: !1,
                                preventFocus: !0
                            };
                            return {}
                        }
                    }, {
                        key: "_setSelection",
                        value: function(e, t) {
                            var i = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : {},
                                a = this.data.doc.viewSettings.getHiddenTextShow();
                            if (e && t && e.position === t.position && t.position - 1 >= 0 && !a) {
                                var n = t.position - 1,
                                    o = this.data.doc.getDataLogic("final"),
                                    s = o && o.getChpx(n),
                                    r = s && s.prop && s.prop.vanish;
                                if (r) {
                                    var l = yi.a.movePreviousPosition(this.data, t);
                                    e.position = l, t.position = l
                                }
                            }
                            void 0 === i.adjustAtHyperlink && (i.adjustAtHyperlink = !0), this.selection.setPosition(e, t, i)
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.CONTINUE,
                                _pos: null,
                                selectionStage: Re.b.INIT
                            }
                        }
                    }, {
                        key: "isOutOfEditableArea",
                        get: function() {
                            return !!this.app.restrictEditHandler.isInFormProtectMode && !this.app.formatContentController.checkIsInContentControl()
                        }
                    }]), t
                }(me.a);
            _i.events = [{
                type: he.a.START,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.MOVE,
                target: Me.a.view,
                options: {
                    throttleParams: [16, {
                        trailing: !1
                    }]
                },
                flag: Me.b.gesture
            }, {
                type: he.a.PRE_DOUBLE_TAP,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.PRE_TRIPLE_TAP,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.LONG_TAP,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.END,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: he.a.LEAVE,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: "input",
                target: Me.a.input,
                flag: Me.b.native
            }, {
                type: "compositionend",
                target: Me.a.input,
                flag: Me.b.native
            }, {
                type: "compositionstart",
                target: Me.a.input,
                flag: Me.b.native
            }, {
                type: "compositionupdate",
                target: Me.a.input,
                flag: Me.b.native
            }, {
                type: "keydown",
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.SELECTION_CHANGE_AND_CONTENT_UPDATED,
                target: Me.a.window,
                flag: Me.b.native
            }].concat(s()(y.isPad ? [{
                type: he.a.START,
                target: Me.a.waterdropElements,
                flag: Me.b.gesture
            }, {
                type: he.a.MOVE,
                target: Me.a.waterdropElements,
                flag: Me.b.gesture
            }, {
                type: he.a.END,
                target: Me.a.waterdropElements,
                flag: Me.b.gesture
            }, {
                type: he.a.LONG_TAP,
                target: Me.a.waterdropElements,
                flag: Me.b.gesture
            }] : []));
            var Ei = _i,
                wi = i("134e"),
                Ti = i.n(wi),
                Si = i("2c4e"),
                Ii = i("55da"),
                Oi = i("c7b3"),
                Pi = i("e4c2"),
                ki = [],
                Ai = [vi.CMD_OR_CTRL],
                Ni = [vi.SHIFT],
                Ri = [vi.ALT],
                Mi = [vi.CMD_OR_CTRL, vi.SHIFT],
                Li = [vi.CMD_OR_CTRL, vi.ALT],
                xi = [vi.SHIFT, vi.ALT],
                Di = [vi.MAC_CTRL];

            function Hi() {
                if (window.APP.isPCMode() || window.APP.isPaginationMode()) {
                    var e = window.APP.data.selection,
                        t = e.activeShape,
                        i = e._selShapeIdxPaths,
                        a = e.activeShapeIdxPath;
                    if (t && !t.topShape.isEmbedShape && !i) return {
                        gcp: t.pos,
                        id: t.id,
                        shapeTreeType: t.shape_tree_type,
                        shapeIdxPath: a
                    }
                }
            }
            var Bi = function() {
                    function e() {
                        return l()(this, e), "object" === Ti()(e._instance_) ? e._instance_ : (e._instance_ = this, this)
                    }
                    return u()(e, [{
                        key: "init",
                        value: function(e, t, i, a) {
                            this.input = e, this.editor = t, this.selection = i, this.workspace = a
                        }
                    }, {
                        key: "getInputConfig",
                        value: function() {
                            var e = this,
                                t = {
                                    get readOnly() {
                                        var e = window.APP;
                                        return !(!e.data.selection.selContext.isInComment() || !e.isAclComment)
                                    }
                                },
                                i = Object.assign({
                                    composingDisabled: !0,
                                    offlineDisabled: !0,
                                    deleteWithControlDisabled: !0,
                                    inReadOnlyDocumentFieldDisabled: !0,
                                    unEditableCommentDisabled: !0
                                }, t),
                                a = function(t) {
                                    e.inputHandler.collection.begin(Ii.b.DELETE_TEXT), e.editor.deleteText(t), e.inputHandler.collection.end()
                                };
                            return [
                                [ki, vi.BACKSPACE, function() {
                                    e.editor.headerLine.deleteHeaderLine(!0);
                                    var t = e.input.value;
                                    t && t.length ? e.input.value = t.substring(0, -1) : a(!0)
                                }, i],
                                [ki, vi.DELETE, function() {
                                    e.editor.headerLine.deleteHeaderLine(!1), a(!1)
                                }, i],
                                [ki, vi.ENTER, function() {
                                    if (e.input.value = "", e.selection.selContext.isInComment()) {
                                        if (e.selection.isComposing) return;
                                        if (e.workspace.revisionComment.isReEditComment) return e.workspace.app.uilManager.exitCommentBody(), e.workspace.app.uilManager.resetCommentElements(), void setTimeout((function() {
                                            e.selection.setPosition(e.selection.begin.pos, void 0, {
                                                isSend: !0
                                            })
                                        }), 50);
                                        e.editor.commitAndInsertNewTempComment()
                                    } else e.inputHandler.collection.begin(Ii.b.INSERT_PARAGRAPH), e.editor.insertParagraph(), e.inputHandler.collection.end()
                                }, Object.assign({
                                    offlineDisabled: !0,
                                    insertWithControlDisabled: !0,
                                    inReadOnlyDocumentFieldDisabled: !0,
                                    unEditableCommentDisabled: !0
                                }, t)],
                                [ki, vi.TAB, function() {
                                    Object(Pi.f)() ? ve.a.dispatchEvent(ve.a.ai.AI_ACCOMPANY_WRITING_TAB_APPLY) : e.selection.selContext.isInComment() || e.selection.selContext.separatorLineInfo || (e.inputHandler.collection.begin(Ii.b.INSERT_TAB), e.editor.insertTab(!1), e.inputHandler.collection.end())
                                }, {
                                    offlineDisabled: !0,
                                    insertWithControlDisabled: !0,
                                    inReadOnlyDocumentFieldDisabled: !0
                                }],
                                [ki, vi.HOME, function() {
                                    window.APP.restrictEditHandler.isInFormProtectMode || (!window.APP.isReadOnly() || window.APP.isReadOnlyComment() && e.isInCommentInput()) && (e.selection.selAlter.toLineStart(), e.workspace.makesureCursorVisible(), window.collection("commandshortcut", "click", "home"))
                                }, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [ki, vi.END, function() {
                                    window.APP.restrictEditHandler.isInFormProtectMode || (!window.APP.isReadOnly() || window.APP.isReadOnlyComment() && e.isInCommentInput()) && (e.selection.selAlter.toLineEnd(), e.workspace.makesureCursorVisible(), window.collection("commandshortcut", "click", "end"))
                                }, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [ki, vi.LEFT, function() {
                                    if (!window.APP.isReadOnly() || window.APP.isReadOnlyComment() && e.isInCommentInput()) {
                                        var t = Hi();
                                        if (t) {
                                            var i = t.gcp,
                                                a = t.id,
                                                n = t.shapeTreeType,
                                                o = t.shapeIdxPath,
                                                s = -1 / window.APP.workspace.getScaleValue();
                                            window.APP.editor.picture.moveShape(i, a, n, Object(M.f)(s), 0, o)
                                        } else e.selection.selAlter.previousPosition(), e.workspace.makesureCursorVisible()
                                    } else window.APP.isHistoryVersionCompare ? (window.collection("commandbar", "click", "revision_previous_shortcut"), e.workspace.revisionComment.versionCompare.handPrevClick(!1)) : e.workspace.scrollerHelper.toX(e.workspace.scrollLeft - 80)
                                }, {
                                    composingDisabled: !0,
                                    inputtingDisabled: !0,
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [ki, vi.UP, function() {
                                    if (!window.APP.isReadOnly() || window.APP.isReadOnlyComment() && e.isInCommentInput()) {
                                        var t = Hi();
                                        if (t) {
                                            var i = t.gcp,
                                                a = t.id,
                                                n = t.shapeTreeType,
                                                o = t.shapeIdxPath,
                                                s = -1 / window.APP.workspace.getScaleValue();
                                            window.APP.editor.picture.moveShape(i, a, n, 0, Object(M.f)(s), o)
                                        } else if (e.selection.selAlter.upPosition(), e.workspace.makesureCursorVisible(), window.APP.isWebMode()) {
                                            var r = e.selection.begin.pos.line.range;
                                            0 !== window.APP.workspace.element.cacheDOMAttr.scrollTop && 0 === r.begin && (e.workspace.scrollerHelper.startPassiveScroll(), e.workspace.element.scrollTop = 0)
                                        }
                                    } else window.APP.isHistoryVersionCompare ? (window.collection("commandbar", "click", "revision_previous_shortcut"), e.workspace.revisionComment.versionCompare.handPrevClick(!1)) : e.workspace.scrollerHelper.toY(e.workspace.scrollTop - 80)
                                }, {
                                    composingDisabled: !0,
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [ki, vi.RIGHT, function() {
                                    if (!window.APP.isReadOnly() || window.APP.isReadOnlyComment() && e.isInCommentInput()) {
                                        var t = Hi();
                                        if (t) {
                                            var i = t.gcp,
                                                a = t.id,
                                                n = t.shapeTreeType,
                                                o = t.shapeIdxPath,
                                                s = 1 / window.APP.workspace.getScaleValue();
                                            window.APP.editor.picture.moveShape(i, a, n, Object(M.f)(s), 0, o)
                                        } else e.selection.selAlter.nextPosition(), e.workspace.makesureCursorVisible()
                                    } else window.APP.isHistoryVersionCompare ? (window.collection("commandbar", "click", "revision_next_shortcut"), e.workspace.revisionComment.versionCompare.handNextClick(!1)) : e.workspace.scrollerHelper.toX(e.workspace.scrollLeft + 80)
                                }, {
                                    composingDisabled: !0,
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [ki, vi.DOWN, function() {
                                    if (!window.APP.isReadOnly() || window.APP.isReadOnlyComment() && e.isInCommentInput()) {
                                        var t = Hi();
                                        if (t) {
                                            var i = t.gcp,
                                                a = t.id,
                                                n = t.shapeTreeType,
                                                o = t.shapeIdxPath,
                                                s = 1 / window.APP.workspace.getScaleValue();
                                            window.APP.editor.picture.moveShape(i, a, n, 0, Object(M.f)(s), o)
                                        } else e.selection.selAlter.downPosition(), e.workspace.makesureCursorVisible()
                                    } else window.APP.isHistoryVersionCompare ? (window.collection("commandbar", "click", "revision_next_shortcut"), e.workspace.revisionComment.versionCompare.handNextClick(!1)) : e.workspace.scrollerHelper.toY(e.workspace.scrollTop + 80)
                                }, {
                                    composingDisabled: !0,
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [ki, vi.PAGEUP, function() {
                                    e.workspace.pageUp()
                                }, {
                                    readOnly: !0,
                                    commentDisabled: !0,
                                    isInReadingMode: !0
                                }],
                                [ki, vi.PAGEDOWN, function() {
                                    e.workspace.pageDown()
                                }, {
                                    readOnly: !0,
                                    commentDisabled: !0,
                                    isInReadingMode: !0
                                }],
                                [Ai, vi.LEFT, function() {
                                    e.selection.selAlter.keyboardSelectLeftWords(), e.workspace.makesureCursorVisible(!0)
                                }],
                                [Ai, vi.RIGHT, function() {
                                    e.selection.selAlter.keyboardSelectRightWords(), e.workspace.makesureCursorVisible(!0)
                                }],
                                [Ai, vi.UP, function() {
                                    e.selection.selAlter.keyboardToParagraphHead(), e.workspace.makesureCursorVisible(!0)
                                }],
                                [Ai, vi.DOWN, function() {
                                    e.selection.selAlter.keyboardToParagraphEnd(), e.workspace.makesureCursorVisible(!0)
                                }],
                                [Ai, vi.A, function() {
                                    e.selection.selAlter.selectAll()
                                }, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Ai, vi.B, function() {
                                    window.collection("commandshortcut", "click", "bold"), e.editor.bold()
                                }, {
                                    offlineDisabled: !0,
                                    formatWithControlDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Ai, vi.C, function() {
                                    e.editor.copy()
                                }, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Ai, vi.E, function() {
                                    e.editor.align_horiz(), window.collection("commandshortcut", "click", "horiz")
                                }, {
                                    offlineDisabled: !0,
                                    restrictEditModeDisabled: !0,
                                    formatWithControlDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Ai, vi.I, function() {
                                    window.collection("commandshortcut", "click", "italic"), e.editor.italic()
                                }, {
                                    offlineDisabled: !0,
                                    formatWithControlDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Ai, vi.J, function() {
                                    e.editor.align_both(), window.collection("commandshortcut", "click", "both")
                                }, {
                                    offlineDisabled: !0,
                                    formatWithControlDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Ai, vi.K, function() {
                                    e.editor.openHyperLink(), window.collection("commandshortcut", "click", "insert_url")
                                }, {
                                    offlineDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Ai, vi.L, function() {
                                    e.editor.align_left(), window.collection("commandshortcut", "click", "left")
                                }, {
                                    offlineDisabled: !0,
                                    formatWithControlDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Ai, vi.R, function() {
                                    e.editor.align_right(), window.collection("commandshortcut", "click", "right")
                                }, {
                                    macDisabled: !0,
                                    offlineDisabled: !0,
                                    restrictEditModeDisabled: !0,
                                    formatWithControlDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Ai, vi.U, function() {
                                    window.collection("commandshortcut", "click", "underline"), e.editor.underline()
                                }, {
                                    offlineDisabled: !0,
                                    formatWithControlDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Ai, vi.X, function() {
                                    e.editor.cut()
                                }, {
                                    offlineDisabled: !0,
                                    readOnly: !0,
                                    deleteWithControlDisabled: !0,
                                    inReadOnlyDocumentFieldDisabled: !0,
                                    unEditableCommentDisabled: !0
                                }],
                                [Ai, vi.LEFT_PARENTHESIS, function() {
                                    e.editor.font_size_minus(), window.collection("commandshortcut", "click", "size_minus")
                                }, {
                                    offlineDisabled: !0,
                                    formatWithControlDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Ai, vi.RIGHT_PARENTHESIS, function() {
                                    e.editor.font_size_add(), window.collection("commandshortcut", "click", "size_add")
                                }, {
                                    offlineDisabled: !0,
                                    formatWithControlDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Ai, vi.ENTER, function() {
                                    e.editor.toNextPageStart(), window.collection("commandshortcut", "click", "insert_page_break")
                                }, {
                                    offlineDisabled: !0,
                                    formatControlDisabled: !0,
                                    headerFooterDisabled: !0,
                                    webModDisabled: !0,
                                    textModDisabled: !0,
                                    insertWithControlDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Ai, vi.INSERT, function() {
                                    e.editor.copy(), window.collection("commandshortcut", "click", "copyresult_value_2")
                                }, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Ni, vi.LEFT, function() {
                                    e.selection.selAlter.moveLeft(), e.editor.closeLastTransact(), e.workspace.makesureCursorVisible(!0)
                                }, {
                                    readOnly: !0,
                                    inputtingDisabled: !0,
                                    isInReadingMode: !0
                                }],
                                [Ni, vi.UP, function() {
                                    e.selection.selAlter.moveUp(), e.editor.closeLastTransact(), e.workspace.makesureCursorVisible(!0)
                                }, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Ni, vi.RIGHT, function() {
                                    e.selection.selAlter.moveRight(), e.editor.closeLastTransact(), e.workspace.makesureCursorVisible(!0)
                                }, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Ni, vi.DOWN, function() {
                                    e.selection.selAlter.moveDown(), e.editor.closeLastTransact(), e.workspace.makesureCursorVisible(!0)
                                }, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Ni, vi.HOME, function() {
                                    (!window.APP.isReadOnly() || window.APP.isReadOnlyComment() && e.isInCommentInput()) && (e.selection.selAlter.toLineStart(!0), e.workspace.makesureCursorVisible(!0), window.collection("commandshortcut", "click", "shift+home"))
                                }, {
                                    restrictEditModeDisabled: !0,
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Ni, vi.END, function() {
                                    (!window.APP.isReadOnly() || window.APP.isReadOnlyComment() && e.isInCommentInput()) && (e.selection.selAlter.toLineEnd(!0), e.workspace.makesureCursorVisible(!0), window.collection("commandshortcut", "click", "shift+end"))
                                }, {
                                    restrictEditModeDisabled: !0,
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Ni, vi.TAB, function() {
                                    Object(Pi.f)() ? ve.a.dispatchEvent(ve.a.ai.AI_ACCOMPANY_WRITING_TAB_APPLY) : e.selection.selContext.isInComment() || e.selection.selContext.separatorLineInfo || (e.inputHandler.collection.begin(Ii.b.INSERT_TAB), e.editor.insertTab(!0), e.inputHandler.collection.end())
                                }, {
                                    offlineDisabled: !0,
                                    insertWithControlDisabled: !0
                                }],
                                [Ni, vi.PAGEUP, function() {
                                    e.workspace.pageUp(!0)
                                }, {
                                    commentDisabled: !0
                                }],
                                [Ni, vi.PAGEDOWN, function() {
                                    e.workspace.pageDown(!0)
                                }, {
                                    commentDisabled: !0
                                }],
                                [Ni, vi.BACKSPACE, function() {
                                    a(!0)
                                }, i],
                                [Ni, vi.DELETE, function() {
                                    a(!1)
                                }, i],
                                [Ni, vi.ENTER, function() {
                                    e.selection.selContext.isInComment() ? (e.inputHandler.collection.begin(Ii.b.INSERT_PARAGRAPH), e.input.value = "", e.editor.insertParagraph(), e.inputHandler.collection.end()) : e.editor.insertBreak(Oi.g)
                                }, Object.assign({}, t)],
                                [Mi, vi.LEFT, function() {
                                    e.selection.selAlter.keyboardLightSelectLeftWords("light"), e.workspace.makesureCursorVisible(!0)
                                }, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Mi, vi.RIGHT, function() {
                                    e.selection.selAlter.keyboardLightSelectRightWords(), e.workspace.makesureCursorVisible(!0)
                                }, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Mi, vi.UP, function() {
                                    e.selection.selAlter.keyboardToSelectParagraphHead(), e.workspace.makesureCursorVisible(!0)
                                }, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Mi, vi.DOWN, function() {
                                    e.selection.selAlter.keyboardToSelectParagraphEnd(), e.workspace.makesureCursorVisible(!0)
                                }, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Mi, vi.I, function() {
                                    window.collection("commandshortcut", "click", "bullets_apply"), e.editor.bullets()
                                }, {
                                    offlineDisabled: !0,
                                    restrictEditModeDisabled: !0,
                                    formatWithControlDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Mi, vi.U, function() {
                                    window.collection("commandshortcut", "click", "numbering_apply"), e.editor.numbering()
                                }, {
                                    offlineDisabled: !0,
                                    restrictEditModeDisabled: !0,
                                    formatWithControlDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Mi, vi.Y, function() {
                                    window.collection("commandshortcut", "click", "tasklist_apply"), e.editor.tasklist()
                                }, {
                                    offlineDisabled: !0,
                                    restrictEditModeDisabled: !0,
                                    formatWithControlDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Mi, vi.J, function() {
                                    e.editor.align_decentralized(), window.collection("commandshortcut", "click", "decentralized")
                                }, {
                                    offlineDisabled: !0,
                                    restrictEditModeDisabled: !0,
                                    formatWithControlDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Mi, vi.HOME, function() {
                                    e.selection.selAlter.toPageStart(!0)
                                }, {
                                    restrictEditModeDisabled: !0
                                }],
                                [Mi, vi.END, function() {
                                    e.selection.selAlter.toPageEnd(!0)
                                }],
                                [Li, vi.M, function() {
                                    e.editor.insertComment(), window.collection("commandbar", "click", "comment_shortcut")
                                }, {
                                    offlineDisabled: !0,
                                    restrictEditModeDisabled: !0,
                                    commentWithControlDisabled: !0,
                                    commentDisabled: !0,
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Li, vi.COMMON_KEYCODE.NUM0, function() {
                                    window.APP.editor.setStyle(0)
                                }, {
                                    winDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Li, vi.COMMON_KEYCODE.NUM1, function() {
                                    window.APP.editor.setStyle(1)
                                }, {
                                    winDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Li, vi.COMMON_KEYCODE.NUM2, function() {
                                    window.APP.editor.setStyle(2)
                                }, {
                                    winDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Li, vi.COMMON_KEYCODE.NUM3, function() {
                                    window.APP.editor.setStyle(3)
                                }, {
                                    winDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Li, vi.COMMON_KEYCODE.NUM4, function() {
                                    window.APP.editor.setStyle(4)
                                }, {
                                    winDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Li, vi.COMMON_KEYCODE.NUM5, function() {
                                    window.APP.editor.setStyle(5)
                                }, {
                                    winDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Li, vi.COMMON_KEYCODE.NUM6, function() {
                                    window.APP.editor.setStyle(6)
                                }, {
                                    winDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Li, vi.COMMON_KEYCODE.NUM7, function() {
                                    window.APP.editor.setStyle(7)
                                }, {
                                    winDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Li, vi.COMMON_KEYCODE.NUM8, function() {
                                    window.APP.editor.setStyle(8)
                                }, {
                                    winDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [Li, vi.COMMON_KEYCODE.NUM9, function() {
                                    window.APP.editor.setStyle(9)
                                }, {
                                    winDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [xi, vi.COMMA, function() {
                                    e.editor.reduce_indentation(), window.collection("commandshortcut", "click", "reduce_indentation")
                                }, {
                                    offlineDisabled: !0,
                                    restrictEditModeDisabled: !0,
                                    formatWithControlDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [xi, vi.PERIOD, function() {
                                    e.editor.increase_indentation(), window.collection("commandshortcut", "click", "increase_indentation")
                                }, {
                                    offlineDisabled: !0,
                                    restrictEditModeDisabled: !0,
                                    formatWithControlDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [xi, vi.COMMON_KEYCODE.NUM0, function() {
                                    window.APP.editor.setStyle(0)
                                }, {
                                    macDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [xi, vi.COMMON_KEYCODE.NUM1, function() {
                                    window.APP.editor.setStyle(1)
                                }, {
                                    macDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [xi, vi.COMMON_KEYCODE.NUM2, function() {
                                    window.APP.editor.setStyle(2)
                                }, {
                                    macDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [xi, vi.COMMON_KEYCODE.NUM3, function() {
                                    window.APP.editor.setStyle(3)
                                }, {
                                    macDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [xi, vi.COMMON_KEYCODE.NUM4, function() {
                                    window.APP.editor.setStyle(4)
                                }, {
                                    macDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [xi, vi.COMMON_KEYCODE.NUM5, function() {
                                    window.APP.editor.setStyle(5)
                                }, {
                                    macDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [xi, vi.COMMON_KEYCODE.NUM6, function() {
                                    window.APP.editor.setStyle(6)
                                }, {
                                    macDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [xi, vi.COMMON_KEYCODE.NUM7, function() {
                                    window.APP.editor.setStyle(7)
                                }, {
                                    macDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [xi, vi.COMMON_KEYCODE.NUM8, function() {
                                    window.APP.editor.setStyle(8)
                                }, {
                                    macDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [xi, vi.COMMON_KEYCODE.NUM9, function() {
                                    window.APP.editor.setStyle(9)
                                }, {
                                    macDisabled: !0,
                                    commentDisabled: !0
                                }],
                                [xi, vi.LEFT, function() {
                                    e.editor.increaseTitleStyle()
                                }, {
                                    commentDisabled: !0
                                }],
                                [xi, vi.RIGHT, function() {
                                    e.editor.decreaseTitleStyle()
                                }, {
                                    commentDisabled: !0
                                }]
                            ]
                        }
                    }, {
                        key: "getGlobalConfig",
                        value: function() {
                            var e = this;
                            return [
                                [Ai, vi.HOME, function() {
                                    e.selection.selAlter.toPageStart(), e.workspace.makesureCursorVisible(), window.collection("commandshortcut", "click", "ctrl+home")
                                }, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Ai, vi.END, function() {
                                    e.selection.selAlter.toPageEnd(), e.workspace.makesureCursorVisible(), window.collection("commandshortcut", "click", "ctrl+end")
                                }, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Ai, vi.F, function() {
                                    e.editor.find(), window.collection("commandshortcut", "click", "find")
                                }, {
                                    readOnly: !0,
                                    restrictEditModeDisabled: !0,
                                    commentDisabled: !0,
                                    cachePreviewDisabled: !0,
                                    isInReadingMode: !0
                                }],
                                [Ai, vi.H, function() {
                                    e.editor.replace(), window.collection("commandshortcut", "click", "replace")
                                }, {
                                    restrictEditModeDisabled: !0,
                                    commentDisabled: !0,
                                    cachePreviewDisabled: !0
                                }, function(t) {
                                    var i = e.selection.selInfo.info || {},
                                        a = i.isInReadonlyDocumentField,
                                        n = i.isSelectionRangeNonEditable;
                                    return !a && !n
                                }],
                                [Ai, vi.P, Si.default.names.file.ON_PRINT, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Ai, vi.S, function() {
                                    e.editor.closeLastTransact(), e.editor.save()
                                }, {
                                    readOnly: !0,
                                    offlineDisabled: !0,
                                    isInReadingMode: !0
                                }],
                                [ki, vi.F3, ve.a.names.DOC_FIND_NEXT, {
                                    macDisabled: !0,
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Ni, vi.F3, ve.a.names.DOC_FIND_PREV, {
                                    macDisabled: !0,
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Ai, vi.G, ve.a.names.DOC_FIND_NEXT, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Mi, vi.G, ve.a.names.DOC_FIND_PREV, {
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Ai, vi.Y, function() {
                                    var t = window.APP.data.selection.compositionState;
                                    !(y.isPad && (t === fi.a.CompositionUpdate || t === fi.a.CompositionEnd)) && window.g_rpt.canRedo() && e.editor.redo(!0), window.collection("commandshortcut", "click", "redo")
                                }, {
                                    offlineDisabled: !0,
                                    otherInputDisabled: !0
                                }, function() {
                                    return e.isInRestrictNonEditAble()
                                }],
                                [Ai, vi.Z, function() {
                                    var t = window.APP.data.selection.compositionState;
                                    !(y.isPad && (t === fi.a.CompositionUpdate || t === fi.a.CompositionEnd)) && window.g_rpt.canUndo() && e.editor.undo(!0), window.collection("commandshortcut", "click", "undo")
                                }, {
                                    offlineDisabled: !0,
                                    otherInputDisabled: !0
                                }, function() {
                                    return e.isInRestrictNonEditAble()
                                }],
                                [ki, vi.SPACEBAR, function() {}, {
                                    disabledInAllInput: !0
                                }, function(e) {
                                    return e.target === document.body || window.APP.workspace.element.contains(e.target)
                                }],
                                [Ri, vi.SLASH, function() {
                                    (y.isWindows || y.isAndroidPad) && (ve.a.dispatchEvent(ve.a.shortcutKey.FunctionShortcutKey), window.collection("commandshortcut", "click", "functionshortcut_windows"))
                                }, {
                                    macDisabled: !0,
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }],
                                [Di, vi.SLASH, function(t) {
                                    if (y.isMacOs || y.isIPad) {
                                        var i = e.inputHandler;
                                        i && (i.lastestShortcutKey = t.key, i.lastestShortcutTime = Date.now()), ve.a.dispatchEvent(ve.a.shortcutKey.FunctionShortcutKey), window.collection("commandshortcut", "click", "functionshortcut_macos")
                                    }
                                }, {
                                    winDisabled: !0,
                                    readOnly: !0,
                                    isInReadingMode: !0
                                }]
                            ].map((function(e) {
                                return e[3] || (e[3] = {}), e[3].global = !0, e
                            }))
                        }
                    }, {
                        key: "isInCommentInput",
                        value: function() {
                            var e = this.selection.selContext;
                            return e.isInComment() && e.isCommentEditable
                        }
                    }, {
                        key: "isInRestrictNonEditAble",
                        value: function() {
                            var e = (this.selection.selInfo.info || {}).isSelectionRangeNonEditable,
                                t = window.APP.restrictEditHandler,
                                i = t.isInReadonlyProtectMode,
                                a = t.isInCommentProtectMode;
                            return !i && !a || !e
                        }
                    }, {
                        key: "inputHandler",
                        get: function() {
                            return this.workspace.app.uilManager.getModule(ge.b.SELECTION, Re.a.KEYBOARD).currentKeyboardEventsHandler
                        }
                    }]), e
                }(),
                Fi = i("7bdc"),
                Ui = i("d84c"),
                Wi = i("825a"),
                ji = i("29b3"),
                Gi = fi.a.CompositionInit,
                zi = fi.a.CompositionStart,
                Vi = fi.a.CompositionUpdate,
                Ki = fi.a.CompositionEnd,
                Xi = 0,
                Yi = 1,
                Zi = function(e) {
                    function t() {
                        var e;
                        l()(this, t);
                        var i, a = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this));
                        return "object" === Ti()(t._instance_) ? (i = t._instance_, h()(a, i)) : (t._instance_ = a, a._compositionDurationSelectionPosition = -1, a._quickInputQueue = [], a.debounceInputEventHandler = window.utils.Lodash.debounce((function(e, t) {
                            a.handleDeounceInput(e, t)
                        }), 16), a._currentUserInputCompositionState = Gi, a._lastCompositionEndData = "", e = a, h()(a, e))
                    }
                    return m()(t, e), u()(t, [{
                        key: "handleUpdateSelectionAfterOnEnd",
                        value: function() {}
                    }, {
                        key: "updatecompositionDurationSelectionPosition",
                        value: function() {
                            if (this.currentUserInputCompositionState === Vi) {
                                var e = window.APP.data.selection.getNormalRange();
                                this._compositionDurationSelectionPosition = e.pos
                            }
                        }
                    }, {
                        key: "resetCompositionDurationSelectionPosition",
                        value: function() {
                            this._compositionDurationSelectionPosition = -1
                        }
                    }, {
                        key: "updateUserInputCompositionState",
                        value: function(e) {
                            var t = this.currentUserInputCompositionState;
                            switch (e) {
                                case Vi:
                                    if (t !== Vi && t !== zi) return;
                                    break;
                                case zi:
                                    if (t !== Gi) return;
                                    break;
                                case Gi:
                                    if (t !== Gi && t !== Ki) return
                            }
                            this._currentUserInputCompositionState = e
                        }
                    }, {
                        key: "dropQuickInputMessage",
                        value: function() {
                            if (!(this._quickInputQueue.length <= 0)) {
                                this.compositionState === zi || this.compositionState === Vi ? this.handleCompositionEnd("", !1) : this.compositionState === Ki && (clearTimeout(this._delayEndCompositionForRejectInput), this._delayEndCompositionForRejectInput = null, this.updateCompositionState(Gi)), this._quickInputQueue.length = 0;
                                var e = this.currentUserInputCompositionState;
                                e === zi ? this.handleCompositionStart(!0) : e === Vi && (this.handleCompositionStart(!0), this.handleCompositionUpdate(this.getInputValue()))
                            }
                        }
                    }, {
                        key: "pushQuickInputMessageElement",
                        value: function(e, t) {
                            this._quickInputQueue.push({
                                messageType: e,
                                data: t
                            })
                        }
                    }, {
                        key: "isQuickInputMessageEmpty",
                        value: function() {
                            return 0 === this._quickInputQueue.length
                        }
                    }, {
                        key: "wakeUpInputMessageQueue",
                        value: function() {
                            if (!this.isQuickInputMessageEmpty())
                                for (; !this.isQuickInputMessageEmpty();) {
                                    var e = this._quickInputQueue.shift();
                                    switch (e.messageType) {
                                        case zi:
                                            this.handleCompositionStart(!1);
                                            break;
                                        case Vi:
                                            this.handleCompositionUpdate(e.data);
                                            break;
                                        case Ki:
                                            return this.handleCompositionEnd(e.data);
                                        case fi.b:
                                            this.handleInputEvent(e.data.event, e.data.inputString)
                                    }
                                }
                        }
                    }, {
                        key: "init",
                        value: function(e, i, a, n) {
                            var o = arguments.length > 4 && void 0 !== arguments[4] && arguments[4];
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "init", this).call(this, e, i, a, n, o)
                        }
                    }, {
                        key: "handleStartInput",
                        value: function() {
                            this.selection.getNormalRange().len > 0 && this.editor.preDeleteText()
                        }
                    }, {
                        key: "resetTargetIpChpx",
                        value: function(e) {
                            this._ipChpxCache = e || {}
                        }
                    }, {
                        key: "storeTargetIpChpx",
                        value: function() {
                            var e = this.selection.selInfo.getIpChpx();
                            this.resetTargetIpChpx(n()({}, e)), void 0 !== e && (e.underlineType && (this._ipChpxCache.underlineType = e.underlineType, this._ipChpxCache.underlineColor = e.underlineColor), this.selection.updateIpChpx(Wi.u, Ui.l, ji.a))
                        }
                    }, {
                        key: "loadIpChpx",
                        value: function() {
                            void 0 !== this._ipChpxCache && (this.selection.selContext.ipChpx = this._ipChpxCache, this.resetTargetIpChpx())
                        }
                    }, {
                        key: "isInComposition",
                        value: function() {
                            return this.compositionState >= zi && this.compositionState <= Ki
                        }
                    }, {
                        key: "compositionstartIsHandleStartInput",
                        value: function() {
                            return !0
                        }
                    }, {
                        key: "handleCompositionStart",
                        value: function() {
                            var e = !(arguments.length > 0 && void 0 !== arguments[0]) || arguments[0];
                            this.compositionState === Gi && (e && this.compositionstartIsHandleStartInput() && this.handleStartInput(), this.updateCompositionState(zi), this.storeTargetIpChpx(), this.isInputting = !0, this._lastCompositionEndData = "")
                        }
                    }, {
                        key: "onCompositionStart",
                        value: function(e) {
                            this.needComposing && (this.collection.begin(Ii.b.INSERT_TEXT_WITH_COMPOSITION), this.updateUserInputCompositionState(zi), this.isQuickInputMessageEmpty() ? this.compositionState === Ki ? this.pushQuickInputMessageElement(zi) : this.handleCompositionStart() : this.pushQuickInputMessageElement(zi))
                        }
                    }, {
                        key: "handleCompositionUpdate",
                        value: function(e) {
                            if ("" !== e && (this.compositionState === zi || this.compositionState === Vi)) {
                                this.updateCompositionState(Vi);
                                var t = window.g_rpt.getLastLocalCommand();
                                t && t.param && t.param.isComposing && t.param.string === e || (this.editor.insertText(e, {
                                    state: this.compositionState
                                }), this.isQuickInputMessageEmpty() && this.collection.end())
                            }
                        }
                    }, {
                        key: "onCompositionUpdate",
                        value: function(e) {
                            if (this.needComposing) {
                                this.collection.begin(Ii.b.INSERT_TEXT_WITH_COMPOSITION), this.updateUserInputCompositionState(Vi);
                                var t = e.data;
                                this.isQuickInputMessageEmpty() ? this.handleCompositionUpdate(t) : this.pushQuickInputMessageElement(Vi, t)
                            }
                        }
                    }, {
                        key: "compositionEndForSelection",
                        value: function(e) {
                            var t = e;
                            if (" " === t && (t = ""), this.editor.isPalaceMuseumTemplate && this.editor.isAllowInsert() && !this.editor.isCanInsertInPalaceMuseumTemplate(t)) {
                                if (this.selection.updateCompositionState(Ki), !this.editor.cmdExecutor.exec({
                                        name: "closeComposingTransact"
                                    }).result) return void console.error("closeComposingTransact error");
                                this.selection.clearCache(), this.selection._dispatch("onUILOperationTriggered", window.APP.data.selection.getNormalRange().pos, null, {
                                    isEditing: !0,
                                    isCompositionEnd: !0
                                })
                            } else {
                                var i = this.getCompositionEndUserClickPosition(),
                                    a = i.result,
                                    n = i.pos;
                                this.editor.insertText(t, {
                                    state: this.compositionState,
                                    isUseUserClickPosition: a ? n : null
                                })
                            }
                            this.isInputting = !1
                        }
                    }, {
                        key: "getCompositionEndUserClickPosition",
                        value: function() {
                            return -1 !== this.compositionDurationSelectionPosition ? {
                                result: !0,
                                pos: this.compositionDurationSelectionPosition
                            } : {
                                result: !1
                            }
                        }
                    }, {
                        key: "_addCompositionForRejectInput",
                        value: function() {
                            var e = this;
                            this._delayEndCompositionForRejectInput = setTimeout((function() {
                                clearTimeout(e._delayEndCompositionForRejectInput), e._delayEndCompositionForRejectInput = null, e.updateCompositionState(Gi), e.wakeUpInputMessageQueue()
                            }), 150)
                        }
                    }, {
                        key: "handleCompositionEnd",
                        value: function(e) {
                            var t = !(arguments.length > 1 && void 0 !== arguments[1]) || arguments[1];
                            if (y.isEdge) {
                                if (this.compositionState === zi) return this.updateCompositionState(Gi), void(this.isQuickInputMessageEmpty() || this.wakeUpInputMessageQueue())
                            } else if (y.isPad && this.compositionState !== Vi) return void(this.isQuickInputMessageEmpty() || t && this._addCompositionForRejectInput());
                            this.updateCompositionState(Ki), this.loadIpChpx(), this.compositionEndForSelection(e), this._lastCompositionEndData = e, t && this._addCompositionForRejectInput(), this.isQuickInputMessageEmpty() && this.collection.end()
                        }
                    }, {
                        key: "onCompositionEndAfter",
                        value: function() {
                            this.input.value = "", this.updateUserInputCompositionState(Gi), (y.isFirefox || y.isSafari) && this.resetCompositionDurationSelectionPosition()
                        }
                    }, {
                        key: "onCompositionEnd",
                        value: function() {
                            if (this.needComposing) {
                                this.collection.begin(Ii.b.INSERT_TEXT_WITH_COMPOSITION);
                                var e = this.getInputValue();
                                this.updateUserInputCompositionState(Ki), this.isQuickInputMessageEmpty() ? this.compositionState === Ki ? this.pushQuickInputMessageElement(Ki, e) : this.handleCompositionEnd(e) : this.pushQuickInputMessageElement(Ki, e), this.onCompositionEndAfter()
                            }
                        }
                    }, {
                        key: "handleInput",
                        value: function(e, t) {
                            if ("" !== e) {
                                switch (t) {
                                    case Yi:
                                        this.compositionState === Ki && (this.editor.insertText(e, {
                                            state: this.CompositionInit
                                        }), this.isInputting = !1);
                                        break;
                                    case Xi:
                                        this.compositionState === Gi && (this.handleStartInput(), this.editor.insertText(e, {
                                            state: this.compositionState
                                        }), this.isInputting = !1)
                                }
                                this.isQuickInputMessageEmpty() && this.collection.end()
                            }
                        }
                    }, {
                        key: "handleInputEvent",
                        value: function(e, t) {
                            if (this.isInComposition()) {
                                if (this.compositionState === Ki) {
                                    if (e.isComposing || e.inputType && ("insertCompositionText" === e.inputType || "insertFromComposition" === e.inputType)) return;
                                    if (y.isQQBrowser && !1 === e.isComposing && "insertText" === e.inputType) {
                                        if ("" === this._lastCompositionEndData) return this.handleInput(t, Yi);
                                        if (" " === this._lastCompositionEndData) return
                                    }
                                    t.charAt(t.length - 1) !== this._lastCompositionEndData.charAt(this._lastCompositionEndData.length - 1) && this.handleInput(t, Yi)
                                }
                            } else this.handleInput(t, Xi)
                        }
                    }, {
                        key: "getInputValue",
                        value: function() {
                            return this.input.value
                        }
                    }, {
                        key: "handleDeounceInput",
                        value: function(e, t) {
                            this.isQuickInputMessageEmpty() ? this.handleInputEvent(e, t) : this.pushQuickInputMessageElement(fi.b, {
                                event: e,
                                inputString: t
                            }), this.onInputAfter()
                        }
                    }, {
                        key: "onInputBefore",
                        value: function() {}
                    }, {
                        key: "onInput",
                        value: function(e) {
                            if (this.onInputBefore(), this.currentUserInputCompositionState === Gi) {
                                this.collection.begin(Ii.b.INSERT_TEXT_WITHOUT_COMPOSITION);
                                var t = this.getInputValue();
                                "" !== t && (this.isInputting = !0, this.debounceInputEventHandler(e, t))
                            }
                        }
                    }, {
                        key: "onInputAfter",
                        value: function() {
                            this.input.value = ""
                        }
                    }, {
                        key: "compositionDurationSelectionPosition",
                        get: function() {
                            return this._compositionDurationSelectionPosition
                        }
                    }, {
                        key: "currentUserInputCompositionState",
                        get: function() {
                            return this._currentUserInputCompositionState
                        }
                    }]), t
                }(Fi.a),
                qi = function(e) {
                    function t() {
                        var e;
                        l()(this, t);
                        var i, a = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this));
                        return "object" === Ti()(t._instance_) ? (i = t._instance_, h()(a, i)) : (t._instance_ = a, e = a, h()(a, e))
                    }
                    return m()(t, e), u()(t, [{
                        key: "onCommandResponseSelectionStart",
                        value: function() {}
                    }, {
                        key: "onCompositionUpdate",
                        value: function() {}
                    }]), t
                }(i("b3c2").a),
                Qi = fi.a.CompositionInit,
                Ji = fi.a.CompositionUpdate,
                $i = function(e) {
                    function t() {
                        l()(this, t);
                        var e, i = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this));
                        return "object" === Ti()(t._instance_) ? (e = t._instance_, h()(i, e)) : (t._instance_ = i, i._lastTimeInputLength = 0, i._lastInputEndInSelectionState = !1, i.onInputValueChanged = i.onInputValueChanged.bind(i), i.bindEvent(), i)
                    }
                    return m()(t, e), u()(t, [{
                        key: "bindEvent",
                        value: function() {
                            window.addEventListener(ve.a.input.ON_INPUT_VALUE_CHANGED, this.onInputValueChanged)
                        }
                    }, {
                        key: "clearAll",
                        value: function() {
                            window.removeEventListener(ve.a.input.ON_INPUT_VALUE_CHANGED, this.onInputValueChanged)
                        }
                    }, {
                        key: "handleUpdateSelectionAfterOnEnd",
                        value: function() {
                            if (this.compositionState === Ji) {
                                var e = window.g_rpt.getLastLocalCommand();
                                if (!e || !e.param || !e.param.isComposing) return !1;
                                var t = e.param.pos,
                                    i = e.param.strlen || e.param.string.length;
                                this.selection.setPosition(t, t + i)
                            }
                        }
                    }, {
                        key: "getCompositionEndUserClickPosition",
                        value: function() {
                            var e = window.APP.uilManager.getModuleState(ge.b.SELECTION, Re.a.SELECTION);
                            return e && e.selectionStage === Re.b.START || e.selectionStage === Re.b.MOVE ? g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "getCompositionEndUserClickPosition", this).call(this) : {
                                result: !1
                            }
                        }
                    }, {
                        key: "getInputValue",
                        value: function() {
                            return this.lastTimeInputLength === this.input.value.length ? "" : this.input.value.slice(this.lastTimeInputLength - this.input.value.length)
                        }
                    }, {
                        key: "checkIsCurrentInputError",
                        value: function() {
                            return this.input.element.selectionEnd !== this.input.value.length && (window.isDebugger && console.log("%c【Edge】-checkInput---illegal-selectionPosition", "color:red", this.input.element.selectionEnd, this.input.value.length), !0)
                        }
                    }, {
                        key: "checkIsLastSelectEffective",
                        value: function() {
                            return !!this._lastInputEndInSelectionState && (this.input.element.selectionStart !== this.input.element.selectionEnd || 0 === this.input.element.selectionStart)
                        }
                    }, {
                        key: "onInputBefore",
                        value: function() {
                            this.checkIsCurrentInputError() && (this.input.element.setSelectionRange(this.input.element.value.length, this.input.element.value.length), window.isDebugger && console.log("%c-----------【Edge-输入-onInputBefore】", "color:green;", "进行纠正", this.input.element.selectionEnd)), this.checkIsLastSelectEffective() && (this._lastInputEndInSelectionState = !1, this.lastTimeInputLength = 0)
                        }
                    }, {
                        key: "onInputAfter",
                        value: function() {
                            this.lastTimeInputLength = this.input.value.length, this.input.value.length > 500 && (this.input.element.select(), this._lastInputEndInSelectionState = !0)
                        }
                    }, {
                        key: "compositionstartIsHandleStartInput",
                        value: function() {
                            var e = window.APP.uilManager.getModuleState(ge.b.SELECTION, Re.a.SELECTION);
                            return !(e && e.selectionStage === Re.b.START || e.selectionStage === Re.b.MOVE)
                        }
                    }, {
                        key: "onCompositionEndAfter",
                        value: function() {
                            this.lastTimeInputLength = this.input.value.length, this.updateUserInputCompositionState(Qi), this.input.value.length > 500 ? (this.input.element.select(), this._lastInputEndInSelectionState = !0) : this.checkIsCurrentInputError() && (this.input.element.setSelectionRange(this.input.element.value.length, this.input.element.value.length), window.isDebugger && console.log("%c-----------【Edge-输入-compositionendafter】", "color:green;", "进行纠正", this.input.element.selectionEnd)), this.resetCompositionDurationSelectionPosition()
                        }
                    }, {
                        key: "onInputValueChanged",
                        value: function() {
                            this.lastTimeInputLength = this.input.value.length
                        }
                    }, {
                        key: "lastTimeInputLength",
                        get: function() {
                            return this._lastTimeInputLength
                        },
                        set: function(e) {
                            this._lastTimeInputLength = e
                        }
                    }]), t
                }(Zi),
                ea = fi.a.CompositionInit,
                ta = fi.a.CompositionStart,
                ia = fi.a.CompositionUpdate,
                aa = fi.a.CompositionEnd,
                na = function(e) {
                    function t() {
                        l()(this, t);
                        var e, i = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this));
                        return "object" === Ti()(t._instance_) ? (e = t._instance_, h()(i, e)) : (t._instance_ = i, i)
                    }
                    return m()(t, e), u()(t, [{
                        key: "onCompositionStart",
                        value: function(e) {
                            this.needComposing && (this.collection.begin(Ii.b.INSERT_TEXT_WITH_COMPOSITION), this.updateUserInputCompositionState(ta), this.handleCompositionStart())
                        }
                    }, {
                        key: "onCompositionEnd",
                        value: function(e) {
                            if (this.needComposing) {
                                this.collection.begin(Ii.b.INSERT_TEXT_WITH_COMPOSITION);
                                var t = e.data;
                                this.updateUserInputCompositionState(aa), this.compositionState !== aa && (this.handleCompositionEnd(t), this.onCompositionEndAfter(t))
                            }
                        }
                    }, {
                        key: "onCompositionEndAfter",
                        value: function(e) {
                            e === this.input.value && (this.input.value = ""), this.updateUserInputCompositionState(ea), (y.isFirefox || y.isSafari) && this.resetCompositionDurationSelectionPosition()
                        }
                    }, {
                        key: "onInput",
                        value: function(e) {
                            if (this.onInputBefore(), this.currentUserInputCompositionState === ea) {
                                this.collection.begin(Ii.b.INSERT_TEXT_WITHOUT_COMPOSITION);
                                var t = this.getInputValue();
                                "" !== t && (this.isInputting = !0, this.handleDeounceInput(e, t))
                            }
                        }
                    }, {
                        key: "handleCompositionEnd",
                        value: function(e) {
                            this.compositionState === ia && (this.updateCompositionState(aa), this.loadIpChpx(), this.compositionEndForSelection(e), this._lastCompositionEndData = e, this.updateCompositionState(ea), this.collection.end())
                        }
                    }]), t
                }(Zi),
                oa = i("81ac"),
                sa = i("ea18"),
                ra = i("f6f3"),
                la = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        n.shortcutHandler = Function.prototype;
                        var o = n.workspace.input;
                        return n.selection.selContext.isInComment() && (o = n.workspace.commentInput || o), n.initKeyboardEventsHandler(o), n
                    }
                    var i;
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "clearAll",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "clearAll", this).call(this), this.currentKeyboardEventsHandler.clearAll(), oa.a.clearAll()
                        }
                    }, {
                        key: "initKeyboardEventsHandler",
                        value: function(e) {
                            var t = this;
                            this.input && (this.input.value = ""), this.input = e;
                            var i = new Bi;
                            i.init(e, this.manager.editHandler, this.selection, this.workspace);
                            var a = void 0,
                                n = this.isEnableComposition();
                            (a = n ? y.isEdge ? new $i : y.isIPad ? new na : new Zi : new qi).init(e, this.manager.editHandler, this.selection, this.workspace, n);
                            var o = [].concat(s()(i.getInputConfig()), s()(i.getGlobalConfig())),
                                r = [e.element];
                            if (!0 === this.app.isReadOnly()) {
                                var l = document.querySelector("body");
                                r.push(l)
                            }
                            this.shortcutHandler = oa.a.bind(o, (function(e, i) {
                                var n = i.target,
                                    o = t.app.formatContentController.checkIsEditable(),
                                    s = o.allowInsert,
                                    l = o.allowDelete,
                                    c = o.allowComment,
                                    u = o.allowFormat;
                                if (!0 === e.restrictEditModeDisabled && t.app.restrictEditHandler.isInFormProtectMode) return !1;
                                if (!0 === e.webModDisabled && t.app.isWebMode()) return !1;
                                if (!0 === e.cachePreviewDisabled && window.__WPSENV__.cache_preview) return !1;
                                if (!0 === e.insertWithControlDisabled && !s) return !1;
                                if (!0 === e.deleteWithControlDisabled && !l) return !1;
                                if (!0 === e.formatWithControlDisabled && !u) return !1;
                                if (!0 === e.commentWithControlDisabled && !c) return !1;
                                if (!0 === e.headerFooterDisabled && (t.app.coreDataInvalid() || !0 === t.app.data.selection.selContext.isInHeaderFooter)) return !1;
                                if (t.selection.selContext.isInComment()) {
                                    if (!0 === e.commentDisabled) return !1;
                                    if (!0 === e.unEditableCommentDisabled && !t.selection.selContext.isCommentEditable) return !1
                                }
                                return (!0 !== e.offlineDisabled || !t.app.isPermanentOffline) && ((!0 !== e.macDisabled || !0 !== y.isMacOs) && ((!0 !== e.winDisabled || !0 !== y.isWindows) && ((!0 !== e.composingDisabled || !0 !== i.isComposing) && ((!0 !== e.inputtingDisabled || !0 !== a.isInputting) && ((!0 !== e.textModDisabled || !t.app.data.doc.textboxs || !t.app.data.doc.textboxs.isInTextbox(t.app.data.selection.begin.position)) && ((!0 !== e.inReadOnlyDocumentFieldDisabled || !t.selection.selInfo.checkIsSelInReadOnlyDocumentField()) && ((!0 !== t.app.isReadOnly() || !0 === e.readOnly) && ((!0 !== t.app.isInReadingMode() || !0 === e.isInReadingMode) && ((!e.disabledInAllInput || !["INPUT", "TEXTAREA"].includes(i.target.tagName)) && (!t.app.isAIContentGenerating && (-1 !== r.indexOf(n) || (e.otherInputDisabled ? e.global && !(t.workspace.isEditable(n) || n.isContentEditable) : e.global))))))))))))
                            })), this.currentKeyboardEventsHandler = a
                        }
                    }, {
                        key: "initTempCommentKeyboardEventsHandler",
                        value: function(e) {
                            this.input = e, (new Bi).init(e, this.manager.editHandler, this.selection, this.workspace);
                            var t = void 0,
                                i = this.isEnableComposition();
                            (t = i ? y.isEdge ? new $i : y.isIPad ? new na : new Zi : new qi).init(e, this.manager.editHandler, this.selection, this.workspace, i), this.shortcutHandler = function() {}, this.currentKeyboardEventsHandler = t
                        }
                    }, {
                        key: "isEnableComposition",
                        value: function() {
                            return this.app.isEnableComposition()
                        }
                    }, {
                        key: "onCommandResponseonKeyboardEvent",
                        value: function(e) {
                            this.onKeyboardEvent(e)
                        }
                    }, {
                        key: "onCommandResponseonSelectionOnStart",
                        value: function() {
                            (y.isEdge || y.isFirefox || y.isSafari) && this.isEnableComposition() && this.currentKeyboardEventsHandler.updatecompositionDurationSelectionPosition()
                        }
                    }, {
                        key: "onCommandResponseonSelectionBeforeOnStart",
                        value: function() {
                            this.isEnableComposition() && this.currentKeyboardEventsHandler.dropQuickInputMessage()
                        }
                    }, {
                        key: "onCommandResponseonSelectionAfterOnEnd",
                        value: function() {
                            this.isEnableComposition() && this.currentKeyboardEventsHandler.handleUpdateSelectionAfterOnEnd()
                        }
                    }, {
                        key: "onCommandResponseOnEnterCommentBody",
                        value: function(e) {
                            Object(sa.f)() ? this.initTempCommentKeyboardEventsHandler(e) : this.initKeyboardEventsHandler(e)
                        }
                    }, {
                        key: "onCommandResponseOnExitCommentBody",
                        value: function() {
                            this.initKeyboardEventsHandler(this.workspace.input)
                        }
                    }, {
                        key: "onPaste",
                        value: function(e) {
                            this.manager.editHandler.paste(e)
                        }
                    }, {
                        key: "isEditKeyboardEventsInComment",
                        value: function(e) {
                            var t = e.type,
                                i = e.keyCode,
                                a = e.shiftKey,
                                n = e.ctrlKey,
                                o = e.altKey,
                                s = e.metaKey;
                            if ("keydown" === t) {
                                var r = a || n || o || s,
                                    l = this.selection.getNormalRange().len;
                                if ((i === vi.DELETE || i === vi.BACKSPACE) && !r && l > 0) return !0;
                                if (i === vi.ENTER && o) return !0
                            } else if ("keyup" !== t) return !0;
                            return !1
                        }
                    }, {
                        key: "handleKeydownEvent",
                        value: function(e) {
                            this.state.isActiveByKeyboard = !0;
                            var t = Object(ra.a)(e, this.state.altModeState);
                            this.state.altModeState = Object.assign(this.state.altModeState, t), this.app.functionStatus.altMode.isInAltMode && e.altKey || this.shortcutHandler(e)
                        }
                    }, {
                        key: "handleKeyupEvent",
                        value: function(e) {
                            this.state.isActiveByKeyboard = !0, Object(ra.b)(e) && (this.state.uilState = ge.a.DONE)
                        }
                    }, {
                        key: "onKeyboardEvent",
                        value: (i = hi()(regeneratorRuntime.mark((function e(t) {
                            var i, a, n, o;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (i = t.type, ["keydown", "keyup"].includes(i) || !this.isNonEditable) {
                                            e.next = 4;
                                            break
                                        }
                                        return this.input.value = "", e.abrupt("return", this.state.uilState);
                                    case 4:
                                        this.selection.selContext.isInComment() && this.isEditKeyboardEventsInComment(t) && "paste" === i && (t.preventDefault(), a = t.clipboardData || window.clipboardData, n = a.getData(y.isIE ? "Text" : "text/plain"), t.textInClipboard = n), e.t0 = i, e.next = "keydown" === e.t0 ? 9 : "keyup" === e.t0 ? 12 : "input" === e.t0 ? 14 : "compositionstart" === e.t0 ? 17 : "compositionupdate" === e.t0 ? 19 : "compositionend" === e.t0 ? 21 : "paste" === e.t0 ? 23 : 25;
                                        break;
                                    case 9:
                                        return !this.app.workspace.isEditable() && t.keyCode >= de.a.A && t.keyCode <= de.a.Z && (this.app.appApi.charKeyPressedWhenBlur = !0), this.handleKeydownEvent(t), e.abrupt("break", 26);
                                    case 12:
                                        return this.handleKeyupEvent(t), e.abrupt("break", 26);
                                    case 14:
                                        return o = y.isIPad && this.currentKeyboardEventsHandler && this.currentKeyboardEventsHandler.lastestShortcutKey === t.data && Date.now() - (this.currentKeyboardEventsHandler.lastestShortcutTime || 0) < 50, this.state.isActiveByKeyboard && !o ? this.currentKeyboardEventsHandler.onInput(t) : this.input.value = "", e.abrupt("break", 26);
                                    case 17:
                                        return this.currentKeyboardEventsHandler.onCompositionStart(t), e.abrupt("break", 26);
                                    case 19:
                                        return this.currentKeyboardEventsHandler.onCompositionUpdate(t), e.abrupt("break", 26);
                                    case 21:
                                        return this.currentKeyboardEventsHandler.onCompositionEnd(t), e.abrupt("break", 26);
                                    case 23:
                                        return this.onPaste(t), e.abrupt("break", 26);
                                    case 25:
                                        return e.abrupt("break", 26);
                                    case 26:
                                        return e.abrupt("return", this.state.uilState);
                                    case 27:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return i.apply(this, arguments)
                        })
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.CONTINUE,
                                isActiveByKeyboard: y.isPad || !this.isEnableComposition(),
                                altModeState: {
                                    isPressingAltKeyOnly: !1,
                                    canEnterAltModeOnKeyup: !1
                                }
                            }
                        }
                    }, {
                        key: "isNonEditable",
                        get: function() {
                            var e = this.app,
                                t = e.formatContentController,
                                i = e.isPermanentOffline,
                                a = this.selection.selInfo.checkIsSelInReadOnlyDocumentField(),
                                n = t.checkIsEditable().allowInsert,
                                o = this.selection.selInfo.info.isSelectionRangeNonEditable,
                                s = this.checkIsOutTextFormField();
                            return i || t.isRestrictEditMode && !t.checkIsInContentControl(void 0, !1) && s || !this.app.isReadOnly() && !n || a || o || this.app.isInReadingMode()
                        }
                    }]), t
                }(me.a);
            la.events = [{
                type: "input",
                target: Me.a.input,
                flag: Me.b.native
            }, {
                type: "compositionstart",
                target: Me.a.input,
                flag: Me.b.native
            }, {
                type: "compositionupdate",
                target: Me.a.input,
                flag: Me.b.native
            }, {
                type: "compositionend",
                target: Me.a.input,
                flag: Me.b.native
            }, {
                type: "paste",
                target: Me.a.input,
                flag: Me.b.native
            }, {
                type: "keydown",
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: "keyup",
                target: Me.a.window,
                flag: Me.b.native
            }];
            var ca = la,
                ua = i("11f7"),
                pa = i("2378"),
                ha = i("4646"),
                da = i("a8f8"),
                ga = i("337a"),
                fa = i("8713"),
                ma = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        return n.selection.attachObserver(n), n.app.viewUIL.isAppReady && n.loadHyperLinkPlugin(), n
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "loadHyperLinkPlugin",
                        value: function() {
                            var e = this;
                            if (!this.state.isLoadingPlugin) {
                                this.state.isLoadingPlugin = !0;
                                var t = window.__WPSPLUGIN__.loader,
                                    i = {
                                        pluginType: pa.a.CustomHyperLink
                                    };
                                this.state.pluginConfig = t.search(i), this.state.pluginConfig && t.load(i).then((function(t) {
                                    e.state.pluginConfig && (e.layout = new ha.a(e.state.pluginConfig), new t({
                                        layout: e.layout
                                    }).plugin.then((function(t) {
                                        t.init(e.state.pluginInitialConfigs), e.plugin = t
                                    })))
                                }))
                            }
                        }
                    }, {
                        key: "execute",
                        value: function(e, i) {
                            var a = e.type;
                            return i && this.isRestrictEditMode && !this.checkIsInContentControl(i.position) ? "mousemove" === a && this.state.isHyperlinkHitResultType ? g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "execute", this).call(this, e, i) : this.initialState.uilState : g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "execute", this).call(this, e, i)
                        }
                    }, {
                        key: "initConfig",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "initConfig", this).call(this), this.config = n()({}, this.config, {
                                hasContextMenu: !0
                            })
                        }
                    }, {
                        key: "clearAll",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "clearAll", this).call(this), this.selection.detachObserver(this)
                        }
                    }, {
                        key: "closeCardMenu",
                        value: function() {
                            ve.a.dispatchEvent(ve.a.hyperLink.ON_LINK_CARD_SWITCH, {
                                visible: !1
                            }), this.state.isHyperlinkMenuVisible = !1
                        }
                    }, {
                        key: "openCardMenu",
                        value: function(e, t) {
                            var i = Object(fa.h)(t.hyperLink.getAddress());
                            ve.a.dispatchEvent(ve.a.hyperLink.ON_LINK_CARD_SWITCH, {
                                visible: !0,
                                position: e,
                                hyperLink: t.hyperLink,
                                urlStatus: i && i.status
                            })
                        }
                    }, {
                        key: "handleMouseDownOnHyperlink",
                        value: function(e, t) {
                            this.timer && clearTimeout(this.timer), this.timer = null;
                            var i = t.hyperLink;
                            if (i && i.isLinkAddress(ua.b.custom)) {
                                var a = {
                                        pos: i.field.pos,
                                        len: i.field.len
                                    },
                                    o = Object(ga.a)(a, this.app) || {};
                                this.manager.postMessageToPlugin(pa.a.CustomHyperLink, da.a.PLUGIN_CLICK, n()({
                                    data: i.getKWProtocolParams()
                                }, o))
                            }
                            if (!(this.app.isReadOnly() || t.shapeInfo && t.shapeInfo.isHitOnShape))
                                if (i) {
                                    if (i.isKWProtocolAddress()) return;
                                    var s = t.ctrlInfos,
                                        r = void 0 === s ? [] : s,
                                        l = t.height,
                                        c = t.posY,
                                        u = t.pos,
                                        p = i.field,
                                        h = p.begin,
                                        d = p.end;
                                    if (this.isRestrictEditMode && r[0] && h < r[0].begin) return;
                                    if (e && e.classList.contains("comment"));
                                    else {
                                        var g = this.workspace.getCurrentRect(),
                                            f = g.offsetTop,
                                            m = g.top;
                                        this.openCardMenu(this.utils.adjustContextMenuPos(u.x, c + l, 0, f - m), t)
                                    }
                                    h !== this.state.field.begin && d !== this.state.field.end && window.collection("commandbar", "click", "pop_hyperlink_show"), this.state.field = {
                                        begin: h,
                                        end: d
                                    }
                                } else this.closeCardMenu(), this.resetState()
                        }
                    }, {
                        key: "handleMouseMoveOnHyperlink",
                        value: function(e, t) {
                            var i = this;
                            this.timer && clearTimeout(this.timer), this.timer = null;
                            var a = t.hyperLink,
                                o = t.type,
                                s = this.state,
                                r = s.isEnterHyperLink,
                                l = s.hoverOnHyperLink,
                                c = o === _.a.HYPERLINK || o === _.a.TABLE_HYPERLINK;
                            this.state.isHyperlinkHitResultType = c;
                            var u = c && a && a.isLinkAddress(ua.b.custom);
                            if (c && !t.isInComment) {
                                if (!document.querySelector(".link-btn-group") && !u) {
                                    var p = e.currentTarget;
                                    this.timer = setTimeout((function() {
                                        i.handleMouseDownOnHyperlink(p, t)
                                    }), 1e3)
                                }
                                var h = !Object(de.c)(e) && !this.app.isReadOnly() || t.hyperLink.isKWProtocolAddress() ? this.getNormalCursor(t) : be.b.hand;
                                t.hyperLink.isFileLinkAddress() && (h = be.b.hand), this.workspace.toggleContainerPointerStyle(h)
                            }
                            if (r && !u) return this.state.isEnterHyperLink = !1, void this.manager.postMessageToPlugin(pa.a.CustomHyperLink, da.a.PLUGIN_LEAVE);
                            if (u) {
                                var d = {
                                        pos: a.field.pos,
                                        len: a.field.len
                                    },
                                    g = a.getAddress();
                                if (r && l && g === l.address && l.pos === d.pos && l.len === d.len) return;
                                this.state.isEnterHyperLink = !0, this.state.hoverOnHyperLink = {
                                    address: g,
                                    pos: d.pos,
                                    len: d.len
                                };
                                var f = Object(ga.a)(d, this.app) || {};
                                this.manager.postMessageToPlugin(pa.a.CustomHyperLink, da.a.PLUGIN_ENTER, n()({
                                    data: a.getKWProtocolParams(),
                                    range: d
                                }, f))
                            }
                        }
                    }, {
                        key: "onMouseEvent",
                        value: function(e, t) {
                            if (!t) return this.state.uilState;
                            switch (e.type) {
                                case "mousedown":
                                    this.handleMouseDownOnHyperlink(e.currentTarget, t);
                                    break;
                                case "mousemove":
                                    this.handleMouseMoveOnHyperlink(e, t)
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onTap",
                        value: function(e, t) {
                            t.isInComment ? 0 === e.button && t.hyperLink && !t.hyperLink.isKWProtocolAddress() && window.APP.editor.navigateByHyperlink(t.hyperLink) : this.handleMouseDownOnHyperlink(e.tapTarget, t)
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            var i = e.type,
                                a = e.event;
                            return i === he.a.TAP && this.onTap(a, t), this.state.uilState
                        }
                    }, {
                        key: "onWindowEvent",
                        value: function(e) {
                            var t = this,
                                i = e.type;
                            return this._scrollHandler || (this._scrollHandler = window.utils.Lodash.throttle((function() {
                                t.state.isHyperlinkMenuVisible && (t.closeCardMenu(), t.resetState())
                            }), 50)), "scroll" === i && this._scrollHandler(), this.state.uilState
                        }
                    }, {
                        key: "onKeyboardEvent",
                        value: function(e, t) {
                            switch (e.type) {
                                case "keydown":
                                    var i = (t || {}).hyperLink;
                                    i && !Object(de.d)(e) && Object(de.c)(e) && !i.isKWProtocolAddress() && (this.state.cursorStatus = !0, this.workspace.toggleContainerPointerStyle(be.b.hand));
                                    break;
                                case "keyup":
                                    this.state.cursorStatus && (this.workspace.toggleContainerPointerStyle(this.getNormalCursor(t)), this.state.cursorStatus = !1), this.state.isHyperlinkMenuVisible && (this.closeCardMenu(), this.resetState())
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onCustomEvent",
                        value: function(e) {
                            switch (e.type) {
                                case Si.default.names.network.ON_APP_READY:
                                    this.loadHyperLinkPlugin()
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onSelectionChanged",
                        value: function(e, t) {
                            var i = this;
                            this._selectionChangedHandler || (this._selectionChangedHandler = window.utils.Lodash.throttle((function() {
                                var e = i.selection,
                                    t = e.begin,
                                    a = e.end;
                                t.position !== a.position && i.state.isHyperlinkMenuVisible && (i.selection.selInfo.getHyperlink() || (i.closeCardMenu(), i.resetState()))
                            }), 50)), this._selectionChangedHandler()
                        }
                    }, {
                        key: "onCommandResponseResetUILModule",
                        value: function() {
                            this.resetState()
                        }
                    }, {
                        key: "getNormalCursor",
                        value: function(e) {
                            var t = e && e.glyphGroupInfo;
                            return t && Object(wt.a)(t) && !e.isFuzzyHit ? be.b.footnote_placeholder : be.b.text
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.CONTINUE,
                                cursorStatus: !1,
                                field: {
                                    begin: -1,
                                    end: -1
                                }
                            }
                        }
                    }]), t
                }(me.a);
            ma.events = [{
                type: "mousedown",
                target: Me.a.view,
                flag: Me.b.native
            }, {
                type: "mousemove",
                target: Me.a.view,
                options: {
                    throttleParams: [16, {
                        trailing: !1
                    }]
                },
                flag: Me.b.native
            }, {
                type: "scroll",
                target: Me.a.workspaceElement,
                options: {
                    throttleParams: [16, {
                        trailing: !1
                    }]
                },
                flag: Me.b.native
            }, {
                type: "keydown",
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: "keyup",
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: he.a.TAP,
                target: Me.a.view,
                flag: Me.b.gesture
            }];
            var va = ma,
                ba = i("5841"),
                ya = function(e) {
                    function t(t, i, a) {
                        return e.call(this, t, i, a) || this
                    }
                    return Object(kt.__extends)(t, e), t.getConcernEvents = function() {
                        return Object(kt.__spreadArray)([], t.events, !0)
                    }, t.prototype.setTimer = function() {
                        var e = this;
                        this.timer || (this.timer = setTimeout((function() {
                            window.APP.workspace.aiAccompanyFloatMenus.update({
                                hidden: !0
                            }), e.timer = void 0
                        }), 500))
                    }, t.prototype.execute = function(t, i) {
                        return Object(Pi.l)() < 3 || !ba.a.getDisplayedCache() ? this.initialState.uilState : e.prototype.execute.call(this, t, i)
                    }, Object.defineProperty(t.prototype, "initialState", {
                        get: function() {
                            return {
                                uilState: ge.a.CONTINUE
                            }
                        },
                        enumerable: !1,
                        configurable: !0
                    }), t.prototype.onMouseEvent = function(e, t) {
                        switch (e.type) {
                            case "mousemove":
                            default:
                                var i = ba.a.getDisplayedCache() || {},
                                    a = i.renderData,
                                    n = void 0 === a ? "" : a,
                                    o = i.end;
                                !t.isFuzzyHit && t.position > o - n.length && t.position < o ? (clearTimeout(this.timer), this.timer = void 0, window.APP.workspace.aiAccompanyFloatMenus.update({
                                    hidden: !1
                                })) : this.setTimer()
                        }
                        return this.initialState.uilState
                    }, t.events = [{
                        type: "mousemove",
                        target: Me.a.view,
                        options: {
                            throttleParams: [16, {
                                trailing: !0
                            }]
                        },
                        flag: Me.b.native
                    }], t
                }(me.a),
                Ca = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        return n.onResize = window.utils.Lodash.throttle((function() {
                            n.showDatetimeConfig()
                        }), 100), n.selection.attachObserver(n), n
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "execute",
                        value: function(e, i) {
                            return i && this.isRestrictEditMode && !this.checkIsInContentControl(i.position) ? this.initialState.uilState : g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "execute", this).call(this, e, i)
                        }
                    }, {
                        key: "clearAll",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "clearAll", this).call(this), this.selection.detachObserver(this)
                        }
                    }, {
                        key: "_getComponentInfo",
                        value: function(e) {
                            var t = e.maxLayoutIndex,
                                i = e.maxTextPage,
                                a = e.displayFormat,
                                n = e.fullDate,
                                o = e.isShowLunar,
                                s = e.isShowTime,
                                r = e.rects,
                                l = e.pointsMap,
                                c = r[t].get(i),
                                u = {
                                    rect: Q.a.initByRawRect(c[c.length - 1]),
                                    maskSize: {
                                        width: this.workspace.container.cacheDOMAttr.clientWidth,
                                        height: this.workspace.container.cacheDOMAttr.clientHeight
                                    },
                                    displayFormat: a,
                                    fullDate: n,
                                    isShowLunar: o,
                                    isShowTime: s,
                                    range: {
                                        pos: e.pos,
                                        len: e.len
                                    }
                                },
                                p = u.rect,
                                h = p.width,
                                d = p.left,
                                g = p.bottom,
                                f = u.rect.height,
                                m = l[t].get(i),
                                v = m[m.length - 1],
                                b = Math.floor((v.length - 1) / 4),
                                y = g - Q.a.initByRawRect(c[0]).top;
                            return {
                                config: u,
                                wrapperPos: {
                                    top: g,
                                    left: d
                                },
                                btnRect: {
                                    top: -(f = v[2 * b].y - v[2 * b - 1].y),
                                    left: h,
                                    height: f
                                },
                                offset: y
                            }
                        }
                    }, {
                        key: "_updateActiveControl",
                        value: function(e) {
                            var t = void 0;
                            if (this.app.isWebMode()) {
                                var i = this.app.formatContentController.getActiveControlBelongingTextPage(e),
                                    a = this.app.formatContentController.getActiveControlPointsMap(e),
                                    o = (new Map).set(i, [].concat(s()(a)));
                                t = n()({}, e, {
                                    pointsMap: {
                                        0: o
                                    }
                                })
                            } else t = e;
                            t._isShow = !0, this.selection.activeDateCtrls = [t]
                        }
                    }, {
                        key: "_resetActiveControl",
                        value: function() {
                            this.selection.activeDateCtrls = []
                        }
                    }, {
                        key: "_showConfig",
                        value: function(e, t) {
                            var i = this._getComponentInfo(e);
                            this.workspace.dateTimeFloatMenus.update(n()({
                                ctrlInfo: e,
                                visible: !0,
                                isShowPanel: t
                            }, i)), e.isShowPanel = t, this.state.hasShowConfig = !0, this.state.ctrlInfo = e, this._updateActiveControl(e), this.workspace.refreshDryly()
                        }
                    }, {
                        key: "_updateConfig",
                        value: function(e) {
                            var t = this._getComponentInfo(e);
                            this.workspace.dateTimeFloatMenus.update(n()({
                                visible: !0
                            }, t)), this.state.ctrlInfo = e, this._updateActiveControl(e), this.workspace.refreshDryly()
                        }
                    }, {
                        key: "_closeConfig",
                        value: function() {
                            this.state.hasShowConfig && (this.state.hasShowConfig = !1, this.workspace.dateTimeFloatMenus.update({
                                visible: !1,
                                isShowPanel: !1
                            }), this.state.ctrlInfo = null, this._resetActiveControl(), this.workspace.refreshDryly())
                        }
                    }, {
                        key: "_isHitOnHotSpot",
                        value: function(e) {
                            if (!this.state.ctrlInfo) return !1;
                            var t = e;
                            this.app.isWebMode() && (t = {
                                x: e.x - this.data.typoinfo.viewOffset.x,
                                y: e.y - this.data.typoinfo.viewOffset.y
                            });
                            var i = this.state.ctrlInfo.rects,
                                a = null;
                            return Object.keys(i).some((function(e) {
                                for (var o = i[e].entries(), s = o.next(); !s.done;) {
                                    for (var r = s.value[1], l = r.length - 1, c = 0; c < r.length; ++c) {
                                        if (a = r[c], c === l && (a = n()({}, a, {
                                                right: a.right + 14
                                            })), Q.a.pointInRect(t, a)) return !0
                                    }
                                    s = o.next()
                                }
                                return !1
                            }))
                        }
                    }, {
                        key: "showDatetimeConfig",
                        value: function(e, t) {
                            var i = this.app.formatContentController.isRestrictEditMode;
                            if (e) {
                                var a = e.ctrlInfos || [],
                                    n = w()(a, 1)[0],
                                    o = this.app.formatContentController.checkIsInContentControl(e.position);
                                if (i && !o) return;
                                n && n.isDate && this._showConfig(n, !1)
                            } else {
                                var s = this.selection.getNormalRange().pos,
                                    r = this.app.formatContentController.checkIsInContentControl(s);
                                if (i && !r) return;
                                t && (s -= 2);
                                var l = W.b.locate(this.data, s, !1, this.data.typoinfo);
                                K.a.hit(this.app, this.data, l.pos, l);
                                var c = l.ctrlInfos || [],
                                    u = w()(c, 1)[0];
                                u && u.isDate && this._showConfig(u, t)
                            }
                        }
                    }, {
                        key: "hideDatetimeConfig",
                        value: function() {
                            this._closeConfig()
                        }
                    }, {
                        key: "onDatetimeConfigPanelVisibleChange",
                        value: function(e) {
                            var t = e.detail.visible;
                            this.state.hasShowPanel = t
                        }
                    }, {
                        key: "onSelectionChanged",
                        value: function(e, t) {
                            var i = this;
                            this._selectionChangedHandler || (this._selectionChangedHandler = window.utils.Lodash.throttle((function() {
                                var e = i.selection.getNormalRange(),
                                    t = e.pos,
                                    a = e.len;
                                if (i.data.doc.getSubDocType(t) !== N.Comment) {
                                    var n = ~(t - 1) ? t - 1 : 0,
                                        o = (i.data.doc.contentControls.collect(n, 1) || []).find((function(e) {
                                            return e.isDate
                                        }));
                                    if ((!a || i.selection.isComposing || o && a < o.len) && o && ~(t - 1) && n < o.pos + o.len - 1) return i.state.cursorInDate = !0, void i.showDatetimeConfig();
                                    i.state.cursorInDate = !1, i.hideDatetimeConfig()
                                }
                            }), 60)), this._selectionChangedHandler()
                        }
                    }, {
                        key: "onMouseEvent",
                        value: function(e, t) {
                            if ("mousemove" === e.type) {
                                var i = this.state,
                                    a = i.hasShowConfig,
                                    n = i.hasShowPanel,
                                    o = t.pos;
                                if (n) return this.state.uilState;
                                var s = this._isHitOnHotSpot(o),
                                    r = t.ctrlInfos || [],
                                    l = w()(r, 1)[0];
                                if (l && l.isDate) {
                                    if (a && s) return this.state.uilState;
                                    this.state.cursorInDate = !1, this.showDatetimeConfig(t, !1, !0)
                                } else a && s || this.state.cursorInDate || n || this.hideDatetimeConfig()
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onCustomEvent",
                        value: function(e) {
                            switch (e.type) {
                                case ve.a.names.ON_DATETIME_CONFIG_PANEL_VISIBLE_CHANGE:
                                    this.onDatetimeConfigPanelVisibleChange(e);
                                    break;
                                case ve.a.names.DOC_WORKSPACE_AFTER_RESIZE:
                                    this.onResize()
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.CONTINUE,
                                cursorInDate: !1,
                                hasShowConfig: !1,
                                hasShowPanel: !1
                            }
                        }
                    }]), t
                }(me.a);
            Ca.events = [{
                type: "mousemove",
                target: Me.a.view,
                options: {
                    throttleParams: [16, {
                        trailing: !1
                    }]
                },
                flag: Me.b.native
            }, {
                type: ve.a.names.ON_DATETIME_CONFIG_PANEL_VISIBLE_CHANGE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.DOC_WORKSPACE_AFTER_RESIZE,
                target: Me.a.window,
                flag: Me.b.native
            }];
            var _a = Ca,
                Ea = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        return n.onResize = window.utils.Lodash.throttle((function() {
                            n.showCatalogConfig()
                        }), 100), n.selection.attachObserver(n), n
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "execute",
                        value: function(e, i) {
                            return i && this.isRestrictEditMode && !this.checkIsInOuterCtrl(i.position, i.catalogInfos) ? this.initialState.uilState : g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "execute", this).call(this, e, i)
                        }
                    }, {
                        key: "clearAll",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "clearAll", this).call(this), this.selection.detachObserver(this)
                        }
                    }, {
                        key: "checkIsInOuterCtrl",
                        value: function(e, t) {
                            var i = this.formatContentController.getOuterMostControl(e);
                            return !!i && (!(t && t.length > 0) || t.every((function(e) {
                                return e.begin > i.begin && e.end < i.end
                            })))
                        }
                    }, {
                        key: "isHitOnHotSpot",
                        value: function(e, t) {
                            var i = e.pos,
                                a = this.state.catalogInfo;
                            if (!a) return !1;
                            var o = i;
                            if (this.app.isWebMode() && (o = {
                                    x: i.x - this.data.typoinfo.viewOffset.x,
                                    y: i.y - this.data.typoinfo.viewOffset.y
                                }), this.app.isPCMode()) {
                                var s = e.layoutIndex,
                                    r = e.line;
                                if (!r) return !1;
                                var l = r.isInTable && a.pos < r.parent.range.pos ? X.a.getTextpage(r.parent.parent.parent) : X.a.getTextpage(r),
                                    c = !!a.rects[s] && a.rects[s].get(l);
                                return !!c && (c = n()({}, c, {
                                    top: t ? c.top - 24 : c.top
                                }), Q.a.pointInRect(o, c))
                            }
                            var u = null;
                            return Object.keys(a.rects).some((function(e) {
                                for (var i = a.rects[e].entries(), s = i.next(); !s.done;) {
                                    var r = s.value[1];
                                    if (u = n()({}, r, {
                                            top: t ? r.top - 24 : r.top
                                        }), Q.a.pointInRect(o, u)) return !0;
                                    s = i.next()
                                }
                                return !1
                            }))
                        }
                    }, {
                        key: "isSelectionInCatalog",
                        value: function(e) {
                            if (!e) return !1;
                            var t = this.app.data.selection.getNormalRange(),
                                i = t.pos,
                                a = t.len,
                                n = e.begin,
                                o = e.end;
                            return n < i && o > i + a
                        }
                    }, {
                        key: "getComponentInfo",
                        value: function(e, t) {
                            var i = e.rects,
                                a = void 0;
                            if (this.app.isPCMode()) {
                                var n = t.layoutIndex,
                                    o = t.line,
                                    s = o.isInTable && e.pos < o.parent.range.pos ? X.a.getTextpage(o.parent.parent.parent) : X.a.getTextpage(o);
                                a = i[n].get(s)
                            } else Object.keys(i).forEach((function(e) {
                                for (var t = i[e].entries(), n = t.next(); !n.done;) {
                                    var o = n.value[1];
                                    a || (a = o), a = a.top < o.top ? a : o, n = t.next()
                                }
                            }));
                            var r = Q.a.initByRawRect(a);
                            return {
                                btnRect: {
                                    top: r.top,
                                    left: r.left + r.width / 2
                                }
                            }
                        }
                    }, {
                        key: "updateActiveCatalog",
                        value: function(e) {
                            var t = e;
                            if (this.app.isWebMode()) {
                                var i = this.app.formatContentController.getActiveControlBelongingTextPage(e),
                                    a = this.getWebPagePoints(e),
                                    o = (new Map).set(i, [].concat(s()(a)));
                                t = n()({}, e, {
                                    pointsMap: {
                                        0: o
                                    }
                                })
                            }
                            this.selection.activeCatalogs = [t]
                        }
                    }, {
                        key: "getWebPagePoints",
                        value: function(e) {
                            var t = e.begin,
                                i = e.end,
                                a = Number.MAX_SAFE_INTEGER,
                                n = Number.MIN_SAFE_INTEGER,
                                o = Number.MAX_SAFE_INTEGER,
                                s = Number.MIN_SAFE_INTEGER;
                            return this.data.typoinfo.textLineRanges.forEachHintInRange(t, i, (function(e) {
                                var i = e._node.line;
                                i.isInTable && t < i.parent.range.pos && (i = i.parent.parent.parent);
                                var r = S.a.getPosition2viewForMobile(i.parent),
                                    l = r.x + i.rect.left,
                                    c = l + i.rect.width,
                                    u = r.y + i.rect.top,
                                    p = u + i.rect.height;
                                a = a < l ? a : l, n = n > c ? n : c, o = o < u ? o : u, s = s > p ? s : p
                            }), R.b.strictIntersectTest), [
                                [{
                                    x: a -= 1,
                                    y: o -= 1
                                }, {
                                    x: n += 1,
                                    y: o
                                }, {
                                    x: n,
                                    y: s += 1
                                }, {
                                    x: a,
                                    y: s
                                }, {
                                    x: a,
                                    y: o
                                }]
                            ]
                        }
                    }, {
                        key: "resetActiveControl",
                        value: function() {
                            this.selection.activeCatalogs = []
                        }
                    }, {
                        key: "showConfig",
                        value: function(e, t) {
                            var i = {
                                    layoutIndex: t.layoutIndex,
                                    line: t.line
                                },
                                a = this.getComponentInfo(e, i);
                            this.workspace.catalogFloatMenus.update(n()({
                                range: {
                                    pos: e.pos,
                                    len: e.len
                                },
                                visible: !0
                            }, a)), this.state.hasShowConfig = !0, this.state.catalogInfo = e, this.updateActiveCatalog(e), this.workspace.refreshDryly()
                        }
                    }, {
                        key: "hideCatalogConfig",
                        value: function() {
                            if (this.state.hasShowConfig) this.state.hasShowConfig = !1, this.workspace.catalogFloatMenus.update({
                                visible: !1
                            }), this.state.catalogInfo = null, this.resetActiveControl(), this.workspace.refreshDryly();
                            else {
                                var e = this.selection.activeCatalogs;
                                e && e.length > 0 && this.resetActiveControl()
                            }
                        }
                    }, {
                        key: "showCatalogConfig",
                        value: function(e, t) {
                            var i = e ? e.position : this.selection.getNormalRange().pos,
                                a = this.app.formatContentController.isRestrictEditMode,
                                n = this.app.restrictEditHandler,
                                o = n.isInReadonlyProtectMode,
                                s = n.isInCommentProtectMode,
                                r = this.app.formatContentController.checkIsInContentControl(i);
                            if (!(a && !r || o || s)) {
                                !e && t && (i -= 2);
                                var l = void 0;
                                e ? l = e : (l = W.b.locate(this.data, i, !1, this.data.typoinfo), X.a.hit(this.app, this.data, l.pos, l));
                                var c = l.catalogInfos || [],
                                    u = w()(c, 1)[0];
                                u && this.showConfig(u, l, !1)
                            }
                        }
                    }, {
                        key: "onSelectionChanged",
                        value: function() {
                            var e = this;
                            this._selectionChangedHandler || (this._selectionChangedHandler = window.utils.Lodash.throttle((function() {
                                var t = e.selection.getNormalRange(),
                                    i = t.pos,
                                    a = t.len;
                                if (e.data.doc.getSubDocType(i) !== N.Comment) {
                                    if (e.state.isApplyingCatalog) return e.state.cursorInCatalog = !0, e.showCatalogConfig(null, !0), void(e.state.isApplyingCatalog = !1);
                                    var n = ~(i - 1) ? i - 1 : 0,
                                        o = X.a.getCatalogs(e.data, {
                                            position: i
                                        })[0];
                                    if (!(!e.isRestrictEditMode || e.checkIsInOuterCtrl(n, o ? [o] : null))) return e.state.cursorInCatalog = !1, void e.hideCatalogConfig();
                                    if ((!a || e.selection.isComposing) && o && ~(i - 1) && n < o.pos + o.len - 1) return e.state.cursorInCatalog = !0, void e.showCatalogConfig();
                                    if (o) {
                                        var s = e.isSelectionInCatalog(o);
                                        return e.state.cursorInCatalog = s, void(s ? e.showCatalogConfig() : e.hideCatalogConfig())
                                    }
                                    e.state.cursorInCatalog = !1, e.hideCatalogConfig()
                                }
                            }), 60)), this._selectionChangedHandler()
                        }
                    }, {
                        key: "onCatalogConfigPanelVisibleChange",
                        value: function(e) {
                            var t = e.detail.visible;
                            this.state.hasShowPanel = t, t && (this.state.isTipShowEnoughTime = !0, this.hideCatalogTip())
                        }
                    }, {
                        key: "hideCatalogTip",
                        value: function() {
                            this.tipTimer && (clearTimeout(this.tipTimer), this.tipTimer = null), this.state.isShowTip && this.handleVisibleTip(!1)
                        }
                    }, {
                        key: "handleVisibleTip",
                        value: function(e) {
                            var t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {};
                            if (this.state.isShowTip = e, e) {
                                var i = n()({}, t.pos);
                                if (this.app.isWebMode()) {
                                    var a = this.data.typoinfo.viewOffset,
                                        o = a.x,
                                        s = a.y;
                                    i.x = i.x - o, i.y = i.y - s
                                }
                                ve.a.dispatchEvent(ve.a.catalog.SHOW_CATALOG_TIP, {
                                    isShowTip: e,
                                    tipPos: i
                                })
                            } else ve.a.dispatchEvent(ve.a.catalog.SHOW_CATALOG_TIP, {
                                isShowTip: e
                            })
                        }
                    }, {
                        key: "onMouseEvent",
                        value: function(e, t) {
                            var i = this;
                            if ("mousemove" === e.type) {
                                var a = this.state,
                                    n = a.hasShowConfig,
                                    o = a.hasShowPanel,
                                    s = a.cursorInCatalog,
                                    r = a.isTipShowEnoughTime;
                                if (o) return this.state.uilState;
                                if (!t) return;
                                var l = this.isHitOnHotSpot(t, !0),
                                    c = t.catalogInfos || [],
                                    u = w()(c, 1)[0],
                                    p = this.isHitOnHotSpot(t, !1);
                                if ((u || n) && p ? r || (this.handleVisibleTip(!0, t), this.tipTimer || (this.tipTimer = setTimeout((function() {
                                        i.state.isTipShowEnoughTime = !0, i.handleVisibleTip(!1), i.tipTimer = null
                                    }), 3e3))) : (this.hideCatalogTip(), r && (this.state.isTipShowEnoughTime = !1)), n && l) return this.state.uilState;
                                u ? (this.state.cursorInCatalog = !1, this.showCatalogConfig(t, !1)) : s || o || this.hideCatalogConfig()
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onCustomEvent",
                        value: function(e) {
                            switch (e.type) {
                                case ve.a.catalog.BEFORE_CATALOG_APPLY:
                                    this.state.isApplyingCatalog = !0;
                                    break;
                                case ve.a.catalog.ON_CATALOG_CONFIG_PANEL_VISIBLE_CHANGE:
                                    this.onCatalogConfigPanelVisibleChange(e);
                                    break;
                                case ve.a.names.DOC_WORKSPACE_AFTER_RESIZE:
                                    this.onResize()
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.CONTINUE,
                                hasShowConfig: !1,
                                hasShowPanel: !1,
                                cursorInCatalog: !1,
                                isApplyingCatalog: !1,
                                isShowTip: !1,
                                isTipShowEnoughTime: !1
                            }
                        }
                    }]), t
                }(me.a);
            Ea.events = [{
                type: "mousemove",
                target: Me.a.view,
                options: {
                    throttleParams: [16, {
                        trailing: !1
                    }]
                },
                flag: Me.b.native
            }, {
                type: ve.a.catalog.ON_CATALOG_CONFIG_PANEL_VISIBLE_CHANGE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.DOC_WORKSPACE_AFTER_RESIZE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.catalog.BEFORE_CATALOG_APPLY,
                target: Me.a.window,
                flag: Me.b.native
            }];
            var wa = Ea,
                Ta = i("4c7d"),
                Sa = i("2901"),
                Ia = i("b6a0"),
                Oa = i("6472"),
                Pa = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        return n.selection.attachObserver(n), n
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "clearAll",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "clearAll", this).call(this), this.selection.detachObserver(this)
                        }
                    }, {
                        key: "_getContentBlockOptions",
                        value: function(e) {
                            var t = e.contentBlock,
                                i = {
                                    isDeletable: !0
                                };
                            return t && (i.isDeletable = !t.lockControl), i
                        }
                    }, {
                        key: "_getContentsByCtrlInfos",
                        value: function(e) {
                            var t = e.ctrlInfos,
                                i = e.range,
                                a = this.state.templateType;
                            return {
                                contentBlock: ((t ? window.utils.Lodash.groupBy(t, Sa.a.bind(null, a)) : i ? Ia.a.getCtrls({
                                    range: i,
                                    templateType: a
                                }) : {})[Ta.a] || [])[0]
                            }
                        }
                    }, {
                        key: "_getActiveCtrls",
                        value: function(e) {
                            var t = e.contentBlock;
                            return t.highlightType = Oa.a.DOTTED_BOX, [t].filter(Boolean)
                        }
                    }, {
                        key: "_isPosInCtrl",
                        value: function(e, t, i) {
                            return i && (e > i.begin && e < i.end || e === i.begin && !!t)
                        }
                    }, {
                        key: "showContentBlockFloatMenus",
                        value: function(e, t) {
                            this.state.isContentBlockActive = !0, this.state.ctrlInfo = e, this.workspace.contentBlockFloatMenus.update(n()({
                                visible: !0
                            }, t))
                        }
                    }, {
                        key: "hideContentBlockFloatMenus",
                        value: function() {
                            this.state.isContentBlockActive && (this.state.isContentBlockActive = !1, this.state.ctrlInfo = null, this.workspace.contentBlockFloatMenus.update({
                                visible: !1
                            }))
                        }
                    }, {
                        key: "updateContentBlockFloatMenus",
                        value: function(e, t) {
                            var i = this._getContentsByCtrlInfos({
                                range: {
                                    pos: e,
                                    len: t
                                }
                            }).contentBlock;
                            if (this._isPosInCtrl(e, t, i)) {
                                var a = W.b.locate(this.data, this.data.doc.gcpToCp(e).cp, !1, this.data.typoinfo);
                                K.a.hit(this.app, this.data, a.pos, a);
                                var n = a.ctrlInfos,
                                    o = void 0 === n ? [] : n,
                                    s = a.subDocType === N.MainText,
                                    r = this._getContentsByCtrlInfos({
                                        ctrlInfos: o
                                    }).contentBlock;
                                if (r && s) return this.selection.activeCtrls = this._getActiveCtrls({
                                    contentBlock: r
                                }), this.showContentBlockFloatMenus(r, {
                                    blockRects: r.rects,
                                    options: this._getContentBlockOptions({
                                        contentBlock: r
                                    })
                                }), void ve.a.dispatchEvent(ve.a.guide.SWITCH_GUIDE_CONTENT, {
                                    title: r.title,
                                    tag: r.tag
                                })
                            }
                            this.selection.activeCtrls = [], this.hideContentBlockFloatMenus(), ve.a.dispatchEvent(ve.a.guide.SWITCH_GUIDE_CONTENT, {
                                title: "",
                                tag: ""
                            })
                        }
                    }, {
                        key: "isClickOnContentBlock",
                        value: function(e, t) {
                            if (!t) return !1;
                            var i = t.rects;
                            return Object.keys(i).some((function(t) {
                                for (var a = i[t].entries(), n = a.next(); !n.done;) {
                                    for (var o = n.value[1], s = 0; s < o.length; ++s) {
                                        var r = o[s];
                                        if (e.x >= r.left && e.x <= r.right && e.y >= r.top && e.y <= r.bottom) return !0
                                    }
                                    n = a.next()
                                }
                                return !1
                            }))
                        }
                    }, {
                        key: "isClickOnAnotherContentBlock",
                        value: function(e) {
                            return !this.state.ctrlInfo || this.state.ctrlInfo.title !== e.title && this.state.ctrlInfo.tag !== e.tag
                        }
                    }, {
                        key: "checkIfContentStructureChanged",
                        value: function() {
                            var e = this,
                                t = Ia.a.getCtrls({
                                    templateType: this.state.templateType,
                                    contentType: Ta.a
                                }),
                                i = !1;
                            this.state.ctrlInfos && this.state.ctrlInfos.length === t.length && (t.forEach((function(t) {
                                ~e.state.ctrlInfos.findIndex((function(e) {
                                    return e.title === t.title && e.tag === t.tag
                                })) || (i = !0)
                            })), !i) || (this.state.ctrlInfos = t, ve.a.dispatchEvent(ve.a.guide.ON_CONTENT_STRUCTURE_CHANGED, {
                                ctrlInfos: t
                            }))
                        }
                    }, {
                        key: "handleMouseDownInTemplate",
                        value: function(e) {
                            var t = (e.ctrlInfos || []).filter((function(e) {
                                    return e.isRichText
                                })),
                                i = e.subDocType === N.MainText;
                            if (t.length > 0 && i) {
                                var a = this._getContentsByCtrlInfos({
                                    ctrlInfos: t
                                }).contentBlock;
                                if (this.isClickOnContentBlock(e.pos, a)) return this.selection.activeCtrls = this._getActiveCtrls({
                                    contentBlock: a
                                }), this.showContentBlockFloatMenus(a, {
                                    blockRects: a.rects,
                                    options: this._getContentBlockOptions({
                                        contentBlock: a
                                    })
                                }), void ve.a.dispatchEvent(ve.a.guide.SWITCH_GUIDE_CONTENT, {
                                    title: a.title,
                                    tag: a.tag
                                })
                            }
                            this.selection.activeCtrls = [], this.hideContentBlockFloatMenus(), ve.a.dispatchEvent(ve.a.guide.SWITCH_GUIDE_CONTENT, {
                                title: "",
                                tag: ""
                            }), this.resetState()
                        }
                    }, {
                        key: "handleResizeInTemplate",
                        value: function() {
                            this.state.isContentBlockActive && this.updateContentBlockFloatMenus(this.selection.begin.position, 1)
                        }
                    }, {
                        key: "handleSelectionChangedInTemplate",
                        value: function(e) {
                            if (this.checkIfContentStructureChanged(), e && (e.isEditing || e.activateCtrl)) {
                                var t = this.selection.getNormalRange(),
                                    i = t.pos,
                                    a = t.len;
                                this.app.updater.updateToPosInContext(this.data, i + a), this.updateContentBlockFloatMenus(i, a), this.workspace.refreshDryly()
                            }
                        }
                    }, {
                        key: "handleUILOperationInTemplate",
                        value: function() {
                            var e = this.selection.getNormalRange(),
                                t = e.pos,
                                i = e.len;
                            this.app.updater.updateToPosInContext(this.data, t + i), this.updateContentBlockFloatMenus(t, i), this.workspace.refreshDryly()
                        }
                    }, {
                        key: "onMouseEvent",
                        value: function(e, t) {
                            if (this.state.isTemplate) return "mousedown" === e.type && this.handleMouseDownInTemplate(t), this.state.uilState
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            if (this.state.isTemplate) {
                                switch (e.type) {
                                    case he.a.START:
                                        this.handleMouseDownInTemplate(t)
                                }
                                return this.state.uilState
                            }
                        }
                    }, {
                        key: "onWindowEvent",
                        value: function(e) {
                            var t = this,
                                i = e.type;
                            this._resizeHandler || (this._resizeHandler = window.utils.Lodash.debounce((function() {
                                t.state.isTemplate && t.handleResizeInTemplate()
                            }), 500)), "resize" === i && this._resizeHandler()
                        }
                    }, {
                        key: "onSelectionChanged",
                        value: function(e, t) {
                            var i = this;
                            this._selectionChangedHandler || (this._selectionChangedHandler = window.utils.Lodash.throttle((function(e) {
                                i.state.isTemplate && i.handleSelectionChangedInTemplate(e)
                            }), 60)), this._selectionChangedHandler(t)
                        }
                    }, {
                        key: "onUILOperationTriggered",
                        value: function(e, t, i, a) {
                            var n = this;
                            this.state.isTemplate && (this._UILOperationHandler || (this._UILOperationHandler = window.utils.Lodash.throttle((function() {
                                n.handleUILOperationInTemplate()
                            }), 16)), this._UILOperationHandler(t))
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.CONTINUE,
                                templateType: this.data.doc.templateType,
                                isTemplate: this.data.doc.isTemplate,
                                isContentBlockActive: !1
                            }
                        }
                    }]), t
                }(me.a);
            Pa.events = [{
                type: "mousedown",
                target: Me.a.view,
                flag: Me.b.native
            }, {
                type: "resize",
                target: Me.a.window,
                options: {
                    throttleParams: [16]
                },
                flag: Me.b.native
            }, {
                type: he.a.START,
                target: Me.a.view,
                flag: Me.b.gesture
            }];
            var ka = Pa,
                Aa = "PLUGIN_SUCCESS_TIPS",
                Na = "PLUGIN_ERROR_TIPS",
                Ra = i("9d92"),
                Ma = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        y.isPad && (n.app.appApi.keyboardHeight = 0), n._normalWorkspaceScrollEventHandler = n._normalScroll.bind(n);
                        var o = document.querySelector(".filename-wrap");
                        return o && MutationObserver && (n.fileNameDOMObserver = new MutationObserver((function() {
                            o.querySelector("input") ? n.app.workspace.switchIndicatorState(!1) : (n.app.workspace.switchIndicatorState(!0), n.app.workspace.focusWithoutScroll())
                        })), n.fileNameDOMObserver.observe(o, {
                            childList: !0,
                            subtree: !0
                        })), n
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return [].concat(s()(t.events), s()(t.preferredEvents))
                        }
                    }]), u()(t, [{
                        key: "clearAll",
                        value: function() {
                            this._removeNormalScrollEvent(), g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "clearAll", this).call(this), this.fileNameDOMObserver && this.fileNameDOMObserver.disconnect()
                        }
                    }, {
                        key: "onComponentChange",
                        value: function(e) {
                            var t = this,
                                i = e.detail.visible;
                            i ? this.state._panelOrModalCount += 1 : this.state._panelOrModalCount -= 1, this.state._panelOrModalCount > 0 ? (i && 1 === this.state._panelOrModalCount && (y.isPad ? this.workspace.switchIndicatorState(!1) : this.manager.uiHandler.handleFocusEvent(!1)), this.state.timeoutKey && (clearTimeout(this.state.timeoutKey), this.state.timeoutKey = null)) : this.state.timeoutKey = setTimeout((function() {
                                document.activeElement && !t.app.functionStatus.altMode.isInAltMode && (t.workspace.isEditable() && document.activeElement !== t.input.element || (y.isPad ? t.workspace.switchIndicatorState(!0) : t.manager.uiHandler.handleFocusEvent(!0)))
                            }), 100)
                        }
                    }, {
                        key: "offsetView",
                        value: function(e, t) {
                            var i = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : {};
                            return isNaN(e) || isNaN(t) ? (console.error("偏移值不合法..."), !1) : (0 !== e || 0 !== t) && (this.data.typoinfo.offsetView(e, t), this.workspace.refreshDryly(), this.workspace.resize(), i.isResetSelection ? this.selection.setPosition(0, 0, {
                                isSend: !0,
                                preventScroll: !0
                            }) : this.selection.validateSelection(), !0)
                        }
                    }, {
                        key: "switchFilename",
                        value: function(e, t) {
                            var i = this,
                                a = !(arguments.length > 2 && void 0 !== arguments[2]) || arguments[2],
                                o = this.data.typoinfo,
                                s = n()({}, this.data.doc.docInfo, t),
                                r = s.woTemplateFileNameVisible,
                                l = o.getFilenameOffset(r),
                                c = this.workspace.element.cacheDOMAttr.scrollTop,
                                u = !e && c >= o.verticalPadding,
                                p = function() {
                                    if (a && !i.offsetView(0, l, {
                                            isResetSelection: u
                                        })) return !1;
                                    var e = o.width - 2 * o.horizontalPadding,
                                        t = o.verticalPadding,
                                        n = i.workspace.canvasHandler.fileNameContainerDiv;
                                    i.workspace.refreshWebView(s), ve.a.dispatchEvent(ve.a.webMode.ON_FILENAME_SWITCH, {
                                        containerWidth: e,
                                        containerHeight: t,
                                        docInfo: s,
                                        containerDiv: n
                                    })
                                };
                            0 === c || e ? p() : (this.workspace.scrollerHelper.toY(0), setTimeout(p, 400))
                        }
                    }, {
                        key: "onFilenameSettingChanged",
                        value: function(e) {
                            var t = this,
                                i = e.detail,
                                a = i.isVisible,
                                n = i.shouldAdjustOffset,
                                o = this.data.doc.docInfo,
                                s = o.woTemplateTypoMode,
                                r = o.woTemplateFileNameVisible,
                                l = o.woTypoMode;
                            a !== r && "web" === (s || l) && (this.state.isChangingFilenameSetting = !0, this.manager.editHandler.setDocProps([{
                                name: "woTemplateFileNameVisible",
                                val: a
                            }], (function(e) {
                                var i = e.success,
                                    a = e.result,
                                    o = void 0 === a ? {} : a;
                                i && t.switchFilename(!1, o, n)
                            })))
                        }
                    }, {
                        key: "onSetDocProp",
                        value: function(e) {
                            var t = e.detail,
                                i = t.error,
                                a = t.result;
                            0 === i && (void 0 !== a.woTemplateFileNameVisible && (this.state.isChangingFilenameSetting || this.switchFilename(!0, a)), this.state.isChangingFilenameSetting = !1)
                        }
                    }, {
                        key: "onFocus",
                        value: function(e) {
                            this.handleFocusOnWindow(e), this.manager.uiHandler.handleFocus()
                        }
                    }, {
                        key: "onBlur",
                        value: function() {
                            this.manager.uiHandler.handleBlur()
                        }
                    }, {
                        key: "isClickOnDropdown",
                        value: function(e) {
                            return e.target.classList.contains("is-dropdown") || e.target.closest(".is-dropdown")
                        }
                    }, {
                        key: "isPanelExpand",
                        value: function(e) {
                            return e.target.classList.contains("selected") || e.target.closest(".selected")
                        }
                    }, {
                        key: "onClick",
                        value: function(e) {
                            var t = this,
                                i = this.app.workspace.isEditable(e.target);
                            if (this.app.workspace.input.IsFocusOther = !1, i) {
                                var a = document.querySelector(".word-component-task-pane");
                                a && a.contains(e.target) && (this.app.workspace.input.IsFocusOther = !0)
                            }
                            if (y.isPad && i && this.app.workspace.switchIndicatorState(!1), !(this.app.isReadOnly() || i || y.isPad && (this.isClickOnDropdown(e) || e.target.classList.contains("prevent-focus-in-ipad") || e.target.closest(".prevent-focus-in-ipad")))) {
                                for (var n = e.target; n;) {
                                    if (n.classList && n.classList.contains("prevent-autofocus-mainpage")) return;
                                    if (n === document.documentElement) break;
                                    n = n.parentElement
                                }
                                if (this.shareBtnWrap = this.shareBtnWrap || document.querySelector(".share-link-btn-wrap"), !this._eventInElement(e, this.shareBtnWrap)) {
                                    this.header = this.header || document.querySelector(".component-header"), this.commandBar = this.commandBar || document.querySelector(".wps-cmd-bar"), this.statusBar = this.statusBar || document.querySelector(".cmd-status-bar");
                                    var o = document.querySelector(".word-component-task-pane"),
                                        s = document.querySelector(".w-docmap-panel-wrapper"),
                                        r = document.querySelector(".component-notice"),
                                        l = document.querySelector(".text-float-menu-content");
                                    [this.header, this.commandBar, this.statusBar, o, s, r, l].forEach((function(i) {
                                        t._eventInElement(e, i) && t.workspace.shouldFocusWithoutScroll()
                                    })), window.__WPSPLUGIN__.helper.has(pa.a.AT) && (this.pluginContainers = document.querySelectorAll(".plugin_container"), this.pluginContainers && this.pluginContainers.length > 0 && Array.from(this.pluginContainers).some((function(i) {
                                        if (i === e.target || i.contains(e.target)) return t.workspace.switchIndicatorState(!1), !0
                                    })))
                                }
                            }
                        }
                    }, {
                        key: "_eventInElement",
                        value: function(e, t) {
                            return t && (t === e.target || t.contains(e.target))
                        }
                    }, {
                        key: "_normalScroll",
                        value: function() {
                            this.manager.uiHandler.scrollPageNum()
                        }
                    }, {
                        key: "_addNormalScrollEvent",
                        value: function() {
                            this.state._isScrollEventAdded || (this.workspace.element.addEventListener("scroll", this._normalWorkspaceScrollEventHandler), this.state._isScrollEventAdded = !0)
                        }
                    }, {
                        key: "_removeNormalScrollEvent",
                        value: function() {
                            this.state._isScrollEventAdded && (this.workspace.element.removeEventListener("scroll", this._normalWorkspaceScrollEventHandler), this.state._isScrollEventAdded = !1)
                        }
                    }, {
                        key: "_showNotifyToast",
                        value: function() {
                            var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {},
                                t = e.userid,
                                i = e.cmdName,
                                a = e.type;
                            if (t && t !== this.app.info.userid) {
                                var n = Si.default.cooper.getCooperCenter().getCooperationUsers().get(t);
                                if (n)
                                    if ("insertInks" === i)(this._lastShowInsertInkTipsTime <= Date.now() || !this._lastShowInsertInkTipsTime) && (this._lastShowInsertInkTipsTime = Date.now() + 3e5, this.workspace.showToast("warn", _i18n("", "{0} An ink object is inserted, you can try to switch the page layout to view", "44bl56").replace("{0}", n.name)));
                                    else if ("formatOp" === i) switch (a) {
                                    case Wi.cb:
                                        this.workspace.showToast("warn", ("" + _i18n("", "{0}Adjusted {1}", "ccvmoe")).replace("{0}", n.name).replace("{1}", _i18n("", "Paper Direction", "5yoe7l")));
                                        break;
                                    case Wi.bb:
                                        this.workspace.showToast("warn", ("" + _i18n("", "{0}Adjusted {1}", "ccvmoe")).replace("{0}", n.name).replace("{1}", _i18n("", "Margins", "ctv1lo")));
                                        break;
                                    case Wi.db:
                                        this.workspace.showToast("warn", ("" + _i18n("", "{0}Adjusted {1}", "ccvmoe")).replace("{0}", n.name).replace("{1}", _i18n("", "Paper Size", "2d6mn5")));
                                        break;
                                    case Wi.Y:
                                        this.workspace.showToast("info", ("" + _i18n("", "{0}Adjusted {1}", "ccvmoe")).replace("{0}", n.name + " ").replace("{1}", _i18n("", "Column", "b1vzs")))
                                }
                            }
                        }
                    }, {
                        key: "onMouseMove",
                        value: function(e) {
                            e.currentTarget === this.workspace.element && (this.manager.uiHandler.updatePageNum(e) ? this._addNormalScrollEvent() : this._removeNormalScrollEvent())
                        }
                    }, {
                        key: "onMouseEnter",
                        value: function(e) {
                            var t = e.toElement || e.target;
                            t !== this.workspace.container && t !== this.workspace.container.parentNode || this.uiState.isAllowUpdateHeaderFooterTip || this.manager.uiHandler.allowHeaderFooterTipUpdate()
                        }
                    }, {
                        key: "onMouseLeave",
                        value: function(e) {
                            var t = e.fromElement || e.srcElement;
                            t !== this.workspace.container && t !== this.workspace.container.parentNode || this.uiState.isAllowUpdateHeaderFooterTip && (ve.a.dispatchEvent(Et.a.HEADER_FOOTER.SHOW_HIT_TIP, {
                                affair: "showHitTip",
                                params: {
                                    isShow: !1
                                }
                            }), this.manager.uiHandler.preventHeaderFooterTipUpdate()), this.state._isScrollEventAdded && (this.manager.uiHandler.hidePageNum(), this._removeNormalScrollEvent())
                        }
                    }, {
                        key: "onMouseEvent",
                        value: function(e, t) {
                            switch (e.type) {
                                case "click":
                                    this.onClick(e);
                                    break;
                                case "mouseenter":
                                    this.onMouseEnter(e);
                                    break;
                                case "mousemove":
                                    this.onMouseMove(e);
                                    break;
                                case "mouseleave":
                                    this.onMouseLeave(e)
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onResize",
                        value: function() {
                            var e = this,
                                t = this.app.appApi,
                                i = document.activeElement && document.activeElement.classList.contains("virtual-input"),
                                a = t.isKeyboardActive || ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName) && !i,
                                n = window.visualViewport ? window.visualViewport.height : window.innerHeight,
                                o = t.viewportHeight ? t.viewportHeight - n : 0;
                            if ((this.state.keyboardHeight > 0 && o <= 0 || !y.isPad) && (a = !1), this.state.keyboardHeight = o, a) {
                                var s = this.state.keyboardActive;
                                if (this.state.keyboardActive = !0, !t.viewportHeight) return;
                                o && y.isPad && (o += 45), this.keyboardHeight = o, o && (t.keyboardHeight = o, t.isKeyboardActive = !0, this.app.workspace.updateContainer(!0), ve.a.dispatchEvent(ve.a.names.ON_KEYBOARD_HEIGHT_CHANGED, {
                                    height: o
                                }), s || document.activeElement !== window.APP.workspace.input.element || setTimeout((function() {
                                    e.app.workspace.makesureCursorVisible(!0, void 0, Ra.a.AUTO)
                                }), 16))
                            } else this.state.keyboardActive ? (this.app.appApi.usingSoftKeyboard() && (this.state.keyboardActive = !1, this.app.blurInput(), this.app.workspace.updateContainer(!0), setTimeout((function() {
                                t.viewportHeight = document.body.offsetHeight
                            }), 500)), ve.a.dispatchEvent(ve.a.names.ON_KEYBOARD_HEIGHT_CHANGED, {
                                height: 0
                            })) : this.workspace.resizeIfNecessary()
                        }
                    }, {
                        key: "onOrientationchange",
                        value: function() {
                            var e = this;
                            this.app.blurInput(), setTimeout((function() {
                                e.app.appApi.viewportHeight = window.innerHeight
                            }), 500)
                        }
                    }, {
                        key: "onWindowEvent",
                        value: function(e) {
                            switch (e.type) {
                                case "focus":
                                    this.onFocus(e);
                                    break;
                                case "blur":
                                    this.onBlur();
                                    break;
                                case "resize":
                                    this.onResize();
                                    break;
                                case "orientationchange":
                                    this.onOrientationchange()
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onCustomPluginEvents",
                        value: function(e) {
                            var t = e.detail,
                                i = t.pluginEvent,
                                a = t.detail,
                                n = (void 0 === a ? {} : a).text;
                            switch (i) {
                                case Aa:
                                    this.workspace.showToast("success", n);
                                    break;
                                case Na:
                                    this.workspace.showToast("error", n)
                            }
                        }
                    }, {
                        key: "onCustomEvent",
                        value: function(e) {
                            var t = e.type,
                                i = e.detail;
                            switch (t) {
                                case Si.default.names.ON_DROPDOWN_PANEL_VISIBLE_CHANGE:
                                case Si.default.names.ON_MODAL_VISIBLE_CHANGE:
                                case ve.a.names.ON_CUSTOM_MODAL_VISIBLE_CHANGE:
                                    this.onComponentChange(e);
                                    break;
                                case ve.a.pluginEvent.CUSTOM_PLUGIN_EVENT:
                                    this.onCustomPluginEvents(e);
                                    break;
                                case ve.a.webMode.ON_FILENAME_SETTING_CHANGE:
                                    this.onFilenameSettingChanged(e);
                                    break;
                                case ve.a.names.DOC_SET_PROPS:
                                    this.onSetDocProp(e);
                                    break;
                                case ve.a.cooperation.ON_NOTIFY_TIPS:
                                    this._showNotifyToast(i)
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "handleFocusOnWindow",
                        value: function(e) {
                            e.target === window && this.state._panelOrModalCount
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                _isScrollEventAdded: !1,
                                _panelOrModalCount: 0,
                                timeoutKey: null,
                                isChangingFilenameSetting: !1,
                                uilState: ge.a.CONTINUE
                            }
                        }
                    }, {
                        key: "uiState",
                        get: function() {
                            return this.manager.uiHandler.state
                        }
                    }]), t
                }(me.a);
            Ma.events = [{
                type: "mousemove",
                target: Me.a.view,
                options: {
                    throttleParams: [16, {
                        trailing: !1
                    }]
                },
                flag: Me.b.native
            }, {
                type: "focus",
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: "blur",
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: "click",
                target: Me.a.window,
                options: {
                    listenerParams: {
                        capture: !0
                    }
                },
                flag: Me.b.native
            }, {
                type: "mouseenter",
                target: Me.a.view,
                flag: Me.b.native
            }, {
                type: "mouseleave",
                target: Me.a.view,
                flag: Me.b.native
            }, {
                type: "mousedown",
                target: Me.a.view,
                flag: Me.b.native
            }, {
                type: "mouseup",
                target: Me.a.view,
                flag: Me.b.native
            }, {
                type: "mousemove",
                target: Me.a.workspaceElement,
                flag: Me.b.native
            }, {
                type: ve.a.pluginEvent.CUSTOM_PLUGIN_EVENT,
                target: Me.a.window,
                flag: Me.b.native
            }], Ma.preferredEvents = [{
                type: Si.default.names.ON_DROPDOWN_PANEL_VISIBLE_CHANGE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: Si.default.names.ON_MODAL_VISIBLE_CHANGE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.ON_CUSTOM_MODAL_VISIBLE_CHANGE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.webMode.ON_FILENAME_SETTING_CHANGE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.DOC_SET_PROPS,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.cooperation.ON_NOTIFY_TIPS,
                target: Me.a.window,
                flag: Me.b.native
            }].concat(s()(y.isPad ? [{
                type: "resize",
                target: Me.a.visualViewport,
                flag: Me.b.native
            }, {
                type: "orientationchange",
                target: Me.a.window,
                flag: Me.b.native
            }] : []));
            var La = Ma,
                xa = 0,
                Da = 2,
                Ha = 3,
                Ba = i("fdb2"),
                Fa = i("4d97"),
                Ua = i("039c"),
                Wa = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        return n.data.doc.documentFields.attachObserver(n), n.data.selection.attachObserver(n), n.data.doc.attachObserver(n), y.isPad && (n.debounceReadingScrollCostRecord = window.utils.Lodash.debounce((function() {
                            if (n.state.isRecordingReadingScrollRenderCost = !1, n.state.isScrollByTouch) {
                                var e = (performance.now() - n.state.readingScrollRenderStartPoint) / n.state.readingScrollRenderCount;
                                window.collectionProb("experience", {
                                    event: "reading_scroll",
                                    times: Math.round(e)
                                }, .01)
                            }
                            n.state.isScrollByTouch = !1, n.state.readingScrollRenderCount = 0
                        }), n.state.readingScrollRenderCostRecordDelay), n.onScroll = function(e) {
                            n.state.readingScrollRenderCount++, n.state.isRecordingReadingScrollRenderCost || (n.state.isRecordingReadingScrollRenderCost = !0, n.state.readingScrollRenderStartPoint = performance.now()), n._onScroll(), n.debounceReadingScrollCostRecord()
                        }), n
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.preferredEvents
                        }
                    }]), u()(t, [{
                        key: "clearAll",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "clearAll", this).call(this), this.data.selection.detachObserver(this), this.data.doc.detachObserver(this), this.data.doc.documentFields.detachObserver(this)
                        }
                    }, {
                        key: "_onScroll",
                        value: function(e) {
                            Object(Ua.f)({
                                reason: "on_scroll"
                            }), this.workspace.setLastScrollTime(Date.now()), this.app.viewUIL.typoUpdate();
                            var t = this.workspace.scrollerHelper.deperacted_isPassiveScroll(),
                                i = this.workspace.element.cacheDOMAttr ? this.workspace.element.cacheDOMAttr : this.workspace.element;
                            ve.a.dispatchEvent(ve.a.names.DOC_WORKSPACE_SCROLL, {
                                passive: t,
                                scrollLeft: i.scrollLeft,
                                scrollTop: i.scrollTop,
                                scrollHeight: i.scrollHeight,
                                scrollWidth: i.scrollWidth,
                                clientWidth: i.clientWidth,
                                clientHeight: i.clientHeight
                            }), this.workspace.scrollerHelper.handleScroll()
                        }
                    }, {
                        key: "onScroll",
                        value: function(e) {
                            this._onScroll(e)
                        }
                    }, {
                        key: "_getResizeTriggerType",
                        value: function(e) {
                            var t = e && e.trigger;
                            return "head-lazy-load" === t ? Da : "component-load-trigger" === t ? Ha : xa
                        }
                    }, {
                        key: "onResize",
                        value: function(e) {
                            var t = this;
                            this._resizeHandler || (this._resizeHandler = window.utils.Lodash.throttle((function(i) {
                                if (!(y.isPad && e.target === window.visualViewport || (t.data.selection.clearCache(), t.workspace.resize(i), y.isPad))) {
                                    window.APP.workspace.getFormatContentManager().showAll, t.data.selection.update({
                                        preventFocus: !0
                                    })
                                }
                            }), 16)), this._resizeHandler(this._getResizeTriggerType(e.detail))
                        }
                    }, {
                        key: "onWindowEvent",
                        value: function(e) {
                            switch (e.type) {
                                case "scroll":
                                    this.onScroll(e);
                                    break;
                                case "resize":
                                    this.onResize(e)
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "getShapeId",
                        value: function(e) {
                            var t = this.data.doc.getEmbedDrawing(e);
                            return t && t.anchor && t.anchor.shapeId ? t.anchor.shapeId : null
                        }
                    }, {
                        key: "onUILOperationTriggered",
                        value: function(e, t, i, a) {
                            var n = t,
                                o = i;
                            if (!a.isComposing) {
                                if (a.selShapeIdxPaths) {
                                    var s = a.selShapeIdxPaths,
                                        r = {
                                            shouldBlur: !1
                                        };
                                    s.length > 1 && (r.isSelShapes, r.selShapeIdxPaths = s);
                                    var l = this.data.doc,
                                        c = a.shpaeTreeType,
                                        u = l.layer.getShapeTree(c).childs.at(s[0][0]).shapeId,
                                        p = l.getSubDocRange(c === Fa.d || c === Fa.c ? N.MainText : N.HeaderFooter),
                                        h = (l.anchors.getAnchor2(c, u, p.pos, p.len) || l.inlineAnchors.getAnchor2(c, u, p.pos, p.len)).pos;
                                    return this.selection.selAlter.selectShape({
                                        id: u,
                                        gcp: h,
                                        shapeIdxPath: s[0],
                                        shapeTreeType: c
                                    }, r), !0
                                }
                                if (a.selectionShapes && a.selectionShapes.length > 0 || o - n == 1) {
                                    var d = a.selectionShapes ? a.selectionShapes[0].shapeId : this.getShapeId(n),
                                        g = a.selectionShapes ? a.selectionShapes[0].anchorStart : n;
                                    if (null !== d) return this.selection.selAlter.selectShape({
                                        id: d,
                                        gcp: g
                                    }, {
                                        shouldBlur: !1,
                                        preventScroll: a.preventScroll
                                    }), void(this.selection.selShapes && this.selection.selShapes[0].isPresetDrawing || a.preventScroll || this.workspace.makesureCursorVisible(!0))
                                }
                            }!0 === a.isGlyphTail && Number.isInteger(o) && n === o && (n = o = new Ba.a(this.data.selection, o, !0)), a.preventFocus = this.app.appApi.usingSoftKeyboard(), this.selection.clearCache(), this.selection.setPosition(n, o, a), this.app.isReadOnly() || !a.shouldBlur && a.isEditing && this.workspace.switchIndicatorVisibility(!0)
                        }
                    }, {
                        key: "onFontUpdate",
                        value: function(e, t) {
                            var i = -1;
                            t.forEach((function(e) {
                                (-1 == i || i > e.pos) && (i = e.pos)
                            })), this.data.selection.clearCache(), this.workspace.onFontUpdate(), this.workspace.refreshForcedly(), this.workspace.updateIndicator({
                                selection: this.data.selection,
                                updateOnly: !0
                            })
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            var i = e.event;
                            switch (e.type) {
                                case he.a.MOVE:
                                    this.state.isScrollByTouch = "touchmove" === i.type
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.CONTINUE,
                                isRecordingReadingScrollRenderCost: !1,
                                readingScrollRenderCount: 0,
                                readingScrollRenderCostRecordDelay: 60
                            }
                        }
                    }]), t
                }(me.a);
            Wa.preferredEvents = [{
                type: "resize",
                target: Me.a.window,
                options: {
                    throttleParams: [16]
                },
                flag: Me.b.native
            }, {
                type: "scroll",
                target: Me.a.workspaceElement,
                options: {
                    throttleParams: [16, {
                        trailing: !0
                    }]
                },
                flag: Me.b.native
            }].concat(s()(y.isPad ? [{
                type: he.a.MOVE,
                target: Me.a.view,
                flag: Me.b.gesture
            }] : []));
            var ja = Wa,
                Ga = i("60ef"),
                za = i("2589"),
                Va = i("a2ef"),
                Ka = "DEFAULT",
                Xa = "POINT_EDIT",
                Ya = "SEL_EDIT",
                Za = function() {
                    function e(t, i) {
                        l()(this, e), Object(za.f)(this), this.selection = t, this.document = i, this.selection.attachObserver(this), this.document.attachObserver(this), window.__CONFIG__.wps.useLowPerformanceMode && (this.handleSelectionChanged = this.handleSelectionChanged.bind(this), window.addEventListener(ve.a.names.DOC_SELECTION_CHANGED, this.handleSelectionChanged)), this.rangeClass = new za.e(this.document, Ga.v, R.b.outer, R.b.Nesting, !0), Object(Va.a)(this)
                    }
                    return u()(e, [{
                        key: "init",
                        value: function(e) {
                            var t = e.pos,
                                i = e.len,
                                a = new za.d(t, t + i);
                            this.rangeClass.attachNode(a)
                        }
                    }, {
                        key: "getRange",
                        value: function() {
                            if (!this.rangeClass) return null;
                            var e = 0,
                                t = this.document.getTextSize(),
                                i = this.rangeClass.mapInRange(e, e + t, R.b.mapToNode, R.b.strictIntersectTest);
                            return w()(i, 1)[0]
                        }
                    }, {
                        key: "destroy",
                        value: function() {
                            this.rangeClass.clear(), this.document.detachObserver(this), this.selection.detachObserver(this), this.document.detachObserver(this.rangeClass), window.__CONFIG__.wps.useLowPerformanceMode && window.removeEventListener(ve.a.names.DOC_SELECTION_CHANGED, this.handleSelectionChanged), this.rangeClass = null, this._operate = this._throttleOperate = null
                        }
                    }, {
                        key: "operateIfChangeInRange",
                        value: function(e, t) {
                            var i = this;
                            this._operate || (this._operate = function(e, t) {
                                var a = i.getRange();
                                if (a) {
                                    var n = void 0,
                                        o = !1;
                                    switch (t) {
                                        case Xa:
                                            n = function(e) {
                                                return !(e.pos <= a.pos || e.pos >= a.pos + a.len)
                                            }, o = !0;
                                            break;
                                        case Ya:
                                            n = function(e) {
                                                return !(e.pos + e.len <= a.pos || e.pos >= a.pos + a.len)
                                            }, o = !0;
                                            break;
                                        case Ka:
                                            n = function(e) {
                                                return e.pos >= a.pos && e.pos + e.len <= a.pos + a.len
                                            }, o = !1
                                    }
                                    var s = e.every(n);
                                    o && s || !o && !s ? (i.destroy(), i._dispatch("onDestroyPasteArea")) : o && i._dispatch("onUpdatePasteArea")
                                }
                            }), t === Ka ? (this._throttleOperate || (this._throttleOperate = window.utils.Lodash.throttle(this._operate, 100, {
                                trailing: !1
                            })), this._throttleOperate(e, t)) : this._operate(e, t)
                        }
                    }, {
                        key: "onSelectionChanged",
                        value: function(e, t) {
                            if (!(t && t.isEditing && t.updateOnly)) {
                                var i = this.selection.getNormalRanges();
                                this.operateIfChangeInRange(i, Ka)
                            }
                        }
                    }, {
                        key: "onUILOperationTriggered",
                        value: function(e, t, i, a) {
                            a.isEditing && !a.updateOnly && this._dispatch("onDestroyPasteArea")
                        }
                    }, {
                        key: "handleSelectionChanged",
                        value: function(e) {
                            (e.detail || {}).isExecCmd && this._dispatch("onDestroyPasteArea")
                        }
                    }, {
                        key: "onInsertText",
                        value: function(e, t, i) {
                            var a = {
                                pos: t,
                                len: i.length
                            };
                            this.operateIfChangeInRange([a], Xa)
                        }
                    }, {
                        key: "onDeleteText",
                        value: function(e, t, i) {
                            var a = {
                                pos: t,
                                len: i.length
                            };
                            this.operateIfChangeInRange([a], Ya)
                        }
                    }, {
                        key: "onChpxChanged",
                        value: function(e, t) {
                            this.operateIfChangeInRange([t], Ya)
                        }
                    }, {
                        key: "onPapxChanged",
                        value: function(e, t) {
                            e.block || this.operateIfChangeInRange([t], Ya)
                        }
                    }]), e
                }(),
                qa = i("ebcf"),
                Qa = i("958f"),
                Ja = function() {
                    function e() {
                        var t = this;
                        this.onPaste = function(e, i) {
                            if (!t.transactInfo.pasteTransact) {
                                var a = window.g_rpt.transacts[window.g_rpt.getCurTransactIndex()],
                                    n = a.getSrcCommand(),
                                    o = n && n.name;
                                ("paste" === o || "smartPaste" === o || "paste" === i && "insertText" === o) && (Object.assign(t.transactInfo, {
                                    pasteTransact: a,
                                    lastTransact: a
                                }), Object.assign(t.collcectInfo, {
                                    position: t.getPastePosition(e),
                                    element: t.getPasteElement(e)
                                }), t.bindEvents())
                            }
                        }, this.onTransactChanged = function() {
                            var i = t.transactInfo,
                                a = i.pasteTransact,
                                n = i.lastTransact;
                            if (a) {
                                var o = window.g_rpt.transacts[window.g_rpt.getCurTransactIndex()];
                                o !== n && (t.checkPasteExist() ? o && o.isSelf && !o.localCommand && (t.transactInfo.lastTransact = o, Promise.resolve().then((function() {
                                    var i = t.getPasteTrasactList();
                                    i.length >= e.MAX_COUNT && t.report(i)
                                }))) : t.resetState())
                            }
                        }, this.bindEvents = function() {
                            window.addEventListener(Si.default.names.ON_BEFORE_UNLOAD, t.onBeforeUnload)
                        }, this.unbindEvents = function() {
                            window.removeEventListener(Si.default.names.ON_BEFORE_UNLOAD, t.onBeforeUnload)
                        }, this.onBeforeUnload = function() {
                            if (t.transactInfo.pasteTransact) {
                                var e = t.getPasteTrasactList();
                                t.report(e)
                            }
                        }, this.report = function(e) {
                            var i = t.collcectInfo,
                                a = i.position,
                                n = i.element,
                                o = t.getPasteBehavior(e);
                            window.collectionAI("wps_paste_behavior", {
                                behavior: o,
                                position: a,
                                element: n
                            }), t.resetState()
                        }, this.getPastePosition = function(e) {
                            var t = window.APP.data.doc.getDataLogic("final").getPap(e.pos),
                                i = t && 0 !== t.getPropVal("nest_level") ? "table" : window.APP.data.doc.getSubDocType(e.pos);
                            return "".concat(i)
                        }, this.getPasteElement = function(e) {
                            var i = {};
                            Object(Qa.e)(window.APP.data, [e]) && (i.text = "pass");
                            var a = t.getTablesByRange(e);
                            a && a.length && (i.table = a.length);
                            var n = t.getInlineShapesByRange(e),
                                o = t.getKsoShapesByRange(e);
                            return (n && n.length || o && o.length) && (i.other = "pass"), JSON.stringify(i)
                        }, this.getPasteTrasactList = function() {
                            var i = t.transactInfo.pasteTransact;
                            if (!i) return [];
                            for (var a = window.g_rpt.getTransactIndex(i.dataVersion), n = window.g_rpt.transacts.length, o = [i], s = a + 1; s < n; s++) {
                                var r = window.g_rpt.transacts[s];
                                if (r.isSelf && !r.localCommand && r.getSrcCommand().name && (o.push(r), o.length >= e.MAX_COUNT)) return o
                            }
                            return o
                        }, this.getPasteBehavior = function(e) {
                            var t = e.map((function(e, t) {
                                return 0 === t ? "paste" : e.getSrcCommand().name
                            })).join(",");
                            return "{".concat(t, "}")
                        }, this.getTablesByRange = function(e) {
                            var t = window.APP.data.doc.getSubDocType(e.pos);
                            return Object(qa.d)(window.APP.data, !0, t).filter((function(t) {
                                var i = t.range.pos,
                                    a = t.range.pos + t.range.len;
                                return i >= e.pos && a <= e.pos + e.len
                            }))
                        }, this.getInlineShapesByRange = function(e) {
                            var t, i, a;
                            return (null === (a = null === (i = null === (t = window.APP.data) || void 0 === t ? void 0 : t.typoinfo) || void 0 === i ? void 0 : i.embedShapeRanges) || void 0 === a ? void 0 : a.mapInRange(e.pos, e.pos + e.len, R.b.mapToNode, R.b.strictContainTest)) || []
                        }, this.getKsoShapesByRange = function(e) {
                            var t, i, a;
                            return (null === (a = null === (i = null === (t = window.APP.data) || void 0 === t ? void 0 : t.typoinfo) || void 0 === i ? void 0 : i.shapeCardRanges) || void 0 === a ? void 0 : a.mapInRange(e.pos, e.pos + e.len, R.b.mapToNode, R.b.strictContainTest)) || []
                        }, this.collcectInfo = {
                            position: "",
                            element: ""
                        }, this.transactInfo = {
                            pasteTransact: null,
                            lastTransact: null
                        }
                    }
                    return e.prototype.checkPasteExist = function() {
                        var e, t = this.transactInfo.pasteTransact;
                        if (window.g_rpt.getTransact(t.dataVersion) === t) e = t;
                        else
                            for (var i = t.getSrcCommand().toString(), a = t.bornTaskVer, n = window.g_rpt.transacts.length - 1; n >= 0; n--) {
                                var o = window.g_rpt.transacts[n],
                                    s = o && o.getSrcCommand();
                                if ((s = s && s.toString()) === i && o.bornTaskVer == a && o.isSelf) {
                                    e = o, this.transactInfo.pasteTransact = e;
                                    break
                                }
                            }
                        if (!e) return !1;
                        var r = window.g_rpt.getTransactIndex(e.dataVersion);
                        return !(window.g_rpt.getCurTransactIndex() < r)
                    }, e.prototype.resetState = function() {
                        this.collcectInfo = {
                            position: "",
                            element: ""
                        }, this.transactInfo = {
                            pasteTransact: null,
                            lastTransact: null
                        }, this.unbindEvents()
                    }, e.MAX_COUNT = 6, e
                }(),
                $a = {
                    isDisableAll: !1,
                    isDisableSourceFormat: !1,
                    isDisableCurrentFormat: !1,
                    isDisablePlainText: !1
                },
                en = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        return n.pasteCollection = new Ja, n
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return [].concat(s()(t.events), s()(t.preferredEvents))
                        }
                    }]), u()(t, [{
                        key: "getPasteRange",
                        value: function() {
                            var e = this.manager.editHandler.state.pasteArea;
                            return e && e.getRange()
                        }
                    }, {
                        key: "clearAll",
                        value: function() {
                            this.unbindCoreEventObservers()
                        }
                    }, {
                        key: "bindCoreEventObservers",
                        value: function(e, t) {
                            this.unbindCoreEventObservers(!0);
                            var i = new Za(this.selection, this.data.doc);
                            i.init({
                                pos: e,
                                len: t
                            }), i.attachObserver(this), this.manager.editHandler.state.pasteArea = i
                        }
                    }, {
                        key: "unbindCoreEventObservers",
                        value: function(e) {
                            var t = this.manager.editHandler.state.pasteArea;
                            t && (e && t.destroy(), t.detachObserver(this), this.manager.editHandler.state.pasteArea = null)
                        }
                    }, {
                        key: "calcSelectivePasteFloatMenuPos",
                        value: function() {
                            var e = this.getPasteRange();
                            if (e && e.len) {
                                var t = this.selection.end.pageIndex,
                                    i = this.data.doc.getSubDocType(this.selection.end.position) === N.HeaderFooter,
                                    a = this.app.isWebMode(),
                                    n = this.data.typoinfo.collectTextLines({
                                        begin: e.pos,
                                        end: e.pos + e.len
                                    }).filter((function(e) {
                                        return e && (!i || e.viewPage.layout_index === t - 1)
                                    })),
                                    o = n[n.length - 1];
                                if (o) {
                                    var s = void 0,
                                        r = void 0,
                                        l = void 0,
                                        c = 0,
                                        u = o.range;
                                    if (o.isInTable) {
                                        var p = this.data.typoinfo.tableLineRanges.mapInRange(u.pos, u.pos + u.len, (function(e) {
                                            return e._node.line
                                        }), R.b.strictIntersectTest).filter((function(e) {
                                            return !!e
                                        })).sort((function(e, t) {
                                            return t.range.len - e.range.len
                                        })).find((function(a) {
                                            return a.range.pos >= e.pos && a.range.pos + a.range.len <= e.pos + e.len && (!i || a.viewPage.layout_index === t - 1)
                                        }));
                                        s = p, c = p && p.rect ? p.rect.width : 0
                                    }
                                    if (!s) {
                                        c = o.homePos || o.rect.left;
                                        var h = [];
                                        o.sublines && o.sublines.length > 0 ? o.sublines.forEach((function(e) {
                                            h = h.concat(e.glyphGroupInfos)
                                        })) : h = o.glyphGroupInfos || [];
                                        var d = e.pos + e.len - u.pos,
                                            g = h.find((function(e) {
                                                return e.beginOffset <= d && d < e.endOffset
                                            }));
                                        if (g) {
                                            c = g.x - o.position2parent.x;
                                            var f = g.widths,
                                                m = g.beginOffset;
                                            f.some((function(e, t) {
                                                return m + t >= d || (c += e, !1)
                                            }))
                                        } else {
                                            var v = h[h.length - 1];
                                            c = v.x + v.widthSum - o.position2parent.x
                                        }
                                        s = o
                                    }
                                    var b = s.viewPage,
                                        y = b.outer_rect;
                                    if (a) {
                                        var C = this.data.typoinfo.width;
                                        r = S.a.transvertPositionFromNode2Target(s, b), l = C - 34
                                    } else r = S.a.getPosition2view(s), l = y.left + y.width - 34;
                                    return r.x += y.left + c, r.y += y.top + s.rect.height, r.x = Math.min(r.x, l), r
                                }
                            }
                        }
                    }, {
                        key: "showSelectivePasteFloatMenu",
                        value: function(e) {
                            var t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : $a,
                                i = arguments.length > 2 && void 0 !== arguments[2] && arguments[2];
                            this.state.isMenuVisible = !0, i && (this.state.updateTag = Date.now()), this.workspace.selectivePasteFloatMenu.update({
                                pos: e,
                                visible: !0,
                                options: t,
                                updateTag: this.state.updateTag
                            })
                        }
                    }, {
                        key: "hideSelectivePasteFloatMenu",
                        value: function() {
                            this.state.isMenuVisible && (this.workspace.selectivePasteFloatMenu.update({
                                visible: !1,
                                updateTag: this.state.updateTag
                            }), this.state.isMenuVisible = !1)
                        }
                    }, {
                        key: "updateSelectivePasteFloatMenu",
                        value: function() {
                            if (this.state.isMenuVisible) {
                                var e = this.calcSelectivePasteFloatMenuPos();
                                this.showSelectivePasteFloatMenu(e)
                            }
                        }
                    }, {
                        key: "onUpdatePasteArea",
                        value: function(e) {
                            var t = this;
                            this.state.updateTimeout && clearTimeout(this.state.updateTimeout), this.state.updateTimeout = setTimeout((function() {
                                clearTimeout(t.state.updateTimeout), t.state.updateTimeout = null, t.updateSelectivePasteFloatMenu()
                            }))
                        }
                    }, {
                        key: "onDestroyPasteArea",
                        value: function(e) {
                            this.unbindCoreEventObservers(), this.hideSelectivePasteFloatMenu()
                        }
                    }, {
                        key: "checkIfAllowSmartPaste",
                        value: function(e) {
                            var t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {},
                                i = n()({}, $a),
                                a = !(!t.string || !(t.serverHtml || t.html || t.extHtml)),
                                o = !!(t.internal || t.serverCore || t.ksDocClipboardId || a);
                            if (!o && !t.allowSmartPaste) return i.isDisableAll = !0, i;
                            var s = !1,
                                r = !1;
                            if (this.selection.selInfo.containDrawing([e]))
                                if (1 === e.len) r = !0;
                                else {
                                    var l = this.data.doc.getText(e.pos, e.len);
                                    if (s = -1 !== l.indexOf(String.fromCharCode(ht.o)), 2 !== e.len || t.internal) {
                                        var c = this.data.doc.fields.getField(e.pos);
                                        if (c) {
                                            var u = c.pos === e.pos,
                                                p = c.len === e.len,
                                                h = c.len + 1 === e.len;
                                            u && p && (r = !0), u && h && s && (r = !0)
                                        }
                                    } else r = !0
                                } if (r) return i.isDisableAll = !0, i;
                            var d = this.selection.selInfo.isHitOnCtrl(e),
                                g = d.isHitOnDatetime,
                                f = d.isHitOnRichText,
                                m = d.isIncludedByCtrl;
                            return g && m ? (i.isDisableAll = !0, i) : (f && this.app.restrictEditHandler.isInFormProtectMode && (i.isDisableAll = !0), i)
                        }
                    }, {
                        key: "onPasteSuccess",
                        value: function(e) {
                            if (e) {
                                this.pasteCollection.onPaste(e, "paste");
                                var t = this.manager.editHandler.state.pasteParam || {},
                                    i = this.checkIfAllowSmartPaste(e, t);
                                if (!i.isDisableAll && (this.bindCoreEventObservers(e.pos, e.len), this.selection.begin.position >= e.pos && this.selection.end.position <= e.pos + e.len)) {
                                    var a = this.calcSelectivePasteFloatMenuPos();
                                    this.showSelectivePasteFloatMenu(a, i, !0), window.collection("commandbar", "click", "paste_show")
                                }
                            }
                        }
                    }, {
                        key: "onSelectivePasteSuccess",
                        value: function(e) {
                            if (e) {
                                this.pasteCollection.onPaste(e, "selectivePaste"), this.bindCoreEventObservers(e.pos, e.len);
                                var t = this.calcSelectivePasteFloatMenuPos();
                                this.showSelectivePasteFloatMenu(t)
                            }
                        }
                    }, {
                        key: "onSelectivePaste",
                        value: function(e) {
                            var t = this.getPasteRange();
                            t && t.len && this.manager.editHandler.smartPaste({
                                type: e
                            }, t)
                        }
                    }, {
                        key: "onSecurityPasteNotify",
                        value: function() {
                            this.app.api.resetCmdBlocking(), Si.default.dispatchEvent(Si.default.names.cooper.ON_DOCUMENT_SAVE_SUCCESS)
                        }
                    }, {
                        key: "onTypoFinished",
                        value: function() {
                            this.updateSelectivePasteFloatMenu()
                        }
                    }, {
                        key: "onDisconnect",
                        value: function() {
                            this.unbindCoreEventObservers(!0), this.hideSelectivePasteFloatMenu()
                        }
                    }, {
                        key: "onTransactChanged",
                        value: function(e) {
                            this.pasteCollection.onTransactChanged(e)
                        }
                    }, {
                        key: "onCustomEvent",
                        value: function(e) {
                            var t = e.type,
                                i = e.detail,
                                a = void 0 === i ? {} : i;
                            switch (t) {
                                case Si.default.names.edit.COPY_PASTE_SUCCESS:
                                    this.onPasteSuccess(a.range);
                                    break;
                                case ve.a.names.SELECTIVE_PASTE_SUCCESS:
                                    this.onSelectivePasteSuccess(a.range);
                                    break;
                                case ve.a.names.ON_SELECTIVE_PASTE:
                                    this.onSelectivePaste(a.type);
                                    break;
                                case Si.default.names.network.ON_DISCONNECTED:
                                    this.onDisconnect();
                                    break;
                                case Si.default.names.edit.SECURITY_PASTE_NOTIFY:
                                    this.onSecurityPasteNotify();
                                    break;
                                case ve.a.names.DOC_TYPO_FINISHED:
                                    this.onTypoFinished();
                                    break;
                                case Si.default.names.TRANSACT_CHANGED:
                                    this.onTransactChanged(e)
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onWindowEvent",
                        value: function(e) {
                            var t = this;
                            return this._throttleResizeHandler || (this._throttleResizeHandler = window.utils.Lodash.throttle((function() {
                                t.updateSelectivePasteFloatMenu()
                            }), 300)), "resize" === e.type && this._throttleResizeHandler(), this.state.uilState
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.CONTINUE,
                                updateTag: Date.now(),
                                isMenuVisible: !1
                            }
                        }
                    }]), t
                }(me.a);
            en.events = [{
                type: "resize",
                target: Me.a.window,
                options: {
                    throttleParams: [16]
                },
                flag: Me.b.native
            }, {
                type: Si.default.names.network.ON_DISCONNECTED,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.ON_SELECTIVE_PASTE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.SELECTIVE_PASTE_SUCCESS,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.DOC_TYPO_FINISHED,
                target: Me.a.window,
                flag: Me.b.native
            }], en.preferredEvents = [{
                type: Si.default.names.edit.COPY_PASTE_SUCCESS,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: Si.default.names.edit.SECURITY_PASTE_NOTIFY,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: Si.default.names.TRANSACT_CHANGED,
                target: Me.a.window,
                flag: Me.b.native
            }];
            var tn = en,
                an = i("f60a"),
                nn = i("8df9"),
                on = i("1239"),
                sn = i("e471"),
                rn = {},
                ln = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        return n.delayUpdateCommentPanelTimer = null, n.debounceUpdateCommentHighlight = window.utils.Lodash.debounce((function() {
                            ve.a.dispatchEvent(ve.a.comments.DRAW_CONTENT_BY_COMMENT, {})
                        }), 150), n.debounceUpdateCommentByText = window.utils.Lodash.debounce((function(e) {
                            if (void 0 !== e && n.data && n.data.doc && n.data.doc.commentBubbles) {
                                var t = n.data.doc.commentBubbles.getBubbleByRange(e, 0);
                                if (t) {
                                    var i = n.state,
                                        a = i.currentBubbleId,
                                        o = i.currentCommentId;
                                    Si.default.dispatchEvent(ve.a.comments.NOTIFY_COMMENTS_PANEL_DATA_IS_CHANGED, {
                                        isCooperEdit: !1,
                                        isUpdateNow: !0,
                                        editingBubbleId: a,
                                        editingCommentId: o,
                                        updatedBubbleIds: [t.id]
                                    })
                                }
                            }
                        }), 150), n.beforeModifyComment = function() {
                            n.commitOrDiscardComment()
                        }, n.app.commentShowStatus.commentPanel && (n.restoreCurrentCommentState(), n.state.isInitContext = !0, n.data.selection.attachObserver(n), n.data.doc.reviewMgr.attachObserver(n)), n
                    }
                    var i, a, o, r;
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "clearAll",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "clearAll", this).call(this), this.app.commentShowStatus.commentPanel && (this.data.selection.detachObserver(this), this.data.doc.reviewMgr.detachObserver(this)), this.debounceUpdateCommentHighlight.cancel && this.debounceUpdateCommentHighlight.cancel(), this.debounceUpdateCommentByText.cancel && this.debounceUpdateCommentByText.cancel()
                        }
                    }, {
                        key: "setCurrentCommentState",
                        value: function(e) {
                            var t = e.bubbleId,
                                i = e.rcId,
                                a = e.commentId,
                                o = e.replyId,
                                s = e.isNotifyComment,
                                r = e.currentReeditCommentId,
                                l = void 0 === r ? null : r,
                                c = e.range;
                            rn = n()({}, rn, {
                                isNotifyComment: s,
                                isMakingComment: !0,
                                currentBubbleId: t,
                                currentRcId: i,
                                currentCommentId: a,
                                currentReplyId: o,
                                tempRange: c
                            }), this.state = n()({}, this.state, rn, {
                                currentReeditCommentId: l
                            })
                        }
                    }, {
                        key: "resetCurrentCommentState",
                        value: function() {
                            rn = n()({}, rn, {
                                isNotifyComment: !1,
                                isMakingComment: !1,
                                currentBubbleId: null,
                                currentRcId: null,
                                currentCommentId: null,
                                currentReplyId: null,
                                currentReplyTo: null,
                                currentReeditCommentId: null,
                                tempRange: null,
                                tempTrueCommentId: null
                            }), this.state = n()({}, this.state, rn)
                        }
                    }, {
                        key: "restoreCurrentCommentState",
                        value: function() {
                            var e = this.selection.selContext;
                            if (e.isInComment() && e.isCommentEditable) {
                                var t = rn,
                                    i = t.currentCommentId,
                                    a = t.currentRcId;
                                i === e.commentId && a === e.commentRcId && (this.state = n()({}, this.state, rn))
                            }
                        }
                    }, {
                        key: "adjustCommentRange",
                        value: function() {
                            var e = this.selection.getNormalRange(),
                                t = window.APP.restrictEditHandler.readonlyProtection.adjustEditableRange(e);
                            t.pos === e.pos && t.len === e.len || this.selection.setPosition(t.pos, t.pos + t.len, {
                                isSend: !0
                            })
                        }
                    }, {
                        key: "getInsertCommentRangeBySpecific",
                        value: function() {
                            var e = this;
                            return new Promise((function(t) {
                                var i = e.docUserCommentsHandle.getCommentRange();
                                if (e.selection.getNormalRange().len > 0) t(i);
                                else {
                                    var a = e.selection.end.pos,
                                        n = a.posX,
                                        o = a.posY,
                                        s = e.manager.hit({
                                            pos: {
                                                x: n + 1,
                                                y: o + 1
                                            }
                                        }),
                                        r = !1;
                                    s.catalogInfos && t(i), s && s.position < s.line.range.end - 1 && (r = e.selection.selAlter.extendSelectBlock(s, (function(i) {
                                        i && (e.adjustCommentRange(), t(e.docUserCommentsHandle.getCommentRange()))
                                    }))), !1 === r && (s = e.manager.hit({
                                        pos: {
                                            x: n - 1,
                                            y: o + 1
                                        }
                                    }), e.selection.selAlter.extendSelectBlock(s, (function() {
                                        e.adjustCommentRange(), t(e.docUserCommentsHandle.getCommentRange())
                                    })))
                                }
                            }))
                        }
                    }, {
                        key: "getInsertCommentRangeByParams",
                        value: function(e) {
                            if (e.range) return e.range;
                            var t = void 0;
                            if (e.bubbleId) {
                                var i = this.data.doc.commentBubbles.getBubbleById(e.bubbleId);
                                i && (t = {
                                    pos: i.pos,
                                    len: i.len
                                })
                            } else if (e.replyId) {
                                var a = this.data.doc.comments.getCommentByCommentId(e.replyId);
                                a && (t = {
                                    pos: a.pos,
                                    len: a.len
                                })
                            }
                            if (!t)
                                if (this.selection.selContext.isInComment()) {
                                    var n = null,
                                        o = this.selection.selContext,
                                        s = o.commentId,
                                        r = o.commentRcId;
                                    s ? n = this.data.doc.comments.getCommentByCommentId(s) : r && (n = this.data.doc.comments.getCommentByRcId(r)), t = this.data.doc.commentBubbles.getBubbleByRange(n.pos, n.len).range, this.app.uilManager.exitCommentBody()
                                } else {
                                    t = this.selection.getNormalRange();
                                    var l = this.data.doc.commentBubbles.getBubbleByRange(t.pos, t.len);
                                    l && l.data && l.data.length > 0 && (t = l.range), 0 !== t.len && this.docUserCommentsHandle.isLineBreak(t.pos + t.len - 1) && t.len--
                                } return t
                        }
                    }, {
                        key: "insertComment",
                        value: (r = hi()(regeneratorRuntime.mark((function e(t) {
                            var i, a, n, o, s, r, l;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (!this.state.isMakingComment) {
                                            e.next = 2;
                                            break
                                        }
                                        return e.abrupt("return", !1);
                                    case 2:
                                        return this.state.isMakingComment = !0, i = this.getInsertCommentRangeByParams(t), a = this.app.data.doc.commentBubbles.getBubbleByRange(i.pos, i.len), this.state.currentCommentId = sa.a, n = sa.a, o = sa.a, s = sa.a, a && (r = this.app.data.doc.commentBubbles.getBubbleById(a.id)) && (n = r.id, i.pos = r.pos, i.len = r.len), this.setCurrentCommentState({
                                            bubbleId: n,
                                            rcId: o,
                                            replyId: t.replyId,
                                            range: i,
                                            commentId: s,
                                            placeholderPos: i.pos + i.len,
                                            isNotifyComment: !0
                                        }), ve.a.dispatchEvent(ve.a.comments.ON_INSERT_TEMP_COMMENT), l = {
                                            isCooperEdit: !1,
                                            isTempComment: !0,
                                            isAdd: !0,
                                            isEdit: !0,
                                            editingBubbleId: n,
                                            editingCommentId: s
                                        }, a ? l.updatedBubbleIds = [n] : l.insertedBubbleIds = [n], ve.a.dispatchEvent(ve.a.comments.NOTIFY_COMMENTS_PANEL_DATA_IS_CHANGED, l), ve.a.dispatchEvent(ve.a.comments.ACTIVE_COMMENT_PANEL_BUBBLE, {
                                            id: n
                                        }), e.abrupt("return", !0);
                                    case 19:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return r.apply(this, arguments)
                        })
                    }, {
                        key: "replyComment",
                        value: function(e) {
                            var t = e.replyId;
                            if (void 0 !== t) {
                                if (this.state.currentReplyId === t && !this.state.currentReeditCommentId) return void this.workspace.updateCommentIndicator({
                                    isEditable: !0
                                });
                                this.state.isMakingComment && this.discardEditingComment(), y.isIPad && Object(sn.f)()
                            }
                            this.insertComment({
                                replyId: t
                            })
                        }
                    }, {
                        key: "resetSelectionToMainText",
                        value: function(e) {
                            var t = void 0,
                                i = void 0;
                            switch (!0) {
                                case void 0 !== e.pos && void 0 !== e.len:
                                    t = e.pos + e.len - 1;
                                    break;
                                case void 0 !== e.comment_id:
                                    t = (i = this.app.data.doc.comments.getCommentByCommentId(e.comment_id)).pos + i.len - 1;
                                    break;
                                case void 0 !== e.rc_id:
                                    t = (i = this.app.data.doc.comments.getCommentByRcId(e.rc_id)).pos + i.len - 1
                            }
                            this.app.uilManager.resetCommentElements(), this.selection.setPosition(t, t, {
                                isSend: !0
                            })
                        }
                    }, {
                        key: "deleteComment",
                        value: function(e) {
                            this.state.isMakingComment ? this.commitOrDiscardComment() : this.selection.selContext.isInComment() && (this.resetCurrentCommentState(), this.manager.resetCommentElements(), this.resetSelectionToMainText(e)), e.comment_id ? this.docUserCommentsHandle.removeCommentById(e.comment_id) : this.docUserCommentsHandle.removeCommentByLocalId(e.rc_id)
                        }
                    }, {
                        key: "discardEditingComment",
                        value: function(e) {
                            var t = this.app.data.doc.comments.getCommentByRcId(this.state.currentRcId) || {},
                                i = t.body,
                                a = t.pos,
                                n = t.len;
                            if (Object(sa.f)(1)) {
                                var o = this.state.currentBubbleId;
                                return this.resetCurrentCommentState(), this.manager.exitCommentBody(), this.selection.setPosition(this.selection.begin.pos), this.updateByDelTempComment(o), !0
                            }
                            return !(!i || e.onlyEmptyComment && i.len > 1) && (this.resetCurrentCommentState(), this.manager.resetCommentElements(), this.manager.editHandler.cmdExecutor.exec({
                                name: "resetComment",
                                param: {
                                    pos: a,
                                    len: n,
                                    bSendSelectionBack: y.isPad
                                }
                            }), this.app.viewUIL.typoUpdate(), e.updatePosition && this.selection.setPosition(a, a + Math.max(n - 1, 0), {
                                isSend: !0
                            }), !0)
                        }
                    }, {
                        key: "editComment",
                        value: function(e) {
                            this.state.isMakingComment && this.discardEditingComment({
                                onlyEmptyComment: !0,
                                updatePosition: !1
                            });
                            var t = e;
                            if (!t && this.selection.selContext.isInComment()) {
                                var i = this.selection.getNormalRange();
                                t = this.data.doc.commentBodys.getCommentByPos(i.pos)
                            }
                            if (t) {
                                var a = t,
                                    n = a.comment_id,
                                    o = a.rc_id,
                                    s = this.data.doc.comments.getCommentByCommentId(n),
                                    r = this.data.doc.commentBubbles.getBubbleByRange(s.pos, s.len);
                                if (r) {
                                    var l = r.id,
                                        c = r.range,
                                        u = c.pos,
                                        p = c.len,
                                        h = {
                                            pos: u,
                                            len: p
                                        },
                                        d = this.app.commentsDataManager.getCommentCache(n),
                                        g = d && d.p_comment_id;
                                    this.setCurrentCommentState({
                                        commentId: n,
                                        rcId: o,
                                        bubbleId: l,
                                        replyId: g,
                                        range: h,
                                        placeholderPos: u + p - 1,
                                        isNotifyComment: !1,
                                        currentReeditCommentId: n
                                    }), ve.a.dispatchEvent(ve.a.comments.NOTIFY_COMMENTS_PANEL_DATA_IS_CHANGED, {
                                        isCooperEdit: !1,
                                        isEdit: !0,
                                        editingBubbleId: l,
                                        editingCommentId: n,
                                        updatedBubbleIds: [l]
                                    }), ve.a.dispatchEvent(ve.a.comments.ACTIVE_COMMENT_PANEL_BUBBLE, {
                                        id: l
                                    })
                                }
                                this.app.data.selection.setPosition(s.pos, s.pos + s.len)
                            }
                        }
                    }, {
                        key: "switchComment",
                        value: function() {
                            this.state.currentRcId !== this.selection.selContext.getCommentRcId() && (this.manager.resetCommentElements(), this.editComment())
                        }
                    }, {
                        key: "updateByDelTempComment",
                        value: function(e) {
                            var t = {
                                isCooperEdit: !1,
                                isUpdateNow: !0,
                                updatedBubbleIds: [e]
                            };
                            ve.a.dispatchEvent(ve.a.comments.NOTIFY_COMMENTS_PANEL_DATA_IS_CHANGED, t)
                        }
                    }, {
                        key: "commitComment",
                        value: function(e) {
                            var t = this,
                                i = e.callback,
                                a = e.resetNow,
                                o = this.workspace.commentInput;
                            if (!o || !o.element || !o.value) return this.app.uilManager.resetCommentElements(), i && i(!1), !1;
                            var s = o.value,
                                r = s.content,
                                l = s.count,
                                c = s.contents,
                                u = s.nodes;
                            if (!l) return i && i(!1), !1;
                            if (this.state.isCommitComment) return i && i(!1), !1;
                            window.collection("commandbar", "click", "comment_send"), this.state.isCommitComment = !0;
                            var p = this.state,
                                h = p.currentReeditCommentId,
                                d = p.currentBubbleId,
                                g = p.currentReplyId,
                                f = p.tempRange;
                            a && (this.resetCurrentCommentState(), this.manager.resetCommentElements());
                            var m = {
                                text: r,
                                cid: h,
                                p_comment_id: g
                            };
                            window.__WPSENV__.reduxDispatch(Object(on.c)(m)).then((function(e) {
                                if (e.error);
                                else if (e && e.response && e.response.body) {
                                    var o = e.response.body,
                                        s = o.comment_id,
                                        l = o.user_info,
                                        p = o.p_comment_id,
                                        m = o.content,
                                        v = void 0 === m ? {} : m,
                                        b = o.time,
                                        y = p || g,
                                        C = {
                                            range: f,
                                            text: r,
                                            replyId: y,
                                            contents: c,
                                            content: n()({}, v, {
                                                text: v.text || r
                                            }),
                                            comment_id: s,
                                            time: b,
                                            user_info: l,
                                            p_comment_id: y,
                                            isReply: !!y
                                        };
                                    a || (t.resetCurrentCommentState(), t.manager.resetCommentElements());
                                    var _ = h ? t.app.commentsDataManager.modifyComment(n()({}, C, {
                                        commentId: s
                                    })) : t.app.commentsDataManager.commitTempComment(n()({}, C, {
                                        commentId: s
                                    }));
                                    if (!_) return i && i(!1), !1;
                                    var E = f,
                                        w = t.app.data.doc.commentBubbles.getBubbleByRange(f.pos, f.len);
                                    w && (E = w.range), (Object(sa.g)(d) || h) && t.updateByDelTempComment(d), t.app.servicesLoader.commentsDataManager.setCommentCacheObjProperty(s, C), t.app.commentsDataManager.notifyComment({
                                        id: h || _.comment_id,
                                        isVoice: !1,
                                        text: r,
                                        duration: 0
                                    }), ve.a.dispatchEvent(ve.a.comments.COMMENT_INSERTOREDIT_SUCCESS, {
                                        type: h ? "edit" : "insert",
                                        commentId: h || _.comment_id,
                                        nodes: u
                                    }), h && ve.a.dispatchEvent(ve.a.comments.NOTIFY_COMMENTS_PANEL_DATA_IS_CHANGED, {
                                        isCooperEdit: !1,
                                        updatedBubbleIds: [d]
                                    }), i && i(!h && E)
                                }
                            })).finally((function() {
                                t.state.isCommitComment = !1
                            }))
                        }
                    }, {
                        key: "commitOrDiscardComment",
                        value: function() {
                            var e = this;
                            this.commitComment({
                                updatePosition: !0,
                                callback: function(t) {
                                    t || e.discardEditingComment({
                                        onlyEmptyComment: !0,
                                        updatePosition: !0
                                    })
                                }
                            })
                        }
                    }, {
                        key: "commitAndInsertNewComment",
                        value: function() {
                            var e = this;
                            return this.commitComment({
                                resetNow: !1,
                                callback: function(t) {
                                    t && (e.manager.editHandler.closeLastTransact(), y.isIPad && Object(sn.f)(), e.insertComment({
                                        range: t
                                    }))
                                }
                            }), !0
                        }
                    }, {
                        key: "onUndoRedo",
                        value: function() {
                            var e = this.selection.selContext,
                                t = this.state.isMakingComment;
                            switch (!0) {
                                case e.isInComment() && !t:
                                    this.editComment();
                                    break;
                                case e.isInComment() && t:
                                    this.switchComment();
                                    break;
                                case !e.isInComment() && t:
                                    this.commitComment({
                                        updatePosition: !1
                                    })
                            }
                        }
                    }, {
                        key: "handleEditingCommentAdded",
                        value: function(e, t) {}
                    }, {
                        key: "handleEditingCommentDeleted",
                        value: function(e, t) {
                            var i = this.state,
                                a = i.isMakingComment,
                                n = i.currentBubbleId,
                                o = i.currentCommentId,
                                s = i.currentReplyId;
                            if (!a) return !1;
                            var r = t.remove,
                                l = t.deleteComments,
                                c = this.app.isCmdExecutingByCurrentUser;
                            if (!(r || l && l.length)) return !1;
                            switch (!0) {
                                case l && -1 !== l.findIndex((function(e) {
                                    return e.comment_id === o
                                })):
                                case r && n === e:
                                    this.resetCurrentCommentState(), this.manager.exitCommentBody(), c || this.workspace.showToast("warn", _i18n("", "Other collaborators have deleted the comment", "dqtscz"));
                                    break;
                                case l && -1 !== l.findIndex((function(e) {
                                    return e.comment_id === s
                                })):
                                    c || this.workspace.showToast("warn", _i18n("", "The comment you referenced has been deleted.", "6bt8ci"))
                            }
                        }
                    }, {
                        key: "checkAndHandleCommentBubblesUpdate",
                        value: function(e) {
                            for (var t in e) {
                                var i = e[t];
                                this.handleEditingCommentAdded(t, i), this.handleEditingCommentDeleted(t, i)
                            }
                        }
                    }, {
                        key: "onUpdateCommentBubbles",
                        value: function(e, t) {
                            var i = t.items;
                            this.checkAndHandleCommentBubblesUpdate(i);
                            var a = {
                                    isCooperEdit: !this.app.isCmdExecutingByCurrentUser
                                },
                                n = this.state,
                                o = n.currentRcId,
                                r = n.currentBubbleId,
                                l = n.currentCommentId,
                                c = i[r];
                            switch (a.editingBubbleId = r, a.editingCommentId = l, !0) {
                                case c && c.add:
                                    a.isAdd = !0, a.isEdit = !0, a.insertedBubbleIds = [].concat(s()(a.insertedBubbleIds || []), [r]);
                                    break;
                                case c && c.insertComments && c.insertComments.findIndex((function(e) {
                                    return e.rc_id === o
                                })) > -1:
                                    a.isAdd = !0, a.isEdit = !0, a.updatedBubbleIds = [].concat(s()(a.updatedBubbleIds || []), [r]), a.editingBubbleId = r, a.editingCommentId = l;
                                    break;
                                default:
                                    for (var u in i) {
                                        var p = i[u];
                                        switch (!0) {
                                            case p.add:
                                                a.isAdd = !0, a.insertedBubbleIds = [].concat(s()(a.insertedBubbleIds || []), [u]);
                                                break;
                                            case p.remove:
                                                a.isDelete = !0, a.removedBubbleIds = [].concat(s()(a.removedBubbleIds || []), [u]);
                                                break;
                                            case !!p.deleteComments || !!p.insertComments:
                                                a.isAdd = !!p.insertComments, a.isDelete = !!p.deleteComments, a.updatedBubbleIds = [].concat(s()(a.updatedBubbleIds || []), [u])
                                        }
                                    }
                            }
                            this.delayUpdateCommentPanelTimer && (clearTimeout(this.delayUpdateCommentPanelTimer), this.delayUpdateCommentPanelTimer = null), window.APP.workspace.updateDisabled ? this.delayUpdateCommentPanelTimer = setTimeout((function() {
                                Si.default.dispatchEvent(ve.a.comments.NOTIFY_COMMENTS_PANEL_DATA_IS_CHANGED, a)
                            }), 300) : Si.default.dispatchEvent(ve.a.comments.NOTIFY_COMMENTS_PANEL_DATA_IS_CHANGED, a)
                        }
                    }, {
                        key: "adjustCommentPosOnInsertText",
                        value: function(e, t, i) {
                            return t <= e ? e + i.length : e
                        }
                    }, {
                        key: "onInsertText",
                        value: function(e, t, i, a) {
                            var n = this.data.selection.selContext;
                            n.isInComment() && !isNaN(n.commentPos) && (n.commentPos = this.adjustCommentPosOnInsertText(n.commentPos, t, i)), this.debounceUpdateCommentHighlight(), this.debounceUpdateCommentByText(t)
                        }
                    }, {
                        key: "adjustCommentPosOnDeleteText",
                        value: function(e, t, i) {
                            var a = t + i.length;
                            return a <= e ? e - i.length : t < e && a > e ? t : e
                        }
                    }, {
                        key: "onDeleteText",
                        value: function(e, t, i, a) {
                            var n = this.data.selection.selContext;
                            n.isInComment() && !isNaN(n.commentPos) && (n.commentPos = this.adjustCommentPosOnDeleteText(n.commentPos, t, i)), this.debounceUpdateCommentHighlight(), this.debounceUpdateCommentByText(t)
                        }
                    }, {
                        key: "onCommentShowStatusUpdate",
                        value: function(e) {
                            e.commentPanel && !this.state.isInitContext ? (this.state.isInitContext = !0, this.data.selection.attachObserver(this), this.data.doc.reviewMgr.attachObserver(this)) : !e.commentPanel && this.state.isInitContext && (this.onCommentPanelBubbleInactive(), this.state.isInitContext = !1, this.data.selection.detachObserver(this), this.data.doc.reviewMgr.detachObserver(this))
                        }
                    }, {
                        key: "updateTempRange",
                        value: function() {
                            if (Object(sa.f)(1) && this.state.tempRange)
                                if (Object(sa.g)(this.state.currentBubbleId)) {
                                    var e = this.app.data.selection.getNormalRange();
                                    if (0 === e.len) this.delTempComment();
                                    else {
                                        var t = this.state.tempRange;
                                        e.pos === t.pos && e.len === t.len || Object.assign(this.state.tempRange, e)
                                    }
                                } else if (Object(sa.i)(this.state.currentCommentId)) {
                                var i = this.app.data.doc.commentBubbles.getBubbleById(this.state.currentBubbleId);
                                if (i) {
                                    var a = this.state.tempRange;
                                    i.pos === a.pos && i.len === a.len || Object.assign(this.state.tempRange, {
                                        pos: i.pos,
                                        len: i.len
                                    })
                                } else {
                                    var n = this.app.data.selection.getNormalRange();
                                    if (0 === n.len) this.delTempComment();
                                    else {
                                        var o = this.state.tempRange;
                                        n.pos === o.pos && n.len === o.len || Object.assign(this.state.tempRange, n)
                                    }
                                }
                            }
                        }
                    }, {
                        key: "delTempComment",
                        value: function() {
                            var e = this.state.currentBubbleId;
                            this.app.uilManager.exitCommentBody(), this.resetCurrentCommentState(), ve.a.dispatchEvent(ve.a.comments.NOTIFY_COMMENTS_PANEL_DATA_IS_CHANGED, {
                                isCooperEdit: !0,
                                isDelete: !0,
                                removedBubbleIds: [e]
                            })
                        }
                    }, {
                        key: "onSelectionChanged",
                        value: function(e, t) {
                            if (!this.app.commentShowStatus.commentBubble && (this.updateTempRange(), this.workspace.commentRenderHandler.onSelectionChanged(), !this.selection.selContext.isInComment() && (this.workspace.revisionComment && this.workspace.revisionComment.commentTip.updateAddPos(), t && t.isClick))) {
                                var i = this.data.doc.commentBubbles.getBubbleByRange(this.selection.getNormalRange().pos, 0);
                                i ? ve.a.dispatchEvent(ve.a.comments.ACTIVE_COMMENT_PANEL_BUBBLE, {
                                    id: i.id
                                }) : ve.a.dispatchEvent(ve.a.comments.CANCEL_COMMENT_PANEL_BUBBLE_ACTIVE)
                            }
                        }
                    }, {
                        key: "onCommentPanelBubbleActive",
                        value: function(e) {
                            var t = this,
                                i = e.id;
                            this.state.isMakingComment && this.state.currentBubbleId !== i && this.commitComment({
                                updatePosition: !1,
                                callback: function(e) {
                                    e || t.discardEditingComment({
                                        onlyEmptyComment: !0,
                                        updatePosition: !1
                                    })
                                }
                            })
                        }
                    }, {
                        key: "onCommentPanelBubbleInactive",
                        value: function() {
                            var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {};
                            if (this.state.isMakingComment) {
                                var t = this.state.currentReeditCommentId === this.state.currentCommentId;
                                e.isDiscard && !t ? this.discardEditingComment({
                                    updatePosition: !0
                                }) : this.commitOrDiscardComment()
                            } else this.selection.selContext.isInComment() && this.resetSelectionToMainText({
                                comment_id: this.selection.selContext.commentId,
                                rc_id: this.selection.selContext.commentRcId
                            })
                        }
                    }, {
                        key: "onModifyComments",
                        value: function(e, t) {
                            var i = t.bubbles;
                            if (t.changes.some((function(e) {
                                    return e.diff.isDone
                                }))) {
                                var a = i.map((function(e) {
                                    return e.id
                                }));
                                if (this.state.isMakingComment) {
                                    var n = a.indexOf(this.state.currentBubbleId); - 1 !== n && a.splice(n, 1)
                                }
                                a.length > 0 && ve.a.dispatchEvent(ve.a.comments.NOTIFY_COMMENTS_PANEL_DATA_IS_CHANGED, {
                                    isCooperEdit: !1,
                                    updatedBubbleIds: a
                                })
                            }
                        }
                    }, {
                        key: "onBeforeUnload",
                        value: function() {
                            this.state.isMakingComment && this.discardEditingComment({
                                onlyEmptyComment: !0,
                                updatePosition: !0
                            })
                        }
                    }, {
                        key: "onBeforeViewModeChanged",
                        value: function() {
                            this.state.isMakingComment && this.discardEditingComment({
                                onlyEmptyComment: !0,
                                updatePosition: !0
                            })
                        }
                    }, {
                        key: "onAfterViewModeChanged",
                        value: function() {
                            this.app.commentShowStatus.commentPanel && !this.app.isReadOnly && ve.a.dispatchEvent(ve.a.comments.SHOW_COMMENTS_TIPS, {
                                checked: !0
                            })
                        }
                    }, {
                        key: "onRestrictStateChange",
                        value: function(e) {
                            var t = this,
                                i = e.isFormProtect,
                                a = e.isReadonlyProtect;
                            (i || a) && this.state.isMakingComment && this.commitComment({
                                callback: function(e) {
                                    e || t.discardEditingComment({
                                        onlyEmptyComment: !0,
                                        updatePosition: !1
                                    })
                                }
                            })
                        }
                    }, {
                        key: "onCommentInactive",
                        value: function() {
                            this.state.isMakingComment && this.discardEditingComment({
                                updatePosition: !0
                            })
                        }
                    }, {
                        key: "onCommandResponseOnExitCommentBody",
                        value: function() {
                            var e = this;
                            this.state.isMakingComment && this.commitComment({
                                updatePosition: !1,
                                resetNow: !0,
                                callback: function(t) {
                                    t || e.discardEditingComment({
                                        onlyEmptyComment: !0,
                                        updatePosition: !1
                                    })
                                }
                            })
                        }
                    }, {
                        key: "onCommandResponseOnInput",
                        value: (o = hi()(regeneratorRuntime.mark((function e() {
                            var t, i, a, n, o, s;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (t = this.state, i = t.isMakingComment, a = t.isNotifyComment, n = t.currentRcId, o = t.commentNotifyPromise, !i || !a) {
                                            e.next = 13;
                                            break
                                        }
                                        if (!o) {
                                            e.next = 6;
                                            break
                                        }
                                        return e.next = 5, o;
                                    case 5:
                                        return e.abrupt("return", !1);
                                    case 6:
                                        return s = this.app.data.doc.comments.getCommentByRcId(n) || {}, this.state.commentNotifyPromise = this.app.servicesLoader.commentsDataManager.commitComment(s), e.next = 10, this.state.commentNotifyPromise;
                                    case 10:
                                        return this.state.commentNotifyPromise = null, this.state.isNotifyComment = !1, e.abrupt("return", !1);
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
                        key: "navigateToCommentHighlight",
                        value: function(e) {
                            var t = e.id;
                            if (!t) return !1;
                            var i = this.data.doc.commentBubbles.getBubbleById(t);
                            if (i) {
                                var a = i.pos;
                                window.APP.uilManager.sendCommandToModule(ge.b.SELECTION, Re.a.KEYBOARD, "onCommandResponseOnExitCommentBody"), this.selection.setPosition(a, a, {
                                    isSend: !0,
                                    preventFocus: !0
                                }), this.workspace.revisionComment.makeCommentAreaVisible(a)
                            }
                        }
                    }, {
                        key: "mentionInComment",
                        value: (a = hi()(regeneratorRuntime.mark((function e(t) {
                            var i, a, n;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (i = t.rcId, a = t.bubbleId) {
                                            e.next = 3;
                                            break
                                        }
                                        return e.abrupt("return", !1);
                                    case 3:
                                        if (n = this.data.doc.commentBubbles.getBubbleById(a), i) {
                                            e.next = 9;
                                            break
                                        }
                                        return e.next = 7, this.insertComment({
                                            range: {
                                                pos: n.pos,
                                                len: n.len
                                            }
                                        });
                                    case 7:
                                        return e.next = 9, new Promise((function(e) {
                                            return setTimeout(e, 100)
                                        }));
                                    case 9:
                                        ve.a.dispatchEvent(ve.a.comments.ON_CLICK_OPEN_AT);
                                    case 10:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return a.apply(this, arguments)
                        })
                    }, {
                        key: "activeCommentByRange",
                        value: function(e) {
                            var t = e.range;
                            if (t) {
                                var i = this.data.doc.commentBubbles.getBubbleByRange(t.pos, t.len);
                                i && ve.a.dispatchEvent(ve.a.comments.ACTIVE_COMMENT_PANEL_BUBBLE, {
                                    id: i.id
                                })
                            }
                        }
                    }, {
                        key: "inactiveComment",
                        value: function() {
                            ve.a.dispatchEvent(ve.a.comments.CANCEL_COMMENT_PANEL_BUBBLE_ACTIVE)
                        }
                    }, {
                        key: "onCustomEvent",
                        value: (i = hi()(regeneratorRuntime.mark((function e(t) {
                            var i, a;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (i = t.type, a = t.detail, this.app.commentShowStatus.commentPanel || this.state.isInitContext) {
                                            e.next = 3;
                                            break
                                        }
                                        return e.abrupt("return", this.state.uilState);
                                    case 3:
                                        e.t0 = i, e.next = e.t0 === ve.a.comments.ON_COMMENT_SHOW_STATUS_UPDATE ? 6 : e.t0 === ve.a.comments.ON_ADD_ITEM_BY_BTN ? 8 : e.t0 === ve.a.comments.ON_ADD_ITEM_BY_MODAL ? 15 : e.t0 === ve.a.comments.ON_DELETE_ITEM ? 17 : e.t0 === ve.a.comments.ON_EDIT_ITEM ? 19 : e.t0 === ve.a.comments.ON_REPLY_ITEM ? 21 : e.t0 === ve.a.comments.ON_CANCEL_REPLY_ITEM ? 23 : e.t0 === ve.a.comments.ON_COMMENT_PANEL_BUBBLE_ACTIVE ? 25 : e.t0 === ve.a.comments.ON_COMMENT_PANEL_BUBBLE_INACTIVE ? 27 : e.t0 === ve.a.comments.COMMIT_AND_INSERT_NEW_COMMENT ? 29 : e.t0 === ve.a.names.DOC_UNDO_REDO ? 31 : e.t0 === ve.a.view.BEFORE_VIEW_MODE_CHANGED ? 33 : e.t0 === ve.a.view.AFTER_VIEW_MODE_CHANGED ? 35 : e.t0 === ve.a.restrictEdit.ON_RESTRICT_STATE_CHANGE ? 37 : e.t0 === Si.default.names.ON_BEFORE_UNLOAD ? 39 : e.t0 === ve.a.comments.ON_COMMENTS_MODIFIED ? 41 : e.t0 === ve.a.comments.NAVIGATE_TO_COMMENT_HIGHLIGHT ? 43 : e.t0 === ve.a.comments.MENTION_IN_COMMENT ? 45 : e.t0 === ve.a.comments.ACTIVE_COMMENT_BY_RANGE ? 47 : e.t0 === ve.a.comments.INACTIVE_COMMENT ? 49 : e.t0 === ve.a.comments.BEFORE_MODIFY_COMMENT ? 51 : 53;
                                        break;
                                    case 6:
                                        return this.onCommentShowStatusUpdate(a), e.abrupt("break", 54);
                                    case 8:
                                        return e.t1 = this, e.next = 11, this.getInsertCommentRangeBySpecific();
                                    case 11:
                                        return e.t2 = e.sent, e.t3 = {
                                            range: e.t2
                                        }, e.t1.insertComment.call(e.t1, e.t3), e.abrupt("break", 54);
                                    case 15:
                                        return this.insertComment(a.params), e.abrupt("break", 54);
                                    case 17:
                                        return this.deleteComment(a.params), e.abrupt("break", 54);
                                    case 19:
                                        return this.editComment(a.params), e.abrupt("break", 54);
                                    case 21:
                                        return this.replyComment(a.params), e.abrupt("break", 54);
                                    case 23:
                                        return this.discardEditingComment({
                                            onlyEmptyComment: !1,
                                            updatePosition: !0
                                        }), e.abrupt("break", 54);
                                    case 25:
                                        return this.onCommentPanelBubbleActive(a), e.abrupt("break", 54);
                                    case 27:
                                        return this.onCommentPanelBubbleInactive(a), e.abrupt("break", 54);
                                    case 29:
                                        return this.commitAndInsertNewComment(), e.abrupt("break", 54);
                                    case 31:
                                        return this.onUndoRedo(), e.abrupt("break", 54);
                                    case 33:
                                        return this.onBeforeViewModeChanged(), e.abrupt("break", 54);
                                    case 35:
                                        return this.onAfterViewModeChanged(), e.abrupt("break", 54);
                                    case 37:
                                        return this.onRestrictStateChange(a), e.abrupt("break", 54);
                                    case 39:
                                        return this.onBeforeUnload(), e.abrupt("break", 54);
                                    case 41:
                                        return this.onCommentsModified(a), e.abrupt("break", 54);
                                    case 43:
                                        return this.navigateToCommentHighlight(a), e.abrupt("break", 54);
                                    case 45:
                                        return this.mentionInComment(a), e.abrupt("break", 54);
                                    case 47:
                                        return this.activeCommentByRange(a), e.abrupt("break", 54);
                                    case 49:
                                        return this.inactiveComment(), e.abrupt("break", 54);
                                    case 51:
                                        return this.beforeModifyComment(), e.abrupt("break", 54);
                                    case 53:
                                        return e.abrupt("break", 54);
                                    case 54:
                                        return e.abrupt("return", this.state.uilState);
                                    case 55:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return i.apply(this, arguments)
                        })
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.CONTINUE,
                                isInitContext: !1,
                                isNotifyComment: !1,
                                isMakingComment: !1,
                                isCommitComment: !1,
                                currentBubbleId: null,
                                currentRcId: null,
                                currentCommentId: null,
                                currentReeditCommentId: null,
                                currentReplyId: null,
                                currentReplyTo: null,
                                tempRange: null,
                                tempTrueCommentId: null
                            }
                        }
                    }, {
                        key: "docUserCommentsHandle",
                        get: function() {
                            return this.app.services.userCommentsManager.docUserCommentsHandle
                        }
                    }]), t
                }(me.a);
            ln.events = [{
                type: he.a.START,
                target: Me.a.view,
                flag: Me.b.gesture
            }, {
                type: ve.a.view.BEFORE_VIEW_MODE_CHANGED,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.view.AFTER_VIEW_MODE_CHANGED,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.restrictEdit.ON_RESTRICT_STATE_CHANGE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.names.DOC_UNDO_REDO,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.comments.ACTIVE_COMMENT_BY_RANGE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.comments.INACTIVE_COMMENT,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.comments.ON_ADD_ITEM_BY_BTN,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.comments.ON_ADD_ITEM_BY_MODAL,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.comments.ON_DELETE_ITEM,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.comments.ON_EDIT_ITEM,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.comments.ON_REPLY_ITEM,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.comments.ON_CANCEL_REPLY_ITEM,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.comments.ON_COMMENT_PANEL_BUBBLE_ACTIVE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.comments.ON_COMMENT_PANEL_BUBBLE_INACTIVE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.comments.COMMIT_AND_INSERT_NEW_COMMENT,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.comments.NAVIGATE_TO_COMMENT_HIGHLIGHT,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.comments.ON_COMMENT_SHOW_STATUS_UPDATE,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.comments.MENTION_IN_COMMENT,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: ve.a.comments.BEFORE_MODIFY_COMMENT,
                target: Me.a.window,
                flag: Me.b.native
            }, {
                type: Si.default.names.ON_BEFORE_UNLOAD,
                target: Me.a.window,
                flag: Me.b.native
            }];
            var cn = ln,
                un = i("8661"),
                pn = i("1c4a"),
                hn = i("60f3"),
                dn = i("10a1"),
                gn = i("8a96"),
                fn = i("6235"),
                mn = me.a;
            if (fn.i && !!window.__WPSPLUGIN__.loader.search({
                    pluginType: pa.a.WpsContentControl
                })) {
                var vn = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        return n.selection.attachObserver(n), n.data.doc.attachObserver(n), n.app.viewUIL.isAppReady && n.loadContentControlPlugin(), n
                    }
                    return m()(t, e), u()(t, [{
                        key: "clearAll",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "clearAll", this).call(this), this.selection.detachObserver(this), this.data.doc.detachObserver(this), pn.a.unsubscribe(pa.a.WpsContentControl), this.throttleUpdatePluginPosition && this.throttleUpdatePluginPosition.cancel && this.throttleUpdatePluginPosition.cancel(), this.throttleResizeHandler && this.throttleResizeHandler.cancel && this.throttleResizeHandler.cancel()
                        }
                    }, {
                        key: "loadContentControlPlugin",
                        value: function() {
                            var e = this;
                            if (!this.state.isLoadingPlugin) {
                                this.state.isLoadingPlugin = !0;
                                var t = window.__WPSPLUGIN__.loader,
                                    i = {
                                        pluginType: pa.a.WpsContentControl
                                    },
                                    a = t.search(i);
                                a && t.load(i).then((function(t) {
                                    a && (e.state.pluginConfig = n()({}, a, {
                                        pluginName: pa.a.WpsContentControl
                                    }), e.layout = new ha.a(e.state.pluginConfig), new t({
                                        layout: e.layout
                                    }).plugin.then((function(t) {
                                        t.init && t.init(e.state.pluginConfig), e.plugin = t
                                    })))
                                }))
                            }
                        }
                    }, {
                        key: "clearOpenPluginState",
                        value: function() {
                            this.state.openPluginCtrlId = null, this.state.openPluginTrigger = null
                        }
                    }, {
                        key: "handleClosePlugin",
                        value: function() {
                            var e = arguments.length > 0 && void 0 !== arguments[0] && arguments[0];
                            !e && this.state.openPluginCtrlId && this.manager.postMessageToPlugin(pa.a.WpsContentControl, un.a.PLUGIN_CANCEL), this.clearOpenPluginState()
                        }
                    }, {
                        key: "getPluginNeedInfo",
                        value: function(e) {
                            var t = e && this.app.formatContentController.findControlById(e);
                            if (!t) return null;
                            if (y.isMobile) {
                                var i = document.querySelector("#root .edit-area"),
                                    a = i.scrollLeft,
                                    n = a + i.offsetWidth,
                                    o = i.scrollTop;
                                return {
                                    begin: {
                                        offsetX: 0,
                                        offsetY: 0,
                                        x: 0,
                                        y: 0
                                    },
                                    bound: {
                                        left: a,
                                        right: n,
                                        top: o,
                                        bottom: o + i.offsetHeight,
                                        container: i
                                    },
                                    ctrl: Object(gn.e)(t.data.private)
                                }
                            }
                            var s = this.data.typoinfo,
                                r = W.b.locate(this.data, t.pos, !1, s),
                                l = W.b.locate(this.data, t.pos + t.len, !1, s);
                            if (!r || !l) return null;
                            var c = this.workspace,
                                u = c.element.cacheDOMAttr,
                                p = u.scrollLeft,
                                h = u.scrollTop,
                                d = u.clientWidth,
                                g = u.clientHeight,
                                f = c.config.zoom;
                            return {
                                begin: {
                                    x: r.posX - s.viewOffset.x,
                                    y: r.posY - s.viewOffset.y,
                                    offsetX: r.charWidth || 0,
                                    offsetY: r.line.rect.height
                                },
                                end: {
                                    x: l.posX - s.viewOffset.x,
                                    y: l.posY - s.viewOffset.y,
                                    offsetX: l.charWidth || 0,
                                    offsetY: l.line.rect.height
                                },
                                bound: {
                                    left: p / f,
                                    right: (p + d) / f,
                                    top: h / f,
                                    bottom: (h + g) / f
                                },
                                ctrl: Object(gn.e)(t.data.private)
                            }
                        }
                    }, {
                        key: "openOrUpdatePlugin",
                        value: function(e) {
                            if (this.plugin) {
                                var t = e || this.state.openPluginCtrlId,
                                    i = this.getPluginNeedInfo(t);
                                if (i) {
                                    var a = void 0,
                                        o = this.state.openPluginCtrlId;
                                    return o && o === t ? a = hn.a.PLUGIN_SET_CONTAINER_POSITION : (this.state.openPluginCtrlId = t, a = hn.a.PLUGIN_RENDER, this.state.openPluginTrigger && (i.trigger = this.state.openPluginTrigger)), this.manager.postMessageToPlugin(pa.a.WpsContentControl, a, n()({}, i)), !0
                                }
                                this.handleClosePlugin()
                            }
                        }
                    }, {
                        key: "handleOpenPlugin",
                        value: function(e) {
                            if (this.plugin) {
                                var t = [dn.k, dn.i, dn.h],
                                    i = e.detail;
                                if (i && t.includes(i.type)) return this.openOrUpdatePlugin(i.id);
                                this.handleClosePlugin()
                            }
                        }
                    }, {
                        key: "handleHoverEnter",
                        value: function(e) {
                            if (this.plugin) {
                                var t = e.detail,
                                    i = this.getPluginNeedInfo(t.id);
                                i && this.manager.postMessageToPlugin(pa.a.WpsContentControl, da.a.PLUGIN_ENTER, n()({}, i))
                            }
                        }
                    }, {
                        key: "handleHoverLeave",
                        value: function(e) {
                            if (this.plugin) {
                                var t = {
                                    id: e
                                };
                                if (e) {
                                    var i = this.app.formatContentController.findControlById(e);
                                    i && Object.assign(t, Object(gn.e)(i.data.private))
                                }
                                this.manager.postMessageToPlugin(pa.a.WpsContentControl, da.a.PLUGIN_LEAVE, {
                                    ctrl: t
                                })
                            }
                        }
                    }, {
                        key: "handleClickOpenPlugin",
                        value: function(e, t) {
                            var i = e && e.ctrlInfos && e.ctrlInfos[0];
                            if (i && i.isHitControl) {
                                var a = i.ctrl || i,
                                    n = (a = a.isRepeatItem ? a.parent : a) && a.data && Object(gn.e)(a.data.private);
                                n && (this.state.openPluginTrigger = t, this.handleOpenPlugin({
                                    detail: n
                                }))
                            }
                        }
                    }, {
                        key: "onSelectionChanged",
                        value: function(e, t, i, a) {
                            var n = this.state.openPluginCtrlId,
                                o = n && this.app.formatContentController.findControlById(n);
                            if (o) {
                                var s = this.selection.getNormalRange(),
                                    r = s.pos,
                                    l = s.len;
                                r > o.begin && r + l < o.end || this.handleClosePlugin()
                            } else this.handleClosePlugin()
                        }
                    }, {
                        key: "onUILOperationTriggered",
                        value: function(e, t, i, a) {
                            this.throttleUpdatePluginPosition || (this.throttleUpdatePluginPosition = window.utils.Lodash.throttle(this.openOrUpdatePlugin, 300)), this.throttleUpdatePluginPosition()
                        }
                    }, {
                        key: "onPluginConfirm",
                        value: function(e) {
                            if (this.state.openPluginCtrlId && this.state.openPluginCtrlId == e.id) {
                                var t = e.id,
                                    i = e.content,
                                    a = this.app.formatContentController.findControlById(t);
                                if (a)
                                    if ([dn.h, dn.f, dn.b, dn.j].includes(a.type)) this.handleClosePlugin();
                                    else {
                                        var n = a.pos,
                                            o = a.len;
                                        this.selection.setPosition(n + 1, n + o - 1), i ? this.app.editor.insertText(i, {
                                            replace: !0
                                        }) : this.app.editor.updatePlcHdrSync(n + 1, o - 2, "", !0, a.isDate), this.handleClosePlugin()
                                    }
                            }
                        }
                    }, {
                        key: "onPluginCancel",
                        value: function() {
                            this.handleClosePlugin(!0)
                        }
                    }, {
                        key: "onPluginActionConfig",
                        value: function(e) {
                            var t = e.keyboard,
                                i = void 0 === t ? [] : t;
                            this.state.keyboardEventBlockList = i
                        }
                    }, {
                        key: "onKeydown",
                        value: function(e) {
                            var t = e.keyCode,
                                i = e.ctrlKey,
                                a = e.altKey,
                                n = e.shiftKey,
                                o = e.metaKey;
                            if (this.state.openPluginCtrlId) {
                                if (t === de.a.ESC) return e.stopPropagation(), e.preventDefault(), this.handleClosePlugin(), void(this.state.uilState = ge.a.CONTINUE);
                                var s = this.state.keyboardEventBlockList.some((function(e) {
                                    return e.keyCode === t && !!e.ctrlKey === i && !!e.altKey === a && !!e.shiftKey === n && !!e.metaKey === o
                                }));
                                this.state.uilState = s ? ge.a.DONE : ge.a.CONTINUE
                            } else this.state.uilState = ge.a.CONTINUE
                        }
                    }, {
                        key: "onOpenPlugin",
                        value: function(e) {
                            var t = e.detail,
                                i = this.app.formatContentController.findControlById(t);
                            if (i && (i.isPicture ? this.openOrUpdatePlugin(i.id) : this.handleOpenPlugin({
                                    detail: Object(gn.e)(i.data.private)
                                }))) {
                                var a = i.pos + 1;
                                this.selection.setPosition(a, a, {
                                    isChangedByFuncKeys: !0,
                                    funcKey: "right"
                                }), this.workspace.makeContentVisible(a, {
                                    diffY: 100
                                })
                            }
                        }
                    }, {
                        key: "onCustomPluginEvent",
                        value: function(e) {
                            var t = e.detail,
                                i = t.pluginType,
                                a = t.pluginEvent,
                                n = t.detail;
                            if (i === pa.a.WpsContentControl) switch (a) {
                                case un.a.PLUGIN_ACTION_CONFIG:
                                    this.onPluginActionConfig(n);
                                    break;
                                case un.a.PLUGIN_CONFIRM:
                                    this.onPluginConfirm(n);
                                    break;
                                case un.a.PLUGIN_CANCEL:
                                    this.onPluginCancel(n)
                            }
                        }
                    }, {
                        key: "onKeyboardEvent",
                        value: function(e) {
                            switch (e.type) {
                                case "keydown":
                                    this.onKeydown(e)
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onWindowEvent",
                        value: function(e) {
                            var t = this;
                            switch (e.type) {
                                case "resize":
                                    y.isPad || y.isMobile || (this.throttleResizeHandler || (this.throttleResizeHandler = window.utils.Lodash.throttle((function() {
                                        t.state.openPluginCtrlId && t.handleClosePlugin()
                                    }), 300)), this.throttleResizeHandler());
                                    break;
                                case "orientationchange":
                                    this.state.openPluginCtrlId && this.handleClosePlugin()
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onCustomEvent",
                        value: function(e) {
                            switch (e.type) {
                                case Si.default.names.network.ON_APP_READY:
                                    this.loadContentControlPlugin();
                                    break;
                                case ve.a.pluginEvent.CUSTOM_PLUGIN_EVENT:
                                    this.onCustomPluginEvent(e);
                                    break;
                                case ve.a.contentControls.ON_CONTENT_CONTROL_HOVER:
                                    this.handleHoverEnter(e);
                                    break;
                                case ve.a.contentControls.ON_CONTENT_CONTROL_OPEN_PLUGIN:
                                    this.onOpenPlugin(e)
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            switch (e.type) {
                                case he.a.TAP:
                                    this.handleClickOpenPlugin(t, "TAP");
                                    break;
                                case he.a.DOUBLE_TAP:
                                    this.handleClickOpenPlugin(t, "DOUBLE_TAP")
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return n()({}, g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "initialState", this), {
                                isLoadingPlugin: !1,
                                openPluginCtrlId: null,
                                keyboardEventBlockList: [],
                                openPluginTrigger: null
                            })
                        }
                    }]), t
                }(me.a);
                vn.events = [{
                    type: Si.default.names.network.ON_APP_READY,
                    target: Me.a.window,
                    flag: Me.b.native
                }, {
                    type: ve.a.pluginEvent.CUSTOM_PLUGIN_EVENT,
                    target: Me.a.window,
                    flag: Me.b.native
                }, {
                    type: ve.a.contentControls.ON_CONTENT_CONTROL_HOVER,
                    target: Me.a.window,
                    flag: Me.b.native
                }, {
                    type: ve.a.contentControls.ON_CONTENT_CONTROL_OPEN_PLUGIN,
                    target: Me.a.window,
                    flag: Me.b.native
                }, {
                    type: he.a.DOUBLE_TAP,
                    target: Me.a.view,
                    flag: Me.b.gesture
                }], mn = vn
            }
            var bn = function(e) {
                function t(e, i, a) {
                    l()(this, t);
                    var o = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                    return o.clearLimitAreaHoverTimeout = function() {
                        o.limitAreaHoverTimeout && (clearTimeout(o.limitAreaHoverTimeout), o.limitAreaHoverTimeout = null)
                    }, o.setLimitAreaHoverTimeout = function(e) {
                        o.limitAreaHoverTimeout = setTimeout((function() {
                            var t = o.data.selection.activeCtrls,
                                i = t.findIndex((function(t) {
                                    return t.id === e
                                }));
                            i > -1 && !o.data.selection.selInfo._info.ctrls.some((function(t) {
                                return t.id === e
                            })) && (t.splice(i, 1), window.APP.isWebMode() ? window.APP.workspace.canvasHandler.renderUILControl() : window.APP.workspace.canvasHandler.canvasPool.forEach((function(e) {
                                e._renderSelectionCanvasAndUI()
                            }))), o.limitAreaHoverTimeout = null
                        }), 100)
                    }, o.onMousemove = window.utils.Lodash.throttle((function(e, t) {
                        var i = t.ctrlInfos && t.ctrlInfos[0];
                        if (i && i.isHitControl) {
                            var a = i.isRepeatItem && i.ctrl.parent || i,
                                r = a.id;
                            if (o.clearLimitAreaHoverTimeout(), r === o.state.hoverCtrlId) return;
                            if ((a.ctrl || a).extensionData.isLimitArea) {
                                var l = window.APP.workspace.getFormatContentManager(),
                                    c = o.data.selection,
                                    u = c.selInfo,
                                    p = c.activeCtrls;
                                if (!l.isMoving) {
                                    if (!p.some((function(e) {
                                            return e.id === a.id
                                        })))
                                        if (window.APP.isWebMode()) {
                                            var h = o.app.formatContentController,
                                                d = (new Map).set(h.getActiveControlBelongingTextPage(a), [].concat(s()(h.getActiveControlPointsMap(a))));
                                            p.push(n()({}, a, {
                                                pointsMap: {
                                                    0: d
                                                }
                                            }))
                                        } else p.push(a);
                                    if (o.data.selection.activeCtrls = p.filter((function(e) {
                                            var t = e.id;
                                            return [].concat(s()(u._info.ctrls.map((function(e) {
                                                return e.id
                                            }))), [r]).includes(t)
                                        })), window.APP.isWebMode()) window.APP.workspace.canvasHandler.renderUILControl();
                                    else {
                                        var g = window.APP.workspace.canvasHandler.canvasPool.find((function(e) {
                                            return e.layout_index === t.layoutIndex
                                        }));
                                        g && g.refreshCvs(!1, !0)
                                    }
                                }
                            }
                            return o.state.hoverCtrlId && o.handleHoverLeave && o.handleHoverLeave(o.state.hoverCtrlId), o.state.hoverCtrlId = r, void o.handleHoverControl(i.ctrl || i)
                        }
                        o.state.hoverCtrlId && (o.handleHoverLeave && o.handleHoverLeave(o.state.hoverCtrlId), o.setLimitAreaHoverTimeout(o.state.hoverCtrlId)), o.state.hoverCtrlId = null
                    }), 150, {
                        trailing: !0
                    }), o
                }
                return m()(t, e), u()(t, null, [{
                    key: "getConcernEvents",
                    value: function() {
                        return t.events
                    }
                }]), u()(t, [{
                    key: "clearAll",
                    value: function() {
                        g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "clearAll", this).call(this), this.onMousemove.cancel && this.onMousemove.cancel()
                    }
                }, {
                    key: "execute",
                    value: function(e, i) {
                        return i && this.isRestrictEditMode && !this.checkIsInContentControl(i.position) ? this.initialState.uilState : g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "execute", this).call(this, e, i)
                    }
                }, {
                    key: "handleClickControl",
                    value: function(e) {
                        var t = e.isRepeatItem ? e.parent : e,
                            i = t && t.data && Object.assign({}, Object(gn.e)(t.data.private));
                        i && ve.a.dispatchEvent(ve.a.contentControls.ON_CONTENT_CONTROL_CLICK, i)
                    }
                }, {
                    key: "handleHoverControl",
                    value: function(e) {
                        var t = e.isRepeatItem ? e.parent : e,
                            i = t && t.data && Object(gn.e)(t.data.private);
                        i && ve.a.dispatchEvent(ve.a.contentControls.ON_CONTENT_CONTROL_HOVER, i)
                    }
                }, {
                    key: "hanleClickCheckBox",
                    value: function(e) {
                        this.app.formatContentController.setCheckBoxChecked(e)
                    }
                }, {
                    key: "hanleClick",
                    value: function(e) {
                        var t = e.ctrlInfos && e.ctrlInfos[0];
                        t && t.isHitControl && (this.handleClickControl(t.ctrl || t), t.isCheckBox && this.hanleClickCheckBox(t.begin))
                    }
                }, {
                    key: "onGestureEvent",
                    value: function(e, i) {
                        if (this.app.isReadOnly() || !this.app.api.isConnected()) return this.state.uilState;
                        switch (g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "onGestureEvent", this).call(this, e, i), e.type) {
                            case he.a.TAP:
                                y.isPc || this.hanleClick(i)
                        }
                        return this.state.uilState
                    }
                }, {
                    key: "onMouseEvent",
                    value: function(e, t) {
                        if (this.app.isReadOnly() || !this.app.api.isConnected()) return this.state.uilState;
                        switch (e.type) {
                            case "mousemove":
                                this.onMousemove(e, t);
                                break;
                            case "mousedown":
                                y.isPc && this.hanleClick(t)
                        }
                        return this.state.uilState
                    }
                }, {
                    key: "initialState",
                    get: function() {
                        return n()({}, g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "initialState", this), {
                            uilState: ge.a.CONTINUE,
                            hoverCtrlId: null
                        })
                    }
                }]), t
            }(mn);
            bn.events = [].concat(s()(mn.events ? mn.events : {}), [{
                type: "mousemove",
                target: Me.a.view,
                options: {
                    throttleParams: [16, {
                        trailing: !1
                    }]
                },
                flag: Me.b.native
            }, {
                type: "mousedown",
                target: Me.a.view,
                flag: Me.b.native
            }, {
                type: he.a.TAP,
                target: Me.a.view,
                flag: Me.b.gesture
            }]);
            var yn = bn,
                Cn = function(e) {
                    function t(e, i, a) {
                        return l()(this, t), h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a))
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "onClickShape",
                        value: function(e, t) {
                            if (t.type === _.a.SHAPE) {
                                var i = t.shapeInfo || {},
                                    a = i.shape,
                                    n = i.gcp,
                                    o = i.id,
                                    s = i.isEmbedding,
                                    r = i.isHitOnShape,
                                    l = i.isInk,
                                    c = i.shapeTreeType,
                                    u = null;
                                a && a.jdeControlData && (u = a.jdeControlData), ve.a.dispatchEvent(ve.a.shape.ON_SHAPE_CLICK, {
                                    shapeInfo: {
                                        gcp: n,
                                        id: o,
                                        begin: a && a.begin,
                                        end: a && a.end,
                                        isEmbedding: s,
                                        isHitOnShape: r,
                                        isInk: l,
                                        jdeControlData: u,
                                        shapeTreeType: c
                                    }
                                })
                            }
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            var i = e.type,
                                a = e.event;
                            switch (i) {
                                case he.a.START:
                                    (a.button === de.b.LEFT || y.isPad && "touchstart" === e.event.type) && this.onClickShape(a, t)
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.CONTINUE
                            }
                        }
                    }, {
                        key: "popoverState",
                        get: function() {
                            return this.manager.popoverHandler.state
                        }
                    }]), t
                }(me.a);
            Cn.events = [{
                type: he.a.START,
                target: Me.a.view,
                flag: Me.b.gesture
            }];
            var _n = Cn,
                En = i("6de9"),
                wn = i.n(En),
                Tn = i("25ae"),
                Sn = i.n(Tn),
                In = i("b035"),
                On = i.n(In),
                Pn = i("8b15"),
                kn = i.n(Pn),
                An = i("0752"),
                Nn = i("27c6"),
                Rn = function(e) {
                    function t(e, i, a) {
                        l()(this, t);
                        var n = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i, a));
                        return n._handleScroll = Sn()((function() {
                            n._closeHoverRevision()
                        }), 50), n._handleMouseOnRevision = function(e) {
                            !e || e.isFuzzyHit || e.isFuzzyHitOnLine ? n._closeHoverRevision() : n._openHoverRevision(e)
                        }, n._openHoverRevision = wn()((function(e) {
                            if (!window.APP.data.doc.viewSettings.getRevisionsFrameShow()) {
                                var t = n._getRevisionByHit(e);
                                if (!t) return n._closeHoverRevision();
                                var i = document.querySelector(".revision-tip-anchor");
                                kn()(i, "dataset.rc_id") !== t.rc_id && ve.a.dispatchEvent(ve.a.revision.ON_HOVER_REVISION_VISIBLE_CHANGE, {
                                    visible: !0,
                                    rect: n._getHoverRect(e),
                                    revision: t
                                })
                            }
                        }), 300), n.selection.attachObserver(n), n
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.events
                        }
                    }]), u()(t, [{
                        key: "initConfig",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "initConfig", this).call(this), this.config = n()({}, this.config, {
                                hasContextMenu: !0
                            })
                        }
                    }, {
                        key: "clearAll",
                        value: function() {
                            g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "clearAll", this).call(this), this.selection.detachObserver(this)
                        }
                    }, {
                        key: "onSelectionChanged",
                        value: function() {
                            this._closeHoverRevision()
                        }
                    }, {
                        key: "onWindowEvent",
                        value: function(e) {
                            return "scroll" === e.type && this._handleScroll(), this.state.uilState
                        }
                    }, {
                        key: "onMouseEvent",
                        value: function(e, t) {
                            return "mousemove" === e.type && this._handleMouseOnRevision(t), this.state.uilState
                        }
                    }, {
                        key: "_closeHoverRevision",
                        value: function() {
                            this._openHoverRevision.cancel(), ve.a.dispatchEvent(ve.a.revision.ON_HOVER_REVISION_VISIBLE_CHANGE, {
                                visible: !1
                            })
                        }
                    }, {
                        key: "_getHoverRect",
                        value: function(e) {
                            var t = e.charPosX,
                                i = e.charPosY,
                                a = e.charWidth,
                                n = e.charHeight,
                                o = e.pos,
                                s = this.workspace.getCurrentRect(),
                                r = s.offsetTop,
                                l = s.top;
                            if ([t, i, a, n].every((function(e) {
                                    return !On()(e)
                                }))) {
                                var c = this.utils.adjustContextMenuPos(t, i, 0, r - l);
                                return {
                                    x: c.x,
                                    y: c.y,
                                    width: a,
                                    height: n
                                }
                            }
                            var u = this.utils.adjustContextMenuPos(o.x, o.y, 0, r - l);
                            return {
                                x: u.x - 10,
                                y: u.y - 10,
                                width: 20,
                                height: 20
                            }
                        }
                    }, {
                        key: "_getRevisionByHit",
                        value: function(e) {
                            var t = window.APP.data.doc.revisions,
                                i = e.line,
                                a = e.shapeInfo;
                            return a && a.isHitOnShape && (i && t.collectRevisions(i.range.pos, i.range.len), t.collectRevisions(a.shape.outer.range.pos, 0)), (t.collectRevisions(e.position, 0) || []).filter((function(e) {
                                return Object(An.e)(e) && Object(Nn.b)(e)
                            })).sort((function(e, t) {
                                return new Date(t.date) - new Date(e.date)
                            }))[0]
                        }
                    }]), t
                }(me.a);
            Rn.events = [{
                type: "mousemove",
                target: Me.a.view,
                options: {
                    throttleParams: [16, {
                        trailing: !1
                    }]
                },
                flag: Me.b.native
            }];
            var Mn = Rn,
                Ln = i("5d46"),
                xn = function(e) {
                    function t(t, i, a) {
                        var n = e.call(this, t, i, a) || this;
                        return n.onMousemove = window.utils.Lodash.throttle((function(e, t) {
                            switch (t.type) {
                                case _.a.NUM_LIST:
                                    n.handleHoverNumList(t);
                                    break;
                                default:
                                    n.resetState()
                            }
                        }), 150, {
                            trailing: !1
                        }), n.typoUpdate = window.utils.Lodash.throttle((function(e) {
                            var t, i, a;
                            if (n.state.status && !(null === (t = null == e ? void 0 : e.detail) || void 0 === t ? void 0 : t.isClick)) {
                                var o = n.state.autoNumInfo.uniqueId,
                                    s = n.data.autonumCenter.getAutoNumByUniqueId(o);
                                if (s) {
                                    var r = s.pos,
                                        l = W.b.locate(n.data, r, !1, n.data.typoinfo),
                                        c = l.posX,
                                        u = l.posY,
                                        p = l.line,
                                        h = null === (a = null === (i = null == p ? void 0 : p.auto_num) || void 0 === i ? void 0 : i.line) || void 0 === a ? void 0 : a.rect;
                                    if (h) {
                                        var d = h.width,
                                            g = h.height,
                                            f = c - d / 2,
                                            m = u + g / 2;
                                        if (n.data.doc.getDataLogic("final").getPap(r).getPropVal("bidi")) {
                                            for (var v = !0, b = p.range.len; b && ["\r", "\n"].includes(n.data.doc.getText(r + b - 1, 1));) 1 === b && (v = !1), b--;
                                            r += b, f = (l = W.b.locate(n.data, r, v, n.data.typoinfo)).posX + d / 2, m = l.posY + g / 2
                                        }
                                        var y = n.manager.hit({
                                                type: _.a.NUM_LIST,
                                                pos: {
                                                    x: f,
                                                    y: m
                                                }
                                            }) || {},
                                            C = y.autoNumListInfo,
                                            E = y.position;
                                        if (null == C ? void 0 : C.isNumbering) {
                                            var w = n.state,
                                                T = w.pos,
                                                S = w.autoNumInfo;
                                            n.isEqual(Object(kt.__assign)(Object(kt.__assign)({}, C), {
                                                pos: E
                                            }), Object(kt.__assign)(Object(kt.__assign)({}, S), {
                                                pos: T
                                            })) || n.updateState(C, E)
                                        } else n.clearState()
                                    } else n.clearState()
                                } else n.clearState()
                            }
                        }), 150), n.onCustomEvent = function(e) {
                            switch (e.type) {
                                case ve.a.autoNum.ON_CLOSE_AUTONUM_MENUS:
                                    n.clearState();
                                    break;
                                case ve.a.names.DOC_SHOW_CONTEXT_MENU:
                                    n.state.status && n.clearState();
                                    break;
                                case ve.a.names.DOC_WORKSPACE_SCROLL:
                                    e.detail.passive || n.state.status && n.clearState();
                                    break;
                                case ve.a.names.SELECTION_CHANGE_AND_CONTENT_UPDATED:
                                    n.typoUpdate(e)
                            }
                            return n.state.uilState
                        }, n
                    }
                    return Object(kt.__extends)(t, e), t.getConcernEvents = function() {
                        return Object(kt.__spreadArray)(Object(kt.__spreadArray)([], t.events, !0), t.preferredEvents, !0)
                    }, t.prototype.execute = function(t, i) {
                        return i && this.isRestrictEditMode ? this.initialState.uilState : e.prototype.execute.call(this, t, i)
                    }, Object.defineProperty(t.prototype, "initialState", {
                        get: function() {
                            return {
                                uilState: ge.a.CONTINUE,
                                pos: -1,
                                status: void 0,
                                autoNumInfo: void 0
                            }
                        },
                        enumerable: !1,
                        configurable: !0
                    }), t.prototype.resetState = function(e) {
                        void 0 === e && (e = !1), -1 === this.state.pos || !e && this.isClick || this.clearState(), e && (this.app.data.selection.isAutoNumSelected = !1, this.app.workspace.switchIndicatorVisibility(!0))
                    }, t.prototype.clearAll = function() {
                        e.prototype.clearAll.call(this)
                    }, t.prototype.isEqual = function(e, t) {
                        return JSON.stringify(e) === JSON.stringify(t)
                    }, Object.defineProperty(t.prototype, "isClick", {
                        get: function() {
                            return "click" === this.state.status
                        },
                        enumerable: !1,
                        configurable: !0
                    }), Object.defineProperty(t.prototype, "isHover", {
                        get: function() {
                            return "hover" === this.state.status
                        },
                        enumerable: !1,
                        configurable: !0
                    }), t.prototype.clearState = function() {
                        e.prototype.resetState.call(this), this.workspace.autoNumFloatMenus.update({
                            isShow: !1
                        })
                    }, t.prototype.updateState = function(e, t) {
                        this.state.autoNumInfo = Object(kt.__assign)({}, e), this.state.pos = t;
                        var i = e.rect,
                            a = e.formatOpType,
                            n = e.text,
                            o = e.isBidi,
                            s = e.menuOffset;
                        this.workspace.autoNumFloatMenus.update({
                            isShow: !0,
                            isShowMenu: this.isClick,
                            isNumbering: !0,
                            pos: t,
                            rect: i,
                            formatOpType: a,
                            text: n,
                            isBidi: o,
                            menuOffset: s
                        })
                    }, t.prototype.handleClickTaskList = function(e) {
                        var t = e.autoNumListInfo;
                        if (t && t.isTaskList && !this.app.isReadOnly() && !this.app.isInReadingMode()) {
                            var i = t.index === Ln.b ? Ln.a : Ln.b;
                            this.manager.editHandler.paraFormat.setList(i, !0, {
                                pos: e.line && e.line.range.pos,
                                len: 0
                            })
                        }
                    }, t.prototype.handleClickNumList = function(e) {
                        var t = this,
                            i = e.position,
                            a = e.autoNumListInfo;
                        if (a) {
                            var n = this.state,
                                o = n.pos,
                                s = n.autoNumInfo,
                                r = void 0 === s ? {} : s;
                            this.isClick && this.isEqual(Object(kt.__assign)({
                                pos: i
                            }, a), Object(kt.__assign)({
                                pos: o
                            }, r)) || (this.state.status = "click", this.app.data.selection.setPosition(i), this.app.data.selection.isAutoNumSelected = !0, this.updateState(a, i), setTimeout((function() {
                                return t.app.workspace.switchIndicatorVisibility(!1)
                            })))
                        }
                    }, t.prototype.handleClick = function(e) {
                        switch (e.type) {
                            case _.a.TASK_LIST:
                                this.handleClickTaskList(e);
                                break;
                            case _.a.NUM_LIST:
                                return void this.handleClickNumList(e)
                        }
                        this.resetState(!0)
                    }, t.prototype.handleHoverNumList = function(e) {
                        var t = e.position,
                            i = e.autoNumListInfo;
                        if (i && !this.isClick) {
                            var a = this.state,
                                n = a.pos,
                                o = a.autoNumInfo,
                                s = void 0 === o ? {} : o;
                            this.isEqual(Object(kt.__assign)({
                                pos: t
                            }, i), Object(kt.__assign)({
                                pos: n
                            }, s)) || (this.state.status = "hover", this.updateState(i, t))
                        }
                    }, t.prototype.onGestureEvent = function(t, i) {
                        switch (t.type) {
                            case he.a.TAP:
                                i && e.prototype.isAutoNumHit.call(this, i.type) ? this.handleClick(i) : this.resetState(!0)
                        }
                        return this.state.uilState
                    }, t.prototype.onMouseEvent = function(t, i) {
                        var a, n, o, s;
                        switch (t.type) {
                            case "mousemove":
                                i && e.prototype.isAutoNumHit.call(this, i.type) ? this.onMousemove(t, i) : (null === (n = (a = this.onMousemove).cancel) || void 0 === n || n.call(a), this.resetState());
                                break;
                            case "mousedown":
                                y.isPc && (i && i.type === _.a.NUM_LIST ? this.handleClick(i) : this.resetState(!0));
                                break;
                            case "click":
                                if (this.isClick && i && !e.prototype.isAutoNumHit.call(this, i.type)) {
                                    var r = null === (s = null === (o = this.workspace) || void 0 === o ? void 0 : o.autoNumFloatMenus) || void 0 === s ? void 0 : s._element;
                                    r && r.contains(t.target) || this.clearState()
                                }
                        }
                        return this.state.uilState
                    }, t.events = [{
                        type: "mousemove",
                        target: Me.a.view,
                        options: {
                            throttleParams: [16, {
                                trailing: !1
                            }]
                        },
                        flag: Me.b.native
                    }, {
                        type: "mousedown",
                        target: Me.a.view,
                        flag: Me.b.native
                    }, {
                        type: "click",
                        target: Me.a.window,
                        flag: Me.b.native
                    }, {
                        type: he.a.TAP,
                        target: Me.a.view,
                        flag: Me.b.gesture
                    }, {
                        type: ve.a.autoNum.ON_CLOSE_AUTONUM_MENUS,
                        target: Me.a.window,
                        flag: Me.b.native
                    }, {
                        type: ve.a.names.DOC_WORKSPACE_SCROLL,
                        target: Me.a.window,
                        flag: Me.b.native
                    }], t.preferredEvents = [{
                        type: ve.a.names.DOC_SHOW_CONTEXT_MENU,
                        target: Me.a.window,
                        flag: Me.b.native
                    }, {
                        type: ve.a.names.SELECTION_CHANGE_AND_CONTENT_UPDATED,
                        target: Me.a.window,
                        flag: Me.b.native
                    }], t
                }(me.a),
                Dn = i("ff6b"),
                Hn = function(e) {
                    function t() {
                        return l()(this, t), h()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                    }
                    return m()(t, e), u()(t, [{
                        key: "onPinch",
                        value: function(e, t) {
                            this.state.isPinching || (this.state.originalZoom = this.workspace.config.zoom), this.state.isPinching = !0;
                            var i = e.centrepoint,
                                a = e.zoom,
                                n = this.workspace.element.cacheDOMAttr.rect;
                            if (i.x -= n.x, i.y -= n.y, !this.state.minValidZoom || !this.state.maxValidZoom) {
                                var o = this.workspace.config.zoom,
                                    s = o < Dn.e ? Dn.b : Dn.e;
                                window.APP.isMultiPageMode && (s = Dn.c);
                                var r = o > Dn.d ? Dn.a : Dn.d;
                                this.state.minValidZoom = s, this.state.maxValidZoom = r
                            }
                            var l = this.state,
                                c = l.originalZoom,
                                u = l.minValidZoom,
                                p = l.maxValidZoom,
                                h = Math.min(p, Math.max(u, c + a - 1)),
                                d = i.x,
                                g = i.y;
                            ve.a.dispatchEvent(ve.a.zoom.DOC_SCALE, {
                                zoom: 100 * h,
                                param: {
                                    centerX: d,
                                    centerY: g
                                }
                            }), e.event.cancelable && e.event.preventDefault(), e.event.stopPropagation(), this.state.uilState = ge.a.BLOCK
                        }
                    }, {
                        key: "onEnd",
                        value: function() {
                            this.state.isPinching ? (this.state.isPinching = !1, this.state.minValidZoom = null, this.state.maxValidZoom = null, this.state.originalZoom = this.workspace.config.zoom, this.state.uilState = ge.a.DONE) : this.state.uilState = ge.a.CONTINUE
                        }
                    }, {
                        key: "onGestureEvent",
                        value: function(e, t) {
                            switch (e.type) {
                                case he.a.PINCH:
                                    this.onPinch(e, t);
                                    break;
                                case he.a.END:
                                    this.onEnd(e, t)
                            }
                            return this.state.uilState
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                uilState: ge.a.CONTINUE,
                                isPinching: !1
                            }
                        }
                    }], [{
                        key: "getConcernEvents",
                        value: function() {
                            return t.preferredEvents
                        }
                    }]), t
                }(me.a);
            Hn.preferredEvents = [{
                type: he.a.PINCH,
                target: Me.a.view,
                options: {
                    throttleParams: [16, {
                        trailing: !1
                    }]
                },
                flag: Me.b.gesture
            }, {
                type: he.a.END,
                target: Me.a.view,
                flag: Me.b.gesture
            }];
            var Bn, Fn = Hn,
                Un = i("f1a2"),
                Wn = i("d3fe"),
                jn = function(e) {
                    function t(e, i) {
                        return l()(this, t), h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i))
                    }
                    return m()(t, e), u()(t, null, [{
                        key: "isEventPreferred",
                        value: function(e) {
                            return t.getPreferredEvents(t).has(e)
                        }
                    }]), u()(t, [{
                        key: "loadModules",
                        value: function() {
                            var e = this,
                                t = this.app.isReadOnly(),
                                i = this.app.data.doc.isEnhancedTemplate,
                                a = Object(De.hasQuery)("template"),
                                n = Object(De.hasQuery)("disableSelection"),
                                o = !!window.__WPSPLUGIN__.loader.search({
                                    pluginType: pa.a.AT
                                });
                            [
                                [Re.a.UI, La],
                                [Re.a.COOPERATION, an.a],
                                [Re.a.UPDATE, ja],
                                [Re.a.COMMENT, cn]
                            ].concat(s()(o ? [
                                [Re.a.AT, nn.a]
                            ] : []), [
                                [Re.a.FORMFIELD, Un.a]
                            ], s()(n ? [] : [
                                [Re.a.SELECTION, Ei]
                            ]), s()(t ? [] : [
                                [Re.a.TABLE, ui]
                            ]), s()(t ? [] : [
                                [Re.a.DATE, _a]
                            ]), s()(t ? [] : [
                                [Re.a.CATALOG, wa]
                            ]), s()(!t && i ? [
                                [Re.a.RICH_TEXT, ka]
                            ] : []), s()(t ? [] : [
                                [Re.a.CONTENT_CONTROL, yn]
                            ]), [
                                [Re.a.SHAPE, _n]
                            ], s()(a ? [] : [
                                [Re.a.KEYBOARD, ca]
                            ]), s()(t ? [] : [
                                [Re.a.AUTONUM, xn]
                            ]), [
                                [Re.a.CURSOR, Jt],
                                [Re.a.COOPER_SELECTION, ei],
                                [Re.a.HYPERLINK, va],
                                [Re.a.AI_ACCOMPANY_WRITING, ya],
                                [Re.a.SELECTIVE_PASTE, tn],
                                [Re.a.REVISION, Mn]
                            ], s()(Wn.a.pinchZoomUseUIL && (y.isAndroidPad || y.isHarmonyPad) ? [
                                [Re.a.PINCH_ZOOM, Fn]
                            ] : [])).forEach((function(t) {
                                var i = w()(t, 2),
                                    a = i[0],
                                    n = i[1];
                                e.modules.get(a) || e.modules.set(a, new n(e, e.app, e.manager))
                            }))
                        }
                    }]), t
                }(Zt.a);
            jn.modulesMap = (Bn = {}, se()(Bn, Re.a.UI, La), se()(Bn, Re.a.UPDATE, ja), se()(Bn, Re.a.AT, nn.a), se()(Bn, Re.a.SELECTION, Ei), se()(Bn, Re.a.TABLE, ui), se()(Bn, Re.a.DATE, _a), se()(Bn, Re.a.CATALOG, wa), se()(Bn, Re.a.RICH_TEXT, ka), se()(Bn, Re.a.KEYBOARD, ca), se()(Bn, Re.a.CURSOR, Jt), se()(Bn, Re.a.COOPER_SELECTION, ei), se()(Bn, Re.a.AI_ACCOMPANY_WRITING, ya), se()(Bn, Re.a.HYPERLINK, va), se()(Bn, Re.a.SELECTIVE_PASTE, tn), se()(Bn, Re.a.COOPERATION, an.a), se()(Bn, Re.a.COMMENT, cn), se()(Bn, Re.a.CONTENT_CONTROL, yn), se()(Bn, Re.a.SHAPE, _n), se()(Bn, Re.a.REVISION, Mn), se()(Bn, Re.a.AUTONUM, xn), se()(Bn, Re.a.FORMFIELD, Un.a), se()(Bn, Re.a.PINCH_ZOOM, Fn), Bn), jn.eventList = Zt.a.getEventList(jn);
            var Gn, zn, Vn = jn,
                Kn = i("a3b5"),
                Xn = i("af41"),
                Yn = function() {
                    function e(t) {
                        l()(this, e), this.workspace = t, this._active = !1
                    }
                    return u()(e, [{
                        key: "updateIfNeeded",
                        value: function(e) {
                            if (this.workspace.pageNumTip) {
                                var t = this.workspace.element.cacheDOMAttr.rect;
                                return e.clientX > t.right - Xn.a.page_num_tip_available_right && e.clientX < t.right ? (this.workspace.pageNumTip.update(), this._active = !0) : (this.workspace.pageNumTip.delayHideIfNeeded("instant"), this._active = !1), this._active
                            }
                        }
                    }, {
                        key: "hide",
                        value: function() {
                            this._active && (this.workspace.pageNumTip.delayHideIfNeeded("instant"), this._active = !1)
                        }
                    }, {
                        key: "scroll",
                        value: function() {
                            this.workspace.pageNumTip.update(), this.workspace.pageNumTip.delayHideIfNeeded("long")
                        }
                    }]), e
                }(),
                Zn = function(e) {
                    function t(e, i) {
                        l()(this, t);
                        var a = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i));
                        return a.app.isPCMode() && (a.pageNumUtil = new Yn(a.workspace)), a
                    }
                    return m()(t, e), u()(t, [{
                        key: "handleFocus",
                        value: function() {
                            this.workspace.switchIndicatorState(!0)
                        }
                    }, {
                        key: "handleBlur",
                        value: function() {
                            this.workspace.switchIndicatorState(!1)
                        }
                    }, {
                        key: "handleFocusEvent",
                        value: function(e) {
                            var t = this;
                            e ? (setTimeout((function() {
                                t.workspace.focusWithoutScroll()
                            })), this.workspace.switchIndicatorState(!0)) : (this.app.blurInput(), this.workspace.switchIndicatorState(!1))
                        }
                    }, {
                        key: "allowHeaderFooterTipUpdate",
                        value: function() {
                            this.state.isAllowUpdateHeaderFooterTip = !0
                        }
                    }, {
                        key: "preventHeaderFooterTipUpdate",
                        value: function() {
                            this.state.isAllowUpdateHeaderFooterTip = !1
                        }
                    }, {
                        key: "scrollPageNum",
                        value: function(e) {
                            this.pageNumUtil && this.pageNumUtil.scroll()
                        }
                    }, {
                        key: "updatePageNum",
                        value: function(e) {
                            return this.pageNumUtil && this.pageNumUtil.updateIfNeeded(e)
                        }
                    }, {
                        key: "hidePageNum",
                        value: function() {
                            this.pageNumUtil && this.pageNumUtil.hide()
                        }
                    }, {
                        key: "initialState",
                        get: function() {
                            return {
                                isAllowUpdateHeaderFooterTip: !0
                            }
                        }
                    }]), t
                }(Kn.a),
                qn = i("9304"),
                Qn = i("5177"),
                Jn = i("c438"),
                $n = i("e5cc"),
                eo = i("8bb3"),
                to = i("968d"),
                io = i("1ca2"),
                ao = i("95ab"),
                no = i("9e1d"),
                oo = i("5ea7"),
                so = i("ba50"),
                ro = i("1436"),
                lo = i("22b1"),
                co = i("6600"),
                uo = i("9611"),
                po = i("a98e"),
                ho = i("ab81"),
                go = i("03af"),
                fo = function(e) {
                    var t = e.url,
                        i = e.responseType,
                        a = void 0 === i ? "json" : i;
                    return window.__WPSENV__.request({
                        method: "GET",
                        url: t,
                        responseType: a
                    }).end()
                },
                mo = (Gn = hi()(regeneratorRuntime.mark((function e(t) {
                    var i, a, n, o, s;
                    return regeneratorRuntime.wrap((function(e) {
                        for (;;) switch (e.prev = e.next) {
                            case 0:
                                return i = "/api/office/file/" + t, a = null, e.prev = 2, e.next = 5, fo({
                                    url: i
                                });
                            case 5:
                                n = e.sent, a = n && n.body, e.next = 13;
                                break;
                            case 9:
                                return e.prev = 9, e.t0 = e.catch(2), console.error("getFileMeta出错", e.t0), e.abrupt("return", null);
                            case 13:
                                if (o = a.file) {
                                    e.next = 16;
                                    break
                                }
                                return e.abrupt("return", null);
                            case 16:
                                if (!o.name || Object(go.c)(o.name)) {
                                    e.next = 18;
                                    break
                                }
                                return e.abrupt("return", null);
                            case 18:
                                if (s = {
                                        id: o.id,
                                        name: o.name,
                                        link_url: ""
                                    }, o.attrs && o.attrs.link_url) {
                                    e.next = 21;
                                    break
                                }
                                return e.abrupt("return", null);
                            case 21:
                                return s.link_url = o.attrs.link_url, e.abrupt("return", s);
                            case 23:
                            case "end":
                                return e.stop()
                        }
                    }), e, void 0, [
                        [2, 9]
                    ])
                }))), function(e) {
                    return Gn.apply(this, arguments)
                }),
                vo = (zn = hi()(regeneratorRuntime.mark((function e(t) {
                    var i, a;
                    return regeneratorRuntime.wrap((function(e) {
                        for (;;) switch (e.prev = e.next) {
                            case 0:
                                return i = t.link_id, e.next = 3, mo(i);
                            case 3:
                                if (null !== (a = e.sent)) {
                                    e.next = 6;
                                    break
                                }
                                return e.abrupt("return", {
                                    result: 0
                                });
                            case 6:
                                return e.abrupt("return", {
                                    result: 1,
                                    file: a,
                                    linkInfo: t
                                });
                            case 7:
                            case "end":
                                return e.stop()
                        }
                    }), e, void 0)
                }))), function(e) {
                    return zn.apply(this, arguments)
                }),
                bo = i("dd9c");

            function yo(e, t, i, a) {
                if (t.api.isConnected() && !t.api.hasBlocking()) {
                    var n = {
                        mode: i
                    };
                    e.cmdExecutor.sendCommandBlock({
                        name: "switchOfficialMode",
                        param: n
                    }, a)
                }
            }
            var Co = function(e, t, i, a) {
                    if (t.api.isConnected() && !t.api.hasBlocking()) {
                        var n = t.selection.getNormalRange(),
                            o = n.pos,
                            s = n.len,
                            r = Object(kt.__assign)({
                                pos: o,
                                len: s
                            }, i);
                        e.cmdExecutor.sendCommandBlock({
                            name: "officialLayoutOp",
                            param: r
                        }, a)
                    }
                },
                _o = function(e, t, i, a) {
                    if (t.api.isConnected() && !t.api.hasBlocking()) {
                        var n = t.selection.getNormalRange(),
                            o = n.pos,
                            s = n.len,
                            r = i.opType === bo.b.signCorrection ? i : Object(kt.__assign)({
                                pos: o,
                                len: s
                            }, i);
                        e.cmdExecutor.sendCommandBlock({
                            name: "execOfficialTool",
                            param: r
                        }, a)
                    }
                },
                Eo = function(e, t, i) {
                    t.api.isConnected() && !t.api.hasBlocking() && e.cmdExecutor.sendCommandBlock({
                        name: "formatOfficialTemplate",
                        param: {}
                    }, i)
                },
                wo = function(e, t, i) {
                    t.api.isConnected() && !t.api.hasBlocking() && e.cmdExecutor.sendCommandBlock({
                        name: "deleteOfficialVersionInvisibleContent",
                        param: {}
                    }, i)
                };

            function To(e, t, i, a, n) {
                if (t.api.isConnected() && !t.api.hasBlocking()) {
                    var o = Object(kt.__assign)({
                        name: i
                    }, a);
                    e.cmdExecutor.sendCommandBlock({
                        name: "createStyle",
                        param: o
                    }, n)
                }
            }

            function So(e, t, i, a, n) {
                if (t.api.isConnected() && !t.api.hasBlocking()) {
                    var o = Object(kt.__assign)({
                        name: i
                    }, a);
                    e.cmdExecutor.sendCommandBlock({
                        name: "modifyStyle",
                        param: o
                    }, n)
                }
            }

            function Io(e, t, i, a) {
                if (t.api.isConnected() && !t.api.hasBlocking()) {
                    var n = {
                        name: i
                    };
                    e.cmdExecutor.sendCommandBlock({
                        name: "deleteStyle",
                        param: n
                    }, a)
                }
            }
            var Oo = function(e) {
                    function t(e, i) {
                        l()(this, t);
                        var a = h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, i));
                        return a.insertTab = so.h.bind(null, a.app, a, a.data), a.adjustColumn = oo.a.bind(null, a, a.data), a.adjustRow = oo.b.bind(null, a, a.data), a.adjustTable = oo.c.bind(null, a, a.data), a.autoAdjustColumn = oo.e.bind(null, a, a.data), a.autoAdjustTable = oo.f.bind(null, a.app, a, a.data), a.isAllowMergeCells = oo.r.bind(null, a.data), a.isAllowSplitCells = oo.t.bind(null, a.data), a.isAllowRepeatRowHeader = oo.s.bind(null, a.data), a.isAllowAutoAdjustCol = oo.q.bind(null, a.data), a.splitTableCells = oo.H.bind(null, a, a.data), a.mergeTableCells = oo.u.bind(null, a, a.data), a.applyTableStyle = oo.d.bind(null, a, a.data), a.setCellsFillColor = oo.z.bind(null, a, a.data), a.setRepeatRowHeader = oo.B.bind(null, a, a.data), a.setTableCellAlignment = oo.D.bind(null, a, a.data), a.setTableFormatAlignment = oo.F.bind(null, a, a.data), a.setTableCellBorderType = oo.E.bind(null, a, a.data), a.setCellsBorderStyle = oo.y.bind(null, a), a.setRowsHeightOrColsWidth = oo.C.bind(null, a, a.data), a.moveTable = oo.w.bind(null, a, a.data), a.moveTableOfRowOrCol = oo.x.bind(null, a, a.data), a.setTableWrapAroundText = oo.G.bind(null, a, a.data), a.insertContentControl = co.f.bind(null, a, a.data), a.deleteHyperlink = uo.b.bind(null, a, a.data), a.editHyperlink = uo.c.bind(null, a, a.data), a.copyHyperlink = uo.a.bind(null, a), a.locateDocumentField = lo.h.bind(null, a.data), a.switchOfficialMode = yo.bind(null, a, a.data), a.officialLayoutOp = Co.bind(null, a, a.data), a.execOfficialTool = _o.bind(null, a, a.data), a.formatOfficialTemplate = Eo.bind(null, a, a.data), a.removeOfficialField = wo.bind(null, a, a.data), a.createStyle = To.bind(null, a, a.data), a.modifyStyle = So.bind(null, a, a.data), a.deleteStyle = Io.bind(null, a, a.data), a
                    }
                    var i, a;
                    return m()(t, e), u()(t, [{
                        key: "closeLastTransact",
                        value: function() {
                            var e = window.g_rpt.getLastLocalCommand();
                            e && "insertComment" === e.name || g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "closeLastTransact", this).call(this)
                        }
                    }, {
                        key: "setSeparator",
                        value: function(e, t, i, a) {
                            var n = e.pos,
                                o = e.borderType;
                            if (void 0 === n) return !1;
                            var s = this.data.doc.getDataLogic("final").getPapx(n);
                            if (!s) return !1;
                            var r = void 0,
                                l = void 0,
                                c = 0;
                            if (t && (c |= 1), i && (c |= 2), a) {
                                var u = this.getRandomColor(a);
                                l = ao.c.initWithHexColor(u, !1).naked_color, c |= 4
                            }
                            switch (o) {
                                case io.e:
                                    if ((r = s.prop.border_top) && r.styleType && r.style && r.style !== to.l) return t && (r.style = t), i && (r.lineWidth = i), l && (r.color = l), this.paraFormat.setBorders(n, 1, {
                                        border_top: r
                                    }, c, !0), !0;
                                    break;
                                case io.a:
                                    if ((r = s.prop.border_bottom) && r.styleType && r.style && r.style !== to.l) return t && (r.style = t), i && (r.lineWidth = i), l && (r.color = l), this.paraFormat.setBorders(n, 1, {
                                        border_bottom: r
                                    }, c, !0), !0;
                                    break;
                                default:
                                    return !1
                            }
                            return !1
                        }
                    }, {
                        key: "find",
                        value: function() {
                            this.app.api.isConnected() && ve.a.dispatchEvent(ve.a.names.DOC_SHOW_FIND_PANEL)
                        }
                    }, {
                        key: "replace",
                        value: function() {
                            this.app.api.isConnected() && ve.a.dispatchEvent(ve.a.names.DOC_SHOW_REPLACE_PANEL)
                        }
                    }, {
                        key: "openHyperLink",
                        value: function() {
                            ve.a.dispatchEvent(ve.a.hyperLink.ON_LINK_ITEM_CLICK)
                        }
                    }, {
                        key: "toNextPageStart",
                        value: function() {
                            this.insertBreak(Oi.f)
                        }
                    }, {
                        key: "save",
                        value: function() {
                            this.app.isReadOnlyComment() ? window.Toast.success(_i18n("", "Current editing has been successfully saved", "a0l2jv")) : this.app.isReadOnly() ? window.Toast.info(_i18n("", "The document is read-only", "9tc728")) : Si.default.dispatchEvent(Si.default.names.file.ON_SAVE_VERSION, {
                                triggerSave: !0
                            })
                        }
                    }, {
                        key: "getAutoNumFormatOp",
                        value: function() {
                            if (this.selection.selInfo.getListType() === eo.c) {
                                var e = this.selection.getNormalRange(!0).pos,
                                    t = this.data.doc.getDataLogic("final").getPapx(e).prop;
                                if (t.revision && t.revision.paraFormat) return;
                                return this.getAutoNumFormatOpByPos(e, !0)
                            }
                        }
                    }, {
                        key: "getAutoNumFormatOpByPos",
                        value: function(e) {
                            var t = arguments.length > 1 && void 0 !== arguments[1] && arguments[1];
                            if (!t) {
                                var i = this.selection.selInfo.getListType([{
                                    pos: e,
                                    len: 0
                                }]);
                                if (i !== eo.c) return
                            }
                            var a = this.data.autonum.getAutoNumNodeByPos(e);
                            if (a) {
                                var n = a.getRealPrev();
                                if (n && a.index > 0) return Wi.b;
                                var o = a.getPrevOfSpace();
                                if (o) {
                                    if (a.level > o.level) return -1;
                                    var s = a.format,
                                        r = o.format;
                                    if (s.levelCount !== r.levelCount || s.levelFrom !== r.levelFrom) return -1;
                                    for (var l = !0, c = s.levelFrom; c < s.levelFrom + s.levelCount; ++c) {
                                        var u = s.levels[c],
                                            p = r.levels[c];
                                        if (u.startAt !== p.startAt || u.noRestart !== p.noRestart || u.noRestart && u.restartAfterLevel !== p.restartAfterLevel || u.nfc !== p.nfc || u.legal !== p.legal || u.xst !== p.xst || u.charFollow !== p.charFollow || u.jc !== p.jc) {
                                            l = !1;
                                            break
                                        }
                                    }
                                    if (l) return Wi.a
                                }
                                return -1
                            }
                        }
                    }, {
                        key: "insertComment",
                        value: function() {
                            if (Object(ho.i)()) return Object(ho.a)(), !1;
                            this.data.api.isConnected() && !this.app.functionStatus.comment.disabled && ve.a.dispatchEvent(ve.a.comments.OPEN_COMMENTS_DIALOG_BY_BTN)
                        }
                    }, {
                        key: "insertEmojiComment",
                        value: function(e) {
                            if (Object(ho.i)()) return Object(ho.a)(), !1;
                            this.data.api.isConnected() && !this.app.functionStatus.comment.disabled && setTimeout((function() {
                                Object(po.a)().then((function() {
                                    ve.a.dispatchEvent(ve.a.comments.INSERT_EMOJI_COMMENT_BY_BTN, {
                                        emoji_id: e
                                    })
                                })).catch(po.b)
                            }))
                        }
                    }, {
                        key: "getRandomColor",
                        value: function(e) {
                            var t = parseInt(e.substring(1, 3), 16),
                                i = parseInt(e.substring(3, 5), 16),
                                a = parseInt(e.substring(5, 7), 16),
                                n = Math.max(Math.ceil(3 * Math.random()), 1),
                                o = parseInt(5 * Math.random(), 10);
                            switch (n) {
                                case 1:
                                    t = (t += o) > 255 ? t - 2 * o : t;
                                    break;
                                case 2:
                                    i = (i += o) > 255 ? i - 2 * o : i;
                                    break;
                                case 3:
                                    a += o, a = t > 255 ? a - 2 * o : a
                            }
                            return no.a.rgbObjToHexStr({
                                red: t,
                                green: i,
                                blue: a
                            })
                        }
                    }, {
                        key: "insertSeparator",
                        value: function(e, t) {
                            var i = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : "#000000";
                            if (e && t) {
                                var a = this.getRandomColor(i),
                                    n = {
                                        type: 0,
                                        hex: 8
                                    };
                                a && (n = ao.c.initWithHexColor(a, !1).naked_color);
                                var o = this.selection.getNormalRange(),
                                    s = {
                                        pos: o.pos,
                                        len: o.len,
                                        lineStyle: e,
                                        lineWidth: t,
                                        color: n
                                    },
                                    r = {
                                        name: "insertSeparator",
                                        param: s
                                    },
                                    l = this.cmdExecutor.exec(r);
                                if (void 0 !== l && !1 !== l) {
                                    var c = this.data.doc.getLimitedRange(l);
                                    l > c.pos && (l -= 1), this.selection.setPosition(l, null, {
                                        isEditing: !0,
                                        shouldBlur: y.isPad
                                    }), this.selection.onCmdExec()
                                }
                            } else console.log("分割线参数缺了")
                        }
                    }, {
                        key: "sub_script",
                        value: function() {
                            this.font.setSubscript(!this.selection.selInfo.getSubscript())
                        }
                    }, {
                        key: "super_script",
                        value: function() {
                            this.font.setSuperscript(!this.selection.selInfo.getSuperscript())
                        }
                    }, {
                        key: "insertBreak",
                        value: function(e, t) {
                            if (this.data.api.isConnected() && !this.data.api.hasBlocking() && !this.selection.selInfo.info.isSelectionRangeNonEditable) {
                                var i = this.selection.getNormalRange();
                                if (!(i.pos < 0)) {
                                    var a = {
                                        pos: i.pos,
                                        len: i.len,
                                        breaktype: e,
                                        bSendSelectionBack: !0
                                    };
                                    3 === e && this.selection.selContext.isInHeaderFooter && (this.selection.end && this.selection.end.isInFooter ? a.isInFooter = !0 : a.isInHeader = !0);
                                    var n = a.pos;
                                    this.selection.setPosition(n, void 0, {
                                        shouldBlur: y.isPad
                                    }), this.cmdExecutor.sendCommandBlock({
                                        name: "insertBreak",
                                        param: a
                                    }, t) && (this.selection._dispatch("onUILOperationTriggered", n, null, {
                                        isEditing: !0
                                    }), this.selection.onCmdExec())
                                }
                            }
                        }
                    }, {
                        key: "insertEmptyPage",
                        value: function(e, t) {
                            if (this.data.api.isConnected() && !this.data.api.hasBlocking() && !this.selection.selInfo.info.isSelectionRangeNonEditable) {
                                var i = this.selection.getNormalRange();
                                if (!(i.pos < 0)) {
                                    var a = {
                                            pos: i.pos,
                                            len: i.len,
                                            isHorizontalPage: e
                                        },
                                        n = a.pos;
                                    this.selection.setPosition(n, void 0, {
                                        shouldBlur: y.isPad
                                    }), this.cmdExecutor.sendCommandBlock({
                                        name: "insertBlankPage",
                                        param: a
                                    }, t) && (this.selection._dispatch("onUILOperationTriggered", n, null, {
                                        isEditing: !0
                                    }), this.selection.onCmdExec())
                                }
                            }
                        }
                    }, {
                        key: "allowInsertHyperlink",
                        value: function() {
                            var e = this.selection.getActiveAreaNormalRanges();
                            if (e.length > 1) return !1;
                            if (this.selection.activeShape && this.selection.activeShape.wrap_mode && 7 !== this.selection.activeShape.wrap_mode) return !1;
                            for (var t = e[0], i = t.pos, a = t.pos + t.len, n = this.data.doc.fields.getFields({
                                    begin: i,
                                    end: a
                                }), o = 0, s = 0; s < n.length; ++s)
                                if ("HYPERLINK" === n[s]._node.type) {
                                    if (++o > 1) return !1;
                                    if (new Jn.a(this.data, n[s]._node).isKWProtocolAddress()) return !1
                                } var r = this.data.doc.getText(t.pos, t.len);
                            if (r)
                                for (var l = 0; l < r.length; ++l) {
                                    if (r.charCodeAt(l) === ht.j) return !1
                                }
                            return !this.selection.selInfo._crossCell(i, a)
                        }
                    }, {
                        key: "insertHyperlink",
                        value: function(e) {
                            var t = e.textToDisplay,
                                i = e.subAddress;
                            console.log("address", a), console.log("textToDisplay", t);
                            var a = e.address,
                                o = e.screenTip,
                                s = e.target,
                                r = e.refStart,
                                l = e.refEnd,
                                c = e.ranges,
                                u = e.chpx,
                                p = e.titleTextTopOrTitle,
                                h = e.customSubAddress,
                                d = c || this.selection.getActiveAreaNormalRanges(),
                                g = d.length,
                                f = d[0];
                            f.pos > d[g - 1].pos && (f = d[g - 1]), null != h && !1 !== h || (i = void 0 !== i ? Object(uo.f)(this.data, i) : i);
                            var m = t !== _i18n("", "<<Selected content in document>>", "8qlxu9") ? t : Object(Qa.d)(this.data, Nt.c, d),
                                v = 21;
                            v += a ? a.length : 0, v += i ? i.length : 0;
                            var b = this.data.doc.getText(f.pos, f.len);
                            void 0 !== t && t !== b && t !== _i18n("", "<<Selected content in document>>", "8qlxu9") ? v += t.length - f.len : t = void 0;
                            var C = {
                                    pos: f.pos,
                                    len: f.len,
                                    strlen: v,
                                    address: a,
                                    subAddress: i,
                                    screenTip: o,
                                    textToDisplay: t,
                                    _textToDisplay: m,
                                    target: s,
                                    refStart: r,
                                    refEnd: l,
                                    titleTextTopOrTitle: p
                                },
                                _ = n()({}, this.state.ipChpx, u);
                            _ && (C.ipChpx = _);
                            var E = {
                                    name: "insertHyperlink",
                                    param: C
                                },
                                w = C.pos + C.len;
                            this.selection.setPosition(w, void 0, {
                                shouldBlur: y.isPad
                            }), this.cmdExecutor.exec(E) && (this.selection._dispatch("onUILOperationTriggered", w, null, {
                                isEditing: !0
                            }), this.selection.onCmdExec())
                        }
                    }, {
                        key: "insertCustomHyperlink",
                        value: function(e) {
                            var t = e.textToDisplay,
                                i = e.address,
                                a = e.beforeSpaceNum,
                                n = e.afterSpaceNum,
                                o = e.ranges || this.selection.getActiveAreaNormalRanges(),
                                s = o.length,
                                r = o[0];
                            r.pos > o[s - 1].pos && (r = o[s - 1]);
                            var l = {
                                name: "insertCustomHyperlink",
                                param: {
                                    pos: r.pos,
                                    len: r.len,
                                    address: i,
                                    textToDisplay: t,
                                    beforeSpaceNum: a,
                                    afterSpaceNum: n
                                }
                            };
                            if (this.cmdExecutor.exec(l)) return this.selection.onCmdExec(), !0
                        }
                    }, {
                        key: "showPasteToast",
                        value: function() {
                            if (y.isPad) this.uilManager.clipboardHandler.clipboard.showPasteTips();
                            else {
                                var e = y.convertCtrl(_i18n("", "The current browser does not support this action. Please use Ctrl+V to paste.", "5xslvw"));
                                this.workspace.showToast("warn", e)
                            }
                        }
                    }, {
                        key: "insertImage",
                        value: function(e) {
                            var t = e.map((function(e) {
                                return Object(Qn.f)(e)
                            }));
                            Promise.all(t).then((function(t) {
                                t.some((function(e) {
                                    return e === Qn.b.TIFF
                                })) ? window.Notice.warn(_i18n("", "Image pasting failed, please copy the image separately, or use the \"Insert Image\" function", "e39fme"), 8) : ve.a.dispatchEvent(ve.a.shape.ON_IMAGE_UPLOAD_REQUEST, {
                                    file: e
                                })
                            })).catch((function(e) {
                                console.log(e)
                            }))
                        }
                    }, {
                        key: "convertDataURLtoFile",
                        value: function(e, t) {
                            for (var i = atob(e), a = i.length, n = new Uint8Array(a); a--;) n[a] = i.charCodeAt(a);
                            return new Blob([n], {
                                type: t
                            })
                        }
                    }, {
                        key: "focusAfterClickingNotice",
                        value: function() {
                            var e = this,
                                t = document.querySelector(".component-notice-content");
                            t && (t.addEventListener("click", (function() {
                                e.workspace.focusWithoutScroll()
                            })), t = null)
                        }
                    }, {
                        key: "_includeLocalFiles",
                        value: function(e) {
                            var t = e.replace(/[\r\n]/g, ""),
                                i = /<img[^>(src)]*(src="file:\/\/\/.*")?[^(src)]*>/gi.test(t);
                            i && (/<!--\[if gte vml 1\]><v:.*/gi.test(t) && !/<v:imagedata src="file:\/\/\/.*/gi.test(t) && (i = !1));
                            return i
                        }
                    }, {
                        key: "_pastePureTextInClient",
                        value: function() {
                            var e = hi()(regeneratorRuntime.mark((function e() {
                                var t, i;
                                return regeneratorRuntime.wrap((function(e) {
                                    for (;;) switch (e.prev = e.next) {
                                        case 0:
                                            return e.next = 2, this.uilManager.clipboardHandler.getClipboardData();
                                        case 2:
                                            t = e.sent, i = t.text, this.selection.selContext.isInComment() ? this._pastePureTextForComment(i) : this.selection.selContext.isInMath() ? this._pastePureTextForMath(i) : this._pastePureText(i);
                                        case 5:
                                        case "end":
                                            return e.stop()
                                    }
                                }), e, this)
                            })));
                            return function() {
                                return e.apply(this, arguments)
                            }
                        }()
                    }, {
                        key: "_pastePureTextForComment",
                        value: function(e) {
                            var t = Object(ro.b)(Object(sn.g)(e), Nt.b);
                            this.state.reportPaste.cmd = "insertText", this.insertText(t, {
                                cleanCopyData: !0,
                                replace: !0
                            })
                        }
                    }, {
                        key: "_pastePureTextForMath",
                        value: function(e) {
                            window.Toast.info(_i18n("", "Formulas do not support copy, cut, or paste.", "eq8g06"))
                        }
                    }, {
                        key: "_pastePureText",
                        value: function(e) {
                            var t = this;
                            if (!e || e.length <= 0) return !1;
                            var i;
                            return null == (i = function(e) {
                                if (!window.__CONFIG__.wps.enableHyperlink2CloudDoc) return null;
                                var t = function(e) {
                                    var t = e.split("\n");
                                    if (t.length > 2 || t.length <= 0) return null;
                                    var i = null,
                                        a = null;
                                    if (1 === t.length ? i = t[0].trim() : 0 === t[1].trim().indexOf("https") ? (i = t[1].trim(), a = t[0].trim()) : (i = t[0].trim(), a = t[1].trim()), a) {
                                        if (!/^[\[【].*[\]】][ *](.*)/i.test(a)) return null
                                    }
                                    var n = /^https:\/\/[a-zA-Z0-9-.\/]+[lp]\/([a-zA-Z0-9]+)/i;
                                    if (!n.test(i)) return null;
                                    var o = i.match(n);
                                    return o && 2 === o.length && o[1] ? {
                                        link_id: o[1],
                                        link_url: o[0]
                                    } : null
                                }(e);
                                return null === t ? null : t
                            }(e)) ? (this._realPasteText(e), !0) : (vo(i).then((function(i) {
                                0 != i.result && i.file && i.linkInfo ? t._realCloudDocInsert(i) : t._realPasteText(e)
                            })), !0)
                        }
                    }, {
                        key: "_realCloudDocInsert",
                        value: function(e) {
                            var t = e.file,
                                i = e.linkInfo,
                                a = "📄" + Object(go.b)(t.name),
                                n = t.id,
                                o = "" === t.link_url ? i.link_url : t.link_url,
                                s = [{
                                    address: "kw:filelink?fType=" + Object(go.c)(t.name) + "&fid=" + n + "&shareLink=" + o,
                                    textToDisplay: a
                                }],
                                r = this.data.selection.getActiveAreaNormalRanges();
                            this.insertHyperlinks(s, [r[0]], {
                                underlineType: Ui.l,
                                underlineColor: "#000"
                            })
                        }
                    }, {
                        key: "_realPasteText",
                        value: function(e) {
                            if (e && e.length)
                                if (e.length > 2e5) window.Notice.warn(_i18n("", "The content length exceeds the browser limit and cannot be pasted, please copy in batches", "1fy0my")), this.focusAfterClickingNotice();
                                else {
                                    var t = this.filterPureTextForPaste(Object(sn.g)(e)),
                                        i = this.state.pasteParam,
                                        a = !window.__CONFIG__.wps.isOnlyPasteAsText && i;
                                    if (a) {
                                        i.string = t;
                                        var n = this.selection.getNormalRange();
                                        i.pos = n.pos, i.len = n.len
                                    }
                                    this.state.reportPaste.cmd = "insertText", this.insertText(t, {
                                        cleanCopyData: !0,
                                        replace: !0
                                    }), a && Si.default.dispatchEvent(Si.default.names.edit.COPY_PASTE_SUCCESS, {
                                        range: {
                                            pos: i.pos,
                                            len: t.length
                                        }
                                    })
                                }
                        }
                    }, {
                        key: "_pasteFromCurrentDoc",
                        value: function(e, t) {
                            var i = this.data.api.isConnected(),
                                a = e.text,
                                n = this.uilManager.clipboardHandler.state,
                                o = n.clientCopySuccess,
                                s = n.serverCopySuccess,
                                r = n.serverCore,
                                l = n.serverHtml,
                                c = n.id,
                                u = n.text,
                                p = t.clipboardInfo && t.clipboardInfo.id && t.clipboardInfo.id === c && i,
                                h = this.uilManager.clipboardHandler.clipboard.type;
                            if (!p && i && "async" === h && u && (p = !o && a === u), p) {
                                var d = {};
                                s && (d.serverCore = r, d.internal = !0), d.serverCore || (d.serverHtml = l, d.string = a, d.noPara = !this.hasPara(l, a)), s || d.serverHtml || this.addClipboardIdForPaste(d, e, t.clipboardInfo), console.log("文档内粘贴，以内部数据格式。");
                                var g = t.isSmart,
                                    f = t.smartType;
                                return this.serverPaste(d, g, f), !0
                            }
                            return t.isConnected = i, t.text = a, this.uilManager.clipboardHandler.onPasteOtherContent(), !1
                        }
                    }, {
                        key: "_pasteFromOtherDoc",
                        value: function(e, t) {
                            var i = t.isConnected,
                                a = t.clipboardInfo,
                                n = t.isSmart,
                                o = t.smartType;
                            if (a && a.id && i) {
                                var s = {},
                                    r = e.text;
                                return r && r.length && (s.string = r), this.addClipboardIdForPaste(s, e, a), console.log("跨文档粘贴，文字间以内部数据格式，表格到文字，点了“粘贴到外部”按钮以html格式，否则以纯文本", s.extHtml), this.serverPaste(s, n, o), !0
                            }
                            return !1
                        }
                    }, {
                        key: "_pasteFromHTML",
                        value: function(e, t) {
                            var i = t.isConnected,
                                a = t.isSmart,
                                n = t.smartType,
                                o = e.html,
                                s = !1,
                                r = !1;
                            if (o && "string" == typeof o && o.length > 0 && i) {
                                console.log("pasteHtml:", o);
                                var l = t.text;
                                if (l && l.length > 2e5) return window.Notice.warn(_i18n("", "The content length exceeds the browser limit and cannot be pasted, please copy in batches", "1fy0my")), this.focusAfterClickingNotice(), !0;
                                if (s = !this.hasPara(o, l), r = this._includeLocalFiles(o), l && l.length > 0) return console.log("html粘贴"), this.serverPaste({
                                    html: o,
                                    noPara: s,
                                    string: l
                                }, a, n), !0
                            }
                            return t.html = o, t.noPara = s, t.isIncludeLocalFiles = r, !1
                        }
                    }, {
                        key: "_pasteFromText",
                        value: function(e, t) {
                            var i = t.text,
                                a = t.html,
                                n = t.isIncludeLocalFiles,
                                o = t.noPara,
                                s = t.isConnected,
                                r = !1,
                                l = e.image;
                            return l && (/[^.]*\.(png|jpg|jpeg|bmp|gif)+/.test(i) || "[图片]" === i) && (r = !0), !i && l && (r = !0), r ? (this.state.reportPaste.cmd = "insertPicture", this.insertImage(l), !0) : !(a && "string" == typeof a && a.length > 0 && s) || n && l ? (this.state.pasteParam = {
                                html: a,
                                noPara: o,
                                woUserID: this.app.userTagId,
                                allowSmartPaste: !!i
                            }, this._pastePureText(i)) : (console.log("html粘贴"), this.serverPaste({
                                html: a,
                                noPara: o,
                                string: i
                            }), !0)
                        }
                    }, {
                        key: "_pasteFromCurrentDocInIE",
                        value: function(e, t) {
                            var i = this.uilManager.clipboardHandler.state,
                                a = i.clientCopySuccess,
                                n = i.serverCopySuccess,
                                o = i.serverCore,
                                s = i.serverHtml,
                                r = i.text,
                                l = e.text;
                            if (!a && r && l === r && this.data.api.isConnected()) {
                                var c = {};
                                return n && (c.serverCore = o, c.internal = !0), c.serverCore || (c.serverHtml = s, c.string = r), this.serverPaste(c), !0
                            }
                            return t.text = l, !1
                        }
                    }, {
                        key: "_pasteFromTextInIE",
                        value: function(e, t) {
                            var i = t.text;
                            if ("[图片]" !== i && i) this._pastePureText(i);
                            else {
                                var a = e.image;
                                a ? (this.state.reportPaste.cmd = "insertPicture", this.insertImage(a)) : this._pastePureText(i)
                            }
                            return !0
                        }
                    }, {
                        key: "_pasteFromTextForComment",
                        value: function(e, t) {
                            var i = t.event.textInClipboard;
                            return this._pastePureTextForComment(i), !0
                        }
                    }, {
                        key: "_pasteFromTextForMath",
                        value: function(e, t) {
                            var i = t.event.textInClipboard;
                            return this._pastePureTextForMath(i), !0
                        }
                    }, {
                        key: "_isSupportCloudClipboard",
                        value: function() {
                            var e = hi()(regeneratorRuntime.mark((function e(t) {
                                var i;
                                return regeneratorRuntime.wrap((function(e) {
                                    for (;;) switch (e.prev = e.next) {
                                        case 0:
                                            if (i = t.info) {
                                                e.next = 3;
                                                break
                                            }
                                            return e.abrupt("return", !1);
                                        case 3:
                                            return e.abrupt("return", ["et", "webwpp", "wps", "db"].indexOf(i.from) >= 0);
                                        case 4:
                                        case "end":
                                            return e.stop()
                                    }
                                }), e, this)
                            })));
                            return function(t) {
                                return e.apply(this, arguments)
                            }
                        }()
                    }, {
                        key: "_pasteWithSystemClipboard",
                        value: (a = hi()(regeneratorRuntime.mark((function e(t, i, a) {
                            var n, o, s, r, l, c, u, p, h = this;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.next = 2, this.uilManager.clipboardHandler.getClipboardData(t);
                                    case 2:
                                        if (n = e.sent) {
                                            e.next = 5;
                                            break
                                        }
                                        return e.abrupt("return", !1);
                                    case 5:
                                        if (y.isMobile || t || y.isPCWpsClient()) {
                                            e.next = 21;
                                            break
                                        }
                                        if (o = n.callstatus, s = !n.html && !n.text && !n.image, r = "ok" === o, l = this.app.copyControl(), !r || !s || l && (!l || n.id)) {
                                            e.next = 12;
                                            break
                                        }
                                        return e.abrupt("return", !1);
                                    case 12:
                                        if (e.t0 = s, !e.t0) {
                                            e.next = 17;
                                            break
                                        }
                                        return e.next = 16, this._isSupportCloudClipboard(n);
                                    case 16:
                                        e.t0 = !e.sent;
                                    case 17:
                                        if (!e.t0) {
                                            e.next = 21;
                                            break
                                        }
                                        return this.showPasteToast(), window.collection("copypaste", "value", "right_menu_paste_fail"), e.abrupt("return", !0);
                                    case 21:
                                        return c = [], (u = {
                                            event: t,
                                            isSmart: i,
                                            smartType: a
                                        }).clipboardInfo = n.info, c = this.selection.selContext.isInComment() ? [this._pasteFromTextForComment] : this.selection.selContext.isInMath() ? [this._pasteFromTextForMath] : y.isIE ? [this._pasteFromCurrentDocInIE, this._pasteFromTextInIE] : [this._pasteFromCurrentDoc, this._pasteFromOtherDoc, this._pasteFromHTML, this._pasteFromText], p = void 0, c.some((function(e) {
                                            return p = e.call(h, n, u)
                                        })), e.abrupt("return", p);
                                    case 28:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e, t, i) {
                            return a.apply(this, arguments)
                        })
                    }, {
                        key: "paste",
                        value: (i = hi()(regeneratorRuntime.mark((function e(t, i, a) {
                            var n, o;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (this.isAllowInsert()) {
                                            e.next = 2;
                                            break
                                        }
                                        return e.abrupt("return");
                                    case 2:
                                        if (!this.isDeleteCrossNotesBody()) {
                                            e.next = 5;
                                            break
                                        }
                                        return t.preventDefault(), e.abrupt("return");
                                    case 5:
                                        if (this.state.reportPaste = {
                                                begin: Date.now(),
                                                cmd: "paste"
                                            }, this.app.canCopy()) {
                                            e.next = 10;
                                            break
                                        }
                                        if (!y.isPCWpsClient()) {
                                            e.next = 10;
                                            break
                                        }
                                        return this._pastePureTextInClient(), e.abrupt("return");
                                    case 10:
                                        if (t && t.preventDefault(), !window.__CONFIG__.wps.isOnlyPasteAsText) {
                                            e.next = 21;
                                            break
                                        }
                                        return e.next = 14, this.uilManager.clipboardHandler.getClipboardData(t);
                                    case 14:
                                        if (n = e.sent) {
                                            e.next = 17;
                                            break
                                        }
                                        return e.abrupt("return", !1);
                                    case 17:
                                        return this.state.pasteParam = {}, o = n.text, this._pastePureText(o), e.abrupt("return");
                                    case 21:
                                        return e.next = 23, this._pasteWithSystemClipboard(t, i, a);
                                    case 23:
                                        return e.abrupt("return", e.sent);
                                    case 24:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e, t, a) {
                            return i.apply(this, arguments)
                        })
                    }, {
                        key: "_isMixTitleStyle",
                        value: function() {
                            var e = this.data.doc.getDataLogic("prime"),
                                t = this.selection,
                                i = t.begin,
                                a = t.end,
                                n = i.position > a.position ? a.position : i.position,
                                o = e.getPapx(n);
                            return e.collectChpxs(o.pos, o.len).some((function(e) {
                                return e.prop && e.prop.basestyle && e.prop.basestyle.id
                            }))
                        }
                    }, {
                        key: "_getTitleStyle",
                        value: function() {
                            var e = this.selection.selInfo.getStyle();
                            if (void 0 === e) {
                                var t = this.data.doc.getDataLogic("prime"),
                                    i = this.selection,
                                    a = i.begin,
                                    n = i.end,
                                    o = a.position > n.position ? n.position : a.position,
                                    s = t.getPapx(o);
                                s && s.prop && s.prop.basestyle && (e = s.prop.basestyle.id)
                            }
                            return e
                        }
                    }, {
                        key: "handlerTitleStyle",
                        value: function(e) {
                            if (!this.selection.selInfo.info.isPapxNonEditable && void 0 === this.selection.begin.isInFooter) {
                                var t = "increase" === e,
                                    i = t ? 1 : 2;
                                if (!this._isMixTitleStyle()) {
                                    var a = this._getTitleStyle();
                                    if (0 === a) {
                                        var n = this.data.doc.getDataLogic("prime"),
                                            o = this.selection.begin.position,
                                            s = n.getPapx(o);
                                        if (s.pos > 0) {
                                            for (var r = n.getPapx(s.pos, R.b.Exclude); r && r.prop && r.prop.basestyle && 0 === r.prop.basestyle.id;) r = n.getPapx(r.pos, R.b.Exclude);
                                            if (r && r.prop && r.prop.basestyle) {
                                                var l = r.prop.basestyle.id,
                                                    c = 0 !== l;
                                                t ? c && l && (i = l) : c && (i = l + 1)
                                            }
                                        }
                                    } else t ? a > 1 && (i = a - 1) : i = a + 1
                                }
                                this.setStyle(i)
                            }
                        }
                    }, {
                        key: "increaseTitleStyle",
                        value: function() {
                            this.handlerTitleStyle("increase")
                        }
                    }, {
                        key: "decreaseTitleStyle",
                        value: function() {
                            this.handlerTitleStyle("decrease")
                        }
                    }, {
                        key: "setPageOrientation",
                        value: function(e, t) {
                            if (!this.data.api.isConnected() || this.data.api.hasBlocking()) return !1;
                            var i = this.selection.getNormalRange(!0),
                                a = {
                                    pos: i.pos,
                                    len: i.len,
                                    opType: Wi.cb,
                                    value: e,
                                    broadcast: !0
                                };
                            return this.cmdExecutor.sendCommandBlock({
                                name: "formatOp",
                                param: a
                            }, t) ? (this.selection.onCmdExec(), !0) : void 0
                        }
                    }, {
                        key: "setSymbolChar",
                        value: function(e, t) {
                            if (!this.data.api.isConnected() || this.data.api.hasBlocking()) return !1;
                            if (e <= 0) return !1;
                            var i = {
                                pos: t.pos,
                                len: t.len,
                                opType: Wi.fb,
                                value: e,
                                broadcast: !0
                            };
                            return this.cmdExecutor.sendCommandBlock({
                                name: "formatOp",
                                param: i
                            }) ? (this.selection.onCmdExec(), !0) : void 0
                        }
                    }, {
                        key: "setLineNumbering",
                        value: function(e) {
                            if (!this.data.api.isConnected() || this.data.api.hasBlocking()) return !1;
                            var t = void 0,
                                i = void 0;
                            if (window.APP.isWebMode()) t = 0, i = this.data.doc.getBodyRange(0).end;
                            else {
                                var a = this.selection.getNormalRange(!0);
                                t = a.pos, i = a.len
                            }
                            var n = {
                                pos: t,
                                len: i,
                                opType: Wi.ab,
                                broadcast: !0
                            };
                            return e && (n.value = e), this.cmdExecutor.sendCommandBlock({
                                name: "formatOp",
                                param: n
                            }) ? (this.selection.onCmdExec(), !0) : void 0
                        }
                    }, {
                        key: "changeAutoNum",
                        value: function(e) {
                            if (!this.data.api.isConnected() || this.data.api.hasBlocking()) return !1;
                            var t = this.selection.getNormalRange(!0),
                                i = {
                                    opType: e,
                                    pos: t.pos,
                                    len: t.len
                                };
                            return this.cmdExecutor.sendCommandBlock({
                                name: "formatOp",
                                param: i
                            }), !0
                        }
                    }, {
                        key: "replaceControlContent",
                        value: function(e) {
                            this.data.api.isConnected() && !this.data.api.hasBlocking() && this.cmdExecutor.sendCommandBlock({
                                name: "replaceControlContent",
                                param: e
                            })
                        }
                    }, {
                        key: "enterCurrentHeaderFooter",
                        value: function() {
                            var e = this,
                                t = !(arguments.length > 0 && void 0 !== arguments[0]) || arguments[0];
                            if (!this.selection.end || this.app.isReadOnly() || this.app.formatContentController.isInFormProtectMode || this.app.isOfflineEditMode) return Promise.reject("promise reject: enterCurrentHeaderFooter: disable");
                            var i = this.selection.end.pos;
                            if (!i || void 0 === i.layoutIndex || i.layoutIndex < 0 || i.layoutIndex >= this.data.typoinfo.pageCount) return Promise.reject("promise reject: enterCurrentHeaderFooter: no pos");
                            var a = this.data.typoinfo.layout_pages[i.layoutIndex];
                            return a ? (this.selection.selContext.setHeaderfooterLayoutIndex(i.layoutIndex), new Promise((function(n, o) {
                                if (void 0 === a.header || void 0 === a.footer) {
                                    if (!e.data.api.isConnected() || e.data.api.hasBlocking()) return null;
                                    var s = {
                                        pos: e.selection.end.position,
                                        len: 0,
                                        strlen: 0,
                                        bSendSelectionBack: !0
                                    };
                                    e.cmdExecutor.sendCommandBlock({
                                        name: "insertHeaderFooter",
                                        param: s
                                    }, (function(e) {
                                        e.success ? n({
                                            pageIndex: i.layoutIndex,
                                            isInsert: !0
                                        }) : o("promise reject: enterCurrentHeaderFooter: command block error")
                                    }))
                                } else {
                                    var r = t ? a.header.range.pos : a.footer.range.pos;
                                    e.selection.setPosition(r, r, {
                                        isSend: !0,
                                        preventFocus: y.isPad
                                    }), n({
                                        pageIndex: i.layoutIndex,
                                        isInsert: !1
                                    })
                                }
                            }))) : Promise.reject("promise reject: enterCurrentHeaderFooter: no layout")
                        }
                    }, {
                        key: "enterCurrentHeader",
                        value: function() {
                            return this.enterCurrentHeaderFooter(!0)
                        }
                    }, {
                        key: "enterCurrentFooter",
                        value: function() {
                            return this.enterCurrentHeaderFooter(!1)
                        }
                    }, {
                        key: "leaveCurrentHeaderFooter",
                        value: function(e) {
                            var t = this.selection.end;
                            if (!t) return !1;
                            var i = t.pos;
                            if (!i || void 0 === i.layoutIndex || i.layoutIndex < 0 || i.layoutIndex >= this.data.typoinfo.pageCount) return !1;
                            var a = this.data.typoinfo.layout_pages[i.layoutIndex];
                            if (!a) return !1;
                            if (!a.range) return console.error("layout.range is undefined"), !1;
                            var n = 0;
                            if (null == e) {
                                var o = a.range.pos,
                                    s = a.range.len;
                                n = o, i.isInFooter && (n = o + s - 1)
                            } else n = e;
                            this.selection.setPosition(n, n, {
                                isSend: !0,
                                shouldBlur: y.isPad
                            }), this.workspace.switchIndicatorState(!0);
                            var r = {
                                name: "exitHeaderFooter",
                                param: {
                                    pos: i.position,
                                    len: 0
                                }
                            };
                            this.app.isOfflineEditMode || this.cmdExecutor.sendCommandBlock(r)
                        }
                    }, {
                        key: "resetCopiedFormat",
                        value: function() {
                            this.state.copiedFormat = !1
                        }
                    }, {
                        key: "clearFormatting",
                        value: function() {
                            var e = this.selection.getNormalRange(),
                                t = {
                                    name: "formatOp",
                                    param: {
                                        pos: e.pos,
                                        len: e.len,
                                        opType: Wi.n,
                                        rgs: this.selection.getNormalRanges()
                                    }
                                };
                            this.cmdExecutor.exec(t) && (this.selection._dispatch("onUILOperationTriggered", e.pos, e.pos + e.len, {
                                isEditing: !0
                            }), this.selection.onCmdExec())
                        }
                    }, {
                        key: "insertWatermark",
                        value: function(e, t) {
                            if (!this.data.api.isConnected() || this.data.api.hasBlocking()) return !1;
                            var i = this.selection.getNormalRange(),
                                a = {
                                    pos: i.pos,
                                    len: i.len
                                };
                            return void 0 !== e.applyTo && (a.applyTo = e.applyTo), void 0 !== e.name && (a.name = e.name), void 0 !== e.templateIndex ? a.templateIndex = e.templateIndex : (a.textWatermark = e.textWatermark, a.pictureWatermark = e.pictureWatermark), this.cmdExecutor.sendCommandBlock({
                                name: "insertWatermark",
                                param: a
                            }, t), !0
                        }
                    }, {
                        key: "deleteWatermark",
                        value: function(e, t) {
                            if (!this.data.api.isConnected() || this.data.api.hasBlocking()) return !1;
                            var i = {};
                            if (void 0 !== e && (void 0 !== e.type && (i.type = e.type), void 0 !== e.applyTo && (i.applyTo = e.applyTo, 0 === i.applyTo))) {
                                var a = this.selection.getNormalRange();
                                i.pos = a.pos, i.len = a.len
                            }
                            return this.cmdExecutor.sendCommandBlock({
                                name: "deleteWatermark",
                                param: i
                            }, t), !0
                        }
                    }, {
                        key: "modifyWaterMark",
                        value: function(e, t) {
                            if (!this.data.api.isConnected() || this.data.api.hasBlocking()) return !1;
                            var i = Object.assign({}, e);
                            if (0 === i.applyTo) {
                                var a = this.selection.getNormalRange();
                                i.pos = a.pos, i.len = a.len
                            }
                            this.cmdExecutor.sendCommandBlock({
                                name: "doWaterMarkOp",
                                param: i
                            }, (function(e) {
                                window.APP.workspace.refreshForcedly(), "function" == typeof t && t(e)
                            }))
                        }
                    }, {
                        key: "canApplyDatetime",
                        value: function() {
                            var e = this,
                                t = this.selection.getNormalRange(),
                                i = this.selection.selInfo.getSelectionInfo(),
                                a = i.ctrls;
                            return Array.isArray(a) ? a.every((function(i) {
                                return !(i.isDate && !e.selection.selInfo._isHitBeforeCtrl(t.pos, t.len, i))
                            })) : !!!this.selection.selInfo.getHyperlink() && (!i.inTable || !(i.tableSelected || i.wholeCellSelected || i.rowSelected || i.columnSelected))
                        }
                    }, {
                        key: "applyDatetime",
                        value: function(e, t) {
                            if (!this.data.api.isConnected() || this.data.api.hasBlocking()) return !1;
                            var i = void 0 !== e.rg ? e.rg : this.selection.getNormalRange(),
                                a = {
                                    pos: i.pos,
                                    len: i.len,
                                    displayText: e.displayText,
                                    displayFormat: e.displayFormat,
                                    strlen: e.displayFormat.length,
                                    bSendSelectionBack: !0
                                };
                            void 0 !== e.isModify && (a.isModify = e.isModify), void 0 !== e.isModifyFormat && (a.isModifyFormat = e.isModifyFormat), void 0 !== e.year && (a.year = e.year), void 0 !== e.month && (a.month = e.month), void 0 !== e.day && (a.day = e.day), void 0 !== e.hours && (a.hours = e.hours), void 0 !== e.minutes && (a.minutes = e.minutes), void 0 !== e.seconds && (a.seconds = e.seconds), void 0 !== e.lunarCalendar && (a.lunarCalendar = e.lunarCalendar, a.strlen += e.lunarCalendar.length);
                            var n = this.selection.selContext.ipChpx;
                            return n && (a.ipChpx = n), a.woUserID = this.app.userTagId, this.cmdExecutor.sendCommandBlock({
                                name: "insertDatetime",
                                param: a
                            }, t) ? (this.selection.onCmdExec(), !0) : void 0
                        }
                    }, {
                        key: "insertCatalog",
                        value: function(e) {
                            if (!this.data.api.isConnected() || this.data.api.hasBlocking()) return !1;
                            var t = this.selection.getNormalRange(),
                                i = t.pos,
                                a = t.len,
                                n = this.data.doc.contentControls.collect(t.pos, t.len) || [];
                            if (n.length > 0) {
                                var o = n[0],
                                    s = n[n.length - 1];
                                s.isRepeatSec || s.isRichText || s.isPureText || (i = o.end, a = 0)
                            }
                            var r = {
                                pos: i,
                                len: a,
                                replaceContent: !1,
                                title: _i18n("", "Table of Contents", "ag208e")
                            };
                            return this.cmdExecutor.exec({
                                name: "insertTableOfContents",
                                param: r,
                                cb: e.cb
                            }) ? (this.selection.onCmdExec(), !0) : void 0
                        }
                    }, {
                        key: "removeCatalog",
                        value: function(e) {
                            if (!this.data.api.isConnected() || this.data.api.hasBlocking()) return !1;
                            var t = {
                                pos: e.pos,
                                len: e.len
                            };
                            return this.cmdExecutor.exec({
                                name: "removeTableOfContents",
                                param: t,
                                cb: e.cb
                            }) ? (this.selection.onCmdExec(), !0) : void 0
                        }
                    }, {
                        key: "updateCatalog",
                        value: function(e) {
                            if (!this.data.api.isConnected() || this.data.api.hasBlocking()) return !1;
                            var t = {
                                pos: e.pos,
                                len: e.len,
                                updateType: e.updateType,
                                title: _i18n("", "Table of Contents", "ag208e")
                            };
                            return this.cmdExecutor.exec({
                                name: "updateTableOfContents",
                                param: t,
                                cb: e.cb
                            }) ? (this.selection.onCmdExec(), !0) : void 0
                        }
                    }, {
                        key: "setCatalog",
                        value: function(e) {
                            if (!this.data.api.isConnected() || this.data.api.hasBlocking()) return !1;
                            var t = {
                                pos: e.pos,
                                len: e.len,
                                showLevel: e.showLevel,
                                showPageNum: e.showPageNum,
                                leader: e.leader
                            };
                            return this.cmdExecutor.exec({
                                name: "modifyTableOfContents",
                                param: t,
                                cb: e.cb
                            }) ? (this.selection.onCmdExec(), !0) : void 0
                        }
                    }, {
                        key: "setSectionMargins",
                        value: function(e) {
                            var t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : 0,
                                i = this.selection.selInfo.getMaxMargin();
                            if (e.left > i.l.val || e.right > i.r.val) return -1;
                            if (e.top > i.t.val || e.bottom > i.b.val) return -2;
                            if (!this.data.api.isConnected() || this.data.api.hasBlocking()) return this.selection.selContext.backupMargins = e, 1;
                            var a = this.selection.getNormalRange();
                            if (this.selection.selContext.isInHeaderFooter) {
                                var n = this.selection.begin.pos.line.viewPage.section;
                                a = {
                                    pos: n.pos,
                                    len: 0
                                }
                            }
                            var o = {
                                pos: a.pos,
                                len: a.len,
                                opType: Wi.bb,
                                unit: e.unit,
                                left: e.left,
                                right: e.right,
                                top: e.top,
                                bottom: e.bottom,
                                broadcast: !0,
                                scope: t
                            };
                            return this.cmdExecutor.sendCommandBlock({
                                name: "formatOp",
                                param: o
                            }, e.cb) ? (this.selection.onCmdExec(), 1) : void 0
                        }
                    }, {
                        key: "setHeaderFooterMargins",
                        value: function(e) {
                            var t = this.selection.getNormalRange(!0);
                            this.selection.selContext.isInHeaderFooter && (t = {
                                pos: this.selection.begin.pos.line.viewPage.section.pos,
                                len: 0
                            });
                            var i = {
                                pos: t.pos,
                                len: t.len,
                                opType: Wi.Z,
                                unit: e.unit,
                                scope: 0
                            };
                            void 0 !== e.header && (i.header = e.header, i.isInHeader = !0), void 0 !== e.footer && (i.footer = e.footer, i.isInFooter = !0), this.cmdExecutor.sendCommandBlock({
                                name: "formatOp",
                                param: i
                            }) && this.selection.onCmdExec()
                        }
                    }, {
                        key: "setPageSize",
                        value: function(e, t) {
                            if (this.data.api.isConnected() && !this.data.api.hasBlocking()) {
                                var i = this.selection.getNormalRange(!0),
                                    a = {
                                        pos: i.pos,
                                        len: i.len,
                                        opType: Wi.db,
                                        unit: e.unit,
                                        height: e.height,
                                        width: e.width,
                                        scope: e.scope,
                                        broadcast: !0,
                                        isCustomSize: e.isCustomSize
                                    };
                                this.cmdExecutor.sendCommandBlock({
                                    name: "formatOp",
                                    param: a
                                }, t) && this.selection.onCmdExec()
                            }
                        }
                    }, {
                        key: "setColumns",
                        value: function(e) {
                            if (this.data.api.isConnected() && !this.data.api.hasBlocking()) {
                                var t = this.selection.getNormalRange(),
                                    i = n()({
                                        pos: t.pos,
                                        len: t.len,
                                        opType: Wi.Y
                                    }, e, {
                                        broadcast: !0
                                    });
                                return this.cmdExecutor.sendCommandBlock({
                                    name: "formatOp",
                                    param: i
                                }) ? (this.selection.onCmdExec(), !0) : void 0
                            }
                        }
                    }, {
                        key: "setStyle",
                        value: function(e, t) {
                            var i = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : "";
                            if (!this.selection.selInfo.info.isPapxNonEditable) {
                                Object(Pi.m)({
                                    skipDetach: !0
                                });
                                var a = e === $n.p,
                                    n = this.selection.getNormalRange(!a),
                                    o = this.data.doc.getDataLogic("final"),
                                    s = o.getChar(n.pos),
                                    r = o.getChar(n.pos + n.len);
                                if (s.charCodeAt(0) === ht.q && r.charCodeAt(0) !== ht.r && (n.pos++, n.len--), !a || 0 !== n.len) {
                                    if (e < 9) {
                                        var l = this.data.doc.stylesheet.findStyle(e);
                                        l && "apply" in l && (l.apply = !0)
                                    }
                                    var c = {
                                        testParam: 1,
                                        pos: n.pos,
                                        len: n.len,
                                        opType: Wi.eb,
                                        value: e,
                                        isExpendPara: !a,
                                        rgs: this.selection.getNormalRanges(!a)
                                    };
                                    e >= $n.o && e <= $n.k ? c.keepProps = !0 : e === $n.s && (c.value = i), t && (c.isCancel = !0);
                                    var u = {
                                        name: "formatOp",
                                        param: c
                                    };
                                    if (this.cmdExecutor.exec(u)) {
                                        var p = this.selection.getNormalRange(),
                                            h = p.pos,
                                            d = p.len;
                                        this.selection._dispatch("onUILOperationTriggered", h, h + d, {
                                            isEditing: !0
                                        }), this.selection.onCmdExec()
                                    }
                                }
                            }
                        }
                    }, {
                        key: "gainLinkName",
                        value: function(e, t, i) {
                            if (this.data.api.isConnected() && !this.data.api.hasBlocking()) {
                                var a = t;
                                if (a > 0) {
                                    var n = this.data.doc.getDataLogic("final").getPapx(e + a - 1);
                                    if (e + a === n.pos + n.len && n.prop.getPropVal("para_type") === di.b) --a;
                                    else {
                                        var o = this.data.doc.getSubDocType(e);
                                        if (o === N.Comment) {
                                            var s = this.data.doc.comments.getCommentByBookmarkPos(e);
                                            if (s) {
                                                var r = s.body;
                                                e + a === r.pos + r.len && --a
                                            }
                                        } else {
                                            var l = this.data.doc.getSubDocRange(o);
                                            e + a === l.pos + l.len && --a
                                        }
                                    }
                                }
                                if (a > 0) {
                                    var c = this.data.doc.getText(e, a);
                                    if (c)
                                        for (var u = c.length - 1; u >= 0; --u) {
                                            if (c.charCodeAt(u) !== ht.b) break;
                                            --a
                                        }
                                }
                                var p = this.data.doc.bookmarks.rangeClass.findNodeEqualRange(e, e + a);
                                if (p) i && i(p.name);
                                else {
                                    for (var h = "_link" + Math.random().toString(36).substr(2), d = 0, g = this.data.doc.bookmarks.map; g[h];) ++d, h = h + "_" + d;
                                    var f = {
                                        name: "insertBookmark",
                                        param: {
                                            pos: e,
                                            len: a,
                                            name: h
                                        }
                                    };
                                    this.cmdExecutor.exec(f) && this.data.api.save((function() {
                                        i && i(h)
                                    }))
                                }
                            }
                        }
                    }, {
                        key: "commitAndInsertNewTempComment",
                        value: function() {
                            ve.a.dispatchEvent(ve.a.comments.COMMIT_AND_INSERT_NEW_COMMENT)
                        }
                    }]), t
                }(qn.a),
                Po = i("1474"),
                ko = i("1254");

            function Ao(e, t, i, a) {
                var n = {
                        pos: -1,
                        horPos: 0,
                        relHorPos: oi.b,
                        verPos: 0,
                        relVerPos: si.g,
                        anchorLine: null
                    },
                    o = a.limitInSubdocType,
                    s = a.textFrame,
                    r = a.begin,
                    l = (a.end, {
                        limitInSubdocType: o,
                        doNotHitTextFrame: void 0
                    });
                l.doNotHitTextFrame = !0;
                var c = b.a.hit(e, Object.assign({}, t), i, l);
                if (c && c.line) {
                    var u = function(e, t) {
                        var i = t.doc.datalogics.final,
                            a = e;
                        for (; a && a.layoutType != ko.c.TextLine;) a = a.parent;
                        if (!a) return null;
                        if (a.isInTable)
                            for (; a && a.parent && a.parent.layoutType === ko.c.CellPage;) a = a.parent.parent.parent;
                        var n = a.range.pos;
                        if (i.getPapx(n).pos === n) return a;
                        for (var o = Object(K.b)(a), s = o.lines, r = s.indexOf(a), l = r - 1; l >= 0; --l) {
                            var c = (p = s[l]).range.pos;
                            if (i.getPapx(c).pos === c) return p
                        }
                        var u = s.length;
                        for (l = r + 1; l < u; ++l) {
                            var p;
                            c = (p = s[l]).range.pos;
                            if (i.getPapx(c).pos === c) return p
                        }
                        if (o.layoutType === ko.c.MainPage) {
                            var h = o.parent.mainpages;
                            if (h.length > 1) {
                                for (var d = h.indexOf(o), g = d - 1; g >= 0; --g) {
                                    var f = h[g];
                                    if (m = No(f, i, !1)) return m
                                }
                                for (u = h.length, g = d + 1; g < u; ++g) {
                                    var m;
                                    f = h[g];
                                    if (m = No(f, i, !0)) return m
                                }
                            }
                        }
                        return null
                    }(c.line, e);
                    u ? (n.pos = u.range.pos, n.anchorLine = u, o === N.MainText && function(e, t, i, a) {
                        if (e.range.pos > i) return !1;
                        if (t && t.vertAnchor !== si.g) return !1;
                        var n = Object(K.b)(e);
                        if (n && n.textflow && n.textflow.isTransposeCoor) return !1;
                        if (n.viewPage.mainpages.length > 1) return !1;
                        return !0
                    }(u, s, r) ? function(e, t, i) {
                        var a = Object(K.b)(i),
                            n = S.a.getPosition2view(a),
                            o = i.viewPage.outer_rect;
                        e.relHorPos = oi.b, e.relVerPos = si.g;
                        var s = 0,
                            r = a.lines,
                            l = r.indexOf(i);
                        if (l > 0) {
                            var c = r[l - 1];
                            s = c.rect.bottom + (c.after_space || 0)
                        }
                        e.horPos = Math.round(Object(M.f)(t.x - n.x - o.left)), e.verPos = Math.round(Object(M.f)(t.y - n.y - s - o.top))
                    }(n, t, u) : Ro(n, t, u.viewPage)) : (n.pos = c.position, Ro(n, t, c.line.viewPage))
                }
                return n
            }

            function No(e, t, i) {
                var a = e.lines;
                if (i)
                    for (var n = 0, o = a.length; n < o; ++n) {
                        var s = (r = a[n]).range.pos;
                        if (t.getPapx(s).pos === s) return r
                    } else
                        for (n = a.length - 1; n >= 0; --n) {
                            var r;
                            s = (r = a[n]).range.pos;
                            if (t.getPapx(s).pos === s) return r
                        }
                return null
            }

            function Ro(e, t, i) {
                e.relHorPos = oi.g, e.relVerPos = si.f;
                var a = i.outer_rect,
                    n = a.left,
                    o = a.top;
                e.horPos = Math.round(Object(M.f)(t.x - n)), e.verPos = Math.round(Object(M.f)(t.y - o))
            }
            var Mo = function(e) {
                function t(e) {
                    return l()(this, t), h()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e))
                }
                return m()(t, e), u()(t, [{
                    key: "getEvents",
                    value: function() {
                        return [].concat(s()(Yt.eventList), s()(Vn.eventList))
                    }
                }, {
                    key: "initEventInfos",
                    value: function() {
                        g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "initEventInfos", this).call(this), this.eventTargetMap = n()({}, this.eventTargetMap, {
                            input: this.app.workspace.input,
                            workspaceElement: this.app.workspace.element,
                            waterdropElement: this.app.workspace.waterdrop,
                            waterdropElements: this.app.workspace.waterdrop.elements,
                            visualViewport: window.visualViewport ? window.visualViewport : window
                        }), this.eventWhiteList = {
                            transact: ["mousedown", "click", "resize", "focus", "blur"]
                        }
                    }
                }, {
                    key: "getGestureRelatedEventTypes",
                    value: function(e) {
                        return y.isPad ? "waterdropElements" === e ? [he.c.TOUCH] : [he.c.MOUSE, he.c.TOUCH] : [he.c.MOUSE]
                    }
                }, {
                    key: "initState",
                    value: function() {
                        g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "initState", this).call(this), this.pos = null
                    }
                }, {
                    key: "initContext",
                    value: function() {
                        this.context = {
                            classes: {
                                local: Yt,
                                selection: Vn,
                                eventList: Po.a
                            }
                        }
                    }
                }, {
                    key: "initHandlers",
                    value: function() {
                        g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "initHandlers", this).call(this), this.uiHandler = new Zn(this.app, this), this.editHandler = new Oo(this.app, this)
                    }
                }, {
                    key: "onPermissionChange",
                    value: function() {
                        g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "onPermissionChange", this).call(this), this.app.isReadOnly() || y.isPad || this.app.workspace.input.focus()
                    }
                }, {
                    key: "isTapOnSelection",
                    value: function(e) {
                        return !(!e.isInTable && e.isFuzzyHit) && this.data.selection.getNormalRanges().some((function(t) {
                            var i = t.pos,
                                a = i,
                                n = i + t.len;
                            return e.position >= a && (e.position < n || e.position === n && e.glyphTail)
                        }))
                    }
                }, {
                    key: "getPosByEvent",
                    value: function(e) {
                        var t = this.workspace.element.cacheDOMAttr,
                            i = t.scrollLeft,
                            a = t.scrollTop,
                            n = t.rect,
                            o = document.body.cacheDOMAttr,
                            s = o.scrollLeft,
                            r = o.scrollTop,
                            l = void 0;
                        e.touches && e.touches.length ? l = e.touches[0] : e.changedTouches && e.changedTouches.length ? l = e.changedTouches[0] : isNaN(e.pageX) || isNaN(e.pageY) || (l = {
                            pageX: e.pageX,
                            pageY: e.pageY
                        });
                        var c = this.workspace.getScaleValue(),
                            u = (i + (l.pageX - n.left - s)) / c,
                            p = (a + (l.pageY - n.top - r)) / c;
                        return {
                            x: u -= this.workspace.getZoomDiff() / c,
                            y: p
                        }
                    }
                }, {
                    key: "getPosByEventInComment",
                    value: function(e) {
                        return y.isFirefox ? {
                            x: e.layerX,
                            y: e.layerY
                        } : {
                            x: e.offsetX,
                            y: e.offsetY
                        }
                    }
                }, {
                    key: "enterHeaderFooter",
                    value: function(e, t, i) {
                        var a = i.layout,
                            n = i.layoutIndex,
                            o = i.isInFooter,
                            s = a.header,
                            r = a.footer;
                        this.data.selection.selContext.setHeaderfooterLayoutIndex(n);
                        var l = a.host.pagePos[n].beginPos;
                        if (void 0 !== s && s.range && void 0 !== r && r.range) {
                            this.data.selection.selContext.setSubdocType(N.HeaderFooter), window.collection("doc_enter_header_footer", 2);
                            var c = this.hit({
                                pos: e,
                                event: t
                            });
                            this.data.selection.setPosition(c, c, {
                                isSend: !0,
                                isClick: !0
                            }), this.workspace.makesureCursorVisible()
                        } else if (this.data.api.isConnected() && !this.data.api.hasBlocking()) {
                            var u = {
                                pos: l,
                                len: 0,
                                strlen: 0,
                                bSendSelectionBack: !0
                            };
                            o && (u.seekedFooter = !0);
                            var p = {
                                name: "insertHeaderFooter",
                                param: u
                            };
                            this.editHandler.cmdExecutor.sendCommandBlock(p)
                        }
                        window.collection("commandshortcut", "click", o ? "footer_double_click_on" : "header_double_click_on")
                    }
                }, {
                    key: "exitHeaderFooter",
                    value: function(e, t) {
                        this.data.selection.selContext.setSubdocType(N.MainText);
                        var i = this.hit({
                            pos: e,
                            event: t
                        });
                        this.editHandler.leaveCurrentHeaderFooter(i), window.collection("commandshortcut", "click", "double_click_headerfooter_off")
                    }
                }, {
                    key: "setupCommentElements",
                    value: function(e, t, i) {
                        this.workspace.commentContainer = e, this.workspace.commentInput && this.workspace.commentInput.element === t.element || (this.workspace.commentInput = t, this.sendCommandToModule(ge.b.SELECTION, Re.a.KEYBOARD, "onCommandResponseOnEnterCommentBody", t), this.sendCommandToModule(ge.b.SELECTION, Re.a.AT, "onCommandResponseOnEnterCommentBody")), this.workspace.commentCursor = i
                    }
                }, {
                    key: "resetCommentElements",
                    value: function() {
                        this.workspace.commentCursor = null, this.workspace.commentContainer = null, this.workspace.commentInput = null, this.sendCommandToModule(ge.b.SELECTION, Re.a.KEYBOARD, "onCommandResponseOnExitCommentBody"), this.sendCommandToModule(ge.b.SELECTION, Re.a.AT, "onCommandResponseOnExitCommentBody")
                    }
                }, {
                    key: "enterCommentBody",
                    value: function() {
                        var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {},
                            t = e.pos,
                            i = e.range,
                            a = e.event,
                            n = e.context,
                            o = n.rcId,
                            s = n.commentId,
                            r = n.isReply,
                            l = n.commentContainer,
                            c = n.commentInput,
                            u = n.commentCursor,
                            p = n.isCommentEditable,
                            h = this.data.selection;
                        this.data.selection.enterCommentBody(o, s, r, p), this.setupCommentElements(l, c, u);
                        var d = null;
                        if (Object(sa.f)()) {
                            var g = Object(sa.e)(),
                                f = g.tempRange;
                            f.len && h.setPosition(f.pos, f.pos + f.len)
                        } else if (i) {
                            var m = window.g_rpt.getLastLocalCommand(),
                                v = m && "insertComment" === m.name;
                            h.setPosition(i.pos, i.pos + i.len, {
                                isSend: !0,
                                isEditing: p && !v
                            })
                        } else t && (d = this.hit({
                            pos: t,
                            event: a
                        }), this.app.restrictEditHandler.isInFormProtectMode || h.setPosition(d, d, {
                            isSend: !0
                        }));
                        return ve.a.dispatchEvent(ve.a.comments.ON_ENTER_COMMENT_BODY, {
                            id: o
                        }), window.requestAnimationFrame((function() {
                            window.APP.isReadOnly() || c.element.focus()
                        })), d
                    }
                }, {
                    key: "enterComment",
                    value: function(e, t) {
                        var i = e.rcId,
                            a = e.commentId,
                            n = this.workspace.revisionComment.commentComponentManager.getCommentComponentInfo({
                                rcId: i,
                                commentId: a
                            });
                        if (n) {
                            this.exitCommentBody();
                            var o = n.commentTextRef;
                            this.enterCommentBody({
                                range: {
                                    pos: t.pos,
                                    len: t.len
                                },
                                context: {
                                    rcId: i,
                                    commentId: a,
                                    commentContainer: o.getCommentContainer(),
                                    commentInput: o.getCommentInput(),
                                    commentCursor: o.getCommentCursor()
                                }
                            })
                        } else console.warn("评论不存在")
                    }
                }, {
                    key: "exitCommentBody",
                    value: function() {
                        var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {};
                        if (this.data.selection.selContext.isInComment()) {
                            var t = this.data.selection.selContext.getCommentRcId(),
                                i = this.data.selection.selContext.isCommentEditable;
                            this.data.selection.exitCommentBody(), this.sendCommandToModule(ge.b.SELECTION, Re.a.COMMENT, "onCommandResponseOnExitCommentBody"), ve.a.dispatchEvent(ve.a.comments.ON_EXIT_COMMENT_BODY, n()({
                                id: t,
                                isEditable: i
                            }, e)), this.resetCommentElements()
                        }
                    }
                }, {
                    key: "getVisibleCoordinate",
                    value: function() {
                        return this.getPosByEvent({
                            pageX: 0,
                            pageY: this.workspace.element.cacheDOMAttr.rect.top + 5
                        })
                    }
                }, {
                    key: "hit",
                    value: function(e) {
                        var t = e.type,
                            i = e.event,
                            a = e.pos,
                            n = this.data.selection.selContext.isInComment(),
                            o = a,
                            s = {
                                event: i
                            };
                        void 0 === a && (o = n ? this.getPosByEventInComment(i) : this.getPosByEvent(i)), n && (s.commentId = this.data.selection.selContext.getCommentRcId()), this.state.currentOperations.has("dragShape") && (s.justText = !0);
                        var r = b.a.hit(this.data, Object.assign({}, o), this.data.typoinfo, s);
                        return r && (void 0 !== t ? this.hitInSpecific(t, o, r, i) : pe.hit(this.app, this.data, o, r, i)), r
                    }
                }, {
                    key: "hitInSpecific",
                    value: function(e, t, i, a) {
                        pe.hitInSpecific({
                            pos: t,
                            type: e,
                            hitResult: i,
                            event: a,
                            app: this.app,
                            data: this.data
                        })
                    }
                }, {
                    key: "handleGestureEventOnComment",
                    value: function(e, t, i, a) {
                        var n = this.data.selection.selContext;
                        return t === he.a.LEAVE || n.isInComment() && n.getCommentRcId() === a.rcId && (!a.commentContainer.element || this.workspace.commentContainer) && a.commentContainer.element === this.workspace.commentContainer.element ? this.hit({
                            pos: e,
                            event: i
                        }) : (this.exitCommentBody(), this.enterCommentBody({
                            pos: e,
                            event: i,
                            context: a
                        }))
                    }
                }, {
                    key: "handleGestureEventOffComment",
                    value: function(e, t, i) {
                        var a = t !== he.a.LEAVE && t !== he.a.MOVE,
                            n = "touchstart" !== e.type && "touchmove" !== e.type && ("touchend" !== e.type || !i.isMoved);
                        y.isPad ? n && a && this.exitCommentBody() : a && this.exitCommentBody()
                    }
                }, {
                    key: "preHandleDoubleTapInEditMode",
                    value: function(e, t) {
                        var i = void 0,
                            a = pe.hitHeaderFooterInfo(e, this.data);
                        if (this.data.selection.selContext.isInHeaderFooter) {
                            if (i = this.hit({
                                    pos: e,
                                    event: t
                                }), !a) {
                                var n = i,
                                    o = n.position,
                                    s = n.type,
                                    r = this.data.doc.getSubDocType(o);
                                if (!(s === _.a.SHAPE && r === N.HeaderFooter || r === N.TextboxInHF)) return this.exitHeaderFooter(e, t), null
                            }
                        } else {
                            if (a) return this.enterHeaderFooter(e, t, a), null;
                            i = this.hit({
                                pos: e,
                                event: t
                            })
                        }
                        return i
                    }
                }, {
                    key: "onGestureEvent",
                    value: function(e, t) {
                        if (!window.APP.isCompareMode) {
                            var i = e.event,
                                a = e.type,
                                n = e.context,
                                o = void 0,
                                s = !1;
                            void 0 !== t.rcId ? (o = this.getPosByEventInComment(i), s = this.handleGestureEventOnComment(o, a, i, t)) : (this.handleGestureEventOffComment(i, a, n), o = this.getPosByEvent(i), s = a !== he.a.DOUBLE_TAP || window.APP.isReadOnly() || window.APP.isAiDocComposing ? this.hit({
                                pos: o,
                                event: i
                            }) : this.preHandleDoubleTapInEditMode(o, i)), s && (this.createLocalUILIfNeeded(e, s), this.execute(e, s))
                        }
                    }
                }, {
                    key: "onKeyboardEvent",
                    value: function(e) {
                        if (!window.APP.isCompareMode) {
                            var t = null;
                            this.pos && Object(de.c)(e) && (t = this.hit({
                                pos: this.pos
                            })), this.execute(e, t)
                        }
                    }
                }, {
                    key: "execute",
                    value: function(e, i) {
                        var a = e.type,
                            n = this.context.classes.eventList,
                            o = n.mouse,
                            s = n.gesture,
                            r = (i || {}).hitFileName;
                        if (this.eventWhiteList.transact.includes(e.type) && !this.app.data.selection.selContext.isInComment() && this.editHandler.closeLastTransact(), !this.app.isEnterFileName && !r || !(o.includes(a) && "mouseleave" !== a && "mouseenter" !== a || s.includes(a))) return g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "execute", this).call(this, e, i)
                    }
                }, {
                    key: "findInsertAnchorInfo",
                    value: function(e, t) {
                        return Ao(this.data, e, this.data.typoinfo, t)
                    }
                }, {
                    key: "showContextMenuOnSelection",
                    value: function() {
                        var e = this,
                            t = arguments.length > 0 && void 0 !== arguments[0] && arguments[0];
                        t ? this._raf || (this._raf = requestAnimationFrame((function() {
                            e._raf = null, ve.a.dispatchEvent(ve.a.names.ON_SHOW_MENU_BY_SELECTION)
                        }))) : ve.a.dispatchEvent(ve.a.names.ON_SHOW_MENU_BY_SELECTION)
                    }
                }, {
                    key: "clearAll",
                    value: function() {
                        g()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "clearAll", this).call(this), this._raf && (cancelAnimationFrame(this._raf), this._raf = null)
                    }
                }]), t
            }(v.a);
            t.default = Mo
        }
    }
]);