// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-98a1c9c67b2e.js');self.addEventListener('install',()=>self.skipWaiting());