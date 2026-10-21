const fs = require('fs');

const targetFile = 'downloaded_target_worker/assets/index-CN-5_2d9.js';
let content = fs.readFileSync(targetFile, 'utf8');

const startIdx = content.indexOf('const getLatestAfternoonStocks = () => {');
const endIdx = content.indexOf('const renderStockSession = (dayCode, cat, time) => {');

if (startIdx === -1 || endIdx === -1) {
  console.error("Helper boundaries not found!");
  process.exit(1);
}

const newHelperCode = `const getLatestAfternoonStocks = () => {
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
      const K = parseInt(t2, 10);

      let diffText = "";
      let isMarketPlus = false;
      let diffVal = 0;
      if (/^[0-9]{2}$/.test(t2) && /^[0-9]{2}$/.test(b2)) {
        diffVal = parseInt(t2, 10) - parseInt(b2, 10);
        if (diffVal > 0) {
          diffText = "+" + diffVal + " (📈 หุ้น+)";
          isMarketPlus = true;
        } else if (diffVal < 0) {
          diffText = diffVal + " (📉 หุ้น-)";
          isMarketPlus = false;
        } else {
          diffText = "00 (⚖️ เสมอ)";
          isMarketPlus = true;
        }
      }

      const sampleTop = t2;
      const samplePlusBottom = String((parseInt(sampleTop, 10) - K + 100) % 100).padStart(2, "0");
      const sampleMinusBottom = String((parseInt(sampleTop, 10) + K) % 100).padStart(2, "0");

      return {
        name: d.name,
        flag: d.flag,
        K,
        top2: t2,
        bottom2: b2,
        top3: t3,
        date,
        diffText,
        diffVal,
        isMarketPlus,
        samplePlus: sampleTop + "-" + samplePlusBottom,
        sampleMinus: sampleTop + "-" + sampleMinusBottom
      };
    });
  };

  const computeStockTableMatch = (stockItems, digits) => {
    const winDigits = (digits || []).map(String);
    const dSet = new Set(winDigits);

    const winPairs = [];
    for (let i = 0; i < winDigits.length; i++) {
      for (let j = 0; j < winDigits.length; j++) {
        if (i !== j) {
          winPairs.push(winDigits[i] + winDigits[j]);
        }
      }
    }

    const matchedPairs = [];
    const matchedDetails = [];
    const allReversedPairs = new Set();

    stockItems.forEach(stk => {
      const K = stk.K;

      winPairs.forEach(top => {
        const tVal = parseInt(top, 10);
        const bPlus = String((tVal - K + 100) % 100).padStart(2, "0");
        const bMinus = String((tVal + K) % 100).padStart(2, "0");

        const bPlusInWin = dSet.has(bPlus[0]) && dSet.has(bPlus[1]);
        const bMinusInWin = dSet.has(bMinus[0]) && dSet.has(bMinus[1]);

        if (bPlusInWin) {
          const pairKey = top + "-" + bPlus;
          const tRev = top[1] + top[0];
          const bRev = bPlus[1] + bPlus[0];
          const revPair = tRev + "-" + bRev;

          allReversedPairs.add(pairKey);
          allReversedPairs.add(revPair);
          allReversedPairs.add(tRev + "-" + bPlus);
          allReversedPairs.add(top + "-" + bRev);

          if (!matchedPairs.includes(pairKey)) {
            matchedPairs.push(pairKey);
            matchedDetails.push({
              pair: pairKey,
              top,
              bottom: bPlus,
              tRev,
              bRev,
              type: "plus",
              stock: stk.name.replace(" (บ่าย)", ""),
              label: stk.name.replace(" (บ่าย)", "") + " คู่บวก" + K + " (หุ้น+)"
            });
          }
        }

        if (bMinusInWin) {
          const pairKey = top + "-" + bMinus;
          const tRev = top[1] + top[0];
          const bRev = bMinus[1] + bMinus[0];
          const revPair = tRev + "-" + bRev;

          allReversedPairs.add(pairKey);
          allReversedPairs.add(revPair);
          allReversedPairs.add(tRev + "-" + bMinus);
          allReversedPairs.add(top + "-" + bRev);

          if (!matchedPairs.includes(pairKey)) {
            matchedPairs.push(pairKey);
            matchedDetails.push({
              pair: pairKey,
              top,
              bottom: bMinus,
              tRev,
              bRev,
              type: "minus",
              stock: stk.name.replace(" (บ่าย)", ""),
              label: stk.name.replace(" (บ่าย)", "") + " คู่ลบ" + K + " (หุ้น-)"
            });
          }
        }
      });
    });

    return {
      stockItems,
      winPairs,
      matchedPairs,
      matchedDetails,
      reversedList: Array.from(allReversedPairs)
    };
  };

  const renderStockMatchTable = (digits, isM) => {
    const stockItems = getLatestAfternoonStocks();
    const { winPairs, matchedPairs, matchedDetails, reversedList } = computeStockTableMatch(stockItems, digits);

    const themeBorder = isM ? "border-amber-500/40" : "border-purple-500/40";
    const themeTitleColor = isM ? "text-amber-300" : "text-purple-300";
    const themeCardBg = isM ? "bg-amber-950/20 border-amber-500/30" : "bg-purple-950/25 border-purple-500/30";
    const themeBadgeBg = isM ? "bg-gradient-to-r from-amber-400 to-yellow-400 text-black" : "bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500 text-white";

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
                  className: "bg-emerald-950/80 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-600/50",
                  children: "สูตรตารางฟันธง คู่บวก-คู่ลบ"
                }),
                n.jsx("span", {
                  className: "text-[10px] text-gray-400",
                  children: "(อิงฐาน 2 บนบ่าย แต่ละหวยของหุ้นปกติ จับคู่วันถัดไป)"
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
                    n.jsx("span", { className: "text-[10px] text-gray-400 font-semibold", children: "2 บนบ่าย (ฐาน K):" }),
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
                      className: "bg-black/30 px-1.5 py-0.5 rounded text-center border border-emerald-500/30",
                      children: [
                        n.jsx("span", { className: "text-[9px] text-emerald-300 block font-bold", children: "➕ ตารางคู่บวก" + stk.K }),
                        n.jsx("span", { className: "font-mono font-bold text-white text-[11px]", children: "ผลต่าง -K" })
                      ]
                    }),
                    n.jsxs("div", {
                      className: "bg-black/30 px-1.5 py-0.5 rounded text-center border border-cyan-500/30",
                      children: [
                        n.jsx("span", { className: "text-[9px] text-cyan-300 block font-bold", children: "➖ ตารางคู่ลบ" + stk.K }),
                        n.jsx("span", { className: "font-mono font-bold text-white text-[11px]", children: "ผลต่าง +K" })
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
                n.jsxs("div", {
                  className: "text-xs font-bold text-gray-200 flex items-center gap-1.5 flex-wrap",
                  children: [
                    n.jsx("span", { children: "🎯 คู่ตรงตารางฟันธง กับวิน 4 ตัว [" + digits.join(", ") + "]:" }),
                    n.jsxs("span", {
                      className: themeBadgeBg + " text-[10px] font-black px-2 py-0.5 rounded shadow-sm",
                      children: [matchedDetails.length, " คู่ตรงเป้า"]
                    }),
                    n.jsx("span", {
                      className: "text-[10px] text-emerald-400 font-normal",
                      children: "(พร้อมตัวกลับไป-กลับ)"
                    })
                  ]
                }),
                matchedDetails.length > 0 ? n.jsxs("div", {
                  className: "flex items-center gap-1.5",
                  children: [
                    n.jsx("button", {
                      type: "button",
                      onClick: (e) => {
                        const btn = e.currentTarget;
                        if (navigator.clipboard) {
                          navigator.clipboard.writeText(matchedDetails.map(d => d.pair).join(", "));
                          const oldText = btn.innerText;
                          btn.innerText = "✓ คัดลอกแล้ว!";
                          setTimeout(() => { btn.innerText = oldText; }, 1500);
                        }
                      },
                      className: "text-[10px] " + themeBadgeBg + " font-black px-2.5 py-1 rounded-md transition-all cursor-pointer shadow-sm active:scale-95",
                      children: "📋 คัดลอกคู่ตรง"
                    }),
                    n.jsx("button", {
                      type: "button",
                      onClick: (e) => {
                        const btn = e.currentTarget;
                        if (navigator.clipboard) {
                          navigator.clipboard.writeText(reversedList.join(", "));
                          const oldText = btn.innerText;
                          btn.innerText = "✓ คัดลอกแล้ว!";
                          setTimeout(() => { btn.innerText = oldText; }, 1500);
                        }
                      },
                      className: "text-[10px] bg-indigo-600 hover:bg-indigo-500 text-white font-black px-2.5 py-1 rounded-md border border-indigo-400/40 transition-all cursor-pointer shadow-sm active:scale-95",
                      children: "🔄 คัดลอกรวมตัวกลับ (" + reversedList.length + ")"
                    })
                  ]
                }) : null
              ]
            }),
            n.jsx("div", {
              className: "flex flex-wrap gap-1.5 pt-0.5",
              children: matchedDetails.length > 0 ? matchedDetails.map(item => {
                const isPlus = (item.type === "plus");
                const chipBg = isPlus
                  ? "linear-gradient(135deg, #065f46 0%, #047857 50%, #10b981 100%)"
                  : "linear-gradient(135deg, #1e3a8a 0%, #2563eb 50%, #3b82f6 100%)";
                const borderGlow = isPlus ? "0 0 10px rgba(16, 185, 129, 0.7)" : "0 0 10px rgba(59, 130, 246, 0.7)";

                return n.jsxs("div", {
                  key: item.pair + item.label,
                  style: {
                    background: chipBg,
                    border: "1.5px solid #ffffff",
                    boxShadow: borderGlow
                  },
                  className: "inline-flex flex-col items-center justify-center px-2.5 py-1.5 rounded-lg text-white font-mono shadow-md scale-100 hover:scale-105 transition-all",
                  children: [
                    n.jsxs("div", {
                      className: "flex items-center gap-1 font-black text-sm tracking-wider leading-none",
                      children: [
                        n.jsx("span", { children: item.top }),
                        n.jsx("span", { className: "text-amber-200 text-xs font-bold", children: "-" }),
                        n.jsx("span", { children: item.bottom })
                      ]
                    }),
                    n.jsxs("span", {
                      className: "text-[9px] font-semibold text-yellow-200/90 leading-tight mt-0.5",
                      children: ["(กลับ: ", item.tRev, "-", item.bRev, ")"]
                    }),
                    n.jsx("span", {
                      className: "text-[9px] font-bold mt-0.5 opacity-95 leading-tight whitespace-nowrap " + (isPlus ? "text-emerald-100" : "text-cyan-100"),
                      children: item.label
                    })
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

content = content.slice(0, startIdx) + newHelperCode + '\n  ' + content.slice(endIdx);
fs.writeFileSync(targetFile, content, 'utf8');
console.log('Successfully updated with reversal display and dual copy buttons!');
