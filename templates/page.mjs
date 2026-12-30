// Renders one event page from its event.json and the shared design.
import { UI } from "./i18n.mjs";

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Keeps the last two words together ("20 January", "17 ноября").
const nb = (s) => esc(s).replace(/ (?=\S+$)/, "&nbsp;");

export function renderPage(ev, css, { turnstileSitekey, siteUrl }) {
  const ui = UI[ev.lang];
  if (!ui) throw new Error(`${ev.slug}: unknown language "${ev.lang}"`);
  const url = `${siteUrl}/${ev.slug}`;
  const m = ev.meta;
  const ogImage = m.og_image ? `${siteUrl}${m.og_image}` : null;
  const partner = ev.partner_logo
    ? `\n    <span class="lx" aria-hidden="true"></span>\n    <img class="ew" src="${esc(ev.partner_logo.src)}" width="${ev.partner_logo.width}" height="${ev.partner_logo.height}" alt="">`
    : "";
  const t = ev.texts;
  const f = ui.form;

  const programme = ev.programme.map((part, i) => `
    <div class="part p${i + 1}">
      <h3><b>${esc(part.label)}</b>${esc(part.title)}</h3>
      <ol>
${part.items.map((it) => `        <li><span class="n">${esc(it.n)}</span><span><span class="t">${esc(it.title)}</span>${it.desc ? `<span class="d">${esc(it.desc)}</span>` : ""}</span><span class="who">${[].concat(it.who).map(esc).join(",<br>")}</span></li>`).join("\n")}
      </ol>
    </div>`).join("");

  const ogTags = ogImage ? `
<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(m.og_image_alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${esc(ogImage)}">` : `
<meta name="twitter:card" content="summary">`;

  return `<!doctype html>
<html lang="${ui.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(ev.title)}</title>
<meta name="description" content="${esc(m.description)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(m.site_name)}">
<meta property="og:locale" content="${ui.ogLocale}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(m.og_title)}">
<meta property="og:description" content="${esc(m.description)}">${ogTags}
<meta name="twitter:title" content="${esc(m.og_title)}">
<meta name="twitter:description" content="${esc(m.description)}">
<link rel="canonical" href="${esc(url)}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/icon-192.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta name="theme-color" content="#060607">
<meta name="robots" content="noindex, nofollow">
<style>
${css}</style>
</head>
<body>

<div class="page">
<div class="glow top" aria-hidden="true"></div>
<div class="glow bottom" aria-hidden="true"></div>
<header class="wrap masthead">
  <div class="lockup" role="img" aria-label="${esc(m.site_name)}">
    <img class="lv" src="/assets/veleci.webp" width="428" height="86" alt="">${partner}
  </div>
</header>

<main>
  <div class="wrap hero">
    <div class="titleblock">
      <div class="kicker">${esc(t.kicker)}</div>
      <h1><span class="l1">${esc(t.title_lines[0])}</span><span class="l2">${esc(t.title_lines[1])} <span class="sub">${t.subtitle.map((s) => `<span>${esc(s)}</span>`).join("")}</span></span></h1>
    </div>
    <dl class="when${t.times ? " stacked" : ""}">
      <div><dt class="sr">${ui.sr.date}</dt>${t.date_lines ? `<dd class="pair"><span class="big">${esc(t.date_lines[0])}</span><span class="cap">${esc(t.date_lines[1])}</span></dd>` : `<dd>${nb(t.date_short)}</dd>`}</div>
      <div><dt class="sr">${ui.sr.time}</dt>${t.times ? `<dd class="zones">${t.times.map(([h, city]) => `<span class="z"><b>${esc(h)}</b><i>${esc(city)}</i></span>`).join("")}</dd>` : `<dd>${esc(t.time)}${t.tz_label ? ` <span>(${esc(t.tz_label)})</span>` : ""}</dd>`}</div>
      <div><dt class="sr">${ui.sr.format}</dt>${t.format_lines ? `<dd class="pair"><span class="big">${esc(t.format_lines[0])}</span><span class="cap">${esc(t.format_lines[1])}</span></dd>` : `<dd>${esc(t.format)}</dd>`}</div>
    </dl>
    <div class="audience">
      <div class="alabel">${ui.audience}</div>
      <ul>
${t.audience.map((a) => `        <li>${esc(a)}</li>`).join("\n")}
        <li class="plus">${esc(t.audience_plus)}</li>
      </ul>
    </div>
    <div class="cta-row">
      <a class="btn" href="#apply">${ui.apply}</a>
      <p class="note">${esc(t.cta_note)}</p>
    </div>
  </div>

  <section class="wrap" aria-labelledby="t-themes">
    <h2 class="label" id="t-themes">${ui.sections.themes}</h2>
    <div class="split">
      <div class="themes">
        <p class="lead">${esc(t.themes.lead)}</p>
        <ul>
${t.themes.items.map((x) => `          <li>${esc(x)}</li>`).join("\n")}
        </ul>
      </div>
      <div class="rule" aria-hidden="true"></div>
      <div class="aside">
${t.themes.aside.map((x) => `        <p>${esc(x)}</p>`).join("\n")}
      </div>
    </div>
  </section>

  <section class="wrap" aria-labelledby="t-speakers">
    <h2 class="label" id="t-speakers">${ui.sections.speakers}</h2>
    <div class="speakers">
${ev.speakers.map((s) => `      <article class="speaker">
        <h3>${esc(s.name)}</h3>
        <p>${esc(s.bio)}</p>
      </article>`).join("\n")}
    </div>
  </section>

  <section class="wrap" aria-labelledby="t-orgs">
    <h2 class="label" id="t-orgs">${ui.sections.organisers}</h2>
    <div class="orgs">
${ev.organisers.map((o) => `      <article class="org">
        <h3>${esc(o.name)}</h3>
        <a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.url.replace(/^https?:\/\//, ""))}</a>
        <p>${esc(o.text)}</p>
      </article>`).join("\n")}
    </div>
  </section>

  <section class="wrap" aria-labelledby="t-prog">
    <h2 class="label" id="t-prog">${ui.sections.programme}</h2>${programme}
  </section>

  <section class="wrap apply" id="apply" aria-labelledby="t-apply">
    <div class="intro">
      <h2 id="t-apply">${ui.sections.apply}</h2>
      <p>${esc(t.apply_intro)}</p>
      <dl>
        <div><dt>${ui.facts.when}</dt><dd>${esc(t.when_full).replace(/\n/g, "<br>")}</dd></div>
        <div><dt>${ui.facts.where}</dt><dd>${esc(t.where)}</dd></div>
        <div><dt>${ui.facts.language}</dt><dd>${esc(t.language)}</dd></div>
      </dl>
    </div>

    <div>
      <form id="reg" novalidate data-event="${esc(ev.slug)}" data-closes="${esc(ev.closes_at)}">
        <div class="grid2">
          <div class="field full"><label for="f-name">${f.name}</label><input id="f-name" name="name" type="text" autocomplete="name" required maxlength="120"><div class="err" id="e-name"></div></div>
          <div class="field"><label for="f-org">${f.organisation}</label><input id="f-org" name="organisation" type="text" autocomplete="organization" required maxlength="160"><div class="err" id="e-org"></div></div>
          <div class="field"><label for="f-role">${f.position}</label><input id="f-role" name="position" type="text" autocomplete="organization-title" required maxlength="120"><div class="err" id="e-role"></div></div>
          <div class="field"><label for="f-email">${f.email}</label><input id="f-email" name="email" type="email" autocomplete="email" required maxlength="160"><div class="err" id="e-email"></div></div>
          <div class="field"><label for="f-country">${f.country}</label><input id="f-country" name="country" type="text" autocomplete="country-name" required maxlength="80"><div class="err" id="e-country"></div></div>
          <div class="field"><label for="f-source">${f.invited}</label>
            <select id="f-source" name="invited_by" required>
              <option value="">${f.select}</option>
${ev.invited_options.map((o) => `              <option>${esc(o)}</option>`).join("\n")}
            </select><div class="err" id="e-source"></div></div>
          <div class="field"><label for="f-who">${f.who} <span class="opt">${f.optional}</span></label><input id="f-who" name="invited_by_detail" type="text" maxlength="160" placeholder="${f.whoPlaceholder}"></div>
          <div class="field full"><label for="f-q">${f.question} <span class="opt">${f.optional}</span></label><textarea id="f-q" name="question" maxlength="1500"></textarea></div>
          <label class="consent" id="c-wrap" for="f-consent"><input id="f-consent" name="consent" type="checkbox" required>
            <span>${esc(ev.consent_text).replace("{privacy}", `<a href="/${esc(ev.slug)}-privacy" target="_blank" rel="noopener">privacy notice</a>`)}</span></label>${t.privacy_note ? `
          <p class="privacy-note">${esc(t.privacy_note)}</p>` : ""}${ev.marketing_consent_text ? `
          <label class="consent" for="f-mkt"><input id="f-mkt" name="marketing_consent" type="checkbox">
            <span>${esc(ev.marketing_consent_text)}</span></label>` : ""}
          <input type="hidden" name="src" id="f-src">
          <div class="ts" id="ts"></div>
          <div class="submit-row">
            <button class="btn" type="submit" id="f-submit">${f.submit}</button>
            <div class="form-error" id="form-error" role="alert"></div>
          </div>
        </div>
      </form>
      <div class="done" id="closed" hidden>
        <h3>${ui.closed.title}</h3>
        <p>${ui.closed.text}</p>
      </div>
      <div class="done" id="done" hidden tabindex="-1">
        <h3>${ui.done.title}</h3>
        <p>${esc(t.done_text).replace("{email}", '<strong id="done-email"></strong>')}</p>
        <p>${ui.done.spam}</p>
        <div class="demo" id="demo-note" hidden>${ui.done.demo}</div>
      </div>
    </div>
  </section>
</main>

<footer>
  <div class="wrap legal">
    <p class="disclaimer">${esc(ev.legal.disclaimer)}</p>
    <div class="orgs">
${ev.legal.entities.map((e) => `      <p><b>${esc(e.name)}</b><br>${e.lines.map(esc).join("<br>")}</p>`).join("\n")}
    </div>
    <p class="contact">${esc(ev.legal.contact)}${ev.consent_text.includes("{privacy}") ? ` · <a href="/${esc(ev.slug)}-privacy">Privacy notice</a>` : ""}</p>
  </div>
</footer>
</div>

<script>
(function(){
  var MSG=${JSON.stringify({ ...ui.errors, submit: f.submit, sending: f.sending })};
  // Submissions go out only from the production site. Previews and local copies run in demo mode.
  var LIVE = location.hostname==='events.veleci.com' || location.hostname==='localhost' || location.hostname==='127.0.0.1';
  var TS_SITEKEY = ${JSON.stringify(turnstileSitekey)};
  var form=document.getElementById('reg'), err=document.getElementById('form-error'), btn=document.getElementById('f-submit');
  try{ var p=new URLSearchParams(location.search).get('src'); if(p) document.getElementById('f-src').value=p.slice(0,60); }catch(e){}
  if(Date.now()>Date.parse(form.dataset.closes)){ form.hidden=true; var cl=document.getElementById('closed'); if(cl) cl.hidden=false; document.querySelectorAll('a[href="#apply"]').forEach(function(a){a.hidden=true;}); }

  if(LIVE && TS_SITEKEY){
    var s=document.createElement('script'); s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?onload=tsReady&render=explicit'; s.async=true;
    window.tsReady=function(){ window.turnstile.render('#ts',{sitekey:TS_SITEKEY,theme:'dark',language:${JSON.stringify(ui.turnstileLang)}}); };
    document.head.appendChild(s);
  }

  var rules=[['f-name','e-name',MSG.name],['f-org','e-org',MSG.organisation],['f-role','e-role',MSG.position],
             ['f-email','e-email',MSG.email],['f-country','e-country',MSG.country],['f-source','e-source',MSG.invited]];
  function validate(){
    var ok=true, first=null;
    rules.forEach(function(r){
      var el=document.getElementById(r[0]), box=el.closest('.field'), msg=document.getElementById(r[1]), bad=!el.value.trim();
      if(!bad && el.type==='email' && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(el.value.trim())){ bad=true; msg.textContent=MSG.emailBad; }
      else msg.textContent=bad?r[2]:'';
      box.classList.toggle('invalid',bad); if(bad){ok=false; first=first||el;}
    });
    var c=document.getElementById('f-consent'); document.getElementById('c-wrap').classList.toggle('invalid',!c.checked);
    if(!c.checked){ok=false; first=first||c;}
    if(first) first.focus();
    return ok;
  }
  function done(email,demo){
    document.getElementById('done-email').textContent=email;
    document.getElementById('demo-note').hidden=!demo;
    form.hidden=true; var d=document.getElementById('done'); d.hidden=false; d.focus();
  }
  form.addEventListener('submit',function(e){
    e.preventDefault(); err.textContent='';
    if(!validate()){ err.textContent=MSG.fill; return; }
    var data={}; new FormData(form).forEach(function(v,k){ data[k]=typeof v==='string'?v.trim():v; });
    data.consent = document.getElementById('f-consent').checked;
    var mk=document.getElementById('f-mkt'); data.marketing_consent = !!(mk && mk.checked);
    data.event = form.dataset.event;
    if(!LIVE){ done(data.email,true); return; }
    btn.disabled=true; btn.textContent=MSG.sending;
    fetch('/api/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
      .then(function(r){ return r.json().catch(function(){return {};}).then(function(j){ return {ok:r.ok,j:j}; }); })
      .then(function(res){
        if(res.ok){ done(data.email,false); return; }
        err.textContent=res.j.error||MSG.failed;
        if(window.turnstile) try{ window.turnstile.reset('#ts'); }catch(_){}
      })
      .catch(function(){ err.textContent=MSG.offline; })
      .finally(function(){ btn.disabled=false; btn.textContent=MSG.submit; });
  });
  ['input','change'].forEach(function(ev){ form.addEventListener(ev,function(e){ var f=e.target.closest('.field'); if(f && f.classList.contains('invalid') && e.target.value.trim()) f.classList.remove('invalid'); if(e.target.id==='f-consent') document.getElementById('c-wrap').classList.remove('invalid'); }); });
})();
</script>
</body>
</html>
`;
}
