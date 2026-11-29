// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-15ff3d8a748b.js');self.addEventListener('install',()=>self.skipWaiting());