// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-545d97ea88f0.js');self.addEventListener('install',()=>self.skipWaiting());