const fs = require('fs');

async function main() {
  const merged = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/live_vip_stocks_20261222.json', 'utf8'));
  for (const [key, data] of Object.entries(merged)) {
    const res = await fetch('https://lotto289.paounda2021.workers.dev/api/draws', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, data })
    });
    const j = await res.json();
    console.log('POST', key, 'count=', data.length, 'resp=', JSON.stringify(j));
  }
}
main().catch(e => { console.error(e); process.exit(1); });
