// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-331a6b15f094.js');self.addEventListener('install',()=>self.skipWaiting());