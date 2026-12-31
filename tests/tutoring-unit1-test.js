/* Tutoring Unit 1: every problem mounts, the right answers finish it, every listed mistake gets its own message,
   and every ladder can be walked. Run: node tests/tutoring-unit1-test.js */
const fs=require('fs'),path=require('path');
const {JSDOM}=require(path.join(__dirname,'..','node_modules','jsdom'));
const root=path.join(__dirname,'..'), rd=f=>fs.readFileSync(path.join(root,f),'utf8');
let n=0; function A(c,m){if(!c){console.log('FAIL:',m);process.exit(1)}n++;}
const html=rd('tutoring/unit1.html'), src=html.split('K.run(')[1].split(',{plain:true});')[0], P=JSON.parse(src);
function mount(probs){
  const w=new JSDOM('<!DOCTYPE html><body><div id="hdrDots"></div><main id="main"></main></body>',{runScripts:'dangerously'}).window; w.scrollTo=()=>{};
  w.eval(rd('js/checker-kit.js')); w.eval(rd('js/tool-tutor.js')); w.K.run(JSON.parse(JSON.stringify(probs)),{plain:true}); return w;
}
const live=(w,id)=>w.K._live(id);
const text=w=>w.document.getElementById('main').textContent;
function stateOf(w,id,code){const st=w.K._S()[id].steps[code>=1000?Math.floor(code/1000)-1:code];return code>=1000?st.subs[code%1000-1]:st;}
function stepOf(p,code){const st=p.pipeline[code>=1000?Math.floor(code/1000)-1:code];return code>=1000?st.sub[code%1000-1]:st;}
function answer(w,p,right,wrong){
  const code=live(w,p.id), step=stepOf(p,code);
  if(step.tool==='number') w.K.input(p.id,code,''+(right?step.answer:wrong.v));
  else { const o=stateOf(w,p.id,code).options; w.K.act(p.id,code,'pick',o.findIndex(x=>right?w.K._djb2(x.t)===step.ch:x.t===wrong.t)); }
  w.K.act(p.id,code,'check');
}
const done=(w,p)=>w.K._S()[p.id].done;
const mistakes=(w,s)=>s.tool==='number'?s.traps.map(t=>({v:t.v,m:t.m})):s.options.filter(o=>w.K._djb2(o.t)!==s.ch).map(o=>({t:o.t,m:o.why}));
P.forEach(p=>{
  let w=mount([p]); for(let i=0;i<p.pipeline.length;i++) answer(w,p,true); A(done(w,p),p.prompt+' finishes');
  // walk every ladder after a miss
  w=mount([p]);
  p.pipeline.forEach(st=>{ if(st.sub){ const b=mistakes(w,st)[0]; answer(w,p,false,b); A(text(w).includes(b.m),'message: '+b.m);
      A(!/\b\d[a-e]\b/.test(text(w)),'no step numbers'); st.sub.forEach(()=>answer(w,p,true)); } else answer(w,p,true); });
  A(done(w,p),p.prompt+' ladder finishes');
  // each mistake has its own message, and none is the answer
  p.pipeline.forEach((st,i)=>{
    mistakes(w,st).forEach(b=>{ const v=mount([p]); for(let k=0;k<i;k++) answer(v,p,true); answer(v,p,false,b); A(!done(v,p)&&text(v).includes(b.m),p.prompt+' / '+(b.t||b.v)); });
    (st.sub||[]).forEach((r,j)=>mistakes(w,r).forEach(b=>{ const v=mount([p]); for(let k=0;k<i;k++) answer(v,p,true);
      answer(v,p,false,mistakes(w,st)[0]); for(let k=0;k<j;k++) answer(v,p,true); answer(v,p,false,b); A(!done(v,p)&&text(v).includes(b.m),r.ask+' / '+(b.t||b.v)); }));
  });
});
// typing: long minus, spaces, units, fractions, the +/- button
let w=mount([P[0]]); w.K.input('p0',0,'− 13'); w.K.act('p0',0,'check'); A(done(w,P[0]),'long minus reads');
w=mount([P[0]]); w.K.input('p0',0,'13'); w.K.act('p0',0,'sign'); w.K.act('p0',0,'check'); A(done(w,P[0]),'sign button');
w=mount([P[8]]); w.K.input('p8',0,'-2°C'); w.K.act('p8',0,'check'); A(done(w,P[8]),'unit typed');
w=mount([P[3]]); w.K.input('p3',0,'1/40'); w.K.act('p3',0,'check'); A(text(w).includes('Find each reciprocal first'),'fraction reads');
// the math, worked out here
const T=[-2,10,-16,-3,4,-1,0,-8], g=(a,b)=>b?g(b,a%b):a;
const want={0:-8-12+7,1:4+8*(-6+11),3:8*5,5:Math.sqrt(5**5/5**3)*7,6:Math.sqrt(50/2),8:T.reduce((a,b)=>a+b)/T.length};
Object.keys(want).forEach(i=>A(Math.abs(P[i].pipeline[0].answer-want[i])<1e-9,'math '+i));
A(2**P[9].pipeline[0].answer*P[9].pipeline[1].answer===96,'96'); A(2**P[10].pipeline[0].answer*15===120,'120');
A(P[11].pipeline[0].answer===g(96,120)&&P[11].pipeline[1].answer===96*120/g(96,120),'gcf lcm');
A(742%2===0&&742%3&&742%4&&742%6,'742');
console.log('TUTORING UNIT 1 PASSED',n,'checks');
