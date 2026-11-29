// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-fcb302d89d2d.js');self.addEventListener('install',()=>self.skipWaiting());