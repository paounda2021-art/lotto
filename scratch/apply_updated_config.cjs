const fs = require('fs');

const updatedConfig = {
  Mon: {
    den: 5,
    rong: 8,
    mornDigits: [5, 0, 4, 7],
    mornCands: [0, 4, 7],
    morn4Pairs: ["50", "84", "57", "85"],
    aftDigits: [5, 0, 4, 7],
    aftCands: [0, 4, 7],
    aft4Pairs: ["84", "78", "50", "48"]
  },
  Tue: {
    den: 5,
    rong: 9,
    mornDigits: [5, 0, 2, 3],
    mornCands: [0, 2, 3],
    morn4Pairs: ["92", "29", "53", "05"],
    aftDigits: [5, 0, 2, 6],
    aftCands: [0, 2, 6],
    aft4Pairs: ["09", "05", "65", "52"]
  },
  Wed: {
    den: 3,
    rong: 9,
    mornDigits: [3, 0, 1, 2],
    mornCands: [0, 1, 2],
    morn4Pairs: ["13", "90", "32", "30"],
    aftDigits: [3, 1, 2, 5],
    aftCands: [1, 2, 5],
    aft4Pairs: ["59", "92", "23", "35"]
  },
  Thu: {
    den: 3,
    rong: 8,
    mornDigits: [3, 0, 2, 9],
    mornCands: [0, 2, 9],
    morn4Pairs: ["03", "89", "28", "23"],
    aftDigits: [3, 2, 4, 9],
    aftCands: [2, 4, 9],
    aft4Pairs: ["98", "23", "32", "34"]
  },
  Fri: {
    den: 8,
    rong: 9,
    mornDigits: [8, 5, 6, 7],
    mornCands: [5, 6, 7],
    morn4Pairs: ["58", "69", "85", "68"],
    aftDigits: [8, 3, 6, 7],
    aftCands: [3, 6, 7],
    aft4Pairs: ["79", "83", "78", "86"]
  },
  Sat: {
    den: 8,
    rong: 9,
    mornDigits: [8, 5, 6, 7],
    mornCands: [5, 6, 7],
    morn4Pairs: ["58", "69", "85", "68"],
    aftDigits: [8, 3, 6, 7],
    aftCands: [3, 6, 7],
    aft4Pairs: ["79", "83", "78", "86"]
  },
  Sun: {
    den: 8,
    rong: 9,
    mornDigits: [8, 5, 6, 7],
    mornCands: [5, 6, 7],
    morn4Pairs: ["58", "69", "85", "68"],
    aftDigits: [8, 3, 6, 7],
    aftCands: [3, 6, 7],
    aft4Pairs: ["79", "83", "78", "86"]
  }
};

const replacement = 'const MODEL_A_REGULAR_STOCK_DATA = ' + JSON.stringify(updatedConfig, null, 2) + ';';

['dist/assets/index-CN-5_2d9.js', 'downloaded_target_worker/assets/index-CN-5_2d9.js'].forEach(filePath => {
  if (!fs.existsSync(filePath)) return;
  let code = fs.readFileSync(filePath, 'utf8');

  const regex = /(?:const|var)\s+MODEL_A_REGULAR_STOCK_DATA\s*=\s*\{[\s\S]*?\n\s*\};/;
  if (regex.test(code)) {
    code = code.replace(regex, replacement);
    fs.writeFileSync(filePath, code, 'utf8');
    console.log('Successfully updated MODEL_A_REGULAR_STOCK_DATA in', filePath);
  } else {
    console.error('Regex did not match in', filePath);
  }
});
