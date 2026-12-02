// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-79b61e4e9f92.js');self.addEventListener('install',()=>self.skipWaiting());