const fs = require('fs');

const sols = JSON.parse(fs.readFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/vip_stocks_100pct_solutions.json', 'utf8'));
const fnFList = arr => '[' + arr.map(e => `f => ${e}`).join(', ') + ']';
const fnPList = arr => '[' + arr.map(e => `p => ${e}`).join(', ') + ']';
const fmt4Ex = (x) => x.mode === 'parity'
  ? `{ mode: "parity", r0: ${fnPList(x.rules[0])}, r1: ${fnPList(x.rules[1])} }`
  : `{ mode: "direct", r: ${fnPList(x.rules)} }`;
const fmtRgSide = (cfg) => {
  const fmtR = (r) => `{ tt: ${fnFList(r.top.tens)}, tu: ${fnFList(r.top.units)}, bt: ${fnFList(r.bot.tens)}, bu: ${fnFList(r.bot.units)} }`;
  return cfg.mode === 'parity'
    ? `{ mode: "parity", r0: ${fmtR(cfg.r0)}, r1: ${fmtR(cfg.r1)} }`
    : `{ mode: "direct", r: ${fmtR(cfg.rule)} }`;
};

function buildVipRulesCode() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  let js = `const VIP_STOCK_100_RULES = {\n`;
  for (const dow of days) {
    const ma = sols.modelA[dow];
    const pm = sols.pastelMint[dow];
    js += `    ${dow}: {
      vipMorning: ${fnFList(sols.vipMorning[dow])},
      vipAfternoon: ${fnFList(sols.vipAfternoon[dow])},
      cyan: ${fnFList(sols.cyan[dow])},
      modelA: {
        den: f => ${ma.den},
        rong: f => ${ma.rong},
        mornCands: ${fnFList(ma.mornCands)},
        aftCands: ${fnFList(ma.aftCands)},
        m4: ${fmt4Ex(ma.m4)},
        a4: ${fmt4Ex(ma.a4)}
      },
      pastelMint: {
        ruud: f => ${pm.ruud},
        mornDigits: ${fnFList(pm.mornDigits)},
        aftDigits: ${fnFList(pm.aftDigits)},
        focusMorn: ${fmt4Ex(pm.focusMorn)},
        focusAft: ${fmt4Ex(pm.focusAft)}
      },
      roseMorn: ${fmtRgSide(sols.roseMorn[dow])},
      roseAft: ${fmtRgSide(sols.roseAft[dow])},
      win5: ${fnFList(sols.win5[dow])}
    },\n`;
  }
  js += `  };`;
  return js;
}

const newRules = buildVipRulesCode();

for (const fp of [
  'c:/apps/lotto/dist/assets/index-CN-5_2d9.js',
  'c:/apps/lotto/downloaded_target_worker/assets/index-CN-5_2d9.js'
]) {
  let code = fs.readFileSync(fp, 'utf8');
  const start = code.indexOf('const VIP_STOCK_100_RULES = {');
  const end = code.indexOf('\n  const _collectVipStockDays =', start);
  if (start < 0 || end < start) throw new Error('Missing VIP_STOCK_100_RULES markers in ' + fp);
  code = code.slice(0, start) + newRules + code.slice(end);
  fs.writeFileSync(fp, code, 'utf8');
  console.log('Updated VIP_STOCK_100_RULES in', fp);
}
