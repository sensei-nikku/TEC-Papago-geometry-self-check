/* Miracle on the Hudson — Project checker, rebuilt Dec 3, 2026 to match the midterm as it is printed: the
   letter-size choose-your-path booklet (Flight1549_Letter_BW, 42 sections, seed 1549; source and generator in
   geo-course intake/w5). The old checker followed the retired Q1-Q6 packet.
   One problem per computation in the booklet, labelled with its section number so students can find it:
     main path   §38 Gate A · §3 B · §12 C · §37 D · §29 E · §4 F · §26 G
     side trips  §30 turn back now · §40 restart · §41 LaGuardia · §27 Teterboro
   Every number, answer band and error message is the booklet's (gen_book.py checks the same numbers). The
   paper format: suggested work on parchment on the left, the question on the right, the f button for the
   formulas. Trig gates label a triangle and drag in the ratio; the others drag in the formula. Coarse first:
   a miss opens the plan one move at a time. Speed gates (C, E) accept any speed from 310 to 350 ft/s, as the
   booklet does, and the paper shows all three.
   Run: node build_hudson.js  -> checkers/hudson-project.html */
const fs=require('fs');
function djb2(s){var v=5381;for(var i=0;i<s.length;i++){v=((v<<5)+v)+s.charCodeAt(i);v=v&v;}return v>>>0;}
const MI=5280, R=x=>x*Math.PI/180, Dg=x=>x*180/Math.PI, M='−', TH='θ';
const c=x=>Math.round(x).toLocaleString('en-US');                       // 23760 -> 23,760

/* ---- step builders ---- */
function ch(label,ask,opts,i,nudge){
  if(new Set(opts).size!==opts.length) throw new Error(label+': duplicate options');
  return {tool:'choice',stack:true,label,ask,options:opts,ch:djb2(opts[i]),shuffle:true,nudges:[nudge]};}
function num(label,a,tol,traps,nudge){                                  // traps: [value, tol, message]
  const t=(traps||[]).map(([v,tt,msg])=>{ if(Math.abs(v-a)<=tol+tt) throw new Error(label+': trap '+v+' overlaps the answer band'); return {near:v,tol:tt,msg}; });
  return {tool:'numeric',label,answer:a,tol,closeBand:0.02,traps:t,nudges:[nudge]};}
const exact=(label,a,traps,nudge)=>num(label,a,0.005,(traps||[]).map(([v,msg])=>[v,0.005,msg]),nudge);
const coarse=(step,ladder)=>Object.assign(step,{sub:ladder});
function labelStep(cards){
  const zs={}; cards.forEach(k=>[].concat(k.z||[]).forEach(z=>{(zs[z]=zs[z]||[]).push(djb2(k.t));}));
  if(new Set(cards.map(k=>k.t)).size!==cards.length) throw new Error('duplicate label cards');
  return {tool:'labels',slot:'sketch',shuffle:true,label:'Plan 1, 3, 4: Label your sketch',ask:'Put each label where it belongs on the triangle. Not every label belongs.',
    cards:cards.map(k=>{const o={t:k.t,why:k.why}; if(k.ink) o.ink=k.ink; return o;}),zones:Object.keys(zs).map(id=>({id,accept:zs[id].length===1?zs[id][0]:zs[id]}))};}
function modelStep(cards,noun,ask){
  if(new Set(cards.map(k=>k.t)).size!==cards.length) throw new Error('duplicate model cards');
  return {tool:'model',slot:'model',shuffle:true,noun,label:'Plan 2: The '+noun.replace(/^an? /,''),ask,dropText:'Drag the '+noun.replace(/^an? /,'')+' here',cards,ch:djb2(cards[0].t)};}

/* ---- paper ---- */
const INK={h:6,g:2,p:3,t:1};
const HI=v=>'<span class="ink-6">'+v+'</span>', GI=v=>'<span class="ink-2">'+v+'</span>', PI=v=>'<span class="ink-3">'+v+'</span>', TI=v=>'<span class="ink-1">'+v+'</span>';
const FR=(t,b)=>'<span class="fr"><span>'+t+'</span><span>'+b+'</span></span>';
const BOX=v=>'<span class="wk-box">'+v+'</span>';
const H=HI('height'), G=GI('ground'), P=PI('path'), T=TI(TH);
/* the triangle: angle at the bottom left, right angle at the bottom right. Not to scale. */
function tri(zs){
  const all={g:{id:'g',x:150,y:140,anchor:'middle',name:'the ground, the bottom side'},h:{id:'h',x:258,y:82,anchor:'start',name:'the height, the side going up'},
             p:{id:'p',x:128,y:58,anchor:'end',name:'the path, the slanted side'},t:{id:'t',x:92,y:106,anchor:'start',name:'the angle at the bottom left'}};
  return {vb:[360,155],svg:'<svg class="wk-sketch" viewBox="0 0 360 155" width="360" height="155" role="img" aria-label="Sketch: a right triangle, angle at the bottom left">'+
    '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M40 122 H250 V30 Z"/><path d="M240 122 V112 H250" stroke-width="1.2"/>'+
    '<path d="M78 122 A38 38 0 0 0 75 106" stroke-width="1.3"/></g></svg>',zones:zs.map(z=>all[z])};
}
const triFig=cards=>tri([...new Set([].concat(...cards.map(k=>[].concat(k.z||[]))))]);
const RATIO=[{t:'tan θ = height / ground',why:'Height and ground are the two sides next to the right angle: tan.'},
  {t:'sin θ = height / path',why:'sin needs the path, the slanted side. Here you know the height and the ground: tan.'},
  {t:'tan θ = ground / height',why:'Upside down. A climb or glide is a small angle, so height goes on top: tan θ = height ÷ ground.'},
  {t:'cos θ = ground / path',why:'cos needs the path, the slanted side. Here you know the height and the ground: tan.'}];
