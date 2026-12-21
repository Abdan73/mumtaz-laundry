var CACHE = "mumtaz-wrapper-v2";
var CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest"
];

self.addEventListener("install", function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){
      return c.addAll(CORE_ASSETS);
    }).then(function(){
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){
        if(k !== CACHE) return caches.delete(k);
      }));
    }).then(function(){
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function(e){
  var url = e.request.url || "";

  // Jangan intercept request Google Apps Script & API agar IndexedDB di backend bekerja normal
  if(
    e.request.method !== "GET" ||
    url.indexOf("script.google.com") > -1 ||
    url.indexOf("script.googleusercontent.com") > -1
  ){
    return;
  }

  // Untuk file pembungkus (HTML/manifest): tampilkan cache seketika, perbarui di latar belakang
  e.respondWith(
    caches.match(e.request).then(function(cached){
      var networkFetch = fetch(e.request).then(function(res){
        if(res && res.status === 200 && res.type === "basic"){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
        }
        return res;
      }).catch(function(){
        return cached || caches.match("./index.html");
      });

      return cached || networkFetch;
    })
  );
});
