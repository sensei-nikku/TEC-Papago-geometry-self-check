/* Dec 3, 2026 (handoff): paper tags renumbered to the rebuilt Lesson 3 handout's 6-step Plan; "change sides,
   flip" is now "multiply by the reciprocal" (the handout's words); the f card is that Plan with the SG tags.
   Week 1 Lesson 3 checker (Probability Rules & Independence), converted to the paper format (work shell,
   engine v1.6.0) on Dec 3, 2026. Same 7 problems, answers, traps and messages as the split-layout checker,
   read from data/week1-lesson3-rules.json (frozen before the conversion).
   What changed:
     - "Which rule?" (a ladder rung) is now Plan 1, dragged onto the paper first. The independence problems
       (T-3, A-3) drag in the test instead: is ℙ(B | A) the same as ℙ(B)?
     - the paper fills in as the Rules Plan does: the rule in the problem's words, the numbers in, the answer;
       A-4 solves for the missing piece (change sides, change signs; multiply by the reciprocal)
     - the Rules Plan card moved into the Formula Box (the f button)
   Coarse answers and their ladders are unchanged.
   Run: node build_w1l3.js  -> checkers/week1-lesson3-rules.html */
const fs=require('fs');
function djb2(s){var v=5381;for(var i=0;i<s.length;i++){v=((v<<5)+v)+s.charCodeAt(i);v=v&v;}return v>>>0;}
const D=JSON.parse(fs.readFileSync('data/week1-lesson3-rules.json','utf8'));
const P=JSON.parse(JSON.stringify(D.problems));
const FR=(t,b)=>'<span class="fr"><span>'+t+'</span><span>'+b+'</span></span>';
const F=s=>{const [a,b]=String(s).split('/'); return b?FR(a,b):a;};           // '3/10' -> a stacked fraction
const BOXED=v=>'<span class="wk-box" style="display:inline-block;padding:.15em .4em">'+v+'</span>';
const WRAP=v=>'<span style="display:inline-block;max-width:26em;white-space:normal;line-height:1.5">'+v+'</span>';
const I=v=>'<span class="ink-1">'+v+'</span>';
const ANS=s=>BOXED(I(F(s)));
const PR=e=>'ℙ('+e+')';

const PRODUCT='ℙ(A ∩ B) = ℙ(A)·ℙ(B | A)  (product rule)', ADD='ℙ(A ∪ B) = ℙ(A) + ℙ(B) − ℙ(A ∩ B)  (addition rule)', SLIP='ℙ(A ∩ B) = ℙ(A) + ℙ(B)';
const RULE_WHY={
  product:{[PRODUCT]:'“And” (∩) with one piece given: multiply. ℙ(A ∩ B) = ℙ(A)·ℙ(B | A).',
           [ADD]:'That finds “or” (∪). This asks for “and” (∩): the product rule.',
           [SLIP]:'“And” never adds: both together can not be more likely than one alone.'},
  add:{[ADD]:'“Or” (∪): add the two, then take the overlap away once so it is not counted twice.',
       [PRODUCT]:'That finds “and” (∩). This one is about “or” (∪): the addition rule.',
       [SLIP]:'That adds for “and”, which never works. This one is about “or” (∪): add, then take the overlap away.'}};
