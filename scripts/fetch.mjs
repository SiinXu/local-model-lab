// Fetches small, locally runnable GGUF text models from the public Hugging Face Hub API.
// Only models with an explicit license in their model card metadata are kept.
import { writeFile, mkdir } from 'node:fs/promises';

const API = 'https://huggingface.co/api/models';
const EXP = ['gguf','cardData','downloads','likes','createdAt','lastModified','pipeline_tag'].map(e=>`expand[]=${e}`).join('&');
const AUTHORS = ['ggml-org','unsloth','lmstudio-community','bartowski','Qwen','google','microsoft','ibm-granite','HuggingFaceTB','mistralai','LiquidAI','allenai','nvidia','meta-llama','openbmb','THUDM','zai-org','deepseek-ai','tiiuae','CohereLabs'];
const MAX_PARAMS = 9.5e9, MIN_PARAMS = 1e8;
const BLOCK = /(abliterat|uncensor|nsfw|erotic|lewd|rp-|roleplay|jailbreak|heretic)/i;
const PERMISSIVE = new Set(['apache-2.0','mit','bsd-3-clause','bsd-2-clause','cc-by-4.0','cc0-1.0','openrail','bigscience-openrail-m','creativeml-openrail-m','artistic-2.0','unlicense','isc']);
const QUANT_ORDER = ['Q4_K_M','UD-Q4_K_XL','Q4_K_S','Q4_0','IQ4_XS','IQ4_NL','Q5_K_M','Q8_0','Q6_K','Q3_K_M','MXFP4','F16','BF16'];

async function j(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'local-model-lab/1.0 (+https://github.com/SiinXu/local-model-lab)' } });
      if (r.ok) return r.json();
      if (r.status === 404) return null;
    } catch {}
    await new Promise(r => setTimeout(r, 1500 * (i + 1)));
  }
  return null;
}

const lists = [
  `${API}?filter=gguf&pipeline_tag=text-generation&sort=downloads&limit=400&${EXP}`,
  `${API}?filter=gguf&pipeline_tag=text-generation&sort=trendingScore&limit=200&${EXP}`,
  `${API}?filter=gguf&pipeline_tag=image-text-to-text&sort=downloads&limit=150&${EXP}`,
  ...AUTHORS.map(a => `${API}?author=${a}&filter=gguf&sort=createdAt&limit=60&${EXP}`),
];
const seen = new Map();
for (const u of lists) {
  const arr = await j(u);
  if (!Array.isArray(arr)) { console.warn('list failed', u); continue; }
  for (const m of arr) seen.set(m.id, m);
}
console.log('candidates', seen.size);

const norm = s => s.toLowerCase().split('/').pop().replace(/[-_.]?(gguf|i1|imatrix|instruct|it|chat)$/g,'').replace(/[-_.]?gguf/g,'');
let cands = [];
for (const m of seen.values()) {
  const cd = m.cardData || {};
  const g = m.gguf || {};
  const params = g.total;
  if (!params || params < MIN_PARAMS || params > MAX_PARAMS) continue;
  if (!/^[\x20-\x7e]+$/.test(m.id) || BLOCK.test(m.id)) continue;
  if (!['text-generation','image-text-to-text', undefined].includes(m.pipeline_tag)) continue;
  let lic = Array.isArray(cd.license) ? cd.license[0] : cd.license;
  if (!lic || lic === 'unknown') continue;
  let licName = lic, licLink = cd.license_link || null;
  if (lic === 'other') { if (!cd.license_name) continue; licName = cd.license_name; }
  if (licLink && !/^https?:/.test(licLink)) licLink = `https://huggingface.co/${m.id}/blob/main/${licLink.replace(/^\.?\//,'')}`;
  const base = Array.isArray(cd.base_model) ? cd.base_model[0] : cd.base_model;
  cands.push({ m, lic: licName, licLink, permissive: PERMISSIVE.has(String(lic).toLowerCase()), base: typeof base === 'string' ? base : null, params, key: norm(typeof base === 'string' ? base : m.id) });
}
// one repo per base model: keep most downloaded
const byKey = new Map();
for (const c of cands) { const p = byKey.get(c.key); if (!p || (c.m.downloads || 0) > (p.m.downloads || 0)) byKey.set(c.key, c); }
cands = [...byKey.values()];
const recent = [...cands].sort((a,b)=> new Date(b.m.createdAt) - new Date(a.m.createdAt)).slice(0, 60);
const popular = [...cands].sort((a,b)=> (b.m.downloads||0) - (a.m.downloads||0)).slice(0, 90);
const pick = new Map([...popular, ...recent].map(c => [c.m.id, c]));
console.log('picked', pick.size);

