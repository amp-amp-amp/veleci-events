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
  <p class="meta">${esc(ev.title)}, ${esc(ev.texts.when_full.split("\n")[0])}${updated ? ` · Last updated ${esc(updated)}` : ""}</p>

  <h2>Data controllers</h2>
  <p>This webinar is organised by ${esc(brandList)}, who are jointly responsible for your personal data:</p>
  <ul>
${entities}
  </ul>

  <h2>Personal data we collect</h2>
  <p>The information you provide in the registration form, a record of your consent and basic technical data used to protect the form from misuse. You need to provide these details to register. We do not use automated decision-making.</p>

  <h2>How we use your personal data</h2>
  <p>To process your registration, deliver the webinar and follow up with you afterwards. Where you have opted in, to send you invitations to future events and occasional updates.</p>

  <h2>Legal basis</h2>
  <p>Your consent, which you may withdraw at any time. We process your personal data in accordance with applicable data protection laws.</p>

  <h2>Sharing your personal data</h2>
  <p>We share your personal data only with service providers that help us run the webinar. We do not sell your personal data.</p>

  <h2>International transfers</h2>
  <p>Your personal data may be processed outside your country of residence, including in the EU and the UAE, with appropriate safeguards, such as standard contractual clauses, where required.</p>

  <h2>Data retention</h2>
  <p>We retain your personal data for 12 months after the webinar. Where you have opted in to receive updates, we retain your contact details until you unsubscribe.</p>

  <h2>Data security</h2>
  <p>Access to your personal data is limited to authorised personnel. We apply appropriate technical and organisational measures to protect it.</p>

  <h2>Your rights</h2>
  <p>Subject to applicable law, you may request access to, correction, deletion or restriction of your personal data, or a copy in a portable format, and withdraw your consent at any time, by contacting <a href="mailto:contact@veleci.com">contact@veleci.com</a>. You also have the right to lodge a complaint with a data protection authority.</p>

  <a class="back" href="/${esc(ev.slug)}">← Back to the webinar</a>
</main>
</div>
</body>
</html>
`;
}
