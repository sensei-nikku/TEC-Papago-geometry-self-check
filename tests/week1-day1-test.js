/* Week 1 Day 1 Learning Lab (The Moves), SY2627 Term 3, on the work shell with drag-to-the-paper: read what
   is done to x, drag in the moved line, simplify. Straight answers complete every problem; decoy moves say
   why; named traps fire; the paper waits for each step; work lines hold one relation; the check puts x back
   in; no "subtract"/"divide"; the Term 3 page links it.
   Run: node tests/week1-day1-test.js */
const fs=require('fs'),path=require('path');
const {JSDOM}=require(path.join(__dirname,'..','node_modules','jsdom'));
const root=path.join(__dirname,'..');
function A(c,m){if(!c){console.log('FAIL:',m);process.exit(1)}console.log('ok:',m);}
const FILE='week1-day1-the-moves.html';
const SRC=fs.readFileSync(path.join(root,'checkers',FILE),'utf8');
function boot(){
  const dom=new JSDOM('<!DOCTYPE html><body><div id="hdrDots"></div><main id="main"></main></body>',{runScripts:'dangerously'});
  const w=dom.window; w.scrollTo=()=>{}; w.HTMLElement.prototype.scrollIntoView=function(){};
  ['js/checker-kit.js','js/tool-drag.js'].forEach(f=>w.eval(fs.readFileSync(path.join(root,f),'utf8')));
  const s=SRC.split('<script>'); w.eval(s[s.length-1].split('</script>')[0]);
  return w;
}
function stepOf(w,pid,code){return w.K._S()[pid].steps[code];}
function enter(w,pid,code,a){const st=stepOf(w,pid,code);
  if(a&&a.c!==undefined){const i=st.options.indexOf(a.c); if(i<0) throw new Error(pid+' no option '+a.c+' in '+st.options.join(' | ')); w.K.act(pid,code,'pick',i); w.K.act(pid,code,'check'); return;}
  w.K.input(pid,code,a); w.K.act(pid,code,'check');}
const PROB={}; JSON.parse(SRC.match(/K\.run\((\[[\s\S]*?\]), \{ layout/)[1]).forEach(p=>PROB[p.id]=p);
const card=(pid,t)=>{const i=PROB[pid].pipeline[1].cards.findIndex(c=>c.t===t); if(i<0) throw new Error(pid+' no card '+t); return i;};
const drop=(w,pid,t)=>w.K.act(pid,1,'drop',{card:card(pid,t),zone:'model'});
const ids=['t1','t2','t3','t4','a1','a2','a3','a4'];
const go=pid=>{const w=boot(); w.K.navTo(ids.indexOf(pid)); return w;};
const workText=w=>w.document.getElementById('ckWork').textContent.replace(/\s+/g,' ');
const oneRel=w=>[...w.document.querySelectorAll('#ckWork .wk-ln.eq .wk-r')].every(e=>(e.textContent.match(/[=≈]/g)||[]).length===1);
const fb=w=>{const f=w.document.querySelectorAll('#ckQ .fb'); return f.length?f[f.length-1].textContent:'';};

let w=boot();
A(w.K.layout()==='work','work shell (paper on the left, question on the right)');
A(w.document.getElementById('hdrDots').textContent==='T-1T-2T-3T-4A-1A-2A-3A-4','8 problems');

const READ={t1:'7 is added to x',t2:'−3 is added to x: x − 3 is x + (−3)',t3:'x is multiplied by 4',t4:'x is multiplied by 1/5: x/5 is (1/5)x',
  a1:'9 is added to x',a2:'−10 is added to x: x − 10 is x + (−10)',a3:'x is multiplied by 3',a4:'x is multiplied by −8'};
const MOVE={t1:'x = 12 + (−7)',t2:'x = 8 + 3',t3:'x = (1/4) · 28',t4:'x = 5 · 6',a1:'x = 2 + (−9)',a2:'−6 + 10 = x',a3:'x = (1/3) · (−18)',a4:'x = (−1/8) · 72'};
const ANS={t1:'5',t2:'11',t3:'7',t4:'30',a1:'-7',a2:'4',a3:'-6',a4:'-9'};
ids.forEach(pid=>{const ww=go(pid);
  A(!workText(ww).includes('change sides'),pid+': the move is not on the paper before any step');
  enter(ww,pid,0,{c:READ[pid]}); A(ww.K._S()[pid].stepIdx===1,pid+': reading it settles step 1');
  drop(ww,pid,MOVE[pid]); A(/change sides/.test(workText(ww)) && ww.K._S()[pid].stepIdx===2,pid+': the move goes on the paper with its name');
  enter(ww,pid,2,ANS[pid]);
  A(ww.K._S()[pid].done,pid+': straight answers -> Complete');
  A(oneRel(ww),pid+': every work line holds one relation');
  A(workText(ww).includes('✓'),pid+': the check puts x back in');});
// the move names
{const ww=go('t3'); enter(ww,'t3',0,{c:READ.t3}); drop(ww,'t3',MOVE.t3); A(workText(ww).includes('change sides, flip'),'t3: a multiplier -> change sides, flip');}
{const ww=go('t1'); enter(ww,'t1',0,{c:READ.t1}); drop(ww,'t1',MOVE.t1); A(workText(ww).includes('change sides, change signs'),'t1: an added number -> change sides, change signs');}

// a wrong reading says what the symbols mean
{const ww=go('t3'); enter(ww,'t3',0,{c:'4 is added to x'}); A(/4 times x/.test(fb(ww)),'t3: 4x read as + 4 -> "4 times x"');}
{const ww=go('t4'); enter(ww,'t4',0,{c:'x is multiplied by 5'}); A(/x times 1\/5/.test(fb(ww)),'t4: x/5 read as × 5 -> "x times 1/5"');}
// decoy moves say why
const DEC=[['t1','x = 12 + 7','sign changes too'],['t1','x = (1/7) · 12','Flip is for multiplying'],['t3','x = 4 · 28','flips it'],['t4','x = (1/5) · 6','Its flip is 5'],
  ['a4','x = (1/8) · 72','Flip keeps the sign'],['a2','−6 + (−10) = x','sign changes too'],['a3','x = (−1/3) · (−18)','Flip keeps the sign']];
DEC.forEach(([pid,t,msg])=>{const ww=go(pid); enter(ww,pid,0,{c:READ[pid]}); drop(ww,pid,t); A(fb(ww).includes(msg),pid+': '+t+' -> "'+msg+'"');});
// named traps on the answer
const TRAP=[['t1','19','not + 7'],['t2','5','+ 3'],['t3','24','Not change signs'],['t3','112','Flip the 4'],['t4','1.2','Its flip is 5'],
  ['a1','11','+ (−9)'],['a2','-16','+ 10'],['a3','6','negative'],['a4','9','Flip keeps the sign']];
TRAP.forEach(([pid,v,msg])=>{const ww=go(pid); enter(ww,pid,0,{c:READ[pid]}); drop(ww,pid,MOVE[pid]); enter(ww,pid,2,v);
  A(!ww.K._S()[pid].done && fb(ww).includes(msg),pid+': '+v+' -> "'+msg+'"');});

A(!/\bsubtract|\bdivide/i.test(SRC),'no "subtract" or "divide"');
const hub=fs.readFileSync(path.join(root,'terms/sy2627-term3.html'),'utf8');
A(!hub.includes(FILE),'Term 3 page does not link this checker (Dec 1 plan, not used)');
console.log('ALL PASS');
