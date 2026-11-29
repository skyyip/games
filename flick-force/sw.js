// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-549172232e1d.js');self.addEventListener('install',()=>self.skipWaiting());