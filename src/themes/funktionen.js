/* ============ Thema: Funktionen (Gemälde-Modus, Gruppenarbeit) ============
   6 Posten mit 2 oder 3 Aufgaben (Reihenfolge: PLAN). Jede richtige Antwort färbt einen Pinselstrich des Gemäldes.
   Voraussetzung: nur Pfeildiagramm, Funktionsnotation f(x) und Graph (kein Linientest, keine 𝔻/𝕎, keine Nullstellen). */
(()=>{
/* Posten und ihre Aufgaben in der gestellten Reihenfolge; p1b (Zahl x antippen) und b2 (Aussagen markieren) bewusst nicht angeboten */
const PLAN=[['p1a','p1c'],['p2c','b1','b3'],['p2a','p2b'],['p3a','p3b','p3c'],['p4a','p4b','p4c'],['m1','m2','m3']];
const TYPES=PLAN.flat();
const li=()=>({de:0,it:1,en:2}[LANG]||0);
const m=n=>String(n).replace('-','−');
const TX={
 p3ok:['Richtig! So sieht der ganze Graph von f aus. Ihre drei Punkte liegen darauf.','Giusto! Ecco tutto il grafico di f. I vostri tre punti ci stanno sopra.','Correct! This is the whole graph of f. Your three points lie on it.'],
 b3:['Lesen Sie aus dem Pfeildiagramm ab und füllen Sie die Lücken: Tippen Sie auf die passenden Zahlen.','Legga dal diagramma a frecce e completi gli spazi: tocchi i numeri giusti.','Read from the arrow diagram and fill the gaps: tap the right numbers.'],
 b1:['Ergänzen Sie den Text zu {q}: Tippen Sie die passenden Wörter der Reihe nach an. Tippen auf ein eingesetztes Wort löscht es.','Completi il testo su {q}: tocchi le parole giuste in ordine. Toccando una parola inserita la si cancella.','Complete the text about {q}: tap the right words in order. Tap a word in the text to delete it.'],
 b2:['Welche Aussagen folgen sicher aus {q}? Markieren Sie alle richtigen.','Quali affermazioni seguono con certezza da {q}? Segni tutte quelle corrette.','Which statements definitely follow from {q}? Mark all the correct ones.'],
 p1a:['Welche Pfeildiagramme stellen eine Funktion dar? Tippen Sie alle an.','Quali diagrammi a frecce rappresentano una funzione? Li tocchi tutti.','Which arrow diagrams show a function? Tap all of them.'],
 p1b:['Das ist keine Funktion. Tippen Sie auf die Zahl x, die das Problem verursacht.','Questa non è una funzione. Tocchi il numero x che crea il problema.','This is not a function. Tap the number x that causes the problem.'],
 p1c:['Das ist keine Funktion. Entfernen Sie einen einzigen Pfeil, sodass eine Funktion entsteht. Tippen Sie auf den Pfeil.','Questa non è una funzione. Tolga una sola freccia in modo da ottenere una funzione. Tocchi la freccia.','This is not a function. Remove a single arrow so that you get a function. Tap the arrow.'],
 p2a:['Berechnen Sie {q}.','Calcoli {q}.','Work out {q}.'],
 p2b:['Für welches x gilt {q}?','Per quale x vale {q}?','For which x is {q}?'],
 p2c:['Zeichnen Sie den Pfeil, der zu {q} gehört: Tippen Sie zuerst links, dann rechts.','Disegni la freccia che corrisponde a {q}: tocchi prima a sinistra, poi a destra.','Draw the arrow that belongs to {q}: tap on the left first, then on the right.'],
 p3a:['Zeichnen Sie die Punkte des Graphen für {q}. Nochmals tippen löscht einen Punkt.','Disegni i punti del grafico per {q}. Toccando di nuovo il punto si cancella.','Plot the points of the graph for {q}. Tap again to delete a point.'],
 p3b:['Welche Punkte liegen auf dem Graphen von f? Tippen Sie alle an.','Quali punti appartengono al grafico di f? Li tocchi tutti.','Which points lie on the graph of f? Tap all of them.'],
 p3c:['Welches Pfeildiagramm passt zum Graphen?','Quale diagramma a frecce corrisponde al grafico?','Which arrow diagram matches the graph?'],
 p4a:['Lesen Sie {q} aus dem Graphen ab.','Legga {q} dal grafico.','Read {q} from the graph.'],
 p4b:['Für welche x gilt {q}? Tippen Sie alle an.','Per quali x vale {q}? Li tocchi tutti.','For which x is {q}? Tap all of them.'],
 p4c:['Ordnen Sie die Werte mithilfe des Graphen: Tippen Sie zuerst auf den kleinsten.','Ordini i valori con l’aiuto del grafico: tocchi prima il più piccolo.','Use the graph to order the values: tap the smallest one first.'],
 m1:['Maschine f versteckt eine Regel. Geben Sie mindestens drei Zahlen ein und finden Sie die Regel.','La macchina f nasconde una regola. Inserite almeno tre numeri e trovate la regola.','Machine f hides a rule. Enter at least three numbers and find the rule.'],
 m2:['Maschine g rechnet anders als Maschine f. Geben Sie mindestens drei Zahlen ein und finden Sie die Regel.','La macchina g calcola in modo diverso dalla macchina f. Inserite almeno tre numeri e trovate la regola.','Machine g works differently from machine f. Enter at least three numbers and find the rule.'],
 m3:['Welcher Graph gehört zu welcher Funktion? Ordnen Sie f und g zu. Zwei Graphen bleiben übrig.','Quale grafico appartiene a quale funzione? Abbinate f e g. Due grafici restano liberi.','Which graph belongs to which function? Match f and g. Two graphs are left over.'],
 f1:['Auf welche Zahl zeigen die meisten Pfeile?','A quale numero arrivano più frecce?','Which number do most arrows point to?'],
 f2:['Berechnen Sie {q}.','Calcolate {q}.','Work out {q}.'],
 f3:['Welches ist das grösste x mit {q}?','Qual è il più grande x con {q}?','What is the largest x with {q}?'],
 and:['und','e','and'],norule:['Diese Regel kann ich nicht lesen. Beispiel: 3x + 2','Non riesco a leggere questa regola. Esempio: 3x + 2','I cannot read this rule. Example: 3x + 2'],
 nofit:['Die Regel passt nicht zu {q}.','La regola non va bene per {q}.','The rule does not fit {q}.'],
 fitall:['Die Regel passt zu Ihren Zahlen, aber nicht zu allen. Testen Sie weitere Zahlen.','La regola va bene per i vostri numeri, ma non per tutti. Provate altri numeri.','The rule fits your numbers, but not all numbers. Try more.'],
 more:['Geben Sie zuerst mindestens drei verschiedene Zahlen ein.','Inserite prima almeno tre numeri diversi.','First enter at least three different numbers.']};
const t=(k,q)=>TX[k][li()].replace(/(^|\s)([xfg])(?=[\s,.?])/g,'$1<i>$2</i>').split('{q}').join(q==null?'':q);
/* Lückentext: _ = Lücke; Wörter 0/1 gehören zum Input, 2/3 zum Output, 4 zu f(x), 5 ist falsch */
const GAP={words:[['Input','Stelle','Output','Funktionswert','von','mal'],['input','punto x','output','valore della funzione','di','per'],['input','x-value','output','function value','of','times']],
 inn:['Die Zahl {p} ist der _ oder die _.','Il numero {p} è l’_ oppure il _.','The number {p} is the _ or the _.'],
 out:['Die Zahl {q} ist der _ oder der _.','Il numero {q} è l’_ oppure il _.','The number {q} is the _ or the _.'],
 read:['{f} liest man «<i>f</i> _ <i>x</i>».','{f} si legge «<i>f</i> _ <i>x</i>».','{f} is read “<i>f</i> _ <i>x</i>”.']};
/* Aussagen zu f(p)=q: zuerst die richtigen, dann die falschen bzw. nicht zwingenden */
const SAY={yes:[['An der Stelle {p} hat <i>f</i> den Funktionswert {q}.','Nel punto {p} la funzione <i>f</i> ha il valore {q}.','At {p} the function <i>f</i> has the value {q}.'],
  ['Der Input {p} liefert den Output {q}.','L’input {p} dà l’output {q}.','The input {p} gives the output {q}.'],
  ['Im Pfeildiagramm führt ein Pfeil von {p} zu {q}.','Nel diagramma a frecce una freccia va da {p} a {q}.','In the arrow diagram an arrow goes from {p} to {q}.'],
  ['Der Punkt {P} liegt auf dem Graphen von <i>f</i>.','Il punto {P} appartiene al grafico di <i>f</i>.','The point {P} lies on the graph of <i>f</i>.']],
 no:[['An der Stelle {q} hat <i>f</i> den Funktionswert {p}.','Nel punto {q} la funzione <i>f</i> ha il valore {p}.','At {q} the function <i>f</i> has the value {p}.'],
  ['{F} bedeutet: <i>f</i> mal {p}.','{F} significa: <i>f</i> per {p}.','{F} means: <i>f</i> times {p}.'],
  ['{q} ist der Input.','{q} è l’input.','{q} is the input.'],
  ['Der Punkt {Q} liegt auf dem Graphen von <i>f</i>.','Il punto {Q} appartiene al grafico di <i>f</i>.','The point {Q} lies on the graph of <i>f</i>.'],
  ['Keine andere Stelle hat den Funktionswert {q}.','Nessun altro punto ha il valore {q}.','No other x-value has the function value {q}.']]};
const HINT={
 b3:['In der Klammer steht die Zahl links, das Resultat steht rechts. Bei f(f(x)) zuerst innen: Suchen Sie das erste Resultat wieder links und folgen Sie dem nächsten Pfeil.','Tra parentesi c’è il numero a sinistra, il risultato è a destra. Per f(f(x)) si comincia dall’interno: cerchi il primo risultato di nuovo a sinistra e segua la freccia successiva.','The number in the brackets is on the left, the result is on the right. For f(f(x)) start inside: find the first result on the left again and follow the next arrow.'],
 b1:['In der Klammer steht, was man in die Maschine eingibt. Nach dem Gleichheitszeichen steht, was herauskommt.','Tra parentesi c’è ciò che si inserisce nella macchina. Dopo l’uguale c’è ciò che esce.','The brackets show what goes into the machine. After the equals sign is what comes out.'],
 b2:['Die Zahl in der Klammer ist der Input. Mehrere Stellen können denselben Funktionswert haben.','Il numero tra parentesi è l’input. Più punti possono avere lo stesso valore.','The number in the brackets is the input. Several x-values can have the same function value.'],
 p1a:['Bei einer Funktion geht von jeder Zahl links genau ein Pfeil aus. Rechts dürfen mehrere Pfeile ankommen.','In una funzione da ogni numero a sinistra parte esattamente una freccia. A destra possono arrivarne più di una.','In a function exactly one arrow leaves each number on the left. Several arrows may arrive at a number on the right.'],
 p2a:['Setzen Sie die Zahl mit Klammern ein. Das Quadrat einer negativen Zahl ist positiv.','Sostituisca il numero tra parentesi. Il quadrato di un numero negativo è positivo.','Substitute the number in brackets. The square of a negative number is positive.'],
 p2b:['Hier ist das Resultat gegeben und x gesucht: Lösen Sie die Gleichung.','Qui il risultato è dato e si cerca x: risolva l’equazione.','Here the result is given and x is wanted: solve the equation.'],
 p2c:['In der Klammer steht x. Dort beginnt der Pfeil.','Tra parentesi c’è x. La freccia parte da lì.','The number in the brackets is x. The arrow starts there.'],
 p3a:['Berechnen Sie zu jedem x den Wert f(x). Der Punkt hat die Koordinaten (x; f(x)).','Calcoli f(x) per ogni x. Il punto ha coordinate (x; f(x)).','Work out f(x) for each x. The point has coordinates (x; f(x)).'],
 p3b:['Setzen Sie die erste Koordinate für x ein. Kommt die zweite Koordinate heraus?','Sostituisca la prima coordinata a x. Si ottiene la seconda?','Substitute the first coordinate for x. Do you get the second one?'],
 p3c:['Lesen Sie zu jedem x links die Höhe des Graphen ab.','Per ogni x a sinistra legga l’altezza del grafico.','For each x on the left, read off the height of the graph.'],
 p4a:['Gehen Sie auf der x-Achse zu dieser Zahl, dann senkrecht zum Graphen und lesen Sie y ab.','Vada a questo numero sull’asse x, poi in verticale fino al grafico e legga y.','Go to this number on the x-axis, then vertically to the graph, and read off y.'],
 p4b:['Gesucht sind alle Punkte des Graphen auf dieser Höhe. Lesen Sie ihre x-Werte ab.','Si cercano tutti i punti del grafico a questa altezza. Legga i loro valori x.','You want all points of the graph at this height. Read off their x-values.'],
 p4c:['Vergleichen Sie die Höhe des Graphen an den drei Stellen.','Confronti l’altezza del grafico nei tre punti.','Compare the height of the graph at the three places.'],
 m1:['Testen Sie 0, 1 und 2. Um wie viel ändert sich das Resultat bei jedem Schritt? Was kommt bei 0 heraus?','Provate 0, 1 e 2. Di quanto cambia il risultato a ogni passo? Che cosa esce con 0?','Try 0, 1 and 2. How much does the result change at each step? What comes out for 0?'],
 m2:['Testen Sie 2 und −2: Was fällt auf? Das Resultat ändert sich nicht gleichmässig. Denken Sie an x².','Provate 2 e −2: che cosa notate? Il risultato non cambia in modo regolare. Pensate a x².','Try 2 and −2: what do you notice? The result does not change evenly. Think of x².'],
 m3:['Berechnen Sie für jede Funktion zwei Werte, zum Beispiel an den Stellen 0 und 1. Suchen Sie diese Punkte in den Graphen.','Calcolate due valori per ogni funzione, per esempio per x = 0 e x = 1. Cercate questi punti nei grafici.','Work out two values for each function, for example at 0 and 1. Look for these points in the graphs.']};
HINT.p1b=HINT.p1c=HINT.p1a;

/* ---------- Regeln lesen: + − · / ^, Klammern, 2x, x² ---------- */
function rule(src){let s=String(src).toLowerCase().replace(/\s/g,'').replace(/^(f\(x\)|y)=/,'').replace(/[−–]/g,'-').replace(/[·×]/g,'*').replace(/,/g,'.').replace(/²/g,'^2').replace(/³/g,'^3'),i=0;
 const sum=()=>{let a=prod();while(s[i]==='+'||s[i]==='-'){const o=s[i++],l=a,r=prod();a=o==='+'?x=>l(x)+r(x):x=>l(x)-r(x)}return a};
 const prod=()=>{let a=un();for(;;){const c=s[i],l=a;if(c==='*'||c==='/'){i++;const r=un();a=c==='*'?x=>l(x)*r(x):x=>l(x)/r(x)}else if(c==='('||c==='x'||/[0-9.]/.test(c||'')){const r=pow();a=x=>l(x)*r(x)}else return a}};
 const un=()=>{if(s[i]==='-'){i++;const a=un();return x=>-a(x)}if(s[i]==='+'){i++;return un()}return pow()};
 const pow=()=>{const b=atom();if(s[i]==='^'){i++;const e=un();return x=>Math.pow(b(x),e(x))}return b};
 const atom=()=>{if(s[i]==='('){i++;const a=sum();if(s[i++]!==')')throw 0;return a}if(s[i]==='x'){i++;return x=>x}const q=/^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));if(!q)throw 0;i+=q[0].length;const v=+q[0];return()=>v};
 const f=sum();if(i<s.length)throw 0;return f}

