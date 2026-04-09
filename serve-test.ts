/**
 * Local test server for WPS Web SDK integration testing.
 *
 * 1. Converts a local DOCX sample → WPS initData
 * 2. Serves initData JSON at http://localhost:3210/init-data (with CORS)
 * 3. Serves an initScript at /init-script.js for use with Chrome DevTools
 *    Protocol's Page.addScriptToEvaluateOnNewDocument (runs before page scripts).
 * 4. Also serves hook.js for manual DevTools console injection.
 *
 * Best approach: Use the initScript via CDP navigate_page's initScript parameter.
 * The initScript:
 *   - Patches Object.defineProperty for _relativeBegin sentinel
 *   - Intercepts WebSocket messages to block sync after document load
 *   - Traps window.APP creation to hook onOpen immediately (no race condition)
 *   - Replaces server document data with our converted DOCX data
 */

import { convertDocxFileToWps } from "./src/ooxml/wps";
import { createXmldomXmlParser } from "./src/ooxml/xml/xmldom-parser";

const xmlParser = await createXmldomXmlParser();
const filePath = process.argv[2] || "corpus/phase1/corpus-gov-001-admin-inspection-format.docx";

console.log(`Converting ${filePath}...`);
const result = await convertDocxFileToWps(filePath, { xmlParser });
const initDataJson = JSON.stringify(result.initData);
console.log(`Conversion done. initData size: ${(initDataJson.length / 1024).toFixed(1)} KB`);

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "*",
};

const server = Bun.serve({
  port: 3210,
  routes: {
    "/init-data": () =>
      new Response(initDataJson, {
        headers: { "Content-Type": "application/json", ...CORS_HEADERS },
      }),
    "/init-script.js": () =>
      new Response(INIT_SCRIPT, {
        headers: { "Content-Type": "application/javascript", ...CORS_HEADERS },
      }),
    "/hook.js": () =>
      new Response(HOOK_SCRIPT, {
        headers: { "Content-Type": "application/javascript", ...CORS_HEADERS },
      }),
    // Legacy inject script (kept for reference)
    "/inject.js": () =>
      new Response(INJECT_SCRIPT, {
        headers: { "Content-Type": "application/javascript", ...CORS_HEADERS },
      }),
  },
});

console.log(`\nServer running at http://localhost:${server.port}`);
console.log(`\n--- INIT SCRIPT MODE (best): Use via CDP initScript parameter ---`);
console.log(`   The script at /init-script.js should be passed as initScript to navigate_page.`);
console.log(`   It runs before any page scripts, eliminating race conditions.\n`);
console.log(`--- HOOK MODE: Paste in DevTools console IMMEDIATELY after page reload ---\n`);
console.log(`fetch("http://localhost:3210/hook.js").then(r=>r.text()).then(eval)`);
console.log(`\n--- LEGACY MODE: Paste after page fully loads ---\n`);
console.log(`fetch("http://localhost:3210/inject.js").then(r=>r.text()).then(eval)`);

