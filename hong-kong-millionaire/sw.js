// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4e1cb2d31f6b.js');self.addEventListener('install',()=>self.skipWaiting());