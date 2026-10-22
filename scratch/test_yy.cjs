const fs = require('fs');

async function testYyState() {
  const res = await fetch('https://lotto289.paounda2021.workers.dev/api/draws');
  const json = await res.json();
  const ds = json.datasets;
  const spc = ds['lotto_data_hanoi_special'] || [];
  const reg = ds['lotto_data_hanoi'] || [];
  const vip = ds['lotto_data_hanoi_vip'] || [];

  const a = [...spc, ...reg, ...vip];
  // Sort descending by date
  a.sort((x, y) => y.date.localeCompare(x.date));

  console.log('Latest record in a:', a[0].date, a[0].session, a[0].dayOfWeek, 'top3:', a[0].top3);

  // w2 function from bundle:
  const code = fs.readFileSync('downloaded_target_worker/assets/index-CN-5_2d9.js', 'utf8');
  const w2Idx = code.indexOf('w2=');
  console.log('w2 function:');
  console.log(code.substring(w2Idx, w2Idx + 200));
}

testYyState();
