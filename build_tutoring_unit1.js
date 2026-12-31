/* Tutoring, Unit 1 checker. Same problems, in the same order, as the printed Unit 1 worksheet.
   Coarse first: she works it on paper and types her answer. A miss opens the small steps.
   No numbers on the problems and no student names anywhere (this repo is public).
   Tools: js/tool-tutor.js (number, pick). Test: tests/tutoring-unit1-test.js
   Run: node build_tutoring_unit1.js  -> tutoring/unit1.html and tutoring/index.html
   To add a checker: copy this file, change P, and add a card to PAGES. */
const fs=require('fs');
function djb2(s){var v=5381;for(var i=0;i<s.length;i++){v=((v<<5)+v)+s.charCodeAt(i);v=v&v;}return v>>>0;}
const num=(ask,answer,traps,sub,unit)=>Object.assign({tool:'number',label:' ',ask,answer,traps:(traps||[]).map(t=>({v:t[0],m:t[1]}))},sub?{sub}:{},unit?{unit}:{});
const pick=(ask,right,wrong,sub)=>Object.assign({tool:'pick',label:' ',ask,ch:djb2(right),options:[{t:right,why:''}].concat(wrong.map(w=>({t:w[0],why:w[1]})))},sub?{sub}:{});
const FR=(a,b)=>'<span style="display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.35"><span style="border-bottom:2px solid currentColor;padding:0 6px">'+a+'</span><span style="padding:0 6px">'+b+'</span></span>';
const RT=x=>'<span style="display:inline-flex;align-items:stretch;vertical-align:middle"><span style="font-size:1.1em">√</span><span style="border-top:2px solid currentColor;padding:0 3px">'+x+'</span></span>';
const M=x=>'<div style="font-size:1.45rem;padding:8px 0 4px">'+x+'</div>';
const HALF='A square root is not half. What number times itself makes it?';

