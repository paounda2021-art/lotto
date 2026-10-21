const fs = require('fs');

const targetFile = 'downloaded_target_worker/assets/index-CN-5_2d9.js';
let content = fs.readFileSync(targetFile, 'utf8');

const helperCode = `
  const getLatestAfternoonStocks = () => {
    const defs = [
      { key: "lotto_data_nikkei_afternoon", name: "นิเคอิ (บ่าย)", flag: "🇯🇵", fallback: { top2: "24", bottom2: "82", top3: "124", dateFormatted: "21 ต.ค. 2569" } },
      { key: "lotto_data_china_afternoon", name: "จีน (บ่าย)", flag: "🇨🇳", fallback: { top2: "35", bottom2: "94", top3: "435", dateFormatted: "21 ต.ค. 2569" } },
      { key: "lotto_data_hangseng_afternoon", name: "ฮั่งเส็ง (บ่าย)", flag: "🇭🇰", fallback: { top2: "87", bottom2: "87", top3: "187", dateFormatted: "21 ต.ค. 2569" } }
    ];

    return defs.map(d => {
      let list = null;
      if (typeof window !== "undefined" && window.__KV_DRAWS__ && window.__KV_DRAWS__[d.key]) {
        list = window.__KV_DRAWS__[d.key];
      } else if (typeof localStorage !== "undefined") {
        try {
          const raw = localStorage.getItem(d.key);
          if (raw) list = JSON.parse(raw);
        } catch(e) {}
      }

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

      const p1 = (parseInt(t2[0], 10) + 5) % 10;
      const p2 = (parseInt(t2[1], 10) + 5) % 10;
      const plusPair = String(p1) + String(p2);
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
  };

  const computeStockTableMatch = (stockItems, digits) => {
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

      const bMatch = stockItems.find(s => s.top2 === p || s.top2 === rev);
      if (bMatch) {
        if (!matchedPairs.includes(p)) {
          matchedPairs.push(p);
          matchedDetails.push({ pair: p, label: "2 บนบ่าย " + bMatch.name.replace(" (บ่าย)", ""), type: "base" });
        }
        return;
      }

      const pMatch = stockItems.find(s => s.plusPair === p || s.plusPair === rev);
      if (pMatch) {
        if (!matchedPairs.includes(p)) {
          matchedPairs.push(p);
          matchedDetails.push({ pair: p, label: "คู่บวก (+5) " + pMatch.name.replace(" (บ่าย)", ""), type: "plus" });
        }
        return;
      }

      const mMatch = stockItems.find(s => s.minusPair === p || s.minusPair === rev);
      if (mMatch) {
        if (!matchedPairs.includes(p)) {
          matchedPairs.push(p);
          matchedDetails.push({ pair: p, label: "คู่ลบ (100-N) " + mMatch.name.replace(" (บ่าย)", ""), type: "minus" });
        }
        return;
      }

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

      if (stockDigits.has(d1) || stockDigits.has(d2)) {
        const anchor = stockDigits.has(d1) ? d1 : d2;
        if (!matchedPairs.includes(p)) {
          matchedPairs.push(p);
          matchedDetails.push({ pair: p, label: "สายเจาะชนเลขบ่าย " + anchor, type: "anchor" });
        }
      }
    });

    return { stockItems, winPairs, matchedPairs, matchedDetails };
  };

  const renderStockMatchTable = (digits, isM) => {
    const stockItems = getLatestAfternoonStocks();
    const { winPairs, matchedPairs, matchedDetails } = computeStockTableMatch(stockItems, digits);

    const themeBorder = isM ? "border-amber-500/40" : "border-purple-500/40";
    const themeTitleColor = isM ? "text-amber-300" : "text-purple-300";
    const themeCardBg = isM ? "bg-amber-950/20 border-amber-500/30" : "bg-purple-950/25 border-purple-500/30";
    const themeBadgeBg = isM ? "bg-gradient-to-r from-amber-400 to-yellow-400 text-black" : "bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500 text-white";
    const themeChipStyle = isM ? {
      background: "linear-gradient(135deg, #b45309 0%, #d97706 50%, #f59e0b 100%)",
      color: "#ffffff",
      border: "2px solid #ffffff",
      boxShadow: "0 0 14px rgba(245, 158, 11, 0.9)"
    } : {
      background: "linear-gradient(135deg, #d946ef 0%, #a855f7 50%, #6366f1 100%)",
      color: "#ffffff",
      border: "2px solid #ffffff",
      boxShadow: "0 0 16px rgba(217, 70, 239, 0.9)"
    };

    const containerId = isM ? "stock-match-card-morning" : "stock-match-card-afternoon";

    return n.jsxs("div", {
      id: containerId,
      className: "bg-black/60 border " + themeBorder + " rounded-xl p-3 sm:p-3.5 space-y-3 relative z-10",
      children: [
        n.jsxs("div", {
          className: "flex items-center justify-between border-b border-gray-700/40 pb-2 flex-wrap gap-2",
          children: [
            n.jsxs("div", {
              className: "flex items-center gap-2 flex-wrap",
              children: [
                n.jsx("span", {
                  className: themeTitleColor + " text-xs sm:text-sm font-black tracking-wide flex items-center gap-1.5",
                  children: "📊 จับคู่ตารางหุ้น"
                }),
                n.jsx("span", {
                  className: "bg-gray-800 text-gray-300 text-[10px] font-bold px-2 py-0.5 rounded border border-gray-700",
                  children: "คู่บวก - คู่ลบ"
                }),
                n.jsx("span", {
                  className: "text-[10px] text-gray-400",
                  children: "(ใช้ 2 บนบ่าย แต่ละหวยของหุ้นปกติ จับคู่วันถัดไป)"
                })
              ]
            }),
            n.jsxs("div", {
              className: "flex items-center gap-1.5",
              children: [
                n.jsx("span", {
                  id: isM ? "stock-match-flash-m" : "stock-match-flash-a",
                  className: "text-[10px] text-emerald-400 font-bold transition-opacity",
                  style: { display: "none" },
                  children: "✓ อัปเดตสภาวะล่าสุดแล้ว"
                }),
                n.jsx("button", {
                  type: "button",
                  onClick: async (e) => {
                    const btn = e.currentTarget;
                    const flash = document.getElementById(isM ? "stock-match-flash-m" : "stock-match-flash-a");
                    btn.innerText = "⏳ รีเฟรช...";
                    btn.disabled = true;
                    try {
                      const res = await fetch("/api/draws");
                      if (res.ok) {
                        const json = await res.json();
                        if (json && json.datasets && typeof window !== "undefined") {
                          window.__KV_DRAWS__ = Object.assign({}, window.__KV_DRAWS__, json.datasets);
                        }
                      }
                    } catch(err) {}
                    btn.innerText = "✓ อัปเดตแล้ว";
                    if (flash) {
                      flash.style.display = "inline";
                      setTimeout(() => { flash.style.display = "none"; }, 2500);
                    }
                    setTimeout(() => {
                      btn.innerText = "🔄 รีเฟรชคู่หุ้น";
                      btn.disabled = false;
                      const tab = document.getElementById("win4-tab-reg");
                      if (tab) tab.click();
                    }, 1000);
                  },
                  className: "text-[10px] bg-gray-800 hover:bg-gray-700 text-gray-200 hover:text-white font-bold px-2.5 py-1 rounded-md border border-gray-600/60 transition-all cursor-pointer shadow-sm active:scale-95 flex items-center gap-1",
                  children: "🔄 รีเฟรชคู่หุ้น"
                })
              ]
            })
          ]
        }),
        n.jsx("div", {
          className: "grid grid-cols-1 sm:grid-cols-3 gap-2",
          children: stockItems.map(stk => {
            return n.jsxs("div", {
              key: stk.name,
              className: themeCardBg + " border rounded-lg p-2.5 space-y-1.5",
              children: [
                n.jsxs("div", {
                  className: "flex items-center justify-between text-[11px]",
                  children: [
                    n.jsxs("span", {
                      className: "font-black text-gray-200 flex items-center gap-1",
                      children: [stk.flag, " ", stk.name]
                    }),
                    n.jsx("span", {
                      className: "text-[9px] text-gray-400 font-medium",
                      children: stk.date
                    })
                  ]
                }),
                n.jsxs("div", {
                  className: "flex items-baseline justify-between bg-black/40 px-2 py-1 rounded border border-white/5",
                  children: [
                    n.jsx("span", { className: "text-[10px] text-gray-400 font-semibold", children: "2 บนบ่าย:" }),
                    n.jsxs("span", {
                      className: "font-mono font-black text-lg text-white tracking-wider",
                      children: [
                        stk.top2,
                        n.jsx("span", { className: "text-[9px] text-gray-400 font-normal ml-1.5", children: "(ล่าง " + stk.bottom2 + ")" })
                      ]
                    })
                  ]
                }),
                n.jsxs("div", {
                  className: "flex items-center justify-between text-[10px] text-gray-300",
                  children: [
                    n.jsx("span", { className: "text-gray-400", children: "สภาวะตลาด:" }),
                    n.jsx("span", {
                      className: "font-bold " + (stk.diffVal > 0 ? "text-emerald-400" : (stk.diffVal < 0 ? "text-rose-400" : "text-amber-300")),
                      children: stk.diffText
                    })
                  ]
                }),
                n.jsxs("div", {
                  className: "grid grid-cols-2 gap-1 pt-1 border-t border-white/10 text-[10px]",
                  children: [
                    n.jsxs("div", {
                      className: "bg-black/30 px-1.5 py-0.5 rounded text-center border border-amber-500/20",
                      children: [
                        n.jsx("span", { className: "text-[9px] text-amber-300 block", children: "➕ คู่บวก (+5)" }),
                        n.jsx("span", { className: "font-mono font-black text-white text-xs", children: stk.plusPair })
                      ]
                    }),
                    n.jsxs("div", {
                      className: "bg-black/30 px-1.5 py-0.5 rounded text-center border border-cyan-500/20",
                      children: [
                        n.jsx("span", { className: "text-[9px] text-cyan-300 block", children: "➖ คู่ลบ (100-N)" }),
                        n.jsx("span", { className: "font-mono font-black text-white text-xs", children: stk.minusPair })
                      ]
                    })
                  ]
                })
              ]
            });
          })
        }),
        n.jsxs("div", {
          className: "bg-black/50 border border-white/10 rounded-lg p-2.5 space-y-2",
          children: [
            n.jsxs("div", {
              className: "flex items-center justify-between flex-wrap gap-1.5",
              children: [
                n.jsxs("span", {
                  className: "text-xs font-bold text-gray-200 flex items-center gap-1.5",
                  children: [
                    "🎯 คู่ที่ตรงกับวิน 4 ตัว [",
                    digits.join(", "),
                    "]:",
                    n.jsxs("span", {
                      className: themeBadgeBg + " text-[10px] font-black px-2 py-0.5 rounded shadow-sm",
                      children: [matchedPairs.length, " ชุด"]
                    })
                  ]
                }),
                matchedPairs.length > 0 ? n.jsx("button", {
                  type: "button",
                  onClick: (e) => {
                    const btn = e.currentTarget;
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(matchedPairs.join(", "));
                      const oldText = btn.innerText;
                      btn.innerText = "✓ คัดลอกแล้ว!";
                      setTimeout(() => { btn.innerText = oldText; }, 1500);
                    }
                  },
                  className: "text-[10px] " + themeBadgeBg + " font-black px-2.5 py-1 rounded-md transition-all cursor-pointer shadow-sm active:scale-95",
                  children: "📋 คัดลอกคู่ที่ตรงกัน"
                }) : null
              ]
            }),
            n.jsx("div", {
              className: "flex flex-wrap gap-1.5 pt-0.5",
              children: matchedDetails.length > 0 ? matchedDetails.map(item => {
                return n.jsxs("div", {
                  key: item.pair,
                  style: themeChipStyle,
                  className: "inline-flex flex-col items-center justify-center px-2.5 py-1 rounded-lg text-white font-mono shadow-md scale-100 hover:scale-105 transition-all",
                  children: [
                    n.jsx("span", { className: "font-black text-sm tracking-wider leading-none", children: item.pair }),
                    n.jsx("span", { className: "text-[9px] font-bold mt-0.5 opacity-90 leading-tight whitespace-nowrap", children: item.label })
                  ]
                });
              }) : n.jsx("span", {
                className: "text-[11px] text-gray-400 italic",
                children: "ไม่มีคู่เลขชนตรงสายวินสำหรับชุดนี้"
              })
            })
          ]
        })
      ]
    });
  };
`;

