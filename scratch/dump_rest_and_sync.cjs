const fs = require('fs');
const path = require('path');

const jsPath = 'c:/apps/lotto/dist/assets/index-CN-5_2d9.js';
const code = fs.readFileSync(jsPath, 'utf8');
const rest = code.slice(1265000, 1380000);
fs.writeFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/stocks_cards_rest.txt', rest, 'utf8');
console.log('Wrote stocks_cards_rest.txt len=', rest.length);

// Check export_modal.js for stock card strings
const exp = fs.readFileSync('c:/apps/lotto/dist/assets/export_modal.js', 'utf8');
for (const pat of ['WIN4_MAP', 'UNIFIED_STOCKS_DATA', 'RUBY_WIN4_DATA', 'NIKKEI', 'openChaseSlipModal', 'หุ้นปกติ']) {
  const idx = exp.indexOf(pat);
  console.log('export_modal.js', pat, 'idx=', idx);
}

// Sync live_stocks_20261222.json into dist/kv_data and downloaded_target_worker/kv_data
const live = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/live_stocks_20261222.json', 'utf8'));
for (const key of Object.keys(live)) {
  const arr = live[key];
  const jsonStr = JSON.stringify(arr);
  for (const dir of ['c:/apps/lotto/dist/kv_data', 'c:/apps/lotto/downloaded_target_worker/kv_data']) {
    const fp = path.join(dir, key + '.json');
    if (fs.existsSync(dir)) {
      fs.writeFileSync(fp, jsonStr, 'utf8');
    }
  }
  console.log('Synced', key, 'count=', arr.length, 'latest=', arr[0] ? arr[0].date : null);
}