const P=[
{prompt:'Evaluate −8 − 12 − (−7).',pipeline:[
  num('',-13,[[-27,'You moved left. Subtracting a negative means adding its opposite.'],[13,'Check the sign. Which side of 0 are you on?'],[27,'Check the sign. Then look at −(−7) again.'],[11,'Start with −8 − 12. Both moves go left.'],[-11,'Start with −8 − 12. Both moves go left.'],[3,'Start with −8 − 12. Both moves go left.']],[
    num('−8 − 12 = ?',-20,[[4,'Start at −8. Subtracting 12 moves left.'],[-4,'Start at −8. Subtracting 12 moves left.'],[20,'You are left of 0, so the answer is negative.']]),
    num('−20 − (−7) is the same as −20 + what?',7,[[-7,'Use the opposite of −7.']]),
    num('−20 + 7 = ?',-13,[[-27,'Adding 7 moves right, not left.'],[13,'Keep the sign of the number farther from 0.'],[27,'The signs are different, so subtract.']])])]},
{prompt:'Find the value of 4 + 2³(−6 − (−11)).',pipeline:[
  num('',44,[[1080,'You added 4 + 2 first. Do the exponent before you add.'],[60,'You added the 4 too early. Multiply first.'],[34,'2³ is 2 · 2 · 2, not 2 · 3.'],[-36,'Check the parentheses. −6 + 11 lands to the right of 0.'],[-132,'Check the parentheses. Subtracting −11 means adding 11.'],[40,'Almost. Do not forget the 4.']],[
    num('Parentheses first. −6 − (−11) = ?',5,[[-17,'Subtracting −11 means adding 11.'],[-5,'−6 + 11 lands to the right of 0.'],[17,'The signs are different, so subtract.']]),
    num('Exponent next. 2³ = ?',8,[[6,'2³ is 2 · 2 · 2, not 2 · 3.'],[9,'That is 3². You need 2 · 2 · 2.']]),
    num('Now multiply. 8 · 5 = ?',40,[[13,'That is the sum. You need to multiply.']]),
    num('Now add. 4 + 40 = ?',44)])]},
{prompt:'Which vocabulary word is used to show the inverse property of multiplication?',pipeline:[
  pick('','Reciprocal',[['Opposite','A number plus its opposite makes 0. That is the inverse property of addition.'],['Composite','Composite means a number has more than two factors.'],['Odd','Odd means 2 does not go into the number evenly.']])]},
{prompt:'What is the product of the reciprocal of 1/8 and the reciprocal of 1/5?',pipeline:[
  num('',40,[[13,'That is the sum. Product means multiply.'],[0.025,'You multiplied 1/8 and 1/5. Find each reciprocal first.'],[1/13,'Find each reciprocal first. Then multiply.']],[
    num('What is the reciprocal of 1/8?',8,[[0.125,'What do you multiply 1/8 by to get 1?'],[-8,'That is an opposite. A reciprocal keeps its sign.']]),
    num('What is the reciprocal of 1/5?',5,[[0.2,'What do you multiply 1/5 by to get 1?'],[-5,'That is an opposite. A reciprocal keeps its sign.']]),
    num('Product means multiply. 8 · 5 = ?',40,[[13,'That is the sum.']])])]},
{prompt:'Use the distributive property. What does 6(2 + (−9)) equal?',pipeline:[
  pick('','12 − 54',[['8 + 15','You added 6 to each number. Multiply 6 by each number.'],['8 − 15','You added 6 to each number. Multiply 6 by each number.'],['12 + 54','The multiplying is right. Check the sign of 6 · (−9).']],[
    num('6 · 2 = ?',12,[[8,'That is the sum. Multiply.']]),
    num('6 · (−9) = ?',-54,[[54,'A positive times a negative is negative.'],[-15,'Multiply 6 and 9.'],[-3,'That is the sum. Multiply.']]),
    pick('Put them together.','12 − 54',[['12 + 54','Adding −54 is the same as subtracting 54.']])])]},
{prompt:'Simplify.',figure:M(RT(FR('5⁴ · 5','5³'))+' · 7'),pipeline:[
  num('',35,[[5,'Almost. Do not forget to multiply by 7.'],[175,'You used 25. Take its square root first.'],[87.5,HALF],[70,'5² is 5 · 5, not 5 · 2.'],[1225,'Take the square root first, then multiply by 7.']],[
    num('5⁴ · 5 = 5 to what power?',5,[[4,'A 5 by itself is 5¹. Add the exponents.'],[20,'Give just the exponent. How many 5s are multiplied?']]),
    num('5⁵ ÷ 5³ = 5 to what power?',2,[[8,'When you divide, subtract the exponents.'],[15,'When you divide, subtract the exponents.']]),
    num('5² = ?',25,[[10,'5² is 5 · 5, not 5 · 2.'],[7,'5² is 5 · 5.']]),
    num('√25 = ?',5,[[12.5,HALF],[12,HALF]]),
    num('5 · 7 = ?',35,[[12,'That is the sum. Multiply.']])])]},
{prompt:'Simplify.',figure:M(FR(RT('50'),RT('2'))),pipeline:[
  num('',5,[[6,HALF],[12.5,HALF],[12,HALF],[25,'You divided. Now take the square root of 25.'],[6.25,HALF]],[
    num('Put both under one root. 50 ÷ 2 = ?',25,[[100,'That is multiplying. Divide 50 by 2.']]),
    num('√25 = ?',5,[[12.5,HALF],[12,HALF],[6,HALF]])])]},
{prompt:'Which number is irrational?',pipeline:[
  pick('','√99',[['√36','6 · 6 = 36, so √36 is 6. That is rational.'],['√49','7 · 7 = 49, so √49 is 7. That is rational.'],['√121','11 · 11 = 121, so √121 is 11. That is rational.']],[
    num('What number times itself makes 36?',6,[[18,HALF]]),
    num('What number times itself makes 49?',7,[[24.5,HALF]]),
    num('What number times itself makes 121?',11,[[60.5,HALF]]),
    pick('So which one is left?','√99',[['√36','√36 is 6, so it is rational.'],['√49','√49 is 7, so it is rational.'],['√121','√121 is 11, so it is rational.']])])]},
{prompt:'These temperatures were recorded in Newfoundland: −2, 10, −16, −3, 4, −1, 0, and −8 °C. Find the average.',pipeline:[
  num('',-2,[[-16,'That is the sum. Now divide by how many temperatures there are.'],[-26,'That is close to a sum, but check the 4 and the −1. Then divide.'],[2,'Check the sign. A negative divided by a positive is negative.'],[-16/7,'Count the 0. It is a temperature too.'],[-44,'Add the positives and the negatives separately.']],[
    num('Add the negatives: −2, −16, −3, −1, −8',-30,[[30,'All of them are negative, so the answer is negative.'],[-29,'Check that you added the −1.']]),
    num('Add the positives: 10 and 4',14,[[6,'Both are positive. Add them.']]),
    num('−30 + 14 = ?',-16,[[-44,'Adding 14 moves right.'],[16,'Keep the sign of the number farther from 0.'],[44,'The signs are different, so subtract.']]),
    num('How many temperatures are there?',8,[[7,'Count the 0 too.']]),
    num('−16 ÷ 8 = ?',-2,[[2,'A negative divided by a positive is negative.'],[-8,'How many 8s make 16?']])],'°C')]},
{prompt:'Use a factor tree to write the prime factorization of 96.',pipeline:[
  num('How many 2s are in it?',5,[[3,'Look for a 4 in your tree. 4 is not prime, so split it.'],[4,'Look for a 4 in your tree. 4 is not prime, so split it.'],[1,'Keep splitting until every branch ends in a prime.'],[2,'Keep splitting until every branch ends in a prime.'],[6,'Count again. One branch ends in a different prime.']],[
    num('Keep dividing by 2: 96, 48, 24, 12, 6. What comes next?',3,[[2,'What is 6 ÷ 2?'],[4,'What is 6 ÷ 2?']]),
    num('How many times did you divide by 2?',5,[[6,'Count the arrows between the numbers, not the numbers.'],[4,'Count the last one, 6 to 3.']])]),
  num('What is the other prime?',3,[[4,'4 is not prime. It is 2 · 2.'],[6,'6 is not prime. It is 2 · 3.']])]},
{prompt:'Use a factor tree to write the prime factorization of 120.',pipeline:[
  num('How many 2s are in it?',3,[[2,'Count the 2s at the ends of every branch. Is there a 4 or a 10 to split?'],[1,'Keep splitting until every branch ends in a prime.'],[4,'Count again. Two branches end in other primes.']],[
    num('Keep dividing by 2: 120, 60, 30. What comes next?',15,[[10,'What is 30 ÷ 2?']]),
    num('How many times did you divide by 2?',3,[[4,'Count the steps between the numbers, not the numbers.'],[2,'Count the last one, 30 to 15.']])]),
  pick('What are the other primes?','3 and 5',[['3 and 10','10 is not prime. It is 2 · 5.'],['5 and 6','6 is not prime. It is 2 · 3.'],['Just 15','15 is not prime. It is 3 · 5.']])]},
{prompt:'Use your Venn diagram of 96 and 120.',pipeline:[
  num('What is the GCF?',24,[[480,'That is the LCM. The GCF is only the middle.'],[8,'They share one more prime.'],[2,'That goes into both, but a bigger number does too.'],[3,'That goes into both, but a bigger number does too.'],[4,'That goes into both, but a bigger number does too.'],[6,'That goes into both, but a bigger number does too.'],[12,'That goes into both, but a bigger number does too.']],[
    num('96 = 2 · 2 · 2 · 2 · 2 · 3 and 120 = 2 · 2 · 2 · 3 · 5. How many 2s do they share?',3,[[5,'120 has only three 2s.'],[8,'Count only the ones both numbers have.']]),
    num('How many 3s do they share?',1,[[2,'Each number has one 3, so they share one.'],[3,'Count the 3s. How many do both have?']]),
    num('Multiply the middle. 2 · 2 · 2 · 3 = ?',24,[[9,'That is the sum. Multiply.'],[18,'2 · 2 · 2 is 8, not 6.']])]),
  num('What is the LCM?',480,[[24,'That is the GCF. The LCM is everything in the circles.'],[11520,'You counted the shared primes twice. Count the middle once.'],[2,'The LCM is a multiple, so it is at least 120.']],[
    num('Which 2s are left on the 96 side? Multiply them.',4,[[2,'96 has five 2s and three are in the middle.'],[8,'96 has five 2s and three are in the middle.']]),
    num('What is left on the 120 side?',5,[[3,'The 3 is shared, so it is in the middle.'],[15,'The 3 is shared, so it is in the middle.']]),
    num('Multiply everything. 4 · 24 · 5 = ?',480)])]},
{prompt:'Is 742 divisible by 2, 3, 4, or 6?',pipeline:[
  pick('By 2?','Yes. The last digit is even.',[['No. The first digit is odd.','For 2, look only at the last digit.'],['No. The digits add to 13.','Adding the digits is the rule for 3.']]),
  pick('By 3?','No. The digits add to 13.',[['No. The last digit is 2.','The last digit is the rule for 2. For 3, add the digits.'],['Yes. The digits add to 12.','Add again: 7 + 4 + 2.']]),
  pick('By 4?','No. 4 does not go into 42.',[['No. 4 does not go into 4 + 2.','Do not add them. Use the number made by the last two digits.'],['Yes. The last digit is even.','That is the rule for 2.']]),
  pick('By 6?','No. It passes for 2 but not for 3.',[['Yes. It is even.','For 6, it has to pass for 2 and for 3.'],['No. 6 does not go into 42.','6 does go into 42. For 6, check the rules for 2 and 3.']])]}
];
P.forEach((p,i)=>{p.id='p'+i;p.num='';});

