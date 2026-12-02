// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9fada44640e8.js');self.addEventListener('install',()=>self.skipWaiting());