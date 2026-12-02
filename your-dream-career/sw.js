// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7bf76f63d61c.js');self.addEventListener('install',()=>self.skipWaiting());