// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-07714f8250bd.js');self.addEventListener('install',()=>self.skipWaiting());