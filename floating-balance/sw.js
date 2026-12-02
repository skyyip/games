// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7046a728128c.js');self.addEventListener('install',()=>self.skipWaiting());