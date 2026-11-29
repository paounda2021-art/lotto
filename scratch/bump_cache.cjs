const fs = require('fs');

const now = Date.now();
const files = ['dist/index.html', 'downloaded_target_worker/index.html'];

for (const f of files) {
  if (fs.existsSync(f)) {
    let content = fs.readFileSync(f, 'utf8');
    content = content.replace(/\?v=\d+/g, `?v=${now}`);
    fs.writeFileSync(f, content, 'utf8');
    console.log(`Updated cache buster in ${f} to ?v=${now}`);
  }
}
