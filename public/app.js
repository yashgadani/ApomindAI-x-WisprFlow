/* ApoMind AI Mentor · front-end logic (voice input via Wispr Flow → pharma cleanup → English → note search → answer) */
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
document.querySelectorAll(".logoimg").forEach(i => { if (!i.getAttribute("src")) i.src = "assets/apomind-logo.png"; });
const LOGO = $("logoSrc").src;

/* ---------- Pharma lexicon ---------- */
const LEXICON = {
  "paracetamol": ["પેરાસિટામોલ","પેરાસીટામોલ","પેરાસિટામૉલ","પેરાસીટામૉલ","para seta mol","parasitamol","paracitamol","para cetamol"],
  "metformin": ["મેટફોર્મિન","મેટફોર્મીન","met formin","metforming","metphormin"],
  "aspirin": ["એસ્પિરિન","એસ્પીરીન","asprin"], "ibuprofen": ["આઇબુપ્રોફેન","આઈબુપ્રોફેન","ibu profen"],
  "beta blocker": ["બીટા બ્લોકર","બિટા બ્લોકર","બીટા બ્લૉકર","beta blokar","bita blocker"],
  "atenolol": ["એટેનોલોલ","atenalol"], "propranolol": ["પ્રોપ્રાનોલોલ","propanolol"], "insulin": ["ઇન્સ્યુલિન","ઈન્સ્યુલિન"],
  "penicillin": ["પેનિસિલિન","પેનીસીલીન","penicilin"], "histamine": ["હિસ્ટામાઇન","હિસ્ટામીન","histamin"],
  "bioavailability": ["બાયોઅવેલેબિલિટી","બાયો અવેલેબિલિટી","bio availability"], "pharmacokinetics": ["ફાર્માકોકાઇનેટિક્સ","pharmaco kinetics"],
  "mechanism of action": ["મિકેનિઝમ ઓફ એક્શન","મેકેનિઝમ ઓફ એક્શન","મિકેનિઝમ ઑફ ઍક્શન","mechanism off action"],
  "side effects": ["સાઇડ ઇફેક્ટ્સ","સાઈડ ઈફેક્ટ્સ","સાઇડ ઇફેક્ટ","side effect"], "diabetes": ["ડાયાબિટીસ","ડાયાબીટીસ","diabities"],
  "hypertension": ["હાયપરટેન્શન","હાઇપરટેન્શન","hyper tension"], "enzyme": ["એન્ઝાઇમ","એન્ઝાઈમ","enzime"], "receptor": ["રિસેપ્ટર","રીસેપ્ટર"],
  "dissolution": ["ડિસોલ્યુશન","disolution"], "disintegration": ["ડિસઇન્ટિગ્રેશન","dis integration"], "prostaglandins": ["પ્રોસ્ટાગ્લેન્ડિન","prostaglandin"]
};
const VARIANTS = []; for (const [c, vs] of Object.entries(LEXICON)) { VARIANTS.push([c, c]); vs.forEach(v => VARIANTS.push([v, c])); }
VARIANTS.sort((a, b) => b[0].length - a[0].length);
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function pharmaClean(text) {
  let out = " " + text + " "; const found = new Set();
  for (const [v, c] of VARIANTS) { const latin = /^[\x00-\x7F]+$/.test(v); const re = latin ? new RegExp("(^|[^A-Za-z])" + reEsc(v) + "(?=[^A-Za-z]|$)", "gi") : new RegExp(reEsc(v), "g"); if (re.test(out)) { found.add(c); out = out.replace(re, (m, p1) => (latin ? p1 : "") + c); } }
  return { text: out.trim().replace(/\s+/g, " "), terms: [...found] };
}

