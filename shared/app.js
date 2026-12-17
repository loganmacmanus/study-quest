/* ===== Study Quest: app logic (no external dependencies). Guide-specific values come from window.GUIDE. ===== */
(function(){
const GUIDE=window.GUIDE||{id:'cs379',name:'CS 379 Study Quest',short:'CS 379',storageKey:'cs379q3',legacyKeys:['cs379q'],extraChapterNames:{E:'Email'}};
const LK=(window.CSQ_LOOKS&&Object.prototype.hasOwnProperty.call(window.CSQ_LOOKS,GUIDE.look)&&window.CSQ_LOOKS[GUIDE.look])||null; /* optional per-guide look (shared/looks.js); null = the built-in cyber look */
const XP=String(GUIDE.id||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const $=s=>document.querySelector(s),main=$('#main');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const KEYS=Object.keys(CH);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const KN=GUIDE.kindNames||{},KIND={s:(KN.s&&KN.s[0])||'Scenario',d:(KN.d&&KN.d[0])||'Definition',a:(KN.a&&KN.a[0])||'Acronym',v:(KN.v&&KN.v[0])||'Verse'};
/* global preferences (contract C1): localStorage sq_prefs = {mute:0|1, anim:'auto'|'on'|'off'}; validated every read */
const PRK='sq_prefs';
function prefs(){const p={mute:0,anim:'auto'};try{const o=JSON.parse(localStorage.getItem(PRK)||'null');if(o&&typeof o==='object'&&!Array.isArray(o)){p.mute=o.mute===1||o.mute===true?1:0;p.anim=o.anim==='on'||o.anim==='off'?o.anim:'auto'}}catch(e){}return p}
let PR=prefs();
const reduce=()=>PR.anim==='off'?true:PR.anim==='on'?false:!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function applyPrefs(){const c=document.documentElement.classList;c.toggle('sq-anim-on',PR.anim==='on');c.toggle('sq-anim-off',PR.anim==='off')}
function onPrefs(){PR=prefs();applyPrefs();if(PR.mute)musicOff();else if(AC&&S.mus&&S.name&&!document.hidden)musicOn()}
applyPrefs();addEventListener('sq-prefs',onPrefs);addEventListener('storage',e=>{if(e.key===PRK||e.key===null)onPrefs()});
const XN=c=>GUIDE.extraChapterNames&&GUIDE.extraChapterNames[c];const SECM=c=>/^(Section\s+[^:]+):\s*(.+)$/.exec((window.CH&&CH[c]&&CH[c][0])||'');const chName=c=>XN(c)||(SECM(c)?'Sec '+c:'Ch '+c);const chTitle=c=>XN(c)||(SECM(c)?SECM(c)[1]:'Chapter '+c);const chSub=c=>{const n=String((CH[c]||[''])[0]),x=XN(c),m=SECM(c);return m?m[2]:(x&&n.toLowerCase().startsWith(x.toLowerCase())?'Class notes':n)};const UNITS=()=>Object.keys(CH).every(k=>SECM(k))?'Sections':'Chapters';

/* ---------- state ---------- */
const SK=GUIDE.storageKey;
let S={name:'',xp:0,hist:[],theme:null,snd:1,mus:1,known:{},cd:{},badges:{},best:0,ans:0,cor:0,bestTest:0,bestQuiz:0,rivals:[],qs:0,qr:{},fv:{},dd:[],ks:null,bm:{}};
try{let raw=localStorage.getItem(SK);if(!raw){for(const lk of (GUIDE.legacyKeys||[])){raw=localStorage.getItem(lk);if(raw)break}if(raw){const o=JSON.parse(raw);delete o.done;o.cd={};raw=JSON.stringify(o)}}if(raw)Object.assign(S,JSON.parse(raw))}catch(e){}
/* validate everything read from storage: it is untrusted input */
function cleanS(S){S.su=typeof S.su==='string'&&/^[0-9a-f-]{36}$/.test(S.su)?S.su:'';const num=(v,max)=>{v=Math.floor(+v);return Number.isFinite(v)&&v>=0?Math.min(v,max):0};const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
  S.name=typeof S.name==='string'&&/^[A-Z0-9]{3}$/.test(S.name)?S.name:'';
  ['xp','best','ans','cor','qs'].forEach(k=>S[k]=num(S[k],1e7));S.bestTest=num(S.bestTest,100);S.bestQuiz=num(S.bestQuiz,100);
  S.theme=S.theme==='dark'||S.theme==='light'?S.theme:null;S.snd=S.snd?1:0;S.mus=S.mus?1:0;S.skip=S.skip?1:0;
  S.acc=typeof S.acc==='string'&&/^[a-z]{2,10}$/.test(S.acc)?S.acc:'cyber';
  S.known=obj(S.known);S.cd=obj(S.cd);S.badges=obj(S.badges);delete S.rivals;
  {const o=obj(S.tmd),t={};Object.keys(o).slice(0,20).forEach(k=>{if(/^[a-z0-9]{8,16}$/.test(k))t[k]=num(o[k],1e8)});S.tmd=t} /* active study seconds per device */
  {const o=obj(S.px),px={};Object.keys(o).slice(0,500).forEach(k=>{if(k.length<=40&&o[k])px[k]=1});S.px=px}
  /* per-question records (qr), flashcard backs viewed (fv), study days (dd), knowledge-studied summary (ks): see contract C2 */
  {const o=obj(S.dn);S.dn={d:typeof o.d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(o.d)?o.d:'',n:num(o.n,1e5)}}
  {const o=obj(S.qr),q={};let n=0;for(const k of Object.keys(o)){if(n>=3000)break;const v=o[k];if(!/^(s|ga|gd)\d{1,5}$/.test(k)||!v||typeof v!=='object')continue;q[k]={r:num(v.r,9999),w:num(v.w,9999),l:v.l?1:0,s:num(v.s,9999)};n++}S.qr=q}
  {const o=obj(S.fv),f={};let n=0;for(const k of Object.keys(o)){if(n>=3000)break;if(o[k]&&/^(g\d{1,5}|[A-Za-z0-9]{1,8}:\d{1,5})$/.test(k)){f[k]=1;n++}}S.fv=f}
  {const okd=d=>{if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d)||d<'2000-01-01'||d>'2100-12-31')return false;const t=new Date(d+'T00:00:00Z');return !isNaN(t)&&t.toISOString().slice(0,10)===d};S.dd=Array.isArray(S.dd)?[...new Set(S.dd.slice(0,2000).filter(okd))].sort().slice(-120):[]}
  {const o=obj(S.bm),b={};let n=0;for(const k of Object.keys(o)){if(n>=1000)break;if(o[k]&&k.length<=40&&/^(n:[A-Za-z0-9]{1,8}:\d{1,5}|g:\d{1,5}|q:(s|ga|gd)\d{1,5}|pg:[a-z0-9-]{2,20}:\d{1,3}:\d{1,4})$/.test(k)){b[k]=1;n++}}S.bm=b} /* bookmarks (A2): see contract C2 */
  {const o=obj(S.ks),n=num(o.n,1e5);S.ks={d:Math.min(num(o.d,1e5),n),n,t:num(o.t,1e14)}}
  S.hist=Array.isArray(S.hist)?S.hist.filter(h=>h&&typeof h==='object').slice(-200).map(h=>({mode:h.mode==='test'?'test':'quiz',scope:String(h.scope||'').slice(0,80),pct:num(h.pct,100),n:num(h.n,1e4),t:num(h.t,1e14)})):[];
  S.bmt=num(S.bmt,1e14);{const o=obj(S.rx);S.rx={quiz:num(o.quiz,1e14),test:num(o.test,1e14)}} /* sync: time of the last bookmark change, and per-mode "run finished or discarded" times */
  return S}
cleanS(S);
const persistS=()=>{try{S.ks=ksCalc()}catch(e){}try{localStorage.setItem(SK,JSON.stringify(S))}catch(e){}};
const save=()=>{persistS();try{syncDirty()}catch(e){}};

/* ---------- question bank ---------- */
const ALLQ=[];
STATIC.forEach((a,i)=>{if(String(a[0])==='12')return;ALLQ.push({k:'s'+i,c:String(a[0]),t:a[1],q:a[2],o:a[3],a:a[4],m:Array.isArray(a[4])?1:0,e:a[5]||'',i:a[6]||'',src:a[7]||''})});
/* multi-select questions (answer index is an array, e.g. "Select two"): the right answer and each pick are bit masks over the shown option order; only an exact match is right */
const ansT=q=>q.m?q.a.map(i=>q.o[i]).join(' + '):q.o[q.a];
const cix=(q,ord)=>q.m?q.a.reduce((s,a)=>s|1<<ord.indexOf(a),0):ord.indexOf(q.a);
const bits=v=>[0,1,2,3,4,5,6,7].filter(k=>v>>k&1);
const okPick=(q,v,n)=>Number.isInteger(v)&&(q.m?v>0&&v<1<<n:v>=0&&v<n);
const isSel=(q,k,v)=>v!=null&&(q.m?(v>>k&1)===1:k===v);
const lets=x=>x.q.m?bits(x.ci).map(j=>'ABCDEFGH'[j]).join(' + '):'ABCDEFGH'[x.ci];
const pkT=(x,pk)=>x.q.m?bits(pk).map(j=>x.q.o[x.ord[j]]).join(' + '):x.q.o[x.ord[pk]];
const GR=[['OSINT','Footprinting','Passive reconnaissance','Active reconnaissance','Whois','Metadata'],['Ping','Ping sweep','Fping','ICMP'],['Wireshark','TCPDump','Sniffer','Passive sniffing','Active sniffing','Promiscuous mode'],['Malware','Virus','Worm','Trojan','Logic bomb','Hoax','Polymorphic virus','Multipartite virus','Macro virus','Boot sector virus','RAT','Spyware','Adware','Scareware','Ransomware','Backdoor','Rootkit','Wrapper'],['WEP','WPA','WPA2','WPA3','PSK','SAE','AES-CCMP','RSN'],['Port scanning','Open port','Closed port','Filtered port','Banner grabbing'],['TCP connect scan','SYN scan (half-open)','FIN scan','NULL scan','XMAS scan','ACK scan','UDP scan','Nmap','Zenmap','Masscan','ZMap'],['DoS','DDoS','SYN flood','Smurf attack','Ping flood','Fragmentation attack','Botnet','LOIC'],['Infrastructure mode','Ad hoc network','AP','BSS','ESS','DS','BSSID','SSID','STA','Roaming'],['XSS','Stored XSS','Reflected XSS','CSP','Injection','SQL injection','Prepared statement'],['Man-in-the-middle','ARP poisoning','ARP','MAC flooding','Session hijacking','Ettercap','Dsniff'],['OS fingerprinting','Active fingerprinting','Passive fingerprinting','p0f','XProbe2'],['Privilege escalation','POLP','LinPEAS','SYSTEM account','Local Service','Network Service'],['Hub','Switch','CAM table'],['Dictionary attack','Hybrid attack','Brute-force attack','Rainbow table','Offline attack','Passive online attack','Active online attack','Salt','Hash','Shoulder surfing','Ophcrack','John the Ripper','Hashcat','THC-Hydra','Cain & Abel','RainbowCrack','CrackStation'],['DNS','FQDN','TLD','Root DNS server','Zone transfer','DNS registrar','NS record','MX record','PTR record','A record','Nslookup','Non-authoritative answer'],['IANA','ICANN','RIR','ARIN','RIPE NCC','APNIC','AFRINIC','LACNIC'],['Beacon','Probe request','Deauthentication','Management frame','Control frame','Data frame','Frame','FCS','RTS/CTS','NAV','TBTT','CSMA/CA','CSMA/CD'],['Bluejacking','Bluesnarfing','Bluebugging'],['Evil twin','Rogue access point','MAC filtering','Emanations'],['Broken authentication','Broken access control','IDOR','Security misconfiguration','Sensitive data exposure','Session ID'],['SPF','DKIM','DMARC','Authentication-Results'],['Static analysis','Dynamic analysis','OllyDbg','Ghidra','VirusTotal'],['Covert channel','TCSEC','Port redirection'],['Directory traversal','Buffer overflow','Upload bombing','Poison null byte'],['Shodan','Censys','BuiltWith','Netcraft'],['Sublist3r','TheHarvester','Recon-ng','Maltego'],['PST','OST','EDB','ESE','Recoverable Items','Mailbox audit log'],['Received header','Return-Path','Message-ID','Mapi-Client-Submit-Time','Mapi-Message-Flags'],['SMB','NetBIOS','RPC','RDP','SNMP','LDAP','nbtstat','net view','netstat','NULL session','IPC$']];
const conf=(a,b)=>GR.some(r=>r.includes(a)&&r.includes(b));
(function gen(){
  const byCh={};G.forEach(g=>(byCh[g[0]]=byCh[g[0]]||[]).push(g));
  const pick=(arr,n,ex)=>{const out=[],seen=new Set(ex);for(const x of shuffle(arr)){if(!seen.has(x)){seen.add(x);out.push(x);if(out.length===n)break}}return out};
  G.forEach((g,gi)=>{const c=g[0],t=g[1],x=g[2],d=g[3];
    const okh=h=>h!==g&&!conf(t,h[1]),same=byCh[c].filter(okh),rest=G.filter(h=>h[0]!==c&&okh(h));
    let made=false;
    if(x){
      const ac=G.filter(h=>h[2]&&h!==g&&h[2].toLowerCase()!==x.toLowerCase()&&!(h[1]===t));
      /* hand-written wrong answers (5th field) fit the same letters, so the answer can't be found by matching initials; otherwise borrow other acronyms' expansions */
      const nx=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,''),own=Array.isArray(g[4])?[...new Set(g[4].filter(w=>typeof w==='string'&&w.trim()&&nx(w)!==nx(x)))]:[];
      const d3=own.length>=3?shuffle(own).slice(0,3):pick(ac.filter(h=>h[0]===c),3,[]).concat(pick(ac.filter(h=>h[0]!==c),3,[])).slice(0,3).map(h=>h[2]);
      const o=[x].concat(d3);
      if(o.length===4){ALLQ.push({k:'ga'+gi,c,t:'a',q:'What does the acronym '+t+' stand for?',o,a:0,e:t+' stands for '+x+'. '+d,i:'',src:'glossary'});made=true}
    }
    /* one question per row: the acronym question above, or this description question for rows without one (or whose acronym question cannot get 3 distractors) */
    if(!made&&d.length>25){
      const dd=pick(same,3,[]);if(dd.length<3)dd.push(...pick(rest,3-dd.length,dd));
      ALLQ.push({k:'gd'+gi,c,t:'d',q:'Which term matches this description? "'+d+'"',o:[t].concat(dd.map(h=>h[1])),a:0,e:t+(x?' ('+x+')':'')+': '+d,i:'',src:'glossary'});
    }
  });
})();
const POOLN=c=>ALLQ.filter(q=>q.c===c).length;
const QBY={};ALLQ.forEach(q=>{QBY[q.k]=q});
/* ---------- study records: knowledge studied, missed questions, weak spots, study days (S.qr / S.fv / S.dd / S.ks) ---------- */
const WEAK=.7; /* a chapter is a weak spot when its accuracy is under 70% */
function kstat(){const by={};let d=0,n=0;const add=(c,hit)=>{n++;if(hit)d++;if(CH[c]){const b=by[c]||(by[c]=[0,0]);b[1]++;if(hit)b[0]++}};
  KEYS.forEach(c=>(N[c]||[]).forEach((_,i)=>{const k=c+':'+i;add(c,S.known[k]||S.fv[k])}));
  G.forEach((g,i)=>{const k='g'+i;add(g[0],S.known[k]||S.fv[k])});
  ALLQ.forEach(q=>{const r=S.qr[q.k];add(q.c,r&&r.l===1)});
  return{d,n,by}}
const ksCalc=()=>{const k=kstat();return{d:k.d,n:k.n,t:Date.now()}};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function touchDay(){const t=ymd(new Date());if(S.dd[S.dd.length-1]!==t){if(!S.dd.includes(t))S.dd.push(t);S.dd=[...new Set(S.dd)].sort().slice(-120)}}
function streakDays(){const set=new Set(S.dd),d=new Date();d.setHours(12,0,0,0);if(!set.has(ymd(d))){d.setDate(d.getDate()-1);if(!set.has(ymd(d)))return 0}let n=0;while(set.has(ymd(d))&&n<400){n++;d.setDate(d.getDate()-1)}return n}
function recQ(q,ok){let o=S.qr[q.k];if(!o){if(Object.keys(S.qr).length>=3000)return;o=S.qr[q.k]={r:0,w:0,l:0,s:0};const t=ymd(new Date());if(!S.dn||S.dn.d!==t)S.dn={d:t,n:0};S.dn.n++} /* S.dn: new questions seen today, for the hub's daily plan */
  if(ok){o.r=Math.min(9999,o.r+1);o.l=1;o.s=Math.min(9999,o.s+1)}else{o.w=Math.min(9999,o.w+1);o.l=0;o.s=0}touchDay()}
/* missed = answered wrong at least once and not yet two correct answers in a row since */
const missed=()=>ALLQ.filter(q=>{const r=S.qr[q.k];return r&&r.w>0&&r.s<2});
/* weak chapters for the home card: lowest lifetime accuracy first, at least 5 recorded answers, under WEAK, at most 3 */
function weakHome(){const a={};ALLQ.forEach(q=>{const r=S.qr[q.k];if(!r)return;const o=a[q.c]||(a[q.c]=[0,0]);o[0]+=r.r;o[1]+=r.r+r.w});
  return Object.keys(a).filter(c=>a[c][1]>=5&&a[c][0]/a[c][1]<WEAK).sort((x,y)=>a[x][0]/a[x][1]-a[y][0]/a[y][1]).slice(0,3).map(c=>({c,p:Math.round(100*a[c][0]/a[c][1]),n:a[c][1]}))}
/* review missed: all of them when 40 or fewer, otherwise 40 picked at random with the currently-wrong ones (no correct answer since the miss) first */
function reviewMissed(){let l=missed();if(!l.length)return;if(l.length>40)l=shuffle(l).sort((a,b)=>S.qr[a.k].s-S.qr[b.k].s).slice(0,40);start('quiz',l,'Missed questions')}
function practiceWeak(chs){multi=chs.slice();cfg.kind='all';cfg.n='20';start('quiz')}
/* report a problem (contract C6): hook used by the quiz feedback and the results review; A2 can add siblings here (e.g. bookmark star) */
const hasSug=()=>!!(window.SQ_SUGGEST&&typeof window.SQ_SUGGEST.open==='function');
/* bookmarks (S.bm): a ☆/★ toggle (aria-pressed) used on notes, glossary rows, flashcards, quiz feedback, review items and extra-page rows; toggled by one delegated click handler */
const bmBtn=(k,lab)=>'<button type="button" class="bm'+(S.bm[k]?' on':'')+'" data-bm="'+esc(k)+'" aria-pressed="'+!!S.bm[k]+'" aria-label="Save '+esc(String(lab).slice(0,70))+'" title="'+(S.bm[k]?'Saved. Tap to remove':'Save for later')+'">'+(S.bm[k]?'★':'☆')+'</button>';
const qExtras=q=>'<div class="sq-xt">'+bmBtn('q:'+q.k,'question: '+q.q)+(hasSug()?'<button type="button" class="sq-rep" data-rq="'+esc(q.k)+'">⚑ Report a problem</button>':'')+'</div>';
const prog=c=>{const n=Object.keys(S.cd).filter(k=>S.cd[k]===c).length;return Math.min(100,Math.round(100*n/Math.min(60,POOLN(c)||1)))};

