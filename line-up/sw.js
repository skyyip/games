// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1c62df199844.js');self.addEventListener('install',()=>self.skipWaiting());