"use strict";
/* INTER NATION · вход. До входа на странице нет ни уроков, ни кода платформы: всё лежит в зашифрованных файлах. */
(()=>{
const $=s=>document.querySelector(s),S=crypto.subtle,E=new TextEncoder(),D=new TextDecoder();
const ub=s=>{const r=atob(s.replace(/-/g,"+").replace(/_/g,"/")),o=new Uint8Array(r.length);for(let i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o};
const b64=a=>{let s="";a=new Uint8Array(a);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)};
const b64u=a=>b64(a).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const IDLE=4*3600e3,LIFE=12*3600e3;
let MK=null,MAN={};
/* ключ в памяти браузера неизвлекаемый: его нельзя прочитать даже через инструменты разработчика */
const idb=(m,f)=>new Promise((ok,no)=>{const r=indexedDB.open("in2",1);r.onupgradeneeded=()=>r.result.createObjectStore("k");r.onerror=()=>no(r.error);r.onsuccess=()=>{const t=r.result.transaction("k",m),q=f(t.objectStore("k"));t.oncomplete=()=>{ok(q&&q.result);r.result.close()};t.onerror=()=>{no(t.error);r.result.close()}}});
const sid=()=>{try{return sessionStorage.getItem("in2-s")}catch(e){return null}};
async function keep(){const s=b64u(crypto.getRandomValues(new Uint8Array(16)));try{sessionStorage.setItem("in2-s",s);await idb("readwrite",o=>o.put({s,k:MK,t:Date.now(),a:Date.now()},"m"))}catch(e){}}
async function restore(){const s=sid();if(!s)return false;try{const r=await idb("readonly",o=>o.get("m"));if(r&&r.s===s&&Date.now()-r.t<LIFE&&Date.now()-r.a<IDLE){MK=r.k;return true}}catch(e){}return false}
async function lock(){try{sessionStorage.removeItem("in2-s")}catch(e){}try{await idb("readwrite",o=>o.delete("m"))}catch(e){}MK=null;location.replace(location.pathname)}
const hk=(info,ext)=>S.deriveBits({name:"HKDF",hash:"SHA-256",salt:E.encode("inter-nation/2"),info:E.encode(info)},MK,256);
const aes=(raw,u)=>S.importKey("raw",raw,"AES-GCM",false,u);
async function open_(raw,buf){const k=await aes(raw,["decrypt"]);return new Uint8Array(await S.decrypt({name:"AES-GCM",iv:buf.subarray(0,12)},k,buf.subarray(12)))}
async function seal_(raw,data){const k=await aes(raw,["encrypt"]),iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await S.encrypt({name:"AES-GCM",iv},k,data)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return o}
async function get(url,opt){let err;for(let i=0;i<4;i++){try{const r=await fetch(url,opt||{});if(!r.ok)throw new Error(r.status);return new Uint8Array(await r.arrayBuffer())}catch(e){err=e;await new Promise(r=>setTimeout(r,500*(i+1)))}}throw err}
async function kek(mail,code,salt,it){const k=await S.importKey("raw",E.encode(mail.trim().toLowerCase()+"\n"+code.trim()),"PBKDF2",false,["deriveBits"]);return S.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations:it},k,256)}
async function unlockRaw(mail,code){const j=JSON.parse(D.decode(await get("k.json",{cache:"no-store"})));
 for(const w of j.w){const kk=await kek(mail,code,ub(w.s),w.i);try{return await open_(kk,ub(w.c))}catch(e){}}return null}
