const stockItems = [
  { name: 'นิเคอิ', flag: '🇯🇵', K: 84 },
  { name: 'จีน', flag: '🇨🇳', K: 32 },
  { name: 'ฮั่งเส็ง', flag: '🇭🇰', K: 68 }
];

function parseCustomNumbers(input) {
  if (!input || typeof input !== 'string') return [];
  const matches = input.match(/\d{1,2}/g) || [];
  const clean = matches.map(m => m.padStart(2, '0'));
  return Array.from(new Set(clean));
}

function calculateRows(numbers, isBotMode, stockItems, dSet) {
  return numbers.map(num => {
    const val = parseInt(num, 10);
    const stockPairs = stockItems.map(stk => {
      const K = stk.K;
      // Plus: Mode 1 (Given Top) -> bot = (top - K + 100) % 100
      //       Mode 2 (Given Bot) -> top = (bot + K) % 100
      const plusPair = isBotMode ? String((val + K) % 100).padStart(2, '0') : String((val - K + 100) % 100).padStart(2, '0');

      // Minus: Mode 1 (Given Top) -> bot = (K - top + 100) % 100
      //        Mode 2 (Given Bot) -> top = (K - bot + 100) % 100
      const minusPair = String((K - val + 100) % 100).padStart(2, '0');

      const isPlusHit = dSet ? (dSet.has(plusPair[0]) && dSet.has(plusPair[1])) : false;
      const isMinusHit = dSet ? (dSet.has(minusPair[0]) && dSet.has(minusPair[1])) : false;

      return {
        stock: stk,
        num,
        plusPair,
        minusPair,
        isPlusHit,
        isMinusHit
      };
    });
    return { num, stockPairs };
  });
}

// Test input
const input = "14, 89 00-77";
const parsed = parseCustomNumbers(input);
console.log('Parsed custom numbers:', parsed);

const rowsMode1 = calculateRows(parsed, false, stockItems, new Set(['0', '2', '5', '7']));
console.log('\n=== Custom Rows Mode 1 (วินเข้าบน / เลขบน = วิน) ===');
rowsMode1.forEach(r => {
  console.log(`[บน ${r.num}]`);
  r.stockPairs.forEach(sp => {
    console.log(`  ${sp.stock.flag} ${sp.stock.name} (K=${sp.stock.K}): (+) ล่าง ${sp.plusPair} | (-) ล่าง ${sp.minusPair}`);
  });
});
