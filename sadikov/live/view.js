"use strict";
/* экран ученика: здесь нет уроков и ответов, только то, что показывает учитель */
(async()=>{const $=s=>document.querySelector(s),cv=$("#cv"),D=new TextDecoder(),E=new TextEncoder(),PUB={"kty": "EC", "crv": "P-256", "x": "9x_PaVLcAHZSfr7t-L6ZuQmRvHq2T0qFkjLk1UJFQqM", "y": "GXG5J8ojX9sjrHsV56g94hbiMZlNUPThJZuDmO_0j2I"};
const ub=s=>{const r=atob(s.replace(/-/g,"+").replace(/_/g,"/")),o=new Uint8Array(r.length);for(let i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o};
const say=(t,p)=>{$("#wt").textContent=t;$("#wp").textContent=p||""};
addEventListener("hashchange",()=>location.reload());
let key;try{key=ub(location.hash.slice(1));if(key.length!==16)throw 0}catch(e){return say("This link is not full","Ask the teacher for the link again.")}
const R=await MQ.room(key),vk=await crypto.subtle.importKey("jwk",PUB,{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
const T0=Date.now();let C={e:0,v:-1,n:-1,i:-9},seen=0,cs=[],T=null,q=Promise.resolve();const PX={};
/* файлы картинок качаются заранее; ключ приходит только вместе со слайдом */
const RAW={};const raw=n=>RAW[n]||(RAW[n]=fetch("../x/"+n).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(e=>{delete RAW[n];throw e}));let fq=[],fn=0;const pump=()=>{while(fn<3&&fq.length){fn++;raw(fq.shift()).catch(()=>{}).finally(()=>{fn--;pump()})}};
async function px(p,m){return PX[p]||(PX[p]=(async()=>{const b=new Uint8Array(await raw(m[0])),k=await crypto.subtle.importKey("raw",ub(m[1]),"AES-GCM",false,["decrypt"]);return URL.createObjectURL(new Blob([await crypto.subtle.decrypt({name:"AES-GCM",iv:b.subarray(0,12)},k,b.subarray(12))],{type:"image/webp"}))})().catch(e=>{delete PX[p];throw e}))}
async function msg(t,b){if(b.length<80)return;const m=b.slice(64);if(!await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},vk,b.slice(0,64),m))return;
 let o;try{o=JSON.parse(D.decode(fflate.gunzipSync(new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:m.slice(0,12)},R.aes,m.slice(12))))))}catch(e){return}
 if(o.e<C.e||(o.e===C.e&&o.v<C.v))return;if(o.e!==C.e)setTimeout(rtc,50);if(Date.now()-0>0&&o.i!==-2)seen=Date.now();if(o.e===C.e&&o.v===C.v){tm(o);paint();return}show(o);paint()}
/* замена только изменившихся частей: открытый ответ появляется, остальное не мигает */
function morph(a,b){if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName){a.replaceWith(b.cloneNode(true));return}
 if(a.nodeType===3){if(a.data!==b.data)a.data=b.data;return}if(a.nodeType!==1)return;if(a.classList.contains("clkv")||a.hasAttribute("data-clk"))return;
 for(const t of [...a.attributes])if(!b.hasAttribute(t.name)&&t.name!=="src"&&!(t.name==="style"&&a.classList.contains("inner")))a.removeAttribute(t.name);
 for(const t of b.attributes)if(a.getAttribute(t.name)!==t.value&&!(t.name==="style"&&a.classList.contains("inner")))a.setAttribute(t.name,t.value);
 const x=[...a.childNodes],y=[...b.childNodes],n=Math.min(x.length,y.length);for(let i=0;i<n;i++)morph(x[i],y[i]);for(let i=n;i<x.length;i++)x[i].remove();for(let i=n;i<y.length;i++)a.appendChild(y[i].cloneNode(true))}
