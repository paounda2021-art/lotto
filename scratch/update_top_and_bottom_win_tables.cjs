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
      { key: "lotto_data_nikkei_afternoon", name: "นิเคอิ (บ่าย)", flag: "🇯🇵", fallback: { top2: "24", bottom2: "82", top3: "124", dateFormatted: "21 ต.ค. 2569" }, color: "amber" },
      { key: "lotto_data_china_afternoon", name: "จีน (บ่าย)", flag: "🇨🇳", fallback: { top2: "35", bottom2: "94", top3: "435", dateFormatted: "21 ต.ค. 2569" }, color: "rose" },
      { key: "lotto_data_hangseng_afternoon", name: "ฮั่งเส็ง (บ่าย)", flag: "🇭🇰", fallback: { top2: "87", bottom2: "87", top3: "187", dateFormatted: "21 ต.ค. 2569" }, color: "cyan" }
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
        color: d.color
      };
    });
  };

  const renderStockMatchTable = (digits, isM) => {
    const stockItems = getLatestAfternoonStocks();
    const winDigits = (digits || []).map(String);
    const dSet = new Set(winDigits);

    // 12 Numbers generated from 4 win digits
    const winNumbers = [];
    for (let i = 0; i < digits.length; i++) {
      for (let j = 0; j < digits.length; j++) {
        if (i !== j) {
          winNumbers.push(String(digits[i]) + String(digits[j]));
        }
      }
    }
    winNumbers.sort((a, b) => parseInt(a, 10) - parseInt(b, 10));

    // 1. วินเข้าบน (เลขบน = วิน, คำนวณหาเลขล่าง)
    const topWinRows = winNumbers.map(top => {
      const tVal = parseInt(top, 10);
      const stockPairs = stockItems.map(stk => {
        const K = stk.K;
        const bPlus = String((tVal - K + 100) % 100).padStart(2, "0");
        const bMinus = String((tVal + K) % 100).padStart(2, "0");
        const isPlusHit = dSet.has(bPlus[0]) && dSet.has(bPlus[1]);
        const isMinusHit = dSet.has(bMinus[0]) && dSet.has(bMinus[1]);
        return { stock: stk, top, bPlus, bMinus, isPlusHit, isMinusHit };
      });
      return { num: top, stockPairs };
    });

    // 2. วินเข้าล่าง (เลขล่าง = วิน, คำนวณหาเลขบน)
    const botWinRows = winNumbers.map(bot => {
      const bVal = parseInt(bot, 10);
      const stockPairs = stockItems.map(stk => {
        const K = stk.K;
        const topPlus = String((bVal + K) % 100).padStart(2, "0");
        const topMinus = String((bVal - K + 100) % 100).padStart(2, "0");
        const isPlusHit = dSet.has(topPlus[0]) && dSet.has(topPlus[1]);
        const isMinusHit = dSet.has(topMinus[0]) && dSet.has(topMinus[1]);
        return { stock: stk, bot, topPlus, topMinus, isPlusHit, isMinusHit };
      });
      return { num: bot, stockPairs };
    });

    const themeBorder = isM ? "border-amber-500/40" : "border-purple-500/40";
    const themeTitleColor = isM ? "text-amber-300" : "text-purple-300";

    const sfx = isM ? "-m" : "-a";
    const topTableId = "table-win-top" + sfx;
    const botTableId = "table-win-bot" + sfx;
    const tabTopId = "tab-win-top" + sfx;
    const tabBotId = "tab-win-bot" + sfx;

    const formatCopy = (rows, isBotMode, filterIdx) => {
      const lines = [];
      rows.forEach(r => {
        const parts = [];
        r.stockPairs.forEach((sp, idx) => {
          if (typeof filterIdx === "number" && filterIdx !== idx) return;
          if (!isBotMode) {
            parts.push(sp.stock.name.replace(" (บ่าย)", "") + ": บวก บน " + sp.top + " ล่าง " + sp.bPlus + " | ลบ บน " + sp.top + " ล่าง " + sp.bMinus);
          } else {
            parts.push(sp.stock.name.replace(" (บ่าย)", "") + ": บวก บน " + sp.topPlus + " ล่าง " + sp.bot + " | ลบ บน " + sp.topMinus + " ล่าง " + sp.bot);
          }
        });
        lines.push(parts.join(" || "));
      });
      return lines.join("\\n");
    };

    const renderTableElement = (rows, isBotMode, elemId, displayStyle) => {
      return n.jsx("div", {
        id: elemId,
        style: { display: displayStyle },
        className: "overflow-x-auto rounded-lg border border-gray-700/60 max-h-[500px] overflow-y-auto shadow-inner",
        children: n.jsxs("table", {
          className: "w-full text-left border-collapse text-[11px]",
          children: [
            n.jsx("thead", {
              className: "sticky top-0 bg-gray-900 z-10 border-b border-gray-700 shadow-sm",
              children: n.jsxs("tr", {
                children: [
                  n.jsx("th", {
                    className: "p-2 text-center text-gray-300 font-bold w-16 bg-gray-950 border-r border-gray-800",
                    children: isBotMode ? "เลขล่าง" : "เลขบน"
                  }),
                  n.jsxs("th", {
                    className: "p-2 text-amber-300 bg-amber-950/60 font-bold border-r border-gray-800",
                    children: ["🇯🇵 นิเคอิ (ฐาน 24)", n.jsx("span", { className: "text-[9px] font-normal text-amber-200/70 ml-1.5", children: "[+คู่บวก / -คู่ลบ]" })]
                  }),
                  n.jsxs("th", {
                    className: "p-2 text-rose-300 bg-rose-950/60 font-bold border-r border-gray-800",
                    children: ["🇨🇳 จีน (ฐาน 35)", n.jsx("span", { className: "text-[9px] font-normal text-rose-200/70 ml-1.5", children: "[+คู่บวก / -คู่ลบ]" })]
                  }),
                  n.jsxs("th", {
                    className: "p-2 text-cyan-300 bg-cyan-950/60 font-bold",
                    children: ["🇭🇰 ฮั่งเส็ง (ฐาน 87)", n.jsx("span", { className: "text-[9px] font-normal text-cyan-200/70 ml-1.5", children: "[+คู่บวก / -คู่ลบ]" })]
                  })
                ]
              })
            }),
            n.jsx("tbody", {
              className: "divide-y divide-gray-800/80 font-mono",
              children: rows.map((row, rIdx) => {
                const isEven = (rIdx % 2 === 0);
                const rowBg = isEven ? "bg-black/40" : "bg-black/60";

                return n.jsxs("tr", {
                  key: row.num,
                  className: rowBg + " hover:bg-gray-800/40 transition-colors",
                  children: [
                    // Column 1: Base win number
                    n.jsx("td", {
                      className: "p-1.5 text-center font-black text-xs text-white border-r border-gray-800 bg-gray-900/40",
                      children: n.jsx("span", {
                        className: "inline-block px-1.5 py-0.5 rounded " + (isBotMode ? "bg-cyan-950 text-cyan-300 border border-cyan-700" : "bg-gray-800 text-yellow-300 border border-gray-700") + " shadow-sm font-bold",
                        children: row.num
                      })
                    }),

                    // Columns 2, 3, 4: Nikkei, China, Hangseng
                    row.stockPairs.map((sp, idx) => {
                      const cellBg = idx === 0 ? "bg-amber-950/15" : (idx === 1 ? "bg-rose-950/15" : "bg-cyan-950/15");
                      const cellBorder = idx < 2 ? "border-r border-gray-800" : "";
                      const accentColor = idx === 0 ? "text-amber-300" : (idx === 1 ? "text-rose-300" : "text-cyan-300");

                      const topPlus = isBotMode ? sp.topPlus : sp.top;
                      const botPlus = isBotMode ? sp.bot : sp.bPlus;
                      const topMinus = isBotMode ? sp.topMinus : sp.top;
                      const botMinus = isBotMode ? sp.bot : sp.bMinus;

                      return n.jsx("td", {
                        key: sp.stock.name,
                        className: "p-1.5 " + cellBg + " " + cellBorder,
                        children: n.jsxs("div", {
                          className: "flex items-center gap-1.5 sm:gap-2 flex-wrap",
                          children: [
                            // คู่บวก (หุ้น+)
                            n.jsxs("span", {
                              className: "inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] " +
                                (sp.isPlusHit ? "bg-emerald-950/80 border border-emerald-400 text-emerald-200 shadow-glow-emerald" : "bg-black/50 border border-white/10 text-gray-200"),
                              children: [
                                n.jsx("span", { className: "text-emerald-400 font-bold", children: "+" }),
                                n.jsx("span", { className: "text-[9px] text-gray-400", children: "บน" }),
                                n.jsx("span", { className: isBotMode ? ("font-black " + accentColor) : "font-black text-white", children: topPlus }),
                                n.jsx("span", { className: "text-gray-500", children: "-" }),
                                n.jsx("span", { className: "text-[9px] text-gray-400", children: "ล่าง" }),
                                n.jsx("span", { className: isBotMode ? "font-black text-white" : ("font-black " + accentColor), children: botPlus }),
                                sp.isPlusHit ? n.jsx("span", { className: "text-[8px] text-yellow-300 font-bold", children: "⭐" }) : null
                              ]
                            }),

                            // คู่ลบ (หุ้น-)
                            n.jsxs("span", {
                              className: "inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] " +
                                (sp.isMinusHit ? "bg-indigo-950/80 border border-indigo-400 text-indigo-200 shadow-glow-cyan" : "bg-black/50 border border-white/10 text-gray-200"),
                              children: [
                                n.jsx("span", { className: "text-rose-400 font-bold", children: "-" }),
                                n.jsx("span", { className: "text-[9px] text-gray-400", children: "บน" }),
                                n.jsx("span", { className: isBotMode ? ("font-black " + accentColor) : "font-black text-white", children: topMinus }),
                                n.jsx("span", { className: "text-gray-500", children: "-" }),
                                n.jsx("span", { className: "text-[9px] text-gray-400", children: "ล่าง" }),
                                n.jsx("span", { className: isBotMode ? "font-black text-white" : ("font-black " + accentColor), children: botMinus }),
                                sp.isMinusHit ? n.jsx("span", { className: "text-[8px] text-yellow-300 font-bold", children: "⭐" }) : null
                              ]
                            })
                          ]
                        })
                      });
                    })
                  ]
                });
              })
            })
          ]
        })
      });
    };

    return n.jsxs("div", {
      className: "bg-black/60 border " + themeBorder + " rounded-xl p-3 sm:p-3.5 space-y-3 relative z-10",
      children: [
        // 1. Header with Title and Refresh Button
        n.jsxs("div", {
          className: "flex items-center justify-between border-b border-gray-700/40 pb-2 flex-wrap gap-2",
          children: [
            n.jsxs("div", {
              className: "flex items-center gap-2 flex-wrap",
              children: [
                n.jsx("span", {
                  className: themeTitleColor + " text-xs sm:text-sm font-black tracking-wide flex items-center gap-1.5",
                  children: "📊 ตารางคู่หุ้นบวก-ลบ (ครบทุกคู่ 12 เลขวิน)"
                }),
                n.jsx("span", {
                  className: "bg-gray-800 text-gray-300 text-[10px] font-bold px-2 py-0.5 rounded border border-gray-700",
                  children: "แยกสี 3 หวย • แยกบน-ล่าง"
                }),
                n.jsx("span", {
                  className: "text-[10px] text-gray-400",
                  children: "(อิง 2 บนบ่าย นิเคอิ 24 | จีน 35 | ฮั่งเส็ง 87)"
                })
              ]
            }),
            n.jsxs("div", {
              className: "flex items-center gap-1.5",
              children: [
                n.jsx("span", {
                  id: "stock-match-flash" + sfx,
                  className: "text-[10px] text-emerald-400 font-bold transition-opacity",
                  style: { display: "none" },
                  children: "✓ อัปเดตสภาวะล่าสุดแล้ว"
                }),
                n.jsx("button", {
                  type: "button",
                  onClick: async (e) => {
                    const btn = e.currentTarget;
                    const flash = document.getElementById("stock-match-flash" + sfx);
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

        // 2. Mode Selector: [ ⬆️ วินเข้าบน (หาล่าง) ] vs [ ⬇️ วินเข้าล่าง (หาบน) ]
        n.jsxs("div", {
          className: "flex items-center justify-between flex-wrap gap-2 bg-gray-900/60 p-1.5 rounded-lg border border-gray-800",
          children: [
            n.jsxs("div", {
              className: "flex items-center gap-1.5",
              children: [
                n.jsx("span", { className: "text-[11px] font-bold text-gray-300 mr-1", children: "เลือกสภาวะวิน:" }),
                n.jsx("button", {
                  type: "button",
                  id: tabTopId,
                  onClick: () => {
                    const tTop = document.getElementById(topTableId);
                    const tBot = document.getElementById(botTableId);
                    const bTop = document.getElementById(tabTopId);
                    const bBot = document.getElementById(tabBotId);
                    if (tTop && tBot) {
                      tTop.style.display = "block";
                      tBot.style.display = "none";
                    }
                    if (bTop && bBot) {
                      bTop.className = "text-[11px] bg-amber-500 text-black font-extrabold px-3 py-1 rounded-md shadow-sm transition-all";
                      bBot.className = "text-[11px] bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold px-3 py-1 rounded-md transition-all";
                    }
                  },
                  className: "text-[11px] bg-amber-500 text-black font-extrabold px-3 py-1 rounded-md shadow-sm transition-all",
                  children: "⬆️ วินเข้าบน (หาล่าง)"
                }),
                n.jsx("button", {
                  type: "button",
                  id: tabBotId,
                  onClick: () => {
                    const tTop = document.getElementById(topTableId);
                    const tBot = document.getElementById(botTableId);
                    const bTop = document.getElementById(tabTopId);
                    const bBot = document.getElementById(tabBotId);
                    if (tTop && tBot) {
                      tTop.style.display = "none";
                      tBot.style.display = "block";
                    }
                    if (bTop && bBot) {
                      bBot.className = "text-[11px] bg-cyan-500 text-black font-extrabold px-3 py-1 rounded-md shadow-sm transition-all";
                      bTop.className = "text-[11px] bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold px-3 py-1 rounded-md transition-all";
                    }
                  },
                  className: "text-[11px] bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold px-3 py-1 rounded-md transition-all",
                  children: "⬇️ วินเข้าล่าง (หาบน)"
                })
              ]
            }),
            n.jsxs("div", {
              className: "flex items-center gap-1 flex-wrap",
              children: [
                n.jsx("button", {
                  type: "button",
                  onClick: (e) => {
                    const btn = e.currentTarget;
                    const isBot = document.getElementById(botTableId)?.style.display === "block";
                    const txt = formatCopy(isBot ? botWinRows : topWinRows, isBot, null);
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(txt);
                      const old = btn.innerText;
                      btn.innerText = "✓ คัดลอกแล้ว!";
                      setTimeout(() => { btn.innerText = old; }, 1500);
                    }
                  },
                  className: "text-[10px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-2.5 py-1 rounded transition-all cursor-pointer shadow-sm active:scale-95",
                  children: "📋 คัดลอกตารางนี้ทั้งหมด"
                })
              ]
            })
          ]
        }),

        // 3. Render BOTH tables (Default: Top Win visible, Bottom Win hidden)
        renderTableElement(topWinRows, false, topTableId, "block"),
        renderTableElement(botWinRows, true, botTableId, "none")
      ]
    });
  };
`;

content = content.slice(0, startIdx) + newHelperCode + '\n  ' + content.slice(endIdx);
fs.writeFileSync(targetFile, content, 'utf8');
console.log('Successfully updated with dual mode: Win on Top & Win on Bottom tables!');
