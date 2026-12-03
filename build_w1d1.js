/* Week 1 Day 1 checker (The Moves), SY2627 Term 3. Work shell with drag-to-the-paper (engine v1.6.0), like
   the Week 7 checkers: suggested work on parchment on the left, the question on the right, the f button for
   the Formula Box.
   Week 1 teaches only the two big moves (Nick, Nov 19): change sides, change signs (for + and −) and change
   sides, flip (for ×). Week 1's jobs are reading, symbols and symbol manipulation, and a look at Algebra 1
   skills without shame, so every problem is one move, read first:
     Read it  what is done to x? (tap; 4x is 4 times x, x/5 is x times 1/5, x − 3 is x + (−3))
     The move drag the moved line onto the paper (decoys: the sign left as it was, the wrong move, the flip
              that drops a sign, the number flipped the wrong way)
     Simplify x = ? (type it), then the check puts x back in.
   No class page or handout existed for this day when this was built (Dec 3, 2026): the problems and the
   wording are new and need Nick's review. Whole-number answers are exact. Every work line holds one relation.
   Run: node build_w1d1.js  -> checkers/week1-day1-the-moves.html */
const fs=require('fs');
function djb2(s){var v=5381;for(var i=0;i<s.length;i++){v=((v<<5)+v)+s.charCodeAt(i);v=v&v;}return v>>>0;}
const M='−',DOT='·';
const n=v=>v<0?M+(-v):String(v), pn=v=>v<0?'('+n(v)+')':n(v);

/* ---- step builders ---- */
function ch(label,ask,opts,i,nudge){
  if(new Set(opts).size!==opts.length) throw new Error(label+': duplicate options '+opts.join(' | '));
  return {tool:'choice',stack:true,label,ask,options:opts,ch:djb2(opts[i]),shuffle:true,nudges:[nudge]};}
function exact(label,a,traps,nudge){
  const t=[];
  (traps||[]).forEach(([v,msg])=>{ if(Math.abs(v-a)<0.01) throw new Error(label+': trap '+v+' equals the answer '+a); if(t.some(u=>u.near===v)) return; t.push({near:v,tol:0.005,msg});});
  return {tool:'numeric',label,answer:a,tol:0.005,closeBand:0,traps:t,nudges:[nudge]};}
function modelStep(cards){
  if(new Set(cards.map(c=>c.t)).size!==cards.length) throw new Error('duplicate move cards '+cards.map(c=>c.t).join(' | '));
  return {tool:'model',slot:'model',shuffle:true,label:'The move',ask:'Which line makes the move? Drag it onto your paper.',dropText:'Drag the move here',noun:'a move',
    cards:cards.map(c=>({t:c.t,why:c.why})),ch:djb2(cards[0].t)};
}

/* ---- suggested-work HTML: x in one ink, the number that changes sides in another ---- */
const X='<i class="ink-6">x</i>', G=v=>'<span class="ink-2">'+v+'</span>';
const FR=(t,b)=>'<span class="fr"><span>'+t+'</span><span>'+b+'</span></span>';
const BOXED=v=>'<span class="wk-box">'+v+'</span>';
const SIGNS='change sides, change signs', FLIP='change sides, flip';

