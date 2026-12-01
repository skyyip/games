// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-708c08223048.js');self.addEventListener('install',()=>self.skipWaiting());