// api/generate.js
// Vercel Serverless Function — Secure Gemini API Proxy for YourMap
// Requires Node.js 18+ (Vercel's default runtime) — zero npm packages needed.

export const maxDuration = 60;

// ============================================================================
// CORS & Rate-Limiting Configuration
// ============================================================================
// Add your live production domain(s) here or via Vercel Env Var `ALLOWED_ORIGINS`
// (comma-separated, e.g. "https://yourmap.vercel.app,https://www.yourmap.dev").
const CONFIGURED_ALLOWED_ORIGINS = [
  "https://yourmap.vercel.app",
];

const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000;
const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX) || 15;
const rateLimitStore = new Map();

const DEFAULT_MODEL = "gemini-4-hydrogen";
const DEPRECATED_MODEL_RE = /^gemini-(?:1(?:\.\d+)?|2(?:\.\d+)?)-/i;
const SAMPLING_DEPRECATED_MODEL_RE = /^gemini-(?:4|3\.[6-9])-/i;

function normalizeOrigin(value) {
  if (!value || typeof value !== "string") return "";
  try {
    return new URL(value.trim()).origin;
  } catch {
    return "";
  }
}

function buildAllowedOrigins(req) {
  const allowed = new Set();

  for (const origin of CONFIGURED_ALLOWED_ORIGINS) {
    const normalized = normalizeOrigin(origin);
    if (normalized) allowed.add(normalized);
  }

  const envList = [
    process.env.ALLOWED_ORIGINS || "",
    process.env.ALLOWED_ORIGIN || "",
  ]
    .join(",")
    .split(",");

  for (const item of envList) {
    const normalized = normalizeOrigin(item);
    if (normalized) allowed.add(normalized);
  }

  // Automatically trust Vercel's own deployment hostnames when running on Vercel
  const vercelHosts = [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ].filter(Boolean);

  for (const host of vercelHosts) {
    const normalized = normalizeOrigin(host.startsWith("http") ? host : `https://${host}`);
    if (normalized) allowed.add(normalized);
  }

  // Allow exact same-origin requests matching the current Host header
  const reqHost = String(req.headers?.host || "").split(",")[0].trim();
  if (reqHost) {
    const proto =
      String(req.headers?.["x-forwarded-proto"] || "").split(",")[0].trim() ||
      (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(reqHost) ? "http" : "https");
    const sameOrigin = normalizeOrigin(`${proto}://${reqHost}`);
    if (sameOrigin) allowed.add(sameOrigin);
  }

  // Optional local dev origins
  if (
    process.env.ALLOW_LOCALHOST === "true" ||
    /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(reqHost)
  ) {
    for (const port of ["3000", "4173", "5173", "8000", "8080"]) {
      allowed.add(`http://localhost:${port}`);
      allowed.add(`http://127.0.0.1:${port}`);
    }
    allowed.add("http://localhost");
    allowed.add("http://127.0.0.1");
  }

  return allowed;
}

function getClientIp(req) {
  const xff = req.headers?.["x-forwarded-for"];
  if (typeof xff === "string" && xff.trim()) {
    return xff.split(",")[0].trim();
  }
  const realIp = req.headers?.["x-real-ip"];
  if (typeof realIp === "string" && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

function checkRateLimit(ip) {
  const now = Date.now();

  // Opportunistic sweep to keep warm serverless memory bounded
  if (rateLimitStore.size > 500) {
    for (const [key, entry] of rateLimitStore.entries()) {
      if (entry.resetAt <= now) rateLimitStore.delete(key);
    }
  }

  let entry = rateLimitStore.get(ip);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
    rateLimitStore.set(ip, entry);
  }

  entry.count += 1;
  const remaining = Math.max(0, RATE_LIMIT_MAX - entry.count);
  const resetSeconds = Math.ceil(entry.resetAt / 1000);
  const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));

  return {
    allowed: entry.count <= RATE_LIMIT_MAX,
    limit: RATE_LIMIT_MAX,
    remaining,
    resetSeconds,
    retryAfter,
  };
}

