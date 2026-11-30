// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-88f4f0cdcf65.js');self.addEventListener('install',()=>self.skipWaiting());