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

function extractFeatsAndPairs(prevRow) {
  const g = (row, k) => (row && row[k]) ? row[k] : { top3: '000', top2: '00', bot2: '00' };
  const f = [];
  const p = [];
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
  const out = [];
  const reps = [];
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
    while (seen.has(canon(s))) {
      val = (val + 1) % 100;
      s = String(val).padStart(2, '0');
    }
    seen.add(canon(s));
    out.push(s);
  }
  return out;
};

function evalPack(dow, prevRow) {
  const { f, p } = extractFeatsAndPairs(prevRow);
  const par = (f[16] + f[21]) % 2;

  const regM = resolveDistinct(sols.regMorning[dow].map(e => compileF(e)(f)));
  const regA = resolveDistinct(sols.regAfternoon[dow].map(e => compileF(e)(f)));
  const ruby = resolveDistinct(sols.ruby[dow].map(e => compileF(e)(f)));

  const maS = sols.modelA[dow];
  const denRong = resolveDistinct([compileF(maS.den)(f), compileF(maS.rong)(f)]);
  const den = denRong.out[0], rong = denRong.out[1];
  const mCands = resolveDistinct(maS.mornCands.map(e => compileF(e)(f)), [den, rong]).out;
  const aCands = resolveDistinct(maS.aftCands.map(e => compileF(e)(f)), [den, rong]).out;
  const m4Rules = maS.m4_exact.mode === 'parity' ? maS.m4_exact.rules[par] : maS.m4_exact.rules;
  const a4Rules = maS.a4_exact.mode === 'parity' ? maS.a4_exact.rules[par] : maS.a4_exact.rules;
  const morn4Pairs = resolveDistinctPairs(m4Rules.map(e => compileP(e)(p)));
  const aft4Pairs = resolveDistinctPairs(a4Rules.map(e => compileP(e)(p)));

  const evalBrownSide = (cfg) => {
    const out = {};
    for (const mk of ['nk', 'cn', 'hs']) {
      const c = cfg[mk];
      const tt = resolveDistinct(c.tt.map(e => compileF(e)(f))).out;
      const tu = resolveDistinct(c.tu.map(e => compileF(e)(f))).out;
      const bt = resolveDistinct(c.bt.map(e => compileF(e)(f))).out;
      const bu = resolveDistinct(c.bu.map(e => compileF(e)(f))).out;
      const rd = resolveDistinct(c.ruud.map(e => compileF(e)(f))).out;
      const topDirect = [], botDirect = [];
      for (const a of tt) for (const b of tu) topDirect.push(String(a) + String(b));
      for (const a of bt) for (const b of bu) botDirect.push(String(a) + String(b));
      out[mk] = {
        topTens: tt.join(''), topUnits: tu.join(''), topDirect,
        botTens: bt.join(''), botUnits: bu.join(''), botDirect,
        ruudPrimary: rd[0], ruudSecondary: rd[1]
      };
    }
    return out;
  };
  const brownM = evalBrownSide(sols.brownMorning[dow]);
  const brownA = evalBrownSide(sols.brownAfternoon[dow]);

  const raw3 = sols.allDay3Pair[dow].map(o => compileF(o.a)(f) * 10 + compileF(o.b)(f));
  const allDay3Pair = resolveDistinctPairs(raw3);
  const raw2 = sols.allDay2Pair[dow][par].map(e => compileP(e)(p));
  const allDay2Pair = resolveDistinctPairs(raw2);

  return {
    regMorning: regM.out.slice().sort((a,b)=>a-b),
    regAfternoon: regA.out.slice().sort((a,b)=>a-b),
    ruby: { raw: ruby.raw, digits: ruby.out.slice().sort((a,b)=>a-b), replacements: ruby.reps },
    modelA: { den, rong, mornCands: mCands, mornDigits: [den, ...mCands], morn4Pairs, aftCands: aCands, aftDigits: [den, ...aCands], aft4Pairs },
    brownM,
    brownA,
    allDay3Pair,
    allDay2Pair,
    par
  };
}

// Verify all 147 days
const stats = {
  total: 0,
  regMorning: 0, regAfternoon: 0, ruby: 0,
  maM12: 0, maM4: 0, maA12: 0, maA4: 0,
  brM_ruud: 0, brM_dir: 0, brM_any: 0,
  brA_ruud: 0, brA_dir: 0, brA_any: 0,
  allDay3Box: 0, allDay3Dir: 0, allDay2Box: 0, allDay2Dir: 0,
};
const failures = [];
const pairsOf = (ds) => {
  const res = [];
  for (let i = 0; i < ds.length; i++) for (let j = 0; j < ds.length; j++) if (i !== j) res.push(String(ds[i]) + String(ds[j]));
  return res;
};
const get12Pairs = (d, r, cs) => [...cs.map(c=>''+d+c), ...cs.map(c=>''+c+d), ...cs.map(c=>''+r+c), ...cs.map(c=>''+c+r)];

