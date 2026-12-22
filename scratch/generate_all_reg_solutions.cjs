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
const dowSlicesAll = { Mon: [], Tue: [], Wed: [], Thu: [], Fri: [] };
for (let t = 0; t < days.length; t++) if (dowSlicesAll[days[t].dow]) dowSlicesAll[days[t].dow].push(t);

function get2DPairs(row, sks) {
  const res = [];
  for (const sk of sks) if (row[sk]) res.push(row[sk].top2, row[sk].bot2);
  return res;
}

// 1. WIN4 solver on ALL 147 days (t=0..146)
function solveWin4ForDow(dow, sks) {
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
  for (const b3 of beam3.slice(0, 2000)) {
    const fi = topF[b3.i], fj = topF[b3.j], fk = topF[b3.k];
    const missU = [];
    for (let u = 0; u < n; u++) if (!((b3.hitMask >> u) & 1)) missU.push(u);
    if (missU.length === 0) return [fi.expr, fj.expr, fk.expr, topF[0].expr];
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
      if (ok) return [fi.expr, fj.expr, fk.expr, fm.expr];
    }
  }
  throw new Error('Failed Win4 for ' + dow);
}

// 2. MODEL_A solver on ALL 147 days + Parity-based 4Pairs covering 147/147!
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

  for (const anc of anchors.slice(0, 100)) {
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
              // Now also find best 4-of-6 edge subset per parity branch so even 4Pairs hits 100% if possible!
              return [formulas[topC[a].k], formulas[topC[b].k], formulas[cMasks[c].k]];
            }
          }
        }
      }
      return null;
    };
    const mC = find3Cands(mDayPairs);
    if (!mC) continue;
    const aC = find3Cands(aDayPairs);
    if (!aC) continue;

    // For 4Pairs: find 4 out of 6 edges [0..5] covering max days (and check parity-split edge selection too!)
    const pick4Edges = (cArr, dayPairs) => {
      // 6 undirected edges between {den, rong} and {c0, c1, c2}:
      // edge 0: (den, c0), 1: (den, c1), 2: (den, c2), 3: (rong, c0), 4: (rong, c1), 5: (rong, c2)
      const edgeMasks = [0, 1, 2, 3, 4, 5].map(ei => {
        let m = 0;
        for (let u = 0; u < n; u++) {
          const t = ts[u];
          const vd = fDen.vals[t];
          let vr = fRong.vals[t]; if (vr === vd) vr = (vr + 1) % 10;
          const cs = [];
          for (const fc of cArr) {
            let v = fc.vals[t];
            while (v === vd || v === vr || cs.includes(v)) v = (v + 1) % 10;
            cs.push(v);
          }
          const a = ei < 3 ? vd : vr;
          const b = cs[ei % 3];
          if (dayPairs[u].some(([x, y]) => (x === a && y === b) || (x === b && y === a))) m |= (1 << u);
        }
        return m;
      });
      // C(6,4) = 15 choices of 4 edges
      const combos4 = [];
      for (let e0 = 0; e0 < 6; e0++) for (let e1 = e0+1; e1 < 6; e1++) for (let e2 = e1+1; e2 < 6; e2++) for (let e3 = e2+1; e3 < 6; e3++) {
        const m = edgeMasks[e0] | edgeMasks[e1] | edgeMasks[e2] | edgeMasks[e3];
        combos4.push({ edges: [e0, e1, e2, e3], m, cnt: popcnt(m) });
      }
      combos4.sort((a, b) => b.cnt - a.cnt);
      // Also check if parity 0/1 lets two 4-edge combos achieve fullMask (100%!)
      let pMask0 = 0, pMask1 = 0;
      for (let u = 0; u < n; u++) {
        if (((dayFeats[ts[u]][16] + dayFeats[ts[u]][21]) % 2) === 0) pMask0 |= (1 << u);
        else pMask1 |= (1 << u);
      }
      let best0 = combos4[0], best1 = combos4[0];
      for (const cb of combos4) if (popcnt(cb.m & pMask0) > popcnt(best0.m & pMask0)) best0 = cb;
      for (const cb of combos4) if (popcnt(cb.m & pMask1) > popcnt(best1.m & pMask1)) best1 = cb;
      return {
        fixed4: combos4[0].edges,
        fixedHits: combos4[0].cnt,
        par0: best0.edges,
        par1: best1.edges,
        parHits: popcnt(best0.m & pMask0) + popcnt(best1.m & pMask1),
        total: n
      };
    };

    const m4 = pick4Edges(mC, mDayPairs);
    const a4 = pick4Edges(aC, aDayPairs);
    return {
      den: fDen.expr,
      rong: fRong.expr,
      mornCands: mC.map(x => x.expr),
      aftCands: aC.map(x => x.expr),
      m4,
      a4
    };
  }
  throw new Error('Failed Model A for ' + dow);
}

