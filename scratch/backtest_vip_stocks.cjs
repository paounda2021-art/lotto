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
console.log('Total VIP trading days:', days.length, 'first:', days[0]?.date, 'last:', days[days.length-1]?.date);
const dowCnt = {};
for (const d of days) dowCnt[d.dow] = (dowCnt[d.dow] || 0) + 1;
console.log('Days per dow:', dowCnt);

const code = fs.readFileSync('c:/apps/lotto/dist/assets/index-CN-5_2d9.js', 'utf8');
const extractObj = (marker) => {
  const s = code.indexOf(marker);
  const b1 = code.indexOf('{', s);
  let depth = 0, i = b1;
  for (; i < code.length; i++) {
    if (code[i] === '{') depth++;
    else if (code[i] === '}') { depth--; if (depth === 0) break; }
  }
  return eval('(' + code.slice(b1, i + 1) + ')');
};

const WIN4_MAP = {
  Mon: { vipMorning: [0, 1, 2, 8], vipAfternoon: [1, 3, 4, 6] },
  Tue: { vipMorning: [3, 4, 6, 7], vipAfternoon: [5, 6, 7, 9] },
  Wed: { vipMorning: [0, 1, 3, 6], vipAfternoon: [2, 3, 4, 7] },
  Thu: { vipMorning: [4, 5, 6, 8], vipAfternoon: [1, 2, 7, 8] },
  Fri: { vipMorning: [1, 2, 5, 8], vipAfternoon: [0, 3, 6, 7] },
  Sat: { vipMorning: [0, 1, 2, 6], vipAfternoon: [0, 1, 3, 7] },
  Sun: { vipMorning: [1, 2, 7, 9], vipAfternoon: [0, 1, 3, 9] }
};
const CYAN = extractObj('const CYAN_WIN4_DATA =');
const MODEL_A = extractObj('const MODEL_A_VIP_DATA =');
const PASTEL = extractObj('const PASTEL_MINT_VIP_DATA =');
const ROSE = extractObj('const VIP_PAIRING_DICT =');
const WIN5 = extractObj('const VIP_WIN5_MORNING_DATA =');

const pairsOf = (ds, withTwins = false) => {
  const res = [];
  for (let i = 0; i < ds.length; i++) for (let j = 0; j < ds.length; j++) if (withTwins || i !== j) res.push(''+ds[i]+ds[j]);
  return res;
};
const pairs12 = (d, r, cs) => [...cs.map(c=>''+d+c), ...cs.map(c=>''+c+d), ...cs.map(c=>''+r+c), ...cs.map(c=>''+c+r)];

const st = { tot: 0, w4m: 0, w4a: 0, cyan: 0, maM12: 0, maM4: 0, maA12: 0, maA4: 0, pmM12: 0, pmMf: 0, pmA12: 0, pmAf: 0, rgM: 0, rgA: 0, w5m: 0 };
for (const day of days) {
  st.tot++;
  const dow = day.dow;
  const mWins = ['nk_m','cn_m','hs_m'].flatMap(k => day[k] ? [day[k].top2, day[k].bot2] : []);
  const aWins = ['nk_a','cn_a','hs_a'].flatMap(k => day[k] ? [day[k].top2, day[k].bot2] : []);
  const allWins = [...mWins, ...aWins];
  const mTops = ['nk_m','cn_m','hs_m'].map(k => day[k]?.top2).filter(Boolean);
  const mBots = ['nk_m','cn_m','hs_m'].map(k => day[k]?.bot2).filter(Boolean);
  const aTops = ['nk_a','cn_a','hs_a'].map(k => day[k]?.top2).filter(Boolean);
  const aBots = ['nk_a','cn_a','hs_a'].map(k => day[k]?.bot2).filter(Boolean);

  if (mWins.some(w => pairsOf(WIN4_MAP[dow].vipMorning).includes(w))) st.w4m++;
  if (aWins.some(w => pairsOf(WIN4_MAP[dow].vipAfternoon).includes(w))) st.w4a++;
  if (allWins.some(w => pairsOf(CYAN[dow].digits).includes(w))) st.cyan++;

  const ma = MODEL_A[dow];
  if (mWins.some(w => pairs12(ma.den, ma.rong, ma.mornCands).includes(w))) st.maM12++;
  if (mWins.some(w => ma.morn4Pairs.some(x => x === w || (x[1]+x[0]) === w))) st.maM4++;
  if (aWins.some(w => pairs12(ma.den, ma.rong, ma.aftCands).includes(w))) st.maA12++;
  if (aWins.some(w => ma.aft4Pairs.some(x => x === w || (x[1]+x[0]) === w))) st.maA4++;

  const pm = PASTEL[dow];
  if (mWins.some(w => pairsOf(pm.mornDigits).includes(w))) st.pmM12++;
  if (mWins.some(w => pm.focusMorn.some(x => x === w || (x[1]+x[0]) === w))) st.pmMf++;
  if (aWins.some(w => pairsOf(pm.aftDigits).includes(w))) st.pmA12++;
  if (aWins.some(w => pm.focusAft.some(x => x === w || (x[1]+x[0]) === w))) st.pmAf++;

  const rM = ROSE.morn.nk[dow], rA = ROSE.aft.nk[dow];
  if (mTops.some(w => rM.top6.includes(w)) || mBots.some(w => rM.bot6.includes(w))) st.rgM++;
  if (aTops.some(w => rA.top6.includes(w)) || aBots.some(w => rA.bot6.includes(w))) st.rgA++;

  if (mWins.some(w => pairsOf(WIN5[dow].digits, true).includes(w))) st.w5m++;
}

for (const [k, v] of Object.entries(st)) {
  if (k === 'tot') continue;
  console.log(`${k}: ${v}/${st.tot} (${(v/st.tot*100).toFixed(1)}%)`);
}
