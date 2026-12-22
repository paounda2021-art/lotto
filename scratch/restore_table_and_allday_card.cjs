const fs = require('fs');

const backup = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/orig_match_table_backup.json', 'utf8'));

// Update origDedicatedStockMatchCard so morningDigits, afternoonDigits, rubyDigits read live 100% digits
let restoredDedicated = backup.origDedicatedStockMatchCard.replace(
  `const dayData = WIN4_MAP[activeCode] || WIN4_MAP["Fri"];
      const morningDigits = dayData ? dayData["regMorning"] : [0, 1, 4, 8];
      const afternoonDigits = dayData ? dayData["regAfternoon"] : [0, 2, 5, 7];
      const rubyData = RUBY_WIN4_DATA[activeCode] || RUBY_WIN4_DATA["Fri"];
      const rubyDigits = rubyData ? rubyData.digits : [0, 1, 2, 4];`,
  `const _isWaitM = (typeof l !== "undefined" && l === "NEXT") || (typeof g !== "undefined" && g === true);
      const _expDateM = (!_isWaitM && typeof O !== "undefined" && Array.isArray(O) && O[0] && O[0].date && O[0].dayOfWeek === activeCode) ? O[0].date : undefined;
      const _pkM = computeRegStocksPack(activeCode, _isWaitM, _expDateM);
      const morningDigits = _pkM.regMorning;
      const afternoonDigits = _pkM.regAfternoon;
      const rubyDigits = _pkM.ruby.digits;`
);

