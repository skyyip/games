// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5b287eccf5cd.js');self.addEventListener('install',()=>self.skipWaiting());