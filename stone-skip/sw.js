// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-679f8c2d6fa1.js');self.addEventListener('install',()=>self.skipWaiting());