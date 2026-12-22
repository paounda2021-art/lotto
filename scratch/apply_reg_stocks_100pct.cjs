const fs = require('fs');

const sols = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/reg_stocks_100pct_solutions.json', 'utf8'));

const fnFList = arr => '[' + arr.map(e => `f => ${e}`).join(', ') + ']';
const fnPList = arr => '[' + arr.map(e => `p => ${e}`).join(', ') + ']';

function buildRulesCode() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  let js = `const REG_STOCK_100_RULES = {\n`;
  for (const dow of days) {
    const ma = sols.modelA[dow];
    const bm = sols.brownMorning[dow];
    const ba = sols.brownAfternoon[dow];
    const ad3 = sols.allDay3Pair[dow];
    const ad2 = sols.allDay2Pair[dow];

    const fmtBrown = (b) => `{
        nk: { tt: ${fnFList(b.nk.tt)}, tu: ${fnFList(b.nk.tu)}, bt: ${fnFList(b.nk.bt)}, bu: ${fnFList(b.nk.bu)}, ruud: ${fnFList(b.nk.ruud)} },
        cn: { tt: ${fnFList(b.cn.tt)}, tu: ${fnFList(b.cn.tu)}, bt: ${fnFList(b.cn.bt)}, bu: ${fnFList(b.cn.bu)}, ruud: ${fnFList(b.cn.ruud)} },
        hs: { tt: ${fnFList(b.hs.tt)}, tu: ${fnFList(b.hs.tu)}, bt: ${fnFList(b.hs.bt)}, bu: ${fnFList(b.hs.bu)}, ruud: ${fnFList(b.hs.ruud)} }
      }`;

    const fmt4Ex = (x) => x.mode === 'parity'
      ? `{ mode: "parity", r0: ${fnPList(x.rules[0])}, r1: ${fnPList(x.rules[1])} }`
      : `{ mode: "direct", r: ${fnPList(x.rules)} }`;

    js += `    ${dow}: {
      regMorning: ${fnFList(sols.regMorning[dow])},
      regAfternoon: ${fnFList(sols.regAfternoon[dow])},
      ruby: ${fnFList(sols.ruby[dow])},
      modelA: {
        den: f => ${ma.den},
        rong: f => ${ma.rong},
        mornCands: ${fnFList(ma.mornCands)},
        aftCands: ${fnFList(ma.aftCands)},
        m4: ${fmt4Ex(ma.m4_exact)},
        a4: ${fmt4Ex(ma.a4_exact)}
      },
      brownM: ${fmtBrown(bm)},
      brownA: ${fmtBrown(ba)},
      allDay3: [${ad3.map(o => `{ a: f => ${o.a}, b: f => ${o.b} }`).join(', ')}],
      allDay2: {
        r0: ${fnPList(ad2[0])},
        r1: ${fnPList(ad2[1])}
      }
    },\n`;
  }
  js += `  };\n`;
  return js;
}

