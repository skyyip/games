// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-24e6282ae6d1.js');self.addEventListener('install',()=>self.skipWaiting());