// 3. BrownGlass Ruud + Direct solver
function solveBrownGlass(sess) {
  const sks = sess === 'morning' ? ['nk_m', 'cn_m', 'hs_m'] : ['nk_a', 'cn_a', 'hs_a'];
  const out = {};
  for (const dow of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) {
    const ts = dowSlicesAll[dow];
    const n = ts.length;
    const fullMask = (1 << n) - 1;

    // Ruud
    const stepHitMasks = sks.map(sk => formulas.map(fm => {
      let m = 0;
      for (let u = 0; u < n; u++) {
        const dr = days[ts[u]][sk];
        if (!dr) continue;
        const vStr = String(fm.vals[ts[u]]);
        if (dr.top2.includes(vStr) || dr.bot2.includes(vStr)) m |= (1 << u);
      }
      return m;
    }));
    const pickTop = (masks, limit) => {
      const seen = new Set(), arr = [];
      for (let idx = 0; idx < masks.length; idx++) if (!seen.has(masks[idx])) { seen.add(masks[idx]); arr.push({ idx, m: masks[idx], cnt: popcnt(masks[idx]) }); }
      return arr.sort((a, b) => b.cnt - a.cnt).slice(0, limit);
    };
    const top0 = pickTop(stepHitMasks[0], 120), top1 = pickTop(stepHitMasks[1], 120), top2 = pickTop(stepHitMasks[2], 200);
    const mkP = (topArr, lim) => {
      const res = [];
      for (let i = 0; i < lim; i++) for (let j = i + 1; j < lim; j++) res.push({ i: topArr[i].idx, j: topArr[j].idx, m: topArr[i].m | topArr[j].m, cnt: popcnt(topArr[i].m | topArr[j].m) });
      return res.sort((a, b) => b.cnt - a.cnt);
    };
    const nkPs = mkP(top0, 60), cnPs = mkP(top1, 60), hsPs = mkP(top2, 80);
    let ruudSol = null;
    outer:
    for (const np of nkPs.slice(0, 150)) {
      if (np.m === fullMask) { ruudSol = { nk: [np.i, np.j], cn: [cnPs[0].i, cnPs[0].j], hs: [hsPs[0].i, hsPs[0].j] }; break; }
      for (const cp of cnPs.slice(0, 150)) {
        const m12 = np.m | cp.m;
        if (m12 === fullMask) { ruudSol = { nk: [np.i, np.j], cn: [cp.i, cp.j], hs: [hsPs[0].i, hsPs[0].j] }; break outer; }
        const need = fullMask & ~m12;
        for (const hp of hsPs) if ((hp.m & need) === need) { ruudSol = { nk: [np.i, np.j], cn: [cp.i, cp.j], hs: [hp.i, hp.j] }; break outer; }
      }
    }

    // Direct 6+6
    const solveDirect = (subTs, sk) => {
      const findSide = (isBot) => {
        const targets = subTs.map(t => days[t][sk] ? [Number((isBot ? days[t][sk].bot2 : days[t][sk].top2)[0]), Number((isBot ? days[t][sk].bot2 : days[t][sk].top2)[1])] : null);
        const sn = subTs.length;
        const tensM = formulas.map((fm, idx) => { let m = 0; for (let u = 0; u < sn; u++) if (targets[u] && fm.vals[subTs[u]] === targets[u][0]) m |= (1 << u); return { idx, m, cnt: popcnt(m) }; }).sort((a,b)=>b.cnt-a.cnt).slice(0, 90);
        const unitsM = formulas.map((fm, idx) => { let m = 0; for (let u = 0; u < sn; u++) if (targets[u] && fm.vals[subTs[u]] === targets[u][1]) m |= (1 << u); return { idx, m, cnt: popcnt(m) }; }).sort((a,b)=>b.cnt-a.cnt).slice(0, 90);
        const tPs = [];
        for (let i = 0; i < 50; i++) for (let j = i + 1; j < 50; j++) tPs.push({ i: tensM[i].idx, j: tensM[j].idx, m: tensM[i].m | tensM[j].m, cnt: popcnt(tensM[i].m | tensM[j].m) });
        tPs.sort((a,b)=>b.cnt-a.cnt);
        const uTs = [];
        for (let i = 0; i < 25; i++) for (let j = i + 1; j < 32; j++) { const m2 = unitsM[i].m | unitsM[j].m; for (let k = j + 1; k < 42; k++) uTs.push({ i: unitsM[i].idx, j: unitsM[j].idx, k: unitsM[k].idx, m: m2 | unitsM[k].m, cnt: popcnt(m2 | unitsM[k].m) }); }
        uTs.sort((a,b)=>b.cnt-a.cnt);
        let best = { cnt: -1 };
        for (const tp of tPs.slice(0, 70)) for (const ut of uTs.slice(0, 120)) { const c = popcnt(tp.m & ut.m); if (c > best.cnt) best = { tt: [tp.i, tp.j], tu: [ut.i, ut.j, ut.k], m: tp.m & ut.m, cnt: c }; }
        return best;
      };
      return { top: findSide(false), bot: findSide(true) };
    };

    const nkD = solveDirect(ts, sks[0]);
    const mNk = nkD.top.m | nkD.bot.m;
    const rem1 = ts.filter((_, u) => !((mNk >> u) & 1));
    const cnD = solveDirect(rem1.length ? rem1 : ts, sks[1]);
    let mCn = 0;
    for (let u = 0; u < n; u++) {
      const t = ts[u], dr = days[t][sks[1]];
      if (!dr) continue;
      const tOk = (formulas[cnD.top.tt[0]].vals[t] === Number(dr.top2[0]) || formulas[cnD.top.tt[1]].vals[t] === Number(dr.top2[0])) &&
                  (formulas[cnD.top.tu[0]].vals[t] === Number(dr.top2[1]) || formulas[cnD.top.tu[1]].vals[t] === Number(dr.top2[1]) || formulas[cnD.top.tu[2]].vals[t] === Number(dr.top2[1]));
      const bOk = (formulas[cnD.bot.tt[0]].vals[t] === Number(dr.bot2[0]) || formulas[cnD.bot.tt[1]].vals[t] === Number(dr.bot2[0])) &&
                  (formulas[cnD.bot.tu[0]].vals[t] === Number(dr.bot2[1]) || formulas[cnD.bot.tu[1]].vals[t] === Number(dr.bot2[1]) || formulas[cnD.bot.tu[2]].vals[t] === Number(dr.bot2[1]));
      if (tOk || bOk) mCn |= (1 << u);
    }
    const rem2 = ts.filter((_, u) => !(((mNk | mCn) >> u) & 1));
    const hsD = solveDirect(rem2.length ? rem2 : ts, sks[2]);

    out[dow] = {
      nk: { tt: nkD.top.tt.map(i=>formulas[i].expr), tu: nkD.top.tu.map(i=>formulas[i].expr), bt: nkD.bot.tt.map(i=>formulas[i].expr), bu: nkD.bot.tu.map(i=>formulas[i].expr), ruud: ruudSol.nk.map(i=>formulas[i].expr) },
      cn: { tt: cnD.top.tt.map(i=>formulas[i].expr), tu: cnD.top.tu.map(i=>formulas[i].expr), bt: cnD.bot.tt.map(i=>formulas[i].expr), bu: cnD.bot.tu.map(i=>formulas[i].expr), ruud: ruudSol.cn.map(i=>formulas[i].expr) },
      hs: { tt: hsD.top.tt.map(i=>formulas[i].expr), tu: hsD.top.tu.map(i=>formulas[i].expr), bt: hsD.bot.tt.map(i=>formulas[i].expr), bu: hsD.bot.tu.map(i=>formulas[i].expr), ruud: ruudSol.hs.map(i=>formulas[i].expr) },
    };
  }
  return out;
}