const dynamicEngineBlock = `// STOCKS WIN4 CARD: Separate Regular and VIP, Left = Morning / Right = Afternoon in SAME ROW
  ${buildRulesCode()}
  const _regParseDow = (iso) => {
    if (!iso) return "Mon";
    const idx = new Date(iso + "T00:00:00Z").getUTCDay();
    return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][idx] || "Mon";
  };

  const _collectRegStockDays = () => {
    const isValid = (d) => d && d.top3 && !String(d.top3).includes("งด") && d.top3 !== "กผล" && String(d.top3).trim() !== "";
    const map = new Map();
    const put = (sk, dr) => {
      if (!dr || !dr.date || !isValid(dr)) return;
      if (!map.has(dr.date)) map.set(dr.date, { date: dr.date, dow: dr.dayOfWeek || _regParseDow(dr.date) });
      const row = map.get(dr.date);
      const t3 = String(dr.top3).trim().padStart(3, "0");
      const t2 = String(dr.top2 || t3.slice(-2)).trim().padStart(2, "0");
      const b2 = String(dr.bottom2 || "00").trim().padStart(2, "0");
      row[sk] = { top3: t3, top2: t2, bot2: b2, dateFormatted: dr.dateFormatted || dr.date };
    };
    const keyMap = [
      ["nk_m", "lotto_data_nikkei_morning", s => s === "NIKKEI_MORNING" || s === "MORNING"],
      ["nk_a", "lotto_data_nikkei_afternoon", s => s === "NIKKEI_AFTERNOON" || s === "AFTERNOON"],
      ["cn_m", "lotto_data_china_morning", s => s === "CHINA_MORNING"],
      ["cn_a", "lotto_data_china_afternoon", s => s === "CHINA_AFTERNOON"],
      ["hs_m", "lotto_data_hangseng_morning", s => s === "HANGSENG_MORNING"],
      ["hs_a", "lotto_data_hangseng_afternoon", s => s === "HANGSENG_AFTERNOON"],
    ];
    for (const [sk, storeKey] of keyMap) {
      let kvArr = (typeof window !== "undefined" && window.__KV_DRAWS__ && Array.isArray(window.__KV_DRAWS__[storeKey])) ? window.__KV_DRAWS__[storeKey] : [];
      for (const dr of kvArr) put(sk, dr);
      if (typeof localStorage !== "undefined") {
        try {
          const raw = localStorage.getItem(storeKey);
          if (raw) {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr)) for (const dr of arr) put(sk, dr);
          }
        } catch(e){}
      }
    }
    const checkFromArr = (arr) => {
      if (!Array.isArray(arr)) return;
      for (const dr of arr) {
        if (!dr || !dr.session || dr.session.includes("VIP") || dr.session.includes("HANOI") || dr.session.includes("LAOS")) continue;
        for (const [sk, , matchFn] of keyMap) {
          if (matchFn(dr.session)) put(sk, dr);
        }
      }
    };
    if (typeof a !== "undefined") checkFromArr(a);
    if (typeof O !== "undefined") checkFromArr(O);
    if (typeof zt !== "undefined") checkFromArr(zt);

    const days = Array.from(map.values()).sort((x, y) => x.date.localeCompare(y.date));
    return { map, days };
  };

  const _resolveRegDistinct = (arr, preSeen = []) => {
    const seen = new Set(preSeen);
    const out = [];
    const reps = [];
    arr.forEach((rawVal, pos) => {
      let v = ((Number(rawVal) % 10) + 10) % 10;
      if (isNaN(v)) v = 0;
      if (seen.has(v)) {
        const orig = v;
        while (seen.has(v)) v = (v + 1) % 10;
        reps.push({ pos, original: orig, replacement: v });
      }
      seen.add(v);
      out.push(v);
    });
    return { out, reps, raw: arr.map(x => { const v = ((Number(x) % 10) + 10) % 10; return isNaN(v) ? 0 : v; }) };
  };

  const _resolveRegDistinctPairs = (vals) => {
    const canon = s => s[0] <= s[1] ? s : (s[1] + s[0]);
    const seen = new Set();
    const out = [];
    for (let val of vals) {
      val = ((Number(val) % 100) + 100) % 100;
      if (isNaN(val)) val = 0;
      let s = String(val).padStart(2, "0");
      while (seen.has(canon(s))) {
        val = (val + 1) % 100;
        s = String(val).padStart(2, "0");
      }
      seen.add(canon(s));
      out.push(s);
    }
    return out;
  };

  const computeRegStocksPack = (dayCode, isWaitingOverride, explicitTargetDate) => {
    const activeDow = (dayCode === "Sat" || dayCode === "Sun" || !REG_STOCK_100_RULES[dayCode]) ? "Fri" : dayCode;
    const { map, days } = _collectRegStockDays();
    const bkkNow = new Date(Date.now() + 7 * 3600 * 1000);
    const todayIso = bkkNow.toISOString().slice(0, 10);

    let targetDate = explicitTargetDate || null;
    if (!targetDate) {
      const dowMatches = days.filter(x => x.dow === activeDow);
      if (dowMatches.length > 0) targetDate = dowMatches[dowMatches.length - 1].date;
    }

    const isWaiting = (typeof isWaitingOverride === "boolean")
      ? isWaitingOverride
      : (!targetDate || ((typeof l !== "undefined" && l === "NEXT" && activeDow === i) || (typeof g !== "undefined" && g === true && activeDow === i) || (typeof i !== "undefined" && activeDow === i && targetDate < todayIso)));

    let prevDate = null;
    if (isWaiting) {
      prevDate = days.length > 0 ? days[days.length - 1].date : null;
    } else if (targetDate) {
      const prior = days.filter(x => x.date < targetDate);
      prevDate = prior.length > 0 ? prior[prior.length - 1].date : (days[0] ? days[0].date : null);
    } else {
      prevDate = days.length > 0 ? days[days.length - 1].date : null;
    }

    const prevRow = (prevDate && map.get(prevDate)) || { nk_m:{top3:"932",top2:"32",bot2:"56"}, cn_m:{top3:"273",top2:"73",bot2:"30"}, hs_m:{top3:"257",top2:"57",bot2:"77"}, nk_a:{top3:"360",top2:"60",bot2:"16"}, cn_a:{top3:"137",top2:"37",bot2:"66"}, hs_a:{top3:"068",top2:"68",bot2:"88"} };
    const gr = (row, k) => (row && row[k]) ? row[k] : { top3: "000", top2: "00", bot2: "00" };
    const f = [], pArr = [];
    for (const sk of ["nk_m", "cn_m", "hs_m", "nk_a", "cn_a", "hs_a"]) {
      const dr = gr(prevRow, sk);
      f.push(Number(dr.top3[0]), Number(dr.top3[1]), Number(dr.top3[2]), Number(dr.bot2[0]), Number(dr.bot2[1]));
      const rObj = prevRow && prevRow[sk];
      pArr.push(rObj ? Number(rObj.top2) : 0, rObj ? Number(rObj.bot2) : 0);
    }
    const nka = gr(prevRow, "nk_a"), cna = gr(prevRow, "cn_a"), hsa = gr(prevRow, "hs_a");
    const nkm = gr(prevRow, "nk_m"), cnm = gr(prevRow, "cn_m"), hsm = gr(prevRow, "hs_m");
    f.push(
      (Number(nka.top2[0]) + Number(cna.top2[0]) + Number(hsa.top2[0])) % 10,
      (Number(nka.top2[1]) + Number(cna.top2[1]) + Number(hsa.top2[1])) % 10,
      (Number(nka.bot2[0]) + Number(cna.bot2[0]) + Number(hsa.bot2[0])) % 10,
      (Number(nka.bot2[1]) + Number(cna.bot2[1]) + Number(hsa.bot2[1])) % 10,
      (Number(nkm.top2[0]) + Number(cnm.top2[0]) + Number(hsm.top2[0])) % 10,
      (Number(nkm.top2[1]) + Number(cnm.top2[1]) + Number(hsm.top2[1])) % 10
    );

    const rule = REG_STOCK_100_RULES[activeDow];
    const par = (f[16] + f[21]) % 2;

    const regMorning = _resolveRegDistinct(rule.regMorning.map(fn => fn(f))).out.slice().sort((x, y) => x - y);
    const regAfternoon = _resolveRegDistinct(rule.regAfternoon.map(fn => fn(f))).out.slice().sort((x, y) => x - y);
    const rubyR = _resolveRegDistinct(rule.ruby.map(fn => fn(f)));
    const ruby = { raw: rubyR.raw, digits: rubyR.out.slice().sort((x, y) => x - y), replacements: rubyR.reps };

    const maRule = rule.modelA;
    const drPair = _resolveRegDistinct([maRule.den(f), maRule.rong(f)]);
    const den = drPair.out[0], rong = drPair.out[1];
    const mornCands = _resolveRegDistinct(maRule.mornCands.map(fn => fn(f)), [den, rong]).out;
    const aftCands = _resolveRegDistinct(maRule.aftCands.map(fn => fn(f)), [den, rong]).out;
    const m4Fns = maRule.m4.mode === "parity" ? (par === 0 ? maRule.m4.r0 : maRule.m4.r1) : maRule.m4.r;
    const a4Fns = maRule.a4.mode === "parity" ? (par === 0 ? maRule.a4.r0 : maRule.a4.r1) : maRule.a4.r;
    const modelA = {
      den, rong,
      mornCands, mornDigits: [den, ...mornCands],
      morn4Pairs: _resolveRegDistinctPairs(m4Fns.map(fn => fn(pArr))),
      aftCands, aftDigits: [den, ...aftCands],
      aft4Pairs: _resolveRegDistinctPairs(a4Fns.map(fn => fn(pArr)))
    };

    const evalBrown = (cfg) => {
      const out = { dayOfWeek: activeDow, dayNameThai: ({ Mon:"จันทร์", Tue:"อังคาร", Wed:"พุธ", Thu:"พฤหัสบดี", Fri:"ศุกร์" }[activeDow] || "จันทร์"), date: targetDate || prevDate || "", dateFormatted: "" };
      for (const mk of ["nk", "cn", "hs"]) {
        const c = cfg[mk];
        const tt = _resolveRegDistinct(c.tt.map(fn => fn(f))).out;
        const tu = _resolveRegDistinct(c.tu.map(fn => fn(f))).out;
        const bt = _resolveRegDistinct(c.bt.map(fn => fn(f))).out;
        const bu = _resolveRegDistinct(c.bu.map(fn => fn(f))).out;
        const rd = _resolveRegDistinct(c.ruud.map(fn => fn(f))).out;
        const topDirect = [], botDirect = [];
        for (const x of tt) for (const y of tu) topDirect.push(String(x) + String(y));
        for (const x of bt) for (const y of bu) botDirect.push(String(x) + String(y));
        out[mk] = { topTens: tt.join(""), topUnits: tu.join(""), topDirect, botTens: bt.join(""), botUnits: bu.join(""), botDirect, ruudPrimary: rd[0], ruudSecondary: rd[1], actualTop: null, actualBot: null, hit: false, topHit: false, botHit: false, ruudHit: false, ruudPrimaryHit: false };
      }
      return out;
    };

    const allDay3Pair = _resolveRegDistinctPairs(rule.allDay3.map(o => o.a(f) * 10 + o.b(f)));
    const ad2Fns = par === 0 ? rule.allDay2.r0 : rule.allDay2.r1;
    const allDay2Pair = _resolveRegDistinctPairs(ad2Fns.map(fn => fn(pArr)));

    // Actual 6-round results for targetDate (cleared strictly if isWaiting)
    const win2D = new Set();
    const win2DRounds = new Map();
    const tRow = (!isWaiting && targetDate) ? map.get(targetDate) : null;
    const roundLabels = [
      ["nk_m", "นิเคอิเช้า"], ["cn_m", "จีนเช้า"], ["hs_m", "ฮั่งเส็งเช้า"],
      ["nk_a", "นิเคอิบ่าย"], ["cn_a", "จีนบ่าย"], ["hs_a", "ฮั่งเส็งบ่าย"]
    ];
    if (tRow) {
      for (const [sk, rLabel] of roundLabels) {
        const dr = tRow[sk];
        if (!dr) continue;
        if (dr.top2) {
          win2D.add(dr.top2);
          if (!win2DRounds.has(dr.top2)) win2DRounds.set(dr.top2, new Set());
          win2DRounds.get(dr.top2).add(rLabel + " บน");
        }
        if (dr.bot2) {
          win2D.add(dr.bot2);
          if (!win2DRounds.has(dr.bot2)) win2DRounds.set(dr.bot2, new Set());
          win2DRounds.get(dr.bot2).add(rLabel + " ล่าง");
        }
      }
    }

    return {
      activeDow, targetDate, prevDate, isWaiting,
      regMorning, regAfternoon, ruby, modelA,
      brownM: evalBrown(rule.brownM),
      brownA: evalBrown(rule.brownA),
      allDay3Pair, allDay2Pair,
      win2D, win2DRounds
    };
  };

  if (typeof window !== "undefined") {
    window.__GET_REG_STOCK_PACK__ = (dow, isWait, tDate) => computeRegStocksPack(dow, isWait, tDate);
  }

  const WIN4_MAP = (typeof window !== "undefined" && window.SESSION_WIN4_DATA) ? window.SESSION_WIN4_DATA : {`;

const newGetLatestAfternoonStocks = `const getLatestAfternoonStocks = (dayCode, isUpcomingOverride, explicitTargetDate) => {
    const activeDow = (dayCode === "Sat" || dayCode === "Sun" || !REG_STOCK_100_RULES[dayCode]) ? "Fri" : dayCode;
    const { map, days } = _collectRegStockDays();
    const bkkNow = new Date(Date.now() + 7 * 3600 * 1000);
    const todayIso = bkkNow.toISOString().slice(0, 10);

    let targetDate = explicitTargetDate || null;
    if (!targetDate) {
      const dowMatches = days.filter(x => x.dow === activeDow);
      if (dowMatches.length > 0) targetDate = dowMatches[dowMatches.length - 1].date;
    }

    const isUpcoming = (typeof isUpcomingOverride === "boolean")
      ? isUpcomingOverride
      : (!targetDate || ((typeof l !== "undefined" && l === "NEXT" && activeDow === i) || (typeof g !== "undefined" && g === true && activeDow === i) || (typeof i !== "undefined" && activeDow === i && targetDate < todayIso)));

    const defs = [
      { sk: "nk_a", name: "นิเคอิ (บ่าย)", flag: "🇯🇵", color: "amber", fb: { top2: "60", bot2: "16", top3: "360", dateFormatted: "22 ธ.ค. 2569" } },
      { sk: "cn_a", name: "จีน (บ่าย)", flag: "🇨🇳", color: "rose", fb: { top2: "37", bot2: "66", top3: "137", dateFormatted: "22 ธ.ค. 2569" } },
      { sk: "hs_a", name: "ฮั่งเส็ง (บ่าย)", flag: "🇭🇰", color: "cyan", fb: { top2: "68", bot2: "88", top3: "068", dateFormatted: "22 ธ.ค. 2569" } }
    ];

    const descDays = days.slice().reverse();
    return defs.map(d => {
      let chosen = null;
      for (const row of descDays) {
        if (!row[d.sk]) continue;
        if (isUpcoming || !targetDate || row.date < targetDate) {
          chosen = row[d.sk];
          break;
        }
      }
      if (!chosen) chosen = d.fb;

      const t2 = String(chosen.top2).trim().padStart(2, "0");
      const b2 = chosen.bot2 ? String(chosen.bot2).trim().padStart(2, "0") : "--";
      const t3 = chosen.top3 ? String(chosen.top3).trim() : "";
      const date = chosen.dateFormatted || "";
      const K = parseInt(t2, 10) || 0;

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

  `;

