/* SC 141 Star Quizzes sky engine (from star-quiz/index.html via tools/import-star-quiz.js). The object list comes from the private content/stars.json. */
const $=s=>document.querySelector(s),D2R=Math.PI/180,f=n=>n.toFixed(1),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const LOC=[{n:'Pensacola, FL',lat:30.42,lon:-87.22,tz:'America/Chicago'},{n:'Sydney, Australia',lat:-33.87,lon:151.21,tz:'Australia/Sydney'}];
const PRE={oct:{loc:0,date:'2026-10-01',min:1140},win:{loc:0,date:'2027-02-01',min:1290},sou:{loc:1,date:'2027-05-15',min:1140}};
const S={q:2,...PRE.win,see:false,view:'dome'};
// ---- objects: p = [RA hours, Dec degrees] (J2000), real sky positions ----
const C=(id,n,k,p,h,x={})=>{const o={id,n,k,p,h,...x};o.d=o.d||p.map((_,i)=>i);o.acc=[id,...(x.acc||[])];return o};
const st=(id,n,ra,dec,col,s,h,x)=>C(id,n,'star',[[ra,dec]],h,{col:[col],s,...x});
const N=1;
const O=window.STARS_O.map(r=>r[0]=='s'?st(...r.slice(1)):C(...r.slice(1)));

// ---- visual data: real brightness (visual magnitude) ----
const MAG={antares:1.06,vega:.03,deneb:1.25,altair:.77,albireo:3.05,pointers:[1.79,2.37],polaris:1.98,arcturus:-.05,spica:.97,rigel:.13,betelgeuse:.5,aldebaran:.86,capella:.08,castorpollux:[1.58,1.14],procyon:.34,sirius:-1.46,regulus:1.35,acen:-.27,hadar:.61};
const VMAG={orion:[.5,.13,1.64,2.06,1.77,1.69,2.23,3.39],scorpius:[2.62,2.29,2.89,1.06,2.82,2.29,3.0,3.6,3.3,1.86,3.0,2.4,1.62,2.89],sagittarius:[2.98,1.85,2.6,3.3,2.05,3.17,2.82,2.7],lyra:[.03,4.6,4.3,4.3,3.25,3.5],cygnus:[1.25,2.23,3.05,2.48,2.87],aquila:[.77,2.72,3.71,3.36,2.99,3.43,3.24],umajor:[1.79,2.37,2.44,3.31,1.77,2.27,1.86],uminor:[1.98,4.35,4.23,4.29,4.95,3.0,2.08],cassiopeia:[2.27,2.24,2.15,2.68,3.35],cepheus:[2.45,3.2,3.2,3.5,3.35],pegasus:[2.49,2.42,2.06,2.83],andromeda:[2.06,2.07,2.1,3.87,4.5],bootes:[-.05,2.35,3.47,3.5,3.0,4.3,2.68],taurus:[.86,3.65,3.76,3.53,3.4,1.65,3.0],auriga:[.08,1.9,2.62,1.65,2.69],gemini:[1.58,1.14,1.93,3.06,2.88,3.3,3.53,3.79],caninor:[.34,2.9],canismajor:[-1.46,1.98,1.5,1.84,2.45,4.1],leo:[1.35,2.14,2.08,2.56,3.5,3.44,3.88,2.98,3.33],crux:[.77,1.25,1.6,2.8]};
const magOf=(o,j)=>{const m=MAG[o.id];return m==null?null:Array.isArray(m)?m[j]:m};
const srad=m=>m==null?null:cl(1.5+1.15*(3-m),1.8,6.6);
const vrad=m=>cl(.9+.62*(4.6-m),1,3.6);
const hsh=t=>{let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))%997;return h/997*3.4};
const ART={"orion":[[1,[[5.509,10.099],[5.5236,10.755],[5.562,11.16],[5.6094,11.16],[5.6478,10.756],[5.6624,10.101],[5.6478,9.444],[5.6094,9.037],[5.562,9.036],[5.5236,9.443],[5.509,10.099]]],[1,[[5.9192,7.406],[5.7038,8.244],[5.5837,8.835],[5.477,8.145],[5.4191,6.349]]],[1,[[5.9192,7.406],[6.0091,9.561],[6.0026,11.871]]],[0,[[6.0882,11.077],[5.9035,15.482]]],[1,[[6.0882,11.077],[6.0355,10.326],[5.9564,11.694]]],[1,[[5.4191,6.349],[5.2776,6.846],[5.1587,6.629]]],[1,[[5.1322,10.894],[5.0275,8.545],[5.0081,5.812],[5.0409,3.064],[5.1195,0.892]]],[1,[[5.9192,7.406],[5.8368,2.293],[5.7569,-2.297],[5.8432,-6.259]]],[1,[[5.4191,6.349],[5.4504,2.097],[5.4904,-0.101],[5.3376,-5.271]]],[1,[[5.8432,-6.259],[5.6237,-7.06],[5.3376,-5.271]]],[1,[[5.7702,-6.66],[5.7834,-8.228],[5.796,-9.666],[5.8365,-10.741]]],[1,[[5.4372,-6.069],[5.3177,-7.238],[5.2417,-8.202],[5.1988,-9.164]]],[0,[[5.6237,-1.8],[5.617,-3.695],[5.6137,-5.877]]]],"scorpius":[[1,[[15.9333,-20.562],[15.8978,-23.486],[16.1266,-25.892],[16.3022,-26.973],[16.4223,-27.543],[16.5118,-28.919],[16.6318,-31.775],[16.7499,-34.572],[16.7809,-38.152],[16.8448,-42.855],[17.1954,-43.986],[17.6471,-43.559],[17.8308,-40.412]]],[1,[[16.1689,-21.881],[16.1117,-21.73],[16.2563,-23.146],[16.4018,-24.219],[16.5565,-25.317],[16.6828,-27.518],[16.8021,-30.672],[16.923,-33.985],[16.9488,-37.943],[16.9741,-41.851],[17.2101,-42.49],[17.5978,-42.422],[17.7549,-39.839]]],[1,[[17.7078,-39.03],[17.5604,-37.104],[17.4358,-36.265],[17.3765,-34.74]]],[1,[[17.3765,-34.74],[17.454,-35.448]]],[1,[[16.0899,-19.802],[15.9609,-17.616],[15.806,-16.464],[15.7041,-17.686]]],[1,[[15.9723,-19.278],[15.8589,-18.785],[15.7655,-19.036]]],[1,[[15.9817,-26.109],[15.8098,-27.429],[15.6343,-26.73],[15.5864,-25.106]]],[1,[[15.8718,-25.588],[15.7501,-25.206],[15.662,-25.629]]],[1,[[16.4082,-27.527],[16.4882,-30.151],[16.4019,-32.287]]],[1,[[16.5384,-28.785],[16.6556,-31.017],[16.5875,-33.391]]],[1,[[16.2813,-23.919],[16.3355,-21.654],[16.2469,-20.268]]],[1,[[16.4492,-24.708],[16.5416,-22.717],[16.4772,-20.969]]]],"taurus":[[1,[[4.5224,19.922],[4.3823,19.471],[4.2511,16.622],[4.2417,15.232],[4.2992,14.074],[4.4355,13.728],[4.5718,13.56],[4.7897,12.585]]],[1,[[4.5094,19.119],[4.8653,23.935],[5.194,27.535],[5.4381,28.606],[5.5377,29.117]]],[1,[[4.6375,17.149],[5.0037,19.714],[5.3583,20.909],[5.627,21.144],[5.7174,21.12]]],[1,[[4.6645,18.95],[4.749,20.154],[4.735,17.955]]],[1,[[4.7897,12.585],[4.8563,10.619],[4.7623,8.68],[4.6434,8.098]]],[1,[[4.9783,11.778],[5.0411,9.234],[5.0491,6.361]]],[1,[[4.6781,19.951],[4.9634,21.323],[5.2427,19.801],[5.395,16.136],[5.3286,12.641],[5.0578,11.174]]]],"leo":[[1,[[10.4433,17.218],[10.4687,23.014],[10.2438,27.496],[9.8993,28.977],[9.6246,26.311],[9.5923,22.382],[9.521,20.728],[9.6638,19.341],[9.8411,19.319],[9.9561,18.023]]],[1,[[9.9561,18.023],[10.0499,14.321],[10.1009,10.427],[10.0603,6.21],[9.921,5.804]]],[1,[[10.2552,13.408],[10.3016,9.504],[10.2802,6.245],[10.1772,5.854]]],[1,[[10.4541,23.211],[10.7579,23.183],[11.2233,21.703],[11.5789,19.343],[11.7901,16.17],[11.8306,13.275]]],[1,[[11.8341,15.349],[12.0097,17.159],[12.1366,20.288],[12.083,22.465]]],[1,[[10.2325,11.047],[10.676,11.859],[11.1465,12.5],[11.4816,11.709]]],[1,[[11.5865,14.303],[11.5359,10.149],[11.4155,6.467],[11.288,5.955]]],[1,[[11.8306,13.275],[11.7534,9.425],[11.6932,5.978],[11.5829,5.664]]]],"cygnus":[[1,[[20.3702,40.263],[20.042,35.757],[19.7707,31.844],[19.5918,29.145],[19.512,27.96],[19.405,27.199]]],[1,[[19.574,29.513],[19.4892,29.03],[19.4528,28.215]]],[1,[[20.5876,43.028],[20.4681,40.312],[20.2739,38.175],[20.1556,37.577]]],[1,[[20.2593,41.375],[19.9808,45.103],[19.7504,45.126],[19.4645,47.751]]],[1,[[19.4645,47.751],[19.7786,47.332],[20.0905,46.715],[20.4259,43.521]]],[1,[[20.4629,38.916],[20.6984,35.954],[20.7696,33.968],[20.9612,31.507]]],[1,[[20.9612,31.507],[20.9003,34.935],[20.78,38.064],[20.6093,40.62]]],[0,[[20.591,43.621],[20.69,45.278],[20.8211,46.748]]],[0,[[20.6249,43.197],[20.8302,45.755]]],[0,[[20.5373,43.857],[20.5889,46.388]]]],"aquila":[[1,[[19.8458,8.87],[19.798,10.911],[19.7172,11.907],[19.6495,11.516],[19.7036,11.118]]],[1,[[19.824,7.927],[19.5957,5.74],[19.4252,3.107],[19.2527,-1.225],[19.1042,-4.884]]],[0,[[19.2152,-3.955],[19.1042,-4.884],[19.0081,-4.118]]],[0,[[19.1647,-6.062],[19.1042,-4.884]]],[1,[[19.5155,4.738],[19.327,8.313],[19.1776,12.029],[19.09,13.863],[19.0414,15.264]]],[1,[[19.0414,15.264],[19.2714,12.059],[19.3935,9.714],[19.5688,6.939]]],[1,[[19.9217,6.41],[20.0348,3.52],[20.1248,0.94],[20.1877,-0.817],[20.2516,-2.186]]],[1,[[20.2516,-2.186],[20.0463,1.14],[19.929,3.728],[19.8502,6.129]]]],"canismajor":[[1,[[7.0104,-16.586],[7.1175,-13.82],[7.0367,-14.613],[6.9004,-14.225],[6.8318,-15.005],[6.8861,-15.994]]],[1,[[6.8721,-16.388],[6.704,-17.944],[6.6845,-21.023],[6.8533,-24.56],[7.0002,-25.561]]],[1,[[6.717,-18.543],[6.5243,-17.678],[6.3781,-17.961],[6.3137,-18.734]]],[1,[[6.741,-21.34],[6.5916,-24.076],[6.5277,-26.029]]],[1,[[6.9757,-16.39],[7.082,-19.059],[7.1954,-23.52],[7.2519,-26.087]]],[1,[[7.2519,-26.087],[7.3603,-27.808],[7.402,-29.304],[7.4456,-30.687]]],[1,[[7.1346,-26.729],[7.0314,-27.944],[6.9768,-28.969],[6.9643,-31.102]]]],"umajor":[[1,[[12.2571,57.035],[11.7531,58.948],[10.9554,60.943],[10.4073,59.651],[10.059,58.836],[9.8237,56.756],[9.7646,55.083],[9.9484,54.995],[10.1965,55.776],[10.5025,55.663],[10.8253,53.655]]],[1,[[10.8253,53.655],[10.8877,50.273],[10.9442,45.949],[10.8274,45.288]]],[1,[[11.0455,52.149],[11.5514,51.23],[11.972,51.549]]],[1,[[11.972,51.549],[12.062,46.987],[11.9237,46.39]]],[1,[[12.2571,57.035],[12.3766,53.914],[12.2377,51.898]]],[1,[[10.0977,59.233],[9.9886,60.157],[9.9661,58.831]]]],"lyra":[[1,[[18.9403,31.908],[19.0656,34.454],[19.05,37.258],[19.005,39.274],[19.0851,40.034]]],[1,[[18.768,32.121],[18.6772,34.899],[18.6477,37.49],[18.6602,39.69],[18.5804,40.358]]],[0,[[19.0216,39.068],[18.6522,39.388]]],[0,[[19.0184,31.884],[18.7523,32.12]]],[0,[[18.9091,32.014],[18.9146,39.201]]],[0,[[18.8464,32.022],[18.8459,39.26]]],[0,[[18.7837,32.072],[18.7771,39.311]]]],"gemini":[[1,[[7.4484,32.431],[7.4698,33.125],[7.5202,33.515],[7.5797,33.45],[7.6252,32.958],[7.6393,32.23],[7.6173,31.542],[7.5678,31.155],[7.5093,31.215],[7.4637,31.701],[7.4484,32.431]]],[1,[[7.7147,28.523],[7.7366,29.215],[7.7852,29.592],[7.8414,29.509],[7.8834,29.002],[7.8952,28.267],[7.8729,27.583],[7.8252,27.209],[7.7699,27.284],[7.7277,27.785],[7.7147,28.523]]],[1,[[7.4783,31.331],[7.1815,28.764],[6.7322,25.132],[6.5197,23.483],[6.3826,22.511],[6.3266,21.949]]],[1,[[6.6912,24.368],[6.4608,23.842],[6.2478,22.509],[6.199,22.222]]],[1,[[7.7269,27.526],[7.4638,24.228],[7.3349,21.981],[7.0688,20.574],[6.8147,18.226],[6.629,16.404],[6.5848,15.8]]],[1,[[7.1973,21.381],[6.9262,19.229],[6.788,17.233],[6.7618,16.244]]],[1,[[7.4295,30.59],[7.5823,27.888],[7.6612,26.224]]],[1,[[7.68,26.992],[7.4975,25.393]]]],"cassiopeia":[[1,[[23.9418,64.311],[0.1525,59.147],[0.2641,55.389]]],[0,[[0.192,58.204],[1.3103,58.676]]],[0,[[1.3103,58.676],[1.2931,55.293]]],[1,[[0.1123,61.327],[0.9898,62.164],[1.0451,61.162]]],[0,[[1.2241,64.814],[1.1209,66.133],[0.9898,65.154],[0.8577,66.33],[0.7372,65.106],[0.6138,66.042],[0.5846,64.731],[1.2241,64.814]]]],"sagittarius":[[1,[[18.5301,-24.357],[18.3163,-27.669],[18.3116,-31.457],[18.4521,-35.296]]],[0,[[18.5301,-24.357],[18.6929,-29.856],[18.4521,-35.296]]],[0,[[18.7389,-29.65],[17.911,-30.388]]],[0,[[18.0066,-29.609],[17.911,-30.388],[17.9878,-31.373]]],[0,[[18.7389,-29.65],[18.7991,-28.938]]],[0,[[18.7389,-29.65],[18.8014,-30.437]]]]};
let ARTV={},NG=[0,0,1],GC=[1,0,0],GY=[0,1,0],artOn=true,landOn=true,sndOn=false;
const NZ=(()=>{let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;const g=(W,H)=>Array.from({length:H},()=>Array.from({length:W},r));
const g1=g(33,6),g2=g(65,10),out=[];const smp=(G,W,H,u,v)=>{const x=u*(W-1),y=v*(H-1),i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,i2=Math.min(i+1,W-1),j2=Math.min(j+1,H-1);return(G[j][i]*(1-fx)+G[j][i2]*fx)*(1-fy)+(G[j2][i]*(1-fx)+G[j2][i2]*fx)*fy};
for(let a=0;a<256;a++){const row=new Float32Array(64);for(let b=0;b<64;b++)row[b]=.6*smp(g1,33,6,a/255,b/63)+.4*smp(g2,65,10,a/255,b/63);out.push(row)}return out})();
const PROF=(()=>{let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;const n=720,h=new Float32Array(n).fill(.35);
const add=(c,w,fn)=>{const k0=Math.round(c*2),R=Math.ceil(w*2);for(let i=-R;i<=R;i++){const j=((k0+i)%n+n)%n,v=fn(i/2);if(v>h[j])h[j]=v}};
for(let az=0;az<360;){if(az>140&&az<222){az+=4;continue}const t=r();
if(t<.55){const H=1.7+r()*2.5,W=.45+r()*.7;add(az,W,x=>{const a=Math.abs(x)/W;return a>1?0:H*(1-a)+(a<.85?Math.sin(x*23)*.1:0)});az+=W*(.7+r()*.8)}
else if(t<.8){const H=1.3+r()*1.4,W=1.3+r()*1.7;add(az,W,x=>{const a=x/W;return a*a>1?0:H*Math.sqrt(1-a*a)*(1+.07*Math.sin(x*9))});az+=W*1.2}
else if(t<.93){const H=.8+r()*1.0,W=1.5+r()*2.8;add(az,W,x=>Math.abs(x)<=W?H:0);if(r()<.45)add(az+W*.3,.25,x=>Math.abs(x)<=.25?H+.9:0);az+=W*2+.5}
else az+=1+r()*3}
for(let i=0;i<n;i++){const az=i/2;if(az>145&&az<217)h[i]=Math.min(h[i],.1)}return h})();
const EXP=Float32Array.from({length:1024},(_,i)=>Math.exp(-i/128));
function fat2(y,x){const ax=Math.abs(x),ay=Math.abs(y),a=Math.min(ax,ay)/(Math.max(ax,ay)+1e-12),q=a*a;let r=((-.0464964749*q+.15931422)*q-.327622764)*q*a+a;if(ay>ax)r=1.5707963-r;if(x<0)r=3.1415927-r;return y<0?-r:r}
function spath(P,sm){if(!sm||P.length<3)return 'M'+P.map(p=>f(p[0])+' '+f(p[1])).join('L');let d='M'+f(P[0][0])+' '+f(P[0][1]);
for(let i=0;i<P.length-1;i++){const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2;d+=`C${f(p1[0]+(p2[0]-p0[0])/6)} ${f(p1[1]+(p2[1]-p0[1])/6)} ${f(p2[0]-(p3[0]-p1[0])/6)} ${f(p2[1]-(p3[1]-p1[1])/6)} ${f(p2[0])} ${f(p2[1])}`}return d}
function artOK(o){if(!artOn)return false;if(mode=='teacher'&&TQ&&!TQ.done)return !!TQ.ans&&o.id==TQ.q[TQ.i].id;if(mode=='practice'&&Q&&!Q.done&&!Q.ans&&Q.q[Q.i].id==o.id)return false;return true}

