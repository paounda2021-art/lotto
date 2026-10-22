const fs = require('fs');

const bundlePath = 'downloaded_target_worker/assets/index-CN-5_2d9.js';
const distPath = 'dist/assets/index-CN-5_2d9.js';

let content = fs.readFileSync(bundlePath, 'utf8');

// Regex that matches regardless of CRLF or LF
const targetRegex = /const currentDay = dayCode \|\| "Thu";[\r\n\s]+const dayFbs = DAY_FALLBACKS\[currentDay\] \|\| DAY_FALLBACKS\.Thu;[\r\n\s]+const targetDate = DAY_DATES\[currentDay\];[\r\n\s]+return defs\.map\(\(d, idx\) => \{[\r\n\s]+let chosen = null;[\r\n\s]+let list = \(typeof window !== "undefined" && window\.__KV_DRAWS__ && window\.__KV_DRAWS__\[d\.key\]\);[\r\n\s]+if \(Array\.isArray\(list\) && list\.length > 0\) \{[\r\n\s]+if \(currentDay === "Thu"\) \{[\r\n\s]+chosen = list\.find\(x => x && x\.top2 && \/\^\[0-9\]\{2\}\$\/\.test\(String\(x\.top2\)\.trim\(\)\)\);[\r\n\s]+\} else if \(targetDate\) \{[\r\n\s]+chosen = list\.find\(x => x && x\.date < targetDate && x\.top2 && \/\^\[0-9\]\{2\}\$\/\.test\(String\(x\.top2\)\.trim\(\)\)\);[\r\n\s]+\}[\r\n\s]+\}[\r\n\s]+if \(!chosen\) chosen = dayFbs\[idx\];/;

const replacement = `const currentDay = dayCode || "Thu";
    const dayFbs = DAY_FALLBACKS[currentDay] || DAY_FALLBACKS.Thu;
    let targetDate = DAY_DATES[currentDay];
    if (O && O.length > 0 && O[0]?.date) {
      targetDate = O[0].date;
    }

    return defs.map((d, idx) => {
      let chosen = null;
      let list = (typeof window !== "undefined" && window.__KV_DRAWS__ && window.__KV_DRAWS__[d.key]);
      if (Array.isArray(list) && list.length > 0) {
        if (targetDate) {
          // Strictly preceding afternoon draw (ผลเลขบนบ่ายย้อนหลัง 1 วันทำการ)
          chosen = list.find(x => x && x.date < targetDate && x.top2 && /^[0-9]{2}$/.test(String(x.top2).trim()));
        }
        if (!chosen) {
          const todayIso = new Date().toISOString().slice(0, 10);
          chosen = list.find(x => x && x.date < todayIso && x.top2 && /^[0-9]{2}$/.test(String(x.top2).trim()));
        }
      }
      if (!chosen) chosen = dayFbs[idx];`;

if (!targetRegex.test(content)) {
  console.error('Target regex did not match in bundle');
  process.exit(1);
}

const updatedContent = content.replace(targetRegex, replacement);
fs.writeFileSync(bundlePath, updatedContent);
console.log('Successfully updated', bundlePath);

if (fs.existsSync(distPath)) {
  fs.writeFileSync(distPath, updatedContent);
  console.log('Successfully updated', distPath);
}

console.log('DONE!');
