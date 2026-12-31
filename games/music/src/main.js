const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const NOTES=[['도',261.63,'#ff4b4b'],['레',293.66,'#ff962e'],['미',329.63,'#ffd23a','#3a2c00'],['파',349.23,'#3cc35a'],['솔',392,'#2eaef0'],['라',440,'#3d5af1'],['시',493.88,'#a04cf0'],['도',523.25,'#ff5fa8']].map(a=>({n:a[0],f:a[1],c:a[2],k:a[3]||'#fff'}));
/* 악보 적는 법: 1~8 = 도레미파솔라시도, 0 = 쉼표. 뒤에 ' 반 박, . 한 박 반, - 두 박, -- 세 박, --- 네 박. | 는 마디 */
const SONGS=[
 {t:'작은 별',s:'프랑스 노래',e:'2b50',lv:1,b:4,m:'1 1 5 5|6 6 5-|4 4 3 3|2 2 1-|5 5 4 4|3 3 2-|5 5 4 4|3 3 2-|1 1 5 5|6 6 5-|4 4 3 3|2 2 1-'},
 {t:'비행기',s:'미국 노래',e:'2708-fe0f',lv:1,b:4,m:"3. 2' 1 2|3 3 3-|2 2 2-|3 3 3-|3. 2' 1 2|3 3 3-|2 2 3. 2'|1---"},
 {t:'나비야',s:'독일 노래',e:'1f98b',lv:1,b:4,m:'5 3 3-|4 2 2-|1 2 3 4|5 5 5-|5 3 3 3|4 2 2 2|1 3 5 5|3 3 3-|2 2 2 2|2 3 4-|3 3 3 3|3 4 5-|5 3 3-|4 2 2-|1 3 5 5|3 3 3-'},
 {t:'런던 다리',s:'영국 노래',e:'1f309',lv:1,b:4,m:"5. 6' 5 4|3 4 5-|2 3 4-|3 4 5-|5. 6' 5 4|3 4 5-|2- 5-|3 1--"},
 {t:'환희의 송가',s:'베토벤',e:'1f33b',lv:2,b:4,m:"3 3 4 5|5 4 3 2|1 1 2 3|3. 2' 2-|3 3 4 5|5 4 3 2|1 1 2 3|2. 1' 1-"},
 {t:'징글벨',s:'피어폰트',e:'1f514',lv:2,b:4,m:"3 3 3-|3 3 3-|3 5 1. 2'|3---|4 4 4. 4'|4 3 3 3' 3'|3 2 2 3|2- 5-|3 3 3-|3 3 3-|3 5 1. 2'|3---|4 4 4. 4'|4 3 3 3' 3'|5 5 4 2|1---"},
 {t:'성자의 행진',s:'미국 노래',e:'1f3ba',lv:2,b:4,m:'0 1 3 4|5---|0 1 3 4|5---|0 1 3 4|5- 3-|1- 3-|2---|0 3 3 2|1-- 1|3- 5 5|4---|0 0 3 4|5- 3-|1- 2-|1---'},
 {t:'오, 수재너',s:'포스터',e:'1fa95',lv:3,b:4,m:"0-- 1' 2'|3 5 5. 6'|5 3 1. 2'|3 3 2 1|2-- 1' 2'|3 5 5. 6'|5 3 1. 2'|3 3 2 2|1---|4- 4-|6 6- 6|5 5 3 1|2-- 1' 2'|3 5 5. 6'|5 3 1. 2'|3 3 2 2|1---"},
 {t:'신세계 교향곡',s:'드보르자크',e:'1f304',lv:2,b:4,bpm:72,m:"3. 5' 5-|3. 2' 1-|2. 3' 5. 3'|2---|3. 5' 5-|3. 2' 1-|2. 3' 2. 1'|1---"},
 {t:'아리랑',s:'우리나라 민요',e:'26f0-fe0f',lv:3,b:3,m:"1. 2' 1' 2'|4. 5' 4' 5'|6 5' 6' 4' 2'|1. 2' 1' 2'|4. 5' 4' 5'|6' 5' 4' 2' 1' 2'|4. 5' 4|4--|8- 8|8 6 5|6 5' 6' 4' 2'|1. 2' 1' 2'|4. 5' 4' 5'|6' 5' 4' 2' 1' 2'|4. 5' 4|4--"},
 {t:'캉캉',s:'오펜바흐',e:'1f483',lv:3,b:2,bpm:104,m:"1-|2' 4' 3' 2'|5 5|5' 6' 3' 4'|2 2|2' 4' 3' 2'|1' 8' 7' 6'|5' 4' 3' 2'|1-|2' 4' 3' 2'|5 5|5' 6' 3' 4'|2 2|2' 4' 3' 2'|1' 5' 2' 3'|1 0"}
];
const D={"'":.5,'':1,'.':1.5,'-':2,'--':3,'---':4};
function parse(m,b){let beat=0;const o=[];m.split('|').forEach((x,i)=>{let q=0;x.trim().split(/\s+/).forEach(k=>{const d=D[k.slice(1)];o.push({p:+k[0]-1,d,t:beat+q});q+=d});if(q!==b)console.error('박자',m,i,q);beat+=b});return o}
SONGS.forEach(s=>s.N=parse(s.m,s.b));
const MINE={t:'내 악보',s:'내가 만든 노래',e:'270f-fe0f',b:4,N:[],mine:1};

