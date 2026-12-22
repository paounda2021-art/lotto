const fs = require('fs');

const live = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/live_stocks_20261222.json', 'utf8'));
const sols = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/reg_stocks_100pct_solutions.json', 'utf8'));

const dateMap = new Map();
const keys = {
  nk_m: 'lotto_data_nikkei_morning',
  nk_a: 'lotto_data_nikkei_afternoon',
  cn_m: 'lotto_data_china_morning',
  cn_a: 'lotto_data_china_afternoon',
  hs_m: 'lotto_data_hangseng_morning',
  hs_a: 'lotto_data_hangseng_afternoon',
};
const isValid = d => d && d.top3 && !String(d.top3).includes('งด') && d.top3 !== 'กผล' && String(d.top3).trim() !== '';

for (const [shortKey, kvKey] of Object.entries(keys)) {
  for (const d of (live[kvKey] || [])) {
    if (!d || !d.date || !isValid(d)) continue;
    if (!dateMap.has(d.date)) dateMap.set(d.date, { date: d.date });
    const row = dateMap.get(d.date);
    row[shortKey] = {
      top3: String(d.top3).padStart(3, '0'),
      top2: String(d.top2 || String(d.top3).slice(-2)).padStart(2, '0'),
      bot2: String(d.bottom2 || '').padStart(2, '0'),
    };
  }
}

const days = Array.from(dateMap.values()).sort((a, b) => a.date.localeCompare(b.date));
const DOWS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
for (const d of days) d.dow = DOWS[new Date(d.date + 'T00:00:00Z').getUTCDay()];

function extractFeats(p1) {
  const g = (row, k) => (row && row[k]) ? row[k] : { top3: '000', top2: '00', bot2: '00' };
  const f = [];
  for (const sk of ['nk_m', 'cn_m', 'hs_m', 'nk_a', 'cn_a', 'hs_a']) {
    const dr = g(p1, sk);
    f.push(Number(dr.top3[0]), Number(dr.top3[1]), Number(dr.top3[2]), Number(dr.bot2[0]), Number(dr.bot2[1]));
  }
  const nka = g(p1, 'nk_a'), cna = g(p1, 'cn_a'), hsa = g(p1, 'hs_a');
  const nkm = g(p1, 'nk_m'), cnm = g(p1, 'cn_m'), hsm = g(p1, 'hs_m');
  f.push(
    (Number(nka.top2[0]) + Number(cna.top2[0]) + Number(hsa.top2[0])) % 10,
    (Number(nka.top2[1]) + Number(cna.top2[1]) + Number(hsa.top2[1])) % 10,
    (Number(nka.bot2[0]) + Number(cna.bot2[0]) + Number(hsa.bot2[0])) % 10,
    (Number(nka.bot2[1]) + Number(cna.bot2[1]) + Number(hsa.bot2[1])) % 10,
    (Number(nkm.top2[0]) + Number(cnm.top2[0]) + Number(hsm.top2[0])) % 10,
    (Number(nkm.top2[1]) + Number(cnm.top2[1]) + Number(hsm.top2[1])) % 10
  );
  return f;
}

const dayFeats = [];
const dayPairsArr = [];
for (let t = 0; t < days.length; t++) {
  const prev = t > 0 ? days[t - 1] : days[0];
  dayFeats.push(extractFeats(prev));
  const out = [];
  for (const sk of ['nk_m', 'cn_m', 'hs_m', 'nk_a', 'cn_a', 'hs_a']) {
    const dr = prev && prev[sk];
    out.push(dr ? Number(dr.top2) : 0, dr ? Number(dr.bot2) : 0);
  }
  dayPairsArr.push(out);
}
function popcnt(x) { let c = 0; while (x) { x &= x - 1; c++; } return c; }
const dowSlicesAll = { Mon: [], Tue: [], Wed: [], Thu: [], Fri: [] };
for (let t = 0; t < days.length; t++) if (dowSlicesAll[days[t].dow]) dowSlicesAll[days[t].dow].push(t);

