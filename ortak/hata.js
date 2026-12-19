/* Yapay zekâ hatasını kullanıcıya anlaşılır tek cümleyle anlatır (TR/DE/EN). o.anahtarVar: false ise anahtar eksik; o.iptal: iptal edilince dönecek metin */
window.DTC = window.DTC || {};
DTC.hataMetni = function (err, o) {
  o = o || {};
  const L = window.__dtL;
  try { console.warn("[AI]", err, err && err.errs); } catch (e) {}
  if (err && err.app) return String(err.message);
  const list = [err || {}].concat((err && Array.isArray(err.errs)) ? err.errs : []).filter(Boolean);
  const txt = list.map((e) => String((e && e.message) || (typeof e === "string" ? e : ""))).join(" | ");
  const codes = list.map((e) => Number(e.httpStatus || e.status) || 0).concat((txt.match(/HTTP (\d{3})/g) || []).map((x) => Number(x.slice(5)))).filter(Boolean);
  const has = (...c) => codes.some((x) => c.includes(x));
  if ((err && (err.aborted || err.name === "AbortError")) || /İptal edildi/.test(txt)) return o.iptal != null ? o.iptal : L("İptal edildi.", "Abgebrochen.", "Cancelled.");
  if (typeof navigator !== "undefined" && navigator.onLine === false) return L("İnternet yok. Bağlantını kontrol edip tekrar dene.", "Kein Internet. Prüfe die Verbindung und versuche es erneut.", "No internet. Check your connection and try again.");
  if ((err && err.noKey) || o.anahtarVar === false) return L("Önce yapay zekâ anahtarını gir.", "Gib zuerst den KI-Schlüssel ein.", "Enter your AI key first.");
  if (list.some((e) => e.keyInvalid) || has(401) || /API_KEY_INVALID|API key not valid|API key.*(invalid|expired)/i.test(txt) || (codes.length && codes.every((c) => c === 403))) return L("Yapay zekâ anahtarı geçersiz görünüyor. Menüden kontrol et.", "Der KI-Schlüssel scheint ungültig zu sein. Prüfe ihn im Menü.", "The AI key looks invalid. Check it in the menu.");
  if (has(429) || /quota|rate.?limit|RESOURCE_EXHAUSTED/i.test(txt)) return L("Kullanım sınırı doldu, biraz sonra dene.", "Das Nutzungslimit ist erreicht. Versuche es später erneut.", "Usage limit reached. Try again in a little while.");
  if (has(500, 502, 503, 504) || /overload|high demand|unavailable/i.test(txt)) return L("Yapay zekâ şu an yoğun, tekrar dene.", "Die KI ist gerade ausgelastet. Bitte erneut versuchen.", "The AI is busy right now. Please try again.");
  if ((err && err.slow) || list.some((e) => e.timeout) || /zamanında|zaman aşımı|timeout/i.test(txt)) return L("Yanıt çok geç geldi, tekrar dene.", "Die Antwort kam zu spät. Bitte erneut versuchen.", "The reply took too long. Please try again.");
  if (list.some((e) => e.network) || /failed to fetch|networkerror|load failed/i.test(txt)) return L("İnternet yok. Bağlantını kontrol edip tekrar dene.", "Kein Internet. Prüfe die Verbindung und versuche es erneut.", "No internet. Check your connection and try again.");
  return L("Sonuç alınamadı, tekrar dene.", "Kein Ergebnis erhalten. Bitte erneut versuchen.", "No result received. Please try again.");
};
