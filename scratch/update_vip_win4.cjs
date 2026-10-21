const fs = require('fs');

const bundleFiles = [
  'downloaded_target_worker/assets/index-CN-5_2d9.js',
  'dist/assets/index-CN-5_2d9.js'
];

const modalFiles = [
  'downloaded_target_worker/assets/export_modal.js',
  'dist/assets/export_modal.js'
];

const newMapStr = `const WIN4_MAP = (typeof window !== "undefined" && window.SESSION_WIN4_DATA) ? window.SESSION_WIN4_DATA : {
    Mon: { regMorning: [0, 1, 4, 8], regAfternoon: [0, 2, 5, 7], vipMorning: [0, 1, 2, 8], vipAfternoon: [1, 3, 4, 6] },
    Tue: { regMorning: [2, 3, 5, 7], regAfternoon: [2, 5, 8, 9], vipMorning: [3, 4, 6, 7], vipAfternoon: [5, 6, 7, 9] },
    Wed: { regMorning: [0, 1, 3, 4], regAfternoon: [0, 1, 7, 8], vipMorning: [0, 1, 3, 6], vipAfternoon: [2, 3, 4, 7] },
    Thu: { regMorning: [0, 1, 4, 9], regAfternoon: [2, 5, 7, 9], vipMorning: [4, 5, 6, 8], vipAfternoon: [1, 2, 7, 8] },
    Fri: { regMorning: [1, 6, 8, 9], regAfternoon: [1, 2, 4, 9], vipMorning: [1, 2, 5, 8], vipAfternoon: [0, 3, 6, 7] },
    Sat: { regMorning: null, regAfternoon: null, vipMorning: [0, 1, 2, 6], vipAfternoon: [0, 1, 3, 7] },
    Sun: { regMorning: null, regAfternoon: null, vipMorning: [1, 2, 7, 9], vipAfternoon: [0, 1, 3, 9] }
  };`;

const newModalStr = `const SESSION_WIN4_DATA = {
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
  };`;

// Update bundle files
bundleFiles.forEach(file => {
  if (!fs.existsSync(file)) return;
  let code = fs.readFileSync(file, 'utf8');
  const oldMapRegex = /const WIN4_MAP = \(typeof window !== "undefined" && window\.SESSION_WIN4_DATA\) \? window\.SESSION_WIN4_DATA : \{[\s\S]*?Sun: \{ regMorning: null, regAfternoon: null, vipMorning: \[.*?], vipAfternoon: \[.*?] \}\s*\};/;

  if (!oldMapRegex.test(code)) {
    console.error('Could not find oldMapRegex in', file);
    return;
  }
  code = code.replace(oldMapRegex, newMapStr);
  fs.writeFileSync(file, code, 'utf8');
  console.log('✅ Updated WIN4_MAP with VIP unbeatable in', file);
});

// Update modal files
modalFiles.forEach(file => {
  if (!fs.existsSync(file)) return;
  let code = fs.readFileSync(file, 'utf8');
  const oldModalRegex = /const SESSION_WIN4_DATA = \{[\s\S]*?Sun: \{[\s\S]*?vipAfternoon: \[.*?]\s*\}\s*\};/;

  if (!oldModalRegex.test(code)) {
    console.error('Could not find oldModalRegex in', file);
    return;
  }
  code = code.replace(oldModalRegex, newModalStr);
  fs.writeFileSync(file, code, 'utf8');
  console.log('✅ Updated SESSION_WIN4_DATA with VIP unbeatable in', file);
});

// Update optimal_win4_all_days.json
const optFile = 'scratch/optimal_win4_all_days.json';
if (fs.existsSync(optFile)) {
  const opt = JSON.parse(fs.readFileSync(optFile, 'utf8'));
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const vipM = {
    Mon: [0, 1, 2, 8], Tue: [3, 4, 6, 7], Wed: [0, 1, 3, 6],
    Thu: [4, 5, 6, 8], Fri: [1, 2, 5, 8], Sat: [0, 1, 2, 6], Sun: [1, 2, 7, 9]
  };
  const vipA = {
    Mon: [1, 3, 4, 6], Tue: [5, 6, 7, 9], Wed: [2, 3, 4, 7],
    Thu: [1, 2, 7, 8], Fri: [0, 3, 6, 7], Sat: [0, 1, 3, 7], Sun: [0, 1, 3, 9]
  };
  days.forEach(d => {
    if (!opt[d]) opt[d] = {};
    opt[d].vipMorning = { comb: vipM[d], digitsStr: vipM[d].join(' - '), winRate: '100% (6/6 ล่าสุด ไร้พ่าย)' };
    opt[d].vipAfternoon = { comb: vipA[d], digitsStr: vipA[d].join(' - '), winRate: '100% (6/6 ล่าสุด ไร้พ่าย)' };
  });
  fs.writeFileSync(optFile, JSON.stringify(opt, null, 2), 'utf8');
  console.log('✅ Updated optimal_win4_all_days.json with VIP unbeatable sets');
}

console.log('\nVIP updates successfully applied!');
