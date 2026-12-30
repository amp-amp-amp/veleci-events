// VELECI events Worker: webinar registration API, admin area (behind Cloudflare Access),
// robots.txt, and the daily deletion of applications 12 months after each event.
import { EVENTS } from "./events.generated.js";
import ADMIN_HTML from "./admin.html";

const NOINDEX = { "X-Robots-Tag": "noindex, nofollow, noarchive" };
const SEC = { ...NOINDEX, "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "X-Frame-Options": "DENY" };
const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...SEC, ...extra }
});
const LIMITS = { name: 120, organisation: 160, position: 120, email: 160, country: 80, invited_by: 60, invited_by_detail: 160, question: 1500, src: 60 };
const STATUSES = ["new", "approved", "rejected", "hold"];
const RETENTION_DAYS = 365; // promised in the consent notice: deleted 12 months after the webinar
const DAY = 86400000;

const MSG = {
  ru: {
    bad: "Некорректный запрос.", notFound: "Вебинар не найден.", closed: "Регистрация на этот вебинар закрыта.",
    required: "Заполните все обязательные поля.", email: "Проверьте адрес email.", invited: "Выберите, кто вас пригласил.",
    consent: "Нужно согласие на обработку данных.", robot: "Не удалось подтвердить, что вы не робот. Обновите страницу и попробуйте ещё раз.",
    tooMany: "Слишком много заявок с этого адреса. Попробуйте позже.", save: "Не удалось сохранить заявку. Попробуйте ещё раз."
  },
  en: {
    bad: "Invalid request.", notFound: "Webinar not found.", closed: "Registration for this webinar is closed.",
    required: "Please complete all required fields.", email: "Please check the email address.", invited: "Please select who invited you.",
    consent: "Your consent to data processing is required.", robot: "We could not confirm that you are not a robot. Please refresh the page and try again.",
    tooMany: "Too many registrations from this address. Please try again later.", save: "Your registration could not be saved. Please try again."
  }
};
const msg = (lang, key) => (MSG[lang] || MSG.en)[key];

// Schema upgrades run by the Worker itself through its own database binding, once per isolate.
// Additive and idempotent, mirroring migrations/0002 and 0003, so no deploy step needs database rights.
let schemaReady = null;
function ensureSchema(env) {
  schemaReady ??= (async () => {
    const cols = (await env.DB.prepare("PRAGMA table_info(registrations)").all()).results.map((c) => c.name);
    const stmts = [env.DB.prepare(`CREATE TABLE IF NOT EXISTS event_stats (event TEXT NOT NULL, invited_by TEXT NOT NULL, status TEXT NOT NULL, n INTEGER NOT NULL, archived_at TEXT NOT NULL, PRIMARY KEY (event, invited_by, status))`)];
    if (!cols.includes("marketing_consent")) stmts.push(env.DB.prepare("ALTER TABLE registrations ADD COLUMN marketing_consent INTEGER NOT NULL DEFAULT 0"));
    if (!cols.includes("marketing_consent_text")) stmts.push(env.DB.prepare("ALTER TABLE registrations ADD COLUMN marketing_consent_text TEXT"));
    await env.DB.batch(stmts);
  })().catch((e) => { schemaReady = null; throw e; });
  return schemaReady;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    if (path === "/robots.txt") return new Response(robots(), { headers: { "Content-Type": "text/plain", ...NOINDEX } });
    if (path === "/") return Response.redirect("https://veleci.com/", 302);
    if (path === "/api/register" && request.method === "POST") { await ensureSchema(env); return register(request, env, ctx); }
    if (path === "/admin" || path.startsWith("/api/admin/")) {
      const who = await adminIdentity(request, env);
      const scope = who ? adminScope(who, env) : [];
      if (!who || !scope.length) return new Response("Forbidden", { status: 403, headers: SEC });
      if (path === "/admin") return new Response(ADMIN_HTML, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", ...SEC } });
      await ensureSchema(env);
      if (path === "/api/admin/registrations" && request.method === "GET") return listRegs(url, env, scope);
      if (path === "/api/admin/status" && request.method === "POST") return setStatus(request, env, who, scope);
      if (path === "/api/admin/export.csv" && request.method === "GET") return exportCsv(url, env, scope);
      return json({ error: "Not found" }, 404);
    }
    const res = await env.ASSETS.fetch(request);
    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(SEC)) out.headers.set(k, v);
    return out;
  },

  async scheduled(controller, env, ctx) {
    ctx.waitUntil(ensureSchema(env).then(() => purgeExpired(env)));
  }
};

// Link-preview bots may read open event pages; everything else is closed to crawlers.
function robots() {
  const bots = ["facebookexternalhit", "Facebot", "LinkedInBot", "Twitterbot", "TelegramBot", "WhatsApp", "Slackbot", "Slackbot-LinkExpanding", "Discordbot", "vkShare", "SkypeUriPreview", "Applebot"];
  const pages = Object.entries(EVENTS).filter(([, e]) => e.status !== "draft").map(([slug]) => `Allow: /${slug}`);
  return bots.map((b) => `User-agent: ${b}`).join("\n") + "\n" + [...pages, "Allow: /assets/", "Disallow: /admin", "Disallow: /api/"].join("\n") + "\n\nUser-agent: *\nDisallow: /\n";
}