/* ---------- BM25 search ---------- */
const STOP = new Set("a an the of and or to in on for with by is are was were be been being as at from that this these those it its into than then their there which who whom what when where why how not no can may will shall should would could do does did has have had also such but if so very more most less least each other any all both few many some one two three per via etc explain tell me about".split(" "));
function stem(w) { if (w.length > 5 && w.endsWith("ies")) return w.slice(0, -3) + "y"; if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3); if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2); if (w.length > 4 && w.endsWith("es")) return w.slice(0, -2); if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1); return w; }
function tokens(s) { return (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => w.length > 1 && !STOP.has(w)).map(stem); }
let INDEX = null;
function buildIndex() { const docs = KB.chunks.map(c => { const t = tokens(c.text); const tf = new Map(); t.forEach(w => tf.set(w, (tf.get(w) || 0) + 1)); return { tf, len: t.length }; }); const df = new Map(); docs.forEach(d => d.tf.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1))); INDEX = { docs, df, avg: docs.reduce((a, d) => a + d.len, 0) / (docs.length || 1), N: docs.length }; }
function search(qt, k = 5) { if (!INDEX || !INDEX.N) return []; const k1 = 1.5, b = 0.75, q = [...new Set(qt)];
  return INDEX.docs.map((d, i) => { let s = 0; for (const w of q) { const f = d.tf.get(w); if (!f) continue; const n = INDEX.df.get(w); s += Math.log(1 + (INDEX.N - n + 0.5) / (n + 0.5)) * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / INDEX.avg)); } return { i, s }; })
    .filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, k).map(x => ({ ...KB.chunks[x.i], score: x.s })); }

