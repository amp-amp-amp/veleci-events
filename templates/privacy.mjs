// Privacy notice for one event, in the page's design. English only for now.
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function renderPrivacy(ev, css, { siteUrl }) {
  const brands = ev.organisers.map((o) => o.name);
  const brandList = brands.length > 1 ? brands.slice(0, -1).join(", ") + " and " + brands.at(-1) : brands[0];
  const entities = ev.legal.entities.map((e) => `<li><b>${esc(e.name)}</b><br>${e.lines.map(esc).join("<br>")}</li>`).join("\n");
  const updated = ev.privacy_updated || "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Privacy notice: ${esc(ev.title)}</title>
<meta name="robots" content="noindex, nofollow">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="canonical" href="${esc(siteUrl)}/${esc(ev.slug)}-privacy">
<meta name="theme-color" content="#060607">
<style>
${css}
.notice{max-width:72ch;padding-block:clamp(40px,8vw,88px)}
.notice h1{font:300 clamp(30px,5vw,44px)/1.1 var(--f-display);text-transform:uppercase;margin:0 0 10px}
.notice .meta{color:var(--muted);font-size:var(--s-sm);margin:0 0 36px}
.notice h2{font:500 var(--s-xs)/1 var(--f-display);letter-spacing:.32em;text-transform:uppercase;margin:36px 0 14px}
.notice p,.notice li{line-height:1.6;color:var(--muted)}
.notice ul{padding-left:20px;margin:0}
.notice li+li{margin-top:6px}
.notice b{color:var(--fg);font-weight:500}
.notice a{color:var(--fg)}
.notice .back{display:inline-block;margin-top:40px}
</style>
</head>
<body>
<div class="page">
<main class="wrap notice">
  <h1>Privacy notice</h1>
  <p class="meta">${esc(ev.title)}, ${esc(ev.texts.when_full)}${updated ? ` · Last updated ${esc(updated)}` : ""}</p>

  <h2>Who we are</h2>
  <p>This webinar is organised by ${esc(brandList)}:</p>
  <ul>
${entities}
  </ul>

  <h2>What we collect and why</h2>
  <p>The details you enter in the form and a record of your consent. We use them to manage your registration, run the webinar and follow up afterwards. If you ticked the box, we also send you invitations to future events and occasional updates. We do not sell your data.</p>

  <h2>Who receives it</h2>
  <p>The organisers and the services we use to run the webinar: Cloudflare (website and bot protection), Zoom (the webinar) and Attio (contact management). Your data may be processed outside your country, including in the EU and the UAE.</p>

  <h2>Security</h2>
  <p>Access to your data is limited to authorised staff of the organisers. We use appropriate technical and organisational measures to keep it secure.</p>

  <h2>How long we keep it</h2>
  <p>We delete your details 12 months after the webinar. If you asked for invitations and updates, we keep your name and email until you unsubscribe.</p>

  <h2>Your rights</h2>
  <p>We process your data with your consent, which you can withdraw at any time. To see, correct or delete your data, write to <a href="mailto:contact@veleci.com">contact@veleci.com</a>. You can also complain to the data protection authority where you live.</p>

  <a class="back" href="/${esc(ev.slug)}">← Back to the webinar</a>
</main>
</div>
</body>
</html>
`;
}