// ==========================================================================
// INIT SCRIPT — runs before any page scripts via CDP initScript parameter.
// Patches Object.defineProperty, intercepts WebSocket, traps window.APP.
// ==========================================================================
const INIT_SCRIPT = `
// === 1. Patch _relativeBegin ===
(function(){
  var od=Object.defineProperty;
  Object.defineProperty=function(o,p,d){
    if(p==="_relativeBegin"&&d&&d.get&&!d.set&&d.configurable){
      var g=d.get;d={get:g,set:function(v){od(this,"_relativeBegin",{value:v,writable:true,configurable:true,enumerable:true})},configurable:true,enumerable:d.enumerable||false};
    }
    return od.call(this,o,p,d);
  };
  Object.defineProperty.toString=function(){return"function defineProperty() { [native code] }"};
})();

// === 2. Intercept WebSocket — allow all messages initially, block after flag ===
(function(){
  var OrigWS=window.WebSocket;
  window.__owBlockSync=false;
  window.WebSocket=function(url,protocols){
    var ws=protocols?new OrigWS(url,protocols):new OrigWS(url);
    if(typeof url==='string'&&url.includes('wpsgo.com')){
      window.__owWs=ws;
      var origOnMsg=Object.getOwnPropertyDescriptor(OrigWS.prototype,'onmessage');
      if(origOnMsg){
        var _handler=null;
        Object.defineProperty(ws,'onmessage',{
          get:function(){return _handler;},
          set:function(fn){
            _handler=fn;
            origOnMsg.set.call(ws,function(evt){
              if(window.__owBlockSync)return;
              if(fn)fn.call(ws,evt);
            });
          },
          configurable:true
        });
      }
    }
    return ws;
  };
  window.WebSocket.prototype=OrigWS.prototype;
  window.WebSocket.CONNECTING=0;window.WebSocket.OPEN=1;window.WebSocket.CLOSING=2;window.WebSocket.CLOSED=3;
})();

// === 3. Pre-fetch ===
window.__owInitDataPromise=fetch("http://localhost:3210/init-data").then(function(r){return r.json()}).catch(function(){return null});

// === 4. APP trap + onOpen hook ===
(function(){
  var OPS=-1;var done=false;
  function resolve(d){
    var m={};
    for(var vi=0;vi<d.versions.length;vi++){var v=d.versions[vi];for(var oi=0;oi<v.newObjs.length;oi++)m[v.newObjs[oi].id]=v.newObjs[oi];}
    var no=d.newObjs||[];for(var i=0;i<no.length;i++)m[no[i].id]=no[i];
    var nco=d.newCustomObjs||[];for(var i=0;i<nco.length;i++)m[nco[i].id]=nco[i];
    var op=d.versions[0].ops[0];
    for(var i=0;i<d.__objRefers.length;i++){
      var r=d.__objRefers[i];
      if(typeof r.parent==="number"){if(r.parent===OPS)r.parent=op;else{var p=m[r.parent];if(p)r.parent=p.data;}}
    }
    var types1=["section","bookmark","comment","field","headersFooters","textboxBody"];
    var types2=["anchor","inlineAnchor"];
    for(var vi=0;vi<d.versions.length;vi++){var v=d.versions[vi];for(var oi=0;oi<v.newObjs.length;oi++){
      var obj=v.newObjs[oi];var rc=obj.data&&obj.data.rangeClasses;
      if(rc){
        for(var ti=0;ti<types1.length;ti++){var a=rc[types1[ti]];if(Array.isArray(a))for(var ei=0;ei<a.length;ei++){var e=a[ei];if(e.refId&&m[e.refId])d.__objRefers.push({parent:e,field:"data",oid:e.refId});}}
        for(var ti=0;ti<types2.length;ti++){var a=rc[types2[ti]];if(Array.isArray(a))for(var ei=0;ei<a.length;ei++){var e=a[ei];if(e.anchorRefId&&m[e.anchorRefId])d.__objRefers.push({parent:e,field:"anchorData",oid:e.anchorRefId});}}
      }
      var ft=obj.data&&obj.data.fontTable;if(ft&&ft.fontsVectorId&&m[ft.fontsVectorId])d.__objRefers.push({parent:ft,field:"fonts",oid:ft.fontsVectorId});
    }}
    // Section headerFooters refs (oddHeader/oddFooter) are kept as plain refId numbers.
    // The SDK stores them in sepx and uses findRangeByRefId(refId) to resolve them.
    for(var vi=0;vi<d.versions.length;vi++){var v=d.versions[vi];for(var oi=0;oi<v.newObjs.length;oi++){
      var obj=v.newObjs[oi];
      if(obj.type===3&&obj.data&&Array.isArray(obj.data.childs)){var c=obj.data.childs;for(var ci=0;ci<c.length;ci++){var id=c[ci];if(typeof id==="number"&&m[id]){c[ci]=null;d.__objRefers.push({parent:c,index:ci,oid:id,isArr:true});}}}
    }}
  }
  function hook(app){
    if(!app||!app.onOpen)return;
    var orig=app.onOpen.bind(app);
    app.onOpen=async function(origData){
      if(done)return;done=true;
      try{
        var d=await window.__owInitDataPromise;if(!d)throw new Error("no data");
        resolve(d);
        if(!d.wordStat)d.wordStat={wordCount:0,charCount:0,charCountWithSpaces:0,paragraphCount:0,pageCount:1};
        window.__owBlockSync=true;
        console.log("[ow] Sync blocked, calling onOpen with our data...");
        await orig(d);
        console.log("[ow] Done!");
        // Inject embedded shape images into the shape manager's cache
        try{
          if(d.__shapeImages&&d.__shapeImages.length>0){
            var sm=window.APP.data.shapeManager;
            if(sm&&sm.sha1SourceCache){
              var imgCount=0;
              d.__shapeImages.forEach(function(img){
                // Decode base64 data URL to blob once per image
                var parts=img.imageDataUrl.split(',');
                var mime=parts[0].split(':')[1].split(';')[0];
                var raw=atob(parts[1]);
                var arr=new Uint8Array(raw.length);
                for(var i=0;i<raw.length;i++)arr[i]=raw.charCodeAt(i);
                var blob=new Blob([arr],{type:mime});
                var objUrl=URL.createObjectURL(blob);
                var fmt=mime.split('/')[1]||'png';
                // Inject for both the original shapeTreeType AND shapeTreeType=1
                // (SVG renderer uses shapeTreeType=1 for inline images)
                var stts=[img.shapeTreeType];
                if(img.shapeTreeType!==1)stts.push(1);
                var imgEl=new Image();
                imgEl.onload=function(){
                  var cacheEntry={
                    format:fmt,
                    size:{width:imgEl.naturalWidth,height:imgEl.naturalHeight},
                    sourceUrl:objUrl,
                    sourceSize:raw.length,
                    objUrl:objUrl,
                    base64Data:img.imageDataUrl
                  };
                  stts.forEach(function(stt){
                    var sha1='local_'+stt+'_'+img.shapeId;
                    var si=sm.getShapeFromMap(stt,img.shapeId,true);
                    if(!si)return;
                    si.isPicture=true;
                    si.createSourceInfo(sha1,1,0);// PREVIEW=0
                    si.createSourceInfo(sha1,1,1);// RENDER=1
                    sm.sha1SourceCache._cache.set(sha1,Object.assign({},cacheEntry));
                    si.onUrlUpdate();
                  });
                  imgCount++;
                  if(imgCount===d.__shapeImages.length){
                    try{window.APP.view.workspace.canvasHandler.onScroll();}catch(e){}
                  }
                };
                imgEl.src=img.imageDataUrl;
              });
              console.log("[ow] Injecting "+d.__shapeImages.length+" shape images");
            }
          }
        }catch(e){console.warn("[ow] Image injection error:",e);}
        try{var ch=window.APP.view.workspace.canvasHandler;if(ch&&ch.onScroll)ch.onScroll();}catch(e){}
        // Remove loading overlay — the SDK leaves it up because it expects
        // a server-side "ready" signal that never comes when we block sync.
        try{var lw=document.querySelector('.loading-wrap');var lm=document.querySelector('.loading-page-mask');if(lw)lw.style.display='none';if(lm)lm.style.display='none';console.log("[ow] Loading overlay removed");}catch(e){}
      }catch(e){console.error("[ow] Failed:",e);done=false;window.__owBlockSync=false;return orig(origData);}
    };
  }
  var _app;var od=Object.defineProperty;
  try{od.call(Object,window,"APP",{get:function(){return _app},set:function(v){_app=v;if(v&&v.onOpen){hook(v);}else if(v){var _oo=v.onOpen;try{od.call(Object,v,"onOpen",{get:function(){return _oo},set:function(fn){_oo=fn;hook(v);},configurable:true,enumerable:true});}catch(e){var iv=setInterval(function(){if(v.onOpen){clearInterval(iv);hook(v)}},5);}}},configurable:true,enumerable:true});}catch(e){var iv=setInterval(function(){if(window.APP&&window.APP.onOpen){clearInterval(iv);hook(window.APP)}},5);}
})();
`;

