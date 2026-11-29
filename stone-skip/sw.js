// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9b3797145561.js');self.addEventListener('install',()=>self.skipWaiting());