function ruleStep(rung,kind){
  const right=rung.options.find(o=>djb2(o)===rung.ch);
  if(right!==(kind==='add'?ADD:PRODUCT)) throw new Error('the frozen rule answer is not the '+kind+' rule');
  return {tool:'model',slot:'model',shuffle:true,noun:'a rule',label:'Step 2: The rule',ask:'Which rule connects the pieces? Drag it onto your paper.',
    dropText:'Drag the rule here',cards:rung.options.map(o=>({t:o,why:RULE_WHY[kind][o]})),ch:rung.ch};
}
function testStep(B,A){                                   // is B independent of A? compare ℙ(B | A) with ℙ(B)
  const right=PR(B+' | '+A)+' = '+PR(B)+' ?';
  return {tool:'model',slot:'model',shuffle:true,noun:'a test',label:'Step 2: The test',ask:'Independent means knowing one does not change the other. Which test shows that? Drag it onto your paper.',
    dropText:'Drag the test here',ch:djb2(right),cards:[
    {t:right,why:'Knowing '+A+', is '+B+' any more or less likely than overall? Compare '+PR(B+' | '+A)+' with '+PR(B)+'.'},
    {t:PR(B+' | '+A)+' = '+PR(A+' | '+B)+' ?',why:'That flips the “given”. Compare the chance of '+B+' when you know '+A+' with the chance of '+B+' overall.'},
    {t:PR(B+' ∩ '+A)+' = '+PR(B)+' + '+PR(A)+' ?',why:'“And” never adds. The test is whether knowing '+A+' changes '+PR(B)+'.'}]};
}
const take=(p,si)=>{const st=p.pipeline[si], i=st.sub.findIndex(s=>s.label==='Which rule?'); if(i<0) throw new Error(p.id+': no rule rung'); return st.sub.splice(i,1)[0];};

/* per problem: the drag step goes first (so every frozen step shifts by 1), then the paper */
const BUILD={
 t1(p){ p.pipeline.unshift(ruleStep(take(p,0),'product'));
   return [{tag:'1',slot:'model',l:PR('online ∩ card'),r:'= '+PR('online')+'·'+PR('card | online'),at:[0]},
     {tag:'2',l:'',r:'= ('+F('2/5')+')('+F('3/4')+')',at:[1,1]},{tag:'3',l:'',r:'= '+ANS('3/10'),at:[1]}]; },
 t2(p){ p.pipeline.unshift(ruleStep(take(p,0),'add'));
   return [{tag:'1',slot:'model',l:PR('pet ∪ garden'),r:'= '+PR('pet')+' + '+PR('garden')+' − '+PR('pet ∩ garden'),at:[0]},
     {tag:'2',l:'',r:'= '+F('2/5')+' + '+F('1/4')+' − '+F('1/10'),at:[1,0]},{l:'',r:'= '+F('13/20')+' − '+F('1/10'),at:[1,0]},
     {tag:'3',l:'',r:'= '+ANS('11/20'),at:[1]}]; },
 t3(p){ p.pipeline.unshift(testStep('pet','ground'));
   return [{tag:'1',slot:'model',l:PR('pet | ground'),r:'= '+PR('pet')+' ?',at:[0]},
     {tag:'2',l:PR('pet | ground'),r:'= '+F('10/40'),at:[1,1]},{l:'',r:'= '+ANS('1/4'),at:[1]},
     {tag:'3',l:PR('pet'),r:'= '+F('30/120'),at:[2,1]},{l:'',r:'= '+ANS('1/4'),at:[2]},
     {tag:'4',h:'Independent: '+F('1/4')+' = '+F('1/4'),at:[3]}]; },
 a1(p){ p.pipeline.unshift(ruleStep(take(p,0),'product'));
   p.workCheck=[{tag:'Check',l:'Table',r:'= '+F('12/120'),note:'vaccinated and flu'},{l:'',r:'= '+F('1/10')+' ✓'}];
   return [{tag:'0',h:'V := vaccinated, &nbsp;F := flu'},
     {tag:'1',slot:'model',l:PR('V ∩ F'),r:'= '+PR('V')+'·'+PR('F | V'),at:[0]},
     {tag:'2',l:'',r:'= ('+F('2/3')+')('+F('3/20')+')',at:[1,1]},{tag:'3',l:'',r:'= '+ANS('1/10'),at:[1]}]; },
 a2(p){ p.pipeline.unshift(ruleStep(take(p,0),'add'));
   return [{tag:'0',h:'V := vaccinated, &nbsp;F := flu'},
     {tag:'1',slot:'model',l:PR('V ∪ F'),r:'= '+PR('V')+' + '+PR('F')+' − '+PR('V ∩ F'),at:[0]},
     {tag:'2',l:'',r:'= '+F('2/3')+' + '+F('1/4')+' − '+F('1/10'),at:[1,2]},{tag:'3',l:'',r:'= '+ANS('49/60'),at:[1]}]; },
 a3(p){ p.pipeline.unshift(testStep('flu','vaccinated'));
   p.workCheck=[{tag:'Check',h:WRAP('The table has 12, not 20: vaccinated adults got flu less often than independence predicts.')}];
   return [{tag:'1',slot:'model',l:PR('flu | vaccinated'),r:'= '+PR('flu')+' ?',at:[0]},
     {tag:'2',l:PR('flu | vaccinated'),r:'= '+F('12/80'),at:[1,1]},{l:'',r:'= '+ANS('3/20'),at:[1]},
     {tag:'3',l:PR('flu'),r:'= '+F('30/120'),at:[2,1]},{l:'',r:'= '+ANS('1/4'),at:[2]},
     {tag:'4',h:'Not independent: '+F('3/20')+' ≠ '+F('1/4'),at:[3]},
     {tag:'5',l:'count',r:'= 120·'+PR('vaccinated')+'·'+PR('flu'),at:[4,0]},{l:'',r:'= 120·'+F('1/6'),at:[4,0]},{l:'',r:'= '+ANS('20'),at:[4]}]; },
 a4(p){ p.pipeline.unshift(ruleStep(take(p,0),'add'));
   p.workCheck=[{tag:'Check',h:'ℙ(bus) is '+F('1/2')+'. Knowing it is a weekend changes it to '+F('2/3')+' ✓'}];
   return [{tag:'0',h:'W := weekend, &nbsp;B := bus'},
     {tag:'1',slot:'model',l:PR('W ∪ B'),r:'= '+PR('W')+' + '+PR('B')+' − '+PR('W ∩ B'),at:[0]},
     {tag:'2',l:F('3/5'),r:'= '+F('3/10')+' + '+F('1/2')+' − '+PR('W ∩ B'),at:[1,0]},
     {l:F('3/5'),r:'= '+F('4/5')+' − '+PR('W ∩ B'),at:[1,0]},
     {l:PR('W ∩ B'),r:'= '+F('4/5')+' + (−'+F('3/5')+')',note:'change sides, change signs',at:[1]},
     {l:'',r:'= '+ANS('1/5'),at:[1]},
     {tag:'3',l:PR('W ∩ B'),r:'= '+PR('W')+'·'+PR('B | W'),at:[2,0]},
     {l:F('1/5'),r:'= '+F('3/10')+'·'+PR('B | W'),at:[2,0]},
     {l:PR('B | W'),r:'= '+F('10/3')+'·'+F('1/5'),note:'multiply by the reciprocal',at:[2]},
     {l:'',r:'= '+ANS('2/3'),at:[2]},
     {tag:'4',h:'Not independent: '+F('2/3')+' ≠ '+F('1/2'),at:[3]}]; }};

