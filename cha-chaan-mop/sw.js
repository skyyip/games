// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2adefac61505.js');self.addEventListener('install',()=>self.skipWaiting());