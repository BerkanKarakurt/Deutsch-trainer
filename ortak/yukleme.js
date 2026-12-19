/* Yükleme çubuğu ve sınav kutusu. cfg = { t(tr,de,en), e(metin), zero, clamp } */
window.DTC = window.DTC || {};
DTC.yukleme = function (dtlCfg) {
  /* ortak yükleme kartı: dtLoadShow(id,{text,step,total,action}) -> HTML, dtLoadHide(id) */
  const dtLoadSt = {};
  let dtLoadIv = 0;
  function dtLoadSec(t0) { const n = Math.max(0, Math.floor((Date.now() - t0) / 1000)); return dtlCfg.t(`${n} sn`, `${n} s`, `${n} s`); }
  function dtLoadShow(id, o) {
    o = o || {};
    const st = dtLoadSt[id] || (dtLoadSt[id] = { t0: Date.now() });
    st.o = o;
    if (!dtLoadIv) dtLoadIv = setInterval(() => {
      const ids = Object.keys(dtLoadSt);
      if (!ids.length) { clearInterval(dtLoadIv); dtLoadIv = 0; return; }
      ids.forEach(k => document.querySelectorAll('.dt-load[data-dtl="' + k + '"] .dtl-el').forEach(el => { el.textContent = dtLoadSec(dtLoadSt[k].t0); }));
    }, 1000);
    const tot = Number(o.total) || 0;
    let step = Number(o.step) || 0;
    if (dtlCfg.zero) step = Math.max(0, step);
    if (dtlCfg.clamp) step = Math.min(tot, step);
    const det = dtlCfg.zero ? tot > 0 : tot > 0 && step > 0;
    return `<div class="dt-load${det ? "" : " ind"}" data-dtl="${dtlCfg.e(id)}" role="status" aria-live="polite"><div class="dt-spin"></div><div class="dtl-main"><div class="dtl-top"><div class="dtl-txt">${dtlCfg.e(o.text || "")}</div><div class="dtl-el">${dtlCfg.e(dtLoadSec(st.t0))}</div></div><div class="dtl-bar"><div class="dtl-fill"${det ? ` style="width:${Math.min(100, Math.round(step / tot * 100))}%"` : ""}></div></div>${tot > 0 ? `<div class="dtl-cnt">${step} / ${tot}</div>` : ""}</div>${o.action || ""}</div>`;
  }
  function dtLoadHide(id) {
    delete dtLoadSt[id];
    document.querySelectorAll('.dt-load[data-dtl="' + id + '"]').forEach(el => el.remove());
    if (!Object.keys(dtLoadSt).length && dtLoadIv) { clearInterval(dtLoadIv); dtLoadIv = 0; }
  }
  /* Durdur-Knopf: gemeinsamer Text, Klasse und Attribute je Modul */
  function dtlStopHtml(cls, attrs) { return `<button type="button" class="${cls} dtl-act"${attrs ? " " + attrs : ""}>${dtlCfg.t("Durdur", "Stopp", "Stop")}</button>`; }
  return { dtLoadShow, dtLoadHide, dtlStopHtml };
};
DTC.kutu = function (dtlCfg) {
  /* ortak sinav kutusu: dtBoxHtml({id,title,pts,info,bar,tabs:[{label,attrs,on,dis,done}],body}) -> HTML (info/bar/body/attrs hazir HTML) */
  function dtBoxHtml(o) {
    const e = (s) => dtlCfg.e(s);
    const tabs = (o.tabs || []).map((t) => `<button type="button" role="tab" class="dtbox-tab${t.on ? " act" : ""}${t.done ? " done" : ""}" aria-selected="${t.on ? "true" : "false"}"${t.dis ? " disabled" : ""} ${t.attrs || ""}>${e(t.label)}</button>`).join("");
    return `<section class="dtbox"${o.id ? ` id="${e(o.id)}"` : ""}><div class="dtbox-head"><div class="dtbox-ttl"><b>${e(o.title)}</b>${o.pts ? `<span class="dtbox-pts">${e(o.pts)}</span>` : ""}</div>${o.info ? `<div class="dtbox-info">${o.info}</div>` : ""}${o.bar ? `<div class="dtbox-bar">${o.bar}</div>` : ""}</div>${tabs ? `<div class="dtbox-tabs" role="tablist">${tabs}</div>` : ""}<div class="dtbox-body">${o.body}</div></section>`;
  }
  return { dtBoxHtml };
};
