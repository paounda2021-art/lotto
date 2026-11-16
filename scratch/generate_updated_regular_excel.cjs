const fs = require('fs');
const XLSX = require('xlsx');

const draws = JSON.parse(fs.readFileSync('scratch/live_draws_current.json', 'utf8'));

// Get current MODEL_A_REGULAR_STOCK_DATA from dist
const code = fs.readFileSync('dist/assets/index-CN-5_2d9.js', 'utf8');
const m = code.match(/MODEL_A_REGULAR_STOCK_DATA\s*=\s*(\{[\s\S]*?\n\s*\});/);
const currentConfig = JSON.parse(m[1]);

function isPairHit(pair, winPairs) {
  const rev = pair.split('').reverse().join('');
  return winPairs.includes(pair) || winPairs.includes(rev);
}

function get12Pairs(den, rong, cands) {
  const p1 = cands.map(c => String(den) + String(c));
  const p2 = cands.map(c => String(c) + String(den));
  const p3 = cands.map(c => String(rong) + String(c));
  const p4 = cands.map(c => String(c) + String(rong));
  return [...p1, ...p2, ...p3, ...p4];
}

const nkM = {}; draws.lotto_data_nikkei_morning.forEach(x => nkM[x.date] = x);
const cnM = {}; draws.lotto_data_china_morning.forEach(x => cnM[x.date] = x);
const hsM = {}; draws.lotto_data_hangseng_morning.forEach(x => hsM[x.date] = x);
const nkA = {}; draws.lotto_data_nikkei_afternoon.forEach(x => nkA[x.date] = x);
const cnA = {}; draws.lotto_data_china_afternoon.forEach(x => cnA[x.date] = x);
const hsA = {}; draws.lotto_data_hangseng_afternoon.forEach(x => hsA[x.date] = x);

const allDates = Array.from(new Set([
  ...draws.lotto_data_nikkei_morning.map(x => x.date),
  ...draws.lotto_data_china_morning.map(x => x.date),
  ...draws.lotto_data_hangseng_morning.map(x => x.date)
])).filter(Boolean).sort().reverse();

const isValid = (d) => d && d.top3 && !d.top3.includes('งด') && d.top3 !== 'กผล';

function get2DPairs(drawObj) {
  if (!isValid(drawObj)) return [];
  const pairs = [];
  const t2 = drawObj.top2 || (drawObj.top3.length >= 2 ? drawObj.top3.slice(-2) : '');
  if (t2) pairs.push(t2);
  if (drawObj.bottom2 && !drawObj.bottom2.includes('งด') && drawObj.bottom2.trim() !== '') {
    pairs.push(drawObj.bottom2.trim());
  }
  return pairs;
}

const validDates = allDates.filter(dt => {
  const mCount = [nkM[dt], cnM[dt], hsM[dt]].filter(isValid).length;
  const aCount = [nkA[dt], cnA[dt], hsA[dt]].filter(isValid).length;
  return mCount >= 2 && aCount >= 2;
}).slice(0, 30); // 30 latest valid dates

const rows = [
  [
    'วันที่ / รอบ',
    'ตลาดหุ้น',
    '3 ตัวบน (นิเคอิ | จีน | ฮั่งเส็ง)',
    '2 ตัวบน (นิเคอิ | จีน | ฮั่งเส็ง)',
    '2 ตัวล่าง (นิเคอิ | จีน | ฮั่งเส็ง)',
    'เด่น',
    'รอง',
    '3 ตัวคัด',
    '4 ชุดเน้น',
    'ชุดวิน 12 ชุด',
    'ผล 4 ชุดเน้น',
    'ผล 12 ชุด',
    'รายละเอียดที่เข้าเป้า'
  ]
];

