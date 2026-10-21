const fs = require('fs');

const f1 = fs.readFileSync('dist/assets/index-CN-5_2d9.js', 'utf8');
const f2 = fs.readFileSync('dist/assets/export_modal.js', 'utf8');

// Extract WIN4_MAP from f1
const idx1 = f1.indexOf('WIN4_MAP =');
const end1 = f1.indexOf('};', idx1);
eval(f1.slice(idx1, end1 + 2));

// Extract SESSION_WIN4_DATA from f2
const idx2 = f2.indexOf('SESSION_WIN4_DATA =');
const end2 = f2.indexOf('};', idx2);
eval(f2.slice(idx2, end2 + 2));

console.log('=== COMPARISON ===');
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
days.forEach(d => {
  console.log(`\n--- ${d} ---`);
  ['regMorning', 'regAfternoon', 'vipMorning', 'vipAfternoon'].forEach(sess => {
    const v1 = WIN4_MAP[d] ? WIN4_MAP[d][sess] : null;
    const v2 = SESSION_WIN4_DATA[d] ? SESSION_WIN4_DATA[d][sess] : null;
    const match = JSON.stringify(v1) === JSON.stringify(v2);
    console.log(`  ${sess}: Card=${JSON.stringify(v1)} vs Modal=${JSON.stringify(v2)} -> ${match ? 'MATCH ✅' : 'MISMATCH ❌'}`);
  });
});
