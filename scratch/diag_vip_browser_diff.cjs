const fs = require('fs');

const live = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/live_vip_stocks_20261222.json', 'utf8'));
const sols = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/vip_stocks_100pct_solutions.json', 'utf8'));

// Recreate exact eval for Mon 2026-12-21 and Tue 2026-12-22
const dateMap = new Map();
const keys = { nk_m:'lotto_data_nikkei_vip_morning', nk_a:'lotto_data_nikkei_vip_afternoon', cn_m:'lotto_data_china_vip_morning', cn_a:'lotto_data_china_vip_afternoon', hs_m:'lotto_data_hangseng_vip_morning', hs_a:'lotto_data_hangseng_vip_afternoon' };
for (const [sk, kk] of Object.entries(keys)) for (const d of live[kk]) {
  if (!d || !d.date || !d.top3) continue;
  if (!dateMap.has(d.date)) dateMap.set(d.date, { date: d.date });
  dateMap.get(d.date)[sk] = { top3: String(d.top3).padStart(3,'0'), top2: String(d.top2 || String(d.top3).slice(-2)).padStart(2,'0'), bot2: String(d.bottom2||'00').padStart(2,'0') };
}
const days = Array.from(dateMap.values()).sort((a,b)=>a.date.localeCompare(b.date));
const DOWS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
for (const d of days) d.dow = DOWS[new Date(d.date+'T00:00:00Z').getUTCDay()];

// Load verify script logic cleanly
const code = fs.readFileSync('c:/apps/lotto/dist/assets/index-CN-5_2d9.js', 'utf8');

// Also check ALL Mondays in `days` to see which Monday produces [1,3,5,9] or why Mon gave [1,3,5,9]!
function extractFeatsAndPairs(prevRow) {
  const g = (row, k) => (row && row[k]) ? row[k] : { top3: '000', top2: '00', bot2: '00' };
  const f = [], p = [];
  for (const sk of ['nk_m', 'cn_m', 'hs_m', 'nk_a', 'cn_a', 'hs_a']) {
    const dr = g(prevRow, sk);
    f.push(Number(dr.top3[0]), Number(dr.top3[1]), Number(dr.top3[2]), Number(dr.bot2[0]), Number(dr.bot2[1]));
    const r = prevRow && prevRow[sk];
    p.push(r ? Number(r.top2) : 0, r ? Number(r.bot2) : 0);
  }
  const nka = g(prevRow, 'nk_a'), cna = g(prevRow, 'cn_a'), hsa = g(prevRow, 'hs_a');
  const nkm = g(prevRow, 'nk_m'), cnm = g(prevRow, 'cn_m'), hsm = g(prevRow, 'hs_m');
  f.push(
    (Number(nka.top2[0]) + Number(cna.top2[0]) + Number(hsa.top2[0])) % 10,
    (Number(nka.top2[1]) + Number(cna.top2[1]) + Number(hsa.top2[1])) % 10,
    (Number(nka.bot2[0]) + Number(cna.bot2[0]) + Number(hsa.bot2[0])) % 10,
    (Number(nka.bot2[1]) + Number(cna.bot2[1]) + Number(hsa.bot2[1])) % 10,
    (Number(nkm.top2[0]) + Number(cnm.top2[0]) + Number(hsm.top2[0])) % 10,
    (Number(nkm.top2[1]) + Number(cnm.top2[1]) + Number(hsm.top2[1])) % 10
  );
  return { f, p };
}
const compileF = e => new Function('f', 'return ' + e + ';');
const resolveDistinct = (arr) => {
  const seen = new Set(), out = [];
  for (let v of arr) {
    v = ((Number(v) % 10) + 10) % 10;
    while (seen.has(v)) v = (v + 1) % 10;
    seen.add(v); out.push(v);
  }
  return out;
};

for (const dt of ['2026-12-21', '2026-12-22']) {
  const idx = days.findIndex(d => d.date === dt);
  const dow = days[idx].dow;
  const { f } = extractFeatsAndPairs(days[idx - 1]);
  const vipM = resolveDistinct(sols.vipMorning[dow].map(e => compileF(e)(f))).sort((a,b)=>a-b);
  const vipA = resolveDistinct(sols.vipAfternoon[dow].map(e => compileF(e)(f))).sort((a,b)=>a-b);
  const win5 = resolveDistinct(sols.win5[dow].map(e => compileF(e)(f))).sort((a,b)=>a-b);

  const rg = sols.roseMorn[dow].rule;
  const tt = resolveDistinct(rg.top.tens.map(e => compileF(e)(f))).map(String);
  const tu = resolveDistinct(rg.top.units.map(e => compileF(e)(f))).map(String);
  const bt = resolveDistinct(rg.bot.tens.map(e => compileF(e)(f))).map(String);
  const bu = resolveDistinct(rg.bot.units.map(e => compileF(e)(f))).map(String);
  const top6 = [], bot6 = [];
  for (const a of tt) for (const b of tu) top6.push(a + b);
  for (const a of bt) for (const b of bu) bot6.push(a + b);

  console.log(`\n=== ${dt} (${dow}) [prev=${days[idx-1].date}] ===`);
  console.log('actual morn:', ['nk_m','cn_m','hs_m'].map(k => days[idx][k]?.top2 + '/' + days[idx][k]?.bot2));
  console.log('vipMorning:', vipM, 'vipAfternoon:', vipA, 'win5:', win5);
  console.log('roseMorn top6:', top6, 'bot6:', bot6);
}

// ALSO compute what happens if prevRow was WRONG (e.g. from localStorage / fallback / China missing)!
const fallbackRow = { nk_m:{top3:"209",top2:"09",bot2:"34"}, cn_m:{top3:"187",top2:"87",bot2:"06"}, hs_m:{top3:"609",top2:"09",bot2:"31"}, nk_a:{top3:"921",top2:"21",bot2:"32"}, cn_a:{top3:"224",top2:"24",bot2:"29"}, hs_a:{top3:"813",top2:"13",bot2:"83"} };
{
  const { f } = extractFeatsAndPairs(fallbackRow);
  console.log('\nIf Mon used 2026-12-22 (upcoming Wed fallback/next?):', resolveDistinct(sols.vipMorning.Mon.map(e => compileF(e)(f))).sort((a,b)=>a-b));
}
// Wait: what if Mon used days[idx] (no lookahead, e.g. latest day) or 2026-12-19 or 2026-12-14?
for (let i = Math.max(1, days.length - 10); i < days.length; i++) {
  const { f } = extractFeatsAndPairs(days[i]);
  const vm = resolveDistinct(sols.vipMorning.Mon.map(e => compileF(e)(f))).sort((a,b)=>a-b);
  const w5 = resolveDistinct(sols.win5.Mon.map(e => compileF(e)(f))).sort((a,b)=>a-b);
  console.log(`if prev=${days[i].date}: vipM=${vm.join('')}, win5=${w5.join('')}`);
}