const PAGES=[['unit1.html','Unit 1','Signed numbers, exponents, roots, and factors.']];
const head=(t,extra)=>`<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex">
<title>${t}</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/styles.css">
${extra||''}</head>
<body>
`;
fs.writeFileSync('tutoring/unit1.html',head('Unit 1 Self-Check','<style>.qn:empty{display:none}.step-label{display:none}.qp{font-size:1.2rem}.calc-row .btn-reset{min-width:52px;color:var(--text);border-color:var(--border)}.calc-row .btn-reset:hover{background:var(--raised)}.step>.fb{margin-bottom:16px}.main:has(.card.v) .card.done{display:none}.fin{display:none;text-align:center;font-size:1.2rem;font-weight:600;padding:20px}body:not(:has(.qd:not(.done))) .fin{display:block}body:not(:has(.qd:not(.done))) .main{display:none}.hdr-dots .qd.active{border-color:#fff;background:#fff}.hdr-dots .qd{min-width:16px;width:16px;height:16px;padding:0;border-radius:50%}</style>\n')+
`<!-- Generated by build_tutoring_unit1.js -->
<header class="hdr">
  <div class="hdr-left"><h1>Unit 1 Self-Check</h1><div class="sub">Work it on paper first. Then check it here.</div></div>
  <div class="hdr-dots" id="hdrDots"></div>
</header>
<main class="main" id="main"></main>
<p class="fin">You finished every problem.</p>
<script src="../js/checker-kit.js"></script>
<script src="../js/tool-tutor.js"></script>
<script>
K.run(${JSON.stringify(P,null,1)},{plain:true});
</script>
</body>
</html>
`);
fs.writeFileSync('tutoring/index.html',head('Math Self-Check','<style>.hub-card{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:18px;text-decoration:none;color:var(--text);display:block;margin-bottom:14px}.hub-card:hover{border-color:var(--accent)}.hub-card h2{font-size:1.1rem;margin:0 0 4px}.hub-card p{color:var(--muted);margin:0}</style>\n')+
`<!-- Generated by build_tutoring_unit1.js -->
<header class="hdr"><div class="hdr-left"><h1>Math Self-Check</h1><div class="sub">Work it on paper first. Then check it here.</div></div></header>
<main class="main">
${PAGES.map(p=>`<a class="hub-card" href="${p[0]}"><h2>${p[1]}</h2><p>${p[2]}</p></a>`).join('\n')}
</main>
</body>
</html>
`);
console.log('ok',P.length,'problems');
