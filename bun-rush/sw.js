// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8af8c5a395ad.js');self.addEventListener('install',()=>self.skipWaiting());