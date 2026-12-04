// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e5d69953f7da.js');self.addEventListener('install',()=>self.skipWaiting());