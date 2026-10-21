const fs = require('fs');

async function testDrill6() {
  const res = await fetch('https://lotto289.paounda2021.workers.dev/api/draws');
  const json = await res.json();
  const ds = json.datasets;

  const sessions = {
    regMorning: ['lotto_data_nikkei_morning', 'lotto_data_china_morning', 'lotto_data_hangseng_morning'],
    regAfternoon: ['lotto_data_nikkei_afternoon', 'lotto_data_china_afternoon', 'lotto_data_hangseng_afternoon'],
    vipMorning: ['lotto_data_nikkei_vip_morning', 'lotto_data_china_vip_morning', 'lotto_data_hangseng_vip_morning'],
    vipAfternoon: ['lotto_data_nikkei_vip_afternoon', 'lotto_data_china_vip_afternoon', 'lotto_data_hangseng_vip_afternoon']
  };

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // Current WIN4_MAP
  const WIN4_MAP = {
    Mon: { regMorning: [0, 1, 4, 8], regAfternoon: [0, 2, 5, 7], vipMorning: [0, 1, 2, 8], vipAfternoon: [1, 3, 4, 6] },
    Tue: { regMorning: [2, 3, 5, 7], regAfternoon: [2, 5, 8, 9], vipMorning: [3, 4, 6, 7], vipAfternoon: [5, 6, 7, 9] },
    Wed: { regMorning: [0, 1, 3, 4], regAfternoon: [0, 1, 7, 8], vipMorning: [0, 1, 3, 6], vipAfternoon: [2, 3, 4, 7] },
    Thu: { regMorning: [0, 1, 4, 9], regAfternoon: [2, 5, 7, 9], vipMorning: [4, 5, 6, 8], vipAfternoon: [1, 2, 7, 8] },
    Fri: { regMorning: [1, 6, 8, 9], regAfternoon: [1, 2, 4, 9], vipMorning: [1, 2, 5, 8], vipAfternoon: [0, 3, 6, 7] },
    Sat: { regMorning: null, regAfternoon: null, vipMorning: [0, 1, 2, 6], vipAfternoon: [0, 1, 3, 7] },
    Sun: { regMorning: null, regAfternoon: null, vipMorning: [1, 2, 7, 9], vipAfternoon: [0, 1, 3, 9] }
  };

  for (const [sessKey, lottoKeys] of Object.entries(sessions)) {
    console.log(`\n======================================================`);
    console.log(`SESSION: ${sessKey}`);
    console.log(`======================================================`);

    const datasets = lottoKeys.map(k => ds[k] || []);
    const dateMap = new Map();
    datasets.forEach((arr, stepIdx) => {
      arr.forEach(dr => {
        if (!dr || !dr.date || dr.top3 === 'กผล' || dr.top3 === 'งดออกผล' || dr.top3?.includes('งด')) return;
        if (!dateMap.has(dr.date)) {
          dateMap.set(dr.date, { date: dr.date, dayOfWeek: dr.dayOfWeek, draws: [] });
        }
        dateMap.get(dr.date).draws.push({ ...dr, stepIdx });
      });
    });

    const allDates = Array.from(dateMap.values()).sort((a,b) => a.date.localeCompare(b.date));

    for (const day of days) {
      const dayDates = allDates.filter(d => d.dayOfWeek === day).slice(-8);
      if (dayDates.length === 0) continue;

      const digits = WIN4_MAP[day] && WIN4_MAP[day][sessKey];
      if (!digits) continue;

      // 6 pairs from the 4 digits
      const sixPairs = [];
      for (let i = 0; i < digits.length; i++) {
        for (let j = i + 1; j < digits.length; j++) {
          sixPairs.push(`${digits[i]}${digits[j]}`);
        }
      }

      // Check hit rate with reverse:
      let hitWithRev = 0;
      let hitDirect = 0;
      let hitStep1 = 0;

      // Track occurrences of each pair
      const pairFreq = {};

      dayDates.forEach(({ date, draws }) => {
        let hasRev = false;
        let hasDir = false;
        let s1 = false;
        draws.forEach(dr => {
          const t2 = dr.top2 || (dr.top3?.length >= 2 ? dr.top3.slice(-2) : '');
          const b2 = dr.bottom2;
          [t2, b2].filter(Boolean).forEach(p => {
            pairFreq[p] = (pairFreq[p] || 0) + 1;
            const rev = p.split('').reverse().join('');
            if (sixPairs.includes(p)) {
              hasDir = true;
              if (dr.stepIdx === 0) s1 = true;
            }
            if (sixPairs.includes(p) || sixPairs.includes(rev)) {
              hasRev = true;
              if (dr.stepIdx === 0) s1 = true;
            }
          });
        });
        if (hasRev) hitWithRev++;
        if (hasDir) hitDirect++;
        if (s1) hitStep1++;
      });

      console.log(`[${day}] (${dayDates.length} weeks) Digits: [${digits.join(',')}]`);
      console.log(`  -> 6 คู่เจาะ: ${sixPairs.join(' - ')}`);
      console.log(`  -> ถ้าเล่นแบบ กลับตัว (12 ประตู): ${hitWithRev}/${dayDates.length} (${((hitWithRev/dayDates.length)*100).toFixed(0)}%) | S1: ${hitStep1}`);
      console.log(`  -> ถ้าเล่นแบบ ตรงๆ ไม่กลับ (6 ชุด): ${hitDirect}/${dayDates.length} (${((hitDirect/dayDates.length)*100).toFixed(0)}%)`);

      // Let's also find the best orientation of 6 pairs (e.g. choose between ab and ba based on actual frequency)
      const oriented6 = sixPairs.map(p => {
        const rev = p.split('').reverse().join('');
        const c1 = pairFreq[p] || 0;
        const c2 = pairFreq[rev] || 0;
        return c2 > c1 ? rev : p;
      });

      let hitOriented = 0;
      dayDates.forEach(({ date, draws }) => {
        let has = false;
        draws.forEach(dr => {
          const t2 = dr.top2 || (dr.top3?.length >= 2 ? dr.top3.slice(-2) : '');
          const b2 = dr.bottom2;
          [t2, b2].filter(Boolean).forEach(p => {
            if (oriented6.includes(p)) has = true;
          });
        });
        if (has) hitOriented++;
      });
      console.log(`  -> 6 ชุดปรับทิศทางตามสถิติ: ${oriented6.join(' - ')} -> เข้าตรง: ${hitOriented}/${dayDates.length} (${((hitOriented/dayDates.length)*100).toFixed(0)}%)`);
    }
  }
}

testDrill6();