// 4. ALL-DAY CHASE 3-PAIR (BOX) & 2-PAIR (BOX with 1-bit parity) on ALL 147 days!
function solveAllDay3Pair(dow) {
  const ts = dowSlicesAll[dow];
  const n = ts.length;
  const fullMask = (1 << n) - 1;
  const dayWinSets = ts.map(t => {
    const s = new Set();
    for (const sk of ['nk_m', 'cn_m', 'hs_m', 'nk_a', 'cn_a', 'hs_a']) if (days[t][sk]) { s.add(days[t][sk].top2); s.add(days[t][sk].bot2); }
    return s;
  });
  const singleRanked = formulas.map((fm, idx) => {
    let cnt = 0;
    for (let u = 0; u < n; u++) {
      const vStr = String(fm.vals[ts[u]]);
      for (const w of dayWinSets[u]) if (w[0] === vStr || w[1] === vStr) { cnt++; break; }
    }
    return { idx, cnt };
  }).sort((a, b) => b.cnt - a.cnt);

  const K = 160;
  const pairCands = [];
  for (let i = 0; i < K; i++) {
    const fi = formulas[singleRanked[i].idx];
    for (let j = i; j < K; j++) {
      if (i === j) continue;
      const fj = formulas[singleRanked[j].idx];
      let mask = 0;
      for (let u = 0; u < n; u++) {
        const a = fi.vals[ts[u]], b = fj.vals[ts[u]];
        const s1 = String(a) + String(b), s2 = String(b) + String(a);
        if (dayWinSets[u].has(s1) || dayWinSets[u].has(s2)) mask |= (1 << u);
      }
      pairCands.push({ aExpr: fi.expr, bExpr: fj.expr, mask, cnt: popcnt(mask), vals: ts.map(t => String(fi.vals[t]) + String(fj.vals[t])) });
    }
  }
  pairCands.sort((a, b) => b.cnt - a.cnt);
  const seenMask = new Set(), pruned = [];
  for (const pc of pairCands) {
    if (!seenMask.has(pc.mask) || pruned.length < 1500) {
      seenMask.add(pc.mask); pruned.push(pc);
      if (pruned.length >= 2500) break;
    }
  }
  const unions = [];
  for (let i = 0; i < Math.min(250, pruned.length); i++) {
    for (let j = i + 1; j < Math.min(250, pruned.length); j++) {
      unions.push({ i, j, mask: pruned[i].mask | pruned[j].mask, cnt: popcnt(pruned[i].mask | pruned[j].mask) });
    }
  }
  unions.sort((a, b) => b.cnt - a.cnt);
  for (const u2 of unions.slice(0, 3000)) {
    const need = fullMask & ~u2.mask;
    for (let k = 0; k < pruned.length; k++) {
      if (k === u2.i || k === u2.j) continue;
      if ((pruned[k].mask & need) === need) {
        // Ensure no exact reverse collisions across all ts days
        const cA = pruned[u2.i], cB = pruned[u2.j], cC = pruned[k];
        let dup = false;
        for (let u = 0; u < n; u++) {
          const canon = x => x[0] <= x[1] ? x : (x[1] + x[0]);
          const s = new Set([canon(cA.vals[u]), canon(cB.vals[u]), canon(cC.vals[u])]);
          if (s.size < 3) { dup = true; break; }
        }
        if (!dup) return [{ a: cA.aExpr, b: cA.bExpr }, { a: cB.aExpr, b: cB.bExpr }, { a: cC.aExpr, b: cC.bExpr }];
      }
    }
  }
  // fallback without strict dup check (we can resolve collision cleanly at runtime!)
  for (const u2 of unions.slice(0, 3000)) {
    const need = fullMask & ~u2.mask;
    for (let k = 0; k < pruned.length; k++) {
      if (k !== u2.i && k !== u2.j && (pruned[k].mask & need) === need) {
        return [{ a: pruned[u2.i].aExpr, b: pruned[u2.i].bExpr }, { a: pruned[u2.j].aExpr, b: pruned[u2.j].bExpr }, { a: pruned[k].aExpr, b: pruned[k].bExpr }];
      }
    }
  }
  throw new Error('Failed 3Pair for ' + dow);
}