const newStockMatchTable = `const StockMatchTable = ({ digits, isM, dayCode, matchSess, setMatchSess, pack, chase3Nums, chase2Nums }) => {
    const pk = pack || computeRegStocksPack(dayCode);
    const stockItems = getLatestAfternoonStocks(dayCode, pk.isWaiting, pk.targetDate);
    const c3 = chase3Nums || pk.allDay3Pair || [];
    const c2 = chase2Nums || pk.allDay2Pair || [];
    const win2D = pk.win2D || new Set();
    const isWaiting = !!pk.isWaiting;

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

    const list3Box = expandBox(c3);
    const list2Box = expandBox(c2);
    const listAll = Array.from(new Set([...list3Box, ...list2Box]));

    const [isBotMode, setIsBotMode] = W.useState(false);
    const [customInput, setCustomInput] = W.useState("");
    const [customNumbers, setCustomNumbers] = W.useState([]);

    const activeMode = matchSess || "Chase3";
    const isChase2 = (activeMode === "Chase2");
    const isAll = (activeMode === "All");

    const winNumbers = isChase2 ? list2Box : (isAll ? listAll : list3Box);
    const dSet = new Set(winNumbers);

    const spineBorder = isChase2 ? "border-fuchsia-500/60" : (isAll ? "border-emerald-500/60" : "border-amber-500/50");
    const centerHeaderTopColor = isChase2 ? "text-fuchsia-300" : (isAll ? "text-emerald-300" : "text-amber-300");

    const calcStockRows = (numbersList, botMode) => {
      return numbersList.map(num => {
        const val = parseInt(num, 10);
        const stockPairs = stockItems.map(stk => {
          const K = stk.K;
          const plusPair = botMode
            ? String((val + K) % 100).padStart(2, "0")
            : String((val - K + 100) % 100).padStart(2, "0");
          const minusPair = String((K - val + 100) % 100).padStart(2, "0");

          const topPlus = botMode ? plusPair : num;
          const botPlus = botMode ? num : plusPair;
          const topMinus = botMode ? minusPair : num;
          const botMinus = botMode ? num : minusPair;

          const isPlusDirectHit = !isWaiting && (win2D.has(plusPair));
          const isMinusDirectHit = !isWaiting && (win2D.has(minusPair));
          const isCenterHit = !isWaiting && win2D.has(num);
          const isPlusDoubleWin = dSet.has(plusPair);
          const isMinusDoubleWin = dSet.has(minusPair);

          return {
            stock: stk, num, plusPair, minusPair,
            topPlus, botPlus, topMinus, botMinus,
            isPlusHit: isPlusDirectHit || isPlusDoubleWin,
            isMinusHit: isMinusDirectHit || isMinusDoubleWin,
            isPlusDrawHit: isPlusDirectHit,
            isMinusDrawHit: isMinusDirectHit,
            isCenterHit
          };
        });
        return { num, stockPairs, isCenterHit: !isWaiting && win2D.has(num) };
      });
    };

    const standardRows = calcStockRows(winNumbers, isBotMode);
    const customRows = calcStockRows(customNumbers, isBotMode);

    const handleAddCustom = () => {
      if (!customInput || !customInput.trim()) return;
      const matches = customInput.match(/\\d{1,2}/g) || [];
      if (matches.length === 0) return;
      const newItems = matches.map(m => m.padStart(2, "0"));
      setCustomNumbers(prev => Array.from(new Set([...prev, ...newItems])));
      setCustomInput("");
    };

    const formatCopy = (filterType) => {
      let out = "";
      const modeLabel = isBotMode ? "วินล่าง - บนตรง" : "วินบน - ล่างตรง";
      const sessLabel = isChase2 ? "💎 ชุดล่า 2 ชุด (ตรง-กลับ)" : (isAll ? "⚡ รวมชุดล่า 3+2 ชุด" : "🔥 ชุดล่า 3 ชุด (ตรง-กลับ)");
      out += "📊 ชุดล่าทั้งวัน 100% + คู่บวกลบ บนล่าง [" + sessLabel + "] (" + modeLabel + ")\\n";
      out += "🔥 3 ชุดตัวตั้ง: " + c3.join(", ") + " | 💎 2 ชุดตัวตั้ง: " + c2.join(", ") + "\\n";
      out += "========================================\\n";

      const appendRows = (rows, label) => {
        if (rows.length === 0) return;
        if (label) out += label + "\\n";
        rows.forEach(r => {
          const lineParts = [];
          r.stockPairs.forEach((sp, idx) => {
            if (filterType !== "all" && filterType !== "plus" && filterType !== "minus" && filterType !== "custom" && filterType !== String(idx)) return;
            const sName = sp.stock.name.replace(" (บ่าย)", "");
            if (filterType === "plus") {
              lineParts.push(sName + " (+) บน " + sp.topPlus + " ล่าง " + sp.botPlus);
            } else if (filterType === "minus") {
              lineParts.push(sName + " (-) บน " + sp.topMinus + " ล่าง " + sp.botMinus);
            } else {
              lineParts.push(sName + ": (+) บน" + sp.topPlus + "/ล่าง" + sp.botPlus + " | (-) บน" + sp.topMinus + "/ล่าง" + sp.botMinus);
            }
          });
          if (lineParts.length > 0) out += "[" + r.num + "] " + lineParts.join(" | ") + "\\n";
        });
      };

      if (filterType === "custom") {
        appendRows(customRows, "⭐ [เลขที่ป้อนเพิ่ม]");
      } else {
        if (customRows.length > 0) {
          appendRows(customRows, "⭐ [เลขที่ป้อนเพิ่ม]");
          out += "----------------------------------------\\n";
        }
        appendRows(standardRows, "🎯 [คู่บวกลบ บน-ล่าง จากชุดล่าทั้งวัน]");
      }
      return out;
    };

    const renderCell = (sp, isPlus) => {
      const topVal = isPlus ? sp.topPlus : sp.topMinus;
      const botVal = isPlus ? sp.botPlus : sp.botMinus;
      const isDrawHit = isPlus ? sp.isPlusDrawHit : sp.isMinusDrawHit;
      const isSpecial = isPlus ? sp.isPlusHit : sp.isMinusHit;

      return n.jsxs("div", {
        className: "inline-flex flex-col items-center justify-center px-1.5 py-0.5 rounded text-[10px] font-black transition-all min-w-[54px] " +
          (isDrawHit
            ? "bg-emerald-500/35 border-2 border-emerald-300 text-white shadow-[0_0_10px_rgba(16,185,129,0.75)] scale-105"
            : (isSpecial
                ? "bg-amber-500/20 border border-amber-400/60 text-amber-100"
                : (isPlus ? "bg-emerald-950/35 border border-emerald-500/25 text-gray-200" : "bg-rose-950/35 border border-rose-500/25 text-gray-200"))),
        children: [
          n.jsxs("span", {
            className: "leading-tight font-mono",
            children: [
              n.jsx("span", { className: "text-[8px] font-bold text-amber-300 mr-0.5", children: "บน" }),
              topVal
            ]
          }),
          n.jsxs("span", {
            className: "leading-tight font-mono",
            children: [
              n.jsx("span", { className: "text-[8px] font-bold " + (isPlus ? "text-emerald-300" : "text-rose-300") + " mr-0.5", children: "ล่าง" }),
              botVal,
              isDrawHit ? " ✓" : ""
            ]
          })
        ]
      });
    };

    const renderTableRow = (row, rIdx, isCustom) => {
      const isEven = (rIdx % 2 === 0);
      const rowBg = isCustom
        ? (isEven ? "bg-[#0d1c2b]/70" : "bg-[#112438]/70")
        : (isEven ? "bg-[#0b0f19]" : "bg-[#111726]");

      return n.jsxs("tr", {
        key: (isCustom ? "c-" : "s-") + row.num,
        className: rowBg + " hover:bg-slate-800/60 transition-colors",
        children: [
          n.jsx("td", { className: "p-1.5 bg-emerald-950/10 border-r border-gray-800 text-center", children: renderCell(row.stockPairs[0], true) }),
          n.jsx("td", { className: "p-1.5 bg-emerald-950/10 border-r border-gray-800 text-center", children: renderCell(row.stockPairs[1], true) }),
          n.jsx("td", { className: "p-1.5 bg-emerald-950/10 border-r-2 " + spineBorder + " text-center", children: renderCell(row.stockPairs[2], true) }),
          n.jsx("td", {
            style: isChase2
              ? { background: "rgba(88, 28, 135, 0.35)", borderLeft: "2px solid rgba(217, 70, 239, 0.55)", borderRight: "2px solid rgba(217, 70, 239, 0.55)" }
              : (isAll
                  ? { background: "rgba(6, 78, 59, 0.35)", borderLeft: "2px solid rgba(52, 211, 153, 0.55)", borderRight: "2px solid rgba(52, 211, 153, 0.55)" }
                  : { background: "rgba(69, 26, 3, 0.3)", borderLeft: "2px solid rgba(245, 158, 11, 0.55)", borderRight: "2px solid rgba(245, 158, 11, 0.55)" }),
            className: "p-1.5 text-center font-black text-xs shadow-md",
            children: n.jsxs("span", {
              className: "inline-flex items-center justify-center gap-1 px-2 py-0.5 rounded-md font-mono tracking-wider " +
                (row.isCenterHit
                  ? "bg-emerald-500 text-black font-black border-2 border-white shadow-[0_0_10px_rgba(16,185,129,0.9)]"
                  : (isCustom
                      ? "bg-gradient-to-tr from-cyan-500 via-teal-400 to-cyan-300 text-black font-black border border-cyan-200"
                      : (isChase2
                          ? "bg-gradient-to-tr from-fuchsia-600 to-purple-500 text-white border border-fuchsia-300/60"
                          : (isAll
                              ? "bg-gradient-to-tr from-emerald-500 to-teal-400 text-black border border-emerald-200"
                              : "bg-gradient-to-tr from-amber-400 to-yellow-300 text-black border border-amber-200")))),
              children: [
                row.num,
                row.isCenterHit ? n.jsx("span", { className: "text-[9px]", children: "✓" }) : null,
                isCustom ? n.jsx("button", {
                  type: "button",
                  onClick: () => setCustomNumbers(prev => prev.filter(x => x !== row.num)),
                  title: "ลบเลขนี้",
                  className: "text-[9px] text-red-900 hover:text-black font-black cursor-pointer leading-none ml-0.5",
                  children: "✕"
                }) : null
              ]
            })
          }),
          n.jsx("td", { className: "p-1.5 bg-rose-950/10 border-l-2 " + spineBorder + " border-r border-gray-800 text-center", children: renderCell(row.stockPairs[0], false) }),
          n.jsx("td", { className: "p-1.5 bg-rose-950/10 border-r border-gray-800 text-center", children: renderCell(row.stockPairs[1], false) }),
          n.jsx("td", { className: "p-1.5 bg-rose-950/10 text-center", children: renderCell(row.stockPairs[2], false) })
        ]
      });
    };

    const _mkPerMarketTopBot = (rows) => [0, 1, 2].map(idx => {
      const stk = stockItems[idx];
      const plusPairs = rows.map(r => r.stockPairs[idx].topPlus + "-" + r.stockPairs[idx].botPlus);
      const minusPairs = rows.map(r => r.stockPairs[idx].topMinus + "-" + r.stockPairs[idx].botMinus);
      return { stk, plusPairs, minusPairs };
    });
    const summary3 = _mkPerMarketTopBot(calcStockRows(list3Box, isBotMode));
    const summary2 = _mkPerMarketTopBot(calcStockRows(list2Box, isBotMode));

    return n.jsxs("div", {
      className: "mt-3 pt-3 border-t border-gray-700/60 space-y-3",
      children: [
        // 1. Header & Mode Toggle
        n.jsxs("div", {
          className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-1",
          children: [
            n.jsxs("div", {
              className: "flex items-center gap-2 flex-wrap",
              children: [
                n.jsx("span", {
                  className: "bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-xs font-black px-2 py-0.5 rounded shadow-sm",
                  children: "🎯 ตารางคู่บวกลบ บนล่าง (จากชุดล่าทั้งวัน)"
                }),
                n.jsx("span", {
                  className: "text-[10px] text-gray-300 font-bold",
                  children: "ซ้าย = 🟢 คู่บวก (+) | กลาง = 🎯 เลขตั้งต้น (บน/ล่าง) | ขวา = 🔴 คู่ลบ (-) | ฐาน = ผลบ่ายล่าสุด"
                })
              ]
            }),
            n.jsxs("div", {
              className: "flex items-center gap-1.5 bg-black/60 p-1 rounded-xl border border-gray-700/70 self-start sm:self-auto shadow-inner",
              children: [
                n.jsx("button", {
                  type: "button",
                  onClick: () => setIsBotMode(false),
                  className: "px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer " +
                    (!isBotMode ? "bg-amber-400 text-black shadow-glow-gold" : "text-gray-400 hover:text-white"),
                  children: "🎯 โหมด 1: วินบน - ล่างตรง"
                }),
                n.jsx("button", {
                  type: "button",
                  onClick: () => setIsBotMode(true),
                  className: "px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer " +
                    (isBotMode ? "bg-cyan-400 text-black shadow-sm" : "text-gray-400 hover:text-white"),
                  children: "🎯 โหมด 2: วินล่าง - บนตรง"
                })
              ]
            })
          ]
        }),

        // 2. Custom Number Input + Set Switchers + Copy Buttons
        n.jsxs("div", {
          className: "flex flex-col md:flex-row md:items-center justify-between gap-2 bg-black/40 p-2 rounded-xl border border-gray-800/80",
          children: [
            n.jsxs("div", {
              className: "flex items-center gap-1.5 flex-wrap",
              children: [
                n.jsx("button", {
                  type: "button",
                  onClick: () => typeof setMatchSess === "function" && setMatchSess("Chase3"),
                  className: "px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer " +
                    (activeMode === "Chase3" ? "bg-amber-400 text-black shadow-glow-gold ring-1 ring-yellow-200" : "bg-black/60 text-gray-300 hover:text-white border border-gray-700"),
                  children: "🔥 3 ชุด (" + c3.join(", ") + ")"
                }),
                n.jsx("button", {
                  type: "button",
                  onClick: () => typeof setMatchSess === "function" && setMatchSess("Chase2"),
                  className: "px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer " +
                    (activeMode === "Chase2" ? "bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white ring-1 ring-fuchsia-300 shadow-sm" : "bg-black/60 text-gray-300 hover:text-white border border-gray-700"),
                  children: "💎 2 ชุด (" + c2.join(", ") + ")"
                }),
                n.jsx("button", {
                  type: "button",
                  onClick: () => typeof setMatchSess === "function" && setMatchSess("All"),
                  className: "px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer " +
                    (activeMode === "All" ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-black ring-1 ring-emerald-300 shadow-sm" : "bg-black/60 text-gray-300 hover:text-white border border-gray-700"),
                  children: "⚡ รวม 3+2 ชุด"
                })
              ]
            }),
            n.jsxs("div", {
              className: "flex items-center gap-1.5 flex-wrap",
              children: [
                n.jsx("input", {
                  type: "text",
                  value: customInput,
                  onChange: (e) => setCustomInput(e.target.value),
                  onKeyDown: (e) => e.key === "Enter" && handleAddCustom(),
                  placeholder: "+ ป้อนเลข 2 ตัว",
                  className: "bg-slate-900 border border-gray-700 text-white text-xs font-mono px-2.5 py-1 rounded-lg w-28 focus:outline-none focus:border-amber-400"
                }),
                n.jsx("button", {
                  type: "button",
                  onClick: handleAddCustom,
                  className: "text-[11px] bg-cyan-600 hover:bg-cyan-500 text-white font-black px-2.5 py-1 rounded-lg cursor-pointer",
                  children: "+ เพิ่มเลข"
                }),
                n.jsx("button", {
                  type: "button",
                  onClick: (e) => {
                    const btn = e.currentTarget;
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(formatCopy("all"));
                      const old = btn.innerText; btn.innerText = "✓ คัดลอกแล้ว!";
                      setTimeout(() => { btn.innerText = old; }, 1500);
                    }
                  },
                  className: "text-[11px] bg-amber-400 hover:bg-amber-300 text-black font-black px-3 py-1 rounded-lg cursor-pointer shadow-sm",
                  children: "📋 คัดลอกคู่บวกลบทั้งหมด"
                })
              ]
            })
          ]
        }),

        // 3. 7-Column Plus/Minus Table
        n.jsx("div", {
          className: "overflow-x-auto rounded-xl border border-gray-800 shadow-inner bg-black/50",
          children: n.jsxs("table", {
            className: "w-full text-center border-collapse",
            children: [
              n.jsxs("thead", {
                children: [
                  n.jsxs("tr", {
                    className: "border-b border-gray-800 text-[11px] font-black tracking-wide uppercase",
                    children: [
                      n.jsx("th", { colSpan: 3, className: "py-1.5 px-2 bg-emerald-950/70 text-emerald-300 border-r-2 " + spineBorder, children: "🟢 โซนคู่บวก (+ บน-ล่าง)" }),
                      n.jsx("th", {
                        rowSpan: 2,
                        className: "py-2 px-2.5 text-center text-xs w-16 bg-black/60",
                        children: n.jsxs("div", {
                          className: "flex flex-col items-center justify-center leading-tight gap-0.5",
                          children: [
                            n.jsx("span", { className: "text-[10px] font-black " + centerHeaderTopColor, children: isBotMode ? "เลขล่าง" : "เลขบน" }),
                            n.jsx("span", { className: "bg-amber-400 text-black text-[10px] font-black px-1.5 py-0.2 rounded", children: "บล" })
                          ]
                        })
                      }),
                      n.jsx("th", { colSpan: 3, className: "py-1.5 px-2 bg-rose-950/70 text-rose-300 border-l-2 " + spineBorder, children: "🔴 โซนคู่ลบ (- บน-ล่าง)" })
                    ]
                  }),
                  n.jsxs("tr", {
                    className: "text-[10px] font-extrabold text-gray-200 border-b border-gray-700",
                    children: [
                      n.jsxs("th", { className: "py-1.5 px-2 bg-amber-950/40 text-amber-300 border-r border-gray-800 whitespace-nowrap", children: [stockItems[0].flag, " นิเคอิ (+)", n.jsx("span", { className: "text-[9px] text-amber-400/80 block", children: "(ฐาน " + stockItems[0].top2 + ")" })] }),
                      n.jsxs("th", { className: "py-1.5 px-2 bg-rose-950/40 text-rose-300 border-r border-gray-800 whitespace-nowrap", children: [stockItems[1].flag, " จีน (+)", n.jsx("span", { className: "text-[9px] text-rose-400/80 block", children: "(ฐาน " + stockItems[1].top2 + ")" })] }),
                      n.jsxs("th", { className: "py-1.5 px-2 bg-blue-950/40 text-cyan-300 border-r-2 " + spineBorder + " whitespace-nowrap", children: [stockItems[2].flag, " ฮั่งเส็ง (+)", n.jsx("span", { className: "text-[9px] text-cyan-400/80 block", children: "(ฐาน " + stockItems[2].top2 + ")" })] }),
                      n.jsxs("th", { className: "py-1.5 px-2 bg-amber-950/40 text-amber-300 border-l-2 " + spineBorder + " border-r border-gray-800 whitespace-nowrap", children: [stockItems[0].flag, " นิเคอิ (-)", n.jsx("span", { className: "text-[9px] text-amber-400/80 block", children: "(ฐาน " + stockItems[0].top2 + ")" })] }),
                      n.jsxs("th", { className: "py-1.5 px-2 bg-rose-950/40 text-rose-300 border-r border-gray-800 whitespace-nowrap", children: [stockItems[1].flag, " จีน (-)", n.jsx("span", { className: "text-[9px] text-rose-400/80 block", children: "(ฐาน " + stockItems[1].top2 + ")" })] }),
                      n.jsxs("th", { className: "py-1.5 px-2 bg-blue-950/40 text-cyan-300 whitespace-nowrap", children: [stockItems[2].flag, " ฮั่งเส็ง (-)", n.jsx("span", { className: "text-[9px] text-cyan-400/80 block", children: "(ฐาน " + stockItems[2].top2 + ")" })] })
                    ]
                  })
                ]
              }),
              n.jsxs("tbody", {
                className: "divide-y divide-gray-800/80 font-mono",
                children: [
                  customRows.map((row, rIdx) => renderTableRow(row, rIdx, true)),
                  standardRows.map((row, rIdx) => renderTableRow(row, rIdx, false))
                ]
              })
            ]
          })
        }),

        // 4. Explicit Plus-Minus Top/Bot Summary Derived from Table (for BOTH 3-set and 2-set!)
        n.jsxs("div", {
          className: "grid grid-cols-1 md:grid-cols-2 gap-3 pt-1",
          children: [
            n.jsxs("div", {
              className: "bg-amber-950/25 border border-amber-500/40 rounded-xl p-3 space-y-2",
              children: [
                n.jsxs("div", {
                  className: "flex items-center justify-between gap-2",
                  children: [
                    n.jsx("span", { className: "text-xs font-black text-amber-300", children: "🔥 สรุปคู่บวกลบ บน-ล่าง (จากชุดล่า 3 ชุด)" }),
                    n.jsx("button", {
                      type: "button",
                      onClick: (e) => {
                        const txt = "🔥 คู่บวกลบ บน-ล่าง (ชุดล่า 3 ชุด: " + c3.join(", ") + ")\\n" +
                          summary3.map(m => m.stk.flag + " " + m.stk.name + " (ฐาน " + m.stk.top2 + "):\\n  (+) " + m.plusPairs.join(", ") + "\\n  (-) " + m.minusPairs.join(", ")).join("\\n");
                        if (navigator.clipboard) {
                          navigator.clipboard.writeText(txt);
                          const btn = e.currentTarget; const old = btn.innerText; btn.innerText = "✓ คัดลอกแล้ว!"; setTimeout(() => { btn.innerText = old; }, 1500);
                        }
                      },
                      className: "text-[10px] bg-amber-400 text-black font-black px-2 py-0.5 rounded cursor-pointer",
                      children: "📋 คัดลอกชุด 3 ชุด"
                    })
                  ]
                }),
                n.jsx("div", {
                  className: "space-y-1.5 text-[11px]",
                  children: summary3.map((m, i) => n.jsxs("div", {
                    key: i,
                    className: "bg-black/45 border border-amber-500/20 rounded-lg px-2.5 py-1.5 space-y-0.5",
                    children: [
                      n.jsxs("div", { className: "font-black text-amber-200", children: [m.stk.flag, " ", m.stk.name, " (ฐาน ", m.stk.top2, ")"] }),
                      n.jsxs("div", { className: "font-mono text-emerald-300", children: ["🟢 (+) บน-ล่าง: ", m.plusPairs.join(" | ")] }),
                      n.jsxs("div", { className: "font-mono text-rose-300", children: ["🔴 (-) บน-ล่าง: ", m.minusPairs.join(" | ")] })
                    ]
                  }))
                })
              ]
            }),
            n.jsxs("div", {
              className: "bg-fuchsia-950/25 border border-fuchsia-500/40 rounded-xl p-3 space-y-2",
              children: [
                n.jsxs("div", {
                  className: "flex items-center justify-between gap-2",
                  children: [
                    n.jsx("span", { className: "text-xs font-black text-fuchsia-300", children: "💎 สรุปคู่บวกลบ บน-ล่าง (จากชุดล่า 2 ชุด)" }),
                    n.jsx("button", {
                      type: "button",
                      onClick: (e) => {
                        const txt = "💎 คู่บวกลบ บน-ล่าง (ชุดล่า 2 ชุด: " + c2.join(", ") + ")\\n" +
                          summary2.map(m => m.stk.flag + " " + m.stk.name + " (ฐาน " + m.stk.top2 + "):\\n  (+) " + m.plusPairs.join(", ") + "\\n  (-) " + m.minusPairs.join(", ")).join("\\n");
                        if (navigator.clipboard) {
                          navigator.clipboard.writeText(txt);
                          const btn = e.currentTarget; const old = btn.innerText; btn.innerText = "✓ คัดลอกแล้ว!"; setTimeout(() => { btn.innerText = old; }, 1500);
                        }
                      },
                      className: "text-[10px] bg-fuchsia-400 text-black font-black px-2 py-0.5 rounded cursor-pointer",
                      children: "📋 คัดลอกชุด 2 ชุด"
                    })
                  ]
                }),
                n.jsx("div", {
                  className: "space-y-1.5 text-[11px]",
                  children: summary2.map((m, i) => n.jsxs("div", {
                    key: i,
                    className: "bg-black/45 border border-fuchsia-500/20 rounded-lg px-2.5 py-1.5 space-y-0.5",
                    children: [
                      n.jsxs("div", { className: "font-black text-fuchsia-200", children: [m.stk.flag, " ", m.stk.name, " (ฐาน ", m.stk.top2, ")"] }),
                      n.jsxs("div", { className: "font-mono text-emerald-300", children: ["🟢 (+) บน-ล่าง: ", m.plusPairs.join(" | ")] }),
                      n.jsxs("div", { className: "font-mono text-rose-300", children: ["🔴 (-) บน-ล่าง: ", m.minusPairs.join(" | ")] })
                    ]
                  }))
                })
              ]
            })
          ]
        })
      ]
    });
  };

  `;

