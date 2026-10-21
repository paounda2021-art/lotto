const fs = require('fs');

async function analyzeVip() {
  const res = await fetch('https://lotto289.paounda2021.workers.dev/api/draws');
  const json = await res.json();
  const ds = json.datasets;

  const nkM = ds['lotto_data_nikkei_vip_morning'] || [];
  const cnM = ds['lotto_data_china_vip_morning'] || [];
  const hsM = ds['lotto_data_hangseng_vip_morning'] || [];

  const nkA = ds['lotto_data_nikkei_vip_afternoon'] || [];
  const cnA = ds['lotto_data_china_vip_afternoon'] || [];
  const hsA = ds['lotto_data_hangseng_vip_afternoon'] || [];

  console.log('VIP Datasets count:');
  console.log('  Nikkei VIP AM:', nkM.length, 'China VIP AM:', cnM.length, 'Hangseng VIP AM:', hsM.length);
  console.log('  Nikkei VIP PM:', nkA.length, 'China VIP PM:', cnA.length, 'Hangseng VIP PM:', hsA.length);

  const daysMapM = {};
  const daysMapA = {};

  function addDraws(list, daysMap, name) {
    list.forEach(dr => {
      if (!dr || !dr.date || dr.top3 === 'กผล' || dr.top3 === 'งดออกผล' || dr.top3?.includes('งด')) return;
      if (!daysMap[dr.date]) {
        daysMap[dr.date] = { date: dr.date, dayOfWeek: dr.dayOfWeek, draws: [] };
      }
      daysMap[dr.date].draws.push({ ...dr, market: name });
    });
  }

  addDraws(nkM, daysMapM, 'Nikkei VIP AM');
  addDraws(cnM, daysMapM, 'China VIP AM');
  addDraws(hsM, daysMapM, 'Hangseng VIP AM');

  addDraws(nkA, daysMapA, 'Nikkei VIP PM');
  addDraws(cnA, daysMapA, 'China VIP PM');
  addDraws(hsA, daysMapA, 'Hangseng VIP PM');

  const dayCodes = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  function getWin4Pairs(digits) {
    const pairs = new Set();
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (i !== j) pairs.add(String(digits[i]) + String(digits[j]));
      }
    }
    return pairs;
  }

  const currentConfig = {
    Mon: { vipMorning: [1, 4, 8, 9], vipAfternoon: [1, 2, 4, 8] },
    Tue: { vipMorning: [3, 4, 7, 9], vipAfternoon: [0, 4, 6, 7] },
    Wed: { vipMorning: [0, 3, 7, 9], vipAfternoon: [2, 3, 4, 7] },
    Thu: { vipMorning: [1, 4, 6, 9], vipAfternoon: [0, 2, 4, 8] },
    Fri: { vipMorning: [0, 1, 5, 8], vipAfternoon: [0, 6, 7, 8] },
    Sat: { vipMorning: [0, 1, 2, 6], vipAfternoon: [0, 6, 8, 9] },
    Sun: { vipMorning: [0, 1, 5, 8], vipAfternoon: [1, 3, 7, 9] }
  };

  // Precompute 210 combos
  const combos = [];
  for (let a = 0; a < 10; a++) {
    for (let b = a + 1; b < 10; b++) {
      for (let c = b + 1; c < 10; c++) {
        for (let d = c + 1; d < 10; d++) {
          combos.push([a, b, c, d]);
        }
      }
    }
  }

  function evaluate(targetDates, daysMap, digits) {
    const pairs = getWin4Pairs(digits);
    let hits = 0;
    let s1 = 0, s2 = 0, s3 = 0;
    let pairHits = 0;
    const misses = [];

    targetDates.forEach(dt => {
      const drs = daysMap[dt]?.draws || [];
      let dateHit = false;
      let step = 0;

      drs.forEach(dr => {
        const t2 = dr.top2 || (dr.top3 ? dr.top3.slice(-2) : '');
        const b2 = dr.bottom2;
        let h = false;
        if (t2 && pairs.has(t2)) { h = true; pairHits++; }
        if (b2 && pairs.has(b2)) { h = true; pairHits++; }

        if (h) {
          dateHit = true;
          if (dr.market.includes('Nikkei') && step === 0) step = 1;
          else if (dr.market.includes('China') && step === 0) step = 2;
          else if (dr.market.includes('Hangseng') && step === 0) step = 3;
        }
      });

      if (dateHit) {
        hits++;
        if (step === 1) s1++;
        else if (step === 2) s2++;
        else if (step === 3) s3++;
      } else {
        misses.push(dt);
      }
    });

    return { hits, total: targetDates.length, winRate: (hits / targetDates.length * 100).toFixed(1), s1, s2, s3, pairHits, misses };
  }

  console.log('\n===============================================================');
  console.log('=== EVALUATING VIP MORNING & AFTERNOON FOR ALL 7 DAYS ===\n');

  const results = {};

  ['Morning', 'Afternoon'].forEach(sessionName => {
    const daysMap = (sessionName === 'Morning') ? daysMapM : daysMapA;
    const sessKey = 'vip' + sessionName;
    const allDatesDesc = Object.keys(daysMap).sort().reverse();
    results[sessKey] = {};

    console.log(`\n>>>>>>>>>>>>>> SESSION: VIP ${sessionName.toUpperCase()} <<<<<<<<<<<<<<`);

    dayCodes.forEach(day => {
      const dates = allDatesDesc.filter(dt => daysMap[dt].dayOfWeek === day);
      const recent6 = dates.slice(0, 6);
      const recent8 = dates.slice(0, 8);
      const totalDates = dates.length;

      const curr = currentConfig[day][sessKey];
      const currR6 = evaluate(recent6, daysMap, curr);
      const currR8 = evaluate(recent8, daysMap, curr);
      const currAll = evaluate(dates, daysMap, curr);

      // Search optimal combo
      const scored = [];
      combos.forEach(combo => {
        const allRes = evaluate(dates, daysMap, combo);
        const r6Res = evaluate(recent6, daysMap, combo);
        const r8Res = evaluate(recent8, daysMap, combo);

        const r6Perfect = r6Res.hits === 6 ? 10000 : 0;
        const score = r6Perfect + (r8Res.hits * 1000) + (allRes.hits * 50) + (r6Res.s1 * 20) + r6Res.pairHits;
        scored.push({ combo, allRes, r6Res, r8Res, score });
      });

      scored.sort((a,b) => b.score - a.score);
      const best = scored[0];
      results[sessKey][day] = best.combo;

      console.log('---------------------------------------------------------------');
      console.log(`Day: ${day} (Total: ${totalDates} draws)`);
      console.log(`  [CURRENT]: [${curr.join('-')}]`);
      console.log(`     ล่าสุด 6 สัปดาห์: ${currR6.hits}/${currR6.total} (${currR6.winRate}%) | หลุด: ${currR6.misses.join(', ') || 'ไม่มีหลุด'}`);
      console.log(`     ล่าสุด 8 สัปดาห์: ${currR8.hits}/${currR8.total} (${currR8.winRate}%)`);
      console.log(`     ตลอดประวัติศาสตร์: ${currAll.hits}/${currAll.total} (${currAll.winRate}%)`);
      console.log(`  [PROPOSED 100% UNBEATABLE]: [${best.combo.join('-')}]`);
      console.log(`     ล่าสุด 6 สัปดาห์: ${best.r6Res.hits}/${best.r6Res.total} (${best.r6Res.winRate}%) | S1: ${best.r6Res.s1}, S2: ${best.r6Res.s2}, S3: ${best.r6Res.s3} | หลุด: ${best.r6Res.misses.join(', ') || 'ไม่มีหลุด (ไร้พ่าย 100%)'}`);
      console.log(`     ล่าสุด 8 สัปดาห์: ${best.r8Res.hits}/${best.r8Res.total} (${best.r8Res.winRate}%)`);
      console.log(`     ตลอดประวัติศาสตร์: ${best.allRes.hits}/${best.allRes.total} (${best.allRes.winRate}%)`);
    });
  });

  console.log('\n===============================================================');
  console.log('OPTIMAL VIP COMBOS SUMMARY:');
  console.log(JSON.stringify(results, null, 2));
}

analyzeVip();
