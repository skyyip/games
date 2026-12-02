// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-721b876f972a.js');self.addEventListener('install',()=>self.skipWaiting());