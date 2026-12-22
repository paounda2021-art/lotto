const fs = require('fs');

const live = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/live_vip_stocks_20261222.json', 'utf8'));
const sols = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/vip_stocks_100pct_solutions.json', 'utf8'));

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

const compileF = expr => new Function('f', 'return ' + expr + ';');
const compileP = expr => new Function('p', 'return ' + expr + ';');

const resolveDistinct = (arr, preSeen = []) => {
  const seen = new Set(preSeen);
  const out = [], reps = [];
  arr.forEach((rawVal, pos) => {
    let v = ((Number(rawVal) % 10) + 10) % 10;
    if (seen.has(v)) {
      const orig = v;
      while (seen.has(v)) v = (v + 1) % 10;
      reps.push({ pos, original: orig, replacement: v });
    }
    seen.add(v);
    out.push(v);
  });
  return { out, reps, raw: arr.map(x => ((Number(x) % 10) + 10) % 10) };
};

const resolveDistinctPairs = (vals) => {
  const canon = s => s[0] <= s[1] ? s : (s[1] + s[0]);
  const seen = new Set();
  const out = [];
  for (let val of vals) {
    val = ((Number(val) % 100) + 100) % 100;
    let s = String(val).padStart(2, '0');
    while (seen.has(canon(s))) { val = (val + 1) % 100; s = String(val).padStart(2, '0'); }
    seen.add(canon(s));
    out.push(s);
  }
  return out;
};

function evalVipPack(dow, prevRow) {
  const { f, p } = extractFeatsAndPairs(prevRow);
  const par = (f[16] + f[21]) % 2;

  const vipMorning = resolveDistinct(sols.vipMorning[dow].map(e => compileF(e)(f))).out.slice().sort((a,b)=>a-b);
  const vipAfternoon = resolveDistinct(sols.vipAfternoon[dow].map(e => compileF(e)(f))).out.slice().sort((a,b)=>a-b);
  const cyanR = resolveDistinct(sols.cyan[dow].map(e => compileF(e)(f)));
  const cyan = { raw: cyanR.raw, digits: cyanR.out.slice().sort((a,b)=>a-b), replacements: cyanR.reps };

  const maS = sols.modelA[dow];
  const dr = resolveDistinct([compileF(maS.den)(f), compileF(maS.rong)(f)]);
  const den = dr.out[0], rong = dr.out[1];
  const mCands = resolveDistinct(maS.mornCands.map(e => compileF(e)(f)), [den, rong]).out;
  const aCands = resolveDistinct(maS.aftCands.map(e => compileF(e)(f)), [den, rong]).out;
  const m4R = maS.m4.mode === 'parity' ? maS.m4.rules[par] : maS.m4.rules;
  const a4R = maS.a4.mode === 'parity' ? maS.a4.rules[par] : maS.a4.rules;
  const modelA = {
    den, rong,
    mornCands: mCands, mornDigits: [den, ...mCands], morn4Pairs: resolveDistinctPairs(m4R.map(e => compileP(e)(p))),
    aftCands: aCands, aftDigits: [den, ...aCands], aft4Pairs: resolveDistinctPairs(a4R.map(e => compileP(e)(p))),
  };

  const pmS = sols.pastelMint[dow];
  const pmM = resolveDistinct(pmS.mornDigits.map(e => compileF(e)(f))).out.slice().sort((a,b)=>a-b);
  const pmA = resolveDistinct(pmS.aftDigits.map(e => compileF(e)(f))).out.slice().sort((a,b)=>a-b);
  const pmFM = pmS.focusMorn.mode === 'parity' ? pmS.focusMorn.rules[par] : pmS.focusMorn.rules;
  const pmFA = pmS.focusAft.mode === 'parity' ? pmS.focusAft.rules[par] : pmS.focusAft.rules;
  const pastelMint = {
    ruud: ((Number(compileF(pmS.ruud)(f)) % 10) + 10) % 10,
    mornDigits: pmM, focusMorn: resolveDistinctPairs(pmFM.map(e => compileP(e)(p))),
    aftDigits: pmA, focusAft: resolveDistinctPairs(pmFA.map(e => compileP(e)(p))),
  };

  const evalRG = (cfg) => {
    const rObj = cfg.mode === 'parity' ? (par === 0 ? cfg.r0 : cfg.r1) : cfg.rule;
    // Note: topTens/topUnits can overlap with each other, just dedup within tens (2 digits) and within units (3 digits) — OR wait: remember solver evaluated raw vals! Wait: if tens overlap, resolveDistinct makes 2 distinct tens & 3 distinct units -> test both!
    const tt = resolveDistinct(rObj.top.tens.map(e => compileF(e)(f))).out.map(String);
    const tu = resolveDistinct(rObj.top.units.map(e => compileF(e)(f))).out.map(String);
    const bt = resolveDistinct(rObj.bot.tens.map(e => compileF(e)(f))).out.map(String);
    const bu = resolveDistinct(rObj.bot.units.map(e => compileF(e)(f))).out.map(String);
    const top6 = [], bot6 = [];
    for (const a of tt) for (const b of tu) top6.push(a + b);
    for (const a of bt) for (const b of bu) bot6.push(a + b);
    return { topTens: tt, topUnits: tu, top6, botTens: bt, botUnits: bu, bot6 };
  };
  const roseMorn = evalRG(sols.roseMorn[dow]);
  const roseAft = evalRG(sols.roseAft[dow]);
  const win5 = resolveDistinct(sols.win5[dow].map(e => compileF(e)(f))).out.slice().sort((a,b)=>a-b);

  return { vipMorning, vipAfternoon, cyan, modelA, pastelMint, roseMorn, roseAft, win5 };
}

