// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-b81599438fbb.js');self.addEventListener('install',()=>self.skipWaiting());