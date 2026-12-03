// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-29c6a2b892f0.js');self.addEventListener('install',()=>self.skipWaiting());