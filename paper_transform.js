/* Shared pieces for the Week 2 transformation checkers in the paper format (Dec 3, 2026).
   Converts a frozen split-layout problem (data/*.json) without changing its problems, answers, traps or
   messages: the maps-to rule moves from a ladder rung (or a choice step) to a drag onto the paper, and the
   paper fills in as the Transformation Plan does: 2 the rule, 3 the parameters, 5 substitute, 6a x′ | 6b y′.
   Used by build_w2l1.js and build_w2l2.js. */
const M='−', PR='′', MT='↦';
function djb2(s){var v=5381;for(var i=0;i<s.length;i++){v=((v<<5)+v)+s.charCodeAt(i);v=v&v;}return v>>>0;}
const n=v=>v<0?M+(-v):String(v), pn=v=>v<0?'('+n(v)+')':n(v), opp=v=>M+pn(v);
const A_=v=>'<span class="ink-2">'+v+'</span>', B_=v=>'<span class="ink-3">'+v+'</span>', I_=v=>'<span class="ink-1">'+v+'</span>';
const BOX=v=>'<span class="wk-box">'+v+'</span>';
const pair=(x,y)=>'('+n(x)+', '+n(y)+')';
const parsePt=s=>{const m=String(s).replace(/−/g,'-').match(/\((-?\d+),\s*(-?\d+)\)/); if(!m) throw new Error('no point in '+s); return [+m[1],+m[2]];};

/* every maps-to line the checkers use: its name, the image, and how the substitution is written */
const RULES={
  ['(x, y) '+MT+' (x + a, y + b)']:{name:'a translation (a slide)',why:'A slide: a moves x across, b moves y up or down.',f:(x,y,a,b)=>[x+a,y+b],sub:(x,y,a,b)=>[n(x)+' + '+A_(pn(a)),n(y)+' + '+B_(pn(b))]},
  ['(x, y) '+MT+' (x, '+M+'y)']:{name:'the reflection over the x-axis',why:'Over the x-axis: x stays, and y becomes its opposite.',f:(x,y)=>[x,-y],sub:(x,y)=>[n(x),opp(y)]},
  ['(x, y) '+MT+' ('+M+'x, y)']:{name:'the reflection over the y-axis',why:'Over the y-axis: x becomes its opposite, and y stays.',f:(x,y)=>[-x,y],sub:(x,y)=>[opp(x),n(y)]},
  ['(x, y) '+MT+' (y, x)']:{name:'the reflection over the line y = x',why:'Over y = x: swap the coordinates, signs and all.',f:(x,y)=>[y,x],sub:(x,y)=>[n(y),n(x)]},
  ['(x, y) '+MT+' ('+M+'y, x)']:{name:'the 90° counterclockwise turn',why:'A quarter turn counterclockwise: swap, and the new x is the opposite of the old y.',f:(x,y)=>[-y,x],sub:(x,y)=>[opp(y),n(x)]},
  ['(x, y) '+MT+' ('+M+'x, '+M+'y)']:{name:'the 180° turn',why:'A half turn: both coordinates become their opposites.',f:(x,y)=>[-x,-y],sub:(x,y)=>[opp(x),opp(y)]},
  ['(x, y) '+MT+' (y, '+M+'x)']:{name:'the 270° counterclockwise turn',why:'Three quarter turns counterclockwise (the same as 90° clockwise): swap, and the new y is the opposite of the old x.',f:(x,y)=>[y,-x],sub:(x,y)=>[n(y),opp(x)]}};
const rhs=t=>t.split(' '+MT+' ')[1];

/* the maps-to rung (or choice step) becomes a drag onto the paper; each card says why */
function ruleStep(choice,extraRight){
  const right=choice.options.find(o=>djb2(o)===choice.ch);
  if(!right || !RULES[right]) throw new Error('unknown right rule '+right);
  return {step:{tool:'model',slot:'model',shuffle:true,noun:'a rule',label:'Plan 2–4: The rule',ask:'Which maps-to rule makes this move? Drag it onto your paper.',dropText:'Drag the rule here',
    cards:choice.options.map(o=>({t:o,why:o===right?(extraRight||'')+RULES[o].why:'That is the rule for '+RULES[o].name+'. This move is '+RULES[right].name+'.'})),ch:choice.ch},right};
}
function takeRung(st,prefix){ const i=(st.sub||[]).findIndex(r=>r.label.startsWith(prefix)); return i<0?null:st.sub.splice(i,1)[0]; }
const rungAt=(st,prefix)=>(st.sub||[]).findIndex(r=>r.label.startsWith(prefix));

