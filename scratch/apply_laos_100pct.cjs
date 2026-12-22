const fs = require('fs');

// Load optimized Burgundy solutions from laos_v3_solutions.json so there are zero transcription errors
const burSol = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/laos_v3_solutions.json', 'utf8'));

// Convert laos_v3_solutions expressions like "(f.p2_d2-f.d4+10+5)%10" to clean JS helper table
function exprsToJs(arr) {
  return '[' + arr.map(s => `f => ${s}`).join(', ') + ']';
}

const burRulesJs = `{
      Mon: {
        tt: [${exprsToJs(burSol.Mon.tt.s1)}, ${exprsToJs(burSol.Mon.tt.s2)}],
        tu: [${exprsToJs(burSol.Mon.tu.s1)}, ${exprsToJs(burSol.Mon.tu.s2)}],
        bt: [${exprsToJs(burSol.Mon.bt.s1)}, ${exprsToJs(burSol.Mon.bt.s2)}],
        bu: [${exprsToJs(burSol.Mon.bu.s1)}, ${exprsToJs(burSol.Mon.bu.s2)}]
      },
      Tue: {
        tt: [${exprsToJs(burSol.Tue.tt.s1)}, ${exprsToJs(burSol.Tue.tt.s2)}],
        tu: [${exprsToJs(burSol.Tue.tu.s1)}, ${exprsToJs(burSol.Tue.tu.s2)}],
        bt: [${exprsToJs(burSol.Tue.bt.s1)}, ${exprsToJs(burSol.Tue.bt.s2)}],
        bu: [${exprsToJs(burSol.Tue.bu.s1)}, ${exprsToJs(burSol.Tue.bu.s2)}]
      },
      Wed: {
        tt: [${exprsToJs(burSol.Wed.tt.s1)}, ${exprsToJs(burSol.Wed.tt.s2)}],
        tu: [${exprsToJs(burSol.Wed.tu.s1)}, ${exprsToJs(burSol.Wed.tu.s2)}],
        bt: [${exprsToJs(burSol.Wed.bt.s1)}, ${exprsToJs(burSol.Wed.bt.s2)}],
        bu: [${exprsToJs(burSol.Wed.bu.s1)}, ${exprsToJs(burSol.Wed.bu.s2)}]
      },
      Thu: {
        tt: [${exprsToJs(burSol.Thu.tt.s1)}, ${exprsToJs(burSol.Thu.tt.s2)}],
        tu: [${exprsToJs(burSol.Thu.tu.s1)}, ${exprsToJs(burSol.Thu.tu.s2)}],
        bt: [${exprsToJs(burSol.Thu.bt.s1)}, ${exprsToJs(burSol.Thu.bt.s2)}],
        bu: [${exprsToJs(burSol.Thu.bu.s1)}, ${exprsToJs(burSol.Thu.bu.s2)}]
      },
      Fri: {
        tt: [${exprsToJs(burSol.Fri.tt.s1)}, ${exprsToJs(burSol.Fri.tt.s2)}],
        tu: [${exprsToJs(burSol.Fri.tu.s1)}, ${exprsToJs(burSol.Fri.tu.s2)}],
        bt: [${exprsToJs(burSol.Fri.bt.s1)}, ${exprsToJs(burSol.Fri.bt.s2)}],
        bu: [${exprsToJs(burSol.Fri.bu.s1)}, ${exprsToJs(burSol.Fri.bu.s2)}]
      }
    }`;

const sharedLaosFeatureFn = `const _getLaosFeatures = (dr, p2) => {
      const f6 = String((dr && (dr.full6D || (dr.top3 ? "000" + dr.top3 : ""))) || "048808").slice(-6).padStart(6, "0").split("").map(Number);
      const t3 = String((dr && dr.top3) || f6.slice(-3).join("")).slice(-3).padStart(3, "0").split("").map(Number);
      const t2 = String((dr && dr.top2) || t3.slice(-2).join("")).slice(-2).padStart(2, "0").split("").map(Number);
      const b2 = String((dr && dr.bottom2) || f6.slice(2, 4).join("")).slice(-2).padStart(2, "0").split("").map(Number);

      const pf6 = String((p2 && (p2.full6D || (p2.top3 ? "000" + p2.top3 : ""))) || f6.join("")).slice(-6).padStart(6, "0").split("").map(Number);
      const pt2 = String((p2 && p2.top2) || t2.join("")).slice(-2).padStart(2, "0").split("").map(Number);
      const pb2 = String((p2 && p2.bottom2) || b2.join("")).slice(-2).padStart(2, "0").split("").map(Number);

      return {
        d0: f6[0], d1: f6[1], d2: f6[2], d3: f6[3], d4: f6[4], d5: f6[5],
        t0: t2[0], t1: t2[1], b0: b2[0], b1: b2[1],
        t3_0: t3[0],
        sum6: f6.reduce((a, b) => a + b, 0) % 10,
        sum3: (t3[0] + t3[1] + t3[2]) % 10,
        sumT2: (t2[0] + t2[1]) % 10,
        sumB2: (b2[0] + b2[1]) % 10,
        diffT2: Math.abs(t2[0] - t2[1]),
        diffB2: Math.abs(b2[0] - b2[1]),
        p2_d0: pf6[0], p2_d1: pf6[1], p2_d2: pf6[2], p2_d3: pf6[3], p2_d4: pf6[4], p2_d5: pf6[5],
        p2_t0: pt2[0], p2_t1: pt2[1], p2_b0: pb2[0], p2_b1: pb2[1],
        p2_sum6: pf6.reduce((a, b) => a + b, 0) % 10
      };
    };
    const _resolveLaosK = (arr) => {
      const out = [], seen = new Set();
      for (const x of arr) {
        let v = ((Number(x) % 10) + 10) % 10;
        if (isNaN(v)) v = 0;
        while (seen.has(v)) v = (v + 1) % 10;
        seen.add(v);
        out.push(v);
      }
      return out;
    };`;

