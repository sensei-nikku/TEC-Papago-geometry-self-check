/* Week 7 Day 1 Learning Lab (Volume of Prisms and Cylinders), SY2627 Term 3, on the work shell with
   drag-to-the-paper: label the sketch, drag in the model, find B or r, solve for h with letters, answer.
   Straight answers complete every problem; decoy labels and models say why; named traps fire; ladders walk
   to the end; work lines hang one = per line; the work never runs ahead; the letter swap on a box base works;
   no "subtract"/"divide"; the Term 3 page links it.
   Run: node tests/week7-day1-test.js */
const fs=require('fs'),path=require('path');
const {JSDOM}=require(path.join(__dirname,'..','node_modules','jsdom'));
const root=path.join(__dirname,'..');
function A(c,m){if(!c){console.log('FAIL:',m);process.exit(1)}console.log('ok:',m);}
const FILE='week7-day1-prisms-cylinders.html';
const SRC=fs.readFileSync(path.join(root,'checkers',FILE),'utf8');
function boot(){
  const dom=new JSDOM('<!DOCTYPE html><body><div id="hdrDots"></div><main id="main"></main></body>',{runScripts:'dangerously'});
  const w=dom.window; w.scrollTo=()=>{}; w.HTMLElement.prototype.scrollIntoView=function(){};
  ['js/checker-kit.js','js/tool-drag.js'].forEach(f=>w.eval(fs.readFileSync(path.join(root,f),'utf8')));
  const s=SRC.split('<script>'); w.eval(s[s.length-1].split('</script>')[0]);
  return w;
}
function stepOf(w,pid,code){const S=w.K._S()[pid];return code>=1000?S.steps[Math.floor(code/1000)-1].subs[code%1000-1]:S.steps[code];}
function enter(w,pid,code,a){const st=stepOf(w,pid,code);
  if(a&&a.c!==undefined){const i=st.options.indexOf(a.c); if(i<0) throw new Error(pid+' no option '+a.c+' in '+st.options.join(' | ')); w.K.act(pid,code,'pick',i); w.K.act(pid,code,'check'); return;}
  w.K.input(pid,code,a); w.K.act(pid,code,'check');}
