/* Week 2 Day 1 checker (Translations), SY2627 Term 3. Work shell with drag-to-the-paper (engine v1.6.0),
   like the Week 7 checkers: suggested work on parchment on the left, the question on the right, the f
   button for the Formula Box.
   Steps (the Plan, as in the Week 7 checkers):
     1, 3, 4  label the sketch of the move (drag): the starting point, the image P′ = ?, a and b
              (the decoys: a and b swapped, a left or down move left positive, the start written with a prime)
     2        drag the maps-to rule in (the decoys swap a and b, move backwards, or flip)
     5, 6     substitute, then simplify: 6a x′ and 6b y′ side by side. Coarse: one point typed in;
              a miss opens 5, 6a, 6b one move at a time.
   A triangle (A-4) gets one column per vertex. Every work line holds one relation (one = or ↦), and a
   letter and its values share an ink. The build stops if a trap lands on its answer, options or cards
   repeat, a work gate points nowhere, a line chains two relations, or an answer repeats a printed answer
   from the Week 2 Day 1 class page (I Do, We Do, Learning Lab, error analysis).
   Run: node build_w2d1.js  -> checkers/week2-day1-translations.html */
const fs=require('fs');
function djb2(s){var v=5381;for(var i=0;i<s.length;i++){v=((v<<5)+v)+s.charCodeAt(i);v=v&v;}return v>>>0;}
const M='−',PR='′',MT='↦',LA='⟨',RA='⟩',TRI='△';
const n=v=>v<0?M+(-v):String(v);                         // −3 with a real minus sign
const pn=v=>v<0?'('+n(v)+')':n(v);                       // + (−3): a negative in parentheses after +
const pair=(x,y)=>'('+n(x)+', '+n(y)+')';
const vec=(a,b)=>LA+n(a)+', '+n(b)+RA;

/* ---- step builders ---- */
function ch(label,ask,opts,i,nudge){
  if(new Set(opts).size!==opts.length) throw new Error(label+': duplicate options '+opts.join(' | '));
  return {tool:'choice',stack:true,label,ask,options:opts,ch:djb2(opts[i]),shuffle:true,nudges:[nudge]};}
function exact(label,a,traps,nudge){
  const t=[];
  (traps||[]).forEach(([v,msg])=>{ if(v===a) return; if(t.some(u=>u.near===v)) return; t.push({near:v,tol:0,msg});});
  return {tool:'numeric',label,answer:a,tol:0,closeBand:0,traps:t,nudges:[nudge]};}
function pt(label,a,traps,nudge){
  const t=[];
  (traps||[]).forEach(([p,msg])=>{ if(p[0]===a[0]&&p[1]===a[1]) return; if(t.some(u=>u.p[0]===p[0]&&u.p[1]===p[1])) return; t.push({p,msg});});
  return {tool:'point',label,answer:a,traps:t,nudges:[nudge]};}
function coarse(step,ladder){return Object.assign(step,{sub:ladder});}

/* ---- suggested-work HTML ---- */
const INK={a:2,b:3,img:1};
const A_=v=>'<span class="ink-2">'+v+'</span>', B_=v=>'<span class="ink-3">'+v+'</span>', I_=v=>'<span class="ink-1">'+v+'</span>';
const av='<i class="ink-2">a</i>', bv='<i class="ink-3">b</i>';
const BOXED=v=>'<span class="wk-box">'+v+'</span>';
const RULE='(x, y) '+MT+' (x + a, y + b)';
const RULE_H='(x + '+av+', y + '+bv+')';

