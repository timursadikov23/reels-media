"use strict";
/* Quiz: телефон ученика. Здесь нет ответов: верный вариант приходит от учителя только после вопроса. */
(async()=>{const $=s=>document.querySelector(s),A=$("#app"),D=new TextDecoder(),PUB={"kty": "EC", "crv": "P-256", "x": "9x_PaVLcAHZSfr7t-L6ZuQmRvHq2T0qFkjLk1UJFQqM", "y": "GXG5J8ojX9sjrHsV56g94hbiMZlNUPThJZuDmO_0j2I"},CH=[["astronaut", "Astronaut"], ["knight", "Knight"], ["pilot", "Pilot"], ["scientist", "Scientist"], ["superhero", "Superhero"], ["robot", "Robot"], ["racer", "Racer"], ["chef", "Chef"], ["doctor", "Doctor"], ["footballer", "Footballer"], ["detective", "Detective"], ["explorer", "Explorer"], ["gamer", "Gamer"], ["firefighter", "Firefighter"], ["artist", "Artist"], ["doppi-boy", "Doppi boy"], ["atlas-girl", "Atlas girl"], ["chess-master", "Chess master"], ["musician", "Musician"], ["fighter", "Fighter"], ["baker", "Baker"], ["climber", "Climber"], ["photographer", "Photographer"], ["engineer", "Engineer"], ["coder", "Coder"], ["polar-explorer", "Polar explorer"], ["samurai", "Samurai"], ["captain", "Captain"], ["cowboy", "Cowboy"], ["alien", "Alien"], ["inventor", "Inventor"], ["snowboarder", "Snowboarder"], ["reporter", "Reporter"], ["king", "King"], ["farmer", "Farmer"], ["gardener", "Gardener"], ["diver", "Diver"], ["orange-robot", "Orange robot"], ["ninja", "Ninja"], ["space-girl", "Space girl"], ["lady-knight", "Lady knight"], ["airline-pilot", "Airline pilot"], ["chemist", "Chemist"], ["masked-hero", "Masked hero"], ["racer-girl", "Racer girl"], ["chef-girl", "Chef girl"], ["doctor-boy", "Doctor boy"], ["football-girl", "Football girl"], ["boxer", "Boxer"], ["taekwondo-girl", "Taekwondo girl"], ["viking", "Viking"], ["rider", "Rider"]],NM="Sadikov";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const IC={ok:"M5 13l4.5 4.5L19 7",x:"M6 6l12 12M18 6L6 18",star:"M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z",clock:"M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",bolt:"M13 2L4.5 13.5H11L10 22l8.5-11.5H12z",arrow:"M5 12h14M13 6l6 6-6 6",pen:"M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19zM14.5 6.5l3 3",flame:"M12 2c1 4 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-9z"};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const msg=(h,p)=>{A.innerHTML=`<div class="msg"><div><b>${esc(NM)}</b><h1>${esc(h)}</h1><p>${esc(p||"")}</p></div></div>`};
const TC=["#1F5FD6","#C2185B","#1C7A33"],TN=["Team 1","Team 2","Team 3"];
let key;try{key=QZ.ub(location.hash.slice(1));if(key.length!==16)throw 0}catch(e){return msg("This link is not full","Scan the code on the board again.")}
addEventListener("hashchange",()=>location.reload());
if(!window.crypto||!crypto.subtle||!window.WebSocket)return msg("This browser is too old","Open the link in Chrome or Safari.");
msg("Connecting…","");
const R=await QZ.room(key),vk=await crypto.subtle.importKey("jwk",PUB,{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
/* личность ученика: ключ живёт в этом телефоне, пока идёт эта игра. По нему учитель узнаёт ученика после обновления страницы */
const SK="in2q:"+R.t.slice(5,21);let me=lsGet(SK,null),priv=null;
try{if(me)priv=await QZ.unjwk(me.k)}catch(e){me=null}
if(!me){const kp=await QZ.gen();priv=kp.privateKey;me={k:await QZ.jwk(priv),p:QZ.b64(await QZ.raw(kp.publicKey)),n:"",c:-1,in:0,at:Date.now()};lsSet(SK,me)}
try{for(let i=localStorage.length;i--;){const k=localStorage.key(i);if(k&&k.startsWith("in2q:")&&k!==SK){const o=lsGet(k,{});if(!o.at||Date.now()-o.at>864e5)localStorage.removeItem(k)}}}catch(e){}
const pub=QZ.ub(me.p),pid=await QZ.pid(pub);
let C=null,sk=null,hkb="",seen=0,cs=[],my={in:0,n:me.n,c:me.c,t:-1,s:0},res=null,fin=null,ans=null,dl=0,dq="",q0=0,edit=false,kicked=false,jt=0,jl=0,hb=0,gone=0,sil=0,tk0=0,shown="",pick=me.c,T0=Date.now(),q=Promise.resolve();
const save=()=>{me.at=Date.now();lsSet(SK,me)};
const img=(c,alt)=>CH[c]?`<img src="ch/${CH[c][0]}.webp" alt="${alt?esc(CH[c][1]):""}" draggable="false">`:"";
const face=(c,n)=>CH[c]?img(c):esc((n||"?").trim().charAt(0).toUpperCase());
const net=()=>cs.some(c=>c.ok());
/* --- связь --- */
const send=async o=>{if(!sk)return;try{const c=await QZ.seal(sk,o),m=new Uint8Array(65+c.length);m.set(pub);m.set(c,65);cs.forEach(x=>x.pub(R.t+"/j",m,false))}catch(e){}};
async function onS(b){if(b.length<80)return;const m=b.slice(64);if(!await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},vk,b.slice(0,64),m))return;
 let o;try{o=JSON.parse(D.decode(fflate.gunzipSync(new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:m.slice(0,12)},R.aes,m.slice(12))))))}catch(e){return}
 if(o.bye){gone=1;sil=0;if(!C)C={ph:"closed",e:0,v:0};return draw()}
 if(C&&(o.e<C.e||o.e===C.e&&o.v<C.v))return;
 if(o.hk!==hkb){try{sk=await QZ.shared(priv,await QZ.imp(QZ.ub(o.hk)));hkb=o.hk}catch(e){return}if(me.in){jt=Date.now();jl=0}}
 seen=Date.now();sil=0;gone=0;
 if(o.ph==="q"){const k=o.e+":"+o.qi,d=Date.now()+o.left;if(k!==dq){dq=k;dl=d;q0=Date.now()-(o.dur-o.left)}else if(d<dl)dl=d}
 if(o.ph==="lobby"&&C&&C.ph!=="lobby"){res=null;fin=null;ans=null;my.s=0;my.t=-1}
 C=o;draw()}