// ==========================================================================
// HOOK SCRIPT — intercepts APP.onOpen before the document data arrives
// ==========================================================================
const HOOK_SCRIPT = `
(function() {
  console.log("[hook] Initializing early hook...");

  // ---- Reference resolution (same logic as inject.js) ----
  const OPS_PARENT_MARKER = -1;

  function resolveObjRefers(initData) {
    const objMap = {};
    for (const v of initData.versions) {
      for (const obj of v.newObjs) objMap[obj.id] = obj;
    }
    for (const obj of (initData.newObjs || [])) objMap[obj.id] = obj;
    for (const obj of (initData.newCustomObjs || [])) objMap[obj.id] = obj;

    const opsEntry = initData.versions[0].ops[0];

    for (const ref of initData.__objRefers) {
      if (typeof ref.parent === "number") {
        if (ref.parent === OPS_PARENT_MARKER) {
          ref.parent = opsEntry;
        } else {
          const parentObj = objMap[ref.parent];
          if (parentObj) {
            ref.parent = parentObj.data;
          } else {
            console.warn("[hook] Cannot resolve parent id:", ref.parent);
          }
        }
      }
    }

    // Wire nested object references (section/bookmark/field data, font vector, anchors)
    for (const v of initData.versions) {
      for (const obj of v.newObjs) {
        const rc = obj.data && obj.data.rangeClasses;
        if (rc) {
          for (const rangeType of ["section", "bookmark", "comment", "field"]) {
            const ranges = rc[rangeType];
            if (Array.isArray(ranges)) {
              for (const entry of ranges) {
                if (entry.refId && objMap[entry.refId]) {
                  initData.__objRefers.push({
                    parent: entry,
                    field: "data",
                    oid: entry.refId,
                  });
                }
              }
            }
          }
          for (const rangeType of ["anchor", "inlineAnchor"]) {
            const ranges = rc[rangeType];
            if (Array.isArray(ranges)) {
              for (const entry of ranges) {
                if (entry.anchorRefId && objMap[entry.anchorRefId]) {
                  initData.__objRefers.push({
                    parent: entry,
                    field: "anchorData",
                    oid: entry.anchorRefId,
                  });
                }
              }
            }
          }
        }

        const ft = obj.data && obj.data.fontTable;
        if (ft && ft.fontsVectorId && objMap[ft.fontsVectorId]) {
          initData.__objRefers.push({
            parent: ft,
            field: "fonts",
            oid: ft.fontsVectorId,
          });
        }
      }
    }

    // Wire AbsModel Custom childs (document layer shapes)
    for (const v of initData.versions) {
      for (const obj of v.newObjs) {
        if (obj.type === 3 && obj.data && Array.isArray(obj.data.childs)) {
          const childsArr = obj.data.childs;
          for (let ci = 0; ci < childsArr.length; ci++) {
            const childOid = childsArr[ci];
            if (typeof childOid === "number" && objMap[childOid]) {
              childsArr[ci] = null;
              initData.__objRefers.push({
                parent: childsArr,
                index: ci,
                oid: childOid,
                isArr: true,
              });
            }
          }
        }
      }
    }
  }

  // ---- Interval tree sentinel patch ----
  function patchSentinel(root, label) {
    const visited = new WeakSet();
    let patched = 0;
    function scan(obj, path, depth) {
      if (patched > 0 || !obj || depth > 15) return;
      if (typeof obj !== "object" && typeof obj !== "function") return;
      try { if (visited.has(obj)) return; visited.add(obj); } catch(e) { return; }
      try {
        const desc = Object.getOwnPropertyDescriptor(obj, "_relativeBegin");
        if (desc && desc.get && !desc.set && desc.configurable) {
          const origGet = desc.get;
          Object.defineProperty(obj, "_relativeBegin", {
            get: origGet,
            set: function(v) {
              Object.defineProperty(this, "_relativeBegin", {
                value: v, writable: true, configurable: true, enumerable: true,
              });
            },
            configurable: true, enumerable: desc.enumerable,
          });
          patched++;
          console.log("[hook] PATCHED _relativeBegin on:", path);
          return;
        }
      } catch(e) {}
      try {
        const proto = Object.getPrototypeOf(obj);
        if (proto && proto !== Object.prototype && proto !== Function.prototype)
          scan(proto, path + ".__proto__", depth + 1);
      } catch(e) {}
      try {
        for (const key of Object.getOwnPropertyNames(obj)) {
          if (key === "__proto__" || key === "constructor") continue;
          try {
            const val = obj[key];
            if (val && typeof val === "object") scan(val, path + "." + key, depth + 1);
            if (val && typeof val === "function" && val.prototype)
              scan(val.prototype, path + "." + key + ".prototype", depth + 1);
          } catch(e) {}
        }
      } catch(e) {}
    }
    scan(root, label, 0);
    return patched;
  }

  // ---- Hook APP.onOpen ----
  let hooked = false;

  function tryHook() {
    if (hooked) return;
    if (!window.APP) {
      setTimeout(tryHook, 50);
      return;
    }

    const originalOnOpen = window.APP.onOpen.bind(window.APP);
    hooked = true;
    console.log("[hook] APP.onOpen found, hooking...");

    window.APP.onOpen = async function(originalData) {
      console.log("[hook] APP.onOpen intercepted! Fetching our initData...");

      try {
        // Fetch our init data
        const resp = await fetch("http://localhost:3210/init-data");
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        const initData = await resp.json();
        console.log("[hook] initData fetched, size:", JSON.stringify(initData).length, "bytes");

        // Resolve object references
        resolveObjRefers(initData);
        console.log("[hook] Resolved objRefers:", initData.__objRefers.length);

        // Add wordStat if missing
        if (!initData.wordStat) {
          initData.wordStat = {
            wordCount: 0, charCount: 0, charCountWithSpaces: 0,
            paragraphCount: 0, pageCount: 1
          };
        }

        // Patch interval tree sentinel BEFORE init
        let totalPatched = 0;
        const existingDoc = window.APP.data && window.APP.data.doc;
        if (existingDoc) {
          totalPatched += patchSentinel(existingDoc, "APP.data.doc");
          if (totalPatched === 0 && existingDoc.textStream)
            totalPatched += patchSentinel(existingDoc.textStream, "textStream");
        }
        if (totalPatched === 0 && window.APP.data)
          totalPatched += patchSentinel(window.APP.data, "APP.data");
        if (totalPatched === 0 && window.g_rpt)
          totalPatched += patchSentinel(window.g_rpt, "g_rpt");
        console.log("[hook] Patched", totalPatched, "sentinel prototypes");

        // Call original onOpen with OUR data
        console.log("[hook] Calling original APP.onOpen with our data...");
        await originalOnOpen(initData);
        console.log("[hook] ✓ APP.onOpen completed successfully!");

        // Trigger initial page rendering
        try {
          const ch = window.APP.view.workspace.canvasHandler;
          if (ch && ch.onScroll) {
            ch.onScroll();
            console.log("[hook] ✓ Initial page render triggered");
          }
        } catch (e) {
          console.warn("[hook] Post-init onScroll failed:", e.message);
        }

      } catch (e) {
        console.error("[hook] Failed, falling back to original data:", e);
        return originalOnOpen(originalData);
      }
    };

    console.log("[hook] ✓ Hook installed! Waiting for document load...");
  }

  tryHook();
})();
`;

