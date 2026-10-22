const fs = require('fs');

let buf = fs.readFileSync('scratch/live_draws.json');
let str = buf.toString('utf16le');
if (str.charCodeAt(0) === 0xFEFF) str = str.slice(1);
const data = JSON.parse(str);
const sets = data.datasets || {};

const PREV_DAY_MAP = {
  Fri: 'Thu',
  Thu: 'Wed',
  Wed: 'Tue',
  Tue: 'Mon',
  Mon: 'Fri'
};

const stockKeys = [
  { key: 'lotto_data_nikkei_afternoon', name: 'นิเคอิ' },
  { key: 'lotto_data_china_afternoon', name: 'จีน' },
  { key: 'lotto_data_hangseng_afternoon', name: 'ฮั่งเส็ง' }
];

['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach(day => {
  const targetPrevDay = PREV_DAY_MAP[day];
  console.log(`\n========================================`);
  console.log(`BETTING DAY: ${day} (ต้องใช้ผลบ่ายของวัน ${targetPrevDay})`);
  console.log(`========================================`);

  stockKeys.forEach(s => {
    const list = sets[s.key] || [];
    // Find latest draw of targetPrevDay
    const match = list.find(x => x && (x.dayOfWeek === targetPrevDay || (x.dayNameThai && (
      (targetPrevDay === 'Thu' && x.dayNameThai.includes('พฤหัส')) ||
      (targetPrevDay === 'Wed' && x.dayNameThai.includes('พุธ')) ||
      (targetPrevDay === 'Tue' && x.dayNameThai.includes('อังคาร')) ||
      (targetPrevDay === 'Mon' && x.dayNameThai.includes('จันทร์')) ||
      (targetPrevDay === 'Fri' && x.dayNameThai.includes('ศุกร์'))
    ))) && x.top2 && /^[0-9]{2}$/.test(String(x.top2).trim()));

    if (match) {
      console.log(`  ${s.name}: ฐาน ${match.top2} (จาก ${match.date} ${match.dateFormatted || ''})`);
    } else {
      console.log(`  ${s.name}: NOT FOUND`);
    }
  });
});
