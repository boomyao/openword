(window.webpackJsonp = window.webpackJsonp || []).push([
    ["a961"], {
        6756: function(o, a, e) {
            "use strict";
            e.r(a);
            var n = e("1bd7"),
                s = e.n(n),
                i = e("ab64"),
                t = e("bb4a"),
                r = e("221b"),
                c = e("15e8"),
                P = e("7a20"),
                h = e.n(P),
                l = e("273c"),
                w = e("6e64");
            a.default = function() {
                var o = Object(i.a)({
                        shape: null,
                        anchorPos: 0,
                        anchorXPos: 0,
                        anchorYPos: 0,
                        anchorZoom: 1,
                        isLocked: !1,
                        isVisible: !1,
                        disabled: !1
                    }),
                    a = o[0],
                    e = o[1],
                    n = window.utils.Lodash.debounce((function() {
                        ! function() {
                            if (window.APP && window.APP.data.selection.selAlter) {
                                var o = r.a.getZoom(),
                                    n = o && o >= 1 ? 1 / o : 1,
                                    s = a.shape,
                                    i = P(s);
                                i && e({
                                    anchorXPos: i.xPos,
                                    anchorYPos: i.yPos,
                                    anchorZoom: n
                                })
                            }
                        }()
                    }), 60),
                    P = function(o) {
                        if (!o) return null;
                        var a = window.APP.data.typoinfo,
                            e = o.isChildShape ? o.topShape.pos : o.pos,
                            n = a.getPosition(e),
                            s = n && n.pos && n.pos.line;
                        if (!s) return null;
                        var i = c.a.getMatrixLocal2Parent(s.isSubLine ? s.parent : s, s.viewPage),
                            t = c.a.transformRect(i, s.rect),
                            r = s.isSubLine ? s.parent.parent.textflow : s.parent.textflow,
                            P = 0,
                            h = 0;
                        "T2B" === r.corX || "B2T" === r.corX ? (h = t.top, P = t.left) : (h = t.top, P = "R2L" === r.corY ? t.right : t.left);
                        var l = s.viewPage.outer_rect;
                        return {
                            xPos: P += l.left - 12,
                            yPos: h += l.top
                        }
                    },
                    d = function(o) {
                        var a = window.APP.isWebMode(),
                            e = window.APP.data.selection.selContext.isInComment();
                        return !(a || e || !o) && (1 === o.length && (o && o[0]).wrap_mode !== l.a)
                    },
                    p = function() {
                        e({
                            shape: null,
                            anchorPos: -1,
                            anchorXPos: -1,
                            anchorYPos: -1,
                            anchorZoom: 1,
                            isVisible: !1
                        })
                    };
                return Object(w.c)(t.a.shape.ON_SHAPE_SELECTED, (function() {
                    var o = window.APP.data.selection.selShapes;
                    if (d(o)) {
                        var a = o && o[0],
                            n = P(a);
                        n && e({
                            shape: a,
                            anchorPos: a.gcp,
                            anchorXPos: n.xPos,
                            anchorYPos: n.yPos,
                            isVisible: window.APP.data.doc.viewSettings.isShowParaMarks()
                        })
                    } else p()
                })), Object(w.c)(t.a.shape.ON_SHAPE_CANCEL_SELECT, (function() {
                    p()
                })), Object(w.c)(t.a.names.DOC_SELECTION_CHANGED, (function() {
                    var o = window.APP.data.selection.selShapes;
                    if (a.isVisible) {
                        if (!o || !d(o)) return void p()
                    } else if (window.APP.data.selection.selShapeIdxPaths) {
                        if (!o || !d(o)) return;
                        var n = o && o[0],
                            s = P(n);
                        s && e({
                            shape: n,
                            anchorPos: n.gcp,
                            anchorXPos: s.xPos,
                            anchorYPos: s.yPos,
                            isVisible: window.APP.data.doc.viewSettings.isShowParaMarks()
                        })
                    }
                })), Object(w.c)(t.a.names.DOC_WORKSPACE_AFTER_RESIZE, n), Object(w.c)(t.a.names.ON_SHOW_FORMATTING_MARK_SWITCH, (function() {
                    var o = window.APP.data.doc.viewSettings.isShowParaMarks();
                    a.shape && e({
                        isVisible: o
                    })
                })), a.isVisible && s.a.createElement("img", {
                    src: h.a,
                    width: 12 * a.anchorZoom,
                    height: 12 * a.anchorZoom,
                    style: {
                        position: "absolute",
                        left: a.anchorXPos,
                        top: a.anchorYPos
                    },
                    draggable: !1
                })
            }
        },
        "7a20": function(o, a, e) {
            o.exports = e.p + "images/drawing_anchor_image.99ffef13.svg"
        }
    }
]);