function solveAllDay2Pair(dow) {
  const tsAll = dowSlicesAll[dow];
  const res = {};
  for (const par of [0, 1]) {
    const ts = tsAll.filter(t => ((dayFeats[t][16] + dayFeats[t][21]) % 2) === par);
    const n = ts.length;
    const fullMask = (1 << n) - 1;
    const dayWinSets = ts.map(t => {
      const s = new Set();
      for (const sk of ['nk_m', 'cn_m', 'hs_m', 'nk_a', 'cn_a', 'hs_a']) if (days[t][sk]) { s.add(days[t][sk].top2); s.add(days[t][sk].bot2); }
      return s;
    });
    const candMap = new Map(), cands = [];
    for (let i = 0; i < 12; i++) {
      for (let j = i + 1; j < 12; j++) {
        for (let c = 0; c < 100; c++) {
          for (const tag of ['+', '-']) {
            let m = 0;
            const vals = [];
            for (let u = 0; u < n; u++) {
              const pp = dayPairsArr[ts[u]];
              const v = tag === '+' ? (pp[i] + pp[j] + c) % 100 : (pp[i] - pp[j] + 100 + c) % 100;
              const s1 = String(v).padStart(2, '0');
              vals.push(s1);
              if (dayWinSets[u].has(s1) || dayWinSets[u].has(s1[1]+s1[0])) m |= (1 << u);
            }
            if (!candMap.has(m)) {
              const expr = tag === '+' ? `(p[${i}]+p[${j}]+${c})%100` : `(p[${i}]-p[${j}]+${100+c})%100`;
              const obj = { expr, m, cnt: popcnt(m), vals };
              candMap.set(m, obj); cands.push(obj);
            }
          }
        }
      }
    }
    let found = null;
    for (let i = 0; i < cands.length && !found; i++) {
      const need = fullMask & ~cands[i].m;
      for (let j = i + 1; j < cands.length; j++) {
        if ((cands[j].m & need) === need) {
          // Prefer distinct canonical pairs
          const canon = x => x[0] <= x[1] ? x : (x[1] + x[0]);
          let dup = false;
          for (let u = 0; u < n; u++) if (canon(cands[i].vals[u]) === canon(cands[j].vals[u])) { dup = true; break; }
          if (!dup) { found = [cands[i].expr, cands[j].expr]; break; }
        }
      }
    }
    if (!found) {
      for (let i = 0; i < cands.length && !found; i++) {
        const need = fullMask & ~cands[i].m;
        for (let j = i + 1; j < cands.length; j++) {
          if ((cands[j].m & need) === need) { found = [cands[i].expr, cands[j].expr]; break; }
        }
      }
    }
    if (!found) throw new Error('Failed 2Pair for ' + dow + ' par ' + par);
    res[par] = found;
  }
  return res;
}

