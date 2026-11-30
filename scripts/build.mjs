import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { LANGS, T, X } from '../src/i18n.mjs';
const data = JSON.parse(await readFile('data/models.json', 'utf8'));
const OUT = 'public';
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const GB = b => b / 1e9;
const now = Date.now();
const models = data.models.map((m, i) => {
  const est = GB(m.rec.size) * 1.2;
  const fit = est <= 3.5 ? 'phone' : est <= 6 ? 'l8' : est <= 12 ? 'l16' : 'big';
  return { ...m, est, fit, isNew: now - new Date(m.created) < 30 * 864e5 };
});
const mslug = id => id.replace(/[^A-Za-z0-9._-]+/g, '--');

const SITE = 'https://siinxu.github.io/local-model-lab';

const css = await readFile('src/style.css', 'utf8');
const js = await readFile('src/app.js', 'utf8');
await mkdir(`${OUT}/assets`, { recursive: true });
await writeFile(`${OUT}/assets/style.css`, css); await writeFile(`${OUT}/assets/app.js`, js);
const VER = Date.now().toString(36);


for (const [slug, code, auto] of LANGS) {
  const t = { ...T[slug], ...X[slug] };
  const nf = new Intl.NumberFormat(code, { maximumFractionDigits: 1 });
  const cf = new Intl.NumberFormat(code, { notation: 'compact', maximumFractionDigits: 1 });
  const df = new Intl.DateTimeFormat(code, { year: 'numeric', month: 'short', day: 'numeric' });
  const dtf = new Intl.DateTimeFormat(code, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });
  const fitLabel = { phone: t.fitPhone, l8: t.fit8, l16: t.fit16, big: t.fitBig };
  const cards = models.map((m, i) => `
<article class="card" data-id="${esc(m.id)}" data-fit="${m.fit}" data-perm="${m.permissive ? 1 : 0}" data-dl="${m.downloads}" data-created="${esc(m.created)}" data-size="${m.rec.size}" data-q="${esc((m.id + ' ' + (m.arch || '') + ' ' + m.license).toLowerCase())}">
  <div class="card-top"><span class="no">#${String(i + 1).padStart(3, '0')}</span>${m.isNew ? `<span class="tag new">${esc(t.newB)}</span>` : ''}${m.vision ? `<span class="tag">${esc(t.vision)}</span>` : ''}</div>
  <h3 class="name"><a class="stretch" href="m/${mslug(m.id)}/" aria-haspopup="dialog">${esc(m.name)}</a></h3>
  <p class="author">${esc(m.author)}${m.arch ? ` · <span class="mono">${esc(m.arch)}</span>` : ''}</p>
  <dl class="specs">
    <div><dt>${esc(t.params)}</dt><dd>${nf.format(m.params / 1e9)}B</dd></div>
    <div><dt>${esc(t.quant)}</dt><dd class="mono">${esc(m.rec.q)}</dd></div>
    <div><dt>${esc(t.file)}</dt><dd>${nf.format(GB(m.rec.size))} GB</dd></div>
    <div><dt>${esc(t.ram)}</dt><dd>≈ ${nf.format(m.est)} GB</dd></div>
  </dl>
  <div class="bar" role="img" aria-label="${esc(t.mem)}: ≈ ${nf.format(m.est)} GB"><span style="width:${Math.min(100, m.est / 16 * 100).toFixed(1)}%"></span><i style="left:25%"></i><i style="left:50%"></i></div>
  <div class="card-foot"><span class="fit fit-${m.fit}">${esc(fitLabel[m.fit])}</span><span class="lic">${esc(m.license)}</span></div>
  <p class="meta">${esc(t.created)} ${esc(df.format(new Date(m.created)))} · ${esc(cf.format(m.downloads))} ${esc(t.downloads)}</p>
</article>`).join('');
  const langLinks = LANGS.map(([s, c, a]) => `<a href="../${s}/" hreflang="${c}" lang="${c}"${s === slug ? ' aria-current="true"' : ''}>${a}</a>`).join('');
  const alt = LANGS.map(([s, c]) => `<link rel="alternate" hreflang="${c}" href="${SITE}/${s}/">`).join('');
  const strings = { ...t, fitLabel, code };
  const isCJK = /^(zh|ja|ko)/.test(slug);
  const head = (title, desc, canon, depth) => { const up = '../'.repeat(depth); return `<!doctype html>
<html lang="${code}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta name="robots" content="index,follow,noai,noimageai">
<link rel="canonical" href="${SITE}/${canon}">${LANGS.map(([s, c]) => `<link rel="alternate" hreflang="${c}" href="${SITE}/${canon.replace(/^[^/]+/, s)}">`).join('')}
<meta name="theme-color" content="#0a1a13">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='7' y='3' width='18' height='26' rx='3' fill='none' stroke='%23c6ff3d' stroke-width='2'/%3E%3Ccircle cx='16' cy='16' r='4' fill='%23c6ff3d'/%3E%3C/svg%3E">
<script>try{var th=localStorage.getItem('lml-theme');if(th)document.documentElement.dataset.theme=th}catch(e){}</script>
<link rel="stylesheet" href="${up}../assets/style.css?v=${VER}"><script defer src="https://stats.incidental.site/events.js" data-site="local"></script></head>
<body class="${isCJK ? 'cjk' : ''}">
<a class="skip" href="#main">${esc(t.all)}</a>
<header class="top"><div class="wrap top-in">
  <a class="brand" href="${up || './'}"><span class="brand-mark" aria-hidden="true">&gt;_</span>${esc(t.brand)}</a>
  <div class="top-tools">
    <details class="langs"><summary aria-label="${esc(t.lang)}">${esc(auto)}</summary><nav>${langLinksAt(up, canon)}</nav></details>
    <button class="theme" type="button" aria-label="Light / dark">◐</button>
  </div>
</div></header>`; };
  const foot = (up, canon) => `<footer class="foot"><div class="wrap"><nav class="foot-langs" aria-label="${esc(t.lang)}">${langLinksAt(up, canon)}</nav><p>${esc(t.foot)}</p></div></footer>`;
  const langLinksAt = (up, canon) => LANGS.map(([s, c, a]) => `<a href="${up}../${canon.replace(/^[^/]+/, s)}" hreflang="${c}" lang="${c}"${s === slug ? ' aria-current="true"' : ''}>${a}</a>`).join('');
  const detail = (m) => `<article class="detail" data-id="${esc(m.id)}">
  <p class="kicker">${esc(m.author)}${m.arch ? ' · ' + esc(m.arch) : ''}</p>
  <h1 id="m-title">${esc(m.name)}</h1>
  <p class="d-tags"><span class="fit fit-${m.fit}">${esc(fitLabel[m.fit])}</span>${m.vision ? `<span class="tag">${esc(t.vision)}</span>` : ''}<a class="lic" href="${esc(m.licenseLink || `https://huggingface.co/${m.id}`)}" target="_blank" rel="noopener">${esc(t.license)}: ${esc(m.license)}</a></p>
  <dl class="d-grid">
    <div><dt>${esc(t.params)}</dt><dd>${nf.format(m.params / 1e9)}B</dd></div>
    <div><dt>${esc(t.quant)}</dt><dd class="mono">${esc(m.rec.q)}</dd></div>
    <div><dt>${esc(t.file)}</dt><dd>${nf.format(GB(m.rec.size))} GB</dd></div>
    <div><dt>${esc(t.ram)}</dt><dd>≈ ${nf.format(m.est)} GB</dd></div>
    ${m.ctx ? `<div><dt>${esc(t.ctx)}</dt><dd>${nf.format(m.ctx)}</dd></div>` : ''}
    <div><dt>${esc(t.downloads)}</dt><dd>${esc(cf.format(m.downloads))}</dd></div>
    <div><dt>${esc(t.created)}</dt><dd>${esc(df.format(new Date(m.created)))}</dd></div>
    <div><dt>${esc(t.updated)}</dt><dd>${esc(df.format(new Date(m.modified)))}</dd></div>
  </dl>
  <h2>${esc(t.run)}</h2>
  ${[['Ollama', `ollama run hf.co/${m.id}:${m.rec.q}`], ['llama.cpp', `llama-server -hf ${m.id}:${m.rec.q}`]].map(([k, c]) => `<div class="cmd"><span class="cmd-k">${k}</span><code>${esc(c)}</code><button type="button" class="copy" data-copy="${esc(c)}">${esc(t.copy)}</button></div>`).join('')}
  <h2>${esc(t.quants)}</h2>
  <ul class="quants">${m.quants.map(q => `<li${q.q === m.rec.q ? ' class="on"' : ''}><span class="mono">${esc(q.q)}</span><span>${nf.format(GB(q.size))} GB</span></li>`).join('')}</ul>
  <p class="note">${esc(t.estNote)}</p><p class="note">${esc(t.speedNote)}</p>
  ${m.base ? `<p class="note">${esc(t.base)}: <a href="https://huggingface.co/${esc(m.base)}" target="_blank" rel="noopener">${esc(m.base)}</a></p>` : ''}
  <p class="d-links"><a class="full" href="https://huggingface.co/${esc(m.id)}" target="_blank" rel="noopener">${esc(t.hf)} ↗</a></p>
