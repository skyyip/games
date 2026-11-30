// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-61f14cd903f2.js');self.addEventListener('install',()=>self.skipWaiting());