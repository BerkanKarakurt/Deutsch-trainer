/* ---- Çeşitlilik: Yeniden/Rastgele üretimde önceki konuları yasakla + yüksek temperature ---- */
const DIVERSE_CFG = { temperature: 1.15, topP: 0.97 };
const RANDOM_DOMAINS = ["Meeresbiologie","Stadtplanung und Verkehr","Geschichte des Buchdrucks","Ernährung und Landwirtschaft","Künstliche Intelligenz im Alltag","Medizin und Prävention","Sport und Gesundheit","Migration und Integration","Erneuerbare Energien","Tourismus und Nachhaltigkeit","Psychologie des Lernens","Weltraumforschung","Wohnen und Mieten","Arbeitswelt und Homeoffice","Kunst und Museen","Musik und Gesellschaft","Social Media und Medienkompetenz","Bildungssystem und Studium","Wasser und Ressourcen","Mobilität und Elektroautos","Architektur und Denkmalschutz","Ehrenamt und Zivilgesellschaft","Recht und Verbraucherschutz","Wirtschaft und Globalisierung","Biodiversität und Naturschutz","Digitale Verwaltung","Wissenschaftskommunikation","Ernährungstrends und Esskultur","Klimaanpassung in Städten","Lebenslanges Lernen"];
function recentTopicsGet(mod) { try { return JSON.parse(localStorage.getItem("portal_recent_topics_" + mod) || "[]"); } catch { return []; } }
function recentTopicsAdd(mod, ...items) {
  try {
    const a = recentTopicsGet(mod);
    items.forEach(x => { const v = String(x || "").trim().slice(0, 120); if (v) { const i = a.indexOf(v); if (i >= 0) a.splice(i, 1); a.unshift(v); } });
    localStorage.setItem("portal_recent_topics_" + mod, JSON.stringify(a.slice(0, 12)));
  } catch (e) { window.__dtQuota(e); }
}
function diversityBlock(mod, opts) {
  const o = opts || {};
  const ban = [].concat(o.extraBan || [], recentTopicsGet(mod)).filter(Boolean);
  const uniq = Array.from(new Set(ban.map(x => String(x)))).slice(0, 14);
  let t = "";
  if (uniq.length) {
    t += "\n\nVERBOTEN – diese Themen/Titel/Inhalte wurden bereits verwendet. Wähle ein deutlich ANDERES Thema bzw. einen völlig anderen Blickwinkel, andere Beispiele, andere Zahlen, andere Einstiegssätze und eine andere Struktur (keine bloße Umformulierung, keine Parallelen):\n" + uniq.map(x => "- " + x).join("\n");
  }
  if (o.random) {
    const d = RANDOM_DOMAINS[Math.floor(Math.random() * RANDOM_DOMAINS.length)];
    t += `\n\nZUFALLS-IMPULS (zwingend beachten): Themenbereich "${d}". Variationscode: ${Math.random().toString(36).slice(2, 8)}.`;
  }
  return t;
}
