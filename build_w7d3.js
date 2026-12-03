/* Week 7 Day 3 checker (Volume of Spheres and Composite Solids), SY2627 Term 3. Work shell with
   drag-to-the-paper (engine v1.6.0), like the Week 7 checkers: suggested work on parchment on the left,
   the question on the right, the f button for the Formula Box.
   Steps (the Plan):
     1, 3, 4  label the sketch (drag): r or d, each part's height, V = ? (decoys: the radius as d, the width
              as r, the whole length as the cylinder's height)
     2        drag the model in. A sphere: V = (4/3)πr³; half a ball: (1/2)(4/3)πr³; a composite: add the parts
              it is built from, take away a hole. Decoys: r² for r³, a covering (4πr²), a whole ball for a
              dome, adding a hole, a cone for a cylinder.
     5        r from d = 2r when the width is given
     6        reiterate, substitute, answer with the calculator in one go (π key): the whole composite typed
              as it looks, no parts computed on the side.
   Coarse first: a miss opens the plan one move at a time. Nearest hundredth (as the class page asks) passes
   within 0.01 of the exact value; whole numbers are exact. Every work line holds one relation, and each
   letter and its values share an ink. The build stops if a trap lands on its answer, options or cards
   repeat, a work gate points nowhere, a line chains two relations, or an answer repeats a printed Week 7 answer.
   Run: node build_w7d3.js  -> checkers/week7-day3-spheres-composite.html */
const fs=require('fs');
function djb2(s){var v=5381;for(var i=0;i<s.length;i++){v=((v<<5)+v)+s.charCodeAt(i);v=v&v;}return v>>>0;}
const DOT='·',PI_='π',SQ='²',CU='³',MI='−',THIRD='(1/3)',FT='(4/3)',HALF='(1/2)',S1='₁',S2='₂';
const PI=Math.PI, TOL=0.01;
const f2=x=>(Math.floor(x*100+0.5)/100).toFixed(2);
const PIKEY='Use the '+PI_+' key, not 3.14. Type the whole line in one go.';

/* ---- step builders ---- */
function ch(label,ask,opts,i,nudge){
  if(new Set(opts).size!==opts.length) throw new Error(label+': duplicate options '+opts.join(' | '));
  return {tool:'choice',stack:true,label,ask,options:opts,ch:djb2(opts[i]),shuffle:true,nudges:[nudge]};}
function num(label,a,traps,nudge){
  const t=[];
  (traps||[]).forEach(([v,msg])=>{
    if(Math.abs(v-a)<=TOL){ if(msg!==PIKEY) throw new Error(label+': slip '+v+' passes as the answer '+a+' ('+msg+')'); return; }
    if(Math.abs(v-a)<=TOL+0.007) throw new Error(label+': trap '+v+' sits too close to the answer '+a+' ('+msg+')');
    if(t.some(u=>Math.abs(u.near-v)<0.015)) return;
    t.push({near:v,tol:0.006,msg});});
  return {tool:'numeric',label,answer:a,tol:TOL,closeBand:0.02,traps:t,nudges:[nudge]};}
function exact(label,a,traps,nudge){
  const t=[];
  (traps||[]).forEach(([v,msg])=>{
    if(Math.abs(v-a)<0.01) throw new Error(label+': trap '+v+' equals the answer '+a);
    if(t.some(u=>Math.abs(u.near-v)<0.01)) return;
    t.push({near:v,tol:0.006,msg});});
  return {tool:'numeric',label,answer:a,tol:0.005,closeBand:0.02,traps:t,nudges:[nudge]};}
function coarse(step,ladder){return Object.assign(step,{sub:ladder});}

/* ---- suggested-work HTML ---- */
const INK={V:1,r:2,d:3,l:4,w:5,h:6};          // the block with a hole uses l, w and r together: each its own ink
const V=x=>'<i class="ink-'+INK[x[0]]+'">'+x+'</i>';
const N=(x,v)=>'<span class="ink-'+INK[x]+'">'+v+'</span>';
const V_=V('V'),r_=V('r'),d_=V('d'),h_=V('h'),l_=V('l'),w_=V('w'),h1=V('h'+S1),h2=V('h'+S2);
const FR=(t,b)=>'<span class="fr"><span>'+t+'</span><span>'+b+'</span></span>';
const BOXED=v=>'<span class="wk-box">'+v+'</span>';
const SPH=FT+PI_+r_+CU, HEMI=HALF+FT+PI_+r_+CU, CYL=PI_+r_+SQ+h_;

