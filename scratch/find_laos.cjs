const fs = require('fs');
const code = fs.readFileSync('downloaded_target_worker/assets/index-CN-5_2d9.js', 'utf8');

let idx = 0;
while ((idx = code.indexOf('"LAOS"', idx)) !== -1) {
  console.log(`\n--- MATCH AT ${idx} ---`);
  console.log(code.substring(Math.max(0, idx - 150), Math.min(code.length, idx + 400)));
  idx += 6;
}
