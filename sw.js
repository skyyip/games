// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-88774de884c3.js');self.addEventListener('install',()=>self.skipWaiting());