/* ============ Mathe-Puzzle ============ */
let COLS=8,ROWS=6,NT=COLS*ROWS,NA=NT,TSEL=null;/* NA = zugeteilte Kacheln, Rest = Bonus */
const MAXT=200;
function gridFor(T){let best=null;for(let r=1;r<=16;r++){const c=Math.ceil(T/r);if(c>20)continue;const w=c*r-T,sc=Math.abs(Math.log((c/r)/(4/3)))*3+w/T;if(!best||sc<best.sc)best={c,r,sc}}return best}
function setGeom(st){setTheme(st&&st.theme);if(st&&st.k&&Array.isArray(st.types)&&st.types.length){const T=Math.min(MAXT,st.names.length*st.k);const g=gridFor(T);COLS=g.c;ROWS=g.r;NT=COLS*ROWS;NA=T;TSEL=st.types.filter(x=>allT().includes(x));if(!TSEL.length)TSEL=THEME.types.slice()}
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
 connect:'Verbinde mit dem Beamer …',needb:'Die Lehrperson muss die Runde am Beamer geöffnet haben.',pick:'Wählen Sie Ihren Namen:',switchn:'Name wechseln',
 mine:'Ihre Kacheln: <b>{d} von {m}</b> gelöst. {instr}',done:'Fertig!',openl:'Es gibt noch freie Bonusteile. Übernehmen Sie eines:',none:'Schauen Sie am Beamer, wer noch nicht fertig ist, und helfen Sie dieser Person direkt an ihrem Platz.',
 solved:'✓ aufgedeckt',by:'von',pend:'✓ richtig, wird übermittelt …',res:'Resultat',check:'Prüfen',invalid:'Bitte eine Zahl, einen Bruch oder ±∞ eingeben.',right:'Richtig! Ihre Kachel wird aufgedeckt …',wrong:'Falsch. Versuchen Sie es nochmals.',tip:'Tipp:',app:'Kontrollieren Sie Ihre Rechnung mit der Analysis-App (Rechenschritte).',},
it:{reduce:'Semplifichi completamente la frazione (p. es. 2/3 invece di 4/6, 2 invece di 4/2).',author:'Autore: Amedeo Primo · creato con Claude · 2027',held:'Conservato presso:',step:'Esercizio {i} di {n}',bonus:'Bonus',prog:'Avanzamento',code:'Codice',shown:'{n} di {N} tessere scoperte',last:'Risolte di recente',tile:'Tessera',teach:'Modalità docente (toccare una tessera = scoprirla)',full:'⛶ Schermo intero',newr:'Nuova partita',reveal:'Scoprire la tessera {n}?',teacher:'Docente',
 connect:'Collegamento al proiettore …',needb:'Il docente deve aver aperto la partita sul proiettore.',pick:'Scelga il Suo nome:',switchn:'Cambia nome',
 mine:'Le Sue tessere: <b>{d} di {m}</b> risolte. {instr}',done:'Finito!',openl:'Ci sono ancora tessere bonus libere. Ne prenda una:',none:'Guardi al Beamer chi non ha ancora finito e vada ad aiutarlo al suo posto.',
 solved:'✓ scoperta',by:'da',pend:'✓ giusto, invio in corso …',res:'Risultato',check:'Controlla',invalid:'Inserisca un numero, una frazione oppure ±∞.',right:'Giusto! La Sua tessera viene scoperta …',wrong:'Sbagliato. Riprovi.',tip:'Suggerimento:',app:'Controlli il Suo calcolo con la Analysis-App (Rechenschritte).',},