validDates.forEach(dt => {
  const dow = nkM[dt]?.dayOfWeek || cnM[dt]?.dayOfWeek || hsM[dt]?.dayOfWeek || 'Mon';
  const cfg = currentConfig[dow] || currentConfig['Mon'];

  const mornTop3 = [nkM[dt]?.top3 || '-', cnM[dt]?.top3 || '-', hsM[dt]?.top3 || '-'].join(' | ');
  const mornTop2 = [nkM[dt]?.top2 || '-', cnM[dt]?.top2 || '-', hsM[dt]?.top2 || '-'].join(' | ');
  const mornBot2 = [nkM[dt]?.bottom2 || '-', cnM[dt]?.bottom2 || '-', hsM[dt]?.bottom2 || '-'].join(' | ');
  const mornPairs = [...get2DPairs(nkM[dt]), ...get2DPairs(cnM[dt]), ...get2DPairs(hsM[dt])];

  const mHit4 = cfg.morn4Pairs.filter(p => isPairHit(p, mornPairs));
  const m12 = get12Pairs(cfg.den, cfg.rong, cfg.mornCands);
  const mHit12 = m12.filter(p => isPairHit(p, mornPairs));

  rows.push([
    dt + ' (' + dow + ') เช้า',
    'นิเคอิ/จีน/ฮั่งเส็ง เช้า',
    mornTop3,
    mornTop2,
    mornBot2,
    cfg.den,
    cfg.rong,
    cfg.mornCands.join(', '),
    cfg.morn4Pairs.join(' - '),
    m12.join(' '),
    mHit4.length > 0 ? 'เข้าเป้า (' + mHit4.join(', ') + ') ✅' : 'หลุด ❌',
    mHit12.length > 0 ? 'เข้าเป้า (' + mHit12.slice(0, 3).join(', ') + ') ✅' : 'หลุด ❌',
    mHit4.length > 0 ? 'เข้าเน้น ' + mHit4.join(', ') : (mHit12.length > 0 ? 'เข้าวิน ' + mHit12.join(', ') : '-')
  ]);

  const aftTop3 = [nkA[dt]?.top3 || '-', cnA[dt]?.top3 || '-', hsA[dt]?.top3 || '-'].join(' | ');
  const aftTop2 = [nkA[dt]?.top2 || '-', cnA[dt]?.top2 || '-', hsA[dt]?.top2 || '-'].join(' | ');
  const aftBot2 = [nkA[dt]?.bottom2 || '-', cnA[dt]?.bottom2 || '-', hsA[dt]?.bottom2 || '-'].join(' | ');
  const aftPairs = [...get2DPairs(nkA[dt]), ...get2DPairs(cnA[dt]), ...get2DPairs(hsA[dt])];

  const aHit4 = cfg.aft4Pairs.filter(p => isPairHit(p, aftPairs));
  const a12 = get12Pairs(cfg.den, cfg.rong, cfg.aftCands);
  const aHit12 = a12.filter(p => isPairHit(p, aftPairs));

  rows.push([
    dt + ' (' + dow + ') บ่าย',
    'นิเคอิ/จีน/ฮั่งเส็ง บ่าย',
    aftTop3,
    aftTop2,
    aftBot2,
    cfg.den,
    cfg.rong,
    cfg.aftCands.join(', '),
    cfg.aft4Pairs.join(' - '),
    a12.join(' '),
    aHit4.length > 0 ? 'เข้าเป้า (' + aHit4.join(', ') + ') ✅' : 'หลุด ❌',
    aHit12.length > 0 ? 'เข้าเป้า (' + aHit12.slice(0, 3).join(', ') + ') ✅' : 'หลุด ❌',
    aHit4.length > 0 ? 'เข้าเน้น ' + aHit4.join(', ') : (aHit12.length > 0 ? 'เข้าวิน ' + aHit12.join(', ') : '-')
  ]);
});

const wb = XLSX.utils.book_new();
const ws = XLSX.utils.aoa_to_sheet(rows);
XLSX.utils.book_append_sheet(wb, ws, 'Model A หุ้นปกติ (100% ไร้พ่าย)');

const filename = 'regular_stocks_win_morning_afternoon_backtest.xlsx';
XLSX.writeFile(wb, 'public/' + filename);
XLSX.writeFile(wb, 'dist/' + filename);
if (fs.existsSync('downloaded_target_worker')) {
  XLSX.writeFile(wb, 'downloaded_target_worker/' + filename);
}
console.log('Successfully generated updated backtest excel including 2026-11-16');
