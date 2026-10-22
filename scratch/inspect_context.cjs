const fs = require('fs');
const code = fs.readFileSync('downloaded_target_worker/assets/index-CN-5_2d9.js', 'utf8');

const yyIdx = code.indexOf('Yy=');
console.log('Yy at', yyIdx, ':', code.substring(yyIdx, yyIdx + 200));

const d0Idx = code.indexOf('d0=');
console.log('d0 at', d0Idx, ':', code.substring(d0Idx, d0Idx + 300));
