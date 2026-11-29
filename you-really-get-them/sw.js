// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4459c2a1a02d.js');self.addEventListener('install',()=>self.skipWaiting());