const SIN=[{t:'sin θ = height / path',why:'You know how far you flew along the path (speed × time) and the height: sin.'},
  {t:'tan θ = height / ground',why:'tan needs the ground. You know the path you flew (speed × time), the slanted side: sin.'},
  {t:'sin θ = path / height',why:'Upside down: sin θ = height ÷ path. A sine is never more than 1.'},
  {t:'cos θ = ground / path',why:'cos needs the ground. You know the height and the path: sin.'}];
const pick=(list,first)=>{const i=list.findIndex(k=>k.t===first); return [list[i]].concat(list.filter((_,j)=>j!==i));};
const DEGMODE='Is your calculator in degree mode? (sin 30 must show 0.5.) Then press the inverse key on your ratio.';

const P_=[];
/* ---------- Gate A, §38 ---------- */
{ const ft=4.5*MI, a=Dg(Math.atan(2818/ft));
  const cards=[{t:'ground = 4.5 mi',ink:INK.g,z:'g',why:'4.5 mi is measured along the ground, from the end of the runway.'},
    {t:'height = 2,818 ft',ink:INK.h,z:'h',why:'2,818 ft is how high you were when the birds hit: the side going up.'},
    {t:TH+' = ?',ink:INK.t,z:'t',why:'The climb angle is what you find. It sits at the end of the runway.'},
    {t:'path = 4.5 mi',ink:INK.p,why:'4.5 mi is measured along the ground, not along the slanted path.'},
    {t:'ground = 2,818 ft',ink:INK.g,why:'2,818 ft is how high you were: the height.'}];
  P_.push({id:'s38',num:'§38',prompt:'Section 38 · Gate A. When the birds hit, you were 2,818 ft up and 4.5 mi from the end of the runway, along the ground. How steep was your climb from the end of the runway?',
    given:[{v:'2,818 ft',k:'up when the birds hit'},{v:'4.5 mi',k:'along the ground'}],want:'the climb angle '+TH+', to the nearest tenth of a degree',
    pipeline:[labelStep(cards),modelStep(RATIO,'a ratio','Which ratio uses the sides you know? Drag it onto your paper.'),
      exact('Plan 5: Change 4.5 mi to feet. ground = ? ft',ft,[[4.5/MI,'1 mi = 5,280 ft, so multiply: 4.5 × 5,280.']],'1 mi = 5,280 ft. Feet are smaller, so there are more of them: multiply.'),
      coarse(num('Plan 6: '+TH+' = ? (nearest tenth of a degree)',a,0.06,[[Dg(Math.atan(2818/4.5)),0.06,'89.9° is almost straight up. Your height is in feet, but your ground is in miles. Change 4.5 mi to feet first.'],
          [Dg(Math.atan(ft/2818)),0.06,'83.2° is almost straight up. Your ratio is upside down: tan θ = height ÷ ground.'],[Math.atan(2818/ft),0.006,DEGMODE]],'tan θ = height ÷ ground, so θ = tan⁻¹(height ÷ ground).'),
        [ch('Plan 6: Substitute','Put the numbers in. Which is it?',['θ = tan⁻¹(2,818 / 23,760)','θ = tan⁻¹(23,760 / 2,818)','θ = tan⁻¹(2,818 / 4.5)','θ = sin⁻¹(2,818 / 23,760)'],0,'Height on top, ground on the bottom, both in feet.'),
         num('Plan 6: Answer, one go in the calculator. '+TH+' = ?',a,0.06,[],DEGMODE)])],
    work:[{lines:[{tag:'1, 3, 4',fig:triFig(cards),slot:'sketch'}]},{lines:[
      {tag:'2',slot:'model',l:'tan '+T,r:'= '+FR(H,G),at:[1]},
      {tag:'5',l:G,r:'= 4.5 × 5,280',at:[2]},{l:'',r:'= '+GI('23,760 ft'),at:[2]},
      {tag:'6',l:T,r:'= tan⁻¹('+FR(H,G)+')',at:[3,0]},{l:'',r:'= tan⁻¹('+FR(HI('2,818'),GI('23,760'))+')',at:[3,0]},{l:'',r:'≈ '+BOX(TI('6.8°')),at:[3]}]}],
    workCheck:[{tag:'Check',h:'Under 10°: a gentle climb ✓'}],_a:a}); }

