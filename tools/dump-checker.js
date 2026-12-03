// Print a checker's problems compactly (prompt, steps, answers, traps, ladders): node tools/dump-checker.js checkers/<page>.html

const fs=require('fs'); const s=fs.readFileSync(process.argv[2],'utf8');
const m=s.match(/K\.run\((\[[\s\S]*?\])\s*,\s*\{/) || s.match(/K\.run\((\[[\s\S]*?\])\s*\)/);
const P=JSON.parse(m[1]); const strip=x=>String(x).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,160);
const show=(st,ind)=>{ let o=ind+st.tool+' | '+(st.label||'')+(st.ask?' | ask: '+st.ask:'');
  if(st.answer!==undefined) o+=' | ans '+JSON.stringify(st.answer); if(st.options) o+=' | opts: '+st.options.join(' / ');
  if(st.traps&&st.traps.length) o+=' | traps '+st.traps.map(t=>JSON.stringify(t.near!==undefined?t.near:t.p||t.v||t.a)).join(',');
  console.log(o); (st.sub||[]).forEach(r=>show(r,ind+'    ')); };
P.forEach(p=>{ console.log('\n## '+p.id+' '+p.num+': '+p.prompt); if(p.given) console.log('   given: '+p.given.map(g=>g.v+' ('+g.k+')').join('; ')+' | want: '+(p.want||''));
  if(p.figure) console.log('   figure: '+strip(p.figure)); p.pipeline.forEach(st=>show(st,'   ')); });
const r=P.find(p=>p.reference); if(r) console.log('\nREF: '+strip(r.reference));
