const C="tayb-app-v2";
const SHELL=["/app.html","/images/logo.png","/images/app-icon-192.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  if(r.mode==="navigate"&&new URL(r.url).pathname.indexOf("/app")===0){
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put("/app.html",cp));return res}).catch(()=>caches.match("/app.html")));
  }
});
// Web push (registration follow-ups and order updates)
self.addEventListener("push",e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data&&e.data.text()}}
e.waitUntil(self.registration.showNotification(d.title||"Tayb Meals",{body:d.body||"",icon:"/images/app-icon-192.png",badge:"/images/app-icon-192.png",data:{url:d.url||"/register-new"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||"/register-new";
e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{for(const c of l){if(c.url.indexOf("/register-new")>-1&&"focus"in c){c.navigate(u);return c.focus()}}return clients.openWindow(u)}))});