/* ---------- levels, ranks, badges ---------- */
const PER=150,TT=(LK&&LK.titles)||["Script Kiddie","Recon Rookie","Packet Sniffer","Port Hunter","Shell Popper","Pen Tester","Red Teamer","Exploit Dev","Root Admin","Zero-Day Legend"];
const lvl=()=>Math.floor(S.xp/PER)+1,ttl=n=>TT[Math.min((n||lvl())-1,TT.length-1)];
const BD=[['first','🩸','First Blood',()=>S.cor>=1],['s5','🔥','5 Streak',()=>S.best>=5],['s10','⚡','10 Streak',()=>S.best>=10],['perf','💎','Perfect Round',()=>S.hist.some(h=>h.pct===100&&h.n>=5)],['t80','🎯','Test 80%+',()=>S.bestTest>=80],['k30','🧠','30 Cards Known',()=>Object.keys(S.known).length>=30],['k100','📚','100 Cards Known',()=>Object.keys(S.known).length>=100],['l5','🚀','Level 5',()=>lvl()>=5],['c3','🏆','3 Chapters 90%+',()=>KEYS.filter(c=>prog(c)>=90).length>=3],['a100','💯','100 Answered',()=>S.ans>=100],['a500','🛰','500 Answered',()=>S.ans>=500]];

/* ---------- animated logos ---------- */
let lid=0;
function logo(sz,big){const u='l'+(++lid);
  if(LK)return LK.logo(u,sz,big,GUIDE.name+' logo: '+LK.logoDesc);
  return '<svg class="logo" viewBox="0 0 64 64" width="'+sz+'" height="'+sz+'" role="img" aria-label="'+esc(GUIDE.name)+' logo: a shield with a rotating radar sweep and blinking targets" style="color:var(--ac);overflow:visible"><defs><linearGradient id="'+u+'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--ac)"/><stop offset="1" style="stop-color:var(--ac2)"/></linearGradient><clipPath id="'+u+'c"><path d="M32 3L57 12V32C57 47 46 57 32 61C18 57 7 47 7 32V12Z"/></clipPath></defs>'
  +(big?'<circle class="ringp" cx="32" cy="32" r="34" fill="none" stroke="url(#'+u+'g)" stroke-width="1.2"/><circle class="ringp r2" cx="32" cy="32" r="34" fill="none" stroke="url(#'+u+'g)" stroke-width="1.2"/>':'')
  +'<path d="M32 3L57 12V32C57 47 46 57 32 61C18 57 7 47 7 32V12Z" style="fill:rgba(var(--net),.10)" stroke="url(#'+u+'g)" stroke-width="3" stroke-linejoin="round"/><g clip-path="url(#'+u+'c)"><circle cx="32" cy="34" r="9" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="1"/><circle cx="32" cy="34" r="18" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="1"/><path d="M32 8V60M6 34H58" stroke="currentColor" stroke-opacity=".25"/><g class="sweep" style="transform-box:view-box"><path d="M32 34L32 12A22 22 0 0 1 51 23Z" fill="url(#'+u+'g)" opacity=".55"/></g><circle class="blip" cx="42" cy="26" r="2.4" style="fill:var(--ac)"/><circle class="blip b2" cx="23" cy="42" r="2.4" style="fill:var(--ac2)"/><circle class="blip b3" cx="38" cy="45" r="2" style="fill:var(--ac)"/></g></svg>'}
function emblem(n){return '<svg viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="Level badge: a shield with a star"><defs><linearGradient id="eg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--ac)"/><stop offset="1" style="stop-color:var(--ac2)"/></linearGradient></defs><path d="M60 6L106 22V60C106 88 86 106 60 114C34 106 14 88 14 60V22Z" style="fill:rgba(var(--net),.15)" stroke="url(#eg)" stroke-width="5" stroke-linejoin="round"/><g class="star"><path d="M60 28l9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3z" fill="url(#eg)"/></g></svg>'}

/* ---------- audio: sound effects + per-guide music (techno / ambient / ethereal) ---------- */
let AC=null,master,musBus,sfxBus,musGain,delayN,musTimer=null,step=0,nextT=0;
function ensureAudio(){
  if(AC)return AC;
  try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();
    master=AC.createGain();master.gain.value=.9;master.connect(AC.destination);
    musGain=AC.createGain();musGain.gain.value=0;musGain.connect(master);
    musBus=AC.createGain();musBus.gain.value=.34;musBus.connect(musGain);
    delayN=AC.createDelay(1);delayN.delayTime.value=.36;const fb=AC.createGain();fb.gain.value=.32;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;
    musBus.connect(delayN);delayN.connect(lp);lp.connect(fb);fb.connect(delayN);lp.connect(musGain);
    sfxBus=AC.createGain();sfxBus.gain.value=.22;sfxBus.connect(master);
  }catch(e){AC=null}
  return AC;
}
const mtof=m=>440*Math.pow(2,(m-69)/12);
function tone(bus,f,t,dur,type,vol,atk){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+(atk||.01));g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.05)}
function beep(f,d,type){if(!S.snd||PR.mute||!ensureAudio())return;try{if(AC.state==='suspended')AC.resume();tone(sfxBus,f,AC.currentTime,d||.14,type||'sine',.7,.005)}catch(e){}}
const sfx={ok(){beep(660,.12);setTimeout(()=>beep(880,.16),90)},bad(){beep(180,.25,'sawtooth')},lvl(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.2,'triangle'),i*110))},tick(){beep(520,.05,'square')},click(){beep(420,.05,'triangle')}};
/* Original music, one song per guide look (all melodies original). Notes: [16th-step, midi note, length in 16ths].
   default = techno (CS 379), origins = ambient (CR 370), cosmos = ethereal (SC 141), chalk = lo-fi (MA 224), circuit = chiptune techno (CS 131). */
const SONGS={
 default:{name:'Lobby Techno',bpm:128,lead:'square',leadVol:.05,style:'techno',delay:3,gain:1,
  chords:[[45,[0,3,7]],[41,[0,4,7]],[48,[0,4,7]],[43,[0,4,7]],[45,[0,3,7]],[41,[0,4,7]],[48,[0,4,7]],[43,[0,4,7]]],
  mel:[[[0,69,1],[3,72,1],[6,76,2],[10,72,1],[12,74,2]],
       [[0,72,1],[3,69,1],[6,77,2],[10,76,1],[12,72,2]],
       [[0,72,1],[3,76,1],[6,79,2],[10,76,1],[12,74,2]],
       [[0,71,1],[3,74,1],[6,79,2],[10,74,1],[12,71,2],[14,74,1]],
       [[0,69,1],[3,72,1],[6,76,2],[10,72,1],[12,74,2]],
       [[0,72,1],[3,69,1],[6,77,2],[10,76,1],[12,72,2]],
       [[0,79,1],[3,76,1],[6,72,2],[10,76,1],[12,79,2]],
       [[0,74,1],[3,71,1],[6,67,2],[10,71,1],[12,74,1],[14,76,1]]]},
 origins:{name:'Still Waters',bpm:70,lead:'sine',leadVol:.07,style:'ambient',delay:6,gain:1.6,
  chords:[[43,[0,4,7,11]],[38,[0,4,7,9]],[40,[0,3,7,10]],[36,[0,4,7,11]],[43,[0,4,7,9]],[36,[0,4,7,11]],[38,[0,4,7,9]],[43,[0,4,7,11]]],
  mel:[[[0,74,8],[8,79,8]],[[4,78,12]],[[0,71,8],[8,74,8]],[[0,76,16]],
       [[0,79,6],[6,76,4],[10,74,6]],[[0,72,8],[8,76,8]],[[0,74,8],[8,78,8]],[[0,79,16]]]},
 cosmos:{name:'Starlight',bpm:84,lead:'sine',leadVol:.065,style:'ethereal',delay:6,gain:2.5,
  chords:[[45,[0,3,7,10]],[41,[0,4,7,11]],[48,[0,4,7,11]],[43,[0,4,7,9]],[45,[0,3,7,10]],[41,[0,4,7,11]],[43,[0,4,7,9]],[40,[0,4,7,10]]],
  mel:[[[0,76,6],[6,81,10]],[[0,77,8],[8,72,8]],[[0,79,6],[6,84,10]],[[0,79,8],[8,74,8]],
       [[0,76,4],[4,81,4],[8,83,8]],[[0,84,8],[8,81,8]],[[0,79,8],[8,76,8]],[[0,76,16]]]},
 chalk:{name:'Chalk Dust',bpm:82,lead:'sine',leadVol:.06,style:'lofi',delay:3,gain:2,
  chords:[[38,[0,3,7,10,14]],[43,[0,4,7,10,14]],[36,[0,4,7,11,14]],[45,[0,3,7,10,14]],[41,[0,4,7,11,14]],[40,[0,3,7,10]],[38,[0,3,7,10,14]],[43,[0,5,7,10]]],
  mel:[[[0,74,4],[6,72,2],[8,69,6]],
       [[2,71,2],[4,74,4],[10,76,4]],
       [[0,72,6],[8,76,3],[12,79,4]],
       [[2,76,2],[6,72,4],[12,69,4]],
       [[0,77,4],[6,76,2],[8,72,4],[14,69,2]],
       [[0,71,4],[6,74,2],[8,76,6]],
       [[2,77,3],[6,76,2],[8,74,4],[14,72,2]],
       [[0,74,6],[8,72,4],[12,69,4]]]},
 circuit:{name:'Boot Sequence',bpm:116,lead:'square',leadVol:.045,style:'techno',delay:3,gain:1.1,
  chords:[[40,[0,3,7]],[36,[0,4,7]],[43,[0,4,7]],[38,[0,3,7]],[40,[0,3,7]],[36,[0,4,7]],[45,[0,3,7]],[47,[0,4,7]]],
  mel:[[[0,76,2],[4,79,1],[6,76,1],[8,74,2],[12,71,2]],
       [[0,72,2],[4,76,1],[6,79,2],[10,77,1],[12,76,2]],
       [[0,74,1],[2,79,1],[4,83,2],[8,81,2],[12,79,2]],
       [[0,77,2],[4,74,1],[6,72,1],[8,74,4]],
       [[0,76,2],[4,79,1],[6,76,1],[8,74,2],[12,71,2]],
       [[0,72,2],[4,76,1],[6,79,2],[10,84,1],[12,83,2]],
       [[0,81,2],[4,79,1],[6,76,1],[8,72,2],[12,76,2]],
       [[0,78,1],[2,79,1],[4,83,4],[10,80,2],[14,83,1]]]}
};
const SONG=SONGS[GUIDE.look]||SONGS.default;
const SIXTEENTH=60/SONG.bpm/4;
function noise(t,dur,vol,type,freq){const n=Math.max(1,AC.sampleRate*dur|0),b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type=type;f.frequency.value=freq;const g=AC.createGain();g.gain.value=vol;s.connect(f);f.connect(g);g.connect(musBus);s.start(t)}
function hat(t,vol,len){noise(t,len||.04,vol,'highpass',7500)}
function clap(t,vol){noise(t,.12,vol,'bandpass',1500);noise(t+.012,.1,vol*.7,'bandpass',1500)}
function kick(t,vol){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(40,t+.11);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+.26);o.connect(g);g.connect(musBus);o.start(t);o.stop(t+.3)}
/* swelling pad: slow attack, long release */
function pad(m,t,dur,type,vol){const o=AC.createOscillator(),g=AC.createGain(),up=Math.min(1.2,dur*.3);o.type=type;o.frequency.value=mtof(m);o.detune.value=(Math.random()*8-4);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+up);g.gain.setValueAtTime(vol,t+dur);g.gain.exponentialRampToValueAtTime(.0001,t+dur+1.6);o.connect(g);g.connect(musBus);o.start(t);o.stop(t+dur+1.7)} /* holds through the bar, then crossfades into the next chord */
function bell(m,t,dur,vol){tone(musBus,mtof(m),t,dur,'sine',vol,.006);tone(musBus,mtof(m)*2.005,t,dur*.45,'sine',vol*.3,.004);tone(musBus,mtof(m)*3.01,t,dur*.2,'sine',vol*.12,.003)}
function playStep(n,t){
  const bar=Math.floor(n/16)%SONG.mel.length,s=n%16,ch=SONG.chords[bar],root=ch[0],q=ch[1],u=SIXTEENTH,BAR=16*u;
  if(SONG.style==='techno'){
    SONG.mel[bar].forEach(x=>{if(x[0]===s){tone(musBus,mtof(x[1]),t,x[2]*u*.85,'square',SONG.leadVol,.004);tone(musBus,mtof(x[1]+12),t,x[2]*u*.6,'sawtooth',SONG.leadVol*.25,.004)}});
    if(s%4===0)kick(t,.62);                                   /* four on the floor */
    if(s===4||s===12)clap(t,.14);
    hat(t,s%4===2?.07:.025,s%4===2?.12:.03);                 /* 16th closed hats + off-beat open hat */
    if(s%4===2)tone(musBus,mtof(root),t,u*1.6,'sawtooth',.16,.004);       /* off-beat bass pulse */
    if(s%4===3)tone(musBus,mtof(root+12),t,u*.8,'square',.06,.003);
    if(s===0)q.forEach(x=>pad(root+24+x,t,BAR,'triangle',.016));         /* thin chord bed */
  }else if(SONG.style==='ambient'){
    if(s===0){q.forEach(x=>{pad(root+12+x,t,BAR,'sine',.045);pad(root+24+x,t,BAR,'triangle',.018)});pad(root,t,BAR,'sine',.09)}
    SONG.mel[bar].forEach(x=>{if(x[0]===s)bell(x[1],t,Math.min(4,x[2]*u*1.4),SONG.leadVol)});
    if(s===8&&bar%2===1)bell(root+36+q[2],t,2.5,.02);        /* rare high sparkle */
  }else if(SONG.style==='lofi'){
    const sw=u*.34,hum=()=>(Math.random()-.5)*.012;            /* swing and a little human drift */
    if(s===0||s===7){const v=s===0?1:.55;q.forEach((x,i)=>{const m=root+12+x,tt=t+(s===7?sw:0)+i*.011+hum(),d=s===0?BAR*.5:u*2.2;tone(musBus,mtof(m),tt,d,'triangle',.026*v,.012);tone(musBus,mtof(m),tt,d*1.25,'sine',.02*v,.012)})}
    if(s===0)q.forEach(x=>pad(root+24+x,t,BAR,'sine',.008));    /* soft warm bed under the keys */
    if(s===0)tone(musBus,mtof(root),t,u*5.5,'sine',.15,.01);    /* round sub bass */
    if(s===10)tone(musBus,mtof(root+(bar%2?12:7)),t+sw,u*3,'sine',.1,.01);
    SONG.mel[bar].forEach(x=>{if(x[0]===s)bell(x[1],t+hum(),Math.min(3.2,x[2]*u*1.5),SONG.leadVol)});
    if(s===0||s===8)kick(t,.3);                               /* soft kick on 1 and 3 */
    if(s===11&&bar%2===1)kick(t+sw,.14);                      /* ghost kick */
    if(s===4||s===12)clap(t+hum(),.075);                      /* soft snare/clap on 2 and 4 */
    if(s%2===0)hat(s%4===2?t+sw:t,s%4===2?.016:.026,.035);    /* swung quiet hats */
    if(Math.random()<.07)noise(t,.02,.012,'highpass',4500);   /* vinyl crackle */
  }else{ /* ethereal */
    if(s===0){q.forEach(x=>{pad(root+24+x,t,BAR,'triangle',.022);pad(root+36+x,t,BAR,'sine',.012)});pad(root+12,t,BAR,'sine',.05)}
    SONG.mel[bar].forEach(x=>{if(x[0]===s)bell(x[1],t,Math.min(4.5,x[2]*u*1.6),SONG.leadVol)});
    if(s%2===0){const x=q[(s>>1)%q.length];tone(musBus,mtof(root+36+x+(s>7?12:0)),t,u*3,'sine',.018,.01)}   /* shimmering arpeggio */
    if(s%4===2)hat(t,.012,.05);                               /* whisper of a shaker */
  }
}
function sched(){if(!AC||PR.mute)return;if(nextT<AC.currentTime)nextT=AC.currentTime+.05;while(nextT<AC.currentTime+.3){try{playStep(step,nextT)}catch(e){}nextT+=SIXTEENTH;step=(step+1)%(16*SONG.mel.length)}}
function musicOn(){if(!S.mus||PR.mute||!ensureAudio())return;try{if(AC.state==='suspended')AC.resume();if(!musTimer){nextT=AC.currentTime+.15;step=(Math.ceil(step/16)*16)%(16*SONG.mel.length);musTimer=setInterval(sched,70)} /* resume on a bar line */try{delayN.delayTime.value=Math.min(.95,SIXTEENTH*SONG.delay);musBus.gain.value=.34*(SONG.gain||1)}catch(e){}musGain.gain.cancelScheduledValues(AC.currentTime);musGain.gain.setTargetAtTime(1,AC.currentTime,.4)}catch(e){}}
function musicOff(){try{if(AC)musGain.gain.setTargetAtTime(0,AC.currentTime,.2)}catch(e){}if(musTimer){const t=musTimer;musTimer=null;setTimeout(()=>clearInterval(t),700)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)musicOff();else if(S.mus&&S.name)musicOn()});

/* ---------- effects ---------- */
function burst(x,y,n){if(reduce())return;const cols=['#22d3ee','#60a5fa','#34d399','#fbbf24','#f472b6'];for(let i=0;i<(n||18);i++){const p=document.createElement('div');p.className='p';p.style.left=x+'px';p.style.top=y+'px';p.style.background=cols[i%5];const a=Math.random()*6.28,d=40+Math.random()*90;p.style.setProperty('--dx',Math.cos(a)*d+'px');p.style.setProperty('--dy',Math.sin(a)*d-30+'px');p.style.setProperty('--r',Math.random()*720+'deg');document.body.appendChild(p);setTimeout(()=>p.remove(),1000)}}
function rain(){if(reduce())return;for(let i=0;i<40;i++)setTimeout(()=>burst(Math.random()*innerWidth,-10,3),i*30)}
function fly(t,x,y){const d=document.createElement('div');d.className='float';d.textContent=t;d.style.left=(x-24)+'px';d.style.top=(y-10)+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1200)}
function flash(k){const f=$('#flash');f.className='';void f.offsetWidth;f.className=k}
function vib(n){try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}}
function toast(html,ms){const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.innerHTML=html;document.body.appendChild(t);setTimeout(()=>t.remove(),ms||3000)}

/* looping CSS animations (logo, icons) step on the background's clock: left alone they redraw the page at the screen's full rate, which is slow without a GPU.
   The clock runs at 60 fps (30 looked choppy on phones and iPads) and drops to 30 fps for good when frames get slow. */
let fGap=1e3/60,fCost=0,fPrev=0;
window.CSQ_GATE=(st,t)=>{const d=fPrev?t-fPrev:16;fPrev=t;fCost=fCost*.95+Math.min(d,100)*.05;if(fGap<30&&fCost>24)fGap=1e3/30;
  if(t-st.last<fGap-2)return false;st.last=Math.max(st.last+fGap,t-17);st.k=st.t0?Math.min(3,(t-st.t0)*.03):1;st.t0=t;return true}; /* st.k: motion per drawn frame, 1 = one 30 fps step */
const aniT0=new WeakMap();let aniL=[],aniN=0; /* listing every animation each frame is slow right after a page change, so the looping ones are looked up twice a second */
window.CSQ_TICK=t=>{if(!document.getAnimations)return;if(t>=aniN){aniN=t+500;aniL=document.getAnimations().filter(a=>a.effect.getComputedTiming().iterations===Infinity)}
  for(const a of aniL){if(!a.effect.target.isConnected)continue;if(!aniT0.has(a)){a.pause();aniT0.set(a,t-(a.currentTime||0))}a.currentTime=t-aniT0.get(a)}};

