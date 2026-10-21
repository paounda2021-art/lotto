const fs = require('fs');

// Test data simulating live KV draws
const mockDatasets = {
  lotto_data_nikkei_afternoon: [
    { top3: "124", top2: "24", bottom2: "82", date: "2026-10-21", dateFormatted: "21 ต.ค. 2569" }
  ],
  lotto_data_china_afternoon: [
    { top3: "435", top2: "35", bottom2: "94", date: "2026-10-21", dateFormatted: "21 ต.ค. 2569" }
  ],
  lotto_data_hangseng_afternoon: [
    { top3: "187", top2: "87", bottom2: "87", date: "2026-10-21", dateFormatted: "21 ต.ค. 2569" }
  ]
};

function getLatestAfternoonStocks(datasets) {
  const defs = [
    { key: "lotto_data_nikkei_afternoon", name: "นิเคอิ (บ่าย)", flag: "🇯🇵", fallback: { top2: "24", bottom2: "82", top3: "124", dateFormatted: "21 ต.ค. 2569" } },
    { key: "lotto_data_china_afternoon", name: "จีน (บ่าย)", flag: "🇨🇳", fallback: { top2: "35", bottom2: "94", top3: "435", dateFormatted: "21 ต.ค. 2569" } },
    { key: "lotto_data_hangseng_afternoon", name: "ฮั่งเส็ง (บ่าย)", flag: "🇭🇰", fallback: { top2: "87", bottom2: "87", top3: "187", dateFormatted: "21 ต.ค. 2569" } }
  ];

  return defs.map(d => {
    const list = datasets ? datasets[d.key] : null;
    let latest = null;
    if (Array.isArray(list)) {
      latest = list.find(x => x && x.top2 && /^[0-9]{2}$/.test(String(x.top2).trim()));
    }
    if (!latest) latest = d.fallback;
    const t2 = String(latest.top2).trim();
    const b2 = latest.bottom2 ? String(latest.bottom2).trim() : "--";
    const t3 = latest.top3 ? String(latest.top3).trim() : "";
    const date = latest.dateFormatted || latest.date || "21 ต.ค. 2569";

    let diffText = "";
    let isMarketPlus = false;
    let diffVal = 0;
    if (/^[0-9]{2}$/.test(t2) && /^[0-9]{2}$/.test(b2)) {
      diffVal = parseInt(t2, 10) - parseInt(b2, 10);
      if (diffVal > 0) {
        diffText = "+" + diffVal + " (📈 ตลาดบวก)";
        isMarketPlus = true;
      } else if (diffVal < 0) {
        diffText = diffVal + " (📉 ตลาดลบ)";
        isMarketPlus = false;
      } else {
        diffText = "00 (⚖️ ตลาดเสมอ)";
        isMarketPlus = true;
      }
    }

    // คู่บวก (+5 mitr)
    const p1 = (parseInt(t2[0], 10) + 5) % 10;
    const p2 = (parseInt(t2[1], 10) + 5) % 10;
    const plusPair = String(p1) + String(p2);

    // คู่ลบ (100 - N)
    const minusPair = String((100 - parseInt(t2, 10)) % 100).padStart(2, "0");

    return {
      name: d.name,
      flag: d.flag,
      top2: t2,
      bottom2: b2,
      top3: t3,
      date,
      diffText,
      diffVal,
      isMarketPlus,
      plusPair,
      minusPair
    };
  });
}

