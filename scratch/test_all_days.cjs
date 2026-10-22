const fs = require('fs');

async function testAllDays() {
  const res = await fetch('https://lotto289.paounda2021.workers.dev/api/draws');
  const json = await res.json();
  const ds = json.datasets;

  const spc = ds['lotto_data_hanoi_special'] || [];
  const reg = ds['lotto_data_hanoi'] || [];
  const vip = ds['lotto_data_hanoi_vip'] || [];

  const fullHanoiD = [...spc, ...reg, ...vip];
  const sortedDates = Array.from(new Set(fullHanoiD.map(d => d.date).filter(Boolean))).sort();

  function calcPurpleDigits(prizes) {
    if (!prizes || prizes.length === 0) return [0, 1, 2, 3];
    const freq = {};
    prizes.forEach(p => p.split('').forEach(ch => { freq[ch] = (freq[ch] || 0) + 1; }));
    let sumP = 0;
    prizes.forEach(p => { sumP += parseInt(p, 10) || 0; });
    const sumDigit = sumP % 10;
    const shadowDigit = (sumDigit + 5) % 10;
    const sortedFreq = Object.keys(freq).map(Number).sort((x, y) => freq[y] - freq[x]);

    const chosen = [];
    const seen = new Set();
    [sortedFreq[0], sortedFreq[1], sumDigit, shadowDigit].forEach(d => {
      if (d !== undefined && !isNaN(d) && !seen.has(d)) {
        seen.add(d); chosen.push(d);
      }
    });
    [sortedFreq[2], sortedFreq[3], 0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(c => {
      if (chosen.length < 4 && c !== undefined && !isNaN(c) && !seen.has(c)) {
        seen.add(c); chosen.push(c);
      }
    });
    return chosen.slice(0, 4).sort((x, y) => x - y);
  }

  function getPairs(digits) {
    const pairs = new Set();
    for (let i = 0; i < digits.length; i++) {
      for (let j = 0; j < digits.length; j++) {
        if (i !== j) pairs.add(String(digits[i]) + String(digits[j]));
      }
    }
    return pairs;
  }

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  for (const dayCode of days) {
    // Find latest date in sortedDates matching this dayCode
    // In fullHanoiD, find date with dayOfWeek === dayCode
    const datesForDay = sortedDates.filter(dt => {
      const match = fullHanoiD.find(d => d.date === dt);
      return match && match.dayOfWeek === dayCode;
    });
    const targetDt = datesForDay[datesForDay.length - 1];
    const tIdx = sortedDates.indexOf(targetDt);
    const prevDt = tIdx > 0 ? sortedDates[tIdx - 1] : null;

    const prevPrizes = [];
    if (prevDt) {
      fullHanoiD.filter(d => d.date === prevDt).forEach(s => {
        if (s.top2) prevPrizes.push(s.top2);
        if (s.bottom2) prevPrizes.push(s.bottom2);
      });
    }

    const digits = calcPurpleDigits(prevPrizes);
    const pairs = getPairs(digits);

    const targetDraws = fullHanoiD.filter(d => d.date === targetDt);
    const hitPrizes = [];
    targetDraws.forEach(s => {
      if (pairs.has(s.top2)) hitPrizes.push(s.session + ' top:' + s.top2);
      if (pairs.has(s.bottom2)) hitPrizes.push(s.session + ' bot:' + s.bottom2);
    });

    console.log(`Day: ${dayCode} | Target Date: ${targetDt} | Prev Date: ${prevDt}`);
    console.log(`  Prev Prizes: [${prevPrizes.join(', ')}]`);
    console.log(`  Digits: [${digits.join(', ')}] | Hit: ${hitPrizes.length > 0 ? 'YES (' + hitPrizes.join(', ') + ')' : 'NO (or pending)'}`);
  }
}

testAllDays();