/* one problem. kind: 'add' (x + a = c), 'mul' (a·x = c), 'over' (x/a = c). xRight: the x side is on the right. */
function prob(o){
  const {id,numLbl,kind,a,c,xRight,read,readNudge,decoys,traps}=o;
  const ans = kind==='add' ? c-a : kind==='mul' ? c/a : c*a;
  if(!Number.isInteger(ans)) throw new Error(id+': the answer is not a whole number');
  // the equation as printed and on paper
  const xsideT = kind==='add' ? 'x '+(a<0?M+' '+(-a):'+ '+a) : kind==='mul' ? n(a)+'x' : 'x/'+a;
  const xsideH = kind==='add' ? X+' '+(a<0?M+' '+G(-a):'+ '+G(a)) : kind==='mul' ? G(n(a))+X : FR(X,G(a));
  const eqT = xRight ? n(c)+' = '+xsideT : xsideT+' = '+n(c);
  // the move
  let moveT, moveH, note;
  if(kind==='add'){ note=SIGNS; moveT=n(c)+' + '+pn(-a); moveH=n(c)+' + '+G(pn(-a)); }
  else if(kind==='mul'){ note=FLIP; moveT='('+(a<0?M:'')+'1/'+Math.abs(a)+') '+DOT+' '+pn(c); moveH=(a<0?M:'')+G(FR('1',Math.abs(a)))+' '+DOT+' '+pn(c); }
  else { note=FLIP; moveT=a+' '+DOT+' '+pn(c); moveH=G(a)+' '+DOT+' '+pn(c); }
  const right={t:xRight?moveT+' = x':'x = '+moveT, why:note[0].toUpperCase()+note.slice(1)+': '+o.rightWhy};
  const cards=[right].concat(decoys.map(([t,why])=>({t:xRight?t+' = x':'x = '+t,why})));
  const pipeline=[
    ch('Read it','In '+eqT+', what is done to x?',read,0,readNudge),
    modelStep(cards),
    exact('Simplify. x = ?',ans,traps,'Do the arithmetic on the side without x. Then check: put your answer back in.')];
  const lines = xRight
    ? [{l:n(c),r:'= '+xsideH},{slot:'model',l:moveH,r:'= '+X,note,at:[1]},{l:BOXED(G2(ans)),r:'= '+X,at:[2]}]
    : [{l:xsideH,r:'= '+n(c)},{slot:'model',l:X,r:'= '+moveH,note,at:[1]},{l:'',r:'= '+BOXED(G2(ans)),at:[2]}];
  // check: put x back in
  const back = kind==='add' ? pn(ans)+' '+(a<0?M+' '+(-a):'+ '+a) : kind==='mul' ? n(a)+'('+n(ans)+')' : FR(n(ans),a);
  const check = xRight ? [{tag:'Check',l:n(c),r:'= '+back+' ✓'}] : [{tag:'Check',l:back,r:'= '+n(c)+' ✓'}];
  return {id,num:numLbl,prompt:'Solve '+eqT+'. Use one move.',given:[{v:eqT,k:'the equation'}],want:'x',pipeline,work:[{lines}],workCheck:check,_ans:ans};
}
function G2(v){ return '<span class="ink-6">'+n(v)+'</span>'; }

