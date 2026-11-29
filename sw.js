// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-59d1a3a2e4e0.js');self.addEventListener('install',()=>self.skipWaiting());