/* ---------- Gate B, §3 ---------- */
{ const path=19*310, a=Dg(Math.asin(242/path));
  const cards=[{t:'path = 19 s × 310 ft/s',ink:INK.p,z:'p',why:'You fly along the path: speed × time is the slanted side.'},
    {t:'height = 3,060 − 2,818',ink:INK.h,z:'h',why:'The triangle only counts the height you gained after the birds.'},
    {t:TH+' = ?',ink:INK.t,z:'t',why:'The angle of that last climb is what you find.'},
    {t:'height = 3,060 ft',ink:INK.h,why:'3,060 ft is your whole height. After the birds you only gained 3,060 − 2,818.'},
    {t:'ground = 19 s × 310 ft/s',ink:INK.g,why:'You fly along the slanted path, not along the ground: speed × time is the path.'}];
  P_.push({id:'s3',num:'§3',prompt:'Section 3 · Gate B. With no engines, the plane still climbs for a few seconds. 19 seconds after the birds, at 3:27:30, you reach your highest point: 3,060 ft. You are flying about 310 ft/s. How steep was that last climb, from the birds to the highest point?',
    given:[{v:'19 s',k:'after the birds'},{v:'310 ft/s',k:'your speed'},{v:'2,818 → 3,060 ft',k:'your height'}],want:'the angle '+TH+', to the nearest tenth of a degree',
    pipeline:[labelStep(cards),modelStep(SIN,'a ratio','Which ratio uses the sides you know? Drag it onto your paper.'),
      exact('Plan 5a: The path. path = ? ft',path,[[19+310,'Distance = speed × time: multiply.']],'distance = speed × time.'),
      exact('Plan 5b: The height you gained. height = ? ft',242,[[3060,'3,060 ft is your whole height. After the birds you only gained 3,060 − 2,818.']],'height gained = higher − lower.'),
      coarse(num('Plan 6: '+TH+' = ? (nearest tenth of a degree)',a,0.06,[[Dg(Math.asin(3060/path)),0.06,'31.3° is too steep. 3,060 ft is your whole height. After the birds you only gained 3,060 − 2,818.'],
          [242/path,0.006,'0.04 is not an angle in degrees. Did you press sin⁻¹? Is your calculator in degree mode? (sin 30 must show 0.5.)']],'sin θ = height ÷ path, so θ = sin⁻¹(height ÷ path).'),
        [ch('Plan 6: Substitute','Put the numbers in. Which is it?',['θ = sin⁻¹(242 / 5,890)','θ = sin⁻¹(3,060 / 5,890)','θ = sin⁻¹(5,890 / 242)','θ = tan⁻¹(242 / 5,890)'],0,'Height gained on top, path on the bottom.'),
         num('Plan 6: Answer, one go in the calculator. '+TH+' = ?',a,0.06,[],DEGMODE)])],
    work:[{lines:[{tag:'1, 3, 4',fig:triFig(cards),slot:'sketch'}]},{lines:[
      {tag:'2',slot:'model',l:'sin '+T,r:'= '+FR(H,P),at:[1]},
      {tag:'5a',l:P,r:'= 19 × 310',at:[2]},{l:'',r:'= '+PI('5,890 ft'),at:[2]},
      {tag:'5b',l:H,r:'= 3,060 − 2,818',at:[3]},{l:'',r:'= '+HI('242 ft'),at:[3]},
      {tag:'6',l:T,r:'= sin⁻¹('+FR(H,P)+')',at:[4,0]},{l:'',r:'= sin⁻¹('+FR(HI('242'),PI('5,890'))+')',at:[4,0]},{l:'',r:'≈ '+BOX(TI('2.4°')),at:[4]}]}],
    workCheck:[{tag:'Check',h:'Flatter than 6.8°: the engines stopped ✓'}],_a:a}); }

/* ---------- Gate C, §12 (any speed 310 to 350 ft/s) ---------- */
{ const S=[310,330,350], A=S.map(v=>Dg(Math.asin(1410/(40*v)))), mid=(Math.min(...A)+Math.max(...A))/2, tol=(Math.max(...A)-Math.min(...A))/2+0.06;
  const W=S.map(v=>Dg(Math.asin(3060/(40*v))));
  const cards=S.map(v=>({t:'path = 40 s × '+v+' ft/s',ink:INK.p,z:'p',why:'Your speed times 40 seconds: the path you flew. Any speed from 310 to 350 ft/s works: use the one in your flight log.'}))
    .concat([{t:'height = 3,060 − 1,650',ink:INK.h,z:'h',why:'The drop: from your highest point, 3,060 ft, down to 1,650 ft.'},
      {t:TH+' = ?',ink:INK.t,z:'t',why:'The angle of your drop is what you find.'},
      {t:'height = 3,060 ft',ink:INK.h,why:'3,060 ft is your whole height. The drop is only 3,060 − 1,650.'},
      {t:'height = 1,650 ft',ink:INK.h,why:'1,650 ft is where you end up. The drop is 3,060 − 1,650.'}]);
  const step=S.map(v=>[{h:GI(v+' ft/s')},{l:P,r:'= 40 × '+v},{l:'',r:'= '+PI(c(40*v)+' ft')},{l:T,r:'= sin⁻¹('+FR(HI('1,410'),PI(c(40*v)))+')'},{l:'',r:'≈ '+TI(Dg(Math.asin(1410/(40*v))).toFixed(1)+'°')}]);
  P_.push({id:'s12',num:'§12',prompt:'Section 12 · Gate C. Now you are coming down. At 3:28:10, 40 seconds after your highest point, you are at 1,650 ft. Your speed went up from about 310 ft/s to about 350 ft/s: pick one speed and write it in your flight log. How steep is your drop, from the highest point to 3:28:10?',
    given:[{v:'40 s',k:'after the highest point'},{v:'3,060 → 1,650 ft',k:'your height'},{v:'310 to 350 ft/s',k:'pick one speed'}],want:'the drop angle '+TH+', to the nearest tenth of a degree',
    pipeline:[labelStep(cards),modelStep(SIN,'a ratio','Which ratio uses the sides you know? Drag it onto your paper.'),
      exact('Plan 5: The drop. height = ? ft',1410,[[3060,'3,060 ft is your whole height. The drop is only 3,060 − 1,650.'],[1650,'1,650 ft is where you end up. The drop is 3,060 − 1,650.']],'drop = start − end.'),
      num('Plan 6: '+TH+' = ? (nearest tenth of a degree, at the speed you picked)',mid,tol,[[(Math.min(...W)+Math.max(...W))/2,(Math.max(...W)-Math.min(...W))/2+0.1,'3,060 ft is your whole height. The drop is only 3,060 − 1,650.'],
        [1410/(40*330),0.015,'0.1 is not an angle in degrees. Did you press sin⁻¹? Is your calculator in degree mode? (sin 30 must show 0.5.)']],'path = 40 × your speed. Then θ = sin⁻¹(1,410 ÷ path).')],
    work:[{lines:[{tag:'1, 3, 4',fig:triFig(cards),slot:'sketch'}]},{lines:[
      {tag:'2',slot:'model',l:'sin '+T,r:'= '+FR(H,P),at:[1]},
      {tag:'5',l:H,r:'= 3,060 − 1,650',at:[2]},{l:'',r:'= '+HI('1,410 ft'),at:[2]}]},
      {cols:step.map((col,ci)=>col.map((L,i)=>Object.assign({},L,{at:[3]},(i===0&&ci===0)?{tag:'6'}:{})))}],
    workCheck:[{tag:'Check',h:'Between 5.8° and 6.5°: steeper than your climb ✓'}],_a:mid}); }

