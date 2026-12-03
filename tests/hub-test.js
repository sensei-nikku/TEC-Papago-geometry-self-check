/* Hub: index lists the terms, newest first; each term page lists its lessons in order; every local link
   resolves to a real file (a full URL is a checker in its own repo); every card sits in its own week.
   Run: node tests/hub-test.js */
const fs=require('fs'),path=require('path');
const {JSDOM}=require(path.join(__dirname,'..','node_modules','jsdom'));
const root=path.join(__dirname,'..');
function A(c,m){if(!c){console.log('FAIL:',m);process.exit(1)}console.log('ok:',m);}
const doc=f=>new JSDOM(fs.readFileSync(path.join(root,f),'utf8')).window.document;
const idx=doc('index.html');
const terms=[...idx.querySelectorAll('a.hub-card')].map(a=>a.getAttribute('href'));
A(terms.join()==='terms/sy2627-term3.html,terms/sy2627-term2.html,terms/historical.html','index lists SY2627 Term 3, Term 2, then Historical');
A(idx.querySelector('a.hub-card .tag').textContent==='Current term','Term 3 is the current term');
terms.forEach(t=>A(fs.existsSync(path.join(root,t)),'term page exists: '+t));
terms.forEach(t=>{
  const d=doc(t);
  [...d.querySelectorAll('a.hub-card')].forEach(a=>{const h=a.getAttribute('href'); if(!h||h==='#') return;
    if(/^https?:/.test(h)) A(/^https:\/\/sensei-nikku\.github\.io\//.test(h),t+' outside link is one of the course Pages sites: '+h);
    else A(fs.existsSync(path.join(root,'terms',h)),t+' link resolves: '+h);});
  A(d.querySelector('.hdr-back').getAttribute('href')==='../index.html',t+' links back to the term list');
});
function weeks(f,label,linked){
  const d=doc(f); let sec=null, bad=[];
  d.querySelectorAll('.sec-title, .hub-card').forEach(n=>{
    if(n.classList.contains('sec-title')){ sec=(n.textContent.match(/Week (\d+)/)||[])[1]; return; }
    const tag=n.querySelector('.tag').textContent; if(!tag.startsWith('W'+sec)) bad.push(tag+' under Week '+sec); });
  A(bad.length===0,label+': every card sits in its own week'+(bad.length?' -> '+bad.join('; '):''));
  A([...d.querySelectorAll('a.hub-card')].length===linked,label+': '+linked+' lessons have checkers');
  A([...d.querySelectorAll('div.hub-card.hub-soon')].every(c=>!c.querySelector('a')),label+': lessons without a checker are listed, not linked');
  return d;
}
weeks('terms/sy2627-term2.html','Term 2',19);
const t3=weeks('terms/sy2627-term3.html','Term 3',19);
// Term 3 teaches Term 2's lessons (Dec 3, 2026): the same checkers; the welcome day, the patty paper lab, checks,
// retakes and catch-up have none. The four Dec 1 plan checkers are not linked.
const soon=[...t3.querySelectorAll('div.hub-card.hub-soon h3')].map(h=>h.textContent);
A(soon.every(t=>/Check|Retakes|Catch-up|Welcome|Patty Paper/.test(t)),'Term 3: only the welcome day, the lab, checks, retakes and catch-up have no checker -> '+soon.join('; '));
['week1-day1-the-moves.html','week2-day1-translations.html','week7-day1-prisms-cylinders.html','week7-day3-spheres-composite.html'].forEach(f=>
  A(!t3.querySelector('a.hub-card[href="../checkers/'+f+'"]'),'Term 3 does not link the unused Dec 1 checker '+f));
console.log('HUB TEST PASSED');