/* ---------- animated background ---------- */
(function bg(){
  const cv=$('#bg');if(LK&&LK.bg){LK.bg(cv);return}
  const cx=cv.getContext&&cv.getContext('2d');if(!cx)return;
  let W=0,H=0,dpr=1,N=[],P=[],raf=0;const gs={last:0,k:1};
  function size(){dpr=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);const n=Math.max(22,Math.min(60,Math.round(W*H/26000)));N=[];for(let i=0;i<n;i++)N.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22})}
  let colC=null;const col=()=>{if(colC===null)colC=getComputedStyle(document.documentElement).getPropertyValue('--net').trim()||'34,211,238';return colC}; /* read once, again only after a theme change */
  try{new MutationObserver(()=>{colC=null}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','style','class']})}catch(e){}
  function draw(t){
    raf=requestAnimationFrame(draw);if(!CSQ_GATE(gs,t))return;if(!reduce())CSQ_TICK(t);
    const c=col(),dark=document.documentElement.dataset.theme==='dark'||(!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches);
    cx.clearRect(0,0,W,H);
    const g=cx.createRadialGradient(W*.15+Math.sin(t/9000)*60,-40,0,W*.15,-40,Math.max(W,H)*.8);g.addColorStop(0,'rgba('+c+','+(dark?.16:.12)+')');g.addColorStop(1,'rgba('+c+',0)');cx.fillStyle=g;cx.fillRect(0,0,W,H);
    const g2=cx.createRadialGradient(W*.95,H*.9+Math.cos(t/11000)*50,0,W*.95,H*.9,Math.max(W,H)*.6);g2.addColorStop(0,'rgba(37,99,235,'+(dark?.14:.08)+')');g2.addColorStop(1,'rgba(37,99,235,0)');cx.fillStyle=g2;cx.fillRect(0,0,W,H);
    const L=Math.min(150,Math.max(100,W/8));
    for(const a of N){a.x+=a.vx*gs.k;a.y+=a.vy*gs.k;if(a.x<-10)a.x=W+10;else if(a.x>W+10)a.x=-10;if(a.y<-10)a.y=H+10;else if(a.y>H+10)a.y=-10}
    cx.lineWidth=1;
    /* lines are grouped into 16 strength levels and drawn as 16 paths (instead of one stroke per line); dots as one path */
    const LV=16,paths=[];for(let k=0;k<LV;k++)paths.push(new Path2D());const dots=new Path2D();
    for(let i=0;i<N.length;i++){const a=N[i];for(let j=i+1;j<N.length;j++){const b=N[j],dx=a.x-b.x,dy=a.y-b.y,d=dx*dx+dy*dy;if(d<L*L){const k=Math.min(LV-1,Math.floor((1-Math.sqrt(d)/L)*LV));paths[k].moveTo(a.x,a.y);paths[k].lineTo(b.x,b.y);
      if(Math.random()<.0009*gs.k&&P.length<14)P.push({a,b,p:0,s:.012+Math.random()*.01})}}
      dots.moveTo(a.x+1.8,a.y);dots.arc(a.x,a.y,1.8,0,6.283)}
    for(let k=0;k<LV;k++){cx.strokeStyle='rgba('+c+','+((k+.5)/LV*(dark?.4:.3)).toFixed(3)+')';cx.stroke(paths[k])}
    cx.fillStyle='rgba('+c+','+(dark?.7:.5)+')';cx.fill(dots);
    for(let i=P.length-1;i>=0;i--){const q=P[i];q.p+=q.s*gs.k;if(q.p>=1){P.splice(i,1);continue}const x=q.a.x+(q.b.x-q.a.x)*q.p,y=q.a.y+(q.b.y-q.a.y)*q.p;cx.fillStyle='rgba('+c+',.95)';cx.shadowColor='rgba('+c+',1)';cx.shadowBlur=10;cx.beginPath();cx.arc(x,y,2.6,0,6.283);cx.fill();cx.shadowBlur=0}
  }
  size();addEventListener('resize',()=>{size()});
  if(reduce()){draw(1000);cancelAnimationFrame(raf)}else raf=requestAnimationFrame(draw);
  addEventListener('sq-prefs',()=>{cancelAnimationFrame(raf);if(reduce()){draw(1000);cancelAnimationFrame(raf)}else raf=requestAnimationFrame(draw)});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else if(!reduce())raf=requestAnimationFrame(draw)});
})();

/* ---------- global leaderboard (via window.CSQ_DB, set by boot.js) + score codes (works in any downloaded copy) ---------- */
let DB=null,UID=null,BOARD=null,BOARDERR='',WRITEERR='',lastPushed='',pushT=0,pushing=false,boardWait=true;
(async function initDb(){
  try{const cl=window.CSQ_DB;if(!cl||!cl.use){boardWait=false;return}
    const [d,u]=await Promise.all([cl.use('db'),cl.use('user')]);DB=d;
    if(u&&u.id)UID=await u.id();
    if(DB&&UID){
      const to=setTimeout(()=>{if(BOARD===null){boardWait=false;BOARDERR='The shared board did not answer in time.';if(V==='ranks')render()}},10000);
      DB.collection('scores').limit(200).onSnapshot(snap=>{clearTimeout(to);boardWait=false;BOARDERR='';BOARD=snap.docs.map(x=>cleanRow(x.id,x.data())).filter(Boolean);{const mine=BOARD.find(r=>r.id===UID);if(mine&&(!S.name||mine.n===S.name)&&(mine.xp>S.xp||mine.best>S.bestTest||mine.bq>S.bestQuiz)){if(!S.name){S.name=mine.n;const g=$('#gate');if(g&&g.classList.contains('on')){g.classList.remove('on');S.skip=0;const m=$('#me');if(m&&(!document.activeElement||document.activeElement===document.body||g.contains(document.activeElement)))m.focus()}}S.xp=Math.max(S.xp,mine.xp);S.bestTest=Math.max(S.bestTest,mine.best);S.bestQuiz=Math.max(S.bestQuiz,mine.bq);save();hud();if(V==='home')render()}}if(V==='ranks')render()},e=>{clearTimeout(to);boardWait=false;BOARDERR=(e&&e.message)||'The shared board is unavailable.';if(V==='ranks')render()});
      pushScore();
    }else boardWait=false;
  }catch(e){boardWait=false}
})();
function cleanRow(id,d){if(!d||typeof d!=='object')return null;const n=typeof d.n==='string'&&/^[A-Z0-9]{3}$/.test(d.n)&&!BAD.includes(d.n)?d.n:null;if(!n)return null;const num=(v,max)=>{v=Math.floor(+v);return Number.isFinite(v)&&v>=0?Math.min(v,max):0};return{id:String(id).slice(0,128),n,xp:num(d.xp,1e7),lv:num(d.lv,1e5),best:num(d.best,100),bq:num(d.bq,100),ks:num(d.ks,100),acc:num(d.acc,100),tm:num(d.tm,1e6)}}
const taken=n=>!!(BOARD&&BOARD.some(r=>r.n===n&&r.id!==UID));
const tmMin=()=>Math.floor(Object.values(S.tmd||{}).reduce((a,b)=>a+(b|0),0)/60);
const ksPct=()=>{try{const k=kstat();return k.n?Math.round(k.d/k.n*100):0}catch(e){return 0}};
const accPct=()=>S.ans>=20?Math.min(100,Math.round(S.cor/S.ans*100)):0; /* accuracy only counts after 20 answers */
function payload(){return{n:S.name,xp:S.xp,lv:lvl(),best:S.bestTest|0,bq:S.bestQuiz|0,ks:ksPct(),acc:accPct(),tm:tmMin(),t:Date.now()}}
function pushScore(){
  if(!DB||!UID||!/^[A-Z0-9]{3}$/.test(S.name))return;clearTimeout(pushT);if(BOARD===null&&boardWait){pushT=setTimeout(pushScore,1500);return}
  pushT=setTimeout(async()=>{
    const p=payload(),key=[p.n,p.xp,p.best,p.bq,p.ks,p.acc,p.tm].join('|');if(key===lastPushed||pushing)return;pushing=true;
    try{await DB.collection('scores').doc(UID).set(p);lastPushed=key;WRITEERR=''}catch(e){WRITEERR=(e&&e.code==='not_granted')?'read-only':'failed';if(e&&e.code==='taken'){WRITEERR='';toast(esc(S.name)+' is already taken. Pick another callsign.',3500);gate(true)}}
    pushing=false;if(V==='ranks')render();
  },1200);
}
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36).toUpperCase().padStart(4,'0').slice(-4)};
/* a downloaded copy hands its score to the online board through the link's #hash (letters, digits, hyphens only) */
/* old downloaded-copy #sync-… links are no longer honoured: their checksum had no secret, so anyone could forge a score. Just clear the hash. */
function takeXfer(){try{if(!/^#sync-/.test(String(location.hash||'')))return;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){location.hash=''}}catch(e){}}
const BAD=['ASS','SEX','FUK','FUC','DIK','TIT','CUM','KKK','NZI','FAG','NIG','CUN','FCK','WTF'];

/* ---------- name gate (mandatory 3 characters) ---------- */
function gate(force){
  const g=$('#gate'),has=!!S.name;
  g.innerHTML='<div class="card"><div class="logo" style="display:grid;place-items:center">'+logo(96,1)+'</div><h2 id="gt" style="margin-top:6px">'+(has?'Change your callsign':'Enter your callsign')+'</h2><p class="mut" style="margin:0">Use exactly 3 letters or numbers, for example <b>ABC</b>. It appears on the leaderboard next to your best score, and only one person can use each callsign.</p><input class="nameinp" id="nm" maxlength="3" minlength="3" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" aria-label="Your 3 character callsign" value="'+esc(S.name||'')+'" placeholder="ABC"><div class="err" id="nerr" role="alert"></div><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn" id="ngo" disabled>'+(has?'Save':'Start the quest')+'</button>'+(has?'<button class="btn g" id="ncx">Cancel</button>':'')+'</div><p class="mut" style="font-size:13px;margin:12px 0 0">Music starts when you continue. Use the 🎵 button any time to mute it.</p></div>'+(has?'':'<button class="skip" id="nskip">Skip for now →</button>');
  g.classList.add('on');
  const inp=$('#nm'),go=$('#ngo');
  const chk=()=>{inp.value=inp.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3);go.disabled=inp.value.length!==3;$('#nerr').textContent=''};
  inp.addEventListener('input',chk);chk();setTimeout(()=>inp.focus(),50);
  const done=()=>{const v=inp.value;if(!/^[A-Z0-9]{3}$/.test(v)){$('#nerr').textContent='Use exactly 3 letters or numbers.';return}if(BAD.includes(v)){$('#nerr').textContent='Please pick a different callsign.';return}if(v!==S.name&&taken(v)){$('#nerr').textContent=v+' is already taken on the leaderboard. Try another one.';sfx.bad&&sfx.bad();return}
    S.name=v;S.skip=0;save();g.classList.remove('on');ensureAudio();if(S.mus)musicOn();sfx.ok();pushScore();render()};
  go.onclick=done;inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!go.disabled)done()});
  if(has)$('#ncx').onclick=()=>g.classList.remove('on');else $('#nskip').onclick=()=>{S.skip=1;save();g.classList.remove('on');ensureAudio();if(S.mus)musicOn();render();toast('You can add a callsign any time from the ??? badge at the top',3000)};
}

/* ---------- XP / level up with auto-closing 3 second window ---------- */
const lvq=[];let lvOpen=false,lvTimer=0,lvRaf=0,lvTo=0;
function addXP(n,x,y){const o=lvl();S.xp=Math.min(1e7,S.xp+(n|0));save();if(x!=null)fly('+'+n+' XP',x,y);const nw=lvl();if(nw>o){for(let l=o+1;l<=nw;l++)lvq.push(l);if(!lvOpen)showLv()}pushScore()}
/* level-up window: closes after 3 s. The ring (SVG stroke-dashoffset) is redrawn every animation frame so it drains smoothly; with animations off it steps once a second. The number counts 3-2-1. */
function showLv(){
  const n=lvq.shift();if(!n){lvOpen=false;return}lvOpen=true;sfx.lvl();rain();vib([40,40,80]);
  const e=$('#lv'),C=2*Math.PI*20;
  e.innerHTML='<div class="card"><div style="display:grid;place-items:center">'+emblem(n)+'</div><div class="mut" style="font-weight:800;letter-spacing:.1em">LEVEL UP</div><div class="big" id="lvt">Level '+n+'</div><p style="margin:4px 0 0;font-weight:700">'+esc(ttl(n))+'</p><div class="cnt" aria-live="off"><div class="cring" id="cring"><svg viewBox="0 0 46 46" aria-hidden="true"><circle class="rt" cx="23" cy="23" r="20"/><circle class="ra" id="carc" cx="23" cy="23" r="20" stroke-dasharray="'+C.toFixed(2)+'" stroke-dashoffset="0"/></svg><b id="csec">3</b></div><span class="mut" id="clab">Closing in 3 seconds</span></div><button class="btn s" id="lvx">Close now</button></div>';
  e.classList.add('on');const t0=performance.now(),DUR=3000,smooth=!reduce();
  const fin=()=>{cancelAnimationFrame(lvRaf);clearInterval(lvTimer);clearTimeout(lvTo);e.classList.remove('on');lvOpen=false;if(lvq.length)setTimeout(showLv,250)};
  const paint=()=>{const left=Math.max(0,DUR-(performance.now()-t0)),s=Math.ceil(left/1000),shown=smooth?left:s*1000;const a=$('#carc'),cs=$('#csec'),cl=$('#clab');
    if(a)a.setAttribute('stroke-dashoffset',(C*(1-shown/DUR)).toFixed(2));if(cs)cs.textContent=s;if(cl)cl.textContent='Closing in '+s+(s===1?' second':' seconds')};
  const frame=()=>{paint();lvRaf=requestAnimationFrame(frame)};
  $('#lvx').onclick=fin;setTimeout(()=>{const b=$('#lvx');b&&b.focus()},30);
  if(smooth)lvRaf=requestAnimationFrame(frame);else lvTimer=setInterval(paint,200);
  lvTo=setTimeout(fin,DUR); /* always closes after 3 s, even if the tab is in the background or animations are off */
}
addEventListener('keydown',e=>{if(e.key==='Escape'&&lvOpen){const b=$('#lvx');b&&b.click()}});
function chk(){const nw=[];BD.forEach(b=>{if(!S.badges[b[0]]&&b[3]()){S.badges[b[0]]=1;nw.push(b)}});return nw}
function badgeToast(nw){if(nw.length){sfx.lvl();toast('<span style="font-size:26px">'+nw[0][1]+'</span><span><b>Badge unlocked</b><br>'+esc(nw[0][2])+'</span>',3000)}}

