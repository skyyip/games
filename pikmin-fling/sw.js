// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e71cb226f62e.js');self.addEventListener('install',()=>self.skipWaiting());