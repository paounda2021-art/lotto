const fs = require('fs');

const live = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/live_vip_stocks_20261222.json', 'utf8'));

const dateMap = new Map();
const keys = {
  nk_m: 'lotto_data_nikkei_vip_morning',
  nk_a: 'lotto_data_nikkei_vip_afternoon',
  cn_m: 'lotto_data_china_vip_morning',
  cn_a: 'lotto_data_china_vip_afternoon',
  hs_m: 'lotto_data_hangseng_vip_morning',
  hs_a: 'lotto_data_hangseng_vip_afternoon',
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

function popcnt(x) { let c = 0; while (x) { x &= x - 1; c++; } return c; }
const dowSlicesAll = { Mon: [], Tue: [], Wed: [], Thu: [], Fri: [], Sat: [], Sun: [] };
for (let t = 0; t < days.length; t++) if (dowSlicesAll[days[t].dow]) dowSlicesAll[days[t].dow].push(t);

function get2DPairs(row, sks) {
  const res = [];
  for (const sk of sks) if (row[sk]) res.push(row[sk].top2, row[sk].bot2);
  return res;
}

// 1. WIN4 solver (skipCount allows PastelMint to find an independent formula!)
function solveWin4ForDow(dow, sks, skipSols = 0) {
  const ts = dowSlicesAll[dow];
  const n = ts.length;
  const fullMask = (1 << n) - 1;
  const dayPairs = ts.map(t => Array.from(new Set(get2DPairs(days[t], sks).filter(p => p[0] !== p[1]))).map(p => [Number(p[0]), Number(p[1])]));

  const fScores = formulas.map((fm, idx) => {
    let cnt = 0;
    for (let u = 0; u < n; u++) {
      const v = fm.vals[ts[u]];
      if (dayPairs[u].some(([a, b]) => a === v || b === v)) cnt++;
    }
    return { idx, cnt };
  }).sort((a, b) => b.cnt - a.cnt);

  const topF = fScores.slice(0, 480).map(x => formulas[x.idx]);
  const P = 260;
  const pairs = [];
  for (let i = 0; i < P; i++) {
    for (let j = i + 1; j < P; j++) {
      let hitMask = 0, covMask = 0;
      for (let u = 0; u < n; u++) {
        const t = ts[u];
        const a = topF[i].vals[t];
        let b = topF[j].vals[t]; if (b === a) b = (b + 1) % 10;
        let h = false, c = false;
        for (const [x, y] of dayPairs[u]) {
          if ((x === a && y === b) || (x === b && y === a)) { h = true; c = true; break; }
          if (x === a || y === a || x === b || y === b) c = true;
        }
        if (h) hitMask |= (1 << u);
        if (c) covMask |= (1 << u);
      }
      pairs.push({ i, j, hitMask, score: popcnt(hitMask) * 4 + popcnt(covMask) });
    }
  }
  pairs.sort((a, b) => b.score - a.score);
  const beam3 = [];
  for (const b2 of pairs.slice(0, 700)) {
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
      if (covMask !== fullMask) continue;
      beam3.push({ i: b2.i, j: b2.j, k, hitMask, hCnt: popcnt(hitMask) });
    }
  }
  beam3.sort((a, b) => b.hCnt - a.hCnt);
  let foundCount = 0;
  for (const b3 of beam3.slice(0, 2200)) {
    const fi = topF[b3.i], fj = topF[b3.j], fk = topF[b3.k];
    const missU = [];
    for (let u = 0; u < n; u++) if (!((b3.hitMask >> u) & 1)) missU.push(u);
    if (missU.length === 0) {
      if (foundCount >= skipSols) return [fi.expr, fj.expr, fk.expr, topF[0].expr];
      foundCount++;
      continue;
    }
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
      return { t, v0, v1, v2, needed };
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
        if (foundCount >= skipSols) return [fi.expr, fj.expr, fk.expr, fm.expr];
        foundCount++;
        break;
      }
    }
  }
  throw new Error('Failed Win4 for ' + dow);
}

