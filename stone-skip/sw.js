// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4eb11de737b7.js');self.addEventListener('install',()=>self.skipWaiting());