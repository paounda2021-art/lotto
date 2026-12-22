const fs = require('fs');

function polishFile(fp) {
  let code = fs.readFileSync(fp, 'utf8');

  // 1. Polish DedicatedStockMatchCard 3-pair & 2-pair hit/unhit tiles and fuchsia buttons with explicit inline styles
  const old3Tile = `className: (it.isHit
                            ? "bg-gradient-to-tr from-emerald-500 to-teal-400 text-black border-2 border-white shadow-[0_0_16px_rgba(16,185,129,0.9)] scale-105"
                            : "bg-gradient-to-tr from-amber-500/25 to-yellow-500/15 text-amber-100 border border-amber-400/60") +
                            " rounded-xl px-3 py-1.5 flex flex-col items-center justify-center min-w-[74px] transition-all",`;
  const new3Tile = `style: it.isHit
                            ? { background: "linear-gradient(135deg, #10b981 0%, #059669 100%)", color: "#ffffff", border: "2px solid #ffffff", boxShadow: "0 0 16px rgba(16,185,129,0.85)" }
                            : { background: "rgba(120, 53, 15, 0.45)", color: "#fef3c7", border: "1.5px solid rgba(251, 191, 36, 0.65)" },
                          className: (it.isHit ? "scale-105 " : "") + "rounded-xl px-3 py-1.5 flex flex-col items-center justify-center min-w-[74px] transition-all",`;
  if (!code.includes(old3Tile)) throw new Error('Missing old3Tile in ' + fp);
  code = code.replace(old3Tile, new3Tile);

  const old2Tile = `className: (it.isHit
                            ? "bg-gradient-to-tr from-emerald-500 to-teal-400 text-black border-2 border-white shadow-[0_0_16px_rgba(16,185,129,0.9)] scale-105"
                            : "bg-gradient-to-tr from-fuchsia-600/25 to-purple-600/20 text-fuchsia-100 border border-fuchsia-400/60") +
                            " rounded-xl px-4 py-1.5 flex flex-col items-center justify-center min-w-[84px] transition-all",`;
  const new2Tile = `style: it.isHit
                            ? { background: "linear-gradient(135deg, #10b981 0%, #059669 100%)", color: "#ffffff", border: "2px solid #ffffff", boxShadow: "0 0 16px rgba(16,185,129,0.85)" }
                            : { background: "rgba(88, 28, 135, 0.55)", color: "#f5d0fe", border: "1.5px solid rgba(217, 70, 239, 0.65)" },
                          className: (it.isHit ? "scale-105 " : "") + "rounded-xl px-4 py-1.5 flex flex-col items-center justify-center min-w-[84px] transition-all",`;
  if (!code.includes(old2Tile)) throw new Error('Missing old2Tile in ' + fp);
  code = code.replace(old2Tile, new2Tile);

  // 2. Polish 2-pair box container, badge, title, copy button
  code = code.replace(
    `className: "bg-black/60 border border-fuchsia-400/50 rounded-xl p-3.5 space-y-2.5",`,
    `style: { background: "rgba(0,0,0,0.6)", border: "1.5px solid rgba(217, 70, 239, 0.5)" }, className: "rounded-xl p-3.5 space-y-2.5",`
  );
  code = code.replace(
    `className: "bg-gradient-to-r from-fuchsia-500 to-purple-500 text-white text-[11px] font-black px-2 py-0.5 rounded", children: "💎 แบบ 2 ชุดตัวเลข"`,
    `style: { background: "linear-gradient(90deg, #c026d3 0%, #7c3aed 100%)", color: "#ffffff" }, className: "text-[11px] font-black px-2 py-0.5 rounded shadow-sm", children: "💎 แบบ 2 ชุดตัวเลข"`
  );
  code = code.replace(
    `className: "text-xs font-extrabold text-fuchsia-200", children: "ชุดล่าทั้งวัน (ตรง-กลับ | ไร้พ่าย 100%)"`,
    `style: { color: "#f5d0fe" }, className: "text-xs font-extrabold", children: "ชุดล่าทั้งวัน (ตรง-กลับ | ไร้พ่าย 100%)"`
  );
  code = code.replace(
    `className: "bg-fuchsia-400 hover:bg-fuchsia-300 text-black font-black text-[10px] px-2.5 py-0.5 rounded cursor-pointer",`,
    `style: { background: "linear-gradient(90deg, #d946ef 0%, #a855f7 100%)", color: "#ffffff" }, className: "font-black text-[10px] px-2.5 py-0.5 rounded cursor-pointer shadow-sm",`
  );

  // 3. Polish StockMatchTable switcher buttons & summary boxes
  code = code.replace(
    `(activeMode === "Chase2" ? "bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white ring-1 ring-fuchsia-300 shadow-sm" : "bg-black/60 text-gray-300 hover:text-white border border-gray-700"),`,
    `(activeMode === "Chase2" ? "text-white shadow-sm" : "bg-black/60 text-gray-300 hover:text-white border border-gray-700"), style: activeMode === "Chase2" ? { background: "linear-gradient(90deg, #c026d3 0%, #7c3aed 100%)", border: "1.5px solid #f0abfc", color: "#ffffff" } : undefined,`
  );
  code = code.replace(
    `(activeMode === "All" ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-black ring-1 ring-emerald-300 shadow-sm" : "bg-black/60 text-gray-300 hover:text-white border border-gray-700"),`,
    `(activeMode === "All" ? "text-white shadow-sm" : "bg-black/60 text-gray-300 hover:text-white border border-gray-700"), style: activeMode === "All" ? { background: "linear-gradient(90deg, #10b981 0%, #0d9488 100%)", border: "1.5px solid #6ee7b7", color: "#ffffff" } : undefined,`
  );

  // Summary box 2
  code = code.replace(
    `className: "bg-fuchsia-950/25 border border-fuchsia-500/40 rounded-xl p-3 space-y-2",`,
    `style: { background: "rgba(74, 4, 78, 0.28)", border: "1.5px solid rgba(217, 70, 239, 0.45)" }, className: "rounded-xl p-3 space-y-2",`
  );
  code = code.replace(
    `className: "text-xs font-black text-fuchsia-300", children: "💎 สรุปคู่บวกลบ บน-ล่าง (จากชุดล่า 2 ชุด)"`,
    `style: { color: "#f0abfc" }, className: "text-xs font-black", children: "💎 สรุปคู่บวกลบ บน-ล่าง (จากชุดล่า 2 ชุด)"`
  );
  code = code.replace(
    `className: "text-[10px] bg-fuchsia-400 text-black font-black px-2 py-0.5 rounded cursor-pointer",`,
    `style: { background: "linear-gradient(90deg, #d946ef 0%, #a855f7 100%)", color: "#ffffff" }, className: "text-[10px] font-black px-2 py-0.5 rounded cursor-pointer",`
  );
  code = code.replace(
    `className: "font-black text-fuchsia-200", children: [m.stk.flag,`,
    `style: { color: "#f5d0fe" }, className: "font-black", children: [m.stk.flag,`
  );

  // Center chip styles in table
  code = code.replace(
    `: (isChase2
                          ? "bg-gradient-to-tr from-fuchsia-600 to-purple-500 text-white border border-fuchsia-300/60"
                          : (isAll
                              ? "bg-gradient-to-tr from-emerald-500 to-teal-400 text-black border border-emerald-200"
                              : "bg-gradient-to-tr from-amber-400 to-yellow-300 text-black border border-amber-200")))),`,
    `: (isChase2
                          ? "text-white border border-purple-300"
                          : (isAll
                              ? "text-white border border-emerald-300"
                              : "bg-amber-400 text-black border border-yellow-200")))),`
  );

  fs.writeFileSync(fp, code, 'utf8');
  console.log('Polished', fp);
}

for (const fp of [
  'c:/apps/lotto/dist/assets/index-CN-5_2d9.js',
  'c:/apps/lotto/downloaded_target_worker/assets/index-CN-5_2d9.js'
]) {
  polishFile(fp);
}
