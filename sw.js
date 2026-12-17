// 나의 가계부 — 오프라인 대비 서비스 워커 (네트워크 우선, 실패 시 캐시)
var CACHE = 'ledger-v1';
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var r = e.request;
  if(r.method !== 'GET') return;
  var u = new URL(r.url);
  if(u.protocol !== 'https:' && u.hostname !== 'localhost') return;
  e.respondWith(
    fetch(r).then(function(res){
      if(res && res.status === 200 && (res.type === 'basic' || res.type === 'cors')){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(r, copy); });
      }
      return res;
    }).catch(function(){
      return caches.match(r, { ignoreSearch: true }).then(function(m){ return m || caches.match('./', { ignoreSearch: true }); });
    })
  );
});
