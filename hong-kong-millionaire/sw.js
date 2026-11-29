// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-578743b600f0.js');self.addEventListener('install',()=>self.skipWaiting());