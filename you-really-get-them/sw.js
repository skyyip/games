const CACHE='you-really-get-them-v90';
const FILES=[
  './','./index.html','./styles.css','./manifest.webmanifest',
  './src/app.js','./src/progression.js','./src/wallet-model.js','./src/story-events.js','./src/banter.js','./src/companions.js','./src/gacha.js','./src/settlement.js','./src/comedy.js','./src/comedy-mechanics.js','./src/picture-questions.js','./src/picture-questions-pack.js','./src/picture-questions-pack-2.js','./src/picture-questions-pack-3.js','./src/picture-questions-pack-4.js','./src/question-bag.js','./src/support.js','./src/pacing-badges.js','./src/firebase/cloud.js','./src/firebase/wallet-transaction.js','./src/firebase/config.js','./src/questions.js','./src/questions-comedy-pack.js','./src/questions-expansion-160.js','./src/questions-expansion-240.js','./src/questions-expansion-200.js','./src/questions-expansion-200-v2.js','./src/audio.js','./src/storage.js','./src/poster/poster.js',
  './assets/illustrations/woman.webp','./assets/illustrations/man.webp',
  './assets/illustrations/dog.webp','./assets/illustrations/cat.webp',
  './assets/illustrations/duo.webp',
  './assets/illustrations/question-polaroids.webp',
  './assets/illustrations/collection-polaroids.webp','./assets/illustrations/gacha-polaroids.webp','./assets/illustrations/pet-breeds.webp','./assets/illustrations/everyday-polaroids.webp','./assets/illustrations/festival-polaroids.webp','./assets/illustrations/weekend-polaroids.webp','./assets/illustrations/bonus-polaroids.webp','./assets/illustrations/metro-polaroids.webp','./assets/illustrations/night-polaroids.webp','./assets/illustrations/commute-polaroids.webp','./assets/illustrations/normal-color-0.webp','./assets/illustrations/normal-color-1.webp','./assets/illustrations/normal-color-2.webp','./assets/illustrations/outing-polaroids.webp','./assets/illustrations/homecoming-polaroids.webp','./assets/illustrations/picture-stories.webp','./assets/illustrations/picture-stories-everyday.webp',
  './assets/illustrations/picture-stories-pack-0.jpg','./assets/illustrations/picture-stories-pack-1.jpg','./assets/illustrations/picture-stories-pack-2.jpg','./assets/illustrations/picture-stories-pack-3.svg','./assets/illustrations/picture-stories-pack-4.jpg','./assets/illustrations/picture-stories-pack-5.jpg','./assets/illustrations/picture-stories-pack-6.jpg','./assets/illustrations/picture-stories-pack-7.jpg','./assets/illustrations/picture-stories-pack-8.jpg','./assets/illustrations/picture-stories-pack-9.jpg',
  './assets/illustrations/picture-stories-pack-10.svg','./assets/illustrations/picture-stories-pack-11.svg','./assets/illustrations/picture-stories-pack-12.svg','./assets/illustrations/picture-stories-pack-13.svg','./assets/illustrations/picture-stories-pack-14.svg','./assets/illustrations/picture-stories-pack-15.svg','./assets/illustrations/picture-stories-pack-16.svg','./assets/illustrations/picture-stories-pack-17.svg','./assets/illustrations/picture-stories-pack-18.svg','./assets/illustrations/picture-stories-pack-19.svg','./assets/illustrations/picture-stories-pack-20.svg','./assets/illustrations/picture-stories-pack-21.svg','./assets/illustrations/picture-stories-pack-22.svg','./assets/illustrations/picture-stories-pack-23.svg','./assets/illustrations/picture-stories-pack-24.svg',
  './assets/illustrations/picture-stories-pack-25.svg','./assets/illustrations/picture-stories-pack-26.svg','./assets/illustrations/picture-stories-pack-27.svg','./assets/illustrations/picture-stories-pack-28.svg','./assets/illustrations/picture-stories-pack-29.svg','./assets/illustrations/picture-stories-pack-30.svg','./assets/illustrations/picture-stories-pack-31.svg','./assets/illustrations/picture-stories-pack-32.svg','./assets/illustrations/picture-stories-pack-33.svg','./assets/illustrations/picture-stories-pack-34.svg','./assets/illustrations/picture-stories-pack-35.svg','./assets/illustrations/picture-stories-pack-36.svg','./assets/illustrations/picture-stories-pack-37.svg',
  './assets/illustrations/picture-stories-pack-38.svg','./assets/illustrations/picture-stories-pack-39.svg','./assets/illustrations/picture-stories-pack-40.svg','./assets/illustrations/picture-stories-pack-41.svg','./assets/illustrations/picture-stories-pack-42.svg','./assets/illustrations/picture-stories-pack-43.svg','./assets/illustrations/picture-stories-pack-44.svg','./assets/illustrations/picture-stories-pack-45.svg','./assets/illustrations/picture-stories-pack-46.svg','./assets/illustrations/picture-stories-pack-47.svg','./assets/illustrations/picture-stories-pack-48.svg','./assets/illustrations/picture-stories-pack-49.svg','./assets/illustrations/picture-stories-pack-50.svg',
  './assets/icons/cards.png','./assets/icons/cat.png','./assets/icons/dog.png',
  './assets/icons/duo.png','./assets/icons/heart.png','./assets/icons/lightning.png',
  './assets/icons/man.png','./assets/icons/paw-cup.png','./assets/icons/pig.png',
  './assets/icons/press.png','./assets/icons/sneaker.png','./assets/icons/sound.png',
  './assets/icons/spark.png','./assets/icons/treat.png',
  './assets/icons/woman.png'
];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(
    keys.filter(key=>key!==CACHE).map(key=>caches.delete(key))
  )).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const requestUrl=new URL(event.request.url);
  // Firebase SDK and OAuth endpoints must always use the network, never SW cache.
  if(requestUrl.origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const cached=await caches.match(event.request);
    if(cached)return cached;
    try{
      const response=await fetch(event.request);
      if(response.ok){
        const copy=response.clone();
        caches.open(CACHE).then(cache=>cache.put(event.request,copy));
      }
      return response;
    }catch(error){
      if(event.request.mode==='navigate'){
        return (await caches.match('./index.html'))||Response.error();
      }
      return Response.error();
    }
  })());
});