</article>`;
  for (const m of models) {
    const ms = mslug(m.id);
    await mkdir(`${OUT}/${slug}/m/${ms}`, { recursive: true });
    await writeFile(`${OUT}/${slug}/m/${ms}/index.html`, head(`${m.name} · ${t.brand}`, `${m.id} · ${t.params} ${nf.format(m.params / 1e9)}B · ${m.rec.q} · ${t.license}: ${m.license}`, `${slug}/m/${ms}/`, 2) + `<main id="main" class="wrap page"><p><a class="back" href="../../">← ${esc(t.brand)}</a></p>${detail(m)}</main>` + foot('../../', `${slug}/m/${ms}/`) + `<script src="../../../assets/app.js?v=${VER}"></script></body></html>`);
  }
  const html = head(t.title, t.lede, `${slug}/`, 0) + `
<main id="main">
<section class="hero wrap">
  <div class="hero-text">
    <p class="prompt"><span class="ps">lml@local:~$</span> scan --params "&lt;=9.5B" --license explicit<span class="cur" aria-hidden="true"></span></p>
    <h1>${esc(t.h1)}</h1>
    <p class="lede">${esc(t.lede)}</p>
  </div>
  <aside class="status" aria-label="${esc(t.st)}">
    <p class="status-h">// ${esc(t.st)} <span class="led" aria-hidden="true"></span></p>
    <dl>
      <div><dt>${esc(t.stModels)}</dt><dd>${models.length}</dd></div>
      <div><dt>${esc(t.stPhone)}</dt><dd>${models.filter(m => m.fit === 'phone').length}</dd></div>
      <div><dt>${esc(t.stPerm)}</dt><dd>${models.filter(m => m.permissive).length}</dd></div>
      <div><dt>${esc(t.stSched)}</dt><dd>${esc(t.hourly)}</dd></div>
      <div><dt>${esc(t.stSrc)}</dt><dd><a href="https://huggingface.co/models?library=gguf" target="_blank" rel="noopener">huggingface.co/api</a></dd></div>
      <div class="upd"><dt>${esc(t.last)}</dt><dd><time class="rel" datetime="${data.generated}" title="${esc(dtf.format(new Date(data.generated)))} UTC">${esc(dtf.format(new Date(data.generated)))} UTC</time></dd></div>
    </dl>
  </aside>