// ==========================================================================
// LEGACY INJECT SCRIPT — for reference / fallback
// ==========================================================================
const INJECT_SCRIPT = `
(async () => {
  try {
    console.log("[openword] Fetching initData from local server...");
    const resp = await fetch("http://localhost:3210/init-data");
    if (!resp.ok) throw new Error("HTTP " + resp.status);
    const initData = await resp.json();
    console.log("[openword] initData fetched, size:", JSON.stringify(initData).length, "bytes");

    const OPS_PARENT_MARKER = -1;
    const objMap = {};
    for (const v of initData.versions) {
      for (const obj of v.newObjs) objMap[obj.id] = obj;
    }
    for (const obj of (initData.newObjs || [])) objMap[obj.id] = obj;
    for (const obj of (initData.newCustomObjs || [])) objMap[obj.id] = obj;

    const opsEntry = initData.versions[0].ops[0];

    for (const ref of initData.__objRefers) {
      if (typeof ref.parent === "number") {
        if (ref.parent === OPS_PARENT_MARKER) {
          ref.parent = opsEntry;
        } else {
          const parentObj = objMap[ref.parent];
          if (parentObj) {
            ref.parent = parentObj.data;
          } else {
            console.warn("[openword] Cannot resolve parent id:", ref.parent);
          }
        }
      }
    }

    for (const v of initData.versions) {
      for (const obj of v.newObjs) {
        const rc = obj.data && obj.data.rangeClasses;
        if (rc) {
          for (const rangeType of ["section", "bookmark", "comment", "field"]) {
            const ranges = rc[rangeType];
            if (Array.isArray(ranges)) {
              for (const entry of ranges) {
                if (entry.refId && objMap[entry.refId]) {
                  initData.__objRefers.push({ parent: entry, field: "data", oid: entry.refId });
                }
              }
            }
          }
          for (const rangeType of ["anchor", "inlineAnchor"]) {
            const ranges = rc[rangeType];
            if (Array.isArray(ranges)) {
              for (const entry of ranges) {
                if (entry.anchorRefId && objMap[entry.anchorRefId]) {
                  initData.__objRefers.push({ parent: entry, field: "anchorData", oid: entry.anchorRefId });
                }
              }
            }
          }
        }
        const ft = obj.data && obj.data.fontTable;
        if (ft && ft.fontsVectorId && objMap[ft.fontsVectorId]) {
          initData.__objRefers.push({ parent: ft, field: "fonts", oid: ft.fontsVectorId });
        }
      }
    }

    for (const v of initData.versions) {
      for (const obj of v.newObjs) {
        if (obj.type === 3 && obj.data && Array.isArray(obj.data.childs)) {
          const childsArr = obj.data.childs;
          for (let ci = 0; ci < childsArr.length; ci++) {
            const childOid = childsArr[ci];
            if (typeof childOid === "number" && objMap[childOid]) {
              childsArr[ci] = null;
              initData.__objRefers.push({ parent: childsArr, index: ci, oid: childOid, isArr: true });
            }
          }
        }
      }
    }

    if (!window.APP) throw new Error("window.APP not found");
    if (!initData.wordStat) {
      initData.wordStat = { wordCount: 0, charCount: 0, charCountWithSpaces: 0, paragraphCount: 0, pageCount: 1 };
    }

    // Patch interval tree sentinel
    function findAndPatchSentinel(root, label) {
      const visited = new WeakSet();
      let patched = 0;
      function scan(obj, path, depth) {
        if (patched > 0) return;
        if (!obj || depth > 15) return;
        if (typeof obj !== "object" && typeof obj !== "function") return;
        try { if (visited.has(obj)) return; visited.add(obj); } catch(e) { return; }
        try {
          const desc = Object.getOwnPropertyDescriptor(obj, "_relativeBegin");
          if (desc && desc.get && !desc.set && desc.configurable) {
            const origGet = desc.get;
            Object.defineProperty(obj, "_relativeBegin", {
              get: origGet,
              set: function(v) {
                Object.defineProperty(this, "_relativeBegin", {
                  value: v, writable: true, configurable: true, enumerable: true,
                });
              },
              configurable: true, enumerable: desc.enumerable,
            });
            patched++;
            return;
          }
        } catch(e) {}
        try {
          const proto = Object.getPrototypeOf(obj);
          if (proto && proto !== Object.prototype && proto !== Function.prototype)
            scan(proto, path + ".__proto__", depth + 1);
        } catch(e) {}
        try {
          for (const key of Object.getOwnPropertyNames(obj)) {
            if (key === "__proto__" || key === "constructor") continue;
            try {
              const val = obj[key];
              if (val && typeof val === "object") scan(val, path + "." + key, depth + 1);
              if (val && typeof val === "function" && val.prototype) scan(val.prototype, path + "." + key + ".prototype", depth + 1);
            } catch(e) {}
          }
        } catch(e) {}
      }
      scan(root, label, 0);
      return patched;
    }

    let totalPatched = 0;
    const existingDoc = window.APP && window.APP.data && window.APP.data.doc;
    if (existingDoc) totalPatched += findAndPatchSentinel(existingDoc, "APP.data.doc");
    if (totalPatched === 0 && existingDoc && existingDoc.textStream)
      totalPatched += findAndPatchSentinel(existingDoc.textStream, "textStream");
    if (totalPatched === 0 && window.APP && window.APP.data)
      totalPatched += findAndPatchSentinel(window.APP.data, "APP.data");
    if (totalPatched === 0)
      totalPatched += findAndPatchSentinel(window.g_rpt, "g_rpt");

    window.__initData = initData;
    await window.APP.onOpen(initData);
    console.log("[openword] ✓ APP.onOpen completed successfully!");

    try {
      const ch = window.APP.view.workspace.canvasHandler;
      if (ch && ch.onScroll) { ch.onScroll(); }
    } catch (e3) {}
  } catch (e) {
    console.error("[openword] Error:", e);
  }
})();
`;
