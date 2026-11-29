// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2d04b347dbbf.js');self.addEventListener('install',()=>self.skipWaiting());