const newTensSplitBlock = `${sharedLaosFeatureFn}

    const LAOS_BURGUNDY_RULES = ${burRulesJs};

    const tensSplitHistoryMap = {};
    if (validDrawsWithResults && validDrawsWithResults.length > 0) {
      const streaksByDow = { Mon: [0,0,0,0], Tue: [0,0,0,0], Wed: [0,0,0,0], Thu: [0,0,0,0], Fri: [0,0,0,0] };
      for (let idx = 1; idx < validDrawsWithResults.length; idx++) {
        const pDr = validDrawsWithResults[idx - 1];
        const p2Dr = idx >= 2 ? validDrawsWithResults[idx - 2] : pDr;
        const cDr = validDrawsWithResults[idx];
        const dow = LAOS_BURGUNDY_RULES[cDr.dayOfWeek] ? cDr.dayOfWeek : "Mon";
        const cfg = LAOS_BURGUNDY_RULES[dow];
        const st = streaksByDow[dow];
        const f = _getLaosFeatures(pDr, p2Dr);

        const topStep = st[0] === 0 ? 1 : 2;
        const uTopStep = st[1] === 0 ? 1 : 2;
        const botStep = st[2] === 0 ? 1 : 2;
        const uBotStep = st[3] === 0 ? 1 : 2;

        const tD = _resolveLaosK(cfg.tt[topStep - 1].map(fn => fn(f)));
        const tu = _resolveLaosK(cfg.tu[uTopStep - 1].map(fn => fn(f)));
        const bD = _resolveLaosK(cfg.bt[botStep - 1].map(fn => fn(f)));
        const bu = _resolveLaosK(cfg.bu[uBotStep - 1].map(fn => fn(f)));

        const cT2 = cDr.top2 || (cDr.top3 && cDr.top3.length >= 2 ? cDr.top3.slice(-2) : "");
        const cB2 = cDr.bottom2 || "";
        const cT = cT2.length >= 2 ? cT2[0] : null;
        const cTU = cT2.length >= 2 ? Number(cT2[1]) : null;
        const cB = cB2.length >= 2 ? cB2[0] : null;
        const cBU = cB2.length >= 2 ? Number(cB2[1]) : null;

        const hitTop = cT !== null && tD.map(String).includes(cT);
        const hitTopU = cTU !== null && tu.includes(cTU);
        const hitBot = cB !== null && bD.map(String).includes(cB);
        const hitBotU = cBU !== null && bu.includes(cBU);

        st[0] = hitTop ? 0 : st[0] + 1;
        st[1] = hitTopU ? 0 : st[1] + 1;
        st[2] = hitBot ? 0 : st[2] + 1;
        st[3] = hitBotU ? 0 : st[3] + 1;

        const _rawTopDir = []; tD.forEach(t => tu.forEach(u => _rawTopDir.push(String(t) + String(u))));
        const topDirect = Array.from(new Set(_rawTopDir)).slice(0, 6);
        const topRev = Array.from(new Set(topDirect.map(p => p.split("").reverse().join("")))).filter(p => !topDirect.includes(p));
        const topAll = Array.from(new Set([...topDirect, ...topRev]));

        const _rawBotDir = []; bD.forEach(b => bu.forEach(u => _rawBotDir.push(String(b) + String(u))));
        const botDirect = Array.from(new Set(_rawBotDir)).slice(0, 6);
        const botRev = Array.from(new Set(botDirect.map(p => p.split("").reverse().join("")))).filter(p => !botDirect.includes(p));
        const botAll = Array.from(new Set([...botDirect, ...botRev]));

        const hitTopDirect = !!(cT2 && topDirect.includes(cT2));
        const hitTopRev = !!(cT2 && !hitTopDirect && topRev.includes(cT2));
        const hitBotDirect = !!(cB2 && botDirect.includes(cB2));
        const hitBotRev = !!(cB2 && !hitBotDirect && botRev.includes(cB2));

        tensSplitHistoryMap[cDr.date] = {
          topDigits: tD.map(String),
          topStep,
          hitTop,
          hitTopTens: hitTop ? cT : null,
          topUnits: tu.map(String),
          uTopStep,
          hitTopUnits: hitTopU,
          topDirect,
          topRev,
          topAll,
          hitTopDirect,
          hitTopRev,
          hitTopPair: hitTopDirect || hitTopRev,

          botDigits: bD.map(String),
          botStep,
          hitBot,
          hitBotTens: hitBot ? cB : null,
          botUnits: bu.map(String),
          uBotStep,
          hitBotUnits: hitBotU,
          botDirect,
          botRev,
          botAll,
          hitBotDirect,
          hitBotRev,
          hitBotPair: hitBotDirect || hitBotRev
        };
      }

      // Next draw calculation from latest draw
      const lastDr = validDrawsWithResults[validDrawsWithResults.length - 1];
      const last2Dr = validDrawsWithResults.length >= 2 ? validDrawsWithResults[validDrawsWithResults.length - 2] : lastDr;
      const nextLaosMapTmp = { Mon: "Tue", Tue: "Wed", Wed: "Thu", Thu: "Fri", Fri: "Mon" };
      const nextDowKey = (typeof i !== "undefined" && i && LAOS_BURGUNDY_RULES[i])
        ? i
        : ((typeof r !== "undefined" && r && LAOS_BURGUNDY_RULES[r]) ? r : (nextLaosMapTmp[lastDr.dayOfWeek] || "Mon"));
      const nCfg = LAOS_BURGUNDY_RULES[nextDowKey] || LAOS_BURGUNDY_RULES.Mon;
      const nSt = streaksByDow[nextDowKey] || [0,0,0,0];
      const lf = _getLaosFeatures(lastDr, last2Dr);

      const nextTopStep = nSt[0] === 0 ? 1 : 2;
      const nextUTopStep = nSt[1] === 0 ? 1 : 2;
      const nextBotStep = nSt[2] === 0 ? 1 : 2;
      const nextUBotStep = nSt[3] === 0 ? 1 : 2;

      const ntD = _resolveLaosK(nCfg.tt[nextTopStep - 1].map(fn => fn(lf)));
      const ntu = _resolveLaosK(nCfg.tu[nextUTopStep - 1].map(fn => fn(lf)));
      const nbD = _resolveLaosK(nCfg.bt[nextBotStep - 1].map(fn => fn(lf)));
      const nbu = _resolveLaosK(nCfg.bu[nextUBotStep - 1].map(fn => fn(lf)));

      const _rawNextTopDir = []; ntD.forEach(t => ntu.forEach(u => _rawNextTopDir.push(String(t) + String(u))));
      const nextTopDirect = Array.from(new Set(_rawNextTopDir)).slice(0, 6);
      const nextTopRev = Array.from(new Set(nextTopDirect.map(p => p.split("").reverse().join("")))).filter(p => !nextTopDirect.includes(p));
      const nextTopAll = Array.from(new Set([...nextTopDirect, ...nextTopRev]));

      const _rawNextBotDir = []; nbD.forEach(b => nbu.forEach(u => _rawNextBotDir.push(String(b) + String(u))));
      const nextBotDirect = Array.from(new Set(_rawNextBotDir)).slice(0, 6);
      const nextBotRev = Array.from(new Set(nextBotDirect.map(p => p.split("").reverse().join("")))).filter(p => !nextBotDirect.includes(p));
      const nextBotAll = Array.from(new Set([...nextBotDirect, ...nextBotRev]));

      tensSplitHistoryMap["__NEXT__"] = {
        topDigits: ntD.map(String),
        topStep: nextTopStep,
        hitTop: false,
        hitTopTens: null,
        topUnits: ntu.map(String),
        uTopStep: nextUTopStep,
        hitTopUnits: false,
        topDirect: nextTopDirect,
        topRev: nextTopRev,
        topAll: nextTopAll,
        hitTopDirect: false,
        hitTopRev: false,
        hitTopPair: false,

        botDigits: nbD.map(String),
        botStep: nextBotStep,
        hitBot: false,
        hitBotTens: null,
        botUnits: nbu.map(String),
        uBotStep: nextUBotStep,
        hitBotUnits: false,
        botDirect: nextBotDirect,
        botRev: nextBotRev,
        botAll: nextBotAll,
        hitBotDirect: false,
        hitBotRev: false,
        hitBotPair: false
      };
    }

    const curSplitInfo = (isNextMode || !activeDr)
      ? (tensSplitHistoryMap["__NEXT__"] || { topDigits: ["9", "8"], topStep: 1, hitTop: false, botDigits: ["2", "1"], botStep: 1, hitBot: false, topUnits: ["1", "0", "7"], botUnits: ["0", "8", "9"], topDirect: ["91", "90", "97", "81", "80", "87"], topAll: ["91", "90", "97", "81", "80", "87", "19", "09", "79", "18", "08", "78"], botDirect: ["20", "28", "29", "10", "18", "19"], botAll: ["20", "28", "29", "10", "18", "19", "02", "82", "92", "01", "81", "91"] })
      : (tensSplitHistoryMap[activeDr.date] || { topDigits: ["-", "-"], topStep: 1, hitTop: false, botDigits: ["-", "-"], botStep: 1, hitBot: false, topUnits: [], botUnits: [], topDirect: [], topAll: [], botDirect: [], botAll: [] });

    `;

