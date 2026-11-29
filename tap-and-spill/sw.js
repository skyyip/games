// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2bca4b9e30be.js');self.addEventListener('install',()=>self.skipWaiting());