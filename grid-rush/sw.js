// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-49e8a39a6b91.js');self.addEventListener('install',()=>self.skipWaiting());