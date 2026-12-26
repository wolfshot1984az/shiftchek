// همگام‌سازی لحظه‌ای با Firebase (Anonymous Auth + یک سند Firestore). بدون تنظیمات معتبر، اپ محلی کار می‌کند.
const C=window.FB_CONFIG,set=s=>{if(window.SYNC_ST===s)return;window.SYNC_ST=s;try{window.render&&window.render()}catch(e){}};
if(C&&C.apiKey&&!String(C.apiKey).includes('PASTE')){
try{
const B='https://www.gstatic.com/firebasejs/10.12.2/';
const [{initializeApp},{getAuth,signInAnonymously},{getFirestore,doc,onSnapshot,setDoc}]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]);
const app=initializeApp(C);await signInAnonymously(getAuth(app));
const ref=doc(getFirestore(app),'shiftcheck','main');let last='',timer=null,ready=false,cur=null;
const push=o=>{cur=o;if(!ready)return;clearTimeout(timer);timer=setTimeout(()=>{const c=JSON.parse(JSON.stringify(o));if(c.log&&c.log.length>300)c.log=c.log.slice(0,300);const j=JSON.stringify(c);if(j===last)return;last=j;setDoc(ref,{json:j,t:Date.now()}).catch(()=>set('err'))},400)};
window.SYNC={push};
onSnapshot(ref,snap=>{if(snap.metadata.hasPendingWrites)return;set('on');
 if(!snap.exists()){ready=true;if(cur)push(cur);return}
 const j=snap.data().json;ready=true;if(!j||j===last)return;last=j;try{window.applyRemote(JSON.parse(j))}catch(e){}},()=>set('err'));
}catch(e){console.error(e);set('err')}}
