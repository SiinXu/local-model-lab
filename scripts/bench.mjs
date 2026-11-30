// Open LLM Leaderboard v2 (archived) — HF dataset open-llm-leaderboard/contents via the public datasets-server API.
// Cached in data/leaderboard.json and only re-downloaded when older than 7 days (the source is archived and no longer changes).
import { readFile, writeFile } from 'node:fs/promises';
const OUT = 'data/leaderboard.json';
let prev = null; try { prev = JSON.parse(await readFile(OUT, 'utf8')); } catch {}
if (prev && Date.now() - new Date(prev.fetched) < 7 * 864e5 && !process.argv.includes('--force')) { console.log('leaderboard cache fresh', prev.fetched); process.exit(0); }
const DS = 'open-llm-leaderboard/contents';
async function j(u) { for (let i = 0; i < 4; i++) { try { const r = await fetch(u); if (r.ok) return r.json(); } catch {} await new Promise(r => setTimeout(r, 2000 * (i + 1))); } return null; }
const meta = await j(`https://huggingface.co/api/datasets/${DS}`);
const first = await j(`https://datasets-server.huggingface.co/rows?dataset=${DS}&config=default&split=train&offset=0&length=100`);
if (!first || !meta) { console.error('leaderboard fetch failed; keeping cache'); process.exit(0); }
const total = first.num_rows_total; const rows = first.rows.map(r => r.row);
for (let off = 100; off < total; off += 100) {
  const p = await j(`https://datasets-server.huggingface.co/rows?dataset=${DS}&config=default&split=train&offset=${off}&length=100`);
  if (!p) { console.error('page failed at', off, '; keeping cache'); process.exit(0); }
  rows.push(...p.rows.map(r => r.row));
}
const best = {};
const K = { ifeval: 'IFEval', bbh: 'BBH', math: 'MATH Lvl 5', gpqa: 'GPQA', musr: 'MUSR', mmlupro: 'MMLU-PRO' };
for (const r of rows) {
  if (!r.fullname || r.Flagged) continue;
  const id = r.fullname.toLowerCase(), avg = r['Average ⬆️'];
  if (typeof avg !== 'number') continue;
  if (!best[id] || avg > best[id].avg) best[id] = { avg: +avg.toFixed(2), ...Object.fromEntries(Object.entries(K).map(([k, c]) => [k, typeof r[c] === 'number' ? +r[c].toFixed(2) : null])), date: r['Submission Date'] || null, precision: r.Precision, name: r.fullname };
}
await writeFile(OUT, JSON.stringify({ fetched: new Date().toISOString(), source: `https://huggingface.co/datasets/${DS}`, sourceModified: meta.lastModified, rows: total, scores: best }));
console.log('leaderboard rows', total, 'models', Object.keys(best).length);