window.V={
 has:p=>p in MAN,
 raw:async p=>{const m=MAN[p];if(!m)throw new Error("no "+p);return open_(await hk("f:"+p),await get("x/"+m[0]+".bin?"+m[1]))},
 json:async p=>JSON.parse(D.decode(fflate.gunzipSync(await V.raw(p)))),
 blob:async(p,t)=>URL.createObjectURL(new Blob([await V.raw(p)],{type:t})),
 /* звук урока: один файл, внутри много коротких записей */
 pack:async p=>{const b=await V.raw(p),n=new DataView(b.buffer,b.byteOffset).getUint32(0),ix=JSON.parse(D.decode(b.subarray(4,4+n))),o={};for(const k in ix){const [a,l]=ix[k];o[k]=URL.createObjectURL(new Blob([b.subarray(4+n+a,4+n+a+l)],{type:"audio/mpeg"}))}return o},
 /* ключ одного файла: им учитель делится со своим классом, когда показывает картинку */
 share:async p=>[MAN[p][0]+".bin?"+MAN[p][1],b64u(await hk("f:"+p))],
 seal:async(tag,obj)=>b64(await seal_(await hk("d:"+tag),fflate.gzipSync(E.encode(JSON.stringify(obj))))),
 open:async(tag,s)=>JSON.parse(D.decode(fflate.gunzipSync(await open_(await hk("d:"+tag),ub(s))))),
 bits:hk,lock,b64u,ub,
 touch:()=>idb("readwrite",o=>{const g=o.get("m");g.onsuccess=()=>{const r=g.result;if(r){r.a=Date.now();o.put(r,"m")}};return g}).catch(()=>{}),
 /* новый вход: старые данные входа нужны ещё раз, наружу уходит только зашифрованная строка */
 relogin:async(m0,c0,m1,c1)=>{const r=await unlockRaw(m0,c0);if(!r)return null;const s=crypto.getRandomValues(new Uint8Array(16)),i=2000000;const c=await seal_(await kek(m1,c1,s,i),r);r.fill(0);return "IN2."+btoa(JSON.stringify({s:b64u(s),i,c:b64u(c)}))}
};
async function boot(){const j=JSON.parse(D.decode(fflate.gunzipSync(await open_(await hk("f:app"),await get("app.bin",{cache:"no-cache"})))));
 MAN=j.man;const st=document.createElement("style");st.textContent=j.css;document.head.appendChild(st);
 document.title=j.title;const g=$("#gate");$("#root").innerHTML=j.html;window.SEED=j.seed;
 const u=URL.createObjectURL(new Blob([j.js],{type:"text/javascript"})),s=document.createElement("script");s.src=u;
 await new Promise((ok,no)=>{s.onload=ok;s.onerror=no;document.body.appendChild(s)});URL.revokeObjectURL(u);s.remove();
 g.classList.add("bye");setTimeout(()=>g.remove(),420)}
if("serviceWorker" in navigator&&isSecureContext)navigator.serviceWorker.register("sw.js").catch(()=>{});
let bad=0;
async function enter(e){e.preventDefault();const b=$("#go"),m=$("#mail").value,c=$("#code").value,er=$("#err");if(!m.trim()||!c.trim()){er.textContent="Write your Gmail and your code.";return}
 er.textContent="";b.disabled=true;b.classList.add("w");
 try{const raw=await unlockRaw(m,c);
  if(!raw){bad++;$("#code").value="";er.textContent="The Gmail or the code is wrong.";const w=bad>=5?Math.min(300,15*Math.pow(2,bad-5)):0;if(w){for(let k=w;k>0;k--){b.querySelector("span").textContent="Wait "+k+" s";await new Promise(r=>setTimeout(r,1000))}b.querySelector("span").textContent="Log in"}$("#code").focus();return}
  MK=await S.importKey("raw",raw,"HKDF",false,["deriveBits"]);raw.fill(0);$("#code").value="";await keep();await boot()}
 catch(x){er.textContent="No connection. Check the internet and try again."}
 finally{b.disabled=false;b.classList.remove("w")}}
(async()=>{if(top!==self){document.body.textContent="";return}
 $("#lf").addEventListener("submit",enter);$("#eye").onclick=()=>{const c=$("#code"),t=c.type==="password";c.type=t?"text":"password";$("#eye").setAttribute("aria-pressed",t);c.focus()};
 if(await restore())try{await boot();return}catch(e){console.warn("session")}
 document.documentElement.classList.add("ask");$("#mail").focus()})();
})();
