// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1049a5df286c.js');self.addEventListener('install',()=>self.skipWaiting());