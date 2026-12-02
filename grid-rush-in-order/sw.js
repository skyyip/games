// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e13f8538f2c1.js');self.addEventListener('install',()=>self.skipWaiting());