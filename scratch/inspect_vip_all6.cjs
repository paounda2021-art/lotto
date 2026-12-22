const fs = require('fs');
const code = fs.readFileSync('c:/apps/lotto/dist/assets/index-CN-5_2d9.js', 'utf8');

const showSlice = (name, startMarker, len) => {
  const idx = code.indexOf(startMarker);
  console.log(`\n==================== ${name} (idx=${idx}) ====================`);
  console.log(code.slice(idx, idx + len));
};

showSlice('MODEL_A_VIP_DATA', 'const MODEL_A_VIP_DATA =', 1900);
showSlice('PastelMint', 'const renderPastelMintVipCard =', 4500);
showSlice('RoseGold', 'const renderRoseGoldVipPairingCard =', 5200);
showSlice('VIP_WIN5', 'const VIP_WIN5_MORNING_DATA =', 5200);
