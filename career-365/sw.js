// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f0cecff4b8f0.js');self.addEventListener('install',()=>self.skipWaiting());