/* ---------- HUD ---------- */
const TABS=[['home','🏠','Home'],['study','📖','Study'],['quiz','⚡','Quiz'],['test','🎯','Test'],['ranks','🏆','Ranks']];
if(window.X&&typeof window.X==='object'&&window.CSQ_PROOFS)TABS.splice(TABS.length-1,0,['proofs'].concat(Array.isArray(GUIDE.xTab)&&GUIDE.xTab.length===2?GUIDE.xTab.map(String):['✍️','Proofs']));
let V='home',cur=KEYS[0],multi=['all'],sub='notes',cfg={n:'10',kind:'all',tm:'0'},R=null,tm=null,fc=null,gq='';
function fig(im){const alt=String(im[1]).replace(/<[^>]*>/g,'').replace(/["&<>]/g,' ').trim();return '<figure>'+String(im[0]).replace('<svg','<svg role="img" aria-label="'+esc(alt)+'"')+'<figcaption>'+esc(im[1])+'</figcaption></figure>'}
const PAL=LK?LK.palettes:[['cyber','Cyber cyan',190],['blue','Ocean blue',218],['violet','Violet',265],['rose','Neon pink',325],['red','Crimson',352],['amber','Amber',36],['green','Emerald',150]];
if(!PAL.some(x=>x[0]===S.acc))S.acc=PAL[0][0];
const isDark=()=>document.documentElement.dataset.theme==='dark'||(!document.documentElement.dataset.theme&&(GUIDE.defaultTheme==='dark'||(!GUIDE.defaultTheme&&matchMedia('(prefers-color-scheme: dark)').matches)));
function hsl2rgb(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return[f(0),f(8),f(4)].map(x=>Math.round(x*255)).join(',')}
const THM_MOON='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor"/></svg>',THM_SUN='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g></svg>';
function thmIcon(){const b=$('#thm');if(b)b.innerHTML=isDark()?THM_SUN:THM_MOON}
function accent(){thmIcon();const st=document.documentElement.style,p=PAL.find(x=>x[0]===S.acc)||PAL[0],props=['--bg','--bg2','--card','--cardA','--tx','--mut','--ac','--ac2','--bd','--glow','--net','--bt'];
  if(p===PAL[0]){props.forEach(k=>st.removeProperty(k));setMeta(isDark()?(LK?LK.meta.dark:'#050d18'):(LK?LK.meta.light:'#eaf2fb'));return}
  const h=p[2],h2=(h+28)%360,d=isDark(),v=LK?LK.gen(h,d):d?{'--bg':`hsl(${h} 55% 6%)`,'--bg2':`hsl(${h} 50% 10%)`,'--card':`hsl(${h} 45% 13%)`,'--cardA':`hsl(${h} 45% 13% / .86)`,'--tx':`hsl(${h} 40% 95%)`,'--mut':`hsl(${h} 22% 70%)`,'--ac':`hsl(${h} 92% 70%)`,'--ac2':`hsl(${h2} 92% 74%)`,'--bd':`hsl(${h} 40% 21%)`,'--glow':`hsl(${h} 92% 70% / .3)`,'--net':hsl2rgb(h,92,70),'--bt':'#041321'}
   :{'--bg':`hsl(${h} 55% 95%)`,'--bg2':`hsl(${h} 45% 91%)`,'--card':'#fff','--cardA':'rgba(255,255,255,.88)','--tx':`hsl(${h} 55% 11%)`,'--mut':`hsl(${h} 20% 36%)`,'--ac':`hsl(${h} 85% 26%)`,'--ac2':`hsl(${h2} 80% 27%)`,'--bd':`hsl(${h} 35% 84%)`,'--glow':`hsl(${h} 85% 26% / .25)`,'--net':hsl2rgb(h,85,26),'--bt':'#fff'};
  if(p[0]==='amber'&&!d)v['--ac2']=`hsl(${h2} 80% 21%)`;Object.keys(v).forEach(k=>st.setProperty(k,v[k]));setMeta(v['--bg'])}
function setMeta(c){const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',c)}
function theme(){if(S.theme)document.documentElement.dataset.theme=S.theme;accent()}
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',accent)}catch(e){}
function palette(){let p=$('#palpop');const b=$('#pal');if(p){p.remove();b.setAttribute('aria-expanded','false');return}
  p=document.createElement('div');p.id='palpop';p.setAttribute('role','dialog');p.setAttribute('aria-label','Color theme');
  p.innerHTML='<h3>COLOR THEME</h3><div class="sw">'+PAL.map(x=>'<button data-a="'+x[0]+'" aria-pressed="'+(S.acc===x[0])+'" aria-label="'+x[1]+'" title="'+x[1]+'" style="background:'+(LK&&LK.swatch?LK.swatch(x[2]):'linear-gradient(135deg,hsl('+x[2]+' 85% 55%),hsl('+((x[2]+28)%360)+' 85% 62%))')+'"></button>').join('')+'</div>';
  document.body.appendChild(p);b.setAttribute('aria-expanded','true');{const r=b.getBoundingClientRect(),pw=p.offsetWidth,vw=document.documentElement.clientWidth;p.style.top=(r.bottom+8)+'px';p.style.right='auto';p.style.left=Math.max(16,Math.min(vw-pw-16,r.right-pw))+'px'}
  p.querySelectorAll('button').forEach(x=>x.onclick=()=>{S.acc=x.dataset.a;save();accent();sfx.click();p.querySelectorAll('button').forEach(y=>y.setAttribute('aria-pressed',String(y===x)))});
  setTimeout(()=>document.addEventListener('pointerdown',function f(e){if(!p.contains(e.target)&&e.target!==b){p.remove();b.setAttribute('aria-expanded','false');document.removeEventListener('pointerdown',f)}}),0);
  document.addEventListener('keydown',function f(e){if(e.key==='Escape'){p.remove();b.setAttribute('aria-expanded','false');b.focus();document.removeEventListener('keydown',f)}})}
function hud(){
  const l=lvl(),inL=S.xp%PER;
  $('#brandlogo').innerHTML=logo(34)+'<span class="w"><b>'+esc(GUIDE.short)+'</b> QUEST</span>';
  $('#me').innerHTML='<span class="nm" style="font-family:var(--fd);letter-spacing:.14em">'+esc(S.name||'???')+'</span> <span class="mut">Lv '+l+'</span>';$('#me').setAttribute('aria-label',(S.name||'???')+' Lv '+l+', change your 3 letter callsign');
  $('#stv').textContent=R?R.streak:0;
  $('#xpbar').firstElementChild.style.width=(inL/PER*100)+'%';
  const m=$('#mus'),s=$('#snd');m.classList.toggle('off',!S.mus);m.classList.toggle('on',!!S.mus);m.setAttribute('aria-pressed',S.mus?'true':'false');s.classList.toggle('off',!S.snd);s.setAttribute('aria-pressed',S.snd?'true':'false');
}
function tabs(){$('#tabs').classList.toggle('many',TABS.length>5);$('#tabs').innerHTML=TABS.map(t=>'<button class="tab '+((V===t[0]||(V==='run'&&R&&R.mode===t[0])||(V==='res'&&R&&R.mode===t[0]))?'on':'')+'" data-v="'+t[0]+'"><span class="ti">'+t[1]+'</span> <span class="tl">'+t[2]+'</span></button>').join('');$('#tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{sfx.click();go(b.dataset.v)})}
function chips(){const el=$('#chips');
  if(V==='home'||V==='run'||V==='res'||V==='ranks'||(V==='study'&&sub!=='notes'&&sub!=='flash'&&sub!=='gloss')){el.style.display='none';return}
  el.style.display='flex';
  const allOk=V!=='study'||sub==='gloss';
  const sel=(V==='study'&&!allOk)?[cur]:(V==='study'?[cur]:multi);
  const items=(allOk?[['all','★','All']]:[]).concat(KEYS.map(k=>[k,k==='E'?'✉':(/^§/.test(XN(k)||'')?XN(k).slice(1):k),esc(chName(k))]));
  el.innerHTML=items.map(it=>{const k=it[0],on=sel.includes(k),p=k==='all'?Math.round(KEYS.reduce((a,c)=>a+prog(c),0)/KEYS.length):prog(k);return '<button class="chip '+(on?'on':'')+'" data-k="'+esc(k)+'" aria-pressed="'+on+'" aria-label="'+(k==='all'?'All chapters':esc(chName(k))+' '+esc(CH[k][0]))+', '+p+' percent"><span class="ring" style="--p:'+p+'"><b data-g="'+esc(it[1])+'"></b></span><small>'+it[2]+'</small></button>'}).join('');
  el.querySelectorAll('button').forEach(b=>b.onclick=()=>{sfx.click();pick(b.dataset.k)})}
function pick(k){if(V==='study'){cur=k;fc=null}else{if(k==='all')multi=['all'];else{multi=multi.filter(x=>x!=='all');multi=multi.includes(k)?multi.filter(x=>x!==k):multi.concat(k);if(!multi.length)multi=['all']}}render()}
/* PC: the mouse wheel scrolls the chapter chips, top tabs and Study mode bar sideways when they overflow */
document.addEventListener('wheel',e=>{const el=e.target.closest&&e.target.closest('#chips,#tabs,.tog.sq-many');if(!el||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;const max=el.scrollWidth-el.clientWidth;if(max<2)return;const d=e.deltaMode===1?e.deltaY*16:e.deltaY;if((d<0&&el.scrollLeft<=0)||(d>0&&el.scrollLeft>=max-1))return;el.scrollLeft+=d;e.preventDefault()},{passive:false});
const SPOS={}; /* Study scroll spot per sub-tab and chapter, so leaving Study and coming back keeps your place */
function go(v,keep){if(V==='study')SPOS[sub+'|'+cur]=scrollY;if(V==='run'&&v!=='run'){pauseClock();persist()} /* leaving a run pauses its clock and keeps it for later */
  if(!keep&&(v==='quiz'||v==='test')&&enterRun(v))v='run'; /* an unfinished run of that mode is shown instead of the setup screen */
  V=v;if(v!=='run'){clearInterval(tm);tm=0}if(v==='study'&&cur==='all'&&sub!=='gloss')cur=KEYS[0];render();{const y=v==='study'?SPOS[sub+'|'+cur]||0:0;if(y)scrollTo(0,y);else scrollTo({top:0,behavior:reduce()?'auto':'smooth'})}if(V==='run')resumeClock();saveView(0)}
let API=null;const getAPI=()=>API||(API=Object.freeze({main,esc,sfx,addXP:(n,x,y)=>{addXP(n,x,y);badgeToast(chk())},chName,chTitle,KEYS,CH:()=>CH,sel:()=>multi.slice(),save,state:S,rerender:()=>render(),reduce}));
function render(){document.body.dataset.view=V;tabs();chips();hud();({home,study,quiz:()=>setup('quiz'),test:()=>setup('test'),ranks,run,res,proofs:()=>window.CSQ_PROOFS.render(getAPI())}[V]||home)();saveView()}
$('#thm').onclick=()=>{const d=isDark();S.theme=d?'light':'dark';theme();save();sfx.click()};
$('#mus').onclick=()=>{S.mus=S.mus?0:1;save();if(S.mus)musicOn();else musicOff();hud();toast(S.mus?(PR.mute?'🔇 Music on, but all sounds are muted in the menu':'🎵 Music on'):'🔇 Music muted',1800)};
$('#snd').onclick=()=>{S.snd=S.snd?0:1;save();hud();if(S.snd)sfx.click()};
$('#me').onclick=()=>gate(!!S.name);$('#pal').onclick=palette;

/* ---------- home ---------- */
/* Knowledge studied card (home): total, per-chapter breakdown, missed-question review and weak spots */
function ksCard(){const k=kstat(),p=k.n?Math.round(100*k.d/k.n):0,ms=missed(),wk=weakHome();
  return '<div class="card sq-ks" id="ksc"><div class="sq-top"><h3>Knowledge studied</h3><span class="sq-pct">'+p+'%</span><span class="mut">'+k.d+' of '+k.n+' topics</span></div><div class="bar" role="progressbar" aria-label="Knowledge studied" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'"><i style="width:'+p+'%"></i></div>'
  +'<div class="mut" style="font-size:13px">Every note and glossary card you marked known or flipped, plus every question you last answered correctly.</div>'
  +'<details class="sq-det"'+(innerWidth>=700?' open':'')+'><summary>By '+UNITS().toLowerCase().replace(/s$/,'')+'</summary><div class="sq-chg">'+KEYS.map(c=>{const b=k.by[c]||[0,0],q=b[1]?Math.round(100*b[0]/b[1]):0;return '<div class="sq-chr" data-c="'+esc(c)+'"><div class="l"><span>'+esc(chName(c))+' · '+esc(SECM(c)?SECM(c)[2]:CH[c][0])+'</span><b>'+b[0]+'/'+b[1]+'</b></div><div class="bar"><i style="width:'+q+'%"></i></div></div>'}).join('')+'</div></details>'
  +((ms.length||wk.length)?'<div class="sq-act">'+(wk.length?'<div class="t" id="wkl"><b>Weak spots</b>: '+wk.map(w=>esc(chName(w.c))+' '+w.p+'%').join(' · ')+'</div><button class="btn s g" id="wkb">Practice weak spots</button>':'')+(ms.length?'<button class="btn s" id="rvm">🔁 Review missed ('+ms.length+')</button>':'')+'</div>':'')+'</div>'}
function home(){
  const l=lvl(),inL=S.xp%PER,acc=S.ans?Math.round(100*S.cor/S.ans):0,tot=ALLQ.length,sd=streakDays();
  const top=[...S.hist].sort((a,b)=>b.pct-a.pct||b.n-a.n).slice(0,3);
  main.innerHTML='<div class="page"><div class="card hero"><div class="logo">'+logo(116,1)+'</div><div class="t"><div class="mut" style="font-weight:800;letter-spacing:.1em;font-size:12px">WELCOME BACK, '+esc(S.name||'')+'</div><h1 style="font-size:28px;margin:2px 0">'+esc(ttl())+' · Level '+l+'</h1><div class="bar" style="margin:8px 0"><i style="width:'+(inL/PER*100)+'%"></i></div><div class="mut" style="font-size:14px">'+inL+' / '+PER+' XP to level '+(l+1)+' · '+S.xp+' XP total · <span id="dstreak" title="Days in a row you studied (answered a question, marked a card known or flipped a flashcard)">'+(sd?'🔥 '+sd+'-day streak':'🔥 no streak yet')+'</span></div><div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="q10">⚡ Quick 10</button><button class="btn g" id="t30">🎯 Full test</button></div></div></div>'
  +'<div class="stat" style="margin-bottom:14px"><div><b>'+tot+'</b>questions</div>'+(G.length?'<div><b>'+G.length+'</b>glossary terms</div>':'<div><b>'+Object.values(N).reduce((n,a)=>n+a.length,0)+'</b>study notes</div>')+'<div><b>'+acc+'%</b>accuracy</div><div><b>'+S.bestTest+'%</b>best test</div></div>'
  +(pgBy('cram')?'<div class="'+crCls()+'">'+crTop('Didn’t study?','The most important things to know, most useful first. They help you work out the harder questions too.','<button type="button" class="btn" id="cram">Start cramming</button>')+'</div>':'')
  +ksCard()
  +'<h2 style="margin:6px 0 10px">'+UNITS()+'</h2><div class="grid">'+KEYS.map((k,i)=>{const p=prog(k);return '<div class="card hv" style="display:flex;flex-direction:column;animation-delay:'+i*.04+'s"><div style="display:flex;gap:12px;align-items:center"><span class="cico" aria-hidden="true">'+esc(CH[k][1])+'</span><div style="min-width:0"><h3 style="margin:0">'+esc(chTitle(k))+'</h3><div class="mut" style="font-size:14px">'+esc(chSub(k))+'</div></div></div><div style="margin-top:auto"><div class="bar" style="margin:12px 0 8px"><i style="width:'+p+'%"></i></div><div class="mut" style="font-size:13px">'+p+'% mastered · '+POOLN(k)+' questions</div><div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap"><button class="btn s g" data-s="'+esc(k)+'">Study</button><button class="btn s" data-q="'+esc(k)+'">Quiz</button></div></div></div>'}).join('')+'</div>'
  +'<h2 style="margin:6px 0 10px">Badges</h2><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr))">'+BD.map(b=>'<div class="badge '+(S.badges[b[0]]?'':'off')+'"><span aria-hidden="true">'+b[1]+'</span>'+b[2]+'</div>').join('')+'</div>'
  +(top.length?'<div class="card"><h3>Your best runs</h3>'+top.map(h=>'<div style="display:flex;justify-content:space-between;padding:4px 0"><span>'+(h.mode==='test'?'🎯':'⚡')+' '+esc(h.scope)+'</span><b>'+h.pct+'%</b></div>').join('')+'</div>':'')+'</div>';
  {const cr=$('#cram');if(cr)cr.onclick=()=>{sub='pg:cram';fc=null;go('study')}}
  $('#q10').onclick=()=>{multi=['all'];cfg.kind='all';cfg.n='10';start('quiz')};$('#t30').onclick=()=>{multi=['all'];cfg.kind='all';cfg.n='40';go('test',1)};
  {const rv=$('#rvm'),wk=$('#wkb');if(rv)rv.onclick=reviewMissed;if(wk)wk.onclick=()=>practiceWeak(weakHome().map(w=>w.c))}
  main.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{cur=b.dataset.s;sub='notes';go('study')});
  main.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{multi=[b.dataset.q];go('quiz',1)});
}

/* ---------- study ---------- */
const cards=c=>N[c].map((s,i)=>{const j=s.indexOf(' — ');return{k:c+':'+i,t:j>0?s.slice(0,j):'Note',d:j>0?s.slice(j+3):s}});
const gcards=c=>G.map((g,i)=>({k:'g'+i,c:g[0],t:g[1],x:g[2],d:g[3]})).filter(g=>c==='all'||g.c===c);
/* ---------- study extras: extra pages (PG), bookmarks list, search, cheat sheet ---------- */
/* PG (contract C5): optional extra study pages from the content file; shape is validated here (plain text only, limits as in CONTENT-FORMAT.md). Row/group indexes stay the original ones so bookmark keys are stable. */
let PGC=null;
function pgs(){if(PGC)return PGC;const a=Array.isArray(window.PG)?window.PG:[],out=[],ids=new Set(),str=(v,m)=>typeof v==='string'?v.slice(0,m):'',isO=v=>v&&typeof v==='object'&&!Array.isArray(v);
  a.slice(0,12).forEach(p=>{if(!isO(p))return;const id=str(p.id,20);if(!/^[a-z0-9-]{2,20}$/.test(id)||ids.has(id)||(p.kind!=='list'&&p.kind!=='order'))return;ids.add(id);
    const groups=(Array.isArray(p.groups)?p.groups:[]).slice(0,40).map(g=>{g=isO(g)?g:{};const c=typeof g.c==='string'&&Object.prototype.hasOwnProperty.call(CH,g.c)?g.c:'';
      return{h:str(g.h,120),c,rows:(Array.isArray(g.rows)?g.rows:[]).slice(0,200).map(r=>{r=isO(r)?r:{};const s=p.kind==='order'&&typeof r.s==='number'&&r.s>=1&&r.s<=100?r.s:0;return{t:str(r.t,80),d:str(r.d,600),n:str(r.n,300),s}})}});
    out.push({id,icon:str(p.icon,4),label:str(p.label,16)||id,title:str(p.title,80),intro:str(p.intro,400),kind:p.kind,quiz:p.quiz==='v'||(typeof p.quiz==='string'&&p.quiz!=='all'&&ALLQ.some(q=>q.c===p.quiz&&p.quiz!=='v'))?p.quiz:'',typ:p.type===true,groups})});
  return PGC=out}
const pgBy=id=>pgs().find(p=>p.id===id);
const nt=(c,i)=>{const s=String(N[c][i]),j=s.indexOf(' — ');return{t:j>0?s.slice(0,j):'Note',d:j>0?s.slice(j+3):s}};
const hasN=(c,i)=>Object.prototype.hasOwnProperty.call(N,c)&&Array.isArray(N[c])&&N[c][i]!=null;
const ctag=c=>c?'<span class="tag">'+esc(chName(c))+'</span>':'';
const noteItem=(c,i)=>{const n=nt(c,i);return '<div class="note">'+ctag(c)+'<b>'+esc(n.t)+'</b> — '+esc(n.d)+'<div class="sq-row">'+bmBtn('n:'+c+':'+i,'note: '+n.t)+'<button type="button" class="btn g s" data-go="'+esc(c+':'+i)+'">Go to note</button></div></div>'};
const glItem=i=>{const g=G[i];return '<div class="gl">'+bmBtn('g:'+i,'glossary term: '+g[1])+'<b>'+esc(g[1])+'</b>'+(g[2]?'<span class="ex">'+esc(g[2])+'</span>':'')+'<span class="tag" style="margin-left:8px">'+esc(chName(g[0]))+'</span><div style="margin-top:4px">'+esc(g[3])+'</div></div>'};
const qItem=q=>'<div class="note">'+ctag(q.c)+'<span class="tag">'+KIND[q.t]+'</span><b>'+esc(q.q)+'</b><div style="margin-top:6px">Answer: <span style="color:var(--ok);font-weight:700">'+esc(ansT(q))+'</span></div>'+(q.e?'<div class="mut" style="margin-top:4px">'+esc(q.e)+'</div>':'')+'<div class="sq-row">'+bmBtn('q:'+q.k,'question: '+q.q)+'</div></div>';
const pgItem=(p,gi,ri,pre,go)=>{const g=p.groups[gi],r=g.rows[ri];return '<div class="gl">'+bmBtn('pg:'+p.id+':'+gi+':'+ri,p.label+': '+r.t)+'<b>'+esc(pre||'')+esc(r.t)+'</b>'+(g.c?'<span class="tag" style="margin-left:8px">'+esc(chName(g.c))+'</span>':'')+(go?'<span class="tag" style="margin-left:8px">'+esc(p.icon+' '+p.label)+'</span>':'')+(r.d?'<div style="margin-top:4px">'+esc(r.d)+'</div>':'')+(r.n?'<div class="mut" style="margin-top:4px;font-size:14px">'+esc(r.n)+'</div>':'')+(go?'<div class="sq-row"><button type="button" class="btn g s" data-gopg="'+esc(p.id)+'">Open page</button></div>':'')+'</div>'};
/* the cram page (PG id "cram"): its own design per look (app.css, "cram page"); Finals get the second accent and a stamp */
const CRK={default:'Priority alert',origins:'First things first',cosmos:'Mission essentials',chalk:'Know this cold',circuit:'Boot order: load first'};
const crFin=()=>/-final$/.test(String(GUIDE.id)),crLook=()=>Object.prototype.hasOwnProperty.call(CRK,GUIDE.look)?GUIDE.look:'default',crCls=()=>'cram cr-'+crLook()+(crFin()?' cr-final':'');
const crTop=(t,d,x)=>'<div class="card cr-top"><div class="cr-k">'+esc(CRK[crLook()])+(crFin()?'<span class="cr-st">Final</span>':'')+'</div><h2>🚨 '+esc(t)+'</h2>'+(d?'<div class="mut">'+esc(d)+'</div>':'')+(x||'')+'</div>';
function cramPage(p){return '<div class="'+crCls()+'">'+crTop(p.title||p.label,p.intro)+p.groups.map((g,gi)=>{const m=/^(\d+)\.\s+(.*)$/.exec(g.h)||[0,gi+1,g.h];
  return '<section class="cr-sec"><h3 class="cr-h"><span class="cr-n">'+esc(m[1])+'</span><span class="cr-ht">'+esc(m[2])+(gi?'':' <span class="cr-top1">Most important</span>')+'</span></h3>'+g.rows.map((r,ri)=>r.t?pgItem({id:p.id,label:p.label,groups:p.groups.map(x=>({c:'',rows:x.rows}))},gi,ri,'',false):'').join('')+'</section>'}).join('')+'</div>'}
function pgPage(p){if(p.id==='cram')return cramPage(p);const ord=p.kind==='order';let h='<div class="card"><h2>'+esc(p.icon)+' '+esc(p.title||p.label)+'</h2>'+(p.intro?'<div class="mut">'+esc(p.intro)+'</div>':'')+(p.quiz?(n=>n?'<div class="sq-row" style="margin-top:10px"><button type="button" class="btn" data-pgq="quiz" data-pgc="'+esc(p.quiz)+'">⚡ '+(p.quiz==='v'?'Quiz the verses':'Quiz these')+' ('+n+')</button><button type="button" class="btn g" data-pgq="test" data-pgc="'+esc(p.quiz)+'">🎯 '+(p.quiz==='v'?'Verse test':'Test these')+'</button></div>':'')(ALLQ.filter(q=>p.quiz==='v'?q.t==='v':q.c===p.quiz).length):'')+'</div>',k=0;
  if(p.quiz==='v'&&rdRows(p).length>3)h+='<div class="card"><h2>⌨️ Type the reference</h2><div class="mut">Read the line, then type the passage it goes with, like Genesis 2:24. Short book names work too (Gen, Ps, 1 Pet).</div><div id="rdq" class="gl" style="margin-top:10px"></div><label class="lab" for="rdin">Reference</label><input class="search" id="rdin" autocomplete="off" autocapitalize="words" spellcheck="false"><div class="sq-row"><button type="button" class="btn" id="rdchk">Check</button><button type="button" class="btn g" id="rdshow">Show answer</button><button type="button" class="btn g" id="rdnext">Next</button></div><div id="rdres" aria-live="polite"></div><div class="mut" id="rdsc" style="margin-top:6px"></div></div>';
  if(ord){const all=[];p.groups.forEach(g=>g.rows.forEach(r=>{if(r.t)all.push(r)}));const mx=Math.max(1,...all.map(r=>r.s)),sun=/\bsun\b/i.test(p.title+' '+(p.groups[0]?p.groups[0].h:''));
    h+='<div class="card"><div class="mut sq-hint">Scroll sideways to see the whole strip →</div><div class="sq-ord" role="region" tabindex="0" aria-label="'+esc(p.label)+' in order, scrolls sideways"><ol class="sq-os">'+(sun?'<li class="sq-sun"><span class="sq-cw" aria-hidden="true">☀</span><span class="sq-n">Sun</span></li>':'')+all.map((r,i)=>{const px=r.s?Math.round((18+46*Math.sqrt(r.s/mx))*10)/10:30;return '<li><span class="sq-cw"><span class="sq-c" style="width:'+px+'px;height:'+px+'px"><b aria-hidden="true">'+(i+1)+'</b></span></span><span class="sq-n">'+esc(r.t)+'</span></li>'}).join('')+'</ol></div></div>'}
  p.groups.forEach((g,gi)=>{const rs=g.rows.map((r,ri)=>r.t?ri:-1).filter(x=>x>=0);if(!rs.length&&!g.h)return;h+=(g.h?'<h3 class="sq-gh">'+esc(g.h)+(g.c?' '+ctag(g.c):'')+'</h3>':'')+rs.map(ri=>{k++;return pgItem(p,gi,ri,ord?k+'. ':'',false)}).join('')});
  if(p.typ){const vs=vtRows(p);if(vs.length)h+='<div class="card"><h2>✍️ Write it from memory</h2><div class="mut">Pick one, write it out, then check it. Capital letters and punctuation do not count.</div><label class="lab" for="vtsel">Verse</label><select class="search" id="vtsel">'+vs.map((r,i)=>'<option value="'+i+'"'+(i===vt.i?' selected':'')+'>'+esc(r.t)+'</option>').join('')+'</select><label class="lab" for="vtin">Your answer</label><textarea class="search" id="vtin" rows="4" autocomplete="off" spellcheck="false">'+esc(vt.x)+'</textarea><div class="sq-row"><button type="button" class="btn" id="vtchk">Check</button><button type="button" class="btn g" id="vtshow">Show it</button></div><div id="vtres" aria-live="polite"></div></div>'}
  return h}
/* write-it-from-memory checker (PG "type": true): word-for-word compare that ignores case and punctuation; LCS marks missing and extra words */
let vt={i:0,x:''};
const vtRows=p=>{const a=[];p.groups.forEach(g=>g.rows.forEach(r=>{if(r.t&&r.d)a.push(r)}));return a};
const vtW=s=>String(s).toLowerCase().replace(/[‘’']/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
function vtCheck(want,got){const a=vtW(want),b=vtW(got),n=a.length,m=b.length,L=[];for(let i=0;i<=n;i++)L.push(new Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=a[i]===b[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  const miss=[],extra=[];let i=0,j=0;while(i<n||j<m){if(i<n&&j<m&&a[i]===b[j]){i++;j++}else if(j<m&&(i>=n||L[i][j+1]>=L[i+1][j]))extra.push(b[j++]);else miss.push(i++)}
  return{ok:!miss.length&&!extra.length&&n>0,n,right:n-miss.length,miss,extra,a}}
/* type-the-reference drill (PG pages with quiz "v"): shows a row's text (what the passage is used for, or its words), you type the reference */
let rd={pid:'',o:[],i:0,ok:0,bad:0,done:0};
const rdRows=p=>vtRows(p).filter(r=>!/to confirm/i.test(r.n||'')&&/\d/.test(r.t));
const BK={gen:'genesis',ge:'genesis',gn:'genesis',ex:'exodus',exo:'exodus',exod:'exodus',lev:'leviticus',num:'numbers',deut:'deuteronomy',dt:'deuteronomy',jos:'joshua',josh:'joshua',ps:'psalm',psa:'psalm',psalms:'psalm',pss:'psalm',prov:'proverbs',pro:'proverbs',prv:'proverbs',eccl:'ecclesiastes',ecc:'ecclesiastes',isa:'isaiah',jer:'jeremiah',zech:'zechariah',zec:'zechariah',mt:'matthew',matt:'matthew',mat:'matthew',mk:'mark',mrk:'mark',lk:'luke',luk:'luke',jn:'john',jhn:'john',joh:'john',rom:'romans',cor:'corinthians',heb:'hebrews',pet:'peter',pt:'peter',tit:'titus',rev:'revelation',revelations:'revelation',col:'colossians',jas:'james',eph:'ephesians',gal:'galatians',phil:'philippians',thess:'thessalonians',tim:'timothy'};
const rdN=s=>{let x=String(s).toLowerCase().replace(/[‐-―−]/g,'-').replace(/\./g,' ').replace(/\band\b|&/g,',').replace(/\s*([:,;-])\s*/g,'$1').replace(/\s+/g,' ').trim();
  x=x.replace(/^(iii|ii|i|1st|2nd|3rd|first|second|third)\s+/,(m,r)=>({i:'1',ii:'2',iii:'3','1st':'1','2nd':'2','3rd':'3',first:'1',second:'2',third:'3'})[r]+' ');
  return x.replace(/[a-z]+/g,w=>BK[w]||w).replace(/\s+/g,'')};
const rdBook=s=>rdN(s).replace(/[:,;-].*$/,'');
function rdWire(p){const q=$('#rdq'),inp=$('#rdin'),res=$('#rdres'),sc=$('#rdsc');if(!p||!q||!inp)return;const rows=rdRows(p),all=vtRows(p); /* prompts skip rows marked (to confirm); answers accept every row with the same text */
  if(rd.pid!==p.id||!rd.o.length){rd={pid:p.id,o:shuffle(rows.map((r,i)=>i)),i:0,ok:0,bad:0,done:0}}
  const cur=()=>rows[rd.o[rd.i%rd.o.length]],score=()=>{sc.textContent=rd.done?'Right '+rd.ok+' · missed '+rd.bad+' · '+Math.max(0,rows.length-rd.done)+' left this round':rows.length+' passages, in random order'};
  const show=()=>{const r=cur();q.innerHTML='<div>'+esc(r.d)+'</div>';inp.value='';res.textContent='';rd.ans=0;score()};
  const answer=(ok,typed)=>{const r=cur(),same=all.filter(x=>x.d===r.d).map(x=>x.t);if(!rd.ans){rd.ans=1;rd.done++;ok?rd.ok++:rd.bad++}
    res.innerHTML='<div class="gl" style="margin-top:8px"><b>'+(ok?'✓ Right: ':typed?'✗ Not quite. It is ':'It is ')+esc(same.join(' or '))+'</b>'+(r.n?'<div class="mut" style="margin-top:4px;font-size:14px">'+esc(r.n)+'</div>':'')+'</div>';if(ok){sfx.ok();touchDay();save()}score()};
  $('#rdchk').onclick=()=>{const r=cur(),got=inp.value.slice(0,80);if(!rdN(got)){res.innerHTML='<div class="mut" style="margin-top:8px">Type a reference first.</div>';return}
    const ok=all.some(x=>x.d===r.d&&rdN(x.t)===rdN(got));if(ok||rd.ans){answer(ok,1);return}
    if(all.some(x=>x.d===r.d&&rdBook(x.t)===rdBook(got)&&rdN(x.t).split(':')[0]===rdN(got).split(':')[0])){res.innerHTML='<div class="mut" style="margin-top:8px">Close: right book and chapter. Check the verse numbers.</div>';return}
    answer(false,1)};
  $('#rdshow').onclick=()=>answer(false,0);
  $('#rdnext').onclick=()=>{rd.i++;if(rd.i%rd.o.length===0){rd.o=shuffle(rd.o);rd.ok=rd.bad=rd.done=0}show();inp.focus()};
  inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();(rd.ans?$('#rdnext'):$('#rdchk')).click()}};
  show()}
function vtWire(p){const sel=$('#vtsel'),inp=$('#vtin'),res=$('#vtres');if(!p||!sel||!inp||!res)return;const vs=vtRows(p);
  sel.onchange=()=>{vt.i=+sel.value||0;res.textContent=''};inp.oninput=()=>{vt.x=inp.value.slice(0,2000)};
  $('#vtshow').onclick=()=>{const r=vs[vt.i]||vs[0];res.innerHTML='<div class="gl"><b>'+esc(r.t)+'</b><div style="margin-top:4px">'+esc(r.d)+'</div></div>'};
  $('#vtchk').onclick=()=>{const r=vs[vt.i]||vs[0],got=inp.value.slice(0,2000);if(!vtW(got).length){res.innerHTML='<div class="mut" style="margin-top:8px">Write the verse in the box first.</div>';return}
    const c=vtCheck(r.d,got),ms=new Set(c.miss);if(c.ok){sfx.ok();touchDay();save()}
    res.innerHTML='<div class="gl"><b>'+(c.ok?'✓ Word for word!':c.right+' of '+c.n+' words in the right place')+'</b>'+(c.ok?'':'<div style="margin-top:6px">'+c.a.map((w,i)=>ms.has(i)?'<mark>'+esc(w)+'</mark>':esc(w)).join(' ')+'</div><div class="mut" style="margin-top:6px;font-size:14px">Highlighted: words you left out or changed.'+(c.extra.length?' Extra words: '+esc(c.extra.slice(0,12).join(', '))+(c.extra.length>12?' …':'')+'.':'')+'</div>')+'</div>'}}
/* saved tab: every bookmarked note, glossary row, extra-page row and question, grouped by type */
function savedHTML(){const ks=Object.keys(S.bm),L={n:[],g:[],p:[],q:[]};
  ks.forEach(k=>{let m;if(m=/^n:([A-Za-z0-9]{1,8}):(\d{1,5})$/.exec(k)){if(hasN(m[1],+m[2]))L.n.push([KEYS.indexOf(m[1]),+m[2],m[1]])}else if(m=/^g:(\d{1,5})$/.exec(k)){if(G[+m[1]])L.g.push(+m[1])}else if(m=/^q:((?:s|ga|gd)\d{1,5})$/.exec(k)){if(QBY[m[1]])L.q.push(QBY[m[1]])}else if(m=/^pg:([a-z0-9-]{2,20}):(\d{1,3}):(\d{1,4})$/.exec(k)){const p=pgBy(m[1]),g=p&&p.groups[+m[2]],r=g&&g.rows[+m[3]];if(r&&r.t)L.p.push([pgs().indexOf(p),+m[2],+m[3],p])}});
  L.n.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);L.g.sort((a,b)=>a-b);L.p.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);L.q.sort((a,b)=>ALLQ.indexOf(a)-ALLQ.indexOf(b));
  const tot=L.n.length+L.g.length+L.p.length+L.q.length;
  let h='<div class="card"><h2 id="svh" tabindex="-1">⭐ Saved</h2>'+(tot?'<div class="mut">'+tot+' saved item'+(tot===1?'':'s')+'. Tap the ★ on an item to remove it.</div>'+(L.q.length?'<div style="margin-top:10px"><button class="btn" id="svq">Quiz my saved questions ('+L.q.length+')</button></div>':'<div class="mut" style="margin-top:6px">Save a question from the quiz feedback, the review after a run or the Search tab to quiz yourself on it later.</div>'):'<div class="mut">Nothing saved yet. Tap the ☆ on a note, glossary term, flashcard, quiz answer or extra-page row to keep it here for later.</div>')+'</div>';
  const sec=(t,n,x)=>n?'<h3 class="sq-gh">'+t+' ('+n+')</h3>'+x:'';
  h+=sec('Notes',L.n.length,L.n.map(a=>noteItem(a[2],a[1])).join(''))+sec('Glossary',L.g.length,L.g.map(glItem).join(''))+sec('Extra pages',L.p.length,L.p.map(a=>pgItem(a[3],a[1],a[2],'',true)).join(''))+sec('Questions',L.q.length,L.q.map(qItem).join(''));
  return{h,qs:L.q}}
/* search: notes (title + text), glossary (term, acronym, definition), hand-written questions (stem, correct answer, explanation) and extra-page rows; every typed word must match */
let SIDX=null,sq='',sqn={};
function sidx(){if(SIDX)return SIDX;const a=[];
  KEYS.forEach(c=>(N[c]||[]).forEach((s,i)=>a.push({ty:'n',c,i,h:String(s).toLowerCase()})));
  G.forEach((g,i)=>a.push({ty:'g',i,h:(g[1]+' '+g[2]+' '+g[3]).toLowerCase()}));
  ALLQ.forEach(q=>{if(q.k[0]==='s')a.push({ty:'q',q,h:(q.q+' '+ansT(q)+' '+q.e).toLowerCase()})});
  pgs().forEach(p=>p.groups.forEach((g,gi)=>g.rows.forEach((r,ri)=>{if(r.t)a.push({ty:'p',p,gi,ri,h:(r.t+' '+r.d+' '+r.n).toLowerCase()})})));
  return SIDX=a}
const SPAGE=50;
function searchHTML(){const w=sq.toLowerCase().split(/\s+/).filter(Boolean);if(!w.length)return '<div class="mut" style="margin:6px 4px">Type one or more words. Every word has to match. Notes, glossary terms, questions with their answers and explanations'+(pgs().length?' and the extra pages':'')+' are searched.</div>';
  const hit=sidx().filter(x=>w.every(t=>x.h.includes(t))),by={};hit.forEach(x=>{const g=x.ty==='p'?'p:'+x.p.id:x.ty;(by[g]=by[g]||[]).push(x)});
  const defs=[['n','Notes'],['g','Glossary'],['q','Questions']].concat(pgs().map(p=>['p:'+p.id,esc(p.icon+' '+p.label)])),R_={n:x=>noteItem(x.c,x.i),g:x=>glItem(x.i),q:x=>qItem(x.q)};
  let h='<div class="mut" style="margin:6px 4px" id="scount">'+hit.length+' result'+(hit.length===1?'':'s')+'</div>';
  defs.forEach(d=>{const l=by[d[0]];if(!l)return;const cap=sqn[d[0]]||SPAGE;h+='<h3 class="sq-gh" tabindex="-1" data-sg="'+esc(d[0])+'">'+d[1]+' ('+l.length+')</h3>'+l.slice(0,cap).map(x=>x.ty==='p'?pgItem(x.p,x.gi,x.ri,'',true):R_[x.ty](x)).join('')+(l.length>cap?'<button type="button" class="btn g s" data-more="'+esc(d[0])+'">Show more ('+(l.length-cap)+' more)</button>':'')});
  return h||'<div class="mut">No matches.</div>'}
/* printable cheat sheet: a print-only container with every note and glossary row; body.sq-printing (CSS @media print) hides the rest of the page */
function sheet(){const old=$('#sq-print');if(old)old.remove();const d=document.createElement('div');d.id='sq-print';d.setAttribute('aria-hidden','true');
  let h='<h1>'+esc(GUIDE.name)+' cheat sheet</h1>';
  KEYS.forEach(c=>{h+='<h2>'+esc(chName(c))+' · '+esc(chSub(c))+'</h2>'+(N[c]||[]).map(s=>{s=String(s);const j=s.indexOf(' — ');return '<div class="it">'+(j>0?'<b>'+esc(s.slice(0,j))+'</b> — '+esc(s.slice(j+3)):esc(s))+'</div>'}).join('')});
  if(G.length)h+='<h2>Glossary</h2>'+G.map(g=>'<div class="it"><b>'+esc(g[1])+'</b>'+(g[2]?' ('+esc(g[2])+')':'')+': '+esc(g[3])+'</div>').join('');
  d.innerHTML=h;document.body.appendChild(d);document.body.classList.add('sq-printing');
  const done=()=>{document.body.classList.remove('sq-printing');d.remove();removeEventListener('afterprint',done)};addEventListener('afterprint',done);if(window.CSQ_MATH)CSQ_MATH.apply(d);try{window.print()}catch(e){done()}}
function bmToggle(b){const k=b.dataset.bm;if(!/^[A-Za-z0-9:-]{1,40}$/.test(k||''))return;
  if(S.bm[k])delete S.bm[k];else{if(Object.keys(S.bm).length>=1000){toast('Your saved list is full (1000). Remove one first.',2400);return}S.bm[k]=1}S.bmt=Date.now();save();sfx.click();
  const on=!!S.bm[k];main.querySelectorAll('[data-bm]').forEach(x=>{if(x.dataset.bm===k){x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);x.textContent=on?'★':'☆';x.title=on?'Saved. Tap to remove':'Save for later'}});
  if(V==='study'&&sub==='saved'){const all=[...main.querySelectorAll('[data-bm]')],ix=all.indexOf(b);study();const nb=[...main.querySelectorAll('[data-bm]')],t=nb[Math.min(ix,nb.length-1)]||$('#svh');if(t)t.focus()}}
/* one delegated click handler for the study extras (bookmark, go to note / page, show more, quiz saved, cheat sheet) */
main.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-bm],[data-go],[data-gopg],[data-more],[data-pgq],#svq,#sheet');if(!t)return;
  if(t.dataset.bm!=null)return bmToggle(t);
  if(V!=='study')return;
  if(t.id==='sheet')return sheet();
  if(t.dataset.pgq){const m=t.dataset.pgq==='test'?'test':'quiz',c=t.dataset.pgc||'v';if(c==='v'){multi=['all'];cfg.kind='v'}else{multi=[c];cfg.kind='all'}go(m);return}
  if(t.id==='svq'){const l=savedHTML().qs;if(l.length)start('quiz',l,'Saved questions');return}
  if(t.dataset.gopg!=null){const p=pgBy(t.dataset.gopg);if(p){sub='pg:'+p.id;fc=null;render();const b=main.querySelector('[data-sb="'+sub+'"]');if(b)b.focus()}return}
  if(t.dataset.more!=null){const g=t.dataset.more;sqn[g]=(sqn[g]||SPAGE)+SPAGE;const r=$('#sres');if(r){r.innerHTML=searchHTML();const h=r.querySelector('[data-sg="'+g+'"]');if(h)h.focus()}return}
  if(t.dataset.go!=null){const m=/^([A-Za-z0-9]{1,8}):(\d{1,5})$/.exec(t.dataset.go);if(!m||!hasN(m[1],+m[2]))return;sub='notes';cur=m[1];fc=null;render();const el=main.querySelectorAll('.note')[+m[2]];if(el){el.closest('.page').classList.remove('sq-lazy');el.setAttribute('tabindex','-1');el.classList.add('sq-hl');el.scrollIntoView({block:'center',behavior:reduce()?'auto':'smooth'});try{el.focus({preventScroll:true})}catch(x){}setTimeout(()=>el.classList.remove('sq-hl'),2600)}}});
let stK='';
function study(){
  const sb=[['notes','📖 Notes'],['flash','🃏 Flashcards']].concat(G.length?[['gloss','🔤 Glossary']]:[],[['saved','⭐ Saved'],['search','🔍 Search']],pgs().map(p=>['pg:'+p.id,(p.icon?p.icon+' ':'')+p.label]));
  if(!sb.some(x=>x[0]===sub))sub='notes';
  /* long lists skip the cards that are off screen; not when a scroll spot has to be restored, because that needs every card's real height */
  const vk=sub+'|'+cur,lazy=(sub==='notes'||sub==='gloss'||sub==='saved')&&!BOOT&&!SPOS[vk]&&!(stK===vk&&scrollY>0);stK=vk;
  let h='<div class="page'+(lazy?' sq-lazy':'')+'"><div class="tog sq-wrap sq-many" role="tablist" aria-label="Study modes">'+sb.map(s=>'<button role="tab" aria-selected="'+(sub===s[0])+'" class="'+(sub===s[0]?'on':'')+'" data-sb="'+s[0]+'">'+s[1]+'</button>').join('')+'</div>';
  if(sub==='notes'){const c=cur,cs=cards(c),kn=cs.filter(x=>S.known[x.k]).length;
    h+='<div class="card"><h2>'+esc(CH[c][1])+' '+esc(chTitle(c))+': '+esc(chSub(c))+'</h2><div class="mut" id="knc">'+kn+' of '+cs.length+' notes marked as known</div><div class="bar" id="knb" style="margin-top:8px"><i style="width:'+(100*kn/cs.length)+'%"></i></div><div style="margin-top:10px"><button type="button" class="btn g s" id="sheet">🖨 Cheat sheet</button></div></div>';
    const im={'6':'tcp','10':'arp','11':'ch'}[c];if(im&&IMG[im])h+='<div class="card">'+fig(IMG[im])+'</div>';
    h+=cs.map(x=>'<div class="note"><b>'+esc(x.t)+'</b> — '+esc(x.d)+'<div class="sq-row"><button class="btn s '+(S.known[x.k]?'':'g')+'" data-k="'+x.k+'" aria-pressed="'+!!S.known[x.k]+'">'+(S.known[x.k]?'✓ Known':'Mark as known')+'</button>'+bmBtn('n:'+x.k,'note: '+x.t)+'</div></div>').join('')}
  else if(sub==='flash'){const c=cur,cs=cards(c).map(x=>({k:x.k,t:x.t,x:'',d:x.d})).concat(gcards(c).map(g=>({k:g.k,t:g.t,x:g.x,d:g.d})));
    if(!fc||fc.c!==c)fc={c,o:shuffle(cs.map((_,i)=>i)),i:0,f:0};
    const x=cs[fc.o[fc.i%cs.length]],kn=cs.filter(y=>S.known[y.k]).length;
    const bk=/^g\d+$/.test(x.k)?'g:'+x.k.slice(1):'n:'+x.k;
    h+='<div class="card sq-fch"><div><h2>'+esc(CH[c][1])+' Flashcards</h2><div class="mut">Card '+(fc.i%cs.length+1)+' of '+cs.length+' · '+kn+' known · tap the card to flip</div></div>'+bmBtn(bk,'flashcard: '+x.t)+'</div><div class="fc '+(fc.f?'flip':'')+'" id="fcard"><div class="fci"><div class="face" role="button" tabindex="0" aria-label="'+esc(x.t+(x.x?' Acronym?':''))+', flip card"><b>'+esc(x.t)+(x.x?'<br><span class="mut" style="font:500 14px var(--fb)">Acronym?</span>':'')+'</b></div><div class="face back" role="button" tabindex="0" aria-label="'+esc((x.x?x.x+' ':'')+x.d)+', flip card"><div>'+(x.x?'<b>'+esc(x.x)+'</b><br>':'')+'<span>'+esc(x.d)+'</span></div></div></div></div><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn g" id="fno">Still learning</button><button class="btn" id="fyes">Got it +2 XP</button></div>'}
  else if(sub==='saved')h+=savedHTML().h;
  else if(sub==='search')h+='<div class="card"><h2>🔍 Search the guide</h2><label class="lab" for="ssearch">Search</label><input class="search" id="ssearch" type="search" placeholder="Words from a note, term, question or answer" value="'+esc(sq)+'" autocomplete="off"></div><div id="sres">'+searchHTML()+'</div>';
  else if(sub.slice(0,3)==='pg:')h+=pgPage(pgBy(sub.slice(3)));
  else{const list=gcards(cur).filter(g=>!gq||(g.t+' '+g.x+' '+g.d).toLowerCase().includes(gq.toLowerCase()));
    h+='<div class="card"><h2>'+(G.some(g=>g[2])?'Glossary and acronyms':'Glossary')+'</h2><div class="mut">Every term '+(G.some(g=>g[2])?'and acronym ':'')+'in this guide. '+G.length+' entries.</div><label class="lab" for="gsearch">Search</label><input class="search" id="gsearch" type="search" placeholder="Type a term, acronym or keyword" value="'+esc(gq)+'" autocomplete="off"></div><div class="mut" style="margin:4px 4px 8px">'+list.length+' shown</div>'
    +list.map(g=>'<div class="gl">'+bmBtn('g:'+g.k.slice(1),'glossary term: '+g.t)+'<b>'+esc(g.t)+'</b>'+(g.x?'<span class="ex">'+esc(g.x)+'</span>':'')+'<span class="tag" style="margin-left:8px">'+esc(chName(g.c))+'</span><div style="margin-top:4px">'+esc(g.d)+'</div></div>').join('')}
  main.innerHTML=h+'</div>';
  {const tg=main.querySelector('.tog.sq-many'),on=tg&&tg.querySelector('.on');if(on&&tg.scrollWidth>tg.clientWidth)tg.scrollLeft=on.offsetLeft-(tg.clientWidth-on.offsetWidth)/2}
  main.querySelectorAll('[data-sb]').forEach(b=>b.onclick=()=>{SPOS[sub+'|'+cur]=scrollY;sub=b.dataset.sb;fc=null;if(sub==='gloss')cur='all';else if(cur==='all')cur=KEYS[0];render();scrollTo(0,SPOS[sub+'|'+cur]||0);const t=main.querySelector('[data-sb="'+sub+'"]');if(t)try{t.focus({preventScroll:true})}catch(x){}});
  {const ss=$('#ssearch');if(ss)ss.oninput=()=>{sq=ss.value;sqn={};$('#sres').innerHTML=searchHTML()}}
  if(sub.slice(0,3)==='pg:'&&$('#vtsel'))vtWire(pgBy(sub.slice(3)));
  if(sub.slice(0,3)==='pg:'&&$('#rdq'))rdWire(pgBy(sub.slice(3)));
  main.querySelectorAll('[data-k]').forEach(b=>b.onclick=e=>{const k=b.dataset.k;if(S.known[k])delete S.known[k];else{S.known[k]=1;touchDay();sfx.ok();addXP(2,e.clientX,e.clientY);badgeToast(chk())}save();
    /* only this card and the counter change: rebuilding the whole list made the press lag */
    const on=!!S.known[k],cs=cards(cur),kn=cs.filter(x=>S.known[x.k]).length;b.classList.toggle('g',!on);b.setAttribute('aria-pressed',on);b.textContent=on?'✓ Known':'Mark as known';$('#knc').textContent=kn+' of '+cs.length+' notes marked as known';$('#knb').firstElementChild.style.width=100*kn/cs.length+'%';hud()});
  const gs=$('#gsearch');if(gs)gs.oninput=()=>{gq=gs.value;const p=gs.selectionStart;study();const n=$('#gsearch');n.focus();n.setSelectionRange(p,p)};
  if(sub==='flash'){const fl=()=>{fc.f^=1;$('#fcard').classList.toggle('flip');sfx.click();if(fc.f){const y=cs[fc.o[fc.i%cs.length]];if(y&&!S.fv[y.k]&&Object.keys(S.fv).length<3000)S.fv[y.k]=1;touchDay();save()}saveView()};main.querySelectorAll('.face').forEach(f=>{f.onclick=fl;f.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fl()}}});
    const cs=cards(fc.c).map(x=>({k:x.k})).concat(gcards(fc.c).map(g=>({k:g.k}))),nx=ok=>{const y=cs[fc.o[fc.i%cs.length]];touchDay();if(ok&&!S.known[y.k]){S.known[y.k]=1;sfx.ok();addXP(2,innerWidth/2,innerHeight/2);badgeToast(chk())}fc.i++;fc.f=0;save();render()};$('#fno').onclick=()=>nx(false);$('#fyes').onclick=()=>nx(true)}
}