/* one point: rule dragged in, then the frozen coarse point step and its ladder */
function pointProblem(p,extraRight){
  const coarse=p.pipeline[0], mp=takeRung(coarse,'Plan 4: Maps to'); if(!mp) throw new Error(p.id+': no maps-to rung');
  const {step,right}=ruleStep(mp,extraRight), R_=RULES[right];
  p.pipeline=[step,coarse];
  const [x,y]=parsePt(p.given[0].v), iC=rungAt(coarse,'Plan 3: Collect'), i6a=rungAt(coarse,'Plan 6a'), i6b=rungAt(coarse,'Plan 6b'), i5=rungAt(coarse,'Plan 5');
  const [a,b]=iC>=0?coarse.sub[iC].answer:[0,0], [X,Y]=R_.f(x,y,a,b), [sx,sy]=R_.sub(x,y,a,b);
  if(X!==coarse.answer[0]||Y!==coarse.answer[1]) throw new Error(p.id+': the rule gives '+pair(X,Y)+', the frozen answer is '+pair(...coarse.answer));
  const lines=[{tag:'2',slot:'model',l:'(x, y)',r:MT+' '+rhs(right).replace(/\ba\b/,A_('a')).replace(/\bb\b/,B_('b')),at:[0]}];
  if(iC>=0) lines.push({tag:'3',h:A_('a = '+n(a))+', &nbsp;'+B_('b = '+n(b)),at:[1,iC]});
  const show=i6a>=0?i6a:i5;
  lines.push({tag:'5',l:pair(x,y),r:MT+' ('+sx+', '+sy+')',at:show>=0?[1,show]:[1]});
  const g=[{lines}];
  if(i6a>=0){
    const col=(tag,v,s,V,k)=>s.replace(/<[^>]*>/g,'')===n(V)?[{tag,l:v,r:'= '+I_(n(V)),at:[1,k]}]:[{tag,l:v,r:'= '+s,at:[1,k]},{l:'',r:'= '+I_(n(V)),at:[1,k]}];
    g.push({cols:[col('6a','x'+PR,sx,X,i6a),col('6b','y'+PR,sy,Y,i6b)]});
  }
  g.push({lines:[{h:BOX(I_(pair(X,Y))),at:[1]}]});
  p.work=g;
  return p;
}
/* a plotted triangle: the maps-to choice step becomes the drag; the plot stays */
function plotProblem(p){
  const ci=p.pipeline.findIndex(s=>s.tool==='choice'), plot=p.pipeline.find(s=>s.tool==='plot');
  const {step,right}=ruleStep(p.pipeline[ci]); p.pipeline[ci]=step;
  const R_=RULES[right], k=p.pipeline.indexOf(plot);
  plot.preimage.forEach((v,i)=>{ const [X,Y]=R_.f(v.x,v.y); if(djb2(X+','+Y)!==plot.targets[i].ch) throw new Error(p.id+': '+v.label+' image does not match the frozen target'); });
  p.work=[{lines:[{tag:'2',slot:'model',l:'(x, y)',r:MT+' '+rhs(right),at:[ci]}].concat(plot.preimage.map((v,i)=>{
    const [X,Y]=R_.f(v.x,v.y), [sx,sy]=R_.sub(v.x,v.y); return {tag:i===0?'5, 6':'',l:v.label+pair(v.x,v.y),r:MT+' ('+sx+', '+sy+')',at:[k]};}))},
    {lines:plot.preimage.map(v=>{const [X,Y]=R_.f(v.x,v.y); return {h:BOX(I_(v.label+PR+pair(X,Y))),at:[k]};})}];
  // the substitution lines above hold one relation (↦); the boxed images below give the simplified points
  return p;
}
function guard(P){
  const flat=g=>g.cols?[].concat(...g.cols):g.lines;
  P.forEach(p=>p.work.forEach(g=>flat(g).forEach(L=>{
    if(L.at){ const st=p.pipeline[L.at[0]]; if(!st || (L.at.length>1 && !(st.sub&&st.sub[L.at[1]]))) throw new Error(p.id+': work gate '+L.at+' points nowhere'); }
    if(L.r!=null && (L.r.replace(/<[^>]*>/g,'').match(/[=≈↦]/g)||[]).length!==1) throw new Error(p.id+': a line holds more than one relation: '+L.r); })));
}
function page(o){
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${o.title}</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Kalam:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/styles.css">
</head>
<body>
<header class="hdr">
  <div class="hdr-left"><a class="hdr-back" href="../index.html">&larr; All Checkers</a><h1>${o.h1}</h1><div class="sub">${o.sub}</div></div>
  <div class="hdr-dots" id="hdrDots"></div>
</header>
<main class="main wide" id="main"><noscript><p>This checker needs JavaScript. Work the Learning Lab on paper and check with your teacher.</p></noscript></main>

<script src="../js/checker-kit.js"></script>
<script src="../js/tool-drag.js"></script>
${o.tools.map(t=>'<script src="../js/'+t+'"></script>').join('\n')}
<script>
/* ${o.note} Paper format: suggested work on parchment on the left fills in as each step is checked; the
   question on the right; the f button opens the Formula Box. Drag in the maps-to rule, then answer; a miss opens
   the Transformation Plan one move at a time. Choice, drag and plot answers are djb2 hashes. */
K.run(${JSON.stringify(o.P,null,1)}, { layout:'work', reference:${JSON.stringify(o.REF)} });
</script>
</body>
</html>
`;
}
module.exports={M,PR,MT,djb2,n,pn,opp,A_,B_,I_,BOX,pair,parsePt,RULES,rhs,ruleStep,takeRung,rungAt,pointProblem,plotProblem,guard,page};
