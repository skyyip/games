// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-851df07918f0.js');self.addEventListener('install',()=>self.skipWaiting());