const ADDED=(a)=>a+' is added to x';
const P=[
 prob({id:'t1',numLbl:'T-1',kind:'add',a:7,c:12,
   read:['7 is added to x','x is multiplied by 7','7 is taken away from x'],readNudge:'x + 7 means 7 is added to x.',
   rightWhy:'+ 7 on the left moves over as + (−7).',
   decoys:[['12 + 7','The 7 changed sides, so its sign changes too: + 7 becomes + (−7).'],['(1/7) '+DOT+' 12','Flip is for multiplying. Here 7 is added: change sides, change signs.'],['7 + (−12)','x stays put. The 7 is the number that changes sides.']],
   traps:[[19,'Change sides, change signs: + 7 moves over as + (−7), not + 7.'],[-5,'12 + (−7): 12 is the bigger number, so the answer is positive.']]}),
 prob({id:'t2',numLbl:'T-2',kind:'add',a:-3,c:8,
   read:[M+'3 is added to x: x '+M+' 3 is x + ('+M+'3)','x is multiplied by '+M+'3','3 is added to x'],readNudge:'x '+M+' 3 is the same as x + ('+M+'3).',
   rightWhy:'+ ('+M+'3) on the left moves over as + 3.',
   decoys:[['8 + ('+M+'3)','The '+M+'3 changed sides, so its sign changes too: it becomes + 3.'],['('+M+'1/3) '+DOT+' 8','Flip is for multiplying. Here '+M+'3 is added: change sides, change signs.'],['3 + ('+M+'8)','x stays put. The 3 is the number that changes sides.']],
   traps:[[5,M+'3 moves over as + 3: change sides, change signs. x = 8 + 3.'],[-11,'8 + 3: both are positive, so the answer is positive.']]}),
 prob({id:'t3',numLbl:'T-3',kind:'mul',a:4,c:28,
   read:['x is multiplied by 4','4 is added to x','x is multiplied by 1/4'],readNudge:'4x means 4 times x. A number written right next to a letter multiplies it.',
   rightWhy:'4 multiplies x, so it moves over as its flip, 1/4.',
   decoys:[['28 + ('+M+'4)','4x is 4 times x, not x + 4. A multiplier changes sides with change sides, flip.'],['4 '+DOT+' 28','Changing sides flips it: 4 moves over as 1/4, not 4.'],['('+M+'1/4) '+DOT+' 28','Flip keeps the sign. 4 is positive, so it flips to 1/4.']],
   traps:[[24,'4 multiplies x: change sides, flip. Not change signs.'],[112,'Flip the 4 to 1/4: (1/4) '+DOT+' 28.'],[-7,'Flip keeps the sign: 4 flips to 1/4, still positive.']]}),
 prob({id:'t4',numLbl:'T-4',kind:'over',a:5,c:6,
   read:['x is multiplied by 1/5: x/5 is (1/5)x','x is multiplied by 5','5 is added to x'],readNudge:'x/5 means x over 5: x times 1/5.',
   rightWhy:'1/5 multiplies x, so it moves over as its flip, 5.',
   decoys:[['(1/5) '+DOT+' 6','x is already multiplied by 1/5. Its flip is 5.'],['6 + ('+M+'5)','x/5 is x times 1/5, not x + 5. Use change sides, flip.'],['('+M+'5) '+DOT+' 6','Flip keeps the sign. 1/5 is positive, so it flips to 5.']],
   traps:[[1.2,'x is multiplied by 1/5. Its flip is 5: x = 5 '+DOT+' 6.'],[1,'x/5 is x times 1/5. Use change sides, flip: x = 5 '+DOT+' 6.'],[11,'x/5 is x times 1/5, not x + 5.']]}),
 prob({id:'a1',numLbl:'A-1',kind:'add',a:9,c:2,
   read:['9 is added to x','x is multiplied by 9','2 is added to x'],readNudge:'Look at the side with x: x + 9 means 9 is added to x.',
   rightWhy:'+ 9 on the left moves over as + (−9).',
   decoys:[['2 + 9','The 9 changed sides, so its sign changes too: + 9 becomes + (−9).'],['(1/9) '+DOT+' 2','Flip is for multiplying. Here 9 is added: change sides, change signs.'],['9 + ('+M+'2)','x stays put. The 9 is the number that changes sides.']],
   traps:[[11,'+ 9 moves over as + (−9): x = 2 + (−9).'],[7,'Check the sign: 2 + (−9) goes past zero, below it.']]}),
 prob({id:'a2',numLbl:'A-2',kind:'add',a:-10,c:-6,xRight:true,
   read:[M+'10 is added to x: x '+M+' 10 is x + ('+M+'10)','x is multiplied by '+M+'10',M+'6 is added to x'],readNudge:'Look at the side with x: x '+M+' 10 is x + ('+M+'10). The '+M+'6 is on the other side.',
   rightWhy:'+ ('+M+'10) on the right moves over to the left as + 10.',
   decoys:[[M+'6 + ('+M+'10)','The '+M+'10 changed sides, so its sign changes too: it becomes + 10.'],['('+M+'1/10) '+DOT+' ('+M+'6)','Flip is for multiplying. Here '+M+'10 is added: change sides, change signs.'],['10 + 6','x stays put on the right, and the '+M+'6 stays on the left. Only the 10 changes sides.']],
   traps:[[-16,M+'10 moves over as + 10: '+M+'6 + 10.'],[16,M+'6 + 10: start at '+M+'6 and go up 10.'],[-4,'Check the sign: '+M+'6 + 10 ends above zero.']]}),
 prob({id:'a3',numLbl:'A-3',kind:'mul',a:3,c:-18,
   read:['x is multiplied by 3','3 is added to x','x is multiplied by '+M+'18'],readNudge:'3x means 3 times x.',
   rightWhy:'3 multiplies x, so it moves over as its flip, 1/3.',
   decoys:[[M+'18 + ('+M+'3)','3x is 3 times x, not x + 3. A multiplier changes sides with change sides, flip.'],['3 '+DOT+' ('+M+'18)','Changing sides flips it: 3 moves over as 1/3, not 3.'],['('+M+'1/3) '+DOT+' ('+M+'18)','Flip keeps the sign. 3 is positive, so it flips to 1/3.']],
   traps:[[6,'(1/3)('+M+'18): a positive times a negative is negative.'],[-21,'3 multiplies x: change sides, flip. Not change signs.'],[-54,'Flip the 3 to 1/3.']]}),
 prob({id:'a4',numLbl:'A-4',kind:'mul',a:-8,c:72,
   read:['x is multiplied by '+M+'8',M+'8 is added to x','x is multiplied by 8'],readNudge:M+'8x means '+M+'8 times x. The sign belongs to the number.',
   rightWhy:M+'8 multiplies x, so it moves over as its flip, '+M+'1/8. Flip keeps the sign.',
   decoys:[['(1/8) '+DOT+' 72','Flip keeps the sign: '+M+'8 flips to '+M+'1/8. Change signs is only for + and '+M+'.'],['72 + 8',M+'8x is '+M+'8 times x, not x + ('+M+'8). Use change sides, flip.'],['('+M+'8) '+DOT+' 72','Changing sides flips it: '+M+'8 moves over as '+M+'1/8.']],
   traps:[[9,'Flip keeps the sign: '+M+'8 flips to '+M+'1/8, and ('+M+'1/8) '+DOT+' 72 is negative.'],[80,M+'8 multiplies x: change sides, flip. Not change signs.'],[-576,'Flip the '+M+'8 to '+M+'1/8.']]})];

