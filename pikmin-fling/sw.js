// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3eea27011ab1.js');self.addEventListener('install',()=>self.skipWaiting());