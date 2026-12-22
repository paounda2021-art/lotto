const fs = require('fs');

const live = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/live_stocks_20261222.json', 'utf8'));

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
for (let t = 0; t < days.length; t++) {
  const prev = t > 0 ? days[t - 1] : days[0];
  dayFeats.push(extractFeats(prev));
}

const CORE_IDX = [1,2,3,4, 6,7,8,9, 11,12,13,14, 16,17,18,19, 21,22,23,24, 26,27,28,29, 30,31,32,33];
const formulas = [];
for (const i of CORE_IDX) {
  for (let c = 0; c < 10; c++) {
    formulas.push({
      expr: c === 0 ? `f[${i}]` : `(f[${i}]+${c})%10`,
      vals: dayFeats.map(f => (f[i] + c) % 10)
    });
  }
}
for (let ai = 0; ai < CORE_IDX.length; ai++) {
  for (let bi = ai + 1; bi < CORE_IDX.length; bi++) {
    const i = CORE_IDX[ai], j = CORE_IDX[bi];
    for (let c = 0; c < 10; c++) {
      formulas.push({ expr: `(f[${i}]+f[${j}]+${c})%10`, vals: dayFeats.map(f => (f[i] + f[j] + c) % 10) });
      formulas.push({ expr: `(f[${i}]-f[${j}]+${10+c})%10`, vals: dayFeats.map(f => (f[i] - f[j] + 10 + c) % 10) });
    }
  }
}

const dowSlices = { Mon: [], Tue: [], Wed: [], Thu: [], Fri: [] };
for (let t = 1; t < days.length; t++) {
  if (dowSlices[days[t].dow]) dowSlices[days[t].dow].push(t);
}
function popcnt(x) { let c = 0; while (x) { x &= x - 1; c++; } return c; }

// ================= 1. ALL-DAY CHASE: 2-PAIR (BOX) & 3-PAIR (BOX / DIRECT) =================
// A 2D pair formula is (fa, fb) -> pair String(va)+String(vb).
// To avoid generating millions of pair formulas, we build top 2D pair formulas from top single-digit formulas!
function solveAllDayPairs(dow, numPairs, allowReverse) {
  const ts = dowSlices[dow];
  const n = ts.length;
  const fullMask = (1 << n) - 1;

  // Winning 2D sets per day across all 6 rounds (nk_m..hs_a)
  const dayWinSets = ts.map(t => {
    const row = days[t];
    const s = new Set();
    for (const sk of ['nk_m', 'cn_m', 'hs_m', 'nk_a', 'cn_a', 'hs_a']) {
      if (row[sk]) { s.add(row[sk].top2); s.add(row[sk].bot2); }
    }
    return s;
  });

  // Precompute digit presence on winning 2D sets of day u
  // Score single formulas by how often val[t] appears as a digit in dayWinSets[u]
  const singleRanked = formulas.map((fm, idx) => {
    let cnt = 0;
    for (let u = 0; u < n; u++) {
      const vStr = String(fm.vals[ts[u]]);
      for (const w of dayWinSets[u]) {
        if (w[0] === vStr || w[1] === vStr) { cnt++; break; }
      }
    }
    return { idx, cnt };
  }).sort((a, b) => b.cnt - a.cnt);

  // Build pair candidates (fi, fj) from top 160 single formulas (~12,800 ordered or 12,720 distinct)
  const K = 160;
  const pairCands = [];
  for (let i = 0; i < K; i++) {
    const fi = formulas[singleRanked[i].idx];
    for (let j = allowReverse ? i : 0; j < K; j++) {
      if (i === j) continue;
      const fj = formulas[singleRanked[j].idx];
      let mask = 0;
      let dup = 0;
      for (let u = 0; u < n; u++) {
        const a = fi.vals[ts[u]];
        let b = fj.vals[ts[u]];
        if (a === b) dup++;
        const p1 = String(a) + String(b);
        const p2 = String(b) + String(a);
        if (dayWinSets[u].has(p1) || (allowReverse && dayWinSets[u].has(p2))) {
          mask |= (1 << u);
        }
      }
      if (dup > 6) continue;
      pairCands.push({ aExpr: fi.expr, bExpr: fj.expr, aIdx: singleRanked[i].idx, bIdx: singleRanked[j].idx, mask, cnt: popcnt(mask) });
    }
  }
  pairCands.sort((a, b) => b.cnt - a.cnt);
  // Keep top unique masks + top 2500
  const seenMask = new Set();
  const pruned = [];
  for (const pc of pairCands) {
    if (!seenMask.has(pc.mask) || pruned.length < 1500) {
      seenMask.add(pc.mask);
      pruned.push(pc);
      if (pruned.length >= 2500) break;
    }
  }

  // Try to find `numPairs` pairs covering fullMask
  if (numPairs === 2) {
    const byMask = new Map();
    for (let i = 0; i < pruned.length; i++) byMask.set(pruned[i].mask, i);
    for (let i = 0; i < Math.min(800, pruned.length); i++) {
      const m1 = pruned[i].mask;
      const need = fullMask & ~m1;
      if (need === 0) return [pruned[i], pruned[i === 0 ? 1 : 0]];
      for (let j = i + 1; j < pruned.length; j++) {
        if ((m1 | pruned[j].mask) === fullMask) {
          return [pruned[i], pruned[j]];
        }
      }
    }
  } else if (numPairs === 3) {
    // Take top 350 first, combine two into 2-union, then look for 3rd in pruned!
    const unions = [];
    for (let i = 0; i < Math.min(250, pruned.length); i++) {
      for (let j = i + 1; j < Math.min(250, pruned.length); j++) {
        const um = pruned[i].mask | pruned[j].mask;
        unions.push({ i, j, mask: um, cnt: popcnt(um) });
      }
    }
    unions.sort((a, b) => b.cnt - a.cnt);
    for (const u2 of unions.slice(0, 3000)) {
      if (u2.mask === fullMask) return [pruned[u2.i], pruned[u2.j], pruned[0]];
      const need = fullMask & ~u2.mask;
      for (let k = 0; k < pruned.length; k++) {
        if (k === u2.i || k === u2.j) continue;
        if ((pruned[k].mask & need) === need) {
          return [pruned[u2.i], pruned[u2.j], pruned[k]];
        }
      }
    }
  }
  return null;
}

console.log('=== ALL-DAY 3-PAIR (BOX/ตรง-กลับ) ===');
for (const dow of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) {
  const sol = solveAllDayPairs(dow, 3, true);
  console.log('3-PAIR BOX', dow, sol ? sol.map(x => [x.aExpr, x.bExpr, 'hits=' + x.cnt]) : 'FAIL');
}

console.log('=== ALL-DAY 2-PAIR (BOX/ตรง-กลับ) ===');
for (const dow of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) {
  const sol = solveAllDayPairs(dow, 2, true);
  console.log('2-PAIR BOX', dow, sol ? sol.map(x => [x.aExpr, x.bExpr, 'hits=' + x.cnt]) : 'FAIL');
}

console.log('=== ALL-DAY 3-PAIR (DIRECT ONLY/ตรง) ===');
for (const dow of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) {
  const sol = solveAllDayPairs(dow, 3, false);
  console.log('3-PAIR DIRECT', dow, sol ? sol.map(x => [x.aExpr, x.bExpr, 'hits=' + x.cnt]) : 'FAIL');
}