/* ---- sketches: no labels drawn; each zone is a spot for one label ---- */
const G='<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">';
const svg=(W,H,aria,body,dots)=>'<svg class="wk-sketch" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="'+aria+'">'+G+body+'</g>'+(dots||'')+'</svg>';
function sphereFig(width){
  return {vb:[320,150], svg:svg(320,150,'Sketch: a sphere',
      '<circle cx="110" cy="75" r="58"/><path d="M52 75 A58 14 0 0 0 168 75"/><path d="M52 75 A58 14 0 0 1 168 75" stroke-dasharray="4 5" opacity=".45"/>'+
      (width?'<path d="M52 75 H168"/>':'<path d="M110 75 H168"/>'),
      width?'':'<circle cx="110" cy="75" r="2.3" fill="currentColor"/>'),
    zones:[width?{id:'d',x:110,y:100,anchor:'middle',name:'across the middle'}:{id:'r',x:139,y:100,anchor:'middle',name:'the radius'},
           {id:'V',x:196,y:36,anchor:'start',name:'beside the ball'}]};
}
function hemiFig(){
  return {vb:[320,140], svg:svg(320,140,'Sketch: half a ball (a bowl)',
      '<ellipse cx="110" cy="44" rx="60" ry="14"/><path d="M50 44 A60 60 0 0 0 170 44"/><path d="M110 44 H170"/>',
      '<circle cx="110" cy="44" r="2.3" fill="currentColor"/>'),
    zones:[{id:'r',x:140,y:22,anchor:'middle',name:'the radius across the top'},{id:'V',x:196,y:84,anchor:'start',name:'beside the bowl'}]};
}
function coneCylFig(){                                 // the cone's height is a dimension line left of the cone
  return {vb:[360,160], svg:svg(360,160,'Sketch: a cone on top of a cylinder',
      '<path d="M170 14 L122 74 M170 14 L218 74"/><path d="M122 74 A48 11 0 0 0 218 74"/><path d="M122 74 A48 11 0 0 1 218 74" stroke-dasharray="4 5" opacity=".45"/>'+
      '<path d="M170 14 V74" stroke-dasharray="5 4" opacity=".55"/><path d="M122 74 V132 M218 74 V132"/><path d="M122 132 A48 11 0 0 0 218 132"/>'+
      '<path d="M122 132 A48 11 0 0 1 218 132" stroke-dasharray="4 5" opacity=".45"/><path d="M170 132 H218"/>'+
      '<path d="M100 14 V74 M94 14 H106 M94 74 H106" stroke-width="1.2"/><path d="M106 14 H164" stroke-dasharray="2 4" opacity=".5" stroke-width="1.1"/>',
      '<circle cx="170" cy="132" r="2.3" fill="currentColor"/>'),
    zones:[{id:'r',x:194,y:151,anchor:'middle',name:'the radius of the bottom'},{id:'h2',x:90,y:44,anchor:'end',name:'the cone: from its tip down to its base'},
           {id:'h1',x:228,y:104,anchor:'start',name:'the side of the cylinder'},{id:'V',x:262,y:36,anchor:'start',name:'beside the solid'}]};
}
function binFig(){
  return {vb:[330,160], svg:svg(330,160,'Sketch: a cylinder with a dome on top',
      '<path d="M52 66 A48 48 0 0 1 148 66"/><path d="M52 66 A48 11 0 0 0 148 66" stroke-dasharray="4 5" opacity=".45"/>'+
      '<path d="M52 66 V132 M148 66 V132"/><path d="M52 132 A48 11 0 0 0 148 132"/><path d="M52 132 A48 11 0 0 1 148 132" stroke-dasharray="4 5" opacity=".45"/><path d="M100 132 H148"/>',
      '<circle cx="100" cy="132" r="2.3" fill="currentColor"/>'),
    zones:[{id:'r',x:124,y:151,anchor:'middle',name:'the radius of the bottom'},{id:'h',x:158,y:99,anchor:'start',name:'the side of the cylinder'},
           {id:'V',x:206,y:36,anchor:'start',name:'beside the bin'}]};
}
function capsuleFig(){
  return {vb:[330,140], svg:svg(330,140,'Sketch: a cylinder with half a ball on each end',
      '<path d="M100 40 H220 M100 100 H220"/><path d="M100 40 A30 30 0 0 0 100 100"/><path d="M220 40 A30 30 0 0 1 220 100"/>'+
      '<path d="M100 40 A9 30 0 0 0 100 100" stroke-dasharray="4 5" opacity=".45"/><path d="M220 40 A9 30 0 0 0 220 100" stroke-dasharray="4 5" opacity=".45"/>'+
      '<path d="M220 70 H250"/>',
      '<circle cx="220" cy="70" r="2.3" fill="currentColor"/>'),
    zones:[{id:'r',x:256,y:70,anchor:'start',name:'the radius of an end'},{id:'h',x:160,y:118,anchor:'middle',name:'the cylinder part'},
           {id:'V',x:160,y:22,anchor:'middle',name:'above the capsule'}]};
}
function blockHoleFig(){
  return {vb:[330,150], svg:svg(330,150,'Sketch: a block with a round hole drilled straight through',
      '<path d="M60 45 H180 V115 H60 Z"/><path d="M60 45 L100 18 H220 L180 45"/><path d="M180 115 L220 88 V18"/>'+
      '<path d="M60 115 L100 88 H220 M100 88 V18" stroke-dasharray="4 5" opacity=".45"/>'+
      '<ellipse cx="140" cy="31.5" rx="20" ry="6.5"/><path d="M120 31.5 V101.5 M160 31.5 V101.5" stroke-dasharray="3 4" opacity=".45"/><path d="M140 31.5 H160"/>',
      '<circle cx="140" cy="31.5" r="2" fill="currentColor"/>'),
    zones:[{id:'front',x:120,y:133,anchor:'middle',name:'the front edge of the base'},{id:'back',x:204,y:112,anchor:'start',name:'the edge going back'},
           {id:'h',x:54,y:80,anchor:'end',name:'the edge going up'},{id:'r',x:160,y:8,anchor:'middle',name:'the radius of the hole'},
           {id:'V',x:236,y:55,anchor:'start',name:'beside the block'}]};
}
function labelStep(cards,extra){
  const zs={}; cards.forEach(c=>[].concat(c.z||[]).forEach(z=>{(zs[z]=zs[z]||[]).push(djb2(c.t));}));
  const zones=Object.keys(zs).map(id=>({id,accept:zs[id].length===1?zs[id][0]:zs[id]}));
  if(new Set(cards.map(c=>c.t)).size!==cards.length) throw new Error('duplicate label cards '+cards.map(c=>c.t).join(' | '));
  return Object.assign({tool:'labels',slot:'sketch',shuffle:true,label:'Plan 1, 3, 4: Label your sketch',
    ask:'Put each label where it belongs on the sketch. Not every label belongs.',
    cards:cards.map(c=>{const o={t:c.t,why:c.why}; if(c.ink) o.ink=c.ink; if(c.k) o.k=c.k; return o;}),zones},extra||{});
}
function modelStep(cards){
  if(new Set(cards.map(c=>c.t)).size!==cards.length) throw new Error('duplicate model cards');
  return {tool:'model',slot:'model',shuffle:true,label:'Plan 2: The model',ask:'Which model fills this solid?',dropText:'Drag the model here',
    cards:cards.map(c=>({t:c.t,why:c.why})),ch:djb2(cards[0].t)};
}
function answerStep(subs,ans,traps,u){
  const ask=' (nearest hundredth, in '+u+CU+')';
  return coarse(num('Plan 6: Substitute and answer. V = ?'+ask,ans,traps,PIKEY),
    [ch('Plan 6: Substitute','Put the numbers in. Which is it?',subs,0,'Each number goes where its letter is.'),
     num('Plan 6: Answer. Simplify with the calculator, one go. V = ?'+ask,ans,traps,PIKEY)]);
}
const rCard=(r,u,z)=>({t:'r = '+r+' '+u,ink:INK.r,z,why:'r is the radius: from the center to the edge, '+r+' '+u+'.'});
const dDecoy=(r,u)=>({t:'d = '+r+' '+u,ink:INK.d,why:r+' '+u+' is the radius, center to edge. d goes all the way across: d = 2r.'});
const VQ={t:'V = ?',ink:INK.V,z:'V',why:'V is what you are looking for. It fills the whole solid, so it goes beside it.'};

