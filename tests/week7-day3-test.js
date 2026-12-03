/* Week 7 Day 3 Learning Lab (Volume of Spheres and Composite Solids), SY2627 Term 3, on the work shell with
   drag-to-the-paper: label the sketch, drag in the model, find r from a width, substitute and answer in one go.
   Straight answers complete every problem; decoy labels and models say why; named traps fire; ladders walk to
   the end; work lines hang one = per line; the work never runs ahead; no "subtract"/"divide"; the Term 3 page
   links it. Run: node tests/week7-day3-test.js */
const fs=require('fs'),path=require('path');
const {JSDOM}=require(path.join(__dirname,'..','node_modules','jsdom'));
const root=path.join(__dirname,'..');
function A(c,m){if(!c){console.log('FAIL:',m);process.exit(1)}console.log('ok:',m);}
const FILE='week7-day3-spheres-composite.html';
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

const LABELS={t1:{r:'r = 7 cm',V:'V = ?'}, t2:{d:'d = 18 cm',V:'V = ?'}, t3:{r:'r = 5 in',V:'V = ?'},
  t4:{r:'r = 3 cm',h1:'h₁ = 10 cm',h2:'h₂ = 4 cm',V:'V = ?'}, a1:{d:'d = 24 cm',V:'V = ?'},
  a2:{front:'l = 8 cm',back:'w = 8 cm',h:'h = 5 cm',r:'r = 3 cm',V:'V = ?'}, a3:{r:'r = 3 m',h:'h = 10 m',V:'V = ?'}, a4:{r:'r = 3 mm',h:'h = 12 mm',V:'V = ?'}};
const SP='V = (4/3)πr³';
const MODEL={t1:SP,t2:SP,t3:'V = (1/2)(4/3)πr³',t4:'V = πr²h₁ + (1/3)πr²h₂',a1:SP,a2:'V = lwh − πr²h',a3:'V = πr²h + (1/2)(4/3)πr³',a4:'V = πr²h + (4/3)πr³'};
const REST={t1:['1436.76'],t2:['9','3053.63'],t3:['261.8'],t4:['320.44'],a1:['12','7238.23'],a2:['178.63'],a3:['339.29'],a4:['452.39']};
const labelAll=(w,pid)=>Object.entries(LABELS[pid]).forEach(([z,t])=>drop(w,pid,0,t,z));
const model=(w,pid)=>drop(w,pid,1,MODEL[pid],'model');
const upTo=(w,pid,si)=>{labelAll(w,pid); model(w,pid); for(let i=2;i<si;i++) enter(w,pid,i,REST[pid][i-2]);};

ids.forEach(pid=>{const ww=go(pid);
  A(!/≈/.test(workText(ww)),pid+': no answers on the paper before any step');
  upTo(ww,pid,2); A(!workText(ww).includes('≈'),pid+': the paper waits for the answer');
  REST[pid].forEach((v,i)=>enter(ww,pid,2+i,v));
  A(ww.K._S()[pid].done,pid+': straight answers -> Complete');
  A(hanging(ww),pid+': every work line hangs one relation');
  A(workText(ww).includes('✓'),pid+': the check line shows when done');});
// the 3-for-π estimate is on the right side of the answer
{const ww=go('a2'); upTo(ww,'a2',2); enter(ww,'a2',2,'178.63'); A(/185, a little over 178.63/.test(workText(ww)),'a2: with a hole taken away, 3 for π lands a little over');}

