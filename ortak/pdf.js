/* ===== dtPdf: bağımlılıksız PDF üretici (DOM -> metin tabanlı A4 PDF) + APK'da Paylaş ===== */
(function () {
  if (window.dtExportPdf) return;
  const WR = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  const WB = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
  const WIN = { "„": 0x84, "“": 0x93, "”": 0x94, "–": 0x96, "—": 0x97, "•": 0x95, "’": 0x92, "‘": 0x91, "€": 0x80, "…": 0x85, "·": 0xB7, "−": 0x2D, " ": 0x20, " ": 0x20, " ": 0x20, "☐": 0x5B, "✓": 0x76, "✔": 0x76, "✗": 0x78, "→": 0x3E, "←": 0x3C };
  function code(ch) {
    if (WIN[ch] !== undefined) return WIN[ch];
    const c = ch.charCodeAt(0);
    if (c >= 32 && c <= 126) return c;
    if (c >= 0xA0 && c <= 0xFF) return c;
    return -1;
  }
  function charW(ch, bold) {
    const c = code(ch);
    if (c < 0) return 0;
    if (c >= 32 && c <= 126) return (bold ? WB : WR)[c - 32];
    if (c === 0xDF) return 611;
    if (c >= 0xC0 && c <= 0xFF) { const m = "AAAAAAACEEEEIIIIDNOOOOO.OUUUUYPsaaaaaaaceeeeiiiidnooooo.ouuuuypy"; const b = m[c - 0xC0]; const cc = b.charCodeAt(0); if (cc >= 32 && cc <= 126 && b !== ".") return (bold ? WB : WR)[cc - 32]; }
    return 556;
  }
  function tw(str, bold, size) { let w = 0; for (const ch of str) w += charW(ch, bold); return (w * size) / 1000 * 1.02; }
  function pdfStr(str) {
    let out = "";
    for (const ch of str) {
      const c = code(ch);
      if (c < 0) continue;
      if (c === 0x28 || c === 0x29 || c === 0x5C) out += "\\" + String.fromCharCode(c);
      else if (c >= 32 && c <= 126) out += String.fromCharCode(c);
      else out += "\\" + c.toString(8).padStart(3, "0");
    }
    return out;
  }

  const K = 0.75;               /* px -> pt */
  const PW = 595.28, PH = 841.89, MX = 39, MT = 42, MB = 46;
  const ROOT_PX = 690;

  function px(v) { const n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function isBlockish(el) {
    const d = getComputedStyle(el).display;
    return !(d === "inline" || d === "inline-block" || d === "contents" || d === "inline-flex");
  }
  function hasBlockChild(el) { for (const c of el.children) { if (c.tagName === "BR") continue; if (isBlockish(c)) return true; } return false; }
  function transparent(cs) { return cs.color === "transparent" || /rgba\(.*,\s*0\)$/.test(cs.color); }

  function collectRuns(el, runs, inherit) {
    for (const n of el.childNodes) {
      if (n.nodeType === 3) {
        const t = n.nodeValue.replace(/\s+/g, " ");
        if (t) runs.push({ t, bold: inherit.bold, it: inherit.it, size: inherit.size, color: inherit.color });
      } else if (n.nodeType === 1) {
        if (n.tagName === "BR") { runs.push({ br: true }); continue; }
        const cs = getComputedStyle(n);
        if (cs.display === "none" || cs.visibility === "hidden") continue;
        if (n.tagName === "INPUT" || n.tagName === "TEXTAREA" || n.tagName === "SELECT") continue;
        if (px(cs.marginLeft) > 2) runs.push({ t: " ", bold: inherit.bold, it: inherit.it, size: inherit.size, color: inherit.color });
        collectRuns(n, runs, { bold: parseInt(cs.fontWeight, 10) >= 600, it: cs.fontStyle === "italic", size: px(cs.fontSize) * K, color: cs.color });
        if (px(cs.marginRight) > 2) runs.push({ t: " ", bold: inherit.bold, it: inherit.it, size: inherit.size, color: inherit.color });
      }
    }
  }
  function rgb(c) { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ""); return m ? [m[1] / 255, m[2] / 255, m[3] / 255] : [0, 0, 0]; }

  /* runs -> satırlar (kelime kaydırma) */
  function layoutRuns(runs, width, align) {
    const words = [];
    for (const r of runs) {
      if (r.br) { words.push({ br: true }); continue; }
      const parts = r.t.split(/( )/);
      for (const p of parts) { if (p === "") continue; words.push({ t: p, bold: r.bold, it: r.it, size: r.size, color: r.color, w: tw(p, r.bold, r.size) }); }
    }
    const lines = []; let cur = []; let cw = 0; let lsize = 0;
    const push = () => {
      while (cur.length && cur[cur.length - 1].t === " ") { cw -= cur[cur.length - 1].w; cur.pop(); }
      lines.push({ words: cur, w: cw, size: lsize || 9.5 }); cur = []; cw = 0; lsize = 0;
    };
    for (const wd of words) {
      if (wd.br) { push(); continue; }
      if (wd.t === " " && !cur.length) continue;
      if (cw + wd.w > width && cur.length && wd.t !== " ") push();
      cur.push(wd); cw += wd.w; lsize = Math.max(lsize, wd.size);
    }
    if (cur.length) push();
    return lines.filter((l, i) => l.words.length || i < lines.length - 1);
  }

  function build(root) {
    const items = [];
    const rr = root.getBoundingClientRect();
    const ox = rr.left;

    function brk(el, cs, which) {
      const cls = String(el.className || "");
      if (which === "before") {
        if (/\bpage-break\b|page-break-before|hex-page-break-divider|gr-page-break/.test(cls)) return true;
        return cs.breakBefore === "page" || cs.breakBefore === "always" || cs.pageBreakBefore === "always";
      }
      if (/hex-page-break-divider/.test(cls)) return true;
      return cs.breakAfter === "page" || cs.breakAfter === "always" || cs.pageBreakAfter === "always";
    }

    function textItem(el, cs, xpx, wpx, alignRight) {
      const runs = [];
      collectRuns(el, runs, { bold: parseInt(cs.fontWeight, 10) >= 600, it: cs.fontStyle === "italic", size: px(cs.fontSize) * K, color: cs.color });
      return layoutRuns(runs, (wpx * 1.08 + 6) * K, cs.textAlign);
    }

    function emitText(el, cs) {
      if (transparent(cs)) return;
      const r = el.getBoundingClientRect();
      const lines = textItem(el, cs, r.left - ox, r.width);
      const has = lines.some(l => l.words.some(w => w.t.trim()));
      const mt = px(cs.marginTop) * K, mb = px(cs.marginBottom) * K;
      const bb = px(cs.borderBottomWidth) * K, bt = px(cs.borderTopWidth) * K;
      const pt = px(cs.paddingTop) * K, pb = px(cs.paddingBottom) * K;
      if (!has) {
        /* boş çizgi / ayraç */
        if (bb > 0) items.push({ h: Math.max(10, r.height * K) + mb, rules: [{ x: (r.left - ox) * K, x2: (r.left - ox + r.width) * K, dy: Math.max(10, r.height * K), w: Math.min(bb, 1), c: rgb(cs.borderBottomColor) }] });
        else if (r.height > 6) items.push({ h: Math.min(r.height * K, 30) + mb });
        return;
      }
      const lh = (s) => s * 1.32;
      let y = mt + pt + bt;
      const draws = [];
      const align = cs.textAlign;
      for (const ln of lines) {
        const h = lh(ln.size);
        let x = (r.left - ox + px(cs.paddingLeft)) * K;
        const availW = (r.width - px(cs.paddingLeft) - px(cs.paddingRight)) * K;
        if (align === "right") x += availW - ln.w; else if (align === "center") x += (availW - ln.w) / 2;
        draws.push({ x, dy: y + ln.size, words: ln.words });
        y += h;
      }
      y += pb;
      const rules = [];
      if (bb > 0) rules.push({ x: (r.left - ox) * K, x2: (r.left - ox + r.width) * K, dy: y + 1, w: Math.min(bb, 1.2), c: rgb(cs.borderBottomColor), dash: cs.borderBottomStyle === "dotted" || cs.borderBottomStyle === "dashed" });
      items.push({ h: y + (bb > 0 ? 2 : 0) + mb, draws, rules });
    }

    function emitRow(el, cs) {
      const kids = [...el.children].filter(c => { const s = getComputedStyle(c); return s.display !== "none" && s.visibility !== "hidden"; });
      const r0 = el.getBoundingClientRect();
      let maxH = 0; const draws = [];
      const sb = /space-between/.test(cs.justifyContent);
      kids.forEach((c, i) => {
        const ccs = getComputedStyle(c);
        const r = c.getBoundingClientRect();
        const lines = textItem(c, ccs, r.left - ox, r.width);
        let y = 0;
        const availW = r.width * K;
        for (const ln of lines) {
          let x = (r.left - ox) * K;
          if ((sb && i === kids.length - 1 && kids.length > 1) || ccs.textAlign === "right") x += Math.max(0, availW - ln.w);
          draws.push({ x, dy: y + ln.size, words: ln.words });
          y += ln.size * 1.32;
        }
        maxH = Math.max(maxH, y);
      });
      const mt = px(cs.marginTop) * K, mb = px(cs.marginBottom) * K, pt = px(cs.paddingTop) * K, pb = px(cs.paddingBottom) * K;
      const bb = px(cs.borderBottomWidth) * K;
      draws.forEach(d => { d.dy += mt + pt; });
      const rules = [];
      const h = mt + pt + maxH + pb;
      if (bb > 0) rules.push({ x: (r0.left - ox) * K, x2: (r0.left - ox + r0.width) * K, dy: h + 1, w: Math.min(bb, 1.2), c: rgb(cs.borderBottomColor), dash: cs.borderBottomStyle === "dotted" || cs.borderBottomStyle === "dashed" });
      items.push({ h: h + (bb > 0 ? 2 : 0) + mb, draws, rules });
    }

    function walk(el) {
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return;
      if (["SCRIPT", "STYLE", "BUTTON", "INPUT", "SELECT", "TEXTAREA", "SVG", "svg"].includes(el.tagName)) return;
      if (/hex-page-break-divider/.test(String(el.className || ""))) { items.push({ brk: true }); items.push({ brk: true }); return; }
      if (brk(el, cs, "before")) items.push({ brk: true });
      const keep = cs.breakInside === "avoid" || cs.pageBreakInside === "avoid" || /hex-a4-task|hex-key-box|print-avoid-break/.test(String(el.className || ""));
      if (keep) items.push({ keepStart: true });

      const sameLine = () => { const ks = [...el.children].filter(c => getComputedStyle(c).display !== "none"); if (ks.length < 2) return false; const t0 = ks[0].getBoundingClientRect().top; return ks.every(c => Math.abs(c.getBoundingClientRect().top - t0) < 5); };
      const flexRow = sameLine() && (cs.display === "flex" || cs.display === "inline-flex" || cs.display === "grid") && (cs.flexDirection !== "column") && el.children.length > 1 && ![...el.children].some(c => hasBlockChild(c) && c.children.length > 3);
      if (el.tagName === "TR") emitRow(el, cs);
      else if (flexRow && [...el.children].every(c => !hasBlockChild(c))) emitRow(el, cs);
      else if (!hasBlockChild(el)) emitText(el, cs);
      else {
        const mt = px(cs.marginTop) * K; if (mt > 0) items.push({ h: mt });
        for (const c of el.children) walk(c);
        const bb = px(cs.borderBottomWidth) * K, pb = px(cs.paddingBottom) * K, mb = px(cs.marginBottom) * K;
        const r = el.getBoundingClientRect();
        if (bb > 0) items.push({ h: pb + bb + mb, rules: [{ x: (r.left - ox) * K, x2: (r.left - ox + r.width) * K, dy: pb, w: Math.min(bb, 1.5), c: rgb(cs.borderBottomColor) }] });
        else if (pb + mb > 0) items.push({ h: pb + mb });
      }
      if (keep) items.push({ keepEnd: true });
      if (brk(el, cs, "after")) items.push({ brk: true });
    }
    walk(root);
    return items;
  }

  function paginate(items) {
    const pages = [[]]; let y = MT; const bottom = PH - MB;
    const newPage = () => { pages.push([]); y = MT; };
    let i = 0;
    while (i < items.length) {
      const it = items[i];
      if (it.brk) { if (pages[pages.length - 1].length || true) newPage(); i++; continue; }
      if (it.keepStart) {
        let j = i + 1, sum = 0;
        while (j < items.length && !items[j].keepEnd) { sum += items[j].h || 0; j++; }
        if (y + sum > bottom && sum < bottom - MT && y > MT) newPage();
        i++; continue;
      }
      if (it.keepEnd) { i++; continue; }
      if (y + (it.h || 0) > bottom && y > MT) newPage();
      pages[pages.length - 1].push({ it, y });
      y += it.h || 0;
      i++;
    }
    /* baştaki/sondaki gereksiz boş sayfaları temizle (aradaki bilerek boş bırakılan kalır) */
    while (pages.length > 1 && !pages[pages.length - 1].length) pages.pop();
    while (pages.length > 1 && !pages[0].length) pages.shift();
    return pages;
  }

  function f2(n) { return (Math.round(n * 100) / 100).toString(); }
  function buildPdf(pages) {
    const objs = []; const add = (s) => { objs.push(s); return objs.length; };
    add("<< /Type /Catalog /Pages 2 0 R >>");
    add("PAGES");
    const fonts = ["Helvetica", "Helvetica-Bold", "Helvetica-Oblique", "Helvetica-BoldOblique"].map(n => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${n} /Encoding /WinAnsiEncoding >>`));
    const pageIds = [];
    pages.forEach((pg, pi) => {
      let c = "";
      for (const { it, y } of pg) {
        for (const d of (it.draws || [])) {
          let x = d.x + MX;
          const baseY = PH - (y + d.dy);
          for (const w of d.words) {
            if (!w.t) continue;
            const fi = w.bold ? (w.it ? 3 : 1) : (w.it ? 2 : 0);
            const col = rgb(w.color);
            if (w.t.trim()) c += `BT /F${fi + 1} ${f2(w.size)} Tf ${f2(col[0])} ${f2(col[1])} ${f2(col[2])} rg ${f2(x)} ${f2(baseY)} Td (${pdfStr(w.t)}) Tj ET\n`;
            x += w.w;
          }
        }
        for (const r of (it.rules || [])) {
          const yy = PH - (y + r.dy);
          c += `q ${f2(r.c[0])} ${f2(r.c[1])} ${f2(r.c[2])} RG ${f2(r.w || 0.6)} w ${r.dash ? "[1.5 1.5] 0 d" : ""} ${f2(r.x + MX)} ${f2(yy)} m ${f2(r.x2 + MX)} ${f2(yy)} l S Q\n`;
        }
      }
      c += `BT /F1 8 Tf 0.5 0.5 0.5 rg ${f2(PW / 2 - 8)} 22 Td (${pi + 1} / ${pages.length}) Tj ET\n`;
      const cid = add(`<< /Length ${c.length} >>\nstream\n${c}endstream`);
      pageIds.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << ${fonts.map((f, i) => `/F${i + 1} ${f} 0 R`).join(" ")} >> >> /Contents ${cid} 0 R >>`));
    });
    objs[1] = `<< /Type /Pages /Kids [${pageIds.map(i => i + " 0 R").join(" ")}] /Count ${pageIds.length} >>`;
    let out = "%PDF-1.4\n"; const offs = [];
    objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xref = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, "0") + " 00000 n \n").join("");
    out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    const bytes = new Uint8Array(out.length);
    for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
    return bytes;
  }

  function toBase64(bytes) {
    let s = ""; const CH = 0x8000;
    for (let i = 0; i < bytes.length; i += CH) s += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    return btoa(s);
  }

  function getCap() {
    try { let C = window.Capacitor; if (!C) { try { C = window.parent && window.parent.Capacitor; } catch {} } if (C && typeof C.isNativePlatform === "function" && C.isNativePlatform()) return C; } catch {}
    return null;
  }

  async function savePdf(bytes, name) {
    const C = getCap();
    if (C) {
      const r = await dtNativeSave(name, new Blob([bytes], { type: "application/pdf" }));
      if (r === "native") return "shared";
      if (r === "cancel") return "cancelled";
      if (r === "documents") return "documents";
      if (r === "error") throw new Error(__dtL("Kaydedilemedi", "Nicht gespeichert", "Not saved") + ": " + (window.__dtSaveErr || __dtL("bilinmeyen hata", "unbekannter Fehler", "unknown error")));
    }
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return "download";
  }

  /* html: yazdırılacak işaretleme (string) ya da Element. Dönüş: {bytes, pages} ve kaydeder/paylaşır */
  window.dtBuildPdf = async function (html) {
    const box = document.createElement("div");
    box.style.cssText = `position:absolute;left:-20000px;top:0;width:${ROOT_PX}px;background:#fff;color:#0f172a;font-family:Arial,Helvetica,sans-serif;`;
    if (typeof html === "string") box.innerHTML = html; else box.appendChild(html.cloneNode(true));
    document.body.appendChild(box);
    try {
      await new Promise(r => setTimeout(r, 60));
      const items = build(box);
      const pages = paginate(items);
      return { bytes: buildPdf(pages), pages: pages.length };
    } finally { box.remove(); }
  };
  window.dtExportPdf = async function (html, name) {
    const r = await window.dtBuildPdf(html);
    const mode = await savePdf(r.bytes, (name || "dokument").replace(/[^\w\-. äöüÄÖÜß]+/g, "_").slice(0, 60) + ".pdf");
    return { mode, pages: r.pages, bytes: r.bytes };
  };
})();
