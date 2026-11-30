import { readFile, writeFile, mkdir, rm, copyFile } from 'node:fs/promises';
import { LANGS, T, X } from '../src/i18n.mjs';
import { Y } from '../src/i18n2.mjs';
const data = JSON.parse(await readFile('data/models.json', 'utf8'));
let lb = { scores: {}, sourceModified: null, source: 'https://huggingface.co/datasets/open-llm-leaderboard/contents' };
try { lb = JSON.parse(await readFile('data/leaderboard.json', 'utf8')); } catch {}
const OUT = 'public', SITE = 'https://siinxu.github.io/local-model-lab';
await rm(OUT, { recursive: true, force: true });
await mkdir(`${OUT}/assets`, { recursive: true });
const css = await readFile('src/style.css', 'utf8'), js = await readFile('src/app.js', 'utf8');
await writeFile(`${OUT}/assets/style.css`, css); await writeFile(`${OUT}/assets/app.js`, js);
await copyFile('src/img/hero.webp', `${OUT}/assets/hero.webp`); await writeFile(`${OUT}/assets/fx.js`, await readFile('src/fx.js', 'utf8'));
const VER = Date.now().toString(36);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const GB = b => b / 1e9, now = Date.now();
const mslug = id => id.replace(/[^A-Za-z0-9._-]+/g, '--');
const models = data.models.map(m => {
  const est = GB(m.rec.size) * 1.2;
  const fit = est <= 3.5 ? 'phone' : est <= 6 ? 'l8' : est <= 12 ? 'l16' : 'big';
  const key = [(m.base || '').toLowerCase(), m.id.toLowerCase().replace(/-gguf$/, '')].find(k => k && lb.scores[k]);
  return { ...m, est, fit, slug: mslug(m.id), bench: key ? { ...lb.scores[key], matched: lb.scores[key].name } : null, isNew: now - new Date(m.created) < 14 * 864e5 };
});
const lbDate = lb.sourceModified ? lb.sourceModified.slice(0, 10) : '2025-03-20';
// deterministic die-art per model (self-made generative illustration)
function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function die(m) {
  let h = hash(m.id); const r = () => (h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0, (h & 0xffff) / 0xffff);
  const cols = ['var(--a1)', 'var(--a2)', 'var(--a3)'], cells = [];
  const n = 6, sz = 100 / n;
  for (let y = 0; y < 4; y++) for (let x = 0; x < n; x++) { const v = r(); if (v < 0.35) continue; cells.push(`<rect x="${(x * sz + 1.2).toFixed(1)}" y="${(y * 25 + 1.5).toFixed(1)}" width="${(sz - 2.4).toFixed(1)}" height="22" rx="2.5" fill="${cols[Math.floor(r() * 3)]}" opacity="${(0.25 + v * 0.75).toFixed(2)}"/>`); }
  return `<svg class="die" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${cells.join('')}</svg>`;
}
const OS = m => [
  ['macOS', [`brew install ollama`, `ollama run hf.co/${m.id}:${m.rec.q}`], [`brew install llama.cpp`, `llama-server -hf ${m.id}:${m.rec.q}`]],
  ['Windows', [`winget install Ollama.Ollama`, `ollama run hf.co/${m.id}:${m.rec.q}`], [`winget install llama.cpp`, `llama-server -hf ${m.id}:${m.rec.q}`]],
  ['Linux', [`curl -fsSL https://ollama.com/install.sh | sh`, `ollama run hf.co/${m.id}:${m.rec.q}`], [`brew install llama.cpp`, `llama-server -hf ${m.id}:${m.rec.q}`]],
];
const BK = [['ifeval', 'IFEval'], ['bbh', 'BBH'], ['math', 'MATH Lvl 5'], ['gpqa', 'GPQA'], ['musr', 'MuSR'], ['mmlupro', 'MMLU-PRO']];