P.forEach(p=>{ if(!BUILD[p.id]) throw new Error('no paper for '+p.id); p.work=[{lines:BUILD[p.id](p)}]; delete p.reference; });

// Dec 3, 2026 (handoff): paper tags follow the rebuilt Lesson 3 handout's 6-step Plan
// (2 rule, 3 name the unknowns, 4 facts from the table, 5 solve for the missing piece, 6 substitute and answer).
const RETAG={product:{'0':'3','1':'2','2':'6','3':''},add:{'0':'3','1':'2','2':'6','3':''},
  indep:{'1':'2','2':'4','3':'','4':'6','5':'Check'},a4:{'0':'3','1':'2','2':'5','3':'5','4':'6'}};
const KIND={t1:'product',t2:'add',t3:'indep',a1:'product',a2:'add',a3:'indep',a4:'a4'};
P.forEach(p=>{ const m=RETAG[KIND[p.id]]; if(!m) throw new Error('no retag for '+p.id);
  p.work[0].lines.forEach(L=>{ if(L.tag==null) return; if(!(L.tag in m)) throw new Error(p.id+': tag '+L.tag+' has no new number');
    if(m[L.tag]==='') delete L.tag; else L.tag=m[L.tag]; }); });


// guards: gates point at real steps and rungs; one relation per r line; the frozen answers are what the paper shows
const ans=p=>p.pipeline.filter(s=>s.tool==='fraction'||s.tool==='numeric').map(s=>Array.isArray(s.answer)?s.answer.join('/'):String(s.answer));
P.forEach(p=>{
  p.work[0].lines.forEach(L=>{ if(!L.at) return; const st=p.pipeline[L.at[0]];
    if(!st || (L.at.length>1 && !(st.sub&&st.sub[L.at[1]]))) throw new Error(p.id+': work gate '+L.at+' points nowhere');
    if(L.r!=null && (L.r.replace(/<[^>]*>/g,'').match(/=/g)||[]).length!==1) throw new Error(p.id+': a line chains relations: '+L.r); });
  const txt=JSON.stringify(p.work); ans(p).forEach(a=>{ const [n,d]=a.split('/'); const shown=d?txt.includes('<span>'+n+'</span><span>'+d+'</span>'):txt.includes(n);
    if(!shown) throw new Error(p.id+': answer '+a+' is not on the paper'); });
});

