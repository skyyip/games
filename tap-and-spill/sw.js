// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-128bfc01d032.js');self.addEventListener('install',()=>self.skipWaiting());