const byId=Object.fromEntries(O.map(o=>[o.id,o])),ORD={asterism:0,constellation:1,cluster:2,galaxy:2,star:3};
{const cs=new Set();O.forEach(o=>(o.col||[]).forEach(c=>cs.add(c)));const NS='http://www.w3.org/2000/svg',gd=document.getElementById('gdefs');cs.forEach(c=>{const g=document.createElementNS(NS,'radialGradient');g.id='g'+c.slice(1);[[0,.95],[.22,.42],[.55,.1],[1,0]].forEach(([o,a])=>{const s=document.createElementNS(NS,'stop');s.setAttribute('offset',o);s.setAttribute('stop-color',c);s.setAttribute('stop-opacity',a);g.appendChild(s)});gd.appendChild(g)})}
const order=[...O].sort((a,b)=>ORD[a.k]-ORD[b.k]);
// ---- astronomy ----
let lastMissed=[],T=0,LST=0,LAT=0,sun={v:[0,0,1],alt:0};
const eq=(ra,dec,lst,lat)=>{const ha=lst-ra*15*D2R,d=dec*D2R,c=Math.cos(d);return[-c*Math.sin(ha),Math.sin(d)*Math.cos(lat)-c*Math.cos(ha)*Math.sin(lat),Math.sin(d)*Math.sin(lat)+c*Math.cos(ha)*Math.cos(lat)]};
function offs(ts,tz){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}).formatToParts(ts).map(x=>[x.type,x.value]));return Date.UTC(p.year,p.month-1,p.day,p.hour%24,p.minute,p.second)-ts}
function toUTC(ds,min,tz){const[y,m,d]=ds.split('-').map(Number),g=Date.UTC(y,m-1,d,0,min);let u=g-offs(g,tz);return g-offs(u,tz)}
function update(){const L=LOC[S.loc];T=toUTC(S.date,S.min,L.tz);const d=T/864e5+2440587.5-2451545;
LST=((280.46061837+360.98564736629*d+L.lon)%360)*D2R;LAT=L.lat*D2R;
O.forEach(o=>{o.v=o.p.map(q=>eq(q[0],q[1],LST,LAT));o.up=o.d.some(i=>o.v[i][2]>-.02)});if(typeof BG!='undefined')BG.forEach(t=>t.v=eq(t.ra,t.dec,LST,LAT));for(const k in ART)ARTV[k]=ART[k].map(p=>[p[0],p[1].map(q=>eq(q[0],q[1],LST,LAT))]);NG=eq(12.857,27.13,LST,LAT);GC=eq(17.761,-28.94,LST,LAT);GY=[NG[1]*GC[2]-NG[2]*GC[1],NG[2]*GC[0]-NG[0]*GC[2],NG[0]*GC[1]-NG[1]*GC[0]];
const Lm=(280.46+.9856474*d)*D2R,g=(357.528+.9856003*d)*D2R,lam=Lm+(1.915*Math.sin(g)+.02*Math.sin(2*g))*D2R,ep=(23.439-4e-7*d)*D2R;
const v=eq(Math.atan2(Math.cos(ep)*Math.sin(lam),Math.cos(lam))/(15*D2R),Math.asin(Math.sin(ep)*Math.sin(lam))/D2R,LST,LAT);sun={v,alt:Math.asin(v[2])/D2R}}

