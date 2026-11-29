// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-464602c708a1.js');self.addEventListener('install',()=>self.skipWaiting());