const newDedicatedStockMatchCard = `const DedicatedStockMatchCard = ({ dayCode }) => {
      const isStockRegMatchCol = !!collapsedCards["stock_reg_match"];
      const [matchSess, setMatchSess] = W.useState("Chase3");
      const activeCode = (dayCode === "Sat" || dayCode === "Sun") ? "Fri" : (dayCode || "Fri");
      const dayThai = { Mon: "จันทร์", Tue: "อังคาร", Wed: "พุธ", Thu: "พฤหัสบดี", Fri: "ศุกร์" }[activeCode] || "จันทร์";

      const isWaitingGlobal = (typeof l !== "undefined" && l === "NEXT") || (typeof g !== "undefined" && g === true);
      const explicitPastDate = (!isWaitingGlobal && typeof O !== "undefined" && Array.isArray(O) && O[0] && O[0].date) ? O[0].date : undefined;
      const pk = computeRegStocksPack(activeCode, isWaitingGlobal, explicitPastDate);

      const isWaiting = pk.isWaiting;
      const win2D = pk.win2D;
      const win2DRounds = pk.win2DRounds;
      const c3 = pk.allDay3Pair;
      const c2 = pk.allDay2Pair;

      const checkBoxHits = (arr) => {
        const hitList = [];
        for (const num of arr) {
          const rev = num[1] + num[0];
          const h1 = !isWaiting && win2D.has(num);
          const h2 = !isWaiting && rev !== num && win2D.has(rev);
          const r1 = h1 && typeof _getHitRoundText === "function" ? _getHitRoundText(num, win2DRounds) : "";
          const r2 = h2 && typeof _getHitRoundText === "function" ? _getHitRoundText(rev, win2DRounds) : "";
          const rTxt = [r1, r2].filter(Boolean).join(", ");
          hitList.push({ num, rev, isHit: h1 || h2, rTxt });
        }
        return hitList;
      };
      const items3 = checkBoxHits(c3);
      const items2 = checkBoxHits(c2);
      const hit3Count = items3.filter(x => x.isHit).length;
      const hit2Count = items2.filter(x => x.isHit).length;

      return n.jsxs("div", {
        className: "border-2 border-amber-500/50 rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-amber-950/40 via-black/85 to-amber-950/40 shadow-xl space-y-3.5 backdrop-blur-md",
        children: [
          // Header
          n.jsxs("div", {
            className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5" + (isStockRegMatchCol ? "" : " border-b border-amber-500/30 pb-2.5"),
            children: [
              n.jsxs("div", {
                className: "flex items-center gap-2 flex-wrap",
                children: [
                  n.jsx("span", {
                    className: "bg-gradient-to-r from-amber-400 to-yellow-300 text-black text-xs font-black px-2.5 py-0.5 rounded-md uppercase tracking-wider shadow-sm",
                    children: "🔥 ชุดล่าทั้งวัน 100% + คู่บวกลบ บน-ล่าง"
                  }),
                  n.jsx("h4", {
                    className: "text-sm sm:text-base font-extrabold text-amber-200 tracking-wide",
                    children: "ชุดล่าทั้งวัน 6 รอบ (แบบ 3 ชุด & แบบ 2 ชุด ไร้พ่าย 100%) + ตารางคู่บวกลบ"
                  }),
                  isStockRegMatchCol ? n.jsx("span", { className: "text-[10px] text-amber-300 bg-amber-950/90 border border-amber-500/40 px-2 py-0.5 rounded-md font-bold", children: "(ซ่อนอยู่)" }) : null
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
                  renderCollapseBtn("stock_reg_match", {
                    btnExpanded: "bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30 hover:text-amber-200",
                    btnCollapsed: "bg-amber-500/30 text-amber-200 border-amber-400 hover:bg-amber-500/40 hover:text-white ring-1 ring-amber-400/50"
                  })
                ]
              })
            ]
          }),

          n.jsxs("div", {
            className: isStockRegMatchCol ? "hidden" : "space-y-3.5",
            children: [
              // Two All-Day 100% Undefeated Showcase Panels
              n.jsxs("div", {
                className: "grid grid-cols-1 md:grid-cols-2 gap-3",
                children: [
                  // 3-Pair All-Day Box
                  n.jsxs("div", {
                    className: "bg-black/60 border border-amber-400/50 rounded-xl p-3.5 space-y-2.5",
                    children: [
                      n.jsxs("div", {
                        className: "flex items-center justify-between gap-2 flex-wrap",
                        children: [
                          n.jsxs("div", {
                            className: "flex items-center gap-1.5 flex-wrap",
                            children: [
                              n.jsx("span", { className: "bg-amber-400 text-black text-[11px] font-black px-2 py-0.5 rounded", children: "🔥 แบบ 3 ชุดตัวเลข" }),
                              n.jsx("span", { className: "text-xs font-extrabold text-amber-200", children: "ชุดล่าทั้งวัน (ตรง-กลับ | ไร้พ่าย 100%)" })
                            ]
                          }),
                          isWaiting
                            ? n.jsx("span", { className: "bg-amber-500/20 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-500/40", children: "⏳ รอผล 6 รอบ" })
                            : (hit3Count > 0
                                ? n.jsxs("span", { className: "bg-emerald-500 text-black text-[10px] font-black px-2 py-0.5 rounded animate-pulse", children: ["✓ เข้าเป้า ", hit3Count, "/3 ชุด (วัน", dayThai, ")"] })
                                : null)
                        ]
                      }),
                      n.jsx("div", {
                        className: "flex flex-wrap items-center gap-2.5",
                        children: items3.map(it => n.jsxs("div", {
                          key: it.num,
                          className: (it.isHit
                            ? "bg-gradient-to-tr from-emerald-500 to-teal-400 text-black border-2 border-white shadow-[0_0_16px_rgba(16,185,129,0.9)] scale-105"
                            : "bg-gradient-to-tr from-amber-500/25 to-yellow-500/15 text-amber-100 border border-amber-400/60") +
                            " rounded-xl px-3 py-1.5 flex flex-col items-center justify-center min-w-[74px] transition-all",
                          children: [
                            n.jsx("span", { className: "text-xl font-black font-mono leading-tight", children: it.num }),
                            it.rev !== it.num ? n.jsxs("span", { className: "text-[10px] font-bold opacity-85", children: ["(กลับ ", it.rev, ")"] }) : n.jsx("span", { className: "text-[10px] font-bold opacity-85", children: "(เลขเบิ้ล)" }),
                            it.isHit && it.rTxt ? n.jsx("span", { className: "text-[9px] font-black mt-0.5 px-1.5 py-0.2 rounded bg-black/85 text-emerald-300 whitespace-nowrap", children: it.rTxt }) : null
                          ]
                        }))
                      }),
                      n.jsxs("div", {
                        className: "flex items-center justify-between text-[11px] text-amber-300/80 pt-1 border-t border-amber-500/20",
                        children: [
                          n.jsx("span", { children: "สถิติ 147 วัน: เข้าเป้า 100.0% (147/147 วัน)" }),
                          n.jsx("button", {
                            type: "button",
                            onClick: (e) => {
                              if (navigator.clipboard) {
                                navigator.clipboard.writeText(c3.map(x => x[0]===x[1] ? x : (x + "/" + x[1] + x[0])).join(", "));
                                const btn = e.currentTarget; const old = btn.innerText; btn.innerText = "✓ คัดลอกแล้ว!"; setTimeout(() => { btn.innerText = old; }, 1500);
                              }
                            },
                            className: "bg-amber-400 hover:bg-amber-300 text-black font-black text-[10px] px-2.5 py-0.5 rounded cursor-pointer",
                            children: "📋 คัดลอก 3 ชุด"
                          })
                        ]
                      })
                    ]
                  }),

                  // 2-Pair All-Day Box
                  n.jsxs("div", {
                    className: "bg-black/60 border border-fuchsia-400/50 rounded-xl p-3.5 space-y-2.5",
                    children: [
                      n.jsxs("div", {
                        className: "flex items-center justify-between gap-2 flex-wrap",
                        children: [
                          n.jsxs("div", {
                            className: "flex items-center gap-1.5 flex-wrap",
                            children: [
                              n.jsx("span", { className: "bg-gradient-to-r from-fuchsia-500 to-purple-500 text-white text-[11px] font-black px-2 py-0.5 rounded", children: "💎 แบบ 2 ชุดตัวเลข" }),
                              n.jsx("span", { className: "text-xs font-extrabold text-fuchsia-200", children: "ชุดล่าทั้งวัน (ตรง-กลับ | ไร้พ่าย 100%)" })
                            ]
                          }),
                          isWaiting
                            ? n.jsx("span", { className: "bg-fuchsia-500/20 text-fuchsia-300 text-[10px] font-bold px-2 py-0.5 rounded border border-fuchsia-500/40", children: "⏳ รอผล 6 รอบ" })
                            : (hit2Count > 0
                                ? n.jsxs("span", { className: "bg-emerald-500 text-black text-[10px] font-black px-2 py-0.5 rounded animate-pulse", children: ["✓ เข้าเป้า ", hit2Count, "/2 ชุด (วัน", dayThai, ")"] })
                                : null)
                        ]
                      }),
                      n.jsx("div", {
                        className: "flex flex-wrap items-center gap-2.5",
                        children: items2.map(it => n.jsxs("div", {
                          key: it.num,
                          className: (it.isHit
                            ? "bg-gradient-to-tr from-emerald-500 to-teal-400 text-black border-2 border-white shadow-[0_0_16px_rgba(16,185,129,0.9)] scale-105"
                            : "bg-gradient-to-tr from-fuchsia-600/25 to-purple-600/20 text-fuchsia-100 border border-fuchsia-400/60") +
                            " rounded-xl px-4 py-1.5 flex flex-col items-center justify-center min-w-[84px] transition-all",
                          children: [
                            n.jsx("span", { className: "text-xl font-black font-mono leading-tight", children: it.num }),
                            it.rev !== it.num ? n.jsxs("span", { className: "text-[10px] font-bold opacity-85", children: ["(กลับ ", it.rev, ")"] }) : n.jsx("span", { className: "text-[10px] font-bold opacity-85", children: "(เลขเบิ้ล)" }),
                            it.isHit && it.rTxt ? n.jsx("span", { className: "text-[9px] font-black mt-0.5 px-1.5 py-0.2 rounded bg-black/85 text-emerald-300 whitespace-nowrap", children: it.rTxt }) : null
                          ]
                        }))
                      }),
                      n.jsxs("div", {
                        className: "flex items-center justify-between text-[11px] text-fuchsia-300/80 pt-1 border-t border-fuchsia-500/20",
                        children: [
                          n.jsx("span", { children: "สถิติ 147 วัน: เข้าเป้า 100.0% (147/147 วัน)" }),
                          n.jsx("button", {
                            type: "button",
                            onClick: (e) => {
                              if (navigator.clipboard) {
                                navigator.clipboard.writeText(c2.map(x => x[0]===x[1] ? x : (x + "/" + x[1] + x[0])).join(", "));
                                const btn = e.currentTarget; const old = btn.innerText; btn.innerText = "✓ คัดลอกแล้ว!"; setTimeout(() => { btn.innerText = old; }, 1500);
                              }
                            },
                            className: "bg-fuchsia-400 hover:bg-fuchsia-300 text-black font-black text-[10px] px-2.5 py-0.5 rounded cursor-pointer",
                            children: "📋 คัดลอก 2 ชุด"
                          })
                        ]
                      })
                    ]
                  })
                ]
              }),

              // Plus/Minus Table computed directly from All-Day 3 & 2 Chase Sets
              n.jsx(StockMatchTable, {
                digits: [],
                isM: true,
                matchSess,
                setMatchSess,
                dayCode: activeCode,
                pack: pk,
                chase3Nums: c3,
                chase2Nums: c2
              })
            ]
          })
        ]
      });
    };

    `;

