(window.webpackJsonp = window.webpackJsonp || []).push([
    ["f436"], {
        "0030": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return a
            })), n.d(t, "b", (function() {
                return s
            })), n.d(t, "g", (function() {
                return c
            })), n.d(t, "d", (function() {
                return u
            })), n.d(t, "f", (function() {
                return l
            })), n.d(t, "e", (function() {
                return p
            })), n.d(t, "c", (function() {
                return d
            }));
            var r = n("ef68"),
                i = n("f7fe"),
                o = n("5ab1"),
                a = "/api/v3/kai/instruction/proxy/http",
                s = "kdocs-web",
                c = {
                    product: "KDOCS",
                    component: o.b,
                    client_type: s
                },
                u = {
                    "X-Device-Id": "kdocs-web",
                    "X-Client-Ver": "1.0.0"
                },
                l = Object(r.__assign)({
                    "Content-Type": "application/json",
                    "X-Client-Chan": c.component,
                    "X-Client-Request-ID": "".concat(Object(i.a)()),
                    "X-Component": c.component,
                    "X-Product": c.product
                }, u),
                p = {
                    composition_key: "WPS-AI-COMMON-COMPOSITION",
                    composition_ver: "1.0.0"
                },
                d = "drive_wps_web"
        },
        "037f": function(e, t, n) {
            "use strict";
            n.r(t), n.d(t, "getSetPasswordService", (function() {
                return f
            }));
            var r = n("ef68"),
                i = n("7012"),
                o = n("36c9"),
                a = n("3d6c"),
                s = n.n(a),
                c = n("dbae"),
                u = n.n(c),
                l = n("4a1f"),
                p = n("ea8c"),
                d = null,
                h = function(e) {
                    function t() {
                        var t, n, r = e.call(this) || this;
                        return r.visible = Object(o.d)(), r.disabled = !Object(o.a)(), r.disabledTips = _i18n("", "Only the document owner can operate it", "94kqpk"), !r.disabled && (null === (n = null === (t = window.APP) || void 0 === t ? void 0 : t.isReadOnly) || void 0 === n ? void 0 : n.call(t)) && (r.disabled = !0, r.disabledTips = _i18n("", "Read-only document cannot be encrypted", "f2gscz")), r
                    }
                    return Object(r.__extends)(t, e), t.prototype.onExecute = function() {
                        return Object(r.__awaiter)(this, void 0, void 0, (function() {
                            var e;
                            return Object(r.__generator)(this, (function(t) {
                                switch (t.label) {
                                    case 0:
                                        return [4, new Promise((function(e) {
                                            (l.isMobile ? u.a : s.a)((function(t) {
                                                return e(t.default)
                                            }))
                                        }))];
                                    case 1:
                                        return [4, (e = t.sent()).load()];
                                    case 2:
                                        return t.sent(), e.onExecute((function(e, t) {
                                            Object(p.c)(p.b.OPEN_PASSWORD, e), Object(p.c)(p.b.MODIFY_PASSWORD, t)
                                        })), [2]
                                }
                            }))
                        }))
                    }, t
                }(i.a);

            function f() {
                return d || (d = new h), d
            }
            t.default = h
        },
        "0705": function(e, t, n) {
            var r, i, o, a;
            e.exports = (a = n("f68e"), n("d813"), i = (r = a).lib.CipherParams, o = r.enc.Hex, r.format.Hex = {
                stringify: function(e) {
                    return e.ciphertext.toString(o)
                },
                parse: function(e) {
                    var t = o.parse(e);
                    return i.create({
                        ciphertext: t
                    })
                }
            }, a.format.Hex)
        },
        "07cb": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("0128")]).then(n.bind(null, "5843")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "0853": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("de26")]).then(n.bind(null, "74d9")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "08738": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return T
            }));
            var r, i, o, a, s, c, u, l, p, d = n("6b8d"),
                h = n.n(d),
                f = n("6633"),
                g = n.n(f),
                b = n("7eda"),
                y = n.n(b),
                v = n("5689"),
                _ = n.n(v),
                m = n("d797"),
                w = n("9c66"),
                O = n("3487"),
                C = n("9e7e"),
                P = n("3606"),
                E = n("9a18");

            function k(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var T = (r = Object(O.e)("ParagraphFormat"), i = Object(O.k)(w.b.number), o = Object(O.k)(w.b.number), a = Object(O.a)({
                Value: w.b.number.isRequired,
                Unit: w.b.oneOf(Object.values(P.a.WdLineSpacingUnit)).isRequired
            }), s = Object(O.a)({
                Value: w.b.numberBetween(0, 10)
            }), c = Object(O.k)(w.b.numberBetween(1, 10)), u = Object(O.a)({
                Value: w.b.bool
            }), r((k((p = function(e) {
                function t(e, n, r) {
                    h()(this, t);
                    var i = y()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, n, r));
                    return i._range = e, i
                }
                return _()(t, e), g()(t, [{
                    key: "SetFixedLineSpacing",
                    value: function(e) {
                        var t = this,
                            n = e.Value,
                            r = e.Unit;
                        return Object(C.a)((function() {
                            window.APP.openApi.setLineSpacingRelative(n, t._range, P.a.WdLineSpacing.wdLineSpaceExactly, r)
                        }), !0)
                    }
                }, {
                    key: "SetAlignment",
                    value: function(e) {
                        var t = this,
                            n = e.Value;
                        return Object(C.a)((function() {
                            window.APP.openApi.setParagraphAlignment(n, t._range)
                        }), !0)
                    }
                }, {
                    key: "ToggleParaPanel",
                    value: function(e) {
                        var t = e.Value;
                        window.APP.openApi.toggleParaPanel(t)
                    }
                }, {
                    key: "LineSpacingRule",
                    set: function(e) {
                        var t = this,
                            n = e;
                        return e === P.a.WdLineSpacing.wdLineSpaceSingle ? n = 1 : e === P.a.WdLineSpacing.wdLineSpace1pt5 ? n = 1.5 : e === P.a.WdLineSpacing.wdLineSpaceDouble ? n = 2 : e === P.a.WdLineSpacing.wdLineSpaceMultiple && (n = 3), Object(C.a)((function() {
                            window.APP.openApi.setLineSpacingRelative(n, t._range)
                        }), !0)
                    }
                }, {
                    key: "CharacterUnitFirstLineIndent",
                    set: function(e) {
                        var t = this;
                        return Object(C.a)((function() {
                            window.APP.openApi.setFirstLineIndent(e, E.c.Unit_ref, t._range)
                        }), !0)
                    }
                }, {
                    key: "OutlineLevel",
                    get: function() {
                        var e = this._range.pos,
                            t = window.APP.openApi.getOutlineLevel(e);
                        return "number" == typeof t && (t += 1), t
                    },
                    set: function(e) {
                        var t = this;
                        return Object(C.a)((function() {
                            window.APP.openApi.setOutlineLevel(e - 1, t._range)
                        }), !0)
                    }
                }]), t
            }(m.a)).prototype, "LineSpacingRule", [i], Object.getOwnPropertyDescriptor(p.prototype, "LineSpacingRule"), p.prototype), k(p.prototype, "CharacterUnitFirstLineIndent", [o], Object.getOwnPropertyDescriptor(p.prototype, "CharacterUnitFirstLineIndent"), p.prototype), k(p.prototype, "SetFixedLineSpacing", [a], Object.getOwnPropertyDescriptor(p.prototype, "SetFixedLineSpacing"), p.prototype), k(p.prototype, "SetAlignment", [s], Object.getOwnPropertyDescriptor(p.prototype, "SetAlignment"), p.prototype), k(p.prototype, "OutlineLevel", [c], Object.getOwnPropertyDescriptor(p.prototype, "OutlineLevel"), p.prototype), k(p.prototype, "ToggleParaPanel", [u], Object.getOwnPropertyDescriptor(p.prototype, "ToggleParaPanel"), p.prototype), l = p)) || l)
        },
        "0c8c": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return r
            })), n.d(t, "b", (function() {
                return i
            }));
            var r = 0,
                i = 1
        },
        "0c8d": function(e, t, n) {
            "use strict";
            var r = n("6b8d"),
                i = n.n(r),
                o = n("6633"),
                a = n.n(o),
                s = function() {
                    function e() {
                        i()(this, e)
                    }
                    return a()(e, [{
                        key: "on",
                        value: function(e, t) {
                            return this._callbacks = this._callbacks || {}, this._callbacks[e] || (this._callbacks[e] = []), this._callbacks[e].push(t), this
                        }
                    }, {
                        key: "emit",
                        value: function(e) {
                            for (var t = this, n = arguments.length, r = Array(n > 1 ? n - 1 : 0), i = 1; i < n; i++) r[i - 1] = arguments[i];
                            this._callbacks = this._callbacks || {};
                            var o = this._callbacks[e];
                            return o && o.forEach((function(e) {
                                return e.apply(t, r)
                            })), this
                        }
                    }, {
                        key: "off",
                        value: function(e, t) {
                            if (arguments.length) {
                                var n = this._callbacks ? this._callbacks[e] : null;
                                n && (t ? this._callbacks[e] = n.filter((function(e) {
                                    return e !== t
                                })) : delete this._callbacks[e])
                            } else this._callbacks = {};
                            return this
                        }
                    }]), e
                }();
            t.a = s
        },
        "12f2": function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), n("ac15"), function() {
                var e = r,
                    t = e.lib.Hasher,
                    n = e.x64,
                    i = n.Word,
                    o = n.WordArray,
                    a = e.algo;

                function s() {
                    return i.create.apply(i, arguments)
                }
                var c = [s(1116352408, 3609767458), s(1899447441, 602891725), s(3049323471, 3964484399), s(3921009573, 2173295548), s(961987163, 4081628472), s(1508970993, 3053834265), s(2453635748, 2937671579), s(2870763221, 3664609560), s(3624381080, 2734883394), s(310598401, 1164996542), s(607225278, 1323610764), s(1426881987, 3590304994), s(1925078388, 4068182383), s(2162078206, 991336113), s(2614888103, 633803317), s(3248222580, 3479774868), s(3835390401, 2666613458), s(4022224774, 944711139), s(264347078, 2341262773), s(604807628, 2007800933), s(770255983, 1495990901), s(1249150122, 1856431235), s(1555081692, 3175218132), s(1996064986, 2198950837), s(2554220882, 3999719339), s(2821834349, 766784016), s(2952996808, 2566594879), s(3210313671, 3203337956), s(3336571891, 1034457026), s(3584528711, 2466948901), s(113926993, 3758326383), s(338241895, 168717936), s(666307205, 1188179964), s(773529912, 1546045734), s(1294757372, 1522805485), s(1396182291, 2643833823), s(1695183700, 2343527390), s(1986661051, 1014477480), s(2177026350, 1206759142), s(2456956037, 344077627), s(2730485921, 1290863460), s(2820302411, 3158454273), s(3259730800, 3505952657), s(3345764771, 106217008), s(3516065817, 3606008344), s(3600352804, 1432725776), s(4094571909, 1467031594), s(275423344, 851169720), s(430227734, 3100823752), s(506948616, 1363258195), s(659060556, 3750685593), s(883997877, 3785050280), s(958139571, 3318307427), s(1322822218, 3812723403), s(1537002063, 2003034995), s(1747873779, 3602036899), s(1955562222, 1575990012), s(2024104815, 1125592928), s(2227730452, 2716904306), s(2361852424, 442776044), s(2428436474, 593698344), s(2756734187, 3733110249), s(3204031479, 2999351573), s(3329325298, 3815920427), s(3391569614, 3928383900), s(3515267271, 566280711), s(3940187606, 3454069534), s(4118630271, 4000239992), s(116418474, 1914138554), s(174292421, 2731055270), s(289380356, 3203993006), s(460393269, 320620315), s(685471733, 587496836), s(852142971, 1086792851), s(1017036298, 365543100), s(1126000580, 2618297676), s(1288033470, 3409855158), s(1501505948, 4234509866), s(1607167915, 987167468), s(1816402316, 1246189591)],
                    u = [];
                ! function() {
                    for (var e = 0; e < 80; e++) u[e] = s()
                }();
                var l = a.SHA512 = t.extend({
                    _doReset: function() {
                        this._hash = new o.init([new i.init(1779033703, 4089235720), new i.init(3144134277, 2227873595), new i.init(1013904242, 4271175723), new i.init(2773480762, 1595750129), new i.init(1359893119, 2917565137), new i.init(2600822924, 725511199), new i.init(528734635, 4215389547), new i.init(1541459225, 327033209)])
                    },
                    _doProcessBlock: function(e, t) {
                        for (var n = this._hash.words, r = n[0], i = n[1], o = n[2], a = n[3], s = n[4], l = n[5], p = n[6], d = n[7], h = r.high, f = r.low, g = i.high, b = i.low, y = o.high, v = o.low, _ = a.high, m = a.low, w = s.high, O = s.low, C = l.high, P = l.low, E = p.high, k = p.low, T = d.high, x = d.low, A = h, S = f, I = g, j = b, R = y, D = v, L = _, N = m, H = w, M = O, F = C, B = P, W = E, z = k, U = T, G = x, V = 0; V < 80; V++) {
                            var q, X, K = u[V];
                            if (V < 16) X = K.high = 0 | e[t + 2 * V], q = K.low = 0 | e[t + 2 * V + 1];
                            else {
                                var Y = u[V - 15],
                                    J = Y.high,
                                    Z = Y.low,
                                    Q = (J >>> 1 | Z << 31) ^ (J >>> 8 | Z << 24) ^ J >>> 7,
                                    $ = (Z >>> 1 | J << 31) ^ (Z >>> 8 | J << 24) ^ (Z >>> 7 | J << 25),
                                    ee = u[V - 2],
                                    te = ee.high,
                                    ne = ee.low,
                                    re = (te >>> 19 | ne << 13) ^ (te << 3 | ne >>> 29) ^ te >>> 6,
                                    ie = (ne >>> 19 | te << 13) ^ (ne << 3 | te >>> 29) ^ (ne >>> 6 | te << 26),
                                    oe = u[V - 7],
                                    ae = oe.high,
                                    se = oe.low,
                                    ce = u[V - 16],
                                    ue = ce.high,
                                    le = ce.low;
                                X = (X = (X = Q + ae + ((q = $ + se) >>> 0 < $ >>> 0 ? 1 : 0)) + re + ((q += ie) >>> 0 < ie >>> 0 ? 1 : 0)) + ue + ((q += le) >>> 0 < le >>> 0 ? 1 : 0), K.high = X, K.low = q
                            }
                            var pe, de = H & F ^ ~H & W,
                                he = M & B ^ ~M & z,
                                fe = A & I ^ A & R ^ I & R,
                                ge = S & j ^ S & D ^ j & D,
                                be = (A >>> 28 | S << 4) ^ (A << 30 | S >>> 2) ^ (A << 25 | S >>> 7),
                                ye = (S >>> 28 | A << 4) ^ (S << 30 | A >>> 2) ^ (S << 25 | A >>> 7),
                                ve = (H >>> 14 | M << 18) ^ (H >>> 18 | M << 14) ^ (H << 23 | M >>> 9),
                                _e = (M >>> 14 | H << 18) ^ (M >>> 18 | H << 14) ^ (M << 23 | H >>> 9),
                                me = c[V],
                                we = me.high,
                                Oe = me.low,
                                Ce = U + ve + ((pe = G + _e) >>> 0 < G >>> 0 ? 1 : 0),
                                Pe = ye + ge;
                            U = W, G = z, W = F, z = B, F = H, B = M, H = L + (Ce = (Ce = (Ce = Ce + de + ((pe += he) >>> 0 < he >>> 0 ? 1 : 0)) + we + ((pe += Oe) >>> 0 < Oe >>> 0 ? 1 : 0)) + X + ((pe += q) >>> 0 < q >>> 0 ? 1 : 0)) + ((M = N + pe | 0) >>> 0 < N >>> 0 ? 1 : 0) | 0, L = R, N = D, R = I, D = j, I = A, j = S, A = Ce + (be + fe + (Pe >>> 0 < ye >>> 0 ? 1 : 0)) + ((S = pe + Pe | 0) >>> 0 < pe >>> 0 ? 1 : 0) | 0
                        }
                        f = r.low = f + S, r.high = h + A + (f >>> 0 < S >>> 0 ? 1 : 0), b = i.low = b + j, i.high = g + I + (b >>> 0 < j >>> 0 ? 1 : 0), v = o.low = v + D, o.high = y + R + (v >>> 0 < D >>> 0 ? 1 : 0), m = a.low = m + N, a.high = _ + L + (m >>> 0 < N >>> 0 ? 1 : 0), O = s.low = O + M, s.high = w + H + (O >>> 0 < M >>> 0 ? 1 : 0), P = l.low = P + B, l.high = C + F + (P >>> 0 < B >>> 0 ? 1 : 0), k = p.low = k + z, p.high = E + W + (k >>> 0 < z >>> 0 ? 1 : 0), x = d.low = x + G, d.high = T + U + (x >>> 0 < G >>> 0 ? 1 : 0)
                    },
                    _doFinalize: function() {
                        var e = this._data,
                            t = e.words,
                            n = 8 * this._nDataBytes,
                            r = 8 * e.sigBytes;
                        return t[r >>> 5] |= 128 << 24 - r % 32, t[30 + (r + 128 >>> 10 << 5)] = Math.floor(n / 4294967296), t[31 + (r + 128 >>> 10 << 5)] = n, e.sigBytes = 4 * t.length, this._process(), this._hash.toX32()
                    },
                    clone: function() {
                        var e = t.clone.call(this);
                        return e._hash = this._hash.clone(), e
                    },
                    blockSize: 32
                });
                e.SHA512 = t._createHelper(l), e.HmacSHA512 = t._createHmacHelper(l)
            }(), r.SHA512)
        },
        "15b7": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return f
            }));
            var r, i = n("6b8d"),
                o = n.n(i),
                a = n("6633"),
                s = n.n(a),
                c = n("7eda"),
                u = n.n(c),
                l = n("5689"),
                p = n.n(l),
                d = n("d797"),
                h = n("3487"),
                f = Object(h.e)("DocumentProperty")(r = function(e) {
                    function t(e) {
                        return o()(this, t), u()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e))
                    }
                    return p()(t, e), s()(t, [{
                        key: "Name",
                        get: function() {
                            return this._core.name
                        }
                    }, {
                        key: "Value",
                        get: function() {
                            return this._core.value
                        }
                    }]), t
                }(d.a)) || r
        },
        "16f3": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return r
            })), n.d(t, "c", (function() {
                return i
            })), n.d(t, "b", (function() {
                return o
            })), n.d(t, "f", (function() {
                return a
            })), n.d(t, "e", (function() {
                return s
            })), n.d(t, "d", (function() {
                return c
            }));
            var r = "instruction-center",
                i = "last-tab-target",
                o = "instruction-editor-entrance",
                a = {
                    current: !1
                },
                s = {
                    test: {
                        dsn: "https://kmon.kdocs.cn/api/relay/store/Dq1WSoMf7G/",
                        ver: "1.0.0",
                        env: "test"
                    },
                    prod: {
                        dsn: "https://kmon.kdocs.cn/api/relay/store/RlOjcyN7syx/",
                        ver: "1.0.0",
                        env: "prod"
                    }
                },
                c = !1
        },
        1717: function(e, t, n) {
            var r, i;
            e.exports = (i = n("f68e"), n("d813"), i.mode.ECB = ((r = i.lib.BlockCipherMode.extend()).Encryptor = r.extend({
                processBlock: function(e, t) {
                    this._cipher.encryptBlock(e, t)
                }
            }), r.Decryptor = r.extend({
                processBlock: function(e, t) {
                    this._cipher.decryptBlock(e, t)
                }
            }), r), i.mode.ECB)
        },
        "1aa1": function(e, t, n) {
            "use strict";
            var r, i;
            n.d(t, "b", (function() {
                    return r
                })), n.d(t, "a", (function() {
                    return i
                })),
                function(e) {
                    e.SYSTEM = "system", e.USER = "user"
                }(r || (r = {})),
                function(e) {
                    e.SELECT_INSTRUCTION = "select_instruction", e.USER_UPDATE = "user_update", e.HIDE = "hide", e.OPEN = "open"
                }(i || (i = {}))
        },
        "1c28": function(e, t, n) {
            "use strict";
            n.r(t);
            var r = n("ef68"),
                i = n("1bd7"),
                o = n.n(i),
                a = n("1ec6"),
                s = n.n(a),
                c = n("d432"),
                u = n("2e4c"),
                l = n("2c4e"),
                p = function(e) {
                    function t() {
                        var t = null !== e && e.apply(this, arguments) || this;
                        return t.setRotate = function(e, n, r) {
                            var i, o, a;
                            (null === (i = t.ctnRef.current) || void 0 === i ? void 0 : i.useNewRenderer) ? null === (o = t.ctnRef.current) || void 0 === o || o.handleBarClick(e ? c.f.rotateLeft : c.f.rotateRight, void 0): null === (a = t.image) || void 0 === a || a.setRotate(e, n, r)
                        }, t.setAdaptScale = function(e) {
                            var n, r, i;
                            (null === (n = t.ctnRef.current) || void 0 === n ? void 0 : n.useNewRenderer) ? null === (r = t.ctnRef.current) || void 0 === r || r.handleBarClick(c.f.layout, void 0): null === (i = t.image) || void 0 === i || i.setAdaptScale(e)
                        }, t.switchTo = function(e, n, r) {
                            var i;
                            null === (i = t.ctnRef.current) || void 0 === i || i.switchTo(e, !!n, r)
                        }, t.getImgParams = function(e) {
                            var n;
                            return null === (n = t.ctnRef.current) || void 0 === n ? void 0 : n.getImgParams(e)
                        }, t.setImgParams = function(e) {
                            var n;
                            null === (n = t.ctnRef.current) || void 0 === n || n.setImgParams(e)
                        }, t.__execute = function(e) {
                            var n, r = e.type,
                                i = e.data;
                            switch (r) {
                                case c.b.getInfo:
                                    return t.getImgParams();
                                case c.b.setViewByInfo:
                                    return t.setImgParams(i);
                                case c.b.setAdaptScale:
                                    return t.setAdaptScale(i.isAdapt);
                                case c.b.setRotate:
                                    return t.setRotate(i.isLeftRotate, i.rotate, i.noAnime);
                                case c.b.switchTo:
                                    return t.switchTo(i.index, !i.noAnime, i);
                                case c.b.close:
                                    return null === (n = t.ctnRef.current) || void 0 === n ? void 0 : n.onClose()
                            }
                        }, t.onImgChange = function(e, n) {
                            var r, i, o;
                            if (null === (r = t.ctnRef.current) || void 0 === r ? void 0 : r.useNewRenderer) l.default.dispatchEvent(l.default.names.ON_IMAGE_VIEWER_CHANGE, {
                                type: n,
                                data: e
                            });
                            else {
                                var a = t.getImgParams(e);
                                if (!a) return;
                                n === c.a.Switch ? a = {
                                    index: a.index,
                                    key: a.key
                                } : (Object.assign(a, {
                                    isLeftRotate: e.isLeftRotate,
                                    isAdapt: n === c.a.AdaptScale ? 1 !== e.scale : void 0
                                }), null === (o = (i = t.props).onImgChange) || void 0 === o || o.call(i, a, n)), l.default.dispatchEvent(l.default.names.ON_IMAGE_VIEWER_CHANGE, {
                                    type: n,
                                    data: a
                                })
                            }
                        }, t.handleSyncImageChange = function(e) {
                            t.__execute(e.detail)
                        }, t.onLoad = function(e, n) {
                            var r, i;
                            null === (i = (r = t.props).onLoad) || void 0 === i || i.call(r, e, n), l.default.dispatchEvent(l.default.names.ON_IMAGE_VIEWER_LOADED)
                        }, t.ctnRef = o.a.createRef(), t
                    }
                    return Object(r.__extends)(t, e), t.prototype.componentDidMount = function() {
                        this.props.onInit && this.props.onInit(), l.default.dispatchEvent(l.default.names.ON_TRIGGER_IMAGE_VIEWER, {
                            isOpen: !0,
                            data: this.getImgParams()
                        }), window.addEventListener(l.default.names.ON_SYNC_IMAGE_CHANGE, this.handleSyncImageChange)
                    }, t.prototype.componentWillUnmount = function() {
                        l.default.dispatchEvent(l.default.names.ON_TRIGGER_IMAGE_VIEWER, {
                            isOpen: !1
                        }), window.removeEventListener(l.default.names.ON_SYNC_IMAGE_CHANGE, this.handleSyncImageChange)
                    }, Object.defineProperty(t.prototype, "image", {
                        get: function() {
                            var e;
                            return null === (e = this.ctnRef.current) || void 0 === e ? void 0 : e.activeItem
                        },
                        enumerable: !1,
                        configurable: !0
                    }), t.prototype.render = function() {
                        var e, t = !(null === (e = window.__CONFIG__) || void 0 === e ? void 0 : e.isViewerPermissionEnable) || this.props.canSavePicture,
                            n = o.a.createElement(u.a, Object(r.__assign)({
                                ref: this.ctnRef
                            }, this.props, {
                                canSavePicture: t,
                                onImgChange: this.onImgChange,
                                onLoad: this.onLoad
                            }));
                        return s.a.createPortal(n, document.body)
                    }, t
                }(i.PureComponent);
            t.default = p
        },
        "1f0a": function(e, t, n) {
            "use strict";
            n.d(t, "b", (function() {
                return o
            })), n.d(t, "a", (function() {
                return a
            }));
            var r = n("ef68"),
                i = n("182d"),
                o = function() {
                    var e, t, n, r, o, a, s, c;
                    try {
                        return Object(i.q)() ? null === (o = null === (r = null === (n = null === (t = null === (e = window.APP) || void 0 === e ? void 0 : e.OTL) || void 0 === t ? void 0 : t.state) || void 0 === n ? void 0 : n.doc) || void 0 === r ? void 0 : r.textContent) || void 0 === o ? void 0 : o.length : Object(i.v)() ? null === (c = null === (s = null === (a = window.APP) || void 0 === a ? void 0 : a.data) || void 0 === s ? void 0 : s.wordStat) || void 0 === c ? void 0 : c.wordCount : 1
                    } catch (e) {
                        return 0
                    }
                };

            function a(e) {
                var t = e.baseQuestion,
                    n = e.searchWord,
                    i = e.autoSend,
                    o = void 0 !== i && i,
                    a = e.includeCloudFile,
                    c = void 0 !== a && a,
                    u = e.jumpFrom;
                if (!(null == n ? void 0 : n.paragraph)) return t;
                var l = n.keyword,
                    p = n.paragraph,
                    d = p + "。" + t,
                    h = {
                        autoSend: o,
                        includeCloudFile: c,
                        jumpFrom: u
                    };
                return s(Object(r.__assign)(Object(r.__assign)({}, h), {
                    question: d
                })) <= 1024 ? d : function(e, t, n) {
                    var r = new TextEncoder,
                        i = e.indexOf(t);
                    if (-1 === i) return function(e, t) {
                        for (var n = new TextEncoder, r = "", i = 0, o = e; i < o.length; i++) {
                            var a = o[i],
                                s = r + a;
                            if (n.encode(s).length > t) break;
                            r = s
                        }
                        return r
                    }(e, n);
                    var o = i + t.length,
                        a = r.encode(t).length,
                        s = n - a;
                    if (s <= 0) return t;
                    var c = Math.floor(s / 2),
                        u = i;
                    for (; u > 0 && r.encode(e.substring(u - 1, i)).length <= c;) u--;
                    var l = o;
                    for (; l < e.length && r.encode(e.substring(u, l + 1)).length <= n;) l++;
                    return e.substring(u, l)
                }(p, l, 1024 - s(Object(r.__assign)(Object(r.__assign)({}, h), {
                    question: "。" + t
                }))) + "。" + t
            }

            function s(e) {
                var t = e.question,
                    n = e.autoSend,
                    r = void 0 !== n && n,
                    i = e.includeCloudFile,
                    o = void 0 !== i && i,
                    a = e.jumpFrom,
                    s = new URLSearchParams({
                        prompt: t,
                        nosend: r ? "0" : "1",
                        jumpfrom: void 0 === a ? "" : a
                    });
                if (o) {
                    var c = function() {
                        var e = window.fileInfo || {},
                            t = e.id,
                            n = void 0 === t ? "" : t,
                            r = e.link_id,
                            i = void 0 === r ? "" : r,
                            o = e.name,
                            a = void 0 === o ? "" : o,
                            s = e.size,
                            c = void 0 === s ? "" : s;
                        return "".concat(n, "|").concat(i, "|").concat(a, "|").concat(c)
                    }();
                    c && s.set("cloudFile", c)
                }
                var u = "pages/index/index?".concat(s.toString());
                return (new TextEncoder).encode(u).length
            }
        },
        "223ef": function(e, t, n) {
            "use strict";
            n.d(t, "d", (function() {
                return f
            })), n.d(t, "b", (function() {
                return g
            })), n.d(t, "c", (function() {
                return y
            })), n.d(t, "a", (function() {
                return v
            }));
            var r = n("ef68"),
                i = n("1436"),
                o = n("e471"),
                a = n("94b7"),
                s = n("54ac"),
                c = n("f72e");
            var u, l, p = n("ac23"),
                d = ((u = {})[s.a.TEXT] = 1, u[s.a.MENTION] = 2, u[s.a.PICTURE] = 3, u[s.a.HYPERLINK] = 4, u),
                h = ((l = {})[s.a.MENTION] = s.f, l);

            function f(e) {
                return function(e) {
                    if (!e || !e.length) return "";
                    var t = document.createDocumentFragment();
                    return e.forEach((function(e) {
                        switch (e.type) {
                            case s.a.TEXT:
                                e.text.split(/(?:\r\n)|(?:\r)|(?:\n)/g).forEach((function(e, n) {
                                    if (0 !== n) {
                                        var r = document.createElement("br");
                                        t.appendChild(r)
                                    }
                                    if (e) {
                                        var i = document.createTextNode(e);
                                        t.appendChild(i)
                                    }
                                }));
                                break;
                            case s.a.MENTION:
                                var n = Object(c.b)(e.attrs, e.text);
                                t.appendChild(n);
                                break;
                            case s.a.PICTURE:
                            case s.a.HYPERLINK:
                        }
                    })), t
                }(function(e) {
                    return Object(s.j)(h, e, null).map((function(e) {
                        return function(e) {
                            var t = {};
                            switch (e._nType) {
                                case s.a.TEXT:
                                    t = {
                                        type: s.a.TEXT,
                                        text: e.text
                                    };
                                    break;
                                case s.a.MENTION:
                                    t = {
                                        type: s.a.MENTION,
                                        text: e.text,
                                        attrs: e.attrs
                                    };
                                    break;
                                case s.a.PICTURE:
                                    t = {
                                        type: s.a.PICTURE,
                                        text: ""
                                    };
                                    break;
                                case s.a.HYPERLINK:
                                    t = {
                                        type: s.a.HYPERLINK,
                                        text: e.text,
                                        attrs: {
                                            hyperlink: e.link
                                        }
                                    }
                            }
                            return t
                        }(e)
                    }))
                }(e))
            }

            function g(e, t) {
                void 0 === t && (t = !1);
                var n = Object(r.__spreadArray)([], e.childNodes, !0),
                    i = [],
                    o = 0,
                    a = null,
                    u = "",
                    l = {
                        SPAN: function(e) {
                            if (Object(c.g)(e)) {
                                a = s.a.MENTION;
                                var t = Object(c.c)(e);
                                i.push({
                                    type: a,
                                    text: e.textContent,
                                    attrs: t
                                })
                            } else a = s.a.TEXT, u += e.textContent;
                            o += e.textContent.length
                        },
                        A: function(e) {
                            a = s.a.HYPERLINK;
                            var t = function(e) {
                                return {
                                    textToDisplay: e.textContent,
                                    address: e.getAttribute("address")
                                }
                            }(e);
                            i.push({
                                type: a,
                                text: e.textContent,
                                attrs: t
                            }), o += e.textContent.length
                        },
                        IMG: function() {
                            a = s.a.PICTURE, i.push({
                                type: a,
                                text: ""
                            }), o += 1
                        },
                        BR: function() {
                            a = s.a.TEXT, u += "\r"
                        },
                        TEXT: function(e) {
                            a = s.a.TEXT;
                            var t = e.textContent.replace("/".concat(p.k, "/g"), "");
                            u += t, o += t.length
                        }
                    };
                n.forEach((function(e) {
                    a && a !== s.a.TEXT && (b(t, u).forEach((function(e) {
                        i.splice(i.length - 1, 0, e)
                    })), u = "");
                    var n = Object(p.h)(e) ? "TEXT" : e.tagName;
                    l[n] ? l[n](e) : l.TEXT(e)
                })), a === s.a.TEXT && (u.endsWith("\r") && (u = u.slice(0, u.length - 1)), b(t, u).forEach((function(e) {
                    i.push(e)
                })));
                var h = function(e) {
                        var t = "";
                        return {
                            contents: e.map((function(e) {
                                t += e.text;
                                var n = Object(r.__assign)({}, e);
                                switch (n.type = d[e.type], e.type) {
                                    case s.a.TEXT:
                                        break;
                                    case s.a.MENTION:
                                        n.attrs = {
                                            links: [{
                                                address: window.APP.editor.createKWProtocolAddress(e.attrs),
                                                textToDisplay: e.text
                                            }]
                                        };
                                        break;
                                    case s.a.PICTURE:
                                        break;
                                    case s.a.HYPERLINK:
                                        n.attrs = {
                                            links: [{
                                                address: e.attrs.address,
                                                textToDisplay: e.text
                                            }]
                                        }, n.type = 2
                                }
                                return n
                            })),
                            content: t
                        }
                    }(i),
                    f = h.contents,
                    g = h.content;
                return {
                    contents: f,
                    count: o,
                    content: g,
                    nodes: i
                }
            }

            function b(e, t) {
                var n = function(e) {
                        for (var t = /((https?|ftp):\/\/(www\.)?[a-zA-Z0-9-#%&()./:?@_=]{1,})|([a-zA-Z0-9-.]{1,}(\.com(\.cn)?|\.cn|\.org(\.cn)?|\.net(\.cn)?)(:[0-9]{1,5})?([/]{1}[a-zA-Z0-9-#%&()./:?@_=]*)?)|((mailto:(\/\/)?)?([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+))/gi, n = null, r = []; n = t.exec(e);) r.push(n);
                        var i = [];
                        return r && r.forEach((function(e) {
                            var t = e[0];
                            t.startsWith("https://") || t.startsWith("http://") || t.startsWith("ftp://") || (t = "https://" + t), i.push({
                                index: e.index,
                                text: e[0],
                                hyperlink: t
                            })
                        })), i
                    }(t),
                    r = [],
                    i = 0;
                return e && n && n.length > 0 && n.forEach((function(e) {
                    e.index > i && r.push({
                        type: s.a.TEXT,
                        text: t.slice(i, e.index)
                    }), i = e.index + e.text.length;
                    var n = e.text;
                    r.push({
                        type: s.a.HYPERLINK,
                        text: n,
                        attrs: {
                            address: e.hyperlink
                        }
                    })
                })), i < t.length && r.push({
                    type: s.a.TEXT,
                    text: t.slice(i)
                }), r
            }

            function y(e) {
                Object(o.g)(e);
                return Object(i.b)(e, a.b)
            }

            function v(e) {
                return !!(e && e instanceof Array && e.length) && e.some((function(e) {
                    return e.type === d[s.a.MENTION]
                }))
            }
        },
        2312: function(e, t, n) {
            "use strict";
            n.r(t), n.d(t, "hasPlugin", (function() {
                return l
            })), n.d(t, "openAiDocComposing", (function() {
                return h
            }));
            var r = n("ef68"),
                i = n("2378"),
                o = n("1b67"),
                a = n("9f74"),
                s = n("eed4"),
                c = n("2e45"),
                u = i.a.WpsDocComposing;

            function l() {
                return window.__WPSPLUGIN__.loader.search({
                    pluginType: u
                })
            }
            var p, d = function() {
                return Object(r.__awaiter)(void 0, void 0, void 0, (function() {
                    return Object(r.__generator)(this, (function(e) {
                        switch (e.label) {
                            case 0:
                                return p ? [2, p] : l() ? [4, window.__WPSPLUGIN__.loader.load({
                                    pluginType: u
                                })] : [2, void 0];
                            case 1:
                                return [4, new(e.sent())({
                                    applyComposing: o.a.startComposing,
                                    getDwAttr: c.c.getDwAttr,
                                    shake: o.a.shake
                                }).plugin];
                            case 2:
                                return [2, p = e.sent()]
                        }
                    }))
                }))
            };

            function h(e) {
                return Object(r.__awaiter)(this, void 0, void 0, (function() {
                    var t, n;
                    return Object(r.__generator)(this, (function(r) {
                        switch (r.label) {
                            case 0:
                                return c.c.collect(c.a.CLICK, {
                                    function_name: null == e ? void 0 : e.function_name
                                }), [4, d()];
                            case 1:
                                if (!(t = r.sent())) throw new Error("not found ".concat(u, " plugin"));
                                return [4, t.openPanel(e)];
                            case 2:
                                return r.sent(), c.c.createOpenId(), n = (null == e ? void 0 : e.entry) === s.b.OfficialMode, a.a.setMode(n ? s.b.OfficialMode : void 0), [2, t]
                        }
                    }))
                }))
            }
        },
        2499: function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), n("f63e"), n("deb0"), n("5d90"), n("d813"), function() {
                var e = r,
                    t = e.lib.StreamCipher,
                    n = e.algo,
                    i = [],
                    o = [],
                    a = [],
                    s = n.RabbitLegacy = t.extend({
                        _doReset: function() {
                            var e = this._key.words,
                                t = this.cfg.iv,
                                n = this._X = [e[0], e[3] << 16 | e[2] >>> 16, e[1], e[0] << 16 | e[3] >>> 16, e[2], e[1] << 16 | e[0] >>> 16, e[3], e[2] << 16 | e[1] >>> 16],
                                r = this._C = [e[2] << 16 | e[2] >>> 16, 4294901760 & e[0] | 65535 & e[1], e[3] << 16 | e[3] >>> 16, 4294901760 & e[1] | 65535 & e[2], e[0] << 16 | e[0] >>> 16, 4294901760 & e[2] | 65535 & e[3], e[1] << 16 | e[1] >>> 16, 4294901760 & e[3] | 65535 & e[0]];
                            this._b = 0;
                            for (var i = 0; i < 4; i++) c.call(this);
                            for (i = 0; i < 8; i++) r[i] ^= n[i + 4 & 7];
                            if (t) {
                                var o = t.words,
                                    a = o[0],
                                    s = o[1],
                                    u = 16711935 & (a << 8 | a >>> 24) | 4278255360 & (a << 24 | a >>> 8),
                                    l = 16711935 & (s << 8 | s >>> 24) | 4278255360 & (s << 24 | s >>> 8),
                                    p = u >>> 16 | 4294901760 & l,
                                    d = l << 16 | 65535 & u;
                                for (r[0] ^= u, r[1] ^= p, r[2] ^= l, r[3] ^= d, r[4] ^= u, r[5] ^= p, r[6] ^= l, r[7] ^= d, i = 0; i < 4; i++) c.call(this)
                            }
                        },
                        _doProcessBlock: function(e, t) {
                            var n = this._X;
                            c.call(this), i[0] = n[0] ^ n[5] >>> 16 ^ n[3] << 16, i[1] = n[2] ^ n[7] >>> 16 ^ n[5] << 16, i[2] = n[4] ^ n[1] >>> 16 ^ n[7] << 16, i[3] = n[6] ^ n[3] >>> 16 ^ n[1] << 16;
                            for (var r = 0; r < 4; r++) i[r] = 16711935 & (i[r] << 8 | i[r] >>> 24) | 4278255360 & (i[r] << 24 | i[r] >>> 8), e[t + r] ^= i[r]
                        },
                        blockSize: 4,
                        ivSize: 2
                    });

                function c() {
                    for (var e = this._X, t = this._C, n = 0; n < 8; n++) o[n] = t[n];
                    for (t[0] = t[0] + 1295307597 + this._b | 0, t[1] = t[1] + 3545052371 + (t[0] >>> 0 < o[0] >>> 0 ? 1 : 0) | 0, t[2] = t[2] + 886263092 + (t[1] >>> 0 < o[1] >>> 0 ? 1 : 0) | 0, t[3] = t[3] + 1295307597 + (t[2] >>> 0 < o[2] >>> 0 ? 1 : 0) | 0, t[4] = t[4] + 3545052371 + (t[3] >>> 0 < o[3] >>> 0 ? 1 : 0) | 0, t[5] = t[5] + 886263092 + (t[4] >>> 0 < o[4] >>> 0 ? 1 : 0) | 0, t[6] = t[6] + 1295307597 + (t[5] >>> 0 < o[5] >>> 0 ? 1 : 0) | 0, t[7] = t[7] + 3545052371 + (t[6] >>> 0 < o[6] >>> 0 ? 1 : 0) | 0, this._b = t[7] >>> 0 < o[7] >>> 0 ? 1 : 0, n = 0; n < 8; n++) {
                        var r = e[n] + t[n],
                            i = 65535 & r,
                            s = r >>> 16,
                            c = ((i * i >>> 17) + i * s >>> 15) + s * s,
                            u = ((4294901760 & r) * r | 0) + ((65535 & r) * r | 0);
                        a[n] = c ^ u
                    }
                    e[0] = a[0] + (a[7] << 16 | a[7] >>> 16) + (a[6] << 16 | a[6] >>> 16) | 0, e[1] = a[1] + (a[0] << 8 | a[0] >>> 24) + a[7] | 0, e[2] = a[2] + (a[1] << 16 | a[1] >>> 16) + (a[0] << 16 | a[0] >>> 16) | 0, e[3] = a[3] + (a[2] << 8 | a[2] >>> 24) + a[1] | 0, e[4] = a[4] + (a[3] << 16 | a[3] >>> 16) + (a[2] << 16 | a[2] >>> 16) | 0, e[5] = a[5] + (a[4] << 8 | a[4] >>> 24) + a[3] | 0, e[6] = a[6] + (a[5] << 16 | a[5] >>> 16) + (a[4] << 16 | a[4] >>> 16) | 0, e[7] = a[7] + (a[6] << 8 | a[6] >>> 24) + a[5] | 0
                }
                e.RabbitLegacy = t._createHelper(s)
            }(), r.RabbitLegacy)
        },
        2503: function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), n("d813"), r.pad.AnsiX923 = {
                pad: function(e, t) {
                    var n = e.sigBytes,
                        r = 4 * t,
                        i = r - n % r,
                        o = n + i - 1;
                    e.clamp(), e.words[o >>> 2] |= i << 24 - o % 4 * 8, e.sigBytes += i
                },
                unpad: function(e) {
                    var t = 255 & e.words[e.sigBytes - 1 >>> 2];
                    e.sigBytes -= t
                }
            }, r.pad.Ansix923)
        },
        2578: function(e, t, n) {
            "use strict";
            n.r(t), n.d(t, "Events", (function() {
                return w
            })), n.d(t, "customEvents", (function() {
                return O
            })), n.d(t, "Event", (function() {
                return C
            })), n.d(t, "Sub", (function() {
                return P
            }));
            var r, i = n("6b8d"),
                o = n.n(i),
                a = n("6633"),
                s = n.n(a),
                c = n("7eda"),
                u = n.n(c),
                l = n("174b"),
                p = n.n(l),
                d = n("5689"),
                h = n.n(d),
                f = n("a07e"),
                g = n.n(f),
                b = n("b530"),
                y = n("b6d6"),
                v = n("be24"),
                _ = n("bff7"),
                m = n("bb4a");
            Object.keys(y.c).forEach((function(e) {
                return {
                    isWindowEvent: !0,
                    name: e
                }
            }));
            var w = Object.assign({
                    CurrentPageChange: "CurrentPageChange",
                    DocMapPanelChange: "DocMapPanelChange",
                    WindowSelectionChange: "WindowSelectionChange",
                    WindowScrollChange: "WindowScrollChange",
                    ClipboardCopy: "ClipboardCopy",
                    ViewModeChange: "ViewModeChange",
                    DropdownListControlItemChange: "DropdownListControlItemChange",
                    AddComment: "AddComment",
                    RemoveComment: "RemoveComment",
                    EditComment: "EditComment",
                    FontMissing: "FontMissing",
                    DocMapItemClick: "DocMapItemClick",
                    ControlItemClick: "ControlItemClick",
                    ContentControlAfterAdd: "ControlInsert",
                    ContentControlBeforeDelete: "ControlDelete",
                    ContentControlBeforeContentUpdate: "ControlContentChange",
                    ShapeClick: "ShapeClick",
                    ContentControlOnEnter: "ContentControlOnEnter",
                    ContentControlOnExit: "ContentControlOnExit",
                    ContentControlOnClick: "ContentControlOnClick",
                    ContentControlOnHover: "ContentControlOnHover",
                    ContentControlOnPropertySettingsInterception: "ControlPropertySettingsInterception",
                    ApplyTemplate: "ApplyTemplate",
                    ContentChange: "ContentChange",
                    VersionChange: "VersionChange",
                    FunctionShortcutKey: "FunctionShortcutKey",
                    StreamRenderClick: "StreamRenderClick",
                    AIContentInsertStatus: "AIContentInsertStatus",
                    TextFloatMenuPositionChange: "TextFloatMenuPositionChange",
                    OnZoomChangeBefore: "OnZoomChangeBefore"
                }, y.d),
                O = Object.assign((r = {
                    CurrentPageChange: {
                        name: "CurrentPageChange",
                        source: "openApi"
                    },
                    DocMapPanelChange: {
                        name: "DocMapPanelChange",
                        source: "openApi.docMap"
                    },
                    DocMapUpdated: {
                        name: "DocMapUpdated",
                        source: "openApi.docMap"
                    },
                    WindowSelectionChange: {
                        isWindowEvent: !0,
                        name: "doc.selectionChanged"
                    },
                    WindowScrollChange: {
                        isWindowEvent: !0,
                        name: "doc.workspace.scroll"
                    },
                    ClipboardCopy: {
                        isWindowEvent: !0,
                        name: "CLIPBOARD_COPY"
                    },
                    AddComment: {
                        isWindowEvent: !0,
                        name: "OnAddComment"
                    },
                    RemoveComment: {
                        isWindowEvent: !0,
                        name: "OnRemoveComment"
                    },
                    EditComment: {
                        isWindowEvent: !0,
                        name: "OnEditComment"
                    },
                    FontMissing: {
                        isWindowEvent: !0,
                        name: "OnFontMissing"
                    },
                    DocMapItemClick: {
                        isWindowEvent: !0,
                        name: "ON_ITEM_CLICK"
                    },
                    ControlItemClick: {
                        isWindowEvent: !0,
                        name: "ON_CONTROL_ITEM_CLICK"
                    },
                    ShapeClick: {
                        isWindowEvent: !0,
                        name: "ON_SHAPE_CLICK"
                    }
                }, g()(r, v.a.ContentInserted, {
                    name: v.a.ContentInserted,
                    isWindowEvent: !0
                }), g()(r, v.a.ContentDeleted, {
                    name: v.a.ContentDeleted,
                    isWindowEvent: !0
                }), g()(r, v.a.OnDocumentDataLoad, {
                    name: v.a.OnDocumentDataLoad,
                    isWindowEvent: !0
                }), g()(r, v.a.DocumentDestroy, {
                    name: v.a.DocumentDestroy,
                    isWindowEvent: !0
                }), g()(r, v.a.DocumentReopened, {
                    name: v.a.DocumentReopened,
                    isWindowEvent: !0
                }), g()(r, "ViewModeChange", {
                    name: "ViewModeChange",
                    source: "openApi.workspaceApi"
                }), g()(r, "DropdownListControlItemChange", {
                    name: "DropdownListControlItemChange",
                    source: "openApi.dropdownListControl"
                }), g()(r, "ContentControlAfterAdd", {
                    name: "ControlInsert",
                    source: "openApi.contentControls"
                }), g()(r, "ContentControlBeforeDelete", {
                    name: "ControlDelete",
                    source: "openApi.contentControls"
                }), g()(r, "ContentControlBeforeContentUpdate", {
                    name: "ControlContentChange",
                    source: "openApi.contentControls"
                }), g()(r, "ContentControlOnEnter", {
                    isWindowEvent: !0,
                    name: "ON_CONTENT_CONTROL_ENTER"
                }), g()(r, "ContentControlOnExit", {
                    isWindowEvent: !0,
                    name: "ON_CONTENT_CONTROL_EXIT"
                }), g()(r, "ContentControlOnClick", {
                    isWindowEvent: !0,
                    name: "ON_CONTENT_CONTROL_CLICK"
                }), g()(r, "ContentControlOnHover", {
                    isWindowEvent: !0,
                    name: "ON_CONTENT_CONTROL_HOVER"
                }), g()(r, "ContentControlOnPropertySettingsInterception", {
                    name: "ControlPropertySettingsInterception",
                    source: "openApi.contentControls"
                }), g()(r, "ApplyTemplate", {
                    name: "ApplyTemplate",
                    source: "openApi.workspaceApi"
                }), g()(r, "ContentChange", {
                    isWindowEvent: !0,
                    name: "EDIT"
                }), g()(r, "VersionChange", {
                    isWindowEvent: !0,
                    name: "ON_DOC_VERSION_CHANGE"
                }), g()(r, "ServerVersionChange", {
                    isWindowEvent: !0,
                    name: m.a.workspace.SERVER_VERSION_CHANGED
                }), g()(r, "FunctionShortcutKey", {
                    isWindowEvent: !0,
                    name: m.a.shortcutKey.FunctionShortcutKey
                }), g()(r, "StreamRenderClick", {
                    isWindowEvent: !0,
                    name: "STREAM_RENDER_CLICK"
                }), g()(r, "AIContentInsertStatus", {
                    name: "AIContentInsertStatus",
                    source: "openApi.ai"
                }), g()(r, "TextFloatMenuPositionChange", {
                    isWindowEvent: !0,
                    name: "ON_TEXT_FLOAT_MENU_POSITION_CHANGE"
                }), g()(r, "OnZoomChangeBefore", {
                    isWindowEvent: !0,
                    name: m.a.zoom.ON_BEFORE_SCALING_CHANGE
                }), g()(r, "OnDocTypoAllPageDone", {
                    isWindowEvent: !0,
                    name: m.a.names.DOC_TYPO_ALL_PAGE_DONE
                }), g()(r, "OnDocScrollToEnd", {
                    isWindowEvent: !0,
                    name: m.a.names.DOC_SCROLL_TO_END
                }), r), Object.keys(y.c).reduce((function(e, t) {
                    return e[t] = {
                        isWindowEvent: !0,
                        name: y.c[t]
                    }, e
                }), {})),
                C = function(e) {
                    function t() {
                        return o()(this, t), u()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                    }
                    return h()(t, e), s()(t, [{
                        key: "_init",
                        value: function() {
                            var e = this;
                            this.registerEvents = {};
                            var t = Object.assign({
                                    CurrentPageChange: this._handleCurrentPageChange,
                                    DocMapPanelChange: this._handleDocMapPanelChange,
                                    "doc.selectionChanged": this._handleWindowSelectionChange,
                                    "doc.workspace.scroll": this._handleWindowScrollChange,
                                    CLIPBOARD_COPY: this._handleClipboardCopy,
                                    ViewModeChange: this._handleViewModeChange,
                                    DropdownListControlItemChange: this._handleDropdownListControlItemChange,
                                    OnAddComment: this._handleAddComment,
                                    OnRemoveComment: this._handleRemoveComment,
                                    OnEditComment: this._handleEditComment,
                                    OnFontMissing: this._handleFontMissing,
                                    ON_ITEM_CLICK: this._handleDocMapItemClick,
                                    ON_CONTROL_ITEM_CLICK: this._handleControlItemClick,
                                    ON_SHAPE_CLICK: this._handleShapeClick,
                                    ControlInsert: this._handleControlInsert,
                                    ControlDelete: this._handleControlDelete,
                                    ControlContentChange: this._handleControlContentChange,
                                    ON_CONTENT_CONTROL_ENTER: this._handleContentControlEnter,
                                    ON_CONTENT_CONTROL_EXIT: this._handleContentControlExit,
                                    ON_CONTENT_CONTROL_CLICK: this._handleContentControlClick,
                                    ON_CONTENT_CONTROL_HOVER: this._handleContentControlHover,
                                    ON_DOC_VERSION_CHANGE: this._handleVersionChange,
                                    ControlPropertySettingsInterception: this._handleControlPropertySettingsInterception,
                                    ApplyTemplate: this._handleApplyTemplate,
                                    ContentChange: this._handleContentChange,
                                    FunctionShortcutKey: this._handleFunctionShortcutKey,
                                    STREAM_RENDER_CLICK: this._handleStreamRenderClick,
                                    AIContentInsertStatus: this._handleAIContentInsertStatus,
                                    ON_TEXT_FLOAT_MENU_POSITION_CHANGE: this._handleTextFloatMenuPositionChange,
                                    OnZoomChangeBefore: this._handleZoomChangeBefore,
                                    OnDocTypoAllPageDone: this._handleDocTypoAllPageDone,
                                    OnDocScrollToEnd: this._handleDocScrollToEnd
                                }, this._publicHandleFns),
                                n = function(n) {
                                    var r = n.name,
                                        i = n.handleName,
                                        o = n.source,
                                        a = n.isWindowEvent;
                                    (e[i] = t[r].bind(e), console.log("handleName>>>>", i), a) ? window.addEventListener(r, e[i]): e._getFn(o)["on" + r](e[i])
                                };
                            Object.keys(w).forEach((function(t) {
                                e.registerEvents[t] = function() {
                                    var r = O[t],
                                        i = r.name,
                                        o = r.source,
                                        a = r.isWindowEvent,
                                        s = {
                                            name: i,
                                            handleName: e.getEventHandleName(t),
                                            source: o,
                                            isWindowEvent: a
                                        };
                                    Object(y.b)(i, (function(e) {
                                        s.name = e, n(s)
                                    }), (function() {
                                        return n(s)
                                    }))
                                }
                            }))
                        }
                    }, {
                        key: "_getFn",
                        value: function(e) {
                            return e.split(".").reduce((function(e, t) {
                                return e[t]
                            }), window.APP)
                        }
                    }, {
                        key: "_handleCurrentPageChange",
                        value: function(e) {
                            this._emit(w.CurrentPageChange, e)
                        }
                    }, {
                        key: "_handleDocMapPanelChange",
                        value: function(e) {
                            this._emit(w.DocMapPanelChange, e)
                        }
                    }, {
                        key: "_handleWindowSelectionChange",
                        value: function(e) {
                            this._emit(w.WindowSelectionChange, e.detail.selectionInfo)
                        }
                    }, {
                        key: "_handleWindowScrollChange",
                        value: function(e) {
                            this._emit(w.WindowScrollChange, {
                                Data: e.detail
                            })
                        }
                    }, {
                        key: "_handleClipboardCopy",
                        value: function(e) {
                            this._emit(w.ClipboardCopy, e.detail)
                        }
                    }, {
                        key: "_handleViewModeChange",
                        value: function(e) {
                            this._emit(w.ViewModeChange, e)
                        }
                    }, {
                        key: "_handleAddComment",
                        value: function(e) {
                            this._emit(w.AddComment, e.detail)
                        }
                    }, {
                        key: "_handleRemoveComment",
                        value: function(e) {
                            this._emit(w.RemoveComment, e.detail)
                        }
                    }, {
                        key: "_handleEditComment",
                        value: function(e) {
                            this._emit(w.EditComment, e.detail)
                        }
                    }, {
                        key: "_handleFontMissing",
                        value: function(e) {
                            this._emit(w.FontMissing, e.detail)
                        }
                    }, {
                        key: "_handleDocMapItemClick",
                        value: function(e) {
                            this._emit(w.DocMapItemClick, e.detail)
                        }
                    }, {
                        key: "_handleControlItemClick",
                        value: function(e) {
                            this._emit(w.ControlItemClick, e.detail)
                        }
                    }, {
                        key: "_handleShapeClick",
                        value: function(e) {
                            this._emit(w.ShapeClick, e.detail)
                        }
                    }, {
                        key: "_handleDropdownListControlItemChange",
                        value: function(e, t) {
                            this._emit(w.DropdownListControlItemChange, {
                                Pos: e,
                                Type: t && (t.name || t.value) ? "Select" : "UnSelect",
                                Info: {
                                    Text: t && t.name || "",
                                    Value: t && t.value || ""
                                }
                            })
                        }
                    }, {
                        key: "_handleControlInsert",
                        value: function(e) {
                            _.d && this._emit(w.ContentControlAfterAdd, e)
                        }
                    }, {
                        key: "_handleControlDelete",
                        value: function(e) {
                            _.d && this._emit(w.ContentControlBeforeDelete, e)
                        }
                    }, {
                        key: "_handleControlContentChange",
                        value: function(e) {
                            _.d && this._emit(w.ContentControlBeforeContentUpdate, e)
                        }
                    }, {
                        key: "_handleContentControlEnter",
                        value: function(e) {
                            _.d && this._emit(w.ContentControlOnEnter, e.detail)
                        }
                    }, {
                        key: "_handleContentControlExit",
                        value: function(e) {
                            _.d && this._emit(w.ContentControlOnExit, e.detail)
                        }
                    }, {
                        key: "_handleContentControlClick",
                        value: function(e) {
                            _.d && this._emit(w.ContentControlOnClick, e.detail)
                        }
                    }, {
                        key: "_handleContentControlHover",
                        value: function(e) {
                            _.d && this._emit(w.ContentControlOnHover, e.detail)
                        }
                    }, {
                        key: "_handleControlPropertySettingsInterception",
                        value: function(e) {
                            _.d && this._emit(w.ContentControlOnPropertySettingsInterception, e)
                        }
                    }, {
                        key: "_handleContentChange",
                        value: function(e) {
                            this._emit(w.ContentChange, e.detail)
                        }
                    }, {
                        key: "_handleVersionChange",
                        value: function(e) {
                            this._emit(w.VersionChange, e.detail)
                        }
                    }, {
                        key: "_handleFunctionShortcutKey",
                        value: function() {
                            this._emit(w.FunctionShortcutKey)
                        }
                    }, {
                        key: "_handleStreamRenderClick",
                        value: function() {
                            this._emit(w.StreamRenderClick)
                        }
                    }, {
                        key: "_handleAIContentInsertStatus",
                        value: function(e) {
                            this._emit(w.AIContentInsertStatus, e.detail)
                        }
                    }, {
                        key: "_handleTextFloatMenuPositionChange",
                        value: function(e) {
                            this._emit(w.TextFloatMenuPositionChange, e.detail)
                        }
                    }, {
                        key: "_handleZoomChangeBefore",
                        value: function(e) {
                            this._emit(w.OnZoomChangeBefore, e.detail)
                        }
                    }, {
                        key: "_handleDocTypoAllPageDone",
                        value: function(e) {
                            this._emit(w.OnDocTypoAllPageDone, e.detail)
                        }
                    }, {
                        key: "_handleDocScrollToEnd",
                        value: function(e) {
                            this._emit(w.OnDocScrollToEnd, e.detail)
                        }
                    }, {
                        key: "_removeEventListener",
                        value: function(e, t) {
                            var n = O[e],
                                r = n.source,
                                i = n.name;
                            n.isWindowEvent ? window.removeEventListener(i, t) : this._getFn(r)["off" + i](t);
                            t = null
                        }
                    }, {
                        key: "_handleApplyTemplate",
                        value: function(e) {
                            this._emit(w.ApplyTemplate, e)
                        }
                    }, {
                        key: "registerEvent",
                        value: function(e) {
                            p()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "_registerEvent", this).call(this, e, O[e].name)
                        }
                    }, {
                        key: "removeEvent",
                        value: function(e) {
                            p()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "_removeEvent", this).call(this, e, O[e].name)
                        }
                    }]), t
                }(y.a),
                P = Object(b.b)(w, C)
        },
        "25f1": function(e, t, n) {
            var r, i, o;
            e.exports = (o = n("f68e"), n("d813"), o.mode.OFB = (r = o.lib.BlockCipherMode.extend(), i = r.Encryptor = r.extend({
                processBlock: function(e, t) {
                    var n = this._cipher,
                        r = n.blockSize,
                        i = this._iv,
                        o = this._keystream;
                    i && (o = this._keystream = i.slice(0), this._iv = void 0), n.encryptBlock(o, 0);
                    for (var a = 0; a < r; a++) e[t + a] ^= o[a]
                }
            }), r.Decryptor = i, r), o.mode.OFB)
        },
        2916: function(e, t, n) {
            "use strict";
            var r = n("6b8d"),
                i = n.n(r),
                o = n("6633"),
                a = n.n(o),
                s = n("e8d1"),
                c = n.n(s),
                u = n("0491"),
                l = n("4e76"),
                p = n("1f84"),
                d = n("0d4b"),
                h = function() {
                    function e() {
                        i()(this, e)
                    }
                    return a()(e, null, [{
                        key: "hit",
                        value: function(t, n, r, i, o) {
                            o.enter(r);
                            var a = e.hitCell(t, n, r, i, o);
                            return o.exit(), a
                        }
                    }, {
                        key: "hitCell",
                        value: function(e, t, n, r, i) {
                            var o = p.a.initWithOrigin({
                                x: t.x - (n.cell2page_offset && n.cell2page_offset.x || 0),
                                y: t.y - (n.cell2page_offset && n.cell2page_offset.y || 0)
                            });
                            if (n.is_diag_cell && n.diagCell.pages.length && this._hitDiagCell(e, o, n, r, i)) return !0;
                            if (!n.cell_page) {
                                for (var a = n.parent.prev; a && a.isInTable;) {
                                    var s = a.tablecells[n.index];
                                    if (s.cell_page) {
                                        for (var c = p.a.initWithOrigin({
                                                x: t.x - (s.cell2page_offset && s.cell2page_offset.x || 0),
                                                y: t.y - (s.cell2page_offset && s.cell2page_offset.y || 0)
                                            }), u = s, l = [], d = i.node_chain.length; d > 0; d--) i.exit(), l.unshift(u), u = u.parent || u.outer.host;
                                        return l.forEach((function(e) {
                                            i.enter(e)
                                        })), H.hit(e, c, s.cell_page, r, i)
                                    }
                                    a = a.prev
                                }
                                return !1
                            }
                            return !!H.hit(e, o, n.cell_page, r, i)
                        }
                    }, {
                        key: "_hitDiagCell",
                        value: function(e, t, n, r, i) {
                            if (n.is_diag_cell && n.diagCell.pages.length) {
                                var o = [];
                                n.diagCell.pages.forEach((function(e) {
                                    var t = {
                                        x: e.rect.left,
                                        y: e.rect.top
                                    };
                                    e.lines.forEach((function(e) {
                                        (e.sublines && e.sublines.length ? e.sublines : [e]).forEach((function(e) {
                                            o.push({
                                                line: e,
                                                rect: l.a.getRectByRectAndOffset(e.rect, t)
                                            })
                                        }))
                                    }))
                                }));
                                for (var a = Number.MAX_SAFE_INTEGER, s = -1, c = 0; c < o.length; ++c) {
                                    var u = o[c].rect,
                                        p = l.a.distanceFromPointToRect(t, u);
                                    if (p < a && (s = c, (a = p) <= 0)) break
                                }
                                if (-1 == s) return !1;
                                var h = o[s].line,
                                    f = h.parent.layoutType === d.c.CellPage ? h.parent : h.parent.parent;
                                return !!H.hit(e, t, f, r, i)
                            }
                        }
                    }]), e
                }(),
                f = n("244b"),
                g = n("5822"),
                b = n("c438"),
                y = n("eba9"),
                v = n("9d33"),
                _ = n("1254"),
                m = n("e03d"),
                w = function() {
                    function e() {
                        i()(this, e)
                    }
                    return a()(e, null, [{
                        key: "hit",
                        value: function(t, n, r, i, o, a) {
                            a.enter(r);
                            var s = e.hitLine(t, n, r, i, o, a);
                            return a.exit(), s
                        }
                    }, {
                        key: "getCoorPos2Worspace",
                        value: function(e, t) {
                            for (var n = e.getCoorPos2Worspace(), r = n.x, i = n.y, o = t.parent; o && !o.isChildShape;) o = o.parent;
                            if (o) {
                                var a = o.rect2TopShape;
                                r += a.left, i += a.top
                            }
                            return {
                                x: r,
                                y: i
                            }
                        }
                    }, {
                        key: "hitLine",
                        value: function(t, n, r, i, o, a) {
                            var s = null;
                            o.innerPos = {
                                x: n.x,
                                y: n.y
                            };
                            var l = e.getCoorPos2Worspace(a, r),
                                d = l.x,
                                h = l.y;
                            if (o.coorPos2View = {
                                    x: d,
                                    y: h
                                }, r.auto_num && (p.a.add(a.position, r.position2parent, r.offset4child), s = r.glyphGroupInfos), r.tablecells) {
                                var w = p.a.initWithOrigin({
                                    x: n.x - r.position2parent.x,
                                    y: n.y - r.position2parent.y
                                });
                                return e.tablecellsHit(t, w, r.tablecells, o, a)
                            }
                            if (r.sublines) return e.sublinesHit(t, n, r.sublines, i, o, a);
                            r.auto_num || (p.a.add(a.position, r.position2parent, r.offset4child), s = r.glyphGroupInfos);
                            var O = e.getCoorPos2Worspace(a, r);
                            if (o.isFuzzyHit = !1, o.glyphTail = !1, o.lineBreakHit = !1, !s || s.length <= 0) return Object.assign(o, {
                                glyphTail: !0,
                                isLineLastChar: !0,
                                halfOfRight: !0,
                                position: 0,
                                charWidth: 0,
                                height: 0,
                                posX: 0,
                                posY: 0,
                                charPosY: 0,
                                charHeight: 0,
                                line: r
                            }), !0;
                            var C = n.x,
                                P = -1,
                                E = 0,
                                k = 0,
                                T = t.glyphpool.glyphBuff,
                                x = function(e) {
                                    var t = e.endOffset + r.range.pos - 1;
                                    return !!f.a.isLineBreak(T.getCharCode(t))
                                };
                            if (0 === (s = s.filter((function(e) {
                                    return !!e.isCharBox() || (!(!e.isVisible() && !e.oMath) || f.a.isControl(T.getCharCode(e.beginOffset + r.range.pos)))
                                })).sort((function(e, t) {
                                    return e.x + e.widthSum / 2 - (t.x + t.widthSum / 2)
                                }))).length) try {
                                var A = r.range.begin,
                                    S = t.typoinfo.getPosition(A).pos;
                                return Object.assign(o, {
                                    glyphTail: !0,
                                    isLineLastChar: !0,
                                    halfOfRight: !0,
                                    position: S.position,
                                    charWidth: S.charWidth,
                                    height: S.height,
                                    posX: S.posX,
                                    posY: S.posY,
                                    charPosY: S.charPosY,
                                    charHeight: S.charHeight,
                                    line: S.line
                                }), !0
                            } catch (e) {
                                return !1
                            }
                            var I = !1;
                            if (C < s[0].x) {
                                var j = s[0];
                                j.isLayoutRTL ? (x(j) ? (o.lineBreakHit = !0, P = 0) : (o.glyphTail = !0, P = j.widths.length), k = j.x) : I = !0
                            } else {
                                var R = s.length - 1,
                                    D = s[R];
                                if (C >= D.x + D.widthSum) D.isLayoutRTL ? I = !0 : x(D) ? (o.lineBreakHit = !0, P = 0, k = D.x) : (P = D.widths.length, o.glyphTail = !0, k = D.x + D.widthSum), E = R;
                                else {
                                    for (var L = 0, N = s.length; L < N;) {
                                        var H = L + N >> 1,
                                            M = s[H],
                                            F = M.x;
                                        if (C < F) N = H;
                                        else {
                                            if (!(C > F + M.widthSum)) {
                                                E = H;
                                                break
                                            }
                                            L = H + 1
                                        }
                                    }
                                    var B = s[E];
                                    if (B.zone.type === v.b.TwoLinesInOne) {
                                        var W = B.zone;
                                        if (W.secondLine) {
                                            var z = (n.y <= W.getFirstLineBottom() ? W.firstLine.glyphGroupInfos : W.secondLine.glyphGroupInfos).find((function(e) {
                                                return e.x <= C && C <= e.x + e.widthSum
                                            }));
                                            void 0 !== z && z !== B && (E = s.findIndex((function(e) {
                                                return e === z
                                            })))
                                        }
                                    }
                                }
                            }
                            if (!o.lineBreakHit && !o.glyphTail) {
                                var U = s[E],
                                    G = U.widths,
                                    V = G.length;
                                if (U.oMath) {
                                    var q = U.oMath.hit(C - U.x, n.y - (U.y + r.baseline - U.oMath.baseline));
                                    P = q.posOffset
                                } else if (Object(m.a)(U)) {
                                    var X = U.x,
                                        K = U.widthSum;
                                    C < X + K && C > X + K / 2 ? (P = 1, k = X + K, o.glyphTail = !0) : (P = 0, k = X)
                                } else if (U.isLayoutRTL) {
                                    var Y = U.x + U.widthSum;
                                    for (P = 0; P < V; ++P) {
                                        var J = G[P];
                                        if (C > Y - J) {
                                            C <= Y - J / 2 ? (++P, o.glyphTail = !0, k = Y - J) : k = Y;
                                            break
                                        }
                                        Y -= J
                                    }
                                } else if (U.zone.isEqZone) {
                                    var Z = G[G.length - 1];
                                    C < U.x + Z / 2 ? (P = 0, k = U.x) : (P = G.length, k = U.x + U.widthSum, o.glyphTail = !0)
                                } else if (U.isCharBox()) {
                                    var Q = U.zone.type,
                                        $ = U.metrics,
                                        ee = U.y + r.baseline - $.ascent;
                                    Q === v.b.FormCheckBox && (P = 0, k = U.x, C < U.x + U.widthSum && C > U.x && n.y > ee && n.y < ee + $.height && (o.subtype = g.a.FORMFIELD_CHECKBOX))
                                } else {
                                    var te = U.x;
                                    for (P = 0; P < V; ++P) {
                                        var ne = G[P];
                                        if (C < te + ne) {
                                            C > te + ne / 2 ? (++P, o.glyphTail = !0, k = te + ne) : k = te, C >= te && n.y >= U.y && n.y <= U.y + r.baseline && U.isTickCharBox() && (o.isHitOnBox = !0, o.isTickCharSymbol = U.isTickCharSymbol());
                                            break
                                        }
                                        k = te += ne
                                    }
                                }
                            }
                            var re = void 0,
                                ie = void 0,
                                oe = void 0;
                            if (I && o.glyphTail) {
                                o.isLineLastChar = !0, o.position = r.range.pos + r.range.len, o.charWidth = 0, o.height = r.rect.bottom - r.rect.top;
                                var ae = s[E];
                                re = ae.isLayoutRTL ? ae.x : ae.x + ae.widthSum, ie = ae.y;
                                var se = ae.zone.getDrawBaseline && ae.zone.getDrawBaseline(r.baseline, ae) || r.baseline,
                                    ce = ae.metrics,
                                    ue = ae.y + se - ce.ascent;
                                oe = Math.max(ie, ue), o.charHeight = Math.max(0, Math.min(ue + ce.height - oe, ie + o.height - oe)), o.line = r, n.x > ae.x + ae.widthSum && (o.isFuzzyHit = !0)
                            } else {
                                var le = s[E],
                                    pe = void 0,
                                    de = void 0,
                                    he = void 0,
                                    fe = function() {
                                        var e = le.beginOffset + P,
                                            n = s.findIndex((function(t) {
                                                return t.beginOffset <= e && e < t.beginOffset + t.widths.length
                                            })); - 1 !== n && (E = n);
                                        var i = r.range.pos + e;
                                        if (de = f.a.isControlBegin(T.getCharCode(i)), he = f.a.isControlEnd(T.getCharCode(i - 1)), o.glyphTail && f.a.isEmbedDrawing(T.getCharCode(i - 1)) || !o.glyphTail && f.a.isEmbedDrawing(T.getCharCode(i))) return "break";
                                        var a = void 0;
                                        if (de || he || f.a.isLineBreak(T.getCharCode(i)) && (le.isLayoutRTL ? (a = s[E + 1]) && a.isLayoutRTL && (he = f.a.isControlEnd(T.getCharCode(a.beginOffset + r.range.pos))) : (a = s[E - 1]) && !a.isLayoutRTL && (he = f.a.isControlEnd(T.getCharCode(a.beginOffset + r.range.pos)))), de) {
                                            var u = t.doc.contentControls.collect(i, 1).sort((function(e, t) {
                                                    return e.len - t.len
                                                })),
                                                l = c()(u, 1)[0];
                                            if (l && l.isDate) return "break";
                                            if (le.oMath) return "break";
                                            var p = le.isLayoutRTL ? E - 1 : E + 1;
                                            if (!(pe = s[p])) return "break";
                                            P = le.isLayoutRTL === pe.isLayoutRTL ? 0 : pe.widths.length, k = (le = pe).isLayoutRTL ? 0 == P ? le.x + le.widthSum : le.x : 0 == P ? le.x : le.x + le.widthSum, E = p
                                        } else if (he) {
                                            var d = t.doc.contentControls.collect(i - 1, 1).sort((function(e, t) {
                                                    return e.len - t.len
                                                })),
                                                h = c()(d, 1)[0];
                                            if (h && h.isDate) return "break";
                                            var g = le.isLayoutRTL ? E + 1 : E - 1;
                                            if (!(pe = s[g])) return "break";
                                            P = le.isLayoutRTL ? le.isLayoutRTL === pe.isLayoutRTL ? pe.widths.length : 0 : pe.widths.length - 1, k = le.isLayoutRTL ? le.x : pe.x + pe.widthSum, le = pe, E = g
                                        }
                                    };
                                do {
                                    if ("break" === fe()) break
                                } while (de || he);
                                o.isLineLastChar = !1, o.glyphGroupInfo = le, o.position = le.beginOffset + r.range.pos + P, le.isCombine && o.glyphTail && (o.position += le.endOffset - le.beginOffset - 1), o.charWidth = le.widths[P], o.height = r.rect.bottom - r.rect.top, o.drawHeight = le.zone.getLineDrawHeight && le.zone.getLineDrawHeight(le), re = k, ie = le.y;
                                var ge = le.zone.getDrawBaseline && le.zone.getDrawBaseline(r.baseline, le) || r.baseline,
                                    be = le.metrics,
                                    ye = le.y + ge - be.ascent;
                                for (oe = Math.max(ie, ye), o.charHeight = Math.max(0, Math.min(ye + be.height - oe, ie + o.height - oe)), o.line = r, 0 === P && f.a.isLineBreak(T.getCharCode(o.position)) && (o.lineBreakHit = !0); T.getCharCode(o.position) === y.r;) ++o.position;
                                var ve = o.lineBreakHit ? 8 : 0;
                                if (n.x < le.x - ve ? 0 == E && 0 == P && (o.isFuzzyHit = !0) : n.x > le.x + le.widthSum + ve && (o.isFuzzyHit = !0), o.isFuzzyHit || o.isFuzzyHitOnLine || !le.isField() || t.doc.fields.rangeClass.forEachHintInRange(le.beginOffset + r.range.pos, le.beginOffset + r.range.pos, (function(e) {
                                        if ("HYPERLINK" === e._node.type) {
                                            o.type = g.a.HYPERLINK;
                                            var n = new b.a(t, e._node);
                                            return o.hyperLink = n, o.isATField = n.isMentionAddress() || n.isFileLinkAddress(), !0
                                        }
                                    }), u.b.strictIntersectTest), le.oMath) {
                                    var _e = le.oMath.locate(P);
                                    re = le.x + _e.x, ie = le.y + r.baseline - le.oMath.baseline + _e.y - (_e.charHeight - _e.height) / 2, _e.data && _e.data.shape && (o.shapeForMath = _e.data.shape, o.offsetOfGlyphGroupInfo = P), o.charHeight = _e.charHeight, o.drawHeight = o.charHeight, oe = ie
                                }
                            }
                            if ((o.shapeForMath || o.glyphGroupInfo && o.glyphGroupInfo.shape) && a.hitEmbed(o, a)) return !0;
                            o.line = r;
                            var me = a.getCurrentCoor().node,
                                we = me.textflow;
                            if ("T2B" === we.corX) {
                                if (we.isReverseLine) {
                                    var Oe = me.rect.width - r.rect.top - r.rect.height;
                                    ie = ie - r.rect.top + Oe, oe = oe - r.rect.top + Oe
                                }
                                o.posX = O.x + me.rect.width - ie, o.posY = O.y + re, o.charPosY = o.posY, o.charPosX = O.x + me.rect.width - oe - o.charHeight, o.isTranspose = !0
                            } else "B2T" === we.corX ? (o.posX = O.x + ie, o.posY = O.y + me.rect.height - re, o.charPosY = o.posY, o.charPosX = O.x + oe, o.isTranspose = !0) : (o.posX = O.x + re, o.posY = O.y + ie, o.charPosY = O.y + oe, o.charPosX = o.posX);
                            if (me.parent.layoutType === _.c.ShapeScene) {
                                var Ce = me.parent.getTextBoxRect(),
                                    Pe = O.x - me.rect.left + Ce.left,
                                    Ee = O.y - me.rect.top + Ce.top;
                                o.clipRect = {
                                    left: Pe,
                                    top: Ee,
                                    width: Ce.width,
                                    height: Ce.height
                                }
                            } else if (me.layoutType === _.c.CellPage) {
                                var ke = O.x - me.rect.left,
                                    Te = O.y - me.rect.top,
                                    xe = me.parent.rect,
                                    Ae = xe.width,
                                    Se = xe.height;
                                o.clipRect = {
                                    left: ke,
                                    top: Te,
                                    width: Ae,
                                    height: Se
                                }
                            } else me.layoutType == _.c.MainPage && (o.clipRect = me.viewPage.outer_rect);
                            return o.posX = Math.round(o.posX), o.posY = Math.round(o.posY), o.charPosY = Math.round(o.charPosY), o.charPosX = Math.round(o.charPosX), !0
                        }
                    }, {
                        key: "sublinesHit",
                        value: function(t, n, r, i, o, a) {
                            for (var s = Number.MAX_SAFE_INTEGER, c = -1, u = 0; u < r.length; ++u) {
                                var p = r[u].rect,
                                    d = l.a.distanceFromPointToRect(n, p);
                                if (d < s && (s = d, c = u, 0 === d)) break
                            }
                            if (-1 == c) return !1;
                            var h = r[c];
                            return !!e.hitLine(t, n, h, i, o, a)
                        }
                    }, {
                        key: "tablecellsHit",
                        value: function(e, t, n, r, i) {
                            for (var o = Number.MAX_SAFE_INTEGER, a = -1, s = 0; s < n.length; ++s) {
                                var c = n[s],
                                    u = c.rect,
                                    d = l.a.distanceFromPointToRect(t, u);
                                if (d < o && (c.cell_page && c.cell_page.lines.length || c.is_diag_cell && c.diagCell.pages.length) && (o = d, a = s, 0 === d)) break
                            }
                            if (-1 == a) return !1;
                            var f = n[a],
                                g = p.a.initWithOrigin({
                                    x: t.x - f.position2parent.x,
                                    y: t.y - f.position2parent.y
                                });
                            return !!h.hit(e, g, f, r, i) && (r.tablecellIdx = a, !0)
                        }
                    }, {
                        key: "hitOnShape",
                        value: function(e, t, n, r) {
                            if (n.glyphGroupInfo = r, window.APP.isMobileMode()) {
                                var i = !!r.shape;
                                return i ? {
                                    isHitOnShape: i,
                                    mobilePage: t.viewPage,
                                    shape: r.shape,
                                    line: t
                                } : {
                                    isHitOnShape: i
                                }
                            }
                        }
                    }]), e
                }(),
                O = n("1a5c"),
                C = n("96a5"),
                P = n("7890"),
                E = n("6b6f"),
                k = n("7eda"),
                T = n.n(k),
                x = n("5689"),
                A = n.n(x),
                S = n("1b20"),
                I = n("aa25"),
                j = 0,
                R = 1,
                D = function(e) {
                    function t(e, n, r) {
                        i()(this, t);
                        var o = T()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, {
                                parent: e,
                                viewPage: e.viewPage,
                                coorSystem: null
                            })),
                            a = e.heightAt(n);
                        return o.range = new I.a(r.pos, r.pos + r.len, o), o.pendingNode = new S.e, o.pendingNode.line = o, o.rect = l.a.initByRawRect({
                            top: a,
                            left: 0,
                            right: e.rect.width,
                            bottom: a + 1
                        }), o
                    }
                    return A()(t, e), a()(t, [{
                        key: "moveTo",
                        value: function(e) {
                            var t = e - this.rect.top,
                                n = this.rect.height;
                            this.rect.top += t, this.rect.bottom = this.rect.top + n
                        }
                    }, {
                        key: "toString",
                        value: function() {
                            return "" + this.range
                        }
                    }, {
                        key: "layoutType",
                        get: function() {
                            return d.c.Pending
                        }
                    }, {
                        key: "yForView",
                        get: function() {
                            return this.viewOffset.y
                        }
                    }, {
                        key: "pendingType",
                        get: function() {
                            return j
                        }
                    }]), t
                }(d.b),
                L = (function(e) {
                    function t(e, n) {
                        i()(this, t);
                        var r = T()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, {
                            parent: e.page,
                            viewPage: e,
                            coorSystem: null
                        }));
                        return r.detail = n, r.pendingNode = new S.e, r.pendingNode.line = r, r
                    }
                    A()(t, e), a()(t, [{
                        key: "mobilePage",
                        get: function() {
                            return this.viewPage
                        }
                    }, {
                        key: "layoutType",
                        get: function() {
                            return d.c.Pending
                        }
                    }, {
                        key: "yForView",
                        get: function() {
                            return this.viewPage.offsetTopOfComments
                        }
                    }, {
                        key: "pendingType",
                        get: function() {
                            return R
                        }
                    }])
                }(d.b), n("2937")),
                N = function() {
                    function e() {
                        i()(this, e)
                    }
                    return a()(e, null, [{
                        key: "hit",
                        value: function(t, n, r, i, o) {
                            o.enter(r);
                            var a = e.hitPage(t, n, r, i, o);
                            return o.exit(), a
                        }
                    }, {
                        key: "hitPage",
                        value: function(e, t, n, r, i) {
                            var o = {
                                    x: t.x - n.position2parent.x,
                                    y: t.y - n.position2parent.y
                                },
                                a = n.textflow;
                            if ("T2B" === a.corX) {
                                var s = o.y,
                                    c = n.rect.width - o.x;
                                o.x = s, o.y = c, a.isReverseLine && (o.y = n.rect.width - o.y)
                            } else if ("B2T" === a.corX) {
                                var u = n.rect.height - o.y,
                                    p = o.x;
                                o.x = u, o.y = p
                            }
                            for (var d = n.lines, h = Number.MAX_SAFE_INTEGER, f = -1, g = void 0, b = 0; b < d.length; ++b) {
                                var y = d[b];
                                if (!(y instanceof D || y.isSnippetLine) && !(0 === y.rect.height && d.length > 1 || n instanceof C.a && Object(L.h)(b, n, e.glyphpool, !0))) {
                                    var v = y.renderRect || y.rect,
                                        _ = l.a.verticalDistanceFromPointToRect(o, v);
                                    if (y.isRepeatHeaderRow) {
                                        g = _;
                                        continue
                                    }
                                    _ < h && (h = _, f = b)
                                }
                            }
                            if (-1 === f) return !1;
                            r.isFuzzyHitOnLine = 0 !== h, void 0 !== g && g < h && (r.isInRepeatHeaderRow = !0);
                            var m = d[f];
                            if (m instanceof P.a && m.hasMergedCell) {
                                for (var k = Number.MAX_SAFE_INTEGER, T = -1, x = {
                                        x: o.x - m.position2parent.x,
                                        y: o.y - m.position2parent.y
                                    }, A = 0; A < m.tablecells.length; ++A) {
                                    var S = m.tablecells[A].rect,
                                        I = l.a.distanceFromPointToRect(x, S);
                                    if (I < k && (k = I, T = A, 0 === I)) break
                                }
                                var j = m.tablecells[T];
                                if (-1 !== T && (j.merge_type === E.e.MIDDLE || j.merge_type === E.e.LAST)) {
                                    var R = Object(O.e)(j.rect.left, f, d);
                                    null !== R && (m = R)
                                }
                            }
                            var N = w.hit(e, o, m, {}, r, i);
                            return r.layoutPos = t, !!N && (r.isFuzzyHit = 0 != h || r.isFuzzyHit, !0)
                        }
                    }]), e
                }(),
                H = t.a = N
        },
        "367c": function(e, t, n) {
            "use strict";
            var r, i;
            n.d(t, "a", (function() {
                    return r
                })), n.d(t, "b", (function() {
                    return i
                })),
                function(e) {
                    e.assistant = "ai_assistant", e.wpsAI = "wps_ai"
                }(r || (r = {})),
                function(e) {
                    e.toolbar = "toolbar", e.overall = "overall", e.shortcut = "shortcut", e.textdialog = "text_dialog"
                }(i || (i = {}))
        },
        "40ec": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return ie
            }));
            var r = {};
            n.r(r), n.d(r, "IAiPointSceneEnum", (function() {
                return i
            })), n.d(r, "available", (function() {
                return S
            })), n.d(r, "mount", (function() {
                return L
            })), n.d(r, "unmount", (function() {
                return N
            })), n.d(r, "closeTips", (function() {
                return H
            })), n.d(r, "update", (function() {
                return F
            }));
            var i, o = n("ef68"),
                a = n("1bd7"),
                s = n.n(a),
                c = n("1ec6"),
                u = n.n(c),
                l = n("93cd"),
                p = n("c4f4"),
                d = n.n(p),
                h = n("0c8d"),
                f = n("1aa1"),
                g = n("f626"),
                b = function() {
                    function e(e) {
                        void 0 === e && (e = function() {});
                        var t = this;
                        this.view = {
                            search: "",
                            class: ""
                        }, this.collect = function(n, r) {
                            var i;
                            void 0 === r && (r = {});
                            var a = Object(o.__assign)({}, r);
                            (null === (i = null == n ? void 0 : n.includes) || void 0 === i ? void 0 : i.call(n, "editor")) && (a.open_position = t.promptEditorOpenPosition), null == e || e(n, a)
                        }
                    }
                    return e.prototype._resetEditor = function() {
                        this.editor = {
                            testNum: 0
                        }
                    }, e.prototype.promptCenterShow = function() {
                        this.collect("ai_promptcentershow")
                    }, e.prototype.openPromptEditor = function(e) {
                        this.promptEditorOpenPosition = e
                    }, e.prototype.promptEditorShow = function(e) {
                        var t = e.instruction;
                        this._resetEditor(), this.editor.instruction = t;
                        var n = (null == t ? void 0 : t.instruction_id) || "";
                        this.collect("ai_prompteditorshow", {
                            commandid: n
                        })
                    }, e.prototype.promptEditorTest = function(e) {
                        var t = e.data,
                            n = e.input,
                            r = e.title,
                            i = e.introduction;
                        if (t) {
                            ++this.editor.testNum;
                            var o = 0,
                                a = 0,
                                s = 0,
                                c = 0;
                            t.forEach((function(e) {
                                switch (e.type) {
                                    case g.a.INPUT:
                                        o++;
                                        break;
                                    case g.a.RADIO:
                                        a++;
                                        break;
                                    case g.a.SELECT:
                                        s++;
                                        break;
                                    case g.a.SELECTED:
                                        c++
                                }
                            }));
                            var u = !!this.editor.instruction;
                            this.collect("ai_prompteditortest", {
                                box: o,
                                radio: a,
                                multiple: s,
                                dynamic: c,
                                input: n,
                                commandType: u ? "center" : "ugc",
                                title: r,
                                introduction: i
                            })
                        }
                    }, e.prototype.promptEditorSave = function(e) {
                        var t, n = e.data,
                            r = e.result,
                            i = e.input,
                            o = e.title,
                            a = e.introduction,
                            s = e.isUse;
                        if (n) {
                            var c = 0,
                                u = 0,
                                l = 0,
                                p = 0;
                            n.forEach((function(e) {
                                switch (e.type) {
                                    case g.a.INPUT:
                                        c++;
                                        break;
                                    case g.a.RADIO:
                                        u++;
                                        break;
                                    case g.a.SELECT:
                                        l++;
                                        break;
                                    case g.a.SELECTED:
                                        p++
                                }
                            }));
                            var d = !!this.editor.instruction,
                                h = this.editor.testNum;
                            this.collect("ai_prompteditorsave", {
                                box: c,
                                radio: u,
                                multiple: l,
                                dynamic: p,
                                input: i,
                                commandType: d ? "center" : "ugc",
                                title: o,
                                introduction: a,
                                commandid: null === (t = null == r ? void 0 : r.data) || void 0 === t ? void 0 : t.instruction_id,
                                testNum: h,
                                saveType: s ? "use" : "save"
                            })
                        }
                    }, e.prototype.promptCenterAction = function(e) {
                        var t = e.action,
                            n = e.commandId;
                        this.collect("ai_promptcenteraction", {
                            action: t,
                            commandid: n,
                            class: this.view.class
                        })
                    }, e.prototype.promptSearch = function(e) {
                        var t = e.actionClass;
                        this.view.class = t
                    }, e.prototype.promptSearchResult = function(e) {
                        var t = e.keywords,
                            n = e.resultNum;
                        this.collect("ai_promptsearchresult", {
                            keywords: t,
                            resultnum: n
                        })
                    }, e.prototype.promptTab = function(e) {
                        var t = e.actionClass;
                        this.collect("ai_prompttab", {
                            class: t
                        })
                    }, e
                }(),
                y = n("73e8"),
                v = n("780a"),
                _ = n("e0ac"),
                m = n("16f3"),
                w = n("51a7"),
                O = function() {
                    function e(e) {
                        void 0 === e && (e = {});
                        var t = this;
                        this._isOpened = !1, this._ref = s.a.createRef(), this._session = {
                            isUpdated: !1
                        }, this._message = v.b, this.events = new h.a, this.eventTypes = f.a, this._mount = function(e) {
                            var n = e || document.createDocumentFragment();
                            t._close = function() {
                                u.a.unmountComponentAtNode(n)
                            }, u.a.render(Object(w.a)(d.a, {
                                ref: t._ref,
                                plugin: t,
                                useModal: !e
                            }), n)
                        }, this._resetSession = function() {
                            t._session = {
                                isUpdated: !1
                            }
                        }, this._open = function(e, n) {
                            var r, i, o = (void 0 === e ? {} : e).tab;
                            t._bindEvents(), t._resetSession(), t._isOpened || (t._isOpened = !0, t._mount(n)), null === (r = t._ref.current) || void 0 === r || r.routeAction.view({
                                tab: o
                            }), null === (i = t._ref.current) || void 0 === i || i.show(), t.events.emit(t.eventTypes.OPEN)
                        }, this.refresh = function() {
                            var e;
                            null === (e = t._ref.current) || void 0 === e || e.refresh()
                        }, this.hide = function() {
                            var e, n;
                            null === (e = t._unbindEvents) || void 0 === e || e.call(t), null === (n = t._ref.current) || void 0 === n || n.hide(), t.events.emit(t.eventTypes.HIDE, t._session)
                        }, this.close = function() {
                            var e, n;
                            null === (e = t._unbindEvents) || void 0 === e || e.call(t), t._isOpened = !1, null === (n = t._close) || void 0 === n || n.call(t), t.events.emit(t.eventTypes.HIDE, t._session)
                        }, this.unmount = function() {
                            t.close()
                        }, this._bindEvents = function() {
                            var e;
                            null === (e = t._unbindEvents) || void 0 === e || e.call(t);
                            var n = function() {
                                t._session.isUpdated = !0
                            };
                            t.events.on(t.eventTypes.USER_UPDATE, n), t._unbindEvents = function() {
                                t.events.off(t.eventTypes.USER_UPDATE, n), t._unbindEvents = null
                            }
                        }, this.onCollect = function(e, n) {
                            var r, i;
                            null === (i = (r = t.options).onCollect) || void 0 === i || i.call(r, e, n)
                        }, this.options = Object(o.__assign)({
                            editorEntrance: !0
                        }, e), this.collector = new b(this.onCollect)
                    }
                    return e.prototype.open = function(e) {
                        this._open(e)
                    }, e.prototype.mount = function(e, t) {
                        this._open(t, e)
                    }, e.prototype.setOptions = function(e) {
                        Object.assign(this.options, e)
                    }, e.prototype.getOptions = function() {
                        return this.options
                    }, e.kmonOptions = m.e, e.setEnvironment = function(e) {
                        var t = e.languageSource,
                            n = e.fetcher,
                            r = e.fetcherOptions,
                            i = e.onError;
                        t && Object(l.b)(t), n && Object(y.b)(n), r && Object(y.c)(r), i && Object(_.b)(i)
                    }, e
                }(),
                C = n("0030"),
                P = n("5ab1"),
                E = n("bb4a"),
                k = n("f374"),
                T = n("0d77"),
                x = n("60e5"),
                A = n("6fcf").a.AiPoint;
            ! function(e) {
                e[e.AI_MAIN_PANEL = 0] = "AI_MAIN_PANEL", e[e.LITE_AI = 1] = "LITE_AI"
            }(i || (i = {}));
            var S = function() {
                    return Object(x.b)(A)
                },
                I = {},
                j = null,
                R = 0,
                D = function(e) {
                    return Object(o.__awaiter)(void 0, void 0, void 0, (function() {
                        var t;
                        return Object(o.__generator)(this, (function(n) {
                            switch (n.label) {
                                case 0:
                                    return I[e] ? [3, 2] : [4, Object(x.a)(A)];
                                case 1:
                                    t = n.sent(), I[e] = new t, n.label = 2;
                                case 2:
                                    return [2, I[e]]
                            }
                        }))
                    }))
                },
                L = function(e) {
                    for (var t = [], n = 1; n < arguments.length; n++) t[n - 1] = arguments[n];
                    return Object(o.__awaiter)(void 0, Object(o.__spreadArray)([e], t, !0), void 0, (function(e, t) {
                        return void 0 === t && (t = i.AI_MAIN_PANEL), Object(o.__generator)(this, (function(n) {
                            switch (n.label) {
                                case 0:
                                    return [4, D(t)];
                                case 1:
                                    return [4, n.sent().mount(e, {
                                        productName: T.c,
                                        intentionCode: "kdocs_available_privilege"
                                    })];
                                case 2:
                                    return n.sent(), F(), [2]
                            }
                        }))
                    }))
                },
                N = function() {
                    for (var e = [], t = 0; t < arguments.length; t++) e[t] = arguments[t];
                    return Object(o.__awaiter)(void 0, Object(o.__spreadArray)([], e, !0), void 0, (function(e) {
                        var t, n;
                        return void 0 === e && (e = i.AI_MAIN_PANEL), Object(o.__generator)(this, (function(r) {
                            return null === (n = null === (t = I[e]) || void 0 === t ? void 0 : t.unmount) || void 0 === n || n.call(t), delete I[e], [2]
                        }))
                    }))
                },
                H = function() {
                    for (var e = [], t = 0; t < arguments.length; t++) e[t] = arguments[t];
                    return Object(o.__awaiter)(void 0, Object(o.__spreadArray)([], e, !0), void 0, (function(e) {
                        var t, n, r, a;
                        return void 0 === e && (e = i.AI_MAIN_PANEL), Object(o.__generator)(this, (function(i) {
                            return (t = null === (a = null === (r = null === (n = I[e]) || void 0 === n ? void 0 : n.instance) || void 0 === r ? void 0 : r.$refs) || void 0 === a ? void 0 : a.tooltip) && (t.showPopper = !1), [2]
                        }))
                    }))
                },
                M = function() {
                    Object.values(I).forEach((function(e) {
                        null == e || e.update(j)
                    }))
                };

            function F() {
                return Object(o.__awaiter)(this, void 0, void 0, (function() {
                    var e, t, n, r, i;
                    return Object(o.__generator)(this, (function(o) {
                        switch (o.label) {
                            case 0:
                                return e = ++R, j && M(), [4, Object(k.d)()];
                            case 1:
                                return t = o.sent(), n = t.point, r = t.point_total, i = t.reason_code, e !== R ? [2] : (j = {
                                    reasonCode: i,
                                    point: n,
                                    total: r
                                }, M(), [2])
                        }
                    }))
                }))
            }
            var B, W = n("0e98"),
                z = n("6180"),
                U = n("2d91"),
                G = n("47fb"),
                V = {
                    main: {
                        escTitle: _i18n("", "Exit this edit?", "9198an"),
                        escText: _i18n("", "After exiting, the modified content will not be saved.", "tp1fj"),
                        escOkText: _i18n("", "OK", "d49j1u"),
                        escCancelText: _i18n("", "Cancel", "ph2xv")
                    },
                    components: {
                        input: _i18n("", "Input box", "5swm20"),
                        radio: _i18n("", "Single-Choice", "5xm7dl"),
                        select: _i18n("", "Multi-Choice", "2kdztd"),
                        selected: _i18n("", "Selected content", "22u0nx"),
                        selectedTip: _i18n("", "After use, the current command will be unavailable when no content is selected.", "867fha")
                    },
                    instructionForm: {
                        name: _i18n("", "Command name", "9i8o1m"),
                        cancel: _i18n("", "Cancel", "1ncvrl"),
                        saveAndUse: _i18n("", "Save and use", "5udpt0"),
                        confirm: _i18n("", "saving...", "84nnlg"),
                        instruction: _i18n("", "instruction", "femxkj"),
                        edit: _i18n("", "Edit", "9i2zax"),
                        component: _i18n("", "components", "czi93k"),
                        condition: _i18n("", "Condition", "5csqzr"),
                        desc: _i18n("", "Introduction to instructions (optional)", "9i2da8"),
                        bothError: _i18n("", "Instruction name and content cannot be empty", "dvjh6r"),
                        nameError: _i18n("", "Command name cannot be empty", "xkzpp"),
                        contentError: _i18n("", "The command content cannot be empty", "527i2l"),
                        saveSuccess: _i18n("", "Saved, go to my creation to view", "24uuj6"),
                        saveFail: _i18n("", "Network exception. Try again.", "4016ay"),
                        saveAuditFail: _i18n("", "Failed to save, please adjust the instructions", "1guhxh"),
                        namePlaceholder: _i18n("", "Example: work report", "73cl2i"),
                        descPlaceholder: _i18n("", "Example: Weekly reports, monthly reports, and annual summaries can be easily solved", "dxbmr0"),
                        howCreate: _i18n("", "How to create a directive?", "dpxhrj"),
                        textareaPlaceholder: _i18n("", "Please enter the command content", "b82k8c"),
                        saveAndUseSuccess: _i18n("", "Saved to \"Inspiration Market > Created by Me\"", "eqbzqf"),
                        goUser: _i18n("", "to manage", "3qsuui")
                    },
                    userSetting: {
                        title: _i18n("", "List management", "3aydpe"),
                        titleTip: Object(G.a)(_i18n("", "When you invoke {aiBrandName}, hidden commands will not be displayed", "3dvx5l")),
                        cancel: _i18n("", "Cancel", "bkgi6l"),
                        confirm: _i18n("", "saving...", "1eo0kz"),
                        emptyGo: _i18n("", "Go to \"Inspiration Market\" to add", "dbcp4x"),
                        go: _i18n("", "Go to \"Inspiration Market\" to manage", "8s6qcj"),
                        show: _i18n("", "Show", "5z2wjq"),
                        hide: _i18n("", "Hide", "5yvw5n"),
                        escTitle: _i18n("", "Exit list management?", "el0woc"),
                        escText: _i18n("", "After exiting, the modified content will not be saved.", "fxwajy"),
                        escTitle2: _i18n("", "Save changes", "5kofih"),
                        escText2: _i18n("", "Before leaving, you need to save the modified content", "ekyfuh"),
                        escOkText2: _i18n("", "saving...", "n6wq8"),
                        disabled: _i18n("", "This command does not currently support hiding", "fxyuip"),
                        saveSuccess: _i18n("", "Current editing has been successfully saved", "d7iw57"),
                        saveFail: _i18n("", "Network exception. Try again.", "am7h5y")
                    },
                    instructionDebug: {
                        conditionTip: _i18n("", "To execute the command, you need to give the document content. Please enter the test text manually.", "dxtrlb"),
                        condition: _i18n("", "Condition: selected content", "6kf43d"),
                        contentFail: _i18n("", "Content can not be blank", "1lmm5z"),
                        viewTitle: _i18n("", "AI answers", "d0zjjl"),
                        preview: _i18n("", "Command preview", "9xi0ts"),
                        networkError: _i18n("", "Network exception. Try again.", "f4voeo"),
                        auditFail: _i18n("", "As an AI assistant, I cannot respond to this instruction right now. You can try another instruction.", "g034gp"),
                        button: {
                            reset: _i18n("", "Resume", "eaja1d"),
                            submit: _i18n("", "test instructions", "dsf1i8")
                        },
                        selectContentTip: _i18n("", "Please paste or manually enter the text for the test directive", "6bzk4m"),
                        debug: _i18n("", "debug", "3vr2r3")
                    },
                    title: _i18n("", "Inspiration Market", "bl3s6h"),
                    searchBoxPlaceholder: _i18n("", "Search command", "3ag5q"),
                    tips: {
                        selectDisabled: _i18n("", "This command needs to be used after selecting the content", "33zqbi")
                    },
                    editGuide: {
                        selectGuide: {
                            type: _i18n("", "Type", "d5nqj8"),
                            option: _i18n("", "Option", "6eo6i3"),
                            addOption: _i18n("", "add options", "arvyqg"),
                            optionPlaceholder: _i18n("", "Enter to continue adding", "bgsdpf"),
                            tip: _i18n("", "hint", "4ox9hl"),
                            tipPlaceholder: _i18n("", "Example: Please select", "162sdv"),
                            cancel: _i18n("", "Cancel", "hru9c"),
                            confirm: _i18n("", "OK", "5eaarn"),
                            radio: _i18n("", "Single-Choice", "awxebd"),
                            select: _i18n("", "Multi-Choice", "84nqeq")
                        },
                        inputGuide: {
                            placeholder: _i18n("", "Create prompt", "5hfxpq"),
                            cancel: _i18n("", "Cancel", "8uyt83"),
                            confirm: _i18n("", "OK", "5avlc")
                        }
                    },
                    groups: {
                        draft: _i18n("", "AI writes for me", "cs3ijz"),
                        selection: _i18n("", "Help me change it", "d0xb3w"),
                        continue: _i18n("", "Continue writing", "59i42x"),
                        picture: _i18n("", "Recommended pictures", "psc8l"),
                        collect: _i18n("", "my collection", "bc6q9h"),
                        recent: _i18n("", "recent", "5pkbj9"),
                        doc: _i18n("", "Select document generation", "13ican"),
                        systemInstruction: _i18n("", "Inspiration Market", "4sqpvx")
                    },
                    editor: {
                        create: _i18n("", "create directive", "a0eurw"),
                        modify: _i18n("", "Modify instructions", "ep77ka")
                    },
                    sort: {
                        collect: _i18n("", "my collection", "5zjjc4"),
                        user: _i18n("", "my creation", "9efodz")
                    },
                    card: {
                        deleteConfirm: {
                            title: _i18n("", "Delete command?", "36rfvx"),
                            text: _i18n("", "Deleted instructions cannot be retrieved", "art8ks"),
                            okText: _i18n("", "Delete", "ds28r5"),
                            cancelText: _i18n("", "Cancel", "fv1ap7")
                        },
                        operations: {
                            apply: _i18n("", "use", "6qj0np"),
                            modify: _i18n("", "Revise", "g1nusf"),
                            delete: _i18n("", "Delete", "bmwck0"),
                            editAndSave: _i18n("", "Edit and save as", "43627r"),
                            detail: _i18n("", "View Details", "bn1d86"),
                            star: _i18n("", "Collection instructions", "rcm3o"),
                            cancelStar: _i18n("", "Cancel favorites", "adb8hp"),
                            starSuccess: Object(G.a)(_i18n("", "The collection is successful, and can be used after calling {aiBrandName} in the text", "2lx5g6"))
                        },
                        empty: {
                            star: {
                                title: _i18n("", "No collection instructions yet", "5063h5"),
                                text: Object(G.a)(_i18n("", "After saving the command, you can call {aiBrandName} in the text to use", "2tu5s9")),
                                action: _i18n("", "Go check out the \"popular\" commands", "dr3l99")
                            },
                            search: {
                                title: _i18n("", "No search results yet, please search again", "70f7bz")
                            },
                            default: {
                                title: _i18n("", "No instructions yet", "16zllj"),
                                text: _i18n("", "Create your first directive", "5dfv60"),
                                action: _i18n("", "create directive", "be4hn4")
                            },
                            netError: {
                                title: _i18n("", "Network exception", "f6wz8t"),
                                text: _i18n("", "Please check your network connection", "35o25x"),
                                action: _i18n("", "Retry", "fc505g")
                            }
                        },
                        detail: {
                            star: _i18n("", "collect", "fryxzv"),
                            alreadyStar: _i18n("", "collected", "ggm0jk"),
                            edit: _i18n("", "Edit", "frpoib"),
                            delete: _i18n("", "Delete", "5dbz54"),
                            editAndSave: _i18n("", "Edit and save as", "b9ku29"),
                            apply: _i18n("", "use", "97a2yi"),
                            info: _i18n("", "Command details", "frsfsn"),
                            used: _i18n("", "Used", "fs07ba"),
                            times: _i18n("", "Second-rate", "9hlmxe")
                        }
                    },
                    modal: {
                        cancelText: _i18n("", "Cancel", "68e253"),
                        okText: _i18n("", "OK", "2l0jw3")
                    }
                },
                q = n("a710"),
                X = n("7c53"),
                K = n("ffe4"),
                Y = n("66ed"),
                J = n("7b10"),
                Z = n("da8e");
            ! function(e) {
                e.AI = "AI", e.LITE_AI = "LITE_AI"
            }(B || (B = {}));
            var Q = new Map,
                $ = new h.a,
                ee = function(e, t, n) {
                    var r = z.b.getAllItem().requestId;
                    return function(e, t, n, r) {
                        var i;
                        void 0 === r && (r = {});
                        var a = r.requestKey,
                            s = void 0 === a ? B.AI : a,
                            c = (r.autoErrorToast, Object(o.__rest)(r, ["requestKey", "autoErrorToast"])),
                            u = z.b.getAllItem().intentionCode,
                            l = Object(o.__assign)(((i = {})[P.a.PRODUCT_NAME] = T.c, i[P.a.INTENTION_CODE] = u, i), null == c ? void 0 : c.headers),
                            p = {
                                productName: l[P.a.PRODUCT_NAME],
                                intentionCode: l[P.a.INTENTION_CODE]
                            };
                        return new Promise((function(r, i) {
                            var a = new Z.EventSource(e, Object(o.__assign)(Object(o.__assign)({}, c), {
                                headers: l,
                                withCredentials: !0,
                                method: "POST",
                                body: JSON.stringify(t)
                            }));
                            a.onmessage = function(e) {
                                if (e.data) {
                                    var t;
                                    try {
                                        t = JSON.parse(e.data)
                                    } catch (e) {
                                        return
                                    }
                                    if (t) {
                                        var o = t.event === P.c.FINISH,
                                            a = !!t.result || t.code && 200 !== t.code;
                                        if (!a) !!t.data && n && n({
                                            message: t.data,
                                            event: e
                                        }), $.emit("message", {
                                            message: t.data,
                                            event: e,
                                            result: t,
                                            privilegeAttr: p
                                        });
                                        o && (a ? i({
                                            message: t,
                                            event: e
                                        }) : r({
                                            message: t.data,
                                            event: e
                                        }))
                                    }
                                }
                            }, a.onerror = function(e) {
                                a.close(), i({
                                    error: e
                                })
                            }, Q.set(s, a)
                        }))
                    }("".concat(P.e, "&scene=weboffice&client_type=").concat(T.a, "&request_id=").concat(r), e, t, Object(o.__assign)({
                        heartbeatTimeout: 18e4
                    }, n))
                },
                te = n("4401"),
                ne = n("d592"),
                re = Object(W.b)();
            O.setEnvironment({
                fetcher: function(e) {
                    return Object(o.__awaiter)(void 0, [e], void 0, (function(e) {
                        var t, n, r = e.path,
                            i = e.data,
                            a = e.headers,
                            s = e.baseUrl,
                            c = e.method,
                            u = e.responseType;
                        return Object(o.__generator)(this, (function(e) {
                            switch (e.label) {
                                case 0:
                                    return t = "".concat(s, "/").concat(r, "?scene=weboffice&client_type=kdocs-web&source=").concat(P.b), n = {
                                        url: t,
                                        body: i,
                                        method: c,
                                        headers: a,
                                        withCredentials: !0,
                                        responseType: u
                                    }, [4, window.__WPSENV__.request(n).end()];
                                case 1:
                                    return [2, e.sent().body]
                            }
                        }))
                    }))
                },
                fetcherOptions: {
                    platformInfo: C.g,
                    commonHeader: C.d,
                    compositionData: C.e,
                    auditScene: C.c
                },
                languageSource: V
            });
            var ie = new O({
                    onCollect: function(e, t) {
                        U.a.promptCenterCollection(e, t)
                    },
                    editorProps: {
                        onCreateGuideClick: function() {
                            return Object(o.__awaiter)(void 0, void 0, void 0, (function() {
                                var e;
                                return Object(o.__generator)(this, (function(t) {
                                    switch (t.label) {
                                        case 0:
                                            return [4, Object(q.a)(q.b.HowCreateInstruction)];
                                        case 1:
                                            return (e = t.sent()) ? (Object(X.openHyperlink)(e), [2]) : [2]
                                    }
                                }))
                            }))
                        }
                    },
                    onSelect: function(e, t) {
                        E.a.dispatchEvent(E.a.ai.AI_CONTENT_PANEL_VISIBLE_CHANGE, {
                            visible: !0,
                            prompt: Object(ne.e)(e),
                            immediate: !1,
                            openWay: te.d.FROM_INSTRUCTION_CENTER
                        })
                    },
                    plugins: {
                        AiPoint: S() ? r : null,
                        AIGC: {
                            stream: function(e, t) {
                                return Object(o.__awaiter)(void 0, [e, t], void 0, (function(e, t) {
                                    var n, r, i, a, s = e.question;
                                    return Object(o.__generator)(this, (function(e) {
                                        switch (e.label) {
                                            case 0:
                                                return [4, Object(J.d)({
                                                    intention_code: re.INSTRUCTION
                                                })];
                                            case 1:
                                                return e.sent() ? (n = Object(W.c)(32), (a = {})[P.a.INTENTION_CODE] = re.INSTRUCTION, a["X-Action-ID"] = n, r = a, i = function(e) {
                                                    var n = e.message;
                                                    t(n)
                                                }, z.b.setItem(z.a.intentionCode, re.INSTRUCTION), z.b.setItem(z.a.requestId, z.b.createClientRequestId()), z.b.setItem(z.a.promptCenterActionId, z.b.createActionId()), [2, ee({
                                                    question: s
                                                }, i, {
                                                    headers: r
                                                }).catch((function(e) {
                                                    var t = e.message;
                                                    return (null == t ? void 0 : t.result) !== Y.A.PRIVILEGE_LIMIT && (null == t ? void 0 : t.result) !== Y.A.PERMISSION_DENIED || !Object(K.b)() ? Promise.reject() : (Object(K.a)({
                                                        intention_code: re.INSTRUCTION
                                                    }), null)
                                                }))]) : [2, null]
                                        }
                                    }))
                                }))
                            }
                        }
                    },
                    enableAdapt: !0
                }),
                oe = ie.events,
                ae = ie.eventTypes;
            oe.on(ae.HIDE, (function() {
                J.b.emit(J.a.UPDATE_INSTRUCTION_LIST)
            }))
        },
        "428d": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("dbd0")]).then(n.bind(null, "9a08")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "42a5": function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), function() {
                var e = r,
                    t = e.lib.WordArray,
                    n = e.enc;

                function i(e) {
                    return e << 8 & 4278255360 | e >>> 8 & 16711935
                }
                n.Utf16 = n.Utf16BE = {
                    stringify: function(e) {
                        for (var t = e.words, n = e.sigBytes, r = [], i = 0; i < n; i += 2) {
                            var o = t[i >>> 2] >>> 16 - i % 4 * 8 & 65535;
                            r.push(String.fromCharCode(o))
                        }
                        return r.join("")
                    },
                    parse: function(e) {
                        for (var n = e.length, r = [], i = 0; i < n; i++) r[i >>> 1] |= e.charCodeAt(i) << 16 - i % 2 * 16;
                        return t.create(r, 2 * n)
                    }
                }, n.Utf16LE = {
                    stringify: function(e) {
                        for (var t = e.words, n = e.sigBytes, r = [], o = 0; o < n; o += 2) {
                            var a = i(t[o >>> 2] >>> 16 - o % 4 * 8 & 65535);
                            r.push(String.fromCharCode(a))
                        }
                        return r.join("")
                    },
                    parse: function(e) {
                        for (var n = e.length, r = [], o = 0; o < n; o++) r[o >>> 1] |= i(e.charCodeAt(o) << 16 - o % 2 * 16);
                        return t.create(r, 2 * n)
                    }
                }
            }(), r.enc.Utf16)
        },
        "42a7": function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), n("ac15"), n("8cc1"), n("42a5"), n("f63e"), n("78ac"), n("deb0"), n("5ecb"), n("9d9e"), n("c9cd"), n("12f2"), n("51e5"), n("f1bb"), n("ff25"), n("2441"), n("8e7f"), n("5d90"), n("d813"), n("721d"), n("572bf"), n("b4ed"), n("25f1"), n("1717"), n("2503"), n("b5f7"), n("ad7f"), n("ed6e"), n("c571"), n("0705"), n("314a"), n("ad58"), n("79e8"), n("8b4a"), n("2499"), n("e3e5"), r)
        },
        "43ce": function(e, t, n) {
            "use strict";
            var r, i = n("a07e"),
                o = n.n(i),
                a = n("134e"),
                s = n.n(a),
                c = n("e8d1"),
                u = n.n(c),
                l = n("a9d8"),
                p = n.n(l),
                d = n("e432"),
                h = n("3798"),
                f = n("4a1f"),
                g = n("182d"),
                b = n("9d5d"),
                y = (r = p()(regeneratorRuntime.mark((function e(t) {
                    var n, r, i, o;
                    return regeneratorRuntime.wrap((function(e) {
                        for (;;) switch (e.prev = e.next) {
                            case 0:
                                if (!Object(h.k)(t) || void 0 !== t.__proxy_ref__) {
                                    e.next = 12;
                                    break
                                }
                                for (o in n = {}, r = [], i = [], t) t.hasOwnProperty(o) && (i.push(o), r.push(Promise.resolve(t[o])));
                                return e.next = 7, Promise.all(r);
                            case 7:
                                return e.sent.forEach((function(e, t) {
                                    var r = i[t];
                                    n[r] = w(e)
                                })), e.abrupt("return", n);
                            case 12:
                                return e.next = 14, t;
                            case 14:
                                return t = e.sent, e.abrupt("return", w(t));
                            case 16:
                            case "end":
                                return e.stop()
                        }
                    }), e, this)
                }))), function(e) {
                    return r.apply(this, arguments)
                }),
                v = d.a.getInstance(),
                _ = 0,
                m = Object(g.b)(window.officeType);

            function w(e) {
                return e && e.__proxy_ref__ && (e = e.__proxy_ref__), e
            }

            function O(e) {
                for (var t = [], n = e; n && n !== Object;) t = t.concat(Object.getOwnPropertyNames(n)), n = n.__proto__;
                return Array.from(new Set(t))
            }

            function C(e, t) {
                for (var n = e; n && n !== Object;) {
                    var r = Object.getOwnPropertyDescriptor(n, t);
                    if (r) return r;
                    n = n.__proto__
                }
            }

            function P(e, t, n, r) {
                var i = this,
                    o = ++_,
                    a = [o, n, "get"];
                D.apply(void 0, a);
                var s = k(e, t),
                    c = s.cacheFuture,
                    u = s.cacheFutureValue,
                    l = s.futureProperty,
                    d = s.futureCall,
                    h = s.futureWith,
                    f = s.futureItemCall;
                if (c && u) return u;
                var g = r ? r.then((function(e) {
                        var n = Object.getPrototypeOf(e),
                            r = n["__" + t],
                            o = n["__" + t + "Link"],
                            s = C(e, t).get;
                        if (D.apply(void 0, a.concat([!0])), r || o || !s) {
                            var c = e[t];
                            return "function" == typeof c && (c = c.bind(e)), c
                        }
                        return v.add(p()(regeneratorRuntime.mark((function n() {
                            return regeneratorRuntime.wrap((function(n) {
                                for (;;) switch (n.prev = n.next) {
                                    case 0:
                                        return n.abrupt("return", e[t]);
                                    case 1:
                                    case "end":
                                        return n.stop()
                                }
                            }), n, i)
                        }))))
                    })) : v.add(p()(regeneratorRuntime.mark((function n() {
                        return regeneratorRuntime.wrap((function(n) {
                            for (;;) switch (n.prev = n.next) {
                                case 0:
                                    return D.apply(void 0, a.concat([!0])), n.abrupt("return", e[t]);
                                case 2:
                                case "end":
                                    return n.stop()
                            }
                        }), n, i)
                    }))), n, S("getterError")),
                    b = function() {
                        for (var i = arguments.length, a = Array(i), s = 0; s < i; s++) a[s] = arguments[s];
                        var c = [o, n, "call"];
                        D.apply(void 0, c);
                        var u = S("callError"),
                            l = {},
                            p = E({
                                target: e,
                                prop: t,
                                parent: r,
                                valuePromise: g,
                                args: a,
                                stacksName: n,
                                flag: l,
                                callErrorStack: u,
                                callChainReport: function() {
                                    for (var e = arguments.length, t = Array(e), n = 0; n < e; n++) t[n] = arguments[n];
                                    return D.apply(void 0, [].concat(c, t))
                                }
                            }),
                            b = {};
                        return A(b, p), x(d || f, b, p, n + "()"), h ? b.With = function() {
                            for (var e = arguments.length, t = Array(e), n = 0; n < e; n++) t[n] = arguments[n];
                            l.withArgs = t
                        } : l.withArgs = "", b
                    };
                return A(b, g), x(l, b, g, n), c && (e["__" + t + "CacheValue"] = b, b.__cache = !0), b.__name = n, b
            }

            function E(e) {
                var t = this,
                    n = e.target,
                    r = e.prop,
                    i = e.parent,
                    o = e.valuePromise,
                    a = e.args,
                    s = e.stacksName,
                    c = e.flag,
                    u = e.callErrorStack,
                    l = e.callChainReport;
                return v.add(p()(regeneratorRuntime.mark((function e() {
                    var s, p, d, h, f, g, b, v, _, m, w, O, C;
                    return regeneratorRuntime.wrap((function(e) {
                        for (;;) switch (e.prev = e.next) {
                            case 0:
                                return e.prev = 0, e.next = 3, o;
                            case 3:
                                if (s = e.sent) {
                                    e.next = 6;
                                    break
                                }
                                throw new Error(r + " is not a function");
                            case 6:
                                return e.next = 8, Promise.all(a.map((function(e) {
                                    return y(e)
                                })));
                            case 8:
                                if (p = e.sent, !c.withArgs) {
                                    e.next = 13;
                                    break
                                }
                                return e.next = 12, Promise.all(c.withArgs.map((function(e) {
                                    return y(e)
                                })));
                            case 12:
                                c.withArgs = e.sent;
                            case 13:
                                if (d = n, !i) {
                                    e.next = 18;
                                    break
                                }
                                return e.next = 17, i.then((function(e) {
                                    return e
                                }));
                            case 17:
                                d = e.sent;
                            case 18:
                                if (h = k(d, r, c.withArgs), f = h.futureItemCall, g = h.futureItemRequired, b = h.futureArgsChecker, v = h.withArgsChecker, _ = h.futureWith, m = h.withDeprecated, f && (d = s, s = s.Item), w = d["__" + r + "Context"] || function(e) {
                                        return e
                                    }, O = w(d), "function" == typeof s && (s = s.bind(O)), e.prev = 23, "function" == typeof m && m(), "function" != typeof b) {
                                    e.next = 29;
                                    break
                                }
                                p = b(p, r), e.next = 31;
                                break;
                            case 29:
                                if (!p.length) {
                                    e.next = 31;
                                    break
                                }
                                throw new Error(r + " invalid arguments specs");
                            case 31:
                                if (!g && !d["__" + r + "ArgsRequired"] || Object.keys(p).length) {
                                    e.next = 33;
                                    break
                                }
                                throw new Error("The arguments is marked as required in `" + r + "()`");
                            case 33:
                                if ("function" != typeof v) {
                                    e.next = 37;
                                    break
                                }
                                c.withArgs = v(c.withArgs, "With"), e.next = 39;
                                break;
                            case 37:
                                if (!c.withArgs.length) {
                                    e.next = 39;
                                    break
                                }
                                throw new Error("With invalid arguments specs");
                            case 39:
                                if (!_ || !_.__WithArgsRequired || Object.keys(c.withArgs).length) {
                                    e.next = 41;
                                    break
                                }
                                throw new Error("The arguments is marked as required in `With()`");
                            case 41:
                                e.next = 47;
                                break;
                            case 43:
                                throw e.prev = 43, e.t0 = e.catch(23), e.t0.stack = "Error:" + e.t0.message + "\n" + u, e.t0;
                            case 47:
                                return e.next = 49, s(p, c.withArgs);
                            case 49:
                                return C = e.sent, l(!0), e.abrupt("return", C);
                            case 54:
                                throw e.prev = 54, e.t1 = e.catch(0), l(!0, !0), e.t1;
                            case 58:
                            case "end":
                                return e.stop()
                        }
                    }), e, t, [
                        [0, 54],
                        [23, 43]
                    ])
                }))), s + "()", u, !0)
            }

            function k(e, t, n) {
                var r = e["__" + t + "Link"],
                    i = r || e,
                    o = e["__" + t + "LinkProp"] || t,
                    a = i["__" + o],
                    s = i["__" + o + "Call"],
                    c = a && a.__ItemCall,
                    u = a && a.__ItemArgs,
                    l = a && a.__ItemArgsRequired,
                    p = u || i["__" + o + "Args"],
                    d = i["__" + o + "With"],
                    h = n && d && d.__WithArgs;
                return {
                    future: i,
                    futureProps: o,
                    cacheFuture: i["__" + o + "Cache"],
                    cacheFutureValue: i["__" + o + "CacheValue"],
                    futureProperty: a,
                    futureCall: s,
                    futureWith: d,
                    futureItemCall: c,
                    futureItemRequired: l,
                    futureArgsChecker: p,
                    withArgsChecker: h,
                    withDeprecated: i["__" + o + "Deprecated"]
                }
            }

            function T(e, t, n, r, i, o) {
                var a = this,
                    s = [++_, r, "set"];
                D.apply(void 0, s);
                var c = S("setterError"),
                    l = e["__" + t + "Value"];
                v.add(p()(regeneratorRuntime.mark((function r() {
                    var o, c, p, d, h, f, g;
                    return regeneratorRuntime.wrap((function(r) {
                        for (;;) switch (r.prev = r.next) {
                            case 0:
                                return r.prev = 0, r.next = 3, Promise.all([i || e, n]);
                            case 3:
                                if (o = r.sent, c = u()(o, 2), p = c[0], d = c[1], h = w(d), "function" == typeof l && l(h, t), !(f = C(p, t)) || !f.set) {
                                    r.next = 18;
                                    break
                                }
                                return r.next = 13, f.set.call(p, h);
                            case 13:
                                return g = r.sent, D.apply(void 0, s.concat([!0])), r.abrupt("return", g);
                            case 18:
                                throw new Error(t + " is ReadOnly");
                            case 19:
                                r.next = 25;
                                break;
                            case 21:
                                throw r.prev = 21, r.t0 = r.catch(0), D.apply(void 0, s.concat([!0, !0])), r.t0;
                            case 25:
                            case "end":
                                return r.stop()
                        }
                    }), r, a, [
                        [0, 21]
                    ])
                }))), r, c, !0, !0)
            }

            function x(e, t, n) {
                var r = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : "";
                if (e && "object" === (void 0 === e ? "undefined" : s()(e)) && (e.__proxy || n)) {
                    t = t || {};
                    for (var i = O(e), o = function(o, a) {
                            var s = i[o],
                                c = e["__" + s + "Deprecated"];
                            if (/^[A-Z]/.test(s) && !(s in t)) {
                                var u = r || (e.__name || ""),
                                    l = u + (u ? "." : "") + s,
                                    p = C(e, s);
                                p.get || "function" != typeof p.value || void 0 === e["__" + s + "Cache"] || (e["__" + s + "Cache"] = 1), Object.defineProperty(t, s, {
                                    get: function() {
                                        return "function" == typeof c && c(), P(e, s, l, n)
                                    },
                                    set: function(t) {
                                        "function" == typeof c && c(), T(e, s, t, l, n)
                                    }
                                })
                            }
                        }, a = 0, c = i.length; a < c; a++) o(a, c);
                    return t.__proxy_ref__ = e, t
                }
                return e
            }

            function A(e, t) {
                e.then = function(e, n) {
                    return t.then((function(t) {
                        return e(x(t))
                    }), (function(e) {
                        return n(e)
                    }))
                }, e.done = function() {
                    return t
                }, e.catch = function(e) {
                    return t.catch(e)
                }
            }

            function S(e) {
                return f.isIE ? new Error(e).message : new Error(e).stack.split("\n").slice(2).join("\n")
            }
            var I = [],
                j = [],
                R = void 0;

            function D(e, t, n) {
                var r = arguments.length > 3 && void 0 !== arguments[3] && arguments[3],
                    i = arguments.length > 4 && void 0 !== arguments[4] && arguments[4],
                    o = Date.now();
                r ? setTimeout((function() {
                    var n = I.find((function(n) {
                        return i ? e <= n[0] && n[1].indexOf(t) >= 0 : n[0] === e
                    }));
                    if (n) {
                        var r = Object(h.f)(window.officeType);
                        if (r && r.newReport) {
                            if (!r.sampleRate || Math.random() > r.sampleRate) return;
                            window.collectionKmon && window.collectionKmon({
                                type: "openapi_" + m,
                                value: {
                                    name: "" + n[1].replace(/\(\)/g, ""),
                                    duration: o - n[3],
                                    state: i ? "error" : "success",
                                    operation: n[2]
                                }
                            })
                        } else {
                            var a = "api_" + m + "_" + n[2] + "_" + n[1].replace(/\(\)/g, "_");
                            window.report(b.a.COUNT, a + "_count", 1);
                            var s = i ? b.a.COUNT : b.a.DURATION;
                            window.report(s, a + "_" + (i ? "error" : "duration"), i ? 1 : o - n[3])
                        }
                        I.splice(I.indexOf(n), 1)
                    }
                    i && (I = [])
                }), 50) : (j.push([e, t, n, o]), clearTimeout(R), R = setTimeout((function() {
                    for (var e = null; j.length;) {
                        var t = j.pop();
                        (!e || e[1].indexOf(t[1]) < 0) && I.unshift(t), e = t
                    }
                })))
            }

            function L(e) {
                for (var t = {
                        objId: 0
                    }, n = {}, r = [], i = [
                        [0, e]
                    ], o = void 0, a = {}, s = function() {
                        var e = i.shift(),
                            s = u()(e, 2),
                            c = s[0],
                            l = s[1],
                            p = O(l),
                            d = [];
                        p.forEach((function(e) {
                            return function(e, t, n, r, i, o, a) {
                                if (/^[A-Z]/.test(n) && ["Sub", "On"].indexOf(n) < 0) {
                                    var s = {
                                            prop: n
                                        },
                                        c = r["__" + n + "Link"] || r,
                                        l = r["__" + n + "LinkProp"] || n,
                                        p = c["__" + l],
                                        d = c["__" + l + "Call"] || p && p.__ItemCall,
                                        h = r["__" + n + "Cache"] || c["__" + l + "Cache"];
                                    if (p) {
                                        var f = i.find((function(e) {
                                            var t = u()(e, 2);
                                            t[0];
                                            return t[1] === p
                                        }));
                                        f ? s.getter = f[0] : (++o.objId, a[o.objId] = {
                                            name: p.__name
                                        }, s.getter = o.objId, i.push([o.objId, p]), t.push([o.objId, p])), h && (s.cache = h)
                                    }
                                    if (d) {
                                        var g = i.find((function(e) {
                                            var t = u()(e, 2);
                                            t[0];
                                            return t[1] === d
                                        }));
                                        g ? s.caller = g[0] : (++o.objId, a[o.objId] = {
                                            name: d.__name
                                        }, s.caller = o.objId, i.push([o.objId, d]), t.push([o.objId, d]))
                                    }
                                    r["__" + n + "Args"] ? s.f = 1 : s.f = 0, e.push(s)
                                }
                            }(d, i, e, l, r, t, a)
                        })), o ? n[c] = d : o = d
                    }; i.length;) s();
                return [o, n, a]
            }
            t.a = function(e, t, n, r, i, a, s) {
                var c = n.getInstance(),
                    u = L(c);
                c = x(c);
                var l, p = void 0;
                "commonApi" === t ? p = {
                    CommonApi: c
                } : (l = {}, o()(l, t, (function() {
                    return c
                })), o()(l, "Application", c), p = l);
                return Object.assign(e, p), c.Enum = r, c.Events = i, [{
                    Props: u,
                    Events: i,
                    Enum: r
                }, function(e) {
                    return a.getInstance().eventHandle = e
                }, function(e) {
                    return a.getInstance().registerEvent(e)
                }, function(e) {
                    return a.getInstance().removeEvent(e)
                }]
            }
        },
        "46f04": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return r
            })), n.d(t, "b", (function() {
                return p
            }));
            var r, i = n("ef68"),
                o = n("6fcf"),
                a = n("60e5"),
                s = n("17ae");
            ! function(e) {
                e[e.panel = 0] = "panel", e[e.word = 1] = "word"
            }(r || (r = {}));
            var c, u = o.a.TranslateSide,
                l = function() {
                    return Object(i.__awaiter)(void 0, void 0, void 0, (function() {
                        return Object(i.__generator)(this, (function(e) {
                            switch (e.label) {
                                case 0:
                                    return c ? [2, c] : [4, Object(a.a)(u)];
                                case 1:
                                    return [2, c = e.sent()]
                            }
                        }))
                    }))
                },
                p = function(e, t) {
                    return Object(i.__awaiter)(void 0, void 0, void 0, (function() {
                        var n, r, o;
                        return Object(i.__generator)(this, (function(a) {
                            switch (a.label) {
                                case 0:
                                    return [4, l()];
                                case 1:
                                    if (!(n = a.sent())) throw new Error("not found ".concat(u, " plugin"));
                                    return s.d.annoSelectionChangeListener, r = Object(i.__rest)(s.d, ["annoSelectionChangeListener"]), o = Object(i.__assign)({
                                        dw: e,
                                        router: t
                                    }, r), n.open(o), [2, !0]
                            }
                        }))
                    }))
                }
        },
        "47b2": function(e, t, n) {
            "use strict";
            var r = n("ef68"),
                i = n("4e76"),
                o = n("5822"),
                a = n("6924"),
                s = n("1254");
            var c = function() {
                function e() {}
                return e.initHitPageFunc = function(t) {
                    e.g_funHitPage = t
                }, e.hitShapes = function(t, n, s, c, u, l, p) {
                    var d, h = s.outer_rect,
                        f = {
                            x: n.x - h.left,
                            y: n.y - h.top
                        },
                        g = s.layers;
                    p ? d = g.getBottomShapeCards() : (d = g.getTopShapeCards(), g && g.childLayers && g.childLayers.forEach((function(e) {
                        var t = e.getTopShapeCards();
                        t.length && (d = Object(r.__spreadArray)(Object(r.__spreadArray)([], t, !0), d, !0))
                    })));
                    for (var b = window.APP.drawingTools, y = u.justText, v = d.length - 1; v >= 0; --v) {
                        var _ = d[v],
                            m = _.id,
                            w = _.coor_pos2view,
                            O = _.innerBoundary,
                            C = _.layoutRect,
                            P = _.rect,
                            E = O ? i.a.initByOriginAndSize({
                                x: _.rect.left + O.left,
                                y: _.rect.top + O.top
                            }, {
                                width: O.width,
                                height: O.height
                            }) : i.a.initByRawRect(P);
                        if (w && (P = i.a.getRectByRectAndOffset(P, w), E = i.a.getRectByRectAndOffset(E, w), C = i.a.getRectByRectAndOffset(C, w)), _.isRotateText && _.hasEnterTextbox() && 0 !== _.rotation && Object(a.b)(-_.rotation, E), f.x >= E.left - 5 && f.x <= E.right + 5 && f.y >= E.top - 5 && f.y <= E.bottom + 5) {
                            var k = f.x - P.left,
                                T = f.y - P.top;
                            if (!_.isGroup) {
                                if (e.hitTextbox(t, _, k, T, c, u)) return !0;
                                if (y) continue;
                                var x = _.isRotateText && _.hasEnterTextbox() ? 0 : _.rotation;
                                if (_.isPresetDrawing) {
                                    if (0 !== x || _.horizontalFlipped || _.verticalFlipped) {
                                        var A = b.createQMatrix();
                                        A.translate(P.width / 2, P.height / 2), (_.horizontalFlipped || _.verticalFlipped) && A.scale(_.horizontalFlipped ? -1 : 1, _.verticalFlipped ? -1 : 1), A.rotate(-x), A.translate(-P.width / 2, -P.height / 2);
                                        var S = A.map_point(new window.Point(f.x - P.left, f.y - P.top));
                                        k = S.x(), T = S.y()
                                    }
                                    if (!b.hitTest(_.drawingLayout, new window.Point(k, T), 5)) continue
                                } else if (0 !== x && !Object(a.a)(f, w ? i.a.getRectByRectAndOffset(_.rect, w) : _.rect, x)) continue;
                                var I = i.a.getRectByRectAndOffset(C, {
                                        x: h.left,
                                        y: h.top
                                    }),
                                    j = _.begin;
                                return c.shapeInfo = {
                                    isHitOnShape: !0,
                                    gcp: j,
                                    id: m,
                                    rect: I,
                                    shape: _,
                                    isEmbedding: !1,
                                    isInk: _.isInk
                                }, c.isWebshape = _ && _.isWebshape, c.webExtension = _ && _.webExtension, c.type = o.a.SHAPE, !0
                            }
                            if (e.hitGroupShape(t, _, k, T, h, c, u)) return !0
                        }
                    }
                    return !1
                }, e.hitGroupShape = function(t, n, r, s, c, u, l) {
                    for (var p, d = function e(t, n) {
                            return void 0 === n && (n = []), t.isCanvasShape && n.push(t), t.childShapes && t.childShapes.forEach((function(t) {
                                t.isGroup ? e(t, n) : n.push(t)
                            })), n
                        }(n), h = window.APP.drawingTools, f = l.justText, g = d.length - 1; g >= 0; --g) {
                        var b = d[g],
                            y = b.innerBoundary,
                            v = b.visualTransform2D,
                            _ = void 0 === v ? {
                                rotation: 0,
                                horizontalFlipped: !1,
                                verticalFlipped: !1
                            } : v,
                            m = b.drawingLayout.layoutRect,
                            w = b.rect2TopShape;
                        if (!w && b.isTopShape) {
                            var O = b.rect;
                            w = {
                                top: 0,
                                left: 0,
                                width: O.width,
                                height: O.height
                            }
                        }
                        if (e.hitTextbox(t, b, r - w.left, s - w.top, u, l)) return !0;
                        if (!f) {
                            var C = y ? {
                                    x: w.left + y.left,
                                    y: w.top + y.top,
                                    width: y.width,
                                    height: y.height
                                } : m,
                                P = b.isRotateText && b.hasEnterTextbox() ? 0 : _.rotation;
                            if (b.isPresetDrawing && !b.isCanvasShape) {
                                if (r >= C.x && r < C.x + C.width && s >= C.y && s <= C.y + C.height)
                                    if (P || _.horizontalFlipped || _.verticalFlipped) {
                                        var E = h.createQMatrix();
                                        E.translate(w.width / 2, w.height / 2), (_.horizontalFlipped || _.verticalFlipped) && E.scale(_.horizontalFlipped ? -1 : 1, _.verticalFlipped ? -1 : 1), E.rotate(-P), E.translate(-w.width / 2, -w.height / 2);
                                        var k = E.map_point(new window.Point(r - w.left, s - w.top));
                                        if (h.hitTest(b.drawingLayout, new window.Point(k.x(), k.y()), 5)) {
                                            p = b;
                                            break
                                        }
                                    } else if (h.hitTest(b.drawingLayout, new window.Point(r - w.left, s - w.top), 5)) {
                                    p = b;
                                    break
                                }
                            } else if (Object(a.a)({
                                    x: r,
                                    y: s
                                }, {
                                    left: w.left,
                                    top: w.top,
                                    width: w.width,
                                    height: w.height
                                }, P)) {
                                p = b;
                                break
                            }
                        }
                    }
                    if (!p) return !1;
                    var T = window.APP.data.selection.selShapes || [],
                        x = [];
                    T.forEach((function(e) {
                        e.isChildShape && x.push(e.topShape)
                    }));
                    var A = n.layoutRect;
                    if (T.includes(n) || x.includes(n)) {
                        var S = i.a.getRectByRectAndOffset(A, {
                            x: c.left,
                            y: c.top
                        });
                        m = p.drawingLayout.layoutRect;
                        S.offset(m.x, m.y), S.updateBySize(m.width, m.height);
                        var I = p.shapeIdxPath,
                            j = p.shape_tree_type;
                        return u.shapeInfo = {
                            id: p.id,
                            isHitOnShape: !0,
                            gcp: n.begin,
                            shapeIdxPath: I,
                            shapeTreeType: j,
                            rect: S,
                            shape: p,
                            isEmbedding: !1,
                            isInk: p.isInk
                        }, u.isWebshape = p && p.isWebshape, u.webExtension = p && p.webExtension, u.type = o.a.SHAPE, !0
                    }
                    var R = i.a.getRectByRectAndOffset(A, {
                            x: c.left,
                            y: c.top
                        }),
                        D = n.begin;
                    return u.shapeInfo = {
                        isHitOnShape: !0,
                        gcp: D,
                        id: n.id,
                        rect: R,
                        shape: n,
                        isEmbedding: !1,
                        isInk: n.isInk
                    }, u.isWebshape = n && n.isWebshape, u.webExtension = n && n.webExtension, u.type = o.a.SHAPE, !0
                }, e.hitTextbox = function(t, n, r, i, s, c) {
                    var u = n.textbox_page;
                    if (!u || !u.lines.length) return !1;
                    var l = n.visualRotation,
                        p = n.isRotateText && !n.hasEnterTextbox() ? l : 0;
                    if (Object(a.a)({
                            x: r,
                            y: i
                        }, n.getTextBoxRect(), p)) {
                        var d = e.exitToLayoutPage(c),
                            h = e.enterTextboxContext(n, c);
                        return e.g_funHitPage(t, {
                            x: r,
                            y: i
                        }, u, s, c), e.exitTextboxContext(h, c), e.enterContextNodes(c, d), s.shapeInfo && s.shapeInfo.isHitOnShape ? !0 : (s.type = o.a.TEXTBOX_PAGE, s.zorder = n.topShape.anchor.zorder, s.isInTextbox = !0, s.shapeIdxPathOfTextbox = n.shapeIdxPath, s.shapeTreeTypeOfTextbox = n.shape_tree_type, s.textbox = n, !0)
                    }
                    return !1
                }, e.exitToLayoutPage = function(e) {
                    for (var t, n = [];
                        (t = e.getLastNode()) && t.layoutType !== s.c.LayoutPage;) n.push(t), e.exit();
                    return n.reverse()
                }, e.enterContextNodes = function(e, t) {
                    t.forEach((function(t) {
                        e.enter(t)
                    }))
                }, e.enterTextboxContext = function(t, n) {
                    for (var r = e.getParentNodePath(t), i = 0; i < r.length; ++i) n.enter(r[i]);
                    return n.enter(t), r
                }, e.exitTextboxContext = function(e, t) {
                    for (var n = 0; n < e.length; ++n) t.exit();
                    t.exit()
                }, e.getParentNodePath = function(e) {
                    for (var t = e.outer, n = e, r = []; n.layoutType !== s.c.LayoutPage && (n = n.upper ? n.upper : n.isEmbedShape ? t.parent : n.parent).layoutType !== s.c.LayoutPage;) r.push(n);
                    return r.reverse()
                }, e.hitEmbed = function(t, n, r) {
                    var s = n.glyphGroupInfo,
                        c = n.shapeForMath,
                        u = n.offsetOfGlyphGroupInfo,
                        l = n.line,
                        p = s.shape || c,
                        d = p.id,
                        h = p.viewRect,
                        f = p.anchor,
                        g = p.innerBoundary,
                        b = p.isSeparatorLine,
                        y = r.hitPos2View,
                        v = r.justText,
                        _ = p.viewPage.outer_rect,
                        m = {
                            x: y.x - _.left,
                            y: y.y - _.top
                        },
                        w = l.parent.textflow || l.parent.parent.textflow,
                        O = w && w.isTransposeCoor ? 5 : 0,
                        C = w && w.isTransposeCoor ? 0 : 5,
                        P = g ? i.a.initByOriginAndSize({
                            x: h.left + g.left,
                            y: h.top + g.top
                        }, {
                            width: g.width,
                            height: g.height
                        }) : i.a.initByRawRect(h);
                    if (b && (P.offset(-8, -10), P.addSize({
                            width: 16,
                            height: 20
                        })), m.x >= P.left - O && m.x <= P.right + O && m.y >= P.top - C && m.y <= P.bottom + C) {
                        var E = m.x - h.left,
                            k = m.y - h.top;
                        if (e.hitGroupShape(t, p, E, k, _, n, r)) return !0;
                        if (e.hitTextbox(t, p, E, k, n, r)) return !0;
                        if (v) return !1;
                        var T = p.isRotateText && p.hasEnterTextbox() ? 0 : p.rotation,
                            x = window.APP.drawingTools;
                        if (!p.isPresetDrawing || b || p.isCanvasShape || p.isGroup) {
                            if (0 !== T && !Object(a.a)(m, h, T)) return !1
                        } else {
                            if (0 !== T || p.horizontalFlipped || p.verticalFlipped) {
                                var A = x.createQMatrix();
                                A.translate(h.width / 2, h.height / 2), (p.horizontalFlipped || p.verticalFlipped) && A.scale(p.horizontalFlipped ? -1 : 1, p.verticalFlipped ? -1 : 1), A.rotate(-T), A.translate(-h.width / 2, -h.height / 2);
                                var S = A.map_point(new window.Point(E, k));
                                E = S.x(), k = S.y()
                            }
                            if (!x.hitTest(p.drawingLayout, new window.Point(E, k), 5)) return !1
                        }
                        var I = i.a.getRectByRectAndOffset(h, {
                                x: _.left,
                                y: _.top
                            }),
                            j = s.beginOffset + n.line.range.pos + (u || 0),
                            R = p.shapeIdxPath,
                            D = p.shape_tree_type;
                        return n.shapeInfo = {
                            isHitOnShape: !0,
                            gcp: j,
                            id: d,
                            rect: I,
                            shape: p,
                            shapeIdxPath: R,
                            shapeTreeType: D,
                            isEmbedding: !0,
                            shapeData: f.shapeData
                        }, n.isWebshape = p && p.isWebshape, n.webExtension = p && p.webExtension, n.type = o.a.SHAPE, n.posY = I.top, !0
                    }
                    return !1
                }, e
            }();
            t.a = c
        },
        "47fb": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return o
            }));
            var r = n("e02b"),
                i = n.n(r),
                o = function(e) {
                    var t = i.a.getAiBrands().name;
                    return e.replace("{aiBrandName}", t)
                }
        },
        "4d5b": function(e, t, n) {
            "use strict";
            n.d(t, "e", (function() {
                return d
            })), n.d(t, "a", (function() {
                return y
            })), n.d(t, "b", (function() {
                return v
            })), n.d(t, "d", (function() {
                return _
            })), n.d(t, "c", (function() {
                return m
            }));
            var r, i = n("ef68"),
                o = n("c86e"),
                a = n("5372"),
                s = n("5efb"),
                c = n("e7c8"),
                u = n("66ed"),
                l = ((r = {})[u.h.COMMON] = {
                    presets: [{
                        name: _i18n("", "explain", "18lics"),
                        field: u.e.EXPLAIN,
                        type: u.s.READ_UTIL,
                        children: [],
                        id: null,
                        attrs: {
                            feature: u.e.EXPLAIN
                        },
                        _parent: null,
                        isRoot: !0
                    }, {
                        name: _i18n("", "translate", "lqdzu"),
                        field: u.e.TRANSLATE,
                        type: u.s.READ_UTIL,
                        preferences: _i18n("", "Automatic Identification", "9z0fgr"),
                        attrs: {
                            feature: u.e.TRANSLATE
                        },
                        _parent: null,
                        isRoot: !0,
                        children: [{
                            name: _i18n("", "Automatic Identification", "9z0fgr"),
                            field: "auto",
                            children: [],
                            _parent: null
                        }, {
                            name: _i18n("", "English to Chinese", "6rsx5j"),
                            field: "zh",
                            children: [],
                            _parent: null
                        }, {
                            name: _i18n("", "Chinese to English", "6rsx79"),
                            field: "en",
                            children: [],
                            _parent: null
                        }]
                    }, {
                        name: _i18n("", "Summarize", "4rn385"),
                        field: u.e.SUMMARIZE,
                        type: u.s.READ_UTIL,
                        children: [],
                        attrs: {
                            feature: u.e.SUMMARIZE
                        },
                        _parent: null,
                        isRoot: !0
                    }]
                }, r);
            ! function e(t, n) {
                t.forEach((function(t) {
                    n && (t._parent = n), t.children && e(t.children, t)
                }))
            }(l[u.h.COMMON].presets, null);
            var p = n("ad6f");

            function d(e) {
                return Object(i.__awaiter)(this, void 0, void 0, (function() {
                    var t, n, r, o;
                    return Object(i.__generator)(this, (function(i) {
                        switch (i.label) {
                            case 0:
                                return [4, window.__WPSENV__.reduxDispatch(e)];
                            case 1:
                                return (t = i.sent().response) && t.body ? (n = t.body, r = n.result, o = n.data, void 0 !== r ? "ok" === String(r).toLocaleLowerCase() ? [2, o] : [2, Promise.reject(new Error("AI API Server Error"))] : [2, n]) : [2, Promise.reject(new Error("AI API Network Error"))]
                        }
                    }))
                }))
            }
            var h = Object(c.b)((function() {
                    return Object(i.__awaiter)(void 0, void 0, void 0, (function() {
                        return Object(i.__generator)(this, (function(e) {
                            return [2, d(Object(o.c)("chat_list"))]
                        }))
                    }))
                })),
                f = {
                    current: null
                },
                g = Object(c.b)((function() {
                    return h().then((function(e) {
                        var t = e.list;
                        return Object(s.u)(t)
                    })).then((function(e) {
                        return Object(s.v)(e, (function(e, t) {
                            e._parent = t, e._isPrompt = !0
                        })), f.current = e, e
                    }))
                }));
            Object(c.b)((function() {
                return Object(i.__awaiter)(void 0, void 0, void 0, (function() {
                    var e, t;
                    return Object(i.__generator)(this, (function(n) {
                        switch (n.label) {
                            case 0:
                                return [4, g()];
                            case 1:
                                return e = n.sent(), t = {}, Object(s.v)(e, (function(e) {
                                    var n, r = null === (n = e.attrs) || void 0 === n ? void 0 : n.feature;
                                    r && (t[r] = e)
                                })), [2, t]
                        }
                    }))
                }))
            }));
            var b = Object(c.b)((function() {
                    for (var e = [], t = 0; t < arguments.length; t++) e[t] = arguments[t];
                    return Object(i.__awaiter)(void 0, Object(i.__spreadArray)([], e, !0), void 0, (function(e) {
                        var t, n;
                        return void 0 === e && (e = "main_page"), Object(i.__generator)(this, (function(r) {
                            switch (r.label) {
                                case 0:
                                    return [4, d(Object(o.c)(e))];
                                case 1:
                                    return t = r.sent(), n = Object(s.u)(t.list), Object(s.v)(n, (function(e, t) {
                                        e._parent = t, e._isPrompt = !0
                                    })), [2, n]
                            }
                        }))
                    }))
                })),
                y = (Object(c.b)((function() {
                    return Object(i.__awaiter)(void 0, void 0, void 0, (function() {
                        var e;
                        return Object(i.__generator)(this, (function(t) {
                            switch (t.label) {
                                case 0:
                                    return e = s.e, [4, b()];
                                case 1:
                                    return [2, e.apply(void 0, [t.sent()])]
                            }
                        }))
                    }))
                })), Object(c.c)((function() {
                    for (var e = [], t = 0; t < arguments.length; t++) e[t] = arguments[t];
                    return Object(i.__awaiter)(void 0, Object(i.__spreadArray)([], e, !0), Promise, (function(e, t) {
                        return void 0 === e && (e = u.h.COMMON), Object(i.__generator)(this, (function(t) {
                            return [2, new Promise((function(t) {
                                var n;
                                t((null === (n = l[e]) || void 0 === n ? void 0 : n.presets) || [])
                            }))]
                        }))
                    }))
                })), function(e) {
                    return e ? e.map((function(e) {
                        var t = e.base_info;
                        return Object(i.__assign)(Object(i.__assign)({}, e), {
                            name: e.name || (null == t ? void 0 : t.name),
                            _locateId: e._locateId || e.instruction_id
                        })
                    })) : e
                }),
                v = Object(c.a)((function() {
                    return (0, a.a.exec)((0, a.a.list)({
                        limit: 200,
                        custom_type: "collect",
                        detail_info: {
                            composition_info: !0
                        },
                        order_type: -1,
                        order_by: "collect_created_at"
                    })).then((function(e) {
                        var t = e.data.list,
                            n = y(void 0 === t ? [] : t);
                        return s.a.collectList = n, n
                    }))
                }), "getCollects"),
                _ = Object(c.b)((function() {
                    return (0, a.a.exec)((0, a.a.list)({
                        limit: 500,
                        author_type: "system",
                        detail_info: {
                            composition_info: !0
                        },
                        order_type: -1
                    })).then((function(e) {
                        var t = e.data.list,
                            n = y(void 0 === t ? [] : t);
                        return s.a.systemList = n, n
                    }))
                })),
                m = (Object(c.a)((function() {
                    return Object(i.__awaiter)(void 0, void 0, void 0, (function() {
                        var e, t, n, r, o, c;
                        return Object(i.__generator)(this, (function(i) {
                            switch (i.label) {
                                case 0:
                                    return e = a.a.exec, t = a.a.managerList, [4, e(t({
                                        manager_type: "preset"
                                    }))];
                                case 1:
                                    return n = i.sent().data, r = n.manager_list || [], s.a.managerList = r, o = r.find((function(e) {
                                        return "preset" === e.type
                                    })), c = o ? o.list : null, s.a.presetList = c || s.a.presetList, [2, r]
                            }
                        }))
                    }))
                }), "getManagerPresetList"), Object(c.a)((function() {
                    return Object(i.__awaiter)(void 0, void 0, void 0, (function() {
                        var e, t, n, r, o, c, u;
                        return Object(i.__generator)(this, (function(i) {
                            switch (i.label) {
                                case 0:
                                    return e = a.a.exec, t = a.a.managerList, [4, e(t({
                                        manager_type: "conpreset"
                                    }))];
                                case 1:
                                    return n = i.sent().data, r = n.manager_list || [], o = null === (u = null === (c = r.find((function(e) {
                                        return "conpreset" === e.type
                                    }))) || void 0 === c ? void 0 : c.list) || void 0 === u ? void 0 : u.find((function(e) {
                                        return e.condition_key === p.a.USER_MANAGER_LIST
                                    })), s.a.commonPresetItem = o || s.a.commonPresetItem, [2, o]
                            }
                        }))
                    }))
                }), "getManagerCommonPresetItem"))
        },
        "4fdf": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return Ao
            }));
            var r, i, o, a, s, c, u, l, p, d, h, f, g, b, y, v, _, m, w, O, C, P, E, k = n("10b1"),
                T = n.n(k),
                x = n("a9d8"),
                A = n.n(x),
                S = n("6b8d"),
                I = n.n(S),
                j = n("6633"),
                R = n.n(j),
                D = n("7eda"),
                L = n.n(D),
                N = n("5689"),
                H = n.n(N),
                M = n("e1d3"),
                F = n("e432"),
                B = n("3487"),
                W = n("9c66"),
                z = n("4a1f"),
                U = n("d797"),
                G = Object(B.e)("UserAgent")(r = function(e) {
                    function t() {
                        return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                    }
                    return H()(t, e), R()(t, [{
                        key: "IsWeixinMiniProgram",
                        get: function() {
                            return z.isInWxMiniProgram
                        }
                    }, {
                        key: "IsMobile",
                        get: function() {
                            return z.isMobile
                        }
                    }, {
                        key: "IsPad",
                        get: function() {
                            return z.isPad
                        }
                    }]), t
                }(U.a)) || r,
                V = n("028c"),
                q = n("182d"),
                X = n("e8d1"),
                K = n.n(X),
                Y = n("a07e"),
                J = n.n(Y),
                Z = n("1ec6"),
                Q = n.n(Z),
                $ = n("9e27"),
                ee = n("65c2"),
                te = n("57e1");

            function ne(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var re, ie = te.a.MsoControlType,
                oe = (i = {}, J()(i, ie.msoControlButton, ee.a.button), J()(i, ie.msoControlPopup, ee.a.dropdown), i),
                ae = ["Enabled", "Visible", "Selected"],
                se = {},
                ce = (o = Object(B.a)(), a = Object(B.a)(), s = Object(B.k)(W.b.oneOfType([W.b.func.isRequired, W.b.oneOf([null]).isRequired])), c = Object(B.k)(W.b.shape({
                    icon: W.b.oneOfType([W.b.string, W.b.elementType]),
                    title: W.b.string.isRequired,
                    custom: W.b.string,
                    titleTip: W.b.shape({
                        text: W.b.string,
                        type: W.b.string
                    }),
                    menuList: W.b.arrayOf(W.b.shape({
                        key: W.b.string.isRequired,
                        icon: W.b.oneOfType([W.b.string, W.b.elementType]),
                        text: W.b.string.isRequired,
                        onClick: W.b.func
                    })),
                    moreList: W.b.arrayOf(W.b.shape({
                        key: W.b.string.isRequired,
                        icon: W.b.oneOfType([W.b.string, W.b.elementType]),
                        text: W.b.string.isRequired,
                        onClick: W.b.func,
                        custom: W.b.string,
                        onCustomClick: W.b.func
                    })),
                    onClose: W.b.func,
                    onCustomClick: W.b.func,
                    onMoreVisibleChange: W.b.func
                }).isRequired), u = Object(B.k)(W.b.string.isRequired), l = Object(B.k)(W.b.bool.isRequired), p = Object(B.k)(W.b.bool.isRequired), d = Object(B.k)(W.b.bool.isRequired), h = Object(B.k)(W.b.string.isRequired), f = Object(B.k)(W.b.string.isRequired), g = Object(B.k)(W.b.bool.isRequired), b = Object(B.k)(W.b.object.isRequired), y = Object(B.k)(W.b.bool.isRequired), v = Object(B.k)(W.b.oneOfType([W.b.func.isRequired, W.b.oneOf([null]).isRequired])), _ = Object(B.k)(W.b.oneOfType([W.b.func.isRequired, W.b.oneOf([null]).isRequired])), m = Object(B.a)({
                    ShowThumbtack: W.b.bool,
                    From: W.b.object
                }), w = Object(B.a)({
                    Properties: W.b.setter().isRequired
                }), P = C = function(e) {
                    function t(e, n) {
                        I()(this, t);
                        var r = L()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this));
                        if (E.call(r), r._commandBar = e, r._id = n ? "KSOCustomControl_" + ++t.id : e._id, r.addType = n, n) {
                            r._parentId = e._id;
                            var i = se[e._id];
                            i && (i.dynamicRender = !0, i[r._id] = {}, i[r._id].type = n, i[r._id].commandBar = e)
                        } else se[r._id] || (se[r._id] = {}, $.b.on("mount." + r._id, r._handleProps), $.b.on("unmount." + r._id, r._unmount));
                        return r._properties = null, r._type = n, r._mountParent = !1, r.map = {
                            Caption: "caption",
                            Picture: "icon",
                            TooltipText: "tooltip",
                            Enabled: "__enable",
                            Visible: "__visible",
                            OnAction: "action",
                            OnClose: "onClose",
                            OnShow: "onShow",
                            OnCancel: "onCancel",
                            OnConfirm: "onConfirm",
                            MaskClosable: "maskClosable",
                            ConfirmText: "confirmText",
                            CancelText: "cancelText",
                            ShowFooter: "showFooter",
                            ClassName: "classname",
                            Divider: "divider",
                            Container: "Container",
                            Selected: "selected",
                            EnableInKSheetDB: "enableInKSheetDB",
                            EnableInEtAppSheet: "enableInEtAppSheet",
                            EnableInDBDashboard: "enableInDBDashboard",
                            EnableInEtFlexPaper: "enableInEtFlexPaper",
                            EnableInWorkbenchSheet: "enableInWorkbenchSheet",
                            Selectable: "selectable",
                            TaskType: "taskPaneType",
                            TaskPaneWidth: "taskPaneWidth",
                            WidthDraggable: "widthDraggable",
                            JxmAutoHidden: "jxmAutoHidden",
                            TaskPaneMinWidth: "taskPaneMinWidth",
                            TaskPaneMaxWidth: "taskPaneMaxWidth",
                            IsPurePane: "isPurePane",
                            CommonHeader: "commonHeader",
                            Position: "position",
                            Loading: "loading",
                            IsNonModal: "isNonModal",
                            Width: "width",
                            Height: "height",
                            Type: "type",
                            CustomParams: "customParams",
                            DefaultHeight: "defaultHeight",
                            OnChangeTaskWidth: "onChangeTaskWidth",
                            ResizeWithMask: "resizeWithMask",
                            BeforeClose: "beforeClose",
                            Cell: "cell",
                            PlacementType: "placementType",
                            IsMountedBody: "isMountedBody",
                            Distance: "distance"
                        }, n && r._commandBar && r._commandBar._control && r._with({
                            Caption: ""
                        }), r
                    }
                    var n, r, i, o, a, s, c, u, l;
                    return H()(t, e), R()(t, [{
                        key: "Execute",
                        value: (l = A()(regeneratorRuntime.mark((function e() {
                            var t, n;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.next = 2, this.mount();
                                    case 2:
                                        t = e.sent, (n = t.component).__execute && n.__execute();
                                    case 5:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function() {
                            return l.apply(this, arguments)
                        })
                    }, {
                        key: "Delete",
                        value: function() {
                            return this._parentId && se[this._parentId] && se[this._parentId][this._id] && (delete se[this._parentId][this._id], 0 === this._getChildIds(se[this._parentId]).length && delete se[this._parentId]), $.b.off("mount." + this._id, this._handleProps), $.b.off("unmount." + this._id, this._unmount), this._commandBar._control.remove(this._id)
                        }
                    }, {
                        key: "equalTo",
                        value: function(e) {
                            return e._id === this._id
                        }
                    }, {
                        key: "getProps",
                        value: (u = A()(regeneratorRuntime.mark((function e(t) {
                            var n;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.next = 2, this._getComponent();
                                    case 2:
                                        return (n = e.sent) && ("__enable" === t && "enable" in n && (t = "enable"), "__visible" === t && "visible" in n && (t = "visible")), e.abrupt("return", n ? n[t] : null);
                                    case 5:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return u.apply(this, arguments)
                        })
                    }, {
                        key: "SetFocus",
                        value: (c = A()(regeneratorRuntime.mark((function e(t) {
                            var n, r, i, o, a = t.ShowThumbtack,
                                s = t.From;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.next = 2, Promise.all([this.locationMount(), this._getComponent()]);
                                    case 2:
                                        if (n = e.sent, r = K()(n, 2), i = r[0].component, o = r[1], !s || !s.ReactComponent) {
                                            e.next = 10;
                                            break
                                        }
                                        return e.next = 9, s.ReactComponent;
                                    case 9:
                                        s = e.sent;
                                    case 10:
                                        return e.abrupt("return", i.location(o, s, a));
                                    case 11:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return c.apply(this, arguments)
                        })
                    }, {
                        key: "With",
                        value: function(e) {
                            var t = e.Properties;
                            return this._with(t)
                        }
                    }, {
                        key: "commandBarMode",
                        value: (s = A()(regeneratorRuntime.mark((function e(t) {
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.next = 2, this._getComponent();
                                    case 2:
                                        e.sent.commandBarMode(t);
                                    case 4:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return s.apply(this, arguments)
                        })
                    }, {
                        key: "add",
                        value: (a = A()(regeneratorRuntime.mark((function e(t) {
                            var n, r, i, o, a, s, c, u, l, p, d, h, f, g, b, y = this,
                                v = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {
                                    reRender: !1
                                };
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (n = v.reRender, r = v.id, !Object.keys(t._properties).length || t._mountParent) {
                                            e.next = 38;
                                            break
                                        }
                                        return n || (t._mountParent = !0), e.next = 5, t._commandBar.mount();
                                    case 5:
                                        if (i = e.sent, "function" != typeof(o = i.component).add) {
                                            e.next = 37;
                                            break
                                        }
                                        a = {
                                            id: r || t._id,
                                            controlType: oe[t._type]
                                        }, s = t._properties, c = s.OnAction, u = s.OnClose, l = s.OnShow, p = s.BeforeClose, d = [], e.t0 = regeneratorRuntime.keys(s);
                                    case 16:
                                        if ((e.t1 = e.t0()).done) {
                                            e.next = 25;
                                            break
                                        }
                                        if (h = e.t1.value, !ae.includes(h)) {
                                            e.next = 21;
                                            break
                                        }
                                        return d.push(h), e.abrupt("continue", 16);
                                    case 21:
                                        (f = this.map[h]) && (a[f] = s[h]), e.next = 16;
                                        break;
                                    case 25:
                                        return e.next = 27, o.add(a);
                                    case 27:
                                        if (g = t._component = e.sent) {
                                            e.next = 30;
                                            break
                                        }
                                        return e.abrupt("return");
                                    case 30:
                                        n || (t._mountPromise = Promise.resolve({
                                            component: t._component
                                        }), t._parentId && $.b.emit("mount." + t._id, {
                                            component: t._component
                                        })), d.forEach((function(e) {
                                            var t = y.map[e];
                                            "Enabled" === e && void 0 === g.__enable && (t = "enable"), "Visible" === e && void 0 === g.__visible && (t = "visible"), g[t] = s[e]
                                        })), c && (g.action = c), u && (g.onClose = u), l && (g.onShow = l, l()), p && (g.beforeClose = p), t._properties = null;
                                    case 37:
                                        se[this._id] && t._component.props && se[this._id][t._component.props.id] && (se[this._id][t._component.props.id].ReactComponent = t._component, b = se[this._id][t._component.props.id].commandBar, this._setPanelItems(t._component, b));
                                    case 38:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return a.apply(this, arguments)
                        })
                    }, {
                        key: "_setPanelItems",
                        value: function(e, t) {
                            if (e && t)
                                for (var n = t._controls._controlItems, r = e.props.id, i = 0; i < n.length; i++) {
                                    var o = n[i];
                                    o._id === r && ie.msoControlPopup === o._type && (e.panelItems = Object.values(o.panelItemsMap))
                                }
                        }
                    }, {
                        key: "remove",
                        value: (o = A()(regeneratorRuntime.mark((function e(t) {
                            var n;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.next = 2, this._getComponent();
                                    case 2:
                                        return n = e.sent, e.abrupt("return", n && n.remove && n.remove(t));
                                    case 4:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return o.apply(this, arguments)
                        })
                    }, {
                        key: "locationMount",
                        value: function() {
                            return this._locationMountPromise || (this._locationMountPromise = ue("FloatQuickHelp")), this._locationMountPromise
                        }
                    }, {
                        key: "_with",
                        value: (i = A()(regeneratorRuntime.mark((function e(t) {
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        this._properties = this._properties || {}, Object.assign(this._properties, t), this._type ? Object.assign(se[this._parentId][this._id], this._properties) : Object.assign(se[this._id], this._properties), this._type && !this._mountParent ? this._commandBar._control.add(this) : this._handleProps();
                                    case 4:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return i.apply(this, arguments)
                        })
                    }, {
                        key: "_getContainer",
                        value: (r = A()(regeneratorRuntime.mark((function e() {
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.t0 = Q.a, e.next = 3, this._getComponent();
                                    case 3:
                                        return e.t1 = e.sent, e.abrupt("return", e.t0.findDOMNode.call(e.t0, e.t1));
                                    case 5:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function() {
                            return r.apply(this, arguments)
                        })
                    }, {
                        key: "_getComponent",
                        value: (n = A()(regeneratorRuntime.mark((function e() {
                            var t, n, r;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.next = 2, this.mount();
                                    case 2:
                                        if (t = e.sent, n = t.component, r = this._parentId ? se[this._parentId][this._id] : se[this._id], this._component && r.ReactComponent && (n = r.ReactComponent), !n || !(n.rootRef && n.rootRef.current || !n.rootRef)) {
                                            e.next = 8;
                                            break
                                        }
                                        return e.abrupt("return", n);
                                    case 8:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function() {
                            return n.apply(this, arguments)
                        })
                    }, {
                        key: "_getChildIds",
                        value: function(e) {
                            return Object.keys(e).filter((function(e) {
                                return !["dynamicRender", "unmount"].includes(e)
                            }))
                        }
                    }, {
                        key: "Caption",
                        get: function() {
                            return this.getProps("caption")
                        },
                        set: function(e) {
                            this._with({
                                Caption: e
                            })
                        }
                    }, {
                        key: "CommonHeader",
                        get: function() {
                            return this.getProps("commonHeader")
                        },
                        set: function(e) {
                            this._with({
                                CommonHeader: e
                            })
                        }
                    }, {
                        key: "BeforeClose",
                        set: function(e) {
                            this._with({
                                BeforeClose: e
                            })
                        },
                        get: function() {
                            return this.getProps("beforeClose")
                        }
                    }, {
                        key: "Divider",
                        get: function() {
                            return this.getProps("divider")
                        },
                        set: function(e) {
                            this._with({
                                Divider: e
                            })
                        }
                    }, {
                        key: "Selected",
                        get: function() {
                            return this.getProps("selected")
                        },
                        set: function(e) {
                            this._with({
                                Selected: e
                            })
                        }
                    }, {
                        key: "Selectable",
                        get: function() {
                            return this.getProps("selectable")
                        },
                        set: function(e) {
                            this._with({
                                Selectable: e
                            })
                        }
                    }, {
                        key: "TooltipText",
                        get: function() {
                            return this.getProps("tooltip")
                        },
                        set: function(e) {
                            this._with({
                                TooltipText: e
                            })
                        }
                    }, {
                        key: "Picture",
                        get: function() {
                            return this.getProps("icon")
                        },
                        set: function(e) {
                            this._with({
                                Picture: e
                            })
                        }
                    }, {
                        key: "Enabled",
                        get: function() {
                            return this.getProps("__enable")
                        },
                        set: function(e) {
                            this._with({
                                Enabled: e
                            })
                        }
                    }, {
                        key: "CustomParams",
                        get: function() {
                            return this.getProps("customParams")
                        },
                        set: function(e) {
                            this._with({
                                CustomParams: e
                            })
                        }
                    }, {
                        key: "Visible",
                        get: function() {
                            return this.getProps("__visible")
                        },
                        set: function(e) {
                            this._with({
                                Visible: e
                            })
                        }
                    }, {
                        key: "Id",
                        get: function() {
                            return this._id
                        }
                    }, {
                        key: "OnAction",
                        set: function(e) {
                            this._with({
                                OnAction: e
                            })
                        },
                        get: function() {
                            return this.getProps("action")
                        }
                    }, {
                        key: "OnShow",
                        set: function(e) {
                            this._with({
                                OnShow: e
                            })
                        },
                        get: function() {
                            return this.getProps("onShow")
                        }
                    }, {
                        key: "Container",
                        get: function() {
                            return this._getContainer()
                        }
                    }, {
                        key: "ReactComponent",
                        get: function() {
                            return this._getComponent()
                        }
                    }]), t
                }(U.a), C.id = 0, E = function() {
                    var e = this;
                    this._unmount = function() {
                        se[e._id] && (se[e._id].unmount = !0), e._mountPromise = null
                    }, this.mount = function() {
                        return e._mountPromise || (e._mountPromise = ue(e._id, e.addType)), e._mountPromise
                    }, this._handleProps = A()(regeneratorRuntime.mark((function t() {
                        var n, r, i, o, a, s, c, u, l;
                        return regeneratorRuntime.wrap((function(t) {
                            for (;;) switch (t.prev = t.next) {
                                case 0:
                                    if (n = void 0, !((n = e._parentId ? se[e._parentId][e._id] : se[e._id]) && n.dynamicRender && n.unmount)) {
                                        t.next = 22;
                                        break
                                    }
                                    if (e._mountParent) {
                                        t.next = 20;
                                        break
                                    }
                                    r = (r = e._getChildIds(n)).filter((function(e) {
                                        return !!n[e].ReactComponent
                                    })), i = e._commandBar, o = 0;
                                case 8:
                                    if (!(o < r.length)) {
                                        t.next = 20;
                                        break
                                    }
                                    return e._mountParent = !1, a = r[o], s = n[a], e._type = s.type, e._properties = s, e._commandBar = i, t.next = 17, e._commandBar._control.add(e, {
                                        reRender: !0,
                                        id: a
                                    });
                                case 17:
                                    o++, t.next = 8;
                                    break;
                                case 20:
                                    t.next = 26;
                                    break;
                                case 22:
                                    return t.next = 24, e._getComponent();
                                case 24:
                                    if (c = t.sent)
                                        for (u in n) l = e.map[u], "Enabled" === u && void 0 === c.__enable && (l = "enable"), "Visible" === u && void 0 === c.__visible && (l = "visible"), l && ("onShow" === l && !c[l] && n[u] && n.OnShow(), c[l] = n[u]);
                                case 26:
                                case "end":
                                    return t.stop()
                            }
                        }), t, e)
                    })))
                }, ne((O = P).prototype, "Execute", [o], Object.getOwnPropertyDescriptor(O.prototype, "Execute"), O.prototype), ne(O.prototype, "Delete", [a], Object.getOwnPropertyDescriptor(O.prototype, "Delete"), O.prototype), ne(O.prototype, "BeforeClose", [s], Object.getOwnPropertyDescriptor(O.prototype, "BeforeClose"), O.prototype), ne(O.prototype, "CommonHeader", [c], Object.getOwnPropertyDescriptor(O.prototype, "CommonHeader"), O.prototype), ne(O.prototype, "Caption", [u], Object.getOwnPropertyDescriptor(O.prototype, "Caption"), O.prototype), ne(O.prototype, "Divider", [l], Object.getOwnPropertyDescriptor(O.prototype, "Divider"), O.prototype), ne(O.prototype, "Selected", [p], Object.getOwnPropertyDescriptor(O.prototype, "Selected"), O.prototype), ne(O.prototype, "Selectable", [d], Object.getOwnPropertyDescriptor(O.prototype, "Selectable"), O.prototype), ne(O.prototype, "TooltipText", [h], Object.getOwnPropertyDescriptor(O.prototype, "TooltipText"), O.prototype), ne(O.prototype, "Picture", [f], Object.getOwnPropertyDescriptor(O.prototype, "Picture"), O.prototype), ne(O.prototype, "Enabled", [g], Object.getOwnPropertyDescriptor(O.prototype, "Enabled"), O.prototype), ne(O.prototype, "CustomParams", [b], Object.getOwnPropertyDescriptor(O.prototype, "CustomParams"), O.prototype), ne(O.prototype, "Visible", [y], Object.getOwnPropertyDescriptor(O.prototype, "Visible"), O.prototype), ne(O.prototype, "OnAction", [v], Object.getOwnPropertyDescriptor(O.prototype, "OnAction"), O.prototype), ne(O.prototype, "OnShow", [_], Object.getOwnPropertyDescriptor(O.prototype, "OnShow"), O.prototype), ne(O.prototype, "SetFocus", [m], Object.getOwnPropertyDescriptor(O.prototype, "SetFocus"), O.prototype), ne(O.prototype, "With", [w], Object.getOwnPropertyDescriptor(O.prototype, "With"), O.prototype), O);

            function ue(e, t) {
                var n = "mount." + e,
                    r = Object($.c)(e);
                return r || t === ie.msoControlPopup ? Promise.resolve({
                    component: r
                }) : new Promise((function(e) {
                    $.b.on(n, (function t(r) {
                        e(r), $.b.off(n, t)
                    }))
                }))
            }
            var le, pe, de, he, fe, ge, be = Object(B.e)("CommandBarControl")(re = function(e) {
                    function t(e, n) {
                        return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, n))
                    }
                    return H()(t, e), t
                }(ce)) || re,
                ye = n("174b"),
                ve = n.n(ye);

            function _e(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var me, we, Oe, Ce, Pe, Ee, ke, Te, xe = (le = Object(B.e)("CommandBarButton"), pe = Object(B.a)({
                ShowThumbtack: W.b.bool,
                From: W.b.object
            }), de = Object(B.a)(), he = Object(B.a)(), le((_e((ge = function(e) {
                function t(e, n, r) {
                    I()(this, t);
                    var i = L()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, n));
                    return r && (i.childBtnMap = T()({}, i.map, {
                        Enabled: "disabled"
                    }), i._parentControl = r, i.panelItem = {}), i
                }
                var n, r;
                return H()(t, e), R()(t, [{
                    key: "_with",
                    value: function(e) {
                        if (!this._parentControl) return ve()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "_with", this).call(this, e);
                        var n = {
                            key: this._id
                        };
                        for (var r in Object.assign(this.panelItem, e), this.panelItem) {
                            var i = this.panelItem[r];
                            "Enabled" === r && (i = !i), n[this.childBtnMap[r]] = i
                        }
                        this._parentControl.panelItemsMap[this._id] = n, "Enable" in this.panelItem || (this.panelItem.Enable = !0), "Visible" in this.panelItem || (this.panelItem.Visible = !0)
                    }
                }, {
                    key: "getProps",
                    value: function(e) {
                        var n = this,
                            r = Object.keys(this.map).find((function(t) {
                                return n.map[t] === e
                            }));
                        return this._parentControl ? this.panelItem[r] : ve()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "getProps", this).call(this, e)
                    }
                }, {
                    key: "SetFocus",
                    value: (r = A()(regeneratorRuntime.mark((function e(n) {
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    if (this._parentControl) {
                                        e.next = 2;
                                        break
                                    }
                                    return e.abrupt("return", ve()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "SetFocus", this).call(this, n));
                                case 2:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return r.apply(this, arguments)
                    })
                }, {
                    key: "Execute",
                    value: (n = A()(regeneratorRuntime.mark((function e() {
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    if (this._parentControl) {
                                        e.next = 2;
                                        break
                                    }
                                    return e.abrupt("return", ve()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "Execute", this).call(this));
                                case 2:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function() {
                        return n.apply(this, arguments)
                    })
                }, {
                    key: "Delete",
                    value: function() {
                        if (!this._parentControl) return ve()(t.prototype.__proto__ || Object.getPrototypeOf(t.prototype), "Delete", this).call(this);
                        this.panelItem = null, this._parentControl.panelItemsMap[this._id] = null, delete this._parentControl.panelItemsMap[this._id]
                    }
                }, {
                    key: "Container",
                    get: function() {
                        return this._parentControl ? "" : this._getContainer()
                    }
                }]), t
            }(ce)).prototype, "SetFocus", [pe], Object.getOwnPropertyDescriptor(ge.prototype, "SetFocus"), ge.prototype), _e(ge.prototype, "Execute", [de], Object.getOwnPropertyDescriptor(ge.prototype, "Execute"), ge.prototype), _e(ge.prototype, "Delete", [he], Object.getOwnPropertyDescriptor(ge.prototype, "Delete"), ge.prototype), fe = ge)) || fe);

            function Ae(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var Se, Ie, je, Re, De = te.a.MsoControlType,
                Le = De.msoControlButton,
                Ne = De.msoControlPopup,
                He = (me = Object(B.e)("CommandBarPopupControls"), we = Object(B.a)({
                    Index: W.b.min(1).isRequired
                }), Oe = Object(B.b)(), Ce = Object(B.j)(null, xe), Pe = Object(B.a)({
                    Type: W.b.oneOf(Object.values(De)).isRequired,
                    Id: W.b.string,
                    Parameter: W.b.string,
                    Before: W.b.number,
                    Temporary: W.b.bool,
                    Properties: W.b.object
                }), Ee = Object(B.j)(null, xe), me((Ae((Te = function(e) {
                    function t(e) {
                        I()(this, t);
                        var n = L()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e));
                        return n._controlItems = [], n._controlItems.push(n._control), n
                    }
                    return H()(t, e), R()(t, [{
                        key: "Item",
                        value: function(e) {
                            var t = e.Index;
                            return this._controlItems[t - 1]
                        }
                    }, {
                        key: "Add",
                        value: function(e) {
                            var t = e.Type;
                            if (t === Le) {
                                var n = new xe(this._core, t, this._core._type === Ne ? this._core : null);
                                return this._controlItems.push(n), n
                            }
                        }
                    }]), t
                }(U.a)).prototype, "Item", [we, Oe, Ce], Object.getOwnPropertyDescriptor(Te.prototype, "Item"), Te.prototype), Ae(Te.prototype, "Add", [Pe, Ee], Object.getOwnPropertyDescriptor(Te.prototype, "Add"), Te.prototype), ke = Te)) || ke);
            var Me, Fe, Be, We, ze, Ue, Ge, Ve, qe, Xe, Ke = (Se = Object(B.e)("CommandBarPopup"), Ie = Object(B.j)(He), Se((Re = function(e) {
                function t(e, n) {
                    I()(this, t);
                    var r = L()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, n));
                    return r._panelItemsMap = {}, r.panelItemsMap = r._proxyPanelItems(r._panelItemsMap), r
                }
                return H()(t, e), R()(t, [{
                    key: "_proxyPanelItems",
                    value: function(e) {
                        var t = this;
                        return new Proxy(e, {
                            get: function(e, t) {
                                return e[t] || ""
                            },
                            set: function(e, n, r) {
                                return null === r ? delete e[n] : e[n] = r, t._component && (t._component.panelItems = Object.values(e)), !0
                            }
                        })
                    }
                }, {
                    key: "Controls",
                    get: function() {
                        return new He(this)
                    }
                }]), t
            }(ce), Me = Re.prototype, Fe = "Controls", Be = [Ie], We = Object.getOwnPropertyDescriptor(Re.prototype, "Controls"), ze = Re.prototype, Ue = {}, Object.keys(We).forEach((function(e) {
                Ue[e] = We[e]
            })), Ue.enumerable = !!Ue.enumerable, Ue.configurable = !!Ue.configurable, ("value" in Ue || Ue.initializer) && (Ue.writable = !0), Ue = Be.slice().reverse().reduce((function(e, t) {
                return t(Me, Fe, e) || e
            }), Ue), ze && void 0 !== Ue.initializer && (Ue.value = Ue.initializer ? Ue.initializer.call(ze) : void 0, Ue.initializer = void 0), void 0 === Ue.initializer && (Object.defineProperty(Me, Fe, Ue), Ue = null), je = Re)) || je);
            var Ye, Je, Ze, Qe, $e = (Ge = Object(B.e)("CommandBottomBar"), Ve = Object(B.a)({
                ShowThumbtack: W.b.bool,
                From: W.b.object
            }), Ge((function(e, t, n, r, i) {
                var o = {};
                Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null)
            }((Xe = function(e) {
                function t(e, n, r) {
                    I()(this, t);
                    var i = L()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, n));
                    return r && (i.childBtnMap = T()({}, i.map, {
                        Enabled: "disabled"
                    }), i._parentControl = r, i.panelItem = {}), i
                }
                var n;
                return H()(t, e), R()(t, [{
                    key: "SetFocus",
                    value: (n = A()(regeneratorRuntime.mark((function e(t) {
                        return t.ShowThumbtack, t.From, regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return n.apply(this, arguments)
                    })
                }]), t
            }(ce)).prototype, "SetFocus", [Ve], Object.getOwnPropertyDescriptor(Xe.prototype, "SetFocus"), Xe.prototype), qe = Xe)) || qe);
            var et, tt, nt, rt, it, ot, at, st, ct = (Ye = Object(B.e)("ICommandBarControl"), Je = Object(B.j)(He), Ye((function(e, t, n, r, i) {
                var o = {};
                Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null)
            }((Qe = function(e) {
                function t(e, n) {
                    return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e, n))
                }
                return H()(t, e), R()(t, [{
                    key: "Controls",
                    get: function() {
                        return ""
                    }
                }]), t
            }(ce)).prototype, "Controls", [Je], Object.getOwnPropertyDescriptor(Qe.prototype, "Controls"), Qe.prototype), Ze = Qe)) || Ze);

            function ut(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var lt, pt, dt, ht, ft, gt, bt, yt, vt, _t, mt, wt = te.a.MsoControlType,
                Ot = wt.msoControlButton,
                Ct = wt.msoControlPopup,
                Pt = wt.msoControlBottomBar,
                Et = (et = Object(B.e)("CommandBarControls"), tt = Object(B.a)({
                    Index: W.b.min(1).isRequired
                }), nt = Object(B.b)(), rt = Object(B.j)(null, ct), it = Object(B.a)({
                    Type: W.b.oneOf(Object.values(wt)).isRequired,
                    Id: W.b.string,
                    Parameter: W.b.string,
                    Before: W.b.number,
                    Temporary: W.b.bool,
                    Properties: W.b.object
                }), ot = Object(B.j)(null, ct), et((ut((st = function(e) {
                    function t(e) {
                        I()(this, t);
                        var n = L()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e));
                        return n._controlItems = [], n._control = new be(e), n._controlItems.push(n._control), n
                    }
                    return H()(t, e), R()(t, [{
                        key: "Item",
                        value: function(e) {
                            var t = e.Index;
                            return this._controlItems[t - 1]
                        }
                    }, {
                        key: "Add",
                        value: function(e) {
                            var t = e.Type,
                                n = void 0;
                            return t === Ot ? n = new xe(this._core, t) : t === Ct ? n = new Ke(this._core, t) : t === Pt && (n = new $e(this._core, t)), this._control = n, this._controlItems.push(n), n
                        }
                    }]), t
                }(U.a)).prototype, "Item", [tt, nt, rt], Object.getOwnPropertyDescriptor(st.prototype, "Item"), st.prototype), ut(st.prototype, "Add", [it, ot], Object.getOwnPropertyDescriptor(st.prototype, "Add"), st.prototype), at = st)) || at);

            function kt(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var Tt, xt, At, St, It, jt, Rt, Dt, Lt, Nt = (lt = Object(B.e)("CommandBar"), pt = Object(B.k)(W.b.bool.isRequired), dt = Object(B.k)(W.b.bool.isRequired), ht = Object(B.j)(Et), ft = Object(B.a)(), gt = Object(B.a)({
                Text: W.b.string.isRequired
            }), bt = Object(B.a)({
                Text: W.b.string.isRequired,
                From: W.b.object
            }), yt = Object(B.a)({
                Value: W.b.number.isRequired
            }), vt = Object(B.a)({
                Value: W.b.string.isRequired
            }), lt((kt((mt = function(e) {
                function t(e, n, r) {
                    I()(this, t);
                    var i = L()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, n, r));
                    return i._id = e, i._controls = new Et(i), i._control = i._controls._control, i
                }
                var n, r;
                return H()(t, e), R()(t, [{
                    key: "equalTo",
                    value: function(e) {
                        return e._id === this._id
                    }
                }, {
                    key: "Execute",
                    value: function() {
                        return this._control.Execute()
                    }
                }, {
                    key: "mount",
                    value: function() {
                        return this._control.mount()
                    }
                }, {
                    key: "Search",
                    value: (r = A()(regeneratorRuntime.mark((function e(t) {
                        var n, r, i = t.Text;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this._control.locationMount();
                                case 2:
                                    return n = e.sent, r = n.component, e.abrupt("return", new Promise((function(e) {
                                        return r.search(i, e)
                                    })));
                                case 5:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return r.apply(this, arguments)
                    })
                }, {
                    key: "Location",
                    value: (n = A()(regeneratorRuntime.mark((function e(t) {
                        var n, r, i = t.Text,
                            o = t.From;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this._control.locationMount();
                                case 2:
                                    if (n = e.sent, r = n.component, !o || !o.ReactComponent) {
                                        e.next = 8;
                                        break
                                    }
                                    return e.next = 7, o.ReactComponent;
                                case 7:
                                    o = e.sent;
                                case 8:
                                    return e.abrupt("return", r.location(i, o));
                                case 9:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return n.apply(this, arguments)
                    })
                }, {
                    key: "CommandBarMode",
                    value: function(e) {
                        var t = e.Value;
                        this._control.commandBarMode(t)
                    }
                }, {
                    key: "PropValue",
                    value: function(e) {
                        return this._control.ReactComponent(e).props[e]
                    }
                }, {
                    key: "Visible",
                    get: function() {
                        return this._control.Visible
                    },
                    set: function(e) {
                        return this._control._with({
                            Visible: e
                        })
                    }
                }, {
                    key: "Enabled",
                    get: function() {
                        return this._control.Enabled
                    },
                    set: function(e) {
                        return this._control._with({
                            Enabled: e
                        })
                    }
                }, {
                    key: "Controls",
                    get: function() {
                        return this._controls
                    }
                }, {
                    key: "Container",
                    get: function() {
                        return this._control.Container
                    }
                }]), t
            }(U.a)).prototype, "Visible", [pt], Object.getOwnPropertyDescriptor(mt.prototype, "Visible"), mt.prototype), kt(mt.prototype, "Enabled", [dt], Object.getOwnPropertyDescriptor(mt.prototype, "Enabled"), mt.prototype), kt(mt.prototype, "Controls", [ht], Object.getOwnPropertyDescriptor(mt.prototype, "Controls"), mt.prototype), kt(mt.prototype, "Execute", [ft], Object.getOwnPropertyDescriptor(mt.prototype, "Execute"), mt.prototype), kt(mt.prototype, "Search", [gt], Object.getOwnPropertyDescriptor(mt.prototype, "Search"), mt.prototype), kt(mt.prototype, "Location", [bt], Object.getOwnPropertyDescriptor(mt.prototype, "Location"), mt.prototype), kt(mt.prototype, "CommandBarMode", [yt], Object.getOwnPropertyDescriptor(mt.prototype, "CommandBarMode"), mt.prototype), kt(mt.prototype, "PropValue", [vt], Object.getOwnPropertyDescriptor(mt.prototype, "PropValue"), mt.prototype), _t = mt)) || _t);

            function Ht(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var Mt, Ft, Bt, Wt, zt, Ut, Gt, Vt, qt = te.a.MsoControlType,
                Xt = (Tt = Object(B.e)("CommandBars"), xt = Object(B.a)({
                    Index: W.b.string.isRequired
                }), At = Object(B.b)(), St = Object(B.j)(null, Nt), It = Object(B.a)({
                    Index: W.b.string.isRequired
                }), jt = Object(B.a)({
                    Type: W.b.oneOf(Object.values(qt)),
                    Id: W.b.string.isRequired,
                    Tag: W.b.string,
                    Visible: W.b.bool
                }), Rt = Object(B.j)(null, ct), Tt((Ht((Lt = function(e) {
                    function t() {
                        return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                    }
                    var n;
                    return H()(t, e), R()(t, [{
                        key: "Item",
                        value: function(e) {
                            var t = e.Index,
                                n = V.$public,
                                r = V[Object(q.b)(window.officeType)],
                                i = T()({}, n, r),
                                o = {};
                            window.__WPSENV__ && window.__WPSENV__.store && window.__WPSENV__.store.getState() && (o = window.__WPSENV__.store.getState().public.configuration.onlineCmbs);
                            var a = i[t] || o[t];
                            if (!a) throw new Error("请检查commandBarId,您所传ID: " + t + " 不存在或者commandBarId不正确!");
                            return new Nt(a)
                        }
                    }, {
                        key: "CheckAvailable",
                        value: function(e) {
                            var t = e.Index,
                                n = V.$public,
                                r = V[Object(q.b)(window.officeType)];
                            return !!T()({}, n, r)[t]
                        }
                    }, {
                        key: "FindControl",
                        value: (n = A()(regeneratorRuntime.mark((function e(t) {
                            t.Type;
                            var n = t.Id;
                            return t.Tag, t.Visible, regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.abrupt("return", new be(this.Item({
                                            Index: n
                                        })));
                                    case 1:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return n.apply(this, arguments)
                        })
                    }]), t
                }(U.a)).prototype, "Item", [xt, At, St], Object.getOwnPropertyDescriptor(Lt.prototype, "Item"), Lt.prototype), Ht(Lt.prototype, "CheckAvailable", [It], Object.getOwnPropertyDescriptor(Lt.prototype, "CheckAvailable"), Lt.prototype), Ht(Lt.prototype, "FindControl", [jt, Rt], Object.getOwnPropertyDescriptor(Lt.prototype, "FindControl"), Lt.prototype), Dt = Lt)) || Dt);

            function Kt(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var Yt, Jt, Zt, Qt, $t, en = (Mt = Object(B.e)("Pane"), Ft = Object(B.k)(W.b.shape({
                icon: W.b.oneOfType([W.b.string, W.b.elementType]),
                title: W.b.string.isRequired,
                custom: W.b.string,
                titleTip: W.b.shape({
                    text: W.b.string,
                    type: W.b.string
                }),
                menuList: W.b.arrayOf(W.b.shape({
                    key: W.b.string.isRequired,
                    icon: W.b.oneOfType([W.b.string, W.b.elementType]),
                    text: W.b.string.isRequired,
                    onClick: W.b.func
                })),
                moreList: W.b.arrayOf(W.b.shape({
                    key: W.b.string.isRequired,
                    icon: W.b.oneOfType([W.b.string, W.b.elementType]),
                    text: W.b.string.isRequired,
                    onClick: W.b.func,
                    custom: W.b.string,
                    onCustomClick: W.b.func
                })),
                onClose: W.b.func,
                onCustomClick: W.b.func,
                onMoreVisibleChange: W.b.func
            }).isRequired), Bt = Object(B.k)(W.b.bool.isRequired), Wt = Object(B.k)(W.b.func.isRequired), zt = Object(B.k)(W.b.func.isRequired), Ut = Object(B.a)(), Mt((Kt((Vt = function(e) {
                function t(e) {
                    return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e))
                }
                var n, r;
                return H()(t, e), R()(t, [{
                    key: "Delete",
                    value: function() {
                        return this._core.Delete()
                    }
                }, {
                    key: "_getIsSuppported",
                    value: (r = A()(regeneratorRuntime.mark((function e() {
                        var t;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this._core.ReactComponent;
                                case 2:
                                    return t = e.sent, e.abrupt("return", !t.isSuppported || t.isSuppported());
                                case 4:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function() {
                        return r.apply(this, arguments)
                    })
                }, {
                    key: "_getContainer",
                    value: (n = A()(regeneratorRuntime.mark((function e() {
                        var t;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this._core.ReactComponent;
                                case 2:
                                    return t = e.sent, e.abrupt("return", t.getElement());
                                case 4:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function() {
                        return n.apply(this, arguments)
                    })
                }, {
                    key: "CommonHeader",
                    get: function() {
                        return this._core.CommonHeader
                    },
                    set: function(e) {
                        return this._core._with({
                            CommonHeader: e
                        })
                    }
                }, {
                    key: "Visible",
                    get: function() {
                        return this._core.Visible
                    },
                    set: function(e) {
                        return this._core._with({
                            Visible: e
                        })
                    }
                }, {
                    key: "OnShow",
                    get: function() {
                        return this._core.getProps("onShow")
                    },
                    set: function(e) {
                        return this._core._with({
                            OnShow: e
                        })
                    }
                }, {
                    key: "OnClose",
                    get: function() {
                        return this._core.getProps("onClose")
                    },
                    set: function(e) {
                        return this._core._with({
                            OnClose: e
                        })
                    }
                }, {
                    key: "Container",
                    get: function() {
                        return this._getContainer()
                    }
                }, {
                    key: "ReactComponent",
                    get: function() {
                        return this._core.ReactComponent
                    }
                }, {
                    key: "IsSuppported",
                    get: function() {
                        return this._getIsSuppported
                    }
                }]), t
            }(U.a)).prototype, "CommonHeader", [Ft], Object.getOwnPropertyDescriptor(Vt.prototype, "CommonHeader"), Vt.prototype), Kt(Vt.prototype, "Visible", [Bt], Object.getOwnPropertyDescriptor(Vt.prototype, "Visible"), Vt.prototype), Kt(Vt.prototype, "OnShow", [Wt], Object.getOwnPropertyDescriptor(Vt.prototype, "OnShow"), Vt.prototype), Kt(Vt.prototype, "OnClose", [zt], Object.getOwnPropertyDescriptor(Vt.prototype, "OnClose"), Vt.prototype), Kt(Vt.prototype, "Delete", [Ut], Object.getOwnPropertyDescriptor(Vt.prototype, "Delete"), Vt.prototype), Gt = Vt)) || Gt);
            var tn, nn, rn, on, an, sn, cn, un, ln, pn, dn, hn, fn = (Yt = Object(B.e)("Panes"), Jt = Object(B.a)({
                Properties: W.b.object.isRequired
            }), Zt = Object(B.j)(null, en), Yt((function(e, t, n, r, i) {
                var o = {};
                Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null)
            }(($t = function(e) {
                function t() {
                    return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                }
                var n;
                return H()(t, e), R()(t, [{
                    key: "Add",
                    value: (n = A()(regeneratorRuntime.mark((function e(t) {
                        var n, r, i = t.Properties;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this._core.CommandBars.Item({
                                        Index: "TaskPane"
                                    }).Controls;
                                case 2:
                                    return n = e.sent, r = n.Add({
                                        Type: 1
                                    }), e.next = 6, r.With({
                                        Properties: i
                                    });
                                case 6:
                                    return e.abrupt("return", new en(r));
                                case 7:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return n.apply(this, arguments)
                    })
                }]), t
            }(U.a)).prototype, "Add", [Jt, Zt], Object.getOwnPropertyDescriptor($t.prototype, "Add"), $t.prototype), Qt = $t)) || Qt);

            function gn(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var bn, yn, vn, _n, mn, wn, On, Cn, Pn, En, kn, Tn = (tn = Object(B.e)("Modal"), nn = Object(B.k)(W.b.bool.isRequired), rn = Object(B.k)(W.b.shape({
                left: W.b.oneOfType([W.b.number, W.b.string]),
                top: W.b.oneOfType([W.b.number, W.b.string])
            })), on = Object(B.k)(W.b.bool.isRequired), an = Object(B.k)(W.b.bool.isRequired), sn = Object(B.k)(W.b.number.isRequired), cn = Object(B.k)(W.b.number.isRequired), un = Object(B.k)(W.b.func.isRequired), ln = Object(B.k)(W.b.func.isRequired), pn = Object(B.a)(), tn((gn((hn = function(e) {
                function t(e) {
                    return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e))
                }
                var n;
                return H()(t, e), R()(t, [{
                    key: "Delete",
                    value: function() {
                        return this._core.Delete()
                    }
                }, {
                    key: "_getContainer",
                    value: (n = A()(regeneratorRuntime.mark((function e() {
                        var t;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this._core.ReactComponent;
                                case 2:
                                    return t = e.sent, e.abrupt("return", t.getElement());
                                case 4:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function() {
                        return n.apply(this, arguments)
                    })
                }, {
                    key: "Visible",
                    get: function() {
                        return this._core.Visible
                    },
                    set: function(e) {
                        return this._core._with({
                            Visible: e
                        })
                    }
                }, {
                    key: "Position",
                    get: function() {
                        return this._core.Position
                    },
                    set: function(e) {
                        return this._core._with({
                            Position: e
                        })
                    }
                }, {
                    key: "Loading",
                    get: function() {
                        return this._core.Loading
                    },
                    set: function(e) {
                        return this._core._with({
                            Loading: e
                        })
                    }
                }, {
                    key: "IsNonModal",
                    get: function() {
                        return this._core.IsNonModal
                    },
                    set: function(e) {
                        return this._core._with({
                            IsNonModal: e
                        })
                    }
                }, {
                    key: "Width",
                    get: function() {
                        return this._core.Width
                    },
                    set: function(e) {
                        return this._core._with({
                            Width: e
                        })
                    }
                }, {
                    key: "Height",
                    get: function() {
                        return this._core.Height
                    },
                    set: function(e) {
                        return this._core._with({
                            Height: e
                        })
                    }
                }, {
                    key: "OnShow",
                    get: function() {
                        return this._core.getProps("onShow")
                    },
                    set: function(e) {
                        return this._core._with({
                            OnShow: e
                        })
                    }
                }, {
                    key: "OnClose",
                    get: function() {
                        return this._core.getProps("onClose")
                    },
                    set: function(e) {
                        return this._core._with({
                            OnClose: e
                        })
                    }
                }, {
                    key: "Container",
                    get: function() {
                        return this._getContainer()
                    }
                }, {
                    key: "ReactComponent",
                    get: function() {
                        return this._core.ReactComponent
                    }
                }]), t
            }(U.a)).prototype, "Visible", [nn], Object.getOwnPropertyDescriptor(hn.prototype, "Visible"), hn.prototype), gn(hn.prototype, "Position", [rn], Object.getOwnPropertyDescriptor(hn.prototype, "Position"), hn.prototype), gn(hn.prototype, "Loading", [on], Object.getOwnPropertyDescriptor(hn.prototype, "Loading"), hn.prototype), gn(hn.prototype, "IsNonModal", [an], Object.getOwnPropertyDescriptor(hn.prototype, "IsNonModal"), hn.prototype), gn(hn.prototype, "Width", [sn], Object.getOwnPropertyDescriptor(hn.prototype, "Width"), hn.prototype), gn(hn.prototype, "Height", [cn], Object.getOwnPropertyDescriptor(hn.prototype, "Height"), hn.prototype), gn(hn.prototype, "OnShow", [un], Object.getOwnPropertyDescriptor(hn.prototype, "OnShow"), hn.prototype), gn(hn.prototype, "OnClose", [ln], Object.getOwnPropertyDescriptor(hn.prototype, "OnClose"), hn.prototype), gn(hn.prototype, "Delete", [pn], Object.getOwnPropertyDescriptor(hn.prototype, "Delete"), hn.prototype), dn = hn)) || dn);

            function xn(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var An, Sn, In, jn, Rn, Dn, Ln, Nn = (bn = Object(B.e)("GridModal"), yn = Object(B.k)(W.b.shape({
                row: W.b.number.isRequired,
                col: W.b.number.isRequired
            }).isRequired), vn = Object(B.k)(W.b.string.isRequired), _n = Object(B.k)(W.b.bool.isRequired), mn = Object(B.k)(W.b.bool.isRequired), wn = Object(B.k)(W.b.shape({
                x: W.b.number,
                y: W.b.number
            })), On = Object(B.k)(W.b.func.isRequired), Cn = Object(B.k)(W.b.func.isRequired), Pn = Object(B.a)(), bn((xn((kn = function(e) {
                function t(e) {
                    return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e))
                }
                var n;
                return H()(t, e), R()(t, [{
                    key: "Delete",
                    value: function() {
                        return this._core.Delete()
                    }
                }, {
                    key: "_getContainer",
                    value: (n = A()(regeneratorRuntime.mark((function e() {
                        var t;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this._core.ReactComponent;
                                case 2:
                                    return t = e.sent, e.abrupt("return", t.getElement());
                                case 4:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function() {
                        return n.apply(this, arguments)
                    })
                }, {
                    key: "Visible",
                    get: function() {
                        return this._core.Visible
                    },
                    set: function(e) {
                        return this._core._with({
                            Visible: e
                        })
                    }
                }, {
                    key: "Cell",
                    get: function() {
                        return this._core.getProps("cell")
                    },
                    set: function(e) {
                        return this._core._with({
                            Cell: e
                        })
                    }
                }, {
                    key: "PlacementType",
                    get: function() {
                        return this._core.getProps("placementType")
                    },
                    set: function(e) {
                        return this._core._with({
                            PlacementType: e
                        })
                    }
                }, {
                    key: "IsMountedBody",
                    get: function() {
                        return this._core.getProps("isMountedBody")
                    },
                    set: function(e) {
                        return this._core._with({
                            IsMountedBody: e
                        })
                    }
                }, {
                    key: "Position",
                    get: function() {
                        return this._core.Position
                    },
                    set: function(e) {
                        return this._core._with({
                            Position: e
                        })
                    }
                }, {
                    key: "Width",
                    get: function() {
                        return this._core.Width
                    },
                    set: function(e) {
                        return this._core._with({
                            Width: e
                        })
                    }
                }, {
                    key: "Height",
                    get: function() {
                        return this._core.Height
                    },
                    set: function(e) {
                        return this._core._with({
                            Height: e
                        })
                    }
                }, {
                    key: "OnShow",
                    get: function() {
                        return this._core.getProps("onShow")
                    },
                    set: function(e) {
                        return this._core._with({
                            OnShow: e
                        })
                    }
                }, {
                    key: "OnClose",
                    get: function() {
                        return this._core.getProps("onClose")
                    },
                    set: function(e) {
                        return this._core._with({
                            OnClose: e
                        })
                    }
                }, {
                    key: "Container",
                    get: function() {
                        return this._getContainer()
                    }
                }, {
                    key: "ReactComponent",
                    get: function() {
                        return this._core.ReactComponent
                    }
                }, {
                    key: "Distance",
                    get: function() {
                        return this._core.getProps("distance")
                    },
                    set: function(e) {
                        return this._core._with({
                            Distance: e
                        })
                    }
                }]), t
            }(U.a)).prototype, "Cell", [yn], Object.getOwnPropertyDescriptor(kn.prototype, "Cell"), kn.prototype), xn(kn.prototype, "PlacementType", [vn], Object.getOwnPropertyDescriptor(kn.prototype, "PlacementType"), kn.prototype), xn(kn.prototype, "IsMountedBody", [_n], Object.getOwnPropertyDescriptor(kn.prototype, "IsMountedBody"), kn.prototype), xn(kn.prototype, "Visible", [mn], Object.getOwnPropertyDescriptor(kn.prototype, "Visible"), kn.prototype), xn(kn.prototype, "Position", [wn], Object.getOwnPropertyDescriptor(kn.prototype, "Position"), kn.prototype), xn(kn.prototype, "OnShow", [On], Object.getOwnPropertyDescriptor(kn.prototype, "OnShow"), kn.prototype), xn(kn.prototype, "OnClose", [Cn], Object.getOwnPropertyDescriptor(kn.prototype, "OnClose"), kn.prototype), xn(kn.prototype, "Delete", [Pn], Object.getOwnPropertyDescriptor(kn.prototype, "Delete"), kn.prototype), En = kn)) || En);

            function Hn(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var Mn, Fn, Bn, Wn, zn, Un, Gn, Vn, qn, Xn, Kn, Yn, Jn, Zn, Qn, $n, er, tr, nr = (An = Object(B.e)("Modals"), Sn = Object(B.a)({
                Properties: W.b.object.isRequired
            }), In = Object(B.j)(null, Tn), jn = Object(B.a)({
                Properties: W.b.object.isRequired
            }), Rn = Object(B.j)(null, Nn), An((Hn((Ln = function(e) {
                function t() {
                    return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                }
                var n, r;
                return H()(t, e), R()(t, [{
                    key: "Add",
                    value: (r = A()(regeneratorRuntime.mark((function e(t) {
                        var n, r, i = t.Properties;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this._core.CommandBars.Item({
                                        Index: "CustomModal"
                                    }).Controls;
                                case 2:
                                    return n = e.sent, r = n.Add({
                                        Type: 1
                                    }), e.next = 6, r.With({
                                        Properties: i
                                    });
                                case 6:
                                    return e.abrupt("return", new Tn(r));
                                case 7:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return r.apply(this, arguments)
                    })
                }, {
                    key: "AddGridModal",
                    value: (n = A()(regeneratorRuntime.mark((function e(t) {
                        var n, r, i = t.Properties;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this._core.CommandBars.Item({
                                        Index: "CustomGridModal"
                                    }).Controls;
                                case 2:
                                    return n = e.sent, r = n.Add({
                                        Type: 1
                                    }), e.next = 6, r.With({
                                        Properties: i
                                    });
                                case 6:
                                    return e.abrupt("return", new Nn(r));
                                case 7:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return n.apply(this, arguments)
                    })
                }]), t
            }(U.a)).prototype, "Add", [Sn, In], Object.getOwnPropertyDescriptor(Ln.prototype, "Add"), Ln.prototype), Hn(Ln.prototype, "AddGridModal", [jn, Rn], Object.getOwnPropertyDescriptor(Ln.prototype, "AddGridModal"), Ln.prototype), Dn = Ln)) || Dn);

            function rr(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var ir, or, ar, sr, cr, ur = (Mn = Object(B.e)("Popup"), Fn = Object(B.k)(W.b.bool.isRequired), Bn = Object(B.k)(W.b.shape({
                left: W.b.oneOfType([W.b.number, W.b.string]),
                top: W.b.oneOfType([W.b.number, W.b.string])
            })), Wn = Object(B.k)(W.b.bool.isRequired), zn = Object(B.k)(W.b.bool.isRequired), Un = Object(B.k)(W.b.number.isRequired), Gn = Object(B.k)(W.b.number.isRequired), Vn = Object(B.k)(W.b.func.isRequired), qn = Object(B.k)(W.b.func.isRequired), Xn = Object(B.k)(W.b.func.isRequired), Kn = Object(B.k)(W.b.func.isRequired), Yn = Object(B.k)(W.b.string.isRequired), Jn = Object(B.k)(W.b.string.isRequired), Zn = Object(B.k)(W.b.bool.isRequired), Qn = Object(B.k)(W.b.string.isRequired), $n = Object(B.a)(), Mn((rr((tr = function(e) {
                function t(e) {
                    return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e))
                }
                var n;
                return H()(t, e), R()(t, [{
                    key: "Delete",
                    value: function() {
                        return this._core.Delete()
                    }
                }, {
                    key: "_getContainer",
                    value: (n = A()(regeneratorRuntime.mark((function e() {
                        var t;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this._core.ReactComponent;
                                case 2:
                                    return t = e.sent, e.abrupt("return", t.getElement());
                                case 4:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function() {
                        return n.apply(this, arguments)
                    })
                }, {
                    key: "Visible",
                    get: function() {
                        return this._core.Visible
                    },
                    set: function(e) {
                        return this._core._with({
                            Visible: e
                        })
                    }
                }, {
                    key: "Position",
                    get: function() {
                        return this._core.Position
                    },
                    set: function(e) {
                        return this._core._with({
                            Position: e
                        })
                    }
                }, {
                    key: "Loading",
                    get: function() {
                        return this._core.Loading
                    },
                    set: function(e) {
                        return this._core._with({
                            Loading: e
                        })
                    }
                }, {
                    key: "Cli",
                    get: function() {
                        return this._core.MaskClosable
                    }
                }, {
                    key: "MaskClosable",
                    set: function(e) {
                        return this._core._with({
                            MaskClosable: e
                        })
                    }
                }, {
                    key: "Width",
                    get: function() {
                        return this._core.Width
                    },
                    set: function(e) {
                        return this._core._with({
                            Width: e
                        })
                    }
                }, {
                    key: "Height",
                    get: function() {
                        return this._core.Height
                    },
                    set: function(e) {
                        return this._core._with({
                            Height: e
                        })
                    }
                }, {
                    key: "OnShow",
                    get: function() {
                        return this._core.getProps("onShow")
                    },
                    set: function(e) {
                        return this._core._with({
                            OnShow: e
                        })
                    }
                }, {
                    key: "OnClose",
                    get: function() {
                        return this._core.getProps("onClose")
                    },
                    set: function(e) {
                        return this._core._with({
                            OnClose: e
                        })
                    }
                }, {
                    key: "OnCancel",
                    get: function() {
                        return this._core.getProps("onCancel")
                    },
                    set: function(e) {
                        return this._core._with({
                            OnCancel: e
                        })
                    }
                }, {
                    key: "OnConfirm",
                    set: function(e) {
                        return this._core._with({
                            OnConfirm: e
                        })
                    },
                    get: function() {
                        return this._core.getProps("onConfirm")
                    }
                }, {
                    key: "CancelText",
                    get: function() {
                        return this._core.CancelText
                    },
                    set: function(e) {
                        return this._core._with({
                            CancelText: e
                        })
                    }
                }, {
                    key: "ConfirmText",
                    get: function() {
                        return this._core.ConfirmText
                    },
                    set: function(e) {
                        return this._core._with({
                            ConfirmText: e
                        })
                    }
                }, {
                    key: "ShowFooter",
                    get: function() {
                        return this._core.ShowFooter
                    },
                    set: function(e) {
                        return this._core._with({
                            ShowFooter: e
                        })
                    }
                }, {
                    key: "ClassName",
                    set: function(e) {
                        return this._core._with({
                            ClassName: e
                        })
                    },
                    get: function() {
                        return this._core.ClassName
                    }
                }, {
                    key: "Container",
                    get: function() {
                        return this._getContainer()
                    }
                }, {
                    key: "ReactComponent",
                    get: function() {
                        return this._core.ReactComponent
                    }
                }]), t
            }(U.a)).prototype, "Visible", [Fn], Object.getOwnPropertyDescriptor(tr.prototype, "Visible"), tr.prototype), rr(tr.prototype, "Position", [Bn], Object.getOwnPropertyDescriptor(tr.prototype, "Position"), tr.prototype), rr(tr.prototype, "Loading", [Wn], Object.getOwnPropertyDescriptor(tr.prototype, "Loading"), tr.prototype), rr(tr.prototype, "MaskClosable", [zn], Object.getOwnPropertyDescriptor(tr.prototype, "MaskClosable"), tr.prototype), rr(tr.prototype, "Width", [Un], Object.getOwnPropertyDescriptor(tr.prototype, "Width"), tr.prototype), rr(tr.prototype, "Height", [Gn], Object.getOwnPropertyDescriptor(tr.prototype, "Height"), tr.prototype), rr(tr.prototype, "OnShow", [Vn], Object.getOwnPropertyDescriptor(tr.prototype, "OnShow"), tr.prototype), rr(tr.prototype, "OnClose", [qn], Object.getOwnPropertyDescriptor(tr.prototype, "OnClose"), tr.prototype), rr(tr.prototype, "OnCancel", [Xn], Object.getOwnPropertyDescriptor(tr.prototype, "OnCancel"), tr.prototype), rr(tr.prototype, "OnConfirm", [Kn], Object.getOwnPropertyDescriptor(tr.prototype, "OnConfirm"), tr.prototype), rr(tr.prototype, "CancelText", [Yn], Object.getOwnPropertyDescriptor(tr.prototype, "CancelText"), tr.prototype), rr(tr.prototype, "ConfirmText", [Jn], Object.getOwnPropertyDescriptor(tr.prototype, "ConfirmText"), tr.prototype), rr(tr.prototype, "ShowFooter", [Zn], Object.getOwnPropertyDescriptor(tr.prototype, "ShowFooter"), tr.prototype), rr(tr.prototype, "ClassName", [Qn], Object.getOwnPropertyDescriptor(tr.prototype, "ClassName"), tr.prototype), rr(tr.prototype, "Delete", [$n], Object.getOwnPropertyDescriptor(tr.prototype, "Delete"), tr.prototype), er = tr)) || er);
            var lr, pr, dr, hr, fr, gr, br, yr, vr, _r = (ir = Object(B.e)("Popups"), or = Object(B.a)({
                Properties: W.b.object.isRequired
            }), ar = Object(B.j)(null, ur), ir((function(e, t, n, r, i) {
                var o = {};
                Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null)
            }((cr = function(e) {
                function t() {
                    return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                }
                var n;
                return H()(t, e), R()(t, [{
                    key: "Add",
                    value: (n = A()(regeneratorRuntime.mark((function e(t) {
                        var n, r, i = t.Properties;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this._core.CommandBars.Item({
                                        Index: "CustomPopup"
                                    }).Controls;
                                case 2:
                                    return n = e.sent, r = n.Add({
                                        Type: 1
                                    }), e.next = 6, r.With({
                                        Properties: i
                                    });
                                case 6:
                                    return e.abrupt("return", new ur(r));
                                case 7:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return n.apply(this, arguments)
                    })
                }]), t
            }(U.a)).prototype, "Add", [or, ar], Object.getOwnPropertyDescriptor(cr.prototype, "Add"), cr.prototype), sr = cr)) || sr);

            function mr(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var wr, Or, Cr, Pr, Er, kr = (lr = Object(B.e)("HalfScreenPanel"), pr = Object(B.k)(W.b.bool.isRequired), dr = Object(B.k)(W.b.bool.isRequired), hr = Object(B.k)(W.b.func.isRequired), fr = Object(B.k)(W.b.func.isRequired), gr = Object(B.k)(W.b.number.isRequired), br = Object(B.a)(), lr((mr((vr = function(e) {
                function t(e) {
                    return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e))
                }
                var n;
                return H()(t, e), R()(t, [{
                    key: "Delete",
                    value: function() {
                        return this._core.Delete()
                    }
                }, {
                    key: "_getContainer",
                    value: (n = A()(regeneratorRuntime.mark((function e() {
                        var t;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this._core.ReactComponent;
                                case 2:
                                    return t = e.sent, e.abrupt("return", t.getElement());
                                case 4:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function() {
                        return n.apply(this, arguments)
                    })
                }, {
                    key: "Visible",
                    get: function() {
                        return this._core.Visible
                    },
                    set: function(e) {
                        return this._core._with({
                            Visible: e
                        })
                    }
                }, {
                    key: "Loading",
                    get: function() {
                        return this._core.Loading
                    },
                    set: function(e) {
                        return this._core._with({
                            Loading: e
                        })
                    }
                }, {
                    key: "OnShow",
                    get: function() {
                        return this._core.getProps("onShow")
                    },
                    set: function(e) {
                        return this._core._with({
                            OnShow: e
                        })
                    }
                }, {
                    key: "OnClose",
                    get: function() {
                        return this._core.getProps("onClose")
                    },
                    set: function(e) {
                        return this._core._with({
                            OnClose: e
                        })
                    }
                }, {
                    key: "DefaultHeight",
                    get: function() {
                        return this._core.DefaultHeight
                    },
                    set: function(e) {
                        return this._core._with({
                            DefaultHeight: e
                        })
                    }
                }, {
                    key: "Container",
                    get: function() {
                        return this._getContainer()
                    }
                }, {
                    key: "ReactComponent",
                    get: function() {
                        return this._core.ReactComponent
                    }
                }]), t
            }(U.a)).prototype, "Visible", [pr], Object.getOwnPropertyDescriptor(vr.prototype, "Visible"), vr.prototype), mr(vr.prototype, "Loading", [dr], Object.getOwnPropertyDescriptor(vr.prototype, "Loading"), vr.prototype), mr(vr.prototype, "OnShow", [hr], Object.getOwnPropertyDescriptor(vr.prototype, "OnShow"), vr.prototype), mr(vr.prototype, "OnClose", [fr], Object.getOwnPropertyDescriptor(vr.prototype, "OnClose"), vr.prototype), mr(vr.prototype, "DefaultHeight", [gr], Object.getOwnPropertyDescriptor(vr.prototype, "DefaultHeight"), vr.prototype), mr(vr.prototype, "Delete", [br], Object.getOwnPropertyDescriptor(vr.prototype, "Delete"), vr.prototype), yr = vr)) || yr);
            var Tr, xr, Ar, Sr, Ir, jr = (wr = Object(B.e)("HalfScreenPanels"), Or = Object(B.a)({
                Properties: W.b.object.isRequired
            }), Cr = Object(B.j)(null, kr), wr((function(e, t, n, r, i) {
                var o = {};
                Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null)
            }((Er = function(e) {
                function t() {
                    return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                }
                var n;
                return H()(t, e), R()(t, [{
                    key: "Add",
                    value: (n = A()(regeneratorRuntime.mark((function e(t) {
                        var n, r, i = t.Properties;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this._core.CommandBars.Item({
                                        Index: "CustomHalfScreenPanel"
                                    }).Controls;
                                case 2:
                                    return n = e.sent, r = n.Add({
                                        Type: 1
                                    }), e.next = 6, r.With({
                                        Properties: i
                                    });
                                case 6:
                                    return e.abrupt("return", new kr(r));
                                case 7:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return n.apply(this, arguments)
                    })
                }]), t
            }(U.a)).prototype, "Add", [Or, Cr], Object.getOwnPropertyDescriptor(Er.prototype, "Add"), Er.prototype), Pr = Er)) || Pr);

            function Rr(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var Dr, Lr, Nr, Hr, Mr, Fr = (Tr = Object(B.e)("ScreenPanel"), xr = Object(B.k)(W.b.bool.isRequired), Ar = Object(B.a)(), Tr((Rr((Ir = function(e) {
                function t(e) {
                    return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, e))
                }
                var n;
                return H()(t, e), R()(t, [{
                    key: "Delete",
                    value: function() {
                        return this._core.Delete()
                    }
                }, {
                    key: "_getContainer",
                    value: (n = A()(regeneratorRuntime.mark((function e() {
                        var t;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this._core.ReactComponent;
                                case 2:
                                    return t = e.sent, e.abrupt("return", t.getElement());
                                case 4:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function() {
                        return n.apply(this, arguments)
                    })
                }, {
                    key: "Visible",
                    get: function() {
                        return this._core.Visible
                    },
                    set: function(e) {
                        return this._core._with({
                            Visible: e
                        })
                    }
                }, {
                    key: "Container",
                    get: function() {
                        return this._getContainer()
                    }
                }, {
                    key: "ReactComponent",
                    get: function() {
                        return this._core.ReactComponent
                    }
                }]), t
            }(U.a)).prototype, "Visible", [xr], Object.getOwnPropertyDescriptor(Ir.prototype, "Visible"), Ir.prototype), Rr(Ir.prototype, "Delete", [Ar], Object.getOwnPropertyDescriptor(Ir.prototype, "Delete"), Ir.prototype), Sr = Ir)) || Sr);
            var Br, Wr, zr, Ur, Gr, Vr, qr, Xr, Kr, Yr = (Dr = Object(B.e)("ScreenPanels"), Lr = Object(B.a)({
                    Properties: W.b.object.isRequired
                }), Nr = Object(B.j)(null, Fr), Dr((function(e, t, n, r, i) {
                    var o = {};
                    Object.keys(r).forEach((function(e) {
                        o[e] = r[e]
                    })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                        return r(e, t, n) || n
                    }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null)
                }((Mr = function(e) {
                    function t() {
                        return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                    }
                    var n;
                    return H()(t, e), R()(t, [{
                        key: "Add",
                        value: (n = A()(regeneratorRuntime.mark((function e(t) {
                            var n, r, i = t.Properties;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.next = 2, this._core.CommandBars.Item({
                                            Index: "CustomScreenPanel"
                                        }).Controls;
                                    case 2:
                                        return n = e.sent, r = n.Add({
                                            Type: 1
                                        }), e.next = 6, r.With({
                                            Properties: i
                                        });
                                    case 6:
                                        return e.abrupt("return", new Fr(r));
                                    case 7:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return n.apply(this, arguments)
                        })
                    }]), t
                }(U.a)).prototype, "Add", [Lr, Nr], Object.getOwnPropertyDescriptor(Mr.prototype, "Add"), Mr.prototype), Hr = Mr)) || Hr),
                Jr = n("c6c5"),
                Zr = n("7c53"),
                Qr = n("2c4e"),
                $r = n("98c9"),
                ei = n("c6c6"),
                ti = n("ab58"),
                ni = n("0ae2");

            function ri(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var ii = (Br = Object(B.e)("Cooperation"), Wr = Object(B.a)({
                    Offset: W.b.number,
                    Count: W.b.number
                }), zr = Object(B.a)({
                    Version: W.b.number.isRequired,
                    HistoryId: W.b.string.isRequired
                }), Ur = Object(B.a)({
                    Version: W.b.number.isRequired,
                    HistoryId: W.b.string.isRequired
                }), Gr = Object(B.a)(), Vr = Object(B.a)(), qr = Object(B.a)({
                    StartVersion: W.b.number.isRequired,
                    EndVersion: W.b.number.isRequired
                }), Br((ri((Kr = function(e) {
                    function t() {
                        return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                    }
                    var n, r, i, o;
                    return H()(t, e), R()(t, [{
                        key: "LoadHistoryVersions",
                        value: (o = A()(regeneratorRuntime.mark((function e(t) {
                            var n, r, i = t.Offset,
                                o = void 0 === i ? 0 : i,
                                a = t.Count,
                                s = void 0 === a ? 200 : a;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return n = window.__WPSENV__.store.dispatch, e.next = 3, n(Object(ei.l)(null, o, s));
                                    case 3:
                                        return r = e.sent, e.abrupt("return", r.error ? {
                                            error: r.error
                                        } : {
                                            data: r.response.body.histories
                                        });
                                    case 5:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return o.apply(this, arguments)
                        })
                    }, {
                        key: "LoadHistoryVersion",
                        value: (i = A()(regeneratorRuntime.mark((function e(t) {
                            var n, r, i = t.Version,
                                o = t.HistoryId;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return n = window.__WPSENV__.store.dispatch, e.next = 3, n(Object(ei.k)(i, o));
                                    case 3:
                                        return r = e.sent, e.abrupt("return", r.error ? {
                                            error: r.error
                                        } : {
                                            data: r.response.body
                                        });
                                    case 5:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return i.apply(this, arguments)
                        })
                    }, {
                        key: "RollbackVersion",
                        value: (r = A()(regeneratorRuntime.mark((function e(t) {
                            var n, r, i, o, a = t.Version,
                                s = t.HistoryId;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return n = window.__WPSENV__.store.dispatch, e.next = 3, n(Object(ti.a)(null, a, s));
                                    case 3:
                                        return r = e.sent, (i = r.error) && i.response && i.response.body && ((o = i.response.body.result) !== ni.a.NeedPassword && o !== ni.a.NeedModifyPassword || (i = null)), e.abrupt("return", r.error ? {
                                            error: i
                                        } : {
                                            data: r.response.body
                                        });
                                    case 7:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return r.apply(this, arguments)
                        })
                    }, {
                        key: "SwitchCooperPanel",
                        value: function() {
                            Qr.default.dispatchEvent(Qr.default.names.cooper.ON_COOPER_VISIBLE_CHANGE)
                        }
                    }, {
                        key: "SwitchVersionPanel",
                        value: function() {
                            Qr.default.dispatchEvent(Qr.default.names.cooper.ON_HISTORY_VISIBLE_CHANGE)
                        }
                    }, {
                        key: "CheckCompareVersion",
                        value: (n = A()(regeneratorRuntime.mark((function e(t) {
                            var n, r, i = t.StartVersion,
                                o = t.EndVersion;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return n = window.__WPSENV__.store.dispatch, e.next = 3, n(Object(ei.g)(i, o));
                                    case 3:
                                        return r = e.sent, e.abrupt("return", r.error ? {
                                            error: r.error
                                        } : {
                                            data: r.response.body
                                        });
                                    case 5:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return n.apply(this, arguments)
                        })
                    }]), t
                }(U.a)).prototype, "LoadHistoryVersions", [Wr], Object.getOwnPropertyDescriptor(Kr.prototype, "LoadHistoryVersions"), Kr.prototype), ri(Kr.prototype, "LoadHistoryVersion", [zr], Object.getOwnPropertyDescriptor(Kr.prototype, "LoadHistoryVersion"), Kr.prototype), ri(Kr.prototype, "RollbackVersion", [Ur], Object.getOwnPropertyDescriptor(Kr.prototype, "RollbackVersion"), Kr.prototype), ri(Kr.prototype, "SwitchCooperPanel", [Gr], Object.getOwnPropertyDescriptor(Kr.prototype, "SwitchCooperPanel"), Kr.prototype), ri(Kr.prototype, "SwitchVersionPanel", [Vr], Object.getOwnPropertyDescriptor(Kr.prototype, "SwitchVersionPanel"), Kr.prototype), ri(Kr.prototype, "CheckCompareVersion", [qr], Object.getOwnPropertyDescriptor(Kr.prototype, "CheckCompareVersion"), Kr.prototype), Xr = Kr)) || Xr),
                oi = n("9e87"),
                ai = n("134e"),
                si = n.n(ai);

            function ci(e) {
                var t = document.createElementNS("http://www.w3.org/2000/svg", e.type),
                    n = e.style,
                    r = e.id,
                    i = e.classname,
                    o = e.parent,
                    a = e.text,
                    s = e.isInsertBefore,
                    c = void 0 !== s && s,
                    u = e.attributes;
                if (t.attachTo = function(e) {
                        if (c) {
                            var n = e.children || [],
                                r = K()(n, 1)[0];
                            if (r) return void e.insertBefore(t, r)
                        }
                        e.appendChild(t)
                    }, i && (t.className = i), n) switch (void 0 === n ? "undefined" : si()(n)) {
                    case "string":
                        t.setAttribute("style", n);
                        break;
                    case "object":
                        for (var l in n) n.hasOwnProperty(l) && (t.style[l] = n[l])
                }
                if (r && (t.id = r), o && t.attachTo(o), a && (t.innerText = a), u)
                    for (var p in u) u.hasOwnProperty(p) && t.setAttribute(p, u[p]);
                return t
            }
            var ui, li, pi, di, hi, fi, gi = n("f837"),
                bi = function() {
                    function e() {
                        I()(this, e), this.observer = null, this.containerName = "wo-public-watermark", this.containerStyle = {
                            position: "absolute",
                            top: "0",
                            left: "0",
                            right: "0",
                            pointerEvents: "none",
                            zIndex: "99999",
                            overflow: "hidden",
                            height: "100%"
                        }, this.distance = 100
                    }
                    return R()(e, [{
                        key: "render",
                        value: function(e) {
                            var t = this;
                            if (!e.value) throw new Error("Watermark Params Error");
                            this.clear();
                            var n = document.createElement("div");
                            for (var r in n.className = this.containerName, this.containerStyle) n.style[r] = this.containerStyle[r];
                            var i = this.createSVG(e);
                            n.appendChild(i);
                            var o = e.container ? document.querySelector(e.container) : document.body;
                            return o ? (o.appendChild(n), gi.a.setCache("." + this.containerName), this.observeElementMutations(n, (function() {
                                document.documentElement.contains(n) && n.parentElement.removeChild(n), t.render(e)
                            })), !0) : (console.error("can not find a valid container to render watermark"), !1)
                        }
                    }, {
                        key: "observeElementMutations",
                        value: function(e, t) {
                            this.observer && this.observer.disconnect(), this.observer = new MutationObserver((function(n) {
                                n && n.length && (n.some((function(t) {
                                    return e.contains(t.target)
                                })) && t(n))
                            })), this.observer.observe(e, {
                                childList: !0,
                                subtree: !0,
                                characterData: !0,
                                attributes: !0
                            })
                        }
                    }, {
                        key: "calText",
                        value: function(e, t, n) {
                            var r = this,
                                i = e.replace(/(\r\n)|(\r)|(\n)/g, String.fromCharCode(10)).split(String.fromCharCode(10)),
                                o = 0,
                                a = 0,
                                s = 0,
                                c = 0,
                                u = [];
                            i.forEach((function(e, n) {
                                if (e) {
                                    var l = function(e, t) {
                                        var n = document.createElement("span"),
                                            r = document.createElement("div"),
                                            i = r.cloneNode(!1);
                                        i.setAttribute("style", "display: inline-block; width: 1px; height: 0"), r.setAttribute("style", "visibility: hidden; position: absolute; top: 0; left: 0; z-index: -999;"), r.appendChild(n), r.appendChild(i), document.body.appendChild(r);
                                        var o = {
                                            width: 0,
                                            height: 0,
                                            ascent: 0,
                                            descent: 0
                                        };
                                        try {
                                            var a = "font: " + t + "; word-break: keep-all; white-space: nowrap;";
                                            n.setAttribute("style", a);
                                            var s, c = void 0;
                                            n.innerHTML = "", n.appendChild(document.createTextNode(e.replace(/\s/g, String.fromCharCode(960)))), s = n.getBoundingClientRect(), i.style.verticalAlign = "baseline", c = i.getBoundingClientRect(), o.ascent = c.top - s.top, i.style.verticalAlign = "bottom", c = i.getBoundingClientRect(), o.height = c.top - s.top, o.descent = o.height - o.ascent, o.width = s.width
                                        } finally {
                                            r.parentNode.removeChild(r), r = null
                                        }
                                        return o
                                    }(e, t);
                                    o = Math.max(o, l.width), s = Math.max(s, l.height);
                                    var p = l.width / 2;
                                    c += c ? r.distance : p, n === i.length - 1 && (a = c + p), u.push({
                                        str: e,
                                        textHeight: l.height,
                                        textWidth: l.width,
                                        rotateX: c,
                                        x: c - p
                                    })
                                }
                            }));
                            var l = [];
                            if (a < 200) {
                                var p = (200 - a) / 2;
                                n.left < p && (n.left = p), n.right < p && (n.right = p)
                            }
                            if (o < 200) {
                                var d = (200 - o) / 2;
                                n.top < d && (n.top = d), n.bottom < d && (n.bottom = d)
                            }
                            return u.forEach((function(e) {
                                var t = (o - e.textHeight) / 2 + n.top;
                                e.y = t, e.rotateY = t, l.push({
                                    x: e.x + n.left,
                                    y: t,
                                    rotateX: e.rotateX + n.left,
                                    rotateY: t,
                                    str: e.str
                                })
                            })), {
                                width: a + n.left + n.right,
                                height: o + n.top + n.bottom,
                                arr: l
                            }
                        }
                    }, {
                        key: "createSVG",
                        value: function(e) {
                            if (!e.value) throw new Error("Watermark Params Error");
                            var t, n, r, i = e.value,
                                o = e.rotate,
                                a = void 0 === o ? -45 : o,
                                s = e.fillstyle,
                                c = void 0 === s ? "#000000" : s,
                                u = e.font,
                                l = void 0 === u ? "" : u,
                                p = e.horizontal,
                                d = void 0 === p ? 30 : p,
                                h = e.vertical,
                                f = void 0 === h ? 30 : h,
                                g = this.calText(i, l, {
                                    top: f / 2,
                                    bottom: f / 2,
                                    left: d / 2,
                                    right: d / 2
                                }),
                                b = "watermark-" + Date.now(),
                                y = (t = b, n = g.width, r = g.height, ci({
                                    type: "pattern",
                                    id: t,
                                    attributes: {
                                        width: n,
                                        height: r,
                                        patternUnits: "userSpaceOnUse"
                                    }
                                }));
                            return g.arr.forEach((function(e) {
                                    var t = {
                                            font: l,
                                            fill: c,
                                            whiteSpace: "pre"
                                        },
                                        n = {
                                            x: e.x,
                                            y: e.y,
                                            transform: "rotate(" + a + "," + e.rotateX + " " + e.rotateY + ")"
                                        };
                                    (function(e, t, n) {
                                        return ci({
                                            type: "text",
                                            parent: e,
                                            style: t,
                                            attributes: n
                                        })
                                    })(y, t, n).appendChild(document.createTextNode(e.str))
                                })),
                                function(e, t) {
                                    var n = ci({
                                        type: "svg",
                                        attributes: {
                                            width: "100%",
                                            height: "100%"
                                        }
                                    });
                                    return ci({
                                        type: "defs",
                                        parent: n
                                    }).appendChild(e), ci({
                                        type: "rect",
                                        parent: n,
                                        temp: !0,
                                        attributes: {
                                            x: 0,
                                            y: 0,
                                            width: "100%",
                                            height: "100%",
                                            fill: "url(#" + t + ")"
                                        },
                                        style: {
                                            pointerEvents: "none"
                                        }
                                    }), n
                                }(y, b)
                        }
                    }, {
                        key: "clear",
                        value: function() {
                            var e = document.querySelector("." + this.containerName);
                            e && (this.observer && this.observer.disconnect(), e.remove())
                        }
                    }]), e
                }(),
                yi = null;

            function vi(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var _i, mi, wi, Oi, Ci, Pi, Ei, ki, Ti, xi, Ai, Si, Ii, ji, Ri, Di, Li, Ni, Hi, Mi = (ui = Object(B.a)({
                    eventName: W.b.string.isRequired,
                    data: W.b.object,
                    bubbles: W.b.bool,
                    cancellable: W.b.bool
                }), li = Object(B.j)(null), pi = Object(B.a)({
                    eventName: W.b.string.isRequired,
                    handle: W.b.func.isRequired
                }), di = Object(B.a)({
                    eventName: W.b.string.isRequired,
                    handle: W.b.func.isRequired
                }), hi = Object(B.a)({
                    name: W.b.string.isRequired
                }), vi((fi = function(e) {
                    function t() {
                        return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                    }
                    return H()(t, e), R()(t, [{
                        key: "Dispatch",
                        value: function(e) {
                            var t = Qr.default.dispatchEvent,
                                n = e.eventName,
                                r = e.data,
                                i = e.bubbles,
                                o = e.cancellable;
                            return t(this._prefixEventName(n), r, i, o), !0
                        }
                    }, {
                        key: "On",
                        value: function(e) {
                            var t = e.eventName,
                                n = e.handle,
                                r = this._prefixEventName(t);
                            return window.addEventListener(r, n), !0
                        }
                    }, {
                        key: "Off",
                        value: function(e) {
                            var t = e.eventName,
                                n = e.handle,
                                r = this._prefixEventName(t);
                            return window.removeEventListener(r, n), !0
                        }
                    }, {
                        key: "_prefixEventName",
                        value: function(e) {
                            return e.startsWith("OPEN_EVENT") ? e : "OPEN_EVENT_" + e
                        }
                    }]), t
                }(M.a)).prototype, "Dispatch", [ui, li], Object.getOwnPropertyDescriptor(fi.prototype, "Dispatch"), fi.prototype), vi(fi.prototype, "On", [pi], Object.getOwnPropertyDescriptor(fi.prototype, "On"), fi.prototype), vi(fi.prototype, "Off", [di], Object.getOwnPropertyDescriptor(fi.prototype, "Off"), fi.prototype), vi(fi.prototype, "_prefixEventName", [hi], Object.getOwnPropertyDescriptor(fi.prototype, "_prefixEventName"), fi.prototype), fi),
                Fi = n("2dac"),
                Bi = n("ef68"),
                Wi = n("c8f5"),
                zi = function(e) {
                    function t() {
                        return null !== e && e.apply(this, arguments) || this
                    }
                    return Object(Bi.__extends)(t, e), t.prototype.GetExportPdfModule = function() {
                        return this.GetAtomModuleByAction({
                            cmd: "export_pdf"
                        })
                    }, t.prototype.GetExportImgModule = function() {
                        return this.GetAtomModuleByAction({
                            cmd: "export_img"
                        })
                    }, t.prototype.GetAtomModuleByAction = function(e) {
                        var t = e.cmd;
                        return Wi.a.getAtomModuleByAction(t)
                    }, t.prototype.OpenRenameDialog = function(e) {
                        var t = e.fileName,
                            n = e.from,
                            r = e.onClose,
                            i = e.onCancel,
                            o = e.onOk,
                            a = e.onShow;
                        Qr.default.dispatchEvent(Qr.default.names.ON_SHOW_RENANE_DIALOG, {
                            from: n,
                            fileName: t,
                            onClose: r,
                            onCancel: i,
                            onOk: o,
                            onShow: a
                        })
                    }, Object(Bi.__decorate)([Object(B.a)({
                        cmd: W.b.string.isRequired
                    })], t.prototype, "GetAtomModuleByAction", null), Object(Bi.__decorate)([Object(B.a)({
                        fileName: W.b.string,
                        from: W.b.string,
                        onClose: W.b.func,
                        onCancel: W.b.func,
                        onOk: W.b.func,
                        onShow: W.b.func
                    })], t.prototype, "OpenRenameDialog", null), t
                }(M.a),
                Ui = n("0e4f");

            function Gi(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var Vi, qi, Xi, Ki, Yi, Ji, Zi, Qi, $i, eo, to, no, ro, io, oo, ao, so, co, uo, lo, po, ho, fo, go, bo, yo, vo, _o, mo, wo = (_i = Object(B.e)("Public"), mi = Object(B.a)({
                    Url: W.b.string,
                    WindowName: W.b.string,
                    WindowFeatures: W.b.string
                }), wi = Object(B.j)(null), Oi = Object(B.a)({
                    Data: W.b.object.isRequired,
                    Id: W.b.string
                }), Ci = Object(B.j)(null), Pi = Object(B.a)({
                    Version: W.b.number,
                    Revision: W.b.number,
                    HistoryId: W.b.string
                }), Ei = Object(B.j)(null), ki = Object(B.a)({
                    Visible: W.b.bool
                }), Ti = Object(B.j)(null), xi = Object(B.k)(W.b.number.isRequired), Ai = Object(B.j)(ii), Si = Object(B.a)({
                    pluginId: W.b.string,
                    uiType: W.b.string,
                    isShowBadge: W.b.bool,
                    isNoDisturbing: W.b.bool,
                    msgCount: W.b.number
                }), Ii = Object(B.a)({
                    Module: W.b.string,
                    Method: W.b.string,
                    Params: W.b.object
                }), ji = Object(B.j)(zi), Ri = Object(B.j)(Mi), Di = Object(B.j)(Boolean), Li = Object(B.j)(Boolean), _i((Gi((Hi = function(e) {
                    function t() {
                        return I()(this, t), L()(this, (t.__proto__ || Object.getPrototypeOf(t)).apply(this, arguments))
                    }
                    var n, r, i, o, a, s;
                    return H()(t, e), R()(t, [{
                        key: "OpenLink",
                        value: function(e) {
                            var t = e.Url,
                                n = e.WindowName,
                                r = e.WindowFeatures;
                            Object(Zr.isLegalURL)(t) && window.open(t, n, r)
                        }
                    }, {
                        key: "SendBroadcast",
                        value: (s = A()(regeneratorRuntime.mark((function e(t) {
                            var n = t.Data,
                                r = t.Id;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.abrupt("return", window.RPCClient.send("user.broadcast", {
                                            message: JSON.stringify(n),
                                            user_id: r
                                        }));
                                    case 1:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return s.apply(this, arguments)
                        })
                    }, {
                        key: "PreviewRestore",
                        value: (a = A()(regeneratorRuntime.mark((function e(t) {
                            var n, r, i, o, a = t.Version,
                                s = t.Revision,
                                c = t.HistoryId;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return n = window.__WPSENV__.store.dispatch, r = {
                                            connid: window.RPCClient.clientID
                                        }, c && (r.history_id = c), a ? r.version = a : s && (r.revision = s), i = {
                                            types: Jr.a.HTTP_TYPES,
                                            autoErrorToast: !1,
                                            callAPI: function(e) {
                                                return e.post("/api/v3/office/file/" + window.urlFileId + "/rollback").send(r).end()
                                            }
                                        }, e.next = 7, n(i);
                                    case 7:
                                        return o = e.sent, e.abrupt("return", o.response);
                                    case 9:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return a.apply(this, arguments)
                        })
                    }, {
                        key: "DispatchModelVisible",
                        value: (o = A()(regeneratorRuntime.mark((function e(t) {
                            var n, r, i = t.Visible,
                                o = void 0 !== i && i;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        n = Qr.default.dispatchEvent, r = z.isMobile ? Qr.default.names.ON_MO_POPUP_CHANGE : Qr.default.names.ON_MODAL_VISIBLE_CHANGE, n(r, {
                                            visible: o
                                        });
                                    case 3:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return o.apply(this, arguments)
                        })
                    }, {
                        key: "UpdateComponentBadgeMsg",
                        value: function(e) {
                            var t = oi.a.getInstance();
                            return z.isMobile && Qr.default.dispatchEvent(Qr.default.names.APP_HEADER_WOA_CHAT_UNREAD, {
                                msg: e
                            }), t.updatePluginMsg(e)
                        }
                    }, {
                        key: "FunctionCall",
                        value: (i = A()(regeneratorRuntime.mark((function e(t) {
                            var n, r = t.Module,
                                i = t.Method,
                                o = t.Params;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if ("Watermark_Api" !== r) {
                                            e.next = 13;
                                            break
                                        }
                                        if (yi || (yi = new bi), n = yi, "setWatermark" !== i) {
                                            e.next = 6;
                                            break
                                        }
                                        return e.abrupt("return", n.render(o));
                                    case 6:
                                        if ("getWatermark" !== i) {
                                            e.next = 10;
                                            break
                                        }
                                        return e.abrupt("return", n.createSVG(o));
                                    case 10:
                                        if ("clear" !== i) {
                                            e.next = 13;
                                            break
                                        }
                                        return n.clear(), e.abrupt("return", !0);
                                    case 13:
                                        if ("OfficeIconsService" !== r) {
                                            e.next = 16;
                                            break
                                        }
                                        if ("getOfficeIconByExt" !== i) {
                                            e.next = 16;
                                            break
                                        }
                                        return e.abrupt("return", Ui.a.getOfficeIconByExt(o.ext));
                                    case 16:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return i.apply(this, arguments)
                        })
                    }, {
                        key: "SetFullScreen",
                        value: (r = A()(regeneratorRuntime.mark((function e() {
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.abrupt("return", Fi.a.setFullScreen());
                                    case 1:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function() {
                            return r.apply(this, arguments)
                        })
                    }, {
                        key: "ExitFullScreen",
                        value: (n = A()(regeneratorRuntime.mark((function e() {
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.abrupt("return", Fi.a.exitFullScreen());
                                    case 1:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function() {
                            return n.apply(this, arguments)
                        })
                    }, {
                        key: "KeyBoardHeight",
                        get: function() {
                            return Object($r.c)()
                        },
                        set: function(e) {
                            window.__WPSENV__.keyboard_height = e
                        }
                    }, {
                        key: "Cooperation",
                        get: function() {
                            return new ii
                        }
                    }, {
                        key: "AtomApi",
                        get: function() {
                            return zi.getInstance()
                        }
                    }, {
                        key: "CustomEvent",
                        get: function() {
                            return Mi.getInstance()
                        }
                    }]), t
                }(U.a)).prototype, "OpenLink", [mi, wi], Object.getOwnPropertyDescriptor(Hi.prototype, "OpenLink"), Hi.prototype), Gi(Hi.prototype, "SendBroadcast", [Oi, Ci], Object.getOwnPropertyDescriptor(Hi.prototype, "SendBroadcast"), Hi.prototype), Gi(Hi.prototype, "PreviewRestore", [Pi, Ei], Object.getOwnPropertyDescriptor(Hi.prototype, "PreviewRestore"), Hi.prototype), Gi(Hi.prototype, "DispatchModelVisible", [ki, Ti], Object.getOwnPropertyDescriptor(Hi.prototype, "DispatchModelVisible"), Hi.prototype), Gi(Hi.prototype, "KeyBoardHeight", [xi], Object.getOwnPropertyDescriptor(Hi.prototype, "KeyBoardHeight"), Hi.prototype), Gi(Hi.prototype, "Cooperation", [Ai], Object.getOwnPropertyDescriptor(Hi.prototype, "Cooperation"), Hi.prototype), Gi(Hi.prototype, "UpdateComponentBadgeMsg", [Si], Object.getOwnPropertyDescriptor(Hi.prototype, "UpdateComponentBadgeMsg"), Hi.prototype), Gi(Hi.prototype, "FunctionCall", [Ii], Object.getOwnPropertyDescriptor(Hi.prototype, "FunctionCall"), Hi.prototype), Gi(Hi.prototype, "AtomApi", [ji], Object.getOwnPropertyDescriptor(Hi.prototype, "AtomApi"), Hi.prototype), Gi(Hi.prototype, "CustomEvent", [Ri], Object.getOwnPropertyDescriptor(Hi.prototype, "CustomEvent"), Hi.prototype), Gi(Hi.prototype, "SetFullScreen", [Di], Object.getOwnPropertyDescriptor(Hi.prototype, "SetFullScreen"), Hi.prototype), Gi(Hi.prototype, "ExitFullScreen", [Li], Object.getOwnPropertyDescriptor(Hi.prototype, "ExitFullScreen"), Hi.prototype), Ni = Hi)) || Ni),
                Oo = n("975c"),
                Co = n("70d6"),
                Po = n("f982"),
                Eo = n.n(Po),
                ko = (qi = Vi = function() {
                    function e() {
                        I()(this, e)
                    }
                    return R()(e, null, [{
                        key: "show",
                        value: function() {
                            var e = this,
                                t = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {};
                            if (!t.imgDatas || !Array.isArray(t.imgDatas) || 0 === t.imgDatas.length) throw new Error("imgDatas is required and must be a non-empty array");
                            this.close();
                            var n = document.createElement("div");
                            return n.className = "image-viewer-wrapper", document.body.appendChild(n), this.instance = n, Q.a.render(Object(Co.a)(Eo.a, T()({}, t, {
                                onClose: function() {
                                    t.onClose && "function" == typeof t.onClose && t.onClose(), e.close()
                                }
                            })), n), n
                        }
                    }, {
                        key: "close",
                        value: function() {
                            this.instance && (Q.a.unmountComponentAtNode(this.instance), this.instance.remove(), this.instance = null)
                        }
                    }]), e
                }(), Vi.instance = null, qi);

            function To(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var xo = F.a.getInstance(),
                Ao = (Xi = Object(B.a)(), Ki = Object(B.a)({
                    Start: W.b.number.isRequired,
                    End: W.b.number.isRequired,
                    Step: W.b.min(1).isRequired,
                    Handle: W.b.func.isRequired
                }), Yi = Object(B.j)(G), Ji = Object(B.b)(), Zi = Object(B.j)(Xt), Qi = Object(B.b)(), $i = Object(B.j)(fn), eo = Object(B.b)(), to = Object(B.j)(nr), no = Object(B.b)(), ro = Object(B.j)(_r), io = Object(B.b)(), oo = Object(B.j)(jr), ao = Object(B.b)(), so = Object(B.j)(Yr), co = Object(B.b)(), uo = Object(B.a)({
                    Obj: W.b.instanceOf(U.a)
                }), lo = Object(B.j)(wo), po = Object(B.b)(), ho = Object(B.a)({
                    StateInfo: W.b.oneOfType([W.b.object, W.b.array]).isRequired
                }), fo = Object(B.a)({
                    Visible: W.b.bool.isRequired
                }), go = Object(B.a)({
                    Type: W.b.string,
                    Message: W.b.string.isRequired,
                    Icon: W.b.string,
                    Duration: W.b.number,
                    Top: W.b.number,
                    ShowClose: W.b.bool,
                    FullViewport: W.b.bool,
                    OnClose: W.b.func,
                    ActionText: W.b.string,
                    OnAction: W.b.func
                }), bo = Object(B.a)({
                    options: W.b.object.isRequired
                }), yo = Object(B.a)({
                    options: W.b.object.isRequired
                }), vo = Object(B.a)({
                    options: W.b.object
                }), _o = Object(B.a)(), To((mo = function(e) {
                    function t() {
                        var e, n, r, i;
                        I()(this, t);
                        for (var o = arguments.length, a = Array(o), s = 0; s < o; s++) a[s] = arguments[s];
                        return n = r = L()(this, (e = t.__proto__ || Object.getPrototypeOf(t)).call.apply(e, [this].concat(a))), r.__proxy = !0, i = n, L()(r, i)
                    }
                    var n, r, i, o;
                    return H()(t, e), R()(t, [{
                        key: "On",
                        value: function() {}
                    }, {
                        key: "WhenStacksEmpty",
                        value: function() {
                            return xo.empty()
                        }
                    }, {
                        key: "For",
                        value: (o = A()(regeneratorRuntime.mark((function e(t) {
                            var n, r, i, o, a = t.Start,
                                s = t.End,
                                c = t.Step,
                                u = t.Handle;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        n = a, r = void 0;
                                    case 2:
                                        if (!(n <= s)) {
                                            e.next = 16;
                                            break
                                        }
                                        return i = void 0, o = xo.childStart(), e.next = 7, u(n, (function() {
                                            return i = !0
                                        }));
                                    case 7:
                                        return r = e.sent, xo.childEnd(), e.next = 11, o.empty();
                                    case 11:
                                        if (!i) {
                                            e.next = 13;
                                            break
                                        }
                                        return e.abrupt("break", 16);
                                    case 13:
                                        n += c, e.next = 2;
                                        break;
                                    case 16:
                                        return e.abrupt("return", r);
                                    case 17:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return o.apply(this, arguments)
                        })
                    }, {
                        key: "TypeName",
                        value: (i = A()(regeneratorRuntime.mark((function e(t) {
                            var n, r = t.Obj;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        return e.next = 2, r;
                                    case 2:
                                        return n = e.sent, e.abrupt("return", n.__name);
                                    case 4:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return i.apply(this, arguments)
                        })
                    }, {
                        key: "SetDocView",
                        value: function(e) {
                            var t = e.StateInfo;
                            return window.WPSOpenApi.setDocView(t)
                        }
                    }, {
                        key: "SetHeaderVisible",
                        value: function(e) {
                            var t = e.Visible;
                            window.WPSOpenApi.setHeaderVisible(t)
                        }
                    }, {
                        key: "ShowMessage",
                        value: function(e) {
                            var t = e.Type,
                                n = e.Icon,
                                r = e.Message,
                                i = e.Duration,
                                o = e.Top,
                                a = e.ShowClose,
                                s = e.FullViewport,
                                c = e.OnClose,
                                u = e.ActionText,
                                l = e.OnAction,
                                p = t || "info";
                            if (window.Message[p]) return window.Message[p]({
                                type: p,
                                icon: n,
                                message: r,
                                duration: i,
                                top: o,
                                showClose: a,
                                fullViewport: s,
                                onClose: c,
                                buttonText: u,
                                onButtonClick: l
                            })
                        }
                    }, {
                        key: "ShowUserProfile",
                        value: (r = A()(regeneratorRuntime.mark((function e(t) {
                            var n, r, i, o, a = t.options,
                                s = void 0 === a ? {} : a;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (s.referenceEl) {
                                            e.next = 2;
                                            break
                                        }
                                        throw new Error("referenceEl is required");
                                    case 2:
                                        if (n = T()({
                                                containerId: "root",
                                                pageStyle: "popover",
                                                trigger: "hover",
                                                placement: "left-start"
                                            }, s), r = "CommonUserCard", window.__WPSPLUGIN__.helper.has(r)) {
                                            e.next = 6;
                                            break
                                        }
                                        throw new Error("plugin not found");
                                    case 6:
                                        return e.next = 8, window.__WPSPLUGIN__.loader.loadSingleInstance({
                                            pluginType: r
                                        });
                                    case 8:
                                        return i = e.sent, (o = i.init(n)).attach(), e.abrupt("return", o);
                                    case 12:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return r.apply(this, arguments)
                        })
                    }, {
                        key: "ShowChooseContact",
                        value: (n = A()(regeneratorRuntime.mark((function e(t) {
                            var n, r, i, o = t.options,
                                a = void 0 === o ? {} : o;
                            return regeneratorRuntime.wrap((function(e) {
                                for (;;) switch (e.prev = e.next) {
                                    case 0:
                                        if (a.fileId) {
                                            e.next = 2;
                                            break
                                        }
                                        throw new Error("fileId is required");
                                    case 2:
                                        if (n = window.__WPSPLUGIN__.helper.types.MemberSelector, window.__WPSPLUGIN__.helper.has(n)) {
                                            e.next = 5;
                                            break
                                        }
                                        throw new Error("plugin not found");
                                    case 5:
                                        return e.next = 7, window.__WPSPLUGIN__.loader.loadSingleInstance({
                                            pluginType: n
                                        });
                                    case 7:
                                        return r = e.sent, e.next = 10, r.select(a);
                                    case 10:
                                        return i = e.sent, e.abrupt("return", T()({}, i));
                                    case 12:
                                    case "end":
                                        return e.stop()
                                }
                            }), e, this)
                        }))), function(e) {
                            return n.apply(this, arguments)
                        })
                    }, {
                        key: "PreviewImage",
                        value: function(e) {
                            var t = e.options,
                                n = void 0 === t ? {} : t;
                            return ko.show(n)
                        }
                    }, {
                        key: "PreviewImageClose",
                        value: function() {
                            return ko.close()
                        }
                    }, {
                        key: "UserAgent",
                        get: function() {
                            return new G
                        }
                    }, {
                        key: "CommandBars",
                        get: function() {
                            return new Xt(this)
                        }
                    }, {
                        key: "Panes",
                        get: function() {
                            return new fn(this)
                        }
                    }, {
                        key: "Modals",
                        get: function() {
                            return new nr(this)
                        }
                    }, {
                        key: "Popups",
                        get: function() {
                            return new _r(this)
                        }
                    }, {
                        key: "HalfScreenPanels",
                        get: function() {
                            return new jr(this)
                        }
                    }, {
                        key: "ScreenPanels",
                        get: function() {
                            return new Yr(this)
                        }
                    }, {
                        key: "FileInfo",
                        get: function() {
                            var e = window.__WPSENV__.store.getState().public.file,
                                t = e.id,
                                n = e.name,
                                r = e.ext,
                                i = e.office_type,
                                o = e.creator,
                                a = e.size,
                                s = e.group_id,
                                c = e.version;
                            return {
                                id: t,
                                name: n,
                                ext: r,
                                officeType: i,
                                creator: o,
                                size: a,
                                groupId: s,
                                docType: window.session._permissions.doctype,
                                version: c
                            }
                        }
                    }, {
                        key: "UserInfo",
                        get: function() {
                            var e = window.__WPSENV__.store.getState().public.user;
                            return {
                                id: e.id,
                                name: e.name,
                                avatar: e.avatar
                            }
                        }
                    }, {
                        key: "Language",
                        get: function() {
                            return Object(Oo.a)()
                        }
                    }, {
                        key: "IsDarkMode",
                        get: function() {
                            return window.__WPSENV__.store.getState().public.theme.isDark
                        }
                    }, {
                        key: "Location",
                        get: function() {
                            var e = window.location;
                            return {
                                href: e.href,
                                origin: e.origin,
                                pathname: e.pathname,
                                search: e.search,
                                hash: e.hash
                            }
                        }
                    }, {
                        key: "DocumentPermission",
                        get: function() {
                            var e = window.session._permissions;
                            return {
                                comment: e.comment,
                                copy: e.copy,
                                copyControl: e.copyControl,
                                download: e.download,
                                edit: e.edit,
                                print: e.print,
                                readonly: e.readonly,
                                saveAs: e.saveAs
                            }
                        }
                    }, {
                        key: "DocsMode",
                        get: function() {
                            return window.__WPSENV__.store.getState().public.file.readingModeStatus
                        }
                    }, {
                        key: "Public",
                        get: function() {
                            return new wo(this)
                        }
                    }, {
                        key: "DocViewState",
                        get: function() {
                            return window.WPSOpenApi.getDocViewState()
                        }
                    }]), t
                }(M.a)).prototype, "WhenStacksEmpty", [Xi], Object.getOwnPropertyDescriptor(mo.prototype, "WhenStacksEmpty"), mo.prototype), To(mo.prototype, "For", [Ki], Object.getOwnPropertyDescriptor(mo.prototype, "For"), mo.prototype), To(mo.prototype, "UserAgent", [Yi, Ji], Object.getOwnPropertyDescriptor(mo.prototype, "UserAgent"), mo.prototype), To(mo.prototype, "CommandBars", [Zi, Qi], Object.getOwnPropertyDescriptor(mo.prototype, "CommandBars"), mo.prototype), To(mo.prototype, "Panes", [$i, eo], Object.getOwnPropertyDescriptor(mo.prototype, "Panes"), mo.prototype), To(mo.prototype, "Modals", [to, no], Object.getOwnPropertyDescriptor(mo.prototype, "Modals"), mo.prototype), To(mo.prototype, "Popups", [ro, io], Object.getOwnPropertyDescriptor(mo.prototype, "Popups"), mo.prototype), To(mo.prototype, "HalfScreenPanels", [oo, ao], Object.getOwnPropertyDescriptor(mo.prototype, "HalfScreenPanels"), mo.prototype), To(mo.prototype, "ScreenPanels", [so, co], Object.getOwnPropertyDescriptor(mo.prototype, "ScreenPanels"), mo.prototype), To(mo.prototype, "TypeName", [uo], Object.getOwnPropertyDescriptor(mo.prototype, "TypeName"), mo.prototype), To(mo.prototype, "Public", [lo, po], Object.getOwnPropertyDescriptor(mo.prototype, "Public"), mo.prototype), To(mo.prototype, "SetDocView", [ho], Object.getOwnPropertyDescriptor(mo.prototype, "SetDocView"), mo.prototype), To(mo.prototype, "SetHeaderVisible", [fo], Object.getOwnPropertyDescriptor(mo.prototype, "SetHeaderVisible"), mo.prototype), To(mo.prototype, "ShowMessage", [go], Object.getOwnPropertyDescriptor(mo.prototype, "ShowMessage"), mo.prototype), To(mo.prototype, "ShowUserProfile", [bo], Object.getOwnPropertyDescriptor(mo.prototype, "ShowUserProfile"), mo.prototype), To(mo.prototype, "ShowChooseContact", [yo], Object.getOwnPropertyDescriptor(mo.prototype, "ShowChooseContact"), mo.prototype), To(mo.prototype, "PreviewImage", [vo], Object.getOwnPropertyDescriptor(mo.prototype, "PreviewImage"), mo.prototype), To(mo.prototype, "PreviewImageClose", [_o], Object.getOwnPropertyDescriptor(mo.prototype, "PreviewImageClose"), mo.prototype), mo)
        },
        "51a7": function(e, t, n) {
            "use strict";
            var r = n("1bd7"),
                i = n.n(r),
                o = function(e) {
                    var t = e.loader,
                        n = e.children,
                        i = e.loading,
                        o = e.errorTips,
                        a = Object(r.useRef)(!1),
                        s = Object(r.useState)(null),
                        c = s[0],
                        u = s[1],
                        l = Object(r.useState)(!1),
                        p = l[0],
                        d = l[1],
                        h = function() {
                            t((function(e) {
                                a.current || (d(!1), u({
                                    component: e.default || e
                                }))
                            }), (function(e) {
                                console.warn("lazy-load-error", e), d(!0)
                            }))
                        },
                        f = function() {
                            c || h()
                        };
                    return Object(r.useEffect)((function() {
                        return h(), window.addEventListener("online", f),
                            function() {
                                a.current = !0, window.removeEventListener("online", f)
                            }
                    }), [e.loader]), c ? n(c.component) : p ? o : i
                };
            o.defaultProps = {
                loading: null,
                errorTips: null
            };
            t.a = function(e, t, n, r, a) {
                return i.a.createElement(o, {
                    loader: e,
                    loading: r,
                    errorTips: a
                }, (function(e) {
                    return i.a.createElement(e, t, n)
                }))
            }
        },
        "51e5": function(e, t, n) {
            var r, i, o, a, s, c, u, l;
            e.exports = (l = n("f68e"), n("ac15"), n("12f2"), i = (r = l).x64, o = i.Word, a = i.WordArray, s = r.algo, c = s.SHA512, u = s.SHA384 = c.extend({
                _doReset: function() {
                    this._hash = new a.init([new o.init(3418070365, 3238371032), new o.init(1654270250, 914150663), new o.init(2438529370, 812702999), new o.init(355462360, 4144912697), new o.init(1731405415, 4290775857), new o.init(2394180231, 1750603025), new o.init(3675008525, 1694076839), new o.init(1203062813, 3204075428)])
                },
                _doFinalize: function() {
                    var e = c._doFinalize.call(this);
                    return e.sigBytes -= 16, e
                }
            }), r.SHA384 = c._createHelper(u), r.HmacSHA384 = c._createHmacHelper(u), l.SHA384)
        },
        5372: function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return s
            }));
            var r = n("ef68"),
                i = n("b4d0"),
                o = n("0030"),
                a = function(e, t, n) {
                    return {
                        types: i.a.HTTP_TYPES,
                        autoErrorToast: !1,
                        callAPI: function(r) {
                            var i = {
                                headers: o.f,
                                withCredentials: !0
                            };
                            return r.post("".concat(n || o.a, "/").concat(e, "?scene=weboffice&client_type=").concat(o.b, "&source=").concat(o.g.component), t, null, i).end()
                        }
                    }
                };
            var s = {
                exec: function(e) {
                    return Object(r.__awaiter)(this, void 0, void 0, (function() {
                        var t, n, i, o, a;
                        return Object(r.__generator)(this, (function(r) {
                            switch (r.label) {
                                case 0:
                                    return [4, window.__WPSENV__.reduxDispatch(e)];
                                case 1:
                                    return t = r.sent(), n = t.response, i = t.error, o = n || (null == i ? void 0 : i.response), 0 !== (null === (a = null == o ? void 0 : o.body) || void 0 === a ? void 0 : a.code) ? [2, Promise.reject((null == o ? void 0 : o.body) || {})] : [2, null == n ? void 0 : n.body]
                            }
                        }))
                    }))
                },
                list: function(e) {
                    return a("instruction/list", Object(r.__assign)({
                        platform_info: o.g
                    }, e))
                },
                managerList: function(e) {
                    return a("instruction/manager/list", Object(r.__assign)({
                        platform_info: o.g
                    }, e))
                },
                managerUpdate: function(e) {
                    return a("instruction/manager/update", Object(r.__assign)({
                        platform_info: o.g
                    }, e))
                },
                report: function(e) {
                    return a("instruction/apply", {
                        instruction_id: e
                    })
                }
            }
        },
        "53e6": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return R
            }));
            var r, i, o, a, s, c, u, l, p, d, h, f, g, b, y, v = n("6b8d"),
                _ = n.n(v),
                m = n("6633"),
                w = n.n(m),
                O = n("7eda"),
                C = n.n(O),
                P = n("5689"),
                E = n.n(P),
                k = n("d797"),
                T = n("9c66"),
                x = n("3487"),
                A = n("9e7e"),
                S = n("3606"),
                I = n("3798");

            function j(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var R = (r = Object(x.e)("Font"), i = Object(x.k)(T.b.string), o = Object(x.k)(T.b.number), a = Object(x.k)(T.b.string), s = Object(x.k)(T.b.string), c = Object(x.k)(T.b.oneOf(Object.values(S.a.WdColorIndex))), u = Object(x.k)(T.b.oneOf(Object.values(S.a.WdUnderline)).isRequired), l = Object(x.k)(T.b.bool.isRequired), p = Object(x.k)(T.b.string.isRequired), d = Object(x.k)(T.b.bool.isRequired), h = Object(x.k)(T.b.bool.isRequired), f = Object(x.k)(T.b.bool.isRequired), g = Object(x.k)(T.b.number.isRequired), r((j((y = function(e) {
                function t(e, n, r) {
                    _()(this, t);
                    var i = C()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this, n, r));
                    return i._range = e, i
                }
                return E()(t, e), w()(t, [{
                    key: "Name",
                    set: function(e) {
                        var t = this;
                        return Object(A.a)((function() {
                            window.APP.openApi.setFontName(t._range, e)
                        }), !0)
                    }
                }, {
                    key: "Size",
                    set: function(e) {
                        var t = this;
                        return Object(A.a)((function() {
                            window.APP.openApi.setFontSize(t._range, e)
                        }), !0)
                    }
                }, {
                    key: "Color",
                    set: function(e) {
                        var t = this;
                        return Object(A.a)((function() {
                            window.APP.openApi.setFontColor(t._range, e)
                        }), !0)
                    }
                }, {
                    key: "HighLight",
                    set: function(e) {
                        var t = this;
                        return Object(A.a)((function() {
                            window.APP.openApi.setFontHighlightColor(t._range, e)
                        }), !0)
                    }
                }, {
                    key: "ColorIndex",
                    set: function(e) {
                        var t = this,
                            n = Object(I.c)(e);
                        return Object(A.a)((function() {
                            window.APP.openApi.setFontColor(t._range, n)
                        }), !0)
                    }
                }, {
                    key: "Underline",
                    set: function(e) {
                        return Object(A.a)((function(t) {
                            window.APP.openApi.editApi.setUnderline({
                                underlineType: e
                            }).then(t)
                        }))
                    },
                    get: function() {
                        return window.APP.openApi.editApi.getUnderlineType()
                    }
                }, {
                    key: "StrikeThrough",
                    set: function(e) {
                        return Object(A.a)((function(t) {
                            window.APP.openApi.editApi.setStrikeThrough(e).then(t)
                        }))
                    },
                    get: function() {
                        return window.APP.openApi.editApi.getStrikeThrough()
                    }
                }, {
                    key: "UnderlineColor",
                    set: function(e) {
                        return Object(A.a)((function(t) {
                            window.APP.openApi.editApi.setUnderline({
                                underlineColor: e
                            }).then(t)
                        }))
                    },
                    get: function() {
                        return window.APP.openApi.editApi.getUnderlineColor()
                    }
                }, {
                    key: "Bold",
                    set: function(e) {
                        return Object(A.a)((function(t) {
                            window.APP.openApi.editApi.setBold(e).then(t)
                        }))
                    },
                    get: function() {
                        var e = window.APP.openApi.editApi.getBold();
                        return e === S.a.WdConstants.wdUndefined ? S.a.WdConstants.wdUndefined : e
                    }
                }, {
                    key: "Italic",
                    set: function(e) {
                        return Object(A.a)((function(t) {
                            window.APP.openApi.editApi.setItalic(e).then(t)
                        }))
                    },
                    get: function() {
                        return window.APP.openApi.editApi.getItalic()
                    }
                }, {
                    key: "Hidden",
                    set: function(e) {
                        window.APP.openApi.editApi.setHidden(e, this._range)
                    },
                    get: function() {
                        return window.APP.openApi.editApi.getHidden(this._range)
                    }
                }, {
                    key: "Scaling",
                    set: function(e) {
                        window.APP.openApi.editApi.setScaling(e, this._range)
                    },
                    get: function() {
                        return window.APP.openApi.editApi.getScaling(this._range)
                    }
                }]), t
            }(k.a)).prototype, "Name", [i], Object.getOwnPropertyDescriptor(y.prototype, "Name"), y.prototype), j(y.prototype, "Size", [o], Object.getOwnPropertyDescriptor(y.prototype, "Size"), y.prototype), j(y.prototype, "Color", [a], Object.getOwnPropertyDescriptor(y.prototype, "Color"), y.prototype), j(y.prototype, "HighLight", [s], Object.getOwnPropertyDescriptor(y.prototype, "HighLight"), y.prototype), j(y.prototype, "ColorIndex", [c], Object.getOwnPropertyDescriptor(y.prototype, "ColorIndex"), y.prototype), j(y.prototype, "Underline", [u], Object.getOwnPropertyDescriptor(y.prototype, "Underline"), y.prototype), j(y.prototype, "StrikeThrough", [l], Object.getOwnPropertyDescriptor(y.prototype, "StrikeThrough"), y.prototype), j(y.prototype, "UnderlineColor", [p], Object.getOwnPropertyDescriptor(y.prototype, "UnderlineColor"), y.prototype), j(y.prototype, "Bold", [d], Object.getOwnPropertyDescriptor(y.prototype, "Bold"), y.prototype), j(y.prototype, "Italic", [h], Object.getOwnPropertyDescriptor(y.prototype, "Italic"), y.prototype), j(y.prototype, "Hidden", [f], Object.getOwnPropertyDescriptor(y.prototype, "Hidden"), y.prototype), j(y.prototype, "Scaling", [g], Object.getOwnPropertyDescriptor(y.prototype, "Scaling"), y.prototype), b = y)) || b)
        },
        "54c6": function(e, t, n) {
            "use strict";
            var r = n("6b8d"),
                i = n.n(r),
                o = n("6633"),
                a = n.n(o),
                s = n("6c44"),
                c = n("eba9"),
                u = n("c71e"),
                l = n("223e"),
                p = u.d.DOCCharTypeFastDetecter,
                d = function() {
                    function e() {
                        i()(this, e)
                    }
                    return a()(e, null, [{
                        key: "moveToPosition",
                        value: function(e, t) {
                            return t
                        }
                    }, {
                        key: "moveNextPosition",
                        value: function(t, n) {
                            var r = arguments.length > 2 && void 0 !== arguments[2] && arguments[2],
                                i = n.position,
                                o = i,
                                a = e.getLimitedRange(t, n.position);
                            if (!a) return null;
                            if (!r) {
                                var s = t.doc.getDataLogic("final").getPapx(i);
                                if (s && s.prop && s.prop.bidi) return e.movePreviousPosition(t, n, !0)
                            }
                            var l = t.glyphpool,
                                d = a.pos + a.len,
                                h = !1,
                                f = !1,
                                g = void 0;
                            if (i < d) {
                                if ((g = l.getGlyphIterator(i)).charCode === c.q) {
                                    var b = t.doc.fields.getField(i);
                                    if ("EQ" === b.type && i >= b.begin && i < b.end) return i = b.end, g.free(), i;
                                    if ("FORMCHECKBOX" === b.type) return g.free(), b.end
                                }
                                f = !g.isVisible()
                            }
                            for (var y = window.APP.data.doc.viewSettings.getParaMarksShow(); i + 1 < d;) {
                                var v = l.glyphBuff.getEmojiCombineCharForward(i);
                                i++, g ? g.next() : g = l.getGlyphIterator(i);
                                var _ = l.glyphBuff.getCharCode(i),
                                    m = p.getUnicodeCharItem(_),
                                    w = !1;
                                if (m.usrType === u.c.usrLowSurrogates && (w = !0), !g) break;
                                if (_ !== c.q) {
                                    if (![c.e, c.f].includes(_) || g.glyphGroup.isVanish() && !y) {
                                        if (!g.isVisible() && [c.x, c.w].includes(_)) return g.free(), i + (f && h ? 1 : 0);
                                        if (!g.isVisible() && f || g.glyphGroup.isVanish() && !y) {
                                            if (i + 1 === d - 1) return o;
                                            h = !0;
                                            continue
                                        }
                                        if (g.isSeparator()) break;
                                        if (w) continue;
                                        return v ? i += v : (g.free(), i + (f && h ? 1 : 0))
                                    }
                                    return g.free(), i + (f && h ? 1 : 0)
                                }
                                var O = t.doc.fields.getField(i);
                                if ("TOC" !== O.type) return g.free(), i
                            }
                            return g && g.free(), d - 1
                        }
                    }, {
                        key: "movePreviousPosition",
                        value: function(t, n) {
                            var r = arguments.length > 2 && void 0 !== arguments[2] && arguments[2],
                                i = n.position,
                                o = e.getLimitedRange(t, n.position);
                            if (!o) return null;
                            if (!r) {
                                var a = t.doc.getDataLogic("final").getPapx(i);
                                if (a && a.prop && a.prop.bidi) return e.moveNextPosition(t, n, !0)
                            }
                            for (var s = o.pos, l = t.glyphpool, d = window.APP.data.doc.viewSettings.getParaMarksShow(), h = l.getGlyphIterator(i); i - 1 >= s;) {
                                i--;
                                var f = !(h && h.isVisible()),
                                    g = i - 1 >= 0 && l.getGlyphIterator(i - 1),
                                    b = !1;
                                if (g) {
                                    var y = l.glyphBuff.getCharCode(i - 1);
                                    if (b = !(g.isVisible() || [c.e, c.f].includes(y) && (!h.glyphGroup.isVanish() || d)), y === c.r) {
                                        var v = t.doc.fields.getField(i - 1);
                                        "FORMCHECKBOX" === v.type && (b = !1)
                                    }
                                }
                                var _ = l.glyphBuff.getEmojiCombineCharBackward(i);
                                h ? h.prev() : h = l.getGlyphIterator(i);
                                var m = l.glyphBuff.getCharCode(i),
                                    w = p.getUnicodeCharItem(m),
                                    O = !1;
                                if (w.usrType === u.c.usrLowSurrogates && (O = !0), h) {
                                    if (h.isVisible() || m !== c.x && m !== c.w) {
                                        if (f && i === s || b) continue;
                                        if (O) continue;
                                        return _ ? i -= _ : (h.free(), i)
                                    }
                                    return h.free(), i
                                }
                                break
                            }
                            return h && h.free(), o.pos
                        }
                    }, {
                        key: "moveUpPosition",
                        value: function(t, n) {
                            var r = n.pos;
                            if (!r) return null;
                            var i = {
                                    x: r.posX,
                                    y: r.posY
                                },
                                o = e.getSelContext(t, n),
                                a = o.limitedRange,
                                c = o.currentLayoutIndex,
                                u = o.subdocType,
                                p = {
                                    limitInSubdocType: u
                                };
                            [l.MainText, l.Footnote, l.Endnote].includes(u) && (p.canHitNotes = !0), t.selection.selContext.isInComment() && (p.commentId = t.selection.selContext.getCommentRcId());
                            for (var d = 2e3; d && i.y >= 0;) {
                                i.y -= 8;
                                var h = {
                                        x: i.x,
                                        y: i.y
                                    },
                                    f = s.a.hit(t, h, t.typoinfo, p);
                                if (f && !f.isFuzzyHitOnLine && (!a || f.position >= a.pos && f.position < a.pos + a.len) && Math.ceil(f.posY) < r.posY && f.line && !f.line.host.isRepeatHeaderRow) {
                                    if (null !== c && c !== f.layoutIndex) break;
                                    return f
                                }
                                d--
                            }
                            return null
                        }
                    }, {
                        key: "moveDownPosition",
                        value: function(t, n) {
                            var r = n.pos;
                            if (!r) return null;
                            var i = r.drawHeight || r.height,
                                o = {
                                    x: r.posX,
                                    y: r.posY + i
                                },
                                a = e.getSelContext(t, n),
                                c = a.limitedRange,
                                u = a.currentLayoutIndex,
                                p = a.subdocType,
                                d = {
                                    limitInSubdocType: p
                                };
                            [l.MainText, l.Footnote, l.Endnote].includes(p) && (d.canHitNotes = !0), t.selection.selContext.isInComment() && (d.commentId = t.selection.selContext.getCommentRcId());
                            for (var h = 2e3, f = t.typoinfo.allpage_height || t.typoinfo.height, g = i < 8 && i > 0 ? i : 8; h && o.y <= f;) {
                                o.y += g;
                                var b = {
                                        x: o.x,
                                        y: o.y
                                    },
                                    y = s.a.hit(t, b, t.typoinfo, d);
                                if (y && !y.isFuzzyHitOnLine && (!c || y.position >= c.pos && y.position < c.pos + c.len) && Math.floor(y.posY) > r.posY && y.line && !y.line.host.isRepeatHeaderRow) {
                                    if (null !== u && u !== y.layoutIndex) break;
                                    return y
                                }
                                h--
                            }
                            return null
                        }
                    }, {
                        key: "getLimitedRange",
                        value: function(e, t) {
                            var n = e.selection.selContext.subdocType;
                            return n === l.Footnote || n === l.Endnote ? e.doc.getSubDocRange(n) : e.doc.getLimitedRange(t)
                        }
                    }, {
                        key: "getSelContext",
                        value: function(e, t) {
                            var n = void 0,
                                r = null;
                            return e.selection.selContext.isInTextbox && (n = e.doc.getLimitedRange(t.position), r = e.selection.selContext.isInHeaderFooter ? e.selection.selContext.headerfooterLayoutIndex : null), {
                                subdocType: e.selection.selContext.subdocType,
                                limitedRange: n,
                                currentLayoutIndex: r
                            }
                        }
                    }]), e
                }();
            t.a = d
        },
        "572bf": function(e, t, n) {
            var r, i, o;
            e.exports = (o = n("f68e"), n("d813"), o.mode.CTR = (r = o.lib.BlockCipherMode.extend(), i = r.Encryptor = r.extend({
                processBlock: function(e, t) {
                    var n = this._cipher,
                        r = n.blockSize,
                        i = this._iv,
                        o = this._counter;
                    i && (o = this._counter = i.slice(0), this._iv = void 0);
                    var a = o.slice(0);
                    n.encryptBlock(a, 0), o[r - 1] = o[r - 1] + 1 | 0;
                    for (var s = 0; s < r; s++) e[t + s] ^= a[s]
                }
            }), r.Decryptor = i, r), o.mode.CTR)
        },
        5822: function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return r
            }));
            var r = {
                DEFAULT: "DEFAULT",
                SCROLLBAR: "SCROLLBAR",
                SELECTION: "SELECTION",
                TEXT: "TEXT",
                TEXT_FOOTENDNOTE_PLACEHOLDER: "TEXT_FOOTENDNOTE_PLACEHOLDER",
                COOPER_SELECTION: "COOPER_SELECTION",
                COOPER_SELECTION_SHAPE: "COOPER_SELECTION_SHAPE",
                PAGE_MARGIN_LEFT: "PAGE_MARGIN_LEFT",
                TASK_LIST: "TASK_LIST",
                NUM_LIST: "NUM_LIST",
                TABLE_TEXT: "TABLE_TEXT",
                TABLE_CELL_SELECT: "TABLE_CELL_SELECT",
                TABLE_ROW_SELECT: "TABLE_ROW_SELECT",
                TABLE_COLUMN_SELECT: "TABLE_COLUMN_SELECT",
                TABLE_ROW_RESIZE: "TABLE_ROW_RESIZE",
                TABLE_COLUMN_RESIZE: "TABLE_COLUMN_RESIZE",
                TABLE_HYPERLINK: "TABLE_HYPERLINK",
                SHAPE: "SHAPE",
                CONTROL: "CONTROL",
                SEPARATOR_LINE: "SEPARATOR_LINE",
                SHAPE_RESIZE_TL: "SHAPE_RESIZE_TL",
                SHAPE_RESIZE_TM: "SHAPE_RESIZE_TM",
                SHAPE_RESIZE_TR: "SHAPE_RESIZE_TR",
                SHAPE_RESIZE_RM: "SHAPE_RESIZE_RM",
                SHAPE_RESIZE_BR: "SHAPE_RESIZE_BR",
                SHAPE_RESIZE_BM: "SHAPE_RESIZE_BM",
                SHAPE_RESIZE_BL: "SHAPE_RESIZE_BL",
                SHAPE_RESIZE_LM: "SHAPE_RESIZE_LM",
                SHAPE_CLIP_TL: "SHAPE_CLIP_TL",
                SHAPE_CLIP_TM: "SHAPE_CLIP_TM",
                SHAPE_CLIP_TR: "SHAPE_CLIP_TR",
                SHAPE_CLIP_RM: "SHAPE_CLIP_RM",
                SHAPE_CLIP_BR: "SHAPE_CLIP_BR",
                SHAPE_CLIP_BM: "SHAPE_CLIP_BM",
                SHAPE_CLIP_BL: "SHAPE_CLIP_BL",
                SHAPE_CLIP_LM: "SHAPE_CLIP_LM",
                SHAPE_CLIP_SOURCE_TL: "SHAPE_CLIP_SOURCE_TL",
                SHAPE_CLIP_SOURCE_TM: "SHAPE_CLIP_SOURCE_TM",
                SHAPE_CLIP_SOURCE_TR: "SHAPE_CLIP_SOURCE_TR",
                SHAPE_CLIP_SOURCE_RM: "SHAPE_CLIP_SOURCE_RM",
                SHAPE_CLIP_SOURCE_BR: "SHAPE_CLIP_SOURCE_BR",
                SHAPE_CLIP_SOURCE_BM: "SHAPE_CLIP_SOURCE_BM",
                SHAPE_CLIP_SOURCE_BL: "SHAPE_CLIP_SOURCE_BL",
                SHAPE_CLIP_SOURCE_LM: "SHAPE_CLIP_SOURCE_LM",
                SHAPE_ADJUSTHANDLER_1: "SHAPE_ADJUSTHANDLER_1",
                SHAPE_ADJUSTHANDLER_2: "SHAPE_ADJUSTHANDLER_2",
                SHAPE_ADJUSTHANDLER_3: "SHAPE_ADJUSTHANDLER_3",
                SHAPE_ADJUSTHANDLER_4: "SHAPE_ADJUSTHANDLER_4",
                SHAPE_ADJUSTHANDLER_5: "SHAPE_ADJUSTHANDLER_5",
                SHAPE_ADJUSTHANDLER_6: "SHAPE_ADJUSTHANDLER_6",
                SHAPE_ADJUSTHANDLER_7: "SHAPE_ADJUSTHANDLER_7",
                SHAPE_ADJUSTHANDLER_8: "SHAPE_ADJUSTHANDLER_8",
                SHAPE_ADJUSTHANDLER_9: "SHAPE_ADJUSTHANDLER_9",
                HYPERLINK: "HYPERLINK",
                TEXTFRAME: "TEXTFRAME",
                TEXTBOX_PAGE: "TEXTBOX_PAGE",
                TEXTBOX_PADDING: "TEXTBOX_PADDING",
                TICKCHAR: "TICKCHAR",
                TICKCHAR_TICK: "TICKCHAR_TICK",
                TICKCHAR_UNTICK: "TICKCHAR_UNTICK",
                FORMFIELD_CHECKBOX: "FORMFIELD_CHECKBOX"
            }
        },
        "584f": function(e, t, n) {
            "use strict";
            var r = n("6b8d"),
                i = n.n(r),
                o = n("6633"),
                a = n.n(o),
                s = n("4e76"),
                c = n("bb4a"),
                u = n("4dc5"),
                l = n("2916"),
                p = n("223e"),
                d = n("e145"),
                h = function() {
                    function e() {
                        i()(this, e)
                    }
                    return a()(e, null, [{
                        key: "getHotspot",
                        value: function(e) {
                            var t = e.header,
                                n = e.footer,
                                r = e.outer_rect,
                                i = d.a.getLayoutCorner(e),
                                o = i.left_top_corner,
                                a = i.right_top_corner,
                                c = i.left_bottom_corner,
                                u = i.right_bottom_corner,
                                l = t && t.rect ? Math.max(t.rect.bottom, o.y) : o.y,
                                p = s.a.initByRawRect({
                                    left: o.x,
                                    right: a.x,
                                    top: 0,
                                    bottom: l
                                }),
                                h = n && n.rect ? Math.min(n.rect.top, c.y) : c.y;
                            return {
                                header_hotspot: p,
                                footer_hotspot: s.a.initByRawRect({
                                    left: c.x,
                                    right: u.x,
                                    top: h,
                                    bottom: r.height
                                })
                            }
                        }
                    }, {
                        key: "getAbsoluteHotspot",
                        value: function(t) {
                            var n = e.getHotspot(t),
                                r = n.header_hotspot,
                                i = n.footer_hotspot,
                                o = t.outer_rect.origin;
                            return {
                                header_absl_hotspot: s.a.addDeepOffset(r, o),
                                footer_absl_hotspot: s.a.addDeepOffset(i, o)
                            }
                        }
                    }]), e
                }(),
                f = n("5a55"),
                g = n("5822"),
                b = n("0d4b"),
                y = n("62bc"),
                v = n("47b2"),
                _ = function() {
                    function e() {
                        i()(this, e)
                    }
                    return a()(e, null, [{
                        key: "hitReadModeHeaderFooter",
                        value: function(t, n, r, i, o) {
                            var a = e.hit(n, r);
                            return e.fireHit(a, o), a
                        }
                    }, {
                        key: "fireHit",
                        value: function(e, t) {
                            var n = e.where,
                                r = e.bound,
                                i = t && t.event && "mousemove" === t.event.type;
                            if (!window.APP.isReadOnly() && i) {
                                var o = n !== f.a.None,
                                    a = n === f.a.Hit_On_Header,
                                    s = t.event,
                                    l = {
                                        pos: {
                                            x: s.clientX,
                                            y: s.clientY
                                        },
                                        bound: r,
                                        isShow: o,
                                        isHeader: a
                                    };
                                c.a.dispatchEvent(u.a.HEADER_FOOTER.SHOW_HIT_TIP, {
                                    affair: "showHitTip",
                                    params: l
                                })
                            }
                        }
                    }, {
                        key: "hit",
                        value: function(e, t) {
                            var n = {
                                    where: f.a.None,
                                    pos: e,
                                    bound: {
                                        x: t.view.width,
                                        y: t.view.height
                                    },
                                    layout: t
                                },
                                r = h.getAbsoluteHotspot(t),
                                i = r.header_absl_hotspot,
                                o = r.footer_absl_hotspot;
                            if (s.a.pointInRect(e, i)) n.where = f.a.Hit_On_Header;
                            else if (s.a.pointInRect(e, o)) n.where = f.a.Hit_On_Footer;
                            else if (t.getTextFrameInHeaderFooter)
                                for (var a = t.getTextFrameInHeaderFooter(), c = t.header && t.header.range, u = t.footer && t.footer.range, l = a.length - 1; l >= 0; --l) {
                                    var p = a[l],
                                        d = s.a.addDeepOffset(p.rect, t.outer_rect.origin);
                                    if (s.a.pointInRect(e, d)) {
                                        var g = p.snippetPack.range;
                                        if (c && g.pos >= c.pos && g.pos < c.pos + c.len) {
                                            n.where = f.a.Hit_On_Header;
                                            break
                                        }
                                        if (u && g.pos >= u.pos && g.pos < u.pos + u.len) {
                                            n.where = f.a.Hit_On_Footer;
                                            break
                                        }
                                    }
                                }
                            return n
                        }
                    }, {
                        key: "hasTextFrame",
                        value: function(e) {
                            return e.layers && e.layers.textframes && e.layers.textframes.length > 0
                        }
                    }, {
                        key: "enterTextFrameContext",
                        value: function(e, t) {
                            for (var n = e.length - 1; n >= 0; --n) e[n].isCoorSystem && t.enter(e[n])
                        }
                    }, {
                        key: "exitTextFrameContext",
                        value: function(e, t) {
                            for (var n = e.length - 1; n >= 0; --n) e[n].isCoorSystem && t.exit()
                        }
                    }, {
                        key: "hitInTextFrame",
                        value: function(t, n, r, i, o) {
                            var a = r.outer_rect,
                                c = {
                                    x: n.x - a.left,
                                    y: n.y - a.top
                                },
                                u = Number.MAX_SAFE_INTEGER,
                                d = !1;
                            (void 0 !== r.header && (u = s.a.distanceFromPointToRect(c, r.header.rect)), void 0 !== r.footer) && (s.a.distanceFromPointToRect(c, r.footer.rect) < u && (d = !0));
                            if (u === Number.MAX_SAFE_INTEGER) return !1;
                            for (var h = r.getTextFrameInHeaderFooter(), f = h.length - 1; f >= 0; --f) {
                                for (var v = function(e) {
                                        return e.parent ? e.parent : e.isScene() ? e.upper : null
                                    }, _ = v(h[f]), m = h[f].rect, w = [], O = {
                                        x: 0,
                                        y: 0
                                    }; _.layoutType != b.c.LayoutPage;) w.push(_), O.x += _.rect.left, O.y += _.rect.top, _ = v(_);
                                if (c.x >= m.left + O.x - y.k.MARGIN && c.x <= m.right + O.x && c.y >= m.top + O.y && c.y <= m.bottom + O.y) {
                                    var C = {
                                            x: c.x - m.left - O.x,
                                            y: c.y - m.top - O.y
                                        },
                                        P = h[f],
                                        E = P.snippetPack,
                                        k = void 0;
                                    if (E && (e.enterTextFrameContext(w, o), o.enter(P), k = l.a.hit(t, C, E, i, o), o.exit(), e.exitTextFrameContext(w, o), i.type || (i.type = g.a.TEXTFRAME), k)) return i.isInFooter = d, i.subDocType = p.MainText, i.layoutPos.x += m.left + O.x, i.layoutPos.y += m.top + O.y, k
                                }
                            }
                            return !1
                        }
                    }, {
                        key: "hasTextbox",
                        value: function(e, t) {
                            var n = e.getTextboxInHeaderFooter();
                            if (n && n.length > 0) return !0;
                            var r = t.selection.selShapes,
                                i = [];
                            return r && r.forEach((function(e) {
                                var t = e.topShape;
                                t.isGroup && function e(t) {
                                    t.childShapes.forEach((function(t) {
                                        t.isGroup ? e(t) : t.has_textbox && i.push(t)
                                    }))
                                }(t)
                            })), i.length
                        }
                    }, {
                        key: "hitEditModeHeaderFooter",
                        value: function(t, n, r, i, o) {
                            var a = void 0;
                            e.hasTextFrame(r) && (a = e.hitInTextFrame(t, n, r, i, o));
                            var c = void 0 === o.limitInSubdocType || o.limitInSubdocType === p.TextboxInHF;
                            if (a || c && (a = v.a.hitShapes(t, n, r, i, o, !0, !1)), a) return a;
                            var u = r.outer_rect,
                                d = {
                                    x: n.x - u.left,
                                    y: n.y - u.top
                                },
                                h = Number.MAX_SAFE_INTEGER,
                                f = !1;
                            if (void 0 !== r.header && (h = s.a.distanceFromPointToRect(d, r.header.rect)), void 0 !== r.footer && s.a.distanceFromPointToRect(d, r.footer.rect) < h && (f = !0), h === Number.MAX_SAFE_INTEGER) return !1;
                            var g = f ? r.footer : r.header,
                                b = l.a.hit(t, d, g, i, o);
                            if (b) {
                                if (i.isInFooter = f, i.subDocType = p.HeaderFooter, i.isFuzzyHit && c) {
                                    var y = Object.assign({}, i);
                                    y.layoutPos = Object.assign({}, i.layoutPos), a = v.a.hitShapes(t, n, r, i, o, !0, !0), b && Object.assign(i, y)
                                }
                                return !0
                            }
                            return !1
                        }
                    }]), e
                }();
            t.a = _
        },
        "59c9": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("be48")]).then(n.bind(null, "1b69")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "5a55": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return r
            }));
            var r = {
                None: 0,
                Hit_On_Header: 1,
                Hit_On_Footer: 2
            }
        },
        "5a59": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("4966")]).then(n.bind(null, "229f")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "5ab1": function(e, t, n) {
            "use strict";
            n.d(t, "b", (function() {
                return a
            })), n.d(t, "e", (function() {
                return c
            })), n.d(t, "d", (function() {
                return u
            })), n.d(t, "f", (function() {
                return l
            })), n.d(t, "a", (function() {
                return p
            })), n.d(t, "h", (function() {
                return d
            })), n.d(t, "g", (function() {
                return h
            })), n.d(t, "c", (function() {
                return f
            }));
            var r, i = n("0d77"),
                o = n("a96d"),
                a = "wps",
                s = "/api/v3/kai/aigc/file/".concat(window.urlFileId),
                c = "".concat(s, "/content/stream/proxy/session/stream?source=").concat(a, "&with_privilege_warning=true"),
                u = "".concat(s, "/content/http/proxy"),
                l = "/api/v3/kai/aigc/vector/http/proxy",
                p = {
                    PRODUCT_NAME: "AIGC-GATEWAY-PRODUCT-NAME",
                    INTENTION_CODE: "AIGC-GATEWAY-INTENTION-CODE"
                },
                d = ((r = {})[p.PRODUCT_NAME] = i.c, r[p.INTENTION_CODE] = o.b[o.a.Privilege], r),
                h = "scene=weboffice&client_type=".concat(i.a, "&source=").concat(a),
                f = {
                    ADD: "add",
                    FINISH: "finish"
                }
        },
        "67d6": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("44c5")]).then(n.bind(null, "5755")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "6c44": function(e, t, n) {
            "use strict";
            var r = n("6b8d"),
                i = n.n(r),
                o = n("6633"),
                a = n.n(o),
                s = n("2916"),
                c = function() {
                    function e() {
                        i()(this, e)
                    }
                    return a()(e, null, [{
                        key: "hit",
                        value: function(t, n, r, i, o) {
                            o.enter(r);
                            var a = e.hitMobilePage(t, n, r, i, o);
                            return o.exit(), a
                        }
                    }, {
                        key: "hitMobilePage",
                        value: function(e, t, n, r, i) {
                            return !!s.a.hit(e, t, n.page, r, i) && (r.pageIdx = 0, !0)
                        }
                    }]), e
                }(),
                u = n("223e"),
                l = n("5822"),
                p = n("2fb0"),
                d = n("4e76"),
                h = n("4d97"),
                f = function() {
                    function e() {}
                    return e.hitEmbed = function(e, t, n) {
                        var r = t.line,
                            i = t.glyphGroupInfo,
                            o = t.innerPos,
                            a = t.shapeForMath,
                            s = i.shape || a,
                            c = s.id,
                            u = s.isLoaded,
                            h = s.shape_tree_type,
                            f = s.viewPage,
                            g = s.textpage,
                            b = s.rect,
                            y = s.isSeparatorLine,
                            v = f.rect,
                            _ = f._drawingOffset,
                            m = p.a.transvertPositionFromNode2Target(g, f),
                            w = i.beginOffset + r.range.pos,
                            O = d.a.initByRawRect(b),
                            C = d.a.initByOriginAndSize({
                                x: v.left + O.left + m.x - _.x,
                                y: v.top + O.top + m.y
                            }, {
                                width: O.width,
                                height: O.height
                            });
                        if (y && (O.offset(-8, -10), O.addSize({
                                width: 16,
                                height: 20
                            })), o.x >= O.left && o.x <= O.right && o.y >= O.top && o.y <= O.bottom) {
                            var P = e.shapeManager.getSourceUrl(h, c),
                                E = e.shapeManager.shapeMap.getSha1(h, c);
                            return t.type = l.a.SHAPE, t.shapeInfo = {
                                id: c,
                                gcp: w,
                                src: P,
                                sha1: E,
                                isLoaded: u,
                                shapeTreeType: h,
                                rect: C,
                                shapeData: s.anchor.shapeData,
                                shape: s,
                                isHitOnShape: !0,
                                isEmbedding: !0
                            }, t.isWebshape = s && s.isWebshape, t.webshapeUrl = s && s.webshapeUrl, !0
                        }
                        return !1
                    }, e.hitDrawing = function(e, t, n, r) {
                        var i = n.view,
                            o = n && n.layers && n.layers.getShapeCards ? n.layers.getShapeCards() : [];
                        if (!(o.length <= 0)) {
                            var a = e.shapeManager._shapeRenderInfo;
                            return o.some((function(o) {
                                var s = o.id;
                                if (!a[s]) return !1;
                                var c = a[s],
                                    u = c.rect,
                                    p = c.isLoaded,
                                    f = c.sha1,
                                    g = c.coor,
                                    b = n.rect.left + g.x + i._viewOffset.x,
                                    y = n.rect.top + g.y + i._viewOffset.y,
                                    v = d.a.initByOriginAndSize({
                                        x: u.left + b,
                                        y: u.top + y
                                    }, {
                                        width: u.width,
                                        height: u.height
                                    });
                                if (t.x >= u.left && t.x <= u.right && t.y >= u.top && t.y <= u.bottom) {
                                    var _ = o.anchor,
                                        m = _.pos,
                                        w = _.shapeData,
                                        O = e.shapeManager.getSourceUrl(o.shape_tree_type, s);
                                    return r.type = l.a.SHAPE, r.shapeInfo = {
                                        gcp: m,
                                        id: s,
                                        src: O,
                                        shape: o,
                                        isLoaded: p,
                                        sha1: f,
                                        shapeData: w,
                                        shapeTreeType: h.d,
                                        rect: v,
                                        isHitOnShape: !0,
                                        isEmbedding: !1
                                    }, r.isWebshape = o && o.isWebshape, r.webshapeUrl = o && o.webshapeUrl, !0
                                }
                                return !1
                            }))
                        }
                    }, e
                }(),
                g = function() {
                    function e() {
                        i()(this, e)
                    }
                    return a()(e, null, [{
                        key: "hit",
                        value: function(t, n, r, i) {
                            i.hitEmbed = function(e, n) {
                                return f.hitEmbed(t, e, n)
                            }, i.enter(r);
                            var o = e.hitView(t, n, r, i);
                            return i.exit(), o
                        }
                    }, {
                        key: "hitView",
                        value: function(e, t, n, r) {
                            var i = {},
                                o = !1;
                            t.y -= n.viewOffset.y, t.y < n.verticalPadding && (window.APP.isWebMode() && t.y > 0 && (o = !0), t.y = n.verticalPadding);
                            var a = n.hitViewPage(t.y);
                            if (a) {
                                t.x -= n.viewOffset.x;
                                var s = a.page;
                                return t.x -= s.rect.left - s._drawingOffset.x, t.y -= s.rect.top, !!c.hit(e, t, s, i, r) && (i.layoutIndex = s.layout_index, i.subDocType = u.MainText, i.pos = t, o && (i.hitFileName = !0), (i.isFuzzyHitOnLine || i.isFuzzyHit) && f.hitDrawing(e, t, s, i), i)
                            }
                        }
                    }]), e
                }(),
                b = n("ead0"),
                y = n("b5e8"),
                v = n("9ce5"),
                _ = function() {
                    function e() {
                        i()(this, e)
                    }
                    return a()(e, null, [{
                        key: "hit",
                        value: function(e, t, n, r, i) {
                            for (var o = Number.MAX_SAFE_INTEGER, a = -1, s = 0, c = window.APP.isMultiPageMode ? e.typoinfo.maxPagePerRow : 3, u = 0; u < e.typoinfo.pageCount; ++u) {
                                var l = e.typoinfo.getLayoutPageCache(u, y.b.SKIP);
                                if (!l) return !1;
                                if (e.typoinfo.isLayoutPageAvailable(l)) {
                                    var p = l.outer_rect,
                                        h = d.a.distanceFromPointToRect(t, p);
                                    if (h < o) {
                                        if (o = h, a = u, s = 0, 0 === h) break
                                    } else ++s;
                                    if (s == c) break
                                }
                            }
                            if (-1 == a) return !1;
                            var f = n[a],
                                g = f;
                            if (e.selection.selContext.isInHeaderFooter) {
                                if (!f.decorativePage) return !1;
                                g = f.decorativePage
                            }
                            if (f instanceof v.a) return e.typoinfo.queryRangeForPage(f.layout_index, f.layout_index), !1;
                            if (!e.typoinfo.isLayoutPageAvailable(g)) return !1;
                            var _ = b.a.hit(e, t, g, r, i);
                            return _ && (r.layoutIndex = a, r.isFuzzyHit = 0 != o || r.isFuzzyHit), _
                        }
                    }]), e
                }(),
                m = function() {
                    function e() {
                        i()(this, e)
                    }
                    return a()(e, null, [{
                        key: "hit",
                        value: function(e, t, n, r, i) {
                            i.enter(n);
                            var o = s.a.hit(e, t, n.page, r, i);
                            return i.exit(), o
                        }
                    }]), e
                }(),
                w = n("ea18"),
                O = function() {
                    function e() {
                        i()(this, e)
                    }
                    return a()(e, null, [{
                        key: "hitView",
                        value: function(e, t, n, r) {
                            var i = {},
                                o = n.getCommentPage(r.commentId),
                                a = {
                                    x: t.x - n.horizontalPadding,
                                    y: t.y - n.verticalPadding
                                };
                            return !(Object(w.f)() || !o) && (!!m.hit(e, a, o, i, r) && (i.pos = t, i.isInComment = !0, i.subDocType = u.Comment, i))
                        }
                    }, {
                        key: "hit",
                        value: function(t, n, r, i) {
                            var o = r.getCommentView(i.commentId);
                            i.enter(o);
                            var a = e.hitView(t, n, o, i);
                            return i.exit(), a
                        }
                    }]), e
                }(),
                C = n("0e2a"),
                P = n("85eb"),
                E = function() {
                    function e() {
                        i()(this, e)
                    }
                    return a()(e, null, [{
                        key: "hit",
                        value: function(e, t, n, r) {
                            var i = new C.a({
                                mode: P.b,
                                logColor: {
                                    color1: "red",
                                    color2: "blue"
                                }
                            });
                            if (r && Object.assign(i, r), e.selection.selContext.isInComment()) return O.hit(e, t, n, i);
                            if (window.APP.isPCMode() || window.APP.isPaginationMode()) {
                                var o = {};
                                return _.hit(e, t, n.layout_pages, o, i) && o
                            }
                            return g.hit(e, t, n, i)
                        }
                    }]), e
                }();
            t.a = E
        },
        "6d70": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return h
            }));
            var r = n("ef68"),
                i = n("f1a6"),
                o = function() {
                    function e() {
                        this.queue = []
                    }
                    return e.prototype.add = function(e) {
                        var t = this;
                        return new Promise((function(n) {
                            t.queue.push({
                                resolve: n,
                                isPending: !0,
                                isResolved: !1
                            });
                            var r = t.queue.length - 1;
                            t.processQueue(e, r)
                        }))
                    }, e.prototype.processQueue = function(e, t) {
                        return Object(r.__awaiter)(this, void 0, void 0, (function() {
                            var n, i, o, a, s, c, u, l;
                            return Object(r.__generator)(this, (function(r) {
                                switch (r.label) {
                                    case 0:
                                        n = null, r.label = 1;
                                    case 1:
                                        return r.trys.push([1, 3, , 4]), [4, e];
                                    case 2:
                                        return n = r.sent(), [3, 4];
                                    case 3:
                                        return i = r.sent(), console.error("PromiseQueue error: ", i), [3, 4];
                                    case 4:
                                        for (this.queue[t].isPending = !1, this.queue[t].result = n, o = 0; o < this.queue.length; o++) {
                                            if (a = this.queue[o] || {}, s = a.isPending, c = a.isResolved, u = a.resolve, l = a.result, s) return [2];
                                            c || (this.queue[o].isResolved = !0, null == u || u(l))
                                        }
                                        return [2]
                                }
                            }))
                        }))
                    }, e.prototype.clearQueue = function() {
                        this.queue = []
                    }, e
                }(),
                a = n("a703"),
                s = n("66ed"),
                c = n("6e64"),
                u = n("5efb"),
                l = n("a042"),
                p = n("2c4e"),
                d = function() {
                    var e = function() {};
                    return {
                        promise: new Promise((function(t) {
                            e = t
                        })),
                        promiseResolveFun: e
                    }
                },
                h = new(function(e) {
                    function t() {
                        var t = e.call(this) || this;
                        return t.hasSendBeginCommand = !1, t.promiseQueue = new o, t.highlightIds = [], t
                    }
                    return Object(r.__extends)(t, e), t.prototype.begin = function(t, n) {
                        e.prototype.begin.call(this, t, n), this.hasSendBeginCommand = !1, this.diffPromise = Promise.resolve(), this.sendAigcPromise = Promise.resolve(), this.removeAIHighlight(), this.highlightIds = [], this.fromLui = !1, this.kdcExtractOption = void 0, this.isCrossRange = !1, this.serviceContent = "", this.beforeRange = t, this.isUnMount = !1
                    }, t.prototype.start = function(t) {
                        var n = this;
                        return c.a.dispatchEvent(c.a.ai.AI_CONTENT_DIFF_STATUS, {
                            status: s.D.START
                        }), e.prototype.start.call(this, t).then((function(e) {
                            return Object(r.__awaiter)(n, void 0, void 0, (function() {
                                var t, n, o, a, u, d;
                                return Object(r.__generator)(this, (function(h) {
                                    switch (h.label) {
                                        case 0:
                                            return t = null, "finish" !== e.status ? [3, 2] : [4, window.APP.editor.ai.copilotEndStreamImport()];
                                        case 1:
                                            return t = h.sent(), [3, 4];
                                        case 2:
                                            return [4, window.APP.editor.ai.copilotStopStreamImport()];
                                        case 3:
                                            t = h.sent(), h.label = 4;
                                        case 4:
                                            return t && t.highlightRanges && this.setAIHighlight(t.highlightRanges || []), [4, window.APP.editor.ai.copilotStateChange({
                                                state: i.b.AIGC_DiffEnd,
                                                fromLui: !!this.fromLui
                                            })];
                                        case 5:
                                            return n = h.sent() || {}, o = (n || {}).isModified, a = void 0 === o || o, u = (null == e ? void 0 : e.hasInserted) && a, (d = (null == e ? void 0 : e.hasInserted) && !a && "finish" === e.status) && (p.default.dispatchEvent(p.default.names.AI.ON_TRIGGER_AI_PROCESS_LOADING, {
                                                isShow: !0,
                                                status: l.a.Finished,
                                                text: _i18n("", "No changes made by AI. The content is at its best.", "3zmzno")
                                            }), c.a.dispatchEvent(c.a.ai.AI_CONTENT_PANEL_VISIBLE_CHANGE, {
                                                visible: !1
                                            })), c.a.dispatchEvent(c.a.ai.AI_CONTENT_DIFF_STATUS, {
                                                status: s.D.FINISH,
                                                needScrollIntoView: !d
                                            }), [2, Object(r.__assign)(Object(r.__assign)({}, e), {
                                                hasInserted: u
                                            })]
                                    }
                                }))
                            }))
                        }))
                    }, t.prototype.sendAIGCPiece = function(e, t, n) {
                        return Object(r.__awaiter)(this, void 0, void 0, (function() {
                            var o, a, s, c, l, p, h, f, g, b, y, v, _, m, w, O, C, P, E, k, T, x, A, S, I;
                            return Object(r.__generator)(this, (function(r) {
                                switch (r.label) {
                                    case 0:
                                        return [4, this.diffPromise];
                                    case 1:
                                        return r.sent(), t !== i.c.AICG_Reply ? [2, {
                                            success: !0
                                        }] : (o = this.getProcessData(), a = (null == n ? void 0 : n.range) || o.range, s = (null == n ? void 0 : n.type) || o.aiResultType, c = (null == n ? void 0 : n.style) || o.aiStyle, l = (null == n ? void 0 : n.kdcExtractOption) || this.kdcExtractOption, p = d(), h = p.promise, f = p.promiseResolveFun, this.sendAigcPromise = h, (g = !this.hasSendBeginCommand) ? (this.hasSendBeginCommand = !0, b = window.APP.data.selection.getNormalRange() || {}, y = b.pos, v = b.len, _ = y + v, window.APP.data.selection.setPosition(_, _), this.isNeedDiff() ? [4, (null === (I = (S = this.copilotPlugin).getOperators) || void 0 === I ? void 0 : I.call(S)).diffOperator.start()] : [3, 3]) : [3, 5]);
                                    case 2:
                                        r.sent(), r.label = 3;
                                    case 3:
                                        return [4, window.APP.editor.ai.copilotStateChange({
                                            state: i.b.AIGC_DiffStart,
                                            kdcExtractOption: l,
                                            fromLui: !!this.fromLui
                                        })];
                                    case 4:
                                        r.sent(), r.label = 5;
                                    case 5:
                                        return m = this.beforeRange || a, w = this.isCrossRange && (a.pos !== m.pos || a.len !== m.len), O = null, g || !w ? [3, 7] : [4, window.APP.editor.ai.copilotEndStreamImport()];
                                    case 6:
                                        O = r.sent(), r.label = 7;
                                    case 7:
                                        return g || w ? [4, window.APP.editor.ai.copilotBeginStreamImport({
                                            type: s,
                                            style: c,
                                            diffFlag: Object(u.f)(this.copilotPlugin),
                                            range: a
                                        })] : [3, 9];
                                    case 8:
                                        r.sent(), r.label = 9;
                                    case 9:
                                        return [4, window.APP.editor.ai.copilotStreamImport(e)];
                                    case 10:
                                        return C = r.sent(), f(), this.setSendStatus(!0), this.setHasAIContent(!0), this.serviceContent = (this.serviceContent || "") + e, this.beforeRange = a, E = (P = C || {}).success, k = P.originContent, T = P.replyContent, x = P.highlightRanges, A = (O || {}).highlightRanges, this.setAIHighlight(x || A || []), this.isNeedDiff() && E && k && T && this.queryOriginalContent({
                                            originContent: k,
                                            replyContent: T
                                        }), [2, C]
                                }
                            }))
                        }))
                    }, t.prototype.queryOriginalContent = function(e) {
                        return Object(r.__awaiter)(this, arguments, void 0, (function(e) {
                            var t, n, i = this,
                                o = e.originContent,
                                a = e.replyContent;
                            return Object(r.__generator)(this, (function(e) {
                                switch (e.label) {
                                    case 0:
                                        return [4, (null === (n = this.copilotPlugin) || void 0 === n ? void 0 : n.getOperators()).diffOperator.add({
                                            fragment: a,
                                            content: o
                                        })];
                                    case 1:
                                        return t = e.sent().promise, this.promiseQueue.add(t).then((function(e) {
                                            return Object(r.__awaiter)(i, void 0, void 0, (function() {
                                                var t, n, i, o, c, u, l, p, h;
                                                return Object(r.__generator)(this, (function(r) {
                                                    switch (r.label) {
                                                        case 0:
                                                            return [4, this.sendAigcPromise];
                                                        case 1:
                                                            return r.sent(), (t = this.getProcessData().state) === s.D.FINISH || t === s.D.ABORT ? (this.promiseQueue.clearQueue(), [2]) : (n = d(), i = n.promise, o = n.promiseResolveFun, this.diffPromise = i, c = null === (h = null === (p = null === (l = null == e ? void 0 : e.data) || void 0 === l ? void 0 : l.message_data) || void 0 === p ? void 0 : p.content) || void 0 === h ? void 0 : h.full, u = {
                                                                originContent: c,
                                                                replyContent: a
                                                            }, [4, window.APP.editor.ai.copilotDiffRelationReply(u)]);
                                                        case 2:
                                                            return r.sent(), o(), [2]
                                                    }
                                                }))
                                            }))
                                        })), [2]
                                }
                            }))
                        }))
                    }, t.prototype.insertAIGC = function() {
                        return Object(r.__awaiter)(this, void 0, void 0, (function() {
                            return Object(r.__generator)(this, (function(e) {
                                return [2, !0]
                            }))
                        }))
                    }, t.prototype.setAIHighlight = function(e) {
                        this.isUnMount || (this.removeAIHighlight(), 0 !== e.length && (this.highlightIds = window.APP.customRenderManager.highlight.setHighlightGroup(e.map((function(e) {
                            return [{
                                pos: e.start,
                                len: e.end - e.start,
                                color: "rgba(156, 117, 240, 0.15)"
                            }]
                        })))))
                    }, t.prototype.removeAIHighlight = function() {
                        this.highlightIds.length > 0 && (window.APP.customRenderManager.highlight.removeRangesById(this.highlightIds), this.highlightIds = [])
                    }, t.prototype.isNeedDiff = function() {
                        return !this.fromLui && this.modifyMode && this.copilotPlugin
                    }, t.prototype.setCopilotPlugin = function(e) {
                        this.copilotPlugin = e
                    }, t.prototype.setModifyMode = function(e) {
                        this.modifyMode = e
                    }, t.prototype.setKdcExtractOption = function(e) {
                        this.kdcExtractOption = e
                    }, t.prototype.setFromLui = function(e) {
                        this.fromLui = e
                    }, t.prototype.setIsCrossRange = function(e) {
                        this.isCrossRange = e || !1
                    }, t.prototype.unMount = function() {
                        this.isUnMount = !0, this.removeAIHighlight()
                    }, Object.defineProperty(t.prototype, "content", {
                        get: function() {
                            return this.serviceContent || ""
                        },
                        enumerable: !1,
                        configurable: !0
                    }), t.prototype.on = function() {}, t.prototype.off = function() {}, t
                }(a.a))
        },
        "71cb": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return r
            }));
            var r = {
                wpsUnderlineNone: 0,
                wpsUnderlineSingle: 1,
                wpsUnderlineWords: 2,
                wpsUnderlineDouble: 3,
                wpsUnderlineDotted: 4,
                wpsUnderlineThick: 6,
                wpsUnderlineDash: 7,
                wpsUnderlineDotDash: 9,
                wpsUnderlineDotDotDash: 10,
                wpsUnderlineWavy: 11,
                wpsUnderlineWavyHeavy: 27,
                wpsUnderlineDottedHeavy: 20,
                wpsUnderlineDashHeavy: 23,
                wpsUnderlineDotDashHeavy: 25,
                wpsUnderlineDotDotDashHeavy: 26,
                wpsUnderlineDashLong: 39,
                wpsUnderlineDashLongHeavy: 55,
                wpsUnderlineWavyDouble: 43
            }
        },
        "721d": function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), n("d813"), r.mode.CFB = function() {
                var e = r.lib.BlockCipherMode.extend();

                function t(e, t, n, r) {
                    var i, o = this._iv;
                    o ? (i = o.slice(0), this._iv = void 0) : i = this._prevBlock, r.encryptBlock(i, 0);
                    for (var a = 0; a < n; a++) e[t + a] ^= i[a]
                }
                return e.Encryptor = e.extend({
                    processBlock: function(e, n) {
                        var r = this._cipher,
                            i = r.blockSize;
                        t.call(this, e, n, i, r), this._prevBlock = e.slice(n, n + i)
                    }
                }), e.Decryptor = e.extend({
                    processBlock: function(e, n) {
                        var r = this._cipher,
                            i = r.blockSize,
                            o = e.slice(n, n + i);
                        t.call(this, e, n, i, r), this._prevBlock = o
                    }
                }), e
            }(), r.mode.CFB)
        },
        "722b": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("7fe7")]).then(n.bind(null, "4d8b")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        7255: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("33d6")]).then(n.bind(null, "e52f")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "73e8": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return H
            })), n.d(t, "b", (function() {
                return E
            })), n.d(t, "c", (function() {
                return p
            }));
            var r = n("ef68"),
                i = n("bc33"),
                o = n("3ae2"),
                a = {
                    product: "KDOCS",
                    component: "otl",
                    client_type: "kdocs-web"
                },
                s = {
                    "X-Device-Id": "kdocs-web",
                    "X-Client-Ver": "1.0.0"
                },
                c = {
                    composition_key: "WPS-AI-COMMON-COMPOSITION",
                    composition_ver: "1.0.0"
                },
                u = {
                    platformInfo: a,
                    commonHeader: s,
                    compositionData: c,
                    auditScene: "drive-ap-pc"
                },
                l = function(e, t, n) {
                    return void 0 === n && (n = "/api/v3/kai/instruction/proxy/http"), {
                        path: e,
                        data: t,
                        baseUrl: n,
                        headers: Object(r.__assign)({
                            "Content-Type": "application/json",
                            "X-Client-Chan": a.component,
                            "X-Client-Request-ID": "".concat(Date.now(), "_").concat(Object(o.a)(12)),
                            "X-Component": a.component,
                            "X-Product": a.product
                        }, s),
                        method: "POST"
                    }
                },
                p = function(e) {
                    Object(i.a)(u, e)
                },
                d = n("e0ac"),
                h = n("6d16"),
                f = n.n(h),
                g = n("4a0c"),
                b = n.n(g),
                y = n("f63e"),
                v = n.n(y),
                _ = n("314a"),
                m = n.n(_),
                w = n("3ff0"),
                O = n.n(w),
                C = function(e) {
                    return Object(r.__awaiter)(void 0, void 0, void 0, (function() {
                        return Object(r.__generator)(this, (function(e) {
                            return [2]
                        }))
                    }))
                },
                P = function() {
                    for (var e = [], t = 0; t < arguments.length; t++) e[t] = arguments[t];
                    return Object(r.__awaiter)(void 0, void 0, void 0, (function() {
                        return Object(r.__generator)(this, (function(t) {
                            return [2, C.apply(void 0, e)]
                        }))
                    }))
                },
                E = function(e) {
                    C = e, P.onLoad = e.onLoad, P.onError = e.onError
                },
                k = {},
                T = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"],
                x = {},
                A = function() {
                    return k.expires
                };

            function S(e) {
                Object.assign(k, e);
                var t = I(T, 32),
                    n = I(T, 16),
                    r = {
                        private_key: t,
                        iv: n
                    };
                x["Encryption-Parameters"] = function(e) {
                    var t = v.a.parse(k.publicKey).toString(b.a),
                        n = new f.a;
                    n.setPublicKey(t);
                    var r = n.encrypt(e);
                    if (!r) throw new Error("RSA encrypt failed");
                    return r
                }(JSON.stringify(r)), x.key = b.a.parse(t), x.iv = b.a.parse(n)
            }

            function I(e, t) {
                for (var n = "", r = 0; r < t; r++) {
                    n += e[Math.ceil(Math.random() * (e.length - 1))]
                }
                return n
            }

            function j(e) {
                if (void 0 !== e) {
                    var t = m.a.encrypt(e, x.key, {
                        iv: x.iv,
                        padding: O.a
                    });
                    return v.a.stringify(t.ciphertext)
                }
            }

            function R(e) {
                return Object(r.__awaiter)(this, void 0, void 0, (function() {
                    var t, n, i, o;
                    return Object(r.__generator)(this, (function(a) {
                        switch (a.label) {
                            case 0:
                                return t = e.data, n = e.headers, i = void 0 === n ? {} : n, o = Object(r.__rest)(e, ["data", "headers"]), [4, N()];
                            case 1:
                                return a.sent(), A() ? (Object.assign(i, {
                                    "Encryption-Algorithm": k.algorithm,
                                    "Encryption-Parameters": x["Encryption-Parameters"],
                                    "Content-Type": "text/plain"
                                }), [2, Object(r.__assign)(Object(r.__assign)({}, o), {
                                    headers: i,
                                    data: j(t instanceof Object ? JSON.stringify(t) : t),
                                    responseType: "text"
                                })]) : [2, e]
                        }
                    }))
                }))
            }

            function D(e) {
                return Object(r.__awaiter)(this, void 0, void 0, (function() {
                    return Object(r.__generator)(this, (function(t) {
                        switch (t.label) {
                            case 0:
                                return [4, N()];
                            case 1:
                                return t.sent(), A() ? [2, (n = e, m.a.decrypt(n, x.key, {
                                    iv: x.iv,
                                    padding: O.a
                                }).toString(b.a))] : [2, e]
                        }
                        var n
                    }))
                }))
            }
            var L = null,
                N = function() {
                    return Object(r.__awaiter)(void 0, void 0, void 0, (function() {
                        var e, t, n;
                        return Object(r.__generator)(this, (function(r) {
                            switch (r.label) {
                                case 0:
                                    if (A() || L) return [2, L];
                                    e = {
                                        path: "api/v3/kai/encrypted/info",
                                        method: "GET",
                                        baseUrl: "",
                                        headers: {
                                            "Content-Type": "application/json"
                                        }
                                    }, r.label = 1;
                                case 1:
                                    return r.trys.push([1, 3, 4, 5]), [4, L = P(e)];
                                case 2:
                                    return S(t = r.sent()), [3, 5];
                                case 3:
                                    return n = r.sent(), Object(d.a)(n, "(encrypt)(refreshToken-result:".concat(JSON.stringify(t), ")")), console.error("refreshToken error: ", n), [3, 5];
                                case 4:
                                    return L = null, [7];
                                case 5:
                                    return [2]
                            }
                        }))
                    }))
                };
            var H = {
                exec: function(e) {
                    return Object(r.__awaiter)(this, void 0, void 0, (function() {
                        var t, n, i, o, a, s, c, u, l, p;
                        return Object(r.__generator)(this, (function(r) {
                            switch (r.label) {
                                case 0:
                                    return r.trys.push([0, 6, , 7]), i = P, [4, R(e)];
                                case 1:
                                    return [4, i.apply(void 0, [r.sent()])];
                                case 2:
                                    return (n = r.sent()) instanceof Object ? (o = n, [3, 5]) : [3, 3];
                                case 3:
                                    return s = (a = JSON).parse, [4, D(n)];
                                case 4:
                                    o = s.apply(a, [r.sent()]), r.label = 5;
                                case 5:
                                    return t = o, null === (l = P.onLoad) || void 0 === l || l.call(P, e, t), [3, 7];
                                case 6:
                                    return c = r.sent(), null === (p = P.onError) || void 0 === p || p.call(P, c), Object(d.a)(c, "network-fetch-error"), [3, 7];
                                case 7:
                                    return 0 !== (null == t ? void 0 : t.code) ? (u = new Error("url:".concat((null == e ? void 0 : e.baseUrl) + "/" + (null == e ? void 0 : e.path), "|res:").concat(null == t ? void 0 : t.code)), null == (null == t ? void 0 : t.code) ? Object(d.a)(u, "network-error") : Object(d.a)(u, "network-server-error"), [2, Promise.reject(t || {})]) : [2, t]
                            }
                        }))
                    }))
                },
                category: function(e) {
                    return l("instruction/category", Object(r.__assign)({
                        platform_info: a
                    }, e))
                },
                list: function(e) {
                    return l("instruction/list", Object(r.__assign)({
                        platform_info: a
                    }, e))
                },
                search: function(e) {
                    return l("instruction/search", Object(r.__assign)({
                        platform_info: a
                    }, e), "/api/v3/kai/aigc/vector/http/proxy/vector")
                },
                create: function(e) {
                    return l("instruction/create", Object(r.__assign)(Object(r.__assign)({
                        audit_scene: u.auditScene
                    }, e), {
                        composition_info: Object(r.__assign)({
                            key: c.composition_key,
                            ver: c.composition_ver
                        }, e.composition_info)
                    }))
                },
                edit: function(e) {
                    return l("instruction/edit", Object(r.__assign)({
                        audit_scene: u.auditScene
                    }, e))
                },
                details: function(e) {
                    return l("instruction/details", {
                        instruction_ids: e
                    })
                },
                managerList: function(e) {
                    return l("instruction/manager/list", Object(r.__assign)({
                        platform_info: a
                    }, e))
                },
                managerUpdate: function(e) {
                    return l("instruction/manager/update", Object(r.__assign)({
                        platform_info: a
                    }, e))
                },
                star: function(e) {
                    return l("instruction/operation", {
                        instruction_id: e,
                        operation: "collect"
                    })
                },
                cancelStar: function(e) {
                    return l("instruction/operation", {
                        instruction_id: e,
                        operation: "remove"
                    })
                },
                remove: function(e) {
                    return l("instruction/delete", {
                        instruction_id: e
                    })
                }
            }
        },
        7494: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("a42f")]).then(n.bind(null, "63a2")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "780a": function(e, t, n) {
            "use strict";
            n.d(t, "b", (function() {
                return r.a
            })), n.d(t, "a", (function() {
                return h
            }));
            var r = n("c9f6"),
                i = n("ef68"),
                o = n("f9db"),
                a = n("1bd7"),
                s = n.n(a),
                c = n("1ec6"),
                u = n.n(c),
                l = n("93cd"),
                p = null,
                d = null,
                h = function(e) {
                    var t, n;
                    null == d || d(), d = null, p = document.createDocumentFragment(), d = function() {
                        var t;
                        p && u.a.unmountComponentAtNode(p), p = null, null === (t = e.onClose) || void 0 === t || t.call(e), d = null
                    };
                    u.a.render(s.a.createElement(o.a, Object(i.__assign)({
                        className: "instruction-center-scope",
                        visible: !0
                    }, e, {
                        cancelText: null !== (t = e.cancelText) && void 0 !== t ? t : l.a.modal.cancelText,
                        okText: null !== (n = e.okText) && void 0 !== n ? n : l.a.modal.okText,
                        onClose: d,
                        onOk: function() {
                            var t;
                            d(), null === (t = e.onOk) || void 0 === t || t.call(e)
                        },
                        onCancel: d
                    }), e.content), p)
                }
        },
        "788b": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("a0ba")]).then(n.bind(null, "fec6")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "78ac": function(e, t, n) {
            var r, i, o;
            e.exports = (o = n("f68e"), i = (r = o).lib.WordArray, r.enc.Base64url = {
                stringify: function(e, t) {
                    void 0 === t && (t = !0);
                    var n = e.words,
                        r = e.sigBytes,
                        i = t ? this._safe_map : this._map;
                    e.clamp();
                    for (var o = [], a = 0; a < r; a += 3)
                        for (var s = (n[a >>> 2] >>> 24 - a % 4 * 8 & 255) << 16 | (n[a + 1 >>> 2] >>> 24 - (a + 1) % 4 * 8 & 255) << 8 | n[a + 2 >>> 2] >>> 24 - (a + 2) % 4 * 8 & 255, c = 0; c < 4 && a + .75 * c < r; c++) o.push(i.charAt(s >>> 6 * (3 - c) & 63));
                    var u = i.charAt(64);
                    if (u)
                        for (; o.length % 4;) o.push(u);
                    return o.join("")
                },
                parse: function(e, t) {
                    void 0 === t && (t = !0);
                    var n = e.length,
                        r = t ? this._safe_map : this._map,
                        o = this._reverseMap;
                    if (!o) {
                        o = this._reverseMap = [];
                        for (var a = 0; a < r.length; a++) o[r.charCodeAt(a)] = a
                    }
                    var s = r.charAt(64);
                    if (s) {
                        var c = e.indexOf(s); - 1 !== c && (n = c)
                    }
                    return function(e, t, n) {
                        for (var r = [], o = 0, a = 0; a < t; a++)
                            if (a % 4) {
                                var s = n[e.charCodeAt(a - 1)] << a % 4 * 2,
                                    c = n[e.charCodeAt(a)] >>> 6 - a % 4 * 2,
                                    u = s | c;
                                r[o >>> 2] |= u << 24 - o % 4 * 8, o++
                            } return i.create(r, o)
                    }(e, n, o)
                },
                _map: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=",
                _safe_map: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
            }, o.enc.Base64url)
        },
        "79e8": function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), n("f63e"), n("deb0"), n("5d90"), n("d813"), function() {
                var e = r,
                    t = e.lib.StreamCipher,
                    n = e.algo,
                    i = n.RC4 = t.extend({
                        _doReset: function() {
                            for (var e = this._key, t = e.words, n = e.sigBytes, r = this._S = [], i = 0; i < 256; i++) r[i] = i;
                            i = 0;
                            for (var o = 0; i < 256; i++) {
                                var a = i % n,
                                    s = t[a >>> 2] >>> 24 - a % 4 * 8 & 255;
                                o = (o + r[i] + s) % 256;
                                var c = r[i];
                                r[i] = r[o], r[o] = c
                            }
                            this._i = this._j = 0
                        },
                        _doProcessBlock: function(e, t) {
                            e[t] ^= o.call(this)
                        },
                        keySize: 8,
                        ivSize: 0
                    });

                function o() {
                    for (var e = this._S, t = this._i, n = this._j, r = 0, i = 0; i < 4; i++) {
                        n = (n + e[t = (t + 1) % 256]) % 256;
                        var o = e[t];
                        e[t] = e[n], e[n] = o, r |= e[(e[t] + e[n]) % 256] << 24 - 8 * i
                    }
                    return this._i = t, this._j = n, r
                }
                e.RC4 = t._createHelper(i);
                var a = n.RC4Drop = i.extend({
                    cfg: i.cfg.extend({
                        drop: 192
                    }),
                    _doReset: function() {
                        i._doReset.call(this);
                        for (var e = this.cfg.drop; e > 0; e--) o.call(this)
                    }
                });
                e.RC4Drop = t._createHelper(a)
            }(), r.RC4)
        },
        "7b10": function(e, t, n) {
            "use strict";
            n.d(t, "c", (function() {
                return f
            })), n.d(t, "a", (function() {
                return l
            })), n.d(t, "b", (function() {
                return p
            })), n.d(t, "d", (function() {
                return g
            }));
            var r = n("ef68"),
                i = n("0c8d"),
                o = n("ffe4"),
                a = n("4401"),
                s = function() {
                    function e() {}
                    return e.getInstance = function() {
                        return e._instance || (e._instance = new e), e._instance
                    }, e.prototype.collect = function(e, t, n, i) {
                        void 0 === n && (n = a.b.DONE);
                        try {
                            var o = [e, t, n].filter((function(e) {
                                    return e
                                })).join("_"),
                                s = "[object Object]" === Object.prototype.toString.call(i) && Object.keys(i).length > 0 ? Object(r.__assign)({
                                    value: 1
                                }, i) : 1;
                            window.collectionKmon({
                                type: o,
                                value: s
                            })
                        } catch (e) {
                            console.error("InteractSumCollection error:", e.message)
                        }
                    }, e
                }().getInstance(),
                c = n("a2ca"),
                u = n("f374"),
                l = {
                    UPDATE_INSTRUCTION_LIST: "UPDATE_INSTRUCTION_LIST",
                    UPDATE_MANAGER_LIST: "UPDATE_MANAGER_LIST"
                },
                p = new i.a,
                d = !1,
                h = function() {
                    for (var e = [], t = 0; t < arguments.length; t++) e[t] = arguments[t];
                    return Object(r.__awaiter)(void 0, Object(r.__spreadArray)([], e, !0), void 0, (function(e, t) {
                        var n, i, a, s, c, l, p;
                        return void 0 === e && (e = !0), Object(r.__generator)(this, (function(r) {
                            switch (r.label) {
                                case 0:
                                    return d && !t ? [2, !0] : [4, Object(u.d)(!1, null == t ? void 0 : t.intentionCode, null == t ? void 0 : t.productName)];
                                case 1:
                                    return n = r.sent(), i = n.enable, a = n.ban, (d = i) ? [2, !0] : a ? [2, !0] : (s = t.intentionCode, c = t.productName, l = t.open_position, p = t.ai_type, [2, e && Object(o.a)({
                                        intention_code: s,
                                        product_name: c,
                                        open_position: l,
                                        ai_type: p
                                    })])
                            }
                        }))
                    }))
                },
                f = function(e) {
                    return Object(r.__awaiter)(void 0, [e], void 0, (function(e) {
                        var t, n = e.openWay,
                            i = e.type,
                            o = e.fullCheck,
                            u = void 0 !== o && o,
                            l = e.attrs;
                        return Object(r.__generator)(this, (function(e) {
                            switch (e.label) {
                                case 0:
                                    return [4, function() {
                                        return Object(r.__awaiter)(void 0, void 0, void 0, (function() {
                                            var e, t, o, p, d, f, b, y, v;
                                            return Object(r.__generator)(this, (function(r) {
                                                switch (r.label) {
                                                    case 0:
                                                        e = !1, t = c.b && c.b[i], o = t || h, r.label = 1;
                                                    case 1:
                                                        return r.trys.push([1, 3, , 4]), [4, o(n !== a.d.FROM_QUICK_SHORT_CUT, null == l ? void 0 : l.privilegeAttr, null == l ? void 0 : l.askType)];
                                                    case 2:
                                                        return e = r.sent(), s.collect(a.c.AI, a.a.APPLY_FOR_USAGE, a.b.SUCCESS), [3, 4];
                                                    case 3:
                                                        return p = r.sent(), s.collect(a.c.AI, a.a.APPLY_FOR_USAGE, a.b.FAIL), console.error("ai ensureHasPermission error:", p.message), [3, 4];
                                                    case 4:
                                                        return e ? u ? (d = null == l ? void 0 : l.privilegeAttr, f = d.intentionCode, b = d.productName, y = d.open_position, v = d.ai_type, [2, g({
                                                            intention_code: f,
                                                            product_name: b,
                                                            open_position: y,
                                                            ai_type: v
                                                        })]) : [2, !0] : [2, !1]
                                                }
                                            }))
                                        }))
                                    }()];
                                case 1:
                                    return (t = e.sent()) || setTimeout((function() {
                                        window.APP.workspace.input.blur()
                                    })), [2, t]
                            }
                        }))
                    }))
                },
                g = function(e) {
                    return Object(r.__awaiter)(void 0, void 0, void 0, (function() {
                        var t, n;
                        return Object(r.__generator)(this, (function(i) {
                            switch (i.label) {
                                case 0:
                                    return null === (n = null === (t = document.activeElement) || void 0 === t ? void 0 : t.blur) || void 0 === n || n.call(t), [4, Object(o.a)(Object(r.__assign)(Object(r.__assign)({}, e), {
                                        useCache: !0
                                    }))];
                                case 1:
                                    return [2, i.sent()]
                            }
                        }))
                    }))
                };
            p.on("message", (function(e) {
                return Object(r.__awaiter)(void 0, [e], void 0, (function(e) {
                    var t, n, i, a = e.result,
                        s = e.privilegeAttr;
                    return Object(r.__generator)(this, (function(e) {
                        return "privilegeLimit" === a.result && (n = (t = s || {}).productName, i = t.intentionCode, Object(o.a)({
                            intention_code: i,
                            product_name: n
                        })), [2]
                    }))
                }))
            }))
        },
        "81bb": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("8339")]).then(n.bind(null, "e86e")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "84ab": function(e, t, n) {
            "use strict";
            var r = n("15b7");
            t.a = function(e) {
                var t = window.__WPSENV__.store.getState().public.file,
                    n = window.__WPSENV__.store.getState().public.user,
                    i = void 0;
                switch (e) {
                    case "Title":
                        i = t.name;
                        break;
                    case "Security":
                        i = window.session._permissions.doctype;
                        break;
                    case "Size":
                        i = t.size;
                        break;
                    case "Author":
                        i = n.name;
                        break;
                    case "CorpId":
                        i = t.corp_id;
                        break;
                    case "Guid":
                        i = window.session._permissions.guid;
                        break;
                    case "mbinfoGuid":
                        i = window.session._permissions.mbinfoGuid;
                        break;
                    default:
                        i = t[e]
                }
                if (void 0 !== i) return new r.a({
                    name: e,
                    value: i
                })
            }
        },
        8580: function(e, t, n) {
            "use strict";
            n.d(t, "c", (function() {
                return r
            })), n.d(t, "f", (function() {
                return i
            })), n.d(t, "a", (function() {
                return o
            })), n.d(t, "d", (function() {
                return a
            })), n.d(t, "b", (function() {
                return s
            })), n.d(t, "e", (function() {
                return c
            }));
            var r = 0,
                i = 1,
                o = 2,
                a = 3,
                s = 4,
                c = 5
        },
        "8af3": function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return i
            })), n.d(t, "b", (function() {
                return o
            }));
            var r = n("9500"),
                i = {
                    DOWNLOAD_UNABLE: "download_unable",
                    DOWNLOAD_NOT_STARTED: "download_not_started",
                    WAIT_DOWNLOAD: "wait_download",
                    DOWNLOADING: "downloading",
                    DOWNLOAD_SUCCESS: "download_success",
                    DOWNLOAD_FAIL: "download_fail"
                };

            function o(e) {
                var t = {
                        local: !1,
                        server: !1,
                        loaded: !1,
                        matched: !1,
                        measure: !1,
                        success: !1,
                        error: 0,
                        loadstate: -1,
                        matchFamily: ""
                    },
                    n = {
                        local: function() {
                            return e.isSysFont
                        },
                        server: function() {
                            return e.isWebFont
                        },
                        loaded: function() {
                            return e.needLoad && e.loader && e.loader.status.state == r.c.Done && 0 == e.loader.status.error
                        },
                        loadstate: function() {
                            if (!e.loader) return i.DOWNLOAD_UNABLE;
                            switch (e.loader.status.state) {
                                case r.c.UnStart:
                                    return i.DOWNLOAD_NOT_STARTED;
                                case r.c.WaitDownload:
                                    return i.WAIT_DOWNLOAD;
                                case r.c.Done:
                                    return t.error ? i.DOWNLOAD_FAIL : i.DOWNLOAD_SUCCESS;
                                case r.c.Downloading:
                                    return i.DOWNLOADING;
                                default:
                                    return -1
                            }
                        },
                        matched: function() {
                            return e.matchId >= 0
                        },
                        success: function() {
                            return (t.local || t.server && t.loaded) && !t.matched
                        },
                        error: function() {
                            return e.loader && e.loader.status.state == r.c.Done ? e.loader.status.error : 0
                        },
                        matchFamily: function() {
                            return e.matchFamily
                        }
                    };
                return Object.keys(t).forEach((function(e) {
                    n[e] && (t[e] = n[e]())
                })), t
            }
        },
        "8b4a": function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), n("f63e"), n("deb0"), n("5d90"), n("d813"), function() {
                var e = r,
                    t = e.lib.StreamCipher,
                    n = e.algo,
                    i = [],
                    o = [],
                    a = [],
                    s = n.Rabbit = t.extend({
                        _doReset: function() {
                            for (var e = this._key.words, t = this.cfg.iv, n = 0; n < 4; n++) e[n] = 16711935 & (e[n] << 8 | e[n] >>> 24) | 4278255360 & (e[n] << 24 | e[n] >>> 8);
                            var r = this._X = [e[0], e[3] << 16 | e[2] >>> 16, e[1], e[0] << 16 | e[3] >>> 16, e[2], e[1] << 16 | e[0] >>> 16, e[3], e[2] << 16 | e[1] >>> 16],
                                i = this._C = [e[2] << 16 | e[2] >>> 16, 4294901760 & e[0] | 65535 & e[1], e[3] << 16 | e[3] >>> 16, 4294901760 & e[1] | 65535 & e[2], e[0] << 16 | e[0] >>> 16, 4294901760 & e[2] | 65535 & e[3], e[1] << 16 | e[1] >>> 16, 4294901760 & e[3] | 65535 & e[0]];
                            for (this._b = 0, n = 0; n < 4; n++) c.call(this);
                            for (n = 0; n < 8; n++) i[n] ^= r[n + 4 & 7];
                            if (t) {
                                var o = t.words,
                                    a = o[0],
                                    s = o[1],
                                    u = 16711935 & (a << 8 | a >>> 24) | 4278255360 & (a << 24 | a >>> 8),
                                    l = 16711935 & (s << 8 | s >>> 24) | 4278255360 & (s << 24 | s >>> 8),
                                    p = u >>> 16 | 4294901760 & l,
                                    d = l << 16 | 65535 & u;
                                for (i[0] ^= u, i[1] ^= p, i[2] ^= l, i[3] ^= d, i[4] ^= u, i[5] ^= p, i[6] ^= l, i[7] ^= d, n = 0; n < 4; n++) c.call(this)
                            }
                        },
                        _doProcessBlock: function(e, t) {
                            var n = this._X;
                            c.call(this), i[0] = n[0] ^ n[5] >>> 16 ^ n[3] << 16, i[1] = n[2] ^ n[7] >>> 16 ^ n[5] << 16, i[2] = n[4] ^ n[1] >>> 16 ^ n[7] << 16, i[3] = n[6] ^ n[3] >>> 16 ^ n[1] << 16;
                            for (var r = 0; r < 4; r++) i[r] = 16711935 & (i[r] << 8 | i[r] >>> 24) | 4278255360 & (i[r] << 24 | i[r] >>> 8), e[t + r] ^= i[r]
                        },
                        blockSize: 4,
                        ivSize: 2
                    });

                function c() {
                    for (var e = this._X, t = this._C, n = 0; n < 8; n++) o[n] = t[n];
                    for (t[0] = t[0] + 1295307597 + this._b | 0, t[1] = t[1] + 3545052371 + (t[0] >>> 0 < o[0] >>> 0 ? 1 : 0) | 0, t[2] = t[2] + 886263092 + (t[1] >>> 0 < o[1] >>> 0 ? 1 : 0) | 0, t[3] = t[3] + 1295307597 + (t[2] >>> 0 < o[2] >>> 0 ? 1 : 0) | 0, t[4] = t[4] + 3545052371 + (t[3] >>> 0 < o[3] >>> 0 ? 1 : 0) | 0, t[5] = t[5] + 886263092 + (t[4] >>> 0 < o[4] >>> 0 ? 1 : 0) | 0, t[6] = t[6] + 1295307597 + (t[5] >>> 0 < o[5] >>> 0 ? 1 : 0) | 0, t[7] = t[7] + 3545052371 + (t[6] >>> 0 < o[6] >>> 0 ? 1 : 0) | 0, this._b = t[7] >>> 0 < o[7] >>> 0 ? 1 : 0, n = 0; n < 8; n++) {
                        var r = e[n] + t[n],
                            i = 65535 & r,
                            s = r >>> 16,
                            c = ((i * i >>> 17) + i * s >>> 15) + s * s,
                            u = ((4294901760 & r) * r | 0) + ((65535 & r) * r | 0);
                        a[n] = c ^ u
                    }
                    e[0] = a[0] + (a[7] << 16 | a[7] >>> 16) + (a[6] << 16 | a[6] >>> 16) | 0, e[1] = a[1] + (a[0] << 8 | a[0] >>> 24) + a[7] | 0, e[2] = a[2] + (a[1] << 16 | a[1] >>> 16) + (a[0] << 16 | a[0] >>> 16) | 0, e[3] = a[3] + (a[2] << 8 | a[2] >>> 24) + a[1] | 0, e[4] = a[4] + (a[3] << 16 | a[3] >>> 16) + (a[2] << 16 | a[2] >>> 16) | 0, e[5] = a[5] + (a[4] << 8 | a[4] >>> 24) + a[3] | 0, e[6] = a[6] + (a[5] << 16 | a[5] >>> 16) + (a[4] << 16 | a[4] >>> 16) | 0, e[7] = a[7] + (a[6] << 8 | a[6] >>> 24) + a[5] | 0
                }
                e.Rabbit = t._createHelper(s)
            }(), r.Rabbit)
        },
        "8cc1": function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), function() {
                if ("function" == typeof ArrayBuffer) {
                    var e = r.lib.WordArray,
                        t = e.init;
                    (e.init = function(e) {
                        if (e instanceof ArrayBuffer && (e = new Uint8Array(e)), (e instanceof Int8Array || "undefined" != typeof Uint8ClampedArray && e instanceof Uint8ClampedArray || e instanceof Int16Array || e instanceof Uint16Array || e instanceof Int32Array || e instanceof Uint32Array || e instanceof Float32Array || e instanceof Float64Array) && (e = new Uint8Array(e.buffer, e.byteOffset, e.byteLength)), e instanceof Uint8Array) {
                            for (var n = e.byteLength, r = [], i = 0; i < n; i++) r[i >>> 2] |= e[i] << 24 - i % 4 * 8;
                            t.call(this, r, n)
                        } else t.apply(this, arguments)
                    }).prototype = e
                }
            }(), r.lib.WordArray)
        },
        "8e7f": function(e, t, n) {
            var r, i, o, a, s, c, u, l, p;
            e.exports = (p = n("f68e"), n("9d9e"), n("2441"), i = (r = p).lib, o = i.Base, a = i.WordArray, s = r.algo, c = s.SHA256, u = s.HMAC, l = s.PBKDF2 = o.extend({
                cfg: o.extend({
                    keySize: 4,
                    hasher: c,
                    iterations: 25e4
                }),
                init: function(e) {
                    this.cfg = this.cfg.extend(e)
                },
                compute: function(e, t) {
                    for (var n = this.cfg, r = u.create(n.hasher, e), i = a.create(), o = a.create([1]), s = i.words, c = o.words, l = n.keySize, p = n.iterations; s.length < l;) {
                        var d = r.update(t).finalize(o);
                        r.reset();
                        for (var h = d.words, f = h.length, g = d, b = 1; b < p; b++) {
                            g = r.finalize(g), r.reset();
                            for (var y = g.words, v = 0; v < f; v++) h[v] ^= y[v]
                        }
                        i.concat(d), c[0]++
                    }
                    return i.sigBytes = 4 * l, i
                }
            }), r.PBKDF2 = function(e, t, n) {
                return l.create(n).compute(e, t)
            }, p.PBKDF2)
        },
        "93cd": function(e, t, n) {
            "use strict";
            n.d(t, "b", (function() {
                return o
            }));
            var r = n("bc33"),
                i = {
                    main: {
                        escTitle: "退出本次编辑？",
                        escText: "退出后，将无法保存本次修改的内容",
                        escOkText: "确认",
                        escCancelText: "取消"
                    },
                    components: {
                        input: "输入框",
                        radio: "单选",
                        select: "多选",
                        selected: "选中内容",
                        selectedTip: "使用后，未选中内容时，当前指令将不可用"
                    },
                    instructionForm: {
                        name: "指令名称",
                        cancel: "取消",
                        saveAndUse: "保存并使用",
                        confirm: "保存",
                        instruction: "指令",
                        edit: "编辑",
                        component: "组件",
                        condition: "条件",
                        desc: "指令简介(选填)",
                        bothError: "指令名称和内容不能为空",
                        nameError: "指令名称不能为空",
                        contentError: "指令内容不能为空",
                        saveSuccess: "已保存，到我的创建查看",
                        saveFail: "网络异常，请重试",
                        saveAuditFail: "保存失败，请调整指令",
                        namePlaceholder: "示例：工作汇报",
                        descPlaceholder: "示例：周报、月报、年度总结轻松解决",
                        howCreate: "如何创建指令？",
                        textareaPlaceholder: "请输入指令内容",
                        saveAndUseSuccess: "已保存至「灵感市集 > 我创建的」",
                        goUser: "去管理"
                    },
                    userSetting: {
                        title: "列表管理",
                        titleTip: "当你唤起 WPS AI 时，将不展示隐藏的指令",
                        cancel: "取消",
                        confirm: "保存",
                        emptyGo: "去「灵感市集」添加",
                        go: "去「灵感市集」管理",
                        show: "显示",
                        hide: "隐藏",
                        escTitle: "退出列表管理？",
                        escText: "退出后，将无法保存本次修改的内容",
                        escTitle2: "保存修改",
                        escText2: "离开前，需保存已修改的内容",
                        escOkText2: "保存",
                        disabled: "此指令暂不支持隐藏",
                        saveSuccess: "保存成功",
                        saveFail: "网络异常，请重试"
                    },
                    instructionDebug: {
                        conditionTip: "执行指令需给予文档内容，请手动输入测试文本",
                        condition: "条件：选中内容",
                        contentFail: "内容不能为空",
                        viewTitle: "AI 回答",
                        preview: "指令预览",
                        networkError: "网络异常，请重试",
                        auditFail: "很抱歉，作为一个人工智能助手，我暂时无法回应这条指令，您可以尝试重新输入。",
                        button: {
                            reset: "还原",
                            submit: "测试指令"
                        },
                        selectContentTip: "请粘贴或手动输入用于测试指令的文本",
                        debug: "调试"
                    },
                    title: "灵感市集",
                    searchBoxPlaceholder: "搜索指令",
                    tips: {
                        selectDisabled: "此指令需要选中内容后使用"
                    },
                    editGuide: {
                        selectGuide: {
                            type: "类型",
                            option: "选项",
                            addOption: "添加选项",
                            optionPlaceholder: "回车继续添加",
                            tip: "提示语",
                            tipPlaceholder: "示例：请选择",
                            cancel: "取消",
                            confirm: "确认",
                            radio: "单选",
                            select: "多选"
                        },
                        inputGuide: {
                            placeholder: "创建提示语",
                            cancel: "取消",
                            confirm: "确认"
                        }
                    },
                    groups: {
                        draft: "起草",
                        selection: "内容处理",
                        continue: "续写",
                        picture: "推荐配图",
                        collect: "收藏",
                        recent: "最近",
                        doc: "选择文档生成",
                        systemInstruction: "灵感市集"
                    },
                    editor: {
                        create: "创建指令",
                        modify: "修改指令"
                    },
                    sort: {
                        collect: "我的收藏",
                        user: "我的创建"
                    },
                    card: {
                        deleteConfirm: {
                            title: "删除指令?",
                            text: "删除后的指令无法找回",
                            okText: "删除",
                            cancelText: "取消"
                        },
                        operations: {
                            apply: "使用",
                            modify: "修改",
                            delete: "删除",
                            editAndSave: "编辑并另存",
                            noEditAndSave: "不支持编辑和另存",
                            detail: "查看详情",
                            star: "收藏指令",
                            cancelStar: "取消收藏",
                            starSuccess: "收藏成功，可在正文唤起 WPS AI 后使用"
                        },
                        empty: {
                            star: {
                                title: "暂无收藏指令",
                                text: "收藏指令后可在正文唤起 WPS AI 使用",
                                action: "去看看「热门」指令"
                            },
                            search: {
                                title: "暂无搜索结果，请重新搜索"
                            },
                            default: {
                                title: "暂无指令",
                                text: "创建属于你的第一个指令",
                                action: "创建指令"
                            },
                            netError: {
                                title: "网络异常",
                                text: "请检查您的网络连接",
                                action: "重试"
                            }
                        },
                        detail: {
                            star: "收藏",
                            alreadyStar: "已收藏",
                            edit: "编辑",
                            delete: "删除",
                            editAndSave: "编辑并另存",
                            apply: "使用",
                            info: "指令详情",
                            used: "已使用",
                            times: "次"
                        }
                    },
                    modal: {
                        cancelText: "取消",
                        okText: "确认"
                    }
                };
            window.__INSTRUCTION_CENTER_LANGUAGE__ = i;
            var o = function(e) {
                Object(r.a)(i, e)
            };
            t.a = i
        },
        9611: function(e, t, n) {
            "use strict";
            n.d(t, "f", (function() {
                return _
            })), n.d(t, "g", (function() {
                return h
            })), n.d(t, "e", (function() {
                return g
            })), n.d(t, "b", (function() {
                return v
            })), n.d(t, "c", (function() {
                return m
            })), n.d(t, "d", (function() {
                return b
            })), n.d(t, "a", (function() {
                return f
            })), n.d(t, "h", (function() {
                return y
            }));
            var r = n("4a1f"),
                i = n("223e"),
                o = n("94b7"),
                a = n("ebb3"),
                s = n("7c53"),
                c = n("afaf"),
                u = n("d87d"),
                l = n("3254"),
                p = n("8713"),
                d = n("c139");

            function h(e, t) {
                e.selection.setPosition(t.field.begin, t.field.end)
            }

            function f(e, t) {
                var n = "";
                n = t.getType() === d.c ? t.getSubAddress() : t.getAddress(), e.copy(null, n)
            }

            function g(e, t, n) {
                var o = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : {},
                    l = t.doc,
                    p = t.selection,
                    d = n.getHyperLinkCode(),
                    h = new u.a;
                h.parse(d);
                var f = n.getAddress(void 0, d),
                    g = void 0;
                if (n.isFileLinkAddress(f)) {
                    var b = n.getKWProtocolParams(f),
                        y = b.shareLink;
                    f = Object(c.a)(y) || ""
                } else h.switchs.get("l") && (g = h.switchs.get("l"));
                var v = l.bookmarks;
                if (g && !f) {
                    var _ = void 0,
                        m = 0,
                        w = v.map[g];
                    if (w) {
                        var O = window.APP.services.docmapManager;
                        if (!r.isMobile && g.length > 0 && "_" === g.charAt(0) && "_top" !== g && O.hasItems() && void 0 === O.getTitleText(w.pos) && window.Toast.error(_i18n("", "The linked title has been removed", "asru7a")), !r.isMobile) return void e.workspace.bookmarksManager.debouncePosBookmark(w, o);
                        _ = w.pos, m = w.len;
                        var C = l.getSubDocType(_);
                        C === i.Comment && (_ = l.comments.getCommentByBookmarkPos(_).pos)
                    }
                    "_top" === g && (_ = 0, m = 0), void 0 !== _ ? Object(a.b)(_).then((function() {
                        if (w && w.data.private && w.data.private.column) {
                            var e = l.getDataLogic("final").specTable.getTapx(_),
                                t = w.data.private.column.start - 1;
                            e && e.prop && e.cellDatas && e.cellDatas.length > t && (_ = e.cellDatas[t].begin, m = e.cellDatas[t].end - _)
                        }
                        p.selCoop.locate(_, _).then((function() {
                            p.selCoop.showDefaultHighLight({
                                pos: _,
                                len: m
                            })
                        }))
                    }), (function() {})) : g.length > 0 && "_" === g.charAt(0) ? window.Toast.error(_i18n("", "The linked title has been removed", "asru7a")) : window.Toast.error(_i18n("", "The linked bookmark has been deleted", "bohxtb"))
                } else if (f) {
                    if (f.includes("linkname=")) {
                        var P = f.split("?")[0],
                            E = P.split("/");
                        if (E.length > 2 && E[E.length - 1] === window.urlFileId) {
                            var k = f.match(/linkname=([^?|&]+)/),
                                T = k && k[1];
                            if (T) {
                                T = decodeURIComponent(T);
                                var x = v.map[T];
                                if (x) {
                                    if (!r.isMobile) return void e.workspace.bookmarksManager.debouncePosBookmark(x);
                                    var A = x.pos,
                                        S = x.len;
                                    return void Object(a.b)(A).then((function() {
                                        if (x && x.data.private && x.data.private.column) {
                                            var e = l.getDataLogic("final").specTable.getTapx(A),
                                                t = x.data.private.column.start - 1;
                                            e && e.prop && e.cellDatas && e.cellDatas.length > t && (A = e.cellDatas[t].begin, S = e.cellDatas[t].end - A)
                                        }
                                        p.selCoop.locate(A, A).then((function() {
                                            p.selCoop.showDefaultHighLight({
                                                pos: A,
                                                len: S
                                            })
                                        }))
                                    }), (function() {}))
                                }
                            }
                        }
                    }
                    Object(s.openHyperlink)(f)
                }
            }

            function b(e) {
                var t = "";
                if (e)
                    for (var n = 0; n < e.length; ++n) Object(o.c)(e.charCodeAt(n)) || (t += e[n]);
                return t
            }

            function y(e, t, n, i) {
                var o = n.data.typoinfo.pageWidths && n.data.typoinfo.pageWidths[0] || (r.isPc ? n.data.typoinfo.size && n.data.typoinfo.size.width : void 0),
                    a = window.APP.data.selection.selInfo.getSectionMargins(),
                    s = o && Object(l.f)(o) - a.l.ti - a.r.ti;
                Object(p.n)((function(r) {
                    var i = t.selection,
                        o = {
                            pos: n.field.begin,
                            len: n.field.end - n.field.begin,
                            webExtensionKey: "webshape",
                            webExtensionUrl: n.getAddress(),
                            _textToDisplay: b(n.getResult()),
                            woUserID: window.APP.userTagId,
                            mimeDataID: r,
                            width: Math.round(s) || void 0
                        },
                        a = Math.min(i.begin.position, i.end.position),
                        c = {
                            name: "switchToWebshape",
                            param: o,
                            cb: function() {}
                        };
                    e.cmdExecutor.exec(c) && (i._dispatch("onUILOperationTriggered", a, null, {
                        isEditing: !0
                    }), i.onCmdExec())
                }), i)
            }

            function v(e, t, n) {
                var i = t.selection,
                    o = {
                        pos: n.field.begin,
                        len: n.field.end - n.field.begin,
                        _textToDisplay: b(n.getResult())
                    },
                    a = Math.min(i.begin.position, i.end.position),
                    s = {
                        name: "deleteHyperlink",
                        param: o,
                        cb: function() {
                            r.isMobile && window.APP.isPaginationMode() && window.APP.data.selection.setPosition(n.field.begin, n.field.begin + b(n.getResult()).length)
                        }
                    };
                e.cmdExecutor.exec(s) && (i._dispatch("onUILOperationTriggered", a, null, {
                    isEditing: !0
                }), i.onCmdExec())
            }

            function _(e, t) {
                var n = t;
                if ("_top" === n) return n;
                for (var r = n = "_" + n, i = 0, o = e.doc.bookmarks.map; o[r];) r = n + "_" + ++i;
                return r
            }

            function m(e, t, n, r) {
                var i = t.selection,
                    o = t.doc,
                    a = r.address,
                    s = r.screenTip,
                    c = r.target,
                    u = r.refStart,
                    l = r.refEnd,
                    p = r.titleTextTopOrTitle,
                    d = r.customSubAddress,
                    h = r.textToDisplay,
                    f = r.subAddress;
                null != d && !1 !== d || (f = void 0 !== f ? _(t, f) : f);
                var g = Math.min(i.begin.position, i.end.position),
                    y = Math.max(i.begin.position, i.end.position);
                if (g <= n.field.begin && y >= n.field.end && y - g != n.field.end - n.field.begin) e.insertHyperlink({
                    address: a,
                    textToDisplay: h,
                    subAddress: f,
                    screenTip: s,
                    target: c,
                    refStart: u,
                    refEnd: l
                });
                else {
                    h !== _i18n("", "<<Selected content in document>>", "8qlxu9") && h !== o.getText(g, y - g) || (h = void 0);
                    var v = {
                            pos: n.field.begin,
                            len: n.field.end - n.field.begin,
                            address: a,
                            subAddress: f,
                            screenTip: s,
                            textToDisplay: h,
                            _textToDisplay: b(n.getResult()),
                            target: c,
                            refStart: u,
                            refEnd: l,
                            titleTextTopOrTitle: p
                        },
                        m = v.pos + v.len,
                        w = {
                            name: "editHyperlink",
                            param: v
                        };
                    if (!e.cmdExecutor.exec(w)) return;
                    i._dispatch("onUILOperationTriggered", m, null, {
                        isEditing: !0
                    }), i.onCmdExec()
                }
            }
        },
        9874: function(e, t, n) {
            "use strict";
            var r, i, o;
            n.d(t, "a", (function() {
                    return r
                })), n.d(t, "c", (function() {
                    return i
                })), n.d(t, "b", (function() {
                    return o
                })),
                function(e) {
                    e.START = "start", e.WRITE = "write", e.FINISH = "finish", e.ABORT = "abort", e.DECISION = "decision"
                }(r || (r = {})),
                function(e) {
                    e.MARKDOWN = "markdown", e.HTML = "html", e.PLAINTEXT = "plaintext"
                }(i || (i = {})),
                function(e) {
                    e.RESERVE = "reserve", e.DISCARD = "discard", e.ABORT = "abort"
                }(o || (o = {}))
        },
        "98b2": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("9831")]).then(n.bind(null, "17cf")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "99d2": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("b79a")]).then(n.bind(null, "0769")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        "9a18": function(e, t, n) {
            "use strict";
            n.d(t, "c", (function() {
                return c
            })), n.d(t, "b", (function() {
                return u
            })), n.d(t, "a", (function() {
                return l
            }));
            var r = n("6b8d"),
                i = n.n(r),
                o = n("6633"),
                a = n.n(o),
                s = n("fc2f"),
                c = {
                    Unit_pt: 0,
                    Unit_inc: 1,
                    Unit_cm: 2,
                    Unit_mm: 3,
                    Unit_ref: 4,
                    Unit_ti: 5
                },
                u = ["pt", "inc", "cm", "mm", "ref", "ti"],
                l = ["磅", "英寸", "厘米", "毫米", "?", "缇"],
                p = function() {
                    function e(t, n) {
                        i()(this, e), this.val = t, this.unit = n
                    }
                    return a()(e, [{
                        key: "ti",
                        get: function() {
                            return Object(s.c)(this.val, u[this.unit], u[c.Unit_ti])
                        }
                    }, {
                        key: "pt",
                        get: function() {
                            return Object(s.c)(this.val, u[this.unit], u[c.Unit_pt])
                        }
                    }, {
                        key: "inc",
                        get: function() {
                            return Object(s.c)(this.val, u[this.unit], u[c.Unit_inc])
                        }
                    }, {
                        key: "cm",
                        get: function() {
                            return Object(s.c)(this.val, u[this.unit], u[c.Unit_cm])
                        }
                    }, {
                        key: "mm",
                        get: function() {
                            return Object(s.c)(this.val, u[this.unit], u[c.Unit_mm])
                        }
                    }], [{
                        key: "init",
                        value: function(t, n) {
                            return new e(t, n)
                        }
                    }]), e
                }();
            t.d = p
        },
        "9d9e": function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), function(e) {
                var t = r,
                    n = t.lib,
                    i = n.WordArray,
                    o = n.Hasher,
                    a = t.algo,
                    s = [],
                    c = [];
                ! function() {
                    function t(t) {
                        for (var n = e.sqrt(t), r = 2; r <= n; r++)
                            if (!(t % r)) return !1;
                        return !0
                    }

                    function n(e) {
                        return 4294967296 * (e - (0 | e)) | 0
                    }
                    for (var r = 2, i = 0; i < 64;) t(r) && (i < 8 && (s[i] = n(e.pow(r, .5))), c[i] = n(e.pow(r, 1 / 3)), i++), r++
                }();
                var u = [],
                    l = a.SHA256 = o.extend({
                        _doReset: function() {
                            this._hash = new i.init(s.slice(0))
                        },
                        _doProcessBlock: function(e, t) {
                            for (var n = this._hash.words, r = n[0], i = n[1], o = n[2], a = n[3], s = n[4], l = n[5], p = n[6], d = n[7], h = 0; h < 64; h++) {
                                if (h < 16) u[h] = 0 | e[t + h];
                                else {
                                    var f = u[h - 15],
                                        g = (f << 25 | f >>> 7) ^ (f << 14 | f >>> 18) ^ f >>> 3,
                                        b = u[h - 2],
                                        y = (b << 15 | b >>> 17) ^ (b << 13 | b >>> 19) ^ b >>> 10;
                                    u[h] = g + u[h - 7] + y + u[h - 16]
                                }
                                var v = r & i ^ r & o ^ i & o,
                                    _ = (r << 30 | r >>> 2) ^ (r << 19 | r >>> 13) ^ (r << 10 | r >>> 22),
                                    m = d + ((s << 26 | s >>> 6) ^ (s << 21 | s >>> 11) ^ (s << 7 | s >>> 25)) + (s & l ^ ~s & p) + c[h] + u[h];
                                d = p, p = l, l = s, s = a + m | 0, a = o, o = i, i = r, r = m + (_ + v) | 0
                            }
                            n[0] = n[0] + r | 0, n[1] = n[1] + i | 0, n[2] = n[2] + o | 0, n[3] = n[3] + a | 0, n[4] = n[4] + s | 0, n[5] = n[5] + l | 0, n[6] = n[6] + p | 0, n[7] = n[7] + d | 0
                        },
                        _doFinalize: function() {
                            var t = this._data,
                                n = t.words,
                                r = 8 * this._nDataBytes,
                                i = 8 * t.sigBytes;
                            return n[i >>> 5] |= 128 << 24 - i % 32, n[14 + (i + 64 >>> 9 << 4)] = e.floor(r / 4294967296), n[15 + (i + 64 >>> 9 << 4)] = r, t.sigBytes = 4 * n.length, this._process(), this._hash
                        },
                        clone: function() {
                            var e = o.clone.call(this);
                            return e._hash = this._hash.clone(), e
                        }
                    });
                t.SHA256 = o._createHelper(l), t.HmacSHA256 = o._createHmacHelper(l)
            }(Math), r.SHA256)
        },
        "9e7e": function(e, t, n) {
            "use strict";
            var r, i = n("a9d8"),
                o = n.n(i);
            t.a = (r = o()(regeneratorRuntime.mark((function e(t, n) {
                var r, i, o, a, s = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : window.__CONFIG__.openApiExecTimeout,
                    c = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : 100;
                return regeneratorRuntime.wrap((function(e) {
                    for (;;) switch (e.prev = e.next) {
                        case 0:
                            return (void 0 === s || isNaN(s)) && (s = 1e4), r = new Error(""), i = void 0, e.prev = 3, (o = window.__WPSENV__.noRender ? [] : [new Promise((function(e, t) {
                                i = window.setTimeout((function() {
                                    r.message = "CoreExecTimeout: >" + s + "ms", t(r)
                                }), s)
                            }))]).push(new Promise((function(e, r) {
                                try {
                                    n ? (t(), setTimeout(e, c)) : t(e, r)
                                } catch (e) {
                                    r(e)
                                }
                            }))), e.next = 8, Promise.race(o);
                        case 8:
                            if (!(a = e.sent) || !a.errName && !a.error) {
                                e.next = 12;
                                break
                            }
                            throw r.message = "CoreExecError: " + (a.errName || a.reason || a.error), r;
                        case 12:
                            return e.abrupt("return", a);
                        case 15:
                            throw e.prev = 15, e.t0 = e.catch(3), window.__WPSENV__.noRender || console.error(e.t0), e.t0;
                        case 19:
                            return e.prev = 19, window.clearTimeout(i), e.finish(19);
                        case 22:
                        case "end":
                            return e.stop()
                    }
                }), e, this, [
                    [3, 15, 19, 22]
                ])
            }))), function(e, t) {
                return r.apply(this, arguments)
            })
        },
        "9f19": function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("7ed5")]).then(n.bind(null, "3a43")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        a2ca: function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return i
            }));
            var r, i, o = n("ef68"),
                a = n("0e98"),
                s = n("f374"),
                c = n("ffe4");
            ! function(e) {
                e.LiteAI = "LiteAI"
            }(i || (i = {}));
            var u = Object(a.b)();
            var l = ((r = {})[i.LiteAI] = function() {
                var e = this,
                    t = {};
                return function() {
                    for (var n = [], r = 0; r < arguments.length; r++) n[r] = arguments[r];
                    return Object(o.__awaiter)(e, Object(o.__spreadArray)([], n, !0), void 0, (function(e, n, r) {
                        var i, a, l, p, d, h, f;
                        return void 0 === e && (e = !0), Object(o.__generator)(this, (function(o) {
                            switch (o.label) {
                                case 0:
                                    return t[r] ? [2, !0] : (i = u[r], [4, Object(s.d)(!1, i)]);
                                case 1:
                                    return a = o.sent(), l = a.enable, p = a.ban, t[r] = l, t[r] ? [2, !0] : p ? [2, !0] : (d = n.productName, h = n.open_position, f = n.ai_type, [2, e && Object(c.a)({
                                        intention_code: i,
                                        product_name: d,
                                        open_position: h,
                                        ai_type: f
                                    })])
                            }
                        }))
                    }))
                }
            }(), r);
            t.b = l
        },
        a703: function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return c
            })), n.d(t, "b", (function() {
                return u
            }));
            var r = n("ef68"),
                i = n("f1a6"),
                o = n("bb4a"),
                a = n("66ed"),
                s = n("4a1f"),
                c = function() {
                    function e() {
                        this.taskList = [], this.taskId = 0, this.isClear = !0, this.index = 0, this.latestIndex = 0, this.isRestarting = !1
                    }
                    return e.prototype.createTaskId = function() {
                        this.taskId = this.taskId + 1
                    }, e.prototype.getTaskId = function() {
                        return this.taskId
                    }, e.prototype.getSendStatus = function() {
                        return this.hasSendPiece
                    }, e.prototype.setSendStatus = function(e) {
                        this.hasSendPiece = e
                    }, e.prototype.getContentStatus = function() {
                        return this.hasAIContent
                    }, e.prototype.setOptionType = function(e) {
                        this.optionType = e
                    }, e.prototype.setHasAIContent = function(e) {
                        this.hasAIContent = e
                    }, e.prototype.begin = function(e, t) {
                        var n = this;
                        this.hasBegin = !0, this.hasSendPiece = !1, this.hasAIContent = !1, this.isAbort = !1, this.state = a.D.START, this.range = e, this.aiResultType = i.f.MARKDOWN, this.hasSetResultParams = !1, this.createTaskId(), this.insertPromise = new Promise((function(e) {
                            n.PromiseResolveFun = e
                        })), o.a.dispatchEvent(o.a.ai.AI_CONTENT_INSERT_STATUS, {
                            status: this.state
                        })
                    }, e.prototype.setResultParams = function(e) {
                        var t, n, r, i = e.messageChunk,
                            o = e.extraData;
                        if (!this.hasSetResultParams) {
                            var a = e.content,
                                s = e.message;
                            if (a || o) {
                                this.hasSetResultParams = !0;
                                var c = (null === (n = ((null === (t = null == i ? void 0 : i.eventData) || void 0 === t ? void 0 : t.data) || {}).message_data) || void 0 === n ? void 0 : n.content) || {};
                                return this.aiStyle = (null === (r = null == c ? void 0 : c.attrs) || void 0 === r ? void 0 : r.style) || (null == o ? void 0 : o.style), this.aiResultType = (null == c ? void 0 : c.type) || (null == o ? void 0 : o.type), !0
                            }
                            var u = s || {},
                                l = u.isFinish,
                                p = u.isAbort,
                                d = u.isRollback;
                            return !!(l || p || d)
                        }
                        return !0
                    }, e.prototype.add = function(e) {
                        (this.setResultParams(e) || s.isMobile) && (this.taskList.push(e), this.state === a.D.START && (this.state = a.D.IDLE), this.state !== a.D.BUSY && this.next())
                    }, e.prototype.exec = function() {
                        return Object(r.__awaiter)(this, void 0, void 0, (function() {
                            var e, t, n, s, c, u, l, p, d, h, f, g, b, y, v, _;
                            return Object(r.__generator)(this, (function(r) {
                                switch (r.label) {
                                    case 0:
                                        return e = this.taskList.shift(), t = e.content, n = e.message, s = e.extraData, c = e.callback, l = (u = n || {}).isFinish, p = u.isAbort, d = u.isRollback, h = this._getAIGCStateInfo(l, p, d), f = h.isContinue, g = h.state, b = h.resolveName, y = h.opType, this.state = f ? a.D.BUSY : g, v = !0, y !== i.c.AIGC_ReplyInterrupt || this.hasSendPiece ? [3, 1] : [3, 4];
                                    case 1:
                                        return this.hasSendPiece = !0, [4, this.sendAIGCPiece(t, y, s)];
                                    case 2:
                                        return _ = r.sent(), (v = _.success) ? [4, this.insertAIGC()] : [3, 4];
                                    case 3:
                                        r.sent(), r.label = 4;
                                    case 4:
                                        return this.isClear = !1, f && v ? this.state = a.D.IDLE : (this.taskList = [], this.hasBegin = !1, this.clearTimer(), this.PromiseResolveFun(b)), c && c(v), o.a.dispatchEvent(o.a.ai.AI_CONTENT_INSERT_STATUS, {
                                            status: this.state
                                        }), [2]
                                }
                            }))
                        }))
                    }, e.prototype.next = function() {
                        var e = this;
                        this.state !== a.D.BUSY && 0 !== this.taskList.length && this.exec().then((function() {
                            e.next()
                        }))
                    }, e.prototype.finish = function(e) {
                        var t = {
                            content: "",
                            message: {
                                isFinish: !0
                            },
                            callback: (e || {}).callback
                        };
                        this.add(t)
                    }, e.prototype.abort = function(e) {
                        var t = (e || {}).callback;
                        if (this.hasBegin) {
                            var n = {
                                content: "",
                                message: {
                                    isAbort: !0
                                },
                                callback: t
                            };
                            this.taskList = [], this.isAbort = !0, this.add(n)
                        } else t && t(!1)
                    }, e.prototype.rollback = function(e) {
                        var t = {
                            content: e.content,
                            message: {
                                isRollback: !0
                            }
                        };
                        this.taskList = [], this.hasSetResultParams || (this.hasSetResultParams = !0), this.add({
                            content: ""
                        }), this.add(t)
                    }, e.prototype._getAIGCStateInfo = function(e, t, n) {
                        var r = !1,
                            o = "",
                            s = a.D.BUSY,
                            c = "";
                        switch (!0) {
                            case t:
                                s = a.D.ABORT, c = i.c.AIGC_ReplyInterrupt, o = "abort";
                                break;
                            case n:
                                s = a.D.FINISH, c = i.c.AIGC_Error, o = "rollback";
                                break;
                            case e:
                                s = a.D.FINISH, c = i.c.AIGC_ReplyFinish, o = "finish";
                                break;
                            default:
                                c = i.c.AICG_Reply, r = !0
                        }
                        return {
                            isContinue: r,
                            state: s,
                            resolveName: o,
                            opType: c
                        }
                    }, e.prototype.sendAIGCPiece = function(e, t, n) {
                        return Object(r.__awaiter)(this, void 0, void 0, (function() {
                            var n, o, a, s, c, u, l, p;
                            return Object(r.__generator)(this, (function(r) {
                                switch (r.label) {
                                    case 0:
                                        return o = (n = this).taskId, a = n.range, s = n.isClear, c = n.optionType, u = n.aiResultType, l = n.aiStyle, p = i.d.DeleteAll, "continue" === c && (p = i.d.Write), [4, window.APP.editor.sendAIGCPiece({
                                            opType: t,
                                            range: a,
                                            taskId: o,
                                            content: e,
                                            textPara: p,
                                            isClear: s,
                                            resultType: u,
                                            style: l
                                        })];
                                    case 1:
                                        return [2, r.sent()]
                                }
                            }))
                        }))
                    }, e.prototype.insertAIGC = function() {
                        return Object(r.__awaiter)(this, void 0, void 0, (function() {
                            var e, t = this;
                            return Object(r.__generator)(this, (function(n) {
                                return e = function(n) {
                                    return Object(r.__awaiter)(t, void 0, void 0, (function() {
                                        var t, i, o, a, s, c, u, l;
                                        return Object(r.__generator)(this, (function(r) {
                                            switch (r.label) {
                                                case 0:
                                                    return i = (t = this).taskId, t.isAbort ? (n && n(!1), [2, !1]) : (o = Math.ceil(5 * Math.random()), [4, window.APP.editor.insertAIGCContent({
                                                        insertCount: o,
                                                        taskId: i
                                                    })]);
                                                case 1:
                                                    return a = r.sent(), s = a.importStat, c = a.aiRangeStart, u = a.aiRangeEnd, l = u - c, !this.hasAIContent && l > 0 && (this.hasAIContent = !0), 1 === s || 2 === s ? (n && n(!0), [2, !0]) : 0 !== s ? (n && n(!1), [2, !1]) : (this.timer = setTimeout((function() {
                                                        e(n)
                                                    })), [2, !0])
                                            }
                                        }))
                                    }))
                                }, [2, new Promise((function(t) {
                                    e(t)
                                }))]
                            }))
                        }))
                    }, e.prototype.switchAIGCContent = function(e) {
                        return Object(r.__awaiter)(this, void 0, void 0, (function() {
                            return Object(r.__generator)(this, (function(t) {
                                switch (t.label) {
                                    case 0:
                                        return this.state = a.D.BUSY, o.a.dispatchEvent(o.a.ai.AI_CONTENT_INSERT_STATUS, {
                                            status: this.state
                                        }), [4, window.APP.editor.switchAIGCContent(e)];
                                    case 1:
                                        return t.sent(), this.state = a.D.FINISH, o.a.dispatchEvent(o.a.ai.AI_CONTENT_INSERT_STATUS, {
                                            status: this.state
                                        }), [2]
                                }
                            }))
                        }))
                    }, e.prototype.setRange = function(e) {
                        this.range = e
                    }, e.prototype.setIndex = function(e) {
                        this.index = e
                    }, e.prototype.getIndex = function() {
                        return this.index
                    }, e.prototype.openSession = function() {}, e.prototype.start = function(e) {
                        this.begin(this.range, e);
                        var t = this.index;
                        this.index = this.latestIndex + 1;
                        var n = this;
                        return new Promise((function(e) {
                            return Object(r.__awaiter)(this, void 0, void 0, (function() {
                                var i, a, s, c;
                                return Object(r.__generator)(this, (function(r) {
                                    switch (r.label) {
                                        case 0:
                                            return [4, n.insertPromise];
                                        case 1:
                                            return i = r.sent(), a = n.getSendStatus(), s = n.getContentStatus(), (c = a && s) ? n.latestIndex = n.index : (n.index = t, 0 === t ? (n.isRestarting = !0, o.a.dispatchEvent(o.a.ai.AI_CONTENT_PANEL_VISIBLE_CHANGE, {
                                                visible: !1
                                            }), n.restartTimer = setTimeout((function() {
                                                o.a.dispatchEvent(o.a.ai.AI_CONTENT_PANEL_VISIBLE_CHANGE, {
                                                    visible: !0
                                                }), n.restartTimer && clearTimeout(n.restartTimer), n.restartTimer = null, n.isRestarting = !1
                                            }), 100)) : a && n.switchAIGCContent(t)), e({
                                                status: i,
                                                hasInserted: c
                                            }), [2]
                                    }
                                }))
                            }))
                        }))
                    }, e.prototype.closeSession = function() {
                        this.index = 0, this.latestIndex = 0, this.clearTimer()
                    }, e.prototype.clearTimer = function() {
                        this.timer && clearTimeout(this.timer), this.isRestarting || (this.restartTimer && clearTimeout(this.restartTimer), this.restartTimer = null), this.timer = null
                    }, e.prototype.onPaginationChange = function(e) {
                        this.index = e, this.switchAIGCContent(e)
                    }, Object.defineProperty(e.prototype, "content", {
                        get: function() {
                            return ""
                        },
                        enumerable: !1,
                        configurable: !0
                    }), e.prototype.setContent = function(e) {}, e.prototype.getProcessData = function() {
                        return {
                            taskId: this.taskId,
                            range: this.range,
                            isClear: this.isClear,
                            optionType: this.optionType,
                            aiResultType: this.aiResultType,
                            aiStyle: this.aiStyle,
                            state: this.state
                        }
                    }, e
                }(),
                u = new c
        },
        a710: function(e, t, n) {
            "use strict";
            n.d(t, "b", (function() {
                return a
            })), n.d(t, "a", (function() {
                return s
            }));
            var r = n("a9d8"),
                i = n.n(r),
                o = n("0b08"),
                a = {
                    RangePermission: "RangePermission",
                    Calculate: "Calculate",
                    CellHistory: "CellHistory",
                    AboutWps: "AboutWps",
                    CellPicture: "CellPicture",
                    AboutLaTeX: "AboutLaTeX",
                    AboutFileSlim: "AboutFileSlim",
                    FeedbackForm: "FeedbackForm",
                    UncertainSubtotal: "UncertainSubtotal",
                    RecordPermission: "RecordPermission",
                    CoverProduction: "CoverProduction",
                    WpsAIService: "WpsAIService",
                    EtWpsAIWoa: "EtWpsAIWoa",
                    KsheetDesc: "KsheetDesc",
                    PivotTable: "PivotTable",
                    ConditionFormat: "ConditionFormat",
                    HowCreateInstruction: "HowCreateInstruction",
                    SplitSheet: "SplitSheet",
                    AIPrivacyStatement: "AIPrivacyStatement",
                    ColProtect: "ColProtect",
                    ColType: "ColType",
                    ProtectRange: "ProtectRange",
                    AppView: "AppView",
                    DynamicArrayErrorHelp: "DynamicArrayErrorHelp",
                    LinkAIPPT: "LinkAIPPT",
                    Exclusive: "Exclusive",
                    EtProtectRange: "EtProtectRange",
                    ETExportDB: "ETExportDB"
                },
                s = function(e) {
                    return new Promise((t = i()(regeneratorRuntime.mark((function t(n) {
                        var r;
                        return regeneratorRuntime.wrap((function(t) {
                            for (;;) switch (t.prev = t.next) {
                                case 0:
                                    if (!o.a.has(o.a.types.Links)) {
                                        t.next = 6;
                                        break
                                    }
                                    return t.next = 3, o.a.exec(o.a.types.Links, {
                                        type: e
                                    });
                                case 3:
                                    return r = t.sent, n(r), t.abrupt("return");
                                case 6:
                                    n(null);
                                case 7:
                                case "end":
                                    return t.stop()
                            }
                        }), t, void 0)
                    }))), function(e) {
                        return t.apply(this, arguments)
                    }));
                    var t
                }
        },
        a9e1: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("b420")]).then(n.bind(null, "03b9")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        ab58: function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return a
            }));
            var r = n("e8b1"),
                i = n("c6c5"),
                o = n("ea8c"),
                a = function() {
                    var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : null,
                        t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : null,
                        n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : null,
                        a = {},
                        s = {},
                        c = Object(o.a)(o.b.OPEN_PASSWORD),
                        u = Object(o.a)(o.b.MODIFY_PASSWORD);
                    null !== t ? (a.version = t, a.history_id = n) : a.revision = e, a.connid = window.RPCClient.clientID;
                    var l = Object(r.b)(),
                        p = Object(r.c)(l);
                    if (c) {
                        var d = Object(r.a)(c, l);
                        a.open_password = d, s["X-Coop-Key"] = p
                    }
                    if (u) {
                        var h = Object(r.a)(u, l);
                        a.modify_password = h, s["X-Coop-Key"] = p
                    }
                    var f = {
                            headers: s
                        },
                        g = {},
                        b = window.APP.getConfig && window.APP.getConfig("rollbackTimeout");
                    return b && (g.timeout = b), {
                        types: i.a.HTTP_TYPES,
                        autoErrorToast: !1,
                        callAPI: function(e) {
                            return e.post("/api/v3/office/file/" + window.urlFileId + "/rollback", null, null, f).query(g).send(a).end()
                        }
                    }
                }
        },
        ac15: function(e, t, n) {
            var r, i, o, a, s, c;
            e.exports = (c = n("f68e"), i = (r = c).lib, o = i.Base, a = i.WordArray, (s = r.x64 = {}).Word = o.extend({
                init: function(e, t) {
                    this.high = e, this.low = t
                }
            }), s.WordArray = o.extend({
                init: function(e, t) {
                    e = this.words = e || [], this.sigBytes = null != t ? t : 8 * e.length
                },
                toX32: function() {
                    for (var e = this.words, t = e.length, n = [], r = 0; r < t; r++) {
                        var i = e[r];
                        n.push(i.high), n.push(i.low)
                    }
                    return a.create(n, this.sigBytes)
                },
                clone: function() {
                    for (var e = o.clone.call(this), t = e.words = this.words.slice(0), n = t.length, r = 0; r < n; r++) t[r] = t[r].clone();
                    return e
                }
            }), c)
        },
        ad58: function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), n("f63e"), n("deb0"), n("5d90"), n("d813"), function() {
                var e = r,
                    t = e.lib,
                    n = t.WordArray,
                    i = t.BlockCipher,
                    o = e.algo,
                    a = [57, 49, 41, 33, 25, 17, 9, 1, 58, 50, 42, 34, 26, 18, 10, 2, 59, 51, 43, 35, 27, 19, 11, 3, 60, 52, 44, 36, 63, 55, 47, 39, 31, 23, 15, 7, 62, 54, 46, 38, 30, 22, 14, 6, 61, 53, 45, 37, 29, 21, 13, 5, 28, 20, 12, 4],
                    s = [14, 17, 11, 24, 1, 5, 3, 28, 15, 6, 21, 10, 23, 19, 12, 4, 26, 8, 16, 7, 27, 20, 13, 2, 41, 52, 31, 37, 47, 55, 30, 40, 51, 45, 33, 48, 44, 49, 39, 56, 34, 53, 46, 42, 50, 36, 29, 32],
                    c = [1, 2, 4, 6, 8, 10, 12, 14, 15, 17, 19, 21, 23, 25, 27, 28],
                    u = [{
                        0: 8421888,
                        268435456: 32768,
                        536870912: 8421378,
                        805306368: 2,
                        1073741824: 512,
                        1342177280: 8421890,
                        1610612736: 8389122,
                        1879048192: 8388608,
                        2147483648: 514,
                        2415919104: 8389120,
                        2684354560: 33280,
                        2952790016: 8421376,
                        3221225472: 32770,
                        3489660928: 8388610,
                        3758096384: 0,
                        4026531840: 33282,
                        134217728: 0,
                        402653184: 8421890,
                        671088640: 33282,
                        939524096: 32768,
                        1207959552: 8421888,
                        1476395008: 512,
                        1744830464: 8421378,
                        2013265920: 2,
                        2281701376: 8389120,
                        2550136832: 33280,
                        2818572288: 8421376,
                        3087007744: 8389122,
                        3355443200: 8388610,
                        3623878656: 32770,
                        3892314112: 514,
                        4160749568: 8388608,
                        1: 32768,
                        268435457: 2,
                        536870913: 8421888,
                        805306369: 8388608,
                        1073741825: 8421378,
                        1342177281: 33280,
                        1610612737: 512,
                        1879048193: 8389122,
                        2147483649: 8421890,
                        2415919105: 8421376,
                        2684354561: 8388610,
                        2952790017: 33282,
                        3221225473: 514,
                        3489660929: 8389120,
                        3758096385: 32770,
                        4026531841: 0,
                        134217729: 8421890,
                        402653185: 8421376,
                        671088641: 8388608,
                        939524097: 512,
                        1207959553: 32768,
                        1476395009: 8388610,
                        1744830465: 2,
                        2013265921: 33282,
                        2281701377: 32770,
                        2550136833: 8389122,
                        2818572289: 514,
                        3087007745: 8421888,
                        3355443201: 8389120,
                        3623878657: 0,
                        3892314113: 33280,
                        4160749569: 8421378
                    }, {
                        0: 1074282512,
                        16777216: 16384,
                        33554432: 524288,
                        50331648: 1074266128,
                        67108864: 1073741840,
                        83886080: 1074282496,
                        100663296: 1073758208,
                        117440512: 16,
                        134217728: 540672,
                        150994944: 1073758224,
                        167772160: 1073741824,
                        184549376: 540688,
                        201326592: 524304,
                        218103808: 0,
                        234881024: 16400,
                        251658240: 1074266112,
                        8388608: 1073758208,
                        25165824: 540688,
                        41943040: 16,
                        58720256: 1073758224,
                        75497472: 1074282512,
                        92274688: 1073741824,
                        109051904: 524288,
                        125829120: 1074266128,
                        142606336: 524304,
                        159383552: 0,
                        176160768: 16384,
                        192937984: 1074266112,
                        209715200: 1073741840,
                        226492416: 540672,
                        243269632: 1074282496,
                        260046848: 16400,
                        268435456: 0,
                        285212672: 1074266128,
                        301989888: 1073758224,
                        318767104: 1074282496,
                        335544320: 1074266112,
                        352321536: 16,
                        369098752: 540688,
                        385875968: 16384,
                        402653184: 16400,
                        419430400: 524288,
                        436207616: 524304,
                        452984832: 1073741840,
                        469762048: 540672,
                        486539264: 1073758208,
                        503316480: 1073741824,
                        520093696: 1074282512,
                        276824064: 540688,
                        293601280: 524288,
                        310378496: 1074266112,
                        327155712: 16384,
                        343932928: 1073758208,
                        360710144: 1074282512,
                        377487360: 16,
                        394264576: 1073741824,
                        411041792: 1074282496,
                        427819008: 1073741840,
                        444596224: 1073758224,
                        461373440: 524304,
                        478150656: 0,
                        494927872: 16400,
                        511705088: 1074266128,
                        528482304: 540672
                    }, {
                        0: 260,
                        1048576: 0,
                        2097152: 67109120,
                        3145728: 65796,
                        4194304: 65540,
                        5242880: 67108868,
                        6291456: 67174660,
                        7340032: 67174400,
                        8388608: 67108864,
                        9437184: 67174656,
                        10485760: 65792,
                        11534336: 67174404,
                        12582912: 67109124,
                        13631488: 65536,
                        14680064: 4,
                        15728640: 256,
                        524288: 67174656,
                        1572864: 67174404,
                        2621440: 0,
                        3670016: 67109120,
                        4718592: 67108868,
                        5767168: 65536,
                        6815744: 65540,
                        7864320: 260,
                        8912896: 4,
                        9961472: 256,
                        11010048: 67174400,
                        12058624: 65796,
                        13107200: 65792,
                        14155776: 67109124,
                        15204352: 67174660,
                        16252928: 67108864,
                        16777216: 67174656,
                        17825792: 65540,
                        18874368: 65536,
                        19922944: 67109120,
                        20971520: 256,
                        22020096: 67174660,
                        23068672: 67108868,
                        24117248: 0,
                        25165824: 67109124,
                        26214400: 67108864,
                        27262976: 4,
                        28311552: 65792,
                        29360128: 67174400,
                        30408704: 260,
                        31457280: 65796,
                        32505856: 67174404,
                        17301504: 67108864,
                        18350080: 260,
                        19398656: 67174656,
                        20447232: 0,
                        21495808: 65540,
                        22544384: 67109120,
                        23592960: 256,
                        24641536: 67174404,
                        25690112: 65536,
                        26738688: 67174660,
                        27787264: 65796,
                        28835840: 67108868,
                        29884416: 67109124,
                        30932992: 67174400,
                        31981568: 4,
                        33030144: 65792
                    }, {
                        0: 2151682048,
                        65536: 2147487808,
                        131072: 4198464,
                        196608: 2151677952,
                        262144: 0,
                        327680: 4198400,
                        393216: 2147483712,
                        458752: 4194368,
                        524288: 2147483648,
                        589824: 4194304,
                        655360: 64,
                        720896: 2147487744,
                        786432: 2151678016,
                        851968: 4160,
                        917504: 4096,
                        983040: 2151682112,
                        32768: 2147487808,
                        98304: 64,
                        163840: 2151678016,
                        229376: 2147487744,
                        294912: 4198400,
                        360448: 2151682112,
                        425984: 0,
                        491520: 2151677952,
                        557056: 4096,
                        622592: 2151682048,
                        688128: 4194304,
                        753664: 4160,
                        819200: 2147483648,
                        884736: 4194368,
                        950272: 4198464,
                        1015808: 2147483712,
                        1048576: 4194368,
                        1114112: 4198400,
                        1179648: 2147483712,
                        1245184: 0,
                        1310720: 4160,
                        1376256: 2151678016,
                        1441792: 2151682048,
                        1507328: 2147487808,
                        1572864: 2151682112,
                        1638400: 2147483648,
                        1703936: 2151677952,
                        1769472: 4198464,
                        1835008: 2147487744,
                        1900544: 4194304,
                        1966080: 64,
                        2031616: 4096,
                        1081344: 2151677952,
                        1146880: 2151682112,
                        1212416: 0,
                        1277952: 4198400,
                        1343488: 4194368,
                        1409024: 2147483648,
                        1474560: 2147487808,
                        1540096: 64,
                        1605632: 2147483712,
                        1671168: 4096,
                        1736704: 2147487744,
                        1802240: 2151678016,
                        1867776: 4160,
                        1933312: 2151682048,
                        1998848: 4194304,
                        2064384: 4198464
                    }, {
                        0: 128,
                        4096: 17039360,
                        8192: 262144,
                        12288: 536870912,
                        16384: 537133184,
                        20480: 16777344,
                        24576: 553648256,
                        28672: 262272,
                        32768: 16777216,
                        36864: 537133056,
                        40960: 536871040,
                        45056: 553910400,
                        49152: 553910272,
                        53248: 0,
                        57344: 17039488,
                        61440: 553648128,
                        2048: 17039488,
                        6144: 553648256,
                        10240: 128,
                        14336: 17039360,
                        18432: 262144,
                        22528: 537133184,
                        26624: 553910272,
                        30720: 536870912,
                        34816: 537133056,
                        38912: 0,
                        43008: 553910400,
                        47104: 16777344,
                        51200: 536871040,
                        55296: 553648128,
                        59392: 16777216,
                        63488: 262272,
                        65536: 262144,
                        69632: 128,
                        73728: 536870912,
                        77824: 553648256,
                        81920: 16777344,
                        86016: 553910272,
                        90112: 537133184,
                        94208: 16777216,
                        98304: 553910400,
                        102400: 553648128,
                        106496: 17039360,
                        110592: 537133056,
                        114688: 262272,
                        118784: 536871040,
                        122880: 0,
                        126976: 17039488,
                        67584: 553648256,
                        71680: 16777216,
                        75776: 17039360,
                        79872: 537133184,
                        83968: 536870912,
                        88064: 17039488,
                        92160: 128,
                        96256: 553910272,
                        100352: 262272,
                        104448: 553910400,
                        108544: 0,
                        112640: 553648128,
                        116736: 16777344,
                        120832: 262144,
                        124928: 537133056,
                        129024: 536871040
                    }, {
                        0: 268435464,
                        256: 8192,
                        512: 270532608,
                        768: 270540808,
                        1024: 268443648,
                        1280: 2097152,
                        1536: 2097160,
                        1792: 268435456,
                        2048: 0,
                        2304: 268443656,
                        2560: 2105344,
                        2816: 8,
                        3072: 270532616,
                        3328: 2105352,
                        3584: 8200,
                        3840: 270540800,
                        128: 270532608,
                        384: 270540808,
                        640: 8,
                        896: 2097152,
                        1152: 2105352,
                        1408: 268435464,
                        1664: 268443648,
                        1920: 8200,
                        2176: 2097160,
                        2432: 8192,
                        2688: 268443656,
                        2944: 270532616,
                        3200: 0,
                        3456: 270540800,
                        3712: 2105344,
                        3968: 268435456,
                        4096: 268443648,
                        4352: 270532616,
                        4608: 270540808,
                        4864: 8200,
                        5120: 2097152,
                        5376: 268435456,
                        5632: 268435464,
                        5888: 2105344,
                        6144: 2105352,
                        6400: 0,
                        6656: 8,
                        6912: 270532608,
                        7168: 8192,
                        7424: 268443656,
                        7680: 270540800,
                        7936: 2097160,
                        4224: 8,
                        4480: 2105344,
                        4736: 2097152,
                        4992: 268435464,
                        5248: 268443648,
                        5504: 8200,
                        5760: 270540808,
                        6016: 270532608,
                        6272: 270540800,
                        6528: 270532616,
                        6784: 8192,
                        7040: 2105352,
                        7296: 2097160,
                        7552: 0,
                        7808: 268435456,
                        8064: 268443656
                    }, {
                        0: 1048576,
                        16: 33555457,
                        32: 1024,
                        48: 1049601,
                        64: 34604033,
                        80: 0,
                        96: 1,
                        112: 34603009,
                        128: 33555456,
                        144: 1048577,
                        160: 33554433,
                        176: 34604032,
                        192: 34603008,
                        208: 1025,
                        224: 1049600,
                        240: 33554432,
                        8: 34603009,
                        24: 0,
                        40: 33555457,
                        56: 34604032,
                        72: 1048576,
                        88: 33554433,
                        104: 33554432,
                        120: 1025,
                        136: 1049601,
                        152: 33555456,
                        168: 34603008,
                        184: 1048577,
                        200: 1024,
                        216: 34604033,
                        232: 1,
                        248: 1049600,
                        256: 33554432,
                        272: 1048576,
                        288: 33555457,
                        304: 34603009,
                        320: 1048577,
                        336: 33555456,
                        352: 34604032,
                        368: 1049601,
                        384: 1025,
                        400: 34604033,
                        416: 1049600,
                        432: 1,
                        448: 0,
                        464: 34603008,
                        480: 33554433,
                        496: 1024,
                        264: 1049600,
                        280: 33555457,
                        296: 34603009,
                        312: 1,
                        328: 33554432,
                        344: 1048576,
                        360: 1025,
                        376: 34604032,
                        392: 33554433,
                        408: 34603008,
                        424: 0,
                        440: 34604033,
                        456: 1049601,
                        472: 1024,
                        488: 33555456,
                        504: 1048577
                    }, {
                        0: 134219808,
                        1: 131072,
                        2: 134217728,
                        3: 32,
                        4: 131104,
                        5: 134350880,
                        6: 134350848,
                        7: 2048,
                        8: 134348800,
                        9: 134219776,
                        10: 133120,
                        11: 134348832,
                        12: 2080,
                        13: 0,
                        14: 134217760,
                        15: 133152,
                        2147483648: 2048,
                        2147483649: 134350880,
                        2147483650: 134219808,
                        2147483651: 134217728,
                        2147483652: 134348800,
                        2147483653: 133120,
                        2147483654: 133152,
                        2147483655: 32,
                        2147483656: 134217760,
                        2147483657: 2080,
                        2147483658: 131104,
                        2147483659: 134350848,
                        2147483660: 0,
                        2147483661: 134348832,
                        2147483662: 134219776,
                        2147483663: 131072,
                        16: 133152,
                        17: 134350848,
                        18: 32,
                        19: 2048,
                        20: 134219776,
                        21: 134217760,
                        22: 134348832,
                        23: 131072,
                        24: 0,
                        25: 131104,
                        26: 134348800,
                        27: 134219808,
                        28: 134350880,
                        29: 133120,
                        30: 2080,
                        31: 134217728,
                        2147483664: 131072,
                        2147483665: 2048,
                        2147483666: 134348832,
                        2147483667: 133152,
                        2147483668: 32,
                        2147483669: 134348800,
                        2147483670: 134217728,
                        2147483671: 134219808,
                        2147483672: 134350880,
                        2147483673: 134217760,
                        2147483674: 134219776,
                        2147483675: 0,
                        2147483676: 133120,
                        2147483677: 2080,
                        2147483678: 131104,
                        2147483679: 134350848
                    }],
                    l = [4160749569, 528482304, 33030144, 2064384, 129024, 8064, 504, 2147483679],
                    p = o.DES = i.extend({
                        _doReset: function() {
                            for (var e = this._key.words, t = [], n = 0; n < 56; n++) {
                                var r = a[n] - 1;
                                t[n] = e[r >>> 5] >>> 31 - r % 32 & 1
                            }
                            for (var i = this._subKeys = [], o = 0; o < 16; o++) {
                                var u = i[o] = [],
                                    l = c[o];
                                for (n = 0; n < 24; n++) u[n / 6 | 0] |= t[(s[n] - 1 + l) % 28] << 31 - n % 6, u[4 + (n / 6 | 0)] |= t[28 + (s[n + 24] - 1 + l) % 28] << 31 - n % 6;
                                for (u[0] = u[0] << 1 | u[0] >>> 31, n = 1; n < 7; n++) u[n] = u[n] >>> 4 * (n - 1) + 3;
                                u[7] = u[7] << 5 | u[7] >>> 27
                            }
                            var p = this._invSubKeys = [];
                            for (n = 0; n < 16; n++) p[n] = i[15 - n]
                        },
                        encryptBlock: function(e, t) {
                            this._doCryptBlock(e, t, this._subKeys)
                        },
                        decryptBlock: function(e, t) {
                            this._doCryptBlock(e, t, this._invSubKeys)
                        },
                        _doCryptBlock: function(e, t, n) {
                            this._lBlock = e[t], this._rBlock = e[t + 1], d.call(this, 4, 252645135), d.call(this, 16, 65535), h.call(this, 2, 858993459), h.call(this, 8, 16711935), d.call(this, 1, 1431655765);
                            for (var r = 0; r < 16; r++) {
                                for (var i = n[r], o = this._lBlock, a = this._rBlock, s = 0, c = 0; c < 8; c++) s |= u[c][((a ^ i[c]) & l[c]) >>> 0];
                                this._lBlock = a, this._rBlock = o ^ s
                            }
                            var p = this._lBlock;
                            this._lBlock = this._rBlock, this._rBlock = p, d.call(this, 1, 1431655765), h.call(this, 8, 16711935), h.call(this, 2, 858993459), d.call(this, 16, 65535), d.call(this, 4, 252645135), e[t] = this._lBlock, e[t + 1] = this._rBlock
                        },
                        keySize: 2,
                        ivSize: 2,
                        blockSize: 2
                    });

                function d(e, t) {
                    var n = (this._lBlock >>> e ^ this._rBlock) & t;
                    this._rBlock ^= n, this._lBlock ^= n << e
                }

                function h(e, t) {
                    var n = (this._rBlock >>> e ^ this._lBlock) & t;
                    this._lBlock ^= n, this._rBlock ^= n << e
                }
                e.DES = i._createHelper(p);
                var f = o.TripleDES = i.extend({
                    _doReset: function() {
                        var e = this._key.words;
                        if (2 !== e.length && 4 !== e.length && e.length < 6) throw new Error("Invalid key length - 3DES requires the key length to be 64, 128, 192 or >192.");
                        var t = e.slice(0, 2),
                            r = e.length < 4 ? e.slice(0, 2) : e.slice(2, 4),
                            i = e.length < 6 ? e.slice(0, 2) : e.slice(4, 6);
                        this._des1 = p.createEncryptor(n.create(t)), this._des2 = p.createEncryptor(n.create(r)), this._des3 = p.createEncryptor(n.create(i))
                    },
                    encryptBlock: function(e, t) {
                        this._des1.encryptBlock(e, t), this._des2.decryptBlock(e, t), this._des3.encryptBlock(e, t)
                    },
                    decryptBlock: function(e, t) {
                        this._des3.decryptBlock(e, t), this._des2.encryptBlock(e, t), this._des1.decryptBlock(e, t)
                    },
                    keySize: 6,
                    ivSize: 2,
                    blockSize: 2
                });
                e.TripleDES = i._createHelper(f)
            }(), r.TripleDES)
        },
        ad7f: function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), n("d813"), r.pad.Iso97971 = {
                pad: function(e, t) {
                    e.concat(r.lib.WordArray.create([2147483648], 1)), r.pad.ZeroPadding.pad(e, t)
                },
                unpad: function(e) {
                    r.pad.ZeroPadding.unpad(e), e.sigBytes--
                }
            }, r.pad.Iso97971)
        },
        af78: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("f436")]).then(n.bind(null, "037f")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        afaf: function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return i
            }));
            var r = n("5ac7"),
                i = function(e) {
                    return e ? e.replace(/(.*)(\/l\/.+)/i, (function(e, t, n) {
                        return "".concat(Object(r.b)(n).href)
                    })) : ""
                }
        },
        afee: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("0f21"), n.e("9cf3")]).then(n.bind(null, "110e")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        b4ed: function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), n("d813"), r.mode.CTRGladman = function() {
                var e = r.lib.BlockCipherMode.extend();

                function t(e) {
                    if (255 == (e >> 24 & 255)) {
                        var t = e >> 16 & 255,
                            n = e >> 8 & 255,
                            r = 255 & e;
                        255 === t ? (t = 0, 255 === n ? (n = 0, 255 === r ? r = 0 : ++r) : ++n) : ++t, e = 0, e += t << 16, e += n << 8, e += r
                    } else e += 1 << 24;
                    return e
                }
                var n = e.Encryptor = e.extend({
                    processBlock: function(e, n) {
                        var r = this._cipher,
                            i = r.blockSize,
                            o = this._iv,
                            a = this._counter;
                        o && (a = this._counter = o.slice(0), this._iv = void 0),
                            function(e) {
                                0 === (e[0] = t(e[0])) && (e[1] = t(e[1]))
                            }(a);
                        var s = a.slice(0);
                        r.encryptBlock(s, 0);
                        for (var c = 0; c < i; c++) e[n + c] ^= s[c]
                    }
                });
                return e.Decryptor = n, e
            }(), r.mode.CTRGladman)
        },
        b513: function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return g
            })), n.d(t, "b", (function() {
                return y
            }));
            var r = n("134e"),
                i = n.n(r),
                o = n("10b1"),
                a = n.n(o),
                s = n("e8d1"),
                c = n.n(s),
                u = n("6b8d"),
                l = n.n(u),
                p = n("6633"),
                d = n.n(p),
                h = n("958f"),
                f = n("8a96"),
                g = {
                    TITLE: 1,
                    TAG: 2,
                    TEXT: 3,
                    ID: 4,
                    TYPE: 5,
                    CONTENT: 6,
                    LOCKCONTENTS: 7,
                    LOCKCONTROL: 8,
                    APPEARANCE: 9,
                    TEMPORARY: 10,
                    PLACEHOLDERTEXT: 11,
                    SHOWINGPLACEHOLDERTEXT: 12,
                    EXTENSIONDATA: 13,
                    COLOR: 14,
                    STATUS: 15,
                    PERMISSIONS: 16
                },
                b = {
                    insertControlCallbacks: new Set,
                    deleteControlCallbacks: new Set,
                    changeControlCallbacks: new Set,
                    propertySettingsInterceptionCallbacks: new Set
                },
                y = function() {
                    function e(t, n, r) {
                        l()(this, e), this.editor = t, this.api = n, this.data = r, this.data.doc.attachObserver(this), this.apiEvent = window.APP.formatContentController ? window.APP.formatContentController.apiEvent : new f.a(this.data.doc), this.apiEvent.attachObserver(this), this.isCached = !1, this.cache = [], this.cacheById = {}, this.fnList = b, this._reventHightlightItems = []
                    }
                    return d()(e, [{
                        key: "getTempReverseHighlight",
                        value: function(e) {
                            return -1 !== this._reventHightlightItems.indexOf(e)
                        }
                    }, {
                        key: "setTempReverseHighlight",
                        value: function(e) {
                            var t = !(arguments.length > 1 && void 0 !== arguments[1]) || arguments[1];
                            if (e)
                                if (t) - 1 === this._reventHightlightItems.indexOf(e) && (this._reventHightlightItems.push(e), window.APP.workspace.refreshForcedly());
                                else {
                                    var n = this._reventHightlightItems.indexOf(e);
                                    n > -1 && (this._reventHightlightItems.splice(n, 1), window.APP.workspace.refreshForcedly())
                                }
                        }
                    }, {
                        key: "_clearCache",
                        value: function() {
                            this.isCached = !1, this.cache = [], this.cacheById = {}
                        }
                    }, {
                        key: "clearAll",
                        value: function() {
                            this._clearCache(), this.data.doc.detachObserver(this), this.apiEvent.detachObserver(this)
                        }
                    }, {
                        key: "onInsertText",
                        value: function() {
                            this._clearCache()
                        }
                    }, {
                        key: "onDeleteText",
                        value: function() {
                            this._clearCache()
                        }
                    }, {
                        key: "_getAllData",
                        value: function() {
                            if (!this.isCached) {
                                var e = this._range,
                                    t = e.pos,
                                    n = e.len;
                                this.cache = this._src.collect(t, n).filter((function(e) {
                                    return e.isRichText || e.isDropdownList || e.isDate || e.isPureText || e.isPicture || e.isComboBox || e.isCheckBox || e.isRepeatSec || e.isRepeatItem
                                })), this.cacheById = (this.cache || []).reduce((function(e, t, n) {
                                    return (e[t.id] = [t, n]) && e
                                }), {}), this.isCached = !0
                            }
                        }
                    }, {
                        key: "_getItem",
                        value: function(e) {
                            if (this._getAllData(), e instanceof Array) {
                                var t = e,
                                    n = c()(t, 2),
                                    r = n[0],
                                    i = n[1],
                                    o = (this.cacheById[i] || [])[0];
                                if (i && o) return o;
                                if (i) return;
                                e = r
                            }
                            return this.cache[e]
                        }
                    }, {
                        key: "getItem",
                        value: function(e) {
                            return this._getItem(e)
                        }
                    }, {
                        key: "getFilterFns",
                        value: function(e) {
                            var t = {
                                range: function(e) {
                                    return function(t) {
                                        return e.Start <= t.pos && e.End >= t.pos + t.len
                                    }
                                },
                                tag: function(e) {
                                    return function(t) {
                                        return t.tag == e
                                    }
                                },
                                title: function(e) {
                                    return function(t) {
                                        return t.title == e
                                    }
                                }
                            };
                            return Object.keys(e).reduce((function(n, r) {
                                var i = t[r];
                                return i && n.push(i(e[r])), n
                            }), [])
                        }
                    }, {
                        key: "getIndexsByOptions",
                        value: function(e, t) {
                            var n = a()({}, e ? {
                                    range: e
                                } : {}, t || {}),
                                r = this.getFilterFns(n);
                            return this._getAllData(), this.cache.reduce((function(e, t, n) {
                                return r.every((function(e) {
                                    return e(t)
                                })) && e.push(n), e
                            }), [])
                        }
                    }, {
                        key: "getItemAndIndexByID",
                        value: function(e) {
                            return this._getAllData(), this.cacheById[e]
                        }
                    }, {
                        key: "getItemById",
                        value: function(e) {
                            return (this.getItemAndIndexByID(e) || [])[0]
                        }
                    }, {
                        key: "getItemsCount",
                        value: function(e, t) {
                            return e || t ? this.getIndexsByOptions(e, t).length : (this._getAllData(), this.cache.length)
                        }
                    }, {
                        key: "getItemInfo",
                        value: function(e, t) {
                            var n = this._getItem(e);
                            if (!n) return !1;
                            switch (t) {
                                case g.TITLE:
                                    return n.title;
                                case g.TAG:
                                    return n.tag;
                                case g.TEXT:
                                    var r = n.pos,
                                        i = n.len;
                                    return this.data.doc.concernRanges.some((function(e) {
                                        return r >= e.pos && r + i <= e.pos + e.len
                                    })) || this.api.queryRange({
                                        gcpCurrent: r,
                                        length: Math.max(1e3, i)
                                    }), Object(h.e)(this.data, [{
                                        pos: r,
                                        len: i
                                    }]);
                                case g.ID:
                                    return n.id;
                                case g.TYPE:
                                    return n.type;
                                case g.CONTENT:
                                    var o = n.pos,
                                        a = n.len;
                                    return Object(h.e)(this.data, [{
                                        pos: o,
                                        len: a
                                    }]);
                                case g.LOCKCONTENTS:
                                    return n.lockContent;
                                case g.LOCKCONTROL:
                                    return n.lockControl;
                                case g.APPEARANCE:
                                    return n.appearance;
                                case g.TEMPORARY:
                                    return n.temporary;
                                case g.PLACEHOLDERTEXT:
                                    return n.placeholderText;
                                case g.SHOWINGPLACEHOLDERTEXT:
                                    return n.showPlcHdr;
                                case g.EXTENSIONDATA:
                                    return n.extensionData.extProperties || [];
                                case g.COLOR:
                                    return n.rgbaColor;
                                case g.STATUS:
                                    return Object(f.c)(n.id);
                                case g.PERMISSIONS:
                                    var s = n.extensionData,
                                        c = s.permissionList;
                                    if (!s.isPermissioned) return;
                                    return c || [];
                                default:
                                    return !1
                            }
                        }
                    }, {
                        key: "getItemRange",
                        value: function(e) {
                            var t = this._getItem(e);
                            return !!t && {
                                len: t.len,
                                pos: t.pos
                            }
                        }
                    }, {
                        key: "setItemsContent",
                        value: function(e, t, n) {
                            return this.editor.setControlsContents({
                                value: e,
                                key: t,
                                compareTitle: n
                            }), !0
                        }
                    }, {
                        key: "setItemInfo",
                        value: function(e, t, n, r) {
                            var i = this._getItem(e);
                            if (!i) return !1;
                            var o = this.data.selection,
                                a = {
                                    pos: i.pos,
                                    len: i.len,
                                    type: i.type
                                };
                            switch (t) {
                                case g.TITLE:
                                    return this.editor.setControlTitle(i, n, r), !0;
                                case g.TAG:
                                    return this.editor.setControlTag(i, n, r), !0;
                                case g.TEXT:
                                    var s = {
                                        pos: i.pos + 1,
                                        len: i.len - 2
                                    };
                                    return o.setPosition(s.pos, s.pos + s.len), this.editor.insertText(n, {
                                        replace: !0
                                    }), !0;
                                case g.LOCKCONTENTS:
                                    return a.lockContent = n, this.editor.editContentControl(a, r), !0;
                                case g.LOCKCONTROL:
                                    return a.lockControl = n, this.editor.editContentControl(a, r), !0;
                                case g.APPEARANCE:
                                    return a.appearance = n, this.editor.editContentControl(a, r), !0;
                                case g.TYPE:
                                    return a.type = n, this.editor.editContentControl(a, r), !0;
                                case g.TEMPORARY:
                                    return a.temporary = n, this.editor.editContentControl(a, r), !0;
                                case g.PLACEHOLDERTEXT:
                                    return a.placeholderText = n, a.bSendSelectionBack = !1, this.editor.editContentControl(a, r), !0;
                                case g.CONTENT:
                                    var c = {
                                        pos: i.pos + 1,
                                        len: i.len - 2
                                    };
                                    if (o.setPosition(c.pos, c.pos + c.len), n) this.editor.insertText(n, {
                                        replace: !0
                                    });
                                    else {
                                        var u = i.isDate;
                                        this.editor.updatePlcHdrSync(c.pos, c.len, "", !0, u)
                                    }
                                    return !0;
                                case g.COLOR:
                                    return a.color = n, this.editor.editContentControl(a, r), !0;
                                case g.STATUS:
                                    return Object(f.f)(i.id, n), !0;
                                default:
                                    return !1
                            }
                        }
                    }, {
                        key: "deleteItem",
                        value: function(e, t, n) {
                            var r = this._getItem(e);
                            return !!r && (this.editor.deleteContentControl(r.pos, r.len, !t, n), !0)
                        }
                    }, {
                        key: "locate",
                        value: function(e, t, n) {
                            var r = e.pos + 1;
                            this.data.selection.setPosition(r, r, {
                                isChangedByFuncKeys: !0,
                                funcKey: "right"
                            }), this.editor.workspace.makeContentVisible(r, {
                                diffY: 100
                            }).promise.then((function() {
                                if (t && t(), n) {
                                    var r = n.color,
                                        i = void 0 === r ? "#FFFF00" : r,
                                        o = n.isImmediately,
                                        a = void 0 === o || o,
                                        s = n.blinkTime,
                                        c = void 0 === s ? 800 : s,
                                        u = n.intervalTime,
                                        l = void 0 === u ? 1600 : u,
                                        p = n.totalTime,
                                        d = {
                                            color: i,
                                            isImmediately: a,
                                            blinkTime: c,
                                            intervalTime: l,
                                            totalTime: void 0 === p ? 3e3 : p
                                        };
                                    window.APP.openApi.highlightRange(e, d)
                                }
                            }))
                        }
                    }, {
                        key: "setMultiLine",
                        value: function(e, t, n) {
                            var r = this._getItem(e);
                            if (!r || !r.isPureText || t === r.multiLine) return n && n({
                                success: !1,
                                apiErrorMessage: "This control cannot set the MultiLine property"
                            }), !1;
                            var i = {
                                pos: r.pos,
                                len: r.len,
                                type: r.type,
                                multiLine: t
                            };
                            this.editor.editContentControl(i, n)
                        }
                    }, {
                        key: "setChecked",
                        value: function(e, t) {
                            var n = this._getItem(e);
                            if (!n || !n.isCheckBox || t === n.isChecked) return !1;
                            var r = {
                                pos: n.pos,
                                len: n.len,
                                type: n.type,
                                isChecked: t
                            };
                            this.editor.editContentControl(r)
                        }
                    }, {
                        key: "setDateDisplayFormat",
                        value: function(e, t) {
                            var n = this._getItem(e);
                            if (!n || !n.isDate || t === n.displayFormat) return !1;
                            var r = {
                                pos: n.pos,
                                len: n.len,
                                type: n.type,
                                displayFormat: t
                            };
                            this.editor.editContentControl(r)
                        }
                    }, {
                        key: "setFullDate",
                        value: function(e, t) {
                            var n = this._getItem(e);
                            if (!n || !n.isDate || t === n.fullDate) return !1;
                            var r = {
                                pos: n.pos,
                                len: n.len,
                                type: n.type,
                                fullDate: t
                            };
                            this.editor.editContentControl(r)
                        }
                    }, {
                        key: "deleteRepeatItem",
                        value: function(e, t) {
                            if (!e || !e.isRepeatItem) return !1;
                            var n = e.pos,
                                r = e.len;
                            return this.editor.deleteContentControl(n, r, !1, t), !0
                        }
                    }, {
                        key: "insertRepeatItem",
                        value: function(e, t) {
                            this.editor.addRepeatSecItem(e, t)
                        }
                    }, {
                        key: "addOrEditControlExtensionData",
                        value: function(e, t, n, r) {
                            var i = this._getItem(e);
                            if (!i) return !1;
                            var o = {
                                pos: i.pos,
                                len: i.len,
                                properties: t,
                                permissions: n
                            };
                            return this.editor.addOrEditControlExtensionData(o, r)
                        }
                    }, {
                        key: "removeControlExtensionData",
                        value: function(e, t, n, r, i) {
                            var o = this._getItem(e);
                            if (!o) return !1;
                            var a = {
                                pos: o.pos,
                                len: o.len,
                                keys: t,
                                permissions: n,
                                clearPermission: r
                            };
                            return this.editor.removeControlExtensionData(a, i)
                        }
                    }, {
                        key: "_parseData",
                        value: function(e) {
                            var t = this,
                                n = e.data,
                                r = e.parentKey,
                                o = void 0 === r ? "" : r,
                                a = e.result,
                                s = e.options,
                                c = void 0 === s ? {} : s,
                                u = c.separator,
                                l = void 0 === u ? "" : u,
                                p = c.itemPrefix,
                                d = void 0 === p ? "" : p,
                                h = c.fieldPrefix,
                                f = void 0 === h ? "" : h;
                            switch (!0) {
                                case Array.isArray(n):
                                    a.copyItems.push({
                                        key: "" + (d ? d + l : "") + o,
                                        cnt: n.length - 1
                                    }), n.forEach((function(e) {
                                        t._parseData({
                                            data: e,
                                            parentKey: o,
                                            result: a,
                                            options: c
                                        })
                                    }));
                                    break;
                                case "object" === (void 0 === n ? "undefined" : i()(n)):
                                    for (var g in n) {
                                        var b = n[g];
                                        this._parseData({
                                            data: b,
                                            parentKey: "" + (o ? o + l : "") + g,
                                            result: a,
                                            options: c
                                        })
                                    }
                                    break;
                                default:
                                    a.replaceItems.push({
                                        key: "" + (f ? f + l : "") + o,
                                        value: n
                                    })
                            }
                        }
                    }, {
                        key: "importDataIntoItems",
                        value: function(e, t) {
                            try {
                                if (e && "object" === (void 0 === e ? "undefined" : i()(e)) && !Array.isArray(e)) {
                                    var n = {
                                        copyItems: [],
                                        replaceItems: [],
                                        compareTitle: t.keyword === g.TITLE
                                    };
                                    return this._parseData({
                                        data: e,
                                        result: n,
                                        options: t
                                    }), this.editor.replaceControlContent(n), !0
                                }
                            } catch (e) {
                                console.error(e)
                            }
                            return !1
                        }
                    }, {
                        key: "handleControlInsert",
                        value: function(e, t) {
                            var n = t.type;
                            void 0 !== n && 10 !== n && 11 !== n && this.fnList.insertControlCallbacks.forEach((function(e) {
                                return e(t)
                            }))
                        }
                    }, {
                        key: "onControlInsert",
                        value: function(e) {
                            "function" == typeof e && this.fnList.insertControlCallbacks.add(e)
                        }
                    }, {
                        key: "offControlInsert",
                        value: function(e) {
                            this.fnList.insertControlCallbacks.delete(e)
                        }
                    }, {
                        key: "handleControlDelete",
                        value: function(e, t) {
                            var n = t.type;
                            void 0 !== n && 10 !== n && 11 !== n && this.fnList.deleteControlCallbacks.forEach((function(e) {
                                return e(t)
                            }))
                        }
                    }, {
                        key: "onControlDelete",
                        value: function(e) {
                            "function" == typeof e && this.fnList.deleteControlCallbacks.add(e)
                        }
                    }, {
                        key: "offControlDelete",
                        value: function(e) {
                            this.fnList.deleteControlCallbacks.delete(e)
                        }
                    }, {
                        key: "handleControlContentChange",
                        value: function(e, t) {
                            var n = t.type;
                            void 0 !== n && 10 !== n && 11 !== n && this.fnList.changeControlCallbacks.forEach((function(e) {
                                return e(t)
                            }))
                        }
                    }, {
                        key: "onControlContentChange",
                        value: function(e) {
                            "function" == typeof e && this.fnList.changeControlCallbacks.add(e)
                        }
                    }, {
                        key: "offControlContentChange",
                        value: function(e) {
                            this.fnList.changeControlCallbacks.delete(e)
                        }
                    }, {
                        key: "handleControlPropertySettingsInterception",
                        value: function(e, t) {
                            var n = t.type;
                            void 0 !== n && 10 !== n && 11 !== n && this.fnList.propertySettingsInterceptionCallbacks.forEach((function(e) {
                                return e(t)
                            }))
                        }
                    }, {
                        key: "onControlPropertySettingsInterception",
                        value: function(e) {
                            "function" == typeof e && this.fnList.propertySettingsInterceptionCallbacks.add(e)
                        }
                    }, {
                        key: "offControlPropertySettingsInterception",
                        value: function(e) {
                            this.fnList.propertySettingsInterceptionCallbacks.delete(e)
                        }
                    }, {
                        key: "_range",
                        get: function() {
                            return {
                                pos: 0,
                                len: this.data.doc.getTextSize()
                            }
                        }
                    }, {
                        key: "_src",
                        get: function() {
                            return this.data.doc.contentControls
                        }
                    }]), e
                }()
        },
        b5f7: function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), n("d813"), r.pad.Iso10126 = {
                pad: function(e, t) {
                    var n = 4 * t,
                        i = n - e.sigBytes % n;
                    e.concat(r.lib.WordArray.random(i - 1)).concat(r.lib.WordArray.create([i << 24], 1))
                },
                unpad: function(e) {
                    var t = 255 & e.words[e.sigBytes - 1 >>> 2];
                    e.sigBytes -= t
                }
            }, r.pad.Iso10126)
        },
        bc33: function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return o
            }));
            var r = n("134e"),
                i = n.n(r);

            function o(e) {
                for (var t = arguments.length, n = Array(t > 1 ? t - 1 : 0), r = 1; r < t; r++) n[r - 1] = arguments[r];
                var a = !0,
                    s = !1,
                    c = void 0;
                try {
                    for (var u, l = n[Symbol.iterator](); !(a = (u = l.next()).done); a = !0) {
                        var p = u.value;
                        if (p && "object" === (void 0 === p ? "undefined" : i()(p)))
                            for (var d in p) "object" === i()(p[d]) && null !== p[d] ? (e[d] || (e[d] = {}), "object" === i()(e[d]) && o(e[d], p[d])) : e[d] = p[d]
                    }
                } catch (e) {
                    s = !0, c = e
                } finally {
                    try {
                        !a && l.return && l.return()
                    } finally {
                        if (s) throw c
                    }
                }
                return e
            }
        },
        c4f4: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f756"), n.e("0f21"), n.e("3096"), n.e("4513")]).then(n.bind(null, "c643")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        c571: function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), n("d813"), r.pad.NoPadding = {
                pad: function() {},
                unpad: function() {}
            }, r.pad.NoPadding)
        },
        c86e: function(e, t, n) {
            "use strict";
            n.d(t, "c", (function() {
                return s
            })), n.d(t, "e", (function() {
                return c
            })), n.d(t, "b", (function() {
                return u
            })), n.d(t, "a", (function() {
                return l
            })), n.d(t, "d", (function() {
                return p
            }));
            var r, i = n("0d77"),
                o = n("b4d0"),
                a = n("5ab1"),
                s = function(e) {
                    var t = "".concat(a.d, "/prompt/category/list?tag=").concat(e, "&scene=weboffice&client_type=").concat(i.a, "&source=").concat(a.b);
                    return {
                        types: o.a.HTTP_TYPES,
                        autoErrorToast: !1,
                        callAPI: function(e) {
                            var n = {
                                headers: a.h,
                                withCredentials: !0
                            };
                            return e.get(t, null, null, n).end()
                        }
                    }
                },
                c = function(e) {
                    var t = function(e, t) {
                            void 0 === t && (t = a.g);
                            var n = new URLSearchParams(t);
                            return Object.keys(e).forEach((function(t) {
                                n.set(t, "".concat(e[t] || ""))
                            })), n
                        }({
                            text: e.text,
                            top_k: e.topK,
                            tag: "main_page",
                            source: "wps"
                        }, a.g),
                        n = "".concat(a.f, "/vector/prompt/search?").concat(t);
                    return {
                        types: o.a.HTTP_TYPES,
                        autoErrorToast: !1,
                        callAPI: function(e) {
                            var t = {
                                headers: a.h,
                                withCredentials: !0
                            };
                            return e.get(n, null, null, t).end()
                        }
                    }
                },
                u = function(e) {
                    return "".concat(a.d, "/session/message/").concat(e, "/comment?scene=weboffice&client_type=").concat(i.a, "&source=").concat(a.b)
                };
            ! function(e) {
                e.UP = "up", e.DOWN = "down"
            }(r || (r = {}));
            var l = function(e) {
                    var t = e.messageId,
                        n = e.commentStatus;
                    return {
                        types: o.a.HTTP_TYPES,
                        autoErrorToast: !1,
                        callAPI: function(e) {
                            var r = {
                                    comment_status: n
                                },
                                i = {
                                    headers: a.h,
                                    withCredentials: !0
                                },
                                o = e.post(u(t), r, null, i);
                            return o.xhr.withCredentials = !0, o.send({
                                comment_status: n
                            }).end()
                        }
                    }
                },
                p = function(e) {
                    var t = e.messageId;
                    return {
                        types: o.a.HTTP_TYPES,
                        autoErrorToast: !1,
                        callAPI: function(e) {
                            return window.__WPSENV__.request({
                                url: u(t),
                                method: "DELETE",
                                headers: a.h,
                                withCredentials: !0
                            }).end()
                        }
                    }
                }
        },
        c8f5: function(e, t, n) {
            "use strict";
            var r = n("ef68"),
                i = n("4a1f"),
                o = n("f77b"),
                a = n.n(o),
                s = n("a9e1"),
                c = n.n(s),
                u = n("81bb"),
                l = n.n(u),
                p = n("98b2"),
                d = n.n(p),
                h = n("0853"),
                f = n.n(h),
                g = n("07cb"),
                b = n.n(g),
                y = n("eb16"),
                v = n.n(y),
                _ = n("722b"),
                m = n.n(_),
                w = n("428d"),
                O = n.n(w),
                C = n("9f19"),
                P = n.n(C),
                E = n("7255"),
                k = n.n(E),
                T = n("5a59"),
                x = n.n(T),
                A = n("afee"),
                S = n.n(A),
                I = n("59c9"),
                j = n.n(I),
                R = n("f7dc"),
                D = n.n(R),
                L = n("99d2"),
                N = n.n(L),
                H = n("67d6"),
                M = n.n(H),
                F = n("7494"),
                B = n.n(F),
                W = n("788b"),
                z = n.n(W),
                U = n("af78"),
                G = n.n(U),
                V = {
                    mobile: {
                        export_pdf: P.a,
                        export_img: k.a,
                        export_officetype: x.a,
                        open_history_record: S.a,
                        exec_ai_dialog: f.a,
                        open_set_password: G.a,
                        open_rename_dialog: j.a,
                        exec_rename: N.a,
                        exec_load_aiword: D.a,
                        open_find: z.a
                    },
                    pc: {
                        export_pdf: a.a,
                        export_img: c.a,
                        export_officetype: l.a,
                        open_history_record: d.a,
                        exec_ai_dialog: f.a,
                        exec_open_wps: b.a,
                        exec_share: v.a,
                        exec_star: m.a,
                        open_ai: O.a,
                        exec_rename: N.a,
                        open_find: B.a,
                        open_set_password: G.a
                    }
                },
                q = function() {
                    var e = this;
                    this.getAtomModuleByAction = function(e) {
                        var t, n = i.isMobile ? "mobile" : "pc",
                            r = null === (t = V[n]) || void 0 === t ? void 0 : t[e];
                        return r ? new Promise((function(e) {
                            r((function(t) {
                                e(t.default)
                            }))
                        })) : e.startsWith("exec_") ? new Promise((function(e) {
                            M()((function(t) {
                                e(t.default)
                            }))
                        })) : Promise.reject("[getAtomModuleByAction] ".concat(e, " not found"))
                    }, this.executeByAction = function(t, n) {
                        return Object(r.__awaiter)(e, void 0, void 0, (function() {
                            var e, i;
                            return Object(r.__generator)(this, (function(r) {
                                switch (r.label) {
                                    case 0:
                                        return [4, this.getAtomModuleByAction(t)];
                                    case 1:
                                        return e = r.sent(), (i = new e).visible ? (i.disabled ? window.Toast.error(i.disabledTips) : i.onExecute(n, t), [2]) : [2]
                                }
                            }))
                        }))
                    }
                };
            t.a = new q
        },
        c972: function(e, t, n) {
            "use strict";
            n.d(t, "f", (function() {
                return r
            })), n.d(t, "a", (function() {
                return i
            })), n.d(t, "c", (function() {
                return o
            })), n.d(t, "b", (function() {
                return a
            })), n.d(t, "d", (function() {
                return s
            })), n.d(t, "e", (function() {
                return c
            }));
            var r = 0,
                i = 1,
                o = 2,
                a = 3,
                s = 4,
                c = 5
        },
        c9cd: function(e, t, n) {
            var r, i, o, a, s, c;
            e.exports = (c = n("f68e"), n("9d9e"), i = (r = c).lib.WordArray, o = r.algo, a = o.SHA256, s = o.SHA224 = a.extend({
                _doReset: function() {
                    this._hash = new i.init([3238371032, 914150663, 812702999, 4144912697, 4290775857, 1750603025, 1694076839, 3204075428])
                },
                _doFinalize: function() {
                    var e = a._doFinalize.call(this);
                    return e.sigBytes -= 4, e
                }
            }), r.SHA224 = a._createHelper(s), r.HmacSHA224 = a._createHmacHelper(s), c.SHA224)
        },
        d797: function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return v
            }));
            var r, i, o, a, s, c = n("a9d8"),
                u = n.n(c),
                l = n("6b8d"),
                p = n.n(l),
                d = n("6633"),
                h = n.n(d),
                f = n("9c66"),
                g = n("3487"),
                b = n("3798");

            function y(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var v = (r = Object(g.j)("Application"), i = Object(g.a)({
                ItemCallback: f.b.func.isRequired
            }), s = a = function() {
                function e(t, n) {
                    return p()(this, e), this.__proxy = !0, Object.defineProperty(this, "_core", {
                        get: function() {
                            return "function" == typeof t ? t() : t
                        },
                        set: function(e) {
                            t = e
                        }
                    }), Object.defineProperty(this, "_parentCore", {
                        get: function() {
                            return "function" == typeof n ? n() : n
                        },
                        set: function(e) {
                            n = e
                        }
                    }), this
                }
                var t, n;
                return h()(e, [{
                    key: "equalTo",
                    value: function() {
                        return !1
                    }
                }, {
                    key: "Each",
                    value: (n = u()(regeneratorRuntime.mark((function e(t) {
                        var n, r, i = t.ItemCallback;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return e.next = 2, this.Count;
                                case 2:
                                    if (n = e.sent, !Object(b.h)(n) || !this.Item) {
                                        e.next = 15;
                                        break
                                    }
                                    r = 1;
                                case 5:
                                    if (!(r <= n)) {
                                        e.next = 15;
                                        break
                                    }
                                    return e.t0 = i, e.next = 9, this.Item({
                                        Index: r
                                    });
                                case 9:
                                    return e.t1 = e.sent, e.next = 12, (0, e.t0)(e.t1);
                                case 12:
                                    r++, e.next = 5;
                                    break;
                                case 15:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return n.apply(this, arguments)
                    })
                }, {
                    key: "Application",
                    get: function() {
                        return e.Application
                    }
                }, {
                    key: "IsPorxy",
                    get: function() {
                        return !0
                    }
                }], [{
                    key: "New",
                    value: (t = u()(regeneratorRuntime.mark((function e() {
                        for (var t = arguments.length, n = Array(t), r = 0; r < t; r++) n[r] = arguments[r];
                        var i;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    if (!(i = new(Function.prototype.bind.apply(this, [null].concat(n)))).init) {
                                        e.next = 4;
                                        break
                                    }
                                    return e.next = 4, i.init();
                                case 4:
                                    return e.abrupt("return", i);
                                case 5:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function() {
                        return t.apply(this, arguments)
                    })
                }]), e
            }(), a.Application = null, a.__proxy = !0, y((o = s).prototype, "Application", [r], Object.getOwnPropertyDescriptor(o.prototype, "Application"), o.prototype), y(o.prototype, "Each", [i], Object.getOwnPropertyDescriptor(o.prototype, "Each"), o.prototype), o)
        },
        da8e: function(e, t, n) {
            "use strict";
            (function(e, r) {
                var i, o, a;
                Object.defineProperty(t, "__esModule", {
                    value: !0
                }), t.EventSource = void 0;
                var s, c = n("134e"),
                    u = (s = c) && s.__esModule ? s : {
                        default: s
                    };
                var l = e.setTimeout,
                    p = e.clearTimeout,
                    d = e.XMLHttpRequest,
                    h = e.XDomainRequest,
                    f = e.ActiveXObject,
                    g = e.EventSource,
                    b = e.document,
                    y = e.Promise,
                    v = e.fetch,
                    _ = (e.Response, e.TextDecoder),
                    m = e.TextEncoder,
                    w = e.AbortController;
                if ("undefined" == typeof window || void 0 === b || "readyState" in b || null != b.body || (b.readyState = "loading", window.addEventListener("load", (function(e) {
                        b.readyState = "complete"
                    }), !1)), null == d && null != f && (d = function() {
                        return new f("Microsoft.XMLHTTP")
                    }), null == Object.create && (Object.create = function(e) {
                        function t() {}
                        return t.prototype = e, new t
                    }), Date.now || (Date.now = function() {
                        return (new Date).getTime()
                    }), null == w) {
                    var O = v;
                    v = function(e, t) {
                        var n = t.signal;
                        return O(e, {
                            headers: t.headers,
                            credentials: t.credentials,
                            cache: t.cache
                        }).then((function(e) {
                            var t = e.body.getReader();
                            return n._reader = t, n._aborted && n._reader.cancel(), {
                                status: e.status,
                                statusText: e.statusText,
                                headers: e.headers,
                                body: {
                                    getReader: function() {
                                        return t
                                    }
                                }
                            }
                        }))
                    }, w = function() {
                        this.signal = {
                            _reader: null,
                            _aborted: !1
                        }, this.abort = function() {
                            null != this.signal._reader && this.signal._reader.cancel(), this.signal._aborted = !0
                        }
                    }
                }

                function C() {
                    this.bitsNeeded = 0, this.codePoint = 0
                }
                C.prototype.decode = function(e) {
                    function t(e, t, n) {
                        if (1 === n) return e >= 128 >> t && e << t <= 2047;
                        if (2 === n) return e >= 2048 >> t && e << t <= 55295 || e >= 57344 >> t && e << t <= 65535;
                        if (3 === n) return e >= 65536 >> t && e << t <= 1114111;
                        throw new Error
                    }

                    function n(e, t) {
                        if (6 === e) return t >> 6 > 15 ? 3 : t > 31 ? 2 : 1;
                        if (12 === e) return t > 15 ? 3 : 2;
                        if (18 === e) return 3;
                        throw new Error
                    }
                    for (var r = "", i = this.bitsNeeded, o = this.codePoint, a = 0; a < e.length; a += 1) {
                        var s = e[a];
                        0 !== i && (s < 128 || s > 191 || !t(o << 6 | 63 & s, i - 6, n(i, o))) && (i = 0, o = 65533, r += String.fromCharCode(o)), 0 === i ? (s >= 0 && s <= 127 ? (i = 0, o = s) : s >= 192 && s <= 223 ? (i = 6, o = 31 & s) : s >= 224 && s <= 239 ? (i = 12, o = 15 & s) : s >= 240 && s <= 247 ? (i = 18, o = 7 & s) : (i = 0, o = 65533), 0 === i || t(o, i, n(i, o)) || (i = 0, o = 65533)) : (i -= 6, o = o << 6 | 63 & s), 0 === i && (o <= 65535 ? r += String.fromCharCode(o) : (r += String.fromCharCode(55296 + (o - 65535 - 1 >> 10)), r += String.fromCharCode(56320 + (o - 65535 - 1 & 1023))))
                    }
                    return this.bitsNeeded = i, this.codePoint = o, r
                };
                null != _ && null != m && function() {
                    try {
                        return "test" === (new _).decode((new m).encode("test"), {
                            stream: !0
                        })
                    } catch (e) {
                        console.debug("TextDecoder does not support streaming option. Using polyfill instead: " + e)
                    }
                    return !1
                }() || (_ = C);
                var P = function() {};

                function E(e) {
                    this.withCredentials = !1, this.readyState = 0, this.status = 0, this.statusText = "", this.responseText = "", this.onprogress = P, this.onload = P, this.onerror = P, this.onreadystatechange = P, this._contentType = "", this._xhr = e, this._sendTimeout = 0, this._abort = P
                }

                function k(e) {
                    return e.replace(/[A-Z]/g, (function(e) {
                        return String.fromCharCode(e.charCodeAt(0) + 32)
                    }))
                }

                function T(e) {
                    for (var t = Object.create(null), n = e.split("\r\n"), r = 0; r < n.length; r += 1) {
                        var i = n[r].split(": "),
                            o = i.shift(),
                            a = i.join(": ");
                        t[k(o)] = a
                    }
                    this._map = t
                }

                function x() {}

                function A(e) {
                    this._headers = e
                }

                function S() {}

                function I() {
                    this._listeners = Object.create(null)
                }

                function j(e) {
                    l((function() {
                        throw e
                    }), 0)
                }

                function R(e) {
                    this.type = e, this.target = void 0
                }

                function D(e, t) {
                    R.call(this, e), this.data = t.data, this.lastEventId = t.lastEventId
                }

                function L(e, t) {
                    R.call(this, e), this.status = t.status, this.statusText = t.statusText, this.headers = t.headers
                }

                function N(e, t) {
                    R.call(this, e), this.error = t.error
                }
                E.prototype.open = function(e, t) {
                    this._abort(!0);
                    var n = this,
                        r = this._xhr,
                        i = 1,
                        o = 0;
                    this._abort = function(e) {
                        0 !== n._sendTimeout && (p(n._sendTimeout), n._sendTimeout = 0), 1 !== i && 2 !== i && 3 !== i || (i = 4, r.onload = P, r.onerror = P, r.onabort = P, r.onprogress = P, r.onreadystatechange = P, r.abort(), 0 !== o && (p(o), o = 0), e || (n.readyState = 4, n.onabort(null), n.onreadystatechange())), i = 0
                    };
                    var a = function() {
                            if (1 === i) {
                                var e = 0,
                                    t = "",
                                    o = void 0;
                                if ("contentType" in r) e = 200, t = "OK", o = r.contentType;
                                else try {
                                    e = r.status, t = r.statusText, o = r.getResponseHeader("Content-Type")
                                } catch (n) {
                                    e = 0, t = "", o = void 0
                                }
                                0 !== e && (i = 2, n.readyState = 2, n.status = e, n.statusText = t, n._contentType = o, n.onreadystatechange())
                            }
                        },
                        s = function() {
                            if (a(), 2 === i || 3 === i) {
                                i = 3;
                                var e = "";
                                try {
                                    e = r.responseText
                                } catch (e) {}
                                n.readyState = 3, n.responseText = e, n.onprogress()
                            }
                        },
                        c = function(e, t) {
                            if (null != t && null != t.preventDefault || (t = {
                                    preventDefault: P
                                }), s(), 1 === i || 2 === i || 3 === i) {
                                if (i = 4, 0 !== o && (p(o), o = 0), n.readyState = 4, "load" === e) n.onload(t);
                                else if ("error" === e) n.onerror(t);
                                else {
                                    if ("abort" !== e) throw new TypeError;
                                    n.onabort(t)
                                }
                                n.onreadystatechange()
                            }
                        };
                    "onload" in r && (r.onload = function(e) {
                        c("load", e)
                    }), "onerror" in r && (r.onerror = function(e) {
                        c("error", e)
                    }), "onabort" in r && (r.onabort = function(e) {
                        c("abort", e)
                    }), "onprogress" in r && (r.onprogress = s), "onreadystatechange" in r && (r.onreadystatechange = function(e) {
                        ! function(e) {
                            null != r && (4 === r.readyState ? "onload" in r && "onerror" in r && "onabort" in r || c("" === r.responseText ? "error" : "load", e) : 3 === r.readyState ? "onprogress" in r || s() : 2 === r.readyState && a())
                        }(e)
                    }), !("contentType" in r) && "ontimeout" in d.prototype || (t += (-1 === t.indexOf("?") ? "?" : "&") + "padding=true"), r.open(e, t, !0), "readyState" in r && (o = l((function() {
                        ! function e() {
                            o = l((function() {
                                e()
                            }), 500), 3 === r.readyState && s()
                        }()
                    }), 0))
                }, E.prototype.abort = function() {
                    this._abort(!1)
                }, E.prototype.getResponseHeader = function(e) {
                    return this._contentType
                }, E.prototype.setRequestHeader = function(e, t) {
                    var n = this._xhr;
                    "setRequestHeader" in n && n.setRequestHeader(e, t)
                }, E.prototype.getAllResponseHeaders = function() {
                    return null != this._xhr.getAllResponseHeaders && this._xhr.getAllResponseHeaders() || ""
                }, E.prototype.send = function(e) {
                    if ("ontimeout" in d.prototype && ("sendAsBinary" in d.prototype || "mozAnon" in d.prototype) || null == b || null == b.readyState || "complete" === b.readyState) {
                        var t = this._xhr;
                        "withCredentials" in t && (t.withCredentials = this.withCredentials);
                        try {
                            t.send(e)
                        } catch (e) {
                            throw e
                        }
                    } else {
                        var n = this;
                        n._sendTimeout = l((function() {
                            n._sendTimeout = 0, n.send(e)
                        }), 4)
                    }
                }, T.prototype.get = function(e) {
                    return this._map[k(e)]
                }, null != d && null == d.HEADERS_RECEIVED && (d.HEADERS_RECEIVED = 2), x.prototype.open = function(e, t, n, r, i, o, a, s) {
                    e.open(s.method || "GET", i);
                    var c = 0;
                    for (var u in e.onprogress = function() {
                            var t = e.responseText.slice(c);
                            c += t.length, n(t)
                        }, e.onerror = function(e) {
                            e.preventDefault(), r(new Error("NetworkError"))
                        }, e.onload = function() {
                            r(null)
                        }, e.onabort = function() {
                            r(null)
                        }, e.onreadystatechange = function() {
                            if (e.readyState === d.HEADERS_RECEIVED) {
                                var n = e.status,
                                    r = e.statusText,
                                    i = e.getResponseHeader("Content-Type"),
                                    o = e.getAllResponseHeaders();
                                t(n, r, i, new T(o))
                            }
                        }, e.withCredentials = o, a) Object.prototype.hasOwnProperty.call(a, u) && e.setRequestHeader(u, a[u]);
                    return e.send(s.body), e
                }, A.prototype.get = function(e) {
                    return this._headers.get(e)
                }, S.prototype.open = function(e, t, n, r, i, o, a, s) {
                    var c = null,
                        u = new w,
                        l = u.signal,
                        p = new _;
                    return v(i, {
                        headers: a,
                        credentials: o ? "include" : "same-origin",
                        signal: l,
                        method: s.method || "GET",
                        body: s.body,
                        cache: "no-store"
                    }).then((function(e) {
                        return c = e.body.getReader(), t(e.status, e.statusText, e.headers.get("Content-Type"), new A(e.headers)), new y((function(e, t) {
                            ! function r() {
                                c.read().then((function(t) {
                                    if (t.done) e(void 0);
                                    else {
                                        var i = p.decode(t.value, {
                                            stream: !0
                                        });
                                        n(i), r()
                                    }
                                })).catch((function(e) {
                                    t(e)
                                }))
                            }()
                        }))
                    })).catch((function(e) {
                        return "AbortError" === e.name ? void 0 : e
                    })).then((function(e) {
                        r(e)
                    })), {
                        abort: function() {
                            null != c && c.cancel(), u.abort()
                        }
                    }
                }, I.prototype.dispatchEvent = function(e) {
                    e.target = this;
                    var t = this._listeners[e.type];
                    if (null != t)
                        for (var n = t.length, r = 0; r < n; r += 1) {
                            var i = t[r];
                            try {
                                "function" == typeof i.handleEvent ? i.handleEvent(e) : i.call(this, e)
                            } catch (e) {
                                j(e)
                            }
                        }
                }, I.prototype.addEventListener = function(e, t) {
                    e = String(e);
                    var n = this._listeners,
                        r = n[e];
                    null == r && (r = [], n[e] = r);
                    for (var i = !1, o = 0; o < r.length; o += 1) r[o] === t && (i = !0);
                    i || r.push(t)
                }, I.prototype.removeEventListener = function(e, t) {
                    e = String(e);
                    var n = this._listeners,
                        r = n[e];
                    if (null != r) {
                        for (var i = [], o = 0; o < r.length; o += 1) r[o] !== t && i.push(r[o]);
                        0 === i.length ? delete n[e] : n[e] = i
                    }
                }, D.prototype = Object.create(R.prototype), L.prototype = Object.create(R.prototype), N.prototype = Object.create(R.prototype);
                var H = /^text\/event\-stream(;.*)?$/i,
                    M = function(e, t) {
                        var n = null == e ? t : parseInt(e, 10);
                        return n != n && (n = t), F(n)
                    },
                    F = function(e) {
                        return Math.min(Math.max(e, 1e3), 18e6)
                    },
                    B = function(e, t, n) {
                        try {
                            "function" == typeof t && t.call(e, n)
                        } catch (e) {
                            j(e)
                        }
                    };

                function W(e, t) {
                    I.call(this), t = t || {}, this.onopen = void 0, this.onmessage = void 0, this.onerror = void 0, this.url = void 0, this.readyState = void 0, this.withCredentials = void 0, this.headers = void 0, this._close = void 0,
                        function(e, t, n) {
                            t = String(t);
                            var r = Boolean(n.withCredentials),
                                i = n.lastEventIdQueryParameterName || "lastEventId",
                                o = F(1e3),
                                a = M(n.heartbeatTimeout, 45e3),
                                s = "",
                                c = o,
                                u = !1,
                                f = 0,
                                g = n.headers || {},
                                b = n.Transport,
                                y = new E(null != b ? new b : null != d && "withCredentials" in d.prototype || null == h ? new d : new h),
                                v = null != b && "string" != typeof b ? new b : null == y ? new S : new x,
                                _ = void 0,
                                m = 0,
                                w = -1,
                                O = "",
                                C = "",
                                P = "",
                                k = "",
                                T = 0,
                                A = 0,
                                I = 0,
                                j = function(t, n, r, i) {
                                    if (0 === w)
                                        if (200 === t && null != r && H.test(r)) {
                                            w = 1, u = Date.now(), c = o, e.readyState = 1;
                                            var a = new L("open", {
                                                status: t,
                                                statusText: n,
                                                headers: i
                                            });
                                            e.dispatchEvent(a), B(e, e.onopen, a)
                                        } else {
                                            var s = "";
                                            200 !== t ? (n && (n = n.replace(/\s+/g, " ")), s = "EventSource's response has a status " + t + " " + n + " that is not 200. Aborting the connection.") : s = "EventSource's response has a Content-Type specifying an unsupported type: " + (null == r ? "-" : r.replace(/\s+/g, " ")) + ". Aborting the connection.", z();
                                            a = new L("error", {
                                                status: t,
                                                statusText: n,
                                                headers: i
                                            });
                                            e.dispatchEvent(a), B(e, e.onerror, a), console.error(s)
                                        }
                                },
                                R = function(t) {
                                    if (1 === w) {
                                        for (var n = -1, r = 0; r < t.length; r += 1) {
                                            (h = t.charCodeAt(r)) !== "\n".charCodeAt(0) && h !== "\r".charCodeAt(0) || (n = r)
                                        }
                                        var i = (-1 !== n ? k : "") + t.slice(0, n + 1);
                                        k = (-1 === n ? k : "") + t.slice(n + 1), "" !== t && (u = Date.now(), f += t.length);
                                        for (var d = 0; d < i.length; d += 1) {
                                            var h = i.charCodeAt(d);
                                            if (-1 === T && h === "\n".charCodeAt(0)) T = 0;
                                            else if (-1 === T && (T = 0), h === "\r".charCodeAt(0) || h === "\n".charCodeAt(0)) {
                                                if (0 !== T) {
                                                    1 === T && (I = d + 1);
                                                    var g = i.slice(A, I - 1),
                                                        b = i.slice(I + (I < d && i.charCodeAt(I) === " ".charCodeAt(0) ? 1 : 0), d);
                                                    "data" === g ? (O += "\n", O += b) : "id" === g ? C = b : "event" === g ? P = b : "retry" === g ? (o = M(b, o), c = o) : "heartbeatTimeout" === g && (a = M(b, a), 0 !== m && (p(m), m = l((function() {
                                                        U()
                                                    }), a)))
                                                }
                                                if (0 === T) {
                                                    if ("" !== O) {
                                                        s = C, "" === P && (P = "message");
                                                        var y = new D(P, {
                                                            data: O.slice(1),
                                                            lastEventId: C
                                                        });
                                                        if (e.dispatchEvent(y), "open" === P ? B(e, e.onopen, y) : "message" === P ? B(e, e.onmessage, y) : "error" === P && B(e, e.onerror, y), 2 === w) return
                                                    }
                                                    O = "", P = ""
                                                }
                                                T = h === "\r".charCodeAt(0) ? -1 : 0
                                            } else 0 === T && (A = d, T = 1), 1 === T ? h === ":".charCodeAt(0) && (I = d + 1, T = 2) : 2 === T && (T = 3)
                                        }
                                    }
                                },
                                W = function(t) {
                                    if (1 === w || 0 === w) {
                                        w = -1, 0 !== m && (p(m), m = 0), m = l((function() {
                                            U()
                                        }), c), c = F(Math.min(16 * o, 2 * c)), e.readyState = 0;
                                        var n = new N("error", {
                                            error: t
                                        });
                                        e.dispatchEvent(n), B(e, e.onerror, n), null != t && console.error(t)
                                    }
                                },
                                z = function() {
                                    w = 2, null != _ && (_.abort(), _ = void 0), 0 !== m && (p(m), m = 0), e.readyState = 2
                                },
                                U = function r() {
                                    if (m = 0, -1 === w) {
                                        u = !1, f = 0, m = l((function() {
                                            r()
                                        }), a), w = 0, O = "", P = "", C = s, k = "", A = 0, I = 0, T = 0;
                                        var o = t;
                                        if ("data:" !== t.slice(0, 5) && "blob:" !== t.slice(0, 5) && "" !== s) {
                                            var c = t.indexOf("?");
                                            o = -1 === c ? t : t.slice(0, c + 1) + t.slice(c + 1).replace(/(?:^|&)([^=&]*)(?:=[^&]*)?/g, (function(e, t) {
                                                return t === i ? "" : e
                                            })), o += (-1 === t.indexOf("?") ? "?" : "&") + i + "=" + encodeURIComponent(s)
                                        }
                                        var p = e.withCredentials,
                                            d = {
                                                Accept: "text/event-stream"
                                            },
                                            h = e.headers;
                                        if (null != h)
                                            for (var g in h) Object.prototype.hasOwnProperty.call(h, g) && (d[g] = h[g]);
                                        try {
                                            _ = v.open(y, j, R, W, o, p, d, n)
                                        } catch (e) {
                                            throw z(), e
                                        }
                                    } else if (u || null == _) {
                                        var b = Math.max((u || Date.now()) + a - Date.now(), 1);
                                        u = !1, m = l((function() {
                                            r()
                                        }), b)
                                    } else W(new Error("No activity within " + a + " milliseconds. " + (0 === w ? "No response received." : f + " chars received.") + " Reconnecting.")), null != _ && (_.abort(), _ = void 0)
                                };
                            e.url = t, e.readyState = 0, e.withCredentials = r, e.headers = g, e._close = z, e.xhr = y, U()
                        }(this, e, t)
                }
                W.prototype = Object.create(I.prototype), W.prototype.CONNECTING = 0, W.prototype.OPEN = 1, W.prototype.CLOSED = 2, W.prototype.close = function() {
                    this._close()
                }, W.CONNECTING = 0, W.OPEN = 1, W.CLOSED = 2, W.prototype.withCredentials = void 0;
                var z = W;
                ! function(e) {
                    if ("object" === (0, u.default)(r) && "object" === (0, u.default)(r.exports)) {
                        var n = e(t);
                        void 0 !== n && (r.exports = n)
                    } else o = [t], void 0 === (a = "function" == typeof(i = e) ? i.apply(t, o) : i) || (r.exports = a)
                }((function(e) {
                    e.EventSourcePolyfill = W, e.NativeEventSource = g, e.EventSource = z, e.HeadersPolyfill = T
                })), t.EventSource = W, t.default = W
            }).call(this, n("2753"), n("a377")(e))
        },
        e03d: function(e, t, n) {
            "use strict";

            function r(e) {
                var t = void 0,
                    n = void 0,
                    r = void 0;
                if (e.oMath) {
                    var i = e.orgGlyphGroups && e.orgGlyphGroups[0];
                    t = i.isFootnote(), n = i.isEndnote(), r = !t && !n && i.isFootEndNotePlaceholder()
                } else t = e.isFootnote(), n = e.isEndnote(), r = e.isNotePlaceholder();
                return t || n || r ? {
                    isFootnote: t,
                    isPlaceHolder: r
                } : null
            }
            n.d(t, "a", (function() {
                return r
            }))
        },
        e0ac: function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return i
            })), n.d(t, "b", (function() {
                return o
            }));
            var r = function(e, t) {},
                i = function(e, t, n) {
                    void 0 === n && (n = "badjs-js");
                    try {
                        t && (e.message = "[IC:".concat(t, "]").concat(e.message)), r(e, n)
                    } catch (e) {
                        console.warn("[InstructionCenter] onError error")
                    }
                },
                o = function(e) {
                    r = e
                }
        },
        e327: function(e, t, n) {
            "use strict";
            n.d(t, "c", (function() {
                return r
            })), n.d(t, "b", (function() {
                return i
            })), n.d(t, "a", (function() {
                return o
            })), n.d(t, "d", (function() {
                return a
            })), n.d(t, "e", (function() {
                return s
            }));
            var r = 0,
                i = 1,
                o = 2,
                a = 3,
                s = 4
        },
        e3e5: function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), n("f63e"), n("deb0"), n("5d90"), n("d813"), function() {
                var e = r,
                    t = e.lib.BlockCipher,
                    n = e.algo;
                const i = 16,
                    o = [608135816, 2242054355, 320440878, 57701188, 2752067618, 698298832, 137296536, 3964562569, 1160258022, 953160567, 3193202383, 887688300, 3232508343, 3380367581, 1065670069, 3041331479, 2450970073, 2306472731],
                    a = [
                        [3509652390, 2564797868, 805139163, 3491422135, 3101798381, 1780907670, 3128725573, 4046225305, 614570311, 3012652279, 134345442, 2240740374, 1667834072, 1901547113, 2757295779, 4103290238, 227898511, 1921955416, 1904987480, 2182433518, 2069144605, 3260701109, 2620446009, 720527379, 3318853667, 677414384, 3393288472, 3101374703, 2390351024, 1614419982, 1822297739, 2954791486, 3608508353, 3174124327, 2024746970, 1432378464, 3864339955, 2857741204, 1464375394, 1676153920, 1439316330, 715854006, 3033291828, 289532110, 2706671279, 2087905683, 3018724369, 1668267050, 732546397, 1947742710, 3462151702, 2609353502, 2950085171, 1814351708, 2050118529, 680887927, 999245976, 1800124847, 3300911131, 1713906067, 1641548236, 4213287313, 1216130144, 1575780402, 4018429277, 3917837745, 3693486850, 3949271944, 596196993, 3549867205, 258830323, 2213823033, 772490370, 2760122372, 1774776394, 2652871518, 566650946, 4142492826, 1728879713, 2882767088, 1783734482, 3629395816, 2517608232, 2874225571, 1861159788, 326777828, 3124490320, 2130389656, 2716951837, 967770486, 1724537150, 2185432712, 2364442137, 1164943284, 2105845187, 998989502, 3765401048, 2244026483, 1075463327, 1455516326, 1322494562, 910128902, 469688178, 1117454909, 936433444, 3490320968, 3675253459, 1240580251, 122909385, 2157517691, 634681816, 4142456567, 3825094682, 3061402683, 2540495037, 79693498, 3249098678, 1084186820, 1583128258, 426386531, 1761308591, 1047286709, 322548459, 995290223, 1845252383, 2603652396, 3431023940, 2942221577, 3202600964, 3727903485, 1712269319, 422464435, 3234572375, 1170764815, 3523960633, 3117677531, 1434042557, 442511882, 3600875718, 1076654713, 1738483198, 4213154764, 2393238008, 3677496056, 1014306527, 4251020053, 793779912, 2902807211, 842905082, 4246964064, 1395751752, 1040244610, 2656851899, 3396308128, 445077038, 3742853595, 3577915638, 679411651, 2892444358, 2354009459, 1767581616, 3150600392, 3791627101, 3102740896, 284835224, 4246832056, 1258075500, 768725851, 2589189241, 3069724005, 3532540348, 1274779536, 3789419226, 2764799539, 1660621633, 3471099624, 4011903706, 913787905, 3497959166, 737222580, 2514213453, 2928710040, 3937242737, 1804850592, 3499020752, 2949064160, 2386320175, 2390070455, 2415321851, 4061277028, 2290661394, 2416832540, 1336762016, 1754252060, 3520065937, 3014181293, 791618072, 3188594551, 3933548030, 2332172193, 3852520463, 3043980520, 413987798, 3465142937, 3030929376, 4245938359, 2093235073, 3534596313, 375366246, 2157278981, 2479649556, 555357303, 3870105701, 2008414854, 3344188149, 4221384143, 3956125452, 2067696032, 3594591187, 2921233993, 2428461, 544322398, 577241275, 1471733935, 610547355, 4027169054, 1432588573, 1507829418, 2025931657, 3646575487, 545086370, 48609733, 2200306550, 1653985193, 298326376, 1316178497, 3007786442, 2064951626, 458293330, 2589141269, 3591329599, 3164325604, 727753846, 2179363840, 146436021, 1461446943, 4069977195, 705550613, 3059967265, 3887724982, 4281599278, 3313849956, 1404054877, 2845806497, 146425753, 1854211946],
                        [1266315497, 3048417604, 3681880366, 3289982499, 290971e4, 1235738493, 2632868024, 2414719590, 3970600049, 1771706367, 1449415276, 3266420449, 422970021, 1963543593, 2690192192, 3826793022, 1062508698, 1531092325, 1804592342, 2583117782, 2714934279, 4024971509, 1294809318, 4028980673, 1289560198, 2221992742, 1669523910, 35572830, 157838143, 1052438473, 1016535060, 1802137761, 1753167236, 1386275462, 3080475397, 2857371447, 1040679964, 2145300060, 2390574316, 1461121720, 2956646967, 4031777805, 4028374788, 33600511, 2920084762, 1018524850, 629373528, 3691585981, 3515945977, 2091462646, 2486323059, 586499841, 988145025, 935516892, 3367335476, 2599673255, 2839830854, 265290510, 3972581182, 2759138881, 3795373465, 1005194799, 847297441, 406762289, 1314163512, 1332590856, 1866599683, 4127851711, 750260880, 613907577, 1450815602, 3165620655, 3734664991, 3650291728, 3012275730, 3704569646, 1427272223, 778793252, 1343938022, 2676280711, 2052605720, 1946737175, 3164576444, 3914038668, 3967478842, 3682934266, 1661551462, 3294938066, 4011595847, 840292616, 3712170807, 616741398, 312560963, 711312465, 1351876610, 322626781, 1910503582, 271666773, 2175563734, 1594956187, 70604529, 3617834859, 1007753275, 1495573769, 4069517037, 2549218298, 2663038764, 504708206, 2263041392, 3941167025, 2249088522, 1514023603, 1998579484, 1312622330, 694541497, 2582060303, 2151582166, 1382467621, 776784248, 2618340202, 3323268794, 2497899128, 2784771155, 503983604, 4076293799, 907881277, 423175695, 432175456, 1378068232, 4145222326, 3954048622, 3938656102, 3820766613, 2793130115, 2977904593, 26017576, 3274890735, 3194772133, 1700274565, 1756076034, 4006520079, 3677328699, 720338349, 1533947780, 354530856, 688349552, 3973924725, 1637815568, 332179504, 3949051286, 53804574, 2852348879, 3044236432, 1282449977, 3583942155, 3416972820, 4006381244, 1617046695, 2628476075, 3002303598, 1686838959, 431878346, 2686675385, 1700445008, 1080580658, 1009431731, 832498133, 3223435511, 2605976345, 2271191193, 2516031870, 1648197032, 4164389018, 2548247927, 300782431, 375919233, 238389289, 3353747414, 2531188641, 2019080857, 1475708069, 455242339, 2609103871, 448939670, 3451063019, 1395535956, 2413381860, 1841049896, 1491858159, 885456874, 4264095073, 4001119347, 1565136089, 3898914787, 1108368660, 540939232, 1173283510, 2745871338, 3681308437, 4207628240, 3343053890, 4016749493, 1699691293, 1103962373, 3625875870, 2256883143, 3830138730, 1031889488, 3479347698, 1535977030, 4236805024, 3251091107, 2132092099, 1774941330, 1199868427, 1452454533, 157007616, 2904115357, 342012276, 595725824, 1480756522, 206960106, 497939518, 591360097, 863170706, 2375253569, 3596610801, 1814182875, 2094937945, 3421402208, 1082520231, 3463918190, 2785509508, 435703966, 3908032597, 1641649973, 2842273706, 3305899714, 1510255612, 2148256476, 2655287854, 3276092548, 4258621189, 236887753, 3681803219, 274041037, 1734335097, 3815195456, 3317970021, 1899903192, 1026095262, 4050517792, 356393447, 2410691914, 3873677099, 3682840055],
                        [3913112168, 2491498743, 4132185628, 2489919796, 1091903735, 1979897079, 3170134830, 3567386728, 3557303409, 857797738, 1136121015, 1342202287, 507115054, 2535736646, 337727348, 3213592640, 1301675037, 2528481711, 1895095763, 1721773893, 3216771564, 62756741, 2142006736, 835421444, 2531993523, 1442658625, 3659876326, 2882144922, 676362277, 1392781812, 170690266, 3921047035, 1759253602, 3611846912, 1745797284, 664899054, 1329594018, 3901205900, 3045908486, 2062866102, 2865634940, 3543621612, 3464012697, 1080764994, 553557557, 3656615353, 3996768171, 991055499, 499776247, 1265440854, 648242737, 3940784050, 980351604, 3713745714, 1749149687, 3396870395, 4211799374, 3640570775, 1161844396, 3125318951, 1431517754, 545492359, 4268468663, 3499529547, 1437099964, 2702547544, 3433638243, 2581715763, 2787789398, 1060185593, 1593081372, 2418618748, 4260947970, 69676912, 2159744348, 86519011, 2512459080, 3838209314, 1220612927, 3339683548, 133810670, 1090789135, 1078426020, 1569222167, 845107691, 3583754449, 4072456591, 1091646820, 628848692, 1613405280, 3757631651, 526609435, 236106946, 48312990, 2942717905, 3402727701, 1797494240, 859738849, 992217954, 4005476642, 2243076622, 3870952857, 3732016268, 765654824, 3490871365, 2511836413, 1685915746, 3888969200, 1414112111, 2273134842, 3281911079, 4080962846, 172450625, 2569994100, 980381355, 4109958455, 2819808352, 2716589560, 2568741196, 3681446669, 3329971472, 1835478071, 660984891, 3704678404, 4045999559, 3422617507, 3040415634, 1762651403, 1719377915, 3470491036, 2693910283, 3642056355, 3138596744, 1364962596, 2073328063, 1983633131, 926494387, 3423689081, 2150032023, 4096667949, 1749200295, 3328846651, 309677260, 2016342300, 1779581495, 3079819751, 111262694, 1274766160, 443224088, 298511866, 1025883608, 3806446537, 1145181785, 168956806, 3641502830, 3584813610, 1689216846, 3666258015, 3200248200, 1692713982, 2646376535, 4042768518, 1618508792, 1610833997, 3523052358, 4130873264, 2001055236, 3610705100, 2202168115, 4028541809, 2961195399, 1006657119, 2006996926, 3186142756, 1430667929, 3210227297, 1314452623, 4074634658, 4101304120, 2273951170, 1399257539, 3367210612, 3027628629, 1190975929, 2062231137, 2333990788, 2221543033, 2438960610, 1181637006, 548689776, 2362791313, 3372408396, 3104550113, 3145860560, 296247880, 1970579870, 3078560182, 3769228297, 1714227617, 3291629107, 3898220290, 166772364, 1251581989, 493813264, 448347421, 195405023, 2709975567, 677966185, 3703036547, 1463355134, 2715995803, 1338867538, 1343315457, 2802222074, 2684532164, 233230375, 2599980071, 2000651841, 3277868038, 1638401717, 4028070440, 3237316320, 6314154, 819756386, 300326615, 590932579, 1405279636, 3267499572, 3150704214, 2428286686, 3959192993, 3461946742, 1862657033, 1266418056, 963775037, 2089974820, 2263052895, 1917689273, 448879540, 3550394620, 3981727096, 150775221, 3627908307, 1303187396, 508620638, 2975983352, 2726630617, 1817252668, 1876281319, 1457606340, 908771278, 3720792119, 3617206836, 2455994898, 1729034894, 1080033504],
                        [976866871, 3556439503, 2881648439, 1522871579, 1555064734, 1336096578, 3548522304, 2579274686, 3574697629, 3205460757, 3593280638, 3338716283, 3079412587, 564236357, 2993598910, 1781952180, 1464380207, 3163844217, 3332601554, 1699332808, 1393555694, 1183702653, 3581086237, 1288719814, 691649499, 2847557200, 2895455976, 3193889540, 2717570544, 1781354906, 1676643554, 2592534050, 3230253752, 1126444790, 2770207658, 2633158820, 2210423226, 2615765581, 2414155088, 3127139286, 673620729, 2805611233, 1269405062, 4015350505, 3341807571, 4149409754, 1057255273, 2012875353, 2162469141, 2276492801, 2601117357, 993977747, 3918593370, 2654263191, 753973209, 36408145, 2530585658, 25011837, 3520020182, 2088578344, 530523599, 2918365339, 1524020338, 1518925132, 3760827505, 3759777254, 1202760957, 3985898139, 3906192525, 674977740, 4174734889, 2031300136, 2019492241, 3983892565, 4153806404, 3822280332, 352677332, 2297720250, 60907813, 90501309, 3286998549, 1016092578, 2535922412, 2839152426, 457141659, 509813237, 4120667899, 652014361, 1966332200, 2975202805, 55981186, 2327461051, 676427537, 3255491064, 2882294119, 3433927263, 1307055953, 942726286, 933058658, 2468411793, 3933900994, 4215176142, 1361170020, 2001714738, 2830558078, 3274259782, 1222529897, 1679025792, 2729314320, 3714953764, 1770335741, 151462246, 3013232138, 1682292957, 1483529935, 471910574, 1539241949, 458788160, 3436315007, 1807016891, 3718408830, 978976581, 1043663428, 3165965781, 1927990952, 4200891579, 2372276910, 3208408903, 3533431907, 1412390302, 2931980059, 4132332400, 1947078029, 3881505623, 4168226417, 2941484381, 1077988104, 1320477388, 886195818, 18198404, 3786409e3, 2509781533, 112762804, 3463356488, 1866414978, 891333506, 18488651, 661792760, 1628790961, 3885187036, 3141171499, 876946877, 2693282273, 1372485963, 791857591, 2686433993, 3759982718, 3167212022, 3472953795, 2716379847, 445679433, 3561995674, 3504004811, 3574258232, 54117162, 3331405415, 2381918588, 3769707343, 4154350007, 1140177722, 4074052095, 668550556, 3214352940, 367459370, 261225585, 2610173221, 4209349473, 3468074219, 3265815641, 314222801, 3066103646, 3808782860, 282218597, 3406013506, 3773591054, 379116347, 1285071038, 846784868, 2669647154, 3771962079, 3550491691, 2305946142, 453669953, 1268987020, 3317592352, 3279303384, 3744833421, 2610507566, 3859509063, 266596637, 3847019092, 517658769, 3462560207, 3443424879, 370717030, 4247526661, 2224018117, 4143653529, 4112773975, 2788324899, 2477274417, 1456262402, 2901442914, 1517677493, 1846949527, 2295493580, 3734397586, 2176403920, 1280348187, 1908823572, 3871786941, 846861322, 1172426758, 3287448474, 3383383037, 1655181056, 3139813346, 901632758, 1897031941, 2986607138, 3066810236, 3447102507, 1393639104, 373351379, 950779232, 625454576, 3124240540, 4148612726, 2007998917, 544563296, 2244738638, 2330496472, 2058025392, 1291430526, 424198748, 50039436, 29584100, 3605783033, 2429876329, 2791104160, 1057563949, 3255363231, 3075367218, 3463963227, 1469046755, 985887462]
                    ];
                var s = {
                    pbox: [],
                    sbox: []
                };

                function c(e, t) {
                    let n = t >> 24 & 255,
                        r = t >> 16 & 255,
                        i = t >> 8 & 255,
                        o = 255 & t,
                        a = e.sbox[0][n] + e.sbox[1][r];
                    return a ^= e.sbox[2][i], a += e.sbox[3][o], a
                }

                function u(e, t, n) {
                    let r, o = t,
                        a = n;
                    for (let t = 0; t < i; ++t) o ^= e.pbox[t], a = c(e, o) ^ a, r = o, o = a, a = r;
                    return r = o, o = a, a = r, a ^= e.pbox[i], o ^= e.pbox[17], {
                        left: o,
                        right: a
                    }
                }
                var l = n.Blowfish = t.extend({
                    _doReset: function() {
                        if (this._keyPriorReset !== this._key) {
                            var e = this._keyPriorReset = this._key,
                                t = e.words,
                                n = e.sigBytes / 4;
                            ! function(e, t, n) {
                                for (let t = 0; t < 4; t++) {
                                    e.sbox[t] = [];
                                    for (let n = 0; n < 256; n++) e.sbox[t][n] = a[t][n]
                                }
                                let r = 0;
                                for (let i = 0; i < 18; i++) e.pbox[i] = o[i] ^ t[r], r++, r >= n && (r = 0);
                                let i = 0,
                                    s = 0,
                                    c = 0;
                                for (let t = 0; t < 18; t += 2) c = u(e, i, s), i = c.left, s = c.right, e.pbox[t] = i, e.pbox[t + 1] = s;
                                for (let t = 0; t < 4; t++)
                                    for (let n = 0; n < 256; n += 2) c = u(e, i, s), i = c.left, s = c.right, e.sbox[t][n] = i, e.sbox[t][n + 1] = s
                            }(s, t, n)
                        }
                    },
                    encryptBlock: function(e, t) {
                        var n = u(s, e[t], e[t + 1]);
                        e[t] = n.left, e[t + 1] = n.right
                    },
                    decryptBlock: function(e, t) {
                        var n = function(e, t, n) {
                            let r, i = t,
                                o = n;
                            for (let t = 17; t > 1; --t) i ^= e.pbox[t], o = c(e, i) ^ o, r = i, i = o, o = r;
                            return r = i, i = o, o = r, o ^= e.pbox[1], i ^= e.pbox[0], {
                                left: i,
                                right: o
                            }
                        }(s, e[t], e[t + 1]);
                        e[t] = n.left, e[t + 1] = n.right
                    },
                    blockSize: 2,
                    keySize: 4,
                    ivSize: 2
                });
                e.Blowfish = t._createHelper(l)
            }(), r.Blowfish)
        },
        e8b1: function(e, t, n) {
            "use strict";
            n.d(t, "b", (function() {
                return c
            })), n.d(t, "a", (function() {
                return u
            })), n.d(t, "c", (function() {
                return l
            }));
            var r = n("42a7"),
                i = n.n(r),
                o = n("6d16"),
                a = n.n(o),
                s = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*()|_+-=[]{};:,.<>?",
                c = function() {
                    var e;
                    if (window && (null === (e = window.crypto) || void 0 === e ? void 0 : e.getRandomValues)) {
                        var t = new Uint8Array(16);
                        return window.crypto.getRandomValues(t), Array.from(t, (function(e) {
                            return String.fromCharCode(e % 93 + 33)
                        })).join("")
                    }
                    for (var n = ""; n.length < 16;) {
                        var r = Math.random();
                        n += s.charAt(Math.floor(r * s.length))
                    }
                    return n
                },
                u = function(e, t) {
                    var n = i.a.enc.Utf8.parse(t);
                    i.a.pad.ZeroPadding.pad(n, 4);
                    var r = i.a.SHA256(t).toString(),
                        o = {
                            iv: i.a.enc.Utf8.parse(r)
                        };
                    return i.a.AES.encrypt(e, n, o).toString()
                },
                l = function(e) {
                    var t = new a.a;
                    return t.setPublicKey("-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAuPITBlNfYs+Gw2ZTUGS9\naAwBHL7aDS8RrlgMm6jQH0QEQbLrhpciBhwfWejKFJTX0HPJhVLkH3x+D3G73CzA\nI/0M2hzW5Kw7aixVnfaZD5FscT7FTu6VD8StnBIOEMp5XwEE8pzJQRIWj8bUvker\n3h70b9kgd8Z3cMMIHgHuXeVzulrxIVh1tZKpniyqDGUN9/qWta/idtDHa3W8NQZC\nRCxITpgSx6HCqK47nFN+7AJQcvVCGkeWuBo+M9/f5NS1PJPq5nGAp078E5z2QsP+\n4ll3hn2VpjlJrh0Fthk2W23VEbrWKyRnL3BX6VXTG9XSkfQmt2KHVSMc6ix9B+fS\nZwIDAQAB\n-----END PUBLIC KEY-----"), t.encrypt(e) || ""
                }
        },
        ead0: function(e, t, n) {
            "use strict";
            var r = n("6b8d"),
                i = n.n(r),
                o = n("6633"),
                a = n.n(o),
                s = n("2916"),
                c = n("4e76"),
                u = n("223e"),
                l = n("584f"),
                p = n("5822"),
                d = n("0d4b"),
                h = n("62bc"),
                f = n("47b2"),
                g = function() {
                    function e() {
                        i()(this, e)
                    }
                    return a()(e, null, [{
                        key: "hit",
                        value: function(t, n, r, i, o) {
                            o.hitEmbed = function(e, n) {
                                return f.a.hitEmbed(t, e, n)
                            }, o.hitPos2View = n, o.enter(r);
                            var a = !1;
                            if (t.selection.selContext.isInHeaderFooter) a = l.a.hitEditModeHeaderFooter(t, n, r, i, o);
                            else {
                                var s = void 0 === o.limitInSubdocType || o.limitInSubdocType === u.Textbox;
                                if (s && (a = f.a.hitShapes(t, n, r, i, o, !1, !1)), !a && (window.APP.formatContentController.isRestrictEditMode || window.APP.isPaginationMode() || l.a.hitReadModeHeaderFooter(t, n, r, i, o), !(a = !o.doNotHitTextFrame && e.hitTextFrame(t, n, r, r.mainpages, i, o)) && (a = e.hitMainPage(t, n, r, r.mainpages, i, o)) && i.isFuzzyHit && s)) {
                                    var c = {};
                                    (a = f.a.hitShapes(t, n, r, c, o, !1, !0)) ? Object.assign(i, c): a = !0
                                }
                            }
                            return o.exit(), a
                        }
                    }, {
                        key: "hasTextFrame",
                        value: function(e) {
                            var t = e.getTextFrameInMainPage();
                            return t && t.length > 0
                        }
                    }, {
                        key: "enterTextFrameContext",
                        value: function(e, t) {
                            for (var n = e.length - 1; n >= 0; --n) e[n].isCoorSystem && t.enter(e[n])
                        }
                    }, {
                        key: "exitTextFrameContext",
                        value: function(e, t) {
                            for (var n = e.length - 1; n >= 0; --n) e[n].isCoorSystem && t.exit()
                        }
                    }, {
                        key: "hitTextFrame",
                        value: function(t, n, r, i, o, a) {
                            for (var l = r.outer_rect, f = {
                                    x: n.x - l.left,
                                    y: n.y - l.top
                                }, g = Number.MAX_SAFE_INTEGER, b = -1, y = 0; y < i.length; ++y) {
                                var v = i[y],
                                    _ = c.a.distanceFromPointToRect(f, v.rect);
                                _ < g && (g = _, b = y)
                            }
                            if (-1 == b) return !1;
                            for (var m = r.getTextFrameInMainPage(), w = m.length - 1; w >= 0; --w) {
                                for (var O = function(e) {
                                        return e.parent ? e.parent : e.isScene() ? e.upper : null
                                    }, C = O(m[w]), P = m[w].rect, E = [], k = {
                                        x: 0,
                                        y: 0
                                    }; C.layoutType != d.c.LayoutPage;) E.push(C), k.x += C.rect.left, k.y += C.rect.top, C = O(C);
                                if (f.x >= P.left + k.x - h.k.MARGIN && f.x <= P.right + k.x && f.y >= P.top + k.y && f.y <= P.bottom + k.y) {
                                    var T = {
                                            x: f.x - P.left - k.x,
                                            y: f.y - P.top - k.y
                                        },
                                        x = m[w],
                                        A = x.snippetPack,
                                        S = void 0;
                                    if (A && (e.enterTextFrameContext(E, a), a.enter(x), S = s.a.hit(t, T, A, o, a), a.exit(), e.exitTextFrameContext(E, a), o.type || (o.type = p.a.TEXTFRAME), S)) return o.pageIdx = b, o.subDocType = u.MainText, o.layoutPos.x += P.left + k.x, o.layoutPos.y += P.top + k.y, S
                                }
                            }
                            return !1
                        }
                    }, {
                        key: "hitMainPage",
                        value: function(t, n, r, i, o, a) {
                            for (var l = r.outer_rect, p = {
                                    x: n.x - l.left,
                                    y: n.y - l.top
                                }, d = Number.MAX_SAFE_INTEGER, h = -1, f = 0; f < i.length; ++f) {
                                var g = i[f],
                                    b = c.a.distanceFromPointToRect(p, g.rect);
                                b < d && (d = b, h = f)
                            }
                            if (-1 == h) return !1;
                            var y = i[h],
                                v = !1,
                                _ = y.footnotes,
                                m = y.endnotes,
                                w = y.textflow,
                                O = y.rect,
                                C = a.canHitNotes || void 0 === a.limitInSubdocType || a.limitInSubdocType === u.Footnote,
                                P = a.canHitNotes || void 0 === a.limitInSubdocType || a.limitInSubdocType === u.Endnote,
                                E = void 0,
                                k = {
                                    x: p.x - O.left,
                                    y: p.y - O.top
                                };
                            return "T2B" !== w.corX || w.isReverseLine ? "T2B" === w.corX && w.isReverseLine || "B2T" === w.corX ? _ ? m ? (k.x >= _.rect.left || k.x >= m.rect.left) && (E = c.a.distanceFromPointToRect(k, _.rect) < c.a.distanceFromPointToRect(k, m.rect) ? C && _ : P && m) : k.x >= _.rect.left && (E = C && _) : m && k.x >= m.rect.left && (E = P && m) : _ ? m ? (k.y >= _.rect.top || k.y >= m.rect.top) && (E = c.a.distanceFromPointToRect(k, _.rect) < c.a.distanceFromPointToRect(k, m.rect) ? C && _ : P && m) : k.y >= _.rect.top && (E = C && _) : m && k.y >= m.rect.top && (E = P && m) : _ ? m ? (k.x <= _.rect.right || k.x <= m.rect.right) && (E = c.a.distanceFromPointToRect(k, _.rect) < c.a.distanceFromPointToRect(k, m.rect) ? C && _ : P && m) : k.x <= _.rect.right && (E = C && _) : m && k.x <= m.rect.right && (E = P && m), E && (a.enter(y), v = e.hitFootEndNotes(E, k, o, a, t), a.exit(), v) ? (o.pageIdx = h, o.subDocType = E === _ ? u.Footnote : u.Endnote, !0) : !!(v = s.a.hit(t, p, y, o, a)) && (o.pageIdx = h, o.subDocType = u.MainText, !0)
                        }
                    }, {
                        key: "hasTextbox",
                        value: function(e) {
                            var t = e.getTextboxInMainPage();
                            return t && t.length > 0
                        }
                    }, {
                        key: "hitFootEndNotes",
                        value: function(e, t, n, r, i) {
                            for (var o = e.rect, a = {
                                    x: t.x - o.left,
                                    y: t.y - o.top
                                }, u = Number.MAX_SAFE_INTEGER, l = -1, p = 0; p < e.notes.length; ++p) {
                                var d = e.notes[p].rect,
                                    h = c.a.distanceFromPointToRect(a, d);
                                h < u && (u = h, l = p)
                            }
                            l < 0 && (l = 0), r.enter(e);
                            var f = e.notes[l],
                                g = f.rect;
                            return r.enter(f), s.a.hit(i, {
                                x: a.x - g.left,
                                y: a.y - g.top
                            }, f.note_page, n, r), r.exit(), r.exit(), !0
                        }
                    }]), e
                }();
            t.a = g, f.a.initHitPageFunc((function(e, t, n, r, i) {
                return s.a.hit(e, t, n, r, i)
            }))
        },
        eb16: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("6bbd")]).then(n.bind(null, "8938")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        ed6e: function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), n("d813"), r.pad.ZeroPadding = {
                pad: function(e, t) {
                    var n = 4 * t;
                    e.clamp(), e.sigBytes += n - (e.sigBytes % n || n)
                },
                unpad: function(e) {
                    var t = e.words,
                        n = e.sigBytes - 1;
                    for (n = e.sigBytes - 1; n >= 0; n--)
                        if (t[n >>> 2] >>> 24 - n % 4 * 8 & 255) {
                            e.sigBytes = n + 1;
                            break
                        }
                }
            }, r.pad.ZeroPadding)
        },
        f1bb: function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), n("ac15"), function(e) {
                var t = r,
                    n = t.lib,
                    i = n.WordArray,
                    o = n.Hasher,
                    a = t.x64.Word,
                    s = t.algo,
                    c = [],
                    u = [],
                    l = [];
                ! function() {
                    for (var e = 1, t = 0, n = 0; n < 24; n++) {
                        c[e + 5 * t] = (n + 1) * (n + 2) / 2 % 64;
                        var r = (2 * e + 3 * t) % 5;
                        e = t % 5, t = r
                    }
                    for (e = 0; e < 5; e++)
                        for (t = 0; t < 5; t++) u[e + 5 * t] = t + (2 * e + 3 * t) % 5 * 5;
                    for (var i = 1, o = 0; o < 24; o++) {
                        for (var s = 0, p = 0, d = 0; d < 7; d++) {
                            if (1 & i) {
                                var h = (1 << d) - 1;
                                h < 32 ? p ^= 1 << h : s ^= 1 << h - 32
                            }
                            128 & i ? i = i << 1 ^ 113 : i <<= 1
                        }
                        l[o] = a.create(s, p)
                    }
                }();
                var p = [];
                ! function() {
                    for (var e = 0; e < 25; e++) p[e] = a.create()
                }();
                var d = s.SHA3 = o.extend({
                    cfg: o.cfg.extend({
                        outputLength: 512
                    }),
                    _doReset: function() {
                        for (var e = this._state = [], t = 0; t < 25; t++) e[t] = new a.init;
                        this.blockSize = (1600 - 2 * this.cfg.outputLength) / 32
                    },
                    _doProcessBlock: function(e, t) {
                        for (var n = this._state, r = this.blockSize / 2, i = 0; i < r; i++) {
                            var o = e[t + 2 * i],
                                a = e[t + 2 * i + 1];
                            o = 16711935 & (o << 8 | o >>> 24) | 4278255360 & (o << 24 | o >>> 8), a = 16711935 & (a << 8 | a >>> 24) | 4278255360 & (a << 24 | a >>> 8), (x = n[i]).high ^= a, x.low ^= o
                        }
                        for (var s = 0; s < 24; s++) {
                            for (var d = 0; d < 5; d++) {
                                for (var h = 0, f = 0, g = 0; g < 5; g++) h ^= (x = n[d + 5 * g]).high, f ^= x.low;
                                var b = p[d];
                                b.high = h, b.low = f
                            }
                            for (d = 0; d < 5; d++) {
                                var y = p[(d + 4) % 5],
                                    v = p[(d + 1) % 5],
                                    _ = v.high,
                                    m = v.low;
                                for (h = y.high ^ (_ << 1 | m >>> 31), f = y.low ^ (m << 1 | _ >>> 31), g = 0; g < 5; g++)(x = n[d + 5 * g]).high ^= h, x.low ^= f
                            }
                            for (var w = 1; w < 25; w++) {
                                var O = (x = n[w]).high,
                                    C = x.low,
                                    P = c[w];
                                P < 32 ? (h = O << P | C >>> 32 - P, f = C << P | O >>> 32 - P) : (h = C << P - 32 | O >>> 64 - P, f = O << P - 32 | C >>> 64 - P);
                                var E = p[u[w]];
                                E.high = h, E.low = f
                            }
                            var k = p[0],
                                T = n[0];
                            for (k.high = T.high, k.low = T.low, d = 0; d < 5; d++)
                                for (g = 0; g < 5; g++) {
                                    var x = n[w = d + 5 * g],
                                        A = p[w],
                                        S = p[(d + 1) % 5 + 5 * g],
                                        I = p[(d + 2) % 5 + 5 * g];
                                    x.high = A.high ^ ~S.high & I.high, x.low = A.low ^ ~S.low & I.low
                                }
                            x = n[0];
                            var j = l[s];
                            x.high ^= j.high, x.low ^= j.low
                        }
                    },
                    _doFinalize: function() {
                        var t = this._data,
                            n = t.words,
                            r = (this._nDataBytes, 8 * t.sigBytes),
                            o = 32 * this.blockSize;
                        n[r >>> 5] |= 1 << 24 - r % 32, n[(e.ceil((r + 1) / o) * o >>> 5) - 1] |= 128, t.sigBytes = 4 * n.length, this._process();
                        for (var a = this._state, s = this.cfg.outputLength / 8, c = s / 8, u = [], l = 0; l < c; l++) {
                            var p = a[l],
                                d = p.high,
                                h = p.low;
                            d = 16711935 & (d << 8 | d >>> 24) | 4278255360 & (d << 24 | d >>> 8), h = 16711935 & (h << 8 | h >>> 24) | 4278255360 & (h << 24 | h >>> 8), u.push(h), u.push(d)
                        }
                        return new i.init(u, s)
                    },
                    clone: function() {
                        for (var e = o.clone.call(this), t = e._state = this._state.slice(0), n = 0; n < 25; n++) t[n] = t[n].clone();
                        return e
                    }
                });
                t.SHA3 = o._createHelper(d), t.HmacSHA3 = o._createHmacHelper(d)
            }(Math), r.SHA3)
        },
        f77b: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("0c7e")]).then(n.bind(null, "0219")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        f7dc: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("edf1"), n.e("9291")]).then(n.bind(null, "267a")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        f950: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("33a7"), n.e("ddbf"), n.e("f436"), n.e("edf1"), n.e("3096"), n.e("c020")]).then(n.bind(null, "2312")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        f982: function(e, t, n) {
            e.exports = function(e, t) {
                Promise.all([n.e("b248"), n.e("33a7"), n.e("ddbf"), n.e("f436"), n.e("edf1"), n.e("3096"), n.e("d8e7")]).then(n.bind(null, "1c28")).then((function(t) {
                    e && e(t)
                })).catch((function(e) {
                    /loading.* chunk/i.test(e.message) && window.badJsFunc(!0, e), console.error(e), t && t(e)
                }))
            }
        },
        fd68: function(e, t, n) {
            "use strict";
            n.d(t, "c", (function() {
                return F
            })), n.d(t, "a", (function() {
                return B
            })), n.d(t, "b", (function() {
                return H
            }));
            var r, i = n("ef68"),
                o = n("2378"),
                a = n("0b08"),
                s = n("4a1f"),
                c = n("0d77");
            ! function(e) {
                e.kdocs_wps_chatfile = "kdocs_wps_chatfile"
            }(r || (r = {}));
            var u, l = n("367c");
            ! function(e) {
                e.web_wps_chatfile = "web_wps_chatfile"
            }(u || (u = {}));
            var p, d = n("ebb3"),
                h = n("9d92"),
                f = n("42a7"),
                g = n.n(f),
                b = n("7a6d"),
                y = n("bb4a"),
                v = n("4401"),
                _ = n("6fcf").a.ArticleSummary,
                m = function() {
                    var e, t;
                    return null === (t = null === (e = null === window || void 0 === window ? void 0 : window.__WPSPLUGIN__) || void 0 === e ? void 0 : e.pluginMgr) || void 0 === t ? void 0 : t.hasPlugin({
                        pluginType: _
                    })
                },
                w = o.a.APChatFile,
                O = {
                    questionAnswer: "kdocs_wps_questionanswer",
                    guessQuestion: "kdocs_wps_guessquestion",
                    recommendQuestion: "kdocs_wps_recquesttion",
                    fullSummary: "kdocs_wps_docsummerize"
                },
                C = new(function() {
                    function e() {
                        var e = this;
                        this.plugin = null, this.isEmptyDoc = function() {
                            return Object(i.__awaiter)(e, void 0, void 0, (function() {
                                return Object(i.__generator)(this, (function(e) {
                                    return [2, window.APP.data.doc.isEmptyMainDoc()]
                                }))
                            }))
                        }, this.jumpToParagraph = function(t) {
                            return Object(i.__awaiter)(e, void 0, void 0, (function() {
                                var e, n, r, o, a, s;
                                return Object(i.__generator)(this, (function(i) {
                                    return n = (e = t || {}).pos, r = e.len, o = e.sha1, null == n || null == r || null == o ? [2, !1] : (a = window.APP.data.doc.textStream.getText(n, r), s = g.a.SHA1(a).toString(g.a.enc.Hex), o !== s ? [2, !1] : (Object(d.b)(n).then((function() {
                                        window.APP.data.selection.setPosition(n, n + r, {
                                            isSend: !0
                                        }), window.APP.workspace.makesureCursorVisible(!0, !0, h.a.CENTER)
                                    })), [2, !0]))
                                }))
                            }))
                        }, this.precheck = function() {
                            return Object(i.__awaiter)(e, void 0, void 0, (function() {
                                return Object(i.__generator)(this, (function(e) {
                                    return [2, window.APP.data.wordStat.wordCount >= 100]
                                }))
                            }))
                        }, this.onCollect = function(t) {
                            return Object(i.__awaiter)(e, void 0, void 0, (function() {
                                return Object(i.__generator)(this, (function(e) {
                                    return t && window.collection("commandbar", "click", t), [2]
                                }))
                            }))
                        }, this.onOpen = function() {
                            !!window.__WPSPLUGIN__.loader.search({
                                pluginType: "FloatQuickHelp"
                            }) && window.__WPSPLUGIN__.loader.loadSingleInstance({
                                pluginType: "FloatQuickHelp"
                            }).then((function(e) {
                                e.hideJxm()
                            }))
                        }, this.onClose = function() {
                            !!window.__WPSPLUGIN__.loader.search({
                                pluginType: "FloatQuickHelp"
                            }) && window.__WPSPLUGIN__.loader.loadSingleInstance({
                                pluginType: "FloatQuickHelp"
                            }).then((function(e) {
                                e.restoreJxm()
                            }))
                        }, this.onCallAi = function(t) {
                            return Object(i.__awaiter)(e, void 0, void 0, (function() {
                                var e, n;
                                return Object(i.__generator)(this, (function(r) {
                                    if (e = (null == t ? void 0 : t.question) || "") {
                                        if (n = e.replace(/(\r|\n|\r\n)$/g, ""), window.APP.isAIContentGenerating) return y.a.dispatchEvent(y.a.ai.AI_CONTENT_PANEL_INPUT_RESET, {
                                            question: n
                                        }), [2];
                                        y.a.dispatchEvent(y.a.ai.AI_CONTENT_PANEL_VISIBLE_CHANGE, {
                                            visible: !0,
                                            question: n,
                                            openWay: v.d.FROM_CHAT_FILE
                                        })
                                    }
                                    return [2]
                                }))
                            }))
                        }, this.onDocSummary = function() {
                            return Object(i.__awaiter)(e, void 0, void 0, (function() {
                                var e, t;
                                return Object(i.__generator)(this, (function(n) {
                                    switch (n.label) {
                                        case 0:
                                            return this.plugin ? [3, 2] : [4, this.initPlugin()];
                                        case 1:
                                            n.sent(), n.label = 2;
                                        case 2:
                                            return null === (e = this.plugin) || void 0 === e || e.setProps({
                                                dwAttr: {
                                                    open_position: l.b.toolbar
                                                }
                                            }), this.onOpen(), [2, null === (t = this.plugin) || void 0 === t ? void 0 : t.onDocSummary()]
                                    }
                                }))
                            }))
                        }, this.onDocQA = function() {
                            return Object(i.__awaiter)(e, void 0, void 0, (function() {
                                var e, t;
                                return Object(i.__generator)(this, (function(n) {
                                    switch (n.label) {
                                        case 0:
                                            return this.plugin ? [3, 2] : [4, this.initPlugin()];
                                        case 1:
                                            n.sent(), n.label = 2;
                                        case 2:
                                            return null === (e = this.plugin) || void 0 === e || e.setProps({
                                                dwAttr: {
                                                    open_position: l.b.toolbar
                                                }
                                            }), this.onOpen(), [2, null === (t = this.plugin) || void 0 === t ? void 0 : t.onDocQA(s.isPc)]
                                    }
                                }))
                            }))
                        }, this.onDocChat = function(t) {
                            return Object(i.__awaiter)(e, void 0, void 0, (function() {
                                var e, n;
                                return Object(i.__generator)(this, (function(r) {
                                    switch (r.label) {
                                        case 0:
                                            return this.plugin ? [3, 2] : [4, this.initPlugin()];
                                        case 1:
                                            r.sent(), r.label = 2;
                                        case 2:
                                            return (null == t ? void 0 : t.dwAttr) && (null === (e = this.plugin) || void 0 === e || e.setProps({
                                                dwAttr: t.dwAttr
                                            })), this.onOpen(), [4, null === (n = this.plugin) || void 0 === n ? void 0 : n.onDocChat(t.question)];
                                        case 3:
                                            return [2, r.sent()]
                                    }
                                }))
                            }))
                        }
                    }
                    return Object.defineProperty(e.prototype, "hasPlugin", {
                        get: function() {
                            return a.a.has(w)
                        },
                        enumerable: !1,
                        configurable: !0
                    }), e.prototype.initPlugin = function() {
                        return Object(i.__awaiter)(this, void 0, void 0, (function() {
                            var e, t;
                            return Object(i.__generator)(this, (function(n) {
                                switch (n.label) {
                                    case 0:
                                        return this.plugin ? [3, 2] : [4, window.__WPSPLUGIN__.loader.load({
                                            pluginType: w
                                        })];
                                    case 1:
                                        e = n.sent(), t = new e({
                                            isEmptyDoc: this.isEmptyDoc,
                                            jumpToParagraph: this.jumpToParagraph,
                                            precheck: this.precheck,
                                            project: "wps",
                                            productName: c.c,
                                            intentionCode: r.kdocs_wps_chatfile,
                                            scene: u.web_wps_chatfile,
                                            onCallAi: this.onCallAi,
                                            onCollect: this.onCollect,
                                            onClose: this.onClose,
                                            isEnableSummaryQuestion: !m(),
                                            intentionCodeMap: O,
                                            dwAttr: {
                                                project: "wps",
                                                open_position: l.b.overall,
                                                ai_type: l.a.assistant
                                            },
                                            enableIntention: !0,
                                            language: {
                                                chatList: {
                                                    answerSource: {
                                                        popoverTitle1: _i18n("", "Document content has been modified", "8fe2mz")
                                                    }
                                                },
                                                helloBar: {
                                                    aiWarnTip: _i18n("", "The content generated by AI is for reference only, please pay attention to the accuracy of the information.", "4bxkgm")
                                                }
                                            }
                                        }), this.plugin = t._plugin, n.label = 2;
                                    case 2:
                                        return [2]
                                }
                            }))
                        }))
                    }, e
                }()),
                P = [{
                    key: b.a.docSummary,
                    func: function() {
                        return Object(i.__awaiter)(void 0, void 0, void 0, (function() {
                            return Object(i.__generator)(this, (function(e) {
                                switch (e.label) {
                                    case 0:
                                        return [4, Object(i.__awaiter)(void 0, void 0, void 0, (function() {
                                            var e, t;
                                            return Object(i.__generator)(this, (function(n) {
                                                switch (n.label) {
                                                    case 0:
                                                        return m() ? [4, window.__WPSPLUGIN__.pluginMgr.getPlugin({
                                                            pluginName: _
                                                        })] : [3, 2];
                                                    case 1:
                                                        return e = n.sent(), null === (t = null == e ? void 0 : e.execute) || void 0 === t || t.call(e), [2, !0];
                                                    case 2:
                                                        return [2, !1]
                                                }
                                            }))
                                        }))];
                                    case 1:
                                        return e.sent() || C.onDocSummary(), [2]
                                }
                            }))
                        }))
                    }
                }, {
                    key: b.a.documentQA,
                    func: C.onDocQA
                }, {
                    key: b.a.docChat,
                    func: C.onDocChat
                }],
                E = C,
                k = n("40ec"),
                T = n("f8f1"),
                x = n("6180"),
                A = n("f374"),
                S = n("c8af"),
                I = n("5efb"),
                j = n("ad6f"),
                R = n("d592"),
                D = n("491e"),
                L = n("f950"),
                N = n.n(L),
                H = function() {
                    return Object(T.a)() || (e = window.APP.restrictEditHandler, t = e.isRestrictProtectOn, n = e.isInRevisionProtectMode, !(!t || n || (window.Toast.info(_i18n("", "The document is in a restricted editing state", "j1jk")), 0))) || function() {
                        var e = window.APP.data.selection.selInfo.info,
                            t = e.ctrls,
                            n = e.end;
                        return !!Object(A.i)(t, n) && (window.Toast.info(_i18n("", "This type of control is not currently supported.", "a7d15o")), !0)
                    }();
                    var e, t, n
                },
                M = ((p = {})[b.a.aiContinueWrite] = "continue", p[b.a.aiSimplify] = "shorten_length", p[b.a.aiExpand] = "expand_length", p[b.a.aiMoreFormal] = "more_formal", p[b.a.aiGovernmentStyle] = "party_government_style", p[b.a.aiMoreLively] = "more_lively", p[b.a.aiColloquial] = "more_colloquial", p[b.a.aiPolish] = "generate_modifynew", p[b.a.aiRewrite] = "rewrite", p[b.a.aiChangeSynonym] = "change_synonym", p[b.a.aiToOrderedList] = "to_ordered_list", p[b.a.aiToUnorderedList] = "to_unordered_list", p[b.a.aiMoreAcademic] = "more_academic", p),
                F = function() {
                    var e = window.APP.data,
                        t = e.doc,
                        n = e.selection;
                    if (H()) return !1;
                    if (!Object(A.k)()) return window.Toast.info(_i18n("", "Can only be used in the body of the text", "8py4ld")), !1;
                    if (t.isEmptyMainDoc()) return window.Toast.info(_i18n("", "The current document is empty, please enter the content first", "dl911g")), !1;
                    var r = n.getNormalRange(),
                        i = r.pos,
                        o = r.len,
                        a = t.getDataLogic("final").getPapx(i);
                    if (a && 1 === a.len) {
                        if (0 === o) return window.Toast.info(_i18n("", "The current section has no content, please select content and try again", "aj28ah")), !1
                    } else 0 === o && n.setPosition(a.pos, a.pos + a.len);
                    return !0
                },
                B = function(e) {
                    var t = (null == e ? void 0 : e.detail) || {},
                        n = t.ai_func_key,
                        r = t.param;
                    switch (n) {
                        case b.a.docSummary:
                        case b.a.documentQA:
                        case b.a.docChat:
                            ! function(e) {
                                for (var t = [], n = 1; n < arguments.length; n++) t[n - 1] = arguments[n];
                                Object(i.__awaiter)(void 0, Object(i.__spreadArray)([e], t, !0), void 0, (function(e, t) {
                                    var n;
                                    return void 0 === t && (t = {}), Object(i.__generator)(this, (function(r) {
                                        switch (r.label) {
                                            case 0:
                                                n = function() {
                                                    var n;
                                                    if (E.hasPlugin) {
                                                        var r = P.find((function(t) {
                                                            return t.key === e
                                                        }));
                                                        null === (n = null == r ? void 0 : r.func) || void 0 === n || n.call(r, t)
                                                    }
                                                }, r.label = 1;
                                            case 1:
                                                return r.trys.push([1, 6, , 7]), e !== b.a.documentQA ? (n(), [2]) : [4, D.default.getPanelVisible()];
                                            case 2:
                                                return r.sent() ? [4, D.default.openPanel()] : [3, 4];
                                            case 3:
                                                return r.sent(), [3, 5];
                                            case 4:
                                                n(), r.label = 5;
                                            case 5:
                                                return [3, 7];
                                            case 6:
                                                return r.sent(), n(), [3, 7];
                                            case 7:
                                                return [2]
                                        }
                                    }))
                                }))
                            }(n, r);
                            break;
                        case b.a.instructionCenter:
                            H() || (x.b.setItem(x.a.promptCenterOpenPosition, "overall"), window.APP.workspace.input.blur(), k.a.open());
                            break;
                        case b.a.documentCreate:
                            H() || (Object(A.k)() ? y.a.dispatchEvent(y.a.ai.AI_CONTENT_PANEL_VISIBLE_CHANGE, {
                                visible: !0,
                                openWay: v.d.FROM_START_TAB
                            }) : window.Toast.info(_i18n("", "Can only be used in the body of the text", "8py4ld")));
                            break;
                        case b.a.aiContinueWrite:
                        case b.a.aiSimplify:
                        case b.a.aiExpand:
                        case b.a.aiPolish:
                        case b.a.aiMoreFormal:
                        case b.a.aiGovernmentStyle:
                        case b.a.aiMoreLively:
                        case b.a.aiColloquial:
                        case b.a.aiRewrite:
                        case b.a.aiChangeSynonym:
                        case b.a.aiToOrderedList:
                        case b.a.aiToUnorderedList:
                        case b.a.aiMoreAcademic:
                            ! function(e) {
                                Object(i.__awaiter)(void 0, void 0, void 0, (function() {
                                    var t, n, r;
                                    return Object(i.__generator)(this, (function(i) {
                                        switch (i.label) {
                                            case 0:
                                                return F() ? (R.f.current = {
                                                    prompt: {}
                                                }, [4, Object(S.a)(M[e])]) : [2];
                                            case 1:
                                                return t = i.sent(), n = !0, e == b.a.aiPolish && (null === (r = null == t ? void 0 : t.display_params) || void 0 === r ? void 0 : r.type) === j.b.TAGS_PANEL && Object(I.k)(null == t ? void 0 : t.key) && (n = !1), y.a.dispatchEvent(y.a.ai.AI_CONTENT_PANEL_VISIBLE_CHANGE, {
                                                    visible: !0,
                                                    prompt: t,
                                                    immediate: n,
                                                    openWay: v.d.FROM_START_TAB
                                                }), [2]
                                        }
                                    }))
                                }))
                            }(n);
                            break;
                        case b.a.AiHistorySession:
                            Object(i.__awaiter)(void 0, void 0, void 0, (function() {
                                var e, t;
                                return Object(i.__generator)(this, (function(n) {
                                    switch (n.label) {
                                        case 0:
                                            return e = window.__WPSPLUGIN__.helper.types.AiHistorySession, window.__WPSPLUGIN__.pluginMgr.hasPlugin({
                                                pluginType: e
                                            }) ? [4, window.__WPSPLUGIN__.pluginMgr.getPlugin({
                                                pluginName: e
                                            })] : [2];
                                        case 1:
                                            return null == (t = n.sent()) || t.init({
                                                dwAttr: {
                                                    open_position: "overall"
                                                },
                                                config: window.__CONFIG__.wps.aiHistoryConfig
                                            }), [2]
                                    }
                                }))
                            }));
                            break;
                        case b.a.wpsLayoutTypeDoc:
                            N()((function(e) {
                                e.openAiDocComposing({
                                    function_name: null == t ? void 0 : t.title
                                })
                            }))
                    }
                }
        },
        fe41: function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return W
            }));
            var r, i, o, a, s, c, u, l, p, d, h, f, g, b, y, v, _, m, w = n("10b1"),
                O = n.n(w),
                C = n("a9d8"),
                P = n.n(C),
                E = n("6b8d"),
                k = n.n(E),
                T = n("6633"),
                x = n.n(T),
                A = n("7eda"),
                S = n.n(A),
                I = n("5689"),
                j = n.n(I),
                R = n("d797"),
                D = n("3487"),
                L = n("9c66"),
                N = n("3606"),
                H = n("08738"),
                M = n("53e6"),
                F = n("3798");

            function B(e, t, n, r, i) {
                var o = {};
                return Object.keys(r).forEach((function(e) {
                    o[e] = r[e]
                })), o.enumerable = !!o.enumerable, o.configurable = !!o.configurable, ("value" in o || o.initializer) && (o.writable = !0), o = n.slice().reverse().reduce((function(n, r) {
                    return r(e, t, n) || n
                }), o), i && void 0 !== o.initializer && (o.value = o.initializer ? o.initializer.call(i) : void 0, o.initializer = void 0), void 0 === o.initializer && (Object.defineProperty(e, t, o), o = null), o
            }
            var W = (r = Object(D.e)("Range"), i = Object(D.a)({
                Type: L.b.oneOf(Object.values(N.a.WdInformation)).isRequired
            }), o = Object(D.k)(L.b.string), a = Object(D.j)(H.a), s = Object(D.j)(M.a), c = Object(D.a)({
                Start: L.b.number,
                End: L.b.number
            }), u = Object(D.j)(null, "Self"), l = Object(D.a)({
                Start: L.b.number,
                End: L.b.number
            }), p = Object(D.j)(null, "Self"), d = Object(D.k)(L.b.oneOf(Object.values(N.a.WdColorIndex)).isRequired), h = Object(D.k)(L.b.oneOf(Object.values(N.a.WdColorIndex)).isRequired), f = Object(D.a)(), g = Object(D.a)({
                HTML: L.b.string.isRequired
            }), b = Object(D.a)({
                Text: L.b.string.isRequired,
                ShowHighlight: L.b.bool,
                FilterConfig: L.b.shape({
                    isWildcardMatched: L.b.bool,
                    isRegexMatched: L.b.bool,
                    isCaseSensitive: L.b.bool,
                    isWholeWordMatched: L.b.bool,
                    isWidthIgnored: L.b.bool,
                    isSpaceIgnored: L.b.bool
                })
            }), y = Object(D.a)(), v = Object(D.a)({
                Data: L.b.string.isRequired,
                PasteOption: L.b.oneOf(Object.values(N.a.WdPasteOptions))
            }), r((B((m = function(e) {
                function t(e, n) {
                    k()(this, t);
                    var r = S()(this, (t.__proto__ || Object.getPrototypeOf(t)).call(this));
                    return r._start = e, r._end = n, r.checkRange(e, n), r
                }
                var n, r, i, o, a, s, c, u;
                return j()(t, e), x()(t, [{
                    key: "checkRange",
                    value: (u = P()(regeneratorRuntime.mark((function e(t, n) {
                        var r, i;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    if (!(t < 0 || n < 0)) {
                                        e.next = 2;
                                        break
                                    }
                                    throw new Error("the range cannot be less than zero");
                                case 2:
                                    return e.next = 4, window.APP.openApi.documentApi.getDocumentRange();
                                case 4:
                                    if (r = e.sent, i = r.end, !(t > i || n > i)) {
                                        e.next = 8;
                                        break
                                    }
                                    throw new Error("the range cannot be more than the maximum pos");
                                case 8:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e, t) {
                        return u.apply(this, arguments)
                    })
                }, {
                    key: "Information",
                    value: (c = P()(regeneratorRuntime.mark((function e(t) {
                        var n, r, i, o, a, s;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    if ((n = t.Type) !== N.a.WdInformation.wdNumberOfPagesInDocument) {
                                        e.next = 6;
                                        break
                                    }
                                    return r = window.APP.openApi._getPageNum(), i = r.pageNum, o = r.isTypoEnd, e.abrupt("return", {
                                        PagesCount: i,
                                        End: o
                                    });
                                case 6:
                                    if (n !== N.a.WdInformation.wdActiveEndPageNumber) {
                                        e.next = 10;
                                        break
                                    }
                                    return a = window.APP.data.typoinfo.getPageByGcpWithinMaintext(this._start), s = window.APP.data.typoinfo.getPageByGcpWithinMaintext(this._end), e.abrupt("return", {
                                        PageStart: a + 1,
                                        PageEnd: s + 1
                                    });
                                case 10:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return c.apply(this, arguments)
                    })
                }, {
                    key: "Item",
                    value: function(e) {
                        return new t(e.Start, e.End)
                    }
                }, {
                    key: "SetRange",
                    value: (s = P()(regeneratorRuntime.mark((function e(t) {
                        var n, r = t.Start,
                            i = t.End;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    if (r < 0 && (r = 0), n = window.APP.data.doc.locateStory(r)) {
                                        e.next = 4;
                                        break
                                    }
                                    return e.abrupt("return", this);
                                case 4:
                                    return i > n.subdoc_offset + n.subdoc_size && (i = n.subdoc_offset + n.subdoc_size), this._start = r, this._end = i, window.APP.data.selection.setPosition(r, i), e.abrupt("return", this);
                                case 9:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return s.apply(this, arguments)
                    })
                }, {
                    key: "GetHtmlData",
                    value: (a = P()(regeneratorRuntime.mark((function e() {
                        var t, n, r;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return t = this._start, n = this._end - this._start || 1, e.next = 4, window.APP.openApi.documentApi.getHtmlData(t, n);
                                case 4:
                                    return r = e.sent, e.abrupt("return", {
                                        HTML: r.html,
                                        Text: r.text
                                    });
                                case 6:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function() {
                        return a.apply(this, arguments)
                    })
                }, {
                    key: "PasteHtml",
                    value: (o = P()(regeneratorRuntime.mark((function e(t) {
                        var n, r, i, o = t.HTML,
                            a = t.PasteOption,
                            s = void 0 === a ? N.a.WdPasteOptions.wdPasteDefault : a,
                            c = t.SendSelectionBack,
                            u = void 0 !== c && c;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return n = this._start, r = this._end - this._start, i = 0, s === N.a.WdPasteOptions.wdKeepSourceFormatting ? i = 1 : s === N.a.WdPasteOptions.wdMatchDestinationFormatting ? i = 2 : s === N.a.WdPasteOptions.wdKeepTextOnly ? i = 3 : s === N.a.WdPasteOptions.wdUseDestinationStyles && (i = 4), e.abrupt("return", window.APP.openApi.editApi.pasteHtml(o, {
                                        pos: n,
                                        len: r
                                    }, i, u));
                                case 5:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return o.apply(this, arguments)
                    })
                }, {
                    key: "Find",
                    value: (i = P()(regeneratorRuntime.mark((function e(t) {
                        var n, r = t.Text,
                            i = t.ShowHighlight,
                            o = void 0 === i || i,
                            a = t.FilterConfig;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return n = {
                                        pos: this._start,
                                        len: this._end - this._start
                                    }, e.next = 3, window.APP.openApi.findText(r, O()({
                                        showHighlight: o
                                    }, a), n);
                                case 3:
                                    return e.abrupt("return", e.sent);
                                case 4:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return i.apply(this, arguments)
                    })
                }, {
                    key: "GetNativeData",
                    value: (r = P()(regeneratorRuntime.mark((function e() {
                        var t, n, r;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return t = this._start, n = this._end - this._start || 1, e.next = 4, window.APP.openApi.editApi.getNativeData({
                                        pos: t,
                                        len: n
                                    });
                                case 4:
                                    return r = e.sent, e.abrupt("return", r);
                                case 6:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function() {
                        return r.apply(this, arguments)
                    })
                }, {
                    key: "PasteNativeData",
                    value: (n = P()(regeneratorRuntime.mark((function e(t) {
                        var n, r, i, o = t.Data,
                            a = t.PasteOption,
                            s = void 0 === a ? N.a.WdPasteOptions.wdPasteDefault : a,
                            c = t.SendSelectionBack,
                            u = void 0 !== c && c;
                        return regeneratorRuntime.wrap((function(e) {
                            for (;;) switch (e.prev = e.next) {
                                case 0:
                                    return n = this._start, r = this._end - this._start, i = 0, s === N.a.WdPasteOptions.wdKeepSourceFormatting ? i = 1 : s === N.a.WdPasteOptions.wdMatchDestinationFormatting ? i = 2 : s === N.a.WdPasteOptions.wdKeepTextOnly ? i = 3 : s === N.a.WdPasteOptions.wdUseDestinationStyles && (i = 4), e.abrupt("return", window.APP.openApi.editApi.pasteNativeData(o, {
                                        pos: n,
                                        len: r
                                    }, i, u));
                                case 5:
                                case "end":
                                    return e.stop()
                            }
                        }), e, this)
                    }))), function(e) {
                        return n.apply(this, arguments)
                    })
                }, {
                    key: "Text",
                    get: function() {
                        var e = window.APP.data.doc.datalogics.final.specHidden.getText(this._start, this._end - this._start);
                        return e ? e.text : ""
                    },
                    set: function(e) {
                        return this.SetRange({
                            Start: this._start,
                            End: this._end
                        }).then((function() {
                            return e ? window.APP.openApi.insertText(e) : window.APP.openApi.deleteText()
                        }))
                    }
                }, {
                    key: "TextStream",
                    get: function() {
                        return window.APP.data.doc.getText(this._start, this._end - this._start)
                    }
                }, {
                    key: "Start",
                    get: function() {
                        return this._start
                    }
                }, {
                    key: "End",
                    get: function() {
                        return this._end
                    }
                }, {
                    key: "ParagraphFormat",
                    get: function() {
                        var e = {
                            pos: this._start,
                            len: this._end - this._start
                        };
                        return new H.a(e)
                    }
                }, {
                    key: "Font",
                    get: function() {
                        var e = {
                            pos: this._start,
                            len: this._end - this._start
                        };
                        return new M.a(e)
                    }
                }, {
                    key: "HighlightColorIndex",
                    set: function(e) {
                        var t = {
                            range: {
                                pos: this._start,
                                len: this._end - this._start
                            },
                            color: Object(F.c)(e)
                        };
                        return window.APP.openApi.setFontHighlightColor(t.range, t.color)
                    }
                }, {
                    key: "HighlightColorIndexTemp",
                    set: function(e) {
                        var t = {
                            range: {
                                pos: this._start,
                                len: this._end - this._start
                            },
                            options: {
                                color: Object(F.c)(e),
                                isImmediately: !0
                            }
                        };
                        return window.APP.openApi.highlightRange(t.range, t.options)
                    }
                }]), t
            }(R.a)).prototype, "Information", [i], Object.getOwnPropertyDescriptor(m.prototype, "Information"), m.prototype), B(m.prototype, "Text", [o], Object.getOwnPropertyDescriptor(m.prototype, "Text"), m.prototype), B(m.prototype, "ParagraphFormat", [a], Object.getOwnPropertyDescriptor(m.prototype, "ParagraphFormat"), m.prototype), B(m.prototype, "Font", [s], Object.getOwnPropertyDescriptor(m.prototype, "Font"), m.prototype), B(m.prototype, "Item", [c, u], Object.getOwnPropertyDescriptor(m.prototype, "Item"), m.prototype), B(m.prototype, "SetRange", [l, p], Object.getOwnPropertyDescriptor(m.prototype, "SetRange"), m.prototype), B(m.prototype, "HighlightColorIndex", [d], Object.getOwnPropertyDescriptor(m.prototype, "HighlightColorIndex"), m.prototype), B(m.prototype, "HighlightColorIndexTemp", [h], Object.getOwnPropertyDescriptor(m.prototype, "HighlightColorIndexTemp"), m.prototype), B(m.prototype, "GetHtmlData", [f], Object.getOwnPropertyDescriptor(m.prototype, "GetHtmlData"), m.prototype), B(m.prototype, "PasteHtml", [g], Object.getOwnPropertyDescriptor(m.prototype, "PasteHtml"), m.prototype), B(m.prototype, "Find", [b], Object.getOwnPropertyDescriptor(m.prototype, "Find"), m.prototype), B(m.prototype, "GetNativeData", [y], Object.getOwnPropertyDescriptor(m.prototype, "GetNativeData"), m.prototype), B(m.prototype, "PasteNativeData", [v], Object.getOwnPropertyDescriptor(m.prototype, "PasteNativeData"), m.prototype), _ = m)) || _)
        },
        ff25: function(e, t, n) {
            var r;
            e.exports = (r = n("f68e"), function(e) {
                var t = r,
                    n = t.lib,
                    i = n.WordArray,
                    o = n.Hasher,
                    a = t.algo,
                    s = i.create([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 7, 4, 13, 1, 10, 6, 15, 3, 12, 0, 9, 5, 2, 14, 11, 8, 3, 10, 14, 4, 9, 15, 8, 1, 2, 7, 0, 6, 13, 11, 5, 12, 1, 9, 11, 10, 0, 8, 12, 4, 13, 3, 7, 15, 14, 5, 6, 2, 4, 0, 5, 9, 7, 12, 2, 10, 14, 1, 3, 8, 11, 6, 15, 13]),
                    c = i.create([5, 14, 7, 0, 9, 2, 11, 4, 13, 6, 15, 8, 1, 10, 3, 12, 6, 11, 3, 7, 0, 13, 5, 10, 14, 15, 8, 12, 4, 9, 1, 2, 15, 5, 1, 3, 7, 14, 6, 9, 11, 8, 12, 2, 10, 0, 4, 13, 8, 6, 4, 1, 3, 11, 15, 0, 5, 12, 2, 13, 9, 7, 10, 14, 12, 15, 10, 4, 1, 5, 8, 7, 6, 2, 13, 14, 0, 3, 9, 11]),
                    u = i.create([11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8, 7, 6, 8, 13, 11, 9, 7, 15, 7, 12, 15, 9, 11, 7, 13, 12, 11, 13, 6, 7, 14, 9, 13, 15, 14, 8, 13, 6, 5, 12, 7, 5, 11, 12, 14, 15, 14, 15, 9, 8, 9, 14, 5, 6, 8, 6, 5, 12, 9, 15, 5, 11, 6, 8, 13, 12, 5, 12, 13, 14, 11, 8, 5, 6]),
                    l = i.create([8, 9, 9, 11, 13, 15, 15, 5, 7, 7, 8, 11, 14, 14, 12, 6, 9, 13, 15, 7, 12, 8, 9, 11, 7, 7, 12, 7, 6, 15, 13, 11, 9, 7, 15, 11, 8, 6, 6, 14, 12, 13, 5, 14, 13, 13, 7, 5, 15, 5, 8, 11, 14, 14, 6, 14, 6, 9, 12, 9, 12, 5, 15, 8, 8, 5, 12, 9, 12, 5, 14, 6, 8, 13, 6, 5, 15, 13, 11, 11]),
                    p = i.create([0, 1518500249, 1859775393, 2400959708, 2840853838]),
                    d = i.create([1352829926, 1548603684, 1836072691, 2053994217, 0]),
                    h = a.RIPEMD160 = o.extend({
                        _doReset: function() {
                            this._hash = i.create([1732584193, 4023233417, 2562383102, 271733878, 3285377520])
                        },
                        _doProcessBlock: function(e, t) {
                            for (var n = 0; n < 16; n++) {
                                var r = t + n,
                                    i = e[r];
                                e[r] = 16711935 & (i << 8 | i >>> 24) | 4278255360 & (i << 24 | i >>> 8)
                            }
                            var o, a, h, m, w, O, C, P, E, k, T, x = this._hash.words,
                                A = p.words,
                                S = d.words,
                                I = s.words,
                                j = c.words,
                                R = u.words,
                                D = l.words;
                            for (O = o = x[0], C = a = x[1], P = h = x[2], E = m = x[3], k = w = x[4], n = 0; n < 80; n += 1) T = o + e[t + I[n]] | 0, T += n < 16 ? f(a, h, m) + A[0] : n < 32 ? g(a, h, m) + A[1] : n < 48 ? b(a, h, m) + A[2] : n < 64 ? y(a, h, m) + A[3] : v(a, h, m) + A[4], T = (T = _(T |= 0, R[n])) + w | 0, o = w, w = m, m = _(h, 10), h = a, a = T, T = O + e[t + j[n]] | 0, T += n < 16 ? v(C, P, E) + S[0] : n < 32 ? y(C, P, E) + S[1] : n < 48 ? b(C, P, E) + S[2] : n < 64 ? g(C, P, E) + S[3] : f(C, P, E) + S[4], T = (T = _(T |= 0, D[n])) + k | 0, O = k, k = E, E = _(P, 10), P = C, C = T;
                            T = x[1] + h + E | 0, x[1] = x[2] + m + k | 0, x[2] = x[3] + w + O | 0, x[3] = x[4] + o + C | 0, x[4] = x[0] + a + P | 0, x[0] = T
                        },
                        _doFinalize: function() {
                            var e = this._data,
                                t = e.words,
                                n = 8 * this._nDataBytes,
                                r = 8 * e.sigBytes;
                            t[r >>> 5] |= 128 << 24 - r % 32, t[14 + (r + 64 >>> 9 << 4)] = 16711935 & (n << 8 | n >>> 24) | 4278255360 & (n << 24 | n >>> 8), e.sigBytes = 4 * (t.length + 1), this._process();
                            for (var i = this._hash, o = i.words, a = 0; a < 5; a++) {
                                var s = o[a];
                                o[a] = 16711935 & (s << 8 | s >>> 24) | 4278255360 & (s << 24 | s >>> 8)
                            }
                            return i
                        },
                        clone: function() {
                            var e = o.clone.call(this);
                            return e._hash = this._hash.clone(), e
                        }
                    });

                function f(e, t, n) {
                    return e ^ t ^ n
                }

                function g(e, t, n) {
                    return e & t | ~e & n
                }

                function b(e, t, n) {
                    return (e | ~t) ^ n
                }

                function y(e, t, n) {
                    return e & n | t & ~n
                }

                function v(e, t, n) {
                    return e ^ (t | ~n)
                }

                function _(e, t) {
                    return e << t | e >>> 32 - t
                }
                t.RIPEMD160 = o._createHelper(h), t.HmacRIPEMD160 = o._createHmacHelper(h)
            }(Math), r.RIPEMD160)
        },
        ff40: function(e, t, n) {
            "use strict";
            n.d(t, "a", (function() {
                return l
            }));
            var r, i, o = n("a9d8"),
                a = n.n(o),
                s = n("ea8c"),
                c = n("5b14"),
                u = (r = a()(regeneratorRuntime.mark((function e(t, n) {
                    var r;
                    return regeneratorRuntime.wrap((function(e) {
                        for (;;) switch (e.prev = e.next) {
                            case 0:
                                return r = void 0, e.prev = 1, e.next = 4, window.__WPSENV__.callAsyncAPI({
                                    uri: t
                                }, n);
                            case 4:
                                (r = e.sent).body = r.data, e.next = 11;
                                break;
                            case 8:
                                return e.prev = 8, e.t0 = e.catch(1), e.abrupt("return", {
                                    error: {
                                        response: e.t0
                                    },
                                    result: e.t0 && e.t0.result,
                                    isNotLogin: !1,
                                    type: c.HTTP_FAILURE
                                });
                            case 11:
                                return e.abrupt("return", {
                                    response: r,
                                    type: c.HTTP_SUCCESS
                                });
                            case 12:
                            case "end":
                                return e.stop()
                        }
                    }), e, this, [
                        [1, 8]
                    ])
                }))), function(e, t) {
                    return r.apply(this, arguments)
                }),
                l = (i = a()(regeneratorRuntime.mark((function e(t) {
                    var n;
                    return regeneratorRuntime.wrap((function(e) {
                        for (;;) switch (e.prev = e.next) {
                            case 0:
                                return n = Object(s.a)(s.b.FILE_OPEN_PASSWORD), t.clientId = window.RPCClient.clientID, t.password = n || "", e.next = 5, u("/api/v3/office/file/" + window.urlFileId + "/async-export", t);
                            case 5:
                                return e.abrupt("return", e.sent);
                            case 6:
                            case "end":
                                return e.stop()
                        }
                    }), e, this)
                }))), function(e) {
                    return i.apply(this, arguments)
                })
        },
        ffe4: function(e, t, n) {
            "use strict";
            n.d(t, "b", (function() {
                return h
            })), n.d(t, "a", (function() {
                return v
            }));
            var r, i = n("ef68"),
                o = n("6fcf"),
                a = n("60e5"),
                s = n("a96d"),
                c = n("6180"),
                u = n("0d77"),
                l = n("4a1f"),
                p = l.isMobile ? o.a.MAiCheckAccess : o.a.AiCheckAccess,
                d = o.a.AiRealNamePrivacyCheck,
                h = function() {
                    return Object(a.b)(p)
                },
                f = function() {
                    return Object(a.b)(d)
                },
                g = (r = {}, function(e) {
                    return Object(i.__awaiter)(void 0, void 0, void 0, (function() {
                        var t, n;
                        return Object(i.__generator)(this, (function(i) {
                            switch (i.label) {
                                case 0:
                                    return r[e] ? [3, 2] : (t = r, n = e, [4, Object(a.a)(e)]);
                                case 1:
                                    t[n] = i.sent(), i.label = 2;
                                case 2:
                                    return [2, r[e]]
                            }
                        }))
                    }))
                }),
                b = function(e) {
                    return window.__CONFIG__.wps.aiRealNamePrivacyCheckPluginOpenPosition.includes(e)
                },
                y = {},
                v = function() {
                    for (var e = [], t = 0; t < arguments.length; t++) e[t] = arguments[t];
                    return Object(i.__awaiter)(void 0, Object(i.__spreadArray)([], e, !0), void 0, (function(e) {
                        var t, n, r, o, a, v, _, m, w, O, C, P, E, k, T, x, A, S, I, j;
                        return void 0 === e && (e = {}), Object(i.__generator)(this, (function(i) {
                            switch (i.label) {
                                case 0:
                                    if (!h()) return [2, !0];
                                    if (t = e.ai_app, n = void 0 === t ? "" : t, r = e.product_name, o = void 0 === r ? u.c : r, a = e.csource, v = e.intention_code, _ = void 0 === v ? s.b[s.a.Privilege] : v, m = e.useCache, w = e.open_position || c.b.getAllCommonData().open_position, O = e.ai_type || c.b.getAllCommonData().ai_type, C = null === (j = window.fileInfo) || void 0 === j ? void 0 : j.id, P = "check_ai_".concat(_, "_").concat(w, "_").concat(O), m && y[P]) return console.log("AI权益使用缓存", {
                                        open_position: w,
                                        ai_type: O,
                                        intention_code: _,
                                        product_name: o
                                    }), [2, !0];
                                    E = !1, k = b(w), T = f(), x = k && T && !l.isMobile, A = x ? d : p, i.label = 1;
                                case 1:
                                    return i.trys.push([1, 4, , 5]), [4, g(A)];
                                case 2:
                                    return [4, i.sent()[x ? "checkAiAccess" : "checkAccess"]({
                                        comp: "wps",
                                        ai_app: n,
                                        open_position: w,
                                        ai_type: O,
                                        intention_code: _,
                                        product_name: o,
                                        cloud_file_id: C,
                                        options: {
                                            isDark: !1
                                        },
                                        csource: a
                                    })];
                                case 3:
                                    return S = i.sent(), y[P] = E = !!(null == S ? void 0 : S.can_continue) || E, console.log("AI权益校验结果：", S, {
                                        open_position: w,
                                        ai_type: O,
                                        intention_code: _,
                                        product_name: o,
                                        cloud_file_id: C
                                    }), [3, 5];
                                case 4:
                                    return I = i.sent(), console.error(I), [3, 5];
                                case 5:
                                    return [2, E]
                            }
                        }))
                    }))
                }
        }
    }
]);