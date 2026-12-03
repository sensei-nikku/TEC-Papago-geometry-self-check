/* Week 1 Lesson 3 Learning Lab, paper format (converted Dec 3, 2026). Drag in the rule (or the independence
   test), then the frozen steps. Straight answers complete every problem; ladders walk to the end; the named
   traps carry over; wrong cards say why; the paper waits for each step; both term pages link it.
   Run: node tests/week1-lesson3-test.js */
const fs=require('fs'),path=require('path');
const {JSDOM}=require(path.join(__dirname,'..','node_modules','jsdom'));
const root=path.join(__dirname,'..');
function A(c,m){if(!c){console.log('FAIL:',m);process.exit(1)}console.log('ok:',m);}
const FILE='week1-lesson3-rules.html', SRC=fs.readFileSync(path.join(root,'checkers',FILE),'utf8');
function boot(){
  const dom=new JSDOM('<!DOCTYPE html><body><div id="hdrDots"></div><main id="main"></main></body>',{runScripts:'dangerously'});
  const w=dom.window; w.scrollTo=()=>{}; w.HTMLElement.prototype.scrollIntoView=function(){};
  ['js/checker-kit.js','js/tool-drag.js','js/tool-fraction.js'].forEach(f=>w.eval(fs.readFileSync(path.join(root,f),'utf8')));
  const s=SRC.split('<script>'); w.eval(s[s.length-1].split('</script>')[0]); return w;
}
const PROB={}; JSON.parse(SRC.match(/K\.run\((\[[\s\S]*?\]), \{ layout/)[1]).forEach(p=>PROB[p.id]=p);
const ids=['t1','t2','t3','a1','a2','a3','a4'];
const PROD='ℙ(A ∩ B) = ℙ(A)·ℙ(B | A)  (product rule)', ADDR='ℙ(A ∪ B) = ℙ(A) + ℙ(B) − ℙ(A ∩ B)  (addition rule)', SLIP='ℙ(A ∩ B) = ℙ(A) + ℙ(B)';
const IND='Independent: knowing one does not change the other', NOT='Not independent: knowing one changes the other';
const DRAG={t1:PROD,t2:ADDR,t3:'ℙ(pet | ground) = ℙ(pet) ?',a1:PROD,a2:ADDR,a3:'ℙ(flu | vaccinated) = ℙ(flu) ?',a4:ADDR};
const STRAIGHT={t1:['3/10'],t2:['11/20'],t3:['1/4','1/4',{c:IND}],a1:['1/10'],a2:['49/60'],a3:['3/20','1/4',{c:NOT},'20'],a4:['1/5','2/3',{c:NOT}]};
const LADDER={t1:[1,['2/5','3/4','3/10']],t2:[1,['13/20','11/20']],t3:[1,['10','40','1/4']],a1:[1,['2/3','3/20','1/10']],a2:[1,['2/3','1/4','1/10','49/60']],a3:[1,['12','80','3/20']],a4:[1,['4/5','1/5']]};
const go=pid=>{const w=boot(); w.K.navTo(ids.indexOf(pid)); return w;};
const drop=(w,pid,t)=>w.K.act(pid,0,'drop',{card:PROB[pid].pipeline[0].cards.findIndex(c=>c.t===t),zone:'model'});
const stepOf=(w,pid,code)=>{const S=w.K._S()[pid]; return code>=1000?S.steps[Math.floor(code/1000)-1].subs[code%1000-1]:S.steps[code];};
const enter=(w,pid,code,a)=>{ if(a&&a.c){const st=stepOf(w,pid,code); w.K.act(pid,code,'pick',st.options.indexOf(a.c)); w.K.act(pid,code,'check'); return;}
  w.K.input(pid,code,a); w.K.act(pid,code,'check');};
const work=w=>w.document.getElementById('ckWork').textContent.replace(/\s+/g,' ');
const q=w=>w.document.getElementById('ckQ').textContent;
const fb=w=>{const f=w.document.querySelectorAll('#ckQ .fb'); return f.length?f[f.length-1].textContent:'';};

let w=boot();
A(w.K.layout()==='work','work shell: paper on the left, question on the right');
A(w.document.getElementById('hdrDots').textContent==='T-1T-2T-3A-1A-2A-3A-4','7 problems');
w.K.navTo(2); A(w.document.querySelector('#ckQ table.pt') && q(w).includes('120 apartment residents'),'T-3: the table is on the question side');

ids.forEach(pid=>{const ww=go(pid);
  drop(ww,pid,DRAG[pid]); A(ww.K._S()[pid].stepIdx===1,pid+': the drag goes on the paper');
  A(!/Independent:|= 20|✓/.test(work(ww)),pid+': no answer on the paper yet');
  STRAIGHT[pid].forEach((a,j)=>enter(ww,pid,1+j,a));
  A(ww.K._S()[pid].done,pid+': straight answers -> Complete');
  A([...ww.document.querySelectorAll('#ckWork .wk-ln.eq .wk-r')].every(e=>(e.textContent.match(/=/g)||[]).length===1),pid+': one relation per line');});

// ladders: miss the first answer step, walk it
Object.keys(LADDER).forEach(pid=>{const [si,R]=LADDER[pid]; const ww=go(pid); drop(ww,pid,DRAG[pid]);
  enter(ww,pid,si,'1/7'); A(ww.K._S()[pid].steps[si].exp===true,pid+': a miss opens the ladder');
  R.forEach((a,j)=>enter(ww,pid,si*1000+1000+j+1,a)); A(ww.K._S()[pid].stepIdx>si,pid+': walking the ladder settles the step');});

// wrong cards say why
{const ww=go('t1'); drop(ww,'t1',SLIP); A(/never adds/.test(fb(ww)),'T-1: "and" as a sum -> never adds');}
{const ww=go('t2'); drop(ww,'t2',PROD); A(/addition rule/.test(fb(ww)),'T-2: product rule for "or" -> the addition rule');}
{const ww=go('t3'); drop(ww,'t3','ℙ(pet | ground) = ℙ(ground | pet) ?'); A(/flips the “given”/.test(fb(ww)),'T-3: the flipped test -> flips the given');}

// traps carried over
{const ww=go('t2'); drop(ww,'t2',ADDR); enter(ww,'t2',1,'13/20'); A(q(ww).includes('overlap twice'),'T-2 13/20 -> overlap counted twice');}
{const ww=go('t1'); drop(ww,'t1',PROD); enter(ww,'t1',1,'23/20'); A(q(ww).includes('product, not a sum'),'T-1 23/20 -> "and" is a product');}
{const ww=go('a3'); drop(ww,'a3',DRAG.a3); enter(ww,'a3',1,'2/5'); A(q(ww).includes('flipped'),'A-3 12/30 -> flipped given');}
{const ww=go('a3'); drop(ww,'a3',DRAG.a3); ['3/20','1/4',{c:NOT}].forEach((a,j)=>enter(ww,'a3',1+j,a)); enter(ww,'a3',4,'12'); A(q(ww).includes('what the table shows'),'A-3 count check 12 -> table vs prediction');}
// the paper for A-4 uses the Week 1 moves
{const ww=go('a4'); drop(ww,'a4',ADDR); STRAIGHT.a4.forEach((a,j)=>enter(ww,'a4',1+j,a));
 A(work(ww).includes('change sides, change signs') && work(ww).includes('multiply by the reciprocal'),'A-4: the missing pieces use change sides, change signs and multiply by the reciprocal');}

['terms/sy2627-term2.html','terms/sy2627-term3.html'].forEach(t=>{
  const hub=new JSDOM(fs.readFileSync(path.join(root,t),'utf8')).window.document;
  A([...hub.querySelectorAll('.hub-card:not(.hub-soon)')].map(a=>a.getAttribute('href')).includes('../checkers/'+FILE),t+' links this checker');});
console.log('WEEK 1 LESSON 3 TEST PASSED');
