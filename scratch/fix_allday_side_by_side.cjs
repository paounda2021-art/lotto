const fs = require('fs');

const target = `className: isCol ? "hidden" : "grid grid-cols-1 lg:grid-cols-2 gap-3.5",`;
const repl = `className: isCol ? "hidden" : "grid grid-cols-1 md:grid-cols-2 gap-3.5",
            style: isCol ? { display: "none" } : { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "0.875rem" },`;

for (const fp of [
  'c:/apps/lotto/dist/assets/index-CN-5_2d9.js',
  'c:/apps/lotto/downloaded_target_worker/assets/index-CN-5_2d9.js',
  'c:/apps/lotto/scratch/restore_table_and_allday_card.cjs'
]) {
  let code = fs.readFileSync(fp, 'utf8');
  if (!code.includes(target)) throw new Error('Target not found in ' + fp);
  code = code.replace(target, repl);
  fs.writeFileSync(fp, code, 'utf8');
  console.log('Updated grid layout in', fp);
}
