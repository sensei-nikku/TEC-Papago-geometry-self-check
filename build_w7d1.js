/* Week 7 Day 1 checker (Volume of Prisms and Cylinders), SY2627 Term 3. Work shell with drag-to-the-paper
   (engine v1.6.0), like the Term 2 Week 7 checkers: suggested work on parchment on the left, the question on
   the right, the f button for the Formula Box. Volume only (Dec 1 plan): V = Bh, V = πr²h, Cavalieri for a
   slanted cylinder, a missing height from V = Bh, and cm³ to liters.
   Steps (the Plan):
     1, 3, 4  label the sketch (drag): the given numbers, the unknown (V = ? or h = ?), and the volume as a
              fact when it is given ("holds 2 liters" -> V = 2000 cm³). Decoys: the radius as d, the width as r,
              the slanted side as h, liters left as cm³, area units for a volume.
     2        drag the model in (decoys: the 1/3 of a pyramid or cone, a surface area, the label 2πrh)
     5        in-between numbers: 5 B = lw for a box; 5 r from d = 2r; then (missing height) solve for h with
              letters only: change sides, flip
     6        reiterate, substitute, answer with the calculator in one go (π key). Liters: one more line.
   Coarse first: a miss opens the plan one move at a time. Nearest hundredth (as the class page asks) passes
   within 0.01 of the exact value; whole numbers are exact. Every work line holds one relation, and each
   letter and its values share an ink. The build stops if a trap lands on its answer, options or cards
   repeat, a work gate points nowhere, a line chains two relations, or an answer repeats a printed Week 7 answer.
   Run: node build_w7d1.js  -> checkers/week7-day1-prisms-cylinders.html */
const fs=require('fs');
function djb2(s){var v=5381;for(var i=0;i<s.length;i++){v=((v<<5)+v)+s.charCodeAt(i);v=v&v;}return v>>>0;}
const DOT='·',PI_='π',SQ='²',CU='³',MI='−',THIRD='(1/3)';
const PI=Math.PI, TOL=0.01;
const f2=x=>(Math.floor(x*100+0.5)/100).toFixed(2);
const PIKEY='Use the '+PI_+' key, not 3.14. Type the whole line in one go.';
const FLIP='Change sides, flip: what multiplies h moves to the other side as its flip.';

/* ---- step builders ---- */
function ch(label,ask,opts,i,nudge){
  if(new Set(opts).size!==opts.length) throw new Error(label+': duplicate options '+opts.join(' | '));
  return {tool:'choice',stack:true,label,ask,options:opts,ch:djb2(opts[i]),shuffle:true,nudges:[nudge]};}
function num(label,a,traps,nudge){                                 // a hundredth answer: 0.01 of wiggle room
  const t=[];
  (traps||[]).forEach(([v,msg])=>{
    if(Math.abs(v-a)<=TOL){ if(msg!==PIKEY) throw new Error(label+': slip '+v+' passes as the answer '+a+' ('+msg+')'); return; }
    if(Math.abs(v-a)<=TOL+0.007) throw new Error(label+': trap '+v+' sits too close to the answer '+a+' ('+msg+')');
    if(t.some(u=>Math.abs(u.near-v)<0.015)) return;
    t.push({near:v,tol:0.006,msg});});
  return {tool:'numeric',label,answer:a,tol:TOL,closeBand:0.02,traps:t,nudges:[nudge]};}
function exact(label,a,traps,nudge){                               // a whole number (or a short decimal): exact
  const t=[];
  (traps||[]).forEach(([v,msg])=>{
    if(Math.abs(v-a)<0.01) throw new Error(label+': trap '+v+' equals the answer '+a);
    if(t.some(u=>Math.abs(u.near-v)<0.01)) return;
    t.push({near:v,tol:0.006,msg});});
  return {tool:'numeric',label,answer:a,tol:0.005,closeBand:0.02,traps:t,nudges:[nudge]};}
function coarse(step,ladder){return Object.assign(step,{sub:ladder});}

/* ---- suggested-work HTML ---- */
const INK={V:1,l:2,r:2,w:3,d:3,B:4,h:6};
const V=x=>'<i class="ink-'+INK[x]+'">'+x+'</i>';
const N=(x,v)=>'<span class="ink-'+INK[x]+'">'+v+'</span>';
const V_=V('V'),B_=V('B'),h_=V('h'),r_=V('r'),l_=V('l'),w_=V('w'),d_=V('d');
const FR=(t,b)=>'<span class="fr"><span>'+t+'</span><span>'+b+'</span></span>';
const BOXED=v=>'<span class="wk-box">'+v+'</span>';
const show=x=>String(x);