/* ---------- setup ---------- */
const pool=()=>ALLQ.filter(q=>(multi.includes('all')||multi.includes(q.c))&&(cfg.kind==='all'||q.t===cfg.kind));
/* test time limit: untimed, 45 s per question, or one total clock (30 / 50 / 75 minutes) */
const TL=[['0','Untimed'],['q','Timed · 45 s each'],['30','30 min total'],['50','50 min total'],['75','75 min total']];
function setup(m){
  const KT=['s','d','a','v'].filter(t=>ALLQ.some(q=>q.t===t));if(cfg.kind!=='all'&&!KT.includes(cfg.kind))cfg.kind='all';
  const n=pool().length,isT=m==='test',mc=missed().length,ri=runInfo(m),pk=new Set(pool().map(q=>q.k)),ml=missed().filter(q=>pk.has(q.k)); /* missed questions inside the picked chapters and type */
  main.innerHTML='<div class="page"><div class="card"><h2>'+(isT?'🎯 Test mode':'⚡ Quiz mode')+'</h2><div class="mut">'+(isT?'Graded. No feedback until the end, then a full review with answers and explanations.':'Instant feedback with a full explanation after every answer. Earn XP and streak bonuses.')+'</div>'+'<div class="mut" id="xpnote" style="margin-top:6px">⚡ Longer runs earn more XP per question: ×0.5 for the first 10 answers, ×1 at 20, up to ×3 at 60 or more.</div>'
  +(ri?'<div class="note" id="rsm"><b>Unfinished '+(isT?'test':'quiz')+'</b><div class="mut" id="rsi">'+esc(ri.scope)+' · question '+ri.at+' of '+ri.n+(ri.timed?' · '+fmt(Math.ceil(ri.ms/1000))+' left':'')+'</div><div class="sq-row" id="rsb"><button type="button" class="btn" id="rcont">Continue (question '+ri.at+' of '+ri.n+')</button><button type="button" class="btn g s" id="rnew">Start new</button></div></div>':'')
  +'<span class="lab">'+UNITS()+' (pick in the bar above)</span><div style="margin:4px 0 8px">'+(multi.includes('all')?'<span class="tag">All '+UNITS().toLowerCase()+'</span>':multi.map(k=>'<span class="tag">'+esc(chName(k))+' · '+esc(SECM(k)?SECM(k)[2]:CH[k][0])+'</span>').join(''))+'</div>'
  +(KT.length>1?'<span class="lab">Question type</span><div class="tog" id="tk">'+[['all','All']].concat([['s',(KN.s&&KN.s[1])||'Scenarios'],['d',(KN.d&&KN.d[1])||'Definitions'],['a',(KN.a&&KN.a[1])||'Acronyms'],['v',(KN.v&&KN.v[1])||'Verses']].filter(x=>KT.includes(x[0]))).map(x=>'<button class="'+(cfg.kind===x[0]?'on':'')+'" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>':'')
  +'<span class="lab">How many</span><div class="tog" id="tn">'+['10','20','40','all'].map(x=>'<button class="'+(cfg.n===x?'on':'')+'" data-v="'+x+'">'+(x==='all'?'All ('+n+')':x)+'</button>').join('')+'</div>'
  +(isT?'<span class="lab">Timer</span><div class="tog sq-wrap" id="tt" role="group" aria-label="Time limit">'+TL.map(x=>'<button class="'+(cfg.tm===x[0]?'on':'')+'" data-v="'+x[0]+'" aria-pressed="'+(cfg.tm===x[0])+'">'+x[1]+'</button>').join('')+'</div>'+(/^\d+$/.test(cfg.tm)?'<div class="mut" style="font-size:13px">One clock for the whole test: '+cfg.tm+' minutes. When it reaches 0:00 the test ends by itself and unanswered questions count as wrong.</div>':''):'')
  +'<div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="go" '+(n?'':'disabled')+'>Start '+(isT?'test':'quiz')+' ('+Math.min(n,cfg.n==='all'?n:+cfg.n)+' questions)</button>'+(ml.length?'<button class="btn g" id="mso">🔁 Missed only in these ('+Math.min(ml.length,cfg.n==='all'?ml.length:+cfg.n)+')</button>':'')+(!isT&&mc?'<button class="btn g" id="rvm">🔁 Review missed ('+mc+')</button>':'')+'</div>'+(n?'':'<div class="err">No questions match. Change the filters.</div>')+'</div></div>';
  if($('#tk'))$('#tk').querySelectorAll('button').forEach(b=>b.onclick=()=>{cfg.kind=b.dataset.v;setup(m)});
  $('#tn').querySelectorAll('button').forEach(b=>b.onclick=()=>{cfg.n=b.dataset.v;setup(m)});
  if(isT)$('#tt').querySelectorAll('button').forEach(b=>b.onclick=()=>{cfg.tm=b.dataset.v;setup(m)});
  {const rv=$('#rvm');if(rv)rv.onclick=reviewMissed}
  {const mo=$('#mso');if(mo)mo.onclick=()=>start(m,cfg.n==='all'?ml:shuffle(ml).slice(0,+cfg.n),'Missed questions')}
  $('#go').onclick=()=>start(m);
  {const c=$('#rcont'),nw=$('#rnew');if(c)c.onclick=()=>go(m);
    if(nw)nw.onclick=()=>{ /* in-page confirm (no browser dialog) */
      $('#rsb').innerHTML='<span role="alert" style="flex-basis:100%">Discard this unfinished '+(isT?'test':'quiz')+' and your '+ri.done+' answer'+(ri.done===1?'':'s')+' so far?</span><button type="button" class="btn s" id="rdisc">Yes, discard it</button><button type="button" class="btn g s" id="rkeep">Keep it</button>';
      $('#rkeep').onclick=()=>{setup(m);const b=$('#rnew');if(b)b.focus()};$('#rdisc').onclick=()=>{discardRun(m);setup(m);saveView();const g=$('#go');if(g)g.focus()};$('#rkeep').focus()}}
}
/* GUIDE.testMix {chapter: share}: quizzes/tests of N questions lean like the real exam (weighted sample without replacement,
   key = random^(1/weight), weight = chapter share / its questions in the current pool). No testMix: plain random slice. */
function mixPick(p,n){const M=GUIDE.testMix;if(!M||p.length<=n)return p.slice(0,n);
  const cnt={};p.forEach(q=>{cnt[q.c]=(cnt[q.c]||0)+1});const lo=Math.min(...Object.values(M).filter(v=>v>0));
  return p.map(q=>({q,k:Math.pow(Math.random(),cnt[q.c]/(M[q.c]>0?M[q.c]:lo))})).sort((a,b)=>b.k-a.k).slice(0,n).map(x=>x.q)}
function start(m,custom,label){
  let p=custom||pool();p=shuffle(p);if(!custom&&cfg.n!=='all')p=shuffle(mixPick(p,+cfg.n));
  if(!p.length)return;
  const qs=p.map(q=>{const ord=shuffle(q.o.map((t,i)=>i));return{q,ord,ci:cix(q,ord)}});
  persist(); /* a live run of the other mode is kept (a live run of this mode is replaced below) */
  R={mode:m,qs,i:0,right:0,ans:[],pick:[],streak:0,mx:0,lock:0,timed:m==='test'&&cfg.tm!=='0',tleft:cfg.tm==='q'?qs.length*45:/^\d+$/.test(cfg.tm)?+cfg.tm*60:0,scope:label||(cfg.kind==='v'?'Verse references'+(multi.includes('all')?'':' · '+multi.map(chName).join(', ')):multi.includes('all')?'All '+UNITS().toLowerCase():multi.map(chName).join(', ')),sel:null,xp:0,end:0};
  R.t0=R.tleft;R.tms=R.tleft*1000;V='run';clearInterval(tm);tm=0;
  render();scrollTo(0,0);resumeClock();saveView(0);
}
/* test clock: counts down to a fixed deadline (so a slow or background tab cannot drift); at 0 the test finishes by itself */
function tick(){if(!R||!R.timed||V!=='run'||!R.end||document.hidden)return; /* paused (no deadline) or page hidden: never finishes by itself */
  R.tleft=Math.max(0,Math.ceil((R.end-Date.now())/1000));const t=$('#tleft');if(t){t.textContent=fmt(R.tleft);t.classList.toggle('sq-low',R.tleft<=60)}if(R.tleft<=0){clearInterval(tm);tm=0;R.tms=0;R.end=0;if(R.sel!=null)commitTest();finish()}}
const fmt=s=>Math.floor(s/60)+':'+String(Math.max(0,s%60)).padStart(2,'0');

/* ---------- resume: the run in progress (per mode) and the last view survive reloads, tab switches and guide switches ----------
   localStorage <storageKey>_run = {quiz?:run, test?:run} (questions by key + shuffled option order, answers so far, streak, xp, time left)
   localStorage <storageKey>_view = {v, sub, cur, multi, cfg, fc, sq, gq, y}. Everything read back is validated; a run whose keys no longer resolve is dropped.
   Timed tests keep R.tms (ms left) while paused; R.end (a deadline) exists only while the clock runs. */
const RK=SK+'_run',VK=SK+'_view';let BOOT=1,lastV='',sT=0;
const nn=(v,mx)=>{v=Math.floor(+v);return Number.isFinite(v)&&v>=0?Math.min(v,mx):0};
const tlef=r=>r.timed?(r.end?Math.max(0,r.end-Date.now()):r.tms):0;
function pauseClock(){clearInterval(tm);tm=0;if(R&&R.timed&&R.end){R.tms=Math.max(0,R.end-Date.now());R.end=0;R.tleft=Math.ceil(R.tms/1000)}}
function resumeClock(){clearInterval(tm);tm=0;if(!R||!R.timed||R.fin||V!=='run'||document.hidden)return;if(!R.end)R.end=Date.now()+R.tms;tm=setInterval(tick,500);tick()}
const loadRuns=()=>{try{const o=JSON.parse(localStorage.getItem(RK)||'null');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(e){return{}}};
const putRuns=o=>{try{if(o.quiz||o.test)localStorage.setItem(RK,JSON.stringify({quiz:o.quiz||undefined,test:o.test||undefined}));else localStorage.removeItem(RK)}catch(e){}};
function clearSlot(m){const o=loadRuns();if(o[m]){delete o[m];putRuns(o)}}
const ser=r=>({k:r.qs.map(x=>x.q.k),o:r.qs.map(x=>x.ord),i:r.i,a:r.ans.map(b=>b?1:0),p:r.pick.map(v=>v==null?-1:v),st:r.streak,mx:r.mx,xp:r.xp,sc:r.scope,tm:r.timed?1:0,ms:Math.round(tlef(r)),sel:r.sel==null?-1:r.sel,t:Date.now()});
function persist(){if(!R||R.fin||!R.qs||R.i>=R.qs.length)return;try{const o=loadRuns();o[R.mode]=ser(R);putRuns(o)}catch(e){}try{syncDirty()}catch(e){}}
function hyd(m,s){try{if(!s||typeof s!=='object'||!Array.isArray(s.k)||!Array.isArray(s.o)||!Array.isArray(s.a)||!Array.isArray(s.p))return null;
  const n=s.k.length;if(!n||n>3000||s.o.length!==n)return null;const qs=[];
  for(let j=0;j<n;j++){const q=QBY[s.k[j]],o=s.o[j];if(!q||!Array.isArray(o)||o.length!==q.o.length||new Set(o).size!==o.length||!o.every(v=>Number.isInteger(v)&&v>=0&&v<o.length))return null;qs.push({q,ord:o.slice(),ci:cix(q,o)})}
  const i=s.i,an=s.a.length;if(!Number.isInteger(i)||i<0||i>=n||s.p.length!==an||!(an===i||(m==='quiz'&&an===i+1)))return null;
  const pick=[];for(let j=0;j<an;j++){const v=s.p[j];if(!okPick(qs[j].q,v,qs[j].ord.length))return null;pick.push(v)}
  const ans=pick.map((v,j)=>v===qs[j].ci),timed=m==='test'&&s.tm===1,ms=Math.floor(+s.ms);if(timed&&!(Number.isFinite(ms)&&ms>=0&&ms<=1e8))return null;
  return{mode:m,qs,i,right:ans.filter(Boolean).length,ans,pick,streak:nn(s.st,1e4),mx:nn(s.mx,1e4),lock:an===i+1?1:0,timed,tleft:timed?Math.ceil(ms/1000):0,tms:timed?ms:0,end:0,scope:String(s.sc||'').slice(0,80),sel:m==='test'&&okPick(qs[i].q,s.sel,qs[i].ord.length)?s.sel:null,xp:nn(s.xp,1e6)}}catch(e){return null}}
const liveRun=m=>R&&!R.fin&&R.mode===m&&R.i<R.qs.length;
function slot(m){const s=loadRuns()[m];if(!s)return null;const r=hyd(m,s);if(!r)clearSlot(m);return r}
function enterRun(m){if(liveRun(m))return true;const r=slot(m);if(!r)return false;R=r;return true}
function runInfo(m){const r=liveRun(m)?R:slot(m);return r?{at:Math.min(r.i+1,r.qs.length),n:r.qs.length,done:r.ans.length,timed:r.timed,ms:tlef(r),scope:r.scope}:null}
function discardRun(m){if(liveRun(m)){clearInterval(tm);tm=0;R=null}clearSlot(m);tomb(m)}
function saveView(y){if(BOOT)return;try{const o={v:V==='res'?'home':V,sub,cur,multi:multi.slice(0,60),cfg:{n:cfg.n,kind:cfg.kind,tm:cfg.tm},y:Math.max(0,Math.round(y==null?scrollY:y)),t:Date.now()};if(o.v==='run'&&R)o.rm=R.mode;if(sub==='flash'&&fc)o.fc={c:fc.c,o:fc.o,i:fc.i,f:fc.f};if(sq)o.sq=sq.slice(0,80);if(gq)o.gq=gq.slice(0,80);const s=JSON.stringify(o);if(s!==lastV){lastV=s;localStorage.setItem(VK,s)}}catch(e){}}
function restoreView(){let y=0;try{const o=JSON.parse(localStorage.getItem(VK)||'null');if(!o||typeof o!=='object'||Array.isArray(o))return 0;
  if(Array.isArray(o.multi)){const m=o.multi.filter(k=>k==='all'||KEYS.includes(k));if(m.length)multi=m.includes('all')?['all']:[...new Set(m)]}
  if(o.cfg&&typeof o.cfg==='object'){if(['10','20','40','all'].includes(o.cfg.n))cfg.n=o.cfg.n;if(['all','s','d','a','v'].includes(o.cfg.kind))cfg.kind=o.cfg.kind;if(TL.some(x=>x[0]===o.cfg.tm))cfg.tm=o.cfg.tm}
  if(typeof o.sub==='string'&&(['notes','flash','gloss','saved','search'].includes(o.sub)||(o.sub.slice(0,3)==='pg:'&&pgBy(o.sub.slice(3)))))sub=o.sub;
  if(KEYS.includes(o.cur)||(o.cur==='all'&&sub==='gloss'))cur=o.cur;
  if(typeof o.sq==='string')sq=o.sq.slice(0,80);if(typeof o.gq==='string')gq=o.gq.slice(0,80);
  if(sub==='flash'&&o.fc&&o.fc.c===cur&&KEYS.includes(cur)&&Array.isArray(o.fc.o)){const L=cards(cur).length+gcards(cur).length;if(o.fc.o.length===L&&new Set(o.fc.o).size===L&&o.fc.o.every(v=>Number.isInteger(v)&&v>=0&&v<L))fc={c:cur,o:o.fc.o.slice(),i:nn(o.fc.i,1e6),f:o.fc.f?1:0}}
  if(o.v==='run'){const m=o.rm==='test'?'test':'quiz';V=enterRun(m)?'run':m}else if(TABS.some(t=>t[0]===o.v))V=o.v;
  y=nn(o.y,1e6)}catch(e){}return y}
try{history.scrollRestoration='manual'}catch(e){}
addEventListener('scroll',()=>{clearTimeout(sT);sT=setTimeout(()=>saveView(),250)},{passive:true});
const flush=()=>{if(V==='run')persist();saveView()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseClock();flush()}else resumeClock()}); /* away = paused, back = same time left */
addEventListener('pagehide',()=>{pauseClock();flush()});addEventListener('pageshow',e=>{if(e.persisted)resumeClock()});
/* ---------- cross-device sync (CSQ.progress -> public.progress, one row per person per guide) ----------
   Both devices are merged so nothing is lost (rules in SYNC-PLAN.md): sets are unioned, counters take the max, a question record with more answers wins,
   bookmarks and unfinished runs follow whichever device changed last (S.bmt, run.t) and a finished/discarded run leaves a tombstone (S.rx) so it cannot come back.
   Not synced (per device): theme, sound, music, accent, skip, the _view key and sq_prefs. Whatever the server returns is untrusted and is validated like local storage. */