/* ---- the generic problem: labels, model, (5 r from d), 6 answer ---- */
function prob(o){
  const {id,numLbl,prompt,given,u,fig,cards,models,formula,subHtml,subs,ans,traps,est,extra}=o, wd=o.d, r=o.r;
  const pipeline=[labelStep(cards,extra), modelStep(models)];
  const lines=[{tag:'2',slot:'model',l:V_,r:'= '+formula,at:[1]}];
  if(wd){ const k=pipeline.length;
    pipeline.push(exact('Plan 5: Find r. r = ? (in '+u+')',r,[[wd,wd+' '+u+' is d, all the way across. d = 2r, so r = d/2.'],[2*wd,'d = 2r: change sides, flip. 2 flips to 1/2.']],'Write d = 2r, then solve it for r.'));
    lines.push({tag:'5',l:d_,r:'= 2'+r_,at:[k]},{l:FR(d_,'2'),r:'= '+r_,note:'change sides, flip',at:[k]},{l:r_,r:'= '+FR(N('d',wd),'2'),at:[k]},{l:'',r:'= '+N('r',r),at:[k]}); }
  const k6=pipeline.length, aStr=f2(ans);
  pipeline.push(answerStep(subs,ans,traps,u));
  lines.push({tag:'6',l:V_,r:'= '+formula,at:[k6,0]},{l:'',r:'= '+subHtml,at:[k6,0]},{l:'',r:'≈ '+BOXED(N('V',aStr+' '+u+CU)),at:[k6]});
  const e=Number.isInteger(est)?String(est):est.toFixed(1);
  // 3 for π lowers what is added and lowers what is taken away, so the estimate can land either side
  const side=est<ans?'a little under ':'a little over ';
  const check=[{tag:'Check',l:V_,r:'≈ '+subHtml.replace(/π/g,'(3)'),note:'3 for '+PI_},{l:'',r:'= '+e+', '+side+aStr+' ✓'}];
  return {id,num:numLbl,prompt,given,want:'V, the volume, in '+u+CU,pipeline,work:[{lines:[{tag:'1, 3, 4',fig,slot:'sketch'}]},{lines}],workCheck:check,_ans:aStr};
}

