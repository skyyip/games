// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e0405fab5341.js');self.addEventListener('install',()=>self.skipWaiting());