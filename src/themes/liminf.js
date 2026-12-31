/* ============ Thema: Grenzwerte im Unendlichen ============
   Vorlage für weitere Themen: registerTheme({...}) mit
   id, name, types, groups, order, labels, make(type,r,s) -> {tex, ans}, hints, instr, ex, keys, invalid
   (optional parse, same; sonst Zahl, Bruch oder ±∞). */
(()=>{
const TYPES=['poly','gleich','kleiner','groesser','exp','expquot','exppot','summe','wurzel','kubik','potexp'];
const GROUPS={rat:['gleich','kleiner','groesser'],wurz:['wurzel','kubik']};/* Gruppen: Untertyp pro Kachel zufällig */
function lowTerms(r,deg,n){/* n zufällige tiefere Terme */const out=[];const es=shuffle([...Array(deg).keys()],r).slice(0,n).sort((a,b)=>b-a);for(const e of es)out.push([nz(r,-9,9),e]);return out}
const TLAB={
 poly:['Polynom','Polinomio','Polynomial','2x^{3}-5x+1'],
 rat:['Gebrochenrationale Funktion','Funzione razionale fratta','Rational function','\\dfrac{x^{3}-2}{x+1}'],
 wurz:['Wurzel oder gebrochene Potenz','Radice o potenza frazionaria','Root or fractional power','\\sqrt{\\dfrac{9x^{2}+1}{x^{2}+4}}'],
 gleich:['Bruch: Zählergrad = Nennergrad','Frazione: grado num. = grado den.','Fraction: equal degrees','\\dfrac{3x^{2}+1}{2x^{2}-x}'],
 kleiner:['Bruch: Zählergrad < Nennergrad','Frazione: grado num. < grado den.','Fraction: lower degree on top','\\dfrac{4x+1}{x^{2}+3}'],
 groesser:['Bruch: Zählergrad > Nennergrad','Frazione: grado num. > grado den.','Fraction: higher degree on top','\\dfrac{x^{3}-2}{x+1}'],
 exp:['Exponentialfunktion','Funzione esponenziale','Exponential function','3\\cdot 2^{x}-5'],
 expquot:['Quotient von Exponentialtermen','Quoziente di termini esponenziali','Quotient of exponential terms','\\dfrac{2\\cdot 3^{x}+1}{3^{x}-4}'],
 exppot:['Potenz und Exponentialfunktion','Potenza ed esponenziale','Power and exponential','x^{3}-2^{x}'],
 potexp:['Potenz durch Exponentialfunktion','Potenza diviso esponenziale','Power over exponential','\\dfrac{x^{2}}{2^{x}}'],
 summe:['Summe mit Bruchterm','Somma con frazione','Sum with a fraction','\\dfrac{5}{x-2}+3'],
 wurzel:['Wurzel','Radice','Square root','\\sqrt{\\dfrac{9x^{2}+1}{x^{2}+4}}'],
 kubik:['Potenz mit Exponent 1/3','Potenza con esponente 1/3','Power with exponent 1/3','\\left(\\dfrac{8x^{3}+1}{x^{3}+2x}\\right)^{\\frac13}']};
const TORD=['poly','rat','summe','wurz','exp','expquot','exppot','potexp'];

function make(type,r,s){let f,ans;
  const sgnInf=v=>v>0?Infinity:-Infinity;
  switch(type){
   case'poly':{const n=ri(r,3,5),a=nz(r,-4,4);f=polyT([[a,n],...lowTerms(r,n,2)]);ans=sgnInf(a*(s<0&&n%2?-1:1));break}
   case'gleich':{const n=ri(r,1,3),d=ri(r,1,5),a=nz(r,-9,9);f='\\dfrac{'+polyT([[a,n],...lowTerms(r,n,ri(r,1,2))])+'}{'+polyT([[d,n],...lowTerms(r,n,1)])+'}';ans=a/d;break}
   case'kleiner':{const m=ri(r,0,2),n=m+ri(r,1,2),a=nz(r,-9,9),d=ri(r,1,5);f='\\dfrac{'+polyT([[a,m],...lowTerms(r,m,m?1:0)])+'}{'+polyT([[d,n],...lowTerms(r,n,1)])+'}';ans=0;break}
   case'groesser':{const m=ri(r,1,2),n=m+ri(r,1,2),a=nz(r,-6,6),d=ri(r,1,4);f='\\dfrac{'+polyT([[a,n],...lowTerms(r,n,1)])+'}{'+polyT([[d,m],...lowTerms(r,m,1)])+'}';ans=sgnInf(a/d*(s<0&&(n-m)%2?-1:1));break}
   case'exp':{const B=pick(r,[[2,'2'],[3,'3'],[5,'5'],[0.5,'0.5']]),k=nz(r,-5,5),c=nz(r,-9,9);
     f=(k===1?'':k===-1?'-':k+'\\cdot ')+B[1]+'^{x}'+(c>0?'+':'')+c;ans=((B[0]>1&&s>0)||(B[0]<1&&s<0))?sgnInf(k):c;break}
   case'expquot':{const b=pick(r,[2,3]),a=nz(r,-6,6),c=nz(r,-9,9),d=nz(r,-5,5),e=nz(r,-9,9);
     const t=(k,o)=>(k===1?'':k===-1?'-':k+'\\cdot ')+b+'^{x}'+(o>0?'+':'')+o;f='\\dfrac{'+t(a,c)+'}{'+t(d,e)+'}';ans=s>0?a/d:c/e;break}
   case'exppot':{const b=pick(r,[2,3]),n=ri(r,2,4),p=nz(r,-3,3),q=nz(r,-3,3);
     f=polyT([[p,n]])+(q>0?'+':'-')+(Math.abs(q)===1?'':Math.abs(q)+'\\cdot ')+b+'^{x}';ans=s>0?sgnInf(q):sgnInf(p*(n%2?-1:1));break}
   case'summe':{const a=nz(r,-9,9),p=nz(r,-6,6),c=nz(r,-9,9),sq=r()<0.5;const den='x'+(p>0?'+':'')+p;
     f='\\dfrac{'+a+'}{'+(sq?'('+den+')^{2}':den)+'}'+(c>0?'+':'')+c;ans=c;break}
   case'wurzel':{const k=ri(r,2,5),b=ri(r,1,9),c=ri(r,1,9),n=pick(r,[2,4]);f='\\sqrt{\\dfrac{'+polyT([[k*k,n],[b,0]])+'}{'+polyT([[1,n],[c,0]])+'}}';ans=k;break}
   case'kubik':{const m=pick(r,[2,3]),b=nz(r,-9,9),c=ri(r,1,9);f='\\left(\\dfrac{'+polyT([[m*m*m,3],[b,0]])+'}{'+polyT([[1,3],[c,1]])+'}\\right)^{\\frac13}';ans=m;break}
   case'potexp':{const b=pick(r,[2,3]),n=ri(r,1,3),a=nz(r,-4,4);f='\\dfrac{'+polyT([[a,n]])+'}{'+b+'^{x}}';ans=s>0?0:sgnInf(a*(n%2?-1:1));break}
  }
  return{tex:'\\lim\\limits_{x\\to '+(s>0?INF:NINF)+'}\\;'+f,ans}}
registerTheme({id:'liminf',
 name:{de:'Grenzwerte im Unendlichen',it:'Limiti all’infinito',en:'Limits at infinity'},
 icon:'\\lim\\limits_{x\\to\\pm\\infty}',
 types:TYPES,groups:GROUPS,order:TORD,labels:TLAB,make,
 hints:{de:{poly:'Bei einem Polynom bestimmt die höchste Potenz das Verhalten. Achten Sie für x → −∞ auf das Vorzeichen.',
 gleich:'Klammern Sie in Zähler und Nenner die höchste Potenz von x aus und kürzen Sie.',
 kleiner:'Klammern Sie in Zähler und Nenner die höchste Potenz aus. Welche Potenz bleibt im Nenner?',
 groesser:'Klammern Sie aus und kürzen Sie. Es bleibt eine Potenz von x im Zähler: Achten Sie auf das Vorzeichen.',
 exp:'Für a > 1 gilt: aˣ → +∞ für x → +∞ und aˣ → 0 für x → −∞. Für 0 < a < 1 ist es umgekehrt.',
 expquot:'Für x → +∞: die Exponentialfunktion in Zähler und Nenner ausklammern. Für x → −∞: die Exponentialfunktion strebt gegen 0.',
 exppot:'Eine Exponentialfunktion wächst für x → +∞ schneller als jede Potenz. Für x → −∞ strebt sie gegen 0.',
 summe:'Betrachten Sie jeden Summanden einzeln: Welcher Summand strebt gegen 0?',
 wurzel:'Klammern Sie unter der Wurzel in Zähler und Nenner die höchste Potenz aus.',
 kubik:'Klammern Sie in der Klammer die höchste Potenz aus. Was ist die dritte Wurzel des Resultats?',
 potexp:'Eine Exponentialfunktion wächst schneller als jede Potenz. Für x → −∞ strebt sie gegen 0.'},it:{poly:'In un polinomio decide la potenza più alta. Per x → −∞ faccia attenzione al segno.',
 gleich:'Raccolga la potenza più alta di x al numeratore e al denominatore e semplifichi.',
 kleiner:'Raccolga la potenza più alta al numeratore e al denominatore. Quale potenza resta al denominatore?',
 groesser:'Raccolga e semplifichi. Resta una potenza di x al numeratore: attenzione al segno.',
 exp:'Per a > 1: aˣ → +∞ per x → +∞ e aˣ → 0 per x → −∞. Per 0 < a < 1 è il contrario.',
 expquot:'Per x → +∞: raccolga l\'esponenziale al numeratore e al denominatore. Per x → −∞: l\'esponenziale tende a 0.',
 exppot:'Per x → +∞ un\'esponenziale cresce più in fretta di qualsiasi potenza. Per x → −∞ tende a 0.',
 summe:'Consideri ogni addendo separatamente: quale addendo tende a 0?',
 wurzel:'Sotto la radice raccolga la potenza più alta al numeratore e al denominatore.',
 kubik:'Dentro la parentesi raccolga la potenza più alta. Qual è la radice cubica del risultato?',
 potexp:'Un\'esponenziale cresce più in fretta di qualsiasi potenza. Per x → −∞ tende a 0.'},en:{poly:'For a polynomial, the highest power decides. For x → −∞, watch the sign.',
 gleich:'Factor out the highest power of x in numerator and denominator, then cancel.',
 kleiner:'Factor out the highest power in numerator and denominator. Which power remains in the denominator?',
 groesser:'Factor out and cancel. A power of x remains in the numerator: watch the sign.',
 exp:'For a > 1: aˣ → +∞ as x → +∞ and aˣ → 0 as x → −∞. For 0 < a < 1 it is the other way round.',
 expquot:'For x → +∞: factor out the exponential in numerator and denominator. For x → −∞: the exponential tends to 0.',
 exppot:'As x → +∞ an exponential grows faster than any power. As x → −∞ it tends to 0.',
 summe:'Look at each term separately: which term tends to 0?',
 wurzel:'Under the root, factor out the highest power in numerator and denominator.',
 kubik:'Inside the brackets, factor out the highest power. What is the cube root of the result?',
 potexp:'An exponential grows faster than any power. As x → −∞ it tends to 0.'}},
 instr:{"de": "Bestimmen Sie den Grenzwert und tippen Sie das Resultat ein (z. B. {ex}).", "it": "Determini il limite e inserisca il risultato (p. es. {ex}).", "en": "Find the limit and type in the result (e.g. {ex})."},
 ex:'<code>-3/4</code>, <code>2.5</code>, <code>+∞</code>',
 invalid:{"de": "Bitte eine Zahl, einen Bruch oder ±∞ eingeben.", "it": "Inserisca un numero, una frazione oppure ±∞.", "en": "Please enter a number, a fraction or ±∞."},
 keys:['7','8','9','/','4','5','6','−','1','2','3','.','0','+∞','−∞','⌫']});
})();