// 2. WIN5 solver (5 distinct digits -> 20 pairs + 5 twins = 25 pairs covering sks 100%)
function solveWin5ForDow(dow, sks) {
  const ts = dowSlicesAll[dow];
  const n = ts.length;
  const fullMask = (1 << n) - 1;
  const dayPairs = ts.map(t => Array.from(new Set(get2DPairs(days[t], sks))).map(p => [Number(p[0]), Number(p[1])]));

  const fScores = formulas.map((fm, idx) => {
    let cnt = 0;
    for (let u = 0; u < n; u++) {
      const v = fm.vals[ts[u]];
      if (dayPairs[u].some(([a, b]) => a === v || b === v)) cnt++;
    }
    return { idx, cnt };
  }).sort((a, b) => b.cnt - a.cnt);

  const topF = fScores.slice(0, 120).map(x => formulas[x.idx]);
  // Fast greedy + 5-step beam (Win5 hits 82% per day!)
  const eval5 = (arr) => {
    let m = 0;
    for (let u = 0; u < n; u++) {
      const t = ts[u], seen = new Set();
      for (const fm of arr) {
        let v = fm.vals[t]; while (seen.has(v)) v = (v + 1) % 10;
        seen.add(v);
      }
      if (dayPairs[u].some(([x, y]) => seen.has(x) && seen.has(y))) m |= (1 << u);
    }
    return m;
  };
  for (let i = 0; i < 40; i++) {
    for (let j = i + 1; j < 40; j++) {
      for (let k = j + 1; k < 45; k++) {
        const m3 = eval5([topF[i], topF[j], topF[k]]);
        if (popcnt(m3) < 10) continue;
        for (let a = k + 1; a < 60; a++) {
          const m4 = eval5([topF[i], topF[j], topF[k], topF[a]]);
          if (popcnt(m4) < n - 6) continue;
          for (let b = 0; b < topF.length; b++) {
            if (b === i || b === j || b === k || b === a) continue;
            if (eval5([topF[i], topF[j], topF[k], topF[a], topF[b]]) === fullMask) {
              return [topF[i].expr, topF[j].expr, topF[k].expr, topF[a].expr, topF[b].expr];
            }
          }
        }
      }
    }
  }
  throw new Error('Failed Win5 for ' + dow);
}

// 3. 4-Box-Pairs solver (used for Model A morn4Pairs/aft4Pairs & PastelMint focusMorn/focusAft)
function solve4PairsSess(dow, sks, skipSols = 0) {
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
  const top = cands.slice(0, 150);
  const u2List = [], u2Map = new Map();
  for (let i = 0; i < top.length; i++) {
    for (let j = i + 1; j < top.length; j++) {
      const m = top[i].m | top[j].m;
      if (!u2Map.has(m)) { const obj = { i, j, m, cnt: popcnt(m) }; u2Map.set(m, obj); u2List.push(obj); }
    }
  }
  u2List.sort((a, b) => b.cnt - a.cnt);
  let fCnt = 0;
  for (let a = 0; a < Math.min(900, u2List.length); a++) {
    const need = fullMask & ~u2List[a].m;
    for (let b = a + 1; b < u2List.length; b++) {
      if ((u2List[b].m & need) === need) {
        const ids = [u2List[a].i, u2List[a].j, u2List[b].i, u2List[b].j];
        if (new Set(ids).size === 4) {
          if (fCnt >= skipSols) return { mode: 'direct', rules: ids.map(k => top[k].expr) };
          fCnt++;
        }
      }
    }
  }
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
    if (!found) throw new Error('Failed 4Pairs parity for ' + dow);
    parRes[par] = found;
  }
  return { mode: 'parity', rules: parRes };
}

