/* Week 2 Lesson 1 Learning Lab, paper format (converted Dec 3, 2026). Drag in the maps-to rule, then the frozen
   coarse step and ladder. Straight answers complete; the ladder (without the maps-to rung, now the drag) walks to the
   end; the old traps fire; wrong rule cards say why; the paper waits; both term pages link it.
   Run: node tests/week2-lesson1-test.js */
const fs=require('fs'),path=require('path');
const {JSDOM}=require(path.join(__dirname,'..','node_modules','jsdom'));
const root=path.join(__dirname,'..');
function A(c,m){if(!c){console.log('FAIL:',m);process.exit(1)}console.log('ok:',m);}
const FILE='week2-lesson1-translate-reflect.html', SRC=fs.readFileSync(path.join(root,'checkers',FILE),'utf8');
function boot(){
  const dom=new JSDOM('<!DOCTYPE html><body><div id="hdrDots"></div><main id="main"></main></body>',{runScripts:'dangerously'});
  const w=dom.window; w.scrollTo=()=>{}; w.HTMLElement.prototype.scrollIntoView=function(){};
  ['js/checker-kit.js','js/tool-drag.js','js/tool-point.js','js/tool-plot.js'].forEach(f=>w.eval(fs.readFileSync(path.join(root,f),'utf8')));
  const s=SRC.split('<script>'); w.eval(s[s.length-1].split('</script>')[0]); return w;
}
const PROB={}, ids=[]; JSON.parse(SRC.match(/K\.run\((\[[\s\S]*?\]), \{ layout/)[1]).forEach(p=>{PROB[p.id]=p; ids.push(p.id);});
const M='−',L='⟨',R='⟩',MT='↦';
const G=['translation (a slide)','reflection (a flip)'];
const F=['T'+L+'a, b'+R+': translation by a vector','r x-axis: reflection over the x-axis','r y-axis: reflection over the y-axis','r y = x: reflection over the line y = x'];
const MP=['(x, y) '+MT+' (x + a, y + b)','(x, y) '+MT+' (x, '+M+'y)','(x, y) '+MT+' ('+M+'x, y)','(x, y) '+MT+' (y, x)'];
const RULE={t1:MP[0],t2:MP[2],t3:MP[3],a1:MP[0],a2:MP[1],a3:MP[0],a4:MP[1]};
const STRAIGHT={t1:['(5, 1)'],t2:['(4, 2)'],t3:['(-1, 5)'],a1:['(-6, 2)'],a2:['(-3, 6)'],a3:['(3, -9)'],a4:[{plot:[[-4,-1],[-1,-1],[-1,-4]]}]};
const LADDER={t1:[{c:G[0]},{c:F[0]},'3, 4','5','1'],t2:[{c:G[1]},{c:F[2]},'(4, 2)'],t3:[{c:G[1]},{c:F[3]},'(-1, 5)'],
  a1:[{c:G[0]},{c:F[0]},'-4, 7','-6','2'],a2:[{c:G[1]},{c:F[1]},'(-3, 6)'],a3:[{c:G[0]},'-2, 5','3','-9']};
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
  drop(ww,pid,RULE[pid]); A(ww.K._S()[pid].stepIdx===1 && work(ww).includes(MT),pid+': the rule goes on the paper');
  STRAIGHT[pid].forEach((a,j)=>enter(ww,pid,1+j,a)); A(ww.K._S()[pid].done,pid+': straight answers -> Complete');
  A(ww.document.querySelector('#ckWork .wk-box'),pid+': the image is boxed on the paper');});
Object.keys(LADDER).forEach(pid=>{const ww=go(pid); drop(ww,pid,RULE[pid]); enter(ww,pid,1,'(9, 9)');
  A(ww.K._S()[pid].steps[1].exp===true,pid+': a miss opens the ladder');
  LADDER[pid].forEach((a,j)=>enter(ww,pid,2000+j+1,a)); A(ww.K._S()[pid].done,pid+': walking the Plan settles it');});
const trap=(pid,a,txt)=>{const ww=go(pid); drop(ww,pid,RULE[pid]); enter(ww,pid,1,a); A(q(ww).includes(txt),pid+' '+a+' -> "'+txt+'"');};
trap('t2','(-4, -2)','x-axis rule'); trap('a1','(2, 2)','Left is negative'); trap('a3','(-1, 1)','forward'); trap('t1','(1, 5)','wrong order'); trap('t1','(5, 7)','first coordinate is right');
{const ww=go('t2'); drop(ww,'t2',MP[1]); A(/x-axis/.test(fb(ww)) && /y-axis/.test(fb(ww)),'T-2: the x-axis rule on a y-axis flip -> names both');}
{const ww=go('a3'); drop(ww,'a3',MP[0]); STRAIGHT.a3.forEach((a,j)=>enter(ww,'a3',1+j,a)); A(work(ww).includes('Q(3, −9)') && work(ww).includes('✓'),'A-3: working backward ends at Q(3, −9) with a check');}
['terms/sy2627-term2.html','terms/sy2627-term3.html'].forEach(t=>{const hub=new JSDOM(fs.readFileSync(path.join(root,t),'utf8')).window.document;
  A([...hub.querySelectorAll('.hub-card:not(.hub-soon)')].map(a=>a.getAttribute('href')).includes('../checkers/'+FILE),t+' links this checker');});
console.log('WEEK 2 LESSON 1 TEST PASSED');