// decoy labels and models say why
{const ww=go('t2'); drop(ww,'t2',0,'r = 18 cm','d'); A(/r is half of it/.test(fb(ww)),'t2: the width as r -> "r is half of it"');}
{const ww=go('t4'); drop(ww,'t4',0,'h₁ = 14 cm','h1'); A(/own height/.test(fb(ww)),'t4: the whole height for the cylinder -> each part its own height');}
{const ww=go('a4'); drop(ww,'a4',0,'h = 18 mm','h'); A(/whole length/.test(fb(ww)),'a4: the whole length as h -> says why');}
{const ww=go('t1'); labelAll(ww,'t1'); drop(ww,'t1',1,'V = (4/3)πr²','model'); A(/r³/.test(fb(ww)),'t1: r² model -> needs r³');}
{const ww=go('t1'); labelAll(ww,'t1'); drop(ww,'t1',1,'V = 4πr²','model'); A(/covers/.test(fb(ww)),'t1: 4πr² -> covers');}
{const ww=go('t3'); labelAll(ww,'t3'); drop(ww,'t3',1,SP,'model'); A(/whole ball/.test(fb(ww)),'t3: the whole ball for a bowl -> says half');}
{const ww=go('t4'); labelAll(ww,'t4'); drop(ww,'t4',1,'V = πr²h₁ − (1/3)πr²h₂','model'); A(/add it/.test(fb(ww)),'t4: take away the cone -> add it');}
{const ww=go('a2'); labelAll(ww,'a2'); drop(ww,'a2',1,'V = lwh + πr²h','model'); A(/take its volume away/.test(fb(ww)),'a2: adding the hole -> take it away');}
{const ww=go('a4'); labelAll(ww,'a4'); drop(ww,'a4',1,'V = πr²h + (1/2)(4/3)πr³','model'); A(/each end/.test(fb(ww)),'a4: one end only -> one on each end');}

// named traps on the answer
const TRAP=[['t1',2,'1077.57','Keep the 4/3'],['t1',2,'205.25','r³'],['t1',2,'1436.03','π key'],['t2',3,'24429.02','not the width'],['t3',2,'523.6','whole ball'],
  ['t4',2,'395.84','1/3'],['t4',2,'207.35','own part'],['t4',2,'245.04','add it'],['a2',2,'461.37','taken out'],['a2',2,'272.88','no 1/3'],['a2',2,'93.81','as long as'],
  ['a3',2,'395.84','half a ball'],['a4',2,'395.84','each end'],['a4',2,'565.49','not two'],['a4',2,'622.04','cylinder part only']];
TRAP.forEach(([pid,si,v,msg])=>{const ww=go(pid); upTo(ww,pid,si); enter(ww,pid,si,v);
  A(!stepOf(ww,pid,si).done && fb(ww).includes(msg),pid+': '+v+' -> "'+msg+'"');});

// ladders: a miss opens substitute -> answer
const LAD={t1:[[2,[{c:'V = (4/3)π(7³)'},'1436.76']]], t2:[[2,null],[3,[{c:'V = (4/3)π(9³)'},'3053.63']]],
  t4:[[2,[{c:'V = π(3²)(10) + (1/3)π(3²)(4)'},'320.44']]], a2:[[2,[{c:'V = (8)(8)(5) − π(3²)(5)'},'178.63']]], a4:[[2,[{c:'V = π(3²)(12) + (4/3)π(3³)'},'452.39']]]};
Object.keys(LAD).forEach(pid=>{const ww=go(pid); labelAll(ww,pid); model(ww,pid);
  LAD[pid].forEach(([si,rungs])=>{
    if(!rungs){ enter(ww,pid,si,REST[pid][si-2]); return; }
    enter(ww,pid,si,'1'); A(ww.K._S()[pid].steps[si].exp===true,pid+' step '+si+': a miss opens the plan');
    rungs.forEach((a,j)=>enter(ww,pid,si*1000+1000+j+1,a));});
  A(ww.K._S()[pid].done,pid+': walking the plan completes the problem');});

A(!/\bsubtract|\bdivide/i.test(SRC),'no "subtract" or "divide"');
const hub=fs.readFileSync(path.join(root,'terms/sy2627-term3.html'),'utf8');
A(!hub.includes(FILE),'Term 3 page does not link this checker (Dec 1 plan, not used)');
console.log('ALL PASS');
