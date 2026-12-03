/* Week 2 Lesson 2 checker (Rotations & Symmetry), converted to the paper format on Dec 3, 2026. Same 7 problems,
   answers, traps and messages as the split-layout checker, read from data/week2-lesson2-rotate-symmetry.json
   (frozen before the conversion; the old generator is in git history). What changed: the maps-to rule is dragged
   onto the paper first (it was Plan 4, a ladder rung or a choice step); the paper fills in as the Transformation
   Plan does (rule, substitute, 6a x′ | 6b y′); the stop-sign problem drags in t = 360° · 1/n; the Formula Box
   moved behind the f button. Shared pieces: paper_transform.js.
   Run: node build_w2l2.js  -> checkers/week2-lesson2-rotate-symmetry.html */
const fs=require('fs');
const T=require('./paper_transform.js');
const D=JSON.parse(fs.readFileSync('data/week2-lesson2-rotate-symmetry.json','utf8'));
const P=JSON.parse(JSON.stringify(D.problems));
const FR=(a,b)=>'<span class="fr"><span>'+a+'</span><span>'+b+'</span></span>';

P.forEach(p=>{
  if(p.id==='a3'){                                         // the stop sign: lines of symmetry, then the smallest turn
    const right='t = 360° · 1/n';
    p.pipeline.unshift({tool:'model',slot:'model',shuffle:true,noun:'a formula',label:'Plan 2: The formula',ask:'Which formula gives the smallest turn? Drag it onto your paper.',
      dropText:'Drag the formula here',ch:T.djb2(right),cards:[
        {t:right,why:'A full turn is 360°. The n matching positions share it equally: 360° · 1/n.'},
        {t:'t = 360° · n',why:'That is n full turns. Share the 360° among the n positions: · 1/n.'},
        {t:'t = 180° · 1/n',why:'A full turn is 360°, not 180°.'}]});
    p.work=[{lines:[{tag:'0',h:'t := the smallest turn'},
      {tag:'1',l:'lines',r:'= '+T.I_('8'),note:'4 corner to corner, 4 side to side',at:[1]},
      {tag:'2',slot:'model',l:'t',r:'= 360° · '+FR('1','n'),at:[0]},
      {tag:'5',l:'',r:'= 360° · '+FR('1','8'),at:[2,0]},{tag:'6',l:'',r:'= '+T.BOX(T.I_('45°')),at:[2]}]}];
    p.workCheck=[{tag:'Check',h:'8 turns of 45° make a full 360° ✓'}];
  }
  else if(p.pipeline.some(s=>s.tool==='plot')) T.plotProblem(p);
  else T.pointProblem(p);
  delete p.reference;
});
T.guard(P);

const REF='<div class="ref-row"><div class="ref-cell"><div class="rc-t">Rotate 90°</div><div class="rc-s">(x, y) ↦ (−y, x)</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Rotate 180°</div><div class="rc-s">(x, y) ↦ (−x, −y)</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Rotate 270°</div><div class="rc-s">(x, y) ↦ (y, −x)</div></div></div>'+
 '<div class="ref-row" style="margin-top:8px"><div class="ref-cell"><div class="rc-t">Clockwise?</div><div class="rc-s">90° cw = 270° ccw</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Smallest turn</div><div class="rc-s">t = 360° · 1/n</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Opposite</div><div class="rc-s">−(−3) = 3</div></div></div>'+
 '<div class="ref-note">Turns are counterclockwise about the origin unless it says clockwise. The Plan: 1 group · 2 formula · 3 collect · 4 maps to · 5 substitute · 6 solve (6a x′, 6b y′). Type a point like (3, -5).</div>';

fs.writeFileSync('checkers/week2-lesson2-rotate-symmetry.html',T.page({title:'Week 2, Lesson 2 — Rotations &amp; Symmetry Checker',h1:'Rotations &amp; Symmetry',
  sub:'Week 2 · Lesson 2 — Learning Lab',tools:['tool-point.js','tool-plot.js'],P,REF,note:'Week 2 Lesson 2 Learning Lab. Built by build_w2l2.js.'}));
console.log('ok',P.map(p=>p.id+':'+p.pipeline.map(s=>s.tool).join('/')).join(' '));
