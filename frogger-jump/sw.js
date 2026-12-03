// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ff3595cf13a1.js');self.addEventListener('install',()=>self.skipWaiting());