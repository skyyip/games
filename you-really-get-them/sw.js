// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-08e39ff1e60b.js');self.addEventListener('install',()=>self.skipWaiting());