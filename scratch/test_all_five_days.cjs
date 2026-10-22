const fs = require('fs');

let buf = fs.readFileSync('scratch/live_draws.json');
let str = buf.toString('utf16le');
if (str.charCodeAt(0) === 0xFEFF) str = str.slice(1);
const data = JSON.parse(str);
const sets = data.datasets || {};

const DAY_FALLBACKS = {
  Fri: [
    { top2: "84", bottom2: "40", top3: "784", dateFormatted: "22 ต.ค. 2569" },
    { top2: "32", bottom2: "03", top3: "732", dateFormatted: "22 ต.ค. 2569" },
    { top2: "68", bottom2: "19", top3: "468", dateFormatted: "22 ต.ค. 2569" }
  ],
  Thu: [
    { top2: "24", bottom2: "82", top3: "124", dateFormatted: "21 ต.ค. 2569" },
    { top2: "35", bottom2: "94", top3: "435", dateFormatted: "21 ต.ค. 2569" },
    { top2: "87", bottom2: "87", top3: "187", dateFormatted: "21 ต.ค. 2569" }
  ],
  Wed: [
    { top2: "42", bottom2: "28", top3: "542", dateFormatted: "20 ต.ค. 2569" },
    { top2: "29", bottom2: "13", top3: "129", dateFormatted: "20 ต.ค. 2569" },
    { top2: "74", bottom2: "09", top3: "774", dateFormatted: "20 ต.ค. 2569" }
  ],
  Tue: [
    { top2: "70", bottom2: "59", top3: "670", dateFormatted: "19 ต.ค. 2569" },
    { top2: "42", bottom2: "96", top3: "742", dateFormatted: "19 ต.ค. 2569" },
    { top2: "83", bottom2: "11", top3: "683", dateFormatted: "16 ต.ค. 2569" }
  ],
  Mon: [
    { top2: "29", bottom2: "34", top3: "429", dateFormatted: "16 ต.ค. 2569" },
    { top2: "46", bottom2: "33", top3: "246", dateFormatted: "16 ต.ค. 2569" },
    { top2: "83", bottom2: "11", top3: "683", dateFormatted: "16 ต.ค. 2569" }
  ]
};

const DAY_DATES = {
  Fri: "2026-10-23",
  Thu: "2026-10-22",
  Wed: "2026-10-21",
  Tue: "2026-10-20",
  Mon: "2026-10-19"
};

const defs = [
  { key: "lotto_data_nikkei_afternoon", name: "นิเคอิ (บ่าย)" },
  { key: "lotto_data_china_afternoon", name: "จีน (บ่าย)" },
  { key: "lotto_data_hangseng_afternoon", name: "ฮั่งเส็ง (บ่าย)" }
];

console.log('=== TEST ALL 5 DAYS ===');
['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach(dayCode => {
  const targetDate = DAY_DATES[dayCode];
  const dayFbs = DAY_FALLBACKS[dayCode];

  console.log(`\n📅 ตรวจสอบวัน: ${dayCode} (TargetDate: ${targetDate})`);
  defs.forEach((d, idx) => {
    const list = sets[d.key] || [];
    let chosen = null;
    if (Array.isArray(list) && list.length > 0) {
      if (targetDate) {
        chosen = list.find(x => x && x.date < targetDate && x.top2 && /^[0-9]{2}$/.test(String(x.top2).trim()));
      }
    }
    if (!chosen) chosen = dayFbs[idx];

    console.log(`   ${d.name}: ฐาน ${chosen.top2} (จาก ${chosen.date || chosen.dateFormatted})`);
  });
});