function resolveModel(requestedModel) {
  const candidate = String(requestedModel || process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
  if (!candidate || DEPRECATED_MODEL_RE.test(candidate)) {
    return { model: DEFAULT_MODEL, substituted: Boolean(candidate) };
  }
  return { model: candidate, substituted: false };
}

function sanitizeGenerationConfig(config, model) {
  if (!config || typeof config !== "object") return undefined;
  const cleaned = { ...config };
  // Gemini 3.6+ and Gemini 4 models deprecate temperature/top_p/top_k
  if (SAMPLING_DEPRECATED_MODEL_RE.test(model)) {
    delete cleaned.temperature;
    delete cleaned.top_p;
    delete cleaned.top_k;
    delete cleaned.topP;
    delete cleaned.topK;
  }
  return Object.keys(cleaned).length > 0 ? cleaned : undefined;
}

export default async function handler(req, res) {
  const requestOrigin = normalizeOrigin(req.headers?.origin);
  const allowedOrigins = buildAllowedOrigins(req);

  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (requestOrigin) {
    if (!allowedOrigins.has(requestOrigin)) {
      return res.status(403).json({
        error: "Origin not allowed by CORS policy.",
      });
    }
    res.setHeader("Access-Control-Allow-Origin", requestOrigin);
  }

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  // Lightweight per-IP rate limiting
  const clientIp = getClientIp(req);
  const rate = checkRateLimit(clientIp);
  res.setHeader("X-RateLimit-Limit", String(rate.limit));
  res.setHeader("X-RateLimit-Remaining", String(rate.remaining));
  res.setHeader("X-RateLimit-Reset", String(rate.resetSeconds));

  if (!rate.allowed) {
    res.setHeader("Retry-After", String(rate.retryAfter));
    return res.status(429).json({
      error: `Rate limit exceeded. Try again in ${rate.retryAfter}s.`,
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: "Server misconfiguration: GEMINI_API_KEY is not set in Vercel Environment Variables.",
    });
  }

  try {
    let body = {};
    if (typeof req.body === "string") {
      try {
        body = JSON.parse(req.body || "{}");
      } catch {
        return res.status(400).json({ error: "Malformed JSON request body." });
      }
    } else if (req.body && typeof req.body === "object") {
      body = req.body;
    }

    const { model, substituted } = resolveModel(body.model);
    if (substituted) {
      res.setHeader("X-Model-Substituted", model);
    }

    let endpoint;
    let geminiPayload;

    if (Array.isArray(body.contents)) {
      // Backward-compatible generateContent forwarding mode
      const generationConfig = sanitizeGenerationConfig(body.generationConfig, model);
      geminiPayload = {
        contents: body.contents,
        ...(body.systemInstruction && { systemInstruction: body.systemInstruction }),
        ...(generationConfig && { generationConfig }),
        ...(body.safetySettings && { safetySettings: body.safetySettings }),
      };
      endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    } else if (body.input !== undefined || body.prompt || body.topic) {
      // Modern Interactions API mode (GA v1)
      const promptInput =
        body.input !== undefined
          ? body.input
          : body.prompt ||
            `Create a structured learning roadmap JSON for "${String(body.topic).slice(0, 200)}" (${String(body.depth || "10 phases").slice(0, 60)}). Goal: ${String(body.goal || "Comprehensive mastery").slice(0, 300)}.`;

      const generationConfig = sanitizeGenerationConfig(body.generation_config, model);
      const responseFormat =
        body.response_format ||
        (body.topic
          ? { type: "text", mime_type: "application/json" }
          : undefined);

      geminiPayload = {
        model,
        input: promptInput,
        store: false,
        ...(body.system_instruction && { system_instruction: body.system_instruction }),
        ...(responseFormat && { response_format: responseFormat }),
        ...(generationConfig && { generation_config: generationConfig }),
        ...(body.safety_settings && { safety_settings: body.safety_settings }),
      };
      endpoint = "https://generativelanguage.googleapis.com/v1/interactions";
    } else {
      return res.status(400).json({
        error: "Invalid request body. Expected 'input', 'contents', 'prompt', or 'topic'.",
      });
    }

    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(geminiPayload),
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: data?.error?.message || "Gemini API request failed.",
        status: upstream.status,
      });
    }

    return res.status(200).json(data);
  } catch (err) {
    // Privacy policy: log metadata/error only, never req.body or prompt contents
    console.error("Error in /api/generate:", err?.message || "Unknown error");
    return res.status(500).json({
      error: "Internal server error while generating roadmap.",
    });
  }
}