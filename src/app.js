/* ============ Mathe-Puzzle ============ */
let COLS=8,ROWS=6,NT=COLS*ROWS,NA=NT,TSEL=null;/* NA = zugeteilte Kacheln, Rest = Bonus */
const MAXT=200;
function gridFor(T){let best=null;for(let r=1;r<=16;r++){const c=Math.ceil(T/r);if(c>20)continue;const w=c*r-T,sc=Math.abs(Math.log((c/r)/(4/3)))*3+w/T;if(!best||sc<best.sc)best={c,r,sc}}return best}
function setGeom(st){setTheme(st&&st.theme);if(THEME.paint){COLS=4;ROWS=3;NA=st.names.length*THEME.k;NT=NA+THEME.finale.length;TSEL=THEME.types.slice();return}if(st&&st.k&&Array.isArray(st.types)&&st.types.length){const T=Math.min(MAXT,st.names.length*st.k);const g=gridFor(T);COLS=g.c;ROWS=g.r;NT=COLS*ROWS;NA=T;TSEL=st.types.filter(x=>allT().includes(x));if(!TSEL.length)TSEL=THEME.types.slice()}
 else{COLS=8;ROWS=6;NT=48;NA=48;TSEL=null}}
const tilesOf=st=>{const a=[COLS,ROWS,NT,NA,TSEL,THEME];setGeom(st);const n=NT;[COLS,ROWS,NT,NA,TSEL,THEME]=a;return n};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const K=(t,d)=>{try{return katex.renderToString(t,{throwOnError:false,displayMode:!!d})}catch(e){return esc(t)}};
/* ---------- Zufall (deterministisch) ---------- */
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const nz=(r,a,b)=>{let v=0;while(!v)v=ri(r,a,b);return v};
const pick=(r,A)=>A[Math.floor(r()*A.length)];
function shuffle(A,r){A=A.slice();for(let i=A.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[A[i],A[j]]=[A[j],A[i]]}return A}
/* ---------- Tex-Helfer ---------- */
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
function fracT(p,q){if(q<0){p=-p;q=-q}const g=gcd(p,q)||1;p/=g;q/=g;if(q===1)return String(p);return(p<0?'-':'')+'\\frac{'+Math.abs(p)+'}{'+q+'}'}
/* Polynom: Liste [koeff, exponent], absteigend */
function polyT(terms,v){v=v||'x';let s='';for(const [c,e] of terms){if(!c)continue;const a=Math.abs(c);let t=e===0?String(a):(a===1?'':String(a))+(e===1?v:v+'^{'+e+'}');s+=(c<0?'-':(s?'+':''))+t}return s||'0'}
const INF='+\\infty',NINF='-\\infty';
/* ---------- Aufgaben-Generator ---------- */
/* ---------- Themen ---------- */
const THEMES={};let THEME=null;
function registerTheme(t){THEMES[t.id]=t}
function setTheme(id){THEME=THEMES[id]||THEMES[DEFAULT_THEME]}
const DEFAULT_THEME='liminf';
const allT=()=>[...THEME.types,...Object.keys(THEME.groups||{})];
const tName=(id,lg)=>{const t=THEMES[id]||THEMES[DEFAULT_THEME];return t.name[lg]||t.name.de};
function typeOf(seed,tile,N){N=Math.max(1,N||1);const order=shuffle([...Array(NT).keys()],rng(seed+99)),p=order.indexOf(tile),k=Math.floor(p/N),i=p%N;const G=THEME.groups||{};
 if(TSEL){const perm=TSEL;/* Reihenfolge wie von der Lehrperson angeklickt; alle haben dieselbe Typenfolge */const j=p<NA?k:Math.floor(NA/N)+(p-NA);const g=perm[j%perm.length];return G[g]?pick(rng(seed*31+tile*7+3),G[g]):g}
 return THEME.types[(i+k*4+seed)%THEME.types.length]}
function genTask(seed,tile,N){const r=rng(seed*7919+tile*104729+13);const type=typeOf(seed,tile,N);const s=r()<0.5?-1:1;const o=THEME.make(type,r,s);
  return{type,s,tex:o.tex,ans:o.ans,get hint(){const h=THEME.hints||{};return(h[LANG]||h.de||{})[type]||''}}}
function ansTex(v){if(v===Infinity)return INF;if(v===-Infinity)return NINF;for(let q=1;q<=50;q++){const p=Math.round(v*q);if(Math.abs(p/q-v)<1e-9)return fracT(p,q)}return String(+v.toFixed(4))}
function parseAns(str){let s=String(str).trim().replace(/\s/g,'').replace(/−/g,'-').replace(/,/g,'.').toLowerCase();
  if(/^(\+?(∞|inf|unendlich))$/.test(s))return Infinity;if(/^-(∞|inf|unendlich)$/.test(s))return-Infinity;
  let m=s.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);if(m){const q=+m[2];return q?+m[1]/q:NaN}
  if(/^[+-]?\d+(\.\d+)?$/.test(s))return+s;return NaN}
/* Brüche müssen vollständig gekürzt sein (z. B. 2/3, nicht 4/6; 2, nicht 4/2) */
function unreduced(str){const s=String(str).trim().replace(/\s/g,'').replace(/−/g,'-');const m=s.match(/^([+-]?[\d.]+)\/([+-]?[\d.]+)$/);if(!m)return false;
 if(!/^[+-]?\d+$/.test(m[1])||!/^[+-]?\d+$/.test(m[2]))return true;const p=+m[1],q=+m[2];if(!q)return false;return q<0||Math.abs(q)===1||gcd(p,q)!==1}
const same=(a,b)=>a===b||(isFinite(a)&&isFinite(b)&&Math.abs(a-b)<1e-6);
/* ---------- Sprachen ---------- */
const I18N={
de:{reduce:'Bitte vollständig kürzen (z. B. 2/3 statt 4/6, 2 statt 4/2).',author:'Autor: Amedeo Primo · erstellt mit Claude · 2027',held:'Aufbewahrt in:',step:'Aufgabe {i} von {n}',bonus:'Bonus',prog:'Fortschritt',code:'Code',shown:'{n} von {N} Kacheln aufgedeckt',last:'Zuletzt gelöst',tile:'Kachel',teach:'Lehrer-Modus (Kachel antippen = aufdecken)',full:'⛶ Vollbild',newr:'Neue Runde',reveal:'Kachel {n} aufdecken?',teacher:'Lehrperson',
 connect:'Verbinde mit dem Beamer …',needb:'Die Lehrperson muss die Runde am Beamer geöffnet haben.',pick:'Wähle deinen Namen:',switchn:'Name wechseln',
 mine:'Deine Kacheln: <b>{d} von {m}</b> gelöst. {instr}',done:'Fertig!',openl:'Es gibt noch freie Bonusteile. Übernimm eines:',none:'Schau am Beamer, wer noch nicht fertig ist, und hilf dieser Person direkt an ihrem Platz.',
 solved:'✓ aufgedeckt',by:'von',pend:'✓ richtig, wird übermittelt …',res:'Resultat',check:'Prüfen',invalid:'Bitte eine Zahl, einen Bruch oder ±∞ eingeben.',right:'Richtig!',wrong:'Falsch. Versuche es nochmals.',tip:'Tipp:',app:'Kontrolliere deine Rechnung mit der Analysis-App (Rechenschritte).',},
it:{reduce:'Semplifica completamente la frazione (p. es. 2/3 invece di 4/6, 2 invece di 4/2).',author:'Autore: Amedeo Primo · creato con Claude · 2027',held:'Conservato presso:',step:'Esercizio {i} di {n}',bonus:'Bonus',prog:'Avanzamento',code:'Codice',shown:'{n} di {N} tessere scoperte',last:'Risolte di recente',tile:'Tessera',teach:'Modalità docente (toccare una tessera = scoprirla)',full:'⛶ Schermo intero',newr:'Nuova partita',reveal:'Scoprire la tessera {n}?',teacher:'Docente',
 connect:'Collegamento al proiettore …',needb:'Il docente deve aver aperto la partita sul proiettore.',pick:'Scegli il tuo nome:',switchn:'Cambia nome',
 mine:'Le tue tessere: <b>{d} di {m}</b> risolte. {instr}',done:'Finito!',openl:'Ci sono ancora tessere bonus libere. Prendine una:',none:'Guarda al Beamer chi non ha ancora finito e vai ad aiutarlo al suo posto.',
 solved:'✓ scoperta',by:'da',pend:'✓ giusto, invio in corso …',res:'Risultato',check:'Controlla',invalid:'Inserisci un numero, una frazione oppure ±∞.',right:'Giusto!',wrong:'Sbagliato. Riprova.',tip:'Suggerimento:',app:'Controlla il tuo calcolo con la Analysis-App (Rechenschritte).',},
en:{reduce:'Please reduce the fraction fully (e.g. 2/3 instead of 4/6, 2 instead of 4/2).',author:'Author: Amedeo Primo · made with Claude · 2027',held:'Held at:',step:'Task {i} of {n}',bonus:'Bonus',prog:'Progress',code:'Code',shown:'{n} of {N} tiles revealed',last:'Recently solved',tile:'Tile',teach:'Teacher mode (tap a tile = reveal it)',full:'⛶ Full screen',newr:'New round',reveal:'Reveal tile {n}?',teacher:'Teacher',
 connect:'Connecting to the projector …',needb:'Your teacher must have opened the round on the projector.',pick:'Choose your name:',switchn:'Change name',
 mine:'Your tiles: <b>{d} of {m}</b> solved. {instr}',done:'Done!',openl:'There are still free bonus tiles. Take one:',none:'Look at the projector to see who has not finished yet, and go and help them at their place.',
 solved:'✓ revealed',by:'by',pend:'✓ correct, sending …',res:'Result',check:'Check',invalid:'Please enter a number, a fraction or ±∞.',right:'Correct!',wrong:'Wrong. Try again.',tip:'Hint:',app:'Check your work with the Analysis-App (Rechenschritte).',}};
let LANG='de';const L=(k,v)=>{let t=(I18N[LANG]||I18N.de)[k];if(t==null)t=I18N.de[k];if(v)for(const x in v)t=t.split('{'+x+'}').join(v[x]);return t};
const LANGS=[['de','Deutsch'],['it','Italiano'],['en','English']];
/* ---------- Kachel-Zuteilung ---------- */
function bonusOf(seed){return new Set(shuffle([...Array(NT).keys()],rng(seed+99)).slice(NA))}
function assign(names,seed){const order=shuffle([...Array(NT).keys()],rng(seed+99));const map={};names.forEach(n=>map[n]=[]);order.forEach((t,i)=>{if(names.length&&i<NA)map[names[i%names.length]].push(t)});if(!TSEL)for(const n in map)map[n].sort((a,b)=>a-b);return map}
/* ---------- Bild ---------- */
const svgURL=()=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#cfd8e6"/></svg>');
/* Bilder des Art Institute of Chicago (CC0, IIIF) */
const AIC_IIIF='https://www.artic.edu/iiif/2';
function pieceStyle(st,t,p){const tx=t%COLS,ty=Math.floor(t/COLS);let bw=COLS*p,bh=ROWS*p,ox=0,oy=0;const im=st.img;
  if(im&&im.w&&im.h){const a=im.w/im.h,r=COLS/ROWS;if(a>r){bh=ROWS*p;bw=a*bh;ox=(bw-COLS*p)/2}else{bw=COLS*p;bh=bw/a;oy=(bh-ROWS*p)/2}}
  return`background-image:url('${imgURL(st)}');background-size:${bw}px ${bh}px;background-position:${-(tx*p+ox)}px ${-(ty*p+oy)}px`}