/* ---- sketches: no labels drawn; each zone is a spot for one label ---- */
function boxFig(){
  return {vb:[330,150],
    svg:'<svg class="wk-sketch" viewBox="0 0 330 150" width="330" height="150" role="img" aria-label="Sketch: a box">'+
      '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+
      '<path d="M60 45 H180 V115 H60 Z"/><path d="M60 45 L100 18 H220 L180 45"/><path d="M180 115 L220 88 V18"/>'+
      '<path d="M60 115 L100 88 H220 M100 88 V18" stroke-dasharray="4 5" opacity=".45"/></g></svg>',
    zones:[{id:'front',x:120,y:133,anchor:'middle',name:'the front edge of the base'},{id:'back',x:204,y:112,anchor:'start',name:'the edge going back'},
           {id:'h',x:54,y:80,anchor:'end',name:'the edge going up'},{id:'V',x:236,y:55,anchor:'start',name:'beside the box'}]};
}
function canFig(width){
  return {vb:[330,140],
    svg:'<svg class="wk-sketch" viewBox="0 0 330 140" width="330" height="140" role="img" aria-label="Sketch: a cylinder">'+
      '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">'+
      '<ellipse cx="100" cy="40" rx="48" ry="11"/><path d="M52 40 V118 M148 40 V118"/><path d="M52 118 A48 11 0 0 0 148 118"/>'+
      '<path d="M52 118 A48 11 0 0 1 148 118" stroke-dasharray="4 5" opacity=".45"/>'+(width?'<path d="M52 40 H148"/>':'<path d="M100 40 H148"/>')+'</g>'+
      (width?'':'<circle cx="100" cy="40" r="2.3" fill="currentColor"/>')+'</svg>',
    zones:[width?{id:'d',x:100,y:19,anchor:'middle',name:'across the top'}:{id:'r',x:124,y:19,anchor:'middle',name:'the radius'},
           {id:'h',x:158,y:81,anchor:'start',name:'the side going up'},{id:'V',x:222,y:81,anchor:'start',name:'beside the cylinder'}]};
}
function slantFig(){                                    // a slanted (oblique) cylinder: the straight height is dashed
  return {vb:[340,150],
    svg:'<svg class="wk-sketch" viewBox="0 0 340 150" width="340" height="150" role="img" aria-label="Sketch: a slanted cylinder">'+
      '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">'+
      '<ellipse cx="150" cy="32" rx="44" ry="10"/><path d="M106 32 L56 124 M194 32 L144 124"/>'+
      '<path d="M56 124 A44 10 0 0 0 144 124"/><path d="M56 124 A44 10 0 0 1 144 124" stroke-dasharray="4 5" opacity=".45"/>'+
      '<path d="M100 124 H144"/><path d="M194 32 V124" stroke-dasharray="5 4"/><path d="M185 124 V115 H194" stroke-width="1.2"/>'+
      '<path d="M144 124 H194" stroke-dasharray="2 3" opacity=".6"/></g>'+
      '<circle cx="100" cy="124" r="2.3" fill="currentColor"/></svg>',
    zones:[{id:'r',x:118,y:142,anchor:'middle',name:'the radius of the bottom'},{id:'h',x:204,y:80,anchor:'start',name:'straight up, dashed'},
           {id:'V',x:262,y:30,anchor:'start',name:'beside the cylinder'}]};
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
const BOX_MODELS=[{t:'V = Bh',why:'A prism is a stack of slices, each the shape of the base: the base area B times the height h.'},
  {t:'V = '+THIRD+'Bh',why:'The 1/3 is for a pyramid, which comes to a point. A box keeps its full base all the way up.'},
  {t:'S = Ph + 2B',why:'S covers the box, in square units. This problem fills it: V, in cubic units.'},
  {t:'V = '+PI_+'r'+SQ+'h',why:'That fills a cylinder. A box has no '+PI_+' and no r.'}];
const CAN_MODELS=[{t:'V = '+PI_+'r'+SQ+'h',why:'A cylinder is a stack of circles: the base area '+PI_+'r'+SQ+' times the height h. It is V = Bh with a circle for B.'},
  {t:'V = '+THIRD+PI_+'r'+SQ+'h',why:'The 1/3 is for a cone, which comes to a point. A cylinder keeps its full circle all the way up.'},
  {t:'V = 2'+PI_+'rh',why:'2'+PI_+'rh is the label around the side: an area, in square units. V fills, in cubic units.'},
  {t:'V = '+PI_+'d'+SQ+'h',why:'The formula uses r, the radius: center to edge. d all the way across is twice as long.'}];

/* step 6: reiterate, substitute (tap), answer */
function answerStep(letter,subs,ans,traps,u,tenthless){
  const ask=tenthless?' (in '+u+')':' (nearest hundredth, in '+u+')';
  const mk=lbl=>tenthless?exact(lbl,ans,traps,'Type the whole line into the calculator in one go.'):num(lbl,ans,traps,PIKEY);
  return coarse(mk('Plan 6: Substitute and answer. '+letter+' = ?'+ask),
    [ch('Plan 6: Substitute','Put the numbers in. Which is it?',subs,0,'Each number goes where its letter is.'),
     mk('Plan 6: Answer. Simplify with the calculator, one go. '+letter+' = ?'+ask)]);
}
/* step 5 (missing height): solve for h with letters only, and its ladder */
function solveStep(lbl,kind){
  const box=kind==='box', M_=box?'B':PI_+'r'+SQ, Mp=box?'B':'('+PI_+'r'+SQ+')';
  const solved='h = V/'+Mp, slips=['h = V '+DOT+' '+Mp,'h = '+Mp+'/V',box?'h = V '+MI+' B':'h = V/('+PI_+'r)'];
  return coarse(ch('Plan '+lbl+': Solve for h with letters','Before any numbers: h = …',[solved].concat(slips),0,'Start from '+(box?'V = Bh':'V = '+PI_+'r'+SQ+'h')+'. '+FLIP),
    [ch('Plan '+lbl+': Read it','In '+(box?'V = Bh':'V = '+PI_+'r'+SQ+'h')+', what is done to h?',
        box?['h is multiplied by B','B is added to h','V is multiplied by h']:['h is multiplied by '+PI_+'r'+SQ,'h is multiplied by '+PI_+' only','r'+SQ+' is added to h'],0,
        box?'Bh means B times h.':PI_+'r'+SQ+'h means '+PI_+' times r'+SQ+' times h: all of '+PI_+'r'+SQ+' multiplies h.'),
     ch('Plan '+lbl+': Change sides, flip','Move '+M_+' to the other side. h = …',[solved].concat(slips),0,FLIP+' '+M_+' flips to 1/'+Mp+', so V is multiplied by 1/'+Mp+'.')]);
}

/* ---- a box: find V, find h, or find V in liters ---- */
function boxProb(o){
  const {id,numLbl,prompt,given,l,w,h,u,mode}=o;               // mode: 'V' | 'h' | 'L'
  const B=l*w, Vol=B*h, findH=mode==='h';
  const sq=(l===w), long=sq?'a side of the square base.':'the long side of the base: the front edge.';
  const sides=sq?[
    {t:'l = '+l+' '+u,ink:INK.l,k:'l',z:['front','back'],why:l+' '+u+' is '+long},
    {t:'w = '+w+' '+u,ink:INK.w,k:'w',z:['front','back'],why:w+' '+u+' is '+long}]:[
    {t:'l = '+l+' '+u,ink:INK.l,k:'l',z:'front',why:l+' '+u+' is '+long},
    {t:'w = '+l+' '+u,ink:INK.w,k:'w',z:'front',why:l+' '+u+' is '+long},
    {t:'w = '+w+' '+u,ink:INK.w,k:'w',z:'back',why:w+' '+u+' is the short side of the base: the edge going back.'},
    {t:'l = '+w+' '+u,ink:INK.l,k:'l',z:'back',why:w+' '+u+' is the short side of the base: the edge going back.'}];
  const rest=findH?[
    {t:'h = ?',ink:INK.h,z:'h',why:'h is what you are looking for: mark the edge that goes up with h = ?.'},
    {t:'V = '+Vol+' '+u+CU,ink:INK.V,z:'V',why:'V fills the whole box, so it goes beside the box. Cubic units mean it fills.'},
    {t:'S = '+Vol+' '+u+SQ,why:'S is a covering, in square units. The box holds '+Vol+' '+u+CU+': that is V.'}]:[
    {t:'h = '+h+' '+u,ink:INK.h,z:'h',why:'h is the edge that goes up: '+h+' '+u+'.'},
    {t:'V = ?',ink:INK.V,z:'V',why:'V is what you are looking for. It fills the whole box, so it goes beside the box.'},
    {t:'h = '+l+' '+u,ink:INK.h,why:l+' '+u+' runs along the base. The height goes up: h = '+h+' '+u+'.'}];
  const labels=labelStep(sides.concat(rest),{unique:[['front','back']],uniqueWhy:'{k} is already on the other side of the base. Each letter names one side: use the other letter here.'});
  const stepB=exact('Plan 5'+(findH?'a':'')+': Find B, the area of the base. B = ? (in '+u+SQ+')',B,[[l+w,'B is an area: multiply, l '+DOT+' w.'],[2*l+2*w,'That is the distance around. B is the area: l '+DOT+' w.']],'B is the area of the base: B = lw.');
  const pipeline=[labels, modelStep(BOX_MODELS), stepB];
  let ans, aStr, traps, subs;
  if(findH){
    ans=h; aStr=String(h);
    pipeline.push(solveStep('5b','box'));
    traps=[[Vol-B,'B multiplies h. Change sides, change signs is for + and '+MI+'. Here: change sides, flip.'],[B/Vol,'Flip B, not V: h = V/B, with V on top.'],[Vol/(l+w),'B is an area: l '+DOT+' w, not l + w.'],[Vol*3/B,'No 1/3: a box is not a pyramid.']];
    subs=['h = '+Vol+'/'+B,'h = '+B+'/'+Vol,'h = '+Vol+' '+DOT+' '+B,'h = '+Vol+' '+MI+' '+B];
  } else {
    ans=Vol; aStr=String(Vol);
    traps=[[B+h,'V = Bh means B times h.'],[Vol/3,'No 1/3: a box keeps its full base all the way up.'],[2*(l*w+l*h+w*h),'That covers the box (surface area). V fills it: Bh.'],[l+w+h,'Volume multiplies: B (which is l '+DOT+' w) times h.']];
    subs=['V = '+B+' '+DOT+' '+h,'V = '+B+' + '+h,'V = '+THIRD+'('+B+')('+h+')','V = ('+l+' + '+w+')('+h+')'];
  }
  pipeline.push(answerStep(findH?'h':'V',subs,ans,traps,findH?u:u+CU,true));
  const k6=pipeline.length-1;
  let liters=null;
  if(mode==='L'){ liters=Vol/1000;
    pipeline.push(exact('Plan 6: In liters. 1 L = 1000 '+u+CU+'. V = ? L',liters,[[Vol*1000,'Liters are bigger than cm'+CU+', so there are fewer of them: '+Vol+' '+DOT+' 1/1000.'],[Vol/100,'1 L = 1000 cm'+CU+': three places, not two.'],[Vol/10000,'1 L = 1000 cm'+CU+': three places, not four.']],'1 L = 1000 cm'+CU+'. How many groups of 1000 are in '+Vol+'?'));
    aStr=String(liters); }
  function work(lv,wv){
    const lines=[{tag:'2',slot:'model',l:V_,r:'= '+B_+h_,at:[1]},
      {tag:findH?'5a':'5',l:B_,r:'= '+l_+w_,at:[2]},{l:'',r:'= '+N('l',lv)+' '+DOT+' '+N('w',wv),at:[2]},{l:'',r:'= '+N('B',B),at:[2]}];
    if(findH) lines.push({tag:'5b',l:V_,r:'= '+B_+h_,at:[3,0]},{l:FR(V_,B_),r:'= '+h_,note:'change sides, flip',at:[3]},
      {tag:'6',l:h_,r:'= '+FR(V_,B_),at:[k6,0]},{l:'',r:'= '+FR(N('V',Vol),N('B',B)),at:[k6,0]},{l:'',r:'= '+BOXED(N('h',h+' '+u)),at:[k6]});
    else lines.push({tag:'6',l:V_,r:'= '+B_+h_,at:[k6,0]},{l:'',r:'= '+N('B',B)+' '+DOT+' '+N('h',h),at:[k6,0]},
      {l:'',r:'= '+(mode==='L'?N('V',Vol+' '+u+CU):BOXED(N('V',Vol+' '+u+CU))),at:[k6]});
    if(mode==='L') lines.push({l:'',r:'= '+BOXED(N('V',liters+' L')),note:'1 L = 1000 '+u+CU,at:[k6+1]});
    return [{lines:[{tag:'1, 3, 4',fig:boxFig(),slot:'sketch'}]},{lines}];
  }
  const check=findH?[{tag:'Check',l:V_,r:'= '+N('B',B)+' '+DOT+' '+N('h',h)},{l:'',r:'= '+N('V',Vol)+' ✓'}]
                   :[{tag:'Check',h:'Stack the slices:'},{h:h+' layers of '+B+' '+u+SQ+' make '+Vol+' '+u+CU+' ✓'}];
  return {id,num:numLbl,prompt,given,want:findH?'h, the height, in '+u:(mode==='L'?'V, in liters':'V, the volume, in '+u+CU),pipeline,
    work:work(l,w),workVariants:sq?undefined:{swap:work(w,l)},variantBy:sq?undefined:{step:0,zone:'front',key:{w:'swap'}},
    workCheck:check,_ans:aStr};
}

/* ---- a cylinder: find V (r or d given, maybe slanted), or find h from V ---- */
function cylProb(o){
  const {id,numLbl,prompt,given,r,u,mode}=o, wd=o.d, sl=o.slant;  // mode: 'V' | 'h'
  const findH=mode==='h', hv=findH?null:o.h, Vol=findH?o.V:PI*r*r*hv, ans=findH?Vol/(PI*r*r):Vol, aStr=f2(ans);
  const cards=[];
  if(wd) cards.push({t:'d = '+wd+' '+u,ink:INK.d,z:'d',why:wd+' '+u+' goes all the way across the top: that is d.'},
                    {t:'r = '+wd+' '+u,ink:INK.r,why:wd+' '+u+' goes all the way across: that is d. r is half of it.'});
  else cards.push({t:'r = '+show(r)+' '+u,ink:INK.r,z:'r',why:'r is the radius: from the center to the edge.'},
                  {t:'d = '+show(r)+' '+u,ink:INK.d,why:show(r)+' '+u+' is the radius, center to edge. d goes all the way across: d = 2r.'});
  if(findH){
    cards.push({t:'h = ?',ink:INK.h,z:'h',why:'h is what you are looking for: mark the side that goes up with h = ?.'},
               {t:'V = '+Vol+' '+u+CU,ink:INK.V,z:'V',why:o.Lwhy||'V fills the whole cylinder, so it goes beside it. Cubic units mean it fills.'});
    if(o.Lbad) cards.push({t:'V = '+o.Lbad+' '+u+CU,why:o.Lbad+' L is not '+o.Lbad+' '+u+CU+'. 1 L = 1000 '+u+CU+', so '+o.Lbad+' L = '+Vol+' '+u+CU+'.'});
    else cards.push({t:'S = '+Vol+' '+u+SQ,why:'S is a covering, in square units. The cylinder holds '+Vol+' '+u+CU+': that is V.'});
  } else {
    cards.push({t:'h = '+show(hv)+' '+u,ink:INK.h,z:'h',why:sl?'h is the straight height: straight up, at a right angle to the base.':'h is the side that goes up: '+show(hv)+' '+u+'.'},
               {t:'V = ?',ink:INK.V,z:'V',why:'V is what you are looking for. It fills the whole cylinder, so it goes beside it.'});
    if(sl) cards.push({t:'h = '+sl+' '+u,ink:INK.h,why:sl+' '+u+' runs along the slanted side. Volume uses the straight height (Cavalieri): '+hv+' '+u+'.'});
  }
  const pipeline=[labelStep(cards), modelStep(CAN_MODELS)];
  const lines=[{tag:'2',slot:'model',l:V_,r:'= '+PI_+r_+SQ+h_,at:[1]}];
  if(wd){ const k=pipeline.length;
    pipeline.push(exact('Plan 5'+(findH?'a':'')+': Find r. r = ? (in '+u+')',r,[[wd,wd+' '+u+' is d, all the way across. d = 2r, so r = d/2.'],[2*wd,'d = 2r: change sides, flip. 2 flips to 1/2.']],'Write d = 2r, then solve it for r.'));
    lines.push({tag:findH?'5a':'5',l:d_,r:'= 2'+r_,at:[k]},{l:FR(d_,'2'),r:'= '+r_,note:'change sides, flip',at:[k]},{l:r_,r:'= '+FR(N('d',wd),'2'),at:[k]},{l:'',r:'= '+N('r',show(r)),at:[k]}); }
  let traps, subs;
  const rs=show(r);
  if(findH){ const k=pipeline.length, tg=wd?'5b':'5';
    pipeline.push(solveStep(tg,'can'));
    lines.push({tag:tg,l:V_,r:'= '+PI_+r_+SQ+h_,at:[k,0]},{l:FR(V_,PI_+r_+SQ),r:'= '+h_,note:'change sides, flip',at:[k]});
    traps=[[Vol/(PI*r),'Power first: r'+SQ+' is r '+DOT+' r. All of '+PI_+'r'+SQ+' moves over.'],[Vol/(3.14*r*r),PIKEY],[3*Vol/(PI*r*r),'No 1/3: a cylinder is not a cone.'],[Vol/(PI*4*r*r),'Use r, the radius, not d.']];
    if(o.Lbad) traps.push([o.Lbad/(PI*r*r),'Change '+o.Lbad+' L to '+Vol+' cm'+CU+' first: 1 L = 1000 cm'+CU+'.']);
    subs=['h = '+Vol+'/('+PI_+'('+rs+SQ+'))','h = '+Vol+'/('+PI_+'('+rs+'))','h = '+Vol+' '+DOT+' '+PI_+'('+rs+SQ+')','h = '+PI_+'('+rs+SQ+')/'+Vol];
  } else {
    traps=[[3.14*r*r*hv,PIKEY],[PI*r*hv,'Power first: r'+SQ+' is r '+DOT+' r.'],[PI*r*r*hv/3,'No 1/3: a cylinder keeps its full circle all the way up.'],[2*PI*r*hv,'2'+PI_+'rh is the label around the side (an area). V = '+PI_+'r'+SQ+'h.']];
    if(wd) traps.push([PI*wd*wd*hv,wd+' '+u+' is d, all the way across. Use r = d/2.']);
    if(sl) traps.push([PI*r*r*sl,'You used the slanted side. Volume uses the straight height (Cavalieri).']);
    subs=['V = '+PI_+'('+rs+SQ+')('+hv+')','V = '+PI_+'('+rs+')('+hv+')','V = '+THIRD+PI_+'('+rs+SQ+')('+hv+')',sl?'V = '+PI_+'('+rs+SQ+')('+sl+')':'V = 2'+PI_+'('+rs+')('+hv+')'];
  }
  const k6=pipeline.length;
  pipeline.push(answerStep(findH?'h':'V',subs,ans,traps,findH?u:u+CU,false));
  if(findH) lines.push({tag:'6',l:h_,r:'= '+FR(V_,PI_+r_+SQ),at:[k6,0]},{l:'',r:'= '+FR(N('V',Vol),PI_+'('+N('r',rs)+SQ+')'),at:[k6,0]},{l:'',r:'≈ '+BOXED(N('h',aStr+' '+u)),at:[k6]});
  else lines.push({tag:'6',l:V_,r:'= '+PI_+r_+SQ+h_,at:[k6,0]},{l:'',r:'= '+PI_+'('+N('r',rs)+SQ+')('+N('h',hv)+')',at:[k6,0]},{l:'',r:'≈ '+BOXED(N('V',aStr+' '+u+CU)),at:[k6]});
  const est=findH?null:3*r*r*hv;
  const check=findH?[{tag:'Check',l:V_,r:'= '+PI_+'('+N('r',rs)+SQ+')('+N('h',aStr)+')'},{l:'',r:'≈ '+N('V',f2(PI*r*r*Number(aStr)))+', about '+N('V',Vol)+' ✓'}]
                   :[{tag:'Check',l:V_,r:'≈ (3)('+N('r',rs)+SQ+')('+N('h',hv)+')',note:'3 for '+PI_},{l:'',r:'= '+(Number.isInteger(est)?est:est.toFixed(1))+', a little under '+aStr+' ✓'}];
  return {id,num:numLbl,prompt,given,want:findH?'h, the height, in '+u:'V, the volume, in '+u+CU,pipeline,
    work:[{lines:[{tag:'1, 3, 4',fig:sl?slantFig():canFig(!!wd),slot:'sketch'}]},{lines}],workCheck:check,_ans:aStr};
}

const P=[
 boxProb({id:'t1',numLbl:'T-1',l:7,w:5,h:4,u:'cm',mode:'V',
   prompt:'Find the volume of a box 7 cm long, 5 cm wide and 4 cm tall.',
   given:[{v:'7 cm by 5 cm',k:'the base'},{v:'4 cm',k:'tall: the height h'}]}),
 cylProb({id:'t2',numLbl:'T-2',r:4,h:10,u:'in',mode:'V',
   prompt:'A cylinder has a radius of 4 in and a height of 10 in. Find its volume, to the nearest hundredth.',
   given:[{v:'4 in',k:'the radius r'},{v:'10 in',k:'the height h'}]}),
 cylProb({id:'t3',numLbl:'T-3',r:4,d:8,h:11,u:'cm',mode:'V',
   prompt:'A can is 8 cm across and 11 cm tall. Find its volume, to the nearest hundredth.',
   given:[{v:'8 cm across',k:'all the way across the top'},{v:'11 cm',k:'tall: the height h'}]}),
 boxProb({id:'t4',numLbl:'T-4',l:9,w:5,h:8,u:'cm',mode:'h',
   prompt:'A box holds 360 cm³. Its base is 9 cm by 5 cm. How tall is it?',
   given:[{v:'360 cm³',k:'what it holds: V'},{v:'9 cm by 5 cm',k:'the base'}]}),
 cylProb({id:'a1',numLbl:'A-1',r:5,h:9,slant:12,u:'cm',mode:'V',
   prompt:'A slanted (oblique) cylinder has a radius of 5 cm and a straight height of 9 cm. Its slanted side is 12 cm long. Find its volume, to the nearest hundredth.',
   given:[{v:'5 cm',k:'the radius r'},{v:'9 cm',k:'the straight height'},{v:'12 cm',k:'the slanted side'}]}),
 boxProb({id:'a2',numLbl:'A-2',l:50,w:30,h:30,u:'cm',mode:'L',
   prompt:'A cooler is 50 cm long, 30 cm wide and 30 cm tall inside. How many liters does it hold?',
   given:[{v:'50 cm by 30 cm',k:'the base'},{v:'30 cm',k:'tall: the height h'},{v:'1 L = 1000 cm³',k:'liters'}]}),
 cylProb({id:'a3',numLbl:'A-3',r:6,V:2000,Lbad:2,u:'cm',mode:'h',
   Lwhy:'The vase holds 2 L, and 1 L = 1000 cm³: V = 2000 cm³. It fills the vase, so it goes beside it.',
   prompt:'A cylinder-shaped vase must hold 2 liters. Its radius is 6 cm. How tall must it be, to the nearest hundredth?',
   given:[{v:'2 L',k:'what it holds (1 L = 1000 cm³)'},{v:'6 cm',k:'the radius r'}]}),
 cylProb({id:'a4',numLbl:'A-4',r:3,d:6,h:1.2,u:'m',mode:'V',
   prompt:'A round pool is 6 m across and 1.2 m deep. How many cubic meters of water does it hold when full, to the nearest hundredth?',
   given:[{v:'6 m across',k:'all the way across'},{v:'1.2 m',k:'deep: the height h'}]})];

/* ---- build-time guards ---- */
const ANSWERS=P.map(p=>[p.id,p._ans]); P.forEach(p=>delete p._ans);
// every answer printed in Week 7 (the three class pages: I Do, We Do, Learning Lab, error analysis, worked cards)
const TAKEN=['12.73','769.69','0.77','60','141.37','75.40','216','54','420','37.5','200','417.39','226.19','282.74',
  '3.375','235.62','301.59','120','314.16','94.25','400','1005.31','1017.88','37.70','113.10','904.78','376.99',
  '150.80','350','11.00','523.60','179.59','134.04','349.73','80','18','108.91','395.84','6','33.51','16.76'];
ANSWERS.forEach(([id,a])=>{ if(TAKEN.includes(a)) throw new Error(id+': '+a+' is already a printed Week 7 answer'); });
const flat=g=>g.cols?[].concat(...g.cols):g.lines;
P.forEach(p=>{
  const walk=s=>{ if(s.tool==='numeric') s.traps.forEach(t=>{ if(Math.abs(t.near-s.answer)<=s.tol+t.tol) throw new Error(p.id+': trap '+t.near+' overlaps '+s.label); }); (s.sub||[]).forEach(walk); };
  p.pipeline.forEach(walk);
  [p.work].concat(Object.values(p.workVariants||{})).forEach(wk=>wk.forEach(g=>flat(g).map(L=>L.at).forEach(at=>{ if(!at) return; const st=p.pipeline[at[0]];
    if(!st) throw new Error(p.id+': work gate '+at+' has no step'); if(at.length>1 && !(st.sub && st.sub[at[1]])) throw new Error(p.id+': work gate '+at+' has no rung'); })));
  const zf=p.work[0].lines[0].fig.zones.map(z=>z.id).sort().join(), zl=p.pipeline[0].zones.map(z=>z.id).sort().join();
  if(zf!==zl) throw new Error(p.id+': sketch zones '+zf+' do not match label zones '+zl);
});
P.forEach(p=>p.work.concat(...Object.values(p.workVariants||{}),[{lines:p.workCheck}]).forEach(g=>flat(g).forEach(L=>{
  if(L.r==null) return; const rel=(L.r.replace(/<[^>]*>/g,'').match(/[=≈]/g)||[]).length;
  if(rel!==1) throw new Error(p.id+': a work line chains '+rel+' relations: '+L.r); })));
const txt=JSON.stringify(P);
['subtract','divide'].forEach(wd=>{ if(new RegExp('\\b'+wd,'i').test(txt)) throw new Error('uses "'+wd+'"'); });

const REF='<div class="ref-row"><div class="ref-cell"><div class="rc-t">Prism</div><div class="rc-s" style="font-size:.9rem">V = Bh</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Cylinder</div><div class="rc-s" style="font-size:.9rem">V = '+PI_+'r'+SQ+'h</div></div></div>'+
 '<div class="ref-row" style="margin-top:8px"><div class="ref-cell"><div class="rc-t">A box base</div><div class="rc-s" style="font-size:.78rem">B = lw (area)</div></div>'+
 '<div class="ref-cell"><div class="rc-t">All the way across</div><div class="rc-s" style="font-size:.78rem">d = 2r, so d/2 = r</div></div></div>'+
 '<div class="ref-row" style="margin-top:8px"><div class="ref-cell"><div class="rc-t">Cavalieri</div><div class="rc-s" style="font-size:.78rem">slanted? use the straight height</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Liters</div><div class="rc-s" style="font-size:.78rem">1 L = 1000 cm'+CU+' &nbsp;'+DOT+'&nbsp; 1 mL = 1 cm'+CU+'</div></div></div>'+
 '<div class="ref-note">V = Bh counts a stack of slices, each the shape of the base. The moves: + a changes sides as '+MI+'a (change sides, change signs); × a changes sides as × 1/a (change sides, flip). '+
 'The Plan: 1 read and sketch '+DOT+' 2 write the formula '+DOT+' 3 name the unknown '+DOT+' 4 facts as math '+DOT+' 5 find what is missing (B, r), then solve for h with letters only '+DOT+
 ' 6 reiterate, substitute, answer: the calculator once, with the '+PI_+' key. Type numbers without commas, like 45000. Textbook: 11.4 Volumes of prisms and cylinders.</div>';

const page=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Week 7, Day 1 — Volume of Prisms and Cylinders Checker</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Kalam:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/styles.css">
</head>
<body>
<header class="hdr">
  <div class="hdr-left"><a class="hdr-back" href="../index.html">&larr; All Checkers</a><h1>Volume of Prisms and Cylinders</h1><div class="sub">Week 7 · Day 1 — Learning Lab</div></div>
  <div class="hdr-dots" id="hdrDots"></div>
</header>
<main class="main wide" id="main"><noscript><p>This checker needs JavaScript. Work the Learning Lab on paper and check with your teacher.</p></noscript></main>

<script src="../js/checker-kit.js"></script>
<script src="../js/tool-drag.js"></script>
<script>
/* Week 7 Day 1 Learning Lab (Volume of Prisms and Cylinders). Work shell: suggested work on parchment on the
   left fills in as each step is checked; the question is on the right; the f button opens the Formula Box.
   Label the sketch, drag in the model, find B or r, solve for h with letters (change sides, flip), then
   substitute and answer. A miss opens the Plan one move at a time. Nearest hundredth (tol 0.01).
   Choice and drag answers are djb2 hashes. */
K.run(${JSON.stringify(P,null,1)}, { layout:'work', reference:${JSON.stringify(REF)} });
</script>
</body>
</html>
`;
fs.writeFileSync('checkers/week7-day1-prisms-cylinders.html',page);
console.log('ok',page.length,JSON.stringify(ANSWERS));