async function register(request, env, ctx) {
  let body;
  try { body = await request.json(); } catch { return json({ error: msg("en", "bad") }, 400); }
  const slug = String(body.event || "");
  const ev = Object.hasOwn(EVENTS, slug) ? EVENTS[slug] : null;
  if (!ev || ev.status === "draft") return json({ error: msg(ev?.lang, "notFound") }, 404);
  const L = ev.lang;
  if (ev.status === "closed" || Date.now() > Date.parse(ev.closes_at)) return json({ error: msg(L, "closed") }, 410);
  const f = {};
  for (const [k, max] of Object.entries(LIMITS)) f[k] = String(body[k] ?? "").trim().slice(0, max);
  f.email = f.email.toLowerCase();
  if (!f.name || !f.organisation || !f.position || !f.country) return json({ error: msg(L, "required") }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) return json({ error: msg(L, "email") }, 400);
  if (!ev.invited_options.includes(f.invited_by)) return json({ error: msg(L, "invited") }, 400);
  if (body.consent !== true) return json({ error: msg(L, "consent") }, 400);
  // Separate, optional consent: stored only if this event offers it and the box was ticked.
  const mkt = body.marketing_consent === true && !!ev.marketing_consent_text;
  const ip = request.headers.get("CF-Connecting-IP") || "";
  if (env.TURNSTILE_SECRET) {
    const fd = new FormData();
    fd.append("secret", env.TURNSTILE_SECRET);
    fd.append("response", String(body["cf-turnstile-response"] || ""));
    if (ip) fd.append("remoteip", ip);
    const v = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: fd }).then((r) => r.json()).catch(() => ({}));
    if (!v.success) return json({ error: msg(L, "robot") }, 403);
  }
  const ipHash = ip ? await sha256(ip + (env.IP_SALT || "veleci-events")) : null;
  if (ipHash) {
    const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM registrations WHERE ip_hash = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ','now','-1 hour')").bind(ipHash).first();
    if (r && r.n >= 10) return json({ error: msg(L, "tooMany") }, 429);
  }
  try {
    await env.DB.prepare(
      `INSERT INTO registrations (event,name,organisation,position,email,country,invited_by,invited_by_detail,question,src,consent,consent_text,marketing_consent,marketing_consent_text,ip_country,ip_hash)
       VALUES (?,?,?,?,?,?,?,?,?,?,1,?,?,?,?,?)`
    ).bind(slug, f.name, f.organisation, f.position, f.email, f.country, f.invited_by, f.invited_by_detail || null,
      f.question || null, f.src || null, ev.consent_text, mkt ? 1 : 0, mkt ? ev.marketing_consent_text : null, request.headers.get("CF-IPCountry") || null, ipHash).run();
  } catch (e) {
    if (String(e).includes("UNIQUE")) return json({ ok: true, duplicate: true });
    return json({ error: msg(L, "save") }, 500);
  }
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) ctx.waitUntil(notify(env, slug));
  return json({ ok: true });
}

async function notify(env, slug) {
  const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM registrations WHERE event = ?").bind(slug).first();
  const text = `Новая заявка на вебинар «${EVENTS[slug].title}». Всего заявок: ${r?.n ?? "?"}.\nhttps://events.veleci.com/admin`;
  await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true })
  }).catch(() => {});
}

// --- Admin area: each person sees only the events they are listed on (super admins see all) ---