/* ---- a ball (r or d given) ---- */
const SPH_MODELS=[{t:'V = '+FT+PI_+'r'+CU,why:'A sphere (a ball): V = (4/3)'+PI_+'r'+CU+'. Volume needs three lengths multiplied: r'+CU+'.'},
  {t:'V = '+FT+PI_+'r'+SQ,why:'Volume needs r'+CU+', three lengths multiplied. r'+SQ+' only makes an area.'},
  {t:'V = 4'+PI_+'r'+SQ,why:'4'+PI_+'r'+SQ+' covers a ball: surface area, in square units. V fills, in cubic units.'},
  {t:'V = '+THIRD+PI_+'r'+SQ+'h',why:'That fills a cone. A ball has no h: everything is the radius.'}];
function ballProb(o){
  const {r,u}=o, wd=o.d, A=4/3*PI*r**3;
  const cards=wd?[{t:'d = '+wd+' '+u,ink:INK.d,z:'d',why:wd+' '+u+' goes all the way across the middle: that is d.'},
                  {t:'r = '+wd+' '+u,ink:INK.r,why:wd+' '+u+' goes all the way across: that is d. r is half of it.'},VQ]
                :[rCard(r,u,'r'),dDecoy(r,u),VQ];
  const traps=[[3.14*4/3*r**3,PIKEY],[4/3*PI*r*r,'Volume needs r'+CU+': r '+DOT+' r '+DOT+' r, not r'+SQ+'.'],[PI*r**3,'Keep the 4/3: V = (4/3)'+PI_+'r'+CU+'.'],[4*PI*r*r,'4'+PI_+'r'+SQ+' covers the ball. V = (4/3)'+PI_+'r'+CU+'.']];
  if(wd) traps.push([4/3*PI*wd**3,'Cube the radius, not the width: r = d/2 = '+r+'. Using d makes it 8 times too big.']);
  const subs=['V = '+FT+PI_+'('+r+CU+')','V = '+FT+PI_+'('+r+SQ+')','V = '+FT+PI_+'('+(wd||2*r)+CU+')','V = 4'+PI_+'('+r+SQ+')'];
  return prob(Object.assign({},o,{fig:sphereFig(!!wd),cards,models:SPH_MODELS,formula:SPH,subHtml:FT+PI_+'('+N('r',r)+CU+')',subs,ans:A,traps,est:4*r**3}));
}
/* ---- half a ball (a bowl or a dome) ---- */
function hemiProb(o){
  const {r,u}=o, A=2/3*PI*r**3;
  const models=[{t:'V = '+HALF+FT+PI_+'r'+CU,why:'Half a ball: half of (4/3)'+PI_+'r'+CU+'.'},
    {t:'V = '+FT+PI_+'r'+CU,why:'That fills a whole ball. A bowl is half of one: (1/2)(4/3)'+PI_+'r'+CU+'.'},
    {t:'V = '+HALF+FT+PI_+'r'+SQ,why:'Volume needs r'+CU+', three lengths multiplied. r'+SQ+' only makes an area.'},
    {t:'V = 2'+PI_+'r'+SQ,why:'2'+PI_+'r'+SQ+' covers the curved part: an area, in square units. V fills.'}];
  const traps=[[4/3*PI*r**3,'That is a whole ball. A bowl is half of one.'],[2/3*PI*r*r,'Volume needs r'+CU+', not r'+SQ+'.'],[3.14*2/3*r**3,PIKEY],[2*PI*r*r,'2'+PI_+'r'+SQ+' covers the inside: an area. Use (1/2)(4/3)'+PI_+'r'+CU+'.']];
  const subs=['V = '+HALF+FT+PI_+'('+r+CU+')','V = '+FT+PI_+'('+r+CU+')','V = '+HALF+FT+PI_+'('+r+SQ+')','V = '+HALF+FT+PI_+'('+(2*r)+CU+')'];
  return prob(Object.assign({},o,{fig:hemiFig(),cards:[rCard(r,u,'r'),dDecoy(r,u),VQ],models,formula:HEMI,subHtml:HALF+FT+PI_+'('+N('r',r)+CU+')',subs,ans:A,traps,est:2*r**3}));
}