/* the sketch: the slide drawn as across, then up or down, with the slide itself dashed. No labels drawn. */
function moveFig(a,b){
  const W=340,H=160, xs=a>0?80:250, xe=a>0?230:100, ys=b>0?122:38, ye=b>0?38:122;
  const head=(x,y,dx,dy)=>{const L=9,w=5; const bx=x-dx*L, by=y-dy*L; return '<path d="M'+x+' '+y+' L'+(bx-dy*w)+' '+(by+dx*w)+' M'+x+' '+y+' L'+(bx+dy*w)+' '+(by-dx*w)+'"/>';};
  const sx=Math.sign(xe-xs), sy=Math.sign(ye-ys), len=Math.hypot(xe-xs,ye-ys), ux=(xe-xs)/len, uy=(ye-ys)/len;
  return {vb:[W,H],
    svg:'<svg class="wk-sketch" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="Sketch: the slide, across and then up or down">'+
      '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+
      '<path d="M'+xs+' '+ys+' H'+(xe-sx*3)+'"/>'+head(xe-sx*3,ys,sx,0)+
      '<path d="M'+xe+' '+ys+' V'+(ye-sy*3)+'"/>'+head(xe,ye-sy*3,0,sy)+
      '<path d="M'+xs+' '+ys+' L'+(xe-ux*6)+' '+(ye-uy*6)+'" stroke-dasharray="5 5" opacity=".55"/>'+head(xe-ux*6,ye-uy*6,ux,uy).replace('<path','<path opacity=".55"')+
      '</g><circle cx="'+xs+'" cy="'+ys+'" r="3.4" fill="currentColor"/><circle cx="'+xe+'" cy="'+ye+'" r="3.4" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
    zones:[{id:'start',x:a>0?xs-10:xs+10,y:ys,anchor:a>0?'end':'start',name:'the starting point'},
           {id:'end',x:xe,y:b>0?ye-17:ye+17,anchor:'middle',name:'where it lands'},
           {id:'a',x:(xs+xe)/2,y:b>0?ys+18:ys-17,anchor:'middle',name:'the move across'},
           {id:'b',x:a>0?xe+10:xe-10,y:(ys+ye)/2,anchor:a>0?'start':'end',name:'the move up or down'}]};
}
function labelStep(cards){
  const zs={}; cards.forEach(c=>[].concat(c.z||[]).forEach(z=>{(zs[z]=zs[z]||[]).push(djb2(c.t));}));
  const zones=Object.keys(zs).map(id=>({id,accept:zs[id].length===1?zs[id][0]:zs[id]}));
  if(new Set(cards.map(c=>c.t)).size!==cards.length) throw new Error('duplicate label cards '+cards.map(c=>c.t).join(' | '));
  return {tool:'labels',slot:'sketch',shuffle:true,label:'Plan 1, 3, 4: Label your sketch',
    ask:'Sketch the slide: across, then up or down. Put each label where it belongs. Not every label belongs.',
    cards:cards.map(c=>{const o={t:c.t,why:c.why}; if(c.ink) o.ink=c.ink; return o;}),zones};
}
const MODELS=[{t:RULE,why:'A slide: a moves x across, b moves y up or down. Every point moves the same way.'},
  {t:'(x, y) '+MT+' (x + b, y + a)',why:'This one swaps them. a goes with x, and b goes with y.'},
  {t:'(x, y) '+MT+' (x '+M+' a, y '+M+' b)',why:'That moves the point backwards, the opposite way from the vector.'},
  {t:'(x, y) '+MT+' ('+M+'x, y)',why:'That is a flip over the y-axis. A translation is a slide.'}];
function modelStep(){
  return {tool:'model',slot:'model',shuffle:true,label:'Plan 2: The rule',ask:'Which maps-to rule moves the point?',dropText:'Drag the rule here',noun:'a rule',
    cards:MODELS.map(c=>({t:c.t,why:c.why})),ch:djb2(MODELS[0].t)};
}
/* the move cards: the right a and b, each swapped, and (for words) the sign of a left or down move left positive */
function moveCards(a,b,words){
  const across=a>0?'right '+a:'left '+(-a), updown=b>0?'up '+b:'down '+(-b);
  const c=[{t:'a = '+n(a),ink:INK.a,z:'a',why:'a is the move across: '+across+(a<0?', so a is negative.':'.')},
           {t:'b = '+n(b),ink:INK.b,z:'b',why:'b is the move up or down: '+updown+(b<0?', so b is negative.':'.')},
           {t:'a = '+n(b),ink:INK.a,why:n(b)+' is the move up or down. That is b. a is the move across.'},
           {t:'b = '+n(a),ink:INK.b,why:n(a)+' is the move across. That is a. b is the move up or down.'}];
  if(words){
    if(a<0) c.push({t:'a = '+(-a),ink:INK.a,why:'Left is negative: '+across+' is a = '+n(a)+'.'});
    if(b<0) c.push({t:'b = '+(-b),ink:INK.b,why:'Down is negative: '+updown+' is b = '+n(b)+'.'});
  }
  return c;
}
/* one vertex: steps 5, 6a, 6b as a coarse point step and its ladder */
function vertexStep(name,x,y,a,b){
  const X=x+a, Y=y+b;
  // right; a and b swapped; backwards; the sign of a dropped
  const subs=['('+n(x)+' + '+pn(a)+', '+n(y)+' + '+pn(b)+')',
    '('+n(x)+' + '+pn(b)+', '+n(y)+' + '+pn(a)+')',
    '('+n(x)+' '+M+' '+pn(a)+', '+n(y)+' '+M+' '+pn(b)+')',
    '('+n(x)+' + '+pn(-a)+', '+n(y)+' + '+pn(b)+')'];
  const swap='a goes with x, and b goes with y. You added them the other way.';
  return coarse(pt('Plan 5, 6: Substitute and simplify. '+name+PR+' = ?',[X,Y],
      [[[x+b,y+a],swap],[[x-a,y-b],'You moved backwards. Add a to x and b to y, signs and all.'],
       [[x-a,Y],'Check the sign of a: right is +, left is '+M+'.'],[[X,y-b],'Check the sign of b: up is +, down is '+M+'.']],
      'Write the rule, put a and b in, then simplify one coordinate at a time.'),
    [ch('Plan 5: Substitute','Put '+name+pair(x,y)+', a and b into the rule. Which is it?',subs,0,'x + a and y + b: the x of the point goes with a, the y goes with b.'),
     exact('Plan 6a: Simplify the x part. x'+PR+' = ?',X,[[x-a,'Add a, signs and all: '+n(x)+' + '+pn(a)+'.'],[x+b,swap]],'x'+PR+' = x + a. Adding a negative moves left.'),
     exact('Plan 6b: Simplify the y part. y'+PR+' = ?',Y,[[y-b,'Add b, signs and all: '+n(y)+' + '+pn(b)+'.'],[y+a,swap]],'y'+PR+' = y + b. Adding a negative moves down.')]);
}
function vertexLines(name,x,y,a,b,k,tags){
  return [{tag:tags[0],l:name+pair(x,y),r:MT+' ('+n(x)+' + '+A_(pn(a))+', '+n(y)+' + '+B_(pn(b))+')',at:[k,0]},
    {tag:tags[1],l:'x'+PR,r:'= '+n(x)+' + '+A_(pn(a)),at:[k,0]},{l:'',r:'= '+I_(n(x+a)),at:[k,1]},
    {tag:tags[2],l:'y'+PR,r:'= '+n(y)+' + '+B_(pn(b)),at:[k,0]},{l:'',r:'= '+I_(n(y+b)),at:[k,2]},
    {h:BOXED(I_(name+PR+pair(x+a,y+b))),at:[k]}];
}

