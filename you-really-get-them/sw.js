// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-450484786048.js');self.addEventListener('install',()=>self.skipWaiting());