/* ---------- Aufgaben erzeugen ---------- */
const ints=(a,b)=>[...Array(b-a+1)].map((_,i)=>a+i);
const some=(r,A,n)=>shuffle(A,r).slice(0,n);
const asc=A=>A.slice().sort((a,b)=>a-b);
/* Pfeildiagramm mit n Zahlen links; dbl: eine Zahl erhält zwei Pfeile; join: zwei Zahlen zeigen auf dieselbe */
function dia(r,n,dbl,join){const L=asc(some(r,ints(-3,6),n)),R=asc(some(r,ints(-5,9),n));const ys=shuffle(R,r);const E=L.map((x,i)=>[x,ys[i]]);
 let bad=null;const idx=shuffle(ints(0,n-1),r);
 if(join)E[idx[0]][1]=E[idx[1]][1];
 if(dbl){const k=idx[join?2%n:0];bad=L[k];const free=R.filter(y=>y!==E[k][1]&&!E.some(e=>e[1]===y));E.push([bad,free.length?free[0]:R.find(y=>y!==E[k][1])])}
 return{L,R:R.filter(y=>E.some(e=>e[1]===y)),E,bad}}
/* Graph durch Gitterpunkte; die Höhe k wird nur in Gitterpunkten erreicht */
function curve(r,nmin,nmax){for(let n=0;n<4000;n++){const Y=[ri(r,-4,4)];let ok=true;while(Y.length<11){const d=nz(r,-3,3),y=Y[Y.length-1]+d;if(Math.abs(y)>5){ok=false;break}Y.push(y)}if(!ok)continue;
  const turns=Y.filter((y,i)=>i>0&&i<10&&(Y[i+1]-y)*(y-Y[i-1])<0).length;if(turns>3||turns<2)continue;
  for(const k of shuffle([-3,-2,-1,1,2,3],r)){const S=ints(-5,5).filter((x,i)=>Y[i]===k);if(S.length<nmin||S.length>nmax)continue;if(Y.some((y,i)=>i<10&&(y-k)*(Y[i+1]-k)<0))continue;return{Y,k,S}}}
 return{Y:[-3,-1,2,4,2,1,-1,-2,1,2,4],k:2,S:[-3,-1,4]}}
