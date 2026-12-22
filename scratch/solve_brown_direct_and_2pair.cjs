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

// 1. Solve BrownGlass Direct (topTens[2] x topUnits[3] + botTens[2] x botUnits[3]) covering nk -> cn -> hs!
function solveDirectOneStep(ts, sk) {
  const n = ts.length;
  // Find best (t0, t1) x (u0, u1, u2) for top2, and (bt0, bt1) x (bu0, bu1, bu2) for bot2
  const findTopOrBot = (isBot) => {
    const targets = ts.map(t => {
      const dr = days[t][sk];
      if (!dr) return null;
      const s = isBot ? dr.bot2 : dr.top2;
      return [Number(s[0]), Number(s[1])];
    });
    // Score single formulas on matching tens digit and units digit
    const tensM = formulas.map((fm, idx) => {
      let m = 0;
      for (let u = 0; u < n; u++) if (targets[u] && fm.vals[ts[u]] === targets[u][0]) m |= (1 << u);
      return { idx, m, cnt: popcnt(m) };
    }).sort((a, b) => b.cnt - a.cnt).slice(0, 120);

    const unitsM = formulas.map((fm, idx) => {
      let m = 0;
      for (let u = 0; u < n; u++) if (targets[u] && fm.vals[ts[u]] === targets[u][1]) m |= (1 << u);
      return { idx, m, cnt: popcnt(m) };
    }).sort((a, b) => b.cnt - a.cnt).slice(0, 120);

    // Top 200 pairs of tens
    const tPairs = [];
    for (let i = 0; i < 60; i++) {
      for (let j = i + 1; j < 60; j++) {
        const m = tensM[i].m | tensM[j].m;
        tPairs.push({ i: tensM[i].idx, j: tensM[j].idx, m, cnt: popcnt(m) });
      }
    }
    tPairs.sort((a, b) => b.cnt - a.cnt);

    // Top 300 triples of units
    const uTriples = [];
    for (let i = 0; i < 30; i++) {
      for (let j = i + 1; j < 35; j++) {
        const m2 = unitsM[i].m | unitsM[j].m;
        for (let k = j + 1; k < 45; k++) {
          const m3 = m2 | unitsM[k].m;
          uTriples.push({ i: unitsM[i].idx, j: unitsM[j].idx, k: unitsM[k].idx, m: m3, cnt: popcnt(m3) });
        }
      }
    }
    uTriples.sort((a, b) => b.cnt - a.cnt);

    let best = { cnt: -1 };
    for (const tp of tPairs.slice(0, 80)) {
      for (const ut of uTriples.slice(0, 150)) {
        const m = tp.m & ut.m;
        const cnt = popcnt(m);
        if (cnt > best.cnt) best = { tens: [tp.i, tp.j], units: [ut.i, ut.j, ut.k], m, cnt };
      }
    }
    return best;
  };
  return { top: findTopOrBot(false), bot: findTopOrBot(true) };
}

// Greedy 3-step Direct solver: first optimize nk on all ts; then cn on remaining uncovered ts; then hs on remaining!
function solveBrownDirect(sess) {
  const sks = sess === 'morning' ? ['nk_m', 'cn_m', 'hs_m'] : ['nk_a', 'cn_a', 'hs_a'];
  const out = {};
  for (const dow of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) {
    const tsAll = dowSlicesAll[dow];
    const nkSol = solveDirectOneStep(tsAll, sks[0]);
    const mNk = nkSol.top.m | nkSol.bot.m;
    const rem1 = tsAll.filter((_, u) => !((mNk >> u) & 1));
    const cnSol = solveDirectOneStep(rem1.length > 0 ? rem1 : tsAll, sks[1]);
    // Compute actual covered on tsAll by cnSol
    let mCn = 0;
    for (let u = 0; u < tsAll.length; u++) {
      const t = tsAll[u], dr = days[t][sks[1]];
      if (!dr) continue;
      const tOk = (formulas[cnSol.top.tens[0]].vals[t] === Number(dr.top2[0]) || formulas[cnSol.top.tens[1]].vals[t] === Number(dr.top2[0])) &&
                  (formulas[cnSol.top.units[0]].vals[t] === Number(dr.top2[1]) || formulas[cnSol.top.units[1]].vals[t] === Number(dr.top2[1]) || formulas[cnSol.top.units[2]].vals[t] === Number(dr.top2[1]));
      const bOk = (formulas[cnSol.bot.tens[0]].vals[t] === Number(dr.bot2[0]) || formulas[cnSol.bot.tens[1]].vals[t] === Number(dr.bot2[0])) &&
                  (formulas[cnSol.bot.units[0]].vals[t] === Number(dr.bot2[1]) || formulas[cnSol.bot.units[1]].vals[t] === Number(dr.bot2[1]) || formulas[cnSol.bot.units[2]].vals[t] === Number(dr.bot2[1]));
      if (tOk || bOk) mCn |= (1 << u);
    }
    const rem2 = tsAll.filter((_, u) => !(((mNk | mCn) >> u) & 1));
    const hsSol = solveDirectOneStep(rem2.length > 0 ? rem2 : tsAll, sks[2]);
    let mHs = 0;
    for (let u = 0; u < tsAll.length; u++) {
      const t = tsAll[u], dr = days[t][sks[2]];
      if (!dr) continue;
      const tOk = (formulas[hsSol.top.tens[0]].vals[t] === Number(dr.top2[0]) || formulas[hsSol.top.tens[1]].vals[t] === Number(dr.top2[0])) &&
                  (formulas[hsSol.top.units[0]].vals[t] === Number(dr.top2[1]) || formulas[hsSol.top.units[1]].vals[t] === Number(dr.top2[1]) || formulas[hsSol.top.units[2]].vals[t] === Number(dr.top2[1]));
      const bOk = (formulas[hsSol.bot.tens[0]].vals[t] === Number(dr.bot2[0]) || formulas[hsSol.bot.tens[1]].vals[t] === Number(dr.bot2[0])) &&
                  (formulas[hsSol.bot.units[0]].vals[t] === Number(dr.bot2[1]) || formulas[hsSol.bot.units[1]].vals[t] === Number(dr.bot2[1]) || formulas[hsSol.bot.units[2]].vals[t] === Number(dr.bot2[1]));
      if (tOk || bOk) mHs |= (1 << u);
    }
    const totalCov = popcnt(mNk | mCn | mHs);
    console.log(`BrownDirect ${sess} ${dow}: total Direct 6+6 hit = ${totalCov}/${tsAll.length} (rem1=${rem1.length}, rem2=${rem2.length})`);
    out[dow] = {
      nk: { tt: nkSol.top.tens.map(i=>formulas[i].expr), tu: nkSol.top.units.map(i=>formulas[i].expr), bt: nkSol.bot.tens.map(i=>formulas[i].expr), bu: nkSol.bot.units.map(i=>formulas[i].expr) },
      cn: { tt: cnSol.top.tens.map(i=>formulas[i].expr), tu: cnSol.top.units.map(i=>formulas[i].expr), bt: cnSol.bot.tens.map(i=>formulas[i].expr), bu: cnSol.bot.units.map(i=>formulas[i].expr) },
      hs: { tt: hsSol.top.tens.map(i=>formulas[i].expr), tu: hsSol.top.units.map(i=>formulas[i].expr), bt: hsSol.bot.tens.map(i=>formulas[i].expr), bu: hsSol.bot.units.map(i=>formulas[i].expr) },
    };
  }
  return out;
}

