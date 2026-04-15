(window.webpackJsonp = window.webpackJsonp || []).push([
    ["3cee"], {
        a712: function(e, t, n) {
            "use strict";
            n.r(t);
            var o = n("10b1"),
                r = n.n(o),
                i = n("559a"),
                a = n.n(i),
                s = n("a9d8"),
                l = n.n(s),
                c = n("6b8d"),
                u = n.n(c),
                p = n("6633"),
                d = n.n(p),
                h = n("b513"),
                f = n("bb4a"),
                v = n("5315"),
                g = "GET",
                m = "POST";

            function y(e, t) {
                return function(e, t) {
                    var n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : {},
                        o = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : {};
                    return window.__WPSENV__.callAPI(r()({}, o, {
                        method: e,
                        url: t,
                        body: e === m ? n : void 0
                    })).then((function(t) {
                        var n = t.target;
                        if (n.status >= 200 && n.status < 300 || 304 === n.status) {
                            var r = void 0;
                            switch (o.responseType) {
                                case "":
                                case "text":
                                case void 0:
                                    r = JSON.parse(n.response);
                                    break;
                                case "json":
                                    r = "string" == typeof n.response ? JSON.parse(n.response) : n.response;
                                    break;
                                default:
                                    r = n.response
                            }
                            return Promise.resolve(r)
                        }
                        return Promise.reject("promise reject: http request: xhr error: " + e)
                    }))
                }(g, e, {}, t)
            }
            var k = n("3254"),
                w = n("273c"),
                b = n("8580"),
                P = n("fe41"),
                C = n("ca72"),
                T = n("3606"),
                I = n("e107"),
                E = function() {
                    function e(t, n) {
                        u()(this, e), this.editor = t, this.data = n
                    }
                    var t;
                    return d()(e, [{
                        key: "getAllInlineShapes",
                        value: function(e) {
                            var t = this.data.typoinfo.embedShapeRanges.map();
                            if (e && e.onlyInSelection) {
                                var n = this.data.selection.selInfo.info,
                                    o = n.begin,
                                    r = n.end;
                                return t.filter((function(e) {
                                    return e.begin >= o && e.begin < r
                                }))
                            }
                            return t
                        }
                    }, {
                        key: "getAllShapes",
                        value: function(e) {
                            var t = this.data.typoinfo.shapeCardRanges.map();
                            if (e && e.onlyInSelection) {
                                var n = this.data.selection.selInfo.info,
                                    o = n.begin,
                                    r = n.end;
                                return t.filter((function(e) {
                                    return e.begin >= o && e.begin < r
                                }))
                            }
                            return t
                        }
                    }, {
                        key: "inlineShapesCount",
                        value: function(e) {
                            return this.getAllInlineShapes(e).length
                        }
                    }, {
                        key: "getInlineShapeOleFormat",
                        value: function(e, t) {
                            var n = this.getAllInlineShapes(t);
                            if (e >= 0 && e < n.length) {
                                var o = n[e].anchor.shapeData;
                                if (o.isOle && o.controlObj) return {
                                    progId: o.controlObj.progId
                                }
                            }
                        }
                    }, {
                        key: "shapesCount",
                        value: function(e) {
                            return this.getAllShapes(e).length
                        }
                    }, {
                        key: "getShapeOleFormat",
                        value: function(e, t) {
                            var n = this.getAllShapes(t);
                            if (e >= 0 && e < n.length) {
                                var o = n[e].anchor.shapeData;
                                if (o.isOle && o.controlObj) return {
                                    progId: o.controlObj.progId
                                }
                            }
                        }
                    }, {
                        key: "deleteInlineShape",
                        value: function(e, t) {
                            var n = this.getAllInlineShapes(t);
                            if (e <= n.length) {
                                var o = n[e - 1];
                                this.data.selection.setPosition(o.pos, o.pos + o.len), this.editor.picture.delete()
                            }
                        }
                    }, {
                        key: "getInlineShapeData",
                        value: function(e, t, n) {
                            return this.shapeConvertToData(e, t, !0, n)
                        }
                    }, {
                        key: "getInlineShapeSourceUrl",
                        value: function(e, t, n) {
                            return this.shapeConvertToSourceUrl(e, t, !0, n)
                        }
                    }, {
                        key: "getShapeData",
                        value: function(e, t, n) {
                            return this.shapeConvertToData(e, t, !1, n)
                        }
                    }, {
                        key: "shapeConvertToData",
                        value: function(e, t, n, o) {
                            var r = this;
                            return new Promise((function(i, a) {
                                var s = n ? r.getAllInlineShapes(t) : r.getAllShapes(t);
                                if (e <= s.length) {
                                    var l = s[e - 1],
                                        c = l.shape_tree_type,
                                        u = l.id;
                                    r.data.shapeManager.getShapeBase64Data(c, u, o ? I.a.ORG : I.a.PREVIEW).then(i).catch(a)
                                }
                            }))
                        }
                    }, {
                        key: "shapeConvertToSourceUrl",
                        value: function(e, t, n, o) {
                            var r = this;
                            return new Promise((function(i, a) {
                                var s = n ? r.getAllInlineShapes(t) : r.getAllShapes(t);
                                if (e <= s.length) {
                                    var l = s[e - 1],
                                        c = l.shape_tree_type,
                                        u = l.id;
                                    i(r.data.shapeManager.getSourceUrl(c, u, o ? I.a.ORG : I.a.PREVIEW))
                                }
                            }))
                        }
                    }, {
                        key: "deleteShape",
                        value: function(e, t) {
                            var n = this.getAllShapes(t);
                            if (e <= n.length) {
                                var o = n[e - 1];
                                this.data.selection.setPosition(o.pos, o.pos + o.len), this.editor.picture.delete()
                            }
                        }
                    }, {
                        key: "onUploadComplete",
                        value: function(e, t, n) {
                            var o = JSON.parse(t.target.response);
                            if (1 === e.imgParam.shapeTreeType) {
                                var r = {
                                        url: e.imgSrc,
                                        info: {
                                            width: 0,
                                            height: 0
                                        },
                                        customData: e.imgParam.customData
                                    },
                                    i = e.imgParam.range,
                                    a = i ? {
                                        pos: i.start,
                                        len: i.end - i.start
                                    } : null;
                                return window.APP.editor.picture.insert(o.uploadid, r, n, a)
                            }
                            if (0 === e.imgParam.shapeTreeType) return window.APP.editor.picture.insert2(o.uploadid, e.imgSrc, e.imgParam, n)
                        }
                    }, {
                        key: "addPicture",
                        value: function(e, t, n) {
                            var o = this;
                            return y(e, {
                                responseType: "blob",
                                timeout: 12e4
                            }).then((function(e) {
                                return new Promise((function(r, i) {
                                    var a = new FileReader;
                                    a.onload = function() {
                                        o.data.api.postObjectURL().then((function(s) {
                                            var l = new FormData;
                                            l.append("object", e);
                                            var c = window.__WPSENV__.request({
                                                    method: "POST",
                                                    url: s,
                                                    body: l
                                                }),
                                                u = {
                                                    imgParam: t,
                                                    imgSrc: a.result
                                                };
                                            c.end().then((function(e) {
                                                o.onUploadComplete(u, e, n).then((function() {
                                                    var e = void 0;
                                                    if (1 === u.imgParam.shapeTreeType) {
                                                        var t = window.APP.data.selection,
                                                            n = t.getNormalRange().pos - 1;
                                                        if (!(e = t.getShapeId(n))) throw new Error("Error: can not locate the picture inserted");
                                                        o.data.selection.selAlter.selectShape({
                                                            id: e,
                                                            gcp: n
                                                        })
                                                    } else if (0 === u.imgParam.shapeTreeType) {
                                                        var i = window.APP.data.selection.activeShape;
                                                        e = i.id
                                                    }
                                                    var a = (1 === u.imgParam.shapeTreeType ? o.getAllInlineShapes() : o.getAllShapes()).findIndex((function(t) {
                                                        return t.id === e
                                                    }));
                                                    if (a < 0) throw new Error("Error: can not locate the picture inserted");
                                                    r(a + 1)
                                                })).catch(i)
                                            }))
                                        }))
                                    }, a.readAsDataURL(e)
                                }))
                            }))
                        }
                    }, {
                        key: "addPictureByBase64",
                        value: function(e, t, n) {
                            var o = this;
                            return new Promise((function(r, i) {
                                try {
                                    var a = e.split(",");
                                    if (!/^data:image\/[\S]+;base64$/.test(a[0])) throw new Error;
                                    for (var s = a[0].match(/:(.*?);/)[1], l = atob(a[1]), c = l.length, u = new Uint8Array(c); c--;) u[c] = l.charCodeAt(c);
                                    var p = new Blob([u], {
                                        type: s
                                    });
                                    o.data.api.postObjectURL().then((function(a) {
                                        var s = new FormData;
                                        s.append("object", p);
                                        var l = window.__WPSENV__.request({
                                                method: "POST",
                                                url: a,
                                                body: s
                                            }),
                                            c = {
                                                imgParam: t,
                                                imgSrc: e
                                            };
                                        l.end().then((function(e) {
                                            o.onUploadComplete(c, e, n).then((function() {
                                                var e = void 0;
                                                if (1 === c.imgParam.shapeTreeType) {
                                                    var t = window.APP.data.selection,
                                                        n = t.getNormalRange().pos - 1;
                                                    if (!(e = t.getShapeId(n))) throw new Error("Error: can not locate the picture inserted");
                                                    o.data.selection.selAlter.selectShape({
                                                        id: e,
                                                        gcp: n
                                                    })
                                                } else if (0 === c.imgParam.shapeTreeType) {
                                                    var i = window.APP.data.selection.activeShape;
                                                    e = i.id
                                                }
                                                var a = (1 === c.imgParam.shapeTreeType ? o.getAllInlineShapes() : o.getAllShapes()).findIndex((function(t) {
                                                    return t.id === e
                                                }));
                                                if (a < 0) throw new Error("Error: can not locate the picture inserted");
                                                r(a + 1)
                                            })).catch(i)
                                        }))
                                    }))
                                } catch (e) {
                                    i(new Error("Please check the base64 format"))
                                }
                            }))
                        }
                    }, {
                        key: "getInlineShapeHeight",
                        value: function(e, t) {
                            var n = this.getAllInlineShapes(t);
                            if (e <= n.length) {
                                var o = n[e - 1];
                                return parseInt(Object(k.e)(o.size.height))
                            }
                        }
                    }, {
                        key: "setInlineShapeHeight",
                        value: function(e, t, n, o) {
                            var r = this.getAllInlineShapes(o);
                            if (t <= r.length) {
                                var i = r[t - 1],
                                    a = {
                                        name: "resizeShape",
                                        param: {
                                            pos: i.pos,
                                            len: 1,
                                            shapeId: i.id,
                                            shapeTreeType: i.shape_tree_type,
                                            xOffset: 0,
                                            yOffset: 0,
                                            width: parseInt(Object(k.f)(i.size.width)),
                                            height: parseInt(Object(k.d)(e))
                                        },
                                        cb: n
                                    };
                                window.APP.editor.cmdExecutor.exec(a)
                            }
                        }
                    }, {
                        key: "getInlineShapeWidth",
                        value: function(e, t) {
                            var n = this.getAllInlineShapes(t);
                            if (e <= n.length) {
                                var o = n[e - 1];
                                return parseInt(Object(k.e)(o.size.width))
                            }
                        }
                    }, {
                        key: "getInlineShapeExtData",
                        value: function(e, t) {
                            var n = this.getAllInlineShapes(t);
                            if (e <= n.length) return n[e - 1].anchor.shapeData.extData
                        }
                    }, {
                        key: "getShapeExtData",
                        value: function(e, t) {
                            var n = this.getAllShapes(t);
                            if (e <= n.length) return n[e - 1].anchor.shapeData.extData
                        }
                    }, {
                        key: "setInlineShapeWidth",
                        value: function(e, t, n, o) {
                            var r = this.getAllInlineShapes(o);
                            if (t <= r.length) {
                                var i = r[t - 1],
                                    a = {
                                        name: "resizeShape",
                                        param: {
                                            pos: i.pos,
                                            len: 1,
                                            shapeId: i.id,
                                            shapeTreeType: i.shape_tree_type,
                                            xOffset: 0,
                                            yOffset: 0,
                                            width: parseInt(Object(k.d)(e)),
                                            height: parseInt(Object(k.f)(i.size.height))
                                        },
                                        cb: n
                                    };
                                window.APP.editor.cmdExecutor.exec(a)
                            }
                        }
                    }, {
                        key: "setShapeHeight",
                        value: function(e, t, n, o) {
                            var r = this.getAllShapes(o);
                            if (t <= r.length) {
                                var i = r[t - 1],
                                    a = {
                                        name: "resizeShape",
                                        param: {
                                            pos: i.pos,
                                            len: 1,
                                            shapeId: i.id,
                                            shapeTreeType: i.shape_tree_type,
                                            xOffset: 0,
                                            yOffset: 0,
                                            width: parseInt(Object(k.f)(i.rect.width)),
                                            height: parseInt(Object(k.d)(e))
                                        },
                                        cb: n
                                    };
                                window.APP.editor.cmdExecutor.exec(a)
                            }
                        }
                    }, {
                        key: "setShapeWidth",
                        value: function(e, t, n, o) {
                            var r = this.getAllShapes(o);
                            if (t <= r.length) {
                                var i = r[t - 1],
                                    a = {
                                        name: "resizeShape",
                                        param: {
                                            pos: i.pos,
                                            len: 1,
                                            shapeId: i.id,
                                            shapeTreeType: i.shape_tree_type,
                                            xOffset: 0,
                                            yOffset: 0,
                                            width: parseInt(Object(k.d)(e)),
                                            height: parseInt(Object(k.f)(i.rect.height))
                                        },
                                        cb: n
                                    };
                                window.APP.editor.cmdExecutor.exec(a)
                            }
                        }
                    }, {
                        key: "offsetLeft",
                        value: function(e, t, n) {
                            if (0 !== e) {
                                var o = this.getAllShapes(n);
                                if (t <= o.length) {
                                    var r = o[t - 1],
                                        i = parseInt(Object(k.d)(e));
                                    return window.APP.editor.picture.moveShape(r.pos, r.id, 0, i, 0)
                                }
                            }
                            return Promise.reject("shape move offsetLeft error")
                        }
                    }, {
                        key: "offsetTop",
                        value: function(e, t, n) {
                            if (0 !== e) {
                                var o = this.getAllShapes(n);
                                if (t <= o.length) {
                                    var r = o[t - 1],
                                        i = parseInt(Object(k.d)(e));
                                    return window.APP.editor.picture.moveShape(r.pos, r.id, 0, 0, i)
                                }
                            }
                            return Promise.reject("shape move offsetTop error")
                        }
                    }, {
                        key: "convertToInlineShape",
                        value: function(e, t) {
                            var n = this.getAllShapes(t);
                            if (e <= n.length) {
                                var o = n[e - 1],
                                    r = {
                                        pos: o.pos,
                                        len: 1,
                                        shapeId: o.id,
                                        shapeTreeType: 0
                                    };
                                return window.APP.editor.picture.setShapeWrapFormat(7, r)
                            }
                        }
                    }, {
                        key: "convertToShape",
                        value: function(e, t) {
                            var n = this.getAllInlineShapes(t);
                            if (e <= n.length) {
                                var o = n[e - 1],
                                    r = {
                                        pos: o.pos,
                                        len: 1,
                                        shapeId: o.id,
                                        shapeTreeType: 1
                                    };
                                return window.APP.editor.picture.setShapeWrapFormat(0, r)
                            }
                        }
                    }, {
                        key: "selectShape",
                        value: function(e, t, n) {
                            var o = n ? this.getAllInlineShapes(t) : this.getAllShapes(t);
                            if (e <= o.length) {
                                var r = o[e - 1];
                                this.data.selection.selAlter.selectShape({
                                    id: r.id,
                                    gcp: r.pos
                                })
                            }
                        }
                    }, {
                        key: "alignShapeTo",
                        value: function(e, t, n) {
                            var o = this;
                            return new Promise((function(r, i) {
                                var a = o.getAllShapes()[e - 1];
                                if (!a) throw new Error("can not find shape");
                                var s = window.APP.data.typoinfo.getPosition(t).pos,
                                    l = s.charPosX,
                                    c = s.charPosY,
                                    u = a.rect,
                                    p = u.width,
                                    d = u.height,
                                    h = a.viewPage.outer_rect,
                                    f = a.rect.left + h.left,
                                    v = a.rect.top + h.top,
                                    g = void 0;
                                switch (n) {
                                    case "left-top":
                                        g = {
                                            x: f,
                                            y: v
                                        };
                                        break;
                                    case "right-top":
                                        g = {
                                            x: f + p,
                                            y: v
                                        };
                                        break;
                                    case "right-bottom":
                                        g = {
                                            x: f + p,
                                            y: v + d
                                        };
                                        break;
                                    case "left-bottom":
                                        g = {
                                            x: f,
                                            y: v + d
                                        };
                                        break;
                                    case "center":
                                    default:
                                        g = {
                                            x: f + p / 2,
                                            y: v + d / 2
                                        }
                                }
                                var m = Object(k.f)(l - g.x),
                                    y = Object(k.f)(c - g.y);
                                window.APP.editor.picture.moveShape(a.pos, a.id, 0, m, y).then(r).catch(i)
                            }))
                        }
                    }, {
                        key: "setWrapFormat",
                        value: function(e, t) {
                            var n = this;
                            return new Promise((function(o, r) {
                                if (![w.e, w.f, w.c, w.d].includes(t)) throw new Error("wrap format " + t + " is not support");
                                var i = n.getAllShapes()[e - 1];
                                if (!i) throw new Error("can not find shape");
                                if (i.wrap_mode === t) return o();
                                var a = {
                                    shapeId: i.id,
                                    shapeTreeType: i.shape_tree_type,
                                    pos: i.begin
                                };
                                window.APP.editor.picture.setShapeWrapFormat(t, a).then(o).catch(r)
                            }))
                        }
                    }, {
                        key: "setZOrder",
                        value: function(e, t) {
                            var n = this;
                            return new Promise((function(o, r) {
                                if (![b.e, b.b].includes(t)) throw new Error("zOrder " + t + " is not support");
                                var i = n.getAllShapes()[e - 1];
                                if (!i) throw new Error("can not find shape");
                                var a = i.wrap_mode,
                                    s = i.is_behind_text;
                                if ((a === w.b ? s ? b.e : b.b : -1) === t) return o();
                                var l = {
                                    shapeId: i.id,
                                    shapeTreeType: i.shape_tree_type,
                                    pos: i.begin
                                };
                                window.APP.editor.picture.setShapeZOrder(t, l).then(o).catch(r)
                            }))
                        }
                    }, {
                        key: "getInlineIndexByRange",
                        value: function(e) {
                            var t = this.getAllInlineShapes(),
                                n = e.start,
                                o = e.end - e.start;
                            return t.findIndex((function(e) {
                                return e.pos >= n && e.len <= o
                            }))
                        }
                    }, {
                        key: "getShapeId",
                        value: function(e, t, n) {
                            var o = window.APP.openApi.shapeTools[n ? "getAllInlineShapes" : "getAllShapes"](t)[e - 1];
                            return o ? o.id : null
                        }
                    }, {
                        key: "getShapeAnchor",
                        value: function(e, t, n) {
                            var o = window.APP.openApi.shapeTools[n ? "getAllInlineShapes" : "getAllShapes"](t)[e - 1];
                            return o ? new P.a(o.anchor.begin, o.anchor.end) : new P.a(-1, -1)
                        }
                    }, {
                        key: "getShapeType",
                        value: function(e, t, n) {
                            var o = window.APP.openApi.shapeTools[n ? "getAllInlineShapes" : "getAllShapes"](t)[e - 1];
                            if (!o) return -1;
                            var r = o.shape_tree_type,
                                i = o.id,
                                a = window.APP.data.shapeManager;
                            return a.shapeMap.isPicture(r, i) && a.isSupportedFormat(r, i) ? T.a.KsoShapeType.msoPicture : -1
                        }
                    }, {
                        key: "changePicture",
                        value: (t = l()(regeneratorRuntime.mark((function e(t, n, o, r) {
                            var i, a, s, l, c, u, p, d;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (this.getShapeType(t, n, o) === T.a.KsoShapeType.msoPicture) {
                                            e.next = 2;
                                            break
                                        }
                                        return e.abrupt("return", {
                                            message: "This shape is not picture.",
                                            success: !1
                                        });
                                    case 2:
                                        if (i = window.APP.openApi.shapeTools[o ? "getAllInlineShapes" : "getAllShapes"](n)[t - 1]) {
                                            e.next = 5;
                                            break
                                        }
                                        return e.abrupt("return", {
                                            message: "Picture is not exist.",
                                            success: !1
                                        });
                                    case 5:
                                        if (r instanceof window.File) {
                                            e.next = 7;
                                            break
                                        }
                                        return e.abrupt("return", {
                                            message: "Param file is not a window.File object.",
                                            success: !1
                                        });
                                    case 7:
                                        return e.next = 9, window.APP.data.api.postObjectURL();
                                    case 9:
                                        if (a = e.sent) {
                                            e.next = 12;
                                            break
                                        }
                                        return e.abrupt("return", {
                                            message: "Get post object url failed.",
                                            success: !1
                                        });
                                    case 12:
                                        return (s = new FormData).append("object", r), l = window.__WPSENV__.request({
                                            method: "POST",
                                            url: a,
                                            body: s
                                        }), c = void 0, e.prev = 16, e.next = 19, l.end();
                                    case 19:
                                        u = e.sent, c = JSON.parse(u.target.response), e.next = 26;
                                        break;
                                    case 23:
                                        return e.prev = 23, e.t0 = e.catch(16), e.abrupt("return", {
                                            message: "Upload picture failed.",
                                            success: !1
                                        });
                                    case 26:
                                        return e.next = 28, C.a.imagePreview(r);
                                    case 28:
                                        return p = e.sent, e.next = 31, new Promise((function(e) {
                                            var t = i.id,
                                                n = i.shape_tree_type;
                                            window.APP.editor.picture.change(c.uploadid, p, n, t, void 0, (function(t) {
                                                var n = t.success;
                                                e(n)
                                            })), window.APP.data.shapeManager.addDelayRenderShapeId(t)
                                        }));
                                    case 31:
                                        return d = e.sent, e.abrupt("return", {
                                            message: d ? "Change picture success" : "Change picture failed",
                                            success: d
                                        });
                                    case 33:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this, [
                                [16, 23]
                            ])
                        }))), function(e, n, o, r) {
                            return t.apply(this, arguments)
                        })
                    }]), e
                }(),
                A = n("e8d1"),
                S = n.n(A),
                R = n("ebcf"),
                _ = n("1a5c"),
                O = function() {
                    function e(t, n) {
                        u()(this, e), this.editor = t, this.data = n, this.selection = n.selection
                    }
                    return d()(e, [{
                        key: "getTable",
                        value: function(e, t) {
                            var n = t || 1,
                                o = void 0,
                                r = void 0;
                            return (o = e ? this.getTablesByRange(e) : Object(R.d)(this.data)) && o.length >= n && (r = o[n - 1]), r
                        }
                    }, {
                        key: "getTablesByRange",
                        value: function(e) {
                            var t = this.data.doc.getSubDocType(e.pos) || 0,
                                n = Object(R.d)(this.data, !0, t);
                            if (n.length) {
                                var o = n.filter((function(t) {
                                        var n = t.range,
                                            o = n.pos,
                                            r = n.len;
                                        return o <= e.pos && o + r >= e.pos + e.len
                                    })).sort((function(e, t) {
                                        var n = e.range,
                                            o = n.pos,
                                            r = n.len,
                                            i = t.range;
                                        return o + r - (i.pos + i.len)
                                    }))[0],
                                    r = o && o.layer || 1;
                                n = n.filter((function(e) {
                                    return e.layer === r
                                }))
                            }
                            var i = [];
                            return n.forEach((function(t) {
                                var n = t.range.pos,
                                    o = t.range.pos + t.range.len;
                                n <= e.pos + e.len && e.pos < o && i.push(t)
                            })), i
                        }
                    }, {
                        key: "insertTable",
                        value: function(e, t, n, o, r) {
                            return void 0 !== e && this.selection.setPosition(e.Start, e.End), this.editor.insertTable(t, n)
                        }
                    }, {
                        key: "insertTableOfStyle",
                        value: function(e, t, n, o) {
                            return this.editor.insertTableOfStyle(t, n, o, e)
                        }
                    }, {
                        key: "deleteTable",
                        value: function(e, t) {
                            if (void 0 !== e) {
                                var n = this.getTable(t, e);
                                n && (this.selection.setPosition(n.range.pos, n.range.pos + n.range.len), this.editor.deleteTable())
                            } else this.editor.deleteTable()
                        }
                    }, {
                        key: "getTableCount",
                        value: function(e) {
                            return (e ? this.getTablesByRange(e) : Object(R.d)(this.data)).length
                        }
                    }, {
                        key: "addRow",
                        value: function(e, t, n) {
                            var o = this,
                                r = this.getTable(n, e);
                            if (r) {
                                var i = void 0,
                                    a = r.lines.filter((function(e) {
                                        return !o._isRepeatHeaderRow(e)
                                    }));
                                void 0 !== t && t > 0 && t <= a.length ? (i = a[t - 1], this.selection.setPosition(i.range.pos, i.range.pos), this.editor.insertRowAbove()) : (i = a[a.length - 1], this.selection.setPosition(i.range.pos, i.range.pos), this.editor.insertRowBelow())
                            }
                        }
                    }, {
                        key: "addRowOfCustom",
                        value: function(e, t, n, o, i) {
                            var a = this,
                                s = this.getTable(o, e);
                            if (s) {
                                var l = s.lines.filter((function(e) {
                                    return !a._isRepeatHeaderRow(e)
                                }));
                                if (t > 0 && t <= l.length) {
                                    var c = l[t - 1],
                                        u = {
                                            begin: c.range.begin,
                                            end: c.range.end
                                        };
                                    return this.editor.insertCustomRow(r()({
                                        beforeRowIndex: t
                                    }, n), u, i)
                                }
                            }
                        }
                    }, {
                        key: "deleteRow",
                        value: function(e, t, n) {
                            var o = this,
                                r = this.getTable(n, e);
                            if (r) {
                                var i = void 0,
                                    a = r.lines.filter((function(e) {
                                        return !o._isRepeatHeaderRow(e)
                                    }));
                                i = void 0 !== t && t > 0 && t <= a.length ? a[t - 1] : a[a.length - 1], this.selection.setPosition(i.range.pos, i.range.pos), this.editor.deleteRow()
                            }
                        }
                    }, {
                        key: "addColumn",
                        value: function(e, t, n) {
                            var o = this.getTable(n, e);
                            if (o) {
                                var r = o.lines[0];
                                if (void 0 !== t && t > 0 && t <= r.tablecells.length) {
                                    var i = r.tablecells[t - 1].range.pos;
                                    this.selection.setPosition(i, i), this.editor.insertColumnLeft()
                                } else {
                                    var a = r.tablecells[r.tablecells.length - 1].range.pos;
                                    this.selection.setPosition(a, a), this.editor.insertColumnRight()
                                }
                            }
                        }
                    }, {
                        key: "deleteColumn",
                        value: function(e, t, n) {
                            var o = this.getTable(n, e);
                            if (o) {
                                var r = o.lines[0],
                                    i = void 0;
                                if (!(i = void 0 !== t && t > 0 && t <= r.tablecells.length ? r.tablecells[t - 1] : r.tablecells[r.tablecells.length - 1])) return;
                                var a = i.range.pos;
                                this.selection.setPosition(a, a), this.editor.deleteColumn()
                            }
                        }
                    }, {
                        key: "setRowHeight",
                        value: function(e, t, n, o, r) {
                            var i = this,
                                a = void 0;
                            if (r) {
                                var s = this.getRows(r, e);
                                void 0 !== t && t > 0 && t <= s.length && (a = s[t - 1])
                            } else {
                                var l = this.getTable(r, e);
                                if (l) {
                                    var c = l.lines.filter((function(e) {
                                        return !i._isRepeatHeaderRow(e)
                                    }));
                                    a = void 0 !== t && t > 0 && t <= c.length ? c[t - 1] : c[c.length - 1]
                                }
                            }
                            a && (this.selection.setPosition(a.range.pos, a.range.pos + a.range.len), this.editor.adjustRow(a.range.pos, Object(k.c)(n)))
                        }
                    }, {
                        key: "setColumnWidth",
                        value: function(e, t, n, o, r) {
                            var i = this.getTable(r, e);
                            if (i) {
                                var a = i.lines[0],
                                    s = void 0;
                                if (void 0 !== t && t > 0 && t <= a.tablecells.length && (s = a.tablecells[t - 1]), !s) return;
                                var l = s.range.pos;
                                this.selection.setPosition(l, l);
                                var c = s.rect.width - Object(k.c)(n);
                                this.editor.adjustColumn(l, 0, t - 1, c)
                            }
                        }
                    }, {
                        key: "setInsideLineStyle",
                        value: function(e, t, n, o) {
                            var r = this.selection.getNormalRange(),
                                i = {
                                    lineStyle: o
                                };
                            this.editor.setCellsBorderStyle(r.pos, e, t - 1, n - 1, i)
                        }
                    }, {
                        key: "setInsideLineWidth",
                        value: function(e, t, n, o) {
                            var r = this.selection.getNormalRange(),
                                i = {
                                    lineWidth: o
                                };
                            this.editor.setCellsBorderStyle(r.pos, e, t - 1, n - 1, i)
                        }
                    }, {
                        key: "setInsideColorIndex",
                        value: function(e, t, n, o) {
                            var r = this.selection.getNormalRange(),
                                i = {
                                    colorIdx: o
                                };
                            this.editor.setCellsBorderStyle(r.pos, e, t - 1, n - 1, i)
                        }
                    }, {
                        key: "getTableRange",
                        value: function(e, t) {
                            var n = this.getTable(t, e);
                            return n && n.range
                        }
                    }, {
                        key: "isRangeContainLine",
                        value: function(e, t) {
                            var n = !1;
                            if (t) {
                                var o = t.range.pos,
                                    r = t.range.pos + t.range.len;
                                n = !!(e.pos <= o && e.pos + e.len >= r)
                            }
                            return n
                        }
                    }, {
                        key: "getRows",
                        value: function(e, t) {
                            var n = this,
                                o = [],
                                r = [],
                                i = this.getTable(e, t);
                            return i && o.push(i), o.forEach((function(o) {
                                var i = o.lines;
                                i.forEach((function(o, a) {
                                    if (!n._isRepeatHeaderRow(o))
                                        if (t) r.push(o);
                                        else {
                                            var s = o.range.pos,
                                                l = o.range.pos + o.range.len,
                                                c = e.pos + e.len;
                                            (s < c || s == c && !n.isRangeContainLine(e, i[a - 1])) && e.pos < l && r.push(o)
                                        }
                                }))
                            })), r
                        }
                    }, {
                        key: "getRowCount",
                        value: function(e, t) {
                            return this.getRows(t, e).length
                        }
                    }, {
                        key: "getRowRange",
                        value: function(e, t, n) {
                            var o = this,
                                r = void 0;
                            if (n) {
                                var i = this.getRows(n, e);
                                void 0 !== t && t > 0 && t <= i.length && (r = i[t - 1])
                            } else {
                                var a = this.getTable(n, e);
                                if (a) {
                                    var s = a.lines.filter((function(e) {
                                        return !o._isRepeatHeaderRow(e)
                                    }));
                                    void 0 !== t && t > 0 && t <= s.length && (r = s[t - 1])
                                }
                            }
                            return r && r.range
                        }
                    }, {
                        key: "getRangeRowCells",
                        value: function(e, t, n) {
                            var o = this,
                                r = arguments.length > 3 && void 0 !== arguments[3] && arguments[3],
                                i = [],
                                a = n || this.getTable(t, e);
                            if (a) {
                                var s = function(e, t) {
                                        return e.pos < t.pos + t.len && e.pos + e.len > t.pos || !e.len && e.pos == t.pos
                                    },
                                    l = function(e, t) {
                                        return e ? t.find((function(t) {
                                            return s(t, e)
                                        })) : void 0
                                    },
                                    c = function(e) {
                                        return o._getSpecTableTapx(e).cellDatas.map((function(e) {
                                            return {
                                                pos: e.begin,
                                                len: e.end - e.begin
                                            }
                                        }))
                                    },
                                    u = [].concat(this.data.getSelCellRanges(t.pos, t.pos + t.len)).map((function(e) {
                                        return {
                                            pos: Math.min(e.begin, e.end),
                                            len: Math.abs(e.end - e.begin)
                                        }
                                    }));
                                a.lines.forEach((function(e) {
                                    if (!o._isRepeatHeaderRow(e)) {
                                        var t = e.range,
                                            n = l(t, u);
                                        if (n) {
                                            var a = void 0,
                                                p = [];
                                            i.push(p), e.tablecells.forEach((function(e, o) {
                                                var i = e.range;
                                                a = a || i ? a : c(t.pos);
                                                var l = i || a[o];
                                                s(n, l) ? p.push(e) : r && p.push(void 0)
                                            }))
                                        }
                                    }
                                }))
                            }
                            return i
                        }
                    }, {
                        key: "getColumnCount",
                        value: function(e, t) {
                            var n = 0,
                                o = this.getTable(t, e);
                            if (o)
                                if (e) n = Math.max.apply(Math, a()(o.lines.map((function(e) {
                                    return e.tablecells.length
                                }))));
                                else {
                                    var r = this.getRangeRowCells(e, t, o);
                                    r.length && (n = Math.max.apply(Math, a()(r.map((function(e) {
                                        return e.length
                                    })))))
                                } return n
                        }
                    }, {
                        key: "getCells",
                        value: function(e, t, n) {
                            var o = this,
                                r = [],
                                i = this.getTable(t, e);
                            if (!i) return r;
                            if (n && n.rowIndex) {
                                var a = void 0;
                                if (e) a = i.lines.filter((function(e) {
                                    return !o._isRepeatHeaderRow(e)
                                }))[n.rowIndex - 1];
                                else a = this.getRows(t, e)[n.rowIndex - 1];
                                a && a.tablecells.forEach((function(e) {
                                    return e.range && r.push(e)
                                }))
                            } else if (n && n.columnIndex) {
                                var s = void 0;
                                if (e) s = n.columnIndex;
                                else {
                                    var l = this.getRangeRowCells(e, t, i, !0);
                                    if (l.length) {
                                        var c = [];
                                        l.forEach((function(e) {
                                            var t = e.reduce((function(e, t, n) {
                                                return t && e.push(n + 1), e
                                            }), []);
                                            c = t.length > c.length ? t : c
                                        })), s = c[n.columnIndex - 1]
                                    }
                                }
                                s && i.lines.forEach((function(e) {
                                    if (!o._isRepeatHeaderRow(e)) {
                                        var t = e.tablecells[s - 1];
                                        t && t.range && r.push(t)
                                    }
                                }))
                            } else {
                                var u = this.getRangeRowCells(e, t, i);
                                u.length && u.forEach((function(e) {
                                    e.forEach((function(e) {
                                        return e && e.range && r.push(e)
                                    }))
                                }))
                            }
                            return r
                        }
                    }, {
                        key: "getCellCount",
                        value: function(e, t, n) {
                            return this.getCells(e, t, n).length
                        }
                    }, {
                        key: "getCell",
                        value: function(e, t, n, o) {
                            return this.getCells(e, t, n)[o - 1]
                        }
                    }, {
                        key: "getCellRange",
                        value: function(e, t, n, o) {
                            var r = this.getCell(e, t, n, o);
                            return r && (r.isBrokenAfter && r.cell_page ? r.cell_page.bodyRange : r.range)
                        }
                    }, {
                        key: "_getSpecTableTapx",
                        value: function(e) {
                            return this.data.doc.getDataLogic("final").specTable.getTapx(e)
                        }
                    }, {
                        key: "getPadding",
                        value: function(e, t, n, o) {
                            var r = {
                                    top: void 0,
                                    bottom: void 0,
                                    left: void 0,
                                    right: void 0
                                },
                                i = void 0;
                            if (n) {
                                var a = this.getCellRange(e, t, n, o);
                                if (!a) return r;
                                i = a.pos
                            } else {
                                var s = this.getTable(t, e);
                                if (!s) return r;
                                i = s.range.pos
                            }
                            var l = this._getSpecTableTapx(i);
                            if (!l.prop || !l.prop.table_row) return r;
                            var c = l.prop.table_row,
                                u = c.defCellInnerMarginTop,
                                p = c.defCellInnerMarginBottom,
                                d = c.defCellInnerMarginLeft,
                                h = c.defCellInnerMarginRight;
                            return Object.assign(r, {
                                top: Object(k.i)(u),
                                bottom: Object(k.i)(p),
                                left: Object(k.i)(d),
                                right: Object(k.i)(h)
                            }), r
                        }
                    }, {
                        key: "getVerticalAlignment",
                        value: function(e, t, n, o) {
                            var r = -1;
                            if (n) {
                                var i = this.getCellRange(e, t, n, o || 1);
                                if (i) {
                                    var a = this.data.doc.getDataLogic("final").specTable.collectTapxs(i.pos, i.len)[0],
                                        s = a && a.cellDatas,
                                        l = s && a.cells[s.findIndex((function(e) {
                                            return e.begin === i.pos
                                        }))];
                                    l && (r = l.vertAlign)
                                }
                            } else t && (r = this.selection.selInfo.getVerticalAlignment());
                            return r
                        }
                    }, {
                        key: "setVerticalAlignment",
                        value: function(e, t, n, o, r, i) {
                            if (o) {
                                var a = void 0;
                                if (r) {
                                    if (!(a = this.getCellRange(e, t, o, r))) throw new Error("the cell is not found")
                                } else {
                                    var s = this.getCells(e, t, o);
                                    if (!s.length) throw new Error("the cells is not found");
                                    var l = s[0],
                                        c = s[s.length - 1];
                                    a = {
                                        pos: l.pos,
                                        len: c.pos + c.len - l.pos
                                    }
                                }
                                this.selection.setPosition(a.pos, a.pos + a.len)
                            }
                            this.editor.setTableCellAlignment(0, n, i)
                        }
                    }, {
                        key: "merge",
                        value: function(e, t) {
                            var n = e && e.range,
                                o = e && t.range;
                            if (!n || !o || n.pos === o.pos) throw new Error("Cannot Merge, please check these cells");
                            if (!Object(_.l)(this.data.doc, n.pos, o.pos)) throw new Error("Cannot Merge, these cells are not in the same table");
                            var r = {
                                start: n.pos > o.pos ? o.pos : n.pos,
                                end: n.pos > o.pos ? n.pos + n.len : o.pos + o.len
                            };
                            return this.selection.setPosition(r.start, r.end), this.editor.mergeTableCells()
                        }
                    }, {
                        key: "split",
                        value: function(e, t, n, o) {
                            if (!e || !e.length) throw new Error("Cannot Split, please check these cells");
                            var r = e.reduce((function(e, t) {
                                    var n = t.range;
                                    return [Math.min(e[0], n.pos), Math.max(e[1], n.pos + n.len)]
                                }), [1 / 0, -1 / 0]),
                                i = S()(r, 2),
                                a = i[0],
                                s = i[1];
                            return this.selection.setPosition(a, s), this.editor.splitTableCells()
                        }
                    }, {
                        key: "_isRepeatHeaderRow",
                        value: function(e) {
                            return !e.isHeaderRow && e.isHeaderRowProp
                        }
                    }]), e
                }(),
                x = n("4a1f"),
                D = n("f9c9"),
                M = function() {
                    function e(t, n) {
                        var o = this;
                        u()(this, e), this.init = !1, this.callbackArray = [], this.callFunc = function(e) {
                            if (o.isFunc(o.shouldExec) && !1 === o.shouldExec()) return !1;
                            var t = o.convertArgs ? o.convertArgs(e) : e;
                            o.callbackArray.forEach((function(e) {
                                o.isFunc(e) && e(t)
                            }))
                        }, this.bind = function(e) {
                            if (!1 === o.init) {
                                if (o.isFunc(o.shouldBind))
                                    if (!1 === o.shouldBind()) return !1;
                                o.realCallFunc = o.realCallFunc || (Number.isInteger(o.throttle) && o.throttle > 0 ? window.utils.Lodash.throttle(o.callFunc.bind(o), o.throttle) : o.callFunc), o.bindEvents.forEach((function(e) {
                                    window.addEventListener(e, o.realCallFunc)
                                })), o.callbackArray.push(e), o.init = !0
                            } else - 1 !== o.callbackArray.indexOf(e) ? console.error("方法已绑定，请勿重复绑定") : o.callbackArray.push(e)
                        }, this.unbind = function(e) {
                            var t = o.callbackArray.indexOf(e); - 1 === t ? console.warn("方法未绑定，解绑无效") : (o.callbackArray.splice(t, 1), 0 === o.callbackArray.length && (o.bindEvents.forEach((function(e) {
                                window.removeEventListener(e, o.realCallFunc)
                            })), o.init = !1))
                        };
                        var r = n.convertArgs,
                            i = n.shouldBind,
                            a = n.shouldExec,
                            s = n.throttle;
                        "string" == typeof t ? this.bindEvents = [t] : Array.isArray(t) ? 0 === t.length ? console.error("bindEvents必须是非空的字符串或数组") : this.bindEvents = t : console.error("bindEvens必须是字符串或数组"), this.convertArgs = r, this.shouldBind = i, this.shouldExec = a, this.throttle = s
                    }
                    return d()(e, [{
                        key: "isFunc",
                        value: function(e) {
                            return "function" == typeof e
                        }
                    }]), e
                }(),
                j = x.isMobile,
                N = function() {
                    function e(t, n) {
                        var o = this;
                        u()(this, e), this.initPageInfoChangeEvent = function() {
                            return new M([f.a.names.DOC_SELECTION_CHANGED, f.a.names.DOC_WORKSPACE_SCROLL], {
                                convertArgs: function() {
                                    return o.data.selection.selInfo.getCurrentWordInfo().pageIndex
                                },
                                shouldBind: function() {
                                    var e = !o.app.isWebMode() && !j;
                                    return e || console.warn("当前模式无法监听页码变化"), e
                                },
                                shouldExec: function() {
                                    var e = o.data.selection.selInfo.getCurrentWordInfo().pageIndex,
                                        t = !1;
                                    return Number.isInteger(o.prePageIndex) && (t = o.prePageIndex === e), o.prePageIndex = e, !t
                                },
                                throttle: 500
                            })
                        }, this.app = t, this.data = n, this.checkPreviewLimit = window.utils.Lodash.throttle(this._checkPreviewLimit, 500).bind(this), this.pageInfoChangeEvent = this.initPageInfoChangeEvent()
                    }
                    return d()(e, [{
                        key: "clearAll",
                        value: function() {
                            this.forceTypoAll = !1, this.jumpExecuting = {}, this.onPreviewPagesLimitCbArray = []
                        }
                    }, {
                        key: "_getPageNum",
                        value: function() {
                            var e = this.data.typoinfo,
                                t = e.stablePageCount,
                                n = e.isTypoEnd;
                            if (!n && !this.forceTypoAll) {
                                var o = this.data.doc.getSubDocRange(0).len;
                                Object(D.i)(o), this.forceTypoAll = !0
                            }
                            return {
                                pageNum: t,
                                isTypoEnd: n
                            }
                        }
                    }, {
                        key: "getPageNum",
                        value: function() {
                            var e = this;
                            if (this.app.isWebMode() || j) throw new Error("该接口不支持移动端及不分页模式");
                            return new Promise((function(t) {
                                var n = setInterval((function() {
                                    var o = e._getPageNum(),
                                        r = o.pageNum;
                                    !0 === o.isTypoEnd && (clearInterval(n), t(r))
                                }), 100)
                            }))
                        }
                    }, {
                        key: "jumpToPage",
                        value: function(e) {
                            var t = this;
                            if (this.app.isWebMode() || j) throw new Error("该接口不支持移动端及不分页模式");
                            return this.cancelJumpToPage(), this.jumpExecuting = this.jumpExecuting || {}, new Promise((function(n) {
                                var o = t.jumpToPageKey = Math.random();
                                t.jumpExecuting[t.jumpToPageKey] = !0, Object(D.h)(e, (function(e) {
                                    if (-1 !== e) {
                                        var r = t.data.typoinfo.outer_rects[e - 1].top,
                                            i = t.app.workspace.config.zoom || 1;
                                        t.app.workspace.scrollerHelper.toY(r * i)
                                    }
                                    t.jumpExecuting[o] = !1, n(e)
                                }), (function() {
                                    return t.jumpExecuting[o]
                                }))
                            }))
                        }
                    }, {
                        key: "cancelJumpToPage",
                        value: function() {
                            return this.jumpExecuting = this.jumpExecuting || {}, !0 === this.jumpExecuting[this.jumpToPageKey] && (this.jumpExecuting[this.jumpToPageKey] = !1, !0)
                        }
                    }, {
                        key: "onCurrentPageChange",
                        value: function(e) {
                            this.pageInfoChangeEvent.bind(e)
                        }
                    }, {
                        key: "offCurrentPageChange",
                        value: function(e) {
                            this.pageInfoChangeEvent.unbind(e)
                        }
                    }, {
                        key: "_checkPreviewLimit",
                        value: function() {
                            if (this.data.doc.previewPages > 0) {
                                var e = 0,
                                    t = this.data.doc.previewPages;
                                if (this.app.isWebMode() || j) {
                                    var n = this.data.getPages();
                                    if (n > 0) {
                                        var o = this.data.getPageRange(n),
                                            r = this.app.data.doc.concernRanges[0].len;
                                        o.end >= r && (e = n - 1)
                                    }
                                } else {
                                    var i = this.data.selection.selInfo.getCurrentWordInfo();
                                    t === i.pageIndex && (e = i.pageIndex)
                                }
                                if (e > 0) {
                                    var a = this.data.getPageOuterRect(e),
                                        s = this.app.viewUIL.getTypoUpdateRect();
                                    !this.previewCB && s.bottom > a.bottom ? (this.previewCB = !0, this.onPreviewPagesLimitCbArray.forEach((function(e) {
                                        "function" == typeof e && e(t)
                                    }))) : this.previewCB = !1
                                }
                            }
                        }
                    }, {
                        key: "onPreviewPagesLimit",
                        value: function(e) {
                            this.onPreviewPagesLimitCbArray = this.onPreviewPagesLimitCbArray || [], 0 === this.onPreviewPagesLimitCbArray.length && window.addEventListener(f.a.names.DOC_WORKSPACE_SCROLL, this.checkPreviewLimit), this.onPreviewPagesLimitCbArray.push(e)
                        }
                    }, {
                        key: "hasPage",
                        value: function(e) {
                            var t = window.innerHeight,
                                n = Math.max("number" != typeof e || isNaN(e) ? 0 : e, 1) * t;
                            return new Promise((function(e) {
                                Object(D.j)(n, (function(n) {
                                    var o = Math.floor(n / t) + 1;
                                    e(o)
                                }))
                            }))
                        }
                    }, {
                        key: "getWordStat",
                        value: function() {
                            var e = window.APP.data.wordStat;
                            return {
                                wordCount: e.wordCount,
                                fareastCharCount: e.fareastCharCount
                            }
                        }
                    }]), e
                }(),
                L = n("b4e1"),
                B = function() {
                    function e(t, n) {
                        u()(this, e), this.app = t, this.data = n
                    }
                    var t;
                    return d()(e, [{
                        key: "replaceBookmarkContent",
                        value: (t = l()(regeneratorRuntime.mark((function e(t) {
                            var n, o = this;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return n = [], t.forEach((function(e) {
                                            if ("url" === e.type) {
                                                var t = new Promise((function(t, n) {
                                                    o.app.workspace.bookmarksManager.getFileDownloadId(e.value).then((function(o) {
                                                        o ? (e.value = o, e.type = "mimeDataID", t()) : n("promise reject: replace bookmark content: downloadid error")
                                                    }))
                                                }));
                                                n.push(t)
                                            }
                                        })), e.next = 4, new Promise((function(e, r) {
                                            window.addEventListener(f.a.names.DOC_REPLACE_RESULT, (function t(n) {
                                                n.detail.forEach((function(t) {
                                                    "replaceBookmarkContent" === t.cmdName && 0 === t.error ? e(t.error) : r(t.error)
                                                })), window.removeEventListener(f.a.names.DOC_REPLACE_RESULT, t)
                                            })), Promise.all(n).then((function() {
                                                o.app.editor.replaceBookmarkContent(t) || r()
                                            }))
                                        })).then((function() {
                                            return !0
                                        })).catch((function() {
                                            return !1
                                        }));
                                    case 4:
                                        return e.abrupt("return", e.sent);
                                    case 5:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return t.apply(this, arguments)
                        })
                    }, {
                        key: "getBookmarkText",
                        value: function(e) {
                            var t = this.data.doc.bookmarks.map[e];
                            if (t) {
                                var n = this.data.doc.datalogics.final.specHidden.getText(t.pos, t.len);
                                return n && n.text ? n.text : ""
                            }
                        }
                    }, {
                        key: "getAllBookmarks",
                        value: function() {
                            return this.app.workspace.bookmarksManager.getBookmarks().map((function(e) {
                                var t = e.name,
                                    n = e.pos;
                                return {
                                    name: t,
                                    begin: n,
                                    end: n + e.len
                                }
                            }))
                        }
                    }, {
                        key: "getBookmarksCount",
                        value: function() {
                            return this.app.workspace.bookmarksManager.getBookmarks().length
                        }
                    }, {
                        key: "deleteBookmark",
                        value: function(e, t) {
                            this.app.editor.deleteBookmark({
                                name: e
                            }, t)
                        }
                    }, {
                        key: "insertBookmark",
                        value: function(e, t) {
                            var n = this.checkBookmarkName(e);
                            n && this.app.editor.insertBookmark(n, t)
                        }
                    }, {
                        key: "checkBookmarkName",
                        value: function(e) {
                            var t = Object(L.i)(e);
                            t.length > 40 && x.isSafari && (t = t.substring(0, 40));
                            var n = Object(L.c)(t),
                                o = Object(L.e)(t.substring(1));
                            if (n && o) {
                                var r = this.app.workspace.bookmarksManager.getBookmarks();
                                if (r.length > 0)
                                    for (var i = 0; i < r.length; i++)
                                        if (r[i].name === t) return !1;
                                return t
                            }
                            return !1
                        }
                    }, {
                        key: "locateBookMark",
                        value: function(e) {
                            var t = this.app.workspace.bookmarksManager.getBookmarks().find((function(t) {
                                return t.name === e
                            }));
                            t && this.app.workspace.bookmarksManager.debouncePosBookmark(t)
                        }
                    }, {
                        key: "exists",
                        value: function(e) {
                            return !!this.data.doc.bookmarks.map[e]
                        }
                    }, {
                        key: "bookmarkBegin",
                        value: function(e) {
                            var t = this.data.doc.bookmarks.map[e];
                            return window.__CONFIG__.wps.enableNewBookmarkOpenApi ? this.app.workspace.bookmarksManager.adjustByPrivateData(t).start : t.begin
                        }
                    }, {
                        key: "bookmarkEnd",
                        value: function(e) {
                            var t = this.data.doc.bookmarks.map[e];
                            return window.__CONFIG__.wps.enableNewBookmarkOpenApi ? this.app.workspace.bookmarksManager.adjustByPrivateData(t).end : t.end
                        }
                    }, {
                        key: "bookmarkStoryType",
                        value: function(e) {
                            var t = this.data.doc.bookmarks.map[e];
                            return this.app.data.doc.getSubDocType(t.pos)
                        }
                    }, {
                        key: "setDefaultSorting",
                        value: function(e) {
                            var t = 0 === e ? L.f.rankByName : L.f.rankByDocPos;
                            f.a.dispatchEvent(f.a.bookmark.ON_BOOKMARKS_SORT, {
                                radioValue: t
                            })
                        }
                    }, {
                        key: "getDefaultSorting",
                        value: function() {
                            return this.app.workspace.bookmarksManager.getSort() === L.f.rankByDocPos ? 1 : 0
                        }
                    }, {
                        key: "checkIsInFooter",
                        value: function(e) {
                            var t = this.data.doc.bookmarks.map[e],
                                n = window.APP.data.typoinfo.layout_pages[0].footer;
                            if (!n) return !1;
                            var o = n.range,
                                r = t.begin,
                                i = t.end;
                            return r === i ? r >= o.pos && r < o.pos + o.len : r < o.pos + o.len && i > o.pos
                        }
                    }, {
                        key: "bookmarkColumn",
                        value: function(e) {
                            var t = this.data.doc.bookmarks.map[e];
                            if (t && t.data && t.data.private && t.data.private.column) {
                                var n = t.data.private.column;
                                if (n.start > 0 && n.start === n.end) return !0
                            }
                            return !1
                        }
                    }]), e
                }(),
                F = function() {
                    function e(t, n) {
                        u()(this, e), this.initDocMapPanelChangeEvent = function() {
                            return new M([f.a.docmap.ON_PANEL_CLOSE, f.a.docmap.ON_PANEL_OPEN], {
                                convertArgs: function(e) {
                                    return e.type === f.a.docmap.ON_PANEL_OPEN
                                },
                                shouldBind: function() {
                                    return x.isMobile && console.warn("移动端不支持监听目录面板"), !x.isMobile
                                }
                            })
                        }, this.initDocMapUpdatedEvent = function() {
                            return new M([f.a.docmap.INIT, f.a.docmap.INSERTED, f.a.docmap.DELETED, f.a.docmap.MODIFIED, f.a.docmap.AUTONUM_CHANGED], {})
                        }, this.app = t, this.data = n, this.docMapPaneChangeEvent = this.initDocMapPanelChangeEvent(), this.docMapUpdatedEvent = this.initDocMapUpdatedEvent()
                    }
                    return d()(e, [{
                        key: "getDocmapTree",
                        value: function() {
                            try {
                                this.docMapApi.prepare();
                                for (var e = this.docMapApi.items, t = [], n = [], o = 0; o < e.length; o++) {
                                    var i = e[o],
                                        a = r()({}, i, {
                                            displayText: i.text,
                                            children: []
                                        });
                                    for (i.listString && (a.displayText = "" + i.listString + i.text); n.length > 0 && n[n.length - 1].level >= a.level;) n.pop();
                                    0 === n.length ? t.push(a) : n[n.length - 1].children.push(a), n.push(a)
                                }
                                return t
                            } catch (e) {
                                return []
                            }
                        }
                    }, {
                        key: "hasDocMap",
                        value: function() {
                            var e = this;
                            return new Promise((function(t) {
                                if (x.isMobile || !e.docMapApi) t(!1);
                                else if (e.docMapApi.hasItems()) t(!0);
                                else {
                                    var n = function n() {
                                        e.docMapApi.hasItems() && (window.removeEventListener(f.a.docmap.INIT, n), window.removeEventListener(f.a.docmap.INSERTED, n), t(!0))
                                    };
                                    window.addEventListener(f.a.docmap.INIT, n), window.addEventListener(f.a.docmap.INSERTED, n)
                                }
                            }))
                        }
                    }, {
                        key: "onDocMapPanelChange",
                        value: function(e) {
                            this.docMapPaneChangeEvent.bind(e)
                        }
                    }, {
                        key: "offDocMapPanelChange",
                        value: function(e) {
                            this.docMapPaneChangeEvent.unbind(e)
                        }
                    }, {
                        key: "onDocMapUpdated",
                        value: function(e) {
                            this.docMapApi.prepare(), this.docMapUpdatedEvent.bind(e)
                        }
                    }, {
                        key: "offDocMapUpdated",
                        value: function(e) {
                            this.docMapUpdatedEvent.unbind(e)
                        }
                    }, {
                        key: "docMapApi",
                        get: function() {
                            try {
                                return this.app.services.docmapManager
                            } catch (e) {
                                return null
                            }
                        }
                    }]), e
                }(),
                H = function() {
                    function e(e) {
                        this.app = e
                    }
                    return e.prototype.getOnlineCooperatorList = function() {
                        var e = this.app.data.selection.selCoop.onLineCooperators,
                            t = [];
                        return e.forEach((function(e) {
                            t.push({
                                userName: e.name,
                                avatar: e.avatar
                            })
                        })), Promise.resolve(t)
                    }, e
                }(),
                W = n("ef68"),
                V = n("9611"),
                U = n("54ac"),
                G = n("2c4e");

            function K(e) {
                return void 0 === e && (e = 1e4),
                    function(t, n, o) {
                        var r = o.value;
                        return o.value = function() {
                            for (var t = [], o = 0; o < arguments.length; o++) t[o] = arguments[o];
                            return Object(W.__awaiter)(this, void 0, void 0, (function() {
                                return Object(W.__generator)(this, (function(o) {
                                    return [2, Promise.race([r.apply(this, t), new Promise((function(t, o) {
                                        setTimeout((function() {
                                            o(new Error("interface timeout: ".concat(n, " method execution exceeds ").concat(e, "ms")))
                                        }), e)
                                    }))])]
                                }))
                            }))
                        }, o
                    }
            }
            var z, Y = function() {
                    function e(e) {
                        this.hyperlinkIndex = e
                    }
                    return e.prototype.getHyperlink = function() {
                        return Object(W.__awaiter)(this, void 0, void 0, (function() {
                            return Object(W.__generator)(this, (function(e) {
                                switch (e.label) {
                                    case 0:
                                        return [4, window.APP.openApi.hyperlink.getHyperlink(this.hyperlinkIndex)];
                                    case 1:
                                        return [2, e.sent()]
                                }
                            }))
                        }))
                    }, e.prototype.getDisplayText = function() {
                        return Object(W.__awaiter)(this, void 0, void 0, (function() {
                            return Object(W.__generator)(this, (function(e) {
                                switch (e.label) {
                                    case 0:
                                        return [4, this.getHyperlink()];
                                    case 1:
                                        return [4, e.sent().getDisplayText()];
                                    case 2:
                                        return [2, e.sent()]
                                }
                            }))
                        }))
                    }, e.prototype.setDisplayText = function(e) {
                        return Object(W.__awaiter)(this, void 0, void 0, (function() {
                            var t, n;
                            return Object(W.__generator)(this, (function(o) {
                                switch (o.label) {
                                    case 0:
                                        return null == e ? [2] : [4, this.getHyperlink()];
                                    case 1:
                                        return [4, (t = o.sent()).getLinkAddress()];
                                    case 2:
                                        return n = o.sent(), [4, t.editLink({
                                            address: n,
                                            textToDisplay: e
                                        })];
                                    case 3:
                                        return o.sent(), [2]
                                }
                            }))
                        }))
                    }, e.prototype.getAddress = function() {
                        return Object(W.__awaiter)(this, void 0, void 0, (function() {
                            return Object(W.__generator)(this, (function(e) {
                                switch (e.label) {
                                    case 0:
                                        return [4, this.getHyperlink()];
                                    case 1:
                                        return [4, e.sent().getLinkAddress()];
                                    case 2:
                                        return [2, e.sent()]
                                }
                            }))
                        }))
                    }, e.prototype.setAddress = function(e) {
                        return Object(W.__awaiter)(this, void 0, void 0, (function() {
                            var t, n;
                            return Object(W.__generator)(this, (function(o) {
                                switch (o.label) {
                                    case 0:
                                        return null == e ? [2] : [4, this.getHyperlink()];
                                    case 1:
                                        return [4, (t = o.sent()).getDisplayText()];
                                    case 2:
                                        return n = o.sent(), [4, t.editLink({
                                            address: e,
                                            textToDisplay: n
                                        })];
                                    case 3:
                                        return o.sent(), [2]
                                }
                            }))
                        }))
                    }, Object(W.__decorate)([K(1e4)], e.prototype, "getHyperlink", null), Object(W.__decorate)([K(1e4)], e.prototype, "getDisplayText", null), Object(W.__decorate)([K(1e4)], e.prototype, "setDisplayText", null), Object(W.__decorate)([K(1e4)], e.prototype, "getAddress", null), Object(W.__decorate)([K(1e4)], e.prototype, "setAddress", null), e
                }(),
                J = function() {
                    function e(e) {
                        this.begin = e.begin, this.len = e.len, this.codeBegin = e.codeBegin, this.codeEnd = e.codeEnd, this.resultBegin = e.resultBegin, this.resultEnd = e.resultEnd
                    }
                    return e.prototype.getDisplayText = function() {
                        return Object(W.__awaiter)(this, void 0, Promise, (function() {
                            var e = this;
                            return Object(W.__generator)(this, (function(t) {
                                return [2, this.getFieldText().then((function(t) {
                                    return t.slice(e.resultBegin - e.begin, e.resultEnd - e.begin)
                                }))]
                            }))
                        }))
                    }, e.prototype.getLinkAddress = function() {
                        return Object(W.__awaiter)(this, void 0, Promise, (function() {
                            var e = this;
                            return Object(W.__generator)(this, (function(t) {
                                return [2, this.getFieldText().then((function(t) {
                                    var n = t.slice(e.codeBegin - e.begin, e.codeEnd + 1 - e.begin),
                                        o = Object(U.l)(n);
                                    return o.params[0] ? o.params[0] : ""
                                }))]
                            }))
                        }))
                    }, e.prototype.editLink = function(e) {
                        return Object(W.__awaiter)(this, void 0, Promise, (function() {
                            var t, n, o = this;
                            return Object(W.__generator)(this, (function(r) {
                                switch (r.label) {
                                    case 0:
                                        return e.address || e.textToDisplay ? [4, this.getDisplayText()] : [2];
                                    case 1:
                                        return t = r.sent(), [4, this.getLinkAddress()];
                                    case 2:
                                        return n = r.sent(), [2, new Promise((function(r, i) {
                                            var a = e.address,
                                                s = void 0 === a ? n : a,
                                                l = e.textToDisplay,
                                                c = void 0 === l ? t : l,
                                                u = {
                                                    name: "editHyperlink",
                                                    param: {
                                                        pos: o.begin,
                                                        len: o.len,
                                                        address: s,
                                                        textToDisplay: c,
                                                        _textToDisplay: Object(V.d)(t)
                                                    },
                                                    cb: function(e) {
                                                        e.success ? r() : i()
                                                    }
                                                };
                                            window.APP.editor.cmdExecutor.exec(u) || i()
                                        }))]
                                }
                            }))
                        }))
                    }, e.prototype.getFieldText = function() {
                        return Object(W.__awaiter)(this, void 0, Promise, (function() {
                            var e, t, n = this;
                            return Object(W.__generator)(this, (function(o) {
                                if (this.fieldText) return [2, this.fieldText];
                                e = !1;
                                try {
                                    (t = window.APP.data.doc.getBodyRange(this.begin)).begin <= this.begin && t.end >= this.begin + this.len && (e = !0)
                                } catch (e) {}
                                return [2, new Promise((function(t, o) {
                                    if (e) {
                                        var r = window.APP.data.doc.getText(n.begin, n.len);
                                        t(r)
                                    } else window.APP.data.api.queryCommandBlock("getText", {
                                        rgs: [{
                                            pos: n.begin,
                                            len: n.len
                                        }]
                                    }, (function(e) {
                                        if (e.success) {
                                            var n = e.result.text[0].string;
                                            t(n)
                                        } else o()
                                    }))
                                })).then((function(e) {
                                    return n.fieldText = e, n.fieldText
                                }))]
                            }))
                        }))
                    }, e
                }(),
                q = function() {
                    function e(e, t) {
                        this.app = e, this.data = t
                    }
                    return e.prototype.insertHyperLink = function(e, t) {
                        this.app.editor.insertHyperlink({
                            textToDisplay: t,
                            address: e
                        })
                    }, e.prototype.insertCustomHyperLink = function(e, t) {
                        var n = e || {},
                            o = n.text,
                            r = n.param,
                            i = n.beforeSpaceNum,
                            a = n.afterSpaceNum,
                            s = r || {},
                            l = s.type,
                            c = s.extraAttrs,
                            u = s.classes,
                            p = {
                                address: "kw:".concat(u, "?type=").concat(l, "&extraAttrs=").concat(c),
                                textToDisplay: o,
                                ranges: [t],
                                beforeSpaceNum: i,
                                afterSpaceNum: a
                            };
                        this.app.editor.insertCustomHyperlink(p)
                    }, e.prototype.getAllHyperLinks = function() {
                        var e = this.data.doc.fields.getAllFields(),
                            t = [];
                        return e.forEach((function(e) {
                            "HYPERLINK" === e.type && t.push(new J(e))
                        })), Promise.resolve(t)
                    }, e.prototype.getHyperlink = function(e) {
                        return this.getAllHyperLinks().then((function(t) {
                            return t[e]
                        }))
                    }, e.prototype.getHyperLinksInRangeMap = function(e) {
                        return Object(W.__awaiter)(this, void 0, void 0, (function() {
                            var t, n;
                            return Object(W.__generator)(this, (function(o) {
                                switch (o.label) {
                                    case 0:
                                        return [4, this.getAllHyperLinks()];
                                    case 1:
                                        return t = o.sent(), n = [], t.forEach((function(t, o) {
                                            t.begin >= e.pos && t.begin <= e.end && n.push(o)
                                        })), [2, n]
                                }
                            }))
                        }))
                    }, e.prototype.onPasteHyperlink = function(e) {
                        return Object(W.__awaiter)(this, void 0, void 0, (function() {
                            var t, n, o, r, i, a;
                            return Object(W.__generator)(this, (function(s) {
                                switch (s.label) {
                                    case 0:
                                        return (t = e.find((function(e) {
                                            return "paste" === e.cmdName
                                        }))) ? (n = t.gcp, o = t.ccp, r = {
                                            pos: n,
                                            end: n + o
                                        }, [4, this.getHyperLinksInRangeMap(r)]) : [3, 2];
                                    case 1:
                                        (null == (i = s.sent()) ? void 0 : i.length) > 0 && (a = i.map((function(e) {
                                            return new Y(e)
                                        })), G.default.dispatchEvent(G.default.names.ON_HYPERLINK_PASTED, a)), s.label = 2;
                                    case 2:
                                        return [2]
                                }
                            }))
                        }))
                    }, e
                }(),
                X = n("94b7"),
                Z = n("be24"),
                $ = n("5abb"),
                Q = function() {
                    function e(e, t) {
                        this.doc = t, this.app = e, this.doc.attachObserver(this)
                    }
                    return e.prototype.clearAll = function() {
                        this.doc.detachObserver(this)
                    }, e.prototype.getDocumentRange = function() {
                        var e = 0;
                        return this.doc.subdocs.forEach((function(t) {
                            e = Math.max(t.subdoc_offset + t.subdoc_size, e)
                        })), Promise.resolve({
                            begin: 0,
                            end: e
                        })
                    }, e.prototype.pullDocumentData = function(e) {
                        void 0 === e && (e = -1);
                        var t = e;
                        (!Number.isInteger(t) || e < 0) && (t = this.doc.getMainTextLength());
                        var n = this.doc.concernRanges,
                            o = n[0].pos + n[0].len;
                        t <= o || window.APP.data.api.queryRange({
                            gcpCurrent: o,
                            length: t - o
                        })
                    }, e.prototype.collectParagraphInfos = function(e, t) {
                        var n = this.doc.datalogics.final.collectPapxs(e, t).map((function(e) {
                            return {
                                pos: e.pos,
                                len: e.len,
                                end: e.end,
                                paraId: e.prop.getPropVal("para_id")
                            }
                        }));
                        return Promise.resolve(n)
                    }, e.prototype.getHtmlData = function(e, t) {
                        return this.app.editor.getHtmlData({
                            pos: e,
                            len: t
                        })
                    }, e.prototype.getContentSegments = function(e, t) {
                        var n = window.APP.data.doc.getMainTextLength(),
                            o = {
                                pos: e.pos,
                                len: e.len
                            };
                        e.pos + e.len > n && (o.pos = Math.min(e.pos, n), o.len = n - o.pos);
                        for (var r = t || {}, i = r.includeFieldCode, a = r.includePlaceholder, s = r.includeVanishChars, l = r.includeInvisibleRevisionChars, c = window.APP.data.doc.viewSettings, u = window.APP.data.doc.getDataLogic("final"), p = u.getSegments(o), d = [], h = null, f = 0; f < p.length; f++) {
                            var v = p[f];
                            if ((s || !v.chpx.vanish) && (l || !c.utils.isRevisionHiddenChp(v.chpx))) {
                                var g = !1;
                                if (!(h && h.begin <= v.pos && h.end >= v.pos + v.len) || (g = !0, i || "HYPERLINK" === h.type && v.pos === h.resultBegin)) {
                                    var m = u.getText(v.pos, v.len);
                                    if (1 === v.len) {
                                        var y = m.charCodeAt(0);
                                        if (Object(X.a)(y) && (g || (h = window.APP.data.doc.fields.getField(v.pos)), !a)) continue;
                                        if (!a && Object(X.c)(y)) continue
                                    }
                                    d.push({
                                        pos: v.pos,
                                        len: v.len,
                                        text: m,
                                        scriptPos: v.scriptPos
                                    })
                                }
                            }
                        }
                        return d.reduce((function(e, t) {
                            if (0 === e.length) e.push(t);
                            else {
                                var n = e.pop();
                                t.scriptPos === n.scriptPos && n.pos + n.len === t.pos ? (n.len += t.len, n.text += t.text, e.push(n)) : e.push(n, t)
                            }
                            return e
                        }), [])
                    }, e.prototype.onDeleteText = function(e, t, n) {
                        Object($.a)(Z.a.ContentDeleted, {
                            pos: t,
                            text: n
                        })
                    }, e.prototype.onInsertText = function(e, t, n) {
                        Object($.a)(Z.a.ContentInserted, {
                            pos: t,
                            text: n
                        })
                    }, e
                }(),
                ee = n("71cb"),
                te = n("0f35"),
                ne = n("d84c"),
                oe = function() {
                    function e(e) {
                        this.app = e, this.editor = this.app.editor
                    }
                    return e.prototype.pasteHtml = function(e, t, n, o) {
                        return this.editor.pasteHtml(e, t, n, o)
                    }, e.prototype.setBold = function(e) {
                        var t = this;
                        return [!0, !1].includes(e) ? new Promise((function(n, o) {
                            var r = t.getBold();
                            e === r ? n() : (t.editor.bold(), r = t.getBold(), e === r ? n() : o("Unable to set bold"))
                        })) : Promise.reject("Please provide a value either true or false")
                    }, e.prototype.getBold = function() {
                        var e = this.app.data.selection.selInfo.getChpx();
                        return !!e && (e.mixMarks && (e.mixMarks.bold || e.mixMarks.bold_cs) ? 9999999 : void 0 !== e.bold && !1 !== e.bold)
                    }, e.prototype.setItalic = function(e) {
                        var t = this;
                        return [!0, !1].includes(e) ? new Promise((function(n, o) {
                            var r = t.getItalic();
                            e === r ? n() : (t.editor.italic(), r = t.getItalic(), e === r ? n() : o("Unable to set italic"))
                        })) : Promise.reject("Please provide a value either true or false")
                    }, e.prototype.getItalic = function() {
                        var e = this.app.data.selection.selInfo.getChpx();
                        return !!e && (e.mixMarks && (e.mixMarks.italic || e.mixMarks.italic_cs) ? 9999999 : void 0 !== e.italic && !1 !== e.italic)
                    }, e.prototype.setUnderline = function(e) {
                        var t = this;
                        return new Promise((function(n, o) {
                            var r = e.underlineType,
                                i = e.underlineColor,
                                a = void 0 !== r,
                                s = void 0 !== i;
                            if (!a && !s) return o("Unable to set underline");
                            if (a && !Object.keys(ee.a).map((function(e) {
                                    return ee.a[e]
                                })).includes(r)) return o("Invalid underline type: ".concat(r));
                            if (s && !/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(i)) return o("Invalid underline color: ".concat(i, ", you should use hex color codes"));
                            var l = function() {
                                var e = t.app.data.selection.selInfo.getUnderline();
                                if (e || (e = {
                                        underlineType: ee.a.wpsUnderlineNone,
                                        underlineColor: void 0
                                    }), a && e.underlineType !== r) return !1;
                                if (s && (e.underlineColor ? parseInt(e.underlineColor.substring(1), 16) : void 0) !== (i ? parseInt(i.substring(1), 16) : void 0)) return !1;
                                return !0
                            };
                            if (l()) return n();
                            t.editor.font.setUnderline(r, i), l() ? n() : o("Set underline failed")
                        }))
                    }, e.prototype.getUnderlineType = function() {
                        var e = this.app.data.selection.selInfo.getChpx();
                        if (void 0 === e) return ne.l;
                        if (e.mixMarks && e.mixMarks.underline_type) return 9999999;
                        var t = e.underline;
                        return t && t === te.b && e.underline_type || ne.l
                    }, e.prototype.setStrikeThrough = function(e) {
                        var t = this;
                        return [!0, !1].includes(e) ? new Promise((function(n, o) {
                            var r = t.getStrikeThrough();
                            e === r ? n() : (t.editor.del_line(), r = t.getStrikeThrough(), e === r ? n() : o("Unable to set strikeThrough"))
                        })) : Promise.reject("Please provide a value either true or false")
                    }, e.prototype.getStrikeThrough = function() {
                        return this.app.data.selection.selInfo.getStrikeThrough()
                    }, e.prototype.getUnderlineColor = function() {
                        var e = this.app.data.selection.selInfo.getChpx();
                        if (void 0 === e) return null;
                        if (e.mixMarks && e.mixMarks.underline_color) return 9999999;
                        var t = e.underline;
                        return t && t === te.b ? e.underline_color || "#000000" : null
                    }, e.prototype.getNativeData = function(e) {
                        return this.editor.getNativeData(e)
                    }, e.prototype.pasteNativeData = function(e, t, n, o) {
                        return this.editor.pasteNativeData(e, t, n, o)
                    }, e.prototype.setHidden = function(e, t) {
                        return [!0, !1].includes(e) ? this.editor.font.setHidden(e, t) : Promise.reject("Please provide a value either true or false")
                    }, e.prototype.getHidden = function(e) {
                        return this.getChpxValue("vanish", e)
                    }, e.prototype.setScaling = function(e, t) {
                        return e > 600 || e < 1 ? Promise.reject("invalid value") : this.editor.font.setScaling(e, t)
                    }, e.prototype.getScaling = function(e) {
                        return this.getChpxValue("character_scale", e)
                    }, e.prototype.getChpxValue = function(e, t) {
                        var n = this.app.data.doc.getDataLogic("final").collectChpxs(t.pos, t.len);
                        if (!n.length) return 9999999;
                        var o = n[0].prop[e],
                            r = n[0].prop.def[e];
                        return void 0 === o && (o = r), -1 != n.findIndex((function(t, n) {
                            var i = t.prop[e];
                            return void 0 === i && (i = r), o !== i
                        })) ? 9999999 : o
                    }, e
                }(),
                re = new Set,
                ie = new Set,
                ae = function() {
                    function e(e) {
                        var t = this;
                        this.handleViewModeChange = function(e) {
                            re.forEach((function(e) {
                                "function" == typeof e && e(t.getViewMode())
                            }))
                        }, this.handleApplyTemplate = function(e) {
                            ie.forEach((function(t) {
                                "function" == typeof t && t(e.detail.fileId)
                            }))
                        }, this.app = e, window.addEventListener(f.a.view.AFTER_VIEW_MODE_CHANGED, this.handleViewModeChange), window.addEventListener(f.a.template.APPLY_TEMPLATE, this.handleApplyTemplate)
                    }
                    return Object.defineProperty(e.prototype, "workspace", {
                        get: function() {
                            return this.app.workspace
                        },
                        enumerable: !1,
                        configurable: !0
                    }), e.prototype.clearAll = function() {
                        window.removeEventListener(f.a.view.AFTER_VIEW_MODE_CHANGED, this.handleViewModeChange), window.removeEventListener(f.a.template.APPLY_TEMPLATE, this.handleApplyTemplate)
                    }, e.prototype.getContainerAttributes = function() {
                        var e = this.workspace.element.cacheDOMAttr;
                        return {
                            width: e.rect.width,
                            height: e.rect.height,
                            offsetLeft: e.rect.x,
                            offsetTop: e.rect.y,
                            clientWidth: e.clientWidth,
                            clientHeight: e.clientHeight,
                            offsetWidth: e.offsetWidth,
                            offsetHeight: e.offsetWidth,
                            scrollTop: e.scrollTop,
                            scrollLeft: e.scrollLeft,
                            scrollHeight: e.scrollHeight,
                            scrollWidth: e.scrollWidth
                        }
                    }, e.prototype.scrollTo = function(e, t) {
                        var n = this;
                        return new Promise((function(o) {
                            n.workspace.scrollTo({
                                scrollTop: t,
                                scrollLeft: e
                            }), o()
                        }))
                    }, e.prototype.getPosByGcp = function(e) {
                        var t = this;
                        return new Promise((function(n, o) {
                            var r = t.app.data.typoinfo.getPosition(e);
                            r.pos ? n({
                                x: r.pos.posX,
                                y: r.pos.posY
                            }) : o()
                        }))
                    }, e.prototype.getViewMode = function() {
                        return this.app.isPCMode() || this.app.isPaginationMode() ? "pages" : this.app.isWebMode() || this.app.isMobileMode() ? "web" : ""
                    }, e.prototype.onViewModeChange = function(e) {
                        re.add(e)
                    }, e.prototype.offViewModeChange = function(e) {
                        re.delete(e)
                    }, e.prototype.onApplyTemplate = function(e) {
                        ie.add(e)
                    }, e.prototype.offApplyTemplate = function(e) {
                        ie.delete(e)
                    }, e.prototype.updateHoriScroll = function() {
                        this.workspace.keepHorizontalCenterWhenContainerChanged()
                    }, e
                }(),
                se = n("223e"),
                le = function() {
                    function e(t, n) {
                        u()(this, e), this.app = t, this.data = n
                    }
                    var t;
                    return d()(e, [{
                        key: "getAllFields",
                        value: function() {
                            var e = this;
                            return new Promise((function(t, n) {
                                var o = function(e) {
                                        return e.map((function(e) {
                                            var t = e._node;
                                            return {
                                                type: t.type,
                                                begin: t.begin,
                                                end: t.end,
                                                codeBegin: t.codeBegin,
                                                codeEnd: t.codeEnd,
                                                resultBegin: t.resultBegin,
                                                resultEnd: t.resultEnd,
                                                sep: t.sep,
                                                sepDistance: t.sepDistance,
                                                showCodes: t.showCodes,
                                                locked: t.locked,
                                                formFieldData: e._node.data.private.formFieldData
                                            }
                                        })).sort((function(e, t) {
                                            return e.begin - t.begin
                                        }))
                                    },
                                    r = e.data.doc.getSubDocRange(se.MainText),
                                    i = o(e.data.doc.fields.getFields({
                                        begin: 0,
                                        end: r.len
                                    })),
                                    s = o(e.data.doc.fields.getFields({
                                        begin: r.len,
                                        end: e.data.doc.getTextSize()
                                    })),
                                    l = [].concat(a()(i), a()(s));
                                if (l.length && i.length) {
                                    var c = e.data.doc.concernRanges[0],
                                        u = c.pos + c.len,
                                        p = i[i.length - 1];
                                    if (p.end <= u) t(l);
                                    else {
                                        ! function n(o) {
                                            if (e.app.api.queryRange(o)) {
                                                ! function n() {
                                                    setTimeout((function() {
                                                        (c = e.data.doc.concernRanges[0]).pos + c.len >= p.end ? t(l) : n()
                                                    }), 100)
                                                }()
                                            } else setTimeout((function() {
                                                return n(o)
                                            }), 60)
                                        }({
                                            gcpCurrent: c.pos + c.len,
                                            length: p.end - u
                                        })
                                    }
                                } else t(l)
                            }))
                        }
                    }, {
                        key: "getAvailableFields",
                        value: (t = l()(regeneratorRuntime.mark((function e() {
                            var t, n = this;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.next = 2, this.getAllFields();
                                    case 2:
                                        if (e.t0 = e.sent, e.t0) {
                                            e.next = 5;
                                            break
                                        }
                                        e.t0 = [];
                                    case 5:
                                        if (t = e.t0, !this.app.isWebMode() && !this.app.isMobileMode()) {
                                            e.next = 8;
                                            break
                                        }
                                        return e.abrupt("return", t.filter((function(e) {
                                            var t = n.data.doc.getSubDocType(e.begin);
                                            return t === se.MainText || t === se.Comment
                                        })));
                                    case 8:
                                        return e.abrupt("return", t);
                                    case 9:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function() {
                            return t.apply(this, arguments)
                        })
                    }, {
                        key: "getFieldType",
                        value: function(e) {
                            return e && e.type
                        }
                    }, {
                        key: "getFieldCode",
                        value: function(e) {
                            return e ? this.data.doc.getText(e.codeBegin, e.codeEnd - e.codeBegin) : null
                        }
                    }, {
                        key: "getFieldResult",
                        value: function(e) {
                            return e ? this.data.doc.getText(e.resultBegin, e.resultEnd - e.resultBegin) : null
                        }
                    }, {
                        key: "getFromFieldContent",
                        value: function(e) {
                            if (!e) return null;
                            var t = e.formFieldData;
                            switch (e.type) {
                                case "FORMCHECKBOX":
                                    return t ? t.private.defaultCheck : null;
                                case "FORMDROPDOWN":
                                    return t ? t.private.items.vector[t.private.defaultSelectIndex] : null;
                                default:
                                    return this.data.doc.getText(e.resultBegin, e.resultEnd - e.resultBegin)
                            }
                        }
                    }]), e
                }(),
                ce = n("8af3"),
                ue = function() {
                    function e(e) {
                        this.app = e
                    }
                    return e.prototype.toggleReadonlyProtectHighlight = function(e) {
                        this.app.editor.viewSettings.setReadonlyProtectionExceptionsBackgroundVisible(e)
                    }, e.prototype.getMissingFontList = function() {
                        return Object(W.__awaiter)(this, void 0, Promise, (function() {
                            var e, t;
                            return Object(W.__generator)(this, (function(n) {
                                return e = [], (t = window.APP.fontService).ready() && t.enumFontFamilies((function(t, n) {
                                    Object(ce.b)(t).success || e.push(t.name)
                                })), [2, e]
                            }))
                        }))
                    }, e
                }(),
                pe = n("825a"),
                de = n("c972"),
                he = n("bcd0"),
                fe = n("9a18"),
                ve = function() {
                    function e() {
                        u()(this, e)
                    }
                    return d()(e, [{
                        key: "calcDocumentId",
                        value: function(e, t, n, o, r, i) {
                            var a = (t + "-" + n + "-" + o + "-" + r + "-" + i).toUpperCase(),
                                s = (a + "-X").replaceAll(".", "").replaceAll("-", ""),
                                l = this.generateCheckCode(s);
                            return (e.length > 0 ? e : "1.2.156.10") + "." + a + "-" + l
                        }
                    }, {
                        key: "generateCheckCode",
                        value: function(e) {
                            for (var t = e.toUpperCase(), n = 36, o = t.length, r = n, i = 0, a = 0; a++ < o - 1;) 0 == (i = (r + this.getIntFromString(t, a - 1)) % n) && (i = n), 0 == (r = 2 * i % 37) && (r = n);
                            var s = 37 - r;
                            return s == n ? "*" : s.toString(36).toUpperCase()
                        }
                    }, {
                        key: "getIntFromString",
                        value: function(e, t) {
                            var n = parseInt(e.charAt(t), 36);
                            return isNaN(n) ? -1 : n
                        }
                    }]), e
                }(),
                ge = n("d770"),
                me = n("1239"),
                ye = n("eae1"),
                ke = n("60170"),
                we = n("958f"),
                be = n("b730"),
                Pe = n("223ef"),
                Ce = function() {
                    function e(e) {
                        this.execCmd = "", this.execParam = {
                            pos: 0,
                            len: 0
                        }, this.hasDispatchedCommentId = new Set, this.app = e, this.commentObserver = {
                            onAttachCommentNode: this.onAttachCommentNode.bind(this),
                            onDetachCommentNode: this.onDetachCommentNode.bind(this)
                        }, this.app.data.doc.comments.attachObserver(this.commentObserver), window.addEventListener(f.a.workspace.APPLY_SERVER_VERSIONS_BEFORE, this.applyServerVersionsBefore.bind(this)), window.addEventListener(f.a.workspace.APPLY_SERVER_VERSIONS_AFTER, this.applyServerVersionsAfter.bind(this))
                    }
                    return e.prototype.clearAll = function() {
                        this.app.data.doc.comments.detachObserver(this.commentObserver), window.removeEventListener(f.a.workspace.APPLY_SERVER_VERSIONS_BEFORE, this.applyServerVersionsBefore), window.removeEventListener(f.a.workspace.APPLY_SERVER_VERSIONS_AFTER, this.applyServerVersionsAfter)
                    }, e.prototype.applyServerVersionsBefore = function(e) {
                        if (e.detail && e.detail.versions && e.detail.versions.length) {
                            var t = e.detail.versions[0].command;
                            t && (this.execCmd = t.name, this.execParam = t.param)
                        }
                    }, e.prototype.applyServerVersionsAfter = function() {
                        this.execCmd = "", this.execParam = {
                            pos: 0,
                            length: 0
                        }
                    }, e.prototype.setCommentEnabled = function(e) {
                        this.app.isCommentEnabled = e, this.app.workspace.refreshForcedly()
                    }, e.prototype.replyComment = function(e, t) {
                        var n = this;
                        if ("string" != typeof t || 0 === t.length) return Promise.reject("Comment content must be string and can not be empty!");
                        var o = window.APP.data.doc.comments.getCommentByCommentId(e);
                        if (!o) return Promise.reject("Unknown reply comment id");
                        var r = {
                            p_comment_id: e,
                            text: t
                        };
                        return window.__WPSENV__.reduxDispatch(Object(me.c)(r)).then((function(r) {
                            if (r.error) throw new Error("Invalid comment content!");
                            var i = {
                                pos: o.pos,
                                len: o.len
                            };
                            return n.app.commentsDataManager.addComment(i, t, e, !0)
                        })).then((function(e) {
                            var t = e.range;
                            if (!e || !t) throw new Error("Reply comment failed");
                            var o = n.app.data.doc.comments.getCommentByRange(t.pos, t.len),
                                r = o ? o.rc_id : "";
                            return {
                                author: e.user_info.name,
                                pos: e.range.pos,
                                len: e.range.len,
                                commentId: e.comment_id,
                                userId: e.user_info.id,
                                rcId: r,
                                replyCommentId: e.p_comment_id,
                                type: e.content.type,
                                content: e.content.text,
                                date: e.time
                            }
                        }))
                    }, e.prototype.onAttachCommentNode = function(e, t) {
                        var n = this;
                        if (("insertNewComment" === this.execCmd || "insertComment" === this.execCmd) && "comment" === t.type) {
                            var o = window.g_rpt.curForwardTransact && window.g_rpt.curForwardTransact.isSelf;
                            Promise.resolve().then((function() {
                                var e = n.generateCommentInfo(t),
                                    r = n.hasDispatchedCommentId.has(e.commentId);
                                Object($.c)(Z.a.OnAddComment, Object.assign(e, {
                                    isSelf: o,
                                    reTrigger: r
                                })), n.hasDispatchedCommentId.add(e.commentId)
                            }))
                        }
                    }, e.prototype.onDetachCommentNode = function(e, t) {
                        if (("deleteComments" === this.execCmd || "deleteComment" === this.execCmd && this.execParam.pos === t.pos && this.execParam.len === t.len) && "comment" === t.type) {
                            var n = this.generateCommentInfo(t);
                            Promise.resolve().then((function() {
                                Object($.c)(Z.a.OnRemoveComment, n)
                            }))
                        }
                    }, e.prototype.generateCommentInfo = function(e) {
                        var t = e.comment_id,
                            n = e.comment_type,
                            o = e.rc_id;
                        if (!t) {
                            var r = Object(ye.decodeBkName)(o);
                            if (r && (t = r.comment_id), !t) {
                                var i = this.app.data.doc.comments.getCommentByRange(e.pos, e.len);
                                if (i || (i = this.app.data.doc.comments.newestComments.find((function(e) {
                                        return e.rc_id === o
                                    }))), i) {
                                    var a = Object(ke.h)(this.app.data.doc, i);
                                    t = a.comment_id, n = a.comment_type
                                }
                            }
                        }
                        var s = "",
                            l = "";
                        if (t && this.app.commentsDataManager) {
                            var c = this.app.commentsDataManager.getCommentCache(t);
                            c && (s = c.p_comment_id, l = c.user_info.id)
                        }
                        var u = e.date;
                        if (u && "number" != typeof u) {
                            var p = u.replace(/\s/, "T");
                            u = parseInt((Date.parse(p) / 1e3).toString())
                        }
                        var d = null;
                        if (e.body && void 0 !== e.body.pos && void 0 !== e.body.len) try {
                            var h = {
                                    pos: e.body.pos,
                                    len: e.body.len
                                },
                                f = Object(Pe.d)(h),
                                v = Object(Pe.b)(f, !0);
                            v && v.nodes && v.nodes.length && (d = v.nodes)
                        } catch (e) {
                            console.error("get comment info error:", e)
                        }
                        return {
                            author: e.author,
                            pos: e.pos,
                            len: e.len,
                            commentId: t,
                            userId: l,
                            rcId: o,
                            replyCommentId: s,
                            type: n,
                            content: e.content,
                            date: u,
                            contents: d
                        }
                    }, e.prototype.modifyComment = function(e, t) {
                        var n = this;
                        return new Promise((function(o, r) {
                            var i = window.APP.data.doc.comments.getCommentByCommentId(e);
                            if (!i) return r(new Error("Unknown Comment Id"));
                            var a = {
                                commentId: e,
                                pos: i.pos,
                                len: i.len,
                                replyId: i.replyId,
                                isReply: !!i.replyId,
                                contents: [{
                                    text: t,
                                    type: 1
                                }],
                                string: t
                            };
                            n.app.data.doc.comments.modifyComment(a), o(!0)
                        }))
                    }, e.prototype.deleteCommentById = function(e) {
                        return new Promise((function(t, n) {
                            var o = window.APP.data.doc.comments.getCommentByCommentId(e);
                            return o ? (window.APP.data.doc.comments.removeComment(o), t(!0)) : n(new Error("Unknown Comment Id"))
                        }))
                    }, e.prototype.getCommentReferenceText = function(e) {
                        return new Promise((function(t, n) {
                            var o = window.APP.data.doc.comments.getCommentByCommentId(e);
                            return o ? o.len < 1 ? n(new Error("Comment Data Error")) : t(Object(we.e)(window.APP.data, [{
                                pos: o.pos,
                                len: o.len
                            }])) : n(new Error("Unknown comment id"))
                        }))
                    }, e.prototype.goToComment = function(e) {
                        return new Promise((function(t, n) {
                            var o = window.APP.data.doc.comments.getCommentByCommentId(e);
                            return o ? (new be.a(o.comment_id).jump(), t(!0)) : n(new Error("Unknown Comment Id"))
                        }))
                    }, e
                }(),
                Te = function() {
                    function e(e) {
                        this.app = e
                    }
                    return Object.defineProperty(e.prototype, "trackRevisions", {
                        get: function() {
                            return this.app.data.doc.textStream.getRevisionTextStream().isTrackingChanges
                        },
                        enumerable: !1,
                        configurable: !0
                    }), e.prototype.setRevisionMarkVisibilityByUserInfo = function(e) {
                        this.app.editor.viewSettings.revisionMark.setVisibilityForUsers(e)
                    }, e
                }(),
                Ie = n("d3fe"),
                Ee = [],
                Ae = !1;

            function Se() {
                if (Ae = Ee.length > 0) {
                    var e = Ee.shift(),
                        t = e.fn,
                        n = e.resolve,
                        o = e.reject,
                        r = e.timeout,
                        i = t(),
                        a = null;
                    r > 0 && (a = setTimeout((function() {
                        o(new Error("CoreExecTimeout: >".concat(r, "ms"))), s()
                    }), r)), i.then(n, o).finally((function() {
                        a && clearTimeout(a), s()
                    }))
                }

                function s() {
                    Promise.resolve().then((function() {
                        Se()
                    }))
                }
            }
            var Re = (null === (z = window.__CONFIG__) || void 0 === z ? void 0 : z.openApiExecTimeout) || 1e4;

            function _e(e) {
                return Object(W.__awaiter)(this, arguments, void 0, (function(e, t) {
                    var n, o, r;
                    return void 0 === t && (t = Re), Object(W.__generator)(this, (function(i) {
                        return Ie.a.disableOpenapiAsyncTaskExecutor ? [2, e()] : (r = new Promise((function(e, t) {
                            n = e, o = t
                        })), Ee.push({
                            fn: e,
                            resolve: n,
                            reject: o,
                            timeout: t
                        }), Ae || Se(), [2, r])
                    }))
                }))
            }

            function Oe(e, t) {
                return void 0 === t && (t = {}), _e((function() {
                    return new Promise((function(t) {
                        e(t)
                    }))
                }), (t || {}).timeout)
            }
            var xe = function() {
                    function e(e) {
                        this.deleteTextCallbacks = new Set, this.app = e, this.app.formatContentController && this.app.formatContentController.attachObserver(this)
                    }
                    return e.prototype.clearAll = function() {
                        this.app.formatContentController && this.app.formatContentController.detachObserver(this), this.deleteTextCallbacks.clear()
                    }, Object.defineProperty(e.prototype, "isReadonly", {
                        get: function() {
                            return this.app.isReadOnly()
                        },
                        enumerable: !1,
                        configurable: !0
                    }), e.prototype.editControlProperties = function(e, t, n) {
                        var o = this;
                        return this.isReadonly ? Promise.reject("Document is readonly!") : _e((function() {
                            return new Promise((function(r, i) {
                                o.app.formatContentController.setPropertyForCtrl(e, {
                                    title: t,
                                    entries: n
                                }, (function(e) {
                                    (null == e ? void 0 : e.success) ? r(!0): i("Failed to set control properties")
                                })) || i("Failed to set control properties")
                            }))
                        }))
                    }, e.prototype.insertControl = function() {
                        var e = this;
                        return this.isReadonly ? Promise.reject() : new Promise((function(t, n) {
                            e.app.formatContentController.insertDroplistControllers([], (function() {
                                var n = null,
                                    o = e.app.data.selection.activeCtrls;
                                n = o.length ? o[0] : e.app.formatContentController.getInnerMostControl(e.app.data.selection.begin.position), t(n)
                            })) || n()
                        }))
                    }, e.prototype.addItem = function(e, t) {
                        var n = this;
                        return this.isReadonly ? Promise.reject() : this.getControl(e).then((function(o) {
                            var r = {
                                    name: t.name,
                                    value: t.value || t.name
                                },
                                i = Number.isInteger(t.index) ? t.index : -1,
                                a = o.data.private.placeholderText,
                                s = o.data.private.entries,
                                l = s.map((function(e) {
                                    return e.name
                                })),
                                c = s.map((function(e) {
                                    return e.value
                                }));
                            if (!r.name || r.name === a || l.includes(r.name) || c.includes(r.value)) return Promise.reject();
                            var u = s.map((function(e) {
                                return {
                                    name: e.name,
                                    value: e.value
                                }
                            }));
                            return -1 === i ? u.push(r) : i < u.length ? u.splice(i, 0, r) : u.push(r), n.editControlProperties(e, o.data.private.title, u)
                        }))
                    }, e.prototype.getItems = function(e) {
                        return this.getControl(e).then((function(e) {
                            return e.data.private.entries.map((function(e) {
                                return {
                                    name: e.name,
                                    value: e.value
                                }
                            }))
                        }))
                    }, e.prototype.selectItem = function(e, t) {
                        var n = this;
                        return this.isReadonly ? Promise.reject() : this.getSelectedItem(e).then((function(o) {
                            return !(!o || o.name !== t.name) || n.getItems(e).then((function(o) {
                                var r = o.findIndex((function(e) {
                                    return t.name === e.name
                                }));
                                if (r >= 0) return n.app.formatContentController.selectDroplistController(e, r, t.name);
                                throw new Error("Error: select item failed!")
                            }))
                        }))
                    }, e.prototype.unselectItem = function(e) {
                        return this.isReadonly ? Promise.reject() : this.app.formatContentController.selectDroplistController(e, -1, "")
                    }, e.prototype.getSelectedItem = function(e) {
                        var t = this;
                        return this.getControl(e).then((function(e) {
                            var n = t.getSelectedItemName(e),
                                o = e.data.private.entries.find((function(e) {
                                    return e.name === n
                                }));
                            return o ? {
                                name: o.name,
                                value: o.value
                            } : null
                        }))
                    }, e.prototype.removeItem = function(e, t) {
                        var n = this;
                        return this.isReadonly ? Promise.reject() : this.getControl(e).then((function(o) {
                            var r = o.data.private.entries;
                            if (0 === r.length) return Promise.resolve();
                            if (1 === r.length) return Promise.reject("Error: there must be one or more item in list");
                            var i = n.getSelectedItemName(o);
                            if (t.name === i) return Promise.reject("Error: can not delete selected item");
                            var a = [];
                            return r.forEach((function(e) {
                                t.name === e.name && t.value === e.value || a.push(e)
                            })), n.editControlProperties(e, o.data.private.title, a)
                        }))
                    }, e.prototype.setItem = function(e, t, n) {
                        var o = this;
                        return this.isReadonly ? Promise.reject() : this.getControl(e).then((function(r) {
                            var i = o.getSelectedItemName(r);
                            if (t.name === i) return Promise.reject("Error: can not edit selected item");
                            var a = !1,
                                s = r.data.private.entries,
                                l = [];
                            return s.forEach((function(e) {
                                var o;
                                if (t.name === e.name && t.value === e.value && !a) {
                                    a = !0;
                                    var r = "Text" === n.key ? "name" : "value";
                                    l.push(Object(W.__assign)(Object(W.__assign)({}, e), ((o = {})[r] = n.value, o)))
                                } else l.push(e)
                            })), a ? o.editControlProperties(e, r.data.private.title, l) : Promise.reject("Error: can not find the item")
                        }))
                    }, e.prototype.clearItems = function(e) {
                        return Object(W.__awaiter)(this, void 0, void 0, (function() {
                            var t = this;
                            return Object(W.__generator)(this, (function(n) {
                                switch (n.label) {
                                    case 0:
                                        return this.isReadonly ? [2, Promise.reject()] : [4, this.unselectItem(e)];
                                    case 1:
                                        return n.sent(), [2, this.getControl(e).then((function(n) {
                                            return t.editControlProperties(e, n.data.private.title, [])
                                        }))]
                                }
                            }))
                        }))
                    }, e.prototype.onDropdownListControlItemChange = function(e) {
                        "function" == typeof e && this.deleteTextCallbacks.add(e)
                    }, e.prototype.offDropdownListControlItemChange = function(e) {
                        this.deleteTextCallbacks.delete(e)
                    }, e.prototype.handleDropdownListControlItemChange = function(e, t) {
                        return Object(W.__awaiter)(this, void 0, void 0, (function() {
                            var e;
                            return Object(W.__generator)(this, (function(n) {
                                switch (n.label) {
                                    case 0:
                                        return this.deleteTextCallbacks.size > 0 ? [4, this.getSelectedItem(t.pos)] : [3, 2];
                                    case 1:
                                        e = n.sent(), this.deleteTextCallbacks.forEach((function(n) {
                                            n(t.pos, e)
                                        })), n.label = 2;
                                    case 2:
                                        return [2]
                                }
                            }))
                        }))
                    }, e.prototype.getControl = function(e) {
                        var t = this;
                        return new Promise((function(n, o) {
                            var r = t.app.formatContentController.getInnerMostControl(e);
                            r && (r.isDropdownList || r.isComboBox) ? n(r) : o("Error: Can not find any control on pos ".concat(e))
                        }))
                    }, e.prototype.getSelectedItemName = function(e) {
                        return Object(we.e)(this.app.data, [e])
                    }, e
                }(),
                De = n("4401"),
                Me = n("5efb"),
                je = n("4d5b"),
                Ne = n("f374"),
                Le = n("fd68"),
                Be = n("a703"),
                Fe = n("6d70"),
                He = n("9874"),
                We = n("f1a6"),
                Ve = n("7f8d"),
                Ue = n("d592"),
                Ge = n("37982"),
                Ke = function(e) {
                    return void 0 === e && (e = !1), !Ve.b && (window.APP.isAIContentGenerating ? (window.Toast.info(_i18n("", "AI content is being generated, please wait patiently.", "950fgx")), !1) : Object(Ne.k)(e) ? !Object(Le.b)() : (window.Toast.info(_i18n("", "Can only be used in the body of the text", "1wa19n")), !1))
                },
                ze = function() {
                    function e() {
                        var e = this;
                        this.getAIContentPosition = function(t) {
                            var n = t.detail,
                                o = n.begin,
                                r = n.end;
                            e.aiRange.pos = o, e.aiRange.len = r - o
                        }, this.writerProcess = Be.b, this.diffProcess = Fe.a, this.state = He.a.DECISION, this.aiContentInsertStatusEvent = this.initAIContentInsertStatusEvent(), this.aiRange = {
                            pos: 0,
                            len: 0
                        }
                    }
                    return e.prototype.available = function() {
                        return !0
                    }, e.prototype.makeDecision = function(e) {
                        return Object(W.__awaiter)(this, void 0, void 0, (function() {
                            return Object(W.__generator)(this, (function(t) {
                                switch (t.label) {
                                    case 0:
                                        return f.a.dispatchEvent(f.a.streamRender.STREAM_RENDER_STATUS, {
                                            visible: !1,
                                            range: null,
                                            loading: !1,
                                            isCustomDecision: !1
                                        }), window.removeEventListener(f.a.ai.AI_RANGE_CHANGE, this.getAIContentPosition), e === We.a.AIGC_Reserve && (window.APP.data.selection.setPosition(this.aiRange.pos, this.aiRange.pos + this.aiRange.len), this.aiRange = {
                                            pos: 0,
                                            len: 0
                                        }), [4, window.APP.editor.makeAIGCDecision({
                                            decisionType: e,
                                            taskId: this.writerProcess.getTaskId()
                                        })];
                                    case 1:
                                        return t.sent(), [2]
                                }
                            }))
                        }))
                    }, e.prototype.isStartOrWrite = function() {
                        return this.state === He.a.START || this.state === He.a.WRITE
                    }, e.prototype.streamRender = function(e, t) {
                        var n = this;
                        switch (e) {
                            case He.a.START:
                                if (!Ke()) return;
                                this.state = He.a.START, window.addEventListener(f.a.ai.AI_RANGE_CHANGE, this.getAIContentPosition);
                                var o = t || {},
                                    r = o.autoReserve,
                                    i = o.format,
                                    a = o.range,
                                    s = o.warningText,
                                    l = o.showPrivacy,
                                    c = o.isCustomDecision,
                                    u = new Set(Object.values(He.c));
                                this.format = i && u.has(i) ? i : "markdown";
                                var p = !0;
                                "boolean" != typeof r || r || (p = !1);
                                var d = a || window.APP.data.selection.getNormalRange();
                                d.len > 0 && (d.pos = d.pos + d.len - 1, d.len = 0, window.APP.data.selection.setPosition(d.pos, d.pos));
                                var h = window.APP.data.doc.datalogics.final.getPapx(d.pos);
                                if (h) {
                                    var v = h.pos + h.len - 1;
                                    h.len > 1 && (window.APP.data.selection.setPosition(v, v), d = {
                                        pos: v,
                                        len: 0
                                    })
                                }
                                f.a.dispatchEvent(f.a.streamRender.STREAM_RENDER_STATUS, {
                                    visible: !0,
                                    range: d,
                                    loading: !0,
                                    warningText: s,
                                    showPrivacy: l,
                                    isCustomDecision: c
                                }), this.writerProcess.setRange(d), this.writerProcess.start({}).then((function(e) {
                                    var t = e.status,
                                        o = void 0 === t ? "finish" : t;
                                    e.hasInserted;
                                    n.state = "finish" === o ? He.a.FINISH : He.a.ABORT, p || n.aiRange.len <= 0 ? (n.makeDecision(We.a.AIGC_Reserve), f.a.dispatchEvent(f.a.streamRender.STREAM_RENDER_CLICK, {
                                        clickType: He.b.RESERVE
                                    })) : f.a.dispatchEvent(f.a.streamRender.STREAM_RENDER_STATUS, {
                                        visible: !0,
                                        range: {
                                            pos: n.aiRange.pos + n.aiRange.len,
                                            len: 0
                                        },
                                        loading: !1,
                                        warningText: s,
                                        showPrivacy: l,
                                        isCustomDecision: c
                                    })
                                })), this.writerProcess.setHasAIContent(!0);
                                break;
                            case He.a.WRITE:
                                if (!this.isStartOrWrite()) return;
                                var g = t.content;
                                this.writerProcess.add({
                                    content: g,
                                    messageChunk: {
                                        eventData: {
                                            data: {
                                                message_data: {
                                                    content: {
                                                        type: this.format === He.c.PLAINTEXT ? "text" : this.format
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }), this.state = He.a.WRITE;
                                break;
                            case He.a.FINISH:
                                if (!this.isStartOrWrite()) return;
                                this.writerProcess.finish();
                                break;
                            case He.a.ABORT:
                                if (!this.isStartOrWrite()) return;
                                this.writerProcess.abort(), f.a.dispatchEvent(f.a.streamRender.STREAM_RENDER_CLICK, {
                                    clickType: He.b.ABORT
                                });
                                break;
                            case He.a.DECISION:
                                if (window.APP.workspace && "CONNECTED" != window.RPCClient.getState()) return this.makeDecision(We.a.AIGC_Reserve), void(this.state = He.a.DECISION);
                                if (this.state !== He.a.FINISH && this.state !== He.a.ABORT) return;
                                var m = t.decisionType,
                                    y = m === We.a.AIGC_Reserve ? He.b.RESERVE : He.b.DISCARD;
                                this.makeDecision(m), f.a.dispatchEvent(f.a.streamRender.STREAM_RENDER_CLICK, {
                                    clickType: y
                                }), this.state = He.a.DECISION
                        }
                    }, e.prototype.startAI = function(e) {
                        var t = e.immediate,
                            n = void 0 === t || t,
                            o = e.instruction,
                            r = e.question,
                            i = e.dwAttr,
                            a = void 0 === i ? {} : i,
                            s = e.privilegeAttr,
                            l = e.enableCot,
                            c = e.prompt;
                        if (o) {
                            if (!o.textareaData) {
                                var u = Object(Me.h)(o.instruction).textareaData;
                                o.textareaData = u
                            }
                            if (o.instruction) {
                                var p = o.instruction.instruction_id;
                                o.instruction = p ? Object(je.a)([o.instruction])[0] : null, !c && o.instruction && (c = Object(Ue.e)(o.instruction))
                            }
                        }
                        var d = {
                            visible: !0,
                            immediate: n,
                            question: r,
                            openWay: De.d.FROM_OTHER,
                            dwAttr: a,
                            immediateGetContent: n,
                            prompt: c,
                            privilegeAttr: s,
                            instruction: o,
                            tempCotStatus: l
                        };
                        f.a.dispatchEvent(f.a.ai.AI_CONTENT_PANEL_VISIBLE_CHANGE, d)
                    }, e.prototype.initAIContentInsertStatusEvent = function() {
                        return new M(f.a.ai.AI_CONTENT_INSERT_STATUS, {})
                    }, e.prototype.onAIContentInsertStatus = function(e) {
                        this.aiContentInsertStatusEvent.bind(e)
                    }, e.prototype.offAIContentInsertStatus = function(e) {
                        this.aiContentInsertStatusEvent.unbind(e)
                    }, e.prototype.directInsertAIContent = function(e, t) {
                        window.APP.editor.directInsertAIContent(e, t)
                    }, e.prototype.copilotBeginStreamImport = function(e) {
                        var t = this;
                        return new Promise((function(n) {
                            if (Ke(!0)) {
                                f.a.dispatchEvent(f.a.streamRender.STREAM_RENDER_STATUS, {
                                    visible: !1,
                                    isCopilot: !0,
                                    copilotCallback: function() {
                                        t.state = He.a.START, t.diffProcess.start({});
                                        var o = e.isCrossRange,
                                            r = window.APP.data.selection.getNormalRange();
                                        t.diffProcess.setRange(r), t.diffProcess.setIsCrossRange(o), t.diffProcess.setFromLui(!0), n({
                                            success: !0
                                        })
                                    }
                                })
                            } else n({
                                success: !1
                            })
                        }))
                    }, e.prototype.copilotStreamImport = function(e) {
                        var t = this;
                        return new Promise((function(n) {
                            if (t.isStartOrWrite()) {
                                var o = e.type,
                                    r = e.style,
                                    i = e.range,
                                    a = e.kdcExtractOption,
                                    s = e.content,
                                    l = new Set(Object.values(He.c)),
                                    c = o && l.has(o) ? o : He.c.MARKDOWN,
                                    u = c === He.c.PLAINTEXT ? "text" : c;
                                t.diffProcess.setRange(i), t.diffProcess.setKdcExtractOption(a), t.diffProcess.add({
                                    content: s,
                                    messageChunk: {
                                        eventData: {
                                            data: {
                                                message_data: {
                                                    content: {
                                                        attrs: {
                                                            style: r
                                                        },
                                                        type: u
                                                    }
                                                }
                                            }
                                        }
                                    },
                                    extraData: {
                                        style: r,
                                        type: u,
                                        range: i,
                                        kdcExtractOption: a
                                    },
                                    callback: function(e) {
                                        n({
                                            success: e
                                        })
                                    }
                                }), t.state = He.a.WRITE
                            } else n({
                                success: !1
                            })
                        }))
                    }, e.prototype.copilotEndStreamImport = function(e) {
                        var t = this;
                        return new Promise((function(n) {
                            if (t.isStartOrWrite()) switch ((e || {}).type) {
                                case He.a.ABORT:
                                    t.state = He.a.ABORT, t.diffProcess.abort({
                                        callback: function(e) {
                                            return n({
                                                success: e
                                            })
                                        }
                                    });
                                    break;
                                case He.a.FINISH:
                                default:
                                    t.state = He.a.FINISH, t.diffProcess.finish({
                                        callback: function(e) {
                                            return n({
                                                success: e
                                            })
                                        }
                                    })
                            } else n({
                                success: !1
                            })
                        }))
                    }, e.prototype.getRangeContent = function(e) {
                        return window.APP.editor.ai.getRangeContent(e)
                    }, e.prototype.copilotMakeDecision = function(e, t) {
                        return void 0 === t && (t = !0), t && f.a.dispatchEvent(f.a.ai.AI_CONTENT_DIFF_MAKE_DECISION), window.APP.editor.ai.copilotMakeDecision(e)
                    }, e.prototype.getIsEnableCot = function() {
                        return Object(Ge.b)()
                    }, e.prototype.hasAiCotEntry = function() {
                        return Object(Ge.c)()
                    }, e.prototype.setIsEnableCot = function(e) {
                        Object(Ge.d)(e)
                    }, e
                }(),
                Ye = n("ebb3"),
                Je = n("ed28"),
                qe = n("1436"),
                Xe = n("f2a4"),
                Ze = n("46f04");
            var $e = x.isMobile;

            function Qe(e) {
                var t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {},
                    n = t.needResult,
                    o = void 0 !== n && n;
                return new Promise((function(t, n) {
                    e((function(e) {
                        if (e && e.success) {
                            if (o) return void t(e);
                            t()
                        } else n("promise reject: promise wrapper: error")
                    }))
                }))
            }
            var et = function() {
                function e(t) {
                    var n = this;
                    u()(this, e), this.getCompareRevisions = function() {
                        return window.APP && window.APP.isCompareMode && window.APP.data && window.APP.data.doc && window.APP.data.doc.revisions && window.APP.data.doc.revisions.getAllExistingRevisions && window.APP.data.doc.revisions.getAllExistingRevisions()
                    }, this.operateCompareRevisionItem = function(e, t, n) {
                        window.APP.isCompareMode ? f.a.dispatchEvent(f.a.compare.OPERATE_REVISION_ITEM, {
                            rcId: e,
                            type: t,
                            callback: n
                        }) : console.error("❤ 非对比模式无法调用相关接口", t)
                    }, this.switchStyleSet = function(e) {
                        n.app.editor.cmdExecutor.sendCommandBlock({
                            name: "switchStyleSet",
                            param: e
                        })
                    }, this.directInsertAIContent = function(e) {
                        return Qe((function(t) {
                            n.ai.directInsertAIContent(e, t)
                        }), {
                            needResult: !0
                        })
                    }, this.app = t, this.api = t.api, this.data = t.data, this.doc = t.data.doc, this.selection = t.data.selection, this.editor = t.editor, this.documentApi = new Q(this.app, this.doc), this.editApi = new oe(this.app), this.workspaceApi = new ae(this.app), this.cooperation = new H(this.app), this.pageInfo = new N(this.app, this.data), this.bookmark = new B(this.app, this.data), this.docMap = new F(this.app, this.data), this.hyperlink = new q(this.app, this.data), this.fields = new le(this.app, this.data), this.renderConfigure = new ue(this.app), this.revision = new Te(this.app), this.comment = new Ce(this.app), this.dropdownListControl = new xe(this.app), this.eventRefire = new $.b, this.ai = new ze, this._getContentControlsUtils(), requestAnimationFrame((function() {
                        f.a.dispatchEvent("open_api_ready")
                    }))
                }
                var t, n, o, i, s, c, p, g, m;
                return d()(e, [{
                    key: "clearAll",
                    value: function(e) {
                        this.pageInfo.clearAll(), this.workspaceApi.clearAll(), this.comment.clearAll && this.comment.clearAll(), this.eventRefire.clearAll(), this.documentApi.clearAll(), this.contentControls && (this.contentControls.clearAll(), this.contentControls = null)
                    }
                }, {
                    key: "replaceBookmarkContent",
                    value: (m = l()(regeneratorRuntime.mark((function e(t) {
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this.bookmark.replaceBookmarkContent(t);
                                case 2:
                                    return e.abrupt("return", e.sent);
                                case 3:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return m.apply(this, arguments)
                    })
                }, {
                    key: "getBookmarkText",
                    value: function(e) {
                        return this.bookmark.getBookmarkText(e)
                    }
                }, {
                    key: "getAllBookmarks",
                    value: function() {
                        return this.bookmark.getAllBookmarks()
                    }
                }, {
                    key: "deleteBookmark",
                    value: function(e) {
                        var t = this;
                        return Qe((function(n) {
                            t.bookmark.deleteBookmark(e, n)
                        }))
                    }
                }, {
                    key: "insertBookmark",
                    value: function(e, t) {
                        this.bookmark.insertBookmark(e, t)
                    }
                }, {
                    key: "locateBookMark",
                    value: function(e) {
                        this.bookmark.locateBookMark(e)
                    }
                }, {
                    key: "bookmarksCount",
                    value: function() {
                        return this.bookmark.getBookmarksCount()
                    }
                }, {
                    key: "bookmarkExist",
                    value: function(e) {
                        return this.bookmark.exists(e)
                    }
                }, {
                    key: "bookmarkBegin",
                    value: function(e) {
                        return this.bookmark.bookmarkBegin(e)
                    }
                }, {
                    key: "bookmarkEnd",
                    value: function(e) {
                        return this.bookmark.bookmarkEnd(e)
                    }
                }, {
                    key: "setDefaultSorting",
                    value: function(e) {
                        this.bookmark.setDefaultSorting(e)
                    }
                }, {
                    key: "getDefaultSorting",
                    value: function() {
                        return this.bookmark.getDefaultSorting()
                    }
                }, {
                    key: "setShowBookMarks",
                    value: function(e) {
                        window.APP.editor.viewSettings.changeShowBkmkMarks(e)
                    }
                }, {
                    key: "getShowBookMarks",
                    value: function() {
                        return window.APP.editor.viewSettings.getShowBkmkMarks()
                    }
                }, {
                    key: "bookmarkStoryType",
                    value: function(e) {
                        switch (this.bookmark.bookmarkStoryType(e)) {
                            case se.Footnote:
                                return 2;
                            case se.Comment:
                                return 4;
                            case se.Endnote:
                                return 3;
                            case se.Textbox:
                            case se.TextboxInHF:
                                return 5;
                            case se.HeaderFooter:
                                return this.checkIsInFooter(e) ? 9 : 7;
                            case se.MainText:
                            default:
                                return 1
                        }
                    }
                }, {
                    key: "checkIsInFooter",
                    value: function(e) {
                        return this.bookmark.checkIsInFooter(e)
                    }
                }, {
                    key: "bookmarkColumn",
                    value: function(e) {
                        return this.bookmark.bookmarkColumn(e)
                    }
                }, {
                    key: "insertWatermark",
                    value: function(e, t) {
                        this.editor.insertWatermark(e, t)
                    }
                }, {
                    key: "deleteWatermark",
                    value: function(e, t) {
                        this.editor.deleteWatermark(e, t)
                    }
                }, {
                    key: "modifyWaterMark",
                    value: function(e, t) {
                        this.editor.modifyWaterMark(e, t)
                    }
                }, {
                    key: "insertDocumentField",
                    value: function(e, t, n) {
                        var o = this;
                        return Qe((function(r) {
                            o.editor.insertDocumentField(e, t, n, r)
                        }))
                    }
                }, {
                    key: "insertDocumentFields",
                    value: function(e) {
                        var t = this;
                        return Qe((function(n) {
                            t.editor.insertDocumentFields(e, n)
                        }))
                    }
                }, {
                    key: "deleteDocumentField",
                    value: function(e, t) {
                        var n = this;
                        return Qe((function(o) {
                            n.editor.deleteDocumentField(e, t, o)
                        }))
                    }
                }, {
                    key: "documentFieldOp",
                    value: function(e, t) {
                        var n = this;
                        return Qe((function(o) {
                            n.editor.documentFieldOp(e, t, o)
                        }))
                    }
                }, {
                    key: "allDocumentFieldsOp",
                    value: function(e) {
                        var t = this;
                        return Qe((function(n) {
                            t.editor.allDocumentFieldOp(e, n)
                        }))
                    }
                }, {
                    key: "getDocumentFieldValue",
                    value: function(e) {
                        return this.doc.documentFields.getValueByName(e)
                    }
                }, {
                    key: "setDocumentFieldValue",
                    value: function(e, t) {
                        var n = this;
                        return Qe((function(o) {
                            n.editor.setDocumentFieldValue(e, t, o)
                        }))
                    }
                }, {
                    key: "setDocumentFieldsValues",
                    value: function(e) {
                        var t = this;
                        return Qe((function(n) {
                            t.editor.setDocumentFieldsValues(e, n)
                        }))
                    }
                }, {
                    key: "goto",
                    value: function(e) {
                        this.selection.setPosition(e, e)
                    }
                }, {
                    key: "findText",
                    value: (g = l()(regeneratorRuntime.mark((function e(t) {
                        var n, o = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {
                                showHighlight: !0
                            },
                            r = arguments[2];
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this.editor.findContent({
                                        text: t,
                                        options: o,
                                        range: r
                                    });
                                case 2:
                                    if (!(n = e.sent) || n.canceled) {
                                        e.next = 6;
                                        break
                                    }
                                    return o.showHighlight && (this.data.doc.findResults = n.findRanges, this.app.workspace.refreshDryly()), e.abrupt("return", n.findRanges);
                                case 6:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return g.apply(this, arguments)
                    })
                }, {
                    key: "cancelFindText",
                    value: function() {
                        this.editor.cancelFindContent(), this.data.doc.clearFindResults(), this.app.workspace.refreshDryly()
                    }
                }, {
                    key: "replaceText",
                    value: function(e) {
                        try {
                            return this.editor.replaceContent(e)
                        } catch (e) {
                            console.error(e)
                        }
                        return !1
                    }
                }, {
                    key: "switchToEdit",
                    value: function() {
                        return this.doc.textStream.getRevisionTextStream().setTrackChanges(!1), !0
                    }
                }, {
                    key: "switchToRevision",
                    value: function() {
                        return this.doc.textStream.getRevisionTextStream().setTrackChanges(!0), !0
                    }
                }, {
                    key: "switchRevisionBtn",
                    value: function(e) {
                        this.editor.viewSettings.setIsShowRevisionBtn(e)
                    }
                }, {
                    key: "acceptAllRevisions",
                    value: function() {
                        var e = this,
                            t = arguments.length > 0 && void 0 !== arguments[0] && arguments[0],
                            n = arguments.length > 1 && void 0 !== arguments[1] && arguments[1];
                        return Oe((function(o) {
                            e.editor.acceptAllRevisions(t, n, o)
                        }))
                    }
                }, {
                    key: "rejectAllRevisions",
                    value: function() {
                        var e = this,
                            t = arguments.length > 0 && void 0 !== arguments[0] && arguments[0],
                            n = arguments.length > 1 && void 0 !== arguments[1] && arguments[1];
                        return Oe((function(o) {
                            e.editor.rejectAllRevisions(t, n, o)
                        }))
                    }
                }, {
                    key: "revisionOp",
                    value: function(e, t, n) {
                        var o = this;
                        return Oe((function(r) {
                            o.editor.revisionOp(e, t, n, r)
                        }))
                    }
                }, {
                    key: "deleteAllComments",
                    value: function() {
                        var e = arguments.length > 0 && void 0 !== arguments[0] && arguments[0];
                        this.editor.deleteAllComments(e)
                    }
                }, {
                    key: "insertComment",
                    value: (p = l()(regeneratorRuntime.mark((function e(t, n, o) {
                        var r = !(arguments.length > 3 && void 0 !== arguments[3]) || arguments[3];
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.abrupt("return", this.editor.addComment(t, n, o, r));
                                case 1:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e, t, n) {
                        return p.apply(this, arguments)
                    })
                }, {
                    key: "deleteComment",
                    value: function(e, t) {
                        this.editor.deleteComment(e, t)
                    }
                }, {
                    key: "getDocCommentData",
                    value: (c = l()(regeneratorRuntime.mark((function e(t, n) {
                        var o;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this.app.workspace.revisionComment.getDocCommentData(t, n);
                                case 2:
                                    return o = e.sent, e.abrupt("return", o);
                                case 4:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e, t) {
                        return c.apply(this, arguments)
                    })
                }, {
                    key: "getRevisionData",
                    value: function() {
                        for (var e = [], t = 0; t < this.doc.concernRanges.length; t++) {
                            var n = this.doc.concernRanges[t],
                                o = n.pos,
                                r = n.len,
                                i = Object(v.b)(this.data, o, r, 0);
                            e.push.apply(e, a()(i))
                        }
                        return e.map((function(e) {
                            return {
                                user: e.user,
                                leader: e.leader,
                                content: e.content,
                                begin: e.begin,
                                end: e.end,
                                type: e.type,
                                date: e.date,
                                userID: e.userID
                            }
                        }))
                    }
                }, {
                    key: "_getPageNum",
                    value: function() {
                        return this.pageInfo._getPageNum()
                    }
                }, {
                    key: "getPageNum",
                    value: function() {
                        return this.pageInfo.getPageNum()
                    }
                }, {
                    key: "jumpToPage",
                    value: function(e) {
                        return this.pageInfo.jumpToPage(e)
                    }
                }, {
                    key: "cancelJumpToPage",
                    value: function() {
                        return this.pageInfo.cancelJumpToPage()
                    }
                }, {
                    key: "onCurrentPageChange",
                    value: function(e) {
                        this.pageInfo.onCurrentPageChange(e)
                    }
                }, {
                    key: "offCurrentPageChange",
                    value: function(e) {
                        this.pageInfo.offCurrentPageChange(e)
                    }
                }, {
                    key: "onPreviewPagesLimit",
                    value: function(e) {
                        this.pageInfo.onPreviewPagesLimit(e)
                    }
                }, {
                    key: "updatePageInfo",
                    value: function() {
                        this.pageInfo.updatePageInfo()
                    }
                }, {
                    key: "checkPreviewLimit",
                    value: function() {
                        this.pageInfo.checkPreviewLimit()
                    }
                }, {
                    key: "_getContentControlsUtils",
                    value: function() {
                        return this.contentControls || (this.contentControls = new h.b(this.editor, this.api, this.data)), this.contentControls
                    }
                }, {
                    key: "insertController",
                    value: function(e) {
                        var t = this;
                        return new Promise((function(n, o) {
                            t.app.formatContentController.insertController(e, (function(r) {
                                if (r && r.success) {
                                    var i = t.selection.getNormalRange().pos,
                                        a = t.app.formatContentController.getInnerMostControl(i);
                                    a ? n(a) : o(new Error("Insert type = " + e.type + " ContentControl fail"))
                                } else o(new Error("Insert type = " + e.type + " ContentControl fail"))
                            })) || o(new Error("Insert type = " + e.type + " ContentControl fail"))
                        }))
                    }
                }, {
                    key: "editJdeControl",
                    value: function(e) {
                        var t = this;
                        return new Promise((function(n, o) {
                            var i = {
                                name: "editJdeControl",
                                param: r()({}, e),
                                cb: function(e) {
                                    n(e.success)
                                }
                            };
                            t.app.editor.cmdExecutor.exec(i)
                        }))
                    }
                }, {
                    key: "insertContentController",
                    value: function() {
                        var e = this;
                        return new Promise((function(t, n) {
                            e.app.formatContentController.insertContentControllers((function() {
                                var n = null,
                                    o = e.data.selection.activeCtrls;
                                n = o.length ? o[0] : e.app.formatContentController.getInnerMostControl(e.selection.begin.position), t(n)
                            })) || n()
                        }))
                    }
                }, {
                    key: "getContentControlsCount",
                    value: function() {
                        return this._getContentControlsUtils().getItemsCount()
                    }
                }, {
                    key: "getContentControlRange",
                    value: function(e) {
                        return this._getContentControlsUtils().getItemRange(e)
                    }
                }, {
                    key: "getContentControlInfo",
                    value: function(e, t) {
                        return this._getContentControlsUtils().getItemInfo(e, t)
                    }
                }, {
                    key: "setContentControlInfo",
                    value: function(e, t, n) {
                        return this._getContentControlsUtils().setItemInfo(e, t, n)
                    }
                }, {
                    key: "importDataIntoFields",
                    value: function(e, t) {
                        return this._getContentControlsUtils().importDataIntoItems(e, t)
                    }
                }, {
                    key: "setUsersColor",
                    value: function(e, t) {
                        this.selection.selCoop.coopInfo.setUsersColor(e, t)
                    }
                }, {
                    key: "toggleUserAvatarVisiblityInMainContent",
                    value: function(e) {
                        this.app.workspace.toggleCooparationAvatarVisibleState(e)
                    }
                }, {
                    key: "previousPosition",
                    value: function() {
                        this.data.selection.selAlter.previousPosition()
                    }
                }, {
                    key: "nextPosition",
                    value: function() {
                        this.data.selection.selAlter.nextPosition()
                    }
                }, {
                    key: "upPosition",
                    value: function() {
                        this.data.selection.selAlter.upPosition()
                    }
                }, {
                    key: "downPosition",
                    value: function() {
                        this.data.selection.selAlter.downPosition()
                    }
                }, {
                    key: "insertText",
                    value: function(e) {
                        var t = this;
                        return new Promise((function(n, o) {
                            t.selection.getNormalRange().len > 0 && t.editor.preDeleteText();
                            var r = setTimeout((function() {
                                r = 0, o("insert text timeout")
                            }), 1e4);
                            t.editor.insertText(e, {
                                isBlock: !0,
                                cb: function(e) {
                                    r && (clearTimeout(r), r = 0, e ? n() : o("insert text error"))
                                }
                            })
                        }))
                    }
                }, {
                    key: "insertParagraph",
                    value: function() {
                        this.editor.insertParagraph()
                    }
                }, {
                    key: "insertBreak",
                    value: function(e, t) {
                        this.editor.insertBreak(e, t)
                    }
                }, {
                    key: "deleteLine",
                    value: function() {
                        var e = this.data.selection.getNormalRange(),
                            t = this.data.typoinfo.collectTextLines({
                                begin: e.pos,
                                end: e.pos + e.len
                            });
                        if (t && t.length > 0) {
                            var n = t[0];
                            this.data.selection.setPosition(n.range.begin, n.range.end - 1), this.editor.deleteText(!1)
                        }
                    }
                }, {
                    key: "deleteText",
                    value: function() {
                        this.app.editor.deleteText(!0)
                    }
                }, {
                    key: "_getTableTools",
                    value: function() {
                        return this.tableTools || (this.tableTools = new O(this.editor, this.app.data)), this.tableTools
                    }
                }, {
                    key: "insertTable",
                    value: function(e, t, n, o, r) {
                        var i = this,
                            a = this._getTableTools();
                        return a.insertTable(e, t, n, o, r).then((function() {
                            return a.getTable(i.selection.getNormalRange(), 1)
                        }), (function(e) {
                            return Promise.reject(e)
                        }))
                    }
                }, {
                    key: "insertTableOfStyle",
                    value: function(e, t, n, o) {
                        var r = this,
                            i = this._getTableTools();
                        return i.insertTableOfStyle(e, t, n, o).then((function() {
                            return i.getTable(r.selection.getNormalRange(), 1)
                        }), (function(e) {
                            return Promise.reject(e)
                        }))
                    }
                }, {
                    key: "deleteTable",
                    value: function(e) {
                        this._getTableTools().deleteTable(e)
                    }
                }, {
                    key: "deleteCustomTable",
                    value: function(e, t, n, o, i) {
                        var a = this;
                        return Qe((function(s) {
                            var l = r()({
                                pos: e,
                                len: t,
                                isBackspace: n,
                                celltitleinfos: o
                            }, i);
                            a.app.editor.cmdExecutor.sendCommandBlock({
                                name: "deleteCustomTable",
                                param: l
                            }, (function() {
                                s({
                                    success: !0
                                })
                            }))
                        }))
                    }
                }, {
                    key: "deleteCustomTableItem",
                    value: function(e, t, n, o) {
                        var i = this;
                        return Qe((function(a) {
                            var s = r()({
                                pos: e,
                                len: t,
                                celltitleinfos: n
                            }, o);
                            i.app.editor.cmdExecutor.sendCommandBlock({
                                name: "deleteCustomTableItem",
                                param: s
                            }, (function() {
                                a({
                                    success: !0
                                })
                            }))
                        }))
                    }
                }, {
                    key: "getTableCount",
                    value: function(e) {
                        return this._getTableTools().getTableCount(e)
                    }
                }, {
                    key: "addRow",
                    value: function(e, t, n) {
                        this._getTableTools().addRow(e, t, n)
                    }
                }, {
                    key: "addRowOfCustom",
                    value: function(e, t, n, o) {
                        var r = this;
                        return Qe((function(i) {
                            r._getTableTools().addRowOfCustom(e, t, n, o, (function() {
                                i({
                                    success: !0
                                })
                            }))
                        }))
                    }
                }, {
                    key: "deleteRow",
                    value: function(e, t, n) {
                        this._getTableTools().deleteRow(e, t, n)
                    }
                }, {
                    key: "setRowHeight",
                    value: function(e, t, n, o, r) {
                        this._getTableTools().setRowHeight(e, t, n, o, r)
                    }
                }, {
                    key: "addColumn",
                    value: function(e, t, n) {
                        this._getTableTools().addColumn(e, t, n)
                    }
                }, {
                    key: "setColumnWidth",
                    value: function(e, t, n, o, r) {
                        this._getTableTools().setColumnWidth(e, t, n, o, r)
                    }
                }, {
                    key: "deleteColumn",
                    value: function(e, t, n) {
                        this._getTableTools().deleteColumn(e, t, n)
                    }
                }, {
                    key: "getTableRange",
                    value: function(e, t) {
                        return this._getTableTools().getTableRange(e, t)
                    }
                }, {
                    key: "getRowRange",
                    value: function(e, t, n) {
                        return this._getTableTools().getRowRange(e, t, n)
                    }
                }, {
                    key: "getCellRange",
                    value: function(e, t, n, o) {
                        return this._getTableTools().getCellRange(e, t, n, o)
                    }
                }, {
                    key: "getCells",
                    value: function(e, t, n) {
                        return this._getTableTools().getCells(e, t, n)
                    }
                }, {
                    key: "getCell",
                    value: function(e, t, n, o) {
                        return this._getTableTools().getCell(e, t, n, o)
                    }
                }, {
                    key: "getRowCount",
                    value: function(e, t) {
                        return this._getTableTools().getRowCount(e, t)
                    }
                }, {
                    key: "getColumnCount",
                    value: function(e, t) {
                        return this._getTableTools().getColumnCount(e, t)
                    }
                }, {
                    key: "getCellCount",
                    value: function(e, t, n) {
                        return this._getTableTools().getCellCount(e, t, n)
                    }
                }, {
                    key: "getPaddingOfTable",
                    value: function(e, t, n, o) {
                        return this._getTableTools().getPadding(e, t, n, o)
                    }
                }, {
                    key: "getVerticalAlignmentOfTable",
                    value: function(e, t, n, o) {
                        return this._getTableTools().getVerticalAlignment(e, t, n, o)
                    }
                }, {
                    key: "setVerticalAlignmentOfTable",
                    value: function(e, t, n, o, r, i) {
                        this._getTableTools().setVerticalAlignment(e, t, n, o, r, i)
                    }
                }, {
                    key: "mergeOfTable",
                    value: function(e, t) {
                        return this._getTableTools().merge(e, t)
                    }
                }, {
                    key: "splitOfTable",
                    value: function(e, t, n, o) {
                        return this._getTableTools().split(e, t, n, o)
                    }
                }, {
                    key: "autoAdjustTable",
                    value: function(e, t) {
                        return this.editor.autoAdjustTable(e, t)
                    }
                }, {
                    key: "switchTableDashLineStatus",
                    value: function(e) {
                        var t = Xe.e(Xe.i.NOT_SHOW_DASHED_BORDER);
                        if ("boolean" != typeof e || !t === e) return !t;
                        Xe.h(Xe.i.NOT_SHOW_DASHED_BORDER, !e, null, null, Xe.a.PREFERENCE), window.APP.workspace.throttleForceRefresh()
                    }
                }, {
                    key: "inlineShapesCount",
                    value: function(e) {
                        return this.shapeTools.inlineShapesCount(e)
                    }
                }, {
                    key: "getInlineShapeOleFormat",
                    value: function(e, t) {
                        return this.shapeTools.getInlineShapeOleFormat(e, t)
                    }
                }, {
                    key: "getShapeOleFormat",
                    value: function(e, t) {
                        return this.shapeTools.getShapeOleFormat(e, t)
                    }
                }, {
                    key: "deleteInlineShape",
                    value: function(e, t) {
                        this.shapeTools.deleteInlineShape(e, t)
                    }
                }, {
                    key: "shapesCount",
                    value: function(e) {
                        return this.shapeTools.shapesCount(e)
                    }
                }, {
                    key: "deleteShape",
                    value: function(e, t) {
                        this.shapeTools.deleteShape(e, t)
                    }
                }, {
                    key: "addPicture",
                    value: function(e, t, n, o, r) {
                        var i = {
                            shapeTreeType: 1,
                            linkToFile: t,
                            saveWithDocument: n,
                            range: o,
                            customData: r
                        };
                        return this.shapeTools.addPicture(e, i)
                    }
                }, {
                    key: "addPicture2",
                    value: function(e, t, n, o, r, i, a) {
                        var s = {
                            shapeTreeType: 0,
                            linkToFile: t,
                            saveWithDocument: n,
                            left: o,
                            top: r,
                            width: i,
                            height: a
                        };
                        return this.shapeTools.addPicture(e, s)
                    }
                }, {
                    key: "setInlineShapeHeight",
                    value: function(e, t, n) {
                        var o = this;
                        return Qe((function(r) {
                            o.shapeTools.setInlineShapeHeight(e, t, r, n)
                        }))
                    }
                }, {
                    key: "setInlineShapeWidth",
                    value: function(e, t, n) {
                        var o = this;
                        return Qe((function(r) {
                            o.shapeTools.setInlineShapeWidth(e, t, r, n)
                        }))
                    }
                }, {
                    key: "setShapeHeight",
                    value: function(e, t, n) {
                        var o = this;
                        return Qe((function(r) {
                            o.shapeTools.setShapeHeight(e, t, r, n)
                        }))
                    }
                }, {
                    key: "setShapeWidth",
                    value: function(e, t, n) {
                        var o = this;
                        return Qe((function(r) {
                            o.shapeTools.setShapeWidth(e, t, r, n)
                        }))
                    }
                }, {
                    key: "offsetLeft",
                    value: function(e, t, n) {
                        return this.shapeTools.offsetLeft(e, t, n)
                    }
                }, {
                    key: "offsetTop",
                    value: function(e, t, n) {
                        return this.shapeTools.offsetTop(e, t, n)
                    }
                }, {
                    key: "convertToInlineShape",
                    value: function(e, t) {
                        this.shapeTools.convertToInlineShape(e, t)
                    }
                }, {
                    key: "convertToShape",
                    value: function(e, t) {
                        this.shapeTools.convertToShape(e, t)
                    }
                }, {
                    key: "getInlineShapeData",
                    value: function(e, t, n) {
                        return this.shapeTools.getInlineShapeData(e, t, n)
                    }
                }, {
                    key: "getShapeData",
                    value: function(e, t, n) {
                        return this.shapeTools.getShapeData(e, t, n)
                    }
                }, {
                    key: "getInlineShapeExtData",
                    value: function(e, t) {
                        return this.shapeTools.getInlineShapeExtData(e, t)
                    }
                }, {
                    key: "getShapeExtData",
                    value: function(e, t) {
                        return this.shapeTools.getShapeExtData(e, t)
                    }
                }, {
                    key: "setRevisionsView",
                    value: function(e) {
                        var t = this;
                        return Qe((function(n) {
                            t.editor.viewSettings.setRevisionsView(e, n)
                        }))
                    }
                }, {
                    key: "getRevisionsView",
                    value: function() {
                        return this.editor.viewSettings.getRevisionsView()
                    }
                }, {
                    key: "setRevisionsMode",
                    value: function(e) {
                        var t = this;
                        return Qe((function(n) {
                            t.editor.viewSettings.setRevisionsMode(e, n)
                        }))
                    }
                }, {
                    key: "getRevisionsMode",
                    value: function() {
                        return this.editor.viewSettings.getRevisionsMode()
                    }
                }, {
                    key: "setShowRevisionsAndComments",
                    value: function(e) {
                        var t = this;
                        return Qe((function(n) {
                            t.editor.viewSettings.setShowRevisionsAndComments(e, n)
                        }))
                    }
                }, {
                    key: "setShowRevisionsFrame",
                    value: function(e) {
                        return this.editor.viewSettings.changeShowRevisionsFrame(e)
                    }
                }, {
                    key: "setFontName",
                    value: function(e, t) {
                        var n = e,
                            o = {
                                opType: 8,
                                value: t
                            },
                            r = {
                                name: "formatOp",
                                param: Object.assign({
                                    pos: n.pos,
                                    len: n.len,
                                    rgs: [n]
                                }, o)
                            };
                        this.app.editor.cmdExecutor.exec(r)
                    }
                }, {
                    key: "setFontSize",
                    value: function(e, t) {
                        var n = e,
                            o = {
                                opType: 4,
                                value: parseInt(Object(k.d)(t))
                            },
                            r = {
                                name: "formatOp",
                                param: Object.assign({
                                    pos: n.pos,
                                    len: n.len,
                                    rgs: [n]
                                }, o)
                            };
                        this.app.editor.cmdExecutor.exec(r)
                    }
                }, {
                    key: "setFontColor",
                    value: function(e, t) {
                        var n = e,
                            o = {
                                opType: 9,
                                value: parseInt(t.substring(1), 16),
                                isAuto: !1
                            },
                            r = {
                                name: "formatOp",
                                param: Object.assign({
                                    pos: n.pos,
                                    len: n.len,
                                    rgs: [n]
                                }, o)
                            };
                        this.app.editor.cmdExecutor.exec(r)
                    }
                }, {
                    key: "setFontHighlightColor",
                    value: function(e, t) {
                        this.app.editor.font.setHighlightColor(t, e)
                    }
                }, {
                    key: "setFirstLineIndent",
                    value: function(e, t, n) {
                        var o = {
                                pos: n.pos,
                                len: n.len,
                                opType: pe.H,
                                value: e,
                                unit: t,
                                rgs: [n]
                            },
                            r = this.selection.selInfo.getLeftIndent();
                        r.isMix || r.isRef && 0 !== r.val || (o.leftIndentVal = r.val / 20);
                        var i = {
                            name: "formatOp",
                            param: o
                        };
                        this.app.editor.cmdExecutor.exec(i)
                    }
                }, {
                    key: "setLineSpacingRelative",
                    value: function(e, t, n, o) {
                        if (e && "number" != typeof e) console.error("Value is not a valid value!!");
                        else if (o && "number" != typeof o) console.error("Unit is not a valid value!!");
                        else {
                            var r = parseFloat(e.toFixed(2));
                            if (n === de.d) {
                                var i = !1;
                                switch (o) {
                                    case fe.c.Unit_pt:
                                        i = r > 1e3;
                                        break;
                                    case fe.c.Unit_inc:
                                        i = r > 22;
                                        break;
                                    case fe.c.Unit_cm:
                                        i = r > 55;
                                        break;
                                    case fe.c.Unit_mm:
                                        i = r > 550;
                                        break;
                                    default:
                                        i = !0
                                }
                                if (r <= 0 && (i = !0), i) return void console.error("Value or Unit is Out of range!!");
                                r = fe.d.init(r, o).pt
                            }
                            var a = {
                                name: "formatOp",
                                param: {
                                    pos: t.pos,
                                    len: t.len,
                                    opType: pe.O,
                                    value: r,
                                    rule: n,
                                    unit: o,
                                    rgs: [t]
                                }
                            };
                            this.app.editor.cmdExecutor.exec(a)
                        }
                    }
                }, {
                    key: "setParagraphAlignment",
                    value: function(e, t) {
                        var n = {
                                pos: t.pos,
                                len: t.len,
                                opType: pe.A,
                                value: e,
                                rgs: [t]
                            },
                            o = t.pos + t.len,
                            r = window.APP.formatContentController.getInnerMostControl(o, !0);
                        r && r.isRepeatItem && r.pos === o && n.len--;
                        var i = {
                            name: "formatOp",
                            param: n
                        };
                        this.app.editor.cmdExecutor.exec(i)
                    }
                }, {
                    key: "setOutlineLevel",
                    value: function(e, t) {
                        var n = Object(qe.a)(Object(qe.b)(this.doc.textStream.getText(t.pos, t.len - 1), X.c));
                        n.length > 11 && (n = n.substr(0, 5) + "..." + n.substr(n.length - 5, 5));
                        var o = {
                            name: "formatOp",
                            param: {
                                pos: t.pos,
                                len: t.len,
                                opType: pe.P,
                                value: e,
                                string: n,
                                rgs: [t]
                            }
                        };
                        this.app.editor.cmdExecutor.exec(o)
                    }
                }, {
                    key: "getOutlineLevel",
                    value: function(e) {
                        var t = this.doc.getDataLogic("final").getPapx(e);
                        return t && t.prop && t.prop.out_line_level
                    }
                }, {
                    key: "setInsideLineStyle",
                    value: function(e, t, n, o) {}
                }, {
                    key: "setInsideLineWidth",
                    value: function(e, t, n, o) {}
                }, {
                    key: "setInsideColorIndex",
                    value: function(e, t, n, o) {}
                }, {
                    key: "getDocFieldStyle",
                    value: function(e) {
                        var t = {
                            pos: e.pos,
                            len: e.len
                        };
                        this.data.api.queryCommandQueue("copyFormat", t)
                    }
                }, {
                    key: "applyStyleToDocField",
                    value: function(e, t) {
                        var n = {
                            pos: e.pos,
                            len: e.len
                        };
                        this.app.editor.cmdExecutor.sendCommandBlock({
                            name: "formatPainter",
                            param: n
                        }, t)
                    }
                }, {
                    key: "setZoom",
                    value: function(e) {
                        f.a.dispatchEvent(f.a.zoom.DOC_SCALE, {
                            zoom: e,
                            param: {
                                source: "api"
                            }
                        })
                    }
                }, {
                    key: "startAI",
                    value: function(e) {
                        this.ai.startAI(e)
                    }
                }, {
                    key: "streamRender",
                    value: function(e, t) {
                        this.ai.streamRender(e, t)
                    }
                }, {
                    key: "switchTypoMode",
                    value: function(e) {
                        switch (this.app.data.getCurrentTypoMode()) {
                            case he.a.MODE_PC:
                                if (e) return this.app.viewUIL.onViewModeChanged(he.a.MODE_WEB, this.app.isReadOnly());
                                break;
                            case he.a.MODE_WEB:
                                if (!e) return this.app.viewUIL.onViewModeChanged(he.a.MODE_PC, this.app.isReadOnly());
                                break;
                            case he.a.MODE_MOBILE:
                                if (!e) return this.app.viewUIL.updateViewModeStates(!1, he.a.MODE_PAGINATION);
                                break;
                            case he.a.MODE_PAGINATION:
                                if (e) return this.app.viewUIL.updateViewModeStates(!1, he.a.MODE_MOBILE)
                        }
                        return Promise.resolve(!0)
                    }
                }, {
                    key: "switchFileName",
                    value: function(e) {
                        f.a.dispatchEvent(f.a.webMode.ON_FILENAME_SETTING_CHANGE, {
                            isVisible: e
                        })
                    }
                }, {
                    key: "switchDocMap",
                    value: function(e) {
                        f.a.dispatchEvent(e ? f.a.docmap.SHOW : f.a.docmap.HIDE)
                    }
                }, {
                    key: "switchComments",
                    value: function(e) {
                        this.app.appApi.showComments({
                            checked: e
                        })
                    }
                }, {
                    key: "switchCommentsInPara",
                    value: function(e) {
                        $e && (f.a.dispatchEvent(f.a.comments.TOGGLE_COMMENT_SHOW_IN_PARA, {
                            showCommentInPara: e
                        }), Object(ge.b)(e), f.a.dispatchEvent(f.a.comments.COMMENT_SHOW_IN_PARA, {
                            showComment: e
                        }))
                    }
                }, {
                    key: "hasComments",
                    value: function() {
                        return !this.app.data.doc.comments.rangeClass.tree.empty()
                    }
                }, {
                    key: "hasDocMap",
                    value: function() {
                        return this.docMap.hasDocMap()
                    }
                }, {
                    key: "hasPage",
                    value: function(e) {
                        return this.pageInfo.hasPage(e)
                    }
                }, {
                    key: "getWordStat",
                    value: function() {
                        return this.pageInfo.getWordStat()
                    }
                }, {
                    key: "insertHyperLink",
                    value: function(e, t) {
                        this.hyperlink.insertHyperLink(e, t)
                    }
                }, {
                    key: "insertCustomHyperLink",
                    value: function(e, t) {
                        this.hyperlink.insertCustomHyperLink(e, t)
                    }
                }, {
                    key: "onDocMapPanelChange",
                    value: function(e) {
                        this.docMap.onDocMapPanelChange(e)
                    }
                }, {
                    key: "offDocMapPanelChange",
                    value: function(e) {
                        this.docMap.offDocMapPanelChange(e)
                    }
                }, {
                    key: "getGCPByViewPos",
                    value: function(e, t) {
                        return this.app.uilManager.getGCPByViewPos(e, t)
                    }
                }, {
                    key: "makeGCPVisible",
                    value: (s = l()(regeneratorRuntime.mark((function e(t, n) {
                        var o, r, i;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return o = window.APP.data.doc.concernRanges[1].pos, r = void 0, t >= o ? r = this.app.workspace.makeContentVisible(t, {
                                        isTimeLimited: !1,
                                        horizontal: !1
                                    }) : ((i = Object(Ye.b)(t)).then((function(e) {
                                        window.APP.data.selection.setPosition(t, t, {
                                            isSend: !0
                                        }), window.APP.workspace.makesureCursorVisible(!0, !0, n)
                                    })), r = {
                                        promise: i,
                                        cancel: i.cancel
                                    }), e.abrupt("return", r);
                                case 4:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e, t) {
                        return s.apply(this, arguments)
                    })
                }, {
                    key: "getRelativePosByGcp",
                    value: function(e) {
                        return this.app.workspace.getRelativePosByGcp(e)
                    }
                }, {
                    key: "highlightRange",
                    value: function(e, t) {
                        var n = t.color,
                            o = void 0 === n ? "#FFBD7A" : n,
                            r = t.isImmediately,
                            i = void 0 !== r && r,
                            a = t.blinkTime,
                            s = void 0 === a ? 200 : a,
                            l = t.intervalTime,
                            c = void 0 === l ? 600 : l,
                            u = t.totalTime,
                            p = {
                                range: e,
                                color: o,
                                isImmediately: i
                            },
                            d = {
                                blinkTime: s,
                                intervalTime: c,
                                totalTime: void 0 === u ? 3e3 : u
                            };
                        this.app.setSelectionHightLight(p, d, t.cb)
                    }
                }, {
                    key: "setCustomDocProperty",
                    value: function(e, t) {
                        return this.editor.setDocProps([{
                            name: e,
                            val: t
                        }])
                    }
                }, {
                    key: "_getDocumentPropertyTool",
                    value: function() {
                        return this.docPropertyTool || (this.docPropertyTool = new ve), this.docPropertyTool
                    }
                }, {
                    key: "calcDocumentId",
                    value: function(e, t, n, o, r, i) {
                        return this._getDocumentPropertyTool().calcDocumentId(e, t, n, o, r, i)
                    }
                }, {
                    key: "getAllReviewers",
                    value: (i = l()(regeneratorRuntime.mark((function e() {
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.abrupt("return", this.editor.getReviewersInfo().catch((function() {
                                        return []
                                    })));
                                case 1:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function() {
                        return i.apply(this, arguments)
                    })
                }, {
                    key: "setReviewFilter",
                    value: function(e) {
                        var t = this;
                        return Oe((function(n) {
                            t.editor.viewSettings.setReviewFilter(e, n)
                        }))
                    }
                }, {
                    key: "getCatalogCount",
                    value: (o = l()(regeneratorRuntime.mark((function e() {
                        var t, n;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this.fields.getAllFields();
                                case 2:
                                    if (e.t0 = e.sent, e.t0) {
                                        e.next = 5;
                                        break
                                    }
                                    e.t0 = [];
                                case 5:
                                    if (0 !== (t = e.t0).length) {
                                        e.next = 8;
                                        break
                                    }
                                    return e.abrupt("return", 0);
                                case 8:
                                    return n = [], t.forEach((function(e) {
                                        "TOC" === e.type && n.push(e)
                                    })), e.abrupt("return", n.length);
                                case 11:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function() {
                        return o.apply(this, arguments)
                    })
                }, {
                    key: "getCatalog",
                    value: (n = l()(regeneratorRuntime.mark((function e(t) {
                        var n, o;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this.fields.getAllFields();
                                case 2:
                                    if (e.t0 = e.sent, e.t0) {
                                        e.next = 5;
                                        break
                                    }
                                    e.t0 = [];
                                case 5:
                                    if (0 !== (n = e.t0).length) {
                                        e.next = 8;
                                        break
                                    }
                                    return e.abrupt("return", null);
                                case 8:
                                    if (o = [], n.forEach((function(e) {
                                            "TOC" === e.type && o.push(e)
                                        })), 0 !== o.length) {
                                        e.next = 12;
                                        break
                                    }
                                    return e.abrupt("return", null);
                                case 12:
                                    return e.abrupt("return", o[t > 0 ? t - 1 : 0]);
                                case 13:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return n.apply(this, arguments)
                    })
                }, {
                    key: "insertCatalog",
                    value: function(e, t, n) {
                        return this.data.selection.setPosition(e, e + t), this.editor.insertCatalog({
                            cb: n
                        })
                    }
                }, {
                    key: "removeCatalog",
                    value: function(e, t, n) {
                        return this.editor.removeCatalog({
                            pos: e,
                            len: t,
                            cb: n
                        })
                    }
                }, {
                    key: "updateCatalog",
                    value: function(e, t, n, o) {
                        return this.editor.updateCatalog({
                            pos: e,
                            len: t,
                            updateType: n,
                            cb: o
                        })
                    }
                }, {
                    key: "setCatalog",
                    value: function(e, t, n, o, r, i) {
                        return this.editor.setCatalog({
                            pos: e,
                            len: t,
                            showLevel: n,
                            showPageNum: o,
                            leader: r,
                            cb: i
                        })
                    }
                }, {
                    key: "toggleReadonlyOnLocal",
                    value: function(e) {
                        this.app.toggleReadonlyOnLocal(e)
                    }
                }, {
                    key: "protectDoc",
                    value: function(e, t) {
                        var n = void 0 === t ? Je.b : t;
                        return this.app.restrictEditHandler.protectDoc(e, n)
                    }
                }, {
                    key: "unProtectDoc",
                    value: function(e) {
                        return this.app.restrictEditHandler.unProtectDoc(e)
                    }
                }, {
                    key: "setContentControlACL",
                    value: function(e) {
                        this.app.restrictEditHandler.setContentControlACL(e)
                    }
                }, {
                    key: "serScrollBarStyle",
                    value: function(e) {
                        var t = e.ScrollBarWidth,
                            n = e.BorderRadius;
                        t && t < 0 || t > 100 ? console.error("ScrollBarWidth out of range!!") : n && n < 0 ? console.error("BorderRadius out of range!!") : f.a.dispatchEvent(f.a.scroll.FREE_SCROLL_BAR_STYLE, e)
                    }
                }, {
                    key: "switchToEditMode",
                    value: function() {
                        try {
                            if (window.APP.functionStatus.revision.setTrackRevisionsDisabled) return console.error("setTrackRevisions disabled"), Promise.resolve()
                        } catch (e) {
                            console.error("failed to check setTrackRevisions disabled", e)
                        }
                        var e = window.APP.isEditMode,
                            t = window.APP.data.doc.textStream.getRevisionTextStream().isTrackingChanges,
                            n = new Promise((function(e, n) {
                                t ? window.APP.editor.cmdExecutor.sendCommandBlock({
                                    name: "setTrackRevisions",
                                    param: {
                                        on: !1
                                    }
                                }, (function(t) {
                                    t.trackRevisions ? n("setTrackRevisions failed") : e()
                                })) : e()
                            }));
                        n.then((function() {
                            e || f.a.dispatchEvent(f.a.mobile.ON_TOGGLE_EDIT_MODE)
                        })), n.catch((function(e) {
                            throw new Error(e)
                        }))
                    }
                }, {
                    key: "switchToReadMode",
                    value: function() {
                        f.a.dispatchEvent(f.a.mobile.ON_TOGGLE_READ_MODE)
                    }
                }, {
                    key: "switchToRevisionMode",
                    value: function() {
                        try {
                            if (window.APP.functionStatus.revision.setTrackRevisionsDisabled) return console.error("setTrackRevisions disabled"), Promise.resolve()
                        } catch (e) {
                            console.error("failed to check setTrackRevisions disabled", e)
                        }
                        var e = window.APP.isEditMode,
                            t = window.APP.data.doc.textStream.getRevisionTextStream().isTrackingChanges,
                            n = new Promise((function(e, n) {
                                t ? e() : window.APP.editor.cmdExecutor.sendCommandBlock({
                                    name: "setTrackRevisions",
                                    param: {
                                        on: !0
                                    }
                                }, (function(t) {
                                    t.trackRevisions ? e() : n("setTrackRevisions failed")
                                }))
                            }));
                        n.then((function() {
                            e || f.a.dispatchEvent(f.a.mobile.ON_TOGGLE_EDIT_MODE)
                        })), n.catch((function(e) {
                            throw new Error(e)
                        }))
                    }
                }, {
                    key: "exportImage",
                    value: (t = l()(regeneratorRuntime.mark((function e(t) {
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this.app.workspace.exportImage(t);
                                case 2:
                                    return e.abrupt("return", e.sent);
                                case 3:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return t.apply(this, arguments)
                    })
                }, {
                    key: "resetPictureControl",
                    value: function(e) {
                        var t = e.start,
                            n = e.end - e.start;
                        this.app.editor.updatePlcHdrSync(t, n, "", !0)
                    }
                }, {
                    key: "jumpToSpecifyLocation",
                    value: function(e, t) {
                        return new Promise((function(n) {
                            Object(Ye.b)(e).then((function() {
                                window.APP.data.selection.setPosition(e, t || e, {
                                    isSend: !0
                                }), window.APP.workspace.makesureCursorVisible(!0), n({
                                    start: window.APP.data.selection.begin.position,
                                    end: window.APP.data.selection.end.position
                                })
                            }))
                        }))
                    }
                }, {
                    key: "showInkPanel",
                    value: function() {
                        f.a.dispatchEvent(f.a.mobile.INK_SHOW)
                    }
                }, {
                    key: "showCommentPanel",
                    value: function() {
                        f.a.dispatchEvent(f.a.mobile.COMMENT_SHOW)
                    }
                }, {
                    key: "setPageOrientation",
                    value: function(e) {
                        this.editor.setPageOrientation(e)
                    }
                }, {
                    key: "setPageSize",
                    value: function(e, t) {
                        var n = this;
                        return new Promise((function(o, r) {
                            n.editor.setPageSize(e, (function() {
                                t && t(), o()
                            }))
                        }))
                    }
                }, {
                    key: "setSectionMargins",
                    value: function(e, t) {
                        var n = this;
                        return new Promise((function(o, r) {
                            if (n.app.data.getCurrentTypoMode() === he.a.MODE_PC) {
                                var i = e.pos,
                                    a = t.left,
                                    s = t.right,
                                    l = t.top,
                                    c = t.bottom,
                                    u = t.unit,
                                    p = void 0 === u ? 0 : u,
                                    d = t.cb;
                                n.selection.setPosition(i, i, {
                                    updateOnly: !0
                                });
                                var h = n.editor.setSectionMargins({
                                    left: a,
                                    right: s,
                                    top: l,
                                    bottom: c,
                                    unit: p,
                                    cb: function() {
                                        d && d(), o()
                                    }
                                });
                                if (1 === h);
                                else r((-1 === h ? "The left/right margin is too large relative to the width of the paper" : -2 === h && "The top/bottom margin is too large relative to the height of the paper") || "exec fail")
                            } else r("Only PC mode can set sectionMargins")
                        }))
                    }
                }, {
                    key: "undo",
                    value: function() {
                        this.editor.undo()
                    }
                }, {
                    key: "canUndo",
                    value: function() {
                        return window.g_rpt.canUndo()
                    }
                }, {
                    key: "redo",
                    value: function() {
                        this.editor.redo()
                    }
                }, {
                    key: "canRedo",
                    value: function() {
                        return window.g_rpt.canRedo()
                    }
                }, {
                    key: "setBottomContainerContent",
                    value: function(e) {
                        f.a.dispatchEvent(f.a.names.ON_BOTTOM_CONTAINER_CHANGE, {
                            contents: e
                        })
                    }
                }, {
                    key: "toggleRevisionFilterPanel",
                    value: function(e) {
                        e ? f.a.dispatchEvent(f.a.taskPane.OPEN_REVISION_FILTER) : f.a.dispatchEvent(f.a.taskPane.CLOSE_REVISION_FILTER)
                    }
                }, {
                    key: "toggleParaPanel",
                    value: function(e) {
                        e ? f.a.dispatchEvent(f.a.taskPane.OPEN_FONT_PARA) : f.a.dispatchEvent(f.a.taskPane.CLOSE_FONT_PARA)
                    }
                }, {
                    key: "openTranslateSide",
                    value: function(e, t) {
                        return Object(Ze.b)(e, t)
                    }
                }, {
                    key: "isEditableInSelection",
                    value: function(e) {
                        return function(e) {
                            var t = window.APP.canEdit(),
                                n = window.APP.isInReadingMode();
                            if (!t || n) return !1;
                            var o = window.APP.restrictEditHandler || {},
                                r = o.limitAreas,
                                i = void 0 === r ? [] : r,
                                a = o.isInCommentProtectMode,
                                s = void 0 !== a && a,
                                l = o.isInFormProtectMode,
                                c = void 0 !== l && l,
                                u = o.isInReadonlyProtectMode;
                            if (s || void 0 !== u && u) return !1;
                            if (!e) {
                                var p = i.some((function(e) {
                                    return !window.APP.restrictEditHandler.checkCanModify(e.pos, e.pos + e.len)
                                }));
                                return !c && !p
                            }
                            return !window.APP.restrictEditHandler.checkIsRangeNonEditable(e)
                        }(e)
                    }
                }, {
                    key: "shapeTools",
                    get: function() {
                        return this._shapeTools || (this._shapeTools = new E(this.editor, this.data)), this._shapeTools
                    }
                }]), e
            }();
            t.default = et
        }
    }
]);