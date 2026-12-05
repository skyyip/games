// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-337b4946fd4b.js');self.addEventListener('install',()=>self.skipWaiting());