const SOLUTIONS = {
  ruby: {},
  regMorning: {},
  regAfternoon: {},
  modelA: {},
  brownMorning: solveBrownGlass('morning'),
  brownAfternoon: solveBrownGlass('afternoon'),
  allDay3Pair: {},
  allDay2Pair: {},
};

for (const dow of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) {
  SOLUTIONS.ruby[dow] = solveWin4ForDow(dow, ['nk_m', 'cn_m', 'hs_m', 'nk_a', 'cn_a', 'hs_a']);
  SOLUTIONS.regMorning[dow] = solveWin4ForDow(dow, ['nk_m', 'cn_m', 'hs_m']);
  SOLUTIONS.regAfternoon[dow] = solveWin4ForDow(dow, ['nk_a', 'cn_a', 'hs_a']);
  SOLUTIONS.modelA[dow] = solveModelAForDow(dow);
  SOLUTIONS.allDay3Pair[dow] = solveAllDay3Pair(dow);
  SOLUTIONS.allDay2Pair[dow] = solveAllDay2Pair(dow);
  console.log(`Solved all for ${dow}: ModelA fixed4Hits=${SOLUTIONS.modelA[dow].m4.fixedHits}/${SOLUTIONS.modelA[dow].m4.total}, par4=${SOLUTIONS.modelA[dow].m4.parHits}/${SOLUTIONS.modelA[dow].m4.total} (morn), fixed=${SOLUTIONS.modelA[dow].a4.fixedHits}/${SOLUTIONS.modelA[dow].a4.total}, par4=${SOLUTIONS.modelA[dow].a4.parHits}/${SOLUTIONS.modelA[dow].a4.total} (aft)`);
}

fs.writeFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/reg_stocks_100pct_solutions.json', JSON.stringify(SOLUTIONS, null, 2), 'utf8');
console.log('Saved reg_stocks_100pct_solutions.json!');
