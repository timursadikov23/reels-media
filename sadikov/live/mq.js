/* мини-клиент MQTT 3.1.1 поверх WebSocket: доставка «живого урока» через открытые серверы; содержимое всегда зашифровано и подписано */
const MQ=(()=>{const E=new TextEncoder(),D=new TextDecoder();
const str=s=>{const b=E.encode(s),o=new Uint8Array(b.length+2);o[0]=b.length>>8;o[1]=b.length&255;o.set(b,2);return o};
const vint=n=>{const o=[];do{let d=n%128;n=Math.floor(n/128);if(n>0)d|=128;o.push(d)}while(n>0);return o};
const pkt=(t,ps)=>{let n=0;for(const p of ps)n+=p.length;const h=[t].concat(vint(n)),o=new Uint8Array(h.length+n);o.set(h);let k=h.length;for(const p of ps){o.set(p,k);k+=p.length}return o};
const rid=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>"abcdefghijklmnopqrstuvwxyz0123456789"[x%36]).join("");
const URLS=["wss://broker.emqx.io:8084/mqtt","wss://broker.hivemq.com:8884/mqtt","wss://test.mosquitto.org:8081/mqtt"];
function Conn(url,topics,onMsg,onChange){let ws=null,buf=new Uint8Array(0),ok=false,ping=0,tries=0,timer=0,dead=false;
 function open(){timer=0;if(dead)return;try{ws=new WebSocket(url,"mqtt")}catch(e){return sched()}const w=ws;w.binaryType="arraybuffer";buf=new Uint8Array(0);
  w.onopen=()=>{try{w.send(pkt(0x10,[str("MQTT"),new Uint8Array([4,2,0,60]),str("in"+rid(14))]))}catch(e){}};
  w.onmessage=v=>{if(w!==ws)return;const d=new Uint8Array(v.data),n=new Uint8Array(buf.length+d.length);n.set(buf);n.set(d,buf.length);buf=n;parse()};
  w.onclose=()=>{if(w!==ws)return;ok=false;clearInterval(ping);ws=null;onChange();sched()};w.onerror=()=>{try{w.close()}catch(e){}}}
 function sched(){if(timer||dead)return;timer=setTimeout(open,Math.min(12000,900*Math.pow(1.7,tries++))+Math.random()*800)}
 function parse(){for(;;){if(buf.length<2)return;let m=1,len=0,i=1,b;do{if(i>=buf.length)return;b=buf[i++];len+=(b&127)*m;m*=128}while((b&128)&&i<6);if(buf.length<i+len)return;
   const t=buf[0]>>4,f=buf[0]&15,body=buf.slice(i,i+len);buf=buf.slice(i+len);
   if(t===2){if(body[1]===0){ok=true;tries=0;const ps=[new Uint8Array([0,1])];topics.forEach(x=>ps.push(str(x),new Uint8Array([0])));try{ws.send(pkt(0x82,ps))}catch(e){}clearInterval(ping);ping=setInterval(()=>{try{ws&&ws.send(new Uint8Array([0xC0,0]))}catch(e){}},25000);onChange()}else try{ws.close()}catch(e){}}
   else if(t===3){const tl=(body[0]<<8)|body[1];let p=2+tl;if((f>>1)&3)p+=2;try{onMsg(D.decode(body.subarray(2,2+tl)),body.slice(p))}catch(e){}}}}
 open();
 return {ok:()=>ok,pub:(t,b,r)=>{if(!ok||!ws)return false;try{ws.send(pkt(0x30|(r?1:0),[str(t),b]));return true}catch(e){return false}},kick:()=>{if(!ws&&!ok){clearTimeout(timer);timer=0;tries=0;open()}},stop:()=>{dead=true;clearTimeout(timer);clearInterval(ping);try{ws&&ws.close()}catch(e){}}}}
async function room(key){const h=new Uint8Array(await crypto.subtle.digest("SHA-256",new Uint8Array([...E.encode("in2room"),...key])));const k=await crypto.subtle.importKey("raw",key,"HKDF",false,["deriveKey"]);
 const aes=await crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:E.encode("in2"),info:E.encode("live")},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
 return {t:"in2/"+[...h].map(x=>x.toString(16).padStart(2,"0")).join("").slice(0,28),aes}}
return {Conn,room,rid,URLS}})();
/* прямой канал учитель → ученик (WebRTC): слайд идёт без посредника; если сеть не даёт, остаётся доставка через сервер */
const RTC=(()=>{const CFG={iceServers:[{urls:["stun:stun.l.google.com:19302","stun:stun.cloudflare.com:3478"]}]},E=new TextEncoder(),D=new TextDecoder(),SZ=15000;
const seal=async(k,o)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},k,E.encode(JSON.stringify(o)))),m=new Uint8Array(12+c.length);m.set(iv);m.set(c,12);return m};
const open=async(k,b)=>JSON.parse(D.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(0,12)},k,b.slice(12))));
const gathered=pc=>new Promise(r=>{if(pc.iceGatheringState==="complete")return r();const t=setTimeout(r,900);pc.addEventListener("icegatheringstatechange",()=>{if(pc.iceGatheringState==="complete"){clearTimeout(t);r()}})});
let q=0;const send=(dc,b)=>{q=(q+1)&255;const n=Math.ceil(b.length/SZ);for(let i=0;i<n;i++){const p=b.subarray(i*SZ,(i+1)*SZ),f=new Uint8Array(3+p.length);f[0]=q;f[1]=i;f[2]=n;f.set(p,3);dc.send(f)}};
const join=cb=>{let id=-1,ps=[];return d=>{const f=new Uint8Array(d);if(f[0]!==id||f[1]===0){id=f[0];ps=[]}ps[f[1]]=f.subarray(3);if(ps.filter(Boolean).length<f[2])return;let n=0;for(const p of ps)n+=p.length;const o=new Uint8Array(n);let k=0;for(const p of ps){o.set(p,k);k+=p.length}ps=[];cb(o)}};
return {CFG,seal,open,gathered,send,join,can:typeof RTCPeerConnection==="function"}})();
/* телефон: короткая широкая таблица поворачивается столбцами вниз, остальные чуть уменьшаются, чтобы влезть */
function TABFIT(root,nar){root.querySelectorAll("table").forEach(t=>{t.classList.remove("tpz");t.style.zoom="";if(!nar)return;const tr=[...t.rows],n=Math.max(...tr.map(r=>r.cells.length)),pc=getComputedStyle(t.parentElement),box=t.parentElement.clientWidth-parseFloat(pc.paddingLeft)-parseFloat(pc.paddingRight);if(!box||t.scrollWidth<=box+2)return;
 if(tr.length<=3&&n>=4&&tr.every(r=>r.cells.length===n&&[...r.cells].every(c=>c.colSpan<2&&c.rowSpan<2))){t.style.setProperty("--n",n);t.classList.add("tpz");if(t.scrollWidth<=box+2)return}
 t.style.zoom=Math.max(.55,(box-2)/t.scrollWidth).toFixed(3)})}
