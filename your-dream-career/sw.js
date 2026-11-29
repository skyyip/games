// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2c28be4356be.js');self.addEventListener('install',()=>self.skipWaiting());