for (const [slug, code, auto] of LANGS) {
  const t = { ...T[slug], ...X[slug], ...Y[slug] }; t.detected = t.detected.replace(/\s*[（(][^）)]*[）)]/, '');
  const nf = new Intl.NumberFormat(code, { maximumFractionDigits: 1 });
  const cf = new Intl.NumberFormat(code, { notation: 'compact', maximumFractionDigits: 1 });
  const df = new Intl.DateTimeFormat(code, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
  const dtf = new Intl.DateTimeFormat(code, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });
  const fitLabel = { phone: t.fitPhone, l8: t.fit8, l16: t.fit16, big: t.fitBig };
  const isCJK = /^(zh|ja|ko)/.test(slug);
  const langLinksAt = (up, canon) => LANGS.map(([s, c, a]) => `<a href="${up}../${canon.replace(/^[^/]+/, s)}" hreflang="${c}" lang="${c}"${s === slug ? ' aria-current="true"' : ''}>${a}</a>`).join('');
  const head = (title, desc, canon, depth, nav) => { const up = '../'.repeat(depth); return `<!doctype html>
<html lang="${code}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta name="robots" content="index,follow,noai,noimageai">
<link rel="canonical" href="${SITE}/${canon}">${LANGS.map(([s, c]) => `<link rel="alternate" hreflang="${c}" href="${SITE}/${canon.replace(/^[^/]+/, s)}">`).join('')}
<meta name="theme-color" content="#060505"><meta property="og:image" content="${SITE}/assets/hero.webp">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23060505'/%3E%3Crect x='9' y='9' width='14' height='14' rx='3' fill='%23ff4d1f'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,600;0,800;0,900;1,800&family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;600&display=swap">
<script>try{var th=localStorage.getItem('lml-theme');if(th)document.documentElement.dataset.theme=th}catch(e){}</script>
<link rel="stylesheet" href="${up}../assets/style.css?v=${VER}"><script defer src="https://stats.incidental.site/events.js" data-site="local"></script></head>
<body class="${isCJK ? 'cjk' : ''} ${slug}">
<a class="skip" href="#main">${esc(t.all)}</a>
<header class="top"><div class="wrap top-in">
  <a class="brand" href="${up || './'}"><span class="brand-mark" aria-hidden="true"><i></i></span><span>${esc(t.brand)}</span></a>
  ${nav ? `<nav class="nav" aria-label="Sections"><a href="#run">${esc(t.wir)}</a><a href="#picks">${esc(t.picks.split(/[（(]/)[0].trim())}</a><a href="#rank">${esc(t.viewRank)}</a><a href="#catalog">${esc(t.stModels)}</a><a href="#try">${esc(t.demoT)}</a></nav>` : ''}
  <div class="top-tools">
    <details class="langs"><summary aria-label="${esc(t.lang)}">${esc(auto)}</summary><nav>${langLinksAt(up, canon)}</nav></details>
    <button class="theme" type="button" aria-label="Light / dark"><span aria-hidden="true">◐</span></button>
  </div>
</div></header>`; };
  const foot = (up, canon) => `<footer class="foot"><div class="wrap"><nav class="foot-langs" aria-label="${esc(t.lang)}">${langLinksAt(up, canon)}</nav><p>${esc(t.foot)}</p></div></footer>`;
  const benchBlock = m => m.bench ? `<div class="bench"><div class="bench-avg"><b>${nf.format(m.bench.avg)}</b><span>${esc(t.colScore)}</span></div><ul>${BK.map(([k, l]) => `<li><span>${l}</span><i><em style="width:${Math.max(0, Math.min(100, m.bench[k] || 0))}%"></em></i><b>${m.bench[k] == null ? '—' : nf.format(m.bench[k])}</b></li>`).join('')}</ul><p class="note">${esc(t.benchSrc.replace('{d}', df.format(new Date(lbDate))))} <a href="https://huggingface.co/datasets/open-llm-leaderboard/contents" target="_blank" rel="noopener">open-llm-leaderboard/contents ↗</a> · ${esc(t.benchDate)}: ${esc(m.bench.date || '—')} · ${esc(m.bench.matched)}</p></div>` : `<p class="note">— ${esc(t.benchSrc.replace('{d}', df.format(new Date(lbDate))))}</p>`;
  const detail = m => `<article class="detail" data-id="${esc(m.id)}">
  <div class="d-hero" style="--t:${Math.min(1, m.params / 9.5e9).toFixed(3)}"><span class="d-num" aria-hidden="true">${nf.format(m.params / 1e9)}B</span><div class="d-hero-in">${m.avatar ? `<img class="av" src="${esc(m.avatar)}" alt="" width="44" height="44" loading="lazy" referrerpolicy="no-referrer">` : ''}<div><p class="eyebrow">${esc(m.author)}${m.arch ? ' · ' + esc(m.arch) : ''}</p><h1 id="m-title">${esc(m.name)}</h1></div></div></div>
  <p class="d-tags"><span class="pill fit-${m.fit}">${esc(fitLabel[m.fit])}</span>${m.vision ? `<span class="pill">${esc(t.vision)}</span>` : ''}<a class="pill lic" href="${esc(m.licenseLink || `https://huggingface.co/${m.id}`)}" target="_blank" rel="noopener">${esc(t.license)}: ${esc(m.license)}</a><button type="button" class="pill cmp-btn" data-cmp="${esc(m.slug)}">＋ ${esc(t.addCmp)}</button></p>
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
  <h2>${esc(t.benchT)}</h2>${benchBlock(m)}
  <h2>${esc(t.install)}</h2>
  <div class="os" role="tablist">${OS(m).map(([os], i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-os="${os}">${os}</button>`).join('')}</div>
  ${OS(m).map(([os, ol, lc], i) => `<div class="os-pane" data-os="${os}"${i ? ' hidden' : ''}>${[['Ollama', ol], ['llama.cpp', lc]].map(([k, cmds]) => `<div class="cmd"><span class="cmd-k">${k}</span><code>${cmds.map(esc).join('\n')}</code><button type="button" class="copy" data-copy="${esc(cmds.join('\n'))}">${esc(t.copy)}</button></div>`).join('')}</div>`).join('')}
  <h2>${esc(t.quants)}</h2>
  <ul class="quants">${m.quants.map(q => `<li${q.q === m.rec.q ? ' class="on"' : ''}><span class="mono">${esc(q.q)}</span><span>${nf.format(GB(q.size))} GB</span></li>`).join('')}</ul>
  <p class="note">${esc(t.estNote)}</p><p class="note">${esc(t.speedNote)}</p>
  ${m.base ? `<p class="note">${esc(t.base)}: <a href="https://huggingface.co/${esc(m.base)}" target="_blank" rel="noopener">${esc(m.base)}</a></p>` : ''}
  <p class="d-links"><a class="full" href="https://huggingface.co/${esc(m.id)}" target="_blank" rel="noopener">${esc(t.hf)} ↗</a></p>
</article>`;
  for (const m of models) {
    await mkdir(`${OUT}/${slug}/m/${m.slug}`, { recursive: true });
    await writeFile(`${OUT}/${slug}/m/${m.slug}/index.html`, head(`${m.name} · ${t.brand}`, `${m.id} · ${t.params} ${nf.format(m.params / 1e9)}B · ${m.rec.q} · ${t.license}: ${m.license}`, `${slug}/m/${m.slug}/`, 2, false) + `<main id="main" class="wrap page"><p><a class="back" href="../../">← ${esc(t.brand)}</a></p>${detail(m)}</main>` + foot('../../', `${slug}/m/${m.slug}/`) + `<script>window.LML=${JSON.stringify({ copied: t.copied, code })};</script><script src="../../../assets/app.js?v=${VER}"></script></body></html>`);
  }
  const C = models.map(m => ({ s: m.slug, n: m.name, a: m.author, av: m.avatar, p: +(m.params / 1e9).toFixed(2), q: m.rec.q, sz: +GB(m.rec.size).toFixed(2), e: +m.est.toFixed(2), lic: m.license, pm: m.permissive ? 1 : 0, dl: m.downloads, lk: m.likes, cr: m.created.slice(0, 10), v: m.vision ? 1 : 0, c: m.code ? 1 : 0, ml: (m.langs || 0) >= 5 ? 1 : 0, nw: m.isNew ? 1 : 0, ar: m.arch, b: m.bench ? Object.fromEntries([['avg', m.bench.avg], ...BK.map(([k]) => [k, m.bench[k]])]) : null }));
  const S = { ...t, fitLabel, code, lbDate: df.format(new Date(lbDate)) };
  const nb = models.filter(m => m.bench).length;
  const newest = [...models].sort((a, b) => b.created < a.created ? -1 : 1)[0];
  const html = head(t.title, t.lede, `${slug}/`, 0, true) + `
<main id="main">
<section class="hero" id="hero">
  <canvas id="heat" aria-hidden="true"></canvas>
  <div class="hero-fallback" aria-hidden="true"></div>
  <div class="hero-vig" aria-hidden="true"></div>
  <div class="wrap hero-in">
    <p class="prompt"><span class="dot"></span><span class="ps">lml@local</span><span class="pd">:~$</span> scan --params "&lt;=9.5B" --license explicit<span class="cur" aria-hidden="true"></span></p>
    <h1 class="mega"><span class="ln"><span>${esc(t.h1)}</span></span></h1>
    <p class="lede">${esc(t.lede)}</p>
    <div class="hero-cta"><a class="btn primary magnet" href="#run"><span>${esc(t.wir)}</span><i aria-hidden="true">→</i></a><a class="btn glass magnet" href="#rank"><span>${esc(t.viewRank)}</span></a></div>
  </div>
  <div class="hero-live glass" aria-hidden="true"><i class="led"></i><span><time class="rel" datetime="${data.generated}">${esc(dtf.format(new Date(data.generated)))}</time></span><b>${models.length}</b></div>
  <a class="scrollcue" href="#stats" aria-label="${esc(t.st)}"><span></span></a>
</section>
<section class="band wrap" id="stats" aria-label="${esc(t.st)}">
  <div class="stat big"><span class="k">${esc(t.stModels)}</span><b data-count="${models.length}">${models.length}</b><span class="s">${esc(t.stSrc)}: huggingface.co/api</span></div>
  <div class="stat"><span class="k">${esc(t.stPhone)}</span><b data-count="${models.filter(m => m.fit === 'phone').length}">${models.filter(m => m.fit === 'phone').length}</b></div>
  <div class="stat"><span class="k">${esc(t.benchT)}</span><b data-count="${nb}">${nb}</b><span class="s">Open LLM Leaderboard</span></div>
  <div class="stat"><span class="k">${esc(t.stPerm)}</span><b data-count="${models.filter(m => m.permissive).length}">${models.filter(m => m.permissive).length}</b></div>
  <div class="stat live"><span class="k"><i class="led"></i>${esc(t.last)}</span><b><time class="rel" datetime="${data.generated}" title="${esc(dtf.format(new Date(data.generated)))} UTC">${esc(dtf.format(new Date(data.generated)))}</time></b><span class="s">${esc(t.stSched)}: ${esc(t.hourly)}</span></div>
</section>
<div class="marquee" aria-hidden="true"><div class="track">${(() => { const items = [...models].sort((a, b) => b.created < a.created ? -1 : 1).slice(0, 14).map(m => `<span class="mq"><em>${esc(t.newB)}</em>${esc(m.name)}<small>${nf.format(m.params / 1e9)}B · ${nf.format(m.est)} GB</small></span>`).join('<i>✦</i>'); return items + '<i>✦</i>' + items + '<i>✦</i>'; })()}</div></div>
<section id="run" class="panel wrap reveal">
  <div class="panel-h"><p class="eyebrow">01</p><h2>${esc(t.wir)}</h2><p class="sub" id="detect"></p></div>
  <div class="wir">
    <div class="seg" role="group" aria-label="${esc(t.device)}" id="devkind">
      <button type="button" data-k="auto" aria-pressed="true">${esc(t.auto)}</button><button type="button" data-k="phone" aria-pressed="false">${esc(t.phone)}</button><button type="button" data-k="laptop" aria-pressed="false">${esc(t.laptop)}</button><button type="button" data-k="mac" aria-pressed="false">${esc(t.mac)}</button>
    </div>
    <div class="ramrow"><label for="ram">${esc(t.customRam)}</label><input id="ram" type="range" min="2" max="128" step="1" value="16"><output id="ramv">16 GB</output><div class="presets" id="presets"></div></div>
    <div class="meter"><svg class="gauge" viewBox="0 0 220 130" aria-hidden="true"><defs><linearGradient id="gg" x1="0" x2="1"><stop offset="0" stop-color="#ffd166"/><stop offset=".55" stop-color="#ff8a1f"/><stop offset="1" stop-color="#ff3b1f"/></linearGradient></defs><path class="g-bg" d="M20 120 A90 90 0 0 1 200 120" pathLength="100"/><path id="gaugearc" class="g-fg" d="M20 120 A90 90 0 0 1 200 120" pathLength="100" stroke-dasharray="0 100"/></svg><div class="gauge-v"><b id="gaugenum">0</b><span>GB</span></div><span id="budgetbar" hidden></span><p id="budget" class="budget"></p></div>
    <div class="tally" id="tally"></div>
  </div>
  <p class="note">${esc(t.heur)}</p>
</section>
<section id="picks" class="wrap reveal">
  <div class="sec-h"><p class="eyebrow">02</p><h2>${esc(t.picks.split(/[（(]/)[0].trim())}</h2><p class="sub">${esc((t.picks.match(/[（(](.*)[）)]/) || [, ""])[1])}</p></div>
  <div class="seg uc" role="group" aria-label="${esc(t.useCase)}" id="uc">${['all', 'chat', 'code', 'vision', 'multi', 'tiny'].map((u, i) => `<button type="button" data-u="${u}" aria-pressed="${i === 0}">${esc(t['uc_' + u])}</button>`).join('')}</div>
  <div class="bento" id="bento"></div>
  <p class="note">${esc(t.ucNote)}</p>
</section>
<section id="rank" class="wrap reveal">
  <div class="sec-h"><p class="eyebrow">03</p><h2>${esc(t.viewRank)}</h2><p class="sub">${esc(t.benchCov.replace('{n}', nb))}</p></div>
  <div class="seg" role="group" aria-label="${esc(t.rankBy)}" id="rankby"><button type="button" data-r="score" aria-pressed="true">${esc(t.colScore)}</button><button type="button" data-r="pergb" aria-pressed="false">${esc(t.colPerGB)}</button><button type="button" data-r="dl" aria-pressed="false">${esc(t.downloads)}</button><button type="button" data-r="lk" aria-pressed="false">${esc(t.likes)}</button></div>
  <div class="podium" id="podium"></div><ol class="rank" id="ranklist"></ol>
  <p class="note">${esc(t.benchSrc.replace('{d}', S.lbDate))} <a href="https://huggingface.co/datasets/open-llm-leaderboard/contents" target="_blank" rel="noopener">huggingface.co/datasets/open-llm-leaderboard/contents ↗</a></p>
</section>
<section id="catalog" class="wrap reveal">
  <div class="sec-h"><p class="eyebrow">04</p><h2>${esc(t.stModels)}</h2></div>
  <div class="filters"><label class="search"><span aria-hidden="true">⌕</span><input id="q" type="search" placeholder="${esc(t.search)}" aria-label="${esc(t.search)}"></label>
  <select id="lic" aria-label="${esc(t.license)}"><option value="all">${esc(t.licAll)}</option><option value="perm">${esc(t.licPerm)}</option></select>
  <select id="sort" aria-label="${esc(t.rankBy)}"><option value="dl">${esc(t.sortDl)}</option><option value="new">${esc(t.sortNew)}</option><option value="small">${esc(t.sortSmall)}</option><option value="score">${esc(t.colScore)}</option></select></div>
  <p class="count" id="count" aria-live="polite"></p>
  <div id="groups"></div>
  <noscript><ul>${models.map(m => `<li><a href="m/${m.slug}/">${esc(m.id)}</a> — ${esc(m.license)}</li>`).join('')}</ul></noscript>
</section>
<section id="try" class="wrap reveal">
  <div class="demo">
    <div class="demo-copy"><p class="eyebrow">05 · WebGPU</p><h2>${esc(t.demoT)}</h2><p>${esc(t.demoLede)}</p>
      <div class="seg" role="group" aria-label="${esc(t.demoModel)}" id="demomodel"><button type="button" aria-pressed="true" data-id="HuggingFaceTB/SmolLM2-135M-Instruct" data-mb="118" data-mbw="182">SmolLM2-135M</button><button type="button" aria-pressed="false" data-id="HuggingFaceTB/SmolLM2-360M-Instruct" data-mb="273" data-mbw="388">SmolLM2-360M</button></div>
      <p class="note" id="demowarn"></p><p class="note">apache-2.0 · <a href="https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct" target="_blank" rel="noopener">HuggingFaceTB ↗</a> · transformers.js</p>
      <button type="button" class="btn primary" id="demoload">${esc(t.demoLoad)}</button></div>
    <div class="demo-term"><div class="term-h"><i></i><i></i><i></i><span id="demostatus">${esc(t.webgpuN)}</span></div>
      <textarea id="demoin" rows="3" placeholder="${esc(t.demoPh)}" disabled></textarea><button type="button" class="btn primary" id="demorun" disabled>${esc(t.demoRun)}</button><pre id="demoout" aria-live="polite"></pre></div>
  </div>
</section>
<section class="method wrap"><h2>${esc(t.srcT)}</h2><ol><li>${esc(t.src1)}</li><li>${esc(t.src2)}</li><li>${esc(t.estNote)}</li><li>${esc(t.speedNote)}</li><li>${esc(t.src3)}</li></ol></section>
</main>
<div class="tray" id="tray" hidden><div class="tray-in"><span id="traylist"></span><button type="button" class="btn primary" id="trayopen"></button><button type="button" class="btn ghost" id="trayclear">${esc(t.clear)}</button></div></div>
` + foot('', `${slug}/`) + `
<div class="modal" id="modal" hidden><div class="backdrop" data-close></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="m-title" tabindex="-1"><button class="x" type="button" data-close aria-label="${esc(t.close)}">×</button><div id="m-body"></div></div></div>
<script>window.LML=${JSON.stringify({ t: S, m: C }).replace(/</g, '\\u003c')};</script>
<script src="../assets/app.js?v=${VER}"></script><script src="../assets/fx.js?v=${VER}" defer></script>
</body></html>`;
  await mkdir(`${OUT}/${slug}`, { recursive: true });
  await writeFile(`${OUT}/${slug}/index.html`, html);
}
const map = JSON.stringify(Object.fromEntries(LANGS.map(([s, c]) => [c.toLowerCase(), s])));
await writeFile(`${OUT}/index.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Local Model Lab</title><link rel="canonical" href="${SITE}/en/">
<script>(function(){var m=${map};var l=(navigator.languages||[navigator.language||'en']);for(var i=0;i<l.length;i++){var x=l[i].toLowerCase();if(/^zh-(tw|hk|mo)|hant/.test(x)){location.replace('zh-tw/');return}if(/^zh/.test(x)){location.replace('zh-cn/');return}var b=x.split('-')[0];for(var k in m){if(k.split('-')[0]===b){location.replace(m[k]+'/');return}}}location.replace('en/')})();</script></head>
<body><ul>${LANGS.map(([s, c, a]) => `<li><a href="${s}/" lang="${c}">${a}</a></li>`).join('')}</ul></body></html>`);
await writeFile(`${OUT}/.nojekyll`, '');
const bots = ['GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'CCBot', 'ClaudeBot', 'Claude-Web', 'anthropic-ai', 'Bytespider', 'Google-Extended', 'Applebot-Extended', 'PerplexityBot', 'Meta-ExternalAgent', 'FacebookBot', 'Amazonbot', 'Diffbot', 'omgili', 'ImagesiftBot', 'cohere-ai', 'Timpibot', 'YouBot', 'AI2Bot', 'Scrapy'];
await writeFile(`${OUT}/robots.txt`, bots.map(b => `User-agent: ${b}`).join('\n') + '\nDisallow: /\n\nUser-agent: Googlebot\nUser-agent: Bingbot\nAllow: /\n\nUser-agent: *\nAllow: /\n');
console.log('built', LANGS.length, 'locales,', models.length, 'models,', models.filter(m => m.bench).length, 'with benchmarks');