// ---- view state ----
let MCY=0,VW=0,VH=0,yaw=180,pitch=24,zd=1,zm=1,rot=0,k=1,S3=250,MR=300,B,vis=[],curMark=null,curRing=null,pend=0,anim=0,mode='explore',sel=null,Q=null,TQ=null,labelsOn=true,placed=[],resv=[],layoutDirty=true,rlC=null,rlDm=null;
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,dirs=['north','northeast','east','southeast','south','southwest','west','northwest'],DN=['N','NE','E','SE','S','SW','W','NW'];
const stage=$('#stage'),dome=stage,cv=$('#cv'),cg=$('#cg'),cs=$('#cs'),gx=cv.getContext('2d',{alpha:false}),gg=cg.getContext('2d'),gs2=cs.getContext('2d'),hudEl=$('#hud'),tchipEl=$('#tchip'),bnEl=$('#tbanner'),dockEl=$('#dock');
const LF='Sora,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],isD=()=>S.view=='dome',TH=()=>isD()?-.55:0;
function basis(){const a=yaw*D2R,p=pitch*D2R;return{f:[Math.cos(p)*Math.sin(a),Math.cos(p)*Math.cos(a),Math.sin(p)],r:[Math.cos(a),-Math.sin(a),0],u:[-Math.sin(p)*Math.sin(a),-Math.sin(p)*Math.cos(a),Math.cos(p)]}}
function pj(v){if(isD()){const dz=dot(v,B.f),s=2*S3/Math.max(1+dz,.05);return[VW/2+s*dot(v,B.r),VH/2-s*dot(v,B.u),dz]}
const alt=Math.asin(cl(v[2],-1,1)),t=Math.atan2(v[0],v[1])-rot*D2R,r=(Math.PI/2-alt)/(Math.PI/2)*MR;return[VW/2-r*Math.sin(t),MCY-r*Math.cos(t),v[2]+.05]}
// ---- sky painting (per pixel, driven by the Sun's altitude) ----
const PD=[[0,150,140,112],[.3,74,80,86],[1,34,40,50]],PT=[[0,214,164,72],[.07,120,86,38],[.2,34,26,14],[.45,8,7,6],[1,0,0,0]],PN=[[0,30,25,15],[.1,12,10,7],[.3,4,4,3],[1,0,0,0]];
const pal=(P,w)=>{let j=1;while(j<P.length-1&&w>P[j][0])j++;const a=P[j-1],b=P[j],t=cl((w-a[0])/(b[0]-a[0]));return[a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t]};
const lut=new Float32Array(768);let imS,imG;
const BG=(()=>{let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;return Array.from({length:260},()=>({ra:r()*24,dec:Math.asin(r()*2-1)/D2R,s:.5+r()}))})();
const nightF=()=>cl((-sun.alt-2)/10);
function paint(){const W=cv.width,H=cv.height,sc=VW/W,dm=isD(),sa=sun.alt;
const wd=cl((sa+2)/6),wn=cl((-sa-10)/8),wt=Math.max(0,1-wd-wn),tot=wd+wn+wt||1,gs=(wt*.75+wd*.25)/tot,SV=sun.v;
for(let i=0;i<256;i++){const w=i/255,a=pal(PD,w),b=pal(PT,w),c=pal(PN,w);for(let q=0;q<3;q++)lut[i*3+q]=(wd*a[q]+wt*b[q]+wn*c[q])/tot}
const mwI=nightF(),[n0,n1,n2]=NG,[c0,c1,c2]=GC,[y0_,y1_,y2_]=GY;const dS=imS.data,dG=imG.data,gA=S.see?105:255;let n=0;
const[fx,fy,fz]=dm?B.f:[0,0,0],[rx,ry]=dm?B.r:[0,0],[ux,uy,uz]=dm?B.u:[0,0,0],cx=VW/2,cy=dm?VH/2:MCY;
for(let y=0;y<H;y++){const py=(y+.5)*sc;for(let x=0;x<W;x++){const px=(x+.5)*sc;let wx,wy,wz,a=255;
if(dm){const X=(px-cx)/S3,Y=(cy-py)/S3,q=(X*X+Y*Y)/4,iq=1/(1+q),dz=(1-q)*iq,dx=X*iq,dy=Y*iq;wx=dx*rx+dy*ux+dz*fx;wy=dx*ry+dy*uy+dz*fy;wz=dy*uz+dz*fz}
else{const dx=cx-px,dy=cy-py,r=Math.hypot(dx,dy);if(r>MR){a=0;wx=wy=wz=0}else{const al=(1-r/MR)*Math.PI/2,az=Math.atan2(dx,dy)+rot*D2R,c=Math.cos(al);wx=c*Math.sin(az);wy=c*Math.cos(az);wz=Math.sin(al)}}
const li=Math.min(255,(wz<0?0:wz*255)|0)*3;let r=lut[li],g=lut[li+1],b=lut[li+2];
const gd=wx*SV[0]+wy*SV[1]+wz*SV[2];if(gd>.85){const gl=Math.pow((gd-.85)/.15,2.2)*gs;r+=(242-r)*gl;g+=(196-g)*gl;b+=(96-b)*gl}
if(gd>.9997&&sa>-1){r=g=b=255}
if(mwI>0&&a&&(wz>-.02||(dm&&S.see))){const sb=wx*n0+wy*n1+wz*n2;if(sb<.42&&sb>-.42){const gc=wx*c0+wy*c1+wz*c2,gy=wx*y0_+wy*y1_+wz*y2_,cq=gc/Math.sqrt(gc*gc+gy*gy+1e-9),cg=(1+cq)*.5,wd=.12+.08*cg;if(sb*sb<5.3*wd*wd){const sd2=sb-.012,nz=NZ[((fat2(gy,gc)+3.1416)*40.7|0)&255][(sb+.42)*75|0];
const e1=sb*sb/(wd*wd),e2=sd2*sd2/.0007,I=EXP[e1>7.9?1023:(e1*128)|0]*(.3+.7*cg*cg)*(.45+.55*nz)*(1-.62*cg*EXP[e2>7.9?1023:(e2*128)|0])*mwI*(wz<0?.35:Math.min(1,.2+wz*5));r+=38*I;g+=33*I;b+=25*I}}}
let ga=0,gr=8,gv=7,gb=5;
if(dm&&wz<.004){const m=cl((wz+.004)/.008),dp=cl(-wz*2.2);
if(S.see){ga=(1-m)*(70+80*dp);gr=34-14*dp;gv=27-11*dp;gb=10-4*dp;if(wz<0){const t=cl(-wz*3);r=16-10*t;g=13-8*t;b=8-5*t}
const rim=Math.max(0,1-Math.abs(wz)/.012);if(rim>0){gr+=(233-gr)*rim;gv+=(196-gv)*rim;gb+=(106-gb)*rim;ga=Math.max(ga,rim*150)}}
else{ga=(1-m)*255;gr=16-10*dp;gv=13-8*dp;gb=8-5*dp;if(wz<0){r*=.4;g*=.4;b*=.4}}}
if(!a){r=g=b=0}dS[n]=r;dS[n+1]=g;dS[n+2]=b;dS[n+3]=255;dG[n]=gr;dG[n+1]=gv;dG[n+2]=gb;dG[n+3]=ga;n+=4}}
gx.putImageData(imS,0,0);gg.putImageData(imG,0,0);
const DPR=cs.width/VW;gs2.setTransform(DPR,0,0,DPR,0,0);gs2.clearRect(0,0,VW,VH);
const nf=nightF();if(nf>0){gs2.fillStyle='#fff';BG.forEach(t=>{const v=t.v||(t.v=eq(t.ra,t.dec,LST,LAT));if(v[2]<=0.01&&!(S.see&&dm))return;const p=pj(v);if(p[2]<TH()||p[0]<-4||p[1]<-4||p[0]>VW+4||p[1]>VH+4)return;gs2.globalAlpha=(.12+.55*Math.abs(v[2]))*nf*(v[2]<0?.6:1);gs2.beginPath();gs2.arc(p[0],p[1],t.s*.7*k,0,6.283);gs2.fill()});gs2.globalAlpha=1}}
// ---- objects (shapes only; labels are placed separately to avoid collisions) ----
function objHTML(o){let s=`<g class="o k-${o.k}${o.up?'':' below'}" data-id="${o.id}">`;
(o.l||[]).forEach(l=>s+=`<polyline points="${l.map(i=>o.xy[i].map(f)).join(' ')}"/>`);
if(o.k=='constellation'||o.k=='cluster'){const vm=VMAG[o.id];o.xy.forEach((p,i)=>{const ex=o.v[i][2]<.26?cl(.3+o.v[i][2]/.26*.7,.3,1):1;s+=`<circle class="dot" cx="${f(p[0])}" cy="${f(p[1])}" r="${f((o.k=='cluster'?1.8:vm?vrad(vm[i]):2.4)*k)}"${ex<1?` opacity="${f(ex)}"`:''}/>`})}
if(o.halo)s+=`<circle cx="${f(o.cx)}" cy="${f(o.cy)}" r="${f(Math.max(9,o.e+6)*k)}" fill="#9cc7ff" opacity=".2"/>`;
if(o.k=='star')o.d.forEach((i,j)=>{const p=o.xy[i],m=magOf(o,j),r=(srad(m)||o.s)*k,ex=cl(.3+o.v[i][2]/.26*.7,.3,1);(o.pair?[[-4,-2],[4,2]]:[[0,0]]).forEach((q,u)=>{const c=o.pair?o.col[u]:(o.col[j]||o.col[0]),x=f(p[0]+q[0]*k),y=f(p[1]+q[1]*k),twk=m!=null&&m<1.3&&!RM;s+=`<circle cx="${x}" cy="${y}" r="${f(r*(3.2+(m!=null&&m<.5?1:0)))}" fill="url(#g${c.slice(1)})"${twk?` class="tw" style="animation-delay:${-((NOW/1000+hsh(o.id+u))%3.4).toFixed(2)}s;opacity:${ex}"`:` opacity="${ex}"`}/><circle class="dot" cx="${x}" cy="${y}" r="${f(r)}" style="fill:${c};opacity:${f(.4+.6*ex)}"/>`})});
if(o.k=='galaxy')o.d.forEach(i=>{const p=o.xy[i];s+=`<ellipse class="dot" cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(11*k)}" ry="${f(4*k)}" transform="rotate(-35 ${f(p[0])} ${f(p[1])})" style="fill:${o.col?o.col[0]:'#efe0b8'}" opacity=".85"/>`});
return s+'</g>'}
const inSet=o=>S.q==2||!o.n2;
// ---- text measuring + layout ----
const mcache=new Map(),mctx=document.createElement('canvas').getContext('2d');
function tw(t,fs){const key=fs+'|'+t;let w=mcache.get(key);if(w==null){mctx.font=`600 ${fs}px ${LF}`;w=mctx.measureText(t).width;mcache.set(key,w)}return w}
const rel=el=>{const a=stage.getBoundingClientRect(),r=el.getBoundingClientRect();return{x:r.left-a.left,y:r.top-a.top,w:r.width,h:r.height}};
const hit=(a,b,m=2)=>a.x<b.x+b.w+m&&a.x+a.w+m>b.x&&a.y<b.y+b.h+m&&a.y+a.h+m>b.y;
function layout(dm){const hr=rel(hudEl),tr=rel(tchipEl),R=Math.max(hr.x+hr.w,tr.x+tr.w),cb=tr.y+tr.h,avail=VW-2*(R+12);
resv=[{id:'hud',...hr},{id:'tchip',...tr}];let rl=null,top;
if(dm){const wide=avail>=280,sw=wide?Math.min(440,avail):Math.min(VW-24,440),ry=wide?12:cb+8;rl={x:VW/2-sw/2,y:ry,w:sw,h:30,pw:sw/120};resv.push({id:'ruler',x:rl.x,y:ry-4,w:sw,h:34});top=ry+30+8}
else top=avail>=340?12:cb+8;
const fbe=$('#fsbar'),fr=root.classList.contains('fs')&&fbe?rel(fbe):null;if(fr&&fr.w)resv.push({id:'fsbar',...fr});
if(!bnEl.hidden){bnEl.style.top=top+'px';let b=rel(bnEl);if(hit(b,hr)||hit(b,tr)||(fr&&fr.w&&hit(b,fr))){bnEl.style.top=(Math.max(cb,fr&&fr.w?fr.y+fr.h:0)+8)+'px';b=rel(bnEl)}resv.push({id:'banner',...b})}
resv.push({id:'dock',...rel(dockEl)});return rl}
function labelOK(o){if(!labelsOn)return false;
if(mode=='teacher'&&TQ&&!TQ.done)return !!TQ.ans&&o.id==TQ.q[TQ.i].id;
if(mode=='practice'&&Q&&!Q.done&&!Q.ans&&Q.q[Q.i].id==o.id)return false;return true}
function placeLabels(extra){placed=[];let s='';const fs=Math.round(cl(13*k,11,17)),h=fs+8,rects=[...resv,...extra];
const pr=o=>o.id==curRing?0:o.k=='star'?1:(o.k=='cluster'||o.k=='galaxy')?2:o.k=='constellation'?3:4;
const c=vis.filter(o=>labelOK(o)&&(isD()||Math.hypot(o.cx-VW/2,o.cy-MCY)<MR-4)&&o.cx+o.e>0&&o.cx-o.e<VW&&o.cy+o.e>0&&o.cy-o.e<VH).sort((a,b)=>pr(a)-pr(b)||b.e-a.e);
for(const o of c){const isC=o.k!='star'&&o.k!='galaxy',tx=isC?o.n.toUpperCase():o.n,fz=isC?Math.max(10,Math.round(fs*.8)):fs,w=Math.ceil(tw(tx,fz)+(isC?tx.length*fz*.08:0))+10;if(w+8>VW)continue;
const r=o.e+(o.k=='star'?o.s*k*2.2:o.k=='galaxy'?11*k:2.4*k)+4,cx=o.cx,cy=o.cy;
const cand=[[cx-w/2,cy-r-h],[cx-w/2,cy+r],[cx+r,cy-h/2],[cx-r-w,cy-h/2]];if(o.k!='star'&&o.k!='galaxy'&&o.e>w*.6)cand.push([cx-w/2,cy-h/2]);
for(const [x0,y0] of cand){const b={id:o.id,x:cl(x0,8,VW-w-8),y:cl(y0,8,VH-h-8),w,h};if(Math.abs(b.x-x0)>24||Math.abs(b.y-y0)>24)continue;
if(rects.some(q=>hit(b,q,q.id=='hud'||q.id=='tchip'||q.id=='banner'?6:2))||placed.some(q=>hit(b,q)))continue;
placed.push(b);s+=`<text class="lbl${isC?' c':''}" x="${f(b.x+w/2)}" y="${f(b.y+h/2)}" text-anchor="middle" dominant-baseline="central" style="font-size:${fz}px${o.up?'':';opacity:.6'}">${tx}</text>`;break}}
return s}
let NOW=0;function draw(){if(!VW||!VH)return;const dm=isD();NOW=performance.now();
hudEl.textContent=dm?`Facing ${DN[Math.round(yaw/45)%8]}, ${Math.round(yaw)}°, tilt ${Math.round(pitch)}°`:`Top of the map: ${DN[Math.round(((rot%360)+360)%360/45)%8]}`;
if(layoutDirty||rlDm!==dm){rlC=layout(dm);rlDm=dm;layoutDirty=false}else if(rlC&&dm){const sw=rlC.w;rlC.pw=sw/120}const rl=rlC;
if(dm){B=basis();S3=Math.min(VW,VH*1.43)*.31*zd;k=Math.pow(zd,.55)}else{const dk=resv.find(r=>r.id=='dock'),bn=resv.find(r=>r.id=='banner'),tc=resv.find(r=>r.id=='tchip');let tr=8;if(VW<800&&tc)tr=tc.y+tc.h+6;if(bn)tr=Math.max(tr,bn.y+bn.h+6);const dr=dk?VH-dk.y+6:8,fh=Math.max(100,VH-tr-dr);MR=.92*Math.min(VW/2,fh/2)*zm;MCY=tr+fh/2;k=Math.pow(zm,.55)}
paint();vis=[];
O.forEach(o=>{if(!inSet(o)){o.show=false;return}const raw=o.v.map(pj);o.xy=raw.map(q=>[q[0],q[1]]);const q=o.d.map(i=>o.xy[i]);
o.cx=q.reduce((a,b)=>a+b[0],0)/q.length;o.cy=q.reduce((a,b)=>a+b[1],0)/q.length;o.e=Math.max(...q.map(b=>Math.hypot(b[0]-o.cx,b[1]-o.cy)));
o.show=(o.up||(S.see&&dm))&&o.d.some(i=>raw[i][2]>TH());if(o.show)vis.push(o)});
let h='';
const arcOn=mode=='explore'||(mode=='practice'&&Q&&Q.ans)||(mode=='teacher'&&TQ&&TQ.ans);
if(arcOn&&byId.umajor.show!==undefined){const a=[byId.umajor.xy[6],byId.arcturus.xy[0],byId.spica.xy[0]];h+=`<polyline points="${a.map(p=>f(p[0])+','+f(p[1])).join(' ')}" fill="none" stroke="#d3bd8c" stroke-dasharray="2 6" opacity=".6"/>`}
for(const key in ARTV){const o=byId[key];if(!o||!o.show||!artOK(o))continue;const on=key==sel||key==curRing||(curMark&&curMark[0]==key);let d='';for(const [sm,V] of ARTV[key]){const P=[];let ok=true;for(const v of V){const p=pj(v);if(p[2]<TH()){ok=false;break}P.push(p)}if(ok)d+=spath(P,sm)}if(d)h+=`<path class="art${on?' on':''}" d="${d}" style="stroke-width:${f(1.3*k)}px"/>`}
order.filter(o=>o.show).forEach(o=>h+=objHTML(o));
$('#objs3').innerHTML=h;if(dm)$('#objs3').removeAttribute('clip-path');else{const c=$('#mclipc');c.setAttribute('cx',VW/2);c.setAttribute('cy',MCY);c.setAttribute('r',MR+1);$('#objs3').setAttribute('clip-path','url(#mclip)')}$('#objs3').style.opacity=(.35+.65*nightF()).toFixed(2);$('#sky3').style.setProperty('--k',k);
let ov='';const dk=resv.find(r=>r.id=='dock'),letters=[];
if(dm){let d='',pen=false;for(let a=0;a<=360;a+=4){const p=pj([Math.sin(a*D2R),Math.cos(a*D2R),0]);if(p[2]>-.75&&p[0]>-400&&p[0]<VW+400&&p[1]>-400&&p[1]<VH+400){d+=(pen?'L':'M')+f(p[0])+' '+f(p[1]);pen=true}else pen=false}if(d&&(!landOn||S.see))ov+=`<path d="${d}" fill="none" stroke="#c2a66b" stroke-width="1.6" stroke-opacity=".85"/>`}
drawLand(dm);
if(!dm){ov+=`<circle cx="${VW/2}" cy="${MCY}" r="${MR+5}" fill="none" stroke="rgba(194,166,107,.35)" stroke-width="1"/><circle cx="${VW/2}" cy="${MCY}" r="${MR}" fill="none" stroke="#c2a66b" stroke-width="2.5"/><circle cx="${VW/2}" cy="${MCY}" r="${MR*2/3}" fill="none" stroke="rgba(255,255,255,.12)" stroke-dasharray="3 6"/><circle cx="${VW/2}" cy="${MCY}" r="${MR/3}" fill="none" stroke="rgba(255,255,255,.12)" stroke-dasharray="3 6"/>`}
DN.forEach((nm,i)=>{const az=i*45*D2R,c=Math.cos(-4*D2R),v=[c*Math.sin(az),c*Math.cos(az),Math.sin(-4*D2R)],p=pj(v);
if(p[2]>(dm?-.1:-1)){const fs=(i%2?13:19)*k,bw=nm.length*fs*.8+8,bx={x:p[0]-bw/2,y:p[1]-fs/2-4,w:bw,h:fs+8};if(hit(bx,dk,0))return;letters.push(bx);
ov+=`<text x="${f(p[0])}" y="${f(p[1]+5)}" text-anchor="middle" style="fill:#d3bd8c;font:600 ${fs}px ${LF}">${nm}</text>`}});
ov+='<g id="ruler">';
if(dm&&rl){const{x:x0,y:y0,w:sw,pw:pp}=rl;
ov+=`<rect x="${f(x0)}" y="${y0}" width="${sw}" height="30" rx="10" fill="rgba(8,8,8,.7)" stroke="rgba(194,166,107,.25)"/>`;
for(let a=Math.ceil((yaw-60)/15)*15;a<=yaw+60;a+=15){const x=VW/2+(a-yaw)*pp;if(x<x0+6||x>x0+sw-6)continue;const n=((a%360)+360)%360,c=n%45==0;ov+=`<line x1="${f(x)}" y1="${y0+(c?18:23)}" x2="${f(x)}" y2="${y0+30}" stroke="${c?'#d3bd8c':'#7c6a33'}"/>`;if(c)ov+=`<text x="${f(x)}" y="${y0+15}" text-anchor="middle" style="fill:#fff;font:600 12px ${LF}">${DN[n/45]}</text>`}
ov+=`<polygon points="${VW/2-6},${y0-3} ${VW/2+6},${y0-3} ${VW/2},${y0+5}" fill="#d3bd8c"/>`}
ov+='</g>';
ov+='<g id="lbls">'+placeLabels(letters)+'</g>';
const t=curRing&&byId[curRing];
if(t&&inSet(t)){if(t.show&&t.cx>0&&t.cx<VW&&t.cy>0&&t.cy<VH)ov+=`<circle class="ring3" cx="${f(t.cx)}" cy="${f(t.cy)}" r="${f((t.k=='constellation'||t.k=='asterism'||t.k=='cluster'?t.e+18:t.k=='galaxy'?22:t.e+20))}"/>`;
else{let ax=cl(t.cx,30,VW-30),ay=cl(t.cy,30,VH-30);
for(let pass=0;pass<3;pass++)resv.forEach(r=>{const b={x:ax-20,y:ay-20,w:40,h:40};if(hit(b,r,0)){const up=r.y-20,dn=r.y+r.h+20,a1=cl(up,30,VH-30),a2=cl(dn,30,VH-30);ay=Math.abs(a1-ay)<Math.abs(a2-ay)&&up>=30?a1:(dn<=VH-30?a2:a1)}});
ov+=`<g transform="translate(${f(ax)} ${f(ay)}) rotate(${f(Math.atan2(t.cy-ay,t.cx-ax)/D2R)})"><circle r="16" fill="#000" stroke="#d3bd8c" stroke-width="2"/><polygon points="-6,-6 7,0 -6,6" fill="#d3bd8c"/></g>`}}
$('#ov3').innerHTML=ov;
if(curMark)mark(curMark[0],curMark[1])}

