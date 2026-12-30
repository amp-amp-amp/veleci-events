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

  <p>This notice explains how we use the details you give us when you register for the webinar.</p>

  <h2>Who we are</h2>
  <p>The webinar is organised jointly by ${esc(brandList)}, who act as joint controllers of your data:</p>
  <ul>
${entities}
  </ul>
  <p>For any question about your data, write to <a href="mailto:contact@veleci.com">contact@veleci.com</a>. VELECI runs the registration page and will coordinate your request with the other organiser.</p>

  <h2>What we collect</h2>
  <ul>
    <li>What you enter in the form: name, organisation, position, email, country, who invited you and, if you add one, your question for the speakers.</li>
    <li>A record of your consent: its wording and when you gave it.</li>
    <li>Technical details: a referral tag if your link had one, your country as seen by our hosting provider, and a one-way, salted hash of your IP address used only to stop repeated or automated sign-ups. We do not store your IP address.</li>
  </ul>
  <p>The form is protected by Cloudflare Turnstile, which checks technical details of your browser to tell people from bots.</p>

  <h2>How we use it</h2>
  <ul>
    <li>To review your registration and send you the Zoom link and practical details.</li>
    <li>To prepare the webinar, including any question you send.</li>
    <li>To follow up after the webinar with materials and answers.</li>
    <li>If you ticked the box for it, to invite you to future webinars and send occasional updates from ${esc(brandList)}. Every such email has an unsubscribe link.</li>
  </ul>
  <p>We do not sell your data.</p>

  <h2>Legal basis</h2>
  <p>We rely on your consent. You can withdraw it at any time by writing to <a href="mailto:contact@veleci.com">contact@veleci.com</a> or, for invitations and updates, by using the unsubscribe link. Withdrawing does not affect what we did before.</p>

  <h2>Who receives it</h2>
  <ul>
    <li>Authorised staff of the organisers, on a need-to-know basis.</li>
    <li>Cloudflare, Inc., which hosts the registration page and database (stored in Western Europe) and provides bot protection.</li>
    <li>Zoom Video Communications, Inc., which handles webinar registration, sends the Zoom link and runs the webinar under its own privacy policy.</li>
  </ul>

  <h2>International transfers</h2>
  <p>The organisers are based in the United Arab Emirates. Your data is stored in Western Europe and accessed from the UAE and Europe. Our service providers are contractually bound to protect it.</p>

  <h2>How long we keep it</h2>
  <p>We delete registration details 12 months after the webinar and keep only anonymous totals. If you asked for invitations and updates, we keep your name and email for that purpose until you unsubscribe.</p>

  <h2>Your rights</h2>
  <p>Depending on the law that applies to you, you can ask us to give you a copy of your data, correct it, delete it, restrict or object to its use, or transfer it. Write to <a href="mailto:contact@veleci.com">contact@veleci.com</a> and we will reply within 30 days. You can also complain to the data protection authority where you live or work; in the UAE, this is the UAE Data Office.</p>

  <h2>Security</h2>
  <p>Registrations can be viewed only by named people who sign in with a one-time code. All traffic is encrypted. The page uses no analytics and no advertising or tracking cookies.</p>

  <h2>Changes</h2>
  <p>If we change this notice, we will publish the new version here with its date.</p>

  <a class="back" href="/${esc(ev.slug)}">← Back to the webinar</a>
</main>
</div>
</body>
</html>
`;
}