async function onU(b){if(!sk)return;let o;try{o=await QZ.open(sk,b)}catch(e){return}
 if(o.a==="ok"){my={in:1,n:o.n,c:o.c,t:o.t,s:o.s};me.n=o.n;me.c=o.c;me.in=1;pick=o.c;save();jt=0;edit=false;kicked=false}
 else if(o.a==="got"){if(ans&&ans.qi===o.qi)ans.got=1}
 else if(o.a==="res"){res=o;my.s=o.s;if(o.t!=null)my.t=o.t}
 else if(o.a==="end"){fin=o;my.s=o.s}
 else if(o.a==="kick"){my.in=0;me.in=0;me.n="";save();kicked=true;jt=0}
 else if(o.a==="who"){if(me.in&&me.n&&!jt){jt=Date.now();jl=0}}
 draw()}
const got=(t,b)=>{q=q.then(()=>t.endsWith("/s")?onS(b):onU(b)).catch(()=>{})};
/* --- экраны --- */
const head=(h,p,cls)=>`<header class="hd ${cls||""}"><div class="tp"><span class="wm">${esc(NM)}</span><span class="lv" id="lv"><i></i><span></span></span></div><span class="kk">Quiz · ${esc(C.ttl||"")}</span><h1>${h}</h1>${p?`<p>${p}</p>`:""}</header>`;
function join(){const tk=new Set((C.av||[]).filter(c=>c!==my.c||!my.in));if(pick<0||tk.has(pick)&&!(my.in&&pick===my.c)){const fr=CH.map((_,i)=>i).filter(i=>!tk.has(i));pick=fr.length?fr[Math.floor(Math.random()*fr.length)]:Math.floor(Math.random()*CH.length)}
 const run=C.ph!=="lobby";
 A.innerHTML=`<section class="jn">${head("What’s your name?",run?"The game is on. Join now!":"")}<div class="av" id="av">${face(pick,me.n)}</div>
 <form class="bd" id="jf" autocomplete="off"><div class="lb"><label for="nm">Your name</label><span id="cn">${me.n.length} / 14</span></div><input class="in" id="nm" maxlength="14" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Write here" value="${esc(me.n)}">
 <p class="tmh"><span>Choose your hero</span><span id="hn">${esc(CH[pick]?CH[pick][1]:"")}</span></p><div class="chw"><div class="chs" id="chs">${CH.map((c,i)=>`<button type="button" data-c="${i}" class="${i===pick?"on":""}${tk.has(i)?" tk":""}"${tk.has(i)?" disabled":""} aria-label="${esc(c[1])}" aria-pressed="${i===pick}">${img(i)}</button>`).join("")}</div><div class="chn" id="chn"></div></div>
 <p class="er" id="er" hidden></p><div class="bar"><button class="go" id="go" ${me.n.trim()?"":"disabled"}>${my.in?"Save":"Join the game"}${ic("arrow")}</button></div></form></section>`;
 const nm=$("#nm"),go=$("#go");pages();
 nm.onblur=()=>setTimeout(()=>scrollTo(0,0),60);$("#chs").addEventListener("pointerdown",()=>nm.blur());
 nm.oninput=()=>{$("#cn").textContent=nm.value.length+" / 14";go.disabled=!nm.value.trim()};
 $("#chs").onclick=e=>{const b=e.target.closest("[data-c]");if(!b||b.disabled)return;pick=+b.dataset.c;$("#chs").querySelectorAll("button").forEach(x=>{const on=x===b;x.classList.toggle("on",on);x.setAttribute("aria-pressed",on)});const a=$("#av");a.innerHTML=face(pick,nm.value);a.classList.remove("ch");void a.offsetWidth;a.classList.add("ch");$("#hn").textContent=CH[pick][1]};
 $("#jf").onsubmit=e=>{e.preventDefault();const n=nm.value.replace(/\s+/g," ").trim().slice(0,14);if(!n)return;me.n=n;me.c=pick;save();jt=Date.now();jl=0;go.disabled=true;go.firstChild.textContent="Joining… ";nm.blur();tick()}}
