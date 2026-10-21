const fs = require('fs');

const d6 = JSON.parse(fs.readFileSync('scratch/drill6_analysis_results.json', 'utf8'));

// Format clean new CHASE_SLIPS_DATA
const newSlipsData = `  const CHASE_SLIPS_DATA = {
    Mon: {
      dayTh: 'วันจันทร์',
      regMorning: {
        cardName: 'นิเคอิ (เช้า) 🥇 สถิติไร้พ่าย',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '${d6.regMorning.Mon.orientedStr}',
        winPairs: '${d6.regMorning.Mon.raw6.join(' - ')}'
      },
      regAfternoon: {
        cardName: 'จีน (บ่าย) 🥇 สถิติไร้พ่าย',
        runDigits: '2 - 5',
        bestDigit: '2',
        top6: '${d6.regAfternoon.Mon.orientedStr}',
        winPairs: '${d6.regAfternoon.Mon.raw6.join(' - ')}'
      },
      vipMorning: {
        cardName: 'นิเคอิ VIP (เช้า) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '${d6.vipMorning.Mon.orientedStr}',
        winPairs: '${d6.vipMorning.Mon.raw6.join(' - ')}'
      },
      vipAfternoon: {
        cardName: 'จีน VIP (บ่าย) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '1 - 3',
        bestDigit: '1',
        top6: '${d6.vipAfternoon.Mon.orientedStr}',
        winPairs: '${d6.vipAfternoon.Mon.raw6.join(' - ')}'
      }
    },
    Tue: {
      dayTh: 'วันอังคาร',
      regMorning: {
        cardName: 'จีน (เช้า) 🥇 สถิติไร้พ่าย',
        runDigits: '2 - 3',
        bestDigit: '2',
        top6: '${d6.regMorning.Tue.orientedStr}',
        winPairs: '${d6.regMorning.Tue.raw6.join(' - ')}'
      },
      regAfternoon: {
        cardName: 'นิเคอิ (บ่าย) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '2 - 5',
        bestDigit: '2',
        top6: '${d6.regAfternoon.Tue.orientedStr}',
        winPairs: '${d6.regAfternoon.Tue.raw6.join(' - ')}'
      },
      vipMorning: {
        cardName: 'ฮั่งเส็ง VIP (เช้า) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '3 - 4',
        bestDigit: '3',
        top6: '${d6.vipMorning.Tue.orientedStr}',
        winPairs: '${d6.vipMorning.Tue.raw6.join(' - ')}'
      },
      vipAfternoon: {
        cardName: 'นิเคอิ VIP (บ่าย) 🥇 แตก Step 1 บ่อยสุด',
        runDigits: '5 - 6',
        bestDigit: '5',
        top6: '${d6.vipAfternoon.Tue.orientedStr}',
        winPairs: '${d6.vipAfternoon.Tue.raw6.join(' - ')}'
      }
    },
    Wed: {
      dayTh: 'วันพุธ',
      regMorning: {
        cardName: 'จีน (เช้า) 🥇 สถิติไร้พ่าย',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '${d6.regMorning.Wed.orientedStr}',
        winPairs: '${d6.regMorning.Wed.raw6.join(' - ')}'
      },
      regAfternoon: {
        cardName: 'นิเคอิ (บ่าย) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '${d6.regAfternoon.Wed.orientedStr}',
        winPairs: '${d6.regAfternoon.Wed.raw6.join(' - ')}'
      },
      vipMorning: {
        cardName: 'จีน VIP (เช้า) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '${d6.vipMorning.Wed.orientedStr}',
        winPairs: '${d6.vipMorning.Wed.raw6.join(' - ')}'
      },
      vipAfternoon: {
        cardName: 'นิเคอิ VIP (บ่าย) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '2 - 3',
        bestDigit: '2',
        top6: '${d6.vipAfternoon.Wed.orientedStr}',
        winPairs: '${d6.vipAfternoon.Wed.raw6.join(' - ')}'
      }
    },
    Thu: {
      dayTh: 'วันพฤหัสบดี',
      regMorning: {
        cardName: 'นิเคอิ (เช้า) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '${d6.regMorning.Thu.orientedStr}',
        winPairs: '${d6.regMorning.Thu.raw6.join(' - ')}'
      },
      regAfternoon: {
        cardName: 'จีน (บ่าย) 🥇 สถิติไร้พ่าย',
        runDigits: '2 - 5',
        bestDigit: '2',
        top6: '${d6.regAfternoon.Thu.orientedStr}',
        winPairs: '${d6.regAfternoon.Thu.raw6.join(' - ')}'
      },
      vipMorning: {
        cardName: 'จีน VIP (เช้า) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '4 - 5',
        bestDigit: '4',
        top6: '${d6.vipMorning.Thu.orientedStr}',
        winPairs: '${d6.vipMorning.Thu.raw6.join(' - ')}'
      },
      vipAfternoon: {
        cardName: 'จีน VIP (บ่าย) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '1 - 2',
        bestDigit: '1',
        top6: '${d6.vipAfternoon.Thu.orientedStr}',
        winPairs: '${d6.vipAfternoon.Thu.raw6.join(' - ')}'
      }
    },
    Fri: {
      dayTh: 'วันศุกร์',
      regMorning: {
        cardName: 'นิเคอิ (เช้า) 🥇 สถิติไร้พ่าย',
        runDigits: '1 - 6',
        bestDigit: '1',
        top6: '${d6.regMorning.Fri.orientedStr}',
        winPairs: '${d6.regMorning.Fri.raw6.join(' - ')}'
      },
      regAfternoon: {
        cardName: 'จีน (บ่าย) 🥇 สถิติไร้พ่าย',
        runDigits: '1 - 2',
        bestDigit: '1',
        top6: '${d6.regAfternoon.Fri.orientedStr}',
        winPairs: '${d6.regAfternoon.Fri.raw6.join(' - ')}'
      },
      vipMorning: {
        cardName: 'จีน VIP (เช้า) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '1 - 2',
        bestDigit: '1',
        top6: '${d6.vipMorning.Fri.orientedStr}',
        winPairs: '${d6.vipMorning.Fri.raw6.join(' - ')}'
      },
      vipAfternoon: {
        cardName: 'จีน VIP (บ่าย) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '0 - 3',
        bestDigit: '0',
        top6: '${d6.vipAfternoon.Fri.orientedStr}',
        winPairs: '${d6.vipAfternoon.Fri.raw6.join(' - ')}'
      }
    },
    Sat: {
      dayTh: 'วันเสาร์',
      regClosed: true,
      regMorning: {
        cardName: 'ตลาดหุ้นปกติ ปิดทำการ (เสาร์-อาทิตย์)',
        runDigits: '-',
        bestDigit: '-',
        top6: '-',
        winPairs: '-'
      },
      regAfternoon: {
        cardName: 'ตลาดหุ้นปกติ ปิดทำการ (เสาร์-อาทิตย์)',
        runDigits: '-',
        bestDigit: '-',
        top6: '-',
        winPairs: '-'
      },
      vipMorning: {
        cardName: 'จีน VIP (เช้า) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '${d6.vipMorning.Sat.orientedStr}',
        winPairs: '${d6.vipMorning.Sat.raw6.join(' - ')}'
      },
      vipAfternoon: {
        cardName: 'การ์ดรวม VIP บ่าย 👑 สถิติไร้พ่าย 100%',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '${d6.vipAfternoon.Sat.orientedStr}',
        winPairs: '${d6.vipAfternoon.Sat.raw6.join(' - ')}'
      }
    },
    Sun: {
      dayTh: 'วันอาทิตย์',
      regClosed: true,
      regMorning: {
        cardName: 'ตลาดหุ้นปกติ ปิดทำการ (เสาร์-อาทิตย์)',
        runDigits: '-',
        bestDigit: '-',
        top6: '-',
        winPairs: '-'
      },
      regAfternoon: {
        cardName: 'ตลาดหุ้นปกติ ปิดทำการ (เสาร์-อาทิตย์)',
        runDigits: '-',
        bestDigit: '-',
        top6: '-',
        winPairs: '-'
      },
      vipMorning: {
        cardName: 'จีน VIP (เช้า) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '1 - 2',
        bestDigit: '1',
        top6: '${d6.vipMorning.Sun.orientedStr}',
        winPairs: '${d6.vipMorning.Sun.raw6.join(' - ')}'
      },
      vipAfternoon: {
        cardName: 'นิเคอิ VIP (บ่าย) 👑 สถิติไร้พ่าย 100%',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '${d6.vipAfternoon.Sun.orientedStr}',
        winPairs: '${d6.vipAfternoon.Sun.raw6.join(' - ')}'
      }
    }
  };`;

const targetFiles = [
  'downloaded_target_worker/assets/export_modal.js',
  'dist/assets/export_modal.js'
];

targetFiles.forEach(file => {
  if (!fs.existsSync(file)) return;
  let code = fs.readFileSync(file, 'utf8');
  const regex = /const CHASE_SLIPS_DATA = \{[\s\S]*?Sun: \{[\s\S]*?vipAfternoon: \{[\s\S]*?\}\s*\}\s*\};/;
  if (!regex.test(code)) {
    console.error('Regex not matched in', file);
    return;
  }
  code = code.replace(regex, newSlipsData.trim());
  fs.writeFileSync(file, code, 'utf8');
  console.log('✅ Updated CHASE_SLIPS_DATA in', file);
});
