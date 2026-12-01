// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9d5ed58b2251.js');self.addEventListener('install',()=>self.skipWaiting());