/* сколько целых рядов помещается — столько и показываем; остальные герои на следующих страницах */
function pages(){const e=$("#chs"),n=$("#chn");if(!e||!n)return;const B=[...e.querySelectorAll("button")];e.innerHTML='<div class="hpg"></div>';const q=getComputedStyle(e.firstChild),W=e.clientWidth-parseFloat(q.paddingLeft)-parseFloat(q.paddingRight),H=e.clientHeight,c=W>420?Math.min(8,Math.floor(W/92)):4,g=W<300?10:14;let w=Math.floor((W-(c-1)*g)/c),r=Math.floor((H-6)/(w+10));if(r<1){r=1;w=Math.max(44,Math.min(w,H-14))}r=Math.min(r,5);
 e.style.setProperty("--c",c);e.style.setProperty("--w",w+"px");e.style.setProperty("--r",r);const per=c*r,P=Math.ceil(B.length/per);e.innerHTML="";for(let k=0;k<P;k++){const d=document.createElement("div");d.className="hpg";d.append(...B.slice(k*per,k*per+per));e.appendChild(d)}
 const cur=()=>Math.max(0,Math.min(P-1,Math.round(e.scrollLeft/e.clientWidth))),go=(k,q)=>e.scrollTo({left:k*e.clientWidth,behavior:q?"auto":"smooth"});
 n.innerHTML=`<button type="button" aria-label="Previous heroes">${ic("arrow")}</button><div>${"<i></i>".repeat(P)}</div><button type="button" aria-label="More heroes">${ic("arrow")}</button>`;const[L,D,R0]=n.children;
 const mark=()=>{const k=cur();[...D.children].forEach((x,i)=>x.classList.toggle("on",i===k));L.disabled=!k;R0.disabled=k>P-2};L.onclick=()=>go(cur()-1);R0.onclick=()=>go(cur()+1);e.onscroll=mark;const o=B.findIndex(b=>b.classList.contains("on"));go(Math.max(0,Math.floor(o/per)),1);mark()}