/* ---------- Gate D, §37 ---------- */
{ const rate=1410/40, t=1650/rate;
  const model=[{t:'seconds left = height ÷ feet dropped each second',why:'At this rate you lose the same feet every second. How many of those seconds fit in your height?'},
    {t:'seconds left = height ÷ forward speed',why:'Your forward speed moves you along, not down. Use the height you lose each second: 1,410 ÷ 40.'},
    {t:'seconds left = height × feet dropped each second',why:'Multiplying makes it bigger. Divide your height by the feet you drop each second.'}];
  P_.push({id:'s37',num:'§37',prompt:'Section 37 · Gate D. You are losing height fast. In those 40 seconds you dropped 1,410 ft. At this rate, how many seconds of height do you have left from 1,650 ft?',
    given:[{v:'1,410 ft',k:'dropped in 40 s'},{v:'1,650 ft',k:'height left'}],want:'seconds of height left',
    pipeline:[modelStep(model,'a formula','Which formula gives the seconds you have left? Drag it onto your paper.'),
      num('Plan 5: Feet dropped each second = ? ft/s',rate,0.26,[[40/1410,0.003,'Upside down: feet dropped ÷ seconds, 1,410 ÷ 40.']],'feet each second = feet dropped ÷ seconds.'),
      coarse(num('Plan 6: Seconds left = ? s',t,0.9,[[1650/330,0.6,'You divided by your forward speed. Use the height you lose each second: 1,410 ÷ 40.'],[1650*rate,1500,'58,000 seconds is about 16 hours. Divide your height by the feet you drop each second. Do not multiply.']],'seconds left = height ÷ feet dropped each second.'),
        [ch('Plan 6: Substitute','Put the numbers in. Which is it?',['seconds = 1,650 ÷ 35.25','seconds = 1,650 ÷ 310','seconds = 1,650 × 35.25','seconds = 35.25 ÷ 1,650'],0,'Your height, divided by the feet you drop each second.'),
         num('Plan 6: Answer. Seconds left = ?',t,0.9,[],'1,650 ÷ 35.25.')])],
    work:[{lines:[{tag:'2',slot:'model',l:'seconds left',r:'= '+FR(H,'feet dropped each second'),at:[0]},
      {tag:'5',l:'feet each second',r:'= '+FR('1,410','40'),at:[1]},{l:'',r:'= 35.25 ft/s',at:[1]},
      {tag:'6',l:'seconds left',r:'= '+FR(HI('1,650'),'35.25'),at:[2,0]},{l:'',r:'≈ '+BOX('47 s'),at:[2]}]}],
    workCheck:[{tag:'Check',h:'47 seconds, if you keep dropping at this rate ✓'}],_a:t}); }

/* ---------- Gate E, §29 (any speed 310 to 350 ft/s) ---------- */
{ const S=[310,330,350], F=S.map(v=>35*v), Mi=F.map(f=>f/MI);
  const model=[{t:'distance = speed × time',why:'Feet each second, times the seconds: the feet you flew.'},
    {t:'distance = speed ÷ time',why:'Dividing gives feet per second per second. Distance = speed × time.'},
    {t:'distance = time ÷ speed',why:'Upside down, and not a distance. Distance = speed × time.'}];
  P_.push({id:'s29',num:'§29',prompt:'Section 29 · Gate E. The tower offers you LaGuardia’s runway 13. But first: how long did it take you to understand what happened? Investigators later used 35 seconds. In 35 seconds at your speed, how far did you fly, in miles?',
    given:[{v:'35 s',k:'to understand what happened'},{v:'310 to 350 ft/s',k:'your speed from your flight log'}],want:'the distance, in miles',
    pipeline:[modelStep(model,'a formula','Which formula gives how far you flew? Drag it onto your paper.'),
      num('Plan 5: In feet. distance = ? ft (at the speed you picked)',(Math.min(...F)+Math.max(...F))/2,(Math.max(...F)-Math.min(...F))/2+1,[],'distance = speed × 35.'),
      num('Plan 6: In miles. distance = ? mi',(Math.min(...Mi)+Math.max(...Mi))/2,(Math.max(...Mi)-Math.min(...Mi))/2+0.06,
        [[(F[0]+F[2])/2,(F[2]-F[0])/2+50,'That number is in feet. Change it to miles: divide by 5,280.'],[(F[0]+F[2])/2*MI,(F[2]-F[0])/2*MI+1e6,'60 million miles is farther than the Moon. A mile is bigger than a foot. Divide by 5,280. Do not multiply.']],
        '1 mi = 5,280 ft. Miles are bigger, so there are fewer of them: divide.')],
    work:[{lines:[{tag:'2',slot:'model',l:'distance',r:'= speed × time',at:[0]}]},
      {cols:S.map((v,i)=>[{tag:i===0?'5, 6':'',h:GI(v+' ft/s'),at:[1]},{l:'',r:'= '+v+' × 35',at:[1]},{l:'',r:'= '+c(F[i])+' ft',at:[1]},{l:'',r:'= '+FR(c(F[i]),'5,280')+' mi',at:[2]},{l:'',r:'≈ '+BOX(Mi[i].toFixed(1)+' mi'),at:[2]}])}],
    workCheck:[{tag:'Check',h:'About 2 miles, whichever speed you picked ✓'}],_a:(Mi[0]+Mi[2])/2}); }