en:{reduce:'Please reduce the fraction fully (e.g. 2/3 instead of 4/6, 2 instead of 4/2).',author:'Author: Amedeo Primo · made with Claude · 2027',held:'Held at:',step:'Task {i} of {n}',bonus:'Bonus',prog:'Progress',code:'Code',shown:'{n} of {N} tiles revealed',last:'Recently solved',tile:'Tile',teach:'Teacher mode (tap a tile = reveal it)',full:'⛶ Full screen',newr:'New round',reveal:'Reveal tile {n}?',teacher:'Teacher',
 connect:'Connecting to the projector …',needb:'Your teacher must have opened the round on the projector.',pick:'Choose your name:',switchn:'Change name',
 mine:'Your tiles: <b>{d} of {m}</b> solved. {instr}',done:'Done!',openl:'There are still free bonus tiles. Take one:',none:'Look at the projector to see who has not finished yet, and go and help them at their place.',
 solved:'✓ revealed',by:'by',pend:'✓ correct, sending …',res:'Result',check:'Check',invalid:'Please enter a number, a fraction or ±∞.',right:'Correct! Your tile is being revealed …',wrong:'Wrong. Try again.',tip:'Hint:',app:'Check your work with the Analysis-App (Rechenschritte).',}};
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
 ${R.length?'<h2 style="margin-top:22px">'+U('saved')+'</h2><div class="rounds">'+R.map(({id,st})=>{const n=Object.keys(st.solved||{}).length;return'<div class="rnd"><div><b>'+esc(st.title||U('round')+' '+id)+'</b><br><span class="small">'+esc(st.klasse||'')+(st.created?' · '+new Date(st.created).toLocaleDateString('de-CH'):'')+' · '+n+'/'+tilesOf(st)+' '+U('tiles')+' · '+esc(tName(st.theme,ULANG))+' · '+((st.lang||'de').toUpperCase())+' · '+U('code')+' '+esc(id)+'</span></div><span><button class="op" data-id="'+id+'">'+U('open')+'</button> <button class="del" data-id="'+id+'" title="'+U('delt')+'">✕</button></span></div>'}).join('')+'</div>':''}
 ${ONLINE?'':'<p class="warn">'+U('demo')+'</p>'}
 <p class="small" style="margin-top:18px">${U('author')}: Amedeo Primo · ${U('made')} · 2027</p></div>`;
 bindSwitch(viewStart);$('tb').onclick=viewCreate;
 document.querySelectorAll('.op').forEach(b=>b.onclick=()=>location.href=baseURL()+'?r='+b.dataset.id+'#beamer');
 document.querySelectorAll('.del').forEach(b=>b.onclick=()=>{const st=LS.get('gwp-state-'+b.dataset.id);if(confirm(U('delq',{n:(st&&st.title)||b.dataset.id}))){localStorage.removeItem('gwp-state-'+b.dataset.id);viewStart()}})}
function viewCreate(){let thId=THEMES[localStorage.getItem('gwp-theme')]?localStorage.getItem('gwp-theme'):DEFAULT_THEME;setTheme(thId);
 const loadSel=()=>{const sv=LS.get('gwp-types-'+thId)||(thId==='liminf'?LS.get('gwp-types'):null);return(sv||THEME.order).filter(t=>THEME.order.includes(t))};let selOrder=loadSel();document.body.classList.add('thm');document.documentElement.lang=ULANG;let pick=null;$('app').innerHTML=`<div class="center card wide"><div class="logo sm">${logoSVG()}</div><h1>${U('newr')}</h1>
 <div class="row"><label>${U('rlang')} <select id="lg">${LANGS.map(l=>'<option value="'+l[0]+'"'+(l[0]===ULANG?' selected':'')+'>'+l[1]+'</option>').join('')}</select></label></div>
 <div class="row"><label style="flex:1">${U('rname')} <input id="rt" placeholder="${U('rph')}" style="width:100%"></label><label>${U('klasse')} <input id="kl" value="5b" style="width:6em"></label></div>
 <p>${U('names')}</p><textarea id="nm" rows="10" placeholder="Anna&#10;Ben&#10;…"></textarea>
 <p class="small">${U('info')}</p>
 <h2>${U('theme')}</h2>
 <div class="themes">${Object.values(THEMES).sort((x,y)=>(x.pos||99)-(y.pos||99)).map(t=>'<button class="thb'+(t.id===thId?' on':'')+'" data-t="'+t.id+'" aria-pressed="'+(t.id===thId)+'"><span class="thi">'+K(t.icon||'')+'</span><span>'+esc(t.name[ULANG]||t.name.de)+'</span></button>').join('')}</div>
 <h2>${U('set')}</h2>
 <div class="row" style="align-items:center"><label>${U('per')} <input id="kk" type="number" min="1" max="12" step="1" value="${localStorage.getItem('gwp-k')||3}" style="width:5em"></label></div>
 <p class="small" id="calc" aria-live="polite"></p>
 <p style="margin-bottom:4px"><b>${U('types')}</b> <button class="tq" data-v="1">${U('all')}</button> <button class="tq" data-v="0">${U('none')}</button></p>
 <div class="types" id="tybox"></div>
 <p class="small">${U('fair')}</p>
 <h2>${U('img')}</h2>
 <div class="cats">${CATS.map((c,i)=>'<button class="cat'+(i?'':' on')+'" data-q="'+esc(c[1])+'">'+esc(UI[ULANG].cats[i]||c[0])+'</button>').join('')}</div>
 <div class="row"><input id="sq" placeholder="${U('sph')}"><button id="sb">${U('search')}</button><button id="rnd">${U('rand')}</button></div>
 <div id="gal" class="gal"></div>
 <div id="sel" class="sel"></div>
 <p class="small">${U('cc')}</p>
 <button id="go" class="pri">${U('start')}</button> <button id="bk">${U('back')}</button> <span id="err" class="err"></span></div>`;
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
 const renderTypes=()=>{const li={de:0,it:1,en:2}[ULANG];$('tybox').innerHTML=THEME.order.map(t=>{const lb=THEME.labels[t];return'<label class="ty"><input type="checkbox" value="'+t+'"'+(selOrder.includes(t)?' checked':'')+'><b class="tyn"></b><span class="tyl">'+esc(lb[li]||lb[0])+'</span><span class="tyx">'+K(lb[3]||'')+'</span></label>'}).join('');
  document.querySelectorAll('.ty input').forEach(i=>i.onchange=()=>{selOrder=selOrder.filter(x=>x!==i.value);if(i.checked)selOrder.push(i.value);numb();calc()});numb();calc()};
 document.querySelectorAll('.thb').forEach(b=>b.onclick=()=>{thId=b.dataset.t;setTheme(thId);selOrder=loadSel();document.querySelectorAll('.thb').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});renderTypes()});
 renderTypes();
 showSel();search(CATS[0][1]);
 $('go').onclick=()=>{const nm=names(),k=kv(),types=tsel();if(!nm.length){$('err').textContent=U('errn');return}if(!types.length){$('err').textContent=U('errt');return}if(nm.length*k>MAXT){$('err').textContent=U('errmax',{M:MAXT});return}if(!pick){$('err').textContent=U('erri');return}
  const kl=$('kl').value.trim();const id=newId();localStorage.setItem('gwp-k',k);localStorage.setItem('gwp-theme',thId);LS.set('gwp-types-'+thId,types);LS.set('gwp-state-'+id,{theme:thId,k,types,names:nm,seed:Math.floor(Math.random()*1e6),klasse:kl||U('klasse'),title:$('rt').value.trim()||('Mathe-Puzzle '+kl).trim(),lang:$('lg').value,created:Date.now(),img:pick,solved:{}});localStorage.setItem('gwp-last',id);location.href=baseURL()+'?r='+id+'#beamer'}}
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
/* ---------- Beamer ---------- */
function viewBeamer(){const st=LS.get('gwp-state-'+ROOM);if(!st){$('app').innerHTML='<div class="center card"><h1>Runde nicht gefunden</h1><p>Diese Runde wurde auf einem anderen Computer erstellt.</p><a href="'+baseURL()+'">Zur Startseite</a></div>';return}
 setGeom(st);const map=assign(st.names,st.seed),owner={};for(const n in map)for(const t of map[n])owner[t]=n;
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
 const tries={},vals={};let extra=LS.get('gwp-extra-'+ROOM)||[];let me=localStorage.getItem('gwp-me-'+ROOM);
 const save=()=>{LS.set('gwp-mine-'+ROOM,[...mine]);LS.set('gwp-extra-'+ROOM,extra)};
 const resend=()=>{if(!st||!me)return;for(const t of mine)if(st.solved[t]===undefined)T.send('solve',{tile:t,student:me})};
 const render=()=>{if(st&&st.lang)LANG=st.lang;document.documentElement.lang=LANG;document.querySelectorAll('.task[data-t] .ai').forEach(i=>vals[i.closest('.task').dataset.t]=i.value);
  if(!st){$('app').innerHTML='<div class="center card"><h1>Mathe-Puzzle '+dot(T.status)+'</h1><p>'+L('connect')+' ('+esc(ROOM)+')</p><p class="small">'+L('needb')+'</p></div>';return}
  setGeom(st);const map=assign(st.names,st.seed);
  if(!me||!map[me]){$('app').innerHTML=`<div class="center card"><h1>Mathe-Puzzle</h1><p>${L('pick')}</p><div class="names">${st.names.map(n=>'<button class="nb" data-n="'+esc(n)+'">'+esc(n)+'</button>').join('')}</div></div>`;
   document.querySelectorAll('.nb').forEach(b=>b.onclick=()=>{me=b.dataset.n;localStorage.setItem('gwp-me-'+ROOM,me);render()});return}
  const my=map[me],isS=t=>st.solved[t]!==undefined,done=my.filter(isS).length;
  const open0=[...Array(NT).keys()].filter(t=>!isS(t)&&!my.includes(t)&&!extra.includes(t));const BO=bonusOf(st.seed);/* nur freie Bonusteile, nie Kacheln anderer */const open=open0.filter(t=>BO.has(t)).sort((a,b)=>a-b);
  $('app').innerHTML=`<div class="stud"><header><b>${esc(me)}</b> ${dot(T.status)} <span class="small">· ${esc(st.title||'Runde '+ROOM)} · <a href="#" id="sw">${L('switchn')}</a></span></header>
   <p>${L('mine',{d:done,m:my.length,instr:((THEME.instr[LANG]||THEME.instr.de)).split('{ex}').join(THEME.ex||'')})}</p>
   <div class="steps">${[...my,...extra].map(t=>'<i class="'+(isS(t)?'f':mine.has(t)?'p':'')+'"></i>').join('')}</div>
   <div id="tasks"></div>
   ${done===my.length?`<div class="help"><h3>${L('done')}</h3>${open.length?'<p>'+L('openl')+'</p><div class="names">'+open.slice(0,12).map(t=>'<button class="xb" data-t="'+t+'">★ '+L('tile')+' '+(t+1)+'</button>').join('')+'</div>':''}<p class="helpme">${L('none')}</p></div>`:''}</div>`;
  $('sw').onclick=e=>{e.preventDefault();me=null;localStorage.removeItem('gwp-me-'+ROOM);render()};
  document.querySelectorAll('.xb').forEach(b=>b.onclick=()=>{extra.push(+b.dataset.t);save();render()});
  const box=$('tasks');const ALL=[...my,...extra];const cur=ALL.find(t=>!isS(t)&&!mine.has(t));
  for(const t of ALL){if(t!==cur)continue;const Tk=genTask(st.seed,t,st.names.length),ok=isS(t),pend=!ok&&mine.has(t);const d=document.createElement('div');d.className='task'+(ok?' ok':'');d.dataset.t=t;
   const bp=pieceStyle(st,t,200);
   d.innerHTML=`<div class="th"><span class="tn">${L('step',{i:ALL.indexOf(t)+1,n:ALL.length})} · ${L('tile')} ${t+1}</span>${ok?'<span class="okb">'+L('solved')+(st.solved[t]!==me?' '+L('by')+' '+esc(st.solved[t]):'')+'</span>':pend?'<span class="okb">'+L('pend')+'</span>':''}</div>
    <div class="tex">${K(Tk.tex+(ok||pend?'='+(THEME.ansTex||ansTex)(Tk.ans):''),true)}</div>
    ${ok?`<div class="piece" style="${bp}"></div>`:pend?'':`<div class="inp"><input class="ai" inputmode="none" autocomplete="off" placeholder="${L('res')}"><div class="pad">${(THEME.keys||['7','8','9','/','4','5','6','−','1','2','3','.','0','⌫']).map(k=>'<button data-k="'+k+'">'+k+'</button>').join('')}</div><button class="pri chk">${L('check')}</button><div class="fb"></div></div>`}`;
   box.appendChild(d);if(ok||pend)continue;
   const inp=d.querySelector('.ai'),fb=d.querySelector('.fb');if(vals[t])inp.value=vals[t];
   d.querySelectorAll('.pad button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='⌫')inp.value=inp.value.slice(0,-1);else if(/∞|[a-z]/i.test(k))inp.value=k;else{if(/∞|[a-z]/i.test(inp.value))inp.value='';inp.value+=k}});
   const check=()=>{const v=(THEME.parse||parseAns)(inp.value);if(!THEME.allowUnreduced&&unreduced(inp.value)){fb.className='fb bad';fb.textContent=L('reduce');return}if(typeof v==='number'&&isNaN(v)){fb.className='fb bad';fb.textContent=(THEME.invalid&&(THEME.invalid[LANG]||THEME.invalid.de))||L('invalid');return}
    if((THEME.same||same)(v,Tk.ans)){mine.add(t);save();T.send('solve',{tile:t,student:me});fb.className='fb good';fb.textContent=L('right');setTimeout(render,700)}
    else{tries[t]=(tries[t]||0)+1;fb.className='fb bad';fb.innerHTML=L('wrong')+(tries[t]>=2?'<br><b>'+L('tip')+'</b> '+esc(Tk.hint):'')+(tries[t]>=4?'<br>'+L('app'):'')}};
   d.querySelector('.chk').onclick=check;inp.onkeydown=e=>{if(e.key==='Enter')check()}}};
 T.on('state',p=>{if(!p||!Array.isArray(p.names))return;const first=!st;const before=st?JSON.stringify(st.solved)+st.lang+st.k+st.types+st.theme:'';st={k:Number.isInteger(p.k)&&p.k>0&&p.k<=20?p.k:null,theme:THEMES[p.theme]?p.theme:DEFAULT_THEME,types:Array.isArray(p.types)?p.types:null,names:p.names,seed:p.seed,klasse:p.klasse,lang:['de','it','en'].includes(p.lang)?p.lang:'de',title:typeof p.title==='string'?p.title.slice(0,80):'',img:validImg(p.img)?p.img:null,solved:p.solved||{}};LS.set('gwp-cache-'+ROOM,st);
   resend();if(first||before!==JSON.stringify(st.solved)+st.lang+st.k+st.types+st.theme)render()});
 T.on('_status',()=>{T.send('hello',{});render()});
 setInterval(()=>{if(!st)T.send('hello',{});else resend()},3000);
 render()}
/* ---------- Start ---------- */
function main(){
 if(!ROOM){viewStart();return}
 if(location.hash==='#beamer')viewBeamer();else viewStudent()}
main();
