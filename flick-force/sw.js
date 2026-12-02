// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5c5fc0b6348c.js');self.addEventListener('install',()=>self.skipWaiting());