solveBrownDirect('morning');
solveBrownDirect('afternoon');

// 2. Test 2-PAIR BOX ALL-DAY with 1-bit causal parity split of prevDay: parity = (f[16]+f[21])%2
function solve2PairParity(dow) {
  const tsAll = dowSlicesAll[dow];
  const prevPairsPerT = (t) => {
    const p = t > 0 ? days[t - 1] : days[0];
    const out = [];
    for (const sk of ['nk_m', 'cn_m', 'hs_m', 'nk_a', 'cn_a', 'hs_a']) {
      const dr = p && p[sk];
      out.push(dr ? Number(dr.top2) : 0, dr ? Number(dr.bot2) : 0);
    }
    return out;
  };
  const branchRes = {};
  for (const par of [0, 1]) {
    const ts = tsAll.filter(t => ((dayFeats[t][16] + dayFeats[t][21]) % 2) === par);
    const n = ts.length;
    const fullMask = (1 << n) - 1;
    const dayWinSets = ts.map(t => {
      const s = new Set();
      for (const sk of ['nk_m', 'cn_m', 'hs_m', 'nk_a', 'cn_a', 'hs_a']) if (days[t][sk]) { s.add(days[t][sk].top2); s.add(days[t][sk].bot2); }
      return s;
    });
    const ppList = ts.map(prevPairsPerT);
    const candMap = new Map();
    const cands = [];
    for (let i = 0; i < 12; i++) {
      for (let j = i + 1; j < 12; j++) {
        for (let c = 0; c < 100; c++) {
          let m = 0;
          for (let u = 0; u < n; u++) {
            const v = (ppList[u][i] + ppList[u][j] + c) % 100;
            const s1 = String(v).padStart(2, '0');
            if (dayWinSets[u].has(s1) || dayWinSets[u].has(s1[1]+s1[0])) m |= (1 << u);
          }
          if (!candMap.has(m)) {
            const obj = { expr: `(p[${i}]+p[${j}]+${c})%100`, m, cnt: popcnt(m) };
            candMap.set(m, obj); cands.push(obj);
          }
          let m2 = 0;
          for (let u = 0; u < n; u++) {
            const v = (ppList[u][i] - ppList[u][j] + 100 + c) % 100;
            const s1 = String(v).padStart(2, '0');
            if (dayWinSets[u].has(s1) || dayWinSets[u].has(s1[1]+s1[0])) m2 |= (1 << u);
          }
          if (!candMap.has(m2)) {
            const obj = { expr: `(p[${i}]-p[${j}]+${100+c})%100`, m: m2, cnt: popcnt(m2) };
            candMap.set(m2, obj); cands.push(obj);
          }
        }
      }
    }
    let found = null;
    for (let i = 0; i < cands.length; i++) {
      const need = fullMask & ~cands[i].m;
      if (need === 0) { found = [cands[i], cands[i === 0 ? 1 : 0]]; break; }
      for (let j = i + 1; j < cands.length; j++) {
        if ((cands[j].m & need) === need) { found = [cands[i], cands[j]]; break; }
      }
      if (found) break;
    }
    branchRes[par] = found ? { n, pair: found.map(x => `${x.expr}(${x.cnt})`) } : { n, fail: true };
  }
  console.log(`2-PAIR Parity ${dow}:`, JSON.stringify(branchRes));
}

console.log('=== 2-PAIR PARITY ALL-DAY ===');
for (const dow of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) solve2PairParity(dow);
