/* NVIDIA yedek katmanı: Gemini isteklerini fetch üzerinden izler */
(function () {
  var OF = window.fetch.bind(window);
  /* Kullanıcı Durdur'a bastı mı? (zaman aşımı sayılmaz: Gemini süresi dolsa da NVIDIA yedeği çalışmayı sürdürür) */
  function stopped(sig) { return !!(sig && sig.aborted && !(sig.reason && sig.reason.name === "TimeoutError")); }
  function stopErr() { var e = new Error("abort"); e.name = "AbortError"; e.stopped = true; return e; }
  function untilStop(p, sig) {
    if (!sig) return p;
    if (stopped(sig)) return Promise.reject(stopErr());
    return new Promise(function (res, rej) { var h = function () { if (stopped(sig)) rej(stopErr()); }; sig.addEventListener("abort", h, { once: true }); p.then(function (v) { sig.removeEventListener("abort", h); res(v); }, function (e) { sig.removeEventListener("abort", h); rej(e); }); });
  }
  function lsGet(k) { try { return (localStorage.getItem(k) || "").trim(); } catch (e) { return ""; } }
  function cfg() { var key = lsGet("dt_nvidia_key"); var um = lsGet("dt_nvidia_model"); return { key: key, model: um, on: !!key && lsGet("dt_nvidia_on") !== "0" }; }
  var FAST = ["nemotron-3.5-lightning", "nemotron-3.5-bolt", "minimax-m3.1-flash"];
  var HEAVY = ["nemotron-3-ultra", "mistral-large-4", "kimi-k3.1", "minimax-m3.1-flash"];
  var FAST_IDS = ["nvidia/nemotron-3.5-lightning-30b-a3b", "nvidia/nemotron-3.5-bolt-e4b", "minimaxai/minimax-m3.1-flash"];
  var HEAVY_IDS = ["nvidia/nemotron-3-ultra-550b-a55b", "mistralai/mistral-large-4-1t-a52b", "moonshotai/kimi-k3.1-pro", "minimaxai/minimax-m3.1-flash"];
  var badM = {};
  try { var bm = JSON.parse(localStorage.getItem("dt_nv_bad") || "{}"), nw = Date.now(); Object.keys(bm).forEach(function (k) { if (nw - bm[k] < 864e5) badM[k] = 1; }); } catch (e) {}
  function markBad(m) { badM[m] = 1; try { var o = JSON.parse(localStorage.getItem("dt_nv_bad") || "{}"); o[m] = Date.now(); localStorage.setItem("dt_nv_bad", JSON.stringify(o)); } catch (e) {} }
  var avail = null, availP = null;
  function race(p, ms) { return new Promise(function (res, rej) { var t = setTimeout(function () { var e = new Error("nvtimeout"); e.timeout = true; rej(e); }, ms); p.then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); }); }); }
  function loadAvail() {
    if (avail) return Promise.resolve(avail);
    try { var o = JSON.parse(localStorage.getItem("dt_nv_models") || "null"); if (o && Date.now() - o.t < 864e5 && o.ids && o.ids.length) { avail = o.ids; return Promise.resolve(avail); } } catch (e) {}
    if (availP) return availP;
    var c = cfg(); if (!c.key) return Promise.resolve(null);
    var http = cap(), url = "https://integrate.api.nvidia.com/v1/models", hd = { "Accept": "application/json", "Authorization": "Bearer " + c.key };
    var sh0 = shellHttp();
    availP = race(sh0 ? sh0("GET", url, hd, null, 9000).then(function (r) { return r.status >= 200 && r.status < 300 ? r.data : null; }) : http ? http.request({ url: url, method: "GET", headers: hd, connectTimeout: 8000, readTimeout: 12000 }).then(function (r) { return r.status >= 200 && r.status < 300 ? (typeof r.data === "string" ? JSON.parse(r.data) : r.data) : null; })
      : OF(url, { method: "GET", headers: hd }).then(function (r) { return r.ok ? r.json() : null; }), 9000).then(function (d) {
      var ids = d && d.data ? d.data.map(function (m) { return m.id; }).filter(Boolean) : [];
      if (ids.length) { avail = ids; try { localStorage.setItem("dt_nv_models", JSON.stringify({ t: Date.now(), ids: ids })); } catch (e) {} }
      return avail;
    }).catch(function () { return null; }).then(function (v) { availP = null; return v; });
    return availP;
  }
  var GEN = /(instruct|chat|flash|nemotron|qwen|llama|deepseek|mistral|gemma|glm|kimi)/i, NOT = /(embed|rerank|vision|vlm|guard|safety|reward|parse|clip|ocr|asr|tts|image|diffusion|retriev|-vl|bge)/i;
  function nrm(x) { return String(x).toLowerCase().replace(/[._]/g, "-"); }
  function pick(pref, ids, full) {
    if (!ids) return full;
    var out = [];
    pref.forEach(function (k) { var n = nrm(k); for (var i = 0; i < ids.length; i++) if (nrm(ids[i]).indexOf(n) >= 0 && out.indexOf(ids[i]) < 0) { out.push(ids[i]); break; } });
    if (out.length < 3) ids.filter(function (m) { return GEN.test(m) && !NOT.test(m) && out.indexOf(m) < 0; }).slice(0, 3 - out.length).forEach(function (m) { out.push(m); });
    return out;
  }

  function nvlog(o) { try { var a = JSON.parse(localStorage.getItem("dt_nv_log") || "[]"); a.push(o); localStorage.setItem("dt_nv_log", JSON.stringify(a.slice(-8))); } catch (e) {} }
  function stat(k) { try { var o = JSON.parse(localStorage.getItem("dt_ai_stats") || "{}"); o[k] = (o[k] || 0) + 1; localStorage.setItem("dt_ai_stats", JSON.stringify(o)); } catch (e) {} }
  function shellHttp() { try { var w = window; for (var i = 0; i < 3; i++) { if (w.dtNvHttp) return w.dtNvHttp; if (w.parent === w) break; w = w.parent; } } catch (e) {} return null; }
  function cap() { try { var c = window.Capacitor || (window.parent && window.parent.Capacitor) || (window.top && window.top.Capacitor); return c && c.isNativePlatform && c.isNativePlatform() && c.Plugins && c.Plugins.CapacitorHttp ? c.Plugins.CapacitorHttp : null; } catch (e) { return null; } }
  function toMessages(b) {
    if (b.generationConfig && b.generationConfig.responseModalities) return null; /* ses isteği metin modeline gitmez */
    var m = [], si = b.systemInstruction || b.system_instruction;
    if (si && si.parts) { var s = si.parts.map(function (p) { return p.text || ""; }).join("\n"); if (s) m.push({ role: "system", content: s }); }
    var cs = b.contents || [];
    for (var i = 0; i < cs.length; i++) {
      var ps = cs[i].parts || [];
      for (var j = 0; j < ps.length; j++) if (typeof ps[j].text !== "string") return null;
      m.push({ role: cs[i].role === "model" ? "assistant" : "user", content: ps.map(function (p) { return p.text; }).join("\n") });
    }
    return m.length ? m : null;
  }
  async function nvOne(messages, opt) {
    var t0 = Date.now(), via = cap() ? "native" : "fetch";
    try { var r = await nvOne0(messages, opt); nvlog({ m: String(opt.model || "").split("/").pop(), s: Math.round((Date.now() - t0) / 100) / 10, v: via, ok: 1, n: messages.length ? String(messages[messages.length - 1].content).length : 0 }); return r; }
    catch (e) { nvlog({ m: String(opt.model || "").split("/").pop(), s: Math.round((Date.now() - t0) / 100) / 10, v: via, ok: 0, e: String((e && (e.status || e.message || e.name)) || "hata").slice(0, 40) }); throw e; }
  }
  async function nvOne0(messages, opt) {
    var c = cfg(); if (!c.key) throw new Error("nokey");
    var body = { model: opt.model || c.model, messages: messages, stream: false };
    if (/nemotron/i.test(body.model)) body.chat_template_kwargs = { enable_thinking: false };
    if (typeof opt.temperature === "number") body.temperature = Math.min(1.5, Math.max(0, opt.temperature));
    if (opt.maxTokens) body.max_tokens = Math.min(8192, opt.maxTokens);
    var url = "https://integrate.api.nvidia.com/v1/chat/completions", hd = { "Content-Type": "application/json", "Accept": "application/json", "Authorization": "Bearer " + c.key };
    var http = cap(), status, data;
    if (stopped(opt.signal)) throw stopErr();
    var ctl = new AbortController(), onStop = function () { if (stopped(opt.signal)) ctl.abort(); }, to = setTimeout(function () { ctl.abort(); }, opt.timeout || 12000);
    if (opt.signal) opt.signal.addEventListener("abort", onStop, { once: true });
    try {
      var sh = shellHttp();
      if (sh) { var r0 = await race(sh("POST", url, hd, body, (opt.timeout || 12000)), (opt.timeout || 12000) + 1500); status = r0.status; data = r0.data; }
      else if (http) { var r = await race(http.request({ url: url, method: "POST", headers: hd, data: body, readTimeout: opt.timeout || 12000, connectTimeout: 8000 }), (opt.timeout || 12000) + 1500); status = r.status; data = typeof r.data === "string" ? JSON.parse(r.data) : r.data; }
      else { var f = await race(OF(url, { method: "POST", headers: hd, body: JSON.stringify(body), signal: ctl.signal }), (opt.timeout || 12000) + 1500); status = f.status; data = await f.json().catch(function () { return null; }); }
    } finally { clearTimeout(to); if (opt.signal) opt.signal.removeEventListener("abort", onStop); }
    if (status < 200 || status >= 300 || !data) { var e = new Error("nv" + status); e.status = status; throw e; }
    var mg = ((data.choices || [])[0] || {}).message || {}, t = mg.content;
    if (typeof t !== "string") throw new Error("nvempty");
    t = t.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
    if (!t) throw new Error("nvempty");
    return t;
  }
  var lastFail = { k: "", t: 0, e: null };
  /* Önlem: komut Türkçe çıktı istiyorsa NVIDIA modeline dil kuralını sonda tekrar hatırlat (Almanca komutta kuralı kaçırabiliyor) */
  var LANG_NOTE = "\n\nSPRACHREGEL (nochmals, verbindlich): Alle Felder, für die oben Türkisch verlangt wird (Erklärungen, Hinweise, Bedeutungen, \"why\", \"instruction\", Fachbegriffe usw.), schreibst du ausschließlich auf TÜRKISCH (Türkçe), nicht auf Deutsch. Nur Texte, die oben ausdrücklich Deutsch sein sollen (Übungssätze, Beispieltexte, Lückentexte), bleiben Deutsch. Gib nur das geforderte Format zurück.";
  /* Önlem: komut kelime/soru/madde sayısı istiyorsa NVIDIA modeline sayı kuralını sonda tekrar hatırlat (uzunluğu kaçırabiliyor) */
  var LEN_NOTE = "\n\nLÄNGENREGEL (nochmals, verbindlich): Halte alle oben genannten Mengenvorgaben genau ein (Wortzahl, Anzahl der Fragen, Aufgaben, Items, Absätze). Weder deutlich kürzer noch deutlich länger schreiben; fehlt etwas, ergänze es, bevor du antwortest. Gib nur das geforderte Format zurück.";
  var LEN_RX = /\b\d{1,4}\s*(?:[-–]\s*\d{1,4}\s*)?(?:Wörtern|Wörter|Worten|Worte|Wort|words?|kelime|Fragen|Frage|Aufgaben|Aufgabe|Items|Absätzen|Absätze|Absatz|Sätzen|Sätze|Satz|soru|madde|paragraf|cümle)\b/i;
  function withLen(messages) {
    try {
      var all = messages.map(function (m) { return String(m.content || ""); }).join("\n");
      if (!LEN_RX.test(all) || all.indexOf("LÄNGENREGEL (nochmals") >= 0) return messages;
      var out = messages.map(function (m) { return { role: m.role, content: m.content }; });
      /* Bu üretimin kendi sayı/uzunluk satırlarını komuttan çıkar ve aynen tekrarla (her bölümün sınırı kendi komutundan gelir) */
      var picked = [], seen = {}, src = all.split(/\n+/);
      for (var k = 0; k < src.length && picked.length < 8; k++) {
        var ln = src[k].trim();
        if (ln.length < 6 || ln.length > 600) continue;
        if (!(LEN_RX.test(ln) || /\b(genau|exakt|mindestens|höchstens|maximal|zwischen|ca\.|etwa|toplam|en az|en fazla)\b/i.test(ln))) continue;
        ln = ln.slice(0, 240); if (seen[ln]) continue; seen[ln] = 1; picked.push("- " + ln);
      }
      var extra = picked.length ? "\n\nDie genauen Mengenvorgaben dieses Auftrags, nochmals:\n" + picked.join("\n") : "";
      for (var i = out.length - 1; i >= 0; i--) if (out[i].role === "user") { out[i].content = String(out[i].content) + LEN_NOTE + extra; break; }
      return out;
    } catch (e) { return messages; }
  }
  function withLang(messages) {
    try {
      var all = messages.map(function (m) { return String(m.content || ""); }).join("\n");
      if (!/(auf\s+T(Ü|ü|U|u)RKISCH|ins\s+T(ü|u)rkische|Türkçe\s*\(T|T(Ü|ü)RKISCH\s*\(T|Muttersprache des Lernenden:\s*T)/i.test(all) || all.indexOf("SPRACHREGEL (nochmals") >= 0) return messages;
      var out = messages.map(function (m) { return { role: m.role, content: m.content }; });
      for (var i = out.length - 1; i >= 0; i--) if (out[i].role === "user") { out[i].content = String(out[i].content) + LANG_NOTE; break; }
      return out;
    } catch (e) { return messages; }
  }
  async function nvChat(messages, opt) {
    var key0 = String((messages[messages.length - 1] || {}).content || "").slice(0, 200);
    if (lastFail.k === key0 && Date.now() - lastFail.t < 20000) throw lastFail.e;
    try { return await untilStop(nvChat0(withLen(withLang(messages)), opt), opt.signal); } catch (e) { if (stopped(opt.signal)) throw stopErr(); lastFail = { k: key0, t: Date.now(), e: e }; throw e; }
  }
  async function nvChat0(messages, opt) {
    var c = cfg(), last, list;
    if (opt.model) list = [opt.model]; else if (c.model) list = [c.model]; else { var ids = await loadAvail(); list = opt.heavy ? pick(HEAVY, ids, HEAVY_IDS) : pick(FAST, ids, FAST_IDS); }
    var t0 = Date.now(), tries = 0, maxTries = opt.heavy ? 2 : 2, dl = opt.heavy ? 1200000 : 22000;
    for (var i = 0; i < list.length && tries < maxTries && Date.now() - t0 < dl; i++) {
      if (stopped(opt.signal)) throw stopErr();
      if (badM[list[i]]) continue;
      tries++;
      try { var t = await nvOne(messages, Object.assign({}, opt, { model: list[i] })); stat("nv"); try { localStorage.setItem("dt_nv_last", JSON.stringify({ m: list[i], s: Math.round((Date.now() - t0) / 100) / 10, ok: 1 })); } catch (e2) {} return t; }
      catch (e) { if (stopped(opt.signal)) throw stopErr(); last = e; try { localStorage.setItem("dt_nv_last", JSON.stringify({ m: list[i], s: Math.round((Date.now() - t0) / 100) / 10, ok: 0, e: String(e && (e.status || e.message)) })); } catch (e3) {}
        if (e && (e.status === 404 || e.status === 400 || e.status === 410 || e.status === 422)) { markBad(list[i]); continue; }
        if (e && (e.timeout || e.name === "AbortError")) { badM[list[i]] = Date.now(); continue; }
        throw e; }
    }
    throw last || new Error("nvnone");
  }
  window.dtNvChat = nvChat;
  var hf = [];
  function heavy(input, init) {
    var now = Date.now(); hf = hf.filter(function (t) { return now - t < 60000; });
    var b; try { b = JSON.parse(init.body); } catch (e) { return OF(input, init); }
    var msgs = (!b.tools && !b.toolConfig) ? toMessages(b) : null;
    var bad = function () { hf.push(Date.now()); };
    var back = function (orig) {
      if (!msgs || hf.length < 2) return orig();
      var gc = b.generationConfig || {}, m2 = msgs.slice();
      if (/json/i.test(gc.responseMimeType || "")) m2.unshift({ role: "system", content: "Antworte ausschließlich mit gültigem JSON ohne Markdown und ohne Zusatztext." });
      return nvChat(m2, { temperature: gc.temperature, maxTokens: gc.maxOutputTokens, timeout: 600000, heavy: true, signal: init.signal }).then(function (t) {
        return new Response(JSON.stringify({ candidates: [{ content: { role: "model", parts: [{ text: t }] }, finishReason: "STOP", index: 0 }], usageMetadata: {}, modelVersion: "nvidia" }), { status: 200, headers: { "Content-Type": "application/json" } });
      }).catch(function (e) { if (e && e.stopped) throw e; return orig(); });
    };
    var go = function () { return OF(input, init).then(function (r) { if (r && (r.status === 429 || r.status >= 500)) bad(); else stat("gm"); return r; }, function (e) { if (!stopped(init.signal)) bad(); throw e; }); };
    return back(go);
  }
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : ((input && input.url) || "");
    var mm = url.indexOf("generativelanguage.googleapis.com") >= 0 ? /\/models\/([^\/:?]+):generateContent/i.exec(url) : null;
    var c = mm ? cfg() : null;
    /* Yalnızca NVIDIA test modu: tüm metin istekleri NVIDIA'ya, Gemini'ye hiç gitmez */
    if (mm && c.key && lsGet("dt_nv_only") === "1" && init && typeof init.body === "string") {
      var ob; try { ob = JSON.parse(init.body); } catch (e) { ob = null; }
      var om = ob && !ob.tools && !ob.toolConfig ? toMessages(ob) : null;
      if (om) {
        var og = ob.generationConfig || {};
        if (/json/i.test(og.responseMimeType || "")) om.unshift({ role: "system", content: "Antworte ausschließlich mit gültigem JSON ohne Markdown und ohne Zusatztext." });
        return nvChat(om, { temperature: og.temperature, maxTokens: og.maxOutputTokens, heavy: true, timeout: 600000, signal: init.signal }).then(function (t) {
          return new Response(JSON.stringify({ candidates: [{ content: { role: "model", parts: [{ text: t }] }, finishReason: "STOP", index: 0 }], usageMetadata: {}, modelVersion: "nvidia" }), { status: 200, headers: { "Content-Type": "application/json" } });
        }).catch(function (e) {
          if (e && e.stopped) throw e;
          return new Response(JSON.stringify({ error: { code: 503, message: "NVIDIA: " + String((e && (e.status || e.message)) || "hata"), status: "UNAVAILABLE" } }), { status: 503, headers: { "Content-Type": "application/json" } });
        });
      }
    }
    /* Doğruluk önce: tüm metin istekleri önce Gemini, NVIDIA yalnızca yedek */
    if (mm && c.on && init && typeof init.body === "string") return heavy(input, init);
    return OF(input, init);
  };
})();
