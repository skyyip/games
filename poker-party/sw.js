// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e128a6d6224a.js');self.addEventListener('install',()=>self.skipWaiting());