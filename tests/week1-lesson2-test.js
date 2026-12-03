/* Week 1 Lesson 2 Learning Lab, paper format (converted Dec 3, 2026). Drag in the rule, then the coarse
   answer and its ladder. Same problems and traps as the split version: straight answers complete; the
   ladder walks to the end; the simplify and decimal prompts and the named traps fire; wrong rule cards say
   why; the paper waits for each step; both term pages link it.   Run: node tests/week1-lesson2-test.js */
const fs=require('fs'),path=require('path');
const {JSDOM}=require(path.join(__dirname,'..','node_modules','jsdom'));
const root=path.join(__dirname,'..');
function A(c,m){if(!c){console.log('FAIL:',m);process.exit(1)}console.log('ok:',m);}
const FILE='week1-lesson2-probability.html', SRC=fs.readFileSync(path.join(root,'checkers',FILE),'utf8');
function boot(){
  const dom=new JSDOM('<!DOCTYPE html><body><div id="hdrDots"></div><main id="main"></main></body>',{runScripts:'dangerously'});
  const w=dom.window; w.scrollTo=()=>{}; w.HTMLElement.prototype.scrollIntoView=function(){};
  ['js/checker-kit.js','js/tool-drag.js','js/tool-fraction.js'].forEach(f=>w.eval(fs.readFileSync(path.join(root,f),'utf8')));
  const s=SRC.split('<script>'); w.eval(s[s.length-1].split('</script>')[0]); return w;
}
const PROB={}; JSON.parse(SRC.match(/K\.run\((\[[\s\S]*?\]), \{ layout/)[1]).forEach(p=>PROB[p.id]=p);
const ids=['t1','t2','t3','a1','a2','a3','a4'];
const RULE={t1:'ℙ(one head) = |one head| / |Ω|',t2:'ℙ(job ∩ evening) = |job ∩ evening| / |Ω|',t3:'ℙ(evening | job) = |evening ∩ job| / |job|',
 a1:'ℙ(sportsᶜ) = |sportsᶜ| / |Ω|',a2:'ℙ(under 30 ∪ sports) = |under 30 ∪ sports| / |Ω|',a3:'ℙ(sports | under 30) = |sports ∩ under 30| / |under 30|',a4:'ℙ(30+ | no sports) = |30+ ∩ no sports| / |no sports|'};
const ANS={t1:'1/2',t2:'3/10',t3:'6/11',a1:'27/50',a2:'7/10',a3:'2/5',a4:'5/9'};
const RUNG={t1:['4','2','4','1/2'],t2:['18','60','3/10'],t3:['18','33','6/11'],a1:['81','150','27/50'],a2:['105','150','7/10'],a3:['24','60','2/5'],a4:['45','81','5/9']};
const go=pid=>{const w=boot(); w.K.navTo(ids.indexOf(pid)); return w;};
const drop=(w,pid,t)=>w.K.act(pid,0,'drop',{card:PROB[pid].pipeline[0].cards.findIndex(c=>c.t===t),zone:'model'});
const enter=(w,pid,code,v)=>{w.K.input(pid,code,v); w.K.act(pid,code,'check');};
const work=w=>w.document.getElementById('ckWork').textContent.replace(/\s+/g,' ');
const fb=w=>{const f=w.document.querySelectorAll('#ckQ .fb'); return f.length?f[f.length-1].textContent:'';};

let w=boot();
A(w.K.layout()==='work' && w.document.getElementById('ckWork') && w.document.getElementById('ckQ'),'work shell: paper on the left, question on the right');
A(w.document.getElementById('hdrDots').textContent==='T-1T-2T-3A-1A-2A-3A-4','7 problems, T-1..T-3, A-1..A-4');
A(!w.document.querySelector('#ckQ table'),'T-1: no table (list Ω)');
w.K.navTo(1); A(w.document.querySelector('#ckQ table.pt') && w.document.getElementById('ckQ').textContent.includes('60 students'),'T-2: the table is on the question side');
A(w.document.getElementById('ckRefBtn') && !w.document.getElementById('ckRefBtn').hidden,'the f button opens the Probability Plan');

ids.forEach(pid=>{const ww=go(pid);
  A(!work(ww).includes(ANS[pid].split('/')[1]+' Say'),pid+': nothing answered on the paper yet');
  drop(ww,pid,RULE[pid]); A(ww.K._S()[pid].stepIdx===1 && work(ww).includes('='),pid+': the rule goes on the paper');
  enter(ww,pid,1,ANS[pid]); A(ww.K._S()[pid].done,pid+': straight answer '+ANS[pid]+' -> Complete');
  A(work(ww).includes('Say it'),pid+': the say-it line shows when done');});

// wrong rule cards say why
{const ww=go('t3'); drop(ww,'t3','ℙ(evening | job) = |evening ∩ job| / |evening|'); A(/flipped/.test(fb(ww)),'T-3: the flipped given -> "flipped"');}
{const ww=go('t2'); drop(ww,'t2','ℙ(job ∩ evening) = |job ∩ evening| / |job|'); A(/no “given”/.test(fb(ww)),'T-2: a group bottom with no given -> "no given"');}
{const ww=go('t1'); drop(ww,'t1','ℙ(one head) = |Ω| / |one head|'); A(/Upside down/.test(fb(ww)),'T-1: Ω on top -> "Upside down"');}
{const ww=go('a1'); drop(ww,'a1','ℙ(sportsᶜ) = |sports| / |Ω|'); A(/means not/.test(fb(ww)),'A-1: sports for not sports -> "ᶜ means not"');}

// fraction tool behaviors carried over
{const ww=go('t2'); drop(ww,'t2',RULE.t2); enter(ww,'t2',1,'18/60'); const st=ww.K._S().t2.steps[1];
 A(!ww.K._S().t2.done && st.misses===0 && /simplify/.test(fb(ww)),'unsimplified 18/60 -> simplify prompt, not a miss');
 enter(ww,'t2',1,'0.3'); A(st.misses===0 && /as a fraction/.test(fb(ww)),'decimal -> soft prompt to write a fraction');}
{const ww=go('t3'); drop(ww,'t3',RULE.t3); enter(ww,'t3',1,'18/20'); A(ww.K._S().t3.steps[1].exp===true && /flipped/.test(work(ww)+fb(ww)+ww.document.getElementById('ckQ').textContent),'T-3 flipped given (18/20): trap named AND the ladder opens');}
{const ww=go('a2'); drop(ww,'a2',RULE.a2); enter(ww,'a2',1,'43/50'); A(/overlap twice/.test(ww.document.getElementById('ckQ').textContent),'A-2 double count (43/50) named');}

// the ladder: miss, then walk every rung; the paper shows top over bottom after the bottom rung
ids.forEach(pid=>{const ww=go(pid); drop(ww,pid,RULE[pid]); enter(ww,pid,1,'1/7');
  A(ww.K._S()[pid].steps[1].exp===true,pid+': a miss opens the ladder');
  const R=RUNG[pid]; R.forEach((v,j)=>{enter(ww,pid,2000+j+1,v);
    if(j===R.length-2) A(work(ww).includes(R[j-1]) && work(ww).includes(R[j]),pid+': top over bottom on the paper after the bottom rung');});
  A(ww.K._S()[pid].done,pid+': walking the ladder ('+R.length+' rungs) settles it');});
{const ww=go('a4'); drop(ww,'a4',RULE.a4); enter(ww,'a4',1,'1/7'); enter(ww,'a4',2001,'45'); enter(ww,'a4',2002,'90');
 A(ww.K._S().a4.steps[1].subIdx===1 && /flipped/.test(fb(ww)),'A-4 bottom 90 -> flipped-given trap, rung not passed');}
{const ww=go('t1'); drop(ww,'t1',RULE.t1); enter(ww,'t1',1,'1/7'); enter(ww,'t1',2001,'4'); A(/HH, HT, TH, TT/.test(work(ww)),'T-1: Ω is listed on the paper after the Ω rung');}

['terms/sy2627-term2.html','terms/sy2627-term3.html'].forEach(t=>{
  const hub=new JSDOM(fs.readFileSync(path.join(root,t),'utf8')).window.document;
  A([...hub.querySelectorAll('.hub-card:not(.hub-soon)')].map(a=>a.getAttribute('href')).includes('../checkers/'+FILE),t+' links this checker');});
console.log('WEEK 1 LESSON 2 TEST PASSED');
