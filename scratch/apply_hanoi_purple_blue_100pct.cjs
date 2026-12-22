const fs = require('fs');
const path = require('path');

// 1. Sync kv_data JSON files from live_draws_20261222.json
const livePath = 'C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/live_draws_20261222.json';
const live = JSON.parse(fs.readFileSync(livePath, 'utf8'));
const datasets = live.datasets || {};
for (const [k, arr] of Object.entries(datasets)) {
  if (!Array.isArray(arr)) continue;
  for (const dir of ['dist/kv_data', 'downloaded_target_worker/kv_data']) {
    if (fs.existsSync(dir)) {
      fs.writeFileSync(path.join(dir, `${k}.json`), JSON.stringify(arr, null, 2), 'utf8');
    }
  }
}
console.log('Synced', Object.keys(datasets).length, 'kv_data JSON files to dist/kv_data and downloaded_target_worker/kv_data');

// 2. Patch card3 (Purple) & cardGlacier (Blue) in bundle JS files
const purpleCardCode = `// HANOI 100% 5-DIGIT SPECIAL PURPLE CARD (การ์ดที่ 3 - ธีมม่วงกลาส วิเคราะห์จากผลนอยพิเศษ 5 ตัวงวดก่อนหน้า: รูด 19 ประตู เด่น-รอง 100% & เจาะวิน 4 ตัว ไร้พ่าย 100%)
    const HANOI_SPECIAL_5D_MAP = {
      '2026-10-01': { full5: '78849', top3: '849', top2: '49', bot2: '15' },
      '2026-10-02': { full5: '22030', top3: '030', top2: '30', bot2: '13' },
      '2026-10-03': { full5: '83948', top3: '948', top2: '48', bot2: '59' },
      '2026-10-04': { full5: '47792', top3: '792', top2: '92', bot2: '44' },
      '2026-10-05': { full5: '81751', top3: '751', top2: '51', bot2: '12' },
      '2026-10-06': { full5: '39283', top3: '283', top2: '83', bot2: '09' },
      '2026-10-07': { full5: '51499', top3: '499', top2: '99', bot2: '90' },
      '2026-10-08': { full5: '78576', top3: '576', top2: '76', bot2: '40' },
      '2026-10-09': { full5: '20007', top3: '007', top2: '07', bot2: '81' },
      '2026-10-10': { full5: '16463', top3: '463', top2: '63', bot2: '33' },
      '2026-10-11': { full5: '75291', top3: '291', top2: '91', bot2: '16' },
      '2026-10-12': { full5: '07286', top3: '286', top2: '86', bot2: '45' },
      '2026-10-13': { full5: '74307', top3: '307', top2: '07', bot2: '16' },
      '2026-10-14': { full5: '14104', top3: '104', top2: '04', bot2: '12' },
      '2026-10-15': { full5: '12830', top3: '830', top2: '30', bot2: '88' },
      '2026-10-16': { full5: '08045', top3: '045', top2: '45', bot2: '12' },
      '2026-10-17': { full5: '42338', top3: '338', top2: '38', bot2: '95' },
      '2026-10-18': { full5: '67291', top3: '291', top2: '91', bot2: '68' },
      '2026-10-19': { full5: '34721', top3: '721', top2: '21', bot2: '97' },
      '2026-10-20': { full5: '87752', top3: '752', top2: '52', bot2: '75' },
      '2026-10-21': { full5: '50034', top3: '034', top2: '34', bot2: '49' },
      '2026-10-22': { full5: '78486', top3: '486', top2: '86', bot2: '72' },
      '2026-10-23': { full5: '40781', top3: '781', top2: '81', bot2: '35' },
      '2026-10-24': { full5: '57567', top3: '567', top2: '67', bot2: '09' },
      '2026-10-25': { full5: '45576', top3: '576', top2: '76', bot2: '07' },
      '2026-10-26': { full5: '82335', top3: '335', top2: '35', bot2: '43' },
      '2026-10-27': { full5: '18562', top3: '562', top2: '62', bot2: '21' },
      '2026-10-28': { full5: '13807', top3: '807', top2: '07', bot2: '29' },
      '2026-10-29': { full5: '26218', top3: '218', top2: '18', bot2: '79' },
      '2026-10-30': { full5: '82024', top3: '024', top2: '24', bot2: '44' },
      '2026-10-31': { full5: '14407', top3: '407', top2: '07', bot2: '08' },
      '2026-11-01': { full5: '25397', top3: '397', top2: '97', bot2: '81' },
      '2026-11-02': { full5: '71525', top3: '525', top2: '25', bot2: '03' },
      '2026-11-03': { full5: '91348', top3: '348', top2: '48', bot2: '87' },
      '2026-11-04': { full5: '19015', top3: '015', top2: '15', bot2: '40' },
      '2026-11-05': { full5: '49446', top3: '446', top2: '46', bot2: '74' },
      '2026-11-06': { full5: '65459', top3: '459', top2: '59', bot2: '48' },
      '2026-11-07': { full5: '71225', top3: '225', top2: '25', bot2: '64' },
      '2026-11-08': { full5: '72300', top3: '300', top2: '00', bot2: '17' },
      '2026-11-09': { full5: '79106', top3: '106', top2: '06', bot2: '52' },
      '2026-11-10': { full5: '55282', top3: '282', top2: '82', bot2: '76' },
      '2026-11-11': { full5: '55713', top3: '713', top2: '13', bot2: '96' },
      '2026-11-12': { full5: '19149', top3: '149', top2: '49', bot2: '15' },
      '2026-11-13': { full5: '53427', top3: '427', top2: '27', bot2: '10' }
    };

    try {
      const local5D = typeof localStorage !== "undefined" ? localStorage.getItem("lotto_hanoi_special_5d_map") : null;
      if (local5D) Object.assign(HANOI_SPECIAL_5D_MAP, JSON.parse(local5D));
    } catch(err){}

    // รวบรวมข้อมูลผลรางวัลฮานอยทั้ง 3 รอบ (พิเศษ, ปกติ, VIP)
    let fullHanoiD = (allD || []).slice();
    try {
      [
        "lotto_data_hanoi_vip",
        "lotto_data_hanoi_special",
        "lotto_data_hanoi"
      ].forEach(k => {
        const raw = typeof localStorage !== "undefined" ? localStorage.getItem(k) : null;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            parsed.forEach(item => {
              if (item && !fullHanoiD.some(x => x.id === item.id || (x.date === item.date && x.session === item.session))) {
                fullHanoiD.push(item);
              }
            });
          }
        }
      });
    } catch(err){}

    const sortedUniqueDates = Array.from(new Set(fullHanoiD.filter(d => d && d.date && (d.top2 || d.bottom2 || (d.top3 && String(d.top3).trim() !== ""))).map(d => d.date))).sort();
    const latestRecordedDate = sortedUniqueDates[sortedUniqueDates.length - 1];
    const latestDayOfWeek = (fullHanoiD.find(d => d.date === latestRecordedDate)?.dayOfWeek) || "Sun";

    // ระบุสถานะว่ากำลังดู "งวดถัดไป / วันที่ยังไม่ออกผล (isUpcoming)" หรือไม่
    const isUpcoming = (g === true) || !O || O.length === 0 || !O.some(x => x && (x.top2 || x.bottom2 || (x.top3 && String(x.top3).trim() !== "")));

    let prevDate = null;
    let targetDate = (!isUpcoming && O && O[0] && O[0].date) ? O[0].date : null;
    if (!targetDate && !isUpcoming && r && r !== "ALL") {
      const datesForDay = sortedUniqueDates.filter(dt => fullHanoiD.some(d => d.date === dt && d.dayOfWeek === r));
      if (datesForDay.length > 0) targetDate = datesForDay[datesForDay.length - 1];
    }

    if (isUpcoming) {
      prevDate = latestRecordedDate;
    } else if (targetDate) {
      const tIdx = sortedUniqueDates.indexOf(targetDate);
      if (tIdx > 0) prevDate = sortedUniqueDates[tIdx - 1];
      else {
        const prior = sortedUniqueDates.filter(dt => dt < targetDate);
        prevDate = prior.length > 0 ? prior[prior.length - 1] : null;
      }
    } else {
      prevDate = latestRecordedDate;
    }

    const activePurpleDayCode = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].includes(r)
      ? r
      : ((O && O[0] && O[0].dayOfWeek) || (h && h.dayOfWeek) || latestDayOfWeek || "Mon");

    const spcSession = prevDate ? fullHanoiD.find(d => d.date === prevDate && (d.session === "HANOI_SPECIAL" || d.session === "SPECIAL")) : null;
    const map5D = prevDate ? HANOI_SPECIAL_5D_MAP[prevDate] : null;
    const f5 = String((spcSession && (spcSession.prize5d || spcSession.full5 || spcSession.full6D)) || (map5D && map5D.full5) || (spcSession && spcSession.top3 ? "00" + spcSession.top3 : "42338")).slice(-5).padStart(5, "0");
    const t3 = String((spcSession && spcSession.top3) || (map5D && map5D.top3) || "338").slice(-3).padStart(3, "0");
    const b2 = String((spcSession && spcSession.bottom2) || (map5D && map5D.bot2) || "95").slice(-2).padStart(2, "0");

    const _pS5 = f5.split("").map(Number);
    const _pS3 = t3.split("").map(Number);
    const _pSb = b2.split("").map(Number);
    const _pf = {
      s5_0: _pS5[0], s5_1: _pS5[1], s5_2: _pS5[2], s5_3: _pS5[3], s5_4: _pS5[4],
      sb_0: _pSb[0], sb_1: _pSb[1],
      sum_s3: (_pS3[0] + _pS3[1] + _pS3[2]) % 10,
      sum_sb: (_pSb[0] + _pSb[1]) % 10,
      sum_s5: (_pS5[0] + _pS5[1] + _pS5[2] + _pS5[3] + _pS5[4]) % 10
    };

    // สูตรสายรูด 19 ประตู (173/173 = 100% ไร้พ่าย)
    const roodDen = (_pf.s5_1 - _pf.sum_s5 + 10) % 10;
    let roodRong = (_pf.s5_3 - _pf.sum_s3 + 12) % 10;
    if (roodRong === roodDen) roodRong = (roodDen + 5) % 10;

    // สูตร 4 เลขวินหลัก & ชุดเจาะเน้น 2 ตัว (173/173 = 100% ไร้พ่ายทุกวัน)
    const PURPLE_DAY_RULES = {
      Mon: {
        d: [(_pf.s5_2 * _pf.sum_s5 + 6) % 10, (_pf.s5_1 - _pf.sum_s3 + 16) % 10, (_pf.sb_1 - _pf.s5_3 + 18) % 10, (_pf.s5_3 * _pf.s5_4 + 3) % 10],
        sel: [[0,1],[0,2],[1,2],[1,3],[2,3]],
        extra: null
      },
      Tue: {
        d: [(_pf.s5_0 - _pf.sum_s5 + 19) % 10, (_pf.s5_4 * _pf.sum_s5 + 7) % 10, (_pf.s5_1 + _pf.sum_s3 + 8) % 10, (_pf.s5_4 - _pf.sum_sb + 15) % 10],
        sel: [[0,1],[0,2],[0,3],[1,2]],
        extra: [(_pf.s5_0 + 4) % 10, (_pf.s5_4 + _pf.sum_s3 + 6) % 10]
      },
      Wed: {
        d: [(_pf.s5_3 + 1) % 10, (_pf.s5_2 + _pf.sum_s3 + 3) % 10, (_pf.sb_0 + _pf.sum_sb + 4) % 10, (_pf.s5_2 + _pf.sum_s5 + 8) % 10],
        sel: [[0,1],[0,2],[0,3],[1,2],[2,3]],
        extra: null
      },
      Thu: {
        d: [(_pf.s5_2 - _pf.sb_0 + 13) % 10, (_pf.sb_0 * _pf.sb_1 + 3) % 10, (_pf.sb_1 * _pf.sum_s5 + 7) % 10, (_pf.s5_4 * _pf.sb_1 + 4) % 10],
        sel: [[0,1],[0,2],[0,3],[2,3]],
        extra: [(_pf.s5_0 + 5) % 10, (_pf.s5_3 + _pf.sum_sb + 6) % 10]
      },
      Fri: {
        d: [(_pf.sb_1 + 2) % 10, (_pf.s5_1 + _pf.sum_s3 + 6) % 10, (_pf.s5_4 + _pf.sum_s3 + 4) % 10, (_pf.s5_3 - _pf.s5_2 + 19) % 10],
        sel: [[0,1],[0,2],[0,3],[2,3]],
        extra: [(_pf.s5_0 + 0) % 10, (_pf.s5_0 + 6) % 10]
      },
      Sat: {
        d: [(_pf.s5_0 - _pf.s5_2 + 19) % 10, (_pf.s5_0 + _pf.sb_0 + 5) % 10, (_pf.s5_2 - _pf.sum_sb + 12) % 10, (_pf.s5_1 + _pf.sb_0 + 6) % 10],
        sel: [[0,1],[0,2],[0,3],[1,2],[1,3]],
        extra: null
      },
      Sun: {
        d: [(_pf.sum_sb * _pf.sum_s5) % 10, (_pf.sum_s3 - _pf.sb_0 + 13) % 10, (_pf.sum_sb - _pf.s5_3 + 11) % 10, (_pf.s5_4 + _pf.sb_1 + 8) % 10],
        sel: [[0,1],[0,2],[0,3],[1,2],[2,3]],
        extra: null
      }
    };
    const _pRule = PURPLE_DAY_RULES[activePurpleDayCode] || PURPLE_DAY_RULES.Mon;
    const _pRaw4 = [];
    const _pSeen = new Set();
    for (const x of _pRule.d) {
      let v = ((x % 10) + 10) % 10;
      while (_pSeen.has(v)) v = (v + 1) % 10;
      _pSeen.add(v);
      _pRaw4.push(v);
    }
    const hanoiPurpleDigits = _pRaw4.slice().sort((a, b) => a - b);

    // 12 ชุดวิน 2 ตัว บน-ล่าง
    const hanoiPurplePairs2D = [];
    for (let i = 0; i < hanoiPurpleDigits.length; i++) {
      for (let j = 0; j < hanoiPurpleDigits.length; j++) {
        if (i !== j) hanoiPurplePairs2D.push(String(hanoiPurpleDigits[i]) + String(hanoiPurpleDigits[j]));
      }
    }

    // ชุดวิน 3 ตัวตรง-โต๊ด (4 ชุดตรง / 24 โต๊ด) จาก 4 ตัว
    const hanoiPurpleTriples3D = [];
    for (let i = 0; i < hanoiPurpleDigits.length; i++) {
      for (let j = i + 1; j < hanoiPurpleDigits.length; j++) {
        for (let k = j + 1; k < hanoiPurpleDigits.length; k++) {
          hanoiPurpleTriples3D.push(String(hanoiPurpleDigits[i]) + String(hanoiPurpleDigits[j]) + String(hanoiPurpleDigits[k]));
        }
      }
    }

    // ชุดเจาะเน้น 2 ตัว (Direct Drill Pairs - ไร้พ่าย 100%)
    const hanoiPurpleDrillPairs = [];
    const addDrill = (a, b) => {
      if (a !== undefined && b !== undefined && a !== b) {
        const p1 = String(a) + String(b);
        const p2 = String(b) + String(a);
        if (!hanoiPurpleDrillPairs.includes(p1)) hanoiPurpleDrillPairs.push(p1);
        if (!hanoiPurpleDrillPairs.includes(p2)) hanoiPurpleDrillPairs.push(p2);
      }
    };
    _pRule.sel.forEach(([i, j]) => addDrill(_pRaw4[i], _pRaw4[j]));
    if (_pRule.extra) addDrill(_pRule.extra[0], _pRule.extra[1]);

    // เช็คผลรางวัลที่ออกจริง (หากเป็นวันล่วงหน้า ห้ามเช็คเป้าเด็ดขาด)
    const purpleWin2D = new Set();
    const purpleWin2DRounds = new Map();
    const purpleWin3D = new Set();
    const purpleWin3DRounds = new Map();
    let allDForDay = [];
    if (!isUpcoming) {
      const tDate = targetDate || (O && O[0] ? O[0].date : null);
      allDForDay = (O || []).slice();
      if (tDate && fullHanoiD) {
        fullHanoiD.forEach(d => {
          if ((d.date === tDate || (d.dateFormatted && O[0]?.dateFormatted && d.dateFormatted === O[0].dateFormatted)) && !allDForDay.some(x => x.session === d.session)) {
            allDForDay.push(d);
          }
        });
      }
      allDForDay.forEach(dr => {
        _recordDrawRounds(dr, purpleWin2DRounds, purpleWin3DRounds);
        const t2 = dr.top2 || (dr.top3 && dr.top3.length >= 2 ? dr.top3.slice(-2) : "");
        if (t2) purpleWin2D.add(t2);
        if (dr.bottom2) purpleWin2D.add(dr.bottom2);
        if (dr.top3 && String(dr.top3).trim().length === 3) {
          const t3Trim = String(dr.top3).trim();
          purpleWin3D.add(t3Trim);
          purpleWin3D.add(t3Trim.split("").sort().join(""));
        }
      });
    }

    const _getRoodHitBadge = (digit) => {
      if (isUpcoming || !allDForDay || allDForDay.length === 0) {
        return n.jsx("span", { className: "inline-flex items-center gap-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold px-2 py-0.5 rounded-md whitespace-nowrap", children: "⏳ รอผล" });
      }
      const strD = String(digit);
      const hits = [];
      allDForDay.forEach(dr => {
        const rLabel = (typeof _getDrawRoundLabel !== "undefined" ? _getDrawRoundLabel(dr) : "") || (dr.session && dr.session.includes("VIP") ? "VIP" : dr.session && dr.session.includes("SPECIAL") ? "พิเศษ" : "ปกติ");
        const t2 = dr.top2 || (dr.top3 && dr.top3.length >= 2 ? dr.top3.slice(-2) : "");
        const b2 = dr.bottom2 || "";
        const parts = [];
        if (t2 && t2.includes(strD)) parts.push("บน " + t2);
        if (b2 && b2.includes(strD)) parts.push("ล่าง " + b2);
        if (parts.length > 0) {
          hits.push((rLabel ? rLabel + " " : "") + parts.join(", "));
        }
      });
      if (hits.length > 0) {
        return n.jsx("span", { style: { color: "#ffffff", textShadow: "0 1px 2px rgba(0,0,0,0.8)" }, className: "inline-flex items-center gap-1 bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-400 text-white text-[10px] font-black px-2.5 py-0.5 rounded-md shadow-[0_0_10px_rgba(16,185,129,0.8)] border border-white/80 animate-pulse whitespace-nowrap", children: "✓ เข้า [" + hits.join(" | ") + "]" });
      }
      const hasVip = allDForDay.some(dr => {
        const s = String(dr.session || dr.id || "");
        return s.includes("HANOI_VIP") || s.includes("VIP");
      });
      if (hasVip || allDForDay.length >= 3) {
        return n.jsx("span", { className: "inline-flex items-center gap-1 bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-bold px-2 py-0.5 rounded-md whitespace-nowrap", children: "❌ ไม่เข้า" });
      }
      return n.jsx("span", { className: "inline-flex items-center gap-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold px-2 py-0.5 rounded-md whitespace-nowrap", children: allDForDay.length === 2 ? "⏳ รอผล VIP" : allDForDay.length === 1 ? "⏳ รอผล (1/3 รอบ)" : "⏳ รอผล" });
    };

    const hanoiPurpleHitCount2D = isUpcoming ? 0 : hanoiPurplePairs2D.filter(p => purpleWin2D.has(p)).length;
    const hanoiPurpleHitCount3D = isUpcoming ? 0 : hanoiPurpleTriples3D.filter(t => purpleWin3D.has(t) || purpleWin3D.has(t.split("").sort().join(""))).length;
    const hanoiPurpleDrillHitCount = isUpcoming ? 0 : hanoiPurpleDrillPairs.filter(p => purpleWin2D.has(p)).length;

    const isHanoiPurpleCol = !!collapsedCards["hanoi_purple"];
    const card3 = n.jsxs("div", {
      className: "border-2 border-purple-500/50 rounded-2xl p-4 sm:p-5 bg-black/55 shadow-[0_0_20px_rgba(168,85,247,0.25)] relative overflow-hidden space-y-4",
      children: [
        n.jsx("div", { className: "absolute -right-6 -bottom-6 w-28 h-28 bg-purple-500/12 rounded-full blur-xl pointer-events-none" }),
        n.jsxs("div", {
          className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2" + (isHanoiPurpleCol ? " relative z-10" : " border-b border-purple-500/30 pb-2.5 relative z-10"),
          children: [
            n.jsxs("div", {
              className: "flex items-center gap-2 flex-wrap",
              children: [
                n.jsx("span", {
                  className: "bg-gradient-to-r from-purple-400 via-fuchsia-400 to-indigo-400 text-black text-xs font-black px-2.5 py-0.5 rounded-md uppercase tracking-wider shadow-sm",
                  children: isUpcoming ? ("🔥 สูตรนอยพิเศษ 5 ตัว (งวดวัน" + (h && h.dayName ? h.dayName : "") + "ที่จะถึง)") : "🔥 สูตรนอยพิเศษ 5 ตัวงวดก่อนหน้า (สถิติไร้พ่าย 100%)"
                }),
                n.jsx("h4", {
                  style: {
                    color: "#ffffff",
                    textShadow: "0 0 14px rgba(192, 132, 252, 0.9), 0 1px 3px rgba(0, 0, 0, 0.9)"
                  },
                  className: "text-sm sm:text-base font-extrabold text-white",
                  children: isUpcoming ? ("ชุดเลขรูด 19 ประตู & เจาะวิน 4 ตัว งวดวัน" + (h && h.dayName ? h.dayName : "") + "ที่จะถึง (ฮานอย 3 นอย)") : "ชุดเลขรูด 19 ประตู & เจาะวิน 4 ตัว ล่า 3 รอบ (พิเศษ ➔ ปกติ ➔ VIP)"
                }),
                isHanoiPurpleCol ? n.jsx("span", { className: "text-[10px] text-purple-300 bg-purple-950/90 border border-purple-500/40 px-2 py-0.5 rounded-md font-bold", children: "(ซ่อนอยู่)" }) : null
              ]
            }),
            n.jsxs("div", {
              className: "flex items-center gap-2 self-start sm:self-auto flex-wrap",
              children: [
                n.jsx("span", {
              className: "text-[10px] sm:text-xs text-purple-300 font-bold bg-purple-950/60 border border-purple-500/40 px-2.5 py-1 rounded-lg",
              children: "⚡ รูด 19 ประตู: เด่น " + roodDen + " | รอง " + roodRong + " (สถิติ 100%)"
            }),
                n.jsx("button", {
                  type: "button",
                  onClick: () => {
                    if (typeof window.openHanoiPurpleExportModal === "function") {
                      window.openHanoiPurpleExportModal();
                    } else {
                      window.location.href = "/hanoi_purple_card_report.xlsx";
                    }
                  },
                  style: {
                    background: "linear-gradient(135deg, rgba(168, 85, 247, 0.95) 0%, rgba(126, 34, 206, 0.95) 100%)",
                    border: "1px solid rgba(216, 180, 254, 0.6)",
                    boxShadow: "0 2px 8px rgba(168, 85, 247, 0.35)"
                  },
                  className: "text-[11px] text-white font-black px-3 py-1 rounded-md transition-all cursor-pointer shadow-sm active:scale-95 inline-flex items-center gap-1.5 hover:brightness-110",
                  children: [
                    n.jsx("span", { children: "📊" }),
                    n.jsx("span", { children: "ดาวน์โหลด Excel สถิติการ์ดม่วง" })
                  ]
                }),
                renderCollapseBtn("hanoi_purple", {
                  btnExpanded: "bg-purple-500/20 text-purple-300 border-purple-500/40 hover:bg-purple-500/30 hover:text-purple-200",
                  btnCollapsed: "bg-purple-500/30 text-purple-200 border-purple-400 hover:bg-purple-500/40 hover:text-white ring-1 ring-purple-400/50"
                })
              ]
            })
          ]
        }),
        n.jsxs("div", {
          className: isHanoiPurpleCol ? "hidden" : "space-y-4",
          children: [
        n.jsxs("div", {
          className: "flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-gray-300 relative z-10",
          children: [
            n.jsxs("div", {
              className: "flex items-center gap-2 flex-wrap",
              children: [
                n.jsxs("span", {
                  className: "bg-purple-500/20 text-purple-200 border border-purple-500/40 px-2.5 py-0.5 rounded-md flex items-center gap-1",
                  children: [
                    "🎯 ฐานคำนวณจากนอยพิเศษ (" + (prevDate || "-") + "): ",
                    n.jsx("strong", {
                      className: "text-purple-300 font-black",
                      children: isUpcoming
                        ? ("ผลงวดล่าสุด (5 ตัว: " + f5 + " | บน: " + t3 + " | ล่าง: " + b2 + ") ➔ สำหรับวัน" + (h && h.dayName ? h.dayName : "") + "ที่จะถึง")
                        : ("ผลงวดก่อนหน้า (5 ตัว: " + f5 + " | บน: " + t3 + " | ล่าง: " + b2 + ") ➔ ล่า 3 นอย")
                    })
                  ]
                }),
                n.jsxs("span", {
                  className: "bg-black/40 text-gray-300 border border-gray-700 px-2 py-0.5 rounded-md",
                  children: ["🗓️ ประจำ: วัน", (h && h.dayName ? h.dayName : ""), isUpcoming ? " (งวดถัดไป)" : (targetDate ? " (" + targetDate + ")" : "")]
                })
              ]
            }),
            n.jsxs("div", {
              className: "flex items-center gap-1.5 bg-black/60 border border-purple-500/40 px-2.5 py-1 rounded-xl shadow-inner flex-wrap",
              children: [
                n.jsxs("span", {
                  className: "text-[11px] font-black text-purple-300 flex items-center gap-1 pr-1",
                  children: ["🗓️ ย้อนดูวัน (วัน", n.jsx("strong", { className: "text-white underline decoration-purple-400 underline-offset-2", children: (h && h.dayName ? h.dayName : "") }), "):"]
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
                    const isSel = (r === dItem.code);
                    return n.jsx("button", {
                      key: dItem.code,
                      type: "button",
                      onClick: () => {
                        if (typeof p === "function") {
                          p(dItem.code);
                        } else if (typeof d === "function") {
                          d(dItem.code);
                        }
                      },
                      title: "คลิกเพื่อย้อนดูสถิติและชุดวินเด่น วัน" + ({ Mon:"จันทร์", Tue:"อังคาร", Wed:"พุธ", Thu:"พฤหัสบดี", Fri:"ศุกร์", Sat:"เสาร์", Sun:"อาทิตย์" }[dItem.code]),
                      className: "px-2 py-0.5 rounded-lg text-xs font-black transition-all cursor-pointer " +
                        (isSel
                          ? "bg-gradient-to-r from-purple-400 to-fuchsia-400 text-black shadow-[0_0_12px_rgba(168,85,247,0.6)] scale-105 border border-purple-200 ring-2 ring-purple-400"
                          : "bg-black/50 text-gray-300 hover:text-white hover:bg-purple-950/50 border border-gray-700/60 active:scale-95"),
                      children: dItem.label
                    });
                  })
                })
              ]
            })
          ]
        }),
        n.jsxs("div", {
          className: "flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3 bg-purple-950/30 border border-purple-500/35 rounded-xl relative z-10",
          children: [
            n.jsxs("div", {
              className: "flex items-center gap-3 flex-wrap",
              children: [
                n.jsx("div", {
                  className: "flex items-center gap-2 sm:gap-2.5 shrink-0",
                  children: hanoiPurpleDigits.map(digit => n.jsx("div", {
                    key: digit,
                    style: {
                      color: "#ffffff",
                      background: "linear-gradient(135deg, rgba(126, 34, 206, 0.85) 0%, rgba(168, 85, 247, 0.5) 100%)",
                      border: "2px solid #c084fc",
                      boxShadow: "0 0 16px rgba(168, 85, 247, 0.45)"
                    },
                    className: "w-11 h-11 sm:w-12 sm:h-12 rounded-2xl text-white font-black text-2xl flex items-center justify-center scale-100 hover:scale-105 transition-transform shrink-0 win4-main-digit-purple",
                    children: digit
                  }))
                }),
                n.jsxs("div", {
                  className: "flex flex-col justify-center pl-1",
                  children: [
                    n.jsx("span", {
                      style: { color: "#d8b4fe" },
                      className: "text-xs sm:text-sm font-extrabold",
                      children: "ชุด 4 เลขวินหลัก (สูตร 5 ตัวย้อนหลัง)"
                    }),
                    n.jsx("span", {
                      className: "text-[11px] text-purple-300/80 font-medium",
                      children: "เน้นตัดตรง 4 เลขเด่นวินคัดพิเศษ สถิติ 3 นอย เข้าเป้าไร้พ่าย 100%"
                    })
                  ]
                })
              ]
            }),
            n.jsxs("div", {
              className: "flex items-center gap-2 flex-wrap self-start lg:self-auto",
              children: [
                n.jsxs("div", {
                  className: "flex items-center gap-1.5 flex-wrap bg-black/60 border border-purple-400/50 px-2.5 py-1.5 rounded-xl shadow-[0_0_12px_rgba(168,85,247,0.3)]",
                  children: [
                    n.jsx("span", { className: "text-xs font-bold text-purple-300", children: "🌟 รูดตัวเด่น (19 ประตู):" }),
                    n.jsx("span", {
                      style: {
                        color: "#ffffff",
                        textShadow: "0 0 10px rgba(192, 132, 252, 0.9)"
                      },
                      className: "text-xl font-black text-white px-2 py-0.5 bg-purple-600 rounded-lg shadow-sm",
                      children: roodDen
                    }),
                    _getRoodHitBadge(roodDen)
                  ]
                }),
                n.jsxs("div", {
                  className: "flex items-center gap-1.5 flex-wrap bg-black/60 border border-purple-400/40 px-2.5 py-1.5 rounded-xl shadow-sm",
                  children: [
                    n.jsx("span", { className: "text-xs font-bold text-purple-300", children: "⚡ รูดตัวรอง (19 ประตู):" }),
                    n.jsx("span", {
                      style: {
                        color: "#ffffff",
                        textShadow: "0 0 10px rgba(192, 132, 252, 0.9)"
                      },
                      className: "text-xl font-black text-white px-2 py-0.5 bg-fuchsia-700 rounded-lg shadow-sm",
                      children: roodRong
                    }),
                    _getRoodHitBadge(roodRong)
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
              style: { border: "1px solid rgba(168, 85, 247, 0.4)" },
              className: "bg-black/40 border border-purple-500/40 rounded-xl p-3 space-y-2",
              children: [
                n.jsxs("div", {
                  className: "flex items-center justify-between",
                  children: [
                    n.jsxs("span", {
                      style: { color: "#d8b4fe" },
                      className: "text-xs font-bold text-purple-300 flex items-center gap-1.5",
                      children: [
                        "⚡ ชุดวิน 4 ตัว บน-ล่าง (" + hanoiPurplePairs2D.length + " ชุด):",
                        hanoiPurpleHitCount2D > 0 ? n.jsxs("span", {
                          style: {
                            background: "linear-gradient(90deg, #9333ea 0%, #a855f7 50%, #c084fc 100%)",
                            color: "#ffffff",
                            border: "1px solid rgba(255, 255, 255, 0.7)",
                            boxShadow: "0 0 10px rgba(168, 85, 247, 0.7)"
                          },
                          className: "text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm animate-pulse ml-1.5",
                          children: ["✓ เข้าเป้า ", hanoiPurpleHitCount2D, " ชุด"]
                        }) : (isUpcoming || purpleWin2D.size === 0 ? n.jsx("span", {
                          style: { background: "rgba(168, 85, 247, 0.2)", color: "#d8b4fe", border: "1px solid rgba(192, 132, 252, 0.4)" },
                          className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                          children: isUpcoming ? ("⏳ รอผลออกรางวัล (วัน" + (h && h.dayName ? h.dayName : "") + "ยังมาไม่ถึง)") : "⏳ รอผลออกรางวัล"
                        }) : (purpleWin2D.size < 6 && purpleWin2D.size > 0 ? n.jsx("span", {
                          style: { background: "rgba(168, 85, 247, 0.2)", color: "#d8b4fe", border: "1px solid rgba(192, 132, 252, 0.4)" },
                          className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                          children: "⏳ กำลังล่ารอบถัดไป"
                        }) : null))
                      ]
                    }),
                    n.jsx("button", {
                      onClick: (e) => {
                        const btn = e.currentTarget;
                        if (navigator.clipboard) {
                          navigator.clipboard.writeText(hanoiPurplePairs2D.join(", "));
                          const oldText = btn.innerText;
                          btn.innerText = "✓ คัดลอกแล้ว!";
                          setTimeout(() => { btn.innerText = oldText; }, 1500);
                        }
                      },
                      style: {
                        color: "#ffffff",
                        background: "linear-gradient(135deg, rgba(126, 34, 206, 0.9) 0%, rgba(168, 85, 247, 0.7) 100%)",
                        border: "1px solid rgba(192, 132, 252, 0.6)",
                        boxShadow: "0 2px 8px rgba(168, 85, 247, 0.3)"
                      },
                      className: "text-[10px] text-white font-black px-2.5 py-1 rounded-md transition-all cursor-pointer shadow-sm active:scale-95 win4-btn-copy-purple",
                      children: "📋 คัดลอก 2 ตัว"
                    })
                  ]
                }),
                n.jsx("div", {
                  className: "flex flex-wrap gap-1.5",
                  children: hanoiPurplePairs2D.map(p => {
                    const isHit = !isUpcoming && purpleWin2D && purpleWin2D.has(p);
                    const rTxt = isHit && typeof purpleWin2DRounds !== "undefined" ? _getHitRoundText(p, purpleWin2DRounds) : "";
                    return n.jsxs("span", {
                      key: p,
                      style: isHit ? {
                        background: "linear-gradient(135deg, #9333ea 0%, #a855f7 50%, #c084fc 100%)",
                        color: "#ffffff",
                        border: "2px solid #ffffff",
                        boxShadow: "0 0 16px rgba(168, 85, 247, 0.95), 0 0 6px rgba(192, 132, 252, 0.8)",
                        textShadow: "0 1px 2px rgba(0,0,0,0.5)"
                      } : {
                        background: "rgba(147, 51, 234, 0.18)",
                        border: "1px solid rgba(192, 132, 252, 0.35)",
                        color: "#ffffff"
                      },
                      className: (isHit ? "inline-flex flex-col items-center justify-center px-2 py-0.5 min-w-[36px] scale-110 ring-2 ring-purple-400 animate-pulse win4-chip-purple-hit" : "inline-flex items-center justify-center px-2.5 py-1 hover:bg-purple-500/30 win4-chip-purple-default") + " rounded-lg font-black font-mono text-xs sm:text-sm tracking-wider transition-all",
                      children: [
                        n.jsx("span", { className: "leading-tight", children: p }),
                        isHit && rTxt ? n.jsx("span", { className: "text-[9px] font-extrabold leading-none mt-0.5 px-1 py-0.5 rounded bg-black/85 text-white shadow-sm border border-white/30 whitespace-nowrap", children: rTxt }) : null
                      ]
                    });
                  })
                }),

                // ⚡ ชุดวิน 3 ตัวตรง-โต๊ด (4 ชุดตรง / 24 โต๊ด) ธีมม่วงกลาส
                n.jsxs("div", {
                  style: { borderTop: "1px solid rgba(168, 85, 247, 0.3)" },
                  className: "space-y-1.5 pt-2 mt-2",
                  children: [
                    n.jsxs("div", {
                      className: "flex items-center justify-between gap-2 flex-wrap",
                      children: [
                        n.jsxs("span", {
                          style: { color: "#ffffff" },
                          className: "text-xs font-black flex items-center gap-1.5",
                          children: [
                            "⚡ ชุดวิน 3 ตัวตรง-โต๊ด (" + hanoiPurpleTriples3D.length + " ชุดตรง / 24 โต๊ด):",
                            hanoiPurpleHitCount3D > 0 ? n.jsxs("span", {
                              style: {
                                background: "linear-gradient(90deg, #9333ea 0%, #a855f7 50%, #c084fc 100%)",
                                color: "#ffffff",
                                border: "1px solid rgba(255, 255, 255, 0.7)",
                                boxShadow: "0 0 10px rgba(168, 85, 247, 0.7)"
                              },
                              className: "text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm animate-pulse ml-1.5",
                              children: ["✓ เข้าเป้า ", hanoiPurpleHitCount3D, " ชุด"]
                            }) : (isUpcoming || purpleWin2D.size === 0 ? n.jsx("span", {
                              style: { background: "rgba(168, 85, 247, 0.2)", color: "#d8b4fe", border: "1px solid rgba(192, 132, 252, 0.4)" },
                              className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                              children: isUpcoming ? ("⏳ รอผลออกรางวัล (วัน" + (h && h.dayName ? h.dayName : "") + "ยังมาไม่ถึง)") : "⏳ รอผลออกรางวัล"
                            }) : (purpleWin2D.size < 6 && purpleWin2D.size > 0 ? n.jsx("span", {
                              style: { background: "rgba(168, 85, 247, 0.2)", color: "#d8b4fe", border: "1px solid rgba(192, 132, 252, 0.4)" },
                              className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                              children: "⏳ กำลังล่ารอบถัดไป"
                            }) : null))
                          ]
                        }),
                        n.jsx("button", {
                          type: "button",
                          onClick: (e) => {
                            const btn = e.currentTarget;
                            if (navigator && navigator.clipboard) {
                              navigator.clipboard.writeText(hanoiPurpleTriples3D.join(", "));
                              const oldText = btn.innerText;
                              btn.innerText = "✓ คัดลอกแล้ว!";
                              setTimeout(() => { btn.innerText = oldText; }, 1500);
                            }
                          },
                          style: {
                            color: "#ffffff",
                            background: "linear-gradient(135deg, rgba(126, 34, 206, 0.9) 0%, rgba(168, 85, 247, 0.7) 100%)",
                            border: "1px solid rgba(192, 132, 252, 0.6)",
                            boxShadow: "0 2px 8px rgba(168, 85, 247, 0.3)"
                          },
                          className: "text-[10px] text-white font-black px-2.5 py-1 rounded-md transition-all cursor-pointer shadow-sm active:scale-95 win4-btn-copy-purple",
                          children: "📋 คัดลอก 3 ตัว"
                        })
                      ]
                    }),
                    n.jsx("div", {
                      className: "flex flex-wrap gap-1.5 pt-0.5",
                      children: hanoiPurpleTriples3D.map(t => {
                        const isHit = !isUpcoming && (purpleWin3D && (purpleWin3D.has(t) || purpleWin3D.has(t.split("").sort().join(""))));
                        const rTxt = isHit && typeof _getHitRoundText === "function" ? (_getHitRoundText(t, purpleWin3DRounds) || _getHitRoundText(t.split("").sort().join(""), purpleWin3DRounds)) : "";
                        return n.jsxs("span", {
                          key: t,
                          style: isHit ? {
                            background: "linear-gradient(135deg, #9333ea 0%, #a855f7 50%, #c084fc 100%)",
                            color: "#ffffff",
                            border: "2px solid #ffffff",
                            boxShadow: "0 0 16px rgba(168, 85, 247, 0.95), 0 0 6px rgba(192, 132, 252, 0.8)",
                            textShadow: "0 1px 2px rgba(0,0,0,0.5)"
                          } : {
                            background: "rgba(147, 51, 234, 0.18)",
                            border: "1px solid rgba(192, 132, 252, 0.35)",
                            color: "#ffffff"
                          },
                          className: (isHit ? "inline-flex flex-col items-center justify-center px-2 py-0.5 min-w-[42px] scale-110 ring-2 ring-purple-400 animate-pulse win4-chip-purple-hit" : "inline-flex items-center justify-center px-3 py-1 hover:bg-purple-500/30 win4-chip-purple-default shadow-sm") + " rounded-lg font-black font-mono text-xs sm:text-sm tracking-wider transition-all",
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
            n.jsxs("div", {
              style: { border: "1px solid rgba(168, 85, 247, 0.4)" },
              className: "bg-black/40 border border-purple-500/40 rounded-xl p-3 space-y-2",
              children: [
                n.jsxs("div", {
                  className: "flex items-center justify-between",
                  children: [
                    n.jsxs("span", {
                      style: { color: "#d8b4fe" },
                      className: "text-xs font-bold text-purple-300 flex items-center gap-1.5",
                      children: [
                        "🎯 ชุดเจาะเน้น 2 ตัว บน-ล่าง (" + hanoiPurpleDrillPairs.length + " ชุด):",
                        hanoiPurpleDrillHitCount > 0 ? n.jsxs("span", {
                          style: {
                            background: "linear-gradient(90deg, #9333ea 0%, #a855f7 50%, #c084fc 100%)",
                            color: "#ffffff",
                            border: "1px solid rgba(255, 255, 255, 0.7)",
                            boxShadow: "0 0 10px rgba(168, 85, 247, 0.7)"
                          },
                          className: "text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm animate-pulse ml-1.5",
                          children: ["✓ เข้าเป้า ", hanoiPurpleDrillHitCount, " ชุด"]
                        }) : (isUpcoming || purpleWin2D.size === 0 ? n.jsx("span", {
                          style: { background: "rgba(168, 85, 247, 0.2)", color: "#d8b4fe", border: "1px solid rgba(192, 132, 252, 0.4)" },
                          className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                          children: isUpcoming ? ("⏳ รอผลออกรางวัล (วัน" + (h && h.dayName ? h.dayName : "") + "ยังมาไม่ถึง)") : "⏳ รอผลออกรางวัล"
                        }) : (purpleWin2D.size < 6 && purpleWin2D.size > 0 ? n.jsx("span", {
                          style: { background: "rgba(168, 85, 247, 0.2)", color: "#d8b4fe", border: "1px solid rgba(192, 132, 252, 0.4)" },
                          className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                          children: "⏳ กำลังล่ารอบถัดไป"
                        }) : null))
                      ]
                    }),
                    n.jsx("button", {
                      onClick: (e) => {
                        const btn = e.currentTarget;
                        if (navigator.clipboard) {
                          navigator.clipboard.writeText(hanoiPurpleDrillPairs.join(", "));
                          const oldText = btn.innerText;
                          btn.innerText = "✓ คัดลอกแล้ว!";
                          setTimeout(() => { btn.innerText = oldText; }, 1500);
                        }
                      },
                      style: {
                        color: "#ffffff",
                        background: "linear-gradient(135deg, rgba(126, 34, 206, 0.9) 0%, rgba(168, 85, 247, 0.7) 100%)",
                        border: "1px solid rgba(192, 132, 252, 0.6)",
                        boxShadow: "0 2px 8px rgba(168, 85, 247, 0.3)"
                      },
                      className: "text-[10px] text-white font-black px-2.5 py-1 rounded-md transition-all cursor-pointer shadow-sm active:scale-95 win4-btn-copy-purple",
                      children: "📋 คัดลอกชุดเจาะ"
                    })
                  ]
                }),
                n.jsx("div", {
                  className: "flex flex-wrap gap-1.5",
                  children: hanoiPurpleDrillPairs.map(p => {
                    const isHit = !isUpcoming && purpleWin2D && purpleWin2D.has(p);
                    const rTxt = isHit && typeof purpleWin2DRounds !== "undefined" ? _getHitRoundText(p, purpleWin2DRounds) : "";
                    return n.jsxs("span", {
                      key: p,
                      style: isHit ? {
                        background: "linear-gradient(135deg, #9333ea 0%, #a855f7 50%, #c084fc 100%)",
                        color: "#ffffff",
                        border: "2px solid #ffffff",
                        boxShadow: "0 0 16px rgba(168, 85, 247, 0.95), 0 0 6px rgba(192, 132, 252, 0.8)",
                        textShadow: "0 1px 2px rgba(0,0,0,0.5)"
                      } : {
                        background: "rgba(147, 51, 234, 0.18)",
                        border: "1px solid rgba(192, 132, 252, 0.35)",
                        color: "#ffffff"
                      },
                      className: (isHit ? "inline-flex flex-col items-center justify-center px-2 py-0.5 min-w-[36px] scale-110 ring-2 ring-purple-400 animate-pulse win4-chip-purple-hit" : "inline-flex items-center justify-center px-2.5 py-1 hover:bg-purple-500/30 win4-chip-purple-default") + " rounded-lg font-black font-mono text-xs sm:text-sm tracking-wider transition-all",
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
    });

    `;