/* ---- one point ---- */
function pointProb(o){
  const {id,numLbl,prompt,given,name,x,y,a,b,words}=o;
  const cards=[{t:name+pair(x,y),z:'start',why:name+' is where it starts: '+pair(x,y)+'.'},
    {t:name+PR+' = ?',ink:INK.img,z:'end',why:name+PR+' ('+name+' prime) is the image: where it lands. That is what you find.'}]
    .concat(moveCards(a,b,words),[{t:name+PR+pair(x,y),why:pair(x,y)+' is where it starts, so it is '+name+', with no prime. The prime mark '+PR+' means the image.'}]);
  const pipeline=[labelStep(cards),modelStep(),vertexStep(name,x,y,a,b)];
  const L=vertexLines(name,x,y,a,b,2,['5','6a','6b']);
  const work=[{lines:[{tag:'1, 3, 4',fig:moveFig(a,b),slot:'sketch'}]},
    {lines:[{tag:'2',slot:'model',l:'(x, y)',r:MT+' '+RULE_H,at:[1]},L[0]]},
    {cols:[[L[1],L[2]],[L[3],L[4]]]},
    {lines:[L[5]]}];
  const check=[{tag:'Check',h:'Across: '+n(x)+' to '+n(x+a)+' is '+(a>0?'right ':'left ')+Math.abs(a)+'.'},{h:'Up or down: '+n(y)+' to '+n(y+b)+' is '+(b>0?'up ':'down ')+Math.abs(b)+'. ✓'}];
  return {id,num:numLbl,prompt,given,want:name+PR+', the image, as (x, y)',pipeline,work,workCheck:check,_ans:[pair(x+a,y+b)]};
}
/* ---- a triangle: one column per vertex ---- */
function triProb(o){
  const {id,numLbl,prompt,given,V,a,b}=o, names=V.map(v=>v[0]).join('');
  const cards=[{t:TRI+names,z:'start',why:TRI+names+' is where it starts.'},
    {t:TRI+V.map(v=>v[0]+PR).join('')+' = ?',ink:INK.img,z:'end',why:'The image, with every vertex primed: that is what you find.'}].concat(moveCards(a,b,false));
  const pipeline=[labelStep(cards),modelStep()].concat(V.map(([nm,x,y])=>vertexStep(nm,x,y,a,b)));
  // one block per vertex, each laid out like a single point: 5 on top, 6a | 6b beneath, then the image.
  // (Three columns side by side are too narrow on the paper for the maps-to lines.)
  const blocks=[].concat(...V.map(([nm,x,y],i)=>{const L=vertexLines(nm,x,y,a,b,2+i,['5','6a','6b']);
    return [{lines:[L[0]]},{cols:[[L[1],L[2]],[L[3],L[4]]]},{lines:[L[5]]}];}));
  const work=[{lines:[{tag:'1, 3, 4',fig:moveFig(a,b),slot:'sketch'}]},
    {lines:[{tag:'2',slot:'model',l:'(x, y)',r:MT+' '+RULE_H,at:[1]}]}].concat(blocks);
  const check=[{tag:'Check',h:'Every vertex moved '+(a>0?'right ':'left ')+Math.abs(a)+', '+(b>0?'up ':'down ')+Math.abs(b)+'.'},{h:'Same size, same shape. ✓'}];
  return {id,num:numLbl,prompt,given,want:'the image triangle',pipeline,work,workCheck:check,_ans:V.map(([nm,x,y])=>pair(x+a,y+b))};
}

