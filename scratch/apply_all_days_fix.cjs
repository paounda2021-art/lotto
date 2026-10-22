const fs = require('fs');

const bundlePath = 'downloaded_target_worker/assets/index-CN-5_2d9.js';
const distPath = 'dist/assets/index-CN-5_2d9.js';

let content = fs.readFileSync(bundlePath, 'utf8');

const startStr = 'const getLatestAfternoonStocks = (dayCode) => {';
const startIdx = content.indexOf(startStr);
if (startIdx === -1) {
  console.error('startStr not found');
  process.exit(1);
}

const endStr = 'const renderStockMatchTable = (digits, isM, dayCode) => {';
const endIdx = content.indexOf(endStr);
if (endIdx === -1) {
  console.error('endStr not found');
  process.exit(1);
}

console.log('Found block at', startIdx, 'to', endIdx);

const newFunction = `const getLatestAfternoonStocks = (dayCode) => {
    // ฐานผลรางวัล 2 ตัวบนบ่ายย้อนหลัง 1 วันทำการ สำหรับแต่ละวัน
    // วันศุกร์ (Fri 23 ต.ค.) ➔ ใช้ผลบ่ายวันพฤหัสบดี (Thu 22 ต.ค.): นิเคอิ 84, จีน 32, ฮั่งเส็ง 68
    // วันพฤหัสบดี (Thu 22 ต.ค.) ➔ ใช้ผลบ่ายวันพุธ (Wed 21 ต.ค.): นิเคอิ 24, จีน 35, ฮั่งเส็ง 87
    // วันพุธ (Wed 21 ต.ค.) ➔ ใช้ผลบ่ายวันอังคาร (Tue 20 ต.ค.): นิเคอิ 42, จีน 29, ฮั่งเส็ง 74
    // วันอังคาร (Tue 20 ต.ค.) ➔ ใช้ผลบ่ายวันจันทร์ (Mon 19 ต.ค.): นิเคอิ 70, จีน 42, ฮั่งเส็ง 83
    // วันจันทร์ (Mon 19 ต.ค.) ➔ ใช้ผลบ่ายวันศุกร์ (Fri 16 ต.ค.): นิเคอิ 29, จีน 46, ฮั่งเส็ง 83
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

    const PREV_DAY_MAP = {
      Fri: "Thu",
      Thu: "Wed",
      Wed: "Tue",
      Tue: "Mon",
      Mon: "Fri"
    };

    const defs = [
      { key: "lotto_data_nikkei_afternoon", name: "นิเคอิ (บ่าย)", flag: "🇯🇵", color: "amber" },
      { key: "lotto_data_china_afternoon", name: "จีน (บ่าย)", flag: "🇨🇳", color: "rose" },
      { key: "lotto_data_hangseng_afternoon", name: "ฮั่งเส็ง (บ่าย)", flag: "🇭🇰", color: "cyan" }
    ];

    const currentDay = dayCode || "Fri";
    const dayFbs = DAY_FALLBACKS[currentDay] || DAY_FALLBACKS.Fri;
    const targetDate = DAY_DATES[currentDay] || "2026-10-23";
    const targetPrevDay = PREV_DAY_MAP[currentDay];

    return defs.map((d, idx) => {
      let chosen = null;
      let list = (typeof window !== "undefined" && window.__KV_DRAWS__ && window.__KV_DRAWS__[d.key]);
      if (Array.isArray(list) && list.length > 0) {
        if (targetDate) {
          // Strictly preceding afternoon draw (ผลเลขบนบ่ายย้อนหลัง 1 วันทำการ)
          chosen = list.find(x => x && x.date < targetDate && x.top2 && /^[0-9]{2}$/.test(String(x.top2).trim()));
        }
        if (!chosen && targetPrevDay) {
          chosen = list.find(x => x && (x.dayOfWeek === targetPrevDay || (x.dayNameThai && (
            (targetPrevDay === "Thu" && x.dayNameThai.includes("พฤหัส")) ||
            (targetPrevDay === "Wed" && x.dayNameThai.includes("พุธ")) ||
            (targetPrevDay === "Tue" && x.dayNameThai.includes("อังคาร")) ||
            (targetPrevDay === "Mon" && x.dayNameThai.includes("จันทร์")) ||
            (targetPrevDay === "Fri" && x.dayNameThai.includes("ศุกร์"))
          ))) && x.top2 && /^[0-9]{2}$/.test(String(x.top2).trim()));
        }
      }
      if (!chosen) chosen = dayFbs[idx];

      const t2 = String(chosen.top2).trim();
      const b2 = chosen.bottom2 ? String(chosen.bottom2).trim() : "--";
      const t3 = chosen.top3 ? String(chosen.top3).trim() : "";
      const date = chosen.dateFormatted || chosen.date || "";
      const K = parseInt(t2, 10);

      let diffText = "";
      let isMarketPlus = false;
      let diffVal = 0;
      if (/^[0-9]{2}$/.test(t2) && /^[0-9]{2}$/.test(b2)) {
        diffVal = parseInt(t2, 10) - parseInt(b2, 10);
        if (diffVal > 0) {
          diffText = "+" + diffVal + " (📈 หุ้น+)";
          isMarketPlus = true;
        } else if (diffVal < 0) {
          diffText = diffVal + " (📉 หุ้น-)";
          isMarketPlus = false;
        } else {
          diffText = "00 (⚖️ เสมอ)";
          isMarketPlus = true;
        }
      }

      return {
        name: d.name,
        flag: d.flag,
        K,
        top2: t2,
        bottom2: b2,
        top3: t3,
        date,
        diffText,
        diffVal,
        isMarketPlus,
        color: d.color
      };
    });
  };

  `;

// Validate syntax
try {
  new Function('dayCode', newFunction);
  console.log('Syntax test PASSED!');
} catch (e) {
  console.error('Syntax validation failed:', e);
  process.exit(1);
}

// Apply patch
const updatedContent = content.substring(0, startIdx) + newFunction + content.substring(endIdx);
fs.writeFileSync(bundlePath, updatedContent);
console.log('Successfully updated', bundlePath);

if (fs.existsSync(distPath)) {
  fs.writeFileSync(distPath, updatedContent);
  console.log('Successfully updated', distPath);
}

console.log('DONE!');