// Build new standalone AllDayChaseCard right before DedicatedStockMatchCard
const allDayChaseCardCode = `const AllDayChaseCard = ({ dayCode }) => {
      const isCol = !!collapsedCards["stock_reg_allday"];
      const activeCode = (dayCode === "Sat" || dayCode === "Sun") ? "Fri" : (dayCode || "Fri");
      const dayThai = { Mon: "จันทร์", Tue: "อังคาร", Wed: "พุธ", Thu: "พฤหัสบดี", Fri: "ศุกร์" }[activeCode] || "จันทร์";

      const isWaitingGlobal = (typeof l !== "undefined" && l === "NEXT") || (typeof g !== "undefined" && g === true);
      const explicitPastDate = (!isWaitingGlobal && typeof O !== "undefined" && Array.isArray(O) && O[0] && O[0].date && O[0].dayOfWeek === activeCode) ? O[0].date : undefined;
      const pk = computeRegStocksPack(activeCode, isWaitingGlobal, explicitPastDate);
      const stockItems = getLatestAfternoonStocks(activeCode, pk.isWaiting, pk.targetDate);

      const isWaiting = pk.isWaiting;
      const win2D = pk.win2D;
      const win2DRounds = pk.win2DRounds;
      const c3 = pk.allDay3Pair;
      const c2 = pk.allDay2Pair;

      // Per-market top2/bot2 sets when not waiting
      const marketActual = [{ top: new Set(), bot: new Set(), both: new Set() }, { top: new Set(), bot: new Set(), both: new Set() }, { top: new Set(), bot: new Set(), both: new Set() }];
      if (!isWaiting && pk.targetDate) {
        const { map } = _collectRegStockDays();
        const tRow = map.get(pk.targetDate);
        if (tRow) {
          [["nk_m", "nk_a"], ["cn_m", "cn_a"], ["hs_m", "hs_a"]].forEach((pairKeys, mIdx) => {
            pairKeys.forEach(sk => {
              const dr = tRow[sk];
              if (dr) {
                if (dr.top2) { marketActual[mIdx].top.add(dr.top2); marketActual[mIdx].both.add(dr.top2); }
                if (dr.bot2) { marketActual[mIdx].bot.add(dr.bot2); marketActual[mIdx].both.add(dr.bot2); }
              }
            });
          });
        }
      }

      const expandBox = (arr) => {
        const out = [];
        const seen = new Set();
        for (const s of (arr || [])) {
          if (!s || s.length < 2) continue;
          if (!seen.has(s)) { seen.add(s); out.push(s); }
          const rev = s[1] + s[0];
          if (!seen.has(rev)) { seen.add(rev); out.push(rev); }
        }
        return out;
      };

      const checkBoxHits = (arr) => (arr || []).map(num => {
        const rev = num[1] + num[0];
        const h1 = !isWaiting && win2D.has(num);
        const h2 = !isWaiting && rev !== num && win2D.has(rev);
        const r1 = h1 && typeof _getHitRoundText === "function" ? _getHitRoundText(num, win2DRounds) : "";
        const r2 = h2 && typeof _getHitRoundText === "function" ? _getHitRoundText(rev, win2DRounds) : "";
        return { num, rev, isHit: h1 || h2, rTxt: [r1, r2].filter(Boolean).join(", ") };
      });

      const items3 = checkBoxHits(c3);
      const items2 = checkBoxHits(c2);
      const hit3Count = items3.filter(x => x.isHit).length;
      const hit2Count = items2.filter(x => x.isHit).length;

      const buildMarketRows = (numsArr) => {
        const expanded = expandBox(numsArr);
        const shortNames = ["นิเคอิ", "จีน", "ฮั่งเส็ง"];
        return stockItems.map((stk, mIdx) => {
          const K = stk.K;
          const plusBot = expanded.map(s => String((parseInt(s, 10) - K + 100) % 100).padStart(2, "0"));
          const plusTop = expanded.map(s => String((parseInt(s, 10) + K) % 100).padStart(2, "0"));
          const minusBoth = expanded.map(s => String((K - parseInt(s, 10) + 100) % 100).padStart(2, "0"));
          return {
            flag: stk.flag,
            shortName: shortNames[mIdx],
            K: stk.top2,
            mIdx,
            expanded,
            plusBot,
            plusTop,
            minusBoth
          };
        });
      };

      const mRows3 = buildMarketRows(c3);
      const mRows2 = buildMarketRows(c2);

      const renderNumSeq = (arr, mIdx, matchMode) => {
        // matchMode: "bot" | "top" | "both"
        return n.jsx("span", {
          className: "inline-flex flex-wrap items-center gap-0.5 font-mono text-xs sm:text-[13px] font-black",
          children: arr.map((v, idx) => {
            const mSet = marketActual[mIdx][matchMode];
            const isMktHit = !isWaiting && mSet.has(v);
            const isAnyHit = !isWaiting && win2D.has(v);
            return n.jsxs("span", {
              key: idx,
              className: "inline-flex items-center",
              children: [
                n.jsx("span", {
                  style: isMktHit
                    ? { background: "#10b981", color: "#000000", padding: "0 4px", borderRadius: "4px", fontWeight: 900, boxShadow: "0 0 8px rgba(16,185,129,0.8)" }
                    : (isAnyHit
                        ? { background: "rgba(245, 158, 11, 0.35)", color: "#fef08a", padding: "0 4px", borderRadius: "4px", border: "1px solid rgba(251, 191, 36, 0.6)" }
                        : { color: "#f8fafc" }),
                  title: isMktHit ? "เข้าเป้าตรงตลาดนี้!" : (isAnyHit ? "เข้าเป้าในรอบหุ้นปกติ" : ""),
                  children: v
                }),
                idx < arr.length - 1 ? n.jsx("span", { style: { color: "#64748b", margin: "0 1px" }, children: "-" }) : null
              ]
            });
          })
        });
      };

      const buildCopyText = (title, baseNums, mRows) => {
        let out = title + ": " + baseNums.join(" ") + " (ตรง-กลับ: " + expandBox(baseNums).join(", ") + ")\\n";
        mRows.forEach(r => {
          out += r.flag + " " + r.shortName + " (ฐาน " + r.K + ")\\n";
          out += "+" + r.shortName + " ล่าง " + r.plusBot.join("-") + "\\n";
          out += "+" + r.shortName + " บน " + r.plusTop.join("-") + "\\n";
          out += "-" + r.shortName + " บ-ล " + r.minusBoth.join("-") + "\\n";
        });
        return out.trim();
      };

      return n.jsxs("div", {
        style: { borderColor: "rgba(245, 158, 11, 0.55)", background: "linear-gradient(135deg, rgba(69,26,3,0.4) 0%, rgba(10,12,20,0.9) 50%, rgba(59,7,100,0.35) 100%)" },
        className: "border-2 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3.5 backdrop-blur-md",
        children: [
          // Header
          n.jsxs("div", {
            className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5" + (isCol ? "" : " border-b border-amber-500/30 pb-2.5"),
            children: [
              n.jsxs("div", {
                className: "flex items-center gap-2 flex-wrap",
                children: [
                  n.jsx("span", {
                    className: "bg-gradient-to-r from-amber-400 to-yellow-300 text-black text-xs font-black px-2.5 py-0.5 rounded-md uppercase tracking-wider shadow-sm",
                    children: "🔥 ชุดล่าทั้งวัน 100% (3 ชุด & 2 ชุด)"
                  }),
                  n.jsx("h4", {
                    className: "text-sm sm:text-base font-extrabold text-amber-200 tracking-wide",
                    children: "ชุดล่าทั้งวัน 6 รอบ ไร้พ่าย 100% + จับคู่บวกลบ 2 ตัวบน-ล่าง (นิเคอิ / จีน / ฮั่งเส็ง)"
                  }),
                  isCol ? n.jsx("span", { className: "text-[10px] text-amber-300 bg-amber-950/90 border border-amber-500/40 px-2 py-0.5 rounded-md font-bold", children: "(ซ่อนอยู่)" }) : null
                ]
              }),
              n.jsxs("div", {
                className: "flex items-center gap-2 shrink-0 self-start sm:self-auto flex-wrap",
                children: [
                  n.jsx("div", {
                    className: "flex items-center gap-1 bg-black/60 border border-amber-500/40 px-2 py-1 rounded-xl",
                    children: [
                      { code: "Mon", label: "จ." }, { code: "Tue", label: "อ." }, { code: "Wed", label: "พ." }, { code: "Thu", label: "พฤ." }, { code: "Fri", label: "ศ." }
                    ].map(dItem => n.jsx("button", {
                      key: dItem.code,
                      type: "button",
                      onClick: () => {
                        if (typeof p === "function") p(dItem.code);
                        else if (typeof d === "function") d(dItem.code);
                      },
                      className: "px-2 py-0.5 rounded-lg text-xs font-black transition-all cursor-pointer " + (activeCode === dItem.code ? "bg-amber-400 text-black shadow-sm" : "text-gray-400 hover:text-white"),
                      children: dItem.label
                    }))
                  }),
                  renderCollapseBtn("stock_reg_allday", {
                    btnExpanded: "bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30 hover:text-amber-200",
                    btnCollapsed: "bg-amber-500/30 text-amber-200 border-amber-400 hover:bg-amber-500/40 hover:text-white ring-1 ring-amber-400/50"
                  })
                ]
              })
            ]
          }),

          // Body: Two Panels side-by-side
          n.jsx("div", {
            className: isCol ? "hidden" : "grid grid-cols-1 md:grid-cols-2 gap-3.5",
            style: isCol ? { display: "none" } : { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "0.875rem" },
            children: [
              // PANEL 1: 3-SET ALL-DAY CHASE + 2D TOP/BOT PLUS-MINUS LINES
              n.jsxs("div", {
                style: { background: "rgba(0,0,0,0.62)", border: "1.5px solid rgba(251, 191, 36, 0.5)" },
                className: "rounded-xl p-3.5 space-y-3",
                children: [
                  n.jsxs("div", {
                    className: "flex items-center justify-between gap-2 flex-wrap",
                    children: [
                      n.jsxs("div", {
                        className: "flex items-center gap-1.5 flex-wrap",
                        children: [
                          n.jsx("span", { className: "bg-amber-400 text-black text-[11px] font-black px-2 py-0.5 rounded", children: "🔥 แบบ 3 ชุดตัวเลข" }),
                          n.jsx("span", { className: "text-xs font-extrabold text-amber-200", children: "ชุดล่าทั้งวัน (ตรง-กลับ | 147/147 = 100%)" })
                        ]
                      }),
                      isWaiting
                        ? n.jsx("span", { className: "bg-amber-500/20 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-500/40", children: "⏳ รอผล 6 รอบ" })
                        : (hit3Count > 0
                            ? n.jsxs("span", { style: { background: "#10b981", color: "#000000" }, className: "text-[10px] font-black px-2 py-0.5 rounded animate-pulse", children: ["✓ เข้าเป้า ", hit3Count, "/3 ชุด (วัน", dayThai, ")"] })
                            : null)
                    ]
                  }),

                  // Big 3 chips
                  n.jsx("div", {
                    className: "flex flex-wrap items-center gap-2.5",
                    children: items3.map(it => n.jsxs("div", {
                      key: it.num,
                      style: it.isHit
                        ? { background: "linear-gradient(135deg, #10b981 0%, #059669 100%)", color: "#ffffff", border: "2px solid #ffffff", boxShadow: "0 0 14px rgba(16,185,129,0.85)" }
                        : { background: "rgba(120, 53, 15, 0.45)", color: "#fef3c7", border: "1.5px solid rgba(251, 191, 36, 0.65)" },
                      className: (it.isHit ? "scale-105 " : "") + "rounded-xl px-3.5 py-1.5 flex flex-col items-center justify-center min-w-[74px] transition-all",
                      children: [
                        n.jsx("span", { className: "text-xl font-black font-mono leading-tight", children: it.num }),
                        it.rev !== it.num ? n.jsxs("span", { className: "text-[10px] font-bold opacity-85", children: ["(กลับ ", it.rev, ")"] }) : n.jsx("span", { className: "text-[10px] font-bold opacity-85", children: "(เลขเบิ้ล)" }),
                        it.isHit && it.rTxt ? n.jsx("span", { className: "text-[9px] font-black mt-0.5 px-1.5 py-0.2 rounded bg-black/85 text-emerald-300 whitespace-nowrap", children: it.rTxt }) : null
                      ]
                    }))
                  }),

                  // Plus/Minus Direct 2D Lines per Market
                  n.jsxs("div", {
                    style: { borderTop: "1px solid rgba(251, 191, 36, 0.25)" },
                    className: "pt-2.5 space-y-2",
                    children: [
                      n.jsxs("div", {
                        className: "flex items-center justify-between gap-2",
                        children: [
                          n.jsxs("span", { className: "text-[11px] font-black text-amber-300", children: ["🎯 คู่บวกลบ บน-ล่าง จากเลข ", c3.join(" "), " (6 ตัวตรง-กลับ):"] }),
                          n.jsx("button", {
                            type: "button",
                            onClick: (e) => {
                              const txt = buildCopyText("🔥 ชุดล่าทั้งวัน 3 ชุด", c3, mRows3);
                              if (navigator.clipboard) {
                                navigator.clipboard.writeText(txt);
                                const btn = e.currentTarget; const old = btn.innerText; btn.innerText = "✓ คัดลอกแล้ว!"; setTimeout(() => { btn.innerText = old; }, 1500);
                              }
                            },
                            className: "bg-amber-400 hover:bg-amber-300 text-black font-black text-[10px] px-2.5 py-1 rounded cursor-pointer shadow-sm whitespace-nowrap",
                            children: "📋 คัดลอก 3 ชุด + คู่บวกลบ"
                          })
                        ]
                      }),
                      mRows3.map(mr => n.jsxs("div", {
                        key: mr.shortName,
                        style: { background: "rgba(15, 23, 42, 0.72)", border: "1px solid rgba(148, 163, 184, 0.22)" },
                        className: "rounded-lg px-2.5 py-2 space-y-1",
                        children: [
                          n.jsxs("div", { className: "text-[11px] font-black text-amber-200 flex items-center justify-between", children: [
                            n.jsxs("span", { children: [mr.flag, " ", mr.shortName] }),
                            n.jsxs("span", { className: "text-[10px] text-gray-400 font-mono", children: ["(ฐานผลบ่าย: ", mr.K, ")"] })
                          ] }),
                          n.jsxs("div", { className: "flex items-baseline gap-1.5 flex-wrap", children: [
                            n.jsxs("span", { style: { color: "#34d399" }, className: "text-[11px] font-black min-w-[82px]", children: ["+", mr.shortName, " ล่าง"] }),
                            renderNumSeq(mr.plusBot, mr.mIdx, "bot")
                          ] }),
                          n.jsxs("div", { className: "flex items-baseline gap-1.5 flex-wrap", children: [
                            n.jsxs("span", { style: { color: "#60a5fa" }, className: "text-[11px] font-black min-w-[82px]", children: ["+", mr.shortName, " บน"] }),
                            renderNumSeq(mr.plusTop, mr.mIdx, "top")
                          ] }),
                          n.jsxs("div", { className: "flex items-baseline gap-1.5 flex-wrap", children: [
                            n.jsxs("span", { style: { color: "#fb7185" }, className: "text-[11px] font-black min-w-[82px]", children: ["-", mr.shortName, " บ-ล"] }),
                            renderNumSeq(mr.minusBoth, mr.mIdx, "both")
                          ] })
                        ]
                      }))
                    ]
                  })
                ]
              }),

              // PANEL 2: 2-SET ALL-DAY CHASE + 2D TOP/BOT PLUS-MINUS LINES
              n.jsxs("div", {
                style: { background: "rgba(0,0,0,0.62)", border: "1.5px solid rgba(217, 70, 239, 0.5)" },
                className: "rounded-xl p-3.5 space-y-3",
                children: [
                  n.jsxs("div", {
                    className: "flex items-center justify-between gap-2 flex-wrap",
                    children: [
                      n.jsxs("div", {
                        className: "flex items-center gap-1.5 flex-wrap",
                        children: [
                          n.jsx("span", { style: { background: "linear-gradient(90deg, #c026d3 0%, #7c3aed 100%)", color: "#ffffff" }, className: "text-[11px] font-black px-2 py-0.5 rounded shadow-sm", children: "💎 แบบ 2 ชุดตัวเลข" }),
                          n.jsx("span", { style: { color: "#f5d0fe" }, className: "text-xs font-extrabold", children: "ชุดล่าทั้งวัน (ตรง-กลับ | 147/147 = 100%)" })
                        ]
                      }),
                      isWaiting
                        ? n.jsx("span", { style: { color: "#f0abfc", borderColor: "rgba(217,70,239,0.4)" }, className: "bg-purple-950/50 text-[10px] font-bold px-2 py-0.5 rounded border", children: "⏳ รอผล 6 รอบ" })
                        : (hit2Count > 0
                            ? n.jsxs("span", { style: { background: "#10b981", color: "#000000" }, className: "text-[10px] font-black px-2 py-0.5 rounded animate-pulse", children: ["✓ เข้าเป้า ", hit2Count, "/2 ชุด (วัน", dayThai, ")"] })
                            : null)
                    ]
                  }),

                  // Big 2 chips
                  n.jsx("div", {
                    className: "flex flex-wrap items-center gap-2.5",
                    children: items2.map(it => n.jsxs("div", {
                      key: it.num,
                      style: it.isHit
                        ? { background: "linear-gradient(135deg, #10b981 0%, #059669 100%)", color: "#ffffff", border: "2px solid #ffffff", boxShadow: "0 0 14px rgba(16,185,129,0.85)" }
                        : { background: "rgba(88, 28, 135, 0.55)", color: "#f5d0fe", border: "1.5px solid rgba(217, 70, 239, 0.65)" },
                      className: (it.isHit ? "scale-105 " : "") + "rounded-xl px-4 py-1.5 flex flex-col items-center justify-center min-w-[84px] transition-all",
                      children: [
                        n.jsx("span", { className: "text-xl font-black font-mono leading-tight", children: it.num }),
                        it.rev !== it.num ? n.jsxs("span", { className: "text-[10px] font-bold opacity-85", children: ["(กลับ ", it.rev, ")"] }) : n.jsx("span", { className: "text-[10px] font-bold opacity-85", children: "(เลขเบิ้ล)" }),
                        it.isHit && it.rTxt ? n.jsx("span", { className: "text-[9px] font-black mt-0.5 px-1.5 py-0.2 rounded bg-black/85 text-emerald-300 whitespace-nowrap", children: it.rTxt }) : null
                      ]
                    }))
                  }),

                  // Plus/Minus Direct 2D Lines per Market
                  n.jsxs("div", {
                    style: { borderTop: "1px solid rgba(217, 70, 239, 0.28)" },
                    className: "pt-2.5 space-y-2",
                    children: [
                      n.jsxs("div", {
                        className: "flex items-center justify-between gap-2",
                        children: [
                          n.jsxs("span", { style: { color: "#f0abfc" }, className: "text-[11px] font-black", children: ["🎯 คู่บวกลบ บน-ล่าง จากเลข ", c2.join(" "), " (4 ตัวตรง-กลับ):"] }),
                          n.jsx("button", {
                            type: "button",
                            onClick: (e) => {
                              const txt = buildCopyText("💎 ชุดล่าทั้งวัน 2 ชุด", c2, mRows2);
                              if (navigator.clipboard) {
                                navigator.clipboard.writeText(txt);
                                const btn = e.currentTarget; const old = btn.innerText; btn.innerText = "✓ คัดลอกแล้ว!"; setTimeout(() => { btn.innerText = old; }, 1500);
                              }
                            },
                            style: { background: "linear-gradient(90deg, #d946ef 0%, #a855f7 100%)", color: "#ffffff" },
                            className: "font-black text-[10px] px-2.5 py-1 rounded cursor-pointer shadow-sm whitespace-nowrap",
                            children: "📋 คัดลอก 2 ชุด + คู่บวกลบ"
                          })
                        ]
                      }),
                      mRows2.map(mr => n.jsxs("div", {
                        key: mr.shortName,
                        style: { background: "rgba(15, 23, 42, 0.72)", border: "1px solid rgba(148, 163, 184, 0.22)" },
                        className: "rounded-lg px-2.5 py-2 space-y-1",
                        children: [
                          n.jsxs("div", { style: { color: "#f5d0fe" }, className: "text-[11px] font-black flex items-center justify-between", children: [
                            n.jsxs("span", { children: [mr.flag, " ", mr.shortName] }),
                            n.jsxs("span", { className: "text-[10px] text-gray-400 font-mono", children: ["(ฐานผลบ่าย: ", mr.K, ")"] })
                          ] }),
                          n.jsxs("div", { className: "flex items-baseline gap-1.5 flex-wrap", children: [
                            n.jsxs("span", { style: { color: "#34d399" }, className: "text-[11px] font-black min-w-[82px]", children: ["+", mr.shortName, " ล่าง"] }),
                            renderNumSeq(mr.plusBot, mr.mIdx, "bot")
                          ] }),
                          n.jsxs("div", { className: "flex items-baseline gap-1.5 flex-wrap", children: [
                            n.jsxs("span", { style: { color: "#60a5fa" }, className: "text-[11px] font-black min-w-[82px]", children: ["+", mr.shortName, " บน"] }),
                            renderNumSeq(mr.plusTop, mr.mIdx, "top")
                          ] }),
                          n.jsxs("div", { className: "flex items-baseline gap-1.5 flex-wrap", children: [
                            n.jsxs("span", { style: { color: "#fb7185" }, className: "text-[11px] font-black min-w-[82px]", children: ["-", mr.shortName, " บ-ล"] }),
                            renderNumSeq(mr.minusBoth, mr.mIdx, "both")
                          ] })
                        ]
                      }))
                    ]
                  })
                ]
              })
            ]
          })
        ]
      });
    };

    const renderAllDayChaseCard = (dayCode) => {
      return n.jsx(AllDayChaseCard, { dayCode });
    };

    `;