/* ---------- Gate F, §4 ---------- */
{ const ft=6*MI, h=ft*Math.tan(R(3.5));
  const cards=[{t:'ground = 6 mi',ink:INK.g,z:'g',why:'6 mi is measured along the river, from the bridge to where you land: the ground.'},
    {t:TH+' = 3.5°',ink:INK.t,z:'t',why:'A steady 3.5° glide, down to the water where you land.'},
    {t:'height = ?',ink:INK.h,z:'h',why:'How high above the water you would be over the bridge: the side going up. That is what you find.'},
    {t:'height = 212 ft',ink:INK.h,why:'212 ft is the bridge itself. You want how high the plane would be above the water.'},
    {t:'path = 6 mi',ink:INK.p,why:'6 mi is measured along the river, not along the slanted glide.'}];
  P_.push({id:'s4',num:'§4',prompt:'Section 4 · Gate F. You turn down the river. Ahead is the George Washington Bridge, about 212 ft above the water. From the bridge to where you will land is about 6 mi along the river. Suppose you came down at a steady 3.5° from the bridge to the water. How high above the water would you be over the bridge?',
    given:[{v:'6 mi',k:'bridge to landing, along the river'},{v:'3.5°',k:'a steady glide'},{v:'212 ft',k:'the bridge above the water'}],want:'the height over the bridge, in feet',
    pipeline:[labelStep(cards),modelStep(RATIO,'a ratio','Which ratio uses the sides you have? Drag it onto your paper.'),
      exact('Plan 5a: Change 6 mi to feet. ground = ? ft',ft,[[6/MI,'1 mi = 5,280 ft, so multiply: 6 × 5,280.']],'1 mi = 5,280 ft: multiply.'),
      ch('Plan 5b: Solve for the height, letters only','tan θ = height ÷ ground. Change sides, flip: height = …',['height = ground × tan θ','height = ground ÷ tan θ','height = tan θ ÷ ground'],0,'The ground divides the height. Change sides, flip: it moves over and multiplies.'),
      coarse(num('Plan 6: height = ? ft',h,1.5,[[6*Math.tan(R(3.5)),0.05,'Less than half a foot? You would hit the bridge. Your 6 is in miles. Change it to feet first.'],[ft/Math.tan(R(3.5)),3000,'518,000 ft is almost 100 miles up. tan 3.5° = height ÷ ground, so height = ground × tan 3.5°. Multiply.']],'height = ground × tan θ.'),
        [ch('Plan 6: Substitute','Put the numbers in. Which is it?',['height = 31,680 × tan 3.5°','height = 31,680 ÷ tan 3.5°','height = 6 × tan 3.5°','height = 31,680 × sin 3.5°'],0,'Ground in feet, times tan of the angle.'),
         num('Plan 6: Answer, one go in the calculator. height = ?',h,1.5,[],'31,680 × tan 3.5°, in degree mode.')])],
    work:[{lines:[{tag:'1, 3, 4',fig:triFig(cards),slot:'sketch'}]},{lines:[
      {tag:'2',slot:'model',l:'tan '+T,r:'= '+FR(H,G),at:[1]},
      {tag:'5a',l:G,r:'= 6 × 5,280',at:[2]},{l:'',r:'= '+GI('31,680 ft'),at:[2]},
      {tag:'5b',l:H,r:'= '+G+' × tan '+T,note:'change sides, flip',at:[3]},
      {tag:'6',l:H,r:'= '+GI('31,680')+' × tan '+TI('3.5°'),at:[4,0]},{l:'',r:'≈ '+BOX(HI('1,938 ft')),at:[4]}]}],
    workCheck:[{tag:'Check',l:'over the bridge',r:'≈ 1,938 − 212'},{l:'',r:'≈ 1,700 ft above it ✓'}],_a:h}); }