const SYK=['known','fv','qr','dd','bm','cd','badges','px','xp','best','bestTest','bestQuiz','ans','cor','qs','hist','name','tmd'],RUNM=['quiz','test'];
const SY={on:!!(window.CSQ&&window.CSQ.progress&&window.CSQ.session&&/^[a-z0-9-]{2,32}$/.test(String(GUIDE.id))),ok:null,at:0,pulled:0,timer:0,busy:null,again:0,fail:0,ka:0};
const hop=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const stab=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.keys(x).sort().reduce((a,c)=>(a[c]=x[c],a),{}):x);
const sigOf=d=>stab(Object.assign({},d,{ks:0}));
function tomb(m){S.rx=S.rx||{quiz:0,test:0};S.rx[m]=Date.now();save()} /* a run finished or discarded here must not come back from another device */
/* a run that passes the same validation as a local one, rebuilt from known fields only */
function runRaw(m,s){if(!s||typeof s!=='object'||!hyd(m,s))return null;const o={};['k','o','i','a','p','st','mx','xp','sc','tm','ms','sel'].forEach(f=>{o[f]=s[f]});o.t=nn(s.t,1e14);return JSON.parse(JSON.stringify(o))}
function localRuns(){const l=loadRuns(),r={};RUNM.forEach(m=>{const x=l[m]?runRaw(m,l[m]):null;if(x)r[m]=x});return r}
/* the shape that is pushed (src = S for local state, or the validated remote copy) */
function shape(src,runs){const d={v:1};SYK.forEach(k=>{d[k]=src[k]});if(!d.name)delete d.name;d.bmt=src.bmt;d.rx=src.rx;d.ks=src.ks||null;if(runs.quiz||runs.test)d.runs={quiz:runs.quiz,test:runs.test};return d}
const syncData=()=>shape(S,localRuns());
const hasProg=()=>!!(S.xp||S.ans||S.hist.length||S.name||['known','fv','qr','bm','px'].some(k=>Object.keys(S[k]).length)||Object.keys(loadRuns()).length);
/* validate a server row: same checks as clean() plus the key formats the app itself writes */
function syncNorm(raw){if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  const t={};SYK.concat(['bmt','rx']).forEach(k=>{if(hop(raw,k))t[k]=raw[k]});cleanS(t);
  const kk=/^(g\d{1,5}|[A-Za-z0-9]{1,8}:\d{1,5})$/,qk=/^(s|ga|gd)\d{1,5}$/,pick=(o,cap,f)=>{const r={};let n=0;for(const k of Object.keys(o)){if(n>=cap)break;const v=f(k,o[k]);if(v!==undefined){r[k]=v;n++}}return r};
  t.known=pick(t.known,5000,(k,v)=>kk.test(k)&&v?1:undefined);t.cd=pick(t.cd,5000,(k,v)=>qk.test(k)&&typeof v==='string'&&KEYS.includes(v)?v:undefined);
  t.badges=pick(t.badges,100,(k,v)=>/^[a-z0-9]{1,12}$/.test(k)&&v?1:undefined);t.px=pick(t.px,500,(k,v)=>k!=='__proto__'&&v?1:undefined);
  if(BAD.includes(t.name))t.name='';t.hist.forEach(h=>{h.scope=h.scope.replace(/[<>]/g,'')});
  const runs={},rr=raw.runs&&typeof raw.runs==='object'&&!Array.isArray(raw.runs)?raw.runs:{};RUNM.forEach(m=>{const x=runRaw(m,rr[m]);if(x)runs[m]=x});t.runs=runs;t.ks=null;return t}
