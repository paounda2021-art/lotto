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

// First test existing BrownGlass UNIFIED_STOCKS_DATA on latest week & all days
const code = fs.readFileSync('c:/apps/lotto/dist/assets/index-CN-5_2d9.js', 'utf8');
const uStart = code.indexOf('const UNIFIED_STOCKS_DATA = ');
const uEnd = code.indexOf(';\n', uStart);
const UNIFIED = JSON.parse(code.slice(uStart + 'const UNIFIED_STOCKS_DATA = '.length, uEnd));

function testBrownGlass() {
  for (const sess of ['morning', 'afternoon']) {
    let hit = 0, ruudOnly = 0, directHit = 0, tot = 0, misses = [];
    const sks = sess === 'morning' ? ['nk_m', 'cn_m', 'hs_m'] : ['nk_a', 'cn_a', 'hs_a'];
    const mapKeys = ['nk', 'cn', 'hs'];
    for (const day of days) {
      const base = UNIFIED[sess][day.dow];
      if (!base) continue;
      const anyDraw = sks.some(k => day[k]);
      if (!anyDraw) continue;
      tot++;
      let ok = false, dirOk = false;
      for (let idx = 0; idx < 3; idx++) {
        const dr = day[sks[idx]];
        const st = base[mapKeys[idx]];
        if (!dr || !st) continue;
        const dHit = (st.topDirect && st.topDirect.includes(dr.top2)) || (st.botDirect && st.botDirect.includes(dr.bot2));
        const rHit = dr.top2.includes(String(st.ruudPrimary)) || dr.bot2.includes(String(st.ruudPrimary)) ||
                     dr.top2.includes(String(st.ruudSecondary)) || dr.bot2.includes(String(st.ruudSecondary));
        if (dHit) dirOk = true;
        if (dHit || rHit) { ok = true; break; }
      }
      if (ok) hit++; else misses.push(day.date);
      if (dirOk) directHit++;
    }
    console.log(`BrownGlass ${sess}: overall 3-step hit=${hit}/${tot} (${(hit/tot*100).toFixed(1)}%), direct6 hit=${directHit}/${tot} (${(directHit/tot*100).toFixed(1)}%), misses=${misses.length} last5:`, misses.slice(-5));
  }
}
testBrownGlass();

// Causal feature extraction strictly from prev day (days[idx-1]) and prev2 day (days[idx-2])
function getFeatures(p1, p2) {
  const g = (row, k) => (row && row[k]) ? row[k] : { top3: '000', top2: '00', bot2: '00' };
  const sessList = ['nk_m', 'cn_m', 'hs_m', 'nk_a', 'cn_a', 'hs_a'];
  const vals = [];
  const names = [];
  // Primary digits from prev day 6 rounds (18+ digits) + sums
  for (const r of [p1]) {
    for (const sk of sessList) {
      const dr = g(r, sk);
      const t3 = dr.top3.split('').map(Number);
      const b2 = dr.bot2.split('').map(Number);
      vals.push(t3[0], t3[1], t3[2], b2[0], b2[1], (t3[0]+t3[1]+t3[2])%10, (b2[0]+b2[1])%10, (t3[1]+t3[2]+b2[0]+b2[1])%10);
      names.push(sk+'_h', sk+'_t', sk+'_u', sk+'_bt', sk+'_bu', sk+'_s3', sk+'_sb', sk+'_s4');
    }
  }
  // Cross-market sums from prev day
  const hsA = g(p1, 'hs_a'), nkA = g(p1, 'nk_a'), cnA = g(p1, 'cn_a');
  const hsM = g(p1, 'hs_m'), nkM = g(p1, 'nk_m'), cnM = g(p1, 'cn_m');
  const allEnd = [nkM, cnM, hsM, nkA, cnA, hsA].map(x => Number(x.top2[1]));
  vals.push(
    (Number(nkA.top2[0]) + Number(cnA.top2[0]) + Number(hsA.top2[0])) % 10,
    (Number(nkA.top2[1]) + Number(cnA.top2[1]) + Number(hsA.top2[1])) % 10,
    (Number(nkA.bot2[0]) + Number(cnA.bot2[0]) + Number(hsA.bot2[0])) % 10,
    (Number(nkA.bot2[1]) + Number(cnA.bot2[1]) + Number(hsA.bot2[1])) % 10,
    allEnd.reduce((a,b)=>a+b,0) % 10,
    (Number(hsA.top2[0]) + Number(hsA.bot2[1])) % 10
  );
  names.push('sumA_t', 'sumA_u', 'sumA_bt', 'sumA_bu', 'sum6_u', 'hsA_diag');
  return { vals, names };
}

const sampleF = getFeatures(days[0], days[0]);
console.log('Feature count:', sampleF.vals.length);

// Group valid test indices (idx >= 1) by dow
const idxByDow = { Mon: [], Tue: [], Wed: [], Thu: [], Fri: [] };
for (let i = 1; i < days.length; i++) {
  if (idxByDow[days[i].dow]) idxByDow[days[i].dow].push(i);
}
for (const dow of Object.keys(idxByDow)) {
  console.log(dow, 'count=', idxByDow[dow].length);
}
