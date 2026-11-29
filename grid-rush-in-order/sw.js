// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-d9b651e2b26a.js');self.addEventListener('install',()=>self.skipWaiting());