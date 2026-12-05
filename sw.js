// 마리 상담 일정 공유판 — 홈 화면 앱 설치를 위한 서비스워커
//
// 전략: 네트워크 우선(network-first).
//  - 인터넷이 되면 항상 서버의 최신 파일을 씁니다. 그래서 새 버전을 올리면 바로 반영돼요.
//  - 인터넷이 끊기면 마지막으로 받아둔 화면을 대신 보여줍니다.
//  - 파이어베이스·구글 폰트 같은 바깥 주소는 건드리지 않습니다. (실시간 동기화를 막으면 안 되니까요)

var CACHE = 'mari-schedule-v6';

self.addEventListener('install', function(){
  self.skipWaiting();
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function(){ return self.clients.claim(); })
  );
});

var ICON = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAMAAACdt4HsAAAAYFBMVEX28+z28+v18+v28uv18uz18uv18ur08uv18er08erz7+jx7OTu6OHr49vn3tbl29Li187f0srbzsXYycDUw7nQvbPOua/JsqjDqJ2+opa5mY22lIivj4OsjICrjICri3/8+sIjAAAFA0lEQVR42u1X2XbbOgxEqtKluC8SSYly8v9/eQd02iS246T3uTrHjiKTI2AwWEj07/r0OhGZXOrGVy3Z4JH4i+1Y60sr2RmtlHEZ91H+BYIgU1pSfCuV4r8ylBa/bYQg3xa+US7E4EOMXhO5Wg1N39kvKTaHpdJFuKCVJGljskS5+e/YIPF+QzMpvNgHXDEFTXbJP8jCja8RJtMs788pOM3+zyaui6JUNJlv2CCpJpp/6JKMHA+e+GGsgTw4sM18TUDF1xT8u8iDOl0WChV21K+InOEAzV7Rh4WAWhbKiM0XNAg2gHxajLha9kRrpuLBsHgMUNKTrKnqa0uFnKs1ZSaw8cgJBZZ8D/h+usG2lZaAaDzwAYvaTOuWShDy9sccdEEo1SMPwkqibsuy0h0AlWmxVN3nJpwoF3jRd9/mW0cnCsYnATLnT2NIePXcjp5KvjWBhPE6U75j3QcAqv3YHGi8NVTFOSGzbwh+DwCtLP28lwg2p1sflFcIBj0GcMfzuadc52tTUSi006Y9CuOgv/Xz0cPS9BUCAIwzXwAgCnbt55dj9+vmaBbXALBAPgBAGE+uHi/nMxDynj7UQXbhMQdIZoSRUj/jQjDjvr7PSpCog3Cfaxmm2QKrywB4OffFbyDibfkcdORkuOvDk2Cl5F2R2tkFRtira5ue3qq9N4HW+0LiVrTUtiZ4gDBerpe9uW0TYnrj0CLh7wEI0mtbHRJNIpn6K8D5uW8ePJzGmp8iwgcq95KJe8mqX/8xOW0XJ2BDb7nbVxNM+BHniWveLXsBvYSUDGtd8RLVjz827HUrwwRBzs4ByarvlCQLWLckuez71ves35xgQYBYGP1DRKU+ARCVoxOUQNlej2PPth3ndxB2eK2xO4KiOy6EimrshlSWFTI6dOiDgIsgDj/eaaHsoDgKNySWpGtmR59IbSb3HkNHRh4t1n4BEFzu0JXwuSekpkN1F89kibRtyfbeK7rTEOXFBckTg2cSHGL9EWA/cesUo3AumdLejOP3wWEAHJsaMsz0iwySw982yG1O60XzkgDgmMehzl8oDc/7cvEAvktaA1FqSX80YVNh+Z008MUc515nKSZhDw4jZwN3BYKobRvTSvuY083YrC+lUu9WmuMYfgsuj+cemTTcs4QnjC8cxqVeRUGlV4XbPWgLIQPgBDS2ZehQUrnEX8e6pnBFA1pyjGroQG/LKCg9kYIBz8duXovJSCIVPc3OreV6KDA2BTm4yntA7PqGDDJsQLhE/UQr1DBjbpt/IpLXakQpDDnyGAeE1vuBcQZG9+f+u3pIng/IGopGUL3uW4LF4XLyIHKitcNantY6S2D63TLyqq0TQo0552rK4HRWZGIMozJgO0KotuPor/rkDbY5N19S19wpaGgIjIC9iWu5hMlgYnltxNOYPex4l8asd7pTkiqaWnIYiOWy8ErXj97kaRLj9do7i5KPHFAt3y2q04z5OLqgRlTr6iHi/qf6GR+dZClhQFk+qeqkuJrFkTfCl62/dO4gE9LKWsd7Jp2N3fJnbQWPy4aagQLKq3XeWc3aOW+tFWgbE36oLTwcsdK2gjQ5MQoyBvfqdaKa5ChcxTwcMyc+aORR3aWcyUiOtsStGNNJxYj4xayNXx0fb/TNbBPWVrB9evrGaUnzEWnN3uK8pBTUl1c+P0E803cOLKMJaTQYnNj2jT+1LHzk+d72f9f/uP4D3NVgq9Yd7X8AAAAASUVORK5CYII=';

// 서버에서 보낸 푸시 — 앱을 닫아둬도 여기로 들어옵니다.
//
// 예전에는 "앱을 보고 있으면 알림을 안 띄운다"로 해뒀는데,
// 아이폰은 앱을 내려놔도 계속 '보고 있는 중'이라고 답하는 일이 있어서
// 알림이 통째로 삼켜졌습니다. 그래서 지금은 무조건 띄웁니다.
// (앱을 실제로 보고 있을 때는 폰이 알아서 배너를 안 띄워줘요)
self.addEventListener('push', function(e){
  var payload = {};
  try { payload = e.data ? e.data.json() : {}; } catch (err) {}
  var d = payload.data || {};
  var n = payload.notification || {};
  var title = d.title || n.title || '마리스케쥴러';
  var body = d.body || n.body || '';

  e.waitUntil(
    self.registration.showNotification(title, {
      body: body,
      icon: ICON,
      badge: ICON,
      tag: d.tag || n.tag || 'mari-attend',
      renotify: true,
      requireInteraction: true,
      vibrate: [250, 120, 250, 120, 400],
      data: { url: './', postId: '' }
    })
  );
});

// 알림을 누르면 이미 열려 있는 앱으로 돌아가고, 없으면 새로 엽니다.
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var go = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(
    self.clients.matchAll({ type:'window', includeUncontrolled:true }).then(function(list){
      for(var i=0; i<list.length; i++){
        if('focus' in list[i]){
          list[i].postMessage({ type:'open-post', postId:(e.notification.data||{}).postId || '' });
          return list[i].focus();
        }
      }
      if(self.clients.openWindow) return self.clients.openWindow(go);
    })
  );
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch(err){ return; }
  if(url.origin !== self.location.origin) return;   // 바깥 주소는 그대로 통과

  // 브라우저가 들고 있는 예전 사본을 쓰지 않도록 항상 서버에 새로 물어봅니다.
  // 이게 없으면 새 파일을 올려도 한참 동안 예전 화면이 보여요.
  var fresh;
  try { fresh = fetch(req, { cache: 'no-store' }); }
  catch (err) { fresh = fetch(req); }

  e.respondWith(
    fresh.then(function(res){
      if(res && res.ok){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(req, copy); }).catch(function(){});
      }
      return res;
    }).catch(function(){
      return caches.match(req).then(function(hit){
        if(hit) return hit;
        if(req.mode === 'navigate') return caches.match('./');
        return Response.error();
      });
    })
  );
});
