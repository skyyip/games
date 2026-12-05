// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e22ee719a00c.js');self.addEventListener('install',()=>self.skipWaiting());