/* ---------- Knowledge base (JSON) ---------- */
let KB = { version: 1, updatedAt: null, files: [], chunks: [] };
function idb() { return new Promise((res, rej) => { const r = indexedDB.open("apomind-poc", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function saveKb() { KB.updatedAt = new Date().toISOString(); try { const db = await idb(); await new Promise((res, rej) => { const tx = db.transaction("kv", "readwrite"); tx.objectStore("kv").put(KB, "kb"); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); } catch { $("kbMsg").textContent = "Couldn't save in this browser. Use Export JSON to keep your notes."; } }
async function loadKb() { try { const db = await idb(); const v = await new Promise((res, rej) => { const r = db.transaction("kv").objectStore("kv").get("kb"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); if (v && Array.isArray(v.chunks)) KB = v; } catch {} refreshKb(); }
function refreshKb() {
  buildIndex();
  const pages = KB.files.reduce((a, f) => a + f.pages, 0);
  $("sFiles").textContent = KB.files.length; $("sPages").textContent = pages.toLocaleString("en-IN"); $("sChunks").textContent = KB.chunks.length.toLocaleString("en-IN");
  const kl = $("kbLine"); kl.replaceChildren();
  const go = el("button", "btn sm", KB.files.length ? "Manage notes →" : "Add notes →"); go.addEventListener("click", () => show("notes"));
  if (KB.files.length) { kl.className = "kbline"; const t = el("span"); t.append(el("span", "dotok"), document.createTextNode(`Answering from ${KB.files.length} PDF${KB.files.length > 1 ? "s" : ""} · ${KB.chunks.length.toLocaleString("en-IN")} passages`)); kl.append(t, go); }
  else { kl.className = "kbline empty"; kl.append(el("span", null, "No notes yet. Add ApoMind PDFs, or load the sample notes, to start asking."), go); }
  const box = $("files"); box.replaceChildren();
  if (!KB.files.length) { box.append(el("p", "msg", "No PDFs yet. Upload above, or load the sample notes to try it right away.")); return; }
  KB.files.forEach(f => {
    const row = el("div", "file"); const ic = el("span", "pdf", "PDF"); const mid = el("div"); const nm = el("div", "nm", f.name); if (f.sample) nm.append(el("span", "tag", "SAMPLE"));
    mid.append(nm, el("div", "mt", `${f.pages} pages · ${f.chunks} passages${f.emptyPages ? " · " + f.emptyPages + " pages without text" : ""}`));
    const x = el("button", "x", "×"); x.setAttribute("aria-label", "Remove " + f.name); x.title = "Remove";
    x.addEventListener("click", async () => { KB.files = KB.files.filter(y => y.name !== f.name); KB.chunks = KB.chunks.filter(c => c.file !== f.name); refreshKb(); await saveKb(); });
    row.append(ic, mid, x); box.append(row);
  });
}
function chunkPage(text, file, page) { const out = [], size = 900, overlap = 150; text = text.replace(/\s+/g, " ").trim(); if (text.length < 40) return out; let start = 0;
  while (start < text.length) { let end = Math.min(text.length, start + size); if (end < text.length) { const dot = text.lastIndexOf(". ", end); if (dot > start + size * 0.6) end = dot + 1; } out.push({ id: `${file}#p${page}#${out.length}`, file, page, text: text.slice(start, end).trim() }); if (end >= text.length) break; start = end - overlap; } return out; }

/* ---------- PDF upload ---------- */
let pdfReady = false;
try { if (window.pdfjsLib) { pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob(["importScripts('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js');"], { type: "application/javascript" })); pdfReady = true; } } catch {}
async function readPdf(file, onPage) { const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise; const pages = [];
  for (let p = 1; p <= doc.numPages; p++) { const tc = await (await doc.getPage(p)).getTextContent(); let s = ""; for (const it of tc.items) s += it.str + (it.hasEOL ? "\n" : " "); pages.push(s); onPage(p, doc.numPages); } return pages; }
async function addPdfs(list) {
  const files = [...list].filter(f => /\.pdf$/i.test(f.name) || f.type === "application/pdf");
  if (!files.length) { $("kbMsg").textContent = "Please choose PDF files."; return; }
  if (!pdfReady) { $("kbMsg").textContent = "The PDF reader didn't load. Check your internet and reload the page."; return; }
  $("prog2").hidden = false; $("kbMsg").textContent = ""; let done = 0; const notes = [];
  for (const f of files) {
    try { KB.files = KB.files.filter(x => x.name !== f.name); KB.chunks = KB.chunks.filter(c => c.file !== f.name);
      const pages = await readPdf(f, (p, n) => { $("progText").textContent = `Reading ${f.name} · page ${p} of ${n}`; $("progBar").style.width = Math.round(((done + p / n) / files.length) * 100) + "%"; });
      let chunks = [], empty = 0; pages.forEach((t, i) => { const c = chunkPage(t, f.name, i + 1); if (!c.length) empty++; chunks = chunks.concat(c); });
      KB.files.push({ name: f.name, pages: pages.length, chunks: chunks.length, emptyPages: empty }); KB.chunks = KB.chunks.concat(chunks);
      if (!chunks.length) notes.push(`${f.name} has no readable text (likely scanned).`);
    } catch (e) { notes.push(`${f.name} couldn't be read.`); }
    done++;
  }
  refreshKb(); await saveKb(); $("prog2").hidden = true; $("progBar").style.width = "0";
  $("kbMsg").textContent = notes.length ? notes.join(" ") : `Added ${files.length} PDF${files.length > 1 ? "s" : ""}. You can start asking now.`;
}
$("pdfInput").addEventListener("change", e => { addPdfs(e.target.files); e.target.value = ""; });
const drop = $("drop");
["dragenter", "dragover"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", e => addPdfs(e.dataTransfer.files));
const SAMPLE = [
  ["Paracetamol (acetaminophen) is an analgesic and antipyretic with very weak anti-inflammatory action. Mechanism of action: it inhibits cyclooxygenase (COX) mainly in the central nervous system, reducing prostaglandin synthesis in the hypothalamus, which lowers fever and raises the pain threshold. In peripheral inflamed tissues, high levels of peroxides block its COX inhibition, which explains its poor anti-inflammatory effect. Part of its analgesic effect is also linked to its metabolite AM404 acting on TRPV1 and cannabinoid CB1 receptors in the brain. Toxicity: in overdose, the toxic metabolite NAPQI depletes glutathione and causes hepatotoxicity; the antidote is N-acetylcysteine.", 1],
  ["Metformin is a biguanide oral antidiabetic drug used first-line in type 2 diabetes mellitus. Mechanism of action: it mainly decreases hepatic gluconeogenesis, partly by activating AMP-activated protein kinase (AMPK) after inhibiting mitochondrial respiratory chain complex I. It also increases peripheral glucose uptake and insulin sensitivity in muscle and reduces intestinal glucose absorption. It does not stimulate insulin release, so it does not cause hypoglycemia when used alone. Adverse effects: gastrointestinal upset, metallic taste, vitamin B12 deficiency on long-term use, and rarely lactic acidosis, especially in renal impairment.", 2],
  ["Beta blockers are competitive antagonists at beta-adrenergic receptors. Non-selective beta blockers such as propranolol block both beta1 and beta2 receptors; cardioselective beta blockers such as atenolol and metoprolol mainly block beta1 receptors in the heart. They reduce heart rate, myocardial contractility and renin release, lowering blood pressure and cardiac oxygen demand. Uses: hypertension, angina pectoris, arrhythmias, post-myocardial infarction, migraine prophylaxis and essential tremor. Side effects: bradycardia, fatigue, cold extremities, bronchospasm (especially non-selective drugs, avoid in asthma) and masking of hypoglycemia symptoms in diabetics.", 3],
  ["Bioavailability (F) is the fraction of an administered dose of unchanged drug that reaches the systemic circulation. By definition, intravenous bioavailability is 100%. Absolute bioavailability is calculated as F = (AUC oral x Dose IV) / (AUC IV x Dose oral). Factors that reduce oral bioavailability include first-pass metabolism in the liver and gut wall, poor aqueous solubility, poor membrane permeability, instability in gastric acid and efflux by P-glycoprotein. Relative bioavailability compares two formulations of the same drug and is used in bioequivalence studies.", 4]
];
$("sampleBtn").addEventListener("click", async () => { const name = "ApoMind demo notes"; KB.files = KB.files.filter(x => x.name !== name); KB.chunks = KB.chunks.filter(c => c.file !== name);
  const chunks = SAMPLE.flatMap(([t, p]) => chunkPage(t, name, p)); KB.files.push({ name, pages: SAMPLE.length, chunks: chunks.length, emptyPages: 0, sample: true }); KB.chunks = KB.chunks.concat(chunks);
  refreshKb(); await saveKb(); $("kbMsg").textContent = "Sample notes loaded: paracetamol, metformin, beta blockers, bioavailability."; });
$("clearKb").addEventListener("click", async () => { const b = $("clearKb"); if (b.dataset.c !== "1") { b.dataset.c = "1"; b.textContent = "Click again to clear"; setTimeout(() => { b.dataset.c = ""; b.textContent = "Clear all"; }, 3000); return; }
  b.dataset.c = ""; b.textContent = "Clear all"; KB = { version: 1, updatedAt: null, files: [], chunks: [] }; refreshKb(); await saveKb(); $("kbMsg").textContent = "All notes removed."; });
$("jsonInput").addEventListener("change", async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { const v = JSON.parse(await f.text()); if (!Array.isArray(v.chunks) || !Array.isArray(v.files)) throw new Error("this isn't an ApoMind knowledge base file");
    KB = { version: 1, updatedAt: v.updatedAt || null, files: v.files.map(x => ({ name: String(x.name), pages: Number(x.pages) || 0, chunks: Number(x.chunks) || 0, emptyPages: Number(x.emptyPages) || 0, sample: !!x.sample })),
      chunks: v.chunks.filter(c => c && typeof c.text === "string" && typeof c.file === "string").map(c => ({ id: String(c.id || ""), file: c.file, page: Number(c.page) || 0, text: c.text })) };
    refreshKb(); await saveKb(); $("kbMsg").textContent = `Imported ${KB.files.length} file(s).`; } catch (err) { $("kbMsg").textContent = "Import failed: " + err.message; } });
$("goAsk").addEventListener("click", () => show("ask"));

/* ---------- AI via local server (server.js → Gemini / OpenAI / Claude) ---------- */
let AI = null;
const TTS = ("speechSynthesis" in window) ? window.speechSynthesis : null;
function parseJson(text) { const a = text.indexOf("{"), b = text.lastIndexOf("}"); if (a < 0 || b < a) throw { code: "bad_json" }; return JSON.parse(text.slice(a, b + 1)); }
async function llm(prompt, { signal, json } = {}) {
  let r;
  try { r = await fetch("/api/llm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt, json: !!json }), signal }); }
  catch (e) { throw { code: e && e.name === "AbortError" ? "cancelled" : "network" }; }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw { code: d.code || "upstream_error", message: d.error || ("HTTP " + r.status) };
  return d.text || "";
}
(async () => {
  try {
    const d = await (await fetch("/api/health")).json();
    if (d.configured) {
      const fn = (prompt, o = {}) => llm(prompt, { signal: o.signal }).then(text => ({ text }));
      fn.json = async (prompt, o = {}) => parseJson(await llm(prompt, { signal: o.signal, json: true }));
      AI = fn;
    } else banner("AI key not set. The app works for uploading notes and searching them; to get written answers, add an API key in .env and restart (see README).");
  } catch { banner("The local server isn't running, so written answers are off. Run npm start and open http://localhost:3000 (see README). Upload and search still work."); }
})();
function banner(text) { const b = $("capBanner"); b.hidden = false; b.textContent = text; }
$("exportBtn").addEventListener("click", () => {
  if (!KB.chunks.length) { $("kbMsg").textContent = "Nothing to export yet."; return; }
  const url = URL.createObjectURL(new Blob([JSON.stringify(KB)], { type: "application/json" }));
  const a = document.createElement("a"); a.href = url; a.download = "apomind_knowledge_base.json"; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000); $("kbMsg").textContent = "Knowledge base exported as apomind_knowledge_base.json.";
});

/* ---------- Screens ---------- */
function show(name) { const notes = name === "notes"; $("screenAsk").hidden = notes; $("screenNotes").hidden = !notes;
  const h = notes ? "#notes" : "#ask"; if (location.hash !== h) { try { history.replaceState(null, "", h); } catch {} } window.scrollTo(0, 0); }
window.addEventListener("hashchange", () => show(location.hash === "#notes" ? "notes" : "ask"));
show(location.hash === "#notes" ? "notes" : "ask");

/* ---------- Examples ---------- */
[["Paracetamol nu mechanism of action samjavo", "Gujarati + English"], ["Metformin diabetes ma kevi rite kaam kare chhe?", "Gujarati + English"], ["Beta blocker na side effects shu chhe?", "Gujarati + English"], ["What is bioavailability?", "English"]].forEach(([q, l]) => {
  const b = el("button"); b.append(el("b", null, q), el("span", null, l)); b.addEventListener("click", () => { $("box").value = q; ask(); }); $("try").append(b); });

/* ---------- Answer rendering ---------- */
function inline(parent, text) { text.split(/(\*\*[^*]+\*\*|\[\d+\])/g).forEach(part => { if (!part) return;
  if (/^\*\*[^*]+\*\*$/.test(part)) parent.append(el("mark", null, part.slice(2, -2)));
  else if (/^\[\d+\]$/.test(part)) parent.append(el("span", "cite", part.slice(1, -1)));
  else parent.append(document.createTextNode(part.replace(/\*+/g, "").replace(/__/g, ""))); }); }
function renderAnswer(box, text) { box.replaceChildren(); let list = null, kind = "", first = true;
  text.split(/\n+/).forEach(raw => { const line = raw.trim(); if (!line) return; let m;
    if ((m = line.match(/^#{1,6}\s+(.*)$/))) { list = null; const p = el("p", "lede"); inline(p, m[1]); box.append(p); first = false; return; }
    if ((m = line.match(/^(\d+)[.)]\s+(.*)$/))) { if (!list || kind !== "ol") { list = el("ol"); kind = "ol"; box.append(list); } const li = el("li"); inline(li, m[2]); list.append(li); first = false; return; }
    if ((m = line.match(/^[-•*]\s+(.*)$/))) { if (!list || kind !== "ul") { list = el("ul"); kind = "ul"; box.append(list); } const li = el("li"); inline(li, m[1]); list.append(li); first = false; return; }
    list = null; const p = el("p", first ? "lede" : null); inline(p, line); box.append(p); first = false; }); }

/* ---------- Ask pipeline (one turn per question) ---------- */
let timer = null, ctl = null;
$("box").addEventListener("input", () => { $("composer").classList.add("live"); clearTimeout(timer); timer = setTimeout(() => { $("composer").classList.remove("live"); ask(); }, 1500); });
$("box").addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); clearTimeout(timer); $("composer").classList.remove("live"); ask(); } });
$("askBtn").addEventListener("click", () => { clearTimeout(timer); $("composer").classList.remove("live"); ask(); });
$("stopBtn").addEventListener("click", () => { ctl && ctl.abort(); try { TTS && TTS.cancel(); } catch {} });
const errCopy = c => ({ rate_limited: "Too many questions at once. Wait a moment and ask again.", auth: "The AI provider rejected the API key. Check the key in your .env file.", network: "Can't reach the local server. Is npm start still running?", not_configured: "No AI key set. Add it in .env and restart the server." })[c] || "Something went wrong. Please ask again.";
function setBusy(b) { $("stopBtn").hidden = !b; $("askBtn").disabled = b; }

function makeTurn(raw) {
  const turn = el("article", "turn");
  const u = el("div", "ubub"); u.append(el("small", null, "You said · via Wispr Flow"), document.createTextNode(raw));
  const card = el("div", "card mentor");
  const head = el("div", "mhead"); const av = el("span", "mav"); const im = el("img"); im.src = LOGO; im.alt = ""; av.append(im);
  const nm = el("div", "mname", "ApoMind AI"); nm.append(el("small", null, "Expert AI faculty · from your notes"));
  const tools = el("div", "mtools"); const listen = el("button", "btn sm", "▶ Listen"); listen.hidden = true;
  const seg = el("div", "seg"); seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "Answer language"); seg.hidden = true;
  const enB = el("button", null, "English"), guB = el("button", null, "ગુજરાતી"); enB.setAttribute("aria-pressed", "true"); guB.setAttribute("aria-pressed", "false"); seg.append(enB, guB);
  tools.append(listen, seg); head.append(av, nm, tools);
  const steps = el("div", "steps"); const S = ["Heard you", "Understood in English", "Searched ApoMind notes", "Wrote answer"].map(t => { const s = el("span", "st"); s.append(el("i"), document.createTextNode(t)); steps.append(s); return s; });
  const ans = el("div", "answer"); ans.append(el("p", "wait", "Thinking…"));
  const srcs = el("div", "srcs"); srcs.hidden = true;
  card.append(head, steps, ans, srcs); turn.append(u, card);
  $("thread").prepend(turn);
  const t = { raw, ans, srcs, steps: S, steps_el: steps, listen, seg, enB, guB, en: "", gu: "", showing: "en", hits: [] };
  enB.addEventListener("click", () => { if (!t.en) return; t.showing = "en"; renderAnswer(ans, t.en); enB.setAttribute("aria-pressed", "true"); guB.setAttribute("aria-pressed", "false"); });
  guB.addEventListener("click", () => toGujarati(t));
  listen.addEventListener("click", () => speak(t));
  return t;
}
function flowRow() { return; }
function _unusedFlowRow(t, k, title, value, chips, chipCls) { const r = el("div", "fs"); const b = el("div"); b.append(el("div", "tt", title), el("div", "vv", value)); if (chips && chips.length) { const c = el("div", "chips"); chips.forEach(x => c.append(el("span", "chip" + (chipCls ? " " + chipCls : ""), x))); b.append(c); } r.append(el("span", "k", String(k)), b); t.flow.append(r); }

async function ask() {
  const raw = $("box").value.trim();
  if (!raw) { $("hint").textContent = "Click in the box first, then hold your Wispr Flow key and speak."; return; }
  if (ctl) ctl.abort(); ctl = new AbortController(); const signal = ctl.signal;
  $("box").value = ""; setBusy(true);
  const t = makeTurn(raw); const st = (i, s) => { t.steps[i].className = "st " + s; };
  st(0, "done");
  const c = pharmaClean(raw); flowRow(t, 1, "What Wispr Flow typed", raw); flowRow(t, 2, "Pharma terms fixed", c.text, c.terms, "term");
  if (!KB.chunks.length) { t.steps_el.hidden = true; const nf = el("div", "notfound", "There are no notes yet. "); const lk = el("button", "btn sm", "Add notes →"); lk.addEventListener("click", () => show("notes")); nf.append(lk); t.ans.replaceWith(nf); setBusy(false); return; }
  st(1, "run"); t.ans.replaceChildren(el("p", "wait", "Understanding your question…"));
  let english = c.text, keywords = c.terms.slice();
  if (AI) { try {
      const r = await AI.json("A pharmacy student preparing for GPAT/NIPER/Drug Inspector/Pharmacist entrance exams spoke this question using voice dictation. It may be in Gujarati (Gujarati script or English letters), Hindi, English, or a mix, and may contain dictation mistakes in drug names.\n\nQuestion: " + c.text + '\n\nReturn only JSON: {"english_question": "<the question as clear English>", "keywords": ["<3-8 English search keywords: drug names, pharmacology terms, synonyms, drug classes>"]}', { modelTier: "quick", signal });
      if (r && typeof r.english_question === "string") english = r.english_question; if (r && Array.isArray(r.keywords)) keywords = keywords.concat(r.keywords.map(String));
    } catch (e) { if (e && e.code === "cancelled") { t.ans.replaceChildren(el("p", "wait", "Stopped.")); setBusy(false); return; } } }
  st(1, "done"); flowRow(t, 3, "Question in English", english, [...new Set(keywords)]);
  st(2, "run"); t.ans.replaceChildren(el("p", "wait", "Searching ApoMind notes…"));
  const hits = search(tokens(english + " " + keywords.join(" ") + " " + keywords.join(" ")), 5); t.hits = hits;
  flowRow(t, 4, "Best matching passages", hits.length ? hits.map((h, i) => `[${i + 1}] ${h.file}, page ${h.page}`).join(" · ") : "None found");
  st(2, "done");
  if (!hits.length) { t.ans.replaceChildren(el("p", "notfound", "This topic isn't in the uploaded notes yet. Add the right ApoMind PDF in Notes and ask again.")); setBusy(false); return; }
  if (!AI) { t.ans.replaceChildren(el("p", "wait", "Matching passages were found in your notes. Add an AI API key in .env (see README) to get the written answer.")); setBusy(false); return; }
  st(3, "run"); t.ans.replaceChildren(el("p", "wait", "Writing your answer from ApoMind notes…"));
  const passages = hits.map((h, i) => `[${i + 1}] (${h.file}, page ${h.page})\n${h.text}`).join("\n\n");
  const prompt = "You are ApoMind AI, an expert AI faculty helping pharmacy students prepare for GPAT, NIPER, Drug Inspector and Pharmacist entrance exams.\n" +
    "Answer the student's question using ONLY the numbered passages from ApoMind's notes below. Do not use outside knowledge.\n" +
    "If the passages do not contain enough information to answer, reply with exactly: NOT_FOUND\n\n" +
    "Format rules (follow exactly):\n- Start with one plain sentence that directly answers the question.\n- Then 3 to 6 numbered points (1. 2. 3.), each one short line.\n- Wrap only the 3 to 6 most important exam keywords in double asterisks, like **COX inhibition**. Never bold whole sentences.\n- Put citation markers like [1] or [2] at the end of the points they support.\n- No headings, no tables, no other markdown. Clear, simple English, 80 to 150 words.\n\n" +
    "Student's question (as spoken): " + raw + "\nEnglish version: " + english + "\n\nPassages:\n" + passages;
  try {
    const { text } = await AI(prompt, { modelTier: "quick", signal, onText: ({ text }) => { if (!/^\s*N(O(T(_(F(O(U(N(D)?)?)?)?)?)?)?)?\s*$/.test(text)) renderAnswer(t.ans, text); } });
    st(3, "done");
    if (/^\s*NOT_FOUND\s*$/.test(text)) { t.ans.replaceChildren(el("p", "notfound", "This topic isn't in the uploaded notes yet. Add the right ApoMind PDF in Notes and ask again.")); setBusy(false); return; }
    t.en = text; renderAnswer(t.ans, text); renderSources(t, text);
    setTimeout(() => { t.steps_el.hidden = true; }, 1200);
    t.seg.hidden = false; if (TTS) t.listen.hidden = false;
  } catch (e) { st(3, ""); if (e && e.text) renderAnswer(t.ans, e.text); else t.ans.replaceChildren(); if (!(e && e.code === "cancelled")) t.ans.append(el("p", "errbox", errCopy(e && e.code))); else t.ans.append(el("p", "wait", "Stopped.")); }
  setBusy(false);
}
function renderSources(t, text) { const used = new Set((text.match(/\[(\d+)\]/g) || []).map(x => Number(x.slice(1, -1))));
  const list = t.hits.map((h, i) => ({ h, n: i + 1 })).filter(x => used.has(x.n)); t.srcs.replaceChildren(); if (!list.length) { t.srcs.hidden = true; return; }
  t.srcs.append(el("span", "lbl", "Sources"));
  list.forEach(({ h, n }) => { const s = el("span", "src"); s.title = h.text.slice(0, 300); s.append(el("span", "n", String(n)), el("span", "f", h.file), el("span", "pg", "p. " + h.page)); t.srcs.append(s); });
  t.srcs.hidden = false; }
async function toGujarati(t) {
  if (!t.en || !AI) return;
  if (t.gu) { t.showing = "gu"; renderAnswer(t.ans, t.gu); t.guB.setAttribute("aria-pressed", "true"); t.enB.setAttribute("aria-pressed", "false"); return; }
  const src = t.en; t.showing = "gu"; t.guB.setAttribute("aria-pressed", "true"); t.enB.setAttribute("aria-pressed", "false"); t.guB.disabled = true;
  t.ans.replaceChildren(el("p", "wait", "ગુજરાતીમાં રૂપાંતર થઈ રહ્યું છે…"));
  try { const { text } = await AI("Translate this pharmacy exam answer into simple, natural Gujarati (Gujarati script) for a Gujarati-medium student. Keep all pharma, drug and exam technical terms in English. Keep the same structure: first sentence, then numbered points. Keep **double asterisks** around the same keywords and keep citation markers like [1] exactly. Return only the translation.\n\n" + src,
      { modelTier: "quick", onText: ({ text }) => { if (t.showing === "gu") renderAnswer(t.ans, text); } });
    t.gu = text; if (t.showing === "gu") renderAnswer(t.ans, text);
  } catch (e) { t.showing = "en"; t.enB.setAttribute("aria-pressed", "true"); t.guB.setAttribute("aria-pressed", "false"); renderAnswer(t.ans, t.en); t.ans.append(el("p", "errbox", "Couldn't convert to Gujarati. " + errCopy(e && e.code))); }
  finally { t.guB.disabled = false; }
}
function speak(t) {
  if (!TTS) return; const b = t.listen;
  if (b.dataset.on === "1") { TTS.cancel(); return; }
  const gu = t.showing === "gu" && t.gu;
  const u = new SpeechSynthesisUtterance((gu ? t.gu : t.en).replace(/\[\d+\]/g, "").replace(/\*+/g, ""));
  u.lang = gu ? "gu-IN" : "en-IN"; u.rate = 0.95;
  const v = TTS.getVoices().find(x => x.lang && x.lang.toLowerCase().startsWith(gu ? "gu" : "en-in")); if (v) u.voice = v;
  u.onend = u.onerror = () => { b.dataset.on = ""; b.textContent = "▶ Listen"; };
  b.dataset.on = "1"; b.textContent = "■ Stop"; TTS.cancel(); TTS.speak(u);
}

/* ---------- Splash: 10-second story ---------- */
(function splash() {
  const sp = $("splash"), reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wave = $("wave"); for (let i = 0; i < 26; i++) { const b = el("i"); b.style.animationDelay = ((i * 0.07) % 0.9).toFixed(2) + "s"; wave.append(b); }
  const said = "Paracetamol nu mechanism of action samjavo";
  const understood = "Explain the mechanism of action of paracetamol.";
  const answerParts = [["Paracetamol inhibits "], ["COX", 1], [" mainly in the brain, reducing "], ["prostaglandins", 1], [" in the hypothalamus, so it lowers fever and pain."]];
  const timers = []; const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const type = (node, text, ms, done) => { let i = 0; const iv = setInterval(() => { node.textContent = text.slice(0, ++i); if (i >= text.length) { clearInterval(iv); node.classList.add("doneT"); done && done(); } }, ms); timers.push(iv); };
  const answer = () => { const n = $("t3"); n.replaceChildren(); answerParts.forEach(([s, h]) => n.append(h ? el("mark", null, s) : document.createTextNode(s))); $("t3s").hidden = false; };
  const DURATION = 10000;
  if (reduce) { ["sc1", "sc2", "sc3"].forEach(id => $(id).classList.add("on")); $("t1").textContent = said; $("t1").classList.add("doneT"); $("t2").textContent = understood; answer(); }
  else {
    at(1200, () => { $("sc1").classList.add("on"); type($("t1"), said, 55); });
    at(4300, () => { $("sc2").classList.add("on"); $("t2").textContent = understood; });
    at(6300, () => { $("sc3").classList.add("on"); answer(); });
  }
  let closed = false;
  const bar = $("spProg"), t0 = performance.now();
  (function tick() { const p = Math.min(1, (performance.now() - t0) / DURATION); bar.style.width = (p * 100).toFixed(1) + "%"; if (p < 1 && !closed) requestAnimationFrame(tick); })();
  const close = () => { if (closed) return; closed = true; timers.forEach(x => { clearTimeout(x); clearInterval(x); }); sp.classList.add("gone"); setTimeout(() => { sp.hidden = true; if (!$("screenAsk").hidden) $("box").focus(); }, 750); };
  at(DURATION, () => { const b = $("spBtn"); b.hidden = false; b.classList.add("show"); b.focus(); });
  at(DURATION + 4000, close);
  $("spBtn").addEventListener("click", close);
  sp.addEventListener("keydown", e => { if (!$("spBtn").hidden && (e.key === "Enter" || e.key === "Escape")) close(); });
})();

loadKb();