function show(o){const nav=o.n!==C.n||o.i!==C.i;C={e:o.e,v:o.v,n:o.n,i:o.i};
 if(o.i<0){$("#stage").hidden=true;$("#wait").hidden=false;say(o.i===-2?"The lesson is over":"The teacher is choosing a lesson",o.i===-2?"Thank you!":"");T=null;return}
 $("#wait").hidden=true;$("#stage").hidden=false;$("#stage").classList.toggle("rule-on",!!o.rule);$("#cnt").textContent=o.c;$("#sb").innerHTML=clean(o.sb);
 const t=document.createElement("template");t.innerHTML=clean(o.h);
 if(nav||!cv.firstElementChild){cv.replaceChildren(t.content);const sl=cv.querySelector(".sl");if(sl){sl.classList.toggle("back",o.d<0);sl.classList.add("on")}cv.querySelectorAll(".a").forEach((el,i)=>el.style.setProperty("--i",i))}
 else{const box=document.createElement("div");box.appendChild(t.content);const x=[...cv.childNodes],y=[...box.childNodes],n=Math.min(x.length,y.length);for(let i=0;i<n;i++)morph(x[i],y[i]);for(let i=n;i<x.length;i++)x[i].remove();for(let i=n;i<y.length;i++)cv.appendChild(y[i].cloneNode(true))}
 cv.querySelectorAll("img[data-p]").forEach(i=>{const p=i.getAttribute("data-p");if(i._p===p||!o.p[p])return;i._p=p;px(p,o.p[p]).then(u=>{i.src=u;i.onload=fitS}).catch(()=>{i._p=0})});
 if(o.f)setTimeout(()=>{fq=o.f.filter(n=>!RAW[n]);pump()},400);tm(o);clock();fit();if(nav)setTimeout(fitS,900)}
/* подпись учителя уже проверена; скрипты и обработчики всё равно вырезаются */
function clean(h){const t=document.createElement("template");t.innerHTML=h||"";t.content.querySelectorAll("script,iframe,object,embed,link,meta,form,base").forEach(x=>x.remove());t.content.querySelectorAll("*").forEach(x=>{for(const a of [...x.attributes])if(/^on/i.test(a.name)||/^\s*javascript:/i.test(a.value))x.removeAttribute(a.name)});return t.innerHTML}
const fm=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
function tm(o){T=o.tm?{l:o.tm[0],r:o.tm[1],t:Date.now()}:null;clock()}
function clock(){const d=new Date(),p=n=>String(n).padStart(2,"0");document.querySelectorAll(".clkv").forEach(c=>{c.children[0].textContent=p(d.getHours());c.children[2].textContent=p(d.getMinutes());c.children[4].textContent=p(d.getSeconds())});if(T){const l=Math.max(0,T.r?T.l-Math.round((Date.now()-T.t)/1000):T.l);document.querySelectorAll("[data-clk]").forEach(x=>{x.textContent=fm(l)})}}
setInterval(clock,1000);
const NW=620;let nar=false;
function fit(){const de=document.documentElement,vw=de.clientWidth||innerWidth,bar=vw<760?44:34,vh=Math.max(200,(de.clientHeight||innerHeight)-bar);nar=vw<760&&vh>vw*.95;$("#stage").classList.toggle("nar",nar);let W=Math.round(Math.max(1340,Math.min(1680,720*vw/vh))),H;
 if(nar){W=NW;const s=vw/W;H=vh/s;cv.style.transform=`translate(-50%,calc(-50% - ${bar/2}px)) scale(${s})`}else{H=Math.max(720,Math.min(960,W*vh/vw));cv.style.transform=`translate(-50%,calc(-50% - ${bar/2-4}px)) scale(${Math.min(vw/W,vh/H)})`}
 cv.style.width=W+"px";cv.style.height=H+"px";fitS()}
