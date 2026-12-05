// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f95c006c3c3b.js');self.addEventListener('install',()=>self.skipWaiting());