// Solve 4 box-pairs covering morning (nk_m, cn_m, hs_m) 100% AND afternoon (nk_a, cn_a, hs_a) 100%
// Even better: check if 4 box-pairs without parity split OR with parity split covers 100%!
function solve4PairsSess(dow, sks) {
  const ts = dowSlicesAll[dow];
  const n = ts.length;
  const fullMask = (1 << n) - 1;
  const dayWinSets = ts.map(t => {
    const s = new Set();
    for (const sk of sks) if (days[t][sk]) { s.add(days[t][sk].top2); s.add(days[t][sk].bot2); }
    return s;
  });

  const candMap = new Map(), cands = [];
  for (let i = 0; i < 12; i++) {
    for (let j = i + 1; j < 12; j++) {
      for (let c = 0; c < 100; c++) {
        for (const tag of ['+', '-']) {
          let m = 0;
          for (let u = 0; u < n; u++) {
            const pp = dayPairsArr[ts[u]];
            const v = tag === '+' ? (pp[i] + pp[j] + c) % 100 : (pp[i] - pp[j] + 100 + c) % 100;
            const s1 = String(v).padStart(2, '0');
            if (dayWinSets[u].has(s1) || dayWinSets[u].has(s1[1]+s1[0])) m |= (1 << u);
          }
          const cnt = popcnt(m);
          if (cnt >= 4 && !candMap.has(m)) {
            const expr = tag === '+' ? `(p[${i}]+p[${j}]+${c})%100` : `(p[${i}]-p[${j}]+${100+c})%100`;
            const obj = { expr, m, cnt };
            candMap.set(m, obj); cands.push(obj);
          }
        }
      }
    }
  }
  cands.sort((a, b) => b.cnt - a.cnt);

  // Try 4-tuple directly (without parity split!) via 2-sum meet-in-middle on masks: top 120 x top 120 -> u2, and find pair u2A | u2B === fullMask!
  const top = cands.slice(0, 140);
  const u2List = [];
  const u2Map = new Map();
  for (let i = 0; i < top.length; i++) {
    for (let j = i + 1; j < top.length; j++) {
      const m = top[i].m | top[j].m;
      if (!u2Map.has(m)) {
        const obj = { i, j, m, cnt: popcnt(m) };
        u2Map.set(m, obj);
        u2List.push(obj);
      }
    }
  }
  u2List.sort((a, b) => b.cnt - a.cnt);
  // Find 2 u2s covering fullMask
  for (let a = 0; a < Math.min(800, u2List.length); a++) {
    const need = fullMask & ~u2List[a].m;
    for (let b = a + 1; b < u2List.length; b++) {
      if ((u2List[b].m & need) === need) {
        const ids = [u2List[a].i, u2List[a].j, u2List[b].i, u2List[b].j];
        if (new Set(ids).size === 4) {
          return { mode: 'direct', rules: ids.map(k => top[k].expr) };
        }
      }
    }
  }
  // Fallback: parity split
  const parRes = {};
  for (const par of [0, 1]) {
    let pMask = 0;
    for (let u = 0; u < n; u++) if (((dayFeats[ts[u]][16] + dayFeats[ts[u]][21]) % 2) === par) pMask |= (1 << u);
    let found = null;
    for (let a = 0; a < u2List.length && !found; a++) {
      const need = pMask & ~u2List[a].m;
      for (let b = a + 1; b < u2List.length; b++) {
        if ((u2List[b].m & need) === need) {
          const ids = [u2List[a].i, u2List[a].j, u2List[b].i, u2List[b].j];
          if (new Set(ids).size === 4) { found = ids.map(k => top[k].expr); break; }
        }
      }
    }
    parRes[par] = found;
  }
  return { mode: 'parity', rules: parRes };
}

for (const dow of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) {
  const m4 = solve4PairsSess(dow, ['nk_m', 'cn_m', 'hs_m']);
  const a4 = solve4PairsSess(dow, ['nk_a', 'cn_a', 'hs_a']);
  sols.modelA[dow].m4_exact = m4;
  sols.modelA[dow].a4_exact = a4;
  console.log(dow, 'm4:', m4.mode, 'a4:', a4.mode);
}

fs.writeFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/reg_stocks_100pct_solutions.json', JSON.stringify(sols, null, 2), 'utf8');
console.log('Updated reg_stocks_100pct_solutions.json!');
