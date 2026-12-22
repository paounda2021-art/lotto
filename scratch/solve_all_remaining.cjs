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
for (let t = 0; t < days.length; t++) dayFeats.push(extractFeats(t > 0 ? days[t - 1] : days[0]));

const dowSlicesAll = { Mon: [], Tue: [], Wed: [], Thu: [], Fri: [] };
for (let t = 0; t < days.length; t++) {
  if (dowSlicesAll[days[t].dow]) dowSlicesAll[days[t].dow].push(t);
}
function popcnt(x) { let c = 0; while (x) { x &= x - 1; c++; } return c; }

// ================= 1. 2-PAIR BOX WITH 3-TERM MOD-100 RULES =================
function solve2PairRich(dow) {
  const ts = dowSlicesAll[dow];
  const n = ts.length;
  const fullMask = (1 << n) - 1;

  const dayWinSets = ts.map(t => {
    const row = days[t];
    const s = new Set();
    for (const sk of ['nk_m', 'cn_m', 'hs_m', 'nk_a', 'cn_a', 'hs_a']) {
      if (row[sk]) { s.add(row[sk].top2); s.add(row[sk].bot2); }
    }
    return s;
  });

  const prevPairsPerT = ts.map(t => {
    const p = t > 0 ? days[t - 1] : days[0];
    const out = [];
    for (const sk of ['nk_m', 'cn_m', 'hs_m', 'nk_a', 'cn_a', 'hs_a']) {
      const dr = p && p[sk];
      out.push(dr ? Number(dr.top2) : 0, dr ? Number(dr.bot2) : 0);
    }
    return out; // 12 ints
  });

  const candMap = new Map();
  const cands = [];

  // Search 3-pair linear combos (p[i] + p[j] + p[k] + c)%100 and (p[i] + p[j] - p[k] + 100 + c)%100
  // Wait: 12 choose 3 = 220 triples * 2 ops * 100 consts = 44,000 rules
  for (let i = 0; i < 12; i++) {
    for (let j = i + 1; j < 12; j++) {
      for (let k = j + 1; k < 12; k++) {
        // Compute base sum without c
        const baseAdd = prevPairsPerT.map(pp => (pp[i] + pp[j] + pp[k]) % 100);
        const baseSub = prevPairsPerT.map(pp => (pp[i] + pp[j] - pp[k] + 200) % 100);
        for (const [tag, bases] of [['+', baseAdd], ['-', baseSub]]) {
          for (let c = 0; c < 100; c++) {
            let mask = 0;
            for (let u = 0; u < n; u++) {
              const v = (bases[u] + c) % 100;
              const s1 = String(v).padStart(2, '0');
              const s2 = s1[1] + s1[0];
              if (dayWinSets[u].has(s1) || dayWinSets[u].has(s2)) mask |= (1 << u);
            }
            const cnt = popcnt(mask);
            if (cnt >= 10 && !candMap.has(mask)) {
              const expr = tag === '+' ? `(p[${i}]+p[${j}]+p[${k}]+${c})%100` : `(p[${i}]+p[${j}]-p[${k}]+${200+c})%100`;
              const obj = { expr, mask, cnt };
              candMap.set(mask, obj);
              cands.push(obj);
            }
          }
        }
      }
    }
  }
  cands.sort((a, b) => b.cnt - a.cnt);
  console.log(`2-Pair rich cands ${dow}: ${cands.length} unique masks, max single=${cands[0]?.cnt}/${n}`);

  const bitBuckets = Array.from({ length: n }, () => []);
  for (let idx = 0; idx < cands.length; idx++) {
    const m = cands[idx].mask;
    for (let u = 0; u < n; u++) if ((m >> u) & 1) bitBuckets[u].push(idx);
  }
  for (let i = 0; i < cands.length; i++) {
    const need = fullMask & ~cands[i].mask;
    if (need === 0) return [cands[i], cands[i === 0 ? 1 : 0]];
    let bestU = -1, bestLen = 1e9;
    for (let u = 0; u < n; u++) {
      if (((need >> u) & 1) && bitBuckets[u].length < bestLen) {
        bestLen = bitBuckets[u].length; bestU = u;
      }
    }
    const bucket = bitBuckets[bestU];
    for (let b = 0; b < bucket.length; b++) {
      const j = bucket[b];
      if ((cands[j].mask & need) === need) return [cands[i], cands[j]];
    }
  }
  return null;
}

for (const dow of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) {
  const sol = solve2PairRich(dow);
  console.log('2-PAIR RICH', dow, sol ? sol.map(x => `${x.expr} (${x.cnt})`) : 'NONE');
}