function computeStockTableMatch(stockItems, digits) {
  const winDigits = (digits || []).map(String);
  const winPairs = [];
  for (let i = 0; i < winDigits.length; i++) {
    for (let j = 0; j < winDigits.length; j++) {
      if (i !== j) {
        const p = winDigits[i] + winDigits[j];
        const rev = winDigits[j] + winDigits[i];
        if (!winPairs.includes(p) && !winPairs.includes(rev)) winPairs.push(p);
      }
    }
  }

  const stockDigits = new Set();
  stockItems.forEach(s => {
    stockDigits.add(s.top2[0]);
    stockDigits.add(s.top2[1]);
  });

  const matchedPairs = [];
  const matchedDetails = [];

  winPairs.forEach(p => {
    const d1 = p[0], d2 = p[1];
    const rev = d2 + d1;

    // Direct top 2 match
    const bMatch = stockItems.find(s => s.top2 === p || s.top2 === rev);
    if (bMatch) {
      if (!matchedPairs.includes(p)) {
        matchedPairs.push(p);
        matchedDetails.push({ pair: p, label: "2 บนบ่าย " + bMatch.name.replace(" (บ่าย)", ""), type: "base" });
      }
      return;
    }

    // Plus pair match
    const pMatch = stockItems.find(s => s.plusPair === p || s.plusPair === rev);
    if (pMatch) {
      if (!matchedPairs.includes(p)) {
        matchedPairs.push(p);
        matchedDetails.push({ pair: p, label: "คู่บวก (+5) " + pMatch.name.replace(" (บ่าย)", ""), type: "plus" });
      }
      return;
    }

    // Minus pair match
    const mMatch = stockItems.find(s => s.minusPair === p || s.minusPair === rev);
    if (mMatch) {
      if (!matchedPairs.includes(p)) {
        matchedPairs.push(p);
        matchedDetails.push({ pair: p, label: "คู่ลบ (100-N) " + mMatch.name.replace(" (บ่าย)", ""), type: "minus" });
      }
      return;
    }

    // Cross stock match (e.g. 2 from Nikkei, 5 from China -> 25)
    let crossFound = null;
    for (let i = 0; i < stockItems.length; i++) {
      for (let j = i + 1; j < stockItems.length; j++) {
        const s1 = stockItems[i];
        const s2 = stockItems[j];
        const s1d = [s1.top2[0], s1.top2[1]];
        const s2d = [s2.top2[0], s2.top2[1]];
        if ((s1d.includes(d1) && s2d.includes(d2)) || (s1d.includes(d2) && s2d.includes(d1))) {
          crossFound = s1.name.replace(" (บ่าย)", "") + "+" + s2.name.replace(" (บ่าย)", "");
          break;
        }
      }
      if (crossFound) break;
    }

    if (crossFound) {
      if (!matchedPairs.includes(p)) {
        matchedPairs.push(p);
        matchedDetails.push({ pair: p, label: "คู่เชื่อม " + crossFound, type: "cross" });
      }
      return;
    }

    // Anchor match
    if (stockDigits.has(d1) || stockDigits.has(d2)) {
      const anchor = stockDigits.has(d1) ? d1 : d2;
      if (!matchedPairs.includes(p)) {
        matchedPairs.push(p);
        matchedDetails.push({ pair: p, label: "สายเจาะชนเลขบ่าย " + anchor, type: "anchor" });
      }
    }
  });

  return {
    stockItems,
    winPairs,
    matchedPairs,
    matchedDetails
  };
}

console.log("=== THURSDAY MORNING (WIN 4: 0, 1, 4, 9) ===");
const stocks = getLatestAfternoonStocks(mockDatasets);
const mRes = computeStockTableMatch(stocks, [0, 1, 4, 9]);
console.log("Stocks:", mRes.stockItems);
console.log("Win Pairs (6 pairs):", mRes.winPairs);
console.log("Matched Pairs:", mRes.matchedPairs);
console.log("Matched Details:", mRes.matchedDetails);

console.log("\n=== THURSDAY AFTERNOON (WIN 4: 2, 5, 7, 9) ===");
const aRes = computeStockTableMatch(stocks, [2, 5, 7, 9]);
console.log("Win Pairs (6 pairs):", aRes.winPairs);
console.log("Matched Pairs:", aRes.matchedPairs);
console.log("Matched Details:", aRes.matchedDetails);