/* 소리 */
let on=true;
const talk=(t,done)=>{const ss=window.speechSynthesis;let end=0;const fin=()=>{if(!end){end=1;done&&setTimeout(done,150)}};if(!ss||!on){fin();return}ss.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';u.rate=.9;u.onend=u.onerror=fin;ss.speak(u);setTimeout(fin,1500+t.length*260)};
const hush=()=>{try{speechSynthesis.cancel()}catch(e){}};
const snd=(p,d)=>{if(on)playNote(S.inst,p,Math.max(.25,d))};
function tick(hi){if(!on)return;audio();const t=AC.currentTime+.005,o=O('sine',hi?1320:880,t),g=G(0);pluck(g,t,.12,.07);o.connect(g);g.connect(MASTER);o.start(t);o.stop(t+.1)}

/* 악보 그리기 */
function staff(song,from,to,W,o={}){ // from~to 박. 한 줄 악보
  const sp=16,top=34,yb=top+sp*4,L=o.mini?10:86,R=W-14,H=o.mini?130:164,mw=(R-L)*song.b/(to-from),pd=o.mini?16:28,x=t=>{const k=Math.floor((t-from)/song.b+1e-6);return L+k*mw+pd+(t-from-k*song.b)/song.b*(mw-pd)},y=p=>yb-(p-2)*sp/2;
  let s='';for(let i=0;i<5;i++)s+=`<path d="M8 ${top+i*sp}H${R}" stroke="#8fa6bd" stroke-width="1.6"/>`;
  if(!o.mini){s+=`<path d="${GL.clef}" transform="translate(16 ${yb-sp})" fill="#17345a"/>`;if(from===0)s+=`<g font-size="37" font-weight="800" fill="#17345a" text-anchor="middle"><text x="77" y="${top+29}">${song.b}</text><text x="77" y="${top+62}">4</text></g>`}
  const last=song.N.length?Math.ceil((song.N.at(-1).t+song.N.at(-1).d)/song.b)*song.b:0;
  for(let t=from+song.b;t<=to&&t<=Math.max(last,song.b);t+=song.b){const X=L+(t-from)/song.b*mw,e=t===last&&!o.open;s+=`<path d="M${X-(e?7:0)} ${top}V${yb}" stroke="#17345a" stroke-width="2.2"/>`+(e?`<path d="M${X} ${top}V${yb}" stroke="#17345a" stroke-width="6"/>`:'')}
  song.N.forEach((n,i)=>{if(n.t<from||n.t>=to)return;const X=x(n.t);
    if(n.p<0){const r=n.d===.5?GL.r5:n.d<2?GL.r1:n.d<4?GL.r2:GL.r4;s+=`<g data-i="${i}"><path d="${r}" transform="translate(${X-8} ${top+sp*2})" fill="#17345a"/>${n.d===1.5||n.d===3?`<circle cx="${X+24}" cy="${top+sp*1.5}" r="4" fill="#17345a"/>`:''}</g>`;return}
    const Y=y(n.p),c=NOTES[n.p],hol=n.d>=2,up=n.p<6,sx=up?X+11:X-11;
    s+=`<g class="n" data-i="${i}"><circle class="halo" cx="${X}" cy="${Y}" r="21" fill="#ffd23f" opacity="0"/>`;
    if(n.p===0)s+=`<path d="M${X-20} ${Y}H${X+20}" stroke="#17345a" stroke-width="2"/>`;
    if(n.d<4)s+=`<path d="M${sx} ${Y}V${Y+(up?-50:50)}" stroke="#17345a" stroke-width="3"/>`;
    if(n.d===.5)s+=`<path d="${up?GL.fu:GL.fd}" transform="translate(${sx-1} ${Y+(up?-50:50)})" fill="#17345a"/>`;
    s+=`<ellipse cx="${X}" cy="${Y}" rx="12.500" ry="9" transform="rotate(-18 ${X} ${Y})" fill="${hol?'#fff':c.c}" stroke="${hol?c.c:'#17345a'}" stroke-width="${hol?5:1.6}"/>`;
    if(n.d===1.5||n.d===3)s+=`<circle cx="${X+21}" cy="${Y-(n.p%2?0:5)}" r="4" fill="#17345a"/>`;
    if(!o.mini)s+=`<circle cx="${X}" cy="146" r="16.500" fill="${c.c}"/><text x="${X}" y="153" text-anchor="middle" font-size="20" font-weight="800" fill="${c.k}">${c.n}</text>`;
    s+='</g>'});
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`}

/* 물방울 친구 (이름은 저장하지 않아요) */
const TEAM=[['하늘','#4aa8ea'],['분홍','#f79ac4'],['초록','#5fce86'],['보라','#a786f0'],['주황','#ff9d4d'],['하양','#f4f8fc']],NICK=TEAM.map(a=>a[0]);
const drop=i=>`<svg viewBox="0 0 60 72" aria-hidden="true"><path d="M30 2C38 18 55 28 55 46a25 24 0 0 1-50 0C5 28 22 18 30 2Z" fill="${TEAM[i][1]}" stroke="#17345a" stroke-width="2.5"/><path d="M12.500 27Q30 35 47.500 27L51.500 34Q30 43 8.500 34Z" fill="#ffcf33" stroke="#17345a" stroke-width="1.500"/><ellipse cx="21" cy="47" rx="3.600" ry="4.600" fill="#0a0d14"/><ellipse cx="39" cy="47" rx="3.600" ry="4.600" fill="#0a0d14"/><path d="M23 54Q30 56 37 54Q36 64 30 64T23 54Z" fill="#5c1420"/></svg>`;
const LV=[['쉬움','큰 단추 하나만 눌러요'],['보통','빛나는 건반을 눌러요'],['어려움','박자에 맞춰 눌러요']],SPD=[['느리게',.7],['보통',1],['빠르게',1.3]];
const S={song:SONGS[0],team:[0],inst:'piano',lv:0,spd:0};let P=null,raf=0;
const scr=id=>{$$('.scr').forEach(e=>e.classList.toggle('hide',e.id!==id));quiet();$('#back').classList.toggle('hide',id==='pick'||id==='hear');$('#listen').classList.toggle('hide',!['set','play','make'].includes(id));$('#spd').classList.toggle('hide',id!=='play');$('#turn').classList.toggle('hide',id!=='play');$('#ttl').textContent=id==='pick'||id==='hear'?'무지개 연주회':S.song.t};

/* 악기 소리 듣기 코너: 고르면 소리가 나고, 직접 눌러 보고, 듣고 맞혀요 */
const HEAR=[...INST.slice(0,3),['drum','드럼'],...INST.slice(3)],ABOUT={piano:'건반을 눌러 소리를 내요.',guitar:'줄을 손가락으로 튕겨 소리를 내요.',violin:'활로 줄을 문질러 소리를 내요.',drum:'북을 채로 두드려 소리를 내요.',ocarina:'구멍을 막고 입으로 불어 소리를 내요.',harmonica:'입으로 불거나 들이마셔 소리를 내요.',glock:'쇠막대를 채로 두드려 소리를 내요.',kalimba:'쇠막대를 엄지손가락으로 튕겨 소리를 내요.'},DRUM=[['큰북','#e8553b'],['작은북','#2e6fd8'],['심벌','#ffc93a'],['탐탐','#3cc35a']];
const nameOf=k=>HEAR.find(a=>a[0]===k)[1];let hi='piano',hq=null,qn=3,stars=0,demoT=[];
function quiet(){demoT.forEach(clearTimeout);demoT=[];$$('.ring').forEach(e=>e.classList.remove('ring'))}
/* 짧은 가락을 들려줘요 */
function demo(k,el){quiet();if(!on)return;const D=k==='drum'?[[0,0],[1,.25],[0,.5],[1,.75],[0,1],[0,1.25],[1,1.5],[3,1.75],[2,2]]:[[0,0],[2,.3],[4,.6],[7,.9],[4,1.35],[2,1.65],[0,1.95]];if(el)el.classList.add('ring');const keys=hq?[]:$$('#hk .key');D.forEach(([n,t])=>demoT.push(setTimeout(()=>{k==='drum'?playDrum(n):playNote(k,n,.4);if(keys[n])hit(keys[n])},t*1000)));demoT.push(setTimeout(()=>el&&el.classList.remove('ring'),2700))}
function hearGrid(){$('#hg').innerHTML=HEAR.map(a=>`<button type="button" class="ic${a[0]===hi&&!hq?' on':''}" data-k="${a[0]}" aria-pressed="${a[0]===hi&&!hq}">${SVG[a[0]]}${a[1]}</button>`).join('')}
$('#hg').onclick=e=>{const b=e.target.closest('.ic');if(!b)return;hi=b.dataset.k;hq=null;hearGrid();hearOne(true)};
function hearOne(play){const dr=hi==='drum';$('#hp').innerHTML=`<div class="hh"><span id="hs">${SVG[hi]}</span><div><b>${nameOf(hi)}</b><p>${ABOUT[hi]}</p></div></div><div class="hb"><button type="button" class="go" id="hd">소리 듣기</button><button type="button" class="pill" id="hz">듣고 맞히기</button>${dr?'':'<button type="button" class="pill" id="hu">이 악기로 연주하기</button>'}</div><div id="hk"${dr?' class="drum"':''}></div>`;
  if(dr)DRUM.forEach((d,i)=>{const b=document.createElement('button');b.type='button';b.className='key';b.style.setProperty('--c',d[1]);b.textContent=d[0];const f=()=>{quiet();if(on)playDrum(i);hit(b)};b.addEventListener('pointerdown',e=>{e.preventDefault();f()});b.addEventListener('click',e=>{if(e.detail===0)f()});$('#hk').append(b)});
  else pad($('#hk'),i=>{quiet();hush();if(on)playNote(hi,i,.6);hit($$('#hk .key')[i])});
  $('#hd').onclick=()=>{hush();demo(hi,$('#hs'))};$('#hz').onclick=()=>quiz();if($('#hu'))$('#hu').onclick=()=>{S.inst=hi;mark();scr('pick');talk(nameOf(hi)+'로 연주해요. 악보를 고르세요.')};
  if(play){const k=hi;quiet();talk(nameOf(k)+'. '+ABOUT[k],()=>{if(hi===k&&!hq&&!$('#hear').classList.contains('hide'))demo(k,$('#hs'))})}}
function quiz(){quiet();hush();const last=hq&&hq.a;let a;do a=HEAR[Math.floor(Math.random()*HEAR.length)][0];while(a===last);const mix=l=>l.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]),ch=mix([a,...mix(HEAR.map(x=>x[0]).filter(x=>x!==a)).slice(0,qn-1)]);const q=hq={a,ok:0};hearGrid();
  $('#hp').innerHTML=`<div class="qz"><h2 id="qt">어떤 악기 소리일까요?</h2><button type="button" class="go" id="qp">소리 듣기</button><div class="qc">${ch.map(k=>`<button type="button" class="ic" data-k="${k}">${SVG[k]}${nameOf(k)}</button>`).join('')}</div><div class="qs">${`<img src="${EM['1f31f']}" alt="">`.repeat(Math.min(stars,10))}</div><div class="hb">${[2,3,4].map(n=>`<button type="button" class="pill" data-n="${n}" aria-pressed="${n===qn}"${n===qn?' style="background:#ffd23f"':''}>보기 ${n}개</button>`).join('')}<button type="button" class="pill" id="qb">그만하기</button></div></div>`;
  $('#qp').onclick=()=>{if(q.ok)quiz();else{hush();demo(a,$('#qp'))}};$('#qb').onclick=()=>{hq=null;hearGrid();hearOne()};$$('#hp [data-n]').forEach(b=>b.onclick=()=>{qn=+b.dataset.n;quiz()});
  $$('.qc .ic').forEach(b=>b.onclick=()=>{if(q.ok||b.classList.contains('no'))return;const again=()=>{if(hq===q&&!q.ok)demo(a,$('#qp'))};if(b.dataset.k===a){q.ok=1;stars++;quiet();b.classList.add('ok');$('#qt').textContent=`맞았어요! ${nameOf(a)} 소리예요.`;$('.qs').innerHTML=`<img src="${EM['1f31f']}" alt="">`.repeat(Math.min(stars,10));if(on)[0,2,4,7].forEach((n,i)=>setTimeout(()=>playNote('glock',n,.4),i*120));$('#qp').disabled=true;$('#qp').textContent='다음 문제';setTimeout(()=>{if(hq===q)talk($('#qt').textContent,()=>{if(hq===q)$('#qp').disabled=false})},650)}else{b.classList.add('no');quiet();$('#qt').textContent='다시 들어 볼까요?';talk(nameOf(b.dataset.k)+' 소리가 아니에요. 다시 들어 봐요.',again)}});
  talk('어떤 악기 소리일까요?',()=>{if(hq===q&&!q.ok&&!$('#hear').classList.contains('hide'))demo(a,$('#qp'))})}
$$('.cor .pill').forEach(b=>b.onclick=()=>{const g=b.dataset.go;hush();hq=null;scr(g);if(g==='hear'){hearGrid();hearOne();talk('악기를 누르면 소리가 나요.')}else talk('연주할 악보를 고르세요.')});

/* 1. 악보 고르기 */
const ALL=[...SONGS,MINE];
$('#songs').innerHTML=ALL.map((s,i)=>`<button type="button" class="song" data-i="${i}"><img src="${EM[s.e]}" alt=""><span><b>${s.t}</b><small>${s.s}</small></span>${s.mine?staff({b:4,N:parse('1 3 5 8|8 5 3 1',4)},0,8,430,{mini:1,open:1}):staff(s,s.t==='오, 수재너'||s.t==='성자의 행진'?s.b*(s.t[0]==='오'?1:0):0,s.b*(s.b<4?3:2)+(s.t[0]==='오'?4:0),430,{mini:1,open:1})}</button>`).join('');
$('#songs').onclick=e=>{const b=e.target.closest('.song');if(!b)return;S.song=ALL[+b.dataset.i];if(S.song.mine){scr('make');drawMine();talk('건반을 눌러 내 악보를 만들어요.');return}toSet()};
function toSet(){stop();scr('set');talk(S.song.t+'. 함께할 친구와 악기를 고르고, 연주 시작을 누르세요.')}

/* 2. 준비 */
function team(){$('#cnt').textContent=S.team.length+'명';$$('.mem').forEach((m,i)=>{m.classList.toggle('on',S.team.includes(i));m.firstChild.setAttribute('aria-pressed',S.team.includes(i))})}
TEAM.forEach((t,i)=>{const d=document.createElement('div');d.className='mem';const b=document.createElement('button');b.type='button';b.innerHTML=drop(i);b.setAttribute('aria-label',t[0]);const n=document.createElement('input');n.value=t[0];n.maxLength=6;n.autocomplete='off';n.spellcheck=false;n.enterKeyHint='done';n.setAttribute('aria-label',t[0]+' 이름 고치기');
  b.onclick=()=>{if(S.team.includes(i)){if(S.team.length>1)S.team=S.team.filter(x=>x!==i)}else S.team=[...S.team,i].sort();team()};
  n.onfocus=()=>n.select();n.oninput=()=>NICK[i]=n.value.trim()||t[0];n.onblur=()=>n.value=NICK[i];n.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)n.blur()};d.append(b,n);$('#team').append(d)});team();
$('#insts').innerHTML=INST.map(a=>`<button type="button" class="opt" data-k="${a[0]}">${SVG[a[0]]}${a[1]}</button>`).join('');
$('#lvs').innerHTML=LV.map((a,i)=>`<button type="button" class="opt" data-k="${i}">${a[0]}<small>${a[1]}</small></button>`).join('');
const mark=()=>{$$('#insts .opt').forEach(b=>{const v=b.dataset.k===S.inst;b.classList.toggle('on',v);b.setAttribute('aria-pressed',v)});$$('#lvs .opt').forEach(b=>{const v=+b.dataset.k===S.lv;b.classList.toggle('on',v);b.setAttribute('aria-pressed',v)});$$('#spd .pill').forEach((b,i)=>b.setAttribute('aria-pressed',i===S.spd))};
$('#insts').onclick=e=>{const b=e.target.closest('.opt');if(!b)return;S.inst=b.dataset.k;mark();hush();[0,2,4].forEach((p,i)=>setTimeout(()=>snd(p,.3),i*230))};
$('#lvs').onclick=e=>{const b=e.target.closest('.opt');if(!b)return;S.lv=+b.dataset.k;mark();talk(LV[S.lv].join('. '))};
$('#spd').innerHTML=SPD.map((a,i)=>`<button type="button" class="pill" data-i="${i}">${a[0]}</button>`).join('');
$('#spd').onclick=e=>{const b=e.target.closest('.pill');if(!b)return;S.spd=+b.dataset.i;mark()};mark();
$('#go').onclick=()=>begin(S.lv);
$('#listen').onclick=()=>{if(P&&P.mode==='auto'){const f=P.from;stop();f==='make'?scr('make'):toSet();return}if(!S.song.N.length){talk('먼저 건반을 눌러 악보를 만들어요.');return}begin('auto')};

/* 3. 연주 */
function pad(box,cb){box.innerHTML='';NOTES.forEach((n,i)=>{const b=document.createElement('button');b.type='button';b.className='key';b.style.setProperty('--c',n.c);b.style.setProperty('--k',n.k);b.innerHTML=`${n.n}<small>${i+1}</small>`;b.addEventListener('pointerdown',e=>{e.preventDefault();cb(i)});b.addEventListener('click',e=>{if(e.detail===0)cb(i)});box.append(b)})}
pad($('#keys'),press);
$('#one').addEventListener('pointerdown',e=>{e.preventDefault();press(-1)});$('#one').addEventListener('click',e=>{if(e.detail===0)press(-1)});
const hit=e=>{e.classList.remove('hit');void e.offsetWidth;e.classList.add('hit');setTimeout(()=>e.classList.remove('hit'),140)};
const lineBeats=s=>s.b*(s.b===4?4:s.b===3?4:8/s.b*1);
function begin(mode){const from=P?P.from:$('#make').classList.contains('hide')?'set':'make';stop();hush();audio();
  const N=S.song.N.map(n=>({...n,st:0})),end=N.at(-1).t+N.at(-1).d;
  P={mode,from,N,end,i:0,beat:-S.song.b,line:-1,who:-1,fx:[],good:0,last:performance.now(),lastTick:-99,run:mode===2||mode==='auto',wait:0};
  if(mode==='auto')P.beat=-1;
  if(!P.run){P.beat=-.01;skip()}
  scr('play');const wide=innerWidth>innerHeight;wide?$('#ttl').after($('#turn')):$('#mid').append($('#turn'));$('#listen').textContent=mode==='auto'?'그만 듣기':'들어 보기';$('#spd').classList.toggle('hide',!P.run);
  $('#one').classList.toggle('hide',mode!==0);$('#keys').classList.toggle('hide',mode===0);$('#keys').classList.toggle('dim',mode===1);$('#big').textContent='';
  size();sync();P.last=performance.now();raf=requestAnimationFrame(loop)}
function stop(){cancelAnimationFrame(raf);P=null;$('#listen').textContent='들어 보기';hush()}
const cur=()=>P.N[P.i];
function skip(){while(cur()&&cur().p<0)P.i++}
function sync(){const LB=lineBeats(S.song),t=P.run?Math.max(0,P.beat):cur()?cur().t:P.end-.01,l=Math.floor(t/LB);
  if(l!==P.line){P.line=l;const d=(k,el)=>{el.innerHTML=k*LB<P.end?staff(S.song,k*LB,(k+1)*LB,1200):''};d(l,$('#sys1'));d(l+1,$('#sys2'));
    const w=S.team[l%S.team.length];if(w!==P.who){P.who=w;const T=$('#turn');T.innerHTML=drop(w);T.append(P.mode==='auto'?'들어 봐요':NICK[w]);T.classList.remove('pop');void T.offsetWidth;T.classList.add('pop')}size()}
  $$('#staff .halo').forEach(h=>{const i=+h.parentNode.dataset.i,n=P.N[i];h.setAttribute('opacity',P.run?(P.beat>=n.t-.08&&P.beat<n.t+n.d-.08?1:0):i===P.i?1:0)});
  if(!P.run){const n=cur();$$('#keys .key').forEach((k,i)=>k.classList.toggle('next',!!n&&i===n.p));if(P.mode===0&&n){const o=$('#one'),c=NOTES[n.p];o.style.setProperty('--c',c.c);o.style.setProperty('--k',c.k);o.innerHTML=`${c.n}<small>눌러요</small>`}}}
const spark=p=>{for(let i=0;i<12;i++)P.fx.push({p,a:Math.random()*6.3,v:1+Math.random()*2,t:0})};
function press(i){if(!P||P.mode==='auto')return;const b=i<0?$('#one'):$$('#keys .key')[i];hit(b);
  if(P.mode===2){snd(i,.45);let best=null;P.N.forEach(n=>{if(!n.st&&n.p===i&&Math.abs(n.t-P.beat)<.55&&(!best||Math.abs(n.t-P.beat)<Math.abs(best.t-P.beat)))best=n});if(best){best.st=1;P.good++;spark(i)}return}
  const n=cur();if(!n||P.done)return;
  if(i<0||i===n.p){snd(n.p,n.d*.5);n.st=1;P.good++;spark(n.p);P.i++;skip();if(!cur())done();else sync()}else snd(i,.3)}
function done(){if(P.done)return;P.done=1;const q=P;sync();setTimeout(()=>{if(P===q)finish()},900)}
function finish(){const {mode,good,N,from}=P;const all=N.filter(n=>n.p>=0).length;stop();if(mode==='auto'){from==='make'?scr('make'):scr('set');return}
  scr('fin');$('#back').classList.add('hide');const r=good/all,st=mode===2?(r>=.8?3:r>=.45?2:1):3;
  $('#band').innerHTML='';S.team.forEach(i=>{const d=document.createElement('div');d.innerHTML=drop(i);d.append(NICK[i]);$('#band').append(d)});
  $('#ft').textContent='멋진 연주였어요!';$('#stars').innerHTML=[0,1,2].map(i=>`<img src="${EM['1f31f']}" alt="" class="${i<st?'':'off'}">`).join('');
  $('#fp').textContent=mode===2?`음표 ${all}개 가운데 ${good}개를 맞혔어요.`:`${S.song.t}, 끝까지 연주했어요.`;if(on)applause(2.4);setTimeout(()=>{if(!$('#fin').classList.contains('hide'))talk('멋진 연주였어요! '+$('#fp').textContent)},1500)}
$('#again').onclick=()=>begin(S.lv);$('#other').onclick=$('#back').onclick=()=>{stop();scr('pick');talk('연주할 악보를 고르세요.')};

/* 내려오는 음표 */
const cv=$('#cv'),cx=cv.getContext('2d');let W=0,H=0;
function size(){const r=$('#mid').getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
addEventListener('resize',()=>P&&size());
function loop(t){if(!P)return;const dt=Math.min(.1,(t-P.last)/1000);P.last=t;
  if(P.run){P.beat+=dt*(S.song.bpm||90)*SPD[S.spd][1]/60;
    const b=Math.floor(P.beat);if(b!==P.lastTick&&P.beat<P.end){P.lastTick=b;if(P.mode===2){tick(((b%S.song.b)+S.song.b)%S.song.b===0);$('#big').textContent=b<0?-b:''}}
    if(P.mode==='auto')P.N.forEach(n=>{if(!n.st&&n.t<=P.beat){n.st=1;if(n.p>=0){snd(n.p,n.d*60/((S.song.bpm||90)*SPD[S.spd][1])*.9);spark(n.p);hit($$('#keys .key')[n.p])}}});
    sync();if(P.beat>P.end)done()}
  else{const g=cur()?cur().t:P.end;P.beat+=(g-P.beat)*Math.min(1,dt*9)}
  draw(dt);raf=requestAnimationFrame(loop)}
function rr(x,y,w,h,r){cx.beginPath();cx.roundRect(x,y,w,h,Math.min(r,h/2,w/2));cx.fill()}
function draw(dt){const w=W/8,line=H-14,per=H/(H/W>.45?5:3.6);cx.clearRect(0,0,W,H);
  for(let i=0;i<8;i++){cx.fillStyle=i%2?'#ffffff1c':'#ffffff2e';cx.fillRect(i*w,0,w,H)}
  cx.fillStyle='#fff';cx.fillRect(0,line,W,6);
  cx.textAlign='center';cx.textBaseline='middle';
  P.N.forEach((n,i)=>{if(n.p<0||(n.st&&P.mode!=='auto')||n.t+n.d<P.beat-1)return;const y=line-(n.t-P.beat)*per,h=Math.max(per*n.d-8,20);if(y<-10||y-h>H)return;const c=NOTES[n.p],late=P.mode===2&&n.t<P.beat-.55;cx.globalAlpha=late||(P.mode==='auto'&&n.st)?.3:1;
    cx.fillStyle='#17345a55';rr(n.p*w+w*.1,y-h+5,w*.8,h,16);cx.fillStyle=c.c;rr(n.p*w+w*.1,y-h,w*.8,h,16);
    if(!P.run&&i===P.i){cx.strokeStyle='#fff';cx.lineWidth=5;cx.stroke()}
    cx.fillStyle=c.k;cx.font=`400 ${Math.min(w*.3,h*.8,44)}px "Ripple Round","Noto Sans CJK KR",sans-serif`;cx.fillText(c.n,n.p*w+w/2,y-Math.min(h/2,30));cx.globalAlpha=1});
  P.fx=P.fx.filter(f=>(f.t+=dt)<.6);P.fx.forEach(f=>{const r=f.t*f.v*w*.9;cx.globalAlpha=1-f.t/.6;cx.fillStyle=f.v>2?'#ffd23f':'#fff';cx.beginPath();cx.arc(f.p*w+w/2+Math.cos(f.a)*r,line-Math.abs(Math.sin(f.a))*r,W/190,0,7);cx.fill()});cx.globalAlpha=1}

/* 4. 내 악보 만들기 */
let len=1;const LEN=[[.5,'짧게'],[1,'보통'],[2,'길게']];
$('#tools').innerHTML=LEN.map(l=>`<button type="button" class="pill" data-l="${l[0]}">${l[1]}</button>`).join('')+'<button type="button" class="pill" data-a="rest">쉬기</button><button type="button" class="pill" data-a="del">하나 지우기</button><button type="button" class="pill" data-a="clr">모두 지우기</button><button type="button" class="go" data-a="go" style="margin-left:auto;font-size:calc(var(--u)*3)">▶ 연주하러 가기</button>';
function add(p){const N=MINE.N,t=N.length?N.at(-1).t+N.at(-1).d:0;if(t+len>64){talk('악보가 가득 찼어요.');return}N.push({p,d:len,t});if(p>=0)snd(p,len*.5);drawMine();$('#made').scrollTop=1e6}
function drawMine(){const N=MINE.N,e=N.length?N.at(-1).t+N.at(-1).d:0;let h='';for(let k=0;k===0||k<e;k+=16)h+=staff(MINE,k,k+16,1200);$('#made').innerHTML=h;$$('#tools [data-l]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.l===len));$('#tools [data-a=go]').disabled=!N.some(n=>n.p>=0)}
$('#tools').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.l){len=+b.dataset.l;drawMine();return}const a=b.dataset.a;if(a==='rest')add(-1);if(a==='del'){MINE.N.pop();drawMine()}if(a==='clr'){MINE.N=[];drawMine()}if(a==='go')toSet()};
pad($('#mkeys'),i=>{hit($$('#mkeys .key')[i]);add(i)});

/* 자판, 표지, 위쪽 단추 */
addEventListener('keydown',e=>{if(e.repeat||e.target.tagName==='INPUT'||!$('#cover').classList.contains('off'))return;const n='12345678'.indexOf(e.key);
  if(P){if(P.mode===0&&(e.key===' '||e.key==='Enter')){if(document.activeElement.closest?.('header'))return;e.preventDefault();press(-1)}else if(n>=0&&e.key)press(P.mode===0?-1:n)}else if(n>=0&&e.key&&!$('#make').classList.contains('hide'))add(n)});
addEventListener('keyup',e=>{if(P&&e.key===' '&&document.activeElement===$('#one'))e.preventDefault()});
addEventListener('keydown',e=>{const n='12345678'.indexOf(e.key);if(!e.repeat&&e.key&&n>=0&&!$('#hear').classList.contains('hide')&&!hq&&e.target.tagName!=='INPUT'){const b=$$('#hk .key')[n];if(b)b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))}});
$('#start').onclick=()=>{audio();$('#cover').classList.add('off');$('#app').inert=false;talk('연주할 악보를 고르세요.')};
$('#home').onclick=()=>{hush();top.location.href=new URL(document.getElementById('rp-view').dataset.home,location.href).href};
$('#snd').onclick=e=>{on=!on;if(!on){hush();quiet()}e.target.textContent=on?'소리 켜짐':'소리 꺼짐';e.target.setAttribute('aria-pressed',on)};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&P&&P.run){const f=P.from;stop();scr(f)}});