const PROB={}; JSON.parse(SRC.match(/K\.run\((\[[\s\S]*?\]), \{ layout/)[1]).forEach(p=>PROB[p.id]=p);
const card=(pid,si,t)=>{const i=PROB[pid].pipeline[si].cards.findIndex(c=>c.t===t); if(i<0) throw new Error(pid+' no card '+t); return i;};
const drop=(w,pid,si,t,zone)=>w.K.act(pid,si,'drop',{card:card(pid,si,t),zone});
const ids=['t1','t2','t3','t4','a1','a2','a3','a4'];
const go=pid=>{const w=boot(); w.K.navTo(ids.indexOf(pid)); return w;};
const workText=w=>w.document.getElementById('ckWork').textContent.replace(/\s+/g,' ');
const hanging=w=>[...w.document.querySelectorAll('#ckWork .wk-ln.eq .wk-r')].every(e=>(e.textContent.match(/[=≈]/g)||[]).length===1);
const fb=w=>{const f=w.document.querySelectorAll('#ckQ .fb'); return f.length?f[f.length-1].textContent:'';};

let w=boot();
A(w.K.layout()==='work','work shell (paper on the left, question on the right)');
A(w.document.getElementById('hdrDots').textContent==='T-1T-2T-3T-4A-1A-2A-3A-4','8 problems');
A(SRC.includes('Kalam') && SRC.includes('tool-drag.js'),'parchment font and the drag tools load');

const LABELS={t1:{front:'l = 7 cm',back:'w = 5 cm',h:'h = 4 cm',V:'V = ?'}, t2:{r:'r = 4 in',h:'h = 10 in',V:'V = ?'},
  t3:{d:'d = 8 cm',h:'h = 11 cm',V:'V = ?'}, t4:{front:'l = 9 cm',back:'w = 5 cm',h:'h = ?',V:'V = 360 cm³'},
  a1:{r:'r = 5 cm',h:'h = 9 cm',V:'V = ?'}, a2:{front:'l = 50 cm',back:'w = 30 cm',h:'h = 30 cm',V:'V = ?'},
  a3:{r:'r = 6 cm',h:'h = ?',V:'V = 2000 cm³'}, a4:{d:'d = 6 m',h:'h = 1.2 m',V:'V = ?'}};
const BOX='V = Bh', CAN='V = πr²h';
const MODEL={t1:BOX,t2:CAN,t3:CAN,t4:BOX,a1:CAN,a2:BOX,a3:CAN,a4:CAN};
const HB='h = V/B', HC='h = V/(πr²)';
const REST={t1:['35','140'],t2:['502.65'],t3:['4','552.92'],t4:['45',{c:HB},'8'],a1:['706.86'],a2:['1500','45000','45'],a3:[{c:HC},'17.68'],a4:['3','33.93']};
const labelAll=(w,pid)=>Object.entries(LABELS[pid]).forEach(([z,t])=>drop(w,pid,0,t,z));
const model=(w,pid)=>drop(w,pid,1,MODEL[pid],'model');
const upTo=(w,pid,si)=>{labelAll(w,pid); model(w,pid); for(let i=2;i<si;i++) enter(w,pid,i,REST[pid][i-2]);};

ids.forEach(pid=>{const ww=go(pid);
  A(!/[≈]/.test(workText(ww)) && !workText(ww).includes('cm³ ✓'),pid+': no answers on the paper before any step');
  upTo(ww,pid,2); REST[pid].forEach((v,i)=>enter(ww,pid,2+i,v));
  A(ww.K._S()[pid].done,pid+': straight answers -> Complete');
  A(hanging(ww),pid+': every work line hangs one relation');
  A(workText(ww).includes('✓'),pid+': the check line shows when done');});

// the paper waits for each step
{const ww=go('t4'); upTo(ww,'t4',3); A(workText(ww).includes('45') && !/h = 8|8 cm/.test(workText(ww)),'t4: B shows after 5a, h does not');
 enter(ww,'t4',3,{c:HB}); A(workText(ww).includes('change sides, flip') && !workText(ww).includes('8 cm'),'t4: the flip shows after 5b, the answer does not');}
// a box's l and w may go either way round, never the same letter twice
{const ww=go('t1'); drop(ww,'t1',0,'w = 7 cm','front'); drop(ww,'t1',0,'w = 5 cm','back'); A(/already on the other side/.test(fb(ww)),'t1: w on both base edges -> "already on the other side"');
 drop(ww,'t1',0,'l = 5 cm','back'); drop(ww,'t1',0,'h = 4 cm','h'); drop(ww,'t1',0,'V = ?','V'); model(ww,'t1'); enter(ww,'t1',2,'35');
 A(/= 5 · 7/.test(workText(ww)),'t1: swapped letters: lw is written 5 · 7 (l = 5, w = 7)'); enter(ww,'t1',3,'140'); A(ww.K._S().t1.done,'t1: the swapped letters still complete');}

// decoy labels and models say why
{const ww=go('t3'); drop(ww,'t3',0,'r = 8 cm','d'); A(/r is half of it/.test(fb(ww)),'t3: the width as r -> "r is half of it"');}
{const ww=go('a1'); drop(ww,'a1',0,'h = 12 cm','h'); A(/Cavalieri/.test(fb(ww)),'a1: the slanted side as h -> Cavalieri');}
{const ww=go('a3'); drop(ww,'a3',0,'V = 2 cm³','V'); A(/1 L = 1000/.test(fb(ww)),'a3: 2 L left as 2 cm³ -> 1 L = 1000 cm³');}
{const ww=go('t4'); drop(ww,'t4',0,'S = 360 cm²','V'); A(/square units/.test(fb(ww)),'t4: the volume as S -> square units');}
{const ww=go('t2'); labelAll(ww,'t2'); drop(ww,'t2',1,'V = (1/3)πr²h','model'); A(/cone/.test(fb(ww)),'t2: the cone model -> says cone');}
{const ww=go('t2'); labelAll(ww,'t2'); drop(ww,'t2',1,'V = 2πrh','model'); A(/label around the side/.test(fb(ww)),'t2: 2πrh -> the label around the side');}
{const ww=go('t1'); labelAll(ww,'t1'); drop(ww,'t1',1,'V = (1/3)Bh','model'); A(/pyramid/.test(fb(ww)),'t1: (1/3)Bh -> pyramid');}

// named traps
const TRAP=[['t2',2,'502.4','π key'],['t2',2,'125.66','Power first'],['t2',2,'167.55','No 1/3'],['t3',3,'2211.68','all the way across'],
  ['a1',2,'942.48','slanted side'],['t4',3,{c:'h = V · B'},null],['t4',4,'315','change sides, flip'],['t4',4,'0.125','Flip B, not V'],
  ['a3',3,'106.1','Power first'],['a3',3,'0.02','Change 2 L'],['a2',4,'45000000','fewer of them'],['t1',3,'39','times']];
TRAP.forEach(([pid,si,v,msg])=>{const ww=go(pid); upTo(ww,pid,si); enter(ww,pid,si,v);
  if(msg===null){ A(ww.K._S()[pid].steps[si].exp===true,pid+': a wrong letters line opens the plan'); return; }
  A(!stepOf(ww,pid,si).done && fb(ww).includes(msg),pid+': '+v+' -> "'+msg+'"');});

// ladders
const LAD={t2:[[2,'1',[{c:'V = π(4²)(10)'},'502.65']]],
  t4:[[2,'1',['45']],[3,{c:'h = V − B'},[{c:'h is multiplied by B'},{c:HB}]],[4,'1',[{c:'h = 360/45'},'8']]],
  a3:[[2,{c:'h = V/(πr)'},[{c:'h is multiplied by πr²'},{c:HC}]],[3,'1',[{c:'h = 2000/(π(6²))'},'17.68']]],
  a4:[[2,'1',[]],[3,'1',[{c:'V = π(3²)(1.2)'},'33.93']]]};
Object.keys(LAD).forEach(pid=>{const ww=go(pid); labelAll(ww,pid); model(ww,pid);
  LAD[pid].forEach(([si,wrong,rungs])=>{
    if(!rungs.length || stepOf(ww,pid,si).sub===undefined && !PROB[pid].pipeline[si].sub){ enter(ww,pid,si,REST[pid][si-2]); return; }
    enter(ww,pid,si,wrong); A(ww.K._S()[pid].steps[si].exp===true,pid+' step '+si+': a miss opens the plan');
    rungs.forEach((a,j)=>enter(ww,pid,si*1000+1000+j+1,a));});
  A(ww.K._S()[pid].done,pid+': walking the plan completes the problem');});

A(!/\bsubtract|\bdivide/i.test(SRC),'no "subtract" or "divide"');
const hub=fs.readFileSync(path.join(root,'terms/sy2627-term3.html'),'utf8');
A(!hub.includes(FILE),'Term 3 page does not link this checker (Dec 1 plan, not used)');
console.log('ALL PASS');