const P=[
 ballProb({id:'t1',numLbl:'T-1',r:7,u:'cm',
   prompt:'A ball has a radius of 7 cm. Find its volume, to the nearest hundredth.',
   given:[{v:'7 cm',k:'the radius r'}]}),
 ballProb({id:'t2',numLbl:'T-2',r:9,d:18,u:'cm',
   prompt:'A ball is 18 cm across. Find its volume, to the nearest hundredth.',
   given:[{v:'18 cm across',k:'all the way across the middle'}]}),
 hemiProb({id:'t3',numLbl:'T-3',r:5,u:'in',
   prompt:'A bowl is half a ball with a radius of 5 in. How much does it hold when full, to the nearest hundredth?',
   given:[{v:'5 in',k:'the radius r'},{v:'half a ball',k:'the shape'}]}),
 (()=>{ const r=3,H1=10,H2=4,u='cm', A=PI*r*r*H1+PI*r*r*H2/3;
   return prob({id:'t4',numLbl:'T-4',r,u,
   prompt:'A 3D-printed rocket is a cylinder with a radius of 3 cm and a height of 10 cm, with a cone 4 cm tall on top. The cone’s base matches the cylinder. Find its volume, to the nearest hundredth.',
   given:[{v:'3 cm',k:'the radius r (both parts)'},{v:'10 cm',k:'the cylinder: h'+S1},{v:'4 cm',k:'the cone: h'+S2}],
   fig:coneCylFig(),
   cards:[rCard(r,u,'r'),{t:'h'+S1+' = '+H1+' '+u,ink:INK.h,z:'h1',why:'h'+S1+' is the cylinder’s height: its side, '+H1+' '+u+'.'},
     {t:'h'+S2+' = '+H2+' '+u,ink:INK.h,z:'h2',why:'h'+S2+' is the cone’s height: straight up the middle of the cone, '+H2+' '+u+'.'},VQ,
     {t:'h'+S1+' = '+(H1+H2)+' '+u,ink:INK.h,why:(H1+H2)+' '+u+' is the whole rocket. Each part gets its own height: the cylinder '+H1+', the cone '+H2+'.'},dDecoy(r,u)],
   models:[{t:'V = '+PI_+'r'+SQ+'h'+S1+' + '+THIRD+PI_+'r'+SQ+'h'+S2,why:'Built from two parts: add them. The cylinder ('+PI_+'r'+SQ+'h'+S1+') plus the cone on top ('+THIRD+PI_+'r'+SQ+'h'+S2+').'},
     {t:'V = '+PI_+'r'+SQ+'h'+S1+' '+MI+' '+THIRD+PI_+'r'+SQ+'h'+S2,why:'The cone sits on top: add it. Take away is for a hole cut out.'},
     {t:'V = '+PI_+'r'+SQ+'h'+S1+' + '+PI_+'r'+SQ+'h'+S2,why:'A cone is 1/3 of the cylinder with its base and height: (1/3)'+PI_+'r'+SQ+'h'+S2+'.'},
     {t:'V = '+PI_+'r'+SQ+'h'+S1+' + '+HALF+FT+PI_+'r'+CU,why:'That puts a dome (half a ball) on top. This top is a cone.'}],
   formula:PI_+r_+SQ+h1+' + '+THIRD+PI_+r_+SQ+h2,
   subHtml:PI_+'('+N('r',r)+SQ+')('+N('h',H1)+') + '+THIRD+PI_+'('+N('r',r)+SQ+')('+N('h',H2)+')',
   subs:['V = '+PI_+'('+r+SQ+')('+H1+') + '+THIRD+PI_+'('+r+SQ+')('+H2+')','V = '+PI_+'('+r+SQ+')('+H2+') + '+THIRD+PI_+'('+r+SQ+')('+H1+')',
     'V = '+PI_+'('+r+SQ+')('+H1+') '+MI+' '+THIRD+PI_+'('+r+SQ+')('+H2+')','V = '+PI_+'('+r+SQ+')('+(H1+H2)+')'],
   ans:A, est:3*r*r*H1+r*r*H2,
   traps:[[PI*r*r*H1-PI*r*r*H2/3,'The cone sits on top: add it.'],[PI*r*r*(H1+H2),'A cone is 1/3 of a cylinder: (1/3)'+PI_+'r'+SQ+'h'+S2+'.'],
     [PI*r*r*H2+PI*r*r*H1/3,'Each height goes with its own part: '+H1+' with the cylinder, '+H2+' with the cone.'],[3.14*(r*r*H1+r*r*H2/3),PIKEY],[PI*r*r*H1,'Add the cone on top too.']]}); })(),
 ballProb({id:'a1',numLbl:'A-1',r:12,d:24,u:'cm',
   prompt:'A basketball is about 24 cm across. Find its volume, to the nearest hundredth.',
   given:[{v:'24 cm across',k:'all the way across the middle'}]}),
 (()=>{ const s=8,H=5,r=3,u='cm', A=s*s*H-PI*r*r*H;
   return prob({id:'a2',numLbl:'A-2',r,u,
   prompt:'A block is 8 cm by 8 cm by 5 cm. A round hole with a radius of 3 cm is drilled straight through the 5 cm thickness. Find the volume left, to the nearest hundredth.',
   given:[{v:'8 cm by 8 cm',k:'the base'},{v:'5 cm',k:'the thickness: h'},{v:'3 cm',k:'the radius of the hole'}],
   fig:blockHoleFig(),
   cards:[{t:'l = '+s+' '+u,ink:INK.l,k:'l',z:['front','back'],why:s+' '+u+' is a side of the square base.'},
     {t:'w = '+s+' '+u,ink:INK.w,k:'w',z:['front','back'],why:s+' '+u+' is a side of the square base.'},
     {t:'h = '+H+' '+u,ink:INK.h,z:'h',why:'h is the thickness, the edge going up. The hole goes all the way through it, so the hole is '+H+' '+u+' long too.'},
     rCard(r,u,'r'),VQ,dDecoy(r,u),{t:'h = '+s+' '+u,ink:INK.h,why:s+' '+u+' runs along the base. The thickness goes up: h = '+H+' '+u+'.'}],
   extra:{unique:[['front','back']],uniqueWhy:'{k} is already on the other side of the base. Each letter names one side: use the other letter here.'},
   models:[{t:'V = lwh '+MI+' '+PI_+'r'+SQ+'h',why:'The block (lwh) with the hole taken away. The hole is a cylinder as long as the block is thick: '+PI_+'r'+SQ+'h.'},
     {t:'V = lwh + '+PI_+'r'+SQ+'h',why:'The hole is taken out: take its volume away, do not add it.'},
     {t:'V = lwh '+MI+' '+THIRD+PI_+'r'+SQ+'h',why:'A drilled hole is a cylinder, straight all the way through, not a cone.'},
     {t:'V = lwh '+MI+' 2'+PI_+'rh',why:'2'+PI_+'rh is the inside wall of the hole: an area. Take away the hole’s volume: '+PI_+'r'+SQ+'h.'}],
   formula:l_+w_+h_+' '+MI+' '+CYL,
   subHtml:'('+N('l',s)+')('+N('w',s)+')('+N('h',H)+') '+MI+' '+PI_+'('+N('r',r)+SQ+')('+N('h',H)+')',
   subs:['V = ('+s+')('+s+')('+H+') '+MI+' '+PI_+'('+r+SQ+')('+H+')','V = ('+s+')('+s+')('+H+') + '+PI_+'('+r+SQ+')('+H+')',
     'V = ('+s+')('+s+')('+H+') '+MI+' 2'+PI_+'('+r+')('+H+')','V = ('+s+')('+s+')('+H+') '+MI+' '+PI_+'('+r+SQ+')('+s+')'],
   ans:A, est:s*s*H-3*r*r*H,
   traps:[[s*s*H+PI*r*r*H,'The hole is taken out: take its volume away.'],[s*s*H-PI*r*r*H/3,'A drilled hole is a cylinder, not a cone: no 1/3.'],
     [s*s*H-2*PI*r*H,'2'+PI_+'rh is the wall of the hole (an area). Take away '+PI_+'r'+SQ+'h.'],[s*s*H-PI*r*r*s,'The hole is as long as the block is thick: '+H+' '+u+', not '+s+'.'],
     [s*s*H-3.14*r*r*H,PIKEY],[PI*r*r*H,'That is the hole. The question asks for what is left: the block minus the hole.']]}); })(),
 (()=>{ const r=3,H=10,u='m', A=PI*r*r*H+2/3*PI*r**3;
   return prob({id:'a3',numLbl:'A-3',r,u,
   prompt:'A grain bin is a cylinder 10 m tall with a radius of 3 m, topped by a dome that is half a ball. Find its volume, to the nearest hundredth.',
   given:[{v:'3 m',k:'the radius r'},{v:'10 m',k:'the cylinder: h'},{v:'half a ball',k:'the dome on top'}],
   fig:binFig(),
   cards:[rCard(r,u,'r'),{t:'h = '+H+' '+u,ink:INK.h,z:'h',why:'h is the cylinder’s height: its side, '+H+' '+u+'. The dome only needs r.'},VQ,dDecoy(r,u),
     {t:'h = '+(H+r)+' '+u,ink:INK.h,why:(H+r)+' '+u+' would be the cylinder plus the dome. h is just the cylinder part: '+H+' '+u+'.'}],
   models:[{t:'V = '+PI_+'r'+SQ+'h + '+HALF+FT+PI_+'r'+CU,why:'Built from two parts: add them. The cylinder plus the dome, half a ball.'},
     {t:'V = '+PI_+'r'+SQ+'h + '+FT+PI_+'r'+CU,why:'That puts a whole ball on top. The dome is half a ball.'},
     {t:'V = '+PI_+'r'+SQ+'h + '+THIRD+PI_+'r'+SQ+'h',why:'That puts a cone on top. This roof is a dome: half a ball.'},
     {t:'V = '+PI_+'r'+SQ+'h '+MI+' '+HALF+FT+PI_+'r'+CU,why:'The dome sits on top: add it. Take away is for a hole cut out.'}],
   formula:CYL+' + '+HEMI,
   subHtml:PI_+'('+N('r',r)+SQ+')('+N('h',H)+') + '+HALF+FT+PI_+'('+N('r',r)+CU+')',
   subs:['V = '+PI_+'('+r+SQ+')('+H+') + '+HALF+FT+PI_+'('+r+CU+')','V = '+PI_+'('+r+SQ+')('+H+') + '+FT+PI_+'('+r+CU+')',
     'V = '+PI_+'('+r+SQ+')('+H+') + '+HALF+FT+PI_+'('+r+SQ+')','V = '+PI_+'('+r+SQ+')('+H+') '+MI+' '+HALF+FT+PI_+'('+r+CU+')'],
   ans:A, est:3*r*r*H+2*r**3,
   traps:[[PI*r*r*H+4/3*PI*r**3,'The dome is half a ball, not a whole one.'],[PI*r*r*H,'Add the dome on top too.'],[PI*r*r*H+2/3*PI*r*r,'The dome needs r'+CU+', not r'+SQ+'.'],
     [3.14*(r*r*H+2/3*r**3),PIKEY],[PI*r*r*H-2/3*PI*r**3,'The dome sits on top: add it.']]}); })(),
 (()=>{ const r=3,H=12,u='mm', A=PI*r*r*H+4/3*PI*r**3;
   return prob({id:'a4',numLbl:'A-4',r,u,
   prompt:'A pill capsule is a cylinder 12 mm long with half a ball on each end. The radius is 3 mm throughout. Find its volume, to the nearest hundredth.',
   given:[{v:'12 mm',k:'the cylinder part: h'},{v:'3 mm',k:'the radius r'},{v:'half a ball',k:'on each end'}],
   fig:capsuleFig(),
   cards:[rCard(r,u,'r'),{t:'h = '+H+' '+u,ink:INK.h,z:'h',why:'h is the cylinder part only, between the two ends: '+H+' '+u+'.'},VQ,dDecoy(r,u),
     {t:'h = '+(H+2*r)+' '+u,ink:INK.h,why:(H+2*r)+' '+u+' is the whole length, ends included. h is just the cylinder part: '+H+' '+u+'.'}],
   models:[{t:'V = '+PI_+'r'+SQ+'h + '+FT+PI_+'r'+CU,why:'The cylinder plus the two ends. Two halves of a ball make one whole ball: (4/3)'+PI_+'r'+CU+'.'},
     {t:'V = '+PI_+'r'+SQ+'h + '+HALF+FT+PI_+'r'+CU,why:'That is one end. There is half a ball on each end, and two halves make a whole ball.'},
     {t:'V = '+PI_+'r'+SQ+'h + 2'+FT+PI_+'r'+CU,why:'Two halves make one ball, not two.'},
     {t:'V = '+PI_+'r'+SQ+'h '+MI+' '+FT+PI_+'r'+CU,why:'The ends are part of the capsule: add them.'}],
   formula:CYL+' + '+SPH,
   subHtml:PI_+'('+N('r',r)+SQ+')('+N('h',H)+') + '+FT+PI_+'('+N('r',r)+CU+')',
   subs:['V = '+PI_+'('+r+SQ+')('+H+') + '+FT+PI_+'('+r+CU+')','V = '+PI_+'('+r+SQ+')('+H+') + '+HALF+FT+PI_+'('+r+CU+')',
     'V = '+PI_+'('+r+SQ+')('+(H+2*r)+') + '+FT+PI_+'('+r+CU+')','V = '+PI_+'('+r+SQ+')('+H+') + 2'+FT+PI_+'('+r+CU+')'],
   ans:A, est:3*r*r*H+4*r**3,
   traps:[[PI*r*r*H+2/3*PI*r**3,'There is half a ball on each end: two halves, one whole ball.'],[PI*r*r*H+8/3*PI*r**3,'Two halves make one ball, not two.'],
     [PI*r*r*(H+2*r)+4/3*PI*r**3,'h is the cylinder part only: '+H+' '+u+', not the whole length.'],[3.14*(r*r*H+4/3*r**3),PIKEY],[PI*r*r*H,'Add the two ends too.']]}); })()];

