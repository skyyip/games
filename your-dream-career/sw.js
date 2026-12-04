// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-792ef612e2c0.js');self.addEventListener('install',()=>self.skipWaiting());