// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-428cd55d9601.js');self.addEventListener('install',()=>self.skipWaiting());