const ExcelJS = require('exceljs');
const fs = require('fs');

async function updateHanoiExcel() {
  const file = 'c:/apps/lotto/Hanoi4.xlsx';
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const ws = wb.worksheets[0];

  // Insert 3 rows at row 2
  ws.spliceRows(2, 0, [], [], []);

  // Row 2: Special
  const r2 = ws.getRow(2);
  r2.getCell(1).value = 'วันจันทร์';
  r2.getCell(2).value = '30 พ.ย. 2569';
  r2.getCell(3).value = '🟠 ฮานอยพิเศษ (17:30)';
  r2.getCell(4).value = '599';
  r2.getCell(5).value = { formula: 'RIGHTB(D2,2)', result: '99' };
  r2.getCell(6).value = '79';
  r2.getCell(7).value = { formula: 'IF(B2="","",SWITCH(TRIM(A2),"วันอาทิตย์",4,"วันจันทร์",1,"วันอังคาร",1,"วันพุธ",1,"วันพฤหัสบดี",4,"วันศุกร์",8,"วันเสาร์",5,""))', result: 1 };
  r2.getCell(8).value = { formula: 'IF(AND(E2="",F2=""),"",LET(rowIdx,MATCH(2,INDEX(1/(B$2:B2<>""),0)),digStr,TEXT(INDEX(G$2:G2,rowIdx),"0"),IF(digStr="","",LET(topStr,IF(E2="","",TEXT(E2,"00")),botStr,IF(F2="","",TEXT(F2,"00")),chkTop,AND(topStr<>"",ISNUMBER(FIND(digStr,topStr))),chkBot,AND(botStr<>"",ISNUMBER(FIND(digStr,botStr))),IF(AND(chkTop,chkBot),"☑️ บน("&topStr&"), ล่าง("&botStr&")",IF(chkTop,"☑️ บน("&topStr&")",IF(chkBot,"☑️ ล่าง("&botStr&")","")))))))', result: '' };
  r2.getCell(9).value = { formula: 'IF(B2="","",SWITCH(TRIM(A2),"วันอาทิตย์","6 0 2 8","วันจันทร์","2 3 4 5","วันอังคาร","1 0 4 6","วันพุธ","5 1 7 9","วันพฤหัสบดี","4 1 3 5","วันศุกร์","0 1 2 8","วันเสาร์","5 2 3 4",""))', result: '2 3 4 5' };
  r2.getCell(10).value = { formula: 'IF(B2="","",SWITCH(TRIM(A2),"วันอาทิตย์","0 2 4 8","วันจันทร์","1 3 4 5","วันอังคาร","0 4 5 6","วันพุธ","1 7 8 9","วันพฤหัสบดี","1 2 5 8","วันศุกร์","1 2 3 6","วันเสาร์","1 2 7 9",""))', result: '1 3 4 5' };
  r2.getCell(11).value = { formula: 'IF(AND(E2="",F2=""),"",LET(rowIdx,MATCH(2,INDEX(1/(B$2:B2<>""),0)),colI,TRIM(INDEX(I$2:I2,rowIdx)),colJ,TRIM(INDEX(J$2:J2,rowIdx)),IF(OR(colI="",colJ=""),"",LET(leadNum,LEFT(colI,1),pairA1,MID(colJ,1,1),pairA2,MID(colJ,3,1),pairA3,MID(colJ,5,1),pairA4,MID(colJ,7,1),topStr,IF(E2="","",TEXT(E2,"00")),botStr,IF(F2="","",TEXT(F2,"00")),chkTop,AND(topStr<>"",OR(topStr=leadNum&pairA1,topStr=pairA1&leadNum,topStr=leadNum&pairA2,topStr=pairA2&leadNum,topStr=leadNum&pairA3,topStr=pairA3&leadNum,topStr=leadNum&pairA4,topStr=pairA4&leadNum)),chkBot,AND(botStr<>"",OR(botStr=leadNum&pairA1,botStr=pairA1&leadNum,botStr=leadNum&pairA2,botStr=pairA2&leadNum,botStr=leadNum&pairA3,botStr=pairA3&leadNum,botStr=leadNum&pairA4,botStr=pairA4&leadNum)),IF(AND(chkTop,chkBot),"☑️ บน("&topStr&"), ล่าง("&botStr&")",IF(chkTop,"☑️ บน("&topStr&")",IF(chkBot,"☑️ ล่าง("&botStr&")","")))))))', result: '' };
  r2.getCell(12).value = { formula: 'IF(AND(E2="",F2=""),"",LET(rowIdx,MATCH(2,INDEX(1/(B$2:B2<>""),0)),winSet,TRIM(INDEX(I$2:I2,rowIdx)),topStr,IF(E2="","",TEXT(E2,"00")),botStr,IF(F2="","",TEXT(F2,"00")),topA,LEFT(topStr,1),topB,RIGHT(topStr,1),botA,LEFT(botStr,1),botB,RIGHT(botStr,1),chkTop,AND(topStr<>"",topA<>topB,ISNUMBER(FIND(topA,winSet)),ISNUMBER(FIND(topB,winSet))),chkBot,AND(botStr<>"",botA<>botB,ISNUMBER(FIND(botA,winSet)),ISNUMBER(FIND(botB,winSet))),IF(AND(chkTop,chkBot),"☑️ บน("&topStr&"), ล่าง("&botStr&")",IF(chkTop,"☑️ บน("&topStr&")",IF(chkBot,"☑️ ล่าง("&botStr&")","")))))', result: '' };
  r2.getCell(13).value = { formula: 'IF(B2="","",SWITCH(TRIM(A2),"วันอาทิตย์","06-07-17-68","วันจันทร์","01-03-16-79","วันอังคาร","14-16-29-89","วันพุธ","02-15-29-36","วันพฤหัสบดี","13-14-24-57","วันศุกร์","01-03-06-12-59","วันเสาร์","03-14-15-48",""))', result: '01-03-16-79' };
  r2.getCell(14).value = { formula: 'IF(AND(E2="",F2=""),"",LET(rowIdx,MATCH(2,INDEX(1/(B$2:B2<>""),0)),colM,TRIM(INDEX(M$2:M2,rowIdx)),IF(colM="","",LET(numA1,MID(colM,1,2),numA2,MID(colM,4,2),numA3,MID(colM,7,2),numA4,MID(colM,10,2),numA5,IF(LEN(colM)>=14,MID(colM,13,2),""),revA1,RIGHT(numA1,1)&LEFT(numA1,1),revA2,RIGHT(numA2,1)&LEFT(numA2,1),revA3,RIGHT(numA3,1)&LEFT(numA3,1),revA4,RIGHT(numA4,1)&LEFT(numA4,1),revA5,IF(numA5="","",RIGHT(numA5,1)&LEFT(numA5,1)),topStr,IF(E2="","",TEXT(E2,"00")),botStr,IF(F2="","",TEXT(F2,"00")),chkTop,AND(topStr<>"",OR(topStr=numA1,topStr=numA2,topStr=numA3,topStr=numA4,AND(numA5<>"",topStr=numA5),topStr=revA1,topStr=revA2,topStr=revA3,topStr=revA4,AND(revA5<>"",topStr=revA5))),chkBot,AND(botStr<>"",OR(botStr=numA1,botStr=numA2,botStr=numA3,botStr=numA4,AND(numA5<>"",botStr=numA5),botStr=revA1,botStr=revA2,botStr=revA3,botStr=revA4,AND(revA5<>"",botStr=revA5))),IF(AND(chkTop,chkBot),"☑️ บน("&topStr&"), ล่าง("&botStr&")",IF(chkTop,"☑️ บน("&topStr&")",IF(chkBot,"☑️ ล่าง("&botStr&")","")))))))', result: '☑️ ล่าง(79)' };
  r2.commit();

  // Row 3: Evening
  const r3 = ws.getRow(3);
  r3.getCell(1).value = null;
  r3.getCell(2).value = null;
  r3.getCell(3).value = '🔴 ฮานอยปกติ (18:30)';
  r3.getCell(4).value = '369';
  r3.getCell(5).value = { formula: 'RIGHTB(D3,2)', result: '69' };
  r3.getCell(6).value = '01';
  r3.getCell(7).value = { formula: 'IF(B3="","",SWITCH(TRIM(A3),"วันอาทิตย์",4,"วันจันทร์",1,"วันอังคาร",1,"วันพุธ",1,"วันพฤหัสบดี",4,"วันศุกร์",8,"วันเสาร์",5,""))', result: '' };
  r3.getCell(8).value = { formula: 'IF(AND(E3="",F3=""),"",LET(rowIdx,MATCH(2,INDEX(1/(B$2:B3<>""),0)),digStr,TEXT(INDEX(G$2:G3,rowIdx),"0"),IF(digStr="","",LET(topStr,IF(E3="","",TEXT(E3,"00")),botStr,IF(F3="","",TEXT(F3,"00")),chkTop,AND(topStr<>"",ISNUMBER(FIND(digStr,topStr))),chkBot,AND(botStr<>"",ISNUMBER(FIND(digStr,botStr))),IF(AND(chkTop,chkBot),"☑️ บน("&topStr&"), ล่าง("&botStr&")",IF(chkTop,"☑️ บน("&topStr&")",IF(chkBot,"☑️ ล่าง("&botStr&")","")))))))', result: '☑️ ล่าง(01)' };
  r3.getCell(9).value = { formula: 'IF(B3="","",SWITCH(TRIM(A3),"วันอาทิตย์","6 0 2 8","วันจันทร์","2 3 4 5","วันอังคาร","1 0 4 6","วันพุธ","5 1 7 9","วันพฤหัสบดี","4 1 3 5","วันศุกร์","0 1 2 8","วันเสาร์","5 2 3 4",""))', result: '' };
  r3.getCell(10).value = { formula: 'IF(B3="","",SWITCH(TRIM(A3),"วันอาทิตย์","0 2 4 8","วันจันทร์","1 3 4 5","วันอังคาร","0 4 5 6","วันพุธ","1 7 8 9","วันพฤหัสบดี","1 2 5 8","วันศุกร์","1 2 3 6","วันเสาร์","1 2 7 9",""))', result: '' };
  r3.getCell(11).value = { formula: 'IF(AND(E3="",F3=""),"",LET(rowIdx,MATCH(2,INDEX(1/(B$2:B3<>""),0)),colI,TRIM(INDEX(I$2:I3,rowIdx)),colJ,TRIM(INDEX(J$2:J3,rowIdx)),IF(OR(colI="",colJ=""),"",LET(leadNum,LEFT(colI,1),pairA1,MID(colJ,1,1),pairA2,MID(colJ,3,1),pairA3,MID(colJ,5,1),pairA4,MID(colJ,7,1),topStr,IF(E3="","",TEXT(E3,"00")),botStr,IF(F3="","",TEXT(F3,"00")),chkTop,AND(topStr<>"",OR(topStr=leadNum&pairA1,topStr=pairA1&leadNum,topStr=leadNum&pairA2,topStr=pairA2&leadNum,topStr=leadNum&pairA3,topStr=pairA3&leadNum,topStr=leadNum&pairA4,topStr=pairA4&leadNum)),chkBot,AND(botStr<>"",OR(botStr=leadNum&pairA1,botStr=pairA1&leadNum,botStr=leadNum&pairA2,botStr=pairA2&leadNum,botStr=leadNum&pairA3,botStr=pairA3&leadNum,botStr=leadNum&pairA4,botStr=pairA4&leadNum)),IF(AND(chkTop,chkBot),"☑️ บน("&topStr&"), ล่าง("&botStr&")",IF(chkTop,"☑️ บน("&topStr&")",IF(chkBot,"☑️ ล่าง("&botStr&")","")))))))', result: '' };
  r3.getCell(12).value = { formula: 'IF(AND(E3="",F3=""),"",LET(rowIdx,MATCH(2,INDEX(1/(B$2:B3<>""),0)),winSet,TRIM(INDEX(I$2:I3,rowIdx)),topStr,IF(E3="","",TEXT(E3,"00")),botStr,IF(F3="","",TEXT(F3,"00")),topA,LEFT(topStr,1),topB,RIGHT(topStr,1),botA,LEFT(botStr,1),botB,RIGHT(botStr,1),chkTop,AND(topStr<>"",topA<>topB,ISNUMBER(FIND(topA,winSet)),ISNUMBER(FIND(topB,winSet))),chkBot,AND(botStr<>"",botA<>botB,ISNUMBER(FIND(botA,winSet)),ISNUMBER(FIND(botB,winSet))),IF(AND(chkTop,chkBot),"☑️ บน("&topStr&"), ล่าง("&botStr&")",IF(chkTop,"☑️ บน("&topStr&")",IF(chkBot,"☑️ ล่าง("&botStr&")","")))))', result: '' };
  r3.getCell(13).value = { formula: 'IF(B3="","",SWITCH(TRIM(A3),"วันอาทิตย์","06-07-17-68","วันจันทร์","01-03-16-79","วันอังคาร","14-16-29-89","วันพุธ","02-15-29-36","วันพฤหัสบดี","13-14-24-57","วันศุกร์","01-03-06-12-59","วันเสาร์","03-14-15-48",""))', result: '' };
  r3.getCell(14).value = { formula: 'IF(AND(E3="",F3=""),"",LET(rowIdx,MATCH(2,INDEX(1/(B$2:B3<>""),0)),colM,TRIM(INDEX(M$2:M3,rowIdx)),IF(colM="","",LET(numA1,MID(colM,1,2),numA2,MID(colM,4,2),numA3,MID(colM,7,2),numA4,MID(colM,10,2),numA5,IF(LEN(colM)>=14,MID(colM,13,2),""),revA1,RIGHT(numA1,1)&LEFT(numA1,1),revA2,RIGHT(numA2,1)&LEFT(numA2,1),revA3,RIGHT(numA3,1)&LEFT(numA3,1),revA4,RIGHT(numA4,1)&LEFT(numA4,1),revA5,IF(numA5="","",RIGHT(numA5,1)&LEFT(numA5,1)),topStr,IF(E3="","",TEXT(E3,"00")),botStr,IF(F3="","",TEXT(F3,"00")),chkTop,AND(topStr<>"",OR(topStr=numA1,topStr=numA2,topStr=numA3,topStr=numA4,AND(numA5<>"",topStr=numA5),topStr=revA1,topStr=revA2,topStr=revA3,topStr=revA4,AND(revA5<>"",topStr=revA5))),chkBot,AND(botStr<>"",OR(botStr=numA1,botStr=numA2,botStr=numA3,botStr=numA4,AND(numA5<>"",botStr=numA5),botStr=revA1,botStr=revA2,botStr=revA3,botStr=revA4,AND(revA5<>"",botStr=revA5))),IF(AND(chkTop,chkBot),"☑️ บน("&topStr&"), ล่าง("&botStr&")",IF(chkTop,"☑️ บน("&topStr&")",IF(chkBot,"☑️ ล่าง("&botStr&")","")))))))', result: '☑️ ล่าง(01)' };
  r3.commit();

  // Row 4: VIP
  const r4 = ws.getRow(4);
  r4.getCell(1).value = null;
  r4.getCell(2).value = null;
  r4.getCell(3).value = '🟣 ฮานอย VIP (19:30)';
  r4.getCell(4).value = '720';
  r4.getCell(5).value = { formula: 'RIGHTB(D4,2)', result: '20' };
  r4.getCell(6).value = '27';
  r4.getCell(7).value = { formula: 'IF(B4="","",SWITCH(TRIM(A4),"วันอาทิตย์",4,"วันจันทร์",1,"วันอังคาร",1,"วันพุธ",1,"วันพฤหัสบดี",4,"วันศุกร์",8,"วันเสาร์",5,""))', result: '' };
  r4.getCell(8).value = { formula: 'IF(AND(E4="",F4=""),"",LET(rowIdx,MATCH(2,INDEX(1/(B$2:B4<>""),0)),digStr,TEXT(INDEX(G$2:G4,rowIdx),"0"),IF(digStr="","",LET(topStr,IF(E4="","",TEXT(E4,"00")),botStr,IF(F4="","",TEXT(F4,"00")),chkTop,AND(topStr<>"",ISNUMBER(FIND(digStr,topStr))),chkBot,AND(botStr<>"",ISNUMBER(FIND(digStr,botStr))),IF(AND(chkTop,chkBot),"☑️ บน("&topStr&"), ล่าง("&botStr&")",IF(chkTop,"☑️ บน("&topStr&")",IF(chkBot,"☑️ ล่าง("&botStr&")","")))))))', result: '' };
  r4.getCell(9).value = { formula: 'IF(B4="","",SWITCH(TRIM(A4),"วันอาทิตย์","6 0 2 8","วันจันทร์","2 3 4 5","วันอังคาร","1 0 4 6","วันพุธ","5 1 7 9","วันพฤหัสบดี","4 1 3 5","วันศุกร์","0 1 2 8","วันเสาร์","5 2 3 4",""))', result: '' };
  r4.getCell(10).value = { formula: 'IF(B4="","",SWITCH(TRIM(A4),"วันอาทิตย์","0 2 4 8","วันจันทร์","1 3 4 5","วันอังคาร","0 4 5 6","วันพุธ","1 7 8 9","วันพฤหัสบดี","1 2 5 8","วันศุกร์","1 2 3 6","วันเสาร์","1 2 7 9",""))', result: '' };
  r4.getCell(11).value = { formula: 'IF(AND(E4="",F4=""),"",LET(rowIdx,MATCH(2,INDEX(1/(B$2:B4<>""),0)),colI,TRIM(INDEX(I$2:I4,rowIdx)),colJ,TRIM(INDEX(J$2:J4,rowIdx)),IF(OR(colI="",colJ=""),"",LET(leadNum,LEFT(colI,1),pairA1,MID(colJ,1,1),pairA2,MID(colJ,3,1),pairA3,MID(colJ,5,1),pairA4,MID(colJ,7,1),topStr,IF(E4="","",TEXT(E4,"00")),botStr,IF(F4="","",TEXT(F4,"00")),chkTop,AND(topStr<>"",OR(topStr=leadNum&pairA1,topStr=pairA1&leadNum,topStr=leadNum&pairA2,topStr=pairA2&leadNum,topStr=leadNum&pairA3,topStr=pairA3&leadNum,topStr=leadNum&pairA4,topStr=pairA4&leadNum)),chkBot,AND(botStr<>"",OR(botStr=leadNum&pairA1,botStr=pairA1&leadNum,botStr=leadNum&pairA2,botStr=pairA2&leadNum,botStr=leadNum&pairA3,botStr=pairA3&leadNum,botStr=leadNum&pairA4,botStr=pairA4&leadNum)),IF(AND(chkTop,chkBot),"☑️ บน("&topStr&"), ล่าง("&botStr&")",IF(chkTop,"☑️ บน("&topStr&")",IF(chkBot,"☑️ ล่าง("&botStr&")","")))))))', result: '' };
  r4.getCell(12).value = { formula: 'IF(AND(E4="",F4=""),"",LET(rowIdx,MATCH(2,INDEX(1/(B$2:B4<>""),0)),winSet,TRIM(INDEX(I$2:I4,rowIdx)),topStr,IF(E4="","",TEXT(E4,"00")),botStr,IF(F4="","",TEXT(F4,"00")),topA,LEFT(topStr,1),topB,RIGHT(topStr,1),botA,LEFT(botStr,1),botB,RIGHT(botStr,1),chkTop,AND(topStr<>"",topA<>topB,ISNUMBER(FIND(topA,winSet)),ISNUMBER(FIND(topB,winSet))),chkBot,AND(botStr<>"",botA<>botB,ISNUMBER(FIND(botA,winSet)),ISNUMBER(FIND(botB,winSet))),IF(AND(chkTop,chkBot),"☑️ บน("&topStr&"), ล่าง("&botStr&")",IF(chkTop,"☑️ บน("&topStr&")",IF(chkBot,"☑️ ล่าง("&botStr&")","")))))', result: '' };
  r4.getCell(13).value = { formula: 'IF(B4="","",SWITCH(TRIM(A4),"วันอาทิตย์","06-07-17-68","วันจันทร์","01-03-16-79","วันอังคาร","14-16-29-89","วันพุธ","02-15-29-36","วันพฤหัสบดี","13-14-24-57","วันศุกร์","01-03-06-12-59","วันเสาร์","03-14-15-48",""))', result: '' };
  r4.getCell(14).value = { formula: 'IF(AND(E4="",F4=""),"",LET(rowIdx,MATCH(2,INDEX(1/(B$2:B4<>""),0)),colM,TRIM(INDEX(M$2:M4,rowIdx)),IF(colM="","",LET(numA1,MID(colM,1,2),numA2,MID(colM,4,2),numA3,MID(colM,7,2),numA4,MID(colM,10,2),numA5,IF(LEN(colM)>=14,MID(colM,13,2),""),revA1,RIGHT(numA1,1)&LEFT(numA1,1),revA2,RIGHT(numA2,1)&LEFT(numA2,1),revA3,RIGHT(numA3,1)&LEFT(numA3,1),revA4,RIGHT(numA4,1)&LEFT(numA4,1),revA5,IF(numA5="","",RIGHT(numA5,1)&LEFT(numA5,1)),topStr,IF(E4="","",TEXT(E4,"00")),botStr,IF(F4="","",TEXT(F4,"00")),chkTop,AND(topStr<>"",OR(topStr=numA1,topStr=numA2,topStr=numA3,topStr=numA4,AND(numA5<>"",topStr=numA5),topStr=revA1,topStr=revA2,topStr=revA3,topStr=revA4,AND(revA5<>"",topStr=revA5))),chkBot,AND(botStr<>"",OR(botStr=numA1,botStr=numA2,botStr=numA3,botStr=numA4,AND(numA5<>"",botStr=numA5),botStr=revA1,botStr=revA2,botStr=revA3,botStr=revA4,AND(revA5<>"",botStr=revA5))),IF(AND(chkTop,chkBot),"☑️ บน("&topStr&"), ล่าง("&botStr&")",IF(chkTop,"☑️ บน("&topStr&")",IF(chkBot,"☑️ ล่าง("&botStr&")","")))))))', result: '' };
  r4.commit();

  await wb.xlsx.writeFile('c:/apps/lotto/Hanoi4.xlsx');
  console.log('Saved c:/apps/lotto/Hanoi4.xlsx');

  // Copy to all locations
  const targets = [
    'c:/apps/lotto/dist/Hanoi4.xlsx',
    'c:/apps/lotto/public/Hanoi4.xlsx',
    'c:/apps/lotto/downloaded_target_worker/Hanoi4.xlsx'
  ];

  for (const t of targets) {
    fs.copyFileSync('c:/apps/lotto/Hanoi4.xlsx', t);
    console.log('Copied to', t);
  }
}

updateHanoiExcel().catch(err => {
  console.error(err);
  process.exit(1);
});
