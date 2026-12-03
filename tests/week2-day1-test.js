/* Week 2 Day 1 Learning Lab (Translations), SY2627 Term 3, on the work shell with drag-to-the-paper:
   label the slide, drag in the rule, substitute and simplify. Straight answers complete every problem;
   decoy labels and rules say why; named traps fire; the ladder walks 5, 6a, 6b to the end; work lines hold
   one relation; the work never runs ahead; no "subtract"/"divide"; the Term 3 page links it.
   Run: node tests/week2-day1-test.js */
const fs=require('fs'),path=require('path');
const {JSDOM}=require(path.join(__dirname,'..','node_modules','jsdom'));
const root=path.join(__dirname,'..');
function A(c,m){if(!c){console.log('FAIL:',m);process.exit(1)}console.log('ok:',m);}
const FILE='week2-day1-translations.html';
const SRC=fs.readFileSync(path.join(root,'checkers',FILE),'utf8');
function boot(){
  const dom=new JSDOM('<!DOCTYPE html><body><div id="hdrDots"></div><main id="main"></main></body>',{runScripts:'dangerously'});
  const w=dom.window; w.scrollTo=()=>{}; w.HTMLElement.prototype.scrollIntoView=function(){};
  ['js/checker-kit.js','js/tool-drag.js','js/tool-point.js'].forEach(f=>w.eval(fs.readFileSync(path.join(root,f),'utf8')));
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
const oneRel=w=>[...w.document.querySelectorAll('#ckWork .wk-ln.eq .wk-r')].every(e=>(e.textContent.match(/[=≈↦]/g)||[]).length===1);
const fb=w=>{const f=w.document.querySelectorAll('#ckQ .fb'); return f.length?f[f.length-1].textContent:'';};

let w=boot();
A(w.K.layout()==='work','work shell (paper on the left, question on the right)');
A(w.document.getElementById('hdrDots').textContent==='T-1T-2T-3T-4A-1A-2A-3A-4','8 problems');
A(SRC.includes('Kalam') && SRC.includes('tool-drag.js') && SRC.includes('tool-point.js'),'parchment font, drag tools and the point tool load');

const P='′', R='(x, y) ↦ (x + a, y + b)';
const LABELS={t1:{start:'P(1, 4)',end:'P'+P+' = ?',a:'a = 5',b:'b = −3'}, t2:{start:'Q(−2, 3)',end:'Q'+P+' = ?',a:'a = 4',b:'b = 2'},
  t3:{start:'R(3, −1)',end:'R'+P+' = ?',a:'a = −6',b:'b = 5'}, t4:{start:'K(−1, −2)',end:'K'+P+' = ?',a:'a = −3',b:'b = 7'},
  a1:{start:'S(0, −4)',end:'S'+P+' = ?',a:'a = −2',b:'b = −3'}, a2:{start:'H(4, 6)',end:'H'+P+' = ?',a:'a = 2',b:'b = −9'},
  a3:{start:'W(−5, −1)',end:'W'+P+' = ?',a:'a = 7',b:'b = −4'}, a4:{start:'△DEF',end:'△D'+P+'E'+P+'F'+P+' = ?',a:'a = 4',b:'b = −5'}};
const ANS={t1:['(6, 1)'],t2:['(2, 5)'],t3:['(-3, 4)'],t4:['(-4, 5)'],a1:['(-2, -7)'],a2:['(6, -3)'],a3:['(2, -5)'],a4:['(1, -4)','(4, -4)','(1, -1)']};
const labelAll=(w,pid)=>Object.entries(LABELS[pid]).forEach(([z,t])=>drop(w,pid,0,t,z));
const model=(w,pid)=>drop(w,pid,1,R,'model');
ids.forEach(pid=>{const ww=go(pid);
  A(!/= [−\d]/.test(workText(ww)),pid+': no answers on the paper before any step');
  labelAll(ww,pid); A(ww.K._S()[pid].stepIdx===1,pid+': the four labels settle the sketch');
  model(ww,pid); A(ww.K._S()[pid].stepIdx===2,pid+': the rule settles step 2');
  A(!workText(ww).includes(ANS[pid][0].replace('-','−')),pid+': the image is not on the paper yet');
  ANS[pid].forEach((v,i)=>enter(ww,pid,2+i,v));
  A(ww.K._S()[pid].done,pid+': straight answers -> Complete');
  A(oneRel(ww),pid+': every work line holds one relation');
  A(workText(ww).includes('✓'),pid+': the check line shows when done');});

// decoy labels and rules say why
{const ww=go('t1'); drop(ww,'t1',0,'a = −3','a'); A(/That is b/.test(fb(ww)),'t1: b written as a -> "That is b"');}
{const ww=go('t1'); drop(ww,'t1',0,'P'+P+'(1, 4)','start'); A(/no prime/.test(fb(ww)),'t1: the start written with a prime -> says why');}
{const ww=go('t4'); drop(ww,'t4',0,'a = 3','a'); A(/Left is negative/.test(fb(ww)),'t4: 3 left as a = 3 -> "Left is negative"');}
{const ww=go('a2'); drop(ww,'a2',0,'b = 9','b'); A(/Down is negative/.test(fb(ww)),'a2: 9 down as b = 9 -> "Down is negative"');}
{const ww=go('t2'); labelAll(ww,'t2'); drop(ww,'t2',1,'(x, y) ↦ (x + b, y + a)','model'); A(/swaps/.test(fb(ww)),'t2: the swapped rule -> says it swaps');}
{const ww=go('t2'); labelAll(ww,'t2'); drop(ww,'t2',1,'(x, y) ↦ (−x, y)','model'); A(/flip/.test(fb(ww)),'t2: the flip rule -> a flip, not a slide');}

// named traps on the coarse point
const TRAP=[['t1','(-2, 9)','a goes with x'],['t1','(-4, 7)','backwards'],['t4','(2, 5)','sign of a'],['a2','(6, 15)','sign of b'],['t1','(1, 6)','wrong order']];
TRAP.forEach(([pid,v,msg])=>{const ww=go(pid); labelAll(ww,pid); model(ww,pid); enter(ww,pid,2,v);
  A(!ww.K._S()[pid].done && fb(ww).includes(msg),pid+': '+v+' -> "'+msg+'"');});

// the ladder: a miss opens 5, 6a, 6b and walking it completes the problem
const LAD={t1:[{c:'(1 + 5, 4 + (−3))'},'6','1'], t3:[{c:'(3 + (−6), −1 + 5)'},'-3','4'], a3:[{c:'(−5 + 7, −1 + (−4))'},'2','-5']};
Object.keys(LAD).forEach(pid=>{const ww=go(pid); labelAll(ww,pid); model(ww,pid);
  enter(ww,pid,2,'(0, 0)'); A(ww.K._S()[pid].steps[2].exp===true,pid+': a miss opens the plan');
  LAD[pid].forEach((a,j)=>{enter(ww,pid,3000+j+1,a); if(j===0) A(/↦ \(/.test(workText(ww)),pid+': the substitute line shows after 5');});
  A(ww.K._S()[pid].done,pid+': walking 5, 6a, 6b completes the problem');});
// a rung trap
{const ww=go('t3'); labelAll(ww,'t3'); model(ww,'t3'); enter(ww,'t3',2,'(0, 0)'); enter(ww,'t3',3001,{c:'(3 + (−6), −1 + 5)'});
 enter(ww,'t3',3002,'9'); A(/signs and all/.test(fb(ww)),'t3: 3 − (−6) on 6a -> "signs and all"');}

A(!/\bsubtract|\bdivide/i.test(SRC),'no "subtract" or "divide"');
const hub=fs.readFileSync(path.join(root,'terms/sy2627-term3.html'),'utf8');
A(!hub.includes(FILE),'Term 3 page does not link this checker (Dec 1 plan, not used)');
console.log('ALL PASS');
