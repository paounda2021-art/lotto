const stocksFri = [
  { name: 'นิเคอิ', flag: '🇯🇵', K: 84 },
  { name: 'จีน', flag: '🇨🇳', K: 32 },
  { name: 'ฮั่งเส็ง', flag: '🇭🇰', K: 68 }
];

const win12 = ['02', '05', '07', '20', '25', '27', '50', '52', '57', '70', '72', '75'];

console.log('=== MODE 2 AUDIT: GIVEN BOTTOM -> FIND TOP ===');
stocksFri.forEach(stk => {
  console.log(`\n>>> ${stk.flag} ${stk.name} (ฐาน K = ${stk.K}) <<<`);
  win12.forEach(bot => {
    const bVal = parseInt(bot, 10);
    // topPlus = (bVal + K) % 100
    const topPlus = (bVal + stk.K) % 100;
    const plusCheck = (topPlus - bVal + 100) % 100;

    // topMinus = (K - bVal + 100) % 100
    const topMinus = (stk.K - bVal + 100) % 100;
    const minusCheck = (topMinus + bVal) % 100;

    const plusOk = (plusCheck === stk.K) ? '✓' : '❌';
    const minusOk = (minusCheck === stk.K) ? '✓' : '❌';

    console.log(`Bot: ${bot} -> Top(+): ${String(topPlus).padStart(2, '0')} (${plusOk}), Top(-): ${String(topMinus).padStart(2, '0')} (${minusOk})`);
  });
});