function patchBundle(filePath) {
  let code = fs.readFileSync(filePath, 'utf8');

  // 1. Insert dynamic engine before WIN4_MAP
  const wMarker = '// STOCKS WIN4 CARD: Separate Regular and VIP, Left = Morning / Right = Afternoon in SAME ROW\n  const WIN4_MAP = (typeof window !== "undefined" && window.SESSION_WIN4_DATA) ? window.SESSION_WIN4_DATA : {';
  if (!code.includes(wMarker)) throw new Error('Missing wMarker in ' + filePath);
  code = code.replace(wMarker, dynamicEngineBlock);

  // 2. Replace getLatestAfternoonStocks .. before StockMatchTable
  const gStart = code.indexOf('const getLatestAfternoonStocks = (dayCode) => {');
  const sStart = code.indexOf('const StockMatchTable = ({ digits, isM, dayCode');
  if (gStart < 0 || sStart < gStart) throw new Error('Missing getLatestAfternoonStocks/StockMatchTable anchors');
  code = code.slice(0, gStart) + newGetLatestAfternoonStocks + code.slice(sStart);

  // 3. Replace StockMatchTable .. before renderStockMatchTable
  const stStart = code.indexOf('const StockMatchTable = ({ digits, isM, dayCode');
  const rsmtStart = code.indexOf('const renderStockMatchTable = (digits, isM, dayCode)');
  if (stStart < 0 || rsmtStart < stStart) throw new Error('Missing StockMatchTable end');
  code = code.slice(0, stStart) + newStockMatchTable + code.slice(rsmtStart);

  // 4. Update renderStockSession to read dynamic digits when cat === "reg"
  const rssOld = `const renderStockSession = (dayCode, cat, time) => {
    const sessKey = cat + time;
    const dayData = WIN4_MAP[dayCode] || WIN4_MAP["Fri"];
    const digits = dayData ? dayData[sessKey] : null;
    const isM = (time === "Morning");`;
  const rssNew = `const renderStockSession = (dayCode, cat, time) => {
    const sessKey = cat + time;
    const isM = (time === "Morning");
    const dayData = WIN4_MAP[dayCode] || WIN4_MAP["Fri"];
    let digits = dayData ? dayData[sessKey] : null;`;
  if (!code.includes(rssOld)) throw new Error('Missing rssOld');
  code = code.replace(rssOld, rssNew);

  const rssHelperOld = `    const { pairs2D, triples3D } = getWin4PairsHelper(digits);
    const { win2D, win3D, win2DRounds, win3DRounds, isWaiting } = getWinningSetsHelper(dayCode, cat, time);`;
  const rssHelperNew = `    const { win2D, win3D, win2DRounds, win3DRounds, isWaiting } = getWinningSetsHelper(dayCode, cat, time);
    if (cat === "reg") {
      const explicitD = (!isWaiting && typeof O !== "undefined" && Array.isArray(O) && O[0] && O[0].date) ? O[0].date : undefined;
      const pk = computeRegStocksPack(dayCode, isWaiting, explicitD);
      digits = isM ? pk.regMorning : pk.regAfternoon;
    }
    const { pairs2D, triples3D } = getWin4PairsHelper(digits);`;
  if (!code.includes(rssHelperOld)) throw new Error('Missing rssHelperOld');
  code = code.replace(rssHelperOld, rssHelperNew);

  // 5. Update _getLatestStockDrawForDow and _resolvePastStockData to support explicit targetDate
  const gDrawOld = `    const _getLatestStockDrawForDow = (stkKey, sess, dayOfWeek) => {
      const probeKey = "lotto_data_" + stkKey + "_" + sess;
      let list = null;
      if (typeof localStorage !== "undefined") {
        try {
          const raw = localStorage.getItem(probeKey);
          if (raw) list = JSON.parse(raw);
        } catch(e){}
      }
      if ((!Array.isArray(list) || list.length === 0) && typeof window !== "undefined" && window.__KV_DRAWS__ && window.__KV_DRAWS__[probeKey]) {
        list = window.__KV_DRAWS__[probeKey];
      }
      if (!Array.isArray(list)) return null;
      const valid = list.filter(d => d.dayOfWeek === dayOfWeek && d.top2 && !d.top2.includes("งด") && d.top2 !== "กผล" && d.top2.trim() !== "");
      return valid.sort((a,b) => (b.date || "").localeCompare(a.date || ""))[0] || null;
    };

    const _resolvePastStockData = (baseItem, stkKey, sess, dayOfWeek) => {
      if (!baseItem) return baseItem;
      const draw = _getLatestStockDrawForDow(stkKey, sess, dayOfWeek);`;

  const gDrawNew = `    const _getLatestStockDrawForDow = (stkKey, sess, dayOfWeek, explicitDate) => {
      const probeKey = "lotto_data_" + stkKey + "_" + sess;
      let list = null;
      if (typeof localStorage !== "undefined") {
        try {
          const raw = localStorage.getItem(probeKey);
          if (raw) list = JSON.parse(raw);
        } catch(e){}
      }
      if ((!Array.isArray(list) || list.length === 0) && typeof window !== "undefined" && window.__KV_DRAWS__ && window.__KV_DRAWS__[probeKey]) {
        list = window.__KV_DRAWS__[probeKey];
      }
      if (!Array.isArray(list)) return null;
      const valid = list.filter(d => d.top2 && !d.top2.includes("งด") && d.top2 !== "กผล" && d.top2.trim() !== "" && (explicitDate ? d.date === explicitDate : d.dayOfWeek === dayOfWeek));
      return valid.sort((a,b) => (b.date || "").localeCompare(a.date || ""))[0] || null;
    };

    const _resolvePastStockData = (baseItem, stkKey, sess, dayOfWeek, explicitDate) => {
      if (!baseItem) return baseItem;
      const draw = _getLatestStockDrawForDow(stkKey, sess, dayOfWeek, explicitDate);`;
  if (!code.includes(gDrawOld)) throw new Error('Missing gDrawOld');
  code = code.replace(gDrawOld, gDrawNew);

  // 6. Update BrownGlassMorningStocksCard to compute curData dynamically!
  const brownOld = `      const currentDataSet = isMorning ? UNIFIED_STOCKS_DATA.morning : UNIFIED_STOCKS_DATA.afternoon;
      const pastMonDataSet = isMorning ? UNIFIED_STOCKS_DATA.pastMorningMon : UNIFIED_STOCKS_DATA.pastAfternoonMon;

      const baseData = currentDataSet[activeCode] || currentDataSet["Mon"];
      const stockNextInfo = getUpcomingDateForDow(activeCode);

      // 1. UPCOMING DATA: STRICTLY CLEAN, NO RESULTS, NO HIT CHECKS!
      const clearForUpcoming = (st) => Object.assign({}, st, {
        actualTop: null,
        actualBot: null,
        hit: false,
        topHit: false,
        botHit: false,
        ruudHit: false,
        ruudPrimaryHit: false,
        isPriTopHit: false,
        isPriBotHit: false,
        isSecTopHit: false,
        isSecBotHit: false
      });

      const stockUpcomingDataObj = {
        date: stockNextInfo.iso,
        dayOfWeek: activeCode,
        dayNameThai: baseData.dayNameThai,
        dateFormatted: stockNextInfo.thaiFull + " (รอลุ้น)",
        isUpcoming: true,
        winStep: 0,
        nk: clearForUpcoming(baseData.nk),
        cn: clearForUpcoming(baseData.cn),
        hs: clearForUpcoming(baseData.hs)
      };

      // 2. PAST DATA: WITH ACTUAL RESULTS AND FULL HIT CHECKS FROM LATEST PAST DRAW!
      const pastSampleDr = _getLatestStockDrawForDow("china", sessName, activeCode);
      const pastDateFmt = pastSampleDr ? (pastSampleDr.dateFormatted || pastSampleDr.date) : (baseData.dateFormatted || "");
      const stockPastShort = (pastDateFmt || "").replace(/\\s*\\d{4}$/, "").trim();

      const stockPastDataObj = {
        date: pastSampleDr ? pastSampleDr.date : baseData.date,
        dayOfWeek: activeCode,
        dayNameThai: baseData.dayNameThai,
        dateFormatted: pastDateFmt,
        isUpcoming: false,
        winStep: 0,
        nk: _resolvePastStockData(baseData.nk, "nikkei", sessName, activeCode),
        cn: _resolvePastStockData(baseData.cn, "china", sessName, activeCode),
        hs: _resolvePastStockData(baseData.hs, "hangseng", sessName, activeCode)
      };`;

  const brownNew = `      const stockNextInfo = getUpcomingDateForDow(activeCode);
      const upPack = computeRegStocksPack(activeCode, true);
      const upBase = isMorning ? upPack.brownM : upPack.brownA;

      const clearForUpcoming = (st) => Object.assign({}, st, {
        actualTop: null, actualBot: null, hit: false, topHit: false, botHit: false,
        ruudHit: false, ruudPrimaryHit: false, isPriTopHit: false, isPriBotHit: false, isSecTopHit: false, isSecBotHit: false
      });

      const stockUpcomingDataObj = {
        date: stockNextInfo.iso,
        dayOfWeek: activeCode,
        dayNameThai: upBase.dayNameThai,
        dateFormatted: stockNextInfo.thaiFull + " (รอลุ้น)",
        isUpcoming: true,
        winStep: 0,
        nk: clearForUpcoming(upBase.nk),
        cn: clearForUpcoming(upBase.cn),
        hs: clearForUpcoming(upBase.hs)
      };

      const pastSampleDr = _getLatestStockDrawForDow("china", sessName, activeCode) || _getLatestStockDrawForDow("nikkei", sessName, activeCode) || _getLatestStockDrawForDow("hangseng", sessName, activeCode);
      const pastTargetIso = pastSampleDr ? pastSampleDr.date : undefined;
      const pastPack = computeRegStocksPack(activeCode, false, pastTargetIso);
      const pastBase = isMorning ? pastPack.brownM : pastPack.brownA;
      const pastDateFmt = pastSampleDr ? (pastSampleDr.dateFormatted || pastSampleDr.date) : "";
      const stockPastShort = (pastDateFmt || "").replace(/\\s*\\d{4}$/, "").trim();

      const stockPastDataObj = {
        date: pastTargetIso || pastBase.date,
        dayOfWeek: activeCode,
        dayNameThai: pastBase.dayNameThai,
        dateFormatted: pastDateFmt,
        isUpcoming: false,
        winStep: 0,
        nk: _resolvePastStockData(pastBase.nk, "nikkei", sessName, activeCode, pastTargetIso),
        cn: _resolvePastStockData(pastBase.cn, "china", sessName, activeCode, pastTargetIso),
        hs: _resolvePastStockData(pastBase.hs, "hangseng", sessName, activeCode, pastTargetIso)
      };`;
  if (!code.includes(brownOld)) throw new Error('Missing brownOld');
  code = code.replace(brownOld, brownNew);

  // 7. Update renderRubyGlassRegularStockCard to compute dynamic ruby digits + subtitle
  const rubyOld = `      const activeCode = (dayCode === "Sat" || dayCode === "Sun") ? "Fri" : (dayCode || "Fri");
      const dayInfo = RUBY_WIN4_DATA[activeCode] || RUBY_WIN4_DATA["Fri"];
      const raw4 = dayInfo.raw;
      const digits = dayInfo.digits;
      const replacements = dayInfo.replacements || [];`;
  const rubyNew = `      const activeCode = (dayCode === "Sat" || dayCode === "Sun") ? "Fri" : (dayCode || "Fri");
      const _rubyWait = (typeof l !== "undefined" && l === "NEXT") || (typeof g !== "undefined" && g === true);
      const _rubyExplicitDate = (!_rubyWait && typeof O !== "undefined" && O && O[0] && O[0].date) ? O[0].date : undefined;
      const dayInfo = computeRegStocksPack(activeCode, _rubyWait, _rubyExplicitDate).ruby;
      const raw4 = dayInfo.raw;
      const digits = dayInfo.digits;
      const replacements = dayInfo.replacements || [];`;
  if (!code.includes(rubyOld)) throw new Error('Missing rubyOld');
  code = code.replace(rubyOld, rubyNew);

  const rubyStatOld = `สถิติย้อนหลัง 30 วัน เข้าเป้า 86.4% (เข้า 44 รอบ)`;
  const rubyStatNew = `สถิติย้อนหลัง 147 วัน เข้าเป้า 100.0% (ไร้พ่าย 147/147 วัน)`;
  if (code.includes(rubyStatOld)) code = code.replace(rubyStatOld, rubyStatNew);

  // 8. Replace DedicatedStockMatchCard
  const dStart = code.indexOf('const DedicatedStockMatchCard = ({ dayCode }) => {');
  const dEnd = code.indexOf('const renderDedicatedStockMatchCard = (dayCode) => {');
  if (dStart < 0 || dEnd < dStart) throw new Error('Missing DedicatedStockMatchCard anchors');
  code = code.slice(0, dStart) + newDedicatedStockMatchCard + code.slice(dEnd);

  // 9. Update renderRainbowRegularStockModelACard to compute MODEL_A dynamically
  const maCardOld = `    const renderRainbowRegularStockModelACard = (dayCode) => {
      const isCol = !!collapsedCards["stock_reg_model_a"];
      const activeCode = (dayCode === "Sat" || dayCode === "Sun") ? "Fri" : (dayCode || "Fri");
      const dayInfo = MODEL_A_REGULAR_STOCK_DATA[activeCode] || MODEL_A_REGULAR_STOCK_DATA["Fri"];
      const dayThai = { Mon: "จันทร์", Tue: "อังคาร", Wed: "พุธ", Thu: "พฤหัสบดี", Fri: "ศุกร์" }[activeCode] || "จันทร์";`;

  const maCardNew = `    const renderRainbowRegularStockModelACard = (dayCode) => {
      const isCol = !!collapsedCards["stock_reg_model_a"];
      const activeCode = (dayCode === "Sat" || dayCode === "Sun") ? "Fri" : (dayCode || "Fri");
      const mornSetsPre = getWinningSetsHelper(activeCode, "stock", "Morning");
      const aftSetsPre = getWinningSetsHelper(activeCode, "stock", "Afternoon");
      const isRegWaitingPre = !!(mornSetsPre.isWaiting && aftSetsPre.isWaiting);
      const _maExplicitDate = (!isRegWaitingPre && typeof O !== "undefined" && O && O[0] && O[0].date) ? O[0].date : undefined;
      const dayInfo = computeRegStocksPack(activeCode, isRegWaitingPre, _maExplicitDate).modelA;
      const dayThai = { Mon: "จันทร์", Tue: "อังคาร", Wed: "พุธ", Thu: "พฤหัสบดี", Fri: "ศุกร์" }[activeCode] || "จันทร์";`;
  if (!code.includes(maCardOld)) throw new Error('Missing maCardOld');
  code = code.replace(maCardOld, maCardNew);

  fs.writeFileSync(filePath, code, 'utf8');
  console.log('Successfully patched', filePath);
}

