// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-266a01d6286e.js');self.addEventListener('install',()=>self.skipWaiting());