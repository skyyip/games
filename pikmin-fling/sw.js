// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-75e6e2c79557.js');self.addEventListener('install',()=>self.skipWaiting());