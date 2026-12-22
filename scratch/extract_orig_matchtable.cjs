const { execSync } = require('child_process');
const fs = require('fs');

const origCode = execSync('git show 9a653f3:dist/assets/index-CN-5_2d9.js', { maxBuffer: 20 * 1024 * 1024 }).toString('utf8');
const smtStart = origCode.indexOf('const StockMatchTable = ({ digits, isM, dayCode');
const rsmtStart = origCode.indexOf('const renderStockMatchTable = (digits, isM, dayCode)');
const dStart = origCode.indexOf('const DedicatedStockMatchCard = ({ dayCode }) => {');
const rdEnd = origCode.indexOf('const renderDedicatedStockMatchCard = (dayCode) => {');

const extracted = {
  origStockMatchTable: origCode.slice(smtStart, rsmtStart),
  origDedicatedStockMatchCard: origCode.slice(dStart, rdEnd)
};

fs.writeFileSync('C:/Users/FMO-10/.gemini/antigravity/brain/7c8ba174-d279-47d8-b666-80b3a7c4d561/scratch/orig_match_table_backup.json', JSON.stringify(extracted), 'utf8');
console.log('Extracted origStockMatchTable len=', extracted.origStockMatchTable.length, 'origDedicatedStockMatchCard len=', extracted.origDedicatedStockMatchCard.length);
