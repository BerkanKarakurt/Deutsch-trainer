/* ---- Güvenli dosya kaydetme (APK/WebView): paylaş -> indir -> kopyalama kutusu ---- */
window.__dtSaveErr = "";
function __dtPlug(C, n) {
  try { if (C && typeof C.registerPlugin === "function") return C.registerPlugin(n); } catch (e) {}
  try { if (C && C.Plugins && C.Plugins[n]) return C.Plugins[n]; } catch (e) {}
  try { const P = window.parent && window.parent !== window && window.parent.Capacitor; if (P) { if (typeof P.registerPlugin === "function") return P.registerPlugin(n); if (P.Plugins && P.Plugins[n]) return P.Plugins[n]; } } catch (e) {}
  throw new Error("Eklenti bulunamadi: " + n);
}
function __dtTO(p, ms, msg) { return new Promise((res, rej) => { const t = setTimeout(() => rej(new Error(msg || "zaman asimi")), ms); Promise.resolve(p).then((v) => { clearTimeout(t); res(v); }, (e) => { clearTimeout(t); rej(e); }); }); }
async function dtNativeSave(filename, blob) {
    /* iframe icinden: kaydi ana pencereye devret (otomatik yedek de oradan calisiyor) */
    try { const P = window.parent; if (P && P !== window && typeof P.dtNativeSave === "function") { const pr = await P.dtNativeSave(filename, blob); if (pr) { window.__dtSavedPath = P.__dtSavedPath; window.__dtSaveErr = P.__dtSaveErr; return pr; } } } catch (eP) {}
  const cands = [];
  try { if (window.Capacitor) cands.push(window.Capacitor); } catch (e) {}
  try { if (window.parent && window.parent !== window && window.parent.Capacitor) cands.push(window.parent.Capacitor); } catch (e) {}
  let C = null;
  for (const c of cands) { try { if (typeof c.isNativePlatform === "function" && c.isNativePlatform()) { C = c; break; } } catch (e) {} }
  if (!C) return null;
  const safe = String(filename || "dosya").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/Ä/g, "Ae").replace(/Ö/g, "Oe").replace(/Ü/g, "Ue").replace(/ß/g, "ss").replace(/ı/g, "i").replace(/İ/g, "I").replace(/ş/g, "s").replace(/Ş/g, "S").replace(/ğ/g, "g").replace(/Ğ/g, "G").replace(/ç/g, "c").replace(/Ç/g, "C").replace(/[^\w.\-]+/g, "_").replace(/_+/g, "_").slice(0, 80) || "dosya";
  let err = "";
  try {
    const buf = new Uint8Array(await blob.arrayBuffer());
    let bin = ""; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
    const b64 = btoa(bin);
    try { const D = __dtPlug(C, "Downloads"); const rr = await __dtTO(D.save({ name: safe, data: b64, mime: (blob && blob.type) || "application/octet-stream" }), 8000, "Indirilenler zaman asimi"); window.__dtSavedPath = "İndirilenler/" + ((rr && rr.name) || safe); return "documents"; } catch (eD) { err = "Indirilenler: " + String((eD && eD.message) || eD || ""); }
    const FS = __dtPlug(C, "Filesystem"), SH = __dtPlug(C, "Share");
    try {
      const w = await __dtTO(FS.writeFile({ path: safe, data: b64, directory: "CACHE" }), 10000, "Gecici dosya zaman asimi");
      await SH.share({ title: safe, text: safe, url: w.uri, dialogTitle: safe });
      return "native";
    } catch (e) {
      const m = String((e && e.message) || e || "");
      if (/cancel/i.test(m)) return "cancel";
      err += (err ? " | " : "") + __dtL("Paylaş", "Teilen", "Share") + ": " + m;
    }
    try {
      await FS.writeFile({ path: "DeutschTrainer/" + safe, data: b64, directory: "DOCUMENTS", recursive: true });
      window.__dtSavedPath = "Belgeler/DeutschTrainer/" + safe;
      return "documents";
    } catch (e2) { err += " | Belgeler: " + String((e2 && e2.message) || e2 || ""); }
  } catch (e3) { err += " | " + String((e3 && e3.message) || e3 || ""); }
  window.__dtSaveErr = err.slice(0, 200);
  return "error";
}
async function smartSaveFile(filename, blob) {
  { const nr = await dtNativeSave(filename, blob); if (nr && !(nr === "error" && /json|text/.test(blob.type || ""))) return nr; }
  try {
    if (navigator.canShare && typeof File !== "undefined") {
      const f = new File([blob], filename, { type: blob.type || "application/octet-stream" });
      if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: filename }); return "share"; }
    }
  } catch (e) { if (e && e.name === "AbortError") return "cancel"; }
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch {}
  if (/json|text/.test(blob.type || "")) {
    const text = await blob.text();
    const ov = document.createElement("div");
    ov.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:16px;";
    ov.innerHTML = '<div style="background:#fff;border-radius:14px;padding:14px;max-width:560px;width:100%;font-family:system-ui,sans-serif;color:#1e293b;">' +
      '<div style="font-weight:700;margin-bottom:6px;">Yedek hazır: ' + filename + '</div>' +
      '<div style="font-size:12px;color:#64748b;margin-bottom:8px;">İndirme telefonda çalışmadıysa metni kopyalayıp Notlar/Drive\'a yapıştırarak saklayabilirsin.</div>' +
      '<textarea readonly style="width:100%;height:160px;font-size:11px;border:1px solid #cbd5e1;border-radius:8px;padding:6px;"></textarea>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px;"><button data-c style="padding:8px 14px;border-radius:8px;border:0;background:#4f46e5;color:#fff;font-weight:600;">Kopyala</button><button data-x style="padding:8px 14px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;">Kapat</button></div></div>';
    document.body.appendChild(ov);
    const ta = ov.querySelector("textarea"); ta.value = text;
    ov.querySelector("[data-c]").onclick = async () => { try { await navigator.clipboard.writeText(text); } catch { ta.select(); document.execCommand("copy"); } ov.querySelector("[data-c]").textContent = "Kopyalandı ✓"; };
    ov.querySelector("[data-x]").onclick = () => ov.remove();
  }
  return "download";
}
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch {}
