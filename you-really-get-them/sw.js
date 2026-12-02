// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4d464158db06.js');self.addEventListener('install',()=>self.skipWaiting());