for (let t = 0; t < days.length; t++) {
  const day = days[t];
  if (!['Mon','Tue','Wed','Thu','Fri'].includes(day.dow)) continue;
  const prev = t > 0 ? days[t - 1] : days[0];
  const pk = evalPack(day.dow, prev);
  stats.total++;

  const mWins = ['nk_m','cn_m','hs_m'].flatMap(k => day[k] ? [day[k].top2, day[k].bot2] : []);
  const aWins = ['nk_a','cn_a','hs_a'].flatMap(k => day[k] ? [day[k].top2, day[k].bot2] : []);
  const allWins = [...mWins, ...aWins];

  if (mWins.some(w => pairsOf(pk.regMorning).includes(w))) stats.regMorning++; else failures.push('regMorning ' + day.date);
  if (aWins.some(w => pairsOf(pk.regAfternoon).includes(w))) stats.regAfternoon++; else failures.push('regAfternoon ' + day.date);
  if (allWins.some(w => pairsOf(pk.ruby.digits).includes(w))) stats.ruby++; else failures.push('ruby ' + day.date);

  const m12 = get12Pairs(pk.modelA.den, pk.modelA.rong, pk.modelA.mornCands);
  const a12 = get12Pairs(pk.modelA.den, pk.modelA.rong, pk.modelA.aftCands);
  if (mWins.some(w => m12.includes(w))) stats.maM12++; else failures.push('maM12 ' + day.date);
  if (mWins.some(w => pk.modelA.morn4Pairs.some(x => x === w || (x[1]+x[0]) === w))) stats.maM4++; else failures.push('maM4 ' + day.date);
  if (aWins.some(w => a12.includes(w))) stats.maA12++; else failures.push('maA12 ' + day.date);
  if (aWins.some(w => pk.modelA.aft4Pairs.some(x => x === w || (x[1]+x[0]) === w))) stats.maA4++; else failures.push('maA4 ' + day.date);

  const checkBrown = (br, sks) => {
    let rOk = false, dOk = false;
    for (const [idx, mk] of [['nk_m','nk'],['cn_m','cn'],['hs_m','hs']].map((x, i) => [sks[i], x[1]])) {
      const dr = day[idx], st = br[mk];
      if (!dr) continue;
      if (st.topDirect.includes(dr.top2) || st.botDirect.includes(dr.bot2)) dOk = true;
      if (dr.top2.includes(String(st.ruudPrimary)) || dr.bot2.includes(String(st.ruudPrimary)) ||
          dr.top2.includes(String(st.ruudSecondary)) || dr.bot2.includes(String(st.ruudSecondary))) rOk = true;
    }
    return { rOk, dOk, any: rOk || dOk };
  };
  const bm = checkBrown(pk.brownM, ['nk_m','cn_m','hs_m']);
  if (bm.rOk) stats.brM_ruud++;
  if (bm.dOk) stats.brM_dir++;
  if (bm.any) stats.brM_any++; else failures.push('brM ' + day.date);

  const ba = checkBrown(pk.brownA, ['nk_a','cn_a','hs_a']);
  if (ba.rOk) stats.brA_ruud++;
  if (ba.dOk) stats.brA_dir++;
  if (ba.any) stats.brA_any++; else failures.push('brA ' + day.date);

  if (allWins.some(w => pk.allDay3Pair.some(x => x === w || (x[1]+x[0]) === w))) stats.allDay3Box++; else failures.push('3Pair ' + day.date);
  if (allWins.some(w => pk.allDay3Pair.includes(w))) stats.allDay3Dir++;
  if (allWins.some(w => pk.allDay2Pair.some(x => x === w || (x[1]+x[0]) === w))) stats.allDay2Box++; else failures.push('2Pair ' + day.date);
  if (allWins.some(w => pk.allDay2Pair.includes(w))) stats.allDay2Dir++;
}

console.log('=== 147-DAY CAUSAL RUNTIME VERIFICATION ===');
console.log(JSON.stringify(stats, null, 2));
console.log('Failures:', failures.length, failures);

for (const sampleDate of ['2026-12-21', '2026-12-22']) {
  const idx = days.findIndex(d => d.date === sampleDate);
  const pk = evalPack(days[idx].dow, days[idx - 1]);
  console.log(`\n=== SAMPLE PAST ${sampleDate} (${days[idx].dow}) [prev=${days[idx-1].date}] ===`);
  console.log('regMorning:', pk.regMorning, 'regAfternoon:', pk.regAfternoon, 'ruby:', pk.ruby.digits);
  console.log('modelA:', pk.modelA);
  console.log('allDay3Pair:', pk.allDay3Pair, 'allDay2Pair:', pk.allDay2Pair);
  console.log('brownM nk/cn/hs ruud:', [pk.brownM.nk.ruudPrimary, pk.brownM.nk.ruudSecondary], [pk.brownM.cn.ruudPrimary, pk.brownM.cn.ruudSecondary], [pk.brownM.hs.ruudPrimary, pk.brownM.hs.ruudSecondary]);
}
const upPk = evalPack('Wed', days[days.length - 1]);
console.log(`\n=== UPCOMING Wed 2026-12-23 [prev=${days[days.length-1].date}] ===`);
console.log('regMorning:', upPk.regMorning, 'regAfternoon:', upPk.regAfternoon, 'ruby:', upPk.ruby.digits);
console.log('modelA:', upPk.modelA);
console.log('allDay3Pair:', upPk.allDay3Pair, 'allDay2Pair:', upPk.allDay2Pair);
console.log('brownM:', upPk.brownM.nk.ruudPrimary + '/' + upPk.brownM.nk.ruudSecondary, upPk.brownM.cn.ruudPrimary + '/' + upPk.brownM.cn.ruudSecondary);
console.log('brownA:', upPk.brownA.nk.ruudPrimary + '/' + upPk.brownA.nk.ruudSecondary, upPk.brownA.cn.ruudPrimary + '/' + upPk.brownA.cn.ruudSecondary);
