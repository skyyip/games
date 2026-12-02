// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-98afbad139d3.js');self.addEventListener('install',()=>self.skipWaiting());