const P=[
 pointProb({id:'t1',numLbl:'T-1',name:'P',x:1,y:4,a:5,b:-3,
   prompt:'Translate P(1, 4) by the vector '+vec(5,-3)+'. Find P'+PR+'.',
   given:[{v:'P(1, 4)',k:'the starting point'},{v:vec(5,-3),k:'the vector'}]}),
 pointProb({id:'t2',numLbl:'T-2',name:'Q',x:-2,y:3,a:4,b:2,
   prompt:'Translate Q('+M+'2, 3) by the vector '+vec(4,2)+'. Find Q'+PR+'.',
   given:[{v:'Q('+M+'2, 3)',k:'the starting point'},{v:vec(4,2),k:'the vector'}]}),
 pointProb({id:'t3',numLbl:'T-3',name:'R',x:3,y:-1,a:-6,b:5,
   prompt:'Translate R(3, '+M+'1) by the vector '+vec(-6,5)+'. Find R'+PR+'.',
   given:[{v:'R(3, '+M+'1)',k:'the starting point'},{v:vec(-6,5),k:'the vector'}]}),
 pointProb({id:'t4',numLbl:'T-4',name:'K',x:-1,y:-2,a:-3,b:7,words:true,
   prompt:'A robot at K('+M+'1, '+M+'2) moves 3 squares left and 7 squares up. Where does it land?',
   given:[{v:'K('+M+'1, '+M+'2)',k:'where it starts'},{v:'3 left, 7 up',k:'the move'}]}),
 pointProb({id:'a1',numLbl:'A-1',name:'S',x:0,y:-4,a:-2,b:-3,
   prompt:'Translate S(0, '+M+'4) by the vector '+vec(-2,-3)+'. Find S'+PR+'.',
   given:[{v:'S(0, '+M+'4)',k:'the starting point'},{v:vec(-2,-3),k:'the vector'}]}),
 pointProb({id:'a2',numLbl:'A-2',name:'H',x:4,y:6,a:2,b:-9,words:true,
   prompt:'A crane hook at H(4, 6) moves 2 units right and 9 units down. Where does it end?',
   given:[{v:'H(4, 6)',k:'where it starts'},{v:'2 right, 9 down',k:'the move'}]}),
 pointProb({id:'a3',numLbl:'A-3',name:'W',x:-5,y:-1,a:7,b:-4,
   prompt:'Translate W('+M+'5, '+M+'1) by the vector '+vec(7,-4)+'. Find W'+PR+'.',
   given:[{v:'W('+M+'5, '+M+'1)',k:'the starting point'},{v:vec(7,-4),k:'the vector'}]}),
 triProb({id:'a4',numLbl:'A-4',V:[['D',-3,1],['E',0,1],['F',-3,4]],a:4,b:-5,
   prompt:'Translate '+TRI+'DEF with D('+M+'3, 1), E(0, 1) and F('+M+'3, 4) by '+vec(4,-5)+'. Find D'+PR+', E'+PR+' and F'+PR+'.',
   given:[{v:'D('+M+'3, 1)',k:''},{v:'E(0, 1)',k:''},{v:'F('+M+'3, 4)',k:''},{v:vec(4,-5),k:'the vector'}]})];

