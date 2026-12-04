// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-909b5fd4b9c4.js');self.addEventListener('install',()=>self.skipWaiting());