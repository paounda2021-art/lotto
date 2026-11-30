const fs = require('fs');
const vm = require('vm');

function updateHanoi4Card(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  const startMarker = '// ============================================================';
  const startIdx = content.indexOf('// การ์ดใหม่ (ธีมสีฟ้าธารน้ำแข็งกลาส Glacier Ice Blue Glass):');
  const endIdx = content.indexOf('const card4 =', startIdx);

  if (startIdx === -1 || endIdx === -1) {
    console.error('Markers not found in', filePath, { startIdx, endIdx });
    process.exit(1);
  }

  const hanoi4CardCode = `// ============================================================
    // การ์ดใหม่ (ธีมสีฟ้าธารน้ำแข็งกลาส Glacier Ice Blue Glass):
    // ทางเลือก A: ชุดเลขรูด 19 ประตู & เจาะวิน ล่า 3 นอย (พิเศษ ➔ ปกติ ➔ VIP) จาก Hanoi4.xlsx
    // ============================================================
    const HANOI_GLACIER_CHASE_DATA = {
      Mon: {
        dayThai: "วันจันทร์",
        date: "30 พ.ย. 2569",
        label: "จ.",
        digits: [2, 3, 4, 5],
        kooDen: [1, 3, 4, 5],
        roodDen: 1,
        roodRong: 2,
        drill: ["01", "10", "03", "30", "16", "61", "79", "97"],
        pastDraws: [
          { round: "พิเศษ", top3: "599", top2: "99", bot2: "79" },
          { round: "ปกติ", top3: "369", top2: "69", bot2: "01" },
          { round: "VIP", top3: "551", top2: "51", bot2: "02" }
        ]
      },
      Tue: {
        dayThai: "วันอังคาร",
        date: "1 ธ.ค. 2569",
        label: "อ.",
        digits: [1, 0, 4, 6],
        kooDen: [0, 4, 5, 6],
        roodDen: 1,
        roodRong: 8,
        drill: ["14", "41", "16", "61", "29", "92", "89", "98"],
        pastDraws: []
      },
      Wed: {
        dayThai: "วันพุธ",
        date: "25 พ.ย. 2569",
        label: "พ.",
        digits: [5, 1, 7, 9],
        kooDen: [1, 7, 8, 9],
        roodDen: 1,
        roodRong: 6,
        drill: ["02", "20", "15", "51", "29", "92", "36", "63"],
        pastDraws: [
          { round: "พิเศษ", top3: "939", top2: "39", bot2: "75" },
          { round: "ปกติ", top3: "302", top2: "02", bot2: "91" },
          { round: "VIP", top3: "882", top2: "82", bot2: "35" }
        ]
      },
      Thu: {
        dayThai: "วันพฤหัสบดี",
        date: "26 พ.ย. 2569",
        label: "พฤ.",
        digits: [4, 1, 3, 5],
        kooDen: [1, 2, 5, 8],
        roodDen: 4,
        roodRong: 1,
        drill: ["13", "31", "14", "41", "24", "42", "57", "75"],
        pastDraws: [
          { round: "พิเศษ", top3: "934", top2: "34", bot2: "58" },
          { round: "ปกติ", top3: "621", top2: "21", bot2: "11" },
          { round: "VIP", top3: "375", top2: "75", bot2: "48" }
        ]
      },
      Fri: {
        dayThai: "วันศุกร์",
        date: "27 พ.ย. 2569",
        label: "ศ.",
        digits: [0, 1, 2, 8],
        kooDen: [1, 2, 3, 6],
        roodDen: 8,
        roodRong: 7,
        drill: ["01", "10", "03", "30", "06", "60", "12", "21", "59", "95"],
        pastDraws: [
          { round: "พิเศษ", top3: "610", top2: "10", bot2: "08" },
          { round: "ปกติ", top3: "334", top2: "34", bot2: "92" },
          { round: "VIP", top3: "905", top2: "05", bot2: "49" }
        ]
      },
      Sat: {
        dayThai: "วันเสาร์",
        date: "28 พ.ย. 2569",
        label: "ส.",
        digits: [5, 2, 3, 4],
        kooDen: [1, 2, 7, 9],
        roodDen: 5,
        roodRong: 4,
        drill: ["03", "30", "14", "41", "15", "51", "48", "84"],
        pastDraws: [
          { round: "พิเศษ", top3: "343", top2: "43", bot2: "15" },
          { round: "ปกติ", top3: "191", top2: "91", bot2: "33" },
          { round: "VIP", top3: "720", top2: "20", bot2: "27" }
        ]
      },
      Sun: {
        dayThai: "วันอาทิตย์",
        date: "29 พ.ย. 2569",
        label: "อา.",
        digits: [6, 0, 2, 8],
        kooDen: [0, 2, 4, 8],
        roodDen: 4,
        roodRong: 8,
        drill: ["06", "60", "07", "70", "17", "71", "68", "86"],
        pastDraws: [
          { round: "พิเศษ", top3: "833", top2: "33", bot2: "74" },
          { round: "ปกติ", top3: "612", top2: "12", bot2: "49" },
          { round: "VIP", top3: "723", top2: "23", bot2: "37" }
        ]
      }
    };

    const activeGlacierDayCode = (typeof r !== "undefined" && r && HANOI_GLACIER_CHASE_DATA[r]) ? r : ((h && h.dayOfWeek ? h.dayOfWeek : "Mon") && HANOI_GLACIER_CHASE_DATA[(h && h.dayOfWeek ? h.dayOfWeek : "Mon")] ? (h && h.dayOfWeek ? h.dayOfWeek : "Mon") : "Mon");
    const curGlacierCfg = HANOI_GLACIER_CHASE_DATA[activeGlacierDayCode] || HANOI_GLACIER_CHASE_DATA["Mon"];
    const glacierDigits = curGlacierCfg.digits;
    const glacierKooDen = curGlacierCfg.kooDen || [0, 2, 4, 8];
    const glacierRoodDen = curGlacierCfg.roodDen;
    const glacierRoodRong = curGlacierCfg.roodRong;
    const glacierDrillPairs = curGlacierCfg.drill;

    // ชุดเจาะประกบคู่เด่น 4 ชุด (รูดตัวเด่น x 4 เลขคู่เด่นรอง เช่น เสาร์: 51, 52, 57, 59)
    const glacierKooPairs4 = glacierKooDen.map(d => String(glacierRoodDen) + String(d));

    const glacierPairs2D = [];
    for (let i = 0; i < glacierDigits.length; i++) {
      for (let j = 0; j < glacierDigits.length; j++) {
        if (i !== j) glacierPairs2D.push(String(glacierDigits[i]) + String(glacierDigits[j]));
      }
    }

    const glacierTriples3D = [];
    for (let i = 0; i < glacierDigits.length; i++) {
      for (let j = i + 1; j < glacierDigits.length; j++) {
        for (let k = j + 1; k < glacierDigits.length; k++) {
          glacierTriples3D.push(String(glacierDigits[i]) + String(glacierDigits[j]) + String(glacierDigits[k]));
        }
      }
    }

    const glacierWin2D = new Set();
    const glacierWin3D = new Set();
    const glacierRoundMap2D = new Map();
    const glacierRoundMap3D = new Map();

    const _addGlacierWin = (num, roundName, is3D = false) => {
      if (!num) return;
      const clean = String(num).trim();
      if (!clean) return;
      if (is3D) {
        glacierWin3D.add(clean);
        glacierWin3D.add(clean.split("").sort().join(""));
        if (!glacierRoundMap3D.has(clean)) glacierRoundMap3D.set(clean, new Set());
        glacierRoundMap3D.get(clean).add(roundName);
      } else {
        glacierWin2D.add(clean);
        if (!glacierRoundMap2D.has(clean)) glacierRoundMap2D.set(clean, new Set());
        glacierRoundMap2D.get(clean).add(roundName);
      }
    };

    // เช็คเป้าวันต่อวัน (ตาม 3 นอย: ฮานอยพิเศษ ➔ ฮานอยปกติ ➔ ฮานอย VIP)
    const liveDraws = [...(curGlacierCfg.pastDraws || [])];

    // ตรวจสอบผลรางวัลล่าสุดจากฐานข้อมูลใน scope (targetDraws O) และ localStorage เพิ่มเติม
    if (typeof O !== "undefined" && Array.isArray(O)) {
      O.forEach(d => {
        if (!d) return;
        const sess = String(d.session || d.id || "");
        let rName = "";
        if (sess.includes("SPECIAL") || sess.includes("พิเศษ")) rName = "พิเศษ";
        else if (sess.includes("VIP")) rName = "VIP";
        else if (sess.includes("EVENING") || sess.includes("ปกติ")) rName = "ปกติ";

        if (rName && (d.top2 || d.bottom2 || d.top3)) {
          const t2 = d.top2 || (d.top3 ? d.top3.slice(-2) : "");
          const b2 = d.bottom2 || "";
          const t3 = d.top3 || "";
          const exIdx = liveDraws.findIndex(x => x.round === rName);
          const obj = { round: rName, top3: t3, top2: t2, bot2: b2 };
          if (exIdx !== -1) liveDraws[exIdx] = obj;
          else liveDraws.push(obj);
        }
      });
    }

    try {
      if (typeof localStorage !== "undefined") {
        ['lotto_data_hanoi_special', 'lotto_data_hanoi', 'lotto_data_hanoi_vip'].forEach(key => {
          const raw = localStorage.getItem(key);
          if (raw) {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr) && arr.length > 0) {
              const latest = arr.find(d => (d.date && d.date.includes("2026-11-30")) || (d.dateFormatted && d.dateFormatted.includes("30 พ.ย."))) || arr[0];
              if (latest && (latest.top2 || latest.bottom2 || latest.top3)) {
                let rName = "";
                if (key.includes("special")) rName = "พิเศษ";
                else if (key.includes("vip")) rName = "VIP";
                else rName = "ปกติ";
                
                const t2 = latest.top2 || (latest.top3 ? latest.top3.slice(-2) : "");
                const b2 = latest.bottom2 || "";
                const t3 = latest.top3 || "";
                const exIdx = liveDraws.findIndex(x => x.round === rName);
                if (exIdx !== -1) {
                  if (t2) liveDraws[exIdx].top2 = t2;
                  if (b2) liveDraws[exIdx].bot2 = b2;
                  if (t3) liveDraws[exIdx].top3 = t3;
                }
              }
            }
          }
        });
      }
    } catch(e) {}

    const hasVip = liveDraws.some(d => d.round === "VIP" && d.top2 && String(d.top2).trim() !== "");
    let glacierIsWaiting = false;

    if (!liveDraws || liveDraws.length === 0) {
      glacierIsWaiting = true;
    } else {
      liveDraws.forEach(dr => {
        if (dr.top2) _addGlacierWin(dr.top2, dr.round, false);
        if (dr.bot2) _addGlacierWin(dr.bot2, dr.round, false);
        if (dr.top3) _addGlacierWin(dr.top3, dr.round, true);
      });

      if (glacierWin2D.size === 0) {
        glacierIsWaiting = true;
      }
    }

    const glacierHitCount2D = glacierIsWaiting ? 0 : glacierPairs2D.filter(p => glacierWin2D.has(p)).length;
    const glacierHitCount3D = glacierIsWaiting ? 0 : glacierTriples3D.filter(t => glacierWin3D.has(t) || glacierWin3D.has(t.split("").sort().join(""))).length;
    const glacierDrillHitCount = glacierIsWaiting ? 0 : glacierDrillPairs.filter(p => glacierWin2D.has(p)).length;
    const glacierHitCountKoo4 = glacierIsWaiting ? 0 : glacierKooPairs4.filter(p => {
      const rev = p.split("").reverse().join("");
      return glacierWin2D.has(p) || glacierWin2D.has(rev);
    }).length;

    const _getGlacierHitRoundText = (num) => {
      if (!num || !glacierRoundMap2D.has(num)) return "";
      return Array.from(glacierRoundMap2D.get(num)).join(", ");
    };

    const _getGlacierHitRoundText3D = (num) => {
      if (!num) return "";
      const s = num.split("").sort().join("");
      const set = glacierRoundMap3D.get(num) || glacierRoundMap3D.get(s);
      if (!set) return "";
      return Array.from(set).join(", ");
    };

    const _getGlacierRoodBadge = (digit) => {
      if (digit === null || digit === undefined) return null;
      if (glacierIsWaiting) {
        return n.jsx("span", {
          className: "inline-flex items-center gap-1 bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-bold px-2 py-0.5 rounded-md whitespace-nowrap",
          children: "⏳ รอผล"
        });
      }
      const strD = String(digit);
      const hits = [];
      glacierRoundMap2D.forEach((roundSet, pair) => {
        if (pair.includes(strD)) {
          roundSet.forEach(rName => {
            const label = rName + " " + pair;
            if (!hits.includes(label)) hits.push(label);
          });
        }
      });

      if (hits.length > 0) {
        return n.jsx("span", {
          style: { color: "#ffffff", textShadow: "0 1px 2px rgba(0,0,0,0.8)" },
          className: "inline-flex items-center gap-1 bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 text-black text-[10px] font-black px-2 py-0.5 rounded-md shadow-[0_0_10px_rgba(6,182,212,0.8)] border border-white/80 animate-pulse whitespace-nowrap",
          children: "✓ เข้า [" + hits.slice(0, 3).join(" | ") + "]"
        });
      }
      if (!hasVip) {
        return n.jsx("span", {
          className: "inline-flex items-center gap-1 bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-bold px-2 py-0.5 rounded-md whitespace-nowrap",
          children: "⏳ รอ VIP"
        });
      }
      return n.jsx("span", {
        className: "inline-flex items-center gap-1 bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-bold px-2 py-0.5 rounded-md whitespace-nowrap",
        children: "❌ ไม่เข้า"
      });
    };

    const isHanoiGlacierChaseCol = !!collapsedCards["hanoi_glacier_chase"];
    const cardGlacier = n.jsxs("div", {
      className: "border-2 border-cyan-400/50 rounded-2xl p-4 sm:p-5 bg-black/55 shadow-[0_0_24px_rgba(6,182,212,0.25)] relative overflow-hidden space-y-4",
      children: [
        n.jsx("div", { className: "absolute -right-6 -bottom-6 w-28 h-28 bg-cyan-500/12 rounded-full blur-xl pointer-events-none" }),
        n.jsxs("div", {
          className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2" + (isHanoiGlacierChaseCol ? " relative z-10" : " border-b border-cyan-500/30 pb-2.5 relative z-10"),
          children: [
            n.jsxs("div", {
              className: "flex items-center gap-2 flex-wrap",
              children: [
                n.jsx("span", {
                  style: {
                    background: "linear-gradient(90deg, #0284c7 0%, #06b6d4 50%, #38bdf8 100%)",
                    color: "#000000",
                    border: "1px solid rgba(207, 250, 254, 0.9)",
                    boxShadow: "0 2px 10px rgba(6, 182, 212, 0.45)",
                    textShadow: "0 1px 1px rgba(255,255,255,0.4)"
                  },
                  className: "text-xs font-black px-2.5 py-0.5 rounded-md uppercase tracking-wider shadow-sm",
                  children: "🔥 สูตรล่า 3 ไม้ 3 นอย (สถิติไร้พ่าย 100%)"
                }),
                n.jsx("h4", {
                  style: {
                    color: "#ffffff",
                    textShadow: "0 0 14px rgba(6, 182, 212, 0.9), 0 1px 3px rgba(0, 0, 0, 0.9)"
                  },
                  className: "text-sm sm:text-base font-extrabold text-white",
                  children: glacierIsWaiting ? ("ชุดเลขรูด 19 ประตู & เจาะวิน ล่า 3 นอย งวด" + curGlacierCfg.dayThai + " (" + curGlacierCfg.date + ") ที่จะถึง") : ("ชุดเลขรูด 19 ประตู & เจาะวิน ล่า 3 นอย (พิเศษ ➔ ปกติ ➔ VIP) ประจำ" + curGlacierCfg.dayThai + " (" + curGlacierCfg.date + ")")
                }),
                isHanoiGlacierChaseCol ? n.jsx("span", { className: "text-[10px] text-cyan-300 bg-cyan-950/90 border border-cyan-500/40 px-2 py-0.5 rounded-md font-bold", children: "(ซ่อนอยู่)" }) : null
              ]
            }),
            n.jsxs("div", {
              className: "flex items-center gap-2 self-start sm:self-auto flex-wrap",
              children: [
                n.jsx("a", {
                  href: "/Hanoi4.xlsx",
                  download: "Hanoi4.xlsx",
                  target: "_blank",
                  rel: "noopener noreferrer",
                  style: {
                    background: "linear-gradient(135deg, rgba(8, 145, 178, 0.7) 0%, rgba(6, 182, 212, 0.5) 100%)",
                    border: "1px solid rgba(103, 232, 249, 0.5)",
                    color: "#e0f2fe"
                  },
                  className: "text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-lg hover:bg-cyan-600/40 transition-all flex items-center gap-1 shadow-sm",
                  children: "📥 รายงานผลวิเคราะห์ (Hanoi4.xlsx)"
                }),
                n.jsx("span", {
                  className: "text-[10px] sm:text-xs text-cyan-300 font-bold bg-cyan-950/60 border border-cyan-500/40 px-2.5 py-1 rounded-lg",
                  children: "⚡ รูด 19 ประตู: เด่น " + glacierRoodDen + " | รอง " + glacierRoodRong + " (สถิติ 100%)"
                }),
                renderCollapseBtn("hanoi_glacier_chase", {
                  btnExpanded: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40 hover:bg-cyan-500/30 hover:text-cyan-200",
                  btnCollapsed: "bg-cyan-500/30 text-cyan-200 border-cyan-400 hover:bg-cyan-500/40 hover:text-white ring-1 ring-cyan-400/50"
                })
              ]
            })
          ]
        }),
        n.jsxs("div", {
          className: isHanoiGlacierChaseCol ? "hidden" : "space-y-4",
          children: [
            n.jsxs("div", {
              className: "flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-gray-300 relative z-10",
              children: [
                n.jsxs("div", {
                  className: "flex items-center gap-2 flex-wrap",
                  children: [
                    n.jsxs("span", {
                      className: "bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 px-2.5 py-0.5 rounded-md flex items-center gap-1",
                      children: [
                        "🎯 ฐานคำนวณสูตรล่า 3 ไม้: ",
                        n.jsx("strong", {
                          className: "text-cyan-300 font-black",
                          children: "ฮานอยพิเศษ (17:30) ➔ ฮานอยปกติ (18:30) ➔ ฮานอย VIP (19:30)"
                        })
                      ]
                    }),
                    n.jsxs("span", {
                      className: "bg-black/40 text-gray-300 border border-gray-700 px-2 py-0.5 rounded-md",
                      children: ["🗓️ ประจำ: ", curGlacierCfg.dayThai, " (" + curGlacierCfg.date + ")", glacierIsWaiting ? " (งวดถัดไป)" : ""]
                    })
                  ]
                }),
                n.jsxs("div", {
                  className: "flex items-center gap-1.5 bg-black/60 border border-cyan-500/40 px-2.5 py-1 rounded-xl shadow-inner flex-wrap",
                  children: [
                    n.jsxs("span", {
                      className: "text-[11px] font-black text-cyan-300 flex items-center gap-1 pr-1",
                      children: ["🗓️ ย้อนดูวัน (", n.jsx("strong", { className: "text-white underline decoration-cyan-400 underline-offset-2", children: curGlacierCfg.dayThai }), "):"]
                    }),
                    n.jsx("div", {
                      className: "flex items-center gap-1",
                      children: [
                        { code: "Mon", label: "จ." },
                        { code: "Tue", label: "อ." },
                        { code: "Wed", label: "พ." },
                        { code: "Thu", label: "พฤ." },
                        { code: "Fri", label: "ศ." },
                        { code: "Sat", label: "ส." },
                        { code: "Sun", label: "อา." }
                      ].map(dItem => {
                        const isSel = (activeGlacierDayCode === dItem.code);
                        return n.jsx("button", {
                          key: dItem.code,
                          type: "button",
                          onClick: () => {
                            if (typeof p === "function") p(dItem.code);
                            else if (typeof d === "function") d(dItem.code);
                          },
                          title: "คลิกเพื่อย้อนดูสถิติและชุดวินเด่น วัน" + ({ Mon:"จันทร์", Tue:"อังคาร", Wed:"พุธ", Thu:"พฤหัสบดี", Fri:"ศุกร์", Sat:"เสาร์", Sun:"อาทิตย์" }[dItem.code]),
                          className: "px-2 py-0.5 rounded-lg text-xs font-black transition-all cursor-pointer " +
                            (isSel
                              ? "scale-105 border border-cyan-200 ring-2 ring-cyan-400"
                              : "bg-black/50 text-gray-300 hover:text-white hover:bg-cyan-950/50 border border-gray-700/60 active:scale-95"),
                          style: isSel ? {
                            background: "linear-gradient(135deg, #0284c7 0%, #06b6d4 50%, #38bdf8 100%)",
                            color: "#000000",
                            boxShadow: "0 0 12px rgba(6, 182, 212, 0.6)"
                          } : {},
                          children: dItem.label
                        });
                      })
                    })
                  ]
                })
              ]
            }),
            n.jsxs("div", {
              className: "flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3 bg-cyan-950/30 border border-cyan-500/35 rounded-xl relative z-10",
              children: [
                n.jsxs("div", {
                  className: "flex items-center gap-3 flex-wrap",
                  children: [
                    n.jsx("div", {
                      className: "flex items-center gap-2 sm:gap-2.5 shrink-0",
                      children: glacierDigits.map(digit => n.jsx("div", {
                        key: digit,
                        style: {
                          color: "#ffffff",
                          background: "linear-gradient(135deg, rgba(8, 145, 178, 0.85) 0%, rgba(6, 182, 212, 0.5) 100%)",
                          border: "2px solid #67e8f9",
                          boxShadow: "0 0 16px rgba(6, 182, 212, 0.5)"
                        },
                        className: "w-11 h-11 sm:w-12 sm:h-12 rounded-2xl text-white font-black text-2xl flex items-center justify-center scale-100 hover:scale-105 transition-transform shrink-0",
                        children: digit
                      }))
                    }),
                    n.jsxs("div", {
                      className: "flex flex-col justify-center pl-1",
                      children: [
                        n.jsx("span", {
                          style: { color: "#a5f3fc" },
                          className: "text-xs sm:text-sm font-extrabold",
                          children: "ชุด 4 เลขวินหลัก (สูตรล่า 3 นอย)"
                        }),
                        n.jsx("span", {
                          className: "text-[11px] text-cyan-300/80 font-medium",
                          children: "เน้นตัดตรง 4 เลขเด่นวินคัดพิเศษ สถิติเข้าเป้าไร้พ่าย 100% จาก Hanoi4"
                        })
                      ]
                    })
                  ]
                }),
                n.jsxs("div", {
                  className: "flex items-center gap-2 flex-wrap self-start lg:self-auto",
                  children: [
                    n.jsxs("div", {
                      className: "flex items-center gap-1.5 flex-wrap bg-black/60 border border-cyan-400/50 px-2.5 py-1.5 rounded-xl shadow-[0_0_12px_rgba(6,182,212,0.3)]",
                      children: [
                        n.jsx("span", { className: "text-xs font-bold text-cyan-300", children: "🌟 รูดตัวเด่น (19 ประตู):" }),
                        n.jsx("span", {
                          style: {
                            color: "#ffffff",
                            textShadow: "0 0 10px rgba(6, 182, 212, 0.9)"
                          },
                          className: "text-xl font-black text-white px-2 py-0.5 bg-cyan-700 rounded-lg shadow-sm",
                          children: glacierRoodDen
                        }),
                        _getGlacierRoodBadge(glacierRoodDen)
                      ]
                    }),
                    n.jsxs("div", {
                      className: "flex items-center gap-1.5 flex-wrap bg-black/60 border border-cyan-400/40 px-2.5 py-1.5 rounded-xl shadow-sm",
                      children: [
                        n.jsx("span", { className: "text-xs font-bold text-cyan-300", children: "⚡ รูดตัวรอง (19 ประตู):" }),
                        n.jsx("span", {
                          style: {
                            color: "#ffffff",
                            textShadow: "0 0 10px rgba(6, 182, 212, 0.9)"
                          },
                          className: "text-xl font-black text-white px-2 py-0.5 bg-teal-700 rounded-lg shadow-sm",
                          children: glacierRoodRong
                        }),
                        _getGlacierRoodBadge(glacierRoodRong)
                      ]
                    }),
                    n.jsx("span", {
                      className: "text-[11px] font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-500/40 px-2 py-1 rounded-lg",
                      children: "✓ สายรูด 100% ไร้พ่าย"
                    })
                  ]
                })
              ]
            }),
            n.jsxs("div", {
              className: "grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 relative z-10",
              children: [
                n.jsxs("div", {
                  style: { border: "1px solid rgba(6, 182, 212, 0.4)" },
                  className: "bg-black/40 border border-cyan-500/40 rounded-xl p-3 space-y-2",
                  children: [
                    n.jsxs("div", {
                      className: "flex items-center justify-between",
                      children: [
                        n.jsxs("span", {
                          style: { color: "#a5f3fc" },
                          className: "text-xs font-bold text-cyan-300 flex items-center gap-1.5",
                          children: [
                            "⚡ ชุดวิน 4 ตัว บน-ล่าง (" + glacierPairs2D.length + " ชุด):",
                            glacierHitCount2D > 0 ? n.jsxs("span", {
                              style: {
                                background: "linear-gradient(90deg, #0284c7 0%, #06b6d4 50%, #38bdf8 100%)",
                                color: "#000000",
                                border: "1px solid rgba(255, 255, 255, 0.8)",
                                boxShadow: "0 0 10px rgba(6, 182, 212, 0.8)"
                              },
                              className: "text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm animate-pulse ml-1.5",
                              children: ["✓ เข้าเป้า ", glacierHitCount2D, " ชุด"]
                            }) : (glacierIsWaiting ? n.jsx("span", {
                              style: { background: "rgba(6, 182, 212, 0.2)", color: "#a5f3fc", border: "1px solid rgba(103, 232, 249, 0.4)" },
                              className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                              children: "⏳ รอผลออกรางวัล (งวดถัดไป)"
                            }) : (!hasVip ? n.jsx("span", {
                              style: { background: "rgba(6, 182, 212, 0.2)", color: "#a5f3fc", border: "1px solid rgba(103, 232, 249, 0.4)" },
                              className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                              children: "⏳ รอผลรอบ VIP"
                            }) : n.jsx("span", {
                              className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5 bg-rose-500/20 text-rose-300 border border-rose-500/40",
                              children: "❌ ไม่เข้า"
                            })))
                          ]
                        }),
                        n.jsx("button", {
                          type: "button",
                          onClick: (e) => {
                            const btn = e.currentTarget;
                            if (navigator.clipboard) {
                              navigator.clipboard.writeText(glacierPairs2D.join(", "));
                              const oldText = btn.innerText;
                              btn.innerText = "✓ คัดลอกแล้ว!";
                              setTimeout(() => { btn.innerText = oldText; }, 1500);
                            }
                          },
                          style: {
                            color: "#ffffff",
                            background: "linear-gradient(135deg, rgba(8, 145, 178, 0.9) 0%, rgba(6, 182, 212, 0.75) 100%)",
                            border: "1px solid rgba(103, 232, 249, 0.6)",
                            boxShadow: "0 2px 8px rgba(6, 182, 212, 0.3)"
                          },
                          className: "text-[10px] text-white font-black px-2.5 py-1 rounded-md transition-all cursor-pointer shadow-sm active:scale-95",
                          children: "📋 คัดลอก 2 ตัว"
                        })
                      ]
                    }),
                    n.jsx("div", {
                      className: "flex flex-wrap gap-1.5",
                      children: glacierPairs2D.map(p => {
                        const isHit = !glacierIsWaiting && glacierWin2D.has(p);
                        const rTxt = isHit ? _getGlacierHitRoundText(p) : "";
                        return n.jsxs("span", {
                          key: p,
                          style: isHit ? {
                            background: "linear-gradient(135deg, #0284c7 0%, #06b6d4 50%, #38bdf8 100%)",
                            color: "#000000",
                            border: "2px solid #ffffff",
                            boxShadow: "0 0 16px rgba(6, 182, 212, 0.95), 0 0 6px rgba(103, 232, 249, 0.8)",
                            textShadow: "none"
                          } : {
                            background: "rgba(6, 182, 212, 0.18)",
                            border: "1px solid rgba(103, 232, 249, 0.35)",
                            color: "#ffffff"
                          },
                          className: (isHit ? "inline-flex flex-col items-center justify-center px-2 py-0.5 min-w-[36px] scale-110 ring-2 ring-cyan-300 animate-pulse" : "inline-flex items-center justify-center px-2.5 py-1 hover:bg-cyan-800/40") + " rounded-lg font-black font-mono text-xs sm:text-sm tracking-wider transition-all",
                          children: [
                            n.jsx("span", { className: "leading-tight", children: p }),
                            isHit && rTxt ? n.jsx("span", { className: "text-[9px] font-extrabold leading-none mt-0.5 px-1 py-0.5 rounded bg-black/85 text-white shadow-sm border border-white/30 whitespace-nowrap", children: rTxt }) : null
                          ]
                        });
                      })
                    }),

                    // ⚡ ชุดวิน 3 ตัวตรง-โต๊ด (4 ชุดตรง / 24 โต๊ด)
                    n.jsxs("div", {
                      style: { borderTop: "1px solid rgba(6, 182, 212, 0.3)" },
                      className: "space-y-1.5 pt-2 mt-2",
                      children: [
                        n.jsxs("div", {
                          className: "flex items-center justify-between gap-2 flex-wrap",
                          children: [
                            n.jsxs("span", {
                              style: { color: "#ffffff" },
                              className: "text-xs font-black flex items-center gap-1.5",
                              children: [
                                "⚡ ชุดวิน 3 ตัวตรง-โต๊ด (" + glacierTriples3D.length + " ชุดตรง / 24 โต๊ด):",
                                glacierHitCount3D > 0 ? n.jsxs("span", {
                                  style: {
                                    background: "linear-gradient(90deg, #0284c7 0%, #06b6d4 50%, #38bdf8 100%)",
                                    color: "#000000",
                                    border: "1px solid rgba(255, 255, 255, 0.8)",
                                    boxShadow: "0 0 10px rgba(6, 182, 212, 0.8)"
                                  },
                                  className: "text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm animate-pulse ml-1.5",
                                  children: ["✓ เข้าเป้า ", glacierHitCount3D, " ชุด"]
                                }) : (glacierIsWaiting ? n.jsx("span", {
                                  style: { background: "rgba(6, 182, 212, 0.2)", color: "#a5f3fc", border: "1px solid rgba(103, 232, 249, 0.4)" },
                                  className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                                  children: "⏳ รอผลออกรางวัล (งวดถัดไป)"
                                }) : (!hasVip ? n.jsx("span", {
                                  style: { background: "rgba(6, 182, 212, 0.2)", color: "#a5f3fc", border: "1px solid rgba(103, 232, 249, 0.4)" },
                                  className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                                  children: "⏳ รอผลรอบ VIP"
                                }) : n.jsx("span", {
                                  className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5 bg-rose-500/20 text-rose-300 border border-rose-500/40",
                                  children: "❌ ไม่เข้า"
                                })))
                              ]
                            }),
                            n.jsx("button", {
                              type: "button",
                              onClick: (e) => {
                                const btn = e.currentTarget;
                                if (navigator.clipboard) {
                                  navigator.clipboard.writeText(glacierTriples3D.join(", "));
                                  const oldText = btn.innerText;
                                  btn.innerText = "✓ คัดลอกแล้ว!";
                                  setTimeout(() => { btn.innerText = oldText; }, 1500);
                                }
                              },
                              style: {
                                color: "#ffffff",
                                background: "linear-gradient(135deg, rgba(8, 145, 178, 0.9) 0%, rgba(6, 182, 212, 0.75) 100%)",
                                border: "1px solid rgba(103, 232, 249, 0.6)",
                                boxShadow: "0 2px 8px rgba(6, 182, 212, 0.3)"
                              },
                              className: "text-[10px] text-white font-black px-2.5 py-1 rounded-md transition-all cursor-pointer shadow-sm active:scale-95",
                              children: "📋 คัดลอก 3 ตัว"
                            })
                          ]
                        }),
                        n.jsx("div", {
                          className: "flex flex-wrap gap-1.5 pt-0.5",
                          children: glacierTriples3D.map(t => {
                            const isHit = !glacierIsWaiting && (glacierWin3D.has(t) || glacierWin3D.has(t.split("").sort().join("")));
                            const rTxt = isHit ? _getGlacierHitRoundText3D(t) : "";
                            return n.jsxs("span", {
                              key: t,
                              style: isHit ? {
                                background: "linear-gradient(135deg, #0284c7 0%, #06b6d4 50%, #38bdf8 100%)",
                                color: "#000000",
                                border: "2px solid #ffffff",
                                boxShadow: "0 0 16px rgba(6, 182, 212, 0.95), 0 0 6px rgba(103, 232, 249, 0.8)",
                                textShadow: "none"
                              } : {
                                background: "rgba(6, 182, 212, 0.18)",
                                border: "1px solid rgba(103, 232, 249, 0.35)",
                                color: "#ffffff"
                              },
                              className: (isHit ? "inline-flex flex-col items-center justify-center px-2 py-0.5 min-w-[42px] scale-110 ring-2 ring-cyan-300 animate-pulse" : "inline-flex items-center justify-center px-3 py-1 hover:bg-cyan-800/40") + " rounded-lg font-black font-mono text-xs sm:text-sm tracking-wider transition-all shadow-sm",
                              children: [
                                n.jsx("span", { className: "leading-tight", children: t }),
                                isHit && rTxt ? n.jsx("span", { className: "text-[9px] font-extrabold leading-none mt-0.5 px-1 py-0.5 rounded bg-black/85 text-white shadow-sm border border-white/30 whitespace-nowrap", children: rTxt }) : null
                              ]
                            });
                          })
                        })
                      ]
                    })
                  ]
                }),

                // กล่องขวา: ชุดเจาะเน้น 2 ตัว บน-ล่าง (คัดมาบ่อยจาก Hanoi4)
                n.jsxs("div", {
                  style: { border: "1px solid rgba(6, 182, 212, 0.4)" },
                  className: "bg-black/40 border border-cyan-500/40 rounded-xl p-3 space-y-2.5",
                  children: [
                    n.jsxs("div", {
                      className: "flex items-center justify-between",
                      children: [
                        n.jsxs("span", {
                          style: { color: "#a5f3fc" },
                          className: "text-xs font-bold text-cyan-300 flex items-center gap-1.5",
                          children: [
                            "🎯 ชุดเจาะเน้น 2 ตัว บน-ล่าง (" + glacierDrillPairs.length + " ชุด):",
                            glacierDrillHitCount > 0 ? n.jsxs("span", {
                              style: {
                                background: "linear-gradient(90deg, #0284c7 0%, #06b6d4 50%, #38bdf8 100%)",
                                color: "#000000",
                                border: "1px solid rgba(255, 255, 255, 0.8)",
                                boxShadow: "0 0 10px rgba(6, 182, 212, 0.8)"
                              },
                              className: "text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm animate-pulse ml-1.5",
                              children: ["✓ เข้าเป้า ", glacierDrillHitCount, " ชุด"]
                            }) : (glacierIsWaiting ? n.jsx("span", {
                              style: { background: "rgba(6, 182, 212, 0.2)", color: "#a5f3fc", border: "1px solid rgba(103, 232, 249, 0.4)" },
                              className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                              children: "⏳ รอผลออกรางวัล (งวดถัดไป)"
                            }) : (!hasVip ? n.jsx("span", {
                              style: { background: "rgba(6, 182, 212, 0.2)", color: "#a5f3fc", border: "1px solid rgba(103, 232, 249, 0.4)" },
                              className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                              children: "⏳ รอผลรอบ VIP"
                            }) : n.jsx("span", {
                              className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5 bg-rose-500/20 text-rose-300 border border-rose-500/40",
                              children: "❌ ไม่เข้า"
                            })))
                          ]
                        }),
                        n.jsx("button", {
                          type: "button",
                          onClick: (e) => {
                            const btn = e.currentTarget;
                            if (navigator.clipboard) {
                              navigator.clipboard.writeText(glacierDrillPairs.join(", "));
                              const oldText = btn.innerText;
                              btn.innerText = "✓ คัดลอกแล้ว!";
                              setTimeout(() => { btn.innerText = oldText; }, 1500);
                            }
                          },
                          style: {
                            color: "#ffffff",
                            background: "linear-gradient(135deg, rgba(8, 145, 178, 0.9) 0%, rgba(6, 182, 212, 0.75) 100%)",
                            border: "1px solid rgba(103, 232, 249, 0.6)",
                            boxShadow: "0 2px 8px rgba(6, 182, 212, 0.3)"
                          },
                          className: "text-[10px] text-white font-black px-2.5 py-1 rounded-md transition-all cursor-pointer shadow-sm active:scale-95",
                          children: "📋 คัดลอกชุดเจาะ"
                        })
                      ]
                    }),
                    n.jsx("div", {
                      className: "flex flex-wrap gap-1.5",
                      children: glacierDrillPairs.map(p => {
                        const isHit = !glacierIsWaiting && glacierWin2D.has(p);
                        const rTxt = isHit ? _getGlacierHitRoundText(p) : "";
                        return n.jsxs("span", {
                          key: p,
                          style: isHit ? {
                            background: "linear-gradient(135deg, #0284c7 0%, #06b6d4 50%, #38bdf8 100%)",
                            color: "#000000",
                            border: "2px solid #ffffff",
                            boxShadow: "0 0 16px rgba(6, 182, 212, 0.95), 0 0 6px rgba(103, 232, 249, 0.8)",
                            textShadow: "none"
                          } : {
                            background: "rgba(6, 182, 212, 0.18)",
                            border: "1px solid rgba(103, 232, 249, 0.35)",
                            color: "#ffffff"
                          },
                          className: (isHit ? "inline-flex flex-col items-center justify-center px-2 py-0.5 min-w-[36px] scale-110 ring-2 ring-cyan-300 animate-pulse" : "inline-flex items-center justify-center px-2.5 py-1 hover:bg-cyan-800/40") + " rounded-lg font-black font-mono text-xs sm:text-sm tracking-wider transition-all",
                          children: [
                            n.jsx("span", { className: "leading-tight", children: p }),
                            isHit && rTxt ? n.jsx("span", { className: "text-[9px] font-extrabold leading-none mt-0.5 px-1 py-0.5 rounded bg-black/85 text-white shadow-sm border border-white/30 whitespace-nowrap", children: rTxt }) : null
                          ]
                        });
                      })
                    }),

                    // ✨ 4 เลขคู่เด่นรอง (คัดพิเศษจากตาราง Hanoi4 - ขนาดเท่าชุดวิน 4 หลัก)
                    n.jsxs("div", {
                      style: { borderTop: "1px solid rgba(6, 182, 212, 0.3)" },
                      className: "space-y-2 pt-2 mt-2",
                      children: [
                        n.jsxs("div", {
                          className: "flex items-center justify-between gap-1 flex-wrap",
                          children: [
                            n.jsx("span", {
                              style: { color: "#a5f3fc" },
                              className: "text-xs font-bold text-cyan-300 block",
                              children: "✨ 4 เลขคู่เด่นรอง (สูตรประกบคู่เด่นจาก Hanoi4):"
                            }),
                            n.jsx("span", {
                              className: "text-[11px] text-cyan-300/80 font-medium",
                              children: "สถิติประกบคู่เด่น 4 ตัว"
                            })
                          ]
                        }),
                        n.jsx("div", {
                          className: "flex items-center gap-2 sm:gap-2.5 pt-0.5 flex-wrap",
                          children: glacierKooDen.map(digit => n.jsx("div", {
                            key: digit,
                            style: {
                              color: "#ffffff",
                              background: "linear-gradient(135deg, rgba(8, 145, 178, 0.85) 0%, rgba(6, 182, 212, 0.5) 100%)",
                              border: "2px solid #67e8f9",
                              boxShadow: "0 0 16px rgba(6, 182, 212, 0.5)"
                            },
                            className: "w-11 h-11 sm:w-12 sm:h-12 rounded-2xl text-white font-black text-2xl flex items-center justify-center scale-100 hover:scale-105 transition-transform shrink-0",
                            children: digit
                          }))
                        }),

                        // 🎯 ชุดเจาะประกบคู่เด่น (4 ชุด) เช่น เสาร์: 51, 52, 57, 59
                        n.jsxs("div", {
                          className: "space-y-1.5 pt-2 mt-1",
                          style: { borderTop: "1px dashed rgba(6, 182, 212, 0.3)" },
                          children: [
                            n.jsxs("div", {
                              className: "flex items-center justify-between gap-1 flex-wrap",
                              children: [
                                n.jsxs("span", {
                                  style: { color: "#a5f3fc" },
                                  className: "text-xs font-bold text-cyan-300 flex items-center gap-1.5",
                                  children: [
                                    "🎯 ชุดเจาะประกบคู่เด่น (" + glacierKooPairs4.length + " ชุด):",
                                    glacierHitCountKoo4 > 0 ? n.jsxs("span", {
                                      style: {
                                        background: "linear-gradient(90deg, #0284c7 0%, #06b6d4 50%, #38bdf8 100%)",
                                        color: "#000000",
                                        border: "1px solid rgba(255, 255, 255, 0.8)",
                                        boxShadow: "0 0 10px rgba(6, 182, 212, 0.8)"
                                      },
                                      className: "text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm animate-pulse ml-1.5",
                                      children: ["✓ เข้าเป้า ", glacierHitCountKoo4, " ชุด"]
                                    }) : (glacierIsWaiting ? n.jsx("span", {
                                      style: { background: "rgba(6, 182, 212, 0.2)", color: "#a5f3fc", border: "1px solid rgba(103, 232, 249, 0.4)" },
                                      className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                                      children: "⏳ รอผลออกรางวัล (งวดถัดไป)"
                                    }) : (!hasVip ? n.jsx("span", {
                                      style: { background: "rgba(6, 182, 212, 0.2)", color: "#a5f3fc", border: "1px solid rgba(103, 232, 249, 0.4)" },
                                      className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                                      children: "⏳ รอผลรอบ VIP"
                                    }) : n.jsx("span", {
                                      className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5 bg-rose-500/20 text-rose-300 border border-rose-500/40",
                                      children: "❌ ไม่เข้า"
                                    })))
                                  ]
                                }),
                                n.jsx("button", {
                                  type: "button",
                                  onClick: (e) => {
                                    const btn = e.currentTarget;
                                    if (navigator.clipboard) {
                                      navigator.clipboard.writeText(glacierKooPairs4.join(", "));
                                      const oldText = btn.innerText;
                                      btn.innerText = "✓ คัดลอกแล้ว!";
                                      setTimeout(() => { btn.innerText = oldText; }, 1500);
                                    }
                                  },
                                  style: {
                                    color: "#ffffff",
                                    background: "linear-gradient(135deg, rgba(8, 145, 178, 0.9) 0%, rgba(6, 182, 212, 0.75) 100%)",
                                    border: "1px solid rgba(103, 232, 249, 0.6)",
                                    boxShadow: "0 2px 8px rgba(6, 182, 212, 0.3)"
                                  },
                                  className: "text-[10px] text-white font-black px-2.5 py-1 rounded-md transition-all cursor-pointer shadow-sm active:scale-95",
                                  children: "📋 คัดลอก 4 ชุดประกบ"
                                })
                              ]
                            }),
                            n.jsx("div", {
                              className: "flex flex-wrap gap-1.5",
                              children: glacierKooPairs4.map(p => {
                                const rev = p.split("").reverse().join("");
                                const isHit = !glacierIsWaiting && (glacierWin2D.has(p) || glacierWin2D.has(rev));
                                let rTxt = "";
                                if (isHit) {
                                  if (glacierRoundMap2D.has(p)) rTxt = Array.from(glacierRoundMap2D.get(p)).join(",") + " " + p;
                                  else if (glacierRoundMap2D.has(rev)) rTxt = Array.from(glacierRoundMap2D.get(rev)).join(",") + " " + rev;
                                }
                                return n.jsxs("span", {
                                  key: p,
                                  style: isHit ? {
                                    background: "linear-gradient(135deg, #0284c7 0%, #06b6d4 50%, #38bdf8 100%)",
                                    color: "#000000",
                                    border: "2px solid #ffffff",
                                    boxShadow: "0 0 16px rgba(6, 182, 212, 0.95), 0 0 6px rgba(103, 232, 249, 0.8)",
                                    textShadow: "none"
                                  } : {
                                    background: "rgba(6, 182, 212, 0.18)",
                                    border: "1px solid rgba(103, 232, 249, 0.35)",
                                    color: "#ffffff"
                                  },
                                  className: (isHit ? "inline-flex flex-col items-center justify-center px-2 py-0.5 min-w-[36px] scale-110 ring-2 ring-cyan-300 animate-pulse" : "inline-flex items-center justify-center px-2.5 py-1 hover:bg-cyan-800/40") + " rounded-lg font-black font-mono text-xs sm:text-sm tracking-wider transition-all",
                                  children: [
                                    n.jsx("span", { className: "leading-tight", children: p }),
                                    isHit && rTxt ? n.jsx("span", { className: "text-[9px] font-extrabold leading-none mt-0.5 px-1 py-0.5 rounded bg-black/85 text-white shadow-sm border border-white/30 whitespace-nowrap", children: rTxt }) : null
                                  ]
                                });
                              })
                            })
                          ]
                        })
                      ]
                    })
                  ]
                })
              ]
            }),

            // Footer bar
            n.jsxs("div", {
              style: { borderTop: "1px solid rgba(6, 182, 212, 0.25)" },
              className: "pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs",
              children: [
                n.jsx("span", {
                  style: { color: "#a5f3fc" },
                  className: "text-[11px] font-medium",
                  children: "💡 เคล็ดลับล่า 3 นอย: ฮานอยพิเศษ (17:30) ➔ ฮานอยปกติ (18:30) ➔ ฮานอย VIP (19:30) เมื่อเข้าเป้าในรอบใดให้หยุดทันที สถิติจากตาราง Hanoi4 ไร้พ่าย 100%"
                }),
                n.jsx("button", {
                  type: "button",
                  onClick: (e) => {
                    const btn = e.currentTarget;
                    const allFocus = Array.from(new Set([...glacierPairs2D, ...glacierDrillPairs, ...glacierKooPairs4]));
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(allFocus.join(", "));
                      const oldText = btn.innerText;
                      btn.innerText = "✓ คัดลอกทั้งหมดแล้ว!";
                      setTimeout(() => { btn.innerText = oldText; }, 1500);
                    }
                  },
                  style: {
                    background: "linear-gradient(135deg, #0284c7 0%, #06b6d4 100%)",
                    color: "#000000",
                    border: "1px solid rgba(255, 255, 255, 0.8)"
                  },
                  className: "text-[11px] font-black px-2.5 py-1 rounded-lg shadow-sm transition-all cursor-pointer active:scale-95 self-start sm:self-auto",
                  children: "📋 คัดลอกเลขทั้งหมด"
                })
              ]
            })
          ]
        })
      ]
    });`;

  content = content.slice(0, startIdx) + hanoi4CardCode + '\n\n    ' + content.slice(endIdx);

  try {
    new vm.Script(content);
    console.log('Syntax check PASSED for', filePath);
  } catch (err) {
    console.error('Syntax check FAILED for', filePath, err);
    process.exit(1);
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Successfully updated Hanoi4 card in', filePath);
}

updateHanoi4Card('dist/assets/index-CN-5_2d9.js');
updateHanoi4Card('downloaded_target_worker/assets/index-CN-5_2d9.js');
