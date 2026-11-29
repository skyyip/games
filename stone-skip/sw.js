// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7f1cb1f90d1c.js');self.addEventListener('install',()=>self.skipWaiting());