function cropRegion(w,h){const r=COLS/ROWS;if(!w||!h)return'full';if(w/h>r){const cw=Math.round(h*r);return Math.round((w-cw)/2)+',0,'+cw+','+h}const ch=Math.round(w/r);return'0,'+Math.round((h-ch)/2)+','+w+','+ch}
/* nur die vom Museum empfohlenen Grössen (200/400/600/843/1686) und Region «full»; der 4:3-Ausschnitt entsteht im Browser */
const aicURL=(im,size)=>AIC_IIIF+'/'+im.image_id+'/full/'+(size||843)+',/0/default.jpg';
/* Bildquellen: Art Institute of Chicago (Suche) und The Met (Meisterwerke), beide CC0 */
const isMet=im=>!!im&&im.src==='met';
const MET_RX=/^https:\/\/images\.metmuseum\.org\//;
const validImg=im=>!!im&&typeof im==='object'&&(isMet(im)?MET_RX.test(im.url||'')&&MET_RX.test(im.urlSmall||''):/^[0-9a-f-]{20,60}$/i.test(im.image_id||''));
const imgBig=im=>isMet(im)?im.url:aicURL(im,1686);
const imgMid=im=>isMet(im)?im.urlSmall:aicURL(im,843);
const imgThumb=im=>isMet(im)?im.urlSmall:AIC_IIIF+'/'+im.image_id+'/full/400,/0/default.jpg';
const imgKey=im=>im?(isMet(im)?'m'+im.id:im.image_id):'';
const museumOf=im=>isMet(im)?'The Metropolitan Museum of Art, New York':'The Art Institute of Chicago';
const MET_API='https://collectionapi.metmuseum.org/public/collection/v1/objects/';
const MET_IDS=[436528, 436535, 437131, 437133, 459107, 39799, 36490, 39656, 36493, 36499, 36504, 435809, 436524, 436530, 437105, 437106, 437107, 437654, 437658, 36489, 437879, 437881, 435868, 435882, 459092, 436121, 437394, 437656, 437657, 437659, 438015, 438815, 436947, 437393, 437414, 437878, 437880, 438817, 436139, 437854, 437396, 437407, 437416, 437426, 437427, 435844, 436946, 436448, 436449, 436450, 437852, 437853, 36510, 36511, 36512, 459016, 435839, 436575, 437986, 11417, 436572, 436553, 436554, 11122, 11145, 435731, 10154, 436574, 438100, 438101, 10481, 10497, 12028, 12052, 437299, 10149, 438822, 10480, 436002, 438820, 10496, 435962, 436105, 437300, 437826, 437097, 435963, 438417, 437824, 437827, 437094, 437680, 437682, 437159, 435908, 437837, 435922, 435923, 437326, 437329, 436175, 436176, 437549, 436321, 436325, 459086, 10819, 435905, 10159, 11050, 437545, 436675, 10810, 436838, 435888, 11051, 436095, 435703, 435704, 436966, 435887, 436092, 11737, 437869, 437870];/* ausgewählte berühmte Werke (gemeinfrei), Reihenfolge = Anzeige */
async function metMasterpieces(){const c=LS.get('gwp-met-v1');if(Array.isArray(c)&&c.length>20)return c;
 const out=new Array(MET_IDS.length);let i=0;
 const worker=async()=>{while(i<MET_IDS.length){const k=i++;try{const r=await fetch(MET_API+MET_IDS[k]);if(!r.ok)continue;const j=await r.json();
  if(j.isPublicDomain&&j.primaryImageSmall)out[k]={src:'met',id:j.objectID,url:j.primaryImage||j.primaryImageSmall,urlSmall:j.primaryImageSmall,title:j.title||'',artist:j.artistDisplayName||'',date:j.objectDate||''}}catch(e){}}};
 await Promise.all([...Array(8)].map(worker));const res=out.filter(im=>im&&validImg(im)).slice(0,100);if(!res.length)throw new Error('The Met');if(res.length>20)LS.set('gwp-met-v1',res);return res}
const imgURL=st=>st&&validImg(st.img)?imgMid(st.img):svgURL(st&&st.klasse);
const imgCredit=im=>validImg(im)?[im.artist,im.title,im.date].filter(Boolean).join('. ')+'. '+museumOf(im)+' (CC0)':'';
const CATS=[['Meisterwerke','__met'],['Landschaft','landscape'],['Meer','sea'],['Berge','mountains'],['Blumen','flowers'],['Stadt','city view'],['Japan','japanese woodblock landscape'],['Muster','pattern'],['Tiere','animals'],['Winter','winter'],['Garten','garden']];
async function aicSearch(q){const f='id,title,artist_title,date_display,image_id,thumbnail';
  const url='https://api.artic.edu/api/v1/artworks/search?q='+encodeURIComponent(q)+'&'+encodeURIComponent('query[term][is_public_domain]')+'=true&fields='+f+'&limit=60';
  const r=await fetch(url);if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();
  return(j.data||[]).filter(a=>a.image_id&&a.thumbnail&&a.thumbnail.width>=900&&a.thumbnail.height>=600&&a.thumbnail.width/a.thumbnail.height>0.95&&a.thumbnail.width/a.thumbnail.height<2.2)
   .map(a=>({image_id:a.image_id,w:a.thumbnail.width,h:a.thumbnail.height,title:a.title||'',artist:a.artist_title||'',date:a.date_display||'',id:a.id}))}
/* ---------- Verbindung (Supabase Realtime Broadcast, keine Tabellen) ---------- */
const ONLINE=!!(CONFIG.url&&CONFIG.anon&&window.supabase);
function transport(room){const H={};const on=(ev,cb)=>{(H[ev]=H[ev]||[]).push(cb)};const fire=(ev,p)=>(H[ev]||[]).forEach(f=>{try{f(p)}catch(e){console.error(e)}});
  let status='offline';const setStatus=v=>{status=v;fire('_status',v)};
  if(ONLINE){const sb=supabase.createClient(CONFIG.url,CONFIG.anon,{auth:{persistSession:false},realtime:{params:{eventsPerSecond:30}}});
    const ch=sb.channel('gwpuzzle-'+room,{config:{broadcast:{self:false}}});ch.on('broadcast',{event:'*'},m=>fire(m.event,m.payload));
    ch.subscribe(st=>setStatus(st==='SUBSCRIBED'?'online':'offline'));
    return{on,send:(ev,p)=>ch.send({type:'broadcast',event:ev,payload:p}).catch(()=>{}),get status(){return status}}}
  const bc='BroadcastChannel'in window?new BroadcastChannel('gwpuzzle-'+room):null;if(bc)bc.onmessage=e=>fire(e.data.ev,e.data.p);setTimeout(()=>setStatus('demo'),50);
  return{on,send:(ev,p)=>{if(bc)bc.postMessage({ev,p})},get status(){return status}}}
const LS={get:k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
/* ---------- Routing ---------- */
const params=new URLSearchParams(location.search);const ROOM=(params.get('r')||'').toUpperCase();
const baseURL=()=>location.href.split('?')[0].split('#')[0];
function newId(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=A[Math.floor(Math.random()*A.length)];return s}
const dot=st=>'<span class="dot '+st+'" title="'+(st==='online'?'verbunden':st==='demo'?'Demo-Modus':'nicht verbunden')+'"></span>';
/* ---------- Startseite ---------- */
function savedRounds(){const L=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('gwp-state-')){const st=LS.get(k);if(st&&st.names)L.push({id:k.slice(10),st})}}return L.sort((a,b)=>(b.st.created||0)-(a.st.created||0))}
const UI={
de:{theme:'Thema',few:' Achtung: {m} Typen gewählt, aber nur {k} Aufgaben pro Person. Es werden nur die ersten {k} Typen verwendet.',set:'Aufgaben',per:'Aufgaben pro Person',types:'Aufgabentypen',all:'alle auswählen',none:'alle abwählen',calc:'{N} Personen × {k} Aufgaben = {T} Puzzleteile ({c} × {r}).',calcb:' Dazu {b} Bonusteil(e) für alle, die fertig sind.',fair:'Die Nummern zeigen die Reihenfolge, in der die Aufgaben gestellt werden (in der Reihenfolge des Anklickens). Alle erhalten dieselbe Folge von Aufgabentypen, aber mit anderen Zahlen.',errt:'Bitte mindestens einen Aufgabentyp wählen.',errmax:'Höchstens {M} Puzzleteile: bitte weniger Aufgaben pro Person.',ppl:'Personen',sub:'Matheaufgaben lösen und gemeinsam ein Bild aufdecken.',create:'Neue Runde erstellen',saved:'Gespeicherte Runden',round:'Runde',tiles:'Kacheln',code:'Code',open:'Am Beamer öffnen',delt:'Runde löschen',delq:'Runde «{n}» löschen?',
 demo:'Demo-Modus: keine Serververbindung eingetragen. Die Runde funktioniert nur in mehreren Tabs desselben Browsers.',author:'Autor',made:'erstellt mit Claude (Anthropic)',
 newr:'Neue Runde',rlang:'Sprache der Runde',rname:'Name der Runde',rph:'z. B. Repetition Grenzwerte im Unendlichen',klasse:'Klasse',names:'Namen der Schülerinnen und Schüler (ein Name pro Zeile, Vornamen genügen):',
 info:'Die Namen werden nur auf diesem Computer gespeichert und während der Runde an die Geräte der Klasse übermittelt.',
 img:'Bild wählen',sph:'Eigene Suche (englisch), z. B. Venice, Hokusai, autumn',search:'Suchen',rand:'Zufall',loading:'Bilder werden geladen …',noimg:'Keine passenden Bilder gefunden.',
 noarch:'Das Bildarchiv ist nicht erreichbar ({e}). Bitte später nochmals versuchen.',chosen:'Gewählt:',crop:'Ausschnitt im Format 4:3, wie er am Beamer erscheint.',nopick:'Noch kein Bild gewählt: Tippen Sie auf ein Bild.',
 cc:'Gemälde und Drucke: Art Institute of Chicago, gemeinfrei (CC0).',start:'Runde starten',errn:'Bitte Namen eingeben.',erri:'Bitte ein Bild wählen.',back:'Zurück',
 cats:['Meisterwerke','Landschaft','Meer','Berge','Blumen','Stadt','Japan','Muster','Tiere','Winter','Garten']},
it:{theme:'Tema',few:' Attenzione: {m} tipi scelti, ma solo {k} esercizi per allievo. Vengono usati solo i primi {k} tipi.',set:'Esercizi',per:'Esercizi per allievo',types:'Tipi di esercizi',all:'seleziona tutti',none:'deseleziona tutti',calc:'{N} allievi × {k} esercizi = {T} tessere ({c} × {r}).',calcb:' In più {b} tessere bonus per chi ha finito.',fair:'I numeri indicano l’ordine in cui gli esercizi vengono proposti (nell’ordine in cui li clicca). Tutti ricevono la stessa sequenza di tipi, ma con numeri diversi.',errt:'Scelga almeno un tipo di esercizio.',errmax:'Al massimo {M} tessere: riduca gli esercizi per allievo.',ppl:'allievi',sub:'Risolvere esercizi di matematica e scoprire insieme un’immagine.',create:'Crea una nuova partita',saved:'Partite salvate',round:'Partita',tiles:'tessere',code:'Codice',open:'Apri al Beamer',delt:'Elimina la partita',delq:'Eliminare la partita «{n}»?',
 demo:'Modalità demo: nessun server configurato. La partita funziona solo in più schede dello stesso browser.',author:'Autore',made:'creato con Claude (Anthropic)',
 newr:'Nuova partita',rlang:'Lingua della partita',rname:'Nome della partita',rph:'p. es. Ripasso limiti all’infinito',klasse:'Classe',names:'Nomi delle allieve e degli allievi (un nome per riga, bastano i nomi):',
 info:'I nomi vengono salvati solo su questo computer e durante la partita trasmessi ai dispositivi della classe.',
 img:'Scegliere l’immagine',sph:'Ricerca libera (in inglese), p. es. Venice, Hokusai, autumn',search:'Cerca',rand:'Caso',loading:'Caricamento immagini …',noimg:'Nessuna immagine trovata.',
 noarch:'L’archivio delle immagini non è raggiungibile ({e}). Riprovi più tardi.',chosen:'Scelta:',crop:'Ritaglio in formato 4:3, come apparirà al Beamer.',nopick:'Nessuna immagine scelta: tocchi un’immagine.',
 cc:'Dipinti e stampe: Art Institute of Chicago, pubblico dominio (CC0).',start:'Avvia la partita',errn:'Inserisca i nomi.',erri:'Scelga un’immagine.',back:'Indietro',
 cats:['Capolavori','Paesaggio','Mare','Montagne','Fiori','Città','Giappone','Motivi','Animali','Inverno','Giardino']},
en:{theme:'Topic',few:' Note: {m} types chosen but only {k} tasks per student. Only the first {k} types are used.',set:'Tasks',per:'Tasks per student',types:'Task types',all:'select all',none:'clear all',calc:'{N} students × {k} tasks = {T} tiles ({c} × {r}).',calcb:' Plus {b} bonus tiles for those who finish.',fair:'The numbers show the order in which the tasks are given (the order in which you click them). Everyone gets the same sequence of types, with different numbers.',errt:'Please choose at least one task type.',errmax:'At most {M} tiles: please reduce the tasks per student.',ppl:'students',sub:'Solve maths tasks and reveal a picture together.',create:'Create a new round',saved:'Saved rounds',round:'Round',tiles:'tiles',code:'Code',open:'Open on projector',delt:'Delete round',delq:'Delete round «{n}»?',
 demo:'Demo mode: no server configured. The round only works in several tabs of the same browser.',author:'Author',made:'made with Claude (Anthropic)',
 newr:'New round',rlang:'Language of the round',rname:'Name of the round',rph:'e.g. Review: limits at infinity',klasse:'Class',names:'Names of the students (one per line, first names are enough):',
 info:'The names are stored only on this computer and sent to the class devices during the round.',
 img:'Choose a picture',sph:'Own search, e.g. Venice, Hokusai, autumn',search:'Search',rand:'Random',loading:'Loading pictures …',noimg:'No matching pictures found.',
 noarch:'The picture archive cannot be reached ({e}). Please try again later.',chosen:'Selected:',crop:'4:3 crop, as it will appear on the projector.',nopick:'No picture selected yet: tap a picture.',
 cc:'Paintings and prints: Art Institute of Chicago, public domain (CC0).',start:'Start round',errn:'Please enter names.',erri:'Please choose a picture.',back:'Back',
 cats:['Masterpieces','Landscape','Sea','Mountains','Flowers','City','Japan','Patterns','Animals','Winter','Garden']}};
