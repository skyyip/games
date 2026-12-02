// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f2a801a8c6d6.js');self.addEventListener('install',()=>self.skipWaiting());