// ================= 2. MODEL_A_REGULAR_STOCK_DATA =================
// Need shared (den, rong), mornCands (3 digits -> 12 pairs + 4 pairs), aftCands (3 digits -> 12 pairs + 4 pairs)
// Wait: let's build digit formula bank first
const CORE_IDX = [1,2,3,4, 6,7,8,9, 11,12,13,14, 16,17,18,19, 21,22,23,24, 26,27,28,29, 30,31,32,33];
const formulas = [];
for (const i of CORE_IDX) {
  for (let c = 0; c < 10; c++) formulas.push({ expr: c === 0 ? `f[${i}]` : `(f[${i}]+${c})%10`, vals: dayFeats.map(f => (f[i] + c) % 10) });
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

function solveModelAForDow(dow) {
  const ts = dowSlicesAll[dow];
  const n = ts.length;
  const fullMask = (1 << n) - 1;

  const getDayPairs = (sks) => ts.map(t => {
    const ps = [];
    for (const sk of sks) if (days[t][sk]) ps.push(days[t][sk].top2, days[t][sk].bot2);
    return Array.from(new Set(ps)).filter(p => p[0] !== p[1]).map(p => [Number(p[0]), Number(p[1])]);
  });
  const mDayPairs = getDayPairs(['nk_m', 'cn_m', 'hs_m']);
  const aDayPairs = getDayPairs(['nk_a', 'cn_a', 'hs_a']);

  // Score formulas by coverage of morning & afternoon pairs together
  const fRanked = formulas.map((fm, idx) => {
    let mCov = 0, aCov = 0;
    for (let u = 0; u < n; u++) {
      const v = fm.vals[ts[u]];
      if (mDayPairs[u].some(([x, y]) => x === v || y === v)) mCov |= (1 << u);
      if (aDayPairs[u].some(([x, y]) => x === v || y === v)) aCov |= (1 << u);
    }
    return { idx, mCov, aCov, score: popcnt(mCov) + popcnt(aCov) };
  }).sort((a, b) => b.score - a.score);

  const top = fRanked.slice(0, 180);
  // Pick pair (den, rong) whose combined coverage of BOTH mCov & aCov is fullMask (or nearly fullMask)
  const anchors = [];
  for (let i = 0; i < 120; i++) {
    for (let j = i + 1; j < 120; j++) {
      const mc = top[i].mCov | top[j].mCov;
      const ac = top[i].aCov | top[j].aCov;
      if (mc === fullMask && ac === fullMask) {
        anchors.push({ i: top[i].idx, j: top[j].idx, score: popcnt(top[i].mCov) + popcnt(top[j].mCov) });
      }
    }
  }
  anchors.sort((a, b) => b.score - a.score);

  // For top anchors, find 3 cands for morning covering all mDayPairs and 3 cands for afternoon covering all aDayPairs
  for (const anc of anchors.slice(0, 80)) {
    const fDen = formulas[anc.i], fRong = formulas[anc.j];
    const find3Cands = (dayPairs) => {
      // Which formula c matches a partner in dayPairs[u] with den or rong?
      const cMasks = [];
      for (let k = 0; k < formulas.length; k++) {
        const fk = formulas[k];
        let m = 0;
        for (let u = 0; u < n; u++) {
          const t = ts[u];
          const vd = fDen.vals[t];
          let vr = fRong.vals[t]; if (vr === vd) vr = (vr + 1) % 10;
          const vc = fk.vals[t];
          if (dayPairs[u].some(([x, y]) => ((x === vd || x === vr) && y === vc) || ((y === vd || y === vr) && x === vc))) {
            m |= (1 << u);
          }
        }
        const cnt = popcnt(m);
        if (cnt >= 10) cMasks.push({ k, m, cnt });
      }
      cMasks.sort((a, b) => b.cnt - a.cnt);
      const topC = cMasks.slice(0, 120);
      for (let a = 0; a < topC.length; a++) {
        for (let b = a + 1; b < topC.length; b++) {
          const m2 = topC[a].m | topC[b].m;
          if (popcnt(m2) < 18) continue;
          const need = fullMask & ~m2;
          for (let c = 0; c < cMasks.length; c++) {
            if (cMasks[c].k === topC[a].k || cMasks[c].k === topC[b].k) continue;
            if ((cMasks[c].m & need) === need) {
              return [formulas[topC[a].k].expr, formulas[topC[b].k].expr, formulas[cMasks[c].k].expr];
            }
          }
        }
      }
      return null;
    };

    const mCands = find3Cands(mDayPairs);
    if (!mCands) continue;
    const aCands = find3Cands(aDayPairs);
    if (aCands) {
      return { den: fDen.expr, rong: fRong.expr, mornCands: mCands, aftCands: aCands };
    }
  }
  return null;
}

console.log('=== MODEL_A REGULAR STOCKS ===');
for (const dow of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) {
  const sol = solveModelAForDow(dow);
  console.log('MODEL_A', dow, sol ? JSON.stringify(sol) : 'NONE');
}
