const fs = require('fs');

const bundlePath = 'downloaded_target_worker/assets/index-CN-5_2d9.js';
const distPath = 'dist/assets/index-CN-5_2d9.js';

let content = fs.readFileSync(bundlePath, 'utf8');

const startStr = 'const renderStockMatchTable = (digits, isM, dayCode) => {';
const startIdx = content.indexOf(startStr);
if (startIdx === -1) {
  console.error('startStr not found');
  process.exit(1);
}

const endStr = 'const renderStockSession = (dayCode, cat, time) => {';
const endIdx = content.indexOf(endStr);
if (endIdx === -1) {
  console.error('endStr not found');
  process.exit(1);
}

console.log('Found block at', startIdx, 'to', endIdx);

const newCode = `const renderStockMatchTable = (digits, isM, dayCode) => {
    const stockItems = getLatestAfternoonStocks(dayCode);
    const winDigits = (digits || []).map(String);
    const dSet = new Set(winDigits);

    // Dynamic session theme styling (Morning = Amber/Gold, Afternoon = Purple/Fuchsia)
    const sessSuffix = isM ? "-m" : "-a";
    const topTableId = "stock-fanthong-top-win-table" + sessSuffix;
    const botTableId = "stock-fanthong-bot-win-table" + sessSuffix;
    const btnTopId = "stock-match-btn-top" + sessSuffix;
    const btnBotId = "stock-match-btn-bot" + sessSuffix;

    const spineBorder = isM ? "border-amber-500/50" : "border-purple-500/60";
    const centerBorder = isM ? "border-amber-400/80" : "border-purple-400/80";
    const centerCellBg = isM ? "bg-gradient-to-r from-amber-950/60 via-amber-900/80 to-amber-950/60" : "bg-gradient-to-r from-purple-950/70 via-purple-900/80 to-purple-950/70";
    const centerNumBadge = isM
      ? "bg-gradient-to-tr from-amber-400 to-yellow-300 text-black font-extrabold text-xs shadow-sm"
      : "bg-gradient-to-tr from-purple-600 via-fuchsia-500 to-indigo-500 text-white font-black text-xs shadow-[0_2px_8px_rgba(168,85,247,0.6)] border border-purple-300/50";
    const centerHeaderTopColor = isM ? "text-amber-300" : "text-purple-300";
    const centerHeaderBlBadge = isM
      ? "bg-amber-400 text-black"
      : "bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white font-black";
    const tableTitleBadge = isM
      ? "bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow-sm"
      : "bg-gradient-to-r from-purple-600 via-fuchsia-600 to-indigo-600 text-white shadow-sm";
    const activeBtnClass = isM
      ? "bg-amber-500 text-black shadow-glow-gold"
      : "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white border border-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.6)]";
    const inactiveBtnClass = "text-gray-400 hover:text-white";

    // 12 Numbers generated from 4 win digits (order matches Excel: pairs and reverses)
    const winNumbers = [];
    for (let i = 0; i < digits.length; i++) {
      for (let j = 0; j < digits.length; j++) {
        if (i !== j) {
          winNumbers.push(String(digits[i]) + String(digits[j]));
        }
      }
    }
    // Sort in natural numerical order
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

    const formatCopy = (rows, isBotMode, filterType) => {
      // filterType: 'all', 'plus', 'minus', or stock index '0', '1', '2'
      let out = "";
      const modeLabel = isBotMode ? "วินล่าง - บนตรง" : "วินบน - ล่างตรง";
      const sessLabel = isM ? "☀️ รอบเช้า" : "🌙 รอบบ่าย";
      out += "📊 ตารางคู่หุ้นบวก-ลบ " + sessLabel + " [" + modeLabel + "] (ครบ 12 เลขวิน)\\n";
      out += "========================================\\n";

      rows.forEach(r => {
        const lineParts = [];
        r.stockPairs.forEach((sp, idx) => {
          if (filterType !== 'all' && filterType !== 'plus' && filterType !== 'minus' && filterType !== String(idx)) return;
          const sName = sp.stock.name.replace(" (บ่าย)", "");
          const topP = isBotMode ? sp.topPlus : sp.top;
          const botP = isBotMode ? sp.bot : sp.bPlus;
          const topM = isBotMode ? sp.topMinus : sp.top;
          const botM = isBotMode ? sp.bot : sp.bMinus;

          if (filterType === 'plus') {
            lineParts.push(sName + " (+) บน " + topP + " ล่าง " + botP + (sp.isPlusHit ? " ⭐" : ""));
          } else if (filterType === 'minus') {
            lineParts.push(sName + " (-) บน " + topM + " ล่าง " + botM + (sp.isMinusHit ? " ⭐" : ""));
          } else {
            lineParts.push(sName + ": (+) " + topP + "-" + botP + " | (-) " + topM + "-" + botM);
          }
        });
        if (lineParts.length > 0) {
          out += "[" + r.num + "] " + lineParts.join(" | ") + "\\n";
        }
      });
      return out;
    };

    // EXCEL LAYOUT: [ 3 Stocks PLUS (Left) ] | [ Center Win Num (บล) ] | [ 3 Stocks MINUS (Right) ]
    const renderTableElement = (rows, isBotMode, elemId, displayStyle) => {
      return n.jsx("div", {
        id: elemId,
        style: { display: displayStyle },
        className: "overflow-x-auto rounded-xl border border-gray-700/70 max-h-[520px] overflow-y-auto shadow-2xl",
        children: n.jsxs("table", {
          className: "w-full text-center border-collapse text-[11px]",
          children: [
            // Table Header with Top Grouping
            n.jsxs("thead", {
              className: "sticky top-0 bg-[#0d131f] z-10 border-b border-gray-700 shadow-md",
              children: [
                // Tier 1: Group Headers
                n.jsxs("tr", {
                  className: "border-b border-gray-800 text-[11px] font-black tracking-wide uppercase",
                  children: [
                    // Plus Zone (Left)
                    n.jsx("th", {
                      colSpan: 3,
                      className: "py-1.5 px-2 bg-emerald-950/70 text-emerald-300 border-r-2 " + spineBorder + " shadow-inner",
                      children: "🟢 โซนคู่บวก (+ หุ้นบวก)"
                    }),
                    // Center Zone (บล)
                    n.jsx("th", {
                      rowSpan: 2,
                      className: "py-2 px-2.5 bg-[#141b2b] text-center border-x-2 " + centerBorder + " shadow-lg text-xs w-16",
                      children: n.jsxs("div", {
                        className: "flex flex-col items-center justify-center leading-tight gap-0.5",
                        children: [
                          n.jsx("span", {
                            className: "text-[11px] font-black uppercase tracking-wide " + (isBotMode ? "text-cyan-300" : centerHeaderTopColor),
                            style: { textShadow: "0 1px 3px rgba(0,0,0,0.8)" },
                            children: isBotMode ? "เลขล่าง" : "เลขบน"
                          }),
                          n.jsx("span", {
                            className: "text-xs font-extrabold px-1.5 py-0.2 rounded " + centerHeaderBlBadge + " shadow-sm",
                            children: "บล"
                          })
                        ]
                      })
                    }),
                    // Minus Zone (Right)
                    n.jsx("th", {
                      colSpan: 3,
                      className: "py-1.5 px-2 bg-rose-950/70 text-rose-300 border-l-2 " + spineBorder + " shadow-inner",
                      children: "🔴 โซนคู่ลบ (- หุ้นลบ)"
                    })
                  ]
                }),

                // Tier 2: Sub-columns
                n.jsxs("tr", {
                  className: "text-[10px] font-extrabold text-gray-200 border-b border-gray-700",
                  children: [
                    // 1. Nikkei Plus
                    n.jsxs("th", {
                      className: "py-1.5 px-2 bg-amber-950/40 text-amber-300 border-r border-gray-800 whitespace-nowrap",
                      children: [
                        n.jsx("span", { className: "mr-1", children: stockItems[0].flag }),
                        "นิเคอิ (+)",
                        n.jsx("span", { className: "text-[9px] text-amber-400/80 block", children: "(ฐาน " + stockItems[0].top2 + ")" })
                      ]
                    }),
                    // 2. China Plus
                    n.jsxs("th", {
                      className: "py-1.5 px-2 bg-rose-950/40 text-rose-300 border-r border-gray-800 whitespace-nowrap",
                      children: [
                        n.jsx("span", { className: "mr-1", children: stockItems[1].flag }),
                        "จีน (+)",
                        n.jsx("span", { className: "text-[9px] text-rose-400/80 block", children: "(ฐาน " + stockItems[1].top2 + ")" })
                      ]
                    }),
                    // 3. Hangseng Plus
                    n.jsxs("th", {
                      className: "py-1.5 px-2 bg-blue-950/40 text-cyan-300 border-r-2 " + spineBorder + " whitespace-nowrap",
                      children: [
                        n.jsx("span", { className: "mr-1", children: stockItems[2].flag }),
                        "ฮั่งเส็ง (+)",
                        n.jsx("span", { className: "text-[9px] text-cyan-400/80 block", children: "(ฐาน " + stockItems[2].top2 + ")" })
                      ]
                    }),

                    // 4. Nikkei Minus
                    n.jsxs("th", {
                      className: "py-1.5 px-2 bg-amber-950/40 text-amber-300 border-l-2 " + spineBorder + " border-r border-gray-800 whitespace-nowrap",
                      children: [
                        n.jsx("span", { className: "mr-1", children: stockItems[0].flag }),
                        "นิเคอิ (-)",
                        n.jsx("span", { className: "text-[9px] text-amber-400/80 block", children: "(ฐาน " + stockItems[0].top2 + ")" })
                      ]
                    }),
                    // 5. China Minus
                    n.jsxs("th", {
                      className: "py-1.5 px-2 bg-rose-950/40 text-rose-300 border-r border-gray-800 whitespace-nowrap",
                      children: [
                        n.jsx("span", { className: "mr-1", children: stockItems[1].flag }),
                        "จีน (-)",
                        n.jsx("span", { className: "text-[9px] text-rose-400/80 block", children: "(ฐาน " + stockItems[1].top2 + ")" })
                      ]
                    }),
                    // 6. Hangseng Minus
                    n.jsxs("th", {
                      className: "py-1.5 px-2 bg-blue-950/40 text-cyan-300 whitespace-nowrap",
                      children: [
                        n.jsx("span", { className: "mr-1", children: stockItems[2].flag }),
                        "ฮั่งเส็ง (-)",
                        n.jsx("span", { className: "text-[9px] text-cyan-400/80 block", children: "(ฐาน " + stockItems[2].top2 + ")" })
                      ]
                    })
                  ]
                })
              ]
            }),

            // Table Body: 12 Rows
            n.jsx("tbody", {
              className: "divide-y divide-gray-800/80 font-mono",
              children: rows.map((row, rIdx) => {
                const isEven = (rIdx % 2 === 0);
                const rowBg = isEven ? "bg-[#0b0f19]" : "bg-[#111726]";

                // Helper to render one plus or minus cell
                const renderCell = (sp, isPlus) => {
                  const targetNum = isPlus
                    ? (isBotMode ? sp.topPlus : sp.bPlus)
                    : (isBotMode ? sp.topMinus : sp.bMinus);
                  const isHit = isPlus ? sp.isPlusHit : sp.isMinusHit;
                  const posLabel = isBotMode ? "บน" : "ล่าง";

                  return n.jsxs("span", {
                    className: "inline-flex items-center justify-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-black transition-all " +
                      (isHit
                        ? "bg-emerald-500/25 border border-emerald-400 text-emerald-200 shadow-glow-emerald ring-1 ring-emerald-400/50"
                        : (isPlus ? "bg-emerald-950/30 border border-emerald-500/20 text-gray-200 hover:border-emerald-500/50" : "bg-rose-950/30 border border-rose-500/20 text-gray-200 hover:border-rose-500/50")),
                    children: [
                      n.jsx("span", {
                        className: "text-[9px] font-bold " + (isPlus ? "text-emerald-400" : "text-rose-400"),
                        children: posLabel
                      }),
                      n.jsx("span", {
                        className: "text-white tracking-wider font-mono",
                        children: targetNum
                      }),
                      isHit ? n.jsx("span", { className: "text-amber-300 text-[10px]", title: "Double Hit ในชุดวิน", children: "⭐" }) : null
                    ]
                  });
                };

                return n.jsxs("tr", {
                  key: row.num,
                  className: rowBg + " hover:bg-slate-800/50 transition-colors",
                  children: [
                    // Col 1: Nikkei Plus
                    n.jsx("td", {
                      className: "p-1.5 bg-emerald-950/10 border-r border-gray-800",
                      children: renderCell(row.stockPairs[0], true)
                    }),
                    // Col 2: China Plus
                    n.jsx("td", {
                      className: "p-1.5 bg-emerald-950/10 border-r border-gray-800",
                      children: renderCell(row.stockPairs[1], true)
                    }),
                    // Col 3: Hangseng Plus
                    n.jsx("td", {
                      className: "p-1.5 bg-emerald-950/10 border-r-2 " + spineBorder,
                      children: renderCell(row.stockPairs[2], true)
                    }),

                    // Col 4: CENTER WIN NUMBER (บล) - เลขหลัก
                    n.jsx("td", {
                      className: "p-1.5 text-center font-black text-xs border-x-2 " + centerBorder + " " + centerCellBg + " shadow-md",
                      children: n.jsx("span", {
                        className: "inline-block px-2 py-0.5 rounded-md " + centerNumBadge,
                        children: row.num
                      })
                    }),

                    // Col 5: Nikkei Minus
                    n.jsx("td", {
                      className: "p-1.5 bg-rose-950/10 border-l-2 " + spineBorder + " border-r border-gray-800",
                      children: renderCell(row.stockPairs[0], false)
                    }),
                    // Col 6: China Minus
                    n.jsx("td", {
                      className: "p-1.5 bg-rose-950/10 border-r border-gray-800",
                      children: renderCell(row.stockPairs[1], false)
                    }),
                    // Col 7: Hangseng Minus
                    n.jsx("td", {
                      className: "p-1.5 bg-rose-950/10",
                      children: renderCell(row.stockPairs[2], false)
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
      className: "mt-4 pt-3 border-t border-gray-700/60 space-y-3",
      children: [
        // 1. Header & Controls
        n.jsxs("div", {
          className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-1",
          children: [
            n.jsxs("div", {
              className: "flex items-center gap-2 flex-wrap",
              children: [
                n.jsx("span", {
                  className: "text-xs font-black px-2 py-0.5 rounded " + tableTitleBadge,
                  children: "🎯 ตารางคู่หุ้นบวก-ลบ (ครบทุกคู่ 12 เลขวิน)"
                }),
                n.jsx("span", {
                  className: "text-[10px] text-gray-400 font-bold hidden sm:inline",
                  children: "ซ้าย = 🟢 คู่บวก (+) | กลาง = 🎯 บล (เลขหลัก) | ขวา = 🔴 คู่ลบ (-)"
                })
              ]
            }),

            // Mode Selector Toggle Buttons
            n.jsxs("div", {
              className: "flex items-center gap-1.5 bg-black/60 p-1 rounded-xl border border-gray-700/70 self-start sm:self-auto shadow-inner",
              children: [
                n.jsx("button", {
                  type: "button",
                  onClick: () => {
                    const topElem = document.getElementById(topTableId);
                    const botElem = document.getElementById(botTableId);
                    const btnTop = document.getElementById(btnTopId);
                    const btnBot = document.getElementById(btnBotId);
                    if (topElem && botElem) {
                      topElem.style.display = "block";
                      botElem.style.display = "none";
                      if (btnTop) btnTop.className = "text-xs font-black px-3 py-1 rounded-lg " + activeBtnClass + " transition-all cursor-pointer";
                      if (btnBot) btnBot.className = "text-xs font-bold px-3 py-1 rounded-lg " + inactiveBtnClass + " transition-all cursor-pointer";
                    }
                  },
                  id: btnTopId,
                  className: "text-xs font-black px-3 py-1 rounded-lg " + activeBtnClass + " transition-all cursor-pointer",
                  children: n.jsxs("div", {
                    className: "flex flex-col items-center justify-center leading-tight",
                    children: [
                      n.jsx("span", { className: "font-black", children: "⬆️ วินบน" }),
                      n.jsx("span", { className: "text-[10px] font-extrabold tracking-wide", children: "ล่างตรง" })
                    ]
                  })
                }),
                n.jsx("button", {
                  type: "button",
                  onClick: () => {
                    const topElem = document.getElementById(topTableId);
                    const botElem = document.getElementById(botTableId);
                    const btnTop = document.getElementById(btnTopId);
                    const btnBot = document.getElementById(btnBotId);
                    if (topElem && botElem) {
                      topElem.style.display = "none";
                      botElem.style.display = "block";
                      if (btnTop) btnTop.className = "text-xs font-bold px-3 py-1 rounded-lg " + inactiveBtnClass + " transition-all cursor-pointer";
                      if (btnBot) btnBot.className = "text-xs font-black px-3 py-1 rounded-lg " + activeBtnClass + " transition-all cursor-pointer";
                    }
                  },
                  id: btnBotId,
                  className: "text-xs font-bold px-3 py-1 rounded-lg " + inactiveBtnClass + " transition-all cursor-pointer",
                  children: n.jsxs("div", {
                    className: "flex flex-col items-center justify-center leading-tight",
                    children: [
                      n.jsx("span", { className: "font-black", children: "⬇️ วินล่าง" }),
                      n.jsx("span", { className: "text-[10px] font-extrabold tracking-wide", children: "บนตรง" })
                    ]
                  })
                })
              ]
            })
          ]
        }),

        // 2. Action Buttons
        n.jsxs("div", {
          className: "flex items-center justify-between flex-wrap gap-2 pt-1 border-t border-gray-800/80",
          children: [
            n.jsxs("div", {
              className: "flex items-center gap-2 flex-wrap",
              children: [
                n.jsx("button", {
                  type: "button",
                  onClick: (e) => {
                    const btn = e.currentTarget;
                    const isBotVisible = document.getElementById(botTableId)?.style.display !== "none";
                    const rows = isBotVisible ? botWinRows : topWinRows;
                    const text = formatCopy(rows, isBotVisible, "plus");
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(text);
                      const old = btn.innerText;
                      btn.innerText = "✓ คัดลอกฝั่งบวกแล้ว!";
                      setTimeout(() => { btn.innerText = old; }, 1500);
                    }
                  },
                  className: "text-[10px] bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/50 font-bold px-2 py-1 rounded transition-all active:scale-95 shadow-sm",
                  children: "📋 คัดลอกฝั่งคู่บวก (+) ทั้งหมด"
                }),
                n.jsx("button", {
                  type: "button",
                  onClick: (e) => {
                    const btn = e.currentTarget;
                    const isBotVisible = document.getElementById(botTableId)?.style.display !== "none";
                    const rows = isBotVisible ? botWinRows : topWinRows;
                    const text = formatCopy(rows, isBotVisible, "minus");
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(text);
                      const old = btn.innerText;
                      btn.innerText = "✓ คัดลอกฝั่งลบแล้ว!";
                      setTimeout(() => { btn.innerText = old; }, 1500);
                    }
                  },
                  className: "text-[10px] bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-500/50 font-bold px-2 py-1 rounded transition-all active:scale-95 shadow-sm",
                  children: "📋 คัดลอกฝั่งคู่ลบ (-) ทั้งหมด"
                })
              ]
            }),

            n.jsx("button", {
              type: "button",
              onClick: (e) => {
                const btn = e.currentTarget;
                const isBotVisible = document.getElementById(botTableId)?.style.display !== "none";
                const rows = isBotVisible ? botWinRows : topWinRows;
                const text = formatCopy(rows, isBotVisible, "all");
                if (navigator.clipboard) {
                  navigator.clipboard.writeText(text);
                  const old = btn.innerText;
                  btn.innerText = "✓ คัดลอกหมดแล้ว!";
                  setTimeout(() => { btn.innerText = old; }, 1500);
                }
              },
              className: "text-[10px] bg-gray-800 hover:bg-gray-700 text-white border border-gray-600 font-bold px-2.5 py-1 rounded transition-all active:scale-95 shadow-sm",
              children: "📋 คัดลอกตารางนี้ทั้งหมด"
            })
          ]
        }),

        // 3. Render Both Tables (Top visible, Bot hidden)
        renderTableElement(topWinRows, false, topTableId, "block"),
        renderTableElement(botWinRows, true, botTableId, "none")
      ]
    });
  };

  `;

// Validate syntax
try {
  new Function('n', 'getLatestAfternoonStocks', 'digits', 'isM', 'dayCode', newCode);
  console.log('Syntax test PASSED!');
} catch (e) {
  console.error('Syntax validation failed:', e);
  process.exit(1);
}

// Apply patch
const updatedContent = content.substring(0, startIdx) + newCode + content.substring(endIdx);
fs.writeFileSync(bundlePath, updatedContent);
console.log('Patched', bundlePath);

if (fs.existsSync(distPath)) {
  fs.writeFileSync(distPath, updatedContent);
  console.log('Patched', distPath);
}
console.log('SUCCESS!');
