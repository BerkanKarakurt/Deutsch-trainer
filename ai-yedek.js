/* ai-yedek.js — Gemini çağrılarını otomatik yedekler (Gemini modelleri + NVIDIA). Mevcut koda dokunmaz. */
(function () {
  if (window.__aiYedek) return; window.__aiYedek = 1;

  const NV_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
  const G_ALT = ['gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-2.5-flash', 'gemini-2.5-flash-lite'];
  const NV_TEXT = ['nvidia/nemotron-3.5-lightning-30b-a3b', 'deepseek-ai/deepseek-v4.1-flash', 'moonshotai/kimi-k3.1-pro', 'nvidia/nemotron-3.5-super-vl-120b-a12b'];
  const NV_VISION = ['nvidia/nemotron-3.5-super-vl-120b-a12b', 'qwen/qwen4-35b-a3b'];
  const SMALL = 3000;
  const LSK = 'dp_ai_state_v1';
  const of = window.fetch.bind(window);

  const nvKey = () => localStorage.getItem('dp_nvidia_key') || '';
  const ptDay = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
  function st() {
    let s; try { s = JSON.parse(localStorage.getItem(LSK)) || {}; } catch { s = {}; }
    if (s.day !== ptDay()) s = { day: ptDay(), dead: {}, cool: s.cool || {} };
    return s;
  }
  const put = s => { try { localStorage.setItem(LSK, JSON.stringify(s)); } catch {} };
  const blocked = id => { const s = st(), p = id.split(':')[0] + ':*'; return !!s.dead[id] || (s.cool[id] || 0) > Date.now() || (s.cool[p] || 0) > Date.now(); };
  function punish(id, status, body) {
    const s = st(), p = id.split(':')[0] + ':*';
    if (status === 429 && /PerDay|per day|daily/i.test(body)) s.dead[id] = 1;
    else if (status === 429) s.cool[id] = Date.now() + ((+((body.match(/"retryDelay":\s*"(\d+)/) || [])[1]) || 60) * 1000);
    else if (status === 404) s.cool[id] = Date.now() + 864e5;
    else if (status === 401 || status === 403 || (status === 400 && /API key/i.test(body))) s.cool[p] = Date.now() + 6e5;
    else s.cool[id] = Date.now() + 3e4;
    put(s);
  }

  function partsOf(gb) {
    const cs = Array.isArray(gb.contents) ? gb.contents : [gb.contents];
    return cs.flatMap(c => (c && c.parts) || []);
  }
  function info(gb) {
    const parts = partsOf(gb);
    const media = parts.map(p => p.inline_data || p.inlineData || p.file_data || p.fileData).filter(Boolean);
    const audio = media.some(m => /audio|video|pdf/i.test(m.mime_type || m.mimeType || '')) || parts.some(p => p.file_data || p.fileData);
    const tts = /AUDIO/i.test(JSON.stringify((gb.generationConfig || {}).responseModalities || ''));
    const len = parts.reduce((n, p) => n + (p.text || '').length, 0);
    return { audio, image: !audio && media.length > 0, tts, small: !media.length && len < SMALL };
  }
  function toNv(gb, model) {
    const gc = gb.generationConfig || {}, msgs = [];
    let sys = ((gb.systemInstruction || {}).parts || []).map(p => p.text || '').join('\n');
    if (gc.responseMimeType === 'application/json') sys += '\nAntworte AUSSCHLIESSLICH mit gültigem JSON, ohne Markdown.';
    if (sys.trim()) msgs.push({ role: 'system', content: sys.trim() });
    for (const c of (Array.isArray(gb.contents) ? gb.contents : [gb.contents])) {
      if (!c) continue;
      const ps = c.parts || [], text = ps.map(p => p.text || '').join('\n');
      const imgs = ps.map(p => p.inline_data || p.inlineData).filter(Boolean);
      msgs.push({ role: c.role === 'model' ? 'assistant' : 'user',
        content: imgs.length ? [{ type: 'text', text }, ...imgs.map(d => ({ type: 'image_url', image_url: { url: `data:${d.mime_type || d.mimeType};base64,${d.data}` } }))] : text });
    }
    return { model, messages: msgs, temperature: gc.temperature ?? 0.7, max_tokens: Math.min(gc.maxOutputTokens || 4096, 8192), stream: false };
  }
  async function nvPost(body, signal) {
    const headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + nvKey(), Accept: 'application/json' };
    const C = window.Capacitor, H = C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.CapacitorHttp;
    if (H) {
      const r = await H.request({ url: NV_URL, method: 'POST', headers, data: body, connectTimeout: 15000, readTimeout: 120000 });
      const text = typeof r.data === 'string' ? r.data : JSON.stringify(r.data);
      let data = {}; try { data = typeof r.data === 'string' ? JSON.parse(r.data) : r.data; } catch {}
      return { status: r.status, data, text };
    }
    const r = await of(NV_URL, { method: 'POST', headers, body: JSON.stringify(body), signal });
    const text = await r.text(); let data = {}; try { data = JSON.parse(text); } catch {}
    return { status: r.status, data, text };
  }

  window.fetch = async function (input, init) {
    init = init || {};
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    const m = url.match(/^(https:\/\/generativelanguage\.googleapis\.com\/v1(?:beta)?\/models\/)([^:\/?]+):generateContent(.*)$/);
    if (!m || String(init.method || 'GET').toUpperCase() !== 'POST' || typeof init.body !== 'string') return of(input, init);
    let gb; try { gb = JSON.parse(init.body); } catch { return of(input, init); }
    const k = info(gb);
    if (k.tts) return of(input, init);

    const orig = m[2];
    const gList = [orig, ...G_ALT.filter(x => x !== orig)].map(id => ({ t: 'g', id }));
    const nList = (nvKey() && !k.audio) ? (k.image ? NV_VISION : NV_TEXT).map(id => ({ t: 'nv', id })) : [];
    const mode = localStorage.getItem('dp_ai_mode') || 'auto';
    const chain = (mode === 'auto' && k.small && nList.length) ? [nList[0], ...gList, ...nList.slice(1)] : [...gList, ...nList];

    let last = null;
    for (let round = 0; round < 2; round++) {
      for (const c of chain) {
        const id = c.t + ':' + c.id;
        if (blocked(id)) continue;
        const ctl = new AbortController();
        const tm = setTimeout(() => ctl.abort(), k.audio ? 180000 : 60000);
        if (init.signal && init.signal.addEventListener) init.signal.addEventListener('abort', () => ctl.abort());
        try {
          if (c.t === 'g') {
            const r = await of(m[1] + c.id + ':generateContent' + m[3], { ...init, signal: ctl.signal });
            if (r.ok) { if (c.id !== orig) console.log('[AI yedek] Gemini →', c.id); return r; }
            const body = await r.clone().text().catch(() => '');
            last = r; punish(id, r.status, body);
            if (r.status === 400 && !/API key/i.test(body)) return r;
          } else {
            const r = await nvPost(toNv(gb, c.id), ctl.signal);
            if (r.status >= 200 && r.status < 300) {
              let text = ((((r.data || {}).choices || [])[0] || {}).message || {}).content || '';
              text = text.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
              if ((gb.generationConfig || {}).responseMimeType === 'application/json') text = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
              if (text) {
                console.log('[AI yedek] NVIDIA →', c.id);
                return new Response(JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text }] }, finishReason: 'STOP', index: 0 }] }),
                  { status: 200, headers: { 'Content-Type': 'application/json' } });
              }
              punish(id, 500, '');
            } else punish(id, r.status, r.text || '');
          }
        } catch (e) {
          if (init.signal && init.signal.aborted) throw e;
          punish(id, (e && e.status) || 0, '');
        } finally { clearTimeout(tm); }
      }
      const soon = Object.values(st().cool).filter(t => t > Date.now() && t - Date.now() < 20000);
      if (!soon.length) break;
      await new Promise(r => setTimeout(r, Math.min(...soon) - Date.now() + 300));
    }
    return last || of(input, init);
  };

  if (window.top === window && !nvKey() && !localStorage.getItem('dp_nvidia_asked')) {
    localStorage.setItem('dp_nvidia_asked', '1');
    setTimeout(() => {
      const v = prompt('NVIDIA API anahtarınız (nvapi-...). Boş bırakırsanız sadece Gemini yedekleri kullanılır:');
      if (v && v.trim().startsWith('nvapi-')) localStorage.setItem('dp_nvidia_key', v.trim());
    }, 1500);
  }
})();
