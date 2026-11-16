const fs = require('fs');

const mornOld = 'const mornHit4Count = morn4Pairs.filter(p => !mornWaiting && mornWin2D.has(p)).length;';
const aftOld = 'const aftHit4Count = aft4Pairs.filter(p => !aftWaiting && aftWin2D.has(p)).length;';

const mornNew = 'const mornHit4Count = morn4Pairs.filter(p => !mornWaiting && (mornWin2D.has(p) || mornWin2D.has(p.split("").reverse().join("")))).length;';
const aftNew = 'const aftHit4Count = aft4Pairs.filter(p => !aftWaiting && (aftWin2D.has(p) || aftWin2D.has(p.split("").reverse().join("")))).length;';

const mornChipOld = `                        children: morn4Pairs.map(p => {
                          const isHit = !mornWaiting && mornWin2D.has(p);
                          const rTxt = isHit && typeof _getHitRoundText === "function" ? _getHitRoundText(p, mornWin2DRounds) : "";`;

const aftChipOld = `                        children: aft4Pairs.map(p => {
                          const isHit = !aftWaiting && aftWin2D.has(p);
                          const rTxt = isHit && typeof _getHitRoundText === "function" ? _getHitRoundText(p, aftWin2DRounds) : "";`;

const mornChipNew = `                        children: morn4Pairs.map(p => {
                          const pRev = p.split("").reverse().join("");
                          const isHit = !mornWaiting && (mornWin2D.has(p) || mornWin2D.has(pRev));
                          const rDirect = isHit && typeof _getHitRoundText === "function" ? _getHitRoundText(p, mornWin2DRounds) : "";
                          const rRev = isHit && pRev !== p && typeof _getHitRoundText === "function" ? _getHitRoundText(pRev, mornWin2DRounds) : "";
                          const rTxt = (rDirect && rRev && rDirect !== rRev) ? (rDirect + ", " + rRev) : (rDirect || rRev || "");`;

const aftChipNew = `                        children: aft4Pairs.map(p => {
                          const pRev = p.split("").reverse().join("");
                          const isHit = !aftWaiting && (aftWin2D.has(p) || aftWin2D.has(pRev));
                          const rDirect = isHit && typeof _getHitRoundText === "function" ? _getHitRoundText(p, aftWin2DRounds) : "";
                          const rRev = isHit && pRev !== p && typeof _getHitRoundText === "function" ? _getHitRoundText(pRev, aftWin2DRounds) : "";
                          const rTxt = (rDirect && rRev && rDirect !== rRev) ? (rDirect + ", " + rRev) : (rDirect || rRev || "");`;

const targets = [
  'dist/assets/index-CN-5_2d9.js',
  'downloaded_target_worker/assets/index-CN-5_2d9.js'
];

targets.forEach(filePath => {
  if (!fs.existsSync(filePath)) {
    console.log('Skipping missing:', filePath);
    return;
  }
  let code = fs.readFileSync(filePath, 'utf8');

  // Replace all occurrences of mornOld
  code = code.replaceAll(mornOld, mornNew);
  // Replace all occurrences of aftOld
  code = code.replaceAll(aftOld, aftNew);
  // Replace all occurrences of mornChipOld
  code = code.replaceAll(mornChipOld, mornChipNew);
  // Replace all occurrences of aftChipOld
  code = code.replaceAll(aftChipOld, aftChipNew);

  fs.writeFileSync(filePath, code, 'utf8');
  console.log('Successfully patched:', filePath);
});
