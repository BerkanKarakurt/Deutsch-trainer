/* Seslendirme. cfg = { ai: dtAi, kisaCihazda: 4 kelimeye kadar cihaz sesi, cihazSesi: false ise yalnızca Gemini } */
window.DTC = window.DTC || {};
DTC.ses = function (cfg) {
  /* ===== v37: Gemini TTS çekirdeği (zaman aşımı, yeniden deneme, kısa kelime, parçalama, kalıcı önbellek) ===== */
  const dtAi = cfg.ai, DT_TTS_MODELS = dtAi.models("tts");
  const dtTtsMem = new Map();
  const dtTtsPending = new Map();
  function dtTtsDb() {
    return new Promise((res, rej) => {
      try {
        const r = indexedDB.open("dt_tts_cache_v1", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("a");
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
  }
  async function dtTtsIdbGet(k) {
    try {
      const db = await dtTtsDb();
      return await new Promise((res) => {
        const g = db.transaction("a", "readonly").objectStore("a").get(k);
        g.onsuccess = () => res(g.result && g.result.blob ? g.result.blob : null);
        g.onerror = () => res(null);
      });
    } catch { return null; }
  }
  async function dtTtsIdbHas(k) {
    try {
      const db = await dtTtsDb();
      return await new Promise((res) => { const g = db.transaction("a", "readonly").objectStore("a").getKey(k); g.onsuccess = () => res(g.result !== undefined); g.onerror = () => res(false); });
    } catch { return false; }
  }
  async function dtTtsIdbPin(keys, flag) {
    try {
      const db = await dtTtsDb();
      for (const k of keys) {
        await new Promise((res) => {
          const tx = db.transaction("a", "readwrite"), st = tx.objectStore("a"), g = st.get(k);
          g.onsuccess = () => { const r = g.result; if (r) { r.pin = !!flag; st.put(r, k); } };
          tx.oncomplete = () => res(); tx.onerror = () => res(); tx.onabort = () => res();
        });
      }
    } catch {}
  }
  async function dtTtsIdbPut(k, blob) {
    try {
      const db = await dtTtsDb();
      const tx = db.transaction("a", "readwrite");
      const st = tx.objectStore("a");
      st.put({ blob, t: Date.now() }, k);
      const cnt = st.count();
      cnt.onsuccess = () => {
        if (cnt.result <= 600) return;
        const all = st.getAll(), keys = st.getAllKeys();
        all.onsuccess = () => {
          keys.onsuccess = () => {
            const rows = keys.result.map((kk, i) => ({ k: kk, t: (all.result[i] || {}).t || 0, pin: !!(all.result[i] || {}).pin })).filter(r => !r.pin).sort((a, b) => a.t - b.t);
            const drop = Math.max(0, keys.result.length - 500);
            try { const tx2 = db.transaction("a", "readwrite"); rows.slice(0, drop).forEach(r => tx2.objectStore("a").delete(r.k)); } catch {}
          };
        };
      };
    } catch {}
  }
  function dtPcmToWav(bytes, rate) {
    const len = bytes.length, buf = new ArrayBuffer(44 + len), v = new DataView(buf);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, "RIFF"); v.setUint32(4, 36 + len, true); w(8, "WAVE"); w(12, "fmt ");
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    w(36, "data"); v.setUint32(40, len, true);
    new Uint8Array(buf, 44).set(bytes);
    return new Blob([buf], { type: "audio/wav" });
  }
  function dtB64ToBytes(b64) {
    const bin = atob(b64), a = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return a;
  }
  /* tek parça: { bytes(PCM), rate, mime, model } */
  let dtTtsRR = 0;
  const dtTtsLast = { status: 0 };
  const dtTtsPieces = new Map(); /* yarım kalan uzun metnin hazır parçaları: tekrar denenince yeniden üretilmez */
  /* Kota takibi ortak kapıda (DTQ): sayaç, dakika sınırı, kapalı model hafızası */
  function dtTtsWait(model) { try { return window.DTQ.wait(model); } catch (e) { return 0; } }
  function dtTtsNextFree() { let best = Infinity; for (const m of DT_TTS_MODELS) { const w = dtTtsWait(m); if (w <= 0) return 0; best = Math.min(best, w); } return best; }
  function dtTtsResetText() { try { return window.DTQ.resetText(); } catch (e) { return "yarın"; } }
  async function dtTtsFetchPiece(clean, key, onReason, voice, speechCfg, spread) {
    const errors = [];
    const attempts = clean.length < 14 ? [clean, "Sage deutlich auf Deutsch: " + clean] : [clean];
    let models = DT_TTS_MODELS.slice();
    if (spread) { const k = (dtTtsRR++) % models.length; models = models.slice(k).concat(models.slice(0, k)); }
    for (const model of models) {
      if (dtTtsWait(model) > 0) { errors.push(`${model} beklemede`); continue; }
      for (const txt of attempts) {
        if (dtTtsWait(model) > 0) { errors.push(`${model} beklemede`); break; }
        try {
          let json;
          try {
            json = (await dtAi.call([{ text: txt }], { responseModalities: ["AUDIO"], speechConfig: speechCfg || { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice || "Aoede" } } } },
              { task: "tts", models: [model], rounds: 1, timeoutMs: clean.length > 1200 ? 150000 : (clean.length > 300 ? 90000 : 28000), key, noCool: true, silent: true })).data;
          } catch (he) {
            const hx = (he && he.errs && he.errs[0]) || he;
            if (hx && hx.httpStatus) {
              dtTtsLast.status = hx.httpStatus;
              errors.push(String(hx.message || "").slice(0, 140));
              if (hx.httpStatus === 429 || hx.httpStatus === 404 || hx.httpStatus === 403 || hx.httpStatus === 400) break;
              continue;
            }
            throw he;
          }
          const part = (json?.candidates?.[0]?.content?.parts || []).find(x => x.inlineData && x.inlineData.data);
          if (!part) { errors.push(`Ses alınamadı`); continue; }
          const mime = part.inlineData.mimeType || "audio/pcm";
          const m = mime.match(/rate=(\d+)/i);
          let bytes = dtB64ToBytes(part.inlineData.data), rate = m ? parseInt(m[1], 10) : 24000, outMime = mime;
          /* Gemini 3.8 TTS tek seferlik yanıtta başlıklı WAV döndürür: başlığı ayıkla, ham PCM'e indir */
          if (bytes.length > 44 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
            const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
            rate = dv.getUint32(24, true) || rate;
            let off = 12, dataStart = 44, dataLen = bytes.length - 44;
            while (off + 8 <= bytes.length) {
              const id = String.fromCharCode(bytes[off], bytes[off + 1], bytes[off + 2], bytes[off + 3]);
              const sz = dv.getUint32(off + 4, true);
              if (id === "data") { dataStart = off + 8; dataLen = Math.min(sz, bytes.length - dataStart); break; }
              off += 8 + sz + (sz % 2);
            }
            bytes = bytes.subarray(dataStart, dataStart + dataLen);
            outMime = "audio/pcm";
          }
          dtTtsLast.status = 0;
          return { bytes, rate, mime: outMime, model };
        } catch (e) {
          if (e && (e.aborted || e.name === "AbortError")) throw e;
          errors.push(`Yanıt gelmedi`);
        }
      }
    }
    if (onReason) onReason(errors.join(" | "));
    return null;
  }
  function dtTtsSplit(text, maxLen) {
    const out = []; let cur = "";
    String(text).split(/\n+/).map(s => s.trim()).filter(Boolean).forEach(para => {
      para.split(/(?<=[.!?])\s+/).forEach(s => {
        if (cur && cur.length + s.length + 1 > maxLen) { out.push(cur); cur = ""; }
        cur += (cur ? " " : "") + s;
      });
    });
    if (cur) out.push(cur);
    return out;
  }
  /* Ana giriş: metin -> blob URL (WAV). Uzun metin parçalanır, kısa metin kalıcı önbelleğe alınır. */
  async function dtGeminiTts(text, getKey, opts) {
    opts = opts || {};
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) throw new Error("Boş metin");
    if (dtTtsMem.has(clean)) return dtTtsMem.get(clean);
    if (dtTtsPending.has(clean)) return dtTtsPending.get(clean);
    const key = getKey();
    if (!key) { const e = new Error("Yapay zekâ anahtarı yok"); e.noKey = true; throw e; }
    const persist = clean.length <= 90;
    const p = (async () => {
      if (persist) {
        const b = await dtTtsIdbGet(clean);
        if (b) { const u = URL.createObjectURL(b); dtTtsMem.set(clean, u); return u; }
      }
      const chunks = clean.length > 700 ? dtTtsSplit(clean, 650) : [clean];
      const parts = []; let rate = 24000, reason = "", mimeOther = null;
      let cumChars = 0, cumBytes = 0;
      const totalChars = Math.max(1, chunks.reduce((a, c) => a + c.length, 0));
      for (let i = 0; i < chunks.length; i++) {
        if (opts.onProgress) opts.onProgress(i + 1, chunks.length);
        let piece = dtTtsPieces.get(chunks[i]) || null, fails = 0, waited = 0;
        while (!piece) {
          piece = await dtTtsFetchPiece(chunks[i], key, (r) => { reason = r; });
          if (piece) break;
          const free = dtTtsNextFree();
          /* Uzun metinde dakika sınırı dolduysa bekleyip kaldığı yerden sürdür; günlük sınırda dur */
          if (free > 0 && free < 3600e3 && (chunks.length > 1 || opts.force) && waited < 240000) { const w = Math.min(free + 800, 70000); waited += w; await new Promise(r => setTimeout(r, w)); continue; }
          if (free > 0 || ++fails >= 2) { const e = new Error(reason || "Ses oluşturulamadı"); e.status = free > 0 ? 429 : dtTtsLast.status; throw e; }
          await new Promise(r => setTimeout(r, 1200));
        }
        dtTtsPieces.set(chunks[i], piece);
        if (!/pcm|L16/i.test(piece.mime)) { mimeOther = new Blob([piece.bytes], { type: piece.mime }); }
        rate = piece.rate; parts.push(piece.bytes);
        if (opts.marksOut) {
          cumChars += chunks[i].length;
          cumBytes += piece.bytes.length + (i < chunks.length - 1 ? Math.round(rate * 0.3) * 2 : 0);
          opts.marksOut.push({ f: cumChars / totalChars, s: cumBytes / (rate * 2) });
        }
      }
      let blob;
      if (mimeOther && parts.length === 1) blob = mimeOther;
      else {
        const gap = new Uint8Array(Math.round(rate * 0.3) * 2);
        let total = 0; parts.forEach((x, i) => { total += x.length + (i < parts.length - 1 ? gap.length : 0); });
        const all = new Uint8Array(total); let off = 0;
        parts.forEach((x, i) => { all.set(x, off); off += x.length; if (i < parts.length - 1) { all.set(gap, off); off += gap.length; } });
        blob = dtPcmToWav(all, rate);
      }
      if (persist) dtTtsIdbPut(clean, blob);
      const url = URL.createObjectURL(blob);
      dtTtsMem.set(clean, url);
      chunks.forEach(c => dtTtsPieces.delete(c));
      return url;
    })();
    dtTtsPending.set(clean, p);
    try { return await p; } finally { dtTtsPending.delete(clean); }
  }
  /* ===== /v37 TTS çekirdeği ===== */

  /* ---- Gemini-only konuşma oynatıcı (yerel/tarayıcı sesi YOK) ---- */
  let dtAudioEl = null, dtSpeakTok = 0, dtUnlocked = false;
  function dtSilentUrl() {
    const n = 800, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, "RIFF"); v.setUint32(4, 36 + n, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n, true);
    return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
  }
  function dtGetAudio() { if (!dtAudioEl) dtAudioEl = new Audio(); return dtAudioEl; }
  function dtUnlockAudio() {
    if (dtUnlocked) return;
    try {
      const a = dtGetAudio(); a.src = dtSilentUrl();
      const p = a.play();
      dtUnlocked = true;
      if (p && p.catch) p.catch(() => { dtUnlocked = false; });
    } catch { dtUnlocked = false; }
  }
  function dtStopSpeech() { dtSpeakTok++; try { if (dtAudioEl) dtAudioEl.pause(); } catch {} try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch {} }
  /* hooks: { alive(), onStart(), onEnd(ok), onError(msg) } */
  function dtDeviceSpeak(text, rate, hooks, alive) {
    try {
      const ss = window.speechSynthesis;
      if (!ss || typeof SpeechSynthesisUtterance === "undefined") { if (hooks.onError) hooks.onError(__dtL("Bu cihazda sesli okuma yok. Menüden yapay zekâ anahtarını gir.", "Dieses Gerät hat keine Sprachausgabe. Gib im Menü den KI-Schlüssel ein.", "This device has no speech output. Enter the AI key in the menu.")); if (hooks.onEnd) hooks.onEnd(false); return; }
      ss.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "de-DE"; u.rate = Math.max(0.5, Math.min(1.6, Number(rate) || 1));
      const v = (ss.getVoices() || []).find((x) => /^de(-|_)/i.test(x.lang)); if (v) u.voice = v;
      u.onstart = () => { if (hooks.onStart) hooks.onStart(); };
      u.onend = () => { if (hooks.onEnd) hooks.onEnd(true); };
      u.onerror = () => { if (hooks.onEnd) hooks.onEnd(false); };
      ss.speak(u);
    } catch (e) { if (hooks.onError) hooks.onError(__dtL("Tekrar dene.", "Bitte erneut versuchen.", "Please try again.")); if (hooks.onEnd) hooks.onEnd(false); }
  }
  async function dtSpeak(text, rate, getKey, hooks) {
    hooks = hooks || {};
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) { if (hooks.onEnd) hooks.onEnd(true); return; }
    const tok = ++dtSpeakTok;
    dtUnlockAudio(); /* kullanıcı dokunuşu anında sesi aç (WebView otomatik oynatma kuralı) */
    const alive = () => tok === dtSpeakTok && (!hooks.alive || hooks.alive());
    if (cfg.cihazSesi === false) {
      if (!getKey()) { if (hooks.onError) hooks.onError(DTC.hataMetni({ noKey: true })); if (hooks.onEnd) hooks.onEnd(false); return; }
    } else if (!getKey() || hooks.device || (cfg.kisaCihazda && clean.split(" ").length <= 4)) { dtDeviceSpeak(clean, rate, hooks, alive); return; }
    if (hooks.onStart) hooks.onStart();
    try {
      const url = await dtGeminiTts(clean, getKey);
      if (!alive()) return;
      const a = dtGetAudio();
      try { a.pause(); } catch {}
      a.onended = null; a.onerror = null;
      a.src = url;
      a.playbackRate = Math.max(0.5, Math.min(2, Number(rate) || 1));
      a.onended = () => { if (alive() && hooks.onEnd) hooks.onEnd(true); };
      a.onerror = () => { if (alive()) { if (hooks.onError) hooks.onError(__dtL("Tekrar dene.", "Bitte erneut versuchen.", "Please try again.")); if (hooks.onEnd) hooks.onEnd(false); } };
      await a.play();
    } catch (e) {
      if (alive()) {
        const izin = /NotAllowed/i.test(String((e && e.name) || "") + String((e && e.message) || e));
        if (hooks.onError && !(e && e.aborted)) hooks.onError(izin ? __dtL("Telefon sesi çalmaya izin vermedi, tekrar dokun.", "Das Telefon hat die Wiedergabe blockiert, tippe erneut.", "The phone blocked playback, tap again.") : DTC.hataMetni(e));
        if (hooks.onEnd) hooks.onEnd(false);
      }
    }
  }

  return { dtGeminiTts, dtSpeak, dtStopSpeech, dtGetAudio, dtUnlockAudio, dtPcmToWav, dtTtsFetchPiece, dtTtsIdbGet, dtTtsIdbHas, dtTtsIdbPin, dtTtsIdbPut, dtTtsLast, dtTtsNextFree, dtTtsResetText };
};
/* İlk dokunuşta ortak oynatıcıyı sessiz sesle açar (Android otomatik oynatma kuralı) */
DTC.sesKilidiAc = function (sharedAudio) {
  let sharedAudioUnlocked = false;
  function makeSilentWavUrl() {
    const n = 400, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    const w = (o, str) => { for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
    w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVE"); w(12, "fmt ");
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    w(36, "data"); v.setUint32(40, n * 2, true);
    return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
  }
  function unlockSharedAudio() {
    if (sharedAudioUnlocked) return;
    sharedAudioUnlocked = true;
    try {
      sharedAudio.src = makeSilentWavUrl();
      const p = sharedAudio.play();
      if (p && p.then) p.then(() => { try { sharedAudio.pause(); } catch {} }).catch(() => { sharedAudioUnlocked = false; });
    } catch { sharedAudioUnlocked = false; }
  }
  ["pointerdown", "touchstart", "click", "keydown"].forEach(ev => document.addEventListener(ev, unlockSharedAudio, { passive: true }));
};
