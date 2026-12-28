// همگام‌سازی لحظه‌ای با Firebase (Anonymous Auth + یک سند Firestore). بدون تنظیمات معتبر، اپ محلی کار می‌کند.
// ادغام سه‌طرفه: ثبت‌های هم‌زمان دو دستگاه روی هم نوشته نمی‌شوند
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),obj=x=>x&&typeof x==='object';
const key=x=>!obj(x)?JSON.stringify(x):x.id!==undefined?'i'+x.id:x.mid!==undefined?'m'+x.mid:x.ts?'s'+x.ts+x.w:x.n!==undefined?'n'+x.n:x.msg!==undefined?'m'+x.b+x.msg:JSON.stringify(x);
const map=a=>{const m=new Map,c={};for(const x of a){const k=key(x);c[k]=(c[k]||0)+1;m.set(k+'#'+c[k],x)}return m};
function merge(b,l,r){if(eq(l,b)||eq(l,r))return r;if(eq(r,b))return l;
 if(Array.isArray(l)&&Array.isArray(r)){if([...l,...r].every(x=>!obj(x))&&l.length===r.length&&(b||[]).length===l.length)return l.map((x,i)=>merge((b||[])[i],x,r[i]));
  const B=map(b||[]),L=map(l),R=map(r),front=[],back=[];let seen=false;
  for(const[k,x]of R){if(L.has(k))seen=true;else if(!B.has(k)||!eq(x,B.get(k)))(seen?back:front).push(x)}
  const mid=[];for(const[k,x]of L){if(R.has(k))mid.push(merge(B.get(k),x,R.get(k)));else if(!B.has(k)||!eq(x,B.get(k)))mid.push(x)}
  return[...front,...mid,...back]}
 if(obj(l)&&obj(r)&&!Array.isArray(l)&&!Array.isArray(r)){const o={};for(const k of new Set([...Object.keys(r),...Object.keys(l)])){const v=merge(obj(b)?b[k]:undefined,l[k],r[k]);if(v!==undefined)o[k]=v}return o}
 return l}
const C=window.FB_CONFIG,set=s=>{if(window.SYNC_ST===s)return;window.SYNC_ST=s;try{window.render&&window.render()}catch(e){}};
if(C&&C.apiKey&&!String(C.apiKey).includes('PASTE')){
try{
const B='https://www.gstatic.com/firebasejs/10.12.2/';
const [{initializeApp},{getAuth,signInAnonymously},{getFirestore,doc,onSnapshot,runTransaction}]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]);
const app=initializeApp(C);await signInAnonymously(getAuth(app));
const db=getFirestore(app),ref=doc(db,'shiftcheck','main');let last='',timer=null,ready=false,cur=null;
const dup=o=>{const c=JSON.parse(JSON.stringify(o));if(c.log&&c.log.length>300)c.log=c.log.slice(0,300);return c};
const take=(remote,local)=>{const m=local&&last?merge(JSON.parse(last),local,remote):remote;cur=dup(m);try{window.applyRemote(cur)}catch(e){}};
async function send(){if(!cur)return;const mine=dup(cur),base=last?JSON.parse(last):undefined;if(last&&JSON.stringify(mine)===last)return;
 try{const out=await runTransaction(db,async t=>{const sn=await t.get(ref),rj=sn.exists()&&sn.data().json,m=rj?merge(base,mine,JSON.parse(rj)):mine,j=JSON.stringify(m);if(j!==rj)t.set(ref,{json:j,t:Date.now()});return j});
  const now=dup(cur),m=merge(mine,now,JSON.parse(out));last=out;cur=m;if(JSON.stringify(m)!==JSON.stringify(now))window.applyRemote(m);if(JSON.stringify(m)!==out)push(m);set('on')}
 catch(e){console.error(e);set('err');clearTimeout(timer);timer=setTimeout(send,5000)}}
const push=o=>{cur=o;if(!ready)return;clearTimeout(timer);timer=setTimeout(send,400)};
window.SYNC={push};
onSnapshot(ref,snap=>{if(snap.metadata.hasPendingWrites)return;set('on');
 if(!snap.exists()){ready=true;if(cur)push(cur);return}
 const j=snap.data().json;ready=true;if(!j||j===last)return;const local=cur&&dup(cur);take(JSON.parse(j),local);last=j;if(JSON.stringify(cur)!==j)push(cur)},()=>set('err'));
}catch(e){console.error(e);set('err')}}