</section>
<section class="controls wrap" aria-label="Filter">
  <label class="search"><input id="q" type="search" placeholder="${esc(t.search)}" aria-label="${esc(t.search)}"></label>
  <div class="chips" role="group" id="dev">
    <button type="button" data-v="all" aria-pressed="true">${esc(t.devAll)}</button>
    <button type="button" data-v="phone" aria-pressed="false">${esc(t.devPhone)}</button>
    <button type="button" data-v="l8" aria-pressed="false">${esc(t.dev8)}</button>
    <button type="button" data-v="l16" aria-pressed="false">${esc(t.dev16)}</button>
  </div>
  <div class="selects">
    <select id="lic" aria-label="${esc(t.license)}"><option value="all">${esc(t.licAll)}</option><option value="perm">${esc(t.licPerm)}</option></select>
    <select id="sort" aria-label="Sort"><option value="dl">${esc(t.sortDl)}</option><option value="new">${esc(t.sortNew)}</option><option value="small">${esc(t.sortSmall)}</option></select>
  </div>
  <p class="count" id="count" aria-live="polite"></p>
</section>
<section class="grid wrap" id="list">${cards}</section>
<p class="empty wrap" id="empty" hidden>${esc(t.none)}</p>
<section class="method wrap"><h2>${esc(t.srcT)}</h2><ol><li>${esc(t.src1)}</li><li>${esc(t.src2)}</li><li>${esc(t.estNote)}</li><li>${esc(t.speedNote)}</li><li>${esc(t.src3)}</li></ol></section>
</main>
` + foot('', `${slug}/`) + `
<div class="modal" id="modal" hidden><div class="backdrop" data-close></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="m-title" tabindex="-1"><button class="x" type="button" data-close aria-label="${esc(t.close)}">×</button><div id="m-body"></div></div></div>
<script>window.LML=${JSON.stringify({ copied: t.copied, copy: t.copy, count: t.count, code })};</script>
<script src="../assets/app.js?v=${VER}"></script>
</body></html>`;
  await mkdir(`${OUT}/${slug}`, { recursive: true });
  await writeFile(`${OUT}/${slug}/index.html`, html);
}
const map = JSON.stringify(Object.fromEntries(LANGS.map(([s, c]) => [c.toLowerCase(), s])));
await writeFile(`${OUT}/index.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Local Model Lab</title><link rel="canonical" href="${SITE}/en/">
<script>(function(){var m=${map};var l=(navigator.languages||[navigator.language||'en']);for(var i=0;i<l.length;i++){var x=l[i].toLowerCase();if(/^zh-(tw|hk|mo)|hant/.test(x)){location.replace('zh-tw/');return}if(/^zh/.test(x)){location.replace('zh-cn/');return}var b=x.split('-')[0];for(var k in m){if(k.split('-')[0]===b){location.replace(m[k]+'/');return}}}location.replace('en/')})();</script></head>
<body><ul>${LANGS.map(([s, c, a]) => `<li><a href="${s}/" lang="${c}">${a}</a></li>`).join('')}</ul></body></html>`);
await writeFile(`${OUT}/.nojekyll`, '');
await writeFile(`${OUT}/robots.txt`, 'User-agent: GPTBot\nUser-agent: ChatGPT-User\nUser-agent: OAI-SearchBot\nUser-agent: CCBot\nUser-agent: ClaudeBot\nUser-agent: Claude-Web\nUser-agent: anthropic-ai\nUser-agent: Bytespider\nUser-agent: Google-Extended\nUser-agent: Applebot-Extended\nUser-agent: PerplexityBot\nUser-agent: Meta-ExternalAgent\nUser-agent: FacebookBot\nUser-agent: Amazonbot\nUser-agent: Diffbot\nUser-agent: omgili\nUser-agent: ImagesiftBot\nUser-agent: cohere-ai\nUser-agent: Timpibot\nUser-agent: YouBot\nUser-agent: AI2Bot\nUser-agent: Scrapy\nDisallow: /\n\nUser-agent: Googlebot\nUser-agent: Bingbot\nAllow: /\n\nUser-agent: *\nAllow: /\n');
console.log('built', LANGS.length, 'locales,', models.length, 'models');