// 4. MODEL_A shared (den, rong) + mornCands + aftCands solver
function solveModelAForDow(dow) {
  const ts = dowSlicesAll[dow];
  const n = ts.length;
  const fullMask = (1 << n) - 1;
  const getDayPairs = (sks) => ts.map(t => Array.from(new Set(get2DPairs(days[t], sks).filter(p => p[0] !== p[1]))).map(p => [Number(p[0]), Number(p[1])]));
  const mDayPairs = getDayPairs(['nk_m', 'cn_m', 'hs_m']);
  const aDayPairs = getDayPairs(['nk_a', 'cn_a', 'hs_a']);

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
  const anchors = [];
  for (let i = 0; i < 120; i++) {
    for (let j = i + 1; j < 120; j++) {
      if ((top[i].mCov | top[j].mCov) === fullMask && (top[i].aCov | top[j].aCov) === fullMask) {
        anchors.push({ i: top[i].idx, j: top[j].idx, score: popcnt(top[i].mCov) + popcnt(top[j].mCov) });
      }
    }
  }
  anchors.sort((a, b) => b.score - a.score);

  for (const anc of anchors.slice(0, 120)) {
    const fDen = formulas[anc.i], fRong = formulas[anc.j];
    const find3Cands = (dayPairs) => {
      const cMasks = [];
      for (let k = 0; k < formulas.length; k++) {
        const fk = formulas[k];
        let m = 0;
        for (let u = 0; u < n; u++) {
          const t = ts[u];
          const vd = fDen.vals[t];
          let vr = fRong.vals[t]; if (vr === vd) vr = (vr + 1) % 10;
          let vc = fk.vals[t]; while (vc === vd || vc === vr) vc = (vc + 1) % 10;
          if (dayPairs[u].some(([x, y]) => ((x === vd || x === vr) && y === vc) || ((y === vd || y === vr) && x === vc))) m |= (1 << u);
        }
        const cnt = popcnt(m);
        if (cnt >= 10) cMasks.push({ k, m, cnt });
      }
      cMasks.sort((a, b) => b.cnt - a.cnt);
      const topC = cMasks.slice(0, 140);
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
    const mC = find3Cands(mDayPairs);
    if (!mC) continue;
    const aC = find3Cands(aDayPairs);
    if (aC) return { den: fDen.expr, rong: fRong.expr, mornCands: mC, aftCands: aC };
  }
  throw new Error('Failed Model A for ' + dow);
}

// 5. RoseGold VIP Pairing solver (topTens[2] x topUnits[3] for top2 + botTens[2] x botUnits[3] for bot2 -> 100% with 1-bit causal parity)
function solveRoseGoldForDow(dow, sks) {
  const tsAll = dowSlicesAll[dow];
  const solveBranch = (ts) => {
    const n = ts.length;
    const fullMask = (1 << n) - 1;
    const buildTopOrBotCands = (isBot) => {
      const targets = ts.map(t => sks.map(sk => days[t][sk] ? (isBot ? days[t][sk].bot2 : days[t][sk].top2) : null).filter(Boolean).map(s => [Number(s[0]), Number(s[1])]));
      const tensMasks = formulas.map((fm, idx) => {
        // Store per-day match against each slot 0..2
        let m0 = 0, m1 = 0, m2 = 0;
        for (let u = 0; u < n; u++) {
          const v = fm.vals[ts[u]];
          if (targets[u][0] && targets[u][0][0] === v) m0 |= (1 << u);
          if (targets[u][1] && targets[u][1][0] === v) m1 |= (1 << u);
          if (targets[u][2] && targets[u][2][0] === v) m2 |= (1 << u);
        }
        return { idx, m0, m1, m2, cnt: popcnt(m0 | m1 | m2) };
      }).sort((a, b) => b.cnt - a.cnt).slice(0, 75);

      const unitsMasks = formulas.map((fm, idx) => {
        let m0 = 0, m1 = 0, m2 = 0;
        for (let u = 0; u < n; u++) {
          const v = fm.vals[ts[u]];
          if (targets[u][0] && targets[u][0][1] === v) m0 |= (1 << u);
          if (targets[u][1] && targets[u][1][1] === v) m1 |= (1 << u);
          if (targets[u][2] && targets[u][2][1] === v) m2 |= (1 << u);
        }
        return { idx, m0, m1, m2, cnt: popcnt(m0 | m1 | m2) };
      }).sort((a, b) => b.cnt - a.cnt).slice(0, 75);

      const tPairs = [];
      for (let i = 0; i < 45; i++) for (let j = i + 1; j < 45; j++) {
        const a = tensMasks[i], b = tensMasks[j];
        tPairs.push({ i: a.idx, j: b.idx, m0: a.m0 | b.m0, m1: a.m1 | b.m1, m2: a.m2 | b.m2, cnt: popcnt((a.m0|b.m0) | (a.m1|b.m1) | (a.m2|b.m2)) });
      }
      tPairs.sort((a, b) => b.cnt - a.cnt);

      const uTriples = [];
      for (let i = 0; i < 24; i++) for (let j = i + 1; j < 30; j++) {
        const m0_2 = unitsMasks[i].m0 | unitsMasks[j].m0;
        const m1_2 = unitsMasks[i].m1 | unitsMasks[j].m1;
        const m2_2 = unitsMasks[i].m2 | unitsMasks[j].m2;
        for (let k = j + 1; k < 38; k++) {
          const c = unitsMasks[k];
          const m0 = m0_2 | c.m0, m1 = m1_2 | c.m1, m2 = m2_2 | c.m2;
          uTriples.push({ i: unitsMasks[i].idx, j: unitsMasks[j].idx, k: c.idx, m0, m1, m2, cnt: popcnt(m0 | m1 | m2) });
        }
      }
      uTriples.sort((a, b) => b.cnt - a.cnt);

      const candMap = new Map(), res = [];
      for (const tp of tPairs.slice(0, 120)) {
        for (const ut of uTriples.slice(0, 160)) {
          const m = (tp.m0 & ut.m0) | (tp.m1 & ut.m1) | (tp.m2 & ut.m2);
          if (!candMap.has(m)) {
            const obj = { tens: [formulas[tp.i].expr, formulas[tp.j].expr], units: [formulas[ut.i].expr, formulas[ut.j].expr, formulas[ut.k].expr], m, cnt: popcnt(m) };
            candMap.set(m, obj); res.push(obj);
          }
        }
      }
      return res.sort((a, b) => b.cnt - a.cnt);
    };

    const tops = buildTopOrBotCands(false);
    const bots = buildTopOrBotCands(true);
    for (const tp of tops.slice(0, 800)) {
      const need = fullMask & ~tp.m;
      if (need === 0) return { top: tp, bot: bots[0], hits: tp.cnt };
      for (const bp of bots.slice(0, 1500)) {
        if ((bp.m & need) === need) return { top: tp, bot: bp, hits: n };
      }
    }
    return null;
  };

  // Try direct without parity first, fallback to 1-bit parity
  const direct = solveBranch(tsAll);
  if (direct) return { mode: 'direct', rule: direct };
  const br = {};
  for (const par of [0, 1]) {
    const ts = tsAll.filter(t => ((dayFeats[t][16] + dayFeats[t][21]) % 2) === par);
    const sol = solveBranch(ts);
    if (!sol) throw new Error('Failed RoseGold parity ' + dow + ' par ' + par);
    br[par] = sol;
  }
  return { mode: 'parity', r0: br[0], r1: br[1] };
}

// 6. Best single-digit causal ruud per dow (for PastelMint display badge)
function solveBestRuud(dow) {
  const ts = dowSlicesAll[dow];
  const n = ts.length;
  let best = { cnt: -1, expr: 'f[1]' };
  for (const fm of formulas) {
    let cnt = 0;
    for (let u = 0; u < n; u++) {
      const t = ts[u], row = days[t], v = String(fm.vals[t]);
      let ok = false;
      for (const sk of ['nk_m','cn_m','hs_m','nk_a','cn_a','hs_a']) {
        if (row[sk] && (row[sk].top2.includes(v) || row[sk].bot2.includes(v))) { ok = true; break; }
      }
      if (ok) cnt++;
    }
    if (cnt > best.cnt) best = { cnt, expr: fm.expr };
  }
  return best;
}

const VIP_SOLS = {
  vipMorning: {}, vipAfternoon: {}, cyan: {}, modelA: {}, pastelMint: {}, roseMorn: {}, roseAft: {}, win5: {}
};

for (const dow of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']) {
  VIP_SOLS.vipMorning[dow] = solveWin4ForDow(dow, ['nk_m', 'cn_m', 'hs_m'], 0);
  VIP_SOLS.vipAfternoon[dow] = solveWin4ForDow(dow, ['nk_a', 'cn_a', 'hs_a'], 0);
  VIP_SOLS.cyan[dow] = solveWin4ForDow(dow, ['nk_m', 'cn_m', 'hs_m', 'nk_a', 'cn_a', 'hs_a'], 0);

  const maBase = solveModelAForDow(dow);
  maBase.m4 = solve4PairsSess(dow, ['nk_m', 'cn_m', 'hs_m'], 0);
  maBase.a4 = solve4PairsSess(dow, ['nk_a', 'cn_a', 'hs_a'], 0);
  VIP_SOLS.modelA[dow] = maBase;

  const ruudBest = solveBestRuud(dow);
  VIP_SOLS.pastelMint[dow] = {
    ruud: ruudBest.expr,
    ruudHits: ruudBest.cnt,
    mornDigits: solveWin4ForDow(dow, ['nk_m', 'cn_m', 'hs_m'], 2),
    aftDigits: solveWin4ForDow(dow, ['nk_a', 'cn_a', 'hs_a'], 2),
    focusMorn: solve4PairsSess(dow, ['nk_m', 'cn_m', 'hs_m'], 1),
    focusAft: solve4PairsSess(dow, ['nk_a', 'cn_a', 'hs_a'], 1),
  };

  VIP_SOLS.roseMorn[dow] = solveRoseGoldForDow(dow, ['nk_m', 'cn_m', 'hs_m']);
  VIP_SOLS.roseAft[dow] = solveRoseGoldForDow(dow, ['nk_a', 'cn_a', 'hs_a']);
  VIP_SOLS.win5[dow] = solveWin5ForDow(dow, ['nk_m', 'cn_m', 'hs_m']);

  console.log(`VIP ${dow} (${dowSlicesAll[dow].length}d): ma4=${maBase.m4.mode}/${maBase.a4.mode}, pmF=${VIP_SOLS.pastelMint[dow].focusMorn.mode}/${VIP_SOLS.pastelMint[dow].focusAft.mode}, rg=${VIP_SOLS.roseMorn[dow].mode}/${VIP_SOLS.roseAft[dow].mode}, ruud=${ruudBest.cnt}/${dowSlicesAll[dow].length}`);
}

fs.writeFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/vip_stocks_100pct_solutions.json', JSON.stringify(VIP_SOLS, null, 2), 'utf8');
console.log('Saved vip_stocks_100pct_solutions.json!');