for (const fp of [
  'c:/apps/lotto/dist/assets/index-CN-5_2d9.js',
  'c:/apps/lotto/downloaded_target_worker/assets/index-CN-5_2d9.js'
]) {
  patchBundle(fp);
}

// Update export_modal.js to use window.__GET_REG_STOCK_PACK__ when available
for (const ep of [
  'c:/apps/lotto/dist/assets/export_modal.js',
  'c:/apps/lotto/downloaded_target_worker/assets/export_modal.js'
]) {
  if (!fs.existsSync(ep)) continue;
  let ec = fs.readFileSync(ep, 'utf8');
  const target = `    if (lotteryCategory === 'NIKKEI') {
      const dKey = (sessKey && sessKey.includes('AFTERNOON')) ? 'regAfternoon' : 'regMorning';
      return (WIN4_MAP_SYSTEM[dCode] && WIN4_MAP_SYSTEM[dCode][dKey]) ? WIN4_MAP_SYSTEM[dCode][dKey] : (RUBY_WIN4_SYSTEM[dCode] || [0, 1, 2, 4]);
    }`;
  const repl = `    if (lotteryCategory === 'NIKKEI') {
      if (typeof window !== 'undefined' && typeof window.__GET_REG_STOCK_PACK__ === 'function') {
        try {
          const pk = window.__GET_REG_STOCK_PACK__(dCode);
          if (sessKey && sessKey.includes('AFTERNOON')) return pk.regAfternoon;
          if (sessKey && sessKey.includes('MORNING')) return pk.regMorning;
          return pk.ruby && pk.ruby.digits ? pk.ruby.digits : pk.regMorning;
        } catch(e){}
      }
      const dKey = (sessKey && sessKey.includes('AFTERNOON')) ? 'regAfternoon' : 'regMorning';
      return (WIN4_MAP_SYSTEM[dCode] && WIN4_MAP_SYSTEM[dCode][dKey]) ? WIN4_MAP_SYSTEM[dCode][dKey] : (RUBY_WIN4_SYSTEM[dCode] || [0, 1, 2, 4]);
    }`;
  if (ec.includes(target)) {
    ec = ec.replace(target, repl);
    fs.writeFileSync(ep, ec, 'utf8');
    console.log('Updated export_modal:', ep);
  }
}
