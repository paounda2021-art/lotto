const fs = require('fs');

const bases = [
  { name: 'นิเคอิ (บ่าย)', flag: '🇯🇵', K: 24, top2: '24', bottom2: '82', diffText: '-58 (📉 หุ้น-)' },
  { name: 'จีน (บ่าย)', flag: '🇨🇳', K: 35, top2: '35', bottom2: '94', diffText: '-59 (📉 หุ้น-)' },
  { name: 'ฮั่งเส็ง (บ่าย)', flag: '🇭🇰', K: 87, top2: '87', bottom2: '87', diffText: '00 (⚖️ เสมอ)' }
];

function analyzeWithReversals(stockItems, winDigits) {
  const dSet = new Set(winDigits.map(String));

  const winPairs = [];
  for (let i = 0; i < winDigits.length; i++) {
    for (let j = 0; j < winDigits.length; j++) {
      if (i !== j) {
        winPairs.push(String(winDigits[i]) + String(winDigits[j]));
      }
    }
  }

  const matchedDetails = [];
  const allCopiedStraight = new Set();
  const allCopiedReversed = new Set();

  stockItems.forEach(stk => {
    const K = stk.K;

    winPairs.forEach(top => {
      const tVal = parseInt(top, 10);
      const bPlus = String((tVal - K + 100) % 100).padStart(2, '0');
      const bMinus = String((tVal + K) % 100).padStart(2, '0');

      const bPlusInWin = dSet.has(bPlus[0]) && dSet.has(bPlus[1]);
      const bMinusInWin = dSet.has(bMinus[0]) && dSet.has(bMinus[1]);

      if (bPlusInWin) {
        const pairKey = top + '-' + bPlus;
        const tRev = top[1] + top[0];
        const bRev = bPlus[1] + bPlus[0];
        const revPairKey = tRev + '-' + bRev;

        allCopiedStraight.add(pairKey);
        allCopiedReversed.add(pairKey);
        allCopiedReversed.add(revPairKey);
        allCopiedReversed.add(tRev + '-' + bPlus);
        allCopiedReversed.add(top + '-' + bRev);

        matchedDetails.push({
          pair: pairKey,
          top,
          bottom: bPlus,
          tRev,
          bRev,
          type: 'plus',
          stock: stk.name.replace(' (บ่าย)', ''),
          label: stk.name.replace(' (บ่าย)', '') + ' ตารางบวก' + K + ' (หุ้น+)'
        });
      }

      if (bMinusInWin) {
        const pairKey = top + '-' + bMinus;
        const tRev = top[1] + top[0];
        const bRev = bMinus[1] + bMinus[0];
        const revPairKey = tRev + '-' + bRev;

        allCopiedStraight.add(pairKey);
        allCopiedReversed.add(pairKey);
        allCopiedReversed.add(revPairKey);
        allCopiedReversed.add(tRev + '-' + bMinus);
        allCopiedReversed.add(top + '-' + bRev);

        matchedDetails.push({
          pair: pairKey,
          top,
          bottom: bMinus,
          tRev,
          bRev,
          type: 'minus',
          stock: stk.name.replace(' (บ่าย)', ''),
          label: stk.name.replace(' (บ่าย)', '') + ' ตารางลบ' + K + ' (หุ้น-)'
        });
      }
    });
  });

  return {
    matchedDetails,
    straightList: Array.from(allCopiedStraight),
    reversedList: Array.from(allCopiedReversed)
  };
}

console.log('=== THU MORNING WITH REVERSALS ===');
const m = analyzeWithReversals(bases, [0, 1, 4, 9]);
console.log('Straight Pairs:', m.straightList);
console.log('Reversed Pairs (total', m.reversedList.length, '):', m.reversedList);

console.log('\n=== THU AFTERNOON WITH REVERSALS ===');
const a = analyzeWithReversals(bases, [2, 5, 7, 9]);
console.log('Straight Pairs:', a.straightList);
console.log('Reversed Pairs (total', a.reversedList.length, '):', a.reversedList);
