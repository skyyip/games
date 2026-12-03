// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-74826039b66a.js');self.addEventListener('install',()=>self.skipWaiting());