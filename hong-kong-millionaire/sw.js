// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-6b7a3432d4f6.js');self.addEventListener('install',()=>self.skipWaiting());