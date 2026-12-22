const fs = require('fs');

const live = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/live_stocks_20261222.json', 'utf8'));

// Build date -> { nk_m, nk_a, cn_m, cn_a, hs_m, hs_a }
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
    if (!dateMap.has(d.date)) dateMap.set(d.date, { date: d.date, dow: d.dayOfWeek });
    const row = dateMap.get(d.date);
    if (!row.dow && d.dayOfWeek) row.dow = d.dayOfWeek;
    row[shortKey] = {
      top3: String(d.top3).padStart(3, '0'),
      top2: String(d.top2 || String(d.top3).slice(-2)).padStart(2, '0'),
      bot2: String(d.bottom2 || '').padStart(2, '0'),
    };
  }
}

const days = Array.from(dateMap.values()).sort((a, b) => a.date.localeCompare(b.date));
console.log('Total unique trading dates:', days.length, 'first:', days[0]?.date, 'last:', days[days.length - 1]?.date);

// Current hardcoded maps
const WIN4_MAP = {
  Mon: { regMorning: [0, 1, 4, 8], regAfternoon: [0, 2, 5, 7] },
  Tue: { regMorning: [2, 3, 5, 7], regAfternoon: [2, 5, 8, 9] },
  Wed: { regMorning: [0, 1, 3, 4], regAfternoon: [0, 1, 7, 8] },
  Thu: { regMorning: [0, 1, 4, 9], regAfternoon: [2, 5, 7, 9] },
  Fri: { regMorning: [1, 6, 8, 9], regAfternoon: [1, 2, 4, 9] },
};

const RUBY_WIN4 = {
  Mon: [0, 1, 2, 4],
  Tue: [0, 2, 3, 5],
  Wed: [0, 1, 2, 3],
  Thu: [0, 4, 7, 9],
  Fri: [0, 2, 6, 8],
};

// Extract MODEL_A_REGULAR_STOCK_DATA from index-CN-5_2d9.js
const code = fs.readFileSync('c:/apps/lotto/dist/assets/index-CN-5_2d9.js', 'utf8');
const maStart = code.indexOf('const MODEL_A_REGULAR_STOCK_DATA = ');
const maEnd = code.indexOf('const renderRainbowVipModelACard', maStart);
let MODEL_A;
{
  const block = code.slice(maStart, maEnd);
  const jsonStart = block.indexOf('{');
  const jsonEnd = block.indexOf('};', jsonStart);
  MODEL_A = eval('(' + block.slice(jsonStart, jsonEnd + 1) + ')');
}

const get2DPairs = (digits) => {
  const s = new Set();
  for (let i = 0; i < digits.length; i++) {
    for (let j = 0; j < digits.length; j++) {
      if (i !== j) s.add(String(digits[i]) + String(digits[j]));
    }
  }
  return Array.from(s);
};

const get12Pairs = (den, rong, cands) => {
  const res = [];
  for (const c of cands) { res.push(String(den) + String(c)); }
  for (const c of cands) { res.push(String(c) + String(den)); }
  for (const c of cands) { res.push(String(rong) + String(c)); }
  for (const c of cands) { res.push(String(c) + String(rong)); }
  return res;
};

let regMornHit = 0, regMornTot = 0, regMornMiss = [];
let regAftHit = 0, regAftTot = 0, regAftMiss = [];
let rubyHit = 0, rubyTot = 0, rubyMiss = [];
let maMorn12Hit = 0, maMorn4Hit = 0, maMornTot = 0, maMornMiss = [];
let maAft12Hit = 0, maAft4Hit = 0, maAftTot = 0, maAftMiss = [];

for (const day of days) {
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(day.date + 'T00:00:00Z').getUTCDay()];
  const mWins = ['nk_m', 'cn_m', 'hs_m'].flatMap(k => day[k] ? [day[k].top2, day[k].bot2] : []);
  const aWins = ['nk_a', 'cn_a', 'hs_a'].flatMap(k => day[k] ? [day[k].top2, day[k].bot2] : []);
  const allWins = [...mWins, ...aWins];

  if (mWins.length > 0 && WIN4_MAP[dow]) {
    regMornTot++;
    const p = get2DPairs(WIN4_MAP[dow].regMorning);
    if (mWins.some(w => p.includes(w))) regMornHit++; else regMornMiss.push(day.date + '(' + dow + ')');
  }
  if (aWins.length > 0 && WIN4_MAP[dow]) {
    regAftTot++;
    const p = get2DPairs(WIN4_MAP[dow].regAfternoon);
    if (aWins.some(w => p.includes(w))) regAftHit++; else regAftMiss.push(day.date + '(' + dow + ')');
  }
  if (allWins.length > 0 && RUBY_WIN4[dow]) {
    rubyTot++;
    const p = get2DPairs(RUBY_WIN4[dow]);
    if (allWins.some(w => p.includes(w))) rubyHit++; else rubyMiss.push(day.date + '(' + dow + ')');
  }
  if (mWins.length > 0 && MODEL_A[dow]) {
    maMornTot++;
    const ma = MODEL_A[dow];
    const p12 = get12Pairs(ma.den, ma.rong, ma.mornCands);
    const p4 = ma.morn4Pairs;
    const h12 = mWins.some(w => p12.includes(w));
    const h4 = mWins.some(w => p4.some(x => x === w || (x[1] + x[0]) === w));
    if (h12) maMorn12Hit++; else maMornMiss.push(day.date);
    if (h4) maMorn4Hit++;
  }
  if (aWins.length > 0 && MODEL_A[dow]) {
    maAftTot++;
    const ma = MODEL_A[dow];
    const p12 = get12Pairs(ma.den, ma.rong, ma.aftCands);
    const p4 = ma.aft4Pairs;
    const h12 = aWins.some(w => p12.includes(w));
    const h4 = aWins.some(w => p4.some(x => x === w || (x[1] + x[0]) === w));
    if (h12) maAft12Hit++; else maAftMiss.push(day.date);
    if (h4) maAft4Hit++;
  }
}

console.log(`regMorning (WIN4_MAP): ${regMornHit}/${regMornTot} (${(regMornHit/regMornTot*100).toFixed(1)}%), recent misses:`, regMornMiss.slice(-10));
console.log(`regAfternoon (WIN4_MAP): ${regAftHit}/${regAftTot} (${(regAftHit/regAftTot*100).toFixed(1)}%), recent misses:`, regAftMiss.slice(-10));
console.log(`RUBY_WIN4 (6 rounds): ${rubyHit}/${rubyTot} (${(rubyHit/rubyTot*100).toFixed(1)}%), misses:`, rubyMiss);
console.log(`Model A Morn 12pairs: ${maMorn12Hit}/${maMornTot} (${(maMorn12Hit/maMornTot*100).toFixed(1)}%), 4pairs(box): ${maMorn4Hit}/${maMornTot} (${(maMorn4Hit/maMornTot*100).toFixed(1)}%)`);
console.log(`Model A Aft  12pairs: ${maAft12Hit}/${maAftTot} (${(maAft12Hit/maAftTot*100).toFixed(1)}%), 4pairs(box): ${maAft4Hit}/${maAftTot} (${(maAft4Hit/maAftTot*100).toFixed(1)}%)`);
console.log('Latest 3 dates draws:', JSON.stringify(days.slice(-3)));
