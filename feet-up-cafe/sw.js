// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f48606d30c1b.js');self.addEventListener('install',()=>self.skipWaiting());