/* ============ Thema: Grenzwerte im Unendlichen ============
   Vorlage für weitere Themen: registerTheme({...}) mit
   id, name, types, groups, order, labels, make(type,r,s) -> {tex, ans}, hints, instr, ex, keys, invalid
   (optional parse, same; sonst Zahl, Bruch oder ±∞). */
(()=>{
const TYPES=['poly','gleich','kleiner','groesser','exp','expquot','exppot','summe','wurzel','kubik','potexp','trig'];
const GROUPS={rat:['gleich','kleiner','groesser'],wurz:['wurzel','kubik'],pexp:['exppot','potexp']};/* Gruppen: Untertyp pro Kachel zufällig */
function lowTerms(r,deg,n){/* n zufällige tiefere Terme */const out=[];const es=shuffle([...Array(deg).keys()],r).slice(0,n).sort((a,b)=>b-a);for(const e of es)out.push([nz(r,-9,9),e]);return out}
const TLAB={
 poly:['Polynom','Polinomio','Polynomial','2x^{3}-5x+1'],
 rat:['Gebrochenrationale Funktion','Funzione razionale fratta','Rational function','\\dfrac{x^{3}-2}{x+1}'],
 wurz:['Wurzel oder rationaler Exponent','Radice o esponente razionale','Root or rational exponent','\\left(\\dfrac{8x^{3}+1}{27x^{3}-x}\\right)^{\\frac{2}{3}}'],
 gleich:['Bruch: Zählergrad = Nennergrad','Frazione: grado num. = grado den.','Fraction: equal degrees','\\dfrac{3x^{2}+1}{2x^{2}-x}'],
 kleiner:['Bruch: Zählergrad < Nennergrad','Frazione: grado num. < grado den.','Fraction: lower degree on top','\\dfrac{4x+1}{x^{2}+3}'],
 groesser:['Bruch: Zählergrad > Nennergrad','Frazione: grado num. > grado den.','Fraction: higher degree on top','\\dfrac{x^{3}-2}{x+1}'],
 exp:['Exponentialfunktion','Funzione esponenziale','Exponential function','3\\cdot 2^{x}-5'],
 expquot:['Quotient von Exponentialtermen','Quoziente di termini esponenziali','Quotient of exponential terms','\\dfrac{2\\cdot 3^{x}+1}{3^{x}-4}'],
 exppot:['Potenz und Exponentialfunktion','Potenza ed esponenziale','Power and exponential','x^{3}-2^{x}'],
 potexp:['Potenz durch Exponentialfunktion','Potenza diviso esponenziale','Power over exponential','\\dfrac{x^{2}}{2^{x}}'],
 summe:['Summe mit Bruchterm','Somma con frazione','Sum with a fraction','\\dfrac{5}{(x-2)^{3}}+3'],
 pexp:['Potenz und e-Funktion','Potenza e funzione esponenziale','Power and exponential','\\dfrac{3x^{4}+e^{x}}{5e^{x}-x^{7}}'],
 trig:['Bruch mit sin(x) oder cos(x)','Frazione con sin(x) o cos(x)','Fraction with sin(x) or cos(x)','\\dfrac{2x^{2}+\\sin(x)}{x^{2}+1}'],
 wurzel:['Wurzel','Radice','Square root','\\sqrt{\\dfrac{9x^{2}+1}{x^{2}+4}}'],
 kubik:['Potenz mit rationalem Exponenten','Potenza con esponente razionale','Power with rational exponent','\\left(\\dfrac{8x^{3}+1}{x^{3}+2x}\\right)^{\\frac{2}{3}}']};
const TORD=['poly','rat','summe','wurz','exp','expquot','pexp','trig'];


/* ---- Potenz und e-Funktion: Terme c·x^n·e^{kx} ---- */
const eT=k=>'e^{'+(k===1?'':k===-1?'-':String(k))+'x}';
function termT(c,n,k,first){/* ein Term als TeX mit Vorzeichen */const a=Math.abs(c);let body=(n?(n===1?'x':'x^{'+n+'}'):'')+(k?eT(k):'');
 let co=a===1&&body?'':String(a);if(co&&n===0&&k)co+='';const t=co+(co&&k&&!n?'':'')+body;return(c<0?'-':(first?'':'+'))+(t||'1')}
function sumT(terms){return terms.map((t,i)=>termT(t[0],t[1],t[2],i===0)).join('')}
function lead(terms,dir){/* dominanter Term für x → dir·∞ */let best=null;for(const t of terms){const key=dir>0?[t[2],t[1]]:[-t[2],t[1]];
  if(!best||key[0]>best.key[0]||(key[0]===best.key[0]&&key[1]>best.key[1]))best={t,key}}return best.t}
function limRatio(c,n,k,dir){/* Grenzwert von c·x^n·e^{kx} */const sx=dir<0&&n%2?-1:1;
 if(k!==0){const grow=dir>0?k>0:k<0;return grow?(c*sx>0?Infinity:-Infinity):0}
 if(n>0)return c*sx>0?Infinity:-Infinity;if(n<0)return 0;return c}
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
   case'exppot':{/* Bruch mit Summen aus Potenzen und e^{kx} */
     const K=()=>pick(r,[1,1,1,1,2,0.5]);
     const P=()=>[nz(r,-5,5),ri(r,1,7),0],E=()=>[nz(r,-5,5),r()<0.2?ri(r,1,2):0,K()],C=()=>[nz(r,-9,9),0,0];
     let N,D,ok=false,tries=0;
     while(!ok&&tries++<50){const v=ri(r,0,5);
      N=[[P(),E()],[E(),P()],[P(),E()],[E(),C()],[P()],[E()]][v];
      D=[[E(),P()],[P(),C()],[E()],[P(),E()],[E(),P()],[P(),E()]][ri(r,0,5)];
      const hasE=[...N,...D].some(t=>t[2]),hasP=[...N,...D].some(t=>!t[2]&&t[1]);
      const ln=lead(N,s),ld=lead(D,s);ok=hasE&&hasP&&!(N.length===1&&D.length===1)&&!(ln[1]===ld[1]&&ln[2]===ld[2]&&ln[0]===ld[0])}
     f='\\dfrac{'+sumT(N)+'}{'+sumT(D)+'}';const ln=lead(N,s),ld=lead(D,s);ans=limRatio(ln[0]/ld[0],ln[1]-ld[1],ln[2]-ld[2],s);break}
   case'summe':{const c=nz(r,-9,9),v=ri(r,0,2);let fr;
     if(v===0){const a=nz(r,-9,9),p=nz(r,-6,6),j=ri(r,1,4);const den='x'+(p>0?'+':'')+p;fr='\\dfrac{'+a+'}{'+(j>1?'('+den+')^{'+j+'}':den)+'}'}
     else if(v===1){const n=ri(r,2,5),a=nz(r,-9,9);fr='\\dfrac{'+a+'}{'+polyT([[1,n],[ri(r,1,9),0]])+'}'}
     else{const n=ri(r,2,5),m=ri(r,1,n-1),a=nz(r,-9,9),d=ri(r,1,5);fr='\\dfrac{'+polyT([[a,m],...lowTerms(r,m,1)])+'}{'+polyT([[d,n],...lowTerms(r,n,1)])+'}'}
     f=r()<0.5?fr+(c>0?'+':'')+c:c+'+'+fr;ans=c;break}
   case'wurzel':case'kubik':{/* (A x^n + ...)/(B x^n + ...) mit A/B = (k/l)^q, Exponent p/q */
     const E=type==='wurzel'?pick(r,[[1,2],[1,2],[1,3],[1,4]]):pick(r,[[1,3],[2,3],[3,2],[1,4],[3,4],[2,5],[1,5]]);const p=E[0],q=E[1];
     const R=(q>=4?[[2,1],[3,1],[1,2],[2,3],[3,2]]:q===3?[[2,1],[3,1],[1,2],[2,3],[3,2],[4,1]]:[[2,1],[3,1],[4,1],[5,1],[2,3],[3,2],[3,4],[4,3],[2,5],[5,2]]).filter(([k,l])=>Math.pow(k,q)<=125&&Math.pow(l,q)<=125);
     const [k,l]=pick(r,R),n=ri(r,1,4);
     const num=polyT([[Math.pow(k,q),n],...lowTerms(r,n,ri(r,1,2))]),den=polyT([[Math.pow(l,q),n],...lowTerms(r,n,1)]);const inner='\\dfrac{'+num+'}{'+den+'}';
     f=p===1&&q===2?'\\sqrt{'+inner+'}':p===1&&r()<0.5?'\\sqrt['+q+']{'+inner+'}':'\\left('+inner+'\\right)^{\\frac{'+p+'}{'+q+'}}';
     ans=Math.pow(k/l,p);break}
   case'trig':{const T=pick(r,['\\sin(x)','\\cos(x)']),v=ri(r,0,2);const co=(b,t)=>(b===1?'':b===-1?'-':String(b))+t;
     if(v===0){const a=nz(r,-9,9),n=ri(r,1,3),c=ri(r,-9,9);f='\\dfrac{'+co(a,T)+'}{'+polyT([[1,n],[ri(r,1,9),0]])+'}'+(c?(c>0?'+':'')+c:'');ans=c}
     else{const n=ri(r,1,3),a=nz(r,-9,9),d=ri(r,1,5),b=nz(r,-5,5);const tt=(b>0?'+':'')+co(b,T);
      const num=polyT([[a,n],...lowTerms(r,n,ri(r,0,1))]),den=polyT([[d,n],...lowTerms(r,n,ri(r,0,1))]);
      f=v===1?'\\dfrac{'+num+tt+'}{'+den+'}':'\\dfrac{'+num+'}{'+den+tt+'}';ans=a/d}
     break}
   case'potexp':{/* Produkt oder Quotient aus Potenz und e^{kx} */
     const v=ri(r,0,3),n=ri(r,1,6);
     if(v===0){const k=pick(r,[1,1,2,3,0.5]),a=nz(r,-4,4);f='\\dfrac{'+polyT([[a,n]])+'}{'+eT(k)+'}';ans=limRatio(a,n,-k,s)}
     else if(v===1){const k=pick(r,[1,2]),a=nz(r,-4,4),m=ri(r,1,4);f='\\dfrac{'+(a===1?'':a===-1?'-':a)+eT(-k)+'}{'+polyT([[1,m]])+'}';ans=limRatio(a,-m,-k,s)}
     else{const k=pick(r,[1,1,0.5,2,-1]),m=ri(r,1,3),a=nz(r,-3,3),b=nz(r,-9,9);
      const poly=polyT([[a,m],[b,0]]);f=(v===2?'\\left('+poly+'\\right)\\cdot '+eT(k):polyT([[a,m]])+'\\cdot '+eT(k));ans=limRatio(a,m,k,s)}
     break}
  }
  return{tex:'\\lim\\limits_{x\\to '+(s>0?INF:NINF)+'}\\;'+f,ans}}