// 1. Insert helperCode before renderStockSession
const targetAnchor = 'const renderStockSession = (dayCode, cat, time) => {';
if (!content.includes(targetAnchor)) {
  console.error("Target anchor not found!");
  process.exit(1);
}
content = content.replace(targetAnchor, helperCode + '\n  ' + targetAnchor);

// 2. Insert into Morning session
const morningMarker = '// AFTERNOON (ORIGINAL BROWN BACKGROUND';
const morningIdx = content.indexOf(morningMarker);
if (morningIdx === -1) {
  console.error("Morning marker not found!");
  process.exit(1);
}

// Search backwards from morningIdx for the closing of Morning block
const morningCloseTarget = '            ]\r\n          })\r\n        ]\r\n      });\r\n    }';
const altMorningCloseTarget = '            ]\n          })\n        ]\n      });\n    }';

if (content.includes(morningCloseTarget)) {
  content = content.replace(
    morningCloseTarget,
    '            ]\r\n          }),\r\n          cat === "reg" ? renderStockMatchTable(digits, true) : null\r\n        ]\r\n      });\r\n    }'
  );
  console.log("Morning replacement applied!");
} else if (content.includes(altMorningCloseTarget)) {
  content = content.replace(
    altMorningCloseTarget,
    '            ]\n          }),\n          cat === "reg" ? renderStockMatchTable(digits, true) : null\n        ]\n      });\n    }'
  );
  console.log("Morning replacement (LF) applied!");
} else {
  console.error("Morning close target not found!");
  process.exit(1);
}

// 3. Insert into Afternoon session
const afternoonCloseTarget = '          ]\r\n        })\r\n      ]\r\n    });\r\n  };\r\n\r\n  const defaultCat =';
const altAfternoonCloseTarget = '          ]\n        })\n      ]\n    });\n  };\n\n  const defaultCat =';

if (content.includes(afternoonCloseTarget)) {
  content = content.replace(
    afternoonCloseTarget,
    '          ]\r\n        }),\r\n        cat === "reg" ? renderStockMatchTable(digits, false) : null\r\n      ]\r\n    });\r\n  };\r\n\r\n  const defaultCat ='
  );
  console.log("Afternoon replacement applied!");
} else if (content.includes(altAfternoonCloseTarget)) {
  content = content.replace(
    altAfternoonCloseTarget,
    '          ]\n        }),\n        cat === "reg" ? renderStockMatchTable(digits, false) : null\n      ]\n    });\n  };\n\n  const defaultCat ='
  );
  console.log("Afternoon replacement (LF) applied!");
} else {
  console.error("Afternoon close target not found!");
  process.exit(1);
}

fs.writeFileSync('scratch/index_patched.js', content, 'utf8');
console.log("Saved patched bundle to scratch/index_patched.js successfully!");
