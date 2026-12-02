// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1a6a4298be89.js');self.addEventListener('install',()=>self.skipWaiting());