let pgw="";addEventListener("resize",()=>{const e=$("#chs"),k=e&&e.clientWidth+"x"+e.clientHeight;if(e&&k!==pgw){pgw=k;pages()}});
function taken(){const el=$("#chs");if(!el||!C)return;const tk=new Set((C.av||[]).filter(c=>c!==my.c||!my.in));el.querySelectorAll("button").forEach(b=>{const i=+b.dataset.c,t=tk.has(i)&&i!==pick;b.classList.toggle("tk",t);b.disabled=t})}
const others=()=>{const a=(C.av||[]).filter(c=>CH[c]).slice(-5);return `<div class="pl">${a.length?`<div>${a.map(c=>`<b>${img(c)}</b>`).join("")}</div>`:""}<span>${C.n} player${C.n===1?" is":"s are"} in</span></div>`};
function lobby(){A.innerHTML=`<section class="wt" style="display:flex;flex-direction:column;flex:1">${head(`You’re in, ${esc(my.n)}!`)}<div class="big">${face(my.c,my.n)}</div><div class="bd"><h2>Wait for the start</h2><p class="sub">Look at the board. The teacher starts the game.</p><div class="dots"><i></i><i></i><i></i></div>${others()}<button class="lnk" id="ed">Change my name or hero</button></div></section>`;
 $("#ed").onclick=()=>{edit=true;shown="";draw()}}
const full=(bg,h)=>{A.innerHTML=`<section class="fs${bg?"":" rdy"}" style="${bg?"--bg:"+bg:""}">${h}</section>`};
const top=()=>`<div class="me"><b>${face(my.c,my.n)}</b><div><strong>${esc(my.n)}${C.md==="team"&&my.t>=0?`<i class="tg" style="--tc:${TC[my.t]};font-style:normal">${TN[my.t]}</i>`:""}</strong><small>Question ${C.qi+1} of ${C.qn}</small></div><span class="pts">${ic("star")}<span id="sc">${my.s}</span></span></div><div class="pg">${Array.from({length:C.qn},(_,i)=>`<i class="${i<C.qi?"d":i===C.qi?"c":""}"></i>`).join("")}</div>`;
/* пропуск и знак после него не разрываются */
const gaps=(t,f)=>{const g=t.split("_");return g.map((x,i)=>{if(!i)return esc(x);const m=x.match(/^([.,!?…:;”’)]+)(.*)$/s);return `<span class="nb">${f(i-1)}${m?esc(m[1]):""}</span>${esc(m?m[2]:x)}`}).join("")};
const fill=(t,a)=>{const p=String(a).split(/\s*…\s*/),n=t.split("_").length-1;if(n<1)return esc(t);if(p.length!==n)p.splice(0,p.length,a);return gaps(t,i=>`<i class="gp f">${esc(p[Math.min(i,p.length-1)])}</i>`)};
function quest(){const Q=C.q,rev=C.ph==="rev",P=QZ.perm(pid+":"+C.e+":"+C.qi,Q.o.length),A0=ans&&ans.qi===C.qi?ans:null,R0=rev&&res&&res.qi===C.qi?res:null,late=!rev&&!A0&&Date.now()>dl+200;
 const mx=Math.max(...Q.o.map(x=>x.length)),g4=Q.o.length===4&&mx<=13&&!Q.x,af=g4?(mx<=5?36:mx<=9?28:22):(mx<=18?24:mx<=30?20:17),fs=Q.q.length<=28?34:Q.q.length<=48?29:Q.q.length<=70?25:21;
 const txt=Q.x?esc(Q.q):rev?fill(Q.q,Q.o[C.ok]):gaps(Q.q,()=>'<i class="gp"></i>');
 const tiles=P.map((oi,pos)=>{let c="",x="";if(rev){if(oi===C.ok){c=" win";x=`<i class="ck">${ic("ok")}</i>${A0&&A0.o===oi?'<small class="yo">Your answer</small>':""}`}else if(A0&&A0.o===oi){c=" bad";x=`<i class="ck">${ic("x")}</i><small class="yo">Your answer</small>`}else c=" off"}else if(A0)c=A0.o===oi?" sel":" off";else if(late)c=" off";
  return `<button class="a${c}" data-o="${oi}" style="--c:var(--a${pos})"${rev||A0||late?" disabled":""}><em>${"ABCD"[pos]}</em><span>${esc(Q.o[oi])}</span>${x}</button>`}).join("");
 let foot;
 if(rev){if(R0){const good=R0.ok===1,st=R0.st>1;foot=`<div class="rs${good?"":" no"}"><div class="r1"><h2>${good?"Correct!":R0.ok===0?"Not this time":"Time’s up!"}</h2><b>+${R0.pts}</b></div><div class="r2"><div><small>${C.md==="team"?"Your team":"Your place"}</small><strong>${C.md==="team"?QZ.ord(R0.tp):R0.pl}<span>${C.md==="team"?"place":"of "+R0.of}</span></strong></div><div><small>${st?"In a row":"Your points"}</small><strong>${st?R0.st+ic("flame"):R0.s}</strong></div></div></div>`}
  else foot=`<div class="rs wa"><h2>${A0?"Checking…":"You did not answer"}</h2><div class="dots"><i></i><i></i><i></i></div></div>`}
 else if(A0)foot=`<div class="rs wa"><h2>Answer sent!</h2><p>Wait for the others.</p><div class="dots"><i></i><i></i><i></i></div></div>`;
 else if(late)foot=`<div class="rs wa"><h2>Time’s up!</h2><p>Be faster next time.</p></div>`;
 else foot=`<p class="ft">${ic("bolt")}A faster answer gives more points</p>`;
 A.innerHTML=`<section class="q">${top()}<div class="qc"><div class="qt">${ic("pen")}<span>${esc(Q.t||"Choose the correct option")}</span>${rev?"":`<span class="tmr" id="tm">${ic("clock")}<span></span></span>`}</div><p class="qx" style="--fs:${fs}px">${txt}</p>${rev?"":'<div class="tb"><i id="tb"></i></div>'}</div><div class="as ${g4?"g4":"rw"}${rev||A0||late?" r":""}" id="as" style="--af:${af}px">${tiles}</div>${foot}</section>`;
 if(!rev&&!A0&&!late)$("#as").onclick=e=>{const b=e.target.closest("[data-o]");if(!b||b.disabled||ans&&ans.qi===C.qi)return;ans={qi:C.qi,o:+b.dataset.o,dt:Math.max(0,Date.now()-q0),at:Date.now(),got:0};send({a:"ans",qi:ans.qi,o:ans.o,dt:ans.dt});try{navigator.vibrate&&navigator.vibrate(20)}catch(e){}shown="";draw()};
 clock()}