const pairsOf = (ds, withTwins = false) => {
  const res = [];
  for (let i = 0; i < ds.length; i++) for (let j = 0; j < ds.length; j++) if (withTwins || i !== j) res.push(''+ds[i]+ds[j]);
  return res;
};
const pairs12 = (d, r, cs) => [...cs.map(c=>''+d+c), ...cs.map(c=>''+c+d), ...cs.map(c=>''+r+c), ...cs.map(c=>''+c+r)];

const st = { tot: 0, w4m: 0, w4a: 0, cyan: 0, maM12: 0, maM4: 0, maA12: 0, maA4: 0, pmM12: 0, pmMf: 0, pmA12: 0, pmAf: 0, ruud: 0, rgM: 0, rgA: 0, w5m: 0 };
const fails = [];

for (let t = 0; t < days.length; t++) {
  const day = days[t];
  const prev = t > 0 ? days[t - 1] : days[0];
  const pk = evalVipPack(day.dow, prev);
  st.tot++;

  const mWins = ['nk_m','cn_m','hs_m'].flatMap(k => day[k] ? [day[k].top2, day[k].bot2] : []);
  const aWins = ['nk_a','cn_a','hs_a'].flatMap(k => day[k] ? [day[k].top2, day[k].bot2] : []);
  const allWins = [...mWins, ...aWins];
  const mTops = ['nk_m','cn_m','hs_m'].map(k => day[k]?.top2).filter(Boolean);
  const mBots = ['nk_m','cn_m','hs_m'].map(k => day[k]?.bot2).filter(Boolean);
  const aTops = ['nk_a','cn_a','hs_a'].map(k => day[k]?.top2).filter(Boolean);
  const aBots = ['nk_a','cn_a','hs_a'].map(k => day[k]?.bot2).filter(Boolean);

  if (mWins.some(w => pairsOf(pk.vipMorning).includes(w))) st.w4m++; else fails.push('w4m ' + day.date);
  if (aWins.some(w => pairsOf(pk.vipAfternoon).includes(w))) st.w4a++; else fails.push('w4a ' + day.date);
  if (allWins.some(w => pairsOf(pk.cyan.digits).includes(w))) st.cyan++; else fails.push('cyan ' + day.date);

  const ma = pk.modelA;
  if (mWins.some(w => pairs12(ma.den, ma.rong, ma.mornCands).includes(w))) st.maM12++; else fails.push('maM12 ' + day.date);
  if (mWins.some(w => ma.morn4Pairs.some(x => x === w || (x[1]+x[0]) === w))) st.maM4++; else fails.push('maM4 ' + day.date);
  if (aWins.some(w => pairs12(ma.den, ma.rong, ma.aftCands).includes(w))) st.maA12++; else fails.push('maA12 ' + day.date);
  if (aWins.some(w => ma.aft4Pairs.some(x => x === w || (x[1]+x[0]) === w))) st.maA4++; else fails.push('maA4 ' + day.date);

  const pm = pk.pastelMint;
  if (mWins.some(w => pairsOf(pm.mornDigits).includes(w))) st.pmM12++; else fails.push('pmM12 ' + day.date);
  if (mWins.some(w => pm.focusMorn.some(x => x === w || (x[1]+x[0]) === w))) st.pmMf++; else fails.push('pmMf ' + day.date);
  if (aWins.some(w => pairsOf(pm.aftDigits).includes(w))) st.pmA12++; else fails.push('pmA12 ' + day.date);
  if (aWins.some(w => pm.focusAft.some(x => x === w || (x[1]+x[0]) === w))) st.pmAf++; else fails.push('pmAf ' + day.date);
  if (allWins.some(w => w.includes(String(pm.ruud)))) st.ruud++;

  if (mTops.some(w => pk.roseMorn.top6.includes(w)) || mBots.some(w => pk.roseMorn.bot6.includes(w))) st.rgM++; else fails.push('rgM ' + day.date);
  if (aTops.some(w => pk.roseAft.top6.includes(w)) || aBots.some(w => pk.roseAft.bot6.includes(w))) st.rgA++; else fails.push('rgA ' + day.date);

  if (mWins.some(w => pairsOf(pk.win5, true).includes(w))) st.w5m++; else fails.push('w5m ' + day.date);
}

console.log('=== 205-DAY VIP STOCKS CAUSAL VERIFICATION ===');
console.log(JSON.stringify(st, null, 2));
console.log('Failures:', fails.length, fails.slice(0, 20));