const LUP=(az,al)=>{const a=az*D2R,e=al*D2R,c=Math.cos(e);return[c*Math.sin(a),c*Math.cos(a),Math.sin(e)]},LTOP=Array.from({length:721},(_,i)=>LUP(i/2,PROF[i%720])),LBOT=Array.from({length:721},(_,i)=>LUP(i/2,-70));
function drawLand(dm){const el=$('#land');if(!dm||!landOn){if(el.innerHTML)el.innerHTML='';return}
const fx=Math.sin(yaw*D2R),fy=Math.cos(yaw*D2R),lim=pitch>55?-2:-.45;
let fill='',rim='',run=[];const flush=()=>{if(run.length>1){const top=run.map(q=>q[1]);rim+=spath(top,0);let bot=[];for(let i=run.length-1;i>=0;i-=4)bot.push(pj(LBOT[run[i][0]]));const lb=pj(LBOT[run[0][0]]);bot.push(lb);fill+=spath(top,0)+'L'+bot.map(p=>f(p[0])+' '+f(p[1])).join('L')+'Z'}run=[]};
for(let i=0;i<=720;i++){const T=LTOP[i];if(T[0]*fx+T[1]*fy<lim){flush();continue}const p=pj(T);if(p[2]>-.62&&p[0]>-300&&p[0]<VW+300&&p[1]>-300&&p[1]<VH+300)run.push([i,p]);else flush()}flush();
el.innerHTML=fill?`<path class="f" d="${fill}"${S.see?' style="opacity:.42"':''}/><path class="r" d="${rim}"/>`:''}
function redraw(){if(pend)return;pend=1;requestAnimationFrame(()=>{pend=0;draw()})}
function mark(id,cls){curMark=id?[id,cls]:null;document.querySelectorAll('.o').forEach(g=>g.classList.remove('sel','hl'));if(id)document.querySelectorAll(`.o[data-id="${id}"]`).forEach(g=>g.classList.add(cls))}
function ringTo(o){curRing=o?o.id:null;redraw()}
// ---- accurate tap picking: distance to the real drawn shapes ----
const sd=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,t=l?cl(((x-a[0])*dx+(y-a[1])*dy)/l):0;return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)};
const inPoly=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>y)!=(P[j][1]>y)&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
function pick(x,y){const m=Math.max(1,k),c=[];
vis.forEach(o=>{let d=1e9,tol;
if(o.k=='constellation'||o.k=='asterism'){tol=20*m;(o.l||[]).forEach(l=>{for(let i=1;i<l.length;i++)d=Math.min(d,sd(x,y,o.xy[l[i-1]],o.xy[l[i]]))});o.d.forEach(i=>d=Math.min(d,Math.hypot(x-o.xy[i][0],y-o.xy[i][1])));if(o.k=='asterism'&&inPoly(x,y,o.xy))d=Math.min(d,tol*.9)}
else{tol=(o.k=='star'?26:24)*m;o.d.forEach(i=>d=Math.min(d,Math.hypot(x-o.xy[i][0],y-o.xy[i][1])));if(o.k=='cluster')(o.l||[]).forEach(l=>{for(let i=1;i<l.length;i++)d=Math.min(d,sd(x,y,o.xy[l[i-1]],o.xy[l[i]]))})}
if(d<=tol)c.push({o,s:d/tol+ORD[o.k]*.0}) });
return c.sort((a,b)=>{const ds=a.s-b.s;return Math.abs(ds)>.08?ds:(ORD[b.o.k]-ORD[a.o.k])||ds})}
let lastTap=null;
function onTap(x,y){const c=pick(x,y);
if(mode=='explore'){if(!c[0]){lastTap=null;sel=null;mark(null);ringTo(null);panel();return}
let i=0;const ids=c.map(q=>q.o.id).join(',');
if(lastTap&&lastTap.ids==ids&&Math.hypot(x-lastTap.x,y-lastTap.y)<14)i=(lastTap.i+1)%c.length;
lastTap={x,y,ids,i};const o=c[i].o;sel=o.id;mark(sel,'sel');ringTo(o);panel();
say(sayText(o)+(c.length>1?` Tap again for ${c[(i+1)%c.length].o.n}.`:''));return}
if(mode!='practice'||!Q||Q.done||Q.ans||Q.q[Q.i].type!='find')return;
if(!c.length){say('No object there. Tap closer to a star or a line.');Q.miss=1;panel();return}
answer(c.map(q=>q.o.id),c[0].o.n)}
// ---- interaction ----
const pts=new Map();let drag=null,pd=0,moved=false;
const d2=()=>{const[a,b]=[...pts.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
const ang=e=>{const r=stage.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))};
function ripple(x,y){const d=document.createElement('div');d.className='tap';d.style.left=x+'px';d.style.top=y+'px';stage.appendChild(d);setTimeout(()=>d.remove(),500)}
const setZ=v=>{if(isD())zd=cl(v,.6,3.5);else zm=cl(v,.8,3);redraw();announce()};
stage.addEventListener('pointerdown',e=>{if(e.target.closest('#dock,#fsbar'))return;cancelAnimationFrame(anim);try{stage.setPointerCapture(e.pointerId)}catch(_){}pts.set(e.pointerId,[e.clientX,e.clientY]);moved=false;
if(pts.size==2){pd=d2();drag=null}else drag={a:ang(e),x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY}});
stage.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
if(pts.size==2){const d=d2();if(pd){setZ((isD()?zd:zm)*d/pd);moved=true}pd=d;return}
if(!drag)return;if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>8)moved=true;if(!moved)return;
if(isD()){const s=1/S3/D2R;yaw=(yaw-(e.clientX-drag.x)*s+360)%360;pitch=cl(pitch+(e.clientY-drag.y)*s,S.see?-80:-5,90);drag.x=e.clientX;drag.y=e.clientY}
else{const a=ang(e);rot+=(a-drag.a)/D2R;drag.a=a}redraw()});
const up=e=>{if(!pts.has(e.pointerId))return;const tap=pts.size==1&&!moved&&e.type=='pointerup';pts.delete(e.pointerId);pd=0;drag=null;
if(tap){const r=stage.getBoundingClientRect();const x=e.clientX-r.left,y=e.clientY-r.top;ripple(x,y);onTap(x,y)}announce()};
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('wheel',e=>{e.preventDefault();setZ((isD()?zd:zm)*(e.deltaY<0?1.1:.9))},{passive:false});
stage.addEventListener('keydown',e=>{if(e.target!==stage)return;const s=e.shiftKey?20:8;let h=1;
if(isD())switch(e.key){case'ArrowLeft':yaw=(yaw-s+360)%360;break;case'ArrowRight':yaw=(yaw+s)%360;break;case'ArrowUp':pitch=Math.min(90,pitch+s);break;case'ArrowDown':pitch=Math.max(S.see?-80:-5,pitch-s);break;case'Home':yaw=180;pitch=24;break;default:h=0}
else switch(e.key){case'ArrowLeft':rot-=s;break;case'ArrowRight':rot+=s;break;case'Home':rot=0;break;default:h=0}
if(e.key=='+'||e.key=='='){setZ((isD()?zd:zm)*1.15);h=1}if(e.key=='-'){setZ((isD()?zd:zm)/1.15);h=1}
if(h){e.preventDefault();redraw();announce()}});
// goTo: dome = animate yaw/pitch, map = animate rotation so ty points up
function goTo(ty,tp,instant){cancelAnimationFrame(anim);const dm=isD(),y0=dm?yaw:rot,p0=pitch,dy=((ty-y0+540)%360)-180,t0=performance.now();
const apply=e=>{if(dm){yaw=(y0+dy*e+720)%360;pitch=p0+(tp-p0)*e}else rot=y0+dy*e};
if(instant||RM){apply(1);draw();announce();return}
const stp=t=>{const u=Math.min(1,(t-t0)/450),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;apply(e);draw();if(u<1)anim=requestAnimationFrame(stp);else announce()};anim=requestAnimationFrame(stp)}
function aimOf(o){const v=o.d.reduce((a,i)=>[a[0]+o.v[i][0],a[1]+o.v[i][1],a[2]+o.v[i][2]],[0,0,0]),n=Math.hypot(...v);return{az:(Math.atan2(v[0],v[1])/D2R+360)%360,alt:Math.asin(v[2]/n)/D2R}}
function focus(o){const{az,alt}=aimOf(o);
if(isD())goTo(az,o.up?cl(alt+10,15,80):cl(alt+10,-70,-5));else{rot=az;redraw()}}
dockEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(d.look)goTo(+d.look,30);else if('up' in d)goTo(yaw,90);else if(d.rot){rot+=+d.rot;redraw()}else if(d.face){rot=+d.face;redraw()}
else if(d.zm)setZ((isD()?zd:zm)*(+d.zm>0?1.2:1/1.2));else if('reset' in d){zd=zm=1;rot=0;if(isD())goTo(180,24,true);redraw()}});
// ---- sky settings ----
const fmt=m=>{const h=Math.floor(m/60),mm=m%60;return(h%12||12)+':'+String(mm).padStart(2,'0')+' '+(h<12?'AM':'PM')};
function sunTxt(){const a=sun.alt;return a>0?'Sun is up':a>-6?'Civil twilight':a>-12?'Nautical twilight':a>-18?'Astronomical twilight':'Night'}
function syncUI(){$('#dtt').textContent=fmtD(S.date);if(!$('#cal').hidden)renderCal();$('#tm').value=S.min;$('#tm').style.setProperty('--p',(S.min/1439*100).toFixed(1)+'%');$('#tl').textContent=fmt(S.min);$('#see').checked=S.see;
document.querySelectorAll('[data-loc]').forEach(b=>{const on=+b.dataset.loc==S.loc;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
document.querySelectorAll('[data-qs]').forEach(b=>{const on=+b.dataset.qs==S.q;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
const st=`${LOC[S.loc].n} · ${fmt(S.min)} · ${sunTxt()}`;$('#sum').textContent=st;tchipEl.textContent=st;
$('#hint').textContent=isD()?'Drag to look around, pinch or scroll to zoom. Tap a star or constellation. Arrow keys and + / - also work.':'Looking up from below: top is the direction shown, east is on the left. Drag to rotate, pinch or scroll to zoom.'}
function nowIn(tz){const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{date:`${p.year}-${p.month}-${p.day}`,min:(Math.round((p.hour%24*60+ +p.minute)/5)*5)%1440}}
function setSky(p){Object.assign(S,p);update();syncUI();draw();announce();
if(mode=='teacher'){if(!TQ||TQ.done)panel();else updBanner()}else if(mode=='practice'){if(!Q||Q.done)panel()}else panel()}

const DU=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(Date.UTC(y,m-1,d))},ISO=d=>d.toISOString().slice(0,10),addD=(s,n)=>{const d=DU(s);d.setUTCDate(d.getUTCDate()+n);return ISO(d)};
const addM=(s,n)=>{const d=DU(s),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n);const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));return ISO(d)};
const fmtD=s=>DU(s).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric',year:'numeric'});
let calF=null;const calEl=$('#cal'),dtb=$('#dtb');
function renderCal(){const f=calF||S.date,fd=DU(f),y=fd.getUTCFullYear(),m=fd.getUTCMonth(),first=new Date(Date.UTC(y,m,1)),start=addD(ISO(first),-first.getUTCDay()),today=nowIn(LOC[S.loc].tz).date;
let h=`<div class="ch"><button class="cnav" data-cy="-1" aria-label="Previous year"><svg class="i"><use href="#i-ll"/></svg></button><button class="cnav" data-cm="-1" aria-label="Previous month"><svg class="i"><use href="#i-l"/></svg></button><div class="cmy" aria-live="polite">${fd.toLocaleDateString('en-US',{timeZone:'UTC',month:'long',year:'numeric'})}</div><button class="cnav" data-cm="1" aria-label="Next month"><svg class="i"><use href="#i-r"/></svg></button><button class="cnav" data-cy="1" aria-label="Next year"><svg class="i"><use href="#i-rr"/></svg></button></div>`;
h+='<table class="cg" role="grid"><thead><tr>'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<th scope="col" abbr="${d}">${d.slice(0,2).toUpperCase()}</th>`).join('')+'</tr></thead><tbody>';
for(let r=0;r<6;r++){h+='<tr>';for(let c=0;c<7;c++){const ds=addD(start,r*7+c),dd=DU(ds),cls=[dd.getUTCMonth()!=m?'out':'',ds==today?'today':'',ds==S.date?'sel':''].filter(Boolean).join(' ');
h+=`<td role="gridcell"><button data-day="${ds}" class="${cls}" tabindex="${ds==f?0:-1}" aria-selected="${ds==S.date}" aria-label="${dd.toLocaleDateString('en-US',{timeZone:'UTC',weekday:'long',month:'long',day:'numeric',year:'numeric'})}${ds==today?', today':''}">${dd.getUTCDate()}</button></td>`}h+='</tr>'}
h+=`</tbody></table><div class="cf"><span>Arrow keys move, Enter picks</span><button data-today>Today</button></div>`;calEl.innerHTML=h}
function calOpen(on){calEl.hidden=!on;dtb.setAttribute('aria-expanded',on);if(on){calF=S.date;renderCal();calEl.querySelector('button[tabindex="0"]').focus({preventScroll:true})}else{calF=null;dtb.focus({preventScroll:true})}}
function calGo(ds,keep){calF=ds;renderCal();if(keep!==false){const b=calEl.querySelector(`[data-day="${ds}"]`);b&&b.focus({preventScroll:true})}}
dtb.addEventListener('click',()=>calOpen(calEl.hidden));
calEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(d.day){setSky({date:d.day});calOpen(false)}else if(d.cm)calGo(addM(calF||S.date,+d.cm),false);else if(d.cy)calGo(addM(calF||S.date,12*d.cy),false);else if('today' in d){setSky({date:nowIn(LOC[S.loc].tz).date});calOpen(false)}});
calEl.addEventListener('keydown',e=>{if(e.key=='Escape'){e.stopPropagation();e.preventDefault();calOpen(false);return}const b=e.target.closest('[data-day]');if(!b)return;const cur=b.dataset.day;let n=null;
switch(e.key){case'ArrowLeft':n=addD(cur,-1);break;case'ArrowRight':n=addD(cur,1);break;case'ArrowUp':n=addD(cur,-7);break;case'ArrowDown':n=addD(cur,7);break;
case'PageUp':n=addM(cur,e.shiftKey?-12:-1);break;case'PageDown':n=addM(cur,e.shiftKey?12:1);break;case'Home':n=addD(cur,-DU(cur).getUTCDay());break;case'End':n=addD(cur,6-DU(cur).getUTCDay());break}
if(n){e.preventDefault();calGo(n)}});

$('#tm').addEventListener('input',e=>setSky({min:+e.target.value}));
$('#see').addEventListener('change',e=>setSky({see:e.target.checked}));
$('#lt').addEventListener('change',e=>{labelsOn=e.target.checked;draw()});
const PK='sq-prefs';function savePrefs(){try{localStorage.setItem(PK,JSON.stringify({artOn,landOn,sndOn,night:root.classList.contains('night')}))}catch(_){}}
function applyPrefs(){let p={};try{p=JSON.parse(localStorage.getItem(PK)||'{}')||{}}catch(_){}if(p.artOn===false)artOn=false;if(p.landOn===false)landOn=false;if(p.sndOn)sndOn=true;if(p.night)root.classList.add('night');$('#artT').checked=artOn;$('#landT').checked=landOn;$('#sndT').checked=sndOn;$('#nightT').checked=root.classList.contains('night')}
$('#artT').addEventListener('change',e=>{artOn=e.target.checked;savePrefs();draw()});
$('#landT').addEventListener('change',e=>{landOn=e.target.checked;savePrefs();draw()});
$('#nightT').addEventListener('change',e=>{root.classList.toggle('night',e.target.checked);savePrefs()});
$('#sndT').addEventListener('change',e=>{sndOn=e.target.checked;savePrefs();if(sndOn)snd(true)});
let actx=null;function snd(ok){if(!sndOn)return;try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();const t=actx.currentTime;
const tone=(fq,st,du,ty,vol,f2)=>{const o=actx.createOscillator(),g=actx.createGain();o.type=ty;o.frequency.setValueAtTime(fq,t+st);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+st+du);g.gain.setValueAtTime(0,t+st);g.gain.linearRampToValueAtTime(vol,t+st+.012);g.gain.exponentialRampToValueAtTime(.0001,t+st+du);o.connect(g).connect(actx.destination);o.start(t+st);o.stop(t+st+du+.02)};
if(ok){tone(659,0,.22,'sine',.07);tone(988,.09,.32,'sine',.06)}else tone(220,0,.26,'triangle',.07,150)}catch(_){}}
function burst(o){if(RM)return;let x=VW/2,y=VH*.35;if(o&&o.show&&o.cx>0&&o.cx<VW&&o.cy>0&&o.cy<VH){x=o.cx;y=o.cy}const b=document.createElement('div');b.className='burst';b.style.transform=`translate(${x}px,${y}px)`;
let h='';for(let i=0;i<12;i++){const a=i/12*6.283+Math.random()*.4,d=38+Math.random()*34;h+=`<i style="--x:${(Math.cos(a)*d).toFixed(0)}px;--y:${(Math.sin(a)*d).toFixed(0)}px;animation-delay:${(Math.random()*.06).toFixed(2)}s"></i>`}b.innerHTML=h;stage.appendChild(b);setTimeout(()=>b.remove(),900)}
$('#tp').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.loc!=null)setSky({loc:+b.dataset.loc});else if(b.dataset.pre)setSky(b.dataset.pre=='now'?nowIn(LOC[S.loc].tz):{...PRE[b.dataset.pre]})});
function setView(v){S.view=v;stage.classList.toggle('m-dome',v=='dome');stage.classList.toggle('m-map',v=='map');cg.style.display=v=='dome'?'block':'none';
document.querySelectorAll('[data-view]').forEach(b=>{const on=b.dataset.view==v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});syncUI();draw();announce()}
const root=document.documentElement;
function setFS(on){root.classList.toggle('fs',on);const b=$('#fsb');b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Exit full screen':'Full screen');$('#fsu').setAttribute('href',on?'#i-exit':'#i-full');
const rq=root.requestFullscreen||root.webkitRequestFullscreen,ex=document.exitFullscreen||document.webkitExitFullscreen,inFS=document.fullscreenElement||document.webkitFullscreenElement;
try{if(on&&rq){const p=rq.call(root);if(p&&p.catch)p.catch(()=>{})}else if(!on&&inFS&&ex)ex.call(document)}catch(_){}
window.scrollTo(0,0);layoutDirty=true;setTimeout(()=>{layoutDirty=true;onResize()},60);setTimeout(()=>{layoutDirty=true;onResize()},400);say(on?'Full screen on':'Full screen off')}
$('#fsx').addEventListener('click',()=>setFS(false));$('#fssb').addEventListener('click',()=>{$('#sbb').click();setTimeout(()=>{layoutDirty=true;onResize()},80)});$('#fstp').addEventListener('click',()=>tpOpen(!tp.classList.contains('open')));
['fullscreenchange','webkitfullscreenchange'].forEach(n=>document.addEventListener(n,()=>{if(!(document.fullscreenElement||document.webkitFullscreenElement)&&root.classList.contains('fs'))setFS(false)}));
const tp=$('#tp'),tpb=$('#tpb');
let tpT=0;function tpOpen(on){const was=tp.classList.contains('open');if(!on){const c=$('#cal');if(c&&!c.hidden){c.hidden=true;$('#dtb').setAttribute('aria-expanded',false)}}clearTimeout(tpT);tp.classList.remove('closing');if(!on&&was){tp.classList.add('closing');tpT=setTimeout(()=>tp.classList.remove('closing'),210)}tp.classList.toggle('open',on);$('#scrim').classList.toggle('show',on);tpb.setAttribute('aria-expanded',on);if(on){const b=tp.querySelector('#locs button.on')||tp.querySelector('button');b&&b.focus({preventScroll:true})}else if(was)tpb.focus({preventScroll:true})}
$('#tpx').addEventListener('click',()=>tpOpen(false));
document.addEventListener('keydown',e=>{if(e.key!='Escape')return;if(tp.classList.contains('open'))tpOpen(false);else if(root.classList.contains('fs'))setFS(false)});
document.addEventListener('pointerdown',e=>{if(tp.classList.contains('open')&&!e.target.closest('#tp,#tpb,#fstp'))tpOpen(false)});
tpb.addEventListener('click',()=>tpOpen(!tp.classList.contains('open')));
$('#appbar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
if(b.id=='fsb')setFS(!root.classList.contains('fs'));
else if(b.id=='sbb'){const h=root.classList.toggle('nosb');b.setAttribute('aria-pressed',!h);b.setAttribute('aria-label',h?'Show panel':'Hide panel');setTimeout(onResize,60)}
else if(b.dataset.view)setView(b.dataset.view);
else if(b.dataset.qs){resetModes();setSky({q:+b.dataset.qs,...PRE[b.dataset.qs=='1'?'oct':'win']})}});
function onResize(){const ab=$('#appbar').offsetHeight;root.style.setProperty('--ab',ab+'px');const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;VW=w;VH=h;['sky3','ov3'].forEach(i=>$('#'+i).setAttribute('viewBox',`0 0 ${w} ${h}`));
const budget=matchMedia('(pointer:coarse)').matches?48000:78000,sc=Math.min(.5,Math.sqrt(budget/(w*h)));cv.width=cg.width=Math.max(60,Math.round(w*sc));cv.height=cg.height=Math.max(60,Math.round(h*sc));imS=gx.createImageData(cv.width,cv.height);imG=gg.createImageData(cv.width,cv.height);
const dpr=Math.min(2,window.devicePixelRatio||1);cs.width=Math.round(w*dpr);cs.height=Math.round(h*dpr);layoutDirty=true;draw()}
let at;function announce(){clearTimeout(at);at=setTimeout(()=>{const v=vis.filter(o=>o.cx>0&&o.cx<VW&&o.cy>0&&o.cy<VH).map(o=>o.n);$('#sr').textContent=`${isD()?'Facing '+DN[Math.round(yaw/45)%8]+', tilted '+Math.round(pitch)+' degrees. ':''}${sunTxt()}. In view: ${v.length?v.join(', '):'nothing from the list'}.`},700)}
function say(t){const r=$('#say');r.textContent='';setTimeout(()=>{r.textContent=t},60)}
// ---- panel: explore, practice, teacher ----
function where(o){if(!o.up)return'It is below the horizon right now. Change the time, switch the place, or turn on see-through ground.';
const m=o.d.reduce((a,i)=>[a[0]+o.v[i][0],a[1]+o.v[i][1],a[2]+o.v[i][2]],[0,0,0]),n=Math.hypot(...m),alt=Math.asin(m[2]/n)/D2R,az=(Math.atan2(m[0],m[1])/D2R+360)%360;
return'Look '+(alt>72?'nearly overhead':(alt>50?'high up':alt>30?'about halfway up':alt>12?'low':'right on the horizon')+' in the '+dirs[Math.round(az/45)%8])+'.'}
const sayText=o=>`${o.n}. ${where(o)} ${o.h}`;
const pool=()=>O.filter(o=>!o.nq&&inSet(o));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const gp=x=>x.k=='constellation'||x.k=='asterism'||x.k=='cluster';
const KIND={asterism:'Asterism',constellation:'Constellation',galaxy:'Galaxy or nebula',cluster:'Star cluster',star:'Star'};
const CAP=s=>s[0].toUpperCase()+s.slice(1);
const choiceBtns=(q,a,pickId,attr)=>`<div class="choices">${q.ch.map(id=>`<button ${attr}="${id}" ${a?'disabled':''} class="${a&&id==q.id?'good':a&&pickId==id?'bad':''}">${a&&id==q.id?'&#10003; ':a&&pickId==id?'&#10007; ':''}${byId[id].n}</button>`).join('')}</div>`;
let pnKey='';function panelAnim(){const k=[mode,sel,Q&&Q.i,Q&&!!Q.ans,Q&&Q.done,TQ&&TQ.i,TQ&&!!TQ.ans,TQ&&TQ.done,!!Q,!!TQ].join('|');if(k!==pnKey){pnKey=k;const p=$('#panel');p.classList.remove('in');void p.offsetWidth;p.classList.add('in')}}
function panel(){panelAnim();const p=$('#panel'),ae=document.activeElement,keep=ae&&p.contains(ae)&&ae.id?ae.id:null;
if(mode=='explore')pExplore(p);else if(mode=='practice')pPractice(p);else pTeacher(p);
if(keep){const e=document.getElementById(keep);e&&e.focus({preventScroll:true})}}
function pExplore(p){const o=sel&&byId[sel];
p.innerHTML=(o?`<h2>${o.n}</h2><div class="kind">${KIND[o.k]}</div><p class="where">${where(o)}</p><p>${o.h}</p>${lastTap&&lastTap.ids.split(',').length>1&&lastTap.ids.split(',').includes(o.id)?`<p class="kind">This spot is shared with ${lastTap.ids.split(',').filter(i=>i!=o.id).map(i=>byId[i].n).join(', ')}. Tap again to switch.</p>`:''}`:`<h2>Explore the sky</h2><p>Tap any star or constellation, or pick one below. The sky turns to face it.</p>`)+
`<div class="chips">${O.filter(inSet).map(x=>`<button data-pick="${x.id}" aria-pressed="${x.id==sel}" class="tg ${x.id==sel?'on':''}">${x.n}</button>`).join('')}</div>`}
// practice (tap it / name it)
function pPractice(p){
if(!Q){const P=pool();p.innerHTML=`<h2>Practice</h2><p>Questions alternate between tapping a named object and naming a highlighted one. Taps count if you touch the object you were asked about, even where shapes overlap.</p><div class="row"><button class="pri" data-start="all">All ${P.length} objects</button><button data-start="10">Quick 10</button>${S.q==2?`<button data-start="new">Only winter &amp; southern (${P.filter(o=>o.n2).length})</button>`:''}<button data-start="missed" ${lastMissed.length?'':'disabled'}>Retry missed</button></div>`;return}
if(Q.done){const m=Q.missed;p.innerHTML=`<h2 class="mono">${Q.score} / ${Q.q.length}</h2><p>Your score. ${m.length?'Review these:':'Perfect round.'}</p><ul class="rv">${m.map(id=>`<li><b>${byId[id].n}</b><br><span class="m">${byId[id].h}</span></li>`).join('')}</ul><div class="row"><button data-start="missed" ${m.length?'':'disabled'}>Retry missed</button><button class="pri" data-start="all">New full quiz</button></div>`;return}
const q=Q.q[Q.i],o=byId[q.id];
let h=`<div class="mono">Question ${Q.i+1} of ${Q.q.length} &middot; ${Q.score} correct${(Q.streak||0)>=2?`<span class="streak">Streak ${Q.streak}</span>`:''}</div><div class="bar"><i style="width:${Q.i/Q.q.length*100}%"></i></div>`;
if(Q.note)h+=`<div class="note">${Q.note}</div>`;
const chs=choiceBtns(q,Q.ans,Q.pick,'data-ans');
if(q.type=='find')h+=`<p class="q">Find <b>${o.n}</b> and tap it.</p>${Q.miss&&!Q.ans?'<div class="note">Nothing there. Tap closer to a star or line.</div>':''}<details class="alt"${Q.ans?' open':''}><summary role="button">Choose from a list instead</summary>${chs}</details>`;
else h+=`<p class="q">What is the highlighted object?</p>${chs}`;
if(Q.ans)h+=`<div class="fb ${Q.ok?'good':'bad'}" role="status">${Q.ok?'&#10003; Correct.':'&#10007; '+(Q.tapName&&Q.tapName!=o.n?'You tapped '+Q.tapName+'. ':'')+'It is '+o.n+'.'}</div><p>${o.h}</p><div class="row"><button data-next class="pri">${Q.i+1<Q.q.length?'Next question':'See results'}</button></div>`;
p.innerHTML=h}
function startQuiz(kind){if(kind=='quick')kind='10';let P=kind=='missed'?lastMissed.map(id=>byId[id]).filter(Boolean):pool();if(!P.length)return null;if(kind=='new')P=P.filter(o=>o.n2);
let ids=shuffle(P.map(o=>o.id));if(kind=='10')ids=ids.slice(0,10);
stopTimer();TQ=null;bnEl.hidden=true;if(mode!='practice'){mode='practice';syncTabs()}
Q={ids,q:ids.map((id,i)=>({id,type:i%2?'id':'find'})),i:0,score:0,missed:[],ans:null,ok:false,done:false};ask();return Q}
function ask(){Q.ans=null;Q.miss=0;Q.tapName=null;Q.note='';const q=Q.q[Q.i],o=byId[q.id];
q.ch=shuffle([q.id,...shuffle(pool().filter(x=>x.id!=q.id&&gp(x)==gp(o))).slice(0,3).map(x=>x.id)]);
if(!o.up){if(!isD())setView('dome');S.see=true;syncUI();Q.note='This one is below the horizon at this time and place, so see-through ground is on. Try the Sydney button or another time to see it above the horizon.'}
if(q.type=='id'){mark(q.id,'hl');ringTo(o);focus(o)}else{mark(null);ringTo(null)}
draw();panel();const qe=document.querySelector('#panel .q');if(qe){qe.tabIndex=-1;qe.focus({preventScroll:true})}}
function answer(ids,tapName){if(!Q||Q.done)return;const q=Q.q[Q.i];if(Q.ans)return;const o=byId[q.id];
Q.ok=o.acc.some(a=>ids.includes(a));Q.ans=1;Q.pick=ids[0];Q.tapName=tapName;if(Q.ok){Q.score++;Q.streak=(Q.streak||0)+1;burst(o)}else{Q.missed.push(q.id);Q.streak=0}snd(Q.ok);dispatchEvent(new CustomEvent('starquiz:answer',{detail:{mode:'practice',id:q.id,ok:Q.ok}}));
mark(q.id,'hl');ringTo(o);if(q.type=='find'||!o.show)focus(o);draw();panel();say((Q.ok?'Correct. ':'Not quite. ')+o.n+'. '+o.h);const nb=document.querySelector('#panel [data-next]');nb&&nb.focus({preventScroll:true})}
function practiceNext(){if(!Q)return;if(Q.i+1<Q.q.length){Q.i++;ask()}else{Q.done=true;lastMissed=[...Q.missed];dispatchEvent(new CustomEvent('starquiz:result',{detail:{mode:'practice',score:Q.score,n:Q.q.length}}));mark(null);ringTo(null);draw();panel()}}
// ---- teacher mode ----
const TO={n:10,spin:true,timer:0};let tint=0;
const ALIAS={m42:['orion nebula','m42'],magellanic:['magellanic clouds','magellanic cloud'],m31:['m31'],umajor:['great bear','dipper'],uminor:['little bear','little dipper'],polaris:['north star','pole star']};
const norm=s=>s.toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w&&w!='the').join(' ');
function names(o){const s=new Set(),add=t=>{const n=norm(t);if(n)s.add(n)};add(o.n);o.n.split(/\/|\(|\)|\band\b/i).forEach(add);(ALIAS[o.id]||[]).forEach(add);return[...s]}
function lev(a,b){const m=a.length,n=b.length,d=Array.from({length:m+1},(_,i)=>[i,...Array(n).fill(0)]);for(let j=1;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]==b[j-1]?0:1));return d[m][n]}
function matchText(t,o){const n=norm(String(t||''));if(!n)return false;return names(o).some(x=>n==x||lev(n,x)<=(x.length>=9?2:x.length>=5?1:0))}
const D4=['North','East','South','West'];
function aimWords(o){const a=aimOf(o),w=a.alt>72?null:a.alt>50?'high up':a.alt>30?'about halfway up':a.alt>12?'low':'right on the horizon';return{a,dir:CAP(dirs[Math.round(a.az/45)%8]),w}}
function updBanner(){if(mode!='teacher'||!TQ||TQ.done){bnEl.hidden=true;redraw();return}
const o=byId[TQ.q[TQ.i].id],{a,dir,w}=aimWords(o),ab=DN[Math.round(a.az/45)%8],sw=a.alt>72?'overhead':a.alt>50?'high':a.alt>30?'mid':a.alt>12?'low':'horizon';
bnEl.innerHTML=`<svg class="i" aria-hidden="true"><use href="${a.alt>50?'#i-up':'#i-compass'}"/></svg><span class="l">${w?`Teacher is pointing <b>${dir}</b>, ${w}`:`Teacher is pointing <b>nearly overhead</b>, toward the ${dir}`}</span><span class="s">Pointing <b>${a.alt>72?'overhead':ab}</b>${a.alt>72?'':' &middot; '+sw}</span>`;
bnEl.hidden=false;const bk=TQ.i+'|'+TQ.q.length;if(bk!==bnKey){bnKey=bk;bnEl.classList.remove('pop');void bnEl.offsetWidth;bnEl.classList.add('pop')}redraw()}
let bnKey='';new MutationObserver(()=>{layoutDirty=true}).observe(bnEl,{attributes:true,childList:true,subtree:true,characterData:true});new MutationObserver(()=>{layoutDirty=true}).observe(tchipEl,{childList:true,characterData:true,subtree:true});
function subset(info,n){if(n>=info.length)return info;const b=Array.from({length:8},()=>[]);shuffle(info).forEach(x=>b[x.d8].push(x));const out=[];
while(out.length<n){for(const a of shuffle(b.filter(a=>a.length))){if(out.length<n)out.push(a.pop())}}return out}
function orderQ(items){const feas=(cnt,m,last)=>Object.keys(cnt).every(h=>cnt[h]<=(h==last?Math.floor(m/2):Math.ceil(m/2)));
let rem=shuffle(items),out=[],prev=null;
while(rem.length){const cnt={};rem.forEach(x=>cnt[x.d8]=(cnt[x.d8]||0)+1);
let c=rem.filter(x=>!prev||x.d8!=prev.d8);if(!c.length)c=rem;
const ok=c.filter(x=>{const n2={...cnt};n2[x.d8]--;if(!n2[x.d8])delete n2[x.d8];return feas(n2,rem.length-1,x.d8)});
let c1=ok.length?ok:c;
if(!ok.length){const mx=Math.max(...c.map(x=>cnt[x.d8]));c1=c.filter(x=>cnt[x.d8]==mx)}
const c2=prev?c1.filter(x=>x.d4!=prev.d4):c1,pickc=(c2.length?c2:c1)[Math.floor(Math.random()*(c2.length?c2:c1).length)];
out.push(pickc);prev=pickc;rem=rem.filter(x=>x!==pickc)}
return out}
function startTeacher(opts={}){stopTimer();if(opts.n!=null)TO.n=/^all/i.test(String(opts.n))?'all':+opts.n;if(opts.spin!=null)TO.spin=!!opts.spin;if(opts.timer!=null)TO.timer=+opts.timer;
let P=opts.ids?opts.ids.map(id=>byId[id]):pool().filter(o=>o.up);if(!P.length)return null;
const info=P.map(o=>{const a=aimOf(o);return{o,az:a.az,alt:a.alt,d8:Math.round(a.az/45)%8,d4:Math.round(a.az/90)%4}});
const n=TO.n=='all'||opts.ids?info.length:Math.min(TO.n,info.length);
const seq=orderQ(subset(info,n));
Q=null;mode='teacher';syncTabs();sel=null;
TQ={q:seq.map(x=>{const o=x.o,same=pool().filter(y=>y.id!=o.id&&y.k==o.k),grp=pool().filter(y=>y.id!=o.id&&gp(y)==gp(o)&&y.k!=o.k),rest=pool().filter(y=>y.id!=o.id&&gp(y)!=gp(o));
const ds=[...shuffle(same),...shuffle(grp),...shuffle(rest)].slice(0,3).map(y=>y.id);
return{id:o.id,az:x.az,alt:x.alt,d8:x.d8,d4:x.d4,dir:CAP(dirs[x.d8]),ch:shuffle([o.id,...ds])}}),i:0,score:0,missed:[],res:[],ans:null,ok:false,done:false,opts:{...TO}};
tAsk(true);return TQ}
function tAsk(first){const q=TQ.q[TQ.i],o=byId[q.id];TQ.ans=null;TQ.ok=false;TQ.pick=null;TQ.given=null;
mark(q.id,'hl');ringTo(o);
const{a}=aimWords(o);
if(isD())goTo(a.az,cl(a.alt+8,12,80),!TQ.opts.spin);else goTo(a.az,0,!TQ.opts.spin);
updBanner();panel();startTimer();
const w=aimWords(o);say(`Question ${TQ.i+1}. Teacher is pointing ${w.dir}${w.w?', '+w.w:', nearly overhead'}. What is it?`);
const qe=document.querySelector('#panel .q');if(qe){qe.tabIndex=-1;qe.focus({preventScroll:true})}}
function stopTimer(){clearInterval(tint);tint=0}
function startTimer(){stopTimer();if(!TQ||!TQ.opts.timer)return;const L=TQ.opts.timer,t0=performance.now();TQ.left=L;
tint=setInterval(()=>{const left=Math.max(0,L-(performance.now()-t0)/1000);TQ.left=left;const fg=document.querySelector('#tring .fg'),nm=document.querySelector('#tnum');
if(fg)fg.setAttribute('stroke-dashoffset',(106.8*(1-left/L)).toFixed(1));if(nm)nm.textContent=Math.ceil(left);if(left<=0)tAnswer(null,'timeout')},100)}
function tAnswer(v,kind){if(!TQ||TQ.done||TQ.ans)return false;const q=TQ.q[TQ.i],o=byId[q.id];let ok,given;
if(kind=='timeout'||kind=='skip'){ok=false;given=kind=='skip'?'(skipped)':'(time ran out)'}
else if(kind=='id'||(kind!='text'&&byId[v])){ok=v==q.id;given=byId[v].n;TQ.pick=v}
else{ok=matchText(v,o);given=String(v||'').trim()||'(blank)'}
stopTimer();TQ.ans=1;TQ.ok=ok;TQ.kind=kind||'';TQ.given=given;if(ok){TQ.score++;TQ.streak=(TQ.streak||0)+1;burst(o)}else{TQ.missed.push(q.id);TQ.streak=0}snd(ok);TQ.res.push({id:q.id,ok,d4:q.d4,d8:q.d8,given,kind:kind||''});dispatchEvent(new CustomEvent('starquiz:answer',{detail:{mode:'teacher',id:q.id,ok}}));
mark(q.id,'hl');ringTo(o);draw();panel();say((ok?'Correct. ':'Not quite. ')+o.n+'. '+where(o)+' '+o.h);
const nb=document.querySelector('#panel [data-tnext]');nb&&nb.focus({preventScroll:true});return ok}
function tNext(){if(!TQ||TQ.done)return;if(!TQ.ans)tAnswer(null,'skip');
if(TQ.i+1<TQ.q.length){TQ.i++;tAsk()}else{TQ.done=true;dispatchEvent(new CustomEvent('starquiz:result',{detail:{mode:'teacher',score:TQ.score,n:TQ.q.length}}));stopTimer();mark(null);ringTo(null);updBanner();draw();panel()}}
function pTeacher(p){
if(!TQ){const P=pool(),up=P.filter(o=>o.up),bp=S.q==1?'oct':'win',bn=S.q==1?'Early Oct dusk':'Winter evening',nn=TO.n=='all'?up.length:Math.min(TO.n,up.length);
const seg=(opt,vals)=>`<div class="seg" role="group">${vals.map(([v,l])=>`<button data-topt="${opt}" data-val="${v}" aria-pressed="${TO[opt]==v}" class="${TO[opt]==v?'on':''}">${l}</button>`).join('')}</div>`;
p.innerHTML=`<h2>Teacher mode</h2><p>Like the real quiz. The teacher points at an object, the sky turns to it, and you name it. Questions jump around between directions.</p>
<div class="note" role="status"><b class="mono">${up.length}</b> of <b class="mono">${P.length}</b> objects are up right now.</div>
${up.length<P.length?`<p class="kind">Objects below the horizon will not be asked. Tip: the ${bn} preset shows this quiz set best.</p><button data-tbest="${bp}">Jump to ${bn}</button>`:''}
<div class="opt"><span>Round length</span>${seg('n',[[10,'10'],[20,'20'],['all','All up now']])}</div>
<div class="opt"><span>Timer</span>${seg('timer',[[0,'Off'],[15,'15 s'],[30,'30 s']])}</div>
<div class="opt"><label class="tgl"><input type="checkbox" id="tspin" ${TO.spin?'checked':''}><span class="tx">Spin between questions</span><span class="swt" aria-hidden="true"></span></label></div>
<div class="row"><button class="pri" data-tstart ${up.length?'':'disabled'}>Start round${up.length?` (${nn} questions)`:''}</button></div>`;return}
if(TQ.done){const R=TQ.res,m=TQ.missed,n=TQ.q.length;
const bd=D4.map((nm,i)=>{const r=R.filter(x=>x.d4==i),h=r.filter(x=>x.ok).length,ms=r.length-h;return`<span>${nm}</span><div class="bb"${r.length?'':' style="opacity:.25"'}><i style="width:${r.length?h/r.length*100:0}%"></i></div><span class="mono">${r.length?`&#10003; ${h} &nbsp;&#10007; ${ms}`:'&ndash;'}</span>`}).join('');
p.innerHTML=`<h2 class="mono">${TQ.score} / ${n}</h2><p>Your score. ${m.length?`You missed ${m.length}. Check the review below.`:'Perfect round.'}</p><h3>By direction</h3><div class="bd">${bd}</div><h3>Review</h3><ul class="rv">${R.map((r,i)=>{const o=byId[r.id];return`<li>${r.ok?'&#10003;':'&#10007;'} <b>${o.n}</b> <span class="m">&middot; ${TQ.q[i].dir}</span>${r.ok?'':`<br><span class="m">You said: ${r.given.replace(/</g,'&lt;')}. ${o.h}</span>`}</li>`}).join('')}</ul>
<div class="row"><button class="pri" data-tagain>Again</button><button data-tretry ${m.length?'':'disabled'}>Retry missed</button></div>`;return}
const q=TQ.q[TQ.i],o=byId[q.id],L=TQ.opts.timer;
let h=`<div class="qhead"><div class="mono">Question ${TQ.i+1} of ${TQ.q.length} &middot; ${TQ.score} correct${(TQ.streak||0)>=2?`<span class="streak">Streak ${TQ.streak}</span>`:''}</div>${L?`<svg id="tring" viewBox="0 0 40 40" role="img" aria-label="Timer"><circle class="bg" cx="20" cy="20" r="17"/><circle class="fg" cx="20" cy="20" r="17" transform="rotate(-90 20 20)" stroke-dasharray="106.8" stroke-dashoffset="${(106.8*(1-(TQ.ans?TQ.left:TQ.left==null?L:TQ.left)/L)).toFixed(1)}"/><text id="tnum" x="20" y="24" text-anchor="middle">${Math.ceil(TQ.left==null?L:TQ.left)}</text></svg>`:''}</div><div class="bar"><i style="width:${TQ.i/TQ.q.length*100}%"></i></div>
<p class="q">What is the teacher pointing at?</p>${choiceBtns(q,TQ.ans,TQ.pick,'data-tans')}
<form class="typeit" id="tform" autocomplete="off"><label for="tin">Or type it</label><div class="row" style="margin:0"><input id="tin" name="tin" ${TQ.ans?'disabled':''} autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Name of the object" value="${TQ.ans&&TQ.kind=='text'?TQ.given.replace(/"/g,'&quot;').replace(/</g,'&lt;'):''}"><button type="submit" ${TQ.ans?'disabled':''}>Check</button></div></form>`;
if(TQ.ans)h+=`<div class="fb ${TQ.ok?'good':'bad'}" role="status">${TQ.ok?'&#10003; Correct, it is '+o.n+'.':'&#10007; '+(TQ.kind=='timeout'?'Time ran out. ':TQ.kind=='skip'?'Skipped. ':'Not quite. ')+'It is '+o.n+'.'}</div><p>${o.h}</p><p class="where">${where(o)}</p><div class="row"><button data-tnext class="pri">${TQ.i+1<TQ.q.length?'Next':'See results'}</button></div>`;
p.innerHTML=h}
// ---- modes ----
function syncTabs(){document.querySelectorAll('.tabs [data-m]').forEach(b=>{const on=b.dataset.m==mode;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1})}
function resetModes(){Q=null;TQ=null;stopTimer();sel=null;bnEl.hidden=true;mark(null);ringTo(null)}
function setMode(m){if(m==mode)return;mode=m;resetModes();syncTabs();draw();panel()}
$('.tabs').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b)setMode(b.dataset.m)});
$('.tabs').addEventListener('keydown',e=>{const t=['explore','practice','teacher'],i=t.indexOf(mode);let n=-1;if(e.key=='ArrowRight')n=(i+1)%3;else if(e.key=='ArrowLeft')n=(i+2)%3;if(n<0)return;e.preventDefault();setMode(t[n]);document.querySelector(`.tabs [data-m="${t[n]}"]`).focus()});
$('#panel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(d.pick){lastTap=null;sel=d.pick;const o=byId[sel];mark(sel,'sel');ringTo(o);focus(o);panel();say(sayText(o));const nb=document.querySelector(`#panel [data-pick="${sel}"]`);nb&&nb.focus({preventScroll:true})}
else if(d.start)startQuiz(d.start);
else if(d.ans)answer([d.ans],byId[d.ans].n);
else if('next' in d)practiceNext();
else if(d.topt){TO[d.topt]=d.val=='all'?'all':+d.val;panel();const nb=document.querySelector(`#panel [data-topt="${d.topt}"][data-val="${d.val}"]`);nb&&nb.focus({preventScroll:true})}
else if('tstart' in d)startTeacher();
else if(d.tbest){setSky({...PRE[d.tbest]})}
else if(d.tans)tAnswer(d.tans,'id');
else if('tnext' in d)tNext();
else if('tagain' in d)startTeacher();
else if('tretry' in d)startTeacher({ids:TQ.missed})});
$('#panel').addEventListener('change',e=>{if(e.target.id=='tspin')TO.spin=e.target.checked});
$('#panel').addEventListener('submit',e=>{e.preventDefault();if(e.target.id=='tform'&&TQ&&!TQ.ans)tAnswer($('#tin').value,'text')});
// ---- init ----
if(window.ResizeObserver)new ResizeObserver(onResize).observe(stage);window.addEventListener('resize',onResize);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{mcache.clear();redraw()});
applyPrefs();update();syncUI();setView('dome');syncTabs();onResize();panel();