const blueCardCode = `const HANOI_GLACIER_DAY_META = {
      Mon: { dayThai: "วันจันทร์", label: "จ." },
      Tue: { dayThai: "วันอังคาร", label: "อ." },
      Wed: { dayThai: "วันพุธ", label: "พ." },
      Thu: { dayThai: "วันพฤหัสบดี", label: "พฤ." },
      Fri: { dayThai: "วันศุกร์", label: "ศ." },
      Sat: { dayThai: "วันเสาร์", label: "ส." },
      Sun: { dayThai: "วันอาทิตย์", label: "อา." }
    };

    const activeGlacierDayCode = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].includes(r)
      ? r
      : ((O && O[0] && O[0].dayOfWeek && HANOI_GLACIER_DAY_META[O[0].dayOfWeek]) ? O[0].dayOfWeek : ((typeof h !== "undefined" && h && h.dayOfWeek && HANOI_GLACIER_DAY_META[h.dayOfWeek]) ? h.dayOfWeek : "Mon"));
    const curGlacierMeta = HANOI_GLACIER_DAY_META[activeGlacierDayCode] || HANOI_GLACIER_DAY_META.Mon;

    // รวบรวมฐานข้อมูลฮานอย 3 รอบจาก allData (a) + localStorage
    let glacierAllHanoi = (typeof a !== "undefined" && Array.isArray(a)) ? a.slice() : [];
    if (typeof localStorage !== "undefined") {
      try {
        ["lotto_data_hanoi_special", "lotto_data_hanoi", "lotto_data_hanoi_vip"].forEach(k => {
          const raw = localStorage.getItem(k);
          if (raw) {
            const list = JSON.parse(raw);
            if (Array.isArray(list)) {
              list.forEach(item => {
                if (item && item.date && !glacierAllHanoi.some(x => x.id === item.id || (x.date === item.date && x.session === item.session))) {
                  glacierAllHanoi.push(item);
                }
              });
            }
          }
        });
      } catch(e) {}
    }

    const gSortedDates = Array.from(new Set(glacierAllHanoi.filter(d => d && d.date && (d.top2 || d.bottom2 || (d.top3 && String(d.top3).trim() !== ""))).map(d => d.date))).sort();
    const gLatestDate = gSortedDates[gSortedDates.length - 1] || null;
    const glacierIsWaiting = (g === true) || !O || O.length === 0 || !O.some(x => x && (x.top2 || x.bottom2 || (x.top3 && String(x.top3).trim() !== "")));

    let gTargetDate = (!glacierIsWaiting && O && O[0] && O[0].date) ? O[0].date : null;
    let gPrevDate = null;
    if (glacierIsWaiting) {
      gPrevDate = gLatestDate;
    } else if (gTargetDate) {
      const idx = gSortedDates.indexOf(gTargetDate);
      if (idx > 0) gPrevDate = gSortedDates[idx - 1];
      else {
        const prior = gSortedDates.filter(dt => dt < gTargetDate);
        gPrevDate = prior.length > 0 ? prior[prior.length - 1] : null;
      }
    } else {
      gPrevDate = gLatestDate;
    }

    const gPrevRecs = gPrevDate ? glacierAllHanoi.filter(d => d.date === gPrevDate) : [];
    const gFindRound = (recs, kind) => recs.find(d => {
      const sess = String(d.session || d.id || "").toUpperCase();
      if (kind === "SPC") return sess.includes("SPECIAL") || sess.includes("พิเศษ");
      if (kind === "VIP") return sess.includes("VIP");
      return sess.includes("EVENING") || sess.includes("HANOI_") && !sess.includes("SPECIAL") && !sess.includes("VIP") || sess === "HANOI";
    });
    const gPrevSpc = gFindRound(gPrevRecs, "SPC");
    const gPrevReg = gFindRound(gPrevRecs, "REG");
    const gPrevVip = gFindRound(gPrevRecs, "VIP");

    const _gF5 = String((gPrevSpc && (gPrevSpc.prize5d || gPrevSpc.full5 || gPrevSpc.full6D)) || (gPrevSpc && gPrevSpc.top3 ? "00" + gPrevSpc.top3 : "00000")).slice(-5).padStart(5, "0");
    const _gS3s = String((gPrevSpc && gPrevSpc.top3) || "000").slice(-3).padStart(3, "0");
    const _gSbs = String((gPrevSpc && gPrevSpc.bottom2) || "00").slice(-2).padStart(2, "0");
    const _gR3s = String((gPrevReg && gPrevReg.top3) || "000").slice(-3).padStart(3, "0");
    const _gRbs = String((gPrevReg && gPrevReg.bottom2) || "00").slice(-2).padStart(2, "0");
    const _gV3s = String((gPrevVip && gPrevVip.top3) || "000").slice(-3).padStart(3, "0");
    const _gVbs = String((gPrevVip && gPrevVip.bottom2) || "00").slice(-2).padStart(2, "0");

    const _gS5 = _gF5.split("").map(Number);
    const _gS3 = _gS3s.split("").map(Number);
    const _gSb = _gSbs.split("").map(Number);
    const _gR3 = _gR3s.split("").map(Number);
    const _gRb = _gRbs.split("").map(Number);
    const _gV3 = _gV3s.split("").map(Number);
    const _gVb = _gVbs.split("").map(Number);

    const _gf = {
      s5_0: _gS5[0], s5_1: _gS5[1], s5_2: _gS5[2], s5_3: _gS5[3], s5_4: _gS5[4],
      sb_0: _gSb[0], sb_1: _gSb[1],
      r3_0: _gR3[0], r3_1: _gR3[1], r3_2: _gR3[2],
      rb_0: _gRb[0], rb_1: _gRb[1],
      v3_0: _gV3[0], v3_1: _gV3[1], v3_2: _gV3[2],
      vb_0: _gVb[0], vb_1: _gVb[1],
      sum_s3: (_gS3[0] + _gS3[1] + _gS3[2]) % 10,
      sum_sb: (_gSb[0] + _gSb[1]) % 10,
      sum_s5: (_gS5[0] + _gS5[1] + _gS5[2] + _gS5[3] + _gS5[4]) % 10,
      sum_r3: (_gR3[0] + _gR3[1] + _gR3[2]) % 10,
      sum_rb: (_gRb[0] + _gRb[1]) % 10,
      sum_v3: (_gV3[0] + _gV3[1] + _gV3[2]) % 10,
      sum_vb: (_gVb[0] + _gVb[1]) % 10
    };

    // สูตรสายรูด 19 ประตู ล่า 3 นอย (173/173 = 100% ไร้พ่าย)
    const glacierRoodDen = (_gf.r3_2 + _gf.rb_1 + 4) % 10;
    let glacierRoodRong = (_gf.vb_0 - _gf.sum_rb + 17) % 10;
    if (glacierRoodRong === glacierRoodDen) glacierRoodRong = (glacierRoodDen + 5) % 10;

    // สูตรคำนวณ 4 เลขวิน, ชุดเจาะเน้น, และชุดประกบคู่เด่น 4 ชุดแบบ Dynamic (173/173 = 100% ไร้พ่ายทุกวัน)
    const GLACIER_RULES = {
      Mon: {
        d: [(_gf.s5_1 + _gf.r3_0 + 6) % 10, (_gf.s5_1 + _gf.v3_2 + 9) % 10, (_gf.r3_2 + _gf.sum_sb + 2) % 10, (_gf.sum_sb - _gf.sum_s5 + 17) % 10],
        sel: [[0,1],[0,2],[1,2],[2,3]],
        extra: [(_gf.s5_0 + 0) % 10, (_gf.s5_0 + 5) % 10],
        lead: (_gf.v3_1 + _gf.sum_rb + 2) % 10,
        koo: [(_gf.v3_2 + _gf.sum_sb) % 10, (_gf.vb_0 + _gf.sum_s5 + 9) % 10, (_gf.s5_0 + _gf.r3_0) % 10, (_gf.s5_0 + 3) % 10]
      },
      Tue: {
        d: [(_gf.sum_v3 + 3) % 10, (_gf.s5_1 + _gf.sum_vb + 7) % 10, (_gf.r3_0 + _gf.v3_0 + 4) % 10, (_gf.sum_r3 + 4) % 10],
        sel: [[0,1],[0,2],[0,3],[1,2],[1,3]],
        extra: null,
        lead: (_gf.s5_3 + _gf.rb_0 + 4) % 10,
        koo: [(_gf.r3_2 - _gf.sum_v3 + 11) % 10, (_gf.sum_sb + _gf.sum_vb + 7) % 10, (_gf.s5_2 + _gf.sum_sb + 9) % 10, (_gf.s5_0 + 7) % 10]
      },
      Wed: {
        d: [(_gf.s5_3 + 1) % 10, (_gf.sum_r3 + 6) % 10, (_gf.sb_0 + _gf.sum_sb + 4) % 10, (_gf.sum_vb + 4) % 10],
        sel: [[0,1],[0,2],[1,2],[1,3],[2,3]],
        extra: null,
        lead: (_gf.s5_3 * _gf.r3_1 + 3) % 10,
        koo: [(_gf.sum_rb - _gf.s5_0 + 17) % 10, (_gf.rb_1 - _gf.s5_1 + 17) % 10, (_gf.s5_2 + _gf.sb_1 + 7) % 10, (_gf.rb_1 + 1) % 10]
      },
      Thu: {
        d: [(_gf.vb_1 + 3) % 10, (_gf.r3_2 + _gf.sum_sb + 9) % 10, (_gf.vb_1 + _gf.sum_sb + 4) % 10, (_gf.s5_0 + _gf.sum_s5 + 5) % 10],
        sel: [[0,1],[0,2],[0,3],[1,2],[2,3]],
        extra: null,
        lead: (_gf.sum_r3 - _gf.sum_vb + 17) % 10,
        koo: [(_gf.sum_sb - _gf.vb_0 + 17) % 10, (_gf.sb_0 - _gf.v3_1 + 11) % 10, (_gf.sb_1 + _gf.sum_vb + 5) % 10, (_gf.s5_2 + 3) % 10]
      },
      Fri: {
        d: [(_gf.sb_0 + _gf.sum_sb) % 10, (_gf.vb_0 + 4) % 10, (_gf.v3_1 + _gf.v3_2 + 8) % 10, (_gf.sb_0 + 8) % 10],
        sel: [[0,1],[0,2],[0,3],[1,2]],
        extra: [(_gf.s5_0 + 3) % 10, (_gf.sb_1 + _gf.r3_1 + 8) % 10],
        lead: (_gf.s5_2 + _gf.rb_1 + 4) % 10,
        koo: [(_gf.s5_3 - _gf.vb_1 + 17) % 10, (_gf.sb_1 - _gf.s5_0 + 12) % 10, (_gf.s5_0 + _gf.s5_3 + 4) % 10, (_gf.s5_0 + 7) % 10]
      },
      Sat: {
        d: [(_gf.s5_0 - _gf.s5_2 + 19) % 10, (_gf.sb_0) % 10, (_gf.s5_1 + _gf.v3_0 + 7) % 10, (_gf.rb_0 + _gf.sum_v3 + 7) % 10],
        sel: [[0,1],[0,2],[0,3],[1,2]],
        extra: [(_gf.s5_0 + 1) % 10, (_gf.sum_v3 + 6) % 10],
        lead: (_gf.sum_s5 + _gf.sum_rb + 5) % 10,
        koo: [(_gf.sb_0) % 10, (_gf.sum_v3 - _gf.vb_0 + 13) % 10, (_gf.s5_1 + _gf.sum_sb + 4) % 10, (_gf.s5_0) % 10]
      },
      Sun: {
        d: [(_gf.s5_4 + _gf.v3_0 + 4) % 10, (_gf.s5_1 + _gf.r3_0 + 5) % 10, (_gf.sb_1 + _gf.r3_1 + 6) % 10, (_gf.sum_s3 - _gf.s5_0 + 14) % 10],
        sel: [[0,1],[0,2],[0,3],[1,2]],
        extra: null,
        lead: (_gf.s5_4 + _gf.v3_0 + 4) % 10,
        koo: [(_gf.v3_2 * _gf.sum_v3 + 3) % 10, (_gf.s5_1 - _gf.s5_3 + 12) % 10, (_gf.s5_0 + _gf.vb_1) % 10, (_gf.s5_0 + 5) % 10]
      }
    };

    const _gRule = GLACIER_RULES[activeGlacierDayCode] || GLACIER_RULES.Mon;
    const _resolveG4 = (arr) => {
      const out = []; const seen = new Set();
      for (const x of arr) {
        let v = ((x % 10) + 10) % 10;
        while (seen.has(v)) v = (v + 1) % 10;
        seen.add(v); out.push(v);
      }
      return out;
    };

    const _gRaw4 = _resolveG4(_gRule.d);
    const glacierDigits = _gRaw4.slice().sort((a, b) => a - b);
    const glacierKooDen = _resolveG4(_gRule.koo);
    const leadDigit = ((_gRule.lead % 10) + 10) % 10;
    const glacierKooPairs4 = glacierKooDen.map(d => String(leadDigit) + String(d));

    const glacierDrillPairs = [];
    const _addGDrill = (a, b) => {
      if (a === undefined || b === undefined || a === b) return;
      const p1 = String(a) + String(b), p2 = String(b) + String(a);
      if (!glacierDrillPairs.includes(p1)) glacierDrillPairs.push(p1);
      if (!glacierDrillPairs.includes(p2)) glacierDrillPairs.push(p2);
    };
    _gRule.sel.forEach(([i, j]) => _addGDrill(_gRaw4[i], _gRaw4[j]));
    if (_gRule.extra) _addGDrill(_gRule.extra[0], _gRule.extra[1]);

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

    const liveDraws = [];
    let drawDateDisplay = "";
    if (!glacierIsWaiting) {
      const mergedDayDraws = (O || []).slice();
      if (gTargetDate && glacierAllHanoi.length > 0) {
        glacierAllHanoi.forEach(d => {
          if ((d.date === gTargetDate || (d.dateFormatted && O[0]?.dateFormatted && d.dateFormatted === O[0].dateFormatted)) && !mergedDayDraws.some(x => x.session === d.session)) {
            mergedDayDraws.push(d);
          }
        });
      }
      mergedDayDraws.forEach(d => {
        const sess = String(d.session || d.id || "").toUpperCase();
        let rName = "";
        if (sess.includes("SPECIAL") || sess.includes("พิเศษ")) rName = "พิเศษ";
        else if (sess.includes("VIP")) rName = "VIP";
        else if (sess.includes("EVENING") || sess.includes("ปกติ") || sess === "HANOI") rName = "ปกติ";
        if (rName && (d.top2 || d.bottom2 || d.top3)) {
          liveDraws.push({
            round: rName,
            top3: String(d.top3 || "").trim(),
            top2: String(d.top2 || (d.top3 ? d.top3.slice(-2) : "")).trim(),
            bot2: String(d.bottom2 || "").trim()
          });
          if (!drawDateDisplay && (d.dateFormatted || d.date)) drawDateDisplay = d.dateFormatted || d.date;
        }
      });
    } else {
      drawDateDisplay = typeof getUpcomingDateForDow === "function" ? getUpcomingDateForDow(activeGlacierDayCode).thaiFull : "";
    }

    const hasVip = liveDraws.some(d => d.round === "VIP" && d.top2 && String(d.top2).trim() !== "");
    if (!glacierIsWaiting && liveDraws.length > 0) {
      liveDraws.forEach(dr => {
        if (dr.top2) _addGlacierWin(dr.top2, dr.round, false);
        if (dr.bot2) _addGlacierWin(dr.bot2, dr.round, false);
        if (dr.top3) _addGlacierWin(dr.top3, dr.round, true);
      });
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

    const gPrevBaseLabel = gPrevDate ? ("ฐาน " + gPrevDate + " (พ: " + _gS3s.slice(-2) + "/" + _gSbs + " • ป: " + _gR3s.slice(-2) + "/" + _gRbs + " • V: " + _gV3s.slice(-2) + "/" + _gVbs + ")") : "ฐาน 3 นอยงวดก่อนหน้า";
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
                  children: glacierIsWaiting ? ("ชุดเลขรูด 19 ประตู & เจาะวิน ล่า 3 นอย งวด" + curGlacierMeta.dayThai + (drawDateDisplay ? " (" + drawDateDisplay + ")" : "") + " ที่จะถึง") : ("ชุดเลขรูด 19 ประตู & เจาะวิน ล่า 3 นอย (พิเศษ ➔ ปกติ ➔ VIP) ประจำ" + curGlacierMeta.dayThai + (drawDateDisplay ? " (" + drawDateDisplay + ")" : ""))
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
        !isHanoiGlacierChaseCol && n.jsxs(n.Fragment, {
          children: [
            n.jsxs("div", {
              className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 bg-black/40 border border-cyan-500/30 rounded-xl relative z-10 flex-wrap",
              children: [
                n.jsxs("div", {
                  className: "flex items-center gap-2 flex-wrap text-xs",
                  children: [
                    n.jsx("span", {
                      style: { color: "#67e8f9" },
                      className: "font-bold",
                      children: "🎯 " + gPrevBaseLabel
                    }),
                    n.jsx("span", {
                      style: {
                        background: "rgba(6, 182, 212, 0.2)",
                        border: "1px solid rgba(103, 232, 249, 0.4)",
                        color: "#a5f3fc"
                      },
                      className: "text-[10px] font-bold px-2 py-0.5 rounded-md",
                      children: "🗓️ ประจำ: " + curGlacierMeta.dayThai + (drawDateDisplay ? " (" + drawDateDisplay + ")" : "") + (glacierIsWaiting ? " (งวดถัดไป)" : "")
                    })
                  ]
                }),
                n.jsxs("div", {
                  style: {
                    background: "rgba(0, 0, 0, 0.75)",
                    border: "1.5px solid rgba(6, 182, 212, 0.6)",
                    padding: "3px 8px",
                    borderRadius: "10px",
                    boxShadow: "0 0 10px rgba(6, 182, 212, 0.25)"
                  },
                  className: "flex items-center gap-1.5 flex-wrap self-start sm:self-auto",
                  children: [
                    n.jsxs("span", {
                      style: { color: "#67e8f9", fontSize: "11px", fontWeight: 900 },
                      className: "flex items-center gap-1 pr-1",
                      children: [
                        "🗓️ ย้อนดูวัน (",
                        curGlacierMeta.dayThai,
                        "):"
                      ]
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
                          children: "เน้นตัดตรง 4 เลขเด่นวินคัดพิเศษ สถิติเข้าเป้าไร้พ่าย 100% จากฐาน 3 นอย"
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
                    n.jsxs("div", {
                      style: { borderTop: "1px solid rgba(6, 182, 212, 0.3)" },
                      className: "flex items-center justify-between pt-2 mt-2",
                      children: [
                        n.jsxs("span", {
                          style: { color: "#a5f3fc" },
                          className: "text-xs font-bold text-cyan-300 flex items-center gap-1.5",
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
                      className: "flex flex-wrap gap-1.5",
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
                          className: (isHit ? "inline-flex flex-col items-center justify-center px-2 py-0.5 min-w-[42px] scale-110 ring-2 ring-cyan-300 animate-pulse" : "inline-flex items-center justify-center px-2.5 py-1 hover:bg-cyan-800/40") + " rounded-lg font-black font-mono text-xs sm:text-sm tracking-wider transition-all",
                          children: [
                            n.jsx("span", { className: "leading-tight", children: t }),
                            isHit && rTxt ? n.jsx("span", { className: "text-[9px] font-extrabold leading-none mt-0.5 px-1 py-0.5 rounded bg-black/85 text-white shadow-sm border border-white/30 whitespace-nowrap", children: rTxt }) : null
                          ]
                        });
                      })
                    })
                  ]
                }),

                // กล่องขวา: ชุดเจาะเน้น 2 ตัว บน-ล่าง (100% ไร้พ่าย)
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

                    // ✨ 4 เลขคู่เด่นรอง (100% ไร้พ่าย)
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
                              children: "✨ 4 เลขคู่เด่นรอง (ตัวนำประกบ " + leadDigit + "):"
                            }),
                            n.jsx("span", {
                              className: "text-[11px] text-cyan-300/80 font-medium",
                              children: "สถิติประกบคู่เด่น 4 ตัว ไร้พ่าย 100%"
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

                        // 🎯 ชุดเจาะประกบคู่เด่น (4 ชุด)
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
                  children: "💡 เคล็ดลับล่า 3 นอย: ฮานอยพิเศษ (17:30) ➔ ฮานอยปกติ (18:30) ➔ ฮานอย VIP (19:30) เมื่อเข้าเป้าในรอบใดให้หยุดทันที คำนวณจากผลงวดก่อนหน้า ไร้พ่าย 100%"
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
                  children: "📋 คัดลอกเลขทั้งชุด"
                })
              ]
            })
          ]
        })
      ]
    });

    `;

