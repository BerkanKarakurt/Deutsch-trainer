/* Arayüz çevirisi: ekrandaki Türkçe metinleri seçili dile çevirir ve değişiklikleri izler.
   sozluk = { EXACT: {de,en}, PLACEHOLDERS: {de,en}, kalip(metin, dil, translateString) -> metin|undefined } */
window.DTC = window.DTC || {};
DTC.ceviri = function (sozluk) {
  const { EXACT, PLACEHOLDERS, kalip } = sozluk;
  function translateString(raw, lang) {
    if (!raw || lang === "tr") return raw;
    const dict = EXACT[lang] || {};
    const m = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!m) return raw;
    const lead = m[1], core = m[2], trail = m[3];
    if (!core) return raw;
    if (dict[core]) return lead + dict[core] + trail;
    const dyn = kalip(core, lang, translateString);
    if (dyn) return lead + dyn + trail;
    return raw;
  }

  function translateTree(root) {
    const lang = DTC.dil();
    const base = root || document.body;
    if (!base) return;

    const walker = document.createTreeWalker(base, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.parentElement) return NodeFilter.FILTER_REJECT;
        const tag = node.parentElement.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "CODE" || tag === "TEXTAREA") {
          return NodeFilter.FILTER_REJECT;
        }
        if (node.parentElement.closest(".word-token, .passage-prose, .text-reader")) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    let node;
    while ((node = walker.nextNode())) {
      if (node._origTr === undefined) {
        node._origTr = node.nodeValue;
      }
      const nextVal = translateString(node._origTr, lang);
      if (node.nodeValue !== nextVal) {
        node.nodeValue = nextVal;
      }
    }

    const phMap = PLACEHOLDERS[lang] || {};
    base.querySelectorAll("input[placeholder], textarea[placeholder]").forEach((el) => {
      if (el._origPh === undefined) {
        el._origPh = el.getAttribute("placeholder") || "";
      } else if (el._lastPh !== undefined && el.getAttribute("placeholder") !== el._lastPh) {
        el._origPh = el.getAttribute("placeholder") || "";
      }
      const targetPh = lang === "tr" ? el._origPh : (phMap[el._origPh] || kalip(el._origPh, lang, translateString) || translateString(el._origPh, lang) || el._origPh);
      if (el.getAttribute("placeholder") !== targetPh) {
        el.setAttribute("placeholder", targetPh);
      }
      el._lastPh = targetPh;
    });

    base.querySelectorAll("[aria-label]").forEach((el) => {
      const cur = el.getAttribute("aria-label") || "";
      if (el._origAria === undefined || (el._lastAria !== undefined && cur !== el._lastAria)) el._origAria = cur;
      const ta = translateString(el._origAria, lang);
      if (cur !== ta) el.setAttribute("aria-label", ta);
      el._lastAria = ta;
    });

    base.querySelectorAll("[title]").forEach((el) => {
      if (el._origTitle === undefined) {
        el._origTitle = el.getAttribute("title") || "";
      }
      const targetTitle = translateString(el._origTitle, lang);
      if (el.getAttribute("title") !== targetTitle) {
        el.setAttribute("title", targetTitle);
      }
    });
  }

  window.__dtTranslateNow = function () {
    translateTree(document.body);
  };

  let rafPending = false;
  const observer = new MutationObserver(() => {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      translateTree(document.body);
    });
  });

  function boot() {
    translateTree(document.body);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-label"] });
  }

  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.addEventListener("message", (ev) => {
    const d = ev && ev.data;
    if (ev.source !== window.parent || ev.origin !== window.location.origin) return;
    if (d && d.type === "deutsch-lang") {
      try { localStorage.setItem("deutsch_portal_lang", d.lang); } catch {}
      translateTree(document.body);
    }
  });

  window.addEventListener("storage", (ev) => {
    if (ev && ev.key === "deutsch_portal_lang") {
      translateTree(document.body);
    }
  });

  window.addEventListener("focus", () => translateTree(document.body));
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) translateTree(document.body);
  });
};
