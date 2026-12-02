// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-91929d49579a.js');self.addEventListener('install',()=>self.skipWaiting());