/* ---- build-time guards ---- */
const ANSWERS=P.map(p=>[p.id,p._ans]); P.forEach(p=>delete p._ans);
if(new Set(ANSWERS.map(a=>a[1])).size!==ANSWERS.length) throw new Error('two problems share an answer');
P.forEach(p=>{
  p.pipeline.forEach(s=>{ if(s.tool==='numeric') s.traps.forEach(t=>{ if(Math.abs(t.near-s.answer)<=s.tol+t.tol) throw new Error(p.id+': trap '+t.near+' overlaps the answer'); }); });
  p.work.forEach(g=>g.lines.map(L=>L.at).forEach(at=>{ if(at && !p.pipeline[at[0]]) throw new Error(p.id+': work gate '+at+' has no step'); }));
});
P.forEach(p=>p.work.concat([{lines:p.workCheck}]).forEach(g=>g.lines.forEach(L=>{
  if(L.r==null) return; const rel=(L.r.replace(/<[^>]*>/g,'').match(/[=≈]/g)||[]).length;
  if(rel!==1) throw new Error(p.id+': a work line holds '+rel+' relations: '+L.r); })));
const txt=JSON.stringify(P);
['subtract','divide'].forEach(wd=>{ if(new RegExp('\\b'+wd,'i').test(txt)) throw new Error('uses "'+wd+'"'); });

const REF='<div class="ref-row"><div class="ref-cell"><div class="rc-t">Change sides, change signs</div><div class="rc-s" style="font-size:.82rem">for + and '+M+'<br>x + 4 = '+M+'1 &nbsp;→&nbsp; x = '+M+'1 + ('+M+'4)</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Change sides, flip</div><div class="rc-s" style="font-size:.82rem">for ×<br>5x = 35 &nbsp;→&nbsp; x = (1/5) '+DOT+' 35</div></div></div>'+
 '<div class="ref-row" style="margin-top:8px"><div class="ref-cell"><div class="rc-t">Reading symbols</div><div class="rc-s" style="font-size:.78rem">4x is 4 times x<br>x/5 is x times 1/5<br>x '+M+' 3 is x + ('+M+'3)</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Flip keeps the sign</div><div class="rc-s" style="font-size:.78rem">'+M+'8 flips to '+M+'1/8<br>1/5 flips to 5</div></div></div>'+
 '<div class="ref-note">Only the number that changes sides changes. x stays where it is. When you are done, check: put your answer back in for x and see that both sides match.</div>';

const page=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Week 1, Day 1 — The Moves Checker</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Kalam:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/styles.css">
</head>
<body>
<header class="hdr">
  <div class="hdr-left"><a class="hdr-back" href="../index.html">&larr; All Checkers</a><h1>The Moves</h1><div class="sub">Week 1 · Day 1 — Learning Lab</div></div>
  <div class="hdr-dots" id="hdrDots"></div>
</header>
<main class="main wide" id="main"><noscript><p>This checker needs JavaScript. Work the problems on paper and check with your teacher.</p></noscript></main>

<script src="../js/checker-kit.js"></script>
<script src="../js/tool-drag.js"></script>
<script>
/* Week 1 Day 1 Learning Lab (The Moves). Work shell: suggested work on parchment on the left fills in as
   each step is checked; the question is on the right; the f button opens the Formula Box. Read what is done
   to x, drag in the line that makes the move (change sides, change signs; change sides, flip), then simplify.
   Choice and drag answers are djb2 hashes. */
K.run(${JSON.stringify(P,null,1)}, { layout:'work', reference:${JSON.stringify(REF)} });
</script>
</body>
</html>
`;
fs.writeFileSync('checkers/week1-day1-the-moves.html',page);
console.log('ok',page.length,JSON.stringify(ANSWERS));
