// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-744f162cf3ea.js');self.addEventListener('install',()=>self.skipWaiting());