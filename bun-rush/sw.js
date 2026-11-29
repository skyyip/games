// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-fe317d13a0e1.js');self.addEventListener('install',()=>self.skipWaiting());