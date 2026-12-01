/* অফলাইন সাপোর্ট: অ্যাপের ফাইল ফোনে জমিয়ে রাখে, তাই ডাটা ছাড়াও খোলে */
var C='hqra-v1';
var CROSS=/^(www\.gstatic\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|code\.jquery\.com)$/;
var PRE=['./'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(C).then(function(c){
    return Promise.all(PRE.map(function(u){return c.add(new Request(u,{mode:u.indexOf('http')===0?'no-cors':'same-origin'})).catch(function(){})}));
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}));
});
function keep(r,res){
  if(res&&(res.ok||res.type==='opaque')){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)}).catch(function(){})}
  return res;
}
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.origin!==location.origin){
    if(!CROSS.test(u.hostname))return;
    e.respondWith(caches.match(r).then(function(m){
      var f=fetch(r).then(function(res){return keep(r,res)}).catch(function(){return m});
      return m||f;
    }));
    return;
  }
  e.respondWith((function(){
    var net=fetch(r).then(function(res){return keep(r,res)});
    var wait=new Promise(function(res){setTimeout(function(){res(null)},4500)});
    return Promise.race([net,wait]).then(function(res){
      return res||caches.match(r,{ignoreSearch:true}).then(function(m){return m||net});
    }).catch(function(){
      return caches.match(r,{ignoreSearch:true}).then(function(m){return m||caches.match('./')});
    });
  })());
});