const at=(C,x)=>C.Y[x+5];
const sg=(n,first)=>(n<0?'−':first?'':'+')+Math.abs(n);
/* Maschine f: linear; Maschine g: x²+c (gleicher Typ für alle Gruppen) */
const RL=[[2,-1],[3,1],[-2,3],[2,5],[3,-4],[-1,6],[4,-3],[-3,2],[5,-2],[-2,-1],[2,1],[3,-2],[-2,5],[4,-1],[-3,4],[2,-3]].map(([a,b])=>({f:x=>a*x+b,tex:polyT([[a,1],[b,0]])}));
const RQ=[-6,-5,-4,-3,-2,-1,1,2,3,4].map(c=>({f:x=>x*x+c,tex:polyT([[1,2],[c,0]])}));
function ctx(seed,g,p,v){const r=rng(seed*7919+g*104729+p*15485863+v*32452843+17);r();r();
 if(p===1){const D=[dia(r,3,false,true),dia(r,3,true,false),r()<.5?dia(r,3,false,false):dia(r,3,true,false)];return{D:shuffle(D,r),B:dia(r,4,true,true)}}
 if(p===2){const b=nz(r,-5,5),x0=ri(r,-4,-1),a=ri(r,2,5),c=nz(r,-9,9);let x1=nz(r,-4,7);if(a*x1+c===0)x1=x1===7?6:x1===-1?1:x1+1;return{b,x0,a,c,x1}}
 if(p===3){const quad=r()<.6;let f,tex;if(quad){const c=pick(r,[-4,-3,-2,-1,1,2]);f=x=>x*x+c;tex=polyT([[1,2],[c,0]])}else{const a=pick(r,[2,-2]),b=pick(r,[-1,1,2]);f=x=>a*x+b;tex=polyT([[a,1],[b,0]])}
  const X=asc(some(r,[-2,-1,0,1,2],3));const PX=some(r,[-4,-3,3,4,5,-5],3),nOk=ri(r,1,2);const P=shuffle(PX.map((x,i)=>{const y=f(x);return{x,y:i<nOk?y:y+pick(r,[-2,-1,1,2]),ok:i<nOk}}),r);
  const LX=[-1,0,2];const mk=(d1,d2)=>LX.map(x=>[x,f(x)+(x===-1?d1:x===2?d2:0)]);const e=pick(r,[1,2,-1,-2]),h=pick(r,[1,2,-1,-2]);
  const V=shuffle([[0,0],[e,0],[0,h]].map(([a,b],i)=>{const E=mk(a,b);return{L:LX,R:asc([...new Set(E.map(q=>q[1]))]),E,ok:!i}}),r);return{f,tex,X,P,V}}
 if(p===4){const C=curve(r,2,3);const x0=pick(r,ints(-4,4).filter(x=>x&&at(C,x)!==C.k));const o=[];for(const x of shuffle(ints(-5,5),r))if(o.length<3&&!o.some(y=>at(C,y)===at(C,x)))o.push(x);return{C,x0,o}}
 /* f(a)=b, f(b)=c, f(d)=g (nur d), f(e)=b oder c */
 if(p===7){const[a,b,d,e,g,z]=some(r,ints(-3,9),6),c=r()<.5?d:z,h=pick(r,[b,c]);const L=asc([a,b,d,e]),F={[a]:b,[b]:c,[d]:g,[e]:h},R=asc([...new Set([b,c,g])]);return{D:{L,R,E:L.map(x=>[x,F[x]])},a,d,e,g,sol:[h,d,c],N:asc([...new Set([...L,...R])])}}
 if(p===6){let a=ri(r,-4,9),b;do{b=ri(r,-4,9)}while(b===a);const n=ri(r,1,3),S=shuffle([...some(r,[0,1,2,3],n).map(i=>({k:'yes',i,ok:true})),...some(r,[0,1,2,3,4],4-n).map(i=>({k:'no',i,ok:false}))],r);return{p:a,q:b,q3:[a,b,pick(r,ints(-4,9).filter(x=>x!==a&&x!==b))],flip:r()<.5,W:shuffle([0,1,2,3,4,5],r),S}}
 /* Maschinen hängen nur von Gruppe und Runde ab; die zwei falschen Graphen (Gerade, Parabel) auch vom Versuch v */
 if(p===8){const a=shuffle(RL,rng(seed*31+5))[g%RL.length],b=shuffle(RQ,rng(seed*37+11))[g%RQ.length],n=a.f(0),q=b.f(0);return{M:[a,b],G:shuffle([{f:a.f,k:0},{f:b.f,k:1},{f:r()<.5?x=>2*n-a.f(x):x=>a.f(x)-2*n,k:-1},{f:x=>b.f(x)-2*q,k:-1}],r)}}
 const C=curve(r,2,3),L=asc(some(r,ints(-3,7),5)),R=asc(some(r,ints(-4,9),3)),w=pick(r,[0,1,2]),o=[0,1,2].filter(i=>i!==w),T=shuffle([w,w,w,...o],r);
 return{C,D:{L,R,E:L.map((x,i)=>[x,R[T[i]]])},win:R[w],b:nz(r,-5,5),x0:ri(r,-4,-1)}}
