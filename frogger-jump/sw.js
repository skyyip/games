// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ce9da2b9c78a.js');self.addEventListener('install',()=>self.skipWaiting());