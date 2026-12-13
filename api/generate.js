// Vercel serverless function. Holds the AI key; the browser never sees it.
// Env vars: ANTHROPIC_API_KEY (required), ACCESS_CODES (comma-separated), CLAUDE_MODEL (optional)
const crypto = require("crypto");

const hits = new Map(); // best-effort per-instance rate limit
const LIMIT = 60, WINDOW = 60 * 60 * 1000;

function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

  const codes = (process.env.ACCESS_CODES || "").split(",").map(s => s.trim()).filter(Boolean);
  const code = String(req.headers["x-access-code"] || "");
  if (!codes.length || !codes.some(c => safeEqual(c, code))) {
    return res.status(401).json({ error: "Access code not accepted." });
  }
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ error: "Server is missing its AI key." });

  const now = Date.now();
  const arr = (hits.get(code) || []).filter(t => now - t < WINDOW);
  if (arr.length >= LIMIT) return res.status(429).json({ error: "Too many requests. Try again later." });
  arr.push(now); hits.set(code, arr);

  const body = req.body || {};
  let messages;
  if (Array.isArray(body.messages)) {
    const m = body.messages;
    const okShape = m.length >= 1 && m.length <= 40 && m.every((x, i) =>
      x && typeof x.content === "string" && x.content.length > 0 &&
      x.role === (i % 2 === 0 ? "user" : "assistant"));
    const total = okShape ? m.reduce((n, x) => n + x.content.length, 0) : 0;
    if (!okShape || m[m.length - 1].role !== "user" || total > 30000) {
      return res.status(400).json({ error: "Bad request." });
    }
    messages = m.map(x => ({ role: x.role, content: x.content }));
  } else {
    const prompt = body.prompt;
    if (typeof prompt !== "string" || prompt.length < 20 || prompt.length > 12000) {
      return res.status(400).json({ error: "Bad request." });
    }
    messages = [{ role: "user", content: prompt }];
  }

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.CLAUDE_MODEL || "claude-sonnet-5-5",
        max_tokens: 6000,
        messages
      })
    });
    if (!r.ok) return res.status(502).json({ error: "The AI service returned an error (" + r.status + ")." });
    const data = await r.json();
    const text = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("");
    // Note text and questions are never logged or stored here.
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(502).json({ error: "Could not reach the AI service." });
  }
};