const REF='<div class="ref-row"><div class="ref-cell"><div class="rc-t">2 · Write the rule</div><div class="rc-s" style="font-size:.8rem">“and”: ★SG-5 &nbsp;ℙ(A ∩ B) = ℙ(A)·ℙ(B | A)<br>“or”: ★SG-6 &nbsp;ℙ(A ∪ B) = ℙ(A) + ℙ(B) − ℙ(A ∩ B)</div></div>'+
 '<div class="ref-cell"><div class="rc-t">2 · Independent?</div><div class="rc-s" style="font-size:.8rem">★SG-7 &nbsp;ℙ(B | A) = ℙ(B)?<br>equal: independent · different: not</div></div></div>'+
 '<div class="ref-row" style="margin-top:8px"><div class="ref-cell"><div class="rc-t">4 · Facts from a table</div><div class="rc-s" style="font-size:.8rem">top over the group you are inside</div></div>'+
 '<div class="ref-cell"><div class="rc-t">5 · Solve for the missing piece</div><div class="rc-s" style="font-size:.8rem">added: change sides, change signs<br>multiplied: multiply both sides by the reciprocal</div></div></div>'+
 '<div class="ref-row" style="margin-top:8px"><div class="ref-cell"><div class="rc-t">6 · Substitute and answer</div><div class="rc-s" style="font-size:.8rem">simplify, say it in words, then check</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Symbols</div><div class="rc-s" style="font-size:.8rem">∩ and · ∪ or · | given</div></div></div>'+
 '<div class="ref-note">The Plan from your Lesson 3 handout. Saying it in words (Step 6) goes on your paper. Type a fraction like 3/10.</div>';

const page=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Week 1, Lesson 3 — Probability Rules &amp; Independence Checker</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Kalam:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/styles.css">
<style>${D.style}</style>
</head>
<body>
<header class="hdr">
  <div class="hdr-left"><a class="hdr-back" href="../index.html">&larr; All Checkers</a><h1>Probability Rules &amp; Independence</h1><div class="sub">Week 1 · Lesson 3 — Learning Lab</div></div>
  <div class="hdr-dots" id="hdrDots"></div>
</header>
<main class="main wide" id="main"><noscript><p>This checker needs JavaScript. Work the Learning Lab on paper and check with your teacher.</p></noscript></main>

<script src="../js/checker-kit.js"></script>
<script src="../js/tool-drag.js"></script>
<script src="../js/tool-fraction.js"></script>
<script>
/* Week 1 Lesson 3 Learning Lab, paper format. Suggested work on parchment on the left fills in as each step
   is checked; the question (and table) on the right; the f button opens the handout's Plan. Drag in the rule (or
   the independence test), then answer; a miss opens the plan one move at a time. Choice and drag answers are
   djb2 hashes. Built by build_w1l3.js from data/week1-lesson3-rules.json. */
K.run(${JSON.stringify(P,null,1)}, { layout:'work', reference:${JSON.stringify(REF)} });
</script>
</body>
</html>
`;
fs.writeFileSync('checkers/week1-lesson3-rules.html',page);
console.log('ok',page.length,P.map(p=>p.id+':'+ans(p).join(',')).join('  '));
