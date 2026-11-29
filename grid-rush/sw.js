// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ff622104ad7b.js');self.addEventListener('install',()=>self.skipWaiting());