function task(seed,g,type,v){const fin=type[0]==='f',p=fin?9:type[0]==='m'?8:type==='b3'?7:type[0]==='b'||type==='p2c'?6:+type[1];const c=ctx(seed,fin?99:g,p,v);const o={type,c,v,hint:HINT[type]?HINT[type][li()]:'',fixed:type==='m1'||type==='m2'};
 if(type==='p2a')o.ans=c.x0*c.x0+c.b*c.x0;if(type==='p2b')o.ans=c.x1;if(type==='p4a')o.ans=at(c.C,c.x0);
 if(type==='f1')o.ans=c.win;if(type==='f2')o.ans=c.x0*c.x0+c.b*c.x0;if(type==='f3')o.ans=Math.max(...c.C.S);return o}

/* ---------- Figuren ---------- */
let uid=0;
function diaSVG(D,o){o=o||{};const n=Math.max(D.L.length,D.R.length),H=Math.max(150,n*46+28),W=o.w||150,lx=W*.2,rx=W*.8,id='m'+(++uid),py=(i,k)=>H/2+(i-(k-1)/2)*Math.min(46,(H-44)/Math.max(1,k-1||1));
 const pos={};D.L.forEach((x,i)=>pos['l'+x]=py(i,D.L.length));D.R.forEach((y,i)=>pos['r'+y]=py(i,D.R.length));
 return'<svg class="dia" viewBox="0 0 '+W+' '+H+'"><defs><marker id="'+id+'" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#1d2433"/></marker></defs>'
 +[lx,rx].map(x=>'<ellipse cx="'+x+'" cy="'+H/2+'" rx="'+Math.min(30,W*.16)+'" ry="'+(H/2-3)+'" fill="#f4f7fc" stroke="#4a78c2" stroke-width="1.5"/>').join('')
 +D.E.map((e,i)=>{const a='x1="'+(lx+17)+'" y1="'+pos['l'+e[0]]+'" x2="'+(rx-17)+'" y2="'+pos['r'+e[1]]+'"';return'<g data-e="'+i+'"><line '+a+' stroke="#1d2433" stroke-width="2" marker-end="url(#'+id+')"/>'+(o.tapE?'<line '+a+' stroke="transparent" stroke-width="20"/>':'')+'</g>'}).join('')
 +[['l',D.L,lx],['r',D.R,rx]].map(([s,A,x])=>A.map(v=>'<g data-'+s+'="'+v+'"><circle cx="'+x+'" cy="'+pos[s+v]+'" r="19" fill="transparent"/><text x="'+x+'" y="'+(pos[s+v]+7)+'" text-anchor="middle" font-size="21">'+m(v)+'</text></g>').join('')).join('')+'</svg>'}
