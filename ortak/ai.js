window.DTC = window.DTC || {};
/* Ortak Gemini çağrısı (tek kaynak): görev tablosu, model zinciri, bekleme (cooldown), zaman aşımı, iptal.
   Modül adaptörü (blokun hemen üstünde): const dtAiCfg = { key(), status(ev), quota(e), jsonMime, requireText, abortMsg, noKeyMsg }.
   NVIDIA yönlendirmesi nv.js içindeki fetch sarmalayıcıdadır; burada yalnızca Gemini adresine normal fetch yapılır. */
DTC.ai = function (cfg) {
  /* Doğruluk önce: kısa işler de güçlü modelle başlar, küçük modeller yedektir */
  const HEAVY = ["gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
  const LITE = HEAVY.slice();
  const TTS = ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts", "gemini-3.1-flash-tts-preview"];
  /* görev adı -> { label, models, timeoutMs, rounds, budgetMs (0 = sınırsız toplam süre) } */
  const TASKS = {
    lite: { label: "Lite", models: LITE, timeoutMs: 40000, rounds: 2, budgetMs: 120000 },
    flash: { label: "Flash", models: HEAVY, timeoutMs: 900000, rounds: 2, budgetMs: 60000 },
    exam: { label: "Sınav", models: HEAVY, timeoutMs: 900000, rounds: 1, budgetMs: 0 },
    write: { label: "Yazma", models: HEAVY, timeoutMs: 900000, rounds: 2, budgetMs: 0 },
    tts: { label: "Ses", models: TTS, timeoutMs: 28000, rounds: 1, budgetMs: 0 },
    /* Hören: toplam süre sınırı yok; sınav zinciri tek tur, diğerleri iki tur */
    hxlite: { label: "Hören Lite", models: LITE, timeoutMs: 900000, rounds: 2, budgetMs: 0 },
    hxexam: { label: "Hören Sınav", models: HEAVY, timeoutMs: 900000, rounds: 1, budgetMs: 0 },
    dialog: { label: "Diyalog", models: HEAVY, timeoutMs: 900000, rounds: 2, budgetMs: 0 },
    pron: { label: "Telaffuz", models: HEAVY, timeoutMs: 60000, rounds: 2, budgetMs: 0 }
  };
  const COOL_KEY = "portal_model_cooldown_v1";
  const inflight = new Set();

  function coolMap() { try { return JSON.parse(localStorage.getItem(COOL_KEY) || "{}") || {}; } catch (e) { return {}; } }
  function order(models) {
    const m = coolMap(), now = Date.now();
    const ok = models.filter((x) => !(m[x] && m[x] > now));
    return ok.length ? ok : models;
  }
  function coolDown(model, status, detail) {
    try {
      let ms = 0;
      if (status === 429) ms = /per ?day|daily|günlük/i.test(detail || "") ? 3 * 3600e3 : 60e3;
      else if (status === 503 || status === 500 || status === 502 || status === 504) ms = 90e3;
      else if (status === 408) ms = 60e3;
      else if (status === 403 || status === 404) ms = (status === 404 && /no longer available|not found/i.test(detail || "")) ? 24 * 3600e3 : 6 * 3600e3;
      if (!ms) return;
      const m = coolMap(); m[model] = Date.now() + ms;
      localStorage.setItem(COOL_KEY, JSON.stringify(m));
    } catch (e) { try { cfg.quota && cfg.quota(e); } catch (e2) {} }
  }
  function status(ev) { try { cfg.status && cfg.status(ev); } catch (e) {} }
  function abortErr() { const e = new Error(cfg.abortMsg || "abort"); e.name = "AbortError"; e.aborted = true; return e; }

  async function one(model, parts, gen, timeoutMs, sig, key, quiet, noCool) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const audio = !!(gen && gen.responseModalities); /* ses isteğinde JSON/metin beklenmez */
    const body = { contents: [{ role: "user", parts }], generationConfig: Object.assign(cfg.jsonMime && !audio ? { responseMimeType: "application/json" } : {}, gen) };
    const ctl = new AbortController();
    let timedOut = false;
    if (sig.aborted) throw abortErr();
    sig.addEventListener("abort", () => ctl.abort(), { once: true });
    const timer = setTimeout(() => { timedOut = true; ctl.abort(new DOMException("timeout", "TimeoutError")); }, timeoutMs);
    const t0 = performance.now();
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body), signal: ctl.signal });
      const ms = Math.round(performance.now() - t0);
      if (!res.ok) {
        const raw = await res.text().catch(() => "");
        let detail = raw.slice(0, 150);
        try { const p = JSON.parse(raw); if (p && p.error && p.error.message) detail = p.error.message.slice(0, 150); } catch (e) {}
        if (!quiet) status({ kind: "http", model, status: res.status });
        if (!noCool) coolDown(model, res.status, detail);
        const he = new Error(`${model} HTTP ${res.status}: ${detail}`);
        he.status = res.status; he.httpStatus = res.status; he.model = model;
        he.keyInvalid = res.status === 400 && /API_KEY_INVALID|API key not valid|API Key not found/i.test(raw);
        throw he;
      }
      const data = await res.json();
      if (cfg.requireText && !audio) {
        const text = ((data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || []).map((p) => p.text || "").join("").trim();
        if (!text) { if (!quiet) status({ kind: "empty", model }); throw new Error("Yanıt alınamadı"); }
      }
      if (!quiet) status({ kind: "ok", model, ms });
      return { data, model, httpStatus: res.status, ms };
    } catch (err) {
      if (sig.aborted) throw abortErr();
      if (timedOut) {
        if (!quiet) status({ kind: "timeout", model });
        if (!noCool) coolDown(model, 408, "");
        const te = new Error("Yanıt zamanında gelmedi"); te.timeout = true; te.model = model;
        throw te;
      }
      if (err && err.name === "TypeError" && !err.status) err.network = true;
      throw err;
    } finally { clearTimeout(timer); }
  }

  /* dtAi.call(parts, generationConfig, { task|tier, signal, models, maxModels, fatal(RegExp), timeoutMs, rounds, budgetMs, key, noCool, silent }) -> { data, model, httpStatus, ms } */
  async function call(parts, gen, o) {
    o = o || {}; gen = gen || {};
    const t = TASKS[o.task || o.tier] || TASKS.flash;
    const baseModels = (o.models || t.models).slice();
    const timeoutMs = o.timeoutMs || t.timeoutMs;
    const rounds = o.rounds || t.rounds;
    const budgetMs = o.budgetMs != null ? o.budgetMs : t.budgetMs;
    const errors = [];
    const quiet = !!o.silent, noCool = !!o.noCool;
    const mk = (msg, flags) => { const e = new Error(msg); Object.assign(e, flags || {}); e.errs = errors; return e; };
    const key = o.key || cfg.key();
    if (!key) throw mk(cfg.noKeyMsg || "Yapay zekâ anahtarı yok", { noKey: true });
    const deadline = budgetMs ? Date.now() + budgetMs : 0;
    const master = new AbortController();
    if (o.signal) { if (o.signal.aborted) master.abort(); else o.signal.addEventListener("abort", () => master.abort(), { once: true }); }
    inflight.add(master);
    try {
      for (let round = 0; round < rounds; round++) {
        if (round > 0) await new Promise((r) => setTimeout(r, 1500));
        for (const model of order(baseModels).slice(0, o.maxModels || 99)) {
          if (master.signal.aborted) throw abortErr();
          let left = timeoutMs;
          if (deadline) { left = deadline - Date.now(); if (left < 3000) throw mk("Bağlantı yavaş", { slow: true }); }
          try {
            return await one(model, parts, gen, Math.min(timeoutMs, left), master.signal, key, quiet, noCool);
          } catch (err) {
            if (err && err.aborted) throw abortErr();
            errors.push(err || new Error(model));
            if (o.fatal && o.fatal.test(String((err && err.message) || ""))) throw mk(errors.map((e) => (e && e.message) || String(e)).join(" | "), { fatal: true });
          }
        }
      }
    } finally { inflight.delete(master); }
    throw mk(errors.slice(0, 6).map((e) => (e && e.message) || String(e)).join(" | "));
  }

  /* ---- Kelime kartı: ölçüme dayalı model seçimi + gecikmeli yedek istek + kalite kontrolü ----
     Sıra doğruluğa göre sabittir; son ölçümlerde yavaş (orta süre > 9 sn) ya da sık kalitesiz çıkan model sona alınır.
     Kota için paralel istek varsayılan KAPALI (hedgeMs verilmezse yok); kart başına tek istek, yalnızca hata/kalitesiz cevapta bir sonraki model. */
  const CARD = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-4-hydrogen", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
  const ST_KEY = "dt_ai_stats_v1";
  function stGet() { try { return JSON.parse(localStorage.getItem(ST_KEY) || "{}") || {}; } catch (e) { return {}; } }
  function stRec(model, ms, bad) {
    try {
      const s = stGet(), m = s[model] || (s[model] = { ms: [], bad: [] });
      if (ms != null) { m.ms.push(ms); if (m.ms.length > 10) m.ms.shift(); }
      m.bad.push(bad ? 1 : 0); if (m.bad.length > 10) m.bad.shift();
      localStorage.setItem(ST_KEY, JSON.stringify(s));
    } catch (e) {}
  }
  const med = (a) => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
  function cardOrder() {
    const s = stGet(), good = [], weak = [];
    order(CARD).forEach((m) => {
      const e = s[m];
      const slow = e && e.ms.length >= 3 && med(e.ms) > 9000;
      const bad = e && e.bad.length >= 4 && e.bad.reduce((a, b) => a + b, 0) / e.bad.length > 0.4;
      (slow || bad ? weak : good).push(m);
    });
    return good.concat(weak);
  }
  function parseJson(text) {
    let t = String(text || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
    try { return JSON.parse(t); } catch (e) {}
    const a = t.indexOf("{"), b = t.lastIndexOf("}");
    if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e) {} }
    return null;
  }
  /* dtAi.card(prompt, { validate(obj)->obj|null, signal, key, hedgeMs, timeoutMs }) -> obj */
  function card(prompt, o) {
    o = o || {};
    const key = o.key || cfg.key();
    if (!key) { const e = new Error(cfg.noKeyMsg || "Yapay zekâ anahtarı yok"); e.noKey = true; return Promise.reject(e); }
    const validate = o.validate || ((x) => x), parts = [{ text: prompt }];
    const gen = Object.assign({ responseMimeType: "application/json" }, o.gen || {});
    const models = cardOrder(), HEDGE = o.hedgeMs || 0, TMO = o.timeoutMs || 40000;
    const master = new AbortController();
    if (o.signal) { if (o.signal.aborted) master.abort(); else o.signal.addEventListener("abort", () => master.abort(), { once: true }); }
    inflight.add(master);
    return new Promise((resolve, reject) => {
      let next = 0, active = 0, done = false;
      const errs = [], ctls = [];
      const end = () => { inflight.delete(master); ctls.forEach((c) => { try { c.abort(); } catch (e) {} }); };
      const fail = () => { if (done) return; done = true; end(); const e = new Error(errs.slice(0, 6).map((x) => (x && x.message) || String(x)).join(" | ") || "Yanıt gelmedi"); e.errs = errs; reject(e); };
      master.signal.addEventListener("abort", () => { if (done) return; done = true; end(); reject(abortErr()); });
      const launch = () => {
        if (done) return;
        if (next >= models.length) { if (active === 0) fail(); return; }
        const model = models[next++]; active++;
        const c = new AbortController(); ctls.push(c);
        if (HEDGE > 0) setTimeout(() => { if (!done && active < 2 && next < models.length) launch(); }, HEDGE);
        one(model, parts, gen, TMO, c.signal, key, true, false).then((r) => {
          const txt = ((r.data && r.data.candidates && r.data.candidates[0] && r.data.candidates[0].content && r.data.candidates[0].content.parts) || []).map((p) => p.text || "").join("");
          const v = validate(parseJson(txt));
          if (!v) { stRec(model, null, true); throw new Error(model + " kalitesiz cevap"); }
          stRec(model, r.ms, false);
          if (!done) { done = true; end(); resolve(v); }
        }).catch((e) => {
          if (!done && !(e && e.aborted)) { if (!/kalitesiz/.test((e && e.message) || "")) stRec(model, null, true); errs.push(e); }
        }).finally(() => {
          active--;
          if (done) return;
          if (next < models.length && active < 2) launch(); else if (active === 0 && next >= models.length) fail();
        });
      };
      launch();
    });
  }

  return {
    call,
    card,
    cardOrder,
    cancelAll() { inflight.forEach((c) => { try { c.abort(); } catch (e) {} }); },
    task(name) { return TASKS[name] || TASKS.flash; },
    models(name) { return (TASKS[name] || TASKS.flash).models.slice(); }
  };
};
