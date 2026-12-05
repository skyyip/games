// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-05ac750580cb.js');self.addEventListener('install',()=>self.skipWaiting());