const un=(a,b)=>{const o=Object.assign({},a);for(const k of Object.keys(b))if(!hop(o,k))o[k]=b[k];return o};
/* merge a validated remote copy R into S (and the saved runs); true when anything here changed */
function syncMerge(R){const before=sigOf(syncData());
  S.known=un(S.known,R.known);S.fv=un(S.fv,R.fv);S.px=un(S.px,R.px);S.badges=un(S.badges,R.badges);S.cd=un(S.cd,R.cd);
  S.dd=[...new Set(S.dd.concat(R.dd))].sort().slice(-120);
  {const q={};let n=0;for(const k of Object.keys(S.qr).concat(Object.keys(R.qr))){if(hop(q,k))continue;if(n>=3000)break;const l=S.qr[k],r=R.qr[k];q[k]=!l?r:!r?l:(r.r+r.w>l.r+l.w?r:l);n++}S.qr=q}
  ['xp','best','bestTest','bestQuiz','ans','cor','qs'].forEach(k=>{S[k]=Math.max(S[k]|0,R[k]|0)});
  {const seen=new Set(),h=[];S.hist.concat(R.hist).forEach(x=>{const id=x.t?String(x.t):stab(x);if(!seen.has(id)){seen.add(id);h.push(x)}});S.hist=h.sort((a,b)=>a.t-b.t).slice(-200)}
  if(!S.name&&R.name)S.name=R.name;
  {const t=Object.assign({},S.tmd);Object.keys(R.tmd||{}).forEach(k=>{if(Object.keys(t).length<20||hop(t,k))t[k]=Math.max(t[k]|0,R.tmd[k]|0)});S.tmd=t} /* each device's time counter: keep the larger */
  if(R.bmt>S.bmt||(!R.bmt&&!S.bmt)){if(R.bmt>S.bmt){S.bm=Object.assign({},R.bm);S.bmt=R.bmt}else S.bm=un(S.bm,R.bm)} /* newest bookmark change wins the whole list; with no times on either side nothing is dropped */
  S.rx={quiz:Math.max(S.rx.quiz,R.rx.quiz),test:Math.max(S.rx.test,R.rx.test)};
  {const cur=loadRuns(),L=localRuns(),out={};RUNM.forEach(m=>{if(liveRun(m)){if(cur[m])out[m]=cur[m];return}
    const a=L[m],b=R.runs[m],ok=x=>x&&x.t>S.rx[m],ca=ok(a)?a:null,cb=ok(b)?b:null;const w=ca&&cb?(cb.t>ca.t?cb:ca):ca||cb;if(w)out[m]=w});
    if(stab(out)!==stab(cur))putRuns(out)}
  persistS();const changed=before!==sigOf(syncData());return changed}
function syncUI(){const e=document.getElementById('syncst');if(e)e.textContent=syncText()}
function syncText(){if(!SY.on)return'';if(SY.ok===false)return'Sync offline — saved on this device';if(SY.ok===null)return'Syncing progress…';const m=Math.floor((Date.now()-SY.at)/60000);return'Progress synced · '+(m<1?'just now':m+' min ago')}
window.CSQ_SYNC=Object.freeze({text:syncText,paint:syncUI});
/* quiet re-render after a late merge: never while answering, reading results, typing, or with a dialog open */
function quietRender(){if(BOOT)return;hud();if(!['home','study','quiz','test','ranks'].includes(V)||(V==='study'&&sub==='flash'))return;
  const a=document.activeElement;if((a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))||document.querySelector('.ov.on')||$('#palpop'))return;try{render()}catch(e){}}
function syncAgain(ms){clearTimeout(SY.timer);SY.timer=setTimeout(()=>{SY.timer=0;syncRun()},ms)}
function syncDirty(){if(!SY.on||SY.timer)return;SY.timer=setTimeout(()=>{SY.timer=0;syncRun()},3000)} /* push 3 s after the first change (later changes ride along) */
/* one cycle: pull, merge, push if the merged result differs from what the server has. Serialised; never throws; offline just keeps the local copy. */
function syncRun(ka){if(!SY.on)return Promise.resolve(false);if(SY.busy){SY.again=1;return SY.busy}
  SY.busy=(async()=>{let okk=false;try{
    /* progress on this browser belongs to one account: if a different person signed in, start them clean instead of merging someone else's progress into their account */
    {const u=String((window.CSQ.session&&window.CSQ.session.user&&window.CSQ.session.user.id)||'');if(/^[0-9a-f-]{36}$/.test(u)){if(S.su&&S.su!==u)acctReset();if(S.su!==u){S.su=u;try{localStorage.setItem(SK,JSON.stringify(S))}catch(e){}}}}
    const r=await window.CSQ.progress.get(GUIDE.id);
    if(!r){SY.ok=false;SY.fail++;syncAgain(Math.min(300000,20000*Math.pow(2,SY.fail-1)));return false}
    SY.pulled=Date.now();
    const rn=r.data==null?null:syncNorm(r.data);let changed=false;if(rn)changed=syncMerge(rn);
    const d=syncData(),same=rn&&sigOf(d)===sigOf(shape(rn,rn.runs));
    if(same||(!rn&&r.data==null&&!hasProg()))okk=true;
    else okk=await window.CSQ.progress.put(GUIDE.id,d,{keepalive:!!ka});
    if(okk===true){SY.ok=true;SY.at=Date.now();SY.fail=0}
    else if(okk==='later')syncAgain(2500); /* saved too quickly: not a failure, try again in a moment */
    else if(okk==='bad')SY.ok=false; /* too big or rejected: retrying will not help */
    else{SY.ok=false;SY.fail++;syncAgain(Math.min(300000,10000*Math.pow(2,SY.fail-1)))}
    if(changed)quietRender();return okk===true}
  catch(e){SY.ok=false;return false}
  finally{SY.busy=null;syncUI();if(SY.again){SY.again=0;syncDirty()}}})();
  return SY.busy}
/* before the first render: wait up to 2.5 s for the account's copy; if it is slower the app starts on the local copy and the merge lands quietly later */
function acctReset(){['known','fv','px','badges','cd','qr','bm','tmd'].forEach(k=>S[k]={});S.dd=[];S.hist=[];S.bmt=0;S.rx={quiz:0,test:0};S.name='';S.ks={d:0,n:0,t:0};['xp','best','bestTest','bestQuiz','ans','cor','qs'].forEach(k=>S[k]=0);try{localStorage.removeItem(RK)}catch(e){}if(R){clearInterval(tm);tm=0;R=null;if(V==='run'||V==='res')V='home'}quietRender()}
function syncFirst(){if(!SY.on)return Promise.resolve();return Promise.race([syncRun(),new Promise(r=>setTimeout(r,2500))]).catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(!SY.on)return;
  if(document.hidden){if(SY.timer&&!SY.busy){clearTimeout(SY.timer);SY.timer=0;syncRun(true)}}
  else if(Date.now()-SY.pulled>30000)syncRun()});
addEventListener('pagehide',()=>{if(!SY.on||!SY.timer||SY.busy)return;clearTimeout(SY.timer);SY.timer=0;try{window.CSQ.progress.put(GUIDE.id,syncData(),{keepalive:true})}catch(e){}});


