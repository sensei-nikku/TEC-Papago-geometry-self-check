/* Week 2 Lesson 2 Learning Lab, paper format (converted Dec 3, 2026). Drag in the maps-to rule, then the frozen
   coarse step and ladder. Straight answers complete; the ladder (without the maps-to rung, now the drag) walks to the
   end; the old traps fire; wrong rule cards say why; the paper waits; both term pages link it.
   Run: node tests/week2-lesson2-test.js */
const fs=require('fs'),path=require('path');
const {JSDOM}=require(path.join(__dirname,'..','node_modules','jsdom'));
const root=path.join(__dirname,'..');
function A(c,m){if(!c){console.log('FAIL:',m);process.exit(1)}console.log('ok:',m);}
const FILE='week2-lesson2-rotate-symmetry.html', SRC=fs.readFileSync(path.join(root,'checkers',FILE),'utf8');
function boot(){
  const dom=new JSDOM('<!DOCTYPE html><body><div id="hdrDots"></div><main id="main"></main></body>',{runScripts:'dangerously'});
  const w=dom.window; w.scrollTo=()=>{}; w.HTMLElement.prototype.scrollIntoView=function(){};
  ['js/checker-kit.js','js/tool-drag.js','js/tool-point.js','js/tool-plot.js'].forEach(f=>w.eval(fs.readFileSync(path.join(root,f),'utf8')));
  const s=SRC.split('<script>'); w.eval(s[s.length-1].split('</script>')[0]); return w;
}
const PROB={}, ids=[]; JSON.parse(SRC.match(/K\.run\((\[[\s\S]*?\]), \{ layout/)[1]).forEach(p=>{PROB[p.id]=p; ids.push(p.id);});
const M='−',L='⟨',R='⟩',MT='↦';
const D='°';
const G=['rotation (a turn)'];
const F=['R 90'+D+' (counterclockwise)','R 180'+D,'R 270'+D+' (counterclockwise)'];
const MP=['(x, y) '+MT+' ('+M+'y, x)','(x, y) '+MT+' ('+M+'x, '+M+'y)','(x, y) '+MT+' (y, '+M+'x)'];
const RULE={t1:MP[0],t2:MP[1],t3:MP[2],a1:MP[0],a2:MP[2],a3:'t = 360° · 1/n',a4:MP[1]};
const STRAIGHT={t1:['(2, 3)'],t2:['(4, -1)'],t3:['(6, -2)'],a1:['(3, -5)'],a2:['(-6, -1)'],a3:['8','45'],a4:[{plot:[[-1,-2],[-4,-2],[-4,-5]]}]};
const LADDER={t1:[{c:G[0]},{c:F[0]},'2','3'],t2:[{c:G[0]},{c:F[1]},'4','-1'],t3:[{c:G[0]},{c:F[2]},'6','-2'],a1:[{c:G[0]},{c:F[0]},'3','-5'],a2:[{c:G[0]},{c:F[2]},'-6','-1']};
const go=pid=>{const w=boot(); w.K.navTo(ids.indexOf(pid)); return w;};
const stepOf=(w,pid,code)=>{const S=w.K._S()[pid]; return code>=1000?S.steps[Math.floor(code/1000)-1].subs[code%1000-1]:S.steps[code];};
const enter=(w,pid,code,a)=>{const st=stepOf(w,pid,code);
  if(a&&a.c){w.K.act(pid,code,'pick',st.options.indexOf(a.c)); w.K.act(pid,code,'check'); return;}
  if(a&&a.plot){a.plot.forEach(p=>{st.prov={gx:p[0],gy:p[1]}; w.K.act(pid,code,'check');}); return;}
  w.K.input(pid,code,a); w.K.act(pid,code,'check');};
const drop=(w,pid,t)=>w.K.act(pid,0,'drop',{card:PROB[pid].pipeline[0].cards.findIndex(c=>c.t===t),zone:'model'});
const work=w=>w.document.getElementById('ckWork').textContent.replace(/\s+/g,' ');
const q=w=>w.document.getElementById('ckQ').textContent;
const fb=w=>{const f=w.document.querySelectorAll('#ckQ .fb'); return f.length?f[f.length-1].textContent:'';};

let w=boot();
A(w.K.layout()==='work','paper format');
A(w.document.getElementById('hdrDots').textContent==='T-1T-2T-3A-1A-2A-3A-4','7 problems');
ids.forEach(pid=>{const ww=go(pid);
  A(!/\(\-?\d+, \-?\d+\) ✓|^$/.test(work(ww)) && !ww.document.querySelector('#ckWork .wk-box'),pid+': nothing answered on the paper yet');
  drop(ww,pid,RULE[pid]); A(ww.K._S()[pid].stepIdx===1 && (work(ww).includes(MT)||work(ww).includes('360°')),pid+': the rule goes on the paper');
  STRAIGHT[pid].forEach((a,j)=>enter(ww,pid,1+j,a)); A(ww.K._S()[pid].done,pid+': straight answers -> Complete');
  A(ww.document.querySelector('#ckWork .wk-box'),pid+': the image is boxed on the paper');});
Object.keys(LADDER).forEach(pid=>{const ww=go(pid); drop(ww,pid,RULE[pid]); enter(ww,pid,1,'(9, 9)');
  A(ww.K._S()[pid].steps[1].exp===true,pid+': a miss opens the ladder');
  LADDER[pid].forEach((a,j)=>enter(ww,pid,2000+j+1,a)); A(ww.K._S()[pid].done,pid+': walking the Plan settles it');});
const trap=(pid,a,txt)=>{const ww=go(pid); drop(ww,pid,RULE[pid]); enter(ww,pid,1,a); A(q(ww).includes(txt),pid+' '+a+' -> "'+txt+'"');};
trap('t1','(-2, -3)','clockwise answer'); trap('a2','(6, 1)','counterclockwise answer'); trap('t3','(-6, 2)','90'); trap('t2','(-1, -4)','does not swap');
{const ww=go('a2'); drop(ww,'a2',MP[2]); A(/the same as 90° clockwise/.test(q(ww)),'A-2: the clockwise turn takes the 270° rule, and says why');}
{const ww=go('t1'); drop(ww,'t1',MP[2]); A(/270°/.test(fb(ww)),'T-1: the 270° rule on a 90° turn -> names it');}
{const ww=go('a3'); drop(ww,'a3','t = 360° · n'); A(/full turns/.test(fb(ww)),'A-3: 360 · n -> n full turns');}
{const ww=go('a3'); drop(ww,'a3',RULE.a3); enter(ww,'a3',1,'8'); enter(ww,'a3',2,'1'); A(ww.K._S().a3.steps[2].exp===true,'A-3: a miss on the turn opens the ladder');
 enter(ww,'a3',3001,'8'); enter(ww,'a3',3002,'45'); A(ww.K._S().a3.done && work(ww).includes('45°'),'A-3: walking it completes, 45° on the paper');}
['terms/sy2627-term2.html','terms/sy2627-term3.html'].forEach(t=>{const hub=new JSDOM(fs.readFileSync(path.join(root,t),'utf8')).window.document;
  A([...hub.querySelectorAll('.hub-card:not(.hub-soon)')].map(a=>a.getAttribute('href')).includes('../checkers/'+FILE),t+' links this checker');});
console.log('WEEK 2 LESSON 2 TEST PASSED');