function clock(){const t=$("#tm"),b=$("#tb");if(!t||!C||C.ph!=="q")return;const l=Math.max(0,dl-Date.now()),s=Math.ceil(l/1000);t.lastElementChild.textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0");t.classList.toggle("low",s<=5&&!(ans&&ans.qi===C.qi));if(b)b.style.transform=`scaleX(${Math.min(1,l/C.dur)})`;if(!l&&!(ans&&ans.qi===C.qi)&&!$(".rs")){shown="";draw()}}
function end(){const f=fin;A.innerHTML=`<section class="fin" style="display:flex;flex-direction:column;flex:1">${head(f?`Well done, ${esc(my.n)}!`:"Game over")}<div class="big">${face(my.c,my.n)}</div><div class="bd">${f?`<p class="plc">${QZ.ord(f.pl)} place</p><h2>${f.of>1?`of ${f.of} players`:""}</h2>${C.md==="team"&&f.t>=0?`<p class="tmw" style="--tc:${TC[f.t]}">${TN[f.t]}: ${QZ.ord(f.tp)} place</p>`:""}<div class="fst"><div><small>Points</small><strong>${f.s}</strong></div><div><small>Correct</small><strong>${f.cor} / ${f.qn}</strong></div></div><p class="sub">Look at the board.</p>`:`<h2 style="margin-top:20px">The game is over</h2><div class="dots"><i></i><i></i><i></i></div>`}</div></section>`}
function draw(){if(!C)return;let s,k;
 if(C.ph==="closed"||gone){s="closed";k=s}else if(kicked){s="kick";k=s}else if(!my.in||edit){s="join";k="join|"+(C.ph==="lobby")}
 else if(C.ph==="lobby"){s="lobby";k="lobby|"+C.n+"|"+my.n+"|"+my.c+"|"+(C.av||[]).slice(-5)}
 else if(C.ph==="teams"){s="teams";k="teams|"+my.t}else if(C.ph==="pre"){s="pre";k="pre|"+C.qi}
 else if(C.ph==="q"||C.ph==="rev"){s="q";k=C.ph+"|"+C.qi+"|"+(ans&&ans.qi===C.qi?ans.o:-1)+"|"+(res&&res.qi===C.qi?1:0)+"|"+(C.ph==="q"&&Date.now()>dl+200)}
 else{s="end";k="end|"+(fin?fin.pl+"|"+fin.s:0)}
 if(k!==shown){shown=k;
  if(s==="closed"){msg("The game is closed","The teacher closed the game. Thank you for playing!");if(C.ph==="closed"&&C.e){me.in=0;my.in=0;save();setTimeout(()=>{if(C.ph==="closed"){cs.forEach(c=>c.stop());cs=[]}},4000)}}
  else if(s==="kick"){A.innerHTML=`<div class="msg"><div><b>${esc(NM)}</b><h1>Write your real name</h1><p>The teacher removed your name.</p><button class="go" id="ag" style="margin-top:24px">Try again${ic("arrow")}</button></div></div>`;$("#ag").onclick=()=>{kicked=false;shown="";draw()}}
  else if(s==="join")join();else if(s==="lobby")lobby();
  else if(s==="teams")my.t>=0?full(TC[my.t],`<small>You are in</small><div class="big">${face(my.c,my.n)}</div><h1>${TN[my.t]}</h1><p>Play for your team. Every answer counts.</p>`):lobby();
  else if(s==="pre")full("",`<small>Question ${C.qi+1} of ${C.qn}</small><h1>Get ready!</h1>`);
  else if(s==="q")quest();else end();
  scrollTo(0,0)}
 if(s==="join")taken();const sc=$("#sc");if(sc)sc.textContent=my.s;paint()}
function paint(){const l=$("#lv");if(l){const ok=net()&&Date.now()-seen<9000;l.classList.toggle("off",!ok);l.lastElementChild.textContent=ok?"Connected":net()?"Waiting":"No internet"}
 if(!C){if(Date.now()-T0>2500)msg(net()?"Waiting for the teacher":"Connecting…",net()?(Date.now()-T0>12000?"The game is not open yet. Scan the code again when the teacher shows it.":"The game opens here by itself."):"Check your internet.")}
 const er=$("#er");if(er&&jt&&Date.now()-jt>7000){er.hidden=false;er.textContent=net()?"No answer from the board yet. Wait a little.":"No internet. Check your connection."}}
function tick(){const n=Date.now(),d=n-tk0;tk0=n;if(C&&C.ph!=="closed"&&!gone){if(net()&&d<2500)sil+=d;else if(d>=2500)sil=0;if(sil>15000){gone=1;draw()}}
 if(gone||C&&C.ph==="closed")return;
 if(jt&&sk&&n-jl>1300){jl=n;send({a:"join",n:me.n,c:me.c})}
 if(ans&&!ans.got&&C&&C.ph==="q"&&C.qi===ans.qi&&n-ans.at>1200){ans.at=n;send({a:"ans",qi:ans.qi,o:ans.o,dt:ans.dt})}
 if(my.in&&sk&&n-hb>4000){hb=n;send({a:"here",r:res?res.qi:-1,f:fin?1:0})}
 clock();paint()}
cs=MQ.URLS.map(u=>MQ.Conn(u,[R.t+"/s",R.t+"/u/"+pid],got,()=>{paint();if(me.in&&me.n&&!my.in&&!jt){jt=Date.now();jl=0}}));
if(me.in&&me.n){jt=Date.now()}
setInterval(tick,250);
const w=()=>{if(document.visibilityState!=="hidden"){cs.forEach(c=>c.kick());hb=0}};document.addEventListener("visibilitychange",w);addEventListener("online",w);addEventListener("pageshow",w);
let wl=null;const wake=async()=>{try{if(document.visibilityState==="visible"&&navigator.wakeLock)wl=await navigator.wakeLock.request("screen")}catch(e){}};document.addEventListener("visibilitychange",wake);document.addEventListener("pointerdown",wake,{once:true});wake();
for(const n of ["gesturestart","gesturechange","gestureend","dblclick"])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
})();
