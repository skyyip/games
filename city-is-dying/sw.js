// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4646f186c50d.js');self.addEventListener('install',()=>self.skipWaiting());