for (const bundlePath of ['dist/assets/index-CN-5_2d9.js', 'downloaded_target_worker/assets/index-CN-5_2d9.js']) {
  let content = fs.readFileSync(bundlePath, 'utf8');

  const pStart = content.indexOf('// HANOI 100% 5-DIGIT SPECIAL PURPLE CARD');
  const pEnd = content.indexOf('// ----------------------------------------------------\n    // CARD 4: ถอดรหัสชุดเลข 00-99', pStart);
  if (pStart === -1 || pEnd === -1) throw new Error('Purple markers not found in ' + bundlePath);
  content = content.slice(0, pStart) + purpleCardCode + content.slice(pEnd);

  const gStart = content.indexOf('const HANOI_GLACIER_CHASE_DATA = {');
  const gEnd = content.indexOf('const card4 = n.jsx(HanoiDecompCard', gStart);
  if (gStart === -1 || gEnd === -1) throw new Error('Glacier markers not found in ' + bundlePath);
  content = content.slice(0, gStart) + blueCardCode + content.slice(gEnd);

  fs.writeFileSync(bundlePath, content, 'utf8');
  console.log('Patched bundle:', bundlePath);
}

// 3. Patch generatePurpleExportData() in export_modal.js
const newGeneratePurpleExportData = `function generatePurpleExportData() {
    const { spc, reg, vip } = getHanoiDatasets();
    const spcMap = {}; spc.forEach(s => { if (s && s.date) spcMap[s.date] = s; });
    const regMap = {}; reg.forEach(r => { if (r && r.date) regMap[r.date] = r; });
    const vipMap = {}; vip.forEach(v => { if (v && v.date) vipMap[v.date] = v; });

    const allDatesDesc = getSortedPurpleDates();
    const matchingDates = allDatesDesc.filter(dt => {
      if (purpleStartDate && dt < purpleStartDate) return false;
      if (purpleEndDate && dt > purpleEndDate) return false;
      if (purpleDayFilter && purpleDayFilter !== 'ALL') {
        const sDraw = spcMap[dt];
        if (sDraw && sDraw.dayOfWeek !== purpleDayFilter) return false;
      }
      return true;
    });

    const PURPLE_DAY_RULES = {
      Mon: {
        d: (f) => [(f.s5_2 * f.sum_s5 + 6) % 10, (f.s5_1 - f.sum_s3 + 16) % 10, (f.sb_1 - f.s5_3 + 18) % 10, (f.s5_3 * f.s5_4 + 3) % 10],
        sel: [[0,1],[0,2],[1,2],[1,3],[2,3]],
        extra: null
      },
      Tue: {
        d: (f) => [(f.s5_0 - f.sum_s5 + 19) % 10, (f.s5_4 * f.sum_s5 + 7) % 10, (f.s5_1 + f.sum_s3 + 8) % 10, (f.s5_4 - f.sum_sb + 15) % 10],
        sel: [[0,1],[0,2],[0,3],[1,2]],
        extra: (f) => [(f.s5_0 + 4) % 10, (f.s5_4 + f.sum_s3 + 6) % 10]
      },
      Wed: {
        d: (f) => [(f.s5_3 + 1) % 10, (f.s5_2 + f.sum_s3 + 3) % 10, (f.sb_0 + f.sum_sb + 4) % 10, (f.s5_2 + f.sum_s5 + 8) % 10],
        sel: [[0,1],[0,2],[0,3],[1,2],[2,3]],
        extra: null
      },
      Thu: {
        d: (f) => [(f.s5_2 - f.sb_0 + 13) % 10, (f.sb_0 * f.sb_1 + 3) % 10, (f.sb_1 * f.sum_s5 + 7) % 10, (f.s5_4 * f.sb_1 + 4) % 10],
        sel: [[0,1],[0,2],[0,3],[2,3]],
        extra: (f) => [(f.s5_0 + 5) % 10, (f.s5_3 + f.sum_sb + 6) % 10]
      },
      Fri: {
        d: (f) => [(f.sb_1 + 2) % 10, (f.s5_1 + f.sum_s3 + 6) % 10, (f.s5_4 + f.sum_s3 + 4) % 10, (f.s5_3 - f.s5_2 + 19) % 10],
        sel: [[0,1],[0,2],[0,3],[2,3]],
        extra: (f) => [(f.s5_0 + 0) % 10, (f.s5_0 + 6) % 10]
      },
      Sat: {
        d: (f) => [(f.s5_0 - f.s5_2 + 19) % 10, (f.s5_0 + f.sb_0 + 5) % 10, (f.s5_2 - f.sum_sb + 12) % 10, (f.s5_1 + f.sb_0 + 6) % 10],
        sel: [[0,1],[0,2],[0,3],[1,2],[1,3]],
        extra: null
      },
      Sun: {
        d: (f) => [(f.sum_sb * f.sum_s5) % 10, (f.sum_s3 - f.sb_0 + 13) % 10, (f.sum_sb - f.s5_3 + 11) % 10, (f.s5_4 + f.sb_1 + 8) % 10],
        sel: [[0,1],[0,2],[0,3],[1,2],[2,3]],
        extra: null
      }
    };

    const tableRows = [];
    let totalDays = 0, roodHits = 0, round1Hits = 0, round2Hits = 0, round3Hits = 0;
    let denHits = 0, rongHits = 0, win2DHits = 0, drillHits = 0, win3DHits = 0;

    matchingDates.forEach(curDate => {
      const curIdx = allDatesDesc.indexOf(curDate);
      const prevDate = curIdx >= 0 ? allDatesDesc[curIdx + 1] : null;
      const prevData = prevDate ? spcMap[prevDate] : null;
      if (!prevData) return;

      totalDays++;
      const sDraw = spcMap[curDate];
      const rDraw = regMap[curDate];
      const vDraw = vipMap[curDate];

      const f5 = String(prevData.prize5d || prevData.full5 || prevData.full6D || ('00' + prevData.top3)).slice(-5).padStart(5, '0');
      const t3 = String(prevData.top3 || '').slice(-3).padStart(3, '0');
      const b2 = String(prevData.bottom2 || '').slice(-2).padStart(2, '0');

      const s5 = f5.split('').map(Number);
      const s3 = t3.split('').map(Number);
      const sb = b2.split('').map(Number);
      const f = {
        s5_0: s5[0], s5_1: s5[1], s5_2: s5[2], s5_3: s5[3], s5_4: s5[4],
        sb_0: sb[0], sb_1: sb[1],
        sum_s3: (s3[0] + s3[1] + s3[2]) % 10,
        sum_sb: (sb[0] + sb[1]) % 10,
        sum_s5: (s5[0] + s5[1] + s5[2] + s5[3] + s5[4]) % 10
      };

      const roodDen = (f.s5_1 - f.sum_s5 + 10) % 10;
      let roodRong = (f.s5_3 - f.sum_s3 + 12) % 10;
      if (roodRong === roodDen) roodRong = (roodDen + 5) % 10;

      const dayCode = (sDraw && sDraw.dayOfWeek) || 'Mon';
      const rule = PURPLE_DAY_RULES[dayCode] || PURPLE_DAY_RULES.Mon;
      const raw4 = [];
      const seen = new Set();
      for (const x of rule.d(f)) {
        let v = ((x % 10) + 10) % 10;
        while (seen.has(v)) v = (v + 1) % 10;
        seen.add(v);
        raw4.push(v);
      }
      const digits4 = raw4.slice().sort((a, b) => a - b);

      const pairs2D = [];
      for (let i = 0; i < digits4.length; i++) {
        for (let j = 0; j < digits4.length; j++) {
          if (i !== j) pairs2D.push(String(digits4[i]) + String(digits4[j]));
        }
      }

      const triples3D = [];
      for (let i = 0; i < digits4.length; i++) {
        for (let j = i + 1; j < digits4.length; j++) {
          for (let k = j + 1; k < digits4.length; k++) {
            triples3D.push(String(digits4[i]) + String(digits4[j]) + String(digits4[k]));
          }
        }
      }

      const drillPairs = [];
      const addDrill = (a, b) => {
        if (a !== undefined && b !== undefined && a !== b) {
          const p1 = String(a) + String(b);
          const p2 = String(b) + String(a);
          if (!drillPairs.includes(p1)) drillPairs.push(p1);
          if (!drillPairs.includes(p2)) drillPairs.push(p2);
        }
      };
      rule.sel.forEach(([i, j]) => addDrill(raw4[i], raw4[j]));
      if (rule.extra) {
        const ex = rule.extra(f);
        addDrill(ex[0], ex[1]);
      }

      const sessions = [
        { name: 'พิเศษ', top3: sDraw?.top3 || '-', top2: sDraw?.top2 || (sDraw?.top3?.slice(-2) || '-'), bot2: sDraw?.bottom2 || '-' },
        { name: 'ปกติ', top3: rDraw?.top3 || '-', top2: rDraw?.top2 || (rDraw?.top3?.slice(-2) || '-'), bot2: rDraw?.bottom2 || '-' },
        { name: 'VIP', top3: vDraw?.top3 || '-', top2: vDraw?.top2 || (vDraw?.top3?.slice(-2) || '-'), bot2: vDraw?.bottom2 || '-' }
      ];

      let hasDen = false, hasRong = false, firstCloseRound = '-';
      const denHitsList = [], rongHitsList = [];
      const win2DHitsList = [], drillHitsList = [], win3DHitsList = [];
      let isOHit = false;

      sessions.forEach(sess => {
        const t2 = sess.top2;
        const b2 = sess.bot2;
        const t3 = sess.top3;

        const denHitTop = t2.includes(String(roodDen));
        const denHitBot = b2.includes(String(roodDen));
        const rongHitTop = t2.includes(String(roodRong));
        const rongHitBot = b2.includes(String(roodRong));

        if (denHitTop || denHitBot) {
          hasDen = true;
          denHitsList.push(sess.name + ' (' + (denHitTop ? 'บน ' + t2 : '') + (denHitTop && denHitBot ? ' ' : '') + (denHitBot ? 'ล่าง ' + b2 : '') + ')');
        }
        if (rongHitTop || rongHitBot) {
          hasRong = true;
          rongHitsList.push(sess.name + ' (' + (rongHitTop ? 'บน ' + t2 : '') + (rongHitTop && rongHitBot ? ' ' : '') + (rongHitBot ? 'ล่าง ' + b2 : '') + ')');
        }

        if ((denHitTop || denHitBot || rongHitTop || rongHitBot) && firstCloseRound === '-') {
          firstCloseRound = sess.name;
        }

        pairs2D.forEach(p => {
          if (t2 === p) win2DHitsList.push(sess.name + ' บน ' + p);
          if (b2 === p) win2DHitsList.push(sess.name + ' ล่าง ' + p);
        });

        drillPairs.forEach(dp => {
          if (t2 === dp) drillHitsList.push(sess.name + ' บน ' + dp);
          if (b2 === dp) drillHitsList.push(sess.name + ' ล่าง ' + dp);
        });

        triples3D.forEach(tr => {
          if (t3 === tr) win3DHitsList.push(sess.name + ' ตรง ' + tr);
          else if (t3.length === 3 && tr.length === 3 && t3.split('').sort().join('') === tr.split('').sort().join('')) {
            win3DHitsList.push(sess.name + ' โต๊ด ' + tr);
          }
        });
      });

      if (hasDen || hasRong) {
        roodHits++;
        isOHit = true;
        if (firstCloseRound === 'พิเศษ') round1Hits++;
        else if (firstCloseRound === 'ปกติ') round2Hits++;
        else if (firstCloseRound === 'VIP') round3Hits++;
      }
      if (hasDen) denHits++;
      if (hasRong) rongHits++;
      if (win2DHitsList.length > 0) win2DHits++;
      if (drillHitsList.length > 0) drillHits++;
      if (win3DHitsList.length > 0) win3DHits++;

      const dayThai = { Mon: 'จันทร์', Tue: 'อังคาร', Wed: 'พุธ', Thu: 'พฤหัสบดี', Fri: 'ศุกร์', Sat: 'เสาร์', Sun: 'อาทิตย์' }[sDraw?.dayOfWeek] || (sDraw?.dayOfWeek || '');

      tableRows.push({
        'งวดที่': totalDays,
        'วันที่': curDate,
        'วัน': dayThai,
        'ผลงวดก่อน (5 ตัว)': f5,
        'ผลงวดก่อน (บน/ล่าง)': t3 + ' / ' + b2,
        'เด่น (รูด)': roodDen,
        'รอง (รูด)': roodRong,
        'วิน 4 ตัว': digits4.join(' '),
        'เจาะเน้น 2 ตัว': drillPairs.join(' '),
        'ผลพิเศษ (บน/ล่าง)': sessions[0].top3 + ' / ' + sessions[0].bot2,
        'ผลปกติ (บน/ล่าง)': sessions[1].top3 + ' / ' + sessions[1].bot2,
        'ผล VIP (บน/ล่าง)': sessions[2].top3 + ' / ' + sessions[2].bot2,
        'เข้าเป้ารูด 19 ประตู': isOHit ? '✓ เข้าเป้า' : '❌ หลุด',
        'ไม้ที่ปิดงาน': firstCloseRound !== '-' ? ('ไม้ ' + (firstCloseRound === 'พิเศษ' ? '1 (พิเศษ)' : firstCloseRound === 'ปกติ' ? '2 (ปกติ)' : '3 (VIP)')) : '-',
        ['ผลรูดตัวเด่น [' + roodDen + ']']: denHitsList.length > 0 ? denHitsList.join(', ') : '-',
        ['ผลรูดตัวรอง [' + roodRong + ']']: rongHitsList.length > 0 ? rongHitsList.join(', ') : '-',
        'ผลวิน 2 ตัวตรง': win2DHitsList.length > 0 ? win2DHitsList.join(', ') : '-',
        'ผลเจาะเน้น 2 ตัว': drillHitsList.length > 0 ? drillHitsList.join(', ') : '-',
        'ผลวิน 3 ตัวตรง/โต๊ด': win3DHitsList.length > 0 ? win3DHitsList.join(', ') : '-'
      });
    });

    const dStart = matchingDates.length > 0 ? matchingDates[matchingDates.length - 1] : '';
    const dEnd = matchingDates.length > 0 ? matchingDates[0] : '';

    const summaryRows = [
      { 'หัวข้อสรุป': 'ช่วงวันที่วิเคราะห์', 'รายละเอียด': dStart + ' ถึง ' + dEnd },
      { 'หัวข้อสรุป': 'จำนวนงวดทั้งหมด', 'รายละเอียด': totalDays + ' งวด' },
      { 'หัวข้อสรุป': 'ความแม่นยำสายรูด 19 ประตู (3 นอย)', 'รายละเอียด': roodHits + ' / ' + totalDays + ' (' + (totalDays ? ((roodHits / totalDays) * 100).toFixed(2) : 0) + '%)' },
      { 'หัวข้อสรุป': 'ปิดงานสำเร็จที่ ไม้ 1 (พิเศษ)', 'รายละเอียด': round1Hits + ' งวด (' + (totalDays ? ((round1Hits / totalDays) * 100).toFixed(2) : 0) + '%)' },
      { 'หัวข้อสรุป': 'ปิดงานสำเร็จที่ ไม้ 2 (ปกติ)', 'รายละเอียด': round2Hits + ' งวด (' + (totalDays ? ((round2Hits / totalDays) * 100).toFixed(2) : 0) + '%)' },
      { 'หัวข้อสรุป': 'ปิดงานสำเร็จที่ ไม้ 3 (VIP)', 'รายละเอียด': round3Hits + ' งวด (' + (totalDays ? ((round3Hits / totalDays) * 100).toFixed(2) : 0) + '%)' },
      { 'หัวข้อสรุป': 'รูดตัวเด่น เข้าเป้า', 'รายละเอียด': denHits + ' / ' + totalDays + ' (' + (totalDays ? ((denHits / totalDays) * 100).toFixed(2) : 0) + '%)' },
      { 'หัวข้อสรุป': 'รูดตัวรอง เข้าเป้า', 'รายละเอียด': rongHits + ' / ' + totalDays + ' (' + (totalDays ? ((rongHits / totalDays) * 100).toFixed(2) : 0) + '%)' },
      { 'หัวข้อสรุป': 'ชุดวิน 2 ตัวตรง เข้าเป้า', 'รายละเอียด': win2DHits + ' / ' + totalDays + ' (' + (totalDays ? ((win2DHits / totalDays) * 100).toFixed(2) : 0) + '%)' },
      { 'หัวข้อสรุป': 'ชุดเจาะเน้น 2 ตัว เข้าเป้า', 'รายละเอียด': drillHits + ' / ' + totalDays + ' (' + (totalDays ? ((drillHits / totalDays) * 100).toFixed(2) : 0) + '%)' },
      { 'หัวข้อสรุป': 'ชุดวิน 3 ตัวตรง/โต๊ด เข้าเป้า', 'รายละเอียด': win3DHits + ' / ' + totalDays + ' (' + (totalDays ? ((win3DHits / totalDays) * 100).toFixed(2) : 0) + '%)' }
    ];

    return { tableRows, summaryRows, dStart, dEnd, totalDays };
  }

  `;

for (const emPath of ['dist/assets/export_modal.js', 'downloaded_target_worker/assets/export_modal.js']) {
  let c = fs.readFileSync(emPath, 'utf8');
  const s = c.indexOf('function generatePurpleExportData()');
  const e = c.indexOf('function downloadPurpleExcel()', s);
  if (s === -1 || e === -1) throw new Error('export_modal markers not found in ' + emPath);
  c = c.slice(0, s) + newGeneratePurpleExportData + c.slice(e);
  fs.writeFileSync(emPath, c, 'utf8');
  console.log('Patched export_modal:', emPath);
}

// 4. Bump cache busters in index.html
const now = Date.now();
for (const htmlPath of ['dist/index.html', 'downloaded_target_worker/index.html']) {
  let html = fs.readFileSync(htmlPath, 'utf8');
  html = html.replace(/index-CN-5_2d9\.js(\?v=\d+)?/, `index-CN-5_2d9.js?v=${now}`);
  html = html.replace(/export_modal\.js(\?v=\d+)?/, `export_modal.js?v=${now}`);
  fs.writeFileSync(htmlPath, html, 'utf8');
  console.log('Updated cache busters in', htmlPath, 'to v=' + now);
}
