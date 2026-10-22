const fs = require('fs');

const bundlePath = 'downloaded_target_worker/assets/index-CN-5_2d9.js';
const distPath = 'dist/assets/index-CN-5_2d9.js';

let content = fs.readFileSync(bundlePath, 'utf8');

// Target 1: Mode 1 bMinus
const target1 = 'const bMinus = String((tVal + K) % 100).padStart(2, "0");';
const replace1 = 'const bMinus = String((K - tVal + 100) % 100).padStart(2, "0");';

// Target 2: Mode 2 topMinus
const target2 = 'const topMinus = String((bVal - K + 100) % 100).padStart(2, "0");';
const replace2 = 'const topMinus = String((K - bVal + 100) % 100).padStart(2, "0");';

if (!content.includes(target1)) {
  console.error('target1 not found in bundle');
  process.exit(1);
}

if (!content.includes(target2)) {
  console.error('target2 not found in bundle');
  process.exit(1);
}

content = content.replace(target1, replace1);
content = content.replace(target2, replace2);

fs.writeFileSync(bundlePath, content);
console.log('Successfully updated', bundlePath);

if (fs.existsSync(distPath)) {
  fs.writeFileSync(distPath, content);
  console.log('Successfully updated', distPath);
}

console.log('SUCCESS!');
