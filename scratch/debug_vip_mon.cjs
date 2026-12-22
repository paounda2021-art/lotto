const fs = require('fs');

const live = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/live_vip_stocks_20261222.json', 'utf8'));
const sols = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/vip_stocks_100pct_solutions.json', 'utf8'));

// Run verify on 2026-12-21 and 2026-12-22 specifically and print exact values!
const code = fs.readFileSync('c:/apps/lotto/scratch/verify_vip_pack_205.cjs', 'utf8');
// Let's just run quick eval using verify logic
const dateMap = new Map();
const keys = { nk_m:'lotto_data_nikkei_vip_morning', nk_a:'lotto_data_nikkei_vip_afternoon', cn_m:'lotto_data_china_vip_morning', cn_a:'lotto_data_china_vip_afternoon', hs_m:'lotto_data_hangseng_vip_morning', hs_a:'lotto_data_hangseng_vip_afternoon' };
for (const [sk, kk] of Object.entries(keys)) for (const d of live[kk]) {
  if (!d || !d.date || !d.top3) continue;
  if (!dateMap.has(d.date)) dateMap.set(d.date, { date: d.date });
  dateMap.get(d.date)[sk] = { top3: String(d.top3).padStart(3,'0'), top2: String(d.top2 || String(d.top3).slice(-2)).padStart(2,'0'), bot2: String(d.bottom2||'00').padStart(2,'0') };
}
const days = Array.from(dateMap.values()).sort((a,b)=>a.date.localeCompare(b.date));
console.log('Last 4 days:', days.slice(-4).map(d => d.date));

// Compare verify script output on Mon 2026-12-21 and Tue 2026-12-22
const idx21 = days.findIndex(d => d.date === '2026-12-21');
const idx22 = days.findIndex(d => d.date === '2026-12-22');
console.log('prev for 21 is:', days[idx21-1]);
console.log('21 draws:', days[idx21]);

// Check what the bundle's computeVipStocksPack ACTUALLY computes if we inspect VIP_STOCK_100_RULES in bundle
const b = fs.readFileSync('c:/apps/lotto/dist/assets/index-CN-5_2d9.js', 'utf8');
const iRule = b.indexOf('const VIP_STOCK_100_RULES =');
console.log('Rule Mon:', b.slice(iRule, iRule + 1500));