/* ---------- Gate G, §26 ---------- */
{ const ft=6*MI, a=Dg(Math.atan(1112/ft));
  const cards=[{t:'height = 900 + 212',ink:INK.h,z:'h',why:'900 ft above the bridge, and the bridge is 212 ft above the water: your height above the water.'},
    {t:'ground = 6 mi',ink:INK.g,z:'g',why:'6 mi along the river, from the bridge to the landing spot.'},
    {t:TH+' = ?',ink:INK.t,z:'t',why:'Your real glide angle is what you find.'},
    {t:'height = 900 ft',ink:INK.h,why:'900 ft is above the bridge, not above the water. Your height above the water is 900 + 212.'},
    {t:'path = 6 mi',ink:INK.p,why:'6 mi is measured along the river: the ground.'}];
  P_.push({id:'s26',num:'§26',prompt:'Section 26 · Gate G. Reports say you passed less than 900 ft above the bridge. Use 900 ft above the bridge. The bridge is 212 ft above the water. From the bridge to the landing spot is about 6 mi. What was your real glide angle from the bridge to the water?',
    given:[{v:'900 ft',k:'above the bridge'},{v:'212 ft',k:'the bridge above the water'},{v:'6 mi',k:'bridge to landing'}],want:'the glide angle '+TH+', to the nearest tenth of a degree',
    pipeline:[labelStep(cards),modelStep(RATIO,'a ratio','Which ratio uses the sides you know? Drag it onto your paper.'),
      exact('Plan 5a: Your height above the water. height = ? ft',1112,[[900,'900 ft is above the bridge, not above the water. Your height above the water is 900 + 212.'],[688,'The bridge is under you: add it. 900 + 212.']],'height above water = height above bridge + bridge height.'),
      exact('Plan 5b: Change 6 mi to feet. ground = ? ft',ft,[[6/MI,'1 mi = 5,280 ft, so multiply: 6 × 5,280.']],'1 mi = 5,280 ft: multiply.'),
      coarse(num('Plan 6: '+TH+' = ? (nearest tenth of a degree)',a,0.06,[[Dg(Math.atan(900/ft)),0.05,'900 ft is above the bridge, not above the water. Your height above the water is 900 + 212.'],
          [Dg(Math.atan(ft/1112)),0.6,'88° is almost straight down. Your ratio is upside down: tan θ = height ÷ ground.'],[Math.atan(1112/ft),0.004,DEGMODE]],'θ = tan⁻¹(height ÷ ground).'),
        [ch('Plan 6: Substitute','Put the numbers in. Which is it?',['θ = tan⁻¹(1,112 / 31,680)','θ = tan⁻¹(900 / 31,680)','θ = tan⁻¹(31,680 / 1,112)','θ = sin⁻¹(1,112 / 31,680)'],0,'Height above the water on top, ground on the bottom, both in feet.'),
         num('Plan 6: Answer, one go in the calculator. '+TH+' = ?',a,0.06,[],DEGMODE)])],
    work:[{lines:[{tag:'1, 3, 4',fig:triFig(cards),slot:'sketch'}]},{lines:[
      {tag:'2',slot:'model',l:'tan '+T,r:'= '+FR(H,G),at:[1]},
      {tag:'5a',l:H,r:'= 900 + 212',at:[2]},{l:'',r:'= '+HI('1,112 ft'),at:[2]},
      {tag:'5b',l:G,r:'= 6 × 5,280',at:[3]},{l:'',r:'= '+GI('31,680 ft'),at:[3]},
      {tag:'6',l:T,r:'= tan⁻¹('+FR(HI('1,112'),GI('31,680'))+')',at:[4,0]},{l:'',r:'≈ '+BOX(TI('2.0°')),at:[4]}]}],
    workCheck:[{tag:'Check',h:'About 2°: flatter than the steady 3.5°, a long, flat glide ✓'}],_a:a}); }

/* ---------- side trips: percent, clock, LaGuardia ---------- */
const PCT=[{t:'percent = part ÷ whole × 100',why:'The part that made it, over all the tries, as a number out of 100.'},
  {t:'percent = whole ÷ part × 100',why:'A percent can not be more than 100%. Divide made it by all the tries.'},
  {t:'percent = part ÷ whole',why:'That is a decimal, not a percent yet. Multiply by 100.'}];
function pctProb(id,sec,prompt,given,part,whole,wholeStep){
  const a=part/whole*100, pipeline=[modelStep(PCT,'a formula','Which formula gives the percent? Drag it onto your paper.')];
  const lines=[{tag:'2',slot:'model',l:'percent',r:'= '+FR('part','whole')+' × 100',at:[0]}];
  if(wholeStep){ pipeline.push(exact('Plan 5: All the tries. whole = ?',whole,[[13,'Teterboro tries count too: 13 + 2.']],'all tries = LaGuardia tries + Teterboro tries.'));
    lines.push({tag:'5',l:'whole',r:'= 13 + 2',at:[1]},{l:'',r:'= 15',at:[1]}); }
  const k=pipeline.length;
  pipeline.push(num('Plan 6: percent = ? %',a,0.6,[[whole/part*100,1,'A percent can not be more than 100%. You divided '+whole+' by '+part+'. Divide made it by '+(wholeStep?'all tries':'tries')+': '+part+' ÷ '+whole+'.'],
    [part/whole,0.006,(part/whole).toFixed(2)+' is not a percent yet. Multiply by 100.']],'made it ÷ tries, then × 100.'));
  lines.push({tag:'6',l:'percent',r:'= '+FR(part,whole)+' × 100',at:[k]},{l:'',r:'≈ '+BOX(Math.round(a)+'%'),at:[k]});
  return {id,num:'§'+sec,prompt,given,want:'the percent that made it',pipeline,work:[{lines}],workCheck:[{tag:'Check',h:'About half ✓'}],_a:a};
}
P_.push(pctProb('s30',30,'Section 30 · Turn back now. Investigators later tested this in a flight simulator. Pilots turned back the instant the birds hit. They tried 13 times. 7 times, they made it to the runway. What percent of the tries made it?',
  [{v:'13',k:'tries'},{v:'7',k:'made it'}],7,13,false));
