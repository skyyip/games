// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-16041050aa74.js');self.addEventListener('install',()=>self.skipWaiting());