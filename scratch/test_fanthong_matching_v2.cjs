const fs = require('fs');

const bases = [
  { name: 'นิเคอิ (บ่าย)', flag: '🇯🇵', K: 24, top2: '24', bottom2: '82', diffText: '-58 (📉 หุ้น-)' },
  { name: 'จีน (บ่าย)', flag: '🇨🇳', K: 35, top2: '35', bottom2: '94', diffText: '-59 (📉 หุ้น-)' },
  { name: 'ฮั่งเส็ง (บ่าย)', flag: '🇭🇰', K: 87, top2: '87', bottom2: '87', diffText: '00 (⚖️ เสมอ)' }
];

function analyzeStockFanthongMatch(stockItems, winDigits) {
  const dSet = new Set(winDigits.map(String));
  
  // All 2D win pairs (both orientations: 01 and 10)
  const winPairs = [];
  for (let i = 0; i < winDigits.length; i++) {
    for (let j = 0; j < winDigits.length; j++) {
      if (i !== j) {
        winPairs.push(String(winDigits[i]) + String(winDigits[j]));
      }
    }
  }

  // 1. For each stock, compute its Fanthong Plus and Minus table for Win4 pairs
  const matchedPairs = []; // distinct pairs e.g. "27-92", "57-92", "14-49", etc.
  const matchedChips = [];

  stockItems.forEach(stk => {
    const K = parseInt(stk.top2, 10);

    winPairs.forEach(top => {
      const tVal = parseInt(top, 10);
      
      // ตารางคู่บวกฟันธง (หุ้น+): Bottom = (Top - K + 100) % 100
      const bPlus = String((tVal - K + 100) % 100).padStart(2, '0');
      // ตารางคู่ลบฟันธง (หุ้น-): Bottom = (Top + K) % 100
      const bMinus = String((tVal + K) % 100).padStart(2, '0');

      // Check if Bottom also uses digits from win4
      const bPlusInWin = dSet.has(bPlus[0]) && dSet.has(bPlus[1]);
      const bMinusInWin = dSet.has(bMinus[0]) && dSet.has(bMinus[1]);

      if (bPlusInWin) {
        const pairKey = top + '-' + bPlus;
        if (!matchedPairs.includes(pairKey)) {
          matchedPairs.push(pairKey);
          matchedChips.push({
            pair: pairKey,
            top,
            bottom: bPlus,
            type: 'plus',
            stock: stk.name.replace(' (บ่าย)', ''),
            label: stk.name.replace(' (บ่าย)', '') + ' ตารางบวก' + K + ' (หุ้น+)',
            isDoubleHit: true
          });
        }
      }

      if (bMinusInWin) {
        const pairKey = top + '-' + bMinus;
        if (!matchedPairs.includes(pairKey)) {
          matchedPairs.push(pairKey);
          matchedChips.push({
            pair: pairKey,
            top,
            bottom: bMinus,
            type: 'minus',
            stock: stk.name.replace(' (บ่าย)', ''),
            label: stk.name.replace(' (บ่าย)', '') + ' ตารางลบ' + K + ' (หุ้น-)',
            isDoubleHit: true
          });
        }
      }
    });
  });

  return {
    winPairs,
    matchedPairs,
    matchedChips
  };
}

console.log('=== THU MORNING (0, 1, 4, 9) ===');
const mRes = analyzeStockFanthongMatch(bases, [0, 1, 4, 9]);
console.log('Total matched pairs:', mRes.matchedChips.length);
mRes.matchedChips.forEach(c => console.log(c.pair, '->', c.label));

console.log('\n=== THU AFTERNOON (2, 5, 7, 9) ===');
const aRes = analyzeStockFanthongMatch(bases, [2, 5, 7, 9]);
console.log('Total matched pairs:', aRes.matchedChips.length);
aRes.matchedChips.forEach(c => console.log(c.pair, '->', c.label));
