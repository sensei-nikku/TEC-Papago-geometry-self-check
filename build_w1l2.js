/* Week 1 Lesson 2 checker (Probability from Counts), converted to the paper format (work shell, engine
   v1.6.0) on Dec 3, 2026. Same 7 problems, answers, traps and messages as the split-layout checker: they are
   read from data/week1-lesson2-probability.json, frozen from the page before the conversion.
   What changed:
     - the rule ("Which rule?", a ladder rung) is now Plan 1, dragged onto the paper first: the cards are the
       same three rules, and each wrong card says why (from the old rung's nudge: given or not, which group)
     - the paper on the left fills in as the Probability Plan does: (0 list Ω), 1 the rule, 2-3 top over
       bottom, 4 the simplified fraction, 5 say it in words (shown when done)
     - the Probability Plan card moved into the Formula Box (the f button)
   The coarse answer and its ladder (Ω, top, bottom, fraction) are unchanged.
   Run: node build_w1l2.js  -> checkers/week1-lesson2-probability.html */
const fs=require('fs');
function djb2(s){var v=5381;for(var i=0;i<s.length;i++){v=((v<<5)+v)+s.charCodeAt(i);v=v&v;}return v>>>0;}
const D=JSON.parse(fs.readFileSync('data/week1-lesson2-probability.json','utf8'));
const P=JSON.parse(JSON.stringify(D.problems));

const G=v=>'<span class="ink-2">'+v+'</span>', U=v=>'<span class="ink-3">'+v+'</span>', I=v=>'<span class="ink-1">'+v+'</span>';
const FR=(t,b)=>'<span class="fr"><span>'+t+'</span><span>'+b+'</span></span>';
const BOXED=v=>'<span class="wk-box" style="display:inline-block;padding:.15em .4em">'+v+'</span>';   // inline-block so the box wraps a whole fraction
const WRAP=v=>'<span style="display:inline-block;max-width:26em;white-space:normal;line-height:1.5">'+v+'</span>';   // a sentence wraps on the paper
const OMEGA={t1:'{HH, HT, TH, TT}'};
const SAY={t1:'1 out of every 2 times you flip two coins, you get exactly one head.',
  t2:'3 out of every 10 students have a job and take evening classes.',
  t3:'6 out of every 11 students with a job take evening classes.',
  a1:'27 out of every 50 subscribers do not watch sports.',
  a2:'7 out of every 10 subscribers are under 30 or watch sports.',
  a3:'2 out of every 5 subscribers under 30 watch sports.',
  a4:'5 out of every 9 subscribers who do not watch sports are 30 or over.'};

const split=o=>{const [lhs,rhs]=o.split(' = '); const [top,bot]=rhs.split(' / '); return {lhs,top,bot};};
const hasGiven=lhs=>/\|/.test(lhs.replace(/^ℙ\(|\)$/g,''));
function whyFor(o,right){
  const r=split(right), c=split(o), given=hasGiven(r.lhs);
  if(o===right) return given?'There is a “given”: you are inside that group, so its count, '+r.bot+', is the bottom.'
                            :'No “given”: the group is everyone, so the bottom is |Ω|.';
  if(/Ω/.test(c.top)) return 'Upside down: everyone, |Ω|, goes on the bottom. A probability is never more than 1.';
  if(c.top!==r.top) return (/ᶜ/.test(r.top)?'ᶜ means not. ':'')+'The top is the event itself: '+r.top+'.';
  if(given) return c.bot==='|Ω|'?'There IS a “given”, so the group shrinks to that row or column: the bottom is '+r.bot+'.'
                                :'You flipped the “given”. The group AFTER the bar is the bottom: '+r.bot+'.';
  return 'There is no “given” (no bar), so the bottom is everyone, |Ω|.';
}