/* ---- build-time guards ---- */
const ANSWERS=P.map(p=>[p.id,p._ans]); P.forEach(p=>delete p._ans);
// printed on the Week 2 Day 1 class page (I Do, We Do, Learning Lab, error analysis)
const TAKEN=['(−4, 3)','(−1, 3)','(−3, 6)','(2, −2)','(5, 3)','(−2, 5)','(4, −1)','(−2, 6)','(0, −1)','(3, −5)','(5, 6)'];
ANSWERS.forEach(([id,a])=>a.forEach(x=>{ if(TAKEN.includes(x)) throw new Error(id+': '+x+' is already a printed answer'); }));
const flat=g=>g.cols?[].concat(...g.cols):g.lines;
P.forEach(p=>{
  const walk=s=>{
    if(s.tool==='numeric') s.traps.forEach(t=>{ if(t.near===s.answer) throw new Error(p.id+': trap '+t.near+' is the answer in '+s.label); });
    if(s.tool==='point') s.traps.forEach(t=>{ if(t.p[0]===s.answer[0]&&t.p[1]===s.answer[1]) throw new Error(p.id+': trap is the answer in '+s.label); });
    (s.sub||[]).forEach(walk);};
  p.pipeline.forEach(walk);
  p.work.forEach(g=>flat(g).map(L=>L.at).forEach(at=>{ if(!at) return; const st=p.pipeline[at[0]];
    if(!st) throw new Error(p.id+': work gate '+at+' has no step'); if(at.length>1 && !(st.sub && st.sub[at[1]])) throw new Error(p.id+': work gate '+at+' has no rung'); }));
  const zf=p.work[0].lines[0].fig.zones.map(z=>z.id).sort().join(), zl=p.pipeline[0].zones.map(z=>z.id).sort().join();
  if(zf!==zl) throw new Error(p.id+': sketch zones '+zf+' do not match label zones '+zl);
});
P.forEach(p=>p.work.concat([{lines:p.workCheck}]).forEach(g=>flat(g).forEach(L=>{
  if(L.r==null) return; const rel=(L.r.replace(/<[^>]*>/g,'').match(/[=≈↦]/g)||[]).length;
  if(rel!==1) throw new Error(p.id+': a work line holds '+rel+' relations: '+L.r); })));
const txt=JSON.stringify(P);
['subtract','divide'].forEach(wd=>{ if(new RegExp('\\b'+wd,'i').test(txt)) throw new Error('uses "'+wd+'"'); });

const REF='<div class="ref-row"><div class="ref-cell"><div class="rc-t">Translation T'+LA+'a, b'+RA+'</div><div class="rc-s" style="font-size:.9rem">(x, y) '+MT+' (x + a, y + b)</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Which letter?</div><div class="rc-s" style="font-size:.8rem">a: across (goes with x)<br>b: up or down (goes with y)</div></div></div>'+
 '<div class="ref-row" style="margin-top:8px"><div class="ref-cell"><div class="rc-t">Signs</div><div class="rc-s" style="font-size:.8rem">right +, left '+M+'<br>up +, down '+M+'</div></div>'+
 '<div class="ref-cell"><div class="rc-t">The prime mark</div><div class="rc-s" style="font-size:.8rem">P is where it starts<br>P'+PR+' (P prime) is the image</div></div></div>'+
 '<div class="ref-note">a and b are parameters: fixed for this one slide. x and y are variables: they stand for every point, and a given point gives them values. '+
 'The Plan: 1 read and sketch · 2 write the rule · 3 name the unknown (P'+PR+') · 4 facts as math (a, b) · 5 substitute · 6 simplify: 6a x'+PR+', 6b y'+PR+'. '+
 'Type a point like (3, -5). Textbook: 9.1 Translations.</div>';

const page=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Week 2, Day 1 — Translations Checker</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Kalam:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/styles.css">
</head>
<body>
<header class="hdr">
  <div class="hdr-left"><a class="hdr-back" href="../index.html">&larr; All Checkers</a><h1>Translations</h1><div class="sub">Week 2 · Day 1 — Learning Lab</div></div>
  <div class="hdr-dots" id="hdrDots"></div>
</header>
<main class="main wide" id="main"><noscript><p>This checker needs JavaScript. Work the Learning Lab on paper and check with your teacher.</p></noscript></main>

<script src="../js/checker-kit.js"></script>
<script src="../js/tool-drag.js"></script>
<script src="../js/tool-point.js"></script>
<script>
/* Week 2 Day 1 Learning Lab (Translations). Work shell: suggested work on parchment on the left fills
   in as each step is checked; the question is on the right; the f button opens the Formula Box.
   Label the sketch of the slide, drag in the rule, then substitute and simplify (6a x', 6b y').
   A miss opens the Plan one move at a time. Choice and drag answers are djb2 hashes. */
K.run(${JSON.stringify(P,null,1)}, { layout:'work', reference:${JSON.stringify(REF)} });
</script>
</body>
</html>
`;
fs.writeFileSync('checkers/week2-day1-translations.html',page);
console.log('ok',page.length,JSON.stringify(ANSWERS));
