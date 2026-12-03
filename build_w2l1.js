/* Week 2 Lesson 1 checker (Translations & Reflections), converted to the paper format on Dec 3, 2026. Same 7
   problems, answers, traps and messages as the split-layout checker, read from
   data/week2-lesson1-translate-reflect.json (frozen before the conversion; the old generator is in git history).
   What changed: the maps-to rule is dragged onto the paper first (it was Plan 4, a ladder rung or a choice step);
   the paper fills in as the Transformation Plan does (rule, a and b, substitute, 6a x′ | 6b y′); working backward
   (A-3) is written with change sides, change signs; the Formula Box moved behind the f button.
   Shared pieces: paper_transform.js.
   Run: node build_w2l1.js  -> checkers/week2-lesson1-translate-reflect.html */
const fs=require('fs');
const T=require('./paper_transform.js');
const D=JSON.parse(fs.readFileSync('data/week2-lesson1-translate-reflect.json','utf8'));
const P=JSON.parse(JSON.stringify(D.problems));
const {n,pn,A_,B_,I_,BOX,M,PR}=T;

P.forEach(p=>{
  if(p.id==='a3'){                                         // working backward: the rule and the image are given
    const coarse=p.pipeline[0], mp=T.takeRung(coarse,'Plan 4: Maps to'), {step}=T.ruleStep(mp);
    p.pipeline=[step,coarse];
    const iC=T.rungAt(coarse,'Plan 3: Collect'), i6a=T.rungAt(coarse,'Plan 6a'), i6b=T.rungAt(coarse,'Plan 6b');
    const [a,b]=coarse.sub[iC].answer, [X,Y]=[1,-4], [x,y]=coarse.answer;
    if(x+a!==X||y+b!==Y) throw new Error('a3: the frozen answer does not map onto Q′(1, −4)');
    p.work=[{lines:[{tag:'2',slot:'model',l:'(x, y)',r:'↦ (x + '+A_('a')+', y + '+B_('b')+')',at:[0]},
        {tag:'3',h:A_('a = '+n(a))+', &nbsp;'+B_('b = '+n(b)),at:[1,iC]},
        {tag:'5',l:'(x + '+A_(pn(a))+', y + '+B_(pn(b))+')',r:'= (1, '+M+'4)',at:[1,i6a]}]},
      {cols:[[{tag:'6a',l:'x + '+A_(pn(a)),r:'= 1',at:[1,i6a]},{l:'x',r:'= 1 + '+A_(pn(-a)),at:[1,i6a]},{l:'',r:'= '+I_(n(x)),at:[1,i6a]}],
             [{tag:'6b',l:'y + '+B_(pn(b)),r:'= '+M+'4',at:[1,i6b]},{l:'y',r:'= '+M+'4 + '+B_(pn(-b)),at:[1,i6b]},{l:'',r:'= '+I_(n(y)),at:[1,i6b]}]]},
      {lines:[{h:BOX(I_('Q('+n(x)+', '+n(y)+')')),at:[1]}]}];
    p.workCheck=[{tag:'Check',l:'Q('+n(x)+', '+n(y)+')',r:'↦ ('+n(x)+' + '+pn(a)+', '+n(y)+' + '+pn(b)+')'},{l:'',r:'= (1, '+M+'4) ✓'}];
    p.workNote='change sides, change signs';
  }
  else if(p.pipeline.some(s=>s.tool==='plot')) T.plotProblem(p);
  else T.pointProblem(p);
  delete p.reference; delete p.workNote;
});
T.guard(P);

const L='⟨',R='⟩';
const REF='<div class="ref-row"><div class="ref-cell"><div class="rc-t">Translate '+L+'a, b'+R+'</div><div class="rc-s">(x, y) ↦ (x + a, y + b)</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Over the x-axis</div><div class="rc-s">(x, y) ↦ (x, −y)</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Over the y-axis</div><div class="rc-s">(x, y) ↦ (−x, y)</div></div></div>'+
 '<div class="ref-row" style="margin-top:8px"><div class="ref-cell"><div class="rc-t">Over y = x</div><div class="rc-s">(x, y) ↦ (y, x): swap</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Signs</div><div class="rc-s">right/up +, left/down −</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Working backward</div><div class="rc-s">change sides, change signs</div></div></div>'+
 '<div class="ref-note">The Plan: 1 formula group · 2 formula · 3 collect · 4 maps to · 5 substitute · 6 solve (6a x′, 6b y′). −x means the opposite of x. Type a point like (3, -5).</div>';

fs.writeFileSync('checkers/week2-lesson1-translate-reflect.html',T.page({title:'Week 2, Lesson 1 — Translations &amp; Reflections Checker',h1:'Translations &amp; Reflections',
  sub:'Week 2 · Lesson 1 — Learning Lab',tools:['tool-point.js','tool-plot.js'],P,REF,note:'Week 2 Lesson 1 Learning Lab. Built by build_w2l1.js.'}));
console.log('ok',P.map(p=>p.id+':'+p.pipeline.map(s=>s.tool).join('/')).join(' '));
