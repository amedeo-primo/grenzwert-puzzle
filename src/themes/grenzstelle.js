/* ============ Thema: Grenzwerte an einer Stelle ============
   Antworten: Zahl, ±∞ oder «n. e.» (existiert nicht, intern 'ne').
   Rechenweg gemäss Unterricht: bei 0/0 zuerst faktorisieren und alle gemeinsamen Faktoren kürzen,
   bei c/0 direkt einsetzen und das Vorzeichen bestimmen (c/0⁺ bzw. c/0⁻). */
(()=>{
const TYPES=['einsetzen','kuerzen','pol','luepol','stueck'];/* 'wurzel' bewusst nicht angeboten */
/* Polynome als Koeffizientenlisten, höchster Grad zuerst */
const pmul=(A,B)=>{const C=Array(A.length+B.length-1).fill(0);A.forEach((a,i)=>B.forEach((b,j)=>C[i+j]+=a*b));return C};
const fromRoots=(k,roots)=>roots.reduce((P,r)=>pmul(P,[1,-r]),[k]);
const pev=(P,x)=>P.reduce((s,c)=>s*x+c,0);
const pT=P=>polyT(P.map((c,i)=>[c,P.length-1-i]));
const xa=a=>'x'+(a>0?'-'+a:a<0?'+'+(-a):'');            /* x−a */
const limT=(a,side)=>'\\lim\\limits_{x\\to '+a+(side>0?'^{+}':side<0?'^{-}':'')+'}\\;';
const sgnInf=v=>v>0?Infinity:-Infinity;
const sideOf=r=>pick(r,[1,-1,0]);
/* Pol: g(x)·1/(x−a)^k mit g(a)=c≠0 */
function poleLim(c,k,side){if(side!==0)return sgnInf(c*(k%2&&side<0?-1:1));return k%2?'ne':sgnInf(c)}
function make(type,r){let f,ans,a=nz(r,-4,4);
 switch(type){
  case'einsetzen':{const v=ri(r,0,2);
   if(v===0){const P=[nz(r,-3,3),ri(r,-6,6),ri(r,-9,9)];f=limT(a,0)+'\\left('+pT(P)+'\\right)';ans=pev(P,a)}
   else{let P,Q,t=0;do{P=[nz(r,-3,3),ri(r,-6,6),ri(r,-9,9)].slice(ri(r,0,1));Q=[1,ri(r,-6,6)].concat(r()<0.5?[ri(r,-6,6)]:[])}while(pev(Q,a)===0&&t++<30);
    if(pev(Q,a)===0)Q=[1,-a+1];const side=v===2?pick(r,[1,-1]):0;f=limT(a,side)+'\\dfrac{'+pT(P)+'}{'+pT(Q)+'}';ans=pev(P,a)/pev(Q,a)}
   break}
  case'kuerzen':{const v=ri(r,0,3);
   if(v===0){const inv=r()<0.3;const N=[1,0,-a*a],D=[1,-a];f=limT(a,0)+(inv?'\\dfrac{'+pT(D)+'}{'+pT(N)+'}':'\\dfrac{'+pT(N)+'}{'+pT(D)+'}');ans=inv?1/(2*a):2*a}
   else if(v===1){let q0,r0;do{r0=ri(r,-5,5);q0=ri(r,-5,5)}while(r0===a||q0===a||r0===q0);const k=pick(r,[1,1,1,2,3]),m=pick(r,[1,1,1,2]);
    const N=fromRoots(k,[a,r0]),D=fromRoots(m,[a,q0]);f=limT(a,0)+'\\dfrac{'+pT(N)+'}{'+pT(D)+'}';ans=k*(a-r0)/(m*(a-q0))}
   else if(v===2){const c=pick(r,[1,1,2,3]);const N=fromRoots(1,[0,0,a]),D=fromRoots(c,[0,a]);f=limT(a,0)+'\\dfrac{'+pT(N)+'}{'+pT(D)+'}';ans=a/c}
   else{let r0;do{r0=ri(r,-5,5)}while(r0===a);const p=ri(r,-4,4),q=ri(r,-6,6);const N=pmul([1,-a],[1,p,q]),D=fromRoots(1,[a,r0]);
    f=limT(a,0)+'\\dfrac{'+pT(N)+'}{'+pT(D)+'}';ans=(a*a+p*a+q)/(a-r0)}
   break}
  case'pol':{const side=sideOf(r),k=pick(r,[1,1,2]),v=ri(r,0,1);
   if(v===0){const c=nz(r,-9,9);f=limT(a,side)+'\\dfrac{'+c+'}{'+(k>1?'('+xa(a)+')^{'+k+'}':xa(a))+'}';ans=poleLim(c,k,side)}
   else{let q0;do{q0=ri(r,-5,5)}while(q0===a);let N;do{N=[nz(r,-3,3),ri(r,-6,6)]}while(pev(N,a)===0);
    const D=fromRoots(1,Array(k).fill(a).concat([q0]));f=limT(a,side)+'\\dfrac{'+pT(N)+'}{'+pT(D)+'}';ans=poleLim(pev(N,a)/(a-q0),k,side)}
   break}
  case'luepol':{const side=sideOf(r),k=pick(r,[1,1,2]);let u;do{u=ri(r,-5,5)}while(u===a);const c=nz(r,-3,3);
   const N=fromRoots(c,[a,u]),D=fromRoots(1,Array(k+1).fill(a));f=limT(a,side)+'\\dfrac{'+pT(N)+'}{'+pT(D)+'}';ans=poleLim(c*(a-u),k,side);break}
  case'wurzel':{const c=ri(r,1,4),v=ri(r,0,2);
   if(v===0){const b=c*c-a;f=limT(a,0)+'\\dfrac{\\sqrt{'+pT([1,b])+'}-'+c+'}{'+xa(a)+'}';ans=1/(2*c)}
   else if(v===1){const b=c*c-a;f=limT(a,0)+'\\dfrac{'+xa(a)+'}{\\sqrt{'+pT([1,b])+'}-'+c+'}';ans=2*c}
   else{const c2=ri(r,1,4);a=c2*c2;f=limT(a,0)+'\\dfrac{\\sqrt{x}-'+c2+'}{'+xa(a)+'}';ans=1/(2*c2)}
   break}
  case'stueck':{const side=sideOf(r);const P=[ri(r,-2,2),ri(r,-5,5),ri(r,-6,6)];if(!P[0]&&!P[1])P[1]=1;
   const m=nz(r,-4,4),cont=r()<0.5;const L=pev(P,a);let Q=[m,ri(r,-6,6)];if(cont)Q[1]=L-m*a;else if(pev(Q,a)===L)Q[1]+=nz(r,-3,3);
   const R=pev(Q,a);f='f(x)=\\begin{cases}'+pT(P)+', & x<'+a+'\\\\ '+pT(Q)+', & x\\geq '+a+'\\end{cases}\\qquad '+limT(a,side)+'f(x)';
   ans=side<0?L:side>0?R:(L===R?L:'ne');break}
 }
 return{tex:f,ans}}
const parse=str=>{const s=String(str).trim().toLowerCase().replace(/\s/g,'');if(/^(n\.?e\.?|existiertnicht|nonesiste|doesnotexist|dne)$/.test(s))return'ne';return parseAns(str)};
const sameNE=(v,a)=>a==='ne'?v==='ne':(v!=='ne'&&same(v,a));
const ansTexNE=v=>v==='ne'?'\\text{n.\\,e.}':ansTex(v);
const TLAB={
 einsetzen:['Direkt einsetzen','Sostituzione diretta','Direct substitution','\\lim\\limits_{x\\to 2}\\dfrac{x^{2}+1}{x+3}'],
 kuerzen:['0/0: faktorisieren und kürzen','0/0: scomporre e semplificare','0/0: factor and cancel','\\lim\\limits_{x\\to 3}\\dfrac{x^{2}-9}{x-3}'],
 pol:['Polstelle (einseitig und beidseitig)','Polo (unilaterale e bilaterale)','Pole (one-sided and two-sided)','\\lim\\limits_{x\\to 2^{+}}\\dfrac{3}{x-2}'],
 luepol:['0/0, nach dem Kürzen eine Polstelle','0/0, dopo la semplificazione un polo','0/0, a pole after cancelling','\\lim\\limits_{x\\to 1^{-}}\\dfrac{x-1}{x^{2}-2x+1}'],
 wurzel:['0/0 mit Wurzel (erweitern)','0/0 con radice (moltiplicare per il coniugato)','0/0 with a root (conjugate)','\\lim\\limits_{x\\to 4}\\dfrac{\\sqrt{x+5}-3}{x-4}'],
 stueck:['Abschnittsweise definierte Funktion','Funzione definita a tratti','Piecewise function','f(x)=\\begin{cases}x^{2}, & x<1\\\\ 2x, & x\\geq 1\\end{cases}']};
registerTheme({pos:2,id:'limstelle',
 name:{de:'Grenzwerte an einer Stelle',it:'Limiti in un punto',en:'Limits at a point'},
 icon:'\\lim\\limits_{x\\to a}',
 types:TYPES,groups:{},order:TYPES,labels:TLAB,make,parse,same:sameNE,ansTex:ansTexNE,
 hints:{
  de:{einsetzen:'Die Funktion ist an dieser Stelle definiert: Setzen Sie den Wert direkt ein.',
   kuerzen:'Einsetzen ergibt 0/0. Faktorisieren Sie Zähler und Nenner, kürzen Sie alle gemeinsamen Faktoren und setzen Sie erst dann ein.',
   pol:'Einsetzen ergibt c/0: Polstelle. Bestimmen Sie das Vorzeichen (c/0⁺ oder c/0⁻). Beidseitig existiert der Grenzwert nur, wenn links und rechts dasselbe herauskommt.',
   luepol:'Einsetzen ergibt 0/0. Kürzen Sie zuerst alle gemeinsamen Faktoren. Danach ergibt Einsetzen c/0: Bestimmen Sie das Vorzeichen.',
   wurzel:'Einsetzen ergibt 0/0. Erweitern Sie mit dem Term mit «+» vor der Zahl (z. B. √(x+5) + 3) und verwenden Sie die 3. binomische Formel. Dann kürzen und einsetzen.',
   stueck:'Für x → a⁻ gilt der obere Term (x < a), für x → a⁺ der untere. Beidseitig existiert der Grenzwert nur, wenn beide einseitigen Grenzwerte gleich sind.'},
  it:{einsetzen:'La funzione è definita in quel punto: sostituisca direttamente il valore.',
   kuerzen:'Sostituendo si ottiene 0/0. Scomponga numeratore e denominatore, semplifichi tutti i fattori comuni e solo dopo sostituisca.',
   pol:'Sostituendo si ottiene c/0: polo. Determini il segno (c/0⁺ o c/0⁻). Il limite bilaterale esiste solo se a sinistra e a destra si ottiene lo stesso.',
   luepol:'Sostituendo si ottiene 0/0. Semplifichi prima tutti i fattori comuni. Poi sostituendo si ottiene c/0: determini il segno.',
   wurzel:'Sostituendo si ottiene 0/0. Moltiplichi per il termine con «+» (p. es. √(x+5) + 3) e usi la differenza di quadrati. Poi semplifichi e sostituisca.',
   stueck:'Per x → a⁻ vale il termine in alto (x < a), per x → a⁺ quello in basso. Il limite bilaterale esiste solo se i due limiti unilaterali sono uguali.'},
  en:{einsetzen:'The function is defined at this point: substitute the value directly.',
   kuerzen:'Substituting gives 0/0. Factor numerator and denominator, cancel all common factors, and only then substitute.',
   pol:'Substituting gives c/0: a pole. Determine the sign (c/0⁺ or c/0⁻). The two-sided limit exists only if both sides give the same.',
   luepol:'Substituting gives 0/0. First cancel all common factors. Then substituting gives c/0: determine the sign.',
   wurzel:'Substituting gives 0/0. Multiply by the conjugate (e.g. √(x+5) + 3) and use the difference of squares. Then cancel and substitute.',
   stueck:'For x → a⁻ the upper expression applies (x < a), for x → a⁺ the lower one. The two-sided limit exists only if both one-sided limits are equal.'}},
 instr:{de:'Bestimmen Sie den Grenzwert und tippen Sie das Resultat ein (z. B. {ex}). Existiert er nicht, tippen Sie «n. e.».',
  it:'Determini il limite e inserisca il risultato (p. es. {ex}). Se non esiste, tocchi «n. e.».',
  en:'Find the limit and type the result (e.g. {ex}). If it does not exist, tap «n. e.».'},
 ex:'<code>-3/4</code>, <code>2</code>, <code>+∞</code>',
 invalid:{de:'Bitte eine Zahl, einen Bruch, +∞, −∞ oder «n. e.» eingeben.',it:'Inserisca un numero, una frazione, +∞, −∞ oppure «n. e.».',en:'Please enter a number, a fraction, +∞, −∞ or «n. e.».'},
 keys:['7','8','9','/','4','5','6','−','1','2','3','.','0','+∞','−∞','⌫','n. e.']});
})();
