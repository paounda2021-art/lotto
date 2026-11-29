const XLSX = require('xlsx');
const fs = require('fs');

const files = [
  'Hanoi4.xlsx',
  'dist/Hanoi4.xlsx',
  'public/Hanoi4.xlsx',
  'downloaded_target_worker/Hanoi4.xlsx'
];

function updateExcelFile(filePath) {
  if (!fs.existsSync(filePath)) {
    console.log(`Skipping non-existent: ${filePath}`);
    return;
  }
  console.log(`Updating ${filePath}...`);
  const wb = XLSX.readFile(filePath);
  const ws = wb.Sheets['นอยคัด 4'];

  // Row 2: พิเศษ (17:30)
  // 3 ตัว: 833, บน: 33, ล่าง: 74
  ws['D2'] = { t: 's', v: '833', r: '<t>833</t>', h: '833', w: '833' };
  ws['E2'] = { t: 's', v: '33', f: 'RIGHTB(D2,2)', h: '33', w: '33' };
  ws['F2'] = { t: 's', v: '74', r: '<t>74</t>', h: '74', w: '74' };
  ws['H2'] = {
    t: 's',
    v: '☑️ ล่าง(74)',
    f: 'IF(AND(E2="",F2=""),"",LET(rowIdx,MATCH(2,INDEX(1/(B$2:B2<>""),0)),digStr,TEXT(INDEX(G$2:G2,rowIdx),"0"),IF(digStr="","",LET(topStr,IF(E2="","",TEXT(E2,"00")),botStr,IF(F2="","",TEXT(F2,"00")),chkTop,AND(topStr<>"",ISNUMBER(FIND(digStr,topStr))),chkBot,AND(botStr<>"",ISNUMBER(FIND(digStr,botStr))),IF(AND(chkTop,chkBot),"☑️ บน("&topStr&"), ล่าง("&botStr&")",IF(chkTop,"☑️ บน("&topStr&")",IF(chkBot,"☑️ ล่าง("&botStr&")","")))))))',
    h: '☑️ ล่าง(74)',
    w: '☑️ ล่าง(74)'
  };

  // Row 3: ปกติ (18:30)
  // 3 ตัว: 612, บน: 12, ล่าง: 49
  ws['D3'] = { t: 's', v: '612', r: '<t>612</t>', h: '612', w: '612' };
  ws['E3'] = { t: 's', v: '12', f: 'RIGHTB(D3,2)', h: '12', w: '12' };
  ws['F3'] = { t: 's', v: '49', r: '<t>49</t>', h: '49', w: '49' };
  ws['H3'] = {
    t: 's',
    v: '☑️ ล่าง(49)',
    f: 'IF(AND(E3="",F3=""),"",LET(rowIdx,MATCH(2,INDEX(1/(B$2:B3<>""),0)),digStr,TEXT(INDEX(G$2:G3,rowIdx),"0"),IF(digStr="","",LET(topStr,IF(E3="","",TEXT(E3,"00")),botStr,IF(F3="","",TEXT(F3,"00")),chkTop,AND(topStr<>"",ISNUMBER(FIND(digStr,topStr))),chkBot,AND(botStr<>"",ISNUMBER(FIND(digStr,botStr))),IF(AND(chkTop,chkBot),"☑️ บน("&topStr&"), ล่าง("&botStr&")",IF(chkTop,"☑️ บน("&topStr&")",IF(chkBot,"☑️ ล่าง("&botStr&")","")))))))',
    h: '☑️ ล่าง(49)',
    w: '☑️ ล่าง(49)'
  };

  // Row 4: VIP (19:30)
  // 3 ตัว: 723, บน: 23, ล่าง: 37
  ws['D4'] = { t: 's', v: '723', r: '<t>723</t>', h: '723', w: '723' };
  ws['E4'] = { t: 's', v: '23', f: 'RIGHTB(D4,2)', h: '23', w: '23' };
  ws['F4'] = { t: 's', v: '37', r: '<t>37</t>', h: '37', w: '37' };
  ws['H4'] = {
    t: 's',
    v: '',
    f: 'IF(AND(E4="",F4=""),"",LET(rowIdx,MATCH(2,INDEX(1/(B$2:B4<>""),0)),digStr,TEXT(INDEX(G$2:G4,rowIdx),"0"),IF(digStr="","",LET(topStr,IF(E4="","",TEXT(E4,"00")),botStr,IF(F4="","",TEXT(F4,"00")),chkTop,AND(topStr<>"",ISNUMBER(FIND(digStr,topStr))),chkBot,AND(botStr<>"",ISNUMBER(FIND(digStr,botStr))),IF(AND(chkTop,chkBot),"☑️ บน("&topStr&"), ล่าง("&botStr&")",IF(chkTop,"☑️ บน("&topStr&")",IF(chkBot,"☑️ ล่าง("&botStr&")","")))))))',
    h: '',
    w: ''
  };

  XLSX.writeFile(wb, filePath);
  console.log(`[OK] Successfully updated ${filePath}`);
}

for (const f of files) {
  updateExcelFile(f);
}