let ULANG=(()=>{const v=localStorage.getItem('gwp-ui');return v&&UI[v]?v:'de'})();
const U=(k,v)=>{let t=UI[ULANG][k];if(v)for(const x in v)t=t.split('{'+x+'}').join(v[x]);return t};
const langSwitch=()=>'<div class="lsw">'+LANGS.map(l=>'<button class="lsb'+(l[0]===ULANG?' on':'')+'" data-l="'+l[0]+'" aria-pressed="'+(l[0]===ULANG)+'" title="'+l[1]+'">'+l[0].toUpperCase()+'</button>').join('')+'</div>';
const bindSwitch=re=>document.querySelectorAll('.lsb').forEach(b=>b.onclick=()=>{ULANG=b.dataset.l;localStorage.setItem('gwp-ui',ULANG);re()});
function viewStart(){document.body.classList.add('thm');document.documentElement.lang=ULANG;const R=savedRounds();$('app').innerHTML=`<div class="center card">${langSwitch()}<div class="logo">${logoSVG()}</div><h1>Mathe-Puzzle</h1>
 <p>${U('sub')}</p>
 <button id="tb" class="pri">${U('create')}</button>
 ${R.length?'<h2 style="margin-top:22px">'+U('saved')+'</h2><div class="rounds">'+R.map(({id,st})=>{const n=Object.keys(st.solved||{}).length;return'<div class="rnd"><div><b>'+esc(st.title||U('round')+' '+id)+'</b><br><span class="small">'+esc(st.klasse||'')+(st.created?' · '+new Date(st.created).toLocaleDateString('de-CH'):'')+' · '+n+'/'+tilesOf(st)+' '+U('tiles')+' · '+esc(tName(st.theme,ULANG))+' · '+((st.lang||'de').toUpperCase())+' · '+U('code')+' '+esc(id)+(st.pin?' · '+PT('pin',ULANG)+' '+esc(st.pin):'')+'</span></div><span><button class="op" data-id="'+id+'">'+U('open')+'</button> <button class="del" data-id="'+id+'" title="'+U('delt')+'">✕</button></span></div>'}).join('')+'</div>':''}
 ${ONLINE?'':'<p class="warn">'+U('demo')+'</p>'}
 <p class="small" style="margin-top:18px">${U('author')}: Amedeo Primo · ${U('made')} · 2027</p></div>`;
 bindSwitch(viewStart);$('tb').onclick=viewCreate;
 document.querySelectorAll('.op').forEach(b=>b.onclick=()=>location.href=baseURL()+'?r='+b.dataset.id+'#beamer');
 document.querySelectorAll('.del').forEach(b=>b.onclick=()=>{const st=LS.get('gwp-state-'+b.dataset.id);if(confirm(U('delq',{n:(st&&st.title)||b.dataset.id}))){localStorage.removeItem('gwp-state-'+b.dataset.id);viewStart()}})}
function viewCreate(){let thId=THEMES[localStorage.getItem('gwp-theme')]?localStorage.getItem('gwp-theme'):DEFAULT_THEME;setTheme(thId);
 const loadSel=()=>{const sv=LS.get('gwp-types-'+thId)||(thId==='liminf'?LS.get('gwp-types'):null);return(sv||THEME.order).filter(t=>THEME.order.includes(t))};let selOrder=loadSel();document.body.classList.add('thm');document.documentElement.lang=ULANG;let pick=null;$('app').innerHTML=`<div class="center card wide"><div class="logo sm">${logoSVG()}</div><h1>${U('newr')}</h1>
 <h2 class="st">${PT('s1',ULANG)}</h2><div class="modes">${[['puzzle',logoSVG().replace(/bevl/g,'bevm')],['paint',paintSVG()]].map(([m,g])=>'<button class="mdb" data-m="'+m+'" aria-pressed="false"><span class="mdi">'+g+'</span><b>'+PT('m_'+m,ULANG)+'</b><span class="small">'+PT('d_'+m,ULANG)+'</span></button>').join('')}</div>
 <div id="s2" hidden><h2 class="st">${U('theme')}</h2><div class="themes" id="thbox"></div></div>
 <div id="s3" hidden>
 <h2 class="st">${U('set')}</h2><div id="pbox" hidden></div><div id="setbox">
 <div class="row" style="align-items:center"><label>${U('per')} <input id="kk" type="number" min="1" max="12" step="1" value="${localStorage.getItem('gwp-k')||3}" style="width:5em"></label></div>
 <p style="margin-bottom:4px"><b>${U('types')}</b> <button class="tq" data-v="1">${U('all')}</button> <button class="tq" data-v="0">${U('none')}</button></p>
 <div class="types" id="tybox"></div>
 <p class="small">${U('fair')}</p></div>
 <h2 class="st">${U('klasse')}</h2>
 <p id="nmp">${U('names')}</p><textarea id="nm" rows="10" placeholder="Anna&#10;Ben&#10;…"></textarea>
 <p class="small">${U('info')}</p>
 <p class="small" id="calc" aria-live="polite"></p>
 <div id="gbox" class="row" hidden><label>${PT('gsize',ULANG)} <select id="gs"><option>2</option><option selected>3</option><option>4</option><option>5</option></select></label><button id="gre">${PT('redraw',ULANG)}</button></div>
 <div id="gprev" hidden></div>
 <h2 class="st">${U('img')}</h2><p class="small" id="ptip" hidden>${PT('pick',ULANG)}</p>
 <div class="cats">${CATS.map((c,i)=>'<button class="cat'+(i?'':' on')+'" data-q="'+esc(c[1])+'">'+esc(UI[ULANG].cats[i]||c[0])+'</button>').join('')}</div>
 <div class="row"><input id="sq" placeholder="${U('sph')}"><button id="sb">${U('search')}</button><button id="rnd">${U('rand')}</button></div>
 <div id="gal" class="gal"></div>
 <div id="sel" class="sel"></div>
 <p class="small">${U('cc')}</p>
 <h2 class="st">${PT('s6',ULANG)}</h2>
 <div class="row"><label style="flex:1">${U('rname')} <input id="rt" style="width:100%"></label><label>${U('klasse')} <input id="kl" value="5b" style="width:6em"></label></div>
 <div class="row" style="flex-wrap:wrap"><label>${U('rlang')} <select id="lg">${LANGS.map(l=>'<option value="'+l[0]+'"'+(l[0]===ULANG?' selected':'')+'>'+l[1]+'</option>').join('')}</select></label><label id="pinb" hidden>${PT('pinl',ULANG)} <input id="pin" inputmode="numeric" maxlength="6" value="${1000+Math.floor(Math.random()*9000)}" style="width:6em"></label></div>
 <p class="small" id="ptv" hidden>${PT('ptv',ULANG)}</p>
 </div>
 <p class="acts"><button id="go" class="pri" hidden>${U('start')}</button> <button id="bk">${U('back')}</button> <span id="err" class="err"></span></p></div>`;
 let results=[];
 const showSel=()=>{$('sel').innerHTML=pick?'<div class="selimg" style="background-image:url(\''+imgMid(pick)+'\')"></div><div><b>'+U('chosen')+'</b> '+esc(imgCredit(pick))+'<br><span class="small">'+U('crop')+'</span></div>':'<p class="small">'+U('nopick')+'</p>'};
 const gallery=list=>{results=list;$('gal').innerHTML=list.length?list.map((im,i)=>'<button class="gth'+(pick&&imgKey(pick)===imgKey(im)?' on':'')+'" data-i="'+i+'" title="'+esc(imgCredit(im))+'"><img loading="lazy" src="'+esc(imgThumb(im))+'" alt=""></button>').join(''):'<p class="small">'+U('noimg')+'</p>';
  $('gal').querySelectorAll('.gth').forEach(b=>b.onclick=()=>{pick=results[+b.dataset.i];$('gal').querySelectorAll('.gth').forEach(x=>x.classList.toggle('on',x===b));showSel();measure(pick)})};
 const measure=im=>{if(!im||im.w)return;const I=new Image();I.onload=()=>{im.w=I.naturalWidth;im.h=I.naturalHeight};I.src=imgMid(im)};
 const search=async q=>{$('gal').innerHTML='<p class="small">'+U('loading')+'</p>';try{gallery(q==='__met'?await metMasterpieces():await aicSearch(q))}catch(e){$('gal').innerHTML='<p class="err">'+U('noarch',{e:esc(e.message)})+'</p>'}};
 document.querySelectorAll('.cat').forEach(b=>b.onclick=()=>{document.querySelectorAll('.cat').forEach(x=>x.classList.toggle('on',x===b));search(b.dataset.q)});
 $('sb').onclick=()=>{const q=$('sq').value.trim();if(q){document.querySelectorAll('.cat').forEach(x=>x.classList.remove('on'));search(q)}};$('sq').onkeydown=e=>{if(e.key==='Enter')$('sb').click()};
 $('rnd').onclick=async()=>{if(!results.length){const c=CATS[Math.floor(Math.random()*CATS.length)];await search(c[1])}if(results.length){pick=results[Math.floor(Math.random()*results.length)];gallery(results);showSel();measure(pick)}};
 $('bk').onclick=viewStart;
 const names=()=>[...new Set($('nm').value.split('\n').map(s=>s.trim()).filter(Boolean))].slice(0,60);
 const kv=()=>Math.max(1,Math.min(12,parseInt($('kk').value,10)||1));const tsel=()=>selOrder.slice();
 const numb=()=>document.querySelectorAll('.ty').forEach(l=>{const v=l.querySelector('input').value,i=selOrder.indexOf(v);l.querySelector('.tyn').textContent=i<0?'':i+1});
 const calc=()=>{const N=names().length,k=kv();if(!N){$('calc').textContent='';return}const T=N*k;if(T>MAXT){$('calc').innerHTML='<span class="err">'+U('errmax',{M:MAXT})+'</span>';return}const g=gridFor(T),b=g.c*g.r-T;const m=tsel().length;$('calc').textContent=U('calc',{N,k,T,c:g.c,r:g.r})+(b?U('calcb',{b}):'')+(m>k?U('few',{m,k}):'')};
 $('nm').oninput=calc;$('kk').oninput=calc;calc();
 document.querySelectorAll('.tq').forEach(b=>b.onclick=()=>{selOrder=b.dataset.v==='1'?THEME.order.slice():[];document.querySelectorAll('.ty input').forEach(i=>i.checked=b.dataset.v==='1');numb();calc()});
 const renderTypes=()=>{if(THEME.paint)return;const li={de:0,it:1,en:2}[ULANG];$('tybox').innerHTML=THEME.order.map(t=>{const lb=THEME.labels[t];return'<label class="ty"><input type="checkbox" value="'+t+'"'+(selOrder.includes(t)?' checked':'')+'><b class="tyn"></b><span class="tyl">'+esc(lb[li]||lb[0])+'</span><span class="tyx">'+K(lb[3]||'')+'</span></label>'}).join('');
  document.querySelectorAll('.ty input').forEach(i=>i.onchange=()=>{selOrder=selOrder.filter(x=>x!==i.value);if(i.checked)selOrder.push(i.value);numb();calc()});numb();calc()};
 /* Schritt 1: Spielart; Schritt 2: nur die Themen, die es für diese Spielart gibt; danach alles Weitere */
 const chooseTheme=id=>{thId=id;setTheme(id);selOrder=loadSel();document.querySelectorAll('.thb').forEach(x=>{const o=x.dataset.t===id;x.classList.toggle('on',o);x.setAttribute('aria-pressed',o)});$('s3').hidden=$('go').hidden=false;$('err').textContent='';renderTypes();mode()};
 const chooseMode=m=>{const P=m==='paint',A=Object.values(THEMES).filter(t=>!!t.paint===P).sort((x,y)=>(x.pos||99)-(y.pos||99));document.querySelectorAll('.mdb').forEach(x=>{const o=x.dataset.m===m;x.classList.toggle('on',o);x.setAttribute('aria-pressed',o)});
  $('thbox').innerHTML=A.map(t=>'<button class="thb" data-t="'+t.id+'" aria-pressed="false"><span class="thi">'+K(t.icon||'')+'</span><span>'+esc(t.name[ULANG]||t.name.de)+'</span></button>').join('');$('thbox').querySelectorAll('.thb').forEach(b=>b.onclick=()=>chooseTheme(b.dataset.t));
  $('s2').hidden=false;$('s3').hidden=$('go').hidden=true;if(A.length===1)chooseTheme(A[0].id)};
 document.querySelectorAll('.mdb').forEach(b=>b.onclick=()=>{if(!b.classList.contains('on'))chooseMode(b.dataset.m)});
 /* Gemälde-Modus: Klassenliste zufällig in Gruppen einteilen */
 let gseed=Math.floor(Math.random()*1e9),GR=[],sel=null;
 const pupils=()=>{let A=$('nm').value.split(/[\n;\t]/).map(x=>x.trim()).filter(Boolean);if(A.length===1&&A[0].includes(','))A=A[0].split(',').map(x=>x.trim()).filter(Boolean);const c={};return A.slice(0,60).map(n=>{c[n]=(c[n]||0)+1;return c[n]>1?n+' ('+c[n]+')':n})};
 const drawGroups=()=>{const A=pupils();GR=A.length?splitGroups(shuffle(A,rng(gseed)),+$('gs').value):[];sel=null;paintInfo()};
 const paintInfo=()=>{if(!THEME.paint)return;const i={de:0,it:1,en:2}[ULANG],A=GR.flat(),G=GR.length,cnt={};GR.forEach(g=>cnt[g.length]=(cnt[g.length]||0)+1);
  $('gprev').innerHTML=G?'<p class="small" id="gsum">'+PT('gsum',ULANG,{N:A.length,G,S:Object.keys(cnt).sort((a,b)=>b-a).map(k=>cnt[k]+' × '+k).join(', ')})+(G>MAXG?' <span class="err">'+PT('max',ULANG)+'</span>':'')+'</p><div class="gcards">'+GR.map((g,a)=>'<div class="gc"><b>'+PT('grp',ULANG)+' '+(a+1)+'</b>'+g.map((n,b)=>'<button class="gm'+(sel&&sel[0]===a&&sel[1]===b?' on':'')+'" data-a="'+a+'" data-b="'+b+'">'+esc(n)+'</button>').join('')+'</div>').join('')+'</div><p class="small">'+PT('swap',ULANG)+'</p>':'';
  $('gprev').querySelectorAll('.gm').forEach(b=>b.onclick=()=>{const a=+b.dataset.a,c=+b.dataset.b;if(!sel)sel=[a,c];else{const[x,y]=sel;[GR[x][y],GR[a][c]]=[GR[a][c],GR[x][y]];sel=null}paintInfo()});
  $('pbox').innerHTML='<ol>'+THEME.posts.map(p=>'<li>'+esc(p[i])+'</li>').join('')+'</ol><p class="small">'+PT('pinfo',ULANG,{N:G||'n',K:THEME.plan.length,T:G?G*THEME.plan.length:'n × '+THEME.plan.length})+'</p>'};
 const mode=()=>{const P=!!THEME.paint;for(const x of['gbox','gprev','pbox','ptip','pinb','ptv'])$(x).hidden=!P;$('setbox').hidden=$('calc').hidden=P;$('rt').placeholder=P?PT('rph',ULANG):U('rph');$('nmp').textContent=P?PT('gnames',ULANG):U('names');if(P&&!GR.length)drawGroups();else paintInfo()};
 $('gs').onchange=drawGroups;$('gre').onclick=()=>{gseed=Math.floor(Math.random()*1e9);drawGroups()};$('nm').addEventListener('input',drawGroups);
 showSel();search(CATS[0][1]);
 $('go').onclick=()=>{const P=!!THEME.paint,nm=P?GR.map((_,i)=>PT('grp',$('lg').value)+' '+(i+1)):names(),k=P?THEME.k:kv(),types=P?THEME.types.slice():tsel();if(!nm.length){$('err').textContent=U('errn');return}if(!types.length){$('err').textContent=U('errt');return}if(P&&nm.length>MAXG){$('err').textContent=PT('max',ULANG);return}if(!P&&nm.length*k>MAXT){$('err').textContent=U('errmax',{M:MAXT});return}if(!pick){$('err').textContent=U('erri');return}
  const kl=$('kl').value.trim();const id=newId();if(!P){localStorage.setItem('gwp-k',k);LS.set('gwp-types-'+thId,types)}localStorage.setItem('gwp-theme',thId);LS.set('gwp-state-'+id,{theme:thId,k,types,names:nm,seed:Math.floor(Math.random()*1e6),klasse:kl||U('klasse'),title:$('rt').value.trim()||('Mathe-Puzzle '+kl).trim(),lang:$('lg').value,created:Date.now(),img:pick,...(P?{pin:$('pin').value.trim(),members:GR}:{}),solved:{}});localStorage.setItem('gwp-last',id);location.href=baseURL()+'?r='+id+'#beamer'}}
