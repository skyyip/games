// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3d08eeb178db.js');self.addEventListener('install',()=>self.skipWaiting());