const fs = require('fs');

const bundle = fs.readFileSync('downloaded_target_worker/assets/index-CN-5_2d9.js', 'utf8');
const dist = fs.readFileSync('dist/assets/index-CN-5_2d9.js', 'utf8');

console.log('Bundle has buggy condition:', bundle.includes('currentDay === "Thu"'));
console.log('Dist has buggy condition:', dist.includes('currentDay === "Thu"'));
console.log('Bundle has new comment:', bundle.includes('Strictly preceding afternoon draw'));
console.log('Bundle and Dist are identical:', bundle === dist);
