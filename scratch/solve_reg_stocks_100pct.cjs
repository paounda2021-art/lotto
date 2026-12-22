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
for (const d of days) {
  d.dow = DOWS[new Date(d.date + 'T00:00:00Z').getUTCDay()];
}

// Extract clean named scalar digits mod 10 strictly from prev day p1 (and fallback p1=days[0] for day 0)
const FEAT_NAMES = [
  'nk_m_h', 'nk_m_t', 'nk_m_u', 'nk_m_bt', 'nk_m_bu',
  'cn_m_h', 'cn_m_t', 'cn_m_u', 'cn_m_bt', 'cn_m_bu',
  'hs_m_h', 'hs_m_t', 'hs_m_u', 'hs_m_bt', 'hs_m_bu',
  'nk_a_h', 'nk_a_t', 'nk_a_u', 'nk_a_bt', 'nk_a_bu',
  'cn_a_h', 'cn_a_t', 'cn_a_u', 'cn_a_bt', 'cn_a_bu',
  'hs_a_h', 'hs_a_t', 'hs_a_u', 'hs_a_bt', 'hs_a_bu',
  'sumA_t', 'sumA_u', 'sumA_bt', 'sumA_bu', 'sumM_t', 'sumM_u'
];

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

// Precompute feature arrays for every day t=1..days.length-1 (strictly causal: uses days[t-1])
const dayFeats = [];
for (let t = 0; t < days.length; t++) {
  const prev = t > 0 ? days[t - 1] : days[0]; // only t>=1 evaluated strictly, t=0 checked separately if needed
  dayFeats.push(extractFeats(prev));
}

// Generate compact library of digit formulas mod 10:
// (f[i] + f[j] + c) % 10, (f[i] - f[j] + 10 + c) % 10, (f[i] * f[j] + c) % 10
// Wait: start with selected key features (say first 36, pick top ~20 most varied) to keep candidate pool clean and fast
const CORE_IDX = [1,2,3,4, 6,7,8,9, 11,12,13,14, 16,17,18,19, 21,22,23,24, 26,27,28,29, 30,31,32,33]; // 28 indices
const formulas = [];
// Single + const
for (const i of CORE_IDX) {
  for (let c = 0; c < 10; c++) {
    formulas.push({
      expr: c === 0 ? `f[${i}]` : `(f[${i}]+${c})%10`,
      vals: dayFeats.map(f => (f[i] + c) % 10)
    });
  }
}
// Pair +, -, * with const (keep subset of CORE_IDX pairs)
for (let ai = 0; ai < CORE_IDX.length; ai++) {
  for (let bi = ai + 1; bi < CORE_IDX.length; bi++) {
    const i = CORE_IDX[ai], j = CORE_IDX[bi];
    // +c (all c=0..9 on afternoon + cross features, c=0,1,3,5,7 on rest -> let's do 0..9 on afternoon+sums (indices >=15), 0..9 too if count ok: 28*27/2 = 378 pairs * 10 = 3780 formulas per op)
    for (let c = 0; c < 10; c++) {
      formulas.push({
        expr: `(f[${i}]+f[${j}]+${c})%10`,
        vals: dayFeats.map(f => (f[i] + f[j] + c) % 10)
      });
      formulas.push({
        expr: `(f[${i}]-f[${j}]+${10+c})%10`,
        vals: dayFeats.map(f => (f[i] - f[j] + 10 + c) % 10)
      });
    }
  }
}
console.log('Total single-digit candidate formulas:', formulas.length);

// Build weekday slices (for t >= 1)
const dowSlices = { Mon: [], Tue: [], Wed: [], Thu: [], Fri: [] };
for (let t = 1; t < days.length; t++) {
  if (dowSlices[days[t].dow]) dowSlices[days[t].dow].push(t);
}

// Helper: test a 4-digit distinct-resolved set on session list
function get2DPairs(row, sks) {
  const res = [];
  for (const sk of sks) {
    if (row[sk]) {
      res.push(row[sk].top2, row[sk].bot2);
    }
  }
  return res;
}

