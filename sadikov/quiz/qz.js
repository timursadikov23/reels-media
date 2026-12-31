/* общие части Quiz (учитель и ученик): комната, ключи, шифрование.
   Имя ученика видит только учитель: у каждого ученика свой ключ ECDH, сообщение шифруется на открытый ключ учителя. */
const QZ=(()=>{const E=new TextEncoder(),D=new TextDecoder(),S=crypto.subtle,EC={name:"ECDH",namedCurve:"P-256"};
const b64=b=>{b=new Uint8Array(b);let s="";for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const ub=s=>{const r=atob(s.replace(/-/g,"+").replace(/_/g,"/")),o=new Uint8Array(r.length);for(let i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o};
async function room(key){const h=new Uint8Array(await S.digest("SHA-256",new Uint8Array([...E.encode("in2quiz"),...key]))),k=await S.importKey("raw",key,"HKDF",false,["deriveKey"]);
 const aes=await S.deriveKey({name:"HKDF",hash:"SHA-256",salt:E.encode("in2"),info:E.encode("quiz")},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
 return {t:"in2q/"+[...h].map(x=>x.toString(16).padStart(2,"0")).join("").slice(0,28),aes}}
const gen=()=>S.generateKey(EC,true,["deriveKey"]);
const raw=async k=>new Uint8Array(await S.exportKey("raw",k));
const imp=b=>S.importKey("raw",b,EC,true,[]);
const jwk=k=>S.exportKey("jwk",k),unjwk=j=>S.importKey("jwk",j,EC,true,["deriveKey"]);
const shared=(priv,pub)=>S.deriveKey({name:"ECDH",public:pub},priv,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
const seal=async(k,o)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await S.encrypt({name:"AES-GCM",iv},k,E.encode(JSON.stringify(o)))),m=new Uint8Array(12+c.length);m.set(iv);m.set(c,12);return m};
const open=async(k,b)=>JSON.parse(D.decode(await S.decrypt({name:"AES-GCM",iv:b.slice(0,12)},k,b.slice(12))));
const pid=async b=>[...new Uint8Array(await S.digest("SHA-256",b))].slice(0,6).map(x=>x.toString(16).padStart(2,"0")).join("");
/* порядок вариантов у каждого ученика свой: зависит от ученика и номера вопроса */
const perm=(seed,n)=>{let h=2166136261;for(let i=0;i<seed.length;i++){h^=seed.charCodeAt(i);h=Math.imul(h,16777619)}const r=()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return (h>>>0)/4294967296},a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ord=n=>{const s=["th","st","nd","rd"],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])};
return {room,gen,raw,imp,jwk,unjwk,shared,seal,open,pid,perm,ord,b64,ub}})();
