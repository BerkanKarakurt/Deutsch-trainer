/* Kelime kartı. cfg = modülün dtwCfg nesnesi; dis = { dtSpeak, dtStopSpeech, dtLoadShow, dtLoadHide, dtlStopHtml } */
window.DTC = window.DTC || {};
DTC.kelimeKarti = function (dtwCfg, dis) {
const { dtSpeak, dtStopSpeech, dtLoadShow, dtLoadHide, dtlStopHtml } = dis;
/* Bağlam Sözlüğü: ortak kelime kartı. Modül tarafı (blok dışı): const dtwCfg = {...}. Kullanım: dtWc.open(word, sentence), dtWc.close(), dtWc.matcher(), dtWc.refresh() */
const dtConjCache = ((ns,mx)=>({has(k){return this.get(k)!==undefined;},get(k){try{return JSON.parse(localStorage.getItem(ns)||'{}')[k];}catch(e){}},set(k,v){try{const m=JSON.parse(localStorage.getItem(ns)||'{}');delete m[k];m[k]=v;const ks=Object.keys(m);for(let i=0;i<ks.length-mx;i++)delete m[ks[i]];localStorage.setItem(ns,JSON.stringify(m));}catch(e){window.__dtQuota&&window.__dtQuota(e);}return this;}}))('dt_conjcache_v1',500);
function dtEsc(x) { return String(x == null ? "" : x).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function dtConjPrompt(word) {
  return `Du bist ein DaF-Grammatiklehrer. Bestimme die Grundform (Lemma) und Wortart des deutschen Wortes "${word}" und gib die Beugung für einen türkischsprachigen Lerner aus.
Antworte AUSSCHLIESSLICH mit gültigem JSON, genau in diesem Format (nur den passenden Block füllen, die anderen weglassen):
{
 "lemma": "Grundform (Nomen mit Artikel, z. B. 'der Tisch')",
 "pos": "verb | noun | adjective | other",
 "note": "optional: sehr kurzer türkischer Hinweis (z. B. unregelmäßig, trennbar, Hilfsverb sein/haben)",
 "verb": { "infinitive": "...", "perfektAux": "haben|sein", "partizip2": "...", "tenses": [
 {"name":"Präsens","forms":["ich ...","du ...","er/sie/es ...","wir ...","ihr ...","sie/Sie ..."]},
 {"name":"Präteritum","forms":["ich ...","du ...","er/sie/es ...","wir ...","ihr ...","sie/Sie ..."]},
 {"name":"Perfekt","forms":["ich ...","du ...","er/sie/es ...","wir ...","ihr ...","sie/Sie ..."]},
 {"name":"Plusquamperfekt","forms":["ich ...","du ...","er/sie/es ...","wir ...","ihr ...","sie/Sie ..."]},
 {"name":"Futur I","forms":["ich werde ...","du wirst ...","er/sie/es wird ...","wir werden ...","ihr werdet ...","sie/Sie werden ..."]},
 {"name":"Konjunktiv I","forms":["ich ...","du ...","er/sie/es ...","wir ...","ihr ...","sie/Sie ..."]},
 {"name":"Konjunktiv II","forms":["ich ...","du ...","er/sie/es ...","wir ...","ihr ...","sie/Sie ..."]},
 {"name":"Imperativ","forms":["du: ...","ihr: ...","Sie: ..."]} ] },
 "noun": { "gender": "m|f|n", "singular": {"Nominativ":"der ...","Akkusativ":"...","Dativ":"...","Genitiv":"..."}, "plural": {"Nominativ":"die ...","Akkusativ":"...","Dativ":"...","Genitiv":"..."} },
 "adjective": { "comparative":"...", "superlative":"am ...", "declension": [
 {"type":"mit bestimmtem Artikel (der/die/das)","rows":[{"case":"Nominativ","m":"der ... Mann","f":"die ... Frau","n":"das ... Kind","pl":"die ... Leute"},{"case":"Akkusativ","m":"","f":"","n":"","pl":""},{"case":"Dativ","m":"","f":"","n":"","pl":""},{"case":"Genitiv","m":"","f":"","n":"","pl":""}]},
 {"type":"mit unbestimmtem Artikel (ein/eine)","rows":[...4 Kasus wie oben...]},
 {"type":"ohne Artikel","rows":[...4 Kasus wie oben...]} ] }
}
Regeln: Alle Formen vollständig und korrekt ausschreiben, keine Platzhalter "...", kein HTML. Perfekt und Plusquamperfekt mit Hilfsverb UND Partizip II komplett ausschreiben, jeweils mit dem richtigen Hilfsverb (z. B. "ich habe gemacht", "du hast gemacht", "ich bin gegangen", "ich hatte gemacht", "ich war gegangen"); niemals "habe/bin" oder andere Schrägstrich-Varianten. Nomen der n-Deklination (z. B. der Student, der Junge, der Kollege, der Name mit Sonderform) bekommen in allen Formen außer Nominativ Singular die Endung -(e)n (den Studenten, dem Studenten, des Studenten, die Studenten, den Studenten, der Studenten); trage dann in "note" "n-Deklination" ein. Bei Nomen ohne Plural: plural weglassen. Bei anderen Wortarten: pos "other" und nur lemma/note.`;
}
const DT_CASE_TR = { Nominativ: "yalın hâl", Akkusativ: "-i hâli", Dativ: "-e hâli", Genitiv: "-in hâli" };
function dtwT(a, b, c) { return dtwCfg.t(a, b, c); }
function dtConjHtml(c) {
  const e = dtEsc;
  const caseCell = (k) => `<td class="dtc-case">${e(k)}<small>${e(DT_CASE_TR[k] || "")}</small></td>`;
  let h = `<div class="dtc-lemma">${e(c.lemma || "")}${c.note ? ` <span class="dtc-note">· ${e(c.note)}</span>` : ""}</div>`;
  if (c.pos === "verb" && c.verb && Array.isArray(c.verb.tenses)) {
    if (c.verb.partizip2) h += `<div class="dtc-meta">Partizip II: <strong>${e(c.verb.partizip2)}</strong></div>`;
    if (c.verb.perfektAux) h += `<div class="dtc-meta">${e(dtwT("Perfekt yardımcı fiili", "Hilfsverb im Perfekt", "Perfect auxiliary"))}: <strong>${e(c.verb.perfektAux)}</strong></div>`;
    h += '<div class="dtc-grid">';
    c.verb.tenses.forEach(t => {
      const g = dtGloss(t.name, DT_TENSE_TR);
      h += `<div class="dtc-card"><div class="dtc-h">${e(t.name)}${g ? `<small>${e(g)}</small>` : ""}</div><table class="dtc-t">` +
        (t.forms || []).map(f => { const m = /^(ich|du|er\/sie\/es|wir|ihr|sie\/Sie|Sie)(:?)\s+([\s\S]*)$/.exec(String(f || "").trim()); return m ? `<tr><td class="dtc-p">${e(m[1] + m[2])}</td><td>${e(m[3])}</td></tr>` : `<tr><td colspan="2">${e(f)}</td></tr>`; }).join("") + `</table></div>`;
    });
    h += "</div>";
  } else if (c.pos === "noun" && c.noun) {
    const cases = ["Nominativ", "Akkusativ", "Dativ", "Genitiv"], n = c.noun;
    h += `<div class="dtc-scroll"><table class="dtc-t dtc-full"><tr><th>${e(dtwT("Hâl", "Fall", "Case"))}</th><th>${e(dtwT("Tekil", "Singular", "Singular"))}</th>${n.plural ? `<th>${e(dtwT("Çoğul", "Plural", "Plural"))}</th>` : ""}</tr>` +
      cases.map(k => `<tr>${caseCell(k)}<td>${e((n.singular || {})[k] || "")}</td>${n.plural ? `<td>${e(n.plural[k] || "")}</td>` : ""}</tr>`).join("") + `</table></div>`;
  } else if (c.pos === "adjective" && c.adjective) {
    const a = c.adjective;
    h += `<div class="dtc-meta">${e(dtwT("Karşılaştırma", "Komparativ", "Comparative"))}: <strong>${e(a.comparative || "-")}</strong> · ${e(dtwT("Üstünlük", "Superlativ", "Superlative"))}: <strong>${e(a.superlative || "-")}</strong></div>`;
    (a.declension || []).forEach(d => {
      h += `<div class="dtc-h dtc-h2">${e(d.type)}</div><div class="dtc-scroll"><table class="dtc-t dtc-full"><tr><th>${e(dtwT("Hâl", "Fall", "Case"))}</th><th>m</th><th>f</th><th>n</th><th>${e(dtwT("Çoğul", "Plural", "Plural"))}</th></tr>` +
        (d.rows || []).map(r => `<tr>${caseCell(r.case)}<td>${e(r.m)}</td><td>${e(r.f)}</td><td>${e(r.n)}</td><td>${e(r.pl)}</td></tr>`).join("") + `</table></div>`;
    });
  } else {
    h += `<div class="dtc-meta">${e(dtwT("Bu sözcük çekimlenmez.", "Dieses Wort wird nicht gebeugt.", "This word is not inflected."))}</div>`;
  }
  return h;
}
const DT_ROLE_TR = [[/pr(ä|ae)dikat/i,"yüklem",2],[/subjekt/i,"özne",1],[/akkusativ/i,"-i hâli nesnesi",3],[/dativ/i,"-e hâli nesnesi",3],[/genitiv/i,"tamlayan, -in hâli",3],[/pr(ä|ae)positional/i,"edatlı nesne",3],[/objekt/i,"nesne",3],[/temporal/i,"zaman belirteci",4],[/kausal/i,"neden belirteci",4],[/modal/i,"tarz belirteci",4],[/lokal/i,"yer belirteci",4],[/final/i,"amaç belirteci",4],[/konditional/i,"koşul belirteci",4],[/konzessiv/i,"karşıtlık belirteci",4],[/angabe|adverbial/i,"belirteç",4],[/konnektor|konjunktion/i,"bağlaç",5],[/attribut/i,"tamlayan",5],[/negation/i,"olumsuzluk",5],[/artikel/i,"tanımlık",5]];
const DT_KIND_TR = [[/satzgef/i,"ana cümle + yan cümle"],[/satzreihe/i,"bağlı ana cümleler"],[/relativ/i,"ilgi cümlesi"],[/neben/i,"yan cümle"],[/haupt/i,"ana cümle"],[/infinit/i,"mastar grubu"],[/frage/i,"soru cümlesi"],[/passiv/i,"edilgen çatı"]];
const DT_TENSE_TR = [[/plusquam/i,"geçmişten önceki geçmiş zaman"],[/futur\s*(ii|2)\b/i,"bitmiş gelecek zaman"],[/futur/i,"gelecek zaman"],[/konjunktiv\s*(ii|2)\b/i,"dilek-şart kipi"],[/konjunktiv\s*(i|1)\b/i,"dolaylı anlatım kipi"],[/pr(ä|ae)teritum/i,"yazı dilinde geçmiş zaman"],[/perfekt/i,"konuşma dilinde geçmiş zaman"],[/pr(ä|ae)sens/i,"geniş zaman"],[/imperativ/i,"emir kipi"],[/passiv/i,"edilgen çatı"]];
function dtGloss(str, map) {
  const t = String(str || ""); let g = "";
  for (const m of map) { if (m[0].test(t)) { g = m[1]; break; } }
  if (g && map === DT_TENSE_TR && /passiv/i.test(t) && !/edilgen/.test(g)) g += ", edilgen çatı";
  return g;
}
function dtRoleInfo(role) { const t = String(role || ""); for (const m of DT_ROLE_TR) { if (m[0].test(t)) return { tr: m[1], c: m[2] }; } return { tr: "", c: 0 }; }
function dtColorSentence(sentence, parts) {
  const e = dtEsc, s = String(sentence || ""), low = s.toLowerCase(); const hits = []; let cur = 0;
  (parts || []).forEach((p, i) => {
    const t = String((p && p.part) || "").trim(); if (!t) return;
    let at = low.indexOf(t.toLowerCase(), cur); if (at < 0) at = low.indexOf(t.toLowerCase());
    if (at < 0 || hits.some(h => at < h.e && at + t.length > h.s)) return;
    hits.push({ s: at, e: at + t.length, c: dtRoleInfo(p.role).c, i }); cur = at + t.length;
  });
  if (!hits.length) return "";
  hits.sort((a, b) => a.s - b.s); let out = "", pos = 0;
  hits.forEach(h => { out += e(s.slice(pos, h.s)) + `<span class="dtg-m dtg-c${h.c}">${e(s.slice(h.s, h.e))}</span>`; pos = h.e; });
  return `<div class="dtg-sent">${out + e(s.slice(pos))}</div>`;
}
const dtSentCache = ((ns,mx)=>({has(k){return this.get(k)!==undefined;},get(k){try{return JSON.parse(localStorage.getItem(ns)||'{}')[k];}catch(e){}},set(k,v){try{const m=JSON.parse(localStorage.getItem(ns)||'{}');delete m[k];m[k]=v;const ks=Object.keys(m);for(let i=0;i<ks.length-mx;i++)delete m[ks[i]];localStorage.setItem(ns,JSON.stringify(m));}catch(e){window.__dtQuota&&window.__dtQuota(e);}return this;}}))('dt_sentcache_v1',300);
function dtSentencePrompt(sentence, word) {
  return `Du bist ein erfahrener DaF-Grammatiklehrer. Analysiere diesen deutschen Satz für einen türkischsprachigen Lerner (Niveau B1-C1). Erkläre Schritt für Schritt, einfach und konkret.
Satz: "${sentence}"
Das angeklickte Wort: "${word}"

Antworte AUSSCHLIESSLICH mit gültigem JSON (Erklärungen auf Türkisch in kurzen, klaren Sätzen; jede "note" höchstens 12 Wörter; Fachbegriffe auf Deutsch):
{
"translation": "Natürliche türkische Übersetzung des ganzen Satzes",
"type": "Satztyp, z. B. Hauptsatz / Satzgefüge / Satzreihe / Fragesatz / Passivsatz",
"tense": "Zeitform, z. B. Präteritum Passiv, Perfekt, Konjunktiv II",
"clauses": [ { "text": "genauer Teilsatz aus dem Satz", "kind": "Hauptsatz | Nebensatz (Konjunktion) | Relativsatz | Infinitivgruppe", "note": "kurze türkische Erklärung, bei Nebensätzen die Konjunktion und die Verbstellung" } ],
"structure": [ { "part": "genauer, zusammenhängender Satzteil, wörtlich aus dem Satz kopiert", "role": "Subjekt | Prädikat | Akkusativobjekt | Dativobjekt | Genitivattribut | Präpositionalobjekt | Temporalangabe | Kausalangabe | Modalangabe | Lokalangabe | Konnektor ...", "note": "max. 8 Wörter, türkisch, z. B. womit der Teil zusammenhängt" } ],
"wordOrder": "Türkisch, ein einfacher Satz: warum steht das Verb hier (Position 2 / Satzende) und wie ist das im Türkischen anders",
"targetWordRole": "Türkisch, ein Satz: Funktion des Wortes '${word}' (Wortart, Kasus mit türkischem Namen, z. B. Akkusativ = -i hâli, Bezug)",
"keyGrammar": ["höchstens 3 sehr kurze Merkpunkte auf Türkisch, jeder mit einem kurzen deutschen Beispiel"]
}
Regeln: höchstens 4 clauses. "structure" vollständig, in Satzreihenfolge, "part" immer wörtlich aus dem Satz, keine erfundenen Satzteile. Kein HTML.`;
}
function dtGrammarHtml(a, sentence, word) {
  const e = dtEsc, T = dtwT;
  const step = (n, title, inner) => `<div class="dtg-step"><div class="dtg-h"><span class="dtg-n">${n}</span>${e(title)}</div>${inner}</div>`;
  let n = 0, h = '<div class="dtg">';
  if (a.translation) h += step(++n, T("Cümle ne diyor?", "Was sagt der Satz?", "What does the sentence say?"), `<div class="dtg-tr">${e(a.translation)}</div>`);
  const chipOf = (x, map) => { const g = dtGloss(x, map); return `<span class="dtg-chip">${e(x)}${g ? `<small> · ${e(g)}</small>` : ""}</span>`; };
  const chips = [a.type && chipOf(a.type, DT_KIND_TR), a.tense && chipOf(a.tense, DT_TENSE_TR)].filter(Boolean).join("");
  const kcls = (k) => /haupt/i.test(k) ? "main" : /neben|relativ/i.test(k) ? "sub" : /infinit/i.test(k) ? "inf" : "";
  const cl = Array.isArray(a.clauses) ? a.clauses.map(c => { const g = dtGloss(c.kind, DT_KIND_TR); return `<div class="dtg-cl ${kcls(String(c.kind || ""))}"><div class="dtg-k">${e(c.kind || "")}${g ? ` · ${e(g)}` : ""}</div><div class="dtg-t">${e(c.text || "")}</div>${c.note ? `<div class="dtg-note">${e(c.note)}</div>` : ""}</div>`; }).join("") : "";
  if (chips || cl || a.wordOrder) h += step(++n, T("Cümle nasıl kurulmuş?", "Wie ist der Satz gebaut?", "How is the sentence built?"), (chips ? `<div class="dtg-chips">${chips}</div>` : "") + cl + (a.wordOrder ? `<div class="dtg-note">${e(a.wordOrder)}</div>` : ""));
  if (Array.isArray(a.structure) && a.structure.length) {
    h += step(++n, T("Parçalar", "Satzteile", "Parts"), dtColorSentence(sentence, a.structure) + a.structure.map(p => { const ri = dtRoleInfo(p.role); return `<div class="dtg-row"><span class="dtg-role dtg-c${ri.c}">${e(p.role || "")}${ri.tr ? `<small>${e(ri.tr)}</small>` : ""}</span><span><strong>${e(p.part || "")}</strong>${p.note ? `<span class="dtg-note"> · ${e(p.note)}</span>` : ""}</span></div>`; }).join(""));
  }
  if (a.targetWordRole) h += step(++n, T("Dokunduğun kelime", "Das angetippte Wort", "The tapped word"), `<div class="dtg-focus">${word ? `<strong>${e(word)}</strong> · ` : ""}${e(a.targetWordRole)}</div>`);
  if (Array.isArray(a.keyGrammar) && a.keyGrammar.length) h += step(++n, T("Hatırla", "Merke", "Remember"), `<ul>${a.keyGrammar.slice(0, 3).map(k => `<li>${e(k)}</li>`).join("")}</ul>`);
  return h + "</div>";
}
/* Tıklanan kelimenin gerçekten içinde olduğu cümleyi bul (z.B., d.h. gibi kısaltmalarda bölme) */
function dtSentenceAt(text, offset) {
  text = String(text || "");
  const m = text.replace(/\b(?:z\.\s?B|d\.\s?h|u\.\s?a|u\.\s?U|z\.\s?T|s\.\s?o|o\.\s?Ä|i\.\s?d\.\s?R|usw|bzw|ca|Nr|vgl|evtl|ggf|etc|inkl|Dr|Prof|Str|Mio|Mrd|bspw)\./gi, (s) => s.replace(/\./g, "\u0001"));
  const re = /[.!?]+["“”«»']?(?:\s+|$)/g;
  let start = 0, r;
  while ((r = re.exec(m))) {
    const end = r.index + r[0].length;
    if (offset < end) return text.slice(start, end).trim();
    start = end;
    if (re.lastIndex >= m.length) break;
  }
  return text.slice(start).trim();
}
function dtTokenContext(tok) {
  const par = tok.closest("p") || tok.parentElement;
  if (!par) return null;
  try { const rg = document.createRange(); rg.setStart(par, 0); rg.setEndBefore(tok); return dtSentenceAt(par.textContent, rg.toString().length); } catch (e) { return null; }
}
/* Kelime kartı cevabı kalite kontrolü + biçim düzeltme (modelden bağımsız): anlam virgülle ayrılır, numara/nokta/İngilizce yok; geçersizse null */
function dtwCardCheck(i) {
  if (!i || typeof i !== "object") return null;
  let m = String(i.turkishMeaning || "").trim();
  if (/\d+[.)]\s*\S/.test(m)) m = m.split(/\s*\d+[.)]\s*/).filter(Boolean).join(", ");
  m = m.replace(/\s*[·•;|\/]\s*/g, ", ").replace(/,\s*,/g, ", ").replace(/\s{2,}/g, " ").replace(/^[,\s]+/, "").replace(/[.,\s]+$/, "");
  if (!m || m.length > 90) return null;
  if (/\b(together|the|and|with|meaning|means|to be|which|that)\b/i.test(m)) return null;
  if (!String(i.lemma || "").trim()) return null;
  i.turkishMeaning = m;
  if (i.sentenceTr && String(i.sentenceTr).trim() === String(i.sentence || "").trim()) i.sentenceTr = "";
  if (i.exampleTr && String(i.exampleTr).trim() === String(i.example || "").trim()) i.exampleTr = "";
  return i;
}
function dtwWordPrompt(word, sentence) {
  return `Du bist ein zweisprachiges Deutsch-Türkisch-Lernerwörterbuch.
Erkläre das deutsche Wort "${word}" exakt im Kontext dieses Satzes:
"${sentence}"

Antworte AUSSCHLIESSLICH mit gültigem JSON:
{
  "lemma": "Grundform mit Artikel bei Nomen (z. B. der Einfluss, -e) oder Infinitiv bei Verben",
  "grammarInfo": "Wortart auf Türkisch mit deutschem Fachbegriff, sehr kurz, getrennt mit ' · ', z. B. 'Fiil (Verb) · dönüşlü · düzensiz' oder 'İsim (Nomen) · der · Çoğul: die Einflüsse' oder 'Sıfat (Adjektiv)'",
  "turkishMeaning": "Bedeutung in genau diesem Satzkontext auf Türkisch: 1 bis 3 kurze, natürliche Entsprechungen, die passendste zuerst, keine langen Sätze. Format: nur Türkisch, getrennt mit Komma und Leerzeichen (z. B. 'seçilen, tercih edilen'), ohne Nummerierung, ohne Punkt, ohne Aufzählungszeichen, ohne englische Wörter",
  "germanExplanation": "Einfache Erklärung auf Deutsch in einem kurzen Satz mit leichteren Wörtern als das Zielwort (höchstens Niveau B1) + 1 Synonym, z. B. 'Etwas hat mit einer Sache zu tun. Synonym: betreffen'",
  "typeTags": "Wörterbuch-Kürzel, mit ' / ' getrennt. Verben z. B. 'refl. V. / unreg. V.' (weitere: 'reg. V.', 'trennb. V.', 'untrennb. V.', 'mod. V.'); Nomen 'm. N.' / 'f. N.' / 'n. N.'; sonst 'Adj.', 'Adv.', 'Präp.', 'Konj.'",
  "forms": "NUR bei Verben: 'Präsens 3. Pers. / Präteritum / Perfekt (Rektion)', z. B. 'bezieht sich / bezog sich / hat sich bezogen (auf + AKK)'. Bei allen anderen Wortarten leerer String",
  "wordFamily": "Bis zu 4 echte verwandte Wörter mit Artikel und Kürzel, z. B. 'der Bezug (N.) / bezüglich (Adj.)'. Leerer String, wenn keine sinnvolle Wortfamilie existiert",
  "example": "Ein eigener kurzer Beispielsatz (B1-B2) mit dem Lemma; NICHT den Kontextsatz wiederholen",
  "exampleTr": "Natürliche türkische Übersetzung des Beispielsatzes; muss Türkisch sein, den deutschen Satz nicht wiederholen",
  "sentenceTr": "Natürliche türkische Übersetzung des Kontextsatzes oben, ein Satz, ohne Klammern; muss Türkisch sein, den deutschen Satz nicht wiederholen",
  "level": "Das tatsächliche CEFR-Niveau genau dieses Wortes in diesem Kontext: A1, A2, B1, B2, C1 oder C2 (nicht das Niveau des Textes, sondern die Schwierigkeit des einzelnen Wortes). Wenn du dir nicht sicher bist, gib einen leeren String zurück"
}`;
}
function dtwIco(n) {
  const s = (p) => `<svg class="dtw-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  if (n === "spk") return s('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>');
  if (n === "grid") return s('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>');
  if (n === "ruler") return s('<path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2"/><path d="m10 10 2 2"/><path d="m13 7 2 2"/>');
  return "";
}
/* d: {lemma,pos,level,meaning,explain,sentence,sentenceTr,example,exampleTr,forms,family,topics:[],pickTopic,savedTopic|null} */
function dtWordCardHtml(d) {
  const e = dtEsc, T = dtwT;
  return `<div class="dtw">
    <div class="dtw-pick" data-dtw-pick ${d.savedTopic ? `data-saved="${e(d.savedTopic)}"` : ""} hidden>
      ${(d.topics || []).map(t => `<button type="button" class="dtw-opt ${t === d.pickTopic ? "cur" : ""}" data-dtw-list="${e(t)}">${e(t)}</button>`).join("")}
      <button type="button" class="dtw-opt dtw-opt-new" data-dtw-newbtn>${e(T("+ Yeni liste…", "+ Neue Liste…", "+ New list…"))}</button>
      <div class="dtw-newrow" data-dtw-newrow style="display:none"><input type="text" data-dtw-newtopic maxlength="40" placeholder="${e(T("Yeni liste adı", "Name der neuen Liste", "New list name"))}" /><button type="button" class="dtw-savebtn" data-dwa="save">${e(T("Oluştur ve kaydet", "Erstellen und speichern", "Create and save"))}</button></div>
    </div>
    <div><div class="dtw-lemma">${e(d.lemma)}</div><div class="dtw-pos">${e(d.pos || "")}${d.level ? `<span class="dtw-lvl">${e(d.level)}</span>` : ""}</div></div>
    <div class="dtw-snd">
      <button type="button" class="dtw-btn" data-dwa="w">${dtwIco("spk")}${e(T("Kelime", "Wort", "Word"))}</button>
      <button type="button" class="dtw-btn" data-dwa="ws">&#128034; 0.75×</button>
      <button type="button" class="dtw-btn" data-dwa="s">${dtwIco("spk")}${e(T("Cümle", "Satz", "Sentence"))}</button>
    </div>
    <div class="dtw-box dtw-tr"><div class="dtw-lbl">${e(T("Türkçe anlamı", "Türkische Bedeutung", "Turkish meaning"))}</div><div class="dtw-tr-t">${e(d.meaning || "")}</div></div>
    ${d.explain ? `<details class="dtw-box"><summary>${e(T("Almanca açıklama", "Deutsche Erklärung", "German explanation"))}</summary><div style="margin-top:4px;">${e(d.explain)}</div></details>` : ""}
    <div class="dtw-box dtw-sent"><div class="dtw-lbl">${e(T("Metinden örnek cümle", "Beispielsatz aus dem Text", "Example sentence from the text"))}</div><div class="dtw-sent-t">„${e(d.sentence || "")}“</div>${d.sentenceTr ? `<div class="dtw-sent-tr">${e(d.sentenceTr)}</div>` : ""}</div>
    ${d.example ? `<div class="dtw-box dtw-ex"><div class="dtw-lbl">${e(T("Başka bir örnek", "Weiteres Beispiel", "Another example"))}</div><div class="dtw-sent-t">${e(d.example)}</div>${d.exampleTr ? `<div class="dtw-ex-tr">${e(d.exampleTr)}</div>` : ""}</div>` : ""}
    ${(d.forms || d.family) ? `<details class="dtw-box"><summary>${e(T("Biçimler ve kelime ailesi", "Formen und Wortfamilie", "Forms and word family"))}</summary><div style="margin-top:4px;">${d.forms ? `<div><span class="dtw-k">${e(T("Biçimler", "Formen", "Forms"))}</span> ${e(d.forms)}</div>` : ""}${d.family ? `<div style="margin-top:3px;"><span class="dtw-k">${e(T("Aile", "Familie", "Family"))}</span> ${e(d.family)}</div>` : ""}</div></details>` : ""}
    <div class="dtw-acts">
      <button type="button" class="dtw-btn dtw-gr" data-dtb="1" data-dwa="gr">${dtwIco("grid")}${e(T("Cümle analizi", "Satzanalyse", "Sentence analysis"))}</button>
      <button type="button" class="dtw-btn dtw-cj" data-dtb="1" data-dwa="cj">${dtwIco("ruler")}${e(T("Çekimler", "Beugung", "Inflection"))}</button>
    </div>
    <div class="dtw-panel" data-dtw-panel="gr" hidden></div>
    <div class="dtw-panel" data-dtw-panel="cj" hidden></div>
  </div>`;
}
/* o: {word, sentence, spoken, getKey, callAi(prompt)->obj, conjWord, onSave(topicValue,newName)->topic|null, onRemove()->bool, toast(msg,tone)} */
function dtWordCardBind(root, o) {
  const T = dtwT;
  const q = (s) => root.querySelector(s);
  const snd = (sel, text, rate) => {
    const b = q(`[data-dwa="${sel}"]`); if (!b) return;
    const label = b.innerHTML;
    b.addEventListener("click", () => {
      dtSpeak(text, rate, o.getKey, {
        device: true,
        onStart: () => { b.classList.add("busy"); b.textContent = T("Hazırlanıyor…", "Wird vorbereitet…", "Preparing…"); },
        onEnd: () => { b.classList.remove("busy"); b.innerHTML = label; },
        onError: (m) => { if (o.toast) o.toast(T("Ses oynatılamadı. ", "Ton konnte nicht abgespielt werden. ", "Audio could not be played. ") + m, "warn"); }
      });
    });
  };
  snd("w", o.spoken, 1); snd("ws", o.spoken, 0.75); snd("s", o.sentence, 1);
  const toggle = (key, btn, loader) => {
    const panel = q(`[data-dtw-panel="${key}"]`); if (!btn || !panel) return;
    let loaded = false, tok = 0, ctl = null;
    const lid = "dtwp-" + key;
    const stop = () => { tok++; if (ctl) ctl.abort(); dtLoadHide(lid); panel.innerHTML = ""; panel.hidden = true; btn.classList.remove("on"); };
    btn.addEventListener("click", async () => {
      if (!panel.hidden) { if (!loaded) { stop(); return; } panel.hidden = true; btn.classList.remove("on"); return; }
      root.querySelectorAll("[data-dtw-panel]").forEach((x) => { x.hidden = true; });
      root.querySelectorAll(".dtw-gr,.dtw-cj").forEach((x) => x.classList.remove("on"));
      panel.hidden = false; btn.classList.add("on");
      const show = () => { try { panel.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) {} };
      show();
      if (loaded) return;
      const run = async () => {
        const my = ++tok; ctl = new AbortController();
        panel.innerHTML = dtLoadShow(lid, { text: key === "gr" ? T("Cümle çözümleniyor", "Satz wird analysiert", "Sentence is being analyzed") : T("Çekimler hazırlanıyor", "Formen werden erstellt", "Forms are being prepared"), action: dtlStopHtml("dtw-btn", "data-dtw-stop") });
        const sb = panel.querySelector("[data-dtw-stop]"); if (sb) sb.addEventListener("click", (ev) => { ev.stopPropagation(); stop(); });
        try { await loader(panel, () => my === tok, ctl.signal); if (my !== tok) return; dtLoadHide(lid); loaded = true; show(); }
        catch (err) {
          if (my !== tok) return;
          dtLoadHide(lid);
          panel.innerHTML = `<div class="dtw-err">${dtEsc(T("Alınamadı.", "Nicht möglich.", "Failed."))} <button type="button" class="dtw-btn" style="display:inline-flex;margin-left:6px;" data-retry>${dtEsc(T("Tekrar dene", "Erneut versuchen", "Try again"))}</button></div>`;
          panel.querySelector("[data-retry]").addEventListener("click", run);
        }
      };
      await run();
    });
  };
  toggle("gr", q('[data-dwa="gr"]'), async (panel, live, sig) => {
    const sk = String(o.word || "").toLowerCase() + "|" + String(o.sentence || "").slice(0, 300);
    let a = dtSentCache.get(sk);
    if (!a) {
      a = await o.callAi(dtSentencePrompt(o.sentence, o.word), "sentence", sig);
      if (!a || typeof a !== "object" || (!a.translation && !a.structure)) throw new Error("bad");
      dtSentCache.set(sk, a);
    }
    if (live()) panel.innerHTML = dtGrammarHtml(a, o.sentence, o.word);
  });
  toggle("cj", q('[data-dwa="cj"]'), async (panel, live, sig) => {
    const key = String(o.conjWord || o.word).toLowerCase().trim();
    let c = dtConjCache.get(key);
    if (!c) {
      c = await o.callAi(dtConjPrompt(o.conjWord || o.word), "conj", sig);
      if (!c || typeof c !== "object" || !c.pos) throw new Error("bad");
      dtConjCache.set(key, c);
    }
    if (live()) panel.innerHTML = dtConjHtml(c);
  });
  const inp = q("[data-dtw-newtopic]"), sb = q('[data-dwa="save"]'), pick = q("[data-dtw-pick]"), newRow = q("[data-dtw-newrow]");
  const slot = (root.parentElement || document).querySelector(".dtw-slot");
  let hb = null;
  const savedName = pick ? pick.getAttribute("data-saved") : "";
  const markSaved = (name) => { if (!hb) return; hb.textContent = "\u2713 " + name; hb.title = T("Listeden çıkarmak için dokun", "Zum Entfernen aus der Liste tippen", "Tap to remove from the list"); hb.disabled = false; hb.classList.add("done"); hb.setAttribute("data-on", "1"); };
  const markUnsaved = () => { if (!hb) return; hb.textContent = T("+ Kaydet", "+ Speichern", "+ Save"); hb.title = ""; hb.disabled = false; hb.classList.remove("done"); hb.removeAttribute("data-on"); if (pick) pick.removeAttribute("data-saved"); };
  if (slot && pick) {
    slot.innerHTML = "";
    hb = document.createElement("button"); hb.type = "button"; hb.className = "dtw-hsave"; slot.appendChild(hb);
    if (savedName) markSaved(savedName); else markUnsaved();
    hb.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (hb.getAttribute("data-on")) {
        if (o.onRemove && o.onRemove()) { markUnsaved(); if (o.toast) o.toast(T("Listeden çıkarıldı.", "Aus der Liste entfernt.", "Removed from the list."), "info"); }
        return;
      }
      pick.hidden = !pick.hidden; if (newRow) newRow.style.display = "none";
    });
    const outside = (ev) => { if (!document.body.contains(pick)) { document.removeEventListener("pointerdown", outside, true); return; } if (!pick.hidden && !pick.contains(ev.target) && ev.target !== hb) pick.hidden = true; };
    document.addEventListener("pointerdown", outside, true);
  }
  const doSave = (val, newName) => {
    const topic = o.onSave(val, newName);
    if (!topic) { if (o.toast) o.toast(T("Yeni liste için bir ad yaz.", "Gib einen Namen für die neue Liste ein.", "Enter a name for the new list."), "warn"); if (inp) inp.focus(); return; }
    if (pick) { pick.setAttribute("data-saved", topic); pick.hidden = true; }
    markSaved(topic);
    if (o.toast) o.toast(T("Kaydedildi", "Gespeichert", "Saved") + " ✓ · " + topic, "info");
  };
  root.querySelectorAll("[data-dtw-list]").forEach((bt) => bt.addEventListener("click", () => doSave(bt.getAttribute("data-dtw-list"), "")));
  const nb = q("[data-dtw-newbtn]");
  if (nb) nb.addEventListener("click", () => { if (newRow) { newRow.style.display = ""; if (inp) inp.focus(); } });
  if (sb) sb.addEventListener("click", () => doSave("__new__", inp ? inp.value : ""));
}
const dtWc = (() => {
  const STOP = new Set("der die das den dem des ein eine einen einem einer eines und in im zu zur zum von mit auf an am bei ist sind es er sie wir ihr ich du nicht auch aber oder wie wenn dass nur noch schon als aus für um nach vor über".split(" "));
  const mem = new Map(), pend = new Map();
  let seq = 0;
  const key = (w) => String(w || "").toLowerCase().trim();
  const clean = (w) => String(w || "").replace(/\([^)]*\)/g, " ").replace(/,.*$/, "").replace(/[;/].*$/, "").replace(/\s+/g, " ").trim();
  /* kayıtlı kelime işaretleri: kesin eşleşme; der/die/das ve benzeri artikeller hiçbir zaman işaretlenmez; kök eşleşmesi yalnız uzun kelimelerde */
  function matcher() {
    const exact = new Set(), stems = new Set();
    (dtwCfg.entries() || []).forEach(w => {
      const raw = clean(w && w.word).toLowerCase().trim();
      const base = raw.replace(/^(der|die|das)\s+/i, "");
      const b2 = base.replace(/[^a-zäöüß]/g, "");
      if (b2) {
        if (!STOP.has(b2)) exact.add(b2);
        const stem = b2.replace(/(en|n|e)$/, "");
        if (stem.length >= 4 && !/\s/.test(base) && !STOP.has(b2)) stems.add(stem);
      }
      const sf = String((w && w.surface) || "").toLowerCase().replace(/[^a-zäöüß]/g, "");
      if (sf && !STOP.has(sf)) exact.add(sf);
    });
    const stemList = Array.from(stems);
    return (tok) => {
      const w = String(tok || "").toLowerCase().replace(/[^a-zäöüß]/g, "");
      if (!w) return false;
      if (STOP.has(w)) return false;
      if (exact.has(w)) return true;
      return w.length >= 5 && stemList.some(st => w.startsWith(st) && w.length <= st.length + 3);
    };
  }
  function refresh() {
    try {
      const f = matcher();
      Array.from(dtwCfg.tokens() || []).forEach(t => t.classList.toggle("saved-word", f(dtwCfg.tokenWord(t))));
    } catch (e) {}
  }
  function getInfo(word) {
    const k = key(word); let i = mem.get(k);
    if (!i) { try { i = window.dtWcGet && window.dtWcGet(word); } catch (e) { i = null; } if (i && i._v === 2) mem.set(k, i); else i = null; }
    return i;
  }
  function fetchInfo(word, sentence) {
    const k = key(word); if (pend.has(k)) return pend.get(k);
    const p = (async () => {
      const info = await dtwCfg.ai(dtwWordPrompt(word, sentence), "word");
      if (!info || typeof info !== "object" || !String(info.turkishMeaning || "").trim()) throw new Error(dtwT("Yanıt eksik geldi.", "Die Antwort war unvollständig.", "The answer was incomplete."));
      info._v = 2; info._ctx = sentence;
      mem.set(k, info); try { window.dtWcSet && window.dtWcSet(word, info); } catch (e) {}
      return info;
    })();
    pend.set(k, p); const done = () => pend.delete(k); p.then(done, done);
    return p;
  }
  function sheet() {
    let pop = document.getElementById("wordPop");
    if (!pop) {
      pop = document.createElement("div"); pop.id = "wordPop"; pop.className = "word-pop"; pop.setAttribute("role", "dialog");
      pop.innerHTML = `<div class="word-pop-head"><span class="word-pop-badge"></span><span class="word-pop-act"><span class="dtw-slot"></span><button type="button" class="word-pop-x" id="wordPopClose">&#10005;</button></span></div><div id="wordPopBody"></div>`;
      document.body.appendChild(pop);
      pop.querySelector("#wordPopClose").addEventListener("click", close);
    }
    const ttl = dtwT("Bağlam Sözlüğü", "Kontextwörterbuch", "Context Dictionary");
    pop.setAttribute("aria-label", ttl);
    pop.querySelector(".word-pop-badge").textContent = ttl;
    pop.querySelector("#wordPopClose").setAttribute("aria-label", dtwT("Kapat", "Schließen", "Close"));
    return pop;
  }
  function isOpen() { const p = document.getElementById("wordPop"); return !!(p && p.classList.contains("show")); }
  function close() {
    seq++;
    const pop = document.getElementById("wordPop");
    if (pop && pop.classList.contains("show")) {
      pop.classList.remove("show");
      try { dtLoadHide("dtwc"); } catch (e) {}
      try { dtStopSpeech(); } catch (e) {}
    }
  }
  function render(body, word, sentence, info) {
    const lemma = String(info.lemma || word);
    const lvl = (String(info.level || "").toUpperCase().match(/\b(A1|A2|B1|B2|C1|C2)\b/) || [])[1] || "";
    const saved = (dtwCfg.own() || []).find(w => String((w && w.word) || "").toLowerCase() === lemma.toLowerCase());
    const sTr = (info._ctx && info._ctx === sentence && info.sentenceTr) ? String(info.sentenceTr) : "";
    body.innerHTML = dtWordCardHtml({
      lemma, pos: String(info.grammarInfo || ""), level: lvl,
      meaning: String(info.turkishMeaning || ""), explain: String(info.germanExplanation || ""), sentence, sentenceTr: sTr,
      example: String(info.example || ""), exampleTr: String(info.exampleTr || ""), forms: String(info.forms || ""), family: String(info.wordFamily || ""),
      topics: dtwCfg.topics(), pickTopic: saved ? dtwCfg.topicOf(saved) : dtwCfg.lastTopic(), savedTopic: saved ? dtwCfg.topicOf(saved) : null
    });
    dtWordCardBind(body, {
      word, sentence, spoken: clean(lemma) || word, conjWord: lemma || word,
      getKey: dtwCfg.getKey,
      callAi: (pr, kind, sig) => dtwCfg.ai(pr, kind, sig),
      toast: (m, tone) => dtwCfg.toast(m, tone || "info"),
      onRemove: () => { dtwCfg.remove(lemma); refresh(); return true; },
      onSave: (topicValue, newName) => {
        if ((dtwCfg.own() || []).some(w => String((w && w.word) || "").toLowerCase() === lemma.toLowerCase())) return topicValue === "__new__" ? dtwCfg.general : topicValue;
        let topic = dtwCfg.general;
        if (topicValue === "__new__") { topic = dtwCfg.addTopic(newName); if (!topic) return null; }
        else topic = topicValue || dtwCfg.general;
        dtwCfg.add({
          word: lemma, surface: String(word || ""),
          grammarInfo: String(info.grammarInfo || ""), turkishMeaning: String(info.turkishMeaning || ""),
          germanExplanation: String(info.germanExplanation || ""), contextSentence: sentence,
          typeTags: String(info.typeTags || ""), forms: String(info.forms || ""), wordFamily: String(info.wordFamily || ""),
          example: String(info.example || ""), exampleTr: String(info.exampleTr || ""), enriched: true,
          level: lvl, topic, status: "learning", savedAt: new Date().toLocaleDateString("tr-TR")
        }, topic);
        refresh();
        return topic;
      }
    });
  }
  async function open(word, sentence) {
    word = String(word || "").trim(); if (!word) return;
    sentence = String(sentence || "").trim();
    const my = ++seq, pop = sheet(), body = pop.querySelector("#wordPopBody");
    try { dtStopSpeech(); } catch (e) {}
    pop.querySelector(".dtw-slot").innerHTML = "";
    pop.classList.add("show");
    try { if (dtwCfg.onOpen) dtwCfg.onOpen(); } catch (e) {}
    let info = getInfo(word);
    if (!info) {
      body.innerHTML = `<div class="dtw-ld">${dtLoadShow("dtwc", { text: dtwT(`"${word}" çözümleniyor`, `"${word}" wird analysiert`, `"${word}" is being analyzed`) })}</div>`;
      try { info = await fetchInfo(word, sentence); }
      catch (err) {
        if (my !== seq) return;
        dtLoadHide("dtwc");
        body.innerHTML = `<div class="dtw-box"><div class="dtw-err">${dtEsc(dtwT("Kelime çözümlenemedi.", "Das Wort konnte nicht analysiert werden.", "The word could not be analyzed."))}<div style="font-weight:500;margin-top:4px;">${dtEsc(dtwCfg.err(err))}</div></div></div><button type="button" class="dtw-btn" data-dtw-retry style="margin-top:8px;width:100%;">&#8635; ${dtEsc(dtwT("Tekrar dene", "Erneut versuchen", "Try again"))}</button>`;
        const rb = body.querySelector("[data-dtw-retry]"); if (rb) rb.addEventListener("click", () => open(word, sentence));
        return;
      }
      if (my !== seq) return;
      dtLoadHide("dtwc");
    }
    render(body, word, sentence, info);
  }
  if (!window.__dtwBound) {
    window.__dtwBound = true;
    document.addEventListener("pointerdown", (ev) => {
      if (!isOpen()) return;
      const pop = document.getElementById("wordPop"), t = ev.target;
      if (pop.contains(t) || (t.closest && t.closest(dtwCfg.tokSel || ".word-token"))) return;
      close();
    }, true);
    document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") close(); });
  }
  return { open, close, isOpen, matcher, refresh };
})();
return { dtWc, dtwCardCheck, dtTokenContext, dtEsc };
};
/* Metindeki kelimeleri dokunulabilir yapar. cfg.kilitliDahil: basılı tutmada kilitli seçenekler de açılır */
DTC.kelimeDokun = function (dtWc, dtTokenContext, cfg) {
  cfg = cfg || {};
  const DT_HOLD_MS = 450;
  function dtTapWords(el, mode) {
    if (!el || el.__dttDone === mode + "|" + el.textContent.length) return;
    const isSaved = dtWc.matcher(), m = mode === "hold" ? "hold" : "tap";
    const skip = (n) => { const p = n.parentElement; return !p || p.closest(".word-token,.tc-gap,.tc-pl,script,style,input,textarea" + (m === "hold" && cfg.kilitliDahil ? "" : ",button[disabled]")); };
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (w.nextNode()) { const n = w.currentNode; if (/[A-Za-zÄÖÜäöüß]{2}/.test(n.nodeValue) && !skip(n)) nodes.push(n); }
    nodes.forEach(n => {
      const frag = document.createDocumentFragment();
      String(n.nodeValue).split(/([A-Za-zÄÖÜäöüß-]+)/).forEach(tok => {
        if (/^[A-Za-zÄÖÜäöüß-]+$/.test(tok) && tok.replace(/-/g, "").length >= 2) {
          const s = document.createElement("span");
          s.className = "word-token" + (isSaved(tok) ? " saved-word" : "");
          s.setAttribute("data-word", tok); s.setAttribute("data-dtm", m); s.textContent = tok;
          frag.appendChild(s);
        } else if (tok) frag.appendChild(document.createTextNode(tok));
      });
      n.parentNode.replaceChild(frag, n);
    });
    el.__dttDone = mode + "|" + el.textContent.length;
  }
  if (!window.__dttBound) {
    window.__dttBound = true;
    let timer = 0, sx = 0, sy = 0, heldAt = 0;
    const tokOf = (ev) => ev.target && ev.target.closest ? ev.target.closest('.word-token[data-dtm]') : null;
    const openTok = (t) => { dtWc.open(t.getAttribute("data-word"), dtTokenContext(t) || t.textContent); };
    const stop = () => { clearTimeout(timer); timer = 0; };
    document.addEventListener("pointerdown", (ev) => {
      const t = tokOf(ev); stop();
      if (!t || t.getAttribute("data-dtm") !== "hold") return;
      sx = ev.clientX; sy = ev.clientY;
      timer = setTimeout(() => { timer = 0; heldAt = Date.now(); openTok(t); }, DT_HOLD_MS);
    }, true);
    document.addEventListener("pointermove", (ev) => { if (timer && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 10) stop(); }, true);
    ["pointerup", "pointercancel", "scroll"].forEach(n => document.addEventListener(n, stop, true));
    document.addEventListener("contextmenu", (ev) => { if (tokOf(ev) && tokOf(ev).getAttribute("data-dtm") === "hold") ev.preventDefault(); }, true);
    document.addEventListener("click", (ev) => {
      const t = tokOf(ev); if (!t) return;
      if (t.getAttribute("data-dtm") === "hold") {
        if (Date.now() - heldAt < 800) { ev.preventDefault(); ev.stopPropagation(); }
        return;
      }
      openTok(t);
    }, true);
  }
  return { dtTapWords };
};
