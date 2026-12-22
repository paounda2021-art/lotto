const fs = require('fs');
const code = fs.readFileSync('c:/apps/lotto/dist/assets/index-CN-5_2d9.js', 'utf8');

const markers = [
  'const MODEL_A_VIP_DATA =',
  'const renderRainbowVipModelACard =',
  'const renderPastelMintVipCard =',
  'const renderRoseGoldVipPairingCard =',
  'const renderPurpleGoldVipWin5Card =',
  'const VIP_WIN5_MORNING_DATA =',
];
for (const m of markers) {
  console.log(m, 'idx=', code.indexOf(m));
}

// Find exact isStocksVip return block before // กล่องที่ 1:
const iBox1 = code.indexOf('// กล่องที่ 1:');
console.log('\n=== VIP RENDER BLOCK ===\n', code.slice(iBox1 - 2800, iBox1));

// Dump VIP cards code into scratch file for fast reading
const vipStart = code.indexOf('const MODEL_A_VIP_DATA =');
const vipEnd = code.indexOf('const renderRainbowRegularStockModelACard =');
const vipEnd2 = code.indexOf('// REGULAR STOCKS ONLY');
const chunk1 = code.slice(vipStart, vipEnd);
const chunk2 = code.slice(code.indexOf('const VIP_WIN5_MORNING_DATA ='), vipEnd2);
fs.writeFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/vip_cards_dump.txt', chunk1 + '\n\n// === WIN5 & LATER ===\n\n' + chunk2, 'utf8');
console.log('Wrote vip_cards_dump.txt len=', (chunk1 + chunk2).length);
