// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-26c651f5e5e7.js');self.addEventListener('install',()=>self.skipWaiting());