/* ---- build-time guards ---- */
const ANSWERS=P.map(p=>[p.id,p._ans]); P.forEach(p=>delete p._ans);
const TAKEN=['12.73','769.69','0.77','60','141.37','75.40','216','54','420','37.5','200','417.39','226.19','282.74',
  '3.375','235.62','301.59','120','314.16','94.25','400','1005.31','1017.88','37.70','113.10','904.78','376.99',
  '150.80','350','11.00','523.60','179.59','134.04','349.73','80','18','108.91','395.84','6','33.51','16.76',
  // and the Week 7 Day 1 checker, so the two self-checks never share an answer
  '140','502.65','552.92','8','706.86','45','17.68','33.93'];
ANSWERS.forEach(([id,a])=>{ if(TAKEN.includes(a)) throw new Error(id+': '+a+' is already a printed Week 7 answer'); });
if(new Set(ANSWERS.map(a=>a[1])).size!==ANSWERS.length) throw new Error('two problems share an answer');
P.forEach(p=>{
  const walk=s=>{ if(s.tool==='numeric') s.traps.forEach(t=>{ if(Math.abs(t.near-s.answer)<=s.tol+t.tol) throw new Error(p.id+': trap '+t.near+' overlaps '+s.label); }); (s.sub||[]).forEach(walk); };
  p.pipeline.forEach(walk);
  p.work.forEach(g=>g.lines.map(L=>L.at).forEach(at=>{ if(!at) return; const st=p.pipeline[at[0]];
    if(!st) throw new Error(p.id+': work gate '+at+' has no step'); if(at.length>1 && !(st.sub && st.sub[at[1]])) throw new Error(p.id+': work gate '+at+' has no rung'); }));
  const zf=p.work[0].lines[0].fig.zones.map(z=>z.id).sort().join(), zl=p.pipeline[0].zones.map(z=>z.id).sort().join();
  if(zf!==zl) throw new Error(p.id+': sketch zones '+zf+' do not match label zones '+zl);
});
P.forEach(p=>p.work.concat([{lines:p.workCheck}]).forEach(g=>g.lines.forEach(L=>{
  if(L.r==null) return; const rel=(L.r.replace(/<[^>]*>/g,'').match(/[=≈]/g)||[]).length;
  if(rel!==1) throw new Error(p.id+': a work line chains '+rel+' relations: '+L.r); })));