P_.push({id:'s40',num:'§40',prompt:'Section 40 · Restart the engines. Will a restart save you? Look at the clock. The birds hit at 3:27:11. You will touch the water at 3:30:43. How many seconds is it from the birds to the water?',
  given:[{v:'3:27:11',k:'the birds'},{v:'3:30:43',k:'the water'}],want:'the time, in seconds',
  pipeline:[modelStep([{t:'whole minutes × 60, then add the seconds left over',why:'1 minute is 60 seconds. Count the whole minutes, then the rest.'},
      {t:'subtract the times like normal numbers: 33,043 − 32,711',why:'Time is not like other numbers: 1 minute is 60 seconds, not 100.'},
      {t:'subtract only the seconds: 43 − 11',why:'That skips the minutes. There are also 3 whole minutes.'}],'a method','How do you find the seconds between two clock times? Drag it onto your paper.'),
    exact('Plan 5a: 3:27:11 to 3:30:11 is 3 whole minutes. In seconds = ?',180,[[300,'1 minute is 60 seconds, not 100: 3 × 60.'],[3,'3 minutes, but in seconds: 3 × 60.']],'1 minute = 60 seconds.'),
    exact('Plan 5b: 3:30:11 to 3:30:43. Seconds = ?',32,[],'43 − 11.'),
    exact('Plan 6: Add them. Total seconds = ?',212,[[332,'You subtracted the times like normal numbers. 1 minute is 60 seconds, not 100. 3:27:11 to 3:30:11 is 3 minutes: 3 × 60 = 180 s. Then add the rest.'],[32,'You only subtracted the seconds. There are also 3 minutes: 3 × 60 = 180 s.']],'180 + 32.')],
  work:[{lines:[{tag:'2',slot:'model',h:'whole minutes × 60, then add the rest',at:[0]},
    {tag:'5a',l:'3:27:11 to 3:30:11',r:'= 3 × 60',at:[1]},{l:'',r:'= 180 s',at:[1]},
    {tag:'5b',l:'3:30:11 to 3:30:43',r:'= 43 − 11',at:[2]},{l:'',r:'= 32 s',at:[2]},
    {tag:'6',l:'total',r:'= 180 + 32',at:[3]},{l:'',r:'= '+BOX('212 s'),at:[3]}]}],
  workCheck:[{tag:'Check',h:'About 3½ minutes from the birds to the water ✓'}],_a:212});
{ const g=1650/Math.tan(R(6)), mi=g/MI;
  const cards=[{t:'height = 1,650 ft',ink:INK.h,z:'h',why:'You are at 1,650 ft: the side going up.'},{t:TH+' = 6°',ink:INK.t,z:'t',why:'Your drop angle, about 6°, where your height runs out.'},
    {t:'ground = ?',ink:INK.g,z:'g',why:'How far along the ground you can go: the bottom side. That is what you find.'},
    {t:'path = ?',ink:INK.p,why:'The question asks how far along the ground, the bottom side, not along the slanted path.'},
    {t:'ground = 1,650 ft',ink:INK.g,why:'1,650 ft is your height: the side going up.'}];
  P_.push({id:'s41',num:'§41',prompt:'Section 41 · LaGuardia. You turn back toward LaGuardia. You are at 1,650 ft. Assume you keep coming down at your drop angle, about 6°. At about 6°, how far along the ground can you go before your height runs out? Give miles.',
    given:[{v:'1,650 ft',k:'your height'},{v:'6°',k:'your drop angle'}],want:'the ground distance, in miles',
    pipeline:[labelStep(cards),modelStep(RATIO,'a ratio','Which ratio uses the sides you have? Drag it onto your paper.'),
      ch('Plan 5: Solve for the ground, letters only','tan θ = height ÷ ground. Change sides, flip: ground = …',['ground = height ÷ tan θ','ground = height × tan θ','ground = tan θ ÷ height'],0,'ground divides the height. Change sides, flip twice: ground = height ÷ tan θ.'),
      coarse(num('Plan 6: ground = ? mi',mi,0.1,[[1650*Math.tan(R(6))/MI,0.01,'You multiplied by tan 6°. tan 6° = height ÷ ground, so ground = height ÷ tan 6°. Divide.'],[g,150,'15,700 is in feet, not miles. Divide by 5,280.']],'ground = height ÷ tan θ, in feet; then divide by 5,280.'),
        [num('Plan 6a: In feet. ground = ? ft',g,60,[[1650*Math.tan(R(6)),3,'You multiplied by tan 6°. tan 6° = height ÷ ground, so ground = height ÷ tan 6°. Divide.']],'1,650 ÷ tan 6°, in degree mode.'),
         num('Plan 6b: In miles. ground = ? mi',mi,0.1,[[g,150,'15,700 is in feet, not miles. Divide by 5,280.']],'Divide the feet by 5,280.')])],
    work:[{lines:[{tag:'1, 3, 4',fig:triFig(cards),slot:'sketch'}]},{lines:[
      {tag:'2',slot:'model',l:'tan '+T,r:'= '+FR(H,G),at:[1]},
      {tag:'5',l:G,r:'= '+FR(H,'tan '+T),note:'change sides, flip',at:[2]},
      {tag:'6',l:G,r:'= '+FR(HI('1,650'),'tan '+TI('6°')),at:[3,0]},{l:'',r:'≈ 15,700 ft',at:[3,0]},{l:'',r:'= '+FR('15,700','5,280')+' mi',at:[3,1]},{l:'',r:'≈ '+BOX(GI('3 mi')),at:[3]}]}],
    workCheck:[{tag:'Check',h:'LaGuardia is about 6.5 mi away. 3 mi is not enough ✓'}],_a:mi}); }
