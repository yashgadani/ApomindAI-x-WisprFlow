/**
 * ApoMind AI Mentor — local server
 *
 * - Serves the web app from ./public
 * - GET  /api/health → tells the app whether an AI provider is configured
 * - POST /api/llm    → { prompt, json } → { text }  (keeps your API key on the server, never in the browser)
 *
 * Zero dependencies. Needs Node.js 18 or newer (built-in fetch).
 * Configure the provider in a .env file (copy .env.example → .env).
 */
const http = require("http");
const fs = require("fs");
const path = require("path");

/* ---------- Load .env (no external package needed) ---------- */
(function loadEnv() {
  const file = path.join(__dirname, ".env");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || line.trim().startsWith("#")) continue;
    let v = m[2];
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (process.env[m[1]] === undefined) process.env[m[1]] = v;
  }
})();

const PORT = Number(process.env.PORT) || 3000;
const PROVIDER = (process.env.AI_PROVIDER || "gemini").toLowerCase(); // gemini | openai | anthropic
const CONFIG = {
  gemini: { key: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || "gemini-2.5-flash" },
  openai: { key: process.env.OPENAI_API_KEY, model: process.env.OPENAI_MODEL || "gpt-4o-mini" },
  anthropic: { key: process.env.ANTHROPIC_API_KEY, model: process.env.ANTHROPIC_MODEL || "claude-haiku-5-5" },
};
const active = CONFIG[PROVIDER];
const configured = !!(active && active.key && !/^your_/i.test(active.key));

/* ---------- AI providers ---------- */
async function callAI(prompt, wantJson) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 60000);
  try {
    if (PROVIDER === "gemini") {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(active.model)}:generateContent`;
      const r = await fetch(url, {
        method: "POST", signal: ctl.signal,
        headers: { "Content-Type": "application/json", "x-goog-api-key": active.key },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: wantJson ? { responseMimeType: "application/json", temperature: 0.2 } : { temperature: 0.3 },
        }),
      });
      const d = await r.json();
      if (!r.ok) throw providerError(r.status, d);
      return (d.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
    }
    if (PROVIDER === "openai") {
      const r = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST", signal: ctl.signal,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${active.key}` },
        body: JSON.stringify({
          model: active.model, temperature: 0.3,
          messages: [{ role: "user", content: prompt }],
          ...(wantJson ? { response_format: { type: "json_object" } } : {}),
        }),
      });
      const d = await r.json();
      if (!r.ok) throw providerError(r.status, d);
      return d.choices?.[0]?.message?.content || "";
    }
    if (PROVIDER === "anthropic") {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", signal: ctl.signal,
        headers: { "Content-Type": "application/json", "x-api-key": active.key, "anthropic-version": "2023-06-01" },
        body: JSON.stringify({ model: active.model, max_tokens: 1024, messages: [{ role: "user", content: prompt }] }),
      });
      const d = await r.json();
      if (!r.ok) throw providerError(r.status, d);
      return (d.content || []).filter(b => b.type === "text").map(b => b.text).join("");
    }
    throw { status: 500, code: "not_configured", error: `Unknown AI_PROVIDER "${PROVIDER}". Use gemini, openai or anthropic.` };
  } finally { clearTimeout(timer); }
}
function providerError(status, d) {
  const msg = d?.error?.message || d?.error?.type || JSON.stringify(d).slice(0, 300);
  const code = status === 401 || status === 403 ? "auth" : status === 429 ? "rate_limited" : "upstream_error";
  return { status: 502, code, error: `${PROVIDER} error (${status}): ${msg}` };
}

/* ---------- HTTP server ---------- */
const PUBLIC = path.join(__dirname, "public");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json; charset=utf-8", ".ico": "image/x-icon" };
const send = (res, status, obj) => { res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" }); res.end(JSON.stringify(obj)); };

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (url.pathname === "/api/health") return send(res, 200, { ok: true, provider: PROVIDER, model: active?.model, configured });

  if (url.pathname === "/api/llm" && req.method === "POST") {
    if (!configured) return send(res, 503, { code: "not_configured", error: "No API key set. Add it to .env and restart the server." });
    let body = "";
    for await (const chunk of req) { body += chunk; if (body.length > 1_000_000) return send(res, 413, { code: "too_large", error: "Request too large." }); }
    let prompt, json;
    try { ({ prompt, json } = JSON.parse(body)); } catch { return send(res, 400, { code: "bad_request", error: "Invalid JSON body." }); }
    if (typeof prompt !== "string" || !prompt.trim()) return send(res, 400, { code: "bad_request", error: "Missing prompt." });
    try { return send(res, 200, { text: await callAI(prompt, !!json) }); }
    catch (e) {
      if (e?.name === "AbortError") return send(res, 504, { code: "timeout", error: "The AI provider took too long. Try again." });
      console.error("[api/llm]", e.error || e.message || e);
      return send(res, e.status || 500, { code: e.code || "upstream_error", error: e.error || "AI request failed." });
    }
  }

  // static files
  let rel = decodeURIComponent(url.pathname);
  if (rel === "/") rel = "/index.html";
  const file = path.normalize(path.join(PUBLIC, rel));
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end("Forbidden"); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream" });
    res.end(data);
  });
}).listen(PORT, () => {
  console.log(`\n  ApoMind AI Mentor is running → http://localhost:${PORT}`);
  console.log(configured
    ? `  AI provider: ${PROVIDER} (${active.model}) ✓`
    : `  ⚠ No AI key found for "${PROVIDER}". Upload & search work; add a key in .env for written answers.`);
  console.log("  Press Ctrl+C to stop.\n");
});
