const fs = require('fs');
const code = fs.readFileSync('downloaded_target_worker/assets/index-CN-5_2d9.js', 'utf8');

const idx = code.indexOf('function Ey(');
if (idx !== -1) {
  console.log(code.substring(idx, idx + 1000));
} else {
  let idx2 = code.indexOf('Ey=');
  console.log(code.substring(idx2 - 50, idx2 + 1000));
}