/* ---------- run ---------- */
function run(){
  if(!R)return go('home');if(R.i>=R.qs.length)return finish();
  persist();R.ms=0;if(R.timed)R.tleft=Math.ceil(tlef(R)/1000);
  const x=R.qs[R.i],q=x.q,isT=R.mode==='test',img=q.i&&IMG[q.i];
  main.innerHTML='<div class="page"><div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap"><span><span class="tag">'+esc(chName(q.c))+'</span><span class="tag">'+KIND[q.t]+'</span>'+(q.src==='doc'?'<span class="tag">Class doc</span>':'')+'</span><span class="mut" style="font-weight:700">'+(R.i+1)+' / '+R.qs.length+(R.timed?' · <span id="tleft" role="timer" aria-label="Time left" class="'+(R.tleft<=60?'sq-low':'')+'">'+fmt(R.tleft)+'</span>':'')+'</span></div><div class="bar" style="margin:8px 0 14px"><i style="width:'+(R.i/R.qs.length*100)+'%"></i></div>'
  +(R.streak>=3&&!isT?'<div style="font-weight:800;color:var(--warn)">🔥 '+R.streak+' in a row</div>':'')
  +'<h3 style="font-size:19px;line-height:1.4;margin-bottom:10px">'+esc(q.q)+'</h3>'+(q.m?'<div class="mut" style="margin:-4px 0 8px;font-weight:700">Choose '+q.a.length+' answers'+(isT?'':', then Check answer')+'.</div>':'')+(img?fig(img):'')
  +x.ord.map((oi,k)=>'<button class="opt" data-k="'+k+'"'+(q.m?' aria-pressed="false"':'')+' style="animation-delay:'+k*.05+'s"><i>'+'ABCDEFGH'[k]+'</i><span>'+esc(q.o[oi])+'</span></button>').join('')
  +'<div id="fb"></div><div id="nxt" style="margin-top:12px"></div><div class="mut keyhint">Keyboard: 1–'+x.ord.length+' or A–'+'ABCDEFGH'[x.ord.length-1]+' to answer · Enter for next</div><div class="sq-row" data-ract style="margin-top:14px;justify-content:center"><button type="button" class="btn g s" id="rend">⏹ End early</button><button type="button" class="btn g s" id="rres">↺ Restart</button></div></div></div>';
  {const a=$('#rend'),b=$('#rres');if(a)a.onclick=()=>runConfirm('end');if(b)b.onclick=()=>runConfirm('restart')}
  const bs=[...main.querySelectorAll('.opt')];
  bs.forEach(b=>b.onclick=e=>ans(+b.dataset.k,b,e));
  if(isT&&R.sel!=null)mark();
  if(!isT&&R.ans.length>R.i){R.lock=1;const k=R.pick[R.i];bs.forEach(b=>b.disabled=true);showMarks(bs,x,k,R.ans[R.i]);fbShow(x,R.ans[R.i])} /* a restored quiz question that was already answered shows its feedback again */
}
function mark(){const bs=[...main.querySelectorAll('.opt')];const q=R.qs[R.i].q;bs.forEach((b,k)=>{const on=isSel(q,k,R.sel);b.classList.toggle('sel',on);if(q.m)b.setAttribute('aria-pressed',String(on))});if(R.sel==null){$('#nxt').innerHTML='';return}$('#nxt').innerHTML='<button class="btn" id="nb">'+(R.i+1>=R.qs.length?'Finish test':'Next question')+'</button>';$('#nb').onclick=()=>{commitTest();run()}}
function commitTest(){const x=R.qs[R.i],ok=R.sel===x.ci;R.ans.push(ok);R.pick.push(R.sel);if(ok){R.right++;S.cd[x.q.k]=x.q.c}S.ans++;if(ok)S.cor++;R.sel=null;R.i++;touchDay();save()}
/* per-question feedback area (quiz mode); qExtras() is the hook for the Report button (and, later, other per-question actions) */
function fbHTML(q,ok,x){return '<div class="fb '+(ok?'good':'badc')+'" role="status"><b>'+(ok?['Correct!','Nailed it!','Boom!','Exactly right!'][Math.random()*4|0]:'Not quite. The answer is '+lets(x)+': '+esc(ansT(q)))+'</b><div style="margin-top:6px">'+esc(q.e||('Correct answer: '+ansT(q)))+'</div>'+qExtras(q)+'</div>'}
function ans(k,el,e){
  if(R.lock)return;const x=R.qs[R.i],q=x.q;
  if(R.mode==='test'){R.sel=q.m?(((R.sel||0)^1<<k)||null):k;sfx.click();mark();persist();return}
  if(q.m){R.ms^=1<<k;[...main.querySelectorAll('.opt')].forEach((b,j)=>{const on=(R.ms>>j&1)===1;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',String(on))});sfx.click();
    $('#nxt').innerHTML=R.ms?'<button class="btn" id="nb">Check answer</button>':'';if(R.ms)$('#nb').onclick=()=>{const v=R.ms;R.ms=0;grade(v,$('#nb'))};return}
  grade(k,el);
}
function showMarks(bs,x,k,ok){if(!x.q.m){if(bs[k])bs[k].classList.add(ok?'ok':'no');if(bs[x.ci])bs[x.ci].classList.add('ok');return}
  bs.forEach((b,j)=>{b.classList.remove('sel');if(x.ci>>j&1)b.classList.add('ok');else if(k>>j&1)b.classList.add('no')})}
/* XP grows with how far you get in one run: x0.5 for the first 10 answers, x1 at 20, up to x3 at 60+, so long quizzes and tests pay far more than repeated short ones */
const xpm=k=>Math.min(3,Math.max(.5,k/20));
function grade(k,el){const x=R.qs[R.i],q=x.q;
  R.lock=1;const ok=k===x.ci;R.ans.push(ok);R.pick.push(k);S.ans++;recQ(q,ok);
  const bs=[...main.querySelectorAll('.opt')];bs.forEach(b=>b.disabled=true);
  const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top;
  if(ok){R.right++;S.cor++;S.cd[q.k]=q.c;R.streak++;R.mx=Math.max(R.mx,R.streak);S.best=Math.max(S.best,R.streak);showMarks(bs,x,k,ok);sfx.ok();flash('g');burst(cx,cy);vib(30);const gain=Math.round((10+Math.min(R.streak-1,5)*2)*xpm(R.ans.length));R.xp+=gain;addXP(gain,cx,cy)}
  else{R.streak=0;showMarks(bs,x,k,ok);sfx.bad();flash('r');vib([60,40,60])}
  const nw=chk();hud();save();persist();
  fbShow(x,ok);
  badgeToast(nw);
}
function fbShow(x,ok){$('#fb').innerHTML=fbHTML(x.q,ok,x);
  $('#nxt').innerHTML='<button class="btn" id="nb">'+(R.i+1>=R.qs.length?'See results':'Next question')+'</button>';$('#nb').onclick=()=>{R.lock=0;R.i++;run()};$('#nb').focus()}

/* ---------- finish + results ---------- */
/* End early / Restart, each confirmed in a pop-up (the shared accessible modal; the test clock pauses while it is open) */
function runConfirm(kind){
  if(!R||R.fin)return;const sh=window.SQ_SHELL;if(!sh||!sh.modal)return kind==='end'?endEarly():restartRun();
  const isT=R.mode==='test',w=isT?'test':'quiz',n=R.qs.length,done=R.ans.length,was=V;let acted=false;pauseClock();persist();
  const t0=R.timed?(R.t0||(cfg.tm==='q'?n*45:/^\d+$/.test(cfg.tm)?+cfg.tm*60:0)):0;
  const md=sh.modal({title:kind==='end'?'End this '+w+' early?':'Restart this '+w+'?',onClose:()=>{if(!acted&&R&&V===was)resumeClock()}});
  const msg=kind==='end'
    ?(done?'You have answered '+done+' of '+n+' questions. Your score will count only '+(done===1?'that one':'those '+done)+'. Unanswered questions are not marked wrong, and this '+w+' will not count toward your best score.':'You have not answered any questions yet, so nothing will be graded. You will go back to the '+w+' setup.')
    :('All '+n+' questions start over in a new order and your '+done+' answer'+(done===1?'':'s')+' so far will be cleared.'+(R.timed&&t0?' The clock goes back to '+fmt(t0)+'.':'')+(!isT&&R.xp?' XP you already earned stays.':''));
  const p=document.createElement('p');p.className='sq-mut';p.textContent=msg;
  const row=document.createElement('div');row.style.cssText='display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:6px';
  const no=document.createElement('button');no.type='button';no.className='sq-b';no.textContent=kind==='end'?'Keep going':'Cancel';
  const yes=document.createElement('button');yes.type='button';yes.className='sq-b pri';yes.id='rconf';yes.textContent=kind==='end'?(done?'End and see results':'End '+w):'Restart';
  row.append(no,yes);md.dlg.append(p,row);
  no.onclick=()=>md.close();yes.onclick=()=>{acted=true;md.close();if(kind==='end')endEarly();else restartRun()};
  no.focus();
}
function endEarly(){
  if(!R||R.fin)return;const m=R.mode,done=R.ans.length;
  if(!done){discardRun(m);V=m;render();scrollTo(0,0);saveView(0);toast('Ended. Nothing was graded.',2200);return}
  R.n0=R.qs.length;R.early=1;R.sel=null;R.qs=R.qs.slice(0,done);R.pick=R.pick.slice(0,done);R.i=done;finish();
}
function restartRun(){
  if(!R||R.fin)return;const m=R.mode,qs=R.qs.map(x=>x.q),sc=R.scope,timed=R.timed,n=R.qs.length;
  const t0=timed?(R.t0||(cfg.tm==='q'?n*45:/^\d+$/.test(cfg.tm)?+cfg.tm*60:0)):0;
  discardRun(m);if(S.rx)S.rx[m]=Date.now()-1000; /* the old run is gone everywhere; the new one (saved just after) is newer than the marker */
  start(m,qs,sc);if(!R)return;
  if(R.timed!==!!(timed&&t0)||(timed&&R.t0!==t0)){pauseClock();R.timed=!!(timed&&t0);R.tleft=t0;R.t0=t0;R.tms=t0*1000;R.end=0;render();resumeClock()}
  save();toast('Restarted: '+n+' questions in a new order',2200);
}
function finish(){
  clearInterval(tm);tm=0;if(!R)return go('home');if(R.fin)return;R.fin=1;clearSlot(R.mode);tomb(R.mode);
  while(R.ans.length<R.qs.length){R.ans.push(false);R.pick.push(null)}
  if(R.mode==='test')R.qs.forEach((x,i)=>{if(R.pick[i]!=null)recQ(x.q,R.ans[i]===true)}); /* test answers are recorded at the end; quiz answers were recorded as they were given */
  try{const rows=R.qs.map((x,i)=>R.pick[i]!=null?{k:x.q.k,ok:R.ans[i]===true}:null).filter(Boolean);if(rows.length&&window.CSQ&&typeof window.CSQ.recordAnswers==='function')window.CSQ.recordAnswers(GUIDE.id,rows)}catch(e){}
  const n=R.qs.length,pct=Math.round(R.right/n*100);R.pct=pct;
  const xm=xpm(R.pick.filter(p=>p!=null).length);R.xm=xm;let bonus=Math.round((pct/2+(pct>=80?25:0))*xm)+(R.mode==='test'?Math.round(R.right*4*xm):0);R.bonus=bonus;
  const prevBest=R.mode==='test'?S.bestTest:S.bestQuiz;R.newBest=!R.early&&pct>prevBest&&n>=5;
  if(!R.early){if(R.mode==='test'){if(n>=5)S.bestTest=Math.max(S.bestTest,pct)}else if(n>=5)S.bestQuiz=Math.max(S.bestQuiz,pct)}
  S.hist.push({pct,mode:R.mode,scope:R.scope,n,t:Date.now()});S.hist=S.hist.slice(-60);
  R.badges=chk();save();
  V='res';addXP(bonus);pushScore();render();
  if(pct>=80){rain();sfx.lvl()}else if(pct>=50)sfx.ok();else sfx.bad();
  badgeToast(R.badges);
}
function res(){
  const m=R;if(!m)return go('home');
  const miss=m.qs.map((x,i)=>({x,i})).filter(o=>m.ans[o.i]!==true);
  const by={};m.qs.forEach((x,i)=>{const c=x.q.c;by[c]=by[c]||[0,0];by[c][1]++;if(m.ans[i])by[c][0]++});
  const weak=Object.keys(by).filter(c=>by[c][0]/by[c][1]<WEAK).sort((a,b)=>by[a][0]/by[a][1]-by[b][0]/by[b][1]);
  main.innerHTML='<div class="page"><div class="card" style="text-align:center"><div class="mut" style="font-weight:800;letter-spacing:.1em">'+(m.mode==='test'?'TEST COMPLETE':'QUIZ COMPLETE')+'</div><div class="big" id="cnt">0%</div><div>'+m.right+' of '+m.qs.length+' correct'+(m.mx>1?' · best streak '+m.mx:'')+'</div>'+(m.early?'<div class="mut">Ended early after '+m.qs.length+' of '+m.n0+' questions</div>':'')+'<div class="mut">+'+m.bonus+' bonus XP'+(m.xm?' (×'+(+m.xm.toFixed(2))+' for '+(m.xm>=3?'a long run':'run length')+')':'')+(m.newBest?' · 🏅 new personal best!':'')+'</div><div style="margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn" id="again">Go again</button>'+(miss.length?'<button class="btn g" id="retry">Retry missed ('+miss.length+')</button>':'')+'<button class="btn g" id="rk">🏆 Leaderboard</button></div></div>'
  +(weak.length?'<div class="card sq-weak" id="wkc"><h3>Weak spots</h3><div class="mut">Under '+Math.round(WEAK*100)+'% in this run:</div><ul>'+weak.map(c=>'<li><b>'+esc(CH[c][1])+' '+esc(chName(c))+'</b> · '+esc(chSub(c))+' · '+by[c][0]+'/'+by[c][1]+' ('+Math.round(100*by[c][0]/by[c][1])+'%)</li>').join('')+'</ul><button class="btn s" id="wkp">Practice weak spots</button></div>':'')
  +'<div class="card"><h3>By chapter</h3>'+Object.keys(by).map(c=>'<div style="margin:8px 0"><div style="display:flex;justify-content:space-between"><span>'+esc(CH[c][1])+' '+esc(CH[c][0])+'</span><b>'+by[c][0]+'/'+by[c][1]+'</b></div><div class="bar"><i style="width:'+by[c][0]/by[c][1]*100+'%"></i></div></div>').join('')+'</div>'
  +'<div class="card"><h3>Review '+(miss.length?'missed questions':'')+'</h3>'+(miss.length?miss.map(o=>{const q=o.x.q,pk=m.pick[o.i];return '<div class="note"><b>'+esc(q.q)+'</b><div style="margin-top:6px">Your answer: <span style="color:var(--bad);font-weight:700">'+(pk==null?'(no answer)':esc(pkT(o.x,pk)))+'</span></div><div>Correct: <span style="color:var(--ok);font-weight:700">'+esc(ansT(q))+'</span></div><div class="mut" style="margin-top:4px">'+esc(q.e)+'</div>'+qExtras(q)+'</div>'}).join(''):'<div>Perfect. Nothing to review.</div>')+'</div></div>';
  let v=0;const e=$('#cnt'),t=setInterval(()=>{v+=Math.max(1,Math.round(m.pct/25));if(v>=m.pct){v=m.pct;clearInterval(t)}e.textContent=v+'%'},35);
  $('#again').onclick=()=>go(m.mode);const rt=$('#retry');if(rt)rt.onclick=()=>{start('quiz',miss.map(o=>o.x.q))};$('#rk').onclick=()=>go('ranks');{const wp=$('#wkp');if(wp)wp.onclick=()=>practiceWeak(weak)}
}

/* ---------- ranks ---------- */
/* overall score (0-100): 40% best test + 30% Knowledge studied + 20% quiz accuracy (after 20 answers) + 10% time studied (full marks at 10 hours) */
const bScore=r=>Math.round(.4*r.best+.3*r.ks+.2*r.acc+Math.min(r.tm,600)/60);
const fmtTm=m=>m<60?m+'m':Math.floor(m/60)+'h '+(m%60)+'m';
let RKS='score';
const RKC=[['score','Score'],['best','Best test'],['ks','Knowledge'],['acc','Accuracy'],['tm','Time'],['lv','Level'],['xp','XP']];
function ranks(){
  const me={n:S.name,xp:S.xp,lv:lvl(),best:S.bestTest|0,ks:ksPct(),acc:accPct(),tm:tmMin(),me:1};
  let rows=[],src='';
  const cl=(v,mx)=>{v=Math.floor(+v);return Number.isFinite(v)&&v>=0?Math.min(v,mx):0};
  if(BOARD&&DB){rows=BOARD.map(r=>({n:r.n,xp:cl(r.xp,1e7),lv:cl(r.lv,1e5),best:cl(r.best,100),ks:cl(r.ks,100),acc:cl(r.acc,100),tm:cl(r.tm,1e6),me:r.id===UID}));
    const mine=rows.find(r=>r.me);if(mine)['xp','lv','best','ks','acc','tm'].forEach(k=>{mine[k]=k==='ks'||k==='acc'?me[k]:Math.max(mine[k],me[k])});else rows.push(me);src='global'} /* your own row always shows your live numbers */
  else rows=[me];
  {const by={};rows.forEach(r=>{const k=r.n,o=by[k];if(!o)by[k]=Object.assign({},r);else{['xp','lv','best','ks','acc','tm'].forEach(f=>o[f]=Math.max(o[f],r[f]));o.me=o.me||r.me}});rows=Object.values(by)}
  rows.forEach(r=>r.score=bScore(r));
  const key=RKC.some(c=>c[0]===RKS)?RKS:'score';
  rows.sort((a,b)=>b[key]-a[key]||b.score-a.score||b.xp-a.xp);
  const status=DB&&UID?(boardWait?'Connecting to the shared board…':BOARDERR?esc(BOARDERR):WRITEERR==='read-only'?'You can see the shared board, but this account may not post scores (viewer access). Your scores still count on your own device.':WRITEERR==='failed'?'Your latest score could not be posted. It will retry on your next result.':'Live: everyone who studies this guide appears here.'):'This downloaded copy cannot reach the shared board by itself. Tap the button below and your score is posted for you.';
  main.innerHTML='<div class="page"><div class="card"><h2>🏆 Leaderboard</h2><div class="mut" style="margin-bottom:8px">'+status+'</div><div class="mut" style="font-size:13px;margin-bottom:8px" id="rkhow">Score = 40% best test + 30% Knowledge studied + 20% quiz accuracy (after 20 answers) + 10% time studied (full marks at 10 hours). Time counts only while a guide is open and in use. Tap a column to sort by it.</div><div class="scroll"><table class="lb"><thead><tr><th scope="col">#</th><th scope="col">Callsign</th>'+RKC.map(c=>'<th scope="col" aria-sort="'+(c[0]===key?'descending':'none')+'"><button type="button" class="rks'+(c[0]===key?' on':'')+'" data-rs="'+c[0]+'">'+c[1]+(c[0]===key?' ▾':'')+'</button></th>').join('')+'</tr></thead><tbody>'+rows.slice(0,25).map((r,i)=>'<tr class="'+(r.me?'me':'')+'"><td>'+(i<3?['🥇','🥈','🥉'][i]:i+1)+'</td><td class="nm">'+esc(r.n)+(r.me?' <span class="tag">you</span>':'')+'</td><td><b>'+r.score+'</b></td><td>'+r.best+'%</td><td>'+r.ks+'%</td><td>'+(r.acc?r.acc+'%':'–')+'</td><td>'+fmtTm(r.tm)+'</td><td>'+r.lv+'</td><td>'+r.xp+'</td></tr>').join('')+'</tbody></table></div></div>'
  +(!S.name?'<div class="card"><h3>Join the leaderboard</h3><div class="mut" style="margin-bottom:10px">Pick a 3 character callsign (for example ABC) to appear on the global board.</div><button class="btn s" id="setnm">Choose callsign</button></div>':(!(DB&&UID)?'<div class="card"><h3>Global board</h3><div class="mut">The shared board is not connected right now. Reload the page to try again.</div></div>':''))+'<div class="card"><h3>Your history</h3>'+(S.hist.length?[...S.hist].reverse().slice(0,10).map(h=>'<div style="display:flex;justify-content:space-between;padding:4px 0;gap:8px"><span>'+(h.mode==='test'?'🎯':'⚡')+' '+esc(h.scope)+'</span><b>'+h.pct+'%</b></div>').join(''):'<div class="mut">No runs yet. Finish a quiz or test to appear here.</div>')+'</div></div>';
  const sn=$('#setnm');if(sn)sn.onclick=()=>gate(false);
  main.querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>{RKS=b.dataset.rs;render();const f=main.querySelector('[data-rs="'+RKS+'"]');if(f)f.focus()});
}

/* ---------- time studied: counts 15 s at a time only while this page is visible and was used in the last minute ---------- */
{let act=Date.now(),ticks=0;const DEV=(()=>{try{let d=localStorage.getItem('sq_dev');if(!/^[a-z0-9]{12}$/.test(d||'')){d=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join('');localStorage.setItem('sq_dev',d)}return d}catch(e){return 'nostorage00'}})();
  const poke=()=>{act=Date.now()};['pointerdown','keydown','wheel','touchstart','scroll'].forEach(ev=>addEventListener(ev,poke,{passive:true,capture:true}));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)act=Date.now()});
  setInterval(()=>{if(document.hidden||Date.now()-act>60000)return;S.tmd=S.tmd||{};S.tmd[DEV]=Math.min(1e8,(S.tmd[DEV]|0)+15);if(++ticks%4===0){save();pushScore();if(V==='ranks')render()}},15000);}

/* ---------- keyboard: 1-6 or A-F answers, Enter / Space / → goes on ---------- */
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  if(V!=='run'||!R)return;
  if(document.querySelector('.ov.on')||$('#palpop'))return;
  const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable||(t.closest&&t.closest('[role="dialog"],[data-rq],[data-bm],[data-ract]'))))return;
  const k=e.key.toLowerCase();let i=-1;
  if(/^[1-8]$/.test(k))i=+k-1;else if(/^[a-h]$/.test(k))i=k.charCodeAt(0)-97;
  if(i>=0){const bs=[...main.querySelectorAll('.opt')];const b=bs[i];if(b&&!b.disabled){e.preventDefault();b.click()}return}
  if(k==='enter'||k===' '||k==='arrowright'){const nb=$('#nb');if(!nb)return;if(t===nb&&k!=='arrowright')return;e.preventDefault();nb.click()}
});

/* ---------- report a problem: delegated click on any [data-rq] button inside the page (contract C6) ---------- */
main.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rq]');if(!b)return;const q=QBY[b.dataset.rq];if(q&&hasSug()){try{window.SQ_SUGGEST.open({kind:'problem',guide:GUIDE.id,qid:q.k,qtext:String(q.q).slice(0,500)})}catch(err){}}});

/* ---------- boot ---------- */
theme();hud();
syncFirst().then(()=>{
const y0=restoreView();render();BOOT=0;if(y0>0){scrollTo({top:y0,left:0,behavior:'auto'});requestAnimationFrame(()=>{if(Math.abs(scrollY-y0)>2)scrollTo(0,y0)})}saveView();resumeClock();
{const k=ksCalc();if(!S.ks||S.ks.d!==k.d||S.ks.n!==k.n||!S.ks.t)save()} /* keep the hub's Knowledge studied number fresh even if no answer is given */
/* build the audio engine while the page is idle: doing it inside the first tap froze that tap (browsers keep it paused until a tap) */
(window.requestIdleCallback||(f=>setTimeout(f,900)))(()=>{if((S.mus||S.snd)&&!PR.mute)ensureAudio()},{timeout:3000});
takeXfer();addEventListener('hashchange',()=>{takeXfer();pushScore();render()});hud();if(!S.name&&!S.skip)gate(false);else{document.addEventListener('pointerdown',function f(){document.removeEventListener('pointerdown',f);if(S.mus)musicOn()},{once:true})}
});
})();