const txt=JSON.stringify(P);
['subtract','divide'].forEach(wd=>{ if(new RegExp('\\b'+wd,'i').test(txt)) throw new Error('uses "'+wd+'"'); });

const REF='<div class="ref-row"><div class="ref-cell"><div class="rc-t">Sphere (a ball)</div><div class="rc-s" style="font-size:.9rem">V = (4/3)'+PI_+'r'+CU+'</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Half a ball</div><div class="rc-s" style="font-size:.9rem">V = (1/2)(4/3)'+PI_+'r'+CU+'</div></div></div>'+
 '<div class="ref-row" style="margin-top:8px"><div class="ref-cell"><div class="rc-t">Cylinder · Prism</div><div class="rc-s" style="font-size:.78rem">V = '+PI_+'r'+SQ+'h &nbsp;'+DOT+'&nbsp; V = Bh = lwh</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Cone · Pyramid</div><div class="rc-s" style="font-size:.78rem">V = (1/3)'+PI_+'r'+SQ+'h &nbsp;'+DOT+'&nbsp; V = (1/3)Bh</div></div></div>'+
 '<div class="ref-row" style="margin-top:8px"><div class="ref-cell"><div class="rc-t">Composite</div><div class="rc-s" style="font-size:.78rem">built on: add the parts<br>cut out: take the part away</div></div>'+
 '<div class="ref-cell"><div class="rc-t">All the way across</div><div class="rc-s" style="font-size:.78rem">d = 2r, so d/2 = r<br>two heights? h'+S1+', h'+S2+'</div></div></div>'+
 '<div class="ref-note">Cube the radius, not the width. The Plan: 1 read and sketch '+DOT+' 2 write the formula (for a composite, one formula for the whole solid) '+DOT+' 3 name the unknown '+DOT+
 ' 4 facts as math '+DOT+' 5 find what is missing (r) '+DOT+' 6 reiterate, substitute, answer: the whole line in the calculator once, with the '+PI_+' key. Textbook: 11.6 Volumes of spheres.</div>';

