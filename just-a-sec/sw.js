// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-80f44439613c.js');self.addEventListener('install',()=>self.skipWaiting());