/* ---------- Puzzleteile (SVG) ---------- */
const CS=100;
function fitName(el,nm){const n=String(nm||'').length||1;el.setAttribute('font-size',Math.min(19,Math.round(88/(n*0.56))))}
const KN=[[35,0],[38,0],[40,4],[37,10],[33,20],[67,20],[63,10],[60,4],[62,0],[65,0]];
function pzEdge(P,Q,sg){const dx=(Q[0]-P[0])/100,dy=(Q[1]-P[1])/100;const nx=dy,ny=-dx;if(!sg)return' L'+Q[0]+' '+Q[1];const f=([u,v])=>(P[0]+u*dx+v*sg*nx).toFixed(1)+' '+(P[1]+u*dy+v*sg*ny).toFixed(1);
 return' L'+f(KN[0])+' C'+f(KN[1])+' '+f(KN[2])+' '+f(KN[3])+' C'+f(KN[4])+' '+f(KN[5])+' '+f(KN[6])+' C'+f(KN[7])+' '+f(KN[8])+' '+f(KN[9])+' L'+Q[0]+' '+Q[1]}
function pzPath(x,y,top,rig,bot,lef){return'M'+x+' '+y+pzEdge([x,y],[x+CS,y],top)+pzEdge([x+CS,y],[x+CS,y+CS],rig)+pzEdge([x+CS,y+CS],[x,y+CS],bot)+pzEdge([x,y+CS],[x,y],lef)+'Z'}
const BEV='<filter id="bev" x="-15%" y="-15%" width="135%" height="135%"><feGaussianBlur in="SourceAlpha" stdDeviation="4" result="b"/>'+
  '<feSpecularLighting in="b" surfaceScale="5" specularConstant=".5" specularExponent="22" lighting-color="#ffffff" result="s"><feDistantLight azimuth="225" elevation="40"/></feSpecularLighting>'+
  '<feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>'+
  '<feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1" lighting-color="#ffffff" result="d"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting>'+
  '<feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.05" k2="0" k3="0" k4="0" result="sh"/>'+
  '<feComposite in="sh" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".45" k4="0" result="lit"/>'+
  '<feComposite in="lit" in2="SourceAlpha" operator="in" result="lit2"/>'+
  '<feDropShadow in="lit2" dx="2" dy="3" stdDeviation="2.5" flood-color="#0b1e3d" flood-opacity=".45"/></filter>';
function logoSVG(){const sy=['x','=','?'];const P=[pzPath(0,0,0,1,0,0),pzPath(100,0,0,-1,0,-1),pzPath(200,0,0,0,0,1)];
 return'<svg viewBox="-6 -26 312 152" aria-hidden="true"><defs>'+BEV.replace('id="bev"','id="bevl"')+'</defs>'+P.map((d,i)=>'<path d="'+d+'" fill="'+(i%2?'#5686d0':'#4a78c2')+'" stroke="#2f5a9e" stroke-width="1" filter="url(#bevl)"'+(i===2?' transform="translate(14 -16) rotate(8 250 50)"':'')+'/><text x="'+(i*100+50)+'" y="'+66+'" text-anchor="middle" font-family="'+(i===0?'Georgia,serif" font-style="italic':'Nunito,sans-serif')+'" font-weight="900" font-size="40" fill="#fff"'+(i===2?' transform="translate(14 -16) rotate(8 250 50)"':'')+'>'+sy[i]+'</text>').join('')+'</svg>'}
function jigsawSVG(seed,owner){const R=rng(seed*7+13);const H=[],V=[];
 for(let r=0;r<=ROWS;r++){H[r]=[];for(let c=0;c<COLS;c++)H[r][c]=(r===0||r===ROWS)?0:(R()<.5?1:-1)}
 for(let r=0;r<ROWS;r++){V[r]=[];for(let c=0;c<=COLS;c++)V[r][c]=(c===0||c===COLS)?0:(R()<.5?1:-1)}
 let out='';for(let t=0;t<NT;t++){const c=t%COLS,r=Math.floor(t/COLS),x=c*CS,y=r*CS;
  /* Vorzeichen: +1 = Nase nach aussen */
  const top=-H[r][c],bot=H[r+1][c],lef=-V[r][c],rig=V[r][c+1];
  const d=pzPath(x,y,top,rig,bot,lef);
  out+='<g class="pz'+((r+c)%2?' alt':'')+'" id="t'+t+'"><path d="'+d+'"/><text class="num" x="'+(x+50)+'" y="'+(y+47)+'">'+(t+1)+'</text><text class="who" x="'+(x+50)+'" y="'+(y+72)+'">'+esc(owner[t]||'')+'</text></g>'}
 const fl='<defs>'+BEV+'</defs>';
 return'<svg viewBox="-2 -2 '+(COLS*CS+4)+' '+(ROWS*CS+4)+'" preserveAspectRatio="none">'+fl+out+'</svg>'}
/* ein einzelnes Puzzleteil in derselben Form wie am Beamer (gleiche Zufallsfolge wie jigsawSVG) */
function pieceSVG(st,t,open){const R=rng(st.seed*7+13),H=[],V=[];for(let r=0;r<=ROWS;r++){H[r]=[];for(let c=0;c<COLS;c++)H[r][c]=(r===0||r===ROWS)?0:(R()<.5?1:-1)}for(let r=0;r<ROWS;r++){V[r]=[];for(let c=0;c<=COLS;c++)V[r][c]=(c===0||c===COLS)?0:(R()<.5?1:-1)}
 const c=t%COLS,r=Math.floor(t/COLS),d=pzPath(0,0,-H[r][c],V[r][c+1],H[r+1][c],-V[r][c]),im=st.img;let bw=COLS*CS,bh=ROWS*CS,ox=0,oy=0;if(im&&im.w&&im.h){const a=im.w/im.h,q=COLS/ROWS;if(a>q){bw=a*bh;ox=(bw-COLS*CS)/2}else{bh=bw/a;oy=(bh-ROWS*CS)/2}}
 return'<svg viewBox="-30 -30 160 164" aria-hidden="true"><defs>'+BEV.replace('id="bev"','id="bevr"')+'<clipPath id="rpcl"><path d="'+d+'"/></clipPath><filter id="rpsh" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="2" dy="4" stdDeviation="3.5" flood-color="#0b1e3d" flood-opacity=".45"/></filter></defs>'
 +(open?'<g filter="url(#rpsh)"><path d="'+d+'" fill="#cfd8e6"/><g clip-path="url(#rpcl)"><image href="'+esc(imgURL(st))+'" x="'+-(c*CS+ox)+'" y="'+-(r*CS+oy)+'" width="'+bw+'" height="'+bh+'" preserveAspectRatio="none"/></g><path d="'+d+'" fill="none" stroke="#fff" stroke-width="2" opacity=".75"/></g>'
  :'<path d="'+d+'" fill="'+((r+c)%2?'#5686d0':'#4a78c2')+'" stroke="#2f5a9e" stroke-width="1" filter="url(#bevr)"/><text x="50" y="65" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-size="42" font-weight="900" fill="#fff">'+(t+1)+'</text>')+'</svg>'}
