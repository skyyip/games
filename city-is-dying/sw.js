// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-88a68c664e07.js');self.addEventListener('install',()=>self.skipWaiting());