const quantOf = f => { const n = f.replace(/\.gguf$/i,''); const mm = n.match(/((?:UD-)?(?:IQ\d_[A-Z]+|Q\d_K_[A-Z]+|Q\d_K|Q\d_\d|Q\d_[A-Z]+|MXFP4(?:_MOE)?|F16|BF16|F32))$/i); return mm ? mm[1].toUpperCase() : null; };
const out = [];
const items = [...pick.values()];
let idx = 0;
async function worker() {
  while (idx < items.length) {
    const c = items[idx++];
    const tree = await j(`https://huggingface.co/api/models/${c.m.id}/tree/main`);
    if (!Array.isArray(tree)) continue;
    const files = tree.filter(f => f.type === 'file' && /\.gguf$/i.test(f.path) && !/mmproj/i.test(f.path) && !/-\d{5}-of-\d{5}/.test(f.path));
    const quants = [];
    for (const f of files) { const q = quantOf(f.path); if (q && !quants.find(x => x.q === q)) quants.push({ q, file: f.path, size: f.size }); }
    if (!quants.length) continue;
    quants.sort((a,b)=> a.size - b.size);
    const rec = QUANT_ORDER.map(q => quants.find(x => x.q === q)).find(Boolean) || quants[Math.floor(quants.length/2)];
    const nameB = c.m.id.match(/(\d+(?:\.\d+)?)B(?![a-z])/i);
    if (nameB && parseFloat(nameB[1]) > 10 && !/E\dB/i.test(c.m.id)) continue; // header params came from a draft/aux file
    if (rec.size / c.params > 2.3) continue; // file size inconsistent with param count
    const hasVision = tree.some(f => /mmproj/i.test(f.path));
    const g = c.m.gguf;
    out.push({
      id: c.m.id, author: c.m.id.split('/')[0], name: c.m.id.split('/')[1].replace(/-GGUF$/i,''),
      params: c.params, arch: g.architecture || null, ctx: g.context_length || null,
      license: c.lic, licenseLink: c.licLink, permissive: c.permissive, base: c.base,
      downloads: c.m.downloads || 0, likes: c.m.likes || 0, created: c.m.createdAt, modified: c.m.lastModified,
      vision: hasVision, langs: Array.isArray(c.m.cardData?.language) ? c.m.cardData.language.length : (c.m.cardData?.language ? 1 : 0), code: /cod(er|e-|ing)|starcoder|devstral/i.test(c.m.id), rec: { q: rec.q, file: rec.file, size: rec.size },
      quants: quants.map(x => ({ q: x.q, size: x.size })),
    });
  }
}
await Promise.all(Array.from({ length: 8 }, worker));
out.sort((a,b)=> (b.downloads) - (a.downloads));
// author avatars from the public HF API (org first, then user)
const authors = [...new Set(out.map(m => m.author))]; const av = {};
let ai = 0; await Promise.all(Array.from({ length: 8 }, async () => { while (ai < authors.length) { const a = authors[ai++];
  const o = await j(`https://huggingface.co/api/organizations/${a}/avatar`) || await j(`https://huggingface.co/api/users/${a}/avatar`);
  if (o && /^https:\/\/cdn-avatars\.huggingface\.co\//.test(o.avatarUrl || '')) av[a] = o.avatarUrl; } }));
for (const m of out) m.avatar = av[m.author] || null;
if (out.length < 20) { console.error('too few models, aborting to keep previous data', out.length); process.exit(1); }
await mkdir('data', { recursive: true });
await writeFile('data/models.json', JSON.stringify({ generated: new Date().toISOString(), source: 'https://huggingface.co/api/models', count: out.length, models: out }, null, 1));
console.log('wrote', out.length);