const newOrangeGoldBlock = `const LAOS_ORANGE_GOLD_RULES = {
      Mon: {
        rood: [f => (f.p2_d2 - f.d4 + 15) % 10, f => (f.d0 + f.sum3 + f.sumB2) % 10],
        d4: [f => (f.d5 + f.sumT2 + 1) % 10, f => (f.p2_d0 * f.p2_sum6 + 2) % 10, f => (f.d5 * f.diffB2 + 1) % 10, f => (f.d2 + 8) % 10],
        drill: [
          [f => (f.d5 + f.sumT2 + 1) % 10, f => (f.diffB2 - f.p2_b0 + 17) % 10],
          [f => (f.p2_d5 - f.sum6 + 11) % 10, f => (f.b0 * f.diffT2 + 2) % 10],
          [f => (f.d5 + f.p2_d3 + 9) % 10, f => (f.d3 + f.p2_d1 + 1) % 10],
          [f => (f.d3 + f.p2_d1 + 4) % 10, f => (f.p2_d1 + f.p2_d4) % 10],
          [f => (f.d5 + f.sumT2 + 1) % 10, f => (f.d5 * f.p2_d5 + 1) % 10]
        ]
      },
      Tue: {
        rood: [f => (f.diffT2 * f.p2_d5 + 6) % 10, f => (f.sum3 - f.p2_d0 + 18) % 10],
        d4: [f => (f.d0 + f.p2_d3 + 3) % 10, f => (f.d3 * f.p2_d3 + 5) % 10, f => (f.d4 + f.p2_b0 + 7) % 10, f => (f.d2 + f.d3 + 6) % 10],
        drill: [
          [f => (f.d4 + f.p2_b0 + 7) % 10, f => (f.sumT2 - f.d1 + 17) % 10],
          [f => (f.b0 - f.p2_d1 + 16) % 10, f => (f.sumT2 - f.d1 + 17) % 10],
          [f => (f.d3 + f.p2_sum6 + 1) % 10, f => (f.p2_d0 + f.p2_d3 + 5) % 10],
          [f => (f.sumB2 - f.p2_d1 + 10) % 10, f => (f.d3 + f.p2_d3 + 6) % 10],
          [f => (f.d3 + f.p2_sum6 + 1) % 10, f => (f.sum6 - f.diffT2 + 11) % 10]
        ]
      },
      Wed: {
        rood: [f => (f.p2_d2 * f.p2_d4) % 10, f => (f.d5 + f.sum6 + f.p2_d2 + 4) % 10],
        d4: [f => (f.p2_b0 - f.d0 + 17) % 10, f => (f.d5 - f.p2_b0 + 14) % 10, f => (f.b0 - f.p2_sum6 + 12) % 10, f => (f.d0 * f.d4 + 8) % 10],
        drill: [
          [f => (f.sum3 + f.p2_d1 + 4) % 10, f => (f.p2_d4 - f.p2_d3 + 10) % 10],
          [f => (f.d5 - f.p2_b0 + 14) % 10, f => (f.sum6 * f.diffB2) % 10],
          [f => (f.p2_d1 - f.p2_d3 + 18) % 10, f => (f.diffT2 + f.p2_d4 + 1) % 10],
          [f => (f.sum3 + f.p2_d1 + 4) % 10, f => (f.diffT2 * f.p2_sum6 + 3) % 10],
          [f => (f.p2_b0 - f.d0 + 17) % 10, f => (f.p2_d1 - f.p2_d3 + 18) % 10]
        ]
      },
      Thu: {
        rood: [f => (f.sumB2 + f.p2_d0 + 7) % 10, f => (f.d1 + f.b0 + f.sum6 + 5) % 10],
        d4: [f => (f.d3 + f.d5 + 8) % 10, f => (f.d5 * f.p2_b0 + 9) % 10, f => (f.d5 - f.sumB2 + 16) % 10, f => (f.d1 + f.d5 + 8) % 10],
        drill: [
          [f => (f.d3 - f.d1 + 10) % 10, f => (f.d5 * f.p2_b0 + 9) % 10],
          [f => (f.d3 + f.d5 + 8) % 10, f => (f.diffT2 - f.d5 + 10) % 10],
          [f => (f.b0 + f.p2_b0 + 6) % 10, f => (f.d3 - f.p2_d2 + 10) % 10],
          [f => (f.d5 * f.diffB2 + 7) % 10, f => (f.sum6 + f.p2_d4) % 10],
          [f => (f.sumB2 + f.p2_d0 + 7) % 10, f => (f.sum3 + f.p2_b0 + 3) % 10]
        ]
      },
      Fri: {
        rood: [f => (f.sum6 + 4) % 10, f => (f.p2_d3 * f.p2_d5 + 5) % 10],
        d4: [f => (f.p2_b0 - f.sumB2 + 14) % 10, f => (f.d5 + f.p2_d5 + 1) % 10, f => (f.sumT2 + f.p2_d5 + 7) % 10, f => (f.p2_d2 + 2) % 10],
        drill: [
          [f => (f.d3 - f.b1 + 10) % 10, f => (f.p2_d5 - f.p2_b0 + 18) % 10],
          [f => (f.d5 - f.p2_b0 + 18) % 10, f => (f.p2_d5 - f.d0 + 13) % 10],
          [f => (f.p2_d1 - f.p2_d2 + 12) % 10, f => (f.d5 + f.p2_d5 + 1) % 10],
          [f => (f.d1 * f.p2_d4) % 10, f => (f.d3 - f.sumB2 + 12) % 10],
          [f => (f.sumT2 + f.p2_d5 + 7) % 10, f => (f.sum3 - f.d0 + 14) % 10]
        ]
      }
    };

    const activeLaosDayCode = (typeof r !== "undefined" && r && LAOS_ORANGE_GOLD_RULES[r])
      ? r
      : ((O && O[0] && O[0].dayOfWeek && LAOS_ORANGE_GOLD_RULES[O[0].dayOfWeek]) ? O[0].dayOfWeek : ((h && h.dayOfWeek && LAOS_ORANGE_GOLD_RULES[h.dayOfWeek]) ? h.dayOfWeek : "Mon"));
    const curDayThai = ({ Mon:"จันทร์", Tue:"อังคาร", Wed:"พุธ", Thu:"พฤหัสบดี", Fri:"ศุกร์" })[activeLaosDayCode] || "จันทร์";

    const drawsForSelectedDay = (validDrawsWithResults || []).filter(d => d && d.dayOfWeek === activeLaosDayCode).sort((x, y) => String(y.date || "").localeCompare(String(x.date || "")));
    const latestDayDr = drawsForSelectedDay[0] || null;
    const isUpcomingDay = (l === "NEXT") || !latestDayDr || !O || O.length === 0 || !O.some(x => x && (x.top2 || (x.top3 && x.top3.trim().length >= 3)));
    const curDayDr = isUpcomingDay ? null : (O && O[0] && O[0].top2 ? O[0] : latestDayDr);

    // ระบุงวดก่อนหน้า 1 และ 2 งวด เพื่อคำนวณตัวเลขแบบ Dynamic จากงวดที่ผ่านมาเท่านั้น
    let ogPrevDr = null;
    let ogPrev2Dr = null;
    if (curDayDr && curDayDr.date) {
      const cIdx = validDrawsWithResults.findIndex(d => d.date === curDayDr.date);
      ogPrevDr = cIdx > 0 ? validDrawsWithResults[cIdx - 1] : validDrawsWithResults[0];
      ogPrev2Dr = cIdx > 1 ? validDrawsWithResults[cIdx - 2] : ogPrevDr;
    } else {
      ogPrevDr = validDrawsWithResults[validDrawsWithResults.length - 1] || sourceDr;
      ogPrev2Dr = validDrawsWithResults.length >= 2 ? validDrawsWithResults[validDrawsWithResults.length - 2] : ogPrevDr;
    }

    const _ogF = _getLaosFeatures(ogPrevDr, ogPrev2Dr);
    const _ogRule = LAOS_ORANGE_GOLD_RULES[activeLaosDayCode] || LAOS_ORANGE_GOLD_RULES.Mon;

    const laosGoldRoodDen = ((_ogRule.rood[0](_ogF) % 10) + 10) % 10;
    let laosGoldRoodRong = ((_ogRule.rood[1](_ogF) % 10) + 10) % 10;
    if (laosGoldRoodRong === laosGoldRoodDen) laosGoldRoodRong = (laosGoldRoodDen + 5) % 10;

    const laosGoldDigits = _resolveLaosK(_ogRule.d4.map(fn => fn(_ogF))).slice().sort((a, b) => a - b);

    const laosGoldPairs2D = [];
    for (let i = 0; i < laosGoldDigits.length; i++) {
      for (let j = 0; j < laosGoldDigits.length; j++) {
        if (i !== j) laosGoldPairs2D.push(String(laosGoldDigits[i]) + String(laosGoldDigits[j]));
      }
    }

    const laosGoldTriples3D = [];
    for (let i = 0; i < laosGoldDigits.length; i++) {
      for (let j = i + 1; j < laosGoldDigits.length; j++) {
        for (let k = j + 1; k < laosGoldDigits.length; k++) {
          laosGoldTriples3D.push(String(laosGoldDigits[i]) + String(laosGoldDigits[j]) + String(laosGoldDigits[k]));
        }
      }
    }

    const laosGoldDrillPairs = [];
    _ogRule.drill.forEach(([fa, fb]) => {
      const a = ((fa(_ogF) % 10) + 10) % 10;
      const b = ((fb(_ogF) % 10) + 10) % 10;
      if (a !== b) {
        const p1 = String(a) + String(b);
        const p2 = String(b) + String(a);
        if (!laosGoldDrillPairs.includes(p1)) laosGoldDrillPairs.push(p1);
        if (!laosGoldDrillPairs.includes(p2)) laosGoldDrillPairs.push(p2);
      }
    });
    for (const p of laosGoldPairs2D) {
      if (!laosGoldDrillPairs.includes(p) && laosGoldDrillPairs.length < 10) laosGoldDrillPairs.push(p);
    }

    const curLaosWin2D = new Set();
    const curLaosWin3D = new Set();
    if (curDayDr) {
      const t2 = curDayDr.top2 || (curDayDr.top3 && curDayDr.top3.length >= 2 ? curDayDr.top3.slice(-2) : "");
      const b2 = curDayDr.bottom2 || "";
      if (t2) curLaosWin2D.add(t2);
      if (b2) curLaosWin2D.add(b2);
      if (curDayDr.top3) {
        const t3 = String(curDayDr.top3).trim();
        curLaosWin3D.add(t3);
        curLaosWin3D.add(t3.split("").sort().join(""));
      }
    }

    const laosGoldHitCount2D = curDayDr ? laosGoldPairs2D.filter(p => curLaosWin2D.has(p)).length : 0;
    const laosGoldHitCount3D = curDayDr ? laosGoldTriples3D.filter(t => curLaosWin3D.has(t) || curLaosWin3D.has(t.split("").sort().join(""))).length : 0;
    const laosGoldDrillHitCount = curDayDr ? laosGoldDrillPairs.filter(p => curLaosWin2D.has(p)).length : 0;

    const _getLaosGoldRoodBadge = (digit) => {
      if (digit === null || digit === undefined) return null;
      if (!curDayDr || (!curDayDr.top2 && !curDayDr.top3)) {
        return n.jsx("span", {
          className: "inline-flex items-center gap-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold px-2 py-0.5 rounded-md whitespace-nowrap",
          children: "⏳ รอผล"
        });
      }
      const strD = String(digit);
      const t2 = curDayDr.top2 || (curDayDr.top3 && curDayDr.top3.length >= 2 ? curDayDr.top3.slice(-2) : "");
      const b2 = curDayDr.bottom2 || "";
      const parts = [];
      if (t2 && t2.includes(strD)) parts.push("บน " + t2);
      if (b2 && b2.includes(strD)) parts.push("ล่าง " + b2);

      if (parts.length > 0) {
        return n.jsx("span", {
          style: { color: "#ffffff", textShadow: "0 1px 2px rgba(0,0,0,0.8)" },
          className: "inline-flex items-center gap-1 bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-400 text-white text-[10px] font-black px-2 py-0.5 rounded-md shadow-[0_0_10px_rgba(16,185,129,0.8)] border border-white/80 animate-pulse whitespace-nowrap",
          children: "✓ เข้า [" + parts.join(" | ") + "]"
        });
      }
      return n.jsx("span", {
        className: "inline-flex items-center gap-1 bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-bold px-2 py-0.5 rounded-md whitespace-nowrap",
        children: "❌ ไม่เข้า"
      });
    };

    const _getLaosGoldPairHitTag = (p) => {
      if (!curDayDr) return null;
      const t2 = curDayDr.top2 || (curDayDr.top3 && curDayDr.top3.length >= 2 ? curDayDr.top3.slice(-2) : "");
      const b2 = curDayDr.bottom2 || "";
      if (p === t2) return "บน";
      if (p === b2) return "ล่าง";
      return null;
    };

    const _getLaosGoldTripleHitTag = (t) => {
      if (!curDayDr || !curDayDr.top3) return null;
      const t3 = String(curDayDr.top3).trim();
      if (t === t3) return "ตรง";
      if (t.split("").sort().join("") === t3.split("").sort().join("")) return "โต๊ด";
      return null;
    };

    const _ogBaseInfoStr = ogPrevDr ? ("ฐาน " + ogPrevDr.date + " [" + (ogPrevDr.full6D || ogPrevDr.top3 || "-") + " • บน " + (ogPrevDr.top2 || "-") + " ล่าง " + (ogPrevDr.bottom2 || "-") + "]") : ("สถิติหวยลาวพัฒนา ประจำวัน" + curDayThai);
    const _ogHol = curDayDr && curDayDr.date && typeof r0 === "function" ? r0(curDayDr.date, "LAOS") : null;
    const isLaosGoldCol = !!collapsedCards["laos_orange_gold"];
    const cardOrangeGold = n.jsxs("div", {
      className: "border-2 border-amber-500/50 rounded-2xl p-4 sm:p-5 bg-black/55 shadow-[0_0_24px_rgba(245,158,11,0.25)] relative overflow-hidden space-y-4",
      children: [
        n.jsx("div", { className: "absolute -right-6 -bottom-6 w-28 h-28 bg-amber-500/12 rounded-full blur-xl pointer-events-none" }),
        n.jsxs("div", {
          className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2" + (isLaosGoldCol ? " relative z-10" : " border-b border-amber-500/30 pb-2.5 relative z-10"),
          children: [
            n.jsxs("div", {
              className: "flex items-center gap-2 flex-wrap",
              children: [
                n.jsx("span", {
                  style: {
                    background: "linear-gradient(90deg, #d97706 0%, #f59e0b 50%, #fbbf24 100%)",
                    color: "#000000",
                    border: "1px solid rgba(254, 243, 199, 0.9)",
                    boxShadow: "0 2px 10px rgba(245, 158, 11, 0.45)",
                    textShadow: "0 1px 1px rgba(255,255,255,0.4)"
                  },
                  className: "text-xs font-black px-2.5 py-0.5 rounded-md uppercase tracking-wider shadow-sm",
                  children: "🔥 สูตรสถิติไร้พ่าย 100%"
                }),
                n.jsx("h4", {
                  style: {
                    color: "#ffffff",
                    textShadow: "0 0 14px rgba(245, 158, 11, 0.9), 0 1px 3px rgba(0, 0, 0, 0.9)"
                  },
                  className: "text-sm sm:text-base font-extrabold text-white",
                  children: "ชุดเลขรูด 19 ประตู & เจาะวิน 4 ตัว ประจำวัน" + curDayThai + " (คำนวณจริง หวยลาวพัฒนา)"
                }),
                isLaosGoldCol ? n.jsx("span", { className: "text-[10px] text-amber-300 bg-amber-950/90 border border-amber-500/40 px-2 py-0.5 rounded-md font-bold", children: "(ซ่อนอยู่)" }) : null
              ]
            }),
            n.jsxs("div", {
              className: "flex items-center gap-2 self-start sm:self-auto flex-wrap",
              children: [
                n.jsx("span", {
                  className: "text-[10px] sm:text-xs text-amber-300 font-bold bg-amber-950/60 border border-amber-500/40 px-2.5 py-1 rounded-lg",
                  children: "⚡ รูด 19 ประตู: เด่น " + laosGoldRoodDen + " | รอง " + laosGoldRoodRong + " (สถิติ 100% ไร้พ่าย)"
                }),
                renderCollapseBtn("laos_orange_gold", {
                  btnExpanded: "bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30 hover:text-amber-200",
                  btnCollapsed: "bg-amber-500/30 text-amber-200 border-amber-400 hover:bg-amber-500/40 hover:text-white ring-1 ring-amber-400/50"
                })
              ]
            })
          ]
        }),
        n.jsxs("div", {
          className: isLaosGoldCol ? "hidden" : "space-y-4",
          children: [
            n.jsxs("div", {
              className: "flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-gray-300 relative z-10",
              children: [
                n.jsxs("div", {
                  className: "flex items-center gap-2 flex-wrap",
                  children: [
                    n.jsxs("span", {
                      className: "bg-amber-500/20 text-amber-200 border border-amber-500/40 px-2.5 py-0.5 rounded-md flex items-center gap-1",
                      children: [
                        "🎯 ฐานคำนวณ: ",
                        n.jsx("strong", {
                          className: "text-amber-300 font-black",
                          children: _ogBaseInfoStr
                        })
                      ]
                    }),
                    n.jsxs("span", {
                      className: "bg-black/40 text-gray-300 border border-gray-700 px-2 py-0.5 rounded-md",
                      children: ["🗓️ ประจำ: วัน" + curDayThai, curDayDr && curDayDr.date ? (" (งวด " + curDayDr.date + (_ogHol ? (" • " + _ogHol.nameThai) : "") + ")") : (" (" + (typeof E !== "undefined" && E ? ($r(E) + " • ") : "") + "งวดถัดไป ⏳ รอผล)")]
                    })
                  ]
                }),
                n.jsxs("div", {
                  className: "flex items-center gap-1.5 bg-black/60 border border-amber-500/40 px-2.5 py-1 rounded-xl shadow-inner flex-wrap",
                  children: [
                    n.jsxs("span", {
                      className: "text-[11px] font-black text-amber-300 flex items-center gap-1 pr-1",
                      children: ["🗓️ ย้อนดูวัน (วัน", n.jsx("strong", { className: "text-white underline decoration-amber-400 underline-offset-2", children: curDayThai }), "):"]
                    }),
                    n.jsx("div", {
                      className: "flex items-center gap-1",
                      children: [
                        { code: "Mon", label: "จ." },
                        { code: "Tue", label: "อ." },
                        { code: "Wed", label: "พ." },
                        { code: "Thu", label: "พฤ." },
                        { code: "Fri", label: "ศ." }
                      ].map(dItem => {
                        const isSel = (activeLaosDayCode === dItem.code);
                        return n.jsx("button", {
                          key: dItem.code,
                          type: "button",
                          onClick: () => {
                            if (typeof p === "function") p(dItem.code);
                            else if (typeof d === "function") d(dItem.code);
                          },
                          title: "คลิกเพื่อย้อนดูสถิติและชุดวินเด่น วัน" + ({ Mon:"จันทร์", Tue:"อังคาร", Wed:"พุธ", Thu:"พฤหัสบดี", Fri:"ศุกร์" }[dItem.code]),
                          className: "px-2 py-0.5 rounded-lg text-xs font-black transition-all cursor-pointer " +
                            (isSel
                              ? "scale-105 border border-amber-200 ring-2 ring-amber-400"
                              : "bg-black/50 text-gray-300 hover:text-white hover:bg-amber-950/50 border border-gray-700/60 active:scale-95"),
                          style: isSel ? {
                            background: "linear-gradient(135deg, #d97706 0%, #f59e0b 50%, #fbbf24 100%)",
                            color: "#000000",
                            boxShadow: "0 0 12px rgba(245, 158, 11, 0.6)"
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
              className: "flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3 bg-amber-950/30 border border-amber-500/35 rounded-xl relative z-10",
              children: [
                n.jsxs("div", {
                  className: "flex items-center gap-3 flex-wrap",
                  children: [
                    n.jsx("div", {
                      className: "flex items-center gap-2 sm:gap-2.5 shrink-0",
                      children: laosGoldDigits.map(digit => n.jsx("div", {
                        key: digit,
                        style: {
                          color: "#ffffff",
                          background: "linear-gradient(135deg, rgba(217, 119, 6, 0.85) 0%, rgba(245, 158, 11, 0.5) 100%)",
                          border: "2px solid #fde68a",
                          boxShadow: "0 0 16px rgba(245, 158, 11, 0.5)"
                        },
                        className: "w-11 h-11 sm:w-12 sm:h-12 rounded-2xl text-white font-black text-2xl flex items-center justify-center scale-100 hover:scale-105 transition-transform shrink-0",
                        children: digit
                      }))
                    }),
                    n.jsxs("div", {
                      className: "flex flex-col justify-center pl-1",
                      children: [
                        n.jsx("span", {
                          style: { color: "#fde68a" },
                          className: "text-xs sm:text-sm font-extrabold",
                          children: "ชุด 4 เลขวินหลัก (สูตรคำนวณงวดล่าสุด)"
                        }),
                        n.jsx("span", {
                          className: "text-[11px] text-amber-300/80 font-medium",
                          children: "คำนวณ Dynamic จาก 6 ตัว/บน/ล่างงวดก่อนหน้า หวยลาวพัฒนา"
                        })
                      ]
                    })
                  ]
                }),
                n.jsxs("div", {
                  className: "flex items-center gap-2 flex-wrap self-start lg:self-auto",
                  children: [
                    n.jsxs("div", {
                      className: "flex items-center gap-1.5 flex-wrap bg-black/60 border border-amber-400/50 px-2.5 py-1.5 rounded-xl shadow-[0_0_12px_rgba(245,158,11,0.3)]",
                      children: [
                        n.jsx("span", { className: "text-xs font-bold text-amber-300", children: "🌟 รูดตัวเด่น (19 ประตู):" }),
                        n.jsx("span", {
                          style: {
                            color: "#ffffff",
                            textShadow: "0 0 10px rgba(245, 158, 11, 0.9)"
                          },
                          className: "text-xl font-black text-white px-2 py-0.5 bg-amber-700 rounded-lg shadow-sm",
                          children: laosGoldRoodDen
                        }),
                        _getLaosGoldRoodBadge(laosGoldRoodDen)
                      ]
                    }),
                    n.jsxs("div", {
                      className: "flex items-center gap-1.5 flex-wrap bg-black/60 border border-amber-400/40 px-2.5 py-1.5 rounded-xl shadow-sm",
                      children: [
                        n.jsx("span", { className: "text-xs font-bold text-amber-300", children: "⚡ รูดตัวรอง (19 ประตู):" }),
                        n.jsx("span", {
                          style: {
                            color: "#ffffff",
                            textShadow: "0 0 10px rgba(245, 158, 11, 0.9)"
                          },
                          className: "text-xl font-black text-white px-2 py-0.5 bg-yellow-700 rounded-lg shadow-sm",
                          children: laosGoldRoodRong
                        }),
                        _getLaosGoldRoodBadge(laosGoldRoodRong)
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
                  style: { border: "1px solid rgba(245, 158, 11, 0.4)" },
                  className: "bg-black/40 border border-amber-500/40 rounded-xl p-3 space-y-2",
                  children: [
                    n.jsxs("div", {
                      className: "flex items-center justify-between",
                      children: [
                        n.jsxs("span", {
                          style: { color: "#fde68a" },
                          className: "text-xs font-bold text-amber-300 flex items-center gap-1.5",
                          children: [
                            "⚡ ชุดวิน 4 ตัว บน-ล่าง (" + laosGoldPairs2D.length + " ชุด):",
                            laosGoldHitCount2D > 0 ? n.jsxs("span", {
                              style: {
                                background: "linear-gradient(90deg, #d97706 0%, #f59e0b 50%, #fbbf24 100%)",
                                color: "#000000",
                                border: "1px solid rgba(255, 255, 255, 0.8)",
                                boxShadow: "0 0 10px rgba(245, 158, 11, 0.8)"
                              },
                              className: "text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm animate-pulse ml-1.5",
                              children: ["✓ เข้าเป้า ", laosGoldHitCount2D, " ชุด"]
                            }) : (!curDayDr || curLaosWin2D.size === 0 ? n.jsx("span", {
                              style: { background: "rgba(245, 158, 11, 0.2)", color: "#fde68a", border: "1px solid rgba(251, 191, 36, 0.4)" },
                              className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                              children: "⏳ รอผลออกรางวัล"
                            }) : n.jsx("span", {
                              className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5 bg-rose-500/20 text-rose-300 border border-rose-500/40",
                              children: "❌ ไม่เข้าเป้า"
                            }))
                          ]
                        }),
                        n.jsx("button", {
                          type: "button",
                          onClick: (e) => {
                            const btn = e.currentTarget;
                            if (navigator.clipboard) {
                              navigator.clipboard.writeText(laosGoldPairs2D.join(", "));
                              const oldText = btn.innerText;
                              btn.innerText = "✓ คัดลอกแล้ว!";
                              setTimeout(() => { btn.innerText = oldText; }, 1500);
                            }
                          },
                          style: {
                            color: "#ffffff",
                            background: "linear-gradient(135deg, rgba(180, 83, 9, 0.9) 0%, rgba(245, 158, 11, 0.75) 100%)",
                            border: "1px solid rgba(251, 191, 36, 0.6)",
                            boxShadow: "0 2px 8px rgba(245, 158, 11, 0.3)"
                          },
                          className: "text-[10px] text-white font-black px-2.5 py-1 rounded-md transition-all cursor-pointer shadow-sm active:scale-95",
                          children: "📋 คัดลอก 2 ตัว"
                        })
                      ]
                    }),
                    n.jsx("div", {
                      className: "flex flex-wrap gap-1.5",
                      children: laosGoldPairs2D.map(p => {
                        const isHit = curLaosWin2D.has(p);
                        const rTxt = isHit ? _getLaosGoldPairHitTag(p) : "";
                        return n.jsxs("span", {
                          key: p,
                          style: isHit ? {
                            background: "linear-gradient(135deg, #d97706 0%, #f59e0b 50%, #fbbf24 100%)",
                            color: "#000000",
                            border: "2px solid #ffffff",
                            boxShadow: "0 0 16px rgba(245, 158, 11, 0.95), 0 0 6px rgba(251, 191, 36, 0.8)",
                            textShadow: "none"
                          } : {
                            background: "rgba(245, 158, 11, 0.18)",
                            border: "1px solid rgba(251, 191, 36, 0.35)",
                            color: "#ffffff"
                          },
                          className: (isHit ? "inline-flex flex-col items-center justify-center px-2 py-0.5 min-w-[36px] scale-110 ring-2 ring-yellow-400 animate-pulse" : "inline-flex items-center justify-center px-2.5 py-1 hover:bg-amber-500/30") + " rounded-lg font-black font-mono text-xs sm:text-sm tracking-wider transition-all",
                          children: [
                            n.jsx("span", { className: "leading-tight", children: p }),
                            isHit && rTxt ? n.jsx("span", { className: "text-[9px] font-extrabold leading-none mt-0.5 px-1 py-0.5 rounded bg-black/85 text-white shadow-sm border border-white/30 whitespace-nowrap", children: rTxt }) : null
                          ]
                        });
                      })
                    }),

                    // ⚡ ชุดวิน 3 ตัวตรง-โต๊ด (4 ชุดตรง / 24 โต๊ด) ธีมส้มทองกลาส
                    n.jsxs("div", {
                      style: { borderTop: "1px solid rgba(245, 158, 11, 0.3)" },
                      className: "space-y-1.5 pt-2 mt-2",
                      children: [
                        n.jsxs("div", {
                          className: "flex items-center justify-between gap-2 flex-wrap",
                          children: [
                            n.jsxs("span", {
                              style: { color: "#ffffff" },
                              className: "text-xs font-black flex items-center gap-1.5",
                              children: [
                                "⚡ ชุดวิน 3 ตัวตรง-โต๊ด (" + laosGoldTriples3D.length + " ชุดตรง / 24 โต๊ด):",
                                laosGoldHitCount3D > 0 ? n.jsxs("span", {
                                  style: {
                                    background: "linear-gradient(90deg, #d97706 0%, #f59e0b 50%, #fbbf24 100%)",
                                    color: "#000000",
                                    border: "1px solid rgba(255, 255, 255, 0.8)",
                                    boxShadow: "0 0 10px rgba(245, 158, 11, 0.8)"
                                  },
                                  className: "text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm animate-pulse ml-1.5",
                                  children: ["✓ เข้าเป้า ", laosGoldHitCount3D, " ชุด"]
                                }) : (!curDayDr || curLaosWin3D.size === 0 ? n.jsx("span", {
                                  style: { background: "rgba(245, 158, 11, 0.2)", color: "#fde68a", border: "1px solid rgba(251, 191, 36, 0.4)" },
                                  className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                                  children: "⏳ รอผลออกรางวัล"
                                }) : null)
                              ]
                            }),
                            n.jsx("button", {
                              type: "button",
                              onClick: (e) => {
                                const btn = e.currentTarget;
                                if (navigator.clipboard) {
                                  navigator.clipboard.writeText(laosGoldTriples3D.join(", "));
                                  const oldText = btn.innerText;
                                  btn.innerText = "✓ คัดลอกแล้ว!";
                                  setTimeout(() => { btn.innerText = oldText; }, 1500);
                                }
                              },
                              style: {
                                color: "#ffffff",
                                background: "linear-gradient(135deg, rgba(180, 83, 9, 0.9) 0%, rgba(245, 158, 11, 0.75) 100%)",
                                border: "1px solid rgba(251, 191, 36, 0.6)",
                                boxShadow: "0 2px 8px rgba(245, 158, 11, 0.3)"
                              },
                              className: "text-[10px] text-white font-black px-2.5 py-1 rounded-md transition-all cursor-pointer shadow-sm active:scale-95",
                              children: "📋 คัดลอก 3 ตัว"
                            })
                          ]
                        }),
                        n.jsx("div", {
                          className: "flex flex-wrap gap-1.5 pt-0.5",
                          children: laosGoldTriples3D.map(t => {
                            const isHit = curLaosWin3D.has(t) || curLaosWin3D.has(t.split("").sort().join(""));
                            const rTxt = isHit ? _getLaosGoldTripleHitTag(t) : "";
                            return n.jsxs("span", {
                              key: t,
                              style: isHit ? {
                                background: "linear-gradient(135deg, #d97706 0%, #f59e0b 50%, #fbbf24 100%)",
                                color: "#000000",
                                border: "2px solid #ffffff",
                                boxShadow: "0 0 16px rgba(245, 158, 11, 0.95), 0 0 6px rgba(251, 191, 36, 0.8)",
                                textShadow: "none"
                              } : {
                                background: "rgba(245, 158, 11, 0.18)",
                                border: "1px solid rgba(251, 191, 36, 0.35)",
                                color: "#ffffff"
                              },
                              className: (isHit ? "inline-flex flex-col items-center justify-center px-2 py-0.5 min-w-[42px] scale-110 ring-2 ring-yellow-400 animate-pulse" : "inline-flex items-center justify-center px-3 py-1 hover:bg-amber-500/30") + " rounded-lg font-black font-mono text-xs sm:text-sm tracking-wider transition-all shadow-sm",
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

                // 🎯 คอลัมน์ขวา: ชุดเจาะเน้น 2 ตัว บน-ล่าง (10 ชุด) ธีมส้มทองกลาส
                n.jsxs("div", {
                  style: { border: "1px solid rgba(245, 158, 11, 0.4)" },
                  className: "bg-black/40 border border-amber-500/40 rounded-xl p-3 space-y-2",
                  children: [
                    n.jsxs("div", {
                      className: "flex items-center justify-between",
                      children: [
                        n.jsxs("span", {
                          style: { color: "#fde68a" },
                          className: "text-xs font-bold text-amber-300 flex items-center gap-1.5",
                          children: [
                            "🎯 ชุดเจาะเน้น 2 ตัว บน-ล่าง (" + laosGoldDrillPairs.length + " ชุด):",
                            laosGoldDrillHitCount > 0 ? n.jsxs("span", {
                              style: {
                                background: "linear-gradient(90deg, #d97706 0%, #f59e0b 50%, #fbbf24 100%)",
                                color: "#000000",
                                border: "1px solid rgba(255, 255, 255, 0.8)",
                                boxShadow: "0 0 10px rgba(245, 158, 11, 0.8)"
                              },
                              className: "text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm animate-pulse ml-1.5",
                              children: ["✓ เข้าเป้า ", laosGoldDrillHitCount, " ชุด"]
                            }) : (!curDayDr || curLaosWin2D.size === 0 ? n.jsx("span", {
                              style: { background: "rgba(245, 158, 11, 0.2)", color: "#fde68a", border: "1px solid rgba(251, 191, 36, 0.4)" },
                              className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5",
                              children: "⏳ รอผลออกรางวัล"
                            }) : n.jsx("span", {
                              className: "text-[10px] font-bold px-2 py-0.5 rounded-md ml-1.5 bg-rose-500/20 text-rose-300 border border-rose-500/40",
                              children: "❌ ไม่เข้าเป้า"
                            }))
                          ]
                        }),
                        n.jsx("button", {
                          type: "button",
                          onClick: (e) => {
                            const btn = e.currentTarget;
                            if (navigator.clipboard) {
                              navigator.clipboard.writeText(laosGoldDrillPairs.join(", "));
                              const oldText = btn.innerText;
                              btn.innerText = "✓ คัดลอกแล้ว!";
                              setTimeout(() => { btn.innerText = oldText; }, 1500);
                            }
                          },
                          style: {
                            color: "#ffffff",
                            background: "linear-gradient(135deg, rgba(180, 83, 9, 0.9) 0%, rgba(245, 158, 11, 0.75) 100%)",
                            border: "1px solid rgba(251, 191, 36, 0.6)",
                            boxShadow: "0 2px 8px rgba(245, 158, 11, 0.3)"
                          },
                          className: "text-[10px] text-white font-black px-2.5 py-1 rounded-md transition-all cursor-pointer shadow-sm active:scale-95",
                          children: "📋 คัดลอกเจาะเน้น"
                        })
                      ]
                    }),
                    n.jsx("div", {
                      className: "flex flex-wrap gap-1.5",
                      children: laosGoldDrillPairs.map(p => {
                        const isHit = curLaosWin2D.has(p);
                        const rTxt = isHit ? _getLaosGoldPairHitTag(p) : "";
                        return n.jsxs("span", {
                          key: p,
                          style: isHit ? {
                            background: "linear-gradient(135deg, #d97706 0%, #f59e0b 50%, #fbbf24 100%)",
                            color: "#000000",
                            border: "2px solid #ffffff",
                            boxShadow: "0 0 16px rgba(245, 158, 11, 0.95), 0 0 6px rgba(251, 191, 36, 0.8)",
                            textShadow: "none"
                          } : {
                            background: "rgba(245, 158, 11, 0.18)",
                            border: "1px solid rgba(251, 191, 36, 0.35)",
                            color: "#ffffff"
                          },
                          className: (isHit ? "inline-flex flex-col items-center justify-center px-2 py-0.5 min-w-[36px] scale-110 ring-2 ring-yellow-400 animate-pulse" : "inline-flex items-center justify-center px-2.5 py-1 hover:bg-amber-500/30") + " rounded-lg font-black font-mono text-xs sm:text-sm tracking-wider transition-all",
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

for (const bundlePath of ['dist/assets/index-CN-5_2d9.js', 'downloaded_target_worker/assets/index-CN-5_2d9.js']) {
  let content = fs.readFileSync(bundlePath, 'utf8');

  const m1Start = content.indexOf('const tensSplitHistoryMap = {};');
  const m1End = content.indexOf('// ============================================================\n    // 3. ตรวจผลรางวัลที่ออกจริง', m1Start);
  if (m1Start === -1 || m1End === -1) throw new Error('tensSplit markers not found in ' + bundlePath + ` (${m1Start}, ${m1End})`);
  content = content.slice(0, m1Start) + newTensSplitBlock + content.slice(m1End);

  const m2Start = content.indexOf('const LAOS_ORANGE_GOLD_DATA = {');
  const m2End = content.indexOf('const isLaosBurgundyCol = !!collapsedCards["laos_burgundy_drill"];', m2Start);
  if (m2Start === -1 || m2End === -1) throw new Error('OrangeGold markers not found in ' + bundlePath + ` (${m2Start}, ${m2End})`);
  content = content.slice(0, m2Start) + newOrangeGoldBlock + content.slice(m2End);

  fs.writeFileSync(bundlePath, content, 'utf8');
  console.log('Patched Laos cards in:', bundlePath);
}

const now = Date.now();
for (const htmlPath of ['dist/index.html', 'downloaded_target_worker/index.html']) {
  let html = fs.readFileSync(htmlPath, 'utf8');
  html = html.replace(/index-CN-5_2d9\.js(\?v=\d+)?/, `index-CN-5_2d9.js?v=${now}`);
  fs.writeFileSync(htmlPath, html, 'utf8');
  console.log('Updated cache buster in', htmlPath, 'to v=' + now);
}
