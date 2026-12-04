/* VORTARC — oyun motoru ve arayüz
 * Bağımlılıklar: config.js, i18n.js, platform.js (bu dosyadan önce yüklenir)
 */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const cv=$('#cv'),ctx=cv.getContext('2d');
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
const dstr=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const today=()=>dstr(new Date()),yday=()=>{const d=new Date();d.setDate(d.getDate()-1);return dstr(d)};
const ico=(id,c='i')=>`<svg class="${c}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CFG=window.CONFIG,PF=window.Platform;

/* ---------- İÇERİK ---------- */
const ARROWS=[
 {id:'klasik',cost:0,cur:'free',shaft:'#c98a4b',head:'#dfe3ea',fl:'#ffffff',trail:''},
 {id:'ates',cost:300,cur:'c',shaft:'#4a1d12',head:'#ff9a3d',fl:'#ff4a2a',trail:'fire',coin:1.25},
 {id:'buz',cost:600,cur:'c',shaft:'#a6e1ff',head:'#effcff',fl:'#5ec8ff',trail:'ice',slow:.85},
 {id:'simsek',cost:900,cur:'c',shaft:'#252a52',head:'#fff36b',fl:'#ffe23d',trail:'bolt',spd:1.45},
 {id:'altin',cost:1500,cur:'c',shaft:'#e3a91f',head:'#fff3b0',fl:'#ffd24a',trail:'gold',coin:2},
 {id:'kozmik',cost:25,cur:'g',shaft:'#1b1440',head:'#b9f3ff',fl:'#ff7ae0',trail:'rainbow',perf:1.4},
 {id:'ejderha',cost:60,cur:'g',shaft:'#3a0d12',head:'#ffcf5a',fl:'#e0213b',trail:'dragon',spd:1.3,perf:1.3,coin:1.5,slow:.9},
 {id:'anka',cur:'iap',prod:'arrowPhoenix',demo:'₺44,99',shaft:'#e3a91f',head:'#fff3b0',fl:'#ff6a1a',trail:'phoenix',spd:1.2,coin:1.5},
 {id:'karadelik',cur:'iap',prod:'arrowVoid',demo:'₺44,99',shaft:'#0a0612',head:'#d7a8ff',fl:'#9b4dff',trail:'void',perf:1.5,slow:.9},
].map(a=>Object.assign({spd:1,perf:1,coin:1,slow:1},a));
const THEMES=[
 {id:'gunbatimi',cost:0,cur:'free',sky:['#14263c','#3e3a62','#d9605a','#ffb46b'],sun:'#ffd9a0',hills:['#6a3352','#3f2140','#1c1226'],p:'firefly',ring:'#ffcf8a'},
 {id:'okyanus',cost:800,cur:'c',sky:['#021b2b','#063f5c','#0b7a8f','#62d6c8'],sun:'#d2fff6',hills:['#0b5068','#06364a','#03202e'],p:'bubble',ring:'#8ff5e6'},
 {id:'sakura',cost:1200,cur:'c',sky:['#2b1830','#7a3b5e','#f08aa8','#ffd8cb'],sun:'#fff1e8',hills:['#93416a','#5e2747','#32152a'],p:'petal',ring:'#ffd1e0'},
 {id:'kozmos',cost:15,cur:'g',sky:['#02040c','#0a1530','#123a5a','#1f6c6b'],sun:'#d8fbff',hills:['#10243a','#0a1626','#050b14'],p:'star',ring:'#a9fff1'},
];
const PACKS=[{id:CFG.products.gems20,g:20,demo:'₺29,99'},{id:CFG.products.gems60,g:60,demo:'₺69,99',tag:0},{id:CFG.products.gems150,g:150,demo:'₺149,99',tag:1}];
/* Ünvanlar: en iyi skora göre. gem = ilk kez ulaşınca verilen ödül */
const RANKS=[{at:0,c:'#a7b3c2',gem:0},{at:60,c:'#c98a4b',gem:1},{at:150,c:'#cfd3da',gem:2},{at:300,c:'#ffd24a',gem:3},
 {at:500,c:'#5ff0df',gem:4},{at:800,c:'#ff7ae0',gem:5},{at:1300,c:'#ff4d5e',gem:7},{at:2000,c:'rainbow',gem:10}];
const rankOf=sc=>{let r=0;for(let i=0;i<RANKS.length;i++)if(sc>=RANKS[i].at)r=i;return r};
const rName=i=>t('ranks')[i];
const rCol=i=>RANKS[i].c==='rainbow'?'linear-gradient(90deg,#ff7ae0,#ffd24a,#5ff0df)':RANKS[i].c;
const PREM_ARROWS=ARROWS.filter(a=>a.cur==='iap');
const aName=a=>t('arrows')[a.id][0],aDesc=a=>t('arrows')[a.id][1],thName=x=>t('themes')[x.id];

/* ---------- KAYIT ---------- */
const SAVE_KEY='vortarc',SAVE_VER=2;
const DEF={v:SAVE_VER,coins:150,gems:3,best:0,arrows:['klasik'],themes:['gunbatimi'],arrow:'klasik',theme:'gunbatimi',noAds:false,daily:'',streak:0,adDay:'',adN:0,
 sfx:true,music:true,sfxV:.8,musV:.6,vib:true,slowmo:true,shake:true,lang:'',games:0,tut:true,lastInt:0,rank:0,ftue:true,analytics:true,notif:false,notifAsked:false,reviewN:0,reviewT:0,ach:[],st:{},starter:{t:0,done:false,n:0},archers:['sovalye'],archer:'sovalye',boards:['klasik'],board:'klasik',customImg:'',txs:[],mis:{day:'',list:[]}};
function load(){let o={};try{o=JSON.parse(localStorage.getItem(SAVE_KEY)||localStorage.getItem('hipnook')||'{}')||{}}catch(e){}
 if(o.muted!==undefined&&o.sfx===undefined){o.sfx=o.music=!o.muted;delete o.muted}
 if(o.sfxV===undefined&&o.sfx===false)o.sfxV=0;if(o.musV===undefined&&o.music===false)o.musV=0;
 const s=Object.assign({},DEF,o);s.v=SAVE_VER;
 for(const k of['coins','gems','best','streak','adN','games'])s[k]=Math.max(0,Math.floor(+s[k]||0));
 if(!Array.isArray(s.arrows)||!s.arrows.includes('klasik'))s.arrows=['klasik',...(Array.isArray(s.arrows)?s.arrows:[])];
 if(!Array.isArray(s.themes)||!s.themes.includes('gunbatimi'))s.themes=['gunbatimi',...(Array.isArray(s.themes)?s.themes:[])];
 for(const[a,d]of[['archers','sovalye'],['boards','klasik']])if(!Array.isArray(s[a])||!s[a].includes(d))s[a]=[d,...(Array.isArray(s[a])?s[a]:[])];
 if(!s.archers.includes(s.archer))s.archer='sovalye';if(!s.boards.includes(s.board))s.board='klasik';if(typeof s.customImg!=='string')s.customImg='';
 if(!s.arrows.includes(s.arrow))s.arrow='klasik';if(!s.themes.includes(s.theme))s.theme='gunbatimi';
 if(!Array.isArray(s.txs))s.txs=[];if(!Array.isArray(s.ach))s.ach=[];if(!s.st||typeof s.st!=='object')s.st={};if(!s.starter||typeof s.starter!=='object')s.starter={t:0,done:false,n:0};
 if(o.games>0&&o.ftue===undefined)s.ftue=false;if(!s.mis||!Array.isArray(s.mis.list))s.mis={day:'',list:[]};
 s.rank=Math.max(Math.floor(+s.rank||0),rankOf(s.best));
 return s}
let S=load();
const save=()=>{const j=JSON.stringify(S);try{localStorage.setItem(SAVE_KEY,j)}catch(e){}PF.native&&PF.persist(SAVE_KEY,j)};
const ev=(n,p)=>PF.track(n,p);
let RC=Object.assign({},CFG.remote);
I18N.set(S.lang||I18N.detect());
let trial=null;
const tri=k=>trial&&trial.k===k?trial.id:null;
const AR=()=>ARROWS.find(a=>a.id===(tri('ok')||S.arrow))||ARROWS[0];
const SK=()=>SKINS.ARCHERS.find(a=>a.id===(tri('archer')||S.archer))||SKINS.ARCHERS[0];
const BD=()=>SKINS.BOARDS.find(a=>a.id===(tri('board')||S.board))||SKINS.BOARDS[0];
const TH=()=>THEMES.find(x=>x.id===S.theme)||THEMES[0];
const vib=p=>{if(S.vib)PF.vibrate(p)};

/* ---------- GÜNLÜK GÖREVLER ---------- */
const MPOOL=[{k:'perf',ns:[3,5,8],r:[80,120,180]},{k:'level',ns:[3,4,6],r:[70,110,170]},{k:'score',ns:[100,220,380],r:[70,120,180]},
 {k:'combo',ns:[5,8,12],r:[70,120,170]},{k:'games',ns:[3,5],r:[60,100]},{k:'hits',ns:[25,50,90],r:[60,100,150]}];
const MAXTYPES=['level','score','combo'];
function seedRand(str){let h=2166136261;for(const c of str){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return((h>>>0)%10000)/10000}}
function missions(){if(S.mis.day!==today()){const r=seedRand(today()),pool=[...MPOOL];const list=[];
  for(let i=0;i<3;i++){const m=pool.splice(r()*pool.length|0,1)[0],j=Math.min(m.ns.length-1,i+(r()<.35?1:0));list.push({k:m.k,n:m.ns[j],rw:m.r[j],gem:i===2?1:0,p:0,c:0})}
  S.mis={day:today(),list};save()}return S.mis.list}
function mis(k,v,isMax){let done=false;for(const m of missions()){if(m.k!==k||m.p>=m.n)continue;const before=m.p;m.p=isMax?Math.max(m.p,v):m.p+v;m.p=Math.min(m.p,m.n);if(before<m.n&&m.p>=m.n)done=true}
 if(done){toast(ico('check')+esc(t('missionDone')));Snd.coin()}}
const misReady=()=>missions().some(m=>m.p>=m.n&&!m.c);

/* ---------- İSTATİSTİK + BAŞARIMLAR (Play Games'e eşlenebilir kimlikler) ---------- */
function stat(k,v){S.st[k]=(S.st[k]||0)+v}
function statMax(k,v){if(v>(S.st[k]||0))S.st[k]=v}
const ACH=[['ilk_isabet','hits',1,50,0],['isabet_100','hits',100,150,0],['isabet_1000','hits',1000,500,2],
 ['ilk_on_iki','perf',1,50,0],['on_iki_50','perf',50,200,1],['on_iki_250','perf',250,600,3],
 ['kombo_10','combo',10,150,0],['kombo_25','combo',25,400,2],
 ['seviye_10','level',10,150,0],['seviye_20','level',20,400,2],['seviye_30','level',30,800,4],
 ['ilk_boss','bosses',1,150,1],['boss_10','bosses',10,500,3],
 ['skor_500','score',500,200,1],['skor_1500','score',1500,600,3],
 ['oyun_10','games',10,100,0],['oyun_100','games',100,500,2],
 ['altin_5000','coinsEarned',5000,0,3],['koleksiyoncu','owned',6,300,2],['efsane','rank',7,0,5]].map(([id,k,n,c,g])=>({id,k,n,c,g}));
const ownedN=()=>S.archers.length+S.boards.length+S.arrows.length+S.themes.length-4;
const achVal=a=>a.k==='games'?S.games:a.k==='owned'?ownedN():a.k==='rank'?S.rank:(S.st[a.k]||0);
let achQ=0;
function achCheck(){for(const a of ACH){if(S.ach.includes(a.id)||achVal(a)<a.n)continue;S.ach.push(a.id);S.coins+=a.c;S.gems+=a.g;ev('achievement_unlock',{id:a.id});
  const msg=ico('trophy')+esc(t('achUnlocked',{name:t('achNames')[a.id]}))+(a.c?` · ${ico('coin')}+${a.c}`:'')+(a.g?` ${ico('gem')}+${a.g}`:'');
  setTimeout(()=>{toast(msg);Snd.buy()},achQ*1700);achQ++;setTimeout(()=>{achQ=Math.max(0,achQ-1)},achQ*1700)}save()}
function achUI(){const done=S.ach.length;$('#achSum').textContent=`${done} / ${ACH.length}`;
 $('#achList').innerHTML=ACH.map(a=>{const v=Math.min(a.n,achVal(a)),ok=S.ach.includes(a.id);
  return`<div class="mrow ${ok?'adone':''}"><span class="aico">${ico(ok?'trophy':'lock')}</span><div class="mtxt"><b>${esc(t('achNames')[a.id])}</b><small class="ad">${esc(t('achDesc')[a.k].replace('{n}',a.n))}</small><div class="bar wide"><i style="width:${v/a.n*100}%"></i></div><small>${v} / ${a.n}</small></div><span class="arw">${a.c?ico('coin')+a.c:''}${a.g?' '+ico('gem')+a.g:''}</span></div>`}).join('')}

/* ---------- SES MOTORU ----------
 * Önceden üretilmiş örnekler (tools/audio/build.py): uyarlanabilir 2 katmanlı müzik + ~36 efekt.
 * Zincir: efektler → sfx bus ┐
 *         müzik base/drive → filtre → duck → müzik bus ┴→ kompresör → hoparlör
 * Sık çalan sesler perde/ses varyasyonlu; isabet tonları müzikle aynı tonda (Re minör pentatonik).
 */
const AD=window.AUDIO_DATA||{loop:85.333333,sfx:{},music:[]};
const PENT=[0,3,5,7,10,12,15,17];
const Snd={c:null,buf:{},last:{},voices:0,fmt:null,mode_:'menu',t0:0,mus:null,loading:false,feverOn:false,
 init(){if(this.c){if(this.c.state==='suspended'&&!document.hidden)this.c.resume().catch(()=>{});return}
  try{const AC=window.AudioContext||window.webkitAudioContext;const c=this.c=new AC({latencyHint:'interactive'});
   const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=10;comp.ratio.value=3;comp.attack.value=.004;comp.release.value=.18;
   const lim=c.createDynamicsCompressor();lim.threshold.value=-2;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.1;
   this.out=c.createGain();this.out.connect(comp);comp.connect(lim);lim.connect(c.destination);
   this.sfxB=c.createGain();this.sfxB.connect(this.out);
   this.musB=c.createGain();this.musB.gain.value=0;this.musB.connect(this.out);
   this.duckG=c.createGain();this.duckG.connect(this.musB);
   this.lpf=c.createBiquadFilter();this.lpf.type='lowpass';this.lpf.frequency.value=18000;this.lpf.Q.value=.5;this.lpf.connect(this.duckG);
   this.vol();this.load()}catch(e){this.c=null}},
 pickFmt(){const a=document.createElement('audio');return a.canPlayType&&a.canPlayType('audio/ogg; codecs="opus"')?'ogg':'m4a'},
 async get(name){const c=this.c;if(!this.fmt)this.fmt=this.pickFmt();
  for(const f of this.fmt==='ogg'?['ogg','m4a']:['m4a']){
   try{const r=await fetch(`audio/${name}.${f}`);if(!r.ok)throw 0;const ab=await r.arrayBuffer();
    const b=await new Promise((ok,no)=>{const p=c.decodeAudioData(ab,ok,no);p&&p.catch&&p.catch(no)});
    if(f!==this.fmt)this.fmt=f;return b}catch(e){}}
  return null},
 async load(){if(this.loading||!this.c||location.protocol==='file:')return;this.loading=true;
  const names=Object.keys(AD.sfx||{});
  // önce sık kullanılanlar, sonra müzik tabanı, sonra geri kalan efektler ve davul katmanı
  const first=['ui_tap','twang0','hit0','tone_good','tone_perfect','miss','coin','buy'].filter(n=>names.includes(n));
  const grab=async n=>{const b=await this.get(n);if(b)this.buf[n]=b;return b};
  await Promise.all(first.map(grab));
  if(await grab('music_base'))this.startMusic();
  await Promise.all(names.filter(n=>!first.includes(n)).map(grab));
  if(await grab('music_drive'))this.startMusic()},
 vol(){if(!this.c)return;const n=this.c.currentTime,on=!this.duck,sv=S.sfx?S.sfxV:0,mv=S.music?S.musV:0;
  this.sfxB.gain.setTargetAtTime(on?sv*sv*1.5:0,n,.04);this.musB.gain.setTargetAtTime(on?mv*mv*1.4:0,n,.25)},
 play(name,o={}){const b=this.buf[name];if(!b||!this.c||this.c.state!=='running')return;
  const now=this.c.currentTime;if(this.last[name]&&now-this.last[name]<.035)return;if(this.voices>=24)return;
  this.last[name]=now;const s=this.c.createBufferSource();s.buffer=b;
  const v=o.var===undefined?.03:o.var;s.playbackRate.value=(o.rate||1)*(1+(Math.random()*2-1)*v);
  const g=this.c.createGain();g.gain.value=(o.vol||1)*(1+(Math.random()*2-1)*(o.var===0?0:.08));
  let node=g;if(o.pan&&this.c.createStereoPanner){const p=this.c.createStereoPanner();p.pan.value=o.pan;g.connect(p);node=p}
  s.connect(g);node.connect(this.sfxB);this.voices++;s.onended=()=>{this.voices--;try{node.disconnect()}catch(e){}};
  s.start(now+(o.dl||0))},
 alt(base,n){let k=Math.floor(Math.random()*n);if(k===this.last[base+'#'])k=(k+1)%n;this.last[base+'#']=k;return base+k},
 /* müzik */
 startMusic(){const c=this.c,loop=AD.loop;if(!c)return;if(!this.mus)this.mus={};const m=this.mus;
  for(const [k,name] of [['base','music_base'],['drive','music_drive']]){
   if(m[k]||!this.buf[name])continue;const s=c.createBufferSource(),g=c.createGain();s.buffer=this.buf[name];s.loop=true;s.loopStart=0;s.loopEnd=Math.min(loop,s.buffer.duration);
   g.gain.value=k==='drive'?0:1;s.connect(g);g.connect(this.lpf);
   if(!this.t0){this.t0=c.currentTime+.05;s.start(this.t0)}else{const off=(c.currentTime+.05-this.t0)%s.loopEnd;s.start(c.currentTime+.05,off)}
   m[k]={s,g}}
  this.mode(this.mode_,true)},
 mode(md,now){this.mode_=md;if(!this.c||!this.mus)return;const t=this.c.currentTime,m=this.mus;
  const drive=md==='game'?1:0,cut=md==='game'?(this.feverOn?18000:9000):md==='over'?2400:5200;
  m.drive&&m.drive.g.gain.setTargetAtTime(drive,t,now?.01:md==='game'?.6:1.2);
  m.base&&m.base.g.gain.setTargetAtTime(md==='over'?.8:1,t,.8);
  this.lpf.frequency.cancelScheduledValues(t);this.lpf.frequency.setTargetAtTime(cut,t,now?.01:.5)},
 duckMus(depth=.45,hold=1.2){if(!this.c)return;const g=this.duckG.gain,t=this.c.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(depth,t,.03);g.setTargetAtTime(1,t+hold,.5)},
 /* oyun olayları (eski API korunur) */
 tap(){this.play('ui_tap',{var:.06,vol:.9})},
 twang(){this.play(this.alt('twang',3),{var:.035})},
 release(k){if(k)this.play('r_'+k,{var:.03,vol:.9})},
 impact(k,perf){if(k)this.play('i_'+k,{var:.03,vol:perf?1:.75})},
 hit(perf,combo){this.play(this.alt('hit',3),{var:.05});const n=PENT[Math.min(Math.max(combo,1)-1,PENT.length-1)],r=2**(n/12);
  if(perf)this.play('tone_perfect',{rate:r,var:0,vol:.95});else this.play('tone_good',{rate:r,var:0,vol:.75})},
 miss(){this.play('miss',{var:.04})},
 coin(){this.play('coin',{rate:[1,1.189,1.335][Math.random()*3|0],var:.01})},
 buy(){this.play('buy',{var:0});this.duckMus(.6,.8)},
 lvl(){this.play('level',{var:0});this.duckMus(.6,1)},
 rank(){this.play('rank',{var:0});this.duckMus(.4,1.8)},
 bossWin(){this.play('boss_win',{var:0});this.duckMus(.4,1.8)},
 over(){this.play('over',{var:0});this.mode('over')},
 slow(perf){this.play('slowmo',{var:0,vol:perf?1:.8});if(this.c){const t=this.c.currentTime;this.lpf.frequency.cancelScheduledValues(t);this.lpf.frequency.setTargetAtTime(420,t,.08)}},
 boss(){this.play('boss',{var:0});this.duckMus(.35,2.2)},
 clang(){this.play('clang',{var:.06})},
 shatter(){this.play('shatter',{var:.02});this.duckMus(.4,1.4)},
 chord(){},
 fever(on){const was=this.feverOn;this.feverOn=!!on;if(on&&!was)this.play('fever',{var:0});this.mode(this.mode_==='game'?'game':this.mode_)}
};

/* ---------- DÜZEN ---------- */
let W,H,DPR;const L={};
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR|0;cv.height=H*DPR|0;cv.style.width=W+'px';cv.style.height=H+'px';
 const narrow=W<640;L.k=clamp(Math.min(W/400,H/800),.82,1.3);L.bx=W*(narrow?.22:.26);L.by=H*.54;L.tx=W*(narrow?.82:.72);L.top=H*.2;L.bot=H*.88;L.R=clamp(Math.min(W,H)*.105,34,66);L.sx=W*(narrow?.62:.6);L.sy=H*.45;initAmb();cam.x=cam.tx=W/2;cam.y=cam.ty=H/2}
addEventListener('resize',resize);

/* ---------- DURUM ---------- */
const G={state:'menu',score:0,hearts:3,level:1,hits:0,combo:0,perf:0,fever:0,feverT:0,run:0,revived:false,doubled:false,t:0,shake:0,stop:0,flash:0,wave:0,ai:1.5,tut:0,cine:null,dt:0};
const T={y:0,phase:0,R:50,stuck:[],pulse:0,alive:true,respawn:0,spawn:0};
const cam={x:0,y:0,z:1,tx:0,ty:0,tz:1};
let flying=[],parts=[],pops=[],waves=[],amb=[],shards=[],falling=[],bolts=[],reload=0,drawA=1,strW=0,wflash=0;

const patK=(p,lv)=>{switch((lv-1)%5){case 0:return Math.sin(p);case 1:return 2/Math.PI*Math.asin(Math.sin(p*1.05));case 2:return .72*Math.sin(p)+.28*Math.sin(2.6*p);case 3:return Math.sin(p+.75*Math.sin(p));default:return .58*Math.sin(1.2*p)+.42*Math.sin(2.9*p+1)}};
const lvNow=()=>G.state==='menu'?1:G.level;
const speedMul=lv=>lv<=16?Math.min(RC.speed_cap,1+(lv-1)*.13):Math.min(RC.speed_cap_late,RC.speed_cap+(lv-16)*.04);
const sizeMul=lv=>lv<=12?Math.max(.72,1-(lv-1)*.025):Math.max(.62,.725-(lv-12)*.006);
const omega=()=>RC.speed_base*speedMul(lvNow())*AR().slow*(G.state==='menu'?.85:1)*(G.state==='play'&&G.assist>0?.55:1)*(G.boss&&G.boss.type==='ghost'?1.1:1);
const perfNow=()=>AR().perf*(G.state==='play'&&G.assist>0?1.6:1);
const tY=p=>{const amp=(L.bot-L.top)/2-T.R,cy=(L.bot+L.top)/2;return cy+amp*patK(p,lvNow())};
const flightT=()=>.27/AR().spd;
const mult=()=>G.combo>=10?4:G.combo>=6?3:G.combo>=3?2:1;
const nockL=()=>24-44*drawA;
const ringOf=(d,pf)=>d<=.2*pf?0:d<=.4?1:d<=.6?2:d<=.8?3:d<=1?4:-1;

function applyRC(){const th=String(RC.rank_thresholds).split(',').map(Number);if(th.length===RANKS.length&&th.every(v=>isFinite(v)))th.forEach((v,i)=>{RANKS[i].at=v});
 CFG.admob.interstitialEveryGames=Math.max(1,RC.interstitial_every_games|0);CFG.admob.interstitialCooldown=Math.max(0,RC.interstitial_cooldown_sec)*1000;CFG.rewardedDailyLimit=Math.max(0,RC.rewarded_daily_limit|0)}

/* ---------- OYUN AKIŞI ---------- */
function start(){Object.assign(G,{state:'play',score:0,hearts:3,level:1,hits:0,combo:0,perf:0,fever:0,feverT:0,run:0,revived:false,doubled:false,flash:0,cine:null,paused:false,rankUp:null,tut:S.tut?6:0,boss:null,lh:0,assist:S.ftue?RC.ftue_assist_shots:0,perfTot:0});
 Object.assign(T,{stuck:[],phase:Math.random()*TAU,alive:true,respawn:0,spawn:.4});flying=[];pops=[];shards=[];falling=[];bolts=[];reload=0;drawA=1;cam.z=1;Snd.init();Snd.feverOn=false;Snd.mode('game');
 show(null);$('#hud').hidden=false;$('#pause').hidden=true;G.paused=false;hud();PF.gameplay(true);
 ev('game_start',{archer:SK().id,board:BD().id,arrow:AR().id,trial:trial?trial.id:'none',ftue:S.ftue?1:0})}
function shoot(){if(G.state!=='play'||reload>0||!T.alive||G.cine)return;fire(true);S.tut&&(S.tut=false,save())}
function fire(real){const A=AR(),len=74,nx=L.bx+nockL()*L.k,tip=nx+len,tf=flightT();
 const wind=real&&G.boss&&G.boss.type==='wind'?G.boss.wind:0,pf=real?perfNow():A.perf;if(real&&G.assist>0)G.assist--;
 const f={x:tip,y:L.by,v:(L.tx-tip)/tf,done:0,real,h:[],a:A,wind,pf};flying.push(f);reload=.3;drawA=0;strW=1;
 releaseFX(A,L.bx+40*L.k,L.by,real);
 if(!real)return;
 Snd.twang();Snd.release(A.trail);vib(8);
 const ring=T.alive&&!(G.boss&&G.boss.type==='shield')?ringOf(Math.abs(L.by+wind*tf-tY(T.phase+tf*omega()))/T.R,pf):-1;
 if(S.slowmo&&(ring===0||ring===1)){G.cine={f,perf:ring===0,ph:'fly',t:0};Snd.slow(ring===0)}}
function resolve(f){if(!T.alive)return;const A=f.a,d=Math.abs(f.y-T.y)/T.R,ring=ringOf(d,f.pf||A.perf),c=G.cine&&G.cine.f===f?G.cine:null;
 if(ring<0){if(c){c.ph='out';c.t=0}if(f.real)miss(f);return}
 f.dead=1;const perf=ring===0;if(c){c.ph='hit';c.t=0}
 T.pulse=1;const cols=['#ffd24a','#ff4d4d','#3a8dff','#cfd3da','#ffffff'];burst(L.tx,f.y,[cols[ring],'#fff',TH().ring],ring?16:34);
 waves.push({x:L.tx,y:T.y,r:T.R,a:ring?.5:.95,w:ring?3:7});impactFX(A,L.tx,f.y,perf,f.real);
 if(perf)shatter(f);else{T.stuck.push({dy:f.y-T.y,age:0,a:A});if(T.stuck.length>10)T.stuck.shift()}
 if(!f.real)return;
 G.combo++;G.perf=perf?G.perf+1:0;if(perf)G.perfTot++;mis('hits',1);if(perf)mis('perf',1);mis('combo',G.combo,1);
 stat('hits',1);if(perf)stat('perf',1);statMax('combo',G.combo);
 const base=[10,8,6,4,2][ring],m=mult(),fv=G.feverT>0?2:1,pts=base*m*fv;G.score+=pts;const nr=rankOf(G.score);if(nr>S.rank){rankUp(nr);ev('rank_up',{rank:nr})}
 const coins=Math.max(1,Math.round(base/4*A.coin*fv));G.run+=coins;S.coins+=coins;stat('coinsEarned',coins);
 if(G.feverT<=0){G.fever=Math.min(5,G.fever+(perf?1:ring===1?.5:.2));if(G.fever>=5){G.feverT=7;pop(W/2,H*.32,t('fever'),'#ff7ae0',44,1.8);pop(W/2,H*.32+40,t('double'),'#fff',22,1.8);Snd.fever(true);vib([30,40,30,40,60])}}
 const px=clamp(L.tx-10,90,W-90);
 pop(px,f.y-46,t('rings')[ring],cols[ring]==='#ffffff'?'#fff':cols[ring],perf?42:28,perf?1.8:1.1);
 pop(px,f.y-8,'+'+pts,'#fff',24,perf?1.8:1.1);
 if(m>1)pop(px,f.y+26,t('combo',{n:m}).toLocaleUpperCase(I18N.lang),'#5ff0df',20,perf?1.8:1.1);
 G.shake=perf?16:6;if(!c&&ring<2)G.stop=.06;
 Snd.hit(perf,G.combo);vib(perf?[25,30,60]:12);
 G.hits++;
 if(G.boss){const dmg=perf?2:1;G.boss.hp=Math.max(0,G.boss.hp-dmg);pop(clamp(L.tx+10,90,W-60),T.y-T.R-24,'-'+dmg,'#ff4d5e',26,.9);if(G.boss.hp<=0)bossWin();else if(G.boss.type==='wind')newWind()}
 else{G.lh++;if(G.lh>=5)levelUp()}
 achCheck();hud()}
function shatter(f){const A=f.a;T.alive=false;T.respawn=.8;wflash=1;
 for(const s of T.stuck)falling.push({x:L.tx-2,y:T.y+s.dy,vx:rnd(-60,160),vy:rnd(-280,-60),ang:0,vr:rnd(-9,9),a:s.a});T.stuck=[];
 falling.push({x:L.tx-2,y:f.y,vx:rnd(60,220),vy:rnd(-340,-180),ang:0,vr:rnd(-14,14),a:A});
 const n=11,o=rnd(0,TAU);for(let i=0;i<n;i++){const a0=o+i/n*TAU,a1=o+(i+1)/n*TAU+.02,am=(a0+a1)/2,sp=rnd(200,440);shards.push({a0,a1,am,x:L.tx,y:T.y,R:T.R,vx:Math.cos(am)*sp*.8+90,vy:Math.sin(am)*sp-170,r:0,vr:rnd(-9,9),life:1.8,pf:A.perf,bd:BD()})}
 for(let i=0;i<32;i++)parts.push({x:L.tx,y:T.y,vx:rnd(-300,420),vy:rnd(-440,120),g:900,life:rnd(.6,1.3),max:1.3,s:rnd(2,4.5),c:pick(['#6b3d22','#8a5530','#f4f1ea','#ffcc33','#e23a3a']),shard:1,r:rnd(0,TAU),vr:rnd(-14,14)});
 burst(L.tx,T.y,['#ffd24a','#fff',TH().ring],54);waves.push({x:L.tx,y:T.y,r:T.R,a:1,w:12},{x:L.tx,y:T.y,r:T.R*.5,a:.9,w:5,c:'#ffd24a'});
 Snd.shatter()}
function miss(f){if(G.boss&&G.boss.type==='wind')newWind();G.hearts--;G.combo=0;G.perf=0;G.flash=1;G.shake=13;Snd.miss();vib(70);
 pop(clamp(L.tx-20,90,W-90),f.y-30,t('miss'),'#ff4d5e',34);hud();
 if(G.hearts<=0){G.state='dying';setTimeout(over,750)}}
function levelUp(){G.level++;G.lh=0;mis('level',G.level,1);statMax('level',G.level);ev('level_up',{level:G.level});for(const s of T.stuck)for(let i=0;i<6;i++)parts.push({x:L.tx-30,y:T.y+s.dy,vx:rnd(-260,80),vy:rnd(-360,-80),g:900,life:1,max:1,s:rnd(3,6),c:pick([s.a.shaft,s.a.fl,s.a.head]),shard:1,r:rnd(0,TAU),vr:rnd(-12,12)});
 T.stuck=[];burst(L.tx,T.y,[TH().ring,'#ffd24a','#fff'],46);waves.push({x:L.tx,y:T.y,r:T.R,a:1,w:10});
 const bonus=5*G.level;S.coins+=bonus;G.run+=bonus;pop(W/2,H*.24,t('levelUp',{n:G.level}),'#ffd24a',46,1.8);pop(W/2,H*.24+38,t('bonus',{n:bonus}),'#fff',20,1.8);
 stat('coinsEarned',bonus);Snd.lvl();
 if(G.level%Math.max(2,RC.boss_every|0)===0)setTimeout(()=>{if(G.state==='play'&&!G.boss)startBoss()},700)}

/* ---------- BOSS SEVİYELERİ ---------- */
const BOSSES=['shield','ghost','wind'];
function startBoss(){const type=BOSSES[(Math.round(G.level/Math.max(2,RC.boss_every|0))-1)%3],max=3+Math.floor(G.level/15);
 G.boss={type,hp:max,max,wind:0};if(type==='wind')newWind();
 pop(W/2,H*.3,t('boss'),'#ff4d5e',60,2.2,1);pop(W/2,H*.3+48,t('bossNames')[type],'#fff',30,2.2,1);pop(W/2,H*.3+84,t('bossHints')[type],'#ffd24a',18,2.4,1);
 G.flash=.6;G.shake=10;Snd.boss();vib([40,60,40,60,120]);waves.push({x:L.tx,y:T.y,r:T.R,a:1,w:8,c:'#ff4d5e'});ev('boss_start',{type,level:G.level});hud()}
function newWind(){if(!G.boss)return;const m=Math.min(220,90+G.level*3);G.boss.wind=(Math.random()<.5?-1:1)*rnd(.35,1)*m}
function bossWin(){const b=G.boss,coins=20+G.level*3;G.boss=null;S.coins+=coins;S.gems+=2;G.run+=coins;stat('coinsEarned',coins);stat('bosses',1);
 pop(W/2,H*.62,t('bossWin'),'#ffd24a',40,2.2,1);pop(W/2,H*.62+40,'+'+coins+' '+t('coinsWord')+' · +2 '+t('gemsWord'),'#fff',20,2.2,1);
 toast(`${ico('coin')}+${coins} ${ico('gem')}+2`);wflash=.8;G.shake=14;burst(L.tx,T.y,['#ff4d5e','#ffd24a','#fff'],70);
 waves.push({x:L.tx,y:T.y,r:T.R,a:1,w:12,c:'#ff4d5e'},{x:L.tx,y:T.y,r:T.R*.5,a:1,w:6,c:'#ffd24a'});
 Snd.bossWin();vib([30,40,30,40,140]);ev('boss_win',{type:b.type,level:G.level});PF.happy();achCheck();levelUp()}
const shieldX=()=>L.tx-T.R*.62-14;
function shieldY(){return T.y+Math.sin(G.t*2.4)*T.R*.85}
function blocked(f){f.dead=1;const c=G.cine&&G.cine.f===f?G.cine:null;if(c){c.ph='out';c.t=0}
 falling.push({x:shieldX()-8,y:f.y,vx:-rnd(160,260),vy:-rnd(160,300),ang:Math.PI+rnd(-.4,.4),vr:rnd(-10,10),a:f.a});
 spray(shieldX(),f.y,26,['#ffffff','#ffd24a','#ff8a3d'],1.5,3,120,420,Math.PI,.9,.4,300);Snd.clang();
 pop(clamp(L.tx-40,90,W-90),f.y-30,t('blocked'),'#cfd3da',32);miss(f)}

/* ---------- OK ÖZELLİK EFEKTLERİ ---------- */
const FIRE=['#fff3a0','#ffd24a','#ff8a3d','#ff4a2a'],DRG=['#fff3a0','#ffd24a','#ff6a2a','#e0213b'];
function spray(x,y,cnt,cols,s0,s1,sp0,sp1,dir,spread,life,g,o={}){for(let i=0;i<cnt;i++){const a=dir+rnd(-spread,spread),sp=rnd(sp0,sp1),l=rnd(life*.5,life);parts.push(Object.assign({x:x+rnd(-3,3),y:y+rnd(-3,3),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g,life:l,max:l,s:rnd(s0,s1),c:pick(cols),add:1,shrink:1},o))}}
function chips(x,y,cnt,cols,sp,g){for(let i=0;i<cnt;i++){const a=rnd(0,TAU),v=rnd(sp*.3,sp);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,g,life:rnd(.6,1.1),max:1.1,s:rnd(2,4),c:pick(cols),shard:1,r:rnd(0,TAU),vr:rnd(-12,12)})}}
function releaseFX(A,x,y,real){const n=real?1:.4,N=c=>Math.round(c*n);
 switch(A.trail){
  case'fire':spray(x,y,N(36),FIRE,3,9,140,540,0,.5,.55,-280);break;
  case'ice':spray(x,y,N(22),['#ffffff','#bfeaff','#7fd0ff'],1.5,3.5,120,440,0,.7,.6,0);chips(x,y,N(12),['#dff6ff','#9fdcff'],320,300);waves.push({x,y,r:8,a:.8,w:2,c:'#bfeaff'});break;
  case'bolt':for(let i=0;i<(real?5:2);i++)bolts.push({x1:x,y1:y,x2:x+rnd(-60,110),y2:y+rnd(-100,100),t:.22,max:.22,w:2});spray(x,y,N(18),['#fff36b','#ffffff'],1.5,3,200,640,0,1.3,.3,0);break;
  case'gold':spray(x,y,N(24),['#ffd24a','#fff3b0','#f2a91a'],2,4,140,400,-.3,.9,.8,520);break;
  case'rainbow':for(let i=0;i<N(32);i++){const a=i/N(32)*TAU,sp=rnd(150,250);parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:0,life:.6,max:.6,s:rnd(2,4),c:`hsl(${i*360/N(32)} 95% 65%)`,add:1,shrink:1})}break;
  case'dragon':spray(x,y,N(50),DRG,4,12,160,660,0,.45,.65,-320);spray(x,y,N(14),['#2a0a0e','#3a1418'],6,13,60,220,-.4,.6,1,-140,{add:0});break;
  case'phoenix':spray(x,y,N(40),['#ffe27a','#ff8a1a','#ff4a2a'],4,10,140,560,0,.6,.6,-220);waves.push({x,y,r:6,a:.8,w:3,c:'#ff8a1a'});break;
  case'void':for(let i=0;i<N(26);i++){const a=rnd(0,TAU),r=rnd(30,60);parts.push({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:-Math.cos(a)*r*4,vy:-Math.sin(a)*r*4,g:0,life:.25,max:.25,s:rnd(1.5,3.5),c:pick(['#b46eff','#d7a8ff']),add:1,shrink:1})}waves.push({x,y,r:40,v:-140,a:.9,w:3,c:'#9b4dff',fade:1.2});break;
  default:spray(x,y,N(10),['#ffffff','#e8dccb'],1.5,3,60,220,0,.6,.35,0)}}
function impactFX(A,x,y,perf,real){const m=perf?1.7:1,N=c=>Math.round(c*m*(real?1:.5));if(real)Snd.impact(A.trail,perf);
 switch(A.trail){
  case'fire':spray(x,y,N(40),FIRE,3,9,60,380,-Math.PI/2,Math.PI,.8,-300);break;
  case'ice':chips(x,y,N(24),['#ffffff','#bfeaff','#7fd0ff'],460,700);waves.push({x,y,r:T.R*.4,a:.9,w:4,c:'#dff6ff'});spray(x,y,N(20),['#ffffff','#bfeaff'],1.5,3,80,300,Math.PI,Math.PI,.7,0);break;
  case'bolt':for(let i=0;i<(perf?4:2);i++)bolts.push({x1:x+rnd(-60,60),y1:-30,x2:x,y2:y,t:.4,max:.4,w:3.5});spray(x,y,N(26),['#fff36b','#ffffff','#ffe23d'],1.5,3.5,200,600,Math.PI,Math.PI,.4,0);break;
  case'gold':chips(x,y,N(18),['#ffd24a','#fff3b0','#f2a91a'],380,900);spray(x,y,N(20),['#fff3b0','#ffd24a'],1.5,3,60,240,-Math.PI/2,Math.PI,.9,-40);break;
  case'rainbow':for(let i=0;i<N(40);i++){const a=i/N(40)*TAU,sp=rnd(180,320);parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:0,life:.8,max:.8,s:rnd(2.5,4.5),c:`hsl(${(i*9+G.t*200)%360} 95% 65%)`,add:1,shrink:1})}waves.push({x,y,r:T.R*.3,a:1,w:6,c:'#ff7ae0'});break;
  case'dragon':spray(x,y,N(70),DRG,4,12,80,520,-Math.PI/2,Math.PI,.9,-360);spray(x,y,N(20),['#2a0a0e','#3a1418'],8,16,40,180,-Math.PI/2,1,1.2,-160,{add:0});break;
  case'phoenix':for(const side of[-1,1])spray(x,y,N(34),['#ffe27a','#ff8a1a','#ff4a2a','#c4202f'],4,11,180,620,side<0?-2.35:-.8,.4,.85,-120);spray(x,y,N(20),['#fff3b0'],2,4,60,260,-Math.PI/2,Math.PI,.6,0);waves.push({x,y,r:T.R*.4,a:1,w:6,c:'#ff8a1a'});break;
  case'void':for(let i=0;i<N(44);i++){const a=rnd(0,TAU),r=rnd(70,130);parts.push({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:-Math.cos(a)*r*3.2,vy:-Math.sin(a)*r*3.2,g:0,life:.3,max:.3,s:rnd(2,4),c:pick(['#b46eff','#d7a8ff','#ffffff']),add:1,shrink:1})}
   waves.push({x,y,r:T.R*1.6,v:-260,a:1,w:8,c:'#9b4dff',fade:1.4},{x,y,r:T.R*1.1,v:-200,a:.8,w:3,c:'#d7a8ff',fade:1.4});setTimeout(()=>spray(x,y,N(30),['#d7a8ff','#9b4dff','#ffffff'],2,4.5,200,520,0,Math.PI,.5,0),180);break;
  default:chips(x,y,N(12),['#c98a4b','#8a5530','#e8dccb'],300,900)}}

/* ---------- EFEKTLER ---------- */
function burst(x,y,cols,n){for(let i=0;i<n;i++){const a=rnd(Math.PI*.4,Math.PI*1.6),s=rnd(80,380);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g:500,life:rnd(.5,1),max:1,s:rnd(1.8,4.2),c:pick(cols),add:1})}}
function pop(x,y,txt,c,size,life=1.1,scr=0){pops.push({x,y,txt,c,size,t:0,life,scr})}
function trail(f){const A=f.a,tx=f.x-62,n=f.real?1:.5;f.h.push([f.x,f.y]);if(f.h.length>9)f.h.shift();
 const P=(c,s,vx,vy,life,g=0)=>parts.push({x:tx+rnd(0,46),y:f.y+rnd(-3,3),vx,vy,g,life,max:life,s,c,add:1,shrink:1});
 for(let i=0;i<2*n;i++)switch(A.trail){
  case'fire':P(pick(['#fff3a0','#ffdd55','#ff8a3d','#ff4a2a']),rnd(3,7),rnd(-80,-20),rnd(-90,-10),rnd(.25,.5));P('#ff8a3d',rnd(2,4),rnd(-40,0),rnd(-120,-40),.35);break;
  case'ice':P(pick(['#effcff','#8fd8ff']),rnd(1.5,3),rnd(-30,0),rnd(-25,25),rnd(.35,.6));break;
  case'gold':P(pick(['#ffd24a','#fff3b0']),rnd(1.5,3.2),rnd(-40,0),rnd(-10,30),rnd(.4,.7),220);break;
  case'rainbow':P(`hsl(${(G.t*400+Math.random()*60)%360} 95% 65%)`,rnd(2.5,4.5),rnd(-40,-10),rnd(-15,15),rnd(.35,.55));break;
  case'dragon':P(pick(['#ff3b30','#ff9a3d','#ffd24a','#fff3a0']),rnd(4,9),rnd(-110,-30),rnd(-80,20),rnd(.3,.55));P('#e0213b',rnd(3,6),rnd(-60,0),rnd(-140,-60),.4);break;
  case'phoenix':P(pick(['#ffe27a','#ff8a1a','#ff4a2a','#c4202f']),rnd(4,9),rnd(-120,-40),rnd(-50,50),rnd(.35,.6));if(Math.random()<.5)parts.push({x:tx+rnd(0,30),y:f.y,vx:rnd(-80,-20),vy:rnd(-40,40),g:-60,life:.7,max:.7,s:rnd(3,5),c:'#ffb02a',shard:1,r:rnd(0,TAU),vr:rnd(-6,6),add:1});break;
  case'void':{const a=rnd(0,TAU),r=rnd(18,34);parts.push({x:tx+30+Math.cos(a)*r,y:f.y+Math.sin(a)*r,vx:-Math.cos(a)*r*3,vy:-Math.sin(a)*r*3,g:0,life:.3,max:.3,s:rnd(1.5,3),c:pick(['#b46eff','#d7a8ff','#7a2cff']),add:1,shrink:1});P('#14051f',rnd(4,7),rnd(-40,-10),rnd(-10,10),.4);parts[parts.length-1].add=0;break}}}

/* ---------- ÇİZİM ---------- */
function drawArrow(c,x,y,ang,A,len,o={}){c.save();c.translate(x,y);c.rotate(ang);c.lineCap='round';
 if(o.glow){c.shadowColor=A.fl;c.shadowBlur=14}
 c.strokeStyle=A.id==='anka'?(()=>{const g=c.createLinearGradient(-len,0,0,0);g.addColorStop(0,'#c4202f');g.addColorStop(.6,'#ff8a1a');g.addColorStop(1,'#ffe27a');return g})():A.id==='karadelik'?'#0a0612':A.id==='kozmik'?(()=>{const g=c.createLinearGradient(-len,0,0,0);['#ff7ae0','#7a8cff','#5ff0df','#ffd24a'].forEach((k,i)=>g.addColorStop(i/3,k));return g})():A.shaft;
 c.lineWidth=3.4;c.beginPath();c.moveTo(-len,0);c.lineTo(o.stuck?0:-11,0);c.stroke();c.shadowBlur=0;
 if(A.id==='karadelik'){c.strokeStyle='rgba(180,110,255,.9)';c.lineWidth=1;c.beginPath();c.moveTo(-len,-1.8);c.lineTo(-12,-1.8);c.moveTo(-len,1.8);c.lineTo(-12,1.8);c.stroke()}
 c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=1;c.beginPath();c.moveTo(-len+10,-1);c.lineTo(-14,-1);c.stroke();
 if(!o.stuck){c.fillStyle=A.head;c.beginPath();c.moveTo(1,0);c.lineTo(-14,-6);c.lineTo(-10,0);c.lineTo(-14,6);c.closePath();c.fill();
  if(A.id==='ejderha'){c.fillStyle=A.fl;c.beginPath();c.moveTo(-16,0);c.lineTo(-22,-7);c.lineTo(-20,0);c.lineTo(-22,7);c.fill()}}
 if(A.id==='anka'){const fl=Math.sin(G.t*20)*1.5;for(const[col,sc]of[['#c4202f',1.35],['#ff8a1a',1.1],['#ffe27a',.8]]){c.fillStyle=col;for(const s of[-1,1]){c.beginPath();c.moveTo(-len+26*sc,0);c.quadraticCurveTo(-len+10,s*9*sc,-len-8*sc,s*(10*sc+fl));c.quadraticCurveTo(-len,s*3,-len+2,0);c.closePath();c.fill()}}}
 else if(A.id==='karadelik'){for(const s of[-1,1]){c.fillStyle='#14051f';c.strokeStyle='#b46eff';c.lineWidth=1;c.beginPath();c.moveTo(-len+24,0);c.lineTo(-len+6,s*9);c.lineTo(-len-6,s*8);c.lineTo(-len+4,0);c.closePath();c.fill();c.stroke()}}
 else{c.fillStyle=A.fl;for(const s of[-1,1]){c.beginPath();c.moveTo(-len+22,0);c.lineTo(-len+7,s*7.5);c.lineTo(-len-3,s*7.5);c.lineTo(-len+3,0);c.closePath();c.fill()}}
 c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-len+3,-1,19,2);c.restore()}

function drawSky(t){const th=TH(),g=ctx.createLinearGradient(0,0,0,H);th.sky.forEach((c,i)=>g.addColorStop(i/(th.sky.length-1),c));ctx.fillStyle=g;ctx.fillRect(-30,-30,W+60,H+60);
 const R=Math.max(W,H),gl=ctx.createRadialGradient(L.sx,L.sy,0,L.sx,L.sy,R*.7);gl.addColorStop(0,rgba(th.sun,.5));gl.addColorStop(.35,rgba(th.sun,.1));gl.addColorStop(1,rgba(th.sun,0));ctx.fillStyle=gl;ctx.fillRect(-30,-30,W+60,H+60);
 ctx.save();ctx.translate(L.sx,L.sy);ctx.rotate(t*(G.feverT>0?.5:.05));ctx.globalCompositeOperation='lighter';ctx.fillStyle=rgba(th.sun,G.feverT>0?.07:.04);
 for(let i=0;i<16;i++){ctx.rotate(TAU/16);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(R,-R*.09);ctx.lineTo(R,R*.09);ctx.fill()}ctx.restore();
 const sr=Math.min(W,H)*.15,sg=ctx.createRadialGradient(L.sx,L.sy-sr*.3,sr*.1,L.sx,L.sy,sr);sg.addColorStop(0,'#fff');sg.addColorStop(1,rgba(th.sun,.85));ctx.fillStyle=sg;ctx.beginPath();ctx.arc(L.sx,L.sy,sr,0,TAU);ctx.fill()}
function drawSpiral(t){const fv=G.feverT>0,R=Math.hypot(W,H)*.8;ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineWidth=fv?34:26;
 for(let i=0;i<6;i++){ctx.strokeStyle=fv?`hsla(${(t*90+i*60)%360},90%,62%,.09)`:rgba(TH().ring,.025);ctx.beginPath();
  for(let r=8;r<R;r+=18){const a=r*.011+t*(fv?2.4:.35)+i*TAU/6;const x=L.tx+Math.cos(a)*r,y=T.y+Math.sin(a)*r;r===8?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke()}ctx.restore()}
function initAmb(){amb=[];const n=W<640?30:50;for(let i=0;i<n;i++)amb.push({x:rnd(0,W),y:rnd(0,H),s:rnd(.5,1),p:rnd(0,TAU),v:rnd(.3,1)})}
function drawAmb(dt,t,stars){const k=TH().p;if((k==='star')!==stars)return;ctx.save();
 for(const a of amb){
  if(k==='firefly'){a.x+=Math.cos(t*.5+a.p)*14*dt*a.v;a.y+=(Math.sin(t*.7+a.p*2)*10-7)*dt*a.v;const al=.45+.45*Math.sin(t*3+a.p);ctx.globalCompositeOperation='lighter';ctx.fillStyle=`rgba(255,226,150,${al*.16})`;ctx.beginPath();ctx.arc(a.x,a.y,7*a.s,0,TAU);ctx.fill();ctx.fillStyle=`rgba(255,240,190,${al})`;ctx.beginPath();ctx.arc(a.x,a.y,1.7*a.s,0,TAU);ctx.fill()}
  else if(k==='bubble'){a.y-=34*a.v*dt;a.x+=Math.sin(t+a.p)*9*dt;ctx.strokeStyle='rgba(210,255,248,.35)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(a.x,a.y,3+5*a.s,0,TAU);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.4)';ctx.beginPath();ctx.arc(a.x-2*a.s,a.y-2*a.s,1.2,0,TAU);ctx.fill()}
  else if(k==='petal'){a.y+=30*a.v*dt;a.x+=(Math.sin(t*.8+a.p)*22+16)*dt;ctx.save();ctx.translate(a.x,a.y);ctx.rotate(t*a.v*2+a.p);ctx.scale(1,Math.sin(t*2*a.v+a.p));ctx.fillStyle='rgba(255,196,216,.85)';ctx.beginPath();ctx.ellipse(0,0,5.5*a.s+1,3*a.s+.6,0,0,TAU);ctx.fill();ctx.restore()}
  else{const al=.25+.75*Math.abs(Math.sin(t*a.v*1.6+a.p));ctx.fillStyle=`rgba(230,250,255,${al})`;ctx.beginPath();ctx.arc(a.x,a.y*.75,a.s*1.6,0,TAU);ctx.fill()}
  if(a.y<-20)a.y=H+20;if(a.y>H+20)a.y=-20;if(a.x>W+20)a.x=-20;if(a.x<-20)a.x=W+20}ctx.restore()}
function drawHills(t){const th=TH();for(let i=0;i<3;i++){const base=H*(.7+i*.085),amp=H*(.06-i*.012),off=t*(5+i*10)+i*300;ctx.fillStyle=th.hills[i];ctx.beginPath();ctx.moveTo(-30,H+30);
  for(let x=-30;x<=W+46;x+=16){const X=x+off;ctx.lineTo(x,base-amp*(.6*Math.sin(X*.004+i)+.3*Math.sin(X*.011+i*2)+.1*Math.sin(X*.031)))}ctx.lineTo(W+30,H+30);ctx.fill();
  if(i<2){const f=ctx.createLinearGradient(0,base-amp,0,H);f.addColorStop(0,rgba(th.sky[3],0));f.addColorStop(1,rgba(th.sky[2],.18));ctx.fillStyle=f;ctx.fillRect(-30,base-amp,W+60,H)}}}
function drawRail(t){const th=TH(),x=L.tx+T.R*.62+8;ctx.save();ctx.strokeStyle=rgba(th.ring,.3);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,L.top-26);ctx.lineTo(x,L.bot+26);ctx.stroke();
 ctx.fillStyle=rgba(th.ring,.6);for(const y of[L.top-26,L.bot+26]){ctx.beginPath();ctx.arc(x,y,5,0,TAU);ctx.fill()}
 ctx.setLineDash([5,11]);ctx.lineDashOffset=-t*46;ctx.strokeStyle=rgba(th.ring,.32);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(L.bx+40,L.by);ctx.lineTo(x,L.by);ctx.stroke();ctx.setLineDash([]);
 const p=.5+.5*Math.sin(t*4);ctx.fillStyle=rgba(th.ring,.5+.4*p);ctx.beginPath();ctx.moveTo(x,L.by-8);ctx.lineTo(x+8,L.by);ctx.lineTo(x,L.by+8);ctx.lineTo(x-8,L.by);ctx.fill();ctx.restore()}
const TCOL=['#f4f1ea','#24272e','#2f7fe0','#e23a3a','#ffcc33'];
function drawTarget(){if(!T.alive)return;const ghost=G.boss&&G.boss.type==='ghost'?.1+.9*clamp(Math.sin(G.t*1.8)*1.6+.35,0,1):1;ctx.save();ctx.globalAlpha=ghost;const R=T.R,rx=R*.62,A=AR(),u=1-T.spawn/.4,sp=T.spawn>0?1+2.2*(u-1)**3+1.2*(u-1)**2:1,s=(1+T.pulse*.13)*Math.max(.01,sp);ctx.save();ctx.translate(L.tx,T.y);ctx.scale(s,s);
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(10,8,rx,R,0,0,TAU);ctx.fill();
 const bd=BD();ctx.fillStyle=bd.edge;ctx.beginPath();ctx.ellipse(7,0,rx,R,0,0,TAU);ctx.fill();
 ctx.scale(.62,1);SKINS.drawBoard(ctx,bd,R,G.t,A.perf,customImg);ctx.restore();
 for(const st of T.stuck){const w=Math.sin(st.age*42)*.16*Math.exp(-st.age*5);drawArrow(ctx,L.tx-2,T.y+st.dy,w,st.a,74,{stuck:1})}ctx.restore();drawBoss()}
function drawBoss(){const b=G.boss;if(!b||!T.alive||G.state!=='play')return;const R=T.R,p=.5+.5*Math.sin(G.t*5);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=`rgba(255,77,94,${.35+.35*p})`;ctx.lineWidth=4;ctx.shadowColor='#ff4d5e';ctx.shadowBlur=14;ctx.beginPath();ctx.ellipse(L.tx,T.y,R*.62+8,R+8,0,0,TAU);ctx.stroke();ctx.restore();
 const pw=Math.min(14,64/b.max),tw=b.max*pw+(b.max-1)*3,x0=L.tx-tw/2,y0=T.y-R-20;
 for(let i=0;i<b.max;i++){ctx.fillStyle=i<b.hp?'#ff4d5e':'rgba(255,255,255,.18)';ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x0+i*(pw+3),y0,pw,7,3);ctx.fill();ctx.stroke()}
 if(b.type==='shield'){const x=shieldX(),y=shieldY(),h=R*.96,g=ctx.createLinearGradient(x-7,0,x+7,0);g.addColorStop(0,'#eef3fa');g.addColorStop(.5,'#8a96a8');g.addColorStop(1,'#2c3340');
  ctx.save();ctx.shadowColor='#ff4d5e';ctx.shadowBlur=12;ctx.fillStyle=g;ctx.strokeStyle='#06070a';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-7,y-h/2,14,h,5);ctx.fill();ctx.stroke();ctx.restore();
  ctx.fillStyle='#b3202f';ctx.beginPath();ctx.moveTo(x,y-9);ctx.lineTo(x+5,y);ctx.lineTo(x,y+9);ctx.lineTo(x-5,y);ctx.fill();ctx.fillStyle='#ffd24a';for(const yy of[y-h/2+6,y+h/2-6]){ctx.beginPath();ctx.arc(x,yy,2,0,TAU);ctx.fill()}}
 if(b.type==='wind'){const w=b.wind,dir=Math.sign(w)||1,k=Math.abs(w)/220;ctx.save();ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=1.5;ctx.lineCap='round';
  for(let i=0;i<22;i++){const x=L.bx+60+((i*97)%Math.max(60,L.tx-L.bx-80)),ph=((G.t*Math.abs(w)*.9+i*53)%(H*.8)),y=dir>0?H*.1+ph:H*.9-ph;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-dir*(14+30*k));ctx.stroke()}
  const ix=(L.bx+L.tx)/2,iy=Math.min(H-40,L.bot+30);ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.roundRect(ix-62,iy-16,124,32,16);ctx.fill();ctx.fillStyle='#fff';ctx.font='15px "Lilita One",sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(t('windLabel'),ix-52,iy+1);
  ctx.translate(ix+36,iy);ctx.rotate(dir>0?Math.PI/2:-Math.PI/2);ctx.fillStyle='#5ff0df';const n=1+Math.round(k*2);for(let i=0;i<n;i++){ctx.beginPath();ctx.moveTo(6-i*7,0);ctx.lineTo(-2-i*7,-6);ctx.lineTo(-2-i*7,6);ctx.fill()}ctx.restore()}}
function drawShards(){for(const s of shards){const R=s.R,px=Math.cos(s.am)*R*.55*.62,py=Math.sin(s.am)*R*.55;ctx.save();ctx.globalAlpha=Math.min(1,s.life/.5);ctx.translate(s.x+px,s.y+py);ctx.rotate(s.r);ctx.translate(-px,-py);ctx.scale(.62,1);
 ctx.fillStyle=s.bd.edge;ctx.beginPath();ctx.moveTo(6,0);ctx.arc(6,0,R,s.a0,s.a1);ctx.closePath();ctx.fill();
 ctx.save();ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R,s.a0,s.a1);ctx.closePath();ctx.clip();SKINS.drawBoard(ctx,s.bd,R,G.t,s.pf,customImg,true);ctx.restore();
 ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R,s.a0,s.a1);ctx.closePath();ctx.stroke();ctx.restore()}}
function drawFalling(){for(const f of falling)drawArrow(ctx,f.x,f.y,f.ang,f.a,74,{stuck:1})}
function drawBolts(){if(!bolts.length)return;ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.lineJoin='round';
 for(const b of bolts){const a=b.t/b.max;for(const [w,c] of [[b.w*4,`rgba(255,226,61,${a*.25})`],[b.w,`rgba(255,255,230,${a})`]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(b.x1,b.y1);
  const n=9;for(let i=1;i<n;i++){const k=i/n;ctx.lineTo(b.x1+(b.x2-b.x1)*k+rnd(-12,12),b.y1+(b.y2-b.y1)*k+rnd(-12,12))}ctx.lineTo(b.x2,b.y2);ctx.stroke()}}ctx.restore()}
function drawCliff(){const th=TH(),y=L.by+95*L.k,e=L.bx+46*L.k;ctx.fillStyle=th.hills[2];ctx.beginPath();ctx.moveTo(-30,y-8);ctx.lineTo(e-14,y-2);ctx.lineTo(e+6,y+6);ctx.lineTo(e+16,y+40);ctx.lineTo(e-6,H+30);ctx.lineTo(-30,H+30);ctx.fill();
 ctx.strokeStyle=rgba(th.sun,.4);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-30,y-8);ctx.lineTo(e-14,y-2);ctx.lineTo(e+6,y+6);ctx.stroke()}
function drawArcher(t){const A=AR(),wob=Math.sin(G.t*60)*strW*4,nx=nockL()+wob;
 SKINS.drawArcher(ctx,{x:L.bx,y:L.by,k:L.k,t,d:drawA,nx,sk:SK(),A});
 if(reload<=0&&G.state!=='over'&&G.state!=='dying')drawArrow(ctx,L.bx+nx*L.k+74,L.by,0,A,74,{glow:drawA>.95&&A.id!=='klasik'})}
function drawFlying(){for(const f of flying){const A=f.a;if(f.h.length>1){const [hx,hy]=f.h[0];
  if(A.trail==='bolt'){ctx.save();ctx.strokeStyle='#fff36b';ctx.shadowColor='#ffe23d';ctx.shadowBlur=12;ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(hx-60,hy);for(let x=hx-60;x<f.x-70;x+=14)ctx.lineTo(x,f.y+rnd(-7,7));ctx.lineTo(f.x-70,f.y);ctx.stroke();ctx.restore()}
  else{const g=ctx.createLinearGradient(hx-70,0,f.x-70,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,.55)');ctx.strokeStyle=g;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(hx-70,hy);ctx.lineTo(f.x-70,f.y);ctx.stroke()}}
  drawArrow(ctx,f.x,f.y,0,A,74,{glow:A.id!=='klasik'})}}
function drawParts(){for(const p of parts){const k=p.life/p.max;ctx.globalCompositeOperation=p.add?'lighter':'source-over';ctx.globalAlpha=Math.min(1,k*1.6);ctx.fillStyle=p.c;
  if(p.shard){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.fillRect(-p.s*1.6,-p.s*.45,p.s*3.2,p.s*.9);ctx.restore()}else{ctx.beginPath();ctx.arc(p.x,p.y,p.s*(p.shrink?k:1),0,TAU);ctx.fill()}}
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
function drawWaves(){ctx.save();for(const w of waves){ctx.strokeStyle=rgba(w.c||TH().ring,Math.max(0,w.a));ctx.lineWidth=w.w||2;ctx.beginPath();ctx.ellipse(w.x,w.y,w.r*.62,w.r,0,0,TAU);ctx.stroke()}ctx.restore()}
function drawPops(cx,cy,z){ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 for(const p of pops){const s=p.t<.14?.4+p.t/.14*.85:1.25-Math.min(.25,(p.t-.14)*1.6),a=1-Math.max(0,(p.t-p.life*.65)/(p.life*.35));
  ctx.globalAlpha=Math.max(0,a);ctx.font=`${p.size*s}px "Lilita One",system-ui,sans-serif`;const X=p.scr?p.x:clamp((p.x-cx)*z+W/2,80,W-80),y=(p.scr?p.y:clamp((p.y-cy)*z+H/2,60,H-60))-p.t*34;ctx.strokeStyle='rgba(10,14,24,.85)';ctx.lineWidth=p.size*.2;ctx.strokeText(p.txt,X,y);ctx.fillStyle=p.c;ctx.fillText(p.txt,X,y)}ctx.restore()}
function drawTut(tt){if(G.state!=='play'||G.tut<=0||!S.tut)return;const a=Math.min(1,G.tut),y=H*.82;ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';ctx.font='22px "Lilita One",sans-serif';ctx.fillStyle='#fff';ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=5;
 const m=t('tut');ctx.font=Math.min(22,(W-30)/(m.length*.5))+'px "Lilita One",sans-serif';ctx.strokeText(m,W/2,y);ctx.fillText(m,W/2,y);const r=18+8*Math.sin(tt*6);ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(W/2,y+46,r,0,TAU);ctx.stroke();ctx.restore()}
function drawVignette(z){const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.hypot(W,H)*.6);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.42)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(G.flash>0){ctx.fillStyle=`rgba(255,40,60,${G.flash*.28})`;ctx.fillRect(0,0,W,H)}
 if(wflash>0){ctx.fillStyle=`rgba(255,250,235,${wflash*.55})`;ctx.fillRect(0,0,W,H)}
 const bk=clamp((z-1)/.6,0,1);if(bk>0){const g2=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.2,W/2,H/2,Math.hypot(W,H)*.55);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(1,`rgba(0,0,0,${.5*bk})`);ctx.fillStyle=g2;ctx.fillRect(0,0,W,H);
  const bh=H*.085*bk;ctx.fillStyle='#000';ctx.fillRect(0,0,W,bh);ctx.fillRect(0,H-bh,W,bh)}
 if(G.feverT>0){ctx.strokeStyle=`hsla(${G.t*200%360},95%,65%,.55)`;ctx.lineWidth=8;ctx.strokeRect(4,4,W-8,H-8)}}


/* ---------- GÜNCELLE ---------- */
const hudEl=$('#hud');
function update(rdt){let ts=1;const c=G.cine;
 if(c){c.t+=rdt;if(c.ph==='fly'){ts=c.perf?.17:.32;cam.tx=c.f.x-30;cam.ty=c.f.y;cam.tz=c.perf?1.8:1.4}
  else if(c.ph==='hit'){ts=.1;cam.tx=L.tx;cam.ty=T.y;cam.tz=c.perf?2:1.5;if(c.t>(c.perf?.75:.4)){c.ph='out';c.t=0}}
  else{const k=Math.min(1,c.t/.5);ts=.1+.9*k*k;cam.tx=W/2;cam.ty=H/2;cam.tz=1;if(k>=1){G.cine=null;Snd.fever(G.feverT>0)}}}
 else{cam.tx=W/2;cam.ty=H/2;cam.tz=1}
 const lk=Math.min(1,rdt*(c&&c.ph==='fly'?14:7));cam.x+=(cam.tx-cam.x)*lk;cam.y+=(cam.ty-cam.y)*lk;cam.z+=(cam.tz-cam.z)*Math.min(1,rdt*6);
 const ho=G.cine?'0.15':'1';if(hudEl.style.opacity!==ho)hudEl.style.opacity=ho;
 for(const p of pops)p.t+=rdt;pops=pops.filter(p=>p.t<p.life);
 G.shake=Math.max(0,G.shake-rdt*40);G.flash=Math.max(0,G.flash-rdt*2.5);wflash=Math.max(0,wflash-rdt*3);
 const dt=rdt*ts;G.dt=dt;G.t+=dt;
 T.R=L.R*sizeMul(lvNow());T.phase+=dt*omega();T.y=tY(T.phase);
 if(!T.alive){T.respawn-=dt;if(T.respawn<=0){T.alive=true;T.spawn=.4;waves.push({x:L.tx,y:T.y,r:T.R*.2,a:.9,w:4})}}T.spawn=Math.max(0,T.spawn-dt);
 if(reload>0){reload-=dt}else drawA=Math.min(1,drawA+dt*6);strW=Math.max(0,strW-dt*4);
 if(G.state==='menu'){G.ai-=dt;if(G.ai<=0&&reload<=0&&T.alive){const fut=tY(T.phase+flightT()*omega());if(Math.abs(fut-L.by)<T.R*.12){fire(false);G.ai=rnd(1.4,2.6)}}}
 if(G.feverT>0){G.feverT-=dt;if(G.feverT<=0){G.fever=0;Snd.fever(false)}hud()}
 if(G.tut>0)G.tut-=dt;
 for(const f of flying){f.x+=f.v*dt;if(f.wind)f.y+=f.wind*dt;trail(f);
  if(f.real&&!f.sb&&G.boss&&G.boss.type==='shield'&&T.alive&&f.x>=shieldX()){f.sb=1;if(Math.abs(f.y-shieldY())<T.R*.48){f.done=1;blocked(f);continue}}
  if(!f.done&&f.x>=L.tx){f.done=1;resolve(f)}}
 flying=flying.filter(f=>!f.dead&&f.x<W+140);
 G.wave-=dt;if(G.wave<=0){G.wave=G.feverT>0?.38:.95;if(T.alive)waves.push({x:L.tx,y:T.y,r:T.R*.7,a:.4,w:2})}
 for(const w of waves){w.r+=dt*(w.v!==undefined?w.v:(G.feverT>0?260:140));w.a-=dt*(w.fade||.34)}waves=waves.filter(w=>w.a>0&&w.r>2);
 for(const p of parts){p.vy+=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.4,dt);p.life-=dt;if(p.vr)p.r+=p.vr*dt}parts=parts.filter(p=>p.life>0);
 if(parts.length>900)parts.splice(0,parts.length-900);
 for(const s of shards){s.vy+=900*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.r+=s.vr*dt;s.life-=dt}shards=shards.filter(s=>s.life>0);
 for(const f of falling){f.vy+=1100*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.ang+=f.vr*dt}falling=falling.filter(f=>f.y<H+120);
 for(const b of bolts)b.t-=dt;bolts=bolts.filter(b=>b.t>0);
 for(const s of T.stuck)s.age+=dt;T.pulse=Math.max(0,T.pulse-dt*4)}
function render(){ctx.setTransform(DPR,0,0,DPR,0,0);const t=G.t,dt=G.dt,sh=S.shake?G.shake:0,z=cam.z,hw=W/(2*z),hh=H/(2*z),cx=clamp(cam.x,hw,W-hw),cy=clamp(cam.y,hh,H-hh);
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-cx,-cy);if(sh)ctx.translate(rnd(-sh,sh)*.5,rnd(-sh,sh)*.5);
 drawSky(t);drawAmb(dt,t,true);drawSpiral(t);drawHills(t);drawRail(t);drawWaves();drawTarget();drawShards();drawCliff();drawArcher(t);drawFlying();drawFalling();drawBolts();drawParts();drawAmb(dt,t,false);ctx.restore();
 drawVignette(z);drawPops(cx,cy,z);drawTut(t)}
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(G.paused){render();requestAnimationFrame(loop);return}if(G.stop>0){G.stop-=dt;G.dt=0;render()}else{update(dt);render()}requestAnimationFrame(loop)}


/* ---------- OYUN SONU / DEVAM ---------- */
function rankUp(r){const gem=RANKS.slice(S.rank+1,r+1).reduce((a,x)=>a+x.gem,0);S.rank=r;S.gems+=gem;G.rankUp=r;save();
 pop(W/2,H*.7,t('rankUp'),'#ffd24a',28,2.4,1);pop(W/2,H*.7+42,rName(r).toLocaleUpperCase(I18N.lang),RANKS[r].c==='rainbow'?'#ff7ae0':RANKS[r].c,42,2.4,1);
 toast(ico('rank')+esc(t('rankNew',{name:rName(r)}))+' · '+ico('gem')+'+'+gem);Snd.rank();vib([30,40,30,40,80]);PF.happy()}
function rankBadge(i,big){return`<span class="rk${big?' big':''}" style="--rk:${rCol(i)};--rkc:${RANKS[i].c==='rainbow'?'#ffd24a':RANKS[i].c}">${ico('rank')}<b>${esc(rName(i))}</b></span>`}
function over(){G.state='over';S.games++;const nb=G.score>S.best;if(nb)S.best=G.score;
 mis('score',G.score,1);mis('games',1);statMax('score',G.score);
 if(S.ftue){S.ftue=false;ev('tutorial_complete',{score:G.score})}
 ev('game_over',{score:G.score,level:G.level,coins:G.run,bullseyes:G.perfTot,revived:G.revived?1:0,boss:G.boss?G.boss.type:'none'});
 achCheck();save();
 if(PF.native&&(nb||G.rankUp!=null)&&S.games>=RC.review_after_games&&S.reviewN<3&&Date.now()-S.reviewT>60*864e5){S.reviewN++;S.reviewT=Date.now();save();setTimeout(()=>{PF.review();ev('review_prompt',{})},1400)}PF.gameplay(false);if(nb&&G.score>0)PF.happy();
 $('#fScore').textContent=G.score;$('#fRank').innerHTML=(G.rankUp!=null?`<span class="rkup">${esc(t('rankUp'))}</span>`:'')+rankBadge(S.rank,G.rankUp!=null);$('#fBest').textContent=S.best;$('#fLvl').textContent=G.level;$('#fCoins').textContent=G.run;$('#fNew').hidden=!nb||!G.score;
 const ad=PF.hasRewarded();$('#oRevAd').hidden=G.revived||!ad;$('#oRevGem').hidden=G.revived;$('#oRevGem').disabled=S.gems<5;
 $('#oDbl').hidden=!ad;$('#oDbl').disabled=G.doubled||!G.run;
 {const it=trial&&itemOf(trial.k,trial.id),pr=it&&priceOf(it);$('#oTrial').hidden=!(it&&pr&&PF.iapAvailable()&&!S[CAT[trial.k].own].includes(trial.id));if(it)$('#oTrialTxt').textContent=t('trialBuy',{name:CAT[trial.k].name(it),price:pr||''})}
 $('#hud').hidden=true;show('#over');Snd.feverOn=false;Snd.over()}
function revive(){G.revived=true;G.hearts=1;G.state='play';G.combo=0;flying=[];show(null);$('#hud').hidden=false;hud();PF.gameplay(true);toast(esc(t('lastLife')))}
function startRun(){trial=null;S.games>0&&S.games%CFG.admob.interstitialEveryGames===0&&!S.noAds&&PF.hasInterstitial()&&Date.now()-S.lastInt>CFG.admob.interstitialCooldown
 ?(S.lastInt=Date.now(),save(),PF.interstitial(start)):start()}

/* ---------- DURAKLATMA ---------- */
function pause(){if(G.state!=='play'||G.paused)return;G.paused=true;$('#pause').hidden=false;PF.gameplay(false);Snd.c&&Snd.c.suspend&&Snd.c.suspend()}
function resume(){if(!G.paused)return;G.paused=false;$('#pause').hidden=true;last=performance.now();PF.gameplay(true);Snd.init()}

/* ---------- ARAYÜZ ---------- */
const SCREENS=['#menu','#shop','#over','#settings','#missions','#ranks','#ach','#xfer','#offer','#notif'];
function show(id){for(const s of SCREENS)$(s).hidden=s!==id;if(id==='#menu')menuUI();if(id==='#settings')settingsUI();if(id==='#missions')missionsUI();if(id==='#ranks')ranksUI();if(id==='#ach')achUI();if(id)PF.screen(id.slice(1));
 if(id&&id!=='#menu'&&kbd){const f=$(id).querySelector('button:not([disabled])');f&&f.focus({preventScroll:true})}}
let kbd=false;addEventListener('keydown',()=>{kbd=true},true);addEventListener('pointerdown',()=>{kbd=false},true);
function money(){$$('.vCoins').forEach(e=>e.textContent=S.coins);$$('.vGems').forEach(e=>e.textContent=S.gems);$('#hcoins').textContent=S.coins}
function hud(){$('#score').textContent=G.score;$('#lvl').textContent=G.boss?t('bossHud',{name:t('bossNames')[G.boss.type]}):t('level',{n:G.level})+(mult()>1?' · '+t('combo',{n:mult()}):'');$('#pbar').classList.toggle('boss',!!G.boss);$('#pbar').style.width=(G.boss?G.boss.hp/G.boss.max:G.lh/5)*100+'%';
 $('#fv').style.width=(G.feverT>0?G.feverT/7:G.fever/5)*100+'%';$('#hearts').innerHTML=[0,1,2].map(i=>`<svg class="${i<G.hearts?'':'off'}" aria-hidden="true"><use href="#i-heart"/></svg>`).join('');$('#hearts').setAttribute('aria-label',G.hearts+' ♥');money()}
function applyI18n(){$$('[data-i]').forEach(e=>{e.textContent=t(e.dataset.i)});$$('[data-ph]').forEach(e=>{e.placeholder=t(e.dataset.ph)});const oa=$('#offArcher');if(oa)oa.textContent=t('archers').samuray[0];document.title='Vortarc';$('#adCoinsN').textContent=''}
function menuUI(){money();$('#vBest').textContent=S.best;
 {const r=S.rank,n=RANKS[r+1];$('#bRank').innerHTML=rankBadge(r)+(n?`<span class="rkbar"><i style="width:${Math.min(100,(S.best-RANKS[r].at)/(n.at-RANKS[r].at)*100)}%"></i></span><small>${esc(t('rankNext',{name:rName(r+1),n:n.at}))}</small>`:`<small>${esc(t('rankMax'))}</small>`)}$('#bDaily').classList.toggle('dot',S.daily!==today());$('#bMis').classList.toggle('dot',misReady());
 const left=CFG.rewardedDailyLimit-(S.adDay===today()?S.adN:0);$('#bAd').hidden=!PF.hasRewarded();$('#bAd').disabled=left<=0}
let toastT;function toast(h){const e=$('#toast');e.innerHTML=h;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2000)}
function nope(el){toast(esc(t('notEnough')));el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake');vib(40)}

/* mağaza */
let tab='archer',lastBuy=null,shopRAF=0;
const CAT={
 archer:{list:()=>SKINS.ARCHERS,own:'archers',sel:'archer',name:x=>t('archers')[x.id][0],desc:x=>t('archers')[x.id][1]},
 ok:{list:()=>ARROWS,own:'arrows',sel:'arrow',name:aName,desc:aDesc},
 board:{list:()=>SKINS.BOARDS,own:'boards',sel:'board',name:x=>t('boards')[x.id][0],desc:x=>t('boards')[x.id][1]},
 tema:{list:()=>THEMES,own:'themes',sel:'theme',name:thName,desc:()=>''}};
const itemOf=(k,id)=>CAT[k].list().find(x=>x.id===id);
const prodOf=x=>x&&x.prod?CFG.products[x.prod]:null;
function priceOf(x){const p=prodOf(x);return PF.price(p)||(PF.demo?x.demo:null)}
function itemByProd(pid){for(const k in CAT)for(const x of CAT[k].list())if(prodOf(x)===pid)return[k,x];return null}
function own(k,id){const a=S[CAT[k].own];if(!a.includes(id))a.push(id)}
function card(k,x){const c=CAT[k],has=S[c.own].includes(x.id),sel=S[c.sel]===x.id,prem=x.cur==='iap',d=c.desc(x);let btn;
 if(sel)btn=`<button class="btn sm ghost" disabled>${esc(t('equipped'))}</button>`;
 else if(has)btn=`<button class="btn sm teal" data-k="${k}" data-id="${x.id}" data-x="sel">${esc(t('equip'))}</button>`;
 else if(prem){const pr=priceOf(x);btn=`<button class="btn sm prem" data-k="${k}" data-id="${x.id}" data-x="iap" ${PF.iapAvailable()&&pr?'':'disabled'}>${esc(pr||t('inApp'))}</button>`}
 else btn=`<button class="btn sm ${x.cur==='g'?'teal':'gold'}" data-k="${k}" data-id="${x.id}" data-x="buy">${ico(x.cur==='g'?'gem':'coin')}${x.cost}</button>`;
 const extra=[];
 if(prem&&!has&&!x.custom&&PF.hasRewarded())extra.push(`<button class="btn sm ghost" data-k="${k}" data-id="${x.id}" data-x="try">${ico('tv')}${esc(t('tryAd'))}</button>`);
 if(x.custom)extra.push(`<button class="btn sm ghost" data-x="img">${ico('img')}${esc(t('uploadImg'))}</button>`);
 return`<div class="card${sel?' sel':''}${prem?' prem':''}">${prem?'<span class="tag ptag">PREMIUM</span>':''}<canvas data-pk="${k}" data-pid="${x.id}" class="${k==='archer'?'tall':''}" aria-hidden="true"></canvas><b>${esc(c.name(x))}</b>${d?`<p>${esc(d)}</p>`:''}${btn}${extra.join('')}</div>`}
function shopUI(){money();$$('.tab').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===tab));let h='';
 if(CAT[tab])h=CAT[tab].list().map(x=>card(tab,x)).join('');
 if(tab==='paket'){const iap=PF.iapAvailable(),bp=PF.price(CFG.products.bundle)||(PF.demo?'₺249,99':null),allOwn=SKINS.PREMIUM.every(x=>S[SKINS.ARCHERS.includes(x)?'archers':'boards'].includes(x.id))&&PREM_ARROWS.every(a=>S.arrows.includes(a.id));
  h=(offerActive()&&S.starter.t?`<div class="card prem wide offer"><span class="tag ptag">${esc(t('starterTag'))}</span><b>${esc(t('starterTitle'))}</b><p>${esc(t('starterItems').join(' · '))}</p><p class="offleft">${esc(t('starterLeft',{t:hms(offerLeft())}))}</p><button class="btn sm prem" data-k="st">${esc(PF.price(CFG.products.starter)||(PF.demo?'₺19,99':t('inApp')))}</button></div>`:'')+`<div class="card prem wide"><span class="tag ptag">${esc(t('bundleTag'))}</span><canvas data-pk="bundle" class="tall" aria-hidden="true"></canvas><b>${esc(t('bundle'))}</b><p>${esc(t('bundleDesc'))}</p><button class="btn sm prem" data-k="b" ${iap&&bp&&!allOwn?'':'disabled'}>${esc(allOwn?t('owned'):(bp||t('inApp')))}</button></div>`+
  PACKS.map(p=>`<div class="card">${p.tag!==undefined?`<span class="tag">${esc(t('tags')[p.tag])}</span>`:''}<b class="ib">${ico('gem')}${p.g}</b><p>${esc(t('packDesc'))}</p><button class="btn sm teal" data-k="p" data-id="${p.id}" ${iap?'':'disabled'}>${esc(PF.price(p.id)||(PF.demo?p.demo:t('inApp')))}</button></div>`).join('')+
  `<div class="card ${S.noAds?'sel':''}"><b>${esc(t('noAds'))}</b><p>${esc(t('noAdsDesc'))}</p><button class="btn sm" data-k="n" ${S.noAds||!iap?'disabled':''}>${esc(S.noAds?t('owned'):(PF.price(CFG.products.noAds)||(PF.demo?'₺49,99':t('inApp'))))}</button></div>`+
  `<div class="card"><b class="ib">${ico('coin')}${esc(t('exchange'))}</b><p>${esc(t('exchangeDesc'))}</p><button class="btn sm gold" data-k="x">${ico('gem')}10</button></div>`+
  (PF.hasRewarded()?`<div class="card"><b class="ib">${ico('coin')}${esc(t('adCoins'))}</b><p>${esc(t('adCoinsDesc',{n:CFG.rewardedDailyLimit}))}</p><button class="btn sm ghost" data-k="r">${ico('tv')}${esc(t('watch'))}</button></div>`:'')}
 $('#sgrid').innerHTML=h;
 $('#snote').textContent=tab==='paket'?(PF.demo?t('demoNote'):PF.iapAvailable()?'':t('iapWeb')):(PF.iapAvailable()||PF.demo?t('shopNote'):t('shopNoteWeb'));
 $('#sRestore').hidden=!(tab==='paket'&&PF.native);
 requestAnimationFrame(()=>{$$('#sgrid canvas').forEach(c=>{const w=c.clientWidth,h=c.clientHeight;if(!w)return;c.width=w*DPR;c.height=h*DPR;c._w=w;c._h=h});if(!shopRAF)shopRAF=requestAnimationFrame(shopAnim)})}
function shopAnim(now){if($('#shop').hidden){shopRAF=0;return}const tt=now/1000;$$('#sgrid canvas').forEach(c=>{if(c._w)preview(c,tt)});shopRAF=requestAnimationFrame(shopAnim)}
function preview(cv2,tt){const x=cv2.getContext('2d'),w=cv2._w,h=cv2._h,k=cv2.dataset.pk,id=cv2.dataset.pid;x.setTransform(DPR,0,0,DPR,0,0);x.clearRect(0,0,w,h);
 if(k==='archer'||k==='bundle'){const th=TH(),g=x.createLinearGradient(0,0,0,h);th.sky.forEach((cc,i)=>g.addColorStop(i/3,cc));x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle=th.hills[2];x.fillRect(0,h*.88,w,h);
  const list=k==='bundle'?SKINS.ARCHERS.filter(a=>a.cur==='iap'):[itemOf('archer',id)],kk=h/(k==='bundle'?240:215);
  list.forEach((sk,i)=>{const cx=k==='bundle'?w*(.17+i*.22):w*.42,cy=h*.88-95*kk;SKINS.drawArcher(x,{x:cx,y:cy,k:kk,t:tt+i,d:.85,nx:24-44*.85,sk,A:AR()});x.save();x.translate(cx,cy);x.scale(kk,kk);drawArrow(x,24-44*.85+74,0,0,AR(),74);x.restore()});return}
 if(k==='board'){const bd=itemOf('board',id),R=h*.42;x.fillStyle='#0c1420';x.fillRect(0,0,w,h);x.save();x.translate(w/2,h/2);x.fillStyle=bd.edge;x.beginPath();x.arc(3,3,R,0,TAU);x.fill();SKINS.drawBoard(x,bd,R,tt,1,customImg);x.restore();return}
 if(k==='ok'){const A=itemOf('ok',id),sg=x.createLinearGradient(w*.04,0,w*.2,0);sg.addColorStop(0,rgba(A.fl,0));sg.addColorStop(1,rgba(A.fl,.7));x.strokeStyle=sg;x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(w*.04,h/2);x.lineTo(w*.2,h/2);x.stroke();
  if(A.cur==='iap'){x.save();x.globalCompositeOperation='lighter';for(let i=0;i<8;i++){const ph=(tt*.8+i/8)%1;x.fillStyle=rgba(A.fl,(1-ph)*.7);x.beginPath();x.arc(w*.2-ph*w*.18,h/2+Math.sin(tt*4+i)*ph*10,3*(1-ph)+1,0,TAU);x.fill()}x.restore()}
  drawArrow(x,w*.82,h/2,0,A,w*.62,{glow:A.id!=='klasik'});return}
 if(k==='tema'){const th=itemOf('tema',id),g=x.createLinearGradient(0,0,0,h);th.sky.forEach((cc,i)=>g.addColorStop(i/3,cc));x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle=th.sun;x.beginPath();x.arc(w*.65,h*.55,h*.25,0,TAU);x.fill();
  th.hills.forEach((cc,i)=>{x.fillStyle=cc;x.beginPath();x.moveTo(0,h);for(let X=0;X<=w;X+=6)x.lineTo(X,h*(.62+i*.12)-Math.sin(X*.05+i*2+tt*.2)*h*.06);x.lineTo(w,h);x.fill()})}}
$('#sgrid').addEventListener('click',e=>{const b=e.target.closest('button[data-k],button[data-x]');if(!b)return;const k=b.dataset.k,id=b.dataset.id,act=b.dataset.x;Snd.init();
 if(act==='img'){$('#fileImg').click();return}
 if(CAT[k]){const it=itemOf(k,id),c=CAT[k];if(!it)return;
  if(act==='try'){tryItem(k,id);return}
  if(act==='iap'){lastBuy=prodOf(it);ev('purchase_start',{product:lastBuy});PF.buy(lastBuy);return}
  if(act==='buy'){const bal=it.cur==='g'?'gems':'coins';if(S[bal]<it.cost)return nope(b);S[bal]-=it.cost;own(k,id);Snd.buy();vib(20);toast(esc(t('unlocked',{name:c.name(it)})))}
  else Snd.coin();
  if(it.custom&&!customImg){$('#fileImg').click()}
  S[c.sel]=id;if(k==='tema')initAmb()}
 if(k==='st'){lastBuy=CFG.products.starter;ev('purchase_start',{product:lastBuy});PF.buy(lastBuy);return}
 if(k==='b'){lastBuy=CFG.products.bundle;ev('purchase_start',{product:lastBuy});PF.buy(lastBuy);return}
 if(k==='p'){PF.buy(id);return}
 if(k==='n'){PF.buy(CFG.products.noAds);return}
 if(k==='x'){if(S.gems<10)return nope(b);S.gems-=10;S.coins+=1000;Snd.coin();toast(ico('coin')+'+1000')}
 if(k==='r'){adCoins();return}
 save();shopUI()});
$$('.tab').forEach(b=>b.onclick=()=>{tab=b.dataset.t;shopUI();ev('shop_tab',{tab});$('#sgrid').scrollTop=0;$('#shop .panel').scrollTop=0});
$('#sRestore').onclick=async()=>{await PF.restore();toast(esc(t('restored')))};

/* kendi resmin: seçilen görüntü 360 px kare JPEG olarak yalnızca cihazda saklanır */
let customImg=null;
function loadCustom(){if(!S.customImg){customImg=null;return}const im=new Image();im.onload=()=>{customImg=im};im.src=S.customImg}
$('#fileImg').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;const url=URL.createObjectURL(f),im=new Image();
 im.onload=()=>{const s=360,c2=document.createElement('canvas');c2.width=c2.height=s;const x=c2.getContext('2d'),m=Math.min(im.width,im.height);x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,s,s);URL.revokeObjectURL(url);
  customImg=c2;try{S.customImg=c2.toDataURL('image/jpeg',.85)}catch(err){S.customImg=''}save();toast(ico('img')+esc(t('imgSaved')));if(!$('#shop').hidden)shopUI()};
 im.onerror=()=>{URL.revokeObjectURL(url);toast(esc(t('imgError')))};im.src=url});

/* deneme: ödüllü reklamla premium içeriği 1 oyunluğuna kullan */
function tryItem(k,id){PF.rewarded(ok=>{ev('ad_rewarded',{placement:'trial_'+id,ok:ok?1:0});if(!ok){toast(esc(t('adNone')));return}trial={k,id};start();toast(ico('tv')+esc(t('trialStart',{name:CAT[k].name(itemOf(k,id))})))})}

/* satın alma ve reklam olayları */
PF.on('grant',g=>{if(g.tx){if(S.txs.includes(g.tx))return;S.txs.push(g.tx);if(S.txs.length>200)S.txs.shift()}
 if(g.gems){S.gems+=g.gems;Snd.buy();toast(ico('gem')+'+'+g.gems+' · '+esc(t('purchased')))}
 if(g.noAds&&!S.noAds){S.noAds=true;toast(esc(t('purchased')))}
 if(g.item){const fresh=g.item===lastBuy;
  if(g.item===CFG.products.starter){if(!S.starter.done){S.starter.done=true;S.gems+=150;S.coins+=3000;own('archer','samuray')}if(!$('#offer').hidden)show('#menu')}
  else if(g.item===CFG.products.bundle){for(const x of SKINS.ARCHERS)if(x.cur==='iap')own('archer',x.id);for(const x of SKINS.BOARDS)if(x.cur==='iap')own('board',x.id);for(const a of PREM_ARROWS)own('ok',a.id)}
  else{const r=itemByProd(g.item);if(r){own(r[0],r[1].id);if(fresh){S[CAT[r[0]].sel]=r[1].id;if(r[1].custom&&!customImg)setTimeout(()=>$('#fileImg').click(),300)}}}
  if(fresh){ev('purchase_done',{product:g.item});lastBuy=null;Snd.buy();vib([30,40,80]);toast(ico('check')+esc(t('purchased')));if(trial)$('#oTrial').hidden=true}}
 save();money();if(!$('#shop').hidden)shopUI()});
PF.on('iapError',()=>toast(esc(t('purchaseFail'))));
PF.on('products',()=>{if(!$('#shop').hidden)shopUI()});
PF.on('mute',m=>{Snd.duck=m;Snd.vol()});
PF.on('back',()=>{if(!$('#ad').hidden)return;if(G.state==='play'&&!G.paused){pause();return}if(G.paused){resume();return}
 if(!$('#offer').hidden){offerClose();return}if(!$('#notif').hidden){show('#menu');return}if(!$('#xfer').hidden){show('#settings');return}
 for(const s of['#shop','#settings','#missions','#ranks','#ach'])if(!$(s).hidden){show('#menu');return}
 if(!$('#over').hidden){goMenu();return}PF.exitApp()});
PF.on('pause',()=>{pause();save();scheduleNotif()});
PF.on('resume',()=>{});

/* demo reklam ekranı (yalnızca ?demo=1 veya CONFIG.demo) */
let adTimer=null;
PF.on('demoAd',(rew,done)=>{const el=$('#ad'),b=$('#adBtn'),sec=rew?5:3;el.hidden=false;let tm=0;b.textContent=rew?t('skip'):t('wait');b.disabled=!rew;b.className='btn ghost';
 const fin=ok=>{clearInterval(adTimer);el.hidden=true;b.onclick=null;done(ok)};b.onclick=()=>fin(false);
 adTimer=setInterval(()=>{tm+=.1;$('#adProg').style.width=Math.min(100,tm/sec*100)+'%';$('#adCount').textContent=Math.max(0,Math.ceil(sec-tm));
  if(!rew&&tm>=2&&b.disabled){b.disabled=false;b.textContent=t('next')}
  if(tm>=sec){clearInterval(adTimer);b.disabled=false;b.textContent=rew?t('claimReward'):t('cont');b.className=rew?'btn gold':'btn ghost';b.onclick=()=>fin(true)}},100)});

function adCoins(){if(S.adDay!==today()){S.adDay=today();S.adN=0}if(S.adN>=CFG.rewardedDailyLimit){toast(esc(t('adLimit')));return}
 PF.rewarded(ok=>{ev('ad_rewarded',{placement:'coins',ok:ok?1:0});if(!ok){toast(esc(t('adNone')));return}S.adN++;S.coins+=100;save();Snd.coin();toast(ico('coin')+'+100');menuUI();if(!$('#shop').hidden)shopUI()})}
function daily(){if(S.daily===today()){toast(esc(t('dailyLater')));return}S.streak=S.daily===yday()?S.streak+1:1;S.daily=today();
 const c=50+50*Math.min(S.streak,7),g=S.streak%7===0?3:1;S.coins+=c;S.gems+=g;save();Snd.init();Snd.buy();toast(`${esc(t('dailyGot',{d:S.streak}))}: ${ico('coin')}+${c} ${ico('gem')}+${g}`);menuUI();ev('daily_claim',{streak:S.streak});
 if(PF.native&&!S.notifAsked)setTimeout(()=>show('#notif'),900);else scheduleNotif()}

/* görevler */
function missionsUI(){const list=missions();$('#mlist').innerHTML=list.map((m,i)=>{const pct=Math.round(m.p/m.n*100),ready=m.p>=m.n&&!m.c;
 return`<div class="mrow ${m.c?'mdone':''}"><div class="mtxt"><b>${esc(t('m_'+m.k,{n:m.n}))}</b><div class="bar wide"><i style="width:${pct}%"></i></div><small>${m.p} / ${m.n}</small></div>
 <button class="btn sm ${ready?'gold':'ghost'}" data-m="${i}" ${ready?'':'disabled'}>${m.c?esc(t('done')):`${ico('coin')}${m.rw}${m.gem?' '+ico('gem')+m.gem:''}`}</button></div>`}).join('')}
$('#mlist').addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(!b)return;const m=missions()[+b.dataset.m];if(!m||m.c||m.p<m.n)return;ev('mission_claim',{kind:m.k});
 m.c=1;S.coins+=m.rw;S.gems+=m.gem;save();Snd.buy();vib(20);toast(`${ico('coin')}+${m.rw}${m.gem?' '+ico('gem')+'+'+m.gem:''}`);missionsUI();money()});

/* ayarlar */
const VOLS=[['sfxV','sfx','sfx'],['musV','music','music']];
const OPTS=[['vib','vibration'],['slowmo','slowmo'],['shake','shakeOpt'],['notif','notifOpt'],['analytics','analyticsOpt']];
function settingsUI(){$('#olist').innerHTML=VOLS.map(([k,b,l])=>`<label class="opt vol"><span>${esc(t(l))}</span><input type="range" min="0" max="100" step="5" data-v="${k}" data-b="${b}" value="${Math.round((S[b]?S[k]:0)*100)}" style="--p:${Math.round((S[b]?S[k]:0)*100)}%" aria-label="${esc(t(l))}"></label>`).join('')+OPTS.filter(([k])=>k!=='notif'||PF.native).map(([k,l])=>`<label class="opt"><span>${esc(t(l))}</span><input type="checkbox" role="switch" data-o="${k}" ${S[k]?'checked':''}><i aria-hidden="true"></i></label>`).join('')+
 `<label class="opt"><span>${esc(t('language'))}</span><select id="oLang">${Object.entries(I18N.langs).map(([k,v])=>`<option value="${k}" ${I18N.lang===k?'selected':''}>${v}</option>`).join('')}</select></label>`;
 $('#oPriv').hidden=!(PF.native&&PF.privacyRequired);$('#oVer').textContent=`${t('version')} ${CFG.version} (${CFG.build}) · ${PF.env}`;
 $('#oReset').dataset.arm='';$('#oReset').textContent=t('reset')}
$('#olist').addEventListener('input',e=>{const k=e.target.dataset.v;if(!k)return;const v=+e.target.value/100;S[k]=v;S[e.target.dataset.b]=v>0;e.target.style.setProperty('--p',e.target.value+'%');Snd.init();Snd.vol()});
$('#olist').addEventListener('change',async e=>{if(e.target.dataset.v){save();if(e.target.dataset.v==='sfxV')Snd.coin();return}const o=e.target.dataset.o;
 if(o==='notif'){if(e.target.checked){const ok=await PF.notifyAsk();S.notif=ok;S.notifAsked=true;e.target.checked=ok;if(!ok)toast(esc(t('notifDenied')))}else S.notif=false;save();scheduleNotif();return}
 if(o==='analytics'){S.analytics=e.target.checked;save();PF.setAnalytics(S.analytics);return}
 if(o){S[o]=e.target.checked;save();Snd.init();Snd.vol();if(o==='vib'&&S.vib)vib(30);return}
 if(e.target.id==='oLang'){S.lang=e.target.value;I18N.set(S.lang);save();applyI18n();settingsUI()}});
$('#oPriv').onclick=()=>PF.privacyOptions();
$('#oXfer').onclick=()=>{xferMode('');show('#xfer')};
$('#oReset').onclick=()=>{const b=$('#oReset');if(!b.dataset.arm){b.dataset.arm='1';b.textContent=t('resetConfirm');return}
 const keep={lang:S.lang,sfx:S.sfx,music:S.music,sfxV:S.sfxV,musV:S.musV,vib:S.vib,noAds:S.noAds,txs:S.txs};S=Object.assign(JSON.parse(JSON.stringify(DEF)),keep);save();toast(esc(t('resetDone')));initAmb();show('#menu')};

/* bildirimler: günlük ödül hatırlatması (19:00) + 3 gün sonra geri çağırma */
function at19(daysAhead){const d=new Date();d.setDate(d.getDate()+daysAhead);d.setHours(19,0,0,0);return d}
function scheduleNotif(){if(!PF.native)return;if(!S.notif){PF.notifySchedule([]);return}
 const first=S.daily===today()||new Date().getHours()>=19?at19(1):at19(0);
 PF.notifySchedule([{id:1,at:first,title:'VORTARC',body:t('notifDaily',{d:(S.daily===today()||S.daily===yday()?S.streak:0)+1})},{id:2,at:at19(3),title:'VORTARC',body:t('notifCome')}])}
$('#nYes').onclick=async()=>{S.notifAsked=true;const ok=await PF.notifyAsk();S.notif=ok;save();ev('notif_permission',{granted:ok?1:0});show('#menu');scheduleNotif();if(ok)toast(ico('check')+esc(t('notifOn')))};
$('#nNo').onclick=()=>{S.notifAsked=true;save();ev('notif_permission',{granted:0,skipped:1});show('#menu')};

/* ilerleme aktarım kodu (sunucu gerektirmez; satın alımlar Google Play'den ayrıca geri yüklenir) */
const XSALT='vortarc-xfer-v1';
const fnv=str=>{let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
const b64e=str=>btoa(unescape(encodeURIComponent(str))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64d=str=>decodeURIComponent(escape(atob(str.replace(/-/g,'+').replace(/_/g,'/'))));
const freeOnly=(list,k)=>list.filter(id=>{const x=itemOf(k,id);return x&&x.cur!=='iap'});
function exportCode(){const d={v:1,c:S.coins,g:S.gems,b:S.best,r:S.rank,gm:S.games,sk:S.streak,dy:S.daily,st:S.st,ach:S.ach,
  a:freeOnly(S.archers,'archer'),bo:freeOnly(S.boards,'board'),ar:freeOnly(S.arrows,'ok'),th:S.themes,sel:[S.archer,S.board,S.arrow,S.theme]};
 const j=JSON.stringify(d);return'VTC1-'+b64e(j)+'-'+fnv(j+XSALT)}
function importCode(code){const m=/^VTC1-([A-Za-z0-9_-]+)-([a-z0-9]+)$/.exec(code.replace(/\s+/g,''));if(!m)return false;let j;try{j=b64d(m[1])}catch(e){return false}if(fnv(j+XSALT)!==m[2])return false;
 let d;try{d=JSON.parse(j)}catch(e){return false}if(!d||d.v!==1)return false;const num=v=>Math.max(0,Math.floor(+v||0));
 Object.assign(S,{coins:num(d.c),gems:num(d.g),best:num(d.b),rank:Math.min(RANKS.length-1,num(d.r)),games:num(d.gm),streak:num(d.sk),daily:String(d.dy||''),st:d.st&&typeof d.st==='object'?d.st:{},ach:Array.isArray(d.ach)?d.ach.map(String):[],ftue:false});
 const merge=(k,arr,list)=>{for(const id of(Array.isArray(arr)?arr:[]))if(list().some(x=>x.id===id)&&!S[k].includes(id))S[k].push(id)};
 merge('archers',d.a,()=>SKINS.ARCHERS);merge('boards',d.bo,()=>SKINS.BOARDS);merge('arrows',d.ar,()=>ARROWS);merge('themes',d.th,()=>THEMES);
 const [sa,sb,sr,stt]=Array.isArray(d.sel)?d.sel:[];if(S.archers.includes(sa))S.archer=sa;if(S.boards.includes(sb))S.board=sb;if(S.arrows.includes(sr))S.arrow=sr;if(S.themes.includes(stt))S.theme=stt;
 save();initAmb();return true}
function xferMode(m){$('#xOut').hidden=m!=='out';$('#xIn').hidden=m!=='in';$('#xLoad').dataset.arm='';$('#xLoad').textContent=t('xferLoad');if(m==='out')$('#xCode').value=exportCode();if(m==='in')$('#xPaste').value=''}
$('#xMake').onclick=()=>{xferMode('out');ev('transfer_export',{})};
$('#xEnter').onclick=()=>xferMode('in');
$('#xCopy').onclick=async()=>{const ok=await PF.copy($('#xCode').value);if(!ok){$('#xCode').select()}toast(esc(t(ok?'xferCopied':'xferSelect')))};
$('#xLoad').onclick=()=>{const b=$('#xLoad'),code=$('#xPaste').value.trim();if(!code)return;if(!b.dataset.arm){b.dataset.arm='1';b.textContent=t('xferConfirm');return}
 if(importCode(code)){toast(ico('check')+esc(t('xferOk')));ev('transfer_import',{ok:1});show('#menu')}else{toast(esc(t('xferBad')));ev('transfer_import',{ok:0});b.dataset.arm='';b.textContent=t('xferLoad')}};
$('#xBack').onclick=()=>show('#settings');

/* başlangıç paketi: belli sayıda oyundan sonra 48 saatlik, bir kerelik teklif */
let offerSeen=false,offerTimer=null;
const OFFER_MS=48*3600e3;
function offerActive(){const st=S.starter;return RC.starter_pack_enabled&&!st.done&&S.games>=RC.starter_pack_after_games&&PF.iapAvailable()&&(!st.t||Date.now()-st.t<OFFER_MS)}
function offerLeft(){return Math.max(0,OFFER_MS-(Date.now()-(S.starter.t||Date.now())))}
const hms=ms=>{const s2=Math.floor(ms/1000),h=Math.floor(s2/3600),m=Math.floor(s2%3600/60),x=s2%60;return`${h}:${String(m).padStart(2,'0')}:${String(x).padStart(2,'0')}`};
function maybeOffer(){if(offerSeen||!offerActive())return;offerSeen=true;if(!S.starter.t){S.starter.t=Date.now();save()}S.starter.n++;save();setTimeout(showOffer,500)}
function showOffer(){const pr=PF.price(CFG.products.starter)||(PF.demo?'₺19,99':null);$('#offBuy').textContent=pr||t('inApp');$('#offBuy').disabled=!pr;show('#offer');ev('offer_shown',{offer:'starter',n:S.starter.n});
 const tick=()=>{$('#offLeft').textContent=t('starterLeft',{t:hms(offerLeft())})};tick();clearInterval(offerTimer);offerTimer=setInterval(()=>{if($('#offer').hidden){clearInterval(offerTimer);return}tick()},1000);
 requestAnimationFrame(()=>{const c=$('#offCv'),w=c.clientWidth,h=c.clientHeight;c.width=w*DPR;c.height=h*DPR;c._w=w;c._h=h;c.dataset.pk='archer';c.dataset.pid='samuray';(function an(n){if($('#offer').hidden)return;preview(c,n/1000);requestAnimationFrame(an)})(performance.now())})}
function offerClose(){show('#menu')}
$('#offBuy').onclick=()=>{lastBuy=CFG.products.starter;ev('purchase_start',{product:lastBuy});PF.buy(lastBuy)};
$('#offLater').onclick=offerClose;

/* düğmeler */
function goMenu(){trial=null;Snd.init();Snd.mode('menu');setTimeout(maybeOffer,300);G.state='menu';G.paused=false;G.cine=null;cam.z=1;T.stuck=[];T.alive=true;$('#pause').hidden=true;$('#hud').hidden=true;show('#menu');PF.gameplay(false)}
$('#play').onclick=()=>{Snd.init();startRun()};
$('#bShop').onclick=()=>{Snd.init();show('#shop');shopUI();ev('shop_open',{tab})};
$('#bMis').onclick=()=>{Snd.init();show('#missions')};
$('#bAch').onclick=()=>{Snd.init();show('#ach')};
$('#bRank').onclick=()=>{Snd.init();show('#ranks')};
function ranksUI(){$('#rlist').innerHTML=RANKS.map((x,i)=>{const own=i<=S.rank;return`<div class="rrow ${own?'':'locked'} ${i===S.rank?'cur':''}">${rankBadge(i)}<span class="rmeta">${esc(t('rankNeed',{n:x.at}))}${x.gem?` · ${ico('gem')}${x.gem}`:''}</span></div>`}).join('')}
$('#bSet').onclick=()=>{Snd.init();show('#settings')};
$$('.back').forEach(b=>b.onclick=()=>show('#menu'));
$('#bDaily').onclick=daily;$('#bAd').onclick=()=>{Snd.init();adCoins()};
$('#oRevAd').onclick=()=>PF.rewarded(ok=>{ev('ad_rewarded',{placement:'revive',ok:ok?1:0});ok?revive():toast(esc(t('adNone')))});
$('#oRevGem').onclick=()=>{if(S.gems<5)return nope($('#oRevGem'));S.gems-=5;save();revive()};
$('#oDbl').onclick=()=>PF.rewarded(ok=>{if(!ok)return toast(esc(t('adNone')));S.coins+=G.run;G.doubled=true;$('#fCoins').textContent=G.run*2;$('#oDbl').disabled=true;save();Snd.coin();toast(ico('coin')+'+'+G.run)});
$('#oAgain').onclick=()=>startRun();
$('#oTrial').onclick=()=>{if(!trial)return;lastBuy=prodOf(itemOf(trial.k,trial.id));PF.buy(lastBuy)};
$('#oHome').onclick=goMenu;
$('#bPause').onclick=e=>{e.stopPropagation();pause()};
$('#pResume').onclick=resume;$('#pQuit').onclick=goMenu;

document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button,.tab')){Snd.init();Snd.tap()}},true);
cv.addEventListener('pointerdown',e=>{e.preventDefault();Snd.init();shoot()});
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){if(G.state==='play'&&!G.paused){e.preventDefault();shoot()}else if(G.state==='menu'&&!$('#menu').hidden&&document.activeElement===document.body){e.preventDefault();startRun()}}
 if(e.code==='Escape'||e.code==='KeyP'){if(G.state==='play')G.paused?resume():pause()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();save();Snd.c&&Snd.c.suspend()}else if(!G.paused&&Snd.c)Snd.c.resume()});

/* açılış */
if(new URLSearchParams(location.search).has('dev'))window.__vortarc={G,T,L,tY,flightT,omega,shoot,get reload(){return reload},S:()=>S,show,Snd,tryItem:(k,id)=>{trial={k,id};start()}};
loadCustom();applyRC();applyI18n();resize();T.phase=0;T.y=tY(0);show('#menu');requestAnimationFrame(loop);
PF.init().then(async()=>{
 if(PF.native&&!localStorage.getItem(SAVE_KEY)){const v=await PF.restoreKey(SAVE_KEY);if(v){try{localStorage.setItem(SAVE_KEY,v)}catch(e){}S=load();I18N.set(S.lang||I18N.detect());applyI18n();loadCustom();initAmb()}}
 PF.setAnalytics(S.analytics);RC=await PF.remoteConfig(CFG.remote);applyRC();
 menuUI();PF.loaded();scheduleNotif();ev('app_open',{env:PF.env,games:S.games});setTimeout(maybeOffer,1200)});
if('serviceWorker'in navigator&&location.protocol==='https:'&&PF.env==='web'){navigator.serviceWorker.register('sw.js').catch(()=>{})}
}
