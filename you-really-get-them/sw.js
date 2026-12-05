// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-47323d1069c8.js');self.addEventListener('install',()=>self.skipWaiting());