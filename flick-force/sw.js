// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-71489969a62c.js');self.addEventListener('install',()=>self.skipWaiting());