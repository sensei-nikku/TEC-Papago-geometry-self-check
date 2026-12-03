/* Suite regression — both Hudson checkers mount on real data, and the hub links both, JS-off.
   Run:  npm install jsdom   then   node tests/suite-test.js                                  */
const fs=require('fs'),path=require('path');
const {JSDOM}=require(path.join(__dirname,'..','node_modules','jsdom'));
const root=path.join(__dirname,'..');
function A(c,m){if(!c){console.log('FAIL:',m);process.exit(1)}console.log('ok:',m);}

function loadChecker(file){
  const dom=new JSDOM('<!DOCTYPE html><body><div id="hdrDots"></div><main id="main"></main></body>',{runScripts:'dangerously'});
  const w=dom.window; w.scrollTo=()=>{};
  ['js/checker-kit.js','js/tool-label.js','js/tool-solve.js','js/fig-triangle.js','js/tool-orient.js','js/fig-orientations.js'].forEach(f=>w.eval(fs.readFileSync(path.join(root,f),'utf8')));
  const html=fs.readFileSync(path.join(root,file),'utf8');
  const inline=html.split('fig-triangle.js"></script>')[1].split('<script>')[1].split('</script>')[0];
  w.eval(inline); return w.document;
}

let d=loadChecker('checkers/hudson-pretest.html');
A(d.querySelectorAll('.qd').length===4,'Pre-Test: 4 problems');
A(d.querySelector('.orient-grid .orient-card svg polygon'),'Pre-Test: Q1 orient grid mounts');
A(d.querySelectorAll('.orient-card').length===4,'Pre-Test: Q1 has 4 orientation candidates');

// The project checker follows the choose-your-path booklet now (rebuilt Dec 3, 2026): it has its own test,
// tests/hudson-project-test.js. Here: it mounts on the kit and matches the booklet's section numbers.
(function(){
  const dom=new JSDOM('<!DOCTYPE html><body><div id="hdrDots"></div><main id="main"></main></body>',{runScripts:'dangerously'});
  const w=dom.window; w.scrollTo=()=>{}; w.HTMLElement.prototype.scrollIntoView=function(){};
  ['js/checker-kit.js','js/tool-drag.js'].forEach(f=>w.eval(fs.readFileSync(path.join(root,f),'utf8')));
  const src=fs.readFileSync(path.join(root,'checkers/hudson-project.html'),'utf8').split('<script>'); w.eval(src[src.length-1].split('</script>')[0]);
  A(w.K.layout()==='work','Project: paper format');
  A(w.document.getElementById('hdrDots').textContent==='§38§3§12§37§29§4§26§30§40§41§27','Project: one problem per booklet computation, by section number');
})();

// Unit 4 Day 1 area checker — mounts on the kit with persistent figures
(function(){
  const dom=new JSDOM('<!DOCTYPE html><body><div id="hdrDots"></div><main id="main"></main></body>',{runScripts:'dangerously'});
  const w=dom.window; w.scrollTo=()=>{};
  ['js/checker-kit.js','js/fig-area.js','js/tool-solve.js','js/tool-explain.js'].forEach(f=>w.eval(fs.readFileSync(path.join(root,f),'utf8')));
  const html=fs.readFileSync(path.join(root,'checkers/unit4-day1-area.html'),'utf8');
  const inline=html.split('tool-solve.js"></script>')[1].split('<script>')[1].split('</script>')[0];
  w.eval(inline); const ad=w.document;
  A(ad.querySelectorAll('.qd').length===12,'Area: 12 problems mount (incl. 3 conceptual)');
  A(ad.querySelector('.q-figure svg'),'Area: persistent figure renders');
  A(ad.querySelectorAll('.ratio-btn').length===4,'Area: formula step shows 4 options');
})();

// hub, JS OFF (no runScripts) — static cards must link the live checkers
const hub=new JSDOM(fs.readFileSync(path.join(root,'terms','sy2627-term2.html'),'utf8')).window.document;
const hrefs=[...hub.querySelectorAll('.hub-card:not(.hub-soon)')].map(a=>a.getAttribute('href'));
A(hrefs.includes('../checkers/hudson-project.html'),'Hub: Project card live + linked');
A(hrefs.includes('../checkers/hudson-pretest.html'),'Hub: Pre-Test card live + linked');
A(hrefs.includes('../checkers/unit4-day1-area.html'),'Hub: Area card live + linked');
console.log('SUITE TEST PASSED');
