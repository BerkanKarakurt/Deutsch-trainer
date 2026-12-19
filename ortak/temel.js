/* Her sayfada en önce yüklenir: açılış perdesi, depo doldu uyarısı, dil ve tema */
window.__dtQuota = function (e) { try { if (!e || e.name === "QuotaExceededError" || e.code === 22 || e.code === 1014 || /quota/i.test(String(e.message || e))) window.parent.postMessage({ type: "dt-quota" }, "*"); } catch (x) {} };
window.__dtQW = window.__dtQuota;
window.__dtL = function (t, d, e) { try { var l = localStorage.getItem("deutsch_portal_lang"); return l === "de" ? d : l === "en" ? e : t; } catch (x) { return t; } };
(function(){function a(l){if(l==="tr"||l==="de"||l==="en")document.documentElement.lang=l}try{a(localStorage.getItem("deutsch_portal_lang")||"tr")}catch(e){}addEventListener("message",function(e){var d=e.data;if(d&&d.type==="deutsch-lang")a(d.lang)});addEventListener("storage",function(e){if(e.key==="deutsch_portal_lang")a(e.newValue)});window.__dtSetLang=a})();
(function(){function mode(){try{return localStorage.getItem("dt_theme")||"system"}catch(e){return "system"}}
function isDark(m){return m==="dark"||(m==="system"&&window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches)}
function apply(){document.documentElement.classList.toggle("dt-dark",isDark(mode()))}
apply();
window.addEventListener("message",function(e){var d=e&&e.data;if(d&&d.type==="dt-theme"&&(e.source===window.parent||window.parent===window))apply()});
if(window.matchMedia){try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",apply)}catch(e){}}
window.__dtApplyTheme=apply;})();
window.DTC = window.DTC || {};
DTC.esc = function (str) { return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); };
DTC.dil = function () { try { var v = localStorage.getItem("deutsch_portal_lang"); if (v === "tr" || v === "de" || v === "en") return v; } catch (e) {} return "tr"; };