/* ---------- Beamer ---------- */
function viewBeamer(){const st=LS.get('gwp-state-'+ROOM);if(!st){$('app').innerHTML='<div class="center card"><h1>Runde nicht gefunden</h1><p>Diese Runde wurde auf einem anderen Computer erstellt.</p><a href="'+baseURL()+'">Zur Startseite</a></div>';return}
 setGeom(st);if(THEME.paint)return paintBeamer(st);const map=assign(st.names,st.seed),owner={};for(const n in map)for(const t of map[n])owner[t]=n;
 LANG=st.lang||'de';for(const t of bonusOf(st.seed))owner[t]=L('bonus');document.documentElement.lang=LANG;document.body.classList.add('bm');const url=baseURL()+'?r='+ROOM;const T=transport(ROOM);
 $('app').innerHTML=`<div class="beamer"><div class="board" id="board" style="aspect-ratio:${COLS}/${ROWS};flex:none;height:min(calc(100vh - 28px),calc((100vw - 380px) * ${ROWS} / ${COLS}))"><img src="${validImg(st.img)?esc(imgBig(st.img)):imgURL(st)}" data-alt="${esc(imgURL(st))}" alt="" id="bimg" onerror="if(!this.dataset.f){this.dataset.f=1;this.src=this.dataset.alt}"><div id="grid" class="grid"></div><div id="conf"></div><div id="credit">${validImg(st.img)?'<b class="ct">'+esc(st.img.title)+'</b><span>'+esc([st.img.artist,st.img.date].filter(Boolean).join(', '))+'</span><span class="cm">'+esc(L('held'))+' '+esc(museumOf(st.img))+'</span>':''}</div></div>
 <aside><h2>${esc(st.title||'Mathe-Puzzle')} <span id="cs"></span></h2><div id="qr" class="qr"></div><p class="url">${esc(url)}</p><p>${L('code')}: <b class="code">${esc(ROOM)}</b></p>
 <div class="prog"><div id="pbar"></div></div><p id="ptxt"></p><h3>${L('prog')}</h3><div id="pers" class="pers"></div>
 <p class="small"><label><input type="checkbox" id="tm"> ${L('teach')}</label></p>
 <p class="small"><button id="fs">${L('full')}</button> <button id="nr">${L('newr')}</button></p><p class="auth">${esc(L('author'))}</p></aside></div>`;
 try{const q=qrcode(0,'M');q.addData(url);q.make();$('qr').innerHTML=q.createSvgTag({cellSize:5,margin:2,scalable:true})}catch(e){}
 const pub=()=>T.send('state',{theme:st.theme||DEFAULT_THEME,k:st.k||null,types:st.types||null,names:st.names,seed:st.seed,klasse:st.klasse,title:st.title||'',lang:LANG,img:st.img||null,solved:st.solved});
 const order=[];
 const upd=()=>{const n=Object.keys(st.solved).length;$('pbar').style.width=(100*n/NT)+'%';$('ptxt').textContent=L('shown',{n,N:NT});
   const lastW=order.length?st.solved[order[order.length-1]]:null;
   $('pers').innerHTML=st.names.map(nm=>{const ts=map[nm]||[];const k=ts.filter(t=>st.solved[t]!==undefined).length;return'<div class="pr'+(k===ts.length&&ts.length?' fin':'')+(nm===lastW?' now':'')+'"><span class="pn">'+esc(nm)+'</span><span class="pb">'+ts.map(t=>'<i'+(st.solved[t]!==undefined?' class="f"':'')+'></i>').join('')+'</span></div>'}).join('');
   const mx=Math.max(1,...st.names.map(n=>(map[n]||[]).length));$('pers').classList.toggle('two',st.names.length>14&&mx<=4);$('pers').classList.toggle('many',mx>6);$('pers').classList.toggle('dense',st.names.length>22&&mx>4);if(n===NT&&!upd.done){upd.done=true;celebrate()}};
 const show=(t,flash)=>{const d=$('t'+t);if(!d)return;const w=d.querySelector('.who');w.textContent=st.solved[t];fitName(w,st.solved[t]);d.classList.add('open');if(flash){d.classList.add('flash');setTimeout(()=>d.classList.remove('flash'),7000)}};
 const solve=(t,who)=>{t=+t;if(!(t>=0&&t<NT)||st.solved[t]!==undefined)return;st.solved[t]=String(who).slice(0,40);LS.set('gwp-state-'+ROOM,st);order.push(t);show(t,true);upd();pub()};
 const grid=$('grid');grid.innerHTML=jigsawSVG(st.seed,owner);
 for(let t=0;t<NT;t++){const d=$('t'+t);fitName(d.querySelector('.who'),owner[t]||'');d.onclick=()=>{if($('tm').checked&&st.solved[t]===undefined&&confirm(L('reveal',{n:t+1})))solve(t,L('teacher'))}}
 for(const t in st.solved){order.push(+t);show(+t,false)}upd();
 T.on('solve',p=>{if(p&&st.names.includes(p.student))solve(p.tile,p.student)});T.on('hello',pub);
 T.on('_status',v=>{$('cs').innerHTML=dot(v);if(v==='online'||v==='demo')pub()});setInterval(pub,8000);
 $('fs').onclick=()=>{const e=document.documentElement;document.fullscreenElement?document.exitFullscreen():e.requestFullscreen&&e.requestFullscreen()};
 $('nr').onclick=()=>{location.href=baseURL()}}
function celebrate(){const cr=$('credit');if(cr)cr.classList.add('show');const c=$('conf');const cols=['#e74c3c','#f1c40f','#2ecc71','#3498db','#9b59b6','#e67e22'];for(let i=0;i<120;i++){const p=document.createElement('i');p.style.left=Math.random()*100+'%';p.style.background=cols[i%cols.length];p.style.animationDelay=Math.random()*1.5+'s';p.style.animationDuration=(2.5+Math.random()*2)+'s';c.appendChild(p)}
  document.querySelectorAll('.pz .who').forEach(w=>w.style.opacity=0)}