/* Koordinatensystem: 1 Häuschen = 1 auf beiden Achsen */
function gridSVG(y0,y1,o){const u=30,X=x=>(x+5.6)*u,Y=y=>(y1+.9-y)*u,W=11.4*u,H=(y1-y0+1.5)*u;const mi=o.mini;let h='<svg class="cs'+(mi?' mini':'')+'" viewBox="0 0 '+W+' '+H+'">';
 for(let i=-5;i<=5;i++)h+='<path d="M'+X(i)+' '+Y(y0)+'V'+Y(y1)+'" stroke="#bcc8d8"/>';for(let j=y0;j<=y1;j++)h+='<path d="M'+X(-5)+' '+Y(j)+'H'+X(5)+'" stroke="#bcc8d8"/>';
 h+='<path d="M'+X(-5)+' '+Y(0)+'H'+X(5.4)+'M'+X(0)+' '+Y(y0)+'V'+Y(y1+.5)+'" stroke="#1d2433" stroke-width="2"/><path d="M'+X(5.6)+' '+Y(0)+'l-10 -5v10zM'+X(0)+' '+Y(y1+.75)+'l-5 10h10z" fill="#1d2433"/>';
 const hl='paint-order="stroke" stroke="#fff" stroke-width="5" font-size="'+(mi?27:15)+'"';
 for(let i=-5;i<=5;i++)if(i&&(!mi||i%2===0))h+='<text x="'+X(i)+'" y="'+(Y(0)+(mi?27:17))+'" text-anchor="middle" '+hl+'>'+m(i)+'</text>';for(let j=y0;j<=y1;j++)if(j&&(!mi||j%2===0))h+='<text x="'+(X(0)-6)+'" y="'+(Y(j)+(mi?9:5))+'" text-anchor="end" '+hl+'>'+m(j)+'</text>';
 h+='<text x="'+X(5.3)+'" y="'+(Y(0)-9)+'" font-style="italic" font-size="18">x</text><text x="'+(X(0)+9)+'" y="'+(Y(y1)-4)+'" font-style="italic" font-size="18">y</text>';
 if(o.Y){const d=o.Y.slice(1).map((y,i)=>y-o.Y[i]),s=o.Y.map((_,i)=>i===0?d[0]:i===10?d[9]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));let p='M'+X(-5)+' '+Y(o.Y[0]);for(let i=0;i<10;i++)p+='C'+X(-5+i+1/3)+' '+Y(o.Y[i]+s[i]/3)+' '+X(-5+i+2/3)+' '+Y(o.Y[i+1]-s[i+1]/3)+' '+X(-4+i)+' '+Y(o.Y[i+1]);h+='<path d="'+p+'" fill="none" stroke="#1f3a93" stroke-width="3.5"/>'}
 if(o.f){let p='',on=false;for(let x=-5;x<=5.001;x+=.05){const y=o.f(x);if(y>=y0&&y<=y1){p+=(on?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1);on=true}else on=false}h+='<path d="'+p+'" fill="none" stroke="#1f3a93" stroke-width="3.5"/>'}
 return h+'<g class="pts"></g></svg>'}
