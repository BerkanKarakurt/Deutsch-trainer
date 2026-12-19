/* Ortak kota kapısı: Gemini isteklerini sayar; dolan / kapalı modele gereksiz istek göndermez (tüm modüllerde aynı) */
(function () {
  if (window.DTQ || !window.fetch) return;
  var KEY = "dt_quota_v2";
  var LIM = { "gemini-3.8-flash-lite-tts": [3, 10], "gemini-3.8-flash-tts": [3, 10], "gemini-3.1-flash-tts-preview": [3, 10],
    "gemini-4-hydrogen": [5, 20], "gemini-3.8-flash": [5, 20], "gemini-3.6-flash": [5, 20], "gemini-3.5-flash-lite": [15, 500], "gemini-3.1-flash-lite": [15, 500] };
  function pac(t) { return new Date(t).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" }); }
  function rd() {
    var o = null; try { o = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    var d = pac(Date.now());
    if (!o || o.day !== d) o = { day: d, n: {}, hist: {}, cool: {}, dead: (o && o.dead) || {} };
    o.n = o.n || {}; o.hist = o.hist || {}; o.cool = o.cool || {}; o.dead = o.dead || {};
    return o;
  }
  function wr(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { if (window.__dtQW) window.__dtQW(e); } }
  function wait(m) {
    var now = Date.now(), o = rd(), w = 0;
    if ((o.dead[m] || 0) > now) return o.dead[m] - now;
    var L = LIM[m];
    if (L && (o.n[m] || 0) >= L[1]) return 6 * 3600e3 + 1;
    if ((o.cool[m] || 0) > now) w = o.cool[m] - now;
    if (L) { var h = (o.hist[m] || []).filter(function (t) { return now - t < 60500; }); if (h.length >= L[0]) w = Math.max(w, h[0] + 60500 - now); }
    return w;
  }
  function used(m) { return rd().n[m] || 0; }
  function resetText() {
    var now = Date.now(), lo = now, hi = now + 26 * 3600e3, d0 = pac(now);
    for (var i = 0; i < 22; i++) { var mid = Math.floor((lo + hi) / 2); if (pac(mid) === d0) lo = mid; else hi = mid; }
    var t = new Date(hi), same = t.toDateString() === new Date().toDateString();
    return (same ? "bugün" : "yarın") + " saat " + String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0");
  }
  function reserve(m) { var o = rd(), now = Date.now(); o.n[m] = (o.n[m] || 0) + 1; o.hist[m] = (o.hist[m] || []).filter(function (t) { return now - t < 60500; }).concat([now]); wr(o); }
  function learn(m, status, text) {
    var o = rd(), now = Date.now();
    if (status === 404) { o.dead[m] = now + 24 * 3600e3; o.n[m] = Math.max(0, (o.n[m] || 1) - 1); }
    else if (status === 429) {
      if (/limit:\s*0\b/i.test(text)) o.dead[m] = now + 24 * 3600e3;
      else if (/per ?day|per_day|daily|\bRPD\b/i.test(text)) { o.cool[m] = now + 26 * 3600e3; if (LIM[m]) o.n[m] = Math.max(o.n[m] || 0, LIM[m][1]); }
      else { var r = /retry in ([\d.]+)\s*s/i.exec(text) || /"retryDelay"\s*:\s*"([\d.]+)s"/i.exec(text); var ms = r ? Math.ceil(parseFloat(r[1]) * 1000) + 1000 : 65000; o.cool[m] = now + Math.min(125000, Math.max(5000, ms)); }
    } else return;
    wr(o);
  }
  var of = window.fetch.bind(window), RE = /\/models\/([^\/:?]+):(?:stream)?generateContent/i;
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : ((input && input.url) || "");
    var mm = url.indexOf("generativelanguage.googleapis.com") >= 0 ? RE.exec(url) : null;
    if (!mm) return of(input, init);
    var model = decodeURIComponent(mm[1]), w = wait(model);
    if (w > 0) {
      var day = w > 3600e3 && !(rd().dead[model] > Date.now());
      return Promise.resolve(new Response(JSON.stringify({ error: { code: 429, status: "RESOURCE_EXHAUSTED", message: day ? "Quota exceeded for metric generate_requests_per_model_per_day (local)" : "Rate limit: per minute (local), retry in " + Math.ceil(w / 1000) + "s" } }), { status: 429, headers: { "Content-Type": "application/json" } }));
    }
    reserve(model);
    return of(input, init).then(function (res) {
      if (res.status === 429 || res.status === 404) { try { res.clone().text().then(function (t) { learn(model, res.status, t); }, function () { learn(model, res.status, ""); }); } catch (e) {} }
      return res;
    });
  };
  window.DTQ = { wait: wait, used: used, resetText: resetText, limits: LIM };
})();
