// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7028337ca62b.js');self.addEventListener('install',()=>self.skipWaiting());