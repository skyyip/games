// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8979fe0bb17d.js');self.addEventListener('install',()=>self.skipWaiting());