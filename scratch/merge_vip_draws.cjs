const fs = require('fs');
const path = require('path');

async function main() {
  const [locRes, prodRes] = await Promise.all([
    fetch('http://127.0.0.1:8787/api/draws').then(r => r.json()),
    fetch('https://lotto289.paounda2021.workers.dev/api/draws').then(r => r.json())
  ]);
  const lds = locRes.datasets || locRes.data || {};
  const pds = prodRes.datasets || prodRes.data || {};
  const vipKeys = [
    'lotto_data_nikkei_vip_morning',
    'lotto_data_nikkei_vip_afternoon',
    'lotto_data_china_vip_morning',
    'lotto_data_china_vip_afternoon',
    'lotto_data_hangseng_vip_morning',
    'lotto_data_hangseng_vip_afternoon',
  ];

  const mergedOut = {};
  for (const k of vipKeys) {
    const la = Array.isArray(lds[k]) ? lds[k] : [];
    const pa = Array.isArray(pds[k]) ? pds[k] : [];
    const byDate = new Map();
    for (const d of pa) if (d && d.date) byDate.set(d.date, d);
    for (const d of la) {
      if (!d || !d.date) continue;
      const cur = byDate.get(d.date);
      if (!cur || !cur.top3 || cur.top3 !== d.top3 || cur.bottom2 !== d.bottom2) {
        if (cur) console.log(`DIFF ${k} ${d.date}: prod=${cur.top3}/${cur.bottom2} vs local=${d.top3}/${d.bottom2}`);
        else console.log(`MISSING IN PROD ${k} ${d.date}: local=${d.top3}/${d.bottom2}`);
        // Prefer local (newer Auto-Sync) if valid!
        if (d.top3 && !String(d.top3).includes('งด') && d.top3 !== 'กผล') byDate.set(d.date, d);
      }
    }
    const merged = Array.from(byDate.values()).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    mergedOut[k] = merged;
    console.log(k, 'merged count=', merged.length, 'top3 dates=', merged.slice(0,3).map(x=>x.date));

    for (const dir of ['c:/apps/lotto/dist/kv_data', 'c:/apps/lotto/downloaded_target_worker/kv_data']) {
      if (fs.existsSync(dir)) {
        fs.writeFileSync(path.join(dir, k + '.json'), JSON.stringify(merged), 'utf8');
      }
    }
  }
  fs.writeFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/live_vip_stocks_20261222.json', JSON.stringify(mergedOut, null, 2), 'utf8');
  console.log('Saved complete merged VIP dataset!');
}
main().catch(e => { console.error(e); process.exit(1); });
