const fs = require('fs');

let buf = fs.readFileSync('scratch/live_draws.json');
let str = buf.toString('utf16le');
if (str.charCodeAt(0) === 0xFEFF) str = str.slice(1);
const data = JSON.parse(str);
const sets = data.datasets || {};

// Test with Friday 23 Oct bases:
// Nikkei K = 84, China K = 32, Hangseng K = 68
const stocksFri = [
  { name: 'นิเคอิ', flag: '🇯🇵', K: 84 },
  { name: 'จีน', flag: '🇨🇳', K: 32 },
  { name: 'ฮั่งเส็ง', flag: '🇭🇰', K: 68 }
];

// Test win digits e.g. [0, 2, 5, 7] -> 12 numbers:
// 02, 05, 07, 20, 25, 27, 50, 52, 57, 70, 72, 75
const win12 = ['02', '05', '07', '20', '25', '27', '50', '52', '57', '70', '72', '75'];

console.log('========================================================================');
console.log('AUDIT REPORT: ALL 3 STOCKS (+) AND (-) CALCULATION FOR ALL 12 WIN NUMBERS');
console.log('========================================================================\n');

stocksFri.forEach(stk => {
  console.log(`>>> ${stk.flag} ${stk.name} (ฐาน K = ${stk.K}) <<<`);
  console.log('------------------------------------------------------------------------');
  console.log('เลขวิน (บน) | โหมดบวก (+) ล่าง | ตรวจสอบ (บน - ล่าง) % 100 | โหมดลบ (-) ล่าง | ตรวจสอบ (บน + ล่าง) % 100');
  console.log('------------------------------------------------------------------------');

  win12.forEach(top => {
    const tVal = parseInt(top, 10);
    // Plus formula: bPlus = (tVal - K + 100) % 100
    const bPlus = (tVal - stk.K + 100) % 100;
    const bPlusStr = String(bPlus).padStart(2, '0');
    const plusCheck = (tVal - bPlus + 100) % 100;

    // Minus formula: bMinus = (stk.K - tVal + 100) % 100
    const bMinus = (stk.K - tVal + 100) % 100;
    const bMinusStr = String(bMinus).padStart(2, '0');
    const minusCheck = (tVal + bMinus) % 100;

    const plusOk = (plusCheck === stk.K) ? '✓' : '❌';
    const minusOk = (minusCheck === stk.K) ? '✓' : '❌';

    console.log(
      `   ${top}     |     ${bPlusStr}        |      ${plusCheck} == ${stk.K} (${plusOk})       |     ${bMinusStr}        |      ${minusCheck} == ${stk.K} (${minusOk})`
    );
  });
  console.log('------------------------------------------------------------------------\n');
});