// Fast Win4 solver for a weekday and session list (using distinct 4 digits resolution just like runtime)
function solveWin4ForDow(dow, sks) {
  const ts = dowSlices[dow];
  const n = ts.length;
  // For each day u=0..n-1, store winning non-double 2D pairs as bit pairs (d0*10 + d1) and also single digit presence bitmask
  const dayPairs = ts.map(t => {
    const ps = get2DPairs(days[t], sks).filter(p => p[0] !== p[1]);
    return Array.from(new Set(ps)).map(p => [Number(p[0]), Number(p[1])]);
  });

  // For each formula, build matrix: val[u] = formula.vals[ts[u]] in 0..9
  // Wait: score each formula by how many days at least one winning pair contains val[u]
  const fScores = formulas.map((fm, idx) => {
    let mask = 0;
    let cnt = 0;
    for (let u = 0; u < n; u++) {
      const v = fm.vals[ts[u]];
      let ok = false;
      for (const [a, b] of dayPairs[u]) {
        if (a === v || b === v) { ok = true; break; }
      }
      if (ok) { mask |= (1 << u); cnt++; }
    }
    return { idx, mask, cnt };
  });

  // Keep top 400 formulas by cnt (plus some diverse)
  fScores.sort((a, b) => b.cnt - a.cnt);
  const topF = fScores.slice(0, 450).map(x => formulas[x.idx]);

  // Also precompute pair-of-formulas hit mask (without collision dedup first for speed, then verify with exact collision dedup!)
  // Wait: let's build bitmasks directly on u=0..n-1 where pair {f0, f1} hits if ANY winning pair [a,b] has {a,b} == {v0,v1} OR counts 1-digit overlap!
  // Let's do Beam search of depth 1 -> 2 -> 3 -> 4!
  // Depth 2: top 250 from topF x top 250 -> ~31k pairs
  const P = 250;
  const pairs = [];
  for (let i = 0; i < P; i++) {
    const fi = topF[i];
    for (let j = i + 1; j < P; j++) {
      const fj = topF[j];
      let hitMask = 0, covMask = 0, colCount = 0;
      for (let u = 0; u < n; u++) {
        const t = ts[u];
        const a = fi.vals[t], b = fj.vals[t];
        if (a === b) colCount++;
        let h = false, c = false;
        for (const [x, y] of dayPairs[u]) {
          if ((x === a && y === b) || (x === b && y === a)) { h = true; c = true; break; }
          if (x === a || y === a || x === b || y === b) c = true;
        }
        if (h) hitMask |= (1 << u);
        if (c) covMask |= (1 << u);
      }
      if (colCount > 8) continue;
      // Score: prioritize hitCount and partial coverage
      const score = popcnt(hitMask) * 4 + popcnt(covMask);
      pairs.push({ i, j, hitMask, covMask, score });
    }
  }
  pairs.sort((a, b) => b.score - a.score);
  const beam2 = pairs.slice(0, 600);

  // Depth 3: expand beam2 with formulas 0..topF.length-1
  const beam3 = [];
  const fullMask = (1 << n) - 1;
  for (const b2 of beam2) {
    const fi = topF[b2.i], fj = topF[b2.j];
    for (let k = 0; k < topF.length; k++) {
      if (k === b2.i || k === b2.j) continue;
      const fk = topF[k];
      let hitMask = 0, covMask = 0;
      for (let u = 0; u < n; u++) {
        const t = ts[u];
        const v0 = fi.vals[t];
        let v1 = fj.vals[t]; while (v1 === v0) v1 = (v1 + 1) % 10;
        let v2 = fk.vals[t]; while (v2 === v0 || v2 === v1) v2 = (v2 + 1) % 10;
        let h = false, c = false;
        for (const [x, y] of dayPairs[u]) {
          const xIn = (x === v0 || x === v1 || x === v2);
          const yIn = (y === v0 || y === v1 || y === v2);
          if (xIn && yIn) { h = true; c = true; break; }
          if (xIn || yIn) c = true;
        }
        if (h) hitMask |= (1 << u);
        if (c) covMask |= (1 << u);
      }
      // Pruning: cannot reach fullMask in depth 4 unless ALL days are already in covMask!
      if (covMask !== fullMask) continue;
      beam3.push({ i: b2.i, j: b2.j, k, hitMask, hCnt: popcnt(hitMask) });
    }
  }
  beam3.sort((a, b) => b.hCnt - a.hCnt);
  // Deduplicate by (hitMask, i, j, k)
  const topB3 = beam3.slice(0, 1500);

  // Depth 4: find any formula from ALL `formulas` that closes remaining ~n - hCnt days!
  for (const b3 of topB3) {
    const fi = topF[b3.i], fj = topF[b3.j], fk = topF[b3.k];
    const missU = [];
    for (let u = 0; u < n; u++) {
      if (!((b3.hitMask >> u) & 1)) missU.push(u);
    }
    if (missU.length === 0) {
      return [fi.expr, fj.expr, fk.expr, topF[0].expr];
    }
    // Precompute needed digits for each missing day u: any digit y such that (x, y) or (y, x) is in dayPairs[u] with x in {v0,v1,v2}
    const needSets = missU.map(u => {
      const t = ts[u];
      const v0 = fi.vals[t];
      let v1 = fj.vals[t]; while (v1 === v0) v1 = (v1 + 1) % 10;
      let v2 = fk.vals[t]; while (v2 === v0 || v2 === v1) v2 = (v2 + 1) % 10;
      const needed = [];
      for (const [x, y] of dayPairs[u]) {
        const xIn = (x === v0 || x === v1 || x === v2);
        const yIn = (y === v0 || y === v1 || y === v2);
        if (xIn && !yIn) needed.push(y);
        else if (yIn && !xIn) needed.push(x);
      }
      return { u, t, v0, v1, v2, needed };
    });

    for (let m = 0; m < formulas.length; m++) {
      const fm = formulas[m];
      let ok = true;
      for (let q = 0; q < needSets.length; q++) {
        const ns = needSets[q];
        let v3 = fm.vals[ns.t];
        while (v3 === ns.v0 || v3 === ns.v1 || v3 === ns.v2) v3 = (v3 + 1) % 10;
        if (!ns.needed.includes(v3)) { ok = false; break; }
      }
      if (ok) {
        return [fi.expr, fj.expr, fk.expr, fm.expr];
      }
    }
  }
  return null;
}

function popcnt(x) {
  let c = 0;
  while (x) { x &= x - 1; c++; }
  return c;
}

console.log('=== Testing RUBY_WIN4 (6 rounds) ===');
for (const dow of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) {
  const sol = solveWin4ForDow(dow, ['nk_m', 'cn_m', 'hs_m', 'nk_a', 'cn_a', 'hs_a']);
  console.log('RUBY', dow, sol ? 'FOUND:' : 'FAIL', sol);
}

console.log('=== Testing regMorning (3 morning rounds) ===');
for (const dow of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) {
  const sol = solveWin4ForDow(dow, ['nk_m', 'cn_m', 'hs_m']);
  console.log('regMorning', dow, sol ? 'FOUND:' : 'FAIL', sol);
}

console.log('=== Testing regAfternoon (3 afternoon rounds) ===');
for (const dow of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) {
  const sol = solveWin4ForDow(dow, ['nk_a', 'cn_a', 'hs_a']);
  console.log('regAfternoon', dow, sol ? 'FOUND:' : 'FAIL', sol);
}