function adminScope(email, env) {
  const supers = String(env.SUPER_ADMINS || "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
  if (supers.includes(email)) return Object.keys(EVENTS);
  return Object.entries(EVENTS).filter(([, e]) => e.admins.includes(email)).map(([slug]) => slug);
}
const inList = (n) => Array(n).fill("?").join(",");

async function listRegs(url, env, scope) {
  if (!scope.length) return json({ events: [], registrations: [] });
  const { results: cnt } = await env.DB.prepare(`SELECT event, status, COUNT(*) AS n FROM registrations WHERE event IN (${inList(scope.length)}) GROUP BY event, status`).bind(...scope).all();
  const events = scope.map((slug) => {
    const e = EVENTS[slug];
    const counts = { new: 0, approved: 0, hold: 0, rejected: 0 };
    for (const c of cnt) if (c.event === slug && c.status in counts) counts[c.status] = c.n;
    return { slug, title: e.title, date: e.date, closes_at: e.closes_at, status: e.status, lang: e.lang, counts };
  }).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const ev = url.searchParams.get("event");
  if (!ev || !scope.includes(ev)) return json({ events, registrations: [] });
  const { results } = await env.DB.prepare("SELECT * FROM registrations WHERE event = ? ORDER BY created_at DESC").bind(ev).all();
  for (const r of results) delete r.ip_hash;
  return json({ events, registrations: results });
}

async function setStatus(request, env, who, scope) {
  let b;
  try { b = await request.json(); } catch { return json({ error: "bad request" }, 400); }
  const id = Number(b.id);
  if (!Number.isInteger(id)) return json({ error: "bad id" }, 400);
  const current = await env.DB.prepare("SELECT event FROM registrations WHERE id = ?").bind(id).first();
  if (!current || !scope.includes(current.event)) return json({ error: "not found" }, 404);
  const sets = [], args = [];
  if (b.status !== undefined) {
    if (!STATUSES.includes(b.status)) return json({ error: "bad status" }, 400);
    sets.push("status = ?"); args.push(b.status);
  }
  if (b.note !== undefined) { sets.push("note = ?"); args.push(String(b.note).slice(0, 1000)); }
  if (!sets.length) return json({ error: "nothing to update" }, 400);
  sets.push("reviewed_by = ?", "reviewed_at = strftime('%Y-%m-%dT%H:%M:%SZ','now')");
  args.push(who);
  await env.DB.prepare(`UPDATE registrations SET ${sets.join(", ")} WHERE id = ?`).bind(...args, id).run();
  const row = await env.DB.prepare("SELECT * FROM registrations WHERE id = ?").bind(id).first();
  if (row) delete row.ip_hash;
  return json({ ok: true, registration: row });
}

async function exportCsv(url, env, scope) {
  const ev = url.searchParams.get("event");
  const st = url.searchParams.get("status");
  const slugs = ev ? scope.filter((s) => s === ev) : scope;
  if (!slugs.length) return new Response("Forbidden", { status: 403, headers: SEC });
  let sql = `SELECT * FROM registrations WHERE event IN (${inList(slugs.length)})`;
  const args = [...slugs];
  if (st && STATUSES.includes(st)) { sql += " AND status = ?"; args.push(st); }
  sql += " ORDER BY created_at";
  const { results } = await env.DB.prepare(sql).bind(...args).all();
  const cols = ["id", "event", "created_at", "status", "name", "organisation", "position", "email", "country", "invited_by", "invited_by_detail", "src", "question", "marketing_consent", "note", "reviewed_by", "reviewed_at"];
  const esc = (v) => { const s = v == null ? "" : String(v); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const csv = "\uFEFF" + [cols.join(","), ...results.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\r\n");
  const name = `registrations-${ev || "all"}${st ? "-" + st : ""}.csv`;
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store", ...SEC } });
}

async function adminIdentity(request, env) {
  if (env.DEV_ADMIN === "1") return String(env.DEV_ADMIN_EMAIL || "dev@localhost").toLowerCase();
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null;
  try {
    const [h64, p64, s64] = token.split(".");
    const header = JSON.parse(b64urlText(h64));
    const payload = JSON.parse(b64urlText(p64));
    const auds = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (!auds.includes(env.ACCESS_AUD)) return null;
    if (payload.exp * 1000 < Date.now()) return null;
    if (payload.iss !== `https://${env.ACCESS_TEAM_DOMAIN}`) return null;
    const jwks = await fetch(`https://${env.ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`, { cf: { cacheTtl: 3600 } }).then((r) => r.json());
    const jwk = (jwks.keys || []).find((k) => k.kid === header.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64urlBytes(s64), new TextEncoder().encode(`${h64}.${p64}`));
    if (!ok) return null;
    return String(payload.email || "").toLowerCase() || null;
  } catch {
    return null;
  }
}

// --- Retention: 12 months after an event, keep only anonymous counts and delete the applications ---

async function purgeExpired(env) {
  const now = Date.now();
  const due = Object.entries(EVENTS).filter(([, e]) => now > Date.parse(e.date) + RETENTION_DAYS * DAY).map(([slug]) => slug);
  // Applications for events no longer in the list: fall back to the application date plus 13 months.
  const known = Object.keys(EVENTS);
  const orphans = (await env.DB.prepare(
    `SELECT DISTINCT event FROM registrations WHERE event NOT IN (${known.length ? inList(known.length) : "''"}) AND created_at < strftime('%Y-%m-%dT%H:%M:%SZ','now','-395 days')`
  ).bind(...known).all()).results.map((r) => r.event);
  for (const slug of [...due, ...orphans]) {
    const { results } = await env.DB.prepare("SELECT invited_by, status, COUNT(*) AS n FROM registrations WHERE event = ? GROUP BY invited_by, status").bind(slug).all();
    if (!results.length) continue;
    // Counts first, deletion second, in one batch: if saving the counts fails, nothing is deleted.
    await env.DB.batch([
      ...results.map((r) => env.DB.prepare(
        `INSERT INTO event_stats (event, invited_by, status, n, archived_at) VALUES (?,?,?,?,strftime('%Y-%m-%dT%H:%M:%SZ','now'))
         ON CONFLICT (event, invited_by, status) DO UPDATE SET n = n + excluded.n, archived_at = excluded.archived_at`
      ).bind(slug, r.invited_by, r.status, r.n)),
      env.DB.prepare("DELETE FROM registrations WHERE event = ?").bind(slug)
    ]);
    console.log(`retention: ${slug}: deleted applications, kept ${results.length} count row(s)`);
  }
}

function b64urlBytes(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
function b64urlText(s) { return new TextDecoder().decode(b64urlBytes(s)); }
async function sha256(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
