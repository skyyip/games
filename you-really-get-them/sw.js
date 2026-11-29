// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4a9c0293fc4c.js');self.addEventListener('install',()=>self.skipWaiting());