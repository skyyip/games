// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5411d2b12514.js');self.addEventListener('install',()=>self.skipWaiting());