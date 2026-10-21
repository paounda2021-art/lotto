const fs = require('fs');

const d6 = JSON.parse(fs.readFileSync('scratch/drill6_analysis_results.json', 'utf8'));

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

console.log('=== PREVIEW OF NEW TOP 6 FOR ALL SESSIONS ===\n');

days.forEach(day => {
  console.log(`--- ${day} ---`);
  ['regMorning', 'regAfternoon', 'vipMorning', 'vipAfternoon'].forEach(sess => {
    const data = d6[sess] && d6[sess][day];
    if (data) {
      console.log(`  ${sess}:`);
      console.log(`     Digits: [${data.digits.join(', ')}]`);
      console.log(`     Top 6 เจาะตรง: ${data.orientedStr}`);
      console.log(`     สถิติกลับตัว: ${data.winRateRev} | สถิติตรง: ${data.winRateDirect}`);
    } else {
      console.log(`  ${sess}: CLOSED`);
    }
  });
});
