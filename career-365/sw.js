// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7a40823028bd.js');self.addEventListener('install',()=>self.skipWaiting());