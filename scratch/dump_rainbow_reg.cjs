const fs = require('fs');
const code = fs.readFileSync('c:/apps/lotto/dist/assets/index-CN-5_2d9.js', 'utf8');
const i1 = code.indexOf('const renderRainbowRegularStockModelACard');
const i2 = code.indexOf('const renderDedicatedStockMatchCard') > i1 ? code.indexOf('const renderDedicatedStockMatchCard') : code.indexOf('renderStockSession(regDayCode, "reg", "Morning")');
const iEnd = code.indexOf('WIN4_MAP', i1) > -1 ? Math.min(i2, i1 + 50000) : i1 + 50000;
const chunk = code.slice(i1 - 500, i1 + 35000);
fs.writeFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/rainbow_reg_dump.txt', chunk, 'utf8');
console.log('i1=', i1, 'chunk len=', chunk.length);

// Check where STOCK_VIP ends and Regular starts around i2
const iRegStart = code.lastIndexOf('isRegularStock', 1560876);
const iBox1 = code.lastIndexOf('// กล่องที่ 1', 1560876);
console.log('iRegStart=', iRegStart, 'iBox1=', iBox1);
if (iBox1 > -1) {
  console.log(code.slice(iBox1 - 600, iBox1 + 1200));
}