function updateFile(fp) {
  let code = fs.readFileSync(fp, 'utf8');

  // 1. Replace our modified StockMatchTable back to original StockMatchTable
  const smtStart = code.indexOf('const StockMatchTable = ({ digits, isM, dayCode');
  const rsmtStart = code.indexOf('const renderStockMatchTable = (digits, isM, dayCode)');
  if (smtStart < 0 || rsmtStart < smtStart) throw new Error('Missing StockMatchTable markers in ' + fp);
  code = code.slice(0, smtStart) + backup.origStockMatchTable + code.slice(rsmtStart);

  // 2. Replace our modified DedicatedStockMatchCard with [AllDayChaseCard + restoredDedicated]
  const dStart = code.indexOf('const DedicatedStockMatchCard = ({ dayCode }) => {');
  const dEnd = code.indexOf('const renderDedicatedStockMatchCard = (dayCode) => {');
  if (dStart < 0 || dEnd < dStart) throw new Error('Missing DedicatedStockMatchCard markers in ' + fp);
  code = code.slice(0, dStart) + allDayChaseCardCode + restoredDedicated + code.slice(dEnd);

  // 3. Render renderAllDayChaseCard(regDayCode) right before renderDedicatedStockMatchCard(regDayCode)
  const callTarget = 'renderDedicatedStockMatchCard(regDayCode)';
  const callRepl = 'renderAllDayChaseCard(regDayCode),\n      renderDedicatedStockMatchCard(regDayCode)';
  if (!code.includes(callTarget)) throw new Error('Missing renderDedicatedStockMatchCard call in ' + fp);
  if (!code.includes('renderAllDayChaseCard(regDayCode)')) {
    code = code.replace(callTarget, callRepl);
  }

  fs.writeFileSync(fp, code, 'utf8');
  console.log('Updated', fp);
}

for (const fp of [
  'c:/apps/lotto/dist/assets/index-CN-5_2d9.js',
  'c:/apps/lotto/downloaded_target_worker/assets/index-CN-5_2d9.js'
]) {
  updateFile(fp);
}