registerTheme({pos:1,id:'liminf',
 name:{de:'Grenzwerte im Unendlichen',it:'Limiti all’infinito',en:'Limits at infinity'},
 icon:'\\lim\\limits_{x\\to\\pm\\infty}',
 types:TYPES,groups:GROUPS,order:TORD,labels:TLAB,make,
 hints:{de:{poly:'Bei einem Polynom bestimmt die höchste Potenz das Verhalten. Achten Sie für x → −∞ auf das Vorzeichen.',
 gleich:'Klammern Sie in Zähler und Nenner die höchste Potenz von x aus und kürzen Sie.',
 kleiner:'Klammern Sie in Zähler und Nenner die höchste Potenz aus. Welche Potenz bleibt im Nenner?',
 groesser:'Klammern Sie aus und kürzen Sie. Es bleibt eine Potenz von x im Zähler: Achten Sie auf das Vorzeichen.',
 exp:'Für a > 1 gilt: aˣ → +∞ für x → +∞ und aˣ → 0 für x → −∞. Für 0 < a < 1 ist es umgekehrt.',
 expquot:'Für x → +∞: die Exponentialfunktion in Zähler und Nenner ausklammern. Für x → −∞: die Exponentialfunktion strebt gegen 0.',
 exppot:'Für x → +∞ wächst e^x schneller als jede Potenz: Klammern Sie im Zähler und im Nenner den stärksten Term aus. Für x → −∞ strebt e^x gegen 0, dann entscheiden die Potenzen.',
 summe:'Betrachten Sie jeden Summanden einzeln: Welcher Summand strebt gegen 0?',
 wurzel:'Klammern Sie unter der Wurzel in Zähler und Nenner die höchste Potenz aus und kürzen Sie. Ziehen Sie dann die Wurzel.',
 kubik:'Klammern Sie in der Klammer die höchste Potenz aus und kürzen Sie. Wenden Sie dann den Exponenten auf das Resultat an.',
 potexp:'Für x → +∞ wächst e^x schneller als jede Potenz. Für x → −∞ strebt e^x gegen 0, und e^(−x) strebt gegen +∞.',trig:'Es gilt −1 ≤ sin(x) ≤ 1 und −1 ≤ cos(x) ≤ 1. Ein beschränkter Term geteilt durch einen Term, der gegen ±∞ strebt, strebt gegen 0.'},it:{poly:'In un polinomio decide la potenza più alta. Per x → −∞ faccia attenzione al segno.',
 gleich:'Raccolga la potenza più alta di x al numeratore e al denominatore e semplifichi.',
 kleiner:'Raccolga la potenza più alta al numeratore e al denominatore. Quale potenza resta al denominatore?',
 groesser:'Raccolga e semplifichi. Resta una potenza di x al numeratore: attenzione al segno.',
 exp:'Per a > 1: aˣ → +∞ per x → +∞ e aˣ → 0 per x → −∞. Per 0 < a < 1 è il contrario.',
 expquot:'Per x → +∞: raccolga l\'esponenziale al numeratore e al denominatore. Per x → −∞: l\'esponenziale tende a 0.',
 exppot:'Per x → +∞ e^x cresce più in fretta di qualsiasi potenza: raccolga al numeratore e al denominatore il termine più forte. Per x → −∞ e^x tende a 0, allora decidono le potenze.',
 summe:'Consideri ogni addendo separatamente: quale addendo tende a 0?',
 wurzel:'Sotto la radice raccolga la potenza più alta al numeratore e al denominatore e semplifichi. Poi estragga la radice.',
 kubik:'Dentro la parentesi raccolga la potenza più alta e semplifichi. Poi applichi l\'esponente al risultato.',
 potexp:'Per x → +∞ e^x cresce più in fretta di qualsiasi potenza. Per x → −∞ e^x tende a 0 ed e^(−x) tende a +∞.',trig:'Vale −1 ≤ sin(x) ≤ 1 e −1 ≤ cos(x) ≤ 1. Un termine limitato diviso per un termine che tende a ±∞ tende a 0.'},en:{poly:'For a polynomial, the highest power decides. For x → −∞, watch the sign.',
 gleich:'Factor out the highest power of x in numerator and denominator, then cancel.',
 kleiner:'Factor out the highest power in numerator and denominator. Which power remains in the denominator?',
 groesser:'Factor out and cancel. A power of x remains in the numerator: watch the sign.',
 exp:'For a > 1: aˣ → +∞ as x → +∞ and aˣ → 0 as x → −∞. For 0 < a < 1 it is the other way round.',
 expquot:'For x → +∞: factor out the exponential in numerator and denominator. For x → −∞: the exponential tends to 0.',
 exppot:'As x → +∞, e^x grows faster than any power: factor out the strongest term in numerator and denominator. As x → −∞, e^x tends to 0 and the powers decide.',
 summe:'Look at each term separately: which term tends to 0?',
 wurzel:'Under the root, factor out the highest power in numerator and denominator and cancel. Then take the root.',
 kubik:'Inside the brackets, factor out the highest power and cancel. Then apply the exponent to the result.',
 potexp:'As x → +∞, e^x grows faster than any power. As x → −∞, e^x tends to 0 and e^(−x) tends to +∞.',trig:'We have −1 ≤ sin(x) ≤ 1 and −1 ≤ cos(x) ≤ 1. A bounded term divided by a term tending to ±∞ tends to 0.'}},
 instr:{"de": "Bestimmen Sie den Grenzwert und tippen Sie das Resultat ein (z. B. {ex}).", "it": "Determini il limite e inserisca il risultato (p. es. {ex}).", "en": "Find the limit and type in the result (e.g. {ex})."},
 ex:'<code>-3/4</code>, <code>2.5</code>, <code>+∞</code>',
 invalid:{"de": "Bitte eine Zahl, einen Bruch oder ±∞ eingeben.", "it": "Inserisca un numero, una frazione oppure ±∞.", "en": "Please enter a number, a fraction or ±∞."},
 keys:['7','8','9','/','4','5','6','−','1','2','3','.','0','+∞','−∞','⌫']});
})();
