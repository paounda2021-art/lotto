const fs = require('fs');

const bundlePath = 'downloaded_target_worker/assets/index-CN-5_2d9.js';
const distPath = 'dist/assets/index-CN-5_2d9.js';

let content = fs.readFileSync(bundlePath, 'utf8');

// Update comments from 1 วันทำการ to ย้อนหลังล่าสุด
content = content.replace(
  '// ฐานผลรางวัล 2 ตัวบนบ่ายย้อนหลัง 1 วันทำการ สำหรับแต่ละวัน',
  '// ฐานผลรางวัล 2 ตัวบนบ่ายย้อนหลังล่าสุด สำหรับแต่ละวัน (เนื่องจากบางวันตลาดปิด จึงต้องใช้ผลย้อนหลังล่าสุดของแต่ละหุ้น)'
);

content = content.replace(
  '// Strictly preceding afternoon draw (ผลเลขบนบ่ายย้อนหลัง 1 วันทำการ)',
  '// Strictly preceding afternoon draw (ผลเลขบนบ่ายย้อนหลังล่าสุดของแต่ละหุ้น)'
);

// Update table subtitle to include "ฐาน = ผลบ่ายย้อนหลังล่าสุด"
content = content.replace(
  'children: "ซ้าย = 🟢 คู่บวก (+) | กลาง = 🎯 บล (เลขหลัก) | ขวา = 🔴 คู่ลบ (-)"',
  'children: "ซ้าย = 🟢 คู่บวก (+) | กลาง = 🎯 บล (เลขหลัก) | ขวา = 🔴 คู่ลบ (-) | ฐาน = ผลบ่ายย้อนหลังล่าสุด"'
);

// Update formatCopy header
content = content.replace(
  '] (ครบ 12 เลขวิน)\\n";',
  '] (ครบ 12 เลขวิน / ฐานผลบ่ายย้อนหลังล่าสุด)\\n";'
);

// Add tooltip to subheader base badges
content = content.replace(
  'children: "(ฐาน " + stockItems[0].top2 + ")"',
  'title: "ผลบ่ายย้อนหลังล่าสุด (" + stockItems[0].date + ")", children: "(ฐาน " + stockItems[0].top2 + ")"'
);

content = content.replace(
  'children: "(ฐาน " + stockItems[1].top2 + ")"',
  'title: "ผลบ่ายย้อนหลังล่าสุด (" + stockItems[1].date + ")", children: "(ฐาน " + stockItems[1].top2 + ")"'
);

content = content.replace(
  'children: "(ฐาน " + stockItems[2].top2 + ")"',
  'title: "ผลบ่ายย้อนหลังล่าสุด (" + stockItems[2].date + ")", children: "(ฐาน " + stockItems[2].top2 + ")"'
);

fs.writeFileSync(bundlePath, content);
console.log('Updated', bundlePath);

if (fs.existsSync(distPath)) {
  fs.writeFileSync(distPath, content);
  console.log('Updated', distPath);
}

console.log('SUCCESS!');
