// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ae5535cf1c2d.js');self.addEventListener('install',()=>self.skipWaiting());