P_.push(pctProb('s27',27,'Section 27 · Teterboro. In the simulator, pilots turned the instant the birds hit. They tried LaGuardia 13 times and Teterboro 2 times. In all, 8 tries made it. What percent of all the tries made it?',
  [{v:'13 + 2',k:'tries, LaGuardia and Teterboro'},{v:'8',k:'made it'}],8,15,true));

/* ---- guards ---- */
const ANSWERS=P_.map(p=>[p.num,p._a]); P_.forEach(p=>delete p._a);
const BOOK={'§38':[6.75,6.85],'§3':[2.35,2.45],'§12':[5.8,6.5],'§37':[46.5,47.5],'§29':[2.0,2.4],'§4':[1937,1939],'§26':[1.95,2.05],'§30':[53.5,54.5],'§40':[212,212],'§41':[2.9,3.1],'§27':[52.5,53.5]};
ANSWERS.forEach(([n,a])=>{ const [lo,hi]=BOOK[n]; if(a<lo-0.01||a>hi+0.01) throw new Error(n+': '+a+' is outside the booklet answer '+lo+'..'+hi); });
const flat=g=>g.cols?[].concat(...g.cols):g.lines;
P_.forEach(p=>{
  const walk=s=>{ if(s.tool==='numeric') s.traps.forEach(t=>{ if(Math.abs(t.near-s.answer)<=s.tol+t.tol) throw new Error(p.num+': trap overlaps '+s.label); }); (s.sub||[]).forEach(walk); }; p.pipeline.forEach(walk);
  p.work.forEach(g=>flat(g).forEach(L=>{ if(L.at){ const st=p.pipeline[L.at[0]]; if(!st || (L.at.length>1 && !(st.sub&&st.sub[L.at[1]]))) throw new Error(p.num+': gate '+L.at+' points nowhere'); }
    if(L.r!=null && (L.r.replace(/<[^>]*>/g,'').match(/[=≈]/g)||[]).length!==1) throw new Error(p.num+': a line chains relations: '+L.r); }));
  const lab=p.pipeline.find(s=>s.tool==='labels'); if(lab){ const zf=p.work[0].lines[0].fig.zones.map(z=>z.id).sort().join(), zl=lab.zones.map(z=>z.id).sort().join(); if(zf!==zl) throw new Error(p.num+': zones differ'); }
});
const REF='<div class="ref-row"><div class="ref-cell"><div class="rc-t">Find an angle</div><div class="rc-s" style="font-size:.8rem">height &amp; ground: θ = tan⁻¹(height ÷ ground)<br>height &amp; path: θ = sin⁻¹(height ÷ path)</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Find a side</div><div class="rc-s" style="font-size:.8rem">height = ground × tan θ<br>ground = height ÷ tan θ</div></div></div>'+
 '<div class="ref-row" style="margin-top:8px"><div class="ref-cell"><div class="rc-t">Distance, speed, time</div><div class="rc-s" style="font-size:.8rem">distance = speed × time<br>seconds left = height ÷ feet dropped each second</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Units</div><div class="rc-s" style="font-size:.8rem">feet = miles × 5,280<br>miles = feet ÷ 5,280</div></div></div>'+
 '<div class="ref-row" style="margin-top:8px"><div class="ref-cell"><div class="rc-t">Change in height</div><div class="rc-s" style="font-size:.8rem">gained = higher − lower<br>above water = above bridge + bridge</div></div>'+
 '<div class="ref-cell"><div class="rc-t">Clock · Percent</div><div class="rc-s" style="font-size:.8rem">minutes × 60, then add the seconds<br>percent = part ÷ whole × 100</div></div></div>'+
 '<div class="ref-note">Degree mode: sin 30 must show 0.5. The section numbers match the letter-size booklet (Flight1549_Letter). The paper shows how your work could look; your flight log is still where you record each section you visit.</div>';

const page=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Miracle on the Hudson — Project Checker</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Kalam:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/styles.css">
</head>
<body>
<header class="hdr">
  <div class="hdr-left"><a class="hdr-back" href="../index.html">&larr; All Checkers</a><h1>Flight 1549: Choose Your Path</h1><div class="sub">Week 5 · Miracle on the Hudson — Project checker · gates A–G, then the side trips</div></div>
  <div class="hdr-dots" id="hdrDots"></div>
</header>
<main class="main wide" id="main"><noscript><p>This checker needs JavaScript. Your booklet checks itself: each answer sends you to a section.</p></noscript></main>

<script src="../js/checker-kit.js"></script>
<script src="../js/tool-drag.js"></script>
<script>
/* Miracle on the Hudson project checker, matching the letter-size choose-your-path booklet. Each problem is one
   computation in the booklet, labelled with its section number. Paper format: suggested work on the left fills
   in as each step is checked; the f button opens the formulas. Built by build_hudson.js. */
K.run(${JSON.stringify(P_,null,1)}, { layout:'work', reference:${JSON.stringify(REF)} });
</script>
</body>
</html>
`;
fs.writeFileSync('checkers/hudson-project.html',page);
console.log('ok',page.length,ANSWERS.map(([n,a])=>n+'='+(+a.toFixed(3))).join(' '));
