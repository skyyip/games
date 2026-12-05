// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2d9319cf0983.js');self.addEventListener('install',()=>self.skipWaiting());