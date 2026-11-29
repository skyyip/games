// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1ecfc51cf893.js');self.addEventListener('install',()=>self.skipWaiting());