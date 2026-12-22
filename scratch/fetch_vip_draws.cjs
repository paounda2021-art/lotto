const fs = require('fs');
const path = require('path');

async function main() {
  const res = await fetch('https://lotto289.paounda2021.workers.dev/api/draws');
  const data = await res.json();
  const ds = data.datasets || data.data || {};
  const vipKeys = [
    'lotto_data_nikkei_vip_morning',
    'lotto_data_nikkei_vip_afternoon',
    'lotto_data_china_vip_morning',
    'lotto_data_china_vip_afternoon',
    'lotto_data_hangseng_vip_morning',
    'lotto_data_hangseng_vip_afternoon',
  ];
  const out = {};
  for (const k of vipKeys) {
    out[k] = ds[k] || [];
    console.log(k, 'count=', out[k].length, 'latest=', out[k][0] ? (out[k][0].date + ' ' + out[k][0].top3 + '/' + out[k][0].bottom2) : null);
    for (const dir of ['c:/apps/lotto/dist/kv_data', 'c:/apps/lotto/downloaded_target_worker/kv_data']) {
      if (fs.existsSync(dir)) {
        fs.writeFileSync(path.join(dir, k + '.json'), JSON.stringify(out[k]), 'utf8');
      }
    }
  }
  fs.writeFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/live_vip_stocks_20261222.json', JSON.stringify(out, null, 2), 'utf8');
}
main().catch(e => { console.error(e); process.exit(1); });
