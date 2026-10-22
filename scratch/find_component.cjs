const fs = require('fs');
const code = fs.readFileSync('downloaded_target_worker/assets/index-CN-5_2d9.js', 'utf8');

const targetIdx = code.indexOf('if (isLaos) {');
let lastDef = -1;
['const ', 'function '].forEach(kw => {
  let idx = 0;
  while ((idx = code.indexOf(kw, idx)) !== -1 && idx < targetIdx) {
    if (idx > lastDef) lastDef = idx;
    idx += kw.length;
  }
});

console.log('Component definition at:', lastDef);
console.log(code.substring(lastDef, lastDef + 500));
