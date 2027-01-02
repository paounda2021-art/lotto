/**
 * Export Prediction Modal for SystemLucky289
 * Supports exporting summary predictions as Excel (.xlsx) and CSV (.csv)
 * with lottery selection and date range filtering (Daily, Weekly, Monthly).
 */
(function() {
  let modalContainer = null;
  let activeLottery = 'CURRENT';
  let activeRangeType = 'DAILY';
  let activeDay = 'ALL';
  let activeWeeks = 4;
  let activeMonths = 3;
  let activeSessionFilter = 'ALL';
  window.__KV_DRAWS__ = window.__KV_DRAWS__ || {};

  // Background fetch fallback for draws
  try {
    fetch('/api/draws')
      .then(r => r.json())
      .then(res => {
        if (res && res.success) {
          const kvD = res.datasets || res.data || {};
          window.__KV_DRAWS__ = kvD;
          if (modalContainer && modalContainer.style.display !== 'none') {
            updateModalUI();
          }
        }
      })
      .catch(() => {});
  } catch(e) {}

  const LOTTERY_CONFIG = [
    { id: 'CURRENT', label: '⭐ หวยที่กำลังวิเคราะห์อยู่ (ตามหน้าจอ)', keys: [] },

    // หุ้นปกติ
    { id: 'NIKKEI_ALL', label: '🎌 รวมหุ้นปกติ 6 รอบ (เช้า-บ่าย)', keys: ['lotto_data_nikkei_morning', 'lotto_data_nikkei_afternoon', 'lotto_data_china_morning', 'lotto_data_china_afternoon', 'lotto_data_hangseng_morning', 'lotto_data_hangseng_afternoon'] },
    { id: 'NIKKEI_ALL_MORNING', label: '☀️ รวมหุ้นปกติ - เฉพาะรอบเช้า 3 หุ้น [เด่น-รอง]', keys: ['lotto_data_nikkei_morning', 'lotto_data_china_morning', 'lotto_data_hangseng_morning'] },
    { id: 'NIKKEI_ALL_AFTERNOON', label: '🌙 รวมหุ้นปกติ - เฉพาะรอบบ่าย 3 หุ้น [เด่น-รอง]', keys: ['lotto_data_nikkei_afternoon', 'lotto_data_china_afternoon', 'lotto_data_hangseng_afternoon'] },
    { id: 'NIKKEI', label: '☀️ นิเคอิ (รวมเช้า-บ่าย)', keys: ['lotto_data_nikkei_morning', 'lotto_data_nikkei_afternoon'] },
    { id: 'NIKKEI_MORNING', label: '☀️ นิเคอิ - เฉพาะรอบเช้า (09:30) [เด่น-รอง]', keys: ['lotto_data_nikkei_morning'] },
    { id: 'NIKKEI_AFTERNOON', label: '🌤️ นิเคอิ - เฉพาะรอบบ่าย (13:00) [เด่น-รอง]', keys: ['lotto_data_nikkei_afternoon'] },
    { id: 'CHINA', label: '🇨🇳 จีน (รวมเช้า-บ่าย)', keys: ['lotto_data_china_morning', 'lotto_data_china_afternoon'] },
    { id: 'CHINA_MORNING', label: '🧧 จีน - เฉพาะรอบเช้า (10:35) [เด่น-รอง]', keys: ['lotto_data_china_morning'] },
    { id: 'CHINA_AFTERNOON', label: '🏮 จีน - เฉพาะรอบบ่าย (14:00) [เด่น-รอง]', keys: ['lotto_data_china_afternoon'] },
    { id: 'HANGSENG', label: '🇭🇰 ฮั่งเส็ง (รวมเช้า-บ่าย)', keys: ['lotto_data_hangseng_morning', 'lotto_data_hangseng_afternoon'] },
    { id: 'HANGSENG_MORNING', label: '🐉 ฮั่งเส็ง - เฉพาะรอบเช้า (11:00) [เด่น-รอง]', keys: ['lotto_data_hangseng_morning'] },
    { id: 'HANGSENG_AFTERNOON', label: '🏛️ ฮั่งเส็ง - เฉพาะรอบบ่าย (15:00) [เด่น-รอง]', keys: ['lotto_data_hangseng_afternoon'] },

    // หุ้น VIP
    { id: 'STOCKS_VIP_ALL', label: '💎 รวมหุ้น VIP 6 รอบ (เช้า-บ่าย)', keys: ['lotto_data_nikkei_vip_morning', 'lotto_data_nikkei_vip_afternoon', 'lotto_data_china_vip_morning', 'lotto_data_china_vip_afternoon', 'lotto_data_hangseng_vip_morning', 'lotto_data_hangseng_vip_afternoon'] },
    { id: 'STOCKS_VIP_ALL_MORNING', label: '💎 รวมหุ้น VIP - เฉพาะรอบเช้า 3 หุ้น [เด่น-รอง]', keys: ['lotto_data_nikkei_vip_morning', 'lotto_data_china_vip_morning', 'lotto_data_hangseng_vip_morning'] },
    { id: 'STOCKS_VIP_ALL_AFTERNOON', label: '🌙 รวมหุ้น VIP - เฉพาะรอบบ่าย 3 หุ้น [เด่น-รอง]', keys: ['lotto_data_nikkei_vip_afternoon', 'lotto_data_china_vip_afternoon', 'lotto_data_hangseng_vip_afternoon'] },
    { id: 'NIKKEI_VIP', label: '💎 นิเคอิ VIP (รวมเช้า-บ่าย)', keys: ['lotto_data_nikkei_vip_morning', 'lotto_data_nikkei_vip_afternoon'] },
    { id: 'NIKKEI_VIP_MORNING', label: '💎 นิเคอิ VIP - เฉพาะรอบเช้า (09:30) [เด่น-รอง]', keys: ['lotto_data_nikkei_vip_morning'] },
    { id: 'NIKKEI_VIP_AFTERNOON', label: '💎 นิเคอิ VIP - เฉพาะรอบบ่าย (13:00) [เด่น-รอง]', keys: ['lotto_data_nikkei_vip_afternoon'] },
    { id: 'CHINA_VIP', label: '🏮 จีน VIP (รวมเช้า-บ่าย)', keys: ['lotto_data_china_vip_morning', 'lotto_data_china_vip_afternoon'] },
    { id: 'CHINA_VIP_MORNING', label: '🏮 จีน VIP - เฉพาะรอบเช้า (09:30) [เด่น-รอง]', keys: ['lotto_data_china_vip_morning'] },
    { id: 'CHINA_VIP_AFTERNOON', label: '🏮 จีน VIP - เฉพาะรอบบ่าย (14:00) [เด่น-รอง]', keys: ['lotto_data_china_vip_afternoon'] },
    { id: 'HANGSENG_VIP', label: '🏛️ ฮั่งเส็ง VIP (รวมเช้า-บ่าย)', keys: ['lotto_data_hangseng_vip_morning', 'lotto_data_hangseng_vip_afternoon'] },
    { id: 'HANGSENG_VIP_MORNING', label: '🏛️ ฮั่งเส็ง VIP - เฉพาะรอบเช้า (11:00) [เด่น-รอง]', keys: ['lotto_data_hangseng_vip_morning'] },
    { id: 'HANGSENG_VIP_AFTERNOON', label: '🐉 ฮั่งเส็ง VIP - เฉพาะรอบบ่าย (15:30) [เด่น-รอง]', keys: ['lotto_data_hangseng_vip_afternoon'] },

    // ฮานอย
    { id: 'HANOI_ALL', label: '🇻🇳 ฮานอย (รวม 3 รอบ: พิเศษ / ปกติ / VIP)', keys: ['lotto_data_hanoi_special', 'lotto_data_hanoi', 'lotto_data_hanoi_vip'] },
    { id: 'HANOI_SPECIAL', label: '🟠 ฮานอยพิเศษ (17:30) [เด่น-รอง]', keys: ['lotto_data_hanoi_special'] },
    { id: 'HANOI_EVENING', label: '🔴 ฮานอยปกติ (18:30) [เด่น-รอง]', keys: ['lotto_data_hanoi'] },
    { id: 'HANOI_VIP', label: '🟣 ฮานอย VIP (19:30) [เด่น-รอง]', keys: ['lotto_data_hanoi_vip'] },

    // อื่นๆ
    { id: 'LAOS', label: '🇱🇦 ลาวพัฒนา (20:30) [เด่น-รอง]', keys: ['lotto_data_laos'] },
    { id: 'GSB', label: '🏦 หวยออมสิน (13:00) [เด่น-รอง]', keys: ['lotto_data_gsb'] },
    { id: 'GOVERNMENT', label: '🇹🇭 หวยรัฐบาลไทย (15:30) [เด่น-รอง]', keys: ['lotto_data_gov'] },
  ];

  const DAYS = [
    { code: 'ALL', label: 'ทุกวัน' },
    { code: 'Mon', label: 'วันจันทร์' },
    { code: 'Tue', label: 'วันอังคาร' },
    { code: 'Wed', label: 'วันพุธ' },
    { code: 'Thu', label: 'วันพฤหัสบดี' },
    { code: 'Fri', label: 'วันศุกร์' },
    { code: 'Sat', label: 'วันเสาร์' },
    { code: 'Sun', label: 'วันอาทิตย์' },
  ];

  // System 4-digit Win Card Maps
  const WIN4_MAP_SYSTEM = {
    Mon: { regMorning: [0, 1, 4, 8], regAfternoon: [0, 2, 5, 7], vipMorning: [0, 1, 2, 8], vipAfternoon: [1, 3, 4, 6] },
    Tue: { regMorning: [2, 3, 5, 7], regAfternoon: [2, 5, 8, 9], vipMorning: [3, 4, 6, 7], vipAfternoon: [5, 6, 7, 9] },
    Wed: { regMorning: [0, 1, 3, 4], regAfternoon: [0, 1, 7, 8], vipMorning: [0, 1, 3, 6], vipAfternoon: [2, 3, 4, 7] },
    Thu: { regMorning: [0, 1, 4, 9], regAfternoon: [2, 5, 7, 9], vipMorning: [4, 5, 6, 8], vipAfternoon: [1, 2, 7, 8] },
    Fri: { regMorning: [1, 6, 8, 9], regAfternoon: [1, 2, 4, 9], vipMorning: [1, 2, 5, 8], vipAfternoon: [0, 3, 6, 7] },
    Sat: { regMorning: null, regAfternoon: null, vipMorning: [0, 1, 2, 6], vipAfternoon: [0, 1, 3, 7] },
    Sun: { regMorning: null, regAfternoon: null, vipMorning: [1, 2, 7, 9], vipAfternoon: [0, 1, 3, 9] }
  };

  const RUBY_WIN4_SYSTEM = {
    Mon: [0, 1, 2, 4],
    Tue: [0, 2, 3, 5],
    Wed: [0, 1, 2, 3],
    Thu: [0, 4, 7, 9],
    Fri: [0, 2, 6, 8],
    Sat: [0, 2, 6, 8],
    Sun: [0, 2, 6, 8]
  };

  const CYAN_WIN4_SYSTEM = {
    Mon: [0, 3, 4, 8],
    Tue: [0, 1, 2, 6],
    Wed: [1, 2, 7, 9],
    Thu: [0, 2, 4, 6],
    Fri: [0, 1, 2, 4],
    Sat: [0, 2, 3, 4],
    Sun: [0, 3, 4, 5]
  };

  function getStoredDraws(storageKey) {
    let localItems = [];
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          localItems = parsed.filter(it => it && it.top3 !== 'กผล' && it.bottom2 !== 'งดออกผล');
        }
      }
    } catch(e) {}

    let kvItems = [];
    if (window.__KV_DRAWS__ && window.__KV_DRAWS__[storageKey] && Array.isArray(window.__KV_DRAWS__[storageKey])) {
      kvItems = window.__KV_DRAWS__[storageKey].filter(it => it && it.top3 !== 'กผล' && it.bottom2 !== 'งดออกผล');
    }

    if (localItems.length === 0) return kvItems;
    if (kvItems.length === 0) return localItems;

    const map = new Map();
    kvItems.forEach(it => {
      const id = it.id || (it.date + '_' + (it.session || it.lotteryType || ''));
      map.set(id, it);
    });
    localItems.forEach(it => {
      const id = it.id || (it.date + '_' + (it.session || it.lotteryType || ''));
      map.set(id, it);
    });

    const merged = Array.from(map.values());
    merged.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    return merged;
  }

  function getDrawsForLottery(lotteryId) {
    if (lotteryId === 'CURRENT') {
      const activeType = localStorage.getItem('lotto_active_lottery_type') || 'NIKKEI';
      const activeSess = localStorage.getItem('lotto_selected_session') || '';
      
      if (activeType === 'HANOI') {
        if (activeSess === 'HANOI_SPECIAL') return getStoredDraws('lotto_data_hanoi_special');
        if (activeSess === 'HANOI_EVENING') return getStoredDraws('lotto_data_hanoi');
        if (activeSess === 'HANOI_VIP') return getStoredDraws('lotto_data_hanoi_vip');
        return [
          ...getStoredDraws('lotto_data_hanoi_special'),
          ...getStoredDraws('lotto_data_hanoi'),
          ...getStoredDraws('lotto_data_hanoi_vip')
        ].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      }
      if (activeType === 'STOCKS_VIP') {
        if (activeSess === 'NIKKEI_VIP_BOTH') return [...getStoredDraws('lotto_data_nikkei_vip_morning'), ...getStoredDraws('lotto_data_nikkei_vip_afternoon')].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
        if (activeSess === 'NIKKEI_VIP_MORNING') return getStoredDraws('lotto_data_nikkei_vip_morning');
        if (activeSess === 'NIKKEI_VIP_AFTERNOON') return getStoredDraws('lotto_data_nikkei_vip_afternoon');
        if (activeSess === 'CHINA_VIP_BOTH') return [...getStoredDraws('lotto_data_china_vip_morning'), ...getStoredDraws('lotto_data_china_vip_afternoon')].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
        if (activeSess === 'CHINA_VIP_MORNING') return getStoredDraws('lotto_data_china_vip_morning');
        if (activeSess === 'CHINA_VIP_AFTERNOON') return getStoredDraws('lotto_data_china_vip_afternoon');
        if (activeSess === 'HANGSENG_VIP_BOTH') return [...getStoredDraws('lotto_data_hangseng_vip_morning'), ...getStoredDraws('lotto_data_hangseng_vip_afternoon')].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
        if (activeSess === 'HANGSENG_VIP_MORNING') return getStoredDraws('lotto_data_hangseng_vip_morning');
        if (activeSess === 'HANGSENG_VIP_AFTERNOON') return getStoredDraws('lotto_data_hangseng_vip_afternoon');
        return [
          ...getStoredDraws('lotto_data_nikkei_vip_morning'), ...getStoredDraws('lotto_data_nikkei_vip_afternoon'),
          ...getStoredDraws('lotto_data_china_vip_morning'), ...getStoredDraws('lotto_data_china_vip_afternoon'),
          ...getStoredDraws('lotto_data_hangseng_vip_morning'), ...getStoredDraws('lotto_data_hangseng_vip_afternoon')
        ].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
      }
      if (activeType === 'NIKKEI') {
        if (activeSess === 'NIKKEI_BOTH' || activeSess === 'BOTH') return [...getStoredDraws('lotto_data_nikkei_morning'), ...getStoredDraws('lotto_data_nikkei_afternoon')].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
        if (activeSess === 'NIKKEI_MORNING' || activeSess === 'MORNING') return getStoredDraws('lotto_data_nikkei_morning');
        if (activeSess === 'NIKKEI_AFTERNOON' || activeSess === 'AFTERNOON') return getStoredDraws('lotto_data_nikkei_afternoon');
        if (activeSess === 'CHINA_BOTH') return [...getStoredDraws('lotto_data_china_morning'), ...getStoredDraws('lotto_data_china_afternoon')].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
        if (activeSess === 'CHINA_MORNING') return getStoredDraws('lotto_data_china_morning');
        if (activeSess === 'CHINA_AFTERNOON') return getStoredDraws('lotto_data_china_afternoon');
        if (activeSess === 'HANGSENG_BOTH') return [...getStoredDraws('lotto_data_hangseng_morning'), ...getStoredDraws('lotto_data_hangseng_afternoon')].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
        if (activeSess === 'HANGSENG_MORNING') return getStoredDraws('lotto_data_hangseng_morning');
        if (activeSess === 'HANGSENG_AFTERNOON') return getStoredDraws('lotto_data_hangseng_afternoon');
        return [
          ...getStoredDraws('lotto_data_nikkei_morning'), ...getStoredDraws('lotto_data_nikkei_afternoon'),
          ...getStoredDraws('lotto_data_china_morning'), ...getStoredDraws('lotto_data_china_afternoon'),
          ...getStoredDraws('lotto_data_hangseng_morning'), ...getStoredDraws('lotto_data_hangseng_afternoon')
        ].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
      }
      if (activeType === 'LAOS') return getStoredDraws('lotto_data_laos');
      if (activeType === 'GSB') return getStoredDraws('lotto_data_gsb');
      if (activeType === 'GOVERNMENT') return getStoredDraws('lotto_data_gov');
      return getStoredDraws('lotto_data_nikkei_morning');
    }

    const cfg = LOTTERY_CONFIG.find(c => c.id === lotteryId);
    if (!cfg || !cfg.keys) return [];
    const all = [];
    for (const k of cfg.keys) {
      all.push(...getStoredDraws(k));
    }
    return all.sort((a,b) => (b.date || '').localeCompare(a.date || ''));
  }

  function filterDrawsByRange(allDraws) {
    if (!allDraws || allDraws.length === 0) return [];

    let filteredBySession = allDraws;
    if (activeSessionFilter === 'MORNING') {
      filteredBySession = allDraws.filter(d => d.session && (d.session.includes('MORNING') || d.session === 'MORNING'));
    } else if (activeSessionFilter === 'AFTERNOON') {
      filteredBySession = allDraws.filter(d => d.session && (d.session.includes('AFTERNOON') || d.session === 'AFTERNOON'));
    }

    const dateList = Array.from(new Set(filteredBySession.map(d => d.date))).filter(Boolean).sort().reverse();
    if (activeRangeType === 'DAILY') {
      if (activeDay === 'ALL') return filteredBySession;
      return filteredBySession.filter(d => d.dayOfWeek === activeDay);
    }
    if (activeRangeType === 'WEEKLY') {
      const takeDates = dateList.slice(0, activeWeeks * 7);
      const set = new Set(takeDates);
      return filteredBySession.filter(d => set.has(d.date));
    }
    if (activeRangeType === 'MONTHLY') {
      const takeDates = dateList.slice(0, activeMonths * 30);
      const set = new Set(takeDates);
      return filteredBySession.filter(d => set.has(d.date));
    }
    return filteredBySession;
  }

  function analyzeDigitsForSubset(draws, targetDayOfWeek) {
    const o = (targetDayOfWeek && targetDayOfWeek !== 'ALL')
      ? draws.filter(d => d.dayOfWeek === targetDayOfWeek)
      : draws;
    const a = o.length;
    const digitCounts = {0:0,1:0,2:0,3:0,4:0,5:0,6:0,7:0,8:0,9:0};
    const pairCounts = {};

    o.forEach(d => {
      const top3 = d.top3 || '';
      const b2 = d.bottom2 || '';
      (top3 + b2).split('').forEach(ch => {
        const n = parseInt(ch, 10);
        if (!isNaN(n)) digitCounts[n] = (digitCounts[n] || 0) + 1;
      });
      const t2 = d.top2 || (top3.length >= 2 ? top3.slice(-2) : '');
      if (t2) pairCounts[t2] = (pairCounts[t2] || 0) + 1;
      if (b2) pairCounts[b2] = (pairCounts[b2] || 0) + 1;
    });

    const sortedDigits = Object.entries(digitCounts)
      .map(([k, count]) => {
        const digit = parseInt(k, 10);
        const percent = a > 0 ? Math.round(count / (a * 5) * 1000) / 10 : 0;
        return { digit, count, percent };
      })
      .sort((a, b) => b.count - a.count);

    const sortedPairs = Object.entries(pairCounts)
      .map(([pair, count]) => ({ pair, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return {
      totalDrawsOnDay: a,
      topDigits: sortedDigits,
      topPairs: sortedPairs
    };
  }

  function getWin4DigitsForLottery(lotteryCategory, dayCode, sessKey) {
    const dCode = (dayCode === 'Sat' || dayCode === 'Sun') ? 'Fri' : (dayCode || 'Fri');
    if (lotteryCategory === 'STOCK_VIP') {
      if (typeof window !== 'undefined' && typeof window.__GET_VIP_STOCK_PACK__ === 'function') {
        try {
          const pk = window.__GET_VIP_STOCK_PACK__(dayCode);
          if (sessKey && sessKey.includes('AFTERNOON')) return pk.vipAfternoon;
          if (sessKey && sessKey.includes('MORNING')) return pk.vipMorning;
          return pk.cyan && pk.cyan.digits ? pk.cyan.digits : pk.vipMorning;
        } catch(e){}
      }
      const dKey = (sessKey && sessKey.includes('AFTERNOON')) ? 'vipAfternoon' : 'vipMorning';
      return (WIN4_MAP_SYSTEM[dayCode] && WIN4_MAP_SYSTEM[dayCode][dKey]) ? WIN4_MAP_SYSTEM[dayCode][dKey] : (CYAN_WIN4_SYSTEM[dayCode] || [0, 1, 2, 6]);
    }
    if (lotteryCategory === 'NIKKEI') {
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
    }
    return null;
  }

  function generateRows() {
    const allDraws = getDrawsForLottery(activeLottery);
    const filtered = filterDrawsByRange(allDraws);
    if (!filtered || filtered.length === 0) return [];

    const dateMap = new Map();
    filtered.forEach(d => {
      if (!dateMap.has(d.date)) dateMap.set(d.date, []);
      dateMap.get(d.date).push(d);
    });

    const dates = Array.from(dateMap.keys()).sort().reverse();
    const rows = [];
    let rowNum = 1;

    const activeType = localStorage.getItem('lotto_active_lottery_type') || 'NIKKEI';
    const currentCardStat = (activeLottery === 'CURRENT' && window.__CURRENT_STAT_H__) ? window.__CURRENT_STAT_H__ : null;
    const currentActiveDay = window.__CURRENT_ACTIVE_DAY__ || localStorage.getItem('lotto_selected_day') || 'ALL';

    // Pre-fetch sub-datasets for Hanoi 4-digit card formula if active
    const hanoiVipAll = getStoredDraws('lotto_data_hanoi_vip');
    const hanoiSpecialAll = getStoredDraws('lotto_data_hanoi_special');

    for (const dt of dates) {
      const dayDraws = dateMap.get(dt);
      const sample = dayDraws[0] || {};
      const dayOfWeek = sample.dayOfWeek || '';
      const dayName = sample.dayNameThai ? ('วัน' + sample.dayNameThai) : (dayOfWeek ? ('วัน' + dayOfWeek) : '-');
      const dateFormatted = sample.dateFormatted || dt;

      let d0 = '-';
      let d1 = '-';
      let d0Count = 0;
      let d0Percent = 0;
      let d1Count = 0;
      let d1Percent = 0;
      let top6Pairs = [];

      // เด่นหลัก และ เด่นรอง
      if (currentCardStat && currentCardStat.topSingleDigits && currentCardStat.topSingleDigits.length >= 2 && (currentActiveDay === 'ALL' || currentActiveDay === dayOfWeek)) {
        d0 = currentCardStat.topSingleDigits[0].digit;
        d0Count = currentCardStat.topSingleDigits[0].count || 0;
        d0Percent = currentCardStat.topSingleDigits[0].percent ?? currentCardStat.topSingleDigits[0].percentage ?? 0;

        d1 = currentCardStat.topSingleDigits[1].digit;
        d1Count = currentCardStat.topSingleDigits[1].count || 0;
        d1Percent = currentCardStat.topSingleDigits[1].percent ?? currentCardStat.topSingleDigits[1].percentage ?? 0;

        top6Pairs = (currentCardStat.top2DPairs || []).slice(0, 6).map(p => p.pair);
      } else {
        const past = allDraws.filter(d => (d.date || '') < dt);
        const subset = past.length > 5 ? past : allDraws;
        const analysis = analyzeDigitsForSubset(subset, dayOfWeek);

        if (analysis.topDigits && analysis.topDigits.length >= 2) {
          d0 = analysis.topDigits[0].digit;
          d0Count = analysis.topDigits[0].count || 0;
          d0Percent = analysis.topDigits[0].percent || 0;

          d1 = analysis.topDigits[1].digit;
          d1Count = analysis.topDigits[1].count || 0;
          d1Percent = analysis.topDigits[1].percent || 0;
        }
        top6Pairs = (analysis.topPairs || []).map(p => p.pair);
      }
      const top6Str = top6Pairs.join(', ');

      // ชุดคัดเน้นพิเศษ 4 เลข (คำนวณตามประเภทหวย)
      let win4Digits = null;
      const lottoCat = (activeLottery === 'CURRENT' ? activeType : activeLottery);

      if (lottoCat.startsWith('HANOI')) {
        // Hanoi 4-digit card formula: [denVip, denPhi, denRuam, rongRuam]
        const pastVip = hanoiVipAll.filter(d => (d.date || '') < dt);
        const pastSpc = hanoiSpecialAll.filter(d => (d.date || '') < dt);
        const pastAll3 = allDraws.filter(d => (d.date || '') < dt);

        const vSt = analyzeDigitsForSubset(pastVip.length > 5 ? pastVip : hanoiVipAll, dayOfWeek);
        const sSt = analyzeDigitsForSubset(pastSpc.length > 5 ? pastSpc : hanoiSpecialAll, dayOfWeek);
        const aSt = analyzeDigitsForSubset(pastAll3.length > 5 ? pastAll3 : allDraws, dayOfWeek);

        const denVip = vSt.topDigits && vSt.topDigits[0] ? vSt.topDigits[0].digit : null;
        const denPhi = sSt.topDigits && sSt.topDigits[0] ? sSt.topDigits[0].digit : null;
        const denRuam = aSt.topDigits && aSt.topDigits[0] ? aSt.topDigits[0].digit : null;
        const rongRuam = aSt.topDigits && aSt.topDigits[1] ? aSt.topDigits[1].digit : null;

        const raw4 = [denVip, denPhi, denRuam, rongRuam];
        const cands = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
        const currSet = new Set(raw4.filter(x => x !== null && x !== undefined));
        const seen = new Set();
        const resolved = [];

        for (let i = 0; i < raw4.length; i++) {
          const val = raw4[i];
          if (val === null || val === undefined) continue;
          if (!seen.has(val)) {
            seen.add(val);
            resolved.push(val);
          } else {
            for (const c of cands) {
              if (!currSet.has(c)) {
                resolved.push(c);
                currSet.add(c);
                break;
              }
            }
          }
        }
        win4Digits = resolved.slice(0, 4).sort((x, y) => x - y);
      } else if (lottoCat.startsWith('NIKKEI') || lottoCat.startsWith('CHINA') || lottoCat.startsWith('HANGSENG') || lottoCat === 'CURRENT') {
        const dKey = (sample.session && sample.session.includes('AFTERNOON')) ? 'regAfternoon' : 'regMorning';
        const dCode = (dayOfWeek === 'Sat' || dayOfWeek === 'Sun') ? 'Fri' : dayOfWeek;
        win4Digits = (WIN4_MAP_SYSTEM[dCode] && WIN4_MAP_SYSTEM[dCode][dKey]) ? WIN4_MAP_SYSTEM[dCode][dKey] : (RUBY_WIN4_SYSTEM[dCode] || [0, 1, 2, 4]);
      } else if (lottoCat.startsWith('STOCK_VIP') || lottoCat.includes('VIP')) {
        const dKey = (sample.session && sample.session.includes('AFTERNOON')) ? 'vipAfternoon' : 'vipMorning';
        win4Digits = (WIN4_MAP_SYSTEM[dayOfWeek] && WIN4_MAP_SYSTEM[dayOfWeek][dKey]) ? WIN4_MAP_SYSTEM[dayOfWeek][dKey] : (CYAN_WIN4_SYSTEM[dayOfWeek] || [0, 1, 2, 6]);
      } else {
        // Laos / other: fallback to top 4 digits from subset
        const past = allDraws.filter(d => (d.date || '') < dt);
        const subset = past.length > 5 ? past : allDraws;
        const analysis = analyzeDigitsForSubset(subset, dayOfWeek);
        if (analysis.topDigits && analysis.topDigits.length >= 4) {
          win4Digits = analysis.topDigits.slice(0, 4).map(x => x.digit).sort((a,b) => a-b);
        }
      }

      const win4Str = (win4Digits && win4Digits.length >= 4) ? win4Digits.join(' - ') : '-';

      // Pre-calculate 12 pairs (2D) and 4 triples (3D) from 4 digits
      const win4Pairs2D = [];
      const win4Triples3D = [];
      if (win4Digits && win4Digits.length >= 4) {
        for (let i = 0; i < win4Digits.length; i++) {
          for (let j = 0; j < win4Digits.length; j++) {
            if (i !== j) win4Pairs2D.push(String(win4Digits[i]) + String(win4Digits[j]));
          }
        }
        for (let i = 0; i < win4Digits.length; i++) {
          for (let j = i + 1; j < win4Digits.length; j++) {
            for (let k = j + 1; k < win4Digits.length; k++) {
              win4Triples3D.push(String(win4Digits[i]) + String(win4Digits[j]) + String(win4Digits[k]));
            }
          }
        }
      }

      for (const dr of dayDraws) {
        // Calculate session-specific prediction for THIS round (เช้า vs บ่าย)
        const isM = dr.session && (dr.session.includes('MORNING') || dr.session === 'MORNING');
        const isA = dr.session && (dr.session.includes('AFTERNOON') || dr.session === 'AFTERNOON');
        let sessionDraws = allDraws.filter(d => (d.date || '') < dt);
        if (isM) {
          const mOnly = sessionDraws.filter(d => d.session && (d.session.includes('MORNING') || d.session === 'MORNING'));
          if (mOnly.length >= 3) sessionDraws = mOnly;
        } else if (isA) {
          const aOnly = sessionDraws.filter(d => d.session && (d.session.includes('AFTERNOON') || d.session === 'AFTERNOON'));
          if (aOnly.length >= 3) sessionDraws = aOnly;
        }
        const sessionAnalysis = analyzeDigitsForSubset(sessionDraws.length > 5 ? sessionDraws : (allDraws.length > 0 ? allDraws : [dr]), dayOfWeek);

        const rowD0 = (sessionAnalysis.topDigits && sessionAnalysis.topDigits[0]) ? sessionAnalysis.topDigits[0].digit : d0;
        const rowD1 = (sessionAnalysis.topDigits && sessionAnalysis.topDigits[1]) ? sessionAnalysis.topDigits[1].digit : d1;
        const rowD0Count = (sessionAnalysis.topDigits && sessionAnalysis.topDigits[0]) ? sessionAnalysis.topDigits[0].count : d0Count;
        const rowD0Percent = (sessionAnalysis.topDigits && sessionAnalysis.topDigits[0]) ? sessionAnalysis.topDigits[0].percent : d0Percent;
        const rowD1Count = (sessionAnalysis.topDigits && sessionAnalysis.topDigits[1]) ? sessionAnalysis.topDigits[1].count : d1Count;
        const rowD1Percent = (sessionAnalysis.topDigits && sessionAnalysis.topDigits[1]) ? sessionAnalysis.topDigits[1].percent : d1Percent;
        const rowTop6 = (sessionAnalysis.topPairs || []).map(p => p.pair);
        const rowTop6Str = rowTop6.length > 0 ? rowTop6.join(', ') : top6Str;

        const formatSessThai = (s, lot) => {
          if (!s) return '-';
          if (s === 'NIKKEI_MORNING' || (lot === 'NIKKEI' && s === 'MORNING')) return '☀️ นิเคอิ (รอบเช้า 09:30)';
          if (s === 'NIKKEI_AFTERNOON' || (lot === 'NIKKEI' && s === 'AFTERNOON')) return '🌤️ นิเคอิ (รอบบ่าย 13:00)';
          if (s === 'CHINA_MORNING') return '🧧 จีน (รอบเช้า 10:35)';
          if (s === 'CHINA_AFTERNOON') return '🏮 จีน (รอบบ่าย 14:00)';
          if (s === 'HANGSENG_MORNING') return '🐉 ฮั่งเส็ง (รอบเช้า 11:00)';
          if (s === 'HANGSENG_AFTERNOON') return '🏛️ ฮั่งเส็ง (รอบบ่าย 15:00)';
          if (s === 'NIKKEI_VIP_MORNING') return '💎 นิเคอิ VIP (รอบเช้า 09:30)';
          if (s === 'NIKKEI_VIP_AFTERNOON') return '💎 นิเคอิ VIP (รอบบ่าย 13:00)';
          if (s === 'CHINA_VIP_MORNING') return '🏮 จีน VIP (รอบเช้า 09:30)';
          if (s === 'CHINA_VIP_AFTERNOON') return '🏮 จีน VIP (รอบบ่าย 14:00)';
          if (s === 'HANGSENG_VIP_MORNING') return '🏛️ ฮั่งเส็ง VIP (รอบเช้า 11:00)';
          if (s === 'HANGSENG_VIP_AFTERNOON') return '🐉 ฮั่งเส็ง VIP (รอบบ่าย 15:30)';
          if (s === 'HANOI_SPECIAL') return '🟠 ฮานอยพิเศษ (17:30)';
          if (s === 'HANOI_EVENING') return '🔴 ฮานอยปกติ (18:30)';
          if (s === 'HANOI_VIP') return '🟣 ฮานอย VIP (19:30)';
          if (s === 'LAOS_EVENING') return '🇱🇦 ลาวพัฒนา (20:30)';
          if (s === 'GSB_BIWEEKLY') return '🏦 หวยออมสิน (13:00)';
          if (s === 'GOV_BIWEEKLY') return '🇹🇭 หวยรัฐบาลไทย (15:30)';
          return s;
        };
        const top3 = dr.top3 || '';
        const top2 = dr.top2 || (top3.length >= 2 ? top3.slice(-2) : '');
        const b2 = dr.bottom2 || '';
        const sess = dr.session || dr.lotteryType || '';

        // Check hits for Main and Secondary
        const hitMain = top2.includes(String(rowD0)) || b2.includes(String(rowD0));
        const hitSub = top2.includes(String(rowD1)) || b2.includes(String(rowD1));
        const hitPair = rowTop6.includes(top2) || rowTop6.includes(b2);

        // Check hits for Win4 (2D & 3D)
        const hitWin4Top2 = win4Pairs2D.includes(top2);
        const hitWin4Bot2 = win4Pairs2D.includes(b2);

        let hitWin4_3D_text = '';
        if (top3 && top3.length === 3 && win4Triples3D.length > 0) {
          const sortedTop3 = top3.split('').sort().join('');
          for (const tr of win4Triples3D) {
            if (tr === top3) {
              hitWin4_3D_text = 'ตรง ' + top3;
              break;
            } else if (tr.split('').sort().join('') === sortedTop3) {
              hitWin4_3D_text = 'โต๊ด ' + tr;
              break;
            }
          }
        }

        const win4Hits = [];
        if (hitWin4Top2) win4Hits.push('บน ' + top2);
        if (hitWin4Bot2) win4Hits.push('ล่าง ' + b2);
        if (hitWin4_3D_text) win4Hits.push('3ตัว ' + hitWin4_3D_text);

        const hitWin4Status = !top3 ? 'รอผล' : (win4Hits.length > 0 ? ('เข้า (' + win4Hits.join(', ') + ')') : 'ไม่เข้า');

        let status = !top3 ? '⏳ รอผล' : (hitMain || hitSub || hitPair || win4Hits.length > 0) ? '✓ เข้าเป้า' : '❌ ไม่เข้า';

        rows.push({
          'ลำดับ': rowNum++,
          'วันที่': dateFormatted,
          'วันประจำสัปดาห์': dayName,
          'ประเภทหวย': dr.lotteryType || activeLottery,
          'รอบออกรางวัล': formatSessThai(sess, dr.lotteryType || activeLottery),
          'เด่นหลัก (ฟันตัวเดียว)': rowD0,
          'สถิติเด่นหลัก': rowD0Count > 0 ? (rowD0Count + ' ครั้ง (' + rowD0Percent + '%)') : '-',
          'เด่นรอง': rowD1,
          'สถิติเด่นรอง': rowD1Count > 0 ? (rowD1Count + ' ครั้ง (' + rowD1Percent + '%)') : '-',
          'ฟันเด่นวิ่ง-รูด 19 ประตู': rowD0 + ' และ ' + rowD1,
          'ชุดคัดเน้นพิเศษ 4 เลข': win4Str,
          'TOP 6 เลข 2 ตัวเน้น': rowTop6Str,
          'ผล 3 ตัวบน': top3 || '-',
          'ผล 2 ตัวบน': top2 || '-',
          'ผล 2 ตัวล่าง': b2 || '-',
          'วิ่ง-รูด เด่นหลัก': hitMain ? ('เข้า (' + (top2.includes(String(rowD0)) ? 'บน ' + top2 : '') + ' ' + (b2.includes(String(rowD0)) ? 'ล่าง ' + b2 : '') + ')').trim() : (top3 ? 'ไม่เข้า' : 'รอผล'),
          'วิ่ง-รูด เด่นรอง': hitSub ? ('เข้า (' + (top2.includes(String(rowD1)) ? 'บน ' + top2 : '') + ' ' + (b2.includes(String(rowD1)) ? 'ล่าง ' + b2 : '') + ')').trim() : (top3 ? 'ไม่เข้า' : 'รอผล'),
          'เข้าเป้าชุดเน้น 4 เลข': hitWin4Status,
          'เข้า 2 ตัวเน้น': hitPair ? ('เข้า (' + (rowTop6.includes(top2) ? 'บน ' + top2 : '') + ' ' + (rowTop6.includes(b2) ? 'ล่าง ' + b2 : '') + ')').trim() : (top3 ? 'ไม่เข้า' : 'รอผล'),
          'สรุปผล': status
        });
      }
    }
    return rows;
  }

  function downloadCSV() {
    const rows = generateRows();
    if (rows.length === 0) {
      alert('ไม่พบข้อมูลงวดสำหรับดาวน์โหลดในช่วงที่เลือก');
      return;
    }
    const headers = Object.keys(rows[0]);
    const lines = [
      headers.join(','),
      ...rows.map(r => headers.map(h => '"' + String(r[h] ?? '').replace(/"/g, '""') + '"').join(','))
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'สรุปฟันธงเด่นรูด_' + activeLottery + '_' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function downloadExcel() {
    const rows = generateRows();
    if (rows.length === 0) {
      alert('ไม่พบข้อมูลงวดสำหรับดาวน์โหลดในช่วงที่เลือก');
      return;
    }

    if (window.XLSX) {
      const ws = window.XLSX.utils.json_to_sheet(rows);
      ws['!cols'] = [
        { wch: 6 }, { wch: 14 }, { wch: 12 }, { wch: 16 }, { wch: 20 },
        { wch: 18 }, { wch: 16 }, { wch: 12 }, { wch: 16 }, { wch: 22 },
        { wch: 20 }, { wch: 22 }, { wch: 10 }, { wch: 10 }, { wch: 10 },
        { wch: 18 }, { wch: 18 }, { wch: 22 }, { wch: 18 }, { wch: 12 }
      ];
      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, ws, 'สรุปฟันธงเด่นรูด');
      window.XLSX.writeFile(wb, 'สรุปฟันธงเด่นรูด_' + activeLottery + '_' + new Date().toISOString().slice(0, 10) + '.xlsx');
    } else {
      downloadCSV();
    }
  }

  function updateModalUI() {
    if (!modalContainer) return;
    const dailySub = modalContainer.querySelector('#export-daily-sub');
    const weeklySub = modalContainer.querySelector('#export-weekly-sub');
    const monthlySub = modalContainer.querySelector('#export-monthly-sub');

    if (dailySub) dailySub.style.display = activeRangeType === 'DAILY' ? 'block' : 'none';
    if (weeklySub) weeklySub.style.display = activeRangeType === 'WEEKLY' ? 'block' : 'none';
    if (monthlySub) monthlySub.style.display = activeRangeType === 'MONTHLY' ? 'block' : 'none';

    modalContainer.querySelectorAll('.export-range-btn').forEach(btn => {
      const r = btn.getAttribute('data-range');
      if (r === activeRangeType) {
        btn.style.background = 'linear-gradient(to right, #f59e0b, #d97706)';
        btn.style.color = '#000';
        btn.style.borderColor = '#fbbf24';
      } else {
        btn.style.background = 'rgba(255,255,255,0.05)';
        btn.style.color = '#d1d5db';
        btn.style.borderColor = 'rgba(255,255,255,0.15)';
      }
    });

    modalContainer.querySelectorAll('.export-day-btn').forEach(btn => {
      const d = btn.getAttribute('data-day');
      if (d === activeDay) {
        btn.style.background = '#f59e0b';
        btn.style.color = '#000';
      } else {
        btn.style.background = 'rgba(0,0,0,0.3)';
        btn.style.color = '#fff';
      }
    });

    const allDraws = getDrawsForLottery(activeLottery);
    const filtered = filterDrawsByRange(allDraws);
    // Update session buttons UI
    modalContainer.querySelectorAll('.export-session-btn').forEach(btn => {
      const s = btn.getAttribute('data-session');
      if (s === activeSessionFilter) {
        btn.style.background = '#f59e0b';
        btn.style.color = '#000';
        btn.style.borderColor = '#fbbf24';
        btn.style.fontWeight = '900';
      } else {
        btn.style.background = 'rgba(0,0,0,0.3)';
        btn.style.color = '#fff';
        btn.style.borderColor = 'rgba(255,255,255,0.15)';
        btn.style.fontWeight = 'normal';
      }
    });

    // Update Live Preview box
    const previewBox = modalContainer.querySelector('#export-live-preview');
    if (previewBox && filtered.length > 0) {
      const sample = filtered[0];
      const dow = sample.dayOfWeek || 'Mon';
      const analysis = analyzeDigitsForSubset(filtered, dow);
      const prevD0 = (analysis.topDigits && analysis.topDigits[0]) ? analysis.topDigits[0].digit : '-';
      const prevD1 = (analysis.topDigits && analysis.topDigits[1]) ? analysis.topDigits[1].digit : '-';
      const prevTop6 = (analysis.topPairs || []).map(p => p.pair).join(', ') || '-';

      let roundName = 'รวมทุกรอบ';
      if (activeSessionFilter === 'MORNING' || activeLottery.includes('_MORNING')) roundName = 'รอบเช้า';
      else if (activeSessionFilter === 'AFTERNOON' || activeLottery.includes('_AFTERNOON')) roundName = 'รอบบ่าย';

      const titleEl = modalContainer.querySelector('#export-preview-title');
      const dateEl = modalContainer.querySelector('#export-preview-date');
      const d0El = modalContainer.querySelector('#export-preview-d0');
      const d1El = modalContainer.querySelector('#export-preview-d1');
      const top6El = modalContainer.querySelector('#export-preview-top6');

      if (titleEl) titleEl.innerText = '🎯 สรุปเลขฟันธงเด่น-รอง (' + roundName + '):';
      if (dateEl) dateEl.innerText = (sample.dateFormatted || sample.date) + ' (' + (sample.dayNameThai ? 'วัน' + sample.dayNameThai : dow) + ')';
      if (d0El) d0El.innerText = prevD0;
      if (d1El) d1El.innerText = prevD1;
      if (top6El) top6El.innerText = prevTop6;
    }

    const countDisplay = modalContainer.querySelector('#export-count-display');
    if (countDisplay) {
      countDisplay.innerText = filtered.length + ' งวด (' + (Array.from(new Set(filtered.map(d=>d.date))).length) + ' วัน)';
    }
  }

  window.openExportPredictionModal = function() {
    const curDay = localStorage.getItem('lotto_selected_day');
    if (curDay && curDay !== 'ALL') {
      activeDay = curDay;
    }

    if (!modalContainer) {
      modalContainer = document.createElement('div');
      modalContainer.id = 'export-prediction-modal';
      modalContainer.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(6px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;font-family:Prompt,Inter,sans-serif;';
      
      const lottoOptions = LOTTERY_CONFIG.map(c => '<option value="' + c.id + '" style="background:#1e1006;color:#fff;">' + c.label + '</option>').join('');
      const dayOptions = DAYS.map(d => '<button class="export-day-btn" data-day="' + d.code + '" style="padding:6px;border-radius:8px;border:1px solid rgba(245,158,11,0.3);background:rgba(0,0,0,0.3);color:#fff;font-size:11px;font-weight:bold;cursor:pointer;">' + d.label + '</button>').join('');

      modalContainer.innerHTML = `
        <div style="background:linear-gradient(135deg,#1f1307,#140b04);border:2px solid rgba(245,158,11,0.5);border-radius:20px;max-width:540px;width:100%;padding:22px;box-shadow:0 15px 35px rgba(0,0,0,0.8), 0 0 25px rgba(245,158,11,0.2);color:#fff;position:relative;">
          
          <!-- Header -->
          <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(245,158,11,0.25);padding-bottom:12px;margin-bottom:16px;">
            <div style="display:flex;align-items:center;gap:10px;">
              <div style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#000;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:900;">
                📥
              </div>
              <div>
                <h3 style="font-size:16px;font-weight:900;margin:0;color:#fcd34d;">ดาวน์โหลดข้อมูลสรุปฟันธงเด่นรูด</h3>
                <p style="font-size:11px;color:#9ca3af;margin:2px 0 0 0;">ส่งออกเป็นไฟล์ Excel หรือ CSV ข้อมูลตรงกับการ์ดฟันธงหน้าจอ</p>
              </div>
            </div>
            <button id="export-modal-close" style="background:none;border:none;color:#9ca3af;font-size:20px;cursor:pointer;padding:4px 8px;">✕</button>
          </div>

          <!-- Select Lottery -->
          <div style="margin-bottom:14px;">
            <label style="display:block;font-size:12px;font-weight:bold;color:#fcd34d;margin-bottom:6px;">🎯 1. เลือกประเภทหวย:</label>
            <select id="export-lottery-select" style="width:100%;background:rgba(0,0,0,0.5);border:1px solid rgba(245,158,11,0.4);border-radius:10px;padding:9px 12px;color:#fff;font-size:13px;font-weight:bold;outline:none;">
              ${lottoOptions}
            </select>
          </div>

          <!-- Select Session (แยกเช้า / บ่าย) -->
          <div id="export-session-filter-container" style="margin-bottom:14px;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.3);border-radius:12px;padding:10px 12px;">
            <label style="display:flex;align-items:center;justify-content:space-between;font-size:11px;font-weight:bold;color:#fcd34d;margin-bottom:6px;">
              <span>⚡ 1.5 เลือกรอบออกรางวัล (แยกเช้า-บ่าย):</span>
              <span style="font-size:10px;color:#34d399;font-weight:800;">✨ คำนวณเด่น-รอง ตามรอบจริง</span>
            </label>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
              <button class="export-session-btn" data-session="ALL" style="padding:6px;border-radius:8px;border:1px solid #f59e0b;background:#f59e0b;color:#000;font-size:11px;font-weight:900;cursor:pointer;">☀️-🌙 รวมเช้า-บ่าย</button>
              <button class="export-session-btn" data-session="MORNING" style="padding:6px;border-radius:8px;border:1px solid rgba(255,255,255,0.15);background:rgba(0,0,0,0.3);color:#fff;font-size:11px;font-weight:bold;cursor:pointer;">☀️ เฉพาะรอบเช้า [เด่น-รอง]</button>
              <button class="export-session-btn" data-session="AFTERNOON" style="padding:6px;border-radius:8px;border:1px solid rgba(255,255,255,0.15);background:rgba(0,0,0,0.3);color:#fff;font-size:11px;font-weight:bold;cursor:pointer;">🌙 เฉพาะรอบบ่าย [เด่น-รอง]</button>
            </div>
          </div>

          <!-- Live Preview Card for เด่นหลัก & เด่นรอง -->
          <div id="export-live-preview" style="background:rgba(0,0,0,0.6);border:1px solid rgba(245,158,11,0.35);border-radius:12px;padding:10px 14px;margin-bottom:14px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
              <span style="font-size:11px;font-weight:bold;color:#fcd34d;" id="export-preview-title">🎯 สรุปเลขฟันธงเด่น-รอง:</span>
              <span style="font-size:10px;color:#9ca3af;" id="export-preview-date">-</span>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:center;">
              <div style="background:rgba(245,158,11,0.15);border:1px solid rgba(245,158,11,0.4);border-radius:8px;padding:6px;">
                <span style="display:block;font-size:10px;color:#fcd34d;font-weight:bold;">🎯 เด่นหลัก (ฟันตัวเดียว)</span>
                <span id="export-preview-d0" style="font-size:22px;font-weight:900;color:#fbbf24;font-family:monospace;">-</span>
              </div>
              <div style="background:rgba(6,182,212,0.15);border:1px solid rgba(6,182,212,0.4);border-radius:8px;padding:6px;">
                <span style="display:block;font-size:10px;color:#67e8f9;font-weight:bold;">🎯 เด่นรอง (วิ่ง-รูด)</span>
                <span id="export-preview-d1" style="font-size:22px;font-weight:900;color:#22d3ee;font-family:monospace;">-</span>
              </div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;padding-top:4px;border-top:1px solid rgba(255,255,255,0.1);font-size:10px;color:#d1d5db;">
              <span>🔥 TOP 6 เลข 2 ตัวเน้น:</span>
              <span id="export-preview-top6" style="color:#fef08a;font-weight:bold;font-family:monospace;">-</span>
            </div>
          </div>          <!-- Select Range Type -->
          <div style="margin-bottom:14px;">
            <label style="display:block;font-size:12px;font-weight:bold;color:#fcd34d;margin-bottom:6px;">⏱️ เลือกรูปแบบช่วงเวลา:</label>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
              <button class="export-range-btn" data-range="DAILY" style="padding:8px;border-radius:10px;border:1px solid rgba(255,255,255,0.15);background:rgba(255,255,255,0.05);color:#d1d5db;font-size:12px;font-weight:bold;cursor:pointer;">
                📅 รายวันเฉพาะวัน
              </button>
              <button class="export-range-btn" data-range="WEEKLY" style="padding:8px;border-radius:10px;border:1px solid rgba(255,255,255,0.15);background:rgba(255,255,255,0.05);color:#d1d5db;font-size:12px;font-weight:bold;cursor:pointer;">
                📊 รายสัปดาห์
              </button>
              <button class="export-range-btn" data-range="MONTHLY" style="padding:8px;border-radius:10px;border:1px solid rgba(255,255,255,0.15);background:rgba(255,255,255,0.05);color:#d1d5db;font-size:12px;font-weight:bold;cursor:pointer;">
                📈 รายเดือน
              </button>
            </div>
          </div>

          <!-- Sub Filter: Daily -->
          <div id="export-daily-sub" style="margin-bottom:14px;background:rgba(0,0,0,0.3);padding:12px;border-radius:12px;border:1px dashed rgba(245,158,11,0.3);">
            <label style="display:block;font-size:11px;font-weight:bold;color:#fcd34d;margin-bottom:6px;">🗓️ เลือกวันประจำสัปดาห์:</label>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">
              ${dayOptions}
            </div>
          </div>

          <!-- Sub Filter: Weekly -->
          <div id="export-weekly-sub" style="display:none;margin-bottom:14px;background:rgba(0,0,0,0.3);padding:12px;border-radius:12px;border:1px dashed rgba(6,182,212,0.3);">
            <label style="display:block;font-size:11px;font-weight:bold;color:#67e8f9;margin-bottom:6px;">📆 เลือกจำนวนสัปดาห์ย้อนหลัง:</label>
            <div style="display:flex;gap:8px;">
              <button class="export-week-btn" data-weeks="2" style="flex:1;padding:6px;border-radius:8px;border:1px solid rgba(6,182,212,0.4);background:rgba(0,0,0,0.3);color:#fff;font-size:11px;font-weight:bold;cursor:pointer;">2 สัปดาห์</button>
              <button class="export-week-btn" data-weeks="4" style="flex:1;padding:6px;border-radius:8px;border:1px solid rgba(6,182,212,0.4);background:#0891b2;color:#fff;font-size:11px;font-weight:bold;cursor:pointer;">4 สัปดาห์ (1 เดือน)</button>
              <button class="export-week-btn" data-weeks="8" style="flex:1;padding:6px;border-radius:8px;border:1px solid rgba(6,182,212,0.4);background:rgba(0,0,0,0.3);color:#fff;font-size:11px;font-weight:bold;cursor:pointer;">8 สัปดาห์ (2 เดือน)</button>
            </div>
          </div>

          <!-- Sub Filter: Monthly -->
          <div id="export-monthly-sub" style="display:none;margin-bottom:14px;background:rgba(0,0,0,0.3);padding:12px;border-radius:12px;border:1px dashed rgba(16,185,129,0.3);">
            <label style="display:block;font-size:11px;font-weight:bold;color:#6ee7b7;margin-bottom:6px;">🗓️ เลือกจำนวนเดือนย้อนหลัง:</label>
            <div style="display:flex;gap:8px;">
              <button class="export-month-btn" data-months="1" style="flex:1;padding:6px;border-radius:8px;border:1px solid rgba(16,185,129,0.4);background:rgba(0,0,0,0.3);color:#fff;font-size:11px;font-weight:bold;cursor:pointer;">1 เดือน</button>
              <button class="export-month-btn" data-months="2" style="flex:1;padding:6px;border-radius:8px;border:1px solid rgba(16,185,129,0.4);background:rgba(0,0,0,0.3);color:#fff;font-size:11px;font-weight:bold;cursor:pointer;">2 เดือน</button>
              <button class="export-month-btn" data-months="3" style="flex:1;padding:6px;border-radius:8px;border:1px solid rgba(16,185,129,0.4);background:#059669;color:#fff;font-size:11px;font-weight:bold;cursor:pointer;">3 เดือนเต็ม</button>
            </div>
          </div>

          <!-- Count Display -->
          <div style="display:flex;align-items:center;justify-content:space-between;background:rgba(0,0,0,0.4);padding:10px 14px;border-radius:10px;margin-bottom:16px;border:1px solid rgba(255,255,255,0.1);">
            <span style="font-size:12px;color:#9ca3af;">📊 จำนวนงวดที่พร้อมส่งออก:</span>
            <span id="export-count-display" style="font-size:13px;font-weight:900;color:#fcd34d;">0 งวด (0 วัน)</span>
          </div>

          <!-- Action Buttons -->
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button id="export-btn-excel" style="flex:1;min-width:160px;padding:12px;border-radius:12px;border:none;background:linear-gradient(to right,#10b981,#14b8a6);color:#000;font-weight:900;font-size:13px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;box-shadow:0 4px 15px rgba(16,185,129,0.3);">
              📗 ดาวน์โหลด Excel (.xlsx)
            </button>
            <button id="export-btn-csv" style="flex:1;min-width:160px;padding:12px;border-radius:12px;border:none;background:linear-gradient(to right,#f59e0b,#fbbf24);color:#000;font-weight:900;font-size:13px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;box-shadow:0 4px 15px rgba(245,158,11,0.3);">
              📄 ดาวน์โหลด CSV (.csv)
            </button>
            <button id="export-btn-cancel" style="padding:12px 18px;border-radius:12px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.05);color:#9ca3af;font-weight:bold;font-size:12px;cursor:pointer;">
              ยกเลิก
            </button>
          </div>

        </div>
      `;

      document.body.appendChild(modalContainer);

      // Event handlers
      modalContainer.querySelector('#export-modal-close').onclick = () => { modalContainer.style.display = 'none'; };
      modalContainer.querySelector('#export-btn-cancel').onclick = () => { modalContainer.style.display = 'none'; };
      
      const sel = modalContainer.querySelector('#export-lottery-select');
      sel.onchange = (e) => {
        activeLottery = e.target.value;
        if (activeLottery.includes('_MORNING')) activeSessionFilter = 'MORNING';
        else if (activeLottery.includes('_AFTERNOON')) activeSessionFilter = 'AFTERNOON';
        else activeSessionFilter = 'ALL';
        updateModalUI();
      };

      modalContainer.querySelectorAll('.export-range-btn').forEach(btn => {
        btn.onclick = () => {
          activeRangeType = btn.getAttribute('data-range');
          updateModalUI();
        };
      });

      modalContainer.querySelectorAll('.export-day-btn').forEach(btn => {
        btn.onclick = () => {
          activeDay = btn.getAttribute('data-day');
          updateModalUI();
        };
      });

      modalContainer.querySelectorAll('.export-week-btn').forEach(btn => {
        btn.onclick = () => {
          activeWeeks = parseInt(btn.getAttribute('data-weeks'), 10);
          modalContainer.querySelectorAll('.export-week-btn').forEach(b => {
            b.style.background = b === btn ? '#0891b2' : 'rgba(0,0,0,0.3)';
          });
          updateModalUI();
        };
      });

      modalContainer.querySelectorAll('.export-month-btn').forEach(btn => {
        btn.onclick = () => {
          activeMonths = parseInt(btn.getAttribute('data-months'), 10);
          modalContainer.querySelectorAll('.export-month-btn').forEach(b => {
            b.style.background = b === btn ? '#059669' : 'rgba(0,0,0,0.3)';
          });
          updateModalUI();
        };
      });

      modalContainer.querySelector('#export-btn-excel').onclick = downloadExcel;
      modalContainer.querySelector('#export-btn-csv').onclick = downloadCSV;
    }

    modalContainer.style.display = 'flex';
    updateModalUI();
  };

  // Safe Auto-Injector for the Download Button in DOM
  function injectDownloadButton() {
    if (typeof document === 'undefined') return;
    const allButtons = Array.from(document.querySelectorAll('button'));
    const copyBtns = allButtons.filter(b => b.innerText && b.innerText.includes('คัดลอกแนวทาง') && !b.id.includes('export'));
    if (copyBtns.length === 0) return;

    const targetBtn = copyBtns.find(b => b.className.includes('from-amber-400') || (b.parentElement && b.parentElement.innerHTML.includes('ฟันเด่น'))) || copyBtns[copyBtns.length - 1];
    if (!targetBtn || !targetBtn.parentElement) return;

    if (targetBtn.parentElement.querySelector('#btn-export-prediction-ui') || targetBtn.parentElement.querySelector('#btn-export-prediction-jsx')) {
      return;
    }

    const btn = document.createElement('button');
    btn.id = 'btn-export-prediction-ui';
    btn.className = 'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all duration-300 flex items-center gap-2 shrink-0 cursor-pointer shadow-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-black border border-emerald-300 hover:brightness-110 hover:scale-105 active:scale-95 shadow-glow-emerald mr-2';
    btn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 text-black">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
        <polyline points="7 10 12 15 17 10"></polyline>
        <line x1="12" y1="15" x2="12" y2="3"></line>
      </svg>
      <span>📥 ดาวน์โหลด Excel / CSV</span>
    `;
    btn.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      window.openExportPredictionModal();
    };

    const lineSlipBtn = document.createElement('button');
    lineSlipBtn.id = 'btn-copy-chase-line-ui';
    lineSlipBtn.type = 'button';
    lineSlipBtn.className = 'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all duration-300 flex items-center gap-2 shrink-0 cursor-pointer shadow-lg bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-500 text-white border border-green-400 hover:brightness-110 hover:scale-105 active:scale-95 shadow-glow-emerald mr-2';
    lineSlipBtn.title = 'เปิดสรุปโพยล่า 3 หวย เพื่อคัดลอกไปวางในแชท LINE ได้ทันที';
    lineSlipBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 text-white">
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
        <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
      </svg>
      <span>📋 สรุปโพยล่า 3 หวย (ส่ง LINE)</span>
    `;
    lineSlipBtn.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      if (typeof window.openChaseSlipModal === 'function') {
        window.openChaseSlipModal();
      }
    };

    targetBtn.parentElement.insertBefore(lineSlipBtn, targetBtn);
    targetBtn.parentElement.insertBefore(btn, lineSlipBtn);
  }

/* ==========================================================================
     LINE NOTIFICATION & CHASE SLIP SYSTEM (SystemLucky289)
     ========================================================================== */

  let lineModalContainer = null;
  let lineChoiceModalOverlay = null;
  let chaseSlipModalOverlay = null;

  const CHASE_SLIPS_DATA = {
    Mon: {
      dayTh: 'วันจันทร์',
      regMorning: {
        cardName: 'นิเคอิ (เช้า) 🥇 สถิติไร้พ่าย',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '01 - 40 - 80 - 14 - 18 - 48',
        winPairs: '01 - 04 - 08 - 14 - 18 - 48'
      },
      regAfternoon: {
        cardName: 'จีน (บ่าย) 🥇 สถิติไร้พ่าย',
        runDigits: '2 - 5',
        bestDigit: '2',
        top6: '02 - 05 - 70 - 52 - 27 - 57',
        winPairs: '02 - 05 - 07 - 25 - 27 - 57'
      },
      vipMorning: {
        cardName: 'นิเคอิ VIP (เช้า) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '01 - 02 - 80 - 21 - 81 - 82',
        winPairs: '01 - 02 - 08 - 12 - 18 - 28'
      },
      vipAfternoon: {
        cardName: 'จีน VIP (บ่าย) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '1 - 3',
        bestDigit: '1',
        top6: '31 - 41 - 16 - 34 - 36 - 64',
        winPairs: '13 - 14 - 16 - 34 - 36 - 46'
      }
    },
    Tue: {
      dayTh: 'วันอังคาร',
      regMorning: {
        cardName: 'จีน (เช้า) 🥇 สถิติไร้พ่าย',
        runDigits: '2 - 3',
        bestDigit: '2',
        top6: '23 - 25 - 27 - 35 - 37 - 75',
        winPairs: '23 - 25 - 27 - 35 - 37 - 57'
      },
      regAfternoon: {
        cardName: 'นิเคอิ (บ่าย) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '2 - 5',
        bestDigit: '2',
        top6: '52 - 28 - 29 - 58 - 95 - 89',
        winPairs: '25 - 28 - 29 - 58 - 59 - 89'
      },
      vipMorning: {
        cardName: 'ฮั่งเส็ง VIP (เช้า) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '3 - 4',
        bestDigit: '3',
        top6: '34 - 36 - 73 - 46 - 74 - 67',
        winPairs: '34 - 36 - 37 - 46 - 47 - 67'
      },
      vipAfternoon: {
        cardName: 'นิเคอิ VIP (บ่าย) 🥇 แตก Step 1 บ่อยสุด',
        runDigits: '5 - 6',
        bestDigit: '5',
        top6: '56 - 75 - 59 - 76 - 69 - 79',
        winPairs: '56 - 57 - 59 - 67 - 69 - 79'
      }
    },
    Wed: {
      dayTh: 'วันพุธ',
      regMorning: {
        cardName: 'จีน (เช้า) 🥇 สถิติไร้พ่าย',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '10 - 30 - 04 - 13 - 14 - 34',
        winPairs: '01 - 03 - 04 - 13 - 14 - 34'
      },
      regAfternoon: {
        cardName: 'นิเคอิ (บ่าย) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '10 - 07 - 08 - 17 - 18 - 87',
        winPairs: '01 - 07 - 08 - 17 - 18 - 78'
      },
      vipMorning: {
        cardName: 'จีน VIP (เช้า) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '01 - 03 - 60 - 31 - 16 - 36',
        winPairs: '01 - 03 - 06 - 13 - 16 - 36'
      },
      vipAfternoon: {
        cardName: 'นิเคอิ VIP (บ่าย) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '2 - 3',
        bestDigit: '2',
        top6: '23 - 42 - 27 - 34 - 37 - 74',
        winPairs: '23 - 24 - 27 - 34 - 37 - 47'
      }
    },
    Thu: {
      dayTh: 'วันพฤหัสบดี',
      regMorning: {
        cardName: 'นิเคอิ (เช้า) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '01 - 40 - 09 - 41 - 19 - 49',
        winPairs: '01 - 04 - 09 - 14 - 19 - 49'
      },
      regAfternoon: {
        cardName: 'จีน (บ่าย) 🥇 สถิติไร้พ่าย',
        runDigits: '2 - 5',
        bestDigit: '2',
        top6: '25 - 72 - 29 - 57 - 95 - 79',
        winPairs: '25 - 27 - 29 - 57 - 59 - 79'
      },
      vipMorning: {
        cardName: 'จีน VIP (เช้า) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '4 - 5',
        bestDigit: '4',
        top6: '45 - 46 - 48 - 65 - 85 - 68',
        winPairs: '45 - 46 - 48 - 56 - 58 - 68'
      },
      vipAfternoon: {
        cardName: 'จีน VIP (บ่าย) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '1 - 2',
        bestDigit: '1',
        top6: '12 - 71 - 18 - 72 - 82 - 78',
        winPairs: '12 - 17 - 18 - 27 - 28 - 78'
      }
    },
    Fri: {
      dayTh: 'วันศุกร์',
      regMorning: {
        cardName: 'นิเคอิ (เช้า) 🥇 สถิติไร้พ่าย',
        runDigits: '1 - 6',
        bestDigit: '1',
        top6: '16 - 81 - 19 - 68 - 69 - 89',
        winPairs: '16 - 18 - 19 - 68 - 69 - 89'
      },
      regAfternoon: {
        cardName: 'จีน (บ่าย) 🥇 สถิติไร้พ่าย',
        runDigits: '1 - 2',
        bestDigit: '1',
        top6: '12 - 41 - 19 - 24 - 29 - 94',
        winPairs: '12 - 14 - 19 - 24 - 29 - 49'
      },
      vipMorning: {
        cardName: 'จีน VIP (เช้า) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '1 - 2',
        bestDigit: '1',
        top6: '12 - 51 - 18 - 52 - 82 - 85',
        winPairs: '12 - 15 - 18 - 25 - 28 - 58'
      },
      vipAfternoon: {
        cardName: 'จีน VIP (บ่าย) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '0 - 3',
        bestDigit: '0',
        top6: '30 - 06 - 07 - 63 - 37 - 76',
        winPairs: '03 - 06 - 07 - 36 - 37 - 67'
      }
    },
    Sat: {
      dayTh: 'วันเสาร์',
      regClosed: true,
      regMorning: {
        cardName: 'ตลาดหุ้นปกติ ปิดทำการ (เสาร์-อาทิตย์)',
        runDigits: '-',
        bestDigit: '-',
        top6: '-',
        winPairs: '-'
      },
      regAfternoon: {
        cardName: 'ตลาดหุ้นปกติ ปิดทำการ (เสาร์-อาทิตย์)',
        runDigits: '-',
        bestDigit: '-',
        top6: '-',
        winPairs: '-'
      },
      vipMorning: {
        cardName: 'จีน VIP (เช้า) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '01 - 02 - 06 - 12 - 61 - 62',
        winPairs: '01 - 02 - 06 - 12 - 16 - 26'
      },
      vipAfternoon: {
        cardName: 'การ์ดรวม VIP บ่าย 👑 สถิติไร้พ่าย 100%',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '10 - 03 - 70 - 13 - 71 - 37',
        winPairs: '01 - 03 - 07 - 13 - 17 - 37'
      }
    },
    Sun: {
      dayTh: 'วันอาทิตย์',
      regClosed: true,
      regMorning: {
        cardName: 'ตลาดหุ้นปกติ ปิดทำการ (เสาร์-อาทิตย์)',
        runDigits: '-',
        bestDigit: '-',
        top6: '-',
        winPairs: '-'
      },
      regAfternoon: {
        cardName: 'ตลาดหุ้นปกติ ปิดทำการ (เสาร์-อาทิตย์)',
        runDigits: '-',
        bestDigit: '-',
        top6: '-',
        winPairs: '-'
      },
      vipMorning: {
        cardName: 'จีน VIP (เช้า) 🥇 สถิติไร้พ่าย 100%',
        runDigits: '1 - 2',
        bestDigit: '1',
        top6: '12 - 17 - 91 - 72 - 92 - 79',
        winPairs: '12 - 17 - 19 - 27 - 29 - 79'
      },
      vipAfternoon: {
        cardName: 'นิเคอิ VIP (บ่าย) 👑 สถิติไร้พ่าย 100%',
        runDigits: '0 - 1',
        bestDigit: '0',
        top6: '10 - 03 - 09 - 31 - 19 - 39',
        winPairs: '01 - 03 - 09 - 13 - 19 - 39'
      }
    }
  };

  const CHASE_CARD_KEYS = {
    Mon: {
      regMorning: 'lotto_data_nikkei_morning',
      regAfternoon: 'lotto_data_china_afternoon',
      vipMorning: 'lotto_data_china_vip_morning',
      vipAfternoon: 'lotto_data_china_vip_afternoon'
    },
    Tue: {
      regMorning: 'lotto_data_china_morning',
      regAfternoon: 'lotto_data_china_afternoon',
      vipMorning: 'lotto_data_hangseng_vip_morning',
      vipAfternoon: 'lotto_data_nikkei_vip_afternoon'
    },
    Wed: {
      regMorning: 'lotto_data_china_morning',
      regAfternoon: 'lotto_data_nikkei_afternoon',
      vipMorning: 'lotto_data_china_vip_morning',
      vipAfternoon: 'lotto_data_china_vip_afternoon'
    },
    Thu: {
      regMorning: 'lotto_data_nikkei_morning',
      regAfternoon: 'lotto_data_china_afternoon',
      vipMorning: 'lotto_data_china_vip_morning',
      vipAfternoon: 'lotto_data_china_vip_afternoon'
    },
    Fri: {
      regMorning: 'lotto_data_nikkei_morning',
      regAfternoon: 'lotto_data_china_afternoon',
      vipMorning: 'lotto_data_china_vip_morning',
      vipAfternoon: 'lotto_data_china_vip_afternoon'
    },
    Sat: {
      vipMorning: 'lotto_data_china_vip_morning',
      vipAfternoon: null
    },
    Sun: {
      vipMorning: 'lotto_data_china_vip_morning',
      vipAfternoon: 'lotto_data_nikkei_vip_afternoon'
    }
  };

  function computeLiveCardStats(storageKey, dayCode) {
    if (!storageKey) return null;
    const draws = getStoredDraws(storageKey);
    if (!draws || !Array.isArray(draws) || draws.length === 0) return null;
    const filtered = draws.filter(d => dayCode === 'ALL' || d.dayOfWeek === dayCode);
    if (filtered.length === 0) return null;

    const digitCounts = {0:0,1:0,2:0,3:0,4:0,5:0,6:0,7:0,8:0,9:0};
    const pairCounts = {};

    filtered.forEach(d => {
      const allDigits = (d.top3 || '') + (d.bottom2 || '');
      allDigits.split('').forEach(ch => {
        const n = parseInt(ch, 10);
        if (!isNaN(n)) digitCounts[n] = (digitCounts[n] || 0) + 1;
      });
      if (d.top2 && /^[0-9]{2}$/.test(d.top2)) pairCounts[d.top2] = (pairCounts[d.top2] || 0) + 1;
      if (d.bottom2 && /^[0-9]{2}$/.test(d.bottom2)) pairCounts[d.bottom2] = (pairCounts[d.bottom2] || 0) + 1;
    });

    const sortedDigits = Object.entries(digitCounts).map(([dig, count]) => {
      const digit = parseInt(dig, 10);
      return { digit, count };
    }).sort((a,b) => b.count - a.count);

    const sortedPairs = Object.entries(pairCounts).map(([pair, count]) => ({ pair, count }))
      .sort((a,b) => b.count - a.count);

    const d0 = sortedDigits[0]?.digit;
    const d1 = sortedDigits[1]?.digit;
    if (d0 === undefined || d1 === undefined) return null;

    return {
      runDigits: d0 + ' - ' + d1,
      bestDigit: String(d0),
      top6: sortedPairs.slice(0, 6).map(p => p.pair).join(' - '),
      winPairs: sortedPairs.slice(0, 8).map(p => p.pair).join(' - ')
    };
  }

  function getResolvedSessionData(dayCode, sessKey) {
    const cfg = CHASE_SLIPS_DATA[dayCode] || CHASE_SLIPS_DATA['Fri'];
    const fallback = cfg[sessKey];
    if (!fallback) return fallback;

    const storageKey = CHASE_CARD_KEYS[dayCode] && CHASE_CARD_KEYS[dayCode][sessKey];
    if (storageKey) {
      const live = computeLiveCardStats(storageKey, dayCode);
      if (live && live.top6) {
        return {
          cardName: fallback.cardName,
          runDigits: live.runDigits,
          bestDigit: live.bestDigit,
          top6: live.top6,
          winPairs: live.winPairs
        };
      }
    }
    return fallback;
  }

  function getBangkokTodayDate() {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const bkk = new Date(utc + (3600000 * 7));
    const y = bkk.getFullYear();
    const m = String(bkk.getMonth() + 1).padStart(2, '0');
    const d = String(bkk.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function getBangkokDayCode() {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const bkk = new Date(utc + (3600000 * 7));
    const dayIndex = bkk.getDay(); // 0 Sun, 1 Mon, ... 6 Sat
    const map = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return map[dayIndex] || 'Wed';
  }

  function getDateForWeekday(targetDayCode) {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const bkk = new Date(utc + (3600000 * 7));

    const currentDayIndex = bkk.getDay(); // 0 Sun, 1 Mon ... 6 Sat
    // Days elapsed from Monday of current week (Mon=0, Tue=1, ..., Sun=6)
    const daysFromMonday = (currentDayIndex === 0) ? 6 : (currentDayIndex - 1);
    const monday = new Date(bkk);
    monday.setDate(bkk.getDate() - daysFromMonday);

    const dayOffsets = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
    const targetDate = new Date(monday);
    const offset = dayOffsets[targetDayCode] !== undefined ? dayOffsets[targetDayCode] : 0;
    targetDate.setDate(monday.getDate() + offset);

    const d = targetDate.getDate();
    const thaiMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const m = thaiMonths[targetDate.getMonth()] || 'ต.ค.';
    const yThai = (targetDate.getFullYear() + 543).toString().slice(-2);
    return d + ' ' + m + ' ' + yThai;
  }

  const SESSION_WIN4_DATA = {
    Mon: {
      regMorning: [0, 1, 4, 8],
      regAfternoon: [0, 2, 5, 7],
      vipMorning: [0, 1, 2, 8],
      vipAfternoon: [1, 3, 4, 6]
    },
    Tue: {
      regMorning: [2, 3, 5, 7],
      regAfternoon: [2, 5, 8, 9],
      vipMorning: [3, 4, 6, 7],
      vipAfternoon: [5, 6, 7, 9]
    },
    Wed: {
      regMorning: [0, 1, 3, 4],
      regAfternoon: [0, 1, 7, 8],
      vipMorning: [0, 1, 3, 6],
      vipAfternoon: [2, 3, 4, 7]
    },
    Thu: {
      regMorning: [0, 1, 4, 9],
      regAfternoon: [2, 5, 7, 9],
      vipMorning: [4, 5, 6, 8],
      vipAfternoon: [1, 2, 7, 8]
    },
    Fri: {
      regMorning: [1, 6, 8, 9],
      regAfternoon: [1, 2, 4, 9],
      vipMorning: [1, 2, 5, 8],
      vipAfternoon: [0, 3, 6, 7]
    },
    Sat: {
      regMorning: null,
      regAfternoon: null,
      vipMorning: [0, 1, 2, 6],
      vipAfternoon: [0, 1, 3, 7]
    },
    Sun: {
      regMorning: null,
      regAfternoon: null,
      vipMorning: [1, 2, 7, 9],
      vipAfternoon: [0, 1, 3, 9]
    }
  };
  if (typeof window !== "undefined") { window.SESSION_WIN4_DATA = SESSION_WIN4_DATA; }

  function computeSessionWin4(dayCode, sessKey, sessObj) {
    if (dayCode === 'Sat' || dayCode === 'Sun') {
      if (sessKey === 'regMorning' || sessKey === 'regAfternoon') return null;
    }

    let digits = null;
    const dayWin4 = SESSION_WIN4_DATA[dayCode] || SESSION_WIN4_DATA['Fri'];
    if (dayWin4 && dayWin4[sessKey] && Array.isArray(dayWin4[sessKey])) {
      digits = dayWin4[sessKey].slice();
    } else {
      const pool = [];
      if (sessObj && sessObj.runDigits && sessObj.runDigits !== '-') {
        const m = sessObj.runDigits.match(/d+/g);
        if (m) m.forEach(d => pool.push(parseInt(d, 10)));
      }
      if (sessObj && sessObj.top6 && sessObj.top6 !== '-') {
        const m2 = sessObj.top6.match(/d/g);
        if (m2) m2.forEach(d => pool.push(parseInt(d, 10)));
      }
      for (let i = 0; i <= 9; i++) pool.push(i);
      const seen = new Set();
      digits = [];
      for (const d of pool) {
        if (!seen.has(d)) {
          seen.add(d);
          digits.push(d);
          if (digits.length === 4) break;
        }
      }
    }

    digits.sort((a,b) => a - b);
    const pairs = [];
    const pairsFull = [];
    for (let i = 0; i < digits.length; i++) {
      for (let j = i + 1; j < digits.length; j++) {
        const p1 = String(digits[i]) + String(digits[j]);
        const p2 = String(digits[j]) + String(digits[i]);
        pairs.push(p1);
        pairsFull.push(p1, p2);
      }
    }
    const doubles = digits.map(d => String(d) + String(d));

    return {
      digits,
      digitsStr: digits.join(' - '),
      pairsStr: pairs.join(' - '),
      pairsFullStr: pairsFull.join(' - '),
      doublesStr: doubles.join(' - ')
    };
  }

  function buildChaseLineSlipText(dayCode, filter = 'ALL', customDateFormatted = null) {
    const cfg = CHASE_SLIPS_DATA[dayCode] || CHASE_SLIPS_DATA['Fri'];
    const dayName = cfg.dayTh;
    const dateFormatted = customDateFormatted || getDateForWeekday(dayCode);

    const regM = getResolvedSessionData(dayCode, 'regMorning');
    const regA = getResolvedSessionData(dayCode, 'regAfternoon');
    const vipM = getResolvedSessionData(dayCode, 'vipMorning');
    const vipA = getResolvedSessionData(dayCode, 'vipAfternoon');

    const win4RegM = computeSessionWin4(dayCode, 'regMorning', regM);
    const win4RegA = computeSessionWin4(dayCode, 'regAfternoon', regA);
    const win4VipM = computeSessionWin4(dayCode, 'vipMorning', vipM);
    const win4VipA = computeSessionWin4(dayCode, 'vipAfternoon', vipA);

    if (filter === 'WIN4') {
      let lines = [
        '================================',
        '🎲 สรุปวินเด่น 4 ตัว SystemLucky289',
        '🗓️ ประจำ: ' + dayName + 'ที่ ' + dateFormatted,
        '(สูตรคัดแยกเช้า-บ่าย หุ้นปกติ และ VIP อิสระไม่ปนกัน)',
        '================================'
      ];

      if (cfg.regClosed) {
        lines.push('');
        lines.push('🛑 [หมวดที่ 1] หุ้นปกติ (ตลาดหุ้นหลัก)');
        lines.push('• ตลาดหุ้นปกติ ปิดทำการวันเสาร์-อาทิตย์ (เปิดทำการจันทร์-ศุกร์)');
        lines.push('• มีเฉพาะตลาดหุ้น VIP ที่ออกรางวัลครบทุกวัน 7 วัน');
        lines.push('');
        lines.push('--------------------------------');
        lines.push('💎 [หมวดที่ 2] หุ้น VIP');
        lines.push('☀️ [1] ชุดวินเด่น 4 ตัว - หุ้น VIP รอบเช้า');
        lines.push('(นิเคอิ VIP 09:30 ➡️ จีน VIP 10:30 ➡️ ฮั่งเส็ง VIP 11:00)');
        lines.push('• คัดเด่น 4 ตัววิน : ' + win4VipM.digitsStr);
        lines.push('• วิน 2 ตัว (6 คู่ตรง) : ' + win4VipM.pairsStr);
        lines.push('• วินไป-กลับ (12 ชุด) : ' + win4VipM.pairsFullStr);
        lines.push('• วินเบิ้ลกันหลุด (4 คู่) : ' + win4VipM.doublesStr);
        lines.push('');
        lines.push('🌙 [2] ชุดวินเด่น 4 ตัว - หุ้น VIP รอบบ่าย');
        lines.push('(นิเคอิ VIP 13:00 ➡️ จีน VIP 14:00 ➡️ ฮั่งเส็ง VIP 15:30)');
        lines.push('• คัดเด่น 4 ตัววิน : ' + win4VipA.digitsStr);
        lines.push('• วิน 2 ตัว (6 คู่ตรง) : ' + win4VipA.pairsStr);
        lines.push('• วินไป-กลับ (12 ชุด) : ' + win4VipA.pairsFullStr);
        lines.push('• วินเบิ้ลกันหลุด (4 คู่) : ' + win4VipA.doublesStr);
      } else {
        lines.push('');
        lines.push('🎌 [หมวดที่ 1] หุ้นปกติ (ตลาดหุ้นหลัก)');
        lines.push('☀️ [1] ชุดวินเด่น 4 ตัว - หุ้นปกติ รอบเช้า');
        lines.push('(นิเคอิ 09:30 ➡️ จีน 10:30 ➡️ ฮั่งเส็ง 11:00)');
        lines.push('• คัดเด่น 4 ตัววิน : ' + win4RegM.digitsStr);
        lines.push('• วิน 2 ตัว (6 คู่ตรง) : ' + win4RegM.pairsStr);
        lines.push('• วินไป-กลับ (12 ชุด) : ' + win4RegM.pairsFullStr);
        lines.push('• วินเบิ้ลกันหลุด (4 คู่) : ' + win4RegM.doublesStr);
        lines.push('');
        lines.push('🌙 [2] ชุดวินเด่น 4 ตัว - หุ้นปกติ รอบบ่าย');
        lines.push('(นิเคอิ 13:00 ➡️ จีน 14:00 ➡️ ฮั่งเส็ง 15:30)');
        lines.push('• คัดเด่น 4 ตัววิน : ' + win4RegA.digitsStr);
        lines.push('• วิน 2 ตัว (6 คู่ตรง) : ' + win4RegA.pairsStr);
        lines.push('• วินไป-กลับ (12 ชุด) : ' + win4RegA.pairsFullStr);
        lines.push('• วินเบิ้ลกันหลุด (4 คู่) : ' + win4RegA.doublesStr);
        lines.push('');
        lines.push('--------------------------------');
        lines.push('💎 [หมวดที่ 2] หุ้น VIP');
        lines.push('☀️ [3] ชุดวินเด่น 4 ตัว - หุ้น VIP รอบเช้า');
        lines.push('(นิเคอิ VIP 09:30 ➡️ จีน VIP 10:30 ➡️ ฮั่งเส็ง VIP 11:00)');
        lines.push('• คัดเด่น 4 ตัววิน : ' + win4VipM.digitsStr);
        lines.push('• วิน 2 ตัว (6 คู่ตรง) : ' + win4VipM.pairsStr);
        lines.push('• วินไป-กลับ (12 ชุด) : ' + win4VipM.pairsFullStr);
        lines.push('• วินเบิ้ลกันหลุด (4 คู่) : ' + win4VipM.doublesStr);
        lines.push('');
        lines.push('🌙 [4] ชุดวินเด่น 4 ตัว - หุ้น VIP รอบบ่าย');
        lines.push('(นิเคอิ VIP 13:00 ➡️ จีน VIP 14:00 ➡️ ฮั่งเส็ง VIP 15:30)');
        lines.push('• คัดเด่น 4 ตัววิน : ' + win4VipA.digitsStr);
        lines.push('• วิน 2 ตัว (6 คู่ตรง) : ' + win4VipA.pairsStr);
        lines.push('• วินไป-กลับ (12 ชุด) : ' + win4VipA.pairsFullStr);
        lines.push('• วินเบิ้ลกันหลุด (4 คู่) : ' + win4VipA.doublesStr);
      }

      lines.push('');
      lines.push('================================');
      lines.push('💡 วิธีเล่น: เล่นวิน 2 ตัวไป-กลับ เข้าสเต็ปไหนให้หยุดทันที!');
      lines.push('🤖 คำนวณอัตโนมัติด้วยระบบ LOTTO289');
      return lines.join('\n');
    }

    let lines = [
      '================================',
      '🎯 โพยล่า 3 หวยหุ้น SystemLucky289',
      '🗓️ ประจำ: ' + dayName + 'ที่ ' + dateFormatted,
      '(สูตรล่าสเต็ป 1 ➡️ 2 ➡️ 3 เข้าแล้วหยุดทันที)',
      '================================'
    ];

    if (cfg.regClosed) {
      if (filter === 'REGULAR') {
        lines.push('');
        lines.push('🛑 ตลาดหุ้นปกติ (นิเคอิ / จีน / ฮั่งเส็ง) ปิดทำการวันเสาร์-อาทิตย์');
        lines.push('👉 แนะนำเลือกแท็บ "💎 หุ้น VIP" หรือ "🎲 วินเด่น 4 ตัว" มีออกรางวัลครบทุกวัน 7 วันครับ');
      } else if (filter === 'ALL') {
        lines.push('');
        lines.push('📌 ตลาดหุ้นปกติ: ปิดทำการวันเสาร์-อาทิตย์ (เปิดทำการจันทร์-ศุกร์)');
      }
    } else {
      if (filter === 'ALL' || filter === 'REG_MORNING' || filter === 'MORNING' || filter === 'REGULAR') {
        lines.push('');
        lines.push('☀️ [1] หุ้นปกติ รอบเช้า');
        lines.push('(นิเคอิ 09:30 ➡️ จีน 10:30 ➡️ ฮั่งเส็ง 11:00)');
        lines.push('• การ์ดต้นทาง : ' + regM.cardName);
        lines.push('• ฟันเด่นรูด : ' + regM.runDigits + ' (เน้น ' + regM.bestDigit + ')');
        lines.push('• เจาะ Top 6 : ' + regM.top6);
        lines.push('• วินสิบ-หน่วย : ' + regM.winPairs);
        if (win4RegM) {
          lines.push('• 🎲 เด่น 4 ตัววิน : ' + win4RegM.digitsStr + ' (วิน 6 คู่: ' + win4RegM.pairsStr + ' | กลับด้วย)');
        }
      }

      if (filter === 'ALL' || filter === 'REG_AFTERNOON' || filter === 'AFTERNOON' || filter === 'REGULAR') {
        lines.push('');
        lines.push('🌙 [2] หุ้นปกติ รอบบ่าย');
        lines.push('(นิเคอิ 13:00 ➡️ จีน 14:00 ➡️ ฮั่งเส็ง 15:30)');
        lines.push('• การ์ดต้นทาง : ' + regA.cardName);
        lines.push('• ฟันเด่นรูด : ' + regA.runDigits + ' (เน้น ' + regA.bestDigit + ')');
        lines.push('• เจาะ Top 6 : ' + regA.top6);
        lines.push('• วินสิบ-หน่วย : ' + regA.winPairs);
        if (win4RegA) {
          lines.push('• 🎲 เด่น 4 ตัววิน : ' + win4RegA.digitsStr + ' (วิน 6 คู่: ' + win4RegA.pairsStr + ' | กลับด้วย)');
        }
      }
    }

    if (filter === 'ALL' || filter === 'VIP_MORNING' || filter === 'MORNING' || filter === 'VIP') {
      lines.push('');
      lines.push('☀️ ' + (cfg.regClosed ? '[1]' : '[3]') + ' หุ้น VIP รอบเช้า' + (cfg.regClosed ? ' (เปิดทำการปกติ)' : ''));
      lines.push('(นิเคอิ VIP 09:30 ➡️ จีน VIP 10:30 ➡️ ฮั่งเส็ง VIP 11:00)');
      lines.push('• การ์ดต้นทาง : ' + vipM.cardName);
      lines.push('• ฟันเด่นรูด : ' + vipM.runDigits + ' (เน้น ' + vipM.bestDigit + ')');
      lines.push('• เจาะ Top 6 : ' + vipM.top6);
      lines.push('• วินสิบ-หน่วย : ' + vipM.winPairs);
      if (win4VipM) {
        lines.push('• 🎲 เด่น 4 ตัววิน : ' + win4VipM.digitsStr + ' (วิน 6 คู่: ' + win4VipM.pairsStr + ' | กลับด้วย)');
      }
    }

    if (filter === 'ALL' || filter === 'VIP_AFTERNOON' || filter === 'AFTERNOON' || filter === 'VIP') {
      lines.push('');
      lines.push('🌙 ' + (cfg.regClosed ? '[2]' : '[4]') + ' หุ้น VIP รอบบ่าย' + (cfg.regClosed ? ' (เปิดทำการปกติ)' : ''));
      lines.push('(นิเคอิ VIP 13:00 ➡️ จีน VIP 14:00 ➡️ ฮั่งเส็ง VIP 15:30)');
      lines.push('• การ์ดต้นทาง : ' + vipA.cardName);
      lines.push('• ฟันเด่นรูด : ' + vipA.runDigits + ' (เน้น ' + vipA.bestDigit + ')');
      lines.push('• เจาะ Top 6 : ' + vipA.top6);
      lines.push('• วินสิบ-หน่วย : ' + vipA.winPairs);
      if (win4VipA) {
        lines.push('• 🎲 เด่น 4 ตัววิน : ' + win4VipA.digitsStr + ' (วิน 6 คู่: ' + win4VipA.pairsStr + ' | กลับด้วย)');
      }
    }

    if (filter === 'ALL') {
      lines.push('');
      lines.push('--------------------------------');
      lines.push('🎲 [⭐ สรุปชุดวินเด่น 4 ตัว (แยกปกติ และ VIP)]');
      if (cfg.regClosed) {
        lines.push('📌 ตลาดหุ้นปกติ: ปิดทำการเสาร์-อาทิตย์');
        lines.push('💎 หุ้น VIP:');
        lines.push('  ☀️ เช้า : ' + win4VipM.digitsStr + ' (วิน 6 คู่: ' + win4VipM.pairsStr + ' | กลับด้วย)');
        lines.push('  🌙 บ่าย : ' + win4VipA.digitsStr + ' (วิน 6 คู่: ' + win4VipA.pairsStr + ' | กลับด้วย)');
      } else {
        lines.push('🎌 หุ้นปกติ:');
        lines.push('  ☀️ เช้า : ' + win4RegM.digitsStr + ' (วิน 6 คู่: ' + win4RegM.pairsStr + ' | กลับด้วย)');
        lines.push('  🌙 บ่าย : ' + win4RegA.digitsStr + ' (วิน 6 คู่: ' + win4RegA.pairsStr + ' | กลับด้วย)');
        lines.push('💎 หุ้น VIP:');
        lines.push('  ☀️ เช้า : ' + win4VipM.digitsStr + ' (วิน 6 คู่: ' + win4VipM.pairsStr + ' | กลับด้วย)');
        lines.push('  🌙 บ่าย : ' + win4VipA.digitsStr + ' (วิน 6 คู่: ' + win4VipA.pairsStr + ' | กลับด้วย)');
      }
    } else if (filter === 'MORNING') {
      lines.push('');
      lines.push('--------------------------------');
      lines.push('🎲 [⭐ สรุปชุดวินเด่น 4 ตัว รอบเช้า (แยกปกติ และ VIP)]');
      if (cfg.regClosed) {
        lines.push('💎 หุ้น VIP (เช้า) : ' + win4VipM.digitsStr + ' (วิน 6 คู่: ' + win4VipM.pairsStr + ' | กลับด้วย)');
      } else {
        lines.push('🎌 หุ้นปกติ (เช้า) : ' + win4RegM.digitsStr + ' (วิน 6 คู่: ' + win4RegM.pairsStr + ' | กลับด้วย)');
        lines.push('💎 หุ้น VIP (เช้า) : ' + win4VipM.digitsStr + ' (วิน 6 คู่: ' + win4VipM.pairsStr + ' | กลับด้วย)');
      }
    } else if (filter === 'AFTERNOON') {
      lines.push('');
      lines.push('--------------------------------');
      lines.push('🎲 [⭐ สรุปชุดวินเด่น 4 ตัว รอบบ่าย (แยกปกติ และ VIP)]');
      if (cfg.regClosed) {
        lines.push('💎 หุ้น VIP (บ่าย) : ' + win4VipA.digitsStr + ' (วิน 6 คู่: ' + win4VipA.pairsStr + ' | กลับด้วย)');
      } else {
        lines.push('🎌 หุ้นปกติ (บ่าย) : ' + win4RegA.digitsStr + ' (วิน 6 คู่: ' + win4RegA.pairsStr + ' | กลับด้วย)');
        lines.push('💎 หุ้น VIP (บ่าย) : ' + win4VipA.digitsStr + ' (วิน 6 คู่: ' + win4VipA.pairsStr + ' | กลับด้วย)');
      }
    } else if (filter === 'REGULAR' && !cfg.regClosed) {
      lines.push('');
      lines.push('--------------------------------');
      lines.push('🎲 [⭐ สรุปชุดวินเด่น 4 ตัว หุ้นปกติ]');
      lines.push('☀️ เช้า : ' + win4RegM.digitsStr + ' (วิน 6 คู่: ' + win4RegM.pairsStr + ' | กลับด้วย)');
      lines.push('🌙 บ่าย : ' + win4RegA.digitsStr + ' (วิน 6 คู่: ' + win4RegA.pairsStr + ' | กลับด้วย)');
    } else if (filter === 'VIP') {
      lines.push('');
      lines.push('--------------------------------');
      lines.push('🎲 [⭐ สรุปชุดวินเด่น 4 ตัว หุ้น VIP]');
      lines.push('☀️ เช้า : ' + win4VipM.digitsStr + ' (วิน 6 คู่: ' + win4VipM.pairsStr + ' | กลับด้วย)');
      lines.push('🌙 บ่าย : ' + win4VipA.digitsStr + ' (วิน 6 คู่: ' + win4VipA.pairsStr + ' | กลับด้วย)');
    }

    lines.push('');
    lines.push('================================');
    lines.push('💡 กฎเหล็ก: เข้าเป้าสเต็ปไหนให้หยุดทันที!');
    lines.push('🤖 คำนวณอัตโนมัติด้วยระบบ LOTTO289');

    return lines.join('\n');
  }

  function showToast(message, isError = false) {
    let toast = document.getElementById('lucky-toast-notification');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'lucky-toast-notification';
      toast.style.position = 'fixed';
      toast.style.bottom = '24px';
      toast.style.right = '24px';
      toast.style.zIndex = '99999';
      toast.style.padding = '12px 20px';
      toast.style.borderRadius = '12px';
      toast.style.fontSize = '14px';
      toast.style.fontWeight = '700';
      toast.style.boxShadow = '0 10px 25px rgba(0,0,0,0.5)';
      toast.style.transition = 'all 0.3s ease';
      toast.style.display = 'flex';
      toast.style.alignItems = 'center';
      toast.style.gap = '8px';
      document.body.appendChild(toast);
    }
    toast.style.background = isError ? 'linear-gradient(135deg, #ef4444, #b91c1c)' : 'linear-gradient(135deg, #06c755, #05a043)';
    toast.style.color = '#ffffff';
    toast.style.border = isError ? '1px solid #f87171' : '1px solid #34d399';
    toast.innerHTML = (isError ? '⚠️ ' : '✅ ') + message;
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';

    clearTimeout(toast.__timer);
    toast.__timer = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
    }, 3500);
  }

  async function getLineConfig() {
    let config = { channelAccessToken: '', targetId: 'U3a7529a26c7c9a1a06d4cd374349a33c', enabled: true };
    try {
      const stored = localStorage.getItem('lotto_line_bot_config');
      if (stored) config = { ...config, ...JSON.parse(stored) };
    } catch(e) {}
    try {
      const res = await fetch('/api/line/config');
      if (res.ok) {
        const data = await res.json();
        if (data && data.config) config = { ...config, ...data.config };
      }
    } catch(e) {}
    return config;
  }

  async function saveLineConfig(config) {
    try {
      localStorage.setItem('lotto_line_bot_config', JSON.stringify(config));
    } catch(e) {}
    try {
      await fetch('/api/line/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
    } catch(e) {}
  }

  function isNumericResult(draw) {
    if (!draw) return false;
    const top3 = String(draw.top3 || '').trim();
    const bottom2 = String(draw.bottom2 || '').trim();
    return /^[0-9]{2,3}$/.test(top3) && /^[0-9]{2}$/.test(bottom2);
  }

  function getLotteryInfo(activeType, activeSess) {
    const type = (activeType || 'NIKKEI').toUpperCase();
    const sess = (activeSess || '').toUpperCase();

    let title = 'นิเคอิ-ปก (เช้า)';
    let marketShort = 'นิเคอิ ปก-เช้า';
    let fullName = 'หุ้นนิเคอิ (ปกติ)';

    if (type === 'NIKKEI') {
      if (sess.includes('CHINA')) {
        if (sess.includes('AFTERNOON')) {
          title = 'จีน-ปก (บ่าย)'; marketShort = 'จีน ปก-บ่าย'; fullName = 'หุ้นจีน (ปกติ)';
        } else {
          title = 'จีน-ปก (เช้า)'; marketShort = 'จีน ปก-เช้า'; fullName = 'หุ้นจีน (ปกติ)';
        }
      } else if (sess.includes('HANGSENG')) {
        if (sess.includes('AFTERNOON')) {
          title = 'ฮั่งเส็ง-ปก (บ่าย)'; marketShort = 'ฮั่งเส็ง ปก-บ่าย'; fullName = 'หุ้นฮั่งเส็ง (ปกติ)';
        } else {
          title = 'ฮั่งเส็ง-ปก (เช้า)'; marketShort = 'ฮั่งเส็ง ปก-เช้า'; fullName = 'หุ้นฮั่งเส็ง (ปกติ)';
        }
      } else {
        if (sess.includes('AFTERNOON')) {
          title = 'นิเคอิ-ปก (บ่าย)'; marketShort = 'นิเคอิ ปก-บ่าย'; fullName = 'หุ้นนิเคอิ (ปกติ)';
        } else if (sess.includes('BOTH')) {
          title = 'นิเคอิ-ปก (เช้า-บ่าย)'; marketShort = 'นิเคอิ ปก'; fullName = 'หุ้นนิเคอิ (ปกติ)';
        } else {
          title = 'นิเคอิ-ปก (เช้า)'; marketShort = 'นิเคอิ ปก-เช้า'; fullName = 'หุ้นนิเคอิ (ปกติ)';
        }
      }
    } else if (type === 'STOCKS_VIP' || type === 'STOCK_VIP') {
      if (sess.includes('CHINA')) {
        if (sess.includes('AFTERNOON')) {
          title = 'จีน-VIP (บ่าย)'; marketShort = 'จีน VIP-บ่าย'; fullName = 'หุ้นจีน VIP';
        } else {
          title = 'จีน-VIP (เช้า)'; marketShort = 'จีน VIP-เช้า'; fullName = 'หุ้นจีน VIP';
        }
      } else if (sess.includes('HANGSENG')) {
        if (sess.includes('AFTERNOON')) {
          title = 'ฮั่งเส็ง-VIP (บ่าย)'; marketShort = 'ฮั่งเส็ง VIP-บ่าย'; fullName = 'หุ้นฮั่งเส็ง VIP';
        } else {
          title = 'ฮั่งเส็ง-VIP (เช้า)'; marketShort = 'ฮั่งเส็ง VIP-เช้า'; fullName = 'หุ้นฮั่งเส็ง VIP';
        }
      } else {
        if (sess.includes('AFTERNOON')) {
          title = 'นิเคอิ-VIP (บ่าย)'; marketShort = 'นิเคอิ VIP-บ่าย'; fullName = 'หุ้นนิเคอิ VIP';
        } else if (sess.includes('BOTH')) {
          title = 'นิเคอิ-VIP (เช้า-บ่าย)'; marketShort = 'นิเคอิ VIP'; fullName = 'หุ้นนิเคอิ VIP';
        } else {
          title = 'นิเคอิ-VIP (เช้า)'; marketShort = 'นิเคอิ VIP-เช้า'; fullName = 'หุ้นนิเคอิ VIP';
        }
      }
    } else if (type === 'HANOI') {
      if (sess === 'HANOI_SPECIAL') {
        title = 'ฮานอยพิเศษ (17:30)'; marketShort = 'ฮานอย พิเศษ'; fullName = 'หวยฮานอยพิเศษ';
      } else if (sess === 'HANOI_VIP') {
        title = 'ฮานอย VIP (19:30)'; marketShort = 'ฮานอย VIP'; fullName = 'หวยฮานอย VIP';
      } else {
        title = 'ฮานอยปกติ (18:30)'; marketShort = 'ฮานอย ปกติ'; fullName = 'หวยฮานอย (ปกติ)';
      }
    } else if (type === 'LAOS') {
      title = 'ลาวพัฒนา (20:30)'; marketShort = 'ลาวพัฒนา'; fullName = 'หวยลาวพัฒนา';
    }
    return { title, marketShort, fullName };
  }

  /* ==========================================================================
     CHASE SLIP MODAL FOR LINE (คัดลอกโพยล่า 3 หวย วางในแชท LINE)
     ========================================================================== */

  window.openChaseSlipModal = function() {
    let selectedDateStr = getBangkokTodayDate(); // e.g. "2026-10-18"
    let currentDay = getBangkokDayCode();
    if (!CHASE_SLIPS_DATA[currentDay]) currentDay = 'Sun';
    let currentFilter = 'ALL';

    function formatThaiDate(dateStr) {
      if (!dateStr) return '';
      const parts = dateStr.split('-');
      if (parts.length !== 3) return dateStr;
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const d = parseInt(parts[2], 10);
      const thMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
      const yTh = y + 543;
      return d + ' ' + thMonths[m] + ' ' + yTh;
    }

    if (!chaseSlipModalOverlay) {
      chaseSlipModalOverlay = document.createElement('div');
      chaseSlipModalOverlay.id = 'chase-slip-modal-overlay';
      chaseSlipModalOverlay.style.cssText = 'position: fixed; inset: 0; z-index: 99999; background: rgba(0,0,0,0.85); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; padding: 16px; font-family: system-ui, -apple-system, sans-serif;';
      document.body.appendChild(chaseSlipModalOverlay);
    }

    function renderModalContent() {
      const formattedThaiDate = formatThaiDate(selectedDateStr);
      const slipText = buildChaseLineSlipText(currentDay, currentFilter, formattedThaiDate);
      const dayNames = { Mon: 'จันทร์', Tue: 'อังคาร', Wed: 'พุธ', Thu: 'พฤหัสฯ', Fri: 'ศุกร์', Sat: 'เสาร์', Sun: 'อาทิตย์' };

      const regM = getResolvedSessionData(currentDay, 'regMorning');
      const regA = getResolvedSessionData(currentDay, 'regAfternoon');
      const vipM = getResolvedSessionData(currentDay, 'vipMorning');
      const vipA = getResolvedSessionData(currentDay, 'vipAfternoon');
      const win4RegM = computeSessionWin4(currentDay, 'regMorning', regM);
      const win4RegA = computeSessionWin4(currentDay, 'regAfternoon', regA);
      const win4VipM = computeSessionWin4(currentDay, 'vipMorning', vipM);
      const win4VipA = computeSessionWin4(currentDay, 'vipAfternoon', vipA);
      const dayCfg = CHASE_SLIPS_DATA[currentDay] || CHASE_SLIPS_DATA['Fri'];

      chaseSlipModalOverlay.innerHTML = `
        <div style="background: #111827; border: 1.5px solid #10b981; border-radius: 20px; width: 100%; max-width: 620px; max-height: 90vh; display: flex; flex-direction: column; box-shadow: 0 25px 60px rgba(0,0,0,0.9), 0 0 35px rgba(16, 185, 129, 0.25); overflow: hidden; color: #f3f4f6;">
          
          <!-- Header -->
          <div style="padding: 16px 20px; background: linear-gradient(135deg, rgba(6, 199, 85, 0.2), rgba(16, 185, 129, 0.05)); border-bottom: 1px solid rgba(16, 185, 129, 0.3); display: flex; justify-content: space-between; align-items: center;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div style="width: 36px; height: 36px; border-radius: 10px; background: #06c755; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(6, 199, 85, 0.4);">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="#ffffff">
                  <path d="M12 2C6.48 2 2 5.82 2 10.5c0 2.94 1.77 5.53 4.45 6.99-.2.72-.77 2.65-.89 3.06-.15.52.19.51.4.38.16-.1 2.22-1.51 3.12-2.13.94.26 1.92.4 2.92.4 5.52 0 10-3.82 10-8.5S17.52 2 12 2z"/>
                </svg>
              </div>
              <div>
                <h3 style="margin: 0; font-size: 16px; font-weight: 800; color: #34d399; display: flex; align-items: center; gap: 6px;">
                  📋 สรุปโพยล่า 3 หวย (พร้อมส่งเข้า LINE)
                </h3>
                <span style="font-size: 11px; color: #9ca3af;">คัดลอกข้อความนำไปวางในแชท LINE ได้ทันที ฟอร์แมตสวยงามอ่านง่าย</span>
              </div>
            </div>
            <button id="chase-modal-close" style="background: none; border: none; color: #9ca3af; font-size: 22px; cursor: pointer; padding: 4px; line-height: 1;" title="ปิดหน้าต่าง">✕</button>
          </div>

          <!-- Controls: Calendar Date Picker + Quick Day Selector + Filter Tabs -->
          <div style="padding: 12px 20px; background: rgba(0,0,0,0.3); border-bottom: 1px solid rgba(255,255,255,0.06); display: flex; flex-direction: column; gap: 10px;">
            
            <!-- Calendar Picker Section (แบบปฏิทินเลือกสะดวก) -->
            <div style="background: rgba(0,0,0,0.4); border: 1px solid rgba(16, 185, 129, 0.25); border-radius: 12px; padding: 8px 12px; display: flex; flex-direction: column; gap: 8px;">
              <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 4px;">
                <span style="font-size: 12px; font-weight: 800; color: #34d399; display: flex; align-items: center; gap: 6px;">
                  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color: #10b981;">
                    <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/>
                    <line x1="16" x2="16" y1="2" y2="6"/>
                    <line x1="8" x2="8" y1="2" y2="6"/>
                    <line x1="3" x2="21" y1="10" y2="10"/>
                  </svg>
                  เลือกวันที่จากปฏิทิน:
                </span>
                <span style="font-size: 11px; font-weight: 800; color: #fde047; background: rgba(234, 179, 8, 0.15); border: 1px solid rgba(234, 179, 8, 0.35); padding: 2px 8px; border-radius: 6px;">
                  📍 วัน${dayNames[currentDay]}ที่ ${formattedThaiDate}
                </span>
              </div>

              <!-- Date Picker Input with Native Picker Button -->
              <div style="position: relative; display: flex; align-items: center; width: 100%;">
                <input type="date" id="chase-slip-date-picker" value="${selectedDateStr}" style="width: 100%; box-sizing: border-box; background: rgba(17, 24, 39, 0.95); border: 1.5px solid #10b981; border-radius: 10px; padding: 8px 115px 8px 12px; color: #6ee7b7; font-weight: 800; font-size: 13px; outline: none; cursor: pointer; box-shadow: 0 0 12px rgba(16, 185, 129, 0.12) inset;" />
                <button type="button" id="chase-slip-calendar-btn" style="position: absolute; right: 5px; background: linear-gradient(135deg, #10b981, #059669); border: 1px solid rgba(255,255,255,0.4); color: #000000; padding: 5px 10px; border-radius: 7px; cursor: pointer; display: flex; align-items: center; gap: 4px; font-weight: 800; font-size: 11px; box-shadow: 0 2px 6px rgba(16, 185, 129, 0.35);" title="คลิกเปิดปฏิทิน">
                  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/>
                    <line x1="16" x2="16" y1="2" y2="6"/>
                    <line x1="8" x2="8" y1="2" y2="6"/>
                    <line x1="3" x2="21" y1="10" y2="10"/>
                  </svg>
                  <span>เปิดปฏิทิน 📅</span>
                </button>
              </div>
            </div>

            <!-- Quick Day Shortcuts (Mon - Sun) -->
            <div style="display: flex; align-items: center; gap: 4px; flex-wrap: wrap;">
              <span style="font-size: 11px; font-weight: 700; color: #9ca3af; margin-right: 2px;">ลัดเลือกวัน:</span>
              ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `
                <button type="button" class="day-tab-btn ${currentDay === d ? 'active' : ''}" data-day="${d}" style="padding: 3px 8px; border-radius: 7px; font-size: 11px; font-weight: 700; cursor: pointer; border: 1px solid ${currentDay === d ? '#10b981' : 'rgba(255,255,255,0.1)'}; background: ${currentDay === d ? '#10b981' : 'rgba(255,255,255,0.05)'}; color: ${currentDay === d ? '#000000' : '#d1d5db'}; transition: all 0.2s;">
                  ${dayNames[d]}
                </button>
              `).join('')}
            </div>

            <!-- Filter Tabs -->
            <div style="display: flex; gap: 4px; overflow-x: auto; padding-bottom: 2px;">
              ${[
                { id: 'ALL', label: '🌟 ทั้งหมด (4 รอบ)' },
                { id: 'WIN4', label: '🎲 วินเด่น 4 ตัว (เช้า-บ่าย)' },
                { id: 'MORNING', label: '☀️ รอบเช้า (ปกติ+VIP)' },
                { id: 'AFTERNOON', label: '🌙 รอบบ่าย (ปกติ+VIP)' },
                { id: 'REGULAR', label: '🎌 หุ้นปกติ' },
                { id: 'VIP', label: '💎 หุ้น VIP' }
              ].map(f => `
                <button type="button" class="filter-tab-btn ${currentFilter === f.id ? 'active' : ''}" data-filter="${f.id}" style="padding: 5px 10px; border-radius: 8px; font-size: 11px; font-weight: 700; cursor: pointer; white-space: nowrap; border: 1px solid ${currentFilter === f.id ? '#06c755' : 'rgba(255,255,255,0.1)'}; background: ${currentFilter === f.id ? 'rgba(6, 199, 85, 0.2)' : 'rgba(0,0,0,0.4)'}; color: ${currentFilter === f.id ? '#34d399' : '#9ca3af'};">
                  ${f.label}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Visual Quick Win4 Banner -->
          <div style="margin: 10px 20px 0 20px; background: linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(59, 130, 246, 0.12)); border: 1px solid rgba(16, 185, 129, 0.35); border-radius: 12px; padding: 8px 12px; display: flex; flex-direction: column; gap: 6px;">
            <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 4px;">
              <span style="font-size: 11px; font-weight: 800; color: #34d399; display: flex; align-items: center; gap: 4px;">
                🎲 ชุดวินเด่น 4 ตัว (ประจำวัน${dayNames[currentDay]}ที่ ${formattedThaiDate}):
              </span>
              <span style="font-size: 10px; color: #9ca3af; font-weight: 600;">(คัดจากตัวรูดเด่น-รอง สเต็ป 1 ➡️ 2 ➡️ 3)</span>
            </div>
            ${dayCfg.regClosed ? `
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <span style="font-size: 11px; font-weight: 800; color: #c084fc;">💎 หุ้น VIP:</span>
                <span style="font-size: 11px; background: rgba(0,0,0,0.5); padding: 2px 8px; border-radius: 6px; border: 1px solid rgba(192, 132, 252, 0.4); color: #e9d5ff; font-weight: 800;">
                  ☀️ เช้า: ${win4VipM ? win4VipM.digitsStr : '-'}
                </span>
                <span style="font-size: 11px; background: rgba(0,0,0,0.5); padding: 2px 8px; border-radius: 6px; border: 1px solid rgba(192, 132, 252, 0.4); color: #e9d5ff; font-weight: 800;">
                  🌙 บ่าย: ${win4VipA ? win4VipA.digitsStr : '-'}
                </span>
                <span style="font-size: 10px; color: #f59e0b; font-weight: 700;">(🛑 ตลาดหุ้นปกติปิด เสาร์-อาทิตย์)</span>
              </div>
            ` : `
              <div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
                <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                  <span style="font-size: 11px; font-weight: 800; color: #34d399;">🎌 หุ้นปกติ:</span>
                  <span style="font-size: 11px; background: rgba(0,0,0,0.5); padding: 2px 8px; border-radius: 6px; border: 1px solid rgba(52, 211, 153, 0.4); color: #6ee7b7; font-weight: 800;">
                    ☀️ เช้า: ${win4RegM ? win4RegM.digitsStr : '-'}
                  </span>
                  <span style="font-size: 11px; background: rgba(0,0,0,0.5); padding: 2px 8px; border-radius: 6px; border: 1px solid rgba(52, 211, 153, 0.4); color: #6ee7b7; font-weight: 800;">
                    🌙 บ่าย: ${win4RegA ? win4RegA.digitsStr : '-'}
                  </span>
                </div>
                <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                  <span style="font-size: 11px; font-weight: 800; color: #c084fc;">💎 หุ้น VIP:</span>
                  <span style="font-size: 11px; background: rgba(0,0,0,0.5); padding: 2px 8px; border-radius: 6px; border: 1px solid rgba(192, 132, 252, 0.4); color: #e9d5ff; font-weight: 800;">
                    ☀️ เช้า: ${win4VipM ? win4VipM.digitsStr : '-'}
                  </span>
                  <span style="font-size: 11px; background: rgba(0,0,0,0.5); padding: 2px 8px; border-radius: 6px; border: 1px solid rgba(192, 132, 252, 0.4); color: #e9d5ff; font-weight: 800;">
                    🌙 บ่าย: ${win4VipA ? win4VipA.digitsStr : '-'}
                  </span>
                </div>
              </div>
            `}
          </div>

          <!-- Body Textarea Preview -->
          <div style="padding: 12px 20px; flex: 1; overflow-y: auto;">
            <div style="position: relative;">
              <textarea id="chase-slip-textarea" readonly style="width: 100%; box-sizing: border-box; height: 260px; background: rgba(0,0,0,0.6); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 12px; padding: 14px; color: #a7f3d0; font-family: monospace, system-ui; font-size: 12px; line-height: 1.5; resize: none; outline: none; box-shadow: inset 0 2px 8px rgba(0,0,0,0.6); user-select: all;">${slipText}</textarea>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 6px;">
              <span style="font-size: 11px; color: #6ee7b7;">💡 เคล็ดลับ: สามารถกดเลือกข้อความด้านบนเพื่อปรับแต่งก่อนก๊อปปี้ได้</span>
              <span style="font-size: 10px; color: #9ca3af;">รองรับแอป LINE ทั้งบนมือถือและ PC</span>
            </div>
          </div>

          <!-- Action Footer -->
          <div style="padding: 14px 20px; background: rgba(0,0,0,0.4); border-top: 1px solid rgba(255,255,255,0.08); display: flex; gap: 10px; justify-content: flex-end; align-items: center;">
            <button id="btn-copy-slip-action" type="button" style="flex: 2; background: linear-gradient(135deg, #06c755, #05a043); border: 1px solid #34d399; color: #ffffff; font-weight: 800; font-size: 13px; padding: 12px 18px; border-radius: 12px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 15px rgba(6, 199, 85, 0.4); transition: all 0.2s;">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/>
                <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
              </svg>
              <span>📋 คัดลอกโพยไปวางใน LINE</span>
            </button>

            <button id="btn-direct-line-send" type="button" style="flex: 1; background: rgba(6, 199, 85, 0.15); border: 1px solid #06c755; color: #34d399; font-weight: 700; font-size: 12px; padding: 12px 14px; border-radius: 12px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; transition: all 0.2s;">
              <span>📲 ส่งเข้า LINE ทันที</span>
            </button>
          </div>
        </div>
      `;

      // Event Listeners
      chaseSlipModalOverlay.querySelector('#chase-modal-close').onclick = () => {
        chaseSlipModalOverlay.style.display = 'none';
      };

      // 1. Date Picker Event Listener
      const dateInput = chaseSlipModalOverlay.querySelector('#chase-slip-date-picker');
      if (dateInput) {
        dateInput.onchange = (e) => {
          if (e.target.value) {
            selectedDateStr = e.target.value;
            const parts = selectedDateStr.split('-');
            if (parts.length === 3) {
              const dt = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
              const dayCodeMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
              currentDay = dayCodeMap[dt.getDay()] || 'Sun';
            }
            renderModalContent();
          }
        };
      }

      // 2. Calendar Button Trigger
      const calBtn = chaseSlipModalOverlay.querySelector('#chase-slip-calendar-btn');
      if (calBtn && dateInput) {
        calBtn.onclick = () => {
          try {
            if (typeof dateInput.showPicker === 'function') {
              dateInput.showPicker();
            } else {
              dateInput.focus();
            }
          } catch(err) {
            dateInput.focus();
          }
        };
      }

      // 3. Quick Day Buttons
      chaseSlipModalOverlay.querySelectorAll('.day-tab-btn').forEach(btn => {
        btn.onclick = () => {
          currentDay = btn.getAttribute('data-day');
          const dayOffsets = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
          const now = new Date();
          const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
          const bkk = new Date(utc + (3600000 * 7));
          const currentDayIndex = bkk.getDay();
          const daysFromMonday = (currentDayIndex === 0) ? 6 : (currentDayIndex - 1);
          const monday = new Date(bkk);
          monday.setDate(bkk.getDate() - daysFromMonday);
          const target = new Date(monday);
          const offset = dayOffsets[currentDay] !== undefined ? dayOffsets[currentDay] : 0;
          target.setDate(monday.getDate() + offset);

          const y = target.getFullYear();
          const m = String(target.getMonth() + 1).padStart(2, '0');
          const d = String(target.getDate()).padStart(2, '0');
          selectedDateStr = y + '-' + m + '-' + d;
          renderModalContent();
        };
      });

      // 4. Filter Tab Buttons
      chaseSlipModalOverlay.querySelectorAll('.filter-tab-btn').forEach(btn => {
        btn.onclick = () => {
          currentFilter = btn.getAttribute('data-filter');
          renderModalContent();
        };
      });

      // 5. Copy Button
      const copyBtn = chaseSlipModalOverlay.querySelector('#btn-copy-slip-action');
      copyBtn.onclick = async () => {
        const textarea = chaseSlipModalOverlay.querySelector('#chase-slip-textarea');
        const textToCopy = textarea.value;

        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(textToCopy);
          } else {
            textarea.select();
            document.execCommand('copy');
          }
          copyBtn.style.background = '#10b981';
          copyBtn.innerHTML = '<span>✅ คัดลอกเรียบร้อยแล้ว!</span>';
          showToast('คัดลอกโพยล่า 3 หวยเรียบร้อยแล้ว! นำไปวางในแชท LINE ได้ทันที 🎉');
          setTimeout(() => {
            copyBtn.style.background = 'linear-gradient(135deg, #06c755, #05a043)';
            copyBtn.innerHTML = `
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/>
                <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
              </svg>
              <span>📋 คัดลอกโพยไปวางใน LINE</span>
            `;
          }, 2000);
        } catch(err) {
          showToast('ไม่สามารถคัดลอกได้อัตโนมัติ กรุณากดเลือกข้อความและกด Ctrl+C', true);
        }
      };

      // 6. Direct Send Button
      const directSendBtn = chaseSlipModalOverlay.querySelector('#btn-direct-line-send');
      directSendBtn.onclick = async () => {
        const textarea = chaseSlipModalOverlay.querySelector('#chase-slip-textarea');
        const textToSend = textarea.value;

        directSendBtn.innerText = '⏳ กำลังส่ง...';
        directSendBtn.disabled = true;

        try {
          const cfg = await getLineConfig();
          const target = cfg.targetId || 'U3a7529a26c7c9a1a06d4cd374349a33c';

          const res = await fetch('/api/line/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: textToSend,
              to: target
            })
          });

          const data = await res.json();
          if (data.success) {
            directSendBtn.innerText = '✅ ส่งสำเร็จ!';
            showToast('ส่งสรุปโพยล่า 3 หวยเข้า LINE เรียบร้อยแล้ว! 🚀');
          } else {
            directSendBtn.innerText = '❌ ส่งไม่สำเร็จ';
            showToast('เกิดข้อผิดพลาด: ' + (data.error || 'กรุณาลองใหม่อีกครั้ง'), true);
          }
        } catch(err) {
          directSendBtn.innerText = '❌ ผิดพลาด';
          showToast('เชื่อมต่อ API ไม่สำเร็จ: ' + err.message, true);
        } finally {
          setTimeout(() => {
            directSendBtn.innerText = '📲 ส่งเข้า LINE ทันที';
            directSendBtn.disabled = false;
          }, 2500);
        }
      };
    }

    renderModalContent();
    chaseSlipModalOverlay.style.display = 'flex';
  };;

  /* ==========================================================================
     LINE SETTINGS MODAL & BUTTON INJECTORS
     ========================================================================== */

  window.openLineSettingsModal = async function() {
    const config = await getLineConfig();

    if (!lineModalContainer) {
      lineModalContainer = document.createElement('div');
      lineModalContainer.id = 'line-settings-modal-overlay';
      lineModalContainer.style.cssText = 'position: fixed; inset: 0; z-index: 99999; background: rgba(0,0,0,0.85); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; font-family: system-ui, -apple-system, sans-serif;';

      lineModalContainer.innerHTML = `
        <div style="background: #18181b; border: 1px solid rgba(6, 199, 85, 0.4); border-radius: 16px; width: 100%; max-width: 520px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.8), 0 0 25px rgba(6, 199, 85, 0.2); overflow: hidden; color: #f4f4f5;">
          <!-- Header -->
          <div style="padding: 16px 20px; background: rgba(6, 199, 85, 0.1); border-bottom: 1px solid rgba(6, 199, 85, 0.2); display: flex; justify-content: space-between; align-items: center;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 20px;">💬</span>
              <h3 style="margin: 0; font-size: 16px; font-weight: 800; color: #34d399;">
                ตั้งค่าระบบแจ้งเตือนผลเข้ากลุ่ม LINE
              </h3>
            </div>
            <button id="line-modal-close-btn" style="background: none; border: none; color: #a1a1aa; font-size: 20px; cursor: pointer; padding: 4px;">✕</button>
          </div>

          <!-- Body Fields -->
          <div style="padding: 18px 20px; display: flex; flex-direction: column; gap: 14px;">
            <div>
              <label style="display: block; font-size: 12px; font-weight: 700; color: #d4d4d8; margin-bottom: 6px;">
                🔑 LINE Channel Access Token (Long-lived)
              </label>
              <input type="password" id="line-token-input" placeholder="วาง Channel Access Token จาก LINE Developers..." style="width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.4); border: 1px solid rgba(6, 199, 85, 0.3); border-radius: 8px; padding: 10px 12px; color: #fff; font-size: 13px; font-family: monospace; outline: none;" />
              <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px;">
                <span style="font-size: 10px; color: #71717a;">รับได้จาก Messaging API > Channel access token</span>
                <button type="button" id="line-token-toggle" style="background: none; border: none; color: #06c755; font-size: 11px; cursor: pointer; text-decoration: underline;">แสดง Token</button>
              </div>
            </div>

            <div>
              <label style="display: block; font-size: 12px; font-weight: 700; color: #d4d4d8; margin-bottom: 6px;">
                🎯 Target ID (Group ID หรือ User ID)
              </label>
              <input type="text" id="line-target-input" placeholder="รหัสกลุ่ม (C...) หรือ User ID (U...)" style="width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.4); border: 1px solid rgba(6, 199, 85, 0.3); border-radius: 8px; padding: 10px 12px; color: #06c755; font-weight: 700; font-size: 13px; font-family: monospace; outline: none;" />
              <div style="display: flex; gap: 8px; margin-top: 5px;">
                <button type="button" id="line-use-personal-btn" style="background: rgba(6, 199, 85, 0.1); border: 1px solid rgba(6, 199, 85, 0.3); color: #86efac; border-radius: 6px; padding: 4px 8px; font-size: 10px; cursor: pointer;">
                  👤 ใช้รหัสส่วนตัว (U3a752...)
                </button>
              </div>
            </div>

            <label style="display: flex; align-items: center; gap: 10px; background: rgba(0,0,0,0.3); padding: 10px 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.08); cursor: pointer;">
              <input type="checkbox" id="line-enabled-input" style="width: 16px; height: 16px; accent-color: #06c755; cursor: pointer;" />
              <span style="font-size: 12px; font-weight: 600; color: #e4e4e7;">
                🔔 ส่งแจ้งเตือนผลอัตโนมัติเมื่อกด Auto-Sync แล้วพบงวดใหม่ (เฉพาะงวดที่มีผลออกจริง)
              </span>
            </label>

            <div style="background: rgba(6, 199, 85, 0.05); border: 1px solid rgba(6, 199, 85, 0.2); border-radius: 10px; padding: 12px; font-size: 11px; line-height: 1.6; color: #d1fae5;">
              <div style="font-weight: 800; color: #34d399; margin-bottom: 4px;">
                💡 วิธีดูรหัสกลุ่ม LINE (Group ID ขึ้นต้นด้วย C...):
              </div>
              <div>1. ดึง LINE Bot เข้ากลุ่มที่ต้องการรับการแจ้งเตือน</div>
              <div>2. ใน LINE Developers ตั้งค่า <b>Webhook URL</b> เป็น:</div>
              <div style="background: rgba(0,0,0,0.5); padding: 5px 8px; border-radius: 6px; font-family: monospace; color: #a7f3d0; margin: 4px 0; word-break: break-all; user-select: all;">
                https://lotto289.paounda2021.workers.dev/api/line/webhook
              </div>
              <div>3. เปิดสวิตช์ <b>Use Webhook</b> เป็น <b>On</b></div>
              <div>4. พิมพ์ข้อความในกลุ่ม บอทจะตอบกลับเป็นรหัสกลุ่ม <b>C...</b> ให้อัตโนมัติทันที</div>
            </div>

            <div style="display: flex; gap: 10px; margin-top: 6px;">
              <button type="button" id="line-test-send-btn" style="flex: 1; background: rgba(6, 199, 85, 0.15); border: 1px solid #06c755; color: #34d399; font-weight: 800; padding: 10px 14px; border-radius: 10px; font-size: 12px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; transition: all 0.2s;">
                🧪 ทดสอบส่งเข้า LINE
              </button>
              <button type="button" id="line-save-btn" style="flex: 1; background: #06c755; border: 1px solid #05a043; color: #ffffff; font-weight: 800; padding: 10px 14px; border-radius: 10px; font-size: 12px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; box-shadow: 0 4px 12px rgba(6, 199, 85, 0.3); transition: all 0.2s;">
                💾 บันทึกการตั้งค่า
              </button>
            </div>
          </div>
        </div>
      `;

      document.body.appendChild(lineModalContainer);

      lineModalContainer.querySelector('#line-modal-close-btn').onclick = () => {
        lineModalContainer.style.display = 'none';
      };
      lineModalContainer.onclick = (e) => {
        if (e.target === lineModalContainer) lineModalContainer.style.display = 'none';
      };

      const tokenInput = lineModalContainer.querySelector('#line-token-input');
      lineModalContainer.querySelector('#line-token-toggle').onclick = () => {
        tokenInput.type = tokenInput.type === 'password' ? 'text' : 'password';
      };
      lineModalContainer.querySelector('#line-use-personal-btn').onclick = () => {
        lineModalContainer.querySelector('#line-target-input').value = 'U3a7529a26c7c9a1a06d4cd374349a33c';
      };

      lineModalContainer.querySelector('#line-test-send-btn').onclick = async () => {
        const testBtn = lineModalContainer.querySelector('#line-test-send-btn');
        const tokenVal = tokenInput.value.trim();
        const targetVal = lineModalContainer.querySelector('#line-target-input').value.trim();

        if (!tokenVal) {
          alert('กรุณากรอก LINE Channel Access Token ก่อนกดทดสอบ');
          return;
        }
        if (!targetVal) {
          alert('กรุณากรอก Target ID (Group ID หรือ User ID) ก่อนกดทดสอบ');
          return;
        }

        testBtn.innerText = '⏳ กำลังทดสอบส่ง...';
        testBtn.disabled = true;

        try {
          await saveLineConfig({
            channelAccessToken: tokenVal,
            targetId: targetVal,
            enabled: lineModalContainer.querySelector('#line-enabled-input').checked
          });

          const testMsg = '🔔 ทดสอบการแจ้งเตือนผล SystemLucky289\n\nเชื่อมต่อระบบแจ้งเตือนผลหวยเข้ากลุ่ม LINE สำเร็จเรียบร้อยแล้วครับ! 🎉🎉🎉🎉';
          const res = await fetch('/api/line/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: testMsg, targetId: targetVal })
          });
          const json = await res.json();
          if (json.success) {
            showToast('ส่งข้อความทดสอบเข้า LINE สำเร็จเรียบร้อย! 🎉');
            alert('✅ ส่งข้อความทดสอบเข้า LINE เรียบร้อยแล้ว! กรุณาตรวจสอบในกลุ่ม LINE หรือแชทของคุณ');
          } else {
            throw new Error(json.error || 'Failed to send message');
          }
        } catch(err) {
          showToast('เกิดข้อผิดพลาด: ' + err.message, true);
          alert('❌ การทดสอบล้มเหลว: ' + err.message + '\n\nกรุณาตรวจสอบว่าบอทถูกเชิญเข้ากลุ่มแล้ว หรือ Token ถูกต้อง');
        } finally {
          testBtn.innerText = '🧪 ทดสอบส่งเข้า LINE';
          testBtn.disabled = false;
        }
      };

      lineModalContainer.querySelector('#line-save-btn').onclick = async () => {
        const tokenVal = tokenInput.value.trim();
        const targetVal = lineModalContainer.querySelector('#line-target-input').value.trim();
        const enabledVal = lineModalContainer.querySelector('#line-enabled-input').checked;

        await saveLineConfig({
          channelAccessToken: tokenVal,
          targetId: targetVal,
          enabled: enabledVal
        });

        showToast('บันทึกการตั้งค่า LINE เรียบร้อยแล้ว!');
        lineModalContainer.style.display = 'none';
      };
    }

    lineModalContainer.querySelector('#line-token-input').value = config.channelAccessToken || '';
    lineModalContainer.querySelector('#line-target-input').value = config.targetId || 'U3a7529a26c7c9a1a06d4cd374349a33c';
    lineModalContainer.querySelector('#line-enabled-input').checked = config.enabled !== false;

    lineModalContainer.style.display = 'flex';
  };

  function injectLineNavbarButton() {
    const allButtons = Array.from(document.querySelectorAll('button'));
    const syncBtn = allButtons.find(b => b.innerText && (b.innerText.includes('Auto-Sync') || b.innerText.includes('ดึงผลรางวัลด่วน')));
    if (!syncBtn || !syncBtn.parentElement) return;

    // 1. Settings button (hidden per user request: "ซ่อนเฉพาะปุ่มแจ้งไลน์ ส่งไลน์")
    const existingSettings = document.getElementById('btn-line-settings-ui');
    if (existingSettings && existingSettings.parentElement) existingSettings.remove();
    const existingSettingsJsx = document.getElementById('btn-line-settings-jsx');
    if (existingSettingsJsx && existingSettingsJsx.parentElement) existingSettingsJsx.remove();

    // 2. Chase slip button on navbar (ปุ่มโพยล่า ให้ยังคงอยู่)
    if (!document.getElementById('btn-chase-slip-nav-ui')) {
      const slipNavBtn = document.createElement('button');
      slipNavBtn.id = 'btn-chase-slip-nav-ui';
      slipNavBtn.title = 'คลิกเพื่อเปิดสรุปโพยล่า 3 หวย และคัดลอก';
      slipNavBtn.className = 'btn-line-slip-nav';
      slipNavBtn.style.cssText = 'background: linear-gradient(135deg, #10b981, #059669) !important; color: #ffffff !important; border: 1px solid #34d399 !important; font-weight: 800 !important; font-size: 12px !important; padding: 6px 14px !important; border-radius: 8px !important; display: inline-flex !important; align-items: center !important; gap: 6px !important; cursor: pointer !important; box-shadow: 0 2px 10px rgba(16, 185, 129, 0.4) !important; margin-left: 6px !important; text-shadow: 0 1px 2px rgba(0,0,0,0.2) !important; transition: all 0.2s ease !important;';
      slipNavBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width: 15px; height: 15px; color: #ffffff; flex-shrink: 0;">
          <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/>
          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
        </svg>
        <span style="color: #ffffff !important; font-weight: 800 !important; font-size: 12px !important;">📋 โพยล่า 3 หวยหุ้นปกติ&VIP</span>
      `;
      slipNavBtn.onclick = function(e) {
        e.preventDefault();
        e.stopPropagation();
        window.openChaseSlipModal();
      };
      syncBtn.parentElement.insertBefore(slipNavBtn, syncBtn.nextSibling);
    }
  }

  function injectLineSendButton() {
    const existing = document.getElementById('btn-line-send-result-ui');
    if (existing && existing.parentElement) existing.remove();
  }

  function runAllInjectors() {
    injectDownloadButton();
    injectLineNavbarButton();
    injectLineSendButton();
  }

  setInterval(runAllInjectors, 400);
  if (typeof document !== 'undefined') {
    if (document.body) {
      const observer = new MutationObserver(runAllInjectors);
      observer.observe(document.body, { childList: true, subtree: true });
    } else {
      document.addEventListener('DOMContentLoaded', function() {
        const observer = new MutationObserver(runAllInjectors);
        observer.observe(document.body, { childList: true, subtree: true });
      });
    }
  }

// =========================================================================
  // Upgraded Hanoi Purple Export Modal (รองรับเลือกช่วงวันที่ ย้อนหลังรายเดือนจนปัจจุบัน)
  // =========================================================================
  let purpleModalContainer = null;
  let purpleActivePreset = 'CURRENT_MONTH_TO_NOW'; // 'CURRENT_MONTH_TO_NOW', 7, 15, 30, 60, 90, 'ALL', 'MONTH_YYYY_MM', 'CUSTOM'
  let purpleSelectedMonth = '';
  let purpleStartDate = '';
  let purpleEndDate = '';
  let purpleDayFilter = 'ALL';

  const THAI_MONTHS_FULL = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const THAI_MONTHS_SHORT = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];

  function getHanoiDatasets() {
    const kv = window.__KV_DRAWS__ || {};
    let spc = kv.lotto_data_hanoi_special || [];
    let reg = kv.lotto_data_hanoi || [];
    let vip = kv.lotto_data_hanoi_vip || [];
    try {
      if ((!spc || spc.length === 0) && localStorage.getItem('lotto_data_hanoi_special')) {
        spc = JSON.parse(localStorage.getItem('lotto_data_hanoi_special'));
      }
      if ((!reg || reg.length === 0) && localStorage.getItem('lotto_data_hanoi')) {
        reg = JSON.parse(localStorage.getItem('lotto_data_hanoi'));
      }
      if ((!vip || vip.length === 0) && localStorage.getItem('lotto_data_hanoi_vip')) {
        vip = JSON.parse(localStorage.getItem('lotto_data_hanoi_vip'));
      }
    } catch(e) {}
    return { spc, reg, vip };
  }

  function getSortedPurpleDates() {
    const { spc } = getHanoiDatasets();
    return [...new Set(spc.map(s => s.date).filter(Boolean))].sort().reverse();
  }

  function getAvailablePurpleMonths() {
    const allDates = getSortedPurpleDates();
    const monthGroups = {};
    allDates.forEach(dt => {
      const ym = dt.slice(0, 7);
      if (!monthGroups[ym]) monthGroups[ym] = [];
      monthGroups[ym].push(dt);
    });

    return Object.keys(monthGroups).sort().reverse().map(ym => {
      const parts = ym.split('-');
      const y = Number(parts[0]);
      const m = Number(parts[1]) - 1;
      const datesInMonth = monthGroups[ym];
      const isCurrentMonth = (allDates.length > 0 && ym === allDates[0].slice(0, 7));
      const thaiYear = y + 543;
      const labelShort = THAI_MONTHS_SHORT[m] + ' ' + (thaiYear % 100);
      const labelFull = THAI_MONTHS_FULL[m] + ' ' + thaiYear;
      return {
        ym,
        count: datesInMonth.length,
        startDate: datesInMonth[datesInMonth.length - 1],
        endDate: isCurrentMonth ? allDates[0] : datesInMonth[0],
        isCurrentMonth,
        labelShort,
        labelFull
      };
    });
  }

  function updatePurpleModalUI() {
    if (!purpleModalContainer) return;

    const allDates = getSortedPurpleDates();
    if (allDates.length === 0) return;

    const latestDate = allDates[0];
    const oldestDate = allDates[allDates.length - 1];
    const months = getAvailablePurpleMonths();

    // 1. Calculate Start & End Date based on active preset
    if (purpleActivePreset === 'CURRENT_MONTH_TO_NOW') {
      const curYm = latestDate.slice(0, 7);
      const curMonthDates = allDates.filter(d => d.startsWith(curYm));
      purpleStartDate = curMonthDates[curMonthDates.length - 1] || curYm + '-01';
      purpleEndDate = latestDate;
      purpleSelectedMonth = curYm;
    } else if (purpleActivePreset === 'ALL') {
      purpleStartDate = oldestDate;
      purpleEndDate = latestDate;
      purpleSelectedMonth = '';
    } else if (typeof purpleActivePreset === 'string' && purpleActivePreset.startsWith('MONTH_')) {
      const ym = purpleActivePreset.replace('MONTH_', '');
      const mObj = months.find(m => m.ym === ym);
      if (mObj) {
        purpleStartDate = mObj.startDate;
        purpleEndDate = mObj.endDate;
        purpleSelectedMonth = ym;
      }
    } else if (!isNaN(Number(purpleActivePreset))) {
      const count = Number(purpleActivePreset) || 30;
      const targetIdx = Math.min(count - 1, allDates.length - 1);
      purpleStartDate = allDates[targetIdx] || oldestDate;
      purpleEndDate = latestDate;
      purpleSelectedMonth = '';
    }

    // Fallbacks
    if (!purpleStartDate) purpleStartDate = oldestDate;
    if (!purpleEndDate) purpleEndDate = latestDate;

    // 2. Sync Input Fields
    const startInput = purpleModalContainer.querySelector('#purple-range-start');
    const endInput = purpleModalContainer.querySelector('#purple-range-end');
    if (startInput) startInput.value = purpleStartDate;
    if (endInput) endInput.value = purpleEndDate;

    // 3. Preset Buttons Styling
    purpleModalContainer.querySelectorAll('.purple-preset-btn').forEach(btn => {
      const p = btn.getAttribute('data-preset');
      const isSel = (String(p) === String(purpleActivePreset));
      btn.style.background = isSel
        ? 'linear-gradient(135deg, #c084fc 0%, #9333ea 100%)'
        : 'rgba(255,255,255,0.06)';
      btn.style.color = isSel ? '#ffffff' : '#d8b4fe';
      btn.style.borderColor = isSel ? '#f3e8ff' : 'rgba(168, 85, 247, 0.25)';
      btn.style.boxShadow = isSel ? '0 0 14px rgba(192, 132, 252, 0.65)' : 'none';
      btn.style.fontWeight = isSel ? '900' : 'normal';
    });

    // 4. Month Buttons Styling
    purpleModalContainer.querySelectorAll('.purple-month-btn').forEach(btn => {
      const ym = btn.getAttribute('data-ym');
      const isSel = (purpleActivePreset === ('MONTH_' + ym) || (purpleActivePreset === 'CURRENT_MONTH_TO_NOW' && btn.getAttribute('data-is-cur') === 'true'));
      btn.style.background = isSel
        ? 'linear-gradient(135deg, #ec4899 0%, #a855f7 100%)'
        : 'rgba(0,0,0,0.45)';
      btn.style.color = isSel ? '#ffffff' : '#f0abfc';
      btn.style.borderColor = isSel ? '#fdf2f8' : 'rgba(236, 72, 153, 0.35)';
      btn.style.boxShadow = isSel ? '0 0 14px rgba(236, 72, 153, 0.7)' : 'none';
      btn.style.fontWeight = isSel ? '900' : 'bold';
    });

    // 5. Month Select Dropdown Sync
    const monthSelect = purpleModalContainer.querySelector('#purple-month-select');
    if (monthSelect) {
      if (purpleSelectedMonth) {
        monthSelect.value = purpleSelectedMonth;
      } else {
        monthSelect.value = '';
      }
    }

    // 6. Day of Week Filter Buttons Styling
    purpleModalContainer.querySelectorAll('.purple-day-btn').forEach(btn => {
      const d = btn.getAttribute('data-day');
      const isSel = (d === purpleDayFilter);
      btn.style.background = isSel
        ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
        : 'rgba(0,0,0,0.4)';
      btn.style.color = isSel ? '#000000' : '#e2e8f0';
      btn.style.borderColor = isSel ? '#fef3c7' : 'rgba(255,255,255,0.15)';
      btn.style.boxShadow = isSel ? '0 0 10px rgba(245, 158, 11, 0.5)' : 'none';
      btn.style.fontWeight = isSel ? '900' : 'normal';
    });

    // 7. Live Info Summary Box Calculation
    const { spc } = getHanoiDatasets();
    const spcMap = {}; spc.forEach(s => spcMap[s.date] = s);

    const matchingDates = allDates.filter(dt => {
      if (purpleStartDate && dt < purpleStartDate) return false;
      if (purpleEndDate && dt > purpleEndDate) return false;
      if (purpleDayFilter && purpleDayFilter !== 'ALL') {
        const sDraw = spcMap[dt];
        if (sDraw && sDraw.dayOfWeek !== purpleDayFilter) return false;
      }
      return true;
    });

    const infoEl = purpleModalContainer.querySelector('#purple-modal-info');
    if (infoEl) {
      if (matchingDates.length === 0) {
        infoEl.innerHTML = '<span style="color:#f87171;font-weight:bold;">⚠️ ไม่พบข้อมูลงวดในช่วงวันที่เลือก กรุณาเลือกช่วงวันใหม่</span>';
      } else {
        const dStart = matchingDates[matchingDates.length - 1];
        const dEnd = matchingDates[0];
        const isUpToNow = (dEnd === latestDate);
        infoEl.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;width:100%;flex-wrap:wrap;gap:8px;">
            <div>
              <span style="color:#d8b4fe;font-size:11px;">📅 ช่วงที่เลือก:</span>
              <strong style="color:#fef08a;font-size:12px;margin-left:4px;">${dStart} ถึง ${dEnd}</strong>
              ${isUpToNow ? '<span style="background:rgba(34,197,94,0.25);border:1px solid #4ade80;color:#86efac;font-size:10px;padding:1px 6px;border-radius:6px;margin-left:6px;font-weight:bold;">✓ จนถึงปัจจุบัน</span>' : ''}
            </div>
            <div>
              <span style="color:#d8b4fe;font-size:11px;">พบทั้งหมด:</span>
              <strong style="color:#4ade80;font-size:14px;margin-left:4px;">${matchingDates.length} งวด</strong>
            </div>
          </div>
        `;
      }
    }
  }

  function generatePurpleExportData() {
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

  function downloadPurpleExcel() {
    const { tableRows, summaryRows, dStart, dEnd, totalDays } = generatePurpleExportData();
    if (!tableRows || tableRows.length === 0) {
      alert('ไม่พบข้อมูลงวดสำหรับดาวน์โหลดในช่วงวันที่เลือก');
      return;
    }

    if (window.XLSX) {
      const wb = window.XLSX.utils.book_new();
      const wsSum = window.XLSX.utils.json_to_sheet(summaryRows);
      const wsTab = window.XLSX.utils.json_to_sheet(tableRows);

      wsTab['!cols'] = [
        { wch: 8 }, { wch: 13 }, { wch: 11 }, { wch: 18 }, { wch: 16 },
        { wch: 10 }, { wch: 10 }, { wch: 14 }, { wch: 18 }, { wch: 18 },
        { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 26 },
        { wch: 26 }, { wch: 24 }, { wch: 24 }, { wch: 24 }
      ];

      window.XLSX.utils.book_append_sheet(wb, wsSum, 'สรุปสถิติความแม่นยำ');
      window.XLSX.utils.book_append_sheet(wb, wsTab, 'ตารางสถิติย้อนหลัง');

      const filename = 'รายงานสถิติการ์ดม่วง_3ฮานอย_' + dStart + '_ถึง_' + dEnd + '.xlsx';
      window.XLSX.writeFile(wb, filename);
    } else {
      downloadPurpleCSV();
    }
  }

  function downloadPurpleCSV() {
    const { tableRows, dStart, dEnd } = generatePurpleExportData();
    if (!tableRows || tableRows.length === 0) {
      alert('ไม่พบข้อมูลงวดสำหรับดาวน์โหลด');
      return;
    }
    const headers = Object.keys(tableRows[0]);
    const csvContent = '\uFEFF' + [
      headers.join(','),
      ...tableRows.map(row => headers.map(h => '"' + String(row[h] || '').replace(/"/g, '""') + '"').join(','))
    ].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'รายงานสถิติการ์ดม่วง_3ฮานอย_' + dStart + '_ถึง_' + dEnd + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  window.openHanoiPurpleExportModal = async function() {
    // Check if datasets need to be fetched
    const kv = window.__KV_DRAWS__ || {};
    if (!kv.lotto_data_hanoi_special || kv.lotto_data_hanoi_special.length === 0) {
      try {
        const res = await fetch('/api/draws');
        const data = await res.json();
        if (data && data.datasets) {
          window.__KV_DRAWS__ = data.datasets;
        }
      } catch(e) {}
    }

    const months = getAvailablePurpleMonths();
    const allDates = getSortedPurpleDates();
    const latestDate = allDates[0] || '';
    const curYm = latestDate ? latestDate.slice(0, 7) : '';

    const DAYS_PURPLE = [
      { code: 'ALL', label: 'ทุกวัน' },
      { code: 'Mon', label: 'จันทร์' },
      { code: 'Tue', label: 'อังคาร' },
      { code: 'Wed', label: 'พุธ' },
      { code: 'Thu', label: 'พฤหัส' },
      { code: 'Fri', label: 'ศุกร์' },
      { code: 'Sat', label: 'เสาร์' },
      { code: 'Sun', label: 'อาทิตย์' }
    ];

    const dayBtnsHtml = DAYS_PURPLE.map(d => 
      '<button class="purple-day-btn" data-day="' + d.code + '" style="padding:5px 8px;border-radius:8px;border:1px solid rgba(255,255,255,0.15);background:rgba(0,0,0,0.4);color:#e2e8f0;font-size:11px;cursor:pointer;transition:all 0.15s;">' + d.label + '</button>'
    ).join('');

    // Generate Month Buttons (e.g. พ.ย. 69, ต.ค. 69, ก.ย. 69, ส.ค. 69, etc.)
    const monthBtnsHtml = months.slice(0, 6).map(m => {
      const isCur = m.isCurrentMonth;
      return '<button class="purple-month-btn" data-ym="' + m.ym + '" data-is-cur="' + isCur + '" style="padding:6px 10px;border-radius:9px;border:1px solid rgba(236,72,153,0.35);font-size:11px;font-weight:bold;cursor:pointer;transition:all 0.15s;display:flex;align-items:center;justify-content:center;gap:4px;">' +
        '<span>' + (isCur ? '📌 ' : '🗓️ ') + m.labelShort + '</span>' +
        '<span style="font-size:9px;opacity:0.8;">(' + m.count + 'งวด)</span>' +
      '</button>';
    }).join('');

    // Month Select Dropdown Options
    const monthSelectOptions = months.map(m => {
      return '<option value="' + m.ym + '">' + m.labelFull + (m.isCurrentMonth ? ' (ปัจจุบัน - ถึงวันนี้)' : ' (เต็มเดือน)') + ' • ' + m.count + ' งวด</option>';
    }).join('');

    if (!purpleModalContainer) {
      purpleModalContainer = document.createElement('div');
      purpleModalContainer.id = 'hanoi-purple-export-modal';
      purpleModalContainer.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(8px);z-index:999999;display:flex;align-items:center;justify-content:center;padding:16px;font-family:Prompt,Inter,sans-serif;';
    }

    purpleModalContainer.innerHTML = `
      <div style="background:linear-gradient(145deg,#1f0a2e 0%,#12041d 50%,#090110 100%);border:2px solid rgba(192,132,252,0.6);border-radius:24px;max-width:580px;width:100%;max-height:92vh;overflow-y:auto;padding:22px;box-shadow:0 20px 50px rgba(0,0,0,0.9), 0 0 40px rgba(168,85,247,0.35);color:#fff;position:relative;">
        
        <!-- Header -->
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(192,132,252,0.3);padding-bottom:12px;margin-bottom:16px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="width:42px;height:42px;border-radius:12px;background:linear-gradient(135deg,#c084fc,#9333ea);color:#fff;display:flex;align-items:center;justify-content:center;font-size:22px;box-shadow:0 0 15px rgba(192,132,252,0.5);">
              📊
            </div>
            <div>
              <h3 style="font-size:16px;font-weight:900;margin:0;color:#f3e8ff;letter-spacing:0.3px;">ดาวน์โหลดสถิติการ์ดม่วง (3 ฮานอย)</h3>
              <span style="font-size:11px;color:#d8b4fe;">สูตรนอยพิเศษ 5 ตัวงวดเมื่อวาน • เลือกช่วงเวลาย้อนหลังรายเดือนจนปัจจุบัน</span>
            </div>
          </div>
          <button id="purple-modal-close" style="width:32px;height:32px;border-radius:10px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.08);color:#d8b4fe;font-size:16px;font-weight:bold;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.15s;">✕</button>
        </div>

        <!-- Section 1: ย้อนหลังจนถึงปัจจุบัน (Historical up to Present) -->
        <div style="margin-bottom:14px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <label style="font-size:12px;font-weight:900;color:#f5d0fe;display:flex;align-items:center;gap:6px;">
              <span>⚡</span>
              <span>เลือกช่วงย้อนหลังจนถึงปัจจุบัน:</span>
            </label>
            <span style="font-size:10px;color:#a855f7;font-weight:bold;">(นับจากงวดล่าสุดย้อนหลัง)</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:7px;">
            <button class="purple-preset-btn" data-preset="CURRENT_MONTH_TO_NOW" style="padding:8px 6px;border-radius:10px;border:1px solid rgba(168,85,247,0.25);font-size:11px;font-weight:bold;cursor:pointer;">📌 เดือนนี้ ➔ ปัจจุบัน</button>
            <button class="purple-preset-btn" data-preset="15" style="padding:8px 6px;border-radius:10px;border:1px solid rgba(168,85,247,0.25);font-size:11px;font-weight:bold;cursor:pointer;">🚀 15 วัน ➔ ปัจจุบัน</button>
            <button class="purple-preset-btn" data-preset="30" style="padding:8px 6px;border-radius:10px;border:1px solid rgba(168,85,247,0.25);font-size:11px;font-weight:bold;cursor:pointer;">🚀 30 วัน (1 ด.) ➔ ปัจจุบัน</button>
            <button class="purple-preset-btn" data-preset="60" style="padding:8px 6px;border-radius:10px;border:1px solid rgba(168,85,247,0.25);font-size:11px;font-weight:bold;cursor:pointer;">🚀 60 วัน (2 ด.) ➔ ปัจจุบัน</button>
            <button class="purple-preset-btn" data-preset="90" style="padding:8px 6px;border-radius:10px;border:1px solid rgba(168,85,247,0.25);font-size:11px;font-weight:bold;cursor:pointer;">🚀 90 วัน (3 ด.) ➔ ปัจจุบัน</button>
            <button class="purple-preset-btn" data-preset="ALL" style="padding:8px 6px;border-radius:10px;border:1px solid rgba(168,85,247,0.25);font-size:11px;font-weight:bold;cursor:pointer;">🌐 ทั้งหมด ➔ ปัจจุบัน</button>
          </div>
        </div>

        <!-- Section 2: เลือกรายเดือนย้อนหลัง (Monthly Selection) -->
        <div style="background:rgba(236,72,153,0.08);border:1px solid rgba(236,72,153,0.3);border-radius:14px;padding:12px;margin-bottom:14px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <label style="font-size:12px;font-weight:900;color:#fbcfe8;display:flex;align-items:center;gap:6px;">
              <span>🗓️</span>
              <span>เลือกสถิติรายเดือนย้อนหลัง:</span>
            </label>
            <span style="font-size:10px;color:#f472b6;">(คลิกเลือกเดือนเพื่อโหลดเต็มเดือน)</span>
          </div>

          <!-- Month Quick Buttons -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(110px, 1fr));gap:6px;margin-bottom:8px;">
            ${monthBtnsHtml}
          </div>

          <!-- Month Select Dropdown for All Months -->
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:11px;color:#fbcfe8;white-space:nowrap;">หรือเลือกเดือน:</span>
            <select id="purple-month-select" style="flex:1;padding:6px 10px;border-radius:8px;border:1px solid rgba(236,72,153,0.4);background:#1a0524;color:#fdf2f8;font-size:12px;font-family:inherit;outline:none;cursor:pointer;">
              <option value="">-- เลือกเดือนย้อนหลังในระบบ --</option>
              ${monthSelectOptions}
            </select>
          </div>
        </div>

        <!-- Section 3: Custom Date Range -->
        <div style="background:rgba(0,0,0,0.4);border:1px solid rgba(192,132,252,0.25);border-radius:14px;padding:12px;margin-bottom:14px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <label style="font-size:12px;font-weight:900;color:#f5d0fe;display:flex;align-items:center;gap:6px;">
              <span>📅</span>
              <span>ระบุช่วงวันที่เอง (กำหนดเอง):</span>
            </label>
            <div style="display:flex;gap:6px;">
              <button id="purple-shortcut-today" type="button" style="padding:2px 8px;border-radius:6px;border:1px solid rgba(74,222,128,0.5);background:rgba(34,197,94,0.15);color:#86efac;font-size:10px;font-weight:bold;cursor:pointer;">🎯 ตั้งถึงงวดปัจจุบัน</button>
              <button id="purple-shortcut-oldest" type="button" style="padding:2px 8px;border-radius:6px;border:1px solid rgba(192,132,252,0.4);background:rgba(168,85,247,0.15);color:#d8b4fe;font-size:10px;cursor:pointer;">⏮️ วันแรกสุด</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div>
              <span style="display:block;font-size:10px;color:#c084fc;margin-bottom:4px;">วันที่เริ่มต้น:</span>
              <input type="date" id="purple-range-start" style="width:100%;padding:7px 10px;border-radius:8px;border:1px solid rgba(192,132,252,0.4);background:#0d0214;color:#fff;font-size:12px;font-family:inherit;outline:none;box-sizing:border-box;" />
            </div>
            <div>
              <span style="display:block;font-size:10px;color:#c084fc;margin-bottom:4px;">วันที่สิ้นสุด:</span>
              <input type="date" id="purple-range-end" style="width:100%;padding:7px 10px;border-radius:8px;border:1px solid rgba(192,132,252,0.4);background:#0d0214;color:#fff;font-size:12px;font-family:inherit;outline:none;box-sizing:border-box;" />
            </div>
          </div>
        </div>

        <!-- Section 4: Day of Week Filter -->
        <div style="margin-bottom:14px;">
          <label style="display:block;font-size:12px;font-weight:bold;color:#f5d0fe;margin-bottom:6px;">📆 กรองเฉพาะวันในสัปดาห์ (ถ้าต้องการ):</label>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${dayBtnsHtml}
          </div>
        </div>

        <!-- Section 5: Live Info Summary Box -->
        <div id="purple-modal-info" style="background:rgba(88,28,135,0.35);border:1px solid rgba(192,132,252,0.4);border-radius:12px;padding:10px 14px;font-size:12px;color:#e9d5ff;margin-bottom:16px;min-height:38px;display:flex;align-items:center;">
          กำลังโหลดข้อมูลสรุป...
        </div>

        <!-- Section 6: Action Buttons -->
        <div style="display:flex;gap:10px;">
          <button id="purple-btn-download-excel" style="flex:1;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,0.3);background:linear-gradient(135deg,#a855f7 0%,#7e22ce 100%);color:#fff;font-weight:900;font-size:13px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:0 4px 18px rgba(168,85,247,0.45);transition:all 0.15s;">
            <span style="font-size:16px;">📊</span>
            <span>ดาวน์โหลด Excel (.xlsx)</span>
          </button>
          <button id="purple-btn-download-csv" style="padding:12px 18px;border-radius:12px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.08);color:#d8b4fe;font-weight:bold;font-size:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;transition:all 0.15s;">
            <span style="font-size:14px;">📄</span>
            <span>CSV</span>
          </button>
        </div>

      </div>
    `;

    if (!document.getElementById('hanoi-purple-export-modal')) {
      document.body.appendChild(purpleModalContainer);
    }

    // Bind Event Listeners
    purpleModalContainer.querySelector('#purple-modal-close').onclick = function() {
      purpleModalContainer.style.display = 'none';
    };

    purpleModalContainer.onclick = function(e) {
      if (e.target === purpleModalContainer) {
        purpleModalContainer.style.display = 'none';
      }
    };

    // Presets Click
    purpleModalContainer.querySelectorAll('.purple-preset-btn').forEach(btn => {
      btn.onclick = function() {
        const p = this.getAttribute('data-preset');
        purpleActivePreset = p;
        updatePurpleModalUI();
      };
    });

    // Month Buttons Click
    purpleModalContainer.querySelectorAll('.purple-month-btn').forEach(btn => {
      btn.onclick = function() {
        const ym = this.getAttribute('data-ym');
        purpleActivePreset = 'MONTH_' + ym;
        updatePurpleModalUI();
      };
    });

    // Month Select Dropdown Change
    const monthSelectEl = purpleModalContainer.querySelector('#purple-month-select');
    if (monthSelectEl) {
      monthSelectEl.onchange = function() {
        if (this.value) {
          purpleActivePreset = 'MONTH_' + this.value;
          updatePurpleModalUI();
        }
      };
    }

    // Day filter click
    purpleModalContainer.querySelectorAll('.purple-day-btn').forEach(btn => {
      btn.onclick = function() {
        purpleDayFilter = this.getAttribute('data-day');
        updatePurpleModalUI();
      };
    });

    // Date Shortcuts
    const btnToday = purpleModalContainer.querySelector('#purple-shortcut-today');
    if (btnToday) {
      btnToday.onclick = function() {
        const dates = getSortedPurpleDates();
        if (dates.length > 0) {
          purpleEndDate = dates[0];
          purpleActivePreset = 'CUSTOM';
          updatePurpleModalUI();
        }
      };
    }

    const btnOldest = purpleModalContainer.querySelector('#purple-shortcut-oldest');
    if (btnOldest) {
      btnOldest.onclick = function() {
        const dates = getSortedPurpleDates();
        if (dates.length > 0) {
          purpleStartDate = dates[dates.length - 1];
          purpleActivePreset = 'CUSTOM';
          updatePurpleModalUI();
        }
      };
    }

    // Date input change
    const startInp = purpleModalContainer.querySelector('#purple-range-start');
    const endInp = purpleModalContainer.querySelector('#purple-range-end');
    if (startInp) {
      startInp.onchange = function() {
        purpleStartDate = this.value;
        purpleActivePreset = 'CUSTOM';
        updatePurpleModalUI();
      };
    }
    if (endInp) {
      endInp.onchange = function() {
        purpleEndDate = this.value;
        purpleActivePreset = 'CUSTOM';
        updatePurpleModalUI();
      };
    }

    // Download buttons
    purpleModalContainer.querySelector('#purple-btn-download-excel').onclick = function() {
      downloadPurpleExcel();
    };
    purpleModalContainer.querySelector('#purple-btn-download-csv').onclick = function() {
      downloadPurpleCSV();
    };

    purpleModalContainer.style.display = 'flex';
    updatePurpleModalUI();
  };


})();