const page=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Week 7, Day 3 — Volume of Spheres and Composite Solids Checker</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Kalam:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/styles.css">
</head>
<body>
<header class="hdr">
  <div class="hdr-left"><a class="hdr-back" href="../index.html">&larr; All Checkers</a><h1>Volume of Spheres and Composite Solids</h1><div class="sub">Week 7 · Day 3 — Learning Lab</div></div>
  <div class="hdr-dots" id="hdrDots"></div>
</header>
<main class="main wide" id="main"><noscript><p>This checker needs JavaScript. Work the Learning Lab on paper and check with your teacher.</p></noscript></main>

<script src="../js/checker-kit.js"></script>
<script src="../js/tool-drag.js"></script>
<script>
/* Week 7 Day 3 Learning Lab (Volume of Spheres and Composite Solids). Work shell: suggested work on parchment
   on the left fills in as each step is checked; the question is on the right; the f button opens the Formula
   Box. Label the sketch, drag in the model (add the parts; take a hole away), find r from a width, then
   substitute and answer in one go. A miss opens the Plan one move at a time. Nearest hundredth (tol 0.01).
   Choice and drag answers are djb2 hashes. */
K.run(${JSON.stringify(P,null,1)}, { layout:'work', reference:${JSON.stringify(REF)} });
</script>
</body>
</html>
`;
fs.writeFileSync('checkers/week7-day3-spheres-composite.html',page);
console.log('ok',page.length,JSON.stringify(ANSWERS));