/* ---------- Schüler ---------- */
function viewStudent(){const T=transport(ROOM);let st=LS.get('gwp-cache-'+ROOM);const mine=new Set(LS.get('gwp-mine-'+ROOM)||[]);
 /* richtig gelöst, Nummer des Puzzleteils noch nicht eingegeben */const ready=new Set(LS.get('gwp-ready-'+ROOM)||[]);let rv='',shown=null;
 const tries={},vals={};let extra=LS.get('gwp-extra-'+ROOM)||[];let me=localStorage.getItem('gwp-me-'+ROOM);
 const save=()=>{LS.set('gwp-mine-'+ROOM,[...mine]);LS.set('gwp-ready-'+ROOM,[...ready]);LS.set('gwp-extra-'+ROOM,extra)};
 const resend=()=>{if(!st||!me)return;for(const t of mine)if(st.solved[t]===undefined)T.send('solve',{tile:t,student:me});if(THEME&&THEME.paint)for(const p of LS.get(brushKey(st,me))||[])if(!(st.painted||{})[st.names.indexOf(me)+'|'+p])T.send('paint',{student:me,post:p})};
 const render=()=>{if(st&&st.lang)LANG=st.lang;document.documentElement.lang=LANG;document.querySelectorAll('.task[data-t] .ai').forEach(i=>vals[i.closest('.task').dataset.t]=i.value);
  if(!st){$('app').innerHTML='<div class="center card"><h1>Mathe-Puzzle '+dot(T.status)+'</h1><p>'+L('connect')+' ('+esc(ROOM)+')</p><p class="small">'+L('needb')+'</p></div>';return}
  setGeom(st);const map=assign(st.names,st.seed);
  if(!me||!map[me]){$('app').innerHTML=`<div class="center card"><h1>Mathe-Puzzle</h1><p>${THEME.paint?PT('pickg'):L('pick')}</p><div class="names">${st.names.map(n=>'<button class="nb" data-n="'+esc(n)+'">'+esc(n)+(THEME.paint&&memOf(st,n).length?'<small>'+esc(memOf(st,n).join(', '))+'</small>':'')+'</button>').join('')}</div>${THEME.paint?'<p class="small" style="margin-top:26px"><a href="?r='+esc(ROOM)+'#lehrer" id="tl">'+esc(PT('tview'))+'</a></p>':''}</div>`;if($('tl'))$('tl').onclick=()=>setTimeout(()=>location.reload(),0);
   document.querySelectorAll('.nb').forEach(b=>b.onclick=()=>{me=b.dataset.n;localStorage.setItem('gwp-me-'+ROOM,me);if(THEME.paint)T.send('join',{student:me});render()});return}
  if(THEME.paint)return paintStudent({st,me,map,mine,T,save,render,leave:()=>{me=null;localStorage.removeItem('gwp-me-'+ROOM);render()}});
  const my=map[me],isS=t=>st.solved[t]!==undefined,done=my.filter(isS).length;
  const open0=[...Array(NT).keys()].filter(t=>!isS(t)&&!my.includes(t)&&!extra.includes(t));const BO=bonusOf(st.seed);/* nur freie Bonusteile, nie Kacheln anderer */const open=open0.filter(t=>BO.has(t)).sort((a,b)=>a-b);
  $('app').innerHTML=`<div class="stud"><header><b>${esc(me)}</b> ${dot(T.status)} <span class="small">· ${esc(st.title||'Runde '+ROOM)} · <a href="#" id="sw">${L('switchn')}</a></span></header>
   <p>${L('mine',{d:done,m:my.length,instr:((THEME.instr[LANG]||THEME.instr.de)).split('{ex}').join(THEME.ex||'')})}</p>
   <div class="steps">${[...my,...extra].map(t=>'<i class="'+(isS(t)?'f':mine.has(t)?'p':'')+'"></i>').join('')}</div>
   <div id="tasks"></div>
   ${done===my.length?`<div class="help"><h3>${L('done')}</h3>${open.length?'<p>'+L('openl')+'</p><div class="names">'+open.slice(0,12).map(t=>'<button class="xb" data-t="'+t+'">★ '+L('tile')+' '+(t+1)+'</button>').join('')+'</div>':''}<p class="helpme">${L('none')}</p></div>`:''}</div>`;
  $('sw').onclick=e=>{e.preventDefault();me=null;localStorage.removeItem('gwp-me-'+ROOM);render()};
  document.querySelectorAll('.xb').forEach(b=>b.onclick=()=>{extra.push(+b.dataset.t);save();render()});
  const box=$('tasks');const ALL=[...my,...extra];const cur=shown!==null?shown:ALL.find(t=>!isS(t)&&!mine.has(t));
  if(cur!==undefined&&(shown!==null||ready.has(cur))){const t=cur,n=t+1,d=document.createElement('div');d.className='task rev';
   d.innerHTML='<h2>'+PT('rvt')+'</h2><p>'+PT(shown===null?'rvp':'rvd',LANG,{n})+'</p><div class="rpc'+(shown===null?'':' open')+'">'+pieceSVG(st,t,shown!==null)+'</div>'+(shown===null?'<input class="ri" inputmode="none" autocomplete="off" aria-label="'+PT('rvn')+'" placeholder="'+PT('rvn')+'"><div class="pad p3">'+['7','8','9','4','5','6','1','2','3','⌫','0'].map(k=>'<button data-k="'+k+'">'+k+'</button>').join('')+'</div><button class="pri rvb">'+PT('rvb')+'</button><div class="fb" aria-live="polite"></div>':'');
   box.appendChild(d);if(shown!==null)return;const inp=d.querySelector('.ri');inp.value=rv;inp.oninput=()=>rv=inp.value;
   d.querySelectorAll('.pad button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;inp.value=k==='⌫'?inp.value.slice(0,-1):(inp.value+k).slice(0,3);rv=inp.value});
   const go=()=>{if(inp.value.trim()!==String(n)){const f=d.querySelector('.fb');f.className='fb bad';f.textContent=PT('rvw',LANG,{n});return}
    rv='';ready.delete(t);mine.add(t);save();shown=t;T.send('solve',{tile:t,student:me});render();setTimeout(()=>{shown=null;render()},3000)};
   d.querySelector('.rvb').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter')go()};return}
  for(const t of ALL){if(t!==cur)continue;const Tk=genTask(st.seed,t,st.names.length),ok=isS(t),pend=!ok&&mine.has(t);const d=document.createElement('div');d.className='task'+(ok?' ok':'');d.dataset.t=t;
   const bp=pieceStyle(st,t,200);
   d.innerHTML=`<div class="th"><span class="tn">${L('step',{i:ALL.indexOf(t)+1,n:ALL.length})} · ${L('tile')} ${t+1}</span>${ok?'<span class="okb">'+L('solved')+(st.solved[t]!==me?' '+L('by')+' '+esc(st.solved[t]):'')+'</span>':pend?'<span class="okb">'+L('pend')+'</span>':''}</div>
    <div class="tex">${K(Tk.tex+(ok||pend?'='+(THEME.ansTex||ansTex)(Tk.ans):''),true)}</div>
    ${ok?`<div class="piece" style="${bp}"></div>`:pend?'':`<div class="inp"><input class="ai" inputmode="none" autocomplete="off" placeholder="${L('res')}"><div class="pad">${(THEME.keys||['7','8','9','/','4','5','6','−','1','2','3','.','0','⌫']).map(k=>'<button data-k="'+k+'">'+k+'</button>').join('')}</div><button class="pri chk">${L('check')}</button><div class="fb"></div></div>`}`;
   box.appendChild(d);if(ok||pend)continue;
   const inp=d.querySelector('.ai'),fb=d.querySelector('.fb');if(vals[t])inp.value=vals[t];
   d.querySelectorAll('.pad button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='⌫')inp.value=inp.value.slice(0,-1);else if(/∞|[a-z]/i.test(k))inp.value=k;else{if(/∞|[a-z]/i.test(inp.value))inp.value='';inp.value+=k}});
   const check=()=>{const v=(THEME.parse||parseAns)(inp.value);if(!THEME.allowUnreduced&&unreduced(inp.value)){fb.className='fb bad';fb.textContent=L('reduce');return}if(typeof v==='number'&&isNaN(v)){fb.className='fb bad';fb.textContent=(THEME.invalid&&(THEME.invalid[LANG]||THEME.invalid.de))||L('invalid');return}
    if((THEME.same||same)(v,Tk.ans)){ready.add(t);save();fb.className='fb good';fb.textContent=L('right');setTimeout(render,700)}
    else{tries[t]=(tries[t]||0)+1;fb.className='fb bad';fb.innerHTML=L('wrong')+(tries[t]>=2?'<br><b>'+L('tip')+'</b> '+esc(Tk.hint):'')+(tries[t]>=4?'<br>'+L('app'):'')}};
   d.querySelector('.chk').onclick=check;inp.onkeydown=e=>{if(e.key==='Enter')check()}}};
 T.on('state',p=>{if(!p||!Array.isArray(p.names))return;const first=!st;const before=st?JSON.stringify(st.solved)+JSON.stringify(st.painted)+st.lang+st.k+st.types+st.theme:'';st={k:Number.isInteger(p.k)&&p.k>0&&p.k<=20?p.k:null,theme:THEMES[p.theme]?p.theme:DEFAULT_THEME,types:Array.isArray(p.types)?p.types:null,names:p.names,seed:p.seed,klasse:p.klasse,lang:['de','it','en'].includes(p.lang)?p.lang:'de',title:typeof p.title==='string'?p.title.slice(0,80):'',img:validImg(p.img)?p.img:null,members:Array.isArray(p.members)?p.members:null,painted:p.painted||{},solved:p.solved||{}};LS.set('gwp-cache-'+ROOM,st);
   resend();if(first||before!==JSON.stringify(st.solved)+JSON.stringify(st.painted)+st.lang+st.k+st.types+st.theme)render()});
 T.on('_status',()=>{T.send('hello',{});render()});
 setInterval(()=>{if(!st)T.send('hello',{});else resend()},3000);
 render()}
/* ---------- Gemälde-Modus (THEME.paint): Gruppen färben ein graues Gemälde ---------- */
const PTX={
 rvt:['Richtig!','Giusto!','Correct!'],rvp:['Schau zur Tafel und gib die Nummer <b>{n}</b> ein: So deckst du dein Puzzleteil auf.','Guarda alla lavagna e digita il numero <b>{n}</b>: così scopri la tua tessera.','Look at the board and type the number <b>{n}</b>: this reveals your piece.'],rvn:['Nummer','Numero','Number'],rvb:['Aufdecken','Scopri','Reveal'],rvw:['Dein Puzzleteil hat die Nummer {n}.','La tua tessera ha il numero {n}.','Your piece has the number {n}.'],rvd:['Schau zur Tafel: Dein Puzzleteil {n} wird aufgedeckt!','Guarda alla lavagna: la tua tessera {n} si scopre!','Look at the board: your piece {n} is being revealed!'],
 bravo:['Bravo!','Bravi!','Well done!'],brush:['Posten {p} ist gelöst. Schaut zur Tafel und tippt auf den Pinsel: So färbt ihr einen Teil des Gemäldes.','Il posto {p} è risolto. Guardate alla lavagna e toccate il pennello: così colorate una parte del dipinto.','Station {p} is solved. Look at the board and tap the brush: this colours a part of the painting.'],brushb:['Pinsel: Teil des Gemäldes färben','Pennello: colorare una parte del dipinto','Brush: colour a part of the painting'],painted:['Schaut zur Tafel: Euer Teil wird farbig!','Guardate alla lavagna: la vostra parte si colora!','Look at the board: your part is being coloured!'],tobrush:['Pinsel noch nicht angetippt','pennello non ancora toccato','brush not tapped yet'],paintn:['Ausmalen','Colora','Colour it'],
 s1:['Spielart','Tipo di gioco','Type of game'],s6:['Angaben zur Runde','Dati della partita','Details of the round'],
 m_puzzle:['Puzzle aufdecken','Scoprire il puzzle','Reveal the puzzle'],d_puzzle:['Alle lösen eigene Aufgaben. Jede richtige Antwort deckt ein Puzzleteil auf.','Ognuno risolve i propri esercizi. Ogni risposta giusta scopre una tessera.','Everyone solves their own tasks. Each correct answer reveals a piece.'],
 m_paint:['Bild ausmalen','Colorare il dipinto','Colour the painting'],d_paint:['Gruppen lösen Aufgaben an Posten. Nach jedem Posten färben sie mit dem Pinsel einen Teil des grauen Gemäldes.','I gruppi risolvono esercizi a posti. Dopo ogni posto colorano con il pennello una parte del dipinto grigio.','Groups solve tasks at stations. After each station they colour a part of the grey painting with the brush.'],
 ptv:['Lehreransicht: QR-Code mit dem Handy scannen, unten «Lehreransicht» wählen und PIN eingeben.','Vista docente: scansioni il QR-Code con il telefono, scelga in basso «Vista docente» e inserisca il PIN.','Teacher view: scan the QR code with your phone, choose «Teacher view» at the bottom and enter the PIN.'],rph:['z. B. Repetition Funktionen','p. es. Ripasso funzioni','e.g. Review: functions'],
 pin:['PIN Lehreransicht','PIN docente','Teacher PIN'],gsize:['Personen pro Gruppe','Persone per gruppo','People per group'],redraw:['Neu auslosen','Estrai di nuovo','Draw again'],gsum:['{N} Personen in {G} Gruppen ({S}).','{N} persone in {G} gruppi ({S}).','{N} people in {G} groups ({S}).'],swap:['Zwei Personen tauschen: nacheinander auf beide Namen tippen.','Per scambiare due persone: tocchi un nome e poi l’altro.','To swap two people: tap one name, then the other.'],go:['Los geht’s','Si comincia','Let’s go'],showg:['Gruppen zeigen','Mostra i gruppi','Show the groups'],pinl:['PIN für die Lehreransicht','PIN per la vista docente','PIN for the teacher view'],
 grp:['Gruppe','Gruppo','Group'],gnames:['Klassenliste (ein Name pro Zeile, Vornamen genügen). Wer fehlt, wird einfach gelöscht:','Lista della classe (un nome per riga, bastano i nomi). Chi è assente si cancella semplicemente:','Class list (one name per line, first names are enough). Simply delete anyone who is absent:'],
 pinfo:['{N} Gruppen × {K} Posten = {T} Bildteile, danach 3 gemeinsame Schlussfragen für die Mitte des Gemäldes.','{N} gruppi × {K} posti = {T} parti del dipinto, poi 3 domande finali insieme per il centro del dipinto.','{N} groups × {K} stations = {T} parts of the painting, then 3 final questions together for the centre of the painting.'],
 pick:['Tipp: Wählen Sie ein Gemälde mit kräftigen Farben.','Consiglio: scelga un dipinto dai colori forti.','Tip: choose a painting with strong colours.'],max:['Höchstens 16 Gruppen: bitte grössere Gruppen wählen.','Al massimo 16 gruppi: scelga gruppi più grandi.','At most 16 groups: please choose larger groups.'],
 strokes:['{n} von {N} Bildteilen ausgemalt','{n} di {N} parti colorate','{n} of {N} parts coloured'],groups:['Gruppen','Gruppi','Groups'],
 tmode:['Lehrer-Modus (Gruppe antippen = nächste Aufgabe freischalten)','Modalità docente (toccare un gruppo = sbloccare l’esercizio successivo)','Teacher mode (tap a group = unlock its next task)'],unq:['Nächste Aufgabe von «{n}» freischalten?','Sbloccare il prossimo esercizio di «{n}»?','Unlock the next task of «{n}»?'],
 alld:['Alle Gruppen haben es geschafft!','Tutti i gruppi ce l’hanno fatta!','All groups have made it!'],mid:['Nur die Mitte des Gemäldes ist noch grau. Löst gemeinsam die drei Schlussfragen.','Solo il centro del dipinto è ancora grigio. Risolvete insieme le tre domande finali.','Only the centre of the painting is still grey. Solve the three final questions together.'],startf:['Schlussfragen starten','Inizia le domande finali','Start the final questions'],fq:['Schlussfrage {i} von 3','Domanda finale {i} di 3','Final question {i} of 3'],solve:['Auflösen','Mostra la soluzione','Show the answer'],sol:['Lösung','Soluzione','Answer'],next:['Weiter','Avanti','Next'],fin:['Das Gemälde ist fertig!','Il dipinto è completo!','The painting is complete!'],
 pickg:['Wählt eure Gruppe:','Scegliete il vostro gruppo:','Choose your group:'],tview:['Lehreransicht','Vista docente','Teacher view'],swg:['Gruppe wechseln','Cambia gruppo','Change group'],
 post:['Posten {p}','Posto {p}','Station {p}'],
 good:['Richtig!','Giusto!','Correct!'],bad:['Noch nicht richtig.','Non ancora giusto.','Not correct yet.'],newn:['Neue Aufgabe dieser Art: Versucht es nochmals.','Nuovo esercizio dello stesso tipo: riprovate.','A new task of this kind: try again.'],
 ready:['Eure Gruppe ist fertig!','Il vostro gruppo ha finito!','Your group has finished!'],helpg:['Schaut am Beamer, welche Gruppe noch arbeitet, und helft ihr: erklären, aber nicht selber tippen. Das Gemälde wird nur fertig, wenn alle fertig sind.','Guardate al Beamer quale gruppo sta ancora lavorando e aiutatelo: spiegate, ma senza digitare. Il dipinto è completo solo quando hanno finito tutti.','Look at the projector to see which group is still working and help them: explain, but do not type. The painting is only complete when everyone has finished.'],look:['Schaut jetzt alle zum Beamer.','Ora guardate tutti il Beamer.','Now everyone look at the projector.'],
 enter:['PIN eingeben','Inserisca il PIN','Enter the PIN'],ok:['Öffnen','Apri','Open'],wpin:['Falsche PIN.','PIN errato.','Wrong PIN.'],wait:['Warte auf den Beamer …','In attesa del Beamer …','Waiting for the projector …'],notyet:['noch nicht verbunden','non ancora collegato','not connected yet'],since:['seit {m} min','da {m} min','for {m} min'],unl:['Freischalten','Sblocca','Unlock'],done:['fertig','finito','finished'],slow:['Gelb: seit mindestens 4 Minuten bei derselben Aufgabe. Nur Sie sehen das.','Giallo: fermo da almeno 4 minuti sullo stesso esercizio. Lo vede solo Lei.','Yellow: on the same task for at least 4 minutes. Only you can see this.']};
const PT=(k,lg,v)=>{const a=PTX[k];let s=a[{de:0,it:1,en:2}[lg||LANG]||0];for(const x in v||{})s=s.split('{'+x+'}').join(v[x]);return s};
/* Posten und Buchstabe aus der Aufgabenfolge */
const postOf=k=>THEME.plan.findIndex(P=>P.includes(THEME.types[k])),letterOf=k=>'abcdef'[THEME.plan[postOf(k)].indexOf(THEME.types[k])],lastOf=k=>k+1<THEME.types.length&&postOf(k+1)!==postOf(k);
const posOf=st=>{const order=shuffle([...Array(NT).keys()],rng(st.seed+99)),P=[];order.forEach((t,i)=>P[t]=i);return{order,info:t=>{const p=P[t],N=st.names.length;return p>=NA?{fin:p-NA,type:THEME.finale[p-NA]}:{g:p%N,k:Math.floor(p/N),type:THEME.types[Math.floor(p/N)]}}}};
const MAXG=16;
const brushKey=(st,me)=>'gwp-brush-'+ROOM+'-'+st.seed+'-'+me;
/* Pinsel: Holzstiel, Metallzwinge, Borsten mit Farbe; darunter der Farbstrich */
const BRUSH=(()=>{let h='';for(let i=-11;i<=11;i++){const x=i*1.9,e=i*i*.16;h+='<path d="M'+x+' 60Q'+(x*1.5).toFixed(1)+' 88 '+(x*.55).toFixed(1)+' '+(122-e).toFixed(1)+'" stroke="'+['#6b4423','#8a5a30','#a87443'][(i+12)%3]+'" stroke-width="1.6" fill="none"/>'}
 const st=(d,w,c,o)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" opacity="'+o+'"/>';
 return'<svg viewBox="0 0 260 260" aria-hidden="true"><defs><linearGradient id="bw" x1="0" x2="1"><stop offset="0" stop-color="#8c2f1b"/><stop offset=".3" stop-color="#e0764a"/><stop offset=".45" stop-color="#f3a27c"/><stop offset=".6" stop-color="#c8512c"/><stop offset="1" stop-color="#74230f"/></linearGradient><linearGradient id="bm" x1="0" x2="1"><stop offset="0" stop-color="#7d8894"/><stop offset=".28" stop-color="#eef3f7"/><stop offset=".5" stop-color="#b3bec9"/><stop offset=".72" stop-color="#f7fafc"/><stop offset="1" stop-color="#6c7783"/></linearGradient><linearGradient id="bp" x1="0" x2="1"><stop offset="0" stop-color="#123f80"/><stop offset=".4" stop-color="#3f8ae0"/><stop offset=".6" stop-color="#2468bd"/><stop offset="1" stop-color="#0d2f63"/></linearGradient></defs>'
 +'<g class="bs">'+st('M34 214C70 190 92 232 130 212S192 204 226 216',26,'#1f5fb0',1)+st('M38 206C72 184 94 224 130 204S190 197 220 208',5,'#6fb0f2',.8)+st('M40 222C74 200 94 240 132 220S190 213 218 223',4,'#123f80',.7)+'</g>'
 +'<g class="bb"><g transform="translate(112 92) rotate(32)"><path d="M-9 -2C-12 -40 -8 -84 -4 -112Q0 -122 4 -112C8 -84 12 -40 9 -2Z" fill="url(#bw)"/><path d="M-3.4 -106Q0 -120 3.4 -106L3.9 -94H-3.9Z" fill="#f4e3c3"/><path d="M-10 -4H10L15 62H-15Z" fill="url(#bm)"/><path d="M-11 8H11M-11.6 14H11.6M-14 50H14" stroke="#5d6873" stroke-width="1.6"/><path d="M-15 60C-24 84 -17 104 0 124C17 104 24 84 15 60Z" fill="#9a683a"/>'+h+'<path d="M-19 84C-15 91 -11 83 -6 89S3 84 8 90S15 84 19 85C19 98 12 112 0 126C-12 112 -19 98 -19 84Z" fill="url(#bp)"/><path d="M-9 94C-9 103 -5 110 -1 115" stroke="#9fd0ff" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>'
 +'<g class="bd" fill="#1f5fb0"><circle cx="52" cy="180" r="5"/><circle cx="206" cy="186" r="6.5"/><circle cx="222" cy="172" r="3.5"/><circle cx="36" cy="192" r="3"/></g></svg>'})();
/* Symbol für «Bild ausmalen»: graue Landschaft, links schon farbig */
function paintSVG(){const sc=(a,b,c,d)=>'<rect width="160" height="110" fill="'+a+'"/><circle cx="118" cy="28" r="13" fill="'+b+'"/><path d="M0 74Q40 34 84 66T160 52V110H0Z" fill="'+c+'"/><path d="M0 92Q50 70 100 88T160 82V110H0Z" fill="'+d+'"/>';
 return'<svg viewBox="-4 -4 168 118" aria-hidden="true"><defs><clipPath id="pcl"><path d="M0 0H98Q86 14 100 26T84 50T98 74T80 96L86 110H0Z"/></clipPath><clipPath id="pfr"><rect width="160" height="110" rx="5"/></clipPath></defs><g clip-path="url(#pfr)">'+sc('#d4d4d4','#ececec','#a2a2a2','#858585')+'<g clip-path="url(#pcl)">'+sc('#8fc1ea','#ffd34d','#4f8f5b','#e3b23c')+'</g></g><rect x="-1" y="-1" width="162" height="112" rx="6" fill="none" stroke="#8a6a3b" stroke-width="5"/></svg>'}
/* Gruppengrössen: möglichst die gewünschte Grösse, Unterschied höchstens 1, nie jemand allein */
function splitGroups(A,size){const N=A.length;let g=Math.max(1,Math.round(N/size));while(g>1&&Math.floor(N/g)<2)g--;const q=Math.floor(N/g),r=N%g,out=[];let p=0;for(let i=0;i<g;i++){const k=q+(i<r?1:0);out.push(A.slice(p,p+k));p+=k}return out}
const memOf=(st,n)=>{const m=Array.isArray(st.members)?st.members[st.names.indexOf(n)]:null;return Array.isArray(m)?m.map(x=>String(x).slice(0,40)):[]};
/* Maler: teilt das Bild in organische Flächen; die Schlussfragen liegen in der Mitte */
function makePainter(cv,img,seed,tiles,finals){const W=480,H=360,R=rng(seed*13+7),n=tiles.length;cv.width=1440;cv.height=1080;const g=cv.getContext('2d'),mc=document.createElement('canvas');mc.width=W;mc.height=H;const mg=mc.getContext('2d'),md=mg.createImageData(W,H);
 const cx=W*.5,cy=H*.52,rx=W*.17,ry=H*.21;const inC=(x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2<1;
 let P=[];while(P.length<n){const x=R()*W,y=R()*H;if(!inC(x,y))P.push([x,y])}
 for(let it=0;it<8;it++){const S=P.map(()=>[0,0,0]);for(let y=3;y<H;y+=6)for(let x=3;x<W;x+=6){if(inC(x,y))continue;let b=0,bd=1e9;for(let i=0;i<n;i++){const d=(P[i][0]-x)**2+(P[i][1]-y)**2;if(d<bd){bd=d;b=i}}S[b][0]+=x;S[b][1]+=y;S[b][2]++}P=P.map((p,i)=>S[i][2]?[S[i][0]/S[i][2],S[i][1]/S[i][2]]:p)}
 const a=R()*6,b=R()*6,c=R()*6,J=[...Array(H+80)].map(()=>(R()-.5)*16),lab=new Uint16Array(W*H),ids=[...tiles,...finals],M=ids.map(()=>({px:[],x:0,y:0})),ang=ids.map(()=>(R()-.5)*1.1);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const j=J[Math.max(0,Math.round(y+x*.12))]||0;const X=x+5*Math.sin(y*.08+a)+3*Math.sin(x*.06+y*.13+b)+j,Y=y+4*Math.sin(x*.07+c);let l=0;
  if(inC(X,Y)){const w=(Math.atan2(Y-cy,X-cx)+Math.PI*2.5)%(Math.PI*2);l=n+Math.min(finals.length-1,Math.floor(w/(Math.PI*2)*finals.length))}
  else{let bd=1e9;for(let i=0;i<n;i++){const dx=P[i][0]-X,dy=P[i][1]-Y,d=dx*dx+dy*dy;if(d<bd){bd=d;l=i}}}
  lab[y*W+x]=l;const m=M[l];m.px.push(y*W+x);m.x+=x;m.y+=y}
 const ph=new Float32Array(W*H);M.forEach((m,i)=>{if(!m.px.length)return;m.x/=m.px.length;m.y/=m.px.length;const ca=Math.cos(ang[i]),sa=Math.sin(ang[i]);let lo=1e9,hi=-1e9;for(const q of m.px){const v=(q%W)*ca+((q/W)|0)*sa;ph[q]=v;if(v<lo)lo=v;if(v>hi)hi=v}
  const B=[...Array(64)].map(()=>R());for(const q of m.px){const u=-(q%W)*sa+((q/W)|0)*ca;ph[q]=(ph[q]-lo)/(hi-lo||1)*.75+B[((u*.9)|0)&63]*.25}});
 const act=new Map(),full=new Set();let raf=0;
 const put=(i,t)=>{for(const q of M[i].px)md.data[q*4+3]=255*Math.max(0,Math.min(1,(t*1.25-ph[q])/.2))};
 const draw=()=>{mg.putImageData(md,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,1440,1080);if(!img.naturalWidth)return;g.imageSmoothingEnabled=true;g.drawImage(mc,0,0,1440,1080);g.globalCompositeOperation='source-in';const iw=img.naturalWidth,ih=img.naturalHeight,s=Math.max(1440/iw,1080/ih);g.drawImage(img,(1440-iw*s)/2,(1080-ih*s)/2,iw*s,ih*s)};
 const loop=now=>{for(const[i,t0]of act){const t=Math.min(1,(now-t0)/1800);put(i,t);if(t>=1)act.delete(i)}draw();raf=act.size?requestAnimationFrame(loop):0};
 return{draw,open(tile,anim){const i=ids.indexOf(tile);if(i<0||full.has(i))return;full.add(i);if(anim){act.set(i,performance.now());if(!raf)raf=requestAnimationFrame(loop)}else put(i,1)},at(tile){const m=M[ids.indexOf(tile)];return[100*m.x/W,100*m.y/H]}}}
function paintBeamer(st){const map=assign(st.names,st.seed),{order,info}=posOf(st),finals=order.slice(NA),K3=THEME.k;LANG=st.lang||'de';document.documentElement.lang=LANG;document.body.classList.add('bm');const url=baseURL()+'?r='+ROOM,T=transport(ROOM),keep=()=>LS.set('gwp-state-'+ROOM,st);st.last=st.last||{};
 const src=validImg(st.img)?imgBig(st.img):imgURL(st),alt=imgURL(st);
 $('app').innerHTML=`<div class="beamer paint"><div class="board"><div class="gray"><img src="${esc(src)}" alt="" id="bimg"></div><canvas id="pc"></canvas><div id="tags"></div><div id="gshow" hidden></div><div id="conf"></div><div id="credit">${validImg(st.img)?'<b class="ct">'+esc(st.img.title)+'</b><span>'+esc([st.img.artist,st.img.date].filter(Boolean).join(', '))+'</span><span class="cm">'+esc(L('held'))+' '+esc(museumOf(st.img))+'</span>':''}</div></div>
 <aside><div id="side"><h2>${esc(st.title||'Mathe-Puzzle')} <span id="cs"></span></h2><div class="qrow"><div id="qr" class="qr"></div><p>${L('code')}:<br><b class="code">${esc(ROOM)}</b></p></div><p class="url">${esc(url)}</p>
 <div class="prog"><div id="pbar"></div></div><p id="ptxt"></p><h3>${PT('groups')}</h3><div id="pers" class="pers"></div>
 <p class="small"><label><input type="checkbox" id="tm"> ${PT('tmode')}</label></p></div><div id="fbox" hidden></div>
 <p class="small">${st.members?'<button id="sg">'+PT('showg')+'</button> ':''}<button id="fs">${L('full')}</button> <button id="nr">${L('newr')}</button></p><p class="auth">${esc(L('author'))}</p></aside></div>`;
 try{const q=qrcode(0,'M');q.addData(url);q.make();$('qr').innerHTML=q.createSvgTag({cellSize:5,margin:2,scalable:true})}catch(e){}
 const col=new Image(),NP=THEME.plan.length,units=st.names.flatMap((_,g)=>THEME.plan.map((_,p)=>g+'|'+p)),PA=makePainter($('pc'),col,st.seed,units,finals);st.painted=st.painted||{};
 col.onload=()=>PA.draw();col.onerror=()=>{if(col.dataset.f)return;col.dataset.f=1;col.src=alt;$('bimg').src=alt};
 const isS=t=>st.solved[t]!==undefined,cnt=()=>Object.keys(st.solved).length,cntP=()=>units.filter(u=>st.painted[u]).length+finals.filter(isS).length,unitDone=(g,p)=>map[st.names[g]].every((t,k)=>postOf(k)!==p||isS(t)),left=()=>units.filter(u=>!st.painted[u]).length,nextOf=n=>(map[n]||[]).find(t=>!isS(t));
 const pub=()=>{const now=Date.now(),age={};for(const n in st.last)age[n]=now-st.last[n];T.send('state',{theme:st.theme,k:K3,types:st.types,names:st.names,seed:st.seed,klasse:st.klasse,title:st.title||'',lang:LANG,img:st.img||null,solved:st.solved,painted:st.painted,members:st.members||null,age})};
 const groupsOn=on=>{const g=$('gshow');g.hidden=!on;if(on){g.innerHTML='<div class="gcards">'+st.names.map(n=>'<div class="gc"><b>'+esc(n)+'</b>'+memOf(st,n).map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>').join('')+'</div><button class="pri" id="gok">'+PT('go')+'</button>';g.classList.toggle('many',st.names.length>9);$('gok').onclick=()=>groupsOn(false)}};
 let lastG=null;
 const upd=()=>{const nu=units.length+finals.length;$('pbar').style.width=100*cntP()/nu+'%';$('ptxt').textContent=PT('strokes',LANG,{n:cntP(),N:nu});
  $('pers').innerHTML=st.names.map((n,i)=>{const ts=map[n],k=ts.filter(isS).length;return'<div class="pr'+(k===ts.length?' fin':'')+(n===lastG?' now':'')+'" data-i="'+i+'"><span class="pn">'+esc(n)+'</span><span class="pb">'+ts.map((t,j)=>'<i class="'+(isS(t)?'f':'')+(lastOf(j)?' e':'')+'"></i>').join('')+'</span></div>'}).join('')};
 const tag=(t,who)=>{const[x,y]=PA.at(t),d=document.createElement('div');d.className='tag';d.textContent=who;d.style.left=Math.max(8,Math.min(92,x))+'%';d.style.top=y+'%';$('tags').appendChild(d);setTimeout(()=>d.remove(),4200)};
 const solve=(t,who)=>{t=+t;if(!(t>=0&&t<NT)||isS(t))return;st.solved[t]=String(who).slice(0,40);if(finals.includes(t)){PA.open(t,true);setTimeout(finale,2200)}keep();upd();pub()};
 const colour=(n,p)=>{const g=st.names.indexOf(n),u=g+'|'+p;if(g<0||!units.includes(u)||st.painted[u]||!unitDone(g,p))return;st.painted[u]=1;if(!$('gshow').hidden)groupsOn(false);lastG=n;PA.open(u,true);tag(u,n);keep();upd();pub();if(!left())setTimeout(finale,2600)};
 const solveG=(t,n)=>{if(!st.names.includes(n)||!map[n].includes(+t)||isS(+t))return;if(!$('gshow').hidden)groupsOn(false);st.last[n]=Date.now();lastG=n;solve(t,n)};
 /* Freischalten durch die Lehrperson: nächste Aufgabe; ist der Posten damit fertig, wird er gleich gefärbt */
 const openOf=n=>THEME.plan.findIndex((_,p)=>{const g=st.names.indexOf(n);return unitDone(g,p)&&!st.painted[g+'|'+p]});
 const unlock=n=>{let p=openOf(n);if(p<0){const t=nextOf(n);if(t===undefined)return;solveG(t,n);p=openOf(n)}if(p>=0)colour(n,p)};
 /* Schlussfragen: erst, wenn alle Gruppen fertig sind */
 let started=false;
 function finale(){if(left())return;const bx=$('fbox'),i=finals.findIndex(t=>!isS(t));$('side').hidden=true;bx.hidden=false;document.querySelector('.beamer').classList.add('fin');
  if(i<0){bx.innerHTML='<h2>'+PT('fin')+'</h2>';document.querySelector('.beamer').classList.remove('fin');if(!finale.done){finale.done=true;celebrate()}return}
  if(!started&&i===0){bx.innerHTML='<h2>'+PT('alld')+'</h2><p class="big">'+PT('mid')+'</p><button class="pri" id="sf">'+PT('startf')+'</button>';$('sf').onclick=()=>{started=true;finale()};return}
  const tk=THEME.task(st.seed,99,THEME.finale[i],0);bx.innerHTML='<h2>'+PT('fq',LANG,{i:i+1})+'</h2><div class="task ft"><div id="fu"></div><div class="fb"></div></div><button id="so">'+PT('solve')+'</button>';const fb=bx.querySelector('.fb');let over=false;
  const end=()=>{if(over)return;over=true;fb.className='fb good';fb.innerHTML=PT('sol')+': '+K(String(tk.ans));$('so').textContent=PT('next');$('so').className='pri';$('so').onclick=()=>{solve(finals[i],L('teacher'))};const c=bx.querySelector('.chk');if(c)c.disabled=true};
  THEME.ui($('fu'),tk,{store:{},save(){},ok:end,bad:x=>{fb.className='fb bad';fb.innerHTML=x||PT('bad')},note:x=>{fb.className='fb bad';fb.innerHTML=x}});$('so').onclick=end}
 for(const u of units)if(st.painted[u])PA.open(u,false);for(const t of finals)if(isS(t))PA.open(t,false);upd();col.src=src;
 $('pers').onclick=e=>{const d=e.target.closest('.pr');if(!d||!$('tm').checked)return;const n=st.names[d.dataset.i];if((nextOf(n)!==undefined||openOf(n)>=0)&&confirm(PT('unq',LANG,{n})))unlock(n)};
 let fails=0;const okPin=p=>{if(!st.pin||fails>20)return false;const ok=!!p&&String(p.pin)===String(st.pin);if(!ok)fails++;return ok};
 T.on('solve',p=>{if(p)solveG(p.tile,p.student)});T.on('paint',p=>{if(p)colour(p.student,+p.post)});T.on('hello',pub);T.on('join',p=>{if(p&&st.names.includes(p.student)&&!st.last[p.student]){st.last[p.student]=Date.now();keep();pub()}});
 T.on('tcheck',p=>{T.send('tres',{id:p&&p.id,ok:okPin(p)})});T.on('unlock',p=>{if(okPin(p)&&st.names.includes(p.student)&&(nextOf(p.student)??-1)===p.tile)unlock(p.student)});
 T.on('_status',v=>{$('cs').innerHTML=dot(v);if(v==='online'||v==='demo')pub()});setInterval(pub,8000);
 $('fs').onclick=()=>{const e=document.documentElement;document.fullscreenElement?document.exitFullscreen():e.requestFullscreen&&e.requestFullscreen()};$('nr').onclick=()=>{location.href=baseURL()};if($('sg')){$('sg').onclick=()=>groupsOn($('gshow').hidden);if(!cnt())groupsOn(true)}
 $('pers').classList.toggle('pdense',st.names.length>8);if(!left())finale()}
/* Gruppen-Gerät: die laufende Aufgabe bleibt stehen, auch wenn andere Gruppen etwas lösen */
function paintStudent({st,me,map,mine,T,save,render,leave}){const my=map[me],isS=t=>st.solved[t]!==undefined,{info}=posOf(st),ok=t=>isS(t)||mine.has(t),cur=my.find(t=>!ok(t)),rest=[...Array(NT).keys()].filter(t=>!info(t).type.startsWith('f')&&!isS(t)).length;
 const vk='gwp-var-'+ROOM+'-'+st.seed,V=LS.get(vk)||{},sk='gwp-log-'+ROOM+'-'+st.seed+'-'+me,store=LS.get(sk)||{};let box=document.querySelector('.pstud');
 if(!box||box.dataset.me!==me){$('app').innerHTML='<div class="stud pstud"><header><b>'+esc(me)+'</b>'+(memOf(st,me).length?': '+esc(memOf(st,me).join(', ')):'')+' <span id="sd"></span> <span class="small">· '+esc(st.title||ROOM)+' · <a href="#" id="sw">'+PT('swg')+'</a></span></header><div class="steps psteps"></div><div id="tasks"></div></div>';box=document.querySelector('.pstud');box.dataset.me=me;T.send('join',{student:me})}
 $('sw').onclick=e=>{e.preventDefault();leave()};$('sd').innerHTML=dot(T.status);
 box.querySelector('.psteps').innerHTML=my.map((t,i)=>'<i class="'+(isS(t)?'f':mine.has(t)?'p':'')+(lastOf(i)?' e':'')+'"></i>').join('');
 if(box.dataset.hold)return;/* Lösung wird noch angeschaut */
 /* Posten fertig: zuerst mit dem Pinsel färben, dann weiter */
 const bk=brushKey(st,me),BR=LS.get(bk)||[],gi=st.names.indexOf(me),bp=THEME.plan.findIndex((_,p)=>!BR.includes(p)&&!(st.painted||{})[gi+'|'+p]&&my.every((t,k)=>postOf(k)!==p||ok(t)));
 if(bp>=0){const bkey='brush'+bp;if(box.dataset.key===bkey)return;box.dataset.key=bkey;$('tasks').innerHTML='<div class="task brush"><h2>'+PT('bravo')+'</h2><p>'+PT('brush',LANG,{p:bp+1})+'</p><button id="bru" aria-label="'+PT('brushb')+'">'+BRUSH+'</button></div>';window.scrollTo(0,0);
  $('bru').onclick=()=>{const b=$('bru');if(b.disabled)return;b.disabled=true;b.classList.add('go');BR.push(bp);LS.set(bk,BR);box.dataset.hold='1';T.send('paint',{student:me,post:bp});document.querySelector('.brush p').textContent=PT('painted');setTimeout(()=>{delete box.dataset.hold;render()},3200)};return}
 const key=cur===undefined?'done'+(rest?1:0):cur+'|'+((V[cur]||{}).v||0);if(box.dataset.key===key)return;box.dataset.key=key;
 if(cur===undefined){$('tasks').innerHTML='<div class="help"><h3>'+PT('ready')+'</h3><p class="helpme">'+PT(rest?'helpg':'look')+'</p></div>';return}
 const I=info(cur),p=postOf(I.k),vv=V[cur]||{v:0,n:0},Tk=THEME.task(st.seed,I.g,I.type,vv.v),li={de:0,it:1,en:2}[LANG]||0;
 $('tasks').innerHTML='<div class="task" data-t="'+cur+'"><div class="th"><span class="tn">'+PT('post',LANG,{p:p+1})+': '+esc(THEME.posts[p][li])+' · '+letterOf(I.k)+')</span></div><div class="u"></div><div class="fb" aria-live="polite"></div></div>';
 const d=$('tasks').firstChild,fb=d.querySelector('.fb');if(vv.n){fb.className='fb bad';fb.innerHTML=(vv.v&&vv.n%2===0?PT('newn')+'<br>':'')+(Tk.hint?'<b>'+L('tip')+'</b> '+esc(Tk.hint):'')}
 let over=false;const wait=ms=>{const b=d.querySelector('.chk');if(b){b.disabled=true;setTimeout(()=>{if(!over)b.disabled=false},ms)}};
 THEME.ui(d.querySelector('.u'),Tk,{store,save:()=>LS.set(sk,store),note:x=>{fb.className='fb bad';fb.innerHTML=x},
  ok(txt){if(over)return;over=true;wait(0);mine.add(cur);save();fb.className='fb good';if(txt){box.dataset.hold='1';fb.innerHTML=txt+'<button class="pri nxt">'+PT('next')+'</button>';fb.querySelector('.nxt').onclick=()=>{delete box.dataset.hold;render()};T.send('solve',{tile:cur,student:me});return}T.send('solve',{tile:cur,student:me});fb.textContent=PT('good');box.dataset.key='';box.dataset.key=key;setTimeout(render,1000)},
  bad(x){if(over)return;const w=V[cur]=V[cur]||{v:0,n:0};w.n++;if(!Tk.fixed&&w.n%2===0){w.v++;over=true;fb.className='fb bad';fb.innerHTML=PT('bad');LS.set(vk,V);d.querySelector('.chk').disabled=true;setTimeout(render,1600);return}LS.set(vk,V);fb.className='fb bad';fb.innerHTML=(x||PT('bad'))+(Tk.hint?'<br><b>'+L('tip')+'</b> '+esc(Tk.hint):'');wait(4000)}});window.scrollTo(0,0)}
/* Lehreransicht auf dem Handy (mit PIN): wer ist wo, seit wann, freischalten */
function viewTeacher(){document.body.classList.add('thm');const T=transport(ROOM);let st=null,pin=sessionStorage.getItem('gwp-pin-'+ROOM)||'',auth=false,got=0,msg='';const id=Math.random().toString(36).slice(2);const ask=()=>{if(pin)T.send('tcheck',{pin,id})};
 const login=()=>{$('app').innerHTML='<div class="center card"><h1>'+PT('tview')+'</h1><p>'+PT('enter')+' ('+esc(ROOM)+')</p><div class="row"><input id="pi" inputmode="numeric" autocomplete="off" aria-label="PIN"><button class="pri" id="po">'+PT('ok')+'</button></div><p class="err" role="alert">'+msg+'</p></div>';$('po').onclick=()=>{pin=$('pi').value.trim();msg='';ask()};$('pi').onkeydown=e=>{if(e.key==='Enter')$('po').click()}};
 const draw=()=>{if(!auth)return;if(!st){$('app').innerHTML='<div class="center card"><h1>'+PT('tview')+'</h1><p>'+PT('wait')+'</p></div>';return}
  setGeom(st);const map=assign(st.names,st.seed),{info}=posOf(st),li={de:0,it:1,en:2}[LANG]||0,el=Date.now()-got;
  $('app').innerHTML='<div class="center card"><h1>'+PT('tview')+' '+dot(T.status)+'</h1>'+st.names.map((n,i)=>{const t=map[n].find(x=>st.solved[x]===undefined),a=st.age[n],mi=a===undefined?null:Math.floor((a+el)/6e4),I=t===undefined?null:info(t),ub=THEME.plan.findIndex((_,p)=>!(st.painted||{})[i+'|'+p]&&map[n].every((x,k)=>postOf(k)!==p||st.solved[x]!==undefined));
   return'<div class="rnd tg'+(I&&mi!==null&&mi>=4?' slow':'')+'"><div><b>'+esc(n)+'</b>'+(memOf(st,n).length?' <span class="small">'+esc(memOf(st,n).join(', '))+'</span>':'')+'<br><span class="small">'+(I?PT('post',LANG,{p:postOf(I.k)+1})+' '+letterOf(I.k)+') '+esc(THEME.posts[postOf(I.k)][li])+' · '+(mi===null?PT('notyet'):PT('since',LANG,{m:mi}))+(ub>=0?' · '+PT('tobrush'):''):ub>=0?PT('tobrush'):'✓ '+PT('done'))+'</span></div>'+(I||ub>=0?'<button class="ul" data-i="'+i+'" data-t="'+(I?t:-1)+'">'+PT(ub>=0?'paintn':'unl')+'</button>':'')+'</div>'}).join('')+'<p class="small">'+PT('slow')+'</p></div>';
  document.querySelectorAll('.ul').forEach(b=>b.onclick=()=>{const n=st.names[b.dataset.i];if(confirm(PT('unq',LANG,{n})))T.send('unlock',{pin,student:n,tile:+b.dataset.t})})};
 T.on('tres',p=>{if(!p||p.id!==id||auth)return;auth=!!p.ok;if(auth){sessionStorage.setItem('gwp-pin-'+ROOM,pin);draw()}else{pin='';msg=PT('wpin');login()}});
 T.on('state',p=>{if(!p||!Array.isArray(p.names)||!(THEMES[p.theme]||{}).paint)return;st={...p,solved:p.solved||{},age:p.age||{}};got=Date.now();const l=LANG;LANG=['de','it','en'].includes(p.lang)?p.lang:'de';if(!auth&&l!==LANG&&!pin)login();draw()});
 T.on('_status',v=>{if(v==='online'||v==='demo'){T.send('hello',{});ask()}});setInterval(draw,15000);login()}
/* ---------- Start ---------- */
function main(){
 if(!ROOM){viewStart();return}
 if(location.hash==='#beamer')viewBeamer();else if(location.hash==='#lehrer')viewTeacher();else viewStudent()}
main();