const MACH='<svg class="mach" viewBox="0 0 330 150"><g class="mb"><path d="M62 24H140L116 50V62H86V50Z" fill="#8fa3b8"/><rect x="57" y="18" width="88" height="8" rx="4" fill="#b5c3d1"/><rect x="40" y="58" width="190" height="80" rx="12" fill="#4a78c2"/><path d="M196 58H218Q230 58 230 70V126Q230 138 218 138H196Z" fill="#2f5a9e"/><rect x="62" y="69" width="78" height="58" rx="8" fill="#fff"/><text x="100" y="111" font-size="42" font-style="italic" text-anchor="middle" fill="#2f5a9e">f</text><circle cx="168" cy="84" r="9" fill="#fff"/><circle cx="168" cy="112" r="7" fill="#ffd34d"/><rect x="226" y="88" width="36" height="28" fill="#8fa3b8"/><rect x="258" y="83" width="7" height="38" rx="3" fill="#b5c3d1"/></g><text class="mi" x="101" y="14" font-size="22" text-anchor="middle"></text><text class="mo" x="298" y="110" font-size="28" font-weight="700" text-anchor="middle"></text></svg>';

/* ---------- Aufgabe anzeigen. api: ok(Text → Aufgabe bleibt bis «Weiter» stehen), bad(text), store (Werte der Maschine), save() ---------- */
const fx=x=>'f('+x+')';const k=s=>K(s);
function ui(el,T,api){const c=T.c,y=T.type;const q={b1:()=>k(fx(c.p)+'='+c.q),b2:()=>k(fx(c.p)+'='+c.q),p2a:()=>k(fx(c.x0)),p2b:()=>k('f(x)='+(c.a*c.x1+c.c)),p2c:()=>k(fx(c.p)+'='+c.q),p3a:()=>k('x='+c.X[0])+', '+k('x='+c.X[1])+' '+t('and')+' '+k('x='+c.X[2]),p4a:()=>k(fx(c.x0)),p4b:()=>k('f(x)='+c.C.k),f2:()=>k(fx(c.x0)),f3:()=>k('f(x)='+c.C.k)}[y];
 el.innerHTML='<p class="ask">'+t(y,q?q():'')+'</p><div class="wk"></div>';const w=el.querySelector('.wk');const add=h=>{const d=document.createElement('div');d.innerHTML=h;w.appendChild(d);return d};
 const all=(s,f)=>w.querySelectorAll(s).forEach(f);const tex=s=>add('<div class="tex">'+K(s,true)+'</div>');
 const check=f=>{const b=document.createElement('button');b.className='pri chk';b.textContent=L('check');w.appendChild(b);b.onclick=()=>{if(!b.disabled)f(b)};return b};
 const verdict=ok=>ok?api.ok():api.bad();
 const numIn=()=>{const d=add('<input class="ai" inputmode="none" autocomplete="off" aria-label="'+L('res')+'" placeholder="'+L('res')+'"><div class="pad p3">'+['7','8','9','4','5','6','1','2','3','−','0','⌫'].map(x=>'<button data-k="'+x+'">'+x+'</button>').join('')+'</div>');const inp=d.querySelector('input');
  d.querySelectorAll('.pad button').forEach(b=>b.onclick=()=>{const x=b.dataset.k;inp.value=x==='⌫'?inp.value.slice(0,-1):inp.value+x});
  const go=()=>{const v=parseAns(inp.value);if(typeof v!=='number'||isNaN(v))return api.note(THEME.invalid[LANG]||THEME.invalid.de);verdict(same(v,T.ans))};const b=check(go);inp.onkeydown=e=>{if(e.key==='Enter')b.click()}};
 const multi=(sel,good)=>{const S=new Set();all(sel,(b,i)=>b.onclick=()=>{S.has(i)?S.delete(i):S.add(i);b.classList.toggle('on',S.has(i));b.setAttribute('aria-pressed',S.has(i))});check(()=>{if(!S.size)return;verdict(good.every((g,i)=>!!g===S.has(i)))})};
 const mn=y==='m2'?1:0,fn='fg'[mn],lk='log'+mn;const log=()=>'<div class="mlog">'+(api.store[lk]||[]).map(a=>'<span>'+k(fn+'('+a[0]+')='+a[1])+'</span>').join('')+'</div>';
 const machine=()=>{const d=add(MACH.replace('>f</text>','>'+fn+'</text>')+'<div class="mk">'+ints(-5,5).map(x=>'<button data-x="'+x+'">'+m(x)+'</button>').join('')+'</div><div class="lg">'+log()+'</div>');let busy=false;const sv=d.querySelector('svg'),mi=d.querySelector('.mi'),mo=d.querySelector('.mo');
  d.querySelectorAll('.mk button').forEach(b=>b.onclick=()=>{if(busy)return;busy=true;const x=+b.dataset.x,v=c.M[mn].f(x);mi.textContent=m(x);mo.textContent='';sv.classList.add('run');setTimeout(()=>{busy=false;sv.classList.remove('run');mi.textContent='';mo.textContent=m(v);const G=api.store[lk]=api.store[lk]||[];if(!G.some(a=>a[0]===x))G.push([x,v]);api.save();d.querySelector('.lg').innerHTML=log()},650)})};
 switch(y){
 case'b1':{const l=li(),W=GAP.words[l],fill=s=>s.split('{p}').join(k(String(c.p))).split('{q}').join(k(String(c.q))).split('{f}').join(k('f(x)')),G=[];const sen=(a,g)=>'<p>'+fill(GAP[a][l]).split('_').map((x,i)=>{if(i)G.push(g);return(i?'<button class="gap"></button>':'')+x}).join('')+'</p>';
  const body=(c.flip?[['out',1],['inn',0]]:[['inn',0],['out',1]]).concat([['read',2]]).map(a=>sen(...a)).join('');add('<div class="cloze">'+body+'</div>');add('<div class="bank">'+c.W.map(i=>'<button data-w="'+i+'">'+W[i]+'</button>').join('')+'</div>');
  const A=G.map(()=>null),B=[...w.querySelectorAll('.gap')],dr=()=>{const nx=A.indexOf(null);B.forEach((b,i)=>{b.textContent=A[i]===null?'':W[A[i]];b.classList.toggle('nx',i===nx);b.setAttribute('aria-label',A[i]===null?'…':W[A[i]])});all('.bank button',b=>b.disabled=A.includes(+b.dataset.w))};
  B.forEach((b,i)=>b.onclick=()=>{A[i]=null;dr()});all('.bank button',b=>b.onclick=()=>{const i=A.indexOf(null);if(i>=0){A[i]=+b.dataset.w;dr()}});dr();check(()=>{if(!A.includes(null))verdict(A.every((v,i)=>v<5&&v>>1===G[i]))});break}
 case'b3':{add('<div class="one">'+diaSVG(c.D,{w:300})+'</div>');const gp='<button class="gap num"></button>';add('<div class="cloze eqs"><p>'+k(fx(c.e)+'=')+gp+'</p><p>'+k('f\\,(')+gp+k(')='+c.g)+'</p><p>'+k('f(f('+c.a+'))=')+gp+'</p></div>');add('<div class="bank nb0">'+c.N.map(n=>'<button data-n="'+n+'">'+m(n)+'</button>').join('')+'</div>');
  const A=[null,null,null],B=[...w.querySelectorAll('.gap')];let on=0;const dr=()=>B.forEach((b,i)=>{b.textContent=A[i]===null?'':m(A[i]);b.classList.toggle('nx',i===on);b.setAttribute('aria-label',A[i]===null?'…':m(A[i]))});
  B.forEach((b,i)=>b.onclick=()=>{A[i]=null;on=i;dr()});all('.bank button',b=>b.onclick=()=>{if(on<0)return;A[on]=+b.dataset.n;on=A.indexOf(null);dr()});dr();check(()=>{if(!A.includes(null))verdict(A.every((v,i)=>v===c.sol[i]))});break}
 case'b2':{const l=li();add('<div class="says">'+c.S.map(s=>'<button class="say" aria-pressed="false">'+SAY[s.k][s.i][l].split('{p}').join(k(String(c.p))).split('{q}').join(k(String(c.q))).split('{P}').join(k('('+c.p+';\\,'+c.q+')')).split('{Q}').join(k('('+c.q+';\\,'+c.p+')')).split('{F}').join(k(fx(c.p)))+'</button>').join('')+'</div>');multi('.say',c.S.map(s=>s.ok));break}
 case'p1a':add('<div class="opts">'+c.D.map((D,i)=>'<button class="op3" aria-pressed="false" aria-label="'+'ABC'[i]+'"><b>'+'ABC'[i]+'</b>'+diaSVG(D)+'</button>').join('')+'</div>');multi('.op3',c.D.map(D=>D.bad===null));break;
 case'p1b':case'p1c':{const E=y==='p1c';add('<div class="one">'+diaSVG(c.B,{w:300,tapE:E})+'</div>');let s=null;all(E?'[data-e]':'[data-l]',g=>{g.classList.add('tap');g.onclick=()=>{all('.sel1',z=>z.classList.remove('sel1'));g.classList.add('sel1');s=+(E?g.dataset.e:g.dataset.l)}});check(()=>{if(s===null)return;verdict(E?c.B.E[s][0]===c.B.bad:s===c.B.bad)});break}
 case'p2a':tex('f(x)='+polyT([[1,2],[c.b,1]]));numIn();break;
 case'f2':tex('f(x)='+polyT([[1,2],[c.b,1]]));numIn();break;
 case'p2b':tex('f(x)='+polyT([[c.a,1],[c.c,0]]));numIn();break;
 case'p2c':{const A=asc(c.q3),D={L:A,R:A,E:[]};const d=add('<div class="one"></div>').firstChild;let l=null,r=null;const dr=()=>{D.E=l!==null&&r!==null?[[l,r]]:[];d.innerHTML=diaSVG(D,{w:300});d.querySelectorAll('[data-l],[data-r]').forEach(g=>{g.classList.add('tap');const s=g.dataset.l!==undefined?'l':'r',v=+(g.dataset.l??g.dataset.r);if((s==='l'?l:r)===v)g.classList.add('sel1');g.onclick=()=>{if(s==='l'){l=v;r=null}else if(l!==null)r=v;dr()}})};dr();check(()=>{if(r===null)return;verdict(l===c.p&&r===c.q)});break}
 case'p3a':{tex('f(x)='+c.tex);const d=add(gridSVG(-5,7,{}));const sv=d.querySelector('svg'),P=new Map();const dr=()=>sv.querySelector('.pts').innerHTML=[...P.values()].map(p=>'<circle cx="'+(p[0]+5.6)*30+'" cy="'+(7.9-p[1])*30+'" r="7" fill="#c0392b" stroke="#fff" stroke-width="1.5"/>').join('');
  sv.classList.add('tapg');sv.onclick=e=>{const b=sv.getBoundingClientRect(),s=b.width/342,x=Math.round((e.clientX-b.left)/s/30-5.6),yy=Math.round(7.9-(e.clientY-b.top)/s/30);if(Math.abs(x)>5||yy<-5||yy>7)return;const id=x+';'+yy;P.has(id)?P.delete(id):P.set(id,[x,yy]);dr()};
  check(()=>{if(!P.size)return;if(!(P.size===3&&c.X.every(x=>P.has(x+';'+c.f(x)))))return api.bad();const pts=sv.querySelector('.pts').innerHTML;d.innerHTML=gridSVG(-5,7,{f:c.f});d.querySelector('.cs').classList.add('grow');d.querySelector('.pts').innerHTML=pts;w.querySelector('.chk').hidden=true;api.ok(t('p3ok'))});break}
 case'p3b':tex('f(x)='+c.tex);add('<div class="opts">'+c.P.map((p,i)=>'<button class="opt" aria-pressed="false">'+K('ABC'[i]+'('+p.x+';\\,'+p.y+')')+'</button>').join('')+'</div>');multi('.opt',c.P.map(p=>p.ok));break;
 case'p3c':{add(gridSVG(-5,7,{f:c.f}));add('<div class="opts">'+c.V.map((D,i)=>'<button class="op3" aria-pressed="false" aria-label="'+'ABC'[i]+'"><b>'+'ABC'[i]+'</b>'+diaSVG(D)+'</button>').join('')+'</div>');let s=-1;all('.op3',(b,i)=>b.onclick=()=>{s=i;all('.op3',(z,j)=>{z.classList.toggle('on',j===i);z.setAttribute('aria-pressed',j===i)})});check(()=>{if(s>=0)verdict(c.V[s].ok)});break}
 case'p4a':case'f3':add(gridSVG(-5,5,{Y:c.C.Y}));numIn();break;
 case'p4b':add(gridSVG(-5,5,{Y:c.C.Y}));add('<div class="mk">'+ints(-5,5).map(x=>'<button class="nx" aria-pressed="false">'+m(x)+'</button>').join('')+'</div>');multi('.nx',c.C.Y.map(v=>v===c.C.k));break;
 case'p4c':{add(gridSVG(-5,5,{Y:c.C.Y}));add('<div class="opts">'+c.o.map(x=>'<button class="opt">'+k(fx(x))+' <i class="rk"></i></button>').join('')+'</div>');let S=[];const B=[...w.querySelectorAll('.opt')];B.forEach((b,i)=>b.onclick=()=>{S.includes(i)?S=S.slice(0,S.indexOf(i)):S.push(i);B.forEach((z,j)=>{z.classList.toggle('on',S.includes(j));z.querySelector('.rk').textContent=S.includes(j)?S.indexOf(j)+1+'.':''})});check(()=>{if(S.length<3)return;const v=S.map(i=>at(c.C,c.o[i]));verdict(v[0]<v[1]&&v[1]<v[2])});break}
 case'm1':case'm2':{machine();const d=add('<label class="rl">'+k(fn+'(x)=')+' <input class="ai" inputmode="none" autocomplete="off" aria-label="'+fn+'(x)"></label><div class="pad p5">'+['7','8','9','x','²','4','5','6','+','−','1','2','3','(',')','0','·','/','⌫'].map(x=>'<button data-k="'+x+'">'+x+'</button>').join('')+'</div>'),inp=d.querySelector('input');
  d.querySelectorAll('.pad button').forEach(b=>b.onclick=()=>{const x=b.dataset.k;inp.value=x==='⌫'?inp.value.slice(0,-1):inp.value+x});
  const b=check(()=>{const G=api.store[lk]||[];if(G.length<3)return api.note(t('more'));let f;try{f=rule(inp.value)}catch(e){return api.note(t('norule'))}
   const no=G.find(a=>!same(f(a[0]),a[1]));if(no)return api.bad(t('nofit',k(fn+'('+no[0]+')='+no[1])));if(![...ints(-6,6),.5,2.7,11].every(x=>same(f(x),c.M[mn].f(x))))return api.bad(t('fitall'));api.ok()});inp.onkeydown=e=>{if(e.key==='Enter')b.click()};break}
 case'm3':{add('<div class="mrules">'+c.M.map((r,i)=>'<div>'+k('fg'[i]+'(x)='+r.tex)+'</div>').join('')+'</div>');add('<div class="duo">'+c.G.map((o,i)=>'<div><b>Graph '+'ABCD'[i]+'</b>'+gridSVG(-7,9,{f:o.f,mini:true})+'<div class="mch">'+[0,1].map(z=>'<button data-i="'+i+'" data-z="'+z+'" aria-pressed="false">'+k('fg'[z])+'</button>').join('')+'</div></div>').join('')+'</div>');
  const A=[-1,-1],dr=()=>all('.mch button',b=>{const o=A[+b.dataset.z]===+b.dataset.i;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)});all('.mch button',b=>b.onclick=()=>{const z=+b.dataset.z,i=+b.dataset.i;A[z]=A[z]===i?-1:i;if(A[1-z]===i)A[1-z]=-1;dr()});check(()=>{if(A[0]>=0&&A[1]>=0)verdict(c.G[A[0]].k===0&&c.G[A[1]].k===1)});break}
 case'f1':add('<div class="one">'+diaSVG(c.D,{w:300})+'</div>');numIn();break}}

registerTheme({pos:3,id:'funktionen',paint:true,k:TYPES.length,finale:['f1','f2','f3'],
 name:{de:'Funktionen',it:'Funzioni',en:'Functions'},
 icon:'f(x)',types:TYPES,plan:PLAN,order:TYPES,groups:{},labels:{},
 posts:[['Pfeildiagramm','Diagramma a frecce','Arrow diagram'],['Begriffe und f(x)','Termini e f(x)','Terms and f(x)'],['Funktionsgleichung','Equazione della funzione','Function equation'],['Vom Term zum Graphen','Dal termine al grafico','From rule to graph'],['Graph lesen','Leggere il grafico','Reading the graph'],['Zwei geheime Maschinen','Due macchine segrete','Two secret machines']],
 task,ui,hints:{},
 invalid:{de:'Bitte eine Zahl eingeben.',it:'Inserisca un numero.',en:'Please enter a number.'}});
})();
