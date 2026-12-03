/* Miracle on the Hudson project checker (rebuilt Dec 3, 2026 to match the letter-size choose-your-path booklet).
   Every computation in the booklet, by section number: the booklet's answers pass (any speed 310-350 ft/s on
   C and E), every booklet wrong answer names the booklet's error, labels and models say why, ladders walk to the
   end, commas in numbers are fine, the paper waits for each step, both term pages link it.
   Run: node tests/hudson-project-test.js */
const fs=require('fs'),path=require('path');
const {JSDOM}=require(path.join(__dirname,'..','node_modules','jsdom'));
const root=path.join(__dirname,'..');
function A(c,m){if(!c){console.log('FAIL:',m);process.exit(1)}console.log('ok:',m);}
const FILE='hudson-project.html', SRC=fs.readFileSync(path.join(root,'checkers',FILE),'utf8');
function boot(){
  const dom=new JSDOM('<!DOCTYPE html><body><div id="hdrDots"></div><main id="main"></main></body>',{runScripts:'dangerously'});
  const w=dom.window; w.scrollTo=()=>{}; w.HTMLElement.prototype.scrollIntoView=function(){};
  ['js/checker-kit.js','js/tool-drag.js'].forEach(f=>w.eval(fs.readFileSync(path.join(root,f),'utf8')));
  const s=SRC.split('<script>'); w.eval(s[s.length-1].split('</script>')[0]); return w;
}
const PROB={}, ids=[]; JSON.parse(SRC.match(/K\.run\((\[[\s\S]*?\]), \{ layout/)[1]).forEach(p=>{PROB[p.id]=p; ids.push(p.id);});
const go=pid=>{const w=boot(); w.K.navTo(ids.indexOf(pid)); return w;};
const stepOf=(w,pid,code)=>{const S=w.K._S()[pid]; return code>=1000?S.steps[Math.floor(code/1000)-1].subs[code%1000-1]:S.steps[code];};
const enter=(w,pid,code,a)=>{ if(a&&a.c){const st=stepOf(w,pid,code); const i=st.options.indexOf(a.c); if(i<0) throw new Error(pid+' no option '+a.c); w.K.act(pid,code,'pick',i); w.K.act(pid,code,'check'); return;}
  w.K.input(pid,code,a); w.K.act(pid,code,'check');};
const card=(pid,si,t)=>{const i=PROB[pid].pipeline[si].cards.findIndex(k=>k.t===t); if(i<0) throw new Error(pid+' no card '+t); return i;};
const drop=(w,pid,si,t,zone)=>w.K.act(pid,si,'drop',{card:card(pid,si,t),zone});
const work=w=>w.document.getElementById('ckWork').textContent.replace(/\s+/g,' ');
const fb=w=>{const f=w.document.querySelectorAll('#ckQ .fb'); return f.length?f[f.length-1].textContent:'';};

let w=boot();
A(w.K.layout()==='work','paper format');
A(w.document.getElementById('hdrDots').textContent==='§38§3§12§37§29§4§26§30§40§41§27','one problem per booklet computation, by section: gates A-G, then the side trips');

const L={s38:{g:'ground = 4.5 mi',h:'height = 2,818 ft',t:'θ = ?'}, s3:{p:'path = 19 s × 310 ft/s',h:'height = 3,060 − 2,818',t:'θ = ?'},
  s12:{p:'path = 40 s × 330 ft/s',h:'height = 3,060 − 1,650',t:'θ = ?'}, s4:{g:'ground = 6 mi',t:'θ = 3.5°',h:'height = ?'},
  s26:{h:'height = 900 + 212',g:'ground = 6 mi',t:'θ = ?'}, s41:{h:'height = 1,650 ft',t:'θ = 6°',g:'ground = ?'}};
const MODEL={s38:'tan θ = height / ground',s3:'sin θ = height / path',s12:'sin θ = height / path',s37:'seconds left = height ÷ feet dropped each second',
  s29:'distance = speed × time',s4:'tan θ = height / ground',s26:'tan θ = height / ground',s30:'percent = part ÷ whole × 100',
  s40:'whole minutes × 60, then add the seconds left over',s41:'tan θ = height / ground',s27:'percent = part ÷ whole × 100'};
const REST={s38:['23,760','6.8'],s3:['5890','242','2.4'],s12:['1410','6.1'],s37:['35.25','47'],s29:['11550','2.2'],
  s4:['31680',{c:'height = ground × tan θ'},'1938'],s26:['1112','31680','2.0'],s30:['54'],s40:['180','32','212'],s41:[{c:'ground = height ÷ tan θ'},'3'],s27:['15','53']};
const setup=(w,pid)=>{let si=0; if(L[pid]){ Object.entries(L[pid]).forEach(([z,t])=>drop(w,pid,0,t,z)); si=1; } drop(w,pid,si,MODEL[pid],'model'); return si+1;};

ids.forEach(pid=>{const ww=go(pid);
  A(!/≈|✓/.test(work(ww)),pid+': nothing answered on the paper yet');
  const k=setup(ww,pid); REST[pid].forEach((a,j)=>enter(ww,pid,k+j,a));
  A(ww.K._S()[pid].done,pid+': the booklet answers -> Complete');
  A([...ww.document.querySelectorAll('#ckWork .wk-ln.eq .wk-r')].every(e=>(e.textContent.match(/[=≈]/g)||[]).length===1),pid+': one relation per line');
  A(work(ww).includes('✓'),pid+': the check shows when done');});

// any speed from 310 to 350 ft/s passes on C and E, as in the booklet
[['310','6.5'],['350','5.8']].forEach(([v,a])=>{const ww=go('s12'); Object.entries(Object.assign({},L.s12,{p:'path = 40 s × '+v+' ft/s'})).forEach(([z,t])=>drop(ww,'s12',0,t,z));
  drop(ww,'s12',1,MODEL.s12,'model'); enter(ww,'s12',2,'1410'); enter(ww,'s12',3,a); A(ww.K._S().s12.done,'§12 at '+v+' ft/s: '+a+'° passes');});
[['10850','2.1'],['12250','2.3']].forEach(([f,m])=>{const ww=go('s29'); drop(ww,'s29',0,MODEL.s29,'model'); enter(ww,'s29',1,f); enter(ww,'s29',2,m); A(ww.K._S().s29.done,'§29: '+f+' ft, '+m+' mi passes');});

// every wrong answer printed in the booklet names the booklet's error
const TRAP=[['s38',3,'89.9','in feet, but your ground is in miles'],['s38',3,'83.2','upside down'],['s3',4,'31.3','whole height'],['s3',4,'0.04','degree mode'],
  ['s12',3,'13','whole height'],['s12',3,'0.1','degree mode'],['s37',2,'5','forward speed'],['s37',2,'58000','16 hours'],
  ['s29',2,'11,550','in feet'],['s29',2,'60000000','farther than the Moon'],['s4',4,'0.4','Less than half a foot'],['s4',4,'518000','100 miles up'],
  ['s26',4,'1.6','above the bridge, not above the water'],['s26',4,'88','upside down'],['s30',1,'186','more than 100%'],['s30',1,'0.54','not a percent yet'],
  ['s40',3,'332','normal numbers'],['s40',3,'32','only subtracted the seconds'],['s41',3,'0.03','multiplied by tan 6°'],['s41',3,'15700','in feet, not miles'],
  ['s27',2,'188','more than 100%'],['s27',2,'0.53','not a percent yet']];
TRAP.forEach(([pid,si,v,msg])=>{const ww=go(pid); const k=setup(ww,pid); for(let i=k;i<si;i++) enter(ww,pid,i,REST[pid][i-k]); enter(ww,pid,si,v);
  A(!ww.K._S()[pid].done && fb(ww).includes(msg),pid+' '+v+' -> "'+msg+'"');});

// labels and models say why
{const ww=go('s38'); drop(ww,'s38',0,'path = 4.5 mi','g'); A(/along the ground/.test(fb(ww)),'§38: 4.5 mi as the path -> along the ground');}
{const ww=go('s26'); drop(ww,'s26',0,'height = 900 ft','h'); A(/not above the water/.test(fb(ww)),'§26: 900 ft as the height -> above the bridge');}
{const ww=go('s3'); Object.entries(L.s3).forEach(([z,t])=>drop(ww,'s3',0,t,z)); drop(ww,'s3',1,'tan θ = height / ground','model'); A(/slanted side: sin/.test(fb(ww)),'§3: tan for a path -> sin');}

// ladders
{const ww=go('s38'); setup(ww,'s38'); enter(ww,'s38',2,'23760'); enter(ww,'s38',3,'1'); A(ww.K._S().s38.steps[3].exp===true,'§38: a miss opens the plan');
 enter(ww,'s38',4001,{c:'θ = tan⁻¹(2,818 / 23,760)'}); enter(ww,'s38',4002,'6.76'); A(ww.K._S().s38.done,'§38: walking the plan completes it');}
{const ww=go('s41'); setup(ww,'s41'); enter(ww,'s41',2,{c:'ground = height ÷ tan θ'}); enter(ww,'s41',3,'5'); enter(ww,'s41',4001,'15,699'); A(/15,700 ft/.test(work(ww)),'§41: feet on the paper after 6a');
 enter(ww,'s41',4002,'2.97'); A(ww.K._S().s41.done,'§41: walking the plan completes it');}
// the paper waits
{const ww=go('s4'); setup(ww,'s4'); enter(ww,'s4',2,'31,680'); A(work(ww).includes('31,680') && !work(ww).includes('1,938'),'§4: 31,680 on the paper, 1,938 not yet');}

['terms/sy2627-term2.html','terms/sy2627-term3.html'].forEach(t=>{
  const hub=new JSDOM(fs.readFileSync(path.join(root,t),'utf8')).window.document;
  A([...hub.querySelectorAll('.hub-card:not(.hub-soon)')].map(a=>a.getAttribute('href')).includes('../checkers/'+FILE),t+' links this checker');});
console.log('HUDSON PROJECT TEST PASSED');