P.forEach(p=>{
  const coarse=p.pipeline[0], ri=coarse.sub.findIndex(s=>s.label==='Which rule?');
  if(ri<0) throw new Error(p.id+': no rule rung');
  const rule=coarse.sub.splice(ri,1)[0], right=rule.options.find(o=>djb2(o)===rule.ch);
  if(!right) throw new Error(p.id+': the rule hash matches no option');
  const model={tool:'model',slot:'model',shuffle:true,noun:'a rule',label:'Plan 1: The rule',
    ask:'Does it say “given” (a bar |)? Drag the rule that fits onto your paper.',dropText:'Drag the rule here',
    cards:rule.options.map(o=>({t:o,why:whyFor(o,right)})),ch:rule.ch};
  p.pipeline=[model,coarse];
  const sub=coarse.sub, iO=sub.findIndex(s=>/List Ω/.test(s.label)), iT=sub.findIndex(s=>/^Top/.test(s.label)), iB=sub.findIndex(s=>/^Bottom/.test(s.label));
  if(iT<0||iB<0) throw new Error(p.id+': no top or bottom rung');
  const r=split(right), [n,d]=coarse.answer;
  const lines=[];
  if(iO>=0) lines.push({tag:'0',l:'Ω',r:'= '+OMEGA[p.id],at:[1,iO]});
  lines.push({tag:'1',slot:'model',l:r.lhs,r:'= '+FR(G(r.top),U(r.bot)),at:[0]},
    {tag:'2, 3',l:'',r:'= '+FR(G(sub[iT].answer),U(sub[iB].answer)),at:[1,iB]},
    {tag:'4',l:'',r:'= '+BOXED(I(FR(n,d))),at:[1]});
  p.work=[{lines}];
  p.workCheck=[{tag:'5',h:WRAP('Say it: '+SAY[p.id])}];
  // the answer must be top over bottom, simplified
  const g=(a,b)=>b?g(b,a%b):a, k=g(sub[iT].answer,sub[iB].answer);
  if(sub[iT].answer/k!==n || sub[iB].answer/k!==d) throw new Error(p.id+': '+sub[iT].answer+'/'+sub[iB].answer+' does not simplify to '+n+'/'+d);
  delete p.reference;
});
// every work gate points at a real step or rung; one relation per line
P.forEach(p=>p.work[0].lines.forEach(L=>{ if(!L.at) return; const st=p.pipeline[L.at[0]];
  if(!st || (L.at.length>1 && !(st.sub&&st.sub[L.at[1]]))) throw new Error(p.id+': work gate '+L.at+' points nowhere');
  if(L.r!=null && (L.r.replace(/<[^>]*>/g,'').match(/=/g)||[]).length!==1) throw new Error(p.id+': a line chains relations'); }));

const REF='<div class="ref-row"><div class="ref-cell"><div class="rc-t">0 · No table?</div><div class="rc-s" style="font-size:.8rem">List Ω, every outcome</div></div>'+
 '<div class="ref-cell"><div class="rc-t">1 · The rule</div><div class="rc-s" style="font-size:.8rem">“given”? ℙ(A | B) = |A ∩ B| / |B|<br>no “given”: ℙ(E) = |E| / |Ω|</div></div></div>'+
 '<div class="ref-row" style="margin-top:8px"><div class="ref-cell"><div class="rc-t">2 · Top</div><div class="rc-s" style="font-size:.8rem">count the outcomes that count</div></div>'+
 '<div class="ref-cell"><div class="rc-t">3 · Bottom</div><div class="rc-s" style="font-size:.8rem">count the group you are inside</div></div></div>'+
 '<div class="ref-row" style="margin-top:8px"><div class="ref-cell"><div class="rc-t">Symbols</div><div class="rc-s" style="font-size:.8rem">∩ and &nbsp;·&nbsp; ∪ or &nbsp;·&nbsp; ᶜ not &nbsp;·&nbsp; | given</div></div>'+
 '<div class="ref-cell"><div class="rc-t">4 · 5</div><div class="rc-s" style="font-size:.8rem">simplify the fraction<br>then say it in words</div></div></div>'+
 '<div class="ref-note">With a “given”, the group after the bar is the one you are inside: its total is the bottom. Type a fraction like 3/10.</div>';

const page=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Week 1, Lesson 2 — Probability from Counts Checker</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Kalam:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/styles.css">
<style>${D.style}</style>
</head>
<body>
<header class="hdr">
  <div class="hdr-left"><a class="hdr-back" href="../index.html">&larr; All Checkers</a><h1>Probability from Counts</h1><div class="sub">Week 1 · Lesson 2 — Learning Lab</div></div>
  <div class="hdr-dots" id="hdrDots"></div>
</header>
<main class="main wide" id="main"><noscript><p>This checker needs JavaScript. Work the Learning Lab on paper and check with your teacher.</p></noscript></main>

<script src="../js/checker-kit.js"></script>
<script src="../js/tool-drag.js"></script>
<script src="../js/tool-fraction.js"></script>
<script>
/* Week 1 Lesson 2 Learning Lab, paper format. Suggested work on parchment on the left fills in as each step
   is checked; the question and the table are on the right; the f button opens the Probability Plan.
   Drag in the rule, then answer; a miss opens the Plan (Ω, top, bottom, fraction). Answers are djb2 hashes
   for choices and drags. Built by build_w1l2.js from data/week1-lesson2-probability.json. */
K.run(${JSON.stringify(P,null,1)}, { layout:'work', reference:${JSON.stringify(REF)} });
</script>
</body>
</html>
`;
fs.writeFileSync('checkers/week1-lesson2-probability.html',page);
console.log('ok',page.length,P.map(p=>p.id+':'+p.pipeline[1].answer.join('/')).join(' '));