function fitG(){const pg=[...cv.querySelectorAll(".gwpage")].find(p=>p.style.display!=="none"),b=pg&&pg.parentElement;if(!pg||nar)return;const W=b.clientWidth,H=b.clientHeight-4;if(!W||H<50)return;pg.style.transform="none";let lo=.5,hi=1.4;for(let n=0;n<9;n++){const k=(lo+hi)/2;pg.style.width=W/k+"px";if(pg.offsetHeight*k<=H)lo=k;else hi=k}pg.style.width=W/lo+"px";pg.style.transform=`scale(${lo})`}
function fitS(){fitG();const sl=cv.querySelector(".sl"),inn=sl&&sl.querySelector(".inner");if(!inn)return;inn.style.zoom="";const mz=inn.querySelector(":scope>.mid>.mz"),bx=mz||inn;bx.style.zoom="";if(mz)mz.style.height="";TABFIT(inn,nar);if(nar)return;const md=mz&&mz.parentElement,ov=mz?()=>mz.getBoundingClientRect().height>md.getBoundingClientRect().height+1||mz.scrollWidth>mz.clientWidth+3:()=>sl.scrollHeight-sl.clientHeight>3;let lo=.5,hi=mz?1.22:1;bx.style.zoom=hi;if(ov()){for(let k=0;k<7;k++){const m=(lo+hi)/2;bx.style.zoom=m;ov()?hi=m:lo=m}}else lo=hi;bx.style.zoom=lo.toFixed(3);if(mz){const f=mz.getBoundingClientRect().height/md.getBoundingClientRect().height;mz.classList.toggle("mz-fill",f>.5);if(f>.5)mz.style.height=md.clientHeight/lo+"px"}}
/* зум на телефоне выключен: рамка всегда по экрану */
for(const n of ["gesturestart","gesturechange","gestureend","dblclick"])document.addEventListener(n,e=>e.preventDefault(),{passive:false});for(const n of ["touchstart","touchmove"])document.addEventListener(n,e=>{if(e.touches.length>1||(e.scale&&e.scale!==1))e.preventDefault()},{passive:false});let lt=0;document.addEventListener("touchend",e=>{const n=Date.now();if(n-lt<320&&e.cancelable)e.preventDefault();lt=n},{passive:false});addEventListener("wheel",e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});
let rt=0;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(fit,80)});
function paint(){const ok=cs.some(c=>c.ok())||dir(),p=$("#pill"),fresh=Date.now()-seen<13000;p.className=!ok?"off":fresh?"ok":"wait";p.textContent=!ok?"No internet":fresh?"Live":"Waiting";if(C.i===-9)say(ok?"Waiting for the teacher":"Connecting…",!ok?"":Date.now()-T0>9000?"Teacher: open a lesson on another device and press Live.":"The lesson opens here by itself.")}
const id=MQ.rid(12);const got=b=>{q=q.then(()=>msg("",b)).catch(e=>console.warn(e))};
/* прямой канал: пробуем при входе и заново после обрыва */
let pc=null,dc=null,rk="",rl=0,rn=0;const dir=()=>!!dc&&dc.readyState==="open";
async function rtc(){if(!RTC.can||dir()||Date.now()-rl<6000||rn>8||!cs.some(c=>c.ok()))return;rl=Date.now();rn++;try{pc&&pc.close()}catch(e){}try{const p=pc=new RTCPeerConnection(RTC.CFG),d=p.createDataChannel("s",{ordered:true}),k=rk=MQ.rid(8);d.binaryType="arraybuffer";d.onmessage=((f)=>e=>f(e.data))(RTC.join(got));d.onopen=()=>{dc=d;rn=0;paint();try{d.send("?")}catch(e){}};d.onclose=()=>{if(dc===d)dc=null;paint()};
 await p.setLocalDescription(await p.createOffer());await RTC.gathered(p);if(pc!==p)return;const m=await RTC.seal(R.aes,{id,k,s:p.localDescription.sdp});cs.forEach(c=>c.pub(R.t+"/o",m,false))}catch(e){console.warn(e)}}
async function ans(b){try{const a=await RTC.open(R.aes,b);if(a.k!==rk||!pc||pc.signalingState!=="have-local-offer")return;await pc.setRemoteDescription({type:"answer",sdp:a.s})}catch(e){}}
cs=MQ.URLS.map(u=>MQ.Conn(u,[R.t+"/s",R.t+"/a/"+id],(t,b)=>t.endsWith("/s")?got(b):ans(b),()=>{paint();hi();if(C.i===-9)setTimeout(rtc,200)}));const hi=()=>cs.forEach(c=>c.pub(R.t+"/p",E.encode(Date.now()-seen<9000?id:id+"?"),false));
setInterval(()=>{hi();paint();if(Date.now()-seen<13000)rtc()},5000);const w=()=>{if(document.visibilityState!=="hidden")cs.forEach(c=>c.kick())};document.addEventListener("visibilitychange",w);addEventListener("online",w);addEventListener("pageshow",w);paint();
let wl=null;const wake=async()=>{try{if(document.visibilityState==="visible"&&navigator.wakeLock)wl=await navigator.wakeLock.request("screen")}catch(e){}};document.addEventListener("visibilitychange",wake);document.addEventListener("pointerdown",wake,{once:true});wake()})();
